import { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from 'react';
import { Link, Navigate, NavLink, Outlet, useLocation } from 'react-router-dom';

const AuthContext = createContext(null);
export const money = (n) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n);
export const day = (s) =>
  new Intl.DateTimeFormat('vi-VN', {
    dateStyle: 'long',
    timeZone: 'Asia/Ho_Chi_Minh',
  }).format(new Date(s + 'T12:00:00+07:00'));
export const homes = {
  customer: '/account',
  admin: '/admin',
  staff: '/staff',
  superadmin: '/superadmin',
};
function sessionExpired() {
  localStorage.removeItem('gradstudio.session');
  const here = window.location.pathname + window.location.search;
  window.location.assign('/login?expired=1&returnTo=' + encodeURIComponent(here));
}
export async function request(path, { token, method = 'GET', body, signal } = {}) {
  const res = await fetch(path, {
    method,
    signal,
    headers: {
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  let data;
  try {
    data = await res.json();
  } catch {
    throw new Error('Máy chủ trả về dữ liệu không hợp lệ.');
  }
  if (!res.ok) if (res.status === 401 && path !== '/api/auth/login') sessionExpired();
  if (!res.ok)
    throw Object.assign(new Error(data.error?.message || 'Không thể kết nối máy chủ.'), {
      status: res.status,
      fields: data.error?.fields || {},
    });
  return data;
}
export function PrivateImage({ src, alt, ...props }) {
  const { token } = useAuth();
  const [objectUrl, setObjectUrl] = useState(null);
  useEffect(() => {
    if (!src?.startsWith('/api/previews/')) return;
    const ctrl = new AbortController();
    let activeUrl;
    fetch(src, { headers: { Authorization: 'Bearer ' + token }, signal: ctrl.signal })
      .then((res) => {
        if (res.status === 401) sessionExpired();
        if (!res.ok) throw new Error('Không mở được ảnh.');
        return res.blob();
      })
      .then((blob) => {
        activeUrl = URL.createObjectURL(blob);
        setObjectUrl(activeUrl);
      })
      .catch((error) => {
        if (error.name !== 'AbortError') setObjectUrl(null);
      });
    return () => {
      ctrl.abort();
      if (activeUrl) URL.revokeObjectURL(activeUrl);
    };
  }, [src, token]);
  return (
    <img
      src={src?.startsWith('/api/previews/') ? objectUrl || undefined : src}
      alt={alt}
      {...props}
    />
  );
}
export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => {
    try {
      const s = JSON.parse(localStorage.getItem('gradstudio.session'));
      return s?.token && s?.user?.role ? s : null;
    } catch {
      return null;
    }
  });
  const login = (s) => {
    localStorage.setItem('gradstudio.session', JSON.stringify(s));
    setSession(s);
  };
  const logout = () => {
    localStorage.removeItem('gradstudio.session');
    setSession(null);
  };
  return (
    <AuthContext.Provider value={{ ...session, login, logout }}>{children}</AuthContext.Provider>
  );
}
export const useAuth = () => useContext(AuthContext);
export function useResource(path) {
  const { token } = useAuth();
  const [version, setVersion] = useState(0);
  const resourceKey = JSON.stringify([path, token, version]);
  const [state, setState] = useState({
    key: resourceKey,
    loading: true,
    data: null,
    error: null,
  });
  useEffect(() => {
    const ctrl = new AbortController();
    request(path, { token, signal: ctrl.signal })
      .then((data) => setState({ key: resourceKey, loading: false, data, error: null }))
      .catch((error) => {
        if (error.name !== 'AbortError')
          setState({ key: resourceKey, loading: false, data: null, error });
      });
    return () => ctrl.abort();
  }, [path, token, resourceKey]);
  const refresh = useCallback(() => setVersion((v) => v + 1), []);
  const setData = useCallback(
    (data) => setState({ key: resourceKey, loading: false, data, error: null }),
    [resourceKey],
  );
  const current = state.key === resourceKey ? state : { loading: true, data: null, error: null };
  return { ...current, refresh, setData };
}
export function Data({ resource, children }) {
  if (resource.loading)
    return (
      <div className="state" role="status">
        <span className="spinner" />
        Đang tải dữ liệu…
      </div>
    );
  if (resource.error)
    return (
      <div className="state error" role="alert">
        <strong>Chưa thể tải dữ liệu</strong>
        <p>{resource.error.message}</p>
        <button onClick={resource.refresh}>Thử lại</button>
      </div>
    );
  return children(resource.data);
}
export function Empty({ children = 'Chưa có dữ liệu.' }) {
  return <p className="empty">{children}</p>;
}
export function Badge({ children }) {
  return (
    <span
      className={
        'badge ' +
        (['Đã đặt lịch', 'Hoàn thành', 'Đã chốt lịch', 'Đã gửi', 'success'].includes(children)
          ? 'good'
          : '')
      }
    >
      {children}
    </span>
  );
}
export function Page({ eyebrow, title, description, children, actions }) {
  return (
    <>
      <div className="page-heading">
        <div>
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h1>{title}</h1>
          {description && <p className="muted">{description}</p>}
        </div>
        {actions && <div className="actions">{actions}</div>}
      </div>
      {children}
    </>
  );
}
export function Guard({ roles }) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user)
    return (
      <Navigate
        to={'/login?returnTo=' + encodeURIComponent(location.pathname + location.search)}
        replace
      />
    );
  if (!roles.includes(user.role)) return <Navigate to="/forbidden" replace />;
  return <Outlet />;
}
export function Layout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  useEffect(() => {
    document.getElementById('main')?.focus();
    window.scrollTo(0, 0);
  }, [location.pathname]);
  return (
    <>
      <a className="skip" href="#main">
        Đến nội dung chính
      </a>
      <header className="header">
        <div className="nav-wrap">
          <Link to="/" className="brand" aria-label="GradStudio trang chủ">
            <span className="brand-mark" aria-hidden="true">
              GS
            </span>
            <span>
              grad<span className="brand-light">studio</span>
              <small>Ảnh tốt nghiệp & chân dung</small>
            </span>
          </Link>
          <nav aria-label="Điều hướng chính">
            <NavLink to="/" end>
              Dịch vụ
            </NavLink>
            {user?.role === 'customer' && (
              <>
                <NavLink to="/conversations">Tư vấn</NavLink>
                <NavLink to="/bookings">Lịch chụp</NavLink>
                <NavLink to="/account">Tài khoản</NavLink>
              </>
            )}
            {user?.role === 'admin' && (
              <>
                <NavLink to="/admin" end>
                  Tổng quan
                </NavLink>
                <NavLink to="/admin/conversations">Hội thoại</NavLink>
                <NavLink to="/admin/bookings">Booking</NavLink>
              </>
            )}
            {user?.role === 'staff' && <NavLink to="/staff">Công việc</NavLink>}
            {user?.role === 'superadmin' && (
              <>
                <NavLink to="/superadmin" end>
                  Tổng quan
                </NavLink>
                <NavLink to="/superadmin/admins">Quản trị viên</NavLink>
                <NavLink to="/superadmin/settings">Cài đặt</NavLink>
              </>
            )}
            {user ? (
              <button
                className="button secondary"
                onClick={() => {
                  logout();
                  window.location.replace('/login');
                }}
              >
                Đăng xuất · {user.name}
              </button>
            ) : (
              <NavLink className="button" to="/login">
                Đăng nhập
              </NavLink>
            )}
          </nav>
        </div>
      </header>
      <main id="main" className="container" tabIndex="-1">
        <Outlet />
      </main>
      <footer className="footer">
        <div>
          <span className="footer-brand">gradstudio.</span>
          <p>Một dấu mốc đáng nhớ, một hành trình mới.</p>
        </div>
        <p>
          Lịch chỉ được giữ sau khi thanh toán cọc thành công.
          <br />
          Tư vấn và nhận ảnh trong cùng một tài khoản.
        </p>
        <Link to={user ? homes[user.role] : '/login'}>
          {user ? 'Về không gian của tôi' : 'Bắt đầu hành trình'}
        </Link>
      </footer>
    </>
  );
}
export const required = (value, min = 1, max = 2000) =>
  typeof value !== 'string' || value.trim().length < min || value.trim().length > max
    ? `Nhập từ ${min} đến ${max} ký tự.`
    : null;
