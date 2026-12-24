import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseIssue } from './submission.mjs';
import { inlineMarkdown, loadCategories, loadTools, validateTool } from './tools.mjs';

const categories = loadCategories();
const good = { slug: 'x-tool', file: 'x-tool.yml', name: 'X Tool', url: 'https://x.example', description: 'Does a thing.', category: categories[0], pricing: 'free', open_source: false };
const check = (change, others) => validateTool({ ...good, ...change }, categories, others);

test('accepts a good tool', () => assert.deepEqual(check({}), []));
test('rejects bad values', () => {
  for (const change of [
    { name: '' }, { name: 'a\nb' }, { url: 'javascript:alert(1)' }, { url: 'https://x.example/?ref=me' }, { url: undefined },
    { description: 'a <b>' }, { description: 'x'.repeat(401) }, { category: 'Nope' }, { pricing: 'cheap' }, { pricing: undefined },
    { open_source: 'yes' }, { extra: 1 }, { file: 'X Tool.yml' }, { no_signup: 'yes' },
  ]) assert.equal(check(change).length, 1, JSON.stringify(change));
});
test('finds duplicates by link or name', () => {
  assert.equal(check({}, [{ ...good, file: 'a.yml', name: 'Other', url: 'http://www.x.example/' }]).length, 1);
  assert.equal(check({}, [{ ...good, file: 'a.yml', name: 'x tool', url: 'https://other.example' }]).length, 1);
});
test('escapes HTML in descriptions', () => {
  assert.equal(inlineMarkdown('<img> [a](https://b.example) `c`'), '&lt;img&gt; <a href="https://b.example">a</a> <code>c</code>');
  assert.ok(!inlineMarkdown('[a](javascript:alert(1))').includes('<a'));
});
test('every listed tool is valid', () => {
  const tools = loadTools();
  for (const tool of tools) assert.deepEqual(validateTool(tool, categories, tools), [], tool.file);
});
test('reads a submitted form', () => {
  const body = `### Tool name\r\n\r\nX Tool\r\n\r\n### Link\r\n\r\nhttps://x.example\r\n\r\n### What does it do?\r\n\r\nDoes a thing.\r\n\r\n### Category\r\n\r\n${categories[0]}\r\n\r\n### Cost\r\n\r\nFree tier\r\n\r\n### Tick all that apply\r\n\r\n- [x] It is open source\r\n- [ ] You can use it without signing up\r\n- [x] I have used this tool\r\n- [X] I made this tool or work on it`;
  const { tool, slug, madeIt, usedIt } = parseIssue(body);
  assert.deepEqual(tool, { name: 'X Tool', url: 'https://x.example', description: 'Does a thing.', category: categories[0], pricing: 'freemium', open_source: true });
  assert.equal(slug, 'x-tool');
  assert.equal(madeIt, true);
  assert.equal(usedIt, true);
  assert.deepEqual(check({ ...tool }), []);
});
