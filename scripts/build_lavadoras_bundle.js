/**
 * Empacota data/lavadoras.json em data/lavadoras.js (browser + Node) validando integridade.
 * Uso: node scripts/build_lavadoras_bundle.js
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'data', 'lavadoras.json');
const OUT = path.join(ROOT, 'data', 'lavadoras.js');

const raw = JSON.parse(fs.readFileSync(SRC, 'utf8'));
const washers = raw.washers || [];

if (washers.length < 12) {
  throw new Error(`Esperado pelo menos 12 lavadoras/lava e seca no catálogo; encontrado ${washers.length}`);
}

const ids = new Set();
const missingImages = [];
for (const w of washers) {
  if (!w.id || ids.has(w.id)) throw new Error(`ID inválido ou duplicado em data/lavadoras.json: ${w.id}`);
  ids.add(w.id);
  if (!(w.price > 0)) throw new Error(`Preço inválido em ${w.id}`);
  if (w.img) {
    const imgPath = path.join(ROOT, w.img.replace(/^\/+/, ''));
    if (!fs.existsSync(imgPath)) missingImages.push(`${w.id}: ${w.img}`);
  }
}

if (missingImages.length) {
  throw new Error('Imagens ausentes em data/lavadoras.json:\n' + missingImages.join('\n'));
}

const duels = raw.popularDuels || [];
for (const pair of duels) {
  if (!Array.isArray(pair) || pair.length !== 2 || !ids.has(pair[0]) || !ids.has(pair[1])) {
    throw new Error(`Duelo de lavadora inválido em data/lavadoras.json: ${JSON.stringify(pair)}`);
  }
}

const js = [
  '/* AUTO-GERADO por scripts/build_lavadoras_bundle.js a partir de data/lavadoras.json. */',
  '(function (root) {',
  '  var DATA = ' + JSON.stringify(raw, null, 2) + ';',
  '  if (typeof module !== "undefined" && module.exports) {',
  '    module.exports = DATA;',
  '  }',
  '  if (root) {',
  '    root.MDC_WASHERS = DATA;',
  '  }',
  '})(typeof window !== "undefined" ? window : (typeof global !== "undefined" ? global : this));',
  ''
].join('\n');

fs.writeFileSync(OUT, js, 'utf8');
console.log(`OK: ${washers.length} Lava e Seca / Lavadoras validadas e empacotadas em data/lavadoras.js`);
