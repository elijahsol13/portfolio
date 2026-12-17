'use strict';

// The screenshot gallery only reads approved local demo assets.
const lightbox = document.querySelector('.lightbox');
if (lightbox) {
  const preview = lightbox.querySelector('img');
  const close = lightbox.querySelector('.lightbox-close');
  let trigger = null;
  const caption = lightbox.querySelector('p');
  const originalCaption = caption?.textContent;
  const originalLabel = lightbox.getAttribute('aria-label');
  const zoom = document.createElement('button');
  zoom.type = 'button';
  zoom.className = 'lightbox-zoom';
  zoom.textContent = document.documentElement.lang === 'en' ? 'Large view' : 'Крупный масштаб';
  zoom.setAttribute('aria-pressed', 'false');
  close.after(zoom);
  zoom.addEventListener('click', () => {
    const enlarged = lightbox.classList.toggle('is-zoomed');
    zoom.setAttribute('aria-pressed', String(enlarged));
    lightbox.scrollTo(0, 0);
  });

  document.querySelectorAll('[data-full]').forEach((button) => {
    button.addEventListener('click', () => {
      trigger = button;
      const src = button.getAttribute('data-full');
      if (!/^(?:\.\.\/)?assets\/(?:homeasy-0[1-3]-(?:feed|filters|detail)\.svg|homeasy-web\.jpg|kv-sto-current\.jpg|crm-demo-0[1-3]-(?:board|order|calendar)\.png)$/.test(src)) return;
      preview.src = src;
      preview.alt = button.getAttribute('data-alt') || 'Demo screenshot';
      lightbox.setAttribute('aria-label', button.dataset.caption
        ? (document.documentElement.lang === 'en' ? 'Enlarged image' : 'Увеличенное изображение')
        : originalLabel);
      if (caption && button.dataset.caption) caption.textContent = button.dataset.caption;
      else if (caption) caption.textContent = src.endsWith('homeasy-web.jpg')
        ? (document.documentElement.lang === 'en' ? 'Homeasy web interface · December 2026' : 'Веб-интерфейс Homeasy · декабрь 2026')
        : originalCaption;
      lightbox.showModal();
      close.focus();
    });
  });

  function dismiss() {
    lightbox.close();
    trigger?.focus();
  }

  close.addEventListener('click', dismiss);
  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) dismiss();
  });
  lightbox.addEventListener('close', () => {
    lightbox.classList.remove('is-zoomed');
    zoom.setAttribute('aria-pressed', 'false');
    trigger?.focus();
  });
}

document.querySelectorAll('.view-switch').forEach(group => {
  const card = group.closest('.portfolio-card');
  group.querySelectorAll('[data-view]').forEach(button => button.addEventListener('click', () => {
    group.querySelectorAll('[data-view]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    card.querySelectorAll('[data-panel]').forEach(panel => { panel.hidden = panel.dataset.panel !== button.dataset.view; });
  }));
});
const monitorDialog = document.querySelector('.monitor-dialog');
if (monitorDialog) {
  const english = document.documentElement.lang.toLowerCase().startsWith('en');
  if (!monitorDialog.hasAttribute('aria-labelledby') && !monitorDialog.hasAttribute('aria-label')) {
    monitorDialog.setAttribute('aria-label', english ? 'Enlarged monitoring chart' : 'Увеличенный график мониторинга');
  }
  const closeButton = monitorDialog.querySelector('.monitor-close') || monitorDialog.querySelector('button');
  closeButton.setAttribute('aria-label', english ? 'Close' : 'Закрыть');
  const description = document.createElement('p');
  description.id = 'monitor-dialog-description';
  monitorDialog.append(description);
  monitorDialog.setAttribute('aria-describedby', description.id);
  let opener;
  document.querySelectorAll('[data-monitor]').forEach(button => button.addEventListener('click', () => {
    opener = button;
    const img = monitorDialog.querySelector('img');
    img.src = button.dataset.monitor;
    img.alt = button.getAttribute('aria-label') || button.querySelector('img')?.alt || '';
    description.textContent = button.closest('figure')?.querySelector('figcaption')?.textContent.trim().replace(/\s+/g, ' ') || '';
    monitorDialog.showModal();
  }));
  closeButton.addEventListener('click', () => monitorDialog.close());
  monitorDialog.addEventListener('click', event => { if (event.target === monitorDialog) monitorDialog.close(); });
  monitorDialog.addEventListener('close', () => opener?.focus());
}
