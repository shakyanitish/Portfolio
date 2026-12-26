// Smooth in-page links, the current section, and the progress line.
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function initNav(scroll) {
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    e.preventDefault();
    const target = document.querySelector(link.hash);
    history.replaceState(null, '', link.hash);
    scroll.to(target);
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });

  const bar = document.querySelector('.progress');
  const links = [...document.querySelectorAll('nav a')];
  const sections = links.map((a) => document.querySelector(a.hash));
  let frame = 0;
  const update = () => {
    frame = 0;
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    const at = sections.findLastIndex((s) => s.getBoundingClientRect().top <= innerHeight * 0.5);
    links.forEach((a, i) => a.toggleAttribute('aria-current', i === at));
  };
  const queue = () => { frame ||= requestAnimationFrame(update); };
  addEventListener('scroll', queue, { passive: true });
  ScrollTrigger.addEventListener('refresh', queue);
  update();
}
