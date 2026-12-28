/* Hàm vẽ dùng chung và 4 thú cưng. Viết cho Chromium 79 (tivi LG 2021). */
(function () {
'use strict';
var G = window.G = window.G || {};
var TAU = Math.PI * 2;
G.TAU = TAU;
G.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
G.lerp = function (a, b, t) { return a + (b - a) * t; };
G.rnd = function (a, b) { return a + Math.random() * (b - a); };
G.pick = function (a) { return a[Math.floor(Math.random() * a.length)]; };
G.easeOut = function (t) { return 1 - Math.pow(1 - G.clamp(t, 0, 1), 3); };
G.back = function (t) { t = G.clamp(t, 0, 1) - 1; return 1 + 2.7 * t * t * t + 1.7 * t * t; };

var shadeCache = {};
/* sáng lên (k > 0) hoặc tối đi (k < 0) */
G.shade = function (hex, k) {
  var key = hex + k; if (shadeCache[key]) return shadeCache[key];
  var n = parseInt(hex.slice(1), 16), c = [n >> 16, n >> 8 & 255, n & 255];
  c = c.map(function (v) { return Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)); });
  return (shadeCache[key] = 'rgb(' + c.join(',') + ')');
};
var shade = G.shade;

G.rr = function (c, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
};
G.el = function (c, x, y, rx, ry, rot) { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, TAU); };
G.text = function (c, s, x, y, size, o) {
  o = o || {}; c.font = '700 ' + size + 'px "Baloo 2", sans-serif';
  c.textAlign = o.align || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  if (o.stroke) { c.lineWidth = o.w || size * 0.2; c.strokeStyle = o.stroke; c.strokeText(s, x, y + size * 0.06); }
  c.fillStyle = o.fill || '#fff'; c.fillText(s, x, y + size * 0.06);
};
G.pill = function (c, x, y, w, h, col) {
  c.fillStyle = 'rgba(30,20,60,.25)'; G.rr(c, x, y + 5, w, h, h / 2); c.fill();
  c.fillStyle = col; G.rr(c, x, y, w, h, h / 2); c.fill();
};
G.layer = function (w, h, fn, k) {
  k = k || 1; var cv = document.createElement('canvas'); cv.width = Math.round(w * k); cv.height = Math.round(h * k);
  var c = cv.getContext('2d'); c.scale(k, k); fn(c); cv.w = w; cv.h = h; return cv;
};

/* ---------- Thú cưng ---------- */
G.PETS = {
  tho: { ten: 'Thỏ Trắng', da: '#ffffff', nhat: '#ffffff', tai: '#ffb3c7', vien: '#a9a4c9', ao: '#2f86ff', aoTen: 'xanh dương' },
  gau: { ten: 'Gấu Trúc', da: '#ffffff', nhat: '#ffffff', tai: '#33304a', vien: '#8f8aa8', ao: '#1fb35b', aoTen: 'xanh lá' },
  cao: { ten: 'Cáo Cam', da: '#ff9238', nhat: '#fff4e2', tai: '#5b3226', vien: '#b4551a', ao: '#8a4dff', aoTen: 'tím' },
  meo: { ten: 'Mèo Hồng', da: '#ffa9cb', nhat: '#fff0f6', tai: '#ff6fa5', vien: '#c9598a', ao: '#ffae00', aoTen: 'vàng' }
};
G.PET_IDS = ['tho', 'gau', 'cao', 'meo'];

