/* ==========================================================================
   VocaMatch Full UI Language Switcher (UA / EN) — i18n.js
   ========================================================================== */

(() => {
  const STORAGE_KEY = 'vocamatch_ui_lang';
  const originalTexts = new WeakMap();
  const originalAttrs = new WeakMap();
  const originalDataEnHtml = new WeakMap();

  let currentLang = localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'uk';
  let observer = null;

  const normalize = (str) => String(str || '').replace(/\s+/g, ' ').trim();

  const RAW_DICT = {
    // Навігація та Header
    'Логотип VocaMatch': 'VocaMatch Logo',
    'Конфігуратор': 'Configurator',
    'Каталог': 'Catalog',
    'Двигуни': 'Engines',
    'Порівняння': 'Compare',
    'Медіа-хаб': 'Media Hub',
    'Контакти': 'Contact',
    'Тільки Free': 'Free Only',
    'Тільки Free / Trial': 'Free / Trial Only',
    'Обране': 'Favorites',
    'Підібрати вокаліста': 'Find a Vocalist',
    'Нагору': 'Back to top',

    // Hero та статистика
    'Точний підбір войсбанків під ваш двигун, бюджет і ліцензію':
      'Accurate voicebank matching for your engine, budget, and license',
    'Єдиний агрегатор для Vocaloid, Synthesizer V та UTAU. Порівнюйте характеристики, перевіряйте Commercial Use та тестуйте тембри до купівлі чи завантаження.':
      'One aggregator for Vocaloid, Synthesizer V, and UTAU. Compare specs, verify Commercial Use, and audition timbres before buying or downloading.',
    'Запустити конфігуратор': 'Launch Configurator',
    'Дивитись Free-банки': 'Browse Free Banks',
    'Войсбанків у базі': 'Voicebanks in DB',
    "Аудіо-прев'ю": 'Audio previews',
    'Прозорі ліцензії': 'Transparent licenses',

    // Про платформу (About Us)
    'Про платформу': 'About the platform',
    'Чому ми створили VocaMatch': 'Why We Built VocaMatch',
    'Створення треку нерідко зупиняється на пошуку вокалу. Ви витрачаєте години на розбірки з ліцензіями, переймаєтеся ризиком купити «не той» войсбанк або губитеся серед десятків сумісних двигунів від Vocaloid до Synthesizer V.':
      'Track production often stalls when searching for the right vocal. You spend hours decoding licenses, worry about buying the wrong voicebank, or get lost among dozens of engines from Vocaloid to Synthesizer V.',
    'Ми створили VocaMatch, щоб вирішити ці проблеми за 5 простих кроків. Більше жодних «котів у мішку»: слухайте реальні демо в різних жанрах, перевіряйте статус Commercial Use та знаходьте безкоштовні альтернативи без зайвого технічного жаргону.':
      'We built VocaMatch to solve these issues in 5 simple steps. No more buying blind: audition real demos across genres, check Commercial Use status, and find free alternatives without unnecessary technical jargon.',
    "Миттєве аудіо-прев'ю": 'Instant audio preview',
    'Слухайте 23 реальних треки у різних жанрах прямо в картці без переходу на сторонні сайти.':
      'Listen to 23 real tracks across genres right inside the card without leaving the page.',
    'Прозорий Commercial Use': 'Transparent Commercial Use',
    'Світлофор ліцензій та чітке розділення Free / Paid відкриті одразу — без дрібного шрифту.':
      'License traffic lights and clear Free / Paid badges are shown upfront — no fine print.',
    'Синхронне A/B-порівняння': 'Synchronous A/B Comparison',
    'Перемикайтеся між двома вокалістами на льоту та оцінюйте тембр для свого треку.':
      'Switch between two vocalists on the fly and evaluate the best timbre for your track.',
    'Підтримка спільноти': 'Community support',
    'Режим для початківців, глосарій термінів та відкрита форма запиту нових войсбанків.':
      'Beginner mode, glossary of terms, and an open request form for new voicebanks.',

    // Конфігуратор (заголовки, кроки, опції)
    'Розумний підбір': 'Smart Matching',
    '5-кроковий конфігуратор вокаліста': '5-Step Vocalist Configurator',
    'Режим для початківців': 'Beginner Mode',
    'Простий режим': 'Simple Mode',
    'PRO / Технічні деталі': 'PRO / Technical Specs',
    '← Назад': '← Back',
    'Далі →': 'Next →',
    'Скинути': 'Reset',
    'Показати підсумок ✓': 'Show Results ✓',
    'Топ збігів за вашими параметрами': 'Top matches for your criteria',
    'Завантаження бази войсбанків...': 'Loading voicebank database...',

    'Крок 1 із 5: Оберіть жанр треку': 'Step 1 of 5: Choose your track genre',
    'Крок 2 із 5: Мова вокалу': 'Step 2 of 5: Vocal language',
    'Крок 3 із 5: Бюджет на войсбанк': 'Step 3 of 5: Voicebank budget',
    'Крок 4 із 5: Як плануєте використовувати трек?': 'Step 4 of 5: How will you use the track?',
    'Крок 5 із 5: Програма (двигун синтезу)': 'Step 5 of 5: Synthesis engine',

    'Порада для старту: просто оберіть стиль вашого треку — ми самі підберемо голос, який звучатиме органічно.':
      'Starter tip: just pick your music style — we will match a voice that fits naturally.',
    'PRO-режим: фільтрація за цільовими жанрами, динамікою подачі та доступними Vocal Modes.':
      'PRO mode: filtering by target genres, vocal dynamics, and available Vocal Modes.',
    'Порада для старту: оберіть мову, якою написаний текст вашої пісні.':
      'Starter tip: choose the language your lyrics are written in.',
    'PRO-режим: враховується нативна фонетична база (JA VCV / CV / ARPAbet) та Cross-lingual AI.':
      'PRO mode: matches native phonetic databases (JA VCV / CV / ARPAbet) and Cross-lingual AI.',
    'Порада для старту: якщо ви тільки пробуєте, сміливо обирайте «Тільки безкоштовні» — їх достатньо для перших треків.':
      'Starter tip: if you are just starting out, pick "Free only" — they are great for your first tracks.',
    'PRO-режим: сегментація Free / Lite бібліотек та платних комерційних бандлів ($89–$160).':
      'PRO mode: splits Free / Lite libraries and paid commercial bundles ($89–$160).',
    'Порада для старту: для YouTube без монетизації чи навчання підходить будь-який голос. Для Spotify — обирайте комерційний.':
      'Starter tip: any voice works for non-monetized YouTube or practice. For Spotify, pick Commercial Use.',
    'PRO-режим: фільтрація за EULA, Piapro Character License (PCL) та обмеженнями Lite-версій.':
      'PRO mode: filters by EULA, Piapro Character License (PCL), and Lite edition restrictions.',
    'Порада для старту: не знаєте, чим вони відрізняються? Залиште «Будь-який» — ми підберемо найкращий варіант.':
      'Starter tip: not sure what the difference is? Leave "Any engine" and we will recommend the best fit.',
    'PRO-режим: вибір середовища рендерингу (VOCALOID4/6, Synthesizer V Studio AI, OpenUTAU).':
      'PRO mode: select your rendering environment (VOCALOID4/6, Synthesizer V Studio AI, OpenUTAU).',

    'Будь-який жанр': 'Any genre',
    'Показати всі голоси': 'Show all voices',
    'Без обмежень по жанру': 'No genre restrictions',
    'Легкий, чистий голос для поп-пісень': 'Light, clear voice for pop songs',
    'Яскраві форманти, Soft / Sweet modes': 'Bright formants, Soft / Sweet modes',
    'Гучний та енергійний вокал під гітари': 'Loud, energetic vocals for guitars',
    'Висока атака, Power / Solid / Sakebi': 'Strong attack, Power / Solid / Sakebi',
    'Сучасне електронне або робо-звучання': 'Modern electronic or robotic sound',
    'Чіткі транзієнти, Glitch / Hyperpop': 'Crisp transients, Glitch / Hyperpop',
    'М’який і душевний голос для спокійних треків': 'Soft, emotional voice for calm tracks',
    'Низький динамічний поріг, Mellow / Soft': 'Low dynamic threshold, Mellow / Soft',

    'Будь-яка мова': 'Any language',
    'Японська або англійська': 'Japanese or English',
    'Усі доступні фонемайзери': 'All available phonemizers',
    'Для аніме-каверів та J-Pop': 'For anime covers and J-Pop',
    'Для англомовних треків': 'For English tracks',

    'Будь-який бюджет': 'Any budget',
    'Показати і безкоштовні, і платні': 'Show both free and paid',
    'Повний діапазон $0 – $160+': 'Full range $0 – $160+',
    'Тільки безкоштовні ($0)': 'Free only ($0)',
    'Можна завантажити й спробувати прямо зараз': 'Download and try right away',
    'OpenUTAU (Free) та SynthV Basic Lite': 'OpenUTAU (Free) & SynthV Basic Lite',
    'До $100': 'Under $100',
    'Оптимальна ціна за професійний голос': 'Best value for a pro voicebank',
    'AI-банки середнього сегмента ($0–$90)': 'Mid-tier AI voicebanks ($0–$90)',

    'Для себе / Навчання': 'Personal / Learning',
    'Кавери, тренування, демо без продажу': 'Covers, practice, non-commercial demos',
    'Non-commercial + Lite дозволено': 'Non-commercial + Lite allowed',
    'Хочу заробляти (Commercial Use)': 'Commercial Release (Monetize)',
    'Стримінги, продаж бітів, монетизація': 'Streaming, beat sales, monetization',
    'Тільки дозволені EULA / інді-ліцензії (без Lite)': 'Allowed EULA / indie licenses only (no Lite)',

    'Будь-яка програма': 'Any engine',
    'Підказати найкращий варіант': 'Recommend the best option',
    'Усі 3 двигуни в порівнянні': 'Compare all 3 engines',
    'Звучить максимально схоже на живу людину': 'Most realistic human-like vocal synthesis',
    'Найвідоміші класичні голоси (Miku, Rin, GUMI)': 'Most iconic classic voices (Miku, Rin, GUMI)',
    'Повністю безкоштовна програма від спільноти': '100% free community-driven engine',

    // Калькулятор бюджету
    'Фінансовий планувальник': 'Budget Planner',
    'Калькулятор бюджету проєкту': 'Project Budget Calculator',
    'Оцініть орієнтовну вартість старту з урахуванням двигуна, кількості релізів та додаткових ліцензій.':
      'Estimate your starting cost based on engine, number of releases, and add-on licenses.',
    '1. Кількість комерційних треків / релізів (1–100)': '1. Number of commercial tracks / releases (1–100)',
    '2. Двигун та пакет войсбанку': '2. Engine & voicebank bundle',
    '3. Додаткові опції': '3. Add-on options',
    'Комерційна дистрибуція / ліцензія KARENT (+$40)': 'Commercial distribution / KARENT license (+$40)',
    'Оформлення прав на офіційний реліз із персонажем': 'Rights clearance for official character releases',
    'Додатковий войсбанк у бандл (+$89)': 'Additional voicebank bundle (+$89)',
    'Другий голос для дуетів або бек-вокалу': 'Second voice for duets or backing vocals',
    'Орієнтовний бюджет (USD)': 'Estimated budget (USD)',
    'У гривнях (за курсом НБУ)': 'In UAH (NBU exchange rate)',
    'Виправте помилку вище': 'Fix the error above',
    'Розрахунок призупинено через некоректну кількість треків.':
      'Calculation paused due to invalid track count.',
    'Поле не може бути порожнім. Введіть ціле число від 1 до 100.':
      'Field cannot be empty. Enter an integer between 1 and 100.',
    'Некоректні символи (дозволені лише цифри). Введіть ціле число від 1 до 100.':
      'Invalid characters (digits only). Enter an integer between 1 and 100.',
    'Некоректне числове значення.': 'Invalid numeric value.',
    'Кількість треків має бути цілим числом (без дробової частини).':
      'Track count must be a whole number (no decimals).',
    'Мінімальна кількість треків — 1 (нуль та від’ємні числа заборонені).':
      'Minimum track count is 1 (zero and negative numbers are not allowed).',
    'Максимальна кількість треків для розрахунку — 100.':
      'Maximum track count for estimation is 100.',

    // Каталог та картки
    'База вокалістів': 'Voicebank Database',
    'Каталог войсбанків та аудіо-демо': 'Voicebank Catalog & Audio Demos',
    'Натисніть на аватар для перегляду в арт-галереї або оберіть демо-трек для миттєвого прослуховування.':
      'Click an avatar to open the art gallery or pick a demo track for instant playback.',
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
    "▶ Грає прев'ю": '▶ Playing preview',
    'Показати всі войсбанки': 'Show all voicebanks',
    'Запропонувати банк': 'Suggest a voicebank',
    'Список обраного поки порожній': 'Your favorites list is empty',
    'Натисніть ☆ на картці будь-якого вокаліста, щоб зберегти його тут.':
      'Click ☆ on any voicebank card to save it here.',
    'Україномовні войсбанки в процесі додавання': 'Ukrainian voicebanks coming soon',
    'Зараз ми добираємо локальні UTAU / OpenUTAU банки. Запропонуйте улюблений банк через форму зворотного зв’язку!':
      'We are currently curating local UTAU / OpenUTAU banks. Suggest your favorite voicebank via the feedback form!',

    // Короткі біо (SHORT_BIOS)
    'Класичний впізнаваний тембр для J-Pop, електроніки та емоційного року з 5 вокальними банками.':
      'Classic iconic timbre for J-Pop, electronic, and emotional rock with 5 vocal banks.',
    'Енергійний дует із яскравим драйвовим звучанням — ідеальний для року, поп-року та балад.':
      'Energetic duo with a bright, driving sound — ideal for rock, pop-rock, and ballads.',
    'Природний теплий голос на базі VOCALOID6 AI з чудовою вимовою японською та англійською.':
      'Natural warm voice powered by VOCALOID6 AI with clear Japanese and English pronunciation.',
    'Сучасний AI-тембр із потужною подачею та підтримкою Cross-lingual (японська + англійська).':
      'Modern AI timbre with powerful delivery and Cross-lingual support (Japanese + English).',
    'Безкоштовна англомовна Lite-версія для інді, балад і навчання в Synthesizer V Basic.':
      'Free English Lite edition for indie, ballads, and learning in Synthesizer V Basic.',
    'Культовий безкоштовний UTAU-голос із характерним синтетичним тембром для року та електроніки.':
      'Cult-classic free UTAU voice with a signature synthetic tone for rock and electronic music.',
    'Унікальний 100% штучно синтезований голос (без живого актора) для електроніки та глітч-експериментів.':
      'Unique 100% artificially synthesized voice (no human voice provider) for electronic and glitch experiments.',

    // Примітки ліцензій (voicebanks.json)
    'Потрібна ліцензія PCL': 'PCL License required',
    'Аудіо дозволено, образ — за правилами': 'Audio allowed, character subject to terms',
    'Можна монетизувати': 'Commercial use allowed',
    'Потрібна комерційна ліцензія': 'Commercial license required',
    'Тільки Non-commercial': 'Non-commercial only',
    'Інді-комерція дозволена': 'Indie commercial allowed',
    'Потрібне вказання автора': 'Attribution required',
    'Перевірте ліцензію': 'Check license',
    'Для некомерційних робіт діє Piapro Character License (PCL). Комерційне використання імені чи образу потребує офіційного дозволу або KARENT.':
      'Non-commercial works fall under the Piapro Character License (PCL). Commercial use of the name or character requires official permission or KARENT.',

    // A/B Порівняння
    'Живе тестування': 'Live Testing',
    'Синхронне A/B-порівняння тембрів': 'Synchronous A/B Timbre Comparison',
    'Оберіть двох вокалістів, запустіть відтворення та перемикайтеся між слотами':
      'Pick two vocalists, start playback, and switch between slots',
    'і': 'and',
    'зі збереженням таймкоду.': 'while keeping the exact timecode.',
    'СЛОТ A': 'SLOT A',
    'СЛОТ B': 'SLOT B',
    'Слот A': 'Slot A',
    'Слот B': 'Slot B',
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

    // Секція «Двигуни»
    'Екосистеми синтезу': 'Synthesis Ecosystems',
    'Огляд вокальних двигунів': 'Vocal Engines Overview',
    'Класика цифрового вокалу від Yamaha та Crypton. Ідеально для J-Pop, року та культових електронних треків із впізнаваним синтетичним тембром.':
      'Classic digital vocals by Yamaha & Crypton. Ideal for J-Pop, rock, and iconic electronic tracks with a signature synthetic timbre.',
    'Показати банки Vocaloid': 'Show Vocaloid banks',
    'Нейромережевий синтез із максимальною природністю дихання, багатомовним cross-lingual співом та глибокими Vocal Modes.':
      'Neural synthesis with lifelike breathing, multilingual cross-lingual singing, and expressive Vocal Modes.',
    'Показати банки Synthesizer V': 'Show Synthesizer V banks',
    'Повністю безкоштовна open-source екосистема з тисячами спільнотних банків. Найкращий старт без бюджету та простір для експериментів.':
      'Completely free open-source ecosystem with thousands of community voicebanks. Best $0 starting point and playground for experiments.',
    'Показати банки UTAU': 'Show UTAU banks',
    'Що важливо знати перед вибором': 'What to know before choosing',
    'Критерій': 'Criterion',
    'Ціна входу': 'Entry price',
    'від $90–$160': 'from $90–$160',
    '$0 (Повністю Free)': '$0 (100% Free)',
    'Природність і': 'Realism &',
    'Стилізована, E.V.E.C. / V6 AI': 'Stylized, E.V.E.C. / V6 AI',
    'Найвища, гнучкі Vocal Modes': 'Highest, flexible Vocal Modes',
    'Залежить від банку й ресемплера': 'Depends on voicebank & resampler',
    'Фонетика (': 'Phonetics (',
    'CV / VCV / VCCV, кастомні фонемайзери': 'CV / VCV / VCCV, custom phonemizers',
    'Для кого підходить': 'Best for',
    'Фанати класичного звучання, поп/рок': 'Fans of classic sound, pop/rock',
    'Продюсери, бітмейкери, комерція': 'Producers, beatmakers, commercial work',
    'Початківці, хобі-кавери, експерименти': 'Beginners, hobby covers, experiments',

    // Один персонаж — кілька двигунів
    'Один персонаж — кілька двигунів': 'One Character — Multiple Engines',
    'Культові персонажі часто мігрують між платформами. У VocaMatch ви одразу бачите, на яких двигунах доступний голос:':
      'Iconic characters often migrate across platforms. On VocaMatch you immediately see which engines host each voice:',
    'Порівняйте обидві версії прямо в нашому A/B плеєрі вище.':
      'Compare both versions directly in our A/B player above.',
    'Один із небагатьох голосів із офіційним випуском на обох флагманах.':
      'One of the few voices officially released on both flagship engines.',
    'Працює як у класичному Vocaloid, так і у власному редакторі Crypton.':
      'Works both in classic Vocaloid and in Crypton’s own Piapro Studio editor.',

    // Медіа-хаб та курс НБУ
    'Медіа-хаб та аналітика': 'Media Hub & Analytics',
    "Демо синтезу, локація ком'юніті та курс валют": 'Synthesis Demo, Community Hub & Exchange Rates',
    'Огляд можливостей Synthesizer V Studio': 'Synthesizer V Studio Feature Overview',
    'Музичний хаб спільноти (Київ)': 'Community Music Hub (Kyiv)',
    'Актуальний курс НБУ для купівлі войсбанків': 'Live NBU Exchange Rate for Buying Voicebanks',
    'Завантаження даних із API Національного банку України...':
      'Loading live rates from the National Bank of Ukraine API...',

    // FAQ
    'База знань': 'Knowledge Base',
    'FAQ та Глосарій термінів': 'FAQ & Glossary',
    'Чим відрізняється Personal Use від Commercial Use?': 'What is the difference between Personal Use and Commercial Use?',
    'Що таке Piapro Character License (PCL)?': 'What is the Piapro Character License (PCL)?',
    'Що означають X-SAMPA, Cross-lingual та Vocal Modes?': 'What do X-SAMPA, Cross-lingual, and Vocal Modes mean?',
    'Чи можна почати безкоштовно на Windows / macOS?': 'Can I start for free on Windows / macOS?',

    // Форма зворотного зв'язку
    "Зворотний зв'язок": 'Feedback & Requests',
    'Запропонувати войсбанк або поставити питання': 'Suggest a Voicebank or Ask a Question',
    'Не знайшли потрібний тембр або україномовний UTAU-банк? Заповніть форму — ми перевіримо ліцензію й додамо його в каталог.':
      'Didn’t find the timbre or Ukrainian UTAU bank you need? Fill out the form — we’ll check the license and add it to the catalog.',
    "Ваше ім'я *": 'Your name *',
    'Телефон (+380) *': 'Phone (+380) *',
    'Який войсбанк, мову або жанр додати? *': 'Which voicebank, language, or genre should we add? *',
    'Я погоджуюся на обробку вказаних контактних даних для отримання відповіді щодо мого запиту.':
      'I agree to the processing of my contact details to receive a response to my request.',
    'Надіслати запит': 'Send Request',

    // Footer
    'Навігатор у світі віртуального вокалу': 'Your navigator in the world of virtual vocals',
    'Дисклеймер: ціни войсбанків та статуси Commercial Use наведено в довідкових цілях. Перед комерційним релізом завжди перевіряйте актуальну EULA на офіційному сайті правовласника (Crypton Future Media, Dreamtonics, TWINDRILL, INTERNET Co., Ltd.). © 2026 VocaMatch.':
    'Disclaimer: voicebank prices and Commercial Use statuses are for reference only. Always verify the latest EULA on the official rights holder’s website (Crypton Future Media, Dreamtonics, TWINDRILL, INTERNET Co., Ltd.) before a commercial release. © 2026 VocaMatch.',
    
    // Відповіді FAQ
    'Personal Use дозволяє публікувати кавери, демо та некомерційні треки без прямої монетизації (наприклад, для Lite-версій типу Eleanor Forte Lite). Commercial Use дає право продавати біти, випускати релізи на Spotify / Apple Music та отримувати роялті.':
      'Personal Use lets you publish covers, demos, and non-commercial tracks without direct monetization (e.g., Lite editions like Eleanor Forte Lite). Commercial Use grants rights to sell beats, release on Spotify / Apple Music, and earn royalties.',
    'Це офіційна ліцензія Crypton Future Media (Hatsune Miku, Kagamine Rin & Len), яка дозволяє вільно створювати некомерційний фанатський контент. Для комерційного використання імені чи візуального образу персонажа потрібен реліз через лейбл KARENT або окреме погодження.':
      'The official Crypton Future Media license (Hatsune Miku, Kagamine Rin & Len) that lets you freely create non-commercial fan works. Commercial use of the character\'s name or visual image requires a release via KARENT or separate approval.',
    'X-SAMPA — фонетична транскрипція для тонкого налаштування вимови. Cross-lingual — AI-функція (наприклад, у Synthesizer V Pro), що дозволяє японському банку співати англійською. Vocal Modes — перемикачі емоційного забарвлення голосу (Power, Sweet, Dark, Whisper).':
      'X-SAMPA is a phonetic alphabet for fine-tuning pronunciation. Cross-lingual is an AI feature (e.g., in Synthesizer V Pro) letting a Japanese voicebank sing in English. Vocal Modes switch vocal expression styles (Power, Sweet, Dark, Whisper).',
    'Так! У нашому каталозі є 3 повністю безкоштовні банки: Kasane Teto (UTAU) та Adachi Rei для безкоштовного редактора OpenUTAU, а також Eleanor Forte Lite для Synthesizer V Studio Basic.':
      'Yes! Our catalog includes 3 completely free voicebanks: Kasane Teto (UTAU) and Adachi Rei for the free OpenUTAU editor, plus Eleanor Forte Lite for Synthesizer V Studio Basic.',

    // Ліцензії всіх 7 войсбанків із voicebanks.json
    'Некомерційне використання регулюється Piapro Character License (PCL). Для комерційної дистрибуції з ім\'ям чи образом Міку потрібна угода або реліз через KARENT.':
      'Non-commercial use is governed by the Piapro Character License (PCL). Commercial distribution using Miku’s name or image requires an agreement or a KARENT release.',
    'Синтезований вокал дозволено використовувати комерційно за EULA. Використання імені GUMI / Megpoid та ілюстрації регулюється гайдлайнами INTERNET Co., Ltd.':
      'Synthesized vocals are allowed for commercial use under the EULA. Use of the GUMI / Megpoid name and artwork follows INTERNET Co., Ltd. guidelines.',
    'Дозволено для інді-релізів': 'Allowed for indie releases',
    'Комерційна монетизація треків на стримінгах для незалежних авторів дозволена за умовами TWINDRILL та AH-Software. Для великих корпоративних проєктів потрібне погодження.':
      'Commercial streaming monetization for independent creators is allowed under TWINDRILL & AH-Software terms. Large corporate projects require approval.',
    'Тільки некомерційне (Lite)': 'Non-commercial only (Lite)',
    'Lite-версія безкоштовна для навчання, демо та некомерційних каверів (обов\'язково вказувати Lite у титрах). Для комерції потрібна повна версія Eleanor Forte AI.':
      'The Lite edition is free for learning, demos, and non-commercial covers (must credit "Lite"). Commercial use requires the full Eleanor Forte AI version.',
    'Безкоштовно (інді-монетизація)': 'Free (indie monetization)',
    'Повністю безкоштовний войсбанк. Дозволено некомерційне та обмежене інді-комерційне використання з дотриманням правил TWINDRILL.':
      'Completely free voicebank. Non-commercial and limited indie-commercial use are permitted under TWINDRILL guidelines.',
    'Безкоштовно (з вказанням автора)': 'Free (credit required)',
    'Унікальний штучно синтезований тембр без живого актора озвучення. Дозволено вільне та інді-комерційне використання за умови зазначення Adachi Rei.':
      'Unique artificially synthesized voice with no human voice provider. Free and indie-commercial use allowed with credit to Adachi Rei.'
  };

  const DICT = {};
  Object.entries(RAW_DICT).forEach(([k, v]) => {
    DICT[normalize(k)] = v;
  });

  // Заміни всередині комбінованих рядків (із числами, роздільниками • тощо)
  const REGEX_RULES = [
    [/Дозволено для інді-релізів/g, 'Allowed for indie releases'],
    [/Тільки некомерційне \(Lite\)/g, 'Non-commercial only (Lite)'],
    [/Безкоштовно \(інді-монетизація\)/g, 'Free (indie monetization)'],
    [/Безкоштовно \(з вказанням автора\)/g, 'Free (credit required)'],
    [/^Крок (\d+) із (\d+)$/, 'Step $1 of $2'],
    [/^Крок (\d+) із (\d+):/, 'Step $1 of $2:'],
    [/^(\d+)% збіг$/, '$1% match'],
    [/^Топ-(\d+) із (\d+)$/, 'Top $1 of $2'],
    [/^Демо-трек \((\d+)\):$/, 'Demo track ($1):'],
    [/^(\d+) банки?$/, '$1 banks'],
    [/^Формат:\s*/, 'Format: '],
    [/^Діапазон:\s*/, 'Range: '],
    [/^Фонемайзер:\s*/, 'Phonemizer: '],
    [/^Аліаси:\s*/, 'Aliases: '],
    [/^Пакет:\s*\$(\d+)\s*\+\s*опції:\s*\$(\d+)\s*\+\s*релізи\s*\((\d+)\s*×\s*\$([\d.]+)\)\s*•\s*курс:\s*([\d.]+)\s*₴\/\$$/,
      'Bundle: $$$1 + add-ons: $$$2 + releases ($3 × $$$4) • rate: $5 UAH/$'],
    [/Безкоштовно \(\$0\)/g, 'Free ($0)'],
    [/✅ Легкий старт без оплати/g, '✅ Easy free start'],
    [/💳 Платний голос/g, '💳 Paid voicebank'],
    [/Потрібна ліцензія PCL/g, 'PCL License required'],
    [/Аудіо дозволено, образ — за правилами/g, 'Audio allowed, character subject to terms'],
    [/Можна монетизувати/g, 'Commercial use allowed'],
    [/Потрібна комерційна ліцензія/g, 'Commercial license required'],
    [/Тільки Non-commercial/g, 'Non-commercial only'],
    [/Інді-комерція дозволена/g, 'Indie commercial allowed'],
    [/Японська/g, 'Japanese'],
    [/Англійська/g, 'English'],
    [/Українська/g, 'Ukrainian']
  ];

  function translateString(raw) {
    const norm = normalize(raw);
    if (!norm) return raw;

    if (DICT[norm]) {
      const lead = raw.match(/^\s*/)?.[0] || '';
      const trail = raw.match(/\s*$/)?.[0] || '';
      return `${lead}${DICT[norm]}${trail}`;
    }

    let result = norm;
    let changed = false;
    for (const [pattern, replacement] of REGEX_RULES) {
      if (pattern.test(result)) {
        result = result.replace(pattern, replacement);
        changed = true;
      }
    }

    if (changed) {
      const lead = raw.match(/^\s*/)?.[0] || '';
      const trail = raw.match(/\s*$/)?.[0] || '';
      return `${lead}${result}${trail}`;
    }

    return raw;
  }

  function applyTranslationToNode(node) {
    if (!node) return;

    if (node.nodeType === Node.TEXT_NODE) {
      const parentTag = node.parentElement?.tagName;
      if (parentTag === 'SCRIPT' || parentTag === 'STYLE') return;
      if (node.parentElement?.closest('#lang-switcher-wrap')) return;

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

      if (node.hasAttribute('data-en')) {
        if (!originalDataEnHtml.has(node)) {
          originalDataEnHtml.set(node, node.innerHTML);
        }
        const targetHtml = currentLang === 'en' ? node.getAttribute('data-en') : originalDataEnHtml.get(node);
        if (node.innerHTML !== targetHtml) {
          node.innerHTML = targetHtml;
        }
        return;
      }

      // Переклад цілих абзаців <p> / <div>, розбитих тегами <strong> або <span>
      if (
        (node.tagName === 'P' || node.tagName === 'DIV') &&
        !node.querySelector('button, a, input, select, textarea, img, svg, table, details')
      ) {
        if (originalDataEnHtml.has(node)) {
          const origHtml = originalDataEnHtml.get(node);
          const normOrig = normalize(origHtml.replace(/<[^>]+>/g, ''));
          const target = currentLang === 'en' && DICT[normOrig] ? DICT[normOrig] : origHtml;
          if (currentLang === 'en' && DICT[normOrig]) {
            if (node.textContent !== target) node.textContent = target;
          } else if (node.innerHTML !== origHtml) {
            node.innerHTML = origHtml;
          }
          return;
        } else if (currentLang === 'en') {
          const normFull = normalize(node.textContent);
          if (DICT[normFull]) {
            originalDataEnHtml.set(node, node.innerHTML);
            node.textContent = DICT[normFull];
            return;
          }
        }
      }

      ['placeholder', 'aria-label', 'title', 'alt'].forEach((attr) => {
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

  function translateWholePage() {
    if (observer) observer.disconnect();
    applyTranslationToNode(document.body);
    if (observer) {
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true
      });
    }
  }

  function applyLanguage(lang) {
    currentLang = lang === 'en' ? 'en' : 'uk';
    localStorage.setItem(STORAGE_KEY, currentLang);
    document.documentElement.lang = currentLang;
    updateSwitcherUI();
    translateWholePage();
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

  document.addEventListener('vocamatch:data-ready', () => {
    if (currentLang === 'en') setTimeout(translateWholePage, 50);
  });
  document.addEventListener('vocamatch:rates-updated', () => {
    if (currentLang === 'en') translateWholePage();
  });

  document.addEventListener('DOMContentLoaded', () => {
    injectHeaderSwitcher();

    observer = new MutationObserver((mutations) => {
      if (currentLang !== 'en') return;
      observer.disconnect();
      mutations.forEach((m) => {
        if (m.type === 'characterData') {
          applyTranslationToNode(m.target);
        } else {
          m.addedNodes.forEach((node) => applyTranslationToNode(node));
        }
      });
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true
      });
    });

    applyLanguage(currentLang);
  });
})();