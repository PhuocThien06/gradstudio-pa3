import { test, before, beforeEach, after } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import net from 'node:net';
import fs from 'node:fs/promises';
import path from 'node:path';
import { createApp } from '../src/app.mjs';
import { seed } from '../src/seed.mjs';
import { pool } from '../src/data.mjs';
import { config } from '../src/config.mjs';

let server;
let base;
before(async () => {
  server = createApp().listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
beforeEach(seed);
after(async () => {
  await new Promise((resolve) => server.close(resolve));
  await pool.end();
});

async function send(method, path, token, body, headers = {}) {
  const response = await fetch(base + path, {
    method,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  const type = response.headers.get('content-type') || '';
  const data = type.includes('application/json')
    ? await response.json()
    : await response.arrayBuffer();
  return { status: response.status, data, headers: response.headers };
}
async function login(name) {
  const passwords = {
    linh: 'linh-demo',
    customer2: 'customer2-demo',
    thao: 'thao-demo',
    mai: 'mai-demo',
    tuan: 'tuan-demo',
    staff3: 'staff3-demo',
    superadmin: 'superadmin-demo',
  };
  const result = await send('POST', '/api/auth/login', null, {
    email: `${name}@gradstudio.test`,
    password: passwords[name],
  });
  assert.equal(result.status, 200, JSON.stringify(result.data));
  assert.ok(result.data.token);
  return result.data.token;
}
const schedule = {
  date: '2026-10-24',
  makeupStart: '13:00',
  shootStart: '14:00',
  shootEnd: '16:00',
  makeupArtistId: 'u-mai',
  photographerId: 'u-tuan',
  roomId: 'room-b',
};
async function createBooking() {
  const admin = await login('thao');
  const customer = await login('linh');
  let r = await send('POST', '/api/conversations/c-linh/proposals', admin, schedule);
  assert.equal(r.status, 201, JSON.stringify(r.data));
  const id = r.data.conversation.proposals.at(-1).id;
  r = await send('PATCH', `/api/conversations/c-linh/proposals/${id}`, customer, {
    decision: 'accepted',
  });
  assert.equal(r.status, 200, JSON.stringify(r.data));
  r = await send('POST', '/api/bookings', admin, {
    conversationId: 'c-linh',
    packageId: 'premium',
  });
  assert.equal(r.status, 201, JSON.stringify(r.data));
  return { admin, customer, booking: r.data.booking };
}
function signedReturn(payment, code = '00', override = {}) {
  const params = new URLSearchParams({
    vnp_Amount: String(payment.amount * 100),
    vnp_TmnCode: config.vnpTmnCode,
    vnp_TxnRef: new URL(payment.redirectUrl).searchParams.get('vnp_TxnRef'),
    vnp_ResponseCode: code,
    vnp_TransactionStatus: code,
    vnp_TransactionNo: '987654321',
    vnp_PayDate: '20261023150000',
    ...override,
  });
  const entries = [...params].sort(([a], [b]) => a.localeCompare(b));
  const message = new URLSearchParams(entries).toString();
  params.set(
    'vnp_SecureHash',
    createHmac('sha512', config.vnpHashSecret).update(message).digest('hex'),
  );
  return params.toString();
}
async function deposit(booking, customer, code = '00') {
  const created = await send('POST', `/api/bookings/${booking.id}/payments`, customer, {
    kind: 'deposit',
  });
  assert.equal(created.status, 201, JSON.stringify(created.data));
  const payment = created.data.payment;
  const confirmed = await send('POST', `/api/payments/${payment.id}/result`, customer, {
    returnQuery: signedReturn(payment, code),
  });
  assert.equal(confirmed.status, 200, JSON.stringify(confirmed.data));
  return { payment, confirmed };
}

test('R1 clash checks staff and room, names Mai, and offers a free time', async () => {
  const admin = await login('thao');
  const conflict = await send('POST', '/api/availability/check', admin, {
    ...schedule,
    makeupStart: '09:00',
    shootStart: '10:00',
    shootEnd: '12:00',
  });
  assert.equal(conflict.status, 200);
  assert.equal(conflict.data.availability.available, false);
  assert.match(conflict.data.availability.reasons.join(' '), /Mai.*08:00.*12:00/);
  assert.equal(conflict.data.availability.suggestion.makeupStart, '13:00');
  const free = await send('POST', '/api/availability/check', admin, schedule);
  assert.equal(free.data.availability.available, true);
});

test('R2 booking requires the customer to accept the proposed time', async () => {
  const admin = await login('thao');
  const refused = await send('POST', '/api/bookings', admin, {
    conversationId: 'c-linh',
    packageId: 'premium',
  });
  assert.equal(refused.status, 409);
  const made = await createBooking();
  assert.equal(made.booking.status, 'Chờ cọc 30%');
  assert.equal(made.booking.conversationId, 'c-linh');
});

test('R3 price, deposit and remainder come from the package', async () => {
  const { customer, booking } = await createBooking();
  assert.equal(booking.price, 1800000);
  assert.equal(booking.deposit, 540000);
  assert.equal(booking.remainder, 1260000);
  const p = await send('POST', `/api/bookings/${booking.id}/payments`, customer, {
    kind: 'deposit',
    amount: 1,
    price: 1,
  });
  assert.equal(p.status, 201);
  assert.equal(p.data.payment.amount, 540000);
});

test('R4 successful signed deposit rechecks resources and creates jobs and a reminder once', async () => {
  const { customer, booking } = await createBooking();
  const { payment, confirmed } = await deposit(booking, customer);
  assert.equal(confirmed.data.booking.status, 'Đã đặt lịch');
  const reminder = await send('GET', '/api/reminders', customer);
  assert.equal(reminder.data.reminders.filter((r) => r.bookingId === booking.id).length, 1);
  const jobs = await send('GET', '/api/jobs', await login('tuan'));
  assert.equal(jobs.data.jobs.filter((j) => j.bookingId === booking.id).length, 1);
  const again = await send('POST', `/api/payments/${payment.id}/result`, customer, {
    returnQuery: signedReturn(payment),
  });
  assert.equal(again.status, 200);
  const jobsAgain = await send('GET', '/api/jobs', await login('tuan'));
  assert.equal(jobsAgain.data.jobs.filter((j) => j.bookingId === booking.id).length, 1);
});

test('R4 second pending booking stays unpaid and names the resource taken at deposit', async () => {
  const { customer, booking } = await createBooking();
  const pending = await send('POST', `/api/bookings/${booking.id}/payments`, customer, {
    kind: 'deposit',
  });
  assert.equal(pending.status, 201);
  await deposit({ id: 'GS-1022' }, customer);
  const refused = await send('POST', `/api/payments/${pending.data.payment.id}/result`, customer, {
    returnQuery: signedReturn(pending.data.payment),
  });
  assert.equal(refused.status, 409);
  assert.match(refused.data.error.message, /Mai|Phòng B/);
  const unchanged = await send('GET', `/api/bookings/${booking.id}`, customer);
  assert.equal(unchanged.data.booking.depositPaid, false);
  assert.equal(unchanged.data.booking.status, 'Chờ cọc 30%');
});

test('R5 only owner chooses from booking previews within the package limit', async () => {
  const customer = await login('linh');
  const other = await login('customer2');
  const own = await send('GET', '/api/bookings/GS-1023', customer);
  assert.equal(own.status, 200);
  const ids = own.data.booking.photos.map((p) => p.id);
  const denied = await send('PUT', '/api/bookings/GS-1023/selection', other, {
    photoIds: [ids[0]],
  });
  assert.ok([403, 404].includes(denied.status));
  const overflow = await send('PUT', '/api/bookings/GS-1023/selection', customer, {
    photoIds: ids.slice(0, 31),
  });
  assert.equal(overflow.status, 400);
  const selected = await send('PUT', '/api/bookings/GS-1023/selection', customer, {
    photoIds: ids.slice(0, 30),
  });
  assert.equal(selected.status, 200);
});

test('R5 paid photo selection cannot be changed after the balance succeeds', async () => {
  const customer = await login('linh');
  const before = await send('GET', '/api/bookings/GS-1021', customer);
  assert.equal(before.status, 200);
  assert.equal(before.data.booking.balancePaid, true);
  const original = before.data.booking.selectedPhotoIds;
  const different = before.data.booking.photos.find((photo) => !original.includes(photo.id));
  assert.ok(different);
  const changed = await send('PUT', '/api/bookings/GS-1021/selection', customer, {
    photoIds: [different.id],
  });
  assert.equal(changed.status, 409);
  const after = await send('GET', '/api/bookings/GS-1021', customer);
  assert.deepEqual(after.data.booking.selectedPhotoIds, original);
});

test('R6 remaining payment and receipt require earlier steps', async () => {
  const customer = await login('linh');
  const early = await send('POST', '/api/bookings/GS-1023/payments', customer, { kind: 'balance' });
  assert.equal(early.status, 409);
  const receipt = await send('POST', '/api/bookings/GS-1023/receive', customer, {});
  assert.equal(receipt.status, 409);
});

test('R6 full server flow advances only after shoot, preview, selection, balance and delivery', async () => {
  const { admin, customer, booking } = await createBooking();
  await deposit(booking, customer);
  const staff = await login('tuan');
  let response = await send('PATCH', `/api/jobs/job-${booking.id}-u-tuan`, staff, {
    status: 'Hoàn thành',
  });
  assert.equal(response.status, 200);
  const image = Buffer.from('89504e470d0a1a0a0000000049454e44ae426082', 'hex');
  response = await send('POST', `/api/bookings/${booking.id}/previews`, staff, {
    name: 'preview.png',
    type: 'image/png',
    size: image.length,
    dataUrl: `data:image/png;base64,${image.toString('base64')}`,
  });
  assert.equal(response.status, 201, JSON.stringify(response.data));
  const photo = response.data.booking.photos.at(-1);
  response = await send('GET', photo.url, customer);
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /^image\/png/);
  response = await send('PUT', `/api/bookings/${booking.id}/selection`, customer, {
    photoIds: [photo.id],
  });
  assert.equal(response.status, 200);
  response = await send('POST', `/api/bookings/${booking.id}/payments`, customer, {
    kind: 'balance',
  });
  assert.equal(response.status, 201);
  assert.equal(response.data.payment.amount, 1260000);
  const payment = response.data.payment;
  response = await send('POST', `/api/payments/${payment.id}/result`, customer, {
    returnQuery: signedReturn(payment),
  });
  assert.equal(response.status, 200);
  response = await send('PUT', `/api/bookings/${booking.id}/delivery`, admin, {
    url: 'https://example.com/gradstudio/final.zip',
  });
  assert.equal(response.status, 200);
  response = await send('POST', `/api/bookings/${booking.id}/receive`, customer, {});
  assert.equal(response.status, 200);
  assert.equal(response.data.booking.status, 'Hoàn thành');
  const reread = await send('GET', `/api/bookings/${booking.id}`, customer);
  assert.equal(reread.data.booking.status, 'Hoàn thành');
});

test('R6 paid shoot cannot regress when photographer updates the job', async () => {
  const customer = await login('linh');
  const staff = await login('tuan');
  const booking = (await send('GET', '/api/bookings/GS-1023', customer)).data.booking;
  assert.equal(
    (
      await send('PUT', '/api/bookings/GS-1023/selection', customer, {
        photoIds: [booking.photos[0].id],
      })
    ).status,
    200,
  );
  const payment = (
    await send('POST', '/api/bookings/GS-1023/payments', customer, { kind: 'balance' })
  ).data.payment;
  assert.equal(
    (
      await send('POST', `/api/payments/${payment.id}/result`, customer, {
        returnQuery: signedReturn(payment),
      })
    ).status,
    200,
  );
  const changed = await send('PATCH', '/api/jobs/job-GS-1023-u-tuan', staff, {
    status: 'Đang thực hiện',
  });
  assert.equal(changed.status, 409);
  const after = (await send('GET', '/api/bookings/GS-1023', customer)).data.booking;
  assert.equal(after.shootDone, true);
  assert.equal(after.balancePaid, true);
  const jobs = (await send('GET', '/api/jobs', staff)).data.jobs;
  assert.equal(jobs.find((job) => job.id === 'job-GS-1023-u-tuan').status, 'Hoàn thành');
});

test('R7 reschedule rechecks clash and cancellation frees resources', async () => {
  const { admin, booking } = await createBooking();
  await deposit(booking, await login('linh'));
  const collision = await send('PATCH', `/api/bookings/${booking.id}`, admin, {
    action: 'reschedule',
    ...schedule,
    makeupStart: '09:00',
    shootStart: '10:00',
    shootEnd: '12:00',
  });
  assert.equal(collision.status, 409);
  const cancelled = await send('PATCH', `/api/bookings/${booking.id}`, admin, { action: 'cancel' });
  assert.equal(cancelled.status, 200);
  const availability = await send('POST', '/api/availability/check', admin, schedule);
  assert.equal(availability.data.availability.available, true);
});

test('R8 signed result rejects forged amount and failed payment changes nothing', async () => {
  const { customer, booking } = await createBooking();
  const made = await send('POST', `/api/bookings/${booking.id}/payments`, customer, {
    kind: 'deposit',
  });
  const payment = made.data.payment;
  const forged = await send('POST', `/api/payments/${payment.id}/result`, customer, {
    returnQuery: signedReturn(payment, '00', { vnp_Amount: '100' }),
  });
  assert.equal(forged.status, 400);
  const unsigned = await send('POST', `/api/payments/${payment.id}/result`, customer, {
    outcome: 'success',
  });
  assert.equal(unsigned.status, 400);
  const failed = await send('POST', `/api/payments/${payment.id}/result`, customer, {
    returnQuery: signedReturn(payment, '24'),
  });
  assert.equal(failed.status, 200);
  assert.equal(failed.data.booking.depositPaid, false);
});

test('R8 VNPay URL uses an alphanumeric reference and the server amount', async () => {
  const { customer, booking } = await createBooking();
  const made = await send('POST', `/api/bookings/${booking.id}/payments`, customer, {
    kind: 'deposit',
  });
  assert.equal(made.status, 201);
  const url = new URL(made.data.payment.redirectUrl);
  assert.equal(url.hostname, 'sandbox.vnpayment.vn');
  assert.match(url.searchParams.get('vnp_TxnRef'), /^[A-Za-z0-9]+$/);
  assert.equal(url.searchParams.get('vnp_Amount'), '54000000');
  assert.ok(url.searchParams.get('vnp_ReturnUrl').startsWith('http://localhost:4173/'));
});

test('R8 public IPN verifies the signature, updates once, and rejects a forged callback', async () => {
  const { customer, booking } = await createBooking();
  const made = await send('POST', `/api/bookings/${booking.id}/payments`, customer, {
    kind: 'deposit',
  });
  const payment = made.data.payment;
  const forged = await send(
    'GET',
    `/vnpay/ipn?${signedReturn(payment, '00', { vnp_Amount: '100' })}`,
  );
  assert.equal(forged.status, 200);
  assert.equal(forged.data.RspCode, '97');
  const before = await send('GET', `/api/bookings/${booking.id}`, customer);
  assert.equal(before.data.booking.depositPaid, false);
  const query = signedReturn(payment);
  const valid = await send('GET', `/vnpay/ipn?${query}`);
  assert.equal(valid.status, 200);
  assert.equal(valid.data.RspCode, '00');
  const duplicate = await send('GET', `/vnpay/ipn?${query}`);
  assert.equal(duplicate.status, 200);
  assert.equal(duplicate.data.RspCode, '02');
  const after = await send('GET', `/api/bookings/${booking.id}`, customer);
  assert.equal(after.data.booking.depositPaid, true);
  const reminders = await send('GET', '/api/reminders', customer);
  assert.equal(reminders.data.reminders.filter((item) => item.bookingId === booking.id).length, 1);
});

test('R9 reminder is listed for the customer and absent after cancellation', async () => {
  const { admin, customer, booking } = await createBooking();
  await deposit(booking, customer);
  const first = await send('GET', '/api/reminders', customer);
  assert.equal(first.data.reminders.filter((r) => r.bookingId === booking.id).length, 1);
  await send('PATCH', `/api/bookings/${booking.id}`, admin, { action: 'cancel' });
  const second = await send('GET', '/api/reminders', customer);
  assert.equal(second.data.reminders.filter((r) => r.bookingId === booking.id).length, 0);
});

test('R9 due reminder reaches SMTP once with booking, time and place', async () => {
  const received = [];
  const smtp = net.createServer((socket) => {
    socket.setEncoding('utf8');
    socket.write('220 local test SMTP\r\n');
    let buffer = '';
    let data = false;
    let message = '';
    socket.on('data', (chunk) => {
      buffer += chunk;
      while (buffer.includes('\r\n')) {
        const split = buffer.indexOf('\r\n');
        const line = buffer.slice(0, split);
        buffer = buffer.slice(split + 2);
        if (data) {
          if (line === '.') {
            received.push(message);
            message = '';
            data = false;
            socket.write('250 queued\r\n');
          } else message += line + '\n';
        } else if (/^EHLO|^HELO/i.test(line)) socket.write('250 localhost\r\n');
        else if (/^DATA/i.test(line)) {
          data = true;
          socket.write('354 end with dot\r\n');
        } else if (/^QUIT/i.test(line)) {
          socket.write('221 bye\r\n');
          socket.end();
        } else socket.write('250 ok\r\n');
      }
    });
  });
  await new Promise((resolve) => smtp.listen(0, '127.0.0.1', resolve));
  try {
    const { customer, booking } = await createBooking();
    await deposit(booking, customer);
    const { sendReminders } = await import('../src/reminders.mjs');
    const local = {
      ...config,
      smtpHost: '127.0.0.1',
      smtpPort: smtp.address().port,
      smtpUser: '',
      smtpPass: '',
      mailFrom: 'GradStudio <reminders@gradstudio.test>',
    };
    await sendReminders(local);
    await sendReminders(local);
    assert.equal(received.length, 1);
    assert.match(received[0], /GS-1024/);
    assert.match(received[0], /13:00/);
    const encodedBody = received[0].split('\n\n').slice(1).join('\n\n').replace(/=\n/g, '');
    const decodedBody = Buffer.from(
      encodedBody.replace(/=([0-9A-F]{2})/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16))),
      'binary',
    ).toString('utf8');
    assert.match(decodedBody, /Phòng B/);
    const list = await send('GET', '/api/reminders', customer);
    assert.equal(
      list.data.reminders.find((item) => item.bookingId === booking.id).emailStatus,
      'Đã gửi',
    );
  } finally {
    await new Promise((resolve) => smtp.close(resolve));
  }
});

test('S1 injection strings cannot sign in or expand lists', async () => {
  for (const text of ["' OR '1'='1", "'; DROP TABLE users; --"]) {
    const response = await send('POST', '/api/auth/login', null, { email: text, password: text });
    assert.ok([400, 401].includes(response.status));
  }
  const customer = await login('customer2');
  const list = await send(
    'GET',
    `/api/bookings?sort=${encodeURIComponent("'; DROP TABLE users; --")}`,
    customer,
  );
  assert.equal(list.status, 200);
  assert.ok(list.data.bookings.every((booking) => booking.customerId === 'u-customer2'));
});

test('S2 missing or forged JWT is refused', async () => {
  const noToken = await send('GET', '/api/bookings');
  assert.equal(noToken.status, 401);
  const forged = await send('GET', '/api/bookings', 'not-a-jwt');
  assert.equal(forged.status, 401);
  const jwt = await import('jsonwebtoken');
  const expired = jwt.default.sign({ sub: 'u-linh', role: 'customer' }, config.jwtSecret, {
    expiresIn: -1,
  });
  assert.equal((await send('GET', '/api/bookings', expired)).status, 401);
  const none = `${Buffer.from('{"alg":"none","typ":"JWT"}').toString('base64url')}.${Buffer.from('{"sub":"u-linh","role":"customer"}').toString('base64url')}.`;
  assert.equal((await send('GET', '/api/bookings', none)).status, 401);
});

test('S3 attacker Origin receives no CORS permission', async () => {
  const response = await send('GET', '/api/catalogue', null, undefined, {
    Origin: 'http://attacker.example',
  });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('access-control-allow-origin'), null);
});

