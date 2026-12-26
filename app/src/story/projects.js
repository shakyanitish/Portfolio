// Project showcase: each screenshot turns to face the reader, then scrolls through its page.
import { gsap } from 'gsap';

export function showcase(wide) {
  const projects = gsap.utils.toArray('.project');
  projects.forEach((project, i) => {
    const shot = project.querySelector('.shot'), img = shot.querySelector('img');
    const side = i % 2 ? -1 : 1;
    gsap.fromTo(shot,
      { clipPath: 'inset(18% 12% 18% 12%)', rotateY: wide ? 16 * side : 0, transformPerspective: 1200 },
      { clipPath: 'inset(0% 0% 0% 0%)', rotateY: wide ? 4 * side : 0, ease: 'none', scrollTrigger: { trigger: project, start: 'top bottom', end: 'top top', scrub: true } });
    gsap.fromTo(img, { objectPosition: '50% 0%' }, { objectPosition: '50% 55%', ease: 'none', scrollTrigger: { trigger: project, start: 'top 40%', end: 'bottom top', scrub: true } });
    // the card underneath sinks back as the next one covers it
    const next = projects[i + 1];
    if (wide && next) gsap.fromTo([shot, project.querySelector('.about')], { scale: 1, filter: 'brightness(1)' }, { scale: 0.9, filter: 'brightness(.45)', ease: 'none', immediateRender: false, scrollTrigger: { trigger: next, start: 'top bottom', end: 'top top', scrub: true } });
    gsap.from(project.querySelectorAll('.about > *'), { y: 50, autoAlpha: 0, stagger: 0.1, duration: 0.6, scrollTrigger: { trigger: project, start: 'top 45%' } });
  });
}
