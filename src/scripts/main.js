(function () {
  'use strict';

  var root = document.documentElement;

  /* ---------- mobile menu ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var menu = document.getElementById('menu');
  function closeMenu() {
    menu.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  }
  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      var open = menu.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('click', function (event) {
      if (menu.classList.contains('open') && !menu.contains(event.target) && !toggle.contains(event.target)) closeMenu();
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && menu.classList.contains('open')) { closeMenu(); toggle.focus(); }
    });
  }

  /* ---------- light / dark theme ---------- */
  var themeButton = document.querySelector('.theme-toggle');
  var systemDark = window.matchMedia('(prefers-color-scheme: dark)');
  function isDark() {
    var chosen = root.getAttribute('data-theme');
    return chosen ? chosen === 'dark' : systemDark.matches;
  }
  function syncThemeButton() {
    if (!themeButton) return;
    var dark = isDark();
    themeButton.setAttribute('aria-pressed', String(dark));
    themeButton.setAttribute('aria-label', dark ? 'Light theme' : 'Dark theme');
  }
  if (themeButton) {
    themeButton.addEventListener('click', function () {
      var next = isDark() ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (error) { /* storage unavailable: keep it for this page only */ }
      syncThemeButton();
    });
    systemDark.addEventListener('change', syncThemeButton);
    syncThemeButton();
  }

  /* ---------- newsletter sign-up ---------- */
  var form = document.getElementById('signupform');
  if (form) {
    var message = document.getElementById('form-msg');
    var sendButton = document.getElementById('sendbtn');
    var summary = document.getElementById('form-summary');
    var emailInput = form.elements.email;
    var errorText = document.getElementById('err-email');
    var EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
    var say = function (text, kind) {
      message.textContent = text;
      message.className = 'form-msg ' + (kind || '');
    };
    var checkEmail = function () {
      var value = emailInput.value.trim();
      if (!value) return 'Please enter your e-mail address.';
      return EMAIL_RE.test(value) ? '' : 'Please enter a valid e-mail address, e.g. name@example.com.';
    };
    var setEmailState = function (text) {
      emailInput.setAttribute('aria-invalid', text ? 'true' : 'false');
      errorText.textContent = text;
      errorText.hidden = !text;
    };
    emailInput.addEventListener('input', function () {
      if (emailInput.getAttribute('aria-invalid') === 'true') setEmailState(checkEmail());
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var problem = checkEmail();
      setEmailState(problem);
      if (problem) {
        summary.innerHTML = '';
        var heading = document.createElement('strong');
        heading.textContent = 'There is 1 field that needs attention:';
        var list = document.createElement('ul');
        var item = document.createElement('li');
        var link = document.createElement('a');
        link.href = '#f-email';
        link.textContent = problem;
        link.addEventListener('click', function (clickEvent) { clickEvent.preventDefault(); emailInput.focus(); });
        item.appendChild(link);
        list.appendChild(item);
        summary.appendChild(heading);
        summary.appendChild(list);
        summary.hidden = false;
        summary.focus();
        return;
      }
      summary.hidden = true;
      // Turnstile fills this hidden field once it has checked the visitor.
      var token = form.elements.turnstile ? form.elements.turnstile.value : '';
      if (!token) {
        say('The spam check below the form is not ready yet. Wait a moment and try again.', 'err');
        return;
      }
      sendButton.disabled = true;
      say('Signing you up…');
      fetch('/api/sign-up', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailInput.value.trim(), turnstile: token, website: form.elements.website.value })
      }).then(function (response) {
        if (!response.ok) throw new Error('HTTP ' + response.status);
        form.reset();
        say('Thank you for signing up!', 'ok');
      }).catch(function () {
        say('Something went wrong whilst signing up, please try again later.', 'err');
      }).then(function () {
        sendButton.disabled = false;
        // A Turnstile token works only once: get a fresh one for the next attempt.
        if (window.turnstile) window.turnstile.reset();
      });
    });
  }
})();
