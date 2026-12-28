// Nối tivi với điện thoại, dùng chung cho mọi game trong game-van-dong. Cách dùng: xem DOC.md.
// Viết cho Chromium 79 (tivi LG 2021) và Safari iOS 15: không dùng ?. và ??
(function () {
  'use strict';
  // Ghim bản 1.4.7: các bản 1.5 dùng cú pháp mà trình duyệt tivi LG 2021 không đọc được.
  var here = (document.currentScript && document.currentScript.src || '').replace(/[^\/]*$/, '');
  var PEER = ['https://cdn.jsdelivr.net/npm/peerjs@1.4.7/dist/peerjs.min.js', here + 'lib/peerjs-1.4.7.min.js'];
  var QR = ['https://cdn.jsdelivr.net/npm/qrcodejs@1.0.0/qrcode.min.js', here + 'lib/qrcode.min.js'];
  var LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

  function now() { return performance.now(); }
  function rand(n) { var s = ''; while (s.length < n) s += LETTERS[Math.floor(Math.random() * LETTERS.length)]; return s; }
  function box(b, k, v) { try { if (v === undefined) return b.getItem(k); b.setItem(k, v); } catch (e) {} return null; }
  function param(k) { var m = new RegExp('[?&]' + k + '=([^&#]*)').exec(location.search); return m ? decodeURIComponent(m[1]) : ''; }
  function load(list, ok, bad) {
    var i = 0;
    (function next() {
      if (i >= list.length) return bad();
      var s = document.createElement('script'), done = false, t = setTimeout(function () { end(false); }, 6000);
      function end(good) { if (done) return; done = true; clearTimeout(t); if (good) ok(); else { i++; next(); } }
      s.src = list[i]; s.onload = function () { end(true); }; s.onerror = function () { end(false); };
      document.head.appendChild(s);
    })();
  }
  function emitter(o) {
    var l = {};
    o.on = function (k, f) { (l[k] = l[k] || []).push(f); return o; };
    o.emit = function (k, a, b) { (l[k] || []).slice().forEach(function (f) { f(a, b); }); };
    return o;
  }
  // ?ps=127.0.0.1:9000 trỏ tới máy chủ PeerJS riêng, chỉ có tác dụng khi chạy thử trên máy mình.
  function peerOpts() {
    var ps = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? param('ps').split(':') : [''];
    return ps[0] ? { host: ps[0], port: +ps[1], path: '/', secure: false, debug: 0 } : { debug: 0 };
  }
  function peerId(app, room) { return 'gvd-' + app + '-' + room.toLowerCase(); }
  function push(c, o) { if (!c || !c.open) return false; try { c.send(o); return true; } catch (e) { return false; } }
  function shut(c) { try { if (c) c.close(); } catch (e) {} }

  // ---------------------------------------------------------------- phía tivi
  function host(o) {
    var app = o.app, max = o.max || 4, key = 'gvd-room-' + app, peer = null, tries = 0, backoff = 1000, dead = false;
    var net = emitter({ room: '', url: '', status: 'connecting', players: [] });
    var bySlot = [];
    function status(s) { if (net.status !== s) { net.status = s; net.emit('status', s); } }
    function list() { net.players = bySlot.filter(Boolean); }

    function open(room) {
      net.room = room; peer = new window.Peer(peerId(app, room), peerOpts());
      var mine = peer;
      peer.on('open', function () {
        backoff = 1000; box(sessionStorage, key, room);
        var ps = param('ps');
        net.url = (location.origin + location.pathname).replace(/[^\/]*$/, '') + (o.controller || 'controller.html') + '?room=' + room + (ps ? '&ps=' + ps : '');
        status('ready'); net.emit('ready', { room: room, url: net.url });
      });
      peer.on('connection', incoming);
      peer.on('disconnected', function () { if (dead || mine !== peer || mine.destroyed) return; status('offline'); later(function () { if (mine === peer && !mine.destroyed && mine.disconnected) mine.reconnect(); }); });
      peer.on('error', function (e) {
        if (mine !== peer || dead) return;
        if (e.type === 'unavailable-id') { mine.destroy(); tries++; setTimeout(function () { open(tries < 4 && box(sessionStorage, key) === room ? room : rand(4)); }, tries < 4 ? 1500 : 0); return; }
        if (e.type === 'browser-incompatible') { status('unsupported'); return; }
        if (e.type === 'network' || e.type === 'server-error' || e.type === 'socket-error' || e.type === 'socket-closed') {
          status('offline'); if (mine.destroyed) later(function () { open(room); });
        }
      });
    }
    function later(f) { setTimeout(function () { if (!dead) f(); }, backoff); backoff = Math.min(15000, backoff * 1.7); }

    function incoming(c) {
      var p = null;
      c.on('data', function (m) {
        if (!m || typeof m !== 'object') return;
        // Chromium 79 có thể đưa tin đầu tiên tới trước khi báo kênh đã mở; lúc đó gửi trả lời sẽ mất, nên phải đợi.
        if (m.k === 'hi') { if (c.open) p = seat(c, m); else c.on('open', function () { if (!p) p = seat(c, m); }); return; }
        if (!p || p._c !== c) return;
        p._seen = now(); if (!p.online) { p.online = true; net.emit('back', p); }
        if (m.k === 'm') net.emit('msg', p, m.d);
        else if (m.k === 's') { if (m.n > p._n) { p._n = m.n; net.emit('state', p, m.d); } }
        else if (m.k === 'q') pong(p, m);
        else if (m.k === 'h') { p.hello = m.d || {}; net.emit('hello', p); }
        else if (m.k === 'bye') off(p);
      });
      c.on('close', function () { if (p && p._c === c) off(p); });
      c.on('error', function () {});
    }
    function seat(c, m) {
      var id = String(m.id || '').slice(0, 24), p = null, i, old = null;
      for (i = 0; i < max; i++) if (bySlot[i] && bySlot[i].id === id) p = bySlot[i];
      var known = !!p;
      if (!p) {
        i = m.w; if (!(i >= 0 && i < max) || i % 1 || bySlot[i]) for (i = 0; i < max && bySlot[i]; i++);   // tivi tải lại trang thì ai về chỗ nấy
        if (i >= max) {                                   // hết chỗ thì lấy chỗ của máy rớt lâu nhất
          bySlot.forEach(function (q) { if (q && !q.online && (!old || q._seen < old._seen)) old = q; });
          if (!old) { push(c, { k: 'full' }); setTimeout(function () { shut(c); }, 500); return null; }
          i = old.slot; net.emit('gone', old);
        }
        p = bySlot[i] = { slot: i, id: id, online: true, rtt: 0, offset: 0, hello: {}, _p: [] };
      }
      if (p._c && p._c !== c) shut(p._c);
      p._c = c; p._seen = now(); p._n = 0; p._p = []; p.hello = m.d || {}; p.online = true; list();
      push(c, { k: 'ok', slot: p.slot, back: known });
      for (i = 0; i < 6; i++) setTimeout(function () { ping(p); }, 60 + i * 150);
      net.emit(known ? 'back' : 'join', p);
      return p;
    }
    function off(p) { if (p.online) { p.online = false; net.emit('leave', p); } }
    // Đồng hồ hai máy lệch nhau: lấy lượt đi về nhanh nhất trong 12 lượt gần đây làm chuẩn.
    function ping(p) { push(p._c, { k: 'p', t: now(), r: p.rtt }); }
    function pong(p, m) {
      var t = now(), best; p._p.push({ rtt: t - m.t, off: m.c - (m.t + t) / 2 }); if (p._p.length > 12) p._p.shift();
      best = p._p.reduce(function (a, b) { return b.rtt < a.rtt ? b : a; }); p.rtt = Math.round(best.rtt); p.offset = best.off;
    }
    setInterval(function () { bySlot.forEach(function (p) { if (!p) return; ping(p); if (now() - p._seen > 5000) off(p); }); }, 1500);

    net.send = function (slot, d) { var p = bySlot[slot]; return !!p && push(p._c, { k: 'm', d: d }); };
    net.all = function (d) { bySlot.forEach(function (p) { if (p) push(p._c, { k: 'm', d: d }); }); };
    net.toTv = function (slot, phoneTime) { return phoneTime - (bySlot[slot] ? bySlot[slot].offset : 0); };
    net.drop = function (slot) { var p = bySlot[slot]; if (!p) return; push(p._c, { k: 'out' }); bySlot[slot] = null; list(); setTimeout(function () { shut(p._c); }, 300); net.emit('gone', p); };
    net.qr = function (el, size) {
      if (window.QRCode) return draw(); load(QR, draw, function () { net.emit('noqr'); });
      function draw() {
        el.innerHTML = ''; var q = { text: net.url, width: size, height: size, colorDark: '#2b1d4a', colorLight: '#ffffff', correctLevel: window.QRCode.CorrectLevel.M };
        try { new window.QRCode(el, q); } catch (e) { el.innerHTML = ''; q.correctLevel = window.QRCode.CorrectLevel.L; new window.QRCode(el, q); }
      }
    };
    net.close = function () { dead = true; if (peer) peer.destroy(); };
    window.addEventListener('pagehide', function () { if (peer) peer.destroy(); });

    if (!window.RTCPeerConnection && !window.webkitRTCPeerConnection) setTimeout(function () { status('unsupported'); }, 0);
    else if (window.Peer) start();
    else load(PEER, start, function () { status('nolib'); });
    function start() { setTimeout(function () { open(box(sessionStorage, key) || rand(4)); }, 0); }
    return net;
  }

  // ---------------------------------------------------------------- phía điện thoại
  function join(o) {
    var app = o.app, room = String(o.room || param('room')).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
    var id = param('id') || box(localStorage, 'gvd-id'); if (!id) { id = rand(12); box(localStorage, 'gvd-id', id); }
    var link = emitter({ room: room, slot: -1, status: 'idle', rtt: 0, id: id });
    var peer = null, c = null, seen = 0, n = 0, fails = 0, gen = 0, stop = true, hello = o.hello || {}, timer = 0;
    function status(s) { if (link.status !== s) { link.status = s; link.emit('status', s); } }

    function begin() {
      var my = ++gen; clearTimeout(timer); shut(c); c = null; if (peer) peer.destroy(); peer = null;
      status(fails ? 'retry' : 'connecting');
      peer = new window.Peer(peerOpts());
      peer.on('open', function () {
        if (my !== gen) return;
        c = peer.connect(peerId(app, room), { serialization: 'json', reliable: false });
        c.on('open', function () { if (my === gen) push(c, { k: 'hi', id: id, d: hello, w: link.slot }); });
        c.on('data', function (m) { if (my === gen && m) got(m); });
        c.on('close', function () { if (my === gen) again(300); });
        c.on('error', function () { if (my === gen) again(800); });
      });
      peer.on('error', function (e) {
        if (my !== gen) return;
        if (e.type === 'browser-incompatible') { stop = true; status('unsupported'); return; }
        if (e.type === 'peer-unavailable') { fails++; status('noroom'); again(3000, true); return; }
        if (link.status !== 'open') again(1500);          // đã nối thẳng với tivi thì không cần máy chủ nữa
      });
      timer = setTimeout(function () { if (my === gen && link.status !== 'open') again(200); }, 12000);
    }
    function again(ms, quiet) {
      if (stop) return; gen++; clearTimeout(timer); if (!quiet) { fails++; status(fails > 3 ? 'blocked' : 'retry'); }
      timer = setTimeout(begin, Math.min(8000, ms * Math.max(1, fails)));
    }
    function got(m) {
      seen = now();
      if (m.k === 'm') link.emit('msg', m.d);
      else if (m.k === 'p') { link.rtt = m.r || 0; push(c, { k: 'q', t: m.t, c: now() }); }
      else if (m.k === 'ok') { fails = 0; clearTimeout(timer); link.slot = m.slot; status('open'); link.emit('open', { slot: m.slot, back: m.back }); }
      else if (m.k === 'full' || m.k === 'out') { stop = true; gen++; status(m.k); }
    }
    function check() { if (!stop && link.status === 'open' && now() - seen > 5000) again(50); }
    setInterval(check, 1000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden && !stop && link.status !== 'open') { fails = 0; begin(); } else if (!document.hidden) setTimeout(check, 300); });
    window.addEventListener('pagehide', function (e) { push(c, { k: 'bye' }); if (!e.persisted && peer) peer.destroy(); });

    link.start = function (r) {
      if (r) { room = link.room = String(r).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8); }
      stop = false; fails = 0;
      if (!window.RTCPeerConnection && !window.webkitRTCPeerConnection) { status('unsupported'); return; }
      if (window.Peer) begin(); else load(PEER, begin, function () { status('nolib'); });
    };
    link.send = function (d) { return push(c, { k: 'm', d: d }); };
    // Dữ liệu liên tục: chỉ cần gói mới nhất, mạng nghẽn thì bỏ bớt.
    link.state = function (d) { var dc = c && c.dataChannel; if (dc && dc.bufferedAmount > 4000) return false; return push(c, { k: 's', n: ++n, d: d }); };
    link.pending = function () { return c && c.dataChannel ? c.dataChannel.bufferedAmount : 0; };   // số byte còn chờ gửi, để gửi file lớn theo từng khúc
    link.hello = function (d) { hello = d; push(c, { k: 'h', d: d }); };
    link.stop = function () { stop = true; gen++; push(c, { k: 'bye' }); shut(c); if (peer) peer.destroy(); status('idle'); };
    return link;
  }
  window.KetNoi = { host: host, join: join, param: param };
})();
