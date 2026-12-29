(function () {
  var body = document.body;
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('nav');

  if (toggle && nav) {
    toggle.hidden = false;
    toggle.addEventListener('click', function () {
      var open = body.classList.toggle('nav-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        body.classList.remove('nav-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && body.classList.contains('nav-open')) {
        body.classList.remove('nav-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
      }
    });
  }

  var pause = document.querySelector('.stream-toggle');
  var view = document.querySelector('.stream-view');
  if (pause && view) {
    pause.hidden = false;
    pause.addEventListener('click', function () {
      var paused = view.classList.toggle('is-paused');
      pause.setAttribute('aria-pressed', paused ? 'true' : 'false');
      pause.textContent = paused ? 'Play' : 'Pause';
    });
  }

  // the long exposure behind the hero: six streaks of light. Built here so the
  // still frame painted in the CSS is what a visitor without JavaScript, or one
  // who asked for reduced motion, keeps. The streaks only animate while the
  // hero is on screen and the tab is visible: scrolled past, a phone stops
  // paying for them.
  var hero = document.querySelector('.hero');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (hero && !reduce) {
    var trails = document.createElement('span');
    trails.className = 'trails';
    trails.setAttribute('aria-hidden', 'true');
    trails.innerHTML =
      '<span class="trail"></span><span class="trail"></span>' +
      '<span class="trail"></span><span class="trail"></span>' +
      '<span class="trail"></span><span class="trail"></span>' +
      '<span class="trail"></span><span class="trail"></span>';
    hero.appendChild(trails);
    hero.classList.add('is-trailed');
    trails.classList.add('is-on');

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          trails.classList.toggle('is-paused', !entry.isIntersecting);
        });
      }, { threshold: 0 }).observe(hero);
    }

    document.addEventListener('visibilitychange', function () {
      trails.classList.toggle('is-hidden', document.hidden);
    });
  }
})();
