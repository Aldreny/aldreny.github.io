// ---------------------------------------------------------------------------
// Live demo links. This object is the single place to point the two buttons at
// hosted instances. Put a full URL in a slot and that button becomes a normal
// link; leave it empty and the button stays a disabled "Live demo" placeholder.
// ---------------------------------------------------------------------------
var LIVE_DEMOS = {
  hookline: 'https://hookline-production-eb29af4d.up.railway.app',
  plantpulse: 'https://plantpulse-api-production-dbabed29.up.railway.app/'
};

(function () {
  var year = document.getElementById('year');
  if (year) {
    year.textContent = String(new Date().getFullYear());
  }

  var bar = document.querySelector('.topbar');
  if (bar) {
    var onScroll = function () {
      bar.classList.toggle('is-scrolled', window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  var buttons = document.querySelectorAll('[data-live-demo]');
  Array.prototype.forEach.call(buttons, function (button) {
    var url = LIVE_DEMOS[button.getAttribute('data-live-demo')];
    if (!url) {
      button.setAttribute('aria-disabled', 'true');
      button.setAttribute('title', 'Hosting is being set up');
      button.textContent = 'Live demo soon';
      return;
    }

    button.textContent = 'Live demo';
    button.href = url;
    button.target = '_blank';
    button.rel = 'noopener';
    button.removeAttribute('aria-disabled');
    button.removeAttribute('title');
  });
})();

// ---------------------------------------------------------------------------
// Motion. Four pieces, all in this file, no libraries:
//   1. the load sequence for the hero
//   2. entrance reveals as blocks come into view (IntersectionObserver)
//   3. the project screenshots: a curtain lifts off each one
//   4. small live details: scroll progress, active nav item, counters, drift
// Everything degrades to a static page: with JS off, or with reduced motion
// asked for, the content is simply there.
// ---------------------------------------------------------------------------
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canObserve = 'IntersectionObserver' in window;

  var heroParts = document.querySelectorAll(
    '.eyebrow, .hero-sentence, .hero-actions, .figures'
  );
  var blocks = document.querySelectorAll(
    '.section-head, .case, .site-block, .about-text, .skill-group, .contact-line'
  );
  var shots = document.querySelectorAll('.case-shot');
  var figures = document.querySelectorAll('.figure[data-count]');
  var progress = document.querySelector('.scroll-progress');
  var navLinks = document.querySelectorAll('.topnav a');

  // --- 1. the hero: name lines rise, then the rest follows -----------------
  var ready = function () {
    root.classList.add('is-ready');
    Array.prototype.forEach.call(heroParts, function (el) {
      el.classList.add('in');
    });
  };
  if (reduce) {
    ready();
  } else {
    requestAnimationFrame(function () {
      requestAnimationFrame(ready);
    });
  }

  // --- 2. blocks reveal once, staggered inside their own group -------------
  Array.prototype.forEach.call(blocks, function (el, i) {
    var siblings = el.parentNode ? el.parentNode.children : [el];
    var index = Array.prototype.indexOf.call(siblings, el);
    el.style.setProperty('--rd', Math.min(index, 4) * 70 + 'ms');
    el.classList.add('reveal');
  });

  var show = function (el) {
    el.classList.add('in');
  };

  if (canObserve && !reduce) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          show(entry.target);
          io.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.08 }
    );
    Array.prototype.forEach.call(blocks, function (el) {
      io.observe(el);
    });

    var shotIo = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          show(entry.target);
          shotIo.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 }
    );
    Array.prototype.forEach.call(shots, function (shot) {
      var img = shot.querySelector('img');
      var frame = document.createElement('span');
      frame.className = 'shot-frame';
      if (img) {
        shot.insertBefore(frame, img);
        frame.appendChild(img);
      }
      var veil = document.createElement('span');
      veil.className = 'shot-veil';
      veil.setAttribute('aria-hidden', 'true');
      shot.appendChild(veil);
      shotIo.observe(shot);
    });
  } else {
    Array.prototype.forEach.call(blocks, show);
    Array.prototype.forEach.call(shots, show);
  }

  if (reduce) return;

  // --- 3. counters ---------------------------------------------------------
  var runCount = function (el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    if (isNaN(target) || target < 4) return;
    var start = null;
    var duration = 1150;
    var step = function (now) {
      if (start === null) start = now;
      var t = Math.min((now - start) / duration, 1);
      var eased = 1 - Math.pow(1 - t, 3);
      el.textContent = String(Math.round(target * eased));
      if (t < 1) requestAnimationFrame(step);
      else el.textContent = String(target);
    };
    el.textContent = '0';
    requestAnimationFrame(step);
  };

  if (canObserve && figures.length) {
    var countIo = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          runCount(entry.target);
          countIo.unobserve(entry.target);
        });
      },
      { threshold: 0.6 }
    );
    Array.prototype.forEach.call(figures, function (el) {
      countIo.observe(el);
    });
  }

  // --- 4. scroll: progress hairline, active nav, screenshot drift ----------
  var sections = [];
  Array.prototype.forEach.call(navLinks, function (link) {
    var id = (link.getAttribute('href') || '').replace('#', '');
    var section = id ? document.getElementById(id) : null;
    if (section) sections.push({ link: link, section: section });
  });

  var drift = window.matchMedia('(min-width: 900px)');
  var ticking = false;

  var frame = function () {
    ticking = false;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress && max > 0) {
      progress.style.transform = 'scaleX(' + Math.min(window.scrollY / max, 1) + ')';
    }

    var middle = window.scrollY + window.innerHeight * 0.34;
    var current = null;
    for (var i = 0; i < sections.length; i++) {
      if (sections[i].section.offsetTop <= middle) current = sections[i];
    }
    for (var j = 0; j < sections.length; j++) {
      if (sections[j] === current) sections[j].link.setAttribute('aria-current', 'true');
      else sections[j].link.removeAttribute('aria-current');
    }

    if (!drift.matches) return;
    Array.prototype.forEach.call(shots, function (shot) {
      var rect = shot.getBoundingClientRect();
      if (rect.bottom < -200 || rect.top > window.innerHeight + 200) return;
      var frame = shot.querySelector('.shot-frame');
      if (!frame) return;
      var offset = (rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight;
      var shift = Math.max(-1, Math.min(1, offset)) * 16;
      frame.style.transform = 'translate3d(0,' + shift.toFixed(2) + 'px,0)';
    });
  };

  var onScroll = function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(frame);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  frame();
})();
