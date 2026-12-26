// All scroll choreography. Without motion (or on small screens) the page is a plain readable document.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { showcase } from './projects';

gsap.registerPlugin(ScrollTrigger);
const MOTION = '(prefers-reduced-motion: no-preference)';
const WIDE = `${MOTION} and (min-width: 900px) and (min-height: 600px)`;
const html = document.documentElement;

export function initScroll() {
  const mm = gsap.matchMedia();
  let lenis;

  mm.add(MOTION, () => {
    lenis = new Lenis({ lerp: 0.085 });
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (t) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => { gsap.ticker.remove(tick); lenis.destroy(); lenis = null; };
  });

  // order matters: pinned scenes are created top to bottom so later positions include their spacing
  mm.add({ motion: MOTION, wide: WIDE }, (context) => {
    const { motion, wide } = context.conditions;
    if (!motion) return;
    html.classList.add('motion');
    html.classList.toggle('pinned', wide);

    // 01: we walk up to him while the words leave the stage
    let i = 0;
    gsap.utils.toArray('.h-role .mask > span').forEach((line) => line.replaceChildren(...[...line.textContent].map((ch) => {
      const letter = document.createElement('i');
      letter.textContent = ch;
      letter.style.setProperty('--i', i++);
      return letter;
    })));
    gsap.from('.h-hi .mask > span', { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: 0.12, delay: 2.2 });

    // the layers answer the pointer, each at its own depth
    const hero = document.querySelector('.hero');
    const point = (e) => {
      hero.style.setProperty('--mx', (e.clientX / innerWidth - 0.5).toFixed(3));
      hero.style.setProperty('--my', (e.clientY / innerHeight - 0.5).toFixed(3));
    };
    addEventListener('pointermove', point, { passive: true });
    gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=70%', pin: '.hero .pin', scrub: 1, anticipatePin: 1 } })
      .to('.h-hi', { xPercent: -40, autoAlpha: 0, duration: 0.6 }, 0.1)
      .to('.h-role', { scale: 1.25, y: () => -innerHeight * 0.15, autoAlpha: 0, duration: 0.7 }, 0.2)
      .to('.scroll-cue', { autoAlpha: 0, duration: 0.1 }, 0)
      .to('.hero-still', { scale: 1.35, yPercent: 12, autoAlpha: 0.15, ease: 'power1.in', duration: 1 }, 0);

    // the wall of work: the plane lies back, then stands up to face the reader
    gsap.timeline({ scrollTrigger: { trigger: '.wall', start: 'top top', end: '+=130%', pin: true, scrub: 1, anticipatePin: 1 } })
      .fromTo('.plane', { rotateX: 48, rotateZ: -14, scale: 1.25 }, { rotateX: 12, rotateZ: -4, scale: 1, ease: 'none' }, 0)
      .fromTo('.col', { yPercent: (i) => (i % 2 ? -22 : 0) }, { yPercent: (i) => (i % 2 ? 0 : -22), ease: 'none' }, 0)
      .from('.wall-words p', { autoAlpha: 0, y: 30, duration: 0.3 }, 0.3);

    // 02: projects
    showcase(wide);

    // the three facts drift past each other
    gsap.utils.toArray('.proof p').forEach((line, i) => gsap.fromTo(line, { xPercent: i % 2 ? -8 : 8 }, { xPercent: 0, ease: 'none', scrollTrigger: { trigger: '.work', start: 'top bottom', end: 'top 20%', scrub: true } }));

    // 03: one request, followed from the browser to the bank
    if (wide) {
      const steps = gsap.utils.toArray('.steps li'), nodes = gsap.utils.toArray('.wire span');
      const show = (progress) => {
        const at = Math.min(steps.length - 1, Math.floor(progress * steps.length));
        steps.forEach((el, i) => el.classList.toggle('on', i === at));
        nodes.forEach((el, i) => el.classList.toggle('on', i <= at));
        // the packet rests on a node, then moves on to the next
        const local = progress * steps.length - at;
        const x = Math.min(steps.length - 1, at + gsap.utils.clamp(0, 1, (local - 0.7) / 0.3));
        gsap.set('.packet', { left: `${10 + x * 20}%` });
      };
      show(0);
      ScrollTrigger.create({ trigger: '.craft', start: 'top top', end: '+=320%', pin: '.craft .pin', scrub: true, onUpdate: (self) => show(self.progress) });
    }

    // 05: the line being read lights up
    gsap.utils.toArray('.xp-list li').forEach((li) => ScrollTrigger.create({ trigger: li, start: 'top 62%', end: 'bottom 38%', toggleClass: { targets: li, className: 'on' } }));

    // 07: sideways through the chapters
    if (wide) {
      const track = document.querySelector('.track');
      const distance = () => track.scrollWidth - innerWidth;
      const slide = gsap.to(track, { x: () => -distance(), ease: 'none', scrollTrigger: { trigger: '.journey', start: 'top top', end: () => `+=${distance()}`, pin: '.journey .pin', scrub: 1, invalidateOnRefresh: true } });
      gsap.utils.toArray('.chapter').forEach((chapter) => {
        const across = { trigger: chapter, containerAnimation: slide, start: 'left right', end: 'right left', scrub: true };
        gsap.fromTo(chapter.querySelector('.ghost'), { xPercent: 35 }, { xPercent: -35, ease: 'none', scrollTrigger: across });
        gsap.from(chapter.querySelectorAll('h3, h3 ~ p, .repos li'), { y: 60, autoAlpha: 0, stagger: 0.07, duration: 0.6, scrollTrigger: { trigger: chapter, containerAnimation: slide, start: 'left 70%' } });
      });
      gsap.from('.fan img', { y: 220, rotate: 0, stagger: 0.12, duration: 0.8, scrollTrigger: { trigger: '.chapter--live', containerAnimation: slide, start: 'left 65%' } });
    } else {
      gsap.utils.toArray('.chapter').forEach((chapter) => {
        gsap.fromTo(chapter.querySelector('.ghost'), { xPercent: 20 }, { xPercent: -20, ease: 'none', scrollTrigger: { trigger: chapter, scrub: true } });
      });
    }

    // headlines rise out of their own line
    gsap.utils.toArray('section:not(.hero) h2').forEach((h2) => {
      const lines = h2.querySelectorAll('.mask > span');
      if (lines.length) gsap.from(lines, { yPercent: 110, duration: 0.9, ease: 'power4.out', stagger: 0.1, scrollTrigger: { trigger: h2.closest('section'), start: 'top 65%' } });
    });

    return () => { removeEventListener('pointermove', point); html.classList.remove('motion', 'pinned'); };
  });

  // pinned scenes lengthen the page after the browser has jumped to a #link, so jump again
  document.fonts.ready.then(() => {
    ScrollTrigger.refresh();
    const target = document.getElementById(location.hash.slice(1));
    if (!target) return;
    lenis?.resize();
    if (lenis) lenis.scrollTo(target, { immediate: true });
    else target.scrollIntoView();
  });

  return {
    to(target) {
      if (lenis) lenis.scrollTo(target, { duration: 1.4 });
      else target.scrollIntoView();
    },
    destroy: () => mm.revert(),
  };
}
