(() => {
  const LEAD_ENDPOINT = 'https://lead-relay.leestygpt.workers.dev/lead/XZXE3G5YXN';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(pointer: fine)').matches;
  document.documentElement.classList.add('js');

  $('#year') && ($('#year').textContent = new Date().getFullYear());

  /* ---------- меню ---------- */
  const burger = $('#burger'), nav = $('#nav');
  const closeNav = () => { burger?.classList.remove('is-open'); nav?.classList.remove('is-open'); burger?.setAttribute('aria-expanded', 'false'); };
  burger?.addEventListener('click', () => {
    const open = burger.classList.toggle('is-open');
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
  });
  $$('a', nav).forEach(a => a.addEventListener('click', closeNav));

  /* ---------- плавный якорь ---------- */
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const href = a.getAttribute('href');
    if (href.length <= 1) return;
    const t = $(href);
    if (!t) return;
    e.preventDefault();
    const bar = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--bar')) || 60;
    const top = t.getBoundingClientRect().top + scrollY - bar - 8;
    scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
  }));

  /* ---------- заголовок героя: слова поднимаются из масок ---------- */
  const h1 = $('#h1');
  if (h1 && !reduced) {
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(' '); return; }
            const w = document.createElement('span'); w.className = 'w';
            const s = document.createElement('span'); s.textContent = part;
            w.append(s); frag.append(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(h1);
    $$('.w', h1).forEach((w, i) => w.style.setProperty('--i', i));
  }

  /* ---------- появление частями ---------- */
  $$('.rv-group').forEach(g => $$(':scope > .rv', g).forEach((el, i) => el.style.setProperty('--i', Math.min(i, 5))));
  $$('.hero__lead, .hero__cta').forEach((el, i) => el.style.setProperty('--i', i + 6));
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  $$('.rv').forEach(el => io.observe(el));
  requestAnimationFrame(() => requestAnimationFrame(() => {
    h1?.classList.add('in');
    $('#wordmark')?.classList.add('in');
  }));

  /* ---------- цифры ---------- */
  const countIO = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, target = parseInt(el.dataset.target, 10);
    countIO.unobserve(el);
    if (reduced || Number.isNaN(target)) return;
    const dur = 1300, t0 = performance.now();
    const tick = t => {
      const p = clamp((t - t0) / dur);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    };
    el.textContent = '0';
    requestAnimationFrame(tick);
  }), { threshold: 0.6 });
  $$('[data-target]').forEach(el => countIO.observe(el));

  /* ---------- кнопка-магнит ---------- */
  if (finePointer && !reduced) {
    $$('.btn--mag').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px, ${(e.clientY - r.top - r.height / 2) * 0.3 - 3}px)`;
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
  }

  /* ---------- плавающая кнопка Telegram ---------- */
  const fab = $('#fab'), contacts = $('#contacts');
  const updateFab = () => {
    const past = scrollY > innerHeight * 0.9;
    const cr = contacts?.getBoundingClientRect();
    const inContacts = cr && cr.top < innerHeight * 0.6 && cr.bottom > 0;
    fab.classList.toggle('is-on', past && !inContacts);
  };

  /* ---------- схема города: 154 дома на реке Туре, изометрия ---------- */
  const cv = $('#map'), ctx = cv.getContext('2d');
  const stage = $('#stage'), photo = $('#photo'), photoImg = $('img', photo);
  const split = $('#split'), wordmark = $('#wordmark');
  const countEl = $('#count'), countNum = $('#countNum'), countCap = $('#countCap'), noteEl = $('.stage__note');

  function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const rnd = rng(154);
  const riverX = y => -34 + 72 * Math.sin(y / 96);
  const B = [];
  for (let tries = 0; B.length < 154 && tries < 40000; tries++) {
    const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd());
    const x = Math.cos(a) * r * 330, y = Math.sin(a) * r * 285;
    const rx = riverX(y);
    if (Math.abs(x - rx) < 40) continue;
    if (B.some(b => (b.x - x) ** 2 + (b.y - y) ** 2 < 29 * 29)) continue;
    const zone = x < rx ? (y < 0 ? 0 : 1) : 2;
    B.push({ x, y, w: 11 + rnd() * 9, d: 11 + rnd() * 9, h: (12 + rnd() * 34) * (1.25 - r * 0.55), zone, sel: 0, dim: 0 });
  }
  // по шесть комплексов под каждый сценарий — равномерно по своей части города
  const SEL = [0, 1, 2].map(z => {
    const list = B.map((b, i) => [b, i]).filter(([b]) => b.zone === z).sort((p, q) => Math.atan2(p[0].y, p[0].x) - Math.atan2(q[0].y, q[0].x));
    const n = 6, out = [];
    for (let k = 0; k < n; k++) out.push(list[Math.floor((k + 0.5) * list.length / n)][1]);
    return out;
  });

  let scenario = -1;           // выбранный сценарий, -1 — не выбран
  let stepMode = -1;           // шаг процесса под курсором скролла, -1 — вне процесса
  const baseSet = () => SEL[scenario < 0 ? 0 : scenario];
  function activeSet() {
    if (stepMode >= 0) {
      const s = baseSet();
      if (stepMode === 0) return null;
      if (stepMode === 1) return s;
      if (stepMode === 2) return s.slice(0, 3);
      return s.slice(0, 1);
    }
    return scenario >= 0 ? SEL[scenario] : null;
  }

  let W = 0, H = 0, dpr = 1, theta = -0.62, thetaT = -0.62, mx = 0, mxT = 0, keyPulse = 0;
  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  new ResizeObserver(resize).observe(cv);
  resize();

  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mix = (a, b, t) => `rgb(${Math.round(a[0] + (b[0] - a[0]) * t)},${Math.round(a[1] + (b[1] - a[1]) * t)},${Math.round(a[2] + (b[2] - a[2]) * t)})`;
  const C = {
    top: hex('#ffffff'), l: hex('#bccbdb'), r: hex('#8ea4bb'),
    dTop: hex('#f2f5f9'), dL: hex('#d5dfea'), dR: hex('#c5d2e0'),
    sTop: hex('#1f66b3'), sL: hex('#174f8c'), sR: hex('#113d6d'),
  };
  const NORMALS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  const CORN = [[-1, -1], [1, -1], [1, 1], [-1, 1]];

  function draw(dt = 16) {
    ctx.clearRect(0, 0, W, H);
    const S = Math.min(W / 760, H / 560);
    const cx = W / 2, cy = H * 0.54, T = 0.5;
    const cs = Math.cos(theta), sn = Math.sin(theta);
    const P = (x, y, z = 0) => {
      const xr = x * cs - y * sn, yr = x * sn + y * cs;
      return [cx + xr * S, cy + yr * S * T - z * S * 0.95, yr];
    };
    // плита города
    const plate = [];
    for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2; plate.push([Math.cos(a) * 372, Math.sin(a) * 322]); }
    const poly = (pts, fill) => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); };
    poly(plate.map(p => P(p[0], p[1], -14)), '#c8d4e1');
    // боковая стенка плиты
    for (let i = 0; i < plate.length; i++) {
      const a = plate[i], b = plate[(i + 1) % plate.length];
      const nx = (a[0] + b[0]) / 2, ny = (a[1] + b[1]) / 2;
      const yr = nx * sn + ny * cs;
      if (yr <= 0) continue;
      poly([P(a[0], a[1], 0), P(b[0], b[1], 0), P(b[0], b[1], -14), P(a[0], a[1], -14)], '#b0c0d2');
    }
    poly(plate.map(p => P(p[0], p[1], 0)), '#f4f7fa');
    // река Тура
    const riverL = [], riverR = [];
    for (let y = -330; y <= 330; y += 15) {
      const rx = riverX(y);
      const clipY = Math.max(-1, Math.min(1, y / 322));
      const half = Math.sqrt(Math.max(0, 1 - clipY * clipY)) * 372;
      riverL.push(P(Math.max(-half, rx - 25), y, 0.4)); riverR.push(P(Math.min(half, rx + 25), y, 0.4));
    }
    poly(riverL.concat(riverR.reverse()), '#a9c9e6');

    const set = activeSet();
    const inSet = set ? new Set(set) : null;
    B.forEach((b, i) => {
      const ts = inSet && inSet.has(i) ? 1 : 0;
      const td = inSet && !ts ? 1 : 0;
      const k = reduced ? 1 : 1 - Math.exp(-dt / 160);
      b.sel += (ts - b.sel) * k;
      b.dim += (td - b.dim) * k;
    });
    const order = B.map((b, i) => [b, i, b.x * sn + b.y * cs]).sort((p, q) => p[2] - q[2]);
    order.forEach(([b, i]) => {
      const raise = 1 + b.sel * 1.1 - b.dim * 0.5;
      const h = b.h * raise;
      const hw = b.w / 2, hd = b.d / 2;
      const base = CORN.map(c => P(b.x + c[0] * hw, b.y + c[1] * hd, 0));
      const top = CORN.map(c => P(b.x + c[0] * hw, b.y + c[1] * hd, h));
      const t = b.sel, d = b.dim * (1 - t);
      const col = (n, dn, sc) => {
        const m = mix(n, dn, d);
        return t > 0.02 ? mix(hex(rgbToHex(m)), sc, t) : m;
      };
      for (let k = 0; k < 4; k++) {
        const n = NORMALS[k];
        const nyr = n[0] * sn + n[1] * cs, nxr = n[0] * cs - n[1] * sn;
        if (nyr <= 0.01) continue;
        const light = clamp(0.5 - nxr * 0.5);
        const nrm = [0, 1, 2].map(j => C.l[j] + (C.r[j] - C.l[j]) * light);
        const dim = [0, 1, 2].map(j => C.dL[j] + (C.dR[j] - C.dL[j]) * light);
        const sel = [0, 1, 2].map(j => C.sL[j] + (C.sR[j] - C.sL[j]) * light);
        const a = base[k], bb = base[(k + 1) % 4], ta = top[k], tb = top[(k + 1) % 4];
        poly([a, bb, tb, ta], mix(hex(rgbToHex(mix(nrm, dim, d))), sel, t));
      }
      poly(top, mix(hex(rgbToHex(mix(C.top, C.dTop, d))), C.sTop, t));
    });

    // ключ: на последних шагах подсвечиваем один дом
    if (stepMode === 4 && set && set[0] != null) {
      const b = B[set[0]];
      const p = P(b.x, b.y, b.h * (1 + 1.1) + 18 + Math.sin(keyPulse) * 4);
      ctx.fillStyle = '#1f66b3';
      ctx.beginPath(); ctx.arc(p[0], p[1], 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(p[0] - 1.5, p[1] + 5, 3, 14);
      ctx.fillRect(p[0] - 1.5, p[1] + 12, 8, 3);
    }
  }
  function rgbToHex(s) { const m = s.match(/\d+/g).map(Number); return '#' + m.map(v => v.toString(16).padStart(2, '0')).join(''); }

  /* счётчик на плитке */
  let shown = 154, shownT = 154, cntRaf = 0;
  function setCount(n, cap) {
    countCap.textContent = cap;
    shownT = n;
    cancelAnimationFrame(cntRaf);
    const from = shown, t0 = performance.now();
    const tick = t => {
      const p = clamp((t - t0) / (reduced ? 1 : 700));
      shown = Math.round(from + (shownT - from) * (1 - Math.pow(1 - p, 3)));
      countNum.textContent = shown;
      if (p < 1) cntRaf = requestAnimationFrame(tick);
    };
    cntRaf = requestAnimationFrame(tick);
  }
  const SC_NAMES = ['«Переезжаете в Тюмень»', '«Меняете жильё в Тюмени»', '«Инвестируете в жильё»'];
  const STEP_CAPS = ['жилых комплексов в Тюмени', 'вариантов в подборке', 'на показе', 'квартира в сделке', 'ключи у вас'];
  const STEP_NUMS = [154, 6, 3, 1, 1];
  function refreshCount() {
    if (stepMode >= 0) {
      if (stepMode === 0 && scenario < 0) setCount(154, STEP_CAPS[0]);
      else if (stepMode === 0) setCount(154, STEP_CAPS[0]);
      else setCount(STEP_NUMS[stepMode], STEP_CAPS[stepMode]);
    } else if (scenario >= 0) setCount(6, 'комплексов под сценарий ' + SC_NAMES[scenario]);
    else setCount(154, 'жилых комплексов в Тюмени');
  }

  /* ---------- выбор сценария (живая часть) ---------- */
  const scnEls = $$('.scn'), tabBtns = $$('.tab-btn'), panels = $$('.tab-panel');
  const TAB_IDS = ['move', 'local', 'invest'];
  const SELECT_VALUES = ['Переезжаю в Тюмень', 'Расширяю жильё в Тюмени', 'Инвестирую'];
  const hint = $('#scnHint');
  function showTab(k) {
    tabBtns.forEach((b, i) => { b.classList.toggle('is-active', i === k); b.setAttribute('aria-selected', String(i === k)); });
    panels.forEach(p => p.classList.toggle('is-active', p.dataset.panel === TAB_IDS[k]));
  }
  function selectScenario(k, fromTab) {
    scenario = k;
    scnEls.forEach((s, i) => { s.classList.toggle('is-on', i === k); $('.scn__btn', s).setAttribute('aria-pressed', String(i === k)); });
    showTab(k);
    const sel = $('#scenarioSelect');
    if (sel && !sel.dataset.touched) sel.value = SELECT_VALUES[k];
    if (hint) hint.textContent = `Осталось 6 из 154 комплексов - те, что подходят сценарию ${SC_NAMES[k]}. Нажмите другой сценарий, чтобы сравнить.`;
    refreshCount();
  }
  scnEls.forEach((s, i) => $('.scn__btn', s).addEventListener('click', () => selectScenario(i)));
  tabBtns.forEach((b, i) => b.addEventListener('click', () => selectScenario(i, true)));
  $('#scenarioSelect')?.addEventListener('change', e => { e.target.dataset.touched = '1'; });

  /* ---------- шаги процесса двигают схему ---------- */
  const rows = $$('.slip__row');
  const rowIO = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) {
      const n = +e.target.dataset.step;
      rows.forEach(r => r.classList.toggle('is-on', r === e.target));
      stepMode = n; refreshCount();
    }
  }), { rootMargin: '-42% 0px -42% 0px' });
  rows.forEach(r => rowIO.observe(r));
  const processEl = $('#process');
  const processIO = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting && stepMode >= 0) { stepMode = -1; rows.forEach(r => r.classList.remove('is-on')); refreshCount(); }
  }), { threshold: 0 });
  processIO.observe(processEl);

  /* ---------- скролл: фото уходит вверх, под ним схема; схема поворачивается ---------- */
  let ticking = false;
  const isMobile = () => innerWidth <= 900;
  function onScroll() {
    const vh = innerHeight;
    const q = clamp(scrollY / (vh * 0.78));
    photo.style.clipPath = `inset(0 0 ${(q * 100).toFixed(2)}% 0)`;
    photoImg.style.transform = `scale(${(1 + q * 0.07).toFixed(4)})`;
    countEl.classList.toggle('is-on', q > 0.55);
    noteEl.classList.toggle('is-on', q > 0.7 && !isMobile());
    if (wordmark && !reduced) wordmark.style.transform = `scale(${(1 - 0.12 * clamp(scrollY / (vh * 0.9))).toFixed(4)})`;
    const r = split.getBoundingClientRect();
    const p = clamp(-r.top / Math.max(1, r.height - vh));
    thetaT = -0.62 + p * 1.5;
    updateFab();
    ticking = false;
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll);
  if (finePointer) addEventListener('pointermove', e => { mxT = e.clientX / innerWidth - 0.5; }, { passive: true });

  let visible = true;
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }, { threshold: 0 }).observe(stage);
  let last = 0;
  function frame(t) {
    requestAnimationFrame(frame);
    if (document.hidden || !visible) return;
    const dt = Math.min(200, t - last);
    if (dt < 14) return;
    last = t;
    if (reduced) { theta = thetaT; }
    else {
      theta += (thetaT + mx * 0.35 - theta) * (1 - Math.exp(-dt / 260));
      mx += (mxT - mx) * (1 - Math.exp(-dt / 300));
    }
    keyPulse = t / 320;
    draw(dt);
  }
  onScroll();
  requestAnimationFrame(frame);

  /* ---------- телефонная маска ---------- */
  $$('input[type="tel"]').forEach(input => {
    input.addEventListener('input', e => {
      let v = e.target.value.replace(/\D/g, '');
      if (v.startsWith('8')) v = '7' + v.slice(1);
      if (!v.startsWith('7')) v = '7' + v;
      v = v.slice(0, 11);
      let out = '+7';
      if (v.length > 1) out += ' (' + v.slice(1, 4);
      if (v.length >= 4) out += ') ' + v.slice(4, 7);
      if (v.length >= 7) out += '-' + v.slice(7, 9);
      if (v.length >= 9) out += '-' + v.slice(9, 11);
      e.target.value = out;
    });
  });

  /* ---------- форма → Worker → Telegram ---------- */
  const form = $('#leadForm'), statusEl = $('#formStatus');
  form?.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = $('button[type="submit"]', form);
    const orig = btn.textContent;
    const payload = {};
    new FormData(form).forEach((v, k) => { payload[k] = v; });
    if (payload._gotcha) return;
    if (!payload.name || (!payload.phone && !payload.contact)) {
      statusEl.textContent = 'Заполните имя и телефон, чтобы я смогла связаться с вами.';
      return;
    }
    if (payload.phone && payload.phone.replace(/\D/g, '').length < 11) {
      statusEl.textContent = 'Проверьте номер телефона: не хватает цифр.';
      return;
    }
    statusEl.textContent = '';
    btn.disabled = true;
    btn.textContent = 'Отправляем...';
    try {
      const resp = await fetch(LEAD_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      btn.textContent = 'Заявка отправлена';
      statusEl.textContent = 'Спасибо! Свяжусь с вами в течение дня.';
      form.reset();
    } catch (err) {
      console.error(err);
      btn.textContent = 'Ошибка, попробуйте ещё раз';
      statusEl.textContent = 'Не получилось отправить. Позвоните +7 982 922-85-65 или напишите мне в Telegram: @cvliliya';
    } finally {
      setTimeout(() => { btn.textContent = orig; btn.disabled = false; }, 3000);
    }
  });
})();
