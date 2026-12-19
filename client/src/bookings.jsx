import React from "react";
import {
  Link,
  useParams,
  useSearchParams,
} from "react-router-dom";
import {
  Badge,
  BookingCard,
  Data,
  Empty,
  Field,
  Form,
  Page,
  PrivateImage,
  Schedule,
  day,
  money,
  request,
  required,
  useAuth,
  useResource,
} from "./core";
import { AvailabilityTool, ScheduleFields, validateSchedule } from "./chat";

export function Account() {
  const { user } = useAuth(),
    r = useResource("/api/reminders");
  return (
    <Page
      eyebrow="Tài khoản của bạn"
      title={"Xin chào, " + user.name + "."}
      description="Lịch hẹn, lời nhắc và những khoảnh khắc sắp tới."
    >
      <div className="grid two nav-cards">
        <Link to="/conversations">
          <p className="eyebrow">Hội thoại với studio</p>
          <h2>Bắt đầu từ một lời hỏi.</h2>
          <p>Gửi yêu cầu, trao đổi và thống nhất lịch.</p>
        </Link>
        <Link to="/bookings">
          <p className="eyebrow">Lịch chụp của tôi</p>
          <h2>Mọi cột mốc, một nơi.</h2>
          <p>Xem lịch, thanh toán và nhận ảnh của bạn.</p>
        </Link>
      </div>
      <section className="section" aria-labelledby="reminders-heading">
        <h2 id="reminders-heading">Lời nhắc của bạn</h2>
        <Data resource={r}>
          {(d) =>
            d.reminders.length ? (
              <div className="card">
                {d.reminders.map((x) => (
                  <article className="reminder" key={x.id}>
                    <div className="spread">
                      <h3>{x.bookingId}</h3>
                      <Badge>{x.emailStatus}</Badge>
                    </div>
                    <p>{x.text}</p>
                    <p className="hint">
                      Thời điểm gửi:{" "}
                      <time dateTime={x.sendAt}>
                        {new Date(x.sendAt).toLocaleString("vi-VN", {
                          timeZone: "Asia/Ho_Chi_Minh",
                        })}
                      </time>{" "}
                      · Kênh:{" "}
                      {x.channels.length
                        ? x.channels
                            .map((c) =>
                              c === "email" ? "Email" : "Trong tài khoản",
                            )
                            .join(", ")
                        : "Chưa có kênh gửi"}
                    </p>
                    <Link to={"/bookings/" + x.bookingId}>Mở lịch chụp</Link>
                  </article>
                ))}
              </div>
            ) : (
              <Empty>
                Chưa có lời nhắc. Lời nhắc được tạo khi cọc thành công.
              </Empty>
            )
          }
        </Data>
      </section>
    </Page>
  );
}
export function BookingList() {
  const { user } = useAuth(),
    r = useResource("/api/bookings");
  const admin = user.role === "admin";
  return (
    <Page
      eyebrow={admin ? "Lịch chụp và thanh toán" : "Lịch chụp của bạn"}
      title={admin ? "Booking của studio" : "Lịch chụp của tôi"}
      description={
        admin
          ? "Theo dõi lịch, trạng thái thanh toán và bàn giao ảnh."
          : "Xem lịch đã thống nhất, thanh toán và lưu giữ những bức ảnh của bạn."
      }
      actions={
        <Link
          className="button secondary"
          to={admin ? "/admin/conversations" : "/conversations"}
        >
          {admin ? "Mở hộp thư" : "Tư vấn lịch chụp"}
        </Link>
      }
    >
      <Data resource={r}>
        {(d) =>
          d.bookings.length ? (
            <div className="grid two">
              {d.bookings.map((b) => (
                <BookingCard
                  key={b.id}
                  booking={b}
                  to={(admin ? "/admin" : "") + "/bookings/" + b.id}
                />
              ))}
            </div>
          ) : (
            <Empty>
              Chưa có booking. Hãy bắt đầu từ cuộc tư vấn với studio.
            </Empty>
          )
        }
      </Data>
    </Page>
  );
}
function Finance({ b }) {
  return (
    <dl className="details">
      <div>
        <dt>Giá gói chụp</dt>
        <dd>{money(b.price)}</dd>
      </div>
      <div>
        <dt>Ảnh chỉnh sửa</dt>
        <dd>{b.photoLimit} ảnh</dd>
      </div>
      <div>
        <dt>Đặt cọc 30%</dt>
        <dd>
          {money(b.deposit)}
          <br />
          <Badge>{b.depositPaid ? "Đã thanh toán" : "Chưa thanh toán"}</Badge>
        </dd>
      </div>
      <div>
        <dt>Còn lại 70%</dt>
        <dd>
          {money(b.remainder)}
          <br />
          <Badge>{b.balancePaid ? "Đã thanh toán" : "Chưa thanh toán"}</Badge>
        </dd>
      </div>
      <div className="total">
        <dt>Tổng đã thanh toán</dt>
        <dd>
          {money(
            (b.depositPaid ? b.deposit : 0) + (b.balancePaid ? b.remainder : 0),
          )}
        </dd>
      </div>
    </dl>
  );
}
function PaymentButton({ b, kind }) {
  const { token } = useAuth();
  return (
    <Form
      initial={{ kind }}
      submitLabel={
        kind === "deposit" ? "Thanh toán cọc 30%" : "Thanh toán còn lại 70%"
      }
      onSubmit={async (v) => {
        const res = await request(`/api/bookings/${b.id}/payments`, {
          token,
          method: "POST",
          body: { ...v, retry: true },
        });
        window.location.assign(res.payment.redirectUrl);
      }}
    >
      {() => null}
    </Form>
  );
}
export function BookingDetail() {
  const { id } = useParams(),
    r = useResource("/api/bookings/" + encodeURIComponent(id)),
    { user, token } = useAuth();
  const admin = user.role === "admin";
  return (
    <Page
      eyebrow="Chi tiết lịch chụp"
      title={"Booking " + id}
      actions={
        <Link
          className="button secondary"
          to={admin ? "/admin/bookings" : "/bookings"}
        >
          Danh sách booking
        </Link>
      }
    >
      <Data resource={r}>
        {({ booking: b }) => (
          <>
            <div className="workspace">
              <section className="card" aria-labelledby="booking-heading">
                <div className="spread">
                  <span className="eyebrow">
                    {b.customerName} · {b.id}
                  </span>
                  <Badge>{b.status}</Badge>
                </div>
                <h2 id="booking-heading">{b.packageName}</h2>
                <Schedule schedule={b.schedule} staff={b.staff} />
                <p className="notice">
                  {b.depositPaid
                    ? "Cọc đã thanh toán. Lịch đã được xác nhận và giữ chỗ."
                    : "Đã thống nhất lịch · Chờ cọc 30%. Lịch chưa được giữ cho đến khi cọc thành công và kiểm tra lại tài nguyên."}
                </p>
                {b.conversationId ? (
                  <Link
                    to={
                      (admin ? "/admin" : "") +
                      "/conversations/" +
                      b.conversationId
                    }
                  >
                    Mở hội thoại liên quan
                  </Link>
                ) : (
                  <p className="hint">Lịch mẫu có sẵn để xem thư viện ảnh.</p>
                )}
                <Link
                  className="button secondary"
                  to={
                    (admin ? "/admin" : "") + "/bookings/" + b.id + "/gallery"
                  }
                >
                  Thư viện ảnh · Ảnh đã chọn
                </Link>
              </section>
              <section className="card" aria-labelledby="finance-heading">
                <h2 id="finance-heading">Thanh toán minh bạch</h2>
                <Finance b={b} />
                {!admin &&
                  !["Đã hủy", "Hoàn thành"].includes(b.status) &&
                  (!b.depositPaid ? (
                    <>
                      <PaymentButton b={b} kind="deposit" />
                      <p className="hint">
                        Bạn sẽ mở cổng thanh toán thử nghiệm, không có giao dịch
                        tiền thật.
                      </p>
                    </>
                  ) : !b.balancePaid ? (
                    <>
                      <p className="notice">
                        {b.shootDone && b.selectedPhotoIds.length
                          ? "Bạn đã chụp xong và chọn ảnh. Có thể thanh toán phần còn lại."
                          : "Thanh toán phần còn lại sau khi buổi chụp hoàn tất và bạn đã lưu ảnh được chọn."}
                      </p>
                      {b.shootDone && b.selectedPhotoIds.length > 0 && (
                        <PaymentButton b={b} kind="balance" />
                      )}
                    </>
                  ) : (
                    <p className="notice success">
                      Đã thanh toán đủ giá trị gói chụp.
                    </p>
                  ))}
                {b.finalUrl ? (
                  <>
                    <h3>Ảnh hoàn thiện</h3>
                    <a href={b.finalUrl} target="_blank" rel="noreferrer">
                      Mở file ảnh hoàn thiện
                    </a>
                    {!admin && b.status !== "Hoàn thành" && (
                      <Form
                        initial={{}}
                        submitLabel="Nhận ảnh"
                        onSubmit={async () =>
                          r.setData(
                            await request(`/api/bookings/${b.id}/receive`, {
                              token,
                              method: "POST",
                              body: {},
                            }),
                          )
                        }
                        successMessage="Bạn đã nhận ảnh. Booking hoàn thành."
                      >
                        {() => null}
                      </Form>
                    )}
                  </>
                ) : (
                  <p className="hint">
                    Studio sẽ thêm link file hoàn thiện khi ảnh và thanh toán đã
                    sẵn sàng.
                  </p>
                )}
              </section>
            </div>
            {admin && <AdminBooking booking={b} onUpdate={r.setData} />}
          </>
        )}
      </Data>
    </Page>
  );
}
function AdminBooking({ booking: b, onUpdate }) {
  const resources = useResource("/api/resources"),
    { token } = useAuth();
  const closed = ["Đã hủy", "Hoàn thành"].includes(b.status);
  return (
    <div className="workspace">
      <div>
        <Data resource={resources}>
          {(d) => (
            <>
              <AvailabilityTool
                key={b.id + "-check-" + JSON.stringify(b.schedule)}
                resources={d}
                initial={b.schedule}
                ignoreBookingId={b.id}
                disabledReason={
                  closed ? "Booking đã kết thúc, không thể đổi lịch." : null
                }
              />
              <section className="card" aria-labelledby="reschedule-title">
                <h2 id="reschedule-title">Đổi lịch booking</h2>
                <p className="hint">
                  Khi lưu, hệ thống kiểm tra xung đột một lần nữa và cập nhật
                  công việc cùng lời nhắc liên quan.
                </p>
                <Form
                  key={b.id}
                  initial={b.schedule}
                  validate={(v) => validateSchedule(v, d)}
                  submitLabel="Lưu lịch mới"
                  disabledReason={
                    closed ? "Booking đã kết thúc, không thể đổi lịch." : null
                  }
                  onSubmit={async (v) =>
                    onUpdate(
                      await request("/api/bookings/" + b.id, {
                        token,
                        method: "PATCH",
                        body: { action: "reschedule", ...v },
                      }),
                    )
                  }
                >
                  {(f) => <ScheduleFields form={f} resources={d} />}
                </Form>
              </section>
            </>
          )}
        </Data>
      </div>
      <div>
        <section className="card" aria-labelledby="delivery-title">
          <h2 id="delivery-title">Bàn giao ảnh hoàn thiện</h2>
          <p className="hint">
            Chỉ bàn giao sau khi chụp xong, khách chọn ảnh và đã thanh toán đủ.
          </p>
          <Form
            initial={{ url: b.finalUrl || "" }}
            validate={(v) => {
              try {
                return {
                  url:
                    new URL(v.url).protocol !== "https:" || v.url.length > 2048
                      ? "Nhập link HTTPS hợp lệ (tối đa 2048 ký tự)."
                      : null,
                };
              } catch {
                return { url: "Nhập link HTTPS hợp lệ." };
              }
            }}
            submitLabel="Lưu link ảnh hoàn thiện"
            disabledReason={
              closed
                ? "Booking đã kết thúc."
                : !b.balancePaid || !b.shootDone || !b.selectedPhotoIds.length
                  ? "Chưa đủ điều kiện: hoàn tất buổi chụp, chọn ảnh và thanh toán đủ."
                  : null
            }
            onSubmit={async (v) =>
              onUpdate(
                await request(`/api/bookings/${b.id}/delivery`, {
                  token,
                  method: "PUT",
                  body: v,
                }),
              )
            }
          >
            {(f) => (
              <Field
                form={f}
                name="url"
                label="Link file ảnh hoàn thiện"
                type="url"
                placeholder="https://…"
                maxLength={2048}
              />
            )}
          </Form>
        </section>
        <section className="card" aria-labelledby="cancel-title">
          <h2 id="cancel-title">Hủy booking</h2>
          <p className="muted">
            Hủy sẽ giải phóng tài nguyên, xóa phân công và lời nhắc của lịch
            này.
          </p>
          <Form
            initial={{ confirmation: "" }}
            validate={(v) => ({
              confirmation:
                v.confirmation !== b.id
                  ? "Nhập đúng mã booking để xác nhận hủy."
                  : null,
            })}
            submitLabel="Hủy booking"
            disabledReason={closed ? "Booking đã kết thúc." : null}
            onSubmit={async () =>
              onUpdate(
                await request("/api/bookings/" + b.id, {
                  token,
                  method: "PATCH",
                  body: { action: "cancel" },
                }),
              )
            }
            successMessage="Booking đã hủy."
          >
            {(f) => (
              <Field
                form={f}
                name="confirmation"
                label={"Nhập " + b.id + " để xác nhận"}
                autoComplete="off"
              />
            )}
          </Form>
        </section>
      </div>
    </div>
  );
}
export function Gallery() {
  const { id } = useParams(),
    r = useResource("/api/bookings/" + encodeURIComponent(id)),
    { user, token } = useAuth();
  const admin = user.role === "admin";
  return (
    <Page
      eyebrow="Bộ ảnh của bạn"
      title={"Thư viện ảnh · " + id}
      actions={
        <Link
          className="button secondary"
          to={(admin ? "/admin" : "") + "/bookings/" + id}
        >
          Về booking
        </Link>
      }
    >
      <Data resource={r}>
        {({ booking: b }) => (
          <>
            <p>
              Gói {b.packageName} cho phép chọn tối đa{" "}
              <strong>{b.photoLimit} ảnh</strong> để chỉnh sửa.{" "}
              {b.selectedPhotoIds.length} ảnh đã lưu.
            </p>
            {!b.photos.length ? (
              <Empty>
                Chưa có ảnh xem trước. Nhân viên sẽ thêm ảnh sau buổi chụp.
              </Empty>
            ) : (
              <Form
                key={b.id}
                initial={{ photoIds: b.selectedPhotoIds }}
                validate={(v) => ({
                  photoIds:
                    v.photoIds.length < 1
                      ? "Chọn ít nhất một ảnh."
                      : v.photoIds.length > b.photoLimit
                        ? `Chỉ được chọn tối đa ${b.photoLimit} ảnh.`
                        : null,
                })}
                submitLabel="Lưu ảnh đã chọn"
                disabledReason={
                  admin
                    ? "Chỉ khách hàng sở hữu booking được chọn ảnh."
                    : b.balancePaid
                      ? "Đã thanh toán đủ; danh sách ảnh đã chọn không thể thay đổi."
                    : b.status !== "Đã đặt lịch" || !b.shootDone
                      ? "Chỉ chọn ảnh sau khi buổi chụp hoàn tất."
                      : null
                }
                onSubmit={async (v) =>
                  r.setData(
                    await request(`/api/bookings/${b.id}/selection`, {
                      token,
                      method: "PUT",
                      body: v,
                    }),
                  )
                }
                successMessage="Đã lưu danh sách ảnh."
              >
                {(f) => (
                  <fieldset className="checks">
                    <legend>
                      Chọn ảnh chỉnh sửa · {f.values.photoIds.length}/
                      {b.photoLimit}
                    </legend>
                    <p id={f.id + "-photoIds-hint"} className="hint">
                      Khi đủ số lượng, bỏ chọn một ảnh trước khi chọn ảnh khác.
                    </p>
                    {f.errors.photoIds && (
                      <p
                        id={f.id + "-photoIds-error"}
                        className="field-error"
                        role="alert"
                      >
                        {f.errors.photoIds}
                      </p>
                    )}
                    <div className="photos">
                      {b.photos.map((p) => (
                        <label
                          className={
                            "photo-choice " +
                            (f.values.photoIds.includes(p.id) ? "selected" : "")
                          }
                          key={p.id}
                        >
                          <PrivateImage
                            src={p.url}
                            alt={"Ảnh xem trước " + p.name}
                            loading="lazy"
                          />
                          <span>
                            <input
                              type="checkbox"
                              checked={f.values.photoIds.includes(p.id)}
                              disabled={
                                f.pending ||
                                admin ||
                                b.balancePaid ||
                                b.status !== "Đã đặt lịch" ||
                                !b.shootDone ||
                                (!f.values.photoIds.includes(p.id) &&
                                  f.values.photoIds.length >= b.photoLimit)
                              }
                              aria-describedby={
                                f.id +
                                "-photoIds-hint" +
                                (f.errors.photoIds
                                  ? " " + f.id + "-photoIds-error"
                                  : "")
                              }
                              onChange={(e) =>
                                f.set(
                                  "photoIds",
                                  e.target.checked
                                    ? [...f.values.photoIds, p.id]
                                    : f.values.photoIds.filter(
                                        (x) => x !== p.id,
                                      ),
                                )
                              }
                            />
                            {p.name}
                          </span>
                        </label>
                      ))}
                    </div>
                    <p className="selection-summary" role="status">
                      Đang chọn <strong>{f.values.photoIds.length}/{b.photoLimit}</strong> ảnh.
                      {f.values.photoIds.length >= b.photoLimit
                        ? " Đã đủ số lượng; hãy bỏ chọn một ảnh trước khi chọn ảnh khác."
                        : " Bạn có thể chọn bất kỳ ảnh nào trong bộ."}
                    </p>
                  </fieldset>
                )}
              </Form>
            )}
            {!admin &&
              b.shootDone &&
              b.selectedPhotoIds.length > 0 &&
              !b.balancePaid &&
              b.status === "Đã đặt lịch" && (
                <section className="card" aria-labelledby="gallery-pay">
                  <h2 id="gallery-pay">Tiếp tục hoàn thiện bộ ảnh</h2>
                  <p>Phần còn lại: {money(b.remainder)}.</p>
                  <PaymentButton b={b} kind="balance" />
                </section>
              )}
          </>
        )}
      </Data>
    </Page>
  );
}
export function Gateway() {
  const { id } = useParams(),
    r = useResource("/api/payments/" + encodeURIComponent(id));
  return (
    <Page
      eyebrow="Thanh toán thử qua VNPay"
      title="Thanh toán qua VNPay"
      description="Mở trang sandbox của VNPay để hoàn tất giao dịch thử nghiệm."
    >
      <Data resource={r}>
        {({ payment: p }) => (
          <section className="card">
            <h2>Phiên {p.id}</h2>
            <p>
              {p.bookingId} ·{" "}
              {p.kind === "deposit" ? "Đặt cọc 30%" : "Phần còn lại 70%"}
            </p>
            <p className="price">{money(p.amount)}</p>
            <Badge>
              {p.status === "pending"
                ? "Chờ thanh toán"
                : p.status === "success"
                  ? "Thanh toán thành công"
                  : "Thanh toán thất bại"}
            </Badge>
            {p.status === "pending" ? <Link className="button" to={'/bookings/' + p.bookingId}>Tạo giao dịch mới từ booking</Link> : <Link className="button" to={'/payments/result?id=' + p.id}>Xem kết quả thanh toán</Link>}
            <Link className="back-link" to={"/bookings/" + p.bookingId}>
              Về booking
            </Link>
          </section>
        )}
      </Data>
      <p className="hint">
        Nếu lần thanh toán trước bị lỗi hoặc hết hạn, hãy trở lại booking và
        bấm thanh toán để tạo mã giao dịch mới. Đóng tab VNPay cũ trước khi thử lại.
      </p>
    </Page>
  );
}
export function PaymentResult() {
  const [params] = useSearchParams();
  const id = params.get("id") || "missing";
  const r = useResource("/api/payments/" + encodeURIComponent(id));
  const { token } = useAuth();
  const [confirmation, setConfirmation] = React.useState({ loading: false, error: null });
  const query = params.toString();
  React.useEffect(() => {
    if (!params.has('vnp_SecureHash') || id === 'missing') return;
    const signed = new URLSearchParams(query);
    signed.delete('id');
    setConfirmation({ loading: true, error: null });
    request(`/api/payments/${encodeURIComponent(id)}/result`, { token, method: 'POST', body: { returnQuery: signed.toString() } })
      .then(() => { setConfirmation({ loading: false, error: null }); r.refresh(); })
      .catch((error) => setConfirmation({ loading: false, error }));
  }, [id, query, token]);
  return (
    <Page eyebrow="Kết quả thanh toán" title="Trạng thái thanh toán">
      {confirmation.loading && <p role="status">Đang xác minh kết quả có chữ ký từ VNPay…</p>}
      {confirmation.error && <p role="alert" className="notice error">{confirmation.error.message}</p>}
      <Data resource={r}>
        {({ payment: p }) => (
          <section className="card">
            <h2>
              {p.status === "success"
                ? "Thanh toán thành công"
                : p.status === "failed"
                  ? "Thanh toán thất bại"
                  : "Phiên chưa có kết quả"}
            </h2>
            <p>
              {p.status === "failed"
                ? "Booking giữ nguyên trạng thái trước giao dịch. Bạn có thể tạo phiên thanh toán mới."
                : p.status === "success"
                  ? "Studio đã ghi nhận khoản thanh toán. Xem booking để tiếp tục."
                  : "Hoàn tất kết quả trên cổng thử nghiệm."}
            </p>
            <p>
              {p.bookingId} · {money(p.amount)}
            </p>
            <div className="actions">
              <Link className="button" to={"/bookings/" + p.bookingId}>
                Về lịch chụp
              </Link>
              {p.status === "pending" && (
                <Link className="button secondary" to={"/bookings/" + p.bookingId}>
                  Tạo giao dịch mới từ booking
                </Link>
              )}
            </div>
          </section>
        )}
      </Data>
    </Page>
  );
}
