import assert from "node:assert/strict";
import fs from "node:fs";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../", import.meta.url)),
  base = "http://127.0.0.1:3501";
let server;
const results = [];
async function start(mode = "normal") {
  if (server)
    await new Promise((r) => {
      server.once("exit", r);
      server.kill();
    });
  server = spawn(process.execPath, ["mock/server.mjs"], {
    cwd: root,
    env: { ...process.env, PORT: "3501", MOCK_MODE: mode },
    stdio: "pipe",
  });
  await new Promise((resolve, reject) => {
    server.stdout.on("data", (d) => {
      if (String(d).includes("http://")) resolve();
    });
    server.once("exit", (code) => reject(new Error("Mock exited " + code)));
  });
}
async function call(method, url, role, body, status = 200, raw = false) {
  const res = await fetch(base + url, {
    method,
    headers: {
      ...(role ? { Authorization: "Bearer token-u-" + role } : {}),
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
    },
    ...(body !== undefined ? { body: raw ? body : JSON.stringify(body) } : {}),
  });
  const data = await res.json();
  results.push({ method, url, status: res.status, expected: status });
  assert.equal(res.status, status, JSON.stringify({ method, url, data }));
  if (status >= 400) {
    assert.deepEqual(Object.keys(data), ["error"]);
    assert.deepEqual(Object.keys(data.error).sort(), [
      "code",
      "fields",
      "message",
    ]);
  }
  return data;
}
const schedule = {
  date: "2026-10-24",
  makeupStart: "13:00",
  shootStart: "14:00",
  shootEnd: "16:00",
  makeupArtistId: "u-mai",
  photographerId: "u-tuan",
  roomId: "room-b",
};
async function proposal(conversationId) {
  const r = await call(
    "POST",
    `/api/conversations/${conversationId}/proposals`,
    "thao",
    schedule,
    201,
  );
  const p = r.conversation.proposals.at(-1);
  await call(
    "PATCH",
    `/api/conversations/${conversationId}/proposals/${p.id}`,
    "linh",
    { decision: "accepted" },
  );
}
const report = { startedAt: new Date().toISOString(), checks: results };
try {
  await start();
  await call("POST", "/api/auth/login", null, "null", 400, true);
  await call("POST", "/api/auth/login", null, "[]", 400, true);
  await call("POST", "/api/auth/login", null, "{broken", 400, true);
  await call("GET", "/api/bookings", null, undefined, 401);
  await call("GET", "/api/settings", "thao", undefined, 403);
  await call("GET", "/api/conversations/c-linh", "tuan", undefined, 403);
  await call(
    "POST",
    "/api/conversations/c-linh/proposals",
    "linh",
    schedule,
    403,
  );
  await call(
    "PATCH",
    "/api/conversations/c-linh/proposals/missing",
    "thao",
    { decision: "accepted" },
    403,
  );
  await call(
    "POST",
    "/api/bookings",
    "thao",
    { conversationId: "c-linh", packageId: "premium" },
    409,
  );
  const clash = await call("POST", "/api/availability/check", "thao", {
    ...schedule,
    makeupStart: "09:00",
    shootStart: "10:00",
    shootEnd: "12:00",
  });
  assert.equal(clash.availability.available, false);
  assert.match(clash.availability.reasons[0], /Mai.*08:00.*12:00/);
  assert.deepEqual(clash.availability.suggestion, schedule);
  const hours = await call("GET", "/api/resources", "thao");
  assert.deepEqual(hours.hours, { openingTime: "08:00", closingTime: "20:00" });
  await call(
    "POST",
    "/api/availability/check",
    "thao",
    {
      ...schedule,
      makeupStart: "07:00",
      shootStart: "08:00",
      shootEnd: "10:00",
    },
    400,
  );
  await proposal("c-linh");
  const first = (
    await call(
      "POST",
      "/api/bookings",
      "thao",
      { conversationId: "c-linh", packageId: "premium" },
      201,
    )
  ).booking;
  assert.equal(first.id, "GS-1024");
  assert.equal(first.status, "Chờ cọc 30%");
  await call(
    "POST",
    "/api/bookings",
    "thao",
    { conversationId: "c-linh", packageId: "premium" },
    409,
  );
  const secondC = (
    await call(
      "POST",
      "/api/conversations",
      "linh",
      {
        message: "Cần thêm lịch",
        shootType: "Tốt nghiệp cá nhân",
        preferredDate: schedule.date,
        preferredTime: "09:00",
        extras: ["makeup"],
      },
      201,
    )
  ).conversation;
  await proposal(secondC.id);
  const second = (
    await call(
      "POST",
      "/api/bookings",
      "thao",
      { conversationId: secondC.id, packageId: "premium" },
      201,
    )
  ).booking;
  assert.equal(
    (await call("POST", "/api/availability/check", "thao", schedule))
      .availability.available,
    true,
    "Waiting deposits must not hold slots",
  );
  const p1 = (
    await call(
      "POST",
      `/api/bookings/${first.id}/payments`,
      "linh",
      { kind: "deposit" },
      201,
    )
  ).payment;
  const p2 = (
    await call(
      "POST",
      `/api/bookings/${second.id}/payments`,
      "linh",
      { kind: "deposit" },
      201,
    )
  ).payment;
  const paid = await call("POST", `/api/payments/${p1.id}/result`, "linh", {
    outcome: "success",
  });
  assert.equal(paid.booking.depositPaid, true);
  assert.equal(paid.booking.status, "Đã đặt lịch");
  const repeated = await call("POST", `/api/payments/${p1.id}/result`, "linh", {
    outcome: "success",
  });
  assert.equal(repeated.booking.depositPaid, true);
  await call(
    "POST",
    `/api/payments/${p1.id}/result`,
    "linh",
    { outcome: "failed" },
    409,
  );
  await call(
    "POST",
    `/api/payments/${p2.id}/result`,
    "linh",
    { outcome: "success" },
    409,
  );
  assert.equal(
    (await call("GET", `/api/bookings/${second.id}`, "linh")).booking
      .depositPaid,
    false,
  );
  const occupied = await call(
    "POST",
    "/api/availability/check",
    "thao",
    schedule,
  );
  assert.equal(
    occupied.availability.reasons.length,
    3,
    "Must check Mai, Tuấn and room separately",
  );
  const reminders = await call("GET", "/api/reminders", "linh");
  assert.equal(
    reminders.reminders.find((r) => r.bookingId === first.id).sendAt,
    "2026-10-23T06:00:00.000Z",
  );
  await call(
    "PUT",
    "/api/settings",
    "superadmin",
    { openingTime: "08:00", closingTime: "12:00", reminderHours: 24 },
    409,
  );
  await call("PUT", "/api/settings", "superadmin", {
    openingTime: "08:00",
    closingTime: "20:00",
    reminderHours: 48,
  });
  assert.equal(
    (await call("GET", "/api/reminders", "linh")).reminders.find(
      (r) => r.bookingId === first.id,
    ).sendAt,
    "2026-10-22T06:00:00.000Z",
  );
  await call(
    "POST",
    `/api/bookings/${first.id}/payments`,
    "linh",
    { kind: "balance" },
    409,
  );
  await call(
    "POST",
    `/api/bookings/${first.id}/previews`,
    "tuan",
    {
      name: "bad.txt",
      type: "text/plain",
      size: 10,
      dataUrl: "data:text/plain;base64,QQ==",
    },
    400,
  );
  await call(
    "POST",
    `/api/bookings/${first.id}/previews`,
    "tuan",
    {
      name: "big.png",
      type: "image/png",
      size: 5242881,
      dataUrl: "data:image/png;base64,QQ==",
    },
    400,
  );
  const added = await call(
    "POST",
    `/api/bookings/${first.id}/previews`,
    "tuan",
    {
      name: "preview.png",
      type: "image/png",
      size: 68,
      dataUrl:
        "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/lN0AAAAASUVORK5CYII=",
    },
    201,
  );
  const photo = added.booking.photos[0].id;
  await call(
    "PUT",
    `/api/bookings/${first.id}/selection`,
    "linh",
    { photoIds: [photo] },
    409,
  );
  await call("PATCH", `/api/jobs/job-${first.id}-u-tuan`, "tuan", {
    status: "Hoàn thành",
  });
  await call(
    "PUT",
    `/api/bookings/${first.id}/selection`,
    "linh",
    { photoIds: [photo, photo] },
    400,
  );
  await call(
    "PUT",
    `/api/bookings/${first.id}/selection`,
    "linh",
    { photoIds: ["missing"] },
    400,
  );
  await call("PUT", `/api/bookings/${first.id}/selection`, "linh", {
    photoIds: [photo],
  });
  await call(
    "PUT",
    `/api/bookings/${first.id}/delivery`,
    "thao",
    { url: "https://example.com/final.zip" },
    409,
  );
  const balance = (
    await call(
      "POST",
      `/api/bookings/${first.id}/payments`,
      "linh",
      { kind: "balance" },
      201,
    )
  ).payment;
  await call("POST", `/api/payments/${balance.id}/result`, "linh", {
    outcome: "failed",
  });
  const balance2 = (
    await call(
      "POST",
      `/api/bookings/${first.id}/payments`,
      "linh",
      { kind: "balance" },
      201,
    )
  ).payment;
  await call("POST", `/api/payments/${balance2.id}/result`, "linh", {
    outcome: "success",
  });
  await call("POST", `/api/bookings/${first.id}/receive`, "linh", {}, 409);
  await call(
    "PUT",
    `/api/bookings/${first.id}/delivery`,
    "thao",
    { url: "http://example.com/final.zip" },
    400,
  );
  await call("PUT", `/api/bookings/${first.id}/delivery`, "thao", {
    url: "https://example.com/final.zip",
  });
  await call("POST", `/api/bookings/${first.id}/receive`, "linh", {});
  assert.equal(
    (await call("GET", "/api/conversations/c-linh", "linh")).conversation
      .status,
    "Hoàn thành",
  );
  await call(
    "PATCH",
    `/api/bookings/${first.id}`,
    "thao",
    { action: "cancel" },
    409,
  );
  await call("PATCH", "/api/bookings/GS-1023", "thao", { action: "cancel" });
  assert(
    !(await call("GET", "/api/jobs", "tuan")).jobs.some(
      (j) => j.bookingId === "GS-1023",
    ),
  );
  assert(
    !(await call("GET", "/api/reminders", "linh")).reminders.some(
      (r) => r.bookingId === "GS-1023",
    ),
  );
  await start("empty");
  const e = await call("GET", "/api/bookings/GS-1023", "linh");
  assert.deepEqual(e.booking.photos, []);
  assert.deepEqual(e.booking.selectedPhotoIds, []);
  const c = await call("GET", "/api/conversations/c-linh", "linh");
  assert.deepEqual(c.conversation.request.extras, []);
  assert.deepEqual(c.conversation.messages, []);
  await call("GET", "/api/resources", "thao");
  await start("error");
  await call("POST", "/api/auth/login", null, {
    email: "linh@gradstudio.test",
    password: "linh-demo",
  });
  await call("GET", "/api/bookings", "linh", undefined, 500);
  await call(
    "POST",
    "/api/conversations/c-linh/messages",
    "linh",
    "null",
    500,
    true,
  );
  await start("slow");
  const time = Date.now();
  await call("GET", "/api/bookings", "linh");
  assert(Date.now() - time >= 1900);
  await start("normal");
  await call("GET", "/api/bookings", "linh");
  report.passed = true;
  console.log(
    "PASS API INVARIANTS",
    results.length,
    "requests, payment race/idempotency, validation, roles and modes",
  );
} catch (e) {
  report.passed = false;
  report.failure = e.stack;
  console.error(e.message);
  process.exitCode = 1;
} finally {
  if (server)
    await new Promise((r) => {
      server.once("exit", r);
      server.kill();
    });
  report.finishedAt = new Date().toISOString();
  fs.writeFileSync(
    new URL("../evidence/api-invariants.json", import.meta.url),
    JSON.stringify(report, null, 2),
  );
}
