import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const page = readFileSync(new URL('../../story.html', import.meta.url), 'utf8');

test('every in-page link has a section to go to', () => {
  const missing = [...page.matchAll(/href="#([\w-]+)"/g)].map((m) => m[1]).filter((id) => !page.includes(`id="${id}"`));
  assert.deepEqual(missing, []);
});

test('every file the page points at exists in the site', () => {
  const files = [...page.matchAll(/(?:src|href)="\.\.\/([^"#]+)/g)].map((m) => m[1]);
  assert.ok(files.length > 10);
  assert.deepEqual(files.filter((f) => !existsSync(new URL(`../../../${f}`, import.meta.url))), []);
});
