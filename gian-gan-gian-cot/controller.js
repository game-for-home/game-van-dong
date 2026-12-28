// Trang điện thoại: xin quyền cảm biến, vào phòng, gửi động tác lên tivi.
(function () {
  'use strict';
  function $(s) { return document.querySelector(s); }
  function each(s, f) { Array.prototype.forEach.call(document.querySelectorAll(s), f); }
  var D = DongTac(), link = KetNoi.join({ app: 'giangan' }), scene = { s: 'menu', g: 0 }, sent = 0, joined = false;
  var HOW = ['Cầm ngang máy bằng 2 tay như mái chèo. Vung trái, vung phải để chèo. Nghiêng người để né đá.', 'Nghiêng máy sang trái, phải để chạy. Thấy sao vàng thì bật nhảy!', 'Nhìn tivi: vươn cao, cúi thấp hoặc lắc thật mạnh!', 'Làm thử từng động tác, nhìn đèn sáng ở đây và trên tivi.'];

  $('#ma').value = link.room;
  try { $('#muc').value = localStorage.getItem('giangan-muc') || 0; } catch (e) {}
  function level() { D.level = $('#muc').value / 4; }
  level(); $('#muc').oninput = function () { level(); try { localStorage.setItem('giangan-muc', this.value); } catch (e) {} };
  function err(s) { $('#loi').textContent = s; }

  $('#bat').onclick = function () {
    var b = this; if (!$('#ma').value.trim()) { err('Nhập mã phòng đang hiện trên tivi nhé.'); return; }
    b.disabled = true; err(''); CamBien.sound();
    CamBien.ask().then(function (r) {
      b.disabled = false;
      if (r === 'denied') err('Máy chưa cho dùng cảm biến. Đóng hẳn trang này, quét lại mã rồi bấm Cho phép (Allow). Nếu vẫn không hỏi: vào Cài đặt > Safari > Xóa lịch sử và dữ liệu trang web.');
      else if (r === 'insecure') err('Trang phải mở bằng địa chỉ https thì điện thoại mới cho dùng cảm biến.');
      else if (r === 'none') err('Không thấy tín hiệu cảm biến trên máy này. Hãy thử bằng Safari hoặc Chrome trên điện thoại khác.');
      else { $('#vao').hidden = true; $('#choi').hidden = false; joined = true; CamBien.calibrate(); link.start($('#ma').value); show(); }
    });
  };

  var SAY = { connecting: 'Đang nối với tivi…', retry: 'Mất nối, đang thử lại…', noroom: 'Không thấy phòng này. Kiểm tra mã trên tivi.', blocked: 'Chưa nối được. Cho điện thoại và tivi vào cùng Wi-Fi.', full: 'Phòng đã đủ 4 người.', out: 'Tivi đã cho máy này ra.', unsupported: 'Trình duyệt này không nối được, hãy dùng Safari hoặc Chrome.', nolib: 'Không tải được phần kết nối, kiểm tra mạng.', idle: '' };
  function show() {
    var on = link.status === 'open', w = Art.WHO[Math.max(0, link.slot)];
    $('#ten').textContent = on ? w.name : 'Chờ một chút'; $('#ten').style.color = on ? w.color : ''; $('#hinh').style.visibility = on ? '' : 'hidden'; if (on) $('#hinh').src = Art.src[w.id + '-vui'] || '';
    $('#tt').textContent = on ? 'Đã nối' + (link.rtt ? ', trễ ' + link.rtt + ' ms' : '') : SAY[link.status] || '';
    var play = scene.s !== 'menu' && scene.s !== 'end';
    $('#viec').textContent = !on ? '' : scene.s === 'wait' ? 'Đợi lượt này xong rồi vào chơi nhé!' : play ? HOW[scene.g] : scene.s === 'end' ? 'Giỏi quá! Chơi tiếp trò nào?' : 'Chọn trò chơi, hoặc chọn trên tivi';
    $('#chon').hidden = !on || play; $('#trong').hidden = !on || !play; $('#den').hidden = !on; $('#thanh').hidden = !on;
  }
  link.on('status', show); link.on('open', show); setInterval(function () { if (joined) show(); }, 1500);
  Art.boot(show);
  link.on('msg', function (d) {
    if (d.t === 'scene') { scene = d; if (d.s === 'play' || d.s === 'count') { D.reset(); CamBien.calibrate(); } show(); }
    else if (d.t === 'fx') CamBien.buzz(d.ms || 40, d.c, d.hz);
  });
  each('#chon button', function (b) { b.onclick = function () { link.send({ t: 'go', g: +b.getAttribute('data-g') }); }; });
  $('#lai').onclick = function () { D.reset(); CamBien.calibrate(); CamBien.buzz(30, '#ffd52e', 660); link.send({ t: 'tap', at: performance.now() }); };
  // Về sảnh phải giữ gần một giây, để tay bé chạm nhầm không làm hỏng ván.
  var hold = 0, ve = $('#ve');
  function press(e) { e.preventDefault(); clearTimeout(hold); hold = setTimeout(function () { link.send({ t: 'menu' }); }, 800); } function release() { clearTimeout(hold); }
  ve.addEventListener('touchstart', press); ve.addEventListener('mousedown', press); ['touchend', 'touchcancel', 'mouseup', 'mouseleave'].forEach(function (k) { ve.addEventListener(k, release); });

  function post(now) { sent = now; link.state(D.pack()); }
  var lit = {};
  D.onEvent(function (k) { lit[{ l: 'trai', r: 'phai', j: 'nhay' }[k]] = performance.now(); post(performance.now()); });
  CamBien.onSample(function (s) { D.feed(s); if (s.t - sent > 32 && link.status === 'open') post(s.t); });
  setInterval(function () {
    if ($('#choi').hidden) return; var t = performance.now(); if (D.p === 1) lit.cao = t; if (D.p === -1) lit.thap = t; if (D.k) lit.lac = t;
    each('#den i', function (i) { i.className = t - (lit[i.getAttribute('data-k')] || -9999) < 280 ? 'on' : ''; }); $('#thanh u').style.left = 50 + D.x * 46 + '%';
  }, 60);
  window.PHONE = { D: D, link: link };
})();
