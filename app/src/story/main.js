import { RESUME, FOCUS_POINTS } from '../data/resume.js';
import { createStage } from './stage.js';
import { initWorks } from './works.js';
import { initScroll } from './scroll.js';
import { initNav } from './nav.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function renderTimeline() {
  const timeline = document.getElementById('timeline');
  if (!timeline) return;
  timeline.innerHTML = RESUME.map((entry, i) => `
    <div class="tl-entry" data-point="${esc(FOCUS_POINTS[i] || '')}">
      <span class="tl-dot" aria-hidden="true"></span>
      <div class="tl-body">
        <div class="tl-period">${esc(entry.period)}</div>
        <div class="tl-head"><h3 class="tl-place">${esc(entry.place)}</h3></div>
        ${entry.role ? `<div class="tl-role">${esc(entry.role)}</div>` : ''}
        ${entry.points ? `<ul class="tl-points">${entry.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}
        ${entry.repos ? `<ul class="tl-repos">${entry.repos.map((r) => `<li><a href="${esc(r.href)}" target="_blank" rel="noopener noreferrer">${esc(r.name)} &nearr;</a></li>`).join('')}</ul>` : ''}
        ${entry.links ? `<div class="tl-links">${entry.links.map((l) => `<a class="tl-link" href="${esc(l.href)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(l.label)}" title="${esc(l.label)}">${l.icon}</a>`).join('')}</div>` : ''}
        ${entry.extra || ''}
      </div>
    </div>`).join('');
}

function finishLoading() {
  const loading = document.getElementById('loading');
  setTimeout(() => loading?.classList.add('is-hidden'), 1400);
}

async function boot() {
  renderTimeline();
  const works = initWorks();
  const state = { progress: 0 };
  const scroll = initScroll(state, works);
  initNav(scroll);

  const loading = document.getElementById('loading');
  const arc = loading?.querySelector('.lr-arc');
  const C = 2 * Math.PI * 34;
  if (arc) {
    arc.style.strokeDasharray = String(C);
    arc.style.strokeDashoffset = String(C * 0.62);
  }

  let done = false;
  const ready = () => {
    if (done) return;
    done = true;
    finishLoading();
  };
  setTimeout(ready, 3000);

  // Temporarily hidden: 3D man animation
  // try {
  //   const canvas = document.getElementById('stage');
  //   const stage = await createStage(canvas, state);
  //   ready();
  //   if (import.meta.hot) import.meta.hot.dispose(() => stage.destroy());
  // } catch (err) {
  //   document.documentElement.classList.add('no-webgl');
  //   ready();
  // }
  ready();

  if (import.meta.hot) import.meta.hot.dispose(() => scroll.destroy());
}

boot();
