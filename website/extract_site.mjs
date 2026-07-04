import { readFileSync, writeFileSync } from 'fs';

const html = readFileSync('/Users/AMATZPO/GitHub/arno-website/website/website.html', 'utf8');

const templateMatch = html.match(/<script type="__bundler\/template">([\s\S]*?)<\/script>/);
if (!templateMatch) { console.error('No template found'); process.exit(1); }

let content = templateMatch[1].trim();

// If it's JSON-encoded, decode it
try {
  const parsed = JSON.parse(content);
  if (typeof parsed === 'string') content = parsed;
} catch (e) {
  // not JSON, use as-is
}

writeFileSync('/Users/AMATZPO/GitHub/arno-website/website/index.html', content, 'utf8');
console.log(`Extracted index.html (${content.length} chars)`);
