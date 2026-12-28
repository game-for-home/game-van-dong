/* Môn 1: chạy vượt rào 110m */
(function () {
'use strict';
var G = window.G, L = [], hur = [], ppm = 95, cam = -3, T = 0, firstDone = 0, DAI = 110, DUR = 0.74, top = 452, bot = 1056;
G.the = G.the || {};
function human() { return L.filter(function (l) { return !l.p.bot; }); }
G.the.chay = {
  can: 4,
  start: function (ps) {
    T = 0; firstDone = 0; ppm = 95; cam = -3; hur = [];
    for (var i = 0; i < 10; i++) hur.push(13.7 + i * 9.14);
    L = ps.map(function (p, i) { return { p: p, i: i, x: 0, v: 0, e: 0, f: Math.random() * 6, j: -1, cho: false, trip: 0, nga: {}, bao: -1, xong: 0, ai: G.rnd(0.4, 0.5), le: 1 - i * 1.6 + G.rnd(-0.8, 0.8), qua: 0 }; });
  },
  mode: function () { return { mode: 'chay', nhac: 'Lắc để chạy!' }; },
  msg: function (p, m) {
    var l = L.filter(function (q) { return q.p === p; })[0]; if (!l || l.xong) return;
    if (m.k === 'step') l.e = Math.min(1, l.e + 0.13 * m.p * (p.level === 'easy' ? 1.35 : 1));
    else if (m.k === 'jump' || m.k === 'flick') jump(l, m.k === 'flick');
  },
  update: function (dt) {
    T += dt; var lead = 0, i; L.forEach(function (l) { if (!l.p.bot) lead = Math.max(lead, l.x); });
    var all = Math.max.apply(null, L.map(function (l) { return l.x; }));
    L.forEach(function (l) {
      if (l.p.bot && !l.xong) {
        var want = G.clamp(l.ai + (lead + l.le - l.x) * 0.06 + Math.sin(T * 0.8 + l.i * 2) * 0.05, 0.08, 0.9); l.e += (want - l.e) * dt * 2;
        var n = next(l); if (n >= 0 && l.j < 0 && l.bao !== n && hur[n] - l.x < l.v * 0.4 + 0.2) { l.bao = n; if (Math.random() < 0.86) l.j = 0; }
      } else l.e = Math.max(0, l.e - dt * 0.58 * (0.4 + l.e));
      var easy = l.p.level === 'easy', tgt = l.e > 0.025 ? 1.3 + 5 * l.e : 0;
      tgt *= 1 + G.clamp((all - l.x) / 50, 0, 0.22);
      if (l.xong) { tgt = l.x < DAI + 5.5 - l.i * 0.35 ? 3.4 : 0; if (!tgt) l.v = 0; }
      l.v += (tgt - l.v) * Math.min(1, dt * 3.4); if (l.trip > 0) { l.trip -= dt; l.v = Math.min(l.v, 2.4); }
      if (l.j >= 0) { l.v = Math.max(l.v, 2.4); l.j += dt / DUR; if (l.j >= 1) { l.j = -1; for (i = 0; i < 4; i++) G.puff({ x: sx(l.x), y: ly(l), vx: G.rnd(-90, 40), vy: G.rnd(-90, -10), g: 200, r: G.rnd(6, 12), col: 'rgba(255,225,200,.8)', l: 0.4, m: 0 }); } }
      var x0 = l.x; l.x += l.v * dt; var oldf = l.f; l.f += dt * (4 + l.v * 2.5) * (l.v > 0.15 ? 1 : 0);
      if (!l.p.bot && Math.floor(oldf / Math.PI) !== Math.floor(l.f / Math.PI) && l.j < 0) G.am.play('buoc');
      var k = next(l), d = k >= 0 ? hur[k] - l.x : 99;
      l.vung = !l.xong && d > 0 && d < zone(l) && l.j < 0;
      if (l.vung && !l.p.bot && l.bao !== k) { l.bao = k; G.gui(l.p, { k: 'nhay' }); }
      if (l.cho && d <= l.v * 0.36 + 0.3) { l.cho = false; hop(l); }
      for (i = 0; i < hur.length; i++) if (x0 < hur[i] && l.x >= hur[i] && !l.xong) {
        l.cho = false;
        if (l.j > 0.06 && l.j < 0.94) { l.qua++; l.e = Math.min(1, l.e + 0.07); if (!l.p.bot) { G.am.play('qua'); G.burst(sx(l.x), ly(l) - 130 * sc(), 7, ['#fff', '#ffe066'], 330, { k: 'sao', r: 8, g: 300 }); } }
        else { l.nga[i] = 0.001; l.trip = 0.6; l.v *= 0.55; l.e *= easy ? 0.8 : 0.65; if (!l.p.bot) { G.am.play('vap'); G.rung(l.p, 90, '#ff9a3c', 180); } G.burst(sx(l.x), ly(l) - 20, 9, ['#ffd9b0', '#fff'], 260, { r: 8, l: 0.5 }); }
      }
      for (i in l.nga) l.nga[i] = Math.min(1, l.nga[i] + dt * 4);
      if (!l.xong && l.x >= DAI) { l.xong = T; if (!firstDone) firstDone = T; G.am.play('combo'); G.am.reo(0.09); G.confetti(26, sx(DAI), ly(l) - 160); G.rung(l.p, 200, '#ffe066', 1040); }
    });
    var xs = L.map(function (l) { return Math.min(l.x, DAI + 4); }), a = Math.min.apply(null, xs), b = Math.max.apply(null, xs);
    ppm += (G.clamp(1250 / (b - a + 5), 54, 96) - ppm) * Math.min(1, dt * 1.6);
    var view = 1920 / ppm, want2 = Math.min(Math.max(a - 330 / ppm, b - view * 0.66), DAI + 9 - view); cam += (want2 - cam) * Math.min(1, dt * 5);
    var left = human().filter(function (l) { return !l.xong; });
    if (!left.length) { if (!this.end) this.end = T + 2.2; } else if (firstDone && T > firstDone + 28) this.end = this.end || T;
    if (this.end && T >= this.end) { this.end = 0; return true; }
  },
  result: function () {
    return L.slice().sort(function (a, b) { return (a.xong || 999 - a.x) - (b.xong || 999 - b.x); }).map(function (l) { return { p: l.p, txt: l.xong ? l.xong.toFixed(1) + ' giây' : Math.floor(l.x) + ' m', phu: l.qua + '/10 rào' }; });
  },
  draw: function (c, t) {
    G.sky(c, 1920, 330); G.cloud(c, 300 - cam * 4 % 2300, 90, 0.9); G.cloud(c, 1200 - cam * 4 % 2300, 60, 1.1); G.cloud(c, 1900 - cam * 4 % 2300, 120, 0.7);
    G.stands(c, 172, cam * ppm * 0.55, t, firstDone > 0);
    c.fillStyle = '#63c96b'; c.fillRect(0, 436, 1920, 30);
    var n = L.length, h = (bot - top) / n, i, k, x, s = sc();
    var g = c.createLinearGradient(0, top, 0, bot); g.addColorStop(0, '#e8683f'); g.addColorStop(1, '#f58a5a'); c.fillStyle = g; c.fillRect(0, top, 1920, bot - top + 30);
    for (k = Math.floor(cam / 2) * 2; sx(k) < 1920; k += 2) if (((k / 2) % 2 + 2) % 2 === 0) { c.fillStyle = 'rgba(255,255,255,.06)'; c.fillRect(sx(k), top, 2 * ppm, bot - top); }
    c.fillStyle = 'rgba(255,255,255,.92)'; for (i = 0; i <= n; i++) c.fillRect(0, top + i * h - 3, 1920, 6);
    c.fillStyle = '#5bbf63'; c.fillRect(0, bot + 3, 1920, 40);
    for (k = 0; k <= DAI; k += 10) { x = sx(k); if (x > -80 && x < 2000) { c.globalAlpha = 0.5; if (k && k < DAI) for (i = 0; i < n; i++) G.text(c, k + 'm', x, top + h * i + h * 0.24, 30 + 10 / n, { fill: '#fff' }); c.globalAlpha = 1; if (!k) { c.fillStyle = '#fff'; c.fillRect(x + 36, top, 10, bot - top); } } }
    x = sx(DAI); if (x < 2100) { for (i = 0; i < 24; i++) for (k = 0; k < 3; k++) { c.fillStyle = (i + k) % 2 ? '#fff' : '#33304a'; c.fillRect(x + k * 16, top + i * (bot - top) / 24, 16, (bot - top) / 24 + 1); } }
    for (var li = 0; li < n; li++) {
      var l = L[li], y = ly(l);
      for (i = 0; i < hur.length; i++) { x = sx(hur[i]); if (x > -100 && x < 2020) hurdle(c, x, y, s, l.nga[i] || 0, l.vung && hur[i] - l.x < 5 && hur[i] > l.x, t); }
      var up = l.j >= 0 ? Math.sin(Math.PI * l.j) * 118 * s : 0, px = sx(l.x), d = l.trip > 0 ? 'vap' : l.j >= 0 ? 'nhay' : l.xong && l.v < 1 ? 'mung' : l.v > 0.15 ? 'chay' : 'dung';
      if (px > -60) G.pet(c, l.p.pet, px, y - up, s, { dang: d, pha: l.f, nhanh: G.clamp(l.v / 5.6, 0.2, 1), t: t + li, cao: up / s, so: li + 1, quyet: true });
      if (l.trip > 0) for (k = 0; k < 3; k++) { c.save(); c.translate(px + 20 + Math.cos(t * 7 + k * 2.1) * 50 * s, y - 215 * s + Math.sin(t * 7 + k * 2.1) * 13); c.fillStyle = '#ffe066'; G.star(c, 13); c.fill(); c.restore(); }
      if (px <= -10) { G.pill(c, 14, y - 70, 120, 56, l.p.color); G.text(c, '◀', 40, y - 42, 30); c.save(); c.translate(94, y - 44); c.scale(0.4, 0.4); G.head(c, l.p.pet, {}); c.restore(); }
      else G.the_ten(c, l.p, Math.max(110, px - 105 * s - 60), y - 26, 0.92);
      if (l.vung && !l.cho && !l.p.bot) { var b = 1 + Math.sin(t * 16) * 0.06; c.save(); c.translate(px + 40, y - 262 * s); c.scale(b, b); G.pill(c, -92, -30, 184, 60, '#ffe066'); G.text(c, 'NHẢY!', 0, 0, 40, { fill: '#5a2a00' }); c.restore(); }
    }
    x = sx(DAI) + 24; if (x < 2150) { c.fillStyle = '#ff4d5e'; c.fillRect(x - 9, 226, 18, top - 226); G.rr(c, x - 150, 196, 300, 84, 18); c.fillStyle = '#ffe066'; c.fill(); G.text(c, 'VỀ ĐÍCH', x, 238, 56, { fill: '#5a2a00' }); }
    /* thanh đường đua */
    G.pill(c, 300, 34, 1320, 44, 'rgba(40,25,90,.75)');
    for (i = 0; i < hur.length; i++) { c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(330 + hur[i] / DAI * 1250, 44, 4, 24); }
    L.forEach(function (l) { c.save(); c.translate(330 + Math.min(1, l.x / DAI) * 1250, 54); c.scale(0.5, 0.5); G.head(c, l.p.pet, {}); c.restore(); });
    G.text(c, T.toFixed(1), 1770, 56, 60, { stroke: '#33205f' });
  }
};
function sc() { return Math.min(1.12, (bot - top) / L.length / 196); }
function ly(l) { var h = (bot - top) / L.length; return top + h * l.i + h * 0.86; }
function sx(m) { return (m - cam) * ppm; }
function next(l) { for (var i = 0; i < hur.length; i++) if (hur[i] > l.x) return i; return -1; }
function zone(l) { return l.p.level === 'easy' ? 4.4 : 3.2; }
function hop(l) { if (l.j < 0 && l.trip <= 0) { l.j = 0; if (!l.p.bot) { G.am.play('nhay'); G.rung(l.p, 35, '#bff3ff', 700); } } }
function jump(l, flick) {
  if (l.j >= 0 || l.cho) return; var k = next(l), d = k >= 0 ? hur[k] - l.x : 99;
  if (d < zone(l)) { if (d <= l.v * 0.5 + 0.3) hop(l); else l.cho = true; } else if (!flick) hop(l);
}
function hurdle(c, x, y, s, nga, hot, t) {
  c.save(); c.translate(x, y - 6 * s); c.scale(s, s);
  var H = 74 * (1 - nga * 0.86), k = nga * 62;
  c.fillStyle = 'rgba(40,20,60,.2)'; G.el(c, k * 0.6, 6, 40 + k * 0.5, 9); c.fill();
  c.lineCap = 'round'; c.lineWidth = 9; c.strokeStyle = '#d9dcec'; c.beginPath(); c.moveTo(22, -34); c.lineTo(22 + k, -34 - H); c.moveTo(-22, 14); c.lineTo(-22 + k, 14 - H); c.moveTo(-22, 14); c.lineTo(-44, 14); c.moveTo(22, -34); c.lineTo(2, -34); c.stroke();
  function q(a, b) { c.beginPath(); c.moveTo(-26 + 52 * a + k, 20 - 52 * a - H - 14); c.lineTo(-26 + 52 * b + k, 20 - 52 * b - H - 14); c.lineTo(-26 + 52 * b + k, 20 - 52 * b - H + 12); c.lineTo(-26 + 52 * a + k, 20 - 52 * a - H + 12); c.closePath(); }
  q(0, 1); c.fillStyle = hot && Math.sin(t * 16) > 0 ? '#fff27a' : '#fff'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#8d2538'; c.stroke();
  c.fillStyle = '#ff4d5e'; [0.02, 0.36, 0.7].forEach(function (a) { q(a, a + 0.17); c.fill(); }); c.restore();
}
})();
