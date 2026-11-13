/* Coleções especiais publicadas exclusivamente a partir das fichas. */
(() => {
  'use strict';

  function init() {
    const source = window.MANU || {};
    const grid = document.getElementById('collections-grid');
    const list = document.getElementById('collections-list');
    const empty = document.getElementById('collections-empty');
    const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
    const phone = String(source.phone || '5541999863000').replace(/\D/g, '');
    const products = Array.isArray(source.products) ? source.products.filter(product =>
      product && product.specialCollection === true && product.available !== false &&
      typeof product.name === 'string' && product.name.trim()
    ) : [];

    function element(tag, className, text) {
      const node = document.createElement(tag);
      if (className) node.className = className;
      if (text !== undefined) node.textContent = text;
      return node;
    }

    function text(value) {
      return typeof value === 'string' ? value.trim() : '';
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
      image.addEventListener('error', placeholder, { once: true });
      frame.append(image);
      return frame;
    }

    function card(product, index) {
      const article = element('article', 'collection-product-card');
      const body = element('div', 'collection-product-copy');
      const heading = element('h2', 'collection-product-title', product.name);
      heading.id = 'collection-product-title-' + index;
      article.setAttribute('aria-labelledby', heading.id);
      body.append(heading);
      const description = text(product.description);
      const detail = text(product.detail);
      if (description) body.append(element('p', 'collection-product-description', description));
      if (text(product.size)) body.append(element('p', 'collection-product-size', product.size));
      if ((detail && detail !== description) || text(product.composition)) {
        const details = element('details', 'collection-product-details');
        details.append(element('summary', '', 'Detalhes do produto'));
        if (detail && detail !== description) details.append(element('p', '', detail));
        if (text(product.composition)) {
          details.append(element('h3', '', 'Composição'), element('p', 'collection-product-composition', product.composition));
        }
        body.append(details);
      }
      const priced = typeof product.price === 'number' && Number.isFinite(product.price) && product.price >= 0;
      body.append(element('p', 'collection-product-price', priced ? currency.format(product.price) : 'Valor sob consulta'));
      const contact = element('a', 'button button-primary', 'Consultar pelo WhatsApp');
      const message = 'Olá, Manu! Gostaria de saber mais sobre ' + product.name + '. Pode confirmar o valor e a disponibilidade?';
      contact.href = 'https://wa.me/' + phone + '?text=' + encodeURIComponent(message);
      contact.target = '_blank';
      contact.rel = 'noopener noreferrer';
      contact.setAttribute('aria-label', 'Consultar ' + product.name + ' pelo WhatsApp');
      contact.append(arrow());
      body.append(contact);
      article.append(photo(product), body);
      return article;
    }

    if (grid && list && empty) {
      grid.replaceChildren(...products.map(card));
      list.hidden = products.length === 0;
      empty.hidden = products.length > 0;
    }

    const toggle = document.getElementById('menu-toggle');
    const menu = document.getElementById('mobile-nav');
    function closeMenu() {
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Abrir menu');
      menu.hidden = true;
    }
    if (toggle && menu) {
      toggle.addEventListener('click', () => {
        const expanded = toggle.getAttribute('aria-expanded') === 'true';
        toggle.setAttribute('aria-expanded', String(!expanded));
        toggle.setAttribute('aria-label', expanded ? 'Abrir menu' : 'Fechar menu');
        menu.hidden = expanded;
      });
      menu.addEventListener('click', event => {
        if (event.target.closest('a')) closeMenu();
      });
      document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && !menu.hidden) {
          closeMenu();
          toggle.focus();
        }
      });
      document.addEventListener('click', event => {
        if (!menu.hidden && !menu.contains(event.target) && !toggle.contains(event.target)) closeMenu();
      });
    }
    const year = document.getElementById('current-year');
    if (year) year.textContent = String(new Date().getFullYear());
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
