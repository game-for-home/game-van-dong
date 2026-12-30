// Tay cầm trên điện thoại. iPhone không cho trang web rung nên máy nào cũng chớp màn hình và kêu.
(function () {
'use strict';
function $(s) { return document.querySelector(s); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
function get(k, d) { try { var v = localStorage.getItem('dttv-p-' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
function put(k, v) { try { localStorage.setItem('dttv-p-' + k, JSON.stringify(v)); } catch (e) {} }
var app = $('#app'), room = window.KetNoi.param('room'), info = null, view = { k: 'wait' }, me = null, status = 'idle', page = 'form', busyTill = 0;
var form = get('me', { name: '', avatar: '🦄', team: 'blue', sid: 0 }), joined = false;
try { joined = sessionStorage.getItem('dttv-in') === room && !!room; } catch (e) {}
function hello() { return { ok: joined, name: form.name, avatar: form.avatar, team: form.team, sid: form.sid }; }

// ---- âm thanh, rung, chớp
var ctx = null;
function wake() {
  var C = window.AudioContext || window.webkitAudioContext; if (!ctx && C) ctx = new C(); if (ctx && ctx.state !== 'running') ctx.resume();
  if (!wake.sp && window.speechSynthesis) { wake.sp = 1; try { var u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch (e) {} }
  if (!wake.lock && navigator.wakeLock) { navigator.wakeLock.request('screen').then(function (l) { wake.lock = l; l.addEventListener('release', function () { wake.lock = null; }); }, function () {}); }
}
['touchend', 'click'].forEach(function (e) { document.addEventListener(e, wake, true); });
function beep(f, at, d, type) { if (!ctx || ctx.state !== 'running') return; var t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain(); o.type = type || 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.25, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + d); }
function vib(p) { if (navigator.vibrate) try { navigator.vibrate(p); } catch (e) {} }
function flash(c, text, sec) { var f = $('#flash'); f.className = ''; f.style.background = c; f.style.setProperty('--t', (sec || .45) + 's'); f.textContent = text || ''; void f.offsetWidth; f.className = 'on'; }
var FX = {
  ok: function (m) { vib(70); beep(660, 0, .12); beep(990, .1, .2); flash('#2fc46d', m); },
  no: function (m) { vib([120, 60, 120]); beep(170, 0, .3, 'sawtooth'); flash('#ff2d2d', m || 'Chưa đúng, chờ 2 giây!', 1.4); busyTill = Date.now() + 2000; setTimeout(function () { if (view.k === 'tug') draw(); }, 2050); },
  win: function (m) { vib([80, 50, 80, 50, 240]); [523, 659, 784, 1047].forEach(function (f, i) { beep(f, i * .11, .25); }); flash('#ff9d1f', '🎉 ' + m, 2.6); },
  lose: function (m) { vib(200); flash('#5b3bb0', m, 2.6); },
  turn: function () { vib([200, 80, 200]); beep(880, 0, .12, 'square'); beep(880, .18, .12, 'square'); flash('#ffd23f'); },
  boom: function (m) { vib([500, 60, 400]); beep(70, 0, 1, 'sawtooth'); flash('#ff2d2d', '💥 ' + m, 2.6); }
};

// ---- nối với tivi
var link = window.KetNoi.join({ app: 'tiec-vui', hello: hello() });
link.on('status', function (s) { status = s; bar(); if (s !== 'open' && page !== 'list') draw(); if (s === 'open') draw(); });
link.on('msg', function (d) {
  if (d.t === 'info') { var same = info && JSON.stringify(info) === JSON.stringify(d); info = d; if (!same && page === 'form' && !joined) keep(draw); }
  else if (d.t === 'view') { me = d.me; view = d.v || { k: 'wait' }; bar(); if (joined && page !== 'list') draw(); }
  else if (d.t === 'fx' && FX[d.k]) FX[d.k](d.m || '');
  else if (d.t === 'say' && window.speechSynthesis) { try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(d.text); u.lang = 'en-US'; u.rate = .85; speechSynthesis.speak(u); } catch (e) {} }
  else if (d.t === 'got') { var g = $('.res'); if (g) { g.textContent = (d.ok ? '✅ ' : '⚠️ ') + d.m; } }
});
// Vẽ lại mà không mất chữ đang gõ
function keep(f) { var n = $('#name'); if (n) form.name = n.value; if (document.activeElement === n && n) return; f(); }
var MSG = { connecting: 'Đang nối với tivi…', retry: 'Mất kết nối, đang nối lại…', blocked: 'Chưa nối được. Kiểm tra điện thoại và tivi có chung Wi-Fi không, thử tắt 4G.', noroom: 'Không thấy phòng này trên tivi', full: 'Phòng đã đủ 12 điện thoại rồi.', out: 'Bạn đã được mời ra khỏi phòng.', unsupported: 'Trình duyệt này không hỗ trợ. Hãy mở bằng Safari hoặc Chrome.', nolib: 'Chưa tải được phần kết nối. Kiểm tra mạng rồi tải lại trang.', idle: '' };
function bar() { document.body.className = joined && me ? me.team : ''; $('#top').innerHTML = joined && me ? '<span>' + esc(me.avatar) + '</span><b>' + (me.star ? '👑 ' : '') + esc(me.name) + '</b><i>' + (status === 'open' ? '🟢 ' : '🟠 ') + esc(link.room) + '</i>' : '<span>🎪</span><b>Đấu trường tiệc vui</b><i>' + esc(link.room) + '</i>'; }
function send(d) { wake(); return link.send(d); }
// Nút bấm ăn ngay lúc chạm
function press(b, f) { if (!b) return; var last = 0; function go(e) { if (b.disabled) return; if (e.type === 'click' && Date.now() - last < 700) return; last = Date.now(); if (e.cancelable && e.type !== 'click') e.preventDefault(); b.classList.add('dn'); setTimeout(function () { b.classList.remove('dn'); }, 110); wake(); f(); } b.addEventListener('touchstart', go, { passive: false }); b.addEventListener('click', go); }

function draw() {
  app.className = '';
  if (!link.room || page === 'room') return page === 'room' && $('#rm') ? 0 : askRoom();
  if (status !== 'open') { app.innerHTML = '<div class="mid"><div class="av">' + (/full|out|noroom|blocked|unsup|nolib/.test(status) ? '😿' : '🛰️') + '</div><h1>' + esc(MSG[status] || 'Đang nối…') + '</h1>' + (status === 'noroom' ? '<p>Mã vừa dùng: <b>' + esc(link.room) + '</b>. Xem mã đang hiện trên màn hình chính rồi nhập lại, hoặc quét lại mã QR.</p><p><button class="btn nw">NHẬP MÃ KHÁC</button></p>' + MAIN : /out|full|blocked/.test(status) ? '<p><button class="btn re">Thử lại</button></p>' : '') + '</div>'; var nw = $('.nw'); if (nw) nw.onclick = function () { link.stop(); askRoom(); }; var r = $('.re'); if (r) r.onclick = function () { link.start(link.room); }; return; }
  if (page === 'list') return listPage();
  if (!joined) { page = 'form'; return formPage(); }
  page = 'play'; (V[view.k] || V.wait)();
}
// Mã do tivi tạo có đúng 4 ký tự, không bao giờ có 0, 1, O, I, L
var MAIN = '<p class="mainlink">Đang mở trên tivi hoặc máy tính để chơi? <a href="index.html">Mở màn hình chính</a></p>';
function askRoom() {
  page = 'room';
  app.innerHTML = '<div class="mid"><div class="av">📺</div><h1>Nhập mã phòng trên tivi</h1><p style="width:100%"><input class="t" id="rm" maxlength="4" autocapitalize="characters" autocomplete="off" style="text-align:center;font-size:36px;letter-spacing:8px"></p><p style="width:100%"><button class="btn go">VÀO PHÒNG</button></p><p class="err"></p>' + MAIN + '</div>';
  $('.go').onclick = function () { var v = $('#rm').value.trim().toUpperCase(); if (!/^[A-HJKMNP-Z2-9]{4}$/.test(v)) { $('.err').textContent = 'Mã phòng có 4 ký tự và không có số 0, số 1, chữ O, I, L. Bạn xem lại trên tivi nhé.'; return; } room = v; page = 'form'; try { joined = sessionStorage.getItem('dttv-in') === v; } catch (e) {} link.hello(hello()); link.start(v); bar(); draw(); };
}
function formPage() {
  var ro = info && info.roster || [], av = info && info.avatars || ['🦄', '🐰', '🐯', '🐼', '🦊', '🐸', '🐵'], tk = {}; (info && info.taken || []).forEach(function (t) { if (t[1] !== link.slot) tk[t[0]] = 1; });
  if (!ro.some(function (r) { return r[0] === form.sid; }) || tk[form.sid]) form.sid = 0;
  app.className = 'scroll';
  app.innerHTML = (ro.length ? '<h3>Bạn có trong danh sách lớp không?</h3><select id="sid"><option value="0">Không, em là khách</option>' + ro.map(function (r) { return '<option value="' + r[0] + '"' + (form.sid === r[0] ? ' selected' : '') + (tk[r[0]] ? ' disabled' : '') + '>' + (r[0] < 10 ? '0' : '') + r[0] + '. ' + esc(r[1]) + '</option>'; }).join('') + '</select>' : '') +
    '<div id="nm"' + (form.sid ? ' style="display:none"' : '') + '><h3>Tên của bạn</h3><input class="t" id="name" maxlength="14" autocomplete="off" placeholder="Ví dụ: Bố, Mẹ, Bi" value="' + esc(form.name) + '"></div><h3>Chọn nhân vật</h3><div class="pick">' + av.map(function (a) { return '<button data-a="' + a + '" class="' + (a === form.avatar ? 'on' : '') + '">' + a + '</button>'; }).join('') + '</div>' +
    '<h3>Chọn đội</h3><div class="team"><button data-t="blue" class="' + (form.team === 'blue' ? 'on' : '') + '">🔵 Đội Xanh</button><button data-t="red" class="r ' + (form.team === 'red' ? 'on' : '') + '">🔴 Đội Đỏ</button></div><button class="btn go">VÀO TIỆC THÔI! 🎉</button><p class="err"></p>' + tools();
  each('.pick button', function (b) { b.onclick = function () { form.avatar = b.dataset.a; each('.pick button', function (x) { x.className = x === b ? 'on' : ''; }); }; });
  each('.team button', function (b) { b.onclick = function () { form.team = b.dataset.t; each('.team button', function (x) { x.classList.toggle('on', x === b); }); }; });
  if ($('#sid')) $('#sid').onchange = function () { form.sid = +this.value; $('#nm').style.display = form.sid ? 'none' : ''; };
  $('.go').onclick = function () {
    form.name = $('#name').value.trim(); if (!form.name && !form.sid) { $('.err').textContent = 'Bạn nhập tên đã nhé!'; $('#name').focus(); return; }
    joined = true; put('me', form); try { sessionStorage.setItem('dttv-in', link.room); } catch (e) {} view = { k: 'wait' }; link.hello(hello()); vib(60); draw();
  };
  bindTools();
}
function each(s, f) { Array.prototype.forEach.call(document.querySelectorAll(s), f); }
function tools() { return '<h3></h3><button class="btn ghost ls" data-k="roster">🎒 Gửi danh sách lớp lên tivi</button><h3></h3><button class="btn ghost ls" data-k="gifts">🎁 Gửi quà cho các ô lên tivi</button><h3></h3><button class="btn ghost ls" data-k="quiz">📝 Gửi câu hỏi hoặc link bảng tính</button>'; }
function bindTools() { each('.ls', function (b) { b.onclick = function () { page = 'list'; listPage.kind = b.dataset.k; draw(); }; }); }
function listPage() {
  var ro = listPage.kind === 'roster', qz = listPage.kind === 'quiz', old = $('textarea') ? $('textarea').value : ''; app.className = 'scroll';
  app.innerHTML = '<h1>' + (ro ? 'Gửi danh sách lớp' : qz ? 'Gửi câu hỏi mới' : 'Gửi quà cho các ô') + '</h1><p>' + (ro ? 'Trên tivi bấm NẠP DANH SÁCH LỚP trước, rồi dán vào đây, mỗi dòng một họ tên.' : qz ? 'Trên tivi bấm 📝 Bộ câu hỏi trước. Dán link Google Sheets, hoặc gõ mỗi dòng một câu: Câu hỏi | đúng | sai | sai | sai' : 'Trên tivi mở Tiệc cupcake, bấm ⚙️ Quà trước, rồi nhập mỗi dòng một món quà.') + '</p><h3></h3><textarea></textarea><h3></h3><input type="file" accept=".txt,.csv,.js,text/plain"><h3></h3><button class="btn go">GỬI LÊN TIVI</button><p class="res"></p><button class="btn ghost bk">Quay lại</button>';
  $('textarea').value = old; $('input').onchange = function () { var f = this.files[0], r = new FileReader(); if (!f) return; r.onload = function () { $('textarea').value = r.result; }; r.readAsText(f); };
  $('.go').onclick = function () { var t = $('textarea').value.trim(); if (!t) return; $('.res').textContent = send({ t: 'list', kind: listPage.kind, text: t }) ? 'Đang gửi…' : '⚠️ Chưa nối với tivi, thử lại nhé.'; };
  $('.bk').onclick = function () { page = joined ? 'play' : 'form'; draw(); };
}
function mid(av, h, m) { app.innerHTML = '<div class="mid"><div class="av">' + esc(av) + '</div><h1>' + esc(h) + '</h1>' + (m ? '<p>' + esc(m) + '</p>' : '') + '</div>' + emos(); bindEmos(); }
function giant(cls, big, small, on, f) { app.innerHTML = '<button class="btn giant ' + cls + (on ? ' pulse' : '') + '"' + (on ? '' : ' disabled') + '><span>' + esc(big) + '</span><small>' + esc(small || '') + '</small></button>' + emos(); press($('.giant'), f); bindEmos(); }
function emos() { return '<div class="emos">' + ['❤️', '😂', '👏', '🎉', '😱', '🔥'].map(function (e) { return '<button>' + e + '</button>'; }).join('') + '</div>'; }
var lastEmo = 0; function bindEmos() { each('.emos button', function (b) { press(b, function () { if (Date.now() - lastEmo < 350) return; lastEmo = Date.now(); vib(20); send({ t: 'emo', e: b.textContent }); }); }); }
var V = {
  wait: function () {
    var a = me || form; app.className = 'scroll'; mid(a.avatar, me ? 'Chào ' + me.name + '!' : 'Đang vào…', 'Nhìn lên tivi nhé, trò chơi sắp bắt đầu.');
    app.insertAdjacentHTML('beforeend', '<button class="btn ghost ed">✏️ Đổi tên, nhân vật, đội</button>' + tools()); $('.ed').onclick = function () { joined = false; page = 'form'; draw(); }; bindTools();
  },
  cup: function () { if (view.mine) giant('pink', (view.icon || '🧁') + ' MỞ Ô CỦA TÔI', view.mine, true, function () { vib(60); send({ t: 'cup' }); }); else mid(view.icon || '🧁', view.title || 'Tiệc cupcake', 'Chọn một ô trên tivi nhé!'); },
  wheel: function () { giant('', view.step === 2 ? '🎡 QUAY THỬ THÁCH' : '🎡 QUAY NGAY', view.on ? '' : view.step === 2 && view.who ? 'Chờ ' + view.who + ' quay thử thách' : 'Vòng quay đang chạy…', view.on, function () { vib(80); send({ t: 'spin' }); }); },
  duck: function () { giant('cyan', view.on ? '🦆 VỖ CÁNH!' : '🦆 Chờ xuất phát', view.on ? 'Bấm liên tục cho vịt bơi nhanh' : 'Nhìn lên tivi nhé', view.on, function () { vib(15); send({ t: 'tap' }); }); },
  tug: function () {
    if (view.wait) return mid('💪', 'Chuẩn bị kéo co!', 'Câu hỏi sẽ hiện ngay trên máy này');
    var lock = Date.now() < busyTill || !view.open; app.innerHTML = '<div class="tq"><span>' + esc(view.q) + '</span></div><div class="four">' + view.a.map(function (a, i) { var bad = view.bad.indexOf(i) >= 0; return '<button class="btn b' + i + (bad ? ' bad' : '') + (view.emo ? ' emo' : '') + '"' + (bad || lock ? ' disabled' : '') + '><u>' + 'ABCD'[i] + '</u><span>' + esc(a) + '</span></button>'; }).join('') + '</div>';
    each('.four .btn', function (b) { var i = [].indexOf.call(b.parentNode.children, b); press(b, function () { vib(40); send({ t: 'ans', i: i, n: view.n }); }); });
  },
  card: function () { if (view.mine) giant('pink', '🂠 RÚT THẺ', 'Đến lượt bạn!', true, function () { vib(60); send({ t: 'draw' }); }); else mid('🃏', 'Đến lượt ' + view.who, 'Cổ vũ bạn ấy nào!'); },
  bomb: function () { if (view.mine) giant('pink', '💣 CHUYỂN BOM ➜', view.word, true, function () { vib(60); send({ t: 'pass', n: view.n }); }); else mid('💣', view.run ? 'Bom đang ở chỗ ' + view.who : 'Sắp châm ngòi!', view.run ? view.word : 'Đọc từ thật nhanh rồi chuyển bom'); },
  king: function () { giant(view.mine ? '' : 'pink', view.mine ? '🎤 BẠN TRẢ LỜI ĐI!' : view.who ? '⏳ ' + view.who + ' đang trả lời' : '🔔 BẤM CHUÔNG', view.on ? 'Ai nhanh nhất được trả lời' : '', view.on, function () { vib(60); send({ t: 'buzz' }); }); }
};
bar(); draw(); if (room) link.start();
})();
