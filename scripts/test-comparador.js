/**
 * Testes automatizados do Catálogo de Celulares + Motor do Comparador MDC.
 * Rode com: node scripts/test-comparador.js
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const app = require('../app.js');
const catalog = require('../data/celulares.json');

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log('✓ ' + name);
}

test('Catálogo possui 30+ smartphones reais com IDs únicos e sem imagens ausentes', () => {
  const phones = app.productsOf('celulares');
  assert(phones.length >= 30, 'Esperado pelo menos 30 celulares, encontrado ' + phones.length);
  const ids = new Set();
  phones.forEach(p => {
    assert(p.id && !ids.has(p.id), 'ID duplicado ou vazio: ' + p.id);
    ids.add(p.id);
    assert(p.brand && p.name && p.price > 0, 'Dados obrigatórios ausentes em ' + p.id);
    if (p.img) {
      const imgPath = path.resolve(__dirname, '..', p.img);
      assert(fs.existsSync(imgPath), 'Imagem inexistente: ' + p.img);
    }
  });
});

test('IDs originais preservados (compatibilidade com lista de desejos existente)', () => {
  ['redmi-note-13-pro', 'galaxy-s23-fe', 'poco-c85'].forEach(id => {
    assert(app.productById(id), 'Produto original ausente: ' + id);
  });
});

test('Motor de notas gera pontuações válidas (0–10) e diferencia faixas corretamente', () => {
  const a06 = app.computePhoneScores(app.productById('galaxy-a06-5g'));
  const a57 = app.computePhoneScores(app.productById('galaxy-a57-5g'));
  const s26u = app.computePhoneScores(app.productById('galaxy-s26-ultra'));
  [a06, a57, s26u].forEach(sc => {
    ['geral', 'custoBeneficio', 'tela', 'desempenho', 'camera', 'bateria', 'extras'].forEach(k => {
      assert(sc[k] >= 1 && sc[k] <= 10, 'Nota fora da faixa em ' + k + ': ' + sc[k]);
    });
  });
  assert(s26u.geral > a57.geral && a57.geral > a06.geral, 'Hierarquia técnica coerente');
  assert(a57.custoBeneficio > s26u.custoBeneficio, 'Intermediário deve ter melhor custo-benefício que flagship de R$ 7.499');
});

test('Filtros avançados funcionam por marca, faixa de preço, busca e flags', () => {
  const phones = app.productsOf('celulares');
  const onlyApple = app.filterPhones(phones, { brand: 'Apple' });
  assert(onlyApple.length >= 5 && onlyApple.every(p => p.brand === 'Apple'));

  const ip68Under2000 = app.filterPhones(phones, { priceBand: '1200-2000', flags: ['hasIp68', 'has5g'] });
  assert(ip68Under2000.length >= 4, 'Deve encontrar celulares 5G + IP67/68 entre R$ 1.200 e R$ 2.000');
  ip68Under2000.forEach(p => {
    assert(p.flags.hasIp68 && p.flags.has5g && p.price >= 1200 && p.price <= 2000);
  });

  const searchDimensity = app.filterPhones(phones, { search: 'dimensity' });
  assert(searchDimensity.length >= 5);
});

test('Duelo lado a lado calcula vencedores e veredito corretamente', () => {
  const v = app.computeVerdict('celulares', ['galaxy-a57-5g', 'poco-x8-pro']);
  assert(v.winner && (v.winner.id === 'galaxy-a57-5g' || v.winner.id === 'poco-x8-pro'));
  assert.strictEqual(v.winners.bateria, 'poco-x8-pro', 'POCO X8 Pro (6.500 mAh) vence em bateria');
  assert.strictEqual(v.winners.sistema, 'galaxy-a57-5g', 'Galaxy A57 (6 anos) vence em atualizações');
  const summary = app.buildSummary('celulares', ['galaxy-a57-5g', 'poco-x8-pro']);
  assert(summary.includes('?cat=celulares&ids=galaxy-a57-5g,poco-x8-pro'));
});

test('Quiz dinâmico de celulares respeita orçamento e marca', () => {
  // [orcamento: Até 1.800 (idx 1), prioridade: Custo-Benefício (idx 3), protecao: Sim IP68 (idx 0), tela: OLED 120Hz (idx 1), marca: Samsung (idx 1)]
  const res = app.scoreQuiz('celulares', [1, 3, 0, 1, 1]);
  assert.strictEqual(res.overBudget, false);
  const top1 = app.productById(res.top[0]);
  assert.strictEqual(top1.brand, 'Samsung');
  assert(top1.price <= 1800, 'Top 1 deve caber no orçamento de R$ 1.800, veio ' + top1.name + ' R$ ' + top1.price);
  assert(top1.flags.hasIp68, 'Top 1 deve ter IP67/IP68');
});

test('Duelos populares do catálogo referenciam apenas IDs válidos', () => {
  (catalog.popularDuels || []).forEach(d => {
    assert(d.ids.length >= 2);
    d.ids.forEach(id => assert(app.productById(id), 'ID inválido em popularDuels: ' + id));
  });
});

test('Simulador de parcelas e Lista de desejos mantêm comportamento íntegro', () => {
  const inst = app.calcInstallment(2400, 12, 0);
  assert.strictEqual(inst.monthly, 200);
  assert.strictEqual(inst.extra, 0);

  let wl = app.wishlistToggle({}, 'galaxy-a57-5g');
  wl = app.wishlistSetTarget(wl, 'galaxy-a57-5g', 2300);
  const st = app.wishlistStatus(app.productById('galaxy-a57-5g'), 2300, { price: 2299 });
  assert.strictEqual(st.state, 'hit');
});

console.log(`\n✅ Todos os ${passed} testes do comparador passaram com sucesso!`);
