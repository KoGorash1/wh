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
                link.href = `/product/${encodeURIComponent(product.id)}`;
                link.style.setProperty('--peek-index', index);
                const image = document.createElement('img');
                image.src = product.imageUrl;
                image.alt = '';
                image.loading = 'lazy';
                const text = document.createElement('span');
                const thumbnail = image.cloneNode();
                thumbnail.className = 'category-peek-thumb';
                const title = document.createElement('strong');
                title.textContent = product.title;
                const price = document.createElement('small');
                price.textContent = Number(product.price) > 0 ? `${Number(product.price).toLocaleString('ru-RU')} ₽` : 'Цена уточняется';
                text.append(thumbnail, title, price);
                const arrow = document.createElement('span');
                arrow.className = 'category-peek-arrow';
                arrow.textContent = '↗';
                link.append(image, text, arrow);
                panel.append(link);
            });
            wrapper.append(panel);
            wrapper.addEventListener('keydown', event => {
                if (event.key === 'Escape') {
                    wrapper.classList.add('peek-dismissed');
                    card.focus();
                }
            });
            wrapper.addEventListener('pointerleave', () => wrapper.classList.remove('peek-dismissed'));
            wrapper.addEventListener('focusout', event => {
                if (!wrapper.contains(event.relatedTarget)) wrapper.classList.remove('peek-dismissed');
            });
        });
    }).catch(() => { /* Category links remain available if the catalog cannot load. */ });
})();
