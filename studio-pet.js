(() => {
  const pet = document.querySelector('.studio-pet');
  if (!pet) return;

  const messages = [
    ['Still looking for a designer?', 'I found one. I’m on his desk.'],
    ['Your video needs a good cover.', 'I recommend a thumbnail. Or a blanket.'],
    ['I tried Photoshop once.', 'Now there are six of me.'],
    ['Shoaib handles the design.', 'I handle the mouse.'],
    ['Got a rough sketch?', 'Great. He even understands my paw prints.'],
    ['Want two versions?', 'One for you. One for me to sit on.'],
    ['I asked for a bigger face.', 'He said it’s not my video.'],
    ['Big idea? Tiny screen?', 'Shoaib checks both. I check the box the phone came in.'],
    ['I hit the keyboard.', 'Good news. He knows how to undo.'],
    ['Need a fresh pair of eyes?', 'Mine are open for another five minutes.'],
    ['He calls it a new layer.', 'I call it another place to nap.'],
    ['I’ve seen your next thumbnail.', 'Just kidding. Send us the video.'],
    ['We take feedback very well.', 'Unless it’s “get off the laptop.”'],
    ['Have a deadline?', 'Tell Shoaib. My calendar is all naps.'],
    ['My best design tip?', 'Let Shoaib do it.']
  ];

  pet.innerHTML = `
    <button class="pet-toggle" type="button" aria-expanded="false" aria-controls="pet-bubble" aria-label="Open cat messages">
      <svg viewBox="0 0 88 86" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="pet-fur" x1=".45" y1="0" x2=".55" y2="1">
            <stop stop-color="#76d3ff"/><stop offset=".55" stop-color="#328dff"/><stop offset="1" stop-color="#1054d8"/>
          </linearGradient>
        </defs>
        <path d="M12 38Q7 28 10 10Q11 3 17 6Q27 10 33 18Q44 15 55 18Q63 9 73 6Q78 4 79 11Q81 26 76 38C88 58 71 72 44 72S0 58 12 38Z"
              fill="url(#pet-fur)" stroke="#dbf5ff" stroke-width="3"/>
        <path d="M16 15Q23 18 27 23L16 31Q14 22 16 15ZM72 15Q66 18 61 23L72 31Q74 22 72 15Z" fill="#1346b1"/>
        <path d="M38 20Q44 19 50 20L46 30Q44 33 42 30Z" fill="#1464e6"/>
        <path d="M18 54C21 41 33 45 44 45S67 41 70 54Q66 67 44 67T18 54Z" fill="#e3f6ff"/>
        <g class="pet-eyes" fill="#051328">
          <ellipse cx="28" cy="42" rx="7.5" ry="10"/>
          <ellipse cx="60" cy="42" rx="7.5" ry="10"/>
          <g fill="white"><circle cx="26" cy="38" r="2.8"/><circle cx="58" cy="38" r="2.8"/></g>
        </g>
        <path fill="#051328" d="M40 48Q44 46 48 48Q49 50 44 53Q39 50 40 48Z"/>
        <g stroke="#051328" stroke-width="2.7" stroke-linecap="round">
          <path d="M36 55Q40 60 44 53Q48 60 52 55"/>
          <path d="M17 53 4 51M18 58 6 62M71 53 84 51M70 58 82 62" stroke="#d7f4ff"/>
        </g>
        <g fill="#b4e6ff" stroke="#f6fdff" stroke-width="2.5">
          <rect x="16" y="62" width="21" height="15" rx="7.5"/>
          <rect x="51" y="62" width="21" height="15" rx="7.5"/>
        </g>
        <path stroke="#398fe9" stroke-width="2" stroke-linecap="round" d="M23 74v-3m7 3v-3m28 3v-3m7 3v-3"/>
      </svg>
    </button>
    <div class="pet-bubble" id="pet-bubble" hidden>
      <button class="pet-close" type="button" aria-label="Close cat messages">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="m4 4 8 8m0-8-8 8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
        </svg>
      </button>
      <p class="pet-message"></p>
      <p class="pet-message"></p>
      <a href="#contact" class="pet-contact">Message Shoaib <span aria-hidden="true">↗</span></a>
    </div>`;

  const toggle = pet.querySelector('.pet-toggle');
  const bubble = pet.querySelector('.pet-bubble');
  const lines = pet.querySelectorAll('.pet-message');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const desktop = matchMedia('(min-width: 1100px) and (min-height: 650px) and (hover: hover)');
  const canHover = matchMedia('(hover: hover)');
  let index = -1;
  let timer;
  try {
    const previous = sessionStorage.getItem('portfolio-pet-start');
    if (previous !== null) index = Number(previous);
  } catch { /* Session storage is optional. */ }

  function nextMessage() {
    // Pick from every pair except the one that was last on screen.
    const skip = Number.isInteger(index) && index >= 0 && index < messages.length;
    const pick = Math.floor(Math.random() * (messages.length - Number(skip)));
    index = skip && pick >= index ? pick + 1 : pick;
    lines.forEach((line, i) => { line.textContent = messages[index][i]; });
    try {
      sessionStorage.setItem('portfolio-pet-start', String(index));
    } catch { /* Private browsing may block storage. */ }
  }

  function setOpen(open, preview = false) {
    clearTimeout(timer);
    bubble.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close cat messages' : 'Open cat messages');
    if (!open) return;
    nextMessage();
    if (reducedMotion.matches) return;
    timer = setTimeout(function update() {
      const reading = (canHover.matches && pet.matches(':hover')) ||
        bubble.matches(':focus-within') || toggle.matches(':focus-visible');
      if (!document.hidden && !reading) {
        if (preview) return setOpen(false);
        if (!reducedMotion.matches) nextMessage();
      }
      timer = setTimeout(update, 14000);
    }, preview ? 9500 : 14000);
  }

  function dismiss() {
    const restoreFocus = pet.contains(document.activeElement);
    setOpen(false);
    if (restoreFocus) toggle.focus({ preventScroll: true });
  }
  toggle.addEventListener('click', () => setOpen(bubble.hidden));
  pet.querySelector('.pet-close').addEventListener('click', dismiss);
  pet.querySelector('.pet-contact').addEventListener('click', () => setOpen(false));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !bubble.hidden) dismiss();
  });
  document.addEventListener('pointerdown', event => {
    if (!bubble.hidden && !pet.contains(event.target)) setOpen(false);
  });

  // Leave the bottom corner free for gallery arrows and form controls on narrow screens.
  let corner;
  function watchCorner() {
    corner?.disconnect();
    const { left, top } = toggle.getBoundingClientRect();
    const overlaps = new Set();
    corner = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) overlaps.add(entry.target);
        else overlaps.delete(entry.target);
      }
      pet.classList.toggle('over-controls', overlaps.size > 0);
    }, { rootMargin: '-' + Math.floor(top) + 'px 0px 0px -' + Math.floor(left) + 'px' });
    const targets = 'main .section-header h2, .gallery-toolbar, .portfolio-grid, .portfolio-showcase, .zoomable, .proof-board, .reviews-marquee, .tool-deck, .rate, .contact-list, footer a';
    document.querySelectorAll(targets).forEach(el => corner.observe(el));
  }
  if ('IntersectionObserver' in window) {
    watchCorner();
    window.addEventListener('resize', watchCorner);
  }

  // One short greeting on larger screens. On phones, the cat waits for a tap.
  if (desktop.matches && !reducedMotion.matches) {
    timer = setTimeout(() => {
      if (document.hidden || document.activeElement !== document.body ||
          !desktop.matches || reducedMotion.matches || document.querySelector('dialog[open], #lightbox.open')) return;
      if (window.scrollY < 80) setOpen(true, true);
    }, 11000);
  }
})();
