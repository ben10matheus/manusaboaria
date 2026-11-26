/* Coleções usam as fichas e o mesmo cartão do catálogo principal. */
(() => {
  'use strict';

  function init() {
    const source = window.MANU || {};
    const catalog = window.ManuCatalog;
    const grid = document.getElementById('collections-grid');
    const list = document.getElementById('collections-list');
    const empty = document.getElementById('collections-empty');
    if (!grid || !list || !empty || !catalog || typeof catalog.createCard !== 'function') return;

    grid.classList.add('catalog-cards');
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
        const cards = element('div', 'product-grid');
        cards.append(...group.records.slice().sort(compare).map(record => catalog.createCard(record.product.id)).filter(Boolean));
        section.append(heading, cards);
        return section;
      }));
      if (count) count.textContent = products.length === 1 ? 'Mostrando 1 de 1 produto' : 'Mostrando ' + products.length + ' de ' + products.length + ' produtos';
      list.hidden = products.length === 0;
      empty.hidden = products.length > 0;
    }

    if (sort) sort.addEventListener('change', render);
    render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
