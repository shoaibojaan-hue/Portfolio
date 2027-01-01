(() => {
    const tabs = document.getElementById('portfolio-tabs');
    const showcase = document.getElementById('thumbnail-collections');
    if (!tabs || !showcase) return;

    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const slider = document.getElementById('tab-slider');
    const buttons = [...tabs.querySelectorAll('.tab-btn')];
    const panels = buttons.map(button => document.getElementById('tab-' + button.dataset.tab));
    const lightbox = document.getElementById('lightbox');
    const preview = document.getElementById('lightbox-img');
    const close = document.getElementById('lightbox-close');
    const previous = document.getElementById('lb-prev');
    const next = document.getElementById('lb-next');
    const toolbar = document.createElement('div');
    toolbar.className = 'gallery-toolbar';
    tabs.before(toolbar);
    toolbar.append(tabs);

    function control(className, label, icon) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = className;
        button.setAttribute('aria-label', label);
        button.innerHTML = '<i class="fa-solid fa-' + icon + '" aria-hidden="true"></i>';
        return button;
    }

    // Track the selected pill across rows, including after a font or size change.
    let selected = Math.max(0, buttons.findIndex(button => button.classList.contains('active')));
    function alignPill(smooth = false) {
        const button = buttons[selected];
        slider.style.width = button.offsetWidth + 'px';
        slider.style.height = button.offsetHeight + 'px';
        slider.style.transform = 'translate(' + button.offsetLeft + 'px,' + button.offsetTop + 'px)';
        tabs.scrollTo({
            left: button.offsetLeft + (button.offsetWidth - tabs.clientWidth) / 2,
            behavior: smooth && !motion.matches ? 'smooth' : 'auto'
        });
    }

    function select(index, focus = true) {
        selected = index;
        buttons.forEach((button, i) => {
            const active = i === index;
            button.classList.toggle('active', active);
            button.setAttribute('aria-selected', String(active));
            button.tabIndex = active ? 0 : -1;
            panels[i].classList.toggle('active', active);
            panels[i].hidden = !active;
        });
        if (focus) buttons[index].focus({ preventScroll: true });
        alignPill(focus);
    }

    tabs.setAttribute('role', 'tablist');
    tabs.setAttribute('aria-label', 'Thumbnail categories');
    buttons.forEach((button, i) => {
        button.id = 'filter-' + button.dataset.tab;
        button.setAttribute('role', 'tab');
        button.setAttribute('aria-controls', panels[i].id);
        panels[i].setAttribute('role', 'tabpanel');
        panels[i].setAttribute('aria-labelledby', button.id);
        button.addEventListener('click', () => select(i));
        button.addEventListener('keydown', event => {
            const count = buttons.length;
            const target = {
                ArrowLeft: (i + count - 1) % count,
                ArrowRight: (i + 1) % count,
                Home: 0,
                End: count - 1
            }[event.key];
            if (target === undefined) return;
            event.preventDefault();
            select(target);
        });
    });
    select(selected, false);
    if (document.fonts) document.fonts.ready.then(() => alignPill());
    if ('ResizeObserver' in window) new ResizeObserver(() => alignPill()).observe(tabs);
    else window.addEventListener('resize', () => alignPill());

    // A single scheduler advances one visible card at a time. Offscreen cards
    // don't fetch their first file until they approach the viewport.
    const play = control('gallery-play', '', 'pause');
    toolbar.append(play);
    let paused = motion.matches;
    let timer;
    const visible = new Set();
    const slides = new WeakMap();
    function schedule(first = true) {
        if (paused || document.hidden || lightbox.classList.contains('open') || !visible.size) {
            clearTimeout(timer);
            timer = null;
            return;
        }
        if (timer) return;
        timer = setTimeout(() => {
            timer = null;
            const card = visible.values().next().value;
            visible.delete(card);
            visible.add(card);
            if (!card.matches(':hover, :focus-within')) slides.get(card).advance();
            schedule(false);
        }, first ? 3200 : Math.max(950, 5700 / visible.size));
    }
    function setPaused(value) {
        paused = value;
        play.title = paused ? 'Play thumbnail rotation' : 'Pause thumbnail rotation';
        play.setAttribute('aria-label', play.title);
        play.firstChild.className = paused ? 'fa-solid fa-play' : 'fa-solid fa-pause';
        schedule();
    }
    setPaused(paused);
    play.addEventListener('click', () => setPaused(!paused));
    motion.addEventListener('change', event => setPaused(event.matches));
    document.addEventListener('visibilitychange', () => schedule());
    const nearby = window.IntersectionObserver && new IntersectionObserver(entries => {
        for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            nearby.unobserve(entry.target);
            slides.get(entry.target).load();
        }
    }, { rootMargin: '270px 0px' });
    const inView = window.IntersectionObserver && new IntersectionObserver(entries => {
        for (const { target, intersectionRatio } of entries) {
            if (intersectionRatio >= 0.35) visible.add(target);
            else visible.delete(target);
        }
        schedule();
    }, { threshold: 0.35 });
    play.hidden = !inView;

    // The preview stays on the last image the visitor chose, even after closing.
    let previewItems, previewIndex, trigger, onPreviewClose;
    const counter = document.createElement('span');
    counter.className = 'lightbox-counter';
    counter.setAttribute('aria-live', 'polite');
    preview.after(counter);
    function movePreview(step) {
        previewIndex = (previewIndex + step + previewItems.length) % previewItems.length;
        const item = previewItems[previewIndex];
        // Show the cached preview while the full-size original is in transit.
        preview.src = item.thumbnailUrl;
        preview.alt = item.name;
        const full = new Image();
        full.onload = () => {
            if (lightbox.classList.contains('open') && previewItems[previewIndex] === item) {
                preview.src = full.src;
            }
        };
        full.src = item.original;
        counter.textContent = (previewIndex + 1) + ' / ' + previewItems.length;
    }
    function openPreview(items, index, frame, done) {
        previewItems = items;
        previewIndex = index;
        trigger = frame;
        onPreviewClose = done;
        next.hidden = previous.hidden = counter.hidden = items.length < 2;
        movePreview(0);
        lightbox.classList.add('open');
        document.documentElement.classList.add('preview-open');
        close.focus({ preventScroll: true });
        schedule();
    }
    function closePreview() {
        lightbox.classList.remove('open');
        document.documentElement.classList.remove('preview-open');
        preview.removeAttribute('src');
        onPreviewClose(previewIndex);
        trigger.focus({ preventScroll: true });
        schedule();
    }
    close.addEventListener('click', closePreview);
    document.getElementById('lightbox-overlay').addEventListener('click', closePreview);
    previous.addEventListener('click', () => movePreview(-1));
    next.addEventListener('click', () => movePreview(1));
    lightbox.addEventListener('keydown', event => {
        if (event.key === 'Escape') closePreview();
        if (event.key === 'ArrowLeft') movePreview(-1);
        if (event.key === 'ArrowRight') movePreview(1);
        if (event.key === 'Tab') {
            event.preventDefault();
            const focusable = [close, previous, next].filter(button => !button.hidden);
            const index = focusable.indexOf(document.activeElement);
            focusable[(index + (event.shiftKey ? -1 : 1) + focusable.length) % focusable.length].focus();
        }
    });
    let touch;
    preview.addEventListener('touchstart', event => {
        touch = event.touches.length === 1 ? event.touches[0] : null;
    }, { passive: true });
    preview.addEventListener('touchend', event => {
        if (!touch) return;
        const dx = event.changedTouches[0].clientX - touch.clientX;
        const dy = event.changedTouches[0].clientY - touch.clientY;
        if (Math.abs(dx) > Math.max(40, Math.abs(dy))) movePreview(dx < 0 ? 1 : -1);
        touch = null;
    }, { passive: true });

    function createCard(items) {
        const card = document.createElement('article');
        card.className = 'thumbnail-card';
        const video = Boolean(items[0].videoUrl);
        const frame = document.createElement(video ? 'a' : 'button');
        frame.className = 'thumbnail-image-link';
        const media = document.createElement('span');
        media.className = 'thumbnail-media';
        const details = document.createElement('span');
        details.className = 'thumbnail-details';
        const title = document.createElement('span');
        const cue = document.createElement('span');
        cue.setAttribute('aria-hidden', 'true');
        if (video) {
            frame.target = '_blank';
            frame.rel = 'noopener noreferrer';
            cue.className = 'thumbnail-watch';
            cue.innerHTML = 'YouTube <i class="fa-solid fa-arrow-up-right-from-square"></i>';
        } else {
            frame.type = 'button';
            frame.setAttribute('aria-haspopup', 'dialog');
            cue.className = 'thumbnail-zoom';
            cue.innerHTML = '<i class="fa-solid fa-expand"></i>';
            frame.addEventListener('click', () => openPreview(items, index, frame, show));
        }
        details.append(cue, title);
        frame.append(media, details);
        card.append(frame);
        const dots = document.createElement('span');
        if (items.length > 1) {
            dots.className = 'thumbnail-position';
            dots.setAttribute('aria-hidden', 'true');
            items.forEach(() => dots.append(document.createElement('span')));
            const back = control('thumbnail-nav thumbnail-prev', 'Previous thumbnail', 'chevron-left');
            const forward = control('thumbnail-nav thumbnail-next', 'Next thumbnail', 'chevron-right');
            back.addEventListener('click', () => show(requested - 1, -1));
            forward.addEventListener('click', () => show(requested + 1));
            card.append(back, dots, forward);
        }
        let index = 0, requested = 0, requestId = 0, active;
        function describe() {
            const item = items[index];
            const position = (index + 1) + ' of ' + items.length;
            const text = video ? 'YouTube ' + item.name + ', watch in a new tab' : 'Enlarge ' + item.name;
            title.textContent = item.name;
            title.title = item.name;
            card.setAttribute('aria-label', item.name + ', ' + position);
            frame.setAttribute('aria-label', text + ', ' + position);
            if (video) frame.href = item.videoUrl;
            [...dots.children].forEach((dot, i) => dot.classList.toggle('current', i === index));
        }
        function show(target, direction = 1) {
            const id = ++requestId;
            const current = requested = (target + items.length) % items.length;
            if (current === index && active) return;
            const item = items[current];
            const image = new Image();
            image.className = 'thumbnail-image';
            image.alt = item.name;
            image.decoding = 'async';
            image.referrerPolicy = 'no-referrer';
            let fallback = item.original || item.remoteThumbnailUrl;
            image.onerror = () => {
                if (id !== requestId) return;
                if (fallback) {
                    image.src = fallback;
                    fallback = null;
                } else if (!active) card.classList.add('unavailable');
            };
            image.onload = async () => {
                if (id !== requestId) return;
                try { await image.decode(); } catch { /* A loaded image can still be displayed. */ }
                if (id !== requestId) return;
                const old = active;
                if (old && visible.has(card) && !motion.matches) {
                    image.classList.add(direction === 1 ? 'arrive-next' : 'arrive-prev');
                    const finish = () => {
                        old.remove();
                        image.classList.remove('arrive-next', 'arrive-prev');
                        image.removeEventListener('animationend', finish);
                        image.removeEventListener('animationcancel', finish);
                    };
                    image.addEventListener('animationend', finish);
                    image.addEventListener('animationcancel', finish);
                } else old?.remove();
                media.append(image);
                active = image;
                index = current;
                describe();
                card.classList.remove('unavailable');
            };
            image.src = item.thumbnailUrl;
        }
        describe();
        slides.set(card, {
            load: () => show(requested),
            advance: () => { if (active || card.classList.contains('unavailable')) show(requested + 1); }
        });
        if (nearby) nearby.observe(card);
        else show(0);
        if (inView && items.length > 1) inView.observe(card);
        return card;
    }

    // Keep sets together and balance the last two cards, e.g. 4 becomes 2+2.
    function group(items) {
        const sets = [];
        for (let i = 0; i < items.length;) {
            const size = items.length - i === 4 ? 2 : 3;
            sets.push(items.slice(i, i + size));
            i += size;
        }
        return sets;
    }
    function interleave(lists) {
        const result = [];
        for (let i = 0; lists.some(list => i < list.length); i++) {
            for (const list of lists) if (list[i]) result.push(list[i]);
        }
        return result;
    }
    function render(grid, groups) {
        const cards = groups.map(createCard);
        const more = control('portfolio-more', 'Show more', 'chevron-down');
        const label = document.createElement('span');
        more.prepend(label);
        grid.replaceChildren(...cards);
        grid.after(more);
        if (!grid.id) grid.id = grid.parentElement.id + '-grid';
        more.setAttribute('aria-controls', grid.id);
        more.removeAttribute('aria-label');
        let expanded = false, limit;
        function layout() {
            limit = 6 * Number(getComputedStyle(grid).getPropertyValue('--gallery-columns') || 3);
            if (cards.length <= limit) expanded = false;
            cards.forEach((card, i) => { card.hidden = !expanded && i >= limit; });
            more.hidden = cards.length <= limit;
            label.textContent = expanded ? 'Show less' : 'Show more';
            more.setAttribute('aria-expanded', String(expanded));
        }
        more.addEventListener('click', () => {
            expanded = !expanded;
            layout();
            if (expanded) cards[limit].firstElementChild.focus({ preventScroll: true });
            else more.scrollIntoView({ block: 'center' });
        });
        layout();
        if ('ResizeObserver' in window) new ResizeObserver(layout).observe(grid);
        else window.addEventListener('resize', layout);
    }

    // Title order follows the source file numbers. The combined view uses handpicked covers.
    const series = {
        documentary: { path: 'Documentary Thumbnails/Doc Thumbnail', order: [1, 8, 5, 6, 3, 9, 2, 10, 7] },
        gardening: { path: 'Gardening Thumbnail/Green Thumbnail', order: [5, 9, 2, 7, 11, 4, 1, 8, 6, 10] },
        geopolitical: { path: 'GeoPolitical Thumbnails/Geo Thumbnail', order: [2, 7, 4, 9, 6, 1, 3, 8, 5] },
        tutorial: { path: 'Tutorial Thumbnails/Tutor Thumbnail', order: [7, 12, 2, 15, 9, 4, 17, 6, 11, 3, 14] },
        psychological: { path: 'psychological Thumbnail/psy Thumbnail', order: [3, 6, 8, 1, 10, 5, 7, 2, 9] },
    };
    const titles = {
        documentary: [
            'The Invisible Trap', 'Plan Failed', 'Break the Silence', 'Trade Backfired',
            'He Broke Football', 'Enough', 'Hidden Burden', 'This Is Elon Musk',
            'Bill Gates, The Great Innovator', 'Welcome to Dubai'
        ],
        gardening: [
            'Sharp at 90', 'More Than Eggs', 'Why Called Weed?', 'Why Called Weed? · Hemp',
            'We Poison This', 'Live to 100', 'Now a Weed', 'Why Destroy This?', 'Banned',
            'Why Not Here?', 'Their Daily Leaf'
        ],
        geopolitical: [
            'No Exit', 'Plan Failed', 'Change Delayed', 'Trade Backfired', 'No Exit · Road Sign',
            'This Is Elon Musk', 'System Trap', 'Scale Trap', 'Bill Gates, The Great Innovator'
        ],
        tutorial: [
            'Ronaldo Retouching', 'Earbuds Poster', 'Speaker Ad', 'Lemon Juice Ad', 'Black Friday Poster',
            'Dull Image to Pop!', 'Car Rental Post', 'Business Poster', 'Ketchup Ad', 'Gym Poster',
            'Soft Drink Ad', 'Berry Ad', 'Coffee Poster', 'Ketchup Before & After', 'AI Tools',
            'Three Changes', 'Premium vs. Basic'
        ],
        psychological: [
            'Enough', 'People Who Don’t Post', 'No Digital Trace', 'People Who Don’t Post · Blue',
            'Anonymous · Blue', 'No Digital Trace · Blue', 'Anonymous · Red',
            'Hidden Identity · Blue', 'Hidden Identity · Red', 'Break the Silence'
        ]
    };

    const artwork = panels.slice(1).map((panel, i) => {
        const category = buttons[i + 1].dataset.tab;
        const seriesInfo = series[category];
        const items = titles[category].map((name, index) => {
            const original = seriesInfo.path + ' (' + (index + 1) + ').jpg';
            return { original, name, thumbnailUrl: 'assets/previews/' + original.replace(/\.jpg$/i, '.webp') };
        });
        render(panel.querySelector('.portfolio-grid'), group(items));
        const ordered = new Set(seriesInfo.order.map(number => items[number - 1]));
        items.forEach(item => ordered.add(item));
        return [...ordered];
    });
    // Start with a mix of documentary, psychology, gardening, geopolitics and tutorial work.
    const combined = ['documentary', 'psychological', 'gardening', 'geopolitical', 'tutorial']
        .map(category => artwork[buttons.findIndex(button => button.dataset.tab === category) - 1]);
    // Six originals belong to two categories. Keep both filters complete,
    // but show each artwork only once in the combined gallery.
    const seen = new Set();
    const local = interleave(combined.map(items => group(items.filter(item => {
        if (seen.has(item.name)) return false;
        seen.add(item.name);
        return true;
    }))));
    showcase.replaceChildren(...Array.from({ length: 18 }, () => document.createElement('div')));
    showcase.setAttribute('aria-busy', 'true');
    fetch('data/thumbnails.json')
        .then(response => response.ok ? response.json() : [])
        .then(collections => interleave(collections.map(collection =>
            group(collection.items.map(item => ({ ...item, name: collection.sourceChannelRef }))))))
        .catch(() => [])
        .then(videos => {
            render(showcase, interleave([local, videos]));
            showcase.removeAttribute('aria-busy');
            showcase.dispatchEvent(new Event('gallery-ready'));
        });
})();
