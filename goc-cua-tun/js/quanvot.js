/* QUẦN VỢT SIÊU ĐẲNG */
(function () {
  'use strict';
  const TV = window.TV, W = TV.W, H = TV.H, circ = TV.circ, ell = TV.ell, box = TV.box, text = TV.text, lin = TV.lin, clamp = TV.clamp, lerp = TV.lerp;
  // ---------- máy quay phối cảnh ----------
  const CY = 13, CZ = -30, TH = .4, FO = 1650, OY = 366, st = Math.sin(TH), ct = Math.cos(TH);
  function chieu(x, y, z) { const dy = y - CY, dz = z - CZ, zc = dz * ct - dy * st, yc = dy * ct + dz * st, k = FO / zc; return { x: W / 2 + x * k, y: OY - yc * k, k: k }; }
  const DAI = 10, RONG = 6, LUOI = 1.15, DUNG = 9.5;
  const MUC = {
    de: { ten: 'Dễ', T: 2.05, giam: .03, som: .55, tre: .34, truot: .17, them: .045, lua: .82 },
    vua: { ten: 'Vừa', T: 1.7, giam: .035, som: .42, tre: .28, truot: .07, them: .025, lua: .7 },
    kho: { ten: 'Khó', T: 1.28, giam: .035, som: .34, tre: .22, truot: .02, them: .01, lua: .5 },
    hai: { ten: '2 người', T: 1.85, giam: .04, som: .46, tre: .3 }
  };
  const DICH = 5, DAY = 4;
  let pl, muc, hai, pha, phaT, giao, bong, luot, daiNhat, coVu, ketqua, nut, dem, vet, dapLua;

  function nguoiChoi(i, ai, may) { return { i: i, ai: ai, may: may, x: 0, dich: 0, ben: i ? -1 : 1, z: i ? DUNG : -DUNG, diem: 0, nl: 0, sao: false, huong: 0, vt: -1, vd: .42, cho: null, hut: 0, run: 0, chay: false, khoa: 0, vui: 0, buon: 0 }; }

  // ---------- quả bóng ----------
  function danh(p, luc, huong, dep) {
    const q = pl[1 - p.i], tuGiao = pha === 'giao', dap = !tuGiao && p.sao && luc >= .66;
    const s = p.z < 0 ? 1 : -1;
    let x = Math.abs(huong) < .12 ? TV.rnd(-1.3, 1.3) : huong * 4.4 + TV.rnd(-.4, .4);
    if (p.may) x = TV.rnd(-3.6, 3.6);
    x = clamp(x, -4.7, 4.7);
    const p0 = { x: p.x + p.ben * .8, y: 1.15, z: p.z + s * .3 };
    if (bong && pha === 'bay') { const b = viTri(bong.t); p0.x = b.x; p0.y = Math.max(.5, b.y); p0.z = b.z; }
    const b = { x: lerp(p0.x, x, .8), z: s * TV.rnd(5.4, 6.8) };
    let T = Math.max(muc.T * .72, muc.T - luot * muc.giam);
    if (tuGiao) T *= 1.08;
    if (dap) T *= .66; else T *= 1.06 - luc * .12;
    if (!q.may && q.hut >= 2 && !hai) T += .3; // bé hụt liên tiếp thì bóng chậm lại
    bong = { t: 0, T: T, p0: p0, b: b, p1: { x: clamp(x, -5, 5), z: q.z + (q.z > 0 ? -.2 : .2) }, H: dap ? .9 : 2.5, dap: dap, den: q, nay: false, xong: false };
    q.dich = bong.p1.x - q.ben * .8; q.cho = null; q.khoa = 0;
    p.dich = 0; luot++; daiNhat = Math.max(daiNhat, luot); vet = [];
    const m = chieu(p0.x, p0.y, p0.z);
    if (dap) {
      p.sao = false; p.nl = 0; dapLua++; TV.keu('dap'); TV.rungman(9, .35); coVu = 1;
      TV.khen('ĐẬP BÓNG LỬA!', W / 2, 250, { size: 84, fill: '#ffe14d', stroke: '#e8391d', d: 1.2, cho: 'g' });
      TV.hat(m.x, m.y, 34, { mau: ['#ffdf4d', '#ff8a1a', '#ff3d1a'], v: 460, r: 9, g: 60 }); bao(p, 'dap');
    } else {
      TV.keu(dep ? 'danhhay' : 'danh'); TV.hat(m.x, m.y, dep ? 16 : 8, { mau: ['#fff', '#fff27a'], v: 240, r: 5, k: dep ? 'sao' : 'tron' });
      if (!p.may) bao(p, dep ? 'dep' : 'danh');
    }
    if (!tuGiao && !dap && !p.may) {
      p.hut = 0; p.nl = Math.min(DAY, p.nl + (dep ? 2 : 1));
      if (p.nl >= DAY && !p.sao) { p.sao = true; TV.keu('sao'); TV.khen('Có sao! Vung thật mạnh!', m.x, m.y - 190, { size: 42, fill: '#fff', stroke: '#e88a00', d: 1.6, cho: 's' + p.i }); }
      else if (dep) TV.khen(TV.pick(['Tuyệt vời!', 'Siêu quá!', 'Quá đẹp!']), m.x, m.y - 150, { size: 46, cho: 's' + p.i });
    }
    pha = 'bay';
    if (q.may) { // rô-bốt tính trước lượt đỡ của mình
      let t = muc.truot + luot * muc.them + Math.abs(x) * (muc === MUC.kho ? .012 : .025) + (dep ? .05 : 0); if (dap) t = muc.lua; if (luot <= 1) t *= .4;
      q.truot = Math.random() < Math.min(.85, t);
    }
  }
  function viTri(t) {
    const o = bong, u = t / o.T, B = .66, R = .26;
    if (u < B) { const s = u / B; return { x: lerp(o.p0.x, o.b.x, s), z: lerp(o.p0.z, o.b.z, s), y: lerp(o.p0.y, R, s) + 4 * o.H * s * (1 - s) }; }
    const s = (u - B) / (1 - B), v = s / 1.75, h = o.dap ? 1.3 : 1.2;
    return { x: o.b.x + (o.p1.x - o.b.x) * s, z: o.b.z + (o.p1.z - o.b.z) * s, y: R + 4 * h * v * (1 - v) };
  }
  function vung(p, luc, huong) {
    if (p.khoa > 0 || p.cho) return;
    p.huong = huong;
    if (pha === 'giao' && giao === p.i && phaT > .35) { p.vt = 0; p.vd = .42; p.cho = { t: .18, luc: luc, h: huong, giao: true }; TV.keu('vut'); return; }
    TV.keu('vut');
    if (pha !== 'bay' || bong.den !== p) { p.vt = 0; p.vd = .42; p.khoa = .3; return; }
    const r = bong.t - bong.T;
    if (r < -muc.som) {
      p.vt = 0; p.vd = .42; p.khoa = .28;
      if (bong.t > .35) { const m = chieu(p.x, 3.4, p.z); TV.khen('Chờ bóng tới nhé!', m.x, m.y, { size: 34, fill: '#fff', stroke: '#6b5bd6', cho: 's' + p.i, d: .8 }); }
      return;
    }
    const dep = Math.abs(r + .08) < (hai ? .15 : .19);
    if (r < -.1) { const k = -r - .04; p.vd = Math.max(.42, k / .46); p.vt = 0; p.cho = { t: k, luc: luc, h: huong, dep: dep }; }
    else { p.vd = .42; p.vt = .42 * .4; danh(p, luc, huong, dep); }
  }
  function bao(p, k) { if (!p.may) TV.noi.phanHoi(hai ? p.i : -1, k); }

  function matDiem(thua) {
    const an = pl[1 - thua.i]; an.diem++; an.vui = 1.8; thua.buon = 1.6; pha = 'nghi'; phaT = 0; thua.hut++;
    giao = an.i; coVu = 1; const toi = !an.may;
    TV.khen(hai ? an.ten + ' ghi điểm!' : toi ? 'Ghi điểm!' : 'Hụt rồi, cố lên nào!', W / 2, 250, { size: 76, fill: '#fff', stroke: toi ? '#ff4f8b' : '#5a78e8', d: 1.5, cho: 'g' });
    TV.keu(toi ? 'diem' : 'hut'); if (toi) { const m = chieu(an.x, 2, an.z); TV.hat(m.x, m.y, 22, { k: 'sao', v: 330, r: 8 }); }
    bao(an, 'diem'); bao(thua, 'hut');
  }
  function sanGiao() { pha = 'giao'; phaT = 0; luot = 0; bong = null; vet = []; pl.forEach(p => { p.cho = null; p.khoa = 0; p.dich = 0; }); }
  function xongTran() {
    pha = 'het'; phaT = 0; const w = pl[0].diem >= DICH ? 0 : 1; const vui = hai || w === 0;
    ketqua = { w: w, sao: hai ? 3 : w === 0 ? (pl[1].diem <= 2 ? 3 : 2) : 1, vui: vui }; nut = 0; TV.keu(vui ? 'thang' : 'vao');
    TV.noi.phanHoi(-1, vui ? 'thang' : 'dep');
  }

  TV.canh.quanvot = {
    vao(o) {
      hai = o.muc === 'hai'; muc = MUC[o.muc] || MUC.de; this.o = o;
      pl = [nguoiChoi(0, 'tun', false), nguoiChoi(1, hai ? 'tho' : 'bip', !hai)];
      pl[0].ten = 'Tũn'; pl[1].ten = hai ? 'Thỏ Bông' : 'Bíp';
      pha = 'cho'; phaT = 0; giao = 0; luot = 0; daiNhat = 0; dapLua = 0; coVu = 0; ketqua = null; dem = 0; bong = null; vet = [];
      TV.am.choi('san', true);
    },
    // Chế độ hiện trên điện thoại
    che(slot) {
      if (pha === 'het') return { m: 'menu', chu: 'Chọn trên tivi' };
      const p = pl[hai ? (slot === 1 ? 1 : 0) : 0];
      return { m: 'vung', sao: p.sao, ten: p.ten, giao: pha === 'giao' && giao === p.i ? 1 : 0 };
    },
    nhan(e) {
      if (pha === 'het') {
        if (phaT < 1.2) return;
        if (e.k === 'trai' || e.k === 'phai') { nut = 1 - nut; TV.keu('chon'); }
        if (e.k === 'ok' && e.nut !== undefined) nut = e.nut;
        if (e.k === 'ok') { TV.keu('ok'); if (nut === 0) TV.di('quanvot', this.o); else TV.di('sanh'); }
        return;
      }
      if (pha === 'cho') { if (e.k === 'ok' || e.k === 'vung') phaT = Math.max(phaT, 4.6); return; }
      const p = pl[hai && e.slot === 1 ? 1 : 0];
      if (e.k === 'huong') { p.huong = e.v; return; }
      if (e.k === 'vung') vung(p, e.luc, e.h === undefined ? p.huong : e.h);
      if (e.k === 'ok') vung(p, p.sao ? 1 : .5, p.huong);
    },
    chay(dt) {
      phaT += dt; coVu = Math.max(0, coVu - dt * .5);
      if (pha === 'cho') {
        const n = Math.floor(phaT - 4.6); if (phaT > 4.6 && n + 1 > dem && dem < 3) { dem++; TV.keu('dem'); }
        if (phaT > 7.6) { TV.keu('bat'); TV.khen('Vào trận!', W / 2, 300, { size: 90, d: .9, cho: 'g' }); sanGiao(); }
        return;
      }
      pl.forEach(p => {
        const d = p.dich - p.x, v = p.may ? 6.2 : 7.5, b = Math.sign(d) * Math.min(Math.abs(d), v * dt);
        p.x += b; p.chay = Math.abs(d) > .08; if (p.chay) p.run += dt * 15;
        if (p.vt >= 0) { p.vt += dt; if (p.vt >= p.vd) p.vt = -1; }
        p.khoa -= dt; p.vui -= dt; p.buon -= dt;
        if (p.cho) { p.cho.t -= dt; if (p.cho.t <= 0) { const k = p.cho; p.cho = null; if (k.giao || (pha === 'bay' && bong.den === p)) danh(p, k.luc, k.h, k.dep); } }
      });
      if (pha === 'giao') {
        const p = pl[giao];
        if (p.may && phaT > 1.3 && !p.cho) { p.vt = 0; p.vd = .42; p.cho = { t: .19, luc: .4, h: 0, giao: true }; }
      } else if (pha === 'bay') {
        const o = bong; o.t += dt; const q = o.den, u = o.t / o.T;
        const v = viTri(o.t); vet.push(v); if (vet.length > (o.dap ? 14 : 8)) vet.shift();
        if (!o.nay && u >= .66) { o.nay = true; TV.keu('nay'); const m = chieu(o.b.x, 0, o.b.z); TV.hat(m.x, m.y, o.dap ? 16 : 5, { mau: o.dap ? ['#ffb52e', '#ff5a1f'] : '#ffffff', v: o.dap ? 260 : 110, r: 4, goc: -1.57, xoe: 1.3 }); }
        if (q.may && !q.cho && q.vt < 0 && !q.danhroi) {
          const tr = q.truot ? .1 : 0;
          if (o.t > o.T - .2 + tr) { q.vt = 0; q.vd = .42; if (!q.truot) q.cho = { t: .19, luc: .5, h: 0 }; else q.danhroi = true; }
        }
        if (bong === o && u >= .66 + .34 * 1.6) { q.danhroi = false; matDiem(q); }
        else if (bong !== o) q.danhroi = false;
      } else if (pha === 'nghi' && phaT > 2) {
        if (pl[0].diem >= DICH || pl[1].diem >= DICH) xongTran(); else sanGiao();
      } else if (pha === 'het' && ketqua.vui) { if (Math.random() < dt * 1.6 && phaT < 14) TV.phaohoa(); if (phaT < 6 && Math.random() < dt * 8) TV.giay(4); }
    },
    ve(g) {
      TV.drawLayer(g, TV.layer('qv-troi', W, 240, veTroi), 0, 0);
      const nh = 3 + coVu * 11;
      [0, 1, 2].forEach(i => TV.drawLayer(g, TV.layer('qv-dan' + i, W, 90, k => veKhan(k, i)), 0, 66 + i * 34 - Math.abs(Math.sin(TV.t * (2.5 + coVu * 6) + i * 1.3)) * nh));
      TV.drawLayer(g, TV.layer('qv-san', W, H, veSan), 0, 0);
      const sau = pl[1], tr = pl[0];
      [sau, tr].forEach(p => { if (!p.may && !p.cho && ((pha === 'giao' && giao === p.i) || (pha === 'bay' && bong.den === p && bong.t > bong.T * .3))) muiTen(g, p); });
      veNguoi(g, sau);
      const b = bong && (pha === 'bay' || pha === 'nghi') ? viTri(Math.min(bong.t, bong.T * 1.2)) : null, xa = b && b.z > 0;
      if (b && pha === 'bay') { const m = chieu(b.x, 0, b.z); ell(g, m.x, m.y, m.k * .34, m.k * .15, 0, 'rgba(30,20,70,.28)'); }
      if (xa) veBong(g, b);
      TV.drawLayer(g, TV.layer('qv-luoi', W, 150, veLuoi), 0, 260);
      if (b && !xa) { if (b.z < tr.z) { veNguoi(g, tr); veBong(g, b); } else { veBong(g, b); veNguoi(g, tr); } } else veNguoi(g, tr);
      if (pha === 'bay' && !bong.den.may) veVong(g, bong.den);
      if (pha === 'giao') veGiao(g, pl[giao]);
    },
    veTren(g) {
      veBang(g, pl[0], 24, false); veBang(g, pl[1], W - 24 - 330, true);
      if (pha === 'bay' && luot > 2) { box(g, W / 2 - 84, 16, 168, 46, 23, 'rgba(60,35,95,.82)'); text(g, luot + ' lượt', W / 2, 39, 28, { fill: '#fff' }); }
      if (pha === 'cho') veMo(g); if (pha === 'het') veKet(g);
    }
  };

  function veNguoi(g, p) {
    const m = chieu(p.x, 0, p.z), s = m.k * 2.75 / 205;
    const a = p.vt >= 0 ? TV.dangVung(p.vt / p.vd) : (p.vui > 0 ? 2.6 : 1.0 + Math.sin(TV.t * 3 + p.i) * .06);
    if (p.sao) { const r = 74 * s + Math.sin(TV.t * 8) * 5; g.globalAlpha = .35; circ(g, m.x, m.y - 100 * s, r * 1.9, '#ffe46b'); g.globalAlpha = 1; }
    TV.nguoi(g, m.x, m.y, s, { ai: p.ai, sau: p.i === 0 && !(p.vui > 0 || pha === 'het'), ben: p.ben, run: p.chay ? p.run : null, vung: a, vot: true, lua: p.sao, lech: p.i * 1.7, mat: p.vui > 0 ? 'vui' : p.buon > 0 ? 'buon' : 'thuong', tay: p.vui > 0 ? 2.5 : undefined, nhay: p.vui > 0 ? Math.abs(Math.sin(p.vui * 9)) * 34 : 0, nhin: bong ? clamp((bong.p1.x - p.x) / 4, -1, 1) : 0 });
    if (p.sao) { const y = m.y - 262 * s - (p.i ? 6 : 0) + Math.sin(TV.t * 5) * 5; TV.star(g, m.x, y, 25 * Math.max(.8, s * 1.1), '#ffd92e', '#c77700', 7, Math.sin(TV.t * 3) * .25); }
  }
  function veBong(g, b) {
    const m = chieu(b.x, b.y, b.z), r = m.k * .27, dap = bong.dap;
    for (let i = 0; i < vet.length; i++) { const v = vet[i], n = chieu(v.x, v.y, v.z), k = (i + 1) / vet.length; g.globalAlpha = k * (dap ? .7 : .3); circ(g, n.x, n.y, n.k * .27 * (dap ? .5 + k * 1.1 : .3 + k * .6), dap ? (k > .7 ? '#ffe14d' : k > .4 ? '#ff8a1a' : '#ff3d1a') : '#fbff9e'); }
    g.globalAlpha = 1; if (dap) circ(g, m.x, m.y, r * 1.7, 'rgba(255,170,30,.75)');
    circ(g, m.x, m.y, r + 2, '#7d9a12'); circ(g, m.x, m.y, r, '#dcf53c'); circ(g, m.x - r * .3, m.y - r * .35, r * .32, '#fbffd0');
    g.save(); g.beginPath(); g.arc(m.x, m.y, r, 0, 6.2832); g.clip(); g.lineWidth = Math.max(1.5, r * .16); g.strokeStyle = '#fff'; g.beginPath(); g.arc(m.x + r * 1.1 * Math.cos(TV.t * 7), m.y + r * 1.1 * Math.sin(TV.t * 7), r * .95, 0, 6.2832); g.stroke(); g.restore();
  }
  function muiTen(g, p) { // mũi tên dưới chân: hướng bóng sẽ bay
    const s = p.z < 0 ? 1 : -1, a = chieu(p.x + p.huong * .9, 0, p.z + s * 2.9), b = chieu(p.x + p.huong * 2.7, 0, p.z + s * 5.4), dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, w = a.k * .16;
    g.beginPath(); g.moveTo(a.x + nx * w, a.y + ny * w); g.lineTo(b.x + nx * w, b.y + ny * w); g.lineTo(b.x + nx * w * 2.6, b.y + ny * w * 2.6); g.lineTo(b.x + dx / l * w * 3.4, b.y + dy / l * w * 3.4); g.lineTo(b.x - nx * w * 2.6, b.y - ny * w * 2.6); g.lineTo(b.x - nx * w, b.y - ny * w); g.lineTo(a.x - nx * w, a.y - ny * w); g.closePath();
    g.fillStyle = 'rgba(255,224,60,.92)'; g.fill(); g.lineWidth = 3; g.lineJoin = 'round'; g.strokeStyle = 'rgba(120,70,0,.55)'; g.stroke();
  }
  function veVong(g, p) {
    const r = bong.t - bong.T, u = bong.t / bong.T; if (u < .3 || p.cho) return;
    const m = chieu(p.x + p.ben * .5, 1.25, p.z), k = Math.max(.72, m.k / 70), R = 66 * k, sang = r > -.32 && r < muc.tre;
    const ngoai = R * (1 + Math.max(0, -r) * 1.9);
    g.globalAlpha = clamp((u - .3) * 6, 0, 1);
    circ(g, m.x, m.y, R, sang ? 'rgba(90,255,150,.3)' : 'rgba(255,255,255,.12)', sang ? '#22d66f' : '#ffffff', sang ? 10 : 6);
    if (r < .05) circ(g, m.x, m.y, ngoai, null, sang ? '#fff36b' : '#ffd92e', 7);
    g.globalAlpha = 1;
    if (sang) { const q = 1 + Math.sin(TV.t * 26) * .06; text(g, p.sao ? 'VUNG MẠNH!' : 'VUNG!', clamp(m.x, 150, W - 150), m.y - R - 34 * k, 52 * k * q, { fill: '#fff', stroke: p.sao ? '#f06a00' : '#12a552' }); }
  }
  function veGiao(g, p) {
    const s = p.z < 0 ? 1 : -1, k = p.cho ? 1 - p.cho.t / .18 : 0, b = { x: p.x + p.ben * .8, y: 1.3 + Math.abs(Math.sin(TV.t * 3)) * .7 * (1 - k), z: p.z + s * .3 };
    vet = []; bong = bong || { dap: false, p1: { x: 0 } }; veBong(g, b); if (pha === 'giao' && bong && !bong.T) bong = null;
    if (!p.may && phaT > .35 && !p.cho) { const m = chieu(p.x, 3.7, p.z); text(g, 'Vung tay để giao bóng!', m.x, m.y - (p.i ? 0 : 12), 44, { fill: '#fff', stroke: '#ff4f8b' }); }
  }
  // ---------- bảng điểm ----------
  function mat(ai) { return TV.layer('mat-' + ai, 74, 74, g => { circ(g, 37, 37, 35, ai === 'tun' ? '#ffd9e6' : ai === 'tho' ? '#cfe6ff' : '#ffe9b8'); g.save(); g.beginPath(); g.arc(37, 37, 35, 0, 6.2832); g.clip(); TV.nguoi(g, 37, ai === 'tho' ? 122 : 114, .58, { ai: ai }); g.restore(); circ(g, 37, 37, 34, null, '#fff', 5); }); }
  TV.matTron = mat;
  function veBang(g, p, x, phai) {
    box(g, x, 18, 330, 84, 42, 'rgba(60,35,95,.86)'); const mx = phai ? x + 251 : x + 5; TV.drawLayer(g, mat(p.ai), mx, 23);
    text(g, p.ten, phai ? x + 238 : x + 92, 43, 27, { fill: '#fff', align: phai ? 'right' : 'left', max: 140 });
    text(g, String(p.diem), phai ? x + 46 : x + 284, 60, 62, { fill: '#ffe14d' });
    if (!p.may) for (let i = 0; i < DAY; i++) TV.star(g, phai ? x + 226 - i * 31 : x + 106 + i * 31, 78, 12, i < p.nl ? '#ffd92e' : 'rgba(255,255,255,.22)', i < p.nl ? '#b56a00' : null, 4, i < p.nl && p.sao ? TV.t * 3 : 0);
    else text(g, 'Mức ' + muc.ten, x + 238, 78, 20, { fill: '#c9b6e6', align: 'right' });
  }
  function veMo(g) {
    if (phaT > 4.6) { const n = 3 - Math.floor(phaT - 4.6), k = (phaT - 4.6) % 1; g.save(); g.translate(W / 2, 330); const s = 1.5 - TV.out(k * 2) * .5; g.scale(s, s); text(g, String(clamp(n, 1, 3)), 0, 0, 190, { fill: '#ffe14d', stroke: '#ff4f8b' }); g.restore(); return; }
    const k = TV.back(phaT / .4); g.save(); g.translate(W / 2, 380); g.scale(k, k);
    box(g, -410, -210, 820, 430, 46, '#fffaf0', '#ff8fb8', 9);
    text(g, 'Quần vợt siêu đẳng', 0, -160, 54, { fill: '#ff4f8b' });
    TV.mauDt(g, -250, 0, 1, 'vung'); TV.mauDt(g, 0, 0, 1, 'nghieng'); TV.mauDt(g, 250, 0, 1, 'manh');
    text(g, 'Vòng xanh sáng:', -250, 134, 28); text(g, 'vung tay!', -250, 168, 28);
    text(g, 'Nghiêng máy', 0, 134, 28); text(g, 'để chọn hướng', 0, 168, 28);
    text(g, 'Có ngôi sao:', 250, 134, 28); text(g, 'vung thật mạnh!', 250, 168, 28); g.restore();
  }
  function veKet(g) {
    g.fillStyle = 'rgba(50,25,85,' + .55 * clamp(phaT * 2, 0, 1) + ')'; g.fillRect(0, 0, W, H);
    const k = TV.back(phaT / .5), w = pl[ketqua.w]; g.save(); g.translate(W / 2, 350); g.scale(k, k);
    box(g, -400, -230, 800, 440, 50, '#fffaf0', '#ffd02e', 10);
    text(g, hai ? w.ten + ' thắng rồi!' : ketqua.w === 0 ? 'Tũn thắng rồi!' : 'Bíp thắng, chơi lại nhé!', 0, -250, 74, { fill: '#fff', stroke: '#ff4f8b' });
    TV.nguoi(g, -250, 130, 1.35, { ai: w.ai, vot: true, vung: 2.5, tay: 2.5, mat: 'vui', nhay: Math.abs(Math.sin(TV.t * 5)) * 22 });
    TV.baSao(g, 110, -110, 58, ketqua.sao, phaT - .5);
    text(g, 'Tỉ số ' + pl[0].diem + ' - ' + pl[1].diem, 110, 0, 46);
    text(g, 'Đánh qua lại nhiều nhất: ' + daiNhat, 110, 56, 31); text(g, 'Cú đập bóng lửa: ' + dapLua, 110, 98, 31); g.restore();
    if (phaT > 1.2) { TV.btn(g, W / 2 - 310, 600, 290, 76, 'Chơi lại', nut === 0); TV.btn(g, W / 2 + 20, 600, 290, 76, 'Về góc chơi', nut === 1); }
  }
  TV.canh.quanvot.vung = (x, y) => pha === 'het' && y > 590 && y < 690 && Math.abs(x - W / 2) < 320 ? { k: 'ok', nut: x < W / 2 ? 0 : 1 } : { k: 'ok' };
  TV.canh.quanvot.xem = () => ({ pha: pha, den: bong && bong.den ? bong.den.i : -1, con: bong && bong.T ? bong.T - bong.t : 9, sao: pl.map(p => p.sao), diem: pl.map(p => p.diem), daiNhat: daiNhat, dapLua: dapLua, giao: giao, dap: !!(bong && bong.dap), t: phaT });
  TV.canh.quanvot.dangChoi = () => pha !== 'het';

  // ---------- nền vẽ sẵn ----------
  function veTroi(g) {
    g.fillStyle = lin(g, 0, 0, 0, 220, ['#6fc8ff', '#d5f3ff']); g.fillRect(0, 0, W, 240);
    [[180, 40, 1], [560, 28, .8], [930, 48, 1.1], [1180, 24, .7]].forEach(q => { g.fillStyle = '#fff'; [[0, 0, 26], [28, -8, 22], [54, 2, 24], [26, 10, 26]].forEach(r => { g.beginPath(); g.arc(q[0] + r[0] * q[2], q[1] + r[1] * q[2], r[2] * q[2], 0, 6.2832); g.fill(); }); });
    // khán đài
    g.beginPath(); g.moveTo(0, 90); g.quadraticCurveTo(W / 2, 62, W, 90); g.lineTo(W, 240); g.lineTo(0, 240); g.closePath(); g.fillStyle = lin(g, 0, 70, 0, 240, ['#a78bfa', '#7c63d8']); g.fill();
    const co = TV.MAU; for (let i = 0; i < 33; i++) { const x = i * 40, y = 88 - Math.sin(i / 32 * Math.PI) * 14; g.beginPath(); g.moveTo(x, y - 8); g.lineTo(x + 34, y - 8); g.lineTo(x + 17, y + 20); g.closePath(); g.fillStyle = co[i % 6]; g.fill(); }
  }
  function veKhan(g, hang) {
    const r = TV.seed(77 + hang * 31), mau = ['#ffd27a', '#ffffff', '#f2a65a', '#c7e58b', '#ffb3cb', '#b9d9ff', '#d9c1a3'];
    for (let x = 10 + (hang % 2) * 26; x < W + 20; x += 52) {
      const m = mau[r() * mau.length | 0], y = 44 + r() * 6, k = r() * 3 | 0, R = 20;
      box(g, x - 22, y + 10, 44, 40, 14, TV.MAU[r() * 6 | 0]);
      if (k === 0) [-1, 1].forEach(d => circ(g, x + d * 14, y - 15, 8, m, 'rgba(80,50,90,.4)', 2)); else if (k === 1) [-1, 1].forEach(d => ell(g, x + d * 9, y - 25, 6, 15, d * .15, m, 'rgba(80,50,90,.4)', 2)); else [-1, 1].forEach(d => { g.beginPath(); g.moveTo(x + d * 18, y - 5); g.lineTo(x + d * 17, y - 26); g.lineTo(x + d * 4, y - 17); g.closePath(); g.fillStyle = m; g.fill(); });
      circ(g, x, y, R, m, 'rgba(80,50,90,.4)', 2); circ(g, x - 7, y - 2, 2.6, '#4a2c4e'); circ(g, x + 7, y - 2, 2.6, '#4a2c4e'); g.beginPath(); g.arc(x, y + 3, 4.5, .2, 2.9); g.lineWidth = 2; g.strokeStyle = '#4a2c4e'; g.stroke();
      circ(g, x - 12, y + 5, 3.4, 'rgba(255,100,130,.4)'); circ(g, x + 12, y + 5, 3.4, 'rgba(255,100,130,.4)');
    }
  }
  function tu(g, a, m) { g.beginPath(); a.forEach(q => { const p = chieu(q[0], 0, q[1]); g.lineTo(p.x, p.y); }); g.closePath(); g.fillStyle = m; g.fill(); }
  function vach(g, x0, z0, x1, z1, w) { if (x0 === x1) tu(g, [[x0 - w, z0], [x0 + w, z0], [x1 + w, z1], [x1 - w, z1]], '#fff'); else tu(g, [[x0, z0 - w], [x1, z0 - w], [x1, z1 + w], [x0, z1 + w]], '#fff'); }
  function veSan(g) {
    const t = chieu(0, 0, 14).y; g.fillStyle = lin(g, 0, t, 0, H, ['#ff9ebc', '#ffb9cf']); g.fillRect(0, t, W, H - t);
    // tường quanh sân
    g.fillStyle = lin(g, 0, t - 28, 0, t, ['#fff', '#ffe3ee']); g.fillRect(0, t - 28, W, 28); g.fillStyle = '#ff6f9f'; g.fillRect(0, t - 31, W, 6);
    text(g, 'GÓC VUI CHƠI CỦA TŨN', W / 2, t - 12, 20, { fill: '#ff4f8b' });
    for (let i = -14; i < 14; i++) if (i & 1) tu(g, [[i * 1.6, 14], [i * 1.6 + 1.6, 14], [i * 1.6 + 1.6, -15], [i * 1.6, -15]], 'rgba(255,255,255,.12)');
    tu(g, [[-RONG, DAI], [RONG, DAI], [RONG, -DAI], [-RONG, -DAI]], lin(g, 0, 220, 0, 660, ['#58b4ff', '#2f86f2']));
    for (let i = 0; i < 10; i += 2) tu(g, [[-RONG, -DAI + i * 2], [RONG, -DAI + i * 2], [RONG, -DAI + i * 2 + 2], [-RONG, -DAI + i * 2 + 2]], 'rgba(255,255,255,.09)');
    const w = .07; vach(g, -RONG, DAI, RONG, DAI, w * 1.4); vach(g, -RONG, -DAI, RONG, -DAI, w * 1.4); [-RONG, RONG, -4.9, 4.9].forEach(x => vach(g, x, -DAI, x, DAI, w)); vach(g, -4.9, 5.4, 4.9, 5.4, w); vach(g, -4.9, -5.4, 4.9, -5.4, w); vach(g, 0, -5.4, 0, 5.4, w);
    [[-9.6, 6], [9.6, 6]].forEach((q, i) => { const p = chieu(q[0], 0, q[1]); ell(g, p.x, p.y + 2, 42, 11, 0, 'rgba(90,20,60,.18)'); box(g, p.x - 26, p.y - 34, 52, 36, 9, '#fff', '#c77fa0', 3); circ(g, p.x - 12, p.y - 36, 10, '#dcf53c', '#7d9a12', 2); circ(g, p.x + 10, p.y - 37, 10, '#dcf53c', '#7d9a12', 2); circ(g, p.x - 1, p.y - 43, 10, '#dcf53c', '#7d9a12', 2); });
  }
  function veLuoi(g) {
    g.translate(0, -260); const a = chieu(-6.9, LUOI, 0), b = chieu(6.9, LUOI, 0), y1 = chieu(0, 0, 0).y;
    g.fillStyle = 'rgba(30,20,70,.16)'; g.fillRect(a.x, y1 - 3, b.x - a.x, 9); g.fillStyle = 'rgba(50,40,110,.28)'; g.fillRect(a.x, a.y, b.x - a.x, y1 - a.y);
    g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 1.4; g.beginPath(); for (let x = a.x; x <= b.x; x += 13) { g.moveTo(x, a.y); g.lineTo(x, y1); } for (let y = a.y; y <= y1; y += 11) { g.moveTo(a.x, y); g.lineTo(b.x, y); } g.stroke();
    box(g, a.x, a.y - 7, b.x - a.x, 13, 5, '#fff'); box(g, W / 2 - 5, a.y, 10, y1 - a.y, 2, '#fff');
    [a.x, b.x].forEach(x => { box(g, x - 7, a.y - 16, 14, y1 - a.y + 20, 6, '#ffd02e', '#b57a00', 3); circ(g, x, a.y - 18, 10, '#ff6f9f', '#a63a62', 3); });
  }
})();
