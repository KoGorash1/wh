(() => {
    'use strict';
    const root = document.getElementById('homeSlideshow');
    if (!root) return;
    const slides = [...root.querySelectorAll('.home-slide')];
    const dots = [...root.querySelectorAll('.home-slide-dots button')];
    const pause = root.querySelector('.home-slide-pause');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const track = document.createElement('div');
    track.className = 'home-slide-track';
    const clone = slide => {
        const copy = slide.cloneNode(true);
        copy.classList.remove('is-active');
        copy.setAttribute('aria-hidden', 'true');
        copy.setAttribute('inert', '');
        copy.tabIndex = -1;
        return copy;
    };
    track.append(clone(slides[slides.length - 1]), ...slides, clone(slides[0]));
    root.prepend(track);
    track.style.transform = 'translate3d(-100%, 0, 0)';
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
        index = (next + slides.length) % slides.length;
        if (index === previous) { schedule(); return; }
        const destination = next < 0 ? 0 : next >= slides.length ? slides.length + 1 : index + 1;
        const finalPosition = `translate3d(-${(index + 1) * 100}%, 0, 0)`;
        if (!reduced.matches) {
            moving = true;
            const motion = track.animate([
                { transform: `translate3d(-${(previous + 1) * 100}%, 0, 0)` },
                { transform: `translate3d(-${destination * 100}%, 0, 0)` },
            ], { duration: 1800, easing: 'cubic-bezier(.45,0,.2,1)', fill: 'forwards' });
            motion.finished.then(() => {
                track.style.transform = finalPosition;
                motion.cancel();
                moving = false;
                schedule();
            });
        } else track.style.transform = finalPosition;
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
