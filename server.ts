import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import {
  authenticateAdmin,
  claimFirstRunAdmin,
  getAdminAuthStatus,
  requireAdminAuth,
  revokeAdminToken,
  verifyAdminToken,
  type AuthenticatedRequest,
} from './server/auth';
import { loadDatabase, saveDatabase, UPLOADS_DIR } from './server/db';
import { sendInquiryEmail } from './server/mailer';
import {
  computeDashboardMetrics,
  countMediaUsage,
  getSimilarProducts,
  isSafeUrl,
  slugify,
  validateProductInput,
} from './src/utils/catalogLogic';
import type { Brand, Category, MediaAsset, Product, TechnicalSpec } from './src/types/catalog';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

function detectImageExtension(buffer: Buffer, declaredMime: string): { ext: string; mime: string } | null {
  if (buffer.length < 12) return null;
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: '.jpg', mime: 'image/jpeg' };
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return { ext: '.png', mime: 'image/png' };
  }
  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { ext: '.webp', mime: 'image/webp' };
  }
  // Fallback only if declared mime matches valid safe types? No—strict magic-byte check!
  void declaredMime;
  return null;
}

function makeUniqueProductSlug(base: string, existing: Product[], excludeId?: number): string {
  const clean = slugify(base) || 'product';
  let candidate = clean;
  let counter = 2;
  while (existing.some((p) => p.slug === candidate && p.id !== excludeId)) {
    candidate = `${clean}-${counter}`;
    counter += 1;
  }
  return candidate;
}

function sanitizeSpecs(specs: unknown): TechnicalSpec[] {
  if (!Array.isArray(specs)) return [];
  return specs
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const rec = item as Record<string, unknown>;
      const label = typeof rec.label === 'string' ? rec.label.trim() : '';
      const value = typeof rec.value === 'string' ? rec.value.trim() : '';
      if (!label || !value) return null;
      return { label: label.slice(0, 80), value: value.slice(0, 160) };
    })
    .filter((entry): entry is TechnicalSpec => entry !== null);
}

