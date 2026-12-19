// ---------------------------------------------------------------------------
// Live demo links. This object is the single place to point the two buttons at
// hosted instances. Put a full URL in a slot and that button becomes a normal
// link; leave it empty and the button stays a disabled "Live demo" placeholder.
// ---------------------------------------------------------------------------
var LIVE_DEMOS = {
  plantpulse: 'https://plantpulse-api-production-dbabed29.up.railway.app/',
  cartline: 'https://cartline-api-production.up.railway.app/swagger'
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
