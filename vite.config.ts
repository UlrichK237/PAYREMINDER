import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';
import { BRAND_DESCRIPTION, BRAND_NAME, BRAND_TAGLINE } from './src/config/brand';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'inject-brand-metadata',
        transformIndexHtml(html: string): string {
          return html
            .replace(/%BRAND_NAME%/g, BRAND_NAME)
            .replace(/%BRAND_TAGLINE%/g, BRAND_TAGLINE)
            .replace(/%BRAND_DESCRIPTION%/g, BRAND_DESCRIPTION);
        },
      },
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(import.meta.dirname, 'dist');
          const srcAssets = path.resolve(import.meta.dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, { recursive: true, force: true });
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes('node_modules')) return undefined;
            if (id.includes('@firebase/firestore') || id.includes('firebase/firestore')) return 'firebase-firestore';
            if (id.includes('@firebase/auth') || id.includes('firebase/auth')) return 'firebase-auth';
            if (id.includes('firebase')) return 'firebase-core';
            if (id.includes('jspdf')) return 'pdf-jspdf';
            if (id.includes('html2canvas')) return 'pdf-html2canvas';
            if (id.includes('canvg') || id.includes('dompurify') || id.includes('svg-pathdata')) return 'pdf-svg';
            if (id.includes('xlsx')) return 'xlsx-export';
            if (id.includes('papaparse')) return 'csv-parse';
            if (id.includes('@sentry')) return 'sentry';
            if (id.includes('react-router')) return 'react-router';
            if (id.includes('react-dom') || id.includes('/react/') || id.includes('scheduler')) return 'react-core';
            if (id.includes('lucide-react') || id.includes('motion')) return 'ui-libs';
            return 'vendor';
          },
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
