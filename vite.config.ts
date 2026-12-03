import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

function copyDocsRecursive(srcDir: string, destDir: string) {
  if (!fs.existsSync(srcDir)) return;
  fs.mkdirSync(destDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    if (entry.name === 'NAAQS Table _ US EPA_files') continue;
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyDocsRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

/**
 * Sirve la carpeta documental local `PAGINA WEB/` bajo `/documentos/` en desarrollo
 * y la copia a `dist/documentos/` al compilar para producción (Vercel) sin usar base64.
 */
function serveLocalDocumentsPlugin(): Plugin {
  const docsRoot = path.resolve(__dirname, 'PAGINA WEB');
  const distDocsRoot = path.resolve(__dirname, 'dist', 'documentos');
  return {
    name: 'serve-local-normamb-docs',
    configureServer(server) {
      server.middlewares.use('/documentos', (req, res, next) => {
        if (!req.url) return next();
        const decoded = decodeURIComponent(req.url.split('?')[0]);
        const target = path.resolve(docsRoot, '.' + decoded);
        if (!target.startsWith(docsRoot) || !fs.existsSync(target) || fs.statSync(target).isDirectory()) {
          return next();
        }
        const ext = path.extname(target).toLowerCase();
        const mimeTypes: Record<string, string> = {
          '.pdf': 'application/pdf',
          '.html': 'text/html; charset=utf-8',
          '.htm': 'text/html; charset=utf-8',
          '.css': 'text/css; charset=utf-8',
          '.js': 'application/javascript; charset=utf-8',
          '.png': 'image/png',
          '.jpg': 'image/jpeg',
          '.svg': 'image/svg+xml',
        };
        res.setHeader('Content-Type', mimeTypes[ext] || 'application/octet-stream');
        res.setHeader('Content-Disposition', 'inline');
        fs.createReadStream(target).pipe(res);
      });
    },
    closeBundle() {
      copyDocsRecursive(docsRoot, distDocsRoot);
    },
  };
}

export default defineConfig({
  plugins: [
    react(),
    serveLocalDocumentsPlugin(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png'],
      manifest: {
        name: 'NORMAMB — Normativa Ambiental de Calidad del Aire y Emisiones',
        short_name: 'NORMAMB Aire',
        description:
          'Plataforma técnica e institucional de consulta, comparación y análisis de normativa ambiental sobre calidad del aire y emisiones atmosféricas.',
        lang: 'es-PE',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'any',
        background_color: '#F5F7FA',
        theme_color: '#14452F',
        categories: ['government', 'education', 'science', 'reference'],
        icons: [
          {
            src: '/icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/icons/icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        // Solo cachear recursos estáticos de la aplicación (HTML, JS, CSS, fuentes, iconos).
        // Las consultas a APIs / Supabase se sirven siempre NetworkOnly para no presentar datos normativos desactualizados sin conexión.
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        globIgnores: ['documentos/**'],
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/documentos\//],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.(?:googleapis|gstatic)\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-cache',
              expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 },
            },
          },
          {
            urlPattern: /supabase\.co\/rest\/v1\/.*/i,
            handler: 'NetworkOnly',
          },
        ],
      },
    }),
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          charts: ['recharts'],
          supabase: ['@supabase/supabase-js'],
        },
      },
    },
  },
});
