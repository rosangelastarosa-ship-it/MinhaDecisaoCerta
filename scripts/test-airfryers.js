/**
 * Testes automatizados do Catálogo, Notas, Comparador, Fichas Técnicas e Duelos de Air Fryers.
 * Rode com: node scripts/test-airfryers.js
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const app = require(path.join(ROOT, 'app.js'));
const catalog = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'airfryers.json'), 'utf8'));
const { computeAirFryerScores } = require(path.join(ROOT, 'templates', 'ficha-airfryer.js'));

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log('✓ ' + name);
}

test('Catálogo possui 19 Air Fryers reais com IDs únicos, IDs originais preservados e imagens existentes', () => {
  const list = app.productsOf('airfryers');
  assert(list.length >= 19, `Esperado 19+ Air Fryers, encontrado ${list.length}`);
  const ids = new Set(list.map(af => af.id));
  assert.strictEqual(ids.size, list.length);

  ['britania-bfr21p', 'mondial-afon-12l', 'gaabor-duo'].forEach(orig => {
    assert(app.productById(orig), `ID original ausente no comparador: ${orig}`);
  });

  for (const af of list) {
    assert(af.img && fs.existsSync(path.join(ROOT, af.img.replace(/^\/+/, ''))), `Imagem ausente: ${af.id} -> ${af.img}`);
  }
});

test('Motor computeAirFryerScores gera notas coerentes entre Oven 12L, 5L 1900W e Mini 1,4L', () => {
  const oven12 = app.productById('mondial-afon-12l');
  const family5 = app.productById('mondial-afn-50-bi-5l');
  const mini14 = app.productById('gaabor-af20m-mini-1-4l');
  const scOven = computeAirFryerScores(oven12);
  const scFam = computeAirFryerScores(family5);
  const scMini = computeAirFryerScores(mini14);

  [scOven, scFam, scMini].forEach(sc => {
    ['geral', 'custoBeneficio', 'capacidade', 'potencia', 'recursos', 'praticidade'].forEach(k => {
      assert(sc[k] >= 4.5 && sc[k] <= 10, `Nota fora de faixa em ${k}: ${sc[k]}`);
    });
  });

  assert(scOven.geral > scMini.geral + 1.5, 'Oven 12L 2000W deve superar Mini 1,4L 900W na Nota Geral');
  assert(scOven.capacidade > scFam.capacidade && scFam.capacidade > scMini.capacidade, 'Hierarquia de capacidade coerente');
  assert(scFam.custoBeneficio >= 8.5, 'Mondial 5L 1900W por R$ 261 deve ter ótimo Custo-Benefício');
});

test('Comparador calcula veredito e vencedores de Air Fryers corretamente', () => {
  const v = app.computeVerdict('airfryers', ['mondial-afon-12l', 'gaabor-duo']);
  assert.strictEqual(v.winners.capacidade, 'mondial-afon-12l', 'Mondial 12L vence em capacidade');
  assert.strictEqual(v.winners.potencia, 'mondial-afon-12l', 'Mondial 2000W vence em potência');
  assert.strictEqual(v.winners.price, 'gaabor-duo', 'Gaabor Duo R$ 209 vence em menor preço');
});

test('Todas as 19 páginas /airfryer/<id>/index.html existem com SEO, Pinterest, calculadora e JSON-LD válidos', () => {
  for (const af of catalog.airfryers) {
    const file = path.join(ROOT, 'airfryer', af.id, 'index.html');
    assert(fs.existsSync(file), `Ficha ausente: ${file}`);
    const html = fs.readFileSync(file, 'utf8');
    assert(html.includes(`https://www.minhadecisaocerta.com.br/airfryer/${af.id}`));
    assert(html.includes('"@type": "Product"'));
    assert(html.includes('pinterest.com/pin/create/button/'));
    assert(html.includes('/calculadora-airfryer'));
    assert(!html.includes('undefined') && !html.includes('NaN'));
  }
});

test('Todas as 18 páginas /comparar-airfryer/<slug>/index.html e hub /fichas-airfryers existem e estão no sitemap', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'generated-routes.json'), 'utf8'));
  assert.strictEqual(manifest.airfryersCount, 19);
  assert.strictEqual(manifest.airfryerDuelsCount, 18);

  const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
  assert(sitemap.includes('<loc>https://www.minhadecisaocerta.com.br/fichas-airfryers</loc>'));
  assert(sitemap.includes('<loc>https://www.minhadecisaocerta.com.br/airfryer/mondial-afon-12l</loc>'));
  assert(sitemap.includes('<loc>https://www.minhadecisaocerta.com.br/comparar-airfryer/mondial-afon-12l-vs-britania-baf11a-oven-11l</loc>'));

  const hub = fs.readFileSync(path.join(ROOT, 'fichas-airfryers.html'), 'utf8');
  assert(hub.includes('Fichas Técnicas de Air Fryers'));
  assert(hub.includes('/airfryer/arno-afd2-dual-8-3l'));
});

console.log(`\n✅ Todos os ${passed} testes de Air Fryers passaram com sucesso!`);
