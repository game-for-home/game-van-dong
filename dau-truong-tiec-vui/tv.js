// Đấu trường tiệc vui, màn hình chính. Viết cho cả tivi LG 2021 (Chromium 79): không dùng ?. ?? và gap của flex.
(function () {
'use strict';
var D = window.DATA;
// ================================================================ Tiện ích
function $(s, r) { return (r || document).querySelector(s); }
function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
function el(html) { var t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; }
function R(n) { return Math.floor(Math.random() * n); }
function pick(a) { return a[R(a.length)]; }
function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = R(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function up(s) { return s.toLocaleUpperCase('vi'); }
function pad(n) { return (n < 10 ? '0' : '') + n; }
var store = {
  get: function (k, d) { try { var v = localStorage.getItem('dttv-' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set: function (k, v) { try { localStorage.setItem('dttv-' + k, JSON.stringify(v)); return true; } catch (e) { return false; } }
};
// Bộ bài không lặp: rút hết mới trộn lại
function deck(list) { var left = []; return function () { if (!left.length) left = shuffle(list); return left.pop(); }; }

var S = {
  mode: store.get('mode', 'family'), english: store.get('english', true), mute: store.get('mute', false),
  roster: store.get('roster', []), cup: Object.assign({ occ: 'birthday', count: 0, star: { num: D.BIRTHDAY_ID }, honor: 'CÔNG CHÚA' }, store.get('cup', {})), classOn: false, manual: [], view: null, game: null
};
var COLORS = ['#ff5d8f', '#ffb627', '#2ec4b6', '#5b8cff', '#a66bff', '#ff7b3a', '#38c172', '#e64980'];

// ================================================================ Âm thanh: tổng hợp bằng Web Audio
var A = (function () {
  var ctx = null, out = null, noiseBuf = null;
  function on() {
    if (!ctx) {
      var C = window.AudioContext || window.webkitAudioContext; if (!C) return false;
      ctx = new C(); var comp = ctx.createDynamicsCompressor(); out = ctx.createGain(); out.gain.value = .55; out.connect(comp); comp.connect(ctx.destination);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); var d = noiseBuf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume();
    return true;
  }
  function ok() { return !S.mute && ctx && ctx.state === 'running'; }
  function env(g, t, vol, dur) { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + dur); }
  // f: tần số, to: trượt tới tần số khác
  function tone(f, at, dur, type, vol, to) {
    if (!ok()) return; var t = ctx.currentTime + (at || 0), o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'triangle'; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    env(g, t, vol || .3, dur); o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + .05);
  }
  function noise(at, dur, freq, vol, to, type) {
    if (!ok()) return; var t = ctx.currentTime + (at || 0), s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; s.loop = true; f.type = type || 'lowpass'; f.frequency.setValueAtTime(freq, t); if (to) f.frequency.exponentialRampToValueAtTime(to, t + dur);
    env(g, t, vol || .3, dur); s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + dur + .05);
  }
  function seq(notes, step, type, vol) { notes.forEach(function (n, i) { if (n) tone(n, i * step, step * 1.7, type, vol); }); }
  function midi(n) { return 440 * Math.pow(2, (n - 69) / 12); }
  var F = {
    click: function () { tone(520, 0, .09, 'triangle', .25, 780); },
    tick: function () { tone(1500, 0, .035, 'square', .09); },
    tock: function () { tone(900, 0, .06, 'square', .14); },
    pop: function () { tone(260, 0, .13, 'sine', .45, 900); noise(0, .08, 3000, .15); },
    flip: function () { noise(0, .18, 700, .3, 4000, 'bandpass'); },
    good: function () { seq([659, 784, 1047], .08, 'triangle', .32); },
    bad: function () { tone(220, 0, .25, 'sawtooth', .16, 130); tone(165, .16, .3, 'sawtooth', .16, 90); },
    buzz: function () { tone(330, 0, .12, 'square', .18); tone(494, .11, .25, 'square', .18); },
    quack: function () { tone(520, 0, .1, 'sawtooth', .13, 330); tone(480, .12, .12, 'sawtooth', .13, 290); },
    rocket: function () { noise(0, .8, 400, .3, 5000, 'bandpass'); tone(180, 0, .7, 'sawtooth', .07, 900); },
    snore: function () { noise(0, .6, 240, .3, 120); tone(700, .6, .4, 'sine', .08, 1100); },
    slime: function () { tone(300, 0, .3, 'sine', .25, 110); },
    pull: function () { noise(0, .2, 900, .25, 300, 'bandpass'); tone(150, 0, .2, 'triangle', .3, 90); },
    whistle: function () { tone(2100, 0, .18, 'square', .08); tone(2100, .24, .5, 'square', .08); },
    win: function () { [523, 659, 784, 1047, 784, 1047, 1319].forEach(function (f, i) { tone(f, i * .12, .32, 'triangle', .3); tone(f / 2, i * .12, .32, 'square', .07); }); noise(.84, .7, 7000, .13, 3000, 'highpass'); },
    boom: function () { noise(0, 1.3, 1800, 1, 60); tone(120, 0, 1.1, 'sine', .9, 28); noise(.05, .3, 5000, .4); },
    launch: function () { tone(400, 0, .7, 'sine', .07, 1700); },
    burst: function () { noise(0, .6, 3000, .3, 200); for (var i = 0; i < 6; i++) noise(.15 + Math.random() * .4, .05, 6000, .12, 0, 'highpass'); },
    count: function (last) { tone(last ? 880 : 440, 0, last ? .5 : .16, 'square', .16); },
    // Happy Birthday to You: [nốt midi, số phách]
    birthday: function () {
      var m = [[67, .75], [67, .25], [69, 1], [67, 1], [72, 1], [71, 2], [67, .75], [67, .25], [69, 1], [67, 1], [74, 1], [72, 2],
        [67, .75], [67, .25], [79, 1], [76, 1], [72, 1], [71, 1], [69, 1.6], [77, .75], [77, .25], [76, 1], [72, 1], [74, 1], [72, 2.6]];
      var bass = [[1, 48], [4, 43], [7, 43], [10, 48], [13, 48], [16, 41], [18.6 + 1, 48], [21.6, 43], [22.6, 48]], b = .46, t = 0;
      m.forEach(function (n) { tone(midi(n[0]), t * b, n[1] * b * 1.1 + .12, 'triangle', .34); tone(midi(n[0] + 12), t * b, n[1] * b * .8 + .1, 'sine', .1); t += n[1]; });
      bass.forEach(function (n) { [0, 4, 7].forEach(function (k, i) { tone(midi(n[1] + k + (i ? 12 : 0)), (n[0] + i) * b, .5, 'sine', .15); }); });
      return t * b;
    }
  };
  // Nhạc theo dịp: [nốt, phách]. Jingle Bells và Happy Birthday là nhạc đã hết bản quyền, hai bài còn lại tự đặt.
  var SONG = {
    noel: [.3, [76, 1], [76, 1], [76, 2], [76, 1], [76, 1], [76, 2], [76, 1], [79, 1], [72, 1.5], [74, .5], [76, 4], [77, 1], [77, 1], [77, 1.5], [77, .5], [77, 1], [76, 1], [76, 1], [76, .5], [76, .5], [79, 1], [79, 1], [77, 1], [74, 1], [72, 4]],
    tet: [.26, [67, 1], [69, 1], [72, 2], [74, 1], [72, 1], [69, 2], [72, 1], [74, 1], [76, 2], [79, 1], [76, 1], [74, 2], [79, 1], [76, 1], [74, 1], [72, 1], [69, 2], [72, 2], [74, 1], [76, 1], [74, 1], [69, 1], [72, 4]],
    trungthu: [.24, [72, 1], [72, 1], [69, 1], [72, 1], [74, 2], [72, 2], [76, 1], [76, 1], [74, 1], [76, 1], [79, 2], [76, 2], [81, 1], [79, 1], [76, 1], [74, 1], [76, 2], [72, 2], [74, 1], [72, 1], [69, 1], [67, 1], [72, 4]]
  };
  F.song = function (id) {
    if (id === 'birthday') return F.birthday(); var s = SONG[id] || SONG.tet, b = s[0], t = 0;
    s.slice(1).forEach(function (n) { tone(midi(n[0]), t * b, n[1] * b * 1.1 + .1, 'triangle', .34); tone(midi(n[0] + 12), t * b, n[1] * b * .8 + .1, 'sine', .09); t += n[1]; });
    for (var i = 0; i < t; i += 2) { tone(midi(i % 8 < 4 ? 48 : 43), i * b, .4, 'sine', .2); if (id === 'noel') noise((i + 1) * b, .06, 7000, .1, 0, 'highpass'); else { noise(i * b, .1, 300, .35); noise((i + 1) * b, .07, 900, .15); } }
    return t * b;
  };
  F.on = on; F.tone = tone; F.noise = noise;
  return F;
})();
['pointerdown', 'keydown', 'touchend'].forEach(function (e) { document.addEventListener(e, function () { A.on(); }, true); });

// ---------------------------------------------------------------- Phát âm tiếng Anh. Tivi không có giọng đọc thì nhờ điện thoại đọc hộ.
var Say = (function () {
  var voice = null;
  function find() { if (!window.speechSynthesis) return; try { var v = speechSynthesis.getVoices().filter(function (x) { return /^en/i.test(x.lang); }); voice = v.filter(function (x) { return /US/i.test(x.lang); })[0] || v[0] || null; } catch (e) {} }
  find(); if (window.speechSynthesis && speechSynthesis.addEventListener) speechSynthesis.addEventListener('voiceschanged', find);
  setTimeout(find, 1500);
  function en(text, team) {
    if (S.mute) return;
    if (!voice) find();
    if (voice) {
      try {
        if (speechSynthesis.pending) speechSynthesis.cancel();
        var u = new SpeechSynthesisUtterance(text); u.voice = voice; u.lang = voice.lang; u.rate = .85; speechSynthesis.speak(u);
      } catch (e) {}
      return;
    }
    var ps = phones().filter(function (p) { return !team || p.team === team; });
    if (ps[0]) net.send(ps[0].slot, { t: 'say', text: text });
  }
  return { en: en, has: function () { return !!voice || phones().length > 0; } };
})();

// ================================================================ Pháo giấy và pháo hoa
var FX = (function () {
  var cv = $('#fx'), g = cv.getContext('2d'), ps = [], run = false, stopAt = 0, W = 960, H = 540, last = 0;
  var pal = ['#ffd23f', '#ff4f9a', '#21d4fd', '#3ddc84', '#ff7b3a', '#b388ff', '#ffffff'];
  function go() { if (!run) { run = true; last = performance.now(); requestAnimationFrame(loop); } }
  function loop(t) {
    var dt = Math.min(.05, (t - last) / 1000); last = t; g.clearRect(0, 0, W, H);
    for (var i = ps.length - 1; i >= 0; i--) {
      var p = ps[i]; p.l -= dt; if (p.l <= 0 || p.y > H + 20) { ps.splice(i, 1); continue; }
      p.vy += p.g * dt; p.vx *= 1 - p.d * dt; p.vy *= 1 - p.d * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      g.fillStyle = p.c;
      if (p.s) { g.globalAlpha = Math.min(1, p.l * 1.6); g.fillRect(p.x - p.r / 2, p.y - p.r / 2, p.r, p.r); g.fillRect(p.x - p.vx * .03 - 1, p.y - p.vy * .03 - 1, p.r * .7, p.r * .7); }
      else { g.globalAlpha = Math.min(1, p.l * 2); p.a += p.w * dt; var h = p.r * Math.cos(p.a * 1.7); g.setTransform(Math.cos(p.a), Math.sin(p.a), -Math.sin(p.a), Math.cos(p.a), p.x, p.y); g.fillRect(-p.r / 2, -h / 2, p.r, h); g.setTransform(1, 0, 0, 1, 0, 0); }
    }
    g.globalAlpha = 1;
    if (ps.length) requestAnimationFrame(loop); else { run = false; g.clearRect(0, 0, W, H); }
  }
  function add(p) { if (ps.length < 520) ps.push(p); }
  function confetti(n) {
    for (var i = 0; i < (n || 140); i++) {
      var left = i % 2, a = (left ? -60 : -120) + (Math.random() - .5) * 50, v = 380 + Math.random() * 420; a *= Math.PI / 180;
      add({ x: left ? -5 : W + 5, y: H * .75, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 420, d: .9, l: 3 + Math.random() * 1.5, r: 7 + Math.random() * 8, c: pick(pal), a: Math.random() * 6, w: (Math.random() - .5) * 12 });
    } go();
  }
  function burst(x, y, n) {
    var c = pick(pal), c2 = pick(pal);
    for (var i = 0; i < (n || 60); i++) { var a = Math.random() * 6.283, v = 60 + Math.random() * 230; add({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 90, d: 1.5, l: .9 + Math.random() * .7, r: 3 + Math.random() * 3, c: i % 3 ? c : c2, s: 1 }); } go();
  }
  function fireworks(sec) {
    var born = performance.now(), end = born + sec * 1000;
    (function shoot() {
      if (performance.now() > end || stopAt > born) return;
      A.launch(); var x = 80 + R(W - 160), y = 50 + R(230); setTimeout(function () { if (stopAt > born) return; burst(x, y, 80); A.burst(); }, 380);
      setTimeout(shoot, 330 + R(380));
    })();
  }
  return { clear: function () { ps = []; stopAt = performance.now(); }, confetti: confetti, burst: burst, fireworks: fireworks };
})();

// ================================================================ Hình vẽ SVG
var ART = {};
ART.cupcake = function (c, num, candle) {
  var sp = '', i, xs = [38, 60, 84, 50, 98, 72], ys = [62, 46, 58, 74, 72, 34], cs = ['#fff', '#ffe14d', '#5fe3ff', '#ff5d8f', '#8dff9a', '#fff'];
  for (i = 0; i < 6; i++) sp += '<rect x="' + xs[i] + '" y="' + ys[i] + '" width="9" height="4" rx="2" fill="' + cs[i] + '" transform="rotate(' + (i * 47) + ' ' + xs[i] + ' ' + ys[i] + ')"/>';
  return '<svg viewBox="0 0 140 150"><ellipse cx="70" cy="142" rx="44" ry="6" fill="#0003"/>' +
    '<path d="M30 84h80l-11 54q-1 5-6 5H47q-5 0-6-5z" fill="#fff3d6"/><path d="M42 84l7 59h8l-5-59zM64 84l2 59h8l2-59zM88 84l-5 59h8l7-59z" fill="#f2c879"/><path d="M30 84h80l-2 10H32z" fill="#0002"/>' +
    '<path d="M22 84q-6-20 16-23-6-19 15-21 2-19 18-22 17 3 18 22 20 2 14 21 22 3 16 23-4 10-49 10T22 84z" fill="' + c + '"/>' +
    '<path d="M33 78q38 12 76 0M45 59q26 9 51 0M57 39q14 6 28 0" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="5" stroke-linecap="round"/><path d="M42 56q3-10 12-11" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>' + sp +
    (candle ? '<g><rect x="64" y="-4" width="13" height="30" rx="3" fill="#fff"/><path d="M64 4l13-6v7l-13 6zM64 17l13-6v7l-13 6z" fill="#ff4f9a"/><g class="flame"><path d="M70.500-34q14 16 9 25-3 7-9 7t-9-7q-5-9 9-25z" fill="#ff9f1c"/><path d="M70.500-22q7 9 4 14-1 4-4 4t-4-4q-3-5 4-14z" fill="#fff3a0"/></g></g>' : '<circle cx="71" cy="20" r="11" fill="#ff2e4d"/><path d="M71 12q2-14 14-15" fill="none" stroke="#3c8a3f" stroke-width="3"/><circle cx="67" cy="16" r="3" fill="#fff" opacity=".8"/>') +
    '<circle cx="70" cy="114" r="20" fill="#fff" stroke="' + c + '" stroke-width="5"/><text x="70" y="123" text-anchor="middle" font-size="25" fill="#43207a">' + num + '</text></svg>';
};
ART.crown = '<path d="M0 22L-3 2l12 9L16-4l7 15L35 2l-3 20z" fill="#ffd23f" stroke="#d98a00" stroke-width="2"/><circle cx="16" cy="14" r="3.500" fill="#ff4f9a"/><circle cx="6" cy="15" r="2.300" fill="#21d4fd"/><circle cx="26" cy="15" r="2.300" fill="#21d4fd"/><circle cx="16" cy="-5" r="3" fill="#fff"/>';
ART.duck = function (c, crown) {
  return '<svg viewBox="-4 -26 128 118"><g class="flm"><path d="M-2 52L-40 60-14 62-46 74-8 72z" fill="#ff7b00"/><path d="M0 56l-24 6 18 4z" fill="#ffe14d"/></g>' +
    '<path d="M8 46q-10-16 4-20 6 14 22 14 26 2 34-8Q60 4 82 0q24-2 27 20 2 12-7 21 14 34-20 43-34 6-56-2Q8 74 8 46z" fill="' + c + '"/><path d="M30 50q22-10 40 4-8 22-26 20-14-2-14-24z" fill="#fff" opacity=".45"/><path d="M12 70q30 18 78 6-8 8-24 9-40 2-54-15z" fill="#0002"/>' +
    '<path d="M104 18q18 2 18 9t-20 7q-7-7 2-16z" fill="#ff8a1f"/><path d="M103 27q10 2 17 0" stroke="#c85a00" stroke-width="2" fill="none"/><circle cx="93" cy="15" r="7" fill="#fff"/><circle cx="95" cy="15" r="4" fill="#22163f"/><circle cx="96.500" cy="13.500" r="1.400" fill="#fff"/><circle cx="84" cy="27" r="5" fill="#ff5d8f" opacity=".5"/>' +
    (crown ? '<g transform="translate(66 -20) rotate(-6 16 10)">' + ART.crown + '</g>' : '') + '</svg>';
};
// Bạn kéo co nhìn sang phải, ngả người về trái
ART.kid = function (shirt, hair, girl) {
  return '<g><path d="M8 118L-18 176h24L30 128zM26 118l6 58h24L46 112z" fill="#3a3f78"/><path d="M-24 170h30v14h-34zM30 170h30v14H28z" fill="#fff"/><path d="M-6 66q22-14 44 0l8 56q-30 12-54 0z" fill="' + shirt + '"/><path d="M0 96h44" stroke="#fff" stroke-width="7" opacity=".7"/>' +
    '<path d="M28 74l44 14M20 80l66 12" stroke="#ffd0a8" stroke-width="13" stroke-linecap="round"/><circle cx="14" cy="32" r="33" fill="#ffd0a8"/>' +
    (girl ? '<circle cx="-24" cy="24" r="13" fill="' + hair + '"/><circle cx="-26" cy="38" r="9" fill="' + hair + '"/>' : '') + '<path d="M-20 34Q-24-6 14-6 44-6 46 22 26 24 14 10 4 28-12 28z" fill="' + hair + '"/>' +
    '<circle cx="22" cy="32" r="4" fill="#22163f"/><circle cx="38" cy="32" r="4" fill="#22163f"/><path d="M22 46q9 9 17 0z" fill="#fff" stroke="#a33" stroke-width="2.500"/><circle cx="12" cy="42" r="6" fill="#ff5d8f" opacity=".45"/></g>';
};
ART.bomb = '<svg viewBox="0 0 300 320"><path d="M196 66q22-46 62-34" fill="none" stroke="#b98a52" stroke-width="13" stroke-linecap="round"/><g class="spark"><path d="M262 4l7 18 19-7-9 18 17 10-20 5 4 20-17-12-13 15-2-20-20-2 16-12-11-17 20 4z" fill="#ffd23f"/><circle cx="260" cy="34" r="10" fill="#fff"/></g><rect x="150" y="52" width="60" height="42" rx="10" transform="rotate(24 180 73)" fill="#4a4570"/><circle cx="140" cy="190" r="118" fill="#2c2850"/><path d="M40 232a118 118 0 00216-10 124 124 0 01-216 10z" fill="#0005"/><ellipse cx="92" cy="132" rx="30" ry="18" transform="rotate(-40 92 132)" fill="#fff" opacity=".35"/><circle cx="102" cy="186" r="19" fill="#fff"/><circle cx="178" cy="186" r="19" fill="#fff"/><circle cx="107" cy="189" r="9" fill="#22163f"/><circle cx="173" cy="189" r="9" fill="#22163f"/><path d="M78 156l40 12M202 156l-40 12" stroke="#ff4b4b" stroke-width="9" stroke-linecap="round"/><path d="M104 236q36-26 72 0" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/></svg>';
// Hình các ô theo dịp, cùng khung 140x150 với cupcake
ART.plate = function (c, num, y) { return '<circle cx="70" cy="' + y + '" r="20" fill="#fff" stroke="' + c + '" stroke-width="5"/><text x="70" y="' + (y + 9) + '" text-anchor="middle" font-size="25" fill="#43207a">' + num + '</text>'; };
ART.items = {
  cupcake: function (c, n, candle) { return ART.cupcake(c, n, candle); },
  lixi: function (c, n) {
    var p = '', i; for (i = 0; i < 5; i++) p += '<ellipse cx="70" cy="33" rx="7" ry="11" fill="#ffd23f" transform="rotate(' + i * 72 + ' 70 45)"/>';
    return '<svg viewBox="0 0 140 150"><ellipse cx="70" cy="144" rx="42" ry="5" fill="#0003"/><g transform="rotate(' + (n % 2 ? -4 : 4) + ' 70 75)"><rect x="24" y="8" width="92" height="132" rx="12" fill="#e3202f"/><rect x="30" y="14" width="80" height="120" rx="8" fill="none" stroke="#ffd23f" stroke-width="3"/><path d="M24 20q0-12 12-12h68q12 0 12 12v14q-46 34-92 0z" fill="#ff4350"/><path d="M24 34q46 34 92 0" fill="none" stroke="#b30f1e" stroke-width="3"/>' + p + '<circle cx="70" cy="45" r="6" fill="#ff7b3a"/><path d="M34 122q8-10 16 0M90 122q8-10 16 0" fill="none" stroke="#ffd23f" stroke-width="3" stroke-linecap="round"/>' + ART.plate('#ffb627', n, 98) + '</g></svg>';
  },
  lantern: function (c, n) {
    var a = [], b = [], i, t; for (i = 0; i < 10; i++) { t = -Math.PI / 2 + i * Math.PI / 5; a.push((70 + Math.cos(t) * (i % 2 ? 27 : 60)).toFixed(1) + ' ' + (72 + Math.sin(t) * (i % 2 ? 27 : 60)).toFixed(1)); if (!(i % 2)) b.push('M70 72L' + a[i]); }
    return '<svg viewBox="0 0 140 150"><path d="M70 0v14" stroke="#ffd23f" stroke-width="4"/><circle cx="70" cy="72" r="58" fill="' + c + '" opacity=".28" stroke="#ffd23f" stroke-width="5"/><path d="M' + a.join('L') + 'z" fill="' + c + '" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><path d="' + b.join('') + '" stroke="#fff" stroke-width="2.500" opacity=".7"/><path d="M70 130v18M61 131l-5 15M79 131l5 15" stroke="#ff4b4b" stroke-width="4" stroke-linecap="round"/>' + ART.plate('#ffb627', n, 72) + '</svg>';
  },
  gift: function (c, n) { return '<svg viewBox="0 0 140 150"><ellipse cx="70" cy="144" rx="48" ry="5" fill="#0003"/><rect x="24" y="58" width="92" height="84" rx="8" fill="' + c + '"/><path d="M24 58h92v12H24z" fill="#0002"/><rect x="16" y="40" width="108" height="26" rx="8" fill="' + c + '"/><path d="M16 48q0-8 8-8h92q8 0 8 8z" fill="#fff" opacity=".35"/><path d="M60 40h20v102H60z" fill="#ffe14d"/><path d="M70 40Q34 44 34 24T54 10q14 4 16 30zM70 40q36 4 36-16T86 10Q72 14 70 40z" fill="#ffe14d" stroke="#e0a100" stroke-width="3"/><circle cx="70" cy="37" r="8" fill="#ffb627"/>' + ART.plate(c, n, 106) + '</svg>'; },
  flower: function (c, n) { var p = '', i; for (i = 0; i < 8; i++) p += '<ellipse cx="70" cy="27" rx="17" ry="25" fill="' + c + '" stroke="#fff" stroke-opacity=".6" stroke-width="2" transform="rotate(' + i * 45 + ' 70 60)"/>'; return '<svg viewBox="0 0 140 150"><path d="M70 80q6 34 0 66" stroke="#2f9e4f" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M71 128q8-26 36-24-6 26-36 24zM70 138q-8-24-34-20 6 24 34 20z" fill="#4cc76b"/>' + p + '<circle cx="70" cy="60" r="25" fill="#ffd23f"/>' + ART.plate('#ffb627', n, 60) + '</svg>'; }
};
ART.icons = {
  cup: function () { return ART.cupcake('#ff7fb2', '28', true).replace('0 0 140 150', '-6 -36 152 186'); },
  wheel: function () { var s = '', i, a, b, r = Math.PI / 4; for (i = 0; i < 8; i++) { a = i * r; b = a + r; s += '<path d="M75 75L' + (75 + 62 * Math.cos(a)) + ' ' + (75 + 62 * Math.sin(a)) + 'A62 62 0 0 1 ' + (75 + 62 * Math.cos(b)) + ' ' + (75 + 62 * Math.sin(b)) + 'z" fill="' + COLORS[i] + '"/>'; } return '<svg viewBox="0 0 150 150"><circle cx="75" cy="75" r="72" fill="#fff"/>' + s + '<circle cx="75" cy="75" r="17" fill="#fff"/><path d="M75 65l3 7h8l-6 5 2 8-7-5-7 5 2-8-6-5h8z" fill="#ffb627"/><path d="M60 0h30L75 26z" fill="#ff2e4d" stroke="#fff" stroke-width="3"/></svg>'; },
  duck: function () { return ART.duck('#ffd23f', true); },
  tug: function () { return '<svg viewBox="0 0 330 190"><path d="M0 98q165 12 330 0" stroke="#d9a259" stroke-width="10" fill="none"/><g transform="translate(40 4)">' + ART.kid('#2f7bff', '#3a2417') + '</g><g transform="translate(290 4) scale(-1 1)">' + ART.kid('#ff4b4b', '#7a3b12', true) + '</g><path d="M165 96v44l-26-12z" fill="#ffd23f"/></svg>'; },
  cards: function () { return '<svg viewBox="0 0 170 150"><g stroke="#fff" stroke-width="5"><rect x="26" y="22" width="70" height="104" rx="12" fill="#21b8f0" transform="rotate(-16 60 74)"/><rect x="50" y="16" width="70" height="104" rx="12" fill="#a66bff"/><rect x="76" y="22" width="70" height="104" rx="12" fill="#ff4f9a" transform="rotate(16 110 74)"/></g><text x="112" y="96" font-size="50" text-anchor="middle" fill="#fff" transform="rotate(16 110 74)">?</text></svg>'; },
  bomb: function () { return ART.bomb; },
  king: function () { return '<svg viewBox="0 0 170 150"><g transform="translate(43 14) scale(2.600)">' + ART.crown + '</g><g font-size="34" text-anchor="middle" fill="#43207a"><rect x="8" y="88" width="46" height="50" rx="10" fill="#fff"/><text x="31" y="125">Ă</text><rect x="62" y="88" width="46" height="50" rx="10" fill="#ffe14d"/><text x="85" y="125">Ơ</text><rect x="116" y="88" width="46" height="50" rx="10" fill="#fff"/><text x="139" y="125">Đ</text></g></svg>'; }
};

// ================================================================ Khung màn hình, hộp thoại, điều khiển
var stage = $('#stage');
function fit() { var s = Math.min(innerWidth / 1920, innerHeight / 1080); stage.style.transform = 'translate(' + (innerWidth - 1920 * s) / 2 + 'px,' + (innerHeight - 1080 * s) / 2 + 'px) scale(' + s + ')'; }
addEventListener('resize', fit); fit();
// Trình duyệt hay tự cuộn khi đưa tiêu điểm tới nút ở mép, kéo trôi thanh tiêu đề: giữ nguyên chỗ
stage.addEventListener('scroll', function () { stage.scrollTop = stage.scrollLeft = 0; }); addEventListener('scroll', function () { scrollTo(0, 0); });
var toastT;
function toast(s, ms) { var t = $('#toast'); t.textContent = s; t.className = 'on'; clearTimeout(toastT); toastT = setTimeout(function () { t.className = ''; }, ms || 2800); }

// modal({cls, html, buttons: [[chữ, màu, hàm trả true nếu giữ hộp]], x: có nút đóng, onclose})
function modal(o) {
  var m = el('<div class="modal"><div class="box ' + (o.cls || '') + '">' + (o.x ? '<button class="btn round pink x">✕</button>' : '') + o.html + '<div class="btns"></div></div></div>');
  function close() { if (!m.parentNode) return; m.remove(); if (o.onclose) o.onclose(); }
  (o.buttons || []).forEach(function (b) { var e = el('<button class="btn ' + b[1] + '">' + b[0] + '</button>'); e.onclick = function () { if (!(b[2] && b[2]() === true)) close(); }; $('.btns', m).appendChild(e); });
  if (o.x) $('.x', m).onclick = close;
  m.close = close; $('#modals').appendChild(m); return m;
}
function closeModals() { $$('#modals .modal').forEach(function (m) { if (m.close) m.close(); }); }

document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.btn,.pickable')) A.click(); }, true);
// Phím mũi tên và nút OK của điều khiển
function focusables() {
  var ms = $$('#modals .modal'), root = ms.length ? ms[ms.length - 1] : S.game ? $('#play') : $('#lobby');
  return $$('button,input,textarea,.pickable', root).filter(function (e) { return !e.disabled && e.offsetParent; });
}
addEventListener('keydown', function (e) {
  var k = e.keyCode, typing = /INPUT|TEXTAREA/.test(document.activeElement.tagName);
  if (k === 461 || k === 27) { e.preventDefault(); if (S.game && S.game.hush) setTimeout(function () { if (!S.game || !S.game.hush || !S.game.hush()) back(); }, 60); else back(); return; }
  if (S.game && S.game.key && !typing && !$('#modals .modal') && S.game.key(e)) { e.preventDefault(); return; }
  if (typing && (k === 37 || k === 39 || document.activeElement.tagName === 'TEXTAREA')) return;
  if (k === 13 && document.activeElement.classList.contains('pickable') && document.activeElement.tagName !== 'BUTTON') { document.activeElement.click(); return; }
  if (k < 37 || k > 40) return;
  var list = focusables(); if (!list.length) return; e.preventDefault();
  var cur = document.activeElement; if (list.indexOf(cur) < 0) { list[0].focus(); return; }
  var a = cur.getBoundingClientRect(), best = null, bs = 1e9, dx = k === 37 ? -1 : k === 39 ? 1 : 0, dy = k === 38 ? -1 : k === 40 ? 1 : 0;
  list.forEach(function (n) {
    if (n === cur) return; var b = n.getBoundingClientRect(), x = b.left + b.width / 2 - a.left - a.width / 2, y = b.top + b.height / 2 - a.top - a.height / 2;
    var along = x * dx + y * dy, off = Math.abs(x * dy) + Math.abs(y * dx); if (along < 4) return; var sc = along + off * 2.500; if (sc < bs) { bs = sc; best = n; }
  });
  if (best) best.focus();
});
function back() {
  var ms = $$('#modals .modal'); if (ms.length) { ms[ms.length - 1].close(); return; }
  if (S.game) { goLobby(); return; }
  if (/[?&]app=1/.test(location.search)) modal({ html: '<h3>Thoát Đấu trường tiệc vui?</h3>', buttons: [['Chơi tiếp', 'yellow'], ['Thoát', 'pink', function () { window.close(); }]] });
}
// Nút Back của trình duyệt tivi: quay về sảnh thay vì rời trang
history.replaceState({ d: 0 }, ''); history.pushState({ d: 1 }, '');
addEventListener('popstate', function () { if (S.game || $('#modals .modal')) { back(); history.pushState({ d: 1 }, ''); } });

// ================================================================ Người chơi
var cache = {};
function makePlayer(id, o) { var p = cache[id] || (cache[id] = { id: id }); for (var k in o) p[k] = o[k]; return p; }
var players = [], away = [];
function isStar(num, name) { return S.cup.occ === 'birthday' && (num ? num === S.cup.star.num : !!S.cup.star.name && S.cup.star.name === name); }
// Bạn vắng mặt chỉ nhớ trong ngày
var today = new Date().toDateString(), absent = (function () { var a = store.get('absent', {}); return a.day === today ? a.ids : []; })();
function flipAbsent(id) { var i = absent.indexOf(id); if (i < 0) absent.push(id); else absent.splice(i, 1); store.set('absent', { day: today, ids: absent }); rebuild(); sendInfo(); return i < 0; }
function rebuild() {
  var list = [], linked = {}; away = [];
  net.players.forEach(function (q) { var h = q.hello || {}; if (h.ok && h.sid && S.classOn && !linked[h.sid]) linked[h.sid] = q; });
  if (S.classOn) S.roster.forEach(function (r) {
    var q = linked[r.id], h = q ? q.hello : null;
    (absent.indexOf(r.id) >= 0 && !q ? away : list).push(makePlayer('c' + r.id, { num: r.id, name: r.name, label: pad(r.id) + '. ' + r.name, avatar: h && avatar(h.avatar) || D.AVATARS[(r.id - 1) % D.AVATARS.length], team: h && h.team || (r.id % 2 ? 'blue' : 'red'), slot: q ? q.slot : -1, online: q ? q.online : false, star: isStar(r.id) }));
  });
  net.players.forEach(function (q) {
    var h = q.hello || {}; if (!h.ok || linked[h.sid] === q) return;
    var nm = String(h.name || 'Khách').replace(/\s+/g, ' ').trim().slice(0, 14) || 'Khách';
    list.push(makePlayer('g' + q.id, { num: 0, name: nm, label: nm, avatar: avatar(h.avatar) || '🐯', team: h.team === 'red' ? 'red' : 'blue', slot: q.slot, online: q.online, star: isStar(0, nm) }));
  });
  S.manual.forEach(function (m) { list.push(makePlayer(m.id, { num: 0, name: m.name, label: m.name, avatar: m.avatar, team: m.team, slot: -1, online: false, star: isStar(0, m.name) })); });
  players = list; drawPlayers();
}
function avatar(a) { return D.AVATARS.indexOf(a) >= 0 ? a : ''; }
// Chưa có ai thì cho 8 bạn thú vào chơi thử
function crew() {
  if (players.length > 1) return players.slice();
  return players.concat(D.EXTRA.map(function (n, i) { return makePlayer('x' + i, { num: 0, name: n, label: n, avatar: ['🐰', '🐯', '🐻', '🦊', '🐸', '🐵', '🐱', '🐶'][i], team: i % 2 ? 'red' : 'blue', slot: -1, online: false, star: false }); }));
}
function phones() { return players.filter(function (p) { return p.slot >= 0 && p.online; }); }
function bySlot(s) { for (var i = 0; i < players.length; i++) if (players[i].slot === s) return players[i]; return null; }
function face(p, cls) { return '<span class="face ' + p.team + ' ' + (cls || '') + '">' + p.avatar + (p.star ? '<svg class="crown" viewBox="-6 -10 44 34">' + ART.crown + '</svg>' : '') + '</span>'; }

// Đọc danh sách: mỗi dòng một họ tên, hoặc dán nguyên đoạn mã có fullName
function parseRoster(text) {
  var out = [], m, re = /fullName\s*"?\s*:\s*["“]([^"”]+)["”]/g; text = String(text).slice(0, 8000).normalize('NFC');
  while ((m = re.exec(text))) out.push(m[1]);
  if (!out.length) out = text.split(/\r?\n/).map(function (l) { return l.replace(/^\s*\d+\s*[.)\-:,;\t ]\s*/, '').trim(); }).filter(Boolean);
  return out.slice(0, 40).map(function (f, i) { f = f.replace(/\s+/g, ' ').slice(0, 40); return { id: i + 1, name: f.split(' ').slice(-2).join(' ').slice(0, 16) }; });
}
function setRoster(text) {
  var r = parseRoster(text); if (r.length < 2) return 0;
  S.roster = r; S.classOn = true; if (!store.set('roster', r)) toast('Máy này không cho lưu, lần sau cần nạp lại danh sách', 5000);
  rebuild(); sendInfo(); return r.length;
}

// ================================================================ Nối điện thoại
var net = window.KetNoi.host({ app: 'tiec-vui', max: D.MAX_PHONES, controller: 'controller.html' });
var inbox = null;   // {kind, take}: hộp thoại đang chờ điện thoại gửi danh sách hoặc quà
function sendInfo(slot) {
  var d = { t: 'info', mode: S.mode, avatars: D.AVATARS, inbox: inbox ? inbox.kind : '', roster: S.classOn ? S.roster.map(function (r) { return [r.id, r.name]; }) : [], taken: players.filter(function (p) { return p.num && p.slot >= 0 && p.online; }).map(function (p) { return [p.num, p.slot]; }) };
  if (slot === undefined) net.all(d); else net.send(slot, d);
}
function sendView(slot) {
  if (slot === undefined) { net.players.forEach(function (q) { sendView(q.slot); }); return; }
  var p = bySlot(slot), v = p && S.view ? S.view(p) : null; net.send(slot, { t: 'view', me: p ? { name: p.name, avatar: p.avatar, team: p.team, star: p.star } : null, v: v || { k: 'wait' } });
}
function setView(f) { S.view = f; sendView(); }
function buzz(p, k, extra) { if (p && p.slot >= 0) net.send(p.slot, { t: 'fx', k: k, m: extra || '' }); }
// Chạy từ file trong app tivi thì điện thoại vẫn mở tay cầm trên trang web
net.on('ready', function () { if (location.protocol === 'file:') net.url = D.SITE + 'controller.html?room=' + net.room; drawQR(); }); net.on('status', drawNet);
net.on('join', function (q) { sendInfo(q.slot); changed(q); });
net.on('back', function (q) { sendInfo(q.slot); changed(q); });
net.on('leave', function () { rebuild(); sendInfo(); });
net.on('gone', function () { rebuild(); sendInfo(); });
net.on('hello', function (q) {
  if (q.hello.ok) { var p; changed(q); p = bySlot(q.slot); if (p && !q._hi) { q._hi = true; A.pop(); toast(p.avatar + ' ' + p.name + ' đã vào tiệc!'); } }
});
function changed(q) { rebuild(); sendInfo(); sendView(q.slot); if (S.game && S.game.joined) S.game.joined(); }
net.on('msg', function (q, d) {
  if (!d || typeof d !== 'object') return;
  if (d.t === 'list') {
    if (!inbox || inbox.kind !== d.kind || typeof d.text !== 'string') { net.send(q.slot, { t: 'got', ok: false, m: 'Hãy mở khung nhập trên tivi trước rồi gửi lại nhé.' }); return; }
    net.send(q.slot, { t: 'got', ok: true, m: inbox.take(d.text.slice(0, 8000)) }); return;
  }
  var p = bySlot(q.slot); if (!p) return;
  if (d.t === 'emo') { emo(p, d.e); return; }
  if (S.game && S.game.msg) S.game.msg(p, d);
});
function emo(p, e) {
  if (['❤️', '😂', '👏', '🎉', '😱', '🔥'].indexOf(e) < 0 || $$('#emos div').length > 14) return;
  var n = el('<div style="left:' + (100 + R(1700)) + 'px"><b>' + e + '</b><i>' + esc(p.name) + '</i></div>'); $('#emos').appendChild(n); setTimeout(function () { n.remove(); }, 2800);
}

// ================================================================ Bộ câu hỏi: có sẵn (data.js) + file cau-hoi-moi.txt trên trang + bảng Google Sheets + câu tự thêm trong máy
var Bank = (function () {
  var site = [], sheet = [], own = [], state = { sheet: '' };
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/\s+/g, ' ').trim(); }
  function section(name) {
    var n = norm(name), big = /nguoi lon|ban be/.test(n);
    if (/duoi hinh/.test(n)) return big ? 'rebus-friends' : 'rebus-family'; if (/xau chuoi/.test(n)) return big ? 'scramble-friends' : 'scramble-family';
    if (/tieng anh|english/.test(n)) return 'en'; if (big) return 'friends'; if (/tieng viet/.test(n)) return 'viet'; return 'kids';
  }
  // "15/01-28/02": năm nào cũng lặp lại, qua được giao thừa
  function inSeason(h) { var m = /(\d{1,2})\/(\d{1,2})\s*-\s*(\d{1,2})\/(\d{1,2})/.exec(h); if (!m) return null; var d = new Date(), t = (d.getMonth() + 1) * 100 + d.getDate(), a = m[2] * 100 + +m[1], b = m[4] * 100 + +m[3]; return a <= b ? t >= a && t <= b : t >= a || t <= b; }
  function valid(sec, r) {
    if (!r[0] || !r[1]) return false; if (/^scramble/.test(sec)) return norm(r[0]).replace(/ /g, '').length <= 28; if (/^rebus/.test(sec)) return norm(r[1]).replace(/ /g, '').length <= 28; if (sec === 'en') return true;
    var s = {}; return r.length >= 3 && r.slice(1).every(function (x) { return s[x] ? false : (s[x] = 1); });
  }
  function clean(r) { r = r.map(function (x) { return String(x).normalize('NFC').replace(/\s+/g, ' ').trim().slice(0, 160); }); while (r.length && !r[r.length - 1]) r.pop(); return r.slice(0, 5); }
  // Trả về {list: [{sec, r, hot}], bad: các dòng không đọc được}
  function parse(text, def) {
    var sec = def || 'kids', season = null, out = [], bad = [];
    String(text).slice(0, 200000).split(/\r?\n/).forEach(function (l) {
      l = l.trim(); if (!l || l[0] === '#') return; var h = /^\[(.+)\]$/.exec(l); if (h) { sec = section(h[1]); season = inSeason(h[1]); return; }
      var r = clean(l.split(/[|\t]/)); if (!valid(sec, r)) { bad.push(l); return; } if (season === false) return; out.push({ sec: sec, r: r, hot: season === true });
    });
    return { list: out, bad: bad };
  }
  function csv(t) {
    var rows = [[]], c = '', q = false, i, ch; t = String(t).replace(/^\uFEFF/, '');
    for (i = 0; i < t.length; i++) { ch = t[i]; if (q) { if (ch === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; } else if (ch === '"') q = true; else if (ch === ',') { rows[rows.length - 1].push(c); c = ''; } else if (ch === '\n') { rows[rows.length - 1].push(c); c = ''; rows.push([]); } else if (ch !== '\r') c += ch; }
    rows[rows.length - 1].push(c); return rows;
  }
  // Đọc theo tên cột nên đổi thứ tự cột cũng được
  function fromSheet(t) { return fromRows(csv(t)); }
  function fromRows(rows) {
    var at = {}, wrong = [], start = -1, i;
    for (i = 0; i < Math.min(5, rows.length) && start < 0; i++) if (rows[i].some(function (x) { return norm(x) === 'cau hoi'; })) start = i;
    if (start < 0) return null;
    rows[start].forEach(function (x, k) { var n = norm(x); if (n === 'cau hoi') at.q = k; else if (/dung/.test(n) && at.ok === undefined) at.ok = k; else if (/sai/.test(n)) wrong.push(k); else if (/^game|^tro choi/.test(n)) at.game = k; else if (/^mon|^loai|^chu de/.test(n)) at.sec = k; });
    if (at.ok === undefined) return null; var out = [];
    rows.slice(start + 1).forEach(function (r) {
      var g = at.game === undefined ? '' : norm(r[at.game]); if (g && !/tat ca|dau truong/.test(g)) return;
      var sec = section(at.sec === undefined ? '' : r[at.sec]), x = clean([r[at.q] || '', r[at.ok] || ''].concat(wrong.map(function (k) { return r[k] || ''; }).filter(function (s) { return s.trim(); })));
      if (valid(sec, x)) out.push({ sec: sec, r: x, hot: true });
    }); return out;
  }
  // Nhận link bảng tính dán nguyên từ trình duyệt
  function urls(link) {
    var m, gid = /[#&?]gid=(\d+)/.exec(link || ''), g = gid ? '&gid=' + gid[1] : '', B = 'https://docs.google.com/spreadsheets/d/';
    if ((m = /docs\.google\.com\/spreadsheets\/d\/e\/([\w-]{20,})/.exec(link || ''))) return [B + 'e/' + m[1] + '/pub?output=csv' + g];
    if ((m = /docs\.google\.com\/spreadsheets\/d\/([\w-]{20,})/.exec(link || ''))) return [B + m[1] + '/gviz/tq?tqx=out:csv&headers=1&sheet=CauHoi', B + m[1] + '/export?format=csv' + g];
    return null;
  }
  function link() { return store.get('sheet', '') || D.SHEET || ''; }
  function get(u) { return fetch(u + (u.indexOf('?') < 0 ? '?' : '&') + 't=' + Date.now(), { credentials: 'omit' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }); }
  // App trên tivi mở file ở trong máy (file://) nên Google không cho fetch: lấy bằng thẻ script (JSONP), đổi về dạng CSV
  function jsonp(id) {
    return new Promise(function (ok, no) {
      var n = 'sheetCb' + Date.now(), s = document.createElement('script'), t = setTimeout(end, 12000);
      function end() { clearTimeout(t); s.remove(); no(new Error('jsonp')); }
      window[n] = function (d) {
        clearTimeout(t); s.remove(); if (!d || !d.table) { no(new Error('bang')); return; }
        var q = function (x) { return '"' + String(x === null || x === undefined ? '' : x).replace(/"/g, '""') + '"'; };
        ok([d.table.cols.map(function (c) { return q(c.label); }).join(',')].concat(d.table.rows.map(function (r) { return r.c.map(function (c) { return q(c ? (c.f !== undefined && c.f !== null ? c.f : c.v) : ''); }).join(','); })).join('\n'));
      };
      s.onerror = end; s.src = 'https://docs.google.com/spreadsheets/d/' + id + '/gviz/tq?tqx=out:json;responseHandler:' + n + '&headers=1&sheet=CauHoi&t=' + Date.now(); document.head.appendChild(s);
    });
  }
  function read(u) { var m = /\/d\/([\w-]{20,})\/gviz/.exec(u); return m && location.protocol === 'file:' ? jsonp(m[1]) : get(u); }
  function loadSheet() {
    var us = urls(link()); if (!us) { sheet = []; state.sheet = ''; return Promise.resolve(false); }
    var old = store.get('sheet-old', ''); state.sheet = 'wait';
    return us.reduce(function (p, u) { return p.catch(function () { return read(u).then(function (t) { var l = fromSheet(t); if (!l) throw new Error('cot'); store.set('sheet-old', t.slice(0, 400000)); sheet = l; state.sheet = 'ok'; return true; }); }); }, Promise.reject()).catch(function () { sheet = old && fromSheet(old) || []; state.sheet = 'fail'; return false; });
  }
  function loadSite() { return get((location.protocol === 'file:' ? D.SITE : '') + 'cau-hoi-moi.txt').then(function (t) { store.set('site-old', t); return t; }, function () { return store.get('site-old', ''); }).then(function (t) { site = parse(t).list; }); }
  function setOwn(t) { var p = parse(t, S.mode === 'friends' ? 'friends' : 'kids'); own = p.list; own.forEach(function (x) { x.hot = true; }); store.set('own', t); return p; }
  own = parse(store.get('own', '')).list; own.forEach(function (x) { x.hot = true; });
  function mine() { return own.concat(sheet); }
  function only() { return store.get('only', false) && mine().some(function (x) { return ['kids', 'viet', 'friends', 'en'].indexOf(x.sec) >= 0; }); }
  function of(sec, base) {
    var m = mine().filter(function (x) { return x.sec === sec; }); if (only() && m.length) return m;
    var s = {}, all = m.concat(site.filter(function (x) { return x.sec === sec; }), (base || []).map(function (r) { return { sec: sec, r: r }; }));
    return all.filter(function (x) { var k = x.r[0] + '|' + x.r[1]; return s[k] ? false : (s[k] = 1); });
  }
  // Câu chưa gặp ra trước, trong đó câu tự thêm và câu theo mùa ra sớm hơn; nhớ cả sau khi tắt tivi
  function smart(sec, base) {
    var left = [], seen = store.get('seen', []);
    function key(x) { var h = 7, t = x.r[0] + x.r[1], i; for (i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0; return h; }
    return function () {
      if (!left.length) { var s = {}; seen.forEach(function (k) { s[k] = 1; }); left = of(sec, base).map(function (x) { return { x: x, w: Math.random() * (s[key(x)] ? 1 : x.hot ? 6 : 3) + (s[key(x)] ? 0 : 1) }; }).sort(function (a, b) { return a.w - b.w; }); }
      var x = left.pop().x; seen = store.get('seen', []).filter(function (k) { return k !== key(x); }); seen.push(key(x)); store.set('seen', seen.slice(-700)); return x.r;
    };
  }
  loadSite(); loadSheet();
  return { smart: smart, of: of, parse: parse, setOwn: setOwn, only: only, mine: mine, urls: urls, link: link, state: state, fromSheet: fromSheet, reload: function () { return Promise.all([loadSite(), loadSheet()]); },
    counts: function () { return { base: D.QUIZ.kids.length + D.QUIZ.viet.length + D.QUIZ.friends.length, site: site.length, hot: site.filter(function (x) { return x.hot; }).length, sheet: sheet.length, own: own.length }; } };
})();

// ================================================================ Sảnh chờ
var GAMES = [], TIMERS = [];
$('#lobby').innerHTML =
  '<div class="lt"><div class="logo"><span>ĐẤU TRƯỜNG</span><b>TIỆC VUI</b></div>' +
  '<div class="modes"><button class="mode btn" data-m="family"><b>👨‍👩‍👧 TIỆC GIA ĐÌNH &amp; LỚP 1A2</b><i>Trò chơi cho bé 6 tuổi và cả nhà</i></button><button class="mode btn" data-m="friends"><b>🥳 TIỆC HỘI BẠN BÈ</b><i>Câu đố và thử thách cho người lớn</i></button></div></div>' +
  '<button class="eng btn"><span></span></button><button class="btn small violet bank">📝 Bộ câu hỏi</button><div class="grid"></div>' +
  '<aside><div class="qr"><div class="code"></div><div class="how"><b>Quét mã để vào chơi</b><p class="net"></p><p class="url"></p></div></div>' +
  '<button class="btn yellow load">🎒 NẠP DANH SÁCH LỚP 1A2</button><div class="who"><div class="wh"><b></b><button class="btn small cyan add">＋ Thêm tên</button><button class="btn small pink clr">Xóa</button></div><div class="chips"></div></div></aside>' +
  '<button class="btn round cyan sound" title="Âm thanh">🔊</button>';
function drawMode() {
  $$('.mode').forEach(function (b) { b.classList.toggle('sel', b.dataset.m === S.mode); });
  var e = $('.eng'); e.hidden = S.mode !== 'family'; e.classList.toggle('on', S.english); $('span', e).textContent = '🔤 Tiếng Anh cho bé: ' + (S.english ? 'BẬT' : 'TẮT');
}
$$('.mode').forEach(function (b) { b.onclick = function () { S.mode = b.dataset.m; store.set('mode', S.mode); drawMode(); sendInfo(); }; });
$('.eng').onclick = function () { S.english = !S.english; store.set('english', S.english); drawMode(); if (S.english) Say.en('Hello! Let us play!'); };
function eng() { return S.mode === 'family' && S.english; }
function drawSound() { $$('.sound').forEach(function (b) { b.textContent = S.mute ? '🔇' : '🔊'; }); }
$$('.sound').forEach(function (b) { b.onclick = function () { S.mute = !S.mute; store.set('mute', S.mute); if (S.mute && window.speechSynthesis) speechSynthesis.cancel(); drawSound(); A.click(); }; });
drawSound(); drawMode();
var NETMSG = { connecting: 'Đang mở phòng…', offline: 'Mất mạng, đang tự nối lại…', unsupported: 'Trình duyệt này không nối được điện thoại. Vẫn chơi đủ 7 trò bằng điều khiển, hoặc mở trang trên laptop rồi cắm HDMI.', nolib: 'Chưa tải được phần kết nối. Kiểm tra mạng rồi tải lại trang.' };
function drawNet() { $('.net').textContent = NETMSG[net.status] || ''; }
function drawQR() {
  net.qr($('.code'), 230); $('.net').textContent = '';
  $('.url').innerHTML = 'Mã phòng <em>' + esc(net.room) + '</em><small>Điện thoại và tivi dùng chung Wi-Fi</small>';
}
net.on('noqr', function () { $('.code').textContent = net.url; });
function drawPlayers() {
  var n = players.length, ph = phones().length;
  $('.wh b').textContent = n ? n + ' người' + (away.length ? ', vắng ' + away.length : ' chơi') + (ph ? ' · 📱 ' + ph : '') : 'Chưa có ai trong sảnh';
  $('.chips').className = 'chips' + (n + away.length > 32 ? ' many' : n + away.length > 14 ? '' : ' few');
  var all = players.concat(away).sort(function (a, b) { return (a.num || 99) - (b.num || 99); });
  $('.chips').innerHTML = all.map(function (p) { return '<div ' + (p.num ? 'tabindex="0" data-n="' + p.num + '" ' : '') + 'class="chip ' + (p.num ? 'pickable ' : '') + (away.indexOf(p) >= 0 ? 'away ' : '') + p.team + (p.slot >= 0 && !p.online ? ' off' : '') + '">' + face(p) + '<span>' + esc(p.label) + '</span>' + (p.slot >= 0 ? '<i>📱</i>' : '') + '</div>'; }).join('') || '<p class="none">Quét mã QR, nạp danh sách lớp hoặc bấm Thêm tên.<br>Chưa có ai thì 8 bạn thú sẽ vào chơi cùng!</p>';
  $$('.chips [data-n]').forEach(function (c) { c.onclick = function () { var k = +c.dataset.n, r = S.roster.filter(function (x) { return x.id === k; })[0], gone = flipAbsent(k), e = $('.chips [data-n="' + k + '"]'); if (e) e.focus(); if (away.length || !gone) toast(r.name + (gone ? ' vắng mặt, tạm nghỉ mọi trò' : ' đã có mặt')); }; });
  $('.load').innerHTML = S.classOn ? '✅ ĐÃ NẠP LỚP 1A2 (' + S.roster.length + ' BẠN)' : '🎒 NẠP DANH SÁCH LỚP 1A2 (' + (S.roster.length || 28) + ' BẠN)';
}
// ---------------------------------------------------------------- Khung quản lý bộ câu hỏi
$('.bank').onclick = function () {
  function stat() {
    var c = Bank.counts(), st = Bank.state.sheet;
    return '<span>📦 Có sẵn <b>' + c.base + '</b></span><span>🆕 Mới trên trang <b>' + c.site + '</b>' + (c.hot ? ' (đang mùa ' + c.hot + ')' : '') + '</span><span>📊 Google Sheets <b>' + (st === 'ok' || c.sheet ? c.sheet : st === 'wait' ? '…' : 0) + '</b>' + (st === 'fail' ? ' ⚠️' : '') + '</span><span>✍️ Tự thêm <b>' + c.own + '</b></span>';
  }
  var m = modal({ cls: 'wide bankbox', x: 1, onclose: function () { inbox = null; sendInfo(); }, html: '<h3>Bộ câu hỏi</h3><div class="stat"></div><div class="way"><b>📊 Bảng Google Sheets của bạn</b><p class="sm">Mỗi dòng một câu, cột: Game, Câu hỏi, Đáp án đúng, Sai 1, Sai 2, Sai 3. Nhớ bật chia sẻ "Bất kỳ ai có đường liên kết". Thêm câu trong bảng thì lần mở sau game tự có.</p><div class="ln"><input class="lk" placeholder="Dán link bảng tính vào đây"><button class="btn small cyan gs">Nối bảng</button></div></div>' +
    '<div class="way"><b>✍️ Hoặc gõ nhanh vài câu, chỉ lưu trong máy này</b><p class="sm">Mỗi dòng: Câu hỏi | đáp án đúng | sai | sai | sai. Gõ bằng điện thoại: ở màn hình chờ bấm <u>Gửi câu hỏi hoặc link bảng tính</u>.</p><textarea></textarea></div>',
    buttons: [['Lưu câu tự thêm', 'yellow', function () { report(Bank.setOwn($('textarea', m).value)); show(); return true; }], ['', 'violet only', function () { store.set('only', !store.get('only', false)); show(); return true; }], ['↻ Lấy câu mới', 'cyan', function () { toast('Đang lấy câu mới…'); Bank.reload().then(function () { show(); toast(Bank.state.sheet === 'fail' ? FAIL : 'Đã lấy câu mới nhất'); }); return true; }]] });
  var FAIL = 'Chưa đọc được bảng. Kiểm tra quyền chia sẻ và dòng tên cột nhé';
  function report(p) { toast(p.bad.length ? 'Đã lưu ' + p.list.length + ' câu. Chưa đọc được: ' + p.bad[0].slice(0, 50) : 'Đã lưu ' + p.list.length + ' câu', 5000); }
  function show() { if (!m.parentNode) return; $('.stat', m).innerHTML = stat(); $('.only', m).textContent = store.get('only', false) ? '🎯 Chỉ hỏi câu của tôi: BẬT' : '🎯 Chỉ hỏi câu của tôi: TẮT'; }
  function sheet(t) {
    t = t.trim(); if (t && !Bank.urls(t)) { toast('Đây chưa phải link Google Sheets'); return false; }
    store.set('sheet', t); store.set('sheet-old', ''); $('.lk', m).value = t; Bank.reload().then(function (r) { show(); if (t) toast(Bank.state.sheet === 'ok' ? 'Đã nối bảng, có ' + Bank.counts().sheet + ' câu dùng được' : FAIL, 5000); }); show(); return true;
  }
  $('textarea', m).value = store.get('own', ''); $('.lk', m).value = Bank.link(); $('.gs', m).onclick = function () { sheet($('.lk', m).value); }; show(); Bank.reload().then(show);
  inbox = { kind: 'quiz', take: function (t) {
    if (/docs\.google\.com/.test(t)) return sheet(t) ? 'Tivi đang nối bảng tính, xem kết quả trên tivi.' : 'Link chưa đúng, hãy dán link Google Sheets.';
    var o = $('textarea', m).value, p = Bank.parse(t, S.mode === 'friends' ? 'friends' : 'kids'); if (!p.list.length) return 'Chưa đọc được câu nào. Mỗi dòng: Câu hỏi | đúng | sai | sai | sai.';
    $('textarea', m).value = (o ? o.replace(/\s+$/, '') + '\n' : '') + t.trim(); Bank.setOwn($('textarea', m).value); show(); toast('Điện thoại vừa thêm ' + p.list.length + ' câu'); return 'Tivi đã thêm ' + p.list.length + ' câu.' + (p.bad.length ? ' Có ' + p.bad.length + ' dòng chưa đọc được.' : '');
  } }; sendInfo();
};
$('.load').onclick = function () {
  if (S.classOn) { classMenu(); return; }
  if (S.roster.length) { S.classOn = true; rebuild(); sendInfo(); A.win(); FX.confetti(90); toast('Đã nạp ' + S.roster.length + ' bạn. Bạn nào vắng thì bấm vào tên bạn đó.', 5000); return; }
  askRoster();
};
function classMenu() {
  modal({ x: 1, html: '<h3>Lớp 1A2: ' + S.roster.length + ' bạn</h3><p>Danh sách chỉ lưu trong máy này.</p>', buttons: [
    ['Tạm cất lớp', 'cyan', function () { S.classOn = false; rebuild(); sendInfo(); }],
    ['Nạp danh sách khác', 'yellow', askRoster],
    ['Xóa khỏi máy', 'pink', function () { S.classOn = false; S.roster = []; store.set('roster', []); rebuild(); sendInfo(); toast('Đã xóa danh sách khỏi máy này'); }]] });
}
function askRoster() {
  var done = function (n) { if (!n) { toast('Chưa đọc được tên nào, mỗi dòng một họ tên nhé'); return false; } m.close(); A.win(); FX.confetti(120); toast('Đã nạp ' + n + ' bạn và lưu trong máy này!', 4000); return true; };
  var m = modal({ cls: 'wide', x: 1, onclose: function () { inbox = null; sendInfo(); }, html: '<h3>Nạp danh sách lớp, chỉ cần làm một lần</h3><p>Trang web này công khai, nên tên các bé không nằm trên mạng mà chỉ lưu trong máy này.</p>' +
    '<div class="two"><div class="way"><b>📱 Đang dùng tivi</b><p>Quét mã QR ở sảnh bằng điện thoại, bấm <u>Gửi danh sách lớp</u> rồi dán hoặc chọn file.</p></div><div class="way"><b>💻 Đang dùng máy tính</b><p>Chọn file hoặc dán danh sách vào khung, mỗi dòng một họ tên.</p><input type="file" accept=".txt,.csv,.js,text/plain"></div></div><textarea placeholder="Mỗi dòng một họ tên"></textarea>',
    buttons: [['Lưu và nạp vào sảnh', 'yellow', function () { done(setRoster($('textarea', m).value)); return true; }]] });
  $('input', m).onchange = function () { var f = this.files[0], r = new FileReader(); if (!f) return; r.onload = function () { done(setRoster(r.result)); }; r.readAsText(f); };
  inbox = { kind: 'roster', take: function (t) { var n = setRoster(t); done(n); return n ? 'Tivi đã nhận ' + n + ' bạn.' : 'Tivi chưa đọc được tên nào.'; } }; sendInfo();
}
$('.add').onclick = function () {
  var m = modal({ x: 1, html: '<h3>Thêm người chơi</h3><p>Nhiều người thì ngăn cách bằng dấu phẩy.</p><input class="big" maxlength="200" placeholder="Bố, Mẹ, Ông, Bà">', buttons: [['Thêm vào', 'yellow', function () {
    $('input', m).value.split(',').map(function (s) { return s.trim().slice(0, 14); }).filter(Boolean).forEach(function (n) { if (S.manual.length < 12) S.manual.push({ id: 'm' + Date.now() + R(9999), name: n, avatar: pick(D.AVATARS), team: S.manual.length % 2 ? 'red' : 'blue' }); }); rebuild();
  }]] }); $('input', m).focus();
};
$('.clr').onclick = function () {
  if (!players.length) return;
  modal({ html: '<h3>Xóa mọi người khỏi sảnh?</h3><p>Danh sách lớp vẫn lưu trong máy, bấm nạp là có lại.</p>', buttons: [['Xóa', 'pink', function () { S.classOn = false; S.manual = []; net.players.slice().forEach(function (q) { net.drop(q.slot); }); rebuild(); sendInfo(); }], ['Giữ lại', 'cyan']] });
};

// ---------------------------------------------------------------- vào và rời trò chơi. Mọi hẹn giờ của trò đều hủy khi rời.
function after(ms, f) { var id = setTimeout(f, ms); TIMERS.push(['t', id]); return id; }
function every(ms, f) { var id = setInterval(f, ms); TIMERS.push(['i', id]); return id; }
var loopId = 0;
function frame(f) { var my = ++loopId, last = performance.now(); requestAnimationFrame(function go(t) { if (my !== loopId) return; var dt = Math.min(.05, Math.max(0, (t - last) / 1000)); last = t; if (f(dt, t) !== false) requestAnimationFrame(go); }); }
function clearTimers() { loopId++; TIMERS.forEach(function (x) { if (x[0] === 't') clearTimeout(x[1]); else clearInterval(x[1]); }); TIMERS = []; }
function play(g) {
  clearTimers(); FX.clear(); closeModals(); S.game = g; $('#lobby').hidden = true; $('#play').hidden = false; $('#play').className = 'screen g-' + g.id;
  $('#gname').textContent = g.name; $('#tools').innerHTML = ''; $('#game').innerHTML = ''; S.view = null; g.start($('#game'), $('#tools')); if (!S.view) sendView();
}
function goLobby() { clearTimers(); FX.clear(); closeModals(); if (S.game && S.game.stop) S.game.stop(); S.game = null; $('#play').hidden = true; $('#lobby').hidden = false; setView(null); }
$('#home').onclick = goLobby;
function tool(html, f, cls) { var b = el('<button class="btn small ' + (cls || 'cyan') + '">' + html + '</button>'); b.onclick = function () { f(b); }; $('#tools').appendChild(b); return b; }
function countdown(then) {
  var n = 3, m = el('<div class="cd"></div>'); $('#game').appendChild(m);
  (function step() { m.innerHTML = '<b>' + (n || 'BẮT ĐẦU!') + '</b>'; A.count(!n); if (n--) after(800, step); else after(650, function () { m.remove(); then(); }); })();
}
// ================================================================ 1. Tiệc cupcake: số ô theo số người, hình và quà theo dịp
function occ() { var o = D.OCCASIONS.filter(function (x) { return x.id === S.cup.occ; })[0]; return o || D.OCCASIONS[0]; }
function saveCup() { store.set('cup', S.cup); rebuild(); sendInfo(); }
(function () {
  var opened = {}, root, busy, tiles, lucky;
  function make() {
    var used = {}, k = 1, list = players.length > 1 ? players : [], n = S.cup.count || list.length || 28; players.forEach(function (p) { if (p.num) used[p.num] = 1; });
    tiles = list.slice(0, n).map(function (p) { return { p: p, n: p.num || free() }; }); while (tiles.length < n) tiles.push({ p: null, n: free() });
    function free() { while (used[k]) k++; used[k] = 1; return k; }
    tiles.forEach(function (t) { t.key = t.p ? t.p.id : 'n' + t.n; t.star = !!(t.p && t.p.star) || (!t.p && occ().id === 'birthday' && !list.length && t.n === S.cup.star.num); });
    if (!tiles.some(function (t) { return t.key === lucky; })) lucky = pick(tiles).key;
  }
  function hero(t) { return occ().id === 'birthday' ? t.star : t.key === lucky; }
  function saveKey() { return 'gifts-' + S.mode + (occ().id === 'birthday' ? '' : '-' + occ().id); }
  function defaults(n) {
    var o = occ(), base = D.GIFTS[S.mode].filter(function (_, i) { return i !== 7; }), a = (o.gifts || []).concat(base), st = o.id === 'birthday' ? S.cup.star.num : 0, out = [], k = 0, i;
    for (i = 1; i <= n; i++) out.push(i === st ? D.GIFTS[S.mode][7] : a[k++ % a.length]); return out;
  }
  function most() { return Math.max.apply(0, tiles.map(function (t) { return t.n; })); }
  function gifts() { var n = most(), s = store.get(saveKey(), null), d = defaults(n); return d.map(function (x, i) { return s && s[i] ? s[i] : x; }); }
  function art(t, i, big) { return ART.items[occ().item](t.star ? '#ff5fa8' : COLORS[(t.n * 3) % 8], t.n, t.star && occ().id === 'birthday'); }
  function name(t) { return t.p ? t.p.name : occ().word + ' ' + t.n; }
  function draw() {
    make(); $('#gname').textContent = occ().title; var n = tiles.length, best = 0, cols = 7, c, h;
    for (c = 2; c <= 10; c++) { h = Math.min(970 / Math.ceil(n / c) - 46, 1800 / c * .98); if (h > best + 1) { best = h; cols = c; } } best = Math.min(best, 330);
    var rows = Math.ceil(n / cols), cell = Math.min(970 / rows, best + 60);
    root.innerHTML = '<div class="cakes" style="grid-template-columns:repeat(' + cols + ',1fr);padding-top:' + Math.max(0, (970 - cell * rows) / 2) + 'px"></div>'; var g = $('.cakes', root);
    tiles.forEach(function (t, i) {
      var e = el('<div class="cake pickable' + (opened[t.key] ? ' eaten' : '') + (t.star ? ' star' : '') + '" tabindex="0" style="height:' + cell + 'px;animation-delay:' + (i % cols) * 60 + 'ms">' + art(t) + '<span>' + (t.star ? '👑 ' : '') + esc(name(t)) + '</span></div>');
      $('svg', e).style.height = best + 'px'; $('span', e).style.fontSize = clamp(Math.min(1800 / cols * .115, best * .16), 19, 34) + 'px'; e.dataset.i = t.n; e.onclick = function () { open(t); }; t.e = e; g.appendChild(e);
    }); view();
  }
  function tileOf(p) { return tiles.filter(function (t) { return t.p === p; })[0]; }
  function view() { setView(function (p) { var t = tileOf(p); return { k: 'cup', mine: t && !opened[t.key] ? occ().word + ' số ' + t.n : '', title: occ().title, icon: occ().icon }; }); }
  function open(t) {
    if (busy) return; busy = true; var text = String(gifts()[t.n - 1] || '🎁 Quà bí mật'), first = !opened[t.key]; opened[t.key] = 1; t.e.classList.add('shake'); A.tone(300, 0, .5, 'sine', .2, 900);
    after(520, function () {
      busy = false; t.e.classList.remove('shake'); t.e.classList.add('eaten'); A.pop(); if (first) view(); if (hero(t)) return celebrate(t, text);
      FX.confetti(70); buzz(t.p, 'win', text); after(120, A.good);
      modal({ cls: 'gift', html: '<div class="art">' + art(t) + '</div><h3>' + esc(name(t)) + '</h3><div class="msg">' + esc(text) + '</div>', buttons: [['Tuyệt vời!', 'yellow']] });
    });
  }
  function celebrate(t, text) {
    var o = occ(), sing = function () { var s = A.song(o.id) || 12; FX.fireworks(Math.max(s, 11)); return true; }, b = o.id === 'birthday'; FX.confetti(200); sing(); buzz(t.p, 'win', o.banner + '!'); after(5000, function () { FX.confetti(160); });
    var who = b ? (S.cup.honor + ' ' + (t.p ? up(t.p.name) : '')).trim() : t.p ? up(t.p.name) : '';
    modal({ cls: 'bday o-' + o.id, html: '<div class="art">' + art(t) + '</div><h1>' + (b ? o.banner + '<br><b>' + esc(who || 'THẬT VUI') + '!</b>' : '<b>' + o.banner + '!</b>' + (who ? '<br>' + esc(who) + ' MỞ TRÚNG Ô MAY MẮN' : '')) + '</h1><p>🎵 ' + (b ? 'Happy Birthday to You' : esc(o.wish)) + ' 🎵</p><div class="msg">' + esc(text) + '</div>', buttons: [[b ? 'Cảm ơn cả nhà! 💖' : 'Tuyệt vời! 💖', 'yellow'], ['Hát lại', 'pink', sing]] });
  }
  function setup() {
    FX.clear();
    var m = modal({ cls: 'wide occ', x: 1, onclose: function () { if (S.game && S.game.id === 'cup') draw(); }, html: '<h3>Dịp nào hôm nay?</h3><div class="oc"></div><h3>Có bao nhiêu người?</h3><div class="cnt"><button class="btn small cyan au"></button><button class="btn small violet mi">−</button><b></b><button class="btn small violet pl">＋</button></div><p class="nt"></p><div class="bd"><h3>Hôm nay sinh nhật ai?</h3><div class="hn"></div><div class="sp"></div></div>', buttons: [['Xong', 'yellow']] });
    function put(a, b, on, f) { var x = el('<button class="btn small ' + (on ? 'yellow' : 'ghost') + '">' + b + '</button>'); x.onclick = f; $(a, m).appendChild(x); }
    function show() {
      make(); ['.oc', '.hn', '.sp'].forEach(function (s) { $(s, m).innerHTML = ''; });
      D.OCCASIONS.forEach(function (o) { put('.oc', o.icon + ' ' + o.name, o === occ(), function () { S.cup.occ = o.id; opened = {}; saveCup(); drawCard(); show(); }); });
      $('.au', m).className = 'btn small au ' + (S.cup.count ? 'cyan' : 'yellow'); $('.au', m).textContent = players.length > 1 ? 'Theo số người trong sảnh (' + players.length + ')' : 'Mặc định (28)'; $('.cnt b', m).textContent = tiles.length;
      $('.nt', m).textContent = S.classOn ? 'Bạn nào vắng thì ra sảnh bấm vào tên bạn đó, số ô tự giảm.' : 'Thêm người ở sảnh thì mỗi ô sẽ có tên.';
      $('.bd', m).hidden = occ().id !== 'birthday';
      ['CÔNG CHÚA', 'HOÀNG TỬ', 'BẠN', ''].forEach(function (h) { put('.hn', h ? '"' + h[0] + h.slice(1).toLowerCase() + '…"' : 'Chỉ ghi tên', S.cup.honor === h, function () { S.cup.honor = h; saveCup(); show(); }); });
      tiles.forEach(function (t) { put('.sp', esc(t.p ? t.p.label : 'Số ' + t.n), t.star, function () { S.cup.star = t.p && !t.p.num ? { name: t.p.name } : { num: t.n }; saveCup(); show(); }); });
    }
    $('.au', m).onclick = function () { S.cup.count = 0; saveCup(); show(); };
    function step(d) { S.cup.count = clamp(tiles.length + d, 2, D.MAX_TILES); saveCup(); show(); } $('.mi', m).onclick = function () { step(-1); }; $('.pl', m).onclick = function () { step(1); }; show();
  }
  function settings() {
    FX.clear(); make(); var g = gifts(), m = modal({ cls: 'huge', x: 1, onclose: function () { inbox = null; sendInfo(); }, html: '<h3>Quà và thử thách: ' + esc(occ().title) + '</h3><p>Lưu trong máy này, mỗi dịp một bộ riêng. Gõ trên điện thoại cho nhanh: ở màn hình chờ, bấm <u>Gửi quà cho các ô</u>, mỗi dòng một ô.</p><div class="set' + (g.length > 32 ? ' tight' : '') + '">' +
      g.map(function (t, i) { return '<label><b>' + (i + 1) + '</b><input maxlength="120" value="' + esc(t) + '"></label>'; }).join('') + '</div>', buttons: [
      ['Lưu lại', 'yellow', function () { store.set(saveKey(), $$('.set input', m).map(function (x) { return x.value.trim(); })); toast('Đã lưu quà'); }],
      ['Trả về mẫu có sẵn', 'cyan', function () { var d = defaults(g.length); $$('.set input', m).forEach(function (x, i) { x.value = d[i]; }); return true; }]] });
    inbox = { kind: 'gifts', take: function (t) {
      var a = t.split(/\r?\n/).map(function (s) { return s.replace(/^\s*\d+\s*[.):]\s*/, '').trim().slice(0, 120); }).filter(Boolean).slice(0, g.length);
      $$('.set input', m).forEach(function (x, i) { if (a[i]) x.value = a[i]; }); toast('Điện thoại vừa gửi ' + a.length + ' ô quà, bấm Lưu lại nhé', 5000); return 'Tivi đã nhận ' + a.length + ' ô. Bấm Lưu lại trên tivi.';
    } }; sendInfo();
  }
  function drawCard() { var b = $('.c-cup b'); if (b) { b.textContent = occ().id === 'birthday' || occ().id === 'party' ? 'Tiệc cupcake' : occ().title; $('.c-cup i').textContent = occ().icon + ' ' + occ().name; } }
  GAMES.push({ id: 'cup', name: 'Tiệc cupcake', desc: 'Mở bánh, nhận quà bí ẩn', card: drawCard, start: function (r) {
    root = r; busy = false; draw(); tool('🎉 Dịp và số người', setup); tool('↻ Mở lại từ đầu', function () { if (busy) return; opened = {}; lucky = ''; draw(); }); tool('⚙️ Quà', settings, 'violet');
  }, joined: function () { if (!busy && !$('#modals .modal')) draw(); }, msg: function (p, d) { var t = tileOf(p); if (d.t === 'cup' && t && !opened[t.key] && !$('#modals .modal')) open(t); } });
})();

// ================================================================ 2. Vòng quay kỳ diệu
(function () {
  var list, hide = true, gone, ang, spinning, stageNo, winner, items, root, cv;
  function paint() {
    var g = cv.getContext('2d'), n = items.length, r = 440, st = Math.PI * 2 / n; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 900, 900); g.translate(450, 450);
    items.forEach(function (it, i) {
      var col = COLORS[(i % 8 === 0 && i === n - 1 && n > 1) ? 3 : i % 8]; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r, i * st, (i + 1) * st); g.closePath(); g.fillStyle = col; g.fill(); if (n > 1) { g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.75)'; g.stroke(); }
      g.save(); g.rotate((i + .5) * st); g.textAlign = 'right'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; var fs = clamp(r * st * .62, 18, 44); g.font = '700 ' + fs + 'px "Baloo 2",sans-serif'; g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 4;
      while (g.measureText(it.label).width > 285 && fs > 14) { fs -= 1; g.font = '700 ' + fs + 'px "Baloo 2",sans-serif'; } g.fillText(it.label, r - 22, 2); g.restore();
    });
    set();
  }
  function set() { cv.style.transform = 'rotate(' + ang + 'rad)'; }
  function names() {
    stageNo = 1; winner = null; items = list.filter(function (p) { return !hide || !gone[p.id]; }); if (!items.length) { gone = {}; items = list.slice(); toast('Ai cũng trúng rồi, quay lại từ đầu nhé!'); }
    items = items.map(function (p) { return { label: p.label, p: p }; }); info('Ai sẽ được chọn?', items.length + ' cái tên đang chờ vòng quay'); ang = -Math.PI * 2 / items.length / 2; paint(); view();
  }
  function challenges() {
    stageNo = 2; items = shuffle(D.CHALLENGES[S.mode].filter(function (c) { return c[2] !== 'en' || eng(); })).map(function (c) { return { label: c[0], c: c }; });
    info(face(winner, 'big') + esc(winner.name), 'Quay tiếp để nhận thử thách!'); ang = 0; paint(); view();
  }
  function info(a, b) { $('.wi h1', root).innerHTML = a; $('.wi p', root).textContent = b; $('.wi .go', root).textContent = stageNo === 1 ? 'QUAY NGAY' : 'QUAY THỬ THÁCH'; }
  function mayspin(p) { return !spinning && !$('#modals .modal') && (stageNo === 1 || winner.slot < 0 || !winner.online || p === winner); }
  function view() { setView(function (p) { return { k: 'wheel', on: mayspin(p), step: stageNo, who: winner ? winner.name : '' }; }); }
  function spin(by) {
    if (spinning || $('#modals .modal')) return; spinning = true; $('.wi .go', root).disabled = true; if (by) info(face(by, 'big') + esc(by.name), 'đang quay từ điện thoại!'); view();
    var n = items.length, st = Math.PI * 2 / n, k = R(n), from = ang, target = -(k + .15 + Math.random() * .7) * st, to = target + Math.PI * 2 * (6 + Math.ceil((from - target) / Math.PI / 2)), T = 6, t = 0, last = Math.floor(from / st), lt = 0;
    $('.wheel', root).classList.add('lit');
    frame(function (dt, now) {
      t += dt; var q = Math.min(1, t / T), e = 1 - Math.pow(1 - q, 3.500); ang = from + (to - from) * e; set();
      var s = Math.floor(ang / st); if (s !== last && now - lt > 45) { last = s; lt = now; A.tick(); }
      if (q >= 1) { ang = to % (Math.PI * 2); set(); $('.wheel', root).classList.remove('lit'); after(350, function () { done(items[k]); }); return false; }
    });
  }
  function done(it) {
    spinning = false; $('.wi .go', root).disabled = false; A.win(); FX.confetti(150);
    if (stageNo === 1) {
      winner = it.p; gone[winner.id] = 1; buzz(winner, 'win', 'Vòng quay chọn bạn!');
      modal({ cls: 'gift', html: '<div class="hero">' + face(winner, 'huge') + '</div><h3>Người được chọn là</h3><h1>' + esc(winner.name) + '!</h1>', buttons: [['Quay thử thách ➜', 'yellow', challenges], ['Chọn người khác', 'cyan', names]] });
    } else {
      var c = it.c, en = c[2] === 'en'; buzz(winner, 'win', c[1]); if (en) after(900, function () { Say.en(c[3]); });
      modal({ cls: 'gift', html: '<div class="hero">' + face(winner, 'huge') + '</div><h3>' + esc(winner.name) + ' ơi, thử thách của bạn</h3><div class="msg">' + esc(c[1]) + '</div>', buttons: [['Làm được rồi! 👏', 'yellow', function () { A.win(); FX.confetti(120); names(); }]].concat(en ? [['🔊 Nghe', 'pink', function () { Say.en(c[3]); return true; }]] : [], [['Bỏ qua', 'cyan', names]]) });
    }
    view();
  }
  GAMES.push({ id: 'wheel', name: 'Vòng quay kỳ diệu', desc: 'Quay tên, quay thử thách', start: function (r) {
    root = r; list = crew().slice(0, 40); gone = {}; spinning = false;
    r.innerHTML = '<div class="wheel"><div class="rim"></div><canvas width="900" height="900"></canvas><div class="hub">⭐</div><div class="ptr"></div></div><div class="wi panel"><h1></h1><p></p><button class="btn yellow go"></button><small>📱 Bấm QUAY NGAY trên điện thoại cũng được</small></div>';
    cv = $('canvas', r); $('.go', r).onclick = function () { spin(); }; var bulbs = ''; for (var i = 0; i < 24; i++) bulbs += '<i style="transform:rotate(' + i * 15 + 'deg) translateY(-466px)"></i>'; $('.rim', r).innerHTML = bulbs;
    var lab = function () { return hide ? '🙈 Ẩn người đã trúng: BẬT' : '🙉 Ẩn người đã trúng: TẮT'; };
    tool(lab(), function (b) { if (spinning) return; hide = !hide; b.textContent = lab(); if (stageNo === 1) names(); }); tool('↻ Quay lại từ đầu', function () { if (!spinning) { gone = {}; names(); } }, 'violet');
    names(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (S.game && S.game.id === 'wheel') paint(); });
  }, joined: function () { if (stageNo === 1 && !spinning && !$('#modals .modal')) { list = crew().slice(0, 40); names(); } }, msg: function (p, d) { if (d.t === 'spin' && mayspin(p)) spin(p); }, key: function (e) { if (e.keyCode === 32) { spin(); return true; } } });
})();

// ================================================================ 3. Đua vịt bứt tốc
(function () {
  var ducks, root, state, order, W = 1920, H = 830;
  var NAMES = { rocket: '🚀', sleep: '💤', weed: '🌿' };
  function reset() {
    var all = crew(), n; all.sort(function (a, b) { return (b.slot >= 0) - (a.slot >= 0) || (b.star ? 1 : 0) - (a.star ? 1 : 0) || a.num - b.num; }); all = all.slice(0, 40).sort(function (a, b) { return (a.num || 99) - (b.num || 99); }); n = all.length;
    clearTimers(); state = 'ready'; order = []; root.innerHTML = '<div class="river"><div class="sun"></div><div class="wv w1"></div><div class="line"></div></div><div class="top3"></div><button class="btn yellow start">🏁 XUẤT PHÁT!</button>';
    var step = H / n, sc = clamp(step / 74, .5, 1.5), river = $('.river', root), wide = n > 12;
    ducks = all.map(function (p, i) {
      var d = { p: p, x: 0, v: 0, base: 1, fx: '', ft: 0, next: 2 + Math.random() * 4, boost: 0, off: wide ? (i % 2 ? 0 : 118) : 0, y: i * step + step * .5 - 45 * sc, ph: Math.random() * 6 };
      d.e = el('<div class="duck ' + p.team + (p.star ? ' star' : '') + '" style="z-index:' + (p.star ? 90 : i + 2) + '"><div class="bob">' + ART.duck(COLORS[i % 8], p.star) + '<em></em></div><b>' + (p.star ? '👑 ' : '') + esc(p.label) + '</b></div>');
      $('.bob', d.e).style.transform = 'scale(' + (p.star ? sc * 1.25 : sc) + ')'; $('b', d.e).style.fontSize = clamp(step * .62, 16, 30) + 'px'; $('b', d.e).style.top = -(wide ? 4 : 14) + 'px'; d.w = 116 * sc; d.em = $('em', d.e); d.bob = $('.bob', d.e); river.appendChild(d.e); place(d, 0); return d;
    });
    $('.start', root).onclick = go; $('.start', root).focus(); view(); top();
  }
  function place(d, t) { var x = 130 + d.off * (1 - Math.min(1, d.x)) + d.x * (W - 330 - d.w * .4); d.e.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + (d.y + Math.sin(t * 5 + d.ph) * 3).toFixed(1) + 'px,0)'; }
  function set(d, fx, t) { if (d.fx !== fx) { d.fx = fx; d.e.setAttribute('data-fx', fx); d.em.textContent = NAMES[fx] || ''; } d.ft = t || 0; }
  function view() { setView(function (p) { return { k: 'duck', on: state === 'run' && !!ducks.filter(function (d) { return d.p === p && d.x < 1; })[0], crown: p.star }; }); }
  function top() {
    var s = ducks.slice().sort(function (a, b) { var i = order.indexOf(a), j = order.indexOf(b); return (i < 0 ? 99 : i) - (j < 0 ? 99 : j) || b.x - a.x; }).slice(0, 3);
    $('.top3', root).innerHTML = state === 'ready' ? '<span>' + ducks.length + ' chú vịt đã vào vạch xuất phát</span>' : s.map(function (d, i) { return '<span>' + ['🥇', '🥈', '🥉'][i] + ' ' + esc(d.p.name) + '</span>'; }).join('');
  }
  function go() {
    if (state !== 'ready') return; state = 'count'; $('.start', root).remove();
    countdown(function () {
      state = 'run'; A.whistle(); view(); var t = 0, topT = 0, beat = 0;
      frame(function (dt) {
        t += dt; var lead = 0, i; for (i = 0; i < ducks.length; i++) lead = Math.max(lead, Math.min(1, ducks[i].x));
        for (i = 0; i < ducks.length; i++) {
          var d = ducks[i]; if (d.x >= 1) { d.x += dt * .02; if (d.x < 1.04) place(d, t); continue; }
          d.next -= dt; if (d.ft > 0) { d.ft -= dt; if (d.ft <= 0) set(d, ''); }
          if (d.next <= 0) {
            var r = Math.random(), late = lead - d.x; d.next = 3.500 + Math.random() * 5;
            if (r < .42 + late * 1.5) { set(d, 'rocket', 1.3); if (Math.random() < .5) A.rocket(); } else if (r < .72) { set(d, 'sleep', 1.5); if (Math.random() < .4) A.snore(); } else { set(d, 'weed', 1.7); if (Math.random() < .4) A.slime(); }
          }
          d.base += (Math.random() - .5) * dt * 3; d.base = clamp(d.base, .75, 1.25); d.boost = Math.max(0, d.boost - dt * 1.2);
          var k = d.fx === 'rocket' ? 2.7 : d.fx === 'sleep' ? .12 : d.fx === 'weed' ? .4 : 1, sp = .031 * (d.base * k + Math.min(.45, d.boost) + (lead - d.x) * .7); d.v += (sp - d.v) * Math.min(1, dt * 6); d.x += d.v * dt; place(d, t);
          if (d.x >= 1) { order.push(d); set(d, ''); if (order.length <= 3) { A.good(); FX.burst(880, 60 + d.y / 2, 50); buzz(d.p, 'win', 'Về thứ ' + order.length + '!'); if (order.length === Math.min(3, ducks.length)) after(1800, podium); } }
        }
        if (t - beat > .5) { beat = t; A.tone([196, 262, 330, 262][Math.round(t * 2) % 4], 0, .12, 'square', .035); if (Math.random() < .06) A.quack(); }
        if (t - topT > .4) { topT = t; top(); }
        return state === 'run';
      });
    });
  }
  function podium() {
    state = 'end'; view(); top(); A.win(); FX.confetti(200); var o = [order[1], order[0], order[2]];
    modal({ cls: 'pod', html: '<h1>VỀ ĐÍCH RỒI!</h1><div class="podium">' + o.map(function (d, i) { return d ? '<div class="p' + i + '"><div>' + ART.duck(COLORS[ducks.indexOf(d) % 8], d.p.star) + '</div><b>' + esc(d.p.name) + '</b><i>' + [2, 1, 3][i] + '</i></div>' : ''; }).join('') + '</div>', buttons: [['Đua lại 🏁', 'yellow', reset], ['Về sảnh', 'cyan', goLobby]], onclose: function () { if (state === 'end' && S.game) reset(); } });
  }
  GAMES.push({ id: 'duck', name: 'Đua vịt bứt tốc', desc: 'Tới 28 chú vịt cùng bơi', start: function (r) { root = r; reset(); tool('↻ Đua lại', reset); },
    joined: function () { if (state === 'ready') reset(); }, msg: function (p, d) { if (d.t !== 'tap' || state !== 'run') return; ducks.forEach(function (k) { if (k.p === p) k.boost = Math.min(.6, k.boost + .1); }); }, key: function (e) { if (e.keyCode === 32) { go(); return true; } } });
})();

// ================================================================ 4. Kéo co tri thức
(function () {
  var root, pos, st, topic = 'all', over, vocab = [], quiz, KEYS = { en: 'en', viet: 'viet', quiz: 'kids' }, BASE = [];
  var way = '', swap = false, turnT, loop, held = {}, dpadAt = 0, padAt = -9999, FAST = 10000, ROUNDS = 12, ARR = ['▲', '▶', '◀', '▼'], KEYI = { 38: 0, 39: 1, 37: 2, 40: 3 }, PADI = { 3: 0, 1: 1, 2: 2, 0: 3 }, NAME = { blue: 'Đội Xanh', red: 'Đội Đỏ' };
  function other(t) { return t === 'blue' ? 'red' : 'blue'; }
  // Tay cầm và remote: đáp án trên trái = lên (Y), trên phải = phải (B), dưới trái = trái (X), dưới phải = xuống (A)
  function pads() { var a = [], g = navigator.getGamepads ? navigator.getGamepads() : []; for (var i = 0; i < g.length; i++) if (g[i] && g[i].connected !== false) a.push(g[i]); return a; }
  function dirs(g) {
    var d = [0, 0, 0, 0], ax = g.axes, on = function (i) { return !!(g.buttons[i] && g.buttons[i].pressed); }, xy = function (x, y) { if (y < -.7) d[0] = 1; if (x > .7) d[1] = 1; if (x < -.7) d[2] = 1; if (y > .7) d[3] = 1; };
    if (on(12)) d[0] = 1; if (on(15)) d[1] = 1; if (on(14)) d[2] = 1; if (on(13)) d[3] = 1; xy(ax[0] || 0, ax[1] || 0);
    if (g.mapping !== 'standard') { xy(ax[6] || 0, ax[7] || 0); var h = ax[9]; if (h !== undefined && h !== 0 && h <= 1) { var q = Math.round((h + 1) * 3.5); if (q === 0) d[0] = 1; if (q === 2) d[1] = 1; if (q === 6) d[2] = 1; if (q === 4) d[3] = 1; } }
    return d;
  }
  function hasPhone(t) { return phones().some(function (p) { return p.team === t; }); }
  function padTeam(n) { return (n % 2 === 0) !== swap ? 'blue' : 'red'; }
  function remoteTeam() { var n = pads().length; if (n > 1) return ''; if (n === 1) return other(padTeam(0)); if (hasPhone('blue') && hasPhone('red')) return ''; return (hasPhone('blue') ? 'red' : hasPhone('red') ? 'blue' : swap ? 'red' : 'blue'); }
  function press(t, i) { if (way === 'turn') t = turnT; if (!t || over || !st || !st[t].open || performance.now() - st[t].at < 350 || $('#modals .modal')) return; answer(t, i, null); }
  function poll() {
    pads().forEach(function (g, n) {
      var h = held[g.index] || (held[g.index] = {}), d = dirs(g);
      d.forEach(function (x, i) { if (x) dpadAt = performance.now(); if (x && !h['d' + i]) hit(padTeam(n), i); h['d' + i] = x; });
      Object.keys(PADI).forEach(function (b) { var x = !!(g.buttons[b] && g.buttons[b].pressed); if (x) padAt = performance.now(); if (x && !h[b]) hit(padTeam(n), PADI[b]); h[b] = x; });
    });
    if (over && $('.dev', root)) devices(); loop = requestAnimationFrame(poll);
  }
  function hit(t, i) { if (over) { var x = $('.dev .' + t, root); if (x) { x.classList.add('lit'); setTimeout(function () { x.classList.remove('lit'); }, 350); } } else press(t, i); }
  function auto() { return pads().length || (hasPhone('blue') && hasPhone('red')) ? 'duo' : 'turn'; }
  var picked = false, devKey = '';
  function devices(force) {
    if (!picked) way = auto(); var n = pads().length, key = [way, n, swap, hasPhone('blue'), hasPhone('red')].join(); if (key === devKey && !force) return; devKey = key;
    $$('[data-way]', root).forEach(function (b) { b.className = 'btn ' + (b.dataset.way === way ? 'yellow' : 'cyan'); });
    function dev(t) { var a = []; if (n && padTeam(0) === t) a.push('🎮 Tay cầm' + (n > 1 ? ' 1' : '')); if (n > 1 && padTeam(1) === t) a.push('🎮 Tay cầm 2'); if (remoteTeam() === t) a.push('Remote ▲ ▶ ◀ ▼'); if (hasPhone(t)) a.push('📱 Điện thoại'); return '<span class="' + t + '"><b>' + NAME[t] + ':</b> ' + (a.join(', ') || 'chưa có nút bấm') + '</span>'; }
    $('.dev', root).innerHTML = way === 'turn' ? '<p>Chỉ cần <b>một remote</b>, hai đội chuyền tay nhau, mỗi đội một câu.<br>Đúng nhanh trong 10 giây kéo 2 nấc, đúng chậm kéo 1 nấc.</p>' :
      dev('blue') + dev('red') + '<p>' + (n ? 'Tay cầm bấm phím chữ thập hoặc Y B X A, đúng vị trí mũi tên trên đáp án.' : 'Chưa thấy tay cầm. Bấm thử một nút trên tay cầm để tivi nhận.') + '</p>';
    $('.sw', root).hidden = way === 'turn';
  }
  Object.keys(D.VOCAB).forEach(function (k) { D.VOCAB[k].forEach(function (w) { vocab.push({ e: w[0], en: w[1], vi: w[2], g: k }); BASE.push(w); }); });
  var TOPICS = { all: '🎲 Trộn tất cả', en: '🔤 Tiếng Anh', math: '🔢 Toán', viet: '📚 Tiếng Việt', quiz: '💡 Đố vui' };
  function topics() { if (Bank.only()) { var has = function (k) { return Bank.mine().some(function (x) { return x.sec === k; }); }, own = S.mode === 'friends' ? (has('friends') ? ['quiz'] : []) : ['en', 'viet', 'quiz'].filter(function (t) { return has(KEYS[t]) && (t !== 'en' || eng()); }); if (own.length) return ['all'].concat(own); } return S.mode === 'friends' ? ['all', 'quiz', 'math'] : ['all'].concat(eng() ? ['en'] : [], ['math', 'viet', 'quiz']); }
  function mk(text, right, wrongs, o) { var a = shuffle([right].concat(wrongs)); return Object.assign({ q: text, a: a, k: a.indexOf(right) }, o); }
  function nums(n, lo) { var s = {}, a = []; while (a.length < 3) { var v = n + (R(2) ? 1 : -1) * (1 + R(n > 30 ? 12 : 3)); if (v >= (lo || 0) && v !== n && !s[v]) { s[v] = 1; a.push(v); } } return a.map(String); }
  var bag; function words() { return bag(); }
  var MAKE = {
    en: function () {
      var v = words(), w = { e: v[0], en: v[1], vi: v[2] || '', g: (vocab.filter(function (x) { return x.en === v[1]; })[0] || {}).g }, o = shuffle(vocab.filter(function (x) { return (!w.g || x.g === w.g) && x.en !== w.en && x.e !== w.e; })).slice(0, 3); if (!w.vi) w.vi = w.e;
      if (R(2)) return mk('<span class="emo">' + w.e + '</span><small>Tiếng Anh là gì?</small>', w.en, o.map(function (x) { return x.en; }), { plain: w.e + ' tiếng Anh là gì?', after: w.en, tip: w.en + ' = ' + w.vi });
      return mk('<span class="en">🔊 ' + w.en + '</span><small>Tìm hình đúng!</small>', w.e, o.map(function (x) { return x.e; }), { plain: '🔊 ' + w.en, say: w.en, emo: 1, tip: w.en + ' = ' + w.vi });
    },
    math: function () {
      var a, b, c, r, t; if (S.mode === 'friends') { r = R(4); a = 12 + R(80); b = 11 + R(60); if (r === 0) { t = a + ' + ' + b; c = a + b; } else if (r === 1) { t = (a + b) + ' − ' + b; c = a; } else if (r === 2) { a = 3 + R(10); b = 6 + R(14); t = a + ' × ' + b; c = a * b; } else { a = 3 + R(9); b = 6 + R(12); t = a * b + ' : ' + a; c = b; } return mk('<span class="en">' + t + ' = ?</span>', String(c), nums(c, 1), { plain: t + ' = ?' }); }
      r = R(4); if (r === 0) { a = 1 + R(9); b = 1 + R(10 - a); t = a + ' + ' + b; c = a + b; } else if (r === 1) { a = 2 + R(9); b = 1 + R(a - 1); t = a + ' − ' + b; c = a - b; }
      else if (r === 2) { var e = pick(['🍎', '⭐', '🐥', '🍬', '🎈']); c = 3 + R(7); return mk('<span class="cnt">' + new Array(c + 1).join(e + ' ') + '</span><small>Có mấy hình?</small>', String(c), nums(c, 1), { plain: new Array(c + 1).join(e) + ' Có mấy hình?' }); }
      else { a = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20]).slice(0, 4); c = Math.max.apply(0, a); return mk('<span>Số nào lớn nhất?</span>', String(c), a.filter(function (x) { return x !== c; }).map(String), { plain: 'Số nào lớn nhất?' }); }
      return mk('<span class="en">' + t + ' = ?</span>', String(c), nums(c), { plain: t + ' = ?' });
    },
    viet: function () { return fromTable(quiz.viet()); }, quiz: function () { return fromTable(quiz[S.mode === 'friends' ? 'friends' : 'kids']()); }
  };
  function fromTable(r) { return mk('<span>' + esc(r[0]) + '</span>', r[1], r.slice(2), { plain: r[0] }); }
  function menu() {
    clearTimers(); over = true; setView(null); if (topics().indexOf(topic) < 0) topic = 'all';
    root.innerHTML = '<div class="tugmenu panel"><div class="art">' + ART.icons.tug() + '</div><h3>Chơi kiểu nào?</h3><div class="tp"><button class="btn" data-way="turn">🔁 Lần lượt từng đội</button><button class="btn" data-way="duo">⚡ Hai đội cùng lúc</button></div><div class="dev"></div><button class="btn small violet sw">⇄ Đổi nút bấm hai đội</button><h3>Chọn chủ đề để bắt đầu</h3><div class="tp">' + topics().map(function (t) { return '<button class="btn ' + (t === topic ? 'yellow' : 'cyan') + '" data-t="' + t + '">' + TOPICS[t] + '</button>'; }).join('') + '</div></div>';
    $$('[data-t]', root).forEach(function (b) { b.onclick = function () { topic = b.dataset.t; begin(); }; });
    $$('[data-way]', root).forEach(function (b) { b.onclick = function () { way = b.dataset.way; picked = true; devices(true); }; }); $('.sw', root).onclick = function () { swap = !swap; devices(true); };
    devices(true); $('[data-t="' + topic + '"]', root).focus();
  }
  function begin() {
    pos = 0; over = false; st = { blue: { n: 0, ok: 0 }, red: { n: 0, ok: 0 } }; var c = crew();
    function side(t, nm) { var m = c.filter(function (p) { return p.team === t; }); return '<section class="' + t + '"><div class="th"><b>' + nm + '</b><span>' + m.slice(0, 9).map(function (p) { return p.avatar; }).join('') + (m.length > 9 ? ' +' + (m.length - 9) : '') + '</span><em>0</em></div><div class="q"></div><div class="as"></div></section>'; }
    var marks = ''; for (var i = -5; i <= 5; i++) marks += '<i class="' + (i < 0 ? 'b' : i > 0 ? 'r' : 'c') + '" style="left:' + (960 + i * 90 - 14) + 'px"></i>';
    root.innerHTML = '<div class="field"><div class="cl"></div>' + marks + '<div class="mud"></div><svg class="rope" viewBox="0 0 2600 330"><path d="M-400 178q850 10 1700 4t1700-4" stroke="#8a5a24" stroke-width="20" fill="none"/><path d="M-400 178q850 10 1700 4t1700-4" stroke="#e0ad62" stroke-width="13" stroke-dasharray="22 7" fill="none"/><path d="M1300 174v88l-54-24z" fill="#ffd23f" stroke="#fff" stroke-width="4"/>' +
      [0, 1, 2].map(function (i) { var h = ['#3a2417', '#1d1a2b', '#6b3b1a'], g = i === 1; return '<g class="k" transform="translate(' + (980 - i * 175) + ' 92)">' + ART.kid('#2f7bff', h[i], g) + '</g><g class="k" transform="translate(' + (1620 + i * 175) + ' 92) scale(-1 1)">' + ART.kid('#ff4b4b', h[2 - i], !g) + '</g>'; }).join('') + '</svg></div><div class="split">' + side('blue', 'ĐỘI XANH') + side('red', 'ĐỘI ĐỎ') + '</div>';
    move(); turnT = 'blue'; $('.split', root).className = 'split w-' + way; if (way === 'turn') rest('red');
    countdown(function () { A.whistle(); next('blue'); if (way !== 'turn') next('red'); });
    setView(function () { return { k: 'tug', wait: 1 }; });
  }
  // Lượt chơi khi chỉ có một remote
  function rest(t) { var x = $('section.' + t, root); x.classList.add('off'); $('.q', x).className = 'q'; $('.q', x).innerHTML = '<span>Chờ tới lượt…</span>'; $('.as', x).innerHTML = ''; st[t].open = false; }
  function go(t) {
    if (over) return; if (way !== 'turn') { next(t); return; }
    if (t === 'red' && (Math.abs(pos) >= 5 || st.red.n >= ROUNDS)) { if (pos) win(pos < 0 ? 'blue' : 'red'); else win(''); return; }
    turnT = other(t); rest(t); teamView(t); $('section.' + turnT, root).classList.remove('off'); A.flip(); next(turnT);
  }
  function move() { $('.rope', root).style.transform = 'translate3d(' + (-340 + pos * 90) + 'px,0,0)'; }
  function next(t) {
    if (over) return; var s = st[t], ks = topics().filter(function (k) { return k !== 'all'; }), kind = topic === 'all' ? pick(eng() && !Bank.only() ? ks.concat('en') : ks) : topic; s.n++; s.q = MAKE[kind](); s.bad = {}; s.lock = {}; s.open = true; s.at = performance.now();
    var x = $('section.' + t, root); $('.q', x).innerHTML = s.q.q; $('.q', x).className = 'q' + (s.q.plain.length > 44 ? ' long' : ''); if (way === 'turn') $('.q', x).insertAdjacentHTML('beforeend', '<i class="fast"></i>');
    var arrows = way === 'turn' || pads().some(function (_, n) { return padTeam(n) === t; }) || remoteTeam() === t;
    $('.as', x).innerHTML = ''; s.q.a.forEach(function (a, i) { var b = el('<button class="btn a' + i + (s.q.emo ? ' emo' : '') + (String(a).length > 14 ? ' long' : '') + '"><u>' + (arrows ? ARR[i] : 'ABCD'[i]) + '</u><span>' + esc(a) + '</span></button>'); b.onclick = function () { answer(t, i, null); }; $('.as', x).appendChild(b); });
    if (s.q.say) Say.en(s.q.say, t); teamView(t);
  }
  function vf(p) { var s = st[p.team]; return s.q && !(way === 'turn' && p.team !== turnT) ? { k: 'tug', q: s.q.plain, a: s.q.a, n: s.n, bad: Object.keys(s.bad).map(Number), open: s.open, emo: s.q.emo } : { k: 'tug', wait: 1 }; }
  function teamView(t) { S.view = vf; phones().forEach(function (p) { if (p.team === t) sendView(p.slot); }); }
  function answer(t, i, p) {
    var s = st[t], who = p ? p.id : 'tv', now = performance.now(); if (over || (way === 'turn' && t !== turnT) || !s.open || s.bad[i] || s.lock[who] > now) return;
    var b = $$('section.' + t + ' .as .btn', root);
    if (i === s.q.k) {
      s.open = false; s.ok++; $('section.' + t + ' .th em', root).textContent = s.ok; b[i].classList.add('ok'); A.good(); A.pull(); buzz(p, 'ok'); if (s.q.after) Say.en(s.q.after, t);
      var pull = way === 'turn' && now - s.at < FAST ? 2 : 1; if (pull === 2) toast('⚡ Nhanh quá! Kéo 2 nấc'); pos += t === 'blue' ? -pull : pull; move(); $('.rope', root).classList.remove('tug'); void $('.rope', root).getBoundingClientRect(); $('.rope', root).classList.add('tug');
      if (s.q.tip) $('section.' + t + ' .q', root).innerHTML = '<span class="tip">✅ ' + esc(s.q.tip) + '</span>';
      if (way !== 'turn' && Math.abs(pos) >= 5) { win(t); return; } teamView(t); after(s.q.tip ? 1600 : 1100, function () { go(t); });
    } else {
      s.bad[i] = 1; s.lock[who] = now + 2000; b[i].classList.add('no'); A.bad(); buzz(p, 'no');
      var end = way === 'turn' || Object.keys(s.bad).length >= Math.min(2, s.q.a.length - 1); if (end) { s.open = false; b[s.q.k].classList.add('ok'); } teamView(t); if (end) after(1700, function () { go(t); });
    }
  }
  function win(t) {
    over = true; A.win(); FX.confetti(220); FX.fireworks(3); phones().forEach(function (p) { buzz(p, !t || p.team === t ? 'win' : 'lose', !t ? 'Hai đội hòa nhau!' : p.team === t ? 'Đội mình thắng rồi!' : 'Suýt nữa thì thắng!'); }); setView(null);
    after(900, function () { var g; modal({ cls: 'gift win-' + (t || 'blue'), html: '<div class="hero">🏆</div><h3>' + (t ? 'Chiến thắng thuộc về' : 'Hai đội ngang tài ngang sức') + '</h3><h1>' + (t === 'blue' ? 'ĐỘI XANH!' : t ? 'ĐỘI ĐỎ!' : 'HÒA NHAU!') + '</h1><p>Đội Xanh ' + st.blue.ok + ' câu đúng · Đội Đỏ ' + st.red.ok + ' câu đúng</p>', buttons: [['Đấu lại', 'yellow', function () { g = 1; begin(); }], ['Đổi chủ đề', 'cyan', function () { g = 1; menu(); }]], onclose: function () { if (!g && S.game) after(0, function () { if (!g) menu(); }); } }); });
  }
  GAMES.push({ id: 'tug', name: 'Kéo co tri thức', desc: 'Hai đội đấu trí cùng lúc', start: function (r) {
    root = r; bag = Bank.smart('en', BASE); quiz = { viet: Bank.smart('viet', D.QUIZ.viet), kids: Bank.smart('kids', D.QUIZ.kids), friends: Bank.smart('friends', D.QUIZ.friends) }; picked = false; held = {}; menu(); tool('↻ Chọn lại', menu); cancelAnimationFrame(loop); poll();
  }, stop: function () { cancelAnimationFrame(loop); over = true; }, hush: function () { return performance.now() - padAt < 250; },
    msg: function (p, d) { if (d.t === 'ans' && st && !over && d.n === st[p.team].n) answer(p.team, d.i | 0, p); },
    key: function (e) {
      if (over || !st) return; var c = e.keyCode, k = c - 48;
      if (KEYI[c] !== undefined) { // chờ 60 ms: phím chữ thập của tay cầm có thể đến dưới dạng phím mũi tên
        if (way !== 'turn' && !remoteTeam()) return pads().length > 0;
        if (!e.repeat) setTimeout(function () { if (performance.now() - dpadAt > 250) press(remoteTeam(), KEYI[c]); }, 60); return true;
      }
      if (c === 13 && (way === 'turn' || pads().length || remoteTeam())) return true;
      if (way === 'turn' && k >= 0 && k <= 9) { i = k >= 1 && k <= 4 ? k - 1 : k >= 7 ? k - 7 : k === 0 ? 3 : -1; if (i >= 0) press(turnT, i); return true; } var i;
      if (k >= 1 && k <= 4) { answer('blue', k - 1); return true; } if (k >= 7 && k <= 9) { answer('red', k - 7); return true; } if (k === 0) { answer('red', 3); return true; }
    } });
})();

