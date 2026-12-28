/* Môn 4: chém hoa quả */
(function () {
'use strict';
var G = window.G, ps, F = [], H = [], S, T, DAI = 45, gen, hinh = null, nen = null, vet, vc, rung, chop, chu;
G.the = G.the || {};
/* r bán kính, v màu vỏ, t màu ruột, n màu nước ép */
var Q = {
  dua: { r: 88, v: '#37a845', t: '#ff5468', n: '#ff5468' }, cam: { r: 66, v: '#ff9a1f', t: '#ffc35c', n: '#ffa62e' }, tao: { r: 64, v: '#e8344a', t: '#fff3cf', n: '#ffe9a8' },
  kiwi: { r: 58, v: '#9a6b3f', t: '#9be04a', n: '#8edb3c' }, thanh: { r: 72, v: '#f0388a', t: '#ffffff', n: '#ff7ec0' }, xoai: { r: 68, v: '#ffc21f', t: '#ffdf6b', n: '#ffd23c' }, dau: { r: 54, v: '#ff3850', t: '#ff9aa8', n: '#ff4d68' }
}, IDS = Object.keys(Q);
function shape(c, id, r) {
  c.beginPath();
  if (id === 'dau') { c.moveTo(0, r); c.bezierCurveTo(-r * 0.7, r * 0.6, -r * 1.15, -r * 0.2, -r * 0.75, -r * 0.7); c.quadraticCurveTo(0, -r * 1.05, r * 0.75, -r * 0.7); c.bezierCurveTo(r * 1.15, -r * 0.2, r * 0.7, r * 0.6, 0, r); }
  else if (id === 'tao') { c.moveTo(0, -r * 0.72); c.bezierCurveTo(r * 0.5, -r * 1.15, r * 1.15, -r * 0.7, r, 0); c.bezierCurveTo(r * 0.95, r * 0.7, r * 0.4, r * 1.1, 0, r * 0.88); c.bezierCurveTo(-r * 0.4, r * 1.1, -r * 0.95, r * 0.7, -r, 0); c.bezierCurveTo(-r * 1.15, -r * 0.7, -r * 0.5, -r * 1.15, 0, -r * 0.72); }
  else if (id === 'xoai') c.ellipse(0, 0, r * 1.08, r * 0.82, -0.35, 0, G.TAU);
  else c.ellipse(0, 0, r, r * (id === 'kiwi' ? 0.86 : id === 'thanh' ? 0.92 : 1), 0, 0, G.TAU);
  c.closePath();
}
function whole(c, id) {
  var q = Q[id], r = q.r, i; if (id === 'thanh') { c.fillStyle = '#6fce4e'; for (i = 0; i < 9; i++) { var a = i * G.TAU / 9; c.save(); c.rotate(a); c.beginPath(); c.moveTo(-15, -r * 0.8); c.lineTo(6, -r * 1.24); c.lineTo(17, -r * 0.8); c.fill(); c.restore(); } }
  shape(c, id, r); var g = c.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r * 1.15); g.addColorStop(0, G.shade(q.v, 0.4)); g.addColorStop(0.55, q.v); g.addColorStop(1, G.shade(q.v, -0.28)); c.fillStyle = g; c.fill();
  c.save(); c.clip();
  if (id === 'dua') { c.strokeStyle = '#1d7a30'; c.lineWidth = 13; for (i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 20, -r); c.quadraticCurveTo(i * 58, 0, i * 20, r); c.stroke(); } }
  if (id === 'dau') { c.fillStyle = '#ffe066'; for (i = 0; i < 14; i++) { G.el(c, -34 + (i * 29) % 72, -26 + Math.floor(i / 3) * 16, 2.6, 4.5); c.fill(); } }
  if (id === 'cam') { c.fillStyle = 'rgba(200,90,0,.3)'; for (i = 0; i < 22; i++) { G.el(c, -r + (i * 47) % (2 * r), -r + (i * 31) % (2 * r), 2.6, 2.6); c.fill(); } }
  if (id === 'xoai') { c.fillStyle = 'rgba(255,90,60,.4)'; G.el(c, 30, -30, 40, 30); c.fill(); }
  if (id === 'thanh') { c.fillStyle = '#ff7eb8'; for (i = 0; i < 6; i++) { G.el(c, -30 + (i * 37) % 70, -26 + i * 11, 11, 7, 0.5); c.fill(); } }
  c.fillStyle = 'rgba(255,255,255,.55)'; G.el(c, -r * 0.42, -r * 0.46, r * 0.24, r * 0.14, -0.7); c.fill(); c.restore();
  shape(c, id, r); c.lineWidth = 5; c.strokeStyle = G.shade(q.v, -0.45); c.stroke();
  if (id === 'tao' || id === 'cam' || id === 'xoai') { c.strokeStyle = '#7a4a22'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -r * 0.74); c.lineTo(6, -r * 1.02); c.stroke(); c.fillStyle = '#4cbf4c'; G.el(c, 24, -r * 0.98, 19, 9, -0.35); c.fill(); }
  if (id === 'dau') { c.fillStyle = '#4cbf4c'; for (i = -2; i <= 2; i++) { G.el(c, i * 15, -r * 0.8, 8, 17, i * 0.5); c.fill(); } }
}
function half(c, id) {                                    // nửa trên (y < 0) với mặt cắt
  var q = Q[id], r = q.r, i; c.save(); c.beginPath(); c.rect(-200, -200, 400, 200); c.clip();
  if (id === 'thanh') { c.fillStyle = '#6fce4e'; for (i = -2; i <= 2; i++) { c.save(); c.rotate(i * 0.62); c.beginPath(); c.moveTo(-15, -r * 0.8); c.lineTo(6, -r * 1.24); c.lineTo(17, -r * 0.8); c.fill(); c.restore(); } }
  shape(c, id, r); c.fillStyle = q.v; c.fill(); c.lineWidth = 5; c.strokeStyle = G.shade(q.v, -0.45); c.stroke();
  if (id === 'dua') { shape(c, id, r * 0.89); c.fillStyle = '#eaffd8'; c.fill(); } shape(c, id, r * (id === 'dua' ? 0.8 : 0.86)); c.fillStyle = q.t; c.fill(); c.save(); c.clip();
  if (id === 'dua') { c.fillStyle = '#3a1a28'; for (i = 0; i < 7; i++) { G.el(c, -50 + i * 17, -20 - (i % 3) * 15, 4, 7, 0.2); c.fill(); } }
  if (id === 'kiwi') { c.fillStyle = '#2c3a18'; for (i = 0; i < 12; i++) { var a = Math.PI + (i + 0.5) * Math.PI / 12; G.el(c, Math.cos(a) * 26, Math.sin(a) * 26, 2.6, 5, a + 1.57); c.fill(); } c.fillStyle = '#f4ffd6'; G.el(c, 0, 0, 15, 15); c.fill(); }
  if (id === 'thanh') { c.fillStyle = '#2b2142'; for (i = 0; i < 26; i++) { G.el(c, -56 + (i * 41) % 112, -5 - (i * 17) % 52, 2.7, 2.7); c.fill(); } }
  if (id === 'cam') { c.strokeStyle = '#fff3d8'; c.lineWidth = 4; for (i = 0; i <= 6; i++) { var b = Math.PI + i * Math.PI / 6; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(b) * r, Math.sin(b) * r); c.stroke(); } }
  if (id === 'tao') { c.fillStyle = '#5b2e1c'; G.el(c, -9, -14, 4, 8, 0.3); c.fill(); G.el(c, 9, -14, 4, 8, -0.3); c.fill(); }
  if (id === 'dau') { c.fillStyle = '#ffe3e6'; G.el(c, 0, 0, 14, 30); c.fill(); }
  if (id === 'xoai') { c.fillStyle = '#f2c25a'; G.el(c, 0, 0, 34, 17); c.fill(); }
  c.restore(); c.restore();
}
function bom(c) { c.save(); G.el(c, 0, 0, 62, 62); var g = c.createRadialGradient(-22, -24, 6, 0, 0, 70); g.addColorStop(0, '#8a86b8'); g.addColorStop(0.5, '#443f6b'); g.addColorStop(1, '#241f42'); c.fillStyle = g; c.fill(); c.lineWidth = 6; c.strokeStyle = '#ff4d5e'; c.stroke(); c.fillStyle = '#5d578a'; c.fillRect(-15, -78, 30, 20); c.strokeStyle = '#e0c08a'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -78); c.quadraticCurveTo(8, -100, 32, -96); c.stroke();
  c.strokeStyle = '#fff'; c.lineWidth = 9; c.beginPath(); c.moveTo(-28, -10); c.lineTo(-10, 6); c.moveTo(-10, -10); c.lineTo(-28, 6); c.moveTo(10, -10); c.lineTo(28, 6); c.moveTo(28, -10); c.lineTo(10, 6); c.stroke(); c.lineWidth = 6; c.beginPath(); c.arc(0, 34, 14, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); c.restore(); }
