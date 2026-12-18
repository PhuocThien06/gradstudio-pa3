CREATE TABLE IF NOT EXISTS users (
  id text PRIMARY KEY,
  name text NOT NULL,
  role text NOT NULL CHECK (role IN ('customer','admin','staff','superadmin')),
  email text NOT NULL UNIQUE,
  password_hash text NOT NULL
);
CREATE TABLE IF NOT EXISTS state_lock (id integer PRIMARY KEY CHECK (id = 1));
CREATE TABLE IF NOT EXISTS singleton_data (
  key text PRIMARY KEY CHECK (key IN ('catalogue','resources','settings','busy')),
  data jsonb NOT NULL
);
CREATE TABLE IF NOT EXISTS conversations (
  id text PRIMARY KEY,
  customer_id text NOT NULL REFERENCES users(id),
  data jsonb NOT NULL
);
CREATE TABLE IF NOT EXISTS bookings (
  id text PRIMARY KEY,
  customer_id text NOT NULL REFERENCES users(id),
  conversation_id text REFERENCES conversations(id),
  data jsonb NOT NULL
);
CREATE TABLE IF NOT EXISTS payments (
  id text PRIMARY KEY,
  booking_id text NOT NULL REFERENCES bookings(id),
  data jsonb NOT NULL
);
CREATE TABLE IF NOT EXISTS jobs (
  id text PRIMARY KEY,
  booking_id text NOT NULL REFERENCES bookings(id),
  staff_id text NOT NULL REFERENCES users(id),
  data jsonb NOT NULL
);
CREATE TABLE IF NOT EXISTS reminders (
  id text PRIMARY KEY,
  booking_id text NOT NULL REFERENCES bookings(id),
  send_at timestamptz NOT NULL,
  emailed_at timestamptz,
  data jsonb NOT NULL
);