export const emailError = (value) =>
  typeof value !== 'string' || value.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
    ? 'Nhập email hợp lệ.'
    : null;
export function Form({
  initial = {},
  validate = () => ({}),
  onSubmit,
  children,
  submitLabel = 'Lưu thay đổi',
  disabledReason,
  successMessage = 'Đã lưu thành công.',
}) {
  const [values, setValues] = useState(initial),
    [errors, setErrors] = useState({}),
    [pending, setPending] = useState(false),
    [message, setMessage] = useState(''),
    [done, setDone] = useState(false),
    [tried, setTried] = useState(false);
  const busy = useRef(false);
  const id = useId();
  const clean = (v) => Object.fromEntries(Object.entries(validate(v)).filter(([, x]) => !!x));
  const set = (name, value) => {
    setValues((v) => {
      const next = { ...v, [name]: value };
      if (tried) setErrors(clean(next));
      return next;
    });
    setDone(false);
  };
  async function submit(e) {
    e.preventDefault();
    if (busy.current || disabledReason) return;
    setTried(true);
    const f = clean(values);
    setErrors(f);
    setDone(false);
    setMessage('');
    if (Object.keys(f).length) {
      setMessage('Vui lòng kiểm tra các trường được đánh dấu.');
      return;
    }
    busy.current = true;
    setPending(true);
    try {
      await onSubmit(values);
      setDone(true);
      setMessage(successMessage);
    } catch (e) {
      setErrors(e.fields || {});
      setMessage(e.message || 'Không thể gửi. Vui lòng thử lại.');
    } finally {
      busy.current = false;
      setPending(false);
    }
  }
  const f = { values, set, errors, pending, id };
  return (
    <form onSubmit={submit} noValidate aria-busy={pending}>
      {children(f)}
      {message && (
        <p className={done ? 'notice success' : 'notice error'} role={done ? 'status' : 'alert'}>
          {message}
        </p>
      )}
      {disabledReason && (
        <p className="notice" id={id + '-disabled'}>
          {disabledReason}
        </p>
      )}
      <button
        type="submit"
        disabled={pending || !!disabledReason}
        aria-describedby={disabledReason ? id + '-disabled' : undefined}
      >
        {pending ? 'Đang xử lý…' : submitLabel}
      </button>
    </form>
  );
}
export function Field({ form: f, name, label, type = 'text', options = [], hint, ...props }) {
  const id = f.id + '-' + name;
  const err = f.errors[name];
  const described =
    [hint ? id + '-hint' : null, err ? id + '-error' : null].filter(Boolean).join(' ') || undefined;
  const common = {
    id,
    name,
    'aria-invalid': !!err,
    'aria-describedby': described,
    disabled: f.pending,
    ...props,
  };
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {type === 'select' ? (
        <select
          {...common}
          value={f.values[name] ?? ''}
          onChange={(e) => f.set(name, e.target.value)}
        >
          <option value="">Chọn…</option>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      ) : type === 'textarea' ? (
        <textarea
          {...common}
          value={f.values[name] ?? ''}
          onChange={(e) => f.set(name, e.target.value)}
        />
      ) : type === 'file' ? (
        <input {...common} type="file" onChange={(e) => f.set(name, e.target.files[0] || null)} />
      ) : (
        <input
          {...common}
          type={type}
          value={f.values[name] ?? ''}
          onChange={(e) =>
            f.set(
              name,
              type === 'number'
                ? e.target.value === ''
                  ? ''
                  : Number(e.target.value)
                : e.target.value,
            )
          }
        />
      )}
      {hint && (
        <p className="hint" id={id + '-hint'}>
          {hint}
        </p>
      )}
      {err && (
        <p className="field-error" id={id + '-error'}>
          {err}
        </p>
      )}
    </div>
  );
}
export function Schedule({ schedule: s, staff }) {
  return (
    <div className="schedule">
      <p className="date-label">{day(s.date)}</p>
      <ol>
        <li>
          <span>
            {s.makeupStart}–{s.shootStart}
          </span>
          <div>
            <strong>Trang điểm</strong>
            {staff && <p>Cùng {staff.makeupArtist}</p>}
          </div>
        </li>
        <li>
          <span>
            {s.shootStart}–{s.shootEnd}
          </span>
          <div>
            <strong>Chụp ảnh</strong>
            {staff && (
              <p>
                {staff.photographer} · {staff.room}
              </p>
            )}
          </div>
        </li>
      </ol>
    </div>
  );
}
export function BookingCard({ booking: b, to }) {
  return (
    <article className="card booking-card">
      <div className="spread">
        <span className="eyebrow">
          {b.id} · {b.customerName}
        </span>
        <Badge>{b.status}</Badge>
      </div>
      <h2>{b.packageName}</h2>
      <p>
        {day(b.schedule.date)} · {b.schedule.shootStart}–{b.schedule.shootEnd}
      </p>
      <div className="spread">
        <strong>{money(b.price)}</strong>
        <Link className="button secondary" to={to}>
          Xem chi tiết
        </Link>
      </div>
      <p className="hint">
        Cọc: {b.depositPaid ? 'Đã thanh toán' : 'Chưa thanh toán'} · Còn lại:{' '}
        {b.balancePaid ? 'Đã thanh toán' : 'Chưa thanh toán'}
      </p>
    </article>
  );
}
