(() => {
  'use strict';
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add('js');

  /* ===== Editable: words for the typing animation ===== */
  const WORDS = ['Cardiac Rehabilitation', 'Pulmonary Rehabilitation', 'Surgical Rehabilitation', 'ICU Management'];

  /* ===== Loader ===== */
  const hide = () => $('#loader').classList.add('done');
  addEventListener('load', hide);
  setTimeout(hide, 2000); // safety net

  /* ===== Theme (remembered when storage is allowed) ===== */
  const setTheme = (t) => {
    root.dataset.theme = t;
    $('#theme').setAttribute('aria-label', `Switch to ${t === 'dark' ? 'light' : 'dark'} theme`);
  };
  let saved; try { saved = localStorage.getItem('theme'); } catch (e) {}
  setTheme(saved || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  $('#theme').addEventListener('click', () => {
    const t = root.dataset.theme === 'dark' ? 'light' : 'dark';
    setTheme(t); try { localStorage.setItem('theme', t); } catch (e) {}
  });

  /* ===== Mobile menu ===== */
  const menu = $('#menu'), burger = $('#burger');
  const toggle = (open) => { menu.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); };
  burger.addEventListener('click', () => toggle(!menu.classList.contains('open')));
  menu.addEventListener('click', () => toggle(false));
  addEventListener('keydown', (e) => e.key === 'Escape' && toggle(false));

  /* ===== Scroll progress, active link, back to top ===== */
  const links = $$('#menu a'), sections = links.map((a) => $(a.getAttribute('href')));
  const onScroll = () => {
    const max = root.scrollHeight - innerHeight;
    $('#progress').style.transform = `scaleX(${max ? scrollY / max : 0})`;
    $('#top').classList.toggle('show', scrollY > 500);
    let current = -1;
    sections.forEach((s, i) => { if (s.getBoundingClientRect().top <= 160) current = i; });
    if (max - scrollY < 4) current = sections.length - 1;
    links.forEach((a, i) => a.classList.toggle('active', i === current));
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  $('#top').addEventListener('click', () => scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }));

  /* ===== Scroll reveal and counters ===== */
  const count = (el) => {
    const end = +el.dataset.count, start = performance.now();
    const step = (now) => {
      const p = Math.max(0, Math.min((now - start) / 1200, 1));
      el.textContent = Math.round(end * p);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const items = $$('h2, .card, .neu, .about-photo, .chips');
  if ('IntersectionObserver' in window) {
    const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      const n = e.target.querySelector('[data-count]');
      if (n && !calm) count(n);
      seen.unobserve(e.target);
      // drop the reveal styles afterwards so hover effects work normally
      setTimeout(() => e.target.classList.remove('reveal', 'in'), 900);
    }), { threshold: 0.12 });
    items.forEach((el) => { el.classList.add('reveal'); seen.observe(el); });
  }

  /* ===== Typing animation ===== */
  if (!calm) {
    let w = 0, n = WORDS[0].length, dir = -1;
    const type = () => {
      n += dir;
      $('#typed').textContent = WORDS[w].slice(0, n);
      let wait = dir > 0 ? 80 : 40;
      if (dir > 0 && n === WORDS[w].length) { dir = -1; wait = 1800; }
      else if (dir < 0 && n === 0) { dir = 1; w = (w + 1) % WORDS.length; wait = 300; }
      setTimeout(type, wait);
    };
    setTimeout(type, 2000);
  }

  /* ===== Ripple ===== */
  $$('.btn, .icon-btn').forEach((b) => b.addEventListener('pointerdown', (e) => {
    const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height), s = document.createElement('span');
    s.className = 'ripple';
    s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
    b.style.position = b.style.position || 'relative'; b.style.overflow = 'hidden';
    b.appendChild(s); setTimeout(() => s.remove(), 600);
  }));

  /* ===== CV lightbox ===== */
  const box = $('#lightbox');
  $('#preview').addEventListener('click', () => box.showModal());
  box.addEventListener('click', (e) => { if (e.target.tagName !== 'IMG') box.close(); });

  /* ===== Contact form: opens the visitor's email app (GitHub Pages has no server) ===== */
  $('#form').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    location.href = 'mailto:Kajaltrivedi5925@gmail.com?subject=' + encodeURIComponent('Website enquiry from ' + f.get('name')) +
      '&body=' + encodeURIComponent(f.get('message') + '\n\nReply to: ' + f.get('email'));
    $('#status').textContent = 'If no email app opened, write to Kajaltrivedi5925@gmail.com.';
  });

  $('#year').textContent = new Date().getFullYear();
})();
