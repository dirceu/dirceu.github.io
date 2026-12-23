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
      const now = new Date();
      const fmt = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'America/Toronto',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      });
      lcdTime.textContent = fmt.format(now);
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
  function openJhana() {
    if (jhanaOverlay) jhanaOverlay.hidden = false;
  }
  function closeJhana() {
    if (jhanaOverlay) jhanaOverlay.hidden = true;
  }
  if (btnGshock) btnGshock.addEventListener('click', openJhana);
  if (btnJhanaClose) btnJhanaClose.addEventListener('click', closeJhana);

  // --- John Romero Proof Modal ---
  const romeroModal = document.getElementById('romero-modal');
  function openRomero() {
    if (romeroModal) romeroModal.hidden = false;
  }
  ['hero-romero-btn', 'btn-trinket-romero', 'footer-romero-btn'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', openRomero);
  });

  // --- Rule of 3 Synchronicity Machine ---
  const energies = [
    {
      title: 'Felix Felicis',
      body: 'An abundance of opportunities to contribute, with very few obligations to do so. Energy to spare and zero second-guessing.'
    },
    {
      title: 'Tokyo Anonymity',
      body: 'Walk for hours, stumble into a retro game shop, stop to read, take pictures, change your mind. A very stimulating place to be left alone.'
    },
    {
      title: 'Long Bus Ride',
      body: 'Florianópolis to Curitiba, poor Wi-Fi, rain on the glass, lo-fi playing, ten pages in the journal, and nobody expecting anything of you.'
    },
    {
      title: 'Invisible Craft',
      body: 'When someone thought so carefully about what you might need that the whole experience feels effortless.'
    },
    {
      title: 'We’ll See.',
      body: 'The farmer’s horse ran away. The neighbours kept revising their verdict. The farmer stayed calm and waited to see what happened next.'
    }
  ];

  const shortcuts = [
    {
      title: 'Magick Eyes → Fresh Socks',
      body: 'Tried looking at the world through “magick eyes.” First revelation: you can just buy fresh socks.'
    },
    {
      title: 'Bigger Machines, Fewer Flakes',
      body: 'Giving a pile of unreliable tests bigger machines cut intermittent failures by 25–30%. Look for what makes the next hundred things easier.'
    },
    {
      title: 'Kitchen Ergonomics = Systems Design',
      body: 'Put the dishes away so the ones you use most are the easiest to reach. I love easy. I love the right kinds of shortcuts.'
    },
    {
      title: 'Explain It Back to the LLM',
      body: 'Keep explaining a concept back to the AI until you hear the exact hole in your own explanation.'
    },
    {
      title: 'Skip the Opening Chapters',
      body: 'Skipped the first chapters of Sapiens, loved the book, never saw a reason to go back. Number of finished books is a vanity metric.'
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
        { title: 'Learning with AI', url: '/posts/2025-05-02-learning-with-llms/', date: '2025-05-02', readingTime: 7 },
        { title: 'Silly things', url: '/posts/2018-03-25-silly-things/', date: '2018-03-25', readingTime: 3 },
        { title: 'I love long bus rides', url: '/posts/2017-12-18-i-love-long-bus-rides/', date: '2017-12-18', readingTime: 2 }
      ];
    }
    return cachedPosts;
  }

  let eIdx = 0;
  let sIdx = 0;
  async function castRuleOfThree() {
    const eTitle = document.getElementById('slot-energy-title');
    const eBody = document.getElementById('slot-energy-body');
    const sTitle = document.getElementById('slot-shortcut-title');
    const sBody = document.getElementById('slot-shortcut-body');
    const pTitle = document.getElementById('slot-post-title');
    const pMeta = document.getElementById('slot-post-meta');
    const pLink = document.getElementById('slot-post-link');
    if (!eTitle) return;

    eIdx = (eIdx + 1) % energies.length;
    sIdx = (sIdx + 1) % shortcuts.length;
    eTitle.textContent = energies[eIdx].title;
    eBody.textContent = energies[eIdx].body;
    sTitle.textContent = shortcuts[sIdx].title;
    sBody.textContent = shortcuts[sIdx].body;

    const posts = (await loadPosts()).filter((p) => p.title && p.title.trim().length > 0);
    if (posts.length && pTitle && pMeta && pLink) {
      const pick = posts[Math.floor(Math.random() * posts.length)];
      pTitle.textContent = pick.title;
      pMeta.textContent = `${pick.date} · ${Math.max(1, pick.readingTime || 1)} min read · Synchronicity draw`;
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
    'Wrote an essay breaking up with it in 2017. Still in my top 3 games in 2025.',
    'Copy #5 (Smart Fridge Edition): “Just checking how the intro carriage looks.”',
    'Copy #6: Wait, didn’t I write a whole blog post breaking up with this game?',
    'Copy #7: Playing 2 hours to feel productive instead of trying anything new.',
    'Copy #8: Okay, deleting all Switch games except one unplayed game again. We’ll see.'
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
    { type: 'action', title: '✦ Cast the Rule of 3 (Synchronicity)', meta: 'ACTION', run: () => { closePalette(); castRuleOfThree(); } },
    { type: 'action', title: '✓ Inspect John Romero Verdict (“you’re right”)', meta: 'PROOF', run: () => { closePalette(); openRomero(); } },
    { type: 'action', title: '⌚ Open “now.” Face-Relaxation Pause', meta: 'JHĀNA', run: () => { closePalette(); openJhana(); } },
    { type: 'action', title: '🧹 Toggle Clear Desk Mode', meta: 'DESK', run: () => { closePalette(); setClearDesk(!document.body.classList.contains('clear-desk')); } },
    { type: 'link', title: 'Who? — About Dirceu', url: '/about/', meta: 'PAGE' },
    { type: 'link', title: 'Now — What I’m doing in 2026', url: '/now/', meta: 'PAGE' }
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
      paletteResults.innerHTML = '<div style="padding:1rem;font-style:italic;color:#5d574c;">No matches. The farmer says: We’ll see.</div>';
      return;
    }

    list.forEach((item, i) => {
      const el = item.type === 'link' ? document.createElement('a') : document.createElement('button');
      el.className = 'palette-item' + (i === 0 ? ' is-active' : '');
      if (item.type === 'link') {
        el.href = item.url;
      } else {
        el.type = 'button';
        el.addEventListener('click', item.run);
      }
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
    if (paletteInput) {
      paletteInput.value = '';
      paletteInput.focus();
    }
    renderPalette('');
  }

  function closePalette() {
    if (paletteModal) paletteModal.hidden = true;
  }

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

  // Global Keyboard Shortcuts (⌘K / Ctrl+K, /, Esc)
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
    if (e.key === '/') {
      e.preventDefault();
      openPalette();
    }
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
