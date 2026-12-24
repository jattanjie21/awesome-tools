// Shared by the website, the README generator and the checks.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';

export const REPO = 'jattanjie21/awesome-tools';
export const PRICING = { free: 'Free', freemium: 'Free tier', paid: 'Paid' };

const root = process.cwd();
const FIELDS = ['name', 'url', 'description', 'category', 'pricing', 'open_source', 'no_signup'];
const TRACKING = /^(utm_.*|ref|referrer|source|aff|affiliate|via|fbclid|gclid)$/i;

export const loadCategories = () => parse(readFileSync(join(root, 'categories.yml'), 'utf8'));

export function loadTools() {
  return readdirSync(join(root, 'tools'))
    .filter((file) => !file.startsWith('.'))
    .sort()
    .map((file) => {
      try {
        return { slug: file.replace(/\.yml$/, ''), file, ...parse(readFileSync(join(root, 'tools', file), 'utf8')) };
      } catch (error) {
        return { slug: file, file, parseError: error.message.split('\n')[0] };
      }
    });
}

/** Categories in their set order, each with its tools from A to Z. */
export function groupTools(tools = loadTools(), categories = loadCategories()) {
  return categories
    .map((name) => ({
      name,
      id: slugify(name),
      tools: tools
        .filter((tool) => tool.category === name)
        .sort((a, b) => a.name.localeCompare(b.name)),
    }))
    .filter((group) => group.tools.length);
}

export const slugify = (text) =>
  text.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);

export function urlKey(url) {
  const { hostname, pathname } = new URL(url);
  return (hostname.replace(/^www\./, '') + pathname.replace(/\/+$/, '')).toLowerCase();
}

/** Returns a list of plain-English problems. An empty list means the tool is good. */
export function validateTool(tool, categories, others = []) {
  if (tool.parseError) return [`This is not valid YAML: ${tool.parseError}`];
  const problems = [];
  const { slug, file, ...data } = tool;

  if (!/^[a-z0-9]+(-[a-z0-9]+)*\.yml$/.test(file)) {
    problems.push('The file name must be lowercase words joined by dashes and end in .yml, like my-tool.yml.');
  }
  for (const key of Object.keys(data)) {
    if (!FIELDS.includes(key)) problems.push(`"${key}" is not a known field. Use: ${FIELDS.join(', ')}.`);
  }

  if (typeof data.name !== 'string' || !data.name.trim()) problems.push('Add a name.');
  else if (data.name.length > 60 || /[\n<>|`[\]]/.test(data.name)) {
    problems.push('Keep the name to 60 characters on one line, without < > | ` [ or ].');
  }

  let key;
  try {
    const url = new URL(data.url);
    if (!['https:', 'http:'].includes(url.protocol) || url.username || /[\s<>()|]/.test(data.url)) throw new Error();
    key = urlKey(data.url);
    if ([...url.searchParams.keys()].some((param) => TRACKING.test(param))) {
      problems.push('Remove the tracking or affiliate part of the link (everything from the "?").');
    }
  } catch {
    problems.push('Add a full link that starts with https://.');
  }

  const text = data.description;
  if (typeof text !== 'string' || !text.trim()) problems.push('Add a description.');
  else if (text.length > 400) problems.push(`The description is ${text.length} characters. Keep it under 400, ideally under 160.`);
  else if (/[\n<>]|!\[/.test(text)) problems.push('Keep the description to one line, without HTML or images.');

  if (!categories.includes(data.category)) problems.push(`Pick a category from this list: ${categories.join(', ')}.`);
  if (!Object.hasOwn(PRICING, data.pricing ?? '')) problems.push('Set pricing to free, freemium or paid.');
  if (typeof data.open_source !== 'boolean') problems.push('Set open_source to true or false.');
  if ('no_signup' in data && typeof data.no_signup !== 'boolean') problems.push('Set no_signup to true or false, or leave it out.');

  for (const other of others) {
    if (other.file === file || other.parseError) continue;
    const sameName = String(other.name).toLowerCase() === String(data.name).toLowerCase();
    let sameUrl = false;
    try { sameUrl = key !== undefined && urlKey(other.url) === key; } catch { /* reported on the other file */ }
    if (sameName || sameUrl) problems.push(`This tool is already listed in tools/${other.file}.`);
  }
  return problems;
}

const escapeHtml = (text) =>
  text.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** Descriptions support links and `code` only. Everything else is escaped. */
export const inlineMarkdown = (text) =>
  escapeHtml(text)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2">$1</a>');
