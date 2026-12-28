// Ba trò vận động và màn thử tín hiệu. Mỗi trò có: start, update(dt), draw(g). Màn hình luôn là 1280 x 720.
var Games = (function () {
  'use strict';
  var W = 1280, H = 720, TAU = Math.PI * 2, INK = '#3d2350';
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function hash(n) { var x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }
  function rr(g, x, y, w, h, r, c) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); if (c) { g.fillStyle = c; g.fill(); } }
  function el(g, x, y, a, b, c) { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, TAU); g.fill(); }
  function font(g, s) { g.font = '700 ' + s + 'px "Baloo 2", sans-serif'; }
  function txt(g, s, x, y, size, col, edge, al, max) {
    font(g, size); g.textAlign = al || 'center'; g.textBaseline = 'middle'; if (max) { var w = g.measureText(s).width; if (w > max) { size *= max / w; font(g, size); } }
    if (edge) { g.lineJoin = 'round'; g.strokeStyle = edge; g.lineWidth = size * 0.2; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y);
  }
  function plate(g, x, y, w, h, c) { rr(g, x, y + 5, w, h, h / 2, 'rgba(40,20,60,.3)'); rr(g, x, y, w, h, h / 2, c || 'rgba(255,255,255,.93)'); }
  var baked = {};
  function bake(k, w, h, f) { if (!baked[k]) { var c = document.createElement('canvas'); c.width = w * 1.5; c.height = h * 1.5; var q = c.getContext('2d'); q.scale(1.5, 1.5); f(q); baked[k] = c; } return baked[k]; }
  // hạt giấy và chữ bay
  var bits = [], pops = [];
  var PARTY = ['#ff5a6e', '#ffd52e', '#4fc0ee', '#6fcb57', '#ffffff', '#b98bff'];
  function burst(x, y, n, pow, cols) { for (var i = 0; i < n && bits.length < 140; i++) { var a = rnd(0, TAU), v = rnd(0.3, 1) * pow; bits.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - pow * 0.4, t: rnd(0.5, 1.1), r: rnd(4, 9), a: a, c: pick(cols || PARTY) }); } }
  function rain() { if (bits.length < 90) bits.push({ x: rnd(0, W), y: -10, vx: rnd(-40, 40), vy: rnd(90, 190), t: 4, r: rnd(6, 11), a: rnd(0, 6), c: pick(PARTY), slow: 1 }); }
  function pop(s, x, y, c) { pops.push({ s: s, x: x, y: y, t: 0, c: c || '#ffd52e' }); }
  function drawFx(g, dt) {
    var i; for (i = bits.length - 1; i >= 0; i--) { var b = bits[i]; b.t -= dt; b.x += b.vx * dt; b.y += b.vy * dt; if (!b.slow) b.vy += 800 * dt; b.a += dt * 6; if (b.t <= 0 || b.y > H + 20) { bits.splice(i, 1); continue; } g.save(); g.translate(b.x, b.y); g.rotate(b.a); g.globalAlpha = Math.min(1, b.t * 3); g.fillStyle = b.c; g.fillRect(-b.r, -b.r / 2, b.r * 2, b.r); g.restore(); }
    for (i = pops.length - 1; i >= 0; i--) { var p = pops[i]; p.t += dt; if (p.t > 1) { pops.splice(i, 1); continue; } g.globalAlpha = Math.min(1, (1 - p.t) * 3); txt(g, p.s, p.x, p.y - p.t * 70, 44, p.c, INK); g.globalAlpha = 1; }
  }
  function clear() { bits = []; pops = []; }
  function sky(g, a, b) { var q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(0, 0, W, H); }
  function hills(g) {
    sky(g, '#4fb8f0', '#d9f6ff'); var i; g.globalAlpha = 0.45; g.lineWidth = 16; ['#ff8f8f', '#ffc06a', '#fff08a', '#a6e58a', '#8fd0ff', '#c9a6f0'].forEach(function (c, i) { g.strokeStyle = c; g.beginPath(); g.arc(930, 690, 560 - i * 16, Math.PI, 0); g.stroke(); }); g.globalAlpha = 1;
    [['#a5e08d', 560, 0], ['#86d06c', 615, 170], ['#69bd55', 690, 60]].forEach(function (p) { for (i = 0; i < 5; i++) el(g, i * 340 - 60 + p[2], p[1] + 90, 260, 180, p[0]); });
    for (i = 0; i < 46; i++) { var x = (i * 173) % W, y = 648 + (i * 37) % 66; el(g, x, y, 7, 7, ['#fff', '#ffd3e2', '#ffe97a'][i % 3]); el(g, x, y, 3, 3, '#ff9f43'); }
  }
  function clouds(g, T, y0) { for (var i = 0; i < 4; i++) Art.put(g, 'may', (i * 390 + T * (9 + i * 4)) % 1560 - 130, y0 + i % 2 * 74, 180 + i % 3 * 40); }
  function timeBar(g, left, all) { var k = clamp(left / all, 0, 1), s = Math.ceil(left); plate(g, W / 2 - 88, 12, 176, 66); txt(g, String(s), W / 2 + 22, 48, 52, s <= 10 ? '#e0333f' : INK); g.strokeStyle = '#e4d8f0'; g.lineWidth = 10; g.beginPath(); g.arc(W / 2 - 46, 45, 19, 0, TAU); g.stroke(); g.strokeStyle = s <= 10 ? '#ff4b55' : '#4cc05a'; g.beginPath(); g.arc(W / 2 - 46, 45, 19, -Math.PI / 2, -Math.PI / 2 + TAU * k); g.stroke(); }
  function tag(g, p, x, y, w) { plate(g, x - w / 2, y - 26, w, 52, p.who.color); txt(g, String(Math.round(p.score)), x + 20, y + 3, 40, '#fff'); Art.put(g, 'sao', x - 38, y, 40); }
  function lost(g, p, x, y) { if (p.online) return; plate(g, x - 105, y - 26, 210, 52, 'rgba(61,35,80,.85)'); txt(g, 'Mất kết nối', x, y + 3, 30, '#fff'); }

  // ================================================================ 1. Chèo thuyền vượt thác
  var PX = 30, SHIP = 545, FALL = 130;
  var thuyen = {
    time: 60, tune: 'song', name: 'Chèo thuyền vượt thác', how: ['Cầm ngang máy bằng 2 tay như mái chèo', 'Vung trái, vung phải đều tay để tiến', 'Nghiêng người để né đá, ăn sao'],
    start: function (ps) {
      var s = this, i, d = 24, lane; s.ps = ps; s.left = s.time; s.things = [];
      while (d < 1500) {
        lane = rnd(-0.75, 0.75);
        if (Math.abs((d % FALL) - FALL / 2) < 9 && d > 60) { d += 9; continue; }        // quanh con thác thì để trống
        if (Math.random() < 0.55) { s.things.push({ k: 'da', d: d, x: lane }); s.things.push({ k: 'sao', d: d, x: clamp(lane + (lane > 0 ? -1 : 1) * rnd(0.75, 1.1), -0.8, 0.8) }); }
        else for (i = 0; i < 3; i++) s.things.push({ k: 'sao', d: d + i * 3.2, x: clamp(lane + Math.sin(i) * 0.12, -0.8, 0.8) });
        d += rnd(11, 16);
      }
      ps.forEach(function (p) { p.d = 0; p.v = 0; p.x = 0; p.side = 0; p.rowT = 9; p.dizzy = 0; p.air = 0; p.eaten = {}; p.star = 0; p.falls = 0; p.next = 0; });
    },
    update: function (dt) {
      var s = this; s.left -= dt;
      s.ps.forEach(function (p, n) {
        var a = p.hit, strokes = [], i; for (i = 0; i < a.l; i++) strokes.push(-1); for (i = 0; i < a.r; i++) strokes.push(1);
        strokes.forEach(function (k) { p.v = Math.min(15, p.v + (k !== p.side ? 3.1 : 1.2)); p.side = k; p.rowT = 0; Sound.play('row'); });
        p.rowT += dt; p.dizzy = Math.max(0, p.dizzy - dt); p.air = Math.max(0, p.air - dt);
        p.v = Math.max(1.4, p.v * Math.exp(-0.55 * dt)); p.d += p.v * dt;
        p.x = clamp(p.x + p.in.s * dt * (0.75 + p.v * 0.07), -0.9, 0.9);
        var f = Math.floor((p.d + FALL / 2) / FALL); if (f > p.falls) { p.falls = f; p.air = 0.9; p.v = Math.min(17, p.v + 5); p.star += 1; Sound.play('fall'); pop('Vượt thác!', s.cx(n), SHIP - 190); }
        for (i = p.next; i < s.things.length; i++) {
          var t = s.things[i], q = t.d - p.d; if (q > 2.2) break; if (q < -3) { p.next = i + 1; continue; } if (p.eaten[i] || Math.abs(q) > 1.6) continue;
          if (t.k === 'sao' && Math.abs(t.x - p.x) < 0.3) { p.eaten[i] = 1; p.star++; Sound.play('star'); burst(s.cx(n) + p.x * s.half(), SHIP - 40, 8, 260, ['#ffd52e', '#fff3a8']); s.fx(p, 'star'); }
          if (t.k === 'da' && !p.dizzy && !p.air && Math.abs(t.x - p.x) < 0.27) { p.eaten[i] = 1; p.dizzy = 1.3; p.v *= 0.25; p.x = clamp(p.x + (p.x < t.x ? -0.25 : 0.25), -0.9, 0.9); Sound.play('bump'); s.fx(p, 'bump'); pop('Úi!', s.cx(n), SHIP - 180, '#fff'); }
        }
        p.score = p.star * 10 + p.d;
      });
      return s.left <= 0;
    },
    pw: function () { return W / this.ps.length; }, cx: function (n) { return this.pw() * (n + 0.5); }, half: function () { return Math.min(400, this.pw() * 0.40) - 26; },
    draw: function (g, T) {
      var s = this, n = s.ps.length, pw = s.pw(), hw = s.half() + 26;
      s.ps.forEach(function (p, n0) {
        var cx = s.cx(n0), off = p.d * PX, i, y, k, z = clamp(pw / 430, 0.72, 1.15); g.save(); g.beginPath(); g.rect(n0 * pw, 0, pw, H); g.clip(); g.fillStyle = '#7fce62'; g.fillRect(n0 * pw, 0, pw, H);
        for (i = 0; i < 9; i++) if (i % 2 === Math.floor(off / 90) % 2) { g.fillStyle = 'rgba(255,255,255,.09)'; g.fillRect(n0 * pw, i * 90 - 90 + off % 90, pw, 90); }
        rr(g, cx - hw - 16, -40, hw * 2 + 32, H + 80, 10, '#f5dfa0'); g.fillStyle = '#35aef0'; g.fillRect(cx - hw, 0, hw * 2, H); g.fillStyle = '#57c4fb'; g.fillRect(cx - hw * 0.62, 0, hw * 1.24, H);
        g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath();
        for (i = Math.floor((off - 200) / 46); i < (off + SHIP) / 46 + 1; i++) { y = SHIP + off - i * 46; k = cx + (hash(i) * 2 - 1) * (hw - 40); g.moveTo(k - 16, y); g.quadraticCurveTo(k, y - 9 + Math.sin(T * 3 + i) * 3, k + 16, y); } g.stroke();
        for (i = Math.max(0, Math.floor((p.d - 8) / FALL)); i < p.d / FALL + 2; i++) { y = SHIP - ((i + 0.5) * FALL - p.d) * PX; if (y < -120 || y > H + 60) continue; g.fillStyle = 'rgba(255,255,255,.88)'; g.fillRect(cx - hw, y - 46, hw * 2, 92); g.strokeStyle = '#8edaff'; g.lineWidth = 7; g.beginPath(); for (k = -hw + 20; k < hw; k += 34) { g.moveTo(cx + k, y - 40 + (T * 90 + k * 7) % 26); g.lineTo(cx + k, y + 6 + (T * 90 + k * 7) % 26); } g.stroke(); for (k = -hw + 14; k < hw; k += 32) el(g, cx + k, y + 48 + Math.sin(T * 7 + k) * 4, 20, 13, '#fff'); }
        for (i = Math.floor((off - 260) / 150); i < (off + SHIP) / 150 + 2; i++) [-1, 1].forEach(function (m) { var room = pw / 2 - hw; y = SHIP + off - i * 150 + hash(i * 3 + m) * 60; if (room > 50) Art.put(g, 'cay', cx + m * (hw + 26 + room * 0.45 + hash(i + m * 9) * room * 0.3), y - 60, clamp(room * 0.9, 54, 128)); });
        for (i = p.next; i < s.things.length; i++) { var t = s.things[i]; y = SHIP - (t.d - p.d) * PX; if (y < -70) break; if (p.eaten[i] && t.k === 'sao') continue; if (t.k === 'sao') Art.put(g, 'sao', cx + t.x * s.half(), y + Math.sin(T * 4 + i) * 5, 66 * z, Math.sin(T * 3 + i) * 0.15); else Art.put(g, 'da', cx + t.x * s.half(), y, 118 * z); }
        // thuyền
        var bx = cx + p.x * s.half(), up = Math.sin(clamp(p.air / 0.9, 0, 1) * Math.PI), by = SHIP - up * 60, sc = z * (1 + up * 0.18), tilt = p.in.s * 0.16 + (p.dizzy ? Math.sin(T * 30) * 0.1 : 0);
        if (p.v > 4) { g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 6; g.beginPath(); g.moveTo(bx - 40 * z, SHIP + 50); g.lineTo(bx - 66 * z, SHIP + 70 + p.v * 6); g.moveTo(bx + 40 * z, SHIP + 50); g.lineTo(bx + 66 * z, SHIP + 70 + p.v * 6); g.stroke(); }
        el(g, bx, SHIP + 58 * z, 74 * z, 16 * z, 'rgba(10,60,110,.28)'); g.save(); g.translate(bx, by); g.rotate(tilt); g.scale(sc, sc);
        g.fillStyle = '#8a4f28'; g.strokeStyle = INK; g.lineWidth = 5; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-84, 6); g.quadraticCurveTo(0, 26, 84, 6); g.quadraticCurveTo(74, 64, 34, 70); g.lineTo(-34, 70); g.quadraticCurveTo(-74, 64, -84, 6); g.closePath();
        Art.who(g, p.i, p.dizzy ? 'met' : 'cheo', 0, 62, 165); g.fill(); g.stroke(); g.fillStyle = p.who.shirt; g.beginPath(); g.moveTo(-78, 24); g.quadraticCurveTo(0, 44, 78, 24); g.lineTo(74, 38); g.quadraticCurveTo(0, 58, -74, 38); g.closePath(); g.fill();
        var sw = p.rowT < 0.35 ? Math.sin(p.rowT / 0.35 * Math.PI) : 0, an = (p.side || 1) * (0.18 + sw * 0.55); g.save(); g.translate(0, 0); g.rotate(an); g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 17; g.beginPath(); g.moveTo(-104, 0); g.lineTo(104, 0); g.stroke(); g.strokeStyle = '#ffcf6b'; g.lineWidth = 9; g.stroke(); [-1, 1].forEach(function (m) { rr(g, m * 120 - 25, -14, 50, 28, 13, INK); rr(g, m * 120 - 20, -9, 40, 18, 9, p.who.shirt); }); g.restore();
        if (sw > 0.3) el(g, p.side * 118, 52, 22 * sw, 9 * sw, 'rgba(255,255,255,.85)'); g.restore();
        tag(g, p, cx, n > 1 ? 108 : 112, 176); txt(g, Math.floor(p.d) + ' mét', cx, 158, 34, '#fff', '#1b6fa8'); lost(g, p, cx, 380); if (p.v < 2.6 && s.left < 56 && p.online) txt(g, 'Chèo mạnh lên!', cx, 330 + Math.sin(T * 8) * 6, 44, '#ffd52e', INK, 'center', pw - 20);
        g.restore(); if (n0) { g.fillStyle = '#fff'; g.fillRect(n0 * pw - 4, 0, 8, H); }
      });
      timeBar(g, s.left, s.time);
    }
  };

  // ================================================================ 2. Hứng sao trên cao
  var DAT = 640, FRUIT = ['tao', 'cam', 'chuoi', 'dua'];
  var sao = {
    time: 60, tune: 'vuon', name: 'Hứng sao trên cao', how: ['Nghiêng máy sang trái, phải để chạy', 'Hứng trái cây đang rơi', 'Sao vàng bay trên cao thì bật nhảy!'],
    start: function (ps) { var s = this; s.ps = ps; s.left = s.time; s.f = []; s.st = []; s.nf = 0.6; s.ns = 3; s.turn = 0; ps.forEach(function (p, i) { p.x = W * (i + 0.5) / ps.length; p.y = 0; p.vy = 0; p.vx = 0; p.star = p.fruit = 0; p.joy = 0; p.land = 0; }); },
    update: function (dt) {
      var s = this, n = s.ps.length, i, h = s.h(); s.left -= dt; s.nf -= dt; s.ns -= dt;
      if (s.nf < 0 && s.left > 2.5) { s.nf = rnd(0.8, 1.25) / Math.pow(n, 0.7); s.f.push({ k: pick(FRUIT), x: rnd(90, W - 90), y: 130, v: rnd(165, 225) + (60 - s.left) * 1.3, a: rnd(-1, 1) }); }
      if (s.ns < 0 && s.st.length < Math.min(3, n + 1) && s.left > 4) { s.ns = rnd(3.2, 4.6) / Math.pow(n, 0.6); var who = s.ps[s.turn++ % n], x = clamp(who.x + rnd(-300, 300), 110, W - 110); s.st.push({ x: x, x0: x, y: DAT - h - 118, t: 0, g: rnd(0, 6) }); Sound.play('sky'); }
      s.ps.forEach(function (p) {
        var tx = Math.abs(p.in.x) < 0.12 ? 0 : p.in.x * 700; p.vx += (tx - p.vx) * clamp(dt * 9, 0, 1); p.x = clamp(p.x + p.vx * dt, 60, W - 60); p.joy = Math.max(0, p.joy - dt); p.land = Math.max(0, p.land - dt);
        if (p.hit.j && p.y === 0) { p.vy = 900; Sound.play('jump'); } if (p.vy || p.y > 0) { p.y += p.vy * dt; p.vy -= 2300 * dt; if (p.y <= 0) { p.y = p.vy = 0; p.land = 0.16; } }
        for (i = s.f.length - 1; i >= 0; i--) { var f = s.f[i]; if (s.near(p, f.x, 0) && Math.abs(f.x - p.x) < h * 0.42 && f.y > DAT - p.y - h - 14 && f.y < DAT - p.y - h * 0.25) { s.f.splice(i, 1); p.fruit++; p.joy = 0.45; Sound.play('fruit'); burst(f.x, f.y, 6, 220); pop('+5', f.x, f.y, '#fff'); s.fx(p, 'fruit'); } }
        for (i = s.st.length - 1; i >= 0; i--) { var t = s.st[i]; if (p.y > 40 && s.near(p, t.x, 40) && Math.abs(t.x - p.x) < h * 0.52 && DAT - p.y - h < t.y + 58) { s.st.splice(i, 1); p.star++; p.joy = 0.9; Sound.play('good'); burst(t.x, t.y, 22, 420, ['#ffd52e', '#fff3a8', '#ffb21c']); pop('+20', t.x, t.y); s.fx(p, 'star'); } }
        p.score = p.fruit * 5 + p.star * 20;
      });
      for (i = s.f.length - 1; i >= 0; i--) { s.f[i].y += s.f[i].v * dt; s.f[i].a += dt; if (s.f[i].y > DAT + 30) s.f.splice(i, 1); }
      for (i = s.st.length - 1; i >= 0; i--) { var q = s.st[i]; q.t += dt; q.x = clamp(q.x0 + Math.sin(q.t * 0.9 + q.g) * 60, 80, W - 80); if (q.t > 7) s.st.splice(i, 1); }
      return s.left <= 0;
    },
    // Hai bé cùng với tới thì bé đứng gần hơn được; bằng nhau thì chia lượt.
    near: function (p, x, y) { var d = Math.abs(p.x - x), s = this, k = Math.floor(s.left * 7) % s.ps.length; return !s.ps.some(function (q) { if (q === p || q.y < y) return false; var e = Math.abs(q.x - x); return e < d - 4 || (Math.abs(e - d) <= 4 && (q.n + k) % s.ps.length < (p.n + k) % s.ps.length); }); },
    h: function () { return this.ps.length > 2 ? 180 : 205; },
    draw: function (g, T) {
      var s = this, h = s.h(), i; g.drawImage(bake('vuon', W, H, function (c) {
        sky(c, '#59bff5', '#e4f9ff'); el(c, 1130, 120, 62, 62, '#fff3a0'); el(c, 1130, 120, 48, 48, '#ffe04d'); for (i = 0; i < 5; i++) el(c, i * 330 - 20, 640, 250, 150, '#a9e391'); for (i = 0; i < 8; i++) Art.put(c, 'cay', i * 176 + 26, 520, 150); c.fillStyle = '#74cc58'; c.fillRect(0, 600, W, 120); c.fillStyle = '#8bdc6c'; c.fillRect(0, 600, W, 14); for (i = 0; i < 40; i++) { var x = (i * 173) % W, y = 656 + (i * 37) % 56; el(c, x, y, 6, 6, ['#fff', '#ffd3e2', '#ffe97a'][i % 3]); el(c, x, y, 2.6, 2.6, '#ff9f43'); }
      }), 0, 0, W, H); clouds(g, T, 120);
      s.st.forEach(function (q) { var a = q.t > 5.5 ? 0.55 + Math.sin(q.t * 18) * 0.45 : 1, k = 1 + Math.sin(T * 5) * 0.06; g.globalAlpha = a * 0.35; el(g, q.x, q.y, 72 * k, 72 * k, '#fff6b0'); g.globalAlpha = a; Art.put(g, 'sao', q.x, q.y, 104 * k, Math.sin(T * 2 + q.g) * 0.2); g.globalAlpha = 1; });
      s.f.forEach(function (f) { el(g, f.x, DAT + 6, 26, 7, 'rgba(30,70,30,.25)'); Art.put(g, f.k, f.x, f.y, 76, Math.sin(f.a * 2) * 0.3); });
      s.ps.forEach(function (p) {
        var run = Math.abs(p.vx) > 60, y = DAT - p.y; el(g, p.x, DAT + 4, 60 - p.y * 0.12, 13, 'rgba(30,70,30,.3)');
        Art.who(g, p.i, p.y > 0 ? 'nhay' : p.joy ? 'vui' : 'dung', p.x, y - (run && !p.y ? Math.abs(Math.sin(T * 14)) * 12 : 0), h, clamp(p.vx / 700, -1, 1) * 0.16, p.land);
        if (s.ps.length > 1) { plate(g, p.x - 62, DAT + 26, 124, 40, p.who.color); txt(g, p.who.name, p.x, DAT + 48, 26, '#fff', null, 'center', 110); } lost(g, p, p.x, y - h - 20);
      });
      var n = s.ps.length; s.ps.forEach(function (p, i) { var side = i < Math.ceil(n / 2) ? 0 : 1, k = side ? i - Math.ceil(n / 2) : i; tag(g, p, (side ? 836 : 276) + k * 176, 46, 164); }); timeBar(g, s.left, s.time);
    }
  };

  // ================================================================ 3. Thử thách động tác nhanh
  var CMD = [
    { k: 'cao', s: 'VƯƠN CAO HAI TAY LÊN TRỜI!', c: ['#5cc8ff', '#e2f8ff'], b: '#1f86f0', snd: 'up', tip: 'Đầu điện thoại chỉ thẳng lên' },
    { k: 'cui', s: 'CÚI NGƯỜI XUỐNG THẤP!', c: ['#8edb6a', '#f0ffd9'], b: '#2f9b3c', snd: 'down', tip: 'Đầu điện thoại chúc xuống chân' },
    { k: 'lac', s: 'LẮC MẠNH TOÀN THÂN!', c: ['#ffb04f', '#fff1c9'], b: '#e8562a', snd: 'shake', tip: 'Lắc liên tục, đừng dừng lại' }
  ];
  var ROUNDS = 12, SEC = 4;
  var nhanh = {
    tune: 'nhanh', name: 'Thử thách động tác nhanh', how: ['Cầm chắc điện thoại, đứng thẳng', 'Nghe và nhìn hiệu lệnh trên tivi', 'Làm thật nhanh trong 4 giây'],
    start: function (ps) { var s = this; s.ps = ps; s.no = -1; s.cur = null; s.gap = 0.8; s.t = 0; ps.forEach(function (p) { p.combo = 0; p.done = 0; p.good = 0; }); },
    next: function () { var s = this, l = CMD.filter(function (c) { return c !== s.cur; }); s.cur = pick(l); s.no++; s.t = 0; s.tick = 0; s.ps.forEach(function (p) { p.done = 0; p.keep = 0; p.m0 = p.in.m; }); Sound.play(s.cur.snd); Sound.say(s.cur.s.toLowerCase()); },
    update: function (dt) {
      var s = this; if (s.gap > 0) { s.gap -= dt; if (s.gap <= 0) { if (s.no >= ROUNDS - 1) return true; s.next(); } return false; }
      s.t += dt; var all = true, left = SEC - s.t; if (Math.ceil(left) !== s.tick && left > 0) { s.tick = Math.ceil(left); if (s.tick < 4) Sound.play('tick'); }
      s.ps.forEach(function (p) {
        if (p.done) return; var c = s.cur.k, moved = p.in.m - p.m0 > 0.45, ok = c === 'cao' ? p.in.p === 1 && moved : c === 'cui' ? p.in.p === -1 && moved : !!p.in.k;
        p.keep = ok ? p.keep + dt : c === 'lac' ? Math.max(0, p.keep - dt * 0.5) : 0;
        if (p.keep >= (c === 'lac' ? 1 : 0.18)) { var pt = 10 + Math.round(Math.max(0, left) * 3); p.combo++; if (p.combo > 2) pt += 5; p.done = pt; p.good++; p.score += pt; Sound.play('good'); burst(s.x(p.n), 400, 18, 400); s.fx(p, 'star'); } else if (p.online) all = false;
      });
      if (s.t >= SEC || (all && s.t > 0.5)) { s.ps.forEach(function (p) { if (!p.done) p.combo = 0; }); if (!s.ps.some(function (p) { return p.done; })) Sound.play('miss'); s.gap = 1.2; }
      return false;
    },
    x: function (n) { return W * (n + 0.5) / this.ps.length; },
    draw: function (g, T) {
      var s = this, c = s.cur, h = 300; if (!c) { g.drawImage(bake('hills', W, H, hills), 0, 0, W, H); clouds(g, T, 130); txt(g, 'Sẵn sàng…', W / 2, 200, 110, '#fff', INK); }
      else {
        sky(g, c.c[0], c.c[1]); g.save(); g.translate(W / 2, 520); g.rotate(T * 0.12); g.fillStyle = 'rgba(255,255,255,.22)'; for (var i = 0; i < 12; i++) { g.rotate(TAU / 12); g.beginPath(); g.moveTo(0, 0); g.lineTo(-110, -1000); g.lineTo(110, -1000); g.closePath(); g.fill(); } g.restore();
        el(g, W / 2, 760, 900, 170, 'rgba(255,255,255,.45)'); var k = s.gap > 0 ? 1 : 1 + Math.max(0, 0.25 - s.t) * 1.6 + Math.sin(T * 9) * 0.012; g.save(); g.translate(W / 2, 150); g.scale(k, k); rr(g, -610, -64, 1220, 134, 50, 'rgba(40,20,60,.3)'); rr(g, -610, -72, 1220, 134, 50, c.b); txt(g, c.s, 0, -2, 84, '#fff', null, 'center', 1150); g.restore();
        if (s.gap <= 0) { rr(g, 140, 230, 1000, 26, 13, 'rgba(255,255,255,.75)'); rr(g, 140, 230, Math.max(26, 1000 * (1 - s.t / SEC)), 26, 13, s.t > SEC - 1.3 ? '#ff4b55' : c.b); txt(g, c.tip, W / 2, 286, 38, INK, 'rgba(255,255,255,.85)'); }
        else { var ok = s.ps.filter(function (p) { return p.done; }).length; txt(g, ok ? pick2(s.no) : 'Lần sau nhanh hơn nhé!', W / 2, 270, 62, ok ? '#ffd52e' : '#fff', INK); }
      }
      s.ps.forEach(function (p, n) {
        var x = s.x(n), pose = p.done ? (c.k === 'lac' ? 'vui' : c.k) : p.in.k ? (Math.sin(T * 26) > 0 ? 'lac1' : 'lac2') : p.in.p === 1 ? 'cao' : p.in.p === -1 ? 'cui' : 'dung'; el(g, x, 642, 88, 18, 'rgba(50,30,70,.22)'); Art.who(g, p.i, pose, x, 640 - (p.done && s.gap > 0 ? Math.abs(Math.sin(T * 9)) * 26 : 0), h);
        if (c && c.k === 'lac' && !p.done && p.keep > 0) { rr(g, x - 70, 324, 140, 20, 10, '#fff'); rr(g, x - 70, 324, 20 + 120 * clamp(p.keep, 0, 1), 20, 10, '#ff9d2b'); } if (p.done) txt(g, '+' + p.done, x + 104, 400, 62, '#ffd52e', INK);
        tag(g, p, x, 682, 176); if (p.combo > 2) txt(g, 'x' + p.combo, x - 108, 400, 46, '#fff', '#e8562a'); lost(g, p, x, 500);
      });
      if (s.no >= 0) txt(g, (s.no + 1) + '/' + ROUNDS, W - 70, 286, 40, INK, '#fff');
    }
  };
  function pick2(n) { return ['Giỏi quá!', 'Tuyệt vời!', 'Nhanh như gió!', 'Khỏe ghê!'][n % 4]; }

  // ================================================================ Thử tín hiệu và độ trễ
  var thu = {
    tune: 'sanh', name: 'Thử tín hiệu', quick: true, how: [],
    start: function (ps) { this.ps = ps; this.flash = 0; ps.forEach(function (p) { p.nl = p.nr = p.nj = 0; p.at = {}; p.lag = []; }); },
    update: function (dt) {
      this.flash = Math.max(0, this.flash - dt * 4);
      this.ps.forEach(function (p) { p.nl += p.hit.l; p.nr += p.hit.r; p.nj += p.hit.j; ['l', 'r', 'j'].forEach(function (k) { if (p.hit[k]) { p.at[k] = 0.35; Sound.play('ok'); } p.at[k] = Math.max(0, (p.at[k] || 0) - dt); }); }); return false;
    },
    tap: function () { this.flash = 1; Sound.play('count'); },
    draw: function (g, T) {
      var s = this, n = Math.max(1, s.ps.length), w = Math.min(560, 1220 / n); sky(g, '#3a6ea8', '#7fc0e8'); txt(g, 'Thử tín hiệu và độ trễ', W / 2, 56, 58, '#fff', INK);
      if (!s.ps.length) txt(g, 'Chưa có điện thoại nào. Về sảnh quét mã trước nhé.', W / 2, 340, 44, '#fff', INK);
      s.ps.forEach(function (p, i) {
        var x = W / 2 + (i - (n - 1) / 2) * w, q = w - 20; rr(g, x - q / 2, 108, q, 474, 34, 'rgba(255,255,255,.92)'); Art.who(g, p.i, p.at.j ? 'nhay' : p.in.k ? (Math.sin(T * 26) > 0 ? 'lac1' : 'lac2') : p.in.p === 1 ? 'cao' : p.in.p === -1 ? 'cui' : 'dung', x, 300 - (p.at.j ? 20 : 0), 165, p.in.x * 0.3); txt(g, p.who.name, x, 326, 32, p.who.color);
        rr(g, x - q / 2 + 24, 354, q - 48, 16, 8, '#ddd2ea'); el(g, x + p.in.x * (q / 2 - 38), 362, 17, 17, p.who.color);
        [['l', 'Trái', p.nl], ['j', 'Nhảy', p.nj], ['r', 'Phải', p.nr]].forEach(function (b, j) { var bx = x + (j - 1) * (q - 20) / 3; rr(g, bx - (q - 50) / 6, 390, (q - 50) / 3, 92, 20, p.at[b[0]] ? '#ffd52e' : '#efe6f7'); txt(g, b[1], bx, 412, 27, INK, null, 'center', (q - 60) / 3); txt(g, String(b[2]), bx, 454, 44, INK); });
        var r = p.rtt, ok = r < 60 ? ['Rất nhạy', '#2f9b3c'] : r < 130 ? ['Tạm ổn', '#d98200'] : ['Trễ nhiều', '#d9303d']; txt(g, p.kb ? 'Bàn phím' : r ? 'Đi về ' + r + ' ms' : 'Đang đo…', x, 516, 34, INK, null, 'center', q - 20); if (!p.kb && r) txt(g, ok[0], x, 554, 34, ok[1]); lost(g, p, x, 210);
      });
      txt(g, 'Bấm "Đặt lại tư thế cầm" trên điện thoại: tivi phải chớp gần như ngay lập tức.', W / 2, 624, 32, '#fff', INK); txt(g, 'Con số trên chưa tính độ trễ của màn hình tivi, nên hãy bật Chế độ trò chơi của tivi.', W / 2, 670, 28, '#fff', INK);
      if (s.flash) { g.globalAlpha = s.flash; g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
    }
  };
  return { list: [thuyen, sao, nhanh, thu], hills: hills, clouds: clouds, bake: bake, txt: txt, rr: rr, el: el, plate: plate, sky: sky, rain: rain, burst: burst, drawFx: drawFx, clear: clear, INK: INK };
})();
