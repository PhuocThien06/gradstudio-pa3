import path from 'node:path';
import { fileURLToPath } from 'node:url';
import nodemailer from 'nodemailer';
import { config as defaultConfig } from './config.mjs';
import { withState, pool } from './data.mjs';

export async function sendReminders(config = defaultConfig) {
  if (!config.smtpHost || !config.mailFrom) throw new Error('SMTP_HOST and MAIL_FROM are required');
  const transport = nodemailer.createTransport({
    host: config.smtpHost,
    port: config.smtpPort,
    secure: false,
    ...(config.smtpUser ? { auth: { user: config.smtpUser, pass: config.smtpPass } } : {}),
  });
  try {
    return await withState(async (state) => {
      let sent = 0;
      for (const reminder of state.reminders) {
        if (
          reminder.emailStatus === 'Đã gửi' ||
          new Date(reminder.sendAt) > new Date(config.appNow)
        )
          continue;
        const booking = state.bookings.find(
          (item) => item.id === reminder.bookingId && item.status !== 'Đã hủy',
        );
        if (!booking) continue;
        const customer = state.users.find((user) => user.id === booking.customerId);
        if (!customer) continue;
        await transport.sendMail({
          from: config.mailFrom,
          to: customer.email,
          subject: `GradStudio: nhắc lịch ${booking.id}`,
          text: `Booking ${booking.id}. ${reminder.text}`,
        });
        reminder.emailStatus = 'Đã gửi';
        sent += 1;
      }
      return sent;
    }, true);
  } finally {
    transport.close();
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  sendReminders()
    .then((count) => {
      console.log(`Sent ${count} reminders`);
      return pool.end();
    })
    .catch(async (error) => {
      console.error(error);
      process.exitCode = 1;
      await pool.end();
    });
}
