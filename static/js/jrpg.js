(() => {
  'use strict';

  // --- Web Audio 8-bit Chiptune SFX (respectfully muted by default) ---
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
    toastTimer = setTimeout(() => {
      expToast.hidden = true;
    }, 2600);
  }

  function renderLevel(announce = false) {
    const prevLv = Math.floor((readerExp - 1) / 30) + 1;
    const lv = Math.min(99, Math.floor(readerExp / 30) + 1);
    if (levelBadge) levelBadge.textContent = `LV.${lv}`;
    if (announce && lv > prevLv) {
      playLevelUp();
      showToast(`★ LEVEL UP! You reached Reader LV.${lv} (Felix Felicis +1)`);
    }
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

  renderLevel(false);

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

  function openNow() {
    if (!nowOverlay) return;
    nowOverlay.hidden = false;
    playBeep(440, 0.1, 'sine', 0.05);
  }

  function closeNow() {
    if (!nowOverlay) return;
    nowOverlay.hidden = true;
  }

  if (btnNowOpen) btnNowOpen.addEventListener('click', openNow);
  if (btnNowClose) btnNowClose.addEventListener('click', closeNow);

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
      closeNow();
      if (romeroModal) romeroModal.hidden = true;
    }
  });

  // --- "We'll see." Farmer & Tao Oracle ---
  const oracles = [
    '“His horse ran away. The neighbours said: what terrible luck! The farmer said: We’ll see.”',
    '“An abundance of opportunities to contribute, with very few obligations to do so.” — Felix Felicis',
    '“I love easy. I love the right kinds of shortcuts.” — Also applies to 4× EXP in Final Fantasy.',
    '“Unclench your face while thinking. Curiosity, relaxation, and enjoyment.”',
    '“First thing I realized looking through magick eyes: I could just buy fresh socks.”',
    '“Ideal conditions for writing: a 16-hour bus ride, poor internet, and nobody expecting anything of you.”',
    '“You are allowed to skip the opening chapters of Sapiens and still love the book.”',
    '“Tifa is the best, and if you disagree you are wrong.”',
    '“Getting on a Toronto streetcar with Morgana just to see where you end up: undefeated.”',
    '“Luke has grown sweeter and more affectionate with age. He still hates other dogs.”'
  ];
  let oracleIdx = -1;
  const dialogueText = document.getElementById('dialogue-text');

  function rollOracle() {
    if (!dialogueText) return;
    oracleIdx = (oracleIdx + 1) % oracles.length;
    dialogueText.textContent = oracles[oracleIdx];
    playBeep(740, 0.06);
    gainExp(10, 'Consulted the farmer');
  }

  ['btn-oracle-roll', 'cmd-farmer-oracle'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', rollOracle);
  });

  // --- Random Quest Picker (via Hugo /index.json) ---
  const btnRandom = document.getElementById('cmd-random-quest');
  if (btnRandom) {
    btnRandom.addEventListener('click', async () => {
      playBeep(820, 0.06);
      try {
        const res = await fetch('/index.json');
        const posts = await res.json();
        if (Array.isArray(posts) && posts.length) {
          const pick = posts[Math.floor(Math.random() * posts.length)];
          window.location.href = pick.url;
        }
      } catch (_) {
        window.location.href = '/posts/2018-03-25-silly-things/';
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

    cmdItems.forEach((item, i) => {
      item.addEventListener('mouseenter', () => {
        setSelected(i);
        playBeep(560, 0.03);
      });
    });

    document.addEventListener('keydown', (e) => {
      const tag = document.activeElement && document.activeElement.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowDown' || e.key === 'j') {
        e.preventDefault();
        setSelected(selected + 1);
        playBeep(560, 0.03);
      } else if (e.key === 'ArrowUp' || e.key === 'k') {
        e.preventDefault();
        setSelected(selected - 1);
        playBeep(620, 0.03);
      } else if (e.key === 'Enter' && document.activeElement === document.body) {
        cmdItems[selected].click();
      }
    });
  }

  // --- Pixel Remaster Shortcuts ---
  const btn4x = document.getElementById('toggle-4x-exp');
  if (btn4x) {
    btn4x.addEventListener('click', () => {
      expMultiplier = expMultiplier === 1 ? 4 : 1;
      btn4x.setAttribute('aria-pressed', String(expMultiplier === 4));
      if (expMultiplier === 4) {
        gainExp(10, '4× EXP Boost active!');
      } else {
        playBeep(380, 0.05);
        showToast('EXP multiplier returned to 1×.');
      }
    });
  }

  const btnNoEnc = document.getElementById('toggle-no-encounters');
  if (btnNoEnc) {
    btnNoEnc.addEventListener('click', () => {
      const active = document.body.classList.toggle('zen-mode');
      btnNoEnc.setAttribute('aria-pressed', String(active));
      playBeep(active ? 500 : 680, 0.06);
      showToast(active ? '🛡️ Random encounters OFF — minimalist desk mode.' : '🛡️ Overworld restored!');
    });
  }

  const btnMagick = document.getElementById('toggle-magick-eyes');
  const magickStrip = document.getElementById('magick-eyes-strip');
  if (btnMagick && magickStrip) {
    btnMagick.addEventListener('click', () => {
      const open = magickStrip.hidden;
      magickStrip.hidden = !open;
      btnMagick.setAttribute('aria-pressed', String(open));
      if (open) gainExp(12, 'Magick Eyes activated');
      else playBeep(420, 0.05);
    });
  }

  // --- Mood Spellbook ---
  const spells = {
    write: {
      tome: 'Stephen King’s <em>On Writing</em>',
      blurb: 'A few pages and suddenly your fingers itch to open a blank page, pace around the house, and find out what you actually think.',
      posts: [
        { title: 'Improving my journaling habit', url: '/posts/2017-12-22-improving-my-journaling-habit/' },
        { title: 'I love long bus rides', url: '/posts/2017-12-18-i-love-long-bus-rides/' }
      ]
    },
    build: {
      tome: 'David Kushner’s <em>Masters of Doom</em>',
      blurb: 'Makes you want to open a terminal, write a scrappy script, and see what a computer can pull off on its own.',
      posts: [
        { title: 'Learning with AI', url: '/posts/2025-05-02-learning-with-llms/' },
        { title: 'Creating RSS feeds with rssifier', url: '/posts/2008-10-16-creating-rss-feeds-with-rssifier/' }
      ]
    },
    light: {
      tome: 'Fumio Sasaki’s <em>Goodbye, Things</em>',
      blurb: 'Makes you want to clear off the desk until only the light laptop, basic Kindle, G-Shock, and fresh socks remain.',
      posts: [
        { title: 'Minimalism and to-do lists', url: '/posts/2018-08-25-minimalism-and-to-do-lists/' },
        { title: 'Mobile minimalism', url: '/posts/2018-08-24-mobile-minimalism/' }
      ]
    },
    calm: {
      tome: 'Bruce Lee’s <em>Striking Thoughts</em> &amp; the <em>Tao Te Ching</em>',
      blurb: 'Helps everything settle down. Relax your forehead. The farmer says: We’ll see.',
      posts: [
        { title: 'I have a tattoo now!', url: '/posts/2017-11-09-i-have-a-tattoo-now/' },
        { title: 'Resting is part of the job', url: '/posts/2017-12-17-resting-is-part-of-the-job/' }
      ]
    },
    silly: {
      tome: '<em>Dragon Quest</em>, <em>Dr. Slump</em> &amp; <em>Calvin and Hobbes</em>',
      blurb: 'Round, lanky, squat characters, absurd jokes, zero escalating misery, and permission to have a ridiculously good day.',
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
      const key = tab.dataset.spell;
      const data = spells[key];
      if (!data || !spellResult) return;
      spellTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      spellResult.innerHTML = `
        <div class="spell-book-meta">
          <span class="spell-tome">📖 Reread Catalyst: <strong>${data.tome}</strong></span>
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

  // --- Chronicle Search & Era Filtering ---
  const searchInput = document.getElementById('quest-search');
  const eraBtns = document.querySelectorAll('.era-btn');
  const items = Array.from(document.querySelectorAll('#chronicle-list .chronicle-item'));
  const emptyMsg = document.getElementById('empty-search-msg');
  let activeEra = 'all';

  function filterChronicle() {
    const q = (searchInput ? searchInput.value : '').trim().toLowerCase();
    let visible = 0;
    items.forEach((item) => {
      const matchEra = activeEra === 'all' || item.dataset.era === activeEra;
      const matchQuery = !q || (item.dataset.title || '').includes(q);
      const show = matchEra && matchQuery;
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
