// Turns an "Add a tool" issue into a file in tools/. Used by .github/workflows/submission.yml.
// The issue text comes from strangers, so it is only ever treated as data.
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { stringify } from 'yaml';
import { loadCategories, loadTools, slugify, validateTool } from './tools.mjs';

export function parseIssue(body) {
  const answers = {};
  for (const part of `\n${body.replaceAll('\r', '')}`.split('\n### ').slice(1)) {
    const [label, ...rest] = part.split('\n');
    const value = rest.join('\n').trim();
    // The first answer wins, so text inside a later answer cannot replace it.
    answers[label.trim()] ??= value === '_No response_' ? '' : value;
  }
  const extras = answers['Tick all that apply'] ?? '';
  const ticked = (text) => extras.split('\n').some((line) => /^- \[x\]/i.test(line) && line.includes(text));
  const name = answers['Tool name'] ?? '';
  const tool = {
    name,
    url: answers['Link'] ?? '',
    description: (answers['What does it do?'] ?? '').replace(/\s*\n\s*/g, ' '),
    category: answers['Category'] ?? '',
    pricing: { Free: 'free', 'Free tier': 'freemium', Paid: 'paid' }[answers['Cost']],
    open_source: ticked('open source'),
  };
  if (ticked('without signing up')) tool.no_signup = true;
  return { tool, slug: slugify(name), madeIt: ticked('I made this'), usedIt: ticked('I have used this') };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const { issue } = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));
  const { tool, slug, madeIt, usedIt } = parseIssue(issue.body ?? '');
  const file = `${slug}.yml`;
  const problems = validateTool({ slug, file, ...tool }, loadCategories(), loadTools());
  if (existsSync(`tools/${file}`)) problems.push(`A file named tools/${file} already exists.`);

  const output = (key, value) => appendFileSync(process.env.GITHUB_OUTPUT, `${key}=${value}\n`);
  if (problems.length) {
    writeFileSync(process.env.MESSAGE_FILE, [
      'Thanks for the suggestion! A few things need fixing first:', '',
      ...problems.map((problem) => `- ${problem}`), '',
      'Edit the issue above and I will check it again.', '',
    ].join('\n'));
    output('ok', 'false');
  } else {
    writeFileSync(`tools/${file}`, stringify(tool, { lineWidth: 0 }));
    writeFileSync(process.env.MESSAGE_FILE, [
      `Adds \`tools/${file}\` from #${issue.number}.`, '',
      madeIt ? '**The submitter made this tool or works on it.**' : 'The submitter did not say they are connected to this tool.', '',
      usedIt ? 'The submitter has used this tool.' : '**The submitter did not say they have used this tool.**', '',
      `Closes #${issue.number}`, '',
    ].join('\n'));
    output('ok', 'true');
    output('file', `tools/${file}`);
    output('title', `Add: ${tool.name}`);
  }
}
