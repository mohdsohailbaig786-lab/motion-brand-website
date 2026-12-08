/* Motion layer for the brand page (vanilla JS).
   The first thing it does is add the js-motion class to <html>. Every hiding rule in motion.css is scoped to
   that class, so if this script fails the page is shown in full. If anything throws, the class is removed again.
   Reduced motion: no movement, no pinning, no parallax; only simple fades. */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var hasIO = 'IntersectionObserver' in window;
  /* Reveal when 10% of an element is on screen, with the bottom 10% of the screen excluded (works on phones too) */
  var OPTS = { threshold: 0.1, rootMargin: '0px 0px -10% 0px' };

  function all(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function show(el) { el.classList.add('is-visible'); }

  /* Call onIn(el) once each element comes near the screen. Without IntersectionObserver, show everything at once. */
  function watch(nodes, onIn) {
    if (!hasIO) { nodes.forEach(function (el) { onIn(el); }); return; }
    var io = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { onIn(entry.target); obs.unobserve(entry.target); }
      });
    }, OPTS);
    nodes.forEach(function (el) { io.observe(el); });
  }

  /* Mark nodes as fading reveals (with a delay per node), then show each one as it comes on screen */
  function reveal(nodes, delayFor) {
    nodes.forEach(function (el, i) {
      if (delayFor) { el.style.setProperty('--d', delayFor(i) + 'ms'); }
      el.classList.add('mo');
    });
    watch(nodes, show);
  }

  function init() {
    /* Section photos wipe in when the section comes on screen (motion.css reads is-visible on the section) */
    watch(all('.gallery, .services'), show);

    /* Wall stagger: 100 ms steps across the four columns, each photo watched on its own */
    reveal(all('.wall .frame'), function (i) { return (i % 4) * 100; });
    /* Cards slide in from alternating sides, staggered 140 ms within a row of three */
    reveal(all('.card'), function (i) { return (i % 3) * 140; });
    /* Badges on the arc rise one after another */
    reveal(all('.badge'), function (i) { return i * 110; });

    if (reduce) {
      /* Reduced motion: the closing block is not pinned; it simply fades in */
      reveal(all('.closing-img, .close-text'));
      return;
    }

    /* Closing: the block is pinned. As the reader scrolls through it, the photo grows (0.72 to 1),
       then the text comes in during the last 30 per cent. */
    var track = document.querySelector('.close-track');
    var hero = document.querySelector('.hero .frame');
    var parallax = all('.wall .frame');
    if (hero) { parallax.push(hero); }
    var ticking = false;

    function closeUpdate() {
      var vh = window.innerHeight || root.clientHeight;
      var span = track.offsetHeight - vh;
      var p = span > 0 ? clamp(-track.getBoundingClientRect().top / span, 0, 1) : 1;
      var photo = clamp(p / 0.7, 0, 1);
      var ease = photo * photo * (3 - 2 * photo);
      var text = clamp((p - 0.7) / 0.3, 0, 1);
      track.style.setProperty('--ps', (0.72 + 0.28 * ease).toFixed(3));
      track.style.setProperty('--tp', text.toFixed(3));
    }

    /* Parallax: photos shift up to 30 px either way (about 60 px of travel) as they pass the middle of the screen.
       The current shift is taken off the measured position, so the shift never feeds back into itself. */
    function parallaxUpdate() {
      var vh = window.innerHeight || root.clientHeight;
      parallax.forEach(function (el) {
        var r = el.getBoundingClientRect();
        var base = r.top - (el._mo || 0);
        if (base + r.height < -200 || base > vh + 200) { return; }
        var c = base + r.height / 2 - vh / 2;
        var y = clamp(-c / vh * 60, -30, 30);
        el._mo = y;
        el.style.translate = '0 ' + y.toFixed(1) + 'px';
      });
    }

    function update() {
      ticking = false;
      if (track) { closeUpdate(); }
      parallaxUpdate();
    }

    function request() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }

    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    update();
  }

  try {
    root.classList.add('js-motion');
    init();
  } catch (err) {
    /* Something went wrong: drop the class so every element shows in its place */
    root.classList.remove('js-motion');
  }
})();
