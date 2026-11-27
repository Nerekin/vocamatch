/* ==========================================================================
   VocaMatch Compact Selector (Swiper.js) + Single Spotlight Card (catalog.js)
   ========================================================================== */

(() => {
  let swiperInstance = null;
  let lightboxInstance = null;
  let activeFilter = 'all';
  let activeLangFilter = 'all';
  let selectedBankId = null;

  const ENGINE_STYLES = {
    magenta: 'bg-[#FF007A]/15 text-[#FF007A] border-[#FF007A]/40',
    cyan: 'bg-[#00F0FF]/15 text-[#00F0FF] border-[#00F0FF]/40',
    violet: 'bg-[#6C00FF]/20 text-[#A78BFA] border-[#6C00FF]/50'
  };

  const LICENSE_STYLES = {
    green: { cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40', icon: '●' },
    yellow: { cls: 'bg-amber-500/15 text-amber-300 border-amber-500/40', icon: '▲' },
    red: { cls: 'bg-rose-500/15 text-rose-300 border-rose-500/40', icon: '■' }
  };

  const SHORT_BIOS = {
    'hatsune-miku-v4x': 'Класичний впізнаваний тембр для J-Pop, електроніки та емоційного року з 5 вокальними банками.',
    'kagamine-rin-len-v4x': 'Енергійний дует із яскравим драйвовим звучанням — ідеальний для року, поп-року та балад.',
    'megpoid-gumi-v6': 'Природний теплий голос на базі VOCALOID6 AI з чудовою вимовою японською та англійською.',
    'kasane-teto-sv': 'Сучасний AI-тембр із потужною подачею та підтримкою Cross-lingual (японська + англійська).',
    'eleanor-forte-lite': 'Безкоштовна англомовна Lite-версія для інді, балад і навчання в Synthesizer V Basic.',
    'kasane-teto-utau': 'Культовий безкоштовний UTAU-голос із характерним синтетичним тембром для року та електроніки.',
    'adachi-rei': 'Унікальний 100% штучно синтезований голос (без живого актора) для електроніки та глітч-експериментів.'
  };

  function getCatalogElements() {
    const wrapper =
      document.getElementById('catalog-swiper-wrapper') ||
      document.querySelector('#catalog .swiper-wrapper') ||
      document.querySelector('.catalog-swiper .swiper-wrapper') ||
      document.querySelector('.swiper-wrapper');

    const swiperEl = wrapper ? wrapper.closest('.swiper') || wrapper.parentElement : null;
    const emptyState = document.getElementById('catalog-empty-state');

    return { wrapper, swiperEl, emptyState };
  }

  function ensureSpotlightContainer(swiperEl) {
    let el = document.getElementById('catalog-spotlight');
    if (el) return el;
    if (!swiperEl) return null;

    el = document.createElement('div');
    el.id = 'catalog-spotlight';
    el.className = 'mt-6';
    swiperEl.insertAdjacentElement('afterend', el);
    return el;
  }
  
function ensureLangFilterBar(swiperEl) {
    let bar = document.getElementById('catalog-lang-filters');
    if (bar) return bar;
    if (!swiperEl) return null;

    const options = [
      { id: 'all', label: 'Усі мови' },
      { id: 'ja', label: 'Японська' },
      { id: 'en', label: 'Англійська' },
      { id: 'ja-en', label: 'Японська / Англійська' }
    ];

    bar = document.createElement('div');
    bar.id = 'catalog-lang-filters';
    bar.className = 'w-full flex flex-wrap items-center gap-2 mt-3 mb-6';
    bar.innerHTML = `
      <span class="text-xs font-mono uppercase tracking-wider text-slate-400 mr-1">Мова вокалу:</span>
      ${options
        .map(
          (opt) => `
          <button
            type="button"
            data-lang-filter="${opt.id}"
            aria-pressed="${opt.id === activeLangFilter}"
            class="min-h-[40px] px-3.5 py-1.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
              opt.id === activeLangFilter
                ? 'bg-[#00F0FF]/20 text-[#00F0FF] border-[#00F0FF]'
                : 'bg-white/5 text-slate-300 border-white/10 hover:border-white/30'
            }"
          >
            ${opt.label}
          </button>
        `
        )
        .join('')}
    `;

    // Вставляємо одразу після рядка основних вкладок фільтрів каталогу
    const catalogSection = document.getElementById('catalog');
    const firstFilterBtn = catalogSection?.querySelector(FILTER_BTN_SELECTOR);
    const tabsRow = firstFilterBtn?.parentElement;

    if (tabsRow && tabsRow !== catalogSection) {
      tabsRow.insertAdjacentElement('afterend', bar);
    } else {
      swiperEl.insertAdjacentElement('beforebegin', bar);
    }

    return bar;
  }

  function updateLangTabsUI() {
    document.querySelectorAll('[data-lang-filter]').forEach((btn) => {
      const isMatch = btn.getAttribute('data-lang-filter') === activeLangFilter;
      btn.setAttribute('aria-pressed', String(isMatch));
      btn.className = `min-h-[40px] px-3.5 py-1.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
        isMatch
          ? 'bg-[#00F0FF]/20 text-[#00F0FF] border-[#00F0FF]'
          : 'bg-white/5 text-slate-300 border-white/10 hover:border-white/30'
      }`;
    });
  }

  function getFilteredBanks(filter) {
    const all = window.VocaMatch?.voicebanks || [];
    const favs = window.VocaMatch?.getFavorites() || [];
    const key = String(filter || 'all').trim().toLowerCase();

    let list = all;
    if (key === 'free' || key === 'trial') {
      list = all.filter((b) => b.pricingType === 'Free' || b.priceUsd === 0);
    } else if (key === 'vocaloid') {
      list = all.filter((b) => b.engine === 'Vocaloid');
    } else if (key === 'synthesizer v' || key === 'synthv' || key === 'synthesizer-v') {
      list = all.filter((b) => b.engine === 'Synthesizer V');
    } else if (key.includes('utau')) {
      list = all.filter((b) => b.engine.toLowerCase().includes('utau'));
    } else if (key === 'ukrainian' || key === 'ua' || key === 'uk' || key.includes('україн')) {
      list = all.filter((b) => Boolean(b.isUkrainian));
    } else if (key === 'favorites' || key === 'fav') {
      list = all.filter((b) => favs.includes(b.id));
    }

    if (activeLangFilter !== 'all') {
      list = list.filter((b) => {
        const langs = (b.languages || []).map((l) => l.toLowerCase());
        const hasJa = langs.some((l) => l.includes('япон') || l.includes('ja'));
        const hasEn = langs.some((l) => l.includes('англ') || l.includes('en'));

        if (activeLangFilter === 'ja') return hasJa;
        if (activeLangFilter === 'en') return hasEn;
        if (activeLangFilter === 'ja-en') return hasJa && hasEn;
        return true;
      });
    }

    return list;
  }
  
  function buildSelectorSlide(bank) {
    const isSelected = bank.id === selectedBankId;
    const priceLabel = bank.priceUsd === 0 ? 'Free' : `~$${bank.priceUsd}`;
    const dotColor =
      bank.engineColor === 'magenta'
        ? 'bg-[#FF007A]'
        : bank.engineColor === 'violet'
        ? 'bg-[#6C00FF]'
        : 'bg-[#00F0FF]';

    return `
      <div class="swiper-slide h-auto">
        <button
          type="button"
          data-select-bank="${bank.id}"
          aria-pressed="${isSelected}"
          class="w-full text-left flex items-center gap-3 p-2.5 rounded-xl border transition-all duration-200 min-h-[68px] cursor-pointer ${
            isSelected
              ? 'bg-[#181B28] border-[#00F0FF] shadow-[0_0_16px_rgba(0,240,255,0.28)]'
              : 'bg-[#12141D]/80 border-white/10 hover:border-white/35'
          }"
        >
          <div class="w-12 h-14 shrink-0 rounded-lg bg-[#0B0C10] border border-white/10 overflow-hidden flex items-center justify-center p-0.5 pointer-events-none">
            <img
              src="${bank.avatar}"
              alt="${bank.name}"
              width="48"
              height="56"
              loading="lazy"
              class="w-full h-full object-contain object-top"
            />
          </div>
          <div class="min-w-0 flex-1 pointer-events-none">
            <div class="flex items-center gap-1.5">
              <span class="w-2 h-2 rounded-full shrink-0 ${dotColor}" aria-hidden="true"></span>
              <span class="text-sm font-semibold text-white truncate">${bank.name}</span>
            </div>
            <div class="flex items-center justify-between gap-2 mt-1 text-[11px] font-mono text-slate-400">
              <span class="truncate">${bank.engine}</span>
              <span class="text-slate-200 font-semibold shrink-0">${priceLabel}</span>
            </div>
          </div>
        </button>
      </div>
    `;
  }

  function renderSpotlight(bank, swiperEl) {
    const container = ensureSpotlightContainer(swiperEl);
    if (!container) return;

    if (!bank) {
      container.innerHTML = '';
      return;
    }

    const favs = window.VocaMatch?.getFavorites() || [];
    const isFav = favs.includes(bank.id);
    const engineClass = ENGINE_STYLES[bank.engineColor] || ENGINE_STYLES.cyan;
    const lic = LICENSE_STYLES[bank.commercialUse?.status] || LICENSE_STYLES.yellow;
    const priceLabel = bank.priceUsd === 0 ? 'Free ($0)' : `~$${bank.priceUsd}`;
    const shortBio = SHORT_BIOS[bank.id] || bank.commercialUse?.note || '';

    const demoOptions = (bank.demos || [])
      .map((d, idx) => `<option value="${idx}">${d.title} (${d.genre})</option>`)
      .join('');

    const lightboxDesc = `${bank.engine} • ${bank.languages.join(', ')} • Діапазон: ${bank.technical?.range || '—'} • ${bank.commercialUse?.note || ''}`;

    container.innerHTML = `
      <article
        data-voicebank-card="${bank.id}"
        class="grid grid-cols-1 md:grid-cols-12 gap-6 rounded-2xl bg-[#12141D]/95 border border-white/10 p-5 md:p-6 transition-all duration-300"
      >
        <div class="md:col-span-4 relative rounded-xl bg-gradient-to-b from-[#171A29] to-[#0B0C10] border border-white/10 h-64 sm:h-72 md:h-80 flex items-center justify-center p-3 overflow-hidden">
          <a
            href="${bank.avatar}"
            class="glightbox w-full h-full flex items-center justify-center"
            data-gallery="vocamatch-art"
            data-title="${bank.name} (${bank.codeName || bank.engine})"
            data-description="${lightboxDesc.replace(/"/g, '&quot;')}"
            aria-label="Збільшити арт ${bank.name}"
          >
            <img
              src="${bank.avatar}"
              alt="${bank.name} — ${bank.engine}"
              width="320"
              height="320"
              class="max-w-full max-h-full w-auto h-auto object-contain transition-transform duration-300 hover:scale-105"
            />
          </a>

          <span class="absolute top-3 left-3 px-2.5 py-1 text-xs font-mono font-semibold rounded-full border backdrop-blur-md ${engineClass}">
            ${bank.engine}
          </span>
          <span class="absolute top-3 right-3 px-2.5 py-1 text-xs font-mono font-bold rounded-full bg-[#0B0C10]/85 text-white border border-white/15">
            ${priceLabel}
          </span>
          <span
            data-playing-indicator
            class="hidden absolute bottom-3 left-3 px-2.5 py-1 text-xs font-mono rounded-full bg-[#00F0FF]/20 text-[#00F0FF] border border-[#00F0FF]/50 backdrop-blur-md"
          >
            ▶ Грає прев'ю
          </span>
        </div>

        <div class="md:col-span-8 flex flex-col justify-between gap-4">
          <div>
            <div class="flex items-start justify-between gap-3">
              <div>
                <h3 class="text-2xl font-bold text-white leading-tight">${bank.name}</h3>
                <p class="text-sm text-slate-400 mt-0.5">${bank.developer} • ${bank.technical?.format || bank.engine}</p>
              </div>
              <button
                type="button"
                data-fav-btn="${bank.id}"
                aria-label="${isFav ? 'Видалити з обраного' : 'Додати в обране'}"
                aria-pressed="${isFav}"
                class="min-w-[48px] min-h-[48px] shrink-0 flex items-center justify-center rounded-xl border text-lg transition-colors cursor-pointer ${
                  isFav
                    ? 'border-[#FF007A] bg-[#FF007A]/20 text-[#FF007A]'
                    : 'border-white/15 text-slate-300 hover:border-white/40'
                }"
              >
                ${isFav ? '★' : '☆'}
              </button>
            </div>

            <p class="text-sm text-slate-200 mt-3 leading-relaxed">
              ${shortBio}
            </p>

            <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mt-4 text-xs">
              <div class="rounded-lg bg-[#0B0C10]/70 border border-white/10 px-3 py-2">
                <span class="text-slate-400 block">Мови</span>
                <span class="text-white font-medium">${bank.languages.join(', ')}</span>
              </div>
              <div class="rounded-lg bg-[#0B0C10]/70 border border-white/10 px-3 py-2">
                <span class="text-slate-400 block">Діапазон</span>
                <span class="text-white font-mono font-medium">${bank.technical?.range || '—'}</span>
              </div>
              <div class="col-span-2 sm:col-span-1 rounded-lg bg-[#0B0C10]/70 border border-white/10 px-3 py-2">
                <span class="text-slate-400 block">Жанри</span>
                <span class="text-white font-medium">${bank.genres.join(', ')}</span>
              </div>
            </div>

            <div class="mt-3 flex flex-wrap items-center gap-2">
              <span class="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-lg border ${lic.cls}">
                <span aria-hidden="true">${lic.icon}</span>
                <span>${bank.commercialUse?.label || 'Перевірте ліцензію'}</span>
              </span>
              <span class="text-xs text-slate-400">${bank.commercialUse?.note || ''}</span>
            </div>
          </div>

          <div class="pt-3 border-t border-white/10 flex flex-col sm:flex-row items-stretch sm:items-end gap-3">
            <label class="flex-1 text-xs text-slate-400">
              Демо-трек (${(bank.demos || []).length}):
              <select
                data-demo-select="${bank.id}"
                class="mt-1 w-full min-h-[48px] rounded-xl bg-[#0B0C10] border border-white/15 px-3 py-2 text-sm text-white focus:border-[#00F0FF] focus:outline-none"
              >
                ${demoOptions}
              </select>
            </label>

            <div class="flex gap-2 shrink-0">
              <button
                type="button"
                data-play-btn="${bank.id}"
                aria-pressed="false"
                class="min-h-[48px] px-5 py-2 rounded-xl bg-[#00F0FF]/15 hover:bg-[#00F0FF]/25 border border-[#00F0FF]/50 text-[#00F0FF] text-sm font-semibold transition-colors cursor-pointer"
              >
                <span data-play-label>Слухати</span>
              </button>
              <button
                type="button"
                data-compare-btn="${bank.id}"
                class="min-h-[48px] px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-slate-200 text-sm font-medium transition-colors cursor-pointer"
              >
                Порівняти A/B
              </button>
            </div>
          </div>
        </div>
      </article>
    `;

    initLightbox();
  }

  function initSwiper(swiperEl) {
    if (typeof window.Swiper === 'undefined' || !swiperEl) return;
    if (swiperInstance) {
      swiperInstance.update();
      return;
    }

    const nextEl =
      document.querySelector('.catalog-swiper-next') ||
      swiperEl.parentElement?.querySelector('.swiper-button-next');
    const prevEl =
      document.querySelector('.catalog-swiper-prev') ||
      swiperEl.parentElement?.querySelector('.swiper-button-prev');
    const paginationEl =
      document.querySelector('.catalog-swiper-pagination') ||
      swiperEl.parentElement?.querySelector('.swiper-pagination');

    swiperInstance = new window.Swiper(swiperEl, {
      slidesPerView: 1.3,
      spaceBetween: 12,
      grabCursor: true,
      watchOverflow: true,
      preventClicks: false,
      preventClicksPropagation: false,
      navigation: nextEl && prevEl ? { nextEl, prevEl } : undefined,
      pagination: paginationEl ? { el: paginationEl, clickable: true } : undefined,
      breakpoints: {
        480: { slidesPerView: 2, spaceBetween: 12 },
        768: { slidesPerView: 3, spaceBetween: 14 },
        1024: { slidesPerView: 4, spaceBetween: 14 }
      }
    });
  }

  function initLightbox() {
    if (typeof window.GLightbox === 'undefined') return;
    if (lightboxInstance) {
      lightboxInstance.destroy();
    }
    lightboxInstance = window.GLightbox({
      selector: '.glightbox',
      touchNavigation: true,
      loop: true,
      zoomable: true
    });
  }

  const FILTER_BTN_SELECTOR = '[data-catalog-filter], [data-filter], [data-category]';

  function getBtnFilterValue(btn) {
    return (
      btn.getAttribute('data-catalog-filter') ||
      btn.getAttribute('data-filter') ||
      btn.getAttribute('data-category') ||
      'all'
    );
  }

  function updateFilterTabsUI() {
    document.querySelectorAll(FILTER_BTN_SELECTOR).forEach((btn) => {
      const isMatch = getBtnFilterValue(btn) === activeFilter;
      btn.setAttribute('aria-pressed', String(isMatch));
      btn.classList.toggle('bg-[#FF007A]', isMatch);
      btn.classList.toggle('text-white', isMatch);
      btn.classList.toggle('border-[#FF007A]', isMatch);
      btn.classList.toggle('bg-white/5', !isMatch);
      btn.classList.toggle('text-slate-300', !isMatch);
    });
  }

  function renderCatalog(filter = activeFilter) {
    activeFilter = filter;
    updateFilterTabsUI();

    const { wrapper, swiperEl, emptyState } = getCatalogElements();
    if (!wrapper) return;

    const spotlight = ensureSpotlightContainer(swiperEl);
    ensureLangFilterBar(swiperEl);
    updateLangTabsUI();
    const banks = getFilteredBanks(activeFilter);

    
    if (banks.length === 0) {
      wrapper.innerHTML = '';
      if (swiperEl) swiperEl.classList.add('hidden');
      if (emptyState) emptyState.classList.add('hidden');

      if (spotlight) {
        const isFavFilter = activeFilter === 'favorites';
        const title = isFavFilter
          ? 'Список обраного поки порожній'
          : 'Україномовні войсбанки в процесі додавання';
        const desc = isFavFilter
          ? 'Натисніть ☆ на картці будь-якого вокаліста, щоб зберегти його тут.'
          : 'Зараз ми добираємо локальні UTAU / OpenUTAU банки. Запропонуйте улюблений банк через форму зворотного зв’язку!';

        spotlight.innerHTML = `
          <div class="rounded-2xl bg-[#12141D]/90 border border-white/10 p-8 text-center max-w-2xl mx-auto">
            <h3 class="text-xl font-bold text-white mb-2">${title}</h3>
            <p class="text-sm text-slate-300 mb-6">${desc}</p>
            <div class="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                data-catalog-filter="all"
                class="min-h-[48px] px-5 py-2.5 rounded-xl bg-[#FF007A] hover:bg-[#ff1a8c] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Показати всі войсбанки
              </button>
              ${
                !isFavFilter
                  ? `<a href="#contact" class="min-h-[48px] inline-flex items-center px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-slate-200 text-sm font-medium transition-colors">Запропонувати банк</a>`
                  : ''
              }
            </div>
          </div>
        `;
      }
      return;
    }

    if (emptyState) emptyState.classList.add('hidden');
    if (swiperEl) swiperEl.classList.remove('hidden');

    if (!banks.some((b) => b.id === selectedBankId)) {
      selectedBankId = banks[0].id;
    }

    wrapper.innerHTML = banks.map(buildSelectorSlide).join('');
    const activeBank = banks.find((b) => b.id === selectedBankId) || banks[0];
    renderSpotlight(activeBank, swiperEl);
    initSwiper(swiperEl);
  }

 function bindGlobalEvents() {
    document.addEventListener('click', (e) => {
      const filterBtn = e.target.closest(FILTER_BTN_SELECTOR);
      if (filterBtn) {
        renderCatalog(getBtnFilterValue(filterBtn));
        return;
      }

      const langBtn = e.target.closest('[data-lang-filter]');
      if (langBtn) {
        activeLangFilter = langBtn.getAttribute('data-lang-filter') || 'all';
        renderCatalog(activeFilter);
        return;
      }

      const selectBtn = e.target.closest('[data-select-bank]');
      if (selectBtn) {
        const bankId = selectBtn.getAttribute('data-select-bank');
        if (bankId) {
          if (bankId !== selectedBankId) {
            window.VocaMatch?.audio?.stopGlobal();
            selectedBankId = bankId;
          }
          renderCatalog(activeFilter);
        }
        return;
      }

      const playBtn = e.target.closest('[data-play-btn]');
      if (playBtn) {
        const bankId = playBtn.getAttribute('data-play-btn');
        const select = document.querySelector(`[data-demo-select="${bankId}"]`);
        const demoIdx = select ? Number(select.value) : 0;
        window.VocaMatch?.audio?.playTrack(bankId, demoIdx);
        return;
      }

      const favBtn = e.target.closest('[data-fav-btn]');
      if (favBtn) {
        const bankId = favBtn.getAttribute('data-fav-btn');
        window.VocaMatch?.toggleFavorite(bankId);
        renderCatalog(activeFilter);
        return;
      }

      const compareBtn = e.target.closest('[data-compare-btn]');
      if (compareBtn) {
        const bankId = compareBtn.getAttribute('data-compare-btn');
        window.VocaMatch?.audio?.addToCompare(bankId);
      }
    });

    document.addEventListener('change', (e) => {
      const select = e.target.closest('[data-demo-select]');
      if (!select) return;
      const bankId = select.getAttribute('data-demo-select');
      const card = select.closest('[data-voicebank-card]');
      const isPlaying = card?.querySelector('[data-play-btn]')?.getAttribute('aria-pressed') === 'true';
      if (isPlaying) {
        window.VocaMatch?.audio?.playTrack(bankId, Number(select.value));
      }
    });
  }

  document.addEventListener('vocamatch:data-ready', () => renderCatalog(activeFilter));
  document.addEventListener('vocamatch:filter', (e) => {
    renderCatalog(e.detail?.filter || 'all');
  });

  document.addEventListener('DOMContentLoaded', () => {
    bindGlobalEvents();
    if ((window.VocaMatch?.voicebanks || []).length > 0) {
      renderCatalog(activeFilter);
    }
  });
})();