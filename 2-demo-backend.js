/* خدمتك — demo backend.
   The demo build has no server: every kx_ call the app makes is answered here,
   with sample data kept in this browser's localStorage. Nothing here touches a
   real project, and nothing in it is a credential for one. Delete this file and
   fill KX_CONFIG to run against the real Supabase project instead. */
(function () {
  'use strict';
  var DB_KEY = 'kx_demo_db_v2';
  var TOKEN_KEY = 'kx_demo_token';

  function uid(p) { return p + '-' + Math.random().toString(36).slice(2, 10); }
  function nowISO() { return new Date().toISOString(); }
  function dayISO(offset) {
    var d = new Date(); d.setDate(d.getDate() + offset);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function fail(msg, code) { var e = new Error(msg); e.code = code || 'ERROR'; throw e; }

  /* ---------------------------------------------------------------- seed -- */
  function seed() {
    var t = nowISO();
    var cust = { id: 'u-cust', name: 'عميل تجريبي', role: 'customer', phone: '01000000101',
                 password: 'demo', active: true, address: 'شارع الجمهورية، المنصورة', specialty: null, created_at: t };
    var cust2 = { id: 'u-cust2', name: 'منى حسن', role: 'customer', phone: '01000000102',
                  password: 'demo', active: true, address: 'شارع الجيش، المنصورة', specialty: null, created_at: t };
    var tech = { id: 'u-tech', name: 'فني تجريبي', role: 'technician', phone: '01000000103',
                 password: 'demo', active: true, address: null, specialty: 'تكييفات وثلاجات', created_at: t };
    var tech2 = { id: 'u-tech2', name: 'محمود عبد الله', role: 'technician', phone: '01000000104',
                  password: 'demo', active: true, address: null, specialty: 'غسالات وسخانات', created_at: t };
    var admin = { id: 'u-admin', name: 'مدير تجريبي', role: 'admin', phone: '01000000105',
                  password: 'demo', active: true, address: null, specialty: null, created_at: t };

    var types = [
      { id: 's-washer', name: 'غسالة', device_key: 'washer', inspection_fee: 150, active: true,
        faults: ['لا تدور', 'تسريب مياه', 'صوت عالي', 'لا تعصر'] },
      { id: 's-fridge', name: 'ثلاجة', device_key: 'fridge', inspection_fee: 180, active: true,
        faults: ['لا تبرد', 'تجميد زيادة', 'تسريب', 'صوت الكمبروسر'] },
      { id: 's-ac', name: 'تكييف', device_key: 'ac', inspection_fee: 200, active: true,
        faults: ['لا يبرد', 'تسريب مياه', 'ريموت لا يعمل', 'صوت عالي'] },
      { id: 's-heater', name: 'سخان', device_key: 'heater', inspection_fee: 120, active: true,
        faults: ['لا يسخن', 'تسريب', 'يفصل بسرعة'] }
    ];

    function order(o) {
      return Object.assign({ photo: null, address_notes: null, cancel_reason: null, repair_notes: null,
        quote_status: null, quote_rejection_reason: null, arrival_at: null, area: 'المنصورة' }, o);
    }

    var o1 = order({ id: 'o-1', code: 'KX-1041', customer_id: 'u-cust', technician_id: 'u-tech',
      service_type_id: 's-ac', device_name: 'تكييف', fault: 'لا يبرد', address: 'شارع الجمهورية، عمارة 12، الدور 3',
      description: 'التكييف شغال بس مش بيبرد خالص من امبارح، وصوته بقى عالي.', slot_date: dayISO(1),
      slot_start: '11:00', slot_end: '13:00', status: 'awaiting_approval', quote_status: 'pending', inspection_fee: 200, repair_cost: 450,
      repair_notes: 'شحن فريون وتغيير كابستور', created_at: dayISO(-1) + 'T10:12:00', updated_at: t });
    var o2 = order({ id: 'o-2', code: 'KX-1042', customer_id: 'u-cust', technician_id: 'u-tech',
      service_type_id: 's-washer', device_name: 'غسالة', fault: 'تسريب مياه', address: 'شارع الجمهورية، عمارة 12، الدور 3',
      description: 'الغسالة بتسرب مياه من تحت وبتوقف في نص البرنامج.', slot_date: dayISO(0),
      slot_start: '17:00', slot_end: '19:00', status: 'assigned', inspection_fee: 150, repair_cost: null,
      created_at: dayISO(-1) + 'T19:40:00', updated_at: t });
    var o3 = order({ id: 'o-3', code: 'KX-1039', customer_id: 'u-cust', technician_id: 'u-tech2',
      service_type_id: 's-fridge', device_name: 'ثلاجة', fault: 'لا تبرد', address: 'شارع الجمهورية، عمارة 12، الدور 3',
      description: 'الثلاجة بقت دافية والفريزر بيسيح.', slot_date: dayISO(-3), slot_start: '09:00',
      slot_end: '11:00', status: 'completed', inspection_fee: 180, repair_cost: 320, quote_status: 'approved',
      repair_notes: 'تغيير ترموستات', created_at: dayISO(-5) + 'T08:05:00', updated_at: dayISO(-3) + 'T12:30:00' });
    var o4 = order({ id: 'o-4', code: 'KX-1043', customer_id: 'u-cust2', technician_id: null,
      service_type_id: 's-heater', device_name: 'سخان', fault: 'لا يسخن', address: 'شارع الجيش، عمارة 4، الدور 1',
      description: 'السخان بيولع بس المية بتفضل باردة.', slot_date: dayISO(1), slot_start: '13:00',
      slot_end: '15:00', status: 'new', inspection_fee: 120, repair_cost: null,
      created_at: dayISO(0) + 'T09:20:00', updated_at: t });

    var o5 = order({ id: 'o-5', code: 'KX-1040', customer_id: 'u-cust2', technician_id: 'u-tech2',
      service_type_id: 's-washer', device_name: 'غسالة', fault: 'لا تعصر', address: 'شارع الجيش، عمارة 9، الدور 2',
      description: 'الغسالة بتغسل عادي بس مش بتعصر خالص.', slot_date: dayISO(-1), slot_start: '09:00',
      slot_end: '11:00', status: 'accepted', inspection_fee: 150, repair_cost: null,
      created_at: dayISO(-2) + 'T16:10:00', updated_at: dayISO(-1) + 'T08:30:00' });
    var orders = [o1, o2, o3, o4, o5];

    var pays = [
      { id: 'p-1', order_id: 'o-1', kind: 'inspection', amount: 200, method: 'instapay', status: 'paid',
        reference: 'IP-8841203', payer_note: null, rejection_reason: null, created_at: dayISO(-1) + 'T10:15:00', sent_at: dayISO(-1) + 'T10:16:00' },
      { id: 'p-2', order_id: 'o-2', kind: 'inspection', amount: 150, method: 'vodafone', status: 'paid',
        reference: 'VF-5512094', payer_note: null, rejection_reason: null, created_at: dayISO(-1) + 'T19:44:00', sent_at: dayISO(-1) + 'T19:45:00' },
      { id: 'p-3', order_id: 'o-3', kind: 'inspection', amount: 180, method: 'instapay', status: 'paid',
        reference: 'IP-7712009', payer_note: null, rejection_reason: null, created_at: dayISO(-5) + 'T08:10:00', sent_at: dayISO(-5) + 'T08:11:00' },
      { id: 'p-4', order_id: 'o-3', kind: 'repair', amount: 320, method: 'instapay', status: 'paid',
        reference: 'IP-7712440', payer_note: null, rejection_reason: null, created_at: dayISO(-3) + 'T11:05:00', sent_at: dayISO(-3) + 'T11:06:00' },
      { id: 'p-5', order_id: 'o-4', kind: 'inspection', amount: 120, method: 'vodafone', status: 'awaiting_verification',
        reference: 'VF-9910221', payer_note: 'حوّلت من رقم 01000000102 الساعة 9:30', rejection_reason: null,
        created_at: dayISO(0) + 'T09:25:00', sent_at: dayISO(0) + 'T09:31:00' }
    ];

    function ev(order_id, type, at, actor_id, actor_name, note) {
      return { id: uid('e'), order_id: order_id, type: type, at: at, actor_id: actor_id, actor_name: actor_name, note: note || null };
    }
    var events = [
      ev('o-1', 'created', dayISO(-1) + 'T10:12:00', 'u-cust', 'عميل تجريبي'),
      ev('o-1', 'payment', dayISO(-1) + 'T10:20:00', 'u-admin', 'مدير تجريبي', 'تأكيد رسوم الكشف 200 ج.م'),
      ev('o-1', 'assigned', dayISO(-1) + 'T11:00:00', 'u-admin', 'مدير تجريبي', 'إسناد للفني فني تجريبي'),
      ev('o-1', 'accepted', dayISO(-1) + 'T11:04:00', 'u-tech', 'فني تجريبي'),
      ev('o-1', 'on_the_way', dayISO(0) + 'T09:40:00', 'u-tech', 'فني تجريبي'),
      ev('o-1', 'started', dayISO(0) + 'T10:05:00', 'u-tech', 'فني تجريبي'),
      ev('o-1', 'quote', dayISO(0) + 'T10:40:00', 'u-tech', 'فني تجريبي', 'شحن فريون وتغيير كابستور — 450 ج.م'),
      ev('o-2', 'created', dayISO(-1) + 'T19:40:00', 'u-cust', 'عميل تجريبي'),
      ev('o-2', 'payment', dayISO(-1) + 'T19:50:00', 'u-admin', 'مدير تجريبي', 'تأكيد رسوم الكشف 150 ج.م'),
      ev('o-2', 'assigned', dayISO(0) + 'T08:15:00', 'u-admin', 'مدير تجريبي', 'إسناد للفني فني تجريبي'),
      ev('o-3', 'created', dayISO(-5) + 'T08:05:00', 'u-cust', 'عميل تجريبي'),
      ev('o-3', 'assigned', dayISO(-5) + 'T09:00:00', 'u-admin', 'مدير تجريبي', 'إسناد للفني محمود عبد الله'),
      ev('o-3', 'accepted', dayISO(-5) + 'T09:10:00', 'u-tech2', 'محمود عبد الله'),
      ev('o-3', 'quote', dayISO(-3) + 'T10:30:00', 'u-tech2', 'محمود عبد الله', 'تغيير ترموستات — 320 ج.م'),
      ev('o-3', 'approved', dayISO(-3) + 'T10:45:00', 'u-cust', 'عميل تجريبي'),
      ev('o-3', 'completed', dayISO(-3) + 'T12:30:00', 'u-tech2', 'محمود عبد الله'),
      ev('o-4', 'created', dayISO(0) + 'T09:20:00', 'u-cust2', 'منى حسن'),
      ev('o-5', 'created', dayISO(-2) + 'T16:10:00', 'u-cust2', 'منى حسن'),
      ev('o-5', 'assigned', dayISO(-2) + 'T17:00:00', 'u-admin', 'مدير تجريبي', 'إسناد للفني محمود عبد الله'),
      ev('o-5', 'accepted', dayISO(-1) + 'T08:30:00', 'u-tech2', 'محمود عبد الله')
    ];

    return { version: 2, seeded_at: t, users: [cust, cust2, tech, tech2, admin], serviceTypes: types,
             orders: orders, payments: pays, events: events, sessions: {} };
  }

  var db = null;
  function load() {
    if (db) return db;
    try {
      var raw = localStorage.getItem(DB_KEY);
      if (raw) { db = JSON.parse(raw); }
    } catch (e) { db = null; }
    if (!db || !db.users || !db.orders) { db = seed(); save(); }
    return db;
  }
  function save() { try { localStorage.setItem(DB_KEY, JSON.stringify(db)); } catch (e) { /* storage full */ } }
  function reset() { db = seed(); save(); return db; }

  /* ------------------------------------------------------------ helpers -- */
  function userById(id) { return load().users.filter(function (u) { return u.id === id; })[0] || null; }
  function typeById(id) { return load().serviceTypes.filter(function (t) { return t.id === id; })[0] || null; }
  function orderById(id) { return load().orders.filter(function (o) { return o.id === id; })[0] || null; }
  function publicUser(u) {
    if (!u) return null;
    return { id: u.id, name: u.name, role: u.role, phone: u.phone, active: u.active,
             address: u.address || null, specialty: u.specialty || null };
  }
  function me(p) {
    var d = load();
    var tok = p.p_token;
    var uidOf = tok && d.sessions ? d.sessions[tok] : null;
    if (!uidOf) fail('الجلسة انتهت، سجّل الدخول من جديد.', 'AUTH_REQUIRED');
    var u = userById(uidOf);
    if (!u) fail('الجلسة انتهت، سجّل الدخول من جديد.', 'AUTH_REQUIRED');
    if (!u.active) fail('الحساب ده معطّل.', 'ACCOUNT_DISABLED');
    return u;
  }
  function newSession(u) {
    var d = load();
    var tok = 'demo-' + uid('s');
    d.sessions = d.sessions || {};
    d.sessions[tok] = u.id;
    save();
    return { token: tok, user: publicUser(u) };
  }
  function addEvent(orderId, type, actor, note) {
    load().events.push({ id: uid('e'), order_id: orderId, type: type, at: nowISO(),
                         actor_id: actor ? actor.id : null, actor_name: actor ? actor.name : null, note: note || null });
  }
  function paysOf(orderId) {
    return load().payments.filter(function (p) { return p.order_id === orderId; })
      .sort(function (a, b) { return String(a.created_at).localeCompare(String(b.created_at)); });
  }
  function shape(o) {
    var pays = paysOf(o.id);
    var paidInspection = pays.some(function (p) { return p.kind === 'inspection' && p.status === 'paid'; });
    var paidRepair = pays.some(function (p) { return p.kind === 'repair' && p.status === 'paid'; });
    var pending = pays.some(function (p) { return p.status === 'awaiting_verification' || p.status === 'pending'; });
    var total = 0;
    pays.forEach(function (p) { if (p.status === 'paid') total += Number(p.amount); });
    var tech = userById(o.technician_id);
    var cust = userById(o.customer_id);
    var slotEnd = new Date(o.slot_date + 'T' + (o.slot_end || '23:59') + ':00');
    var late = !['completed', 'canceled'].includes(o.status) && slotEnd.getTime() < Date.now();
    return {
      id: o.id, code: o.code, status: o.status, device_name: o.device_name, fault: o.fault,
      description: o.description, photo: o.photo, address: o.address, area: o.area,
      address_notes: o.address_notes, inspection_fee: Number(o.inspection_fee),
      repair_cost: o.repair_cost == null ? null : Number(o.repair_cost), repair_notes: o.repair_notes,
      quote_status: o.quote_status, quote_rejection_reason: o.quote_rejection_reason,
      cancel_reason: o.cancel_reason, created_at: o.created_at, updated_at: o.updated_at,
      arrival_at: o.arrival_at,
      slot: { date: o.slot_date, start: o.slot_start, end: o.slot_end },
      technician: tech ? { name: tech.name, phone: tech.phone } : null,
      customer: cust ? { name: cust.name, phone: cust.phone } : null,
      payments: pays, total_paid: total, paid_inspection: paidInspection, paid_repair: paidRepair,
      pending_payment: pending, is_late: late,
      events: load().events.filter(function (e) { return e.order_id === o.id; })
        .sort(function (a, b) { return String(a.at).localeCompare(String(b.at)); })
    };
  }
  function canSee(o, u) {
    if (u.role === 'admin') return true;
    if (u.role === 'technician') return o.technician_id === u.id;
    return o.customer_id === u.id;
  }

  /* -------------------------------------------------------------- auth --- */
  var DEMO_ROLES = { customer: 'u-cust', technician: 'u-tech', admin: 'u-admin' };

  var H = {};

  H.kx_demo_login = function (p) {
    var id = DEMO_ROLES[p.p_role];
    if (!id) fail('حساب الديمو غير معروف.', 'BAD_ROLE');
    var u = userById(id);
    if (!u) fail('حساب الديمو غير موجود.', 'NOT_FOUND');
    return newSession(u);
  };

  H.kx_login = function (p) {
    var u = load().users.filter(function (x) { return x.phone === String(p.p_phone || '').trim(); })[0];
    if (!u || u.password !== p.p_password) fail('رقم الموبايل أو كلمة المرور غير صحيحة.', 'BAD_LOGIN');
    if (!u.active) fail('الحساب ده معطّل. كلّم الإدارة.', 'ACCOUNT_DISABLED');
    return newSession(u);
  };

  H.kx_register = function (p) {
    var d = load();
    var phone = String(p.p_phone || '').trim();
    if (!p.p_name || !phone || !p.p_password) fail('كمّل البيانات المطلوبة.', 'BAD_INPUT');
    if (d.users.some(function (u) { return u.phone === phone; })) fail('الرقم ده مسجل بالفعل.', 'PHONE_TAKEN');
    var u = { id: uid('u'), name: p.p_name, role: 'customer', phone: phone, password: p.p_password,
              active: true, address: p.p_address || null, specialty: null, created_at: nowISO() };
    d.users.push(u); save();
    return newSession(u);
  };

  H.kx_signup_start = function (p) {
    var d = load();
    d.pending = d.pending || {};
    d.pending[String(p.p_phone || '').trim()] = p;
    save();
    return { email: p.p_email || '', code: null, demo: true };
  };

  H.kx_signup_verify = function (p) {
    var d = load();
    var phone = String(p.p_phone || '').trim();
    var form = (d.pending || {})[phone];
    if (!form) return { ok: false, message: 'البيانات ضاعت، ارجع واملأ الفورم تاني.' };
    var res = H.kx_register(form);
    delete d.pending[phone]; save();
    return { ok: true, token: res.token, user: res.user };
  };

  H.kx_logout = function (p) {
    var d = load();
    if (d.sessions && p.p_token) { delete d.sessions[p.p_token]; save(); }
    return { ok: true };
  };

  H.kx_me = function (p) { return { user: publicUser(me(p)) }; };

  /* ----------------------------------------------------------- catalog --- */
  H.kx_service_types = function (p) {
    var u = me(p);
    var all = load().serviceTypes;
    return u.role === 'admin' ? all : all.filter(function (t) { return t.active; });
  };

  H.kx_admin_save_service_type = function (p) {
    var u = me(p);
    if (u.role !== 'admin') fail('الإجراء ده للإدارة بس.', 'FORBIDDEN');
    var d = load();
    if (p.p_id) {
      var t = typeById(p.p_id);
      if (!t) fail('نوع الخدمة مش موجود.', 'NOT_FOUND');
      t.name = p.p_name; t.inspection_fee = Number(p.p_fee) || 0;
      t.faults = p.p_faults || []; t.active = !!p.p_active;
    } else {
      d.serviceTypes.push({ id: uid('s'), name: p.p_name, device_key: 'washer',
        inspection_fee: Number(p.p_fee) || 0, faults: p.p_faults || [], active: !!p.p_active });
    }
    save();
    return { ok: true };
  };

  /* ------------------------------------------------------------ orders --- */
  H.kx_create_order = function (p) {
    var u = me(p);
    if (u.role !== 'customer') fail('إنشاء الطلب للعملاء بس.', 'FORBIDDEN');
    var t = typeById(p.p_service_type_id);
    if (!t || !t.active) fail('اختار نوع جهاز متاح.', 'BAD_SERVICE');
    if (!p.p_description || String(p.p_description).length < 10) fail('وصف المشكلة قصير.', 'BAD_INPUT');
    if (!p.p_address) fail('اكتب العنوان.', 'BAD_INPUT');
    if (!p.p_slot_date || !p.p_slot_start || !p.p_slot_end) fail('اختار الموعد.', 'BAD_SLOT');
    var d = load();
    var n = 1040 + d.orders.length + 1;
    var o = { id: uid('o'), code: 'KX-' + n, customer_id: u.id, technician_id: null,
      service_type_id: t.id, device_name: t.name, fault: p.p_fault || null,
      description: p.p_description, photo: p.p_photo || null, address: p.p_address,
      area: p.p_area || null, address_notes: p.p_address_notes || null,
      slot_date: p.p_slot_date, slot_start: p.p_slot_start, slot_end: p.p_slot_end,
      status: 'new', inspection_fee: Number(t.inspection_fee), repair_cost: null,
      repair_notes: null, quote_status: null, quote_rejection_reason: null, cancel_reason: null,
      arrival_at: null, created_at: nowISO(), updated_at: nowISO() };
    d.orders.push(o);
    addEvent(o.id, 'created', u);
    save();
    return { id: o.id, code: o.code, inspection_fee: o.inspection_fee, status: o.status };
  };

  H.kx_list_orders = function (p) {
    var u = me(p);
    var list = load().orders.filter(function (o) { return canSee(o, u); });
    if (p.p_status) list = list.filter(function (o) { return o.status === p.p_status; });
    return list.map(shape).sort(function (a, b) { return String(b.created_at).localeCompare(String(a.created_at)); });
  };

  H.kx_get_order = function (p) {
    var u = me(p);
    var o = orderById(p.p_order_id);
    if (!o) fail('الطلب مش موجود.', 'NOT_FOUND');
    if (!canSee(o, u)) fail('الطلب ده مش بتاعك.', 'FORBIDDEN');
    return shape(o);
  };

  H.kx_cancel_order = function (p) {
    var u = me(p);
    var o = orderById(p.p_order_id);
    if (!o) fail('الطلب مش موجود.', 'NOT_FOUND');
    if (u.role !== 'admin' && o.customer_id !== u.id) fail('الطلب ده مش بتاعك.', 'FORBIDDEN');
    if (!['new', 'assigned', 'accepted'].includes(o.status)) fail('الطلب مش ممكن يتلغي في الحالة دي.', 'BAD_STATE');
    if (!p.p_reason || String(p.p_reason).trim().length < 3) fail('اكتب سبب الإلغاء.', 'BAD_INPUT');
    o.status = 'canceled'; o.cancel_reason = p.p_reason; o.updated_at = nowISO();
    addEvent(o.id, 'canceled', u, p.p_reason);
    var insp = paysOf(o.id).filter(function (x) { return x.kind === 'inspection' && x.status === 'paid'; })[0];
    if (insp) {
      load().payments.push({ id: uid('p'), order_id: o.id, kind: 'refund', amount: -Number(insp.amount),
        method: insp.method, status: 'paid', reference: 'REF-' + insp.reference, payer_note: null,
        rejection_reason: null, created_at: nowISO(), sent_at: nowISO() });
    }
    save();
    return { ok: true };
  };

  /* -------------------------------------------------------- technician --- */
  function techOrder(p) {
    var u = me(p);
    if (u.role !== 'technician') fail('الإجراء ده للفنيين بس.', 'FORBIDDEN');
    var o = orderById(p.p_order_id);
    if (!o) fail('الطلب مش موجود.', 'NOT_FOUND');
    if (o.technician_id !== u.id) fail('الطلب ده مش مسند إليك.', 'FORBIDDEN');
    return { u: u, o: o };
  }
  function setStatus(o, status, actor, type, note) {
    o.status = status; o.updated_at = nowISO(); addEvent(o.id, type, actor, note); save();
    return { ok: true, status: status };
  }

  H.kx_tech_accept = function (p) {
    var x = techOrder(p);
    if (x.o.status !== 'assigned') fail('الطلب مش في حالة إسناد.', 'BAD_STATE');
    return setStatus(x.o, 'accepted', x.u, 'accepted');
  };
  H.kx_tech_reject = function (p) {
    var x = techOrder(p);
    if (x.o.status !== 'assigned') fail('الطلب مش في حالة إسناد.', 'BAD_STATE');
    if (!p.p_reason) fail('اكتب سبب الرفض.', 'BAD_INPUT');
    addEvent(x.o.id, 'rejected', x.u, p.p_reason);
    x.o.technician_id = null; x.o.status = 'new'; x.o.updated_at = nowISO(); save();
    return { ok: true };
  };
  H.kx_tech_on_the_way = function (p) {
    var x = techOrder(p);
    if (x.o.status !== 'accepted') fail('اقبل الطلب الأول.', 'BAD_STATE');
    return setStatus(x.o, 'on_the_way', x.u, 'on_the_way');
  };
  H.kx_tech_arrived = function (p) {
    var x = techOrder(p);
    if (x.o.status !== 'on_the_way') fail('الطلب مش في حالة الطريق.', 'BAD_STATE');
    x.o.arrival_at = nowISO(); addEvent(x.o.id, 'arrived', x.u); save();
    return { ok: true, arrival_at: x.o.arrival_at };
  };
  H.kx_tech_start = function (p) {
    var x = techOrder(p);
    if (x.o.status !== 'on_the_way') fail('الطلب مش في حالة الطريق.', 'BAD_STATE');
    return setStatus(x.o, 'in_progress', x.u, 'started');
  };
  H.kx_tech_submit_quote = function (p) {
    var x = techOrder(p);
    if (x.o.status !== 'in_progress') fail('الطلب مش جاري.', 'BAD_STATE');
    var amount = Number(p.p_amount);
    if (!amount || amount <= 0) fail('اكتب مبلغ صحيح.', 'BAD_INPUT');
    x.o.repair_cost = amount; x.o.repair_notes = p.p_notes || null;
    x.o.quote_status = 'pending'; x.o.quote_rejection_reason = null;
    return setStatus(x.o, 'awaiting_approval', x.u, 'quote', (p.p_notes ? p.p_notes + ' — ' : '') + amount + ' ج.م');
  };
  H.kx_tech_complete = function (p) {
    var x = techOrder(p);
    if (!['in_progress', 'awaiting_approval'].includes(x.o.status)) fail('الطلب مش في مرحلة الإصلاح.', 'BAD_STATE');
    if (!p.p_no_charge) {
      if (Number(x.o.repair_cost) > 0 && x.o.quote_status !== 'approved') fail('العميل لسه ما وافقش على التكلفة.', 'BAD_STATE');
      if (Number(x.o.repair_cost) > 0) {
        var paid = paysOf(x.o.id).some(function (y) { return y.kind === 'repair' && y.status === 'paid'; });
        if (!paid) fail('تكلفة الإصلاح لسه ما اتدفعتش.', 'BAD_STATE');
      }
    } else {
      x.o.repair_cost = null; x.o.quote_status = null; x.o.repair_notes = null;
    }
    return setStatus(x.o, 'completed', x.u, 'completed');
  };

  /* ---------------------------------------------------------- customer --- */
  function myOrder(p) {
    var u = me(p);
    var o = orderById(p.p_order_id);
    if (!o) fail('الطلب مش موجود.', 'NOT_FOUND');
    if (u.role !== 'admin' && o.customer_id !== u.id) fail('الطلب ده مش بتاعك.', 'FORBIDDEN');
    return { u: u, o: o };
  }

  H.kx_customer_decide_quote = function (p) {
    var x = myOrder(p);
    if (x.o.quote_status !== 'pending') fail('مفيش تكلفة مستنية موافقتك.', 'BAD_STATE');
    if (p.p_approve) {
      x.o.quote_status = 'approved'; x.o.quote_rejection_reason = null;
      return setStatus(x.o, 'in_progress', x.u, 'approved');
    }
    if (!p.p_reason) fail('اكتب سبب الرفض.', 'BAD_INPUT');
    x.o.quote_status = 'rejected'; x.o.quote_rejection_reason = p.p_reason;
    return setStatus(x.o, 'in_progress', x.u, 'declined', p.p_reason);
  };

  H.kx_payment_info = function (p) {
    me(p);
    /* demo wallets: labels only, no real account behind them */
    return { instapay_link: '', instapay_handle: 'demo@instapay', vodafone_number: '0100 000 0000', demo: true };
  };

  H.kx_pay = function (p) { me(p); fail('الدفع بالكارت مش متاح في النسخة دي.', 'CARD_OFF'); };

  H.kx_wallet_start = function (p) {
    var x = myOrder(p);
    var kind = p.p_kind === 'repair' ? 'repair' : 'inspection';
    if (kind === 'repair') {
      if (x.o.quote_status !== 'approved') fail('لازم توافق على التكلفة الأول.', 'BAD_STATE');
    }
    var existing = paysOf(x.o.id).filter(function (y) { return y.kind === kind; })[0];
    if (existing && existing.status === 'paid') fail('البند ده متدفوع بالفعل.', 'ALREADY_PAID');
    if (existing && existing.status === 'awaiting_verification') return { payment: { id: existing.id, status: existing.status } };
    var amount = kind === 'inspection' ? Number(x.o.inspection_fee) : Number(x.o.repair_cost);
    if (existing && existing.status === 'pending') {
      existing.method = p.p_method || existing.method; save();
      return { payment: { id: existing.id, status: 'pending' } };
    }
    var pay = { id: uid('p'), order_id: x.o.id, kind: kind, amount: amount,
      method: p.p_method || 'instapay', status: 'pending', reference: 'DEMO-' + uid('r').slice(-6).toUpperCase(),
      payer_note: null, rejection_reason: null, created_at: nowISO(), sent_at: null };
    load().payments.push(pay); save();
    return { payment: { id: pay.id, status: pay.status } };
  };

  H.kx_wallet_sent = function (p) {
    var u = me(p);
    var pay = load().payments.filter(function (y) { return y.id === p.p_payment_id; })[0];
    if (!pay) fail('عملية الدفع مش موجودة.', 'NOT_FOUND');
    var o = orderById(pay.order_id);
    if (u.role !== 'admin' && (!o || o.customer_id !== u.id)) fail('العملية دي مش بتاعتك.', 'FORBIDDEN');
    if (pay.status === 'paid') fail('العملية دي متأكدة بالفعل.', 'BAD_STATE');
    pay.status = 'awaiting_verification'; pay.sent_at = nowISO(); pay.payer_note = p.p_note || null;
    save();
    return { payment: pay };
  };

  /* ------------------------------------------------------------- admin --- */
  function admin(p) {
    var u = me(p);
    if (u.role !== 'admin') fail('الإجراء ده للإدارة بس.', 'FORBIDDEN');
    return u;
  }
  function overlaps(a, b) { return a.slot_start < b.slot_end && b.slot_start < a.slot_end; }

  H.kx_admin_assign_options = function (p) {
    admin(p);
    var o = orderById(p.p_order_id);
    if (!o) fail('الطلب مش موجود.', 'NOT_FOUND');
    return load().users.filter(function (u) { return u.role === 'technician'; }).map(function (t) {
      var open = load().orders.filter(function (x) {
        return x.technician_id === t.id && !['completed', 'canceled'].includes(x.status);
      });
      var busy = load().orders.some(function (x) {
        return x.technician_id === t.id && x.id !== o.id && !['completed', 'canceled'].includes(x.status)
          && x.slot_date === o.slot_date && overlaps(x, o);
      });
      return { id: t.id, name: t.name, specialty: t.specialty, active: t.active, busy: busy,
               open_orders: open.length, is_current: o.technician_id === t.id };
    });
  };

  H.kx_admin_assign_order = function (p) {
    var u = admin(p);
    var o = orderById(p.p_order_id);
    if (!o) fail('الطلب مش موجود.', 'NOT_FOUND');
    if (['completed', 'canceled'].includes(o.status)) fail('الطلب مقفول.', 'BAD_STATE');
    var t = userById(p.p_technician_id);
    if (!t || t.role !== 'technician') fail('الفني مش موجود.', 'NOT_FOUND');
    if (!t.active) fail('حساب الفني معطّل.', 'BAD_STATE');
    var clash = load().orders.some(function (x) {
      return x.technician_id === t.id && x.id !== o.id && !['completed', 'canceled'].includes(x.status)
        && x.slot_date === o.slot_date && overlaps(x, o);
    });
    if (clash) fail('الفني مشغول في نفس الموعد — اختار فني تاني أو موعد تاني.', 'CONFLICT');
    var was = o.technician_id;
    o.technician_id = t.id; o.updated_at = nowISO();
    if (!['accepted', 'on_the_way', 'in_progress', 'awaiting_approval'].includes(o.status)) o.status = 'assigned';
    addEvent(o.id, was ? 'reassigned' : 'assigned', u, 'إسناد للفني ' + t.name);
    save();
    return { ok: true };
  };

  H.kx_admin_list_users = function (p) {
    admin(p);
    return load().users.map(function (u) {
      var mine = load().orders.filter(function (o) { return o.technician_id === u.id || o.customer_id === u.id; });
      return Object.assign(publicUser(u), {
        open_orders: mine.filter(function (o) { return !['completed', 'canceled'].includes(o.status); }).length,
        completed_orders: mine.filter(function (o) { return o.status === 'completed'; }).length
      });
    });
  };

  H.kx_admin_create_technician = function (p) {
    admin(p);
    var d = load();
    var phone = String(p.p_phone || '').trim();
    if (!p.p_name || !phone || !p.p_password) fail('كمّل بيانات الفني.', 'BAD_INPUT');
    if (d.users.some(function (u) { return u.phone === phone; })) fail('الرقم ده مسجل بالفعل.', 'PHONE_TAKEN');
    d.users.push({ id: uid('u'), name: p.p_name, role: 'technician', phone: phone, password: p.p_password,
      active: true, address: null, specialty: p.p_specialty || null, created_at: nowISO() });
    save();
    return { ok: true };
  };

  H.kx_admin_set_user_active = function (p) {
    admin(p);
    var u = userById(p.p_user_id);
    if (!u) fail('المستخدم مش موجود.', 'NOT_FOUND');
    if (u.role === 'admin') fail('حساب الإدارة مش بيتعطّل من هنا.', 'FORBIDDEN');
    u.active = !!p.p_active; save();
    return { ok: true };
  };

  function payRow(y) {
    var o = orderById(y.order_id) || {};
    var c = userById(o.customer_id) || {};
    return { id: y.id, order_id: y.order_id, order_code: o.code || '', kind: y.kind, method: y.method,
      amount: Number(y.amount), status: y.status, reference: y.reference, payer_note: y.payer_note,
      rejection_reason: y.rejection_reason, created_at: y.created_at, sent_at: y.sent_at,
      customer: c.name || '', customer_phone: c.phone || '' };
  }

  H.kx_admin_payment_queue = function (p) {
    admin(p);
    return load().payments.filter(function (y) {
      if (p.p_status) return y.status === p.p_status;
      return y.status === 'awaiting_verification' || y.status === 'pending';
    }).map(payRow).sort(function (a, b) { return String(b.created_at).localeCompare(String(a.created_at)); });
  };

  H.kx_admin_verify_payment = function (p) {
    var u = admin(p);
    var y = load().payments.filter(function (x) { return x.id === p.p_payment_id; })[0];
    if (!y) fail('العملية مش موجودة.', 'NOT_FOUND');
    if (y.status === 'paid') fail('العملية متأكدة بالفعل.', 'BAD_STATE');
    if (p.p_approve) {
      y.status = 'paid'; y.rejection_reason = null;
      addEvent(y.order_id, 'payment', u, 'تأكيد ' + (y.kind === 'inspection' ? 'رسوم الكشف' : 'تكلفة الإصلاح') + ' ' + y.amount + ' ج.م');
    } else {
      if (!p.p_reason) fail('اكتب سبب الرفض.', 'BAD_INPUT');
      y.status = 'rejected'; y.rejection_reason = p.p_reason;
    }
    save();
    return { ok: true };
  };

  H.kx_admin_report = function (p) {
    admin(p);
    var d = load();
    var orders = d.orders;
    var paid = d.payments.filter(function (y) { return y.status === 'paid'; });
    var sum = function (arr) { return arr.reduce(function (s, y) { return s + Number(y.amount); }, 0); };
    var shaped = orders.map(shape);
    var by = {};
    orders.forEach(function (o) { by[o.status] = (by[o.status] || 0) + 1; });
    var queue = d.payments.filter(function (y) { return y.status === 'awaiting_verification'; });
    return {
      revenue: sum(paid.filter(function (y) { return y.kind !== 'refund'; })) - Math.abs(sum(paid.filter(function (y) { return y.kind === 'refund'; }))),
      inspection_revenue: sum(paid.filter(function (y) { return y.kind === 'inspection'; })),
      repair_revenue: sum(paid.filter(function (y) { return y.kind === 'repair'; })),
      refunds: Math.abs(sum(paid.filter(function (y) { return y.kind === 'refund'; }))),
      active: orders.filter(function (o) { return !['completed', 'canceled'].includes(o.status); }).length,
      completed: by.completed || 0, canceled: by.canceled || 0,
      late: shaped.filter(function (o) { return o.is_late; }).length,
      total_orders: orders.length,
      pending_verifications: queue.length,
      awaiting_amount: sum(queue),
      by_status: Object.keys(by).map(function (s) { return { status: s, count: by[s] }; }),
      technicians: d.users.filter(function (u) { return u.role === 'technician'; }).map(function (t) {
        var mine = orders.filter(function (o) { return o.technician_id === t.id; });
        var earned = d.payments.filter(function (y) {
          var o = orderById(y.order_id); return o && o.technician_id === t.id && y.status === 'paid' && y.kind !== 'refund';
        });
        return { id: t.id, name: t.name, active: t.active,
          open_orders: mine.filter(function (o) { return !['completed', 'canceled'].includes(o.status); }).length,
          completed_orders: mine.filter(function (o) { return o.status === 'completed'; }).length,
          revenue: sum(earned) };
      }),
      payments: d.payments.map(payRow).sort(function (a, b) { return String(b.created_at).localeCompare(String(a.created_at)); })
    };
  };

  /* --------------------------------------------------------- dispatcher -- */
  function rpc(fn, params) {
    load();
    var h = H[fn];
    if (!h) fail('الدالة ' + fn + ' مش موجودة في نسخة الديمو.', 'NO_FUNCTION');
    return Promise.resolve().then(function () { return h(params || {}); });
  }

  window.KXDemo = { rpc: rpc, reset: reset, get db() { return load(); } };
})();
