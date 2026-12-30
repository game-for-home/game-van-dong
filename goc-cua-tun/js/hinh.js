/* Hình dùng chung: bàn tay cầm điện thoại minh hoạ động tác, hàng ba ngôi sao */
(function () {
  'use strict';
  const TV = window.TV, box = TV.box, circ = TV.circ;
  // kiểu: vung, nghieng, manh, chat, khuay, hat, lac
  TV.mauDt = function (g, x, y, s, kieu) {
    const t = TV.t, song = Math.sin(t * 5); let dx = 0, dy = 0, r = 0;
    if (kieu === 'vung' || kieu === 'manh') { const p = (t * (kieu === 'manh' ? 1.1 : .8)) % 1, k = p < .35 ? TV.smooth(p / .35) : p < .6 ? 1 - TV.smooth((p - .35) / .25) * 2 : -1 + TV.smooth((p - .6) / .4); r = k * .85; dx = k * 46; dy = -Math.cos(k * 1.4) * 14 + 10; }
    else if (kieu === 'nghieng') r = Math.sin(t * 2.6) * .55;
    else if (kieu === 'tha') { const p = (t * .55) % 1; r = p < .7 ? Math.sin(p / .7 * 6.28) * .5 : 0; dy = p > .75 ? Math.sin((p - .75) / .25 * 3.14) * 34 : 0; }
    else if (kieu === 'go') { dy = -Math.abs(Math.sin(t * 3.4)) * 24 + 12; r = -.2; }
    else if (kieu === 'chat') { dy = -Math.abs(Math.sin(t * 4.8)) * 52 + 28; r = -.25; }
    else if (kieu === 'khuay') { dx = Math.cos(t * 6) * 34; dy = Math.sin(t * 6) * 26; }
    else if (kieu === 'hat') { const p = (t * .9) % 1; dy = p < .25 ? -TV.out(p / .25) * 58 + 20 : 20 - 58 * (1 - TV.smooth((p - .25) / .5)); r = -.12; }
    else if (kieu === 'lac') { dx = Math.sin(t * 15) * 22; r = Math.sin(t * 15) * .16; }
    g.save(); g.translate(x, y); g.scale(s, s);
    circ(g, 0, 0, 96, kieu === 'manh' ? '#ffe9a8' : '#ffe3ef');
    if (kieu === 'manh') TV.star(g, 58, -58, 26, '#ffd02e', '#c77700', 6, song * .2);
    g.strokeStyle = '#ff8fb8'; g.lineWidth = 6; g.lineCap = 'round'; g.setLineDash([2, 13]); g.beginPath();
    if (kieu === 'khuay') g.ellipse(0, 0, 74, 66, 0, 0, 6.2832);
    else if (kieu === 'chat' || kieu === 'hat' || kieu === 'go') { g.moveTo(68, -52); g.lineTo(68, 52); }
    else if (kieu === 'lac') { g.moveTo(-60, 74); g.lineTo(60, 74); }
    else g.arc(0, 40, 118, -Math.PI * .72, -Math.PI * .28);
    g.stroke(); g.setLineDash([]);
    g.translate(dx, dy); g.rotate(r);
    box(g, -27, -58, 54, 98, 12, '#3f2d5e'); box(g, -22, -50, 44, 80, 7, '#8fe0ff'); circ(g, 0, 35, 3, '#8a78ad'); TV.star(g, 0, -12, 13, '#fff');
    box(g, -20, 34, 40, 46, 14, '#ffd3b8', '#c98468', 4); box(g, -38, -4, 20, 44, 10, '#ffd3b8', '#c98468', 4);
    [0, 1, 2].forEach(i => box(g, 17, -10 + i * 17, 20, 16, 8, '#ffd3b8', '#c98468', 4)); g.restore();
  };
  let daKeu = 0, tCu = 9;
  TV.baSao = function (g, x, y, r, n, t) {
    if (t < tCu) daKeu = 0; tCu = t;
    for (let i = 0; i < 3; i++) {
      const px = x + (i - 1) * r * 2.3, py = y + (i === 1 ? -r * .25 : 0); TV.star(g, px, py, r, '#e6dcef', '#c9b6da', r * .18);
      const k = (t - i * .35) / .3; if (i < n && k > 0) { const q = 2.4 - 1.4 * TV.out(k); g.save(); g.globalAlpha *= TV.clamp(k * 2, 0, 1); TV.star(g, px, py, r * q, '#ffd02e', '#e08a00', r * .2, (q - 1) * .6); g.restore(); if (daKeu <= i && k > .5) { daKeu = i + 1; TV.keu('sao'); } }
    }
  };
})();
