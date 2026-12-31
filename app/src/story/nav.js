// Smooth in-page links.
export function initNav(scroll) {
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const target = document.querySelector(link.hash);
    if (!target) return;
    e.preventDefault();
    history.replaceState(null, '', link.hash);
    scroll.to(target);
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });
}
