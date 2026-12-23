// The driver.
{
  const $ = s => document.querySelector(s), view = $('#view'), g = view.getContext('2d'), stops = [...document.querySelectorAll('.stop')], seat = $('#seat'), bubble = $('#bubble'), led = $('#led');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, POSTS = JSON.parse($('#data').textContent);
  const known = n => Scenery.names.includes(n) ? n : 'lake';
  let W, H, mids = [], road = 0, last = 0, rider, here = -1, box = { x: 0, y: 0, w: 0, h: 0 };

  function measure() {
    const d = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight; const w = $('#wall').getBoundingClientRect(); box = { x: w.left, y: w.top, w: w.width, h: w.height };
    // only paint what the window shows
    Object.assign(view.style, { left: box.x + 'px', top: box.y + 'px', width: box.w + 'px', height: box.h + 'px' }); view.width = box.w * d; view.height = box.h * d; g.setTransform(d, 0, 0, d, 0, 0);
    mids = stops.map(s => ({ top: s.offsetTop, h: s.offsetHeight }));
  }
  addEventListener('resize', measure); new ResizeObserver(measure).observe($('#main')); measure();

  function sit(name) { if (!name || name === rider || !PASSENGERS[name]) return; rider = name; seat.innerHTML = PASSENGERS[name].svg; bubble.hidden = true; said = 0; }
  let said = 0, hush; seat.onclick = () => { const l = PASSENGERS[rider].lines; bubble.textContent = l[said++ % l.length]; bubble.hidden = false; clearTimeout(hush); hush = setTimeout(() => { bubble.hidden = true; }, 7000); };

  function frame(t) {
    if (!calm) requestAnimationFrame(frame); if (document.hidden) return;
    const dt = Math.min(60, t - last); last = t; const y = scrollY + H * .5; if (!calm) road += dt * .16;
    let i = mids.findIndex(m => y < m.top + m.h); if (i < 0) i = mids.length - 1;
    // the view changes over the last stretch of each stop
    const m = mids[i], run = Math.min(H * .5, m.h * .4), k = i < mids.length - 1 ? Math.max(0, Math.min(1, (y - (m.top + m.h - run)) / run)) : 0;
    const a = known(stops[i].dataset.scene), b = known(stops[Math.min(i + 1, stops.length - 1)].dataset.scene), e = k * k * (3 - 2 * k);
    Scenery.draw(g, box.w, box.h, a, b, e, road + scrollY * .7, calm ? 0 : t);
    const n = k > .5 ? Math.min(i + 1, stops.length - 1) : i; if (n !== here) { here = n; led.textContent = stops[n].dataset.led; sit(stops[n].dataset.seat); }
  }
  if (calm) { const once = () => frame(0); addEventListener('scroll', once, { passive: true }); addEventListener('resize', once); once(); setTimeout(once, 400); } else requestAnimationFrame(frame);

  /* ---------- the cord: somewhere random, please ---------- */
  const reset = () => { $('#ding').textContent = ''; }; addEventListener('pageshow', reset);
  $('#cord').onclick = () => { if ($('#ding').textContent) return; $('#wall').classList.add('pull'); setTimeout(() => $('#wall').classList.remove('pull'), 180); $('#ding').textContent = 'Stop requested'; audio(); [[1319, 0], [1047, .28]].forEach(([f, d]) => tone(f, 1.1, .16, 'sine', ac.currentTime + d, ac.destination)); const to = POSTS[Math.floor(Math.random() * POSTS.length)]; setTimeout(() => { location.href = to; }, 1100); };

  /* ---------- the radio: brown noise, rain, and a slow piano that is never in a hurry ---------- */
  let ac, bus, on = false, timer, bar = 0, next = 0;
  function audio() { if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); }
  function tone(f, len, vol, type, t, out) { const o = ac.createOscillator(), v = ac.createGain(); o.type = type; o.frequency.value = f; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(vol, t + .012); v.gain.exponentialRampToValueAtTime(.0004, t + len); o.connect(v).connect(out); o.start(t); o.stop(t + len); return o; }
  function noise(brown) { const b = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; l = (l + .02 * w) / 1.02; d[i] = brown ? l * 3.2 : w; } for (let i = 0; i < 4000; i++) d[i] = d[i] * i / 4000 + d[d.length - 4000 + i] * (1 - i / 4000); const s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.loopEnd = 4 - 4000 / ac.sampleRate; return s; }
  function build() { bus = ac.createGain(); bus.gain.value = 0; bus.connect(ac.destination); const warm = ac.createBiquadFilter(); warm.type = 'lowpass'; warm.frequency.value = 1500; warm.connect(bus); build.keys = warm;
    const eng = noise(true), eg = ac.createGain(), ef = ac.createBiquadFilter(); ef.type = 'lowpass'; ef.frequency.value = 170; eg.gain.value = .5; eng.connect(ef).connect(eg).connect(bus); eng.start(); const rain = noise(false), rg = ac.createGain(), rf = ac.createBiquadFilter(); rf.type = 'bandpass'; rf.frequency.value = 5200; rf.Q.value = .4; rg.gain.value = .022; rain.connect(rf).connect(rg).connect(bus); rain.start(); }
  const hz = n => 440 * 2 ** ((n - 69) / 12), CH = [[50, 57, 60, 64, 65], [43, 53, 57, 59, 64], [48, 55, 59, 62, 64], [45, 55, 60, 61, 67]], TOP = [69, 72, 74, 76, 79];
  function compose() { while (next < ac.currentTime + .4) { const beat = 60 / 72, c = CH[bar % 4], k = build.keys; c.forEach((n, i) => { [0, i ? 2.5 : 2].forEach(b => { const o = tone(hz(n), beat * (b ? 1.7 : 2.6), i ? .034 : .1, i ? 'triangle' : 'sine', next + b * beat + i * .018 + Math.random() * .01, k); o.detune.value = Math.sin(bar + b) * 9; }); }); for (let b = 0; b < 4; b++) { if (b % 2 === 0) { const o = tone(90, .22, .26, 'sine', next + b * beat, bus); o.frequency.exponentialRampToValueAtTime(42, next + b * beat + .12); } else { const s = noise.snip ||= (() => { const b = ac.createBuffer(1, 4000, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < 4000; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / 4000) ** 3; return b; })(), q = ac.createBufferSource(), v = ac.createGain(); q.buffer = s; v.gain.value = .07; q.connect(v).connect(k); q.start(next + b * beat + .02); } if (Math.random() < .42) tone(hz(TOP[Math.floor(Math.random() * 5)]), 1.6, .04, 'triangle', next + (b + (Math.random() < .5 ? .62 : 0)) * beat, k); } bar++; next += beat * 4; } }
  const start = () => { next = Math.max(next, ac.currentTime + .1); clearInterval(timer); timer = setInterval(compose, 150); compose(); };
  $('#radio').onclick = e => { audio(); if (!bus) build(); on = !on; e.target.setAttribute('aria-pressed', on); bus.gain.cancelScheduledValues(ac.currentTime); bus.gain.setTargetAtTime(on ? .8 : 0, ac.currentTime, .35); if (on) start(); else clearInterval(timer); };
  document.addEventListener('visibilitychange', () => { if (!on) return; if (document.hidden) { clearInterval(timer); ac.suspend(); } else { ac.resume(); start(); } });
}