test('S4 other customer and unassigned staff cannot act on a booking', async () => {
  const other = await login('customer2');
  const staff = await login('staff3');
  const read = await send('GET', '/api/bookings/GS-1023', other);
  assert.ok([403, 404].includes(read.status));
  const pay = await send('POST', '/api/bookings/GS-1023/payments', other, { kind: 'balance' });
  assert.ok([403, 404].includes(pay.status));
  const job = await send('PATCH', '/api/jobs/job-GS-1023-u-tuan', staff, { status: 'Hoàn thành' });
  assert.ok([403, 404].includes(job.status));
  const own = await send('GET', '/api/bookings/GS-1023', await login('linh'));
  const photoId = own.data.booking.photos[0].id;
  const preview = await send('GET', `/api/previews/${photoId}`);
  assert.equal(preview.status, 401);
  assert.ok([403, 404].includes((await send('GET', '/api/conversations/c-linh', other)).status));
  assert.ok(
    [403, 404].includes(
      (await send('POST', '/api/bookings/GS-1023/previews', staff, { name: 'x.png' })).status,
    ),
  );
  assert.equal(
    (
      await send('POST', '/api/admins', await login('thao'), {
        name: 'Admin 2',
        email: 'admin2@gradstudio.test',
        password: 'password123',
      })
    ).status,
    403,
  );
  assert.equal(
    (
      await send('PUT', '/api/settings', await login('thao'), {
        openingTime: '08:00',
        closingTime: '20:00',
        reminderHours: 24,
      })
    ).status,
    403,
  );
});

