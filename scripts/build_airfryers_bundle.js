/**
 * Empacota data/airfryers.json em data/airfryers.js (browser + Node) validando integridade.
 * Uso: node scripts/build_airfryers_bundle.js
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'data', 'airfryers.json');
const OUT = path.join(ROOT, 'data', 'airfryers.js');

const raw = JSON.parse(fs.readFileSync(SRC, 'utf8'));
const airfryers = raw.airfryers || [];

if (airfryers.length < 15) {
  throw new Error(`Esperado pelo menos 15 Air Fryers no catálogo; encontrado ${airfryers.length}`);
}

const ids = new Set();
const missingImages = [];
for (const af of airfryers) {
  if (!af.id || ids.has(af.id)) throw new Error(`ID inválido ou duplicado em data/airfryers.json: ${af.id}`);
  ids.add(af.id);
  if (!(af.price > 0)) throw new Error(`Preço inválido em ${af.id}`);
  if (af.img) {
    const imgPath = path.join(ROOT, af.img.replace(/^\/+/, ''));
    if (!fs.existsSync(imgPath)) missingImages.push(`${af.id}: ${af.img}`);
  }
}

['britania-bfr21p', 'mondial-afon-12l', 'gaabor-duo'].forEach(orig => {
  if (!ids.has(orig)) throw new Error(`ID original obrigatório ausente em data/airfryers.json: ${orig}`);
});

if (missingImages.length) {
  throw new Error('Imagens ausentes em data/airfryers.json:\n' + missingImages.join('\n'));
}

const duels = raw.popularDuels || [];
for (const pair of duels) {
  if (!Array.isArray(pair) || pair.length !== 2 || !ids.has(pair[0]) || !ids.has(pair[1])) {
    throw new Error(`Duelo de Air Fryer inválido em data/airfryers.json: ${JSON.stringify(pair)}`);
  }
}

const js = [
  '/* AUTO-GERADO por scripts/build_airfryers_bundle.js a partir de data/airfryers.json. */',
  '(function (root) {',
  '  var DATA = ' + JSON.stringify(raw, null, 2) + ';',
  '  if (typeof module !== "undefined" && module.exports) {',
  '    module.exports = DATA;',
  '  }',
  '  if (root) {',
  '    root.MDC_AIRFRYERS = DATA;',
  '  }',
  '})(typeof window !== "undefined" ? window : (typeof global !== "undefined" ? global : this));',
  ''
].join('\n');

fs.writeFileSync(OUT, js, 'utf8');
console.log(`OK: ${airfryers.length} Air Fryers validadas e empacotadas em data/airfryers.js`);
