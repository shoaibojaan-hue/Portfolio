(() => {
    const section = document.getElementById('creative-stack');
    if (!section) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const aiStatus = document.getElementById('stack-ai-status');
    const guideToggle = document.getElementById('stack-guides');
    const guides = section.querySelector('.studio-guides');

    guideToggle.addEventListener('change', () => { guides.hidden = !guideToggle.checked; });

    if ('IntersectionObserver' in window && !reducedMotion.matches) {
        const reveal = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                entry.target.animate([
                    { opacity: .65, transform: 'translateY(20px)' },
                    { opacity: 1, transform: 'translateY(0)' }
                ], { duration: 550, easing: 'cubic-bezier(.22,1,.36,1)' });
                observer.unobserve(entry.target);
            });
        }, { threshold: .12 });
        section.querySelectorAll('.stack-panel, .stack-essentials > div').forEach(panel => reveal.observe(panel));
    }

    section.querySelectorAll('.stack-orbit-item').forEach(item => {
        let x = 0, y = 0, vx = 0, vy = 0, startX = 0, startY = 0, lastX = 0, lastY = 0, frame = 0, dragging = false;
        const paint = () => { item.style.transform = `translate3d(${x}px, ${y}px, 0)`; };
        function spring() {
            if (document.hidden || reducedMotion.matches) { x = y = 0; paint(); frame = 0; return; }
            vx = (vx - x * .12) * .78;
            vy = (vy - y * .12) * .78;
            x += vx; y += vy;
            paint();
            if (Math.abs(x) + Math.abs(y) + Math.abs(vx) + Math.abs(vy) < .12) {
                x = y = 0; paint(); frame = 0; return;
            }
            frame = requestAnimationFrame(spring);
        }
        item.addEventListener('pointerdown', event => {
            if (event.button !== 0) return;
            if (frame) cancelAnimationFrame(frame);
            frame = 0; dragging = true;
            startX = event.clientX - x; startY = event.clientY - y;
            lastX = x; lastY = y; vx = vy = 0;
            item.classList.add('dragging');
            item.setPointerCapture(event.pointerId);
        });
        item.addEventListener('pointermove', event => {
            if (!dragging) return;
            const area = item.parentElement.getBoundingClientRect();
            const rect = item.getBoundingClientRect();
            const originLeft = rect.left - x, originTop = rect.top - y;
            x = Math.max(area.left - originLeft, Math.min(area.right - originLeft - rect.width, event.clientX - startX));
            y = Math.max(area.top - originTop, Math.min(area.bottom - originTop - rect.height, event.clientY - startY));
            vx = Math.max(-12, Math.min(12, x - lastX));
            vy = Math.max(-12, Math.min(12, y - lastY));
            lastX = x; lastY = y;
            paint();
        });
        function release() {
            if (!dragging) return;
            dragging = false; item.classList.remove('dragging');
            if (reducedMotion.matches) { x = y = 0; paint(); }
            else frame = requestAnimationFrame(spring);
        }
        item.addEventListener('pointerup', release);
        item.addEventListener('pointercancel', release);
        item.addEventListener('lostpointercapture', release);
        item.addEventListener('click', () => { aiStatus.textContent = item.dataset.role; });
    });

    const board = section.querySelector('.demo-board');
    const boardStatus = document.getElementById('board-status');
    let draggedTask = null;
    function moveTask(task, stage) {
        const lane = board.querySelector(`.board-lane[data-stage="${stage}"]`);
        if (!lane) return;
        lane.querySelector('.board-tasks').appendChild(task);
        task.querySelector('select').value = stage;
        boardStatus.textContent = `${task.querySelector('span').textContent} moved to ${lane.querySelector('h4').textContent}.`;
    }
    board.querySelectorAll('.board-task').forEach(task => {
        task.querySelector('select').addEventListener('change', event => moveTask(task, event.target.value));
        task.addEventListener('dragstart', event => {
            if (event.target.closest('select')) { event.preventDefault(); return; }
            draggedTask = task; task.classList.add('is-dragging');
            event.dataTransfer.effectAllowed = 'move';
            event.dataTransfer.setData('text/plain', task.querySelector('span').textContent);
        });
        task.addEventListener('dragend', () => {
            draggedTask = null; task.classList.remove('is-dragging');
            board.querySelectorAll('.board-lane').forEach(lane => lane.classList.remove('is-over'));
        });
    });
    board.querySelectorAll('.board-lane').forEach(lane => {
        lane.addEventListener('dragover', event => { if (draggedTask) { event.preventDefault(); lane.classList.add('is-over'); } });
        lane.addEventListener('dragleave', event => { if (!lane.contains(event.relatedTarget)) lane.classList.remove('is-over'); });
        lane.addEventListener('drop', event => {
            event.preventDefault(); lane.classList.remove('is-over');
            if (draggedTask) moveTask(draggedTask, lane.dataset.stage);
        });
    });
})();
