/**
 * animations.js
 * Handles ambient hero canvas particles, scroll reveals, timeline progress,
 * magnetic buttons, and desktop-only subtle cursor glow.
 * Respects prefers-reduced-motion and pauses off-screen rendering for 60fps efficiency.
 */
(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasFinePointer = window.matchMedia('(pointer: fine)').matches;

  /* --------------------------------------------------------------------------
     1. Scroll Reveal Animations (IntersectionObserver)
     -------------------------------------------------------------------------- */
  function initScrollReveals() {
    const revealEls = document.querySelectorAll('.reveal');
    if (!revealEls.length) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    revealEls.forEach((el) => observer.observe(el));
  }

  /* --------------------------------------------------------------------------
     2. Education Vertical Timeline Progress Rail
     -------------------------------------------------------------------------- */
  function initTimelineProgress() {
    const timeline = document.getElementById('education-timeline');
    const progress = document.getElementById('timeline-progress');
    if (!timeline || !progress) return;

    if (prefersReducedMotion) {
      progress.style.height = '100%';
      return;
    }

    let ticking = false;
    function updateTimeline() {
      const rect = timeline.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const start = viewportHeight * 0.72;
      const passed = start - rect.top;
      const ratio = Math.max(0, Math.min(1, passed / Math.max(rect.height, 1)));
      progress.style.height = `${(ratio * 100).toFixed(1)}%`;
      ticking = false;
    }

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          window.requestAnimationFrame(updateTimeline);
          ticking = true;
        }
      },
      { passive: true }
    );
    updateTimeline();
  }

  /* --------------------------------------------------------------------------
     3. Magnetic Button Micro-Interaction (Desktop Fine Pointer Only)
     -------------------------------------------------------------------------- */
  function initMagneticButtons() {
    if (prefersReducedMotion || !hasFinePointer) return;

    const buttons = document.querySelectorAll('.magnetic-btn');
    buttons.forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const relX = e.clientX - rect.left - rect.width / 2;
        const relY = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate3d(${(relX * 0.16).toFixed(1)}px, ${(relY * 0.22).toFixed(1)}px, 0)`;
      });

      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }

  /* --------------------------------------------------------------------------
     4. Subtle Desktop Cursor Spotlight
     -------------------------------------------------------------------------- */
  function initCursorGlow() {
    const glow = document.getElementById('cursor-glow');
    if (!glow || prefersReducedMotion || !hasFinePointer) return;

    let mouseX = -500;
    let mouseY = -500;
    let rafId = null;

    function renderGlow() {
      glow.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
      rafId = null;
    }

    document.addEventListener(
      'mousemove',
      (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        glow.style.opacity = '1';
        if (!rafId) {
          rafId = window.requestAnimationFrame(renderGlow);
        }
      },
      { passive: true }
    );

    document.addEventListener('mouseleave', () => {
      glow.style.opacity = '0';
    });
  }

  /* --------------------------------------------------------------------------
     5. Hero Neural Constellation Canvas
     -------------------------------------------------------------------------- */
  function initHeroCanvas() {
    const canvas = document.getElementById('hero-canvas');
    const heroSection = document.getElementById('hero');
    if (!canvas || !heroSection || prefersReducedMotion) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let particles = [];
    let animId = null;
    let isHeroVisible = true;
    const pointer = { x: null, y: null };

    const palette = [
      'rgba(56, 189, 248, 0.55)',
      'rgba(99, 102, 241, 0.52)',
      'rgba(168, 85, 247, 0.45)',
    ];

    function resizeCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = heroSection.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = width < 640 ? 24 : width < 1024 ? 36 : 52;
      particles = Array.from({ length: targetCount }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.36,
        vy: (Math.random() - 0.5) * 0.36,
        r: Math.random() * 1.6 + 1,
        color: palette[i % palette.length],
      }));
    }

    function drawFrame() {
      if (!isHeroVisible || document.hidden) {
        animId = null;
        return;
      }

      ctx.clearRect(0, 0, width, height);
      const linkDistance = width < 640 ? 105 : 138;

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j += 1) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);

          if (dist < linkDistance) {
            const alpha = (1 - dist / linkDistance) * 0.16;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(99, 102, 241, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }

        if (pointer.x !== null && pointer.y !== null) {
          const pdx = p.x - pointer.x;
          const pdy = p.y - pointer.y;
          const pdist = Math.hypot(pdx, pdy);
          if (pdist < 150) {
            const pAlpha = (1 - pdist / 150) * 0.24;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.strokeStyle = `rgba(56, 189, 248, ${pAlpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      animId = window.requestAnimationFrame(drawFrame);
    }

    function startLoop() {
      if (!animId && isHeroVisible && !document.hidden) {
        animId = window.requestAnimationFrame(drawFrame);
      }
    }

    if (hasFinePointer) {
      heroSection.addEventListener(
        'mousemove',
        (e) => {
          const rect = heroSection.getBoundingClientRect();
          pointer.x = e.clientX - rect.left;
          pointer.y = e.clientY - rect.top;
        },
        { passive: true }
      );
      heroSection.addEventListener('mouseleave', () => {
        pointer.x = null;
        pointer.y = null;
      });
    }

    if ('IntersectionObserver' in window) {
      const heroObserver = new IntersectionObserver(
        (entries) => {
          isHeroVisible = entries[0].isIntersecting;
          if (isHeroVisible) startLoop();
        },
        { threshold: 0.05 }
      );
      heroObserver.observe(heroSection);
    }

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) startLoop();
    });

    let resizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resizeCanvas, 150);
    });

    resizeCanvas();
    startLoop();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initScrollReveals();
    initTimelineProgress();
    initMagneticButtons();
    initCursorGlow();
    initHeroCanvas();
  });
})();
