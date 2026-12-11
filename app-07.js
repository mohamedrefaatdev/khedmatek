
/* js/views-auth.js */
/* Login and customer registration. */
(function () {
  const S = window.KXStore;
  const { esc, toast, ICONS } = window.KX;
  const A = window.KXActions = window.KXActions || {};

  const V = window.KXViews = window.KXViews || {};

  V.login = function () {
    return `<div class="auth-wrap"><span class="mr-lang-slot" data-mr-lang-slot></span>
      <a href="#/" style="display:inline-flex;align-items:center;gap:6px;font-size:13px;color:#6C7A87;text-decoration:none;margin-bottom:10px;font-weight:600">${ICONS.back} الصفحة الرئيسية</a>
      <div class="auth-brand">
        <span class="brand-mark"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M14.5 6a4.5 4.5 0 0 0 5.6 5.6L11 20.7a2.8 2.8 0 0 1-4-4l9.1-9.1A4.5 4.5 0 0 0 14.5 6z"/></svg></span>
        <div><div class="auth-title">خدمتك</div><div class="auth-sub">صيانة منزلية موثوقة</div></div>
      </div>

      <div class="card"><div class="card-body">
        <h3 style="margin-bottom:4px">تسجيل الدخول</h3>
        <p class="muted" style="margin-bottom:16px">ادخل برقم الموبايل وكلمة المرور.</p>
        <form id="login-form" autocomplete="on">
          <div class="field">
            <label class="label" for="phone">رقم الموبايل</label>
            <input class="input" id="phone" name="phone" inputmode="tel" placeholder="01xxxxxxxxx" autocomplete="username">
          </div>
          <div class="field">
            <label class="label" for="password">كلمة المرور</label>
            <input class="input" id="password" name="password" type="password" placeholder="••••••" autocomplete="current-password">
          </div>
          <p class="field-error" id="login-err" hidden></p>
          <button class="btn btn--primary btn--block" id="login-btn" type="submit">دخول</button>
        </form>
        <div class="divider">حساب جديد؟</div>
        <button class="btn btn--ghost btn--block" data-act="goRegister">إنشاء حساب عميل</button>
      </div></div>
      ${demoPanel()}
    </div>`;
  };

  /* Demo entry points. Rendered only when no project is configured, i.e. this
     is the demo build: three ready accounts, one tap each, no sign-up. */
  function demoPanel() {
    if (!window.KXDemo) return '';
    const row = (role, label, phone) => `<button type="button" class="demo-item" data-act="demoLogin" data-role="${role}" style="font-family:inherit;color:inherit">
        <span class="avatar ${role === 'admin' ? 'avatar--admin' : role === 'technician' ? 'avatar--tech' : ''}">${esc(label.charAt(0))}</span>
        <span style="flex:1;text-align:right"><b>${esc(label)}</b><br>
          <small dir="ltr" style="display:inline-block;margin-top:2px">${esc(phone)} &nbsp;·&nbsp; demo</small></span>
        <span aria-hidden="true" style="color:#6C7A87;font-weight:700">←</span>
      </button>`;
    return `<div class="card" style="margin-top:12px"><div class="card-body">
      <h3 style="margin-bottom:4px">لو عايز تجرّب، جرّب:</h3>
      <p class="muted" style="margin-bottom:12px">اضغط على أي حساب من دول وهتدخل عليه على طول — أو اكتب رقم الموبايل والباسورد بتاعه في الفورم اللي فوق.</p>
      <div class="demo-list">
        ${row('customer', 'عميل', '01000000000')}
        ${row('technician', 'فني', '01000000002')}
        ${row('admin', 'مدير', '01000000004')}
      </div>
      <p class="hint" style="margin-top:10px">حسابات تجريبية للتجربة بس — الباسورد بتاعهم كله <b dir="ltr">demo</b>. بياناتها وهمية وبتتخزن على المتصفح ده، ومش بتوصل لبيانات العملاء الحقيقية.</p>
    </div></div>`;
  }

  V.onLogin = function () {
    const form = document.getElementById('login-form');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = document.getElementById('login-btn');
      const err = document.getElementById('login-err');
      err.hidden = true;
      btn.disabled = true; btn.textContent = 'بيدخل…';
      try {
        const user = await S.login(document.getElementById('phone').value.trim(), document.getElementById('password').value);
        toast('أهلًا ' + user.name);
        location.hash = user.role === 'admin' ? '#/admin' : user.role === 'technician' ? '#/tech' : '#/home';
      } catch (ex) {
        err.textContent = ex.message || 'مش قادر أدخل';
        err.hidden = false;
      } finally {
        btn.disabled = false; btn.textContent = 'دخول';
      }
    });
  };

  /* Registration is two steps: fill the form, then prove the email with a
     code. The account only exists after the code is right. */
  let pending = null;   // { phone, email, code, sent, form }

  V.register = function () {
    if (pending) {
      return `<div class="auth-wrap"><span class="mr-lang-slot" data-mr-lang-slot></span>
        <div class="auth-brand">
          <span class="brand-mark"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M14.5 6a4.5 4.5 0 0 0 5.6 5.6L11 20.7a2.8 2.8 0 0 1-4-4l9.1-9.1A4.5 4.5 0 0 0 14.5 6z"/></svg></span>
          <div><div class="auth-title">تأكيد الإيميل</div><div class="auth-sub">خطوة واحدة ويبقى حسابك جاهز</div></div>
        </div>
        <div class="card"><div class="card-body">
          <p class="muted" style="margin-bottom:6px">بعتنالك كود 6 أرقام على</p>
          <p style="font-weight:700;margin-bottom:14px" dir="ltr">${esc(pending.email)}</p>
          ${pending.mode === 'demo'
            ? `<div class="note-box small" style="margin-bottom:14px">وضع الديمو: مفيش إيميل فعلي — اضغط «تأكيد وإنشاء الحساب» والحساب هيتعمل على المتصفح ده بس.</div>`
            : pending.mode === 'server'
            ? `<div class="note-box small" style="margin-bottom:14px">الكود وصلك على الإيميل. لو مش لاقيه، بص في الـ Spam.</div>`
            : `<div class="note-box note-box--warn small" style="margin-bottom:14px">
                 وضع مؤقت: خدمة إرسال الكود من السيرفر (kx-otp) لسه مش متنشرة، فالكود ظاهر هنا: <b dir="ltr">${esc(pending.code || '—')}</b>
                 ${pending.sent ? '<br>واتبعت على الإيميل كمان.' : ''}
               </div>`}
          <div class="field"><label class="label" for="code-input">الكود</label>
            <input class="input code-input" id="code-input" inputmode="numeric" dir="ltr" maxlength="6" placeholder="123456" autocomplete="one-time-code"></div>
          <p class="field-error" id="code-err" hidden></p>
          <button class="btn btn--primary btn--block" id="code-btn">تأكيد وإنشاء الحساب</button>
          <div class="btn-row" style="margin-top:10px">
            <button class="btn btn--ghost btn--sm" id="code-resend">ابعت الكود تاني</button>
            <button class="btn btn--ghost btn--sm" id="code-back">تعديل البيانات</button>
          </div>
        </div></div>
      </div>`;
    }

    return `<div class="auth-wrap"><span class="mr-lang-slot" data-mr-lang-slot></span>
      <div class="auth-brand">
        <span class="brand-mark"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M14.5 6a4.5 4.5 0 0 0 5.6 5.6L11 20.7a2.8 2.8 0 0 1-4-4l9.1-9.1A4.5 4.5 0 0 0 14.5 6z"/></svg></span>
        <div><div class="auth-title">حساب جديد</div><div class="auth-sub">اطلب صيانة وتابعها من موبايلك</div></div>
      </div>
      <div class="card"><div class="card-body">
        <form id="reg-form">
          <div class="field"><label class="label" for="r-name">الاسم بالكامل</label>
            <input class="input" id="r-name" placeholder="مثال: منى حسن"></div>
          <div class="field"><label class="label" for="r-phone">رقم الموبايل</label>
            <input class="input" id="r-phone" inputmode="tel" placeholder="01xxxxxxxxx"></div>
          <div class="field"><label class="label" for="r-email">الإيميل</label>
            <input class="input" id="r-email" type="email" inputmode="email" dir="ltr" placeholder="name@example.com">
            <p class="hint" style="margin-top:6px">هيبعتلك كود 6 أرقام تتأكد بيه إن الإيميل بتاعك.</p></div>
          <div class="field"><label class="label" for="r-pass">كلمة المرور</label>
            <input class="input" id="r-pass" type="password" placeholder="6 حروف على الأقل"></div>
          <div class="field"><label class="label" for="r-addr">العنوان (اختياري)</label>
            <input class="input" id="r-addr" placeholder="الشارع والمنطقة"></div>
          <p class="field-error" id="reg-err" hidden></p>
          <button class="btn btn--primary btn--block" id="reg-btn" type="submit">إنشاء الحساب</button>
        </form>
        <div class="divider">عندك حساب؟</div>
        <button class="btn btn--ghost btn--block" data-act="goLogin">تسجيل الدخول</button>
      </div></div>
    </div>`;
  };

  V.onRegister = function () {
    const form = document.getElementById('reg-form');
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = document.getElementById('reg-btn');
        const err = document.getElementById('reg-err');
        err.hidden = true; btn.disabled = true; btn.textContent = 'بنبعت الكود…';
        const payload = {
          p_name: document.getElementById('r-name').value.trim(),
          p_phone: document.getElementById('r-phone').value.trim(),
          p_email: document.getElementById('r-email').value.trim(),
          p_password: document.getElementById('r-pass').value,
          p_address: document.getElementById('r-addr').value.trim() || null
        };
        try {
          const res = await window.KXOtp.start(payload);
          pending = { phone: payload.p_phone, email: res.email, mode: res.mode,
                      code: res.code || null, sent: res.sent, sendError: res.sendError,
                      form: payload };
          window.KXApp.render();
        } catch (ex) {
          err.textContent = ex.message; err.hidden = false;
          btn.disabled = false; btn.textContent = 'إنشاء الحساب';
        }
      });
      return;
    }

    const codeInput = document.getElementById('code-input');
    const codeErr = document.getElementById('code-err');
    const codeBtn = document.getElementById('code-btn');
    if (codeInput) codeInput.focus();

    codeBtn.addEventListener('click', async () => {
      codeErr.hidden = true; codeBtn.disabled = true; codeBtn.textContent = 'بنتأكد…';
      try {
        const res = await S.signupVerify(pending.phone, codeInput.value.trim());
        if (!res || !res.ok) {
          codeErr.textContent = (res && res.message) || 'الكود غير صحيح.';
          codeErr.hidden = false;
          codeBtn.disabled = false; codeBtn.textContent = 'تأكيد وإنشاء الحساب';
          return;
        }
        const user = res.user;
        pending = null;
        toast('تم إنشاء الحساب — أهلًا ' + user.name);
        location.hash = '#/home';
        window.KXApp.render();
      } catch (ex) {
        codeErr.textContent = ex.message; codeErr.hidden = false;
        codeBtn.disabled = false; codeBtn.textContent = 'تأكيد وإنشاء الحساب';
      }
    });

    document.getElementById('code-resend').addEventListener('click', async (e) => {
      const b = e.currentTarget;
      b.disabled = true; b.textContent = 'بنبعت…';
      try {
        const res = await window.KXOtp.start(pending.form);
        pending.mode = res.mode; pending.email = res.email;
        pending.code = res.code || null; pending.sent = res.sent; pending.sendError = res.sendError;
        toast(res.mode === 'server' ? 'بعتنالك كود جديد' : 'كود جديد جاهز');
        window.KXApp.render();
      } catch (ex) {
        toast(ex.message, 'err');
        b.disabled = false; b.textContent = 'ابعت الكود تاني';
      }
    });

    document.getElementById('code-back').addEventListener('click', () => {
      pending = null;
      window.KXApp.render();
    });
  };

  A.goRegister = () => { pending = null; location.hash = '#/register'; };
  A.goLogin = () => { location.hash = '#/login'; };
  A.demoLogin = async (d) => {
    try {
      const user = await S.demoLogin(d.role);
      toast('دخلت كـ' + user.name);
      location.hash = user.role === 'admin' ? '#/admin' : user.role === 'technician' ? '#/tech' : '#/home';
      window.KXApp.render();
    } catch (e) { toast(e.message || 'مش قادر أدخل', 'err'); }
  };
})();
