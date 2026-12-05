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

  /* Payment: tabs on wide screens, accordion on phones (<=640px) */
  const list = document.querySelector('.plan-tabs');
  if (!list) return;
  const stage = document.querySelector('.plan-stage');
  const tabs = [...list.querySelectorAll('[data-plan]')];
  const panels = tabs.map(t => document.getElementById(t.dataset.plan));
  const phone = matchMedia('(max-width:640px)');
  let current = 0;
  let accordion = false;

  function animate(panel) {
    panel.classList.remove('is-entering');
    void panel.offsetWidth;
    panel.classList.add('is-entering');
  }

  /* Tab mode */
  function select(index, focus = false) {
    current = index;
    tabs.forEach((tab, i) => {
      const active = i === index;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      panels[i].hidden = !active;
      if (active) animate(panels[i]);
    });
    if (focus) tabs[index].focus({preventScroll: true});
  }

  /* Accordion mode: one item open at a time, tapping the open one closes it */
  function toggle(index) {
    const opening = panels[index].hidden;
    tabs.forEach((tab, i) => {
      const open = opening && i === index;
      tab.setAttribute('aria-expanded', String(open));
      panels[i].hidden = !open;
    });
    if (!opening) return;
    current = index;
    animate(panels[index]);
    /* Closing an item above can pull this one off screen: bring its title back under the header */
    const top = tabs[index].getBoundingClientRect().top;
    const headerH = (header && header.offsetHeight) || 70;
    if (top < headerH + 8 || top > innerHeight * 0.6) {
      scrollBy({top: top - headerH - 12, behavior: reduce ? 'auto' : 'smooth'});
    }
  }

  function layout() {
    accordion = phone.matches;
    list.classList.toggle('is-accordion', accordion);
    if (accordion) {
      list.removeAttribute('role');
      tabs.forEach((tab, i) => {
        tab.after(panels[i]);
        tab.removeAttribute('role');
        tab.removeAttribute('aria-selected');
        tab.tabIndex = 0;
        tab.setAttribute('aria-expanded', String(i === current));
        tab.setAttribute('aria-controls', panels[i].id);
        panels[i].setAttribute('role', 'region');
        panels[i].removeAttribute('tabindex');
        panels[i].hidden = i !== current;
      });
    } else {
      list.setAttribute('role', 'tablist');
      tabs.forEach((tab, i) => {
        stage.append(panels[i]);
        tab.setAttribute('role', 'tab');
        tab.removeAttribute('aria-expanded');
        tab.setAttribute('aria-controls', panels[i].id);
        panels[i].setAttribute('role', 'tabpanel');
        panels[i].tabIndex = 0;
      });
      select(current);
    }
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => accordion ? toggle(i) : select(i));
    tab.addEventListener('keydown', e => {
      if (accordion) return;
      const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'];
      if (!keys.includes(e.key)) return;
      e.preventDefault();
      const dir = (e.key === 'ArrowRight' || e.key === 'ArrowDown') ? 1 : -1;
      const next = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : (i + dir + tabs.length) % tabs.length;
      select(next, true);
    });
  });
  layout();
  phone.addEventListener ? phone.addEventListener('change', layout) : phone.addListener(layout);
})();
