
/* js/api.js */
/* The only door to the database: PostgREST RPC calls. No table reads. */
(function () {
  const cfg = window.KX_CONFIG;

  class ApiError extends Error {
    constructor(message, code, hint) {
      super(message);
      this.name = 'ApiError';
      this.code = code || hint || 'ERROR';
    }
  }

  async function rpc(fn, params) {
    const body = params || {};
    /* No project configured = demo build: every call is answered by the local
       demo backend instead of the network. */
    /* Two kinds of session can be open at once: a real one from the database,
       and a demo one whose token starts with "demo-". Demo calls never leave
       the browser, so the sample accounts keep working even when a real
       project is configured. */
    const isDemoSession = body && typeof body.p_token === 'string' && body.p_token.indexOf('demo-') === 0;
    if (!cfg.SUPABASE_URL || isDemoSession) {
      if (!window.KXDemo) throw new ApiError('النسخة دي محتاجة إعداد الاتصال بقاعدة البيانات.', 'NO_BACKEND');
      return window.KXDemo.rpc(fn, body);
    }
    let res;
    try {
      res = await fetch(cfg.SUPABASE_URL + '/rest/v1/rpc/' + fn, {
        method: 'POST',
        headers: {
          'apikey': cfg.SUPABASE_KEY,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(body)
      });
    } catch (e) {
      throw new ApiError('مش قادر أوصل للسيرفر. اتأكد من الإنترنت وجرّب تاني.', 'NETWORK');
    }

    const text = await res.text();
    let data = null;
    if (text) { try { data = JSON.parse(text); } catch (e) { data = null; } }

    if (!res.ok) {
      const msg = (data && (data.message || data.error_description || data.error)) || ('خطأ ' + res.status);
      const code = (data && (data.hint || data.code)) || ('HTTP_' + res.status);
      // A missing RPC means the SQL migrations were not run on this project yet.
      if (code === 'PGRST202' || /could not find the function/i.test(msg)) {
        throw new ApiError('قاعدة البيانات محتاجة تحديث — شغّل ملفات migration في Supabase SQL Editor.', 'DB_OUTDATED');
      }
      throw new ApiError(msg, code, data && data.hint);
    }
    return data;
  }

  window.KXApi = { rpc, ApiError };
})();
