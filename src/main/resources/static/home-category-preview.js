(() => {
    'use strict';
    const cards = [...document.querySelectorAll('.page-home .catalog-grid > .catalog-card')];
    if (!cards.length) return;
    fetch('/api/products').then(response => {
        if (!response.ok) throw new Error('Catalog unavailable');
        return response.json();
    }).then(products => {
        if (!Array.isArray(products)) return;
        cards.forEach(card => {
            const category = new URL(card.href).searchParams.get('category');
            const selected = products.filter(product => product.category === category && product.imageUrl && product.imageUrl.startsWith('/images/')).slice(0, 3);
            if (!selected.length) return;
            const wrapper = document.createElement('div');
            wrapper.className = 'category-peek';
            card.before(wrapper);
            wrapper.append(card);
            const panel = document.createElement('div');
            panel.className = 'category-peek-panel';
            panel.setAttribute('aria-label', `Товары: ${category}`);
            selected.forEach((product, index) => {
                const link = document.createElement('a');
                link.className = 'category-peek-product';
                link.classList.toggle('is-active', index === 0);
                link.href = `/product/${encodeURIComponent(product.id)}`;
                link.tabIndex = index === 0 ? 0 : -1;
                const image = document.createElement('img');
                image.src = product.imageUrl;
                image.alt = '';
                image.loading = 'lazy';
                const text = document.createElement('span');
                const title = document.createElement('strong');
                title.textContent = product.title;
                const price = document.createElement('small');
                price.textContent = Number(product.price) > 0 ? `${Number(product.price).toLocaleString('ru-RU')} ₽` : 'Цена уточняется';
                text.append(title, price);
                const arrow = document.createElement('span');
                arrow.className = 'category-peek-arrow';
                arrow.textContent = '↗';
                link.append(image, text, arrow);
                panel.append(link);
            });
            wrapper.append(panel);
            const previews = [...panel.querySelectorAll('.category-peek-product')];
            let current = 0;
            let timer;
            const show = next => {
                current = next % previews.length;
                previews.forEach((preview, index) => {
                    preview.classList.toggle('is-active', index === current);
                    preview.tabIndex = index === current ? 0 : -1;
                });
            };
            const start = () => {
                clearInterval(timer);
                show(0);
                if (previews.length > 1) timer = setInterval(() => {
                    if (!previews.includes(document.activeElement)) show(current + 1);
                }, 2800);
            };
            const stop = () => clearInterval(timer);
            wrapper.addEventListener('pointerenter', start);
            wrapper.addEventListener('focusin', () => { if (!timer) start(); });
            wrapper.addEventListener('keydown', event => {
                if (event.key === 'Escape') {
                    stop();
                    wrapper.classList.add('peek-dismissed');
                    card.focus();
                }
            });
            wrapper.addEventListener('pointerleave', () => { stop(); wrapper.classList.remove('peek-dismissed'); });
            wrapper.addEventListener('focusout', event => {
                if (!wrapper.contains(event.relatedTarget)) { stop(); wrapper.classList.remove('peek-dismissed'); }
            });
        });
    }).catch(() => { /* Category links remain available if the catalog cannot load. */ });
})();
