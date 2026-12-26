import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';

// In dev, serve the classic site's files (../work, ../resume.pdf, ...) the way production does.
const siblings = {
  name: 'serve-classic-site',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      const url = req.url.split('?')[0];
      const m = url.match(/^\/(work\/[\w-]+\.webp|man\.webp|resume\.pdf|favicon\.svg)$/);
      if (!m) return next();
      const type = { '.webp': 'image/webp', '.pdf': 'application/pdf', '.svg': 'image/svg+xml' }[path.extname(m[1])];
      res.setHeader('Content-Type', type);
      fs.createReadStream(path.resolve('..', m[1])).pipe(res);
    });
  },
};

// Built into ../world so GitHub Pages keeps serving the repo root with no config change.
export default defineConfig({
  base: './',
  plugins: [siblings],
  build: { outDir: '../world', emptyOutDir: true, chunkSizeWarningLimit: 1500, rollupOptions: { input: ['story.html', 'projects.html'] } },
});
