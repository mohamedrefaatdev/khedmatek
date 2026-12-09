
/* js/views-admin.js */
/* Admin: overview, all orders, technicians, services, payments. */
(function () {
  const S = window.KXStore;
  const K = window.KX;
  const { esc, money, fmtDay, fmtTime, fmtDateTime, pill, ICONS, toast, modal, closeModal, confirmDialog, promptReason } = K;
  const A = window.KXActions = window.KXActions || {};
  const V = window.KXViews;

  const statusLabel = (s) => (K.STATUS[s] || {}).label || s;

  V.admin = async function () {
    const [report, orders] = await Promise.all([S.report(), S.listOrders()]);
    const late = orders.filter(o => o.is_late);
    const byStatus = {};
    (report.by_status || []).forEach(r => { byStatus[r.status] = Number(r.count); });
    const total = report.total_orders || 1;

    return `<div class="container">
      <div class="page-head"><div><h1 class="page-title">لوحة الإدارة</h1><p class="page-sub">متابعة المنصة لحظة بلحظة</p></div>
        <span class="spacer"></span><a class="btn btn--primary btn--sm" href="#/admin/orders">إدارة الطلبات</a></div>

      <div class="stat-strip">
        <div class="kpi"><div class="kpi-label">إجمالي التحصيل</div><div class="kpi-value">${money(report.revenue)}</div></div>
        <div class="kpi"><div class="kpi-label">طلبات شغالة</div><div class="kpi-value">${report.active}</div></div>
        <div class="kpi"><div class="kpi-label">مكتملة</div><div class="kpi-value">${report.completed}</div></div>
        <div class="kpi"><div class="kpi-label">ملغاة</div><div class="kpi-value">${report.canceled}</div></div>
        <div class="kpi"><div class="kpi-label">متأخرة</div><div class="kpi-value" style="color:${report.late ? 'var(--red)' : 'inherit'}">${report.late}</div></div>
      </div>

      ${report.pending_verifications ? `<a class="note-box note-box--warn" href="#/admin/payments" style="display:block;text-decoration:none;margin-top:12px">
        <b>${report.pending_verifications} تحويل بانتظار التأكيد</b> — بإجمالي ${money(report.awaiting_amount)}. راجعهم وأكّد أو ارفض.
      </a>` : ''}

      <div class="grid-2" style="margin-top:14px">
        <div class="card"><div class="card-head"><h3>توزيع الطلبات</h3></div><div class="card-body">
          ${Object.keys(K.STATUS).map(s => {
            const n = byStatus[s] || 0;
            return `<div style="margin-bottom:10px">
              <div class="between small" style="margin-bottom:4px"><span>${esc(statusLabel(s))}</span><b>${n}</b></div>
              <div style="height:7px;background:var(--line-2);border-radius:99px;overflow:hidden">
                <div style="height:100%;width:${Math.round(n / total * 100)}%;background:var(--brand);border-radius:99px"></div>
              </div></div>`;
          }).join('')}
        </div></div>

        <div class="card"><div class="card-head"><h3>الفنيون</h3><span class="spacer"></span><a class="small" href="#/admin/technicians">إدارة</a></div><div class="card-body">
          ${(report.technicians || []).map(t => `<div class="kv"><span>${esc(t.name)} ${t.active ? '' : '<span class="chip chip--bad">معطّل</span>'}<br><small class="muted">${t.open_orders} شغال · ${t.completed_orders} مكتمل</small></span><b>${money(t.revenue)}</b></div>`).join('') || '<p class="muted">مفيش فنيين.</p>'}
        </div></div>
      </div>

      <div class="card" style="margin-top:14px"><div class="card-head"><h3>طلبات متأخرة</h3><span class="spacer"></span><span class="chip ${late.length ? 'chip--bad' : 'chip--ok'}">${late.length}</span></div>
        <div class="card-body">${late.length ? late.map(o => `
          <a class="kv" href="#/orders/${o.id}" style="text-decoration:none;color:inherit">
            <span>${esc(o.code)} · ${esc(o.device_name)}<br><small class="muted">${esc(o.customer ? o.customer.name : '')} · ${esc(fmtDay(o.slot.date))}</small></span>
            <b>${pill(o.status, 'admin')}</b></a>`).join('') : '<p class="muted">مفيش طلبات متأخرة.</p>'}
        </div></div>

      <div class="card" style="margin-top:14px"><div class="card-head"><h3>آخر المدفوعات</h3><span class="spacer"></span><a class="small" href="#/admin/payments">الكل</a></div>
        <div class="table-wrap"><table class="tbl">
          <thead><tr><th>الطلب</th><th>النوع</th><th>الطريقة</th><th>المبلغ</th><th>الحالة</th><th>الوقت</th></tr></thead>
          <tbody>${(report.payments || []).slice(0, 6).map(p => `<tr>
            <td>${esc(p.order_code)}</td><td>${K.payKind(p.kind)}</td><td class="muted">${esc(K.payMethod(p.method))}</td>
            <td>${money(p.amount)}</td>
            <td>${K.payChip(p)}</td>
            <td class="muted">${esc(fmtDateTime(p.created_at))}</td></tr>`).join('') || '<tr><td colspan="6" class="muted">مفيش مدفوعات.</td></tr>'}</tbody>
        </table></div>
      </div>
      ${(window.KX_CONFIG && !window.KX_CONFIG.SUPABASE_URL && window.KXDemo) ? `<div class="card" style="margin-top:14px;border-color:#E4D3A6">
        <div class="card-head"><h3>بيانات الديمو</h3><span class="spacer"></span><span class="chip chip--warn">ديمو</span></div>
        <div class="card-body">
          <p class="muted" style="margin-bottom:12px">كل الطلبات والحسابات والمدفوعات هنا محفوظة على المتصفح ده بس، ومفيش أي بيانات حقيقية. الزرار ده بيخفّي كل اللي أي حد عمله ويرجّع الموقع لبيانات الديمو.</p>
          <button class="btn btn--danger btn--block" data-act="demoReset">إعادة ضبط بيانات الديمو</button>
        </div></div>` : ''}
    </div>`;
  };

  let adminFilter = 'all';

  V.adminOrders = async function () {
    const orders = await S.listOrders();
    const list = orders.filter(o => {
      if (adminFilter === 'late') return o.is_late;
      if (adminFilter === 'active') return !['completed','canceled'].includes(o.status);
      if (adminFilter === 'unassigned') return !o.technician && o.status === 'new';
      if (adminFilter === 'done') return o.status === 'completed';
      if (adminFilter === 'canceled') return o.status === 'canceled';
      return true;
    });
    const tab = (id, label, n) => `<button class="tab ${adminFilter === id ? 'tab--active' : ''}" data-act="adminFilter" data-filter="${id}">${label}${n != null ? ' ' + n : ''}</button>`;

    return `<div class="container">
      <div class="page-head"><div><h1 class="page-title">كل الطلبات</h1><p class="page-sub">${orders.length} طلب</p></div></div>
      <div class="tabs" style="margin-bottom:14px">
        ${tab('all','الكل')}${tab('active','شغالة', orders.filter(o=>!['completed','canceled'].includes(o.status)).length)}
        ${tab('unassigned','بدون فني', orders.filter(o=>!o.technician && o.status==='new').length)}
        ${tab('late','متأخرة', orders.filter(o=>o.is_late).length)}
        ${tab('done','مكتملة')}${tab('canceled','ملغاة')}
      </div>
      ${list.map(o => `<div class="order-card" style="cursor:default">
        <div class="order-top"><span class="order-code">${esc(o.code)}</span><span class="header-spacer"></span>${pill(o.status, 'admin')}</div>
        <a href="#/orders/${o.id}" style="text-decoration:none;color:inherit">
          <div class="order-title">${esc(o.device_name)} · ${esc(o.customer ? o.customer.name : '')}</div>
          <div class="order-meta">
            <span>${ICONS.clock}${esc(fmtDay(o.slot.date))} · ${esc(fmtTime(o.slot.start))}</span>
            <span>${ICONS.wrench}${o.technician ? esc(o.technician.name) : 'بدون فني'}</span>
            <span>${ICONS.pin}${esc(o.area || o.address)}</span>
            ${o.is_late ? '<span class="chip chip--bad">متأخر</span>' : ''}
          </div>
        </a>
        ${!['completed','canceled'].includes(o.status) ? `<div class="btn-row" style="margin-top:12px">
          <button class="btn btn--primary btn--sm" data-act="openAssign" data-id="${o.id}">${o.technician ? 'إعادة إسناد' : 'إسناد لفني'}</button>
          <a class="btn btn--ghost btn--sm" href="#/orders/${o.id}">التفاصيل</a></div>` : ''}
      </div>`).join('') || `<div class="card"><div class="empty">${ICONS.list}<p>مفيش طلبات هنا.</p></div></div>`}
    </div>`;
  };

  A.adminFilter = (d) => { adminFilter = d.filter; window.KXApp.render(); };

  V.adminTechs = async function () {
    const users = await S.listUsers();
    const techs = users.filter(u => u.role === 'technician');
    return `<div class="container">
      <div class="page-head"><div><h1 class="page-title">الفنيون</h1><p class="page-sub">${techs.filter(t=>t.active).length} نشط من ${techs.length}</p></div>
        <span class="spacer"></span><button class="btn btn--primary btn--sm" data-act="addTech">${ICONS.plus} فني جديد</button></div>
      ${techs.map(t => `<div class="card"><div class="card-body">
        <div class="between">
          <div class="row" style="gap:12px">
            <span class="avatar avatar--tech" style="width:44px;height:44px;border-radius:14px;font-size:17px">${esc(t.name.charAt(0))}</span>
            <div><b>${esc(t.name)}</b><div class="muted small">${esc(t.specialty || 'فني')} · <span dir="ltr">${esc(t.phone)}</span></div></div>
          </div>
          <span class="chip ${t.active ? 'chip--ok' : 'chip--bad'}">${t.active ? 'نشط' : 'معطّل'}</span>
        </div>
        <div class="row" style="gap:14px;margin-top:12px">
          <span class="muted small">${t.open_orders} طلب شغال</span>
          <span class="muted small">${t.completed_orders} مكتمل</span>
          <span class="spacer"></span>
          <button class="btn ${t.active ? 'btn--danger' : 'btn--soft'} btn--sm" data-act="toggleTech" data-id="${t.id}" data-active="${t.active}">${t.active ? 'تعطيل' : 'تنشيط'}</button>
        </div>
      </div></div>`).join('') || `<div class="card"><div class="empty">${ICONS.wrench}<p>مفيش فنيين مسجلين.</p></div></div>`}
    </div>`;
  };

  A.addTech = () => {
    const back = modal(`
      <div class="modal-head"><h3 class="modal-title">فني جديد</h3></div>
      <div class="modal-body">
        <div class="field"><label class="label" for="t-name">الاسم</label><input class="input" id="t-name" placeholder="اسم الفني"></div>
        <div class="field"><label class="label" for="t-phone">رقم الموبايل</label><input class="input" id="t-phone" inputmode="tel" placeholder="01xxxxxxxxx"></div>
        <div class="field"><label class="label" for="t-pass">كلمة المرور</label><input class="input" id="t-pass" placeholder="6 حروف على الأقل"></div>
        <div class="field"><label class="label" for="t-spec">التخصص (اختياري)</label><input class="input" id="t-spec" placeholder="مثال: تكييفات وثلاجات"></div>
        <p class="field-error" id="t-err" hidden></p>
      </div>
      <div class="modal-foot"><button class="btn btn--ghost" data-close>إلغاء</button>
        <button class="btn btn--primary" id="t-go">إضافة الفني</button></div>`);
    back.querySelector('#t-go').addEventListener('click', async () => {
      const err = back.querySelector('#t-err');
      try {
        await S.createTechnician({
          p_name: back.querySelector('#t-name').value.trim(),
          p_phone: back.querySelector('#t-phone').value.trim(),
          p_password: back.querySelector('#t-pass').value,
          p_specialty: back.querySelector('#t-spec').value.trim() || null
        });
        closeModal(); toast('تمت إضافة الفني'); window.KXApp.render();
      } catch (e) { err.textContent = e.message; err.hidden = false; }
    });
  };

  A.toggleTech = async (d) => {
    const active = d.active === 'true';
    if (active) {
      const yes = await confirmDialog('تعطيل الحساب', 'الفني مش هيقدر يدخل ولا هيتم إسناد طلبات له.', 'تعطيل');
      if (!yes) return;
    }
    try { await S.setUserActive(d.id, !active); toast(active ? 'تم تعطيل الحساب' : 'تم تنشيط الحساب'); window.KXApp.render(); }
    catch (e) { toast(e.message, 'err'); }
  };

  V.adminServices = async function () {
    const types = await S.serviceTypes();
    return `<div class="container">
      <div class="page-head"><div><h1 class="page-title">الخدمات والأسعار</h1><p class="page-sub">${types.length} نوع جهاز</p></div>
        <span class="spacer"></span><button class="btn btn--primary btn--sm" data-act="addService">${ICONS.plus} نوع جديد</button></div>
      ${types.map(t => `<div class="card"><div class="card-body">
        <div class="between">
          <div><b style="font-size:16px">${esc(t.name)}</b><div class="muted small">${(t.faults || []).length} عطل مسجل</div></div>
          <div style="text-align:left"><div class="price">${money(t.inspection_fee)}</div><div class="muted small">رسوم الكشف</div></div>
        </div>
        <div class="row" style="gap:8px;margin-top:12px">
          <span class="chip ${t.active ? 'chip--ok' : 'chip--bad'}">${t.active ? 'متاح' : 'موقوف'}</span>
          <span class="spacer"></span>
          <button class="btn btn--ghost btn--sm" data-act="editService" data-id="${t.id}">تعديل</button>
        </div>
      </div></div>`).join('')}
    </div>`;
  };

  function serviceModal(t) {
    const faults = t ? (t.faults || []).join('، ') : '';
    const back = modal(`
      <div class="modal-head"><h3 class="modal-title">${t ? 'تعديل ' + esc(t.name) : 'نوع خدمة جديد'}</h3></div>
      <div class="modal-body">
        <div class="field"><label class="label" for="s-name">اسم الخدمة</label><input class="input" id="s-name" value="${t ? esc(t.name) : ''}" placeholder="مثال: غسالة"></div>
        <div class="field"><label class="label" for="s-fee">رسوم الكشف (ج.م)</label><input class="input" id="s-fee" inputmode="decimal" value="${t ? t.inspection_fee : ''}" placeholder="150"></div>
        <div class="field"><label class="label" for="s-faults">الأعطال الشائعة (مفصولة بفاصلة)</label>
          <textarea class="textarea" id="s-faults" rows="3" placeholder="لا تدور، تسريب مياه، صوت عالي">${esc(faults)}</textarea></div>
        <label class="row" style="gap:8px"><input type="checkbox" id="s-active" ${!t || t.active ? 'checked' : ''}> <span>متاح للطلب</span></label>
        <p class="field-error" id="s-err" hidden style="margin-top:10px"></p>
      </div>
      <div class="modal-foot"><button class="btn btn--ghost" data-close>إلغاء</button>
        <button class="btn btn--primary" id="s-go">حفظ</button></div>`);
    back.querySelector('#s-go').addEventListener('click', async () => {
      const err = back.querySelector('#s-err');
      try {
        await S.saveServiceType({
          p_id: t ? t.id : null,
          p_name: back.querySelector('#s-name').value.trim(),
          p_fee: Number(back.querySelector('#s-fee').value || 0),
          p_faults: back.querySelector('#s-faults').value.split(/[،,]/).map(x => x.trim()).filter(Boolean),
          p_active: back.querySelector('#s-active').checked
        });
        closeModal(); toast('تم الحفظ'); window.KXApp.render();
      } catch (e) { err.textContent = e.message; err.hidden = false; }
    });
  }

  A.addService = () => serviceModal(null);
  A.editService = async (d) => {
    const types = await S.serviceTypes();
    serviceModal(types.find(t => t.id === d.id));
  };

  let payTab = 'queue';

  V.adminPayments = async function () {
    const [report, queue] = await Promise.all([S.report(), S.paymentQueue()]);
    const pays = report.payments || [];
    const pending = queue || [];

    const tab = (id, label) => `<button class="tab ${payTab === id ? 'tab--active' : ''}" data-act="payTab" data-tab="${id}">${label}</button>`;

    const queueTable = pending.length ? `
      <div style="margin-top:14px">${pending.map(p => `
        <div class="card" style="margin-bottom:10px"><div class="card-body">
          <div class="between" style="margin-bottom:6px">
            <a href="#/orders/${p.order_id}" style="font-weight:800;font-size:15px">${esc(p.order_code)}</a>
            <span class="price" style="font-size:17px">${money(p.amount)}</span>
          </div>
          <div class="kv"><span>العميل</span><b>${esc(p.customer || '')} · <span dir="ltr">${esc(p.customer_phone || '')}</span></b></div>
          <div class="kv"><span>البند والطريقة</span><b>${K.payKind(p.kind)} · ${esc(K.payMethod(p.method))}</b></div>
          <div class="kv"><span>وقت الإرسال</span><b>${esc(fmtDateTime(p.sent_at || p.created_at))}</b></div>
          ${p.reference ? `<div class="kv"><span>المرجع</span><b dir="ltr" style="font-size:11.5px">${esc(p.reference)}</b></div>` : ''}
          ${p.payer_note ? `<div class="note-box small" style="margin-top:8px">ملاحظة العميل: «${esc(p.payer_note)}»</div>` : ''}
          ${p.status === 'pending' ? `<div class="note-box note-box--warn small" style="margin-top:8px">العميل فتح صفحة الدفع بس لسه ما أكّدش إنه حوّل.</div>` : ''}
          <div class="btn-row" style="margin-top:10px">
            <button class="btn btn--primary" data-act="verifyPay" data-id="${p.id}" data-amount="${p.amount}">أكّد الاستلام</button>
            <button class="btn btn--danger" data-act="rejectPay" data-id="${p.id}">ارفض</button>
          </div>
        </div></div>`).join('')}</div>`
      : `<div class="card" style="margin-top:14px"><div class="card-body"><div class="empty">${ICONS.check}
          <p>مفيش تحويلات بانتظار التأكيد.</p></div></div></div>`;

    const historyTable = `
      <div class="card" style="margin-top:14px"><div class="table-wrap"><table class="tbl">
        <thead><tr><th>الطلب</th><th>العميل</th><th>البند</th><th>المبلغ</th><th>الطريقة</th><th>الحالة</th><th>المرجع</th><th>الوقت</th></tr></thead>
        <tbody>${pays.map(p => `<tr>
          <td><a href="#/orders/${p.order_id}" style="font-weight:700">${esc(p.order_code)}</a></td>
          <td>${esc(p.customer || '')}</td>
          <td>${K.payKind(p.kind)}</td>
          <td>${money(p.amount)}</td>
          <td class="muted">${esc(K.payMethod(p.method))}</td>
          <td>${K.payChip(p)}${p.rejection_reason ? `<br><small class="muted">${esc(p.rejection_reason)}</small>` : ''}</td>
          <td class="muted" dir="ltr" style="font-size:11px">${esc(p.reference)}</td>
          <td class="muted">${esc(fmtDateTime(p.sent_at || p.created_at))}</td></tr>`).join('') || '<tr><td colspan="8" class="muted">مفيش مدفوعات.</td></tr>'}</tbody>
      </table></div></div>`;

    return `<div class="container">
      <div class="page-head"><div><h1 class="page-title">المدفوعات</h1><p class="page-sub">تأكيد التحويلات ومتابعة كل عملية</p></div></div>
      <div class="stat-strip">
        <div class="kpi"><div class="kpi-label">إجمالي التحصيل</div><div class="kpi-value">${money(report.revenue)}</div></div>
        <div class="kpi"><div class="kpi-label">كشف</div><div class="kpi-value" style="font-size:19px">${money(report.inspection_revenue)}</div></div>
        <div class="kpi"><div class="kpi-label">إصلاح</div><div class="kpi-value" style="font-size:19px">${money(report.repair_revenue)}</div></div>
        <div class="kpi"><div class="kpi-label">مسترد</div><div class="kpi-value" style="font-size:19px">${money(report.refunds)}</div></div>
      </div>
      <div class="tabs" style="margin-top:14px">
        ${tab('queue', 'بانتظار التأكيد' + (pending.length ? ' ' + pending.length : ''))}
        ${tab('history', 'كل العمليات ' + pays.length)}
      </div>
      ${payTab === 'queue' ? queueTable : historyTable}
      <p class="hint" style="margin-top:12px">التأكيد بيحوّل العملية لـ«مدفوعة» ويفتح للفني إغلاق الطلب. الرفض بيسجّل السبب ويرجّع البند غير مدفوع للعميل.</p>
    </div>`;
  };

  A.payTab = (d) => { payTab = d.tab; window.KXApp.render(); };

  A.verifyPay = async (d) => {
    const ok = await confirmDialog('تأكيد استلام التحويل',
      `متأكد إن ${money(Number(d.amount))} وصلوا فعلاً؟ العملية هتتحسب مدفوعة والطلب هيكمّل.`, 'أيوه، وصل');
    if (!ok) return;
    try {
      await S.verifyPayment(d.id, true);
      toast('تم تأكيد الدفع');
      window.KXApp.render();
    } catch (e) { toast(e.message, 'err'); }
  };

  A.rejectPay = async (d) => {
    const reason = await promptReason('رفض التحويل', 'سبب الرفض (هيظهر للعميل)', 'ارفض التحويل');
    if (!reason) return;
    try {
      await S.verifyPayment(d.id, false, reason);
      toast('تم رفض التحويل');
      window.KXApp.render();
    } catch (e) { toast(e.message, 'err'); }
  };
})();
