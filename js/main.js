// Parrilla y rebufo — hero scroll effect.
// Computes how far the hero has been scrolled (0 = top, 1 = fully out of view)
// and stores it in the CSS variable --p. The CSS uses it to move the layers:
// the scene zooms in, the word drops and the track slides down.

(function () {
  const hero = document.querySelector('.hero');
  if (!hero) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let scheduled = false;

  function update() {
    scheduled = false;
    if (reducedMotion.matches) {
      hero.style.setProperty('--p', '0');
      return;
    }
    const p = Math.min(1, Math.max(0, window.scrollY / hero.offsetHeight));
    hero.style.setProperty('--p', p.toFixed(4));
  }

  window.addEventListener('scroll', function () {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(update);
    }
  }, { passive: true });

  window.addEventListener('resize', update);
  update();
})();
