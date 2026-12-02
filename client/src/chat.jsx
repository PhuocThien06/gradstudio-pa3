import React, { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  Badge,
  Data,
  Empty,
  Field,
  Form,
  Page,
  Schedule,
  day,
  money,
  request,
  required,
  useAuth,
  useResource,
} from "./core";

const dateError = (x) =>
  typeof x !== "string" ||
  !/^\d{4}-\d{2}-\d{2}$/.test(x) ||
  Number.isNaN(Date.parse(x)) ||
  new Date(x).toISOString().slice(0, 10) !== x
    ? "Chọn ngày hợp lệ."
    : null;
const timeError = (x) =>
  !/^([01]\d|2[0-3]):[0-5]\d$/.test(x) ? "Chọn giờ hợp lệ." : null;
const addHour = (t, n) => {
  const [h, m] = t.split(":").map(Number);
  return `${String((h + n) % 24).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
};
const minutes = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
export function validateSchedule(v, resources) {
  const errors = {
    date: dateError(v.date),
    makeupStart: timeError(v.makeupStart),
    shootStart: timeError(v.shootStart),
    shootEnd: timeError(v.shootEnd),
    makeupArtistId: required(v.makeupArtistId, 1, 80),
    photographerId: required(v.photographerId, 1, 80),
    roomId: required(v.roomId, 1, 80),
  };
  if (
    !errors.makeupStart &&
    !errors.shootStart &&
    minutes(v.shootStart) - minutes(v.makeupStart) !== 60
  )
    errors.shootStart = "Bắt đầu chụp sau trang điểm đúng 1 giờ.";
  if (
    !errors.shootStart &&
    !errors.shootEnd &&
    minutes(v.shootEnd) - minutes(v.shootStart) !== 120
  )
    errors.shootEnd = "Buổi chụp kéo dài đúng 2 giờ.";
  if (
    resources?.hours &&
    !errors.makeupStart &&
    !errors.shootEnd &&
    (v.makeupStart < resources.hours.openingTime ||
      v.shootEnd > resources.hours.closingTime)
  )
    errors.makeupStart = `Giờ làm việc ${resources.hours.openingTime}–${resources.hours.closingTime}.`;
  return errors;
}
export function ScheduleFields({ form: f, resources }) {
  return (
    <>
      <div className="form-grid">
        <Field form={f} name="date" label="Ngày chụp" type="date" required />
        <Field
          form={f}
          name="makeupStart"
          label="Bắt đầu trang điểm"
          type="time"
          required
        />
        <Field
          form={f}
          name="shootStart"
          label="Bắt đầu chụp"
          type="time"
          required
        />
        <Field
          form={f}
          name="shootEnd"
          label="Kết thúc chụp"
          type="time"
          required
        />
      </div>
      <Field
        form={f}
        name="makeupArtistId"
        label="Nhân viên trang điểm"
        type="select"
        options={resources.staff
          .filter((x) => x.specialty === "makeup")
          .map((x) => ({ value: x.id, label: x.name }))}
      />
      <Field
        form={f}
        name="photographerId"
        label="Nhiếp ảnh gia"
        type="select"
        options={resources.staff
          .filter((x) => x.specialty === "photographer")
          .map((x) => ({ value: x.id, label: x.name }))}
      />
      <Field
        form={f}
        name="roomId"
        label="Phòng chụp"
        type="select"
        options={resources.rooms.map((x) => ({ value: x.id, label: x.name }))}
      />
      {!resources.staff.length && <Empty>Chưa có nhân sự.</Empty>}
      {!resources.rooms.length && <Empty>Chưa có phòng chụp.</Empty>}
    </>
  );
}
export function ConversationList() {
  const { user } = useAuth();
  const admin = user.role === "admin";
  const r = useResource("/api/conversations");
  return (
    <Page
      eyebrow={admin ? "KHÔNG GIAN QUẢN LÝ" : "ĐỒNG HÀNH CÙNG BẠN"}
      title={admin ? "Hộp thư tư vấn" : "Tư vấn cùng studio"}
      description="Mỗi cuộc trò chuyện là điểm bắt đầu của một lịch chụp."
    >
      <Data resource={r}>
        {(d) =>
          d.conversations.length ? (
            <div className="grid two">
              {d.conversations.map((c) => (
                <article className="card" key={c.id}>
                  <div className="spread">
                    <span className="avatar">{c.customerName.slice(0, 1)}</span>
                    <Badge>{c.status}</Badge>
                  </div>
                  <h2>{admin ? c.customerName : "Cuộc trò chuyện của bạn"}</h2>
                  <p>
                    {c.request.shootType} · {day(c.request.preferredDate)}
                  </p>
                  <p className="muted">
                    {c.messages.at(-1)?.text || "Chưa có tin nhắn."}
                  </p>
                  <Link
                    className="button secondary"
                    to={(admin ? "/admin" : "") + "/conversations/" + c.id}
                  >
                    Mở hội thoại
                  </Link>
                </article>
              ))}
            </div>
          ) : (
            <Empty>
              {admin
                ? "Chưa có hội thoại của khách hàng."
                : "Chưa có hội thoại. Gửi yêu cầu bên dưới để bắt đầu."}
            </Empty>
          )
        }
      </Data>
      {!admin && <RequestForm />}
    </Page>
  );
}
function RequestForm() {
  const r = useResource("/api/catalogue"),
    { token } = useAuth(),
    navigate = useNavigate();
  return (
    <section className="card" aria-labelledby="request-heading">
      <h2 id="request-heading">Gửi yêu cầu chụp ảnh</h2>
      <p className="muted">
        Đây là lịch mong muốn. Studio sẽ kiểm tra tài nguyên và tư vấn lịch phù
        hợp.
      </p>
      <Data resource={r}>
        {(d) => (
          <Form
            initial={{
              message: "",
              shootType: "",
              preferredDate: "",
              preferredTime: "",
              extras: [],
            }}
            validate={(v) => ({
              message: required(v.message),
              shootType: !d.shootTypes.includes(v.shootType)
                ? "Chọn loại chụp."
                : null,
              preferredDate: dateError(v.preferredDate),
              preferredTime: timeError(v.preferredTime),
              extras: !Array.isArray(v.extras) ? "Chọn dịch vụ hợp lệ." : null,
            })}
            submitLabel="Gửi yêu cầu"
            onSubmit={async (v) => {
              const res = await request("/api/conversations", {
                token,
                method: "POST",
                body: v,
              });
              navigate("/conversations/" + res.conversation.id);
            }}
          >
            {(f) => (
              <>
                <Field
                  form={f}
                  name="shootType"
                  label="Loại chụp"
                  type="select"
                  options={d.shootTypes.map((x) => ({ value: x, label: x }))}
                />
                {!d.shootTypes.length && <Empty>Chưa có loại chụp.</Empty>}
                <div className="form-grid">
                  <Field
                    form={f}
                    name="preferredDate"
                    label="Ngày mong muốn"
                    type="date"
                  />
                  <Field
                    form={f}
                    name="preferredTime"
                    label="Giờ mong muốn"
                    type="time"
                  />
                </div>
                <fieldset className="checks">
                  <legend>Dịch vụ bổ sung</legend>
                  {d.extras.length ? (
                    d.extras.map((e) => (
                      <label className="check-row" key={e.id}>
                        <input
                          type="checkbox"
                          checked={f.values.extras.includes(e.id)}
                          disabled={f.pending}
                          onChange={(ev) =>
                            f.set(
                              "extras",
                              ev.target.checked
                                ? [...f.values.extras, e.id]
                                : f.values.extras.filter((x) => x !== e.id),
                            )
                          }
                        />
                        {e.name}
                      </label>
                    ))
                  ) : (
                    <Empty>Chưa có dịch vụ bổ sung.</Empty>
                  )}
                </fieldset>
                <Field
                  form={f}
                  name="message"
                  label="Lời nhắn cho studio"
                  type="textarea"
                  maxLength={2000}
                  hint="Tối đa 2.000 ký tự."
                />
              </>
            )}
          </Form>
        )}
      </Data>
    </section>
  );
}
export function ConversationDetail() {
  const { id } = useParams(),
    r = useResource("/api/conversations/" + encodeURIComponent(id)),
    { user, token } = useAuth();
  const admin = user.role === "admin";
  return (
    <Page
      eyebrow="TƯ VẤN & THỐNG NHẤT LỊCH"
      title="Câu chuyện của một buổi chụp"
      actions={
        <Link
          className="button secondary"
          to={admin ? "/admin/conversations" : "/conversations"}
        >
          Danh sách hội thoại
        </Link>
      }
    >
      <Data resource={r}>
        {({ conversation: c }) => (
          <div className="workspace">
            <section className="card" aria-labelledby="conversation-title">
              <div className="spread">
                <h2 id="conversation-title">
                  {c.customerName} · {c.request.shootType}
                </h2>
                <Badge>{c.status}</Badge>
              </div>
              <p className="hint">
                Mong muốn: {day(c.request.preferredDate)} lúc{" "}
                {c.request.preferredTime}. Yêu cầu chưa giữ chỗ.
              </p>
              {c.request.extras.length ? (
                <p className="hint">
                  Dịch vụ bổ sung: {c.request.extras.join(", ")}
                </p>
              ) : (
                <Empty>Không có dịch vụ bổ sung.</Empty>
              )}
              <div className="messages" role="log" aria-label="Tin nhắn tư vấn">
                {c.messages.length ? (
                  c.messages.map((m) => (
                    <div
                      className={
                        "message " + (m.senderId === user.id ? "mine" : "")
                      }
                      key={m.id}
                    >
                      <strong>{m.senderName}</strong>
                      <p>{m.text}</p>
                      <time dateTime={m.sentAt}>
                        {new Date(m.sentAt).toLocaleString("vi-VN", {
                          timeZone: "Asia/Ho_Chi_Minh",
                        })}
                      </time>
                    </div>
                  ))
                ) : (
                  <Empty>Chưa có tin nhắn.</Empty>
                )}
              </div>
              <Form
                initial={{ text: "" }}
                validate={(v) => ({ text: required(v.text) })}
                submitLabel="Gửi tin nhắn"
                onSubmit={async (v) =>
                  r.setData(
                    await request(`/api/conversations/${c.id}/messages`, {
                      token,
                      method: "POST",
                      body: v,
                    }),
                  )
                }
                successMessage="Tin nhắn đã gửi."
              >
                {(f) => (
                  <Field
                    form={f}
                    name="text"
                    label="Tin nhắn"
                    type="textarea"
                    maxLength={2000}
                    hint="Tối đa 2.000 ký tự."
                  />
                )}
              </Form>
            </section>
            <div>
              <section className="card" aria-labelledby="proposal-heading">
                <h2 id="proposal-heading">Đề xuất trong hội thoại</h2>
                {c.proposals.length ? (
                  c.proposals.map((p, i) => (
                    <article className="proposal" key={p.id}>
                      <h3>Lịch đề xuất {i + 1}</h3>
                      <Schedule schedule={p.schedule} />
                      <Badge>
                        {p.decision === "accepted"
                          ? "Khách đã đồng ý"
                          : p.decision === "declined"
                            ? "Khách đã từ chối"
                            : "Chờ phản hồi"}
                      </Badge>
                      {!admin &&
                        i === c.proposals.length - 1 &&
                        p.decision === "pending" && (
                          <Form
                            key={p.id}
                            initial={{ decision: "" }}
                            validate={(v) => ({
                              decision: !["accepted", "declined"].includes(
                                v.decision,
                              )
                                ? "Chọn đồng ý hoặc từ chối."
                                : null,
                            })}
                            submitLabel="Gửi phản hồi"
                            onSubmit={async (v) =>
                              r.setData(
                                await request(
                                  `/api/conversations/${c.id}/proposals/${p.id}`,
                                  { token, method: "PATCH", body: v },
                                ),
                              )
                            }
                          >
                            {(f) => (
                              <Field
                                form={f}
                                name="decision"
                                label="Phản hồi lịch đề xuất"
                                type="select"
                                options={[
                                  { value: "accepted", label: "Đồng ý lịch" },
                                  { value: "declined", label: "Từ chối lịch" },
                                ]}
                              />
                            )}
                          </Form>
                        )}
                    </article>
                  ))
                ) : (
                  <Empty>Studio chưa gửi đề xuất lịch.</Empty>
                )}
                <p className="hint">
                  Đồng ý lịch chưa giữ chỗ. Lịch chỉ được giữ sau khi cọc thành
                  công và tài nguyên được kiểm tra lại.
                </p>
                {c.bookingId && (
                  <Link
                    className="button"
                    to={(admin ? "/admin" : "") + "/bookings/" + c.bookingId}
                  >
                    Xem booking {c.bookingId}
                  </Link>
                )}
              </section>
              {admin && <AdminTools conversation={c} onUpdate={r.setData} />}
            </div>
          </div>
        )}
      </Data>
    </Page>
  );
}
function AdminTools({ conversation: c, onUpdate }) {
  const resources = useResource("/api/resources"),
    catalogue = useResource("/api/catalogue");
  return (
    <>
      <Data resource={resources}>
        {(d) => (
          <AvailabilityTool
            resources={d}
            initial={{
              date: c.request.preferredDate,
              makeupStart: c.request.preferredTime,
              shootStart: addHour(c.request.preferredTime, 1),
              shootEnd: addHour(c.request.preferredTime, 3),
              makeupArtistId:
                d.staff.find((x) => x.specialty === "makeup")?.id || "",
              photographerId:
                d.staff.find((x) => x.specialty === "photographer")?.id || "",
              roomId: d.rooms[0]?.id || "",
            }}
            onPropose={async (s, token) =>
              onUpdate(
                await request(`/api/conversations/${c.id}/proposals`, {
                  token,
                  method: "POST",
                  body: s,
                }),
              )
            }
            disabledReason={c.bookingId ? "Hội thoại đã có booking." : null}
          />
        )}
      </Data>
      <section className="card" aria-labelledby="create-booking-title">
        <h2 id="create-booking-title">Booking mới</h2>
        <Data resource={catalogue}>
          {(d) => <CreateBooking conversation={c} catalogue={d} />}
        </Data>
      </section>
    </>
  );
}
export function AvailabilityTool({
  resources,
  initial,
  onPropose,
  disabledReason,
  ignoreBookingId,
}) {
  const { token } = useAuth();
  const [checked, setChecked] = useState(null);
  return (
    <section
      className="card"
      aria-labelledby={"availability-" + (ignoreBookingId || "new")}
    >
      <h2 id={"availability-" + (ignoreBookingId || "new")}>
        Kiểm tra tài nguyên
      </h2>
      <p className="hint">
        Kiểm tra riêng thời gian trang điểm, nhiếp ảnh và phòng chụp. Lịch chờ
        cọc chưa chiếm tài nguyên.
      </p>
      <Form
        initial={initial}
        validate={(v) => validateSchedule(v, resources)}
        submitLabel="Kiểm tra xung đột"
        disabledReason={disabledReason}
        successMessage="Đã kiểm tra tài nguyên."
        onSubmit={async (v) => {
          setChecked(null);
          const res = await request("/api/availability/check", {
            token,
            method: "POST",
            body: { ...v, ...(ignoreBookingId ? { ignoreBookingId } : {}) },
          });
          setChecked({ schedule: { ...v }, ...res.availability });
        }}
      >
        {(f) => (
          <>
            <ScheduleFields form={f} resources={resources} />
            {checked && (
              <div
                className={
                  checked.available ? "notice success" : "notice error"
                }
                role="status"
              >
                <strong>
                  {checked.available
                    ? "Không xung đột, tài nguyên còn trống."
                    : "Có xung đột tài nguyên."}
                </strong>
                {checked.reasons.length > 0 && (
                  <ul className="alert-list">
                    {checked.reasons.map((x, i) => (
                      <li key={i}>{x}</li>
                    ))}
                  </ul>
                )}
                {checked.suggestion && (
                  <>
                    <p>
                      Giờ khác còn trống: trang điểm{" "}
                      {checked.suggestion.makeupStart}–
                      {checked.suggestion.shootStart}, chụp{" "}
                      {checked.suggestion.shootStart}–
                      {checked.suggestion.shootEnd}.
                    </p>
                    <button
                      type="button"
                      className="secondary"
                      onClick={() => {
                        for (const [k, v] of Object.entries(checked.suggestion))
                          f.set(k, v);
                        setChecked(null);
                      }}
                    >
                      Dùng giờ đề xuất
                    </button>
                  </>
                )}
                {!checked.available && !checked.suggestion && (
                  <p>
                    Chưa có giờ thay thế trong ngày. Vui lòng chọn ngày khác.
                  </p>
                )}
              </div>
            )}
          </>
        )}
      </Form>
      {onPropose && checked?.available && (
        <div className="stack">
          <Schedule schedule={checked.schedule} />
          <Form
            initial={{}}
            submitLabel="Gửi đề xuất đã kiểm tra"
            onSubmit={() => onPropose(checked.schedule, token)}
            disabledReason={disabledReason}
            successMessage="Đã gửi đề xuất vào hội thoại."
          >
            {() => null}
          </Form>
        </div>
      )}
    </section>
  );
}
function CreateBooking({ conversation: c, catalogue: d }) {
  const { token } = useAuth(),
    navigate = useNavigate();
  const accepted = c.proposals.at(-1)?.decision === "accepted";
  return (
    <>
      <Form
        initial={{ packageId: d.packages[0]?.id || "" }}
        validate={(v) => ({
          packageId: !d.packages.some((p) => p.id === v.packageId)
            ? "Chọn gói chụp."
            : null,
        })}
        submitLabel="Tạo booking"
        disabledReason={
          c.bookingId
            ? "Đã tạo booking cho hội thoại này."
            : !accepted
              ? "Khách hàng chưa đồng ý lịch đề xuất trong hội thoại."
              : !d.packages.length
                ? "Chưa có gói chụp."
                : null
        }
        onSubmit={async (v) => {
          const res = await request("/api/bookings", {
            token,
            method: "POST",
            body: { ...v, conversationId: c.id },
          });
          navigate("/admin/bookings/" + res.booking.id);
        }}
      >
        {(f) => (
          <>
            <Field
              form={f}
              name="packageId"
              label="Gói chụp"
              type="select"
              options={d.packages.map((p) => ({
                value: p.id,
                label: p.name + " · " + money(p.price),
              }))}
            />
            {!d.packages.length && <Empty>Chưa có gói chụp.</Empty>}
            <p className="hint">
              Booking được liên kết với hội thoại này, trạng thái Chờ cọc 30%.
            </p>
          </>
        )}
      </Form>
    </>
  );
}
