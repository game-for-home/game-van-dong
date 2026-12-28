/* Phần điều khiển chung trên tivi: sảnh, chọn môn, đếm ngược, trao giải, nối với điện thoại. */
(function () {
'use strict';
var G = window.G, KN = window.KetNoi, san = document.getElementById('san'), cv = document.getElementById('ve'), ui = document.getElementById('ui'), c = cv.getContext('2d');
var TV = /Web0S|WebOS|SmartTV|SMART-TV|Tizen/i.test(navigator.userAgent), k = 1, man = 'sanh', t = 0, tm = 0, net, kb = null, W = [];
var mon = null, S = null, choi = [], pha = '', dem = 0, kq = null, hoi = null, dung = false, cach = {}, focus = 0;
var esc = function (s) { return String(s).replace(/[&<>"']/g, function (x) { return '&#' + x.charCodeAt(0) + ';'; }); };

/* ---------- khung hình 1920x1080, tự co theo màn hình ---------- */
function size() {
  var s = Math.min(innerWidth / 1920, innerHeight / 1080); san.style.transform = 'scale(' + s + ') translate(-50%,-50%)';
  var want = TV ? 2 / 3 : G.clamp(s * (window.devicePixelRatio || 1), 0.5, 1); k = Math.min(want, size.max || 1); cv.width = Math.round(1920 * k); cv.height = Math.round(1080 * k);
}
window.addEventListener('resize', size);

/* ---------- người chơi ---------- */
function made(q) { return { slot: q.slot, id: q.id, name: '', pet: '', color: '', level: 'easy', on: true, san: false, huy: [0, 0, 0, 0], diem: 0 }; }
function P(slot) { for (var i = 0; i < W.length; i++) if (W[i].slot === slot) return W[i]; return null; }
function ready() { return W.filter(function (p) { return p.san; }).concat(kb ? [kb] : []).slice(0, 4); }
function song() { return ready().filter(function (p) { return p.on; }); }
function doiTruong() { var a = song().filter(function (p) { return p !== kb; }); return a[0]; }
function giu(but) { return W.concat(kb ? [kb] : []).filter(function (p) { return p !== but && p.san; }).map(function (p) { return p.pet; }); }
function setInfo(p, h) {
  if (!h || !h.name) return; var moi = !p.san, ban = giu(p), pet = G.PETS[h.pet] ? h.pet : 'tho';
  if (kb && kb.pet === pet && ban.length < 4 && ban.indexOf(pet) >= 0) { kb.pet = G.PET_IDS.filter(function (i) { return ban.indexOf(i) < 0; })[0]; kb.color = G.PETS[kb.pet].ao; ban = giu(p); }
  if (ban.indexOf(pet) >= 0) pet = p.pet && ban.indexOf(p.pet) < 0 ? p.pet : G.PET_IDS.filter(function (i) { return ban.indexOf(i) < 0; })[0] || pet;
  p.name = String(h.name).replace(/\s+/g, ' ').trim().slice(0, 12) || 'Bé ' + (p.slot + 1); p.pet = pet; p.color = G.PETS[pet].ao; p.level = h.level === 'adult' ? 'adult' : 'easy'; p.san = true;
  if (moi) { G.am.play('vao'); if (man === 'sanh') G.confetti(30, 1250, 400); else bao(p.name + ' đã vào sân!'); }
  if (moi || man === 'sanh' || man === 'menu') { if (man === 'sanh') sanh(); else if (man === 'menu') menu(); } dongBo();
}
G.gui = function (p, d) { if (p && p !== kb && !p.bot && net) net.send(p.slot, d); };
G.rung = function (p, ms, mau, hz) { G.gui(p, { k: 'rung', ms: ms, mau: mau, hz: hz }); };
G.capMode = function () { dongBo(); };
function bao(s) { var b = document.getElementById('bao'), e = document.createElement('span'); e.textContent = s; b.style.top = (man === 'menu' ? 838 : 146) + 'px'; b.appendChild(e); while (b.children.length > 2) b.removeChild(b.firstChild); setTimeout(function () { if (e.parentNode) b.removeChild(e); }, 3200); }

/* điện thoại luôn hiện đúng các nút đang có trên tivi, người vào trước là đội trưởng */
function nuts() { return [].slice.call(ui.querySelectorAll('.nut:not([disabled])')); }
function dongBo(rieng) {
  if (!net) return; var dt = doiTruong(), b = nuts().filter(function (n) { return !n.dataset.tivi; }).map(function (n) { return { id: n.dataset.id, ten: n.dataset.ten || n.textContent, phu: /phu/.test(n.className), hinh: n.dataset.hinh }; });
  W.forEach(function (p) {
    if (rieng && rieng !== p) return;
    var d = { k: 'ui', man: man, mode: 'cho', nhac: '', me: p.san ? { name: p.name, pet: p.pet, huy: p.huy } : null, giu: giu(p) };
    if (p.san) {
      if (man === 'choi' && !dung && choi.indexOf(p) >= 0) { if (pha === 'dem') { d.mode = 'cho'; d.nhac = 'Chuẩn bị...'; } else if (pha === 'choi') { var m = S.mode(p); d.mode = m.mode; d.nhac = m.nhac; } else d.nhac = 'Hết giờ!'; }
      else if (man === 'choi' && !dung) { d.nhac = 'Bạn vào thi ở môn sau nhé'; }
      else if (dt === p) { d.mode = 'menu'; d.nut = b; } else d.nhac = man === 'sanh' ? 'Đã vào sân! Nhìn lên tivi nhé' : 'Chờ ' + (dt ? dt.name : 'đội trưởng') + ' chọn';
      if (man === 'huongdan') { d.mon = mon; } d.dung = man === 'choi' && !dung && dt === p;
      if (kq && man === 'ketqua') { var r = kq.filter(function (x) { return (x.ds || [x.p]).indexOf(p) >= 0; })[0]; if (r) d.huyMoi = r.hang; }
    }
    net.send(p.slot, d);
  });
}

/* ---------- giao diện ---------- */
function show(ten, html) { man = ten; ui.innerHTML = html; focus = 0; var n = nuts(), i; for (i = 0; i < n.length; i++) if (n[i].dataset.uu) focus = i; nham(); [].forEach.call(ui.querySelectorAll('canvas[data-pet]'), function (e) { mat(e, e.dataset.pet, e.dataset.kieu); }); dongBo(); }
function mat(e, pet, kieu) {
  var full = kieu === 'nguoi', q = e.getContext('2d'); e.width = full ? 230 : 168; e.height = full ? 258 : 168; q.save(); q.scale(1, 1);
  if (full) G.pet(q, pet, 112, 246, 0.95, { t: 1, dang: 'co' }); else { q.translate(84, pet === 'tho' ? 112 : 96); var s = pet === 'tho' ? 0.86 : 1.06; q.scale(s, s); G.head(q, pet, {}); } q.restore();
}
function lon(s, y, cs) { return '<div class="lon" style="top:' + y + 'px;' + (cs || '') + '"><span class="net" data-t="' + esc(s) + '">' + esc(s) + '</span></div>'; }
function nut(id, ten, o) { o = o || {}; return '<button class="nut' + (o.phu ? ' phu' : '') + '" data-id="' + id + '"' + (o.uu ? ' data-uu="1"' : '') + (o.tivi ? ' data-tivi="1"' : '') + (o.tat ? ' disabled' : '') + '>' + ten + '</button>'; }

function sanh() {
  var r = ready(), h = lon('THẾ VẬN HỘI THÚ CƯNG', 44), i, p, n = 0;
  h += '<div class="the" style="left:90px;top:196px;width:512px;height:690px;text-align:center"><div style="font-size:42px;padding-top:32px">Quét mã bằng điện thoại</div><div id="qr"></div><div style="position:absolute;left:0;top:540px;width:512px;font-size:32px;color:#7a6aa8">Mã phòng</div><div id="ma" style="position:absolute;left:0;top:570px;width:512px;font-size:88px;letter-spacing:14px;color:#ff4d8d"></div></div>';
  var ds = W.slice(); if (kb) ds.push(kb);
  for (i = 0; i < 4; i++) {
    p = ds[i]; var pos = 'left:' + (654 + (i % 2) * 592) + 'px;top:' + (196 + Math.floor(i / 2) * 292) + 'px;';
    if (p && p.san) { n++; h += '<div class="cho' + (p.on ? '' : ' rot') + '" style="' + pos + 'background:' + p.color + '"><canvas data-pet="' + p.pet + '" data-kieu="nguoi"></canvas><b>' + esc(p.name) + '</b><i>' + (p.on ? G.PETS[p.pet].ten + '<br>' + (p === kb ? 'Bàn phím' : p.level === 'easy' ? 'Mức dễ' : 'Mức vừa') : 'Mất kết nối,<br>đang nối lại') + '</i></div>'; }
    else h += '<div class="cho trong" style="' + pos + '">' + (p && p.on ? 'Đang chọn thú cưng...' : 'Chỗ số ' + (i + 1) + '<br>đang trống') + '</div>';
  }
  h += '<div style="position:absolute;left:654px;top:790px;width:1152px;text-align:center;font-size:36px;color:#fff;background:rgba(51,32,95,.7);border-radius:36px;padding:18px 20px 14px">' + (n ? 'Đứng cách tivi 2 mét, cầm chặt điện thoại bằng 2 tay nhé!' : 'Điện thoại là tay cầm. Chơi được từ 1 đến 4 bạn.') + '</div>';
  h += '<div class="hang" style="top:938px">' + nut('menu', 'Vào thi đấu', { uu: 1, tat: !r.length }) + (kb ? '' : nut('banphim', 'Chơi thử bằng bàn phím', { phu: 1, tivi: 1 })) + '</div>';
  show('sanh', h); maQR(); G.am.nhac('sanh');
}
function maQR() {
  var q = document.getElementById('qr'); if (!q || !net) return; var s = net.status; document.getElementById('ma').textContent = net.url ? net.room : '';
  if (s === 'unsupported') q.innerHTML = '<div>Trình duyệt này không nối được với điện thoại. Bạn mở trang trên laptop hoặc iPad, rồi chiếu lên tivi nhé.</div>';
  else if (s === 'nolib') q.innerHTML = '<div>Chưa tải được phần kết nối. Bạn kiểm tra Internet rồi tải lại trang.</div>';
  else if (net.url) net.qr(q, 420); else q.innerHTML = '<div>' + (s === 'offline' ? 'Mất Internet, đang nối lại...' : 'Đang tạo mã...') + '</div>';
}
function menu() {
  var h = lon('CHỌN MÔN THI', 76); hoi = null; kq = null; mon = null;
  G.MON_IDS.forEach(function (id, i) { var m = G.MON[id]; h += '<button class="nut mon" style="left:' + (88 + i * 443) + 'px" data-id="mon:' + id + '" data-hinh="' + id + '" data-ten="' + m.ten + '">' + G.HINH[id] + '<span>' + m.ten + '</span></button>'; });
  var x = 88; ready().forEach(function (p) { h += '<div class="bang" style="left:' + x + 'px"><canvas data-pet="' + p.pet + '"></canvas>' + esc(p.name) + [1, 2, 3].map(function (i) { return p.huy[i] ? G.HUY(i) + p.huy[i] : ''; }).join('') + '</div>'; x += 443; });
  h += '<div class="hang" style="top:908px">' + nut('hoi', 'Thi cả 4 môn') + nut('sanh', 'Mời thêm bạn', { phu: 1 }) + '</div>'; show('menu', h); G.am.nhac('sanh');
}
function huongdan(id) {
  mon = id; S = G.the[id]; var m = G.MON[id], n = song().length, h = lon(m.ten.toUpperCase(), 70);
  h += '<div class="the buoc" data-n="1" style="top:256px">' + m.huong[0] + '</div><div class="the buoc" data-n="2" style="top:440px">' + m.huong[1] + '</div>';
  h += '<div class="nhac" style="top:632px">Cầm chặt điện thoại bằng 2 tay. Đứng cách tivi và các bạn ít nhất 2 mét.</div>';
  if (id === 'boi' && n > 1) { if (cach.n !== n) { cach.n = n; cach.doi = n === 4; } h += '<div class="hang" style="top:794px;left:390px">' + nut('doi', cach.doi ? 'Kiểu thi: chia 2 đội' : 'Kiểu thi: mỗi bạn một làn', { phu: 1 }) + '</div>'; }
  h += '<div class="hang" style="top:930px">' + nut('batdau', 'Bắt đầu!', { uu: 1 }) + nut('menu', 'Chọn môn khác', { phu: 1 }) + '</div>'; tm = 0; show('huongdan', h);
}
function batdau() {
  choi = song().slice(); if (!choi.length) return sanh(); dung = false; kq = null; var ds = choi.slice(), i;
  if (S.can && choi.length === 1) { var con = G.PET_IDS.filter(function (x) { return x !== choi[0].pet; }); for (i = 0; i < 3; i++) ds.push({ bot: true, slot: 10 + i, name: G.PETS[con[i]].ten.split(' ')[0] + ' máy', pet: con[i], color: G.PETS[con[i]].ao, level: 'easy', huy: [0, 0, 0, 0] }); }
  G.parts.length = 0; S.end = 0; S.start(ds, cach); pha = 'dem'; dem = 3.6; show('choi', ''); G.am.nhac(null); G.am.reo(0.05);
}
function trao() {
  kq = S.result(); var mot = kq.length === 1;
  kq.forEach(function (r, i) { r.hang = mot && r.don ? r.don : i + 1; (r.ds || [r.p]).forEach(function (p) { if (p.bot) return; if (r.hang < 4) p.huy[r.hang]++; p.diem += [0, 5, 3, 2, 1][Math.min(4, r.hang)]; }); });
  if (hoi) hoi.i++; var het = hoi && hoi.i >= 4, h = lon('TRAO HUY CHƯƠNG', 46) + bangKQ(kq);
  h += '<div class="hang" style="top:950px">' + (hoi ? nut(het ? 'tongket' : 'tiep', het ? 'Xem nhà vô địch' : 'Môn tiếp theo (' + (hoi.i + 1) + '/4)', { uu: 1 }) : nut('lai', 'Chơi lại', { uu: 1 })) + nut('menu', hoi ? 'Dừng đại hội' : 'Chọn môn khác', { phu: 1 }) + '</div>';
  tm = 0; bk = {}; show('ketqua', h); G.am.nhac(null);
}
function bangKQ(a) {
  return a.slice(0, 4).map(function (r, i) { var ten = (r.ds || [r.p]).map(function (p) { return esc(p.name); }).join(' và '); return '<div class="dong" style="top:' + (228 + i * 160) + 'px">' + (r.hang < 4 ? G.HUY(r.hang) : '<s>' + r.hang + '</s>') + '<canvas data-pet="' + r.p.pet + '"></canvas><div>' + ten + '<small>' + r.phu + '</small></div><q>' + r.txt + '</q></div>'; }).join('');
}
function tongket() {
  kq = hoi.ds.slice().sort(function (a, b) { return (b.diem - b.d0) - (a.diem - a.d0) || b.huy[1] - a.huy[1]; }).map(function (p, i) { return { p: p, hang: i + 1, txt: (p.diem - p.d0) + ' điểm', phu: 'cả 4 môn' }; }); hoi = null;
  tm = 0; bk = {}; show('ketqua', lon('NHÀ VÔ ĐỊCH ĐẠI HỘI', 46) + bangKQ(kq) + '<div class="hang" style="top:950px">' + nut('hoi', 'Thi lại cả 4 môn', { phu: 1 }) + nut('menu', 'Về chọn môn', { uu: 1 }) + '</div>');
}
function tamdung() { if (man !== 'choi' || dung) return; dung = true; show('choi', '<div id="che"></div>' + lon('TẠM DỪNG', 300) + '<div class="hang" style="top:560px">' + nut('choitiep', 'Chơi tiếp', { uu: 1 }) + nut('lai', 'Chơi lại', { phu: 1 }) + nut('menu', 'Chọn môn khác', { phu: 1 }) + '</div>'); }
function bam(id) {
  G.am.mo(); G.am.play('bam'); var a = id.split(':');
  if (a[0] === 'mon') huongdan(a[1]); else if (id === 'menu') { dung = false; menu(); } else if (id === 'sanh') sanh();
  else if (id === 'banphim') { var g = giu(null); kb = { slot: 9, name: 'Bạn', pet: G.PET_IDS.filter(function (i) { return g.indexOf(i) < 0; })[0] || 'tho', level: 'easy', on: true, san: true, huy: [0, 0, 0, 0], diem: 0 }; kb.color = G.PETS[kb.pet].ao; menu(); bao('Phím cách để lắc, mũi tên lên để nhảy, chuột để chém'); }
  else if (id === 'hoi') { ready().forEach(function (p) { p.d0 = p.diem; }); hoi = { i: 0, ds: song() }; huongdan(G.MON_IDS[0]); }
  else if (id === 'tiep') huongdan(G.MON_IDS[hoi.i]); else if (id === 'doi') { cach.doi = !cach.doi; huongdan('boi'); }
  else if (id === 'batdau') batdau(); else if (id === 'lai') { if (dung) { dung = false; } batdau(); } else if (id === 'tongket') tongket();
  else if (id === 'choitiep') { dung = false; show('choi', ''); }
}
function nham() { nuts().forEach(function (n, i) { n.classList.toggle('chon', i === focus); }); }
function di(dx, dy) {
  var n = nuts(); if (!n.length) return; var a = n[focus].getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2, best = -1, bd = 1e9;
  n.forEach(function (e, i) { if (i === focus) return; var r = e.getBoundingClientRect(), x = r.left + r.width / 2 - ax, y = r.top + r.height / 2 - ay, m = x * dx + y * dy, l = Math.abs(x * dy) + Math.abs(y * dx); if (m > 4 && m + l * 2 < bd) { bd = m + l * 2; best = i; } });
  if (best >= 0) { focus = best; nham(); G.am.play('chuyen'); }
}
ui.addEventListener('click', function (e) { var n = e.target.closest('.nut'); if (n && !n.disabled) bam(n.dataset.id); });
ui.addEventListener('mousemove', function (e) { var n = e.target.closest('.nut'), i = n ? nuts().indexOf(n) : -1; if (i >= 0 && i !== focus) { focus = i; nham(); } });
document.addEventListener('pointerdown', function () { G.am.mo(); });
document.addEventListener('keydown', function (e) {
  G.am.mo(); var q = e.keyCode, live = man === 'choi' && !dung;
  if (q === 461 || q === 27 || q === 8) { e.preventDefault(); if (live) tamdung(); else if (dung) bam('choitiep'); else if (man === 'huongdan' || man === 'ketqua') bam('menu'); else if (man === 'menu') bam('sanh'); return; }
  if (live) { if (q === 32 || q === 13) { e.preventDefault(); if (!e.repeat) phim('lac'); } else if (q === 38) { e.preventDefault(); if (!e.repeat) phim('hat'); } return; }
  if (q === 37) di(-1, 0); else if (q === 39) di(1, 0); else if (q === 38) di(0, -1); else if (q === 40) di(0, 1); else if (q === 13 || q === 32) { e.preventDefault(); if (e.repeat) return; var n = nuts()[focus]; if (n) bam(n.dataset.id); return; } else return; e.preventDefault();
});
function phim(x) {
  if (!kb || pha !== 'choi') return; var m = S.mode(kb).mode;
  S.msg(kb, x === 'hat' ? { k: 'jump' } : m === 'nem' ? { k: 'throw', p: G.rnd(0.6, 1) } : m === 'boi' ? { k: 'stroke', p: 0.9 } : m === 'covu' ? { k: 'cheer' } : { k: 'step', p: 0.9 });
}
san.addEventListener('pointermove', function (e) { if (kb && man === 'choi' && !dung && pha === 'choi' && S.state) { var r = san.getBoundingClientRect(); S.state(kb, { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height, d: e.buttons ? 1 : 0 }); } });

/* ---------- nối điện thoại ---------- */
net = KN.host({ app: 'thucung', max: 4, controller: 'controller.html' });
net.on('ready', maQR).on('status', maQR).on('noqr', function () { var q = document.getElementById('qr'); if (q) q.textContent = 'Chưa vẽ được mã QR. Bạn mở trang này trên điện thoại rồi nhập mã phòng: ' + net.url.replace(/\?.*/, ''); });
net.on('join', function (q) { W = W.filter(function (p) { return p.slot !== q.slot; }); W.push(made(q)); W.sort(function (a, b) { return a.slot - b.slot; }); if (q.hello && q.hello.name) setInfo(P(q.slot), q.hello); else { if (man === 'sanh') sanh(); else dongBo(); } });
net.on('hello', function (q) { var p = P(q.slot); if (p) setInfo(p, q.hello); });
net.on('leave', function (q) { var p = P(q.slot); if (!p) return; p.on = false; if (p.san) bao(p.name + ' mất kết nối, đang nối lại'); if (man === 'sanh') sanh(); else dongBo(); });
net.on('back', function (q) { var p = P(q.slot); if (!p) return; var cu = p.on; p.on = true; if (q.hello && q.hello.name) setInfo(p, q.hello); if (!cu && p.san) bao(p.name + ' đã trở lại'); if (man === 'sanh') sanh(); else dongBo(p); });
net.on('gone', function (q) { W = W.filter(function (p) { return p.slot !== q.slot; }); if (man === 'sanh') sanh(); });
net.on('msg', function (q, m) {
  var p = P(q.slot); if (!p || !m) return; if (typeof m.p === 'number') m.p = G.clamp(m.p, 0, 1); else m.p = 0.6;
  if (m.k === 'nut') { if (doiTruong() === p && nuts().some(function (n) { return n.dataset.id === m.id && !n.dataset.tivi; })) bam(m.id); return; }
  if (m.k === 'dung') { if (doiTruong() === p) tamdung(); return; } if (m.k === 'ui') { dongBo(p); return; }
  if (man === 'choi' && !dung && pha === 'choi' && choi.indexOf(p) >= 0) S.msg(p, m); else if (man === 'ketqua' && m.k === 'cheer') G.confetti(6);
});
net.on('state', function (q, d) { var p = P(q.slot); if (p && d && man === 'choi' && !dung && pha === 'choi' && S.state && choi.indexOf(p) >= 0) S.state(p, d); });

/* ---------- vẽ ---------- */
G.the_ten = function (c, p, x, y, s, khac) { var n = khac || p.name; c.save(); c.translate(x, y); c.scale(s, s); c.font = '700 32px "Baloo 2", sans-serif'; var w = c.measureText(n).width + 40; G.pill(c, -w / 2, -22, w, 44, p.color); G.text(c, n, 0, 0, 32); c.restore(); };
function nenSan(y) { G.sky(c, 1920, 700); c.fillStyle = '#ffe066'; G.el(c, 1700, 130, 70, 70); c.fill(); for (var i = 0; i < 4; i++) G.cloud(c, ((i * 610 + t * 12) % 2400) - 200, 120 + (i % 2) * 90, 0.8 + (i % 3) * 0.2); G.stands(c, y, t * 10, t, man === 'ketqua'); G.roof(c, 0); c.fillStyle = '#5cc566'; c.fillRect(0, y + 262, 1920, 1080 - y); c.fillStyle = '#67d071'; for (i = 0; i < 8; i++) c.fillRect(i * 240, y + 262, 120, 1080 - y); }
function dienthoai(x, y, a, s) { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); c.fillStyle = '#2b2142'; G.rr(c, -38, -72, 76, 144, 16); c.fill(); c.fillStyle = '#8be9ff'; G.rr(c, -30, -58, 60, 112, 8); c.fill(); G.chan(c, 0, 0, 1, '#fff'); c.restore(); }
function demo(dt) {
  var p = song()[0] || { pet: 'tho' }, x = 440, y = 850, u = tm % 2.4, S0 = Math.sin;
  c.fillStyle = 'rgba(255,255,255,.88)'; G.rr(c, 110, 240, 720, 640, 50); c.fill(); c.fillStyle = '#bfeeff'; G.rr(c, 130, 260, 680, 600, 36); c.fill(); c.fillStyle = '#8fdc8f'; G.rr(c, 130, 760, 680, 100, 36); c.fill();
  c.strokeStyle = '#ff4d8d'; c.lineWidth = 10; c.lineCap = 'round';
  if (mon === 'chay') { var hop = u > 1.7 ? S0((u - 1.7) / 0.7 * Math.PI) : 0; G.pet(c, p.pet, x, y - 30 - hop * 130, 1.55, { dang: hop ? 'nhay' : 'chay', pha: tm * 12, t: tm, cao: hop * 84 }); dienthoai(690, 480 - hop * 130 + (hop ? 0 : S0(tm * 24) * 30), hop ? -0.2 : 0.1, 1.25); }
  else if (mon === 'lao') { var nem = u > 1.6; G.pet(c, p.pet, x - 40, y - 30, 1.55, { dang: nem ? 'nem' : 'chay', pha: tm * 12, t: tm, cam: nem ? '' : 'lao' }); if (nem) { var w = (u - 1.6) / 0.8; G.lao(c, 520 + w * 300, 520 - w * 200, -0.6, 1.2); dienthoai(640 + S0(w * 3) * 90, 700, -0.9 + w * 1.8, 1.05); } else dienthoai(690, 480 + S0(tm * 24) * 30, 0.1, 1.25); }
  else if (mon === 'boi') { c.fillStyle = '#2fb4ef'; G.rr(c, 130, 600, 680, 260, 36); c.fill(); G.swim(c, p.pet, x + 30, 690, 1.35, { pha: tm * 7, t: tm, nhanh: 0.8 }); var a = tm * 6; c.globalAlpha = 0.5; c.beginPath(); c.arc(470, 420, 92, a + 0.8, a + 5.2); c.stroke(); c.globalAlpha = 1; dienthoai(470 + Math.cos(a) * 92, 420 + S0(a) * 92, S0(a) * 0.5, 0.95); }
  else { var z = (tm % 1.1) / 1.1, q = G.easeOut(z * 1.6); G.pet(c, p.pet, 310, y - 30, 1.4, { dang: 'co', t: tm }); c.save(); c.translate(610, 440); c.fillStyle = '#ff5468'; for (var i = 0; i < 2; i++) { c.save(); c.translate(0, (i ? 1 : -1) * (6 + q * 46)); c.beginPath(); c.arc(0, 0, 82, i ? 0 : Math.PI, i ? Math.PI : 0); c.closePath(); c.fillStyle = '#ff5468'; c.fill(); c.lineWidth = 14; c.strokeStyle = '#37a845'; c.beginPath(); c.arc(0, 0, 82, i ? 0 : Math.PI, i ? Math.PI : 0); c.stroke(); c.restore(); } c.restore(); c.strokeStyle = '#fff'; c.lineWidth = 16; c.beginPath(); c.moveTo(450, 480); c.lineTo(450 + 330 * q, 480 - 80 * q); c.stroke(); dienthoai(480 + 260 * q, 690 - 40 * q, -0.7 + q * 1.4, 1.05); }
}
var bk = {};
function buc() {
  var X = { 1: 600, 2: 316, 3: 884 }, Hh = { 1: 250, 2: 170, 3: 120 }, Y = 900, M = { 1: '#ffd23c', 2: '#cfd8e6', 3: '#e59a5a' }, at = { 3: 0.5, 2: 1.4, 1: 2.4 };
  c.save(); c.globalAlpha = 0.16; c.fillStyle = '#fff'; for (var i = 0; i < 6; i++) { c.beginPath(); c.moveTo(600, 420); var a = i * 1.05 + t * 0.25; c.lineTo(600 + Math.cos(a) * 900, 420 + Math.sin(a) * 900); c.lineTo(600 + Math.cos(a + 0.35) * 900, 420 + Math.sin(a + 0.35) * 900); c.fill(); } c.restore();
  [3, 2, 1].forEach(function (h) { var x = X[h], w = 270; c.fillStyle = 'rgba(40,20,60,.2)'; c.fillRect(x - w / 2 + 12, Y - Hh[h] + 14, w, Hh[h]); var g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, '#fff'); g.addColorStop(1, '#dcd6ff'); c.fillStyle = g; c.fillRect(x - w / 2, Y - Hh[h], w, Hh[h]); c.fillStyle = M[h]; c.fillRect(x - w / 2 - 8, Y - Hh[h] - 8, w + 16, 30); G.text(c, h, x, Y - Hh[h] / 2 + 14, 92, { fill: G.shade(M[h], -0.15) }); });
  kq.forEach(function (r) {
    var h = r.hang, ds = r.ds || [r.p]; if (h > 3) { G.pet(c, r.p.pet, 1092, Y + 40, 0.72, { dang: 'co', t: t }); return; }
    var tt = tm - at[h]; if (tt < 0) return; if (!bk[h]) { bk[h] = 1; G.am.play(h === 1 ? 'huy' : 'vao'); G.am.reo(h === 1 ? 0.16 : 0.08); if (h === 1) { G.confetti(110); G.confetti(60, 600, 700); } }
    var dy = (1 - G.back(tt * 1.8)) * -260; ds.forEach(function (p, i) { G.pet(c, p.pet, X[h] + (ds.length > 1 ? (i - 0.5) * 118 : 0), Y - Hh[h] - 10 + dy, ds.length > 1 ? 0.95 : 1.25, { dang: h === 1 || tt < 1.4 ? 'mung' : 'co', t: t + i * 0.4 + h, huy: h }); });
  });
  if (tm > 2.6 && Math.random() < 0.3) G.confetti(2);
}
function draw() {
  c.setTransform(k, 0, 0, k, 0, 0);
  if (man === 'choi') { S.draw(c, t); if (pha === 'dem') { var n = Math.ceil(dem - 0.6), u = 1 - (dem - 0.6 - Math.floor(dem - 0.6)); c.fillStyle = 'rgba(35,20,80,.35)'; c.fillRect(0, 0, 1920, 1080); if (dem > 3.6 - 0.001) n = 3; c.save(); c.translate(960, 520); var z = G.back(u * 2.6); c.scale(z, z); G.text(c, n > 0 ? n : 'BẮT ĐẦU!', 0, 0, n > 0 ? 420 : 250, { fill: '#ffe066', stroke: '#33205f' }); c.restore(); } if (!S.tuve) G.partsDraw(c); return; }
  nenSan(man === 'sanh' || man === 'menu' ? 560 : 470);
  if (man === 'huongdan') demo(); if (man === 'ketqua' && kq) buc();
  G.partsDraw(c);
}
var last = 0, slow = 0, cnt = 0;
function step(dt) {
  t += dt; tm += dt; G.partsUpdate(dt);
  if (man !== 'choi' || dung) return;
  if (pha === 'dem') { var a = Math.ceil(dem - 0.6); dem -= dt; var b = Math.ceil(dem - 0.6); if (!step.k) { step.k = 1; G.am.play('dem'); } if (a !== b) G.am.play(b > 0 ? 'dem' : 'batdau'); if (dem <= 0) { step.k = 0; pha = 'choi'; dongBo(); G.am.nhac(G.MON[mon].nhac); W.forEach(function (p) { G.rung(p, 150, '#5ee06a', 1040); }); } if (S.update.length > 1) S.update(dt, false); }
  else if (pha === 'choi') { if (S.update(dt, true)) { pha = 'xong'; dem = 0.6; G.am.play('coi'); dongBo(); } }
  else { dem -= dt; if (dem <= 0) trao(); }
}
function loop(now) {
  var d = (now - last) / 1000 || 0; last = now; step(Math.min(0.05, d)); draw();
  if (!document.hidden && d < 0.5) { cnt++; if (d > 0.026) slow++; if (cnt >= 180) { if (slow > 90 && k > 0.45) { size.max = k * 0.82; size(); } cnt = slow = 0; } }   // máy yếu thì tự giảm độ nét cho mượt
  requestAnimationFrame(loop);
}
G.thu = { buoc: step, ve: draw, xem: function () { return { man: man, pha: pha, mon: mon, W: W, S: S, kq: kq, t: t, k: k }; }, kb: phim };
size(); sanh(); if (document.fonts && document.fonts.load) document.fonts.load('700 40px "Baloo 2"', 'Thế vận hội ớ').then(function () { if (man === 'sanh') sanh(); });
requestAnimationFrame(loop);
})();