function sprite(fn) { return G.layer(260, 260, function (c) { c.translate(130, 130); fn(c); }, 0.8); }
function build() {
  hinh = { bom: sprite(bom) }; IDS.forEach(function (id) { hinh[id] = sprite(function (c) { whole(c, id); }); hinh[id + '2'] = sprite(function (c) { half(c, id); }); });
  hinh.sao = sprite(function (c) { G.star(c, 78); var g = c.createLinearGradient(0, -70, 0, 70); g.addColorStop(0, '#fff6b8'); g.addColorStop(1, '#ffb800'); c.fillStyle = g; c.lineJoin = 'round'; c.fill(); c.lineWidth = 9; c.strokeStyle = '#c97f00'; c.stroke(); c.fillStyle = '#6b3f00'; G.el(c, -15, -2, 5, 8); c.fill(); G.el(c, 15, -2, 5, 8); c.fill(); c.strokeStyle = '#6b3f00'; c.lineWidth = 5; c.beginPath(); c.arc(0, 10, 11, 0.2, 2.9); c.stroke(); });
  nen = G.layer(1920, 1080, function (c) {
    var g = c.createLinearGradient(0, 0, 0, 1080); g.addColorStop(0, '#3a2a9c'); g.addColorStop(1, '#8b5cf0'); c.fillStyle = g; c.fillRect(0, 0, 1920, 1080);
    c.fillStyle = 'rgba(255,255,255,.06)'; for (var i = 0; i < 16; i++) { var a = i * G.TAU / 16; c.beginPath(); c.moveTo(960, 620); c.lineTo(960 + Math.cos(a) * 1500, 620 + Math.sin(a) * 1500); c.lineTo(960 + Math.cos(a + 0.2) * 1500, 620 + Math.sin(a + 0.2) * 1500); c.fill(); }
    c.globalAlpha = 0.08; G.chan(c, 960, 640, 12, '#fff'); c.globalAlpha = 1;
    c.fillStyle = '#ff6b6b'; for (i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#fff4e6' : '#ff5a6e'; c.beginPath(); c.moveTo(i * 120, 0); c.lineTo(i * 120 + 120, 0); c.lineTo(i * 120 + 120, 44); c.arc(i * 120 + 60, 44, 60, 0, Math.PI); c.fill(); }
    c.fillStyle = '#c07a3d'; c.fillRect(0, 1010, 1920, 70); c.fillStyle = '#d99250'; c.fillRect(0, 1010, 1920, 16); c.fillStyle = 'rgba(90,40,10,.25)'; for (i = 0; i < 16; i++) c.fillRect(i * 128 + 20, 1030, 5, 50);
  }, 0.7);
  vet = document.createElement('canvas'); vet.width = 640; vet.height = 360; vc = vet.getContext('2d'); vc.scale(1 / 3, 1 / 3);
}
function st(p) { return S[ps.indexOf(p)]; }
function spawn() {
  var n = 1 + Math.floor(Math.random() * Math.min(4, 1.6 + ps.length * 0.5 + T / 20)), easy = ps.some(function (p) { return p.level === 'easy'; });
  for (var i = 0; i < n; i++) {
    var x = G.rnd(260, 1660), id = Math.random() < (easy ? 0.09 : 0.16) && T > 5 ? 'bom' : Math.random() < 0.05 && T > 8 ? 'sao' : G.pick(IDS), hgt = G.rnd(620, 900), vy = -Math.sqrt(2 * 1150 * hgt);
    F.push({ id: id, x: x, y: 1160, vx: (960 - x) * G.rnd(0.05, 0.36) + G.rnd(-70, 70), vy: vy, r: id === 'bom' ? 60 : id === 'sao' ? 74 : Q[id].r, a: G.rnd(0, 6), w: G.rnd(-2.4, 2.4), cho: i * G.rnd(0.05, 0.2) });
  }
  G.am.play('chuyen');
}
function cut(s, f, ang) {
  var q = Q[f.id]; f.het = true; G.am.play(f.id === 'bom' ? 'bom' : 'chem');
  if (f.id === 'bom') {
    s.diem = Math.max(0, s.diem - 3); s.loi = 1; rung = 0.5; chop = 0.35; G.rung(s.p, 260, '#ff4d5e', 110); chu.push({ x: f.x, y: f.y, s: '-3', col: '#ff8a96', m: 0 }); s.day = 0;
    if (s.p.level !== 'easy') s.khoa = 1; G.burst(f.x, f.y, 34, ['#ffb347', '#ff6b6b', '#5d578a', '#fff'], 760, { r: 13, g: 200 }); return;
  }
  var d = f.id === 'sao' ? 5 : 1; s.diem += d; s.day++; s.dayT = 0.42; s.dx = f.x; s.dy = f.y; G.rung(s.p, 30, '', 0);
  if (f.id === 'sao') { G.am.play('combo'); G.burst(f.x, f.y, 26, ['#ffe066', '#fff', '#ffb800'], 700, { k: 'sao', r: 12 }); chu.push({ x: f.x, y: f.y, s: '+5', col: '#ffe066', m: 0 }); return; }
  chu.push({ x: f.x, y: f.y - 20, s: '+1', col: '#fff', m: 0 });
  [0, 1].forEach(function (k) { var n = ang + (k ? Math.PI : 0) - Math.PI / 2; H.push({ id: f.id, x: f.x, y: f.y, vx: f.vx + Math.cos(n) * 250, vy: Math.min(f.vy, 0) * 0.35 + Math.sin(n) * 250, a: ang + k * Math.PI, w: G.rnd(1, 3.4) * (k ? -1 : 1) }); });
  G.burst(f.x, f.y, 16, [q.n, q.t, G.shade(q.n, 0.3)], 760, { r: 9 }); G.burst(f.x, f.y, 8, [q.n], 520, { a: ang, sp: 0.35, r: 7 });
  vc.fillStyle = q.n; vc.globalAlpha = 0.6; for (var i = 0; i < 9; i++) { var a = G.rnd(0, 6.3), l = i ? G.rnd(20, 125) : 0, r = i ? G.rnd(6, 26) : G.rnd(46, 66); G.el(vc, f.x + Math.cos(a) * l, f.y + Math.sin(a) * l, r, r * G.rnd(0.7, 1), a); vc.fill(); } vc.globalAlpha = 1;
}
function seg(s, x0, y0, x1, y1, them) {
  if (s.khoa > 0) return; var dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
  for (var i = 0; i < F.length; i++) { var f = F[i]; if (f.het || f.cho > 0) continue; var u = G.clamp(((f.x - x0) * dx + (f.y - y0) * dy) / L2, 0, 1), ex = f.x - x0 - dx * u, ey = f.y - y0 - dy * u, r = f.r + (f.id === 'bom' ? -12 : them); if (ex * ex + ey * ey < r * r) cut(s, f, Math.atan2(dy, dx)); }
}
function put(s, x, y, tay) {
  var n = performance.now() / 1000, l = s.pt[s.pt.length - 1], easy = s.p.level === 'easy';
  if (l && n - l.t < 0.2) { var d = Math.hypot(x - l.x, y - l.y), v = d / Math.max(0.012, n - l.t); s.nhanh = tay || v > (easy ? 520 : 850); if (s.nhanh && d > 3) { seg(s, l.x, l.y, x, y, easy ? 46 : 20); if (!(s.keu > n)) { s.keu = n + 0.3; G.am.play('vut'); } } } else if (tay) s.pt.length = 0;
  s.pt.push({ x: x, y: y, t: n, v: s.nhanh }); if (s.pt.length > 14) s.pt.shift(); s.x = x; s.y = y; s.co = n;
}
G.the.chem = {
  start: function (list) { if (!hinh) build(); ps = list.filter(function (p) { return !p.bot; }); F.length = H.length = 0; T = 0; gen = 0.3; rung = chop = 0; chu = []; vc.clearRect(0, 0, 1920, 1080); S = ps.map(function (p, i) { return { p: p, diem: 0, pt: [], day: 0, dayT: 0, khoa: 0, loi: 0, x: 960, y: 500, co: 0 }; }); },
  mode: function () { return { mode: 'chem', nhac: 'Vung tay hoặc vuốt để chém!' }; },
  state: function (p, d) { var s = st(p); if (s && typeof d.x === 'number' && typeof d.y === 'number') { if (d.u) { s.pt.length = 0; return; } put(s, G.clamp(d.x, 0, 1) * 1920, G.clamp(d.y, 0, 1) * 1080, d.d); } },
  msg: function (p, m) {
    if (m.k !== 'slash') return; var s = st(p), b = null; if (!s) return;   // máy không có con quay: vung là chém quả gần nhất
    F.forEach(function (f) { if (!f.het && f.cho <= 0 && f.id !== 'bom' && f.y < 960 && (!b || f.y < b.y)) b = f; });
    var x = b ? b.x : G.rnd(500, 1400), y = b ? b.y : 540, a = G.rnd(-0.9, 0.9) + (Math.random() < 0.5 ? Math.PI : 0); s.pt.length = 0; put(s, x - Math.cos(a) * 260, y - Math.sin(a) * 260, 1); put(s, x + Math.cos(a) * 260, y + Math.sin(a) * 260, 1);
  },
  update: function (dt) {
    var truoc = T; T += dt; gen -= dt; rung = Math.max(0, rung - dt); chop = Math.max(0, chop - dt);
    if (T > DAI - 5.5 && T < DAI && Math.floor(T) !== Math.floor(truoc)) G.am.play('dem');
    if (gen <= 0 && T < DAI - 1.2) { spawn(); gen = G.rnd(0.75, 1.35) * (1 - T / 150) / (0.82 + ps.length * 0.18); }
    var i, f; for (i = F.length - 1; i >= 0; i--) { f = F[i]; if (f.cho > 0) { f.cho -= dt; continue; } f.vy += 1150 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.a += f.w * dt; if (f.het || f.y > 1240) F.splice(i, 1); }
    for (i = H.length - 1; i >= 0; i--) { f = H[i]; f.vy += 1500 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.a += f.w * dt; if (f.y > 1240) H.splice(i, 1); }
    S.forEach(function (s) { s.khoa = Math.max(0, s.khoa - dt); s.loi = Math.max(0, s.loi - dt); if (s.dayT > 0) { s.dayT -= dt; if (s.dayT <= 0) { if (s.day >= 3) { s.diem += s.day; chu.push({ x: s.dx, y: s.dy - 90, s: 'LIÊN HOÀN +' + s.day, col: '#ffe066', m: 0, to: 1 }); G.am.play('combo'); G.am.reo(0.06); } s.day = 0; } } });
    for (i = chu.length - 1; i >= 0; i--) { chu[i].m += dt; if (chu[i].m > 1) chu.splice(i, 1); }
    if (Math.floor(T * 5) !== Math.floor(truoc * 5)) { vc.save(); vc.globalCompositeOperation = 'destination-out'; vc.globalAlpha = 0.055; vc.fillRect(0, 0, 1920, 1080); vc.restore(); }
    return T > DAI + 1.4;
  },
  result: function () { return S.slice().sort(function (a, b) { return b.diem - a.diem; }).map(function (s) { return { p: s.p, txt: s.diem + ' điểm', phu: 'trong 45 giây', don: s.diem >= 40 ? 1 : s.diem >= 22 ? 2 : 3 }; }); },
  draw: function (c, t) {
    var i, f; c.save(); if (rung > 0) c.translate(Math.sin(t * 90) * 20 * rung, Math.cos(t * 77) * 16 * rung);
    c.drawImage(nen, 0, 0, 1920, 1080); c.drawImage(vet, 0, 0, 1920, 1080);
    function ve(n, x, y, a, k) { c.save(); c.translate(x, y); c.rotate(a); c.drawImage(n, -130 * k, -130 * k, 260 * k, 260 * k); c.restore(); }
    H.forEach(function (h) { ve(hinh[h.id + '2'], h.x, h.y, h.a, 1.12); });
    for (i = 0; i < F.length; i++) { f = F[i]; if (f.cho > 0 || f.het) continue; if (f.id === 'sao') { c.fillStyle = 'rgba(255,240,150,.25)'; G.el(c, f.x, f.y, 118 + Math.sin(t * 9) * 10, 118 + Math.sin(t * 9) * 10); c.fill(); } ve(hinh[f.id], f.x, f.y, f.id === 'bom' ? f.a * 0.3 : f.a, 1.12); if (f.id === 'bom') { var q = f.a * 0.3, bx = f.x + Math.sin(q) * 104 + 34 * Math.cos(q), by = f.y - Math.cos(q) * 104 + 34 * Math.sin(q); c.save(); c.translate(bx, by); c.rotate(t * 9); c.fillStyle = '#ffe066'; G.star(c, 24 + Math.sin(t * 40) * 6); c.fill(); c.fillStyle = '#fff'; G.star(c, 11); c.fill(); c.restore(); } }
    G.partsDraw(c); c.restore();
    var n = performance.now() / 1000; S.forEach(function (s) { blade(c, s, n, t); });
    chu.forEach(function (h) { G.text(c, h.s, h.x, h.y - h.m * 90, h.to ? 84 : 62, { fill: h.col, stroke: '#33205f' }); });
    if (chop > 0) { c.fillStyle = 'rgba(255,255,255,' + chop * 1.6 + ')'; c.fillRect(0, 0, 1920, 1080); }
    S.forEach(function (s, i) { var w = 400, x = 960 - S.length * w / 2 + i * w + 14; if (S.length > 0) { G.pill(c, x, 958, w - 28, 92, s.loi > 0 ? '#ff4d5e' : s.p.color); c.save(); c.translate(x + 56, 1000); c.scale(0.76, 0.76); G.head(c, s.p.pet, { t: t, mat: s.loi > 0 ? 'choang' : s.day > 1 ? 'cuoi' : '', mieng: s.day > 1 ? 'ha' : '' }); c.restore(); G.text(c, s.p.name.slice(0, 8), x + 112, 1003, 38, { align: 'left' }); G.text(c, s.diem, x + w - 62, 1003, 64, { align: 'right', stroke: 'rgba(40,20,80,.6)', w: 8 }); } });
    var con = Math.max(0, Math.ceil(DAI - T)); G.text(c, con, 960, 150, con <= 5 ? 130 + Math.sin(t * 12) * 10 : 110, { fill: con <= 5 ? '#ffe066' : '#fff', stroke: '#33205f' });
    if (T >= DAI) G.text(c, 'HẾT GIỜ!', 960, 540, 190, { fill: '#ffe066', stroke: '#33205f' });
  }, tuve: true
};
function blade(c, s, n, t) {
  var p = s.pt.filter(function (q) { return n - q.t < 0.24; });
  if (p.length > 1) [[1, s.p.color, 0.55], [0.62, G.shade(s.p.color, 0.6), 0.9], [0.3, '#fff', 1]].forEach(function (k) {
    var a = [], b = [], i; for (i = 0; i < p.length; i++) { var q = p[Math.max(0, i - 1)], r = p[Math.min(p.length - 1, i + 1)], dx = r.x - q.x, dy = r.y - q.y, d = Math.hypot(dx, dy) || 1, w = 26 * k[0] * (i / (p.length - 1)) * (p[i].v ? 1 : 0.35); if (i === p.length - 1) w *= 0.3; a.push([p[i].x - dy / d * w, p[i].y + dx / d * w]); b.unshift([p[i].x + dy / d * w, p[i].y - dx / d * w]); }
    c.beginPath(); a.concat(b).forEach(function (z, i) { if (i) c.lineTo(z[0], z[1]); else c.moveTo(z[0], z[1]); }); c.closePath(); c.fillStyle = k[1]; c.globalAlpha = k[2]; c.fill(); c.globalAlpha = 1;
  });
  if (n - s.co < 1.5) { c.save(); c.translate(s.x, s.y); c.globalAlpha = s.khoa > 0 ? 0.35 : 1; G.el(c, 0, 0, 30, 30); c.fillStyle = s.p.color; c.fill(); c.lineWidth = 5; c.strokeStyle = '#fff'; c.stroke(); G.chan(c, 0, 2, 0.8, '#fff'); c.restore(); }
}
})();
