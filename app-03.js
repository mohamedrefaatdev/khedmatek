
/* js/email.js */
/* Signup codes. The code itself is created and stored by the database; this
   file only asks the server to issue it and hands the email over.

   Server path (default): the Supabase Edge Function kx-otp creates the code,
   emails it, and returns {ok, email} — the code never reaches this file.
   Browser path (fallback): used only while kx-otp is not deployed, so the
   site keeps working. In that mode the code IS in the response, which is why
   the code step shows it on screen and says so. Deploy kx-otp to close it. */
(function () {
  const cfg = window.KX_CONFIG || {};
  const mail = window.KX_EMAIL || {};
  const otp = window.KX_OTP || {};
  const ENDPOINT = 'https://api.emailjs.com/api/v1.0/email/send';
  const FN = cfg.SUPABASE_URL + (otp.FUNCTION_PATH || '/functions/v1/kx-otp');

  function configured() {
    return !!(mail.SERVICE_ID && mail.TEMPLATE_ID && mail.PUBLIC_KEY);
  }

  async function sendClientEmail(email, passcode) {
    if (!configured()) return { sent: false, reason: 'NOT_CONFIGURED' };
    const params = {};
    params[mail.VAR_EMAIL || 'email'] = email;
    params[mail.VAR_PASSCODE || 'passcode'] = passcode;
    params[mail.VAR_SITE || 'site'] = mail.SITE_NAME || '';
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_id: mail.SERVICE_ID,
          template_id: mail.TEMPLATE_ID,
          user_id: mail.PUBLIC_KEY,
          template_params: params
        })
      });
      if (!res.ok) {
        let detail = '';
        try { detail = (await res.text()).slice(0, 200); } catch (e) { /* ignore */ }
        return { sent: false, reason: 'HTTP_' + res.status, detail: detail };
      }
      return { sent: true };
    } catch (e) {
      return { sent: false, reason: 'NETWORK' };
    }
  }

  function otpError(message, code) {
    const e = new Error(message);
    e.code = code || 'OTP_ERROR';
    e.isOtpError = true;
    return e;
  }

  /* Ask the database for a code (fallback path). The response carries it. */
  async function clientPath(payload) {
    const res = await window.KXApi.rpc('kx_signup_start', payload);
    const delivery = await sendClientEmail(res.email, res.code);
    return {
      mode: 'client',
      email: res.email,
      code: res.code,
      sent: delivery.sent,
      sendError: delivery.reason
    };
  }

  async function start(payload) {
    if (!cfg.SUPABASE_URL) {
      const r = await window.KXDemo.rpc('kx_signup_start', payload);
      return { mode: 'demo', email: r.email, code: null, sent: false };
    }
    let res;
    try {
      res = await fetch(FN, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': cfg.SUPABASE_KEY,
          'Authorization': 'Bearer ' + cfg.SUPABASE_KEY
        },
        body: JSON.stringify(Object.assign({ action: 'start', site: mail.SITE_NAME || '' }, payload))
      });
    } catch (e) {
      if (otp.REQUIRE_SERVER) throw otpError('خدمة إرسال الكود مش متاحة دلوقتي. جرّب تاني بعد شوية.', 'OTP_UNAVAILABLE');
      return clientPath(payload);
    }

    let data = null;
    try { data = await res.json(); } catch (e) { data = null; }

    if (res.ok && data && data.ok) {
      return { mode: 'server', email: data.email, sent: true };
    }
    // 404 = the function is not deployed yet: keep the site working.
    if (res.status === 404) {
      if (otp.REQUIRE_SERVER) throw otpError('خدمة إرسال الكود لسه مش متنشرة.', 'OTP_NOT_DEPLOYED');
      return clientPath(payload);
    }
    if (data && (data.message || data.error)) {
      throw otpError(data.message || 'تعذّر إرسال الكود.', data.error);
    }
    if (otp.REQUIRE_SERVER) throw otpError('تعذّر إرسال الكود.', 'OTP_ERROR');
    return clientPath(payload);
  }

  async function verify(phone, code) {
    return window.KXStore.signupVerify(phone, code);
  }

  window.KXOtp = { start: start, verify: verify, configured: configured, sendClientEmail: sendClientEmail };
  window.KXEmail = { configured: configured, send: sendClientEmail, config: mail };
})();
