// Dirceu Quest: overworld, dialogue, battles and a two-channel orchestra.
{
  const $ = s => document.querySelector(s);
  const DATA = JSON.parse($('#data').textContent), POSTS = DATA.posts;
  const post = slug => POSTS.find(p => p.u.includes(slug));
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const T = 16, MW = 64, MH = 48, canvas = $('#screen'), g = canvas.getContext('2d'), ui = $('#ui'), hud = $('#hud'), hint = $('#hint');
  const wait = ms => new Promise(r => setTimeout(r, ms)), pick = a => a[Math.floor(Math.random() * a.length)];

  /* ---------- save file ---------- */
  const fresh = { lv: 1, exp: 0, x: 32, y: 27, dog: false, mult: 1, enc: true, scrolls: [], boss: false, skyrim: 4 };
  let S = { ...fresh };
  try { S = { ...fresh, ...JSON.parse(localStorage.quest || '{}') }; } catch { /* a corrupted save is also a JRPG tradition */ }
  const save = () => { try { localStorage.quest = JSON.stringify(S); } catch { /* private mode */ } };
  const maxHp = () => 14 + S.lv * 6, need = lv => Math.round(8 * lv ** 1.45);

  /* ---------- the island ---------- */
  const map = [];
  for (let y = 0; y < MH; y++) {
    map.push([]);
    for (let x = 0; x < MW; x++) {
      const dx = (x - 31.5) / 30, dy = (y - 23.5) / 21.5, wob = Math.sin(x * .55) * .05 + Math.cos(y * .7 + x * .2) * .06 + Math.sin((x + y) * .33) * .04;
      const d = Math.hypot(dx, dy) + wob;
      map[y].push(d > .98 ? '~' : d > .9 ? 's' : Art.rnd(x, y, 7) > .94 ? ',' : '.');
    }
  }
  const at = (x, y) => map[y]?.[x];
  const fill = (x, y, w, h, t, only) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (at(i, j) && (at(i, j) !== '~' || t === '=') && (!only || only.includes(at(i, j)))) map[j][i] = t; };
  const blob = (cx, cy, rx, ry, t) => { for (let j = 0; j < MH; j++) for (let i = 0; i < MW; i++) if (((i - cx) / rx) ** 2 + ((j - cy) / ry) ** 2 + Art.rnd(i, j, 4) * .25 < 1 && at(i, j) !== '~') map[j][i] = t; };
  blob(14, 11, 9, 6, 'w'); blob(11, 30, 5, 5, 'k'); blob(11, 30, 3.8, 3.8, 'L'); blob(53, 11, 7, 6, 'k');
  blob(19, 38, 4, 3, 't'); blob(47, 21, 4.4, 3, 't'); blob(17, 19, 3.6, 2.6, 't'); blob(45, 35, 4, 3, 't'); blob(36, 7, 5, 2.6, 't');
  fill(23, 14, 20, 17, 'f'); fill(12, 26, 40, 1, '='); fill(32, 5, 1, 37, '='); fill(32, 14, 1, 17, 'f'); fill(20, 11, 13, 1, '='); fill(32, 11, 21, 1, '=');
  fill(11, 26, 1, 5, 'k'); fill(32, 36, 12, 1, '='); fill(20, 35, 13, 1, '='); fill(50, 26, 1, 8, '='); fill(23, 26, 20, 1, 'f');
  fill(5, 23, 54, 1, 'r');

  for (const [x, y, w, h] of [[23, 21, 3, 2], [41, 21, 2, 2], [23, 30, 8, 1], [35, 30, 8, 1], [23, 14, 1, 7], [42, 14, 1, 7], [30, 16, 1, 5], [35, 16, 1, 5]]) fill(x, y, w, h, ',');
  const solid = new Set(), key = (x, y) => y * MW + x;
  const props = [], ents = []; // props are scenery, ents can be talked to
  const prop = (img, x, y, w = 1, h = 1, o = {}) => { // x,y,w,h is the solid footprint in tiles
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) solid.add(key(i, j));
    const p = { img, x, y, w, h, base: (y + h) * T, dx: x * T + (w * T - img.width) / 2, ...o }; props.push(p); if (o.talk) ents.push(p); return p;
  };
  const npc = (name, look, x, y, talk, o = {}) => { const e = { name, spr: look, x, y, w: 1, h: 1, dir: 'down', talk, ...o }; solid.add(key(x, y)); ents.push(e); return e; };

  /* ---------- dialogue ---------- */
  let busy = false;
  const clearUi = () => ui.replaceChildren();
  function box(name, text) {
    const d = document.createElement('div'); d.className = 'win say';
    if (name) { const b = document.createElement('b'); b.textContent = name; d.append(b); }
    const p = document.createElement('p'); p.textContent = text; d.append(p); ui.append(d); return d;
  }
  let advance = null;
  async function say(name, ...lines) {
    for (const l of lines) {
      clearUi(); blip(); const d = box(name, l); d.classList.add('more');
      await new Promise(r => { advance = r; d.onclick = r; }); advance = null;
    }
    clearUi();
  }
  // options: strings, or {t, href} for real links
  function ask(name, text, options, cls = '') {
    clearUi(); blip();
    const m = document.createElement('div'); m.className = 'win menu ' + cls;
    return new Promise(r => {
      options.forEach((o, i) => {
        const el = document.createElement(o.href ? 'a' : 'button'); el.textContent = o.t || o;
        if (o.href) { el.href = o.href; el.addEventListener('click', save); } else el.onclick = () => { clearUi(); r(i); };
        m.append(el);
      });
      if (text) box(name, text); ui.append(m); m.firstChild.focus({ preventScroll: true });
      m.onkeydown = e => {
        const k = [...m.children], i = k.indexOf(document.activeElement), cols = cls === 'fight' ? 2 : 1;
        const step = { ArrowDown: cols, s: cols, ArrowUp: -cols, w: -cols, ArrowRight: 1, d: 1, ArrowLeft: -1, a: -1 }[e.key];
        if (step) { k[(i + step + k.length) % k.length].focus(); e.preventDefault(); e.stopPropagation(); }
        if (e.key === 'Escape' && !cls) { e.stopPropagation(); clearUi(); r(options.length - 1); }
      };
    });
  }
  const read = (p, label = 'Read it') => ({ t: `${label}: “${p.t}”`, href: p.u });

  /* ---------- cast ---------- */
  const P = Art.person;
  const hero = { spr: P({ hat: 'wizard', top: '#3f59dd', hair: '#2b1b16', low: '#2b2f5e', beard: '#2b1b16', wings: true, boots: '#c98d4e' }), x: S.x, y: S.y, px: S.x * T, py: S.y * T, dir: 'down', f: 0 };
  if (solid.has(key(S.x, S.y)) || '~L'.includes(at(S.x, S.y))) { hero.x = 32; hero.y = 27; hero.px = 512; hero.py = 432; }
  const dogSpr = Art.frenchie(), dog = { spr: dogSpr, x: 29, y: 27, px: 29 * T, py: 27 * T, dir: 'down', f: 0 };

  prop(Art.library, 24, 16, 5, 4, { talk: async () => {
    const years = [...new Set(POSTS.map(p => p.y))];
    if (await ask('Librarian', 'Welcome to the library. What you are looking for may be here. What you are avoiding definitely is.', ['Browse the shelves', 'Just enjoying the smell']) === 1) return say('Librarian', 'Take your time. Late fees are only metaphorical.');
    for (;;) {
      const i = await ask('Librarian', 'Which year?', [...years.map(y => `${y}  (${POSTS.filter(p => p.y === y).length})`), 'Leave']);
      if (i === years.length) return;
      const shelf = POSTS.filter(p => p.y === years[i]);
      await ask(String(years[i]), 'You run a finger along the spines.', [...shelf.map(p => ({ t: p.t, href: p.u })), 'Another year']);
    }
  } });
  prop(Art.guild, 36, 16, 5, 4, { talk: async () => {
    await say('Guild clerk', 'This is the Sidekick Guild. Heroes sell things. We make sure somebody competent is standing next to them.');
    await ask('Guild clerk', 'Dirceu? Yes, he works here. He left, and then he came back, which is the plot of most good books.', [{ t: 'Ask what he is doing now', href: '/now/' }, 'Leave']);
  } });
  prop(Art.cafe, 24, 27, 4, 3, { talk: async () => {
    const i = await ask('Barista', 'Sit anywhere. You may travel to the past, but you must come back before the coffee gets cold.', ['To 2024, please', 'To 2007, please', 'Just the coffee']);
    if (i === 2) return say('Barista', 'A sensible order. HP restored. You were not even hurt.');
    const p = i ? POSTS[POSTS.length - 1] : post('2024-recommendations');
    await ask('Barista', i ? 'All the way back, then. They wrote in Portuguese there. Mind the step.' : 'A good year for Japanese novels. Drink up.', [read(p), 'Let the coffee go cold']);
  } });
  prop(Art.home, 37, 27, 4, 3, { talk: async () => {
    const i = await ask('', `Home. A desk with almost nothing on it.\n(Your progress saves by itself. This is just a nice place to sit.)`, ['Sit for a moment', 'Start a new adventure', 'Leave']);
    if (i === 0) await say('', '...', 'You sat. Nothing needed fixing.');
    if (i === 1 && await ask('', 'Erase everything? Your level, your scrolls, the look the dog gave you?', ['No', 'Yes, erase it']) === 1) { localStorage.removeItem('quest'); location.reload(); }
  } });
  prop(Art.tower, 32, 14, 2, 1, { talk: () => say('', 'It is a very tall tower.', 'You look up at it for a while. It does not get shorter.') });
  prop(Art.statue, 33, 30, 2, 2, { talk: async () => {
    await say('', 'A statue. The plaque has been polished by many hands.');
    await ask('Plaque', '“You’re right.”\n— John Romero, co-creator of Doom, to Dirceu', [{ t: 'Demand to see proof', href: '/about/' }, 'Take his word for it']);
  } });
  prop(Art.stone, 30, 30, 1, 1, { talk: async () => {
    await say('', 'A standing stone. One word is carved into it: “now”.');
    await ask('The stone', DATA.now.trim(), [{ t: 'Read the now page', href: '/now/' }, read(post('i-have-a-tattoo-now'), 'Ask who else has it'), 'Return to the present']);
  } });
  prop(Art.cave, 13, 8, 3, 2, { talk: async () => {
    await say('Horned merchant', 'Hey, you. You’re finally awake.');
    const n = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'][S.skyrim] || String(S.skyrim);
    const i = await ask('Horned merchant', `You have bought Skyrim ${n} times. Would you like to buy Skyrim?`, ['Yes', 'No', read(post('breaking-up-with-skyrim'), 'I broke up with it')]);
    if (i === 0) { S.skyrim++; save(); sfx('coin'); await say('Horned merchant', 'A pleasure, as always. This one runs on a refrigerator.'); }
    else await say('Horned merchant', 'Hmm. That is not one of the options I prepared for.', 'I will be here. I am on every platform.');
  } });
  prop(Art.castle, 51, 7, 4, 3, { talk: async () => {
    if (await ask('', 'THE FINAL DUNGEON\nThe door hums with ancient power.', ['Enter', 'Actually, I’m good']) === 1)
      return say('', 'You have developed your character. You know roughly how it ends.', 'You walk away from the final dungeon.\nAchievement unlocked: Knowing What You Like.');
    if (S.lv < 10) return say('Door', `Come back at level 10. You are level ${S.lv}.`, 'Or ask the signpost in town about its experience multiplier. We don’t judge shortcuts here. We love the right kind of shortcut.');
    await say('Final boss', 'So. You have come at last.', 'I will be honest, most people at this point look up the ending on a wiki.');
    const i = await ask('Final boss', 'Shall I just tell you?', ['Yes, spoil it', 'No, fight me']);
    if (i === 1) await say('Final boss', 'I would rather not. It is late and I have a book.');
    await say('Final boss', 'The ending is: you go home, and the dog is pleased to see you.', 'THE END', 'Written, designed and debugged by Dirceu.\nThank you for playing. There is a real blog under all this.');
    location.hash = 'log';
  } });
  prop(Art.busstop, 42, 34, 1, 1, { talk: async () => {
    const i = await ask('Bus stop', 'The next bus leaves in: a while.\nIt takes sixteen hours and has terrible internet.', ['Perfect', read(post('long-bus-rides'), 'Why would anyone want that?'), 'I have places to be']);
    if (i === 0) { fade = 1; await wait(700); await say('', 'You look out of the window. You think of nine good ideas. You write down seven.'); hero.x = 32; hero.y = 41; hero.px = 512; hero.py = 656; fade = 0; await say('', 'You arrive somewhere else, slightly better.'); }
  } });
  prop(Art.sign, 31, 24, 1, 1, { talk: async () => {
    for (;;) {
      const i = await ask('Signpost', 'You are allowed to make the game easier. Nobody is checking.', [`Random encounters: ${S.enc ? 'on' : 'off'}`, `Experience multiplier: x${S.mult}`, 'Done']);
      if (i === 0) S.enc = !S.enc; else if (i === 1) S.mult = { 1: 4, 4: 64, 64: 1 }[S.mult]; else break;
    }
    save(); drawHud();
  } });
  prop(Art.sign, 13, 26, 1, 1, { talk: () => ask('Signpost', 'WARNING: The floor is lava.\nThis is not a metaphor. It used to be a metaphor.', [read(post('the-floor-is-lava')), 'Walk carefully']) });

  const horse = { img: Art.horse[0], frames: Art.horse };
  let horseHere = true;
  const farmer = npc('Farmer', P({ hat: 'straw', top: '#8a6a45', low: '#4c5a80', hair: '#c9c2bb', beard: '#e4dfda', tall: 10, wide: 4 }), 21, 34, async () => {
    if (horseHere) { await say('Neighbour (shouting)', 'Farmer! Your horse has run away! What terrible luck!'); horseHere = false; await say('Farmer', 'We’ll see.'); }
    else { horseHere = true; await say('Neighbour (shouting)', 'Farmer! Your horse came back, and it brought a blog post! What wonderful luck!'); await say('Farmer', 'We’ll see.'); await ask('', 'The horse is carrying something.', [read(post('perspective'), 'Take it'), 'We’ll see']); }
  });
  horse.prop = prop(Art.horse[0], 23, 33, 2, 1, { frames: Art.horse, hidden: () => !horseHere, talk: () => say('Horse', horseHere ? '...' : '(There is no horse here. We’ll see.)') });

  npc('Round villager', P({ wide: 9, tall: 9, top: '#e8743b', skin: '#a9714b', hair: '#1f1512' }), 28, 22, () => say('Round villager', 'Welcome to town! People come in all shapes here. Nobody has ever remarked on it, except me, just now.'));
  npc('Lanky villager', P({ wide: 4, tall: 14, top: '#7fc07a', skin: '#f0c7a4', hair: '#d9813a' }), 40, 24, () => say('Lanky villager', 'If you leave town, listen to the music. It opens right up. I leave town eight times a day.'));
  npc('Squat villager', P({ wide: 8, tall: 4, top: '#b04a9b', skin: '#d99c6c', hair: '#efe7d8', hat: 'bun', long: false }), 34, 21, () => say('Squat villager', 'Tifa is the best, and if you disagree you are wrong.', 'I did not make this rule. I only stand here and say it.'));
  npc('Detective', P({ wide: 6, tall: 8, top: '#4c3a5e', skin: '#f2c49b', hair: '#6b6478', beard: '#3a3244', hat: 'cap' }), 26, 25, async () => { await say('Detective', 'A cozy little murder has taken place. Nobody is very upset, and there is cake.', 'I already know who did it. I read the last chapter first.'); });
  npc('Mage', P({ wide: 6, tall: 9, top: '#7a4fc0', hat: 'wizard', hair: '#e8e2f2', long: true, skin: '#c98a62' }), 38, 21, async () => { await say('Mage', 'I taught a machine to fight monsters for me.', 'Now I spend all day checking whether it actually fought the monsters.'); await ask('Mage', 'Want to see my setup?', [read(post('my-ai-setup')), read(post('learning-with-llms')), 'I fight my own monsters']); });
  npc('Lost tourist', P({ wide: 5, tall: 9, top: '#ffd75e', hair: '#3b2417', long: true, skin: '#eab68d' }), 45, 27, () => say('Lost tourist', 'I got on the streetcar just to see where it would go.', 'It went here! Isn’t that great?'));
  npc('Beach philosopher', P({ wide: 7, tall: 8, top: '#f2c49b', low: '#2f9c9c', hair: '#5a3a22', beard: '#5a3a22' }), 32, 42, () => ask('Beach philosopher', 'If a thing isn’t fun and it isn’t useful, you may put it down. This includes books.', [read(post('vanity-metric'), 'Cite your sources'), 'Put it down']));
  const rival = npc('Another dog', Art.frenchie('#f1e7d6', '#c98d4e', '#fff'), 50, 34, async () => {
    if (S.boss) return say('Another dog', 'Woof.\n(They have agreed to never discuss it.)');
    if (!S.dog) return say('Another dog', 'Woof!\n(What a lovely, friendly dog. Nobody could have a problem with this dog.)');
    await say('Small bulldog', '!!', '!!!!!!!!');
    await battle('dog');
  });
  const strayDog = npc('Small bulldog', dogSpr, 29, 27, async () => {
    const i = await ask('Small bulldog', 'A small French bulldog looks at you as if you are the best thing that has happened all day.', ['Pet the dog', 'Be strong']);
    if (i) return say('Small bulldog', '(It waits. It has all the time in the world, and so do you.)');
    sfx('level'); S.dog = true; joinDog(); save(); await say('', 'The dog joins your party!\nLikes: you. Dislikes: every other dog.');
  });
  function joinDog() { ents.splice(ents.indexOf(strayDog), 1); solid.delete(key(29, 27)); Object.assign(dog, { x: hero.x, y: hero.y, px: hero.px, py: hero.py }); trail.length = 0; }
  const trail = [];
  if (S.dog) joinDog();

  prop(Art.fountain[0], 32, 18, 2, 2, { frames: Art.fountain, talk: async () => { await say('', 'You toss a coin into the fountain and wish for an abundance of opportunities.', 'The fountain wishes for fewer coins.'); } });
  for (const [x, y] of [[29, 24], [36, 24], [23, 24], [42, 25]]) prop(Art.lamp, x, y);
  for (const [x, y] of [[29, 20], [30, 21], [35, 21], [41, 20], [28, 29], [36, 29], [41, 29]]) prop(Art.planter, x, y);
  for (const [x, y] of [[23, 17], [23, 21], [42, 17], [42, 21]]) prop(Art.tree[1], x, y);

  // trees wherever nothing else wanted to be
  for (let y = 1; y < MH - 1; y++) for (let x = 1; x < MW - 1; x++) {
    const t = at(x, y), r = Art.rnd(x, y, 21), clump = Math.sin(x * .42 + 1) + Math.cos(y * .5 + x * .11);
    const free = [-1, 0, 1].every(i => [-1, 0, 1].every(j => !'=fr~L'.includes(at(x + i, y + j)))) && !solid.has(key(x, y));
    if (!free || ents.some(e => Math.abs(e.x - x) < 5 && Math.abs(e.y - y) < 4)) continue;
    if ('.,'.includes(t) && r > (clump > .5 ? .55 : .955)) prop(Art.tree[r * 100 % 2 | 0], x, y);
    if (t === 'w' && r > .72) prop(Art.pine, x, y);
    if ((t === 'w' && r < .06) || (t === 'k' && r > .8 && x > 40)) prop(Art.mountain, x, y);
  }
  const blocked = (x, y) => solid.has(key(x, y)) || !at(x, y) || at(x, y) === '~';

  const ground = [0, 1].map(f => Art.pix(MW * T, MH * T, p => {
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) Art.tile(p, at(x, y), x, y, { u: at(x, y - 1), d: at(x, y + 1), l: at(x - 1, y), r: at(x + 1, y) }, f);
  }, null));

  /* ---------- streetcar ---------- */
  const tram = { x: 10 * T, v: 1, stop: 0, riding: false };
  function moveTram(dt) {
    if (tram.stop > 0) { tram.stop -= dt; return; }
    const was = tram.x; tram.x += tram.v * dt * .045;
    for (const s of [9, 30, 52]) if ((was - s * T) * (tram.x - s * T) < 0) { tram.stop = 2600; if (tram.riding) offTram = true; }
    if (tram.x > 55 * T) tram.v = -1; if (tram.x < 5 * T) tram.v = 1;
  }
  let offTram = false;
  const tramNear = () => !tram.riding && tram.stop > 0 && Math.abs(hero.px + 8 - tram.x - 38) < 46 && Math.abs(hero.y - 23) <= 1;

  /* ---------- walking ---------- */
  const DIR = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };
  const KEYS = { ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right', ArrowUp: 'up', w: 'up', ArrowDown: 'down', s: 'down' };
  const held = []; let path = [], goal = null, steps = 0, started = false;
  const facing = () => { const [dx, dy] = DIR[hero.dir]; return entAt(hero.x + dx, hero.y + dy); };
  const entAt = (x, y) => ents.find(e => x >= e.x && x < e.x + e.w && y >= e.y && y < e.y + e.h && !(e.hidden && e.hidden()));
  async function run(fn) { if (busy) return; busy = true; held.length = 0; path = []; hint.hidden = true; try { await fn(); } finally { busy = false; clearUi(); if (!document.activeElement || document.activeElement === document.body) canvas.focus({ preventScroll: true }); } }
  function talk(e) {
    if (e.spr && e.w === 1) e.dir = { left: 'right', right: 'left', up: 'down', down: 'up' }[hero.dir];
    run(async () => { await e.talk(); });
  }
  function act() {
    if (busy) return;
    if (tramNear()) return run(async () => { if (await ask('', 'The streetcar opens its doors. No destination is displayed.', ['Get on, just to see', 'Not today']) === 0) { tram.riding = true; tram.stop = 0; hint.textContent = 'You are going somewhere!'; hint.hidden = false; } });
    const e = facing(); if (e) talk(e);
  }
  function route(tx, ty) { // breadth-first, polite to furniture
    const prev = new Map([[key(hero.x, hero.y), null]]), q = [[hero.x, hero.y]];
    while (q.length) {
      const [x, y] = q.shift(); if (x === tx && y === ty) break;
      for (const [dx, dy] of Object.values(DIR)) { const a = x + dx, b = y + dy, k = key(a, b); if (!blocked(a, b) && !prev.has(k)) { prev.set(k, [x, y]); q.push([a, b]); } }
    }
    if (!prev.has(key(tx, ty))) return null;
    const out = []; for (let c = [tx, ty]; c && !(c[0] === hero.x && c[1] === hero.y); c = prev.get(key(...c))) out.unshift(c);
    return out;
  }
  canvas.addEventListener('click', ev => {
    if (!started) return; canvas.focus({ preventScroll: true });
    if (busy) { advance && advance(); return; } if (tram.riding) return;
    const r = canvas.getBoundingClientRect(), wx = cam.x + (ev.clientX - r.left) / r.width * canvas.width, wy = cam.y + (ev.clientY - r.top) / r.height * canvas.height;
    if (tramNear() && wx > tram.x && wx < tram.x + 76 && wy > 23 * T - 22 && wy < 24 * T) return act();
    let tx = wx / T | 0, ty = wy / T | 0;
    const e = [...ents].reverse().find(e => !(e.hidden && e.hidden()) && wx >= e.x * T - 2 && wx < (e.x + e.w) * T + 2 && wy < (e.y + e.h) * T && wy > (e.y + e.h) * T - (e.img ? e.img.height : 34)); goal = null;
    if (e) {
      const spots = []; for (let i = e.x; i < e.x + e.w; i++) spots.push([i, e.y + e.h], [i, e.y - 1]); for (let j = e.y; j < e.y + e.h; j++) spots.push([e.x - 1, j], [e.x + e.w, j]);
      const best = spots.filter(s => !blocked(...s)).map(s => [s, route(...s)]).filter(s => s[1]).sort((a, b) => a[1].length - b[1].length || Math.abs(a[0][0] - e.x - e.w / 2) - Math.abs(b[0][0] - e.x - e.w / 2))[0];
      if (!best) return; path = best[1]; goal = { e, s: best[0] }; if (!path.length) arrive(); return;
    }
    path = blocked(tx, ty) ? [] : route(tx, ty) || [];
  });
  function arrive() {
    if (!goal) return; const { e, s: [x, y] } = goal; goal = null;
    hero.dir = y >= e.y + e.h ? 'up' : y < e.y ? 'down' : x < e.x ? 'right' : 'left'; talk(e);
  }
  addEventListener('keydown', e => {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (!started || e.metaKey || e.ctrlKey || e.altKey || scrollY > innerHeight * .5) return;
    const onButton = document.activeElement?.closest?.('a,button');
    if ((k === 'Enter' || k === ' ' || k === 'z') && !onButton) { e.preventDefault(); if (e.repeat) return; if (advance) advance(); else act(); return; }
    if (k === 'Escape' && !busy) { menu(); return; }
    if (KEYS[k]) { if (!onButton || !busy) e.preventDefault(); if (!busy && !held.includes(KEYS[k])) { held.unshift(KEYS[k]); path = []; goal = null; } }
  });
  addEventListener('keyup', e => { const d = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key], i = held.indexOf(d); if (i >= 0) held.splice(i, 1); });
  addEventListener('blur', () => { held.length = 0; });

  let move = null;
  function walker(dt) {
    if (tram.riding) {
      hero.px = tram.x + 30; hero.py = 23 * T;
      if (offTram) { offTram = false; tram.riding = false; hero.x = Math.round(hero.px / T); hero.y = 24; while (blocked(hero.x, 24)) hero.x++; hero.px = hero.x * T; hero.py = 24 * T; dog.x = hero.x; dog.y = 24; dog.px = hero.px; dog.py = hero.py; trail.length = 0; run(() => say('', 'You got off here, for no particular reason. A good street. Something to eat nearby.')); }
      return;
    }
    if (move) {
      move.t += dt / 125; const k = Math.min(1, move.t);
      hero.px = (move.x + (hero.x - move.x) * k) * T; hero.py = (move.y + (hero.y - move.y) * k) * T; hero.f = k < .5 ? 1 : 0;
      if (S.dog) { dog.px = (move.dx + (dog.x - move.dx) * k) * T; dog.py = (move.dy + (dog.y - move.dy) * k) * T; dog.f = k < .5 ? 0 : 1; }
      if (k < 1) return; move = null; landed(); if (busy) return;
    }
    if (busy) return;
    let d = held[0];
    if (path.length) { const [x, y] = path.shift(); d = x > hero.x ? 'right' : x < hero.x ? 'left' : y > hero.y ? 'down' : 'up'; if (path.length === 0 && goal) hero.last = true; }
    if (!d) return;
    hero.dir = d; const [dx, dy] = DIR[d], nx = hero.x + dx, ny = hero.y + dy;
    if (blocked(nx, ny)) { path = []; return; }
    move = { t: 0, x: hero.x, y: hero.y, dx: dog.x, dy: dog.y };
    if (S.dog) { const ox = hero.x - dog.x, oy = hero.y - dog.y; if (ox || oy) dog.dir = ox > 0 ? 'right' : ox < 0 ? 'left' : oy > 0 ? 'down' : 'up'; dog.x = hero.x; dog.y = hero.y; }
    hero.x = nx; hero.y = ny;
  }
  function landed() {
    S.x = hero.x; S.y = hero.y; const t = at(hero.x, hero.y);
    if (!path.length && goal) { arrive(); return; }
    if (t === 'L') { sfx('hurt'); hurtFlash = 1; if (Math.random() < .2) run(() => say('', 'Ow. Ow. Ow. Ow.\n(You could make this fun by doing it five times faster.)')); }
    if (t === 't' && S.enc && ++steps > 4 && Math.random() < .14) { steps = 0; run(() => battle(pick(foesFor()))); }
    song.open = 'f=r'.includes(t) && hero.x > 21 && hero.x < 44 && hero.y > 12 && hero.y < 32 ? 0 : 1;
    if (hero.x % 4 === 0) save();
  }

  /* ---------- battles ---------- */
  const FOES = {
    flaky: { n: 'Flaky Test', hp: 16, xp: 9, in: 'A Flaky Test appears! It was fine a second ago!', p: 'unblock-yourself', a: ['Flaky Test passes!', 'Flaky Test fails! Nobody touched anything!', 'Flaky Test asks to be re-run.'], end: 'You gave it a bigger machine. It calmed right down.' },
    vanity: { n: 'Vanity Metric', hp: 24, xp: 14, in: 'A Vanity Metric struts out of the grass! It has finished 112 books this year!', p: 'vanity-metric', a: ['Vanity Metric mentions how many books it has read.', 'Vanity Metric shows you its streak.', 'Vanity Metric waits to be asked about its reading.'], end: 'You asked what it liked about any of them. It dissolved.' },
    tab: { n: 'Just One More Tab', hp: 14, xp: 8, in: 'Just One More Tab drifts by! It will only take a minute!', p: 'blocking-websites', a: ['It autocompletes itself.', 'It shows you something outrageous. You lose 25 minutes.', 'It refreshes, just in case.'], end: 'A single word appears where it stood: “now.”' },
    todo: { n: 'Growing To-Do List', hp: 26, xp: 13, in: 'A Growing To-Do List unrolls in your path!', p: 'minimalism-and-to-do-lists', a: ['It adds an item.', 'It adds an item called “sort this list”.', 'It asks which app you’d like to migrate to.'], end: 'You deleted it. Nothing bad happened. Nothing ever does.' },
    missed: { n: 'Missed Day', hp: 18, xp: 10, in: 'A Missed Day blocks the way! Your streak is ruined, it says!', p: 'missed-a-day', a: ['Missed Day suggests starting over in January.', 'Missed Day suggests giving up entirely.', 'Missed Day points at the empty square.'], end: 'You showed up the next day. It had no plan for that.' },
    should: { n: 'You Should', hp: 28, xp: 16, in: 'You Should looms over you, wagging!', p: 'am-i-having-fun', a: ['You Should reminds you about networking.', 'You Should has some thoughts on your potential.', 'You Should says “supposed to” very slowly.'], end: 'You asked if you were having fun. You Should had no further questions.' },
    driver: { n: 'Other Driver', hp: 22, xp: 12, in: 'Other Driver honks into view! It is going too slowly! It is going too fast!', p: 'what-if-im-wrong', a: ['Other Driver honks.', 'Other Driver was driving like you were, yesterday.', 'Other Driver does not use the indicator.'], end: 'You wondered what if you were wrong. You waved. It waved back.' },
    dog: { n: 'Another Dog', hp: 60, xp: 120, in: 'ANOTHER DOG draws near!\n(It would like to be friends.)', a: ['Another Dog wags its tail! 0 damage!', 'Another Dog offers its ball!', 'Another Dog rolls over!'], end: 'Another Dog lies down for a nap. Your dog declares total victory.' },
  };
  const foesFor = () => { const all = Object.keys(FOES).filter(k => k !== 'dog'), unread = all.filter(k => !S.scrolls.includes(k)); return unread.length && Math.random() < .75 ? unread : all; };
  let fight = null, fade = 0, fadeNow = 0, hurtFlash = 0, hp = maxHp();
  async function battle(id) {
    const F = FOES[id]; let left = F.hp, dug = 0; hp = maxHp();
    sfx('battle'); fade = 1; await wait(calm ? 50 : 420); fight = { id, hit: 0, t: 0, out: 0 }; fade = 0; song.battle = true; drawHud();
    await say('', F.in);
    let won = false;
    while (hp > 0) {
      const i = await ask('', '', ['Fight', 'Be right', 'We’ll see', 'Run'], 'fight'); let dmg = 0;
      if (i === 0) { dmg = 5 + S.lv * 2 + Math.floor(Math.random() * 5); if (Math.random() < .12) { dmg *= 3; sfx('crit'); await say('', 'A critical hit!'); } else sfx('hit'); }
      if (i === 1) {
        await say('Dirceu', pick(['“Actually, ” you begin.', 'You produce a screenshot from John Romero.', 'You are right. You say so, calmly.']));
        if (Math.random() < .55) { dmg = 9999; sfx('crit'); } else { await say('', `${F.n} says “let’s agree to disagree.”\nIt is infuriating!`); }
      }
      if (i === 2) { dug = 1; await say('', pick(['You take no position on whether this is good or bad luck.', 'You wait. The neighbours are baffled.'])); hp = Math.min(maxHp(), hp + 8); sfx('coin'); drawHud(); }
      if (i === 3) { if (id === 'dog' || Math.random() < .2) await say('', id === 'dog' ? 'Your dog refuses to leave!' : 'You trip over your own winged boots!'); else { await say('', 'You leave whenever you want. This is allowed.'); break; } }
      if (dmg) { left -= dmg; fight.hit = 1; await say('', `${F.n} takes ${dmg} damage!`); }
      if (left > 0 && S.dog && Math.random() < .55) {
        const nap = id !== 'dog' && Math.random() < .4, d = id === 'dog' ? 17 : 4 + S.lv; if (!nap) { left -= d; fight.hit = 1; sfx('hit'); }
        await say('', nap ? 'Your dog snores. Morale improves!' : id === 'dog' ? `Your dog barks with his entire body! ${d} damage!` : `Your dog headbutts it! ${d} damage!`);
      }
      if (left <= 0) { won = true; break; }
      const harm = id === 'dog' ? 0 : Math.max(1, Math.round((2 + Math.random() * 5) * (dug ? .4 : 1))); dug = 0;
      if (harm) { hp -= harm; sfx('hurt'); ui.parentNode.classList.add('shake'); setTimeout(() => ui.parentNode.classList.remove('shake'), 260); }
      drawHud(); await say('', pick(F.a) + (harm ? `\nYou take ${harm} damage.` : ''));
    }
    if (won) {
      fight.out = .01; sfx('win'); const xp = F.xp * S.mult; S.exp += xp; if (id === 'dog') S.boss = true;
      await say('', F.end, `You gain ${xp} experience points!`); let up = 0;
      while (S.lv < 99 && S.exp >= need(S.lv)) { S.exp -= need(S.lv); S.lv++; up++; }
      hp = maxHp(); drawHud();
      if (up) { sfx('level'); await say('', `You are now level ${S.lv}!${S.lv === 99 ? '\nThere is nothing left to grind. A great calm settles over you.' : up > 5 ? `\nThat was ${up} levels at once. A good shortcut is its own reward.` : ''}`); }
      if (F.p) {
        const p = post(F.p), first = !S.scrolls.includes(id); if (first) S.scrolls.push(id); save();
        const n = Object.keys(FOES).length - 1;
        await ask('', `It dropped a scroll!${first ? ` (${S.scrolls.length} of ${n} found)` : ''}`, [read(p), S.scrolls.length === n && first ? 'That’s all of them! Bask' : 'Keep grinding']);
      }
    } else if (hp <= 0) { hp = maxHp(); await say('', 'You are defeated!\nYou lose nothing. It’s a blog.'); hero.x = 32; hero.y = 28; hero.px = 512; hero.py = 448; Object.assign(dog, { x: 32, y: 28, px: 512, py: 448 }); }
    save(); fade = 1; await wait(calm ? 50 : 300); fight = null; song.battle = false; fade = 0; drawHud();
  }

  function drawHud() { hud.textContent = `Dirceu  Lv ${S.lv}\nHP ${Math.max(0, hp)}/${maxHp()}`; }
  const menu = () => run(async () => {
    for (;;) {
      const i = await ask('', `Level ${S.lv}. Next level in ${Math.max(0, need(S.lv) - S.exp)} EXP.\nScrolls found: ${S.scrolls.length} of ${Object.keys(FOES).length - 1}. Copies of Skyrim: ${S.skyrim}.`,
        [{ t: 'Read a random post', href: pick(POSTS).u }, { t: 'All posts', href: '#log' }, `Music: ${song.on ? 'on' : 'off'}`, `Random encounters: ${S.enc ? 'on' : 'off'}`, 'Back to the game']);
      if (i === 2) song.on ? stop() : play(); else if (i === 3) { S.enc = !S.enc; save(); } else return;
    }
  });
  $('#menubtn').onclick = () => { if (!busy) menu(); };
  ui.addEventListener('click', e => { if (e.target.closest('a[href="#log"]')) { clearUi(); busy = false; } });

  /* ---------- music: the whole map opens up when you leave town ---------- */
  const song = { on: false, open: 0, battle: false }; let ac, out, loop, beat = 0, next = 0, openness = 0;
  const hz = n => 440 * 2 ** ((n - 69) / 12);
  function note(type, n, t, len, vol) { const o = ac.createOscillator(), v = ac.createGain(); o.type = type; o.frequency.value = hz(n); v.gain.setValueAtTime(vol, t); v.gain.setValueAtTime(vol, t + len * .7); v.gain.linearRampToValueAtTime(0, t + len); o.connect(v).connect(out); o.start(t); o.stop(t + len); }
  function hat(t, vol) { const b = ac.createBufferSource(), v = ac.createGain(); b.buffer = hat.b ||= (() => { const b = ac.createBuffer(1, 1500, 44100), d = b.getChannelData(0); for (let i = 0; i < 1500; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / 1500) ** 2; return b; })(); v.gain.value = vol; b.connect(v).connect(out); b.start(t); }
  const CH = [[48, 52, 55], [55, 59, 62], [57, 60, 64], [53, 57, 60], [48, 52, 55], [52, 55, 59], [53, 57, 60], [55, 59, 62]];
  const LEAD = [76, 0, 74, 72, 0, 67, 72, 74, 79, 0, 0, 78, 79, 74, 0, 0, 76, 0, 74, 72, 0, 69, 72, 76, 77, 0, 76, 74, 72, 0, 0, 0, 76, 77, 79, 0, 84, 0, 79, 0, 83, 0, 79, 76, 0, 0, 74, 76, 77, 0, 81, 0, 79, 77, 76, 0, 74, 0, 0, 71, 74, 0, 0, 0];
  const FIGHT = [57, 57, 60, 57, 63, 62, 60, 57, 57, 57, 60, 57, 65, 63, 62, 60];
  function tick() {
    while (next < ac.currentTime + .15) {
      const s = beat % 64, c = CH[s >> 3], d = song.battle ? .115 : .175; openness += ((song.battle ? 1 : song.open) - openness) * .12; const o = openness;
      if (song.battle) { note('square', FIGHT[s % 16] + 12, next, d * .9, .035); note('triangle', FIGHT[s % 16] - 12, next, d * .9, .12); if (s % 2) hat(next, .05); if (s % 16 === 0) note('square', 81, next, d * 5, .02); }
      else {
        if (LEAD[s]) { note('square', LEAD[s], next, d * 1.7, .022 + .014 * o); if (o > .4) note('square', LEAD[s] - 12, next, d * 1.7, .012 * o); }
        if (s % 4 === 0) note('triangle', c[0] - 12, next, d * 3, .11); if (s % 4 === 2 && o > .3) note('triangle', c[2] - 12, next, d * 1.6, .09 * o);
        if (o > .25) note('square', c[[0, 1, 2, 1][s % 4]] + 12, next, d * .8, .011 * o); if (o > .5) { if (s % 2 === 0) hat(next, .03 * o); if (s % 8 === 4) hat(next, .08 * o); }
      }
      beat++; next += d;
    }
  }
  const audio = () => { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.connect(ac.destination); } ac.resume(); };
  function play() { audio(); song.on = true; next = ac.currentTime + .08; clearInterval(loop); loop = setInterval(tick, 40); }
  function stop() { song.on = false; clearInterval(loop); }
  document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) { clearInterval(loop); ac.suspend(); } else { ac.resume(); if (song.on) play(); } });
  const SFX = { hit: [[52, .05], [45, .08]], crit: [[60, .04], [72, .05], [84, .12]], hurt: [[45, .06], [40, .1]], coin: [[83, .06], [88, .18]], level: [[72, .09], [72, .09], [72, .09], [79, .3]], win: [[67, .08], [72, .08], [76, .08], [79, .2]], battle: [[72, .05], [66, .05], [72, .05], [66, .05], [60, .15]], blip: [[84, .02]] };
  function sfx(k) { if (!song.on) return; let t = ac.currentTime; for (const [n, l] of SFX[k]) { note('square', n, t, l, k === 'blip' ? .012 : .05); t += l; } }
  const blip = () => sfx('blip');

  /* ---------- drawing ---------- */
  const cam = { x: 0, y: 0 };
  function resize() { const W = canvas.clientWidth, H = canvas.clientHeight, s = Math.max(2, Math.min(6, Math.round(Math.min(W * 1.25, H) / 215))); canvas.width = Math.ceil(W / s); canvas.height = Math.ceil(H / s); g.imageSmoothingEnabled = false; }
  addEventListener('resize', resize); resize();
  const shadow = (x, y, w) => { g.fillStyle = 'rgba(20,10,60,.26)'; g.fillRect(x - w, y - 1, w * 2, 2); g.fillRect(x - w + 2, y - 2, w * 2 - 4, 4); };
  function body(c, t) {
    const i = c.spr[c.dir][c.f || 0], bob = c === hero || c === dog || calm ? 0 : Math.floor(t / 450 + c.x) % 2; const x = c.px ?? c.x * T, y = c.py ?? c.y * T;
    shadow(x + 8, y + 14, i.width > 24 ? 6 : 7); g.drawImage(i, Math.round(x + 8 - i.width / 2), Math.round(y + 15 - i.height + (bob ? 1 : 0)), i.width, i.height - (bob ? 1 : 0));
  }
  function overworld(t, dt) {
    moveTram(dt); walker(dt);
    const W = canvas.width, H = canvas.height, intro = !started && !calm;
    const cx = intro ? 32 * T + Math.sin(t / 9000) * 110 : hero.px + 8, cy = intro ? 19 * T + Math.cos(t / 7000) * 30 : hero.py - 2 + (busy ? 26 : 0);
    const k = started && !calm ? .14 : 1; const tx = Math.max(-40, Math.min(MW * T - W + 40, cx - W / 2)), ty = Math.max(-40, Math.min(MH * T - H + 40, cy - H / 2));
    cam.fx = (cam.fx ?? tx) + (tx - (cam.fx ?? tx)) * k; cam.fy = (cam.fy ?? ty) + (ty - (cam.fy ?? ty)) * k; cam.x = Math.round(cam.fx); cam.y = Math.round(cam.fy);
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#2d7acb'; g.fillRect(0, 0, W, H); g.translate(-cam.x, -cam.y);
    const fr = calm ? 0 : Math.floor(t / 620) % 2; g.drawImage(ground[fr], 0, 0);
    const L = props.filter(p => !(p.hidden && p.hidden()) && p.dx + p.img.width > cam.x && p.dx < cam.x + W && p.base > cam.y && p.base - p.img.height < cam.y + H).map(p => [p.base - 1, () => { const i = p.frames ? p.frames[fr] : p.img; if (p.w < 3) shadow(p.dx + i.width / 2, p.base - 1, Math.min(14, i.width / 2 - 2)); g.drawImage(i, Math.round(p.dx), p.base - i.height + 1); }]);
    for (const e of ents) if (e.spr) L.push([e.y * T + 15, () => body(e, t)]);
    if (S.dog && !tram.riding && started) L.push([dog.py + 14, () => body(dog, t)]);
    if (!tram.riding && started) L.push([hero.py + 15.5, () => { body(hero, t); if (at(hero.x, hero.y) === 't') { g.fillStyle = '#3b9a45'; for (let i = 0; i < 5; i++) g.fillRect(hero.px + i * 3 + 1, hero.py + 10, 1, 5); } }]);
    L.push([23 * T + 14, () => { g.drawImage(Art.streetcar, Math.round(tram.x), 23 * T - 25); if (tram.riding) { g.save(); g.beginPath(); g.rect(Math.round(tram.x) + 39, 23 * T - 13, 9, 8); g.clip(); g.drawImage(hero.spr.down[0], Math.round(tram.x) + 31, 23 * T - 29); g.restore(); } }]);
    L.sort((a, b) => a[0] - b[0]).forEach(l => l[1]());
    if (started && !busy) {
      const e = !move && facing(), near = tramNear(); if (e) { const b = Math.floor(t / 300) % 2, x = Math.round((e.x + e.w / 2) * T), y = (e.y + e.h) * T - (e.img ? e.img.height : 36) - 9 + b; g.fillStyle = '#1a1230'; g.fillRect(x - 6, y - 4, 13, 9); g.fillRect(x - 2, y + 5, 5, 2); g.fillStyle = '#fff'; g.fillRect(x - 5, y - 3, 11, 7); g.fillStyle = '#c8372d'; g.fillRect(x - 3, y, 2, 2); g.fillRect(x, y, 2, 2); g.fillRect(x + 3, y, 2, 2); }
      const h = near ? 'The streetcar is here. Enter (or tap it) to get on.' : null; if (h) { hint.textContent = h; hint.hidden = false; tramHint = true; } else if (tramHint) { hint.hidden = true; tramHint = false; }
    }
  }
  let tramHint = false;
  function battlefield(t, dt) {
    const W = canvas.width, H = canvas.height, hor = Math.round(H * .46); g.setTransform(1, 0, 0, 1, 0, 0);
    ['#3a6fd8', '#5b8fe8', '#86b4f2', '#b7d8fa'].forEach((c, i) => { g.fillStyle = c; g.fillRect(0, Math.round(hor * i / 4), W, hor / 4 + 1); });
    for (let i = 0; i < 9; i++) { const x = i * W / 7 - 20, r = 26 + Art.rnd(i, 1) * 22; g.fillStyle = i % 2 ? '#3f8f63' : '#4b9d6c'; for (let y = 0; y < r; y++) { const w = Math.sqrt(1 - ((r - y) / r) ** 2) * 60; g.fillRect(x - w | 0, hor - r + y | 0, w * 2, 1); } }
    ['#6cc257', '#61b74f', '#55aa47', '#4a9b40', '#3f8b39'].forEach((c, i) => { const y = hor + (H - hor) * (i / 5) ** 1.4; g.fillStyle = c; g.fillRect(0, y | 0, W, H); });
    for (let i = 0; i < 60; i++) { const y = hor + 4 + Art.rnd(i, 3) * (H - hor), x = Art.rnd(i, 9) * W; g.fillStyle = i % 5 ? '#a0dd7e' : '#fff'; g.fillRect(x | 0, y | 0, 2, 1); }
    fight.hit = Math.max(0, fight.hit - dt / 380); if (fight.out) fight.out += dt / 500;
    const m = Art.monsters[fight.id], z = Math.max(1, Math.min(2, Math.floor(H / 125))), bob = calm ? 0 : Math.round(Math.sin(t / 300) * 2), x = Math.round(W / 2 - 36 * z + (fight.hit ? Math.sin(t / 18) * 5 * fight.hit : 0)), y = Math.round(H * .56 - 62 * z);
    if (fight.out < 1) { shadow(W / 2, y + 70 * z, 26 * z); if (!(fight.hit && Math.floor(t / 60) % 2)) { const cut = Math.floor((fight.out || 0) * 72); g.drawImage(m, 0, cut, 72, 72 - cut, x, y + bob + cut * z, 72 * z, (72 - cut) * z); } }
  }
  let last = 0;
  function frame(t) {
    requestAnimationFrame(frame); const dt = Math.min(50, t - last); last = t;
    if (scrollY > innerHeight || document.hidden) return;
    fight ? battlefield(t, dt) : overworld(t, dt);
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (hurtFlash > 0) { g.fillStyle = `rgba(255,60,40,${hurtFlash * .4})`; g.fillRect(0, 0, canvas.width, canvas.height); hurtFlash -= dt / 260; }
    fadeNow += Math.sign(fade - fadeNow) * Math.min(Math.abs(fade - fadeNow), dt / 260);
    if (fadeNow > 0) { g.fillStyle = '#0b0b24'; const n = Math.ceil(canvas.height / 14); for (let i = 0; i < n; i++) i % 2 ? g.fillRect(0, i * 14, canvas.width * fadeNow, 14) : g.fillRect(canvas.width * (1 - fadeNow), i * 14, canvas.width, 14); }
  }
  requestAnimationFrame(frame);

  document.querySelectorAll('[data-start]').forEach(b => b.onclick = () => {
    started = true; $('#title').classList.add('gone'); hud.hidden = $('#menubtn').hidden = false; drawHud(); if (b.dataset.start === 'music') play(); canvas.focus({ preventScroll: true });
    const back = S.lv > 1 || S.dog;
    hint.textContent = back ? 'Welcome back. The world waited for you.' : matchMedia('(pointer: coarse)').matches ? 'Tap to walk. Tap people and buildings to talk.' : 'Arrows or WASD to walk, Enter to talk. Or just click things.'; hint.hidden = false;
  });
  if (S.lv > 1 || S.dog) document.querySelector('[data-start=music]').textContent = `Continue (Lv ${S.lv})`;
}
