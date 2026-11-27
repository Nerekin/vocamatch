/* ==========================================================================
   VocaMatch Global Audio Player & Synchronous A/B Comparator (audioplayer.js)
   ========================================================================== */

(() => {
  const audio = new Audio();
  audio.preload = 'none';

  const state = {
    currentTrackId: null, // `${bankId}::${demoIndex}`
    currentBankId: null,
    isPlaying: false,
    compareIds: [], // max 2 voicebanks for A/B
    abActiveSlot: 'A', // 'A' | 'B'
    abPlaying: false,
    abAudioA: new Audio(),
    abAudioB: new Audio()
  };

  state.abAudioA.preload = 'none';
  state.abAudioB.preload = 'none';

  const getBanks = () => window.VocaMatch?.voicebanks || [];
  const findBank = (id) => getBanks().find((b) => b.id === id);

  function safeSrc(src) {
    return src ? encodeURI(src) : '';
  }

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

  function stopAB() {
    state.abAudioA.pause();
    state.abAudioB.pause();
    state.abPlaying = false;
    updateABButtons();
  }

  function stopGlobal() {
    audio.pause();
    state.isPlaying = false;
    state.currentBankId = null;
    state.currentTrackId = null;
    updateCardVisuals();
  }

  function playTrack(bankId, demoIndex = 0) {
    const bank = findBank(bankId);
    if (!bank || !Array.isArray(bank.demos) || !bank.demos[demoIndex]) return;

    const trackId = `${bankId}::${demoIndex}`;
    const demo = bank.demos[demoIndex];

    // Якщо клікнули на той самий трек — пауза/відновлення
    if (state.currentTrackId === trackId) {
      if (state.isPlaying) {
        audio.pause();
        state.isPlaying = false;
      } else {
        stopAB();
        audio.play().catch(() => {});
        state.isPlaying = true;
      }
      updateCardVisuals();
      return;
    }

    // Новий трек: зупиняємо A/B та попередній трек
    stopAB();
    audio.pause();
    audio.src = safeSrc(demo.src);
    audio.currentTime = 0;

    state.currentTrackId = trackId;
    state.currentBankId = bankId;
    state.isPlaying = true;

    audio.play().catch((err) => {
      console.warn(`Не вдалося відтворити ${demo.src}:`, err.message);
      state.isPlaying = false;
      updateCardVisuals();
    });

    updateCardVisuals();
  }

  audio.addEventListener('ended', () => {
    state.isPlaying = false;
    updateCardVisuals();
  });

  // =========================================================================
  // Синхронне A/B-порівняння
  // =========================================================================

  function updateABButtons() {
    const playBtn = document.getElementById('compare-play-btn');
    const switchBtn = document.getElementById('compare-switch-btn');
    const slotLabel = document.getElementById('compare-active-slot');

    if (playBtn) {
      playBtn.textContent = state.abPlaying ? 'Пауза A/B' : 'Слухати синхронно (A/B)';
      playBtn.setAttribute('aria-pressed', String(state.abPlaying));
    }
    if (switchBtn) {
      switchBtn.textContent = `Активний голос: ${state.abActiveSlot} (перемкнути на ${state.abActiveSlot === 'A' ? 'B' : 'A'})`;
    }
    if (slotLabel) {
      slotLabel.textContent = state.abActiveSlot;
    }
  }

  function renderCompareSection() {
    const selectA = document.getElementById('compare-select-a');
    const selectB = document.getElementById('compare-select-b');
    const tableBody = document.getElementById('compare-table-body');
    const noticeBox = document.getElementById('compare-demo-notice');
    const banks = getBanks();

    if (!banks.length) return;

    // Заповнюємо селекти, якщо ще порожні
    [selectA, selectB].forEach((sel, idx) => {
      if (!sel || sel.options.length > 0) return;
      banks.forEach((b) => {
        const opt = document.createElement('option');
        opt.value = b.id;
        opt.textContent = `${b.name} (${b.engine})`;
        sel.appendChild(opt);
      });
      if (state.compareIds[idx]) {
        sel.value = state.compareIds[idx];
      } else if (banks[idx]) {
        sel.value = banks[idx].id;
        state.compareIds[idx] = banks[idx].id;
      }
    });

    const bankA = findBank(selectA ? selectA.value : state.compareIds[0]);
    const bankB = findBank(selectB ? selectB.value : state.compareIds[1]);
    if (!bankA || !bankB) return;

    state.compareIds = [bankA.id, bankB.id];

    // Перевірка спільної демо-фрази (edge case з UserFlows)
    const hasShared = Boolean(bankA.hasSharedDemo && bankB.hasSharedDemo);
    if (noticeBox) {
      if (!hasShared) {
        noticeBox.textContent =
          'Для цих голосів немає спільної демо-фрази. Автоматично завантажено стандартні соло-фрази для кожного з них.';
        noticeBox.classList.remove('hidden');
      } else {
        noticeBox.classList.add('hidden');
      }
    }

    // Оновлюємо джерела для A/B-плеєра
    stopAB();
    state.abAudioA.src = safeSrc(bankA.demos?.[0]?.src);
    state.abAudioB.src = safeSrc(bankB.demos?.[0]?.src);

    // Оновлюємо таблицю порівняння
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
          <tr class="border-b border-white/10">
            <th scope="row" class="py-3 px-4 text-left text-slate-400 font-medium">${metric}</th>
            <td class="py-3 px-4 text-white">${valA}</td>
            <td class="py-3 px-4 text-white">${valB}</td>
          </tr>
        `
        )
        .join('');
    }

    updateCompareStickyBar();
  }

  function toggleABPlayback() {
    if (state.abPlaying) {
      stopAB();
      return;
    }
    stopGlobal();

    const active = state.abActiveSlot === 'A' ? state.abAudioA : state.abAudioB;
    const muted = state.abActiveSlot === 'A' ? state.abAudioB : state.abAudioA;

    active.muted = false;
    muted.muted = true;
    active.currentTime = 0;
    muted.currentTime = 0;

    Promise.allSettled([active.play(), muted.play()]).then(() => {
      state.abPlaying = true;
      updateABButtons();
    });
  }

  function switchABSlot() {
    const prev = state.abActiveSlot === 'A' ? state.abAudioA : state.abAudioB;
    state.abActiveSlot = state.abActiveSlot === 'A' ? 'B' : 'A';
    const next = state.abActiveSlot === 'A' ? state.abAudioA : state.abAudioB;

    if (state.abPlaying) {
      const syncTime = prev.currentTime || 0;
      if (!Number.isNaN(next.duration) && syncTime < next.duration) {
        next.currentTime = syncTime;
      }
      prev.muted = true;
      next.muted = false;
    }
    updateABButtons();
  }

  function addToCompare(bankId) {
    if (!findBank(bankId)) return;
    if (!state.compareIds.includes(bankId)) {
      if (state.compareIds.length >= 2) {
        state.compareIds.shift();
      }
      state.compareIds.push(bankId);
    }

    const selectA = document.getElementById('compare-select-a');
    const selectB = document.getElementById('compare-select-b');
    if (selectA && state.compareIds[0]) selectA.value = state.compareIds[0];
    if (selectB && state.compareIds[1]) selectB.value = state.compareIds[1];

    renderCompareSection();
    const compareSection = document.getElementById('compare');
    if (compareSection) compareSection.scrollIntoView({ behavior: 'smooth' });
  }

  function updateCompareStickyBar() {
    const countEl = document.getElementById('compare-count-badge');
    if (countEl) countEl.textContent = `${state.compareIds.length}/2`;
  }

  function initAudioModule() {
    const selectA = document.getElementById('compare-select-a');
    const selectB = document.getElementById('compare-select-b');
    const playBtn = document.getElementById('compare-play-btn');
    const switchBtn = document.getElementById('compare-switch-btn');

    selectA?.addEventListener('change', renderCompareSection);
    selectB?.addEventListener('change', renderCompareSection);
    playBtn?.addEventListener('click', toggleABPlayback);
    switchBtn?.addEventListener('click', switchABSlot);

    [state.abAudioA, state.abAudioB].forEach((a) => {
      a.addEventListener('ended', () => {
        if (state.abPlaying) stopAB();
      });
    });

    if (getBanks().length > 0) {
      renderCompareSection();
    }
  }

  window.VocaMatch = window.VocaMatch || {};
  window.VocaMatch.audio = {
    playTrack,
    stopGlobal,
    stopAB,
    addToCompare,
    renderCompareSection
  };

  document.addEventListener('vocamatch:data-ready', renderCompareSection);
  document.addEventListener('DOMContentLoaded', initAudioModule);
})();