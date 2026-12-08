/* Motion layer: scroll reveals and gentle parallax.
   Does nothing when the reader has asked for less motion; the page then shows everything in place. */
(function () {
  'use strict';

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduce && reduce.matches) { return; }

  var hasIO = 'IntersectionObserver' in window;

  /* Scroll reveals: mark each target, then show it once it enters the screen */
  function reveal(selector, delayFor) {
    var nodes = Array.prototype.slice.call(document.querySelectorAll(selector));
    if (!nodes.length) { return; }
    nodes.forEach(function (el, i) {
      el.classList.add('mo-reveal');
      el.style.setProperty('--mo-d', (delayFor ? delayFor(i) : 0) + 'ms');
    });
    if (!hasIO) {
      nodes.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    var io = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
    nodes.forEach(function (el) { io.observe(el); });
  }

  reveal('.wall .frame', function (i) { return (i % 4) * 90; });
  reveal('.card', function (i) { return i * 120; });
  reveal('.closing-img', function () { return 250; });

  /* Parallax: the hero frame and the closing photo drift slightly against the scroll.
     The distance is measured from the section, not the photo, so the moving photo does not feed back into its own offset. */
  var pairs = [];
  var hero = document.querySelector('.hero');
  var heroFrame = document.querySelector('.hero .frame');
  if (hero && heroFrame) { pairs.push({ el: heroFrame, box: hero }); }
  var close = document.querySelector('.close');
  var closing = document.querySelector('.closing-img');
  if (close && closing) { pairs.push({ el: closing, box: close }); }

  var ticking = false;

  function update() {
    ticking = false;
    var vh = window.innerHeight || document.documentElement.clientHeight;
    pairs.forEach(function (p) {
      var r = p.box.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) { return; }
      var centre = r.top + r.height / 2 - vh / 2;
      var y = Math.max(-30, Math.min(30, -centre * 0.08));
      p.el.style.translate = '0 ' + y.toFixed(1) + 'px';
    });
  }

  function request() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(update);
    }
  }

  if (pairs.length) {
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    update();
  }
})();