test('S5 preview upload rejects oversized and disguised files and sanitizes names', async () => {
  const staff = await login('tuan');
  const html = Buffer.from('<html>not an image</html>').toString('base64');
  const fake = await send('POST', '/api/bookings/GS-1023/previews', staff, {
    name: 'photo.jpg',
    type: 'image/jpeg',
    size: 25,
    dataUrl: `data:image/jpeg;base64,${html}`,
  });
  assert.equal(fake.status, 400);
  const oversized = await send('POST', '/api/bookings/GS-1023/previews', staff, {
    name: 'big.png',
    type: 'image/png',
    size: 5242881,
    dataUrl: 'data:image/png;base64,iVBORw0KGgo=',
  });
  assert.ok([400, 413].includes(oversized.status));
  const image = Buffer.from('89504e470d0a1a0a0000000049454e44ae426082', 'hex');
  const good = await send('POST', '/api/bookings/GS-1023/previews', staff, {
    name: '../../index.js',
    type: 'image/png',
    size: image.length,
    dataUrl: `data:image/png;base64,${image.toString('base64')}`,
  });
  assert.equal(good.status, 201);
  assert.ok(good.data.booking.photos.at(-1).url.startsWith('/api/previews/'));
});

test('C1 invalid path IDs and malformed JSON receive field errors', async () => {
  const customer = await login('linh');
  const longId = await send('GET', '/api/bookings/' + 'x'.repeat(81), customer);
  assert.equal(longId.status, 400);
  assert.equal(typeof longId.data.error.fields.id, 'string');
  const response = await fetch(base + '/api/conversations', {
    method: 'POST',
    headers: { Authorization: `Bearer ${customer}`, 'Content-Type': 'application/json' },
    body: '{bad json',
  });
  assert.equal(response.status, 400);
  assert.equal(typeof (await response.json()).error.fields.body, 'string');
});

