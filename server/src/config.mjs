import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const serverDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const envPath = path.join(serverDir, '.env');
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^([A-Z][A-Z0-9_]*)=(.*)$/);
    if (match && process.env[match[1]] === undefined) process.env[match[1]] = match[2];
  }
}
const required = (name) => {
  const value = process.env[name];
  if (!value || value.startsWith('REPLACE_') || value.startsWith('YOUR_'))
    throw new Error(`${name} must be set in the environment`);
  return value;
};

export const config = {
  port: Number(process.env.PORT || 3001),
  databaseUrl: required('DATABASE_URL'),
  jwtSecret: required('JWT_SECRET'),
  appNow: process.env.APP_NOW || '2026-10-23T14:00:00+07:00',
  uploadDir: path.resolve(serverDir, process.env.UPLOAD_DIR || './uploads'),
  vnpUrl: process.env.VNP_URL || 'https://sandbox.vnpayment.vn/paymentv2/vpcpay.html',
  vnpTmnCode: process.env.VNP_TMN_CODE,
  vnpHashSecret: process.env.VNP_HASH_SECRET,
  vnpReturnUrl: process.env.VNP_RETURN_URL || 'http://localhost:4173/payments/result',
  smtpHost: process.env.SMTP_HOST,
  smtpPort: Number(process.env.SMTP_PORT || 1025),
  smtpUser: process.env.SMTP_USER,
  smtpPass: process.env.SMTP_PASS,
  mailFrom: process.env.MAIL_FROM,
};
