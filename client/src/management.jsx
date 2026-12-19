import React from "react";
import { Link, useParams } from "react-router-dom";
import {
  Badge,
  Data,
  Empty,
  Field,
  Form,
  Page,
  PrivateImage,
  Schedule,
  emailError,
  request,
  required,
  useAuth,
  useResource,
} from "./core";
export function AdminHome() {
  const r = useResource("/api/bookings");
  return (
    <Page
      eyebrow="Quản lý studio"
      title="Mỗi lịch chụp, đều chỉn chu."
      description="Từ tư vấn đến bàn giao, theo dõi toàn bộ hành trình tại studio."
    >
      <div className="grid two nav-cards">
        <Link to="/admin/conversations">
          <p className="eyebrow">Hội thoại khách hàng</p>
          <h2>Lắng nghe và thống nhất.</h2>
          <p>Trả lời khách, kiểm tra tài nguyên và tạo booking.</p>
        </Link>
        <Link to="/admin/bookings">
          <p className="eyebrow">Lịch chụp và thanh toán</p>
          <h2>Mọi lịch hẹn trong tầm tay.</h2>
          <p>Đổi lịch, theo dõi thanh toán và bàn giao file ảnh.</p>
        </Link>
      </div>
      <section className="section" aria-labelledby="admin-summary">
        <h2 id="admin-summary">Lịch đang theo dõi</h2>
        <Data resource={r}>
          {(d) =>
            d.bookings.length ? (
              <div className="card">
                {d.bookings.map((b) => (
                  <div className="reminder spread" key={b.id}>
                    <Link to={"/admin/bookings/" + b.id}>
                      {b.id} · {b.customerName} · {b.schedule.date}
                    </Link>
                    <Badge>{b.status}</Badge>
                  </div>
                ))}
              </div>
            ) : (
              <Empty>Chưa có booking.</Empty>
            )
          }
        </Data>
      </section>
    </Page>
  );
}
export function StaffHome() {
  const r = useResource("/api/jobs"),
    { token, user } = useAuth();
  return (
    <Page
      eyebrow="Công việc của bạn"
      title={"Xin chào, " + user.name + "."}
      description="Biết rõ khi nào, ở đâu và công việc cần hoàn thành."
    >
      <Data resource={r}>
        {(d) =>
          d.jobs.length ? (
            <div className="grid two">
              {d.jobs.map((j) => (
                <article className="card" key={j.id}>
                  <div className="spread">
                    <span className="eyebrow">
                      {j.bookingId} · {j.customerName}
                    </span>
                    <Badge>{j.status}</Badge>
                  </div>
                  <h2>{j.role}</h2>
                  <Schedule schedule={j.schedule} />
                  <p>Địa điểm: {j.room}</p>
                  <Form
                  key={j.id}
                    initial={{ status: j.status }}
                    validate={(v) => ({
                      status: ![
                        "Chưa bắt đầu",
                        "Đang thực hiện",
                        "Hoàn thành",
                      ].includes(v.status)
                        ? "Chọn trạng thái hợp lệ."
                        : null,
                    })}
                    submitLabel="Cập nhật công việc"
                    onSubmit={async (v) => {
                      const res = await request("/api/jobs/" + j.id, {
                        token,
                        method: "PATCH",
                        body: v,
                      });
                      r.setData({
                        jobs: d.jobs.map((x) => (x.id === j.id ? res.job : x)),
                      });
                    }}
                  >
                    {(f) => (
                      <Field
                        form={f}
                        name="status"
                        label={"Trạng thái công việc " + j.bookingId}
                        type="select"
                        options={[
                          "Chưa bắt đầu",
                          "Đang thực hiện",
                          "Hoàn thành",
                        ].map((x) => ({ value: x, label: x }))}
                      />
                    )}
                  </Form>
                  <Link
                    className="button secondary"
                    to={"/staff/bookings/" + j.bookingId}
                  >
                    Xem booking & thêm ảnh
                  </Link>
                </article>
              ))}
            </div>
          ) : (
            <Empty>Chưa có công việc được phân công.</Empty>
          )
        }
      </Data>
    </Page>
  );
}
const readFile = (file) =>
  new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = () => reject(new Error("Không đọc được tệp ảnh."));
    r.readAsDataURL(file);
  });
