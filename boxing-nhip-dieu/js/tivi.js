/* Màn hình tivi: phòng chờ, chấm điểm theo nhịp, calo, tạm dừng, kết quả. Viết cho Chromium 79 (không dùng ?. và ??). */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); }, A = AmThanh, V = Ve;
  var cv = $('c'), g = cv.getContext('2d'), ti = 1, man = 'mo', DON = { T: 'thang', M: 'moc', X: 'xoc' }, TEN = { T: 'Đấm thẳng', M: 'Đấm móc', X: 'Đấm xốc' };
  var AO = { be: '#ff8a3d', gian: '#8b6cf0', nhanh: '#e8457a' };
  function luu(k, v) { try { if (v === undefined) return localStorage.getItem('bx-' + k); localStorage.setItem('bx-' + k, v); } catch (e) { } return null; }
  function so(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '.'); }
  function chu(id, s) { var e = $(id); if (e._s !== s) { e._s = s; e.textContent = s; } }

  function vua() { var k = Math.min(innerWidth / 1920, innerHeight / 1080); $('san').style.transform = 'scale(' + k + ')'; }
  window.addEventListener('resize', vua); vua();
  V.phong($('nen').getContext('2d'));

  // ---------------------------------------------------------------- màn hình và nút bấm
  var MANS = ['mo', 'sanh', 'dung', 'xong'], tai = 0, choBai = 0;
  function nuts() { var s = man === 'canh' || man === 'choi' ? null : $(man); return s ? Array.prototype.slice.call(s.querySelectorAll('.nut')) : []; }
  function toMau(i) { var n = nuts(); if (!n.length) return; tai = (i + n.length) % n.length; n.forEach(function (b, k) { b.classList.toggle('chon', k === tai); }); }
  function sang(m, i) {
    man = m; MANS.forEach(function (k) { $(k).hidden = k !== m; });
    $('hud').hidden = !(m === 'choi' || m === 'dung'); if (m !== 'choi') $('loi').hidden = true; if (m !== 'canh' && m !== 'choi') $('bang').hidden = true;
    toMau(i || 0); baoMay();
  }
  var tuNutBack = false, lucBack = 0;
  // Nút Back của remote: đang chơi thì tạm dừng, ở phòng chờ thì thoát. Tivi có thể báo bằng phím 461, bằng lịch sử trang, hoặc cả hai.
  function nutBack() { var t = performance.now(); if (t - lucBack < 400) return; lucBack = t; tuNutBack = true; phim('lui'); tuNutBack = false; }
  function roi() { if (KetNoi.param('app')) window.close(); else history.go(-1); }
  function phim(k, tuMay) { // len, xuong, trai, phai, ok, lui
    if (man === 'choi') { if (k === 'ok' || k === 'lui') tamDung('Tạm dừng', ''); return; }
    if (man === 'canh') { if (k === 'lui' || k === 'ok') thoatCanh(); return; }
    if (man === 'dung' && demLai) return;
    var n = nuts();
    if (k === 'len' || k === 'xuong') { toMau(tai + (k === 'len' ? -1 : 1)); if (A.ctx) A.bip(k === 'len' ? 1.2 : 1); }
    else if ((k === 'trai' || k === 'phai') && man === 'sanh' && tai < 3) doiKg(tai, k === 'trai' ? -5 : 5);
    else if (k === 'ok' && n[tai]) { if (man === 'mo' && tuMay) bao('Bấm OK trên điều khiển tivi trước nhé'); else bam(n[tai].getAttribute('data-k')); }
    else if (k === 'lui') { if (man === 'dung') bam('tiep'); else if (man === 'xong') bam('sanh'); else if (tuNutBack) roi(); }
  }
  function bam(k) {
    if (k === 'vao') { A.mo(); A.napGiong(['chao', 'sansang', 'batdau', 'doitay', 'nghi', 'thang', 'moc', 'xoc', 'gioi', 'tuyet', 'dungnhip', 'khoe', 'colen', 'giuvung', 'thoban', 'nhanhlen', 'hiepcuoi', 'xong', 'canhnhip', 'xongcanh', 'matmay', 'thulong']); sang('sanh', 0); setTimeout(function () { if (man === 'sanh') noi('chao', 'Chào mừng đến phòng tập!'); }, 700); }
    else if (k === 'sanh') { ketThucNhac(); sang('sanh', choBai); }
    else if (k === 'canh') canhNhip();
    else if (k === 'to') { var d = document.documentElement; if (document.fullscreenElement) document.exitFullscreen(); else if (d.requestFullscreen) d.requestFullscreen()['catch'](function () { bao('Trình duyệt này không mở được toàn màn hình'); }); }
    else if (k === 'tiep') choiTiep();
    else if (k === 'lai') batDau(choBai);
    else if (/^\d$/.test(k)) batDau(+k);
  }
  document.addEventListener('mouseover', function (e) { var b = e.target.closest && e.target.closest('.nut'), i = b ? nuts().indexOf(b) : -1; if (i >= 0 && i !== tai) toMau(i); });
  document.addEventListener('click', function (e) {
    var u = e.target.closest('u[data-kg]'); if (u) { doiKg(+u.parentNode.getAttribute('data-b'), +u.getAttribute('data-kg')); return; }
    var b = e.target.closest('.nut'); if (b) { b.blur(); if (!demLai) bam(b.getAttribute('data-k')); }
  });
  var PH = { 13: 'ok', 27: 'lui', 8: 'lui', 37: 'trai', 38: 'len', 39: 'phai', 40: 'xuong', 32: 'ok' }, DAM = { 65: 'TT', 83: 'TM', 68: 'TX', 74: 'PT', 75: 'PM', 76: 'PX' };
  document.addEventListener('keydown', function (e) {
    if (e.keyCode === 461) { e.preventDefault(); nutBack(); return; }
    var d = DAM[e.keyCode], k = PH[e.keyCode];
    if (d && (man === 'choi' || man === 'canh')) { if (!e.repeat) dam({ tay: d[0], don: d[1], luc: 0.8, luc_t: performance.now(), ban: true }); e.preventDefault(); }
    else if (k) { e.preventDefault(); if (!e.repeat || k === 'len' || k === 'xuong') phim(k); }
  });
  try { history.pushState(1, ''); window.addEventListener('popstate', function () { var o = man === 'mo' || man === 'sanh'; if (!o) history.pushState(1, ''); nutBack(); }); } catch (e) { }
  var tcTruoc = {};
  function tayCam() {
    if (!navigator.getGamepads) return; var ps = navigator.getGamepads(), M = { 0: 'ok', 1: 'lui', 9: 'ok', 12: 'len', 13: 'xuong', 14: 'trai', 15: 'phai' };
    for (var i = 0; i < ps.length; i++) if (ps[i]) for (var b in M) { var n = ps[i].buttons[b], x = !!(n && n.pressed), key = i + '-' + b; if (x && !tcTruoc[key]) phim(M[b]); tcTruoc[key] = x; }
  }
  var hBao; function bao(s) { $('bao').textContent = s; $('bao').hidden = false; clearTimeout(hBao); hBao = setTimeout(function () { $('bao').hidden = true; }, 3800); }

  // Thẻ bài tập
  var KG = BaiTap.DS.map(function (b) { return +(luu('kg-' + b.ma) || b.kg); });
  $('bai').innerHTML = BaiTap.DS.map(function (b, i) { return '<button class="nut the" data-k="' + i + '"><b>' + b.ten.replace('&', '&amp;') + '</b><span>' + b.phut + ' phút. ' + b.ta + '</span><span class="kg" data-b="' + i + '">Cân nặng <u data-kg="-5">◀</u><i id="kg' + i + '" style="font-style:normal"></i><u data-kg="5">▶</u></span></button>'; }).join('');
  function doiKg(i, d) { KG[i] = Math.max(10, Math.min(120, KG[i] + d)); luu('kg-' + BaiTap.DS[i].ma, KG[i]); $('kg' + i).textContent = KG[i] + ' kg'; }
  BaiTap.DS.forEach(function (b, i) { doiKg(i, 0); });

  // ---------------------------------------------------------------- điện thoại
  var net = KetNoi.host({ app: 'boxing', max: 2, controller: 'controller.html' }), dao = luu('dao') === '1', tay1 = luu('tay1') || 'P';
  net.on('ready', function () { net.qr($('qr'), 340); $('ma').textContent = 'Mã phòng: ' + net.room; });
  net.on('noqr', function () { $('qr').textContent = net.url; });
  net.on('status', function (s) { var t = { offline: 'Mất mạng, đang nối lại…', unsupported: 'Trình duyệt này không nối được điện thoại', nolib: 'Không tải được phần kết nối, hãy tải lại trang' }[s]; if (t) $('ma').textContent = t; else if (s === 'ready') $('ma').textContent = 'Mã phòng: ' + net.room; });
  function coMay() { return net.players.filter(function (p) { return p.online; }); }
  function haiMay() { return net.players.length === 2 && coMay().length === 2; }
  // Vai của từng máy: một máy thì đổi tay theo hiệp; hai máy thì máy vào trước cầm tay phải
  function vai(p) {
    if (!(C ? C.hai : haiMay())) return C ? C.tayMay : tay1;
    var i = net.players.indexOf(p); return (i === 0) !== dao ? 'P' : 'T';
  }
  function baoMay() {
    var ds = net.players, hai = C ? C.hai : haiMay();
    ds.forEach(function (p) { net.send(p.slot, { t: 'vai', v: vai(p), mot: !hai, man: man, nguong: C ? C.b.nguong : 11 }); });
    ['T', 'P'].forEach(function (t) {
      var e = document.querySelector('.gang.' + t), p = ds.filter(function (q) { return q.online && vai(q) === t; })[0];
      e.classList.toggle('co', !!p); e.querySelector('i').textContent = p ? (p.hello.sc ? (hai ? 'Đã đeo' : 'Đã đeo, đổi tay sau mỗi hiệp') : 'Chờ bật cảm biến') : (coMay().length ? 'Máy thứ 2 (nếu có)' : 'Chưa có máy');
    });
  }
  net.on('join', function (p) { baoMay(); if (A.ctx) A.bip(1.5); if (man === 'choi') bao('Điện thoại mới sẽ dùng được từ bài sau'); });
  net.on('back', function (p) { baoMay(); if (man === 'dung' && matMay && coMay().length >= C.canMay) { matMay = false; $('lydo').textContent = 'Đã nối lại'; $('lydo2').textContent = 'Đeo găng xong thì bấm Chơi tiếp.'; } });
  net.on('leave', function (p) { baoMay(); if (man === 'choi' && C.canMay && coMay().length < C.canMay) { matMay = true; tamDung('Điện thoại mất kết nối', 'Đang tự nối lại. Kiểm tra Wi-Fi và để màn hình điện thoại luôn sáng.'); } });
  net.on('gone', baoMay); net.on('hello', baoMay);
  net.on('msg', function (p, d) {
    if (!d) return;
    if (d.t === 'dam') dam({ tay: vai(p), don: TEN[d.don] ? d.don : 'T', luc: Math.max(0, Math.min(1, +d.luc || 0)), luc_t: net.toTv(p.slot, +d.at), p: p });
    else if (d.t === 'phim') phim(String(d.k), true);
    else if (d.t === 'doi' && man !== 'choi') { if (haiMay()) { dao = !dao; luu('dao', dao ? '1' : '0'); } else { tay1 = tay1 === 'P' ? 'T' : 'P'; luu('tay1', tay1); } baoMay(); }
  });
  var matMay = false;

  // ---------------------------------------------------------------- giờ của bài hát
  // Đồng hồ âm thanh nhảy từng nấc nên ghép với performance.now() cho mượt.
  var lech = -1e9;
  function dongHo() { var r = A.ctx.currentTime - performance.now() / 1000; lech = r < lech - 0.06 ? r : Math.max(lech - 0.00001, r); }
  function treLoa() { return A.ctx.outputLatency || A.ctx.baseLatency || 0; }
  function gioNhac(ms) { return ms / 1000 + lech - T0 - treLoa(); } // giây trong bài ứng với tiếng người chơi đang nghe
  var T0 = 0;

  // ---------------------------------------------------------------- chơi
  var C = null, bu = Math.max(-0.15, Math.min(0.3, +(luu('bu') || 0) || 0)), demLai = 0;
  function hienBu() { $('bu').textContent = luu('bu') === null ? '(nên làm trước lần chơi đầu)' : '(đang bù ' + Math.round(bu * 1000) + ' ms)'; } hienBu();
  function batDau(i) {
    ketThucNhac(); choBai = i; var b = BaiTap.DS[i], n = coMay().length, hai = n === 2 || n === 0;
    C = { b: b, kg: KG[i], hai: hai, canMay: n, ds: BaiTap.xep(b, hai ? null : tay1), dau: 0, diem: 0, combo: 0, max: 0, P: 0, G: 0, M: 0, kieu: 0, calo: 0, dam: [], sai: [], hut: 0, tayMay: tay1, phach: -99, o: -1, hiep: -1, g: 60 / b.bpm, dai: BaiTap.tongO(b) * 240 / b.bpm };
    if (!n) bao('Chưa có điện thoại: tay trái phím A S D, tay phải phím J K L');
    A.ctx.resume(); T0 = A.batNhac(b.bai, b.bpm, function (o) { return BaiTap.phan(b, o); }); lech = -1e9; dongHo();
    V.xoaHieuUng(); sang('choi'); capNhat(); chu('hiep', 'Khởi động'); chu('tenhiep', '');
    bang(b.ten, b.nhacNho); chu('gio', phutGiay(C.dai));
  }
  function ketThucNhac() { A.dungNhac(); if (A.ctx) A.ctx.resume(); C = null; demLai = 0; }
  function phutGiay(s) { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function bang(to, nho) { if (!to) { $('bang').hidden = true; return; } $('bang').innerHTML = '<b></b><span></span>'; $('bang').firstChild.textContent = to; $('bang').lastChild.textContent = nho || ''; $('bang').hidden = false; }
  var hLoi; function noi(k, s, uu) { A.noi(k, uu); $('loi').textContent = s; $('loi').hidden = false; clearTimeout(hLoi); hLoi = setTimeout(function () { $('loi').hidden = true; }, 1900); }

  function tamDung(a, b) { if (man !== 'choi') return; A.ctx.suspend(); $('lydo').textContent = a; $('lydo2').textContent = b; $('lydo2').hidden = !b; sang('dung', 0); }
  function choiTiep() {
    if (demLai) return; matMay = false; demLai = 3; $('dung').hidden = true; bang('3', 'Chuẩn bị');
    var t = setInterval(function () { if (!C || !demLai) { clearInterval(t); return; } if (--demLai > 0) { bang(String(demLai), 'Chuẩn bị'); return; } clearInterval(t); A.ctx.resume(); sang('choi'); bang(''); }, 800);
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden) tamDung('Tạm dừng', ''); });

  function kq(tay, chu1, mau, nho) { var e = $('kq' + tay); e.innerHTML = ''; e.textContent = chu1; e.style.color = mau; if (nho) { var s = document.createElement('small'); s.textContent = nho; e.appendChild(s); } e.classList.remove('ra'); void e.offsetWidth; e.classList.add('ra'); }
  function nhan() { return 1 + Math.min(3, Math.floor(C.combo / 10)); }
  function capNhat() { chu('diem', so(C.diem)); chu('so', String(C.combo)); chu('nhan', nhan() > 1 ? 'Điểm x' + nhan() : ''); $('thanh').style.transform = 'scaleX(' + (nhan() > 3 ? 1 : C.combo % 10 / 10) + ')'; }

  function dam(d) {
    if (man === 'canh') { damCanh(d); return; }
    if (man !== 'choi') return;
    var t = gioNhac(d.luc_t), b = d.ban ? 0 : bu, w = C.b.cua, gan = null, xa = 9, bat = !C.hai || (C.canMay === 2 && coMay().length < 2), i, n, e;
    C.dam.push(t); if (C.dam.length > 80) C.dam.shift();
    for (i = C.dau; i < C.ds.length; i++) {
      n = C.ds[i]; if (n.t > t + 1) break; if (!bat && n.tay !== d.tay) continue;
      e = Math.abs(t - b - n.t); if (e < xa && !n.kq) { xa = e; gan = n; }
    }
    if (gan && !d.ban && xa < 0.35) tuChinh(t - gan.t);
    if (!gan || xa > w[1]) { A.truot(); return; }       // đấm thừa: không trừ điểm
    var hoan = xa <= w[0], dung = gan.don === d.don;
    gan.kq = hoan ? 'P' : 'G'; C[gan.kq]++; C.combo++; C.max = Math.max(C.max, C.combo); C.hut = 0; if (dung) C.kieu++;
    C.diem += ((hoan ? 100 : 60) + (dung ? 20 : 0)) * nhan();
    A.dam(d.luc, hoan); V.no(gan.tay, hoan, gan.don); rung = hoan ? 1 : 0.5;
    kq(gan.tay, hoan ? 'PERFECT!' : 'GOOD!', hoan ? '#ffc83d' : '#8ef0b0', dung && gan.don !== 'T' ? 'Đúng kiểu!' : '');
    capNhat();
    if (d.p) net.send(d.p.slot, { t: 'kq', kq: gan.kq, combo: C.combo });
    if (C.combo % 50 === 0) noi('khoe', 'Combo ' + C.combo + '!'); else if (C.combo % 25 === 0) noi('tuyet', 'Tuyệt vời!'); else if (C.combo % 10 === 0) noi(C.combo % 20 ? 'gioi' : 'dungnhip', C.combo % 20 ? 'Giỏi quá!' : 'Đúng nhịp rồi!');
  }
  // Mỗi cú đấm cho biết người chơi lệch bao nhiêu; lấy số giữa của 9 cú gần nhất và nhích dần
  function tuChinh(e) { C.sai.push(e); if (C.sai.length > 9) C.sai.shift(); if (C.sai.length < 5) return; var s = C.sai.slice().sort(function (a, b) { return a - b; }), m = s[Math.floor(s.length / 2)]; bu = Math.max(-0.15, Math.min(0.3, bu + (m - bu) * 0.12)); }

  function choi(dt) {
    var t = gioNhac(performance.now()), ph = t / C.g, o = Math.floor(ph / 4), p = BaiTap.phan(C.b, Math.max(0, o)), i, n;
    // hụt: đợi thêm 0,15 giây cho tin từ điện thoại tới trễ
    while (C.dau < C.ds.length && C.ds[C.dau].kq) C.dau++;
    for (i = C.dau; i < C.ds.length; i++) { n = C.ds[i]; if (n.t > t) break; if (!n.kq && t > n.t + C.b.cua[1] + Math.max(0, bu) + 0.15) { n.kq = 'M'; C.M++; C.combo = 0; C.hut++; kq(n.tay, 'MISS', '#c9d6d8'); capNhat(); if (C.hut % 6 === 0) noi('colen', 'Cố lên nào!'); } }
    // calo: MET x kg x giờ, MET tăng theo số cú đấm so với bài
    var can = 0, co = 0; for (i = Math.max(0, C.dau - 40); i < C.ds.length && C.ds[i].t < t; i++) if (C.ds[i].t > t - 10) can++; C.dam.forEach(function (x) { if (x > t - 10) co++; });
    if (t > 0) C.calo += (2 + (C.b.met - 2) * (can ? Math.min(1, co / can) : 0)) * C.kg * dt / 3600;
    chu('calo', C.calo.toFixed(1).replace('.', ',')); chu('gio', phutGiay(C.dai - Math.max(0, t)));
    if (t >= C.dai) { xong(); return; }
    if (o !== C.o && o >= 0 && p) { C.o = o; moiO(p); }
    var f = Math.floor(ph); if (f !== C.phach) { C.phach = f; if (p && p.loai !== 'hiep' && p.cuoi && f >= 0) { var d = 4 - ((f % 4) + 4) % 4; if (d <= 3) { bang(String(d), 'Hiệp ' + (p.loai === 'vao' ? 1 : p.hiep + 2)); A.bip(1); } } }
    veChoi(t, ph, p);
  }
  function chinh(h) { var ten = C.b.hiep[h][0].toLowerCase(); return /xốc/.test(ten) ? 'X' : /móc/.test(ten) ? 'M' : 'T'; } // đòn chính của hiệp
  function moiO(p) {
    var toi = p.loai === 'vao' ? 0 : p.hiep + 1, b = C.b, tay;
    if (p.loai === 'hiep') {
      if (p.hiep !== C.hiep) { C.hiep = p.hiep; bang(''); A.chuong(); noi('batdau', 'Bắt đầu!', true); chu('hiep', 'Hiệp ' + (p.hiep + 1) + '/' + b.soHiep); chu('tenhiep', b.hiep[p.hiep][0]); }
      else if (p.o === 8) noi(b.ma === 'gian' ? 'thulong' : b.ma === 'nhanh' && p.hiep === 3 ? 'nhanhlen' : 'thoban', b.ma === 'gian' ? 'Thả lỏng vai và cổ' : b.ma === 'nhanh' && p.hiep === 3 ? 'Tăng tốc nào!' : 'Nhớ thở đều nhé!');
      else if (p.o === 20) noi('giuvung', 'Giữ vững nhịp nhé!');
      return;
    }
    if (p.loai === 'nghi' && p.o === 0) {
      A.chuong(); chu('hiep', 'Nghỉ'); chu('tenhiep', 'Tiếp: ' + b.hiep[toi][0]);
      if (!C.hai) { C.tayMay = BaiTap.tayHiep(tay1, toi); baoMay(); tay = C.tayMay === 'T' ? 'trái' : 'phải'; noi('doitay', 'Đổi tay nào!', true); bang('ĐỔI TAY!', 'Chuyển điện thoại sang tay ' + tay); }
      else { noi('nghi', 'Hít sâu, thở ra', true); bang('Nghỉ một chút', 'Hít sâu, thở ra'); }
    } else if (p.o === 2) {
      var d = chinh(toi); noi(toi === b.soHiep - 1 ? 'hiepcuoi' : DON[d], toi === b.soHiep - 1 ? 'Hiệp cuối rồi!' : TEN[d] + '!', true);
      bang(TEN[d] + ' (' + { T: 'JAB', M: 'HOOK', X: 'UPPERCUT' }[d] + ')', { T: 'Duỗi thẳng tay ra trước rồi thu về ngay', M: 'Khuỷu tay ngang vai, xoay eo quét vào trong', X: 'Hạ tay thấp, xoay hông rồi đẩy nắm đấm lên' }[d]);
    }
  }

  // ---------------------------------------------------------------- vẽ khi chơi
  var rung = 0, khung = [0, 0];
  function veChoi(t, ph, p) {
    var nhip = Math.pow(1 - ((ph % 1) + 1) % 1, 3), di = 4 * C.g, i, n, H = { T: null, P: null }, ke = { T: null, P: null };
    V.loa(g, nhip);
    for (i = Math.max(0, C.dau - 12); i < C.ds.length && C.ds[i].t < t + di + 0.5; i++) { n = C.ds[i]; if (n.t > t - 0.05 && !ke[n.tay]) ke[n.tay] = n.don; if (n.t > t - 0.32 && n.t < t + 0.34 && (!H[n.tay] || Math.abs(n.t - t) < Math.abs(H[n.tay].d))) H[n.tay] = { don: n.don, d: t - n.t }; }
    ['T', 'P'].forEach(function (x) { V.lan(g, x, nhip, C.hai || C.tayMay === x, ke[x]); });
    var o = { t: performance.now() / 1000, phach: ph, kieu: 'tap', ao: AO[C.b.ma], T: H.T, P: H.P, noi: !$('loi').hidden };
    if (p && p.loai !== 'hiep') { // giữa hiệp: làm mẫu đòn sắp tới
      if (p.loai === 'nghi' && p.o < 2) o.kieu = 'nghi';
      else { var d = chinh(p.loai === 'vao' ? 0 : p.hiep + 1), v = ph / 2, x = (Math.floor(v) % 2 ? 'T' : 'P'); if (!C.hai) x = C.tayMay; o[x] = { don: d, d: ((v % 1) - 0.5) * 2 * C.g }; }
    }
    V.hlv(g, 960, 985, 0.95, o);
    for (i = C.dau; i < C.ds.length; i++) {
      n = C.ds[i]; if (n.t > t + di) break; if (n.kq && (n.kq !== 'M' || t > n.t + C.b.cua[1] + 0.6)) continue;
      var u = (n.t - t) / di, y = V.NGAM + u * (V.DAY - V.NGAM), s = 196, a = 1;
      if (u < 0) { y = V.NGAM + u * 260; if (n.kq === 'M') { a = 0.35; y = V.NGAM - (t - n.t) * 70; s = 150; } }
      else if (u > 0.94) a = (1 - u) / 0.06;
      g.globalAlpha = a; g.drawImage(V.mucTieu(n.don, n.tay), V.LAN[n.tay] - s / 2, y - s / 2, s, s);
    }
    g.globalAlpha = 1;
  }

  // ---------------------------------------------------------------- kết quả
  function xong() {
    var c = C, tong = c.ds.length, tl = (c.P + c.G * 0.6) / tong, m = c.b.ma === 'be' ? [0.35, 0.65] : [0.5, 0.8], sao = c.P + c.G === 0 ? 0 : tl >= m[1] ? 3 : tl >= m[0] ? 2 : 1, cu = +(luu('ky-' + c.b.ma) || 0), moi = c.diem > cu;
    if (moi) luu('ky-' + c.b.ma, c.diem); if (c.canMay) { luu('bu', bu.toFixed(3)); hienBu(); }
    A.dungNhac(); A.mung(); setTimeout(function () { noi('xong', 'Bạn làm tốt lắm!', true); }, 900);
    $('tenxong').textContent = c.b.ten;
    var h = '', i; for (i = 0; i < 3; i++) h += '<svg viewBox="0 0 24 24"><path d="M12 1.8l3.1 6.6 7.1.9-5.2 5 1.3 7.1L12 17.9l-6.3 3.5L7 14.3 1.8 9.3l7.1-.9z" fill="' + (i < sao ? '#ffc83d' : '#1f4b56') + '" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/></svg>';
    $('sao').innerHTML = h;
    $('bangdiem').innerHTML = [['Điểm', so(c.diem) + (moi && cu ? ', kỷ lục mới!' : '')], ['PERFECT', c.P], ['GOOD', c.G], ['MISS', c.M], ['Combo dài nhất', c.max], ['Đúng kiểu đòn', c.kieu + '/' + tong], ['Calo ước tính', c.calo.toFixed(1).replace('.', ',') + ' kcal']].map(function (r) { return '<div><span>' + r[0] + '</span><b>' + r[1] + '</b></div>'; }).join('');
    cuoi = c.b.ma; kqCuoi = { P: c.P, G: c.G, M: c.M, calo: c.calo, diem: c.diem, max: c.max, tong: tong, kieu: c.kieu, bu: bu }; C = null; sang('xong', 0);
  }
  var cuoi = 'be', kqCuoi = null;

  // ---------------------------------------------------------------- canh nhịp
  var K = null;
  function canhNhip() {
    A.ctx.resume(); K = { g: 0.7, n: 20, sai: [], dau: 0 }; T0 = A.ctx.currentTime + 2.4; lech = -1e9; dongHo();
    for (var i = 0; i < K.n; i++) A.phach(T0 + i * K.g, i % 4 === 0);
    sang('canh'); noi('canhnhip', 'Đấm theo tiếng trống!', true); bang('Canh nhịp', 'Đấm thẳng một cú vào mỗi tiếng trống');
  }
  function damCanh(d) { var t = gioNhac(d.luc_t), k = Math.round((t - 0.06) / K.g), e = t - k * K.g; V.no(d.tay, false, 'T'); A.dam(d.luc, false); if (k >= 2 && k < K.n) { K.sai.push(e); K.ban = d.ban; if (d.p) { K.rtt = d.p.rtt; net.send(d.p.slot, { t: 'kq', kq: 'G', combo: 0 }); } bang('Đã nhận ' + K.sai.length + ' cú', d.p ? 'Độ trễ Wi-Fi: ' + d.p.rtt + ' ms' : ''); } }
  function thoatCanh() { K = null; A.dungNhac(); A.ctx.suspend().then(function () { A.ctx.resume(); }); sang('sanh', 3); }
  function canh() {
    var t = gioNhac(performance.now()), ph = t / K.g, nhip = Math.pow(1 - ((ph % 1) + 1) % 1, 3);
    V.loa(g, nhip); V.lan(g, 'T', nhip, true, 'T'); V.lan(g, 'P', nhip, true, 'T');
    var gan = Math.round(ph), h = gan >= 0 && gan < K.n ? { don: 'T', d: t - gan * K.g } : null;
    V.hlv(g, 960, 985, 0.95, { t: performance.now() / 1000, phach: ph, kieu: 'tap', ao: AO.be, P: gan % 2 ? null : h, T: gan % 2 ? h : null, noi: !$('loi').hidden });
    if (ph > K.n + 0.6) {
      var s = K.sai.sort(function (a, b) { return a - b; });
      if (s.length < 6) bao('Mới nhận được ' + s.length + ' cú đấm, bạn thử canh lại nhé');
      else { var m = s[Math.floor(s.length / 2)]; if (!K.ban) { bu = Math.max(-0.15, Math.min(0.3, m)); luu('bu', bu.toFixed(3)); hienBu(); } bao('Xong! Bạn lệch ' + Math.round(m * 1000) + ' ms' + (K.ban ? ' (bàn phím nên không lưu)' : ', game đã tự bù')); noi('xongcanh', 'Xong rồi!', true); }
      K = null; sang('sanh', s.length < 6 ? 3 : choBai);
    }
  }

  // ---------------------------------------------------------------- vòng lặp
  var truoc = 0, cham = 0, dem = 0;
  function ve(ts) {
    requestAnimationFrame(ve); buoc(ts);
  }
  function buoc(ts) {
    var dt = Math.min(0.1, (ts - truoc) / 1000); truoc = ts; tayCam(); if (A.ctx && A.ctx.state === 'running') dongHo();
    // máy yếu thì giảm độ nét của lớp chuyển động thay vì để giật
    if (man === 'choi' && dt < 0.09) { cham += dt; if (++dem === 90) { if (cham / 90 > 0.0235 && ti > 0.6) { ti = ti > 0.8 ? 0.75 : 0.6; cv.width = 1920 * ti; cv.height = 1080 * ti; } dem = 0; cham = 0; } }
    if (man === 'dung') return;
    rung = Math.max(0, rung - dt * 6); var x = rung ? Math.sin(ts * 0.09) * rung * 7 : 0;
    g.setTransform(ti, 0, 0, ti, 0, 0); g.clearRect(0, 0, 1920, 1080); g.setTransform(ti, 0, 0, ti, x * ti, 0);
    if (man === 'choi') choi(dt); else if (man === 'canh') canh();
    else {
      var s = ts / 1000, ph = s * 1.6; V.loa(g, Math.pow(1 - ph % 1, 3));
      if (man === 'xong') V.hlv(g, 560, 1000, 1.02, { t: s, phach: ph, kieu: 'mung', ao: AO[cuoi], noi: !$('loi').hidden });
      else { var v = ph / 4, d = ['T', 'M', 'X'][Math.floor(v) % 3], z = { t: s, phach: ph, kieu: 'tap', ao: AO[BaiTap.DS[man === 'sanh' && tai < 3 ? tai : 0].ma], noi: !$('loi').hidden }; z[Math.floor(v) % 2 ? 'P' : 'T'] = { don: d, d: ((v % 1) - 0.5) * 2.5 }; V.hlv(g, man === 'sanh' ? 880 : 960, man === 'sanh' ? 1000 : 940, man === 'sanh' ? 0.95 : 0.9, z); }
    }
    V.hieuUng(g, dt);
  }
  sang('mo'); requestAnimationFrame(ve);
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) window.BX = { get man() { return man; }, get C() { return C; }, get kq() { return kqCuoi; }, get bu() { return bu; }, set bu(v) { bu = v; }, dam: dam, bam: bam, phim: phim, net: net, gio: function () { return gioNhac(performance.now()); }, tua: function (s) { T0 -= s; }, get canh() { return K; } };
})();
