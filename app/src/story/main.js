import { duration, experience } from '../data/experience';
import { initNav } from './nav';
import { initScroll } from './scroll';

const length = duration(experience[0].start);
document.querySelectorAll('.exp').forEach((el) => { el.textContent = length; });

const scroll = initScroll();
initNav(scroll);

if (import.meta.hot) import.meta.hot.dispose(() => scroll.destroy());
