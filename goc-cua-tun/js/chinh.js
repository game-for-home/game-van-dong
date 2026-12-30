/* Màn hình chính, nối điện thoại, remote / bàn phím / tay cầm, tạm dừng */
(function () {
  'use strict';
  const TV = window.TV, W = TV.W, H = TV.H, circ = TV.circ, ell = TV.ell, box = TV.box, text = TV.text, lin = TV.lin, clamp = TV.clamp;

  // ====== Nối điện thoại (phần chung của cả loạt game) ======
  const net = TV.net = window.KetNoi.host({ app: 'goctun', max: 2, controller: 'controller.html' });
  const oQR = document.createElement('div'); let coQR = false; const daGui = {};
  const online = s => net.players.some(p => p.slot === s && p.online);
  net.on('ready', () => { coQR = false; net.qr(oQR, 320); });
  net.on('join', p => { delete daGui[p.slot]; TV.keu('vao'); bao1((p.slot ? 'Thỏ Bông' : 'Tũn') + ' đã vào!'); if (rot === p.slot) rot = -1; });
  net.on('back', p => { delete daGui[p.slot]; if (rot === p.slot) { rot = -1; bao1('Đã nối lại!'); } });
  net.on('leave', p => { if (TV.now.dangChoi && TV.now.dangChoi() && (p.slot === 0 || TV.now.o && TV.now.o.muc === 'hai')) { rot = p.slot; nutR = 0; } });
  net.on('msg', (p, d) => { if (!d || !d.k) return; TV.am.mo(); if (d.k === 'lui') return lui(); d.slot = p.slot; TV.nhan(d); });
  net.on('state', (p, d) => {
    if (!d || tam || rot >= 0) return; const s = p.slot;
    if (d.h !== undefined && (TV.ten === 'quanvot' || TV.ten === 'daubep')) TV.nhan({ k: 'huong', v: clamp(+d.h || 0, -1, 1), slot: s });
    if (d.q !== undefined) TV.nhan({ k: 'khuay', v: clamp(+d.q || 0, 0, 4), slot: s });
    if (d.l !== undefined) TV.nhan({ k: 'lac', v: clamp(+d.l || 0, 0, 1.2), slot: s });
  });
  TV.noi = { phanHoi(slot, k) { if (slot < 0) net.all({ t: 'fx', k: k }); else net.send(slot, { t: 'fx', k: k }); } };
  function dongBo() { // điện thoại luôn hiện đúng nút của lúc đang chơi
    net.players.forEach(p => {
      if (!p.online) return; let m = tam || rot >= 0 ? { m: 'menu', chu: 'Đang tạm dừng' } : TV.now.che ? TV.now.che(p.slot) : { m: 'menu' };
      m.t = 'che'; const s = JSON.stringify(m); if (daGui[p.slot] !== s && net.send(p.slot, m)) daGui[p.slot] = s;
    });
  }
  let tin = '', tinT = 0; function bao1(s) { tin = s; tinT = 2.4; }

  // ====== Tạm dừng / rớt mạng ======
  let tam = false, nutT = 0, rot = -1, nutR = 0;
  function lui() {
    if (rot >= 0) { rot = -1; return; }
    if (tam) { tam = false; TV.keu('ok'); return; }
    if (TV.ten === 'sanh') { TV.now.lui(); return; } if (TV.ten === 'daubep' && !TV.now.dangChoi()) { TV.di('sobep'); return; }
    if (TV.now.dangChoi()) { tam = true; nutT = 0; TV.keu('chon'); } else TV.di('sanh');
  }
  TV.chan = function (e) {
    if (!tam && rot < 0) return false;
    if (e.k === 'trai' || e.k === 'phai') { nutT = 1 - nutT; TV.keu('chon'); }
    if (e.k === 'ok') { if (e.nut !== undefined) nutT = e.nut; TV.keu('ok'); const ve = nutT === 1; tam = false; rot = -1; nutT = 0; if (ve) TV.di('sanh'); }
    return true;
  };
  TV.dungHinh = () => tam || rot >= 0;
  TV.vePhu = function (g) {
    if (tinT > 0) { tinT -= 1 / 60; const k = TV.back((2.4 - tinT) / .3); const x = TV.ten === 'sanh' ? 447 : W / 2, y = 760 - 68 * k; box(g, x - 180, y - 28, 360, 56, 28, '#35d07f', '#fff', 5); text(g, tin, x, y, 30, { fill: '#fff', max: 330 }); }
    if (tam || rot >= 0) {
      g.fillStyle = 'rgba(50,25,85,.62)'; g.fillRect(0, 0, W, H); box(g, 300, 190, 680, 330, 50, '#fffaf0', '#ffd02e', 9);
      if (rot >= 0) { text(g, 'Điện thoại bị rớt mạng', W / 2, 262, 50, { fill: '#ff4f8b' }); text(g, 'Đang tự nối lại, chờ một chút nhé.', W / 2, 322, 32); text(g, 'Mở lại màn hình điện thoại nếu đã tắt.', W / 2, 362, 28); }
      else text(g, 'Tạm dừng', W / 2, 288, 74, { fill: '#ff4f8b' });
      TV.btn(g, 340, 408, 290, 74, 'Chơi tiếp', nutT === 0); TV.btn(g, 650, 408, 290, 74, 'Về góc chơi', nutT === 1);
    }
    if (TV.ten !== 'sanh' && !tam && !TV.dangChuyen() && TV.am.ctx && !TV.am.san()) nhacTieng(g, TV.ten === 'quanvot' ? 126 : 98, 226);
  };
  function nhacTieng(g, y, x) { x = x || W / 2; box(g, x - 202, y - 20, 404, 40, 20, 'rgba(60,35,95,.85)'); text(g, 'Bấm OK trên remote để bật tiếng', x, y, 24, { fill: '#ffe14d' }); }

  // ====== Màn hình chính ======
  const MUC = [['de', 'Dễ', 'Đấu với Bíp'], ['vua', 'Vừa', 'Đấu với Bíp'], ['kho', 'Khó', 'Đấu với Bíp'], ['hai', '2 người', 'Tũn và Thỏ Bông']];
  let cho = 0, bang = false, iM = 0;
  const THE = [{ x: 44, y: 176, w: 390, h: 392 }, { x: 460, y: 176, w: 390, h: 392 }];
  TV.canh.sanh = {
    vao() { bang = false; TV.am.choi('menu'); },
    che() { return { m: 'menu', chu: bang ? 'Chọn đối thủ' : 'Chọn trò chơi' }; },
    lui() { if (bang) { bang = false; TV.keu('chon'); } },
    nhan(e) {
      if (e.k === 'vung') e = { k: 'ok' };
      if (bang) {
        if (e.nut !== undefined && e.k === 'ok') iM = e.nut;
        if (e.k === 'trai') { iM = (iM + 3) % 4; TV.keu('chon'); } if (e.k === 'phai') { iM = (iM + 1) % 4; TV.keu('chon'); }
        if (e.k === 'ok') { TV.keu('ok'); TV.di('quanvot', { muc: MUC[iM][0] }); } return;
      }
      if (e.nut !== undefined) cho = e.nut;
      if (e.k === 'trai') { cho = (cho + 2) % 3; TV.keu('chon'); } if (e.k === 'phai') { cho = (cho + 1) % 3; TV.keu('chon'); }
      if (e.k === 'xuong') { cho = 2; TV.keu('chon'); } if (e.k === 'len' && cho === 2) { cho = 0; TV.keu('chon'); }
      if (e.k === 'ok') { TV.keu('ok'); if (cho === 0) bang = true; else if (cho === 1) TV.di('sobep'); else TV.am.nhac = !TV.am.nhac; }
    },
    vung(x, y) {
      if (bang) { const i = Math.floor((x - 86) / 280); return y > 280 && y < 520 && i >= 0 && i < 4 ? { k: 'ok', nut: i } : null; }
      for (let i = 0; i < 2; i++) { const t = THE[i]; if (x > t.x && x < t.x + t.w && y > t.y && y < t.y + t.h) return { k: 'ok', nut: i }; }
      return y > 600 && y < 680 && x > 330 && x < 570 ? { k: 'ok', nut: 2 } : null;
    },
    chay() {},
    ve(g) {
      TV.drawLayer(g, TV.layer('sanh', W, H, veNen), 0, 0);
      for (let i = 0; i < 3; i++) { const x = (i * 520 + TV.t * (9 + i * 3)) % 1500 - 160, y = 34 + i * 44; TV.drawLayer(g, TV.layer('may', 160, 80, k => { [[40, 50, 28], [74, 36, 34], [112, 50, 28], [76, 56, 30]].forEach(q => circ(k, q[0], q[1], q[2], 'rgba(255,255,255,.85)')); }), x, y, .8 + i * .15); }
      const ty = 78 + Math.sin(TV.t * 1.6) * 4; text(g, 'Góc vui chơi của Tũn', 447, ty, 84, { fill: '#fff', stroke: '#ff4f8b', lw: 20 });
      THE.forEach((t, i) => veTro(g, t, i, cho === i && !bang));
      TV.btn(g, 330, 606, 234, 60, TV.am.nhac ? 'Nhạc: Bật' : 'Nhạc: Tắt', cho === 2 && !bang, { size: 28 });
      veQR(g);
      if (TV.am.ctx && !TV.am.san()) nhacTieng(g, 694, 447);
    },
    veTren(g) {
      if (!bang) return; g.fillStyle = 'rgba(50,25,85,.6)'; g.fillRect(0, 0, W, H); box(g, 56, 160, 1168, 400, 54, '#fffaf0', '#ff8fb8', 9); text(g, 'Tũn đấu với ai?', W / 2, 222, 58, { fill: '#ff4f8b' });
      MUC.forEach((m, i) => { const x = 86 + i * 280, on = i === iM, y = 282 - (on ? 6 + Math.sin(TV.t * 5) * 3 : 0); box(g, x + 6, y + 8, 256, 236, 34, on ? '#d98a00' : '#e2cfe8'); box(g, x + 6, y, 256, 236, 34, on ? '#ffd02e' : '#fff', on ? '#fff3b0' : '#ecdcf2', 6); if (i < 3) { TV.drawLayer(g, TV.matTron('bip'), x + 97, y + 22); for (let k = 0; k <= i; k++) TV.star(g, x + 134 + (k - i / 2) * 36, y + 118, 15, '#ff8a3c'); } else { TV.drawLayer(g, TV.matTron('tun'), x + 52, y + 32); TV.drawLayer(g, TV.matTron('tho'), x + 142, y + 32); } text(g, m[1], x + 134, y + 162, 46); text(g, m[2], x + 134, y + 204, 25, { fill: '#8a6a9e', max: 236 }); });
    }
  };
  function veTro(g, t, i, on) {
    const nh = on ? Math.sin(TV.t * 4) * 4 - 6 : 0; g.save(); g.translate(t.x, t.y + nh);
    box(g, 0, 12, t.w, t.h, 44, on ? '#d98a00' : 'rgba(120,60,120,.28)'); box(g, 0, 0, t.w, t.h, 44, '#fff', on ? '#ffd02e' : '#fff', 10);
    TV.drawLayer(g, TV.layer('the' + i, 366, 278, k => { TV.rr(k, 0, 0, 366, 278, 34); k.clip(); if (i === 0) { k.fillStyle = lin(k, 0, 0, 0, 278, ['#8bd6ff', '#d8f4ff']); k.fillRect(0, 0, 366, 278); k.fillStyle = '#ff9ebc'; k.fillRect(0, 120, 366, 160); k.beginPath(); k.moveTo(70, 132); k.lineTo(296, 132); k.lineTo(380, 290); k.lineTo(-14, 290); k.closePath(); k.fillStyle = '#3f9bfa'; k.fill(); k.lineWidth = 6; k.strokeStyle = '#fff'; k.stroke(); k.beginPath(); k.moveTo(183, 132); k.lineTo(183, 290); k.stroke(); box(k, 20, 146, 326, 34, 4, 'rgba(255,255,255,.45)', '#fff', 4); } else { k.fillStyle = lin(k, 0, 0, 0, 278, ['#c9f3e6', '#fdf3d8']); k.fillRect(0, 0, 366, 278); for (let a = 0; a < 6; a++) for (let b = 0; b < 4; b++) if ((a + b) % 2) box(k, a * 66, b * 60, 58, 52, 8, 'rgba(255,255,255,.55)'); k.fillStyle = '#ff9fc0'; k.fillRect(0, 222, 366, 60); k.fillStyle = '#fff4e4'; k.fillRect(0, 212, 366, 18); } }), 12, 12);
    g.save(); TV.rr(g, 12, 12, 366, 278, 34); g.clip();
    if (i === 0) { const p = (TV.t * .55) % 1; TV.nguoi(g, 262, 158, .52, { ai: 'bip', vot: true, vung: 1, ben: -1 }); TV.nguoi(g, 120, 274, 1.05, { ai: 'tun', vot: true, vung: TV.dangVung(p), mat: 'vui' }); const q = p < .4 ? 1 - p / .4 : (p - .4) / .6, x = 196 + q * 66, y = 176 - Math.sin(q * 3.14) * 92 - q * 80; circ(g, x, y, 13 - q * 6, '#dcf53c', '#7d9a12', 3); }
    else { TV.nguoi(g, 100, 266, 1.05, { ai: 'tun', mu: 'bep', mat: 'vui', vung: 2.2 + Math.sin(TV.t * 5) * .2 }); TV.cupcake(g, 262, 262, .58, 120, true); }
    g.restore(); text(g, i ? 'Đầu bếp nhí Tũn' : 'Quần vợt siêu đẳng', t.w / 2, 336, 41, { fill: '#ff4f8b', max: t.w - 30 }); g.restore();
  }
  const TT = { connecting: 'Đang tạo phòng...', offline: 'Mất mạng, đang nối lại...', unsupported: 'Trình duyệt này không nối được điện thoại', nolib: 'Chưa tải được phần kết nối' };
  function veQR(g) {
    const x = 884, y = 60, w = 356; box(g, x, y + 10, w, 620, 44, 'rgba(120,60,120,.28)'); box(g, x, y, w, 620, 44, '#fff');
    text(g, 'Quét bằng điện thoại', x + w / 2, y + 42, 33, { fill: '#ff4f8b' });
    if (location.protocol === 'file:') { text(g, 'Bản chơi thử', x + w / 2, y + 150, 40); ['Dùng bàn phím hoặc tay cầm:', 'mũi tên để chọn hướng,', 'phím cách để đánh, chặt,', 'khuấy, hất và lắc.', '', 'Mã QR chỉ hiện khi trang', 'đã đưa lên mạng.'].forEach((q, i) => text(g, q, x + w / 2, y + 220 + i * 40, 26)); return; }
    const c = oQR.querySelector('canvas'); box(g, x + 38, y + 74, 280, 280, 22, '#fff', '#ffd02e', 7);
    if (c && c.width && (net.status === 'ready' || net.status === 'offline')) { g.imageSmoothingEnabled = false; g.drawImage(c, x + 56, y + 92, 244, 244); g.imageSmoothingEnabled = true; } else { text(g, net.status === 'ready' ? 'Đang vẽ mã...' : (TT[net.status] || ''), x + w / 2, y + 214, 26, { max: 250 }); }
    text(g, net.room ? 'Mã phòng: ' + net.room : ' ', x + w / 2, y + 388, 32);
    [0, 1].forEach(i => { const on = online(i), yy = y + 420 + i * 92; box(g, x + 26, yy, w - 52, 82, 41, on ? '#dcf9e6' : '#f4edf8', on ? '#35d07f' : '#e2d3ea', 4); g.globalAlpha = on ? 1 : .45; TV.drawLayer(g, TV.matTron(i ? 'tho' : 'tun'), x + 32, yy + 4); g.globalAlpha = 1; text(g, i ? 'Thỏ Bông' : 'Tũn', x + 118, yy + 26, 29, { align: 'left' }); text(g, on ? 'Đã sẵn sàng!' : i ? 'Người thứ hai' : 'Đang chờ', x + 118, yy + 57, 23, { align: 'left', fill: on ? '#12a552' : '#a58fb5' }); });
  }
  function veNen(g) {
    g.fillStyle = lin(g, 0, 0, 0, H, ['#7fd0ff', '#ffd9ec', '#ffeec2']); g.fillRect(0, 0, W, H);
    ['#ff8a9a', '#ffc46b', '#fff08a', '#9be7a0', '#8fd0ff', '#c9a6ff'].forEach((m, i) => { g.beginPath(); g.arc(440, 640, 560 - i * 20, Math.PI, 0); g.lineWidth = 21; g.strokeStyle = m; g.globalAlpha = .55; g.stroke(); }); g.globalAlpha = 1;
    ell(g, 200, 760, 520, 210, 0, '#8fdc85'); ell(g, 980, 780, 620, 220, 0, '#79cf7c'); ell(g, 560, 800, 520, 190, 0, '#a5e693');
    const r = TV.seed(9); for (let i = 0; i < 34; i++) { const x = r() * W, y = 626 + r() * 86, m = TV.MAU[r() * 6 | 0]; for (let k = 0; k < 5; k++) circ(g, x + Math.cos(k * 1.257) * 6, y + Math.sin(k * 1.257) * 6, 5, m); circ(g, x, y, 4, '#fff6b0'); }
  }

  // ====== Remote, bàn phím, tay cầm ======
  const PHIM = { ArrowLeft: 'trai', ArrowRight: 'phai', ArrowUp: 'len', ArrowDown: 'xuong', Enter: 'ok', ' ': 'ok', a: 'trai', d: 'phai', w: 'len', s: 'xuong', f: 'ok' };
  // Đấu 2 người mà mới có một điện thoại: remote và tay cầm là người thứ hai
  const choPhu = () => TV.now.o && TV.now.o.muc === 'hai' && online(0) && !online(1) ? 1 : 0;
  function nut(k, slot) { TV.am.mo(); if (k === 'trai' || k === 'phai') { TV.nhan({ k: k, slot: slot }); if (TV.ten === 'quanvot') TV.nhan({ k: 'huong', v: k === 'trai' ? -.8 : .8, slot: slot }); if (TV.ten === 'daubep') TV.nhan({ k: 'lai', v: k === 'trai' ? -1 : 1, slot: slot }); } else TV.nhan({ k: k, slot: slot }); }
  addEventListener('keydown', e => {
    TV.am.mo(); if (e.keyCode === 461 || e.key === 'Escape' || e.key === 'Backspace' || e.key === 'GoBack') { e.preventDefault(); if (!e.repeat) lui(); return; }
    const c = e.key.length === 1 ? e.key.toLowerCase() : e.key, k = PHIM[c]; if (!k) return; e.preventDefault(); if (e.repeat) return; if (k === 'ok') toanMan(); nut(k, 'adwsf'.indexOf(c) >= 0 ? 1 : choPhu());
  });
  addEventListener('keyup', e => { const c = e.key.length === 1 ? e.key.toLowerCase() : e.key, k = PHIM[c]; if ((k === 'trai' || k === 'phai') && (TV.ten === 'quanvot' || TV.ten === 'daubep')) TV.nhan({ k: TV.ten === 'daubep' ? 'lai' : 'huong', v: 0, slot: 'ad'.indexOf(c) >= 0 ? 1 : choPhu() }); });
  document.getElementById('man').addEventListener('click', e => {
    TV.am.mo(); toanMan(); const r = e.target.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
    if (tam || rot >= 0) { if (y > 400 && y < 490) TV.nhan({ k: 'ok', nut: x < W / 2 ? 0 : 1 }); return; }
    const o = TV.now.vung ? TV.now.vung(x, y) : null; if (o) { o.slot = choPhu(); TV.nhan(o); } else if (TV.ten === 'sanh') TV.now.lui();
  });
  function toanMan() { const d = document.documentElement; if (!document.fullscreenElement && d.requestFullscreen && !/HeadlessChrome/.test(navigator.userAgent)) { const p = d.requestFullscreen(); if (p && p.catch) p.catch(() => {}); } }
  const cu = {};
  function tayCam() {
    const ds = navigator.getGamepads ? navigator.getGamepads() : []; let n = 0;
    for (let i = 0; i < ds.length; i++) {
      const p = ds[i]; if (!p || !p.connected) continue; const c = cu[p.index] || (cu[p.index] = { b: {}, h: 0, a: null, v: 0 }), slot = Math.min(1, choPhu() + n++), x = p.axes[0] || 0, y = p.axes[1] || 0, on = j => p.buttons[j] && p.buttons[j].pressed;
      const nay = { trai: on(14) || x < -.6, phai: on(15) || x > .6, len: on(12) || y < -.6, xuong: on(13) || y > .6, ok: on(0) || on(2) || on(5) || on(7), lui: on(1) || on(9) };
      const xoay = TV.ten === 'daubep' && TV.now.dangChoi() && TV.now.che().m === 'khuay';
      Object.keys(nay).forEach(k => { if (nay[k] && !c.b[k]) { if (k === 'lui') { TV.am.mo(); lui(); } else if (k === 'ok' || !xoay || on(12) || on(13) || on(14) || on(15)) nut(k, slot); } c.b[k] = nay[k]; });
      if (TV.ten === 'quanvot' || TV.ten === 'daubep') { const h = Math.abs(x) > .15 ? x : on(14) ? -.8 : on(15) ? .8 : 0; if (h !== c.h) { c.h = h; TV.nhan({ k: TV.ten === 'daubep' ? 'lai' : 'huong', v: h, slot: slot }); } }
      if (xoay && Math.hypot(x, y) > .5) { const a = Math.atan2(y, x); if (c.a !== null) { let d = a - c.a; if (d > 3.1416) d -= 6.2832; if (d < -3.1416) d += 6.2832; c.v += (Math.abs(d) * 60 / 6.283 - c.v) * .12; if (c.v > .1) TV.nhan({ k: 'khuay', v: c.v, slot: slot }); } c.a = a; } else { c.a = null; c.v *= .9; }
    }
  }
  const buoc0 = TV.buocHinh; TV.buocHinh = dt => { tayCam(); buoc0(dt); dongBo(); };

  // ====== Bắt đầu ======
  TV.resize(); TV.di('sanh'); TV.am.mo(); TV.batDau();
  if (document.fonts) document.fonts.load("700 40px 'Baloo 2'", 'aăấđơưỡŨ').then(() => TV.resize(), () => {});
})();
