// Rebuilds the README tables and the category list in the "Add a tool" form.
import { readFileSync, writeFileSync } from 'node:fs';
import { PRICING, groupTools, loadCategories } from './tools.mjs';

function fill(file, start, end, content) {
  const text = readFileSync(file, 'utf8');
  const from = text.indexOf(start);
  const to = text.indexOf(end);
  if (from < 0 || to < from) throw new Error(`${file} is missing its ${start} and ${end} markers.`);
  writeFileSync(file, text.slice(0, from + start.length) + content + text.slice(to));
}

const cell = (text) => text.replaceAll('|', '\\|');
const cost = (tool) => [PRICING[tool.pricing], tool.open_source && 'open source'].filter(Boolean).join(', ');
const tables = groupTools().map(({ name, tools }) =>
  [
    `### ${name}`, '',
    '| Tool | What it does | Cost |', '|------|--------------|------|',
    ...tools.map((tool) => `| **[${cell(tool.name)}](${tool.url})** | ${cell(tool.description)} | ${cost(tool)} |`),
  ].join('\n'),
);
fill('README.md', '<!-- TOOLS:START -->', '<!-- TOOLS:END -->', `\n\n${tables.join('\n\n')}\n\n`);

const options = loadCategories().map((name) => `        - ${JSON.stringify(name)}\n`).join('');
fill('.github/ISSUE_TEMPLATE/add-tool.yml', '# CATEGORIES:START\n', '        # CATEGORIES:END', options);
console.log('✓ README and form are up to date.');
