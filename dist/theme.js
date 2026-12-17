(function () {
  const root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: dark)');
  let preference;
  try { preference = localStorage.getItem('portfolio-theme'); } catch {}
  function apply() {
    root.dataset.theme = preference === 'light' || preference === 'dark' ? preference : system.matches ? 'dark' : 'light';
    document.querySelectorAll('.theme-toggle').forEach(button => {
      const label = root.lang.toLowerCase().startsWith('en') ? 'Dark theme' : 'Тёмная тема';
      button.setAttribute('aria-label', label);
      button.setAttribute('title', label);
      button.textContent = root.dataset.theme === 'dark' ? '☀' : '◐';
      button.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
    });
  }
  apply();
  system.addEventListener('change', apply);
  document.addEventListener('DOMContentLoaded', () => {
    apply();
    const nav = document.querySelector('.nav-inner .top-nav');
    const controls = document.querySelector('.nav-inner .header-controls');
    if (nav && controls) {
      const compact = matchMedia('(max-width: 900px)');
      const arrangeHeader = () => {
        const focused = controls.contains(document.activeElement) ? document.activeElement : null;
        if (compact.matches && controls.nextElementSibling !== nav) nav.before(controls);
        if (!compact.matches && nav.nextElementSibling !== controls) nav.after(controls);
        focused?.focus({ preventScroll: true });
      };
      arrangeHeader();
      compact.addEventListener('change', arrangeHeader);
    }
    if (document.body.classList.contains('portfolio-home')) {
      const languageLink = document.querySelector('.language-switch');
      const destination = languageLink?.getAttribute('href')?.split('#')[0];
      const sections = new Set(['#projects', '#monitoring', '#experience', '#contact']);
      const updateLanguageLink = () => {
        if (destination) {
          languageLink.setAttribute('href', destination + (sections.has(location.hash) ? location.hash : ''));
        }
      };
      updateLanguageLink();
      window.addEventListener('hashchange', updateLanguageLink);
    }
    const readingSections = [
      'main .intro', 'main #projects', 'main #monitoring', 'main #experience',
      'main .case-hero', 'main .compact-summary', 'main .compact-gallery',
      'main .next-case', 'main .contact-panel', 'footer.site-footer'
    ];
    const sectionSelector = readingSections.join(',');
    const normalizePath = path => path.replace(/\/index\.html$/, '/').replace(/\.html$/, '').replace(/\/$/, '') || '/';
    const positionKey = 'portfolio-language-position-v1';
    const headerOffset = () => {
      const header = document.querySelector('.site-header');
      return header && getComputedStyle(header).position === 'sticky' ? header.offsetHeight : 0;
    };
    document.querySelectorAll('.language-switch, .footer-language').forEach(link => {
      link.addEventListener('click', event => {
        if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        const destination = new URL(link.href, location.href);
        if (destination.origin !== location.origin) return;
        const sections = [...document.querySelectorAll(sectionSelector)];
        const offset = headerOffset() + 8;
        const section = sections.filter(item => item.getBoundingClientRect().top <= offset + 32).pop() || sections[0];
        if (!section) return;
        const rect = section.getBoundingClientRect();
        const selector = readingSections.find(item => section.matches(item));
        const fraction = Math.max(0, Math.min(1, (offset - rect.top) / Math.max(1, rect.height)));
        const atBottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 8;
        try {
          sessionStorage.setItem(positionKey, JSON.stringify({
            path: normalizePath(destination.pathname), selector, fraction, atBottom, time: Date.now()
          }));
          destination.hash = atBottom ? '' : section.id || '';
          link.href = destination.href;
        } catch {}
      });
    });
    try {
      const saved = JSON.parse(sessionStorage.getItem(positionKey) || 'null');
      if (saved && saved.path === normalizePath(location.pathname) && Date.now() - saved.time < 30000) {
        sessionStorage.removeItem(positionKey);
        const restore = () => requestAnimationFrame(() => requestAnimationFrame(() => {
          const section = saved.selector && document.querySelector(saved.selector);
          if (saved.atBottom) {
            window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
          } else if (section) {
            const rect = section.getBoundingClientRect();
            const top = scrollY + rect.top + saved.fraction * rect.height - headerOffset() - 8;
            window.scrollTo({ top, behavior: 'instant' });
          }
        }));
        if (document.readyState === 'complete') restore();
        else window.addEventListener('pageshow', restore, { once: true });
      }
    } catch {}
    document.querySelectorAll('.theme-toggle').forEach(button => button.addEventListener('click', () => {
      preference = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('portfolio-theme', preference); } catch {}
      apply();
    }));
  });
})();
