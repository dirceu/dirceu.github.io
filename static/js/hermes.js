(() => {
  'use strict';

  // --- Reading Progress Bar ---
  const progressBar = document.getElementById('read-progress');
  if (progressBar) {
    window.addEventListener('scroll', () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      progressBar.style.width = max > 0 ? `${Math.min(100, (h.scrollTop / max) * 100)}%` : '0%';
    }, { passive: true });
  }

  // --- Live G-Shock Toronto (YYZ) Clock ---
  const lcdTime = document.getElementById('lcd-time');
  function updateClock() {
    if (!lcdTime) return;
    try {
      const fmt = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'America/Toronto',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      });
      lcdTime.textContent = fmt.format(new Date());
    } catch (_) {
      const d = new Date();
      lcdTime.textContent = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    }
  }
  updateClock();
  setInterval(updateClock, 15000);

  // --- Clear Desk Toggle ---
  const btnClearDesk = document.getElementById('btn-clear-desk');
  const clearDeskLabel = document.getElementById('clear-desk-label');
  function setClearDesk(on) {
    document.body.classList.toggle('clear-desk', on);
    if (btnClearDesk) btnClearDesk.setAttribute('aria-pressed', String(on));
    if (clearDeskLabel) clearDeskLabel.textContent = on ? 'DESK: CLEAR' : 'DESK: COZY';
    localStorage.setItem('dirceu_clear_desk', String(on));
  }
  if (localStorage.getItem('dirceu_clear_desk') === 'true') setClearDesk(true);
  if (btnClearDesk) {
    btnClearDesk.addEventListener('click', () => {
      setClearDesk(!document.body.classList.contains('clear-desk'));
    });
  }

  // --- G-Shock "now." Face-Relaxation Pause ---
  const jhanaOverlay = document.getElementById('jhana-overlay');
  const btnGshock = document.getElementById('btn-gshock-now');
  const btnJhanaClose = document.getElementById('btn-jhana-close');
  function openJhana() { if (jhanaOverlay) jhanaOverlay.hidden = false; }
  function closeJhana() { if (jhanaOverlay) jhanaOverlay.hidden = true; }
  if (btnGshock) btnGshock.addEventListener('click', openJhana);
  if (btnJhanaClose) btnJhanaClose.addEventListener('click', closeJhana);

  // --- John Romero Proof Modal ---
  const romeroModal = document.getElementById('romero-modal');
  function openRomero() { if (romeroModal) romeroModal.hidden = false; }
  ['hero-romero-btn', 'btn-trinket-romero', 'footer-romero-btn'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', openRomero);
  });

  // --- Rule of III: Real Archive Draws ---
  const featuredEssays = [
    {
      title: 'My AI setup',
      body: '“TL;DR: to get 90% of the value here, use ChatGPT Plus + SuperWhisper (and if you code, Cursor Pro).”',
      url: '/posts/2025-04-24-my-ai-setup/'
    },
    {
      title: 'Learning with AI',
      body: '“If ‘learning’ feels effortless, you’re probably not really learning. Real understanding comes from actively engaging with the content.”',
      url: '/posts/2025-05-02-learning-with-llms/'
    },
    {
      title: '2024 recommendations',
      body: '“What started as a Japanese authors rabbit hole turned into a deliberate pursuit of wholesome stories.”',
      url: '/posts/2024-12-30-2024-recommendations/'
    },
    {
      title: 'I love long bus rides',
      body: '“Available time + physical space, lack of good internet connectivity, and lack of expectations just invites me to think.”',
      url: '/posts/2017-12-18-i-love-long-bus-rides/'
    },
    {
      title: 'Creating RSS feeds with rssifier',
      body: '“Two of my favorite webcomics didn’t have working feeds, so I quickly wrote a very simple Ruby lib to create them.”',
      url: '/posts/2008-10-16-creating-rss-feeds-with-rssifier/'
    }
  ];

  const selfAdvice = [
    {
      title: 'Advice to myself (2017)',
      body: '“You can’t make yourself happy; you can only let yourself be happy.”',
      url: '/posts/2017-11-22-advice-to-myself/'
    },
    {
      title: 'Advice to myself (2017)',
      body: '“Everything is impermanent. Everyone will die. Nothing matters. Have fun!”',
      url: '/posts/2017-11-22-advice-to-myself/'
    },
    {
      title: 'Am I having fun? (2018)',
      body: '“If you’re doing something, try to check your internal state and consider the alternatives.”',
      url: '/posts/2018-10-20-am-i-having-fun/'
    },
    {
      title: 'Travel light (2017)',
      body: '“The higher you want to climb, the lighter you have to travel.” — Krishnamurti',
      url: '/posts/2017-11-26-travel-light/'
    },
    {
      title: 'Silly things (2018)',
      body: '“I decided to try the opposite and only consume chill, silly content... and it works!”',
      url: '/posts/2018-03-25-silly-things/'
    }
  ];

  let cachedPosts = null;
  async function loadPosts() {
    if (cachedPosts) return cachedPosts;
    try {
      const res = await fetch('/index.json');
      cachedPosts = await res.json();
    } catch (_) {
      cachedPosts = [
        { title: 'Learning with AI', url: '/posts/2025-05-02-learning-with-llms/', date: '2025-05-02', readingTime: 9 },
        { title: 'My AI setup', url: '/posts/2025-04-24-my-ai-setup/', date: '2025-04-24', readingTime: 7 }
      ];
    }
    return cachedPosts;
  }

  let eIdx = 0;
  let sIdx = 0;
  async function castRuleOfThree() {
    const eTitle = document.getElementById('slot-energy-title');
    const eBody = document.getElementById('slot-energy-body');
    const eLink = document.getElementById('slot-energy-link');
    const sTitle = document.getElementById('slot-shortcut-title');
    const sBody = document.getElementById('slot-shortcut-body');
    const sLink = document.getElementById('slot-shortcut-link');
    const pTitle = document.getElementById('slot-post-title');
    const pMeta = document.getElementById('slot-post-meta');
    const pLink = document.getElementById('slot-post-link');
    if (!eTitle) return;

    eIdx = (eIdx + 1) % featuredEssays.length;
    sIdx = (sIdx + 1) % selfAdvice.length;
    eTitle.textContent = featuredEssays[eIdx].title;
    eBody.textContent = featuredEssays[eIdx].body;
    if (eLink) eLink.setAttribute('href', featuredEssays[eIdx].url);

    sTitle.textContent = selfAdvice[sIdx].title;
    sBody.textContent = selfAdvice[sIdx].body;
    if (sLink) sLink.setAttribute('href', selfAdvice[sIdx].url);

    const posts = (await loadPosts()).filter((p) => p.title && p.title.trim().length > 0);
    if (posts.length && pTitle && pMeta && pLink) {
      const pick = posts[Math.floor(Math.random() * posts.length)];
      pTitle.textContent = pick.title;
      pMeta.textContent = `${pick.date} · ${Math.max(1, pick.readingTime || 1)} min read · Archive draw`;
      pLink.setAttribute('href', pick.url);
    }
  }

  const btnCast = document.getElementById('btn-cast-three');
  const heroCast = document.getElementById('hero-cast-btn');
  if (btnCast) btnCast.addEventListener('click', castRuleOfThree);
  if (heroCast) {
    heroCast.addEventListener('click', () => {
      castRuleOfThree();
      const target = document.getElementById('rule-of-three');
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }

  // --- Skyrim Ownership Counter ---
  const skyrimNotes = [
    '“A few weeks ago I bought Skyrim for the fourth time, now on the Switch, and was immediately hooked.”',
    'Copy #5: “It’s convenient. It’s safe. It has a reward loop.”',
    'Copy #6: Wait, didn’t I write a whole blog post breaking up with this game?',
    'Copy #7: “It was actively preventing me from trying new things.”',
    'Copy #8: Deleted all Switch games except one unplayed game again. Let’s see how that goes!'
  ];
  let skyrimCount = 4;
  const btnSkyrim = document.getElementById('btn-buy-skyrim');
  const skyrimCountEl = document.getElementById('skyrim-count');
  const skyrimNoteEl = document.getElementById('skyrim-note');
  if (btnSkyrim) {
    btnSkyrim.addEventListener('click', () => {
      skyrimCount = skyrimCount >= 8 ? 4 : skyrimCount + 1;
      if (skyrimCountEl) skyrimCountEl.textContent = `${skyrimCount}×`;
      if (skyrimNoteEl) skyrimNoteEl.textContent = skyrimNotes[skyrimCount - 4];
    });
  }

  // --- Hermes ⌘K Command Palette ---
  const paletteModal = document.getElementById('cmd-palette');
  const paletteInput = document.getElementById('palette-input');
  const paletteResults = document.getElementById('palette-results');
  let paletteActiveIdx = 0;

  const quickActions = [
    { type: 'action', title: '✦ Draw 3 from the Archive', meta: 'ACTION', run: () => { closePalette(); castRuleOfThree(); } },
    { type: 'action', title: '✓ Inspect John Romero Verdict (“you’re right”)', meta: 'ABOUT', run: () => { closePalette(); openRomero(); } },
    { type: 'action', title: '⌚ Open “now.” Pause Screen', meta: 'NOW', run: () => { closePalette(); openJhana(); } },
    { type: 'action', title: '🧹 Toggle Clear Desk Mode', meta: 'DESK', run: () => { closePalette(); setClearDesk(!document.body.classList.contains('clear-desk')); } },
    { type: 'link', title: 'Who? — About Dirceu', url: '/about/', meta: 'PAGE' },
    { type: 'link', title: 'Now — What I’m doing now', url: '/now/', meta: 'PAGE' }
  ];

  async function renderPalette(query = '') {
    if (!paletteResults) return;
    const posts = await loadPosts();
    const q = query.trim().toLowerCase();
    const matchedActions = quickActions.filter((a) => !q || a.title.toLowerCase().includes(q) || a.meta.toLowerCase().includes(q));
    const matchedPosts = posts
      .filter((p) => !q || p.title.toLowerCase().includes(q) || p.date.includes(q))
      .slice(0, q ? 12 : 6)
      .map((p) => ({ type: 'link', title: p.title, url: p.url, meta: p.date }));

    const list = [...matchedActions, ...matchedPosts];
    paletteActiveIdx = 0;
    paletteResults.innerHTML = '';

    if (!list.length) {
      paletteResults.innerHTML = '<div style="padding:1rem;font-style:italic;color:#5d574c;">No matching posts.</div>';
      return;
    }

    list.forEach((item, i) => {
      const el = item.type === 'link' ? document.createElement('a') : document.createElement('button');
      el.className = 'palette-item' + (i === 0 ? ' is-active' : '');
      if (item.type === 'link') el.href = item.url;
      else { el.type = 'button'; el.addEventListener('click', item.run); }
      el.innerHTML = `<span>${item.title}</span><span class="palette-item-meta">${item.meta}</span>`;
      el.addEventListener('mouseenter', () => {
        paletteResults.querySelectorAll('.palette-item').forEach((n, idx) => n.classList.toggle('is-active', idx === i));
        paletteActiveIdx = i;
      });
      paletteResults.appendChild(el);
    });
  }

  function openPalette() {
    if (!paletteModal) return;
    paletteModal.hidden = false;
    if (paletteInput) { paletteInput.value = ''; paletteInput.focus(); }
    renderPalette('');
  }
  function closePalette() { if (paletteModal) paletteModal.hidden = true; }

  ['btn-open-palette', 'hero-palette-btn'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', openPalette);
  });

  if (paletteInput) {
    paletteInput.addEventListener('input', () => renderPalette(paletteInput.value));
    paletteInput.addEventListener('keydown', (e) => {
      const items = Array.from(paletteResults.querySelectorAll('.palette-item'));
      if (!items.length) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        paletteActiveIdx = (paletteActiveIdx + 1) % items.length;
        items.forEach((n, i) => n.classList.toggle('is-active', i === paletteActiveIdx));
        items[paletteActiveIdx].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        paletteActiveIdx = (paletteActiveIdx - 1 + items.length) % items.length;
        items.forEach((n, i) => n.classList.toggle('is-active', i === paletteActiveIdx));
        items[paletteActiveIdx].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter') {
        e.preventDefault();
        items[paletteActiveIdx].click();
      }
    });
  }

  document.querySelectorAll('[data-close-overlay]').forEach((el) => {
    el.addEventListener('click', () => {
      const target = document.getElementById(el.dataset.closeOverlay);
      if (target) target.hidden = true;
    });
  });

  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (paletteModal && !paletteModal.hidden) closePalette();
      else openPalette();
      return;
    }
    if (e.key === 'Escape') {
      closePalette();
      closeJhana();
      if (romeroModal) romeroModal.hidden = true;
      return;
    }
    const tag = document.activeElement && document.activeElement.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (e.key === '/') { e.preventDefault(); openPalette(); }
  });

  // --- Papers Archive Filter ---
  const filterInput = document.getElementById('papers-filter');
  const tabs = document.querySelectorAll('.paper-tab');
  const rows = Array.from(document.querySelectorAll('#papers-list .paper-row'));
  const emptyEl = document.getElementById('papers-empty');
  let era = 'all';

  function filterPapers() {
    const q = (filterInput ? filterInput.value : '').trim().toLowerCase();
    let count = 0;
    rows.forEach((row) => {
      const ok = (era === 'all' || row.dataset.era === era) && (!q || (row.dataset.title || '').includes(q));
      row.hidden = !ok;
      if (ok) count++;
    });
    if (emptyEl) emptyEl.hidden = count > 0;
  }
  if (filterInput) filterInput.addEventListener('input', filterPapers);
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      era = tab.dataset.era || 'all';
      tabs.forEach((t) => t.classList.toggle('is-active', t === tab));
      filterPapers();
    });
  });
})();
