(() => {
  const deck = document.querySelector('.tool-deck');
  if (!deck) return;
  const keys = [...deck.querySelectorAll('.tool-key')];
  const panel = deck.querySelector('.tool-panel');
  const name = panel.querySelector('strong');
  const copy = panel.querySelector('p');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let selected = 0;

  function select(index) {
    if (index === selected) return;
    keys[selected].setAttribute('aria-pressed', 'false');
    keys[selected].tabIndex = -1;
    selected = index;
    const key = keys[index];
    key.setAttribute('aria-pressed', 'true');
    key.tabIndex = 0;
    name.textContent = key.getAttribute('aria-label');
    copy.textContent = key.dataset.description;
    if (!motion.matches && copy.animate) {
      for (const element of [name, copy]) {
        element.animate([
          { opacity: .25, transform: 'translateY(5px)' },
          { opacity: 1, transform: 'translateY(0)' }
        ], { duration: 245, easing: 'ease-out' });
      }
    }
  }

  keys.forEach((key, i) => {
    key.addEventListener('click', () => select(i));
    key.addEventListener('keydown', event => {
      // All groups share one grid, with 12, 6 or 3 tools in each visual row.
      if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(event.key)) return;
      const row = keys.filter(item => item.offsetTop === key.offsetTop).length;
      const targets = {
        ArrowLeft: i - 1, ArrowRight: i + 1,
        ArrowUp: i - row, ArrowDown: i + row,
        Home: 0, End: keys.length - 1
      };
      event.preventDefault();
      const next = (targets[event.key] + keys.length) % keys.length;
      select(next);
      keys[next].focus({ preventScroll: true });
      keys[next].scrollIntoView({ block: 'nearest', behavior: 'instant' });
    });
  });
})();
