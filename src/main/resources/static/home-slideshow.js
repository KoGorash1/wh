(() => {
    'use strict';
    const root = document.getElementById('homeSlideshow');
    if (!root) return;
    const slides = [...root.querySelectorAll('.home-slide')];
    const dots = [...root.querySelectorAll('.home-slide-dots button')];
    const pause = root.querySelector('.home-slide-pause');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let index = 0, timer, paused = reduced.matches, pointerX = null, moving = false;
    function schedule() {
        clearTimeout(timer);
        const keyboardFocus = root.contains(document.activeElement) && document.activeElement.matches(':focus-visible');
        if (!paused && !document.hidden && !keyboardFocus) {
            timer = setTimeout(() => show(index + 1), 6000);
        }
    }
    function show(next, manual = false) {
        if (moving) return;
        const previous = index;
        const direction = next > index ? 1 : -1;
        index = (next + slides.length) % slides.length;
        if (index === previous) { schedule(); return; }
        if (!reduced.matches) {
            moving = true;
            const outgoing = slides[previous];
            outgoing.classList.add('is-leaving');
            const timing = { duration: 1200, easing: 'cubic-bezier(.22,.61,.36,1)' };
            outgoing.animate([
                { transform: 'translateX(0)' },
                { transform: `translateX(${-direction * 100}%)` },
            ], timing);
            const incoming = slides[index].animate([
                { transform: `translateX(${direction * 100}%)` },
                { transform: 'translateX(0)' },
            ], timing);
            incoming.finished.finally(() => {
                outgoing.classList.remove('is-leaving');
                moving = false;
            });
        }
        slides.forEach((slide, i) => {
            slide.classList.toggle('is-active', i === index);
            slide.setAttribute('aria-hidden', String(i !== index));
            slide.tabIndex = i === index ? 0 : -1;
            dots[i].classList.toggle('is-active', i === index);
            if (i === index) dots[i].setAttribute('aria-current', 'true');
            else dots[i].removeAttribute('aria-current');
        });
        if (manual) root.querySelector('.home-slide-status').textContent = slides[index].getAttribute('aria-label');
        schedule();
    }
    function updatePause() {
        pause.textContent = paused ? '▶' : 'Ⅱ';
        pause.setAttribute('aria-pressed', String(paused));
        pause.setAttribute('aria-label', paused ? 'Продолжить слайд-шоу' : 'Приостановить слайд-шоу');
        schedule();
    }
    root.querySelectorAll('[data-step]').forEach(button => button.addEventListener('click', () => show(index + Number(button.dataset.step), true)));
    dots.forEach((dot, i) => dot.addEventListener('click', () => show(i, true)));
    pause.addEventListener('click', () => { paused = !paused; updatePause(); });
    root.addEventListener('keydown', event => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        const slideFocused = document.activeElement === slides[index];
        show(index + (event.key === 'ArrowRight' ? 1 : -1), true);
        if (slideFocused) slides[index].focus();
    });
    root.addEventListener('focusin', schedule);
    root.addEventListener('focusout', () => setTimeout(schedule, 0));
    root.addEventListener('touchstart', event => { pointerX = event.touches[0].clientX; }, { passive: true });
    root.addEventListener('touchend', event => {
        if (pointerX === null) return;
        const delta = pointerX - event.changedTouches[0].clientX;
        pointerX = null;
        if (Math.abs(delta) > 50) show(index + (delta > 0 ? 1 : -1), true);
    }, { passive: true });
    document.addEventListener('visibilitychange', schedule);
    reduced.addEventListener('change', () => { paused = reduced.matches; updatePause(); });
    updatePause();
})();
