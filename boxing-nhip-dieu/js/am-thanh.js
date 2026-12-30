/* Âm thanh: mọi tiếng trống, nhạc và tiếng đấm đều được tính bằng code rồi phát qua Web Audio.
   Tính sẵn từng tiếng một lần thành AudioBuffer để tivi yếu vẫn chạy nhẹ. */
var AmThanh = (function () {
  'use strict';
  var ctx = null, kenhNhac, kenhTieng, kenhGiong, B = {}, giong = {}, nguon = [], tatCa;

  // ---- tạo tiếng ----
  function tao(giay, f) {
    var sr = ctx.sampleRate, n = Math.floor(giay * sr), b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0);
    f(d, n, sr);
    for (var i = 0, m = Math.min(400, n); i < m; i++) d[n - 1 - i] *= i / m;
    return b;
  }
  function on() { return Math.random() * 2 - 1; }
  function quet(d, n, sr, f0, f1, k, giam, am) { // tiếng trầm rơi cao độ, phần lõi của trống và cú đấm
    var ph = 0;
    for (var i = 0; i < n; i++) { var t = i / sr; ph += 6.28318 * (f1 + (f0 - f1) * Math.exp(-t * k)) / sr; d[i] += Math.sin(ph) * Math.exp(-t * giam) * am; }
  }
  function nhieu(d, n, sr, thap, cao, giam, am, tre) { // tiếng ồn lọc dải: thap/cao = 0..1
    var a = 0, b = 0, s = Math.floor((tre || 0) * sr);
    for (var i = s; i < n; i++) { var t = (i - s) / sr, x = on(); a += (x - a) * cao; b += (a - b) * thap; d[i] += (a - b) * Math.exp(-t * giam) * am; }
  }
  function ep(d, n, g) { for (var i = 0; i < n; i++) d[i] = Math.tanh(d[i] * g); }

  function lamTieng() {
    B.kick = tao(0.36, function (d, n, sr) { quet(d, n, sr, 165, 46, 34, 9, 1); nhieu(d, n, sr, 0.2, 0.9, 260, 0.5); ep(d, n, 1.5); });
    B.snare = tao(0.24, function (d, n, sr) { quet(d, n, sr, 260, 180, 40, 24, 0.55); nhieu(d, n, sr, 0.25, 0.95, 19, 0.8); });
    B.clap = tao(0.26, function (d, n, sr) { [0, 0.011, 0.023].forEach(function (x) { nhieu(d, n, sr, 0.12, 0.45, 150, 1.2, x); }); nhieu(d, n, sr, 0.12, 0.45, 22, 1, 0.03); });
    B.hat = tao(0.06, function (d, n, sr) { nhieu(d, n, sr, 0.85, 1, 75, 0.7); });
    B.hatMo = tao(0.26, function (d, n, sr) { nhieu(d, n, sr, 0.85, 1, 15, 0.6); });
    B.tom = tao(0.34, function (d, n, sr) { quet(d, n, sr, 210, 95, 18, 10, 0.9); });
    B.bass = tao(0.55, function (d, n, sr) { // nốt La 55 Hz
      var lp = 0, lp2 = 0;
      for (var i = 0; i < n; i++) { var t = i / sr, p = t * 55 % 1, q = t * 55.3 % 1, x = (p * 2 - 1) * 0.6 + (q < 0.5 ? 0.4 : -0.4), c = 0.02 + 0.16 * Math.exp(-t * 11); lp += (x - lp) * c; lp2 += (lp - lp2) * c; d[i] = (lp2 * 1.2 + Math.sin(6.28318 * 55 * t) * 0.5) * Math.exp(-t * 4.2) * Math.min(1, t * 400); }
    });
    B.gay = tao(0.6, function (d, n, sr) { // tiếng gảy sáng, nốt La 440 Hz
      var lp = 0;
      for (var i = 0; i < n; i++) { var t = i / sr, x = ((t * 440 % 1) < 0.5 ? 0.5 : -0.5) + ((t * 442.2 % 1) * 2 - 1) * 0.35; lp += (x - lp) * (0.07 + 0.5 * Math.exp(-t * 14)); d[i] = lp * Math.exp(-t * 7) * Math.min(1, t * 300) * 0.7; }
    });
    B.dem = tao(1.6, function (d, n, sr) { // nền hợp âm mềm, nốt La 220 Hz
      var lp = 0;
      for (var i = 0; i < n; i++) { var t = i / sr, x = ((t * 219.2 % 1) + (t * 220 % 1) + (t * 221.1 % 1)) * 0.66 - 1; lp += (x - lp) * 0.09; d[i] = lp * Math.min(1, t * 14) * Math.exp(-t * 1.7) * 0.6; }
    });
    // Đấm bao cát: thân trầm + tiếng da bốp + cát xào xạc bên trong
    B.dam = [0, 1, 2].map(function (k) {
      return tao(0.55, function (d, n, sr) {
        quet(d, n, sr, 210 - k * 25, 43 + k * 4, 30, 8.5, 1.25);
        nhieu(d, n, sr, 0.1, 0.5 - k * 0.08, 85, 2.2);
        nhieu(d, n, sr, 0.03, 0.14, 17, 1.5, 0.012);
        ep(d, n, 1.9);
      });
    });
    B.lapLanh = tao(0.6, function (d, n, sr) { [1319, 1976, 2637].forEach(function (f, k) { for (var i = Math.floor(k * 0.035 * sr), s = i; i < n; i++) { var t = (i - s) / sr; d[i] += Math.sin(6.28318 * f * t) * Math.exp(-t * 9) * 0.2; } }); });
    B.truot = tao(0.22, function (d, n, sr) { for (var i = 0, a = 0, b = 0; i < n; i++) { var u = i / n, x = on(); a += (x - a) * (0.1 + 0.3 * u); b += (a - b) * 0.06; d[i] = (a - b) * Math.sin(3.1416 * u) * 0.5; } });
    B.chuong = tao(1.8, function (d, n, sr) { [[620, 1], [1240, 0.55], [1717, 0.45], [2480, 0.25], [3305, 0.2]].forEach(function (p, k) { for (var i = 0; i < n; i++) { var t = i / sr; d[i] += Math.sin(6.28318 * p[0] * t) * p[1] * Math.exp(-t * (2.2 + k * 1.4)) * 0.3; } }); });
    B.bip = tao(0.1, function (d, n, sr) { for (var i = 0; i < n; i++) { var t = i / sr; d[i] = Math.sin(6.28318 * 880 * t) * Math.exp(-t * 35) * 0.5; } });
  }

  function phat(buf, luc, am, caoDo, kenh) {
    if (!ctx || !buf) return null;
    var s = ctx.createBufferSource(), g = ctx.createGain();
    s.buffer = buf; s.playbackRate.value = caoDo || 1; g.gain.value = am;
    s.connect(g); g.connect(kenh || kenhTieng); s.start(luc || 0);
    return s;
  }

  // ---- nhạc: mỗi bài có hoà thanh và giai điệu riêng, viết theo nửa cung tính từ nốt La ----
  var _ = null;
  var BAI = {
    be: { // Đô trưởng, nảy và vui
      hop: [[3, 7, 10], [-2, 2, 5], [0, 3, 7], [-4, 0, 3]],
      bass: [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0],
      dan: [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0],
      kick: ['x.......x.......', 'x.......x.x.....', 'x.....x.x.x.....'], snare: '....x.......x...', hat: ['....x.......x...', 'x.x.x.x.x.x.x.x.', 'x.xxx.x.x.xxx.x.'],
      dieu: [
        [15, _, 12, _, 10, _, 12, 15, 14, _, 10, _, 7, _, _, _, 12, _, 10, _, 7, _, 10, 12, 8, _, 12, _, 15, _, _, _],
        [15, 15, _, 19, _, 17, 15, _, 14, 14, _, 17, _, 15, 14, _, 12, 12, _, 15, _, 14, 12, _, 15, _, 17, _, 19, _, _, _]]
    },
    gian: { // La thứ, chắc nhịp, thong thả
      hop: [[0, 3, 7, 10], [5, 8, 12], [-2, 2, 5], [3, 7, 10]],
      bass: [1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0],
      dan: [0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1, 0],
      kick: ['x.........x.....', 'x..x......x.....', 'x..x..x...x..x..'], snare: '....x.......x...', hat: ['x...x...x...x...', 'x.x.x.x.x.x.x.x.', 'x.xxx.xxx.xxx.xx'],
      dieu: [
        [12, _, _, 10, _, 7, _, _, 8, _, _, 5, _, _, 7, 8, 10, _, _, 7, _, 5, _, _, 7, _, 10, _, 12, _, _, _],
        [_, 12, 15, _, 19, _, 17, 15, _, 12, 17, _, 20, _, 17, _, _, 14, 17, _, 22, _, 17, 14, 15, _, 19, _, 15, _, 12, _]]
    },
    nhanh: { // Mi thứ, trống dồn bốn nhịp
      hop: [[-5, -2, 2], [3, 7, 10], [-2, 2, 5], [5, 9, 12]],
      bass: [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 1],
      dan: [1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0],
      kick: ['x...x...x...x...', 'x...x...x...x...', 'x...x...x...x.x.'], snare: '....x.......x...', hat: ['..x...x...x...x.', '..x...x...x...x.', 'x.x.x.x.x.x.x.x.'],
      dieu: [
        [7, _, 7, 10, _, 7, _, 5, 7, _, 7, 12, _, 10, _, 7, 5, _, 5, 10, _, 5, _, 2, 5, _, 9, _, 12, _, 9, _],
        [19, _, _, 14, _, _, 19, 22, 19, _, _, 15, _, _, 19, _, 17, _, _, 14, _, _, 17, 19, 21, _, 17, _, 14, _, 12, _]]
    }
  };
  function cao(nua) { return Math.pow(2, nua / 12); }

  // Bộ phát nhạc: xếp lịch trước 0,4 giây theo từng nốt móc kép
  var may = null;
  function batNhac(tenBai, bpm, doanCua) { // doanCua(ô nhịp) -> {muc: 0..3, dau: ô thứ mấy trong câu 4 ô, loai} hoặc null khi hết
    dungNhac();
    may = { bai: BAI[tenBai], buoc: 0, dai: 15 / bpm, t0: ctx.currentTime + 0.25, doan: doanCua };
    may.hen = setInterval(xepLich, 90); xepLich();
    return may.t0;
  }
  function xepLich() {
    if (!may) return;
    while (may.t0 + may.buoc * may.dai < ctx.currentTime + 0.4) {
      var b = may.buoc++, luc = may.t0 + b * may.dai;
      if (luc < ctx.currentTime - 0.05) continue;
      motBuoc(Math.floor(b / 16), b % 16, luc);
    }
  }
  function nhac(buf, luc, am, c) { var s = phat(buf, luc, am, c, kenhNhac); if (s) { nguon.push(s); if (nguon.length > 160) nguon.splice(0, 60); } }
  function motBuoc(o, s, luc) {
    var d = may.doan(o); if (!d) return;
    var A = may.bai, m = d.muc, h = A.hop[o % 4], lap = Math.max(0, Math.min(2, m - 1)), cuoi = d.cuoi && s >= 8;
    if (m > 0) {
      if (A.kick[lap][s] === 'x' && !cuoi) nhac(B.kick, luc, 0.8);
      if (A.snare[s] === 'x' && !cuoi) { nhac(B.snare, luc, 0.5); if (m > 1) nhac(B.clap, luc, 0.42); }
      if (A.hat[lap][s] === 'x') nhac(B.hat, luc, s % 4 === 2 ? 0.34 : 0.2);
      if (m > 2 && s % 4 === 2) nhac(B.hatMo, luc, 0.16);
      if (cuoi) { if (s % 2 === 0 || s > 12) nhac(s < 12 ? B.snare : B.tom, luc, 0.35 + (s - 8) * 0.05, s < 12 ? 1 : 1.5 - (s - 12) * 0.14); if (s === 8) nhac(B.kick, luc, 0.9); }
    } else if (s % 4 === 0) nhac(B.hat, luc, 0.4);       // lúc nghỉ chỉ giữ phách nhẹ
    if (A.bass[s] && m > 0) nhac(B.bass, luc, 0.62, cao(h[0] < -3 ? h[0] + 12 : h[0]));
    if (s === 0) h.forEach(function (n) { nhac(B.dem, luc, m > 0 ? 0.14 : 0.2, cao(n)); });
    if (A.dan[s] && m > 1) h.forEach(function (n) { nhac(B.gay, luc, 0.12, cao(n)); });
    if (s % 2 === 0 && m > 1) { var n = A.dieu[m > 2 ? 1 : 0][(o % 4) * 8 + s / 2]; if (n !== null) nhac(B.gay, luc, m > 2 ? 0.36 : 0.3, cao(n)); }
  }
  function dungNhac() {
    if (!may) return; clearInterval(may.hen); may = null;
    nguon.forEach(function (s) { try { s.stop(); } catch (e) { } }); nguon = [];
  }

  return {
    mo: function () { // phải gọi từ một lần bấm phím trên tivi
      if (!ctx) {
        ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
        tatCa = ctx.createDynamicsCompressor(); tatCa.threshold.value = -14; tatCa.ratio.value = 5; tatCa.attack.value = 0.004; var ra = ctx.createGain(); ra.gain.value = 0.55; tatCa.connect(ra); ra.connect(ctx.destination); // bộ nén tự tăng tiếng nên hạ lại để không bị rè
        kenhNhac = ctx.createGain(); kenhNhac.gain.value = 0.62; kenhNhac.connect(tatCa);
        kenhTieng = ctx.createGain(); kenhTieng.gain.value = 0.95; kenhTieng.connect(tatCa);
        kenhGiong = ctx.createGain(); kenhGiong.gain.value = 1.25; kenhGiong.connect(tatCa);
        lamTieng();
      }
      return ctx.resume();
    },
    get ctx() { return ctx; },
    napGiong: function (ds) {
      ds.forEach(function (k) {
        fetch('giong/' + k + '.mp3').then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); })
          .then(function (a) { ctx.decodeAudioData(a, function (b) { giong[k] = b; }, function () { }); }).catch(function () { });
      });
    },
    dangNoi: 0,
    noi: function (k, uuTien) { // giọng huấn luyện viên; câu thường không chen ngang câu đang nói
      if (!ctx || !giong[k] || (!uuTien && ctx.currentTime < this.dangNoi)) return false;
      if (uuTien && this._s) try { this._s.stop(); } catch (e) { }
      this._s = phat(giong[k], 0, 1, 1, kenhGiong); this.dangNoi = ctx.currentTime + giong[k].duration + 0.15;
      kenhNhac.gain.cancelScheduledValues(0); kenhNhac.gain.setTargetAtTime(0.36, ctx.currentTime, 0.04); kenhNhac.gain.setTargetAtTime(0.62, this.dangNoi - 0.15, 0.18);
      return true;
    },
    dam: function (luc, chuan) { phat(B.dam[Math.floor(Math.random() * 3)], 0, 0.6 + 0.5 * Math.min(1, luc), 0.94 + Math.random() * 0.12); if (chuan) phat(B.lapLanh, 0, 0.42); },
    truot: function () { phat(B.truot, 0, 0.5); },
    chuong: function () { phat(B.chuong, 0, 0.6); }, bip: function (c) { phat(B.bip, 0, 0.6, c || 1); },
    mung: function () { var t = ctx.currentTime; [3, 7, 10, 15, 10, 15].forEach(function (n, i) { phat(B.gay, t + i * 0.13, 0.5, cao(n)); }); phat(B.clap, t + 0.65, 0.5); },
    phach: function (luc, manh) { phat(manh ? B.kick : B.snare, luc, 0.8); },
    batNhac: batNhac, dungNhac: dungNhac
  };
})();
