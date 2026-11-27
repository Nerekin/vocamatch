/* ==========================================================================
   VocaMatch NBU Exchange Widget & Form Validation with Modal (forms.js)
   ========================================================================== */

(() => {
  const NBU_API_URL = 'https://bank.gov.ua/NBUStatService/v1/statdirectory/exchange?json';
  const FALLBACK_RATES = {
    usd: 41.5,
    jpyPer100: 27.4,
    source: 'fallback'
  };

  // Український формат +380 (XX) XXX-XX-XX або +380XXXXXXXXX
  const UA_PHONE_REGEX = /^\+380\s?\(?\d{2}\)?[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}$/;
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  window.VocaMatch = window.VocaMatch || {};
  window.VocaMatch.nbuRates = {
    usd: FALLBACK_RATES.usd,
    jpyPer100: FALLBACK_RATES.jpyPer100
  };

  // =========================================================================
  // 1. Віджет актуального курсу НБУ (USD та 100 JPY -> UAH + орієнтир ціни)
  // =========================================================================

  function renderNbuWidget(rates) {
    window.VocaMatch.nbuRates = {
      usd: rates.usd,
      jpyPer100: rates.jpyPer100
    };

    const contactSection = document.getElementById('contact');
    let widgetEl = document.getElementById('vocamatch-nbu-widget');

    if (!widgetEl) {
      const targetContainer =
        document.querySelector('[data-nbu-widget]') ||
        document.getElementById('nbu-widget') ||
        contactSection?.querySelector('.max-w-7xl') ||
        contactSection;

      if (!targetContainer) return;

      widgetEl = document.createElement('div');
      widgetEl.id = 'vocamatch-nbu-widget';
      widgetEl.className = 'rounded-2xl bg-[#12141D] border border-white/10 p-5 mb-8';

      if (contactSection && targetContainer === contactSection.querySelector('.max-w-7xl')) {
        const header = targetContainer.querySelector('.mb-8, .mb-10, .mb-12');
        if (header) header.insertAdjacentElement('afterend', widgetEl);
        else targetContainer.prepend(widgetEl);
      } else {
        targetContainer.appendChild(widgetEl);
      }
    }

    const tetoAiUah = Math.round(89 * rates.usd);
    const mikuV4xUah = Math.round(160 * rates.usd);
    const badgeText =
      rates.source === 'nbu'
        ? 'Live API НБУ'
        : 'Орієнтовний курс (fallback)';

    widgetEl.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <span class="text-xs font-mono uppercase tracking-widest text-[#00F0FF]">Курси валют для розрахунків</span>
          <h3 class="text-lg font-bold text-white mt-0.5">Актуальний курс НБУ для купівлі войсбанків</h3>
        </div>
        <span class="px-2.5 py-1 rounded-lg text-[11px] font-mono border border-[#00F0FF]/40 bg-[#00F0FF]/10 text-[#00F0FF]">
          ${badgeText}
        </span>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
        <div class="rounded-xl bg-[#0B0C10] border border-white/10 p-3.5">
          <span class="text-xs font-mono text-slate-400 block">1 USD → UAH</span>
          <span class="text-xl font-mono font-bold text-white mt-1 block">${rates.usd.toFixed(2)} ₴</span>
        </div>

        <div class="rounded-xl bg-[#0B0C10] border border-white/10 p-3.5">
          <span class="text-xs font-mono text-slate-400 block">100 JPY → UAH</span>
          <span class="text-xl font-mono font-bold text-white mt-1 block">${rates.jpyPer100.toFixed(2)} ₴</span>
        </div>

        <div class="rounded-xl bg-[#0B0C10] border border-white/10 p-3.5">
          <span class="text-xs font-mono text-slate-400 block">Kasane Teto AI ($89) / Miku ($160)</span>
          <span class="text-sm font-mono font-semibold text-[#00F0FF] mt-1.5 block">
            ~${tetoAiUah.toLocaleString('uk-UA')} ₴ / ~${mikuV4xUah.toLocaleString('uk-UA')} ₴
          </span>
        </div>
      </div>
    `;

    document.dispatchEvent(
      new CustomEvent('vocamatch:rates-updated', { detail: window.VocaMatch.nbuRates })
    );
  }

  async function loadNbuRates() {
    renderNbuWidget(FALLBACK_RATES);

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);
      const res = await fetch(NBU_API_URL, { signal: controller.signal });
      clearTimeout(timeoutId);

      if (!res.ok) return;
      const data = await res.json();
      if (!Array.isArray(data)) return;

      const usdItem = data.find((item) => item.cc === 'USD');
      const jpyItem = data.find((item) => item.cc === 'JPY');

      const usdRate = Number(usdItem?.rate);
      const jpyRate = Number(jpyItem?.rate);

      if (Number.isFinite(usdRate) && usdRate > 0) {
        const jpyPer100 =
          Number.isFinite(jpyRate) && jpyRate > 0
            ? Number((jpyRate * 100).toFixed(2))
            : FALLBACK_RATES.jpyPer100;

        renderNbuWidget({
          usd: Number(usdRate.toFixed(2)),
          jpyPer100,
          source: 'nbu'
        });
      }
    } catch {
      // Залишаємо fallback-курс без помилок у консолі
    }
  }

  // =========================================================================
  // 2. Модальне вікно успішного надсилання форми
  // =========================================================================

  let lastFocusedElement = null;

  function ensureSuccessModal() {
    let modal = document.getElementById('vocamatch-form-modal');
    if (modal) return modal;

    modal = document.createElement('div');
    modal.id = 'vocamatch-form-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'vocamatch-modal-title');
    modal.className =
      'hidden fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm';

    modal.innerHTML = `
      <div class="w-full max-w-md rounded-2xl bg-[#12141D] border border-[#00F0FF]/50 p-6 shadow-2xl space-y-4">
        <div class="flex items-start justify-between gap-3">
          <div>
            <span class="text-xs font-mono uppercase tracking-wider text-[#00F0FF]">Підтвердження</span>
            <h3 id="vocamatch-modal-title" class="text-xl font-bold text-white mt-1">
              Запит успішно надіслано!
            </h3>
          </div>
          <button
            type="button"
            id="vocamatch-modal-close-top"
            aria-label="Закрити вікно"
            class="min-w-[48px] min-h-[48px] flex items-center justify-center rounded-xl border border-white/15 text-slate-300 hover:text-white hover:border-white/40 cursor-pointer"
          >
            ✕
          </button>
        </div>

        <p id="vocamatch-modal-summary" class="text-sm text-slate-200 leading-relaxed"></p>

        <div class="pt-2 flex justify-end">
          <button
            type="button"
            id="vocamatch-modal-ok"
            class="min-h-[48px] px-6 py-2.5 rounded-xl bg-[#FF007A] hover:bg-[#ff1a8c] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Чудово, зрозуміло
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    const closeModal = () => {
      modal.classList.add('hidden');
      if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
        lastFocusedElement.focus();
      }
    };

    modal.addEventListener('click', (e) => {
      if (
        e.target === modal ||
        e.target.closest('#vocamatch-modal-close-top') ||
        e.target.closest('#vocamatch-modal-ok')
      ) {
        closeModal();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
        closeModal();
      }
    });

    return modal;
  }

  function openSuccessModal(summaryText) {
    lastFocusedElement = document.activeElement;
    const modal = ensureSuccessModal();
    const summaryEl = document.getElementById('vocamatch-modal-summary');
    if (summaryEl) summaryEl.textContent = summaryText;

    modal.classList.remove('hidden');
    const okBtn = document.getElementById('vocamatch-modal-ok');
    okBtn?.focus();
  }

  // =========================================================================
  // 3. Валідація форми зворотного зв'язку / запиту войсбанку
  // =========================================================================

  function ensureFeedbackForm() {
    const section = document.getElementById('contact');
    if (!section) return null;

    let form = section.querySelector('form');
    if (form) return form;

    const container = section.querySelector('.max-w-7xl') || section;
    const wrap = document.createElement('div');
    wrap.className = 'rounded-2xl bg-[#12141D] border border-white/10 p-6 max-w-2xl';
    wrap.innerHTML = `
      <form id="vocamatch-feedback-form" novalidate class="space-y-4">
        <div class="hidden" aria-hidden="true">
          <label for="fb-company">Company</label>
          <input type="text" id="fb-company" name="company" tabindex="-1" autocomplete="off" />
        </div>

        <div>
          <label for="fb-name" class="block text-sm font-medium text-slate-200 mb-1">Ваше ім'я *</label>
          <input
            type="text"
            id="fb-name"
            name="name"
            placeholder="Олена Коваль"
            class="w-full min-h-[48px] rounded-xl bg-[#0B0C10] border border-white/15 px-4 py-2.5 text-sm text-white focus:border-[#00F0FF] focus:outline-none"
          />
          <p data-error-for="fb-name" role="alert" class="hidden mt-1.5 text-xs text-red-400 font-medium"></p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label for="fb-phone" class="block text-sm font-medium text-slate-200 mb-1">Телефон (+380) *</label>
            <input
              type="tel"
              id="fb-phone"
              name="phone"
              placeholder="+380 (67) 123-45-67"
              class="w-full min-h-[48px] rounded-xl bg-[#0B0C10] border border-white/15 px-4 py-2.5 text-sm text-white font-mono focus:border-[#00F0FF] focus:outline-none"
            />
            <p data-error-for="fb-phone" role="alert" class="hidden mt-1.5 text-xs text-red-400 font-medium"></p>
          </div>

          <div>
            <label for="fb-email" class="block text-sm font-medium text-slate-200 mb-1">Email *</label>
            <input
              type="email"
              id="fb-email"
              name="email"
              placeholder="producer@example.com"
              class="w-full min-h-[48px] rounded-xl bg-[#0B0C10] border border-white/15 px-4 py-2.5 text-sm text-white focus:border-[#00F0FF] focus:outline-none"
            />
            <p data-error-for="fb-email" role="alert" class="hidden mt-1.5 text-xs text-red-400 font-medium"></p>
          </div>
        </div>

        <div>
          <label for="fb-message" class="block text-sm font-medium text-slate-200 mb-1">
            Який войсбанк, мову або жанр додати? *
          </label>
          <textarea
            id="fb-message"
            name="message"
            rows="3"
            placeholder="Наприклад: україномовний UTAU-банк або Kasane Teto для synth-pop..."
            class="w-full rounded-xl bg-[#0B0C10] border border-white/15 px-4 py-2.5 text-sm text-white focus:border-[#00F0FF] focus:outline-none"
          ></textarea>
          <p data-error-for="fb-message" role="alert" class="hidden mt-1.5 text-xs text-red-400 font-medium"></p>
        </div>

        <div>
          <label class="flex items-start gap-3 cursor-pointer min-h-[48px] pt-1">
            <input type="checkbox" id="fb-consent" name="consent" class="mt-1 w-4 h-4 accent-[#FF007A]" />
            <span class="text-xs text-slate-300">
              Я погоджуюся на обробку вказаних контактних даних для отримання відповіді щодо мого запиту.
            </span>
          </label>
          <p data-error-for="fb-consent" role="alert" class="hidden mt-1 text-xs text-red-400 font-medium"></p>
        </div>

        <button
          type="submit"
          class="min-h-[48px] px-6 py-3 rounded-xl bg-[#FF007A] hover:bg-[#ff1a8c] text-white text-sm font-semibold transition-colors cursor-pointer"
        >
          Надіслати запит
        </button>
      </form>
    `;

    container.appendChild(wrap);
    return wrap.querySelector('form');
  }

  function findErrorElement(form, field) {
    if (!field) return null;
    if (field.id) {
      const byAttr = form.querySelector(`[data-error-for="${field.id}"]`);
      if (byAttr) return byAttr;
    }
    const parent = field.closest('div') || field.parentElement;
    return parent?.querySelector('[role="alert"], .field-error, [data-error]') || null;
  }

  function setFieldState(form, field, errorMsg) {
    if (!field) return;
    const errEl = findErrorElement(form, field);

    if (field.type === 'checkbox') {
      field.setAttribute('aria-invalid', String(Boolean(errorMsg)));
    } else {
      field.classList.toggle('border-red-500', Boolean(errorMsg));
      field.classList.toggle('ring-2', Boolean(errorMsg));
      field.classList.toggle('ring-red-500/40', Boolean(errorMsg));
      field.classList.toggle('border-[#00F0FF]', !errorMsg && Boolean(field.value.trim()));
      field.setAttribute('aria-invalid', String(Boolean(errorMsg)));
    }

    if (errEl) {
      if (errorMsg) {
        errEl.textContent = errorMsg;
        errEl.classList.remove('hidden');
      } else {
        errEl.textContent = '';
        errEl.classList.add('hidden');
      }
    }
  }

  function getFieldGroups(form) {
    const elements = [...form.elements];
    const nameField =
      form.querySelector('#fb-name, [name="name"], [name="fullName"], [type="text"]:not([tabindex="-1"])') ||
      null;
    const phoneField =
      form.querySelector('#fb-phone, [type="tel"], [name*="phone"], [name*="tel"]') || null;
    const emailField =
      form.querySelector('#fb-email, [type="email"], [name*="email"]') || null;
    const messageField =
      form.querySelector('#fb-message, textarea, [name*="message"], [name*="voicebank"]') || null;
    const consentField =
      form.querySelector('#fb-consent, [type="checkbox"]') || null;
    const honeypotField =
      form.querySelector('#fb-company, [name="company"], [name="honeypot"], [tabindex="-1"]') || null;

    return { nameField, phoneField, emailField, messageField, consentField, honeypotField, elements };
  }

  function validateField(form, field, groups) {
    if (!field) return '';

    if (field === groups.nameField) {
      const val = field.value.trim();
      if (!val) return "Вкажіть ваше ім'я (мінімум 2 літери).";
      if (val.length < 2) return "Ім'я має містити щонайменше 2 символи.";
      if (!/^[A-Za-zА-Яа-яІіЇїЄєҐґ'’\-\s]+$/.test(val)) {
        return "Ім'я може містити лише літери, пробіли та дефіс.";
      }
      return '';
    }

    if (field === groups.phoneField) {
      const val = field.value.trim();
      if (!val) return 'Вкажіть номер телефону у форматі +380 (XX) XXX-XX-XX.';
      if (!UA_PHONE_REGEX.test(val)) {
        return 'Невірний формат номера. Використовуйте формат +380 (XX) XXX-XX-XX або +380XXXXXXXXX.';
      }
      return '';
    }

    if (field === groups.emailField) {
      const val = field.value.trim();
      if (!val) return 'Вкажіть електронну пошту (name@domain.tld).';
      if (!EMAIL_REGEX.test(val)) {
        return 'Некоректна адреса email. Перевірте формат name@domain.tld.';
      }
      return '';
    }

    if (field === groups.messageField) {
      const val = field.value.trim();
      if (!val) return 'Опишіть бажаний войсбанк, мову або жанр (мінімум 5 символів).';
      if (val.length < 5) return 'Запит занадто короткий — додайте щонайменше 5 символів.';
      return '';
    }

    if (field === groups.consentField) {
      if (!field.checked) {
        return 'Підтвердіть згоду на обробку контактних даних.';
      }
      return '';
    }

    return '';
  }

  function resetFormValidation(form, groups) {
    form.reset();
    [groups.nameField, groups.phoneField, groups.emailField, groups.messageField, groups.consentField].forEach(
      (field) => {
        if (!field) return;
        field.classList.remove('border-red-500', 'ring-2', 'ring-red-500/40', 'border-[#00F0FF]');
        field.removeAttribute('aria-invalid');
        const errEl = findErrorElement(form, field);
        if (errEl) {
          errEl.textContent = '';
          errEl.classList.add('hidden');
        }
      }
    );
  }

  function initFeedbackForm() {
    const form = ensureFeedbackForm();
    if (!form) return;

    form.setAttribute('novalidate', 'true');
    const groups = getFieldGroups(form);
    const watchedFields = [
      groups.nameField,
      groups.phoneField,
      groups.emailField,
      groups.messageField,
      groups.consentField
    ].filter(Boolean);

    watchedFields.forEach((field) => {
      const evtName = field.type === 'checkbox' ? 'change' : 'input';
      field.addEventListener(evtName, () => {
        const err = validateField(form, field, groups);
        setFieldState(form, field, err);
      });
      field.addEventListener('blur', () => {
        const err = validateField(form, field, groups);
        setFieldState(form, field, err);
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      // Перевірка honeypot-поля проти ботів
      if (groups.honeypotField && groups.honeypotField.value.trim() !== '') {
        return;
      }

      let firstInvalidField = null;
      let hasErrors = false;

      watchedFields.forEach((field) => {
        const err = validateField(form, field, groups);
        setFieldState(form, field, err);
        if (err) {
          hasErrors = true;
          if (!firstInvalidField) firstInvalidField = field;
        }
      });

      if (hasErrors) {
        firstInvalidField?.focus();
        return;
      }

      const senderName = groups.nameField?.value.trim() || 'Користувачу';
      const senderEmail = groups.emailField?.value.trim() || '';

      resetFormValidation(form, groups);
      openSuccessModal(
        `Дякуємо, ${senderName}! Ваш запит зареєстровано. Ми перевіримо ліцензію та зв’яжемося з вами за адресою ${senderEmail}.`
      );
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    loadNbuRates();
    initFeedbackForm();
  });
})();