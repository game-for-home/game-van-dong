// Màn hình lớn: mở phòng, sinh mã QR, sảnh chờ, đếm ngược, chạy trò chơi và bảng kết quả.
(function () {
  'use strict';
  function $(s) { return document.querySelector(s); }
  var W = 1280, H = 720, G = Games, cv = $('#c'), g = cv.getContext('2d'), Q = 1.5, T = 0, INK = G.INK;
  var scene = 'menu', game = null, gi = 0, ps = [], count = 0, endT = 0, beat = 0, sel = 0, inp = [], base = [], keys = {}, kb = zero(), stars = [];
  function zero() { return { x: 0, s: 0, j: 0, l: 0, r: 0, p: 0, k: 0, m: 0 }; }

  // Đường dẫn của trang điều khiển lấy từ chính địa chỉ đang mở (xem net.url trong ketnoi.js), nên đưa trang lên đâu cũng chạy.
  var net = KetNoi.host({ app: 'giangan', max: 4, controller: 'controller.html' });

  function size(q) { Q = q; cv.width = W * q; cv.height = H * q; }
  function fit() { var k = Math.min(innerWidth / W, innerHeight / H); $('#san').style.transform = 'translate(' + (innerWidth - W * k) / 2 + 'px,' + (innerHeight - H * k) / 2 + 'px) scale(' + k + ')'; }
  addEventListener('resize', fit); size(Q); fit();

  // ---------------------------------------------------------------- sảnh chờ
  function online() { return net.players.filter(function (p) { return p.online; }); }
  function seats() {
    var s = ''; Art.WHO.forEach(function (w, i) {
      var p = net.players.filter(function (q) { return q.slot === i; })[0];
      s += p ? '<div class="co' + (p.online ? '' : ' rot') + '" style="color:' + w.color + '"><img src="' + Art.src[w.id + '-' + (p.online ? 'vui' : 'met')] + '" alt="">' + (p.online ? w.name : 'Mất kết nối') + '</div>' : '<div><em>+</em>Người ' + (i + 1) + '</div>';
    }); $('#nguoi').innerHTML = s;
  }
  function bao() {
    var s = net.status, m = '';
    if (s === 'unsupported') m = 'Trình duyệt này không nối được với điện thoại. Hãy mở trang này trên laptop hoặc iPad rồi chiếu lên tivi.';
    else if (s === 'nolib') m = 'Không tải được phần kết nối. Kiểm tra mạng rồi tải lại trang.'; else if (s === 'offline') m = 'Mất mạng, đang nối lại…';
    else if (location.protocol !== 'https:') m = 'Trang chưa mở bằng https nên iPhone sẽ không cho dùng cảm biến.';
    else if (!Sound.ready()) m = 'Bấm OK một lần để bật tiếng'; else if (!online().length) m = 'Chưa có điện thoại? Chọn trò rồi thử bằng bàn phím.';
    $('#bao').textContent = m;
  }
  net.on('ready', function (r) { $('#ma').innerHTML = 'Mã phòng <i>' + r.room + '</i>'; net.qr($('#qr'), 280); bao(); });
  net.on('status', function (s) { if (s === 'unsupported' || s === 'nolib') $('#ma').textContent = 'Chưa nối được'; bao(); });
  function tell(p) { net.send(p.slot, { t: 'scene', s: scene === 'menu' || scene === 'end' || ps.some(function (q) { return q.i === p.slot; }) ? scene : 'wait', g: gi }); }
  function tellAll() { net.players.forEach(tell); }
  function enter(p) {
    inp[p.slot] = zero(); base[p.slot] = null; Sound.play('join');
    if (scene === 'play' && game === G.list[3] && !ps.some(function (q) { return q.i === p.slot; })) { ps.push(make(p.slot)); order(); game.start(ps); }
    tell(p); seats(); bao();
  }
  net.on('join', enter); net.on('back', function (p) { base[p.slot] = null; tell(p); seats(); bao(); }); net.on('leave', function () { seats(); bao(); }); net.on('gone', seats);
  // Điện thoại gửi số đếm cộng dồn; máy vào lại đếm từ 0 nên lấy mốc mới.
  net.on('state', function (p, d) { if (!d || typeof d !== 'object') return; var o = zero(), k; for (k in o) o[k] = +d[k] || 0; o.x = Math.max(-1, Math.min(1, o.x)); o.s = Math.max(-1, Math.min(1, o.s)); var b = base[p.slot]; if (!b || o.j < b.j || o.l < b.l || o.r < b.r) base[p.slot] = { j: o.j, l: o.l, r: o.r }; inp[p.slot] = o; });
  net.on('msg', function (p, d) {
    if (!d) return; if (d.t === 'go' && (scene === 'menu' || scene === 'end') && G.list[d.g]) play(d.g); else if (d.t === 'menu') menu(); else if (d.t === 'tap' && game && game.tap && scene === 'play') game.tap();
  });

  // ---------------------------------------------------------------- vào trò
  function order() { ps.sort(function (a, b) { return a.i - b.i; }); ps.forEach(function (p, n) { p.n = n; }); }
  function make(i, key) { return { i: i, n: 0, who: Art.WHO[i], kb: !!key, score: 0, in: zero(), hit: { j: 0, l: 0, r: 0 }, online: true, rtt: 0 }; }
  function play(i) {
    gi = i; game = G.list[i]; ps = online().map(function (p) { return make(p.slot); }); if (!ps.length && i !== 3) ps = [make(0, true)];
    order(); G.clear(); game.fx = fx; game.start(ps); $('#sanh').hidden = true; $('#thoat').hidden = false; $('#thoat').blur(); Sound.music(game.tune);
    if (game.quick) { scene = 'play'; } else { scene = 'count'; count = 7; beat = 7; } base = []; tellAll(); drain();
  }
  function menu() { scene = 'menu'; game = null; ps = []; G.clear(); $('#sanh').hidden = false; $('#thoat').hidden = true; Sound.music('sanh'); seats(); bao(); tellAll(); mark(); }
  function fx(p, k) { if (p.kb) return; net.send(p.i, { t: 'fx', ms: k === 'bump' ? 120 : 40, c: k === 'bump' ? '#ff5a6e' : k === 'fruit' ? '#c9ffb0' : '#ffe25a', hz: k === 'bump' ? 160 : k === 'fruit' ? 880 : 1175 }); }
  function drain() { ps.forEach(read); ps.forEach(function (p) { p.hit = { j: 0, l: 0, r: 0 }; }); }
  function read(p) {
    var o = p.kb ? kb : inp[p.i] || zero(), b = p.kb ? base[4] : base[p.i], q; if (!b) b = { j: o.j, l: o.l, r: o.r }; p.in = o; p.hit = { j: o.j - b.j, l: o.l - b.l, r: o.r - b.r }; base[p.kb ? 4 : p.i] = { j: o.j, l: o.l, r: o.r };
    if (!p.kb) { q = net.players.filter(function (z) { return z.slot === p.i; })[0]; p.online = !!q && q.online; p.rtt = q ? q.rtt : 0; if (!p.online) p.in = { x: 0, s: 0, j: o.j, l: o.l, r: o.r, p: 0, k: 0, m: o.m }; }
  }

  // ---------------------------------------------------------------- bàn phím, remote, chuột
  var btns = [].slice.call(document.querySelectorAll('#tro button, #phu button'));
  function mark() { btns.forEach(function (b, i) { b.className = i === sel ? 'on' : ''; }); }
  btns.forEach(function (b, i) { b.onmouseenter = function () { sel = i; mark(); }; b.onclick = function () { Sound.wake(); Sound.play('ok'); if (b.id === 'to') full(); else play(+b.getAttribute('data-g')); }; });
  $('#thoat').onclick = function () { menu(); };
  function full() { var d = document, e = d.documentElement; if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d); else { var p = (e.requestFullscreen || e.webkitRequestFullscreen || function () {}).call(e); if (p && p['catch']) p['catch'](function () {}); } }
  addEventListener('mousedown', function () { Sound.wake(); setTimeout(bao, 300); });
  addEventListener('keydown', function (e) {
    var k = e.keyCode; Sound.wake(); setTimeout(bao, 300); if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (scene === 'menu') {
      if (k === 37) sel = (sel + 4) % 5; else if (k === 39) sel = (sel + 1) % 5; else if (k === 40) sel = Math.max(3, sel); else if (k === 38) sel = sel > 2 ? 1 : sel; else if (k === 13 || k === 32) { e.preventDefault(); if (!e.repeat) btns[sel].click(); return; } else return;
      Sound.play('move'); mark(); e.preventDefault(); return;
    }
    if (k === 27 || k === 8 || k === 461) { e.preventDefault(); menu(); return; }
    if (scene === 'end') { if ((k === 13 || k === 32) && endT > 1.5) play(gi); return; }
    if (scene === 'count' && k === 13) { count = Math.min(count, 3.01); return; }
    if (k >= 32 && k <= 40) e.preventDefault(); if (keys[k]) return; keys[k] = true; if (k === 65) kb.l++; if (k === 68) kb.r++; if (k === 32) kb.j++;
  });
  addEventListener('keyup', function (e) { keys[e.keyCode] = false; }); addEventListener('blur', function () { keys = {}; });
  function readKeys(dt) { var x = (keys[39] ? 1 : 0) - (keys[37] ? 1 : 0); kb.x += (x - kb.x) * Math.min(1, dt * 10); kb.s = kb.x; kb.p = keys[38] ? 1 : keys[40] ? -1 : 0; kb.k = keys[83] ? 1 : 0; if (kb.p || kb.k) kb.m += dt * 6; }

  // ---------------------------------------------------------------- vẽ các màn chung
  function drawCount() {
    g.fillStyle = 'rgba(40,20,70,.62)'; g.fillRect(0, 0, W, H); G.txt(g, game.name, W / 2, 84, 76, '#ffd52e', INK);
    if (count > 3) { G.rr(g, 90, 148, 1100, 440, 46, 'rgba(255,255,255,.95)'); demo(300, 372); game.how.forEach(function (s, i) { G.el(g, 548, 248 + i * 120, 34, 34, ['#ff5c8a', '#2f9bff', '#ffb21c'][i]); G.txt(g, String(i + 1), 548, 252 + i * 120, 46, '#fff'); G.txt(g, s, 602, 252 + i * 120, 42, INK, null, 'left', 560); }); G.txt(g, 'Đứng cách tivi 2 mét, cầm thật chắc điện thoại', W / 2, 644, 42, '#fff', INK); }
    else { var n = Math.ceil(count), k = 1 + (count - Math.floor(count)) * 0.5; g.save(); g.translate(W / 2, 370); g.scale(k, k); G.txt(g, String(Math.max(1, n)), 0, 0, 300, '#fff', '#ff6f3c'); g.restore(); }
  }
  // Nhân vật làm mẫu động tác
  function demo(x, y) {
    var t = T % 2.4, a, i = ps.length ? ps[0].i : 0;
    if (gi === 0) { a = Math.sin(T * 4) * 0.5; Art.who(g, i, 'dung', x, y + 190, 330, Math.sin(T * 2) * 0.08); g.save(); g.translate(x, y + 62); g.rotate(a + Math.PI / 2); Art.put(g, 'dien', 0, 0, 84); g.restore(); }
    else if (gi === 1) { var up = Math.max(0, Math.sin((t - 1.4) * Math.PI)); up = t > 1.4 ? up : 0; Art.who(g, i, up ? 'nhay' : 'dung', x + (up ? 0 : Math.sin(T * 2.6) * 70), y + 190 - up * 60, 290, up ? 0 : Math.cos(T * 2.6) * 0.14); Art.put(g, 'sao', x, y - 170, 86); }
    else { var c = ['cao', 'cui', Math.sin(T * 26) > 0 ? 'lac1' : 'lac2'][Math.floor(T / 0.9) % 3]; Art.who(g, i, c, x, y + 190, 330); if (c !== 'cui') Art.put(g, 'dien', c === 'cao' ? x + 82 : x + (c === 'lac1' ? 104 : 100), c === 'cao' ? y - 142 : c === 'lac1' ? y + 96 : y + 36, 50); else { g.save(); g.translate(x + 62, y + 178); g.rotate(Math.PI); Art.put(g, 'dien', 0, 0, 50); g.restore(); } }
  }
  function drawEnd() {
    g.drawImage(G.bake('hills', W, H, G.hills), 0, 0, W, H); var n = ps.length, l = ps.slice().sort(function (a, b) { return b.score - a.score; }); G.txt(g, n > 1 ? l[0].who.name + ' về nhất!' : 'Giỏi quá!', W / 2, 78, 88, '#ffd52e', INK);
    l.forEach(function (p, r) {
      var x = W / 2 + (r - (n - 1) / 2) * Math.min(310, 1180 / n), hh = n > 1 ? [150, 110, 80, 60][r] : 90, y = 560 - hh; G.rr(g, x - 125, y, 250, hh + 20, 22, p.who.color); if (n > 1) G.txt(g, String(r + 1), x, y + hh / 2 + 8, 64, '#fff');
      Art.who(g, p.i, r === 0 || Math.sin(T * 5 + r) > 0 ? 'nhay' : 'vui', x, y - Math.abs(Math.sin(T * 5 + r)) * 22, 235); G.plate(g, x - 100, y - 292, 200, 56); G.txt(g, String(Math.round(p.score * Math.min(1, endT / 1.2))) + ' điểm', x, y - 261, 38, INK);
    });
    if (n === 1) { var got = stars; for (var i = 0; i < 3; i++) { g.globalAlpha = i < got && endT > 0.5 + i * 0.35 ? 1 : 0.25; Art.put(g, 'sao', W / 2 + 270 + i * 110, 380 - (i === 1 ? 30 : 0), 110); } g.globalAlpha = 1; }
    G.rr(g, 190, 606, 900, 84, 42, 'rgba(255,255,255,.93)'); G.txt(g, endT > 1.5 ? 'Bấm OK để chơi lại, hoặc chọn trò trên điện thoại' : 'Uống ngụm nước rồi chơi tiếp nhé!', W / 2, 650, 36, INK);
  }
  var GOAL = [[250, 520], [90, 190], [120, 210]];
  function finish() { scene = 'end'; endT = 0; var s = ps[0].score, q = GOAL[gi]; stars = s >= q[1] ? 3 : s >= q[0] ? 2 : 1; Sound.play('win'); Sound.music('sanh'); G.clear(); tellAll(); }

  // ---------------------------------------------------------------- vòng lặp
  function tick(dt) {
    T += dt; readKeys(dt); g.setTransform(Q, 0, 0, Q, 0, 0);
    if (scene === 'menu') { g.drawImage(G.bake('hills', W, H, G.hills), 0, 0, W, H); G.clouds(g, T, 60); return; }
    if (scene === 'end') { endT += dt; drawEnd(); if (endT < 4) G.rain(); G.drawFx(g, dt); return; }
    ps.forEach(read);
    if (scene === 'count') { drain(); count -= dt; if (count < 3 && Math.ceil(count) < beat) { beat = Math.ceil(count); Sound.play(beat > 0 ? 'count' : 'go'); } game.draw(g, T); if (count <= 0) { scene = 'play'; tellAll(); } else drawCount(); return; }
    var over = game.update(dt); game.draw(g, T); G.drawFx(g, dt); if (over) finish();
  }
  var last = 0, sum = 0, num = 0;
  function frame(t) {
    requestAnimationFrame(frame); var raw = (t - last) / 1000; last = t; tick(Math.min(0.05, Math.max(0, raw)));
    if (Q > 1 && raw < 0.3 && T > 2) { sum += raw; if (++num === 90) { if (sum / 90 > 0.0225) size(1); sum = num = 0; } }      // tivi vẽ chậm thì giảm độ nét
  }
  function thumbs() {
    [].forEach.call(document.querySelectorAll('#tro canvas'), function (c, i) {
      var q = c.getContext('2d'); q.scale(0.9, 0.9); q.save(); if (i === 0) { q.fillStyle = '#35aef0'; q.fillRect(0, 0, 500, 280); q.fillStyle = '#57c4fb'; q.fillRect(100, 0, 300, 280); Art.put(q, 'da', 90, 90, 120); Art.put(q, 'sao', 400, 80, 80); Art.who(q, 0, 'cheo', 250, 235, 210); G.rr(q, 160, 180, 180, 70, 34, '#8a4f28'); q.translate(250, 172); q.rotate(-0.3); G.rr(q, -170, -8, 340, 16, 8, '#ffcf6b'); G.rr(q, -200, -18, 60, 36, 16, '#ff5c8a'); G.rr(q, 140, -18, 60, 36, 16, '#ff5c8a'); }
      else if (i === 1) { q.fillStyle = '#7fd0f7'; q.fillRect(0, 0, 500, 280); G.el(q, 250, 330, 400, 100, '#74cc58'); Art.put(q, 'sao', 250, 44, 90); Art.put(q, 'tao', 90, 110, 70); Art.put(q, 'chuoi', 410, 140, 70); Art.who(q, 2, 'nhay', 250, 262, 190); }
      else { q.fillStyle = '#ffb04f'; q.fillRect(0, 0, 500, 280); G.el(q, 250, 300, 300, 60, 'rgba(255,255,255,.4)'); Art.who(q, 1, 'cao', 100, 268, 200); Art.who(q, 3, 'cui', 250, 268, 200); Art.who(q, 0, 'lac1', 400, 268, 200); } q.restore();
    });
  }
  window.GAME = { net: net, tick: tick, play: play, menu: menu, keys: keys, kb: kb, get: function () { return { scene: scene, game: game, ps: ps, count: count, Q: Q }; }, skip: function () { count = 0.01; } };
  Art.boot(function () {
    function go() { thumbs(); seats(); mark(); bao(); Sound.music('sanh'); if (!window.STEP) requestAnimationFrame(function (t) { last = t; frame(t); }); }
    if (document.fonts && document.fonts.load) document.fonts.load('700 40px "Baloo 2"', 'aắă').then(go, go); else go();
  });
})();
