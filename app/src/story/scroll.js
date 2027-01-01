// Native scrolling with a baked scroll -> camera progress, scrim/haze passes,
// résumé reveals and the pinned horizontal works gallery.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);
const MOTION = '(prefers-reduced-motion: no-preference)';
const WIDE = '(min-width: 901px)';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const html = document.documentElement;

export function initScroll(state, works) {
  const mm = gsap.matchMedia();
  let lenis;
  let observer;
  let onScroll;
  let onResize;

  const resume = document.querySelector('.resume');
  onScroll = () => {
    if (!resume) return;
    const start = innerHeight * 0.35;
    const end = resume.offsetTop + resume.offsetHeight;
    state.progress = clamp((scrollY - start) / Math.max(1, end - start), 0, 1);
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  mm.add(MOTION, () => {
    lenis = new Lenis({ lerp: 0.085 });
    lenis.on('scroll', () => {
      ScrollTrigger.update();
      onScroll();
    });
    const tick = (t) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenis = null;
    };
  });

  mm.add({ motion: MOTION }, (context) => {
    if (!context.conditions.motion) {
      document.querySelectorAll('.tl-entry').forEach((el) => el.classList.add('is-visible'));
      return;
    }
    html.classList.add('motion');

    const point = (e) => {
      html.style.setProperty('--mx', (e.clientX / innerWidth - 0.5).toFixed(3));
      html.style.setProperty('--my', (e.clientY / innerHeight - 0.5).toFixed(3));
    };
    addEventListener('pointermove', point, { passive: true });

    gsap.to('.scrim', { opacity: 0.4, ease: 'none', scrollTrigger: { start: 0, end: 520, scrub: true } });
    gsap.to('.scroll-cue', { opacity: 0, ease: 'none', scrollTrigger: { start: 0, end: 160, scrub: true } });
    gsap.to('.hero-chrome', { opacity: 0, ease: 'none', scrollTrigger: { start: 0, end: 280, scrub: true } });
    gsap.to('.glass-rail', {
      opacity: 1,
      ease: 'none',
      scrollTrigger: { start: () => innerHeight * 0.5, end: () => innerHeight * 1.1, scrub: true, invalidateOnRefresh: true },
    });
    gsap.to('.stage-fog', {
      opacity: 1,
      ease: 'none',
      scrollTrigger: { trigger: '.works', start: 'top bottom', end: 'top center', scrub: true },
    });

    const about = { trigger: '.about', start: 'top 50%', end: 'top top', scrub: true };
    gsap.to('.about', { opacity: 0, ease: 'none', scrollTrigger: about });
    gsap.to('.about-title', { y: -96, letterSpacing: '0.42em', ease: 'none', scrollTrigger: about });
    gsap.to('.about-body', { y: -52, ease: 'none', scrollTrigger: about });

    observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.tl-entry').forEach((el) => observer.observe(el));

    return () => {
      removeEventListener('pointermove', point);
      observer?.disconnect();
      observer = null;
      html.classList.remove('motion');
      html.style.removeProperty('--mx');
      html.style.removeProperty('--my');
    };
  });

  mm.add({ wide: WIDE }, (context) => {
    if (!context.conditions.wide) return;
    const gallery = document.getElementById('wk-gallery');
    const fill = document.getElementById('wk-progress-fill');
    if (!gallery) return;

    const setRange = () => {
      gallery.style.height = `calc(100vh + ${works.measure()}px)`;
    };
    setRange();
    onResize = () => {
      setRange();
      ScrollTrigger.refresh();
    };
    addEventListener('resize', onResize);

    const slide = gsap.to('.wk-track', {
      x: () => -works.measure(),
      ease: 'none',
      scrollTrigger: { trigger: gallery, start: 'top top', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true },
    });
    gsap.utils.toArray('.wk-card-cover').forEach((cover) => {
      gsap.fromTo(cover, { xPercent: 12 }, {
        xPercent: -12,
        ease: 'none',
        immediateRender: false,
        scrollTrigger: { trigger: cover, containerAnimation: slide, start: 'left right', end: 'right left', scrub: true },
      });
    });
    gsap.fromTo(fill, { scaleX: 0 }, {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: { trigger: gallery, start: 'top top', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true },
    });

    return () => {
      removeEventListener('resize', onResize);
      onResize = null;
      gallery.style.height = '';
    };
  });

  document.fonts?.ready.then(() => {
    ScrollTrigger.refresh();
    const target = document.getElementById(location.hash.slice(1));
    if (target) lenis ? lenis.scrollTo(target, { immediate: true }) : target.scrollIntoView();
  });

  return {
    to(target) {
      if (lenis) lenis.scrollTo(target, { duration: 1.4 });
      else target.scrollIntoView({ behavior: matchMedia(MOTION).matches ? 'smooth' : 'auto', block: 'start' });
    },
    destroy() {
      removeEventListener('scroll', onScroll);
      if (onResize) removeEventListener('resize', onResize);
      observer?.disconnect();
      mm.revert();
    },
  };
}
