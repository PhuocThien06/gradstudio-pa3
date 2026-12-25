import express from 'express';
import { withState } from './data.mjs';
import { createDomain } from './domain.mjs';
import { config } from './config.mjs';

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
  app.get('/vnpay/ipn', async (req, res) => {
    try {
      const returnQuery = new URL(req.originalUrl, 'http://localhost').search.slice(1);
      const [status, payload] = await withState(
        (state) => createDomain(state, config).ipn(returnQuery),
        true,
      );
      res.status(status).json(payload);
    } catch (error) {
      if (error.status >= 500 || !error.status) console.error(error);
      const invalid = error.code === 'VALIDATION_ERROR';
      res.status(200).json({
        RspCode: invalid ? '97' : '99',
        Message: invalid ? 'Invalid checksum or payment data' : 'Transaction could not be applied',
      });
    }
  });
  app.all(/^\/api(?:\/|$)/, async (req, res, next) => {
    try {
      if (
        ['POST', 'PUT', 'PATCH'].includes(req.method) &&
        (req.body === null ||
          Array.isArray(req.body) ||
          (req.body !== undefined && typeof req.body !== 'object'))
      )
        throw apiError(400, 'VALIDATION_ERROR', 'Dữ liệu chưa hợp lệ.', {
          body: 'Gửi JSON object hợp lệ.',
        });
      const write =
        ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method) && req.path !== '/api/auth/login';
      const [status, payload, contentType] = await withState(
        (state) => createDomain(state, config).route(req),
        write,
      );
      if (contentType) res.type(contentType);
      res.status(status).send(payload);
    } catch (error) {
      next(error);
    }
  });
  app.use((req, res, next) => next(apiError(404, 'NOT_FOUND', 'Không tìm thấy dữ liệu.')));
  app.use((error, req, res, next) => {
    void next;
    const tooLarge = error.type === 'entity.too.large';
    const badJson = error instanceof SyntaxError && error.status === 400;
    const status = tooLarge ? 413 : badJson ? 400 : error.status || 500;
    const code = tooLarge
      ? 'PAYLOAD_TOO_LARGE'
      : badJson
        ? 'VALIDATION_ERROR'
        : error.code || 'INTERNAL_ERROR';
    const message = tooLarge
      ? 'Nội dung vượt quá 8 MiB.'
      : badJson
        ? 'JSON không hợp lệ.'
        : error.status
          ? error.message
          : 'Máy chủ tạm thời gặp lỗi. Vui lòng thử lại.';
    res.status(status).json({
      error: {
        code,
        message,
        fields: badJson ? { body: 'Gửi JSON hợp lệ.' } : error.fields || {},
      },
    });
    if (status === 500) console.error(error);
  });
  return app;
}
