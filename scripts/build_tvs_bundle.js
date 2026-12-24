/**
 * Empacota data/tvs.json em data/tvs.js (browser + Node) validando integridade.
 * Uso: node scripts/build_tvs_bundle.js
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'data', 'tvs.json');
const OUT = path.join(ROOT, 'data', 'tvs.js');

const raw = JSON.parse(fs.readFileSync(SRC, 'utf8'));
const tvs = raw.tvs || [];

if (tvs.length < 20) {
  throw new Error(`Esperado pelo menos 20 Smart TVs no catálogo; encontrado ${tvs.length}`);
}

const ids = new Set();
const missingImages = [];
for (const tv of tvs) {
  if (!tv.id || ids.has(tv.id)) throw new Error(`ID inválido ou duplicado em data/tvs.json: ${tv.id}`);
  ids.add(tv.id);
  if (!(tv.price > 0)) throw new Error(`Preço inválido em ${tv.id}`);
  if (tv.img) {
    const imgPath = path.join(ROOT, tv.img.replace(/^\/+/, ''));
    if (!fs.existsSync(imgPath)) missingImages.push(`${tv.id}: ${tv.img}`);
  }
}

if (missingImages.length) {
  throw new Error('Imagens ausentes em data/tvs.json:\n' + missingImages.join('\n'));
}

const duels = raw.popularDuels || [];
for (const pair of duels) {
  if (!Array.isArray(pair) || pair.length !== 2 || !ids.has(pair[0]) || !ids.has(pair[1])) {
    throw new Error(`Duelo de TV inválido em data/tvs.json: ${JSON.stringify(pair)}`);
  }
}

const js = [
  '/* AUTO-GERADO por scripts/build_tvs_bundle.js a partir de data/tvs.json. */',
  '(function (root) {',
  '  var DATA = ' + JSON.stringify(raw, null, 2) + ';',
  '  if (typeof module !== "undefined" && module.exports) {',
  '    module.exports = DATA;',
  '  }',
  '  if (root) {',
  '    root.MDC_TVS = DATA;',
  '  }',
  '})(typeof window !== "undefined" ? window : (typeof global !== "undefined" ? global : this));',
  ''
].join('\n');

fs.writeFileSync(OUT, js, 'utf8');
console.log(`OK: ${tvs.length} Smart TVs validadas e empacotadas em data/tvs.js`);
