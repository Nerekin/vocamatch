/* ==========================================================================
   VocaMatch UI Language Switcher (UA / EN) — i18n.js
   ========================================================================== */

(() => {
  const STORAGE_KEY = 'vocamatch_ui_lang';
  const originalTexts = new WeakMap();
  const originalAttrs = new WeakMap();
  let currentLang = localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'uk';
  let observer = null;

  // Словник точних фраз та фрагментів інтерфейсу (UA -> EN)
  const DICT = {
    // Навігація та Header
    'Конфігуратор': 'Configurator',
    'Каталог': 'Catalog',
    'Двигуни': 'Engines',
    'Порівняння': 'Compare',
    'Медіа-хаб': 'Media Hub',
    'Контакти': 'Contact',
    'Тільки Free': 'Free Only',
    'Обране': 'Favorites',

    // Hero
    'Точний підбір войсбанків під ваш двигун, бюджет і ліцензію':
      'Accurate voicebank matching for your engine, budget, and license',
    'Єдиний агрегатор для Vocaloid, Synthesizer V та UTAU. Порівнюйте характеристики, перевіряйте Commercial Use та тестуйте тембри до купівлі чи завантаження.':
      'One aggregator for Vocaloid, Synthesizer V, and UTAU. Compare specs, verify Commercial Use, and audition timbres before buying or downloading.',
    'Запустити конфігуратор': 'Launch Configurator',
    'Дивитись Free-банки': 'Browse Free Banks',

    // Секції
    'Чому ми створили VocaMatch': 'Why We Built VocaMatch',
    'База вокалістів': 'Voicebank Database',
    'Каталог войсбанків та аудіо-демо': 'Voicebank Catalog & Audio Demos',
    'Натисніть на аватар для перегляду в арт-галереї або оберіть демо-трек для миттєвого прослуховування.':
      'Click an avatar to open the art gallery or pick a demo track for instant playback.',
    'Живе тестування': 'Live Testing',
    'Синхронне A/B-порівняння тембрів': 'Synchronous A/B Timbre Comparison',

    // Каталог та фільтри
    'Усі (7)': 'All (7)',
    'Усі': 'All',
    'Безкоштовні (Free)': 'Free',
    'Безкоштовні': 'Free',
    'Україномовні 🇺🇦': 'Ukrainian 🇺🇦',
    'Україномовні': 'Ukrainian',
    'Мова вокалу:': 'Vocal language:',
    'Усі мови': 'All languages',
    'Японська': 'Japanese',
    'Англійська': 'English',
    'Японська / Англійська': 'Japanese / English',
    'Мови': 'Languages',
    'Діапазон': 'Vocal Range',
    'Жанри': 'Genres',
    'Слухати': 'Listen',
    '▶ Слухати': '▶ Listen',
    'Пауза': 'Pause',
    'Порівняти A/B': 'Compare A/B',
    '▶ Грає прев\'ю': '▶ Playing preview',
    'Показати всі войсбанки': 'Show all voicebanks',
    'Запропонувати банк': 'Suggest a voicebank',
    'Список обраного поки порожній': 'Your favorites list is empty',
    'Натисніть ☆ на картці будь-якого вокаліста, щоб зберегти його тут.':
      'Click ☆ on any voicebank card to save it here.',
    'Україномовні войсбанки в процесі додавання': 'Ukrainian voicebanks coming soon',

    // A/B Порівняння
    'СЛОТ A': 'SLOT A',
    'СЛОТ B': 'SLOT B',
    'Активний': 'Active',
    'Очікує': 'Standby',
    '▶ Грає зараз': '▶ Playing now',
    'У фоні (синхр.)': 'In background (sync)',
    'Вокаліст A:': 'Vocalist A:',
    'Вокаліст B:': 'Vocalist B:',
    'Демо-трек A:': 'Demo track A:',
    'Демо-трек B:': 'Demo track B:',
    '▶ Слухати синхронно (A/B)': '▶ Play Sync (A/B)',
    '⏸ Пауза A/B': '⏸ Pause A/B',
    'Перемкнути на слот B →': 'Switch to Slot B →',
    '← Перемкнути на слот A': '← Switch to Slot A',
    'Таймкод:': 'Timecode:',
    'Характеристика': 'Specification',
    'Двигун': 'Engine',
    'Ціна': 'Price',
    'Для цих голосів немає спільної демо-фрази. Автоматично завантажено стандартні соло-фрази для кожного з них.':
      'No shared demo phrase is available for this pair. Standard solo demos were loaded automatically.',

    // Конфігуратор та Калькулятор
    'Режим для початківців': 'Beginner Mode',
    'Простий режим': 'Simple Mode',
    'PRO / Технічні деталі': 'PRO / Technical Specs',
    '← Назад': '← Back',
    'Далі →': 'Next →',
    'Скинути': 'Reset',
    'Показати підсумок ✓': 'Show Results ✓',
    'Топ збігів за вашими параметрами': 'Top matches for your criteria',
    'Будь-який жанр': 'Any genre',
    'Будь-яка мова': 'Any language',
    'Будь-який бюджет': 'Any budget',
    'Тільки безкоштовні ($0)': 'Free only ($0)',
    'До $100': 'Under $100',
    'Для себе / Навчання': 'Personal / Learning',
    'Хочу заробляти (Commercial Use)': 'Commercial Release (Monetize)',
    'Будь-яка програма': 'Any engine',
    'Фінансовий планувальник': 'Budget Planner',
    'Калькулятор бюджету проєкту': 'Project Budget Calculator',
    '1. Кількість комерційних треків / релізів (1–100)': '1. Number of commercial tracks / releases (1–100)',
    '2. Двигун та пакет войсбанку': '2. Engine & voicebank bundle',
    '3. Додаткові опції': '3. Add-on options',
    'Комерційна дистрибуція / ліцензія KARENT (+$40)': 'Commercial distribution / KARENT license (+$40)',
    'Додатковий войсбанк у бандл (+$89)': 'Additional voicebank bundle (+$89)',
    'Орієнтовний бюджет (USD)': 'Estimated budget (USD)',
    'У гривнях (за курсом НБУ)': 'In UAH (NBU exchange rate)',
    'Виправте помилку вище': 'Fix the error above',

    // Ліцензії
    'Можна монетизувати': 'Commercial use allowed',
    'Потрібна комерційна ліцензія': 'Commercial license required',
    'Тільки Non-commercial': 'Non-commercial only',
    'Інді-комерція дозволена': 'Indie commercial allowed'
  };

  // Часткові заміни для динамічних рядків (Крок X із 5, X% збіг тощо)
  const REGEX_RULES = [
    [/^Крок (\d+) із (\d+)$/, 'Step $1 of $2'],
    [/^Крок (\d+) із (\d+):/, 'Step $1 of $2:'],
    [/^(\d+)% збіг$/, '$1% match'],
    [/^Топ-(\d+) із (\d+)$/, 'Top $1 of $2'],
    [/^Демо-трек \((\d+)\):$/, 'Demo track ($1):'],
    [/Безкоштовно \(\$0\)/g, 'Free ($0)'],
    [/✅ Легкий старт без оплати/g, '✅ Easy free start'],
    [/💳 Платний голос/g, '💳 Paid voicebank'],
    [/Японська/g, 'Japanese'],
    [/Англійська/g, 'English']
  ];

  function translateString(text) {
    const trimmed = text.trim();
    if (!trimmed) return text;

    if (DICT[trimmed]) {
      return text.replace(trimmed, DICT[trimmed]);
    }

    let result = text;
    for (const [pattern, replacement] of REGEX_RULES) {
      if (pattern.test(result.trim())) {
        result = result.replace(pattern, replacement);
      }
    }
    return result;
  }

  function applyTranslationToNode(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      const parentTag = node.parentElement?.tagName;
      if (parentTag === 'SCRIPT' || parentTag === 'STYLE') return;

      if (!originalTexts.has(node)) {
        originalTexts.set(node, node.nodeValue);
      }
      const orig = originalTexts.get(node);
      const next = currentLang === 'en' ? translateString(orig) : orig;
      if (node.nodeValue !== next) {
        node.nodeValue = next;
      }
      return;
    }

    if (node.nodeType === Node.ELEMENT_NODE) {
      if (node.id === 'lang-switcher-wrap') return;

      ['placeholder', 'aria-label', 'title'].forEach((attr) => {
        if (!node.hasAttribute(attr)) return;
        let saved = originalAttrs.get(node);
        if (!saved) {
          saved = {};
          originalAttrs.set(node, saved);
        }
        if (!(attr in saved)) {
          saved[attr] = node.getAttribute(attr);
        }
        const origVal = saved[attr];
        const nextVal = currentLang === 'en' ? translateString(origVal) : origVal;
        if (node.getAttribute(attr) !== nextVal) {
          node.setAttribute(attr, nextVal);
        }
      });

      node.childNodes.forEach(applyTranslationToNode);
    }
  }

  function applyLanguage(lang) {
    currentLang = lang === 'en' ? 'en' : 'uk';
    localStorage.setItem(STORAGE_KEY, currentLang);
    document.documentElement.lang = currentLang;

    if (observer) observer.disconnect();
    applyTranslationToNode(document.body);
    updateSwitcherUI();
    if (observer) {
      observer.observe(document.body, { childList: true, subtree: true });
    }
  }

  function updateSwitcherUI() {
    document.querySelectorAll('[data-set-ui-lang]').forEach((btn) => {
      const isActive = btn.getAttribute('data-set-ui-lang') === currentLang;
      btn.setAttribute('aria-pressed', String(isActive));
      btn.className = `px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition-colors cursor-pointer ${
        isActive ? 'bg-[#00F0FF] text-[#0B0C10]' : 'text-slate-300 hover:text-white'
      }`;
    });
  }

  function injectHeaderSwitcher() {
    if (document.getElementById('lang-switcher-wrap')) return;
    const headerContainer =
      document.querySelector('header .flex.items-center.gap-2, header .flex.items-center.gap-3, header nav') ||
      document.querySelector('header > div');

    if (!headerContainer) return;

    const wrap = document.createElement('div');
    wrap.id = 'lang-switcher-wrap';
    wrap.className = 'inline-flex items-center p-1 rounded-xl bg-[#0B0C10]/90 border border-white/15 shrink-0';
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', 'Мова інтерфейсу / UI Language');
    wrap.innerHTML = `
      <button type="button" data-set-ui-lang="uk" class="px-2.5 py-1 rounded-lg text-xs font-mono font-bold">UA</button>
      <button type="button" data-set-ui-lang="en" class="px-2.5 py-1 rounded-lg text-xs font-mono font-bold">EN</button>
    `;

    headerContainer.appendChild(wrap);

    wrap.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-set-ui-lang]');
      if (!btn) return;
      applyLanguage(btn.getAttribute('data-set-ui-lang'));
    });

    updateSwitcherUI();
  }

  document.addEventListener('DOMContentLoaded', () => {
    injectHeaderSwitcher();

    observer = new MutationObserver((mutations) => {
      if (currentLang !== 'en') return;
      observer.disconnect();
      mutations.forEach((m) => {
        m.addedNodes.forEach((node) => applyTranslationToNode(node));
      });
      observer.observe(document.body, { childList: true, subtree: true });
    });

    applyLanguage(currentLang);
  });
})();