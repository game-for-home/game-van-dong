// Cảm biến chuyển động của điện thoại, dùng chung cho mọi game trong game-van-dong. Cách dùng: xem DOC.md.
// Trục theo máy: x sang phải, y lên cạnh trên, z từ màn hình hướng ra người cầm. Dấu đã thống nhất giữa iPhone và Android.
(function () {
  'use strict';
  var RAD = Math.PI / 180, here = (document.currentScript && document.currentScript.src || '').replace(/[^\/]*$/, '');
  var IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  var l = [], sign = IOS ? -1 : 1, votes = 0, R = null, Rt = 0, w = null, up = null, low = null, right = null, last = 0, got = false, on = false;
  var S = { on: on, level: 'easy', lean: 0 };

  function dot(a, b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
  function len(a) { return Math.sqrt(dot(a, a)); }
  function unit(a) { var n = len(a) || 1; return { x: a.x / n, y: a.y / n, z: a.z / n }; }
  function cross(a, b) { return { x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x }; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function matrix(a, b, c) {                 // ma trận xoay theo chuẩn W3C: Z(alpha) X(beta) Y(gamma)
    var ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c);
    return [ca * cc - sa * sb * sc, -cb * sa, cc * sa * sb + ca * sc, cc * sa + ca * sb * sc, ca * cb, sa * sc - ca * cc * sb, -cb * sc, sb, cb * cc];
  }
  function onTurn(e) {
    if (e.beta === null || e.gamma === null) return;
    var t = performance.now(), M = matrix((e.alpha || 0) * RAD, e.beta * RAD, e.gamma * RAD), dt = (t - Rt) / 1000;
    up = { x: M[6], y: M[7], z: M[8] };
    if (R && dt > 0.002 && dt < 0.2) {
      var d = function (i, j) { return R[i] * M[j] + R[3 + i] * M[3 + j] + R[6 + i] * M[6 + j]; };   // hàng i, cột j của R cũ chuyển vị nhân R mới
      var k = 1 / (2 * dt * RAD); w = { x: (d(2, 1) - d(1, 2)) * k, y: (d(0, 2) - d(2, 0)) * k, z: (d(1, 0) - d(0, 1)) * k };
    }
    if (!R || dt > 0.002) { R = M; Rt = t; }
  }
  function onMove(e) {
    var g = e.accelerationIncludingGravity; if (!g || g.x === null) return;
    var t = performance.now(), dt = last ? (t - last) / 1000 : 0.016; last = t; got = true;
    var fresh = up && t - Rt < 500, raw = { x: g.x, y: g.y, z: g.z };
    if (fresh) { votes = clamp(votes * 0.98 + dot(raw, up), -400, 400); if (Math.abs(votes) > 60) sign = votes > 0 ? 1 : -1; }
    var G = { x: raw.x * sign, y: raw.y * sign, z: raw.z * sign }, k = clamp(dt * 3, 0, 1), u;
    low = low ? { x: low.x + (G.x - low.x) * k, y: low.y + (G.y - low.y) * k, z: low.z + (G.z - low.z) * k } : G;
    u = fresh ? up : unit(low);
    var a = e.acceleration, A = a && a.x !== null ? { x: a.x * sign, y: a.y * sign, z: a.z * sign } : { x: G.x - u.x * 9.81, y: G.y - u.y * 9.81, z: G.z - u.z * 9.81 };
    var W = w && t - Rt < 200 ? w : null, r = e.rotationRate;
    if (!W) W = r && r.alpha !== null && !fresh ? { x: r.beta, y: r.gamma, z: r.alpha } : { x: 0, y: 0, z: 0 };
    if (!right) S.calibrate(u);
    S.lean = -Math.asin(clamp(dot(u, right), -1, 1)) / RAD;
    var s = { t: t, dt: dt, a: A, g: G, w: W, up: u, vert: dot(G, u) - 9.81, force: len(A), turn: dot(W, u), roll: W.z, lean: S.lean };
    l.forEach(function (f) { f(s); });
  }
  // Nhớ tư thế cầm lúc này là "thẳng": cầm dọc, cầm ngang hay để ngửa đều được.
  S.calibrate = function (u) {
    u = u || (up && performance.now() - Rt < 500 ? up : low && unit(low)); if (!u) return;
    var q = cross(u, { x: 0, y: 0, z: 1 });
    if (len(q) > 0.35) right = unit(q);
    else { var g = window.orientation; if (g === undefined) g = screen.orientation ? screen.orientation.angle : 0; right = g === 90 ? { x: 0, y: -1, z: 0 } : g === -90 || g === 270 ? { x: 0, y: 1, z: 0 } : { x: 1, y: 0, z: 0 }; }
  };
  S.onSample = function (f) { l.push(f); };
  // Phải gọi ngay trong lúc người dùng chạm nút. Trả về 'ok', 'denied', 'insecure' (trang không phải https) hoặc 'none' (máy không có cảm biến).
  S.ask = function () {
    awake();
    if (window.isSecureContext === false) return Promise.resolve('insecure');
    if (!window.DeviceMotionEvent) return Promise.resolve('none');
    var q = [window.DeviceMotionEvent, window.DeviceOrientationEvent].map(function (E) { return E && E.requestPermission ? E.requestPermission() : 'granted'; });
    return Promise.all(q).then(function (r) {
      if (r[0] !== 'granted') return 'denied';
      if (!on) { on = S.on = true; window.addEventListener('deviceorientation', onTurn); window.addEventListener('devicemotion', onMove); }
      return new Promise(function (done) { var n = 0, t = setInterval(function () { if (got || ++n > 20) { clearInterval(t); done(got ? 'ok' : 'none'); } }, 100); });
    }, function () { return 'denied'; });
  };

  // ---------------------------------------------------------------- giữ màn hình sáng
  var film = null, lock = null;
  function awake() {
    if (navigator.wakeLock) { navigator.wakeLock.request('screen').then(function (k) { lock = k; }, video); } else video();
  }
  function video() {                         // iOS 15 chưa có wakeLock: phát một đoạn phim câm rất nhỏ
    if (!film) { film = document.createElement('video'); film.src = here + 'lib/thuc.mp4'; film.loop = true; film.setAttribute('playsinline', ''); film.style.cssText = 'position:fixed;left:0;bottom:0;width:1px;height:1px;opacity:.01;pointer-events:none'; document.body.appendChild(film); }
    var p = film.play(); if (p && p['catch']) p['catch'](function () {});
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden && (lock || film)) awake(); });

  // ---------------------------------------------------------------- phản hồi: Android rung, iPhone chớp màn hình và kêu
  var ac = null, sheet = null;
  S.sound = function () { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch (e) {} };
  S.buzz = function (ms, color, hz) {
    if (navigator.vibrate) navigator.vibrate(ms || 40);
    if (!sheet) { sheet = document.createElement('div'); sheet.style.cssText = 'position:fixed;left:0;right:0;top:0;bottom:0;pointer-events:none;z-index:99;opacity:0'; document.body.appendChild(sheet); }
    sheet.style.background = color || '#fff'; sheet.style.transition = 'none'; sheet.style.opacity = '.75';
    setTimeout(function () { sheet.style.transition = 'opacity .25s'; sheet.style.opacity = '0'; }, 40);
    if (ac && ac.state === 'running') { var o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime; o.type = 'triangle'; o.frequency.value = hz || 880; v.gain.setValueAtTime(0.5, t); v.gain.exponentialRampToValueAtTime(0.001, t + 0.14); o.connect(v); v.connect(ac.destination); o.start(t); o.stop(t + 0.16); }
  };
  window.CamBien = S;
})();
