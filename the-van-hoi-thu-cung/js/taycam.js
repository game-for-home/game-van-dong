/* Trang điện thoại: nhập tên, chọn thú cưng, bật cảm biến, rồi thành tay cầm. */
(function () {
'use strict';
var G = window.G, KN = window.KetNoi, CB = window.CamBien, $ = function (i) { return document.getElementById(i); }, M = $('man');
var nho = {}; try { nho = JSON.parse(localStorage.getItem('tvh') || '{}'); } catch (e) {}
var me = { name: nho.name || '', pet: G.PETS[nho.pet] ? nho.pet : 'tho', level: nho.level === 'adult' ? 'adult' : 'easy' }, vao = false, cam = '', U = null, dang = '', giu = [], tuchon = !!nho.pet;
var link = KN.join({ app: 'thucung', hello: {} }), dt = window.DongTac(function (d) { link.send(d); }, function (d) { link.state(d); });
var esc = function (s) { return String(s).replace(/[&<>"']/g, function (x) { return '&#' + x.charCodeAt(0) + ';'; }); };
dt.level = CB.level = me.level; CB.onSample(dt.mau);

function trang(ten, html) { dang = ten; M.innerHTML = html; M.scrollTop = 0; }
function matThu(e, pet) { var c = e.getContext('2d'); c.clearRect(0, 0, 96, 96); c.save(); c.translate(46, pet === 'tho' ? 64 : 56); var s = pet === 'tho' ? 0.5 : 0.62; c.scale(s, s); G.head(c, pet, {}); c.restore(); }
function dau() { $('ten').textContent = vao ? me.name : 'Thế Vận Hội Thú Cưng'; matThu($('mat'), me.pet); }

/* ---------- nhập mã phòng (khi không quét QR) ---------- */
function nhapMa(loi) {
  trang('ma', '<div class="trang"><h2>Mã phòng trên tivi</h2><input id="nhapma" maxlength="4" autocomplete="off" autocapitalize="characters" aria-label="Mã phòng">' + (loi ? '<div class="nhac">' + loi + '</div>' : '<div style="height:16px"></div>') + '<button class="to" id="vaoma">Vào phòng</button></div>');
  $('vaoma').onclick = function () { var v = $('nhapma').value.trim(); if (v.length >= 4) { link.start(v); hoso(); } };
}
/* ---------- hồ sơ ---------- */
function hoso(loi) {
  var h = '<div class="trang"><h2>Tên của bạn</h2><input id="nhapten" maxlength="12" autocomplete="off" placeholder="Ví dụ: Bi" value="' + esc(me.name) + '"><h2>Chọn thú cưng</h2><div class="thu">' +
    G.PET_IDS.map(function (i) { return '<button data-pet="' + i + '"><canvas width="96" height="96"></canvas>' + G.PETS[i].ten + '</button>'; }).join('') + '</div><h2>Độ nhạy</h2><div class="muc"><button data-muc="easy">Dễ<small>cho bé 6 tuổi</small></button><button data-muc="adult">Vừa<small>cho người lớn</small></button></div>' +
    '<div class="nhac">' + (loi || 'Cầm chặt điện thoại bằng 2 tay, đứng cách tivi và các bạn ít nhất 2 mét. Có dây đeo thì đeo vào cổ tay nhé.') + '</div><button class="to" id="thamgia">' + (vao ? 'XONG' : 'BẬT CẢM BIẾN & THAM GIA') + '</button></div>';
  trang('hoso', h); [].forEach.call(M.querySelectorAll('[data-pet]'), function (b) { matThu(b.firstChild, b.dataset.pet); b.onclick = function () { me.pet = b.dataset.pet; tuchon = true; to(); dau(); }; });
  [].forEach.call(M.querySelectorAll('[data-muc]'), function (b) { b.onclick = function () { me.level = b.dataset.muc; to(); }; });
  $('nhapten').oninput = function () { me.name = this.value; }; $('thamgia').onclick = thamgia; to();
}
function to() {
  if (dang !== 'hoso') return; var con = G.PET_IDS.filter(function (i) { return giu.indexOf(i) < 0; }); if (giu.indexOf(me.pet) >= 0 && con.length) { me.pet = con[0]; dau(); }
  [].forEach.call(M.querySelectorAll('[data-pet]'), function (b) { b.className = b.dataset.pet === me.pet ? 'chon' : ''; b.disabled = giu.indexOf(b.dataset.pet) >= 0; }); [].forEach.call(M.querySelectorAll('[data-muc]'), function (b) { b.className = b.dataset.muc === me.level ? 'chon' : ''; });
}
function thamgia() {
  me.name = $('nhapten').value.replace(/\s+/g, ' ').trim() || G.PETS[me.pet].ten.split(' ')[0]; $('nhapten').blur(); CB.sound(); dt.level = CB.level = me.level;
  try { localStorage.setItem('tvh', JSON.stringify(me)); } catch (e) {}
  var b = $('thamgia'); b.textContent = 'Đang bật cảm biến...'; b.disabled = true;
  CB.ask().then(function (r) { cam = r; vao = true; CB.buzz(60, '#5ee06a', 880); link.hello({ name: me.name, pet: me.pet, level: me.level }); link.send({ k: 'ui' }); dau(); trang('doi', giua('Đang vào sân...')); if (U) ve(U); });
}
var LOI = { denied: 'Cảm biến đang bị tắt nên bạn chơi bằng nút bấm. Muốn lắc tay: đóng hẳn trang này, quét lại mã rồi chọn Cho phép.', insecure: 'Trang chưa chạy bằng https nên không dùng được cảm biến. Bạn vẫn chơi được bằng nút bấm.', none: 'Máy này không có cảm biến chuyển động. Bạn vẫn chơi được bằng nút bấm.' };

/* ---------- tay cầm ---------- */
function giua(s, them) { return '<div class="giua"><canvas id="thu" width="380" height="440"></canvas>' + esc(s) + (them || '') + '</div>'; }
function veThu(dang) { var e = $('thu'); if (!e) return; var c = e.getContext('2d'); c.scale(1.7, 1.7); G.pet(c, me.pet, 108, 246, 0.95, { t: 1, dang: dang || 'co' }); }
function nhan(e, f) { e.addEventListener('pointerdown', function (v) { v.preventDefault(); e.classList.add('an'); f(v); }); ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { e.addEventListener(n, function () { e.classList.remove('an'); }); }); }
function hai(k) { return '<div class="doi"><button class="nhan xanh" data-tay="' + k + '">TRÁI</button><button class="nhan xanh" data-tay="' + k + '">PHẢI</button></div>'; }
function ve(u) {
  U = u; giu = u.giu || []; if (u.me) { me.pet = u.me.pet; me.name = u.me.name; dau(); } else if (vao) return;
  if (!vao) { to(); return; } $('dung').hidden = !u.dung; dt.dat(u.mode); dt.cham = false; if (dang === 'hoso') { to(); if (u.mode === 'menu' || u.mode === 'cho') return; }
  var key = u.mode + '|' + u.man + '|' + u.nhac + '|' + (u.nut ? JSON.stringify(u.nut) : '') + '|' + (u.huyMoi || '') + cam, co = cam === 'ok'; if (key === dang) return;
  var tay = !co && { chay: 'Bấm TRÁI, PHẢI thật nhanh!', da: 'Bấm TRÁI, PHẢI thật nhanh!', boi: 'Bấm TRÁI, PHẢI để quạt tay!', nem: 'Bấm NÉM để phóng lao!', chem: 'Vuốt để chém!' }[u.mode];
  var dau1 = '<div class="dieu"><h1>' + esc(tay || u.nhac) + '</h1>' + (co ? '<div class="do"><i id="do"></i></div>' : '');
  if (u.mode === 'menu') {
    trang(key, '<div class="trang">' + (u.huyMoi && u.huyMoi < 4 ? '<div style="text-align:center">' + G.HUY(u.huyMoi).replace('<svg', '<svg style="height:96px"') + '</div>' : '') + (cam !== 'ok' ? '<div class="nhac">' + LOI[cam] + '</div>' : u.man === 'huongdan' ? '<div class="nhac">Cầm chặt điện thoại bằng 2 tay nhé!</div>' : '<h2>' + (u.man === 'sanh' ? 'Bạn là đội trưởng!' : 'Bạn chọn nhé') + '</h2>') +
      u.nut.map(function (n, i) { return '<button class="lc' + (n.phu || n.hinh ? '' : ' chinh') + '" data-nut="' + i + '">' + (G.HINH[n.hinh] || '') + '<span>' + esc(n.ten) + '</span></button>'; }).join('') + '<button class="nho" id="sua">Đổi thú cưng hoặc độ nhạy</button></div>');
    [].forEach.call(M.querySelectorAll('[data-nut]'), function (b) { b.onclick = function () { CB.sound(); link.send({ k: 'nut', id: u.nut[+b.dataset.nut].id }); }; }); $('sua').onclick = function () { hoso(); };
  } else if (u.mode === 'chay') {
    trang(key, dau1 + (co ? '' : hai('step') + '<div style="height:12px"></div>') + '<button class="nhan" id="nhay">NHẢY' + (co ? '<small>hoặc hất điện thoại lên</small>' : '') + '</button></div>'); nhan($('nhay'), function () { $('nhay').classList.remove('nhay'); link.send({ k: 'jump' }); });
  } else if (u.mode === 'da' || u.mode === 'boi') {
    var k = u.mode === 'da' ? 'step' : 'stroke'; trang(key, dau1 + (co ? '<div class="nhan xanh giua" style="position:static">' + (u.mode === 'da' ? 'LẮC! LẮC! LẮC!' : 'QUẠT TAY!') + '<small>' + (u.mode === 'da' ? 'càng nhanh càng khỏe' : 'hoặc xoay cổ tay thật nhanh') + '</small></div>' : hai(k)) + '</div>');
  } else if (u.mode === 'nem') {
    trang(key, dau1 + (co ? '<div class="nhan vang giua" style="position:static">VUNG TAY!<small>từ sau ra trước, giữ chặt máy</small></div><button class="nhan phu" id="nem">hoặc bấm NÉM</button></div>' : '<button class="nhan" id="nem">NÉM</button></div>')); nhan($('nem'), function () { link.send({ k: 'throw', p: 0.62 + Math.random() * 0.3 }); });
  } else if (u.mode === 'chem') {
    trang(key, dau1 + '<div class="vuot" id="vuot">Vuốt ở đây để chém<canvas id="vk"></canvas></div></div>'); vuot($('vuot'), $('vk'));
  } else if (u.mode === 'covu') {
    trang(key, dau1.replace(/<div class="do">.*?<\/div>/, '') + '<button class="nhan" id="cv">CỔ VŨ<small>bấm thật nhiều nhé</small></button></div>'); var luc = 0; nhan($('cv'), function () { var n = Date.now(); if (n - luc > 90) { luc = n; link.send({ k: 'cheer' }); if (navigator.vibrate) navigator.vibrate(12); } });
  } else {
    var huy = u.huyMoi && u.huyMoi < 4 ? '<div class="giua">' + G.HUY(u.huyMoi) + ['', 'Huy chương Vàng!', 'Huy chương Bạc!', 'Huy chương Đồng!'][u.huyMoi] + '<p>' + esc(u.nhac) + '</p></div>' : '';
    trang(key, huy || giua(u.nhac || 'Nhìn lên tivi nhé', cam !== 'ok' ? '<p>' + LOI[cam] + '</p>' : '<p>Cầm chặt điện thoại bằng 2 tay nhé</p>') + (u.man === 'choi' ? '' : '<button class="nho" id="sua" style="position:absolute;left:0;bottom:6px">Đổi thú cưng hoặc độ nhạy</button>')); veThu(); if ($('sua')) $('sua').onclick = function () { hoso(); };
  }
  [].forEach.call(M.querySelectorAll('[data-tay]'), function (b) { nhan(b, function () { link.send({ k: b.dataset.tay, p: b.dataset.tay === 'stroke' ? 0.75 : 0.85 }); }); });
}
function vuot(e, cv) {
  var r = e.getBoundingClientRect(), c = cv.getContext('2d'), l = null, id = null; cv.width = r.width; cv.height = r.height;
  function gui(v) { var x = (v.clientX - r.left) / r.width, y = (v.clientY - r.top) / r.height; link.state({ x: x, y: y * 0.9, d: 1 }); if (l) { c.strokeStyle = '#8ff4ff'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(l[0], l[1]); c.lineTo(x * r.width, y * r.height); c.stroke(); } l = [x * r.width, y * r.height]; }
  e.addEventListener('pointerdown', function (v) { v.preventDefault(); if (id !== null) return; id = v.pointerId; r = e.getBoundingClientRect(); try { e.setPointerCapture(id); } catch (x) {} dt.cham = true; l = null; link.state({ x: 0, y: 0, u: 1 }); gui(v); });
  e.addEventListener('pointermove', function (v) { if (v.pointerId === id) gui(v); });
  function tha(v) { if (v.pointerId !== id) return; id = null; dt.cham = false; link.state({ x: 0, y: 0, u: 1 }); }
  e.addEventListener('pointerup', tha); e.addEventListener('pointercancel', tha);
  (function mo() { if (!cv.isConnected) return; c.globalCompositeOperation = 'destination-out'; c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(0, 0, cv.width, cv.height); c.globalCompositeOperation = 'source-over'; requestAnimationFrame(mo); })();
}
setInterval(function () { var d = $('do'); if (d) d.style.transform = 'scaleX(' + Math.min(1, dt.muc) + ')'; dt.muc *= 0.9; }, 60);
$('dung').onclick = function () { link.send({ k: 'dung' }); };

/* ---------- kết nối ---------- */
link.on('msg', function (d) {
  if (!d) return; if (d.k === 'ui') ve(d);
  else if (d.k === 'rung') { if (d.mau) CB.buzz(d.ms, d.mau, d.hz); else if (navigator.vibrate) navigator.vibrate(d.ms); }
  else if (d.k === 'nhay') { var n = $('nhay'); if (navigator.vibrate) navigator.vibrate(25); if (n) { n.classList.add('nhay'); setTimeout(function () { n.classList.remove('nhay'); }, 900); } }
});
link.on('open', function () { link.send({ k: 'ui' }); });
link.on('status', function (s) {
  var T = { connecting: ['Đang nối', 'cho'], retry: ['Đang nối lại', 'cho'], open: ['Đã nối', ''], blocked: ['Không nối được', 'hong'], noroom: ['Chưa thấy tivi', 'hong'], full: ['Đủ 4 bạn', 'hong'], out: ['Đã rời phòng', 'hong'], unsupported: ['Không hỗ trợ', 'hong'], nolib: ['Lỗi mạng', 'hong'] }[s]; if (!T) return; $('tt').textContent = T[0]; $('tt').className = T[1];
  if (s === 'full') trang('het', giua('Sân đã đủ 4 bạn', '<p>Khi có bạn rời sân, hãy quét lại mã trên tivi.</p>')), veThu();
  else if (s === 'noroom' && dang !== 'ma') $('tt').textContent = 'Chưa thấy tivi';
  else if (s === 'blocked') { if (dang === 'hoso') hoso('Chưa nối được với tivi. Hãy để điện thoại và tivi dùng chung một Wi-Fi, tắt VPN, rồi quét lại mã.'); }
  else if (s === 'unsupported' || s === 'nolib') trang('loi', giua(s === 'nolib' ? 'Chưa tải được phần kết nối' : 'Trình duyệt này không nối được', '<p>Hãy mở bằng Safari trên iPhone hoặc Chrome trên Android.</p>')), veThu();
});
document.addEventListener('contextmenu', function (e) { e.preventDefault(); }); document.addEventListener('gesturestart', function (e) { e.preventDefault(); });
G.thu = { dt: dt, link: link, xem: function () { return { dang: dang, cam: cam, U: U }; } };
dau(); if (link.room) { hoso(); link.start(); } else nhapMa();
})();
