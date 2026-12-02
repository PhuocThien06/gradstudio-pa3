// Optional browser QA. Runtime dependency is supplied separately, never by the mock.
// PLAYWRIGHT_MODULE points to an installed playwright package (directory or main JS).
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { spawn } from "node:child_process";
const root = path.resolve(fileURLToPath(new URL("../", import.meta.url)));
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const useVitePreview = process.env.VERIFY_VITE_PREVIEW === "1";
const apiPort = useVitePreview ? 3001 : 3401,
  webPort = 4473,
  base = `http://127.0.0.1:${webPort}`,
  apiBase = `http://127.0.0.1:${apiPort}`;
fs.mkdirSync(path.join(root, "evidence"), { recursive: true });
const report = {
  startedAt: new Date().toISOString(),
  flow: [],
  routes: [],
  modes: [],
  api: [],
  consoleErrors: [],
  outsideRequests: [],
  requests: [],
  htmlValidation: [],
  serverType: useVitePreview ? "vite preview" : "built-in static server",
  consoleMessages: [],
};
let mock, web, browser, context, page;
const log = (name, detail = "") => {
  report.flow.push({ name, detail });
  console.log("PASS", name, detail);
};
const output = (name, data) =>
  fs.writeFileSync(
    path.join(root, "evidence", name),
    typeof data === "string" ? data : JSON.stringify(data, null, 2),
  );
