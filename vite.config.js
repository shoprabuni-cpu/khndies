import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'fs';
import path from 'path';

// Serves ./assets directly at /assets in dev (with HTTP Range support for MP4 videos!)
// and copies production asset folders into dist/assets on build (skipping raw "new files" staging folder)
function serveLocalAssetsPlugin() {
  const assetsRoot = path.resolve(__dirname, 'assets');
  const mimeTypes = {
    '.webp': 'image/webp',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.json': 'application/json',
    '.mp4': 'video/mp4',
    '.webm': 'video/webm',
  };

  return {
    name: 'serve-local-assets',
    configureServer(server) {
      server.middlewares.use('/assets', (req, res, next) => {
        const cleanUrl = decodeURIComponent((req.url || '/').split('?')[0]);
        const filePath = path.join(assetsRoot, cleanUrl);
        if (filePath.startsWith(assetsRoot) && fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
          const ext = path.extname(filePath).toLowerCase();
          const contentType = mimeTypes[ext] || 'application/octet-stream';
          const stat = fs.statSync(filePath);

          if (ext === '.mp4' || ext === '.webm') {
            const range = req.headers.range;
            if (range) {
              const parts = range.replace(/bytes=/, '').split('-');
              const start = parseInt(parts[0], 10);
              const end = parts[1] ? parseInt(parts[1], 10) : stat.size - 1;
              const chunkSize = end - start + 1;
              res.writeHead(206, {
                'Content-Range': `bytes ${start}-${end}/${stat.size}`,
                'Accept-Ranges': 'bytes',
                'Content-Length': chunkSize,
                'Content-Type': contentType,
              });
              fs.createReadStream(filePath, { start, end }).pipe(res);
              return;
            }
            res.writeHead(200, {
              'Content-Length': stat.size,
              'Accept-Ranges': 'bytes',
              'Content-Type': contentType,
            });
            fs.createReadStream(filePath).pipe(res);
            return;
          }

          res.setHeader('Content-Type', contentType);
          res.setHeader('Cache-Control', 'no-cache');
          fs.createReadStream(filePath).pipe(res);
          return;
        }
        next();
      });
    },
    closeBundle() {
      const distAssets = path.resolve(__dirname, 'dist', 'assets');
      if (fs.existsSync(assetsRoot)) {
        fs.cpSync(assetsRoot, distAssets, {
          recursive: true,
          filter: (src) => !src.includes(`${path.sep}new files`),
        });
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), serveLocalAssetsPlugin()],
  publicDir: false,
  server: {
    port: 5173,
    strictPort: false,
    watch: {
      ignored: ['**/*.mp4', '**/*.mov', '**/*.jpg', '**/*.jpeg', '**/*.png', '**/assets/**'],
    },
  },
});
