/* ==========================================================================
   VocaMatch Global Audio Player & Synchronous A/B Comparator (audioplayer.js)
   ========================================================================== */

(() => {
  const audio = new Audio();
  audio.preload = 'none';

  const resolvedUrlCache = new Map();

  const state = {
    currentTrackId: null,
    currentBankId: null,
    isPlaying: false,
    compareIds: [],
    trackIdxA: 0,
    trackIdxB: 0,
    abActiveSlot: 'A',
    abPlaying: false,
    abAudioA: new Audio(),
    abAudioB: new Audio()
  };

  state.abAudioA.preload = 'none';
  state.abAudioB.preload = 'none';

  const getBanks = () => window.VocaMatch?.voicebanks || [];
  const findBank = (id) => getBanks().find((b) => b.id === id);

  function getAudioCandidates(rawSrc) {
    if (!rawSrc) return [];
    const prefix = './assets/audio/';
    const fileName = rawSrc.startsWith(prefix) ? rawSrc.slice(prefix.length) : rawSrc;

    const baseUnicode = fileName
      .replace(/ - /g, ' \u2013 ')
      .replace(/\s*\/\s*/g, ' \u2044 ');

    const variants = [
      baseUnicode,
      baseUnicode.replace(/'/g, '\u2019'),
      baseUnicode.replace(/'/g, '\uFF07'),
      baseUnicode.replace(/'/g, ''),
      fileName.replace(/\s*\/\s*/g, ' \u2044 '),
      fileName.replace(/'/g, '\u2019'),
      fileName
    ];

    return [...new Set(variants)].map((name) => `${prefix}${encodeURIComponent(name)}`);
  }

  async function resolveAudioUrl(rawSrc) {
    if (!rawSrc) return '';
    if (resolvedUrlCache.has(rawSrc)) return resolvedUrlCache.get(rawSrc);

    const candidates = getAudioCandidates(rawSrc);
    for (const url of candidates) {
      try {
        const res = await fetch(url, { method: 'HEAD' });
        if (res.ok) {
          resolvedUrlCache.set(rawSrc, url);
          return url;
        }
      } catch {
        // Ігноруємо та пробуємо наступний варіант
      }
    }
    return candidates[0] || '';
  }

  async function playWithFallback(audioEl, rawSrc) {
    const resolved = await resolveAudioUrl(rawSrc);
    const candidates = [...new Set([resolved, ...getAudioCandidates(rawSrc)])].filter(Boolean);

    for (const url of candidates) {
      audioEl.src = url;
      audioEl.currentTime = 0;
      try {
        await audioEl.play();
        resolvedUrlCache.set(rawSrc, url);
        return true;
      } catch {
        // Пробуємо наступний варіант
      }
    }
    return false;
  }

  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '00:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  // =========================================================================
  // Глобальний плеєр каталогу
  // =========================================================================

  function updateCardVisuals() {
    document.querySelectorAll('[data-voicebank-card]').forEach((card) => {
      const bankId = card.getAttribute('data-voicebank-card');
      const isActive = state.isPlaying && state.currentBankId === bankId;

      card.classList.toggle('ring-2', isActive);
      card.classList.toggle('ring-[#00F0FF]', isActive);
      card.style.boxShadow = isActive ? '0 0 24px rgba(0, 240, 255, 0.35)' : '';

      const playBtn = card.querySelector('[data-play-btn]');
      if (playBtn) {
        playBtn.setAttribute('aria-pressed', String(isActive));
        const label = playBtn.querySelector('[data-play-label]');
        if (label) label.textContent = isActive ? 'Пауза' : 'Слухати';
      }

      const eq = card.querySelector('[data-playing-indicator]');
      if (eq) eq.classList.toggle('hidden', !isActive);
    });
  }

  function stopGlobal() {
    audio.pause();
    state.isPlaying = false;
    state.currentBankId = null;
    state.currentTrackId = null;
    updateCardVisuals();
  }

  async function playTrack(bankId, demoIndex = 0) {
    const bank = findBank(bankId);
    if (!bank || !Array.isArray(bank.demos) || !bank.demos[demoIndex]) return;

    const trackId = `${bankId}::${demoIndex}`;
    const demo = bank.demos[demoIndex];

    if (state.currentTrackId === trackId) {
      if (state.isPlaying) {
        audio.pause();
        state.isPlaying = false;
      } else {
        stopAB();
        await audio.play().catch(() => {});
        state.isPlaying = true;
      }
      updateCardVisuals();
      return;
    }

    stopAB();
    audio.pause();

    state.currentTrackId = trackId;
    state.currentBankId = bankId;
    state.isPlaying = true;
    updateCardVisuals();

    const ok = await playWithFallback(audio, demo.src);
    if (!ok) {
      console.warn(`Не вдалося відтворити трек: ${demo.src}`);
      state.isPlaying = false;
      updateCardVisuals();
    }
  }

  audio.addEventListener('ended', () => {
    state.isPlaying = false;
    updateCardVisuals();
  });

  // =========================================================================
  // Синхронне A/B-порівняння (автоматична ініціалізація секції #compare)
  // =========================================================================

  function ensureCompareWorkspace() {
    const section = document.getElementById('compare');
    if (!section) return false;

    const container = section.querySelector('.max-w-7xl') || section.firstElementChild || section;
    if (document.getElementById('compare-workspace')) return true;

    // Залишаємо лише заголовок секції (.mb-8), а решту замінюємо робочим інтерфейсом
    const header = container.querySelector('.mb-8');
    [...container.children].forEach((child) => {
      if (child !== header) child.remove();
    });

    const workspace = document.createElement('div');
    workspace.id = 'compare-workspace';
    workspace.className = 'space-y-6';
    workspace.innerHTML = `
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div id="compare-card-a" class="rounded-2xl bg-[#12141D] border-2 border-[#00F0FF] p-5 transition-all">
          <div class="flex items-center justify-between mb-3">
            <span class="px-2.5 py-1 rounded-lg bg-[#00F0FF]/15 text-[#00F0FF] font-mono text-xs font-bold">СЛОТ A</span>
            <span id="compare-badge-a" class="text-xs font-mono text-[#00F0FF]">Активний</span>
          </div>
          <label class="block text-xs text-slate-400 mb-3">
            Вокаліст A:
            <select id="compare-select-a" class="mt-1 w-full min-h-[48px] rounded-xl bg-[#0B0C10] border border-white/15 px-3 py-2 text-sm text-white focus:border-[#00F0FF] focus:outline-none"></select>
          </label>
          <label class="block text-xs text-slate-400">
            Демо-трек A:
            <select id="compare-track-a" class="mt-1 w-full min-h-[44px] rounded-xl bg-[#0B0C10] border border-white/15 px-3 py-2 text-xs text-slate-200 focus:border-[#00F0FF] focus:outline-none"></select>
          </label>
        </div>

        <div id="compare-card-b" class="rounded-2xl bg-[#12141D] border border-white/15 p-5 transition-all">
          <div class="flex items-center justify-between mb-3">
            <span class="px-2.5 py-1 rounded-lg bg-[#FF007A]/15 text-[#FF007A] font-mono text-xs font-bold">СЛОТ B</span>
            <span id="compare-badge-b" class="text-xs font-mono text-slate-400">Очікує</span>
          </div>
          <label class="block text-xs text-slate-400 mb-3">
            Вокаліст B:
            <select id="compare-select-b" class="mt-1 w-full min-h-[48px] rounded-xl bg-[#0B0C10] border border-white/15 px-3 py-2 text-sm text-white focus:border-[#FF007A] focus:outline-none"></select>
          </label>
          <label class="block text-xs text-slate-400">
            Демо-трек B:
            <select id="compare-track-b" class="mt-1 w-full min-h-[44px] rounded-xl bg-[#0B0C10] border border-white/15 px-3 py-2 text-xs text-slate-200 focus:border-[#FF007A] focus:outline-none"></select>
          </label>
        </div>
      </div>

      <!-- Панель керування A/B -->
      <div class="rounded-2xl bg-[#12141D] border border-white/10 p-5 space-y-4">
        <div class="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
          <button
            type="button"
            id="compare-play-btn"
            aria-pressed="false"
            class="min-h-[48px] px-6 py-2.5 rounded-xl bg-[#FF007A] hover:bg-[#ff1a8c] text-white font-semibold text-sm transition-colors cursor-pointer"
          >
            ▶ Слухати синхронно (A/B)
          </button>

          <button
            type="button"
            id="compare-switch-btn"
            class="min-h-[48px] px-5 py-2.5 rounded-xl bg-[#00F0FF]/15 hover:bg-[#00F0FF]/25 border border-[#00F0FF]/50 text-[#00F0FF] font-semibold text-sm transition-colors cursor-pointer"
          >
            Перемкнути на слот B
          </button>

          <div class="sm:ml-auto flex items-center gap-3 font-mono text-xs text-slate-300">
            <span>Таймкод:</span>
            <span id="compare-time" class="px-2.5 py-1 rounded-lg bg-[#0B0C10] border border-white/10 text-white">00:00 / 00:00</span>
          </div>
        </div>

        <input
          type="range"
          id="compare-seek"
          min="0"
          max="100"
          value="0"
          step="0.1"
          aria-label="Перемотка синхронного плеєра"
          class="w-full accent-[#00F0FF] cursor-pointer"
        />

        <p
          id="compare-demo-notice"
          role="status"
          class="hidden text-xs text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-xl px-4 py-2.5"
        ></p>
      </div>

      <!-- Таблиця порівняння характеристик -->
      <div class="overflow-x-auto rounded-2xl bg-[#12141D] border border-white/10">
        <table class="w-full text-sm text-left">
          <thead class="bg-white/5 text-xs uppercase font-mono text-slate-400">
            <tr>
              <th scope="col" class="py-3.5 px-4">Характеристика</th>
              <th scope="col" id="compare-th-a" class="py-3.5 px-4 text-[#00F0FF]">Слот A</th>
              <th scope="col" id="compare-th-b" class="py-3.5 px-4 text-[#FF007A]">Слот B</th>
            </tr>
          </thead>
          <tbody id="compare-table-body"></tbody>
        </table>
      </div>
    `;

    container.appendChild(workspace);

    document.getElementById('compare-select-a')?.addEventListener('change', () => {
      state.trackIdxA = 0;
      renderCompareSection();
    });
    document.getElementById('compare-select-b')?.addEventListener('change', () => {
      state.trackIdxB = 0;
      renderCompareSection();
    });
    document.getElementById('compare-track-a')?.addEventListener('change', (e) => {
      state.trackIdxA = Number(e.target.value) || 0;
      stopAB();
    });
    document.getElementById('compare-track-b')?.addEventListener('change', (e) => {
      state.trackIdxB = Number(e.target.value) || 0;
      stopAB();
    });
    document.getElementById('compare-play-btn')?.addEventListener('click', toggleABPlayback);
    document.getElementById('compare-switch-btn')?.addEventListener('click', switchABSlot);
    document.getElementById('compare-seek')?.addEventListener('input', (e) => {
      const pct = Number(e.target.value) / 100;
      const active = state.abActiveSlot === 'A' ? state.abAudioA : state.abAudioB;
      if (Number.isFinite(active.duration) && active.duration > 0) {
        const target = pct * active.duration;
        state.abAudioA.currentTime = Math.min(target, state.abAudioA.duration || target);
        state.abAudioB.currentTime = Math.min(target, state.abAudioB.duration || target);
      }
    });

    return true;
  }

  function updateABUI() {
    const playBtn = document.getElementById('compare-play-btn');
    const switchBtn = document.getElementById('compare-switch-btn');
    const cardA = document.getElementById('compare-card-a');
    const cardB = document.getElementById('compare-card-b');
    const badgeA = document.getElementById('compare-badge-a');
    const badgeB = document.getElementById('compare-badge-b');

    const isA = state.abActiveSlot === 'A';

    if (playBtn) {
      playBtn.textContent = state.abPlaying ? '⏸ Пауза A/B' : '▶ Слухати синхронно (A/B)';
      playBtn.setAttribute('aria-pressed', String(state.abPlaying));
    }
    if (switchBtn) {
      switchBtn.textContent = isA ? 'Перемкнути на слот B →' : '← Перемкнути на слот A';
    }

    if (cardA && cardB) {
      cardA.className = `rounded-2xl bg-[#12141D] p-5 transition-all ${
        isA ? 'border-2 border-[#00F0FF] shadow-[0_0_20px_rgba(0,240,255,0.2)]' : 'border border-white/15 opacity-80'
      }`;
      cardB.className = `rounded-2xl bg-[#12141D] p-5 transition-all ${
        !isA ? 'border-2 border-[#FF007A] shadow-[0_0_20px_rgba(255,0,122,0.2)]' : 'border border-white/15 opacity-80'
      }`;
    }

    if (badgeA) {
      badgeA.textContent = isA ? (state.abPlaying ? '▶ Грає зараз' : 'Активний') : 'У фоні (синхр.)';
      badgeA.className = `text-xs font-mono ${isA ? 'text-[#00F0FF]' : 'text-slate-400'}`;
    }
    if (badgeB) {
      badgeB.textContent = !isA ? (state.abPlaying ? '▶ Грає зараз' : 'Активний') : 'У фоні (синхр.)';
      badgeB.className = `text-xs font-mono ${!isA ? 'text-[#FF007A]' : 'text-slate-400'}`;
    }
  }

  function stopAB() {
    state.abAudioA.pause();
    state.abAudioB.pause();
    state.abPlaying = false;
    updateABUI();
  }

  function renderCompareSection() {
    const banks = getBanks();
    if (!banks.length || !ensureCompareWorkspace()) return;

    const selectA = document.getElementById('compare-select-a');
    const selectB = document.getElementById('compare-select-b');
    const trackA = document.getElementById('compare-track-a');
    const trackB = document.getElementById('compare-track-b');
    const tableBody = document.getElementById('compare-table-body');
    const noticeBox = document.getElementById('compare-demo-notice');
    const thA = document.getElementById('compare-th-a');
    const thB = document.getElementById('compare-th-b');

    [selectA, selectB].forEach((sel, idx) => {
      if (!sel || sel.options.length > 0) return;
      banks.forEach((b) => {
        const opt = document.createElement('option');
        opt.value = b.id;
        opt.textContent = `${b.name} (${b.engine})`;
        sel.appendChild(opt);
      });
      const fallback = banks[idx] || banks[0];
      sel.value = state.compareIds[idx] || fallback.id;
      state.compareIds[idx] = sel.value;
    });

    const bankA = findBank(selectA.value) || banks[0];
    const bankB = findBank(selectB.value) || banks[1] || banks[0];
    state.compareIds = [bankA.id, bankB.id];

    // Заповнюємо списки треків
    if (trackA) {
      trackA.innerHTML = (bankA.demos || [])
        .map((d, i) => `<option value="${i}">${d.title} (${d.genre})</option>`)
        .join('');
      state.trackIdxA = Math.min(state.trackIdxA, Math.max(0, (bankA.demos || []).length - 1));
      trackA.value = String(state.trackIdxA);
    }
    if (trackB) {
      trackB.innerHTML = (bankB.demos || [])
        .map((d, i) => `<option value="${i}">${d.title} (${d.genre})</option>`)
        .join('');
      state.trackIdxB = Math.min(state.trackIdxB, Math.max(0, (bankB.demos || []).length - 1));
      trackB.value = String(state.trackIdxB);
    }

    if (thA) thA.textContent = `A: ${bankA.name}`;
    if (thB) thB.textContent = `B: ${bankB.name}`;

    // Edge case: перевірка спільної демо-фрази
    if (noticeBox) {
      const hasShared = Boolean(bankA.hasSharedDemo && bankB.hasSharedDemo);
      if (!hasShared) {
        noticeBox.textContent =
          'Для цих голосів немає спільної демо-фрази. Автоматично завантажено стандартні соло-фрази для кожного з них.';
        noticeBox.classList.remove('hidden');
      } else {
        noticeBox.classList.add('hidden');
      }
    }

    stopAB();

    if (tableBody) {
      const rows = [
        ['Двигун', bankA.engine, bankB.engine],
        ['Ціна', bankA.priceUsd === 0 ? 'Free ($0)' : `~$${bankA.priceUsd}`, bankB.priceUsd === 0 ? 'Free ($0)' : `~$${bankB.priceUsd}`],
        ['Мови', bankA.languages.join(', '), bankB.languages.join(', ')],
        ['Жанри', bankA.genres.join(', '), bankB.genres.join(', ')],
        ['Діапазон', bankA.technical?.range || '—', bankB.technical?.range || '—'],
        ['Commercial Use', bankA.commercialUse?.label || '—', bankB.commercialUse?.label || '—'],
        ['Vocal Modes', (bankA.vocalModes || []).join(', '), (bankB.vocalModes || []).join(', ')]
      ];

      tableBody.innerHTML = rows
        .map(
          ([metric, valA, valB]) => `
          <tr class="border-t border-white/10">
            <th scope="row" class="py-3 px-4 text-slate-400 font-medium">${metric}</th>
            <td class="py-3 px-4 text-white">${valA}</td>
            <td class="py-3 px-4 text-white">${valB}</td>
          </tr>
        `
        )
        .join('');
    }

    updateABUI();
  }

  async function toggleABPlayback() {
    if (state.abPlaying) {
      stopAB();
      return;
    }
    stopGlobal();

    const bankA = findBank(state.compareIds[0]);
    const bankB = findBank(state.compareIds[1]);
    if (!bankA || !bankB) return;

    const rawA = bankA.demos?.[state.trackIdxA]?.src;
    const rawB = bankB.demos?.[state.trackIdxB]?.src;

    const [urlA, urlB] = await Promise.all([resolveAudioUrl(rawA), resolveAudioUrl(rawB)]);
    if (urlA) state.abAudioA.src = urlA;
    if (urlB) state.abAudioB.src = urlB;

    const isA = state.abActiveSlot === 'A';
    state.abAudioA.muted = !isA;
    state.abAudioB.muted = isA;
    state.abAudioA.currentTime = 0;
    state.abAudioB.currentTime = 0;

    await Promise.allSettled([state.abAudioA.play(), state.abAudioB.play()]);
    state.abPlaying = true;
    updateABUI();
  }

  function switchABSlot() {
    const prev = state.abActiveSlot === 'A' ? state.abAudioA : state.abAudioB;
    state.abActiveSlot = state.abActiveSlot === 'A' ? 'B' : 'A';
    const next = state.abActiveSlot === 'A' ? state.abAudioA : state.abAudioB;

    if (state.abPlaying) {
      const syncTime = prev.currentTime || 0;
      if (Number.isFinite(next.duration) && next.duration > 0) {
        next.currentTime = Math.min(syncTime, next.duration - 0.1);
      }
      prev.muted = true;
      next.muted = false;
      if (next.paused) next.play().catch(() => {});
    }
    updateABUI();
  }

  function addToCompare(bankId) {
    if (!findBank(bankId)) return;
    if (!state.compareIds.includes(bankId)) {
      if (state.compareIds.length >= 2) state.compareIds.shift();
      state.compareIds.push(bankId);
    }

    ensureCompareWorkspace();
    const selectA = document.getElementById('compare-select-a');
    const selectB = document.getElementById('compare-select-b');
    if (selectA && state.compareIds[0]) selectA.value = state.compareIds[0];
    if (selectB && state.compareIds[1]) selectB.value = state.compareIds[1];
    state.trackIdxA = 0;
    state.trackIdxB = 0;

    renderCompareSection();
    document.getElementById('compare')?.scrollIntoView({ behavior: 'smooth' });
  }

  function updateABTimecode() {
    if (!state.abPlaying) return;
    const active = state.abActiveSlot === 'A' ? state.abAudioA : state.abAudioB;
    const timeEl = document.getElementById('compare-time');
    const seekEl = document.getElementById('compare-seek');

    if (timeEl) {
      timeEl.textContent = `${formatTime(active.currentTime)} / ${formatTime(active.duration)}`;
    }
    if (seekEl && Number.isFinite(active.duration) && active.duration > 0) {
      seekEl.value = String((active.currentTime / active.duration) * 100);
    }
  }

  [state.abAudioA, state.abAudioB].forEach((el) => {
    el.addEventListener('timeupdate', updateABTimecode);
    el.addEventListener('ended', () => {
      if (state.abPlaying) stopAB();
    });
  });

  window.VocaMatch = window.VocaMatch || {};
  window.VocaMatch.audio = {
    playTrack,
    stopGlobal,
    stopAB,
    addToCompare,
    renderCompareSection
  };

  document.addEventListener('vocamatch:data-ready', renderCompareSection);
  document.addEventListener('DOMContentLoaded', () => {
    if (getBanks().length > 0) renderCompareSection();
  });
})();