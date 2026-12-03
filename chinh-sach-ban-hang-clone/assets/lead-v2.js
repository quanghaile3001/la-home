(() => {
  const form = document.getElementById('lead-form');
  const button = document.getElementById('lead-submit');
  const status = document.getElementById('lead-status');
  const endpoint = new URL(form.getAttribute('action'), location.href);

  /* Nguồn truy cập (UTM): lấy từ URL, nhớ 30 ngày, lượt có UTM mới nhất được ưu tiên */
  const TRACK_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid'];
  const STORE = 'lahome_csbh_utm';
  const MAX_AGE = 30 * 24 * 3600 * 1000;
  function readTracking() {
    const params = new URLSearchParams(location.search);
    const fromUrl = {};
    TRACK_KEYS.forEach(k => { const v = params.get(k); if (v) fromUrl[k] = v.slice(0, 200); });
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(STORE) || 'null'); } catch (e) {}
    if (saved && Date.now() - (saved.t || 0) > MAX_AGE) saved = null;
    if (Object.keys(fromUrl).length) {
      saved = {t: Date.now(), data: {...fromUrl, landing_page: location.href.slice(0, 500), referrer: document.referrer.slice(0, 500)}};
      try { localStorage.setItem(STORE, JSON.stringify(saved)); } catch (e) {}
    }
    if (saved) return saved.data;
    return {landing_page: location.href.slice(0, 500), referrer: document.referrer.slice(0, 500)};
  }
  const tracking = readTracking();

  let csrf = '';
  let busy = false;
  let requestId = crypto.randomUUID();
  let lastPayload = '';
  async function init() {
    const response = await fetch(endpoint, {credentials:'same-origin', cache:'no-store', headers:{Accept:'application/json'}});
    const data = await response.json();
    if (!response.ok || !data.ok || !data.csrf) throw new Error(data.message || 'Chưa kết nối được. Vui lòng thử lại hoặc gọi 0825 128 128.');
    csrf = data.csrf;
  }
  init().catch(() => {});
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy || !form.reportValidity()) return;
    busy = true;
    button.disabled = true;
    button.textContent = 'Đang gửi thông tin...';
    status.textContent = '';
    try {
      if (!csrf) await init();
      const fields = Object.fromEntries(new FormData(form));
      const content = JSON.stringify(fields);
      if (lastPayload && lastPayload !== content) requestId = crypto.randomUUID();
      lastPayload = content;
      const response = await fetch(endpoint, {
        method:'POST', credentials:'same-origin', cache:'no-store',
        headers:{'Content-Type':'application/json', Accept:'application/json'},
        body:JSON.stringify({...tracking, ...fields, csrf, request_id:requestId})
      });
      const result = await response.json();
      if (!response.ok || !result.ok) {
        if (response.status === 403) csrf = '';
        throw new Error(result.message || 'Chưa gửi được thông tin. Vui lòng thử lại hoặc gọi 0825 128 128.');
      }
      status.textContent = 'Đã ghi nhận thông tin của bạn. Mã đăng ký: ' + result.id + '.';
      form.reset();
      lastPayload = '';
      requestId = crypto.randomUUID();
    } catch (error) {
      status.textContent = error instanceof TypeError ? 'Kết nối bị gián đoạn. Vui lòng thử lại hoặc gọi 0825 128 128.' : error.message;
    } finally {
      busy = false;
      button.disabled = false;
      button.textContent = 'Đăng ký tư vấn';
    }
  });
})();
