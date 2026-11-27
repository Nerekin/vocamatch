/* ==========================================================================
   VocaMatch 5-Step Configurator & Budget Calculator with Edge Cases
   (configurator.js)
   ========================================================================== */

(() => {
  const STEPS = [
    {
      id: 'genre',
      title: 'Крок 1 із 5: Оберіть жанр треку',
      beginnerHint: 'Порада для старту: просто оберіть стиль вашого треку — ми самі підберемо голос, який звучатиме органічно.',
      proHint: 'PRO-режим: фільтрація за цільовими жанрами, динамікою подачі та доступними Vocal Modes.',
      options: [
        { value: 'any', label: 'Будь-який жанр', beginnerSub: 'Показати всі голоси', proSub: 'Без обмежень по жанру' },
        { value: 'Pop', label: 'Pop / J-Pop', beginnerSub: 'Легкий, чистий голос для поп-пісень', proSub: 'Яскраві форманти, Soft / Sweet modes' },
        { value: 'Rock', label: 'Rock / Alternative', beginnerSub: 'Гучний та енергійний вокал під гітари', proSub: 'Висока атака, Power / Solid / Sakebi' },
        { value: 'Electronic', label: 'Electronic / Dance', beginnerSub: 'Сучасне електронне або робо-звучання', proSub: 'Чіткі транзієнти, Glitch / Hyperpop' },
        { value: 'Ballad', label: 'Ballad / Indie', beginnerSub: 'М’який і душевний голос для спокійних треків', proSub: 'Низький динамічний поріг, Mellow / Soft' }
      ]
    },
    {
      id: 'language',
      title: 'Крок 2 із 5: Мова вокалу',
      beginnerHint: 'Порада для старту: оберіть мову, якою написаний текст вашої пісні.',
      proHint: 'PRO-режим: враховується нативна фонетична база (JA VCV / CV / ARPAbet) та Cross-lingual AI.',
      options: [
        { value: 'any', label: 'Будь-яка мова', beginnerSub: 'Японська або англійська', proSub: 'Усі доступні фонемайзери' },
        { value: 'Японська', label: 'Японська', beginnerSub: 'Для аніме-каверів та J-Pop', proSub: 'Hiragana / Romaji / JA VCV & CV' },
        { value: 'Англійська', label: 'Англійська', beginnerSub: 'Для англомовних треків', proSub: 'English ARPAbet / Cross-lingual AI' }
      ]
    },
    {
      id: 'budget',
      title: 'Крок 3 із 5: Бюджет на войсбанк',
      beginnerHint: 'Порада для старту: якщо ви тільки пробуєте, сміливо обирайте «Тільки безкоштовні» — їх достатньо для перших треків.',
      proHint: 'PRO-режим: сегментація Free / Lite бібліотек та платних комерційних бандлів ($89–$160).',
      options: [
        { value: 'any', label: 'Будь-який бюджет', beginnerSub: 'Показати і безкоштовні, і платні', proSub: 'Повний діапазон $0 – $160+' },
        { value: 'free', label: 'Тільки безкоштовні ($0)', beginnerSub: 'Можна завантажити й спробувати прямо зараз', proSub: 'OpenUTAU (Free) та SynthV Basic Lite' },
        { value: 'under100', label: 'До $100', beginnerSub: 'Оптимальна ціна за професійний голос', proSub: 'AI-банки середнього сегмента ($0–$90)' }
      ]
    },
    {
      id: 'license',
      title: 'Крок 4 із 5: Як плануєте використовувати трек?',
      beginnerHint: 'Порада для старту: для YouTube без монетизації чи навчання підходить будь-який голос. Для Spotify — обирайте комерційний.',
      proHint: 'PRO-режим: фільтрація за EULA, Piapro Character License (PCL) та обмеженнями Lite-версій.',
      options: [
        { value: 'any', label: 'Для себе / Навчання', beginnerSub: 'Кавери, тренування, демо без продажу', proSub: 'Non-commercial + Lite дозволено' },
        { value: 'commercial', label: 'Хочу заробляти (Commercial Use)', beginnerSub: 'Стримінги, продаж бітів, монетизація', proSub: 'Тільки дозволені EULA / інді-ліцензії (без Lite)' }
      ]
    },
    {
      id: 'engine',
      title: 'Крок 5 із 5: Програма (двигун синтезу)',
      beginnerHint: 'Порада для старту: не знаєте, чим вони відрізняються? Залиште «Будь-який» — ми підберемо найкращий варіант.',
      proHint: 'PRO-режим: вибір середовища рендерингу (VOCALOID4/6, Synthesizer V Studio AI, OpenUTAU).',
      options: [
        { value: 'any', label: 'Будь-яка програма', beginnerSub: 'Підказати найкращий варіант', proSub: 'Усі 3 двигуни в порівнянні' },
        { value: 'Synthesizer V', label: 'Synthesizer V', beginnerSub: 'Звучить максимально схоже на живу людину', proSub: 'SynthV AI / Basic, Cross-lingual' },
        { value: 'Vocaloid', label: 'Vocaloid', beginnerSub: 'Найвідоміші класичні голоси (Miku, Rin, GUMI)', proSub: 'VOCALOID4 / V6 / Piapro Studio' },
        { value: 'UTAU / OpenUTAU', label: 'UTAU / OpenUTAU', beginnerSub: 'Повністю безкоштовна програма від спільноти', proSub: 'OpenUTAU, VCV / CVVC / CV' }
      ]
    }
  ];

  const PACKAGES = [
    { id: 'openutau-free', label: 'OpenUTAU + Kasane Teto / Adachi Rei — $0', price: 0, trackFee: 0 },
    { id: 'synthv-lite', label: 'Synthesizer V Basic + Eleanor Forte Lite — $0 (Non-commercial)', price: 0, trackFee: 0 },
    { id: 'miku-v4x', label: 'Hatsune Miku V4X Bundle (Piapro Studio) — $160', price: 160, trackFee: 2 },
    { id: 'synthv-teto', label: 'Synthesizer V Studio Pro + Kasane Teto AI — $178', price: 178, trackFee: 1.5 },
    { id: 'vocaloid-gumi', label: 'VOCALOID6 + GUMI (AI Megpoid) — $225', price: 225, trackFee: 2 }
  ];

  const state = {
    currentStep: 0,
    beginnerMode: true,
    answers: {
      genre: 'any',
      language: 'any',
      budget: 'any',
      license: 'any',
      engine: 'any'
    }
  };

  const getBanks = () => window.VocaMatch?.voicebanks || [];
  const getUsdRate = () => Number(window.VocaMatch?.nbuRates?.usd) || 41.5;

  function computeMatchScore(bank) {
    let score = 0;
    const { genre, language, budget, license, engine } = state.answers;

    if (genre === 'any' || (bank.genres || []).includes(genre)) score += 25;
    else score += 5;

    if (language === 'any' || (bank.languages || []).includes(language)) score += 20;

    if (budget === 'any') score += 20;
    else if (budget === 'free' && bank.priceUsd === 0) score += 20;
    else if (budget === 'under100' && bank.priceUsd <= 100) score += 20;
    else if (budget === 'under100' && bank.priceUsd > 100) score += 5;

    const licStatus = bank.commercialUse?.status;
    if (license === 'any') score += 20;
    else if (license === 'commercial') {
      if (licStatus === 'green') score += 20;
      else if (licStatus === 'yellow') score += 14;
    }

    if (engine === 'any' || bank.engine === engine) score += 15;

    return Math.min(100, Math.max(0, score));
  }

  function ensureWorkspace() {
    const section = document.getElementById('configurator');
    if (!section) return false;
    if (document.getElementById('configurator-workspace')) return true;

    const container = section.querySelector('.max-w-7xl') || section.firstElementChild || section;
    const header = container.querySelector('.mb-8, .mb-10, .mb-12') || container.firstElementChild;

    if (header) {
      header.querySelectorAll('label, button').forEach((el) => {
        if (/початківц|beginner/i.test(el.textContent || '')) {
          el.remove();
        }
      });
    }

    [...container.children].forEach((child) => {
      if (child !== header) child.remove();
    });

    const workspace = document.createElement('div');
    workspace.id = 'configurator-workspace';
    workspace.className = 'grid grid-cols-1 lg:grid-cols-12 gap-8 items-start';
    workspace.innerHTML = `
      <!-- Ліва колонка: 5-кроковий конфігуратор -->
      <div class="lg:col-span-7 rounded-2xl bg-[#12141D] border border-white/10 p-5 sm:p-6 space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
          <div>
            <div class="flex items-center gap-2">
              <span id="cfg-step-counter" class="text-xs font-mono text-[#00F0FF] uppercase tracking-wider">Крок 1 із 5</span>
              <span id="cfg-mode-badge" class="px-2 py-0.5 rounded-md text-[11px] font-mono border"></span>
            </div>
            <h3 id="cfg-step-title" class="text-xl font-bold text-white mt-1"></h3>
          </div>

          <label class="inline-flex items-center gap-2.5 cursor-pointer min-h-[48px] px-3.5 rounded-xl bg-[#0B0C10] border border-white/15 hover:border-[#00F0FF]/50 transition-colors">
            <input type="checkbox" id="cfg-beginner-toggle" checked class="w-4 h-4 accent-[#00F0FF]" />
            <span class="text-xs font-medium text-slate-200">Режим для початківців</span>
          </label>
        </div>

        <!-- Progress bar -->
        <div class="w-full h-2 rounded-full bg-white/10 overflow-hidden" role="progressbar" aria-valuemin="1" aria-valuemax="5" aria-valuenow="1" id="cfg-progress-wrap">
          <div id="cfg-progress-bar" class="h-full bg-gradient-to-r from-[#FF007A] via-[#6C00FF] to-[#00F0FF] transition-all duration-300" style="width: 20%"></div>
        </div>

        <!-- Підказка (вигляд змінюється залежно від режиму) -->
        <div id="cfg-step-hint" class="text-sm rounded-xl px-4 py-3 border transition-all"></div>

        <!-- Опції кроку -->
        <div id="cfg-options" class="grid grid-cols-1 sm:grid-cols-2 gap-3"></div>

        <!-- Навігація кроків -->
        <div class="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/10">
          <button
            type="button"
            id="cfg-prev-btn"
            class="min-h-[48px] px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-slate-200 text-sm font-medium transition-colors disabled:opacity-40 cursor-pointer"
          >
            ← Назад
          </button>

          <div class="flex gap-2">
            <button
              type="button"
              id="cfg-reset-btn"
              class="min-h-[48px] px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-slate-300 text-sm transition-colors cursor-pointer"
            >
              Скинути
            </button>
            <button
              type="button"
              id="cfg-next-btn"
              class="min-h-[48px] px-6 py-2.5 rounded-xl bg-[#FF007A] hover:bg-[#ff1a8c] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Далі →
            </button>
          </div>
        </div>

        <!-- Живі результати підбору -->
        <div class="pt-4 border-t border-white/10">
          <div class="flex items-center justify-between mb-3">
            <h4 class="text-sm font-mono uppercase tracking-wider text-slate-300">Топ збігів за вашими параметрами</h4>
            <span id="cfg-results-count" class="text-xs font-mono text-[#00F0FF]"></span>
          </div>
          <div id="cfg-results" class="space-y-3"></div>
        </div>
      </div>

      <!-- Права колонка: Калькулятор бюджету з Edge Cases -->
      <aside class="lg:col-span-5 rounded-2xl bg-[#12141D] border border-white/10 p-5 sm:p-6 space-y-5">
        <div class="pb-4 border-b border-white/10">
          <span class="text-xs font-mono uppercase tracking-widest text-[#FF007A]">Фінансовий планувальник</span>
          <h3 class="text-xl font-bold text-white mt-1">Калькулятор бюджету проєкту</h3>
          <p class="text-xs text-slate-400 mt-1">
            Оцініть орієнтовну вартість старту з урахуванням двигуна, кількості релізів та додаткових ліцензій.
          </p>
        </div>

        <div>
          <label for="calc-tracks" class="block text-sm font-medium text-slate-200 mb-1.5">
            1. Кількість комерційних треків / релізів (1–100)
          </label>
          <input
            type="text"
            inputmode="numeric"
            id="calc-tracks"
            value="3"
            autocomplete="off"
            aria-describedby="calc-tracks-error"
            class="w-full min-h-[48px] rounded-xl bg-[#0B0C10] border border-[#00F0FF] px-4 py-2.5 text-white font-mono text-sm focus:outline-none transition-all"
          />
          <p id="calc-tracks-error" role="alert" class="hidden mt-2 text-xs text-red-400 font-medium"></p>
        </div>

        <div>
          <label for="calc-package" class="block text-sm font-medium text-slate-200 mb-1.5">
            2. Двигун та пакет войсбанку
          </label>
          <select
            id="calc-package"
            class="w-full min-h-[48px] rounded-xl bg-[#0B0C10] border border-white/15 px-3 py-2.5 text-sm text-white focus:border-[#00F0FF] focus:outline-none"
          >
            ${PACKAGES.map((p) => `<option value="${p.id}">${p.label}</option>`).join('')}
          </select>
        </div>

        <fieldset class="space-y-2.5">
          <legend class="text-sm font-medium text-slate-200 mb-1">3. Додаткові опції</legend>

          <label class="flex items-start gap-3 p-3 rounded-xl bg-[#0B0C10]/70 border border-white/10 hover:border-white/25 cursor-pointer min-h-[48px]">
            <input type="checkbox" id="calc-opt-license" class="mt-0.5 w-4 h-4 accent-[#FF007A]" />
            <span class="text-xs text-slate-200">
              <strong class="block text-white">Комерційна дистрибуція / ліцензія KARENT (+$40)</strong>
              <span class="text-slate-400">Оформлення прав на офіційний реліз із персонажем</span>
            </span>
          </label>

          <label class="flex items-start gap-3 p-3 rounded-xl bg-[#0B0C10]/70 border border-white/10 hover:border-white/25 cursor-pointer min-h-[48px]">
            <input type="checkbox" id="calc-opt-extra" class="mt-0.5 w-4 h-4 accent-[#00F0FF]" />
            <span class="text-xs text-slate-200">
              <strong class="block text-white">Додатковий войсбанк у бандл (+$89)</strong>
              <span class="text-slate-400">Другий голос для дуетів або бек-вокалу</span>
            </span>
          </label>
        </fieldset>

        <div id="calc-output-box" class="rounded-xl bg-[#0B0C10] border border-[#00F0FF]/40 p-4 space-y-2">
          <div class="flex items-baseline justify-between">
            <span class="text-xs font-mono uppercase text-slate-400">Орієнтовний бюджет (USD)</span>
            <span id="calc-total-usd" class="text-2xl font-mono font-bold text-[#00F0FF]">$0.00</span>
          </div>
          <div class="flex items-baseline justify-between text-sm">
            <span class="text-xs font-mono text-slate-400">У гривнях (за курсом НБУ)</span>
            <span id="calc-total-uah" class="font-mono font-semibold text-white">0 ₴</span>
          </div>
          <p id="calc-breakdown" class="text-[11px] text-slate-400 pt-2 border-t border-white/10"></p>
        </div>
      </aside>
    `;

    container.appendChild(workspace);
    bindConfiguratorEvents();
    bindCalculatorEvents();
    return true;
  }

  function renderStep() {
    const step = STEPS[state.currentStep];
    if (!step) return;

    const counterEl = document.getElementById('cfg-step-counter');
    const modeBadge = document.getElementById('cfg-mode-badge');
    const titleEl = document.getElementById('cfg-step-title');
    const hintEl = document.getElementById('cfg-step-hint');
    const progressWrap = document.getElementById('cfg-progress-wrap');
    const progressBar = document.getElementById('cfg-progress-bar');
    const optionsEl = document.getElementById('cfg-options');
    const prevBtn = document.getElementById('cfg-prev-btn');
    const nextBtn = document.getElementById('cfg-next-btn');

    if (counterEl) counterEl.textContent = `Крок ${state.currentStep + 1} із ${STEPS.length}`;
    if (titleEl) titleEl.textContent = step.title;

    if (modeBadge) {
      if (state.beginnerMode) {
        modeBadge.textContent = 'Простий режим';
        modeBadge.className = 'px-2 py-0.5 rounded-md text-[11px] font-mono border bg-emerald-500/15 text-emerald-300 border-emerald-500/40';
      } else {
        modeBadge.textContent = 'PRO / Технічні деталі';
        modeBadge.className = 'px-2 py-0.5 rounded-md text-[11px] font-mono border bg-[#6C00FF]/20 text-[#C4B5FD] border-[#6C00FF]/50';
      }
    }

    if (hintEl) {
      hintEl.textContent = state.beginnerMode ? step.beginnerHint : step.proHint;
      hintEl.className = state.beginnerMode
        ? 'text-sm rounded-xl px-4 py-3 border bg-emerald-500/10 border-emerald-500/30 text-emerald-100 transition-all'
        : 'text-sm rounded-xl px-4 py-3 border bg-[#6C00FF]/10 border-[#6C00FF]/35 text-slate-200 font-mono text-xs transition-all';
    }

    if (progressWrap) progressWrap.setAttribute('aria-valuenow', String(state.currentStep + 1));
    if (progressBar) progressBar.style.width = `${((state.currentStep + 1) / STEPS.length) * 100}%`;

    if (prevBtn) prevBtn.disabled = state.currentStep === 0;
    if (nextBtn) {
      nextBtn.textContent = state.currentStep === STEPS.length - 1 ? 'Показати підсумок ✓' : 'Далі →';
    }

    const selectedValue = state.answers[step.id];
    if (optionsEl) {
      optionsEl.innerHTML = step.options
        .map((opt) => {
          const isSelected = selectedValue === opt.value;
          const subText = state.beginnerMode ? opt.beginnerSub : opt.proSub;
          return `
            <button
              type="button"
              data-cfg-option="${opt.value}"
              aria-pressed="${isSelected}"
              class="min-h-[64px] text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                isSelected
                  ? 'bg-[#00F0FF]/15 border-[#00F0FF] text-white shadow-[0_0_16px_rgba(0,240,255,0.2)]'
                  : 'bg-[#0B0C10]/70 border-white/10 text-slate-200 hover:border-white/30'
              }"
            >
              <span class="block text-sm font-semibold">${opt.label}</span>
              <span class="block text-xs ${state.beginnerMode ? 'text-slate-300' : 'text-[#A78BFA] font-mono'} mt-0.5">${subText}</span>
            </button>
          `;
        })
        .join('');
    }

    renderResults();
  }

  function renderResults() {
    const resultsEl = document.getElementById('cfg-results');
    const countEl = document.getElementById('cfg-results-count');
    if (!resultsEl) return;

    const banks = getBanks();
    if (!banks.length) {
      resultsEl.innerHTML = '<p class="text-xs text-slate-400">Завантаження бази войсбанків...</p>';
      return;
    }

    const ranked = banks
      .map((bank) => ({ bank, score: computeMatchScore(bank) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    if (countEl) countEl.textContent = `Топ-${ranked.length} із ${banks.length}`;

    resultsEl.innerHTML = ranked
      .map(({ bank, score }) => {
        const scoreColor =
          score >= 85 ? 'text-[#00F0FF] border-[#00F0FF]/40 bg-[#00F0FF]/10'
          : score >= 65 ? 'text-amber-300 border-amber-400/40 bg-amber-500/10'
          : 'text-slate-300 border-white/15 bg-white/5';

        const priceText = bank.priceUsd === 0 ? 'Безкоштовно ($0)' : `~$${bank.priceUsd}`;

        // Контент картки реально змінюється між Beginner і Pro режимами
        const detailsBlock = state.beginnerMode
          ? `
            <p class="text-xs text-slate-300 mt-1">
              ${bank.priceUsd === 0 ? '✅ Легкий старт без оплати' : `💳 Платний голос (${priceText})`} • ${bank.commercialUse?.label || ''}
            </p>
          `
          : `
            <div class="mt-2 flex flex-wrap gap-1.5 text-[11px] font-mono text-slate-300">
              <span class="px-2 py-0.5 rounded bg-white/5 border border-white/10">Формат: ${bank.technical?.format || bank.engine}</span>
              <span class="px-2 py-0.5 rounded bg-white/5 border border-white/10">Діапазон: ${bank.technical?.range || '—'}</span>
              <span class="px-2 py-0.5 rounded bg-white/5 border border-white/10">Фонемайзер: ${bank.technical?.phonemizer || '—'}</span>
              <span class="px-2 py-0.5 rounded bg-white/5 border border-white/10">Аліаси: ${bank.technical?.aliases || '—'}</span>
            </div>
          `;

        return `
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-[#0B0C10]/80 border border-white/10">
            <div class="flex items-start gap-3 min-w-0 flex-1">
              <div class="w-12 h-14 shrink-0 rounded-lg bg-[#12141D] border border-white/10 flex items-center justify-center p-0.5 overflow-hidden">
                <img src="${bank.avatar}" alt="${bank.name}" width="48" height="56" loading="lazy" class="w-full h-full object-contain object-top" />
              </div>
              <div class="min-w-0 flex-1">
                <div class="flex items-center gap-2 flex-wrap">
                  <span class="font-semibold text-white text-sm truncate">${bank.name}</span>
                  <span class="px-2 py-0.5 rounded-md text-xs font-mono font-bold border ${scoreColor}">
                    ${score}% збіг
                  </span>
                </div>
                <p class="text-xs text-slate-400 mt-0.5">${bank.engine} • ${bank.languages.join(', ')}</p>
                ${detailsBlock}
              </div>
            </div>

            <div class="flex gap-2 shrink-0">
              <button
                type="button"
                data-cfg-play="${bank.id}"
                class="min-h-[44px] px-3.5 py-1.5 rounded-lg bg-[#00F0FF]/15 hover:bg-[#00F0FF]/25 border border-[#00F0FF]/40 text-[#00F0FF] text-xs font-semibold cursor-pointer"
              >
                ▶ Слухати
              </button>
              <button
                type="button"
                data-cfg-compare="${bank.id}"
                class="min-h-[44px] px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-slate-200 text-xs cursor-pointer"
              >
                A/B
              </button>
            </div>
          </div>
        `;
      })
      .join('');
  }

  function bindConfiguratorEvents() {
    document.getElementById('cfg-beginner-toggle')?.addEventListener('change', (e) => {
      state.beginnerMode = e.target.checked;
      renderStep();
    });

    document.getElementById('cfg-options')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cfg-option]');
      if (!btn) return;
      const step = STEPS[state.currentStep];
      state.answers[step.id] = btn.getAttribute('data-cfg-option');
      renderStep();
    });

    document.getElementById('cfg-prev-btn')?.addEventListener('click', () => {
      if (state.currentStep > 0) {
        state.currentStep -= 1;
        renderStep();
      }
    });

    document.getElementById('cfg-next-btn')?.addEventListener('click', () => {
      if (state.currentStep < STEPS.length - 1) {
        state.currentStep += 1;
        renderStep();
      } else {
        document.getElementById('cfg-results')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });

    document.getElementById('cfg-reset-btn')?.addEventListener('click', () => {
      state.currentStep = 0;
      state.answers = { genre: 'any', language: 'any', budget: 'any', license: 'any', engine: 'any' };
      renderStep();
    });

    document.getElementById('cfg-results')?.addEventListener('click', (e) => {
      const playBtn = e.target.closest('[data-cfg-play]');
      if (playBtn) {
        window.VocaMatch?.audio?.playTrack(playBtn.getAttribute('data-cfg-play'), 0);
        return;
      }
      const cmpBtn = e.target.closest('[data-cfg-compare]');
      if (cmpBtn) {
        window.VocaMatch?.audio?.addToCompare(cmpBtn.getAttribute('data-cfg-compare'));
      }
    });
  }

  function validateTracksInput(rawValue) {
    const trimmed = String(rawValue ?? '').trim();

    if (trimmed === '') {
      return { valid: false, message: 'Поле не може бути порожнім. Введіть ціле число від 1 до 100.' };
    }
    if (!/^-?\d+(\.\d+)?$/.test(trimmed)) {
      return { valid: false, message: 'Некоректні символи (дозволені лише цифри). Введіть ціле число від 1 до 100.' };
    }

    const num = Number(trimmed);
    if (!Number.isFinite(num) || Number.isNaN(num)) {
      return { valid: false, message: 'Некоректне числове значення.' };
    }
    if (!Number.isInteger(num)) {
      return { valid: false, message: 'Кількість треків має бути цілим числом (без дробової частини).' };
    }
    if (num < 1) {
      return { valid: false, message: 'Мінімальна кількість треків — 1 (нуль та від’ємні числа заборонені).' };
    }
    if (num > 100) {
      return { valid: false, message: 'Максимальна кількість треків для розрахунку — 100.' };
    }

    return { valid: true, value: num };
  }

  function recalculateBudget() {
    const tracksInput = document.getElementById('calc-tracks');
    const errorEl = document.getElementById('calc-tracks-error');
    const pkgSelect = document.getElementById('calc-package');
    const optLicense = document.getElementById('calc-opt-license');
    const optExtra = document.getElementById('calc-opt-extra');
    const totalUsdEl = document.getElementById('calc-total-usd');
    const totalUahEl = document.getElementById('calc-total-uah');
    const breakdownEl = document.getElementById('calc-breakdown');
    const outputBox = document.getElementById('calc-output-box');

    if (!tracksInput || !pkgSelect) return;

    const check = validateTracksInput(tracksInput.value);

    if (!check.valid) {
      tracksInput.classList.remove('border-[#00F0FF]');
      tracksInput.classList.add('border-red-500', 'ring-2', 'ring-red-500/40');
      tracksInput.setAttribute('aria-invalid', 'true');

      if (errorEl) {
        errorEl.textContent = check.message;
        errorEl.classList.remove('hidden');
      }
      if (outputBox) {
        outputBox.classList.remove('border-[#00F0FF]/40');
        outputBox.classList.add('border-red-500/50');
      }
      if (totalUsdEl) totalUsdEl.textContent = '—';
      if (totalUahEl) totalUahEl.textContent = 'Виправте помилку вище';
      if (breakdownEl) breakdownEl.textContent = 'Розрахунок призупинено через некоректну кількість треків.';
      return;
    }

    tracksInput.classList.remove('border-red-500', 'ring-2', 'ring-red-500/40');
    tracksInput.classList.add('border-[#00F0FF]');
    tracksInput.setAttribute('aria-invalid', 'false');

    if (errorEl) {
      errorEl.textContent = '';
      errorEl.classList.add('hidden');
    }
    if (outputBox) {
      outputBox.classList.remove('border-red-500/50');
      outputBox.classList.add('border-[#00F0FF]/40');
    }

    const tracks = check.value;
    const pkg = PACKAGES.find((p) => p.id === pkgSelect.value) || PACKAGES[0];
    const licenseCost = optLicense?.checked ? 40 : 0;
    const extraBankCost = optExtra?.checked ? 89 : 0;
    const releaseOverhead = tracks * pkg.trackFee;

    const totalUsd = Math.max(0, pkg.price + licenseCost + extraBankCost + releaseOverhead);
    const rate = getUsdRate();
    const totalUah = Math.round(totalUsd * rate);

    if (totalUsdEl) totalUsdEl.textContent = `$${totalUsd.toFixed(2)}`;
    if (totalUahEl) totalUahEl.textContent = `${totalUah.toLocaleString('uk-UA')} ₴`;
    if (breakdownEl) {
      breakdownEl.textContent = `Пакет: $${pkg.price} + опції: $${licenseCost + extraBankCost} + релізи (${tracks} × $${pkg.trackFee}) • курс: ${rate.toFixed(2)} ₴/$`;
    }
  }

  function bindCalculatorEvents() {
    ['input', 'blur'].forEach((evt) => {
      document.getElementById('calc-tracks')?.addEventListener(evt, recalculateBudget);
    });
    document.getElementById('calc-package')?.addEventListener('change', recalculateBudget);
    document.getElementById('calc-opt-license')?.addEventListener('change', recalculateBudget);
    document.getElementById('calc-opt-extra')?.addEventListener('change', recalculateBudget);
    recalculateBudget();
  }

  function init() {
    if (ensureWorkspace()) {
      renderStep();
    }
  }

  document.addEventListener('vocamatch:data-ready', renderResults);
  document.addEventListener('vocamatch:rates-updated', recalculateBudget);
  document.addEventListener('DOMContentLoaded', init);
})();