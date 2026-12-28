(() => {
    const section = document.getElementById('mobile-readability');
    if (!section) return;

    const devices = section.querySelector('.visibility-devices');
    const laptopColumn = section.querySelector('.laptop-column');
    const phoneColumn = section.querySelector('.phone-column');
    const desktopGrid = document.getElementById('desktop-feed-grid');
    const mobileGrid = document.getElementById('mobile-feed-grid');
    const phone = section.querySelector('.phone');
    const desktopRange = document.getElementById('desktop-size');
    const mobileRange = document.getElementById('mobile-size');
    const desktopOutput = document.getElementById('desktop-measured');
    const mobileOutput = document.getElementById('mobile-measured');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    function animateIn(element) {
        if (reduceMotion.matches || !element.animate) return;
        element.animate([
            { opacity: .7, transform: 'translateY(8px)' },
            { opacity: 1, transform: 'translateY(0)' }
        ], { duration: 260, easing: 'ease-out' });
    }

    function measure() {
        const desktopImage = desktopGrid.querySelector('.is-selected img');
        const mobileImage = mobileGrid.querySelector('.is-selected img');
        const desktopWidth = desktopImage.getBoundingClientRect().width;
        const mobileWidth = mobileImage.getBoundingClientRect().width;
        const phoneWidth = phone.getBoundingClientRect().width;
        if (desktopWidth) desktopOutput.textContent = `${Math.round(desktopWidth)} px visible`;
        if (mobileWidth) mobileOutput.textContent = `${Math.round(mobileWidth)} px thumbnail · ${Math.round(phoneWidth)} px phone`;
    }

    function updateRange(range) {
        const value = Number(range.value);
        const percentage = 100 * (value - Number(range.min)) / (Number(range.max) - Number(range.min));
        range.style.setProperty('--fill', `${percentage}%`);
        if (range === desktopRange) desktopGrid.style.setProperty('--desktop-thumb', `${value}px`);
        else phone.style.setProperty('--phone-width', `${value}px`);
        requestAnimationFrame(measure);
    }

    [desktopRange, mobileRange].forEach(range => {
        range.addEventListener('input', () => updateRange(range));
        updateRange(range);
    });

    section.querySelectorAll('.size-control').forEach(control => {
        const range = control.querySelector('input[type="range"]');
        control.querySelectorAll('[data-step]').forEach(button => {
            button.addEventListener('click', () => {
                if (button.dataset.step === '1') range.stepUp();
                else range.stepDown();
                updateRange(range);
            });
        });
        control.querySelector('[data-reset]').addEventListener('click', () => {
            range.value = range.defaultValue;
            updateRange(range);
        });
    });

    section.querySelectorAll('.visibility-choice').forEach(button => {
        button.addEventListener('click', () => {
            section.querySelectorAll('.visibility-choice').forEach(choice => {
                const selected = choice === button;
                choice.classList.toggle('is-active', selected);
                choice.setAttribute('aria-pressed', String(selected));
            });
            [desktopGrid, mobileGrid].forEach(grid => {
                const cards = Array.from(grid.querySelectorAll('.feed-card'));
                cards.forEach(card => card.classList.toggle('is-selected', card.dataset.design === button.dataset.choice));
                const selected = cards.find(card => card.dataset.design === button.dataset.choice);
                if (selected) { grid.prepend(selected); animateIn(selected); }
            });
            section.querySelector('.phone-feed-scroll').scrollTop = 0;
            requestAnimationFrame(measure);
        });
    });

    section.querySelectorAll('[data-mode]').forEach(button => {
        button.addEventListener('click', () => {
            const mode = button.dataset.mode;
            devices.dataset.view = mode;
            laptopColumn.hidden = mode === 'mobile';
            phoneColumn.hidden = mode === 'desktop';
            if (!laptopColumn.hidden) animateIn(laptopColumn);
            if (!phoneColumn.hidden) animateIn(phoneColumn);
            section.querySelectorAll('[data-mode]').forEach(item => {
                const selected = item === button;
                item.classList.toggle('is-active', selected);
                item.setAttribute('aria-pressed', String(selected));
            });
            requestAnimationFrame(measure);
        });
    });

    if ('ResizeObserver' in window) {
        const observer = new ResizeObserver(measure);
        observer.observe(desktopGrid);
        observer.observe(mobileGrid);
        observer.observe(phone);
        section.querySelectorAll('.feed-card img').forEach(image => observer.observe(image));
    } else window.addEventListener('resize', measure);

    if ('IntersectionObserver' in window && !reduceMotion.matches) {
        const observer = new IntersectionObserver((entries, current) => {
            if (!entries[0].isIntersecting) return;
            section.querySelector('.visibility-heading').animate([
                { opacity: .65, transform: 'translateY(18px)' },
                { opacity: 1, transform: 'translateY(0)' }
            ], { duration: 600, easing: 'cubic-bezier(.22,1,.36,1)' });
            current.disconnect();
        }, { threshold: .12 });
        observer.observe(section);
    }
})();
