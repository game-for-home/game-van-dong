/* Phần vẽ: phòng tập, huấn luyện viên, mục tiêu, hiệu ứng. Toạ độ sân khấu 1920 x 1080. */
var Ve = (function () {
  'use strict';
  var MUC = '#10222b', XANH = '#2e9bff', DO = '#ff4b4b', VANG = '#ffc83d';
  var LAN = { T: 560, P: 1360 }, NGAM = 290, DAY = 1130, BK = 88;
  function mau(tay) { return tay === 'T' ? XANH : DO; }
  function tam(w, h, f) { var c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; }
  function bo(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function ham(a, b, t) { return a + (b - a) * t; }
  function em(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }
  function ngam(d) { return Math.sin(d * 127.1) * 43758.5453 % 1; }

  // ---------------------------------------------------------------- phòng tập (vẽ một lần)
  function phong(g) {
    var W = 1920, H = 1080, san = 800, i, k, l;
    l = g.createLinearGradient(0, 0, 0, san); l.addColorStop(0, '#123c44'); l.addColorStop(0.75, '#1f6a6c'); l.addColorStop(1, '#2b8079'); g.fillStyle = l; g.fillRect(0, 0, W, san);
    // tường gạch thưa
    g.strokeStyle = 'rgba(255,255,255,.035)'; g.lineWidth = 3;
    for (i = 0; i < 14; i++) for (k = 0; k < 13; k++) g.strokeRect(k * 160 - (i % 2) * 80, 150 + i * 46, 160, 46);
    // cửa sổ lớn nhìn ra phố chiều
    [[70, 190], [1530, 190]].forEach(function (o, n) {
      var x = o[0], y = o[1], w = 320, h = 390;
      g.fillStyle = MUC; bo(g, x - 14, y - 14, w + 28, h + 28, 14); g.fill();
      l = g.createLinearGradient(0, y, 0, y + h); l.addColorStop(0, '#3d6fa8'); l.addColorStop(0.55, '#f39a6b'); l.addColorStop(1, '#ffd08a'); g.fillStyle = l; g.fillRect(x, y, w, h);
      g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
      g.fillStyle = 'rgba(255,240,200,.9)'; g.beginPath(); g.arc(x + (n ? 90 : 230), y + 225, 40, 0, 7); g.fill();
      for (i = 0; i < 9; i++) { var bw = 34 + Math.abs(ngam(i + n * 9)) * 34, bh = 80 + Math.abs(ngam(i * 3 + n)) * 150; g.fillStyle = i % 2 ? '#58466f' : '#6d5480'; g.fillRect(x + i * 38 - 8, y + h - bh, bw, bh); g.fillStyle = 'rgba(255,220,130,.75)'; for (k = 0; k < bh / 26 - 1; k++) if (Math.abs(ngam(i * 7 + k + n * 5)) > 0.35) { g.fillRect(x + i * 38, y + h - bh + 12 + k * 26, 8, 11); g.fillRect(x + i * 38 + 15, y + h - bh + 12 + k * 26, 8, 11); } }
      g.fillStyle = 'rgba(255,255,255,.1)'; g.beginPath(); g.moveTo(x + 40, y + h); g.lineTo(x + 210, y); g.lineTo(x + 290, y); g.lineTo(x + 120, y + h); g.fill(); g.restore();
      g.fillStyle = MUC; g.fillRect(x + w / 2 - 5, y, 10, h); g.fillRect(x, y + h * 0.42, w, 10);
    });
    // gương lớn sau lưng huấn luyện viên
    g.fillStyle = '#0e2e36'; bo(g, 446, 150, 1028, 560, 22); g.fill();
    l = g.createLinearGradient(460, 160, 1460, 700); l.addColorStop(0, '#2d7f83'); l.addColorStop(0.45, '#48a19b'); l.addColorStop(0.5, '#5bb2a8'); l.addColorStop(1, '#2a7377'); g.fillStyle = l; bo(g, 460, 164, 1000, 532, 14); g.fill();
    g.save(); bo(g, 460, 164, 1000, 532, 14); g.clip(); g.fillStyle = 'rgba(255,255,255,.07)';
    [[520, 120], [700, 50], [1220, 150]].forEach(function (o) { g.beginPath(); g.moveTo(o[0], 700); g.lineTo(o[0] + 250, 160); g.lineTo(o[0] + 250 + o[1], 160); g.lineTo(o[0] + o[1], 700); g.fill(); }); g.restore();
    g.fillStyle = '#0e2e36'; g.fillRect(955, 164, 10, 532);
    // giá tạ hai bên
    [[90, 640], [1540, 640]].forEach(function (o) {
      var x = o[0], y = o[1]; g.fillStyle = MUC; g.fillRect(x, y, 14, 190); g.fillRect(x + 276, y, 14, 190);
      [0, 78].forEach(function (d, r) { g.fillStyle = '#29505a'; g.fillRect(x - 6, y + 34 + d, 302, 14); for (k = 0; k < 4; k++) { var cx = x + 38 + k * 70, cy = y + 16 + d, c = [['#ffc83d', '#ff8a3d', '#6fd08c', '#9b8cff'], ['#ff6f91', '#55c2ff', '#ffc83d', '#6fd08c']][r][k]; g.fillStyle = '#c8d5d6'; g.fillRect(cx - 20, cy - 4, 40, 8); g.fillStyle = c; bo(g, cx - 29, cy - 18, 17, 36, 6); g.fill(); bo(g, cx + 12, cy - 18, 17, 36, 6); g.fill(); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(cx - 29, cy + 6, 17, 12); g.fillRect(cx + 12, cy + 6, 17, 12); } });
    });
    // sàn gỗ
    l = g.createLinearGradient(0, san, 0, H); l.addColorStop(0, '#9a5f35'); l.addColorStop(1, '#d69250'); g.fillStyle = l; g.fillRect(0, san, W, H - san);
    g.strokeStyle = 'rgba(70,35,15,.32)'; g.lineWidth = 3;
    for (i = -14; i <= 14; i++) { g.beginPath(); g.moveTo(960 + i * 82, san); g.lineTo(960 + i * 215, H); g.stroke(); }
    [830, 880, 955].forEach(function (y) { g.strokeStyle = 'rgba(70,35,15,.14)'; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); });
    g.fillStyle = '#5b3520'; g.fillRect(0, san - 16, W, 18); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(0, san - 16, W, 4);
    // thảm tập
    g.fillStyle = 'rgba(40,15,5,.35)'; g.beginPath(); g.ellipse(960, 985, 465, 88, 0, 0, 7); g.fill();
    g.fillStyle = '#20434d'; g.beginPath(); g.ellipse(960, 972, 455, 84, 0, 0, 7); g.fill(); g.strokeStyle = VANG; g.lineWidth = 7; g.beginPath(); g.ellipse(960, 972, 420, 71, 0, 0, 7); g.stroke();
    // đèn trần
    for (i = 0; i < 5; i++) { var dx = 240 + i * 360; g.fillStyle = MUC; g.fillRect(dx - 3, 0, 6, 34); g.beginPath(); g.moveTo(dx - 46, 62); g.lineTo(dx - 20, 30); g.lineTo(dx + 20, 30); g.lineTo(dx + 46, 62); g.fill(); g.fillStyle = '#ffe9ad'; g.beginPath(); g.ellipse(dx, 62, 42, 9, 0, 0, 7); g.fill(); l = g.createLinearGradient(0, 62, 0, 620); l.addColorStop(0, 'rgba(255,233,173,.17)'); l.addColorStop(1, 'rgba(255,233,173,0)'); g.fillStyle = l; g.beginPath(); g.moveTo(dx - 42, 62); g.lineTo(dx + 42, 62); g.lineTo(dx + 230, 620); g.lineTo(dx - 230, 620); g.fill(); }
    // loa
    [[424, 612], [1396, 612]].forEach(function (o) { g.fillStyle = MUC; bo(g, o[0], o[1], 100, 196, 12); g.fill(); g.fillStyle = '#1d3c46'; bo(g, o[0] + 7, o[1] + 7, 86, 182, 8); g.fill(); });
    // hai mép tối dần để số liệu dễ đọc
    [[0, 420, 0], [1920, 1500, 1500]].forEach(function (o) { l = g.createLinearGradient(o[0], 0, o[1], 0); l.addColorStop(0, 'rgba(8,24,30,.62)'); l.addColorStop(1, 'rgba(8,24,30,0)'); g.fillStyle = l; g.fillRect(o[2], 0, 420, H); });
  }
  function loa(g, nhip) { [[474, 660], [1446, 660]].forEach(function (o) { [[0, 20], [84, 34]].forEach(function (d) { var r = d[1] * (1 + nhip * 0.12); g.fillStyle = '#0b1b22'; g.beginPath(); g.arc(o[0], o[1] + d[0], r, 0, 7); g.fill(); g.fillStyle = '#3a6570'; g.beginPath(); g.arc(o[0], o[1] + d[0], r * 0.68, 0, 7); g.fill(); g.fillStyle = VANG; g.beginPath(); g.arc(o[0], o[1] + d[0], r * 0.26, 0, 7); g.fill(); }); }); }

  // ---------------------------------------------------------------- mục tiêu
  function dang(g, don, r) { // mỗi đòn một dáng, nhìn xa vẫn phân biệt được
    g.beginPath();
    if (don === 'T') g.arc(0, 0, r, 0, 7);
    else if (don === 'M') { var a = r * 1.12, q = r * 0.3; g.save(); g.rotate(Math.PI / 4); bo(g, -a * 0.8, -a * 0.8, a * 1.6, a * 1.6, q); g.restore(); }
    else { g.moveTo(0, -r * 1.22); g.quadraticCurveTo(r * 0.3, -r * 1.1, r * 1.02, -r * 0.22); g.quadraticCurveTo(r * 1.2, r * 0.05, r * 0.95, r * 0.3); g.lineTo(r * 0.78, r * 0.86); g.quadraticCurveTo(r * 0.7, r, r * 0.5, r); g.lineTo(-r * 0.5, r); g.quadraticCurveTo(-r * 0.7, r, -r * 0.78, r * 0.86); g.lineTo(-r * 0.95, r * 0.3); g.quadraticCurveTo(-r * 1.2, r * 0.05, -r * 1.02, -r * 0.22); g.quadraticCurveTo(-r * 0.3, -r * 1.1, 0, -r * 1.22); g.closePath(); }
  }
  function hinhDon(g, don, r) { // hình bên trong, vẽ cho tay trái; tay phải lật gương
    g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = r * 0.2; g.lineCap = g.lineJoin = 'round';
    if (don === 'T') { bo(g, -r * 0.44, -r * 0.42, r * 0.86, r * 0.62, r * 0.24); g.fill(); bo(g, -r * 0.28, r * 0.24, r * 0.56, r * 0.2, r * 0.07); g.fill(); g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = r * 0.07; [-0.2, 0.02, 0.22].forEach(function (x) { g.beginPath(); g.moveTo(r * x, -r * 0.36); g.lineTo(r * x, -r * 0.1); g.stroke(); }); }
    else if (don === 'M') { g.beginPath(); g.arc(r * 0.02, r * 0.16, r * 0.46, Math.PI * 0.95, Math.PI * 1.8); g.stroke(); g.beginPath(); g.moveTo(r * 0.62, r * 0.34); g.lineTo(r * 0.1, -r * 0.02); g.lineTo(r * 0.68, -r * 0.34); g.closePath(); g.fill(); }
    else { g.beginPath(); g.moveTo(0, r * 0.6); g.lineTo(0, -r * 0.2); g.stroke(); g.beginPath(); g.moveTo(0, -r * 0.78); g.lineTo(r * 0.5, -r * 0.1); g.lineTo(-r * 0.5, -r * 0.1); g.closePath(); g.fill(); }
  }
  var MT = {};
  function mucTieu(don, tay) {
    var k = don + tay; if (MT[k]) return MT[k];
    return MT[k] = tam(240, 240, function (g) {
      g.translate(120, 120);
      g.save(); g.translate(0, 8); g.fillStyle = 'rgba(5,20,28,.45)'; dang(g, don, 82); g.fill(); g.restore();
      g.fillStyle = MUC; dang(g, don, 84); g.fill(); g.fillStyle = '#fff'; dang(g, don, 77); g.fill();
      g.fillStyle = mau(tay); dang(g, don, 66); g.fill();
      g.save(); dang(g, don, 66); g.clip(); g.fillStyle = 'rgba(255,255,255,.2)'; g.beginPath(); g.ellipse(-10, -62, 74, 44, -0.2, 0, 7); g.fill(); g.restore();
      if (tay === 'P') g.scale(-1, 1); hinhDon(g, don, 76);
    });
  }
  function lan(g, tay, nhip, bat, cho) { // làn chạy và vòng ngắm; bat = làn đang dùng
    var x = LAN[tay], m = mau(tay), l = g.createLinearGradient(0, NGAM, 0, 1080);
    g.globalAlpha = bat ? 1 : 0.25;
    l.addColorStop(0, tay === 'T' ? 'rgba(46,155,255,.34)' : 'rgba(255,75,75,.34)'); l.addColorStop(1, 'rgba(8,24,30,.42)'); g.fillStyle = l; g.fillRect(x - 74, NGAM, 148, 1080 - NGAM);
    g.fillStyle = m; g.fillRect(x - 78, NGAM, 5, 1080 - NGAM); g.fillRect(x + 73, NGAM, 5, 1080 - NGAM);
    g.fillStyle = 'rgba(8,24,30,.72)'; g.beginPath(); g.arc(x, NGAM, BK + 10, 0, 7); g.fill();
    g.lineWidth = 12; g.strokeStyle = '#fff'; g.beginPath(); g.arc(x, NGAM, BK + nhip * 7, 0, 7); g.stroke();
    g.lineWidth = 7; g.strokeStyle = m; g.beginPath(); g.arc(x, NGAM, BK + 12 + nhip * 11, 0, 7); g.stroke();
    if (cho) { g.globalAlpha = bat ? 0.35 : 0.15; g.lineWidth = 6; g.strokeStyle = '#fff'; g.save(); g.translate(x, NGAM); dang(g, cho, 56); g.stroke(); g.restore(); }
    g.globalAlpha = 1;
  }

  // ---------------------------------------------------------------- huấn luyện viên
  // Mỗi tay có găng (x, y), khuỷu (ex, ey) và cỡ găng s (gần người xem thì to). Viết cho tay bên trái màn hình.
  var THU = { x: -66, y: -556, ex: -138, ey: -408, s: 1 };
  var TH = {
    T: [{ x: -84, y: -520, ex: -150, ey: -412, s: 0.92 }, { x: -44, y: -470, ex: -112, ey: -440, s: 2.05 }],
    M: [{ x: -214, y: -478, ex: -196, ey: -440, s: 1 }, { x: 62, y: -520, ex: -132, ey: -545, s: 1.5 }],
    X: [{ x: -128, y: -330, ex: -172, ey: -416, s: 1.05 }, { x: -104, y: -660, ex: -138, ey: -500, s: 1.6 }]
  };
  function tron(a, b, t) { return { x: ham(a.x, b.x, t), y: ham(a.y, b.y, t), ex: ham(a.ex, b.ex, t), ey: ham(a.ey, b.ey, t), s: ham(a.s, b.s, t) }; }
  // d = giây tính từ lúc trúng đòn (âm là chưa tới)
  function taySau(don, d) {
    var K = TH[don];
    if (d < -0.34 || d > 0.32) return { p: THU, luc: 0 };
    if (d < -0.13) return { p: tron(THU, K[0], em((d + 0.34) / 0.18)), luc: 0 };
    if (d < 0) { var u = (d + 0.13) / 0.13; u = u * u; var p = tron(K[0], K[1], u); if (don === 'M') p.x -= Math.sin(u * 3.14) * 60; return { p: p, luc: u }; }
    if (d < 0.07) return { p: K[1], luc: 1 };
    return { p: tron(K[1], THU, em((d - 0.07) / 0.25)), luc: 1 - em((d - 0.07) / 0.25) };
  }
  function chi(g, ds, day, m, vien) { // tay hoặc chân: nét tròn đầu có viền
    g.lineCap = g.lineJoin = 'round';
    function net() { g.beginPath(); g.moveTo(ds[0], ds[1]); if (ds.length === 6) g.quadraticCurveTo(ds[2], ds[3], ds[4], ds[5]); else g.lineTo(ds[2], ds[3]); g.stroke(); }
    if (vien) { g.strokeStyle = MUC; g.lineWidth = day + 12; net(); }
    g.strokeStyle = m; g.lineWidth = day; net();
  }
  function gang(g, x, y, s, m, lat, xoay) {
    g.save(); g.translate(x, y); g.rotate(xoay || 0); g.scale(lat * s, s); g.lineWidth = 7 / Math.sqrt(s); g.strokeStyle = MUC;
    g.fillStyle = '#fff'; bo(g, -24, 22, 48, 26, 8); g.fill(); g.stroke();
    g.fillStyle = m; g.beginPath(); g.moveTo(-34, 24); g.bezierCurveTo(-54, -6, -46, -46, -6, -48); g.bezierCurveTo(36, -50, 50, -18, 38, 14); g.quadraticCurveTo(34, 28, 20, 28); g.lineTo(-22, 28); g.quadraticCurveTo(-30, 28, -34, 24); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(34, 10); g.bezierCurveTo(12, 16, 2, 2, 8, -12); g.bezierCurveTo(16, -24, 40, -22, 44, -8); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.38)'; g.beginPath(); g.ellipse(-20, -28, 13, 8, -0.7, 0, 7); g.fill(); g.restore();
  }
  /* o: {t: giây, phach: vị trí phách, T:{don,d}, P:{don,d}, kieu: 'tap'|'nghi'|'mung', ao: màu áo, noi: đang nói} */
  function hlv(g, cx, cy, co, o) {
    var nay = Math.abs(Math.sin(o.phach * Math.PI)), lac = Math.sin(o.phach * Math.PI), L = { p: THU, luc: 0 }, R = { p: THU, luc: 0 };
    if (o.kieu === 'tap') { if (o.T) L = taySau(o.T.don, o.T.d); if (o.P) R = taySau(o.P.don, o.P.d); }
    else if (o.kieu === 'mung') { var v = Math.sin(o.t * 7) * 14; L = { p: { x: -170, y: -790 + v, ex: -178, ey: -610, s: 1.05 }, luc: 0 }; R = { p: { x: -170, y: -790 - v, ex: -178, ey: -610, s: 1.05 }, luc: 0 }; }
    else { var th = Math.sin(o.t * 1.6) * 0.5 + 0.5; L = { p: { x: -150 - th * 60, y: -330 - th * 210, ex: -165 - th * 14, ey: -410 - th * 40, s: 1 }, luc: 0 }; R = L; }
    var xoay = L.luc - R.luc, thap = (o.kieu === 'nghi' ? 4 : 14) * (1 - nay) + ((o.T && o.T.don === 'X' && o.T.d < 0 && o.T.d > -0.3) || (o.P && o.P.don === 'X' && o.P.d < 0 && o.P.d > -0.3) ? 22 : 0);
    var hx = lac * 9 + xoay * 12, hy = -318 + thap, vx = lac * 6 + xoay * 24, vy = thap * 0.9 - (o.kieu === 'mung' ? nay * 16 : 0), da = '#f3b98c', daT = '#dd9a6c';
    g.save(); g.translate(cx, cy); g.scale(co, co); g.lineJoin = 'round';
    g.fillStyle = 'rgba(5,15,20,.35)'; g.beginPath(); g.ellipse(0, 6, 190, 30, 0, 0, 7); g.fill();
    // chân
    [[-1, -104], [1, 104]].forEach(function (c) {
      var s = c[0], fx = c[1], kx = s * 100 + hx * 0.5 + xoay * 10, ky = -165 + thap * 0.6;
      chi(g, [hx + s * 40, hy + 10, kx, ky, fx, -34], 50, '#23343f', true); chi(g, [hx + s * 40, hy + 10, kx, ky, fx, -34], 50, '#2d4654');
      g.strokeStyle = VANG; g.lineWidth = 6; g.beginPath(); g.moveTo(hx + s * 62, hy + 16); g.quadraticCurveTo(kx + s * 22, ky, fx + s * 20, -44); g.stroke();
      g.fillStyle = '#fff'; g.strokeStyle = MUC; g.lineWidth = 7; g.beginPath(); g.moveTo(fx - 32, -40); g.lineTo(fx + 32, -40); g.quadraticCurveTo(fx + s * 14 + 48, -4, fx + s * 14 + 40, 6); g.lineTo(fx + s * 14 - 40, 6); g.quadraticCurveTo(fx + s * 14 - 48, -4, fx - 32, -40); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = o.ao; g.fillRect(fx + s * 14 - 40, -8, 80, 12);
    });
    // tóc đuôi ngựa phía sau
    var qx = -lac * 24 - xoay * 30, dy = vy - 640; g.fillStyle = '#3a2430'; g.strokeStyle = MUC; g.lineWidth = 7;
    g.beginPath(); g.moveTo(vx + 26, dy - 96); g.bezierCurveTo(vx + 150, dy - 130, vx + 150 + qx, dy + 10, vx + 118 + qx * 1.7, dy + 92); g.bezierCurveTo(vx + 86 + qx, dy + 40, vx + 82, dy - 10, vx + 40, dy - 40); g.closePath(); g.fill(); g.stroke();
    // thân
    var vai = 88 - Math.abs(xoay) * 10, sy = vy - 500;
    g.fillStyle = daT; g.strokeStyle = MUC; g.lineWidth = 7; g.beginPath(); g.moveTo(vx - 24, sy - 60); g.lineTo(vx + 24, sy - 60); g.lineTo(vx + 26, sy + 6); g.lineTo(vx - 26, sy + 6); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = da; g.beginPath(); g.moveTo(vx - vai + 6, sy - 4); g.quadraticCurveTo(vx, sy - 30, vx + vai - 6, sy - 4); g.lineTo(hx + 60, hy - 20); g.lineTo(hx - 60, hy - 20); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#2d4654'; g.beginPath(); g.moveTo(hx - 60, hy - 34); g.lineTo(hx + 60, hy - 34); g.lineTo(hx + 72, hy + 26); g.quadraticCurveTo(hx, hy + 54, hx - 72, hy + 26); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = o.ao; g.beginPath(); g.moveTo(vx - 62, sy - 16); g.quadraticCurveTo(vx - 40, sy + 44, vx, sy + 44); g.quadraticCurveTo(vx + 40, sy + 44, vx + 62, sy - 16); g.lineTo(vx + 74, sy + 60); g.quadraticCurveTo(hx + 58, sy + 110, hx + 62, hy - 24); g.quadraticCurveTo(hx, hy - 8, hx - 62, hy - 24); g.quadraticCurveTo(hx - 58, sy + 110, vx - 74, sy + 60); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = 'rgba(0,0,0,.13)'; g.beginPath(); g.moveTo(vx + 26, sy + 44); g.lineTo(vx + 70, sy + 60); g.quadraticCurveTo(hx + 54, sy + 110, hx + 58, hy - 26); g.lineTo(hx + 22, hy - 18); g.closePath(); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(vx - 6, sy + 70); g.lineTo(vx + 22, sy + 70); g.lineTo(vx + 6, sy + 94); g.lineTo(vx + 24, sy + 94); g.lineTo(vx - 14, sy + 134); g.lineTo(vx - 4, sy + 106); g.lineTo(vx - 20, sy + 106); g.closePath(); g.fill();
    // đầu
    function dau() {
      g.save(); g.translate(vx * 0.9, dy + 4); g.rotate(lac * 0.035 - xoay * 0.05); g.strokeStyle = MUC; g.lineWidth = 7;
      g.fillStyle = da; [-1, 1].forEach(function (s) { g.beginPath(); g.arc(s * 82, 8, 17, 0, 7); g.fill(); g.stroke(); });
      g.beginPath(); g.moveTo(-82, -20); g.bezierCurveTo(-84, 56, -44, 88, 0, 88); g.bezierCurveTo(44, 88, 84, 56, 82, -20); g.bezierCurveTo(80, -96, -80, -96, -82, -20); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#3a2430'; g.beginPath(); g.moveTo(-88, 6); g.bezierCurveTo(-108, -128, 108, -128, 88, 6); g.bezierCurveTo(76, -26, 62, -44, 34, -52); g.bezierCurveTo(6, -30, -44, -26, -66, -44); g.bezierCurveTo(-78, -30, -84, -14, -88, 6); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = o.ao; g.beginPath(); g.moveTo(-92, -34); g.quadraticCurveTo(0, -78, 92, -34); g.lineTo(90, -56); g.quadraticCurveTo(0, -102, -90, -56); g.closePath(); g.fill(); g.lineWidth = 5; g.stroke();
      var nham = o.t % 3.7 < 0.13, noi = o.noi ? Math.abs(Math.sin(o.t * 13)) : 0, vui = o.kieu === 'mung', gang2 = Math.abs(xoay) > 0.5;
      [-34, 34].forEach(function (x) {
        g.strokeStyle = MUC; g.lineWidth = 7; g.lineCap = 'round';
        if (nham || vui) { g.beginPath(); g.arc(x, 16, 15, Math.PI * 1.12, Math.PI * 1.88); g.stroke(); }
        else { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, 10, 17, 21, 0, 0, 7); g.fill(); g.fillStyle = MUC; g.beginPath(); g.ellipse(x + 2, 12, 11, 15, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 6, 6, 5, 0, 7); g.fill(); g.lineWidth = 5; g.beginPath(); g.arc(x, 10, 19, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
        g.strokeStyle = '#3a2430'; g.lineWidth = 7; g.beginPath(); var n = x < 0 ? -1 : 1, by = gang2 ? -16 : -22; g.moveTo(x - 14, by + (n < 0 ? 0 : (gang2 ? 6 : 0))); g.quadraticCurveTo(x, by - 8, x + 14, by + (n < 0 ? (gang2 ? 6 : 0) : 0)); g.stroke();
      });
      g.fillStyle = 'rgba(255,110,90,.35)'; g.beginPath(); g.ellipse(-54, 40, 14, 9, 0, 0, 7); g.ellipse(54, 40, 14, 9, 0, 0, 7); g.fill();
      g.strokeStyle = daT; g.lineWidth = 5; g.beginPath(); g.moveTo(-4, 30); g.quadraticCurveTo(2, 36, 7, 30); g.stroke();
      var mo = vui ? 1 : Math.max(noi, gang2 ? 0.55 : 0); g.strokeStyle = MUC; g.lineWidth = 5;
      if (mo > 0.1) { g.fillStyle = '#8c2d3c'; g.beginPath(); g.moveTo(-22, 48); g.quadraticCurveTo(0, 54, 22, 48); g.quadraticCurveTo(18, 54 + mo * 26, 0, 54 + mo * 26); g.quadraticCurveTo(-18, 54 + mo * 26, -22, 48); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-17, 51); g.quadraticCurveTo(0, 56, 17, 51); g.lineTo(14, 57); g.quadraticCurveTo(0, 61, -14, 57); g.closePath(); g.fill(); }
      else { g.beginPath(); g.moveTo(-20, 50); g.quadraticCurveTo(0, 68, 20, 50); g.stroke(); }
      g.restore();
    }
    dau();
    // tay: tay nào đang đấm vẽ sau cùng để nằm trên
    var ds = [[-1, L, XANH], [1, R, DO]]; if (L.luc > R.luc) ds.reverse();
    ds.forEach(function (a) {
      var s = a[0], p = a[1].p, bx = vx + s * vai, by = sy + 10, ex = vx + (s < 0 ? p.ex : -p.ex), ey = p.ey + vy, x = vx + (s < 0 ? p.x : -p.x), y = p.y + vy;
      chi(g, [bx, by, ex, ey], 38, da, true); chi(g, [ex, ey, x, y + 20 * p.s], 34 + (p.s - 1) * 26, da, true); chi(g, [bx, by, ex, ey], 38, da);
      gang(g, x, y, p.s * 1.12, a[2], s < 0 ? 1 : -1, s * (a[1].luc > 0 && Math.abs(p.x) < 70 && p.x > 0 ? 1.1 * a[1].luc : 0) * -1);
    });
    g.restore();
  }

  // ---------------------------------------------------------------- hiệu ứng trúng đòn
  var hat = [], vong = [];
  function no(tay, manh, don) {
    var x = LAN[tay], m = mau(tay), n = manh ? 18 : 9, i;
    for (i = 0; i < n; i++) { var a = i / n * 6.28 + Math.random() * 0.4, v = (manh ? 520 : 330) * (0.6 + Math.random() * 0.6); hat.push({ x: x, y: NGAM, vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: 9 + Math.random() * 11, m: i % 3 === 0 ? '#fff' : i % 3 === 1 ? VANG : m, d: 0.55, t: 0 }); }
    vong.push({ x: x, t: 0, m: manh ? VANG : '#fff', manh: manh, don: don });
    if (hat.length > 90) hat.splice(0, hat.length - 90);
  }
  function hieuUng(g, dt) {
    vong = vong.filter(function (v) { v.t += dt; if (v.t > 0.4) return false; var u = v.t / 0.4; g.globalAlpha = 1 - u; g.strokeStyle = v.m; g.lineWidth = (v.manh ? 26 : 14) * (1 - u) + 2; g.beginPath(); g.arc(v.x, NGAM, BK + u * (v.manh ? 130 : 70), 0, 7); g.stroke(); if (v.t < 0.12) { g.globalAlpha = 0.75 * (1 - v.t / 0.12); g.fillStyle = '#fff'; g.beginPath(); g.arc(v.x, NGAM, BK + 8, 0, 7); g.fill(); } return true; });
    hat = hat.filter(function (h) { h.t += dt; if (h.t > h.d) return false; h.vy += 900 * dt; h.x += h.vx * dt; h.y += h.vy * dt; g.globalAlpha = 1 - h.t / h.d; g.fillStyle = h.m; g.save(); g.translate(h.x, h.y); g.rotate(h.t * 9); g.fillRect(-h.s / 2, -h.s / 2, h.s, h.s); g.restore(); return true; });
    g.globalAlpha = 1;
  }
  return { MUC: MUC, XANH: XANH, DO: DO, VANG: VANG, LAN: LAN, NGAM: NGAM, DAY: DAY, BK: BK, mau: mau, tam: tam, phong: phong, loa: loa, mucTieu: mucTieu, lan: lan, hlv: hlv, no: no, hieuUng: hieuUng, gang: gang, xoaHieuUng: function () { hat = []; vong = []; } };
})();
