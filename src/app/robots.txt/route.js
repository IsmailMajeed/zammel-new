import { SITE_URL } from '@/lib/seo/constants';

/**
 * Bulk scrapers blocked; open search/AI assistant crawlers (GPTBot, OAI-SearchBot,
 * ChatGPT-User, Google-Extended, PerplexityBot, ClaudeBot, CCBot) remain allowed.
 * Auth pages (/auth/*) stay crawlable so crawlers can observe meta noindex cleanly.
 */
const BLOCKED_SCRAPERS = ['Diffbot', 'omgili', 'omgilibot'];
const PRIVATE_PATHS = ['/admin', '/checkout', '/profile', '/orders'];

export async function GET() {
  const lines = [
    'User-agent: *',
    'Allow: /',
    ...PRIVATE_PATHS.map((p) => `Disallow: ${p}`),
    'Disallow: /api/',
    'Disallow: /*?_rsc=',
    'Disallow: /*&_rsc=',
    '',
    ...BLOCKED_SCRAPERS.flatMap((bot) => [`User-agent: ${bot}`, 'Disallow: /', '']),
    `Sitemap: ${SITE_URL}/sitemap.xml`,
  ];

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400',
    },
  });
}
