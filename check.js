#!/usr/bin/env node
'use strict';
const fs = require('node:fs');

const LIMITS = { titleMin: 15, titleMax: 60, descMin: 50, descMax: 160 };

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const decode = (s) => s.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e) => {
  if (e[0] !== '#') return ENTITIES[e.toLowerCase()] ?? m;
  const n = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : Number(e.slice(1));
  return n <= 0x10ffff ? String.fromCodePoint(n) : m;
});
const clean = (s) => decode(s.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();

function attributes(tag) {
  const out = {};
  const re = /([^\s"'<>\/=]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g;
  for (const m of tag.matchAll(re)) out[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4];
  return out;
}

function analyze(html) {
  const body = html.replace(/<!--[\s\S]*?-->|<(script|style|svg|template)\b[\s\S]*?<\/\1\s*>/gi, '');
  const tags = (name) => [...body.matchAll(new RegExp(`<${name}\\b(?:"[^"]*"|'[^']*'|[^'">])*>`, 'gi'))]
    .map((m) => attributes(m[0]));
  const title = clean(body.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? '');
  const metas = tags('meta');
  const meta = (n) => clean(metas.find((a) => a.name?.toLowerCase() === n)?.content ?? '');
  const description = meta('description');
  const robots = meta('robots');
  const canonical = tags('link').find((a) => a.rel?.toLowerCase() === 'canonical')?.href ?? '';
  const h1Count = [...body.matchAll(/<h1\b/gi)].length;

  const issues = [];
  if (!title) issues.push('missing title');
  else if (title.length < LIMITS.titleMin) issues.push('title short');
  else if (title.length > LIMITS.titleMax) issues.push('title long');
  if (!description) issues.push('missing description');
  else if (description.length < LIMITS.descMin) issues.push('description short');
  else if (description.length > LIMITS.descMax) issues.push('description long');
  if (!canonical) issues.push('missing canonical');
  if (/\b(noindex|none)\b/i.test(robots)) issues.push('noindex');
  if (h1Count === 0) issues.push('no h1');
  if (h1Count > 1) issues.push('multiple h1');

  return { title, description, canonical, robots, h1Count, issues };
}

const cell = (v) => {
  let s = String(v);
  if (/^[=+\-@]/.test(s)) s = `'${s}`; // stop spreadsheets reading page text as a formula
  return `"${s.replace(/"/g, '""')}"`;
};

const readList = (file) => fs.readFileSync(file, 'utf8')
  .split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

async function load(target) {
  if (!/^https?:\/\//i.test(target)) return fs.readFileSync(target, 'utf8');
  const res = await fetch(target, { signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

async function main(args) {
  if (args[0] === '--list') {
    try {
      args = readList(args[1]);
    } catch {
      console.error(args[1] ? `Cannot read list file: ${args[1]}` : 'Give a file after --list');
      process.exitCode = 1;
      return;
    }
  }
  if (!args.length) {
    console.error('Usage: node check.js <url-or-file> [...]  |  node check.js --list urls.txt');
    process.exitCode = 1;
    return;
  }
  console.log('page,title,title_length,description,description_length,canonical,h1_count,issues');
  for (const target of args) {
    try {
      const r = analyze(await load(target));
      console.log([target, r.title, r.title.length, r.description, r.description.length,
        r.canonical, r.h1Count, r.issues.join('; ') || 'ok'].map(cell).join(','));
    } catch (err) {
      console.log([target, '', 0, '', 0, '', 0, `error: ${err.message}`].map(cell).join(','));
      process.exitCode = 1;
    }
  }
}

module.exports = { analyze, cell };
if (require.main === module) main(process.argv.slice(2));
