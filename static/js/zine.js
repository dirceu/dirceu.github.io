(() => {
  'use strict';

  // --- Collectible Hanko Stamp Card ---
  const stamped = new Set(JSON.parse(localStorage.getItem('dirceu_zine_stamps') || '["arrived"]'));
  const stampCountEl = document.getElementById('stamp-count');

  function renderStamps() {
    document.querySelectorAll('.stamp-chip').forEach((chip) => {
      if (stamped.has(chip.dataset.stamp)) chip.classList.add('is-stamped');
    });
    if (stampCountEl) stampCountEl.textContent = `${stamped.size} / 6 stamped`;
  }

  function earnStamp(name) {
    if (!stamped.has(name)) {
      stamped.add(name);
      localStorage.setItem('dirceu_zine_stamps', JSON.stringify(Array.from(stamped)));
      renderStamps();
    }
  }
  renderStamps();

  // --- Interactive Streetcar Destination Roll-Sign ---
  const stops = [
    {
      route: '504 KING',
      dest: 'EMPTY APT MCDONALD’S → TORONTO',
      note: '“Getting on a streetcar with Morgana just to see where we end up.”',
      url: '/now/'
    },
    {
      route: 'YAMANOTE',
      dest: 'TOKYO BACK ALLEY → RETRO GAME SHOP',
      note: '“A very stimulating place to be left alone. Walk for hours, stop to read, change your mind.”',
      url: '/posts/2024-12-30-2024-recommendations/'
    },
    {
      route: 'BR-101',
      dest: 'FLORIPA → CURITIBA (16H BUS, NO WI-FI)',
      note: '“Ten pages in the journal, a working Telegram bot, and nobody expecting anything of me.”',
      url: '/posts/2017-12-18-i-love-long-bus-rides/'
    },
    {
      route: 'INDIGO',
      dest: 'COZY MYSTERY AISLE → HOLODECK EDITION',
      note: '“Agatha Christie murder mystery set inside Hogwarts, with a warm matcha on the side.”',
      url: '/posts/2018-08-23-reading-for-mood-vs-reading-to-learn/'
    },
    {
      route: 'RSS 2008',
      dest: 'MALVADOS & OOTS → RUBY CRONJOB',
      note: '“Still very interested in what a computer can do on its own while I’m off reading something funny.”',
      url: '/posts/2008-10-16-creating-rss-feeds-with-rssifier/'
    }
  ];

  let stopIdx = 0;
  const routeEl = document.getElementById('rollsign-route');
  const destEl = document.getElementById('rollsign-dest');
  const noteEl = document.getElementById('rollsign-note');
  const linkEl = document.getElementById('rollsign-link');
  const btnRoll = document.getElementById('btn-rollsign-next');

  if (btnRoll) {
    btnRoll.addEventListener('click', () => {
      stopIdx = (stopIdx + 1) % stops.length;
      const s = stops[stopIdx];
      if (routeEl) routeEl.textContent = s.route;
      if (destEl) destEl.textContent = s.dest;
      if (noteEl) noteEl.textContent = s.note;
      if (linkEl) linkEl.setAttribute('href', s.url);
      earnStamp('streetcar');
    });
  }

  // --- Japanese Bookstore Mood Shelf ---
  const books = {
    'on-writing': {
      mood: 'MOOD: MAKES ME WANT TO WRITE',
      title: 'Stephen King — <em>On Writing</em>',
      note: 'Five to fifteen minutes of rereading and suddenly I’m pacing the apartment, talking through an idea out loud, and opening a blank page to surprise myself with what I think.',
      linkText: 'Read “Reading for mood vs reading to learn” →',
      url: '/posts/2018-08-23-reading-for-mood-vs-reading-to-learn/'
    },
    'masters-of-doom': {
      mood: 'MOOD: MAKES ME WANT TO BUILD',
      title: 'David Kushner — <em>Masters of Doom</em>',
      note: 'Pure programming rocket fuel — plus John Romero himself once replied “@dirceu : you’re right” on Twitter, so clearly we’re on the same wavelength.',
      linkText: 'Read “Learning with AI” →',
      url: '/posts/2025-05-02-learning-with-llms/'
    },
    'goodbye-things': {
      mood: 'MOOD: MAKES ME WANT TO BUY FEWER THINGS',
      title: 'Fumio Sasaki — <em>Goodbye, Things</em>',
      note: 'Clears the desk right back down to a light laptop, a basic Kindle, a G-Shock, and fresh socks. Relief in paperback form.',
      linkText: 'Read “Minimalism and to-do lists” →',
      url: '/posts/2018-08-25-minimalism-and-to-do-lists/'
    },
    'striking-thoughts': {
      mood: 'MOOD: HELPS ME SETTLE DOWN',
      title: 'Bruce Lee — <em>Striking Thoughts</em>',
      note: 'When the day gets noisy, a few pages bring everything back to calm clarity. Curiosity, relaxation, and enjoyment.',
      linkText: 'Read “Resting is part of the job” →',
      url: '/posts/2017-12-17-resting-is-part-of-the-job/'
    },
    'coffee-cold': {
      mood: 'MOOD: WHOLESOME TOKYO WARMTH',
      title: 'Toshikazu Kawaguchi — <em>Before the Coffee Gets Cold</em>',
      note: 'Ordinary moments in a tiny café, gentle narratives, and zero escalating misery. Pair with Michiko Aoyama and a warm matcha.',
      linkText: 'Read “2024 recommendations” →',
      url: '/posts/2024-12-30-2024-recommendations/'
    },
    'hobbit': {
      mood: 'MOOD: COZY ADVENTURE (TOP 20 KEEPER)',
      title: 'J.R.R. Tolkien — <em>The Hobbit (Illustrated)</em>',
      note: 'First book to make the cut when shrinking the physical shelf to twenty books. Cozy shires beat hiking into a volcano every time.',
      linkText: 'Read “Breaking up with Skyrim” →',
      url: '/posts/2017-12-19-breaking-up-with-skyrim/'
    },
    'chaos': {
      mood: 'MOOD: MAGICK EYES (HELD LIGHTLY)',
      title: 'Phil Hine — <em>Condensed Chaos</em>',
      note: 'Notice coincidences, hold strange ideas lightly, invoke Hermes when you need a clever shortcut — and realize you can just buy fresh socks.',
      linkText: 'Read “I have a tattoo now!” →',
      url: '/posts/2017-11-09-i-have-a-tattoo-now/'
    },
    'vampires': {
      mood: 'MOOD: SECRETLY EDITED-OUT TASTE',
      title: '“Vampire Stuff” — <em>(Quietly Kept on the Bottom Shelf)</em>',
      note: 'Confession: this sits on the official list of tastes I usually edit out when introducing myself. Consider it un-edited. Also: Tifa is the best and if you disagree you are wrong.',
      linkText: 'Read “Silly things” →',
      url: '/posts/2018-03-25-silly-things/'
    }
  };

  const spines = document.querySelectorAll('.book-spine');
  const moodTag = document.getElementById('book-mood-tag');
  const cardTitle = document.getElementById('book-card-title');
  const cardNote = document.getElementById('book-card-note');
  const cardLink = document.getElementById('book-card-link');

  spines.forEach((spine) => {
    spine.addEventListener('click', () => {
      const b = books[spine.dataset.book];
      if (!b) return;
      spines.forEach((s) => {
        const active = s === spine;
        s.classList.toggle('is-pulled', active);
        s.setAttribute('aria-selected', String(active));
      });
      if (moodTag) moodTag.textContent = b.mood;
      if (cardTitle) cardTitle.innerHTML = b.title;
      if (cardNote) cardNote.textContent = b.note;
      if (cardLink) {
        cardLink.textContent = b.linkText;
        cardLink.setAttribute('href', b.url);
      }
      earnStamp('shelf');
    });
  });

  // --- Omikuji Tao & Self-Advice Drawer ---
  const slips = [
    {
      no: 'SLIP № 03',
      quote: '“The farmer’s horse ran away. The neighbours kept revising their opinion of his luck. The farmer kept saying: <em>We’ll see.</em>”',
      foot: 'Hold ideas lightly. Notice coincidences. Maybe buy fresh socks.'
    },
    {
      no: 'SLIP № 07',
      quote: '“I love easy. I love the right kinds of shortcuts.”',
      foot: 'Putting the dishes you use most where they’re easiest to reach counts as engineering.'
    },
    {
      no: 'SLIP № 12',
      quote: '“What would I enjoy if I didn’t have to explain it to anyone?”',
      foot: 'A very useful question to keep in your pocket.'
    },
    {
      no: 'SLIP № 18',
      quote: '“You are allowed to skip the opening chapters of <em>Sapiens</em>, love the book, and never go back.”',
      foot: 'Number of finished books is a vanity metric anyway.'
    },
    {
      no: 'SLIP № 21',
      quote: '“Unclench your jaw while thinking. Curiosity, relaxation, and enjoyment.”',
      foot: 'Saves a surprising amount of energy by evening.'
    },
    {
      no: 'SLIP № 33',
      quote: '“I love that we have a chance to be such a big part of Luke’s life.”',
      foot: 'Coming home to a twelve-year-old French bulldog: still undefeated.'
    }
  ];

  let slipIdx = 0;
  const btnSlip = document.getElementById('btn-draw-slip');
  const slipNo = document.getElementById('omikuji-no');
  const slipQuote = document.getElementById('omikuji-quote');
  const slipFoot = document.getElementById('omikuji-footnote');

  if (btnSlip) {
    btnSlip.addEventListener('click', () => {
      slipIdx = (slipIdx + 1) % slips.length;
      const item = slips[slipIdx];
      if (slipNo) slipNo.textContent = item.no;
      if (slipQuote) slipQuote.innerHTML = item.quote;
      if (slipFoot) slipFoot.textContent = item.foot;
      earnStamp('omikuji');
    });
  }

  // --- Surprise Essay Button ---
  const btnRandom = document.getElementById('btn-random-essay');
  if (btnRandom) {
    btnRandom.addEventListener('click', async () => {
      try {
        const res = await fetch('/index.json');
        const posts = await res.json();
        if (Array.isArray(posts) && posts.length) {
          window.location.href = posts[Math.floor(Math.random() * posts.length)].url;
        }
      } catch (_) {
        window.location.href = '/posts/2017-12-18-i-love-long-bus-rides/';
      }
    });
  }

  // --- Bus Mode Toggle ---
  const btnBus = document.getElementById('btn-bus-mode');
  if (localStorage.getItem('dirceu_bus_mode') === 'true') {
    document.body.classList.add('bus-mode');
    if (btnBus) btnBus.setAttribute('aria-pressed', 'true');
  }
  if (btnBus) {
    btnBus.addEventListener('click', () => {
      const on = document.body.classList.toggle('bus-mode');
      btnBus.setAttribute('aria-pressed', String(on));
      localStorage.setItem('dirceu_bus_mode', String(on));
    });
  }

  // --- Exhibit A: John Romero Modal ---
  const romeroModal = document.getElementById('romero-modal');
  function openRomero() {
    if (!romeroModal) return;
    romeroModal.hidden = false;
    earnStamp('romero');
  }
  ['hero-romero-btn', 'footer-romero-btn'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', openRomero);
  });
  document.querySelectorAll('[data-close]').forEach((el) => {
    el.addEventListener('click', () => {
      const target = document.getElementById(el.dataset.close);
      if (target) target.hidden = true;
    });
  });

  // --- "now." Wrist Tattoo / Focus Screen ---
  const nowScreen = document.getElementById('now-screen');
  const btnNow = document.getElementById('btn-now-screen');
  const btnNowExit = document.getElementById('btn-now-exit');
  if (btnNow && nowScreen) {
    btnNow.addEventListener('click', () => {
      nowScreen.hidden = false;
      earnStamp('now');
    });
  }
  if (btnNowExit && nowScreen) {
    btnNowExit.addEventListener('click', () => {
      nowScreen.hidden = true;
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (nowScreen) nowScreen.hidden = true;
      if (romeroModal) romeroModal.hidden = true;
    }
  });

  // --- Almanac Search & Year Filter ---
  const searchEl = document.getElementById('almanac-search');
  const pills = document.querySelectorAll('.year-pill');
  const rows = Array.from(document.querySelectorAll('#almanac-list .almanac-row'));
  const emptyEl = document.getElementById('almanac-empty');
  let era = 'all';

  function filterAlmanac() {
    const q = (searchEl ? searchEl.value : '').trim().toLowerCase();
    let shown = 0;
    rows.forEach((row) => {
      const ok = (era === 'all' || row.dataset.era === era) && (!q || (row.dataset.title || '').includes(q));
      row.hidden = !ok;
      if (ok) shown++;
    });
    if (emptyEl) emptyEl.hidden = shown > 0;
  }

  if (searchEl) searchEl.addEventListener('input', filterAlmanac);
  pills.forEach((pill) => {
    pill.addEventListener('click', () => {
      era = pill.dataset.era || 'all';
      pills.forEach((p) => p.classList.toggle('is-active', p === pill));
      filterAlmanac();
    });
  });
})();
