// Interactive request flow explorer (no scroll-jacking).
export function initCraft() {
  const craft = document.querySelector('.craft');
  if (!craft) return;

  const tabs = [...craft.querySelectorAll('.wire [role="tab"]')];
  const panels = [...craft.querySelectorAll('.steps [role="tabpanel"]')];
  const prevBtn = craft.querySelector('.craft-prev');
  const nextBtn = craft.querySelector('.craft-next');
  const count = craft.querySelector('.craft-count');
  let active = 0;

  const select = (index, focusTab = false) => {
    active = (index + tabs.length) % tabs.length;
    tabs.forEach((tab, i) => {
      const isSelected = i === active;
      tab.setAttribute('aria-selected', String(isSelected));
      tab.tabIndex = isSelected ? 0 : -1;
      tab.classList.toggle('on', isSelected);
      tab.classList.toggle('done', i < active);
    });
    panels.forEach((panel, i) => {
      panel.classList.toggle('on', i === active);
      panel.hidden = i !== active;
    });
    if (count) count.textContent = `${active + 1} / ${tabs.length}`;
    if (focusTab) tabs[active].focus();
  };

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(i));
    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); select(active + 1, true); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); select(active - 1, true); }
      if (e.key === 'Home') { e.preventDefault(); select(0, true); }
      if (e.key === 'End') { e.preventDefault(); select(tabs.length - 1, true); }
    });
  });

  prevBtn?.addEventListener('click', () => select(active - 1));
  nextBtn?.addEventListener('click', () => select(active + 1));

  select(0);
}
