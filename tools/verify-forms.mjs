import assert from "node:assert/strict";
import fs from "node:fs";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url),
  { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const root = fileURLToPath(new URL("../", import.meta.url)),
  base = "http://127.0.0.1:4573";
let mock, web, browser;
const report = { checks: [] };
async function launch(script, env) {
  const p = spawn(process.execPath, [script], {
    cwd: root,
    env: { ...process.env, ...env },
    stdio: "pipe",
  });
  await new Promise((resolve, reject) => {
    p.stdout.on("data", (d) => {
      if (String(d).includes("http://")) resolve();
    });
    p.once("exit", (c) => reject(new Error("Server exit " + c)));
  });
  return p;
}
async function stop(p) {
  if (p && p.exitCode === null)
    await new Promise((r) => {
      p.once("exit", r);
      p.kill();
    });
}
try {
  mock = await launch("mock/server.mjs", { PORT: "3601", MOCK_MODE: "normal" });
  web = await launch("tools/serve.mjs", { WEB_PORT: "4573", API_PORT: "3601" });
  browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || "chrome",
    headless: true,
  });
  const page = await browser.newPage({ viewport: { width: 360, height: 900 } });
  let posts = 0;
  page.on("request", (r) => {
    if (r.method() === "POST") posts++;
  });
  await page.goto(base + "/login");
  await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();
  await page.getByText("Nhập email hợp lệ.", { exact: true }).waitFor();
  assert.equal(posts, 0);
  report.checks.push(
    "Client validation blocks blank sign-in without a network request",
  );
  await page.getByLabel("Email", { exact: true }).fill("linh@gradstudio.test");
  await page.getByLabel("Mật khẩu", { exact: true }).fill("linh-demo");
  await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();
  await page.waitForURL("**/account");
  await page.goto(base + "/conversations/c-linh");
  await page
    .getByLabel("Tin nhắn", { exact: true })
    .fill("Giữ lại lời nhắn sau lỗi.");
  await page.route("**/api/conversations/c-linh/messages", (r) =>
    r.fulfill({
      status: 400,
      contentType: "application/json",
      body: JSON.stringify({
        error: {
          code: "VALIDATION_ERROR",
          message: "Dữ liệu chưa hợp lệ.",
          fields: { text: "Tin nhắn bị từ chối trong phép thử 400." },
        },
      }),
    }),
  );
  await page.getByRole("button", { name: "Gửi tin nhắn", exact: true }).click();
  await page
    .getByText("Tin nhắn bị từ chối trong phép thử 400.", { exact: true })
    .waitFor();
  const field = page.getByLabel("Tin nhắn", { exact: true });
  assert.equal(await field.inputValue(), "Giữ lại lời nhắn sau lỗi.");
  assert.equal(await field.getAttribute("aria-invalid"), "true");
  const ids = (await field.getAttribute("aria-describedby")).split(" ");
  assert(ids.some((id) => id.endsWith("-error")));
  report.checks.push(
    "Injected contract 400 maps text error to its field, aria-describedby and preserves input",
  );
  await page.unroute("**/api/conversations/c-linh/messages");
  const count = posts;
  await page
    .getByRole("button", { name: "Gửi tin nhắn", exact: true })
    .dblclick();
  await page.getByText("Tin nhắn đã gửi.", { exact: true }).waitFor();
  assert.equal(posts - count, 1);
  report.checks.push(
    "Double click submits once while request is pending, then succeeds against actual mock",
  );
  await page.getByRole("button", { name: /^Đăng xuất/ }).click();
  await page.waitForURL("**/login");
  await page.getByLabel("Email", { exact: true }).fill("thao@gradstudio.test");
  await page.getByLabel("Mật khẩu", { exact: true }).fill("thao-demo");
  await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();
  await page.waitForURL("**/admin");
  await page.goto(base + "/admin/conversations/c-linh");
  await page.getByLabel("Bắt đầu trang điểm", { exact: true }).fill("07:00");
  await page.getByLabel("Bắt đầu chụp", { exact: true }).fill("08:00");
  await page.getByLabel("Kết thúc chụp", { exact: true }).fill("10:00");
  const before = posts;
  await page
    .getByRole("button", { name: "Kiểm tra xung đột", exact: true })
    .click();
  await page.getByText("Giờ làm việc 08:00–20:00.", { exact: true }).waitFor();
  assert.equal(posts, before);
  assert.equal(
    await page.getByLabel("Bắt đầu trang điểm", { exact: true }).inputValue(),
    "07:00",
  );
  report.checks.push(
    "Opening hours from API are validated before sending and input stays editable",
  );
  await page.getByLabel("Bắt đầu trang điểm", {exact:true}).fill("23:00");
  await page.getByLabel("Bắt đầu chụp", {exact:true}).fill("00:00");
  await page.getByLabel("Kết thúc chụp", {exact:true}).fill("02:00");
  const overnightBefore=posts;
  await page.getByRole("button", {name:"Kiểm tra xung đột",exact:true}).click();
  await page.getByText("Bắt đầu chụp sau trang điểm đúng 1 giờ.",{exact:true}).waitFor();
  assert.equal(posts,overnightBefore);
  report.checks.push("Overnight rollover is rejected on the client before an availability request");
  report.passed = true;
  console.log("PASS FORMS", report.checks.length, "focused behavior checks");
} catch (e) {
  report.passed = false;
  report.failure = e.stack;
  console.error(e.stack);
  process.exitCode = 1;
} finally {
  if (browser) await browser.close();
  await stop(mock);
  await stop(web);
  fs.writeFileSync(
    new URL("../evidence/forms.json", import.meta.url),
    JSON.stringify(report, null, 2),
  );
}