// ================================================================ 5. Rút thẻ bài vui nhộn
(function () {
  var root, order, turn, decks, cur, score, KIND, busy;
  function kinds() { return S.mode === 'friends' ? { truth: ['SỰ THẬT', '🤔', '#5b5bf0'], dare: ['THỬ THÁCH', '🔥', '#ff4f7a'] } : eng() ? { move: ['VẬN ĐỘNG', '🤸', '#ff8a1f'], fun: ['VUI NHỘN', '🤪', '#ff4f9a'], english: ['TIẾNG ANH', '🔤', '#1fa8e0'] } : { move: ['VẬN ĐỘNG', '🤸', '#ff8a1f'], fun: ['VUI NHỘN', '🤪', '#ff4f9a'] }; }
  function deal() {
    KIND = kinds(); var ks = Object.keys(KIND), i, all = []; busy = false; cur = null; for (i = 0; i < 10; i++) all.push(ks[i % ks.length]); all = shuffle(all);
    root.innerHTML = '<div class="turn panel"></div><div class="cards"></div>';
    all.forEach(function (k, i) { var c = el('<div class="tc pickable" tabindex="0" style="animation-delay:' + i * 70 + 'ms"><div class="in"><div class="bk" style="background-color:' + KIND[k][2] + '"><span>' + KIND[k][1] + '</span><b>' + KIND[k][0] + '</b></div><div class="fr"></div></div></div>'); c.dataset.k = k; c.onclick = function () { flip(c); }; $('.cards', root).appendChild(c); });
    A.flip(); who();
  }
  function who() { var p = order[turn % order.length]; $('.turn', root).innerHTML = '<span>Đến lượt</span>' + face(p) + '<b>' + esc(p.name) + '</b><span class="st">⭐ ' + (score[p.id] || 0) + '</span><button class="btn small violet sk">Đổi người</button>'; $('.sk', root).onclick = function () { turn++; who(); }; setView(function (q) { return { k: 'card', mine: q === p && !busy, who: p.name }; }); }
  function flip(c) {
    if (busy || c.classList.contains('used')) return; busy = true; var k = c.dataset.k, x = decks[k](), en = Array.isArray(x), text = en ? x[0] : x, p = order[turn % order.length], i = text.indexOf(' ');
    A.flip(); c.classList.add('used', 'open'); $('.fr', c).textContent = text.slice(0, i); who();
    after(750, function () {
      A.good(); if (en) after(300, function () { Say.en(x[1]); }); buzz(p, 'win', text);
      var b = [['Làm được! ⭐', 'yellow', function () { score[p.id] = (score[p.id] || 0) + 1; A.win(); FX.confetti(110); nextTurn(); }]]; if (en) b.push(['🔊 Nghe', 'pink', function () { Say.en(x[1]); return true; }]); b.push(['Bỏ qua', 'cyan', nextTurn]);
      modal({ cls: 'cardbig', html: '<div class="tag" style="background:' + KIND[k][2] + '">' + KIND[k][1] + ' ' + KIND[k][0] + '</div><div class="hero">' + text.slice(0, i) + '</div><div class="msg">' + esc(text.slice(i + 1)) + '</div><p>' + p.avatar + ' ' + esc(p.name) + '</p>', buttons: b, onclose: function () { if (busy && S.game && S.game.id === 'cards') nextTurn(); } });
    });
  }
  function nextTurn() { if (!busy) return; busy = false; turn++; if (!$$('.tc:not(.used)', root).length) { toast('Hết bài, chia bộ mới nhé!'); after(500, deal); } else who(); }
  GAMES.push({ id: 'cards', name: 'Rút thẻ vui nhộn', desc: 'Lật thẻ, làm thử thách', start: function (r) { root = r; score = {}; turn = 0; order = shuffle(crew()); decks = {}; Object.keys(D.CARDS).forEach(function (k) { decks[k] = deck(D.CARDS[k]); }); deal(); tool('🂠 Chia bài mới', deal); },
    joined: function () { players.forEach(function (p) { if (order.indexOf(p) < 0) order.push(p); }); }, msg: function (p, d) { if (d.t === 'draw' && !busy && order[turn % order.length] === p) { var c = $$('.tc:not(.used)', root); if (c.length) flip(pick(c)); } } });
})();

