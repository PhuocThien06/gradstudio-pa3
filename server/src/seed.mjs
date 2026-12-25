import fs from 'node:fs/promises';
import { hashPassword } from './passwords.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pool, schema } from './data.mjs';
import { config } from './config.mjs';

export async function seed() {
  await schema();
  await fs.mkdir(config.uploadDir, { recursive: true });
  for (const file of await fs.readdir(config.uploadDir))
    if (/^photo-GS-\d+-\d+\.(?:jpg|png|webp)$/.test(file))
      await fs.unlink(path.join(config.uploadDir, file));
  const state = JSON.parse(
    await fs.readFile(new URL('../../mock/data/seed.json', import.meta.url), 'utf8'),
  );
  const schedule = {
    date: '2026-10-24',
    makeupStart: '13:00',
    shootStart: '14:00',
    shootEnd: '16:00',
    makeupArtistId: 'u-mai',
    photographerId: 'u-tuan',
    roomId: 'room-b',
  };
  const contractConversation = structuredClone(state.conversations[0]);
  Object.assign(contractConversation, {
    id: 'c-booking',
    status: 'Đang tư vấn',
    messages: [],
    bookingId: null,
    proposals: [{ id: 'p-booking', schedule, decision: 'pending' }],
  });
  state.conversations.push(contractConversation);
  const depositFixture = structuredClone(state.bookings[0]);
  Object.assign(depositFixture, {
    id: 'GS-1022',
    conversationId: null,
    schedule,
    status: 'Chờ cọc 30%',
    depositPaid: false,
    balancePaid: false,
    shootDone: false,
    photos: [],
    selectedPhotoIds: [],
    finalUrl: null,
  });
  const deliveryFixture = structuredClone(state.bookings[0]);
  Object.assign(deliveryFixture, {
    id: 'GS-1021',
    conversationId: null,
    schedule: { ...state.bookings[0].schedule, date: '2026-10-22' },
    balancePaid: true,
    selectedPhotoIds: ['photo-seed-1'],
    finalUrl: null,
  });
  state.bookings.push(depositFixture, deliveryFixture);
  state.users.push(
    {
      id: 'u-customer2',
      name: 'Khách hàng 2',
      role: 'customer',
      email: 'customer2@gradstudio.test',
      password: 'customer2-demo',
    },
    {
      id: 'u-staff3',
      name: 'Nhân viên 3',
      role: 'staff',
      email: 'staff3@gradstudio.test',
      password: 'staff3-demo',
    },
  );
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(
      'TRUNCATE reminders, jobs, payments, bookings, conversations, singleton_data, users, state_lock CASCADE',
    );
    await client.query('INSERT INTO state_lock (id) VALUES (1)');
    for (const user of state.users) {
      const hash = await hashPassword(user.password);
      await client.query(
        'INSERT INTO users (id,name,role,email,password_hash) VALUES ($1,$2,$3,$4,$5)',
        [user.id, user.name, user.role, user.email, hash],
      );
    }
    for (const key of ['catalogue', 'resources', 'settings', 'busy'])
      await client.query('INSERT INTO singleton_data (key,data) VALUES ($1,$2)', [
        key,
        JSON.stringify(state[key]),
      ]);
    for (const row of state.conversations)
      await client.query('INSERT INTO conversations (id,customer_id,data) VALUES ($1,$2,$3)', [
        row.id,
        row.customerId,
        row,
      ]);
    for (const row of state.bookings)
      await client.query(
        'INSERT INTO bookings (id,customer_id,conversation_id,data) VALUES ($1,$2,$3,$4)',
        [row.id, row.customerId, row.conversationId, row],
      );
    for (const row of state.jobs)
      await client.query('INSERT INTO jobs (id,booking_id,staff_id,data) VALUES ($1,$2,$3,$4)', [
        row.id,
        row.bookingId,
        row.staffId,
        row,
      ]);
    for (const row of state.reminders)
      await client.query(
        'INSERT INTO reminders (id,booking_id,send_at,data) VALUES ($1,$2,$3,$4)',
        [row.id, row.bookingId, row.sendAt, row],
      );
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  seed()
    .then(() => pool.end())
    .catch((error) => {
      console.error(error);
      process.exitCode = 1;
      pool.end();
    });
}
