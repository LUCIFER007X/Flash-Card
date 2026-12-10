const MAX_TEXT_LENGTH = 200;
const LANG_PATTERN = /^[a-zA-Z]{2,3}(-[a-zA-Z0-9]{2,8})*$/;

function normalizeGoogleTtsLang(rawLang: string): string {
  const cleaned = rawLang.trim().replace(/_/g, '-');
  const lower = cleaned.toLowerCase();

  if (lower.startsWith('zh-tw') || lower.startsWith('zh-hk') || lower.startsWith('zh-hant')) {
    return 'zh-TW';
  }
  if (lower.startsWith('zh')) {
    return 'zh-CN';
  }
  if (lower.startsWith('ja')) {
    return 'ja';
  }
  if (lower.startsWith('ko')) {
    return 'ko';
  }
  if (lower.startsWith('en-gb')) {
    return 'en-GB';
  }
  if (lower.startsWith('en-au')) {
    return 'en-AU';
  }
  if (lower.startsWith('en')) {
    return 'en';
  }
  if (lower.startsWith('pt-br')) {
    return 'pt-BR';
  }
  if (lower.startsWith('pt')) {
    return 'pt';
  }

  const base = lower.split('-')[0] || 'en';
  return base;
}

function sanitizeSpeechText(rawText: string): string {
  const withoutControls = Array.from(rawText, (ch) => {
    const code = ch.charCodeAt(0);
    return code < 32 || code === 127 ? ' ' : ch;
  }).join('');
  return withoutControls.replace(/\s+/g, ' ').trim().slice(0, MAX_TEXT_LENGTH);
}

async function fetchUpstreamAudio(lang: string, text: string): Promise<ArrayBuffer | null> {
  const tl = normalizeGoogleTtsLang(lang);
  const candidates = [
    `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=gtx&tl=${encodeURIComponent(tl)}&q=${encodeURIComponent(text)}`,
    `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(tl)}&q=${encodeURIComponent(text)}`,
  ];

  for (const url of candidates) {
    try {
      const upstream = await fetch(url, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
          Accept: 'audio/mpeg, audio/*;q=0.9, */*;q=0.5',
        },
        signal: AbortSignal.timeout(8000),
      });

      if (!upstream.ok) {
        continue;
      }

      const contentType = upstream.headers.get('content-type') ?? '';
      if (!contentType.includes('audio')) {
        continue;
      }

      const buffer = await upstream.arrayBuffer();
      if (buffer.byteLength > 128) {
        return buffer;
      }
    } catch {
      // Try next upstream candidate
    }
  }

  return null;
}

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const rawText = url.searchParams.get('text') ?? '';
  const rawLang = url.searchParams.get('lang') ?? 'en-US';

  const text = sanitizeSpeechText(rawText);
  if (!text) {
    return new Response(JSON.stringify({ error: 'Missing text parameter' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  }

  if (!LANG_PATTERN.test(rawLang.trim())) {
    return new Response(JSON.stringify({ error: 'Invalid lang parameter' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  }

  const audioBuffer = await fetchUpstreamAudio(rawLang, text);
  if (!audioBuffer) {
    return new Response(JSON.stringify({ error: 'TTS upstream unavailable' }), {
      status: 502,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  }

  return new Response(audioBuffer, {
    status: 200,
    headers: {
      'Content-Type': 'audio/mpeg',
      'Cache-Control': 'public, max-age=2592000, s-maxage=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
