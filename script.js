/* =========================================================
   ZS PORTFOLIO — SCRIPT
   Handles: page-load reveal, scroll-triggered reveals,
   subtle image parallax. Animates only transform/opacity.
   ========================================================= */

(function () {
  'use strict';

  var prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  /* ---------------------------------------------------------
     1. PAGE LOAD SEQUENCE
     Adds .is-ready to <body>, which triggers the CSS
     transitions defined for header / hero / avatar.
  --------------------------------------------------------- */
  function initPageLoad() {
    // Small delay so the browser has painted the initial
    // (hidden) state before we flip the visible state.
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        document.body.classList.add('is-ready');
      });
    });
  }

  /* ---------------------------------------------------------
     2. SCROLL REVEAL (IntersectionObserver)
     Elements marked data-anim="reveal" or "scale-in" fade /
     rise into place the first time they enter the viewport.
  --------------------------------------------------------- */
  function initScrollReveal() {
    var targets = document.querySelectorAll(
      '[data-anim="reveal"], [data-anim="scale-in"]'
    );

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      targets.forEach(function (el) {
        el.classList.add('is-visible');
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry, index) {
          if (entry.isIntersecting) {
            // small stagger for groups of siblings (e.g. work cards)
            var delay = Math.min(index * 60, 240);
            setTimeout(function () {
              entry.target.classList.add('is-visible');
            }, delay);
            observer.unobserve(entry.target);
          }
        });
      },
      {
        root: null,
        rootMargin: '0px 0px -8% 0px',
        threshold: 0.15,
      }
    );

    targets.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* ---------------------------------------------------------
     3. SUBTLE PARALLAX ON PROJECT IMAGES
     Moves each [data-parallax] image up to ~25px as its
     card crosses the viewport. Uses rAF + transform only.
  --------------------------------------------------------- */
  function initParallax() {
    if (prefersReducedMotion) return;

    var items = Array.prototype.slice.call(
      document.querySelectorAll('[data-parallax]')
    );
    if (!items.length) return;

    var ticking = false;
    var maxShift = 24; // px

    function update() {
      var vh = window.innerHeight;

      items.forEach(function (el) {
        // el is the .work-thumb-inner wrapper (not the <img>), so this
        // transform never collides with the CSS hover-scale transition
        // that lives on the image itself.
        var rect = el.getBoundingClientRect();
        var center = rect.top + rect.height / 2;
        // progress: -1 (below viewport) ... 0 (centered) ... 1 (above viewport)
        var progress = (center - vh / 2) / (vh / 2);
        progress = Math.max(-1, Math.min(1, progress));
        var shift = (progress * maxShift).toFixed(2);
        el.style.transform = 'translate3d(0,' + -shift + 'px,0)';
      });

      ticking = false;
    }

    function onScroll() {
      if (!ticking) {
        requestAnimationFrame(update);
        ticking = true;
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
  }

  /* ---------------------------------------------------------
     INIT
  --------------------------------------------------------- */
  document.addEventListener('DOMContentLoaded', function () {
    initPageLoad();
    initScrollReveal();
    initParallax();
  });
})();