// ================================================================ 6. Nối từ tốc độ
(function () {
  var root, ring, at, way, run, chain, topicsDeck, booms, t0, len;
  function menu() {
    clearTimers(); run = false; ring = []; at = 0; booms = {}; resize(size()); root.innerHTML = '<div class="ring"></div><div class="mid"><div class="bomb">' + ART.bomb + '</div></div><div class="word panel"></div>'; seats(); prep();
  }
  // so nguoi: 0 = theo sanh; cho chua co ten thi them "Ban 9", "Ban 10"...
  function size() { return clamp(store.get('bombN', 0) || crew().length, 2, D.MAX_TILES); }
  function live(p) { return p.slot >= 0 && p.online; }
  function resize(n) {
    var fresh = !ring.length, on = ring[at], used = {}, rest, k, i;
    ring.forEach(function (p) { used[p.id] = 1; });
    rest = shuffle(crew().filter(function (p) { return !used[p.id]; })); rest = rest.filter(live).concat(rest.filter(function (p) { return !live(p); }));
    while (ring.length < n && rest.length) ring.push(rest.shift());
    for (k = crew().length + 1; ring.length < n; k++) if (!used['b' + k]) ring.push(makePlayer('b' + k, { num: 0, name: 'Bạn ' + k, label: 'Bạn ' + k, avatar: D.AVATARS[k % D.AVATARS.length], team: k % 2 ? 'blue' : 'red', slot: -1, online: false, star: false }));
    while (ring.length > n) { for (i = ring.length - 1; i > 0 && live(ring[i]); i--); ring.splice(i || ring.length - 1, 1); }
    if (fresh) ring = shuffle(ring);
    at = Math.max(0, ring.indexOf(on));
  }
  function count(n) { store.set('bombN', n); resize(size()); seats(); prep(); }
  function seats() {
    var n = ring.length, sz = n > 20 ? 'xs' : n > 12 ? 'sm' : '';
    var arc = [0], tot = 0, j = 0, N = 720; function pt(k) { var a = -Math.PI / 2 + k / N * 6.2832; return [Math.cos(a) * 810, Math.sin(a) * 400]; }
    for (var k = 1; k <= N; k++) { var u = pt(k), v = pt(k - 1); tot += Math.sqrt((u[0] - v[0]) * (u[0] - v[0]) + (u[1] - v[1]) * (u[1] - v[1])); arc.push(tot); }
    $('.ring', root).innerHTML = ring.map(function (p, i) { while (arc[j] < tot * i / n) j++; var a = -Math.PI / 2 + j / N * 6.2832, x = 960 + Math.cos(a) * 810, y = 455 + Math.sin(a) * 400; return '<div class="seat ' + sz + (i === at ? ' on' : '') + '" style="left:' + x + 'px;top:' + y + 'px">' + face(p) + '<b>' + esc(p.name) + (booms[p.id] ? ' ' + new Array(Math.min(3, booms[p.id]) + 1).join('💥') : '') + '</b></div>'; }).join('');
  }
  function mark() { $$('.seat', root).forEach(function (s, i) { s.classList.toggle('on', i === at); }); }
  function view() { setView(function (p) { return { k: 'bomb', run: run, mine: run && p === ring[at], n: at, who: ring[at].name, word: $('.word h1', root) ? $('.word h1', root).textContent : '' }; }); }
  function prep() {
    run = false; $('.bomb', root).className = 'bomb'; $('.word', root).innerHTML = '<div class="tp"><button class="btn ' + (way === 'chain' ? 'yellow' : 'cyan') + '" data-w="chain">🔗 Nối từ</button><button class="btn ' + (way === 'topic' ? 'yellow' : 'cyan') + '" data-w="topic">🎯 Kể theo chủ đề</button></div><p>' + (way === 'chain' ? 'Đọc từ mới bắt đầu bằng tiếng cuối của từ trước, ví dụ: <b>hoa hồng ➜ hồng hào</b>' : 'Kể một từ đúng chủ đề, không nhắc lại từ đã nói') + '</p><div class="cnt"><span>Số người</span><button class="btn small violet" data-c="-1">−</button><b>' + ring.length + '</b><button class="btn small violet" data-c="1">＋</button><button class="btn small ' + (store.get('bombN', 0) ? 'cyan' : 'yellow') + '" data-c="0">Theo sảnh</button></div><button class="btn pink go">🧨 CHÂM NGÒI!</button>';
    $$('[data-c]', root).forEach(function (b) { b.onclick = function () { var d = +b.dataset.c; count(d ? clamp(ring.length + d, 2, D.MAX_TILES) : 0); $('[data-c="' + d + '"]', root).focus(); }; });
    $$('[data-w]', root).forEach(function (b) { b.onclick = function () { way = b.dataset.w; prep(); }; }); $('.go', root).onclick = light; $('.go', root).focus(); view();
  }
  function light() {
    if (run) return; run = true; len = 15 + Math.random() * 15; var w;
    if (way === 'chain') { w = chain(); var s = w.split(' '); w = '<small>Từ mở đầu</small><h1>' + s.slice(0, -1).join(' ') + ' <u>' + s[s.length - 1] + '</u></h1>'; } else { w = '<small>Chủ đề</small><h1>' + esc(topicsDeck()[0]) + '</h1>'; }
    $('.word', root).innerHTML = w + '<button class="btn yellow pass">ĐỌC XONG, CHUYỂN BOM ➜</button>'; $('.pass', root).onclick = pass; $('.pass', root).focus(); $('.bomb', root).onclick = pass; $('.bomb', root).className = 'bomb lit'; A.count(true); view(); buzz(ring[at], 'turn');
    t0 = performance.now(); (function tick() { if (!run) return; var q = (performance.now() - t0) / 1000 / len; if (q >= 1) { boom(); return; } A.tock(); $('.bomb', root).style.animationDuration = (.9 - q * .68) + 's'; after(900 - q * 720, tick); })();
  }
  var lastPass = 0;
  function pass() { var n = performance.now(); if (!run || n - lastPass < 350) return; lastPass = n; at = (at + 1) % ring.length; A.flip(); A.pop(); mark(); view(); buzz(ring[at], 'turn'); }
  function boom() {
    run = false; var p = ring[at]; booms[p.id] = (booms[p.id] || 0) + 1; A.boom(); $('.bomb', root).className = 'bomb gone'; for (var i = 0; i < 4; i++) FX.burst(480 + R(80) - 40, 200 + R(60), 70); root.classList.add('quake'); buzz(p, 'boom', 'BÙM! Bom nổ rồi!'); view();
    phones().forEach(function (q) { if (q !== p) buzz(q, 'ok'); });
    after(1300, function () { root.classList.remove('quake'); modal({ cls: 'gift', html: '<div class="hero">' + face(p, 'huge') + '</div><h1>BÙM! 💥</h1><h3>Bom nổ ở chỗ ' + esc(p.name) + '</h3><div class="msg">' + esc(pick(D.CARDS[S.mode === 'friends' ? 'dare' : 'move'])) + '</div>', buttons: [['Chơi ván nữa', 'yellow']], onclose: function () { if (S.game && S.game.id === 'bomb') { at = (at + 1) % ring.length; seats(); prep(); } } }); });
  }
  GAMES.push({ id: 'bomb', name: 'Nối từ tốc độ', desc: 'Chuyển bom kẻo nổ!', start: function (r) { root = r; way = S.mode === 'family' ? 'topic' : 'chain'; chain = deck(D.CHAIN); topicsDeck = deck(D.TOPICS[S.mode].filter(function (t) { return t[1] !== 'en' || eng(); })); menu(); tool('🔀 Xếp lại chỗ', menu); }, stop: function () { run = false; $('#game').classList.remove('quake'); },
    joined: function () { if (!run && !$('#modals .modal')) menu(); }, msg: function (p, d) { if (d.t === 'pass' && run && ring[at] === p && d.n === at) pass(); }, key: function (e) { if (run && (e.keyCode === 32 || e.keyCode === 13)) { pass(); return true; } } });
})();

