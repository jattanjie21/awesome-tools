// Checks that tool links work.
//   npm run links                          every tool
//   npm run links -- --since origin/main   only files changed since that branch
import { execFileSync } from 'node:child_process';
import { loadTools } from './tools.mjs';

let tools = loadTools().filter((tool) => !tool.parseError);
const at = process.argv.indexOf('--since');
if (at > -1) {
  const changed = execFileSync('git', ['diff', '-z', '--name-only', `${process.argv[at + 1]}...HEAD`, '--', 'tools'], { encoding: 'utf8' }).split('\0');
  tools = tools.filter((tool) => changed.includes(`tools/${tool.file}`));
}

async function check({ url }) {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(20_000), headers: { 'user-agent': 'Mozilla/5.0 (link checker)' } });
    await response.body?.cancel();
    if (response.ok) return ['✓', ''];
    // Many sites refuse robots or have brief outages. Only a missing page is a sure failure.
    return [404, 410].includes(response.status) ? ['✗', `HTTP ${response.status}`] : ['!', `HTTP ${response.status}, please check by hand`];
  } catch (error) {
    return error.cause?.code === 'ENOTFOUND' ? ['✗', 'this website does not exist'] : ['!', `${error.cause?.code ?? error.name}, please check by hand`];
  }
}

const results = await Promise.all(tools.map(check));
results.forEach(([mark, note], i) => console.log(`${mark} ${tools[i].name}: ${tools[i].url} ${note}`));
const broken = results.filter(([mark]) => mark === '✗').length;
console.log(`\n${tools.length} checked, ${broken} broken.`);
process.exitCode = broken ? 1 : 0;
