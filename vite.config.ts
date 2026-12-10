import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';

const basePath = process.env.VITE_BASE_PATH || '/';

function normalizeTtsLang(rawLang: string): string {
  const lower = rawLang.trim().replace(/_/g, '-').toLowerCase();
  if (lower.startsWith('zh-tw') || lower.startsWith('zh-hk') || lower.startsWith('zh-hant')) {
    return 'zh-TW';
  }
  if (lower.startsWith('zh')) return 'zh-CN';
  if (lower.startsWith('ja')) return 'ja';
  if (lower.startsWith('ko')) return 'ko';
  if (lower.startsWith('en-gb')) return 'en-GB';
  if (lower.startsWith('en-au')) return 'en-AU';
  if (lower.startsWith('en')) return 'en';
  if (lower.startsWith('pt-br')) return 'pt-BR';
  return lower.split('-')[0] || 'en';
}

function createTtsMiddleware() {
  return async (
    req: IncomingMessage,
    res: ServerResponse,
    next: () => void,
  ) => {
    const reqUrl = req.url ?? '';
    if (!reqUrl.startsWith('/api/tts')) {
      next();
      return;
    }

    const parsed = new URL(reqUrl, 'http://localhost');
    const rawText = Array.from(parsed.searchParams.get('text') ?? '', (ch) => {
      const code = ch.charCodeAt(0);
      return code < 32 || code === 127 ? ' ' : ch;
    })
      .join('')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 200);
    const rawLang = (parsed.searchParams.get('lang') ?? 'en-US').trim();

    if (!rawText || !/^[a-zA-Z]{2,3}(-[a-zA-Z0-9]{2,8})*$/.test(rawLang)) {
      res.statusCode = 400;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({ error: 'Invalid TTS query' }));
      return;
    }

    const tl = normalizeTtsLang(rawLang);
    const urls = [
      `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=gtx&tl=${encodeURIComponent(tl)}&q=${encodeURIComponent(rawText)}`,
      `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(tl)}&q=${encodeURIComponent(rawText)}`,
    ];

    for (const upstreamUrl of urls) {
      try {
        const upstream = await fetch(upstreamUrl, {
          headers: {
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
          },
          signal: AbortSignal.timeout(8000),
        });
        const ct = upstream.headers.get('content-type') ?? '';
        if (!upstream.ok || !ct.includes('audio')) {
          continue;
        }
        const buf = Buffer.from(await upstream.arrayBuffer());
        if (buf.byteLength > 128) {
          res.statusCode = 200;
          res.setHeader('Content-Type', 'audio/mpeg');
          res.setHeader('Cache-Control', 'public, max-age=2592000');
          res.end(buf);
          return;
        }
      } catch {
        // try next fallback
      }
    }

    res.statusCode = 502;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify({ error: 'TTS upstream unavailable' }));
  };
}

function ttsDevProxyPlugin(): Plugin {
  return {
    name: 'flashcard-tts-dev-proxy',
    configureServer(server) {
      server.middlewares.use(createTtsMiddleware());
    },
    configurePreviewServer(server) {
      server.middlewares.use(createTtsMiddleware());
    },
  };
}

export default defineConfig({
  base: basePath,
  plugins: [
    ttsDevProxyPlugin(),
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: [
        'icons/icon.svg',
        'icons/icon-maskable.svg',
        'icons/apple-touch-icon.png',
        'icons/icon-192.png',
        'icons/icon-512.png',
      ],
      manifest: {
        name: 'Flash-Card Studio',
        short_name: 'Flash-Card',
        description:
          'Personal Multi-Language Flashcard Web App — Local-First, Offline PWA with Day Packs & FSRS',
        theme_color: '#F2F2F7',
        background_color: '#F2F2F7',
        display: 'standalone',
        start_url: basePath,
        scope: basePath,
        icons: [
          {
            src: 'icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'icons/icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any',
          },
          {
            src: 'icons/icon-maskable.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
        globIgnores: ['packs/**'],
        runtimeCaching: [
          {
            urlPattern: /\/packs\/.*\.json$/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'flashcard-catalog-packs-v5',
              expiration: {
                maxEntries: 64,
                maxAgeSeconds: 60 * 60 * 24 * 90,
              },
            },
          },
          {
            urlPattern: /\/api\/tts\?/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'flashcard-tts-audio-v1',
              expiration: {
                maxEntries: 500,
                maxAgeSeconds: 60 * 60 * 24 * 90,
              },
              cacheableResponse: {
                statuses: [200],
              },
            },
          },
        ],
      },
    }),
  ],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'vendor-react',
              test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/,
            },
            {
              name: 'vendor-data',
              test: /node_modules[\\/](dexie|ts-fsrs|@open-spaced-repetition)[\\/]/,
            },
          ],
        },
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
});
