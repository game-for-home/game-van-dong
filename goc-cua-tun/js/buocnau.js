/* Các bước nấu ăn. Mỗi bước: vao, nhan(e), chay(dt), ve(g), diem() 0..1, xong() nếu có thể xong sớm.
   che là động tác điện thoại phải nhận: chat, khuay, hat, lac, tha (nghiêng rồi chặt nhẹ để thả), go (gõ nhẹ). */
(function () {
  'use strict';
  const TV = window.TV, W = TV.W, circ = TV.circ, ell = TV.ell, box = TV.box, text = TV.text, lin = TV.lin, clamp = TV.clamp, lerp = TV.lerp;
  const CX = 730, B = TV.bep = { CX: CX, buoc: {}, vui() {} };
  const vui = (m, t) => B.vui(m, t), bao = k => TV.noi.phanHoi(-1, k);
  const khen = B.khen = (s, m, y) => TV.khen(s, CX, y || 205, { size: 58, fill: '#fff', stroke: m || '#ff4f8b', cho: 'k', d: .8 });
  const CAU = ['#ff5a6e', '#ff9d3c', '#ffd93b', '#45cf7a', '#46aef7', '#a873f5'];

  // Đồng hồ tốc độ cho các bước xoay
  function dongHo(g, v) {
    box(g, CX - 270, 650, 540, 46, 23, 'rgba(60,35,95,.85)'); const x = q => CX - 250 + clamp(q / 3.3, 0, 1) * 500; box(g, x(.55), 658, x(2.5) - x(.55), 30, 15, '#35d07f'); text(g, 'Đều tay', x(1.5), 673, 23, { fill: '#fff' }); text(g, 'Nhanh', x(2.88), 673, 20, { fill: '#ffb3a0' });
    circ(g, x(v), 673, 25, '#ffd02e', '#fff', 6);
  }
  // Nhịp theo nhạc nền, dùng cho thái và nhào
  const Nhip = {
    dat() { this.t = 0; this.moc = TV.am.phach(); this.am = this.moc !== null; if (this.am) this.moc = Math.ceil(this.moc); this.cu = -1; this.trung = {}; this.combo = 0; },
    p() { const p = this.am ? TV.am.phach() : null; return p === null ? this.t * 92 / 60 : p - this.moc; },
    chay(dt) { this.t += dt; const p = Math.floor(this.p()); if (p !== this.cu) { this.cu = p; TV.keu('nhip', p % 2 === 0); } },
    cham() { const p = this.p(), n = Math.round(p), dep = Math.abs(p - n) < .27 && !this.trung[n]; if (dep) { this.trung[n] = 1; this.combo++; khen(this.combo > 2 ? 'Đúng nhịp x' + this.combo + '!' : 'Đúng nhịp!', '#12a552'); vui('vui'); bao('dep'); } else { this.combo = 0; bao('danh'); } return dep; },
    ve(g, hinh) {
      box(g, CX - 330, 644, 660, 58, 29, 'rgba(60,35,95,.85)'); const p = this.p(), tx = CX - 230, dap = Math.abs(p - Math.round(p)) < .2;
      circ(g, tx, 673, 37, dap ? '#22d66f' : '#fff', '#ffd02e', 7); box(g, tx - 3, 654, 6, 26, 3, dap ? '#fff' : '#b9a7d6'); box(g, tx - 5, 680, 10, 13, 4, dap ? '#fff' : '#b9a7d6');
      for (let i = Math.floor(p); i < p + 4.4; i++) { const x = tx + (i - p) * 128; if (x < tx - 40 || x > CX + 312 || this.trung[i]) continue; hinh(x, 673); }
    }
  };

  // ====== Thái ======
  const thai = {
    ten: 'Thái thật đều', goi: ['Chặt điện thoại lên xuống', 'khi hình chạm vòng tròn'], lenh: 'Chặt theo nhịp', che: 'chat',
    vao(o) { this.loai = o.qua; this.dao = 0; this.qua = 0; this.cat = 0; this.vaoT = 0; this.bay = []; this.d = 0; Nhip.dat(); },
    chay(dt) { this.dao = Math.max(0, this.dao - dt * 6); this.vaoT += dt; this.bay.forEach(q => { q.t += dt / .6; }); this.bay = this.bay.filter(q => q.t < 1); Nhip.chay(dt); },
    nhan(e) {
      if (e.k !== 'chat' || this.dao > .25 || this.vaoT < .16) return;
      const dep = Nhip.cham(); this.dao = 1; this.cat++;
      const x = CX + 150 - this.cat * 50;
      const L = QUA[this.loai[this.qua % 2]]; this.d += dep ? 2 : 1; TV.keu(dep ? 'chathay' : 'chat'); if (dep) TV.hat(x, 430, 9, { k: 'sao', v: 260, r: 6 });
      TV.hat(x, 460, 7, { mau: [L.m, L.ruot], v: 210, r: 5, goc: -1.57, xoe: 1.2 });
      if (this.cat >= 5) { this.bay.push({ t: 0, k: L }); this.qua++; this.cat = 0; this.vaoT = -.12; }
    },
    diem() { return clamp(this.d / 30, 0, 1); },
    ve(g) {
      TV.drawLayer(g, TV.layer('b-thot', 660, 260, veThot), CX - 330, 372);
      // bát đựng
      box(g, 1128, 486, 128, 84, 40, '#7fd3ff', '#3a84b8', 5); ell(g, 1192, 488, 66, 20, 0, '#d8f2ff', '#3a84b8', 5);
      for (let i = 0; i < Math.min(10, this.qua * 3); i++) { const q = QUA[this.loai[(i % 3 + (i / 3 | 0)) % 2]]; ell(g, 1160 + (i % 4) * 22, 484 - (i / 4 | 0) * 13, 15, 10, i, q.ruot, q.vien, 3); }
      const ten = this.loai[this.qua % 2], Q = QUA[ten], gx = 14, v = TV.out(this.vaoT / .28), x0 = CX - 150 - (1 - v) * 260, y = 455;
      ell(g, x0 + 150, y + 62, 160, 20, 0, 'rgba(90,40,10,.22)');
      const L = TV.layer('qua' + ten, 300, 160, Q.ve), S = L.width / 300;
      for (let i = 0; i < 6; i++) { // cắt từ phải sang trái
        const da = 5 - i, roi = da < this.cat, dich = roi ? (this.cat - da) * gx : 0, bx = x0 + i * 50 + dich;
        g.save(); g.translate(bx + 25, y); if (roi) g.rotate(.05 * (this.cat - da)); g.drawImage(L, i * 50 * S, 0, 50 * S, 160 * S, -25, -80, 50.6, 160);
        if (roi) { const h = Q.cao[i]; ell(g, -24, 2, 9, h, 0, Q.ruot, Q.vien, 4); [-.45, 0, .45].forEach(a => ell(g, -24, 2 + a * h, 2.4, 5, 0, Q.hat)); }
        g.restore();
      }
      this.bay.forEach(q => { for (let i = 0; i < 5; i++) { const p = clamp(q.t * 1.3 - i * .06, 0, 1); ell(g, lerp(CX - 100 + i * 60, 1192, p), lerp(y, 480, p) - Math.sin(p * Math.PI) * 170, 26 * (1 - p * .4), 24 * (1 - p * .4), p * 6, q.k.ruot, q.k.vien, 4); } });
      // dao
      const dx = CX + 100 - this.cat * 50 + 4, dy = 330 + (this.dao > 0 ? Math.sin(clamp(this.dao, 0, 1) * Math.PI) * 128 : 0) - Math.abs(Math.sin(Nhip.p() * Math.PI)) * 14;
      g.save(); g.translate(dx, dy); g.rotate(.03); g.beginPath(); g.moveTo(-9, -96); g.lineTo(11, -96); g.lineTo(11, 72); g.quadraticCurveTo(-5, 62, -9, 34); g.closePath(); g.fillStyle = lin(g, -9, 0, 11, 0, ['#ffffff', '#b9cbe0']); g.fill(); g.lineWidth = 4; g.strokeStyle = '#6a7f9c'; g.lineJoin = 'round'; g.stroke(); box(g, -13, -178, 28, 88, 12, '#ff6f9f', '#a63a62', 4); circ(g, 1, -156, 4, '#fff'); circ(g, 1, -112, 4, '#fff'); g.restore();
      Nhip.ve(g, (x, y) => TV.drawLayer(g, TV.layer('quanho-' + ten, 60, 32, k => { k.scale(.2, .2); Q.ve(k); }), x - 30, y - 16));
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

  function veCaChua(g) {
    ell(g, 152, 82, 136, 72, 0, lin(g, 0, 10, 0, 154, ['#ff8a70', '#ff4a3d', '#d92a2a']), '#a01c1c', 5); g.fillStyle = '#4fc46a'; g.strokeStyle = '#25803c'; g.lineWidth = 4;
    [-1, -.5, 0, .5, 1].forEach(a => { g.beginPath(); g.moveTo(18, 82); g.quadraticCurveTo(40, 82 + a * 50, 72 - Math.abs(a) * 22, 82 + a * 52); g.quadraticCurveTo(50, 82 + a * 18, 18, 82); g.fill(); g.stroke(); }); box(g, 2, 75, 28, 14, 7, '#4fc46a', '#25803c', 4); ell(g, 150, 34, 60, 10, 0, 'rgba(255,255,255,.4)');
  }
  function veDuaLeo(g) {
    box(g, 6, 34, 288, 92, 46, lin(g, 0, 34, 0, 126, ['#8fdc6a', '#4fb550', '#2f8f3f']), '#1f6a2f', 5); g.fillStyle = 'rgba(210,255,170,.6)'; for (let i = 0; i < 9; i++) { box(g, 34 + i * 28, 48 + (i % 2) * 8, 16, 7, 3, 'rgba(215,255,180,.65)'); box(g, 26 + i * 28, 92 + (i % 2) * 8, 16, 7, 3, 'rgba(20,90,40,.35)'); }
  }
  const QUA = {
    dau: { ve: veDau, m: '#ff4d6d', ruot: '#ffb3bd', vien: '#d8304f', hat: '#fff0f0', cao: [62, 70, 68, 58, 42, 24] }, chuoi: { ve: veChuoi, m: '#ffe98a', ruot: '#fff6cf', vien: '#e8c14e', hat: '#a8803a', cao: [40, 48, 50, 50, 46, 30] },
    cachua: { ve: veCaChua, m: '#ff5a48', ruot: '#ff9a86', vien: '#d92a2a', hat: '#ffe08a', cao: [44, 66, 72, 72, 66, 44] }, dualeo: { ve: veDuaLeo, m: '#7fd06a', ruot: '#e6fbc4', vien: '#3d9a47', hat: '#b9dc8a', cao: [44, 46, 46, 46, 46, 42] }
  };

  // ====== Đánh kem ======
  const kem = {
    ten: 'Đánh kem bông mịn', goi: ['Xoay cổ tay cầm điện thoại', 'theo vòng tròn, đều tay nhé'], lenh: 'Xoay vòng tròn', che: 'khuay',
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
      dongHo(g, this.v);
    }
  };

  // ====== Lật trên chảo ======
  const lat = {
    ten: 'Lật trên chảo', goi: ['Khi mặt bánh vàng ươm', 'hất nhẹ điện thoại lên trên'], lenh: 'Hất lên', che: 'hat',
    vao(o) { this.kieu = o.kieu || 'banh'; this.nong = 0; this.mat = 0; this.duoi = 0; this.bay = -1; this.d = 0; this.dia = []; this.xeo = 0; this.nay = 0; this.moiT = .4; this.keu = false; this.ra = null; },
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
      if (this.ra) { const p = TV.smooth(this.ra.t); banh(g, this.kieu, lerp(CX, 330, p), lerp(py - 12, 560, p) - Math.sin(p * 3.14) * 120, 1 - p * .55, this.ra.m, 1, true); }
      else if (u >= 0) { const c = Math.cos(u * Math.PI * 3), y = py - 14 - Math.sin(u * Math.PI) * 280; banh(g, this.kieu, CX, y, 1, c > 0 ? (this.mat ? this.duoi : 0) : this.mau1, Math.abs(c) * .95 + .05, false); }
      else if (this.moiT <= .15) { const nh = this.nay > 0 ? Math.sin(this.nay / .35 * 3.14) * 22 : 0, tl = this.mat === 0 && this.nong < .1 ? TV.back(this.nong * 10) : 1; banh(g, this.kieu, CX, py - 12 - nh, tl, this.mat ? this.duoi : this.nong * .32, 1, true, this.nong); }
      // đĩa bánh xong
      ell(g, 330, 612, 104, 26, 0, '#fff', '#c9b3cf', 5); ell(g, 330, 608, 74, 16, 0, '#f3eafa'); this.dia.forEach((m, i) => banh(g, this.kieu, 330, 598 - i * 26, .44, m, 1, i === this.dia.length - 1));
      // nhiệt kế độ chín
      const x = 1142, y0 = 560, h = 360, f = v => y0 - clamp(v / 1.4, 0, 1) * h; box(g, x - 28, y0 - h - 26, 56, h + 52, 28, 'rgba(60,35,95,.88)'); box(g, x - 15, y0 - h, 30, h, 8, '#7a4a33'); box(g, x - 15, f(.62), 30, y0 - f(.62), 0, '#ffe9b8'); const vang = this.nong >= .62 && this.nong <= 1.04 && u < 0 && !this.ra;
      box(g, x - 22, f(1.04), 44, f(.62) - f(1.04), 10, vang && Math.sin(TV.t * 20) > 0 ? '#ffe14d' : '#ffb41f', '#fff', 5); TV.star(g, x, f(.83), 15, '#fff'); text(g, 'Sống', x + 36, f(.2), 24, { align: 'left', fill: '#fff', stroke: '#8a5a7a' }); text(g, 'Vàng', x + 36, f(.83), 28, { align: 'left', fill: '#ffe14d', stroke: '#b56a00' }); text(g, 'Cháy', x + 36, f(1.25), 24, { align: 'left', fill: '#fff', stroke: '#7a4a33' });
      const y = f(u >= 0 || this.ra ? 0 : this.nong); g.beginPath(); g.moveTo(x - 24, y); g.lineTo(x - 54, y - 18); g.lineTo(x - 54, y + 18); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#ff4f8b'; g.lineJoin = 'round'; g.stroke();
      if (vang && !B.an) text(g, 'HẤT LÊN!', CX, 286 + Math.sin(TV.t * 22) * 4, 70, { fill: '#fff', stroke: '#f08a00' });
    }
  };
  function mauBanh(v) { const a = [[0, 255, 240, 200], [.32, 250, 220, 150], [.62, 240, 180, 90], [.95, 214, 138, 58], [1.15, 130, 76, 44], [1.5, 84, 52, 40]]; let i = 0; while (i < a.length - 2 && v > a[i + 1][0]) i++; const p = a[i], q = a[i + 1], t = clamp((v - p[0]) / (q[0] - p[0]), 0, 1), f = n => Math.round(lerp(p[n], q[n], t)); return 'rgb(' + f(1) + ',' + f(2) + ',' + f(3) + ')'; }
  function hinhBanh(g, k, rx, ry) { if (k === 'mi') { const n = 64; g.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * 6.2832, c = Math.cos(a), s = Math.sin(a), q = Math.pow(Math.pow(Math.abs(c), 4.5) + Math.pow(Math.abs(s), 4.5), -1 / 4.5); g.lineTo(c * q * rx * .92, s * q * ry * .95); } g.closePath(); } else { g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, 6.2832); } }
  // kieu: banh (bánh ngọt), mi (bánh mì kẹp), bot (bánh dẹt, phồng lên khi chín)
  function banh(g, kieu, x, y, s, v, dep, mat, canh) {
    const ry = 44 * dep, day = kieu === 'mi' ? 44 : kieu === 'bot' ? 12 : 20, C = mauBanh(canh === undefined ? v * .9 : canh), R = kieu === 'mi' ? 140 : 152, phong = kieu === 'bot' ? clamp((Math.max(v, canh || 0) - .35) * 1.4, 0, 1) * 34 * dep : 0;
    g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.lineWidth = 5; g.strokeStyle = '#8a5128';
    g.save(); g.translate(0, day); hinhBanh(g, kieu, R, ry); g.fillStyle = C; g.fill(); g.stroke(); g.restore();
    if (kieu === 'mi') { box(g, -129, 0, 258, 44, 4, C); CAU.forEach((m, i) => box(g, -126 + i * 42, 12 + ry * .62, 42, 17 + (i % 2) * 8 * clamp(v, 0, 1), 6, m)); } else box(g, -R + 1, 0, R * 2 - 2, day, 3, C);
    hinhBanh(g, kieu, R, ry); g.fillStyle = mauBanh(v); g.fill(); g.lineWidth = 4; g.stroke();
    if (phong > 1) { g.beginPath(); g.ellipse(0, -phong * .3, R * .86, ry * .7 + phong, 0, 0, 6.2832); g.fillStyle = mauBanh(Math.max(0, v - .08)); g.fill(); g.strokeStyle = 'rgba(138,81,40,.35)'; g.stroke(); [[-60, -20], [20, -34], [70, -8], [-10, 8]].forEach(q => ell(g, q[0], q[1] * dep, 15, 8, 0, 'rgba(150,80,30,.28)')); }
    else { g.save(); g.scale(.84, .82); hinhBanh(g, kieu, R, ry); g.fillStyle = 'rgba(255,255,255,.2)'; g.fill(); g.restore(); if (kieu === 'mi' && v > .5) { g.lineWidth = 7; g.strokeStyle = 'rgba(140,76,30,.35)'; g.beginPath(); for (let i = -2; i <= 2; i++) { g.moveTo(i * 44 - 14, -ry * .7); g.lineTo(i * 44 + 14, ry * .7); } g.stroke(); } }
    if (mat && dep > .8) { const h = -phong * .5; [-1, 1].forEach(d => { ell(g, d * 38, h - 4, 9, 9, 0, '#4a2430'); circ(g, d * 38 - 3, h - 7, 3.4, '#fff'); ell(g, d * 66, h + 9, 13, 6, 0, 'rgba(255,100,130,.45)'); }); g.beginPath(); g.arc(0, h + 4, 10, .2, 2.94); g.lineWidth = 4; g.lineCap = 'round'; g.strokeStyle = '#4a2430'; g.stroke(); } g.restore();
  }

  // ====== Rắc cốm ======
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
    ten: 'Rắc cốm cầu vồng', goi: ['Lắc nhẹ điện thoại', 'qua lại để rắc cốm'], lenh: 'Lắc nhẹ', che: 'lac',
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

  // Bát dùng chung
  function bat(g, x, y, s, m) { TV.drawLayer(g, TV.layer('bat-' + m, 260, 150, k => { k.beginPath(); k.moveTo(10, 30); k.bezierCurveTo(16, 104, 70, 138, 130, 138); k.bezierCurveTo(190, 138, 244, 104, 250, 30); k.closePath(); k.fillStyle = lin(k, 0, 0, 260, 0, ['#ffffff', m, '#ffffff']); k.fill(); k.lineWidth = 5; k.strokeStyle = 'rgba(90,60,110,.65)'; k.stroke(); ell(k, 130, 32, 120, 26, 0, '#fffaf5', 'rgba(90,60,110,.65)', 5); }), x - 130 * s, y - 32 * s, s); }
  const soi = (() => { const r = TV.seed(21), a = []; for (let i = 0; i < 90; i++) { const q = r() * 6.283, k = Math.sqrt(r()); a.push([Math.cos(q) * k, Math.sin(q) * k, r() * 3.14]); } return a; })();
  // Đống phô mai sợi
  function dong(g, x, y, rx, h, m, n) { g.lineCap = 'round'; for (let l = 0; l < 2; l++) { g.beginPath(); for (let i = 0; i < n; i++) { const s = soi[i], k = 1 - i / 90 * .55, px = x + s[0] * rx * k, py = y - i / 90 * h + s[1] * rx * .2 * k; g.moveTo(px - Math.cos(s[2]) * 11, py - Math.sin(s[2]) * 4); g.lineTo(px + Math.cos(s[2]) * 11, py + Math.sin(s[2]) * 4); } g.lineWidth = l ? 6 : 10; g.strokeStyle = l ? m : 'rgba(120,70,60,.32)'; g.stroke(); } }
  // Lực đưa liên tục (bào, cán)
  const Dua = { dat(o) { o.v = 0; o.v1 = 0; o.moc = 0; o.f = 0; }, nhan(o, e) { if (e.k === 'lac') { o.v1 = e.them ? Math.min(1.2, o.v1 + e.them) : e.v; o.moc = 0; } }, chay(o, dt) { o.moc += dt; if (o.moc > .3) o.v1 = Math.max(0, o.v1 - dt * 2.4); o.v += (o.v1 - o.v) * Math.min(1, dt * 8); o.f += dt * (o.v > .1 ? 6 + o.v * 9 : 0); } };

  // ====== Bào phô mai ======
  const bao1 = {
    ten: 'Bào phô mai', goi: ['Lắc điện thoại qua lại', 'để đẩy phô mai trên bàn bào'], lenh: 'Lắc qua lại', che: 'lac',
    vao() { Dua.dat(this); this.p = 0; this.k = 0; this.tieng = 0; }, nhan(e) { Dua.nhan(this, e); },
    chay(dt) { Dua.chay(this, dt); this.tieng -= dt; if (this.v > .12) { this.p = Math.min(1, this.p + dt / 9.5 * Math.min(1.15, .4 + this.v)); if (this.tieng < 0) { this.tieng = .14; TV.keu('bao'); TV.hat(CX + TV.rnd(-50, 60), 470, 2, { mau: ['#ffd84d', '#fff0a0'], v: 90, r: 5, d: .5 }); } } const k = Math.floor(this.p * 3); if (k > this.k) { this.k = k; khen(['', 'Nhanh tay quá!', 'Thơm quá!', 'Đầy bát rồi!'][k]); TV.keu('sao'); vui('vui', 1.2); bao('dep'); } },
    diem() { return this.p; }, xong() { return this.p >= 1; },
    ve(g) {
      ell(g, CX, 640, 250, 30, 0, 'rgba(120,70,30,.2)'); bat(g, CX, 540, 1.9, '#ffb3cb'); if (this.p > .02) dong(g, CX, 545, 170, 62 * this.p, '#ffd23c', Math.ceil(this.p * 90));
      TV.drawLayer(g, TV.layer('banbao', 300, 420, k => { box(k, 100, 6, 100, 66, 30, '#ff6f9f', '#a63a62', 5); box(k, 122, 26, 56, 26, 13, '#ffd9e6'); k.beginPath(); k.moveTo(66, 62); k.lineTo(234, 62); k.lineTo(262, 404); k.lineTo(38, 404); k.closePath(); k.fillStyle = lin(k, 40, 0, 260, 0, ['#c8d4e4', '#ffffff', '#b9c7da']); k.fill(); k.lineWidth = 6; k.strokeStyle = '#6a7f9c'; k.lineJoin = 'round'; k.stroke(); for (let y = 0; y < 8; y++) for (let x = 0; x < 5; x++) { const px = 150 + (x - 2) * (30 + y * 1.4) + (y % 2 ? 8 : -8), py = 104 + y * 36; ell(k, px, py, 9, 6, 0, '#5a6d88'); k.beginPath(); k.arc(px, py + 1, 9, .1, 3.04); k.lineWidth = 3.5; k.strokeStyle = '#fff'; k.stroke(); } }), CX - 150, 96);
      const y = 300 + Math.sin(this.f) * 92 * Math.min(1, this.v * 3), h = 118 - this.p * 74; g.save(); g.translate(CX + 4, y); // miếng phô mai và bàn tay
      box(g, -74, -h / 2, 148, h, 16, lin(g, 0, -h / 2, 0, h / 2, ['#ffe680', '#ffc72e']), '#b57a00', 5); [[-38, -.2, 11], [20, .18, 14], [48, -.25, 8]].forEach(q => ell(g, q[0], q[1] * h, q[2], q[2] * .8, 0, '#f0ae1a'));
      box(g, 58, -34, 170, 62, 31, '#ffdfc8', '#a4624e', 5); [-1, 0, 1].forEach(i => box(g, 28, -36 + (i + 1) * 21, 62, 23, 11, '#ffdfc8', '#a4624e', 4)); box(g, 190, -44, 120, 82, 20, '#ff9cc0', '#a63a62', 5); g.restore();
    }
  };

  // ====== Nhuộm màu ======
  const mau = {
    ten: 'Nhuộm phô mai cầu vồng', goi: ['Xoay cổ tay vòng tròn', 'để trộn màu vào từng bát'], lenh: 'Xoay vòng tròn', che: 'khuay',
    vao() { this.v = 0; this.vao1 = 0; this.moc = 0; this.a = 0; this.i = 0; this.p = 0; this.giot = 0; this.tieng = 0; this.d = 0; this.tr = 0; }, nhan: kem.nhan,
    chay(dt) {
      this.moc += dt; if (this.moc > .35) this.vao1 = Math.max(0, this.vao1 - dt * 2.4); this.v += (this.vao1 - this.v) * Math.min(1, dt * 6); this.a += this.v * dt * 6.283; this.giot = Math.min(1, this.giot + dt / .45); this.tr += (this.i - this.tr) * Math.min(1, dt * 7);
      if (this.giot < 1 || this.i > 5) return; const v = this.v; this.p += dt / 1.75 * (v > .55 && v < 2.5 ? 1 : v >= 2.5 ? .6 : v * .8); this.tieng -= dt * v; if (this.tieng < 0 && v > .3) { this.tieng = .24; TV.keu('dao'); }
      if (this.p >= 1) { this.p = 0; this.i++; this.giot = 0; TV.keu('sao'); khen(['Đỏ dâu tây!', 'Cam cà rốt!', 'Vàng nắng!', 'Xanh lá!', 'Xanh biển!', 'Tím nho!'][this.i - 1], CAU[this.i - 1] === '#ffd93b' ? '#e09a00' : CAU[this.i - 1]); vui('vui'); bao('dep'); TV.hat(CX, 430, 14, { mau: CAU[this.i - 1], v: 300, k: 'sao', r: 8 }); }
    },
    diem() { return clamp((this.i + this.p) / 5.6, 0, 1); }, xong() { return this.i > 5; },
    ve(g) {
      for (let i = 0; i < 6; i++) { const dx = (i - this.tr) * 330, x = CX + dx, s = 1.75 - Math.min(1, Math.abs(i - this.tr)) * .75; if (Math.abs(dx) > 720) continue; const on = i === this.i, q = i < this.i ? 1 : on ? clamp(this.p, 0, 1) : 0, y = 455; ell(g, x, y + 104 * s, 105 * s, 15, 0, 'rgba(120,70,30,.2)'); bat(g, x, y, s, '#d9e6ff'); dong(g, x, y + 4, 86 * s, 40 * s, '#ffe9a0', 90); if (q > 0) { g.globalAlpha = q; dong(g, x, y + 4, 86 * s, 40 * s, CAU[i], 90); g.globalAlpha = 1; }
        if (on && this.giot < 1) { circ(g, x, lerp(200, y - 30, this.giot * this.giot), 17, CAU[i], '#fff', 4); }
        if (on && this.giot >= 1) { const wx = x + Math.cos(this.a) * 92, wy = y - 24 + Math.sin(this.a) * 26, hx = x + Math.cos(this.a) * 60 + 90, hy = y - 250; g.lineCap = 'round'; g.beginPath(); g.moveTo(hx, hy); g.lineTo(wx, wy); g.lineWidth = 27; g.strokeStyle = '#8a5128'; g.stroke(); g.lineWidth = 18; g.strokeStyle = '#e8b06c'; g.stroke(); ell(g, wx, wy, 34, 22, Math.atan2(wy - hy, wx - hx), '#e8b06c', '#8a5128', 5); }
      }
      if (this.i < 6 && this.giot < 1) { g.save(); g.translate(CX, 178); box(g, -26, -92, 52, 66, 14, CAU[this.i], 'rgba(80,40,90,.7)', 5); g.beginPath(); g.moveTo(-20, -28); g.lineTo(20, -28); g.lineTo(6, 6); g.lineTo(-6, 6); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.stroke(); g.restore(); }
      for (let i = 0; i < 6; i++) circ(g, CX - 125 + i * 50, 122, 15, i < this.i ? CAU[i] : 'rgba(255,255,255,.7)', '#fff', 4);
      dongHo(g, this.v);
    }
  };

  // ====== Xếp nguyên liệu: nghiêng để đưa tay, chặt nhẹ (hoặc chạm) để thả ======
  const Tay = {
    dat(o) { o.x = 0; o.dich = 0; o.lai = 0; o.pos = false; },
    nhan(o, e) { if (e.k === 'huong') { o.dich = e.v; o.pos = true; } if (e.k === 'lai') { o.lai = e.v; if (e.v) o.pos = false; } },
    chay(o, dt) { if (o.pos) o.x += (clamp(o.dich * 1.25, -1, 1) - o.x) * Math.min(1, dt * 7); else o.x = clamp(o.x + o.lai * dt * 1.5, -1, 1); },
    ve(g, x, y, nam) { g.save(); g.translate(x, y); box(g, -34, -150, 68, 84, 18, '#ff9cc0', '#a63a62', 5); box(g, -26, -86, 52, 64, 22, '#ffdfc8', '#a4624e', 5); [-1, 0, 1].forEach(i => box(g, i * 17 - 10, -44, 20, nam ? 40 : 30, 10, '#ffdfc8', '#a4624e', 4)); g.restore(); }
  };
  function vat(g, k, x, y, s) { // từng nguyên liệu của bánh cuộn
    g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.lineWidth = 4;
    if (k === 'xalach') { g.beginPath(); for (let i = 0; i <= 14; i++) { const a = i / 14 * 6.283, r = 40 + (i % 2) * 11; g.lineTo(Math.cos(a) * r, Math.sin(a) * r * .72); } g.closePath(); g.fillStyle = '#7fd85e'; g.fill(); g.strokeStyle = '#3d9a47'; g.stroke(); g.lineWidth = 3; g.strokeStyle = '#d9ffc2'; g.beginPath(); g.moveTo(-28, 8); g.lineTo(28, -6); g.moveTo(-6, 4); g.lineTo(-12, -16); g.moveTo(8, 0); g.lineTo(14, 16); g.stroke(); }
    else if (k === 'thit') [[-22, 6, .3], [8, -10, -.2], [22, 10, .5], [-8, 16, 0]].forEach(q => ell(g, q[0], q[1], 27, 14, q[2], '#c97a45', '#7a3f1f', 4));
    else if (k === 'cachua') { circ(g, 0, 0, 36, '#ff6a55', '#b3261e', 5); [0, 1, 2, 3].forEach(i => ell(g, Math.cos(i * 1.57 + .6) * 17, Math.sin(i * 1.57 + .6) * 17, 9, 7, i * 1.57 + .6, '#ffc08f')); }
    else if (k === 'dualeo') { [[-18, 6], [18, -4]].forEach(q => { circ(g, q[0], q[1], 27, '#dff7bb', '#3d9a47', 6); for (let i = 0; i < 5; i++) ell(g, q[0] + Math.cos(i * 1.257) * 11, q[1] + Math.sin(i * 1.257) * 11, 3, 5, i * 1.257 + 1.57, '#a9cf7a'); }); }
    else if (k === 'hanh') [30, 20, 10].forEach(r => ell(g, 0, 0, r * 1.25, r * .95, 0, null, '#c178d6', 6));
    else { g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= 10; i++) g.lineTo(-42 + i * 8.4, i % 2 ? 14 : -14); g.lineWidth = 17; g.strokeStyle = '#d9c9a8'; g.stroke(); g.lineWidth = 11; g.strokeStyle = '#fffdf2'; g.stroke(); }
    g.restore();
  }
  const CUON = ['xalach', 'cachua', 'thit', 'dualeo', 'hanh', 'sot'], TENV = { xalach: 'Xà lách', cachua: 'Cà chua', thit: 'Thịt nướng', dualeo: 'Dưa leo', hanh: 'Hành tím', sot: 'Sốt trắng' };
  const xep = {
    ten: 'Xếp thật khéo', goi: ['Nghiêng điện thoại để đưa tay', 'rồi chặt nhẹ để thả xuống'], lenh: 'Nghiêng rồi thả', che: 'tha', tg: 24,
    vao(o) { this.mi = o.kieu === 'mi'; Tay.dat(this); this.o = this.mi ? [3, 0, 4, 1, 5, 2] : [0, 4, 2, 5, 1, 3]; this.i = 0; this.roi = null; this.xong1 = []; this.d = 0; },
    cho(i) { return this.mi ? CX - 155 + this.o[i] * 62 : CX - 225 + this.o[i] * 90; },
    nhan(e) {
      Tay.nhan(this, e); if (e.k !== 'tha' || this.roi || this.i > 5) return; const x = CX + this.x * 290, dx = Math.abs(x - this.cho(this.i)), r = this.mi ? 24 : 32; const q = dx < r ? 1 : dx < r * 2.6 ? .65 : .25;
      this.roi = { t: 0, x: x, q: q }; TV.keu('tung');
    },
    chay(dt) {
      Tay.chay(this, dt); if (!this.roi) return; this.roi.t += dt / .3; if (this.roi.t < 1) return; const q = this.roi.q, x0 = this.cho(this.i), x = q === 1 ? x0 : clamp(this.roi.x, x0 - 60, x0 + 60);
      this.xong1.push({ n: this.i, x: x }); this.d += q; this.i++; this.roi = null; TV.keu('dat'); TV.hat(x, 480, 9, { k: 'sao', v: 230, r: 6 }); if (q === 1) { khen(TV.pick(['Đúng chỗ!', 'Khéo tay quá!', 'Chuẩn luôn!']), '#12a552'); vui('vui'); bao('dep'); TV.keu('sao'); } else if (q > .5) { khen('Gần đúng!', '#ff9a1f'); bao('danh'); } else { khen('Lệch mất rồi!', '#6b5bd6'); vui('o'); bao('danh'); }
    },
    diem() { return clamp(this.d / 5.6, 0, 1); }, xong() { return this.i > 5; },
    hinh(g, n, x, y, bay) { const c = this.o[n]; if (this.mi) { g.save(); if (bay) dong(g, x, y + 10, 34, 44, CAU[c], 40); else { box(g, x - 30, y - 104, 60, 208, 8, CAU[c]); g.lineCap = 'round'; g.lineWidth = 5; g.strokeStyle = 'rgba(255,255,255,.4)'; g.beginPath(); for (let i = 0; i < 22; i++) { const s = soi[i + 9], px = x + s[0] * 20, py = y + s[1] * 92; g.moveTo(px - 7, py - Math.sin(s[2]) * 5); g.lineTo(px + 7, py + Math.sin(s[2]) * 5); } g.stroke(); } g.restore(); } else vat(g, CUON[c], x, y, bay ? 1.15 : 1.25); },
    ve(g) {
      const y = 500; if (this.mi) TV.drawLayer(g, TV.layer('latmi', 520, 330, k => { k.translate(260, 165); [[16, '#b9773a'], [0, '#e0a45c']].forEach(q => { k.save(); k.translate(0, q[0]); k.scale(1.72, 3.35); hinhBanh(k, 'mi', 152, 44); k.fillStyle = q[1]; k.fill(); k.restore(); }); k.save(); k.scale(1.6, 3.02); hinhBanh(k, 'mi', 152, 44); k.fillStyle = '#fff1d2'; k.fill(); k.restore(); }), CX - 260, y - 165);
      else TV.drawLayer(g, TV.layer('banhdet', 700, 330, k => { ell(k, 350, 178, 330, 138, 0, '#c98d4a'); ell(k, 350, 165, 330, 138, 0, lin(k, 0, 20, 0, 300, ['#ffe6b5', '#f3c680']), '#b5793a', 5); const r = TV.seed(4); for (let i = 0; i < 16; i++) { const a = r() * 6.28, q = .5 + r() * .42; ell(k, 350 + Math.cos(a) * 320 * q, 165 + Math.sin(a) * 130 * q, 14 + r() * 16, 7 + r() * 6, 0, 'rgba(170,95,40,.3)'); } }), CX - 350, y - 165);
      this.xong1.forEach(q => this.hinh(g, q.n, q.x, y, false));
      if (this.i < 6) { const x0 = this.cho(this.i), nh = .55 + Math.sin(TV.t * 7) * .3; g.save(); g.globalAlpha = nh; g.setLineDash([12, 9]); if (this.mi) box(g, x0 - 31, y - 106, 62, 212, 10, 'rgba(255,255,255,.35)', CAU[this.o[this.i]], 7); else ell(g, x0, y, 52, 46, 0, 'rgba(255,255,255,.35)', '#ff4f8b', 6); g.restore();
        const x = this.roi ? this.roi.x : CX + this.x * 290, hy = 290, yy = this.roi ? lerp(hy, y, this.roi.t * this.roi.t) : hy; if (!this.roi) { g.save(); g.globalAlpha = .5; g.setLineDash([4, 14]); g.lineCap = 'round'; g.lineWidth = 6; g.strokeStyle = Math.abs(x - x0) < 28 ? '#12a552' : '#7a5a9a'; g.beginPath(); g.moveTo(x, hy + 40); g.lineTo(x, y - 20); g.stroke(); g.restore(); }
        this.hinh(g, this.i, x, yy, true); Tay.ve(g, CX + this.x * 290, hy - 20, !this.roi); if (!this.mi) text(g, TENV[CUON[this.o[this.i]]], CX, 670, 40, { fill: '#fff', stroke: '#ff4f8b' }); }
    }
  };

  // ====== Cắt đôi ======
  const catdoi = {
    ten: 'Cắt bánh làm đôi', goi: ['Dao chạy qua chạy lại', 'đúng vạch giữa thì chặt!'], lenh: 'Chặt đúng vạch', che: 'chat', tg: 14,
    vao() { this.t = 0; this.c = -1; this.x = 0; this.q = 0; },
    nhan(e) { if (e.k !== 'chat' || this.c >= 0 || this.t < .3) return; const d = Math.abs(this.x); this.q = d < 34 ? 1 : d < 80 ? .6 : .3; this.c = 0; TV.keu('chat'); TV.rungman(5, .15); if (d < 80) this.lech = this.x; else this.lech = Math.sign(this.x) * 80; if (this.q === 1) { khen('Đúng ngay giữa!', '#12a552'); vui('vui', 2); bao('dep'); } else { khen(this.q > .5 ? 'Hơi lệch chút!' : 'Lệch rồi, vẫn ngon!', '#ff9a1f'); bao('danh'); } },
    chay(dt) { this.t += dt; if (this.c < 0) this.x = Math.sin(this.t * 1.9) * 210; else { const c = this.c; this.c += dt; if (c < .7 && this.c >= .7) { TV.keu('diem'); TV.hat(CX, 440, 30, { mau: CAU, v: 380, r: 8 }); } } },
    diem() { return this.c < 0 ? 0 : this.q; }, xong() { return this.c > 3; },
    ve(g) {
      TV.drawLayer(g, TV.layer('b-thot', 660, 260, veThot), CX - 330, 420); const k = this.c < 0 ? 0 : TV.smooth((this.c - .5) / 1.1), l = this.c < 0 ? 0 : this.lech, mo = k * 150, y = 500;
      if (k > 0) { // phô mai kéo sợi giữa hai nửa
        CAU.forEach((m, i) => { const y0 = y - 6 + i * 11; g.beginPath(); g.moveTo(CX + l - mo, y0); g.quadraticCurveTo(CX + l, y0 + 60 * k + i * 4, CX + l + mo, y0); g.lineWidth = 13 - k * 4; g.lineCap = 'round'; g.strokeStyle = m; g.stroke(); }); }
      [-1, 1].forEach(d => { g.save(); g.translate(CX + d * mo, y); g.rotate(d * k * .1); g.beginPath(); if (d < 0) g.rect(-400, -200, 400 + l, 400); else g.rect(l, -200, 400, 400); g.clip(); veMiChin(g); g.restore(); });
      if (this.c < 0) { g.save(); g.setLineDash([14, 10]); g.lineWidth = 7; g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(CX, y - 86); g.lineTo(CX, y + 82); g.stroke(); g.restore(); }
      const ha = this.c >= 0 && this.c < .5 ? Math.sin(this.c / .5 * 3.14) * 150 : 0; if (this.c < .5) veDao(g, CX + this.x, 300 + ha);
      if (this.c < 0) { box(g, CX - 260, 655, 520, 34, 17, 'rgba(60,35,95,.85)'); box(g, CX - 42, 660, 84, 24, 12, '#35d07f'); circ(g, CX + this.x, 672, 23, '#ffd02e', '#fff', 5); }
    }
  };
  function veThot(k) { box(k, 20, 60, 620, 170, 40, '#a8683a'); box(k, 20, 40, 620, 170, 40, lin(k, 0, 40, 0, 210, ['#f3c48c', '#dd9f60']), '#8a5128', 5); k.strokeStyle = 'rgba(140,80,40,.35)'; k.lineWidth = 4; [80, 118, 160].forEach((y, i) => { k.beginPath(); k.moveTo(60, y); k.bezierCurveTo(200, y - 12, 400, y + 14, 600, y - 4 + i); k.stroke(); }); circ(k, 598, 124, 15, '#8a5128'); }
  function veDao(g, x, y) { g.save(); g.translate(x, y); g.beginPath(); g.moveTo(-11, -96); g.lineTo(13, -96); g.lineTo(13, 72); g.quadraticCurveTo(-7, 62, -11, 34); g.closePath(); g.fillStyle = lin(g, -11, 0, 13, 0, ['#ffffff', '#b9cbe0']); g.fill(); g.lineWidth = 4; g.strokeStyle = '#6a7f9c'; g.lineJoin = 'round'; g.stroke(); box(g, -15, -178, 32, 88, 12, '#ff6f9f', '#a63a62', 4); circ(g, 1, -156, 4, '#fff'); circ(g, 1, -112, 4, '#fff'); g.restore(); }
  function veMiChin(g) { // bánh mì kẹp nhìn hơi nghiêng, gốc ở giữa
    box(g, -210, 26, 420, 30, 12, '#c98240', '#7a4520', 5); CAU.forEach((m, i) => box(g, -204 + i * 68, 2, 69, 30 + (i % 2) * 9, 8, m)); g.save(); g.translate(0, -34); hinhBanh(g, 'mi', 226, 52); g.fillStyle = lin(g, 0, -50, 0, 50, ['#ffd08a', '#e3a04e']); g.fill(); g.lineWidth = 5; g.strokeStyle = '#7a4520'; g.stroke(); g.lineWidth = 9; g.strokeStyle = 'rgba(140,76,30,.35)'; g.beginPath(); for (let i = -3; i <= 3; i++) { g.moveTo(i * 52 - 16, -36); g.lineTo(i * 52 + 16, 36); } g.stroke(); g.restore();
  }

  // ====== Nhào bột ======
  const nhao = {
    ten: 'Nhào bột', goi: ['Ấn điện thoại xuống', 'khi cục bột chạm vòng tròn'], lenh: 'Ấn theo nhịp', che: 'chat',
    vao() { Nhip.dat(); this.d = 0; this.n = 0; this.a = 0; this.f = 0; this.s = 1; }, nhan(e) { if (e.k !== 'chat' || this.a > .3) return; const dep = Nhip.cham(); this.a = 1; this.n++; this.s = -this.s; this.d += dep ? 2 : 1; TV.keu('bot'); TV.hat(CX, 520, 9, { mau: '#ffffff', v: 260, r: 7, goc: -1.57, xoe: 1.4, k: 'khoi' }); },
    chay(dt) { Nhip.chay(dt); this.a = Math.max(0, this.a - dt * 5); this.f += dt; }, diem() { return clamp(this.d / 30, 0, 1); },
    ve(g) {
      const p = clamp(this.n / 18, 0, 1), a = Math.sin(this.a * 3.14), rx = 150 + a * 46 + p * 16, ry = 104 - a * 40, y = 540 + a * 26; ell(g, CX, 612, 330, 56, 0, 'rgba(255,255,255,.75)'); ell(g, CX, 618, rx + 8, 34, 0, 'rgba(120,70,30,.25)');
      ell(g, CX + this.s * a * 16, y, rx, ry, this.s * a * .08, lin(g, 0, y - 100, 0, y + 100, ['#fff8e6', '#ffe5b4']), '#c79a5a', 5); ell(g, CX - 50, y - ry * .5, 48, 15, -.2, 'rgba(255,255,255,.8)'); g.lineWidth = 5; g.lineCap = 'round'; g.strokeStyle = 'rgba(190,140,80,' + .5 * (1 - p) + ')'; g.beginPath(); for (let i = 0; i < 4; i++) { g.moveTo(CX - 70 + i * 46, y + 6 + (i % 2) * 22); g.quadraticCurveTo(CX - 52 + i * 46, y - 6 + (i % 2) * 22, CX - 36 + i * 46, y + 8 + (i % 2) * 22); } g.stroke();
      if (p > .25) { [-1, 1].forEach(d => { ell(g, CX + d * 38, y + 6, 8, a > .4 ? 2.5 : 10, 0, '#4a2430'); ell(g, CX + d * 66, y + 22, 13, 7, 0, 'rgba(255,110,140,.45)'); }); g.beginPath(); g.arc(CX, y + 16, 9, .2, 2.94); g.lineWidth = 4; g.strokeStyle = '#4a2430'; g.stroke(); }
      const hy = 330 + a * 190 - Math.abs(Math.sin(Nhip.p() * Math.PI)) * 14; [-1, 1].forEach(d => { g.save(); g.translate(CX + d * 74, hy); g.rotate(d * .16); box(g, -40, -170, 80, 110, 20, '#ff9cc0', '#a63a62', 5); box(g, -32, -76, 64, 90, 28, '#ffdfc8', '#a4624e', 5); box(g, -40, -14, 80, 52, 24, '#ffdfc8', '#a4624e', 5); [-18, 2, 22].forEach(q => { g.beginPath(); g.moveTo(q, 10); g.lineTo(q, 30); g.lineWidth = 4; g.strokeStyle = '#a4624e'; g.stroke(); }); g.restore(); });
      Nhip.ve(g, (x, yy) => { ell(g, x, yy, 21, 16, 0, '#ffe5b4', '#fff', 4); circ(g, x - 6, yy, 2.5, '#4a2430'); circ(g, x + 6, yy, 2.5, '#4a2430'); });
    }
  };

  // ====== Cán bột ======
  const can = {
    ten: 'Cán bột thật mỏng', goi: ['Đẩy điện thoại ra vào', 'để lăn chày tới vòng tròn hồng'], lenh: 'Đẩy ra đẩy vào', che: 'lac',
    vao() { Dua.dat(this); this.p = 0; this.k = 0; this.tieng = 0; }, nhan(e) { Dua.nhan(this, e); },
    chay(dt) { Dua.chay(this, dt); this.tieng -= dt; if (this.v > .12) { this.p = Math.min(1, this.p + dt / 9 * Math.min(1.15, .4 + this.v)); if (this.tieng < 0) { this.tieng = .26; TV.keu('lan'); } } const k = Math.floor(this.p * 3); if (k > this.k) { this.k = k; khen(['', 'Mỏng dần rồi!', 'Tròn quá!', 'Tròn vành vạnh!'][k]); TV.keu('sao'); vui('vui', 1.2); bao('dep'); } },
    diem() { return this.p; }, xong() { return this.p >= 1; },
    ve(g) {
      const y = 480, q = .42 + this.p * .58, f = Math.sin(this.f) * Math.min(1, this.v * 3); ell(g, CX, y + 14, 380, 172, 0, 'rgba(255,255,255,.6)'); ell(g, CX, y + 12 + (1 - q) * 16, 330 * q, 146 * q, 0, '#d9a865'); ell(g, CX, y, 330 * q * (1 + f * .02), 146 * q, 0, lin(g, 0, y - 140, 0, y + 140, ['#fff8e6', '#ffe3ae']), '#c79a5a', 5);
      g.save(); g.setLineDash([16, 12]); ell(g, CX, y, 334, 150, 0, null, '#ff4f8b', 6); g.restore(); [-1, 1].forEach(d => { ell(g, CX + d * 40, y + 66 * q, 8, 9, 0, '#4a2430'); ell(g, CX + d * 68, y + 78 * q, 12, 6, 0, 'rgba(255,110,140,.45)'); }); g.beginPath(); g.arc(CX, y + 72 * q, 9, .2, 2.94); g.lineWidth = 4; g.lineCap = 'round'; g.strokeStyle = '#4a2430'; g.stroke();
      const cy = y - 30 + f * 95 * q; ell(g, CX, cy + 42, 270, 16, 0, 'rgba(120,70,30,.22)'); [-1, 1].forEach(d => { box(g, CX + d * 300 - 58, cy - 17, 116, 34, 17, '#ff6f9f', '#a63a62', 5); }); box(g, CX - 250, cy - 40, 500, 80, 34, lin(g, 0, cy - 40, 0, cy + 40, ['#ffdca6', '#e0a45c', '#c07f3e']), '#8a5128', 5); g.save(); TV.rr(g, CX - 246, cy - 36, 492, 72, 30); g.clip(); g.lineWidth = 4; g.strokeStyle = 'rgba(140,80,40,.35)'; for (let i = 0; i < 3; i++) { const yy = cy - 36 + ((i * 24 + this.f * 22) % 72 + 72) % 72; g.beginPath(); g.moveTo(CX - 230, yy); g.lineTo(CX + 230, yy + 3); g.stroke(); } g.restore();
      [-1, 1].forEach(d => { box(g, CX + d * 318 - 30, cy - 34, 60, 66, 26, '#ffdfc8', '#a4624e', 5); [-1, 0, 1].forEach(i => { g.beginPath(); g.moveTo(CX + d * 318 + i * 14, cy - 26); g.lineTo(CX + d * 318 + i * 14, cy - 8); g.lineWidth = 4; g.strokeStyle = '#a4624e'; g.stroke(); }); });
    }
  };

  // ====== Quay thịt ======
  const quay = {
    ten: 'Quay thịt nướng', goi: ['Xoay cổ tay đều đều', 'để thịt chín vàng mọi mặt'], lenh: 'Xoay đều tay', che: 'khuay',
    vao() { this.v = 0; this.vao1 = 0; this.moc = 0; this.a = 0; this.p = 0; this.k = 0; this.chay1 = 0; this.xeo = 0; this.ban = 0; }, nhan: kem.nhan,
    chay(dt) {
      this.moc += dt; if (this.moc > .35) this.vao1 = Math.max(0, this.vao1 - dt * 2.4); this.v += (this.vao1 - this.v) * Math.min(1, dt * 6); this.a += this.v * dt * 3; const v = this.v; this.p = Math.min(1, this.p + dt / 9.5 * (v > .55 && v < 2.5 ? 1 : v >= 2.5 ? .5 : v * .8)); this.xeo -= dt; if (this.xeo < 0) { this.xeo = .2; TV.keu('xeo'); }
      this.chay1 = v < .25 ? this.chay1 + dt : Math.max(0, this.chay1 - dt * 2); this.ban -= dt; if (this.ban < 0 && (this.chay1 > 1.6 || v >= 2.5)) { this.ban = 1.4; khen(v >= 2.5 ? 'Chậm lại chút!' : 'Xoay đi kẻo cháy!', '#ff8a1a'); vui('o'); bao('danh'); } if (Math.random() < dt * 6) TV.hat(CX + TV.rnd(-70, 70), 400, 1, { k: 'khoi', mau: this.chay1 > 1.6 ? '#5a4a4a' : '#fff', v: 60, g: -90, r: 14, d: 1, goc: -1.57 });
      const k = Math.floor(this.p * 3); if (k > this.k) { this.k = k; khen(['', 'Thơm quá!', 'Vàng rồi!', 'Chín đều!'][k]); TV.keu('sao'); vui('vui', 1.2); bao('dep'); }
    },
    diem() { return this.p; }, xong() { return this.p >= 1; },
    ve(g) {
      const x = CX - 60; box(g, CX + 160, 170, 190, 440, 28, lin(g, CX + 160, 0, CX + 350, 0, ['#8a7fa8', '#d9d3ea', '#9a8fb8']), '#51465f', 6); for (let i = 0; i < 5; i++) box(g, CX + 178, 200 + i * 80, 60, 56, 14, lin(g, 0, 200 + i * 80, 0, 256 + i * 80, ['#ff5a2a', '#ffd24d']), '#7a2b1c', 5); g.globalAlpha = .14 + Math.sin(TV.t * 7) * .04; g.beginPath(); g.moveTo(CX + 180, 190); g.lineTo(x, 150); g.lineTo(x, 610); g.lineTo(CX + 180, 610); g.closePath(); g.fillStyle = '#ff9a2a'; g.fill(); g.globalAlpha = 1;
      ell(g, x, 616, 200, 34, 0, '#e7eef8', '#6a7f9c', 6); box(g, x - 9, 116, 18, 500, 8, lin(g, x - 9, 0, x + 9, 0, ['#fff', '#8fa2bd']), '#5a6d88', 4); circ(g, x, 112, 17, '#ff6f9f', '#a63a62', 5);
      const c = (u, s) => { const m = clamp(this.p + s, 0, 1), f = (a, b) => Math.round(lerp(a, b, m)); return 'rgb(' + f(255, 176) + ',' + f(158, 92) + ',' + f(150, 42) + ')'; };
      for (let i = 0; i < 9; i++) { const y = 566 - i * 47, r = 74 + Math.sin(i / 8 * 3.14) * 46 + i * 5, w = Math.sin(this.a + i * 1.9) * 13; ell(g, x + w, y, r, 32, Math.sin(this.a + i) * .04, c(0, 0), '#7a3f1f', 5); g.save(); g.beginPath(); g.ellipse(x + w, y, r - 4, 28, 0, 0, 6.2832); g.clip(); for (let k = 0; k < 4; k++) { const a = this.a + i * .8 + k * 1.571, z = Math.cos(a); if (z > 0) ell(g, x + w + Math.sin(a) * r * .8, y - 3, 16 * z + 3, 13, 0, c(0, k % 2 ? .28 : -.28)); } g.restore(); ell(g, x + w - r * .3, y - 12, r * .28, 6, 0, 'rgba(255,255,255,.35)'); }
      dongHo(g, this.v);
    }
  };

  // ====== Đập trứng ======
  const trung = {
    ten: 'Đập trứng', goi: ['Gõ nhẹ hai cái cho nứt vỏ', 'mạnh quá là vỡ tung đấy!'], lenh: 'Gõ nhẹ thôi', che: 'go',
    vao() { this.n = 0; this.nut = 0; this.g = 0; this.mo = -1; this.vo = -1; this.moi = .3; this.d = 0; this.lo = []; this.luc = 0; },
    nhan(e) {
      if (e.k !== 'go' || this.mo >= 0 || this.vo >= 0 || this.moi > 0 || this.g > .35 || this.n > 5) return; this.g = 1; this.luc = e.luc;
      if (e.luc > .72) { this.vo = 0; this.d += .3; TV.keu('vo'); TV.rungman(8, .25); khen('Ối, mạnh quá!', '#ff8a1a'); vui('o', 1.4); bao('hut'); TV.hat(CX, 500, 26, { mau: ['#ffd23c', '#fff', '#ffe9b0'], v: 460, r: 10, goc: -1.57, xoe: 1.3 }); }
      else { this.nut++; TV.keu('coc'); bao('danh'); TV.hat(CX, 480, 5, { mau: '#fff', v: 160, r: 4 }); if (this.nut >= 2) { this.mo = 0; this.d += 1; TV.keu('sao'); khen(TV.pick(['Khéo quá!', 'Trứng tròn xoe!', 'Nhẹ nhàng ghê!'])); vui('vui'); bao('dep'); } }
    },
    chay(dt) { this.g = Math.max(0, this.g - dt * 4.5); this.moi -= dt; if (this.mo >= 0) { const m = this.mo; this.mo += dt / .95; if (m < .7 && this.mo >= .7) { this.lo.push([TV.rnd(-105, 105), TV.rnd(-20, 24)]); TV.keu('bep'); } if (this.mo >= 1) this.tiep(); } if (this.vo >= 0) { this.vo += dt / .9; if (this.vo >= 1) this.tiep(); } },
    tiep() { this.mo = this.vo = -1; this.nut = 0; this.n++; this.moi = .22; },
    diem() { return clamp(this.d / 5, 0, 1); }, xong() { return this.n > 5; },
    ve(g) {
      const y = 504; ell(g, CX, 686, 240, 24, 0, 'rgba(120,70,30,.2)'); bat(g, CX, y, 1.8, '#9fdcff'); this.lo.forEach(q => { ell(g, CX + q[0], y + q[1] * .7, 62, 17, 0, 'rgba(255,255,255,.75)', 'rgba(200,190,170,.35)', 2); });
      this.lo.forEach(q => { ell(g, CX + q[0], y + q[1] * .7 - 5, 26, 15, 0, '#ffc21f', '#e08a00', 3); ell(g, CX + q[0] - 7, y + q[1] * .7 - 10, 8, 4, 0, '#fff3b0'); });
      if (this.n < 6 && this.moi < .2) { const a = Math.sin(this.g * 3.14), ey = (this.mo >= 0 ? 392 : 388) + a * 62 * (this.mo >= 0 ? .3 : 1); if (this.vo >= 0) { g.globalAlpha = 1 - this.vo; [[-90, -30, .6], [80, -50, -.5], [-30, 40, 2], [40, 30, 1]].forEach(q => ell(g, CX + q[0] * (1 + this.vo), 440 + q[1] * (1 + this.vo), 30, 20, q[2], '#ffe9d2', '#c79a78', 4)); g.globalAlpha = 1; }
        else { const mo = this.mo >= 0 ? TV.out(this.mo * 1.8) : 0; if (this.mo > .25 && this.mo < .72) { const q = (this.mo - .25) / .47; ell(g, CX, lerp(ey + 10, y, q * q), 26, 28, 0, '#ffc21f', '#e08a00', 4); } [-1, 1].forEach(d => { g.save(); g.translate(CX + d * mo * 46, ey - mo * 26); g.rotate(-d * mo * .75); g.beginPath(); if (mo) { g.moveTo(0, -86); g.lineTo(d * 9, -52); g.lineTo(-d * 5, -18); g.lineTo(d * 9, 16); g.lineTo(-d * 3, 44); g.lineTo(0, 66); } else g.moveTo(0, -86); if (mo) { g.bezierCurveTo(d * 76, 66, d * 80, -20, 0, -86); } else { g.bezierCurveTo(d * 80, -20, d * 76, 66, 0, 66); } g.closePath(); g.fillStyle = lin(g, 0, -86, 0, 66, ['#fff8ee', '#ffdcb8']); g.fill(); if (mo) { g.lineWidth = 5; g.strokeStyle = '#c08a62'; g.lineJoin = 'round'; g.stroke(); } g.restore(); });
          if (!mo) { g.beginPath(); g.moveTo(CX, ey - 86); g.bezierCurveTo(CX + 80, ey - 20, CX + 76, ey + 66, CX, ey + 66); g.bezierCurveTo(CX - 76, ey + 66, CX - 80, ey - 20, CX, ey - 86); g.lineWidth = 5; g.strokeStyle = '#c08a62'; g.stroke(); [-1, 1].forEach(d => { ell(g, CX + d * 19, ey - 6, 6, 8, 0, '#4a2430'); ell(g, CX + d * 34, ey + 10, 9, 5, 0, 'rgba(255,110,140,.45)'); }); g.beginPath(); g.arc(CX, ey + 6, 7, .2, 2.94); g.lineWidth = 3.5; g.strokeStyle = '#4a2430'; g.stroke(); if (this.nut) { g.lineWidth = 5; g.strokeStyle = '#8a5a3a'; g.lineJoin = 'round'; g.beginPath(); [-50, -30, -14, 6, 24, 48].forEach((q, i) => g.lineTo(CX + q, ey + 32 + (i % 2 ? -11 : 9))); g.stroke(); } }
          if (!mo) Tay.ve(g, CX, ey - 74, true); } }
      for (let i = 0; i < 6; i++) ell(g, CX - 125 + i * 50, 122, 13, 17, 0, i < this.n ? '#ffc21f' : 'rgba(255,255,255,.75)', '#fff', 4);
      box(g, 1130, 220, 44, 360, 22, 'rgba(60,35,95,.85)'); box(g, 1138, 228, 28, 96, 13, '#ff6a4d'); box(g, 1138, 330, 28, 242, 13, '#35d07f'); text(g, 'Mạnh', 1184, 276, 24, { align: 'left', fill: '#fff', stroke: '#a03a28' }); text(g, 'Nhẹ', 1184, 450, 26, { align: 'left', fill: '#fff', stroke: '#12804a' }); circ(g, 1152, 572 - clamp(this.luc * this.g * 1.15, 0, 1) * 344, 21, '#ffd02e', '#fff', 5);
    }
  };

  // ====== Món hoàn thành, vẽ để bày đĩa. Gốc ở giữa đáy ======
  function monMi(g, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; ell(g, 0, 4, 190, 22, 0, 'rgba(80,30,60,.18)');
    [[62, -52, .8, .1], [-28, 0, 1, -.03]].forEach(q => { g.save(); g.translate(q[0], q[1]); g.scale(q[2], q[2]); g.rotate(q[3]); g.lineWidth = 5; g.strokeStyle = '#7a4520'; box(g, -150, -34, 300, 34, 10, '#fff1d2', '#7a4520', 5); box(g, -150, -14, 300, 14, 6, '#c98240'); CAU.forEach((m, i) => { box(g, -146 + i * 49, -74, 50, 44 + [10, 26, 14, 32, 12, 22][i], 12, m); }); box(g, -150, -104, 300, 34, 10, '#fff1d2', '#7a4520', 5); g.beginPath(); g.moveTo(-150, -100); g.lineTo(-104, -166); g.quadraticCurveTo(0, -180, 118, -166); g.lineTo(150, -100); g.closePath(); g.fillStyle = lin(g, 0, -176, 0, -100, ['#ffd08a', '#e09a48']); g.fill(); g.stroke(); g.lineWidth = 8; g.strokeStyle = 'rgba(140,76,30,.35)'; g.beginPath(); for (let i = -2; i <= 2; i++) { g.moveTo(i * 48 - 8, -160); g.lineTo(i * 56 + 8, -110); } g.stroke(); g.restore(); });
    [-1, 1].forEach(d => { ell(g, -28 + d * 36, -128, 9, 11, 0, '#4a2430'); circ(g, -31 + d * 36, -132, 3.6, '#fff'); ell(g, -28 + d * 62, -116, 12, 7, 0, 'rgba(255,90,120,.45)'); }); g.beginPath(); g.arc(-28, -122, 10, .2, 2.94); g.lineWidth = 4; g.lineCap = 'round'; g.strokeStyle = '#4a2430'; g.stroke(); g.restore();
  }
  function monCuon(g, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s, s); ell(g, 0, 2, 120, 18, 0, 'rgba(80,30,60,.2)'); [['xalach', -70, -266, 1.1], ['xalach', 64, -270, 1.15], ['xalach', 0, -296, 1.2], ['cachua', -46, -276, 1.05], ['thit', 24, -286, 1.35], ['dualeo', 72, -248, .85], ['thit', -20, -250, 1.3], ['cachua', 44, -240, .95], ['sot', 4, -268, 1.2]].forEach(q => vat(g, q[0], q[1], q[2], q[3]));
    g.lineJoin = 'round'; g.beginPath(); g.moveTo(-122, -262); g.quadraticCurveTo(-60, -208, 0, -212); g.quadraticCurveTo(66, -208, 124, -258); g.lineTo(36, -10); g.quadraticCurveTo(0, 6, -36, -10); g.closePath(); g.fillStyle = lin(g, -120, 0, 120, 0, ['#ffe2ad', '#f7cd8a', '#e6ad5f']); g.fill(); g.lineWidth = 5; g.strokeStyle = '#a4703a'; g.stroke(); [[-60, -216], [-20, -190], [52, -206], [84, -224]].forEach(q => ell(g, q[0], q[1], 12, 7, 0, 'rgba(160,90,40,.35)'));
    g.save(); g.beginPath(); g.moveTo(-92, -166); g.lineTo(90, -166); g.lineTo(38, -4); g.quadraticCurveTo(0, 10, -38, -4); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.clip(); for (let i = -3; i < 4; i++) { g.beginPath(); g.moveTo(i * 40 - 60, -170); g.lineTo(i * 40 - 40, -170); g.lineTo(i * 40 + 44, 10); g.lineTo(i * 40 + 24, 10); g.closePath(); g.fillStyle = '#ff8fb8'; g.fill(); } g.restore(); g.beginPath(); g.moveTo(-92, -166); g.lineTo(90, -166); g.lineTo(38, -4); g.quadraticCurveTo(0, 10, -38, -4); g.closePath(); g.lineWidth = 5; g.strokeStyle = '#b3436f'; g.stroke();
    circ(g, 0, -106, 36, '#fff', '#ff8fb8', 4); [-1, 1].forEach(d => { ell(g, d * 13, -110, 5, 7, 0, '#4a2430'); ell(g, d * 23, -98, 6, 4, 0, 'rgba(255,90,120,.5)'); }); g.beginPath(); g.arc(0, -104, 6, .2, 2.94); g.lineWidth = 3.5; g.lineCap = 'round'; g.strokeStyle = '#4a2430'; g.stroke(); g.restore();
  }
  // Đồ trang trí đĩa
  const TRANG = ['hoa', 'tim', 'dau', 'co', 'la'];
  function trang(g, k, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round';
    if (k === 'hoa') { for (let i = 0; i < 6; i++) ell(g, Math.cos(i * 1.047) * 17, Math.sin(i * 1.047) * 17, 13, 11, i * 1.047, '#fff', '#e08ab0', 3); circ(g, 0, 0, 10, '#ffd02e', '#d99a00', 3); }
    else if (k === 'tim') { g.beginPath(); g.moveTo(0, 24); g.bezierCurveTo(-42, -4, -22, -34, 0, -12); g.bezierCurveTo(22, -34, 42, -4, 0, 24); g.fillStyle = '#ff5a7f'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#b3234f'; g.stroke(); ell(g, -11, -8, 6, 4, -.6, 'rgba(255,255,255,.7)'); }
    else if (k === 'dau') TV.drawLayer(g, TV.layer('daunho', 48, 52, veDauNho), -30, -34, 1.25);
    else if (k === 'co') { box(g, -3, -44, 6, 70, 3, '#fff', '#a4624e', 3); g.beginPath(); g.moveTo(3, -44); g.lineTo(42, -30); g.lineTo(3, -14); g.closePath(); g.fillStyle = '#46aef7'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#1f6fb0'; g.stroke(); TV.star(g, 14, -29, 7, '#ffd02e'); }
    else { [-.7, 0, .7].forEach(a => { g.save(); g.rotate(a); ell(g, 0, -17, 10, 20, 0, '#6fd06a', '#2f8f3f', 3); g.restore(); }); }
    g.restore();
  }
  Object.assign(B.buoc, { thai: thai, kem: kem, lat: lat, rac: rac, bao: bao1, mau: mau, xep: xep, catdoi: catdoi, nhao: nhao, can: can, quay: quay, trung: trung });
  B.Tay = Tay; B.TRANG = TRANG; B.trang = trang; B.CAU = CAU;
  B.mon = { mi: monMi, cuon: monCuon, cup(g, x, y, s) { cupcake(g, x, y, s * .92, 120, true); } };
})();
