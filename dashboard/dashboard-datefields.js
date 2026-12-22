/* Dashboard date/month fields — one clean Arabic frame.
   Wraps each native <input type="date|month"> with an Arabic display
   overlay. The native input stays in the DOM (transparent, on top) so
   its value, name, required/min/max, form submission and change/input
   events behave exactly as before; only what the eye sees changes.
   A MutationObserver enhances fields rendered later by dashboard.js. */
(function () {
  'use strict';

  var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
    'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var WEEKDAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

  function arabicDigits(text) {
    return String(text).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; });
  }

  function displayText(input) {
    var value = input.value || '';
    if (input.type === 'month') {
      var m = /^(\d{4})-(\d{2})$/.exec(value);
      if (!m) return 'اختاري الشهر';
      return MONTHS[Number(m[2]) - 1] + ' ' + arabicDigits(m[1]);
    }
    var d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (!d) return 'اختاري التاريخ';
    var date = new Date(Number(d[1]), Number(d[2]) - 1, Number(d[3]));
    return WEEKDAYS[date.getDay()] + '، ' + arabicDigits(Number(d[3])) + ' ' +
      MONTHS[Number(d[2]) - 1] + ' ' + arabicDigits(d[1]);
  }

  function sync(input) {
    var wrap = input.parentElement;
    if (!wrap || !wrap.classList.contains('date-field')) return;
    var display = wrap.querySelector('.date-field-display');
    if (display) display.textContent = displayText(input);
    wrap.classList.toggle('date-field-empty', !input.value);
    wrap.setAttribute('aria-label', displayText(input));
  }

  function enhance(input) {
    if (input.dataset.dateFieldEnhanced) { sync(input); return; }
    if (!input.parentNode) return;
    input.dataset.dateFieldEnhanced = '1';

    var wrap = document.createElement('span');
    wrap.className = 'date-field';
    var icon = document.createElement('i');
    icon.className = 'fa-solid fa-calendar-day date-field-icon';
    icon.setAttribute('aria-hidden', 'true');
    var display = document.createElement('span');
    display.className = 'date-field-display';
    display.setAttribute('aria-hidden', 'true');

    input.parentNode.insertBefore(wrap, input);
    wrap.appendChild(icon);
    wrap.appendChild(display);
    wrap.appendChild(input);
    input.classList.add('date-field-input');

    /* Keep the Arabic label in step with programmatic value changes
       (dashboard.js re-renders most fields, but some are set in place). */
    input.addEventListener('input', function () { sync(input); });
    input.addEventListener('change', function () { sync(input); });

    /* Clicking anywhere on the frame opens the native picker where the
       browser supports it; otherwise the transparent input still takes
       focus and keyboard entry as usual. */
    wrap.addEventListener('click', function () {
      if (typeof input.showPicker === 'function') {
        try { input.showPicker(); } catch (err) { input.focus(); }
      }
    });

    sync(input);
  }

  function scan(root) {
    if (!root || root.nodeType !== 1) return;
    if (root.matches && root.matches('input[type="date"], input[type="month"]')) enhance(root);
    if (root.querySelectorAll) {
      root.querySelectorAll('input[type="date"], input[type="month"]').forEach(enhance);
    }
  }

  function start() {
    scan(document.body);
    var observer = new MutationObserver(function (mutations) {
      mutations.forEach(function (mutation) {
        mutation.addedNodes.forEach(scan);
        /* A re-render can also reset an existing input's value attribute. */
        if (mutation.type === 'attributes' &&
            mutation.target.matches &&
            mutation.target.matches('input[type="date"], input[type="month"]')) {
          sync(mutation.target);
        }
      });
    });
    observer.observe(document.body, {
      childList: true, subtree: true, attributes: true, attributeFilter: ['value']
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
