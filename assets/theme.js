/* Purple Cards theme behaviour: route bridge, cart bridge, filters, quantity and motion. */
(function () {
  'use strict';

  function readForm(form) {
    var out = {};
    var data = new FormData(form);
    data.forEach(function (value, key) { out[key] = value; });
    return out;
  }

  function toast(message, tone) {
    if (window.Koun && typeof window.Koun.toast === 'function') {
      window.Koun.toast(message, tone || 'success');
      return;
    }
    var el = document.querySelector('[data-koun-toast]');
    if (!el) {
      el = document.createElement('div');
      el.className = 'koun-toast';
      el.setAttribute('data-koun-toast', '');
      el.setAttribute('role', 'status');
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.add('is-visible');
    clearTimeout(el._kounTimer);
    el._kounTimer = setTimeout(function () { el.classList.remove('is-visible'); }, 2200);
  }

  function samePathTarget(anchor) {
    var href = anchor.getAttribute('href') || '';
    if (!href || href.charAt(0) === '#') return null;
    if (/^(mailto:|tel:|sms:|whatsapp:|javascript:)/i.test(href)) return null;
    if (anchor.target && anchor.target !== '_self') return null;
    if (href.charAt(0) === '/') return { internal: true, href: href };
    if (/^https?:\/\//i.test(href)) {
      try {
        var url = new URL(href);
        if (url.origin === window.location.origin) {
          return { internal: true, href: url.pathname + url.search + url.hash };
        }
      } catch (e) { return null; }
      return { internal: false, href: href };
    }
    return null;
  }

  function quantityNear(trigger) {
    var scope = trigger.closest('.koun-pdp, .koun-card, form') || document;
    var input = scope.querySelector('[name="quantity"]');
    var value = input ? parseInt(input.value, 10) : 1;
    return Math.max(1, isNaN(value) ? 1 : value);
  }

  function setLoading(button, isLoading) {
    if (!button) return;
    if (isLoading) {
      button.dataset.kounLabel = button.textContent;
      button.textContent = document.documentElement.dir === 'rtl' ? 'جار الإضافة...' : 'Adding...';
      button.disabled = true;
    } else {
      if (button.dataset.kounLabel) button.textContent = button.dataset.kounLabel;
      button.disabled = false;
    }
  }

  function initFilters() {
    document.querySelectorAll('[data-koun-filter-bar]').forEach(function (bar) {
      bar.addEventListener('click', function (event) {
        var chip = event.target.closest('[data-category]');
        if (!chip) return;
        event.preventDefault();
        var category = chip.dataset.category;
        var section = chip.closest('.koun-section') || document;
        var cards = section.querySelectorAll('[data-koun-product-card]');
        var visible = 0;
        bar.querySelectorAll('[data-category]').forEach(function (item) { item.classList.toggle('is-active', item === chip); });
        cards.forEach(function (card) {
          var show = category === 'all' || card.dataset.category === category;
          card.classList.toggle('is-hidden', !show);
          if (show) visible += 1;
        });
        var empty = section.querySelector('[data-koun-filter-empty]');
        if (empty) empty.hidden = visible !== 0;
      });
    });
  }

  function initSteppers() {
    document.querySelectorAll('[data-koun-stepper]').forEach(function (stepper) {
      stepper.addEventListener('click', function (event) {
        var button = event.target.closest('[data-step]');
        if (!button) return;
        var input = stepper.querySelector('input');
        var next = Math.max(1, (parseInt(input.value, 10) || 1) + parseInt(button.dataset.step, 10));
        input.value = next;
        input.dispatchEvent(new Event('change', { bubbles: true }));
      });
    });
  }

  document.addEventListener('click', function (event) {
    if (event.defaultPrevented) return;

    var trigger = event.target.closest('[data-koun-action]');
    if (trigger && trigger.dataset.kounHandled !== '1') {
      var action = trigger.dataset.kounAction;
      var productId = trigger.dataset.productId || '';

      if (action === 'add-to-cart') {
        event.preventDefault();
        var qty = quantityNear(trigger);
        setLoading(trigger, true);
        try {
          if (window.Koun && window.Koun.cart && typeof window.Koun.cart.add === 'function') {
            window.Koun.cart.add(productId, qty);
          }
          toast(document.documentElement.dir === 'rtl' ? 'تمت الإضافة إلى السلة' : 'Added to cart', 'success');
        } finally {
          setTimeout(function () { setLoading(trigger, false); }, 450);
        }
        return;
      }

      if (action === 'remove-from-cart') {
        event.preventDefault();
        if (window.Koun && window.Koun.cart && typeof window.Koun.cart.remove === 'function') {
          window.Koun.cart.remove(productId);
        }
        toast(document.documentElement.dir === 'rtl' ? 'تمت الإزالة من السلة' : 'Removed from cart', 'info');
        return;
      }
    }

    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    var anchor = event.target.closest('a[href]');
    if (!anchor || !window.Koun || !window.Koun.navigate) return;

    var target = samePathTarget(anchor);
    if (!target) return;

    event.preventDefault();
    if (target.internal) window.Koun.navigate.to(target.href);
    else window.Koun.navigate.external(target.href);
  });

  document.addEventListener('submit', function (event) {
    var form = event.target.closest('form[data-koun-action]');
    if (!form) return;
    var action = form.dataset.kounAction;
    var known = ['checkout-submit', 'login', 'signup', 'forgot-password'];

    event.preventDefault();
    if (known.indexOf(action) === -1) {
      toast(document.documentElement.dir === 'rtl' ? 'هذه الميزة غير متاحة بعد على هذا التصميم.' : 'This feature is not available on this design yet.', 'info');
      return;
    }

    var fields = readForm(form);
    if (!window.Koun) {
      toast(document.documentElement.dir === 'rtl' ? 'تم استلام البيانات' : 'Details received', 'success');
      return;
    }

    if (action === 'checkout-submit' && window.Koun.checkout) {
      window.Koun.checkout.submit(fields);
    } else if (action === 'login' && window.Koun.auth) {
      window.Koun.auth.login(fields.email, fields.password);
    } else if (action === 'signup' && window.Koun.auth) {
      window.Koun.auth.signup({ fullName: fields.fullName, email: fields.email, password: fields.password, phone: fields.phone });
    } else if (action === 'forgot-password' && window.Koun.auth) {
      window.Koun.auth.forgotPassword(fields.email);
    }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { initFilters(); initSteppers(); });
  } else {
    initFilters();
    initSteppers();
  }
})();
