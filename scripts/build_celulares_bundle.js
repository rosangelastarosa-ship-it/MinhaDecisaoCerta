/**
 * Gera data/celulares.js a partir da fonte única de verdade data/celulares.json.
 * Permite carregar o catálogo instantaneamente sem fetch assíncrono (funciona em
 * produção, offline/file:// e testes Node) mantendo data/celulares.json limpo
 * para futuras integrações (Astro/Next.js, monitor de preços, sitemap).
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const JSON_PATH = path.join(ROOT, 'data', 'celulares.json');
const OUT_PATH = path.join(ROOT, 'data', 'celulares.js');

const catalog = JSON.parse(fs.readFileSync(JSON_PATH, 'utf8'));

if (!Array.isArray(catalog.phones) || catalog.phones.length === 0) {
  throw new Error('data/celulares.json deve conter uma lista não vazia em "phones".');
}

const seen = new Set();
for (const phone of catalog.phones) {
  if (!phone.id || !phone.name || !phone.brand || !(phone.price > 0)) {
    throw new Error(`Ficha inválida: ${JSON.stringify(phone && phone.id)}`);
  }
  if (seen.has(phone.id)) {
    throw new Error(`ID duplicado em data/celulares.json: ${phone.id}`);
  }
  seen.add(phone.id);
}

const banner = [
  '/* AUTO-GERADO a partir de data/celulares.json via scripts/build_celulares_bundle.js.',
  ' * Edite data/celulares.json e rode `node scripts/build_celulares_bundle.js` para atualizar.',
  ' */',
  '(function (root) {',
  '  var DATA = ' + JSON.stringify(catalog, null, 2) + ';',
  '  if (typeof module !== "undefined" && module.exports) {',
  '    module.exports = DATA;',
  '  }',
  '  if (root) {',
  '    root.MDC_CELULARES_CATALOG = DATA;',
  '  }',
  '})(typeof window !== "undefined" ? window : (typeof global !== "undefined" ? global : this));',
  ''
].join('\n');

fs.writeFileSync(OUT_PATH, banner, 'utf8');
console.log(`OK: ${catalog.phones.length} celulares validados e empacotados em data/celulares.js`);
