import { loadCategories, loadTools, validateTool } from './tools.mjs';

const categories = loadCategories();
const tools = loadTools();
let failed = 0;
for (const tool of tools) {
  const problems = validateTool(tool, categories, tools);
  if (!problems.length) continue;
  failed++;
  console.error(`\n✗ tools/${tool.file}`);
  for (const problem of problems) console.error(`  - ${problem}`);
}
if (failed) {
  console.error(`\n${failed} file(s) need fixing.`);
  process.exit(1);
}
console.log(`✓ All ${tools.length} tools look good.`);
