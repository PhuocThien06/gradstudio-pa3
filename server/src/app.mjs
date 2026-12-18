import express from 'express';

export function apiError(status, code, message, fields = {}) {
  return Object.assign(new Error(message), { status, code, fields });
}

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '8mb', strict: true }));
  app.use((req, res, next) => {
    res.set('Cache-Control', 'no-store');
    res.set('X-Content-Type-Options', 'nosniff');
    next();
  });
  app.use((req, res, next) => next(apiError(404, 'NOT_FOUND', 'Không tìm thấy dữ liệu.')));
  app.use((error, req, res, next) => {
    const tooLarge = error.type === 'entity.too.large';
    const badJson = error instanceof SyntaxError && error.status === 400;
    const status = tooLarge ? 413 : badJson ? 400 : error.status || 500;
    const code = tooLarge ? 'PAYLOAD_TOO_LARGE' : badJson ? 'VALIDATION_ERROR' : error.code || 'INTERNAL_ERROR';
    const message = tooLarge ? 'Nội dung vượt quá 8 MiB.' : badJson ? 'JSON không hợp lệ.' : error.status ? error.message : 'Máy chủ tạm thời gặp lỗi. Vui lòng thử lại.';
    res.status(status).json({ error: { code, message, fields: badJson ? { body: 'Gửi JSON hợp lệ.' } : error.fields || {} } });
    if (status === 500) console.error(error);
  });
  return app;
}
