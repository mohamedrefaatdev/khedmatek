
/* js/config.js */
/* خدمتك — connection settings. Replace these two values with your own
   Supabase project URL and publishable (anon) key if you move the project. */
/* DEMO BUILD: the two values below are intentionally empty, so the app runs on
   the built-in demo backend (js/demo-backend.js) with sample data kept in the
   visitor's browser. To connect a real project, paste the project URL and the
   publishable (anon) key here — never the service_role key — then run the SQL
   migrations and deploy the kx-otp function. That is the whole switch. */
window.KX_CONFIG = {
  SUPABASE_URL: '',
  SUPABASE_KEY: ''
};

/* ---- EmailJS: the three values that switch signup email verification on ---
   Fill these three and codes start going out by email. Leave them empty and
   the site still works: the code is shown on screen instead of emailed, so
   nothing breaks while the account is being set up. */
window.KX_EMAIL = {
  SERVICE_ID:  '',   // EmailJS → Email Services → your service → Service ID
  TEMPLATE_ID: '',   // EmailJS → Email Templates → your template → Template ID
  PUBLIC_KEY:  '',   // EmailJS → Account → General → Public Key
  VAR_EMAIL:    'email',     // the template's "To Email" variable
  VAR_PASSCODE: 'passcode'   // the variable that carries the 6-digit code
};

/* ---- كود التسجيل: يتولد ويتبعت من السيرفر -------------------------------
   الدالة السحابية kx-otp هي اللي بتعمل الكود وتبعته، والمتصفح مايشوفهوش.
   REQUIRE_SERVER: true = لو الدالة لسه مش متنشرة، الموقع يرجع للمسار القديم
   (الكود يظهر على الشاشة) بدل ما يقف. خليها true بعد ما تنشر الدالة. */
window.KX_OTP = {
  FUNCTION_PATH: '/functions/v1/kx-otp',
  REQUIRE_SERVER: true
};