test('S2 rejects edited and foreign-secret JWTs and gives one sign-in error', async () => {
  const jwt = await import('jsonwebtoken');
  const valid = await login('linh');
  const [header, payload, signature] = valid.split('.');
  const changed = Buffer.from(
    JSON.stringify({ ...JSON.parse(Buffer.from(payload, 'base64url').toString()), role: 'admin' }),
  ).toString('base64url');
  assert.equal(
    (await send('GET', '/api/bookings', `${header}.${changed}.${signature}`)).status,
    401,
  );
  const foreign = jwt.default.sign(
    { sub: 'u-linh', role: 'customer' },
    'test-only-other-signing-key',
    { expiresIn: '1h' },
  );
  assert.equal((await send('GET', '/api/bookings', foreign)).status, 401);
  const wrongPassword = await send('POST', '/api/auth/login', null, {
    email: 'linh@gradstudio.test',
    password: 'wrong-demo',
  });
  const unknownEmail = await send('POST', '/api/auth/login', null, {
    email: 'unknown@gradstudio.test',
    password: 'wrong-demo',
  });
  assert.equal(wrongPassword.status, 401);
  assert.deepEqual(unknownEmail.data, wrongPassword.data);
  const claims = jwt.default.decode(valid);
  assert.ok(claims.exp - claims.iat > 0 && claims.exp - claims.iat <= 86400);
});

