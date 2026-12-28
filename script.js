document.addEventListener("DOMContentLoaded", () => {

    const copyDiscord = document.getElementById('copy-discord');
    const discordStatus = document.getElementById('discord-copy-status');
    if (copyDiscord && discordStatus) {
        copyDiscord.addEventListener('click', async () => {
            try {
                if (!navigator.clipboard || !window.isSecureContext) throw new Error('Clipboard unavailable');
                await navigator.clipboard.writeText(document.getElementById('discord-username').textContent.trim());
                discordStatus.textContent = 'Discord username copied.';
                copyDiscord.textContent = 'Copied';
            } catch (_) {
                discordStatus.textContent = 'Select and copy the username shown above.';
            }
        });
    }

    // ============================================================
    // 1. MOBILE NAVBAR TOGGLE
    // ============================================================
    const menuBtn = document.getElementById('menu-icon');
    const navMenu = document.getElementById('navbar');

    menuBtn.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        menuBtn.classList.toggle('active');
        menuBtn.setAttribute('aria-expanded', String(navMenu.classList.contains('active')));
    });

    document.querySelectorAll('.navbar a').forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
            menuBtn.classList.remove('active');
            menuBtn.setAttribute('aria-expanded', 'false');
        });
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && navMenu.classList.contains('active')) {
            navMenu.classList.remove('active');
            menuBtn.classList.remove('active');
            menuBtn.setAttribute('aria-expanded', 'false');
            menuBtn.focus();
        }
    });


    // ============================================================
    // 2. ACTIVE NAV LINK ON SCROLL
    // ============================================================
    const sections = document.querySelectorAll("section[id]");
    const navLinks = document.querySelectorAll(".navbar a");
    const header = document.getElementById('header');
    const readingProgress = document.querySelector('.reading-progress span');
    let progressQueued = false;
    const updateReadingProgress = () => {
        const scrollable = document.documentElement.scrollHeight - window.innerHeight;
        readingProgress.style.transform = `scaleX(${scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0})`;
        progressQueued = false;
    };
    window.addEventListener('scroll', () => {
        if (!progressQueued) {
            progressQueued = true;
            requestAnimationFrame(updateReadingProgress);
        }
    }, { passive: true });
    window.addEventListener('resize', updateReadingProgress);
    updateReadingProgress();

    window.addEventListener("scroll", () => {
        const scrollY = window.pageYOffset;
        if (scrollY > 60) { header.classList.add('scrolled'); }
        else { header.classList.remove('scrolled'); }

        let current = "";
        sections.forEach(section => {
            if (scrollY >= section.offsetTop - 220)
                current = section.getAttribute("id");
        });

        navLinks.forEach(link => {
            link.classList.remove("active");
            if (link.getAttribute("href") === `#${current}`)
                link.classList.add("active");
        });
    });


    // ============================================================
    // 3. HERO THUMBNAIL WALL LOOP
    // ============================================================
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        document.querySelectorAll('.hero-thumbnail-track.auto-clone').forEach(track => {
            const sequence = track.querySelector('.hero-thumbnail-sequence');
            if (!sequence) return;

            const duplicate = sequence.cloneNode(true);
            duplicate.setAttribute('aria-hidden', 'true');
            duplicate.querySelectorAll('img').forEach(image => {
                image.loading = 'lazy';
                image.fetchPriority = 'low';
            });
            track.appendChild(duplicate);
            track.classList.add('is-looping');
        });
    }


    // ============================================================
    // 4. LIQUID TAB SLIDER  ← The "magic pill"
    // ============================================================
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabPanels = document.querySelectorAll('.tab-content');
    const slider = document.getElementById('tab-slider');
    const tabsWrap = document.getElementById('portfolio-tabs');

    function moveSlider(btn) {
        if (!slider || !tabsWrap) return;
        const wrapRect = tabsWrap.getBoundingClientRect();
        const btnRect = btn.getBoundingClientRect();
        slider.style.width = btnRect.width + 'px';
        slider.style.height = btnRect.height + 'px';
        slider.style.transform = `translate(${btnRect.left - wrapRect.left}px, ${btnRect.top - wrapRect.top}px)`;
    }

    // Init without transition (instant placement)
    const firstActive = document.querySelector('.tab-btn.active');
    if (firstActive) {
        requestAnimationFrame(() => {
            slider.style.transition = 'none';
            moveSlider(firstActive);
            requestAnimationFrame(() => { slider.style.transition = ''; });
        });
    }

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const target = btn.dataset.tab;
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            moveSlider(btn);   // liquid move!

            tabPanels.forEach(panel => {
                if (panel.id === `tab-${target}`) panel.classList.add('active');
                else panel.classList.remove('active');
            });
        });
    });

    window.addEventListener('resize', () => {
        const active = document.querySelector('.tab-btn.active');
        if (active) { slider.style.transition = 'none'; moveSlider(active); slider.style.transition = ''; }
    });


    // ============================================================
    // 5. LIGHTBOX
    // ============================================================
    const lightbox = document.getElementById('lightbox');
    const lbImg = document.getElementById('lightbox-img');
    const lbClose = document.getElementById('lightbox-close');
    const lbOverlay = document.getElementById('lightbox-overlay');
    const lbPrev = document.getElementById('lb-prev');
    const lbNext = document.getElementById('lb-next');
    let currentImages = [], currentIndex = 0, lightboxTrigger = null;

    const openLightbox = (imgs, idx) => {
        lightboxTrigger = document.activeElement;
        currentImages = imgs; currentIndex = idx;
        lbImg.src = currentImages[currentIndex];
        lightbox.classList.add('open');
        document.body.style.overflow = 'hidden';
        lbClose.focus();
    };
    const closeLightbox = () => {
        lightbox.classList.remove('open');
        document.body.style.overflow = '';
        if (lightboxTrigger) lightboxTrigger.focus();
        setTimeout(() => { lbImg.src = ''; }, 350);
    };
    const showPrev = () => {
        currentIndex = (currentIndex - 1 + currentImages.length) % currentImages.length;
        lbImg.style.opacity = '0';
        setTimeout(() => { lbImg.src = currentImages[currentIndex]; lbImg.style.opacity = '1'; }, 150);
    };
    const showNext = () => {
        currentIndex = (currentIndex + 1) % currentImages.length;
        lbImg.style.opacity = '0';
        setTimeout(() => { lbImg.src = currentImages[currentIndex]; lbImg.style.opacity = '1'; }, 150);
    };

    lbImg.style.transition = 'opacity 0.15s ease';
    lbClose.addEventListener('click', closeLightbox);
    lbOverlay.addEventListener('click', closeLightbox);
    lbPrev.addEventListener('click', showPrev);
    lbNext.addEventListener('click', showNext);
    document.addEventListener('keydown', e => {
        if (!lightbox.classList.contains('open')) return;
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowLeft') showPrev();
        if (e.key === 'ArrowRight') showNext();
        if (e.key === 'Tab') {
            const controls = [lbClose, lbPrev, lbNext];
            if (e.shiftKey && document.activeElement === controls[0]) { e.preventDefault(); controls[2].focus(); }
            else if (!e.shiftKey && document.activeElement === controls[2]) { e.preventDefault(); controls[0].focus(); }
        }
    });

    document.querySelectorAll('.tab-content').forEach(panel => {
        const items = panel.querySelectorAll('.grid-item');
        const images = Array.from(items).map(i => i.dataset.src);
        items.forEach((item, idx) => {
            item.setAttribute('tabindex', '0');
            item.setAttribute('role', 'button');
            item.setAttribute('aria-label', `Open ${item.querySelector('img')?.alt || 'design'}`);
            item.addEventListener('click', () => openLightbox(images, idx));
            item.addEventListener('keydown', event => {
                if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openLightbox(images, idx); }
            });
        });
    });


    // ============================================================
    // 6. CUSTOM CURSOR  ← Dual-layer with lerp lag
    // ============================================================
    const cursorDot = document.getElementById('cursor-dot');
    const cursorRing = document.getElementById('cursor-ring');
    let mouseX = -100, mouseY = -100;
    let ringX = -100, ringY = -100;

    document.addEventListener('mousemove', e => {
        mouseX = e.clientX; mouseY = e.clientY;
        // Dot snaps instantly
        cursorDot.style.left = mouseX + 'px';
        cursorDot.style.top = mouseY + 'px';
    });

    // Ring lags behind with lerp interpolation
    (function animateRing() {
        ringX += (mouseX - ringX) * 0.11;
        ringY += (mouseY - ringY) * 0.11;
        cursorRing.style.left = ringX + 'px';
        cursorRing.style.top = ringY + 'px';
        requestAnimationFrame(animateRing);
    })();

    // Hover state (ring swells + turns purple)
    document.querySelectorAll('a, button, .grid-item, .tab-btn, .contact-card, .service-card, .rate-card, .ab-card, .experience-card').forEach(el => {
        el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
        el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
    });

    // Click burst (ring collapses briefly)
    document.addEventListener('mousedown', () => document.body.classList.add('cursor-click'));
    document.addEventListener('mouseup', () => document.body.classList.remove('cursor-click'));

    document.addEventListener('mouseleave', () => {
        cursorDot.style.opacity = cursorRing.style.opacity = '0';
    });
    document.addEventListener('mouseenter', () => {
        cursorDot.style.opacity = cursorRing.style.opacity = '1';
    });


    // ============================================================
    // 7. CANVAS PARTICLE NETWORK
    // ============================================================
    const canvas = document.getElementById('bg-canvas');
    const ctx = canvas.getContext('2d');
    let W = canvas.width = window.innerWidth;
    let H = canvas.height = window.innerHeight;

    window.addEventListener('resize', () => {
        W = canvas.width = window.innerWidth;
        H = canvas.height = window.innerHeight;
    });

    const COLORS = ['rgba(56,189,248,', 'rgba(139,92,246,', 'rgba(20,184,166,', 'rgba(236,72,153,', 'rgba(99,102,241,'];
    const particles = Array.from({ length: 65 }, () => ({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.6 + 0.5,
        col: COLORS[Math.floor(Math.random() * COLORS.length)],
        alpha: Math.random() * 0.45 + 0.15,
    }));

    let cmx = -9999, cmy = -9999;
    document.addEventListener('mousemove', e => { cmx = e.clientX; cmy = e.clientY; });

    (function drawLoop() {
        ctx.clearRect(0, 0, W, H);

        particles.forEach(p => {
            // Gentle mouse attraction within 180px
            const dx = cmx - p.x, dy = cmy - p.y;
            const d = Math.sqrt(dx * dx + dy * dy);
            if (d < 180 && d > 0) { p.vx += (dx / d) * 0.011; p.vy += (dy / d) * 0.011; }

            // Speed limit
            const spd = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
            if (spd > 1.1) { p.vx *= 0.88; p.vy *= 0.88; }

            p.x += p.vx; p.y += p.vy;
            if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
            if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = p.col + p.alpha + ')';
            ctx.fill();
        });

        // Connection lines between nearby particles
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const a = particles[i], b = particles[j];
                const dx = a.x - b.x, dy = a.y - b.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 130) {
                    ctx.beginPath();
                    ctx.moveTo(a.x, a.y);
                    ctx.lineTo(b.x, b.y);
                    ctx.strokeStyle = `rgba(56,189,248,${(1 - dist / 130) * 0.15})`;
                    ctx.lineWidth = 0.6;
                    ctx.stroke();
                }
            }
        }
        requestAnimationFrame(drawLoop);
    })();


    // ============================================================
    // 8. ORB MOUSE PARALLAX (depth layers)
    // ============================================================
    const orbs = document.querySelectorAll('.orb');
    document.addEventListener('mousemove', e => {
        const rx = (e.clientX / window.innerWidth - 0.5);
        const ry = (e.clientY / window.innerHeight - 0.5);
        orbs.forEach((orb, i) => {
            const depth = (i + 1) * 7;
            // Compose with CSS animation via additional inline transform
            orb.style.setProperty('--px', `${rx * depth}px`);
            orb.style.setProperty('--py', `${ry * depth}px`);
        });
    });


    // ============================================================
    // 9. SCROLL REVEAL
    // ============================================================
    if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                entry.target.animate([
                    { opacity: 0.65, transform: 'translateY(18px)' },
                    { opacity: 1, transform: 'translateY(0)' }
                ], { duration: 550, easing: 'cubic-bezier(.22,1,.36,1)' });
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.12 });
        document.querySelectorAll('.section-header, .service-item, .grid-item, .production-steps li, .readability-context').forEach(el => revealObserver.observe(el));
    }


    // ============================================================
    // 10. STATS COUNTER ANIMATION
    // ============================================================
    const counterObs = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            const txt = el.textContent;
            const num = parseFloat(txt.replace(/[^0-9.]/g, ''));
            const pre = txt.match(/^[^0-9]*/)[0];
            const suf = txt.match(/[^0-9.]*$/)[0];
            if (isNaN(num)) return;

            let s = 0;
            const inc = num / (1200 / 16);
            const t = setInterval(() => {
                s += inc;
                if (s >= num) { el.textContent = pre + num + suf; clearInterval(t); }
                else { el.textContent = pre + Math.floor(s) + suf; }
            }, 16);
            counterObs.unobserve(el);
        });
    }, { threshold: 0.5 });

    document.querySelectorAll('.hero-stats .stat strong').forEach(el => counterObs.observe(el));

    // ============================================================
    // 11. CLIENT REVIEWS
    // ============================================================
    const reviewsMarquee = document.getElementById('reviews-marquee');
    const reviewsTrack = document.getElementById('reviews-track');
    if (reviewsMarquee) {
        ['prev', 'next'].forEach(direction => {
            document.getElementById(`reviews-${direction}`).addEventListener('click', () => {
                reviewsMarquee.scrollBy({ left: (direction === 'next' ? 1 : -1) * reviewsMarquee.clientWidth * 0.8, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
            });
        });
    }
    if (reviewsMarquee && reviewsTrack && !reviewsMarquee.closest('[hidden]')) {
        const loadJson = (path, message) => fetch(path).then(response => {
            if (!response.ok) throw new Error(message);
            return response.json();
        });

        Promise.all([
            loadJson('data/reviews.json', 'Reviews data unavailable'),
            loadJson('data/channels.json', 'Channels data unavailable').catch(() => [])
        ])
            .then(([reviews, channels]) => {
                const channelsBySource = new Map(channels.map(channel => [channel.sourceLabel, channel]));
                const reviewsGroup = document.createElement('div');
                reviewsGroup.className = 'reviews-group';

                reviews.forEach(review => {
                    const card = document.createElement('article');
                    card.className = 'review-card';
                    if (review.rating === 5) {
                        const verifiedRating = document.createElement('div');
                        verifiedRating.className = 'review-rating-row';
                        verifiedRating.setAttribute('aria-label', '5.0 out of 5');

                        const stars = document.createElement('div');
                        stars.className = 'review-stars';
                        stars.setAttribute('aria-hidden', 'true');
                        for (let starIndex = 0; starIndex < 5; starIndex += 1) {
                            const star = document.createElement('i');
                            star.className = 'fa-solid fa-star';
                            stars.appendChild(star);
                        }

                        const rating = document.createElement('span');
                        rating.className = 'review-rating';
                        rating.textContent = '5.0 out of 5';
                        verifiedRating.append(stars, rating);
                        card.appendChild(verifiedRating);
                    }

                    const text = document.createElement('p');
                    text.className = 'review-text';
                    text.textContent = review.reviewText;
                    card.appendChild(text);

                    if (review.endorsed) {
                        const endorsed = document.createElement('div');
                        endorsed.className = 'review-endorsed';
                        endorsed.textContent = 'Endorsed by client';
                        card.appendChild(endorsed);
                    }

                    const channel = channelsBySource.get(review.associatedChannel);
                    const reviewer = document.createElement('div');
                    reviewer.className = 'reviewer';
                    const avatarUrl = review.avatarUrl || channel?.avatarUrl;

                    const appendReviewFallback = () => {
                        const fallback = document.createElement('span');
                        fallback.className = 'review-avatar review-avatar-fallback';
                        fallback.setAttribute('role', 'img');
                        fallback.setAttribute('aria-label', 'YouTube profile image unavailable');
                        const icon = document.createElement('i');
                        icon.className = 'fa-regular fa-image';
                        icon.setAttribute('aria-hidden', 'true');
                        fallback.appendChild(icon);
                        reviewer.appendChild(fallback);
                    };

                    if (avatarUrl) {
                        const avatar = document.createElement('img');
                        avatar.className = 'review-avatar';
                        avatar.src = avatarUrl;
                        avatar.alt = `${channel.title || review.associatedChannel} YouTube profile`;
                        avatar.width = 54;
                        avatar.height = 54;
                        avatar.loading = 'lazy';
                        avatar.referrerPolicy = 'no-referrer';
                        avatar.addEventListener('error', () => {
                            const fallback = document.createElement('span');
                            fallback.className = 'review-avatar review-avatar-fallback';
                            fallback.setAttribute('role', 'img');
                            fallback.setAttribute('aria-label', 'YouTube profile image unavailable');
                            const icon = document.createElement('i');
                            icon.className = 'fa-regular fa-image';
                            icon.setAttribute('aria-hidden', 'true');
                            fallback.appendChild(icon);
                            avatar.replaceWith(fallback);
                        }, { once: true });
                        reviewer.appendChild(avatar);
                    } else {
                        appendReviewFallback();
                    }

                    const reviewerIdentity = document.createElement('div');
                    const reviewerName = document.createElement('strong');
                    reviewerName.className = 'reviewer-name';
                    reviewerName.textContent = review.reviewerDisplayName || channel?.title || review.associatedChannel;
                    const reviewerType = document.createElement('span');
                    reviewerType.className = 'reviewer-type';
                    reviewerType.textContent = review.platform || 'YouTube channel';
                    reviewerIdentity.append(reviewerName, reviewerType);
                    reviewer.appendChild(reviewerIdentity);
                    const reviewFooter = document.createElement('div');
                    reviewFooter.className = 'review-footer';
                    reviewFooter.appendChild(reviewer);

                    if (channel?.channelUrl) {
                        const visitChannel = document.createElement('a');
                        visitChannel.className = 'review-channel-link';
                        visitChannel.href = channel.channelUrl;
                        visitChannel.target = '_blank';
                        visitChannel.rel = 'noopener noreferrer';
                        visitChannel.setAttribute('aria-label', `Visit ${reviewerName.textContent} YouTube channel`);
                        visitChannel.append(
                            document.createTextNode('Visit Channel'),
                            document.createTextNode(' ')
                        );

                        const externalIcon = document.createElement('i');
                        externalIcon.className = 'fa-solid fa-arrow-up-right-from-square';
                        externalIcon.setAttribute('aria-hidden', 'true');
                        visitChannel.appendChild(externalIcon);
                        reviewFooter.appendChild(visitChannel);
                    }
                    card.appendChild(reviewFooter);
                    reviewsGroup.appendChild(card);
                });

                reviewsTrack.appendChild(reviewsGroup);

                const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                reviewsMarquee.classList.add('reviews-marquee--manual');
                const pauseButton = document.getElementById('reviews-pause');
                let userPaused = reducedMotion;
                let hovering = false;
                let touching = false;
                let visible = true;
                let lastFrame = 0;
                let reviewPosition = 0;
                pauseButton.setAttribute('aria-pressed', String(userPaused));
                pauseButton.setAttribute('aria-label', userPaused ? 'Play moving reviews' : 'Pause moving reviews');
                pauseButton.textContent = userPaused ? '▶' : '❚❚';
                pauseButton.addEventListener('click', () => {
                    userPaused = !userPaused;
                    pauseButton.setAttribute('aria-pressed', String(userPaused));
                    pauseButton.setAttribute('aria-label', userPaused ? 'Play moving reviews' : 'Pause moving reviews');
                    pauseButton.textContent = userPaused ? '▶' : '❚❚';
                });
                const duplicate = reviewsGroup.cloneNode(true);
                duplicate.setAttribute('aria-hidden', 'true');
                duplicate.querySelectorAll('a, button, [tabindex]').forEach(el => el.setAttribute('tabindex', '-1'));
                reviewsTrack.appendChild(duplicate);
                reviewsMarquee.addEventListener('mouseenter', () => { hovering = true; });
                reviewsMarquee.addEventListener('mouseleave', () => { hovering = false; });
                reviewsMarquee.addEventListener('touchstart', () => { touching = true; }, { passive: true });
                reviewsMarquee.addEventListener('touchend', () => { touching = false; }, { passive: true });
                reviewsMarquee.addEventListener('touchcancel', () => { touching = false; }, { passive: true });
                if ('IntersectionObserver' in window) {
                    new IntersectionObserver(entries => { visible = entries[0].isIntersecting; }).observe(reviewsMarquee);
                }
                function moveReviews(time) {
                    const elapsed = lastFrame ? Math.min(time - lastFrame, 50) : 0;
                    lastFrame = time;
                    if (!userPaused && !hovering && !touching && !document.hidden && visible && !document.getElementById('reviews').contains(document.activeElement)) {
                        reviewPosition += elapsed * 0.025;
                        if (reviewPosition >= reviewsGroup.offsetWidth) reviewPosition -= reviewsGroup.offsetWidth;
                        reviewsMarquee.scrollLeft = reviewPosition;
                    } else reviewPosition = reviewsMarquee.scrollLeft;
                    requestAnimationFrame(moveReviews);
                }
                requestAnimationFrame(moveReviews);
                const finePointer = window.matchMedia('(pointer: fine)').matches;
                const autoMove = false; // The local draft rail is browsed manually.
                if (!autoMove) reviewsMarquee.classList.add('reviews-marquee--manual');

                if (autoMove) {
                    const duplicateGroup = reviewsGroup.cloneNode(true);
                    duplicateGroup.setAttribute('aria-hidden', 'true');
                    duplicateGroup.inert = true;
                    duplicateGroup.querySelectorAll('a, button, input, select, textarea, [tabindex]')
                        .forEach(element => element.setAttribute('tabindex', '-1'));
                    reviewsTrack.appendChild(duplicateGroup);

                    reviewsMarquee.addEventListener('touchstart', () => {
                        reviewsTrack.style.animationPlayState = 'paused';
                    }, { passive: true });
                    reviewsMarquee.addEventListener('touchend', () => {
                        if (!document.hidden) reviewsTrack.style.removeProperty('animation-play-state');
                    }, { passive: true });
                    reviewsMarquee.addEventListener('touchcancel', () => {
                        if (!document.hidden) reviewsTrack.style.removeProperty('animation-play-state');
                    }, { passive: true });

                    if (finePointer) {
                        reviewsGroup.querySelectorAll('.review-card').forEach(card => {
                            card.addEventListener('pointermove', event => {
                                if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
                                const bounds = card.getBoundingClientRect();
                                const x = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
                                const y = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));
                                card.style.setProperty('--review-tilt-x', `${(0.5 - y) * 8}deg`);
                                card.style.setProperty('--review-tilt-y', `${(x - 0.5) * 8}deg`);
                                card.style.setProperty('--review-light-x', `${x * 100}%`);
                                card.style.setProperty('--review-light-y', `${y * 100}%`);
                            });
                            card.addEventListener('pointerleave', () => {
                                card.style.removeProperty('--review-tilt-x');
                                card.style.removeProperty('--review-tilt-y');
                                card.style.removeProperty('--review-light-x');
                                card.style.removeProperty('--review-light-y');
                            });
                        });
                    }

                    document.addEventListener('visibilitychange', () => {
                        if (document.hidden) reviewsTrack.style.animationPlayState = 'paused';
                        else reviewsTrack.style.removeProperty('animation-play-state');
                    });
                }
            })
            .catch(() => {
                const message = document.createElement('p');
                message.className = 'review-status';
                message.textContent = 'Reviews are currently unavailable.';
                reviewsTrack.appendChild(message);
            });
    }


    // ============================================================
    // 13. THUMBNAIL COLLECTION CAROUSELS
    // ============================================================
    const thumbnailContainer = document.getElementById('thumbnail-collections');
    if (thumbnailContainer) {
        fetch('data/thumbnails.json')
            .then(response => {
                if (!response.ok) throw new Error('Thumbnail data unavailable');
                return response.json();
            })
            .then(collections => {
                const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                const localArtwork = Array.from(thumbnailContainer.querySelectorAll('.marquee-track > img'));
                const nonemptyCollections = collections.filter(collection => collection.items && collection.items.length);

                nonemptyCollections.forEach((collection, collectionIndex) => {

                    const card = document.createElement('article');
                    card.className = 'thumbnail-card';

                    const frame = document.createElement('a');
                    frame.className = 'thumbnail-image-link';
                    frame.target = '_blank';
                    frame.rel = 'noopener noreferrer';

                    const image = document.createElement('img');
                    image.className = 'thumbnail-image';
                    image.alt = 'YouTube video thumbnail';
                    image.width = 1280;
                    image.height = 720;
                    image.loading = 'lazy';
                    image.decoding = 'async';
                    image.referrerPolicy = 'no-referrer';
                    image.setAttribute('aria-hidden', 'true');
                    frame.appendChild(image);
                    const secondImage = image.cloneNode();
                    frame.appendChild(secondImage);

                    const failed = document.createElement('span');
                    failed.className = 'thumbnail-failed';
                    failed.textContent = 'Thumbnail unavailable';
                    failed.hidden = true;
                    frame.appendChild(failed);

                    const watchCue = document.createElement('span');
                    watchCue.className = 'thumbnail-watch';
                    watchCue.textContent = 'YouTube ↗';
                    watchCue.setAttribute('aria-hidden', 'true');
                    watchCue.hidden = true;
                    frame.appendChild(watchCue);

                    const controls = document.createElement('div');
                    controls.className = 'thumbnail-controls';

                    const previous = document.createElement('button');
                    previous.type = 'button';
                    previous.className = 'thumbnail-nav thumbnail-prev';
                    previous.setAttribute('aria-label', 'Previous thumbnail');
                    previous.innerHTML = '<i class="fa-solid fa-chevron-left" aria-hidden="true"></i>';

                    const position = document.createElement('span');
                    position.className = 'thumbnail-position';
                    position.setAttribute('aria-live', 'polite');

                    const next = document.createElement('button');
                    next.type = 'button';
                    next.className = 'thumbnail-nav thumbnail-next';
                    next.setAttribute('aria-label', 'Next thumbnail');
                    next.innerHTML = '<i class="fa-solid fa-chevron-right" aria-hidden="true"></i>';

                    controls.append(previous, position, next);
                    card.append(frame, controls);
                    const insertAfter = localArtwork[Math.floor(collectionIndex * localArtwork.length / nonemptyCollections.length)];
                    if (insertAfter) insertAfter.after(card);
                    else thumbnailContainer.appendChild(card);

                    let index = 0;
                    let timer = null;
                    let paused = reducedMotion;
                    let imageRequest = 0;
                    let activeImage = null;

                    const showItem = (nextIndex) => {
                        const requestId = ++imageRequest;
                        index = (nextIndex + collection.items.length) % collection.items.length;
                        const item = collection.items[index];
                        const imageSources = [...new Set([
                            item.thumbnailUrl,
                            item.remoteThumbnailUrl,
                            `https://i.ytimg.com/vi/${item.videoId}/maxresdefault.jpg`,
                            `https://i.ytimg.com/vi/${item.videoId}/hqdefault.jpg`,
                            `https://i.ytimg.com/vi/${item.videoId}/mqdefault.jpg`
                        ].filter(Boolean))];
                        let sourceIndex = 0;

                        const loader = new Image();
                        loader.referrerPolicy = 'no-referrer';
                        loader.onload = async () => {
                            if (requestId !== imageRequest) return;
                            const incoming = activeImage === image ? secondImage : image;
                            incoming.src = loader.src;
                            // The project's cached 480×360 YouTube images have 45px black bars
                            // on each side of their 16:9 artwork. Trim only those bars in CSS.
                            incoming.classList.toggle('has-letterbox',
                                loader.naturalWidth === 480 && loader.naturalHeight === 360 &&
                                /\/data\/youtube-thumbnails\//.test(new URL(loader.src, document.baseURI).pathname));
                            if (incoming.decode) {
                                try { await incoming.decode(); } catch (_) { /* Already loaded; display the available image. */ }
                            }
                            if (requestId !== imageRequest) return;
                            failed.hidden = true;
                            watchCue.hidden = false;
                            frame.href = item.videoUrl;
                            frame.setAttribute('aria-label', `Open YouTube video ${item.videoId} in a new tab`);
                            position.textContent = `${index + 1} / ${collection.items.length}`;
                            incoming.setAttribute('aria-hidden', 'false');
                            const outgoing = activeImage;
                            if (outgoing) outgoing.style.zIndex = '1';
                            incoming.classList.remove('is-visible');
                            incoming.style.zIndex = '2';
                            // Keep the old artwork underneath until the incoming layer is fully visible.
                            void incoming.offsetWidth;
                            incoming.classList.add('is-visible');
                            activeImage = incoming;
                            if (outgoing) {
                                outgoing.setAttribute('aria-hidden', 'true');
                                window.setTimeout(() => {
                                    if (activeImage !== outgoing) outgoing.classList.remove('is-visible');
                                }, reducedMotion ? 0 : 700);
                            }
                        };
                        const loadNextSource = () => {
                            if (requestId !== imageRequest) return;
                            if (sourceIndex >= imageSources.length) {
                                if (!activeImage) failed.hidden = false;
                                return;
                            }
                            loader.src = imageSources[sourceIndex++];
                        };
                        loader.onerror = () => {
                            if (requestId !== imageRequest) return;
                            loadNextSource();
                        };
                        loadNextSource();

                        const nextItem = collection.items[(index + 1) % collection.items.length];
                        const nextThumbnailUrl = nextItem.thumbnailUrl || nextItem.remoteThumbnailUrl;
                        if (nextThumbnailUrl) {
                            const preload = new Image();
                            preload.src = nextThumbnailUrl;
                        }
                    };

                    const stopTimer = () => {
                        if (timer) {
                            window.clearInterval(timer);
                            timer = null;
                        }
                    };

                    const startTimer = () => {
                        stopTimer();
                        if (paused || reducedMotion || document.hidden) return;
                        timer = window.setInterval(() => showItem(index + 1), 5700 + (collectionIndex % 7) * 260);
                    };

                    const pause = () => {
                        paused = true;
                        stopTimer();
                    };
                    const resume = () => {
                        paused = false;
                        startTimer();
                    };

                    card.addEventListener('mouseenter', () => {
                        card.classList.add('is-hovered');
                        pause();
                    });
                    card.addEventListener('mouseleave', () => {
                        card.classList.remove('is-hovered');
                        resume();
                    });
                    card.addEventListener('focusin', () => {
                        card.classList.add('is-hovered');
                        pause();
                    });
                    card.addEventListener('focusout', event => {
                        if (!card.contains(event.relatedTarget)) {
                            card.classList.remove('is-hovered');
                            resume();
                        }
                    });
                    previous.addEventListener('click', () => showItem(index - 1));
                    next.addEventListener('click', () => showItem(index + 1));

                    document.addEventListener('visibilitychange', () => {
                        if (document.hidden) stopTimer();
                        else if (!paused) startTimer();
                    });

                    showItem(0);
                    startTimer();
                });
            })
            .catch(() => {
                const message = document.createElement('p');
                message.className = 'thumbnail-status';
                message.textContent = 'Thumbnail collections are currently unavailable.';
                thumbnailContainer.appendChild(message);
            });
    }

});
