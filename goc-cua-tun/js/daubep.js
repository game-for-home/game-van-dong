/* ĐẦU BẾP NHÍ TŨN: sổ món, chạy từng bước nấu, bày đĩa, chụp ảnh, chấm sao, mở khoá trang phục */
(function () {
  'use strict';
  const TV = window.TV, W = TV.W, H = TV.H, circ = TV.circ, ell = TV.ell, box = TV.box, text = TV.text, lin = TV.lin, clamp = TV.clamp, lerp = TV.lerp;
  const B = TV.bep, CX = B.CX, GIAY = 15;
  const MON = [
    { id: 'mi', ten: 'Bánh mì phô mai cầu vồng', buoc: [['bao'], ['mau'], ['xep', { kieu: 'mi' }], ['lat', { kieu: 'mi' }], ['catdoi']] },
    { id: 'cuon', ten: 'Bánh cuộn thịt nướng', buoc: [['nhao'], ['can'], ['lat', { kieu: 'bot' }], ['thai', { qua: ['cachua', 'dualeo'] }], ['quay'], ['xep', { kieu: 'cuon' }]] },
    { id: 'cup', ten: 'Cupcake dâu tây', buoc: [['trung'], ['thai', { qua: ['dau', 'chuoi'] }], ['kem'], ['lat', { kieu: 'banh' }], ['rac']] }
  ];
  // Trang phục: [tên, màu, số món đạt từ 2 sao để mở]
  const DO = [['Hồng dâu', null, 0], ['Xanh biển', ['#3f9bfa', '#8fcbff', '#ff8a3c'], 1], ['Vàng nắng', ['#ffb41f', '#ffe07a', '#ff5a7f'], 2], ['Tím nho', ['#9560ea', '#cda8ff', '#ffd02e'], 3]];
  let luu = { sao: {}, vuong: {}, ao: 0 };
  try { const d = JSON.parse(localStorage.getItem('tun-bep')); if (d && d.sao && d.vuong) luu = d; } catch (e) {}
  const ghi = () => { try { localStorage.setItem('tun-bep', JSON.stringify(luu)); } catch (e) {} };
  const soMo = () => MON.filter(m => luu.sao[m.id] >= 2).length, moDo = i => soMo() >= DO[i][2], ao = () => DO[luu.ao] && moDo(luu.ao) ? DO[luu.ao][1] : null;
  const tun = (g, x, y, s, o) => TV.nguoi(g, x, y, s, Object.assign({ ai: 'tun', mu: 'bep', mauAo: ao() }, o));

  // ====== Sổ món ======
  let iM = 0, hoi = false, iH = 0;
  TV.canh.sobep = {
    vao() { hoi = false; TV.am.choi('bep'); if (iM > 2) iM = 0; },
    che: () => ({ m: 'menu', chu: hoi ? 'Chọn cách nấu' : 'Chọn món để nấu' }),
    dangChoi: () => false,
    nhan(e) {
      const ok = e.k === 'ok' || e.k === 'vung', d = e.k === 'trai' ? -1 : e.k === 'phai' ? 1 : 0;
      if (hoi) { if (d) { iH = 1 - iH; TV.keu('chon'); } if (ok) { if (e.nut !== undefined) iH = e.nut; TV.keu('ok'); TV.di('daubep', { mon: iM, kho: iH === 1 }); } return; }
      if (d) { iM = (iM + d + 5) % 5; TV.keu('chon'); } if (e.k === 'xuong' && iM < 3) { iM = 3; TV.keu('chon'); } if (e.k === 'len' && iM > 2) { iM = 0; TV.keu('chon'); }
      if (!ok) return; if (e.nut !== undefined) iM = e.nut; TV.keu('ok');
      if (iM === 4) return TV.di('sanh');
      if (iM === 3) { do { luu.ao = (luu.ao + 1) % DO.length; } while (!moDo(luu.ao)); ghi(); if (soMo() < 3) TV.khen(soMo() ? 'Thêm món 2 sao để mở áo mới!' : 'Nấu được 2 sao sẽ mở áo mới!', 640, 560, { size: 36, stroke: '#8a4fd0', d: 1.6 }); return; }
      if (luu.sao[MON[iM].id] === 3) { hoi = true; iH = 0; } else TV.di('daubep', { mon: iM });
    },
    vung(x, y) {
      if (hoi) return y > 380 && y < 480 && x > 300 && x < 980 ? { k: 'ok', nut: x < 640 ? 0 : 1 } : null;
      if (y > 130 && y < 560) { const i = Math.floor((x - 258) / 336); return i >= 0 && i < 3 ? { k: 'ok', nut: i } : null; }
      return y > 600 ? x > 380 && x < 740 ? { k: 'ok', nut: 3 } : x > 760 && x < 1060 ? { k: 'ok', nut: 4 } : null : null;
    },
    chay() {},
    ve(g) {
      TV.drawLayer(g, TV.layer('bepnen', W, H, veNen), 0, 0); text(g, 'Hôm nay Tũn nấu gì?', 760, 72, 68, { fill: '#fff', stroke: '#ff4f8b' }); tun(g, 128, 690, 1.75, { mat: 'vui', vung: 2.3 + Math.sin(TV.t * 4) * .15 });
      MON.forEach((m, i) => { const on = iM === i, x = 262 + i * 336, y = 140 + (on ? Math.sin(TV.t * 4) * 4 - 6 : 0); box(g, x, y + 10, 316, 410, 40, on ? '#d98a00' : 'rgba(120,60,90,.28)'); box(g, x, y, 316, 410, 40, '#fffaf0', on ? '#ffd02e' : '#fff', 9); box(g, x + 16, y + 16, 284, 262, 28, ['#ffe9b8', '#d9f3c9', '#ffdbe8'][i]); ell(g, x + 158, y + 246, 126, 20, 0, '#fff', '#dcc8e0', 4); B.mon[m.id](g, x + 158, y + 244, [.66, .66, .5][i]); text(g, m.ten, x + 158, y + 312, 33, { fill: '#ff4f8b', max: 290 }); const s = luu.sao[m.id] || 0; for (let k = 0; k < 3; k++) TV.star(g, x + 102 + k * 56, y + 365, 23, k < s ? '#ffd02e' : '#eadff0', k < s ? '#d98a00' : '#d3c3de', 6); if (luu.vuong[m.id]) vuong(g, x + 278, y + 34); });
      TV.btn(g, 380, 612, 360, 66, 'Trang phục: ' + DO[moDo(luu.ao) ? luu.ao : 0][0], iM === 3, { size: 28 }); TV.btn(g, 764, 612, 290, 66, 'Về góc chơi', iM === 4, { size: 28 });
    },
    veTren(g) {
      if (!hoi) return; g.fillStyle = 'rgba(50,25,85,.6)'; g.fillRect(0, 0, W, H); box(g, 260, 190, 760, 320, 50, '#fffaf0', '#ffd02e', 9); text(g, 'Món này con giỏi rồi!', 640, 252, 54, { fill: '#ff4f8b' }); text(g, 'Thử nấu không cần nhắc để lấy vương miện nhé?', 640, 318, 32); TV.btn(g, 310, 392, 320, 76, 'Nấu như cũ', iH === 0); TV.btn(g, 650, 392, 320, 76, 'Thử thách', iH === 1);
    }
  };
  function vuong(g, x, y) { g.save(); g.translate(x, y); g.beginPath(); g.moveTo(-28, 18); g.lineTo(-32, -14); g.lineTo(-13, 0); g.lineTo(0, -24); g.lineTo(13, 0); g.lineTo(32, -14); g.lineTo(28, 18); g.closePath(); g.lineJoin = 'round'; g.lineWidth = 7; g.strokeStyle = '#b56a00'; g.stroke(); g.fillStyle = '#ffd02e'; g.fill(); [[-32, -14], [0, -24], [32, -14]].forEach(q => circ(g, q[0], q[1], 5, '#ff5a7f', '#fff', 2)); g.restore(); }

  // ====== Nấu ======
  let mon, kho, b, S, pha, phaT, con, saoBuoc, mat, matT, nut, dem, lacT, moMoi, tong;
  const kheo = { x: 0, dich: 0, lai: 0, pos: false }; let bayI, doTrang, roiT, anh, anhT, nhay;
  B.vui = (m, t) => { mat = m; matT = t || .9; };
  const tg = () => S.tg || GIAY;
  function mo(i) { b = i; S = B.buoc[mon.buoc[i][0]]; pha = 'the'; phaT = 0; con = tg(); dem = 0; B.vui('thuong', 0); S.vao(mon.buoc[i][1] || {}); }
  const bao = k => TV.noi.phanHoi(-1, k);

  TV.canh.daubep = {
    vao(o) { this.o = { mon: o.mon || 0, kho: !!o.kho }; mon = MON[this.o.mon]; kho = this.o.kho; saoBuoc = []; nut = 0; lacT = 0; anh = null; doTrang = []; TV.am.choi('bep', true); mo(0); },
    che() { return pha === 'kq' ? { m: 'menu', chu: 'Chọn trên tivi' } : pha === 'bay' ? { m: 'tha', viec: 'Bày đĩa thật xinh!' } : pha === 'chup' ? { m: 'tha', viec: anh ? 'Đẹp quá!' : 'Chụp ảnh món ăn!', nut: 'CHỤP', cho: anh ? 1 : 0 } : { m: S.che, cho: pha !== 'choi' ? 1 : 0, viec: S.ten, lam: mon.buoc[b][0] }; },
    dangChoi: () => pha !== 'kq',
    vung: (x, y) => pha === 'kq' && y > 600 ? { k: 'ok', nut: x < 640 ? 0 : 1 } : { k: 'ok' },
    nhan(e) {
      if (pha === 'kq') { if (phaT < 2.4) return; if (e.k === 'trai' || e.k === 'phai') { nut = 1 - nut; TV.keu('chon'); } if (e.k === 'ok') { if (e.nut !== undefined) nut = e.nut; TV.keu('ok'); if (nut) TV.di('sobep'); else TV.di('daubep', this.o); } return; }
      if (pha === 'the') { if (e.k === 'ok' && phaT > .5) phaT = Math.max(phaT, 3.4); return; }
      const tha = pha === 'bay' || pha === 'chup', c = tha ? 'tha' : S.che;
      if (e.k === 'trai' || e.k === 'phai') { if (c === 'tha') return; e = { k: 'ok' }; }
      if (e.k === 'ok' || e.k === 'len' || e.k === 'xuong') e = c === 'khuay' ? { k: 'khuay', them: .42 } : c === 'lac' ? { k: 'lac', them: .4 } : c === 'go' ? { k: 'go', luc: .4 } : { k: c };
      if (tha) {
        B.Tay.nhan(kheo, e); if (e.k !== 'tha') return;
        if (pha === 'bay' && roiT < 0 && bayI < B.TRANG.length && phaT > .6) { roiT = 0; TV.keu('tung'); }
        if (pha === 'chup' && !anh && phaT > .8) chup(); return;
      }
      if (pha === 'choi') S.nhan(e);
    },
    chay(dt) {
      phaT += dt; matT -= dt; if (matT <= 0) mat = 'thuong';
      if (pha === 'the') { if (phaT > 3.4) { pha = 'choi'; phaT = 0; TV.am.choi('bep', true); S.vao(mon.buoc[b][1] || {}); TV.keu('bat'); B.khen('Bắt đầu!', null, 300); bao('nhac'); } }
      else if (pha === 'choi') {
        const c = Math.ceil(con); con -= dt; if (con < 3 && Math.ceil(con) !== c && con > 0) TV.keu('dem'); S.chay(dt);
        if (con <= 0 || (S.xong && S.xong())) { con = Math.max(0, con); const d = S.diem(); saoBuoc[b] = d >= .75 ? 3 : d >= .4 ? 2 : 1; pha = 'xong'; phaT = 0; TV.keu(saoBuoc[b] > 1 ? 'diem' : 'hut'); B.vui(saoBuoc[b] > 1 ? 'vui' : 'o', 9); bao(saoBuoc[b] > 1 ? 'diem' : 'danh'); if (saoBuoc[b] > 1) TV.hat(CX, 330, 26, { k: 'sao', v: 420, r: 9 }); }
      } else if (pha === 'xong') { if (phaT > 2.5) { if (b < mon.buoc.length - 1) mo(b + 1); else { pha = 'bay'; phaT = 0; B.Tay.dat(kheo); bayI = 0; roiT = -1; TV.keu('vao'); B.khen('Bày đĩa nào!', null, 140); } } }
      else if (pha === 'bay') {
        B.Tay.chay(kheo, dt); if (roiT >= 0) { roiT += dt / .3; if (roiT >= 1) { doTrang.push({ k: B.TRANG[bayI], x: kheo.tx }); bayI++; roiT = -1; TV.keu('dat'); TV.hat(CX + kheo.tx * 290, yDia(kheo.tx), 10, { k: 'sao', v: 220, r: 6 }); phaT = Math.max(1, Math.min(phaT, 14)); } } else kheo.tx = kheo.x;
        if ((bayI >= B.TRANG.length && roiT < 0) || phaT > 22) { pha = 'chup'; phaT = 0; B.Tay.dat(kheo); kheo.x = -.6; anh = null; }
      } else if (pha === 'chup') { B.Tay.chay(kheo, dt); if (!anh && phaT > 12) chup(); if (anh) { nhay -= dt; anhT += dt; if (anhT > 2.2) xongMon(); } }
      else { lacT -= dt; if (tong > 1 && lacT < 0) { lacT = TV.rnd(.6, 1.2); if (phaT < 24) TV.phaohoa(); } if (phaT < 7 && Math.random() < dt * 9) TV.giay(4); }
    },
    ve(g) {
      TV.drawLayer(g, TV.layer('bepnen', W, H, veNen), 0, 0);
      if (pha === 'bay' || pha === 'chup') return veBay(g); if (pha === 'kq') return veKq(g);
      if (pha !== 'the' || phaT > 3) S.ve(g); veBen(g); veHud(g);
    },
    veTren(g) {
      if (pha === 'the') veThe(g);
      if (pha === 'xong') { const s = saoBuoc[b], k = TV.back(phaT / .35); g.save(); g.translate(CX, 340); g.scale(k, k); box(g, -300, -130, 600, 262, 46, '#fffaf0', '#ffd02e', 9); text(g, ['', 'Để Thỏ Bông sửa giúp nhé!', 'Giỏi lắm!', 'Tuyệt cú mèo!'][s], 0, -78, s === 1 ? 44 : 58, { fill: s === 1 ? '#6b5bd6' : '#ff4f8b' }); TV.baSao(g, 0, 34, 50, s, phaT - .3); g.restore(); }
    }
  };
  function chup() {
    const w = 720, h = 540, x = CX - 60 + kheo.x * 180 - w / 2, y = 108, c = document.createElement('canvas'); c.width = w * 1.4; c.height = h * 1.4; const g = c.getContext('2d'); g.scale(1.4, 1.4); g.translate(-x, -y);
    TV.drawLayer(g, TV.layer('bepnen', W, H, veNen), 0, 0); veMon(g, 'vui'); anh = c; anhT = 0; nhay = .35; TV.keu('chup'); bao('dep');
  }
  function xongMon() {
    const tb = saoBuoc.reduce((a, q) => a + q, 0) / saoBuoc.length; tong = tb >= 2.55 ? 3 : tb >= 1.75 ? 2 : 1; const cu = soMo(); luu.sao[mon.id] = Math.max(luu.sao[mon.id] || 0, tong); if (kho && tong === 3) luu.vuong[mon.id] = 1; moMoi = soMo() > cu ? DO[soMo()] : null; if (moMoi) luu.ao = soMo(); ghi();
    pha = 'kq'; phaT = 0; nut = 1; lacT = 1; TV.am.choi(mon.id === 'cup' ? 'sinhnhat' : 'menu', true); TV.keu('vao'); bao('thang');
  }
  const yDia = x => 560 + Math.sqrt(Math.max(0, 1 - x * x)) * 62;
  function veMon(g, m) {
    tun(g, CX - 270, 462, 1.45, { mat: m, vung: 2.4, tay: .9, nhin: .6 }); TV.drawLayer(g, TV.layer('bepban', W, 374, k => { k.translate(0, -346); veBan(k); }), 0, 346);
    ell(g, CX, 590, 350, 92, 0, 'rgba(90,40,60,.16)'); ell(g, CX, 576, 340, 90, 0, '#ffffff', '#ffb3cb', 9); ell(g, CX, 570, 250, 60, 0, '#fff5f9', '#f3dbe6', 4); B.mon[mon.id](g, CX, 588, mon.id === 'mi' ? 1.12 : 1.05); doTrang.forEach(q => B.trang(g, q.k, CX + q.x * 300, yDia(q.x), 1.25));
  }
  function veBay(g) {
    veMon(g, pha === 'chup' ? 'vui' : mat);
    if (pha === 'bay') {
      if (bayI < 5) { const x = CX + kheo.tx * 300, y = roiT >= 0 ? lerp(190, yDia(kheo.tx), roiT * roiT) : 190; g.save(); g.setLineDash([12, 9]); ell(g, x, yDia(kheo.tx) + 4, 46, 20, 0, 'rgba(255,255,255,.5)', '#ff4f8b', 5); g.restore(); B.trang(g, B.TRANG[bayI], x, y, 1.6); if (roiT < 0) B.Tay.ve(g, x, 160, true); }
      box(g, 1058, 200, 190, 330, 34, 'rgba(255,250,240,.94)', '#ff8fb8', 6); text(g, 'Trang trí', 1153, 232, 30, { fill: '#ff4f8b' }); B.TRANG.forEach((k, i) => { g.globalAlpha = i < bayI ? .25 : 1; B.trang(g, k, 1108 + (i % 2) * 88, 296 + (i / 2 | 0) * 84, i === bayI ? 1.35 + Math.sin(TV.t * 6) * .1 : 1.05); g.globalAlpha = 1; });
      theNho(g, 'tha', 'Nghiêng rồi thả');
    } else {
      const x = CX - 60 + kheo.x * 180, w = 720, h = 540, y = 108; if (!anh) { g.fillStyle = 'rgba(40,20,70,.5)'; g.beginPath(); g.rect(0, 0, W, H); g.rect(x - w / 2, y + h, w, -h); g.fill('evenodd'); g.lineWidth = 8; g.strokeStyle = '#fff'; g.lineCap = 'round'; [[-1, 0], [1, 0], [-1, 1], [1, 1]].forEach(q => { const px = x + q[0] * w / 2, py = y + q[1] * h, d = q[1] ? -1 : 1; g.beginPath(); g.moveTo(px - q[0] * 56, py); g.lineTo(px, py); g.lineTo(px, py + d * 56); g.stroke(); }); text(g, 'Nghiêng để ngắm, rồi thả để chụp!', W / 2, 56, 50, { fill: '#fff', stroke: '#ff4f8b' }); }
      else { const k = TV.back((anhT - .2) / .5); if (anhT > .2) { g.fillStyle = 'rgba(40,20,70,.55)'; g.fillRect(0, 0, W, H); theAnh(g, W / 2, 360, 1.02 * k, -.05); } if (nhay > 0) { g.globalAlpha = nhay / .35; g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; } }
    }
  }
  function theAnh(g, x, y, s, r) { g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); box(g, -282, -232, 564, 500, 14, 'rgba(60,20,70,.25)'); box(g, -286, -240, 572, 500, 14, '#fff'); if (anh) g.drawImage(anh, -260, -214, 520, 390); text(g, mon.ten, 0, 216, 38, { fill: '#8a4fd0', max: 510 }); g.restore(); }
  function veKq(g) {
    g.fillStyle = 'rgba(255,240,248,.5)'; g.fillRect(0, 0, W, H); text(g, ['', 'Nấu xong rồi!', 'Ngon tuyệt!', 'Bếp trưởng nhí!'][tong], 640, 66, 84 * TV.back(phaT / .5), { fill: '#fff', stroke: '#ff4f8b' }); theAnh(g, 330, 352, .86, -.05);
    box(g, 640, 130, 600, 440, 44, '#fffaf0', '#ffd02e', 9); TV.baSao(g, 940, 200, 52, tong, phaT - .6); const n = mon.buoc.length, h = Math.min(56, 290 / n); mon.buoc.forEach((q, i) => { const y = 296 + i * h; if (i % 2 === 0) box(g, 660, y - h / 2, 560, h, 16, '#ffeaf2'); text(g, B.buoc[q[0]].ten, 684, y, 30, { align: 'left', max: 370 }); for (let k = 0; k < 3; k++) TV.star(g, 1100 + k * 44, y, 17, k < saoBuoc[i] ? '#ffd02e' : '#eadff0', k < saoBuoc[i] ? '#d98a00' : '#d3c3de', 5); });
    if (moMoi && phaT > 1.8) { const k = TV.back((phaT - 1.8) / .4); g.save(); g.translate(330, 640); g.scale(k, k); box(g, -230, -34, 460, 68, 34, '#8a4fd0', '#fff', 5); text(g, 'Áo mới: ' + moMoi[0] + '!', 0, 0, 34, { fill: '#ffe14d' }); g.restore(); }
    if (phaT > 2.4) { TV.btn(g, 640, 606, 290, 72, 'Nấu lại', nut === 0); TV.btn(g, 950, 606, 290, 72, 'Về sổ món', nut === 1); }
  }
  // Cột trái: động tác cần làm và bạn phụ bếp Thỏ Bông
  function theNho(g, che, lenh) { box(g, 18, 128, 214, 262, 34, 'rgba(255,250,240,.94)', '#ff8fb8', 6); TV.mauDt(g, 125, 236, .98, che); text(g, lenh, 125, 358, 29, { fill: '#ff4f8b', max: 192 }); }
  function veBen(g) { if (!B.an) theNho(g, S.che, S.lenh); TV.nguoi(g, 122, 694, 1.2, { ai: 'tho', mu: 'bep', mat: mat, vung: mat === 'vui' ? 2.4 : .7, tay: mat === 'vui' ? 2.4 : mat === 'o' ? 1.9 : undefined, nhin: .8, nhay: mat === 'vui' ? Math.abs(Math.sin(TV.t * 8)) * 14 : 0 }); }
  function veHud(g) {
    const n = mon.buoc.length, x0 = CX - (n - 1) * 39; box(g, x0 - 44, 18, (n - 1) * 78 + 88, 58, 29, 'rgba(60,35,95,.82)'); mon.buoc.forEach((q, i) => { const x = x0 + i * 78, s = saoBuoc[i]; if (s) { circ(g, x, 47, 21, '#35d07f'); text(g, String(s), x - 5, 47, 25, { fill: '#fff' }); TV.star(g, x + 9, 45, 7, '#ffe14d'); } else { circ(g, x, 47, i === b ? 27 : 18, i === b ? '#ffd02e' : 'rgba(255,255,255,.3)', i === b ? '#fff' : null, 5); text(g, String(i + 1), x, 47, i === b ? 33 : 23, { fill: i === b ? '#5b3200' : '#fff' }); } });
    const f = clamp(con / tg(), 0, 1), x = 1214, y = 64, het = con < 4 && pha === 'choi'; circ(g, x, y, 48, '#fff', het ? '#ff3b5c' : '#8a5fd0', 6); g.beginPath(); g.moveTo(x, y); g.arc(x, y, 42, -Math.PI / 2, -Math.PI / 2 + f * 6.2832); g.closePath(); g.fillStyle = het ? '#ffb0bf' : '#d9c8ff'; g.fill(); text(g, String(Math.ceil(con)), x, y, 48, { fill: het ? '#e0214a' : '#5b3a78' });
    if (pha !== 'the') { const d = S.diem(); box(g, 20, 24, 300, 46, 23, 'rgba(60,35,95,.85)'); if (d > .02) box(g, 26, 30, Math.max(34, 288 * d), 34, 17, d >= .75 ? '#ffd02e' : '#ff8fb8'); [.4, .75].forEach(m => TV.star(g, 26 + 288 * m, 47, 17, d >= m ? '#fff36b' : '#8f7aad', '#4a2c6e', 5)); }
    if (kho) vuong(g, 356, 48);
  }
  function veThe(g) {
    const ra = clamp((phaT - 3) / .4, 0, 1), k = TV.back(phaT / .35), x = lerp(-900, CX, TV.out(phaT / .4)) + ra * ra * 1300; g.save(); g.translate(x, 360); g.scale(k, 1); box(g, -430, -190, 860, 380, 52, '#fffaf0', '#ff8fb8', 10); box(g, -120, -222, 240, 62, 31, '#ff4f8b'); text(g, 'Bước ' + (b + 1) + ' / ' + mon.buoc.length, 0, -191, 36, { fill: '#fff' });
    if (kho) { vuong(g, 0, -90); text(g, S.ten, 0, 10, 68, { fill: '#ff4f8b', max: 780 }); text(g, 'Con còn nhớ cách làm không?', 0, 96, 38); }
    else { TV.mauDt(g, -276, 8, 1.32, S.che); text(g, S.ten, 124, -72, 56, { fill: '#ff4f8b', max: 540 }); text(g, S.goi[0], 124, 14, 38, { max: 540 }); text(g, S.goi[1], 124, 68, 38, { max: 540 }); } g.restore();
  }
  // ====== Nền bếp ======
  function veBan(g) {
    g.fillStyle = '#fff6df'; g.fillRect(0, 360, W, H - 360); const vx = CX, vy = -420; g.fillStyle = 'rgba(255,190,120,.26)'; for (let i = -16; i < 16; i += 2) { g.beginPath(); [[i, 360], [i + 1, 360], [i + 1, 720], [i, 720]].forEach(q => g.lineTo(vx + q[0] * 62 * (q[1] - vy) / 780, q[1])); g.closePath(); g.fill(); } let y = 360; for (let i = 0; i < 9; i++) { const h = 26 + i * 6; if (i % 2 === 0) g.fillRect(0, y, W, h); y += h; }
    g.fillStyle = lin(g, 0, 346, 0, 372, ['#fff', '#f1cfa4']); g.fillRect(0, 346, W, 24); g.fillStyle = 'rgba(150,90,40,.25)'; g.fillRect(0, 370, W, 5);
  }
  function veNen(g) {
    g.fillStyle = lin(g, 0, 0, 0, 360, ['#bfeee2', '#e6f8e4']); g.fillRect(0, 0, W, 360); for (let y = 0; y < 6; y++) for (let x = 0; x < 17; x++) if ((x + y) % 2) box(g, x * 80 - 40, y * 62, 74, 56, 8, 'rgba(255,255,255,.42)');
    box(g, 380, 96, 210, 170, 22, '#fff', '#e3a6bd', 6); g.save(); TV.rr(g, 393, 109, 184, 144, 12); g.clip(); g.fillStyle = lin(g, 0, 110, 0, 250, ['#8fd8ff', '#e3f8ff']); g.fillRect(393, 109, 184, 144); circ(g, 540, 146, 20, '#ffe14d'); ell(g, 430, 262, 84, 46, 0, '#8fdc85'); ell(g, 540, 268, 92, 46, 0, '#6fcb73'); g.restore(); g.fillStyle = '#fff'; g.fillRect(481, 109, 9, 144); for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(395 + i * 36, 102, 18, 0, Math.PI); g.fillStyle = i % 2 ? '#fff' : '#ff8fb8'; g.fill(); }
    box(g, 850, 204, 300, 16, 8, '#d79a5c', '#a06a35', 4); [['#ffb3cb', 876], ['#b9e4ff', 944], ['#ffe08a', 1012], ['#c9f0b0', 1080]].forEach(q => { box(g, q[1], 146, 46, 58, 12, q[0], 'rgba(120,70,110,.45)', 4); box(g, q[1] + 4, 133, 38, 17, 7, '#ff6f9f', 'rgba(120,40,80,.55)', 3); TV.star(g, q[1] + 23, 178, 10, '#fff'); });
    veBan(g);
  }
  TV.canh.daubep.dat = (p, o) => { if (p === 'choi') { phaT = 9; } }; // dùng khi thử nghiệm: bỏ qua thẻ hướng dẫn
  TV.canh.daubep.xem = () => ({ pha: pha, b: b, sao: saoBuoc.slice(), che: S.che, S: S, tong: tong, mon: mon.id });
  Object.defineProperty(B, 'an', { get: () => !!kho && pha !== 'bay' });
})();
