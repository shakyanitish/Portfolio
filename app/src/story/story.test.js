import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { mailto } from './contact.js';
import { RESUME, FOCUS_POINTS } from '../data/resume.js';
import { SECTIONS, ALL_WORKS } from '../data/works.js';

const page = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');

test('every in-page link has a section to go to', () => {
  const missing = [...page.matchAll(/href="#([\w-]+)"/g)].map((m) => m[1]).filter((id) => !page.includes(`id="${id}"`));
  assert.deepEqual(missing, []);
});

test('every shared file the page points at exists in the site', () => {
  const files = [...page.matchAll(/(?:src|href)="\.\.\/([^"#]+)"/g)].map((m) => m[1]);
  assert.ok(files.length >= 4);
  assert.deepEqual(files.filter((f) => !existsSync(new URL(`../../../${f}`, import.meta.url))), []);
});

test('the contact form survives being put in an email link', () => {
  const link = new URL(mailto('  A & B ', 'Hi?\n50% done #1'));
  assert.equal(link.searchParams.get('subject'), 'Portfolio enquiry from A & B');
  assert.equal(link.searchParams.get('body'), 'Hi?\n50% done #1');
});

test('the works gallery shows all 17 sites, each with an existing screenshot', () => {
  assert.equal(ALL_WORKS.length, 17);
  assert.equal(new Set(ALL_WORKS.map((w) => w.slug)).size, 17);
  for (const work of ALL_WORKS) {
    assert.ok(existsSync(new URL(`../../../work/${work.slug}.webp`, import.meta.url)), work.slug);
  }
  for (const section of SECTIONS) {
    assert.ok(existsSync(new URL(`../../../${section.cover.replace('./', '')}`, import.meta.url)), section.cover);
  }
});

test('every résumé entry has a camera focus point', () => {
  assert.equal(FOCUS_POINTS.length, RESUME.length);
});

test('the projects page shows all 17 sites, each with an image and a filter that exists', () => {
  const all = readFileSync(new URL('../../projects.html', import.meta.url), 'utf8');
  const images = [...all.matchAll(/src="\.\.\/(work\/[\w-]+\.webp)"/g)].map((m) => m[1]);
  assert.equal(new Set(images).size, 17);
  assert.deepEqual(images.filter((f) => !existsSync(new URL(`../../../${f}`, import.meta.url))), []);
  const filters = new Set([...all.matchAll(/data-filter="(\w+)"/g)].map((m) => m[1]));
  assert.deepEqual([...all.matchAll(/data-type="(\w+)"/g)].filter((m) => !filters.has(m[1])), []);
});
