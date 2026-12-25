# meta-tag-checker

Checks title, meta description, canonical, robots tag and H1 count for a list of pages. Prints CSV.

Needs Node 18+. No packages to install.

```bash
node check.js https://example.com
node check.js --list urls.txt > report.csv
```

Titles outside 15-60 and descriptions outside 50-160 characters get flagged. These are my working limits, not Google rules. Change `LIMITS` in `check.js` if yours differ.

It reads the raw HTML, so tags added by JavaScript are missed. It also ignores the `X-Robots-Tag` header.

Tests: `node --test`
