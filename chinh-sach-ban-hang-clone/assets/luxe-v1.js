(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Header state */
  const header = document.querySelector('.header');
  const onScroll = () => header.classList.toggle('is-scrolled', scrollY > 40);
  onScroll();
  addEventListener('scroll', onScroll, {passive: true});

  /* Staggered reveal */
  const groups = new Map();
  document.querySelectorAll('.reveal').forEach(el => {
    const parent = el.parentElement;
    const i = groups.get(parent) || 0;
    groups.set(parent, i + 1);
    el.style.setProperty('--d', (i * 0.12).toFixed(2) + 's');
  });
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      io.unobserve(e.target);
      e.target.querySelectorAll('[data-count]').forEach(count);
    });
  }, {threshold: 0.15, rootMargin: '0px 0px -40px 0px'}) : null;
  const show = el => { el.classList.add('in'); el.querySelectorAll('[data-count]').forEach(count); };
  document.querySelectorAll('.reveal').forEach(el => {
    if (!io || el.closest('.hero')) requestAnimationFrame(() => requestAnimationFrame(() => show(el)));
    else io.observe(el);
  });

  /* Count-up numbers */
  function count(el) {
    const end = +el.dataset.count;
    if (reduce || !end) return;
    const dur = 1400, t0 = performance.now();
    const tick = t => {
      const p = Math.min(1, (t - t0) / dur);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /* Panorama parallax */
  const pano = document.querySelector('.panorama-media img');
  if (pano && !reduce) {
    const sec = pano.closest('.panorama');
    let ticking = false;
    const move = () => {
      const r = sec.getBoundingClientRect();
      const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
      pano.style.transform = `translate3d(0, ${(p * 60).toFixed(1)}px, 0) scale(1.05)`;
      ticking = false;
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(move); } }, {passive: true});
    move();
  }

  /* Payment tabs */
  const list = document.querySelector('.plan-tabs');
  if (!list) return;
  const tabs = [...list.querySelectorAll('[data-plan]')];
  const panels = tabs.map(t => document.getElementById(t.dataset.plan));
  list.setAttribute('role', 'tablist');
  function select(tab, focus = false) {
    tabs.forEach((item, i) => {
      const active = item === tab;
      item.setAttribute('aria-selected', String(active));
      item.tabIndex = active ? 0 : -1;
      panels[i].hidden = !active;
      if (active) {
        panels[i].classList.remove('is-entering');
        void panels[i].offsetWidth;
        panels[i].classList.add('is-entering');
      }
    });
    if (focus) tab.focus({preventScroll: true});
  }
  tabs.forEach((tab, i) => {
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panels[i].id);
    panels[i].setAttribute('role', 'tabpanel');
    panels[i].tabIndex = 0;
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', e => {
      const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'];
      if (!keys.includes(e.key)) return;
      e.preventDefault();
      const dir = (e.key === 'ArrowRight' || e.key === 'ArrowDown') ? 1 : -1;
      const next = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : (i + dir + tabs.length) % tabs.length;
      select(tabs[next], true);
    });
  });
  select(tabs[0]);
})();
