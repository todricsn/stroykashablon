document.querySelectorAll('.shop-rail').forEach(section => {
  const track = section.querySelector('.shop-rail__track');
  const arrows = section.querySelectorAll('[data-step]');
  const toggle = section.querySelector('.shop-rail__all');
  const directory = section.querySelector('.shop-rail__directory');

  function updateArrows() {
    arrows[0].disabled = track.scrollLeft <= 1;
    arrows[1].disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
  }
  arrows.forEach(button => button.addEventListener('click', () => {
    const stride = track.firstElementChild.offsetWidth + parseFloat(getComputedStyle(track).columnGap);
    const columns = Math.max(1, Math.floor((track.clientWidth + 1) / stride));
    track.scrollBy({
      left: Number(button.dataset.step) * stride * columns,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    });
  }));
  toggle.addEventListener('click', () => {
    directory.hidden = !directory.hidden;
    toggle.setAttribute('aria-expanded', String(!directory.hidden));
  });
  track.addEventListener('scroll', updateArrows, { passive: true });
  new ResizeObserver(updateArrows).observe(track);
  updateArrows();
});
