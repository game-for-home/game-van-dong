/* GÓC VUI CHƠI CỦA TŨN - lõi: màn hình, vẽ, âm thanh, hạt, chuyển cảnh.
   Viết cho trình duyệt tivi LG 2021 (Chromium 79): không dùng ?. ?? roundRect. */
(function () {
  'use strict';
  const TV = window.TV = {};
  const W = TV.W = 1280, H = TV.H = 720;
  const cv = document.getElementById('man');
  const c = TV.c = cv.getContext('2d', { alpha: false });
  TV.S = 1;
  let cache = {}, tran = 1.5;

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    const css = Math.min(innerWidth / W, innerHeight / H);
    // Không vẽ quá 1920 điểm ngang để tivi chạy mượt
    TV.S = Math.max(0.4, Math.min(css * dpr, tran));
    cv.width = Math.round(W * TV.S); cv.height = Math.round(H * TV.S);
    cv.style.width = Math.round(W * css) + 'px';
    cv.style.height = Math.round(H * css) + 'px';
    cache = {};
  }
  TV.resize = resize;
  addEventListener('resize', resize);

  // Vẽ một lần rồi giữ lại: key -> ảnh; toạ độ theo khung 1280x720
  TV.layer = function (key, w, h, fn) {
    let l = cache[key];
    if (!l) {
      l = document.createElement('canvas');
      l.width = Math.ceil(w * TV.S); l.height = Math.ceil(h * TV.S);
      const g = l.getContext('2d'); g.scale(TV.S, TV.S); fn(g);
      l.lw = w; l.lh = h; cache[key] = l;
    }
    return l;
  };
  TV.drawLayer = function (g, l, x, y, s) { s = s || 1; g.drawImage(l, x, y, l.lw * s, l.lh * s); };

  // ---------- toán nhỏ ----------
  TV.clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  TV.lerp = (a, b, t) => a + (b - a) * t;
  TV.rnd = (a, b) => a + Math.random() * (b - a);
  TV.pick = a => a[Math.random() * a.length | 0];
  TV.out = t => 1 - Math.pow(1 - TV.clamp(t, 0, 1), 3);
  TV.back = t => { t = TV.clamp(t, 0, 1) - 1; return t * t * (2.7 * t + 1.7) + 1; };
  TV.smooth = t => { t = TV.clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  TV.seed = s => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };

  // ---------- hình cơ bản ----------
  TV.rr = function (g, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    g.beginPath(); g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  };
  TV.box = function (g, x, y, w, h, r, fill, stroke, lw) {
    TV.rr(g, x, y, w, h, r);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 3; g.stroke(); }
  };
  TV.circ = function (g, x, y, r, fill, stroke, lw) {
    g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 6.2832);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 3; g.stroke(); }
  };
  TV.ell = function (g, x, y, rx, ry, rot, fill, stroke, lw) {
    g.beginPath(); g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot || 0, 0, 6.2832);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 3; g.stroke(); }
  };
  TV.lin = function (g, x0, y0, x1, y1, stops) {
    const k = g.createLinearGradient(x0, y0, x1, y1);
    stops.forEach((s, i) => k.addColorStop(i / (stops.length - 1), s)); return k;
  };
  TV.rad = function (g, x, y, r, stops) {
    const k = g.createRadialGradient(x - r * .3, y - r * .35, r * .1, x, y, r);
    stops.forEach((s, i) => k.addColorStop(i / (stops.length - 1), s)); return k;
  };
  TV.star = function (g, x, y, r, fill, stroke, lw, rot) {
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (rot || 0) - Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .52 : r;
      g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
    }
    g.closePath(); g.lineJoin = 'round';
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 6; g.stroke(); }
    if (fill) { g.fillStyle = fill; g.fill(); }
  };
  TV.text = function (g, s, x, y, size, o) {
    o = o || {};
    g.font = "700 " + size + "px 'Baloo 2', sans-serif";
    g.textAlign = o.align || 'center'; g.textBaseline = 'middle';
    // Baloo 2 đặt chữ hơi cao, kéo xuống cho cân giữa
    y += size * .07;
    if (o.max) { const w = g.measureText(s).width; if (w > o.max) { g.font = "700 " + (size * o.max / w) + "px 'Baloo 2', sans-serif"; } }
    if (o.stroke) { g.lineJoin = 'round'; g.lineWidth = o.lw || size * .22; g.strokeStyle = o.stroke; g.strokeText(s, x, y); }
    g.fillStyle = o.fill || '#4a2c5e'; g.fillText(s, x, y);
  };
  // Nút kẹo: có mép dày bên dưới, sáng lên khi được chọn
  TV.btn = function (g, x, y, w, h, label, on, o) {
    o = o || {};
    const lift = on ? Math.sin(TV.t * 5) * 2 : 0;
    TV.box(g, x, y + 7, w, h, h / 2.4, on ? '#d98a00' : (o.edge || '#cdb7e0'));
    TV.box(g, x, y - lift, w, h, h / 2.4, on ? '#ffd02e' : (o.fill || '#ffffff'));
    if (on) TV.box(g, x + 1, y + 1 - lift, w - 2, h - 2, h / 2.4, null, '#fff6c9', 5);
    TV.text(g, label, x + w / 2, y + h / 2 - lift, o.size || h * .46, { fill: on ? '#5b3200' : '#5b3a78', max: w - 30 });
  };

  // ---------- âm thanh: tự tổng hợp ----------
  const A = TV.am = { ctx: null, nhac: true };
  A.mo = function () {
    if (!A.ctx) {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      A.ctx = new C();
      A.ra = A.ctx.createDynamicsCompressor(); A.ra.connect(A.ctx.destination);
      A.sfx = A.ctx.createGain(); A.sfx.gain.value = .55; A.sfx.connect(A.ra);
      A.mus = A.ctx.createGain(); A.mus.gain.value = .16; A.mus.connect(A.ra);
      const n = A.ctx.sampleRate, b = A.ctx.createBuffer(1, n, n), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; A.nb = b;
    }
    if (A.ctx.state === 'suspended') A.ctx.resume();
  };
  A.san = () => A.ctx && A.ctx.state === 'running';
  A.not = function (f, d, type, v, to, at, bus) {
    if (!A.san()) return;
    const t = A.ctx.currentTime + (at || 0), o = A.ctx.createOscillator(), g = A.ctx.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + d);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .008);
    g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g); g.connect(bus || A.sfx); o.start(t); o.stop(t + d + .03);
  };
  A.on = function (d, f, q, v, to, at, type, bus) {
    if (!A.san()) return;
    const t = A.ctx.currentTime + (at || 0), s = A.ctx.createBufferSource(), b = A.ctx.createBiquadFilter(), g = A.ctx.createGain();
    s.buffer = A.nb; s.loop = true; b.type = type || 'bandpass'; b.frequency.setValueAtTime(f, t); b.Q.value = q;
    if (to) b.frequency.exponentialRampToValueAtTime(to, t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    s.connect(b); b.connect(g); g.connect(bus || A.sfx); s.start(t, Math.random() * .5); s.stop(t + d + .02);
  };
  const N = A.not, NZ = A.on;
  const K = {
    chon() { N(660, .09, 'triangle', .4); },
    ok() { N(660, .1, 'triangle', .45); N(990, .18, 'triangle', .45, 0, .08); },
    vao() { [523, 659, 784, 1047].forEach((f, i) => N(f, .2, 'triangle', .4, 0, i * .08)); },
    vut() { NZ(.2, 500, 1.2, .5, 2200); },
    danh() { N(320, .12, 'triangle', .8, 150); NZ(.05, 1800, 1, .7); },
    danhhay() { K.danh(); N(1047, .16, 'triangle', .35, 0, .03); N(1568, .22, 'triangle', .3, 0, .1); },
    dap() { N(170, .5, 'sawtooth', .5, 40); NZ(.6, 900, .6, 1, 150); N(1300, .3, 'square', .12, 300); },
    nay() { N(210, .1, 'sine', .6, 110); },
    luoi() { NZ(.18, 400, 1, .4); },
    sao() { [784, 988, 1175, 1568, 1976].forEach((f, i) => N(f, .22, 'triangle', .3, 0, i * .06)); },
    diem() { [659, 784, 1047].forEach((f, i) => N(f, .25, 'triangle', .45, 0, i * .1)); NZ(1.1, 1500, .4, .22, 900, .1); },
    hut() { N(392, .22, 'triangle', .35, 330); N(294, .35, 'triangle', .35, 247, .2); },
    dem() { N(523, .16, 'triangle', .5); },
    bat() { N(1047, .45, 'triangle', .5); N(1319, .45, 'triangle', .3); },
    nhip(m) { N(m ? 1200 : 900, .05, 'square', .13); },
    chat() { N(190, .08, 'triangle', .9, 80); NZ(.06, 2600, .8, .7, 900); },
    chathay() { K.chat(); N(1319, .15, 'triangle', .3, 0, .03); },
    bao() { NZ(.11, 3200, 1.4, .3, 1800); },
    bot() { N(120, .16, 'sine', .8, 60); NZ(.12, 500, .8, .35); },
    lan() { NZ(.22, 260, 1.2, .4, 420); },
    dat() { N(420, .1, 'sine', .5, 210); NZ(.06, 1200, 1, .25); },
    coc() { N(900, .06, 'triangle', .6, 500); NZ(.05, 3000, 1.2, .5); },
    vo() { NZ(.3, 1500, .6, .7, 400); N(260, .25, 'sawtooth', .25, 90); },
    chup() { NZ(.05, 4500, 1, .8); NZ(.07, 2600, 1, .7, 0, .1); N(1568, .3, 'triangle', .25, 0, .15); },
    dao() { NZ(.12, 700, 2.5, .22, 1200); },
    bep() { NZ(.12, 200, .8, .4); N(130, .1, 'sine', .4, 90); },
    tung() { N(300, .32, 'sine', .5, 900); },
    roi() { NZ(.45, 3800, .7, .4, 2500); N(150, .12, 'sine', .6, 80); },
    xeo() { NZ(.25, 4300, .5, .05); },
    chay() { NZ(.6, 2500, .6, .4, 900); N(220, .3, 'triangle', .3, 160); },
    com() { N(TV.pick([1568, 1760, 2093, 2349, 2637]), .07, 'triangle', .16); NZ(.05, 6000, 1, .16); },
    phaolen() { N(400, .5, 'sine', .12, 1500); },
    phaono() { NZ(.7, 900, .4, .7, 200); N(110, .3, 'sine', .5, 45); for (let i = 0; i < 4; i++) N(TV.rnd(1400, 2800), .1, 'triangle', .1, 0, .1 + i * .07); },
    thang() { [523, 523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => N(f, .22, 'triangle', .45, 0, [0, .12, .24, .36, .5, .66, .78, .9][i])); }
  };
  TV.keu = function (n, x) { if (K[n]) K[n](x); };

  // Nhạc nền: [giai điệu, bè trầm], số là nốt MIDI, 0 là nghỉ
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  const BAI = {
    menu: { bpm: 108, div: 2, m: [76, 0, 79, 76, 72, 0, 74, 76, 77, 0, 74, 77, 76, 0, 0, 0, 74, 0, 77, 74, 71, 0, 72, 74, 76, 74, 72, 74, 72, 0, 0, 0], b: [48, 55, 48, 55, 53, 57, 48, 55, 43, 50, 43, 50, 48, 55, 48, 55] },
    san: { bpm: 138, div: 2, m: [72, 76, 79, 0, 81, 79, 76, 0, 74, 77, 81, 0, 79, 77, 74, 0, 72, 76, 79, 84, 0, 83, 81, 79, 77, 76, 74, 71, 72, 0, 72, 0], b: [48, 55, 52, 55, 50, 57, 53, 57, 48, 55, 52, 55, 43, 50, 48, 48] },
    bep: { bpm: 92, div: 2, m: [79, 0, 76, 0, 77, 79, 0, 76, 74, 0, 71, 0, 72, 74, 0, 0, 76, 0, 72, 0, 74, 76, 0, 72, 69, 71, 72, 74, 72, 0, 0, 0], b: [48, 52, 53, 48, 43, 47, 48, 55, 48, 52, 50, 45, 41, 43, 48, 48] },
    sinhnhat: { bpm: 150, mot: true, div: 1, n: [[67, .75], [67, .25], [69, 1], [67, 1], [72, 1], [71, 2], [67, .75], [67, .25], [69, 1], [67, 1], [74, 1], [72, 2], [67, .75], [67, .25], [79, 1], [76, 1], [72, 1], [71, 1], [69, 2], [77, .75], [77, .25], [76, 1], [72, 1], [74, 1], [72, 3]], b: [0, 48, 55, 55, 43, 50, 50, 43, 50, 50, 48, 55, 55, 48, 55, 55, 41, 53, 53, 48, 55, 43, 48, 48, 48] }
  };
  let bai = null, buoc = 0, tiep = 0, nIdx = 0, nT = 0, goc = 0;
  A.choi = function (ten, lai) { if (bai === ten && !lai) return; bai = ten; buoc = 0; nIdx = 0; goc = tiep = nT = A.ctx ? A.ctx.currentTime + .1 : 0; };
  // Số phách đã qua của bài đang chơi, để trò thái quả khớp đúng nhạc; chưa có tiếng thì trả về null
  A.phach = () => bai && A.san() && A.nhac ? (A.ctx.currentTime - goc) * BAI[bai].bpm / 60 : null;
  setInterval(function () {
    if (!bai || !A.san() || !A.nhac || document.hidden) return;
    const b = BAI[bai], now = A.ctx.currentTime, beat = 60 / b.bpm;
    if (tiep < now - .3) { const d = now + .05 - tiep; tiep += d; nT += d; goc += d; }
    if (b.n) {
      while (nIdx < b.n.length && nT < now + .25) { const e = b.n[nIdx++]; N(hz(e[0]), beat * e[1] * .95, 'triangle', 1.5, 0, nT - now, A.mus); N(hz(e[0] + 12), beat * e[1] * .7, 'sine', .5, 0, nT - now, A.mus); nT += e[1] * beat; }
      while (buoc < b.b.length && tiep < now + .25) { if (b.b[buoc]) N(hz(b.b[buoc]), beat * .9, 'triangle', 1, 0, tiep - now, A.mus); buoc++; tiep += beat; }
      return;
    }
    while (tiep < now + .25) {
      const at = tiep - now, m = b.m[buoc % b.m.length], k = buoc >> 1;
      if (m) { N(hz(m), beat * .5, 'triangle', .9, 0, at, A.mus); N(hz(m + 12), beat * .25, 'sine', .3, 0, at, A.mus); }
      if (buoc % 2 === 0) N(hz(b.b[k % b.b.length]), beat * .8, 'triangle', .9, 0, at, A.mus);
      else NZ(.04, 7000, .8, .35, 0, at, 'bandpass', A.mus);
      buoc++; tiep += beat / b.div;
    }
  }, 60);

  // ---------- hạt: tia sáng, giấy màu, pháo hoa ----------
  const MAU = TV.MAU = ['#ff5d8f', '#ffc928', '#3ecf8e', '#3fa9ff', '#a66bff', '#ff8a3c'];
  let hat = [];
  TV.xoaHat = () => { hat = []; };
  TV.hat = function (x, y, n, o) {
    o = o || {};
    if (hat.length > 260) n = Math.min(n, 4); if (hat.length > 420) return;
    for (let i = 0; i < n; i++) {
      const a = o.goc === undefined ? Math.random() * 6.283 : o.goc + TV.rnd(-1, 1) * (o.xoe || .5), v = TV.rnd(.35, 1) * (o.v || 260);
      hat.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: o.g === undefined ? 420 : o.g, r: TV.rnd(.6, 1.2) * (o.r || 6), m: o.mau ? (Array.isArray(o.mau) ? TV.pick(o.mau) : o.mau) : TV.pick(MAU), t: 0, d: TV.rnd(.6, 1.1) * (o.d || .8), k: o.k || 'tron', q: Math.random() * 6, w: TV.rnd(-6, 6) });
    }
  };
  TV.giay = function (n) { for (let i = 0; i < n; i++) hat.push({ x: TV.rnd(0, W), y: TV.rnd(-120, -10), vx: TV.rnd(-30, 30), vy: TV.rnd(110, 230), g: 0, r: TV.rnd(6, 11), m: TV.pick(MAU), t: 0, d: 6, k: 'giay', q: Math.random() * 6, w: TV.rnd(-6, 6) }); };
  let phao = [];
  TV.phaohoa = function (x, y) { phao.push({ x: x === undefined ? TV.rnd(180, W - 180) : x, y: H + 10, ty: y === undefined ? TV.rnd(100, 280) : y, t: 0, m: TV.pick(MAU) }); TV.keu('phaolen'); };
  function capnhatHat(dt) {
    for (let i = phao.length - 1; i >= 0; i--) {
      const p = phao[i]; p.t += dt / .7;
      if (p.t >= 1) { TV.hat(p.x, p.ty, 34, { v: 330, g: 170, r: 6, d: 1.3, mau: [p.m, '#fff3b0', p.m] }); TV.hat(p.x, p.ty, 10, { v: 150, g: 90, r: 9, d: 1.1, k: 'sao' }); TV.keu('phaono'); phao.splice(i, 1); }
    }
    for (let i = hat.length - 1; i >= 0; i--) {
      const p = hat[i]; p.t += dt; if (p.t > p.d || p.y > H + 40) { hat[i] = hat[hat.length - 1]; hat.pop(); continue; }
      p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.q += p.w * dt; if (p.g) p.vx *= 1 - dt * 1.2;
    }
  }
  TV.veHat = function (g) {
    phao.forEach(p => { const y = TV.lerp(p.y, p.ty, TV.out(p.t)); TV.circ(g, p.x, y, 6, '#fff3b0'); g.globalAlpha = .5; TV.box(g, p.x - 2, y, 4, 46, 2, p.m); g.globalAlpha = 1; });
    for (let i = 0; i < hat.length; i++) {
      const p = hat[i], k = 1 - p.t / p.d; g.globalAlpha = Math.min(1, k * 2.2); g.fillStyle = p.m;
      if (p.k === 'giay') { g.save(); g.translate(p.x, p.y); g.rotate(p.q); g.fillRect(-p.r, -p.r * .45 * Math.abs(Math.cos(p.q * 1.7)), p.r * 2, p.r * .9 * Math.abs(Math.cos(p.q * 1.7)) + 1); g.restore(); }
      else if (p.k === 'sao') TV.star(g, p.x, p.y, p.r * 1.5 * (.4 + k * .6), p.m, 0, 0, p.q);
      else if (p.k === 'khoi') { g.globalAlpha = k * .4; TV.circ(g, p.x, p.y, p.r * (2 - k), p.m); }
      else { g.beginPath(); g.arc(p.x, p.y, p.r * (.3 + k * .7), 0, 6.2832); g.fill(); }
    }
    g.globalAlpha = 1;
  };

  // Chữ khen bật lên
  let chu = [];
  TV.khen = function (s, x, y, o) { o = o || {}; chu = chu.filter(e => e.cho !== (o.cho || s)); chu.push({ s: s, x: x, y: y, t: 0, size: o.size || 54, fill: o.fill || '#ffffff', stroke: o.stroke || '#ff4f8b', d: o.d || 1.05, cho: o.cho || s }); };
  TV.veKhen = function (g) {
    chu.forEach(e => {
      const k = TV.back(e.t / .22); g.save(); g.globalAlpha = TV.clamp((e.d - e.t) / .25, 0, 1);
      g.translate(e.x, e.y - e.t * 26); g.scale(k, k); TV.text(g, e.s, 0, 0, e.size, { fill: e.fill, stroke: e.stroke }); g.restore();
    });
  };
  let rungT = 0, rungM = 0;
  TV.rungman = (m, d) => { rungM = m; rungT = d; };

  // ---------- chuyển cảnh ----------
  TV.canh = {}; TV.t = 0; TV.now = null;
  let cho = null, che = 0;
  TV.di = function (ten, o) { if (cho) return; if (!TV.now) { mo(ten, o); return; } cho = { ten: ten, o: o }; che = 0; };
  function mo(ten, o) { TV.xoaHat(); chu = []; phao = []; TV.now = TV.canh[ten]; TV.ten = ten; TV.now.vao(o || {}); }
  TV.dangChuyen = () => !!cho;
  TV.nhan = function (e) { // mọi điều khiển đều đi qua đây
    if (cho || !TV.now) return;
    if (TV.chan && TV.chan(e)) return;
    TV.now.nhan(e);
  };
  TV.dungHinh = null; // hàm vẽ phủ khi tạm dừng (trả về true nếu đang dừng)
  TV.buocHinh = function (dt) {
    TV.t += dt;
    if (cho) { che += dt / .28; if (che >= 1 && cho.ten) { mo(cho.ten, cho.o); cho.ten = null; } if (che >= 2) { cho = null; } }
    const dung = TV.dungHinh && TV.dungHinh();
    if (!dung) {
      if (!cho || !cho.ten) TV.now.chay(dt);
      capnhatHat(dt);
      chu.forEach(e => { e.t += dt; }); chu = chu.filter(e => e.t < e.d);
      rungT -= dt;
    }
    c.setTransform(TV.S, 0, 0, TV.S, 0, 0);
    if (rungT > 0 && !dung) c.translate(TV.rnd(-rungM, rungM), TV.rnd(-rungM, rungM));
    TV.now.ve(c); TV.veHat(c); if (TV.now.veTren) TV.now.veTren(c); TV.veKhen(c);
    c.setTransform(TV.S, 0, 0, TV.S, 0, 0);
    if (TV.vePhu) TV.vePhu(c);
    if (cho) { // màn kéo hình tròn màu hồng
      const k = che < 1 ? TV.smooth(che) : TV.smooth(2 - che), R = 760 * (1 - k);
      c.beginPath(); c.rect(-5, -5, W + 10, H + 10); c.arc(W / 2, H / 2, R, 0, 6.2832, true); c.fillStyle = '#ff8fb8'; c.fill();
    }
  };
  let truoc = 0, cham = 0, dem = 0;
  TV.batDau = function () {
    (function vong(t) {
      requestAnimationFrame(vong);
      if (TV.tay) return; // thử nghiệm: tự bước khung hình
      const dt = Math.min(.05, (t - truoc) / 1000 || .016); truoc = t; TV.buocHinh(dt);
      // Tivi vẽ không kịp thì hạ độ nét một lần thay vì giật
      if (tran > 1 && !document.hidden) { cham += dt; if (++dem >= 150) { if (cham / dem > 1 / 38) { tran = 1; resize(); } cham = dem = 0; } }
    })(0);
  };
})();