test('S4 denies every cross-owner action and leaves lists scoped', async () => {
  const { booking } = await createBooking();
  const customer2 = await login('customer2');
  const staff3 = await login('staff3');
  const linh = await login('linh');
  const admin = await login('thao');
  const denied = [
    await send('GET', `/api/bookings/${booking.id}`, customer2),
    await send('POST', `/api/bookings/${booking.id}/payments`, customer2, { kind: 'deposit' }),
    await send('PUT', '/api/bookings/GS-1023/selection', customer2, {
      photoIds: ['photo-GS-1023-1'],
    }),
    await send('GET', '/api/conversations/c-linh', customer2),
    await send('PATCH', '/api/jobs/job-GS-1023-u-tuan', staff3, { status: 'Hoàn thành' }),
    await send('POST', '/api/bookings/GS-1023/previews', staff3, { name: 'x.png' }),
    await send('POST', '/api/bookings', linh, { conversationId: 'c-linh', packageId: 'premium' }),
    await send('PATCH', '/api/bookings/GS-1023', linh, { action: 'cancel' }),
    await send('PUT', '/api/bookings/GS-1023/delivery', linh, {
      url: 'https://example.com/photos.zip',
    }),
    await send('POST', '/api/admins', admin, {
      name: 'Other admin',
      email: 'other@gradstudio.test',
      password: 'password123',
    }),
    await send('PUT', '/api/settings', admin, {
      openingTime: '08:00',
      closingTime: '20:00',
      reminderHours: 24,
    }),
  ];
  for (const response of denied)
    assert.ok([403, 404].includes(response.status), JSON.stringify(response.data));
  const customerBookings = await send('GET', '/api/bookings', customer2);
  assert.equal(customerBookings.status, 200);
  assert.ok(customerBookings.data.bookings.every((b) => b.customerId === 'u-customer2'));
  const staffJobs = await send('GET', '/api/jobs', staff3);
  assert.equal(staffJobs.status, 200);
  assert.ok(staffJobs.data.jobs.every((j) => j.staffId === 'u-staff3'));
  const own = await send('GET', `/api/bookings/${booking.id}`, linh);
  assert.equal(own.status, 200);
  assert.equal(own.data.booking.depositPaid, false);
});

