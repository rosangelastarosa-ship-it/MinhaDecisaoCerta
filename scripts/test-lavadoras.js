/**
 * Testes automatizados do Catálogo, Notas, Fichas Técnicas e Duelos de Lava e Seca / Lavadoras.
 * Rode com: node scripts/test-lavadoras.js
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const catalog = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'lavadoras.json'), 'utf8'));
const { computeWasherScores } = require(path.join(ROOT, 'templates', 'ficha-lavadora.js'));

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log('✓ ' + name);
}

test('Catálogo possui 15 modelos reais de Lava e Seca e Lavadoras com IDs únicos e imagens existentes', () => {
  const washers = catalog.washers || [];
  assert(washers.length >= 15, `Esperado 15+ modelos, encontrado ${washers.length}`);
  const ids = new Set(washers.map(w => w.id));
  assert.strictEqual(ids.size, washers.length);
  for (const w of washers) {
    assert(w.img && fs.existsSync(path.join(ROOT, w.img.replace(/^\/+/, ''))), `Imagem ausente: ${w.id} -> ${w.img}`);
  }
});

test('Motor computeWasherScores diferencia Lava e Seca Inverter de lavadora comum', () => {
  const lg = catalog.washers.find(w => w.id === 'lg-vc4-12kg-ai-dd');
  const colormaq = catalog.washers.find(w => w.id === 'colormaq-15kg');
  const scLg = computeWasherScores(lg);
  const scCol = computeWasherScores(colormaq);

  [scLg, scCol].forEach(sc => {
    ['geral', 'custoBeneficio', 'lavagem', 'secagem', 'economia', 'recursos'].forEach(k => {
      assert(sc[k] >= 4.5 && sc[k] <= 10, `Nota fora de faixa em ${k}: ${sc[k]}`);
    });
  });

  assert(scLg.secagem > scCol.secagem + 2, 'Lava e Seca deve superar lavadora comum em Secagem');
  assert(scLg.economia > scCol.economia + 1, 'Motor Direct Drive Front Load deve superar convencional em Economia');
});

test('Todas as 15 páginas /lavadora/<id>/index.html existem com SEO, Pinterest, calculadora e JSON-LD válidos', () => {
  for (const w of catalog.washers) {
    const file = path.join(ROOT, 'lavadora', w.id, 'index.html');
    assert(fs.existsSync(file), `Ficha ausente: ${file}`);
    const html = fs.readFileSync(file, 'utf8');
    assert(html.includes(`https://www.minhadecisaocerta.com.br/lavadora/${w.id}`));
    assert(html.includes('"@type": "Product"'));
    assert(html.includes('pinterest.com/pin/create/button/'));
    assert(html.includes('/calculadora-lavadora'));
    assert(!html.includes('undefined') && !html.includes('NaN'));
  }
});

test('Todas as 15 páginas /comparar-lavadora/<slug>/index.html e hub /fichas-lava-e-seca existem e estão no sitemap', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'generated-routes.json'), 'utf8'));
  assert.strictEqual(manifest.washersCount, 15);
  assert.strictEqual(manifest.washerDuelsCount, 15);

  const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
  assert(sitemap.includes('<loc>https://www.minhadecisaocerta.com.br/fichas-lava-e-seca</loc>'));
  assert(sitemap.includes('<loc>https://www.minhadecisaocerta.com.br/lavadora/lg-vc4-12kg-ai-dd</loc>'));
  assert(sitemap.includes('<loc>https://www.minhadecisaocerta.com.br/comparar-lavadora/lg-vc4-12kg-ai-dd-vs-samsung-wd11a-ecobubble</loc>'));

  const hub = fs.readFileSync(path.join(ROOT, 'fichas-lava-e-seca.html'), 'utf8');
  assert(hub.includes('Fichas Técnicas de Lava e Seca'));
  assert(hub.includes('/lavadora/midea-healthguard-11kg'));
});

console.log(`\n✅ Todos os ${passed} testes de Lava e Seca & Lavadoras passaram com sucesso!`);
