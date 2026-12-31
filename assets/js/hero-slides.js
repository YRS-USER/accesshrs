/* Home hero slideshow: fades between the images; choosing a dot stops the autoplay. */
(function () {
  var slides = document.querySelectorAll('.hero-slides img');
  var dots = document.querySelectorAll('.hero-dots button');
  if (slides.length < 2) return;

  var current = 0;
  var timer = null;

  function show(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach(function (slide, i) { slide.classList.toggle('is-active', i === current); });
    dots.forEach(function (dot, i) { dot.setAttribute('aria-current', String(i === current)); });
  }

  dots.forEach(function (dot, i) {
    dot.addEventListener('click', function () {
      clearInterval(timer);
      show(i);
    });
  });

  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    timer = setInterval(function () { show(current + 1); }, 7000);
  }
})();