test('S5 rejected preview leaves no file and accepted file has safe path and image type', async () => {
  const staff = await login('tuan');
  const before = await fs.readdir(config.uploadDir);
  const html = Buffer.from('<html>not an image</html>');
  const invalid = await send('POST', '/api/bookings/GS-1023/previews', staff, {
    name: 'photo.jpg',
    type: 'image/jpeg',
    size: html.length,
    dataUrl: `data:image/jpeg;base64,${html.toString('base64')}`,
  });
  assert.equal(invalid.status, 400);
  assert.deepEqual(await fs.readdir(config.uploadDir), before);
  const bytes = Buffer.from('89504e470d0a1a0a0000000049454e44ae426082', 'hex');
  const saved = await send('POST', '/api/bookings/GS-1023/previews', staff, {
    name: '../../index.js',
    type: 'image/png',
    size: bytes.length,
    dataUrl: `data:image/png;base64,${bytes.toString('base64')}`,
  });
  assert.equal(saved.status, 201);
  const photo = saved.data.booking.photos.at(-1);
  const stored = (await fs.readdir(config.uploadDir)).filter((name) => !before.includes(name));
  assert.deepEqual(stored, [`${photo.id}.png`]);
  assert.equal(path.dirname(path.join(config.uploadDir, stored[0])), config.uploadDir);
  const owner = await login('linh');
  const opened = await send('GET', photo.url, owner);
  assert.equal(opened.status, 200);
  assert.match(opened.headers.get('content-type'), /^image\/png/);
  assert.equal(Buffer.compare(Buffer.from(opened.data), bytes), 0);
  assert.ok([403, 404].includes((await send('GET', photo.url, await login('customer2'))).status));
});

