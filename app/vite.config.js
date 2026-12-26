import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';

// In dev, serve the classic site's files (../work, ../resume.pdf, ...) the way production does.
const siblings = {
  name: 'serve-classic-site',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      const url = req.url.split('?')[0];
      const m = url.match(/^\/(work\/[\w-]+\.webp|man\.webp|resume\.pdf|favicon\.svg|logo-mark\.png)$/);
      if (!m) return next();
      const type = { '.webp': 'image/webp', '.png': 'image/png', '.pdf': 'application/pdf', '.svg': 'image/svg+xml' }[path.extname(m[1])];
      res.setHeader('Content-Type', type);
      fs.createReadStream(path.resolve('..', m[1])).pipe(res);
    });
  },
};

// Pages link to shared files as ../x from app/; once built they sit beside those files.
const toRoot = {
  name: 'build-into-repo-root',
  apply: 'build',
  buildStart: () => fs.rmSync(path.resolve('../assets'), { recursive: true, force: true }),
  transformIndexHtml: { order: 'post', handler: (html) => html.replaceAll('="../', '="') },
};

// Built into the repo root, which GitHub Pages serves.
export default defineConfig({
  base: './',
  plugins: [siblings, toRoot],
  build: { outDir: '..', emptyOutDir: false, chunkSizeWarningLimit: 1500, rollupOptions: { input: ['index.html', 'projects.html'] } },
});
