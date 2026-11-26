/* Coleções especiais publicadas exclusivamente a partir das fichas. */
(() => {
  'use strict';

  function init() {
    const source = window.MANU || {};
    const grid = document.getElementById('collections-grid');
    const list = document.getElementById('collections-list');
    const empty = document.getElementById('collections-empty');
    if (!grid || !list || !empty) return;

    const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
    const phone = String(source.phone || '5541999863000').replace(/\D/g, '');
    const seen = new Set();
    const products = Array.isArray(source.products) ? source.products.filter(product => {
      if (!product || product.specialCollection !== true || product.available === false ||
          !text(product.id) || !text(product.name) || seen.has(product.id)) return false;
      seen.add(product.id);
      return true;
    }) : [];
    const groups = new Map();
    products.forEach((product, index) => {
      const name = text(product.collectionName);
      const key = name.toLocaleLowerCase('pt-BR');
      if (!groups.has(key)) groups.set(key, { name, records: [] });
      groups.get(key).records.push({ product, index });
    });
    const noelKey = 'casa do noel';
    const hasNoel = groups.has(noelKey);
    document.querySelectorAll('[data-noel-content]').forEach(node => { node.hidden = !hasNoel; });
    const sort = document.getElementById('collections-sort');
    const count = document.getElementById('collections-count');

    function element(tag, className, value) {
      const node = document.createElement(tag);
      if (className) node.className = className;
      if (value !== undefined) node.textContent = value;
      return node;
    }

    function text(value) {
      return typeof value === 'string' ? value.trim() : '';
    }

    function isPriced(product) {
      return typeof product.price === 'number' && Number.isFinite(product.price) && product.price >= 0;
    }

    function arrow() {
      const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      icon.setAttribute('class', 'site-arrow');
      icon.setAttribute('viewBox', '0 0 24 24');
      icon.setAttribute('aria-hidden', 'true');
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', 'M7 17 17 7M7 7h10v10');
      icon.append(path);
      return icon;
    }

    function limitToOriginal(image) {
      // Supplied small photographs keep their original dimensions, without upscaling.
      if (image.naturalWidth > 0 && image.naturalHeight > 0) {
        image.style.maxWidth = image.naturalWidth + 'px';
        image.style.maxHeight = image.naturalHeight + 'px';
      }
    }

    function photo(product) {
      const frame = element('div', 'collection-product-photo');
      function placeholder() {
        const component = element('div', 'product-photo-placeholder photo-coming-soon');
        const description = 'Caricatura do Manu com aviso: Foto em breve. Qualidade garantida. A foto de ' + product.name + ' ainda não está disponível.';
        const art = element('img', 'photo-coming-soon-art');
        art.src = 'assets/images/manu-foto-em-breve.png';
        art.alt = description;
        art.width = 1122;
        art.height = 1402;
        art.loading = 'lazy';
        art.decoding = 'async';
        art.addEventListener('error', () => {
          art.remove();
          component.setAttribute('role', 'img');
          component.setAttribute('aria-label', description);
        }, { once: true });
        component.append(art);
        frame.replaceChildren(component);
      }
      const imagePath = text(product.image);
      if (!/^assets\/[^?#\\]+$/i.test(imagePath) || imagePath.split('/').includes('..')) {
        placeholder();
        return frame;
      }
      const image = element('img');
      image.src = imagePath;
      image.alt = product.name;
      image.loading = 'lazy';
      image.decoding = 'async';
      image.width = 720;
      image.height = 900;
      image.addEventListener('load', () => limitToOriginal(image), { once: true });
      image.addEventListener('error', placeholder, { once: true });
      frame.append(image);
      return frame;
    }

    function productButton(product, className, value, action) {
      const button = element('button', className, value);
      button.type = 'button';
      button.dataset.productId = product.id;
      button.dataset.action = action;
      return button;
    }

    function card(record, collectionName) {
      const product = record.product;
      const article = element('article', 'collection-product-card');
      const view = productButton(product, 'collection-product-view', undefined, 'view');
      view.setAttribute('aria-label', 'Ver detalhes de ' + product.name);
      view.append(photo(product));
      const body = element('div', 'collection-product-copy');
      if (collectionName) body.append(element('p', 'collection-product-category', collectionName));
      const heading = element('h4', 'collection-product-title');
      heading.id = 'collection-product-title-' + record.index;
      heading.append(productButton(product, 'collection-product-name', product.name, 'view'));
      article.setAttribute('aria-labelledby', heading.id);
      body.append(heading);
      if (text(product.description)) body.append(element('p', 'collection-product-description', product.description));
      if (text(product.size)) body.append(element('p', 'collection-product-size', product.size));
      body.append(element('p', 'collection-product-price', isPriced(product) ? currency.format(product.price) : 'Valor sob consulta'));
      if (isPriced(product) && product.consultOnly !== true) {
        const add = productButton(product, 'button button-primary collection-product-add', 'Adicionar à sacola', 'add');
        add.setAttribute('aria-label', 'Adicionar ' + product.name + ' à sacola');
        add.append(arrow());
        body.append(add);
      } else {
        const contact = element('a', 'button button-primary', 'Consultar pelo WhatsApp');
        const message = 'Olá, Manu! Gostaria de saber mais sobre ' + product.name +
          (collectionName ? ', da coleção ' + collectionName : '') + '. Pode confirmar o valor e a disponibilidade?';
        contact.href = 'https://wa.me/' + phone + '?text=' + encodeURIComponent(message);
        contact.target = '_blank';
        contact.rel = 'noopener noreferrer';
        contact.setAttribute('aria-label', 'Consultar ' + product.name + ' pelo WhatsApp');
        contact.append(arrow());
        body.append(contact);
      }
      article.append(view, body);
      return article;
    }

    function featured(a, b) {
      const order = record => typeof record.product.collectionOrder === 'number' && Number.isFinite(record.product.collectionOrder)
        ? record.product.collectionOrder : Infinity;
      const first = order(a);
      const second = order(b);
      return first === second ? a.index - b.index : first - second;
    }

    function compare(a, b) {
      const mode = sort ? sort.value : 'featured';
      if (mode === 'name') return a.product.name.localeCompare(b.product.name, 'pt-BR') || featured(a, b);
      if (mode === 'price-low' || mode === 'price-high') {
        const first = isPriced(a.product);
        const second = isPriced(b.product);
        if (first !== second) return first ? -1 : 1;
        if (first && a.product.price !== b.product.price) return (mode === 'price-high' ? -1 : 1) * (a.product.price - b.product.price);
      }
      return featured(a, b);
    }

    function render() {
      const orderedGroups = Array.from(groups, ([key, group]) => ({ key, ...group }));
      orderedGroups.sort((a, b) => {
        if (a.key === noelKey || b.key === noelKey) return a.key === noelKey ? -1 : 1;
        if (!a.key || !b.key) return !a.key ? 1 : -1;
        return 0;
      });
      grid.replaceChildren(...orderedGroups.map((group, index) => {
        const section = element('section', 'collection-group');
        const heading = element('h3', 'collection-group-title', group.name || 'Outras criações especiais');
        heading.id = 'collection-group-title-' + index;
        section.setAttribute('aria-labelledby', heading.id);
        const cards = element('div', 'collections-grid');
        cards.append(...group.records.slice().sort(compare).map(record => card(record, group.name)));
        section.append(heading, cards);
        return section;
      }));
      if (count) count.textContent = products.length === 1 ? 'Mostrando 1 de 1 produto' : 'Mostrando ' + products.length + ' de ' + products.length + ' produtos';
      list.hidden = products.length === 0;
      empty.hidden = products.length > 0;
    }

    if (sort) sort.addEventListener('change', render);
    const productContent = document.getElementById('product-content');
    if (productContent) productContent.addEventListener('load', event => {
      const image = event.target;
      if (image.tagName === 'IMG' && image.classList.contains('dialog-product-image') && !image.classList.contains('photo-coming-soon-art')) limitToOriginal(image);
    }, true);
    render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();