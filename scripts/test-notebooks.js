/**
 * Testes automatizados do Catálogo, Notas, Comparador, Fichas Técnicas e Duelos de Notebooks.
 * Rode com: node scripts/test-notebooks.js
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const app = require(path.join(ROOT, 'app.js'));
const catalog = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'notebooks.json'), 'utf8'));
const { computeNotebookScores } = require(path.join(ROOT, 'templates', 'ficha-notebook.js'));

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log('✓ ' + name);
}

test('Catálogo possui 18 Notebooks reais com IDs únicos, IDs originais preservados e imagens existentes', () => {
  const list = app.productsOf('notebooks');
  assert(list.length >= 18, `Esperado 18+ notebooks, encontrado ${list.length}`);
  const ids = new Set(list.map(nb => nb.id));
  assert.strictEqual(ids.size, list.length);

  ['acer-aspire-5', 'macbook-air-m1', 'asus-vivobook'].forEach(orig => {
    assert(app.productById(orig), `ID original ausente no comparador: ${orig}`);
  });

  for (const nb of list) {
    assert(nb.img && fs.existsSync(path.join(ROOT, nb.img.replace(/^\/+/, ''))), `Imagem ausente: ${nb.id} -> ${nb.img}`);
  }
});

test('Motor computeNotebookScores diferencia MacBook M4 / Gamer RTX 3050 de modelo básico de entrada', () => {
  const m4 = app.productById('apple-macbook-air-m4-16gb');
  const loq = app.productById('lenovo-loq-irx9-rtx3050');
  const go15 = app.productById('asus-vivobook-go-15');
  const scM4 = computeNotebookScores(m4);
  const scLoq = computeNotebookScores(loq);
  const scGo = computeNotebookScores(go15);

  [scM4, scLoq, scGo].forEach(sc => {
    ['geral', 'custoBeneficio', 'desempenho', 'tela', 'bateria', 'armazenamento'].forEach(k => {
      assert(sc[k] >= 4.5 && sc[k] <= 10, `Nota fora de faixa em ${k}: ${sc[k]}`);
    });
  });

  assert(scM4.geral > scGo.geral + 1.0, 'MacBook Air M4 16GB deve superar modelo de entrada na Nota Geral');
  assert(scLoq.desempenho > scGo.desempenho + 1.0, 'Notebook Gamer RTX 3050 deve superar modelo básico em Desempenho');
  assert(scGo.custoBeneficio > scM4.custoBeneficio, 'Modelo racional de R$ 2.182 deve ter maior Custo-Benefício que M4 de R$ 12.999');
});

test('Comparador calcula veredito e vencedores de Notebooks corretamente', () => {
  const v = app.computeVerdict('notebooks', ['macbook-air-m1', 'dell-inspiron-15-i5-16gb-1tb']);
  assert.strictEqual(v.winners.bateria, 'macbook-air-m1', 'MacBook Air M1 vence em bateria');
  assert.strictEqual(v.winners.armazenamento, 'dell-inspiron-15-i5-16gb-1tb', 'Dell 1TB vence em armazenamento');
  assert.strictEqual(v.winners.ram, 'dell-inspiron-15-i5-16gb-1tb', 'Dell 16GB vence em RAM');
});

test('Todas as 18 páginas /notebook/<id>/index.html existem com SEO, Pinterest, calculadora e JSON-LD válidos', () => {
  for (const nb of catalog.notebooks) {
    const file = path.join(ROOT, 'notebook', nb.id, 'index.html');
    assert(fs.existsSync(file), `Ficha ausente: ${file}`);
    const html = fs.readFileSync(file, 'utf8');
    assert(html.includes(`https://www.minhadecisaocerta.com.br/notebook/${nb.id}`));
    assert(html.includes('"@type": "Product"'));
    assert(html.includes('pinterest.com/pin/create/button/'));
    assert(html.includes('/calculadora-notebook'));
    assert(!html.includes('undefined') && !html.includes('NaN'));
  }
});

test('Todas as 18 páginas /comparar-notebook/<slug>/index.html e hub /fichas-notebooks existem e estão no sitemap', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'generated-routes.json'), 'utf8'));
  assert.strictEqual(manifest.notebooksCount, 18);
  assert.strictEqual(manifest.notebookDuelsCount, 18);

  const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
  assert(sitemap.includes('<loc>https://www.minhadecisaocerta.com.br/fichas-notebooks</loc>'));
  assert(sitemap.includes('<loc>https://www.minhadecisaocerta.com.br/notebook/lenovo-loq-irx9-rtx3050</loc>'));
  assert(sitemap.includes('<loc>https://www.minhadecisaocerta.com.br/comparar-notebook/dell-inspiron-15-i5-16gb-1tb-vs-vaio-fe16-ryzen7-16gb</loc>'));

  const hub = fs.readFileSync(path.join(ROOT, 'fichas-notebooks.html'), 'utf8');
  assert(hub.includes('Fichas Técnicas de Notebooks'));
  assert(hub.includes('/notebook/apple-macbook-air-m4-16gb'));
});

console.log(`\n✅ Todos os ${passed} testes de Notebooks passaram com sucesso!`);
