// Nhân vật và đồ vật vẽ bằng SVG, chuyển sẵn thành ảnh để tivi vẽ nhanh trên canvas.
var Art = (function () {
  'use strict';
  var L = '#4a2b52';
  var WHO = [
    { id: 'tho', name: 'Thỏ Bông', fur: '#fff6fb', dark: '#f3c6da', belly: '#ffffff', shirt: '#ff5c8a', color: '#ff4f7f' },
    { id: 'gau', name: 'Gấu Nâu', fur: '#c98a52', dark: '#9d6334', belly: '#f3d6ae', shirt: '#2f9bff', color: '#1f86f0' },
    { id: 'ech', name: 'Ếch Cốm', fur: '#7ed957', dark: '#4faa33', belly: '#e4f9c9', shirt: '#ffb21c', color: '#f09400' },
    { id: 'cao', name: 'Cáo Cam', fur: '#ff9340', dark: '#d9641a', belly: '#fff0dd', shirt: '#8d5cf6', color: '#7a46ea' }
  ];
  function e(x, y, rx, ry, f, st) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + f + '"' + (st === 0 ? '' : ' stroke="' + L + '" stroke-width="4"') + '/>'; }
  function limb(d, col, w) { return '<path d="' + d + '" fill="none" stroke="' + L + '" stroke-width="' + (w + 8) + '" stroke-linecap="round" stroke-linejoin="round"/><path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function ears(w) {
    if (w.id === 'tho') return '<g transform="rotate(-10 78 40)">' + e(76, 22, 15, 38, w.fur) + e(76, 24, 7, 26, '#ffb3cc', 0) + '</g><g transform="rotate(12 122 40)">' + e(124, 22, 15, 38, w.fur) + e(124, 24, 7, 26, '#ffb3cc', 0) + '</g>';
    if (w.id === 'gau') return e(60, 50, 19, 19, w.fur) + e(60, 50, 10, 10, w.belly, 0) + e(140, 50, 19, 19, w.fur) + e(140, 50, 10, 10, w.belly, 0);
    if (w.id === 'ech') return e(72, 44, 20, 20, w.fur) + e(128, 44, 20, 20, w.fur);
    return '<path d="M54 66 L52 16 L92 42 Z" fill="' + w.fur + '" stroke="' + L + '" stroke-width="4" stroke-linejoin="round"/><path d="M60 52 L59 30 L78 43 Z" fill="' + L + '"/><path d="M146 66 L148 16 L108 42 Z" fill="' + w.fur + '" stroke="' + L + '" stroke-width="4" stroke-linejoin="round"/><path d="M140 52 L141 30 L122 43 Z" fill="' + L + '"/>';
  }
  function eye(x, y, happy) { return happy ? '<path d="M' + (x - 9) + ' ' + (y + 3) + ' Q' + x + ' ' + (y - 11) + ' ' + (x + 9) + ' ' + (y + 3) + '" fill="none" stroke="' + L + '" stroke-width="6" stroke-linecap="round"/>' : e(x, y, 8, 10, '#2b1836', 0) + e(x + 3, y - 4, 3.4, 3.8, '#fff', 0) + e(x - 3, y + 4, 1.8, 1.8, '#fff', 0); }
  function head(w, mood) {
    var s = ears(w) + e(100, 84, 54, 46, w.fur), ey = w.id === 'ech' ? 44 : 78, dx = w.id === 'ech' ? 28 : 22, hp = mood === 'vui';
    if (w.id === 'cao') s += '<path d="M50 92 Q72 84 100 104 Q128 84 150 92 Q140 129 100 129 Q60 129 50 92Z" fill="' + w.belly + '"/>'; if (w.id === 'gau') s += e(100, 98, 24, 18, w.belly, 0); if (w.id === 'ech') s += e(72, 44, 13, 13, '#fff', 0) + e(128, 44, 13, 13, '#fff', 0);
    s += eye(100 - dx, ey, hp) + eye(100 + dx, ey, hp) + e(62, 100, 9, 6, 'rgba(255,90,130,.5)', 0) + e(138, 100, 9, 6, 'rgba(255,90,130,.5)', 0);
    if (w.id !== 'ech') s += e(100, 92, 7, 5, w.id === 'tho' ? '#ff7da4' : '#3a2140', 0);
    if (mood === 'met') return s + '<path d="M86 112 q7 -9 14 0 t14 0" fill="none" stroke="' + L + '" stroke-width="4.5" stroke-linecap="round"/>';
    return s + (hp ? '<path d="M82 101 Q100 106 118 101 Q115 124 100 124 Q85 124 82 101Z" fill="#a3254f" stroke="' + L + '" stroke-width="4" stroke-linejoin="round"/>' + e(100, 118, 9, 5, '#ff8fab', 0) : '<path d="M86 102 Q93 111 100 102 Q107 111 114 102" fill="none" stroke="' + L + '" stroke-width="4.5" stroke-linecap="round"/>');
  }
  var POSE = {
    dung: { a: ['M68 148 Q46 164 50 188', 'M132 148 Q154 164 150 188'], l: ['M82 196 L80 228', 'M118 196 L120 228'] },
    vui: { a: ['M68 146 Q40 140 34 108', 'M132 146 Q160 140 166 108'], l: ['M82 196 L76 228', 'M118 196 L124 228'], m: 'vui' },
    cao: { a: ['M70 146 Q34 100 40 18', 'M130 146 Q166 100 160 18'], l: ['M84 196 L82 230', 'M116 196 L118 230'], m: 'vui' },
    nhay: { a: ['M70 146 Q34 100 38 22', 'M130 146 Q166 100 162 22'], l: ['M82 194 Q58 200 62 222', 'M118 194 Q142 200 138 222'], m: 'vui' },
    cui: { a: ['M66 176 Q44 196 58 230', 'M134 176 Q156 196 142 230'], l: ['M80 200 L70 230', 'M120 200 L130 230'], h: 58, b: 20 },
    lac1: { a: ['M68 146 Q36 156 26 120', 'M132 146 Q164 132 176 164'], l: ['M82 196 L70 228', 'M118 196 L126 226'], m: 'vui', r: -9 },
    lac2: { a: ['M68 146 Q36 132 24 164', 'M132 146 Q164 156 174 120'], l: ['M82 196 L74 226', 'M118 196 L130 228'], m: 'vui', r: 9 },
    met: { a: ['M68 148 Q46 168 52 192', 'M132 148 Q154 168 148 192'], l: ['M82 196 L80 228', 'M118 196 L120 228'], m: 'met' },
    cheo: { a: ['M70 150 Q48 158 62 176', 'M130 150 Q152 158 138 176'], l: [], m: 'vui' }
  };
  function animal(w, k) {
    var p = POSE[k], b = p.b || 0, s = '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="396" viewBox="0 -24 200 264"><g transform="rotate(' + (p.r || 0) + ' 100 230)">';
    p.l.forEach(function (d) { s += limb(d, w.fur, 20); });
    s += (w.id === 'cao' && k !== 'cheo' ? '<path d="M136 196 Q184 200 180 158 Q160 160 134 180Z" fill="' + w.fur + '" stroke="' + L + '" stroke-width="4"/>' : '') + e(100, 166 + b, 40, 42 - b * 0.4, w.fur) + '<path d="M62 ' + (158 + b) + ' Q100 ' + (144 + b) + ' 138 ' + (158 + b) + ' Q144 ' + (186 + b) + ' 132 ' + (194 + b * 0.8) + ' Q100 ' + (206 + b * 0.8) + ' 68 ' + (194 + b * 0.8) + ' Q56 ' + (186 + b) + ' 62 ' + (158 + b) + 'Z" fill="' + w.shirt + '" stroke="' + L + '" stroke-width="4"/>';
    s += '<path d="M100 ' + (164 + b) + ' l4 8 9 1 -6.5 6 1.5 9 -8 -4 -8 4 1.5 -9 -6.5 -6 9 -1z" fill="#fff"/>';
    var arms = p.a.map(function (d) { return limb(d, w.fur, 18); }).join(''), hd = '<g transform="translate(0 ' + (p.h || 0) + ')">' + head(w, p.m) + '</g>';
    return s + (k === 'cao' || k === 'nhay' ? arms + hd : hd + arms) + '</g></svg>';
  }
  function svg(w, h, body) { return '<svg xmlns="http://www.w3.org/2000/svg" width="' + w * 1.5 + '" height="' + h * 1.5 + '" viewBox="0 0 ' + w + ' ' + h + '">' + body + '</svg>'; }
  var S = ' stroke="' + L + '" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"', shine = '<ellipse cx="38" cy="42" rx="9" ry="13" fill="#fff" opacity=".55" transform="rotate(25 38 42)"/>', stem = '<path d="M50 28 Q50 14 58 8" fill="none"' + S + '/><path d="M54 20 Q70 6 82 16 Q70 28 54 20Z" fill="#5cc04a"' + S + '/>';
  var THING = {
    tao: [100, 100, '<path d="M50 30 Q24 16 14 42 Q8 74 36 92 Q50 88 64 92 Q92 74 86 42 Q76 16 50 30Z" fill="#ff4b55"' + S + '/>' + shine + stem],
    cam: [100, 100, '<circle cx="50" cy="58" r="37" fill="#ff9d2b"' + S + '/>' + shine + stem],
    chuoi: [100, 100, '<path d="M24 14 Q20 62 58 78 Q80 84 92 70 Q60 62 42 12 Q32 6 24 14Z" fill="#ffd93b"' + S + '/><path d="M34 22 Q40 56 70 72" fill="none" stroke="#e0ac12" stroke-width="4" stroke-linecap="round"/>'],
    dua: [100, 100, '<path d="M6 40 Q50 116 94 40Z" fill="#46b04a"' + S + '/><path d="M16 42 Q50 100 84 42Z" fill="#ff5a68"/><g fill="#3b1d33"><ellipse cx="38" cy="54" rx="3" ry="5"/><ellipse cx="52" cy="64" rx="3" ry="5"/><ellipse cx="64" cy="53" rx="3" ry="5"/></g>'],
    sao: [120, 120, '<path d="M60 8 L75 42 L112 46 L84 71 L92 108 L60 89 L28 108 L36 71 L8 46 L45 42Z" fill="#ffd21f" stroke="#e08a00" stroke-width="6" stroke-linejoin="round"/><path d="M60 24 L70 48 L50 48Z" fill="#fff3a8"/><ellipse cx="48" cy="60" rx="4.5" ry="6.5" fill="#4a2b52"/><ellipse cx="72" cy="60" rx="4.5" ry="6.5" fill="#4a2b52"/><path d="M50 73 Q60 83 70 73" fill="none" stroke="#4a2b52" stroke-width="4" stroke-linecap="round"/>'],
    da: [140, 110, '<path d="M12 92 Q4 60 34 44 Q46 10 80 18 Q112 20 118 52 Q138 66 128 92 Q70 106 12 92Z" fill="#8c93ab"' + S + '/><path d="M36 48 Q50 22 78 26 Q60 34 56 54Z" fill="#b9c0d4"/><path d="M84 56 l14 12 -4 14" fill="none" stroke="#6c7390" stroke-width="5" stroke-linecap="round"/><path d="M6 96 Q36 84 70 97 T134 94" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>'],
    cay: [130, 160, '<path d="M58 100 L54 152 Q65 158 76 152 L72 100Z" fill="#a56a3c"' + S + '/><path d="M65 8 Q98 6 100 36 Q128 48 116 78 Q108 112 66 108 Q22 112 14 78 Q4 48 30 36 Q34 6 65 8Z" fill="#54bd55"' + S + '/><path d="M44 30 Q56 18 70 22" fill="none" stroke="#a4e88a" stroke-width="8" stroke-linecap="round"/><g fill="#ff5b6b"><circle cx="40" cy="66" r="7"/><circle cx="84" cy="54" r="7"/><circle cx="70" cy="86" r="7"/></g>'],
    may: [220, 110, '<path d="M40 96 Q4 94 10 64 Q18 42 46 48 Q56 10 98 16 Q132 16 140 46 Q176 30 196 58 Q214 92 176 96Z" fill="#fff" opacity=".93"/>'],
    dien: [90, 150, '<rect x="8" y="6" width="74" height="138" rx="15" fill="#3a2b57"' + S + '/><rect x="15" y="18" width="60" height="108" rx="6" fill="#7fe3ff"/><circle cx="45" cy="72" r="18" fill="#fff"/><path d="M45 61 l4 8 9 1 -6.5 6 1.5 9 -8 -4 -8 4 1.5 -9 -6.5 -6 9 -1z" fill="#ffb21c"/>']
  };
  var img = {}, src = {};
  function add(k, s, done) {
    src[k] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s); var i = new Image();
    i.onload = function () { var c = document.createElement('canvas'); c.width = i.width; c.height = i.height; c.getContext('2d').drawImage(i, 0, 0); img[k] = c; done(); }; i.onerror = done; i.src = src[k];
  }
  function boot(done) {
    var jobs = []; WHO.forEach(function (w) { Object.keys(POSE).forEach(function (k) { jobs.push([w.id + '-' + k, animal(w, k)]); }); });
    Object.keys(THING).forEach(function (k) { jobs.push([k, svg(THING[k][0], THING[k][1], THING[k][2])]); });
    var n = jobs.length; jobs.forEach(function (j) { add(j[0], j[1], function () { if (!--n) done(); }); });
  }
  // Nhân vật: (x, y) là chỗ đặt chân, h là chiều cao
  function who(g, i, pose, x, y, h, rot, flat) { var c = img[WHO[i].id + '-' + pose]; if (!c) return; var k = h / 240; g.save(); g.translate(x, y); if (rot) g.rotate(rot); if (flat) g.scale(1 + flat * 0.5, 1 - flat); g.drawImage(c, -100 * k, -256 * k, 200 * k, 264 * k); g.restore(); }
  function put(g, k, x, y, w, rot) { var c = img[k]; if (!c) return; var h = w * c.height / c.width; if (rot) { g.save(); g.translate(x, y); g.rotate(rot); g.drawImage(c, -w / 2, -h / 2, w, h); g.restore(); } else g.drawImage(c, x - w / 2, y - h / 2, w, h); }
  return { WHO: WHO, boot: boot, who: who, put: put, src: src };
})();
