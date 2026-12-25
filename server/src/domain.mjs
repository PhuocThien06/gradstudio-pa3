import jwt from 'jsonwebtoken';
import { hashPassword, verifyPassword } from './passwords.mjs';
import { gatewayRef, paymentUrl, verifyReturn } from './gateway.mjs';
import { decodePreview, storePreview, openPreview } from './previews.mjs';

export function createDomain(state, config) {
  let conversationCounter = Math.max(
    1,
    ...state.conversations.map((x) => Number(x.id.match(/^c-(\d+)$/)?.[1] || 0)),
  );
  let proposalCounter = Math.max(
    0,
    ...state.conversations.flatMap((c) =>
      c.proposals.map((x) => Number(x.id.match(/^p-(\d+)$/)?.[1] || 0)),
    ),
  );
  let messageCounter = Math.max(
    1,
    ...state.conversations.flatMap((c) =>
      c.messages.map((x) => Number(x.id.match(/^m-(\d+)$/)?.[1] || 0)),
    ),
  );
  let paymentCounter = Math.max(
    0,
    ...state.payments.map((x) => Number(x.id.match(/^pay-(\d+)$/)?.[1] || 0)),
  );
  let bookingCounter = Math.max(
    1023,
    ...state.bookings.map((x) => Number(x.id.match(/^GS-(\d+)$/)?.[1] || 0)),
  );
  const safeUser = ({ passwordHash, ...u }) => u;
  const error = (status, code, message, fields = {}) =>
    Object.assign(new Error(message), { status, code, fields });
  const invalid = (fields) => {
    if (Object.keys(fields).length)
      throw error(400, 'VALIDATION_ERROR', 'Dữ liệu chưa hợp lệ.', fields);
  };
  const check = (condition, message = 'Thao tác chưa được phép ở trạng thái hiện tại.') => {
    if (!condition) throw error(409, 'CONFLICT', message);
  };
  const find = (list, id) => {
    const item = list.find((x) => x.id === id);
    if (!item) throw error(404, 'NOT_FOUND', 'Không tìm thấy dữ liệu.');
    return item;
  };
  const allow = (u, ...roles) => {
    if (!roles.includes(u?.role))
      throw error(403, 'FORBIDDEN', 'Bạn không có quyền thực hiện thao tác này.');
  };
  const own = (u, id) => {
    if (u.id !== id) throw error(403, 'FORBIDDEN', 'Bạn không có quyền thực hiện thao tác này.');
  };
  const dateOK = (s) =>
    typeof s === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(s) &&
    !Number.isNaN(Date.parse(s)) &&
    new Date(s).toISOString().slice(0, 10) === s;
  const timeOK = (s) => typeof s === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(s);
  const mins = (s) => Number(s.split(':')[0]) * 60 + Number(s.split(':')[1]);
  const clock = (n) =>
    `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;
  const textOK = (s, min, max) =>
    typeof s === 'string' && s.trim().length >= min && s.trim().length <= max;
  const emailOK = (s) =>
    typeof s === 'string' && s.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
  const listEmpty = (x) =>
    Array.isArray(x)
      ? []
      : x && typeof x === 'object'
        ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, listEmpty(v)]))
        : x;
  function getConversation(u, id) {
    allow(u, 'customer', 'admin');
    const c = find(state.conversations, id);
    if (u.role === 'customer') own(u, c.customerId);
    return c;
  }
  function getBooking(u, id) {
    allow(u, 'customer', 'admin', 'staff');
    const b = find(state.bookings, id);
    if (u.role === 'customer') own(u, b.customerId);
    if (u.role === 'staff' && !state.jobs.some((j) => j.bookingId === id && j.staffId === u.id))
      throw error(403, 'FORBIDDEN', 'Bạn không có quyền thực hiện thao tác này.');
    return b;
  }
  function scheduleBody(body) {
    const s = {};
    for (const k of [
      'date',
      'makeupStart',
      'shootStart',
      'shootEnd',
      'makeupArtistId',
      'photographerId',
      'roomId',
    ])
      s[k] = body[k];
    let f = {};
    if (!dateOK(s.date)) f.date = 'Chọn ngày hợp lệ.';
    for (const k of ['makeupStart', 'shootStart', 'shootEnd'])
      if (!timeOK(s[k])) f[k] = 'Chọn giờ hợp lệ (HH:mm).';
    if (!state.resources.staff.some((x) => x.id === s.makeupArtistId && x.specialty === 'makeup'))
      f.makeupArtistId = 'Chọn nhân viên trang điểm.';
    if (
      !state.resources.staff.some(
        (x) => x.id === s.photographerId && x.specialty === 'photographer',
      )
    )
      f.photographerId = 'Chọn nhiếp ảnh gia.';
    if (!state.resources.rooms.some((x) => x.id === s.roomId)) f.roomId = 'Chọn phòng hợp lệ.';
    if (timeOK(s.makeupStart) && timeOK(s.shootStart) && timeOK(s.shootEnd)) {
      if (mins(s.shootStart) - mins(s.makeupStart) !== 60)
        f.shootStart = 'Bắt đầu chụp sau trang điểm đúng 1 giờ.';
      if (mins(s.shootEnd) - mins(s.shootStart) !== 120)
        f.shootEnd = 'Gói chụp kéo dài đúng 2 giờ.';
      if (s.makeupStart < state.settings.openingTime || s.shootEnd > state.settings.closingTime)
        f.makeupStart = `Giờ làm việc ${state.settings.openingTime}–${state.settings.closingTime}.`;
    }
    invalid(f);
    if (body.ignoreBookingId !== undefined) {
      invalid(
        textOK(body.ignoreBookingId, 1, 80)
          ? {}
          : {
              ignoreBookingId: 'Chọn ID booking hợp lệ.',
            },
      );
      find(state.bookings, body.ignoreBookingId);
    }
    return s;
  }
  const overlap = (a, b, c, d) => a < d && c < b;
  function clashes(s, ignore) {
    const reasons = [];
    for (const b of state.busy)
      if (
        b.date === s.date &&
        ((b.staffId === s.makeupArtistId && overlap(s.makeupStart, s.shootStart, b.start, b.end)) ||
          (b.staffId === s.photographerId && overlap(s.shootStart, s.shootEnd, b.start, b.end)))
      )
        reasons.push(b.reason);
    for (const b of state.bookings) {
      if (b.id === ignore || b.schedule.date !== s.date || b.status !== 'Đã đặt lịch') continue;
      const q = b.schedule;
      if (
        q.makeupArtistId === s.makeupArtistId &&
        overlap(s.makeupStart, s.shootStart, q.makeupStart, q.shootStart)
      )
        reasons.push(
          `${b.staff.makeupArtist} đã có lịch ${q.makeupStart}–${q.shootStart} (${b.id}).`,
        );
      if (
        q.photographerId === s.photographerId &&
        overlap(s.shootStart, s.shootEnd, q.shootStart, q.shootEnd)
      )
        reasons.push(`${b.staff.photographer} đã có lịch ${q.shootStart}–${q.shootEnd} (${b.id}).`);
      if (q.roomId === s.roomId && overlap(s.shootStart, s.shootEnd, q.shootStart, q.shootEnd))
        reasons.push(`${b.staff.room} đã có lịch ${q.shootStart}–${q.shootEnd} (${b.id}).`);
    }
    return reasons;
  }
  function availability(s, ignore) {
    const reasons = clashes(s, ignore);
    let suggestion = null;
    if (reasons.length) {
      const preferred = {
        ...s,
        makeupStart: '13:00',
        shootStart: '14:00',
        shootEnd: '16:00',
      };
      if (
        preferred.makeupStart >= state.settings.openingTime &&
        preferred.shootEnd <= state.settings.closingTime &&
        !clashes(preferred, ignore).length
      )
        suggestion = preferred;
      else
        for (
          let n = mins(state.settings.openingTime);
          n + 180 <= mins(state.settings.closingTime);
          n += 30
        ) {
          const q = {
            ...s,
            makeupStart: clock(n),
            shootStart: clock(n + 60),
            shootEnd: clock(n + 180),
          };
          if (!clashes(q, ignore).length) {
            suggestion = q;
            break;
          }
        }
    }
    return { available: reasons.length === 0, reasons, suggestion };
  }
  function addMessage(c, u, text) {
    c.messages.push({
      id: 'm-' + ++messageCounter,
      senderId: u.id,
      senderName: u.name,
      text,
      sentAt: new Date().toISOString(),
    });
  }
  function remind(b) {
    const sendAt = new Date(
      new Date(`${b.schedule.date}T${b.schedule.makeupStart}:00+07:00`).getTime() -
        state.settings.reminderHours * 3600000,
    ).toISOString();
    const r = {
      id: 'reminder-' + b.id,
      bookingId: b.id,
      sendAt,
      channels: ['email', 'account'],
      emailStatus: 'Chưa gửi',
      text: `${b.customerName} vui lòng đến lúc ${b.schedule.makeupStart} ngày ${b.schedule.date} để trang điểm; chụp ${b.schedule.shootStart}–${b.schedule.shootEnd} tại ${b.staff.room}.`,
    };
    state.reminders = state.reminders.filter((x) => x.bookingId !== b.id);
    state.reminders.push(r);
  }
  function assign(b) {
    for (const [staffId, role] of [
      [b.schedule.makeupArtistId, 'Trang điểm'],
      [b.schedule.photographerId, 'Chụp ảnh và chỉnh sửa'],
    ]) {
      const old = state.jobs.find((j) => j.bookingId === b.id && j.staffId === staffId);
      state.jobs = state.jobs.filter((j) => !(j.bookingId === b.id && j.staffId === staffId));
      state.jobs.push({
        id: `job-${b.id}-${staffId}`,
        bookingId: b.id,
        staffId,
        role,
        status: old?.status || 'Chưa bắt đầu',
        customerName: b.customerName,
        schedule: { ...b.schedule },
        room: b.staff.room,
      });
    }
  }
  function confirmPayment(p, b, returnQuery) {
    const outcome = verifyReturn(returnQuery, p, config);
    check(p.status === 'pending' || p.status === outcome, 'Phiên thanh toán đã có kết quả khác.');
    if (p.status === 'pending') {
      check(
        b.status === 'Chờ cọc 30%' || b.status === 'Đã đặt lịch',
        'Booking đã hủy hoặc hoàn thành.',
      );
      if (outcome === 'success') {
        if (p.kind === 'deposit') {
          check(!b.depositPaid, 'Cọc đã trả ở phiên khác.');
          const s = scheduleBody(b.schedule);
          const taken = clashes(s, b.id);
          check(
            !taken.length,
            `Tài nguyên vừa bị chiếm: ${taken.join(' ')} Vui lòng liên hệ studio đổi lịch.`,
          );
          b.depositPaid = true;
          b.status = 'Đã đặt lịch';
          assign(b);
          remind(b);
        } else {
          check(
            b.depositPaid && b.shootDone && b.selectedPhotoIds.length > 0 && !b.balancePaid,
            'Booking chưa đủ điều kiện trả phần còn lại.',
          );
          b.balancePaid = true;
        }
      }
      p.status = outcome;
    }
    return {
      payment: p,
      booking: b,
      message:
        p.status === 'success'
          ? 'Thanh toán thành công.'
          : 'Thanh toán thất bại. Bạn chưa bị ghi nhận khoản thanh toán; có thể thử lại.',
    };
  }

  function ipn(returnQuery) {
    if (typeof returnQuery !== 'string' || returnQuery.length > 8192)
      return [200, { RspCode: '97', Message: 'Invalid checksum' }];
    const params = new URLSearchParams(returnQuery);
    const p = state.payments.find((payment) => gatewayRef(payment) === params.get('vnp_TxnRef'));
    if (!p) return [200, { RspCode: '01', Message: 'Order not found' }];
    const b = state.bookings.find((booking) => booking.id === p.bookingId);
    if (!b) return [200, { RspCode: '01', Message: 'Order not found' }];
    const previous = p.status;
    confirmPayment(p, b, returnQuery);
    return previous === 'pending'
      ? [200, { RspCode: '00', Message: 'Confirm success' }]
      : [200, { RspCode: '02', Message: 'Order already confirmed' }];
  }

  async function route(req) {
    const path = new URL(req.url, 'http://localhost').pathname;
    const method = req.method;
    const parts = path.split('/').filter(Boolean);
    const body = req.body ?? {};
    if (method === 'POST' && path === '/api/auth/login') {
      const f = {};
      if (!emailOK(body.email)) f.email = 'Email không hợp lệ.';
      if (!textOK(body.password, 6, 100)) f.password = 'Mật khẩu cần 6–100 ký tự.';
      invalid(f);
      const u = state.users.find((x) => x.email === body.email.toLowerCase().trim());
      if (!u || !(await verifyPassword(body.password, u.passwordHash)))
        throw error(401, 'UNAUTHORIZED', 'Email hoặc mật khẩu không đúng.');
      return [
        200,
        {
          token: jwt.sign({ sub: u.id, role: u.role }, config.jwtSecret, {
            algorithm: 'HS256',
            expiresIn: '12h',
          }),
          user: safeUser(u),
        },
      ];
    }
    if (method === 'GET' && path === '/api/catalogue') return [200, state.catalogue];
    const token = req.headers.authorization?.match(/^Bearer (.+)$/)?.[1];
    let u;
    try {
      const claims = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
      u = state.users.find((x) => x.id === claims.sub && x.role === claims.role);
    } catch {}
    if (!u) throw error(401, 'UNAUTHORIZED', 'Vui lòng đăng nhập.');
    if (parts.some((part) => part.length > 80)) invalid({ id: 'ID tối đa 80 ký tự.' });
    if (parts[1] === 'previews' && parts.length === 3 && method === 'GET') {
      const b = state.bookings.find((booking) =>
        booking.photos.some((photo) => photo.id === parts[2]),
      );
      if (!b) throw error(404, 'NOT_FOUND', 'Không tìm thấy dữ liệu.');
      getBooking(u, b.id);
      const file = await openPreview(config.uploadDir, parts[2]);
      if (!file) throw error(404, 'NOT_FOUND', 'Không tìm thấy dữ liệu.');
      return [200, ...file];
    }
    if (path === '/api/conversations') {
      allow(u, 'customer', 'admin');
      if (method === 'GET')
        return [
          200,
          {
            conversations: state.conversations.filter(
              (c) => u.role === 'admin' || c.customerId === u.id,
            ),
          },
        ];
      if (method === 'POST') {
        allow(u, 'customer');
        const f = {};
        if (!textOK(body.message, 1, 2000)) f.message = 'Nhập từ 1 đến 2000 ký tự.';
        if (!state.catalogue.shootTypes.includes(body.shootType)) f.shootType = 'Chọn loại chụp.';
        if (!dateOK(body.preferredDate)) f.preferredDate = 'Chọn ngày hợp lệ.';
        if (!timeOK(body.preferredTime)) f.preferredTime = 'Chọn giờ hợp lệ.';
        if (
          !Array.isArray(body.extras) ||
          new Set(body.extras).size !== body.extras.length ||
          body.extras.some((id) => !state.catalogue.extras.some((e) => e.id === id))
        )
          f.extras = 'Chọn dịch vụ bổ sung hợp lệ.';
        invalid(f);
        const c = {
          id: 'c-' + ++conversationCounter,
          customerId: u.id,
          customerName: u.name,
          status: 'Chưa trả lời',
          request: {
            shootType: body.shootType,
            preferredDate: body.preferredDate,
            preferredTime: body.preferredTime,
            extras: body.extras,
          },
          messages: [],
          proposals: [],
          bookingId: null,
        };
        addMessage(c, u, body.message.trim());
        state.conversations.push(c);
        return [201, { conversation: c }];
      }
    }
    if (parts[1] === 'conversations' && parts[2]) {
      const c = getConversation(u, parts[2]);
      if (parts.length === 3 && method === 'GET') return [200, { conversation: c }];
      if (parts[3] === 'messages' && method === 'POST') {
        invalid(textOK(body.text, 1, 2000) ? {} : { text: 'Nhập từ 1 đến 2000 ký tự.' });
        addMessage(c, u, body.text.trim());
        if (u.role === 'admin' && c.status === 'Chưa trả lời') c.status = 'Đang tư vấn';
        return [200, { conversation: c }];
      }
      if (parts[3] === 'proposals') {
        if (parts.length === 4 && method === 'POST') {
          allow(u, 'admin');
          check(!c.bookingId, 'Hội thoại đã có booking.');
          const s = scheduleBody(body);
          check(!clashes(s).length, clashes(s).join(' '));
          c.proposals.push({
            id: 'p-' + ++proposalCounter,
            schedule: s,
            decision: 'pending',
          });
          c.status = 'Đang tư vấn';
          addMessage(
            c,
            u,
            `Đề xuất: trang điểm ${s.makeupStart}–${s.shootStart}, chụp ${s.shootStart}–${s.shootEnd} ngày ${s.date}. Lịch chỉ được giữ sau khi cọc thành công.`,
          );
          return [201, { conversation: c }];
        }
        if (parts.length === 5 && method === 'PATCH') {
          allow(u, 'customer');
          const p = find(c.proposals, parts[4]);
          invalid(
            ['accepted', 'declined'].includes(body.decision)
              ? {}
              : { decision: 'Chọn đồng ý hoặc từ chối.' },
          );
          check(
            p === c.proposals.at(-1) && p.decision === 'pending',
            'Đề xuất này đã được xử lý hoặc thay thế.',
          );
          p.decision = body.decision;
          c.status = body.decision === 'accepted' ? 'Đã chốt lịch' : 'Đang tư vấn';
          addMessage(
            c,
            u,
            body.decision === 'accepted'
              ? 'Tôi đồng ý với lịch đề xuất.'
              : 'Tôi chưa đồng ý, vui lòng tư vấn lịch khác.',
          );
          return [200, { conversation: c }];
        }
      }
    }
    if (path === '/api/resources' && method === 'GET') {
      allow(u, 'admin');
      return [
        200,
        {
          ...state.resources,
          hours: {
            openingTime: state.settings.openingTime,
            closingTime: state.settings.closingTime,
          },
        },
      ];
    }
    if (path === '/api/availability/check' && method === 'POST') {
      allow(u, 'admin');
      const s = scheduleBody(body);
      return [200, { availability: availability(s, body.ignoreBookingId) }];
    }
    if (path === '/api/bookings') {
      if (method === 'GET') {
        allow(u, 'customer', 'admin', 'staff');
        return [
          200,
          {
            bookings: state.bookings.filter(
              (b) =>
                u.role === 'admin' ||
                (u.role === 'customer' && b.customerId === u.id) ||
                (u.role === 'staff' &&
                  state.jobs.some((j) => j.bookingId === b.id && j.staffId === u.id)),
            ),
          },
        ];
      }
      if (method === 'POST') {
        allow(u, 'admin');
        invalid({
          ...(!textOK(body.conversationId, 1, 80) ? { conversationId: 'Chọn hội thoại.' } : {}),
          ...(!textOK(body.packageId, 1, 80) ? { packageId: 'Chọn gói.' } : {}),
        });
        const c = find(state.conversations, body.conversationId);
        const pack = find(state.catalogue.packages, body.packageId);
        const p = c.proposals.at(-1);
        check(!c.bookingId, 'Đã tạo booking cho hội thoại này.');
        check(p?.decision === 'accepted', 'Khách hàng chưa đồng ý lịch trong hội thoại.');
        const s = scheduleBody(p.schedule);
        check(!clashes(s).length, clashes(s).join(' '));
        const b = {
          id: 'GS-' + ++bookingCounter,
          customerId: c.customerId,
          customerName: c.customerName,
          conversationId: c.id,
          packageId: pack.id,
          packageName: pack.name,
          price: pack.price,
          deposit: Math.round(pack.price * 0.3),
          remainder: Math.round(pack.price * 0.7),
          photoLimit: pack.photoLimit,
          schedule: s,
          staff: {
            makeupArtist: find(state.users, s.makeupArtistId).name,
            photographer: find(state.users, s.photographerId).name,
            room: find(state.resources.rooms, s.roomId).name,
          },
          status: 'Chờ cọc 30%',
          depositPaid: false,
          balancePaid: false,
          shootDone: false,
          photos: [],
          selectedPhotoIds: [],
          finalUrl: null,
        };
        state.bookings.push(b);
        c.bookingId = b.id;
        return [201, { booking: b }];
      }
    }
    if (parts[1] === 'bookings' && parts[2]) {
      const b = getBooking(u, parts[2]);
      if (parts.length === 3) {
        if (method === 'GET') return [200, { booking: b }];
        if (method === 'PATCH') {
          allow(u, 'admin');
          invalid(
            ['cancel', 'reschedule'].includes(body.action)
              ? {}
              : { action: 'Chọn đổi lịch hoặc hủy.' },
          );
          check(!['Hoàn thành', 'Đã hủy'].includes(b.status));
          if (body.action === 'cancel') {
            b.status = 'Đã hủy';
            state.jobs = state.jobs.filter((j) => j.bookingId !== b.id);
            state.reminders = state.reminders.filter((r) => r.bookingId !== b.id);
          } else {
            const s = scheduleBody({ ...body, ignoreBookingId: b.id });
            check(!clashes(s, b.id).length, clashes(s, b.id).join(' '));
            b.schedule = s;
            b.staff = {
              makeupArtist: find(state.users, s.makeupArtistId).name,
              photographer: find(state.users, s.photographerId).name,
              room: find(state.resources.rooms, s.roomId).name,
            };
            if (b.depositPaid) {
              state.jobs = state.jobs.filter((j) => j.bookingId !== b.id);
              assign(b);
              remind(b);
            }
          }
          return [200, { booking: b }];
        }
      }
      if (parts[3] === 'payments' && method === 'POST') {
        allow(u, 'customer');
        invalid({
          ...(['deposit', 'balance'].includes(body.kind) ? {} : { kind: 'Chọn khoản thanh toán.' }),
          ...(body.retry === undefined || typeof body.retry === 'boolean'
            ? {}
            : { retry: 'Chọn có hoặc không thử lại giao dịch.' }),
        });
        check(!['Đã hủy', 'Hoàn thành'].includes(b.status));
        check(
          body.kind === 'deposit'
            ? !b.depositPaid
            : b.depositPaid && !b.balancePaid && b.shootDone && b.selectedPhotoIds.length > 0,
          body.kind === 'deposit'
            ? 'Khoản cọc đã được thanh toán.'
            : 'Cần hoàn thành buổi chụp, chọn ảnh và chưa trả phần còn lại.',
        );
        const existing = state.payments.find(
          (p) => p.bookingId === b.id && p.kind === body.kind && p.status === 'pending',
        );
        if (existing && !body.retry) return [201, { payment: existing }];
        if (existing) existing.status = 'failed';
        const id = 'pay-' + ++paymentCounter;
        const p = {
          id,
          bookingId: b.id,
          kind: body.kind,
          amount: body.kind === 'deposit' ? b.deposit : b.remainder,
          status: 'pending',
          redirectUrl: '',
          returnUrl: '',
        };
        Object.assign(p, paymentUrl(p, config));
        state.payments.push(p);
        return [201, { payment: p }];
      }
      if (parts[3] === 'previews' && method === 'POST') {
        allow(u, 'staff');
        check(b.depositPaid && b.status === 'Đã đặt lịch');
        const bytes = decodePreview(body);
        const id = `photo-${b.id}-${b.photos.length + 1}`;
        await storePreview(config.uploadDir, id, body.type, bytes);
        b.photos.push({
          id,
          name: body.name.trim(),
          url: `/api/previews/${id}`,
        });
        return [201, { booking: b }];
      }
      if (parts[3] === 'selection' && method === 'PUT') {
        allow(u, 'customer');
        check(
          b.depositPaid && b.shootDone && !b.balancePaid && b.status === 'Đã đặt lịch',
          'Chỉ được đổi ảnh trước khi thanh toán 70%. Đơn đã thanh toán giữ nguyên ảnh đã chọn.',
        );
        invalid(
          Array.isArray(body.photoIds) &&
            body.photoIds.length >= 1 &&
            body.photoIds.length <= b.photoLimit &&
            new Set(body.photoIds).size === body.photoIds.length &&
            body.photoIds.every((id) => b.photos.some((p) => p.id === id))
            ? {}
            : {
                photoIds: `Chọn từ 1 đến ${b.photoLimit} ảnh hợp lệ, không trùng.`,
              },
        );
        b.selectedPhotoIds = body.photoIds;
        return [200, { booking: b }];
      }
      if (parts[3] === 'delivery' && method === 'PUT') {
        allow(u, 'admin');
        let url;
        try {
          url = new URL(body.url);
        } catch {}
        invalid(
          typeof body.url === 'string' && body.url.length <= 2048 && url?.protocol === 'https:'
            ? {}
            : { url: 'Nhập link HTTPS hợp lệ (tối đa 2048 ký tự).' },
        );
        check(
          b.depositPaid &&
            b.balancePaid &&
            b.shootDone &&
            b.selectedPhotoIds.length > 0 &&
            b.status === 'Đã đặt lịch',
          'Cần chụp xong, chọn ảnh và thanh toán đủ.',
        );
        b.finalUrl = body.url;
        return [200, { booking: b }];
      }
      if (parts[3] === 'receive' && method === 'POST') {
        allow(u, 'customer');
        check(
          b.finalUrl && b.balancePaid && b.depositPaid && b.shootDone && b.status === 'Đã đặt lịch',
          'Ảnh hoặc thanh toán chưa hoàn tất.',
        );
        b.status = 'Hoàn thành';
        if (b.conversationId) find(state.conversations, b.conversationId).status = 'Hoàn thành';
        return [200, { booking: b }];
      }
    }
    if (parts[1] === 'payments' && parts[2]) {
      allow(u, 'customer');
      const p = find(state.payments, parts[2]);
      const b = getBooking(u, p.bookingId);
      if (parts.length === 3 && method === 'GET') return [200, { payment: p }];
      if (parts[3] === 'result' && method === 'POST') {
        return [200, confirmPayment(p, b, body.returnQuery)];
      }
    }
    if (path === '/api/reminders' && method === 'GET') {
      allow(u, 'customer');
      return [
        200,
        {
          reminders: state.reminders.filter((r) =>
            state.bookings.some((b) => b.id === r.bookingId && b.customerId === u.id),
          ),
        },
      ];
    }
    if (path === '/api/jobs' && method === 'GET') {
      allow(u, 'staff');
      return [200, { jobs: state.jobs.filter((j) => j.staffId === u.id) }];
    }
    if (parts[1] === 'jobs' && parts[2] && method === 'PATCH') {
      allow(u, 'staff');
      const j = find(state.jobs, parts[2]);
      own(u, j.staffId);
      invalid(
        ['Chưa bắt đầu', 'Đang thực hiện', 'Hoàn thành'].includes(body.status)
          ? {}
          : { status: 'Chọn trạng thái công việc hợp lệ.' },
      );
      const b = find(state.bookings, j.bookingId);
      check(b.status === 'Đã đặt lịch');
      if (j.staffId === b.schedule.photographerId)
        check(
          !b.balancePaid || body.status === 'Hoàn thành',
          'Buổi chụp đã được thanh toán đủ; không thể chuyển công việc về chưa hoàn thành.',
        );
      j.status = body.status;
      if (j.staffId === b.schedule.photographerId) b.shootDone = j.status === 'Hoàn thành';
      return [200, { job: j }];
    }
    if (path === '/api/admins') {
      allow(u, 'superadmin');
      if (method === 'GET')
        return [200, { admins: state.users.filter((x) => x.role === 'admin').map(safeUser) }];
      if (method === 'POST') {
        const f = {};
        if (!textOK(body.name, 2, 80)) f.name = 'Tên cần 2–80 ký tự.';
        if (!emailOK(body.email)) f.email = 'Email không hợp lệ.';
        if (!textOK(body.password, 8, 100)) f.password = 'Mật khẩu cần 8–100 ký tự.';
        invalid(f);
        check(
          !state.users.some((x) => x.email === body.email.toLowerCase().trim()),
          'Email đã được sử dụng.',
        );
        const admin = {
          id: 'u-admin-' + state.users.length,
          name: body.name.trim(),
          role: 'admin',
          email: body.email.toLowerCase().trim(),
          passwordHash: await hashPassword(body.password),
        };
        state.users.push(admin);
        return [201, { admin: safeUser(admin) }];
      }
    }
    if (path === '/api/settings') {
      allow(u, 'superadmin');
      if (method === 'GET') return [200, { settings: state.settings }];
      if (method === 'PUT') {
        const f = {};
        if (!timeOK(body.openingTime)) f.openingTime = 'Chọn giờ hợp lệ.';
        if (!timeOK(body.closingTime) || body.closingTime <= body.openingTime)
          f.closingTime = 'Giờ đóng cửa phải sau giờ mở cửa.';
        if (
          !Number.isInteger(body.reminderHours) ||
          body.reminderHours < 1 ||
          body.reminderHours > 168
        )
          f.reminderHours = 'Nhập số giờ nguyên từ 1 đến 168.';
        invalid(f);
        check(
          !state.bookings.some(
            (b) =>
              b.status === 'Đã đặt lịch' &&
              (b.schedule.makeupStart < body.openingTime || b.schedule.shootEnd > body.closingTime),
          ),
          'Giờ mới nằm ngoài lịch đã đặt.',
        );
        state.settings = {
          openingTime: body.openingTime,
          closingTime: body.closingTime,
          reminderHours: body.reminderHours,
        };
        for (const b of state.bookings.filter((x) => x.status === 'Đã đặt lịch')) remind(b);
        return [200, { settings: state.settings }];
      }
    }
    throw error(404, 'NOT_FOUND', 'Không tìm thấy dữ liệu.');
  }

  return { route, ipn };
}
