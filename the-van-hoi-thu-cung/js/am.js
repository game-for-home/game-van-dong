/* Âm thanh tổng hợp bằng Web Audio API, không dùng file âm thanh. */
(function () {
'use strict';
var G = window.G = window.G || {}, A = G.am = { bat: true }, ac = null, out, musicBus, noiseBuf, crowdGain, timer = null, song = null, step = 0, next = 0;
function init() {
  if (ac) return true; var K = window.AudioContext || window.webkitAudioContext; if (!K) return false;
  ac = new K(); out = ac.createDynamicsCompressor(); out.connect(ac.destination);
  musicBus = ac.createGain(); musicBus.gain.value = 0.32; musicBus.connect(out);
  noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); var d = noiseBuf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  /* tiếng reo nền của khán đài */
  var s = ac.createBufferSource(); s.buffer = noiseBuf; s.loop = true; var f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 0.6;
  crowdGain = ac.createGain(); crowdGain.gain.value = 0; s.connect(f); f.connect(crowdGain); crowdGain.connect(out); s.start(); return true;
}
A.mo = function () { if (init() && ac.state !== 'running') ac.resume(); };
A.chay = function () { return !!ac && ac.state === 'running'; };
function ok() { return A.bat && ac && ac.state === 'running'; }
function tone(f, t, d, o) {
  o = o || {}; var g = ac.createGain(), s = ac.createOscillator(), at = o.at || 0.008, v = o.v === undefined ? 0.2 : o.v; s.type = o.w || 'triangle';
  s.frequency.setValueAtTime(f, t); if (o.f2) s.frequency.exponentialRampToValueAtTime(o.f2, t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + at); if (o.giu) g.gain.setValueAtTime(v, t + d * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  s.connect(g); g.connect(o.bus || out); s.start(t); s.stop(t + d + 0.02);
}
function noise(t, d, f1, f2, v, q, type) {
  var s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf; f.type = type || 'bandpass'; f.Q.value = q || 1;
  f.frequency.setValueAtTime(f1, t); f.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random()); s.stop(t + d + 0.02);
}
var SFX = {
  bam: function (t) { tone(660, t, 0.09, { v: 0.18 }); tone(990, t + 0.05, 0.12, { v: 0.16 }); },
  chuyen: function (t) { tone(520, t, 0.06, { v: 0.12 }); },
  vao: function (t) { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, t + i * 0.07, 0.22, { v: 0.2 }); }); },
  dem: function (t) { tone(523, t, 0.22, { v: 0.3, w: 'square' }); },
  batdau: function (t) { tone(1047, t, 0.6, { v: 0.3, w: 'square', giu: 1 }); noise(t, 0.25, 3000, 300, 0.5, 0.6); },
  coi: function (t) { for (var i = 0; i < 8; i++) tone(i % 2 ? 2300 : 2500, t + i * 0.05, 0.06, { v: 0.12, w: 'square' }); },
  buoc: function (t) { noise(t, 0.05, 500, 160, 0.14, 1); },
  nhay: function (t) { tone(330, t, 0.26, { f2: 990, v: 0.24, w: 'sine' }); },
  vap: function (t) { noise(t, 0.18, 900, 160, 0.4, 0.8); tone(240, t, 0.32, { f2: 90, v: 0.24, w: 'sawtooth' }); },
  qua: function (t) { tone(1318, t, 0.1, { v: 0.14 }); tone(1760, t + 0.07, 0.16, { v: 0.14 }); },
  nuoc: function (t) { noise(t, 0.22, 1500, 420, 0.2, 0.9); },
  tom: function (t) { noise(t, 0.55, 2400, 220, 0.55, 0.5); tone(170, t, 0.3, { f2: 60, v: 0.3, w: 'sine' }); },
  vut: function (t) { noise(t, 0.2, 700, 4200, 0.24, 1.4); },
  nem: function (t) { noise(t, 0.6, 500, 5200, 0.42, 1.2); tone(300, t, 0.7, { f2: 1500, v: 0.14, w: 'sine' }); },
  cam: function (t) { noise(t, 0.12, 700, 120, 0.6, 0.7); tone(150, t, 0.25, { f2: 60, v: 0.4, w: 'sine' }); for (var i = 0; i < 5; i++) tone(420 - i * 30, t + 0.05 + i * 0.05, 0.05, { v: 0.1 }); },
  chem: function (t) { noise(t, 0.1, 5200, 1400, 0.32, 1.6); noise(t + 0.03, 0.2, 900, 220, 0.42, 0.8); },
  bom: function (t) { noise(t, 0.6, 700, 60, 0.9, 0.5, 'lowpass'); tone(120, t, 0.5, { f2: 38, v: 0.5, w: 'sine' }); },
  combo: function (t) { [784, 988, 1175, 1568].forEach(function (f, i) { tone(f, t + i * 0.05, 0.18, { v: 0.2 }); }); },
  votay: function (t) { for (var i = 0; i < 26; i++) noise(t + Math.random() * 1.3, 0.05, 1800, 900, 0.16, 1); },
  huy: function (t) { [523, 523, 523, 698, 880, 784, 698, 880, 1047].forEach(function (f, i) { var q = [0, 0.15, 0.3, 0.45, 0.8, 1.15, 1.32, 1.5, 1.85][i], d = i === 8 ? 1.3 : 0.32; tone(f, t + q, d, { w: 'sawtooth', v: 0.1, giu: 1, at: 0.03 }); tone(f / 2, t + q, d, { w: 'triangle', v: 0.2, giu: 1 }); tone(f * 1.26, t + q, d, { w: 'triangle', v: 0.08, giu: 1 }); }); }
};
A.play = function (n) { if (ok() && SFX[n]) SFX[n](ac.currentTime + 0.005); };
A.reo = function (v, giu) { if (!ac) return; var t = ac.currentTime, g = crowdGain.gain; if (!A.bat) v = 0; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(v, t + 0.25); if (!giu) g.linearRampToValueAtTime(0.018, t + 2.6); };
/* Nhạc nền: giai điệu tự đặt, theo bậc âm ngũ cung; số là nửa cung so với nốt gốc, '.' là nghỉ */
var SONGS = {
  sanh: { bpm: 112, goc: 262, gd: '0 . 4 7 9 . 7 4 2 . 4 2 0 . . . 0 . 4 7 9 . 12 9 7 . 4 2 4 . . .', tr: '0 0 -3 -3 -7 -7 -5 -5' },
  dua: { bpm: 152, goc: 294, gd: '7 . 7 9 12 . 9 7 4 . 7 4 2 . 4 . 7 . 7 9 12 . 14 12 9 7 9 12 7 . . .', tr: '0 0 -3 -3 -7 -7 -5 -5' },
  lao: { bpm: 118, goc: 247, gd: '0 . . 7 . . 5 . 4 . . 0 . . 2 . 0 . . 7 . . 9 . 12 . . 9 7 . . .', tr: '0 0 -4 -4 -7 -7 -5 -5' },
  boi: { bpm: 138, goc: 277, gd: '4 7 9 7 4 . 2 . 0 2 4 7 4 . . . 4 7 9 12 9 . 7 . 9 7 4 2 0 . . .', tr: '0 0 -3 -3 2 2 -5 -5' },
  chem: { bpm: 160, goc: 330, gd: '0 0 . 3 5 . 7 5 3 . 0 3 -2 . 0 . 0 0 . 3 5 . 7 10 12 . 10 7 5 3 0 .', tr: '0 0 3 3 -2 -2 -5 -5' }
};
A.nhac = function (n) {
  if (song === n) return; song = n; step = 0; if (timer) clearInterval(timer); timer = null; if (!n) return;
  var S = SONGS[n], gd = S.gd.split(' '), tr = S.tr.split(' ').map(Number), d = 60 / S.bpm / 2; next = 0;
  timer = setInterval(function () {
    if (!ok()) { next = 0; return; } if (next < ac.currentTime) next = ac.currentTime + 0.05;
    while (next < ac.currentTime + 0.35) {
      var i = step % 32, b = S.goc / 4 * Math.pow(2, tr[i >> 2] / 12), n2 = gd[i];
      if (n2 !== '.') { var f = S.goc * Math.pow(2, n2 / 12); tone(f, next, 0.28, { bus: musicBus, v: 0.32 }); tone(f * 2, next, 0.14, { bus: musicBus, v: 0.1, w: 'sine' }); }
      if (i % 4 === 0) tone(b, next, 0.3, { bus: musicBus, v: 0.5, w: 'triangle' }); else if (i % 4 === 2) { tone(b * 2 * 1.26, next, 0.1, { bus: musicBus, v: 0.13 }); tone(b * 2 * 1.5, next, 0.1, { bus: musicBus, v: 0.13 }); }
      next += d; step++;
    }
  }, 90);
};
})();