test('C1 optional ignoreBookingId rejects a wrong type with its field name', async () => {
  const admin = await login('thao');
  const response = await send('POST', '/api/availability/check', admin, {
    ...schedule,
    ignoreBookingId: 42,
  });
  assert.equal(response.status, 400);
  assert.equal(typeof response.data.error.fields.ignoreBookingId, 'string');
});

test('C1 required fields across resource writes report 400 per field', async () => {
  const token = {
    linh: await login('linh'),
    thao: await login('thao'),
    tuan: await login('tuan'),
    superadmin: await login('superadmin'),
  };
  const cases = [
    ['POST', '/api/auth/login', null, { password: 'linh-demo' }, 'email'],
    [
      'POST',
      '/api/conversations',
      'linh',
      { shootType: 'Tốt nghiệp', preferredDate: '2026-10-24', preferredTime: '13:00', extras: [] },
      'message',
    ],
    ['POST', '/api/conversations/c-linh/messages', 'thao', {}, 'text'],
    ['POST', '/api/availability/check', 'thao', { ...schedule, roomId: undefined }, 'roomId'],
    [
      'POST',
      '/api/conversations/c-linh/proposals',
      'thao',
      { ...schedule, date: undefined },
      'date',
    ],
    ['PATCH', '/api/conversations/c-booking/proposals/p-booking', 'linh', {}, 'decision'],
    ['POST', '/api/bookings', 'thao', { conversationId: 'c-linh' }, 'packageId'],
    ['POST', '/api/bookings/GS-1022/payments', 'linh', {}, 'kind'],
    ['PATCH', '/api/jobs/job-GS-1023-u-tuan', 'tuan', {}, 'status'],
    ['POST', '/api/bookings/GS-1023/previews', 'tuan', { name: 'photo.png' }, 'type'],
    ['PUT', '/api/bookings/GS-1023/selection', 'linh', {}, 'photoIds'],
    ['PATCH', '/api/bookings/GS-1023', 'thao', {}, 'action'],
    ['PUT', '/api/bookings/GS-1021/delivery', 'thao', {}, 'url'],
    ['POST', '/api/admins', 'superadmin', { name: 'Test Admin', password: 'password123' }, 'email'],
    [
      'PUT',
      '/api/settings',
      'superadmin',
      { openingTime: '08:00', closingTime: '20:00' },
      'reminderHours',
    ],
  ];
  for (const [method, route, actor, body, field] of cases) {
    const response = await send(method, route, token[actor], body);
    assert.equal(response.status, 400, `${method} ${route}: ${JSON.stringify(response.data)}`);
    assert.equal(response.data.error.code, 'VALIDATION_ERROR');
    assert.equal(typeof response.data.error.fields[field], 'string', `${route}: ${field}`);
    assert.equal(JSON.stringify(response.data).includes('stack'), false);
  }
});

