import fs from 'node:fs/promises';
import pg from 'pg';
import { config } from './config.mjs';

export const pool = new pg.Pool({ connectionString: config.databaseUrl, max: 5 });
const readTables = {
  conversations: 'SELECT data FROM conversations ORDER BY id',
  bookings: 'SELECT data FROM bookings ORDER BY id',
  payments: 'SELECT data FROM payments ORDER BY id',
  jobs: 'SELECT data FROM jobs ORDER BY id',
  reminders: 'SELECT data FROM reminders ORDER BY id',
};
const deleteTables = [
  'DELETE FROM reminders',
  'DELETE FROM jobs',
  'DELETE FROM payments',
  'DELETE FROM bookings',
  'DELETE FROM conversations',
];

export async function schema() {
  const sql = await fs.readFile(new URL('./schema.sql', import.meta.url), 'utf8');
  await pool.query(sql);
}

async function load(client) {
  const state = {};
  const singletons = await client.query('SELECT key, data FROM singleton_data');
  for (const row of singletons.rows) state[row.key] = row.data;
  const users = await client.query(
    'SELECT id, name, role, email, password_hash AS "passwordHash" FROM users ORDER BY id',
  );
  state.users = users.rows;
  for (const [name, sql] of Object.entries(readTables)) {
    const result = await client.query(sql);
    state[name] = result.rows.map((row) => row.data);
  }
  return state;
}

async function save(client, state) {
  for (const user of state.users) {
    await client.query(
      'INSERT INTO users (id, name, role, email, password_hash) VALUES ($1,$2,$3,$4,$5) ON CONFLICT (id) DO UPDATE SET name=EXCLUDED.name, role=EXCLUDED.role, email=EXCLUDED.email, password_hash=EXCLUDED.password_hash',
      [user.id, user.name, user.role, user.email, user.passwordHash],
    );
  }
  for (const key of ['catalogue', 'resources', 'settings', 'busy']) {
    await client.query(
      'INSERT INTO singleton_data (key, data) VALUES ($1,$2) ON CONFLICT (key) DO UPDATE SET data=EXCLUDED.data',
      [key, JSON.stringify(state[key])],
    );
  }
  for (const sql of deleteTables) await client.query(sql);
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
  for (const row of state.payments)
    await client.query('INSERT INTO payments (id,booking_id,data) VALUES ($1,$2,$3)', [
      row.id,
      row.bookingId,
      row,
    ]);
  for (const row of state.jobs)
    await client.query('INSERT INTO jobs (id,booking_id,staff_id,data) VALUES ($1,$2,$3,$4)', [
      row.id,
      row.bookingId,
      row.staffId,
      row,
    ]);
  for (const row of state.reminders)
    await client.query(
      'INSERT INTO reminders (id,booking_id,send_at,emailed_at,data) VALUES ($1,$2,$3,$4,$5)',
      [row.id, row.bookingId, row.sendAt, row.emailedAt || null, row],
    );
}

export async function withState(fn, write = false) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('SELECT id FROM state_lock WHERE id=1 FOR UPDATE');
    const state = await load(client);
    const result = await fn(state);
    if (write) await save(client, state);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