function launch(script, env, args = []) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [script, ...args], {
      cwd: root,
      env: { ...process.env, ...env },
      stdio: ["ignore", "pipe", "pipe"],
    });
    let out = "";
    const timeout = setTimeout(
      () => reject(new Error("Server readiness timed out: " + script)),
      10000,
    );
    child.stderr.on("data", (d) => (out += d));
    child.stdout.on("data", (d) => {
      out += d;
      if (script.startsWith("mock/"))
        fs.appendFileSync(path.join(root, "evidence", "mock-requests.txt"), d);
      if (out.includes("http://")) {
        clearTimeout(timeout);
        resolve(child);
      }
    });
    child.once("exit", (code) => {
      clearTimeout(timeout);
      if (code) reject(new Error(script + " exited " + code + " " + out));
    });
  });
}
async function stop(child) {
  if (!child || child.exitCode !== null) return;
  await new Promise((resolve) => {
    child.once("exit", resolve);
    child.kill();
  });
}
async function mode(name) {
  await stop(mock);
  mock = await launch("mock/server.mjs", {
    PORT: String(apiPort),
    MOCK_MODE: name,
  });
}
async function api(method, url, role, body, status = 200) {
  const res = await fetch(apiBase + url, {
    method,
    headers: {
      ...(role ? { Authorization: "Bearer token-u-" + role } : {}),
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  const data = await res.json();
  assert.equal(res.status, status, `${method} ${url}: ${JSON.stringify(data)}`);
  report.api.push({ method, url, status });
  return data;
}
async function goto(url) {
  await page.goto(base + url);
  await page.locator("h1").waitFor();
  await page
    .getByText("Đang tải dữ liệu…", { exact: true })
    .first()
    .waitFor({ state: "hidden" });
}
async function logout() {
  const button = page.getByRole("button", { name: /^Đăng xuất/ });
  if (await button.count()) await button.click();
  await page.waitForURL(/\/login(?:\?|$)/);
}
async function login(name, home) {
  await page.goto(base + "/login");
  if (await page.getByRole("button", { name: /^Đăng xuất/ }).count())
    await logout();
  await page
    .getByLabel("Email", { exact: true })
    .fill(name + "@gradstudio.test");
  await page.getByLabel("Mật khẩu", { exact: true }).fill(name + "-demo");
  await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();
  await page.waitForURL(
    base +
      (home ||
        {
          linh: "/account",
          thao: "/admin",
          tuan: "/staff",
          mai: "/staff",
          superadmin: "/superadmin",
        }[name]),
  );
  await page
    .getByText("Đang tải dữ liệu…", { exact: true })
    .first()
    .waitFor({ state: "hidden" });
}
async function shot(name) {
  await page.screenshot({
    path: path.join(root, "evidence", name + ".png"),
    fullPage: true,
  });
}
async function validateHTML(label) {
  if (process.env.CHECK_W3C !== "1") return;
  const html = await page.content();
  output("rendered-" + label + ".html", html);
  try {
    const res = await fetch("https://validator.w3.org/nu/?out=json", {
      method: "POST",
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "User-Agent": "GradStudio-PA3-Verification/1.0",
      },
      body: html,
      signal: AbortSignal.timeout(25000),
    });
    const result = await res.json();
    output("w3c-" + label + ".json", result);
    report.htmlValidation.push({
      route: label,
      status: res.status,
      errors: result.messages?.filter((m) => m.type === "error") || [],
      warnings: result.messages?.filter((m) => m.type === "info") || [],
    });
  } catch (e) {
    report.htmlValidation.push({ route: label, unavailable: e.message });
  }
}
async function audit(route, width, role) {
  await page.setViewportSize({ width, height: 900 });
  await goto(route);
  const metrics = await page.evaluate(() => {
    const shown = (e) => {
      const s = getComputedStyle(e),
        r = e.getBoundingClientRect();
      return (
        s.display !== "none" && s.visibility !== "hidden" && r.width && r.height
      );
    };
    const headings = [
      ...document.querySelectorAll("main h1,main h2,main h3,main h4"),
    ].map((e) => ({ level: Number(e.tagName.slice(1)), text: e.textContent }));
    return {
      width: innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      h1: document.querySelectorAll("h1").length,
      landmarks: {
        header: document.querySelectorAll("header").length,
        main: document.querySelectorAll("main").length,
        footer: document.querySelectorAll("footer").length,
      },
      unlabeled: [...document.querySelectorAll("input,select,textarea")]
        .filter((e) => !e.labels?.length && !e.getAttribute("aria-label"))
        .map((e) => e.outerHTML.slice(0, 150)),
      shortTargets: [...document.querySelectorAll("a,button")]
        .filter(
          (e) =>
            shown(e) &&
            !e.classList.contains("skip") &&
            !e.disabled &&
            e.getBoundingClientRect().height < 43.9,
        )
        .map((e) => ({
          text: e.textContent,
          height: e.getBoundingClientRect().height,
        })),
      brokenImages: [...document.images]
        .filter((i) => i.complete && i.naturalWidth === 0)
        .map((i) => i.alt),
      badDescriptions: [...document.querySelectorAll("[aria-describedby]")]
        .filter((e) =>
          e
            .getAttribute("aria-describedby")
            .split(" ")
            .some((id) => !document.getElementById(id)),
        )
        .map((e) => e.id),
      headingSkips: headings.filter(
        (h, i) => i && h.level > headings[i - 1].level + 1,
      ),
      headings,
    };
  });
  report.routes.push({ route, width, role, ...metrics });
  assert.equal(
    metrics.scrollWidth,
    width,
    route + " horizontal overflow at " + width,
  );
  assert.equal(metrics.h1, 1, route + " h1 count");
  assert.equal(metrics.unlabeled.length, 0, route + " labels");
  assert.equal(metrics.badDescriptions.length, 0, route + " descriptions");
  assert.equal(metrics.headingSkips.length, 0, route + " heading order");
  assert.equal(metrics.brokenImages.length, 0, route + " broken images");
  if (width === 360)
    assert.equal(
      metrics.shortTargets.length,
      0,
      route + " tap targets " + JSON.stringify(metrics.shortTargets),
    );
  if (
    width === 360 &&
    [
      "/",
      "/admin/conversations/c-linh",
      "/bookings/GS-1023",
      "/staff",
      "/superadmin/settings",
    ].includes(route)
  )
    await shot(
      route === "/" ? "home-360" : route.replaceAll("/", "_") + "-360",
    );
  if (
    width === 1280 &&
    [
      "/login",
      "/account",
      "/bookings/GS-1023",
      "/admin/bookings/GS-1023",
      "/staff",
      "/staff/bookings/GS-1023",
      "/superadmin/admins",
    ].includes(route)
  )
    await validateHTML(route.replaceAll("/", "_") + "-" + role);
}
async function propose() {
  await page
    .getByRole("button", { name: "Kiểm tra xung đột", exact: true })
    .click();
  await page.getByText("Có xung đột tài nguyên.", { exact: true }).waitFor();
  await page
    .getByText("Mai bận 08:00–12:00 ngày 24/10/2026.", { exact: true })
    .waitFor();
  await page
    .getByRole("button", { name: "Dùng giờ đề xuất", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Kiểm tra xung đột", exact: true })
    .click();
  await page
    .getByText("Không xung đột, tài nguyên còn trống.", { exact: true })
    .waitFor();
  await page
    .getByRole("button", { name: "Gửi đề xuất đã kiểm tra", exact: true })
    .click();
  await page
    .getByText("Đã gửi đề xuất vào hội thoại.", { exact: true })
    .waitFor();
}
async function pay(buttonName, outcome) {
  await page.getByRole("button", { name: buttonName, exact: true }).click();
  await page.waitForURL(/\/payments\/pay-/);
  await page
    .getByLabel("Kết quả thanh toán thử nghiệm", { exact: true })
    .selectOption(outcome);
  await page
    .getByRole("button", { name: "Xác nhận kết quả thanh toán", exact: true })
    .click();
  await page.waitForURL(/\/payments\/result\?id=/);
  await page
    .getByRole("heading", {
      name:
        outcome === "success" ? "Thanh toán thành công" : "Thanh toán thất bại",
      exact: true,
    })
    .waitFor();
  await page.getByRole("link", { name: "Về lịch chụp", exact: true }).click();
  await page
    .getByRole("heading", { name: "Gói Tốt nghiệp Premium", exact: true })
    .waitFor();
}
try {
  output("mock-requests.txt", "");
  mock = await launch("mock/server.mjs", {
    PORT: String(apiPort),
    MOCK_MODE: "normal",
  });
  web = useVitePreview
    ? await launch("client/node_modules/vite/bin/vite.js", {}, [
        "preview",
        "client",
        "--host",
        "127.0.0.1",
        "--port",
        String(webPort),
        "--strictPort",
      ])
    : await launch("tools/serve.mjs", {
        WEB_PORT: String(webPort),
        API_PORT: String(apiPort),
      });
  const contract = spawn(
    process.execPath,
    [
      "tools/contract-check.mjs",
      "--base",
      apiBase,
      "--strict-values",
      "--json",
      "evidence/contract-final.json",
    ],
    { cwd: root, stdio: "pipe" },
  );
  let contractOut = "";
  contract.stdout.on("data", (d) => (contractOut += d));
  contract.stderr.on("data", (d) => (contractOut += d));
  const contractExit = await new Promise((r) => contract.on("exit", r));
  output("contract-final.txt", contractOut);
  assert.equal(contractExit, 0, contractOut);
  log("Contract strict-values", "35 examples and endpoint coverage");
  await mode("normal");
  browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || "chrome",
    headless: true,
  });
  context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
  });
  await context.route("**/*", (route) => {
    const url = route.request().url();
    if (
      url.startsWith("data:") ||
      new URL(url).hostname === "127.0.0.1" ||
      new URL(url).hostname === "localhost"
    )
      return route.continue();
    report.outsideRequests.push(url);
    return route.abort();
  });
  page = await context.newPage();
  page.on("pageerror", (e) => report.consoleErrors.push(e.message));
  page.on("console", (message) => {
    if (["error", "warning"].includes(message.type())) {
      const text = message.text();
      report.consoleMessages.push({
        type: message.type(),
        text,
        expectedNetworkFailure:
          /Failed to load resource:.*status of (400|401|403|404|409|413|500)/.test(
            text,
          ) || /net::ERR_ABORTED/.test(text),
      });
    }
  });
  page.on("request", (r) => {
    if (new URL(r.url()).pathname.startsWith("/api/"))
      report.requests.push({
        method: r.method(),
        path: new URL(r.url()).pathname,
        authorization: !!r.headers().authorization,
      });
  });
  await goto("/");
  await shot("home-1280");
  await validateHTML("home");
  log("G1 public catalogue");
  await page.goto(base + "/bookings/GS-1023");
  await page.waitForURL(/\/login(?:\?|$)/);
  await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();
  await page.getByText("Nhập email hợp lệ.", { exact: true }).waitFor();
  await page.getByLabel("Email", { exact: true }).fill("linh@gradstudio.test");
  await page.getByLabel("Mật khẩu", { exact: true }).fill("linh-demo");
  await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();
  await page.waitForURL("**/bookings/GS-1023");
  log("G2 return to protected route after login");
  await logout();
  await login("linh");
  await goto("/admin");
  await page.waitForURL("**/forbidden");
  log("G2 role guard");
  await page
    .getByRole("link", { name: "Về không gian của tôi", exact: true })
    .first()
    .click();
  await page.waitForURL("**/account");
  await page.getByRole("link", { name: "Tư vấn", exact: true }).click();
  await page.waitForURL("**/conversations");
  await page.goBack();
  await page.waitForURL("**/account");
  await page.goForward();
  await page.waitForURL("**/conversations");
  log("G2 browser Back and Forward through app links");
  await goto("/conversations");
  await page
    .getByLabel("Loại chụp", { exact: true })
    .selectOption("Tốt nghiệp cá nhân");
  await page.getByLabel("Ngày mong muốn", { exact: true }).fill("2026-10-24");
  await page.getByLabel("Giờ mong muốn", { exact: true }).fill("09:00");
  await page.getByLabel("Make-up", { exact: true }).check();
  await page
    .getByLabel("Lời nhắn cho studio", { exact: true })
    .fill("Tôi muốn tư vấn lịch chụp tốt nghiệp.");
  await page.getByRole("button", { name: "Gửi yêu cầu", exact: true }).click();
  await page.waitForURL("**/conversations/c-2");
  await page
    .getByLabel("Tin nhắn", { exact: true })
    .fill("Xin tư vấn thêm về gói Premium.");
  await page.getByRole("button", { name: "Gửi tin nhắn", exact: true }).click();
  await page.getByText("Tin nhắn đã gửi.", { exact: true }).waitFor();
  await page
    .getByRole("log", { name: "Tin nhắn tư vấn" })
    .getByText("Xin tư vấn thêm về gói Premium.", { exact: true })
    .waitFor();
  log("G3 request and chat update from API");
  await logout();
  await login("thao");
  await goto("/admin/conversations/c-linh");
  assert(
    await page
      .getByRole("button", { name: "Tạo booking", exact: true })
      .isDisabled(),
  );
  await page
    .getByLabel("Tin nhắn", { exact: true })
    .fill("Studio sẽ kiểm tra lịch cho Linh.");
  await page.getByRole("button", { name: "Gửi tin nhắn", exact: true }).click();
  await page.getByText("Tin nhắn đã gửi.", { exact: true }).waitFor();
  await propose();
  log("G4-G5 admin reply, clash words and free alternative");
  await validateHTML("admin-chat");
  await logout();
  await login("linh");
  await goto("/conversations/c-linh");
  await page
    .getByLabel("Phản hồi lịch đề xuất", { exact: true })
    .selectOption("declined");
  await page.getByRole("button", { name: "Gửi phản hồi", exact: true }).click();
  await page.getByText("Khách đã từ chối", { exact: true }).waitFor();
  await logout();
  await login("thao");
  await goto("/admin/conversations/c-linh");
  assert(
    await page
      .getByRole("button", { name: "Tạo booking", exact: true })
      .isDisabled(),
  );
  await propose();
  await logout();
  await login("linh");
  await goto("/conversations/c-linh");
  await page
    .getByLabel("Phản hồi lịch đề xuất", { exact: true })
    .selectOption("accepted");
  await page.getByRole("button", { name: "Gửi phản hồi", exact: true }).click();
  await page.getByText("Khách đã đồng ý", { exact: true }).waitFor();
  await logout();
  await login("thao");
  await goto("/admin/conversations/c-linh");
  await page.getByRole("button", { name: "Tạo booking", exact: true }).click();
  await page.waitForURL("**/admin/bookings/GS-1024");
  log("G6 decline, accept and create GS-1024 only after consent");
  await logout();
  await login("linh");
  await page.getByRole("link", { name: "Lịch chụp", exact: true }).click();
  await page
    .locator("article")
    .filter({ hasText: "GS-1024" })
    .getByRole("link", { name: "Xem chi tiết", exact: true })
    .click();
  await pay("Thanh toán cọc 30%", "failed");
  await page.getByText("Chờ cọc 30%", { exact: true }).first().waitFor();
  await pay("Thanh toán cọc 30%", "success");
  await page.getByText("Đã đặt lịch", { exact: true }).first().waitFor();
  await goto("/account");
  await page
    .getByText(
      "Linh vui lòng đến lúc 13:00 ngày 2026-10-24 để trang điểm; chụp 14:00–16:00 tại Phòng B.",
      { exact: true },
    )
    .waitFor();
  log("G7 deposit failure and success, reminders and email status");
  await logout();
  await login("tuan");
  const jobCard = page.locator("article").filter({ hasText: "GS-1024" });
  await jobCard
    .getByLabel("Trạng thái công việc GS-1024", { exact: true })
    .selectOption("Hoàn thành");
  await jobCard
    .getByRole("button", { name: "Cập nhật công việc", exact: true })
    .click();
  await jobCard.getByText("Đã lưu thành công.", { exact: true }).waitFor();
  await jobCard
    .getByRole("link", { name: "Xem booking & thêm ảnh", exact: true })
    .click();
  await page.getByLabel("Tệp ảnh xem trước", { exact: true }).setInputFiles({
    name: "invalid.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("not image"),
  });
  await page
    .getByRole("button", { name: "Tải ảnh xem trước", exact: true })
    .click();
  await page
    .getByText("Chỉ nhận JPEG, PNG hoặc WebP.", { exact: true })
    .waitFor();
  await page.getByLabel("Tệp ảnh xem trước", { exact: true }).setInputFiles({
    name: "too-large.png",
    mimeType: "image/png",
    buffer: Buffer.alloc(5242881),
  });
  await page
    .getByRole("button", { name: "Tải ảnh xem trước", exact: true })
    .click();
  await page
    .getByText("Ảnh cần từ 1 byte đến 5 MiB.", { exact: true })
    .waitFor();
  await page.getByLabel("Tệp ảnh xem trước", { exact: true }).setInputFiles({
    name: "preview.png",
    mimeType: "image/png",
    buffer: Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/lN0AAAAASUVORK5CYII=",
      "base64",
    ),
  });
  await page
    .getByRole("button", { name: "Tải ảnh xem trước", exact: true })
    .click();
  await page
    .getByText("Ảnh đã được thêm vào booking.", { exact: true })
    .waitFor();
  log("G8 assigned staff job, validation and real preview upload");
  await logout();
  await login("linh");
  await goto("/bookings/GS-1024/gallery");
  await page.getByRole("checkbox", { name: /preview\.png/ }).check();
  await page
    .getByRole("button", { name: "Lưu ảnh đã chọn", exact: true })
    .click();
  await page.getByText("Đã lưu danh sách ảnh.", { exact: true }).waitFor();
  await pay("Thanh toán còn lại 70%", "success");
  log("G9 selection and remaining payment");
  await logout();
  await login("thao");
  await goto("/admin/bookings/GS-1024");
  await page
    .getByLabel("Link file ảnh hoàn thiện", { exact: true })
    .fill("https://example.com/gradstudio/GS-1024.zip");
  await page
    .getByRole("button", { name: "Lưu link ảnh hoàn thiện", exact: true })
    .click();
  await page.getByText("Đã lưu thành công.", { exact: true }).waitFor();
  await logout();
  await login("linh");
  await goto("/bookings/GS-1024");
  await page.getByRole("button", { name: "Nhận ảnh", exact: true }).click();
  await page.getByText("Hoàn thành", { exact: true }).waitFor();
  log("G9-G10 delivery and receipt complete booking");
  await goto("/bookings/GS-1023/gallery");
  const boxes = page.getByRole("checkbox");
  assert.equal(await boxes.count(), 32);
  for (let i = 0; i < 30; i++) await boxes.nth(i).check();
  assert(await boxes.nth(30).isDisabled());
  await page
    .getByRole("button", { name: "Lưu ảnh đã chọn", exact: true })
    .click();
  await page.getByText("Đã lưu danh sách ảnh.", { exact: true }).waitFor();
  log("G9 photo limit blocks 31st selection");
  await validateHTML("gallery");
  await logout();
  await login("thao");
  await goto("/admin/bookings/GS-1023");
  const reschedule = page.locator("section").filter({
    has: page.getByRole("heading", { name: "Đổi lịch booking", exact: true }),
  });
  await reschedule.getByLabel("Ngày chụp", { exact: true }).fill("2026-10-24");
  await reschedule
    .getByLabel("Bắt đầu trang điểm", { exact: true })
    .fill("09:00");
  await reschedule.getByLabel("Bắt đầu chụp", { exact: true }).fill("10:00");
  await reschedule.getByLabel("Kết thúc chụp", { exact: true }).fill("12:00");
  await reschedule
    .getByRole("button", { name: "Lưu lịch mới", exact: true })
    .click();
  await reschedule
    .getByText("Mai bận 08:00–12:00 ngày 24/10/2026.", { exact: true })
    .waitFor();
  await reschedule.getByLabel("Ngày chụp", { exact: true }).fill("2026-10-25");
  await reschedule
    .getByLabel("Bắt đầu trang điểm", { exact: true })
    .fill("13:00");
  await reschedule.getByLabel("Bắt đầu chụp", { exact: true }).fill("14:00");
  await reschedule.getByLabel("Kết thúc chụp", { exact: true }).fill("16:00");
  await reschedule
    .getByRole("button", { name: "Lưu lịch mới", exact: true })
    .click();
  await page.getByText("Lịch đã được xác nhận", { exact: false }).waitFor();
  const changed = await api("GET", "/api/bookings/GS-1023", "thao");
  assert.equal(changed.booking.schedule.date, "2026-10-25");
  await page
    .getByLabel("Nhập GS-1023 để xác nhận", { exact: true })
    .fill("GS-1023");
  await page.getByRole("button", { name: "Hủy booking", exact: true }).click();
  await page.getByText("Booking đã hủy.", { exact: true }).waitFor();
  log("G10 conflicting reschedule rejected, valid change and cancel");
  await logout();
  await login("superadmin");
  await page.getByRole("link", { name: "Quản trị viên", exact: true }).click();
  await page.getByLabel("Họ tên Admin", { exact: true }).fill("Admin kiểm thử");
  await page
    .getByLabel("Email Admin", { exact: true })
    .fill("new.admin@gradstudio.test");
  await page
    .getByLabel("Mật khẩu ban đầu", { exact: true })
    .fill("newadmin-demo");
  await page.getByRole("button", { name: "Tạo Admin", exact: true }).click();
  await page
    .getByText("Tài khoản Admin đã được tạo.", { exact: true })
    .waitFor();
  await page.getByRole("button", { name: "Tạo Admin", exact: true }).click();
  await page.getByText("Email đã được sử dụng.", { exact: true }).waitFor();
  assert.equal(
    await page.getByLabel("Email Admin", { exact: true }).inputValue(),
    "new.admin@gradstudio.test",
  );
  await page.getByRole("link", { name: "Cài đặt", exact: true }).click();
  await page
    .getByLabel("Gửi nhắc trước buổi chụp (giờ)", { exact: true })
    .fill("48");
  await page.getByRole("button", { name: "Lưu cài đặt", exact: true }).click();
  await page.getByText("Đã lưu thành công.", { exact: true }).waitFor();
  log("G11 create/list admin, conflict retains values and settings persist");
  await validateHTML("settings");
  await mode("normal");
  await logout();
  const groups = [
    { name: null, routes: ["/", "/login", "/missing-route"] },
    {
      name: "linh",
      routes: [
        "/account",
        "/conversations",
        "/conversations/c-linh",
        "/bookings",
        "/bookings/GS-1023",
        "/bookings/GS-1023/gallery",
        "/payments/pay-1",
        "/payments/result?id=pay-1",
      ],
    },
    {
      name: "thao",
      routes: [
        "/admin",
        "/admin/conversations",
        "/admin/conversations/c-linh",
        "/admin/bookings",
        "/admin/bookings/GS-1023",
        "/admin/bookings/GS-1023/gallery",
      ],
    },
    { name: "tuan", routes: ["/staff", "/staff/bookings/GS-1023"] },
    { name: "mai", routes: ["/staff", "/staff/bookings/GS-1023"] },
    {
      name: "superadmin",
      routes: ["/superadmin", "/superadmin/admins", "/superadmin/settings"],
    },
  ];
  for (const group of groups) {
    if (group.name) await login(group.name);
    for (const route of group.routes)
      for (const width of [360, 768, 1280])
        await audit(route, width, group.name || "visitor");
    if (group.name) await logout();
  }
  log(
    "Direct routes and responsiveness",
    report.routes.length + " route/role/width cases",
  );
  for (const name of ["slow", "error", "empty"]) {
    await mode(name);
    for (const group of groups) {
      const dataRoutes = group.routes.filter(
        (route) =>
          !["/login", "/missing-route", "/superadmin"].includes(route) &&
          !route.startsWith("/payments/"),
      );
      if (group.name) await login(group.name);
      for (const route of dataRoutes) {
        const start = Date.now();
        const before = report.requests.length;
        await page.goto(base + route);
        if (name === "slow") {
          await page
            .getByText("Đang tải dữ liệu…", { exact: true })
            .first()
            .waitFor();
          assert.equal(
            await page.locator("h1").count(),
            1,
            "Heading during loading: " + route,
          );
          await page
            .getByText("Đang tải dữ liệu…", { exact: true })
            .first()
            .waitFor({ state: "hidden" });
          assert(Date.now() - start >= 1900);
        }
        if (name === "error") {
          await page
            .getByRole("button", { name: "Thử lại", exact: true })
            .first()
            .waitFor();
          assert.equal(
            await page.locator("h1").count(),
            1,
            "Heading during error: " + route,
          );
          await mode("normal");
          while (
            await page
              .getByRole("button", { name: "Thử lại", exact: true })
              .count()
          ) {
            const previousErrors = await page
              .getByRole("button", { name: "Thử lại", exact: true })
              .count();
            const replied = page.waitForResponse(
              (r) => r.url().startsWith(base + "/api/") && r.status() === 200,
            );
            await page
              .getByRole("button", { name: "Thử lại", exact: true })
              .first()
              .click();
            await replied;
            await page.waitForFunction(
              (previous) =>
                [...document.querySelectorAll("button")].filter(
                  (b) => b.textContent === "Thử lại",
                ).length < previous,
              previousErrors,
            );
            await page
              .getByText("Đang tải dữ liệu…", { exact: true })
              .first()
              .waitFor({ state: "hidden" });
          }
          await page
            .getByText("Chưa thể tải dữ liệu", { exact: true })
            .waitFor({ state: "hidden" });
          await mode("error");
        }
        if (name === "empty") {
          await page
            .getByText("Đang tải dữ liệu…", { exact: true })
            .first()
            .waitFor({ state: "hidden" });
          assert.equal(
            await page
              .getByRole("button", { name: "Thử lại", exact: true })
              .count(),
            0,
          );
        }
        const calls = report.requests.slice(before);
        if (name !== "error") {
          const counts = new Map();
          for (const call of calls)
            counts.set(
              call.method + " " + call.path,
              (counts.get(call.method + " " + call.path) || 0) + 1,
            );
          assert(
            [...counts.values()].every((n) => n === 1),
            "Repeated resource request on " + route,
          );
        }
        report.modes.push({
          mode: name,
          role: group.name || "visitor",
          route,
          pass: true,
          elapsedMs: Date.now() - start,
          emptyMessages: await page.locator(".empty").count(),
        });
        console.log("PASS MODE", name, group.name || "visitor", route);
      }
      if (group.name) await logout();
    }
    log("Mock " + name, "all seeded data screens and all roles");
  }
  await mode("normal");
  await api("GET", "/api/bookings", null, undefined, 401);
  await api("GET", "/api/settings", "linh", undefined, 403);
  await api("GET", "/api/bookings/missing", "linh", undefined, 404);
  await api(
    "POST",
    "/api/conversations/c-linh/messages",
    "linh",
    { text: "" },
    400,
  );
  await api(
    "POST",
    "/api/bookings",
    "thao",
    { conversationId: "c-linh", packageId: "premium" },
    409,
  );
  const b = await api("GET", "/api/bookings/GS-1023", "linh");
  await api(
    "PUT",
    "/api/bookings/GS-1023/selection",
    "linh",
    { photoIds: b.booking.photos.slice(0, 31).map((x) => x.id) },
    400,
  );
  log("Negative API cases", "401,403,404,400,409 and max-photo enforcement");
  assert.equal(report.consoleErrors.length, 0, "Browser console errors");
  report.unexpectedConsoleMessages = report.consoleMessages.filter(
    (message) => !message.expectedNetworkFailure,
  );
  assert.equal(
    report.unexpectedConsoleMessages.length,
    0,
    "Unexpected console warnings/errors",
  );
  assert.equal(
    report.outsideRequests.length,
    0,
    "External runtime dependencies",
  );
  assert(
    process.env.CHECK_W3C !== "1" || report.htmlValidation.every((x) => x.status === 200 && !x.errors.length && !x.warnings.length),
    "W3C HTML unavailable or failed; revalidate the saved rendered documents rather than treating unavailable as passed",
  );
  report.passed = true;
  console.log("ALL CHECKS PASSED");
} catch (e) {
  report.passed = false;
  report.failure = e.stack;
  console.error(e.stack);
  if (page) await shot("failure").catch(() => {});
  process.exitCode = 1;
} finally {
  report.finishedAt = new Date().toISOString();
  output("verification.json", report);
  if (browser) await browser.close();
  await stop(mock);
  await stop(web);
}