test('R8 explicit retry uses current merchant configuration with a new attempt', async () => {
  const { booking, customer } = await createBooking();
  const first = await send('POST', `/api/bookings/${booking.id}/payments`, customer, {
    kind: 'deposit',
  });
  assert.equal(first.status, 201);
  const originalCode = config.vnpTmnCode;
  const originalSecret = config.vnpHashSecret;
  try {
    config.vnpTmnCode = 'LOCAL_REISSUE_TERMINAL';
    config.vnpHashSecret = 'test-only-merchant-secret-for-reissue';
    const second = await send('POST', `/api/bookings/${booking.id}/payments`, customer, {
      kind: 'deposit',
      retry: true,
    });
    assert.equal(second.status, 201);
    assert.notEqual(second.data.payment.id, first.data.payment.id);
    assert.equal(
      new URL(second.data.payment.redirectUrl).searchParams.get('vnp_TmnCode'),
      config.vnpTmnCode,
    );
  } finally {
    config.vnpTmnCode = originalCode;
    config.vnpHashSecret = originalSecret;
  }
});

test('R8 retry creates a new reference and cannot apply an abandoned attempt', async () => {
  const { booking, customer } = await createBooking();
  const path = `/api/bookings/${booking.id}/payments`;
  const first = await send('POST', path, customer, { kind: 'deposit' });
  assert.equal(first.status, 201);
  const oldPayment = first.data.payment;
  const same = await send('POST', path, customer, { kind: 'deposit' });
  assert.equal(same.data.payment.id, oldPayment.id);
  const wrongType = await send('POST', path, customer, { kind: 'deposit', retry: 'yes' });
  assert.equal(wrongType.status, 400);
  assert.equal(typeof wrongType.data.error.fields.retry, 'string');
  const retried = await send('POST', path, customer, { kind: 'deposit', retry: true });
  assert.equal(retried.status, 201);
  const newPayment = retried.data.payment;
  assert.notEqual(newPayment.id, oldPayment.id);
  assert.notEqual(
    new URL(newPayment.redirectUrl).searchParams.get('vnp_TxnRef'),
    new URL(oldPayment.redirectUrl).searchParams.get('vnp_TxnRef'),
  );
  assert.equal(
    (await send('GET', `/api/payments/${oldPayment.id}`, customer)).data.payment.status,
    'failed',
  );
  assert.equal(
    (await send('GET', `/api/bookings/${booking.id}`, customer)).data.booking.depositPaid,
    false,
  );
  assert.equal(
    (
      await send('POST', `/api/payments/${oldPayment.id}/result`, customer, {
        returnQuery: signedReturn(oldPayment),
      })
    ).status,
    409,
  );
  const result = await send('POST', `/api/payments/${newPayment.id}/result`, customer, {
    returnQuery: signedReturn(newPayment),
  });
  assert.equal(result.status, 200);
  assert.equal(result.data.booking.depositPaid, true);
});

test('R8 gateway reference stays unique after reseeding the same merchant database', async () => {
  let { booking, customer } = await createBooking();
  const first = await send('POST', `/api/bookings/${booking.id}/payments`, customer, {
    kind: 'deposit',
  });
  const oldRef = new URL(first.data.payment.redirectUrl).searchParams.get('vnp_TxnRef');
  await seed();
  ({ booking, customer } = await createBooking());
  const second = await send('POST', `/api/bookings/${booking.id}/payments`, customer, {
    kind: 'deposit',
  });
  assert.equal(second.data.payment.id, first.data.payment.id);
  assert.notEqual(new URL(second.data.payment.redirectUrl).searchParams.get('vnp_TxnRef'), oldRef);
});