// ================================================================ 7. Vua Tiếng Việt và Đuổi hình bắt chữ
(function () {
  var root, tab = 'rebus', decks, item, letters, slots, shown, hinted, done, score, buzzed, solved;
  function begin() {
    done = false; solved = false; buzzed = null; hinted = false; clearTimers(); var x = decks[tab](); item = tab === 'rebus' ? { ans: x[1], hint: x[2] || '', pic: x[0] } : { ans: x[0], hint: x[1] || '' }; letters = (item.ans = item.ans.toLocaleLowerCase('vi')).replace(/ /g, '').split('');
    slots = letters.map(function () { return ''; }); shown = {};
    root.innerHTML = '<div class="tabs"><button class="btn ' + (tab === 'rebus' ? 'yellow' : 'cyan') + '" data-b="rebus">🧩 Đuổi hình bắt chữ</button><button class="btn ' + (tab === 'scramble' ? 'yellow' : 'cyan') + '" data-b="scramble">🔀 Xâu chuỗi</button></div><div class="sc blue"><b>ĐỘI XANH</b><em>' + score.blue + '</em></div><div class="sc red"><b>ĐỘI ĐỎ</b><em>' + score.red + '</em></div>' +
      '<div class="kq">' + (tab === 'rebus' ? Array.from(item.pic.replace(/\uFE0F/g, '')).map(function (c, i) { return '<span style="animation-delay:' + i * 150 + 'ms">' + c + '️</span>'; }).join('<i>+</i>') : '<div class="tiles"></div>') + '</div><div class="slots"></div><div class="hint"></div><div class="bz"></div><div class="ctl"><button class="btn violet h1">💡 Gợi ý</button><button class="btn violet h2">🔠 Mở 1 chữ</button><button class="btn cyan an">👀 Đáp án</button><button class="btn yellow nx">Câu tiếp ➜</button></div>';
    $$('[data-b]', root).forEach(function (b) { b.onclick = function () { tab = b.dataset.b; begin(); }; });
    $('.h1', root).onclick = function () { hinted = true; $('.hint', root).textContent = item.hint; }; $('.h2', root).onclick = open1; $('.an', root).onclick = reveal; $('.nx', root).onclick = begin;
    if (tab === 'scramble') { var o = letters.map(function (_, i) { return i; }), s, n = 0; do s = shuffle(o); while (++n < 9 && s.map(function (i) { return letters[i]; }).join('') === letters.join('')); s.forEach(function (i) { var b = el('<button class="btn tile">' + up(letters[i]) + '</button>'); b.dataset.l = letters[i]; b.onclick = function () { put(b); }; $('.tiles', root).appendChild(b); }); }
    draw(); view();
  }
  function draw() {
    var k = 0, big = letters.length; $('.slots', root).className = 'slots' + (big > 18 ? ' s3' : big > 12 ? ' s2' : '');
    $('.slots', root).innerHTML = item.ans.split(' ').map(function (w) { return '<div>' + w.split('').map(function () { var i = k++; return '<span class="pickable' + (slots[i] ? ' f' : '') + (shown[i] ? ' lock' : '') + '" data-i="' + i + '">' + (slots[i] ? up(slots[i].l) : '') + '</span>'; }).join('') + '</div>'; }).join('');
    $$('.slots span', root).forEach(function (s) { s.onclick = function () { var i = +s.dataset.i; if (done || shown[i] || !slots[i]) return; if (slots[i].b) slots[i].b.style.visibility = ''; slots[i] = ''; draw(); }; });
  }
  function put(b) { if (done) return; var i = slots.indexOf(''); if (i < 0) return; slots[i] = { l: b.dataset.l, b: b }; b.style.visibility = 'hidden'; draw(); check(); }
  function check() {
    if (slots.indexOf('') >= 0) return; if (slots.map(function (s) { return s.l; }).join('') === letters.join('')) { win(null); return; }
    A.bad(); $('.slots', root).classList.add('shake'); after(900, function () { if (done) return; slots.forEach(function (s, i) { if (s && !shown[i]) { if (s.b) s.b.style.visibility = ''; slots[i] = ''; } }); draw(); });
  }
  function open1() {
    if (done) return; var free = letters.map(function (_, i) { return i; }).filter(function (i) { return !shown[i]; }); if (free.length < 2) { reveal(); return; } var i = tab === 'scramble' ? free[0] : pick(free);
    if (tab === 'scramble') { slots.forEach(function (s, j) { if (s && !shown[j]) { if (s.b) s.b.style.visibility = ''; slots[j] = ''; } }); var b = $$('.tile', root).filter(function (x) { return x.dataset.l === letters[i] && x.style.visibility !== 'hidden'; })[0]; if (b) b.style.visibility = 'hidden'; }
    slots[i] = { l: letters[i] }; shown[i] = 1; A.pop(); draw();
  }
  function reveal() { if (done) return; done = true; letters.forEach(function (l, i) { slots[i] = { l: l }; shown[i] = 1; }); $$('.tile', root).forEach(function (b) { b.style.visibility = 'hidden'; }); draw(); A.flip(); judge(); view(); }
  function win(t) { done = false; reveal(); A.win(); FX.confetti(130); if (t) add(t); }
  function add(t) { if (solved) return; solved = true; score[t]++; $('.sc.' + t + ' em', root).textContent = score[t]; $('.bz', root).innerHTML = '<b class="yay">+1 điểm cho ' + (t === 'blue' ? 'ĐỘI XANH' : 'ĐỘI ĐỎ') + '!</b>'; }
  function judge() {
    var z = $('.bz', root); if (solved) return;
    if (buzzed && !done) { z.innerHTML = face(buzzed) + '<b>' + esc(buzzed.name) + ' trả lời!</b><button class="btn small green y">✔ Đúng</button><button class="btn small pink n">✘ Sai</button>'; $('.y', z).onclick = function () { var p = buzzed; buzz(p, 'win', 'Chính xác!'); win(p.team); }; $('.n', z).onclick = function () { A.bad(); buzz(buzzed, 'no'); buzzed = null; judge(); view(); }; $('.y', z).focus(); return; }
    if (done) { z.innerHTML = '<b>Đội nào đoán đúng?</b><button class="btn small blue y1">Đội Xanh +1</button><button class="btn small red y2">Đội Đỏ +1</button>'; $('.y1', z).onclick = function () { add('blue'); A.good(); }; $('.y2', z).onclick = function () { add('red'); A.good(); }; return; }
    z.innerHTML = phones().length ? '<b>📱 Bấm chuông trên điện thoại để giành quyền trả lời</b>' : '<b>Ai đoán ra thì giơ tay thật nhanh!</b>';
  }
  function view() { if (!done || !solved) judge(); setView(function (p) { return { k: 'king', on: !done && !buzzed, mine: buzzed === p, who: buzzed ? buzzed.name : '' }; }); }
  GAMES.push({ id: 'king', name: 'Vua Tiếng Việt', desc: 'Xâu chuỗi, đuổi hình bắt chữ', start: function (r) { root = r; score = { blue: 0, red: 0 }; decks = { rebus: Bank.smart('rebus-' + S.mode, D.REBUS[S.mode]), scramble: Bank.smart('scramble-' + S.mode, D.SCRAMBLE[S.mode]) }; begin(); tool('↻ Xóa điểm', function () { score = { blue: 0, red: 0 }; begin(); }); },
    msg: function (p, d) { if (d.t === 'buzz' && !done && !buzzed) { buzzed = p; A.buzz(); buzz(p, 'ok'); view(); } } });
})();

GAMES.forEach(function (g) {
  var b = el('<button class="card btn c-' + g.id + '"><span class="ic">' + ART.icons[g.id]() + '</span><b>' + g.name + '</b><i>' + g.desc + '</i></button>');
  b.onclick = function () { play(g); }; $('.grid').appendChild(b);
});
GAMES.forEach(function (g) { if (g.card) g.card(); }); rebuild(); drawNet();
window.PARTY = { S: S, crew: crew, play: play, games: GAMES, net: net, setRoster: setRoster, Bank: Bank, rebuild: rebuild, Say: Say, get players() { return players; } };
})();
