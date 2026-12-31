/* БОСклининг — интерфейс страницы */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const fmt = n => Math.round(n).toLocaleString('ru-RU');

  requestAnimationFrame(() => document.documentElement.classList.add('ready'));

  /* ---------- шапка, прогресс, активный пункт, док ---------- */
  const top = $('.top'), prog = $('.progress i'), dock = $('.dock'), hero = $('#hero');
  const navLinks = $$('.nav a');
  const sections = navLinks.map(a => $(a.getAttribute('href')));
  // положения разделов считаем заранее: в обработчике прокрутки — только чтение scrollY и запись
  let tops = [], heroH = 0, docH = 0, vh = innerHeight, lastCur = -2;
  const measure = () => {
    vh = innerHeight; heroH = hero.offsetHeight; docH = document.documentElement.scrollHeight - vh;
    tops = sections.map(s => s ? s.getBoundingClientRect().top + scrollY : Infinity);
  };
  addEventListener('resize', measure); addEventListener('load', measure);
  if (document.fonts) document.fonts.ready.then(measure);
  window.__remeasure = measure;
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const y = scrollY;
    if (!tops.length) measure();
    let cur = -1;
    tops.forEach((t, i) => { if (t - y < vh * .4) cur = i; });
    top.classList.toggle('scrolled', y > 20);
    prog.style.transform = `scaleX(${docH > 0 ? Math.min(1, y / docH) : 0})`;
    dock.classList.toggle('show', y > heroH * .6);
    if (cur !== lastCur) { lastCur = cur; navLinks.forEach((a, i) => a.classList.toggle('cur', i === cur)); }
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });

  /* ---------- мобильное меню ---------- */
  const burger = $('.burger'), drawer = $('.drawer');
  const setMenu = open => {
    document.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open);
    drawer.setAttribute('aria-hidden', !open);
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  $$('.drawer a').forEach(a => a.addEventListener('click', () => setMenu(false)));

  /* ---------- пузыри ---------- */
  if (!reduce) {
    const box = $('.bubbles');
    const n = innerWidth < 760 ? 9 : 16;
    for (let i = 0; i < n; i++) {
      const b = document.createElement('span');
      const s = 14 + Math.random() * 46;
      b.style.cssText = `width:${s}px;height:${s}px;left:${Math.random() * 100}%;--dx:${(Math.random() * 80 - 40).toFixed(0)}px;` +
        `animation-duration:${(12 + Math.random() * 14).toFixed(1)}s;animation-delay:${(-Math.random() * 20).toFixed(1)}s`;
      box.appendChild(b);
    }
  }

  /* ---------- появление блоков ---------- */
  $$('.reveal').forEach(el => {
    const sibs = [...el.parentElement.children].filter(c => c.classList.contains('reveal'));
    const i = sibs.indexOf(el);
    if (i > 0) el.style.setProperty('--d', Math.min(i * 0.08, 0.4) + 's');
  });
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('on');
    io.unobserve(e.target);
    $$('[data-count]', e.target).forEach(countUp);
    if (e.target.matches('[data-count]')) countUp(e.target);
  }), { threshold: .15, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach(el => io.observe(el));
  function countUp(el) {
    if (el.dataset.done) return; el.dataset.done = 1;
    const to = +el.dataset.count, suf = el.dataset.suffix || '', dur = reduce ? 0 : 1600, t0 = performance.now();
    const step = t => {
      const k = dur ? Math.min((t - t0) / dur, 1) : 1;
      el.textContent = fmt(to * (1 - Math.pow(1 - k, 4))) + suf;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* ---------- вкладки услуг ---------- */
  const tabs = $$('.tab'), ink = $('.tab-ink');
  const moveInk = t => { ink.style.cssText = `left:${t.offsetLeft}px;top:${t.offsetTop}px;width:${t.offsetWidth}px;height:${t.offsetHeight}px`; };
  $$('.panel').forEach(p => $$('.svc', p).forEach((s, i) => s.style.setProperty('--i', i)));
  tabs.forEach(t => t.addEventListener('click', () => {
    tabs.forEach(x => { x.classList.toggle('on', x === t); x.setAttribute('aria-selected', x === t); });
    $$('.panel').forEach(p => p.classList.toggle('on', p.dataset.panel === t.dataset.tab));
    moveInk(t);
    // только горизонтально внутри ленты вкладок — scrollIntoView двигал и саму страницу
    const tb = t.parentElement;
    if (tb.scrollWidth > tb.clientWidth) tb.scrollTo({ left: t.offsetLeft - (tb.clientWidth - t.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' });
  }));
  const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
  fontsReady.then(() => moveInk($('.tab.on')));
  addEventListener('resize', () => moveInk($('.tab.on')));
  $$('.svc').forEach(s => s.addEventListener('pointermove', e => {
    const r = s.getBoundingClientRect();
    s.style.setProperty('--mx', e.clientX - r.left + 'px'); s.style.setProperty('--my', e.clientY - r.top + 'px');
  }));

  /* ---------- выбор услуги → чат WhatsApp с готовым сообщением ---------- */
  const WA = 'https://wa.me/79110090207', toast = $('.toast');
  let toastT;
  const say = html => { toast.innerHTML = html; toast.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove('show'), 2600); };
  function chat(text, label) {
    window.open(WA + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
    say(`Открываем WhatsApp: <b>${label}</b>`);
  }
  const pick = (service, calcText) => chat(`Здравствуйте! Хочу заказать: ${service}` + (calcText ? `\n${calcText}` : ''), service);
  $$('[data-gift]').forEach(el => el.addEventListener('click', () => chat(`Здравствуйте! Хочу заказать уборку. Выбираю подарок: ${el.dataset.gift}`, el.dataset.gift)));
  $$('[data-service]').forEach(el => el.addEventListener('click', e => { e.preventDefault(); pick(el.dataset.service); }));

  /* ---------- наклон карточек и магнит кнопок ---------- */
  if (finePointer && !reduce) {
    $$('.tilt').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        el.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) translateY(-4px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transition = 'transform .6s cubic-bezier(.22,1,.36,1), box-shadow .4s, border-color .4s'; el.style.transform = ''; setTimeout(() => el.style.transition = '', 600); });
    });
    $$('.magnet').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        el.style.translate = `${((e.clientX - r.left) / r.width - .5) * 10}px ${((e.clientY - r.top) / r.height - .5) * 8}px`;
      });
      el.addEventListener('pointerleave', () => { el.style.translate = ''; });
    });
  }

  /* ---------- до / после ---------- */
  const ba = $('#ba'), handle = $('.ba-handle', ba);
  const setX = v => { v = Math.max(0, Math.min(100, v)); ba.style.setProperty('--x', v + '%'); handle.setAttribute('aria-valuenow', Math.round(v)); return v; };
  let baX = 50, dragging = false, baTouched = false;
  const baPos = e => { const r = ba.getBoundingClientRect(); return (e.clientX - r.left) / r.width * 100; };
  ba.addEventListener('pointerdown', e => { dragging = baTouched = true; ba.classList.add('drag'); ba.setPointerCapture(e.pointerId); baX = setX(baPos(e)); });
  ba.addEventListener('pointermove', e => { if (dragging) baX = setX(baPos(e)); });
  ['pointerup', 'pointercancel'].forEach(t => ba.addEventListener(t, () => { dragging = false; ba.classList.remove('drag'); }));
  handle.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); baTouched = true; baX = setX(baX + (e.key === 'ArrowRight' ? 5 : -5)); }
  });
  $$('.ba-switch button').forEach(b => b.addEventListener('click', () => {
    $$('.ba-switch button').forEach(x => x.classList.toggle('on', x === b));
    ba.dataset.kind = b.dataset.ba; hint();
  }));
  function hint() {
    if (reduce) return;
    const keys = [[0, 50], [500, 22], [1100, 78], [1600, 50]]; const t0 = performance.now();
    const run = t => {
      if (dragging) return;
      const e = t - t0; let i = keys.findIndex(k => k[0] > e); if (i === -1) { baX = setX(50); return; }
      const [ta, va] = keys[i - 1], [tb, vb] = keys[i], k = (e - ta) / (tb - ta), ease = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      baX = setX(va + (vb - va) * ease); requestAnimationFrame(run);
    };
    requestAnimationFrame(run);
  }
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { setTimeout(() => { if (!baTouched) hint(); }, 400); o.disconnect(); } }, { threshold: .5 }).observe(ba);


  /* ---------- калькулятор ---------- */
  // ставки ₽/м² — заглушки, клиент заменит своими
  const RATES = {
    flat: { support: 70, general: 140, repair: 180, move: 120 },
    house: { support: 80, general: 160, repair: 200, move: 135 },
    office: { support: 55, general: 110, repair: 160, move: 95 },
  };
  const SPEED = { support: 30, general: 14, repair: 10, move: 18 }; // м² в час на бригаду
  const NAMES = { flat: 'Квартира', house: 'Дом', office: 'Офис', support: 'Поддерживающая', general: 'Генеральная', repair: 'После ремонта', move: 'Перед заселением' };
  const SERVICE = { support: 'Поддерживающая уборка', general: 'Генеральная уборка', repair: 'Уборка после ремонта', move: 'Уборка перед заселением' };
  const MIN = 3500;
  const calc = $('#calcForm'), area = $('#area'), areaOut = $('#areaOut'), priceEl = $('#price'), linesEl = $('#calcLines'), hoursEl = $('#hours');
  let shown = 0, target = 0, anim;
  function compute() {
    const place = calc.place.value, kind = calc.kind.value, a = +area.value;
    const base = Math.max(MIN, RATES[place][kind] * a);
    const extras = $$('.extras input:checked').map(i => ({ n: i.dataset.name, v: +i.value }));
    const total = base + extras.reduce((s, x) => s + x.v, 0);
    return { place, kind, a, base, extras, total, hours: Math.max(2, Math.round(a / SPEED[kind] + extras.length * .5)) };
  }
  function render() {
    const c = compute();
    areaOut.textContent = c.a;
    area.style.setProperty('--fill', ((c.a - area.min) / (area.max - area.min) * 100) + '%');
    linesEl.innerHTML = `<li>${NAMES[c.place]}, ${NAMES[c.kind].toLowerCase()}, ${c.a} м²<b>${fmt(c.base)} ₽</b></li>` +
      c.extras.map(x => `<li>${x.n}<b>от ${fmt(x.v)} ₽</b></li>`).join('');
    hoursEl.textContent = c.hours;
    if (c.total !== target) {
      target = c.total; const from = shown, t0 = performance.now();
      priceEl.parentElement.classList.remove('bump'); void priceEl.offsetWidth; priceEl.parentElement.classList.add('bump');
      cancelAnimationFrame(anim);
      const run = t => { const k = reduce ? 1 : Math.min((t - t0) / 600, 1); shown = from + (target - from) * (1 - Math.pow(1 - k, 3)); priceEl.textContent = fmt(shown); if (k < 1) anim = requestAnimationFrame(run); };
      anim = requestAnimationFrame(run);
    }
  }
  const dockCalc = $('.dock-calc');
  const touch = () => { render(); dockCalc.textContent = 'от ' + fmt(compute().total) + ' ₽'; dockCalc.classList.add('has'); };
  calc.addEventListener('input', touch); calc.addEventListener('change', touch);
  render();
  $('#calcOrder').addEventListener('click', () => {
    const c = compute();
    const txt = `Расчёт: ${NAMES[c.place].toLowerCase()}, ${c.a} м², ${NAMES[c.kind].toLowerCase()}` + (c.extras.length ? ' + ' + c.extras.map(x => x.n.toLowerCase()).join(', ') : '') + ` — от ${fmt(c.total)} ₽`;
    pick(c.place === 'office' && c.kind === 'support' ? 'Уборка офиса' : SERVICE[c.kind], txt);
  });

  onScroll();
})();
