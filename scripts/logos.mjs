// Downloads each tool's icon for the website. A tool without one gets its initial instead,
// so a failed download never breaks the build.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { loadTools } from './tools.mjs';

const dir = 'site/public/logos';
mkdirSync(dir, { recursive: true });

async function download({ slug, url, parseError }) {
  const target = `${dir}/${slug}.png`;
  if (parseError || existsSync(target)) return;
  const { hostname, pathname } = new URL(url);
  const source = hostname === 'github.com'
    ? `https://github.com/${pathname.split('/')[1]}.png?size=128`
    : `https://www.google.com/s2/favicons?domain=${hostname}&sz=128`;
  const response = await fetch(source, { signal: AbortSignal.timeout(15_000) });
  if (response.ok) writeFileSync(target, Buffer.from(await response.arrayBuffer()));
}

const results = await Promise.allSettled(loadTools().map(download));
const missed = results.filter((result) => result.status === 'rejected').length;
if (missed) console.warn(`${missed} logo(s) could not be downloaded. Their initials will show instead.`);
