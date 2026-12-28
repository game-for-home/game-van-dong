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
  roster: store.get('roster', []), classOn: false, manual: [], view: null, game: null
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
  if (k === 461 || k === 27) { e.preventDefault(); back(); return; }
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
  if (S.game) goLobby();
}
// Nút Back của trình duyệt tivi: quay về sảnh thay vì rời trang
history.replaceState({ d: 0 }, ''); history.pushState({ d: 1 }, '');
addEventListener('popstate', function () { if (S.game || $('#modals .modal')) { back(); history.pushState({ d: 1 }, ''); } });

// ================================================================ Người chơi
var cache = {};
function makePlayer(id, o) { var p = cache[id] || (cache[id] = { id: id }); for (var k in o) p[k] = o[k]; return p; }
var players = [];
function rebuild() {
  var list = [], linked = {};
  net.players.forEach(function (q) { var h = q.hello || {}; if (h.ok && h.sid && S.classOn && !linked[h.sid]) linked[h.sid] = q; });
  if (S.classOn) S.roster.forEach(function (r) {
    var q = linked[r.id], h = q ? q.hello : null;
    list.push(makePlayer('c' + r.id, { num: r.id, name: r.name, label: pad(r.id) + '. ' + r.name, avatar: h && avatar(h.avatar) || D.AVATARS[(r.id - 1) % D.AVATARS.length], team: h && h.team || (r.id % 2 ? 'blue' : 'red'), slot: q ? q.slot : -1, online: q ? q.online : false, star: r.id === D.BIRTHDAY_ID }));
  });
  net.players.forEach(function (q) {
    var h = q.hello || {}; if (!h.ok || linked[h.sid] === q) return;
    var nm = String(h.name || 'Khách').replace(/\s+/g, ' ').trim().slice(0, 14) || 'Khách';
    list.push(makePlayer('g' + q.id, { num: 0, name: nm, label: nm, avatar: avatar(h.avatar) || '🐯', team: h.team === 'red' ? 'red' : 'blue', slot: q.slot, online: q.online, star: false }));
  });
  S.manual.forEach(function (m) { list.push(makePlayer(m.id, { num: 0, name: m.name, label: m.name, avatar: m.avatar, team: m.team, slot: -1, online: false, star: false })); });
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
net.on('ready', drawQR); net.on('status', drawNet);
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

// ================================================================ Sảnh chờ
var GAMES = [], TIMERS = [];
$('#lobby').innerHTML =
  '<div class="lt"><div class="logo"><span>ĐẤU TRƯỜNG</span><b>TIỆC VUI</b></div>' +
  '<div class="modes"><button class="mode btn" data-m="family"><b>👨‍👩‍👧 TIỆC GIA ĐÌNH &amp; LỚP 1A2</b><i>Trò chơi cho bé 6 tuổi và cả nhà</i></button><button class="mode btn" data-m="friends"><b>🥳 TIỆC HỘI BẠN BÈ</b><i>Câu đố và thử thách cho người lớn</i></button></div></div>' +
  '<button class="eng btn"><span></span></button><div class="grid"></div>' +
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
  $('.wh b').textContent = n ? n + ' người chơi' + (ph ? ' · 📱 ' + ph : '') : 'Chưa có ai trong sảnh';
  $('.chips').className = 'chips' + (n > 32 ? ' many' : n > 14 ? '' : ' few');
  $('.chips').innerHTML = players.map(function (p) { return '<div class="chip ' + p.team + (p.slot >= 0 && !p.online ? ' off' : '') + '">' + face(p) + '<span>' + esc(p.label) + '</span>' + (p.slot >= 0 ? '<i>📱</i>' : '') + '</div>'; }).join('') || '<p class="none">Quét mã QR, nạp danh sách lớp hoặc bấm Thêm tên.<br>Chưa có ai thì 8 bạn thú sẽ vào chơi cùng!</p>';
  $('.load').innerHTML = S.classOn ? '✅ ĐÃ NẠP LỚP 1A2 (' + S.roster.length + ' BẠN)' : '🎒 NẠP DANH SÁCH LỚP 1A2 (' + (S.roster.length || 28) + ' BẠN)';
}
$('.load').onclick = function () {
  if (S.classOn) { classMenu(); return; }
  if (S.roster.length) { S.classOn = true; rebuild(); sendInfo(); A.win(); FX.confetti(90); toast('Đã nạp ' + S.roster.length + ' bạn vào sảnh!'); return; }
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
// ================================================================ 1. Tiệc 28 cupcake
(function () {
  var opened = {}, root, busy;
  function gifts() { var a = store.get('gifts-' + S.mode, null) || D.GIFTS[S.mode]; return a; }
  function owner(i) { return players.filter(function (p) { return p.num === i; })[0]; }
  function draw() {
    root.innerHTML = '<div class="cakes"></div>';
    for (var i = 1; i <= 28; i++) (function (i) {
      var p = owner(i), star = i === D.BIRTHDAY_ID;
      var c = el('<div class="cake pickable' + (opened[i] ? ' eaten' : '') + (star ? ' star' : '') + '" tabindex="0" style="animation-delay:' + (i % 7) * 60 + 'ms">' + ART.cupcake(star ? '#ff5fa8' : COLORS[(i * 3) % 8], i, star) + '<span>' + (p ? (star ? '👑 ' : '') + esc(p.name) : 'Bánh số ' + i) + '</span></div>');
      c.dataset.i = i; c.onclick = function () { open(i); }; $('.cakes', root).appendChild(c);
    })(i);
    view();
  }
  function view() { setView(function (p) { return { k: 'cup', mine: p.num && p.num <= 28 && !opened[p.num] ? p.num : 0 }; }); }
  function open(i) {
    if (busy) return; busy = true; var c = $('[data-i="' + i + '"]', root), p = owner(i), text = String(gifts()[i - 1] || '🎁 Quà bí mật'), first = !opened[i]; opened[i] = 1;
    c.classList.add('shake'); A.tone(300, 0, .5, 'sine', .2, 900);
    after(520, function () {
      busy = false; c.classList.remove('shake'); c.classList.add('eaten'); A.pop(); if (first) view();
      if (i === D.BIRTHDAY_ID) return birthday(p, text);
      FX.confetti(70); buzz(p, 'win', text); after(120, A.good);
      modal({ cls: 'gift', html: '<div class="art">' + ART.cupcake(COLORS[(i * 3) % 8], i) + '</div><h3>' + (p ? esc(p.name) : 'Bánh số ' + i) + '</h3><div class="msg">' + esc(text) + '</div>', buttons: [['Tuyệt vời!', 'yellow']] });
    });
  }
  function birthday(p, text) {
    var sec = A.birthday() || 12; FX.confetti(200); FX.fireworks(Math.max(sec, 11)); buzz(p, 'win', 'CHÚC MỪNG SINH NHẬT!');
    setTimeout(function () { FX.confetti(160); }, 5000);
    modal({ cls: 'bday', html: '<div class="art">' + ART.cupcake('#ff5fa8', D.BIRTHDAY_ID, true) + '</div><h1>CHÚC MỪNG SINH NHẬT<br><b>CÔNG CHÚA' + (p ? ' ' + esc(up(p.name)) : '') + '!</b></h1><p>🎵 Happy Birthday to You 🎵</p><div class="msg">' + esc(text) + '</div>', buttons: [['Cảm ơn cả nhà! 💖', 'yellow'], ['Hát lại', 'pink', function () { FX.fireworks(A.birthday() || 12); return true; }]] });
  }
  function settings() {
    var g = gifts(), m = modal({ cls: 'huge', x: 1, onclose: function () { inbox = null; sendInfo(); }, html: '<h3>Quà và thử thách trong 28 chiếc bánh</h3><p>Lưu trong máy này. Gõ trên điện thoại cho nhanh: ở màn hình chờ, bấm <u>Gửi quà 28 bánh</u>, mỗi dòng một ô.</p><div class="set">' +
      g.map(function (t, i) { return '<label><b>' + (i + 1) + '</b><input maxlength="120" value="' + esc(t) + '"></label>'; }).join('') + '</div>', buttons: [
      ['Lưu lại', 'yellow', function () { store.set('gifts-' + S.mode, $$('.set input', m).map(function (x) { return x.value.trim(); })); toast('Đã lưu quà'); }],
      ['Trả về mẫu có sẵn', 'cyan', function () { $$('.set input', m).forEach(function (x, i) { x.value = D.GIFTS[S.mode][i]; }); return true; }]] });
    inbox = { kind: 'gifts', take: function (t) {
      var a = t.split(/\r?\n/).map(function (s) { return s.replace(/^\s*\d+\s*[.):]\s*/, '').trim().slice(0, 120); }).filter(Boolean).slice(0, 28);
      $$('.set input', m).forEach(function (x, i) { if (a[i]) x.value = a[i]; }); toast('Điện thoại vừa gửi ' + a.length + ' ô quà, bấm Lưu lại nhé', 5000); return 'Tivi đã nhận ' + a.length + ' ô. Bấm Lưu lại trên tivi.';
    } }; sendInfo();
  }
  GAMES.push({ id: 'cup', name: 'Tiệc 28 cupcake', desc: 'Mở bánh, nhận quà bí ẩn', start: function (r) {
    root = r; busy = false; draw(); tool('↻ Làm mẻ bánh mới', function () { opened = {}; draw(); }); tool('⚙️', settings, 'violet');
  }, msg: function (p, d) { if (d.t === 'cup' && p.num && !opened[p.num] && !$('#modals .modal')) open(p.num); } });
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
  var root, pos, st, topic = 'all', over, vocab = [], quiz;
  Object.keys(D.VOCAB).forEach(function (k) { D.VOCAB[k].forEach(function (w) { vocab.push({ e: w[0], en: w[1], vi: w[2], g: k }); }); });
  var TOPICS = { all: '🎲 Trộn tất cả', en: '🔤 Tiếng Anh', math: '🔢 Toán', viet: '📚 Tiếng Việt', quiz: '💡 Đố vui' };
  function topics() { return S.mode === 'friends' ? ['all', 'quiz', 'math'] : ['all'].concat(eng() ? ['en'] : [], ['math', 'viet', 'quiz']); }
  function mk(text, right, wrongs, o) { var a = shuffle([right].concat(wrongs)); return Object.assign({ q: text, a: a, k: a.indexOf(right) }, o); }
  function nums(n, lo) { var s = {}, a = []; while (a.length < 3) { var v = n + (R(2) ? 1 : -1) * (1 + R(n > 30 ? 12 : 3)); if (v >= (lo || 0) && v !== n && !s[v]) { s[v] = 1; a.push(v); } } return a.map(String); }
  var bag; function words() { return bag(); }
  var MAKE = {
    en: function () {
      var w = words(), o = shuffle(vocab.filter(function (x) { return x.g === w.g && x.en !== w.en; })).slice(0, 3);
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
    root.innerHTML = '<div class="tugmenu panel"><div class="art">' + ART.icons.tug() + '</div><h1>Chọn chủ đề câu hỏi</h1><div class="tp">' + topics().map(function (t) { return '<button class="btn ' + (t === topic ? 'yellow' : 'cyan') + '" data-t="' + t + '">' + TOPICS[t] + '</button>'; }).join('') + '</div><p>Trả lời đúng thì kéo dây một nấc. Kéo lệch 5 nấc là thắng!</p><p class="ks">📱 Điện thoại thành 4 nút lớn · 🖱️ Bấm thẳng trên màn hình · ⌨️ Đội Xanh 1-4, Đội Đỏ 7-0</p></div>';
    $$('[data-t]', root).forEach(function (b) { b.onclick = function () { topic = b.dataset.t; begin(); }; }); $('.yellow', root).focus();
  }
  function begin() {
    pos = 0; over = false; st = { blue: { n: 0, ok: 0 }, red: { n: 0, ok: 0 } }; var c = crew();
    function side(t, nm) { var m = c.filter(function (p) { return p.team === t; }); return '<section class="' + t + '"><div class="th"><b>' + nm + '</b><span>' + m.slice(0, 9).map(function (p) { return p.avatar; }).join('') + (m.length > 9 ? ' +' + (m.length - 9) : '') + '</span><em>0</em></div><div class="q"></div><div class="as"></div></section>'; }
    var marks = ''; for (var i = -5; i <= 5; i++) marks += '<i class="' + (i < 0 ? 'b' : i > 0 ? 'r' : 'c') + '" style="left:' + (960 + i * 90 - 14) + 'px"></i>';
    root.innerHTML = '<div class="field"><div class="cl"></div>' + marks + '<div class="mud"></div><svg class="rope" viewBox="0 0 2600 330"><path d="M-400 178q850 10 1700 4t1700-4" stroke="#8a5a24" stroke-width="20" fill="none"/><path d="M-400 178q850 10 1700 4t1700-4" stroke="#e0ad62" stroke-width="13" stroke-dasharray="22 7" fill="none"/><path d="M1300 174v88l-54-24z" fill="#ffd23f" stroke="#fff" stroke-width="4"/>' +
      [0, 1, 2].map(function (i) { var h = ['#3a2417', '#1d1a2b', '#6b3b1a'], g = i === 1; return '<g class="k" transform="translate(' + (980 - i * 175) + ' 92)">' + ART.kid('#2f7bff', h[i], g) + '</g><g class="k" transform="translate(' + (1620 + i * 175) + ' 92) scale(-1 1)">' + ART.kid('#ff4b4b', h[2 - i], !g) + '</g>'; }).join('') + '</svg></div><div class="split">' + side('blue', 'ĐỘI XANH') + side('red', 'ĐỘI ĐỎ') + '</div>';
    move(); countdown(function () { A.whistle(); next('blue'); next('red'); });
    setView(function () { return { k: 'tug', wait: 1 }; });
  }
  function move() { $('.rope', root).style.transform = 'translate3d(' + (-340 + pos * 90) + 'px,0,0)'; }
  function next(t) {
    if (over) return; var s = st[t], ks = topics().filter(function (k) { return k !== 'all'; }), kind = topic === 'all' ? pick(eng() ? ks.concat('en') : ks) : topic; s.n++; s.q = MAKE[kind](); s.bad = {}; s.lock = {}; s.open = true;
    var x = $('section.' + t, root); $('.q', x).innerHTML = s.q.q; $('.q', x).className = 'q' + (s.q.plain.length > 44 ? ' long' : '');
    $('.as', x).innerHTML = ''; s.q.a.forEach(function (a, i) { var b = el('<button class="btn a' + i + (s.q.emo ? ' emo' : '') + (String(a).length > 14 ? ' long' : '') + '"><u>' + 'ABCD'[i] + '</u><span>' + esc(a) + '</span></button>'); b.onclick = function () { answer(t, i, null); }; $('.as', x).appendChild(b); });
    if (s.q.say) Say.en(s.q.say, t); teamView(t);
  }
  function vf(p) { var s = st[p.team]; return s.q ? { k: 'tug', q: s.q.plain, a: s.q.a, n: s.n, bad: Object.keys(s.bad).map(Number), open: s.open, emo: s.q.emo } : { k: 'tug', wait: 1 }; }
  function teamView(t) { S.view = vf; phones().forEach(function (p) { if (p.team === t) sendView(p.slot); }); }
  function answer(t, i, p) {
    var s = st[t], who = p ? p.id : 'tv', now = performance.now(); if (over || !s.open || s.bad[i] || s.lock[who] > now) return;
    var b = $$('section.' + t + ' .as .btn', root);
    if (i === s.q.k) {
      s.open = false; s.ok++; $('section.' + t + ' .th em', root).textContent = s.ok; b[i].classList.add('ok'); A.good(); A.pull(); buzz(p, 'ok'); if (s.q.after) Say.en(s.q.after, t);
      pos += t === 'blue' ? -1 : 1; move(); $('.rope', root).classList.remove('tug'); void $('.rope', root).getBoundingClientRect(); $('.rope', root).classList.add('tug');
      if (s.q.tip) $('section.' + t + ' .q', root).innerHTML = '<span class="tip">✅ ' + esc(s.q.tip) + '</span>';
      if (Math.abs(pos) >= 5) { win(t); return; } teamView(t); after(s.q.tip ? 1500 : 900, function () { next(t); });
    } else {
      s.bad[i] = 1; s.lock[who] = now + 2000; b[i].classList.add('no'); A.bad(); buzz(p, 'no');
      var end = Object.keys(s.bad).length >= 2; if (end) { s.open = false; b[s.q.k].classList.add('ok'); } teamView(t); if (end) after(1700, function () { next(t); });
    }
  }
  function win(t) {
    over = true; A.win(); FX.confetti(220); FX.fireworks(3); phones().forEach(function (p) { buzz(p, p.team === t ? 'win' : 'lose', p.team === t ? 'Đội mình thắng rồi!' : 'Suýt nữa thì thắng!'); }); setView(null);
    after(900, function () { var g; modal({ cls: 'gift win-' + t, html: '<div class="hero">🏆</div><h3>Chiến thắng thuộc về</h3><h1>' + (t === 'blue' ? 'ĐỘI XANH!' : 'ĐỘI ĐỎ!') + '</h1><p>Đội Xanh ' + st.blue.ok + ' câu đúng · Đội Đỏ ' + st.red.ok + ' câu đúng</p>', buttons: [['Đấu lại', 'yellow', function () { g = 1; begin(); }], ['Đổi chủ đề', 'cyan', function () { g = 1; menu(); }]], onclose: function () { if (!g && S.game) after(0, function () { if (!g) menu(); }); } }); });
  }
  GAMES.push({ id: 'tug', name: 'Kéo co tri thức', desc: 'Hai đội đấu trí cùng lúc', start: function (r) {
    root = r; bag = deck(vocab); quiz = { viet: deck(D.QUIZ.viet), kids: deck(D.QUIZ.kids), friends: deck(D.QUIZ.friends) }; menu(); tool('↻ Chọn chủ đề', menu);
  }, msg: function (p, d) { if (d.t === 'ans' && st && !over && d.n === st[p.team].n) answer(p.team, d.i | 0, p); },
    key: function (e) { if (over || !st) return; var k = e.keyCode - 48; if (k >= 1 && k <= 4) { answer('blue', k - 1); return true; } if (k >= 7 && k <= 9) { answer('red', k - 7); return true; } if (k === 0) { answer('red', 3); return true; } } });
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
    clearTimers(); run = false; ring = shuffle(crew()).slice(0, 28); at = 0; booms = {}; root.innerHTML = '<div class="ring"></div><div class="mid"><div class="bomb">' + ART.bomb + '</div></div><div class="word panel"></div>'; seats(); prep();
  }
  function seats() {
    var n = ring.length, sz = n > 20 ? 'xs' : n > 12 ? 'sm' : '';
    $('.ring', root).innerHTML = ring.map(function (p, i) { var a = -Math.PI / 2 + i / n * 6.2832, x = 960 + Math.cos(a) * 810, y = 455 + Math.sin(a) * 400; return '<div class="seat ' + sz + (i === at ? ' on' : '') + '" style="left:' + x + 'px;top:' + y + 'px">' + face(p) + '<b>' + esc(p.name) + (booms[p.id] ? ' ' + new Array(Math.min(3, booms[p.id]) + 1).join('💥') : '') + '</b></div>'; }).join('');
  }
  function mark() { $$('.seat', root).forEach(function (s, i) { s.classList.toggle('on', i === at); }); }
  function view() { setView(function (p) { return { k: 'bomb', run: run, mine: run && p === ring[at], n: at, who: ring[at].name, word: $('.word h1', root) ? $('.word h1', root).textContent : '' }; }); }
  function prep() {
    run = false; $('.bomb', root).className = 'bomb'; $('.word', root).innerHTML = '<div class="tp"><button class="btn ' + (way === 'chain' ? 'yellow' : 'cyan') + '" data-w="chain">🔗 Nối từ</button><button class="btn ' + (way === 'topic' ? 'yellow' : 'cyan') + '" data-w="topic">🎯 Kể theo chủ đề</button></div><p>' + (way === 'chain' ? 'Đọc từ mới bắt đầu bằng tiếng cuối của từ trước, ví dụ: <b>hoa hồng ➜ hồng hào</b>' : 'Kể một từ đúng chủ đề, không nhắc lại từ đã nói') + '</p><button class="btn pink go">🧨 CHÂM NGÒI!</button>';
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
    done = false; solved = false; buzzed = null; hinted = false; clearTimers(); var x = decks[tab](); item = tab === 'rebus' ? { ans: x[1], hint: x[2], pic: x[0] } : { ans: x[0], hint: x[1] }; letters = item.ans.replace(/ /g, '').split('');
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
  GAMES.push({ id: 'king', name: 'Vua Tiếng Việt', desc: 'Xâu chuỗi, đuổi hình bắt chữ', start: function (r) { root = r; score = { blue: 0, red: 0 }; decks = { rebus: deck(D.REBUS[S.mode]), scramble: deck(D.SCRAMBLE[S.mode]) }; begin(); tool('↻ Xóa điểm', function () { score = { blue: 0, red: 0 }; begin(); }); },
    msg: function (p, d) { if (d.t === 'buzz' && !done && !buzzed) { buzzed = p; A.buzz(); buzz(p, 'ok'); view(); } } });
})();

GAMES.forEach(function (g) {
  var b = el('<button class="card btn c-' + g.id + '"><span class="ic">' + ART.icons[g.id]() + '</span><b>' + g.name + '</b><i>' + g.desc + '</i></button>');
  b.onclick = function () { play(g); }; $('.grid').appendChild(b);
});
rebuild(); drawNet();
window.PARTY = { S: S, crew: crew, play: play, games: GAMES, net: net, setRoster: setRoster, Say: Say, get players() { return players; } };
})();
