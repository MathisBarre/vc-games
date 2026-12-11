/*!
 * hero-art.js: pixel-art landscape for the "Free Games" hero, drawn on a canvas.
 * Plain script, no dependencies. Finds [data-hero-art], draws the scene and swaps
 * the canvas in for the <img>, which stays in place if anything fails.
 * Art grid: 131 x 53 cells (displayed at the 751 x 317 aspect of the original PNG).
 */
(function () {
  'use strict';

  var D = {"W":131,"H":53,"pal":"9bb2ed3b5395637abfcfd7f29393e9435b9fbcc2dd9b99ec828ee293abec3e579bb6b4f0c2cef08ca2ea5469aaa7bbef","L":{"moon":[108,3,12,"4.4h|2.8h|.8heh|.2e5he2h|5hehe4h|ehe3he5h|e4he6h|5he6h|.9he|.10h|2.8h|4.3eh"],"cloud":[38,0,45,"15.a3p|13.8p|13.8pa|12.10pa3.pap|9.13pa.3a4p|8.13p2apa6pa|8.21p2a2p|3.25pa3pa|2.30pm2p|.25pa9pap|a20pa17p3aj2a|3.13p8.pa11pa2p"],"bank":[0,26,24,"11.4p|9.11p|5.2pa.13p|2.pa15p2a3p|15p"],"mount":[17,17,90,"18.3h|16.he2he2h|14.7h2eh|10.e8he4h2e|9.12heh4e|8.e3hehe7hehe2h2e|7.9he2h3e4h2eh2e|5.e2he5he4h3ei3h.h5eh|2.3e11h2eh5e2h2leh4eh|6e3he2he6h5e7h2eh2ehe|.7e12h5e2heheh3ehe2h2e|3.5e8hehe3h2e2h4ei10eh2e|5.3h2e2he2he2h3eh7e3h2eheh3eh6e|7.e2h7ehehe2h5e3hei3eh12e40.i|13.he2h2eh2.2ei6eh.6e2i5ei|23.7eh3.2i3e2i3ei7.i|27.3ei5.i17.i.i|56.i.5i|46.i"],"hills":[51,22,58,"32.p2a|30.2ap3aj|29.pa3pjpaja|27.2a3papap4aja|25.2pa3pa2p4aja4j|24.2a3p2apa2pa2p2aj2a2ja.4n|21.2a2pa4pa8p3ajap9n|18.2a2pa16p4ajnjn3j3n2jnjd|16.ap3a19p2anj2n3j5n2.j|13.4n2apa12pa6p.p2a2j.njn2j2n2.2a|11.7n.njpa16p3.a2j2.jnja.j|.n.3n.3j7nj2n.n.na7pa2p.3a3.aj4.nj|5j3.14n7.3pap3.a|2.3n4.3n.9n3.j2n|3.j6.n2.3na2.jn|14.j"],"trees":[20,18,111,"104.k|104.k|99.k3.ofk|99.f3.2kf4.f|98.2fk.bk3f2.2f|98.2kb3k2fkf.2f|91.f5.bk3f3kfko2bk|91.fk3.2fkfkfkfk2bkf2b|90.bkf4.fk2bkb2kf3kbk|90.k2bk2.f2kb4kf5kf|89.f2kfk.f10kfkfkf|90.fb3kf3k2f2k2b4f2k|85.c2.2f4kbkb8kb2kf2k|29.b41.f5.f7.kf2.f4kb2kbkbkf3k3f3k|19.b8.bkb39.bkf3.2b4.k.2bkf6kf3kbkfk2fkfbkf2k|18.2b8.2bkb5.k28.f3.3f2.3kb2.3kb4kfb4kb4k2fbfk6f|18.bkb4.o.2b2k5.3b15.k10.f2b.3k3b2f2k2b9kf3kf2kfkfk3fk6f|17.fk2b4.f.3b3k3.2bfc13.3k3.b6kfk2f5kbf3k2b8kb10kf4k3fkf|11.k5.f3bf2.6b2k2b.2k4b.2k4.fo2.4b6kb3k3f3b5kb9kb12kb2kf3k3f|2.k8.2b2.k3bk9bk3b3k8bk.3k3b3k3fkfkfbkbf2k3b4kbf7kbkb4kbkbkb4k2bkfk4fk|.k2b6.f4kbkbkbkbk2b2k3b2kbfk2b4k3bkb2kb3k2b2kf3kfkb7kb6k2f5k3b2kb5kb5kb3f2kf|fk2bf4.kb2fk2b2k3bf2kf3b4kf13k2f2kbf2k3fk5f5kb5k3fk2f4kf3k2bkfkf5kfk4fk"],"water":[13,41,114,"8jajn2j2ajn2jnj2a2nj2a5ja7j2a2j2aja3j2a2j5aja3jajaja2ja3jn4jn6jaj3nj2n3j2n6jn3j2a|20.ja3.a14ja3j3a2j2ajn2j5ajaj6a2j3aj2ana2jn3jn3jaj2njn2jnj2n11ja|14.3ja3nj4a5jaj2aja2j3a10.aj4apaja2j5a2j3aj3ajn6jm6.6j|25.ja3j3a3ja4j2a4jp2a2j13.7ajaj13.2j3a2n4j2a|39.nj4a12.2anjajajaj3a6jn5j6n4j9.3j|24.5ap2a4.j2a22.2a3j8a2jnj2ajnjn4j4na2j2n|55.lp6ajaj9a3ja2jnmd.d4j2njnj2n|48.2jaja2jn3j2aja2j3aj3a3j2a5j2a|61.ja2j2ajp|59.5jaj3a|59.a4j2a2j2a2ja|72.ja2j2a2j"]}};

  var AW = 751, AH = 317;          // aspect of the original PNG (CSS box)
  var TICK = 125;                  // ms between animation steps (8 fps)
  var GW = AW, GH = AH;            // grain texture resolution (one grain = one PNG px)

  function init(root) {
    var img = root.querySelector('img');
    var W = D.W, H = D.H, N = W * H;

    // ---------- palette ----------
    var PR = [], PG = [], PB = [];
    PR.push(0); PG.push(0); PB.push(0);
    for (var p = 0; p < D.pal.length; p += 6) {
      PR.push(parseInt(D.pal.substr(p, 2), 16));
      PG.push(parseInt(D.pal.substr(p + 2, 2), 16));
      PB.push(parseInt(D.pal.substr(p + 4, 2), 16));
    }
    var LET = '.abcdefghijklmnop';

    // ---------- decode layers: each layer -> {x, y, w, h, c: Uint8Array} ----------
    function decode(l) {
      var rows = l[3].split('|'), w = l[2], h = rows.length, c = new Uint8Array(w * h);
      for (var j = 0; j < h; j++) {
        var s = rows[j], i = 0, n = 0;
        for (var k = 0; k < s.length; k++) {
          var ch = s.charCodeAt(k);
          if (ch >= 48 && ch <= 57) { n = n * 10 + ch - 48; continue; }
          var v = LET.indexOf(s.charAt(k)), r = n || 1;
          while (r--) c[j * w + i++] = v;
          n = 0;
        }
      }
      return { x: l[0], y: l[1], w: w, h: h, c: c };
    }
    var L = {};
    for (var key in D.L) L[key] = decode(D.L[key]);

    // ---------- sparkles and moon halo (generated) ----------
    // sparkle centres, colours, phase offsets
    var SP = [[101, 5, 10, 0.0, 5.3], [94, 14, 8, 0.55, 6.7]]; // x, y, palette idx, phase, period(s)
    // halo cells around the moon: empty cells within two rings
    var MX = 114, MY = 9;
    var haloA = [], haloB = [];
    for (var y = 0; y < H; y++) for (var x = 95; x < W; x++) {
      var d = Math.sqrt((x + 0.5 - MX) * (x + 0.5 - MX) + (y + 0.5 - MY) * (y + 0.5 - MY));
      if (d > 5.9 && d <= 7.1) haloA.push(y * W + x);
      else if (d > 7.1 && d <= 8.2) haloB.push(y * W + x);
    }
    haloA = new Int32Array(haloA); haloB = new Int32Array(haloB);

    // ---------- buffers ----------
    var off = document.createElement('canvas');
    off.width = W; off.height = H;
    var octx = off.getContext('2d');
    var idata = octx.createImageData(W, H), px = idata.data;

    var canvas = document.createElement('canvas');
    var ctx = canvas.getContext('2d');
    if (!ctx || !octx) return;

    // static paper grain: light specks (paper showing through) + soft mottling
    var grain = document.createElement('canvas');
    grain.width = GW; grain.height = GH;
    (function makeGrain() {
      var gx = grain.getContext('2d'), gd = gx.createImageData(GW, GH), a = gd.data;
      var seed = 1234567;
      function rnd() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
      // coarse value-noise lattice for mottling
      var CS = 9, cw = Math.ceil(GW / CS) + 2, chh = Math.ceil(GH / CS) + 2, lat = new Float32Array(cw * chh);
      for (var i = 0; i < lat.length; i++) lat[i] = rnd() * 2 - 1;
      for (var yy = 0; yy < GH; yy++) for (var xx = 0; xx < GW; xx++) {
        var fx = xx / CS, fy = yy / CS, ix = fx | 0, iy = fy | 0, tx = fx - ix, ty = fy - iy;
        tx = tx * tx * (3 - 2 * tx); ty = ty * ty * (3 - 2 * ty);
        var a0 = lat[iy * cw + ix], a1 = lat[iy * cw + ix + 1], b0 = lat[(iy + 1) * cw + ix], b1 = lat[(iy + 1) * cw + ix + 1];
        var m = (a0 + (a1 - a0) * tx) + ((b0 + (b1 - b0) * tx) - (a0 + (a1 - a0) * tx)) * ty;
        var f = rnd() + rnd() - 1;
        var v = 1.5 * f + 0.6 * m;
        var o = (yy * GW + xx) * 4;
        if (v > 0) { a[o] = 255; a[o + 1] = 255; a[o + 2] = 255; a[o + 3] = Math.min(255, v * 16); }
        else { a[o] = 30; a[o + 1] = 40; a[o + 2] = 110; a[o + 3] = Math.min(255, -v * 24); }
      }
      gx.putImageData(gd, 0, 0);
    })();

    // ---------- drawing helpers (no allocations) ----------
    function put(i, v, al) {
      var o = i * 4;
      px[o] = PR[v]; px[o + 1] = PG[v]; px[o + 2] = PB[v]; px[o + 3] = al;
    }
    function layer(l, ox, oy) {
      var c = l.c, w = l.w, h = l.h;
      for (var j = 0; j < h; j++) {
        var yy = l.y + j + oy;
        if (yy < 0 || yy >= H) continue;
        for (var i = 0; i < w; i++) {
          var v = c[j * w + i];
          if (!v) continue;
          var xx = l.x + i + ox;
          if (xx >= 0 && xx < W) put(yy * W + xx, v, 255);
        }
      }
    }
    function waterRow(l, j, ox) {
      var c = l.c, w = l.w, yy = l.y + j;
      for (var i = 0; i < w; i++) {
        var v = c[j * w + i];
        if (!v) continue;
        var xx = l.x + i + ox;
        if (xx >= 0 && xx < W) put(yy * W + xx, v, 255);
      }
    }
    function sparkle(s, size) {
      var x = s[0], y = s[1], v = s[2], o = y * W + x;
      put(o, v, 255);
      if (size >= 1) { put(o - 1, v, 255); put(o + 1, v, 255); put(o - W, v, 255); put(o + W, v, 255); }
      if (size >= 2) { put(o - 2, 4, 150); put(o + 2, 4, 150); put(o - 2 * W, 4, 150); put(o + 2 * W, 4, 150); }
    }

    // ---------- animation state (all snapped to whole cells / steps) ----------
    var WROWS = L.water.h;
    var st = new Int8Array(6 + WROWS), prev = new Int8Array(6 + WROWS);
    var TAU = Math.PI * 2;
    function q(v) { return v > 0.62 ? 1 : v < -0.62 ? -1 : 0; }
    function twinkle(ph) { // 0 dot, 1 plus, 2 big plus
      ph = ph - Math.floor(ph);
      return ph < 0.07 ? 2 : ph < 0.13 ? 1 : ph < 0.24 ? 0 : 1;
    }
    function state(t) { // t in seconds; t = 0 is the "still" frame closest to the PNG
      st[0] = Math.round(2.4 * Math.sin(TAU * t / 38));              // main cloud x
      st[1] = Math.round(0.9 * Math.sin(TAU * t / 51));                // cloud bank x
      st[2] = t ? twinkle(t / SP[0][4] + SP[0][3]) : 1;               // sparkle A
      st[3] = t ? twinkle(t / SP[1][4] + SP[1][3]) : 1;               // sparkle B
      st[4] = Math.round(2 + 1.6 * Math.sin(TAU * t / 7));            // halo level 0..4 (approx)
      st[5] = 0;
      for (var r = 0; r < WROWS; r++) {                                // water lines
        st[6 + r] = (r === 0 || !t) ? 0 : q(Math.sin(TAU * t / 4.2 - r * 0.85) * Math.sin(TAU * t / 23 + r * 1.7 + 0.5) * 1.35);
      }
    }
    var HALO_A = [0, 10, 16, 23, 30], HALO_B = [0, 0, 7, 11, 15];
    function compose() {
      px.fill(0);
      var hl = st[4] < 0 ? 0 : st[4] > 4 ? 4 : st[4], i;
      if (HALO_B[hl]) for (i = 0; i < haloB.length; i++) put(haloB[i], 12, HALO_B[hl]);
      if (HALO_A[hl]) for (i = 0; i < haloA.length; i++) put(haloA[i], 12, HALO_A[hl]);
      layer(L.moon, 0, 0);
      sparkle(SP[0], st[2]);
      sparkle(SP[1], st[3]);
      layer(L.cloud, st[0], 0);
      layer(L.bank, st[1], 0);
      layer(L.mount, 0, 0);
      layer(L.hills, 0, 0);
      layer(L.trees, 0, 0);
      for (var r = 0; r < WROWS; r++) waterRow(L.water, r, st[6 + r]);
      octx.putImageData(idata, 0, 0);
    }

    var cw = 0, chh = 0;
    function paint() {
      if (!cw || !chh) return;
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, cw, chh);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(off, 0, 0, cw, chh);
      ctx.globalCompositeOperation = 'source-atop';
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(grain, 0, 0, cw, chh);
      ctx.globalCompositeOperation = 'source-over';
    }
    function changed() {
      for (var i = 0; i < st.length; i++) if (st[i] !== prev[i]) { prev.set(st); return true; }
      return false;
    }

    // ---------- canvas setup & swap ----------
    var label = img ? img.getAttribute('alt') : '';
    canvas.setAttribute('role', 'img');
    if (label) canvas.setAttribute('aria-label', label);
    canvas.width = AW; canvas.height = AH;
    var cs = canvas.style;
    cs.display = 'block';
    cs.width = '100%';
    cs.height = 'auto';
    cs.aspectRatio = AW + ' / ' + AH;
    cs.imageRendering = 'pixelated';
    cs.setProperty('image-rendering', 'crisp-edges');
    cs.setProperty('image-rendering', 'pixelated');

    function size(w, h) {
      w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h));
      if (w === cw && h === chh) return;
      cw = w; chh = h;
      canvas.width = w; canvas.height = h;
      paint();
    }
    function sizeFromBox(cssW) {
      var dpr = window.devicePixelRatio || 1;
      size(cssW * dpr, cssW * dpr * AH / AW);
    }

    state(0); prev.set(st); compose();
    // initial size from the image box (no layout shift: same box, same ratio)
    var startW = (img && img.getBoundingClientRect().width) || root.getBoundingClientRect().width || AW;
    sizeFromBox(startW);
    if (img) img.parentNode.replaceChild(canvas, img); else root.appendChild(canvas);

    // ---------- resize / DPR ----------
    if (window.ResizeObserver) {
      var ro = new ResizeObserver(function (entries) {
        var e = entries[entries.length - 1], dp = e.devicePixelContentBoxSize;
        // exact device pixels when the browser reports them consistently
        if (dp && dp[0] && Math.abs(dp[0].inlineSize - e.contentRect.width * (window.devicePixelRatio || 1)) < 2) {
          size(dp[0].inlineSize, dp[0].blockSize);
        }
        else sizeFromBox(e.contentRect.width);
      });
      try { ro.observe(canvas, { box: 'device-pixel-content-box' }); }
      catch (err) { ro.observe(canvas); }
    } else {
      window.addEventListener('resize', function () { sizeFromBox(canvas.getBoundingClientRect().width); });
    }

    // ---------- loop ----------
    var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    var visible = true, raf = 0, t0 = 0, last = -1, elapsed = 0, lastNow = 0;
    function reduced() { return !!(mq && mq.matches); }
    function frame(now) {
      raf = 0;
      if (!lastNow) lastNow = now;
      elapsed += Math.min(now - lastNow, 250); // no jump after a pause
      lastNow = now;
      var step = Math.floor(elapsed / TICK);
      if (step !== last) {
        last = step;
        state(step * TICK / 1000);
        if (changed()) { compose(); paint(); }
      }
      raf = requestAnimationFrame(frame);
    }
    function update() {
      var run = visible && !document.hidden && !reduced();
      if (run && !raf) { lastNow = 0; raf = requestAnimationFrame(frame); }
      else if (!run && raf) { cancelAnimationFrame(raf); raf = 0; }
      if (reduced() && last !== -2) { // one still frame, identical to the PNG composition
        last = -2; elapsed = 0; state(0); prev.set(st); compose(); paint();
      } else if (!reduced() && last === -2) { last = -1; }
    }
    if (window.IntersectionObserver) {
      new IntersectionObserver(function (es) {
        visible = es[es.length - 1].isIntersecting; update();
      }).observe(canvas);
    }
    document.addEventListener('visibilitychange', update);
    if (mq) {
      if (mq.addEventListener) mq.addEventListener('change', update);
      else if (mq.addListener) mq.addListener(update);
    }
    update();
  }

  function start() {
    var root = document.querySelector('[data-hero-art]');
    if (!root || root.querySelector('canvas')) return;
    try { init(root); } catch (e) { /* keep the <img> fallback */ }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
