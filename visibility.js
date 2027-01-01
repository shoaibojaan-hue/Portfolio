(() => {
  const board = document.querySelector('.proof-board');
  if (!board) return;
  const shots = [...board.querySelectorAll('.proof-shot')];
  const guides = board.querySelector('.proof-guides path');
  const note = board.querySelector('.proof-note');
  const count = board.querySelector('.proof-count');
  const mono = board.querySelector('.proof-mono');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const designs = [
    {
      src: shots[0].querySelector('img').getAttribute('src'),
      alt: shots[0].querySelector('img').alt,
      note: note.lastChild.textContent.trim()
    },
    {
      src: 'assets/previews/psychological Thumbnail/psy Thumbnail (1).webp',
      alt: 'Enough. A tired man covers one eye in front of a clock.',
      note: 'One word spans the frame. The hand over his eye tells the rest of the story.'
    },
    {
      src: 'assets/previews/GeoPolitical Thumbnails/Geo Thumbnail (4).webp',
      alt: 'Trade Backfired. Two world leaders frame a headline.',
      note: 'The two faces point you towards the centre. A solid bar keeps the white letters clear of the map.'
    },
    {
      src: 'assets/previews/Documentary Thumbnails/Doc Thumbnail (7).webp',
      alt: 'Hidden Burden. A man in a suit beside a box of paperwork.',
      note: 'I split the headline into two short lines. Each word gets enough space to stay readable.'
    }
  ];

  // Use actual display widths, including on small phones and after rotation.
  function measure() {
    const rects = shots.map(shot => shot.getBoundingClientRect());
    const stage = board.querySelector('.proof-stage').getBoundingClientRect();
    const segments = [];
    shots.forEach((shot, index) => {
      const label = shot.parentElement.querySelector('.proof-dimension');
      const rect = rects[index];
      label.textContent = Math.round(rect.width) + ' px';
      if (!index) return;
      const last = rects[index - 1];
      for (const edge of ['top','bottom']) {
        const start = (last.right - stage.left + 10) + ' ' + (last[edge] - stage.top);
        const end = (rect.left - stage.left - 10) + ' ' + (rect[edge] - stage.top);
        segments.push('M' + start + ' L' + end);
      }
    });
    guides.setAttribute('d', segments.join(' '));
  }
  measure();
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(board);
  else window.addEventListener('resize', measure);

  let requested = 0;
  let current = 0;
  let version = 0;
  async function change(direction) {
    const token = ++version;
    requested = (requested + direction + designs.length) % designs.length;
    const item = designs[requested];
    const image = new Image();
    image.src = item.src;
    try {
      await image.decode();
    } catch {
      if (token === version) {
        requested = current;
        note.textContent = 'That image could not load. Please try again.';
      }
      return;
    }
    if (version !== token) return;
    current = requested;
    if (!motion.matches && guides.animate) {
      guides.animate(
        [{ strokeDashoffset: 0 }, { strokeDashoffset: -50 * direction }],
        { duration: 620, easing: 'ease-out' }
      );
    }
    shots.forEach((shot, index) => {
      const previous = shot.querySelector('img:last-child');
      const incoming = image.cloneNode();
      incoming.alt = index === 0 ? item.alt : '';
      previous.alt = '';
      shot.append(incoming);
      if (motion.matches || !incoming.animate) {
        previous.remove();
        return;
      }
      const sweep = incoming.animate([
        { clipPath: direction > 0 ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)' },
        { clipPath: 'inset(0 0 0 0)' }
      ], { duration: 430, delay: index * 68, fill: 'backwards', easing: 'cubic-bezier(.21,.72,.23,1)' });
      sweep.onfinish = sweep.oncancel = () => previous.remove();
    });
    count.textContent = String(current + 1).padStart(2, '0') + ' / ' + String(designs.length).padStart(2, '0');
    const title = document.createElement('span');
    title.className = 'sr-only';
    title.textContent = item.alt + ' ';
    note.replaceChildren(title, item.note);
  }

  board.querySelector('.proof-prev').addEventListener('click', () => change(-1));
  board.querySelector('.proof-next').addEventListener('click', () => change(1));
  mono.addEventListener('click', () => {
    mono.setAttribute('aria-pressed', String(board.classList.toggle('monochrome')));
  });
})();
