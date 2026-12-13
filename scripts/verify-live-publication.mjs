// Vérifie après déploiement les articles publiés, leur canonical et le sitemap public.
import { readdir, readFile } from 'node:fs/promises';
import { join, basename } from 'node:path';
import { pathToFileURL } from 'node:url';
import { isPublishedFlags, readFrontmatterData, readFrontmatterFlags } from '../src/utils/publication.mjs';

const urlsInXml = (xml) =>
  [...xml.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/gi)].map((match) => match[1].trim().replaceAll('&amp;', '&'));

export async function verifyPublishedSite({ base, postDir, now = new Date(), fetchImpl = fetch }) {
  const root = new URL('/', base);
  const request = async (url) => {
    const response = await fetchImpl(url, {
      redirect: 'manual',
      signal: AbortSignal.timeout(15000),
      headers: { 'cache-control': 'no-cache' },
    });
    if (response.status !== 200) throw new Error(`${url} : HTTP ${response.status}`);
    if (/\b(noindex|none)\b/i.test(response.headers.get('x-robots-tag') ?? ''))
      throw new Error(`${url} : en-tête robots bloquant`);
    return response.text();
  };
  const index = await request(new URL('/sitemap-index.xml', root));
  const sitemaps = urlsInXml(index);
  if (!sitemaps.length || sitemaps.some((url) => new URL(url).origin !== root.origin))
    throw new Error('Index du sitemap vide ou hors du site');
  const entries = new Set((await Promise.all(sitemaps.map(request))).flatMap(urlsInXml));
  let count = 0;
  for (const file of (await readdir(postDir)).filter((name) => /\.mdx?$/.test(name))) {
    const text = await readFile(join(postDir, file), 'utf8');
    if (!isPublishedFlags(readFrontmatterFlags(text), now)) continue;
    const data = readFrontmatterData(text);
    if (!data || data === 'invalid') throw new Error(`${file} : frontmatter invalide`);
    const slug = data.slug ?? basename(file).replace(/\.mdx?$/, '');
    if (!/^[a-z0-9-]+$/.test(String(slug))) throw new Error(`${file} : slug non pris en charge : ${slug}`);
    const url = new URL(`/${slug}/`, root).href;
    if (!entries.has(url)) throw new Error(`${url} : absent du sitemap`);
    const html = await request(url);
    const canonical = [
      ...html.matchAll(/<link\b(?=[^>]*\brel=["']canonical["'])(?=[^>]*\bhref=["']([^"']+)["'])[^>]*>/gi),
    ];
    if (canonical.length !== 1 || canonical[0][1] !== url) throw new Error(`${url} : canonical incorrecte`);
    if (
      /<meta\b(?=[^>]*\bname=["'](?:robots|googlebot)["'])(?=[^>]*\bcontent=["'][^"']*\b(?:noindex|none)\b)[^>]*>/i.test(
        html
      )
    )
      throw new Error(`${url} : directive robots bloquante`);
    count++;
  }
  if (!count) throw new Error('Aucun article publié à vérifier');
  return count;
}

async function main() {
  const attempts = 12;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      const count = await verifyPublishedSite({ base: 'https://datastart.fr', postDir: 'src/data/post' });
      console.log(`${count} articles vérifiés en ligne : HTTP 200, canonical, robots et sitemap.`);
      return;
    } catch (error) {
      console.error(`Contrôle en ligne ${attempt}/${attempts} : ${error.message}`);
      if (attempt === attempts) throw error;
      await new Promise((resolve) => setTimeout(resolve, 15000));
    }
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
