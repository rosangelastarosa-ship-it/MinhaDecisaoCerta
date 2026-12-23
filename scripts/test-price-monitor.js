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

test('Filtro de ofertas bloqueia acessórios, usados e modelos errados', () => {
  assert.strictEqual(monitor.isValidOfferTitle('Smartphone Samsung Galaxy A57 5G 256GB Lacrado', ['a57', '5g']), true);
  assert.strictEqual(monitor.isValidOfferTitle('Capinha Silicone Samsung Galaxy A57 5G', ['a57', '5g']), false);
  assert.strictEqual(monitor.isValidOfferTitle('Película 3D Galaxy A57 5G', ['a57', '5g']), false);
  assert.strictEqual(monitor.isValidOfferTitle('Samsung Galaxy A57 5G Seminovo Vitrine', ['a57', '5g']), false);
  assert.strictEqual(monitor.isValidOfferTitle('Samsung Galaxy A56 5G 256GB', ['a57', '5g']), false);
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

test('computeHistoryStats detecta menor preço em 30 dias e queda percentual', () => {
  const hist = [
    { date: '2026-12-01', price: 2500, store: 'Shopee' },
    { date: '2026-12-10', price: 2350, store: 'Mercado Livre' },
    { date: '2026-12-23', price: 2000, store: 'Shopee' }
  ];
  const stats = monitor.computeHistoryStats(hist, '2026-12-23');
  assert.strictEqual(stats.currentPrice, 2000);
  assert.strictEqual(stats.min30d, 2000);
  assert.strictEqual(stats.max30d, 2500);
  assert.strictEqual(stats.isLowest30d, true);
  assert.strictEqual(stats.dropPctFromMax, 20);
});

test('Gráfico SVG renderiza linha, área e pontos com 2+ registros e aviso honesto com 1 registro', () => {
  const svg = chart.renderPriceHistorySvg([
    { date: '2026-12-10', price: 2400, store: 'Shopee' },
    { date: '2026-12-17', price: 2299, store: 'Mercado Livre' },
    { date: '2026-12-23', price: 2149, store: 'Shopee' }
  ]);
  assert(svg.includes('<svg') && svg.includes('<path') && svg.includes('<circle'));
  assert(svg.includes('23/12') && svg.includes('10/12'));

  assert.strictEqual(chart.renderPriceHistorySvg([{ date: '2026-12-23', price: 2299 }]), '');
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
