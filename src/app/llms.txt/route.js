import { SITE_URL } from '@/lib/seo/constants';
import { buildLlmsTxt } from '@/lib/seo/llmsTxt';

export const dynamic = 'force-static';

export async function GET() {
  return new Response(buildLlmsTxt(SITE_URL), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800',
    },
  });
}
