/* Ba bài tập và cách xếp mục tiêu theo nhạc.
   Mẫu đòn viết trong 2 ô nhịp (8 phách): [phách, tay, đòn]; tay a = tay dẫn, b = tay kia; T thẳng, M móc, X xốc. */
var BaiTap = (function () {
  'use strict';
  function mau(s) { // "0aT 2bT" -> danh sách
    return s.split(' ').map(function (x) { var m = /^([\d.]+)([ab])([TMX])$/.exec(x); return [+m[1], m[2], m[3]]; });
  }
  var DS = [
    {
      ma: 'be', ten: 'KHỞI ĐỘNG CÙNG BÉ', phut: 3, bpm: 80, soHiep: 3, oHiep: 16, bai: 'be', kg: 20, met: 4,
      ta: 'Nhịp chậm cho bé 6 tuổi', cua: [0.24, 0.45], nguong: 10, nhacNho: 'Cầm chắc điện thoại, đứng xa mọi thứ một sải tay nhé!',
      cachTay: 2, cachMot: 2,
      hiep: [
        ['Đấm thẳng', '0aT 4aT', '0aT 4bT', '0aT 2bT 4aT 6bT', '0aT 2bT 4aT 6bT'],
        ['Thêm đấm móc', '0aM 4bM', '0aT 2bT 4aM', '0aM 2bM 4aT 6bT', '0aT 2bT 4aM 6bM'],
        ['Thêm đấm xốc', '0aX 4bX', '0aT 2bT 4aX 6bX', '0aT 1bT 4aM 6bM', '0aT 1bT 3aX 4bT 5aT 7bX']]
    },
    {
      ma: 'gian', ten: 'GIÃN CƠ LƯNG & VAI GÁY', phut: 5, bpm: 96, soHiep: 5, oHiep: 20, bai: 'gian', kg: 60, met: 4.5,
      ta: 'Xoay eo với Hook và Uppercut', cua: [0.14, 0.28], nguong: 13, nhacNho: 'Xoay từ hông, thả lỏng vai. Thấy đau thì dừng lại nghỉ.',
      cachTay: 2, cachMot: 2,
      hiep: [
        ['Làm nóng vai', '0aT 4bT', '0aT 2bT 4aT 6bT', '0aM 4bM', '0aT 2bM 4aT 6bM', '0aM 2bM 4aM 6bM'],
        ['Móc xoay eo', '0aM 2bM 4aM 6bM', '0aM 2bM 4aM 5bM', '0aT 2bM 4aM 6bM', '0aM 1bM 4aM 5bM', '0aM 1bM 2aM 4bM 5aM 6bM'],
        ['Xốc mở lưng', '0aX 2bX 4aX 6bX', '0aX 1bX 4aX 5bX', '0aT 2bX 4aT 6bX', '0aX 1bX 2aT 4bX 5aX 6bT', '0aX 1bX 4aM 6bM'],
        ['Móc và xốc', '0aM 2bX 4aM 6bX', '0aM 1bX 4aM 5bX', '0aX 1bM 4aX 5bM', '0aM 1bM 2aX 4bM 5aM 6bX', '0aX 1bX 2aM 4bX 5aX 6bM'],
        ['Tổng hợp thả lỏng', '0aT 1bT 2aM 4bX', '0aM 1bM 4aX 5bX', '0aT 1bM 2aX 4bT 5aM 6bX', '0aM 2bM 4aM 6bM', '0aM 4bM']]
    },
    {
      ma: 'nhanh', ten: 'ĐỐT CALO TỐC ĐỘ CAO', phut: 7, bpm: 144, soHiep: 7, oHiep: 32, bai: 'nhanh', kg: 60, met: 6.5,
      ta: 'Combo dồn dập, tim đập nhanh', cua: [0.1, 0.19], nguong: 15, nhacNho: 'Đấm dứt khoát rồi thu tay về ngay. Nhớ thở ra khi đấm!',
      cachTay: 1, cachMot: 2,
      hiep: [
        ['Một - hai', '0aT 2bT 4aT 6bT', '0aT 1bT 4aT 5bT', '0aT 1bT 2aT 4bT 5aT 6bT', '0aT 1bT 4aT 5bT 6aT'],
        ['Một - hai - móc', '0aT 1bT 2aM', '0aT 1bT 2aM 4bT 5aT 6bM', '0aM 1bM 4aM 5bM', '0aT 1bT 2aM 3bM 4aT 5bT 6aM'],
        ['Xốc liên hoàn', '0aX 1bX 4aX 5bX', '0aT 1bT 2aX 4bT 5aT 6bX', '0aX 1bX 2aX 4bX 5aX 6bX', '0aT 1bX 2aT 3bX 4aT 5bX 6aT'],
        ['Tăng tốc', '0aT 0.5bT 2aM 4bT 4.5aT 6bM', '0aT 1bT 2aT 3bT 4aM 6bM', '0aT 0.5bT 2aX 3bX 4aT 4.5bT 6aX', '0aT 1bT 2aT 3bT 4aT 5bT 6aM 7bM'],
        ['Móc - xốc dồn', '0aM 1bX 2aM 4bM 5aX 6bM', '0aM 1bM 2aX 3bX 4aM 5bM', '0aT 0.5bT 1.5aM 2.5bX 4aT 4.5bT 5.5aM 6.5bX', '0aX 1bX 2aM 3bM 4aX 5bX 6aM'],
        ['Bền bỉ', '0aT 1bT 2aT 3bT 4aT 5bT 6aT 7bT', '0aT 1bT 2aM 3bM 4aX 5bX', '0aT 1bT 2aT 3bT 4aX 5bX 6aX 7bX', '0aT 0.5bT 2aT 2.5bT 4aM 5bM 6aX'],
        ['Về đích', '0aT 0.5bT 2aT 2.5bT 4aT 4.5bT 6aM 7bM', '0aT 1bT 2aM 3bM 4aX 5bX 6aT 7bT', '0aT 0.5bT 1.5aM 2.5bM 4aT 4.5bT 5.5aX 6.5bX', '0aT 1bT 2aT 3bT 4aM 5bM 6aX 7bX']]
    }];
  DS.forEach(function (b) { b.hiep.forEach(function (h) { for (var i = 1; i < h.length; i++) h[i] = mau(h[i]); }); });

  var VAO = 4, NGHI = 4; // số ô nhịp khởi đầu và nghỉ giữa hiệp

  // Ô nhịp thứ o thuộc phần nào của bài
  function phan(b, o) {
    if (o < 0) return null;
    if (o < VAO) return { loai: 'vao', o: o, hiep: 0, muc: o < 2 ? 0 : 1, cuoi: o === VAO - 1 };
    var k = o - VAO, chu = b.oHiep + NGHI, h = Math.floor(k / chu), r = k % chu;
    if (h >= b.soHiep || (h === b.soHiep - 1 && r >= b.oHiep)) return null;
    if (r >= b.oHiep) return { loai: 'nghi', o: r - b.oHiep, hiep: h, muc: r === chu - 1 ? 1 : 0, cuoi: r === chu - 1 };
    var c = Math.floor(r / 4);
    return { loai: 'hiep', o: r, hiep: h, cau: c, muc: [1, 2, 3, 2, 3, 2, 3, 3][c % 8], cuoi: r % 4 === 3 };
  }
  // motTay = null (hai tay) hoặc 'T'/'P': tay cầm máy ở hiệp đầu, đổi tay sau mỗi hiệp
  function tayHiep(motTay, h) { return h % 2 === 0 ? motTay : (motTay === 'T' ? 'P' : 'T'); }
  function xep(b, motTay) {
    var ds = [], cuoi = { T: -9, P: -9 }, g = 60 / b.bpm;
    for (var h = 0; h < b.soHiep; h++) {
      var bo = b.hiep[h], dau = (VAO + h * (b.oHiep + NGHI)) * 4;
      for (var k = 0; k < b.oHiep / 2; k++) {
        var cau = Math.floor(k / 2), m = bo[1 + cau % (bo.length - 1)], lat = k % 2 === 1;
        for (var i = 0; i < m.length; i++) {
          if (k === b.oHiep / 2 - 1 && m[i][0] >= 6) continue; // chừa chỗ thở cuối hiệp
          var ph = dau + k * 8 + m[i][0], tay = ((m[i][1] === 'a') !== lat) ? 'T' : 'P', cach = b.cachTay;
          if (motTay) { tay = tayHiep(motTay, h); cach = (b.ma === 'nhanh' && h >= 4 && cau % 4 === 3) ? 1 : b.cachMot; if (m[i][0] % 1) continue; }
          if (ph - cuoi[tay] < cach) continue;
          cuoi[tay] = ph; ds.push({ ph: ph, t: ph * g, tay: tay, don: m[i][2], hiep: h, kq: null });
        }
      }
    }
    return ds;
  }
  return { DS: DS, phan: phan, xep: xep, tayHiep: tayHiep, VAO: VAO, NGHI: NGHI, tongO: function (b) { return VAO + b.soHiep * b.oHiep + (b.soHiep - 1) * NGHI; } };
})();
