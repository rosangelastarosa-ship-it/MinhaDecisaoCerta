/**
 * Empacota data/notebooks.json em data/notebooks.js (browser + Node) validando integridade.
 * Uso: node scripts/build_notebooks_bundle.js
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'data', 'notebooks.json');
const OUT = path.join(ROOT, 'data', 'notebooks.js');

const raw = JSON.parse(fs.readFileSync(SRC, 'utf8'));
const notebooks = raw.notebooks || [];

if (notebooks.length < 15) {
  throw new Error(`Esperado pelo menos 15 notebooks no catálogo; encontrado ${notebooks.length}`);
}

const ids = new Set();
const missingImages = [];
for (const nb of notebooks) {
  if (!nb.id || ids.has(nb.id)) throw new Error(`ID inválido ou duplicado em data/notebooks.json: ${nb.id}`);
  ids.add(nb.id);
  if (!(nb.price > 0)) throw new Error(`Preço inválido em ${nb.id}`);
  if (nb.img) {
    const imgPath = path.join(ROOT, nb.img.replace(/^\/+/, ''));
    if (!fs.existsSync(imgPath)) missingImages.push(`${nb.id}: ${nb.img}`);
  }
}

['acer-aspire-5', 'macbook-air-m1', 'asus-vivobook'].forEach(orig => {
  if (!ids.has(orig)) throw new Error(`ID original obrigatório ausente em data/notebooks.json: ${orig}`);
});

if (missingImages.length) {
  throw new Error('Imagens ausentes em data/notebooks.json:\n' + missingImages.join('\n'));
}

const duels = raw.popularDuels || [];
for (const pair of duels) {
  if (!Array.isArray(pair) || pair.length !== 2 || !ids.has(pair[0]) || !ids.has(pair[1])) {
    throw new Error(`Duelo de notebook inválido em data/notebooks.json: ${JSON.stringify(pair)}`);
  }
}

const js = [
  '/* AUTO-GERADO por scripts/build_notebooks_bundle.js a partir de data/notebooks.json. */',
  '(function (root) {',
  '  var DATA = ' + JSON.stringify(raw, null, 2) + ';',
  '  if (typeof module !== "undefined" && module.exports) {',
  '    module.exports = DATA;',
  '  }',
  '  if (root) {',
  '    root.MDC_NOTEBOOKS = DATA;',
  '  }',
  '})(typeof window !== "undefined" ? window : (typeof global !== "undefined" ? global : this));',
  ''
].join('\n');

fs.writeFileSync(OUT, js, 'utf8');
console.log(`OK: ${notebooks.length} notebooks validados e empacotados em data/notebooks.js`);
