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
//   1. the opening story: one delivery, a 500, a retry that lands, and the
//      name rising out of it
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

  var heroEl = document.querySelector('.hero');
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
  var countersStarted = false;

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

  // the figures count up as they arrive, not while they are still hidden
  var startCounters = function () {
    if (countersStarted || reduce || !canObserve || !figures.length) return;
    countersStarted = true;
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
  };

  var ready = function () {
    root.classList.add('is-ready');
    if (heroEl) heroEl.classList.add('is-settled');
    Array.prototype.forEach.call(heroParts, function (el) {
      el.classList.add('in');
    });
    startCounters();
  };

  // --- 1b. the opening story -----------------------------------------------
  // An event leaves hookline, the subscriber answers 500, the delivery backs
  // off and retries, the second attempt lands. Then the wire goes and the
  // eyebrow, the name and the figures take its place. Built here rather than
  // in the HTML so the page without JavaScript never carries it. Once a
  // session, and any click, key, wheel or scroll ends it early.
  var STORY_KEY = 'aldreny.hero.story';
  var STORY_END = 5600;   // the wire goes here, then the identity rises
  var storyEl = null;
  var storyDone = false;

  var seenStory = function () {
    try {
      return window.sessionStorage.getItem(STORY_KEY) === '1';
    } catch (e) {
      return true;
    }
  };

  var onHide = function () {
    if (document.hidden) finishStory();
  };

  var finishStory = function () {
    if (storyDone) return;
    storyDone = true;
    var el = storyEl;
    storyEl = null;
    if (el) {
      el.classList.add('story-out');
      window.setTimeout(function () {
        if (el.parentNode) el.parentNode.removeChild(el);
      }, 700);
    }
    window.removeEventListener('click', finishStory, true);
    window.removeEventListener('wheel', finishStory, true);
    window.removeEventListener('touchstart', finishStory, true);
    window.removeEventListener('keydown', finishStory, true);
    window.removeEventListener('scroll', finishStory, true);
    document.removeEventListener('visibilitychange', onHide);
    ready();
  };

  var startStory = function () {
    var el = document.createElement('div');
    el.className = 'story';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML =
      '<div class="story-head"><span>hookline</span><span>subscriber</span></div>' +
      '<div class="story-rail">' +
        '<span class="story-wait"></span>' +
        '<span class="story-node story-node--fail"></span>' +
        '<span class="story-node story-node--ok"></span>' +
        '<span class="story-token story-token--1"></span>' +
        '<span class="story-token story-token--2"></span>' +
      '</div>' +
      '<ol class="story-log">' +
        '<li class="story-row story-row--1"><span>attempt 1</span>' +
          '<span class="story-code--500">500</span><span>13 ms</span></li>' +
        '<li class="story-row story-row--wait"><span>retry in 1.1s</span></li>' +
        '<li class="story-row story-row--2"><span>attempt 2</span>' +
          '<span class="story-code--200">200</span><span>9 ms</span>' +
          '<span class="story-tag">delivered</span></li>' +
      '</ol>';
    heroEl.appendChild(el);
    storyEl = el;
    try {
      window.sessionStorage.setItem(STORY_KEY, '1');
    } catch (e) {}
    window.addEventListener('click', finishStory, true);
    window.addEventListener('wheel', finishStory, true);
    window.addEventListener('touchstart', finishStory, true);
    window.addEventListener('keydown', finishStory, true);
    window.addEventListener('scroll', finishStory, true);
    document.addEventListener('visibilitychange', onHide);
    window.setTimeout(finishStory, STORY_END);
  };

  // --- 1c. the traffic behind the hero -------------------------------------
  // Six light trails at different distances. Built here so that the still
  // frame painted in motion.css is what a browser without JavaScript, or a
  // visitor who asked for reduced motion, keeps. The streaks only animate
  // while the hero is on screen and the tab is visible: scrolled past, a phone
  // stops paying for them.
  var buildTrails = function () {
    var wrap = document.createElement('span');
    wrap.className = 'trails';
    wrap.setAttribute('aria-hidden', 'true');
    wrap.innerHTML =
      '<span class="trail"></span><span class="trail"></span>' +
      '<span class="trail"></span><span class="trail"></span>' +
      '<span class="trail"></span><span class="trail"></span>';
    heroEl.appendChild(wrap);
    heroEl.classList.add('is-trailed');
    requestAnimationFrame(function () {
      wrap.classList.add('is-on');
    });

    var setPaused = function (paused) {
      wrap.classList.toggle('is-paused', paused);
    };

    if (canObserve) {
      new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            setPaused(!entry.isIntersecting);
          });
        },
        { threshold: 0 }
      ).observe(heroEl);
    }

    document.addEventListener('visibilitychange', function () {
      wrap.classList.toggle('is-hidden', document.hidden);
    });
  };

  if (heroEl && !reduce) buildTrails();

  if (reduce) {
    ready();
  } else if (heroEl && !seenStory()) {
    startStory();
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

  // --- 3. scroll: progress hairline, active nav, screenshot drift ----------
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
