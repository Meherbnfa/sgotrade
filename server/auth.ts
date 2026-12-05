import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { loadDatabase, saveDatabase } from './db';

const TOKEN_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours
const runtimeSecret = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const revokedJtis = new Set<string>();

export interface AuthTokenPayload {
  sub: string;
  jti: string;
  exp: number;
}

export interface AdminAuthStatus {
  needsSetup: boolean;
  mode: 'env' | 'claimed' | 'unclaimed';
}

function getEnvCredentials(): { username: string; password: string } | null {
  const username = process.env.ADMIN_USERNAME?.trim() || '';
  const password = process.env.ADMIN_PASSWORD?.trim() || '';
  if (username.length > 0 && password.length > 0) {
    return { username, password };
  }
  return null;
}

export async function getAdminAuthStatus(): Promise<AdminAuthStatus> {
  if (getEnvCredentials()) {
    return { needsSetup: false, mode: 'env' };
  }
  const db = await loadDatabase();
  if (db.adminCredential && db.adminCredential.passwordHash) {
    return { needsSetup: false, mode: 'claimed' };
  }
  return { needsSetup: true, mode: 'unclaimed' };
}

function hashPasswordScrypt(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasswordScrypt(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function safeEqualStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function issueAdminToken(username: string): string {
  const payload: AuthTokenPayload = {
    sub: username,
    jti: crypto.randomUUID(),
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', runtimeSecret)
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${signature}`;
}

export function verifyAdminToken(token: string): AuthTokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encodedPayload, providedSig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', runtimeSecret)
    .update(encodedPayload)
    .digest('base64url');
  if (!safeEqualStrings(providedSig, expectedSig)) {
    return null;
  }
  try {
    const parsed = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8'),
    ) as AuthTokenPayload;
    if (!parsed.sub || !parsed.jti || typeof parsed.exp !== 'number') {
      return null;
    }
    if (Date.now() > parsed.exp) {
      return null;
    }
    if (revokedJtis.has(parsed.jti)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function revokeAdminToken(token: string): void {
  const verified = verifyAdminToken(token);
  if (verified) {
    revokedJtis.add(verified.jti);
  }
}

export async function claimFirstRunAdmin(username: string, password: string): Promise<string> {
  const status = await getAdminAuthStatus();
  if (!status.needsSetup) {
    throw new Error('Administrator account has already been configured.');
  }
  const cleanUser = username.trim();
  if (cleanUser.length < 3 || cleanUser.length > 64) {
    throw new Error('Administrator username must be between 3 and 64 characters.');
  }
  if (password.length < 8 || password.length > 128) {
    throw new Error('Administrator password must be at least 8 characters.');
  }
  const { mutateDatabase } = await import('./db');
  await mutateDatabase((db) => {
    db.adminCredential = {
      username: cleanUser,
      passwordHash: hashPasswordScrypt(password),
      claimedAt: new Date().toISOString(),
    };
  });
  return issueAdminToken(cleanUser);
}

export async function authenticateAdmin(username: string, password: string): Promise<string | null> {
  const cleanUser = username.trim();
  const envCreds = getEnvCredentials();
  if (envCreds) {
    if (
      safeEqualStrings(cleanUser, envCreds.username) &&
      safeEqualStrings(password, envCreds.password)
    ) {
      return issueAdminToken(cleanUser);
    }
    return null;
  }

  const db = await loadDatabase();
  if (!db.adminCredential) {
    return null;
  }
  if (!safeEqualStrings(cleanUser, db.adminCredential.username)) {
    return null;
  }
  if (!verifyPasswordScrypt(password, db.adminCredential.passwordHash)) {
    return null;
  }
  return issueAdminToken(cleanUser);
}

export interface AuthenticatedRequest extends Request {
  adminUser?: string;
  adminToken?: string;
}

export function requireAdminAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): void {
  const header = req.headers.authorization || '';
  const match = /^Bearer\s+(.+)$/i.exec(header);
  if (!match) {
    res.status(401).json({ error: 'Administrator authentication required.' });
    return;
  }
  const token = match[1].trim();
  const payload = verifyAdminToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Invalid or expired administrator session.' });
    return;
  }
  req.adminUser = payload.sub;
  req.adminToken = token;
  next();
}
