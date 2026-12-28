/* Môn 2: ném lao, luân phiên, mỗi bạn 2 lượt */
(function () {
'use strict';
var G = window.G, ps, turn, luot, st, t0, e, v, P, camx, camy, fl, best, marks, now, f, LUOT = 2, ppm = 44, dat = 860, goc, run, hearts;
G.the = G.the || {};
function sx(m) { return (m - camx) * ppm + 520; }
function sy(h) { return dat - h * ppm + camy; }
function go(s) { st = s; t0 = 0; }
function begin() {
  P = ps[turn]; e = 0; v = 0; f = 0; run = -16; camx = -16; camy = 0; fl = null; go('gioi'); G.capMode(); G.am.reo(0.03);
}
function needle() { var easy = P.level === 'easy', a = easy ? 35 : 22, b = easy ? 52 : 68; return a + (b - a) * (0.5 + 0.5 * Math.sin(t0 * (easy ? 2.2 : 3.4) - 1)); }
function release(p) {
  var g = needle(), power = 0.52 * e + 0.48 * G.clamp(p, 0.15, 1), D = (16 + 80 * power) * Math.sin(2 * g * Math.PI / 180);
  D = Math.max(9, D + G.rnd(-0.4, 0.4)); var rad = g * Math.PI / 180, dur = G.clamp(1.7 + D / 34, 2, 4.4);
  fl = { D: D, g: rad, dur: dur, H: D * Math.tan(rad) / 4 }; goc = g; go('bay'); G.am.play('nem'); G.am.reo(0.08, true); G.rung(P, 160, '#fff', 1200);
}
function pos(u) { return { x: 0.6 + (fl.D - 0.6) * u, y: 3.2 * (1 - u) + 4 * fl.H * u * (1 - u) }; }
G.the.lao = {
  start: function (list) { ps = list.filter(function (p) { return !p.bot; }); turn = 0; luot = 0; best = ps.map(function () { return []; }); marks = []; now = 0; hearts = 0; begin(); },
  mode: function (p) {
    if (p !== P) return { mode: 'covu', nhac: 'Cổ vũ cho ' + P.name + '!' };
    if (st === 'gioi') return { mode: 'cho', nhac: 'Đến lượt bạn! Cầm chặt nhé' };
    if (st === 'da') return { mode: 'da', nhac: 'Lắc thật nhanh để lấy đà!' };
    if (st === 'cho') return { mode: 'nem', nhac: 'VUNG TAY PHÓNG LAO!' };
    return { mode: 'cho', nhac: st === 'roi' ? fl.D.toFixed(2) + ' mét!' : 'Bay đi nào!' };
  },
  msg: function (p, m) {
    if (m.k === 'cheer') { if (hearts < 40) { hearts++; var i = ps.indexOf(p); G.puff({ x: G.rnd(200, 1720), y: 400, vx: G.rnd(-60, 60), vy: G.rnd(-240, -120), g: 0, r: G.rnd(12, 22), col: p.color, l: 1.6, m: 0, k: 'tim' }); if (Math.random() < 0.35) G.am.play('votay'); } return; }
    if (p !== P) return;
    if (st === 'da' && m.k === 'step') e = Math.min(1, e + (p.level === 'easy' ? 0.037 : 0.027) * m.p);
    else if (st === 'cho' && t0 > 0.35 && (m.k === 'throw' || m.k === 'jump')) release(m.p || 0.6);
  },
  update: function (dt, live) {
    now += dt; t0 += dt; hearts = Math.max(0, hearts - dt * 14); if (!live) return;
    if (st === 'gioi') { if (t0 > 2.4) { go('da'); G.capMode(); G.am.play('coi'); } }
    else if (st === 'da') {
      e = Math.max(0, e - dt * 0.03); v += ((0.8 + 5 * e) - v) * dt * 3; f += dt * (4 + v * 2.4); run = Math.min(-0.9, run + dt * 15.1 / 5); camx = run;
      if (Math.floor(now * 6) !== Math.floor((now - dt) * 6)) G.am.play('buoc');
      if (t0 >= 5) { go('cho'); G.capMode(); G.am.play('dem'); G.rung(P, 120, '#ffe066', 990); }
    } else if (st === 'cho') { camx += (-0.6 - camx) * dt * 4; run += (-0.6 - run) * dt * 4; if (t0 > 6) release(0.3); }
    else if (st === 'bay') {
      var u = Math.min(1, t0 / fl.dur), q = pos(u); camx += (q.x - 8 - camx) * Math.min(1, dt * 5); camy += (Math.max(0, q.y * ppm - 470) - camy) * Math.min(1, dt * 6);
      if (Math.random() < 0.6) G.puff({ x: sx(q.x) - 60, y: sy(q.y), vx: -60, vy: G.rnd(-20, 20), g: 0, r: G.rnd(5, 9), col: '#fff6c9', l: 0.5, m: 0, k: 'sao' });
      if (u >= 1) {
        camy = 0; camx = q.x - 8; var i = turn, old = Math.max.apply(null, [0].concat(best[i])); best[i].push(fl.D); marks.push({ x: fl.D, p: P }); fl.ky = Math.max.apply(null, marks.map(function (m) { return m.x; })) === fl.D && marks.length > 1; fl.hon = fl.D > old && old > 0;
        go('roi'); G.am.play('cam'); G.am.play('combo'); G.am.reo(0.12); G.burst(sx(fl.D), dat, 16, ['#8a5a34', '#63c96b', '#fff'], 420, { a: -Math.PI / 2, sp: 1, r: 8 }); G.capMode(); G.rung(P, 180, '#ffe066', 660);
      }
    } else if (st === 'roi' && t0 > 3) { turn++; if (turn >= ps.length) { turn = 0; luot++; } if (luot >= LUOT) return true; begin(); }
  },
  result: function () {
    return ps.map(function (p, i) { return { p: p, v: Math.max.apply(null, best[i].concat(0)) }; }).sort(function (a, b) { return b.v - a.v; }).map(function (r) { return { p: r.p, txt: r.v.toFixed(2) + ' m', phu: 'lần xa nhất', don: r.v >= 68 ? 1 : r.v >= 48 ? 2 : 3 }; });
  },
  draw: function (c, t) {
    var cy = camy, X = camx * ppm, i, k, x;
    var gr = c.createLinearGradient(0, 0, 0, 1080), hi = G.clamp(cy / 900, 0, 1); gr.addColorStop(0, hi > 0.5 ? '#1c6fe0' : '#2590f5'); gr.addColorStop(1, '#c9f1ff'); c.fillStyle = gr; c.fillRect(0, 0, 1920, 1080);
    c.fillStyle = '#fff3a8'; c.globalAlpha = 0.5; G.el(c, 1560, 180 + cy * 0.12, 118, 118); c.fill(); c.globalAlpha = 1; c.fillStyle = '#ffe066'; G.el(c, 1560, 180 + cy * 0.12, 84, 84); c.fill();
    for (i = 0; i < 9; i++) { x = ((i * 430 - X * 0.45) % 3000 + 3000) % 3000 - 300; G.cloud(c, x, 190 - i % 4 * 190 + (i % 4 < 1 ? 0 : -60) + cy * 0.75, 0.8 + (i % 3) * 0.3); }
    for (i = 0; i < 3; i++) { x = ((i * 1100 + 700 - X * 0.6 + t * 12) % 3300 + 3300) % 3300 - 300; khi(c, x, -160 - i * 330 + cy * 0.85, i); }
    if (cy < 760) { G.stands(c, 420 + cy, X * 0.8, t, st === 'bay' || st === 'roi'); G.roof(c, X); }
    var g0 = dat - 176 + cy; if (g0 < 1080) {
      c.fillStyle = '#58bf61'; c.fillRect(0, g0, 1920, 1080 - g0 + 10);
      for (k = Math.floor((camx - 14) / 10) * 10; sx(k) < 1920; k += 10) { if ((k / 10) % 2 === 0) { c.fillStyle = '#66cd6e'; c.fillRect(sx(k), g0, 10 * ppm, 1080 - g0); } }
      c.fillStyle = '#ec6f45'; x = sx(0); if (x > 0) { c.fillRect(0, dat - 52 + cy, x, 116); c.fillStyle = '#fff'; c.fillRect(0, dat - 56 + cy, x, 6); c.fillRect(0, dat + 62 + cy, x, 6); c.fillRect(x - 8, dat - 60 + cy, 12, 132); }
      for (k = 10; k <= 100; k += 10) { x = sx(k); if (x > -100 && x < 2020) { c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 6; c.beginPath(); c.moveTo(x + 14, dat - 170 + cy); c.quadraticCurveTo(x - 14, dat + cy, x - 26, 1090); c.stroke(); G.text(c, k + ' m', x + 20, dat + 150 + cy, 52, { stroke: '#2f7d3b', w: 12 }); } }
      marks.forEach(function (m) { x = sx(m.x); if (x < -80 || x > 2000 || (st === 'roi' && m.x === fl.D)) return; c.fillStyle = '#fff'; c.fillRect(x - 3, dat - 92 + cy, 6, 96); c.fillStyle = m.p.color; c.beginPath(); c.moveTo(x + 3, dat - 92 + cy); c.lineTo(x + 58, dat - 74 + cy); c.lineTo(x + 3, dat - 56 + cy); c.fill(); });
      var d = st === 'da' ? 'chay' : st === 'gioi' ? 'dung' : st === 'cho' ? 'laylao' : st === 'bay' ? (t0 < 0.5 ? 'nem' : 'co') : 'mung';
      x = sx(run); if (x > -200) G.pet(c, P.pet, x, dat + cy + 22, 1.3, { dang: d, pha: f, nhanh: 0.35 + e * 0.65, t: t, cam: st === 'gioi' || st === 'da' || st === 'cho' ? 'lao' : '', quyet: true, so: P.slot + 1 });
    }
    if (fl) {
      if (st === 'bay') { var u = Math.min(1, t0 / fl.dur), a = pos(u), b = pos(Math.min(1, u + 0.02)); G.lao(c, sx(a.x), sy(a.y), Math.atan2(-(b.y - a.y), b.x - a.x || 0.01), 1.15); }
      else if (st === 'roi') { c.save(); c.translate(sx(fl.D), dat + 6); c.rotate(0.92 + Math.sin(t0 * 40) * 0.12 * Math.exp(-t0 * 5)); G.lao(c, -112, 0, 0, 1.15); c.restore(); }
    }
    /* bảng thành tích */
    ps.forEach(function (p, i) { var y = 36 + i * 74, on = p === P; G.pill(c, 30, y, 372, 62, on ? p.color : 'rgba(40,25,90,.72)'); c.save(); c.translate(68, y + 30); c.scale(0.44, 0.44); G.head(c, p.pet, {}); c.restore(); G.text(c, p.name.slice(0, 9), 104, y + 30, 34, { align: 'left' }); var m = Math.max.apply(null, [0].concat(best[i])); G.text(c, m ? m.toFixed(1) + 'm' : '-', 382, y + 30, 34, { align: 'right' }); });
    G.pill(c, 1640, 36, 244, 62, 'rgba(40,25,90,.72)'); G.text(c, 'Lượt ' + (Math.min(luot, LUOT - 1) + 1) + '/' + LUOT, 1762, 66, 38);
    if (st === 'gioi') { var s = G.back(t0 * 2.4); c.save(); c.translate(960, 300); c.scale(s, s); G.rr(c, -520, -100, 1040, 200, 50); c.fillStyle = P.color; c.fill(); c.lineWidth = 10; c.strokeStyle = '#fff'; c.stroke(); G.text(c, 'Đến lượt ' + P.name + '!', 0, -26, 92); G.text(c, 'Cầm chặt điện thoại nhé', 0, 54, 44); c.restore(); }
    if (st === 'da' || st === 'cho') {
      G.rr(c, 560, 60, 800, 74, 37); c.fillStyle = 'rgba(40,25,90,.8)'; c.fill(); if (e > 0.02) { var q = c.createLinearGradient(570, 0, 1350, 0); q.addColorStop(0, '#5ee06a'); q.addColorStop(0.55, '#ffe066'); q.addColorStop(1, '#ff4d5e'); G.rr(c, 570, 70, Math.max(54, 780 * e), 54, 27); c.fillStyle = q; c.fill(); }
      G.text(c, 'LẤY ĐÀ', 960, 98, 42, { stroke: '#33205f', w: 8 });
    }
    if (st === 'da') { G.text(c, 'LẮC THẬT NHANH!', 960, 206, 84, { stroke: '#33205f' }); G.text(c, Math.ceil(5 - t0), 960, 326, 130, { fill: '#ffe066', stroke: '#33205f' }); }
    if (st === 'cho') {
      var bb = 1 + Math.sin(t * 14) * 0.04; c.save(); c.translate(960, 216); c.scale(bb, bb); G.text(c, 'VUNG TAY PHÓNG LAO!', 0, 0, 96, { fill: '#ffe066', stroke: '#33205f' }); c.restore();
      var ox = sx(run) + 60, oy = dat - 60, r = 250; c.lineWidth = 30; for (i = 0; i < 24; i++) { var a0 = (15 + i * 2.5), gd = 1 - Math.abs(a0 + 1 - 45) / 32; c.strokeStyle = gd > 0.72 ? '#5ee06a' : gd > 0.4 ? '#ffe066' : '#ff8a5a'; c.beginPath(); c.arc(ox, oy, r, -(a0 + 2.7) * Math.PI / 180, -a0 * Math.PI / 180); c.stroke(); }
      var na = -needle() * Math.PI / 180; c.save(); c.translate(ox, oy); c.rotate(na); c.fillStyle = '#fff'; c.strokeStyle = '#33205f'; c.lineWidth = 6; c.beginPath(); c.moveTo(120, -10); c.lineTo(r + 4, -10); c.lineTo(r + 4, -28); c.lineTo(r + 52, 0); c.lineTo(r + 4, 28); c.lineTo(r + 4, 10); c.lineTo(120, 10); c.closePath(); c.stroke(); c.fill(); c.restore();
    }
    if (st === 'bay') { var pp = pos(Math.min(1, t0 / fl.dur)); G.text(c, pp.x.toFixed(1) + ' m', 960, 130, 130, { stroke: '#33205f' }); }
    if (st === 'roi') { var z = G.back(t0 * 3); c.save(); c.translate(960, 230); c.scale(z, z); G.text(c, fl.D.toFixed(2) + ' m', 0, 0, 190, { fill: '#ffe066', stroke: '#33205f', w: 34 }); G.text(c, fl.ky ? 'XA NHẤT TỪ ĐẦU GIỜ!' : fl.hon ? 'Xa hơn lần trước rồi!' : fl.D > 60 ? 'Tuyệt vời!' : 'Giỏi lắm!', 0, 134, 62, { stroke: '#33205f' }); c.restore(); }
  }
};
function khi(c, x, y, i) {
  var a = ['#ff6b6b', '#ffae00', '#8a4dff'][i]; c.save(); c.translate(x, y); c.strokeStyle = '#7a4a22'; c.lineWidth = 4; c.beginPath(); c.moveTo(-40, 70); c.lineTo(-20, 130); c.moveTo(40, 70); c.lineTo(20, 130); c.stroke();
  G.el(c, 0, 0, 92, 100); c.fillStyle = a; c.fill(); c.save(); c.clip(); c.fillStyle = 'rgba(255,255,255,.85)'; G.el(c, 0, 0, 26, 104); c.fill(); c.fillRect(-100, 40, 200, 10); c.fillStyle = 'rgba(0,0,0,.08)'; G.el(c, 66, 20, 60, 110); c.fill(); c.restore();
  G.rr(c, -26, 128, 52, 38, 9); c.fillStyle = '#b87333'; c.fill(); c.restore();
}
})();
