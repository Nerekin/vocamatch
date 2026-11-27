/* ==========================================================================
   VocaMatch Catalog, Filters, Swiper.js & GLightbox (catalog.js)
   ========================================================================== */

(() => {
  let swiperInstance = null;
  let lightboxInstance = null;
  let activeFilter = 'all';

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

  function getFilteredBanks(filter) {
    const all = window.VocaMatch?.voicebanks || [];
    const favs = window.VocaMatch?.getFavorites() || [];

    switch (filter) {
      case 'Free':
        return all.filter((b) => b.pricingType === 'Free' || b.priceUsd === 0);
      case 'Vocaloid':
        return all.filter((b) => b.engine === 'Vocaloid');
      case 'Synthesizer V':
        return all.filter((b) => b.engine === 'Synthesizer V');
      case 'UTAU / OpenUTAU':
        return all.filter((b) => b.engine === 'UTAU / OpenUTAU');
      case 'Ukrainian':
        return all.filter((b) => b.isUkrainian);
      case 'favorites':
        return all.filter((b) => favs.includes(b.id));
      default:
        return all;
    }
  }

  function buildCardMarkup(bank) {
    const favs = window.VocaMatch?.getFavorites() || [];
    const isFav = favs.includes(bank.id);
    const engineClass = ENGINE_STYLES[bank.engineColor] || ENGINE_STYLES.cyan;
    const lic = LICENSE_STYLES[bank.commercialUse?.status] || LICENSE_STYLES.yellow;
    const priceLabel = bank.priceUsd === 0 ? 'Free' : `~$${bank.priceUsd}`;

    const demoOptions = (bank.demos || [])
      .map(
        (d, idx) =>
          `<option value="${idx}">${d.title} (${d.genre})</option>`
      )
      .join('');

    const lightboxDesc = `${bank.engine} • ${bank.languages.join(', ')} • Діапазон: ${bank.technical?.range || '—'} • ${bank.commercialUse?.note || ''}`;

    return `
      <div class="swiper-slide h-auto">
        <article
          data-voicebank-card="${bank.id}"
          class="h-full flex flex-col rounded-2xl bg-[#12141D]/90 border border-white/10 p-5 transition-all duration-300 hover:border-[#00F0FF]/50"
        >
          <div class="relative mb-4 overflow-hidden rounded-xl aspect-square bg-[#0B0C10]">
            <a
              href="${bank.avatar}"
              class="glightbox block w-full h-full"
              data-gallery="vocamatch-art"
              data-title="${bank.name} (${bank.codeName || bank.engine})"
              data-description="${lightboxDesc.replace(/"/g, '&quot;')}"
              aria-label="Відкрити арт ${bank.name} у повному розмірі"
            >
              <img
                src="${bank.avatar}"
                alt="${bank.name} — ${bank.engine}"
                width="400"
                height="400"
                loading="lazy"
                class="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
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

          <div class="flex items-start justify-between gap-2 mb-2">
            <div>
              <h3 class="text-lg font-bold text-white leading-snug">${bank.name}</h3>
              <p class="text-xs text-slate-400">${bank.developer} • ${bank.languages.join(', ')}</p>
            </div>
            <button
              type="button"
              data-fav-btn="${bank.id}"
              aria-label="${isFav ? 'Видалити з обраного' : 'Додати в обране'}"
              aria-pressed="${isFav}"
              class="min-w-[48px] min-h-[48px] flex items-center justify-center rounded-xl border transition-colors ${
                isFav
                  ? 'border-[#FF007A] bg-[#FF007A]/20 text-[#FF007A]'
                  : 'border-white/15 text-slate-300 hover:border-white/40'
              }"
            >
              ${isFav ? '★' : '☆'}
            </button>
          </div>

          <div class="mb-3">
            <span
              class="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-lg border ${lic.cls}"
              title="${(bank.commercialUse?.note || '').replace(/"/g, '&quot;')}"
            >
              <span aria-hidden="true">${lic.icon}</span>
              <span>${bank.commercialUse?.label || 'Перевірте ліцензію'}</span>
            </span>
          </div>

          <p class="text-xs text-slate-300 mb-3 line-clamp-2">
            ${bank.commercialUse?.note || ''}
          </p>

          <div class="mt-auto space-y-2.5 pt-2 border-t border-white/10">
            <label class="block text-xs text-slate-400">
              Демо-трек:
              <select
                data-demo-select="${bank.id}"
                class="mt-1 w-full min-h-[44px] rounded-lg bg-[#0B0C10] border border-white/15 px-3 py-2 text-xs text-white focus:border-[#00F0FF] focus:outline-none"
              >
                ${demoOptions}
              </select>
            </label>

            <div class="grid grid-cols-2 gap-2">
              <button
                type="button"
                data-play-btn="${bank.id}"
                aria-pressed="false"
                class="min-h-[48px] px-3 py-2 rounded-xl bg-[#00F0FF]/15 hover:bg-[#00F0FF]/25 border border-[#00F0FF]/50 text-[#00F0FF] text-sm font-semibold transition-colors"
              >
                <span data-play-label>Слухати</span>
              </button>
              <button
                type="button"
                data-compare-btn="${bank.id}"
                class="min-h-[48px] px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-slate-200 text-sm font-medium transition-colors"
              >
                Порівняти A/B
              </button>
            </div>
          </div>
        </article>
      </div>
    `;
  }

  function initSwiper() {
    if (typeof window.Swiper === 'undefined') return;
    if (swiperInstance) {
      swiperInstance.update();
      swiperInstance.slideTo(0, 0);
      return;
    }

    swiperInstance = new window.Swiper('.catalog-swiper', {
      slidesPerView: 1,
      spaceBetween: 20,
      grabCursor: true,
      watchOverflow: true,
      navigation: {
        nextEl: '.catalog-swiper-next',
        prevEl: '.catalog-swiper-prev'
      },
      pagination: {
        el: '.catalog-swiper-pagination',
        clickable: true
      },
      breakpoints: {
        640: { slidesPerView: 2, spaceBetween: 20 },
        1024: { slidesPerView: 3, spaceBetween: 24 }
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

  function updateFilterTabsUI() {
    document.querySelectorAll('[data-catalog-filter]').forEach((btn) => {
      const isMatch = btn.getAttribute('data-catalog-filter') === activeFilter;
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

    const wrapper =
      document.getElementById('catalog-swiper-wrapper') ||
      document.querySelector('.catalog-swiper .swiper-wrapper');
    const emptyState = document.getElementById('catalog-empty-state');
    const swiperContainer = document.querySelector('.catalog-swiper');

    if (!wrapper) return;

    const banks = getFilteredBanks(activeFilter);

    if (banks.length === 0) {
      wrapper.innerHTML = '';
      if (swiperContainer) swiperContainer.classList.add('hidden');
      if (emptyState) {
        const msg = emptyState.querySelector('[data-empty-message]');
        if (msg) {
          msg.textContent =
            activeFilter === 'favorites'
              ? 'Список обраного поки порожній. Натисніть ☆ на будь-якій картці войсбанку, щоб зберегти її.'
              : 'Україномовні войсбанки зараз проходять модерацію. Запропонуйте улюблений банк через форму нижче!';
        }
        emptyState.classList.remove('hidden');
      }
      return;
    }

    if (emptyState) emptyState.classList.add('hidden');
    if (swiperContainer) swiperContainer.classList.remove('hidden');

    wrapper.innerHTML = banks.map(buildCardMarkup).join('');
    initSwiper();
    initLightbox();
  }

  function bindCatalogEvents() {
    // Кліки по вкладках фільтрації
    document.querySelectorAll('[data-catalog-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.getAttribute('data-catalog-filter') || 'all';
        renderCatalog(filter);
      });
    });

    // Делегування кліків усередині карток каталогу
    const catalogSection = document.getElementById('catalog');
    catalogSection?.addEventListener('click', (e) => {
      const playBtn = e.target.closest('[data-play-btn]');
      if (playBtn) {
        const bankId = playBtn.getAttribute('data-play-btn');
        const select = catalogSection.querySelector(`[data-demo-select="${bankId}"]`);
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

    // Перемикання треку на льоту, якщо цей войсбанк зараз грає
    catalogSection?.addEventListener('change', (e) => {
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
    bindCatalogEvents();
    if ((window.VocaMatch?.voicebanks || []).length > 0) {
      renderCatalog(activeFilter);
    }
  });
})();