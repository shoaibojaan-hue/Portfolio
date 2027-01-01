(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = matchMedia('(pointer: fine) and (hover: hover)');
  const header = document.querySelector('.header');
  const menu = document.getElementById('menu-icon');
  const nav = document.getElementById('navbar');
  const anchors = [...header.querySelectorAll('nav a, .nav-hire')];
  const sections = anchors.map(a => document.querySelector(a.hash));
  const progress = document.querySelector('.reading-progress span');
  document.getElementById('year').textContent = new Date().getFullYear();

  function setMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
  }
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  document.addEventListener('click', e => {
    if (!menu.contains(e.target)) setMenu(false);
  });
  document.addEventListener('focusin', e => {
    if (!header.contains(e.target)) setMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      setMenu(false);
      menu.focus();
    }
  });
  matchMedia('(max-width: 980px)').addEventListener('change', () => setMenu(false));

  let frame = 0;
  let active = -1;
  function layout() {
    frame = 0;
    const range = document.documentElement.scrollHeight - innerHeight;
    let next = sections.findLastIndex(section => section.getBoundingClientRect().top <= Math.min(innerHeight * .33, 225));
    if (scrollY >= range - 2) next = sections.length - 1;
    header.classList.toggle('scrolled', scrollY > 40);
    progress.style.transform = 'scaleX(' + Math.max(0, Math.min(1, scrollY / (range || 1))) + ')';
    if (next === active) return;
    active = next;
    anchors.forEach((a, i) => {
      a.classList.toggle('active', i === next);
      if (i === next) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  }
  function queueLayout() { if (!frame) frame = requestAnimationFrame(layout); }
  window.addEventListener('scroll', queueLayout, { passive: true });
  window.addEventListener('resize', queueLayout);
  if ('ResizeObserver' in window) new ResizeObserver(queueLayout).observe(document.body);
  layout();

  const track = document.querySelector('.channel-marquee-track');
  const duplicate = track.firstElementChild.cloneNode(true);
  duplicate.setAttribute('aria-hidden', 'true');
  function loopChannels() {
    track.parentElement.tabIndex = motion.matches ? 0 : -1;
    if (motion.matches) duplicate.remove();
    else track.append(duplicate);
    track.classList.toggle('loop', !motion.matches);
  }
  motion.addEventListener('change', loopChannels);
  loopChannels();
  if ('IntersectionObserver' in window) {
    const visibility = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) target.classList.toggle('is-away', !isIntersecting);
    });
    visibility.observe(document.querySelector('.hero'));
    visibility.observe(track);
    const enter = new IntersectionObserver(entries => {
      for (const {target, isIntersecting} of entries) {
        if (!isIntersecting) continue;
        enter.unobserve(target);
        if (!motion.matches && target.animate) {
          target.animate([{ opacity: .35, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }],
            { duration: 620, easing: 'cubic-bezier(.18,.75,.2,1)' });
        }
      }
    }, { rootMargin: '0px 0px -4% 0px' });
    // Immediately show anything already in view on first load or a deep link.
    document.querySelectorAll('[data-reveal], .contact-list').forEach(el => {
      if (el.getBoundingClientRect().top > innerHeight) enter.observe(el);
    });
  }

  // Depth follows the mouse only over the cover. No custom cursor or idle render loop.
  const hero = document.querySelector('.hero');
  const art = hero.querySelector('.hero-art');
  function placeArt(x, y) {
    art.style.setProperty('--px', x + 'px');
    art.style.setProperty('--py', y + 'px');
  }
  hero.addEventListener('pointermove', e => {
    if (motion.matches || !pointer.matches || e.pointerType !== 'mouse') return;
    const rect = hero.getBoundingClientRect();
    placeArt((e.clientX / rect.width - .5) * 28, ((e.clientY - rect.top) / rect.height - .5) * 22);
  }, { passive: true });
  hero.addEventListener('pointerleave', () => placeArt(0, 0));
  motion.addEventListener('change', () => placeArt(0, 0));

  const detail = document.getElementById('detail-dialog');
  const image = detail.querySelector('img');
  document.querySelectorAll('[data-preview]').forEach(button => {
    button.addEventListener('click', () => {
      const thumb = button.querySelector('img');
      image.alt = thumb.alt;
      image.src = thumb.src;
      detail.showModal();
      const full = new Image();
      full.src = button.dataset.preview;
      full.decode().then(() => {
        if (detail.open && image.src === thumb.src) image.src = full.src;
      }).catch(() => {}); // The local preview remains visible if the full file is unavailable.
    });
  });
  detail.addEventListener('click', e => {
    if (e.target === detail || e.target.closest('button')) detail.close();
  });
  detail.addEventListener('close', () => image.removeAttribute('src'));

  const copy = document.getElementById('copy-discord');
  const username = document.getElementById('discord-username');
  let clear;
  copy.addEventListener('click', async () => {
    const status = document.getElementById('discord-copy-status');
    try {
      await navigator.clipboard.writeText(username.textContent.trim());
      status.textContent = 'Discord username copied.';
      copy.textContent = 'Copied!';
    } catch {
      const selection = window.getSelection();
      selection.selectAllChildren(username);
      copy.textContent = 'Copy selected text';
      status.textContent = 'Username selected. Use the copy command on your device.';
    }
    clearTimeout(clear);
    clear = setTimeout(() => { copy.textContent = 'Copy username'; status.textContent = ''; }, 3000);
  });

  // Real client feedback. Use local avatars to avoid third-party image requests.
  const rail = document.getElementById('reviews-marquee');
  const reviews = document.getElementById('reviews-track');
  const controls = document.querySelector('.review-navigation');
  function el(tag, name, text) {
    const element = document.createElement(tag);
    element.className = name;
    if (text) element.textContent = text;
    return element;
  }
  function reviewCard(review, channel) {
    const card = el('article', 'review-card');
    const rating = el('div', 'review-stars');
    rating.setAttribute('role', 'img');
    rating.setAttribute('aria-label', review.rating + ' out of 5 stars');
    for (let i = 0; i < review.rating; i++) {
      const star = el('i', 'fa-solid fa-star');
      star.setAttribute('aria-hidden', 'true');
      rating.append(star);
    }
    const credit = el('div','review-credit');
    const name = review.reviewerDisplayName || channel?.title || review.associatedChannel;
    const source = review.avatarUrl || channel?.avatarUrl;
    if (source) {
      const avatar = el('img','review-avatar');
      avatar.alt = '';
      avatar.loading = 'lazy';
      avatar.width = avatar.height = 46;
      avatar.src = source.startsWith('data/youtube-avatars/') ? 'assets/previews/' + source.replace('.jpg','.webp') : source;
      credit.append(avatar);
    }
    const identity = el('div','reviewer');
    identity.append(el('strong','review-name',name), el('span','review-source',review.platform));
    credit.append(identity);
    if (channel?.channelUrl) {
      const link = el('a','circle-arrow');
      link.href = channel.channelUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.title = 'Visit ' + name + ' on YouTube';
      link.setAttribute('aria-label', link.title);
      link.append(el('i','fa-solid fa-arrow-right diagonal'));
      credit.append(link);
    }
    card.append(rating, el('blockquote','review-quote',review.reviewText), credit);
    return card;
  }
  async function getData(file) {
    const response = await fetch('data/' + file + '.json?v=studio-2');
    if (!response.ok) throw new Error('Could not load ' + file);
    return response.json();
  }
  async function setupReviews() {
    const [quotes, channels] = await Promise.all([getData('reviews'), getData('channels').catch(() => [])]);
    const sources = new Map(channels.map(channel => [channel.id,channel]));
    const group = el('div','reviews-group');
    group.append(...quotes.map(quote => reviewCard(quote, sources.get(quote.associatedChannelId))));
    const loop = group.cloneNode(true);
    loop.setAttribute('aria-hidden', 'true');
    loop.querySelectorAll('a').forEach(a => a.tabIndex = -1);
    reviews.append(group, loop);

    const pause = document.getElementById('reviews-pause');
    let paused = motion.matches;
    let visible = false, hovering = false, touching = false;
    let advanceTimer;
    function renderPause() {
      pause.setAttribute('aria-pressed', String(paused));
      pause.setAttribute('aria-label', paused ? 'Play moving reviews' : 'Pause moving reviews');
      pause.firstElementChild.className = paused ? 'fa-solid fa-play' : 'fa-solid fa-pause';
    }
    // Give readers a full, stationary quote between transitions.
    function sync() {
      clearTimeout(advanceTimer);
      if (paused || !visible || document.hidden || touching || hovering || rail.matches(':focus-within')) return;
      advanceTimer = setTimeout(() => step(1), 7200);
    }
    function step(direction) {
      const width = group.getBoundingClientRect().width;
      const stride = width / quotes.length;
      let current = Math.round(rail.scrollLeft / stride);
      if (current >= quotes.length || (direction < 0 && !current)) {
        current = current % quotes.length || (direction < 0 ? quotes.length : 0);
        rail.scrollLeft = current * stride;
      }
      rail.scrollTo({left: (current + direction) * stride, behavior: motion.matches ? 'instant' : 'smooth'});
      sync();
    }
    document.getElementById('reviews-prev').onclick = () => step(-1);
    document.getElementById('reviews-next').onclick = () => step(1);
    pause.onclick = () => { paused = !paused; renderPause(); sync(); };
    motion.addEventListener('change', () => { paused = motion.matches; renderPause(); sync(); });
    rail.addEventListener('pointerenter', e => { hovering = e.pointerType === 'mouse'; sync(); });
    rail.addEventListener('pointerleave', () => { hovering = false; sync(); });
    rail.addEventListener('touchstart', () => { touching = true; sync(); }, { passive: true });
    for (const name of ['touchend','touchcancel']) rail.addEventListener(name, () => { touching = false; sync(); }, {passive:true});
    rail.addEventListener('wheel', sync, {passive:true});
    rail.addEventListener('focusin', sync);
    rail.addEventListener('focusout', () => requestAnimationFrame(sync));
    document.addEventListener('visibilitychange', sync);
    renderPause();
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(rail);
    } else { visible = true; sync(); }
  }
  const reviewsReady = setupReviews().catch(() => {
    controls.hidden = true;
    reviews.textContent = 'Reviews are currently unavailable.';
  });

  // On a direct link the browser may jump before the dynamic sections have a height.
  // Correct that position once, unless the visitor has already started navigating.
  const entryHash = location.hash;
  const target = document.getElementById(entryHash.slice(1));
  if (target && target.closest('main') && target.id !== 'home') {
    const interaction = new AbortController();
    for (const name of ['wheel', 'touchstart', 'keydown', 'pointerdown']) {
      window.addEventListener(name, () => interaction.abort(), { passive: true, signal: interaction.signal });
    }
    const galleryReady = new Promise(resolve => {
      document.getElementById('thumbnail-collections').addEventListener('gallery-ready', resolve, { once: true });
    });
    Promise.all([reviewsReady, galleryReady, document.fonts.ready]).then(() => {
      requestAnimationFrame(() => {
        if (!interaction.signal.aborted && location.hash === entryHash) {
          target.scrollIntoView({ behavior: 'instant' });
        }
        interaction.abort();
      });
    });
  }
})();
