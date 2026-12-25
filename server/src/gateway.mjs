import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

function canonical(params) {
  return new URLSearchParams(
    [...params.entries()]
      .filter(([key]) => key !== 'vnp_SecureHash' && key !== 'vnp_SecureHashType')
      .sort(([a], [b]) => a.localeCompare(b)),
  ).toString();
}
function sign(params, secret) {
  return createHmac('sha512', secret).update(canonical(params)).digest('hex');
}
function timeStamp(date) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Ho_Chi_Minh',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const value = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${value.year}${value.month}${value.day}${value.hour}${value.minute}${value.second}`;
}
function ready(config) {
  return (
    config.vnpTmnCode &&
    config.vnpHashSecret &&
    !config.vnpTmnCode.startsWith('YOUR_') &&
    !config.vnpHashSecret.startsWith('YOUR_')
  );
}
export const gatewayRef = (payment) => new URL(payment.redirectUrl).searchParams.get('vnp_TxnRef');
export function paymentUrl(payment, config) {
  if (!ready(config))
    throw Object.assign(new Error('Thiếu cấu hình VNPay sandbox.'), {
      status: 503,
      code: 'SERVICE_UNAVAILABLE',
      fields: {},
    });
  const now = new Date();
  const returnUrl = `${config.vnpReturnUrl}?id=${encodeURIComponent(payment.id)}`;
  const params = new URLSearchParams({
    vnp_Version: '2.1.0',
    vnp_Command: 'pay',
    vnp_TmnCode: config.vnpTmnCode,
    vnp_Amount: String(payment.amount * 100),
    vnp_CurrCode: 'VND',
    vnp_TxnRef: `GS${randomBytes(12).toString('hex')}`,
    vnp_OrderInfo: `GradStudio ${payment.bookingId} ${payment.kind}`,
    vnp_OrderType: 'other',
    vnp_Locale: 'vn',
    vnp_IpAddr: '127.0.0.1',
    vnp_CreateDate: timeStamp(now),
    vnp_ExpireDate: timeStamp(new Date(now.getTime() + 15 * 60_000)),
    vnp_ReturnUrl: returnUrl,
  });
  params.set('vnp_SecureHash', sign(params, config.vnpHashSecret));
  return { redirectUrl: `${config.vnpUrl}?${params.toString()}`, returnUrl };
}
export function verifyReturn(returnQuery, payment, config) {
  const bad = () => {
    throw Object.assign(new Error('Kết quả VNPay không hợp lệ.'), {
      status: 400,
      code: 'VALIDATION_ERROR',
      fields: { returnQuery: 'Chữ ký, mã giao dịch hoặc số tiền không hợp lệ.' },
    });
  };
  if (!ready(config) || typeof returnQuery !== 'string' || returnQuery.length > 8192) bad();
  const params = new URLSearchParams(returnQuery.replace(/^\?/, ''));
  const entries = [...params.entries()];
  if (
    !entries.length ||
    entries.some(([key]) => !key.startsWith('vnp_')) ||
    new Set(entries.map(([key]) => key)).size !== entries.length
  )
    bad();
  const hash = params.get('vnp_SecureHash');
  if (!hash || !/^[a-f0-9]{128}$/i.test(hash)) bad();
  const expected = sign(params, config.vnpHashSecret);
  if (!timingSafeEqual(Buffer.from(hash.toLowerCase(), 'hex'), Buffer.from(expected, 'hex'))) bad();
  if (
    params.get('vnp_TmnCode') !== config.vnpTmnCode ||
    params.get('vnp_TxnRef') !== gatewayRef(payment) ||
    params.get('vnp_Amount') !== String(payment.amount * 100)
  )
    bad();
  if (
    !/^\d{2}$/.test(params.get('vnp_ResponseCode') || '') ||
    !/^\d{2}$/.test(params.get('vnp_TransactionStatus') || '')
  )
    bad();
  return params.get('vnp_ResponseCode') === '00' && params.get('vnp_TransactionStatus') === '00'
    ? 'success'
    : 'failed';
}
