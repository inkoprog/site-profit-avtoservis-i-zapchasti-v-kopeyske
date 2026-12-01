(() => {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js');

  /* меню */
  var burger = document.querySelector('.burger');
  var nav = document.getElementById('site-nav');

  function setMenu(open) {
    if (!burger || !nav) return;
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    nav.classList.toggle('is-open', open);
  }

  if (burger && nav) {
    burger.addEventListener('click', function () {
      setMenu(burger.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        burger.focus();
      }
    });
    window.matchMedia('(min-width: 1024px)').addEventListener('change', function (e) {
      if (e.matches) setMenu(false);
    });
  }

  /* вкладки услуг */
  var tabsRoot = document.querySelector('[data-tabs]');
  if (tabsRoot) {
    var tabs = Array.prototype.slice.call(tabsRoot.querySelectorAll('[role="tab"]'));

    var activateTab = function (tab, focus) {
      tabs.forEach(function (t) {
        var selected = t === tab;
        t.setAttribute('aria-selected', String(selected));
        t.tabIndex = selected ? 0 : -1;
        var panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !selected;
      });
      if (focus) tab.focus();
      tab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    };

    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { activateTab(tab, false); });
      tab.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
        else if (e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === 'Home') next = tabs[0];
        else if (e.key === 'End') next = tabs[tabs.length - 1];
        if (next) {
          e.preventDefault();
          activateTab(next, true);
        }
      });
    });
  }

  /* галерея */
  var spot = document.querySelector('[data-spotlight]');
  if (spot) {
    var stageImg = spot.querySelector('.spotlight__img');
    var captionText = spot.querySelector('.spotlight__text');
    var counter = spot.querySelector('.spotlight__count');
    var thumbs = Array.prototype.slice.call(spot.querySelectorAll('.thumb'));
    var current = 0;

    var show = function (index) {
      var btn = thumbs[index];
      if (!btn) return;
      current = index;
      thumbs.forEach(function (t, i) {
        var on = i === index;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-current', String(on));
      });
      var full = btn.getAttribute('data-full');
      var caption = btn.getAttribute('data-caption');
      stageImg.classList.add('is-swapping');
      var loader = new Image();
      var apply = function () {
        stageImg.src = full;
        stageImg.alt = caption;
        stageImg.classList.remove('is-swapping');
      };
      loader.onload = apply;
      loader.onerror = apply;
      loader.src = full;
      captionText.textContent = caption;
      counter.textContent = (index + 1) + ' / ' + thumbs.length;
    };

    thumbs.forEach(function (btn, i) {
      btn.addEventListener('click', function () { show(i); });
      btn.addEventListener('keydown', function (e) {
        var target = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') target = (i + 1) % thumbs.length;
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') target = (i - 1 + thumbs.length) % thumbs.length;
        else if (e.key === 'Home') target = 0;
        else if (e.key === 'End') target = thumbs.length - 1;
        if (target !== null) {
          e.preventDefault();
          show(target);
          thumbs[target].focus();
        }
      });
    });
  }

  /* появление секций */
  var revealEls = document.querySelectorAll('.reveal');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* форма записи */
  var form = document.getElementById('booking-form');
  if (form) {
    var status = document.getElementById('form-status');

    var setError = function (field, message) {
      var wrap = field.closest('.field');
      var out = document.getElementById('err-' + field.name);
      if (wrap) wrap.classList.toggle('has-error', Boolean(message));
      if (out) out.textContent = message || '';
      field.setAttribute('aria-invalid', message ? 'true' : 'false');
      if (out) field.setAttribute('aria-describedby', out.id);
    };

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.elements.name;
      var phone = form.elements.phone;
      var car = form.elements.car;
      var message = form.elements.message;
      var valid = true;

      if (!name.value.trim()) {
        setError(name, 'Укажите, как к вам обращаться');
        valid = false;
      } else {
        setError(name, '');
      }

      var digits = phone.value.replace(/\D/g, '');
      if (digits.length < 10) {
        setError(phone, 'Введите номер телефона полностью');
        valid = false;
      } else {
        setError(phone, '');
      }

      if (!valid) {
        status.textContent = '';
        var firstBad = form.querySelector('[aria-invalid="true"]');
        if (firstBad) firstBad.focus();
        return;
      }

      var lines = [
        'Имя: ' + name.value.trim(),
        'Телефон: ' + phone.value.trim(),
        'Автомобиль: ' + (car.value.trim() || 'не указан'),
        'Что нужно сделать: ' + (message.value.trim() || 'не указано')
      ];
      var href = 'mailto:avtoservis.profit@gmail.com'
        + '?subject=' + encodeURIComponent('Запись в сервис Профит')
        + '&body=' + encodeURIComponent(lines.join('\n'));

      status.textContent = 'Открываем почтовую программу. Если письмо не открылось, позвоните +7 995 474-19-19 или напишите в Telegram.';
      window.location.href = href;
    });
  }
})();
