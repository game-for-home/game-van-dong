/* Nhận động tác từ mẫu cảm biến (xem chung/DOC.md). Ngưỡng tính bằng m/s², đã đặt nhẹ tay cho bé 6 tuổi.
   tao(gui, trangthai): gui(sự kiện) cho nhát chặt / hất / vung, trangthai(...) cho động tác liên tục. */
(function () {
  'use strict';
  window.DongTac = function (gui, trangthai) {
    var o = { che: '', nhay: 1 }, nghi = 0, dinh = 0, bat = 0, dangLen = false, nghieng = 0, nghiengLuc = 0, lichsu = [], san = true;
    var muot = { x: 0, y: 0, z: 0 }, goc = [null, null, null], tong = [0, 0, 0], tocdo = 0, nang = 0, guiT = 0, buocGoc = 0;
    var MP = [['x', 'y'], ['y', 'z'], ['z', 'x']];
    function kep(v, a, b) { return v < a ? a : v > b ? b : v; }
    o.dat = function (c) { if (c === o.che) return; o.che = c; dangLen = false; san = true; tong = [0, 0, 0]; goc = [null, null, null]; tocdo = nang = 0; nghi = performance.now() + 250; };
    o.mau = function (s) {
      var t = s.t, k = o.nhay, f = s.force, dt = kep(s.dt, .002, .1);
      // Hướng đánh: độ nghiêng lúc tay còn êm, để cú vung không làm lệch
      if (f < 5) nghieng += (kep(s.lean / 32, -1, 1) - nghieng) * Math.min(1, dt * 9);
      if (o.che === 'vung') vung(s, t, f, k);
      else if (o.che === 'chat') dung1(s, t, 7.5 * k, 190, 'chat');
      else if (o.che === 'hat') dung1(s, t, 5.5 * k, 600, 'hat');
      else if (o.che === 'tha') dung1(s, t, 9 * k, 700, 'tha');
      else if (o.che === 'go') go(s, t, k);
      else if (o.che === 'khuay') khuay(s, dt, k);
      else if (o.che === 'lac') { nang += (f - nang) * Math.min(1, dt * 7); }
      if (t - guiT > 70) {
        guiT = t;
        if (o.che === 'vung' || o.che === 'tha') trangthai({ h: +(dangLen ? nghiengLuc : nghieng).toFixed(2) });
        else if (o.che === 'khuay') trangthai({ q: +tocdo.toFixed(2) });
        else if (o.che === 'lac') trangthai({ l: +kep((nang / k - 1.6) / 6, 0, 1.2).toFixed(2) });
      }
    };
    // Vung vợt: gửi ngay khi qua đỉnh lực hoặc sau 90 ms, để bóng bật đúng lúc tay vung
    function vung(s, t, f, k) {
      var nguong = 11 * k; if (f < nguong * .45) san = true;
      if (dangLen) { dinh = Math.max(dinh, f); if (f < dinh * .8 || t - bat > 90) { dangLen = false; nghi = t + 380; san = false; gui({ k: 'vung', luc: +kep((dinh / k - 9) / 24, .1, 1).toFixed(2), h: +nghiengLuc.toFixed(2) }); } return; }
      if (t > nghi && san && f > nguong) { dangLen = true; bat = t; dinh = f; nghiengLuc = nghieng; }
    }
    // Gõ trứng: đo đỉnh lực trong 70 ms để biết gõ nhẹ hay gõ mạnh
    function go(s, t, k) {
      var f = Math.abs(s.vert); if (dangLen) { dinh = Math.max(dinh, f); if (t - bat > 70) { dangLen = false; nghi = t + 260; san = false; gui({ k: 'go', luc: +kep((dinh / k - 3.5) / 22, .05, 1).toFixed(2) }); } return; }
      if (f < 2.2 * k) san = true; if (t > nghi && san && f > 4.2 * k) { dangLen = true; bat = t; dinh = f; }
    }
    // Chặt và hất: bắt lực hướng lên (hãm cuối nhát chặt, hoặc cú hất)
    function dung1(s, t, nguong, cach, ten) { if (s.vert < nguong * .35) san = true; if (t > nghi && san && s.vert > nguong) { san = false; nghi = t + cach; gui({ k: ten, luc: +kep(s.vert / 25, .1, 1).toFixed(2) }); } }
    // Khuấy: vectơ gia tốc quay tròn trong một mặt phẳng; lắc qua lại thì góc triệt tiêu nên không tính
    function khuay(s, dt, k) {
      var a = Math.min(1, dt * 14), i, u, v, g, d; ['x', 'y', 'z'].forEach(function (q) { muot[q] += (s.a[q] - muot[q]) * a; });
      for (i = 0; i < 3; i++) {
        u = muot[MP[i][0]]; v = muot[MP[i][1]]; tong[i] *= Math.exp(-dt * 2.2); if (u * u + v * v < 1.1 * k * k) { goc[i] = null; continue; }
        g = Math.atan2(v, u); if (goc[i] !== null) { d = g - goc[i]; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; if (Math.abs(d) < 2) tong[i] += d; } goc[i] = g;
      }
      var m = Math.max(Math.abs(tong[0]), Math.abs(tong[1]), Math.abs(tong[2])) * 2.2 / (2 * Math.PI); tocdo += (m - tocdo) * Math.min(1, dt * 10); if (tocdo < .05) tocdo = 0;
    }
    return o;
  };
})();
