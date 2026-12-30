/* Nhân vật tự vẽ: Tũn, Thỏ Bông, rô-bốt Bíp. Gốc toạ độ ở giữa hai bàn chân, cao khoảng 200. */
(function () {
  'use strict';
  const TV = window.TV, circ = TV.circ, ell = TV.ell, box = TV.box, lin = TV.lin;
  const VIEN = '#6b3b52';
  const DO = {
    tun: { da: '#ffdfc8', da2: '#f7bfa0', toc: '#5a3327', toc2: '#7d4a37', ao: '#ff6f9f', ao2: '#ff9cc0', no: '#ffd02e', giay: '#ffffff', vot: '#ffd02e', vien: '#7a3f3f' },
    tho: { da: '#ffffff', da2: '#e6dcf5', toc: '#ffffff', toc2: '#f0e6fb', ao: '#4fa8ff', ao2: '#8fcbff', no: '#ff8a3c', giay: '#ffb46b', vot: '#ff8a3c', vien: '#7a6a96' },
    bip: { da: '#d8f3f0', da2: '#8fd0cc', toc: '#8fd0cc', toc2: '#c9efec', ao: '#35b6ad', ao2: '#7fe0d6', no: '#ff6f61', giay: '#4a6b7c', vot: '#a66bff', vien: '#3c6470' }
  };
  function chi(g, x0, y0, x1, y1, w, m, v) { // tay chân: nét tròn có viền
    g.lineCap = 'round';
    g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineWidth = w + 5; g.strokeStyle = v; g.stroke();
    g.lineWidth = w; g.strokeStyle = m; g.stroke();
  }
  function vot(g, x, y, a, P, lua) {
    g.save(); g.translate(x, y); g.rotate(-a);
    g.lineCap = 'round'; g.lineWidth = 11; g.strokeStyle = VIEN; g.beginPath(); g.moveTo(0, -4); g.lineTo(0, 30); g.stroke();
    g.lineWidth = 6; g.strokeStyle = '#ffffff'; g.stroke();
    g.fillStyle = lua ? 'rgba(255,190,60,.55)' : 'rgba(255,255,255,.45)'; g.beginPath(); g.ellipse(0, 62, 26, 34, 0, 0, 6.2832); g.fill();
    g.lineWidth = 1.6; g.strokeStyle = 'rgba(255,255,255,.95)'; g.beginPath();
    for (let i = -2; i <= 2; i++) { const h = Math.sqrt(1 - i * i / 9) * 32; g.moveTo(i * 8, 62 - h); g.lineTo(i * 8, 62 + h); const w = Math.sqrt(1 - i * i / 9) * 24; g.moveTo(-w, 62 + i * 11); g.lineTo(w, 62 + i * 11); }
    g.stroke();
    ell(g, 0, 62, 26, 34, 0, null, VIEN, 10); ell(g, 0, 62, 26, 34, 0, null, lua ? '#ff7a1a' : P.vot, 6);
    g.restore();
  }
  function no(g, x, y, s, m, v, r) { // nơ
    g.save(); g.translate(x, y); g.rotate(r || 0); g.scale(s, s);
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-18, -16, -20, 0); g.quadraticCurveTo(-18, 14, 0, 0); g.quadraticCurveTo(18, -16, 20, 0); g.quadraticCurveTo(18, 14, 0, 0); g.closePath();
    g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = v; g.stroke(); g.fillStyle = m; g.fill(); circ(g, 0, 0, 5, m, v, 2); g.restore();
  }
  function mat(g, o, v) { // mắt, má, miệng
    const n = o.mat || 'thuong', chop = (TV.t + (o.lech || 0)) % 3.4 < .13;
    const lx = (o.nhin || 0) * 4;
    [-1, 1].forEach(d => {
      const x = d * 20 + lx, y = -132;
      if (n === 'vui' || chop) { g.beginPath(); if (chop && n !== 'vui') { g.moveTo(x - 7, y); g.lineTo(x + 7, y); } else g.arc(x, y + 4, 8, Math.PI * 1.1, Math.PI * 1.9); g.lineWidth = 4; g.lineCap = 'round'; g.strokeStyle = '#4a2430'; g.stroke(); }
      else { ell(g, x, y, 7.5, 10, 0, '#4a2430'); circ(g, x - 2.5, y - 4, 3.2, '#fff'); circ(g, x + 2.5, y + 4, 1.6, '#fff'); }
      ell(g, d * 32 + lx * .6, -116, 9, 5.5, 0, 'rgba(255,110,140,.5)');
    });
    g.strokeStyle = '#8a3040'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath();
    if (n === 'vui') { g.moveTo(-10 + lx, -116); g.quadraticCurveTo(lx, -96, 10 + lx, -116); g.closePath(); g.fillStyle = '#e8476a'; g.fill(); }
    else if (n === 'buon') { g.arc(lx, -104, 7, Math.PI * 1.15, Math.PI * 1.85); }
    else if (n === 'o') { g.ellipse(lx, -111, 5, 6.5, 0, 0, 6.2832); g.fillStyle = '#e8476a'; g.fill(); }
    else g.arc(lx, -118, 7, Math.PI * .15, Math.PI * .85);
    g.stroke();
  }
  function dau(g, ai, P, sau, o) {
    const v = P.vien;
    if (ai === 'bip') {
      g.lineWidth = 5; g.strokeStyle = v; g.beginPath(); g.moveTo(0, -182); g.lineTo(0, -202); g.stroke();
      circ(g, 0, -207, 8, (TV.t % 1 < .5) ? '#ff6f61' : '#ffd02e', v, 3);
      [-1, 1].forEach(d => box(g, d * 54 - 8, -142, 16, 26, 6, P.toc, v, 3));
      box(g, -52, -182, 104, 88, 28, lin(g, 0, -182, 0, -94, ['#f3fffd', P.da2]), v, 4);
      if (sau) { box(g, -26, -160, 52, 40, 10, P.da2, v, 3); [-1, 0, 1].forEach(i => box(g, -16, -146 + i * 10, 32, 4, 2, v)); return; }
      box(g, -41, -160, 82, 56, 18, '#22404d');
      const n = o.mat || 'thuong', m = '#7dffe9', chop = (TV.t + 1.3) % 3 < .12;
      g.strokeStyle = m; g.fillStyle = m; g.lineWidth = 5; g.lineCap = 'round';
      [-1, 1].forEach(d => { if (n === 'vui') { g.beginPath(); g.arc(d * 19, -132, 8, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); } else if (n === 'buon') { g.beginPath(); g.moveTo(d * 12, -140); g.lineTo(d * 26, -133); g.stroke(); } else ell(g, d * 19, -137, 7, chop ? 1.5 : 9, 0, m); });
      g.lineWidth = 4; g.beginPath(); if (n === 'buon') g.arc(0, -110, 7, Math.PI * 1.15, Math.PI * 1.85); else g.arc(0, -122, 8, Math.PI * .15, Math.PI * .85); g.stroke();
      return;
    }
    if (ai === 'tho') {
      const lac = Math.sin(TV.t * 3) * .06;
      [-1, 1].forEach(d => { g.save(); g.translate(d * 22, -176); g.rotate(d * .16 + lac); ell(g, 0, -34, 15, 42, 0, P.da, v, 4); if (!sau) ell(g, 0, -32, 7, 30, 0, '#ffc2d6'); g.restore(); });
      ell(g, 0, -136, 54, 48, 0, lin(g, 0, -184, 0, -90, ['#ffffff', P.da2]), v, 4);
      if (sau) return;
      mat(g, o, v); ell(g, (o.nhin || 0) * 4, -122, 4.5, 3.2, 0, '#ff8fb0');
      if (o.mu === 'bep') { [[-16, -196, 14], [16, -196, 14], [0, -204, 17]].forEach(q => circ(g, q[0], q[1], q[2], '#fff', '#c9b3cf', 3.5)); box(g, -24, -194, 48, 21, 6, '#fff', '#c9b3cf', 3.5); g.fillStyle = '#fff'; g.fillRect(-20, -200, 40, 9); }
      else box(g, -46, -172, 92, 13, 6, P.no, v, 3);
      return;
    }
    // Tũn: hai bím tóc, nơ vàng
    const lac = Math.sin(TV.t * 3.2 + (o.run || 0)) * .1;
    [-1, 1].forEach(d => { g.save(); g.translate(d * 47, -152); g.rotate(-d * (.35 + lac * d)); g.beginPath(); g.moveTo(-10, 0); g.bezierCurveTo(-26, 30, -14, 62, 0, 70); g.bezierCurveTo(16, 60, 24, 30, 10, 0); g.closePath(); g.fillStyle = P.toc; g.fill(); g.lineWidth = 4; g.strokeStyle = '#3d2019'; g.stroke(); g.lineWidth = 3; g.strokeStyle = P.toc2; g.beginPath(); g.moveTo(-3, 14); g.quadraticCurveTo(-9, 34, -2, 54); g.stroke(); g.restore(); });
    if (sau) {
      ell(g, 0, -138, 54, 50, 0, lin(g, 0, -188, 0, -90, [P.toc2, P.toc]), '#3d2019', 4);
      g.lineWidth = 3; g.strokeStyle = 'rgba(255,220,190,.28)'; g.beginPath(); g.moveTo(0, -186); g.lineTo(0, -96); g.moveTo(-24, -174); g.quadraticCurveTo(-38, -140, -28, -110); g.moveTo(24, -174); g.quadraticCurveTo(38, -140, 28, -110); g.stroke();
    } else {
      ell(g, 0, -141, 55, 50, 0, P.toc, '#3d2019', 4);
      ell(g, 0, -130, 47, 41, 0, lin(g, 0, -170, 0, -90, ['#ffeadb', P.da]));
      g.beginPath(); g.moveTo(-49, -132); g.bezierCurveTo(-50, -186, 50, -186, 49, -132); g.bezierCurveTo(42, -152, 30, -158, 22, -161); g.bezierCurveTo(14, -150, -4, -148, -14, -160); g.bezierCurveTo(-26, -156, -42, -150, -49, -132); g.closePath(); g.fillStyle = lin(g, 0, -180, 0, -140, [P.toc2, P.toc]); g.fill();
      mat(g, o, v);
    }
    [-1, 1].forEach(d => no(g, d * 46, -158, .75, P.no, '#a86a00', d * .5));
    if (o.mu === 'bep') {
      g.save(); g.translate(0, -180); g.rotate(.06);
      [[-26, -30, 22], [26, -30, 22], [0, -42, 27]].forEach(q => circ(g, q[0], q[1], q[2], '#fff', '#c9b3cf', 4));
      box(g, -38, -30, 76, 34, 9, '#fff', '#c9b3cf', 4); g.fillStyle = '#fff'; g.fillRect(-34, -38, 68, 14);
      circ(g, 0, -13, 7, '#ff6f9f'); g.restore();
    } else if (!sau) { box(g, -44, -175, 88, 12, 6, '#fff', '#c98fa5', 2.5); }
  }
  /* o: ai, sau (nhìn từ sau lưng), run (pha chạy) hoặc null, vung (góc tay vợt), tay (góc tay kia), mat, vot, lua, mu */
  TV.nguoi = function (g, x, y, s, o) {
    const P0 = DO[o.ai || 'tun'], P = o.mauAo ? Object.assign({}, P0, { ao: o.mauAo[0], ao2: o.mauAo[1], no: o.mauAo[2] }) : P0, v = P.vien, chay = o.run !== undefined && o.run !== null, p = o.run || 0;
    const ben = o.ben || 1, nhun = chay ? Math.abs(Math.sin(p)) * 7 : Math.sin(TV.t * 2.6 + (o.lech || 0)) * 1.6;
    g.save(); g.translate(x, y); g.scale(s, s);
    g.globalAlpha *= .2; ell(g, 0, 2, 44, 11, 0, '#1d0f35'); g.globalAlpha /= .2;
    g.translate(0, -(o.nhay || 0) - (chay ? nhun : 0)); if (o.xoay) g.rotate(o.xoay);
    // chân
    [-1, 1].forEach(d => { const k = chay ? Math.sin(p + (d > 0 ? 0 : Math.PI)) : 0; chi(g, d * 13, -40, d * 14 + (chay ? k * 5 : 0), -8 - Math.max(0, k) * 15, 13, P.da, v); ell(g, d * 15 + (chay ? k * 5 : 0), -6 - Math.max(0, k) * 15, 14, 9, 0, P.giay, v, 3.5); });
    const than = nhun * .4;
    g.translate(0, than);
    const sx = 25, sy = -80;
    function tayTrai() { const a = o.tay === undefined ? .5 + (chay ? Math.sin(p) * .5 : Math.sin(TV.t * 2.6) * .06) : o.tay, d = -ben; chi(g, d * sx, sy, d * (sx + Math.sin(a) * 36), sy + Math.cos(a) * 36, 13, P.da, v); circ(g, d * (sx + Math.sin(a) * 36), sy + Math.cos(a) * 36, 8.5, P.da, v, 3); }
    function tayVot() {
      const a = o.vung === undefined ? .5 : o.vung, d = ben, hx = d * (sx + Math.sin(a) * 38), hy = sy + Math.cos(a) * 38;
      if (o.vot) vot(g, hx, hy, d * (a + (o.gap || .25)), P, o.lua);
      chi(g, d * sx, sy, hx, hy, 13, P.da, v); circ(g, hx, hy, 9.5, P.da, v, 3);
    }
    if (o.sau) { tayTrai(); }
    if (o.vot && o.sau) tayVot();
    // váy / thân
    g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = v;
    if (o.ai === 'bip') { box(g, -31, -96, 62, 62, 18, lin(g, 0, -96, 0, -34, [P.ao2, P.ao]), v, 4); if (!o.sau) { circ(g, 0, -64, 12, '#fff', v, 3); TV.star(g, 0, -64, 8, '#ffd02e'); } }
    else {
      g.beginPath(); g.moveTo(-20, -95); g.lineTo(20, -95); g.quadraticCurveTo(27, -70, 42, -38); g.quadraticCurveTo(0, -22, -42, -38); g.quadraticCurveTo(-27, -70, -20, -95); g.closePath();
      g.fillStyle = lin(g, 0, -95, 0, -30, [P.ao2, P.ao]); g.fill(); g.stroke();
      g.lineWidth = 5; g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(-36, -42); g.quadraticCurveTo(0, -28, 36, -42); g.stroke();
      if (o.mu === 'bep') { g.beginPath(); g.moveTo(-15, -90); g.lineTo(15, -90); g.quadraticCurveTo(24, -62, 27, -44); g.quadraticCurveTo(0, -36, -27, -44); g.quadraticCurveTo(-24, -62, -15, -90); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#e3c6da'; g.stroke(); TV.star(g, 0, -62, 9, '#ffd02e'); }
      else if (!o.sau) { circ(g, 0, -78, 3.5, '#fff'); circ(g, 0, -64, 3.5, '#fff'); }
      if (o.ai === 'tho' && o.sau) circ(g, 0, -44, 13, '#fff', v, 3);
    }
    if (!o.sau) tayTrai();
    if (!(o.vot && o.sau)) tayVot();
    g.save(); g.translate(0, nhun * .5); dau(g, o.ai || 'tun', P, o.sau, o); g.restore();
    g.restore();
  };
  // Dáng vung vợt: p từ 0 (đưa tay ra sau) qua .4 (chạm bóng) tới 1
  TV.dangVung = function (p) {
    if (p < .3) return TV.lerp(1.0, 2.5, TV.out(p / .3));
    if (p < .62) return TV.lerp(2.5, -.5, TV.smooth((p - .3) / .32));
    return TV.lerp(-.5, 1.0, TV.smooth((p - .62) / .38));
  };
})();
