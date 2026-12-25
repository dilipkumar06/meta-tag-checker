# meta-tag-checker

Checks title, meta description, canonical, robots tag and H1 count for a list of pages. Prints CSV.

Need this done for you? [Message me on LinkedIn](https://www.linkedin.com/in/dilipkumar06/).

Needs Node 18+. No packages to install.

```bash
node check.js https://example.com
node check.js --list urls.txt > report.csv
```

Titles outside 15-60 and descriptions outside 50-160 characters get flagged. These are my working limits, not Google rules. Change `LIMITS` in `check.js` if yours differ.

It reads the raw HTML, so tags added by JavaScript are missed. It also ignores the `X-Robots-Tag` header.

Tests: `node --test`

## Need help?

**Free:** stuck using this tool? [Open an issue](https://github.com/dilipkumar06/meta-tag-checker/issues) and describe what happened. I'll help you there.

**Done for you:** Weak or duplicate titles and descriptions? I can handle your on-page SEO. I've worked in SEO since 2020. [Message me on LinkedIn](https://www.linkedin.com/in/dilipkumar06/) with your website address, and I'll suggest a package and quote.
