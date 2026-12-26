import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { mailto } from './contact.js';

const page = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');

test('every in-page link has a section to go to', () => {
  const missing = [...page.matchAll(/href="#([\w-]+)"/g)].map((m) => m[1]).filter((id) => !page.includes(`id="${id}"`));
  assert.deepEqual(missing, []);
});

test('every file the page points at exists in the site', () => {
  const files = [...page.matchAll(/(?:src|href)="\.\.\/([^"#]+)/g)].map((m) => m[1]);
  assert.ok(files.length > 10);
  assert.deepEqual(files.filter((f) => !existsSync(new URL(`../../../${f}`, import.meta.url))), []);
});

test('the contact form survives being put in an email link', () => {
  const link = new URL(mailto('  A & B ', 'Hi?\n50% done #1'));
  assert.equal(link.searchParams.get('subject'), 'Portfolio enquiry from A & B');
  assert.equal(link.searchParams.get('body'), 'Hi?\n50% done #1');
});

test('the projects page shows all 17 sites, each with an image and a filter that exists', () => {
  const all = readFileSync(new URL('../../projects.html', import.meta.url), 'utf8');
  const images = [...all.matchAll(/src="\.\.\/(work\/[\w-]+\.webp)"/g)].map((m) => m[1]);
  assert.equal(new Set(images).size, 17);
  assert.deepEqual(images.filter((f) => !existsSync(new URL(`../../../${f}`, import.meta.url))), []);
  const filters = new Set([...all.matchAll(/data-filter="(\w+)"/g)].map((m) => m[1]));
  assert.deepEqual([...all.matchAll(/data-type="(\w+)"/g)].filter((m) => !filters.has(m[1])), []);
});
