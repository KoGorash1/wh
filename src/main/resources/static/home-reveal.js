(() => {
    'use strict';
    const targets = [...document.querySelectorAll(
        '.page-home .catalog-section .section-header, .page-home .catalog-card, ' +
        '.page-home .showroom-section .section-header, .page-home .sr-card, .page-home .promo-card'
    )];
    if (!targets.length || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver((entries, currentObserver) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-revealed');
            currentObserver.unobserve(entry.target);
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -36px 0px' });
    targets.forEach((element, index) => {
        element.classList.add('scroll-reveal');
        element.style.setProperty('--reveal-delay', `${(index % 4) * 90}ms`);
        observer.observe(element);
    });
})();