function fillStroke(c, fill, line, w) { c.fillStyle = fill; c.fill(); c.lineWidth = w || 4; c.strokeStyle = line; c.stroke(); }
function furGrad(c, col, x, y, r) {
  var g = c.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.1, x, y, r * 1.15);
  if (col === '#ffffff') { g.addColorStop(0, '#ffffff'); g.addColorStop(0.65, '#fbfaff'); g.addColorStop(1, '#d9d6f0'); }
  else { g.addColorStop(0, shade(col, 0.28)); g.addColorStop(0.6, col); g.addColorStop(1, shade(col, -0.14)); }
  return g;
}
function ear(c, kind, side, flop) {
  var P = G.PETS[kind]; c.save();
  if (kind === 'tho') {
    c.translate(side * 23, -42); c.rotate(side * 0.16 - flop * (side < 0 ? 0.9 : 0.65));
    G.el(c, 0, -40, 16, 46); fillStroke(c, furGrad(c, P.da, 0, -40, 44), P.vien);
    G.el(c, 0, -38, 8, 32); c.fillStyle = P.tai; c.fill();
  } else if (kind === 'gau') {
    G.el(c, side * 45, -40, 20, 20); fillStroke(c, P.tai, '#201d33');
    G.el(c, side * 45, -40, 10, 10); c.fillStyle = '#4d4869'; c.fill();
  } else {
    var h = kind === 'cao' ? 50 : 42;
    c.translate(side * 36, -34); c.rotate(side * 0.32 - flop * 0.25);
    c.beginPath(); c.moveTo(-23, 8); c.quadraticCurveTo(-13, -h * 0.75, -3, -h); c.quadraticCurveTo(0, -h - 5, 4, -h); c.quadraticCurveTo(16, -h * 0.7, 23, 8); c.closePath();
    fillStroke(c, P.da, P.vien);
    c.beginPath(); c.moveTo(-12, 4); c.quadraticCurveTo(-6, -h * 0.55, 0, -h * 0.72); c.quadraticCurveTo(8, -h * 0.5, 12, 4); c.closePath();
    c.fillStyle = P.tai; c.fill();
  }
  c.restore();
}
/* Đầu, tâm (0,0), bán kính khoảng 60. o: mat, mieng, quay, flop, mu, kinh, mau */
G.head = function (c, kind, o) {
  o = o || {}; var P = G.PETS[kind], q = (o.quay === undefined ? 1 : o.quay) * 13, mau = o.mau || P.ao, flop = o.flop || 0, s;
  ear(c, kind, -1, flop); ear(c, kind, 1, flop);
  if (o.bang !== false && !o.mu) {                         // đuôi băng đô bay phía sau
    var w = Math.sin((o.t || 0) * 11) * 6 * (0.3 + flop);
    c.strokeStyle = shade(mau, -0.15); c.lineWidth = 11; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-56, -20); c.quadraticCurveTo(-76, -22 + w, -92, -8 + 14 * (1 - flop) + w); c.stroke();
    c.beginPath(); c.moveTo(-56, -18); c.quadraticCurveTo(-70, -8 - w, -82, 12 + 10 * (1 - flop) - w); c.stroke();
  }
  G.el(c, 0, 0, 63, 55); fillStroke(c, furGrad(c, P.da, 0, 0, 62), P.vien, 4.5);
  c.save(); G.el(c, 0, 0, 61, 53); c.clip();
  if (kind === 'cao') {
    c.fillStyle = P.nhat;
    G.el(c, -34 + q, 32, 38, 30, 0.5); c.fill(); G.el(c, 34 + q, 32, 38, 30, -0.5); c.fill();
  } else if (kind === 'gau') {
    c.fillStyle = '#3a3654';
    G.el(c, -25 + q, 4, 18, 22, 0.45); c.fill(); G.el(c, 25 + q, 4, 18, 22, -0.45); c.fill();
  } else if (kind === 'meo') {
    c.fillStyle = P.nhat; G.el(c, q, 30, 32, 22); c.fill();
    c.fillStyle = P.tai; [-1, 0, 1].forEach(function (i) { G.el(c, q * 0.6 + i * 13, -48 + Math.abs(i) * 3, 4, 13); c.fill(); });
  }
  if (o.mu) {                                              // mũ bơi
    c.fillStyle = mau; c.beginPath(); c.ellipse(0, -8, 66, 60, 0, Math.PI, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(-70, -16, 140, 7);
    c.fillStyle = 'rgba(255,255,255,.28)'; G.el(c, -22, -36, 20, 10, -0.4); c.fill();
  } else if (o.bang !== false) {                           // băng đô thể thao
    c.lineWidth = 15; c.strokeStyle = mau; c.beginPath(); c.ellipse(0, -62, 82, 40, 0, 0.1, Math.PI - 0.1); c.stroke();
    c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.ellipse(0, -62, 82, 40, 0, 0.1, Math.PI - 0.1); c.stroke();
  }
  c.restore();
  var pink = kind === 'meo' ? '#ff6d9d' : '#ff8fae';
  c.globalAlpha *= 0.5; c.fillStyle = pink; G.el(c, -40 + q, 20, 10, 7); c.fill(); G.el(c, 40 + q * 0.8, 20, 10, 7); c.fill(); c.globalAlpha *= 2;
  var mat = o.mat || 'mo', dark = '#2a2042', line = kind === 'gau' ? '#ffffff' : dark, ex = 23, ey = 4;
  for (s = -1; s <= 1; s += 2) {
    var x = s * ex + q;
    c.lineCap = 'round'; c.lineWidth = 5.5; c.strokeStyle = line;
    if (mat === 'cuoi') { c.beginPath(); c.arc(x, ey + 5, 9, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
    else if (mat === 'nham') { c.beginPath(); c.moveTo(x - 9, ey + 2); c.lineTo(x + 9, ey + 2); c.stroke(); }
    else if (mat === 'choang') { c.lineWidth = 4.5; c.beginPath(); c.moveTo(x - 7, ey - 6); c.lineTo(x + 7, ey + 8); c.moveTo(x + 7, ey - 6); c.lineTo(x - 7, ey + 8); c.stroke(); }
    else {
      if (kind === 'gau') { c.fillStyle = '#fff'; G.el(c, x, ey, 10.5, 12.5); c.fill(); }
      c.fillStyle = dark; G.el(c, x + 1, ey, 8.5, 11); c.fill();
      c.fillStyle = '#fff'; G.el(c, x - 1.5, ey - 4, 3.6, 4); c.fill(); G.el(c, x + 4, ey + 5, 1.8, 1.8); c.fill();
      if (mat === 'quyet') { c.strokeStyle = kind === 'gau' ? '#3a3654' : dark; c.lineWidth = 5; c.beginPath(); c.moveTo(x - s * 9 - 1, ey - 13); c.lineTo(x + s * 9, ey - 18); c.stroke(); }
    }
  }
  if (o.kinh) {
    c.lineWidth = 5; c.strokeStyle = '#263055'; c.fillStyle = 'rgba(120,220,255,.45)';
    for (s = -1; s <= 1; s += 2) { G.el(c, s * ex + q, ey, 17, 15); c.fill(); c.stroke(); }
  }
  c.fillStyle = kind === 'cao' || kind === 'gau' ? '#3a2436' : '#ff6d94'; G.el(c, q * 1.25, 18, 6.5, 4.6); c.fill();
  c.strokeStyle = '#4a2f4c'; c.lineWidth = 3.4; c.lineCap = 'round';
  if (o.mieng === 'ha') {
    c.beginPath(); c.moveTo(q * 1.25 - 13, 25); c.quadraticCurveTo(q * 1.25, 28, q * 1.25 + 13, 25); c.quadraticCurveTo(q * 1.25 + 9, 45, q * 1.25, 45); c.quadraticCurveTo(q * 1.25 - 9, 45, q * 1.25 - 13, 25); c.closePath();
    c.fillStyle = '#8e2546'; c.fill(); c.save(); c.clip(); c.fillStyle = '#ff7f98'; G.el(c, q * 1.25, 43, 9, 7); c.fill(); c.restore(); c.stroke();
  } else if (o.mieng === 'o') { G.el(c, q * 1.25, 32, 6, 7); c.fillStyle = '#8e2546'; c.fill(); c.stroke(); }
  else { c.beginPath(); c.arc(q * 1.25 - 7, 24, 7, 0.1, Math.PI - 0.3); c.stroke(); c.beginPath(); c.arc(q * 1.25 + 7, 24, 7, 0.3, Math.PI - 0.1); c.stroke(); }
  if (kind === 'meo') {
    c.strokeStyle = 'rgba(150,60,100,.55)'; c.lineWidth = 2.6; c.beginPath();
    c.moveTo(-44 + q, 27); c.lineTo(-68 + q * 0.4, 23); c.moveTo(-44 + q, 33); c.lineTo(-66 + q * 0.4, 37);
    c.moveTo(44 + q * 0.6, 27); c.lineTo(68, 23); c.moveTo(44 + q * 0.6, 33); c.lineTo(66, 37); c.stroke();
  }
};
/* chi hai đốt; góc 0 là thẳng xuống, dương là về phía trước */
function limb(c, x, y, a1, l1, a2, l2, w, col, line, end) {
  var x1 = x + Math.sin(a1) * l1, y1 = y + Math.cos(a1) * l1, x2 = x1 + Math.sin(a2) * l2, y2 = y1 + Math.cos(a2) * l2;
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(x, y); c.lineTo(x1, y1); c.lineTo(x2, y2);
  c.lineWidth = w + 7; c.strokeStyle = line; c.stroke(); c.lineWidth = w; c.strokeStyle = col; c.stroke();
  if (end) {
    c.save(); c.translate(x2, y2); c.rotate(-a2);
    G.el(c, 6, 5, w * 0.92, w * 0.6); fillStroke(c, end, shade(end, -0.4), 3.5);
    c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(-w * 0.5, 9, w * 1.35, 3.5); c.restore();
  }
  return { x: x2, y: y2 };
}
function tail(c, kind, t, sp) {
  var P = G.PETS[kind], w = Math.sin(t * 7) * 0.22;
  c.save(); c.translate(-28, -38);
  if (kind === 'cao') {
    c.rotate(w - 0.35 * sp);
    c.beginPath(); c.moveTo(4, 8); c.bezierCurveTo(-30, 26, -70, 8, -66, -44); c.bezierCurveTo(-46, -34, -22, -34, 6, -12); c.closePath(); fillStroke(c, P.da, P.vien);
    c.beginPath(); c.moveTo(-66, -43); c.bezierCurveTo(-71, -8, -58, 2, -52, 4); c.quadraticCurveTo(-46, -10, -38, -14); c.quadraticCurveTo(-46, -30, -66, -43); c.fillStyle = P.nhat; c.fill();
  } else if (kind === 'meo') {
    c.lineCap = 'round'; c.beginPath(); c.moveTo(4, 6); c.bezierCurveTo(-34, 10, -30 - w * 40, -26, -54, -40 + w * 40);
    c.lineWidth = 20; c.strokeStyle = P.vien; c.stroke(); c.lineWidth = 13; c.strokeStyle = P.da; c.stroke();
  } else { G.el(c, -4, 4, kind === 'tho' ? 15 : 11, kind === 'tho' ? 15 : 11); fillStroke(c, kind === 'gau' ? '#33304a' : P.da, kind === 'gau' ? '#201d33' : P.vien, 3.5); }
  c.restore();
}
/* Thú đứng, gốc toạ độ ở bàn chân, cao khoảng 190 (chưa tính tai).
   o.dang: dung, chay, nhay, vap, laylao, nem, mung, buon ; o.pha: pha chạy ; o.t: thời gian */
G.pet = function (c, kind, x, y, s, o) {
  o = o || {}; var P = G.PETS[kind], d = o.dang || 'dung', t = o.t || 0, f = o.pha || 0, mau = o.mau || P.ao;
  var ct = kind === 'gau' ? '#3a3654' : P.da, cl = kind === 'gau' ? '#201d33' : P.vien;
  var lean = 0, bob = 0, L1, L1b, L2, L2b, A1, A1b, A2, A2b, hd = { t: t, mau: mau, quay: o.quay, flop: 0, mat: o.mat, mieng: o.mieng }, sp = 0;
  var S = Math.sin, C = Math.cos, br = S(t * 3.2);
  L1 = 0.1; L1b = 0.02; L2 = -0.08; L2b = -0.08; A1 = 0.35 + br * 0.05; A1b = 0.75; A2 = -0.35 - br * 0.05; A2b = 0.1;
  if (d === 'chay') {
    sp = o.nhanh === undefined ? 1 : o.nhanh; var k = 0.45 + 0.6 * sp;
    L1 = S(f) * k; L1b = L1 - Math.max(0, C(f)) * 1.5 * k; L2 = S(f + Math.PI) * k; L2b = L2 - Math.max(0, C(f + Math.PI)) * 1.5 * k;
    A1 = -S(f) * k * 1.1; A1b = A1 + 1.45; A2 = S(f) * k * 1.1; A2b = A2 + 1.45;
    lean = 0.06 + 0.16 * sp; bob = -Math.abs(C(f)) * 9 * sp; hd.flop = sp * 0.75; hd.mat = hd.mat || 'quyet'; hd.mieng = hd.mieng || (sp > 0.7 ? 'ha' : '');
  } else if (d === 'nhay') {
    L1 = 1.35; L1b = 1.05; L2 = -0.95; L2b = -1.7; A1 = 1.5; A1b = 2.1; A2 = -1.1; A2b = -0.5; lean = 0.2; sp = 1; hd.flop = 0.55; hd.mat = 'cuoi'; hd.mieng = 'ha';
  } else if (d === 'vap') {
    L1 = 0.8; L1b = 0.1; L2 = -0.9; L2b = -1.5; A1 = 1.7 + S(t * 30) * 0.3; A1b = 1.9; A2 = 2.2 - S(t * 30) * 0.3; A2b = 1.9; lean = 0.42; hd.flop = 0.3; hd.mat = 'choang'; hd.mieng = 'o';
  } else if (d === 'laylao') { L1 = 0.55; L1b = 0.3; L2 = -0.45; L2b = -0.6; A1 = 1.5; A1b = 1.65; A2 = -1.45; A2b = -1.6; lean = -0.16; hd.mat = 'quyet'; }
  else if (d === 'nem') { L1 = 0.75; L1b = 0.35; L2 = -0.7; L2b = -1.1; A1 = -0.4; A1b = -0.1; A2 = 1.85; A2b = 1.6; lean = 0.34; hd.mat = 'quyet'; hd.mieng = 'ha'; hd.flop = 0.4; }
  else if (d === 'mung') {
    var j = Math.abs(S(t * 6)); bob = -j * 26; L1 = 0.3 * j; L1b = -0.2 * j; L2 = -0.3 * j; L2b = -0.6 * j;
    A1 = 2.55 + S(t * 12) * 0.2; A1b = 2.8; A2 = -2.55 - S(t * 12) * 0.2; A2b = -2.8; hd.mat = 'cuoi'; hd.mieng = 'ha';
  } else if (d === 'co') { A1 = 2.4 + S(t * 9) * 0.3; A1b = 2.7; bob = -Math.abs(S(t * 4.5)) * 6; hd.mat = 'cuoi'; }
  if (d === 'dung' && !hd.mat && (t + (kind.charCodeAt(0) % 7) * 0.6) % 3.7 < 0.13) hd.mat = 'nham';
  if (!hd.mat && o.quyet) hd.mat = 'quyet';
  c.save(); c.translate(x, y); c.scale(s * (o.lat ? -1 : 1), s);
  if (o.bong !== false) { c.fillStyle = 'rgba(40,20,60,.22)'; var bh = o.cao ? 1 / (1 + o.cao / 120) : 1; G.el(c, 0, 4 + (o.cao || 0), 46 * bh, 11 * bh); c.fill(); }
  c.translate(0, bob);
  var giay = o.giay || '#ff4d5e', hy = -30;
  c.translate(0, hy); c.rotate(lean); c.translate(0, -hy);
  var tay = { };
  tay.sau = limb(c, -20, -84, A2, 22, A2b, 20, 15, ct, cl);
  if (o.cam === 'lao' && d !== 'laylao') G.lao(c, tay.sau.x, tay.sau.y, -0.12, 1);
  limb(c, -11, -30, L2, 15, L2b, 14, 19, ct, cl, giay);
  tail(c, kind, t * (1 + sp), sp);
  limb(c, 12, -30, L1, 15, L1b, 14, 19, ct, cl, giay);
  c.beginPath(); c.moveTo(-24, -92); c.bezierCurveTo(-46, -66, -42, -20, 0, -19); c.bezierCurveTo(42, -20, 46, -66, 24, -92); c.closePath();
  var g = c.createLinearGradient(-36, 0, 40, 0); g.addColorStop(0, shade(mau, -0.12)); g.addColorStop(0.35, shade(mau, 0.14)); g.addColorStop(1, shade(mau, -0.22));
  fillStroke(c, g, shade(mau, -0.42), 4.5);
  c.save(); c.clip(); c.fillStyle = '#fff'; c.fillRect(-60, -44, 120, 6);
  c.fillStyle = shade(mau, -0.45); c.fillRect(-60, -36, 120, 24); c.restore();
  if (o.so) G.text(c, String(o.so), 6, -64, 27, { fill: '#fff' });
  limb(c, 22, -84, A1, 22, A1b, 20, 15, ct, cl);
  if (o.cam === 'lao' && d === 'laylao') G.lao(c, tay.sau.x + 34, tay.sau.y - 5, -0.1, 1.05);
  c.save(); c.translate(5 + lean * 22, -134 + br * 1.2); c.rotate(-lean * 0.6); G.head(c, kind, hd); c.restore();
  if (o.huy) G.huyChuong(c, 5, -70, 0.5, o.huy);
  c.restore();
};
G.lao = function (c, x, y, a, s) {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); c.lineCap = 'round';
  c.lineWidth = 9; c.strokeStyle = '#7a3a12'; c.beginPath(); c.moveTo(-88, 0); c.lineTo(88, 0); c.stroke();
  c.lineWidth = 5; c.strokeStyle = '#ffd34d'; c.beginPath(); c.moveTo(-88, -1); c.lineTo(88, -1); c.stroke();
  c.lineWidth = 9; c.strokeStyle = '#ff4d5e'; c.beginPath(); c.moveTo(-14, 0); c.lineTo(14, 0); c.stroke();
  c.fillStyle = '#e8ecf6'; c.strokeStyle = '#66708f'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(86, -7); c.lineTo(116, 0); c.lineTo(86, 7); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#2fc4ff'; c.beginPath(); c.moveTo(-90, 0); c.lineTo(-104, -13); c.lineTo(-76, -9); c.lineTo(-66, 0); c.lineTo(-76, 9); c.lineTo(-104, 13); c.closePath(); c.fill(); c.restore();
};
/* Thú đang bơi: mặt nước ở y, đầu hướng sang phải (lat = sang trái) */
G.swim = function (c, kind, x, y, s, o) {
  var P = G.PETS[kind], f = o.pha, t = o.t, mau = o.mau || P.ao, ct = kind === 'gau' ? '#3a3654' : P.da, cl = kind === 'gau' ? '#201d33' : P.vien, S = Math.sin, n = o.nhanh || 0;
  c.save(); c.translate(x, y + S(t * 4) * 3); c.scale(s * (o.lat ? -1 : 1), s); c.rotate(-0.05 + S(f) * 0.03);
  c.globalAlpha = 0.5;
  limb(c, -92, 6, -1.45 + S(t * 16) * 0.3 * (0.3 + n), 20, -1.6, 20, 17, ct, cl);
  limb(c, -92, 10, -1.45 - S(t * 16) * 0.3 * (0.3 + n), 20, -1.6, 20, 17, ct, cl);
  c.globalAlpha = 1;
  function arm(ph, front) {
    var a = ph % G.TAU, up = Math.cos(a) < 0.15;
    c.globalAlpha = up ? 1 : 0.4; var l = limb(c, -22, -6, a, 26, a + 0.25, 24, 17, ct, cl); c.globalAlpha = 1; return l;
  }
  arm(-f + Math.PI, false);
  G.el(c, -52, 2, 54, 25); var g = c.createLinearGradient(0, -22, 0, 26); g.addColorStop(0, shade(mau, 0.2)); g.addColorStop(1, shade(mau, -0.25)); fillStroke(c, g, shade(mau, -0.42), 4.5);
  c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(-74, -20, 7, 42);
  c.save(); c.translate(24, -26); c.scale(0.86, 0.86); c.rotate(S(f) * 0.1); G.head(c, kind, { t: t, mu: true, kinh: true, mau: mau, mieng: n > 0.45 ? 'ha' : '', mat: 'mo', flop: 0.8 }); c.restore();
  c.fillStyle = 'rgba(38,160,226,.55)'; c.beginPath(); c.moveTo(-150, 6); c.quadraticCurveTo(-110, -6, -60, 4); c.quadraticCurveTo(0, 14, 50, 6); c.quadraticCurveTo(84, 2, 96, 10); c.quadraticCurveTo(60, 46, -40, 44); c.quadraticCurveTo(-130, 42, -150, 6); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 5; c.beginPath(); c.moveTo(-150, 6); c.quadraticCurveTo(-110, -6, -60, 4); c.quadraticCurveTo(0, 14, 50, 6); c.quadraticCurveTo(84, 2, 98, 10); c.stroke();
  arm(-f, true);
  c.restore();
};
var MH = { 1: ['#ffd23c', '#fff3b0', '#c98a00'], 2: ['#cfd8e6', '#ffffff', '#7f8ca6'], 3: ['#e59a5a', '#ffd9b5', '#99511b'] };
G.huyChuong = function (c, x, y, s, hang) {
  var m = MH[hang]; if (!m) return; c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#ff4d5e'; c.beginPath(); c.moveTo(-34, -74); c.lineTo(-14, -74); c.lineTo(8, -20); c.lineTo(-10, -16); c.fill();
  c.fillStyle = '#2f86ff'; c.beginPath(); c.moveTo(34, -74); c.lineTo(14, -74); c.lineTo(-8, -20); c.lineTo(10, -16); c.fill();
  G.el(c, 0, 12, 38, 38); fillStroke(c, m[0], m[2], 5); G.el(c, 0, 12, 28, 28); c.fillStyle = m[1]; c.globalAlpha = 0.55; c.fill(); c.globalAlpha = 1;
  G.chan(c, 0, 14, 0.62, m[2]); c.restore();
};
/* dấu chân thú, biểu tượng của đại hội */
G.chan = function (c, x, y, s, col) {
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = col;
  G.el(c, 0, 9, 17, 14); c.fill(); [[-20, -6, -0.4], [-7.5, -19, -0.1], [7.5, -19, 0.1], [20, -6, 0.4]].forEach(function (p) { G.el(c, p[0], p[1], 6.6, 9, p[2]); c.fill(); }); c.restore();
};

/* ---------- Khung cảnh ---------- */
G.cloud = function (c, x, y, s, a) {
  c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha = a || 0.95; c.fillStyle = '#d9ecff';
  G.el(c, 0, 10, 92, 26); c.fill(); c.fillStyle = '#fff'; [[-46, 0, 34], [-8, -20, 46], [42, -4, 36], [72, 6, 22], [-76, 8, 20]].forEach(function (p) { G.el(c, p[0], p[1], p[2], p[2] * 0.86); c.fill(); }); c.restore();
};
G.sky = function (c, w, h, a, b) { var g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, a || '#2aa4ff'); g.addColorStop(1, b || '#c9f1ff'); c.fillStyle = g; c.fillRect(0, 0, w, h); };
/* khán đài: 3 hàng khán giả, mỗi hàng một lớp để nhún nhảy riêng; ô lặp rộng 960 */
var CR = ['#ff6b6b', '#ffd93d', '#6bcb77', '#4d96ff', '#ff9f45', '#c780fa', '#ff8fb8', '#38d6d0'], rows = null;
function buildCrowd() {
  var SK = ['#fff4e6', '#ffd2a6', '#c99a6b', '#f7f7ff', '#ffb3cc', '#b8c4d9', '#ffcb5c'];
  rows = [0, 1, 2].map(function (r) {
    return G.layer(960, 110, function (c) {
      for (var i = 0; i < 16; i++) {
        var x = i * 60 + (r % 2) * 30, y = 50, col = CR[(i * 5 + r * 3) % 8], sk = SK[(i * 3 + r * 2) % 7], e = (i + r) % 3;
        for (var w = x > 900 ? -960 : 0; w <= 0; w += 960) {
          c.save(); c.translate(x + w + 30, y); c.fillStyle = col; G.rr(c, -22, 14, 44, 70, 18); c.fill();
          c.fillStyle = sk;
          if (e === 0) { G.el(c, -13, -17, 8, 8); c.fill(); G.el(c, 13, -17, 8, 8); c.fill(); }
          else if (e === 1) { G.el(c, -8, -26, 5.5, 16, -0.15); c.fill(); G.el(c, 8, -26, 5.5, 16, 0.15); c.fill(); }
          else { c.beginPath(); c.moveTo(-20, -6); c.lineTo(-16, -28); c.lineTo(-3, -16); c.moveTo(20, -6); c.lineTo(16, -28); c.lineTo(3, -16); c.fill(); }
          G.el(c, 0, 0, 21, 19); c.fill();
          c.fillStyle = '#3a2c4d'; G.el(c, -7, -1, 2.6, 3.4); c.fill(); G.el(c, 7, -1, 2.6, 3.4); c.fill(); G.el(c, 0, 8, 4.5, 3); c.fill(); c.restore();
        }
      }
    }, 0.75);
  });
}
G.stands = function (c, y, cam, t, hung) {
  if (!rows) buildCrowd();
  var i, x, off = -((cam % 960) + 960) % 960;
  c.fillStyle = '#5b4bb5'; c.fillRect(0, y, 1920, 262);
  for (i = 0; i < 3; i++) {
    c.fillStyle = ['#6a58c9', '#7867da', '#8a79ea'][i]; c.fillRect(0, y + 34 + i * 76, 1920, 76);
    var b = Math.abs(Math.sin(t * (hung ? 7 : 2.6) + i * 1.3)) * (hung ? 16 : 5);
    for (x = off; x < 1920; x += 960) c.drawImage(rows[i], x, y - 14 + i * 76 - b, 960, 110);
    c.fillStyle = 'rgba(40,25,110,.35)'; c.fillRect(0, y + 78 + i * 76, 1920, 8);
  }
  c.fillStyle = '#fff'; c.fillRect(0, y + 236, 1920, 30); c.fillStyle = '#e4e2ff'; c.fillRect(0, y + 258, 1920, 8);
  var cols = ['#2f86ff', '#ffae00', '#33304a', '#1fb35b', '#ff4d5e'];
  for (i = -1, x = off * 1; x < 1980; x += 120, i++) { var n = Math.floor((cam + x + 1) / 120); G.chan(c, x + 40, y + 249, 0.42, cols[((n % 5) + 5) % 5]); }
};
G.roof = function (c, cam) {                              // dây cờ
  var off = -((cam * 0.6 % 480) + 480) % 480;
  for (var x = off; x < 1920; x += 480) {
    c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.moveTo(x, 96); c.quadraticCurveTo(x + 240, 176, x + 480, 96); c.stroke();
    for (var i = 0; i < 9; i++) { var u = (i + 0.5) / 9, px = x + 480 * u, py = 96 + 160 * u * (1 - u); c.fillStyle = CR[(i * 3) % 8]; c.beginPath(); c.moveTo(px - 17, py); c.lineTo(px + 17, py); c.lineTo(px, py + 32); c.fill(); }
  }
};

