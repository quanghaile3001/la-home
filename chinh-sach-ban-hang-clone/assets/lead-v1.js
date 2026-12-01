(() => {
  const form = document.getElementById('lead-form');
  const button = document.getElementById('lead-submit');
  const status = document.getElementById('lead-status');
  const endpoint = new URL(form.getAttribute('action'), location.href);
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
        body:JSON.stringify({...fields, csrf, request_id:requestId})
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
