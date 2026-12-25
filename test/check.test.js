const test = require('node:test');
const assert = require('node:assert');
const { analyze, cell } = require('../check.js');

test('reads tags in any attribute order', () => {
  const r = analyze(`<head><title>Technical SEO Services &amp; Audits</title>
    <meta content="We check crawling, indexing and speed, then list what to fix first." name="description">
    <link href="https://example.com/" rel="canonical"></head><body><h1>SEO</h1></body>`);
  assert.equal(r.title, 'Technical SEO Services & Audits');
  assert.equal(r.canonical, 'https://example.com/');
  assert.deepEqual(r.issues, []);
});

test('reports missing tags and noindex', () => {
  const r = analyze('<meta name="robots" content="noindex, follow"><h1>A</h1><h1>B</h1>');
  assert.deepEqual(r.issues,
    ['missing title', 'missing description', 'missing canonical', 'noindex', 'multiple h1']);
});

test('ignores tags inside comments and scripts', () => {
  const r = analyze('<!-- <h1>old</h1> --><script>"<h1>x</h1>"</script><h1>Real</h1>');
  assert.equal(r.h1Count, 1);
});

test('keeps CSV cells safe', () => {
  assert.equal(cell('=1+1 "x"'), '"\'=1+1 ""x"""');
});

test('explains a missing list file instead of crashing', () => {
  const { spawnSync } = require('node:child_process');
  const script = require('node:path').join(__dirname, '../check.js');
  const run = spawnSync(process.execPath, [script, '--list'], { encoding: 'utf8' });
  assert.equal(run.status, 1);
  assert.match(run.stderr, /Give a file/);
});
