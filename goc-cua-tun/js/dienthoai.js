/* Trang điều khiển trên điện thoại */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, CB = window.CamBien, KN = window.KetNoi;
  var link = KN.join({ app: 'goctun' }), che = { m: 'menu', chu: 'Chọn trò chơi' }, coCB = false, daVao = false, MUC = [['Nhạy', .7], ['Vừa', 1], ['Khoẻ', 1.35]], iN = 1;
  try { iN = +(localStorage.getItem('tun-nhay') || 1); if (!MUC[iN]) iN = 1; } catch (e) {}
  function gui(e) { link.send(e); if (e.k === 'vung') CB.buzz(30, '#ffffff', 500); if (e.k === 'chat' || e.k === 'hat' || e.k === 'tha' || e.k === 'go') CB.buzz(25, '#ffffff', 420); }
  var dt = window.DongTac(gui, function (d) { if (!(cham && d.h !== undefined)) link.state(d); });
  CB.onSample(function (s) { dt.mau(s); });

  var VIEC = {
    vung: ['Vung như cầm vợt!', 'Nghiêng máy sang trái hoặc phải để chọn hướng bóng.', 'Chạm để<br>đánh bóng'],
    chat: ['Chặt lên xuống!', 'Chặt đúng lúc hình trên tivi chạm vòng tròn.', 'Chạm để<br>thái'],
    khuay: ['Xoay cổ tay vòng tròn!', 'Xoay đều tay, đừng nhanh quá nhé.', 'Vẽ vòng tròn<br>ở đây'],
    hat: ['Hất nhẹ lên trên!', 'Đợi mặt bánh vàng ươm rồi hãy hất.', 'Chạm để<br>lật bánh'],
    lac: ['Lắc qua lại!', 'Lắc đều tay, nhìn tivi xem được bao nhiêu rồi nhé.', 'Xoa qua lại<br>ở đây'],
    tha: ['Nghiêng rồi thả!', 'Nghiêng máy để đưa tay, chặt nhẹ xuống một cái để thả.', 'Kéo sang bên,<br>buông tay để thả'],
    go: ['Gõ nhẹ thôi!', 'Gõ nhẹ hai cái như gõ trứng vào thành bát.', 'Chạm để<br>gõ trứng']
  };
  function hien(id) { ['vao', 'menu', 'choi'].forEach(function (x) { $(x).classList.toggle('hien', x === id); }); }
  function capnhat() {
    document.body.classList.toggle('p1', link.slot === 1); if (daVao) $('ten').textContent = link.slot === 1 ? 'Thỏ Bông' : 'Tũn';
    if (!daVao) return hien('vao');
    var v = VIEC[che.m]; dt.dat(che.cho ? '' : v ? che.m : '');
    if (!v) { $('menuchu').textContent = che.chu || 'Chọn trò chơi'; return hien('menu'); }
    $('viec').textContent = che.cho ? 'Chuẩn bị nhé...' : che.giao ? 'Vung tay để giao bóng!' : che.sao ? 'Có sao! Vung thật mạnh!' : che.viec || v[0];
    $('cach').textContent = coCB || che.cho ? (che.lam === 'nhao' ? 'Ấn mạnh xuống khi cục bột trên tivi chạm vòng tròn.' : che.lam === 'catdoi' ? 'Chờ dao tới đúng vạch giữa rồi chặt một cái!' : v[1]) : 'Máy chưa bật cảm biến, con dùng nút tròn bên dưới nhé.';
    var o = $('vung'); o.innerHTML = (che.sao ? 'ĐẬP BÓNG<br>LỬA!' : che.nut || v[2]) + (che.m === 'khuay' ? '<i id="cham"></i>' : ''); o.className = (che.sao ? 'sao ' : '') + (che.cho ? 'cho' : ''); hien('choi');
  }
  var TT = { connecting: 'Đang nối...', open: 'Đã nối', retry: 'Đang nối lại...', noroom: 'Không thấy phòng', full: 'Phòng đủ người', out: 'Đã rời phòng', blocked: 'Mạng đang chặn', unsupported: 'Máy không hỗ trợ', nolib: 'Chưa có mạng', idle: 'Chưa nối' };
  var LOI = { noroom: 'Không thấy phòng này. Kiểm tra trang trên tivi còn mở không, rồi quét lại mã.', full: 'Phòng đã đủ hai người.', blocked: 'Chưa nối được với tivi. Cho điện thoại và tivi vào cùng một Wi-Fi, rồi thử lại.', unsupported: 'Trình duyệt này không nối được. Hãy mở bằng Safari hoặc Chrome.', nolib: 'Chưa tải được phần kết nối. Kiểm tra mạng rồi tải lại trang.' };
  link.on('status', function (s) { $('mang').textContent = TT[s] || s; $('mang').className = s === 'open' ? 'tot' : ''; if (LOI[s]) { daVao = false; $('tieude').textContent = 'Chưa vào được'; $('loinhan').textContent = LOI[s]; if (s === 'noroom') $('oMa').hidden = false; $('batdau').textContent = 'THỬ LẠI'; capnhat(); } });
  link.on('open', function () { daVao = true; CB.buzz(60, '#fff', 880); capnhat(); });
  var FX = { danh: [35, '#ffffff', 440], dep: [[40, 30, 60], '#ffe14d', 1175], dap: [[90, 40, 160], '#ff7a1a', 220], hut: [120, '#8a7bd8', 196], diem: [[50, 40, 50, 40, 90], '#35d07f', 1047], thang: [[80, 50, 80, 50, 200], '#ffd02e', 1319], nhac: [45, '#ffb41f', 988] };
  link.on('msg', function (d) { if (d.t === 'che') { che = d; capnhat(); } else if (d.t === 'fx' && FX[d.k]) CB.buzz(FX[d.k][0], FX[d.k][1], FX[d.k][2]); });

  if (!link.room) $('oMa').hidden = false;
  function vaoPhong() { var m = $('ma').value.trim(); if (!m && !link.room) { $('oMa').hidden = false; $('ma').focus(); return; } $('mang').textContent = 'Đang nối...'; link.start(m || undefined); }
  var hoi = false;
  $('batdau').onclick = function () { // phải xin quyền ngay trong lúc chạm nút (iPhone)
    if (hoi) return; CB.sound(); if (coCB) return vaoPhong(); hoi = true;
    CB.ask().then(function (r) {
      hoi = false; coCB = r === 'ok'; if (coCB) { CB.calibrate(); return vaoPhong(); }
      $('tieude').textContent = 'Chưa bật được cảm biến'; $('khongcb').hidden = false;
      $('loinhan').textContent = r === 'denied' ? 'Điện thoại chưa cho phép dùng cảm biến. Đóng hẳn tab này, quét lại mã rồi chọn "Cho phép".' : r === 'insecure' ? 'Cảm biến chỉ chạy khi địa chỉ trang bắt đầu bằng https.' : 'Máy này không có cảm biến chuyển động. Vẫn chơi được bằng nút trên màn hình.';
    });
  };
  $('khongcb').onclick = function () { CB.sound(); vaoPhong(); };

  // Nút dự phòng
  [].forEach.call(document.querySelectorAll('[data-k]'), function (b) { b.addEventListener('pointerdown', function (e) { e.preventDefault(); CB.sound(); CB.buzz(20, '#fff', 660); link.send({ k: b.getAttribute('data-k') }); }); });
  var o = $('vung'), cham = false, x0 = 0, gocCu = null, toc = 0, tCu = 0, lucXoa = 0;
  function gocCham(e) { var r = o.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2); }
  o.addEventListener('pointerdown', function (e) {
    e.preventDefault(); if (o.setPointerCapture) try { o.setPointerCapture(e.pointerId); } catch (q) {} CB.sound(); if (che.cho) return; cham = true; o.classList.add('nhan'); x0 = e.clientX; tCu = performance.now(); gocCu = gocCham(e);
    var r = o.getBoundingClientRect(), h = (e.clientX - r.left) / r.width * 2 - 1;
    if (che.m === 'vung') gui({ k: 'vung', luc: che.sao ? 1 : .5, h: Math.abs(h) < .25 ? 0 : +h.toFixed(2) }); // chạm bên nào bóng bay về bên đó
    else if (che.m === 'tha') link.state({ h: +(h / 1.05).toFixed(2) });
    else if (che.m === 'chat' || che.m === 'hat' || che.m === 'go') gui({ k: che.m, luc: .4 });
  });
  o.addEventListener('pointermove', function (e) {
    if (!cham) return; var t = performance.now(), d = Math.max(.004, (t - tCu) / 1000);
    if (che.m === 'khuay') { var g = gocCham(e), q = g - gocCu; if (q > Math.PI) q -= 2 * Math.PI; if (q < -Math.PI) q += 2 * Math.PI; gocCu = g; toc += (Math.abs(q) / (2 * Math.PI) / d - toc) * .25; var c = $('cham'); if (c) { c.style.left = 37 + Math.cos(g) * 33 + '%'; c.style.top = 37 + Math.sin(g) * 33 + '%'; } }
    if (che.m === 'tha') { var rr = o.getBoundingClientRect(); link.state({ h: +Math.max(-1, Math.min(1, ((e.clientX - rr.left) / rr.width * 2 - 1) / 1.05)).toFixed(2) }); }
    if (che.m === 'lac') lucXoa += (Math.min(1.2, Math.abs(e.clientX - x0) / d / 900) - lucXoa) * .3;
    x0 = e.clientX; tCu = t;
  });
  function nha(e) { if (cham && che.m === 'tha' && e.type === 'pointerup') gui({ k: 'tha' }); cham = false; o.classList.remove('nhan'); } o.addEventListener('pointerup', nha); o.addEventListener('pointercancel', nha);
  setInterval(function () { if (performance.now() - tCu > 120) { toc *= .6; lucXoa *= .6; } if (che.m === 'khuay' && toc > .08) link.state({ q: +toc.toFixed(2) }); if (che.m === 'lac' && lucXoa > .05) link.state({ l: +lucXoa.toFixed(2) }); }, 80);

  function hienNhay() { $('nhay').textContent = 'Độ nhạy: ' + MUC[iN][0]; dt.nhay = MUC[iN][1]; } hienNhay();
  $('nhay').onclick = function () { iN = (iN + 1) % 3; try { localStorage.setItem('tun-nhay', iN); } catch (e) {} hienNhay(); };
  $('canh').onclick = function () { CB.calibrate(); CB.buzz(40, '#fff', 784); };
  $('dung').onclick = function () { link.send({ k: 'lui' }); };
  document.addEventListener('contextmenu', function (e) { e.preventDefault(); }); document.addEventListener('gesturestart', function (e) { e.preventDefault(); });
})();
