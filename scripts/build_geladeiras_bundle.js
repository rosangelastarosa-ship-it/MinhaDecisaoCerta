/**
 * Empacota data/geladeiras.json em data/geladeiras.js (browser + Node) validando integridade.
 * Uso: node scripts/build_geladeiras_bundle.js
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'data', 'geladeiras.json');
const OUT = path.join(ROOT, 'data', 'geladeiras.js');

const raw = JSON.parse(fs.readFileSync(SRC, 'utf8'));
const fridges = raw.fridges || [];

if (fridges.length < 15) {
  throw new Error(`Esperado pelo menos 15 geladeiras no catálogo; encontrado ${fridges.length}`);
}

const ids = new Set();
const missingImages = [];
for (const fr of fridges) {
  if (!fr.id || ids.has(fr.id)) throw new Error(`ID inválido ou duplicado em data/geladeiras.json: ${fr.id}`);
  ids.add(fr.id);
  if (!(fr.price > 0)) throw new Error(`Preço inválido em ${fr.id}`);
  if (fr.img) {
    const imgPath = path.join(ROOT, fr.img.replace(/^\/+/, ''));
    if (!fs.existsSync(imgPath)) missingImages.push(`${fr.id}: ${fr.img}`);
  }
}

if (missingImages.length) {
  throw new Error('Imagens ausentes em data/geladeiras.json:\n' + missingImages.join('\n'));
}

const duels = raw.popularDuels || [];
for (const pair of duels) {
  if (!Array.isArray(pair) || pair.length !== 2 || !ids.has(pair[0]) || !ids.has(pair[1])) {
    throw new Error(`Duelo de geladeira inválido em data/geladeiras.json: ${JSON.stringify(pair)}`);
  }
}

const js = [
  '/* AUTO-GERADO por scripts/build_geladeiras_bundle.js a partir de data/geladeiras.json. */',
  '(function (root) {',
  '  var DATA = ' + JSON.stringify(raw, null, 2) + ';',
  '  if (typeof module !== "undefined" && module.exports) {',
  '    module.exports = DATA;',
  '  }',
  '  if (root) {',
  '    root.MDC_FRIDGES = DATA;',
  '  }',
  '})(typeof window !== "undefined" ? window : (typeof global !== "undefined" ? global : this));',
  ''
].join('\n');

fs.writeFileSync(OUT, js, 'utf8');
console.log(`OK: ${fridges.length} geladeiras validadas e empacotadas em data/geladeiras.js`);
