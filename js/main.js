/**
 * main.js
 * Handles navigation state, mobile drawer, scroll progress, back-to-top,
 * achievements filter tabs, placeholder notifications, clipboard copy, and
 * honest static mailto contact form handling.
 */
(function () {
  'use strict';

  const TARGET_EMAIL = 'javvajibhargavram@gmail.com';
  let toastTimer = null;

  /* --------------------------------------------------------------------------
     Toast Utility
     -------------------------------------------------------------------------- */
  function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;

    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 3400);
  }

  /* --------------------------------------------------------------------------
     Header Scroll State, Scroll Progress & Back-to-Top
     -------------------------------------------------------------------------- */
  function initScrollChrome() {
    const header = document.getElementById('site-header');
    const progressBar = document.getElementById('scroll-progress');
    const backToTop = document.getElementById('back-to-top');

    let ticking = false;
    function onScroll() {
      const scrollY = window.scrollY || window.pageYOffset;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;

      if (header) {
        header.classList.toggle('is-scrolled', scrollY > 18);
      }
      if (progressBar) {
        progressBar.style.width = `${(ratio * 100).toFixed(2)}%`;
      }
      if (backToTop) {
        backToTop.hidden = scrollY < 420;
      }
      ticking = false;
    }

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          window.requestAnimationFrame(onScroll);
          ticking = true;
        }
      },
      { passive: true }
    );

    if (backToTop) {
      backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    onScroll();
  }

  /* --------------------------------------------------------------------------
     Active Navigation Indicator
     -------------------------------------------------------------------------- */
  function initActiveNavigation() {
    const sections = Array.from(document.querySelectorAll('main section[id]'));
    const navLinks = Array.from(document.querySelectorAll('.nav-link, .mobile-nav-link'));
    if (!sections.length || !navLinks.length) return;

    function setActive(sectionId) {
      navLinks.forEach((link) => {
        const href = link.getAttribute('href');
        link.classList.toggle('is-active', href === `#${sectionId}`);
      });
    }

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActive(entry.target.id);
            }
          });
        },
        {
          rootMargin: '-35% 0px -50% 0px',
          threshold: 0.01,
        }
      );

      sections.forEach((section) => observer.observe(section));
    }
  }

  /* --------------------------------------------------------------------------
     Mobile Navigation Drawer
     -------------------------------------------------------------------------- */
  function initMobileMenu() {
    const toggleBtn = document.getElementById('nav-toggle');
    const mobileMenu = document.getElementById('mobile-menu');
    if (!toggleBtn || !mobileMenu) return;

    function setMenuState(open) {
      toggleBtn.setAttribute('aria-expanded', String(open));
      toggleBtn.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
      mobileMenu.hidden = !open;
    }

    toggleBtn.addEventListener('click', () => {
      const isOpen = toggleBtn.getAttribute('aria-expanded') === 'true';
      setMenuState(!isOpen);
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuState(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && toggleBtn.getAttribute('aria-expanded') === 'true') {
        setMenuState(false);
        toggleBtn.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 920 && !mobileMenu.hidden) {
        setMenuState(false);
      }
    });
  }

  /* --------------------------------------------------------------------------
     Experience & Achievements Filter Tabs
     -------------------------------------------------------------------------- */
  function initMilestoneFilters() {
    const tabs = Array.from(document.querySelectorAll('.filter-tab'));
    const cards = Array.from(document.querySelectorAll('.milestone-card'));
    if (!tabs.length || !cards.length) return;

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const filter = tab.getAttribute('data-filter');

        tabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', String(active));
        });

        cards.forEach((card) => {
          const category = card.getAttribute('data-category');
          const matches = filter === 'all' || category === filter;
          card.classList.toggle('is-hidden', !matches);
        });
      });
    });
  }

  /* --------------------------------------------------------------------------
     Placeholder Project Action Notices
     -------------------------------------------------------------------------- */
  function initPlaceholderNotices() {
    const actionBtns = document.querySelectorAll('[data-placeholder-action]');
    actionBtns.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const href = btn.getAttribute('href');
        if (href === '#projects' || href === '#') {
          e.preventDefault();
          const msg = btn.getAttribute('data-placeholder-action');
          showToast(msg || 'Placeholder link — update with your real project URL when ready.');
        }
      });
    });
  }

  /* --------------------------------------------------------------------------
     Copy to Clipboard
     -------------------------------------------------------------------------- */
  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }

    const temp = document.createElement('textarea');
    temp.value = text;
    temp.setAttribute('readonly', '');
    temp.style.position = 'fixed';
    temp.style.opacity = '0';
    document.body.appendChild(temp);
    temp.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(temp);
    return ok;
  }

  function initCopyButtons() {
    document.querySelectorAll('.copy-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const value = btn.getAttribute('data-copy');
        if (!value) return;

        try {
          await copyText(value);
          const original = btn.textContent;
          btn.textContent = 'Copied';
          showToast(`Copied ${value} to clipboard.`);
          setTimeout(() => {
            btn.textContent = original;
          }, 2000);
        } catch (_err) {
          showToast(`Copy failed — email is ${value}`);
        }
      });
    });
  }

  /* --------------------------------------------------------------------------
     Static Mailto Contact Form
     -------------------------------------------------------------------------- */
  function initContactForm() {
    const form = document.getElementById('contact-form');
    const statusEl = document.getElementById('form-status');
    if (!form || !statusEl) return;

    const fields = {
      name: {
        input: document.getElementById('contact-name'),
        error: document.getElementById('error-name'),
        validate: (v) => (v.trim().length >= 2 ? '' : 'Please enter your name (at least 2 characters).'),
      },
      email: {
        input: document.getElementById('contact-email'),
        error: document.getElementById('error-email'),
        validate: (v) =>
          /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Please enter a valid email address.',
      },
      subject: {
        input: document.getElementById('contact-subject'),
        error: document.getElementById('error-subject'),
        validate: (v) => (v.trim().length >= 3 ? '' : 'Please enter a short subject.'),
      },
      message: {
        input: document.getElementById('contact-message'),
        error: document.getElementById('error-message'),
        validate: (v) => (v.trim().length >= 10 ? '' : 'Please write at least 10 characters.'),
      },
    };

    Object.values(fields).forEach(({ input, error, validate }) => {
      if (!input || !error) return;
      input.addEventListener('input', () => {
        if (input.classList.contains('is-invalid')) {
          const msg = validate(input.value);
          error.textContent = msg;
          input.classList.toggle('is-invalid', Boolean(msg));
        }
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      let hasError = false;
      Object.values(fields).forEach(({ input, error, validate }) => {
        if (!input || !error) return;
        const msg = validate(input.value);
        error.textContent = msg;
        input.classList.toggle('is-invalid', Boolean(msg));
        if (msg) hasError = true;
      });

      if (hasError) {
        statusEl.hidden = false;
        statusEl.textContent = 'Please fix the highlighted fields before opening your email client.';
        return;
      }

      const name = fields.name.input.value.trim();
      const email = fields.email.input.value.trim();
      const subject = fields.subject.input.value.trim();
      const message = fields.message.input.value.trim();

      const formattedBody = `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`;
      const mailtoHref = `mailto:${TARGET_EMAIL}?subject=${encodeURIComponent(
        `[Portfolio] ${subject}`
      )}&body=${encodeURIComponent(formattedBody)}`;

      statusEl.hidden = false;
      statusEl.textContent = `Opening your default email app to compose a draft to ${TARGET_EMAIL}...`;
      showToast('Launching email app with your pre-filled message.');

      window.location.href = mailtoHref;
    });
  }

  /* --------------------------------------------------------------------------
     Footer Year
     -------------------------------------------------------------------------- */
  function initFooterYear() {
    const yearEl = document.getElementById('current-year');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    initScrollChrome();
    initActiveNavigation();
    initMobileMenu();
    initMilestoneFilters();
    initPlaceholderNotices();
    initCopyButtons();
    initContactForm();
    initFooterYear();
  });
})();
