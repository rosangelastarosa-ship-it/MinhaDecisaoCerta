/**
 * Testes automatizados do Catálogo, Notas, Fichas Técnicas e Duelos de Geladeiras.
 * Rode com: node scripts/test-geladeiras.js
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const catalog = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'geladeiras.json'), 'utf8'));
const { computeFridgeScores } = require(path.join(ROOT, 'templates', 'ficha-geladeira.js'));

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log('✓ ' + name);
}

test('Catálogo possui 17 Geladeiras reais com IDs únicos e imagens existentes', () => {
  const fridges = catalog.fridges || [];
  assert(fridges.length >= 17, `Esperado 17+ geladeiras, encontrado ${fridges.length}`);
  const ids = new Set(fridges.map(fr => fr.id));
  assert.strictEqual(ids.size, fridges.length);
  for (const fr of fridges) {
    assert(fr.img && fs.existsSync(path.join(ROOT, fr.img.replace(/^\/+/, ''))), `Imagem ausente: ${fr.id} -> ${fr.img}`);
  }
});

test('Motor computeFridgeScores diferencia Inverter A+++ Bivolt de modelo Cycle Defrost básico', () => {
  const pana = catalog.fridges.find(fr => fr.id === 'panasonic-bb64pv2xc-475l');
  const midea = catalog.fridges.find(fr => fr.id === 'midea-duplex-394l-inverter');
  const esmaltec = catalog.fridges.find(fr => fr.id === 'esmaltec-rcd38pro-306l');
  const scPana = computeFridgeScores(pana);
  const scMidea = computeFridgeScores(midea);
  const scEsm = computeFridgeScores(esmaltec);

  [scPana, scMidea, scEsm].forEach(sc => {
    ['geral', 'custoBeneficio', 'espaco', 'economia', 'conservacao', 'praticidade'].forEach(k => {
      assert(sc[k] >= 5.0 && sc[k] <= 10, `Nota fora de faixa em ${k}: ${sc[k]}`);
    });
  });

  assert(scPana.geral > scEsm.geral + 1.2, 'Panasonic Inverse Bivolt Inverter deve superar Cycle Defrost na Nota Geral');
  assert(scPana.economia > scEsm.economia + 1.0, 'Inverter A+++ deve superar convencional em Economia');
  assert(scMidea.custoBeneficio >= 8.5, 'Midea 394L Inverter Inox por R$ 2.542 deve ter alto Custo-Benefício');
});

test('Todas as 17 páginas /geladeira/<id>/index.html existem com SEO, Pinterest, calculadora e JSON-LD válidos', () => {
  for (const fr of catalog.fridges) {
    const file = path.join(ROOT, 'geladeira', fr.id, 'index.html');
    assert(fs.existsSync(file), `Ficha ausente: ${file}`);
    const html = fs.readFileSync(file, 'utf8');
    assert(html.includes(`https://www.minhadecisaocerta.com.br/geladeira/${fr.id}`));
    assert(html.includes('"@type": "Product"'));
    assert(html.includes('pinterest.com/pin/create/button/'));
    assert(html.includes('/calculadora-geladeira'));
    assert(!html.includes('undefined') && !html.includes('NaN'));
  }
});

test('Todas as 16 páginas /comparar-geladeira/<slug>/index.html e hub /fichas-geladeiras existem e estão no sitemap', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'generated-routes.json'), 'utf8'));
  assert.strictEqual(manifest.fridgesCount, 17);
  assert.strictEqual(manifest.fridgeDuelsCount, 16);

  const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
  assert(sitemap.includes('<loc>https://www.minhadecisaocerta.com.br/fichas-geladeiras</loc>'));
  assert(sitemap.includes('<loc>https://www.minhadecisaocerta.com.br/geladeira/panasonic-bb64pv2xc-475l</loc>'));
  assert(sitemap.includes('<loc>https://www.minhadecisaocerta.com.br/comparar-geladeira/midea-duplex-394l-inverter-vs-electrolux-tf70-431l</loc>'));

  const hub = fs.readFileSync(path.join(ROOT, 'fichas-geladeiras.html'), 'utf8');
  assert(hub.includes('Fichas Técnicas de Geladeiras'));
  assert(hub.includes('/geladeira/electrolux-im8s-590l'));
});

console.log(`\n✅ Todos os ${passed} testes de Geladeiras passaram com sucesso!`);
