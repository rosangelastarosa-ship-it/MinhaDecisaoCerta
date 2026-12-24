/**
 * Empacota data/bicicletas.json em data/bicicletas.js (browser + Node) validando integridade.
 * Uso: node scripts/build_bicicletas_bundle.js
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'data', 'bicicletas.json');
const OUT = path.join(ROOT, 'data', 'bicicletas.js');

const raw = JSON.parse(fs.readFileSync(SRC, 'utf8'));
const bikes = raw.bikes || [];

if (bikes.length < 15) {
  throw new Error(`Esperado pelo menos 15 bicicletas no catálogo; encontrado ${bikes.length}`);
}

const ids = new Set();
const missingImages = [];
for (const bike of bikes) {
  if (!bike.id || ids.has(bike.id)) throw new Error(`ID inválido ou duplicado em data/bicicletas.json: ${bike.id}`);
  ids.add(bike.id);
  if (!(bike.price > 0)) throw new Error(`Preço inválido em ${bike.id}`);
  if (bike.img) {
    const imgPath = path.join(ROOT, bike.img.replace(/^\/+/, ''));
    if (!fs.existsSync(imgPath)) missingImages.push(`${bike.id}: ${bike.img}`);
  }
}

if (missingImages.length) {
  throw new Error('Imagens ausentes em data/bicicletas.json:\n' + missingImages.join('\n'));
}

const duels = raw.popularDuels || [];
for (const pair of duels) {
  if (!Array.isArray(pair) || pair.length !== 2 || !ids.has(pair[0]) || !ids.has(pair[1])) {
    throw new Error(`Duelo de bicicleta inválido em data/bicicletas.json: ${JSON.stringify(pair)}`);
  }
}

const js = [
  '/* AUTO-GERADO por scripts/build_bicicletas_bundle.js a partir de data/bicicletas.json. */',
  '(function (root) {',
  '  var DATA = ' + JSON.stringify(raw, null, 2) + ';',
  '  if (typeof module !== "undefined" && module.exports) {',
  '    module.exports = DATA;',
  '  }',
  '  if (root) {',
  '    root.MDC_BIKES = DATA;',
  '  }',
  '})(typeof window !== "undefined" ? window : (typeof global !== "undefined" ? global : this));',
  ''
].join('\n');

fs.writeFileSync(OUT, js, 'utf8');
console.log(`OK: ${bikes.length} bicicletas validadas e empacotadas em data/bicicletas.js`);
