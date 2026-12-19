// Footer year and a border on the sticky bar once the page moves. Nothing else.
(function () {
  var year = document.getElementById('year');
  if (year) {
    year.textContent = String(new Date().getFullYear());
  }

  var bar = document.querySelector('.topbar');
  if (!bar) return;

  var onScroll = function () {
    bar.classList.toggle('is-scrolled', window.scrollY > 8);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
})();
