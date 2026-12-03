import nodemailer from 'nodemailer';
import type { B2BInquiry } from '../src/types/catalog';

const DEFAULT_RECIPIENT = 'ceo@sgotrade.com';

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeHeaderValue(input: string): string {
  return input.replace(/[\r\n]+/g, ' ').trim();
}

export function isSmtpConfigured(): boolean {
  return Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS?.trim(),
  );
}

export interface EmailDispatchResult {
  configured: boolean;
  sent: boolean;
}

export async function sendInquiryEmail(inquiry: B2BInquiry): Promise<EmailDispatchResult> {
  if (!isSmtpConfigured()) {
    return { configured: false, sent: false };
  }

  const host = process.env.SMTP_HOST!.trim();
  const port = Number(process.env.SMTP_PORT || 465);
  const secure =
    process.env.SMTP_SECURE !== undefined
      ? process.env.SMTP_SECURE.toLowerCase() === 'true'
      : port === 465;
  const user = process.env.SMTP_USER!.trim();
  const pass = process.env.SMTP_PASS!;
  const recipient = (process.env.CONTACT_RECIPIENT_EMAIL || DEFAULT_RECIPIENT).trim();

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
  });

  const safeCompany = sanitizeHeaderValue(inquiry.companyName);
  const safeContact = sanitizeHeaderValue(inquiry.contactName);
  const safeReplyTo = sanitizeHeaderValue(inquiry.email);

  const subject = `[SGO Website] New B2B Inquiry from ${safeCompany || safeContact}`;

  const textBody = [
    'New B2B Export Inquiry — Sterling Group Overseas',
    '--------------------------------------------------',
    `Company: ${inquiry.companyName}`,
    `Contact Name: ${inquiry.contactName}`,
    `Email: ${inquiry.email}`,
    `Phone / WhatsApp: ${inquiry.phone || 'Not provided'}`,
    `Destination Market: ${inquiry.country || 'Not provided'}`,
    inquiry.productName ? `Product Interest: ${inquiry.productName}` : '',
    `Submitted At: ${inquiry.createdAt}`,
    '',
    'Message:',
    inquiry.message,
  ]
    .filter(Boolean)
    .join('\n');

  const htmlBody = `
    <div style="font-family: Arial, sans-serif; color: #0B2240; max-width: 640px; margin: 0 auto; border: 1px solid #EAE2D3; border-radius: 12px; overflow: hidden;">
      <div style="background: #081B33; color: #FFFFFF; padding: 20px 24px; border-bottom: 3px solid #CFA355;">
        <h2 style="margin: 0; font-size: 18px;">New B2B Export Inquiry — Sterling Group Overseas</h2>
        <p style="margin: 4px 0 0; font-size: 12px; color: #CFA355;">Submitted via www.sgotrade.com</p>
      </div>
      <div style="padding: 24px; background: #FBF9F4;">
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          <tr><td style="padding: 6px 0; font-weight: bold; width: 170px;">Company:</td><td>${escapeHtml(inquiry.companyName)}</td></tr>
          <tr><td style="padding: 6px 0; font-weight: bold;">Contact Name:</td><td>${escapeHtml(inquiry.contactName)}</td></tr>
          <tr><td style="padding: 6px 0; font-weight: bold;">Business Email:</td><td><a href="mailto:${escapeHtml(inquiry.email)}">${escapeHtml(inquiry.email)}</a></td></tr>
          <tr><td style="padding: 6px 0; font-weight: bold;">Phone / WhatsApp:</td><td>${escapeHtml(inquiry.phone || 'Not provided')}</td></tr>
          <tr><td style="padding: 6px 0; font-weight: bold;">Destination Market:</td><td>${escapeHtml(inquiry.country || 'Not provided')}</td></tr>
          ${
            inquiry.productName
              ? `<tr><td style="padding: 6px 0; font-weight: bold;">Product:</td><td>${escapeHtml(inquiry.productName)}</td></tr>`
              : ''
          }
        </table>
        <div style="margin-top: 18px; padding: 14px; background: #FFFFFF; border: 1px solid #EAE2D3; border-radius: 8px;">
          <div style="font-size: 12px; font-weight: bold; color: #A67C35; margin-bottom: 6px;">MESSAGE</div>
          <div style="white-space: pre-wrap; font-size: 14px; line-height: 1.5;">${escapeHtml(inquiry.message)}</div>
        </div>
      </div>
    </div>
  `;

  try {
    await transporter.sendMail({
      from: `"Sterling Group Overseas Website" <${user}>`,
      to: recipient,
      replyTo: safeReplyTo,
      subject,
      text: textBody,
      html: htmlBody,
    });
    return { configured: true, sent: true };
  } catch (err) {
    console.error(
      'Failed to dispatch inquiry notification email:',
      err instanceof Error ? err.message : 'Unknown SMTP error',
    );
    return { configured: true, sent: false };
  }
}
