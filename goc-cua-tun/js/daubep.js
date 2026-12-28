/* ĐẦU BẾP NHÍ TŨN: 4 công đoạn, mỗi công đoạn 15 giây, rồi ra chiếc cupcake */
(function () {
  'use strict';
  const TV = window.TV, W = TV.W, H = TV.H, circ = TV.circ, ell = TV.ell, box = TV.box, text = TV.text, lin = TV.lin, clamp = TV.clamp, lerp = TV.lerp;
  const GIAY = 15, CX = 780;
  let b, pha, phaT, con, diem, saoBuoc, mat, matT, nut, lacT, dem;
  const vui = (m, t) => { mat = m; matT = t || .9; };
  const bao = k => TV.noi.phanHoi(-1, k);
  const khen = (s, m, y) => TV.khen(s, CX, y || 215, { size: 58, fill: '#fff', stroke: m || '#ff4f8b', cho: 'k', d: .8 });

  // ====== 1. Thái quả ======
  const thai = {
    ten: 'Thái dâu tây và chuối', goi: ['Chặt điện thoại lên xuống', 'khi quả dâu chạm vòng tròn'], che: 'chat',
    vao() { this.t = 0; this.dao = 0; this.qua = 0; this.cat = 0; this.vaoT = 0; this.bay = []; this.d = 0; this.combo = 0; this.phachCu = -1; this.trung = {}; this.moc = TV.am.phach(); this.am = this.moc !== null; if (this.am) this.moc = Math.ceil(this.moc); this.tong = 0; this.rung = 0; },
    // Phách tính theo đồng hồ của nhạc nền để nhát chặt khớp với nhạc
    phach() { const p = this.am ? TV.am.phach() : null; return p === null ? this.t * 92 / 60 : p - this.moc; },
    chay(dt) {
      this.t += dt; this.dao = Math.max(0, this.dao - dt * 6); this.vaoT += dt; this.rung -= dt; this.bay.forEach(q => { q.t += dt / .6; }); this.bay = this.bay.filter(q => q.t < 1);
      const p = Math.floor(this.phach()); if (p !== this.phachCu) { this.phachCu = p; TV.keu('nhip', p % 2 === 0); }
    },
    nhan(e) {
      if (e.k !== 'chat' || this.dao > .25 || this.vaoT < .16) return;
      const p = this.phach(), n = Math.round(p), l = p - n, dep = Math.abs(l) < .27 && !this.trung[n];
      this.dao = 1; this.cat++; this.tong++; this.rung = .12;
      const x = CX + 150 - this.cat * 50;
      if (dep) { this.trung[n] = 1; this.combo++; this.d += 2; TV.keu('chathay'); khen(this.combo > 2 ? 'Đúng nhịp x' + this.combo + '!' : 'Đúng nhịp!', '#12a552'); vui('vui'); bao('dep'); TV.hat(x, 430, 9, { k: 'sao', v: 260, r: 6 }); }
      else { this.combo = 0; this.d += 1; TV.keu('chat'); bao('danh'); }
      TV.hat(x, 460, 7, { mau: this.qua % 2 ? ['#ffe98a', '#fff6c9'] : ['#ff4d6d', '#ff98a8'], v: 210, r: 5, goc: -1.57, xoe: 1.2 });
      if (this.cat >= 5) { this.bay.push({ t: 0, k: this.qua % 2 }); this.qua++; this.cat = 0; this.vaoT = -.12; }
    },
    diem() { return clamp(this.d / 30, 0, 1); },
    ve(g) {
      TV.drawLayer(g, TV.layer('b-thot', 660, 260, k => { box(k, 20, 60, 620, 170, 40, '#a8683a'); box(k, 20, 40, 620, 170, 40, lin(k, 0, 40, 0, 210, ['#f3c48c', '#dd9f60']), '#8a5128', 5); k.strokeStyle = 'rgba(140,80,40,.35)'; k.lineWidth = 4; [80, 118, 160].forEach((y, i) => { k.beginPath(); k.moveTo(60, y); k.bezierCurveTo(200, y - 12, 400, y + 14, 600, y - 4 + i); k.stroke(); }); circ(k, 598, 124, 15, '#8a5128'); }), CX - 330, 372);
      // bát đựng
      box(g, 1128, 486, 128, 84, 40, '#7fd3ff', '#3a84b8', 5); ell(g, 1192, 488, 66, 20, 0, '#d8f2ff', '#3a84b8', 5);
      for (let i = 0; i < Math.min(10, this.qua * 3); i++) { const k = (i % 3 + (i / 3 | 0)) % 2; ell(g, 1160 + (i % 4) * 22, 484 - (i / 4 | 0) * 13, 15, 10, i, k ? '#fff0b0' : '#ff5a76', k ? '#d9ac3a' : '#b02643', 3); }
      const k = this.qua % 2, gx = 14, v = TV.out(this.vaoT / .28), x0 = CX - 150 - (1 - v) * 260, y = 455;
      ell(g, x0 + 150, y + 62, 160, 20, 0, 'rgba(90,40,10,.22)');
      const L = TV.layer('qua' + k, 300, 160, k ? veChuoi : veDau), S = L.width / 300;
      for (let i = 0; i < 6; i++) { // cắt từ phải sang trái
        const da = 5 - i, roi = da < this.cat, dich = roi ? (this.cat - da) * gx : 0, bx = x0 + i * 50 + dich;
        g.save(); g.translate(bx + 25, y); if (roi) g.rotate(.05 * (this.cat - da)); g.drawImage(L, i * 50 * S, 0, 50 * S, 160 * S, -25, -80, 50.6, 160);
        if (roi) { const h = (k ? [40, 48, 50, 50, 46, 30] : [62, 70, 68, 58, 42, 24])[i]; ell(g, -24, 2, 9, h, 0, k ? '#fff6cf' : '#ffb3bd', k ? '#e8c14e' : '#d8304f', 4); if (k) [-9, 9].forEach(a => circ(g, -24, 2 + a, 2.4, '#a8803a')); else ell(g, -24, 2, 3.5, h * .5, 0, '#fff0f0'); }
        g.restore();
      }
      this.bay.forEach(q => { for (let i = 0; i < 5; i++) { const p = clamp(q.t * 1.3 - i * .06, 0, 1); ell(g, lerp(CX - 100 + i * 60, 1192, p), lerp(y, 480, p) - Math.sin(p * Math.PI) * 170, 26 * (1 - p * .4), 24 * (1 - p * .4), p * 6, q.k ? '#fff0b0' : '#ff5a76', q.k ? '#d9ac3a' : '#b02643', 4); } });
      // dao
      const dx = CX + 100 - this.cat * 50 + 4, dy = 330 + (this.dao > 0 ? Math.sin(clamp(this.dao, 0, 1) * Math.PI) * 128 : 0) - Math.abs(Math.sin(this.phach() * Math.PI)) * 14;
      g.save(); g.translate(dx, dy); g.rotate(.03); g.beginPath(); g.moveTo(-9, -96); g.lineTo(11, -96); g.lineTo(11, 72); g.quadraticCurveTo(-5, 62, -9, 34); g.closePath(); g.fillStyle = lin(g, -9, 0, 11, 0, ['#ffffff', '#b9cbe0']); g.fill(); g.lineWidth = 4; g.strokeStyle = '#6a7f9c'; g.lineJoin = 'round'; g.stroke(); box(g, -13, -178, 28, 88, 12, '#ff6f9f', '#a63a62', 4); circ(g, 1, -156, 4, '#fff'); circ(g, 1, -112, 4, '#fff'); g.restore();
      // thanh nhịp
      box(g, CX - 330, 640, 660, 58, 29, 'rgba(60,35,95,.85)'); const p = this.phach(), tx = CX - 230;
      const dap = Math.abs(p - Math.round(p)) < .2; circ(g, tx, 669, 37, dap ? '#22d66f' : '#fff', '#ffd02e', 7); box(g, tx - 3, 650, 6, 26, 3, dap ? '#fff' : '#b9a7d6'); box(g, tx - 5, 676, 10, 13, 4, dap ? '#fff' : '#b9a7d6');
      for (let i = Math.floor(p); i < p + 4.4; i++) { const x = tx + (i - p) * 128; if (x < tx - 40 || x > CX + 312 || this.trung[i]) continue; TV.drawLayer(g, TV.layer('daunho', 48, 52, veDauNho), x - 24, 643); }
    }
  };
  function veDau(g) {
    g.beginPath(); g.moveTo(52, 10); g.bezierCurveTo(140, -4, 262, 40, 292, 82); g.bezierCurveTo(262, 126, 140, 166, 52, 150); g.bezierCurveTo(8, 124, 8, 34, 52, 10); g.closePath(); g.fillStyle = lin(g, 0, 0, 0, 160, ['#ff7d90', '#ff3f60', '#d92448']); g.fill(); g.lineWidth = 5; g.strokeStyle = '#a31a39'; g.stroke();
    const r = TV.seed(5); for (let i = 0; i < 24; i++) { const x = 60 + (i % 8) * 27, y = 42 + (i / 8 | 0) * 38 + r() * 8 - 4 + (i % 2) * 8; if (Math.abs(y - 80) < 62 - (x - 60) * .22) ell(g, x, y, 5, 3, 0, '#ffe27a'); }
    g.fillStyle = '#4fc46a'; g.strokeStyle = '#25803c'; g.lineWidth = 4; [-1, -.45, 0, .45, 1].forEach(a => { g.beginPath(); g.moveTo(36, 80); g.quadraticCurveTo(50, 80 + a * 72, 84 - Math.abs(a) * 26, 80 + a * 66); g.quadraticCurveTo(66, 80 + a * 30, 36, 80); g.fill(); g.stroke(); }); box(g, 4, 72, 38, 16, 8, '#4fc46a', '#25803c', 4);
    ell(g, 150, 38, 52, 9, .12, 'rgba(255,255,255,.4)');
  }
  function veChuoi(g) {
    g.beginPath(); g.moveTo(8, 66); g.lineTo(34, 54); g.bezierCurveTo(80, 18, 220, 18, 268, 58); g.lineTo(292, 74); g.lineTo(290, 92); g.bezierCurveTo(250, 142, 90, 146, 34, 98); g.lineTo(8, 90); g.closePath(); g.fillStyle = lin(g, 0, 20, 0, 140, ['#fff08a', '#ffd93b', '#f0b51c']); g.fill(); g.lineWidth = 5; g.lineJoin = 'round'; g.strokeStyle = '#a87410'; g.stroke();
    g.lineWidth = 4; g.strokeStyle = 'rgba(190,130,20,.55)'; g.beginPath(); g.moveTo(36, 80); g.bezierCurveTo(100, 106, 210, 104, 280, 80); g.stroke(); box(g, 4, 62, 18, 32, 6, '#8a6a24'); box(g, 282, 70, 14, 24, 6, '#6f4f1c'); ell(g, 150, 42, 60, 8, 0, 'rgba(255,255,255,.5)');
  }
  function veDauNho(g) { g.beginPath(); g.moveTo(24, 49); g.bezierCurveTo(2, 36, 0, 12, 24, 12); g.bezierCurveTo(48, 12, 46, 36, 24, 49); g.fillStyle = '#ff4868'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#fff'; g.stroke(); [-1, 0, 1].forEach(a => ell(g, 24 + a * 9, 10, 8, 5, a * .5, '#4fc46a')); [[16, 24], [31, 24], [24, 35]].forEach(q => circ(g, q[0], q[1], 2, '#ffe27a')); }

  // ====== 2. Đánh kem ======
  const kem = {
    ten: 'Đánh kem bông mịn', goi: ['Xoay cổ tay cầm điện thoại', 'theo vòng tròn, đều tay nhé'], che: 'khuay',
    vao() { this.v = 0; this.vao1 = 0; this.a = 0; this.p = 0; this.ban = 0; this.tieng = 0; this.n = 0; this.moc = 0; },
    nhan(e) { if (e.k === 'khuay') { if (e.them) this.vao1 = Math.min(1.5, this.vao1 + e.them); else this.vao1 = e.v; this.moc = 0; } },
    chay(dt) {
      this.moc += dt; if (this.moc > .35) this.vao1 = Math.max(0, this.vao1 - dt * 2.4);
      this.v += (this.vao1 - this.v) * Math.min(1, dt * 6); this.a += this.v * dt * 6.283;
      const v = this.v, dung = v > .55 && v < 2.5; this.ban -= dt;
      this.p = Math.min(1, this.p + dt / 9 * (dung ? 1 : v >= 2.5 ? .5 : v * .8));
      this.tieng -= dt * v; if (this.tieng < 0 && v > .3) { this.tieng = .24; TV.keu('dao'); if (dung) TV.hat(CX + Math.cos(this.a) * 110, 430 + Math.sin(this.a) * 45, 2, { mau: '#ffffff', v: 90, r: 5, d: .5 }); }
      if (v >= 2.5 && this.ban < 0) { this.ban = .5; TV.keu('bep'); khen('Chậm lại chút!', '#ff8a1a'); vui('o'); TV.hat(CX, 420, 12, { mau: ['#fff', '#ffe6f1'], v: 380, r: 9, goc: -1.57, xoe: 1.2 }); bao('danh'); }
      const n = Math.floor(this.p * 4); if (n > this.n) { this.n = n; khen(['', 'Hơi sánh rồi!', 'Mịn dần rồi!', 'Bông quá!', 'Kem bông mịn!'][n]); TV.keu('sao'); vui('vui', 1.2); bao('dep'); }
    },
    diem() { return this.p; }, xong() { return this.p >= 1; },
    ve(g) {
      const y = 430, p = this.p, m = p < .5 ? '#ffedb0' : '#fff7ee', cao = p * 34;
      ell(g, CX, 640, 230, 26, 0, 'rgba(90,40,60,.2)');
      TV.drawLayer(g, TV.layer('b-to', 560, 270, k => { k.beginPath(); k.moveTo(24, 40); k.bezierCurveTo(40, 190, 140, 246, 280, 246); k.bezierCurveTo(420, 246, 520, 190, 536, 40); k.closePath(); k.fillStyle = lin(k, 0, 0, 560, 0, ['#8fd8ff', '#c9eeff', '#5fb4ea']); k.fill(); k.lineWidth = 6; k.strokeStyle = '#3a7fb0'; k.stroke(); for (let i = 0; i < 6; i++) TV.star(k, 92 + i * 76, 124 + (i % 2) * 34 + Math.sin(i) * 6, 14, '#fff'); }), CX - 280, y - 40);
      ell(g, CX, y, 258, 102, 0, '#e9f8ff', '#3a7fb0', 6); ell(g, CX, y + 8 - cao * .3, 232, 84, 0, lin(g, 0, y - 80, 0, y + 90, [m, p < .5 ? '#ffd97a' : '#ffdbe8']));
      g.save(); g.beginPath(); g.ellipse(CX, y + 8 - cao * .3, 230, 82, 0, 0, 6.2832); g.clip(); g.translate(CX, y + 8 - cao * .3); g.scale(1, .36); g.lineCap = 'round';
      for (let i = 0; i < 3; i++) { g.beginPath(); for (let j = 0; j <= 26; j++) { const q = j / 26, a = this.a + i * 2.094 - q * 4.2, r = 24 + q * 200; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.lineWidth = 20 + p * 16; g.strokeStyle = p < .5 ? 'rgba(255,248,215,.85)' : 'rgba(255,255,255,.95)'; g.stroke(); } g.restore();
      if (p > .3) for (let i = 0; i < 9; i++) { const a = i * .698 + this.a * .25, r = 160, k = (p - .3) / .7 * 34, x = CX + Math.cos(a) * r, yy = y - cao * .3 + Math.sin(a) * 54; [[0, 1, .42], [-k * .34, .72, .34], [-k * .64, .42, .26]].forEach(q => ell(g, x, yy + q[0], k * q[1], k * q[2], 0, '#fff', 'rgba(240,160,190,.7)', 3)); }
      // phới lồng
      const wx = CX + Math.cos(this.a) * 112, wy = y + Math.sin(this.a) * 40, hx = CX + Math.cos(this.a) * 62 + 40, hy = y - 250;
      ell(g, wx, wy + 8, 44, 17, 0, 'rgba(220,130,160,.28)'); g.lineCap = 'round'; const an = Math.atan2(wy - hy, wx - hx) - Math.PI / 2, l = Math.hypot(wx - hx, wy - hy);
      g.save(); g.translate(hx, hy); g.rotate(an); g.strokeStyle = '#7f93ad'; [34, 18, 0].forEach(w => { g.lineWidth = 6; g.beginPath(); g.ellipse(0, l - 62, w, 66, 0, 0, 6.2832); g.stroke(); }); g.strokeStyle = '#e8f0fa'; [34, 18].forEach(w => { g.lineWidth = 2.5; g.beginPath(); g.ellipse(0, l - 62, w, 66, 0, 0, 6.2832); g.stroke(); }); box(g, -13, -44, 26, l - 82, 13, lin(g, -13, 0, 13, 0, ['#ff9cc0', '#ff5d91']), '#a63a62', 4); circ(g, 0, -28, 5, '#fff'); g.restore();
      // đồng hồ tốc độ
      box(g, CX - 270, 646, 540, 46, 23, 'rgba(60,35,95,.85)'); const x = v => CX - 250 + clamp(v / 3.3, 0, 1) * 500; box(g, x(.55), 654, x(2.5) - x(.55), 30, 15, '#35d07f'); text(g, 'Đều tay', x(1.5), 669, 23, { fill: '#fff' }); text(g, 'Nhanh', x(2.88), 669, 20, { fill: '#ffb3a0' });
      circ(g, x(this.v), 669, 25, '#ffd02e', '#fff', 6);
    }
  };

  // ====== 3. Lật bánh ======
  const lat = {
    ten: 'Lật bánh trên chảo', goi: ['Khi mặt bánh vàng ươm', 'hất nhẹ điện thoại lên trên'], che: 'hat',
    vao() { this.nong = 0; this.mat = 0; this.duoi = 0; this.bay = -1; this.d = 0; this.dia = []; this.xeo = 0; this.nay = 0; this.moiT = .4; this.keu = false; this.ra = null; },
    nhan(e) {
      if (e.k !== 'hat' || this.bay >= 0 || this.moiT > 0 || this.ra) return;
      if (this.nong < .5) { if (this.nay <= 0) { this.nay = .35; khen('Chưa chín, chờ chút!', '#6b5bd6'); vui('o'); TV.keu('bep'); } return; }
      this.lat(this.nong < .62 ? .7 : this.nong <= 1.04 ? 1 : .45);
    },
    lat(q) {
      this.d += q; this.bay = 0; this.mau1 = this.nong; TV.keu('tung');
      if (q === 1) { khen(TV.pick(['Vàng ươm!', 'Lật đẹp quá!', 'Chín đều!'])); vui('vui', 1.1); bao('dep'); TV.hat(CX, 380, 14, { k: 'sao', v: 330, r: 8, goc: -1.57, xoe: 1 }); }
      else if (q === .7) { khen('Hơi sớm một tẹo!', '#ff9a1f'); bao('danh'); }
      else { khen('Hơi cháy rồi!', '#8a5a3a'); vui('o'); TV.keu('chay'); bao('hut'); }
    },
    chay(dt) {
      this.nay -= dt; this.moiT -= dt; this.xeo -= dt; if (this.xeo < 0 && this.bay < 0) { this.xeo = .18; TV.keu('xeo'); }
      if (this.ra) { this.ra.t += dt / .5; if (this.ra.t >= 1) { this.dia.push(this.ra.m); this.ra = null; this.nong = 0; this.mat = 0; this.duoi = 0; this.moiT = .25; TV.keu('ok'); } return; }
      if (this.bay >= 0) { this.bay += dt / .75; if (this.bay >= 1) { this.bay = -1; TV.keu('bep'); if (this.mat === 1) { this.ra = { t: 0, m: (this.mau1 + this.duoi) / 2 }; } else { this.duoi = this.mau1; this.mat = 1; this.nong = 0; } } return; }
      if (this.moiT > 0) return;
      const c = this.nong; this.nong += dt / 3.1; if (c < .62 && this.nong >= .62) { TV.keu('bat'); bao('nhac'); }
      if (Math.random() < dt * 5) TV.hat(CX + TV.rnd(-90, 90), 430, 1, { k: 'khoi', mau: this.nong > 1.04 ? '#5a4a4a' : '#ffffff', v: 60, g: -90, r: 15, d: 1, goc: -1.57 });
      if (this.nong > 1.4) this.lat(.3);
    },
    diem() { return clamp(this.d / 4, 0, 1); },
    ve(g) {
      TV.drawLayer(g, TV.layer('b-bep', 720, 200, k => { box(k, 40, 60, 640, 130, 28, lin(k, 0, 60, 0, 190, ['#ffffff', '#d9d3ea']), '#8a7fa8', 5); ell(k, 360, 74, 220, 36, 0, '#51465f', '#332b40', 5); [130, 590].forEach(x => { circ(k, x, 144, 22, '#ff6f9f', '#a63a62', 4); box(k, x - 3, 126, 6, 18, 3, '#fff'); }); }), CX - 360, 476);
      for (let i = 0; i < 13; i++) { const a = i / 12 * Math.PI, h = 20 + Math.sin(TV.t * 11 + i * 2) * 8, x = CX - Math.cos(a) * 190, y = 552 + Math.sin(a) * 18; g.beginPath(); g.moveTo(x - 11, y); g.quadraticCurveTo(x - 5, y - h, x, y - h * 1.6); g.quadraticCurveTo(x + 6, y - h, x + 11, y); g.closePath(); g.fillStyle = i % 2 ? '#ffb52e' : '#ff7a2a'; g.fill(); }
      const u = this.bay, hat = u >= 0 && u < .25 ? Math.sin(u / .25 * Math.PI) * 26 : 0, py = 480 - hat;
      TV.drawLayer(g, TV.layer('b-chao', 700, 230, k => { box(k, 520, 62, 176, 36, 18, lin(k, 0, 62, 0, 98, ['#ff9cc0', '#e84f86']), '#7a2b4c', 5); k.beginPath(); k.moveTo(26, 90); k.quadraticCurveTo(60, 196, 285, 200); k.quadraticCurveTo(510, 196, 544, 90); k.closePath(); k.fillStyle = '#4a4260'; k.fill(); k.lineWidth = 5; k.strokeStyle = '#2c2540'; k.stroke(); ell(k, 285, 90, 260, 78, 0, '#6d6488', '#2c2540', 6); ell(k, 285, 98, 226, 62, 0, lin(k, 0, 40, 0, 160, ['#3b3350', '#5a5074'])); }), CX - 285, py - 90);
      if (this.ra) { const p = TV.smooth(this.ra.t); banh(g, lerp(CX, 420, p), lerp(py - 12, 560, p) - Math.sin(p * 3.14) * 120, 1 - p * .55, this.ra.m, 1, true); }
      else if (u >= 0) { const c = Math.cos(u * Math.PI * 3), y = py - 14 - Math.sin(u * Math.PI) * 280; banh(g, CX, y, 1, c > 0 ? (this.mat ? this.duoi : 0) : this.mau1, Math.abs(c) * .95 + .05, false); }
      else if (this.moiT <= .15) { const nh = this.nay > 0 ? Math.sin(this.nay / .35 * 3.14) * 22 : 0, tl = this.mat === 0 && this.nong < .1 ? TV.back(this.nong * 10) : 1; banh(g, CX, py - 12 - nh, tl, this.mat ? this.duoi : this.nong * .32, 1, true, this.nong); }
      // đĩa bánh xong
      ell(g, 420, 596, 104, 26, 0, '#fff', '#c9b3cf', 5); ell(g, 420, 592, 74, 16, 0, '#f3eafa'); this.dia.forEach((m, i) => banh(g, 420, 582 - i * 26, .44, m, 1, i === this.dia.length - 1));
      // nhiệt kế độ chín
      const x = 1142, y0 = 560, h = 360, f = v => y0 - clamp(v / 1.4, 0, 1) * h; box(g, x - 28, y0 - h - 26, 56, h + 52, 28, 'rgba(60,35,95,.88)'); box(g, x - 15, y0 - h, 30, h, 8, '#7a4a33'); box(g, x - 15, f(.62), 30, y0 - f(.62), 0, '#ffe9b8'); const vang = this.nong >= .62 && this.nong <= 1.04 && u < 0 && !this.ra;
      box(g, x - 22, f(1.04), 44, f(.62) - f(1.04), 10, vang && Math.sin(TV.t * 20) > 0 ? '#ffe14d' : '#ffb41f', '#fff', 5); TV.star(g, x, f(.83), 15, '#fff'); text(g, 'Sống', x + 36, f(.2), 24, { align: 'left', fill: '#fff', stroke: '#8a5a7a' }); text(g, 'Vàng', x + 36, f(.83), 28, { align: 'left', fill: '#ffe14d', stroke: '#b56a00' }); text(g, 'Cháy', x + 36, f(1.25), 24, { align: 'left', fill: '#fff', stroke: '#7a4a33' });
      const y = f(u >= 0 || this.ra ? 0 : this.nong); g.beginPath(); g.moveTo(x - 24, y); g.lineTo(x - 54, y - 18); g.lineTo(x - 54, y + 18); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#ff4f8b'; g.lineJoin = 'round'; g.stroke();
      if (vang) text(g, 'HẤT LÊN!', CX, 286 + Math.sin(TV.t * 22) * 4, 70, { fill: '#fff', stroke: '#f08a00' });
    }
  };
  function mauBanh(v) { const a = [[0, 255, 240, 200], [.32, 250, 220, 150], [.62, 240, 180, 90], [.95, 214, 138, 58], [1.15, 130, 76, 44], [1.5, 84, 52, 40]]; let i = 0; while (i < a.length - 2 && v > a[i + 1][0]) i++; const p = a[i], q = a[i + 1], t = clamp((v - p[0]) / (q[0] - p[0]), 0, 1), f = n => Math.round(lerp(p[n], q[n], t)); return 'rgb(' + f(1) + ',' + f(2) + ',' + f(3) + ')'; }
  function banh(g, x, y, s, v, dep, mat, canh) {
    g.save(); g.translate(x, y); g.scale(s, s); const ry = 44 * dep; ell(g, 0, 22 * (1 - dep * .3), 152, ry + 4, 0, mauBanh(canh === undefined ? v * .9 : canh), '#8a5128', 5); box(g, -151, 0, 302, 20, 4, mauBanh(canh === undefined ? v * .9 : canh)); ell(g, 0, 0, 152, ry, 0, mauBanh(v), '#8a5128', 4); ell(g, 0, 0, 128, ry * .82, 0, 'rgba(255,255,255,.2)');
    if (mat && dep > .8) { [-1, 1].forEach(d => { ell(g, d * 38, -4, 9, 9, 0, '#4a2430'); circ(g, d * 38 - 3, -7, 3.4, '#fff'); ell(g, d * 66, 9, 13, 6, 0, 'rgba(255,100,130,.45)'); }); g.beginPath(); g.arc(0, 4, 10, .2, 2.94); g.lineWidth = 4; g.lineCap = 'round'; g.strokeStyle = '#4a2430'; g.stroke(); } g.restore();
  }

  // ====== 4. Rắc cốm ======
  // Cupcake có gốc ở giữa đáy, rộng khoảng 300, cao khoảng 330
  const TANG = [[0, -168, 158, 58], [0, -222, 122, 50], [0, -270, 82, 42], [0, -308, 42, 32]];
  const HATCOM = (() => { const r = TV.seed(11), a = []; while (a.length < 120) { const t = TANG[r() * r() * 4 | 0], q = r() * 6.283, k = Math.sqrt(r()) * .86; a.push({ x: t[0] + Math.cos(q) * t[2] * k, y: t[1] + Math.sin(q) * t[3] * k, r: r() * 3.14, m: r() * 6 | 0, s: r() < .16 }); } return a; })();
  function com(g, h, x, y, r) { if (h.s) { TV.star(g, x, y, 9, '#ffd92e', '#fff', 3, r); return; } g.save(); g.translate(x, y); g.rotate(r); box(g, -8, -3.4, 16, 6.8, 3.4, TV.MAU[h.m]); g.restore(); }
  function cupcake(g, x, y, s, n, du) {
    g.save(); g.translate(x, y); g.scale(s, s); ell(g, 0, 2, 150, 18, 0, 'rgba(80,30,60,.22)');
    TV.drawLayer(g, TV.layer('cup', 380, 380, k => {
      k.translate(190, 370); const vo = () => { k.beginPath(); k.moveTo(-142, -150); k.lineTo(-104, -6); k.quadraticCurveTo(0, 12, 104, -6); k.lineTo(142, -150); k.closePath(); }; vo(); k.fillStyle = '#ff8fb8'; k.fill(); k.save(); k.clip(); for (let i = -6; i <= 6; i += 2) { k.beginPath(); k.moveTo(i * 22 - 11, -152); k.lineTo(i * 22 + 11, -152); k.lineTo(i * 16 + 8, 10); k.lineTo(i * 16 - 8, 10); k.closePath(); k.fillStyle = '#ffd0e1'; k.fill(); } k.restore(); vo(); k.lineWidth = 6; k.strokeStyle = '#b3436f'; k.lineJoin = 'round'; k.stroke();
      ell(k, 0, -146, 150, 34, 0, '#e8a45a', '#9a5a26', 5);
      TANG.forEach(t => { ell(k, t[0], t[1], t[2], t[3], 0, lin(k, 0, t[1] - t[3], 0, t[1] + t[3], ['#ffffff', '#ffe3ee', '#ffc3d8']), '#e58fb0', 4); k.beginPath(); k.ellipse(t[0] - t[2] * .25, t[1] - t[3] * .3, t[2] * .5, t[3] * .3, -.15, 0, 6.2832); k.fillStyle = 'rgba(255,255,255,.75)'; k.fill(); });
      [-1, 1].forEach(d => { ell(k, d * 42, -76, 10, 13, 0, '#5a2440'); circ(k, d * 42 - 3, -81, 4, '#fff'); ell(k, d * 70, -58, 13, 8, 0, 'rgba(255,70,120,.45)'); }); k.beginPath(); k.arc(0, -66, 13, .2, 2.94); k.lineWidth = 5; k.lineCap = 'round'; k.strokeStyle = '#5a2440'; k.stroke();
    }), -190, -370);
    for (let i = 0; i < n; i++) com(g, HATCOM[i], HATCOM[i].x, HATCOM[i].y, HATCOM[i].r);
    if (du) { // dâu, chuối và nến
      [[-98, -206, 0], [98, -206, 0], [-64, -262, 1], [66, -262, 1]].forEach(q => q[2] ? (ell(g, q[0], q[1], 22, 20, 0, '#fff3bd', '#dcae36', 4), circ(g, q[0] - 4, q[1], 2, '#a8803a'), circ(g, q[0] + 4, q[1], 2, '#a8803a')) : TV.drawLayer(g, TV.layer('daunho', 48, 52, veDauNho), q[0] - 27, q[1] - 32, 1.15));
      box(g, -9, -402, 18, 74, 6, '#fff', '#5aa9e6', 3); [0, 1, 2].forEach(i => box(g, -8, -392 + i * 22, 16, 8, 2, '#5ab8ff')); const f = Math.sin(TV.t * 13) * 2.5; circ(g, 0, -424, 30, 'rgba(255,220,90,.35)'); ell(g, f, -424, 10, 19, f * .04, '#ff9a1f'); ell(g, f, -420, 5.5, 11, 0, '#fff3a0');
    }
    g.restore();
  }
  TV.cupcake = cupcake;
  const rac = {
    ten: 'Rắc cốm cầu vồng', goi: ['Lắc nhẹ điện thoại', 'qua lại để rắc cốm'], che: 'lac',
    vao() { this.v = 0; this.vao1 = 0; this.n = 0; this.roi = []; this.gom = 0; this.lx = 0; this.moc = 0; this.k = 0; this.tieng = 0; },
    nhan(e) { if (e.k === 'lac') { this.vao1 = e.them ? Math.min(1.2, this.vao1 + e.them) : e.v; this.moc = 0; } },
    chay(dt) {
      this.moc += dt; if (this.moc > .3) this.vao1 = Math.max(0, this.vao1 - dt * 2.4); this.v += (this.vao1 - this.v) * Math.min(1, dt * 8);
      this.lx += dt * (1 + this.v * 2.4); this.tieng -= dt; const can = this.n + this.roi.length;
      if (this.v > .12) this.gom += dt * Math.min(1.15, .35 + this.v) * 13.5;
      while (this.gom >= 1) { this.gom -= 1; if (can + 1 > 120) break; const h = HATCOM[this.n + this.roi.length]; if (!h) break; this.roi.push({ h: h, t: 0, x: this.hu() - CX + TV.rnd(-20, 20) }); if (this.tieng < 0) { this.tieng = .07; TV.keu('com'); } }
      for (let i = this.roi.length - 1; i >= 0; i--) this.roi[i].t += dt / .55;
      while (this.roi.length && this.roi[0].t >= 1) { this.roi.shift(); this.n++; }
      const k = Math.floor(this.n / 30); if (k > this.k) { this.k = k; khen(['', 'Lấp lánh quá!', 'Đẹp ghê!', 'Thêm chút nữa!', 'Rực rỡ cầu vồng!'][k], null, 130); TV.keu('sao'); vui('vui', 1.2); bao('dep'); }
    },
    hu() { return CX + Math.sin(this.lx * 1.5) * 95; },
    diem() { return clamp(this.n / 105, 0, 1); }, xong() { return this.n >= 120; },
    ve(g) {
      ell(g, CX, 656, 210, 30, 0, '#fff', '#c9b3cf', 5); cupcake(g, CX, 646, 1.12, this.n);
      this.roi.forEach(r => { const p = r.t, x = CX + lerp(r.x, r.h.x * 1.12, p), y = lerp(196, 646 + r.h.y * 1.12, p * p); com(g, r.h, x, y, r.h.r + p * 5); });
      const x = this.hu(), l = Math.sin(TV.t * 34) * this.v * .22; g.save(); g.translate(x + Math.sin(TV.t * 34) * this.v * 11, 128); g.rotate(Math.PI + l); // lọ cốm chúc xuống
      box(g, -42, -28, 84, 104, 22, 'rgba(235,250,255,.92)', '#6aa7cf', 5); for (let i = 0; i < 26; i++) box(g, -32 + (i * 23) % 60, -12 + (i * 37) % 70 * (1 - this.n / 190), 11, 6, 3, TV.MAU[i % 6]); box(g, -46, -54, 92, 32, 12, '#ff6f9f', '#a63a62', 5); [-24, -8, 8, 24].forEach(d => circ(g, d, -47, 4, '#7a2347')); g.restore();
    }
  };

  const BUOC = [thai, kem, lat, rac];
  function mo(i) { b = i; pha = 'the'; phaT = 0; con = GIAY; dem = 0; vui('thuong', 0); }

  TV.canh.daubep = {
    vao() { diem = []; saoBuoc = []; nut = 0; lacT = 0; TV.am.choi('bep', true); mo(0); },
    che() { return pha === 'het' ? { m: 'menu', chu: 'Chọn trên tivi' } : { m: BUOC[b].che, cho: pha !== 'choi' ? 1 : 0, ten: BUOC[b].ten }; },
    dangChoi: () => pha !== 'het',
    vung: (x, y) => pha === 'het' && y > 590 && y < 690 ? { k: 'ok', nut: x < 650 ? 0 : 1 } : { k: 'ok' },
    nhan(e) {
      if (pha === 'het') { if (phaT < 2) return; if (e.k === 'trai' || e.k === 'phai') { nut = 1 - nut; TV.keu('chon'); } if (e.k === 'ok') { if (e.nut !== undefined) nut = e.nut; TV.keu('ok'); TV.di(nut ? 'sanh' : 'daubep'); } return; }
      if (pha === 'the') { if (e.k === 'ok' && phaT > .6) phaT = Math.max(phaT, 4.2); return; }
      if (pha !== 'choi') return;
      const c = BUOC[b].che; // remote, bàn phím, tay cầm: nút nào cũng dùng được
      if (e.k === 'ok' || e.k === 'len' || e.k === 'xuong' || e.k === 'trai' || e.k === 'phai') e = c === 'khuay' ? { k: 'khuay', them: .42 } : c === 'lac' ? { k: 'lac', them: .4 } : { k: c };
      BUOC[b].nhan(e);
    },
    chay(dt) {
      phaT += dt; matT -= dt; if (matT <= 0) mat = 'thuong';
      if (pha === 'the') { const n = Math.floor((phaT - 4.2) / .8); if (phaT > 4.2 && n + 1 > dem && dem < 3) { dem++; TV.keu('dem'); } if (phaT > 6.6) { pha = 'choi'; phaT = 0; TV.am.choi('bep', true); BUOC[b].vao(); TV.keu('bat'); khen('Bắt đầu!', null, 300); bao('nhac'); } }
      else if (pha === 'choi') {
        const c = Math.ceil(con); con -= dt; if (con < 3 && Math.ceil(con) !== c && con > 0) TV.keu('dem');
        BUOC[b].chay(dt);
        if (con <= 0 || (BUOC[b].xong && BUOC[b].xong())) { con = Math.max(0, con); const d = BUOC[b].diem(); diem[b] = d; saoBuoc[b] = d >= .72 ? 3 : d >= .38 ? 2 : 1; pha = 'xong'; phaT = 0; TV.keu('diem'); vui('vui', 9); bao('diem'); TV.hat(CX, 330, 26, { k: 'sao', v: 420, r: 9 }); }
      } else if (pha === 'xong') { if (phaT > 2.7) { if (b < 3) mo(b + 1); else { pha = 'het'; phaT = 0; nut = 0; TV.am.choi('sinhnhat', true); TV.keu('vao'); const t = saoBuoc.reduce((a, q) => a + q, 0); this.sao = t >= 10 ? 3 : t >= 7 ? 2 : 1; bao('thang'); } } }
      else { lacT -= dt; if (lacT < 0) { lacT = TV.rnd(.55, 1.1); if (phaT < 28) TV.phaohoa(); } if (phaT < 7 && Math.random() < dt * 9) TV.giay(4); }
    },
    ve(g) {
      TV.drawLayer(g, TV.layer('bepnen', W, H, veNen), 0, 0);
      if (pha === 'het') return veHet(g);
      TV.nguoi(g, 178, 655, 2.05, { ai: 'tun', mu: 'bep', mat: mat, nhin: .8, vung: mat === 'vui' ? 2.4 : 1.1 + Math.sin(TV.t * 5) * .15, tay: mat === 'vui' ? 2.4 : undefined, nhay: mat === 'vui' ? Math.abs(Math.sin(TV.t * 7)) * 9 : 0 });
      TV.drawLayer(g, TV.layer('bepban', W, 200, veBan), 0, 520);
      if (pha !== 'the') BUOC[b].ve(g);
      veHud(g);
    },
    veTren(g) {
      if (pha === 'the') veThe(g);
      if (pha === 'xong') { const k = TV.back(phaT / .35); g.save(); g.translate(CX, 340); g.scale(k, k); box(g, -240, -120, 480, 240, 46, '#fffaf0', '#ffd02e', 9); text(g, saoBuoc[b] === 3 ? 'Xuất sắc!' : saoBuoc[b] === 2 ? 'Giỏi lắm!' : 'Xong rồi!', 0, -72, 56, { fill: '#ff4f8b' }); TV.baSao(g, 0, 32, 48, saoBuoc[b], phaT - .3); g.restore(); }
      if (pha === 'het') { const y = 74; text(g, 'Cupcake hoàn thành!', W / 2, y, 82 * TV.back(phaT / .5), { fill: '#fff', stroke: '#ff4f8b' }); TV.baSao(g, 1050, 240, 54, this.sao, phaT - .8); text(g, this.sao === 3 ? 'Bếp trưởng nhí 3 sao' : this.sao === 2 ? 'Đầu bếp nhí 2 sao' : 'Đầu bếp nhí 1 sao', 1050, 335, 33, { fill: '#fff', stroke: '#8a4fd0' }); if (phaT > 2) { TV.btn(g, W / 2 - 310, 612, 290, 74, 'Làm bánh nữa', nut === 0); TV.btn(g, W / 2 + 20, 612, 290, 74, 'Về góc chơi', nut === 1); } }
    }
  };
  function veHet(g) {
    g.save(); g.translate(640, 380); g.rotate(TV.t * .15); for (let i = 0; i < 14; i++) { g.rotate(Math.PI / 7); g.beginPath(); g.moveTo(0, 0); g.lineTo(-95, -900); g.lineTo(95, -900); g.closePath(); g.fillStyle = 'rgba(255,240,150,.32)'; g.fill(); } g.restore();
    TV.nguoi(g, 215, 640, 2.0, { ai: 'tun', mu: 'bep', mat: 'vui', vung: 2.5, tay: 2.5, nhay: Math.abs(Math.sin(TV.t * 4.6)) * 26 }); TV.nguoi(g, 1050, 646, 1.15, { ai: 'tho', mat: 'vui', vung: 2.4, tay: 2.4, nhay: Math.abs(Math.sin(TV.t * 4.6 + 1)) * 30 });
    ell(g, 640, 596, 200, 28, 0, '#fff', '#c9b3cf', 5); const k = TV.back(phaT / .6); cupcake(g, 640, 588, 1.02 * k * (1 + Math.sin(TV.t * 4) * .012), Math.max(30, BUOC[3].n), true);
  }
  function veHud(g) {
    BUOC.forEach((q, i) => { const x = CX - 135 + i * 90, xong = i < b || (i === b && pha === 'xong'), nay = i === b; if (i < 3) box(g, x, 41, 90, 10, 5, xong ? '#35d07f' : 'rgba(110,60,100,.25)'); });
    BUOC.forEach((q, i) => { const x = CX - 135 + i * 90, xong = i < b || (i === b && pha === 'xong'), nay = i === b; circ(g, x, 46, nay ? 33 : 27, xong ? '#35d07f' : nay ? '#ffd02e' : '#fff', '#fff', 6); if (xong) text(g, '✓', x, 46, 30, { fill: '#fff' }); else text(g, String(i + 1), x, 46, nay ? 40 : 30, { fill: nay ? '#5b3200' : '#b79fc4' }); });
    const f = clamp(con / GIAY, 0, 1), x = 1212, y = 66, het = con < 4 && pha === 'choi'; circ(g, x, y, 48, '#fff', het ? '#ff3b5c' : '#8a5fd0', 6); g.beginPath(); g.moveTo(x, y); g.arc(x, y, 42, -Math.PI / 2, -Math.PI / 2 + f * 6.2832); g.closePath(); g.fillStyle = het ? '#ffb0bf' : '#d9c8ff'; g.fill(); text(g, String(Math.ceil(con)), x, y, 48, { fill: het ? '#e0214a' : '#5b3a78' });
    if (pha !== 'the') { const d = BUOC[b].diem(); box(g, 26, 26, 300, 48, 24, 'rgba(60,35,95,.85)'); if (d > .02) box(g, 32, 32, Math.max(36, 288 * d), 36, 18, d >= .72 ? '#ffd02e' : '#ff8fb8'); [.38, .72].forEach((m, i) => TV.star(g, 32 + 288 * m, 50, 17, d >= m ? '#fff36b' : '#8f7aad', '#4a2c6e', 5)); }
  }
  function veThe(g) {
    if (phaT > 4.2) { const n = 3 - Math.floor((phaT - 4.2) / .8), k = ((phaT - 4.2) % .8) / .8; g.save(); g.translate(CX, 360); const s = 1.5 - TV.out(k * 2) * .5; g.scale(s, s); text(g, String(clamp(n, 1, 3)), 0, 0, 200, { fill: '#ffe14d', stroke: '#ff4f8b' }); g.restore(); return; }
    const k = TV.back(phaT / .4), q = BUOC[b]; g.save(); g.translate(CX, 366); g.scale(k, k); box(g, -410, -200, 820, 400, 48, '#fffaf0', '#ff8fb8', 9); box(g, -130, -232, 260, 62, 31, '#ff4f8b'); text(g, 'Bước ' + (b + 1) + ' / 4', 0, -201, 38, { fill: '#fff' });
    TV.mauDt(g, -258, 20, 1.28, q.che); text(g, q.ten, 130, -78, 50, { fill: '#ff4f8b', max: 500 }); text(g, q.goi[0], 130, 8, 38, { max: 500 }); text(g, q.goi[1], 130, 62, 38, { max: 500 }); g.restore();
  }
  function veNen(g) {
    g.fillStyle = lin(g, 0, 0, 0, 560, ['#c9f3e6', '#fdf3d8']); g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(255,255,255,.45)'; for (let y = 0; y < 9; y++) for (let x = 0; x < 17; x++) if ((x + y) % 2) box(g, x * 80 - 40, y * 66, 74, 60, 8, 'rgba(255,255,255,.4)');
    box(g, 372, 128, 250, 196, 22, '#fff', '#e3a6bd', 6); g.save(); TV.rr(g, 386, 142, 222, 168, 12); g.clip(); g.fillStyle = lin(g, 0, 140, 0, 310, ['#8fd8ff', '#e3f8ff']); g.fillRect(386, 142, 222, 168); circ(g, 560, 180, 24, '#ffe14d'); ell(g, 430, 322, 100, 54, 0, '#8fdc85'); ell(g, 560, 330, 110, 56, 0, '#6fcb73'); g.restore(); g.fillStyle = '#fff'; g.fillRect(492, 142, 10, 168); for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(388 + i * 36.5, 134, 18.5, 0, Math.PI); g.fillStyle = i % 2 ? '#fff' : '#ff8fb8'; g.fill(); }
    box(g, 900, 232, 320, 18, 9, '#d79a5c', '#a06a35', 4); [['#ffb3cb', 930], ['#b9e4ff', 1000], ['#ffe08a', 1070], ['#c9f0b0', 1140]].forEach(q => { box(g, q[1], 168, 50, 64, 13, q[0], 'rgba(120,70,110,.5)', 4); box(g, q[1] + 4, 154, 42, 18, 7, '#ff6f9f', 'rgba(120,40,80,.6)', 3); TV.star(g, q[1] + 25, 204, 11, '#fff'); });
    [[60, 150, '#ff8fb8'], [118, 170, '#ffd02e'], [1252, 330, '#7cc7ff']].forEach(q => { box(g, q[0] - 4, 118, 8, q[1] - 110, 4, '#b98d6a'); circ(g, q[0], q[1] + 22, 24, q[2], 'rgba(110,60,90,.5)', 4); });
  }
  function veBan(g) { box(g, -20, 60, W + 40, 200, 0, lin(g, 0, 60, 0, 200, ['#ff9fc0', '#e96f9b'])); for (let i = 0; i < 9; i++) box(g, i * 150 - 20, 88, 130, 130, 16, 'rgba(255,255,255,.16)'); box(g, -20, 34, W + 40, 42, 12, '#fff4e4', '#e0b48f', 4); }
})();
