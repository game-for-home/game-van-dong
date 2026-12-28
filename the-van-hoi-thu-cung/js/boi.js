/* Môn 3: bơi tiếp sức 4 x 25m. Mỗi làn là một đội; chia 2 đội thì các bạn thay nhau bơi. */
(function () {
'use strict';
var G = window.G, L = [], T, first, X0 = 236, X1 = 1684, top = 318, bot = 1046, nuoc = null, CH = 4;
G.the = G.the || {};
function h() { return (bot - top) / L.length; }
function sc() { return Math.min(1.3, h() / 178); }
function wy(l) { return top + h() * (l.i + 0.6); }
function sx(l) { var u = l.leg % 2 ? 1 - l.x / 25 : l.x / 25; return X0 + 80 + (X1 - X0 - 160) * u; }
function ai(l) { return l.ds[l.leg % l.ds.length]; }
G.the.boi = {
  can: 4,
  start: function (ps, opt) {
    T = 0; first = 0; var g = [];
    if (opt && opt.doi && ps.filter(function (p) { return !p.bot; }).length > 1) { ps = ps.filter(function (p) { return !p.bot; }); g = [[], []]; ps.forEach(function (p, i) { g[i % 2].push(p); }); } else g = ps.map(function (p) { return [p]; });
    this.doi = opt && opt.doi && g.length === 2;
    L = g.map(function (ds, i) { return { ds: ds, i: i, leg: 0, x: 0, v: 0, e: 0, f: 0, lan: 1, xong: 0, bot: ds[0].bot, ai: G.rnd(0.4, 0.5), le: 1.2 - i * 1.5 + G.rnd(-0.7, 0.7), s: 0 }; });
  },
  lane: function (p) { return L.filter(function (l) { return l.ds.indexOf(p) >= 0; })[0]; },
  mode: function (p) { var l = this.lane(p); if (!l) return { mode: 'covu', nhac: 'Cổ vũ nào!' }; if (l.xong) return { mode: 'covu', nhac: 'Về đích rồi! Cổ vũ bạn nào!' }; return ai(l) === p ? { mode: 'boi', nhac: 'Quạt tay bơi thật nhanh!' } : { mode: 'covu', nhac: 'Chờ bạn chạm thành bể...' }; },
  msg: function (p, m) {
    if (m.k === 'cheer') { G.puff({ x: G.rnd(100, 1820), y: 250, vx: 0, vy: G.rnd(-200, -90), g: 0, r: G.rnd(12, 20), col: p.color, l: 1.2, m: 0, k: 'tim' }); return; }
    var l = this.lane(p); if (!l || l.xong || ai(l) !== p) return;
    if (m.k === 'stroke' || m.k === 'step') l.e = Math.min(1, l.e + 0.21 * m.p * (p.level === 'easy' ? 1.3 : 1));
  },
  update: function (dt) {
    T += dt; var lead = 0, all = 0; L.forEach(function (l) { var d = l.leg * 25 + l.x; all = Math.max(all, d); if (!l.bot) lead = Math.max(lead, d); });
    L.forEach(function (l) {
      var d = l.leg * 25 + l.x; if (l.xong) return;
      if (l.bot) l.e += (G.clamp(l.ai + (lead + l.le - d) * 0.06 + Math.sin(T * 0.7 + l.i * 2) * 0.05, 0.06, 0.85) - l.e) * dt * 2; else l.e = Math.max(0, l.e - dt * 0.55 * (0.4 + l.e));
      var v = l.e > 0.025 ? 0.9 + 2.9 * l.e : 0; v *= 1 + G.clamp((all - d) / 50, 0, 0.2);
      if (l.lan < 1) { l.lan = Math.min(1, l.lan + dt / 0.75); if (l.lan >= 0.5 && !l.tom) { l.tom = 1; G.am.play('tom'); G.burst(sx(l), wy(l), 22, ['#fff', '#c9f1ff', '#7fd8ff'], 560, { a: -Math.PI / 2, sp: 0.9, r: 9 }); } v = l.lan < 0.5 ? 0 : 3.4; l.v = v; }
      l.v += (v - l.v) * Math.min(1, dt * 3); l.x += l.v * dt; l.f += dt * (1.6 + l.v * 2.7);
      l.s += dt * l.v; if (l.s > 0.62 && l.lan >= 1) { l.s = 0; var dir = l.leg % 2 ? 1 : -1; G.burst(sx(l) + dir * 118 * sc(), wy(l), 5, ['#fff', '#d6f4ff'], 260, { a: -Math.PI / 2 + dir * 0.7, sp: 0.5, r: 6, l: 0.5 }); if (!l.bot) G.am.play('nuoc'); }
      if (l.x >= 25) {
        if (l.leg === CH - 1) { l.x = 25; l.xong = T; if (!first) first = T; G.am.play('combo'); G.am.reo(0.1); G.confetti(30, sx(l), wy(l) - 60); l.ds.forEach(function (p) { G.rung(p, 220, '#ffe066', 1040); }); G.capMode(); }
        else { l.leg++; l.x = 0; l.lan = 0; l.tom = 0; l.v = 0; l.e *= l.ds.length > 1 ? 0.5 : 0.9; G.rung(ai(l), 160, '#5ee06a', 880); if (l.ds.length > 1) G.capMode(); }
      }
    });
    var left = L.filter(function (l) { return !l.bot && !l.xong; });
    if (!left.length) this.end = this.end || T + 2.2; else if (first && T > first + 30) this.end = this.end || T;
    if (this.end && T >= this.end) { this.end = 0; return true; }
  },
  result: function () {
    return L.slice().sort(function (a, b) { return (a.xong || 9999 - a.leg * 25 - a.x) - (b.xong || 9999 - b.leg * 25 - b.x); }).map(function (l) { return { p: l.ds[0], ds: l.ds, txt: l.xong ? l.xong.toFixed(1) + ' giây' : Math.floor(l.leg * 25 + l.x) + ' m', phu: 'bơi 4 lượt' }; });
  },
  draw: function (c, t) {
    if (!nuoc) nuoc = G.layer(480, 240, function (q) { q.strokeStyle = 'rgba(255,255,255,.34)'; q.lineWidth = 5; q.lineCap = 'round'; for (var i = 0; i < 16; i++) { var x = (i * 173) % 430, y = 14 + (i * 67) % 212; q.beginPath(); q.moveTo(x, y); q.quadraticCurveTo(x + 14, y - 10, x + 28, y); q.quadraticCurveTo(x + 42, y + 10, x + 56, y); q.stroke(); } }, 0.75);
    var i, k, x, y, H = h(), s = sc(); G.sky(c, 1920, 200, '#36b2ff', '#d6f6ff'); G.stands(c, 32, t * 6, t, first > 0);
    c.fillStyle = '#ffe9c4'; c.fillRect(0, 286, 1920, 800); c.fillStyle = '#ffdca4'; for (i = 0; i < 9; i++) for (k = 0; k < 2; k++) c.fillRect(k * 1684 + (i % 2) * 118, 286 + i * 90, 118, 90);
    c.fillStyle = '#e8f7ff'; G.rr(c, X0 - 22, top - 24, X1 - X0 + 44, bot - top + 48, 26); c.fill();
    var g = c.createLinearGradient(0, top, 0, bot); g.addColorStop(0, '#2fb9f3'); g.addColorStop(1, '#1590dd'); c.fillStyle = g; c.fillRect(X0, top, X1 - X0, bot - top);
    c.save(); c.beginPath(); c.rect(X0, top, X1 - X0, bot - top); c.clip();
    for (x = X0 - 480 + (t * 14) % 480; x < X1; x += 480) for (y = top; y < bot; y += 240) c.drawImage(nuoc, x, y + Math.sin(t + x) * 5, 480, 240);
    for (i = 0; i < L.length; i++) { c.fillStyle = 'rgba(10,70,160,.16)'; c.fillRect(X0 + 60, wy(L[i]) + 20, X1 - X0 - 120, 16); }
    for (i = 1; i < L.length; i++) for (x = X0, k = 0; x < X1; x += 26, k++) { c.fillStyle = k % 6 < 3 ? '#ff4d5e' : '#fff'; G.el(c, x + 13, top + H * i + Math.sin(t * 3 + k * 0.6) * 2.5, 12, 8); c.fill(); }
    c.restore();
    L.forEach(function (l) {
      y = wy(l); var a = ai(l), px = sx(l), lat = l.leg % 2 === 1;
      [X0 - 62, X1 - 6].forEach(function (bx) { c.fillStyle = 'rgba(40,20,60,.18)'; c.fillRect(bx + 4, y - 6, 74, 40); c.fillStyle = '#fff'; c.fillRect(bx, y - 12, 68, 34); c.fillStyle = l.ds[0].color; c.fillRect(bx, y - 24, 68, 16); });
      for (k = l.leg + 1; k < CH; k++) { if (k > l.leg + 2) break; var w = l.ds[k % l.ds.length], left = k % 2 === 0, nx = k === l.leg + 1 && l.x > 18; G.pet(c, w.pet, (left ? X0 - 40 : X1 + 40), y - (nx ? 12 : 6), s * 0.7, { t: t + k, lat: !left, dang: nx ? 'co' : 'dung', mau: w.color, so: k + 1, bong: false }); }
      if (l.xong) { G.pet(c, a.pet, X0 - 40, y - 6, s * 0.8, { dang: 'mung', t: t, mau: a.color }); }
      else if (l.lan < 0.5) { var u = l.lan * 2, dx = (lat ? X1 + 10 : X0 - 10) + (lat ? -1 : 1) * 120 * u; c.save(); c.translate(dx, y - 30 - Math.sin(u * Math.PI) * 95); c.rotate((lat ? -1 : 1) * (0.5 + u * 1.5)); G.pet(c, a.pet, 0, 80 * s, s * 0.85, { dang: 'nhay', lat: lat, t: t, mau: a.color, bong: false }); c.restore(); }
      else G.swim(c, a.pet, px, y, s, { pha: l.f, t: t, lat: lat, nhanh: G.clamp(l.v / 3.6, 0, 1), mau: a.color });
      G.the_ten(c, a, X0 + 130, top + H * l.i + 30, 0.8, l.ds.length > 1 ? 'Đội ' + (l.i + 1) + ': ' + a.name : '');
      for (k = 0; k < CH; k++) { c.fillStyle = k < l.leg || l.xong ? '#5ee06a' : k === l.leg ? '#ffe066' : 'rgba(255,255,255,.45)'; G.el(c, X1 - 150 + k * 34, top + H * l.i + 30, 12, 12); c.fill(); }
    });
    G.pill(c, 1690, 26, 200, 74, 'rgba(40,25,90,.85)'); G.text(c, T.toFixed(1), 1790, 63, 60, { stroke: '#33205f' });
  }
};
})();
