import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Badge,
  Data,
  Empty,
  Field,
  Form,
  Page,
  emailError,
  homes,
  money,
  request,
  required,
  useAuth,
  useResource,
} from "./core";
export function Home() {
  const r = useResource("/api/catalogue");
  if (r.loading || r.error) {
    return (
      <Page title="GradStudio">
        <Data resource={r}>{() => null}</Data>
      </Page>
    );
  }
  return (
    <Data resource={r}>
      {(d) => (
        <>
          <section className="hero">
            <div className="hero-copy">
              <p className="eyebrow">GRADUATION & PORTRAIT STUDIO</p>
              <h1>{d.studio.tagline}</h1>
              <p>{d.studio.description}</p>
              <div className="actions">
                <Link className="button light" to="/conversations">
                  Tư vấn lịch chụp
                </Link>
                <a className="text-link" href="#services">
                  Khám phá dịch vụ
                </a>
              </div>
              <div className="hero-note">
                <span aria-hidden="true">✳</span>
                <p>
                  Lịch chụp của bạn, từ lời hỏi đầu tiên
                  <br />
                  đến những bức ảnh cuối cùng.
                </p>
              </div>
            </div>
            <div className="hero-art">
              {d.photos[0] ? (
                <img
                  src={d.photos[0].url}
                  alt="Minh họa mũ tốt nghiệp và tấm bằng"
                />
              ) : (
                <Empty>Chưa có ảnh giới thiệu.</Empty>
              )}
              <span className="art-caption">A MOMENT TO REMEMBER</span>
            </div>
          </section>
          <section id="services" className="section">
            <div className="section-title">
              <div>
                <p className="eyebrow">DÀNH CHO CỘT MỐC CỦA BẠN</p>
                <h2>Chọn cách kể câu chuyện.</h2>
              </div>
              <p className="muted">
                Rõ ràng về gói chụp.
                <br />
                Chỉn chu trong từng khoảnh khắc.
              </p>
            </div>
            <div className="grid three">
              {d.services.length ? (
                d.services.map((s) => (
                  <article className="service" key={s.id}>
                    <img src={s.image} alt={"Minh họa dịch vụ " + s.name} />
                    <div>
                      <p className="eyebrow">GRADSTUDIO COLLECTION</p>
                      <h3>{s.name}</h3>
                      <p>{s.description}</p>
                      <strong>
                        Từ {money(s.fromPrice)}{" "}
                        <span className="muted">{s.unit}</span>
                      </strong>
                      <Link className="button secondary" to="/conversations">
                        Tư vấn {s.name.toLowerCase()}
                      </Link>
                    </div>
                  </article>
                ))
              ) : (
                <Empty>Chưa có dịch vụ.</Empty>
              )}
            </div>
          </section>
          <section className="section split">
            <div>
              <p className="eyebrow">GÓI CHỤP & DỊCH VỤ BỔ SUNG</p>
              <h2>Sẵn sàng cho ngày của bạn.</h2>
              <p className="muted">
                Thống nhất lịch trong tư vấn. Thanh toán cọc thành công để giữ
                lịch. Chọn ảnh và nhận file ngay trong tài khoản.
              </p>
            </div>
            <div>
              {d.packages.length ? (
                d.packages.map((p) => (
                  <article className="card" key={p.id}>
                    <Badge>Gói chụp</Badge>
                    <h3>{p.name}</h3>
                    <p>{p.description}</p>
                    <p className="price">{money(p.price)}</p>
                    <p>
                      {p.durationHours} giờ chụp · {p.photoLimit} ảnh chỉnh sửa
                    </p>
                    <Link to="/conversations" className="button">
                      Gửi yêu cầu tư vấn
                    </Link>
                  </article>
                ))
              ) : (
                <Empty>Chưa có gói chụp.</Empty>
              )}
              <div className="extras">
                {d.extras.length ? (
                  d.extras.map((e) => (
                    <article key={e.id}>
                      <h3>{e.name}</h3>
                      <p>{e.description}</p>
                    </article>
                  ))
                ) : (
                  <Empty>Chưa có dịch vụ bổ sung.</Empty>
                )}
              </div>
            </div>
          </section>
          <section className="section">
            <p className="eyebrow">NHỮNG LỜI NHẮN GỬI</p>
            <h2>Kỷ niệm đẹp bắt đầu từ sự an tâm.</h2>
            <div className="grid two">
              {d.reviews.length ? (
                d.reviews.map((v) => (
                  <figure className="review" key={v.id}>
                    <p role="img" aria-label={v.rating + " trên 5 sao"}>
                      {"★".repeat(v.rating)}
                    </p>
                    <blockquote>{v.text}</blockquote>
                    <figcaption>
                      <span className="avatar">{v.name.slice(0, 1)}</span>
                      {v.name}
                    </figcaption>
                  </figure>
                ))
              ) : (
                <Empty>Chưa có đánh giá.</Empty>
              )}
            </div>
          </section>
          <section className="closing">
            <p className="eyebrow">
              {d.studio.name} · {d.studio.address}
            </p>
            <h2>
              Bạn mang câu chuyện.
              <br />
              Chúng tôi lưu khoảnh khắc.
            </h2>
            <Link className="button" to="/conversations">
              Bắt đầu tư vấn
            </Link>
          </section>
        </>
      )}
    </Data>
  );
}
export function Login() {
  const auth = useAuth(),
    navigate = useNavigate(),
    location = useLocation();
  if (auth.user)
    return (
      <Page title="Bạn đã đăng nhập">
        <Link className="button" to={homes[auth.user.role]}>
          Về không gian của tôi
        </Link>
      </Page>
    );
  return (
    <div className="auth-layout">
      <div className="auth-story">
        <p className="eyebrow">WELCOME TO YOUR NEXT CHAPTER</p>
        <h1>
          Những kỷ niệm đẹp,
          <br />ở cùng một nơi.
        </h1>
        <p>
          Tư vấn, xem lịch chụp, chọn ảnh và nhận file trong tài khoản của bạn.
        </p>
        <span className="auth-monogram" aria-hidden="true">
          g.
        </span>
      </div>
      <section className="auth-card" aria-labelledby="login-title">
        <p className="eyebrow">CHÀO MỪNG TRỞ LẠI</p>
        <h2 id="login-title">Đăng nhập</h2>
        {new URLSearchParams(location.search).has('expired') && <p role="alert" className="notice">Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại để tiếp tục.</p>}
        <p className="muted">Tiếp tục hành trình của bạn tại GradStudio.</p>
        <Form
          initial={{ email: "", password: "" }}
          validate={(v) => ({
            email: emailError(v.email),
            password: required(v.password, 6, 100),
          })}
          submitLabel="Đăng nhập"
          onSubmit={async (v) => {
            const s = await request("/api/auth/login", {
              method: "POST",
              body: v,
            });
            auth.login(s);
            const from = new URLSearchParams(location.search).get("returnTo");
            navigate(
              from?.startsWith("/") && !from.startsWith("//")
                ? from
                : homes[s.user.role],
              { replace: true },
            );
          }}
        >
          {(f) => (
            <>
              <Field
                form={f}
                name="email"
                label="Email"
                type="email"
                autoComplete="username"
                required
              />
              <Field
                form={f}
                name="password"
                label="Mật khẩu"
                type="password"
                autoComplete="current-password"
                required
              />
            </>
          )}
        </Form>
        <p className="hint">
          Tài khoản dùng thử được liệt kê trong tài liệu FRONTEND.md của dự án.
        </p>
      </section>
    </div>
  );
}
export function NotFound() {
  return (
    <Page
      eyebrow="404 · KHÔNG TÌM THẤY"
      title="Trang này chưa có ở đây."
      description="Kiểm tra đường dẫn hoặc trở về trang chủ để tiếp tục."
    >
      <Link className="button" to="/">
        Về trang chủ
      </Link>
    </Page>
  );
}
export function Forbidden() {
  const { user } = useAuth();
  return (
    <Page
      eyebrow="403 · GIỚI HẠN TRUY CẬP"
      title="Bạn không có quyền mở trang này."
      description="Mỗi tài khoản có không gian làm việc riêng."
    >
      <Link className="button" to={user ? homes[user.role] : "/login"}>
        Về không gian của tôi
      </Link>
    </Page>
  );
}
