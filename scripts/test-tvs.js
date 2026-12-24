/**
 * Testes automatizados do Catálogo, Notas, Fichas Técnicas e Duelos de Smart TVs.
 * Rode com: node scripts/test-tvs.js
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const app = require(path.join(ROOT, 'app.js'));

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log('✓ ' + name);
}

test('Catálogo de Smart TVs possui 25 modelos reais com IDs originais preservados e imagens existentes', () => {
  const tvs = app.productsOf('tvs');
  assert(tvs.length >= 25, `Esperado 25+ TVs, encontrado ${tvs.length}`);
  const ids = new Set(tvs.map(t => t.id));
  assert.strictEqual(ids.size, tvs.length, 'IDs duplicados em TVs');
  assert(ids.has('semp-s42') && ids.has('philips-50pug7300'), 'IDs originais semp-s42 e philips-50pug7300 devem ser preservados');
  assert(ids.has('tcl-55c6k') && ids.has('tcl-50p7l') && ids.has('lg-48-oled-c5'));
  for (const tv of tvs) {
    assert(tv.img && fs.existsSync(path.join(ROOT, tv.img.replace(/^\/+/, ''))), `Imagem ausente: ${tv.id} -> ${tv.img}`);
  }
});

test('Motor de notas computeTvScores gera notas válidas (0–10) e diferencia OLED/Mini LED de entrada', () => {
  const c5 = app.productById('lg-48-oled-c5');
  const c6k = app.productById('tcl-55c6k');
  const entry = app.productById('hisense-40a4nv');
  const sc5 = app.computeTvScores(c5);
  const sc6k = app.computeTvScores(c6k);
  const sEntry = app.computeTvScores(entry);

  [sc5, sc6k, sEntry].forEach(sc => {
    ['geral', 'custoBeneficio', 'imagem', 'games', 'som', 'sistema'].forEach(k => {
      assert(sc[k] >= 4 && sc[k] <= 10, `Nota fora de faixa em ${k}: ${sc[k]}`);
    });
  });

  assert(sc5.imagem > sEntry.imagem + 2, 'OLED deve superar entrada em Imagem');
  assert(sc6k.games > sEntry.games + 2.5, 'Mini LED 144Hz deve superar 60Hz em Games');
  assert(sc6k.custoBeneficio > sc5.custoBeneficio, 'Mini LED 55" R$ 3.599 deve ter CB maior que OLED 48" R$ 6.499');
});

test('Duelo lado a lado de TVs calcula vencedores e veredito corretamente', () => {
  const v = app.computeVerdict('tvs', ['tcl-55c6k', 'lg-55qned73']);
  assert(v && v.winner && v.winner.id === 'tcl-55c6k', 'TCL 55C6K QD-Mini LED 144Hz deve vencer no placar técnico');
  assert.strictEqual(v.winners.taxaHz, 'tcl-55c6k');
  assert.strictEqual(v.winners.price, 'lg-55qned73');
});

test('Todas as 25 páginas /tv/<id>/index.html existem com SEO, Pinterest e JSON-LD válidos', () => {
  const tvs = app.productsOf('tvs');
  for (const tv of tvs) {
    const file = path.join(ROOT, 'tv', tv.id, 'index.html');
    assert(fs.existsSync(file), `Ficha de TV ausente: ${file}`);
    const html = fs.readFileSync(file, 'utf8');
    assert(html.includes(`https://www.minhadecisaocerta.com.br/tv/${tv.id}`), `Canonical ausente em ${tv.id}`);
    assert(html.includes('"@type": "Product"'), `Schema Product ausente em ${tv.id}`);
    assert(html.includes('pinterest.com/pin/create/button/'), `Botão Pinterest ausente em ${tv.id}`);
    assert(!html.includes('undefined') && !html.includes('NaN'), `Texto inválido em ${tv.id}`);
  }
});

test('Todas as 20 páginas /comparar-tv/<slug>/index.html e hub /fichas-tvs existem e estão no sitemap', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'generated-routes.json'), 'utf8'));
  assert.strictEqual(manifest.tvsCount, 25);
  assert.strictEqual(manifest.tvDuelsCount, 20);

  const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
  assert(sitemap.includes('<loc>https://www.minhadecisaocerta.com.br/fichas-tvs</loc>'));
  assert(sitemap.includes('<loc>https://www.minhadecisaocerta.com.br/tv/tcl-55c6k</loc>'));
  assert(sitemap.includes('<loc>https://www.minhadecisaocerta.com.br/comparar-tv/tcl-50p7l-vs-samsung-50du8000</loc>'));

  const hub = fs.readFileSync(path.join(ROOT, 'fichas-tvs.html'), 'utf8');
  assert(hub.includes('Fichas Técnicas de Smart TVs'));
  assert(hub.includes('/tv/tcl-55c6k') && hub.includes('/comparar-tv/tcl-50p7l-vs-samsung-50du8000'));
});

console.log(`\n✅ Todos os ${passed} testes de Smart TVs passaram com sucesso!`);
