/* Trang điện thoại: nối với tivi, xin quyền cảm biến, báo cú đấm và rung khi trúng nhịp. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); }, vai = { v: 'P', mot: true, man: 'sanh', nguong: 11 }, san = false, hen;
  var MUC = [['Cao', 0.7], ['Vừa', 1], ['Thấp', 1.45]], muc = 1;
  try { muc = +(localStorage.getItem('bx-nhay') || 1); } catch (e) { } if (!MUC[muc]) muc = 1;
  var link = KetNoi.join({ app: 'boxing', hello: { sc: false } });
  var TT = { connecting: 'Đang nối với tivi…', open: 'Đã nối với tivi', retry: 'Đang nối lại…', blocked: 'Chưa nối được. Cho điện thoại và tivi vào cùng một Wi-Fi rồi tải lại trang.', noroom: 'Không thấy phòng này. Kiểm tra mã trên tivi.', full: 'Phòng đã đủ 2 điện thoại', out: 'Máy này đã rời phòng', unsupported: 'Trình duyệt này không nối được, hãy dùng Safari hoặc Chrome', nolib: 'Không tải được phần kết nối, hãy tải lại trang' };
  link.on('status', function (s) { $('tt').textContent = TT[s] || ''; $('mang').textContent = s === 'open' ? 'Đã nối' : (TT[s] || ''); $('nhap').hidden = !(s === 'noroom' || s === 'idle' || s === 'full'); });
  link.on('msg', function (d) {
    if (d.t === 'vai') { var doi = san && vai.v !== d.v; vai = d; hien(); if (doi) { bao(vai.v === 'T' ? 'Sang tay trái!' : 'Sang tay phải!', 2500); CamBien.buzz(60, '#ffffff', 520); } }
    else if (d.t === 'kq') {
      if (d.kq === 'P') { CamBien.buzz(100, '#ffc83d', 900); bao('PERFECT!' + (d.combo > 1 ? ' x' + d.combo : ''), 900); }
      else { CamBien.buzz(100, '#ffffff', 620); bao('GOOD!' + (d.combo > 1 ? ' x' + d.combo : ''), 900); }
    }
  });
  function bao(s, ms) { $('kq').textContent = s; clearTimeout(hen); hen = setTimeout(function () { $('kq').textContent = vai.man === 'choi' ? '' : 'Đấm thử một cú!'; }, ms); }
  function hien() {
    $('gang').className = vai.v; $('vai').textContent = vai.v === 'T' ? 'Tay trái' : 'Tay phải';
    var choi = vai.man === 'choi' || vai.man === 'canh'; $('phim').hidden = choi; $('dung').hidden = !choi; $('doi').disabled = vai.man === 'dung';
    $('nhay').textContent = 'Độ nhạy: ' + MUC[muc][0];
  }
  $('nhap').onsubmit = function (e) { e.preventDefault(); var m = $('ma').value.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (/^[A-HJKMNP-Z2-9]{4}$/.test(m)) { $('nhap').hidden = true; link.start(m); } else $('tt').textContent = 'Mã gồm 4 ký tự, không có số 0, số 1, chữ O, I, L'; };
  $('bat').onclick = function () {
    CamBien.sound(); $('bat').disabled = true;
    CamBien.ask().then(function (r) {
      $('bat').disabled = false;
      if (r !== 'ok') { $('nhac').textContent = { denied: 'Bạn chưa cho phép cảm biến. Đóng hẳn trình duyệt, quét lại mã QR rồi chọn Cho phép.', insecure: 'Cảm biến chỉ chạy trên trang https. Hãy quét mã QR trên tivi.', none: 'Máy này không gửi dữ liệu chuyển động. Hãy thử điện thoại khác, hoặc mở bằng Safari hay Chrome.' }[r]; return; }
      san = true; link.hello({ sc: true }); $('dau').hidden = true; $('gang').hidden = false; hien(); CamBien.buzz(100, '#ffc83d', 700);
    });
  };
  CamBien.onSample(CuDam({ nguong: function () { return vai.nguong * MUC[muc][1]; } }, function (d) {
    if (!san) return; link.send({ t: 'dam', luc: d.luc, don: d.don, at: d.at });
    if (vai.man !== 'choi' && vai.man !== 'canh') { CamBien.buzz(100, '#ffffff', 420); bao({ T: 'Đấm thẳng!', M: 'Đấm móc!', X: 'Đấm xốc!' }[d.don], 900); }
  }));
  Array.prototype.forEach.call(document.querySelectorAll('[data-k]'), function (b) { b.onclick = function () { link.send({ t: 'phim', k: b.getAttribute('data-k') }); }; });
  $('doi').onclick = function () { link.send({ t: 'doi' }); };
  $('nhay').onclick = function () { muc = (muc + 1) % 3; try { localStorage.setItem('bx-nhay', muc); } catch (e) { } hien(); };
  // giữ nửa giây mới dừng, để tay nắm chặt không bấm nhầm
  var giu; function tha() { clearTimeout(giu); $('dung').textContent = 'Giữ để tạm dừng'; }
  $('dung').addEventListener('pointerdown', function () { $('dung').textContent = 'Giữ tiếp…'; giu = setTimeout(function () { link.send({ t: 'phim', k: 'lui' }); tha(); }, 600); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (e) { $('dung').addEventListener(e, tha); });
  document.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  if (link.room) link.start(); else { $('tt').textContent = 'Quét mã QR trên tivi, hoặc gõ mã phòng'; $('nhap').hidden = false; }
})();
