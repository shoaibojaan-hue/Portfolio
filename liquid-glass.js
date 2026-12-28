(() => {
    const glass = document.querySelector('.glass-nav');
    if (!glass || !window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return;
    let frame = 0;
    let x = 0, y = 0;
    glass.addEventListener('pointermove', event => {
        if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
        x = event.clientX; y = event.clientY;
        if (frame) return;
        frame = requestAnimationFrame(() => {
            const rect = glass.getBoundingClientRect();
            glass.style.setProperty('--glass-pointer-x', `${Math.max(0, Math.min(100, (x - rect.left) / rect.width * 100))}%`);
            glass.style.setProperty('--glass-pointer-y', `${Math.max(0, Math.min(100, (y - rect.top) / rect.height * 100))}%`);
            frame = 0;
        });
    }, { passive: true });
    glass.addEventListener('pointerleave', () => {
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
        glass.style.removeProperty('--glass-pointer-x');
        glass.style.removeProperty('--glass-pointer-y');
    });
})();
