/* خدمتك — demo seed data. Loaded before demo-backend.js; kept in its own
   file so every seeded record sits in one place and is obviously demo-only. */
window.KX_SEED = function (SEED_VERSION, uid, dayISO, nowISO) {
    var t = nowISO();
    var cust = { id: 'u-cust', name: 'عميل ديمو', role: 'customer', phone: '01000000000',
                 password: 'demo', active: true, address: 'عنوان ديمو — المنصورة', specialty: null, created_at: t };
    var cust2 = { id: 'u-cust2', name: 'عميل ديمو ٢', role: 'customer', phone: '01000000001',
                  password: 'demo', active: true, address: 'عنوان ديمو ٢ — المنصورة', specialty: null, created_at: t };
    var tech = { id: 'u-tech', name: 'فني ديمو', role: 'technician', phone: '01000000002',
                 password: 'demo', active: true, address: null, specialty: 'تكييفات وثلاجات', created_at: t };
    var tech2 = { id: 'u-tech2', name: 'فني ديمو ٢', role: 'technician', phone: '01000000003',
                  password: 'demo', active: true, address: null, specialty: 'غسالات وسخانات', created_at: t };
    var admin = { id: 'u-admin', name: 'مدير ديمو', role: 'admin', phone: '01000000004',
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
      service_type_id: 's-ac', device_name: 'تكييف', fault: 'لا يبرد', address: 'عنوان ديمو، عمارة 12، الدور 3',
      description: 'التكييف شغال بس مش بيبرد خالص من امبارح، وصوته بقى عالي.', slot_date: dayISO(1),
      slot_start: '11:00', slot_end: '13:00', status: 'awaiting_approval', quote_status: 'pending', inspection_fee: 200, repair_cost: 450,
      repair_notes: 'شحن فريون وتغيير كابستور', created_at: dayISO(-1) + 'T10:12:00', updated_at: t });
    var o2 = order({ id: 'o-2', code: 'KX-1042', customer_id: 'u-cust', technician_id: 'u-tech',
      service_type_id: 's-washer', device_name: 'غسالة', fault: 'تسريب مياه', address: 'عنوان ديمو، عمارة 12، الدور 3',
      description: 'الغسالة بتسرب مياه من تحت وبتوقف في نص البرنامج.', slot_date: dayISO(0),
      slot_start: '17:00', slot_end: '19:00', status: 'assigned', inspection_fee: 150, repair_cost: null,
      created_at: dayISO(-1) + 'T19:40:00', updated_at: t });
    var o3 = order({ id: 'o-3', code: 'KX-1039', customer_id: 'u-cust', technician_id: 'u-tech2',
      service_type_id: 's-fridge', device_name: 'ثلاجة', fault: 'لا تبرد', address: 'عنوان ديمو، عمارة 12، الدور 3',
      description: 'الثلاجة بقت دافية والفريزر بيسيح.', slot_date: dayISO(-3), slot_start: '09:00',
      slot_end: '11:00', status: 'completed', inspection_fee: 180, repair_cost: 320, quote_status: 'approved',
      repair_notes: 'تغيير ترموستات', created_at: dayISO(-5) + 'T08:05:00', updated_at: dayISO(-3) + 'T12:30:00' });
    var o4 = order({ id: 'o-4', code: 'KX-1043', customer_id: 'u-cust2', technician_id: null,
      service_type_id: 's-heater', device_name: 'سخان', fault: 'لا يسخن', address: 'عنوان ديمو ٢، عمارة 4، الدور 1',
      description: 'السخان بيولع بس المية بتفضل باردة.', slot_date: dayISO(1), slot_start: '13:00',
      slot_end: '15:00', status: 'new', inspection_fee: 120, repair_cost: null,
      created_at: dayISO(0) + 'T09:20:00', updated_at: t });

    var o5 = order({ id: 'o-5', code: 'KX-1040', customer_id: 'u-cust2', technician_id: 'u-tech2',
      service_type_id: 's-washer', device_name: 'غسالة', fault: 'لا تعصر', address: 'عنوان ديمو ٢، عمارة 9، الدور 2',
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
        reference: 'VF-9910221', payer_note: 'حوّلت من رقم 01000000001 الساعة 9:30', rejection_reason: null,
        created_at: dayISO(0) + 'T09:25:00', sent_at: dayISO(0) + 'T09:31:00' }
    ];

    function ev(order_id, type, at, actor_id, actor_name, note) {
      return { id: uid('e'), order_id: order_id, type: type, at: at, actor_id: actor_id, actor_name: actor_name, note: note || null };
    }
    var events = [
      ev('o-1', 'created', dayISO(-1) + 'T10:12:00', 'u-cust', 'عميل ديمو'),
      ev('o-1', 'payment', dayISO(-1) + 'T10:20:00', 'u-admin', 'مدير ديمو', 'تأكيد رسوم الكشف 200 ج.م'),
      ev('o-1', 'assigned', dayISO(-1) + 'T11:00:00', 'u-admin', 'مدير ديمو', 'إسناد للفني فني ديمو'),
      ev('o-1', 'accepted', dayISO(-1) + 'T11:04:00', 'u-tech', 'فني ديمو'),
      ev('o-1', 'on_the_way', dayISO(0) + 'T09:40:00', 'u-tech', 'فني ديمو'),
      ev('o-1', 'started', dayISO(0) + 'T10:05:00', 'u-tech', 'فني ديمو'),
      ev('o-1', 'quote', dayISO(0) + 'T10:40:00', 'u-tech', 'فني ديمو', 'شحن فريون وتغيير كابستور — 450 ج.م'),
      ev('o-2', 'created', dayISO(-1) + 'T19:40:00', 'u-cust', 'عميل ديمو'),
      ev('o-2', 'payment', dayISO(-1) + 'T19:50:00', 'u-admin', 'مدير ديمو', 'تأكيد رسوم الكشف 150 ج.م'),
      ev('o-2', 'assigned', dayISO(0) + 'T08:15:00', 'u-admin', 'مدير ديمو', 'إسناد للفني فني ديمو'),
      ev('o-3', 'created', dayISO(-5) + 'T08:05:00', 'u-cust', 'عميل ديمو'),
      ev('o-3', 'assigned', dayISO(-5) + 'T09:00:00', 'u-admin', 'مدير ديمو', 'إسناد للفني فني ديمو ٢'),
      ev('o-3', 'accepted', dayISO(-5) + 'T09:10:00', 'u-tech2', 'فني ديمو ٢'),
      ev('o-3', 'quote', dayISO(-3) + 'T10:30:00', 'u-tech2', 'فني ديمو ٢', 'تغيير ترموستات — 320 ج.م'),
      ev('o-3', 'approved', dayISO(-3) + 'T10:45:00', 'u-cust', 'عميل ديمو'),
      ev('o-3', 'completed', dayISO(-3) + 'T12:30:00', 'u-tech2', 'فني ديمو ٢'),
      ev('o-4', 'created', dayISO(0) + 'T09:20:00', 'u-cust2', 'عميل ديمو ٢'),
      ev('o-5', 'created', dayISO(-2) + 'T16:10:00', 'u-cust2', 'عميل ديمو ٢'),
      ev('o-5', 'assigned', dayISO(-2) + 'T17:00:00', 'u-admin', 'مدير ديمو', 'إسناد للفني فني ديمو ٢'),
      ev('o-5', 'accepted', dayISO(-1) + 'T08:30:00', 'u-tech2', 'فني ديمو ٢')
    ];

    /* is_seed marks the rows the reset cutoff must always keep visible. */
    function mark(list) { list.forEach(function (x) { x.is_seed = true; }); return list; }
    mark(orders); mark(pays); mark(events);
    return { version: SEED_VERSION, seeded_at: t, reset_at: null,
             users: mark([cust, cust2, tech, tech2, admin]), serviceTypes: types,
             orders: orders, payments: pays, events: events, sessions: {} };
  };
