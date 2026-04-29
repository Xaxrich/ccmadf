// build-deck.pseudo.js
// 伪代码：把 pages/pageNN.html 合并到 output/dist/index.html

const fs = require('fs');
const path = require('path');

const template = fs.readFileSync('output/index.html', 'utf8');
const pages = fs.readdirSync('pages')
  .filter(name => /^page\d+\.html$/.test(name))
  .sort()
  .map(name => fs.readFileSync(path.join('pages', name), 'utf8'))
  .join('\n\n');

const result = template.replace('<!-- PAGES_START -->\n<!-- PAGES_END -->', `<!-- PAGES_START -->\n${pages}\n<!-- PAGES_END -->`);

fs.mkdirSync('output/dist', { recursive: true });
fs.writeFileSync('output/dist/index.html', result);
console.log('Deck built: output/dist/index.html');
