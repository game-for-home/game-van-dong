/* Nhận ra cú đấm từ mẫu cảm biến của CamBien. Thời điểm báo về là lúc lực mạnh nhất, tức lúc tay chạm đích. */
(function (goc) {
  'use strict';
  // o.nguong(): lực tối thiểu (m/s²). bao({at, luc, don}) được gọi khi có cú đấm.
  function CuDam(o, bao) {
    var dang = null, nghi = -1e9, dinhTruoc = 0, truoc = [];
    return function (s) {
      var f = s.force, t = s.t, N = o.nguong();
      truoc.push({ t: t, v: s.vert, w: Math.abs(s.turn), f: f, dt: s.dt }); while (truoc.length && truoc[0].t < t - 320) truoc.shift();
      if (dang) {
        if (f > dang.dinh) { dang.dinh = f; dang.at = t; }
        if ((f < dang.dinh * 0.6 && t - dang.t0 > 25) || t - dang.t0 > 130) {
          nghi = t; dinhTruoc = dang.dinh; bao({ at: dang.at, luc: Math.min(1, (dang.dinh - N * 0.6) / 32), don: doan(dang) }); dang = null;
        }
        return;
      }
      if (f < N || t - nghi < 270) return;
      if (t - nghi < 480 && f < dinhTruoc * 0.6) return;      // tay đang thu về, không phải cú mới
      dang = { t0: t, at: t, dinh: f };
    };
    // Đoán kiểu đòn: xốc thì vọt lên trên, móc thì xoay quanh trục đứng. Chỉ để thưởng điểm, không dùng để bắt lỗi.
    function doan(d) {
      var len = 0, xoay = 0, tong = 0;
      truoc.forEach(function (x) { if (x.t > d.at + 10) return; var dt = Math.min(0.05, x.dt); if (x.v > 0) len += x.v * dt; xoay += x.w * dt; tong += x.f * dt; });
      if (tong > 0 && len / tong > 0.55) return 'X';
      return xoay > 38 ? 'M' : 'T';
    }
  }
  goc.CuDam = CuDam;
})(typeof window === 'undefined' ? module.exports : window);
