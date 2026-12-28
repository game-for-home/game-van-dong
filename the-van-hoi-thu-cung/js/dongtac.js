/* Đọc mẫu cảm biến và nhận ra động tác: bước chạy, hất lên, vung ném, quạt tay, vệt kiếm. */
(function () {
'use strict';
/* Ngưỡng theo m/s². Mức dễ cho bé 6 tuổi: cử động nhỏ cũng ăn. */
var N = {
  easy: { buoc: 2.2, buocTo: 9, hat: 6.5, nem: 8, nemTo: 17, luc: 6, xoay: 150, chi: 30 },
  adult: { buoc: 4.5, buocTo: 18, hat: 11, nem: 14, nemTo: 32, luc: 10, xoay: 260, chi: 24 }
};
window.DongTac = function (gui, trangthai) {
  var D = { mode: 'cho', level: 'easy', muc: 0, cham: false }, dinh = { b: moi() }, quat = 0, nen = 3, lanHat = 0, nem = null, x = 0.5, y = 0.5, lanGui = 0, lanVung = 0, coXoay = false;
  function moi() { return { p: 0, len: true, t: 0 }; }
  /* báo đỉnh của tín hiệu ngay khi nó bắt đầu đi xuống */
  function peak(d, v, nguong, t, nghi) { if (d.len) { if (v > d.p) d.p = v; else if (d.p > nguong && v < d.p * 0.78 && t - d.t > nghi) { d.len = false; d.t = t; return d.p; } else if (v < nguong * 0.5) d.p = v; } else if (v < d.p * 0.6 || v < nguong * 0.6) { d.len = true; d.p = v; } else d.p = Math.min(d.p, v / 0.6); return 0; }
  function kep(v, a, b) { return v < a ? a : v > b ? b : v; }
  D.dat = function (m) { if (m === D.mode) return; D.mode = m; dinh.b = moi(); quat = 0.5; nem = null; nen = 3; x = y = 0.5; };
  D.mau = function (s) {
    var n = N[D.level] || N.easy, m = D.mode, t = s.t, p, w = Math.sqrt(s.w.x * s.w.x + s.w.y * s.w.y + s.w.z * s.w.z); if (w > 3) coXoay = true;
    D.muc = Math.max(D.muc * 0.93, kep(s.force / n.buocTo, 0, 1));
    if (m === 'chay' || m === 'da') {
      p = peak(dinh.b, s.force, n.buoc, t, 110);
      if (!p && s.force > n.buoc * 1.5 && t - dinh.b.t > 320) { p = s.force; dinh.b.t = t; }      // lắc xoay tròn: lực đều, không có đỉnh
      if (p) { gui({ k: 'step', p: kep(p / n.buocTo, 0.35, 1) }); nen += (Math.min(p, 20) - nen) * 0.12; }
      if (m === 'chay' && t - lanHat > 450 && s.vert > Math.max(n.hat, nen * 1.25)) { lanHat = t; gui({ k: 'flick', p: 1 }); }
    } else if (m === 'nem') {
      if (nem) { nem.p = Math.max(nem.p, s.force); if (t - nem.t > 170) { gui({ k: 'throw', p: kep(0.35 + 0.65 * (nem.p - n.nem) / (n.nemTo - n.nem), 0.35, 1) }); nem = null; D.mode = 'cho'; } }
      else if (s.force > n.nem) nem = { t: t, p: s.force };
    } else if (m === 'boi') {
      /* quạt tay tròn hoặc xoay cổ tay đều thì tín hiệu gần như không có đỉnh, nên tính theo tổng cử động */
      var suc = kep(s.force / n.luc + w / n.xoay, 0, 2.4); if (suc > 0.4) quat += Math.min(0.05, s.dt) * suc * 2.1;
      if (quat >= 1) { quat = 0; gui({ k: 'stroke', p: 0.75 }); }
    } else if (m === 'chem' && !D.cham) {
      if (coXoay) {
        /* điện thoại là chuôi kiếm: xoay trái phải theo phương thẳng đứng, chúc ngửa theo trục ngang */
        var u = s.up, f = Math.abs(u.z) < 0.6 ? { x: 0, y: 0, z: -1 } : { x: 0, y: u.z > 0 ? 1 : -1, z: 0 }, r = { x: f.y * u.z - f.z * u.y, y: f.z * u.x - f.x * u.z, z: f.x * u.y - f.y * u.x }, l = Math.sqrt(r.x * r.x + r.y * r.y + r.z * r.z) || 1;
        var ngang = s.turn, doc = (s.w.x * r.x + s.w.y * r.y + s.w.z * r.z) / l, dt = Math.min(0.05, s.dt), ve = Math.sqrt(ngang * ngang + doc * doc);
        x = kep(x - ngang * dt * n.chi / 1920, 0.02, 0.98); y = kep(y - doc * dt * n.chi / 1080, 0.04, 0.9);
        if (ve < 25) { x += (0.5 - x) * dt * 0.9; y += (0.48 - y) * dt * 0.9; }        // để yên thì kiếm tự về giữa
        if (t - lanGui > 28) { lanGui = t; trangthai({ x: Math.round(x * 1000) / 1000, y: Math.round(y * 1000) / 1000, d: 0 }); }
      } else if (s.force > n.nem * 0.8 && t - lanVung > 300) { lanVung = t; gui({ k: 'slash' }); }
    }
  };
  return D;
};
})();