async function startServer(): Promise<void> {
  loadDatabase();

  const app = express();
  app.use(express.json({ limit: '10mb' }));

  // Serve uploaded media and public static assets
  app.use('/uploads', express.static(UPLOADS_DIR));
  app.use('/assets', express.static(path.resolve(process.cwd(), 'public', 'assets')));

  const catalogSubscribers = new Set<express.Response>();

  const notifyCatalogUpdated = () => {
    const payload = `event: catalog-updated\ndata: ${JSON.stringify({ updatedAt: new Date().toISOString() })}\n\n`;
    for (const client of catalogSubscribers) {
      try {
        client.write(payload);
      } catch {
        catalogSubscribers.delete(client);
      }
    }
  };

  // Health endpoint
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, timestamp: new Date().toISOString() });
  });

  // Live SSE stream for instant Back-Office -> Public Website synchronization
  app.get('/api/public/events', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();
    res.write(`event: connected\ndata: ${JSON.stringify({ ok: true })}\n\n`);

    catalogSubscribers.add(res);
    const heartbeat = setInterval(() => {
      try {
        res.write(': keepalive\n\n');
      } catch {
        clearInterval(heartbeat);
        catalogSubscribers.delete(res);
      }
    }, 25000);

    req.on('close', () => {
      clearInterval(heartbeat);
      catalogSubscribers.delete(res);
    });
  });

  // ==========================================
  // PUBLIC STOREFRONT API (Published items only)
  // ==========================================
  app.get('/api/public/catalog', (_req, res) => {
    const db = loadDatabase();
    const publishedProducts = db.products
      .filter((p) => p.status === 'published')
      .sort((a, b) => Number(b.featured) - Number(a.featured) || b.id - a.id);

    res.json({
      products: publishedProducts,
      categories: db.categories,
      brands: db.brands,
      metrics: {
        publishedCount: publishedProducts.length,
        categoryCount: db.categories.length,
        brandCount: db.brands.length,
        featuredCount: publishedProducts.filter((p) => p.featured).length,
      },
    });
  });

  app.get('/api/public/products/:slug', (req, res) => {
    const db = loadDatabase();
    const slugParam = String(req.params.slug || '').trim();
    const publishedProducts = db.products.filter((p) => p.status === 'published');
    const product = publishedProducts.find(
      (p) => p.slug === slugParam || String(p.id) === slugParam,
    );

    if (!product) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }

    const category = db.categories.find((c) => c.id === product.categoryId) || null;
    const brand = product.brandId
      ? db.brands.find((b) => b.id === product.brandId) || null
      : null;
    const similarProducts = getSimilarProducts(product, publishedProducts, 3);

    res.json({ product, category, brand, similarProducts });
  });

  app.post('/api/public/inquiries', async (req, res) => {
    const body = req.body as Record<string, unknown>;
    const companyName = typeof body.companyName === 'string' ? body.companyName.trim() : '';
    const contactName = typeof body.contactName === 'string' ? body.contactName.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
    const country = typeof body.country === 'string' ? body.country.trim() : '';
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    const productId = typeof body.productId === 'number' ? body.productId : null;
    const productName = typeof body.productName === 'string' ? body.productName.trim() : '';

    if (contactName.length < 2) {
      res.status(400).json({ error: 'Please provide your full name.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please enter a valid business email address.' });
      return;
    }
    if (message.length < 10) {
      res.status(400).json({ error: 'Please include brief details about your B2B inquiry (min 10 characters).' });
      return;
    }

    const db = loadDatabase();
    const inquiry = {
      id: `inq-${crypto.randomUUID().slice(0, 8)}`,
      companyName: companyName.slice(0, 120) || 'Independent Buyer',
      contactName: contactName.slice(0, 120),
      email: email.slice(0, 160),
      phone: phone.slice(0, 50),
      country: country.slice(0, 80),
      productId,
      productName: productName.slice(0, 160),
      message: message.slice(0, 2000),
      status: 'new' as const,
      createdAt: new Date().toISOString(),
    };

    db.inquiries.unshift(inquiry);
    saveDatabase(db);

    const emailResult = await sendInquiryEmail(inquiry);
    res.status(201).json({
      ok: true,
      inquiry,
      emailSent: emailResult.sent,
    });
  });

  // Dynamic SEO Sitemap XML & robots.txt
  app.get('/sitemap.xml', (req, res) => {
    const db = loadDatabase();
    const baseUrl =
      process.env.APP_URL?.replace(/\/+$/, '') ||
      `${req.protocol}://${req.get('host') || 'sgotrade.com'}`;

    const staticRoutes = ['/', '/about', '/products', '/contact', '/legal', '/privacy'];
    const publishedProducts = db.products.filter((p) => p.status === 'published');

    const urlsXml = [
      ...staticRoutes.map(
        (route) =>
          `  <url>\n    <loc>${baseUrl}${route}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>${route === '/' ? '1.0' : '0.8'}</priority>\n  </url>`,
      ),
      ...publishedProducts.map(
        (p) =>
          `  <url>\n    <loc>${baseUrl}/products/${encodeURIComponent(p.slug)}</loc>\n    <lastmod>${p.updatedAt}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.7</priority>\n  </url>`,
      ),
    ].join('\n');

    res.type('application/xml').send(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlsXml}\n</urlset>\n`,
    );
  });

  app.get('/robots.txt', (req, res) => {
    const baseUrl =
      process.env.APP_URL?.replace(/\/+$/, '') ||
      `${req.protocol}://${req.get('host') || 'sgotrade.com'}`;
    res
      .type('text/plain')
      .send(`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/admin\nSitemap: ${baseUrl}/sitemap.xml\n`);
  });

  // ==========================================
  // ADMIN AUTHENTICATION ROUTES
  // ==========================================
  app.get('/api/auth/status', (req, res) => {
    const status = getAdminAuthStatus();
    const authHeader = req.headers.authorization || '';
    const match = /^Bearer\s+(.+)$/i.exec(authHeader);
    const verified = match ? verifyAdminToken(match[1].trim()) : null;

    res.json({
      needsSetup: status.needsSetup,
      mode: status.mode,
      authenticated: Boolean(verified),
      username: verified?.sub || null,
    });
  });

  app.post('/api/auth/setup', (req, res) => {
    const body = req.body as Record<string, unknown>;
    const username = typeof body.username === 'string' ? body.username : '';
    const password = typeof body.password === 'string' ? body.password : '';
    try {
      const token = claimFirstRunAdmin(username, password);
      res.status(201).json({ token, username: username.trim() });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to configure administrator.';
      res.status(400).json({ error: message });
    }
  });

  app.post('/api/auth/login', (req, res) => {
    const status = getAdminAuthStatus();
    if (status.needsSetup) {
      res.status(409).json({ error: 'First-run administrator setup is required before signing in.' });
      return;
    }
    const body = req.body as Record<string, unknown>;
    const username = typeof body.username === 'string' ? body.username : '';
    const password = typeof body.password === 'string' ? body.password : '';

    const token = authenticateAdmin(username, password);
    if (!token) {
      res.status(401).json({ error: 'Invalid administrator username or password.' });
      return;
    }
    res.json({ token, username: username.trim() });
  });

  app.post('/api/auth/logout', (req, res) => {
    const authHeader = req.headers.authorization || '';
    const match = /^Bearer\s+(.+)$/i.exec(authHeader);
    if (match) {
      revokeAdminToken(match[1].trim());
    }
    res.json({ ok: true });
  });

  // ==========================================
  // PROTECTED BACK-OFFICE ADMIN API
  // ==========================================
  app.use('/api/admin', requireAdminAuth);

  app.get('/api/admin/overview', (_req, res) => {
    const db = loadDatabase();
    const metrics = computeDashboardMetrics(db.products, db.categories, db.brands);
    res.json({
      products: [...db.products].sort((a, b) => b.id - a.id),
      categories: db.categories,
      brands: db.brands,
      media: db.media,
      inquiries: db.inquiries,
      metrics,
    });
  });

  // Products CRUD
  app.post('/api/admin/products', (req, res) => {
    const body = req.body as Record<string, unknown>;
    const db = loadDatabase();

    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const categoryId = typeof body.categoryId === 'string' ? body.categoryId.trim() : '';
    const mainImage = typeof body.mainImage === 'string' ? body.mainImage.trim() : '';
    const galleryImages = Array.isArray(body.galleryImages)
      ? body.galleryImages.filter((u): u is string => typeof u === 'string' && u.trim().length > 0)
      : [];
    const status = body.status === 'hidden' ? 'hidden' : 'published';

    const validation = validateProductInput({ name, categoryId, mainImage, galleryImages, status });
    if (!validation.valid) {
      res.status(400).json({ error: Object.values(validation.errors)[0], errors: validation.errors });
      return;
    }

    if (!db.categories.some((c) => c.id === categoryId)) {
      res.status(400).json({ error: 'Selected category does not exist.' });
      return;
    }

    const brandId =
      typeof body.brandId === 'string' && body.brandId.trim().length > 0
        ? body.brandId.trim()
        : null;
    if (brandId && !db.brands.some((b) => b.id === brandId)) {
      res.status(400).json({ error: 'Selected brand does not exist.' });
      return;
    }

    const now = new Date().toISOString();
    const id = db.nextProductId;
    db.nextProductId += 1;

    const product: Product = {
      id,
      name,
      slug: makeUniqueProductSlug(name, db.products),
      reference: typeof body.reference === 'string' ? body.reference.trim().slice(0, 64) : '',
      brandId,
      categoryId,
      shortDescription:
        typeof body.shortDescription === 'string' ? body.shortDescription.trim().slice(0, 400) : '',
      detailedDescription:
        typeof body.detailedDescription === 'string' ? body.detailedDescription.trim().slice(0, 4000) : '',
      technicalSpecs: sanitizeSpecs(body.technicalSpecs),
      originCountry:
        typeof body.originCountry === 'string' ? body.originCountry.trim().slice(0, 80) : '',
      weightOrVolume:
        typeof body.weightOrVolume === 'string' ? body.weightOrVolume.trim().slice(0, 80) : '',
      packaging: typeof body.packaging === 'string' ? body.packaging.trim().slice(0, 180) : '',
      mainImage,
      galleryImages: galleryImages.length > 0 ? galleryImages : [mainImage],
      featured: Boolean(body.featured),
      status,
      metaTitle: typeof body.metaTitle === 'string' ? body.metaTitle.trim().slice(0, 120) : '',
      metaDescription:
        typeof body.metaDescription === 'string' ? body.metaDescription.trim().slice(0, 260) : '',
      createdAt: now,
      updatedAt: now,
    };

    db.products.push(product);
    saveDatabase(db);
    notifyCatalogUpdated();
    res.status(201).json({ product });
  });

  app.put('/api/admin/products/:id', (req, res) => {
    const id = Number(req.params.id);
    const db = loadDatabase();
    const idx = db.products.findIndex((p) => p.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const categoryId = typeof body.categoryId === 'string' ? body.categoryId.trim() : '';
    const mainImage = typeof body.mainImage === 'string' ? body.mainImage.trim() : '';
    const galleryImages = Array.isArray(body.galleryImages)
      ? body.galleryImages.filter((u): u is string => typeof u === 'string' && u.trim().length > 0)
      : [];
    const status = body.status === 'hidden' ? 'hidden' : 'published';

    const validation = validateProductInput({ name, categoryId, mainImage, galleryImages, status });
    if (!validation.valid) {
      res.status(400).json({ error: Object.values(validation.errors)[0], errors: validation.errors });
      return;
    }

    if (!db.categories.some((c) => c.id === categoryId)) {
      res.status(400).json({ error: 'Selected category does not exist.' });
      return;
    }

    const brandId =
      typeof body.brandId === 'string' && body.brandId.trim().length > 0
        ? body.brandId.trim()
        : null;
    if (brandId && !db.brands.some((b) => b.id === brandId)) {
      res.status(400).json({ error: 'Selected brand does not exist.' });
      return;
    }

    const existing = db.products[idx];
    const updated: Product = {
      ...existing,
      name,
      slug:
        name !== existing.name
          ? makeUniqueProductSlug(name, db.products, existing.id)
          : existing.slug,
      reference: typeof body.reference === 'string' ? body.reference.trim().slice(0, 64) : '',
      brandId,
      categoryId,
      shortDescription:
        typeof body.shortDescription === 'string' ? body.shortDescription.trim().slice(0, 400) : '',
      detailedDescription:
        typeof body.detailedDescription === 'string' ? body.detailedDescription.trim().slice(0, 4000) : '',
      technicalSpecs: sanitizeSpecs(body.technicalSpecs),
      originCountry:
        typeof body.originCountry === 'string' ? body.originCountry.trim().slice(0, 80) : '',
      weightOrVolume:
        typeof body.weightOrVolume === 'string' ? body.weightOrVolume.trim().slice(0, 80) : '',
      packaging: typeof body.packaging === 'string' ? body.packaging.trim().slice(0, 180) : '',
      mainImage,
      galleryImages: galleryImages.length > 0 ? galleryImages : [mainImage],
      featured: Boolean(body.featured),
      status,
      metaTitle: typeof body.metaTitle === 'string' ? body.metaTitle.trim().slice(0, 120) : '',
      metaDescription:
        typeof body.metaDescription === 'string' ? body.metaDescription.trim().slice(0, 260) : '',
      updatedAt: new Date().toISOString(),
    };

    db.products[idx] = updated;
    saveDatabase(db);
    notifyCatalogUpdated();
    res.json({ product: updated });
  });

  app.patch('/api/admin/products/:id', (req, res) => {
    const id = Number(req.params.id);
    const db = loadDatabase();
    const idx = db.products.findIndex((p) => p.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    const body = req.body as Record<string, unknown>;
    const current = db.products[idx];
    const nextStatus =
      body.status === 'published' || body.status === 'hidden' ? body.status : current.status;
    const nextFeatured =
      typeof body.featured === 'boolean' ? body.featured : current.featured;

    db.products[idx] = {
      ...current,
      status: nextStatus,
      featured: nextFeatured,
      updatedAt: new Date().toISOString(),
    };
    saveDatabase(db);
    notifyCatalogUpdated();
    res.json({ product: db.products[idx] });
  });

  app.post('/api/admin/products/bulk-status', (req, res) => {
    const body = req.body as Record<string, unknown>;
    const ids = Array.isArray(body.ids)
      ? body.ids.map((n) => Number(n)).filter((n) => Number.isFinite(n))
      : [];
    const status = body.status === 'hidden' ? 'hidden' : body.status === 'published' ? 'published' : null;
    if (!status || ids.length === 0) {
      res.status(400).json({ error: 'Provide product IDs and a target status.' });
      return;
    }
    const db = loadDatabase();
    const idSet = new Set(ids);
    const now = new Date().toISOString();
    let updatedCount = 0;
    db.products = db.products.map((p) => {
      if (idSet.has(p.id)) {
        updatedCount += 1;
        return { ...p, status, updatedAt: now };
      }
      return p;
    });
    saveDatabase(db);
    notifyCatalogUpdated();
    res.json({ ok: true, updatedCount });
  });

  app.delete('/api/admin/products/:id', (req, res) => {
    const id = Number(req.params.id);
    const db = loadDatabase();
    const before = db.products.length;
    db.products = db.products.filter((p) => p.id !== id);
    if (db.products.length === before) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    saveDatabase(db);
    notifyCatalogUpdated();
    res.json({ ok: true });
  });

  // Categories CRUD
  app.post('/api/admin/categories', (req, res) => {
    const body = req.body as Record<string, unknown>;
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const description = typeof body.description === 'string' ? body.description.trim() : '';
    const imageUrl = typeof body.imageUrl === 'string' ? body.imageUrl.trim() : '';
    if (name.length < 2) {
      res.status(400).json({ error: 'Category name must be at least 2 characters.' });
      return;
    }
    if (imageUrl && !isSafeUrl(imageUrl)) {
      res.status(400).json({ error: 'Category image URL must be valid.' });
      return;
    }
    const db = loadDatabase();
    const now = new Date().toISOString();
    const slug = slugify(name) || `category-${Date.now()}`;
    const category: Category = {
      id: `cat-${crypto.randomUUID().slice(0, 8)}`,
      name: name.slice(0, 80),
      slug,
      description: description.slice(0, 320),
      imageUrl: imageUrl || '/src/assets/images/product_industrial_packaging_1795296330416.jpg',
      createdAt: now,
      updatedAt: now,
    };
    db.categories.push(category);
    saveDatabase(db);
    notifyCatalogUpdated();
    res.status(201).json({ category });
  });

  app.put('/api/admin/categories/:id', (req, res) => {
    const id = String(req.params.id || '');
    const body = req.body as Record<string, unknown>;
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const description = typeof body.description === 'string' ? body.description.trim() : '';
    const imageUrl = typeof body.imageUrl === 'string' ? body.imageUrl.trim() : '';

    if (name.length < 2) {
      res.status(400).json({ error: 'Category name must be at least 2 characters.' });
      return;
    }
    if (imageUrl && !isSafeUrl(imageUrl)) {
      res.status(400).json({ error: 'Category image URL must be valid.' });
      return;
    }
    const db = loadDatabase();
    const idx = db.categories.findIndex((c) => c.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Category not found.' });
      return;
    }
    const current = db.categories[idx];
    db.categories[idx] = {
      ...current,
      name: name.slice(0, 80),
      slug: slugify(name) || current.slug,
      description: description.slice(0, 320),
      imageUrl: imageUrl || current.imageUrl,
      updatedAt: new Date().toISOString(),
    };
    saveDatabase(db);
    notifyCatalogUpdated();
    res.json({ category: db.categories[idx] });
  });

  app.delete('/api/admin/categories/:id', (req, res) => {
    const id = String(req.params.id || '');
    const db = loadDatabase();
    const usedCount = db.products.filter((p) => p.categoryId === id).length;
    if (usedCount > 0) {
      res.status(409).json({
        error: `Cannot delete category while ${usedCount} product(s) are assigned to it.`,
      });
      return;
    }
    const before = db.categories.length;
    db.categories = db.categories.filter((c) => c.id !== id);
    if (db.categories.length === before) {
      res.status(404).json({ error: 'Category not found.' });
      return;
    }
    saveDatabase(db);
    notifyCatalogUpdated();
    res.json({ ok: true });
  });

  // Brands CRUD
  app.post('/api/admin/brands', (req, res) => {
    const body = req.body as Record<string, unknown>;
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const description = typeof body.description === 'string' ? body.description.trim() : '';
    const logoUrl = typeof body.logoUrl === 'string' ? body.logoUrl.trim() : '';
    const featured = body.featured !== undefined ? Boolean(body.featured) : true;

    if (name.length < 2) {
      res.status(400).json({ error: 'Brand name must be at least 2 characters.' });
      return;
    }
    if (logoUrl && !isSafeUrl(logoUrl)) {
      res.status(400).json({ error: 'Brand logo URL must be valid.' });
      return;
    }
    const db = loadDatabase();
    const now = new Date().toISOString();
    const brand: Brand = {
      id: `brand-${crypto.randomUUID().slice(0, 8)}`,
      name: name.slice(0, 80),
      slug: slugify(name) || `brand-${Date.now()}`,
      description: description.slice(0, 400),
      logoUrl: logoUrl || '/assets/aistudio/218a5850-cc79-4c69-9080-2e0e1aa6699f_bbb59f7e.jfif',
      featured,
      createdAt: now,
      updatedAt: now,
    };
    db.brands.push(brand);
    saveDatabase(db);
    notifyCatalogUpdated();
    res.status(201).json({ brand });
  });

  app.put('/api/admin/brands/:id', (req, res) => {
    const id = String(req.params.id || '');
    const body = req.body as Record<string, unknown>;
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const description = typeof body.description === 'string' ? body.description.trim() : '';
    const logoUrl = typeof body.logoUrl === 'string' ? body.logoUrl.trim() : '';
    const featured = body.featured !== undefined ? Boolean(body.featured) : true;

    if (name.length < 2) {
      res.status(400).json({ error: 'Brand name must be at least 2 characters.' });
      return;
    }
    if (logoUrl && !isSafeUrl(logoUrl)) {
      res.status(400).json({ error: 'Brand logo URL must be valid.' });
      return;
    }
    const db = loadDatabase();
    const idx = db.brands.findIndex((b) => b.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Brand not found.' });
      return;
    }
    const current = db.brands[idx];
    db.brands[idx] = {
      ...current,
      name: name.slice(0, 80),
      slug: slugify(name) || current.slug,
      description: description.slice(0, 400),
      logoUrl: logoUrl || current.logoUrl,
      featured,
      updatedAt: new Date().toISOString(),
    };
    saveDatabase(db);
    notifyCatalogUpdated();
    res.json({ brand: db.brands[idx] });
  });

  app.delete('/api/admin/brands/:id', (req, res) => {
    const id = String(req.params.id || '');
    const db = loadDatabase();
    const usedCount = db.products.filter((p) => p.brandId === id).length;
    if (usedCount > 0) {
      res.status(409).json({
        error: `Cannot delete brand while ${usedCount} product(s) are assigned to it.`,
      });
      return;
    }
    const before = db.brands.length;
    db.brands = db.brands.filter((b) => b.id !== id);
    if (db.brands.length === before) {
      res.status(404).json({ error: 'Brand not found.' });
      return;
    }
    saveDatabase(db);
    notifyCatalogUpdated();
    res.json({ ok: true });
  });

  // Media Library Upload & Management
  app.post('/api/admin/media/upload', (req, res) => {
    const body = req.body as Record<string, unknown>;
    const rawBase64 = typeof body.dataBase64 === 'string' ? body.dataBase64 : '';
    const originalName = typeof body.filename === 'string' ? body.filename : 'image.jpg';
    const altText = typeof body.altText === 'string' ? body.altText.trim() : '';
    const declaredMime = typeof body.mimeType === 'string' ? body.mimeType : '';

    const cleanBase64 = rawBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
    if (!cleanBase64) {
      res.status(400).json({ error: 'No image data provided.' });
      return;
    }

    const buffer = Buffer.from(cleanBase64, 'base64');
    if (buffer.length > 5 * 1024 * 1024) {
      res.status(400).json({ error: 'Uploaded image exceeds 5 MB limit.' });
      return;
    }

    const detected = detectImageExtension(buffer, declaredMime);
    if (!detected) {
      res.status(400).json({ error: 'Unsupported file format. Please upload a valid JPEG, PNG, or WebP image.' });
      return;
    }

    const safeFileId = crypto.randomUUID();
    const storedName = `${safeFileId}${detected.ext}`;
    const resolvedPath = path.resolve(UPLOADS_DIR, storedName);
    if (!resolvedPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid upload destination path.' });
      return;
    }

    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    fs.writeFileSync(resolvedPath, buffer);

    const safeDisplayName = originalName.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80) || storedName;
    const asset: MediaAsset = {
      id: `media-${safeFileId.slice(0, 8)}`,
      filename: safeDisplayName,
      url: `/uploads/${storedName}`,
      mimeType: detected.mime,
      sizeBytes: buffer.length,
      altText: altText.slice(0, 140) || safeDisplayName,
      uploadedAt: new Date().toISOString(),
    };

    const db = loadDatabase();
    db.media.unshift(asset);
    saveDatabase(db);
    res.status(201).json({ asset });
  });

  app.delete('/api/admin/media/:id', (req, res) => {
    const id = String(req.params.id || '');
    const db = loadDatabase();
    const asset = db.media.find((m) => m.id === id);
    if (!asset) {
      res.status(404).json({ error: 'Media asset not found.' });
      return;
    }

    const usageCount = countMediaUsage(asset.url, db.products, db.categories, db.brands);
    if (usageCount > 0) {
      res.status(409).json({
        error: `This image is currently used by ${usageCount} product/category/brand item(s). Replace it before deleting.`,
      });
      return;
    }

    if (asset.url.startsWith('/uploads/')) {
      const filename = path.basename(asset.url);
      const resolvedPath = path.resolve(UPLOADS_DIR, filename);
      if (resolvedPath.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(resolvedPath)) {
        fs.unlinkSync(resolvedPath);
      }
    }

    db.media = db.media.filter((m) => m.id !== id);
    saveDatabase(db);
    res.json({ ok: true });
  });

  // Inquiries status update
  app.patch('/api/admin/inquiries/:id', (req, res) => {
    const id = String(req.params.id || '');
    const body = req.body as Record<string, unknown>;
    const status = body.status;
    if (status !== 'new' && status !== 'reviewed' && status !== 'quoted') {
      res.status(400).json({ error: 'Invalid inquiry status.' });
      return;
    }
    const db = loadDatabase();
    const idx = db.inquiries.findIndex((i) => i.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Inquiry not found.' });
      return;
    }
    db.inquiries[idx] = { ...db.inquiries[idx], status };
    saveDatabase(db);
    res.json({ inquiry: db.inquiries[idx] });
  });

  // ==========================================
  // VITE / STATIC SPA SERVING
  // ==========================================
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Sterling Group Overseas server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Sterling Group Overseas server:', err);
  process.exit(1);
});
