(() => {
  'use strict';

  // --- Web Audio 8-bit Chiptune SFX (muted by default) ---
  let sfxEnabled = false;
  let audioCtx = null;

  function playBeep(freq = 660, duration = 0.055, type = 'square', gainVal = 0.04) {
    if (!sfxEnabled) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(gainVal, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (_) {}
  }

  function playLevelUp() {
    if (!sfxEnabled) return;
    [523, 659, 784, 1046].forEach((note, i) => {
      setTimeout(() => playBeep(note, 0.09, 'square', 0.045), i * 75);
    });
  }

  // --- Reader Level & 4x EXP System ---
  let expMultiplier = 1;
  let readerExp = Number(localStorage.getItem('dirceu_exp') || 10);
  const levelBadge = document.getElementById('reader-level-badge');
  const expToast = document.getElementById('exp-toast');
  let toastTimer = null;

  function showToast(msg) {
    if (!expToast) return;
    expToast.textContent = msg;
    expToast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { expToast.hidden = true; }, 2600);
  }

  function gainExp(amount, reason) {
    const prevLv = Math.floor(readerExp / 30) + 1;
    readerExp += amount * expMultiplier;
    localStorage.setItem('dirceu_exp', String(readerExp));
    const newLv = Math.min(99, Math.floor(readerExp / 30) + 1);
    if (levelBadge) levelBadge.textContent = `LV.${newLv}`;
    if (newLv > prevLv) {
      playLevelUp();
      showToast(`★ LEVEL UP! Reader LV.${newLv} — ${reason}`);
    } else if (expMultiplier > 1 && reason) {
      showToast(`⚡ +${amount * expMultiplier} EXP (${expMultiplier}× boost)`);
    }
  }

  if (levelBadge) levelBadge.textContent = `LV.${Math.min(99, Math.floor(readerExp / 30) + 1)}`;

  // --- SFX Toggle ---
  const btnSfx = document.getElementById('btn-sfx');
  const sfxLabel = document.getElementById('sfx-label');
  if (btnSfx) {
    btnSfx.addEventListener('click', () => {
      sfxEnabled = !sfxEnabled;
      btnSfx.setAttribute('aria-pressed', String(sfxEnabled));
      if (sfxLabel) sfxLabel.textContent = sfxEnabled ? 'SFX: ON' : 'SFX: OFF';
      if (sfxEnabled) playBeep(880, 0.08);
    });
  }

  // --- "now." Breathing Overlay ---
  const nowOverlay = document.getElementById('now-overlay');
  const btnNowOpen = document.getElementById('btn-now-pause');
  const btnNowClose = document.getElementById('btn-now-close');
  if (btnNowOpen && nowOverlay) btnNowOpen.addEventListener('click', () => { nowOverlay.hidden = false; playBeep(440, 0.1, 'sine', 0.05); });
  if (btnNowClose && nowOverlay) btnNowClose.addEventListener('click', () => { nowOverlay.hidden = true; });

  // --- John Romero Key Item Modal ---
  const romeroModal = document.getElementById('romero-modal');
  function openRomero() {
    if (!romeroModal) return;
    romeroModal.hidden = false;
    playLevelUp();
    gainExp(15, 'Verified by John Romero');
  }
  ['btn-romero-seal', 'footer-romero-trigger'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', openRomero);
  });
  document.querySelectorAll('[data-close-modal]').forEach((el) => {
    el.addEventListener('click', () => {
      const target = document.getElementById(el.dataset.closeModal);
      if (target) target.hidden = true;
      playBeep(420, 0.04);
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (nowOverlay) nowOverlay.hidden = true;
      if (romeroModal) romeroModal.hidden = true;
    }
  });

  // --- Verbatim Quotes from Dirceu's Actual Blog Posts ---
  const blogQuotes = [
    '“Everything is impermanent. Everyone will die. Nothing matters. Have fun!” — Advice to myself (2017)',
    '“You can’t make yourself happy; you can only let yourself be happy.” — Advice to myself (2017)',
    '“If ‘learning’ feels effortless, you’re probably not really learning.” — Learning with AI (2025)',
    '“Tifa is the best, and if you disagree you are wrong.” — 2024 recommendations (2024)',
    '“The higher you want to climb, the lighter you have to travel.” — Travel light (2017)',
    '“The bad news is you’re falling through the air... The good news is there’s no ground.” — Groundlessness (2017)',
    '“I started joking around, smiling more, humming to weird songs, and found ways to make almost any day a good day.” — Silly things (2018)',
    '“Ask yourself: ‘Have I simplified enough?’” — Advice to myself (2017)'
  ];
  let quoteIdx = 0;
  const bannerQuote = document.getElementById('banner-quote');
  const btnOracle = document.getElementById('cmd-farmer-oracle');
  if (btnOracle) {
    btnOracle.addEventListener('click', () => {
      quoteIdx = (quoteIdx + 1) % blogQuotes.length;
      if (bannerQuote) bannerQuote.textContent = blogQuotes[quoteIdx];
      playBeep(740, 0.06);
      gainExp(10, 'Pulled a quote from the archive');
    });
  }

  // --- Random Post Picker (via Hugo /index.json) ---
  const btnRandom = document.getElementById('cmd-random-quest');
  if (btnRandom) {
    btnRandom.addEventListener('click', async () => {
      playBeep(820, 0.06);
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

  // --- Keyboard Navigation for Dragon Quest Command Menu ---
  const cmdItems = Array.from(document.querySelectorAll('#command-list .cmd-item'));
  if (cmdItems.length) {
    let selected = 0;
    const setSelected = (idx) => {
      selected = (idx + cmdItems.length) % cmdItems.length;
      cmdItems.forEach((item, i) => item.classList.toggle('is-selected', i === selected));
    };
    cmdItems.forEach((item, i) => item.addEventListener('mouseenter', () => { setSelected(i); playBeep(560, 0.03); }));
    document.addEventListener('keydown', (e) => {
      const tag = document.activeElement && document.activeElement.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowDown' || e.key === 'j') { e.preventDefault(); setSelected(selected + 1); playBeep(560, 0.03); }
      else if (e.key === 'ArrowUp' || e.key === 'k') { e.preventDefault(); setSelected(selected - 1); playBeep(620, 0.03); }
      else if (e.key === 'Enter' && document.activeElement === document.body) { cmdItems[selected].click(); }
    });
  }

  // --- Pixel Remaster Time Savers ---
  const btn4x = document.getElementById('toggle-4x-exp');
  if (btn4x) {
    btn4x.addEventListener('click', () => {
      expMultiplier = expMultiplier === 1 ? 4 : 1;
      btn4x.setAttribute('aria-pressed', String(expMultiplier === 4));
      if (expMultiplier === 4) gainExp(10, '4× EXP Boost active!');
      else { playBeep(380, 0.05); showToast('EXP multiplier returned to 1×.'); }
    });
  }

  const btnNoEnc = document.getElementById('toggle-no-encounters');
  if (btnNoEnc) {
    btnNoEnc.addEventListener('click', () => {
      const active = document.body.classList.toggle('zen-mode');
      btnNoEnc.setAttribute('aria-pressed', String(active));
      playBeep(active ? 500 : 680, 0.06);
      showToast(active ? '🛡️ Random encounters OFF — pure reading view.' : '🛡️ Overworld restored!');
    });
  }

  const btnMagick = document.getElementById('toggle-magick-eyes');
  const magickStrip = document.getElementById('magick-eyes-strip');
  if (btnMagick && magickStrip) {
    btnMagick.addEventListener('click', () => {
      const open = magickStrip.hidden;
      magickStrip.hidden = !open;
      btnMagick.setAttribute('aria-pressed', String(open));
      if (open) gainExp(12, 'Marginalia revealed');
      else playBeep(420, 0.05);
    });
  }

  // --- Mood Spellbook (Directly from 2018-08-23-reading-for-mood-vs-reading-to-learn.md) ---
  const spells = {
    write: {
      tome: '<em>On Writing</em> (Stephen King), <em>2k to 10k</em> (Rachel Aaron)',
      blurb: '“Usually, I don’t need much: just 5–15 minutes reading or skimming a book with highlighted content is enough to change my mood and disposition.”',
      posts: [
        { title: 'Reading for mood vs reading to learn', url: '/posts/2018-08-23-reading-for-mood-vs-reading-to-learn/' },
        { title: 'Improving my journaling habit', url: '/posts/2017-12-22-improving-my-journaling-habit/' }
      ]
    },
    hack: {
      tome: '<em>Masters of Doom</em> (David Kushner)',
      blurb: 'To feel like hacking: grab a concrete problem, build a prototype, and see what you learn by doing.',
      posts: [
        { title: 'My AI setup', url: '/posts/2025-04-24-my-ai-setup/' },
        { title: 'Learning with AI', url: '/posts/2025-05-02-learning-with-llms/' }
      ]
    },
    desires: {
      tome: '<em>Life Nomadic</em> (Tynan), <em>Goodbye, Things</em> (Fumio Sasaki)',
      blurb: '“To reduce my desires ($$$, career)” — a quick reset whenever stuff or complexity starts creeping back in.',
      posts: [
        { title: 'Minimalism and to-do lists', url: '/posts/2018-08-25-minimalism-and-to-do-lists/' },
        { title: 'Mobile minimalism', url: '/posts/2018-08-24-mobile-minimalism/' }
      ]
    },
    calm: {
      tome: '<em>Striking Thoughts</em> (Bruce Lee), <em>Fuck It!</em> (John C. Parkin)',
      blurb: '“To get calm and relaxed” — stepping back, letting go of tension, and remembering that resting is part of the job.',
      posts: [
        { title: 'Resting is part of the job', url: '/posts/2017-12-17-resting-is-part-of-the-job/' },
        { title: 'I have a tattoo now!', url: '/posts/2017-11-09-i-have-a-tattoo-now/' }
      ]
    },
    silly: {
      tome: '<em>Animal Crossing</em>, <em>Stardew Valley</em>, <em>Dr. Slump</em> &amp; <em>Calvin and Hobbes</em>',
      blurb: '“I decided to try the opposite and only consume chill, silly content... and it works!”',
      posts: [
        { title: 'Silly things', url: '/posts/2018-03-25-silly-things/' },
        { title: 'Am I having fun?', url: '/posts/2018-10-20-am-i-having-fun/' }
      ]
    }
  };

  const spellTabs = document.querySelectorAll('.spell-tab');
  const spellResult = document.getElementById('spell-result');
  spellTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const data = spells[tab.dataset.spell];
      if (!data || !spellResult) return;
      spellTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      spellResult.innerHTML = `
        <div class="spell-book-meta">
          <span class="spell-tome">📖 Re-read pick: <strong>${data.tome}</strong></span>
          <p class="spell-blurb">${data.blurb}</p>
        </div>
        <div class="spell-posts">
          ${data.posts.map((p) => `<a href="${p.url}" class="spell-post-link">▶ ${p.title}</a>`).join('')}
        </div>
      `;
      playBeep(700, 0.055);
      gainExp(8, 'Cast a Mood Spell');
    });
  });

  // --- Archive Search & Era Filtering ---
  const searchInput = document.getElementById('quest-search');
  const eraBtns = document.querySelectorAll('.era-btn');
  const items = Array.from(document.querySelectorAll('#chronicle-list .chronicle-item'));
  const emptyMsg = document.getElementById('empty-search-msg');
  let activeEra = 'all';

  function filterChronicle() {
    const q = (searchInput ? searchInput.value : '').trim().toLowerCase();
    let visible = 0;
    items.forEach((item) => {
      const show = (activeEra === 'all' || item.dataset.era === activeEra) && (!q || (item.dataset.title || '').includes(q));
      item.hidden = !show;
      if (show) visible++;
    });
    if (emptyMsg) emptyMsg.hidden = visible > 0;
  }
  if (searchInput) searchInput.addEventListener('input', filterChronicle);
  eraBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeEra = btn.dataset.era || 'all';
      eraBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      playBeep(600, 0.04);
      filterChronicle();
    });
  });
})();
