// Every sprite on the site is drawn here, pixel by pixel, at load. There are no image files to lose.
const Art = (() => {
  const INK = '#1a1230';

  // A tiny pixel painter: rectangles, hard-edged ellipses, and an automatic outline.
  function pix(w, h, draw, outline = INK) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d', { willReadFrequently: !!outline });
    const p = {
      g, w, h,
      r(x, y, w, h, col) { g.fillStyle = col; g.fillRect(x | 0, y | 0, w, h); return p; },
      e(cx, cy, rx, ry, col) {
        g.fillStyle = col;
        for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
          const k = 1 - ((y + .5 - cy) / ry) ** 2;
          if (k <= 0) continue;
          const dx = rx * Math.sqrt(k), a = Math.round(cx - dx), b = Math.round(cx + dx);
          if (b > a) g.fillRect(a, y, b - a, 1);
        }
        return p;
      },
      // a filled polygon with no antialiasing: one scanline at a time
      poly(pts, col) {
        g.fillStyle = col;
        const ys = pts.map(q => q[1]);
        for (let y = Math.floor(Math.min(...ys)); y < Math.max(...ys); y++) {
          const xs = [];
          pts.forEach(([x1, y1], i) => {
            const [x2, y2] = pts[(i + 1) % pts.length], m = y + .5;
            if ((y1 <= m) !== (y2 <= m)) xs.push(x1 + (m - y1) / (y2 - y1) * (x2 - x1));
          });
          xs.sort((a, b) => a - b);
          for (let i = 0; i + 1 < xs.length; i += 2) {
            const a = Math.round(xs[i]), b = Math.round(xs[i + 1]);
            if (b > a) g.fillRect(a, y, b - a, 1);
          }
        }
        return p;
      },
      dots(list, col) { g.fillStyle = col; list.forEach(([x, y]) => g.fillRect(x, y, 1, 1)); return p; },
      // clip later strokes to what is already painted, for shading
      on(fn) { g.globalCompositeOperation = 'source-atop'; fn(p); g.globalCompositeOperation = 'source-over'; return p; },
    };
    draw(p);
    if (outline) {
      const src = g.getImageData(0, 0, w, h), a = (x, y) => x >= 0 && y >= 0 && x < w && y < h && src.data[(y * w + x) * 4 + 3] > 0;
      g.fillStyle = outline;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++)
        if (!a(x, y) && (a(x - 1, y) || a(x + 1, y) || a(x, y - 1) || a(x, y + 1))) g.fillRect(x, y, 1, 1);
    }
    return c;
  }

  const flip = src => pix(src.width, src.height, p => { p.g.translate(src.width, 0); p.g.scale(-1, 1); p.g.drawImage(src, 0, 0); }, null);

  // seeded noise so the island is the same island every time
  const rnd = (x, y, s = 1) => { const n = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return n - Math.floor(n); };

  /* ---------- people: round, lanky, squat, all welcome ---------- */
  function person(o) {
    const { skin = '#f2c49b', hair = '#4a2c1d', top = '#3f6fd8', low = '#33406e', wide = 5, tall = 8, hat, beard, long, apron, boots = '#6b4226', wings } = o;
    const one = (dir, f) => pix(26, 38, p => {
      const cx = 13, foot = 36, hip = foot - 4, sh = hip - tall, hy = sh - 4, side = dir === 'left';
      const step = f ? 1 : 0;
      // legs
      p.r(cx - 4 + (side ? step : 0), hip - 1, 3, side ? 5 : 5 - step, low).r(cx + 1 - (side ? step : 0), hip - 1, 3, side ? 5 : 4 + step, low);
      p.r(cx - 4 + (side ? step - 1 : 0), foot - 2 - (side ? 0 : step), side ? 4 : 3, 2, boots).r(cx + 1 - (side ? step + 1 : 0), foot - 2 - (side ? 0 : 1 - step), side ? 4 : 3, 2, boots);
      if (wings) { p.r(cx - 7, foot - 4 - step, 3, 2, '#fff').r(cx + 4, foot - 3 - (1 - step), 3, 2, '#fff'); }
      // body
      p.e(cx, sh + tall / 2 + 1, wide, tall / 2 + 1.6, top);
      p.r(cx - Math.min(wide, 4), sh, Math.min(wide, 4) * 2, 4, top);
      p.on(() => p.r(cx + wide - 2, sh - 2, 3, tall + 6, 'rgba(20,10,60,.28)'));
      if (apron && dir !== 'up') p.r(cx - 3, sh + 2, 6, tall, apron);
      // arms
      if (side) p.r(cx - 1 + step, sh + 2, 3, 4, top).r(cx - 1 + step, sh + 6, 3, 2, skin);
      else p.r(cx - wide - 1, sh + 1 + step, 2, 4, top).r(cx + wide - 1, sh + 2 - step, 2, 4, top)
        .r(cx - wide - 1, sh + 5 + step, 2, 2, skin).r(cx + wide - 1, sh + 6 - step, 2, 2, skin);
      // head
      if (long) { if (dir === 'up') p.r(cx - 6, hy - 2, 12, 11, hair); else { p.r(cx + 4, hy - 2, 3, 10, hair); if (!side) p.r(cx - 7, hy - 2, 3, 10, hair); } }
      p.e(cx, hy, 6, 5.5, skin);
      if (dir === 'up') p.e(cx, hy - .5, 6.4, 5.8, hair);
      else {
        p.on(() => {
          p.r(cx - 7, hy - 7, 14, 4, hair).r(side ? cx + 1 : cx - 7, hy - 4, side ? 7 : 2, 4, hair);
          if (!side) p.r(cx + 5, hy - 4, 2, 4, hair);
          if (beard) p.r(cx - 7, hy + 2, 14, 5, beard).r(side ? cx - 5 : cx - 1, hy + 3, 2, 1, skin);
        });
        if (side) p.r(cx - 4, hy - 1, 1, 3, INK); else p.r(cx - 3, hy - 1, 1, 3, INK).r(cx + 2, hy - 1, 1, 3, INK);
      }
      if (hat === 'wizard') {
        p.e(cx, hy - 5, 8, 2, '#2c3fb0');
        p.poly([[cx - 5, hy - 5], [cx + 5, hy - 5], [cx + (side ? 5 : 3), hy - 15]], '#3f59dd');
        p.on(() => p.r(cx - 6, hy - 6, 12, 1, '#ffd75e')).dots([[cx, hy - 9], [cx + 2, hy - 12], [cx - 2, hy - 8]], '#ffe89a');
      }
      if (hat === 'straw') p.e(cx, hy - 4, 9, 2, '#d8a93f').e(cx, hy - 6, 4.5, 3, '#f0cb62');
      if (hat === 'cap') p.e(cx, hy - 4.5, 6, 3, '#b52d3a').r(cx - (side ? 9 : 5), hy - 3, side ? 8 : 10, 1, '#7e1c2b');
      if (hat === 'horns') p.e(cx, hy - 3, 6.5, 4, '#8d97a8').poly([[cx - 5, hy - 3], [cx - 9, hy - 9], [cx - 7, hy - 2]], '#f3e9cf').poly([[cx + 5, hy - 3], [cx + 9, hy - 9], [cx + 7, hy - 2]], '#f3e9cf');
      if (hat === 'bun') p.e(cx, hy - 7, 3, 2.6, hair);
    });
    const s = { down: [one('down', 0), one('down', 1)], up: [one('up', 0), one('up', 1)], left: [one('left', 0), one('left', 1)] };
    s.right = s.left.map(flip);
    return s;
  }

  // bat ears, underbite, zero remorse
  function frenchie(body = '#4b4754', mask = '#2e2b38', bib = '#f3ece4') {
    const front = (f, back) => pix(24, 22, p => {
      p.r(7, 17 - f, 3, 4, body).r(14, 16 + f, 3, 4, body).e(12, 15, 6, 4.5, body);
      if (!back) p.e(12, 16, 3, 3, bib);
      p.poly([[5, 8], [5, 0], [10, 5]], body).poly([[19, 8], [19, 0], [14, 5]], body);
      p.r(6, 3, 1, 3, '#d99a9a').r(17, 3, 1, 3, '#d99a9a');
      p.e(12, 8, 7, 5, body);
      if (back) { p.e(12, 14, 2, 1.5, mask); return; }
      p.e(12, 10.5, 4.6, 3, mask).r(7, 7, 2, 2, '#fff').r(15, 7, 2, 2, '#fff').r(8, 7, 1, 2, '#000').r(15, 7, 1, 2, '#000');
      p.r(11, 9, 2, 1, '#000').r(10, 12, 1, 1, '#fff').r(13, 12, 1, 1, '#fff');
    });
    const side = f => pix(24, 22, p => {
      p.r(6 + f, 16, 3, 5, body).r(16 - f, 16, 3, 5, body).e(13, 14, 7.5, 4, body).r(20, 11, 2, 2, body).e(8, 15, 2.5, 2.5, bib);
      p.poly([[7, 7], [8, 0], [12, 6]], body).e(8, 8, 5.5, 5, body).e(4.5, 10, 3, 2.8, mask);
      p.r(5, 6, 2, 2, '#fff').r(5, 6, 1, 2, '#000').r(2, 8, 2, 1, '#000').r(4, 12, 1, 1, '#fff');
    });
    const s = { down: [front(0), front(1)], up: [front(0, 1), front(1, 1)], left: [side(0), side(1)] };
    s.right = s.left.map(flip);
    return s;
  }

  /* ---------- scenery ---------- */
  const tree = v => pix(28, 34, p => {
    p.r(12, 24, 5, 9, '#7a4a2a').r(15, 24, 2, 9, '#55301f');
    const [a, b, c] = v ? ['#1f7a4d', '#2f9c58', '#5cc46a'] : ['#2a8a3e', '#3fab49', '#7bd15a'];
    p.e(14, 15, 12, 11, a).e(13, 13, 10, 9, b).e(10, 9, 5, 4, c);
    p.on(() => [[8, 18], [17, 20], [20, 12], [15, 8], [12, 16], [5, 14], [19, 17]].forEach(([x, y]) => p.r(x, y, 3, 1, a)));
  });
  const pine = pix(26, 36, p => {
    p.r(11, 28, 4, 7, '#6b4226');
    [[30, 11], [23, 9], [15, 7]].forEach(([y, w], i) => {
      p.poly([[13 - w, y], [13 + w, y], [13, y - 14]], ['#1c5f4b', '#237358', '#2b8a66'][i]);
      p.poly([[13 - w + 2, y - 3], [13 + 2, y - 4], [13, y - 14]], '#eef6ff');
    });
  });
  const mountain = pix(40, 38, p => {
    p.poly([[1, 37], [20, 2], [39, 37]], '#8d7f91').poly([[20, 2], [39, 37], [23, 37]], '#64587a');
    p.poly([[20, 2], [13, 15], [17, 13], [20, 18], [23, 13], [28, 16]], '#fff').poly([[20, 2], [28, 16], [23, 13], [21, 17]], '#cfd8f2');
  });

  function house(w, h, roof, wall, extra) {
    const W = w * 16, H = h * 16;
    return pix(W + 6, H + 14, p => {
      const [r1, r2] = roof, rh = Math.round(H * .5);
      p.r(5, rh, W - 4, H + 12 - rh, wall[0]).r(5, rh, W - 4, 5, wall[1]).r(W - 3, rh, 4, H + 12 - rh, wall[1]);
      p.poly([[1, rh + 4], [12, 3], [W - 6, 3], [W + 5, rh + 4]], r1);
      p.on(() => { for (let y = 8; y < rh + 4; y += 6) for (let x = (y % 12 ? 0 : 5); x < W + 6; x += 10) { p.r(x, y, 7, 1, r2).r(x + 7, y - 3, 1, 4, r2); } });
      p.r(1, rh + 3, W + 4, 2, r2);
      const dx = W / 2 - 4, by = H + 13;
      p.r(dx - 2, by - 20, 18, 20, INK).r(dx, by - 18, 14, 18, '#8a5230').r(dx, by - 18, 14, 3, '#b87843').r(dx + 10, by - 9, 2, 2, '#ffd75e');
      for (const x of [12, W - 20]) p.r(x - 1, by - 21, 14, 13, INK).r(x, by - 20, 12, 11, '#ffe07a').r(x, by - 20, 12, 3, '#fff2bd').r(x + 5, by - 20, 1, 11, INK);
      extra && extra(p, W, H, rh);
    });
  }
  const library = house(5, 4, ['#3e63c9', '#2b4694'], ['#f0e2c4', '#cdb791'], (p, W, H, rh) => {
    p.r(W / 2 - 12, rh - 14, 28, 13, INK).r(W / 2 - 11, rh - 13, 13, 11, '#fff').r(W / 2 + 2, rh - 13, 13, 11, '#e8e8f4');
    [0, 3, 6].forEach(i => p.r(W / 2 - 9, rh - 11 + i, 9, 1, '#8d90b5').r(W / 2 + 4, rh - 11 + i, 9, 1, '#8d90b5'));
  });
  const guild = house(5, 4, ['#3f9d5a', '#2a7341'], ['#e9ecef', '#b9c1cc'], (p, W, H, rh) => {
    // a sidekick's cape on the wall
    p.poly([[W / 2 - 4, rh - 14], [W / 2 + 9, rh - 14], [W / 2 + 13, rh - 1], [W / 2 - 8, rh - 1]], INK)
      .poly([[W / 2 - 3, rh - 13], [W / 2 + 8, rh - 13], [W / 2 + 11, rh - 2], [W / 2 - 6, rh - 2]], '#ffd75e').r(W / 2, rh - 10, 5, 2, '#c8372d').r(W / 2, rh - 8, 2, 2, '#c8372d').r(W / 2, rh - 7, 5, 2, '#c8372d');
  });
  const cafe = house(4, 3, ['#d4543c', '#9c3729'], ['#f6ddb6', '#d8b07c'], (p, W, H, rh) => {
    p.r(W / 2 - 5, rh - 10, 13, 9, INK).r(W / 2 - 4, rh - 9, 9, 7, '#fff').r(W / 2 + 5, rh - 8, 2, 4, '#fff').dots([[W / 2 - 2, rh - 13], [W / 2 - 1, rh - 12], [W / 2 + 2, rh - 13], [W / 2 + 3, rh - 12]], '#fff');
  });
  const home = house(4, 3, ['#8a5fc0', '#633f93'], ['#f4e7d0', '#d1bb95']);
  // a needle-shaped tower. Any resemblance to a Canadian landmark is structural.
  const tower = pix(34, 118, p => {
    p.poly([[11, 117], [23, 117], [19, 40], [15, 40]], '#c9cede').poly([[18, 40], [19, 40], [23, 117], [19, 117]], '#8f97b3');
    p.r(16, 4, 2, 24, '#e6e9f4').r(16, 1, 2, 3, '#ff5a4a');
    p.e(17, 36, 12, 5, '#dfe3ee').r(6, 34, 22, 3, '#4a5680').r(8, 38, 18, 2, '#c8372d').e(17, 30, 6, 3, '#dfe3ee');
    [9, 13, 17, 21, 25].forEach(x => p.r(x, 35, 2, 1, '#ffe07a'));
  });
  const statue = pix(38, 52, p => {
    p.r(4, 38, 30, 13, '#9aa1b8').r(4, 38, 30, 3, '#cdd3e4').r(28, 41, 6, 10, '#737a94').r(9, 43, 18, 5, '#ffd75e');
    p.r(14, 26, 10, 13, '#b9c0d4').r(21, 26, 3, 13, '#8f97b0').e(19, 24, 8, 9, '#b9c0d4').e(19, 12, 7, 8, '#8f97b0').e(19, 11, 5, 6, '#cdd3e4');
    p.poly([[25, 20], [33, 8], [36, 10], [28, 24]], '#b9c0d4').r(32, 2, 3, 8, '#cdd3e4').r(16, 10, 2, 2, INK).r(21, 10, 2, 2, INK);
  });
  const cave = pix(48, 42, p => {
    p.e(24, 26, 23, 24, '#7d7390').e(18, 18, 14, 13, '#9a90ac').r(0, 40, 48, 2, '#0000');
    p.e(24, 34, 10, 14, '#120c22').r(14, 34, 20, 7, '#120c22');
    p.e(12, 7, 9, 4, '#fff').e(26, 5, 10, 4, '#fff').e(37, 11, 6, 3, '#e4ebff');
  });
  const castle = pix(68, 74, p => {
    const a = '#54487e', b = '#3b3160', c = '#76689f';
    p.r(6, 26, 14, 47, a).r(48, 26, 14, 47, a).r(16, 40, 38, 33, a).r(26, 16, 16, 30, a);
    p.r(15, 26, 5, 47, b).r(57, 26, 5, 47, b).r(37, 16, 5, 30, b);
    [[4, 26], [46, 26], [24, 16]].forEach(([x, y]) => { p.poly([[x, y], [x + 9, y - 16], [x + 19, y]], '#8e2f52'); p.poly([[x + 9, y - 16], [x + 19, y], [x + 11, y]], '#651d3e'); });
    p.r(6, 26, 2, 47, c).r(48, 26, 2, 47, c).r(26, 16, 2, 26, c);
    [[11, 36], [53, 36], [33, 26]].forEach(([x, y]) => p.r(x, y, 3, 6, '#ff5a4a'));
    p.e(35, 60, 8, 10, '#0e0a1c').r(27, 60, 16, 13, '#0e0a1c'); [30, 34, 38].forEach(x => p.r(x, 52, 1, 21, '#76689f'));
  });
  const busstop = pix(26, 38, p => p.r(12, 14, 2, 23, '#8089a5').r(4, 2, 18, 13, '#2f6fd0').r(6, 5, 14, 6, '#fff').r(8, 6, 3, 3, '#2f6fd0').r(13, 6, 5, 3, '#2f6fd0').r(7, 11, 3, 2, INK).r(16, 11, 3, 2, INK).r(9, 35, 8, 2, '#5d6580'));
  const sign = pix(20, 22, p => p.r(9, 12, 3, 9, '#7a4a2a').r(2, 3, 16, 10, '#c98d4e').r(2, 11, 16, 2, '#96602f').r(5, 6, 10, 1, '#7a4a2a').r(5, 8, 7, 1, '#7a4a2a'));
  const stone = pix(24, 28, p => { p.e(12, 14, 9, 12, '#a9b2cc').r(3, 14, 18, 12, '#a9b2cc').r(17, 10, 4, 16, '#7f88a6'); p.r(6, 13, 1, 4, INK).r(7, 12, 1, 1, INK).r(8, 13, 1, 4, INK).r(10, 12, 3, 5, INK).r(11, 13, 1, 3, '#a9b2cc').r(14, 12, 1, 5, INK).r(16, 14, 1, 2, INK).r(18, 12, 1, 5, INK).r(15, 16, 3, 1, INK); });
  const lamp = pix(14, 40, p => p.r(6, 10, 2, 28, '#4a5078').r(4, 36, 6, 3, '#2f3560').r(3, 3, 8, 8, '#4a5078').r(4, 4, 6, 6, '#ffe07a').r(5, 5, 2, 3, '#fffbe0').r(4, 1, 6, 2, '#2f3560'));
  const planter = pix(20, 22, p => { p.e(10, 9, 9, 7, '#2f9c58').e(8, 7, 5, 4, '#5cc46a').r(3, 13, 14, 7, '#b8683f').r(2, 12, 16, 3, '#d4854f'); [[5, 6], [12, 5], [14, 10], [8, 10]].forEach(([x, y], i) => p.r(x, y, 2, 2, i % 2 ? '#fff' : '#ff6f91')); });
  const fountain = f => pix(50, 40, p => { p.e(25, 28, 23, 11, '#8f97b0').e(25, 26, 23, 10, '#cdd3e4').e(25, 26, 19, 7.5, '#3f97de').r(22, 12, 6, 15, '#b9c0d4').e(25, 12, 10, 3.5, '#cdd3e4').e(25, 11, 8, 2, '#7fc3f2'); [[-9, 14], [8, 14], [-10, 19], [9, 19], [-3, 6], [2, 6], [-1, 3]].forEach(([x, y], i) => p.r(25 + x, y + (i + f) % 2 * 2, 2, 3, '#d9f4ff')); });
  const horse = f => pix(40, 36, p => {
    const a = '#a4673a', b = '#7b4826', m = '#3a2016';
    [[9, f], [13, 1 - f], [25, 1 - f], [29, f]].forEach(([x, o]) => p.r(x, 24, 3, 10 - o, b).r(x, 33 - o, 3, 2, m));
    p.e(20, 20, 13, 7, a).poly([[8, 22], [4, 8], [12, 4], [17, 17]], a).e(6, 9, 6, 4, a).r(9, 1, 3, 5, a);
    p.poly([[12, 3], [16, 6], [20, 16], [15, 14]], m).r(33, 14, 3, 12, m).r(5, 7, 1, 2, INK).r(1, 10, 2, 1, m);
  });
  const streetcar = pix(76, 40, p => {
    p.r(2, 9, 72, 25, '#d5282f').r(2, 26, 72, 8, '#a51c28').r(2, 22, 72, 2, '#fff').r(5, 5, 66, 5, '#e9e4dc').r(2, 9, 2, 25, '#ec5a52');
    for (let i = 0; i < 6; i++) p.r(6 + i * 11, 12, 9, 8, '#a8dcf0').r(6 + i * 11, 12, 9, 2, '#e4f7ff');
    p.r(28, 12, 9, 21, '#7a1520').r(29, 13, 7, 10, '#a8dcf0').r(10, 34, 10, 4, '#2b2a3c').r(54, 34, 10, 4, '#2b2a3c').r(36, 1, 14, 1, '#2b2a3c').r(38, 2, 1, 3, '#2b2a3c').r(71, 27, 2, 3, '#ffe07a').r(3, 27, 2, 3, '#ffe07a');
  });

  /* ---------- ground tiles ---------- */
  function tile(p, t, x, y, near, f) {
    const X = x * 16, Y = y * 16, R = (a, b, w, h, c) => p.r(X + a, Y + b, w, h, c), n = s => rnd(x, y, s);
    const speck = (col, k, s) => { for (let i = 0; i < k; i++) R(Math.floor(rnd(x + i, y, s) * 14), Math.floor(rnd(x, y + i, s + 1) * 14), 2, 1, col); };
    const water = c => c === '~' || c === undefined;
    if (t === '~') {
      R(0, 0, 16, 16, (x + y) % 2 ? '#2f7fd1' : '#2d7acb');
      const o = f ? 3 : 0;
      if (n(1) > .45) R(2 + o + Math.floor(n(2) * 7), 4 + Math.floor(n(3) * 9), 4, 1, '#7fc3f2');
      if (!water(near.u)) { R(0, 0, 16, 5, '#a87843'); R(0, 0, 16, 2, '#c99a5c'); R(0, 5, 16, 2, f ? '#d9f4ff' : '#8fd2f5'); }
      if (!water(near.l)) R(0, 0, f ? 2 : 1, 16, '#c9eeff');
      if (!water(near.r)) R(f ? 14 : 15, 0, 2, 16, '#c9eeff');
      if (!water(near.d)) R(0, f ? 14 : 15, 16, 2, '#c9eeff');
    } else if (t === 'L') {
      R(0, 0, 16, 16, '#d9421f'); speck(f ? '#ffd34a' : '#ff8a2a', 4, f ? 5 : 8); R(Math.floor(n(4) * 9), Math.floor(n(6) * 11), 6, 3, f ? '#ff8a2a' : '#ffb13d');
      ['u', 'd', 'l', 'r'].forEach(k => { if (near[k] !== 'L') ({ u: () => R(0, 0, 16, 3, '#5c2230'), d: () => R(0, 14, 16, 2, '#5c2230'), l: () => R(0, 0, 2, 16, '#5c2230'), r: () => R(14, 0, 2, 16, '#5c2230') })[k](); });
    } else if (t === 's') { R(0, 0, 16, 16, '#efd796'); speck('#d9b96c', 3, 3); }
    else if (t === 'w') { R(0, 0, 16, 16, '#eaf2ff'); speck('#c3d4f2', 4, 3); }
    else if (t === 'k') { R(0, 0, 16, 16, '#8a7a86'); speck('#6d5f70', 5, 3); }
    else {
      R(0, 0, 16, 16, (x + y) % 2 ? '#6cc257' : '#68bd54'); speck('#4fa347', 3, 3); speck('#8fd873', 2, 9);
      if (t === ',') [[3, 4], [10, 9], [6, 12]].forEach(([a, b], i) => { const c = ['#ff6f91', '#fff', '#ffd75e'][(i + x + y) % 3]; R(a, b - 1, 1, 3, c); R(a - 1, b, 3, 1, c); R(a, b, 1, 1, '#e08a1e'); });
      if (t === 't') for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const a = i * 4 + (j ? 2 : 0), b = j * 8 + 1; R(a, b + 2, 1, 5, '#2c7f3c'); R(a + 1, b, 1, 7, '#3b9a45'); R(a + 2, b + 2, 1, 5, '#277336'); R(a + 1, b, 1, 2, '#a8e07a'); }
      if (t === '=' || t === 'f' || t === 'r') {
        const c = t === '=' ? ['#e3bd7b', '#c99c5a'] : ['#c4bfd0', '#a19bb3'];
        R(0, 0, 16, 16, c[0]);
        if (t === '=') speck(c[1], 4, 3);
        else { for (let j = 0; j < 4; j++) { R(0, j * 4 + 3, 16, 1, c[1]); for (let i = 0; i < 2; i++) R(i * 8 + (j % 2 ? 3 : 7), j * 4, 1, 3, c[1]); } if (n(4) > .7) R(1, 0, 6, 3, '#d8d4e2'); }
        const soft = q => q && !'=fr'.includes(q) && q !== '#', g = '#4fa347';
        if (soft(near.u)) R(0, 0, 16, 1, g); if (soft(near.d)) R(0, 15, 16, 1, g); if (soft(near.l)) R(0, 0, 1, 16, g); if (soft(near.r)) R(15, 0, 1, 16, g);
        if (t === 'r') { [1, 6, 11].forEach(a => R(a, 3, 3, 10, '#7b5a48')); R(0, 4, 16, 1, '#f1f3fa'); R(0, 5, 16, 1, '#5b6080'); R(0, 10, 16, 1, '#f1f3fa'); R(0, 11, 16, 1, '#5b6080'); }
      }
    }
  }

  /* ---------- monsters, 72 x 72 ---------- */
  const eyes = (p, a, b, y, s = 4, look = 1) => [a, b].forEach(x => p.r(x, y, s, s + 1, '#fff').r(x + look, y + 1, Math.ceil(s / 2), s - 1, INK));
  const mon = d => pix(72, 72, d);
  const monsters = {
    flaky: mon(p => { // half passing, half failing
      p.e(36, 46, 27, 23, '#3fae5a').poly([[24, 30], [36, 8], [48, 30]], '#3fae5a');
      p.on(() => { p.r(36, 0, 40, 72, '#dc4343'); p.e(36, 66, 30, 9, 'rgba(20,10,60,.28)'); p.e(24, 34, 7, 5, '#8de39b').e(52, 34, 5, 4, '#ff9d92'); [0, 1, 2, 3, 4, 5].forEach(i => p.r(i % 2 ? 33 : 36, 6 + i * 11, 4, 11, i % 2 ? '#dc4343' : '#3fae5a')); });
      eyes(p, 20, 45, 38, 7, 2); p.r(24, 55, 12, 3, INK).r(22, 53, 3, 3, INK).r(36, 53, 13, 3, INK).r(47, 55, 3, 4, INK).r(40, 56, 3, 4, '#fff');
    }),
    vanity: mon(p => { // a stack of finished books, wearing a crown
      [['#d4543c', 12, 48], ['#3e63c9', 16, 42], ['#ffd75e', 10, 50], ['#3f9d5a', 15, 44]].forEach(([c, x, w], i) => { const y = 58 - i * 11; p.r(x, y, w, 11, c).r(x + w - 5, y + 2, 5, 7, '#fff6df').r(x, y + 9, w - 5, 2, 'rgba(20,10,60,.3)').r(x + 5, y, 2, 11, 'rgba(255,255,255,.5)'); });
      p.poly([[20, 25], [18, 8], [27, 16], [36, 4], [45, 16], [54, 8], [52, 25]], '#ffc93c').r(20, 21, 32, 4, '#e09a1c').r(34, 14, 4, 4, '#dc4343');
      eyes(p, 24, 42, 29, 7, 3); p.r(28, 43, 16, 2, INK).r(43, 41, 2, 2, INK).r(27, 41, 2, 2, INK);
    }),
    tab: mon(p => { // it was only going to be a minute
      p.e(36, 40, 28, 26, '#cfe0ff').r(8, 40, 56, 26, '#cfe0ff'); [8, 22, 36, 50].forEach(x => p.e(x + 7, 66, 7, 5, '#cfe0ff'));
      p.on(() => p.r(54, 10, 14, 62, '#9db8ee'));
      p.r(14, 20, 44, 30, INK).r(16, 22, 40, 6, '#8792b8').r(16, 29, 40, 19, '#fff').r(18, 24, 2, 2, '#ff5a4a').r(22, 24, 2, 2, '#ffd75e').r(26, 24, 2, 2, '#5cc46a').r(31, 23, 22, 4, '#e6ebfa');
      p.e(27, 37, 5, 5, INK).e(45, 37, 5, 5, INK).e(28, 36, 2, 2, '#fff').e(46, 36, 2, 2, '#fff').r(32, 44, 9, 2, '#dc4343');
    }),
    todo: mon(p => { // it grows
      p.r(24, 60, 5, 10, '#c98d4e').r(43, 60, 5, 10, '#c98d4e').r(19, 68, 10, 3, '#7a4a2a').r(43, 68, 10, 3, '#7a4a2a');
      p.r(14, 10, 44, 52, '#fbeecb').r(50, 10, 8, 52, '#e2cc98').e(36, 10, 25, 5, '#e8d3a0').e(36, 62, 25, 5, '#e8d3a0');
      [32, 40, 48].forEach((y, i) => p.r(20, y, 5, 5, INK).r(21, y + 1, 3, 3, '#fff').r(29, y + 1, 20 - i * 4, 2, '#a18457'));
      p.poly([[17, 12], [31, 17], [31, 20], [17, 15]], INK).poly([[55, 12], [41, 17], [41, 20], [55, 15]], INK); eyes(p, 23, 43, 19, 6, 2);
    }),
    missed: mon(p => { // one empty square, screaming
      p.r(10, 14, 52, 50, '#fff').r(10, 14, 52, 13, '#dc4343').r(55, 27, 7, 37, '#d7d9ea'); [20, 34, 48].forEach(x => p.r(x, 8, 4, 11, '#8089a5'));
      for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) { p.r(14 + i * 9, 31 + j * 11, 7, 8, i === 4 && j === 2 ? '#ffd9d3' : '#cdeec4'); if (!(i === 4 && j === 2)) p.r(16 + i * 9, 35 + j * 11, 2, 2, '#2a8a3e').r(18 + i * 9, 33 + j * 11, 2, 2, '#2a8a3e'); }
      p.e(26, 41, 6, 6, '#fff').e(46, 41, 6, 6, '#fff').e(27, 42, 2.5, 3, INK).e(45, 42, 2.5, 3, INK).e(36, 55, 6, 6, INK).e(36, 58, 4, 3, '#dc4343');
    }),
    should: mon(p => { // a very large pointing finger with opinions
      const a = '#e8a878', b = '#c98658';
      p.r(16, 6, 13, 44, a).e(22, 7, 6.5, 6, a).e(36, 50, 25, 16, a).e(37, 36, 7, 9, a).e(49, 38, 6.5, 9, a).e(58, 42, 5, 8, a).r(16, 60, 42, 12, '#5a6fae');
      p.on(() => p.r(26, 0, 3, 34, b).e(60, 56, 7, 16, b).r(19, 4, 7, 7, '#ffe1cb').r(17, 22, 8, 1, b).r(43, 30, 1, 12, b).r(54, 34, 1, 11, b).r(29, 28, 1, 14, b).r(16, 60, 42, 3, '#fff'));
      eyes(p, 22, 42, 45, 7, 2); p.poly([[20, 40], [31, 44], [31, 46], [20, 43]], INK).poly([[51, 40], [40, 44], [40, 46], [51, 43]], INK).r(29, 57, 13, 2, INK);
    }),
    driver: mon(p => { // drives exactly like you did a minute ago
      p.e(36, 32, 22, 17, '#ffc93c').e(36, 32, 16, 11, '#a8dcf0').r(4, 36, 64, 22, '#ffc93c').r(4, 50, 64, 8, '#e09a1c').e(15, 60, 8, 8, '#2b2a3c').e(57, 60, 8, 8, '#2b2a3c').e(15, 60, 3, 3, '#cdd3e4').e(57, 60, 3, 3, '#cdd3e4');
      p.poly([[22, 25], [34, 31], [34, 34], [22, 28]], INK).poly([[50, 25], [38, 31], [38, 34], [50, 28]], INK); eyes(p, 25, 41, 31, 6, 2);
      p.r(24, 44, 24, 9, INK); for (let i = 0; i < 6; i++) p.r(25 + i * 4, 45, 3, 7, '#fff'); p.e(9, 42, 3, 3, '#fff').e(63, 42, 3, 3, '#fff');
    }),
    dog: mon(p => { // a perfectly nice dog. That is not the point.
      const a = '#f6efe2', b = '#d9c5a5', c = '#c98d4e';
      [18, 46].forEach(x => p.r(x, 52, 9, 18, a)); p.e(36, 50, 20, 14, a).e(60, 40, 5, 9, c);
      p.e(17, 26, 8, 16, c).e(55, 26, 8, 16, c).e(36, 25, 20, 18, a); p.on(() => p.e(52, 14, 13, 13, c).r(18, 62, 40, 8, b));
      p.e(36, 34, 10, 8, '#fff').e(36, 29, 5, 3, INK).r(35, 32, 2, 5, INK).r(29, 37, 14, 2, INK).e(36, 42, 4, 5, '#ff7b8b'); p.e(26, 23, 4, 5, INK).e(46, 23, 4, 5, INK).r(25, 20, 2, 2, '#fff').r(45, 20, 2, 2, '#fff').r(24, 45, 24, 4, '#2f6fd0').e(36, 50, 3, 3, '#ffd75e');
    }),
  };
  return { pix, rnd, person, frenchie, tile, tree: [tree(0), tree(1)], pine, mountain, library, guild, cafe, home, tower, statue, cave, castle, busstop, sign, stone, lamp, planter, fountain: [fountain(0), fountain(1)], horse: [horse(0), horse(1)], streetcar, monsters };
})();
