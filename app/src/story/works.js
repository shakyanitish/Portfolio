import { SECTIONS, ALL_WORKS, WORKS_COPY } from '../data/works.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function initWorks() {
  const track = document.getElementById('wk-track');
  const root = document.getElementById('detail-root');
  if (!track || !root) return { measure: () => 0, destroy() {} };

  track.innerHTML = SECTIONS.map((section) => {
    const first = section.items[0];
    const countLabel = `${section.items.length} ${section.items.length === 1 ? 'site' : 'sites'}`;
    return `
      <div class="wk-card" data-section="${esc(section.id)}">
        <div class="wk-card-grid">
          <div class="wk-card-left">
            <div class="wk-card-head">
              <div class="wk-card-meta-top">
                <span class="wk-card-no">${esc(section.no)}</span>
                <span class="wk-card-count">${esc(countLabel)}</span>
              </div>
              <h3 class="wk-card-title">${esc(section.title)}</h3>
              <span class="wk-card-tagline">${esc(section.tagline)}</span>
            </div>
            <div class="wk-card-cover" data-site="${esc(first?.meta || '')}">
              <img src="${esc(section.cover)}" alt="${esc(first?.name || section.title)}" loading="lazy" decoding="async">
            </div>
          </div>
          <div class="wk-card-body">
            <ul class="wk-list">
              ${section.items.map((item, idx) => `
                <li class="wk-line">
                  <button
                    class="wk-line-btn${idx === 0 ? ' is-preview' : ''}"
                    type="button"
                    data-slug="${esc(item.slug)}"
                    data-cover="./work/${esc(item.slug)}.webp"
                    data-site="${esc(item.meta)}"
                    data-name="${esc(item.name)}"
                  >
                    <span class="wk-thumb"><img src="./work/${esc(item.slug)}.webp" alt="" loading="lazy" decoding="async"></span>
                    <span class="wk-line-info">
                      <span class="wk-line-name">${esc(item.name)}</span>
                      <span class="wk-line-num">${esc(item.meta)}</span>
                    </span>
                    <span class="wk-line-right">
                      <span class="wk-line-tags">${(item.tags || []).map((t) => `<span class="wk-line-tag">${esc(t)}</span>`).join('')}</span>
                      <span class="wk-line-arrow" aria-hidden="true">&nearr;</span>
                    </span>
                  </button>
                </li>`).join('')}
            </ul>
          </div>
        </div>
      </div>`;
  }).join('');

  let active = null;
  let lastFocused = null;

  const swapPreview = (btn) => {
    const card = btn.closest('.wk-card');
    if (!card) return;
    const cover = card.querySelector('.wk-card-cover');
    const img = cover?.querySelector('img');
    if (!cover || !img) return;
    card.querySelectorAll('.wk-line-btn.is-preview').forEach((b) => b.classList.remove('is-preview'));
    btn.classList.add('is-preview');
    const nextSrc = btn.dataset.cover;
    if (img.getAttribute('src') !== nextSrc) {
      img.setAttribute('src', nextSrc);
      img.setAttribute('alt', btn.dataset.name || '');
    }
    cover.setAttribute('data-site', btn.dataset.site || '');
  };

  const close = () => {
    if (!active) return;
    active = null;
    root.innerHTML = '';
    document.body.style.overflow = '';
    lastFocused?.focus?.({ preventScroll: true });
  };

  const open = (slug) => {
    const item = ALL_WORKS.find((w) => w.slug === slug);
    if (!item) return;
    lastFocused = document.activeElement;
    active = item;
    const banner = `./work/${item.slug}.webp`;
    root.innerHTML = `
      <div class="wk-detail-backdrop" data-close></div>
      <div class="wk-detail" role="dialog" aria-modal="true" aria-label="${esc(item.name)}">
        <button class="wk-detail-close" type="button" data-close aria-label="${esc(WORKS_COPY.closeLabel)}">&#x2715;</button>
        <div class="wk-detail-banner" data-site="${esc(item.meta)}"><img src="${esc(banner)}" alt="${esc(item.name)}"></div>
        <article class="wk-detail-article">
          <header class="wk-detail-head">
            <h3 class="wk-detail-title">${esc(item.name)}</h3>
            <div class="wk-detail-sub">${esc(item.meta)}</div>
            <div class="wk-detail-tags">${(item.tags || []).map((t) => `<span class="wk-badge">${esc(t)}</span>`).join('')}</div>
          </header>
          <p class="wk-detail-desc">${esc(item.desc)} ${esc(WORKS_COPY.detailPlaceholder)}</p>
          <a class="wk-detail-link" href="${esc(item.link)}" target="_blank" rel="noopener noreferrer">${esc(WORKS_COPY.visitLabel)} <span aria-hidden="true">&nearr;</span></a>
        </article>
      </div>`;
    document.body.style.overflow = 'hidden';
    root.querySelector('.wk-detail-close')?.focus({ preventScroll: true });
  };

  const onClick = (e) => {
    const btn = e.target.closest('.wk-line-btn');
    if (btn) return open(btn.dataset.slug);
    if (e.target.closest('[data-close]')) close();
  };
  const onPointerOver = (e) => {
    const btn = e.target.closest('.wk-line-btn');
    if (btn) swapPreview(btn);
  };
  const onFocusIn = (e) => {
    const btn = e.target.closest('.wk-line-btn');
    if (btn) swapPreview(btn);
  };
  const onKey = (e) => {
    if (e.key === 'Escape') close();
  };

  track.addEventListener('click', onClick);
  track.addEventListener('pointerover', onPointerOver);
  track.addEventListener('focusin', onFocusIn);
  root.addEventListener('click', onClick);
  addEventListener('keydown', onKey);

  return {
    measure: () => Math.max(0, track.scrollWidth - innerWidth),
    destroy() {
      track.removeEventListener('click', onClick);
      track.removeEventListener('pointerover', onPointerOver);
      track.removeEventListener('focusin', onFocusIn);
      root.removeEventListener('click', onClick);
      removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    },
  };
}
