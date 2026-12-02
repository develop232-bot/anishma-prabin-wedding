(function () {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const body = document.body;
  const Sc = () => window.Scene || {};

  /* ---------- seeded random ---------- */
  function rng(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }

  /* ---------- foliage + plumeria (procedural SVG) ---------- */
  function flower(cx, cy, size, r) {
    let p = '';
    for (let i = 0; i < 5; i++) {
      p += `<ellipse cx="0" cy="${-size * .55}" rx="${size * .32}" ry="${size * .58}" transform="rotate(${i * 72 + r() * 8})" fill="url(#pl)" stroke="#e8b45a" stroke-opacity=".45" stroke-width=".6"/>`;
    }
    return `<g class="fl" transform="translate(${cx} ${cy})" style="animation-delay:-${(r() * 5).toFixed(1)}s">${p}<circle r="${size * .14}" fill="#f2b233"/></g>`;
  }
  function leaf(x, y, ang, len, r, shade) {
    const w = len * .32;
    const c1 = shade ? '#6c8d5c' : '#86a874', c2 = shade ? '#4a6a41' : '#5f7d55';
    return `<g transform="translate(${x} ${y}) rotate(${ang})"><g class="lf" style="--r0:0deg;--sd:${(4 + r() * 3).toFixed(1)}s;--sl:-${(r() * 4).toFixed(1)}s">
      <path d="M0 0C${len * .25} ${-w} ${len * .75} ${-w * .9} ${len} 0C${len * .75} ${w * .9} ${len * .25} ${w} 0 0Z" fill="url(#${shade ? 'lg2' : 'lg1'})" opacity=".95"/>
      <path d="M0 0L${len * .92} 0" stroke="#fff" stroke-opacity=".35" stroke-width=".8"/></g></g>`;
  }
  function branch(seed, flowers) {
    const r = rng(seed); let out = '';
    // main stems radiating from the corner (0,0)
    const stems = [[24, 300], [58, 250], [88, 200], [8, 190]];
    stems.forEach(([a, L], si) => {
      const n = 7 + ((r() * 3) | 0);
      for (let i = 1; i <= n; i++) {
        const t = i / (n + 1), d = L * t, ang = a + Math.sin(t * 3 + si) * 10;
        const x = Math.cos(ang * Math.PI / 180) * d, y = Math.sin(ang * Math.PI / 180) * d;
        out += leaf(x, y, ang - 38 - r() * 12, 52 - t * 22 + r() * 14, r, i % 2);
        out += leaf(x, y, ang + 38 + r() * 12, 50 - t * 22 + r() * 14, r, (i + 1) % 2);
      }
      const ex = Math.cos(a * Math.PI / 180) * L, ey = Math.sin(a * Math.PI / 180) * L;
      out = `<path d="M0 0L${ex} ${ey}" stroke="#4a6a41" stroke-width="2" fill="none" opacity=".8"/>` + out + leaf(ex, ey, a, 40, r, 0);
    });
    flowers.forEach(([x, y, s]) => (out += flower(x, y, s, r)));
    return `<svg viewBox="0 0 330 330" aria-hidden="true"><defs>
      <linearGradient id="lg1" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9bb98a"/><stop offset="1" stop-color="#6f9060"/></linearGradient>
      <linearGradient id="lg2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7a9a6a"/><stop offset="1" stop-color="#4a6a41"/></linearGradient>
      <radialGradient id="pl" cx=".5" cy="1" r="1"><stop offset="0" stop-color="#f6b93b"/><stop offset=".45" stop-color="#ffe9b0"/><stop offset="1" stop-color="#fffaf0"/></radialGradient></defs>${out}</svg>`;
  }
  $$('.flora').forEach((el, i) => {
    el.innerHTML = branch(7 + i * 13, [[72, 62, 32], [138, 118, 26], [40, 150, 24], [190, 52, 18]]);
  });
  // ids duplicate across svgs; harmless (identical defs)

  /* ---------- top & side decorative lines (no bulbs) ---------- */
  (function buildGarlandLines() {
    const topHost = $('#serialLights');
    if (topHost) {
      let wires = '';
      function addSwag(x0, x1, y0, sag) {
        const cx = (x0 + x1) / 2, cy = y0 + sag * 2;
        wires += `<path d="M${x0} ${y0} Q${cx} ${cy} ${x1} ${y0}" fill="none" stroke="#184e48" stroke-width="1.9" stroke-opacity=".88"/>`;
      }
      for (let i = 0; i < 4; i++) addSwag(i * 360, (i + 1) * 360, 2, 54);
      for (let i = 0; i < 3; i++) addSwag(i * 480, (i + 1) * 480, 2, 82);
      topHost.innerHTML = `<svg viewBox="0 0 1440 135" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${wires}</svg>`;
    }

    function buildSide(host, strands, align) {
      if (!host) return;
      let wires = '';
      strands.forEach(([x, len, dir]) => {
        const bend = x + dir * 10;
        wires += `<path d="M${x} 0 Q${bend} ${len * 0.5} ${x} ${len}" fill="none" stroke="#184e48" stroke-width="1.6" stroke-opacity=".82"/>`;
      });
      host.innerHTML = `<svg viewBox="0 0 110 800" preserveAspectRatio="${align}YMin slice" aria-hidden="true">${wires}</svg>`;
    }
    buildSide($('#sideLightsL'), [[16, 740, 1], [46, 520, 1], [76, 310, 1]], 'xMin');
    buildSide($('#sideLightsR'), [[94, 740, -1], [64, 520, -1], [34, 310, -1]], 'xMax');
  })();

  /* ---------- split text for letter animation ---------- */
  $$('.split').forEach(el => {
    const txt = el.dataset.text, base = parseFloat(el.dataset.delay || 0.7);
    el.style.setProperty('--base', base + 's'); el.setAttribute('aria-hidden', 'true');
    el.innerHTML = [...txt].map((c, i) => c === ' ' ? '<span class="sp"></span>' : `<span class="ch" style="--i:${i}">${c}</span>`).join('');
  });

  /* ---------- stars (gate + events) ---------- */
  function stars(el, n) {
    for (let i = 0; i < n; i++) {
      const s = document.createElement('i'); s.className = 'star';
      s.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 100}%;--s:${1 + Math.random() * 3}px;--t:${2 + Math.random() * 4}s;--dl:-${Math.random() * 5}s`;
      el.appendChild(s);
    }
  }
  const small = innerWidth < 700;
  stars($('#gateStars'), small ? 40 : 80); stars($('#evStars'), small ? 30 : 60);

  /* ---------- tilt source (pointer on desktop / gyro on phones) ---------- */
  let tx = 0, ty = 0;
  function setTilt(x, y) {
    tx = x; ty = y;
    const S = Sc(); S.tx = x; S.ty = y;
    document.documentElement.style.setProperty('--tx', (x * 10).toFixed(2));
    document.documentElement.style.setProperty('--ty', (y * 10).toFixed(2));
    const env = $('#env'); if (env && !env.classList.contains('open')) { env.style.setProperty('--ry', (x * 14) + 'deg'); env.style.setProperty('--rx', (8 - y * 12) + 'deg'); }
  }
  addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; setTilt((e.clientX / innerWidth - .5) * 2, (e.clientY / innerHeight - .5) * 2); }, { passive: true });
  function onOrient(e) {
    if (e.gamma == null) return;
    setTilt(Math.max(-1, Math.min(1, e.gamma / 30)), Math.max(-1, Math.min(1, ((e.beta || 45) - 45) / 30)));
  }

  /* ---------- AUDIO ---------- */
  const audio = $('#song'), musicBtn = $('#music');
  let wanted = false, fadeT;
  function fadeTo(v, ms) {
    clearInterval(fadeT); const from = audio.volume, steps = 24; let i = 0;
    fadeT = setInterval(() => { i++; audio.volume = Math.max(0, Math.min(1, from + (v - from) * i / steps)); if (i >= steps) clearInterval(fadeT); }, ms / steps);
  }
  function play() {
    audio.volume = 0;
    const p = audio.play();
    const ok = () => { wanted = true; musicBtn.classList.add('on'); musicBtn.setAttribute('aria-pressed', 'true'); fadeTo(.85, 2500); };
    if (p && p.then) p.then(ok).catch(() => { wanted = false; musicBtn.classList.remove('on'); }); else ok();
  }
  function pause() { wanted = false; musicBtn.classList.remove('on'); musicBtn.setAttribute('aria-pressed', 'false'); fadeTo(0, 600); setTimeout(() => !wanted && audio.pause(), 650); }
  musicBtn.addEventListener('click', () => (audio.paused || !wanted ? play() : pause()));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) audio.pause(); else if (wanted) audio.play().catch(() => {});
  });

  /* ---------- GATE ---------- */
  const gate = $('#gate'), env = $('#env');
  let opened = false;
  function openGate() {
    if (opened) return; opened = true;
    play();
    try {
      if (window.DeviceOrientationEvent) {
        if (typeof DeviceOrientationEvent.requestPermission === 'function') {
          DeviceOrientationEvent.requestPermission().then(r => r === 'granted' && addEventListener('deviceorientation', onOrient)).catch(() => {});
        } else addEventListener('deviceorientation', onOrient);
      }
    } catch (e) {}
    env.style.setProperty('--ry', '0deg'); env.style.setProperty('--rx', '0deg');
    env.classList.add('open');
    burst(innerWidth / 2, innerHeight / 2, 18);
    setTimeout(() => gate.classList.add('leave'), 2300);
    setTimeout(() => {
      body.classList.remove('locked'); body.classList.add('ready'); Sc().ready = true;
      window.scrollTo(0, 0); gate.remove();
      setTimeout(() => burst(innerWidth / 2, innerHeight * .3, 22), 400);
    }, 3300);
  }
  gate.addEventListener('click', openGate);

  /* ---------- sparkle burst / trail ---------- */
  function burst(x, y, n) {
    if (reduce) return;
    for (let i = 0; i < n; i++) {
      const s = document.createElement('i'); const hh = Math.random() < .6; s.className = 'spark' + (hh ? ' h' : ''); if (hh) { s.textContent = '♥'; s.style.setProperty('--fs', (10 + Math.random() * 14) + 'px'); }
      const a = Math.random() * 6.28, d = 40 + Math.random() * 110;
      s.style.cssText = `left:${x}px;top:${y}px;--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px;width:${6 + Math.random() * 10}px;height:${6 + Math.random() * 10}px`;
      document.body.appendChild(s); setTimeout(() => s.remove(), 950);
    }
  }
  if (fine && !reduce) {
    let lt = 0;
    addEventListener('pointermove', e => { const n = performance.now(); if (n - lt < 70 || !body.classList.contains('ready')) return; lt = n; burst(e.clientX, e.clientY, 1); }, { passive: true });
  }
  addEventListener('pointerdown', e => { if (body.classList.contains('ready')) burst(e.clientX, e.clientY, 7); }, { passive: true });

  /* ---------- floating hearts (only while section is on screen) ---------- */
  function heartRain(id, every) {
    const box = document.getElementById(id); if (!box || reduce) return;
    let on = false; new IntersectionObserver(es => { on = es[0].isIntersecting; }, { threshold: 0 }).observe(box.parentElement);
    const cols = ['#d9b45f', '#e6c878', '#c9983a', '#f1dfa6', '#2a8a7c'];
    setInterval(() => {
      if (!on || document.hidden || !body.classList.contains('ready')) return;
      const h = document.createElement('i'); h.className = 'fh'; h.textContent = '♥';
      h.style.cssText = `--x:${Math.random() * 100}%;--s:${12 + Math.random() * 20}px;--c:${cols[(Math.random() * cols.length) | 0]};--t:${5 + Math.random() * 4}s;--h:${-(window.innerHeight * (.5 + Math.random() * .4))}px;--dx:${(Math.random() - .5) * 90}px;--rot:${(Math.random() - .5) * 50}deg`;
      box.appendChild(h); setTimeout(() => h.remove(), 9500);
    }, every);
  }
  heartRain('heartsHero', small ? 650 : 380); heartRain('heartsEnd', small ? 650 : 380);

  /* ---------- scroll reveal ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .18, rootMargin: '0px 0px -6% 0px' });
  $$('.reveal').forEach(el => io.observe(el));

  /* ---------- scroll: progress, parallax, velocity ---------- */
  const para = $$('[data-speed]'); let lastY = scrollY, vel = 0, tick = false;
  function onScroll() {
    if (tick) return; tick = true;
    requestAnimationFrame(() => {
      const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
      document.documentElement.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);
      document.getElementById('progress').style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);
      if (!reduce) para.forEach(el => {
        const r = el.parentElement.getBoundingClientRect();
        if (r.bottom < -200 || r.top > innerHeight + 200) return;
        const base = el.classList.contains('tr') ? 'scaleX(-1)' : el.classList.contains('bl') ? 'scaleY(-1)' : el.classList.contains('br') || el.classList.contains('cr') ? 'scale(-1,-1)' : el.classList.contains('cl') ? 'scaleY(-1)' : '';
        el.style.transform = `translateY(${(y - el.parentElement.offsetTop) * parseFloat(el.dataset.speed)}px) ${base}`;
      });
      vel = y - lastY; lastY = y; Sc().vel = vel; Sc().scroll = y; tick = false;
    });
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  setInterval(() => { vel *= .8; Sc().vel = Math.abs(vel) < .5 ? 0 : Sc().vel * .8; }, 100);

  /* ---------- 3D card tilt (events) ---------- */
  $$('[data-tilt]').forEach(c => {
    c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.setProperty('--tx', ((x - .5) * 14).toFixed(2) + 'deg'); c.style.setProperty('--ty', ((.5 - y) * 12).toFixed(2) + 'deg');
      c.style.setProperty('--mx', x * 100 + '%'); c.style.setProperty('--my', y * 100 + '%');
    });
    c.addEventListener('pointerleave', () => { c.style.setProperty('--tx', '0deg'); c.style.setProperty('--ty', '0deg'); });
  });

  /* ---------- countdown ---------- */
  const target = new Date('2026-12-28T10:30:00+05:30').getTime();
  const cdEls = { d: $('[data-u=d]'), h: $('[data-u=h]'), m: $('[data-u=m]'), s: $('[data-u=s]') };
  function setCd(k, v) {
    const t = String(v).padStart(2, '0'); const el = cdEls[k];
    if (el.textContent !== t) { el.textContent = t; el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick'); }
  }
  function cd() {
    let ms = target - Date.now();
    if (ms <= 0) { Object.keys(cdEls).forEach(k => setCd(k, 0)); $('#cdMsg').textContent = 'Today is the blessed day — thank you for your prayers! 💐'; return; }
    const s = Math.floor(ms / 1000);
    setCd('d', Math.floor(s / 86400)); setCd('h', Math.floor(s % 86400 / 3600)); setCd('m', Math.floor(s % 3600 / 60)); setCd('s', s % 60);
  }
  cd(); setInterval(cd, 1000);

  /* ---------- add to calendar (.ics) ---------- */
  const EVENTS = {
    wedding: { t: 'Wedding Ceremony — Anishma & Prabin', s: '20261228T050000Z', e: '20261228T083000Z', l: "St. Antony's Church, Pullani" },
    groom: { t: "Wedding Reception (Groom's Side) — Anishma & Prabin", s: '20261228T103000Z', e: '20261228T143000Z', l: 'Jibin Auditorium, Choozhal' },
    reception: { t: "Wedding Reception (Bride's Side) — Anishma & Prabin", s: '20261227T113000Z', e: '20261227T153000Z', l: "St. Antony's Community Hall, Pullani" }
  };
  $$('[data-cal]').forEach(b => b.addEventListener('click', () => {
    const v = EVENTS[b.dataset.cal];
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Anishma Prabin Wedding//EN', 'BEGIN:VEVENT', `UID:${b.dataset.cal}-2026@anishma-prabin`, 'DTSTAMP:20261201T000000Z', `DTSTART:${v.s}`, `DTEND:${v.e}`, `SUMMARY:${v.t}`, `LOCATION:${v.l}`, 'DESCRIPTION:Please join us and bless the couple!', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = b.dataset.cal + '.ics'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }));

  /* ---------- share / top ---------- */
  $('#shareBtn').addEventListener('click', () => {
    const data = { title: 'Anishma & Prabin — Wedding Invitation', text: 'You are warmly invited to the wedding of Anishma & Prabin — 28th December 2026. Please join us and bless the couple!', url: location.href };
    if (navigator.share) navigator.share(data).catch(() => {});
    else window.open('https://wa.me/?text=' + encodeURIComponent(data.text + ' ' + data.url), '_blank');
  });
  $('#topBtn').addEventListener('click', () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));
})();
