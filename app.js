(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- 3D ring ---------- */
  const ids = [2, 24, 61, 33, 14, 65, 95, 49, 116, 19, 63, 37, 110, 76, 59, 27];
  const stage = $('#ring') || document.createElement('div');
  const n = ids.length;
  let radius = 0;
  if ($('#ring')) ids.forEach((id, i) => {
    const c = document.createElement('div');
    c.className = 'ring__card';
    c.dataset.n = 'ai_' + String(id).padStart(3, '0');
    c.innerHTML = `<img src="img/s${id}.jpg" alt="" ${i > 5 ? 'loading="lazy"' : ''} decoding="async">`;
    stage.appendChild(c);
  });
  const cards = $$('.ring__card', stage);
  function layout() {
    const w = stage.offsetWidth;
    radius = Math.round((w * 1.08) / (2 * Math.tan(Math.PI / n)));
    cards.forEach((c, i) => {
      c.style.transform = `rotateY(${(360 / n) * i}deg) translateZ(${radius}px)`;
    });
  }
  layout();
  addEventListener('resize', layout);

  let rot = 0, tiltX = -8, tx = -8, ty = 0, my = 0, scrollBoost = 0, lastY = scrollY;
  if (fine) addEventListener('mousemove', e => {
    tx = -8 + (e.clientY / innerHeight - .5) * -10;
    ty = (e.clientX / innerWidth - .5) * 14;
  });
  addEventListener('scroll', () => {
    const d = scrollY - lastY; lastY = scrollY;
    scrollBoost += d * 0.04;
  }, { passive: true });

  /* ---------- marquee rows (drift + scroll) ---------- */
  const rows = $$('.row').map(r => {
    const t = $('.row__track', r);
    t.innerHTML += t.innerHTML; // duplicate for loop
    return { t, speed: parseFloat(r.dataset.speed), x: 0 };
  });

  /* ---------- horizontal series ---------- */
  const series = $('#series'), track = $('#seriesTrack');

  function frame() {
    // ring
    scrollBoost *= 0.92;
    rot -= (reduce ? 0 : 0.12) + scrollBoost;
    tiltX += (tx - tiltX) * 0.05;
    my += (ty - my) * 0.05;
    if ($('#ring') && scrollY < innerHeight * 1.2)
      stage.style.transform = `translateZ(-${radius}px) rotateX(${tiltX}deg) rotateY(${rot + my}deg)`;

    // rows
    rows.forEach(r => {
      const half = r.t.scrollWidth / 2;
      r.x -= reduce ? 0 : r.speed + scrollBoost * 0.6 * Math.sign(r.speed);
      if (r.x < -half) r.x += half;
      if (r.x > 0) r.x -= half;
      r.t.style.transform = `translate3d(${r.x}px,0,0)`;
    });

    // series
    const rect = series ? series.getBoundingClientRect() : {top:1e9,bottom:-1};
    if (series && rect.top < innerHeight && rect.bottom > 0) {
      const total = series.offsetHeight - innerHeight;
      const p = Math.min(1, Math.max(0, -rect.top / total));
      const dist = track.scrollWidth - innerWidth;
      track.style.transform = `translate3d(${-p * dist}px,0,0)`;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  /* ---------- nav ---------- */
  const nav = $('.nav');
  addEventListener('scroll', () => nav.classList.toggle('is-scrolled', scrollY > 40), { passive: true });

  /* ---------- reveal ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  $$('.reveal').forEach((el, i) => { el.style.transitionDelay = (i % 4) * 80 + 'ms'; io.observe(el); });

  /* ---------- videos: load & play only when visible ---------- */
  const vio = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) {
      if (!v.src) { v.src = v.dataset.src; v.preload = 'auto'; }
      if (!reduce) v.play().catch(() => {});
    } else if (v.src) v.pause();
  }), { rootMargin: '200px 0px' });
  $$('video[data-src]').forEach(v => vio.observe(v));

  /* ---------- guess flip ---------- */
  $$('.flip').forEach(f => f.addEventListener('click', () => f.classList.toggle('is-on')));

  /* ---------- tabs ---------- */
  const tabs = $('.tabs') || document.createElement('div');
  function setTab(name) {
    $$('.tabs__btn').forEach(b => b.classList.toggle('is-on', b.dataset.tab === name));
    $$('.tabpane').forEach(p => p.classList.toggle('is-on', p.dataset.pane === name));
    tabs.classList.toggle('is-film', name === 'film');
  }
  $$('.tabs__btn').forEach(b => b.addEventListener('click', () => setTab(b.dataset.tab)));
  $$('a[data-tab]').forEach(a => a.addEventListener('click', () => setTab(a.dataset.tab)));

  /* ---------- accordions ---------- */
  $$('.mod__body').forEach(b => {
    const w = document.createElement('div');
    while (b.firstChild) w.appendChild(b.firstChild);
    b.appendChild(w);
  });
  $$('.mod__head').forEach(h => h.addEventListener('click', () => h.parentElement.classList.toggle('is-open')));

  /* ---------- buy buttons: ссылки Prodamus ---------- */
  // days until new year
  (() => {
    const now = new Date();
    const d = Math.max(1, Math.ceil((new Date(now.getFullYear() + 1, 0, 1) - now) / 864e5));
    const n10 = d % 10, n100 = d % 100;
    const w = (n10 === 1 && n100 !== 11) ? 'день' : (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) ? 'дня' : 'дней';
    $$('[data-ny]').forEach(el => { el.textContent = d; });
    $$('[data-ny-word]').forEach(el => { el.textContent = w; });
  })();

  const LINKS = {
    film: 'https://payform.ru/r2ddB0x/',
    self: 'https://payform.ru/pnddBw4/',
    check: 'https://payform.ru/5uddByI/',
    personal: 'https://payform.ru/80ddBCM/'
  };
  $$('.plan__btn').forEach(b => {
    const url = LINKS[b.dataset.plan];
    if (url) { b.href = url; b.target = '_blank'; b.rel = 'noopener'; return; }
    b.addEventListener('click', e => { e.preventDefault(); b.textContent = b.dataset.soon || 'скоро 🤍'; });
  });

  /* ---------- mobile: «показать ещё» для работ учеников ---------- */
  $$('.works__wall').forEach(w => {
    const extra = w.children.length - 9;
    if (extra <= 0) return;
    const btn = document.createElement('button');
    btn.className = 'works__more'; btn.type = 'button';
    btn.textContent = `показать ещё ${extra} работ ↓`;
    btn.addEventListener('click', () => {
      const open = w.classList.toggle('is-open');
      btn.textContent = open ? 'свернуть ↑' : `показать ещё ${extra} работ ↓`;
      if (!open) w.scrollIntoView({ block: 'start' });
    });
    w.after(btn);
  });

  /* ---------- mobile: кнопка к тарифам внизу экрана ---------- */
  (() => {
    const price = document.getElementById('price') || document.getElementById('choose');
    if (!price) return;
    const page = location.pathname.split('/').pop();
    const label = page === 'films.html' ? '<span>купить курс</span><b>21 000 ₽ →</b>'
                : page === 'zero.html' ? '<span>тарифы</span><b>от 21 900 ₽ →</b>'
                : '<span>выбрать курс</span><b>→</b>';
    const bar = document.createElement('a');
    bar.className = 'mcta'; bar.href = '#' + price.id; bar.innerHTML = label;
    document.body.appendChild(bar);
    const hero = document.querySelector('.hero, .hero--page');
    const hideAt = [price, document.querySelector('.final'), document.querySelector('.foot')].filter(Boolean);
    const vis = new Set();
    let pastHero = !hero;
    const upd = () => bar.classList.toggle('is-on', pastHero && vis.size === 0);
    if (hero) new IntersectionObserver(([e]) => { pastHero = !e.isIntersecting; upd(); }).observe(hero);
    const io = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? vis.add(e.target) : vis.delete(e.target)); upd(); });
    hideAt.forEach(el => io.observe(el));
  })();

  /* ---------- lightbox for reviews & works ---------- */
  const lb = document.createElement('div'); lb.className = 'lb'; lb.innerHTML = '<img alt="">'; document.body.appendChild(lb);
  $$('[data-zoom] img').forEach(im => im.addEventListener('click', () => { $('img', lb).src = im.src; lb.classList.add('is-on'); }));
  lb.addEventListener('click', () => lb.classList.remove('is-on'));

  /* ---------- cursor ---------- */
  if (fine && !reduce) {
    const cur = $('.cursor');
    let cx = 0, cy = 0, x = 0, y = 0;
    addEventListener('mousemove', e => { x = e.clientX; y = e.clientY; });
    (function loop() {
      cx += (x - cx) * .2; cy += (y - cy) * .2;
      cur.style.transform = `translate(${cx}px,${cy}px) translate(-50%,-50%)`;
      requestAnimationFrame(loop);
    })();
    $$('.flip, .v, .series__track figure, .pair figure, [data-zoom] figure').forEach(el => {
      el.addEventListener('mouseenter', () => cur.classList.add('is-big'));
      el.addEventListener('mouseleave', () => cur.classList.remove('is-big'));
    });
  }
})();
