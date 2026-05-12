(function initTheme() {
  var saved = localStorage.getItem('theme') || 'dark';
  document.documentElement.setAttribute('data-theme', saved);
})();

document.addEventListener('DOMContentLoaded', function () {
  var themeToggle  = document.getElementById('theme-toggle');
  var menuToggle   = document.getElementById('menu-toggle');
  var mobileMenu   = document.getElementById('mobile-menu');
  var uptimeEl     = document.getElementById('uptime-value');
  var contactForm  = document.getElementById('contact-form');
  var modalOverlay = document.getElementById('modal-overlay');
  var modalClose   = document.getElementById('modal-close');

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    themeToggle.textContent = theme === 'dark' ? '[claro]' : '[escuro]';
  }

  applyTheme(localStorage.getItem('theme') || 'dark');

  themeToggle.addEventListener('click', function () {
    var current = document.documentElement.getAttribute('data-theme');
    var next    = current === 'dark' ? 'light' : 'dark';
    localStorage.setItem('theme', next);
    applyTheme(next);
  });

  menuToggle.addEventListener('click', function () {
    var isOpen = mobileMenu.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', isOpen);
    menuToggle.textContent = isOpen ? '[x]' : '[menu]';
  });

  mobileMenu.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () {
      mobileMenu.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', false);
      menuToggle.textContent = '[menu]';
    });
  });

  var sections = document.querySelectorAll('section[id]');
  var navLinks = document.querySelectorAll('.nav-links a[href^="#"]');

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        navLinks.forEach(function (link) {
          link.classList.remove('active');
          if (link.getAttribute('href') === '#' + entry.target.id) {
            link.classList.add('active');
          }
        });
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });

  sections.forEach(function (s) { observer.observe(s); });

  var yearEl = document.getElementById('footer-year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  var DEV_SINCE = new Date('2025-01-01T00:00:00');

  function formatUptime() {
    var diff    = Date.now() - DEV_SINCE.getTime();
    var days    = Math.floor(diff / 86400000);
    var hours   = Math.floor((diff % 86400000) / 3600000);
    var minutes = Math.floor((diff % 3600000) / 60000);
    var seconds = Math.floor((diff % 60000) / 1000);
    return '<span>' + days + '</span><span class="label">d </span>' +
           '<span>' + hours + '</span><span class="label">h </span>' +
           '<span>' + minutes + '</span><span class="label">m </span>' +
           '<span>' + seconds + '</span><span class="label">s</span>';
  }

  if (uptimeEl) {
    uptimeEl.innerHTML = formatUptime();
    setInterval(function () { uptimeEl.innerHTML = formatUptime(); }, 1000);
  }

  document.querySelectorAll('.exp-toggle').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item   = btn.closest('.exp-item');
      var body   = item.querySelector('.exp-body');
      var icon   = btn.querySelector('.exp-icon');
      var isOpen = item.classList.toggle('open');
      body.style.maxHeight = isOpen ? body.scrollHeight + 'px' : '0';
      icon.textContent     = isOpen ? '[-]' : '[+]';
      btn.setAttribute('aria-expanded', isOpen);
    });
  });

  var filterBtns  = document.querySelectorAll('.filter-btn');
  var stackGroups = document.querySelectorAll('.stack-group');

  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var category = btn.dataset.category;
      filterBtns.forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      stackGroups.forEach(function (group) {
        group.style.display =
          (category === 'all' || group.dataset.category === category) ? 'flex' : 'none';
      });
    });
  });

  function validateField(input, message) {
    var group = input.closest('.form-group');
    var errEl = group.querySelector('.error-msg');
    var value = input.value.trim();

    if (!value) {
      errEl.textContent = message || 'Este campo é obrigatório.';
      group.classList.add('has-error');
      return false;
    }

    if (input.type === 'email') {
      var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) {
        errEl.textContent = 'Informe um e-mail válido (ex: usuario@dominio.com).';
        group.classList.add('has-error');
        return false;
      }
    }

    group.classList.remove('has-error');
    return true;
  }

  if (contactForm) {
    contactForm.querySelectorAll('input, textarea').forEach(function (el) {
      el.addEventListener('input', function () {
        el.closest('.form-group').classList.remove('has-error');
      });
    });

    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();

      var nameInput    = document.getElementById('name');
      var emailInput   = document.getElementById('email');
      var messageInput = document.getElementById('message');

      var ok = [
        validateField(nameInput,    'Por favor, informe seu nome.'),
        validateField(emailInput,   'Por favor, informe seu e-mail.'),
        validateField(messageInput, 'Por favor, escreva uma mensagem.'),
      ].every(Boolean);

      if (!ok) return;

      contactForm.reset();
      document.querySelectorAll('.form-group').forEach(function (g) {
        g.classList.remove('has-error');
      });

      modalOverlay.classList.add('open');
    });
  }

  if (modalClose) {
    modalClose.addEventListener('click', function () {
      modalOverlay.classList.remove('open');
    });
  }

  if (modalOverlay) {
    modalOverlay.addEventListener('click', function (e) {
      if (e.target === modalOverlay) modalOverlay.classList.remove('open');
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modalOverlay && modalOverlay.classList.contains('open')) {
      modalOverlay.classList.remove('open');
    }
  });
});
