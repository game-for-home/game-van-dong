// Nhận ra động tác từ mẫu cảm biến: chèo trái/phải, nghiêng, bật nhảy, vươn cao, cúi thấp, lắc.
// Tách riêng khỏi trang điện thoại để thử được bằng dữ liệu giả lập.
(function (root) {
  'use strict';
  function lerp(a, b, k) { return a + (b - a) * k; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  root.DongTac = function () {
    var D = { level: 0, x: 0, s: 0, j: 0, l: 0, r: 0, p: 0, k: 0, m: 0, e: 0 }, slow = 0, quick = 0, rowAt = -9999, armed = 0, pushAt = -9999, freeT = 0, jumpAt = -9999, onEvent = null;
    // level 0 là dễ cho bé 6 tuổi, 1 là vừa cho người lớn
    function v(a, b) { return lerp(a, b, D.level); }
    D.onEvent = function (f) { onEvent = f; };
    function hit(k) { D[k]++; if (onEvent) onEvent(k); }
    D.reset = function () { slow = quick = 0; armed = 0; };
    D.feed = function (s) {
      var dt = clamp(s.dt, 0.001, 0.1), t = s.t;
      quick += (s.lean - quick) * clamp(dt / 0.08, 0, 1); slow += (s.lean - slow) * clamp(dt / 0.55, 0, 1);
      D.x = clamp(quick / v(20, 32), -1, 1); D.s = clamp(slow / v(18, 28), -1, 1);
      // Chèo: vung hẳn sang một bên, bằng xoay eo (turn) hoặc hạ một đầu mái chèo (roll). Dương là sang trái.
      var w = Math.abs(s.turn) > Math.abs(s.roll) ? s.turn : s.roll, need = v(75, 140);
      if (Math.abs(w) < need * 0.45 || (armed && (w > 0) !== (armed > 0))) armed = 0;
      if (!armed && Math.abs(w) > need && t - rowAt > 230) { armed = w > 0 ? 1 : -1; rowAt = t; hit(w > 0 ? 'l' : 'r'); }
      // Nhảy: chân đạp mạnh lên, rồi cả người rơi tự do (gần như mất trọng lượng). Cúi nhanh không có cú đạp nên không bị tính.
      if (s.vert > v(3, 5)) pushAt = t;
      freeT = s.vert < -v(5, 6.5) ? freeT + dt : 0;
      if (freeT > v(0.055, 0.075) && t - pushAt < 420 && t - jumpAt > 650) { jumpAt = t; hit('j'); }
      D.p = s.up.y > v(0.88, 0.93) ? 1 : s.up.y < -v(0.5, 0.7) ? -1 : 0;
      D.e += (s.force - D.e) * clamp(dt / 0.3, 0, 1); D.k = D.e > v(6, 11) ? 1 : 0;
      D.m += Math.max(0, s.force - 0.8) * dt;      // tổng quãng động đậy, để ngồi yên không ăn điểm
    };
    D.pack = function () { return { x: Math.round(D.x * 100) / 100, s: Math.round(D.s * 100) / 100, j: D.j, l: D.l, r: D.r, p: D.p, k: D.k, m: Math.round(D.m * 100) / 100 }; };
    return D;
  };
})(window);