export function StaffBooking() {
  const { id } = useParams(),
    r = useResource("/api/bookings/" + encodeURIComponent(id)),
    { token } = useAuth();
  return (
    <Page
      eyebrow="Công việc và ảnh xem trước"
      title={"Buổi chụp " + id}
      actions={
        <Link className="button secondary" to="/staff">
          Về công việc
        </Link>
      }
    >
      <Data resource={r}>
        {({ booking: b }) => (
          <div className="workspace">
            <section className="card" aria-labelledby="staff-booking">
              <h2 id="staff-booking">
                {b.customerName} · {b.packageName}
              </h2>
              <Badge>{b.status}</Badge>
              <Schedule schedule={b.schedule} staff={b.staff} />
              <p>Buổi chụp: {b.shootDone ? "Đã hoàn tất" : "Chưa hoàn tất"}</p>
              <p>
                Khách đã chọn: {b.selectedPhotoIds.length}/{b.photoLimit} ảnh.
              </p>
              {b.selectedPhotoIds.length ? (
                <div className="photos">
                  {b.photos
                    .filter((x) => b.selectedPhotoIds.includes(x.id))
                    .map((p) => (
                      <figure key={p.id} style={{ margin: 0 }}>
                        <PrivateImage src={p.url} alt={"Ảnh khách chọn " + p.name} />
                        <figcaption>{p.name}</figcaption>
                      </figure>
                    ))}
                </div>
              ) : (
                <Empty>Khách chưa chọn ảnh để chỉnh sửa.</Empty>
              )}
            </section>
            <section className="card" aria-labelledby="upload-title">
              <h2 id="upload-title">Thêm ảnh xem trước</h2>
              <p className="muted">
                Ảnh JPEG, PNG hoặc WebP. Tối đa 5 MiB mỗi tệp.
              </p>
              <Form
                initial={{ file: null }}
                validate={(v) => ({
                  file: !v.file
                    ? "Chọn một tệp ảnh."
                    : !["image/jpeg", "image/png", "image/webp"].includes(
                          v.file.type,
                        )
                      ? "Chỉ nhận JPEG, PNG hoặc WebP."
                      : v.file.size < 1 || v.file.size > 5242880
                        ? "Ảnh cần từ 1 byte đến 5 MiB."
                        : v.file.name.length > 120
                          ? "Tên tệp tối đa 120 ký tự."
                          : null,
                })}
                submitLabel="Tải ảnh xem trước"
                disabledReason={
                  b.status !== "Đã đặt lịch"
                    ? "Chỉ thêm ảnh cho booking đã đặt lịch."
                    : null
                }
                onSubmit={async (v) => {
                  try {
                    const body = {
                      name: v.file.name,
                      type: v.file.type,
                      size: v.file.size,
                      dataUrl: await readFile(v.file),
                    };
                    r.setData(
                      await request(`/api/bookings/${b.id}/previews`, {
                        token,
                        method: "POST",
                        body,
                      }),
                    );
                  } catch (e) {
                    if (e.fields && Object.keys(e.fields).length)
                      e.fields = { file: Object.values(e.fields).join(" ") };
                    throw e;
                  }
                }}
                successMessage="Ảnh đã được thêm vào booking."
              >
                {(f) => (
                  <Field
                    form={f}
                    name="file"
                    label="Tệp ảnh xem trước"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    hint="JPEG / PNG / WebP · tối đa 5 MiB."
                  />
                )}
              </Form>
              <h3>Ảnh đã tải lên</h3>
              {b.photos.length ? (
                <div className="photos">
                  {b.photos.map((p) => (
                    <figure key={p.id} style={{ margin: 0 }}>
                      <PrivateImage src={p.url} alt={p.name} loading="lazy" />
                      <figcaption>{p.name}</figcaption>
                    </figure>
                  ))}
                </div>
              ) : (
                <Empty>Chưa có ảnh xem trước.</Empty>
              )}
            </section>
          </div>
        )}
      </Data>
    </Page>
  );
}
export function SuperHome() {
  return (
    <Page
      eyebrow="Quản trị hệ thống"
      title="Nền tảng cho một studio chỉn chu."
      description="Quản lý tài khoản Admin, giờ hoạt động và thời gian nhắc lịch."
    >
      <div className="grid two nav-cards">
        <Link to="/superadmin/admins">
          <p className="eyebrow">Tài khoản quản trị</p>
          <h2>Đúng người, đúng vai trò.</h2>
          <p>Xem và tạo tài khoản quản lý studio.</p>
        </Link>
        <Link to="/superadmin/settings">
          <p className="eyebrow">Thiết lập chung</p>
          <h2>Vận hành theo nhịp của bạn.</h2>
          <p>Giờ mở cửa, đóng cửa và thời gian gửi nhắc hẹn.</p>
        </Link>
      </div>
    </Page>
  );
}
export function AdminAccounts() {
  const r = useResource("/api/admins"),
    { token } = useAuth();
  return (
    <Page eyebrow="Quản trị hệ thống" title="Tài khoản Admin">
      <Data resource={r}>
        {(d) => (
          <div className="workspace">
            <section className="card" aria-labelledby="admins-title">
              <h2 id="admins-title">Quản lý studio</h2>
              {d.admins.length ? (
                d.admins.map((a) => (
                  <article className="reminder" key={a.id}>
                    <h3>{a.name}</h3>
                    <p className="inline-code">{a.email}</p>
                    <Badge>{a.role}</Badge>
                  </article>
                ))
              ) : (
                <Empty>Chưa có tài khoản Admin.</Empty>
              )}
            </section>
            <section className="card" aria-labelledby="new-admin-title">
              <h2 id="new-admin-title">Tạo tài khoản Admin</h2>
              <Form
                initial={{ name: "", email: "", password: "" }}
                validate={(v) => ({
                  name: required(v.name, 2, 80),
                  email: emailError(v.email),
                  password: required(v.password, 8, 100),
                })}
                submitLabel="Tạo Admin"
                onSubmit={async (v) => {
                  const res = await request("/api/admins", {
                    token,
                    method: "POST",
                    body: v,
                  });
                  r.setData({ admins: [...d.admins, res.admin] });
                }}
                successMessage="Tài khoản Admin đã được tạo."
              >
                {(f) => (
                  <>
                    <Field
                      form={f}
                      name="name"
                      label="Họ tên Admin"
                      maxLength={80}
                    />
                    <Field
                      form={f}
                      name="email"
                      label="Email Admin"
                      type="email"
                      autoComplete="off"
                      maxLength={254}
                    />
                    <Field
                      form={f}
                      name="password"
                      label="Mật khẩu ban đầu"
                      type="password"
                      autoComplete="new-password"
                      hint="Từ 8 đến 100 ký tự."
                    />
                  </>
                )}
              </Form>
            </section>
          </div>
        )}
      </Data>
    </Page>
  );
}
export function Settings() {
  const r = useResource("/api/settings"),
    { token } = useAuth();
  return (
    <Page eyebrow="Thiết lập hệ thống" title="Vận hành studio">
      <Data resource={r}>
        {({ settings: s }) => (
          <section className="card">
            <h2>Giờ hoạt động & nhắc hẹn</h2>
            <Form
              initial={s}
              validate={(v) => ({
                openingTime: !/^([01]\d|2[0-3]):[0-5]\d$/.test(v.openingTime)
                  ? "Chọn giờ hợp lệ."
                  : null,
                closingTime:
                  !/^([01]\d|2[0-3]):[0-5]\d$/.test(v.closingTime) ||
                  v.closingTime <= v.openingTime
                    ? "Giờ đóng cửa phải sau giờ mở cửa."
                    : null,
                reminderHours:
                  !Number.isInteger(v.reminderHours) ||
                  v.reminderHours < 1 ||
                  v.reminderHours > 168
                    ? "Nhập số giờ nguyên từ 1 đến 168."
                    : null,
              })}
              submitLabel="Lưu cài đặt"
              onSubmit={async (v) =>
                r.setData(
                  await request("/api/settings", {
                    token,
                    method: "PUT",
                    body: v,
                  }),
                )
              }
            >
              {(f) => (
                <>
                  <div className="form-grid">
                    <Field
                      form={f}
                      name="openingTime"
                      label="Giờ mở cửa"
                      type="time"
                    />
                    <Field
                      form={f}
                      name="closingTime"
                      label="Giờ đóng cửa"
                      type="time"
                    />
                  </div>
                  <Field
                    form={f}
                    name="reminderHours"
                    label="Gửi nhắc trước buổi chụp (giờ)"
                    type="number"
                    min="1"
                    max="168"
                    step="1"
                    hint="Tính từ mốc sớm nhất của booking. Từ 1 đến 168 giờ."
                  />
                  <p className="notice">
                    Nhắc hẹn được hiển thị trong tài khoản khách cùng trạng thái
                    email do API trả về. Mock chưa gửi email thật.
                  </p>
                </>
              )}
            </Form>
          </section>
        )}
      </Data>
    </Page>
  );
}
