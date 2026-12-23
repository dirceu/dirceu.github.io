// The Internet v. Dirceu. You are the prosecution. Good luck.
{
  const $ = s => document.querySelector(s), court = $('#court'), who = $('#who'), line = $('#line'), choices = $('#choices'), locker = $('#locker');
  const EX = JSON.parse($('#data').textContent), find = slug => EX.find(e => e.u.includes(slug));
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, pause = ms => new Promise(r => setTimeout(r, calm ? Math.min(ms, 200) : ms));

  /* ---------- sound: a gavel, a bark and a small amount of typing ---------- */
  let ac, loud = false;
  const tone = (f, len, type = 'square', vol = .05, to = f, at = 0) => {
    if (!loud) return; const t = ac.currentTime + at, o = ac.createOscillator(), v = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len); v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.0005, t + len);
    o.connect(v).connect(ac.destination); o.start(t); o.stop(t + len);
  };
  const knock = () => [0, .16].forEach(d => tone(190, .12, 'triangle', .4, 60, d));
  const bark = () => { tone(330, .1, 'sawtooth', .13, 140); tone(280, .13, 'sawtooth', .13, 110, .15); };
  const squeak = () => [0, .1, .23].forEach((d, i) => tone(900 + i * 160, .09, 'sine', .1, 1700, d));
  $('#sound').onclick = e => {
    loud = !loud; if (loud) { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); knock(); }
    e.target.textContent = `Sound: ${loud ? 'on' : 'off'}`; e.target.setAttribute('aria-pressed', loud);
  };

  /* ---------- staging ---------- */
  const view = (v, o = {}) => { court.dataset.view = v; if (o.mood) court.dataset.mood = o.mood; if (o.face) court.dataset.face = o.face; };
  const poke = (cls, ms = 520) => { court.classList.remove(cls); void court.offsetWidth; court.classList.add(cls); setTimeout(() => court.classList.remove(cls), ms); };
  async function burst(word) { // a big spiky shout
    const n = 26, pts = []; for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, r = i % 2 ? .76 : 1 + (i * 7 % 5) * .05; pts.push(`${500 + Math.cos(a) * 470 * r},${260 + Math.sin(a) * 215 * r}`); }
    $('#burst').innerHTML = `<svg viewBox="0 0 1000 520"><polygon points="${pts}" fill="#fff" stroke="#1d1a2b" stroke-width="16" stroke-linejoin="round"/><text x="500" y="298" text-anchor="middle" textLength="${Math.min(700, word.length * 74)}" lengthAdjust="spacingAndGlyphs" transform="rotate(-6 500 260)">${word}</text></svg>`;
    poke('shake'); tone(120, .35, 'sawtooth', .16, 50); await pause(960); $('#burst').textContent = '';
  }

  let speech = 0, skip = null;
  function utter(name, text, told) { // the whole line is always in the page; the ink just arrives gradually
    const my = ++speech; who.textContent = name; line.className = told ? 'told' : ''; line.textContent = '';
    const shown = document.createElement('span'), rest = document.createElement('span'); rest.className = 'rest'; rest.textContent = text; line.append(shown, rest);
    return new Promise(done => {
      const end = () => { if (my !== speech) return; shown.textContent = text; rest.textContent = ''; court.classList.remove('speaking'); skip = null; done(); };
      if (calm) return end(); let i = 0; skip = end; court.classList.add('speaking');
      const go = () => { if (my !== speech || !skip) return; i += 1; if (i >= text.length) return end(); shown.textContent = text.slice(0, i); rest.textContent = text.slice(i); if (i % 3 === 0) tone(name === 'The Judge' ? 150 : 420, .03, 'square', .018); setTimeout(go, '.!?,:'.includes(text[i - 1]) ? 110 : 19); }; go();
    });
  }
  line.onclick = () => { if (skip) skip(); else if (choices.children.length === 1) choices.firstChild.click(); };
  const buttons = opts => new Promise(r => { choices.replaceChildren(...opts.map((o, i) => { const el = document.createElement(o.href ? 'a' : 'button'); el.className = 'btn' + (i || opts.length === 1 ? ' alt' : ''); el.textContent = o.t || o; if (o.href) el.href = o.href; else el.onclick = () => { if (skip) skip(); choices.replaceChildren(); r(i); }; return el; })); choices.firstChild.focus({ preventScroll: true }); });
  const ask = async (name, text, opts) => { utter(name, text); return buttons(opts); };
  const J = 'The Judge', D = 'Dirceu', C = 'Clerk', US = 'You, for the prosecution';
  // a script is a list of [speaker, text, staging]
  async function play(script) {
    for (const [name, text, o = {}] of script) {
      view(o.view || { [J]: 'judge', [D]: 'stand', 'The Jury': 'jury' }[name] || court.dataset.view, o);
      if (o.bang) { poke('bang'); knock(); } if (o.bark) bark(); if (o.squeak) squeak(); if (o.shake) poke('shake');
      await ask(name, text, [o.next || 'Go on']);
    }
  }

  /* ---------- patience, measured in biscuits ---------- */
  let biscuits = 5; const BONE = c => `<svg class="${c}" viewBox="0 0 40 20" aria-hidden="true"><path fill="#b4552f" stroke="#1d1a2b" stroke-width="2.5" d="M12 6h16c0-6 9-6 8 0 4 1 4 7 0 8 1 6-8 6-8 0H12c0 6-9 6-8 0-4-1-4-7 0-8-1-6 8-6 8 0z"/></svg>`;
  const showBiscuits = () => { $('#patience b').innerHTML = `<span class="sr" aria-label="${biscuits} of 5 biscuits">${[0, 1, 2, 3, 4].map(i => BONE(i < biscuits ? '' : 'gone')).join('')}</span>`; };

  /* ---------- the case ---------- */
  const TESTIMONY = [
    { say: 'The only thing you should know about me is that I am right.', face: 'smug', press: [[US, 'About what, exactly?'], [D, 'I left that open. It has saved a lot of time.', { face: 'smug' }], [J, 'The court admires the efficiency.', { mood: 'stern' }]] },
    { say: 'I have this in writing from John Romero, who co-created Doom. He said “you’re right”. It got three likes.', face: 'smug', press: [[US, 'And what were you right about?'], [D, 'The screenshot does not say. The screenshot says I was right.', { face: 'smug' }], ['The Jury', '...', { squeak: true }], [J, 'The jury is twelve rubber ducks. They have debugged worse.', {}]] },
    { say: 'Tifa is the best, and if you disagree you are wrong.', face: 'smug', press: 'tifa' },
    { say: 'You may stop reading a book whenever you like. I skipped the start of Sapiens and loved the rest.', face: 'smug', press: [[US, 'So you never found out how it begins?'], [D, 'I am told there were apes.', { face: 'smug' }], [J, 'The court ate the first three chapters of its own law degree. Continue.', {}]] },
    { say: 'I bought Skyrim four times, and each purchase was reasonable.', face: 'sweat', press: [[US, 'Four times?'], [D, 'PlayStation 3. Steam. PlayStation 4. Those were research.', { face: 'smug' }], [US, 'And the Switch?'], [D, 'I could play it on the bus.', { face: 'sweat' }], [J, 'I have sniffed this argument from every side and I cannot find the hole.', {}]] },
    { say: 'And in all my years of being right, I have never once stopped to wonder whether I wasn’t.', face: 'sweat', press: [[US, 'Never? Not even once?'], [D, 'Not that I ever published.', { face: 'sweat' }], [J, 'Interesting. My ears went up.', { mood: 'shock' }]] },
  ];
  const SPECIFIC = {
    'breaking-up-with-skyrim': [[D, 'Yes, I broke up with it. I was right to. I was also right to buy it. These were different days.', { face: 'smug' }]],
    'vanity-metric': [[D, 'That is my own argument, printed out and handed back to me. Thank you.', { face: 'smug' }]],
    'help-me-help-you': [[D, 'Gladly. Try a different one.', { face: 'smug' }]],
    'am-i-having-fun': [[J, 'I am, yes. Thank you for asking. Overruled.', { mood: 'stern' }]],
    'i-have-a-tattoo-now': [[D, 'It says “now”. I check it, and it has been correct every single time.', { face: 'smug' }]],
    'long-bus-rides': [[J, 'A dog may ride the bus in a bag. I dislike this law. Overruled.', { bark: true }]],
    'perspective': [[J, 'From down here, everyone looks wrong. That proves nothing.', { mood: 'stern' }]],
    'browsers-gone-wild': [[D, 'That was 2008. We all said things about browsers.', { face: 'sweat' }], [J, 'The statute of limitations on browser opinions is one release.', {}]],
    'usando-emacs': [[J, 'The court will not be hearing arguments about editors. The court has a life.', { bang: true }]],
    'why-you-should-switch-to-git': [[D, 'In 2008 I told people to switch to git. I would like that read out slowly.', { face: 'smug' }], [J, 'That is the most right anyone has been in this room. Overruled.', { bang: true }]],
    '2024-recommendations': [[D, 'Page down to “Tifa”. I’ll wait.', { face: 'smug' }]],
    'learning-with-llms': [[J, 'I asked a machine to rule on this. It said I was absolutely right. Overruled.', { mood: 'stern' }]],
  };
  const NOPE = [
    [[J, 'This is a blog post. It is quite a nice one. Overruled.', { bang: true }]],
    [[D, 'I stand by it. Also, I am made of crayon, so I stand by most things.', { face: 'smug' }]],
    [[J, 'I have buried better evidence than this. In the garden. Overruled.', { bang: true }]],
    [['The Jury', '(One duck falls over. It is unrelated.)', { squeak: true }], [J, 'Overruled.', { bang: true }]],
  ];
  let nope = 0, misses = 0, told = 0;

  async function choose() {
    const input = $('#find'), list = $('#pick'); input.value = '';
    return new Promise(r => {
      const draw = () => { const q = input.value.toLowerCase().trim(); const hit = EX.filter(e => !q || `${e.t} ${e.d} exhibit ${e.n}`.toLowerCase().includes(q)); list.replaceChildren(...hit.map(e => { const li = document.createElement('li'), b = document.createElement('button'), s = document.createElement('small'); s.textContent = `Exhibit ${e.n}`; b.append(s, `${e.t} (${e.d})`); b.onclick = () => { locker.returnValue = e.u; locker.close(e.u); }; li.append(b); return li; })); if (!hit.length) { const li = document.createElement('li'); li.textContent = 'Nothing. He was right about that too.'; list.append(li); } };
      input.oninput = draw; draw(); locker.returnValue = ''; locker.onclose = () => r(EX.find(e => e.u === locker.returnValue)); locker.showModal();
    });
  }

  async function crossExamine() {
    let i = 0;
    for (;;) {
      const t = TESTIMONY[i]; view('stand', { face: t.face });
      utter(`${D}, statement ${i + 1} of ${TESTIMONY.length}`, t.say, true);
      const a = await buttons(['Press him', 'Present evidence', ...(i ? ['Previous'] : []), i < TESTIMONY.length - 1 ? 'Next' : 'From the top']);
      if (a === 0) { await burst('HOLD ON!'); if (t.press === 'tifa') await tifa(); else await play(t.press); if (i < TESTIMONY.length - 1) i++; }
      else if (a === 1) {
        const e = await choose(); if (!e) continue; await burst('OBJECTION!');
        if (e.u.includes('what-if-im-wrong')) { if (i === TESTIMONY.length - 1) return; await play([[US, `Exhibit ${e.n}! “${e.t}”`], [D, 'I see. And which part of what I just said does that contradict?', { face: 'sweat' }], [J, 'The prosecution has the right bone and is digging in the wrong place.', { mood: 'shock' }]]); continue; }
        const key = Object.keys(SPECIFIC).find(k => e.u.includes(k)); await play([[US, `Exhibit ${e.n}! “${e.t}”`], ...(key ? SPECIFIC[key] : NOPE[nope++ % NOPE.length])]); await penalty();
      } else if (a === 2 && i) i--; else i = (i + 1) % TESTIMONY.length;
    }
  }
  async function penalty() {
    biscuits--; misses++; showBiscuits();
    if (biscuits <= 0) { await play([[J, 'Zzz.', { mood: 'asleep' }], [C, 'The judge has run out of patience and is having a nap. We will all just wait.', { view: 'jury' }], [J, 'I’m awake! I was awake. I have been given five more biscuits. Proceed.', { mood: 'stern', bang: true }]]); biscuits = 5; showBiscuits(); }
    if (misses === 3 || misses === 6) await play([[J, 'A hint, because I like your shoes. He says he has never wondered whether he was wrong. My nose says October 2018.', { mood: 'shock' }]]);
  }
  async function tifa() {
    view('stand', { face: 'smug' });
    const a = await ask(D, 'Does the prosecution disagree?', ['No', 'Yes']);
    await play(a ? [[D, 'Then you are wrong. It is in the statement.', { face: 'smug' }], [J, 'It is in the statement.', { mood: 'stern' }]] : [[D, 'Then I am right.', { face: 'smug' }], [J, 'I will stop the prosecution there before it helps him any further.', { mood: 'stern' }]]);
  }

  async function verdict() {
    const e = find('what-if-im-wrong');
    await play([
      [US, `Exhibit ${e.n}. “${e.t}” Published by the defendant, on ${e.d}, on this very website.`, { view: 'stand', face: 'shock', shake: true }],
      ['The Jury', '!!!!!!!!!!!!', { squeak: true, shake: true }],
      [J, 'ORDER! Order. Sit! Everybody sit. Good.', { mood: 'shock', bang: true, bark: true }],
      [D, 'All right. Yes. I asked.', { face: 'sweat' }],
      [US, '“If you feel very strongly about something, it helps to stop, breathe, and try to think from the opposite perspective.” Your words.', { view: 'stand', face: 'sweat' }],
      [D, 'They are.\n...They’re quite good, actually.', { face: 'smug' }],
      [J, 'So the defendant wondered whether he was wrong.', { mood: 'stern' }],
      [J, 'Which was the right thing to do.', { mood: 'sleepy' }],
      ['The Jury', '(Twelve ducks turn slowly to look at you.)', {}],
      [J, 'This court finds the defendant...', { mood: 'stern', bang: true, next: '...guilty?' }],
    ]);
    await burst('STILL RIGHT!'); view('judge', { mood: 'stern' }); poke('bang'); knock();
    speech++; who.textContent = 'Official record'; line.className = ''; line.innerHTML = '<div class="cert"><h2>Certificate of having been wrong about Dirceu</h2><p id="cd"></p></div>';
    $('#cd').textContent = `Awarded to the prosecution on ${new Date().toLocaleDateString('en-CA', { dateStyle: 'long' })}, for a brave and thorough effort. Frame it.`;
    await buttons(['Appeal', { t: `Read exhibit ${e.n}`, href: e.u }, { t: 'Meet the defendant', href: '/about/' }]);
  }

  async function trial() {
    court.classList.add('on'); $('#talk').hidden = $('#patience').hidden = $('#sound').hidden = false; biscuits = 5; misses = 0; showBiscuits();
    if (!told++) await play([
      [J, 'Court is in session. Everybody sit.\nStay.\nGood.', { mood: 'stern', bang: true }],
      [J, 'Before we begin: there is ANOTHER DOG in the public gallery. It will be removed.', { mood: 'shock', bark: true }],
      [C, 'It’s a coat, Your Honour.', { view: 'judge', mood: 'shock' }],
      [J, 'It will be removed.', { mood: 'stern' }],
      [C, 'The defendant declined to be photographed. The court artist did what he could in the time available.', { view: 'stand', face: 'smug' }],
      [J, 'The charge: on a page titled “Who?”, he told the entire internet that he is right. Prosecution, that’s you. The one holding the mouse.', { mood: 'stern' }],
      [J, 'Press his statements. When you catch a lie, present the exhibit that proves it. Waste my time and it costs you a biscuit.', { mood: 'sleepy', next: 'I am ready' }],
    ]); else await play([[J, 'Again? Fine. I had nothing on.', { mood: 'sleepy', bang: true }]]);
    await crossExamine(); await verdict(); trial();
  }
  $('#begin').onclick = trial;
}
