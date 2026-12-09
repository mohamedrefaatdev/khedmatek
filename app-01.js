
/* js/config.js */
/* خدمتك — connection settings. Replace these two values with your own
   Supabase project URL and publishable (anon) key if you move the project. */
/* The real project: sign-ups, orders and payments live here. The key below is
   the publishable (anon) key, which is meant to be public; the secret/service
   key must never appear in this file. The sample one-tap accounts do NOT use
   this project: they stay in the browser (js/demo-backend.js) so the site can
   be tried without touching real data. Leave both values empty to run the
   whole site on the browser demo alone. */
window.KX_CONFIG = {
  SUPABASE_URL: 'https://cpasqrrvjropaacymjip.supabase.co',
  SUPABASE_KEY: 'sb_publishable_REUf_ho_tTvDEtYdukOPjg_V_OLuMf8'
};

/* ---- EmailJS: the three values that switch signup email verification on ---
   Fill these three and codes start going out by email. Leave them empty and
   the site still works: the code is shown on screen instead of emailed, so
   nothing breaks while the account is being set up. */
window.KX_EMAIL = {
  SERVICE_ID:  'service_4h1i8lc',   // EmailJS → Email Services → your service → Service ID
  TEMPLATE_ID: 'template_ma170hf',   // EmailJS → Email Templates → your template → Template ID
  PUBLIC_KEY:  'x1SIixrXLey6NaQaI',   // EmailJS → Account → General → Public Key
  VAR_EMAIL:    'email',     // the template's "To Email" variable
  VAR_PASSCODE: 'passcode',  // the variable that carries the 6-digit code
  VAR_SITE:     'site',      // the site name that appears in the email
  SITE_NAME:    'خدمتك'      // what this site signs its emails with
};

/* ---- كود التسجيل: يتولد ويتبعت من السيرفر -------------------------------
   الدالة السحابية kx-otp هي اللي بتعمل الكود وتبعته، والمتصفح مايشوفهوش.
   REQUIRE_SERVER: true = لو الدالة لسه مش متنشرة، الموقع يرجع للمسار القديم
   (الكود يظهر على الشاشة) بدل ما يقف. خليها true بعد ما تنشر الدالة. */
window.KX_OTP = {
  FUNCTION_PATH: '/functions/v1/kx-otp',
  /* false = if the kx-otp function is not deployed, the site asks the database
     for the code and sends the email from the page (EmailJS). The code is then
     shown on screen as a fallback. Set this to true only after you deploy
     kx-otp, so the code never reaches the browser. */
  REQUIRE_SERVER: true
};
