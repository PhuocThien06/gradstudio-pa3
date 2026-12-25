import fs from 'node:fs/promises';
import path from 'node:path';

const types = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};
export function decodePreview(body) {
  const fields = {};
  if (typeof body.name !== 'string' || !body.name.trim() || body.name.trim().length > 120)
    fields.name = 'Tên ảnh cần 1–120 ký tự.';
  if (!types[body.type]) fields.type = 'Chỉ nhận JPEG, PNG hoặc WebP.';
  if (!Number.isInteger(body.size) || body.size < 1 || body.size > 5 * 1024 * 1024)
    fields.size = 'Ảnh tối đa 5 MiB.';
  let bytes;
  if (
    typeof body.dataUrl !== 'string' ||
    !types[body.type] ||
    !body.dataUrl.startsWith(`data:${body.type};base64,`)
  )
    fields.dataUrl = 'Dữ liệu ảnh không hợp lệ.';
  else {
    const encoded = body.dataUrl.slice(`data:${body.type};base64,`.length);
    if (!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(encoded))
      fields.dataUrl = 'Dữ liệu ảnh không hợp lệ.';
    else bytes = Buffer.from(encoded, 'base64');
  }
  if (bytes) {
    if (bytes.length > 5 * 1024 * 1024 || bytes.length !== body.size)
      fields.size = 'Ảnh tối đa 5 MiB hoặc kích thước không khớp.';
    const actual =
      bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'))
        ? 'image/png'
        : bytes.length >= 3 && bytes.subarray(0, 3).equals(Buffer.from('ffd8ff', 'hex'))
          ? 'image/jpeg'
          : bytes.length >= 12 &&
              bytes.toString('ascii', 0, 4) === 'RIFF' &&
              bytes.toString('ascii', 8, 12) === 'WEBP'
            ? 'image/webp'
            : null;
    if (actual !== body.type) fields.dataUrl = 'Nội dung ảnh không đúng định dạng.';
  }
  if (Object.keys(fields).length)
    throw Object.assign(new Error('Dữ liệu chưa hợp lệ.'), {
      status: 400,
      code: 'VALIDATION_ERROR',
      fields,
    });
  return bytes;
}
export async function storePreview(dir, id, type, bytes) {
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, id + types[type]), bytes, { flag: 'wx' });
}
export async function openPreview(dir, id) {
  for (const [type, extension] of Object.entries(types)) {
    try {
      return [await fs.readFile(path.join(dir, id + extension)), type];
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }
  return null;
}
