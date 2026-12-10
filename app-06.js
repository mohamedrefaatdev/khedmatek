/* js/views-landing.js */
/* Public landing page: the first thing a visitor sees. It introduces the
   platform; signing in happens behind the header button. */
(function () {
  const { esc, ICONS } = window.KX;
  const V = window.KXViews = window.KXViews || {};

  const CSS = `
  .lp{background:#F6F4EE;color:#15212B;min-height:100vh;font-family:"SF Arabic","Geeza Pro","Segoe UI",Tahoma,Arial,sans-serif}
  .lp *{box-sizing:border-box}
  .lp-wrap{max-width:1080px;margin:0 auto;padding:0 18px}
  .lp-head{position:sticky;top:0;z-index:20;background:rgba(246,244,238,.92);backdrop-filter:blur(10px);border-bottom:1px solid #E7E2D7}
  .lp-head-in{display:flex;align-items:center;gap:14px;height:64px}
  .lp-brand{display:flex;align-items:center;gap:10px;text-decoration:none;color:inherit}
  .lp-mark{width:38px;height:38px;border-radius:12px;background:#0F5F52;color:#fff;display:grid;place-items:center}
  .lp-mark svg{width:20px;height:20px}
  .lp-name{font-weight:800;font-size:18px;line-height:1.1;color:#12294a}
  .lp-sub{font-size:11px;color:#6C7A87}
  .lp-nav{display:none;gap:22px;margin-inline-start:auto}
  .lp-nav button{background:none;border:0;padding:0;color:#3D4C59;font:inherit;font-size:14px;font-weight:600;cursor:pointer}
  .lp-nav button:hover{color:#0F5F52}
  .lp-flink{background:none;border:0;padding:0;color:#DCE6EF;font:inherit;cursor:pointer;margin-inline-start:16px}
  .lp-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;border-radius:12px;padding:11px 18px;font-weight:700;font-size:14px;text-decoration:none;border:1px solid transparent;cursor:pointer}
  .lp-btn--primary{background:#0F5F52;color:#fff}
  .lp-btn--primary:hover{background:#0B4A40}
  .lp-btn--ghost{background:#fff;color:#0F5F52;border-color:#CFDCD7}
  .lp-btn--ghost:hover{border-color:#0F5F52}
  .lp-head .lp-btn{margin-inline-start:auto}
  .lp-hero{padding:52px 0 40px;background:radial-gradient(900px 380px at 80% -10%,#E6F1ED 0%,rgba(246,244,238,0) 70%)}
  .lp-hero h1{font-size:34px;line-height:1.25;margin:0 0 14px;color:#12294a;letter-spacing:-.3px}
  .lp-hero h1 span{color:#0F5F52}
  .lp-lead{font-size:16px;line-height:1.8;color:#4B5D73;max-width:620px;margin:0 0 22px}
  .lp-hero-cta{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:22px}
  .lp-chips{display:flex;gap:8px;flex-wrap:wrap;list-style:none;padding:0;margin:0}
  .lp-chips li{background:#fff;border:1px solid #E7E2D7;border-radius:99px;padding:7px 13px;font-size:12.5px;color:#3D4C59;display:flex;align-items:center;gap:6px}
  .lp-chips svg{width:14px;height:14px;color:#0F5F52;flex:0 0 auto}
  .lp-sec{padding:44px 0}
  .lp-sec--tint{background:#F1F8F5;border-block:1px solid #E3EDE8}
  .lp-eyebrow{font-size:12px;font-weight:800;color:#0F5F52;letter-spacing:.4px;margin:0 0 8px}
  .lp-sec h2{font-size:25px;margin:0 0 10px;color:#12294a;line-height:1.35}
  .lp-sec p.lp-intro{color:#4B5D73;font-size:15px;line-height:1.8;margin:0 0 24px;max-width:680px}
  .lp-grid{display:grid;gap:14px}
  .lp-card{background:#fff;border:1px solid #E7E2D7;border-radius:16px;padding:18px}
  .lp-card h3{margin:0 0 6px;font-size:16px;color:#12294a}
  .lp-card p{margin:0;color:#4B5D73;font-size:13.5px;line-height:1.75}
  .lp-ico{width:38px;height:38px;border-radius:12px;background:#E6F1ED;color:#0F5F52;display:grid;place-items:center;margin-bottom:12px}
  .lp-ico svg{width:19px;height:19px}
  .lp-steps{display:grid;gap:12px;counter-reset:s}
  .lp-step{display:flex;gap:12px;background:#fff;border:1px solid #E7E2D7;border-radius:14px;padding:14px 16px}
  .lp-step b{flex:0 0 30px;height:30px;border-radius:9px;background:#0F5F52;color:#fff;display:grid;place-items:center;font-size:14px}
  .lp-step div{font-size:13.5px;color:#3D4C59;line-height:1.7}
  .lp-step div b{background:none;color:#12294a;display:block;height:auto;width:auto;border-radius:0;font-size:14.5px;margin-bottom:2px}
  .lp-cta{background:#0F5F52;color:#fff;padding:38px 0}
  .lp-cta h2{color:#fff;margin:0 0 8px;font-size:23px}
  .lp-cta p{color:#D7E8E2;margin:0 0 18px;font-size:14.5px}
  .lp-cta .lp-btn--primary{background:#fff;color:#0F5F52}
  .lp-foot{background:#12294a;color:#B9C7D6;padding:26px 0;font-size:12.5px}
  .lp-foot-in{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between}
  .lp-foot a{color:#DCE6EF;text-decoration:none;margin-inline-start:16px}
  .lp-note{font-size:12px;color:#8FA5C0;margin-top:8px}
  @media(min-width:760px){
    .lp-nav{display:flex}
    .lp-head .lp-btn{margin-inline-start:0}
    .lp-hero{padding:76px 0 60px}
    .lp-hero h1{font-size:44px}
    .lp-lead{font-size:17px}
    .lp-grid--3{grid-template-columns:repeat(3,1fr)}
    .lp-grid--2{grid-template-columns:repeat(2,1fr)}
    .lp-grid--4{grid-template-columns:repeat(4,1fr)}
    .lp-steps{grid-template-columns:repeat(2,1fr)}
    .lp-sec{padding:60px 0}
    .lp-sec h2{font-size:30px}
  }`;

  const svc = [
    ['غسالات', 'لا تدور، تسريب، صوت عالي — الفني بيجي بالقطع الشائعة.'],
    ['ثلاجات', 'لا تبرد أو بتجمّد زيادة. كشف وتقرير قبل أي شغل.'],
    ['تكييفات', 'شحن فريون، صيانة دورية، تسريب مياه من الوحدة.'],
    ['سخانات', 'لا تسخن أو بتفصل. أمان الأول قبل التصليح.']
  ];

  const steps = [
    ['اطلب من الموبايل', 'اختار نوع الجهاز، اكتب المشكلة، وحدد اليوم والساعة اللي تناسبك.'],
    ['حددنا رسوم الكشف', 'السعر بيظهر قبل التأكيد، بتدفعه مرة واحدة وبيتخصم من الشغل.'],
    ['بنبعت فني متاح', 'الإدارة بتسند الطلب لفني فاضي في نفس الموعد — مفيش تعارض مواعيد.'],
    ['توافق على التكلفة', 'الفني بيعاين ويبعت التكلفة، ومش بيبدأ شغل غير لما توافق إنت.'],
    ['تابع لحد الإغلاق', 'كل خطوة مسجلة: في الطريق، وصل، خلص، ودفعت. والطلب بيتقفل بعد رضاك.']
  ];

  const roles = [
    ['للعميل', 'يطلب، يتابع، يوافق على التكلفة، ويدفع — كله من صفحة واحدة.'],
    ['للفني', 'يشوف الطلبات المسندة له بس، ويحدّث الحالة خطوة بخطوة.'],
    ['للإدارة', 'إسناد الطلبات، متابعة المتأخر، مراجعة التحويلات، وتقارير التحصيل.']
  ];

  window.KXActions = window.KXActions || {};
  window.KXActions.lpGo = function (d) {
    const el = d.to ? document.getElementById(d.to) : null;
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  V.landing = function () {
    return `<style>${CSS}</style>
    <div class="lp">
      <header class="lp-head"><div class="lp-wrap lp-head-in">
        <a class="lp-brand" href="#/">
          <span class="lp-mark">${ICONS.wrench}</span>
          <span><span class="lp-name">خدمتك</span><div class="lp-sub">صيانة منزلية موثوقة</div></span>
        </a>
        <nav class="lp-nav">
          <button type="button" data-act="lpGo" data-to="how">إزاي بتشتغل</button>
          <button type="button" data-act="lpGo" data-to="services">الخدمات</button>
        </nav>
        <span class="mr-lang-slot" data-mr-lang-slot></span><a class="lp-btn lp-btn--primary" href="#/login">دخول / سجّل</a>
      </div></header>

      <section class="lp-hero"><div class="lp-wrap">
        <h1>الفني بيوصلك، <span>والسعر قبل الشغل.</span></h1>
        <p class="lp-lead">خدمتك بتوصّلك بفني موثوق لباب بيتك: رسوم كشف معلنة، وتكلفة إصلاح
          مش بتتدفع غير لما توافق عليها. كل خطوة في الطلب بتشوفها قدامك من الموبايل.</p>
        <div class="lp-hero-cta">
          <a class="lp-btn lp-btn--primary" href="#/login">دخول / سجّل</a>
          <a class="lp-btn lp-btn--ghost" href="#/login">جرّب البرنامج بحساب ديمو</a>
        </div>
        <ul class="lp-chips">
          <li>${ICONS.check} سعر الكشف قبل الحجز</li>
          <li>${ICONS.check} موافقتك على التكلفة</li>
          <li>${ICONS.check} فني واحد مسؤول عن طلبك</li>
        </ul>
      </div></section>

      <section class="lp-sec lp-sec--tint" id="how"><div class="lp-wrap">
        <p class="lp-eyebrow">إزاي بتشتغل</p>
        <h2>من الطلب لحد إغلاقه، في خطوات واضحة</h2>
        <p class="lp-intro">مفيش مكالمات ولا أسعار بتتقال على الباب. الطلب بيمشي في مسار ثابت،
          والفني مش بيبدأ شغل قبل موافقتك على التكلفة.</p>
        <div class="lp-steps">
          ${steps.map((s, i) => `<div class="lp-step"><b>${i + 1}</b><div><b>${esc(s[0])}</b>${esc(s[1])}</div></div>`).join('')}
        </div>
      </div></section>

      <section class="lp-sec" id="services"><div class="lp-wrap">
        <p class="lp-eyebrow">الخدمات</p>
        <h2>أجهزة البيت اللي بتقف</h2>
        <p class="lp-intro">بنغطي الأجهزة الأساسية اللي بتعطّل يومك، بفنيين متخصصين في كل نوع.</p>
        <div class="lp-grid lp-grid--4">
          ${svc.map(s => `<div class="lp-card"><div class="lp-ico">${ICONS.wrench}</div>
            <h3>${esc(s[0])}</h3><p>${esc(s[1])}</p></div>`).join('')}
        </div>
      </div></section>

      <section class="lp-cta"><div class="lp-wrap">
        <h2>جرّبها بنفسك من غير تسجيل</h2>
        <p>تلات حسابات جاهزة — عميل وفني ومدير — تدخل بأي واحد فيهم وتشوف البرنامج شغال.</p>
        <a class="lp-btn lp-btn--primary" href="#/login">ادخل على البرنامج</a>
      </div></section>

      <footer class="lp-foot"><div class="lp-wrap lp-foot-in">
        <div>
          <div>خدمتك — منصة صيانة منزلية</div>
          <div class="lp-note">النسخة دي نسخة تجريبية للتجربة، وبياناتها وهمية.</div>
        </div>
        <div><button type="button" class="lp-flink" data-act="lpGo" data-to="how">إزاي بتشتغل</button><button type="button" class="lp-flink" data-act="lpGo" data-to="services">الخدمات</button><a href="#/login">دخول / سجّل</a></div>
      </div></footer>
    </div>`;
  };
})();
