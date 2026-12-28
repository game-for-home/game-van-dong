// Âm thanh tự tổng hợp bằng Web Audio, không dùng file nhạc nào.
var Sound = (function () {
  'use strict';
  var AC = window.AudioContext || window.webkitAudioContext, ac = null, out, bus, tune = null, step = 0, at = 0, fast = 1;
  function wake() {
    if (!AC) return;
    if (!ac) { ac = new AC(); out = ac.createGain(); out.gain.value = 0.55; out.connect(ac.destination); bus = ac.createGain(); bus.gain.value = 0.3; bus.connect(out); }
    if (ac.state !== 'running') { var p = ac.resume(); if (p && p['catch']) p['catch'](function () {}); }
  }
  function ready() { return !!ac && ac.state === 'running'; }
  function hz(n) { return 440 * Math.pow(2, (n - 69) / 12); }
  function tone(f, t, len, type, vol, to, slide) {
    var o = ac.createOscillator(), a = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + len);
    a.gain.setValueAtTime(0.0001, t); a.gain.linearRampToValueAtTime(vol, t + 0.01); a.gain.exponentialRampToValueAtTime(0.0008, t + len); o.connect(a); a.connect(to || out); o.start(t); o.stop(t + len + 0.03);
  }
  var hiss = null;
  function noise(len, vol, f0, f1, t) {
    if (!hiss) { hiss = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); var d = hiss.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    t = t || ac.currentTime; var s = ac.createBufferSource(), q = ac.createBiquadFilter(), a = ac.createGain(); s.buffer = hiss; q.type = 'bandpass'; q.Q.value = 0.8; q.frequency.setValueAtTime(f0, t); q.frequency.exponentialRampToValueAtTime(f1, t + len);
    a.gain.setValueAtTime(vol, t); a.gain.exponentialRampToValueAtTime(0.001, t + len); s.connect(q); q.connect(a); a.connect(out); s.start(t); s.stop(t + len);
  }
  function seq(n, gap, type, vol) { n.forEach(function (k, i) { if (k) tone(hz(k), ac.currentTime + i * gap, gap * 2, type || 'triangle', vol || 0.4); }); }
  var fx = {
    move: function () { seq([76], 0.06); }, ok: function () { seq([72, 79], 0.07); }, join: function () { seq([67, 72, 76, 79], 0.08); },
    count: function () { seq([67], 0.14, 'triangle', 0.6); }, go: function () { seq([79, 84], 0.12, 'triangle', 0.6); },
    row: function () { noise(0.28, 0.5, 1400, 380); }, fall: function () { noise(0.9, 0.7, 500, 2200); seq([72, 76, 79, 84], 0.07); },
    star: function () { seq([84, 88, 91], 0.05, 'sine', 0.35); }, fruit: function () { seq([76, 81], 0.05); }, jump: function () { tone(260, ac.currentTime, 0.22, 'sine', 0.45, out, 640); },
    bump: function () { tone(200, ac.currentTime, 0.3, 'triangle', 0.6, out, 70); noise(0.2, 0.4, 300, 120); }, sky: function () { seq([88, 0, 88, 91], 0.09, 'sine', 0.25); },
    up: function () { tone(300, ac.currentTime, 0.55, 'sawtooth', 0.18, out, 1200); seq([60, 67, 72, 79], 0.1); }, down: function () { tone(900, ac.currentTime, 0.55, 'sawtooth', 0.18, out, 160); seq([79, 72, 67, 60], 0.1); },
    shake: function () { for (var i = 0; i < 8; i++) noise(0.05, 0.6, 5000, 3000, ac.currentTime + i * 0.075); }, good: function () { seq([72, 76, 79, 84], 0.06, 'triangle', 0.45); },
    miss: function () { seq([64, 60], 0.12, 'sine', 0.3); }, tick: function () { seq([88], 0.04, 'sine', 0.25); }, win: function () { seq([72, 76, 79, 84, 79, 84, 88, 91], 0.12, 'triangle', 0.5); }
  };
  // Giai điệu tự viết: số là nốt MIDI, 0 là nghỉ
  var TUNES = {
    sanh: { bpm: 104, a: [72, 0, 76, 0, 79, 0, 76, 72, 74, 0, 77, 0, 81, 0, 0, 0, 79, 0, 76, 0, 72, 0, 76, 79, 77, 74, 71, 0, 72, 0, 0, 0], b: [48, 48, 53, 53, 48, 57, 55, 48] },
    song: { bpm: 132, a: [67, 0, 69, 71, 74, 0, 71, 0, 69, 0, 71, 72, 76, 0, 0, 0, 74, 0, 72, 71, 69, 0, 67, 0, 69, 71, 69, 0, 67, 0, 0, 0], b: [55, 55, 52, 57, 48, 50, 50, 55] },
    vuon: { bpm: 124, a: [77, 0, 81, 0, 84, 0, 81, 0, 82, 81, 79, 0, 77, 0, 0, 0, 74, 0, 77, 0, 79, 0, 82, 0, 81, 79, 76, 0, 77, 0, 0, 0], b: [53, 53, 58, 53, 50, 55, 48, 53] },
    nhanh: { bpm: 140, a: [69, 69, 0, 72, 0, 74, 76, 0, 74, 0, 72, 0, 69, 0, 0, 0, 67, 67, 0, 71, 0, 72, 74, 0, 72, 71, 67, 0, 69, 0, 0, 0], b: [57, 57, 53, 53, 55, 55, 52, 57] }
  };
  setInterval(function () {
    if (!ready() || !tune || document.hidden) return;
    if (at < ac.currentTime) at = ac.currentTime + 0.05;
    while (at < ac.currentTime + 0.3) {
      var d = 30 / tune.bpm / fast, n = tune.a[step % 32], b = tune.b[Math.floor(step % 32 / 4)];
      if (n) tone(hz(n), at, d * 1.8, 'triangle', 0.42, bus); if (step % 4 === 0) tone(hz(b), at, d * 3, 'sine', 0.6, bus); if (step % 4 === 2) { tone(hz(b + 12), at, d, 'sine', 0.28, bus); noise(0.04, 0.05, 6000, 5000, at); }
      at += d; step++;
    }
  }, 100);
  // Máy nào có sẵn giọng tiếng Việt thì đọc hiệu lệnh cho bé chưa biết chữ.
  function say(s) {
    var q = window.speechSynthesis; if (!q || !window.SpeechSynthesisUtterance) return; var v = q.getVoices().filter(function (x) { return /^vi/i.test(x.lang); })[0]; if (!v) return;
    q.cancel(); var u = new SpeechSynthesisUtterance(s); u.voice = v; u.lang = v.lang; u.rate = 1.05; q.speak(u);
  }
  if (window.speechSynthesis) speechSynthesis.getVoices();
  return {
    wake: wake, ready: ready, say: say, play: function (k) { if (ready() && fx[k]) fx[k](); },
    music: function (k, f) { fast = f || 1; if (tune !== TUNES[k]) { tune = TUNES[k] || null; step = 0; at = 0; } }
  };
})();
