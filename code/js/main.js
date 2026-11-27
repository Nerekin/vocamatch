/* ==========================================================================
   VocaMatch Core Coordinator (main.js)
   ========================================================================== */

window.VocaMatch = {
  voicebanks: [],
  nbuRates: { usd: 41.5, jpy100: 27.4 },
  favoritesKey: 'vocamatch_favorites_v1',

  getFavorites() {
    try {
      const raw = localStorage.getItem(this.favoritesKey);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  toggleFavorite(id) {
    const favs = this.getFavorites();
    const index = favs.indexOf(id);
    if (index === -1) {
      favs.push(id);
    } else {
      favs.splice(index, 1);
    }
    try {
      localStorage.setItem(this.favoritesKey, JSON.stringify(favs));
    } catch {
      // Ignore storage quota errors
    }
    this.updateFavoritesBadge();
    document.dispatchEvent(new CustomEvent('vocamatch:favorites-changed', { detail: { favs } }));
    return favs.includes(id);
  },

  updateFavoritesBadge() {
    const badge = document.getElementById('favorites-count-badge');
    if (badge) {
      badge.textContent = String(this.getFavorites().length);
    }
  },

  applyCatalogFilter(filterValue, scrollToCatalog = true) {
    document.dispatchEvent(new CustomEvent('vocamatch:filter', { detail: { filter: filterValue } }));
    if (scrollToCatalog) {
      const catalog = document.getElementById('catalog');
      if (catalog) catalog.scrollIntoView({ behavior: 'smooth' });
    }
  },

  async loadVoicebanks() {
    if (this.voicebanks.length > 0) return this.voicebanks;
    try {
      const response = await fetch('./data/voicebanks.json');
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      this.voicebanks = await response.json();
      document.dispatchEvent(new CustomEvent('vocamatch:data-ready', { detail: { voicebanks: this.voicebanks } }));
      return this.voicebanks;
    } catch (error) {
      console.error('Помилка завантаження voicebanks.json:', error);
      return [];
    }
  }
};

document.addEventListener('DOMContentLoaded', () => {
  window.VocaMatch.updateFavoritesBadge();
  window.VocaMatch.loadVoicebanks();

  // Mobile Menu Toggle
  const menuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');

  if (menuBtn && mobileMenu) {
    const closeMenu = () => {
      mobileMenu.classList.add('hidden');
      menuBtn.setAttribute('aria-expanded', 'false');
    };

    menuBtn.addEventListener('click', () => {
      const isHidden = mobileMenu.classList.toggle('hidden');
      menuBtn.setAttribute('aria-expanded', String(!isHidden));
    });

    mobileMenu.querySelectorAll('.mobile-nav-link').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu();
    });
  }

  // Header "Only Free" Quick Toggle
  const headerFreeBtn = document.getElementById('header-free-toggle');
  if (headerFreeBtn) {
    headerFreeBtn.addEventListener('click', () => {
      const isPressed = headerFreeBtn.getAttribute('aria-pressed') === 'true';
      const nextState = !isPressed;
      headerFreeBtn.setAttribute('aria-pressed', String(nextState));
      headerFreeBtn.classList.toggle('border-[#00F0FF]', nextState);
      headerFreeBtn.classList.toggle('text-[#00F0FF]', nextState);
      headerFreeBtn.classList.toggle('bg-[#00F0FF]/10', nextState);
      window.VocaMatch.applyCatalogFilter(nextState ? 'Free' : 'all', true);
    });
  }

  // Header Favorites Button
  const headerFavBtn = document.getElementById('header-favorites-btn');
  if (headerFavBtn) {
    headerFavBtn.addEventListener('click', () => {
      window.VocaMatch.applyCatalogFilter('favorites', true);
    });
  }

  // Jump-to-filter Buttons (Hero, Empty State, Engine Cards)
  document.querySelectorAll('[data-jump-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-jump-filter') || 'all';
      window.VocaMatch.applyCatalogFilter(filter, true);
    });
  });

  document.querySelectorAll('[data-engine-jump]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const engine = btn.getAttribute('data-engine-jump') || 'all';
      window.VocaMatch.applyCatalogFilter(engine, true);
    });
  });
});