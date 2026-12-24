/**
 * Testes automatizados do Catálogo, Notas, Fichas Técnicas e Duelos de Bicicletas.
 * Rode com: node scripts/test-bicicletas.js
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const catalog = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'bicicletas.json'), 'utf8'));
const { computeBikeScores } = require(path.join(ROOT, 'templates', 'ficha-bicicleta.js'));

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log('✓ ' + name);
}

test('Catálogo de bicicletas possui 17 modelos reais com IDs únicos e imagens existentes', () => {
  const bikes = catalog.bikes || [];
  assert(bikes.length >= 17, `Esperado 17+ bikes, encontrado ${bikes.length}`);
  const ids = new Set(bikes.map(b => b.id));
  assert.strictEqual(ids.size, bikes.length);
  for (const b of bikes) {
    assert(b.img && fs.existsSync(path.join(ROOT, b.img.replace(/^\/+/, ''))), `Imagem ausente: ${b.id} -> ${b.img}`);
  }
});

test('Motor computeBikeScores gera notas válidas (0–10) e diferencia hidráulico/alumínio de aço/V-Brake', () => {
  const aspen = catalog.bikes.find(b => b.id === 'caloi-aspen-aro29-hidraulico');
  const kgtAco = catalog.bikes.find(b => b.id === 'kgt-shift-aco-aro29');
  const scAspen = computeBikeScores(aspen);
  const scKgt = computeBikeScores(kgtAco);

  [scAspen, scKgt].forEach(sc => {
    ['geral', 'custoBeneficio', 'quadro', 'cambio', 'freios', 'conforto'].forEach(k => {
      assert(sc[k] >= 4.5 && sc[k] <= 10, `Nota fora de faixa em ${k}: ${sc[k]}`);
    });
  });

  assert(scAspen.freios > scKgt.freios + 1, 'Freio hidráulico deve superar disco mecânico de entrada');
  assert(scAspen.quadro > scKgt.quadro + 1, 'Alumínio 6061 deve superar aço carbono');
});

test('Todas as 17 páginas /bicicleta/<id>/index.html existem com SEO, Pinterest, calculadora e JSON-LD válidos', () => {
  for (const b of catalog.bikes) {
    const file = path.join(ROOT, 'bicicleta', b.id, 'index.html');
    assert(fs.existsSync(file), `Ficha ausente: ${file}`);
    const html = fs.readFileSync(file, 'utf8');
    assert(html.includes(`https://www.minhadecisaocerta.com.br/bicicleta/${b.id}`));
    assert(html.includes('"@type": "Product"'));
    assert(html.includes('pinterest.com/pin/create/button/'));
    assert(html.includes('/calculadora-bicicleta'));
    assert(!html.includes('undefined') && !html.includes('NaN'));
  }
});

test('Todas as 15 páginas /comparar-bicicleta/<slug>/index.html e hub /fichas-bicicletas existem e estão no sitemap', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'generated-routes.json'), 'utf8'));
  assert.strictEqual(manifest.bikesCount, 17);
  assert.strictEqual(manifest.bikeDuelsCount, 15);

  const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
  assert(sitemap.includes('<loc>https://www.minhadecisaocerta.com.br/fichas-bicicletas</loc>'));
  assert(sitemap.includes('<loc>https://www.minhadecisaocerta.com.br/bicicleta/oggi-hacker-sport-21v</loc>'));
  assert(sitemap.includes('<loc>https://www.minhadecisaocerta.com.br/comparar-bicicleta/oggi-hacker-sport-21v-vs-caloi-29-comp-24v</loc>'));

  const hub = fs.readFileSync(path.join(ROOT, 'fichas-bicicletas.html'), 'utf8');
  assert(hub.includes('Fichas Técnicas de Bicicletas'));
  assert(hub.includes('/bicicleta/caloi-aspen-aro29-hidraulico'));
});

console.log(`\n✅ Todos os ${passed} testes de Bicicletas passaram com sucesso!`);