/* ---------- Hạt: pháo giấy, bụi, nước ---------- */
var parts = []; G.parts = parts;
G.puff = function (o) { if (parts.length < 420) parts.push(o); };
G.burst = function (x, y, n, cols, sp, o) {
  o = o || {}; for (var i = 0; i < n; i++) { var a = o.a === undefined ? Math.random() * TAU : o.a + G.rnd(-1, 1) * (o.sp || 0.6), v = sp * G.rnd(0.3, 1);
    G.puff({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: o.g === undefined ? 900 : o.g, r: G.rnd(o.r || 6, (o.r || 6) * 2.2), col: G.pick(cols), l: G.rnd(0.4, 1) * (o.l || 0.8), m: 0, k: o.k || 'tron' }); }
};
G.confetti = function (n, x, y) { for (var i = 0; i < n; i++) G.puff({ x: x === undefined ? G.rnd(0, 1920) : x, y: y === undefined ? G.rnd(-220, -20) : y, vx: x === undefined ? G.rnd(-60, 60) : G.rnd(-620, 620), vy: y === undefined ? G.rnd(60, 200) : G.rnd(-1300, -500), g: y === undefined ? 60 : 700, r: G.rnd(9, 17), col: G.pick(CR), l: G.rnd(3, 5.5), m: 0, k: 'giay', s: G.rnd(0, 9), w: G.rnd(3, 8), vt: 240 }); };
G.partsUpdate = function (dt) {
  for (var i = parts.length - 1; i >= 0; i--) { var p = parts[i]; p.m += dt; if (p.m > p.l || p.y > 1150) { parts[i] = parts[parts.length - 1]; parts.pop(); continue; }
    p.vy += p.g * dt; if (p.vt && p.vy > p.vt) p.vy = p.vt; if (p.k === 'giay') p.vx *= 1 - dt * 1.2; p.x += p.vx * dt; p.y += p.vy * dt; }
};
G.partsDraw = function (c) {
  for (var i = 0; i < parts.length; i++) { var p = parts[i], u = 1 - p.m / p.l; c.fillStyle = p.col;
    if (p.k === 'giay') { c.save(); c.globalAlpha = Math.min(1, u * 4); c.translate(p.x + Math.sin(p.m * 3 + p.s) * 16, p.y); c.rotate(p.s + p.m * 2); c.scale(1, Math.cos(p.m * p.w)); c.fillRect(-p.r / 2, -p.r * 0.8, p.r, p.r * 1.6); c.restore(); }
    else if (p.k === 'sao') { c.save(); c.globalAlpha = u; c.translate(p.x, p.y); c.rotate(p.m * 4); G.star(c, p.r); c.fill(); c.restore(); }
    else if (p.k === 'tim') { c.save(); c.globalAlpha = Math.min(1, u * 2); c.translate(p.x, p.y); c.scale(p.r / 10, p.r / 10); c.beginPath(); c.moveTo(0, 8); c.bezierCurveTo(-16, -4, -8, -15, 0, -6); c.bezierCurveTo(8, -15, 16, -4, 0, 8); c.fill(); c.restore(); }
    else { c.globalAlpha = Math.min(1, u * 1.6); c.beginPath(); c.arc(p.x, p.y, p.r * (0.35 + 0.65 * u), 0, TAU); c.fill(); } c.globalAlpha = 1; }
};
G.star = function (c, r) { c.beginPath(); for (var i = 0; i < 10; i++) { var a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * 0.48 : r; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); };
})();
