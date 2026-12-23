(() => {
  'use strict';
  const bar = document.querySelector('.topbar');
  const menu = document.getElementById('menu');
  const toggle = bar.querySelector('.open-menu');
  const compact = matchMedia('(max-width:1120px)');

  // Keep links and current-page markers identical in both layouts.
  for (const selector of ['.identity', '.service-nav', '.header-address', '.header-socials', '.hotline']) {
    menu.append(bar.querySelector(selector).cloneNode(true));
  }

  toggle.addEventListener('click', () => {
    menu.showModal();
    toggle.setAttribute('aria-expanded', 'true');
    menu.scrollTop = 0;
  });
  menu.addEventListener('click', event => {
    if (event.target.closest('.dialog-close, a')) menu.close();
    if (event.target !== menu) return;
    const box = menu.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) menu.close();
  });
  menu.addEventListener('close', () => {
    toggle.setAttribute('aria-expanded', 'false');
    (compact.matches ? toggle : bar.querySelector('.identity')).focus({preventScroll: true});
  });
  compact.addEventListener('change', () => {
    if (!compact.matches && menu.open) menu.close();
  });

  let edge;
  function updateBackground() {
    bar.classList.toggle('is-stuck', !compact.matches && scrollY >= edge);
  }
  function measure() {
    edge = parseFloat(getComputedStyle(bar).marginTop);
    updateBackground();
  }
  addEventListener('scroll', updateBackground, {passive: true});
  addEventListener('resize', measure);
  measure();
})();
