/**
 * Testes automatizados do Monitor de Preços, Gráfico SVG e Radar de Ofertas (Fase 3).
 * Rode com: node scripts/test-price-monitor.js
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const monitor = require('./monitor_prices.js');
const chart = require('../templates/price-chart.js');

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log('✓ ' + name);
}

test('Filtro de ofertas bloqueia acessórios, usados e modelos errados sem falsos positivos', () => {
  assert.strictEqual(monitor.isValidOfferTitle('Smartphone Samsung Galaxy A57 5G 256GB Lacrado', ['a57', '5g']), true);
  assert.strictEqual(monitor.isValidOfferTitle('Telefone Celular Samsung Galaxy A56 256GB Bateria Alta Capacidade com Carregador Turbo', ['a56']), true);
  assert.strictEqual(monitor.isValidOfferTitle('Celular Motorola Edge 60 Fusion 256GB Suporte 5G NFC Acabamento Premium', ['edge 60 fusion']), true);
  assert.strictEqual(monitor.isValidOfferTitle('Capinha Silicone Samsung Galaxy A57 5G', ['a57', '5g']), false);
  assert.strictEqual(monitor.isValidOfferTitle('Película 3D Galaxy A57 5G', ['a57', '5g']), false);
  assert.strictEqual(monitor.isValidOfferTitle('Carregador Turbo 45W para Samsung Galaxy A56 5G', ['a56']), false);
  assert.strictEqual(monitor.isValidOfferTitle('Samsung Galaxy A57 5G Seminovo Vitrine', ['a57', '5g']), false);
  assert.strictEqual(monitor.isValidOfferTitle('Samsung Galaxy A56 5G 256GB', ['a57', '5g']), false);
});

test('Proteção contra colisão de variantes impede Pro/Ultra/Max/e de poluir modelo base', () => {
  assert.strictEqual(monitor.isValidOfferTitle('Apple iPhone 15 128GB Preto Lacrado', ['iphone 15']), true);
  assert.strictEqual(monitor.isValidOfferTitle('Apple iPhone 15 Pro 256GB Titânio', ['iphone 15']), false);
  assert.strictEqual(monitor.isValidOfferTitle('Apple iPhone 15 Plus 128GB', ['iphone 15']), false);
  assert.strictEqual(monitor.isValidOfferTitle('Apple iPhone 16e 128GB Preto', ['iphone 16']), false);
  assert.strictEqual(monitor.isValidOfferTitle('Apple iPhone 16e 128GB Preto', ['iphone 16e']), true);
  assert.strictEqual(monitor.isValidOfferTitle('Samsung Galaxy S25 Ultra 256GB', ['galaxy s25']), false);
  assert.strictEqual(monitor.isValidOfferTitle('Samsung Galaxy S25 256GB 5G', ['galaxy s25']), true);
  assert.strictEqual(monitor.isValidOfferTitle('Xiaomi Redmi Note 14 Pro 5G 256GB', ['note 14']), false);
  assert.strictEqual(monitor.isValidOfferTitle('Xiaomi POCO X8 Pro Max 5G 512GB', ['x8 pro']), false);
});

test('buildShopeeQueries gera consultas limpas com fallback', () => {
  const qs = monitor.buildShopeeQueries({
    id: 'galaxy-a56-5g',
    shopeeQuery: 'Smartphone Samsung Galaxy A56 5G 256GB',
    exactModel: ['a56']
  });
  assert(qs.length >= 2);
  assert.strictEqual(qs[0].keyword, 'Celular Samsung Galaxy A56 5G');
  assert.strictEqual(qs[0].sortType, 2);
  assert(qs.some(q => q.keyword.startsWith('Smartphone ')));
});

test('Validação de sanidade de preço descarta valores irreais', () => {
  assert.strictEqual(monitor.isPriceSane(2100, 2299), true);
  assert.strictEqual(monitor.isPriceSane(99, 2299), false);
  assert.strictEqual(monitor.isPriceSane(8500, 2299), false);
  assert.strictEqual(monitor.isPriceSane(0, 2299), false);
});

test('upsertDailyPoint mantém 1 ponto por dia e respeita retenção de 90 dias', () => {
  let hist = [];
  hist = monitor.upsertDailyPoint(hist, { date: '2026-08-01', price: 2600, store: 'Shopee', source: 'shopee-api' }, 90);
  hist = monitor.upsertDailyPoint(hist, { date: '2026-12-01', price: 2400, store: 'Shopee', source: 'shopee-api' }, 90);
  hist = monitor.upsertDailyPoint(hist, { date: '2026-12-15', price: 2200, store: 'Mercado Livre', source: 'mercadolivre-api' }, 90);
  hist = monitor.upsertDailyPoint(hist, { date: '2026-12-15', price: 2150, store: 'Shopee', source: 'shopee-api' }, 90);
  assert.strictEqual(hist.length, 2, 'Ponto de 01/08 (>90d) deve ser podado e 15/12 sobrescrito');
  assert.strictEqual(hist[1].price, 2150);
  assert.strictEqual(hist[1].store, 'Shopee');
});

test('computeHistoryStats calcula menor desde o início real, exclui referências e trata 1 coleta', () => {
  // 1) 2+ coletas comparáveis + referência de mercado misturada (referência deve ser excluída de min/avg/max)
  const hist = [
    { date: '2026-12-20', price: 1500, store: 'Faixa de mercado', source: 'referencia' },
    { date: '2026-12-23', price: 2500, store: 'Shopee', source: 'shopee-api' },
    { date: '2026-12-24', price: 2350, store: 'Mercado Livre', source: 'mercadolivre-api' },
    { date: '2026-12-25', price: 2000, store: 'Shopee', source: 'shopee-api' }
  ];
  const stats = monitor.computeHistoryStats(hist, '2026-12-25');
  assert.strictEqual(stats.currentPrice, 2000);
  assert.strictEqual(stats.comparableCount, 3);
  assert.strictEqual(stats.monitoringStartDate, '2026-12-23');
  assert.strictEqual(stats.minObserved, 2000, 'Referência de R$ 1.500 NÃO pode entrar no mínimo');
  assert.strictEqual(stats.minObservedDate, '2026-12-25');
  assert.strictEqual(stats.maxObserved, 2500);
  assert.strictEqual(stats.isLowestObserved, true);
  assert.strictEqual(stats.dropPctFromMax, 20);

  // 2) Apenas 1 coleta comparável -> mostra apenas o preço coletado (sem min/avg/max)
  const oneStats = monitor.computeHistoryStats([
    { date: '2026-12-23', price: 1800, store: 'Faixa de mercado', source: 'referencia' },
    { date: '2026-12-24', price: 2100, store: 'Shopee', source: 'shopee-api' }
  ], '2026-12-25');
  assert.strictEqual(oneStats.comparableCount, 1);
  assert.strictEqual(oneStats.currentPrice, 2100);
  assert.strictEqual(oneStats.minObserved, null);
  assert.strictEqual(oneStats.avgObserved, null);
  assert.strictEqual(oneStats.isLowestObserved, false);

  // 3) Apenas referência de mercado -> identificada separadamente e excluída de médias/mínimos
  const refStats = monitor.computeHistoryStats([
    { date: '2026-12-23', price: 799, store: 'Faixa de mercado', source: 'referencia' }
  ], '2026-12-25');
  assert.strictEqual(refStats.isReferenceOnly, true);
  assert.strictEqual(refStats.comparableCount, 0);
  assert.strictEqual(refStats.minObserved, null);
  assert.strictEqual(refStats.avgObserved, null);
  assert.strictEqual(refStats.isLowestObserved, false);
});

test('Gráfico SVG renderiza apenas coletas comparáveis (2+) e ignora referências', () => {
  const svg = chart.renderPriceHistorySvg([
    { date: '2026-12-09', price: 1500, store: 'Faixa de mercado', source: 'referencia' },
    { date: '2026-12-10', price: 2400, store: 'Shopee', source: 'shopee-api' },
    { date: '2026-12-17', price: 2299, store: 'Mercado Livre', source: 'mercadolivre-api' },
    { date: '2026-12-23', price: 2149, store: 'Shopee', source: 'shopee-api' }
  ]);
  assert(svg.includes('<svg') && svg.includes('<path') && svg.includes('<circle'));
  assert(svg.includes('23/12') && svg.includes('10/12') && !svg.includes('09/12'));

  assert.strictEqual(chart.renderPriceHistorySvg([{ date: '2026-12-23', price: 2299, source: 'shopee-api' }]), '');
  assert.strictEqual(chart.renderPriceHistorySvg([
    { date: '2026-12-23', price: 2299, source: 'referencia' },
    { date: '2026-12-24', price: 2199, source: 'shopee-api' }
  ]), '');
});

test('Arquivos gerados data/price-history.json, data/price-history.js, data/ofertas-radar.json e ofertas.html existem e estão íntegros', () => {
  const histDb = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'price-history.json'), 'utf8'));
  const radarDb = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'ofertas-radar.json'), 'utf8'));
  const catalog = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'celulares.json'), 'utf8'));
  assert.strictEqual(Object.keys(histDb.products).length, catalog.phones.length);
  assert.strictEqual(radarDb.deals.length, catalog.phones.length);
  assert(fs.existsSync(path.join(ROOT, 'data', 'price-history.js')));

  const ofertasHtml = fs.readFileSync(path.join(ROOT, 'ofertas.html'), 'utf8');
  assert(ofertasHtml.includes('Radar de Ofertas') && !ofertasHtml.includes('undefined') && !ofertasHtml.includes('NaN'));

  const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
  assert(sitemap.includes('<loc>https://www.minhadecisaocerta.com.br/ofertas</loc>'));
});

console.log(`\n✅ Todos os ${passed} testes do monitor de preços e Radar de Ofertas passaram com sucesso!`);
