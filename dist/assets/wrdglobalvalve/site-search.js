(() => {
    const locale = document.currentScript?.dataset.locale || 'zh';
    let index;
    window._search = async (page = 1) => {
        const input = document.getElementById('_productKeyword');
        const query = input?.value.trim();
        if (!query) {
            if (typeof window.showToast === 'function') window.showToast(window._tooltip, window._searchPlaceHolder);
            else input?.focus();
            return;
        }
        const container = document.getElementById('productList') || document.querySelector('.col-md-9');
        if (!container) return;
        try {
            index ||= fetch('/assets/wrdglobalvalve/search-index.json').then(response => { if (!response.ok) throw new Error('Search unavailable'); return response.json(); });
            const all = await index;
            const category = String(window.jQuery?.('#searchProductCategory').data('id') || '');
            const matches = (all[locale] || []).filter(item => (!category || category === '519' || String(item.category) === category || (item.categories || []).includes(category)) && (item.title + ' ' + item.text).toLocaleLowerCase().includes(query.toLocaleLowerCase()));
            const row = document.createElement('div'); row.className = 'row';
            if (!matches.length) { const message = document.createElement('p'); message.textContent = window._searchNoResult || 'No results'; row.append(message); }
            for (const item of matches.slice((page - 1) * 9, page * 9)) {
                const column = document.createElement('div'); column.className = 'col-md-4 mb-3';
                const card = document.createElement('div'); card.className = 'card'; card.style.minHeight = '400px';
                const image = document.createElement('a'); image.href = item.url; image.setAttribute('aria-label', item.title); image.className = 'card-img-top'; image.style.cssText = 'display:block;width:100%;height:170px;background-position:center;background-repeat:no-repeat;background-size:contain'; image.style.backgroundImage = `url("${item.image}")`;
                const body = document.createElement('div'); body.className = 'card-body text-primary';
                const title = document.createElement('h5'); title.className = 'card-title'; title.textContent = item.title;
                const link = document.createElement('a'); link.className = 'btn btn-outline-success btn-sm mr-4'; link.href = item.url; link.textContent = ' >> ';
                const footer = document.createElement('div'); footer.style.cssText = 'position:absolute;bottom:0;width:100%;text-align:right;height:50px;line-height:50px'; footer.append(link);
                body.append(title, footer); card.append(image, body); column.append(card); row.append(column);
            }
            for (const id of ['ServerPageNavigation', 'ClientPageNavigation']) { const node = document.getElementById(id); if (node) node.hidden = true; }
            const navigation = document.createElement('nav'); navigation.className = 'mt-3';
            for (let number = 1; number <= Math.ceil(matches.length / 9); number++) { const button = document.createElement('button'); button.type = 'button'; button.className = 'btn btn-sm mr-2 ' + (number === page ? 'btn-primary' : 'btn-outline-primary'); button.textContent = String(number); button.onclick = () => window._search(number); navigation.append(button); }
            container.replaceChildren(row, navigation);
        } catch { index = null; const feedback = document.createElement('p'); feedback.textContent = window._searchNoResult || 'Search unavailable'; container.replaceChildren(feedback); }
    };
    document.addEventListener('keydown', event => { if (event.target.id === '_productKeyword' && event.key === 'Enter') { event.preventDefault(); window._search(); } });
})();
