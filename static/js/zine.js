(() => {
  'use strict';

  // --- Collectible Hanko Stamp Card ---
  const stamped = new Set(JSON.parse(localStorage.getItem('dirceu_zine_stamps') || '["arrived"]'));
  const stampCountEl = document.getElementById('stamp-count');

  function renderStamps() {
    document.querySelectorAll('.stamp-chip').forEach((chip) => {
      if (stamped.has(chip.dataset.stamp)) chip.classList.add('is-stamped');
    });
    if (stampCountEl) stampCountEl.textContent = `${stamped.size} / 6 stamps`;
  }

  function earnStamp(name) {
    if (!stamped.has(name)) {
      stamped.add(name);
      localStorage.setItem('dirceu_zine_stamps', JSON.stringify(Array.from(stamped)));
      renderStamps();
    }
  }
  renderStamps();

  // --- Streetcar Roll-Sign Wired to Real Blog Posts ---
  const stops = [
    {
      route: '2025 · 05',
      dest: 'LEARNING WITH AI',
      note: '“If ‘learning’ feels effortless, you’re probably not really learning.”',
      url: '/posts/2025-05-02-learning-with-llms/'
    },
    {
      route: '2025 · 04',
      dest: 'MY AI SETUP',
      note: '“TL;DR: to get 90% of the value here, use ChatGPT Plus + SuperWhisper (and if you code, Cursor Pro).”',
      url: '/posts/2025-04-24-my-ai-setup/'
    },
    {
      route: '2024 · 12',
      dest: '2024 RECOMMENDATIONS',
      note: '“Tifa is the best, and if you disagree you are wrong.”',
      url: '/posts/2024-12-30-2024-recommendations/'
    },
    {
      route: '2018 · 03',
      dest: 'SILLY THINGS',
      note: '“I decided to try the opposite and only consume chill, silly content... and it works!”',
      url: '/posts/2018-03-25-silly-things/'
    },
    {
      route: '2017 · 12',
      dest: 'I LOVE LONG BUS RIDES',
      note: '“Florianópolis to Curitiba: 10 pages on my journal and progress on a Telegram bot.”',
      url: '/posts/2017-12-18-i-love-long-bus-rides/'
    },
    {
      route: '2008 · 10',
      dest: 'CREATING RSS FEEDS WITH RSSIFIER',
      note: '“Two of my favorite webcomics didn’t have working feeds, so I wrote a quick Ruby lib.”',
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

  // --- Real Books From Dirceu's Actual Blog Posts ---
  const books = {
    'on-writing': {
      mood: 'MOOD: TO FEEL LIKE WRITING',
      title: 'Stephen King — <em>On Writing</em>',
      note: '“Usually, I don’t need much: just 5–15 minutes reading or just skimming a book (with highlighted content) is enough to change my mood and disposition.”',
      linkText: 'Read “Reading for mood vs reading to learn” →',
      url: '/posts/2018-08-23-reading-for-mood-vs-reading-to-learn/'
    },
    'masters-of-doom': {
      mood: 'MOOD: TO FEEL LIKE HACKING',
      title: 'David Kushner — <em>Masters of Doom</em>',
      note: 'Listed directly under “To feel like hacking” in Reading for mood vs reading to learn (2018).',
      linkText: 'Read “Reading for mood vs reading to learn” →',
      url: '/posts/2018-08-23-reading-for-mood-vs-reading-to-learn/'
    },
    'goodbye-things': {
      mood: 'MOOD: TO REDUCE DESIRES ($$$, CAREER)',
      title: 'Fumio Sasaki — <em>Goodbye, Things</em>',
      note: 'Paired with Tynan’s Life Nomadic whenever you want to reduce spending habits and simplify.',
      linkText: 'Read “Minimalism and to-do lists” →',
      url: '/posts/2018-08-25-minimalism-and-to-do-lists/'
    },
    'striking-thoughts': {
      mood: 'MOOD: TO GET CALM AND RELAXED',
      title: 'Bruce Lee — <em>Striking Thoughts</em>',
      note: 'Recommended alongside John C. Parkin’s Fuck It! for getting calm and relaxed when stressed.',
      linkText: 'Read “Resting is part of the job” →',
      url: '/posts/2017-12-17-resting-is-part-of-the-job/'
    },
    'coffee-cold': {
      mood: '2024 PICK: WHOLESOME JAPANESE FICTION',
      title: 'Toshikazu Kawaguchi — <em>Before the Coffee Gets Cold</em>',
      note: '“I spent a few weeks in Japan in March and, after coming back, got in a rabbit hole of reading Japanese authors... the overall theme was one of wholesomeness.”',
      linkText: 'Read “2024 recommendations” →',
      url: '/posts/2024-12-30-2024-recommendations/'
    },
    'library': {
      mood: '2024 PICK: EVERYDAY MEANING',
      title: 'Michiko Aoyama — <em>What You Are Looking For Is in the Library</em>',
      note: 'Highlighted in 2024 recommendations for authors who find profound meaning in everyday moments.',
      linkText: 'Read “2024 recommendations” →',
      url: '/posts/2024-12-30-2024-recommendations/'
    },
    'integrity': {
      mood: '2024 PICK: PERSONAL INTEGRITY',
      title: 'Martha Beck — <em>The Way of Integrity</em>',
      note: '“An amazing book that’s ultimately about not lying to others and (most importantly) to yourself.”',
      linkText: 'Read “2024 recommendations” →',
      url: '/posts/2024-12-30-2024-recommendations/'
    },
    'murakami': {
      mood: '2024 PICK: LESS WHOLESOME, FANTASTIC',
      title: 'Haruki Murakami — <em>Killing Commendatore</em>',
      note: 'Featured alongside Novelist as a Vocation and The City and Its Uncertain Walls in 2024 recommendations.',
      linkText: 'Read “2024 recommendations” →',
      url: '/posts/2024-12-30-2024-recommendations/'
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

  // --- Verbatim Archive Quotes Omikuji ---
  const slips = [
    {
      no: '2017 · 11 · 22',
      quote: '“Everything is impermanent. Everyone will die. Nothing matters. Have fun!”',
      foot: 'From <a href="/posts/2017-11-22-advice-to-myself/">Advice to myself</a>'
    },
    {
      no: '2017 · 11 · 22',
      quote: '“You can’t <em>make</em> yourself happy; you can only <em>let</em> yourself be happy.”',
      foot: 'From <a href="/posts/2017-11-22-advice-to-myself/">Advice to myself</a>'
    },
    {
      no: '2017 · 11 · 26',
      quote: '“The higher you want to climb, the lighter you have to travel.” — Krishnamurti',
      foot: 'From <a href="/posts/2017-11-26-travel-light/">Travel light</a>'
    },
    {
      no: '2017 · 03 · 19',
      quote: '“The bad news is you’re falling through the air, nothing to hang on to, no parachute. The good news is there’s no ground.”',
      foot: 'From <a href="/posts/2017-03-19-groundlessness/">Groundlessness</a>'
    },
    {
      no: '2018 · 10 · 20',
      quote: '“Am I having fun? Am I excited about it? This is a useful filter for any activity.”',
      foot: 'From <a href="/posts/2018-10-20-am-i-having-fun/">Am I having fun?</a>'
    },
    {
      no: '2024 · 12 · 30',
      quote: '“Tifa is the best, and if you disagree you are wrong.”',
      foot: 'From <a href="/posts/2024-12-30-2024-recommendations/">2024 recommendations</a>'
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
      if (slipFoot) slipFoot.innerHTML = item.foot;
      earnStamp('omikuji');
    });
  }

  // --- Random Post Button ---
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
        window.location.href = '/posts/2025-05-02-learning-with-llms/';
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

  // --- "now." Focus Screen ---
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
    btnNowExit.addEventListener('click', () => { nowScreen.hidden = true; });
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
