/**
 * Motor de Build Estático do Minha Decisão Certa (npm run build).
 *
 * A partir da fonte única de verdade data/celulares.json:
 *  1. Valida o catálogo e gera data/celulares.js
 *  2. Gera 40 páginas estáticas de Ficha Técnica (/celular/<id>)
 *  3. Gera 30 páginas estáticas indexáveis de Duelos (/comparar/<id-a>-vs-<id-b>)
 *  4. Gera o hub /fichas-celulares (fichas-celulares.html)
 *  5. Salva data/generated-routes.json e atualiza sitemap.xml automaticamente
 *
 * Mantém 100% das 158 páginas e URLs existentes intactas.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');

// 1. Validar JSONs e atualizar bundles de dados
execFileSync(process.execPath, [path.join(__dirname, 'build_celulares_bundle.js')], { stdio: 'inherit' });
execFileSync(process.execPath, [path.join(__dirname, 'build_tvs_bundle.js')], { stdio: 'inherit' });
execFileSync(process.execPath, [path.join(__dirname, 'build_bicicletas_bundle.js')], { stdio: 'inherit' });
execFileSync(process.execPath, [path.join(__dirname, 'build_lavadoras_bundle.js')], { stdio: 'inherit' });
execFileSync(process.execPath, [path.join(__dirname, 'build_airfryers_bundle.js')], { stdio: 'inherit' });
execFileSync(process.execPath, [path.join(__dirname, 'build_geladeiras_bundle.js')], { stdio: 'inherit' });
execFileSync(process.execPath, [path.join(__dirname, 'build_notebooks_bundle.js')], { stdio: 'inherit' });

// 1b. Garantir base inicial de histórico de preços (sem inventar histórico passado)
const historyJsonPath = path.join(ROOT, 'data', 'price-history.json');
if (!fs.existsSync(historyJsonPath)) {
  execFileSync(process.execPath, [path.join(__dirname, 'monitor_prices.js'), '--seed'], { stdio: 'inherit' });
}
const priceHistoryDb = JSON.parse(fs.readFileSync(historyJsonPath, 'utf8'));

const catalog = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'celulares.json'), 'utf8'));
const tvCatalog = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'tvs.json'), 'utf8'));
const bikeCatalog = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'bicicletas.json'), 'utf8'));
const washerCatalog = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'lavadoras.json'), 'utf8'));
const airfryerCatalog = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'airfryers.json'), 'utf8'));
const fridgeCatalog = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'geladeiras.json'), 'utf8'));
const notebookCatalog = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'notebooks.json'), 'utf8'));
const app = require(path.join(ROOT, 'app.js'));
const { renderPhonePage } = require(path.join(ROOT, 'templates', 'ficha-celular.js'));
const { renderDuelPage } = require(path.join(ROOT, 'templates', 'duelo-celular.js'));
const { renderHubFichasPage } = require(path.join(ROOT, 'templates', 'hub-fichas.js'));
const { renderRadarOfertasPage } = require(path.join(ROOT, 'templates', 'radar-ofertas.js'));
const { renderTvPage } = require(path.join(ROOT, 'templates', 'ficha-tv.js'));
const { renderTvDuelPage } = require(path.join(ROOT, 'templates', 'duelo-tv.js'));
const { renderHubTvsPage } = require(path.join(ROOT, 'templates', 'hub-tvs.js'));
const { renderBikePage } = require(path.join(ROOT, 'templates', 'ficha-bicicleta.js'));
const { renderBikeDuelPage } = require(path.join(ROOT, 'templates', 'duelo-bicicleta.js'));
const { renderHubBikesPage } = require(path.join(ROOT, 'templates', 'hub-bicicletas.js'));
const { renderWasherPage } = require(path.join(ROOT, 'templates', 'ficha-lavadora.js'));
const { renderWasherDuelPage } = require(path.join(ROOT, 'templates', 'duelo-lavadora.js'));
const { renderHubWashersPage } = require(path.join(ROOT, 'templates', 'hub-lavadoras.js'));
const { renderAirFryerPage } = require(path.join(ROOT, 'templates', 'ficha-airfryer.js'));
const { renderAirFryerDuelPage } = require(path.join(ROOT, 'templates', 'duelo-airfryer.js'));
const { renderHubAirFryersPage } = require(path.join(ROOT, 'templates', 'hub-airfryers.js'));
const { renderFridgePage } = require(path.join(ROOT, 'templates', 'ficha-geladeira.js'));
const { renderFridgeDuelPage } = require(path.join(ROOT, 'templates', 'duelo-geladeira.js'));
const { renderHubFridgesPage } = require(path.join(ROOT, 'templates', 'hub-geladeiras.js'));
const { renderNotebookPage } = require(path.join(ROOT, 'templates', 'ficha-notebook.js'));
const { renderNotebookDuelPage } = require(path.join(ROOT, 'templates', 'duelo-notebook.js'));
const { renderHubNotebooksPage } = require(path.join(ROOT, 'templates', 'hub-notebooks.js'));

const allPhones = app.productsOf('celulares');
const byId = new Map(allPhones.map(p => [p.id, p]));

const allTvs = app.productsOf('tvs');
const tvById = new Map(allTvs.map(t => [t.id, t]));

const allBikes = bikeCatalog.bikes || [];
const bikeById = new Map(allBikes.map(b => [b.id, b]));

const allWashers = washerCatalog.washers || [];
const washerById = new Map(allWashers.map(w => [w.id, w]));

const allAirFryers = app.productsOf('airfryers');
const airfryerById = new Map(allAirFryers.map(af => [af.id, af]));

const allFridges = fridgeCatalog.fridges || [];
const fridgeById = new Map(allFridges.map(fr => [fr.id, fr]));

const allNotebooks = app.productsOf('notebooks');
const notebookById = new Map(allNotebooks.map(nb => [nb.id, nb]));

// 2. Duelos de alta intenção de busca no Brasil (popularDuels + cruzamentos estratégicos por faixa)
const EXTRA_DUEL_PAIRS = [
  ['galaxy-a57-5g', 'galaxy-a56-5g'],
  ['galaxy-a57-5g', 'galaxy-a37-5g'],
  ['galaxy-a57-5g', 'edge-60-pro'],
  ['galaxy-a57-5g', 'galaxy-s24-fe'],
  ['galaxy-a57-5g', 'redmi-note-14-pro-5g'],
  ['galaxy-a37-5g', 'galaxy-a36-5g'],
  ['galaxy-a37-5g', 'moto-g86-5g'],
  ['galaxy-a37-5g', 'edge-60-fusion'],
  ['galaxy-a37-5g', 'edge-50-neo'],
  ['galaxy-a26-5g', 'moto-g56-5g'],
  ['galaxy-a26-5g', 'galaxy-m35-5g'],
  ['galaxy-a17-5g', 'galaxy-a16-5g'],
  ['galaxy-a06-5g', 'moto-g35-5g'],
  ['galaxy-a06-5g', 'redmi-14c'],
  ['redmi-note-15', 'redmi-note-14-pro-5g'],
  ['redmi-note-15', 'poco-x7-pro'],
  ['redmi-note-14', 'poco-c85'],
  ['poco-x8-pro', 'poco-x7-pro'],
  ['poco-x8-pro', 'poco-f8-pro'],
  ['poco-x8-pro', 'poco-x8-pro-max'],
  ['edge-70-fusion', 'edge-60-fusion'],
  ['edge-70-fusion', 'galaxy-a57-5g'],
  ['galaxy-s26-fe', 'galaxy-s25'],
  ['galaxy-s26', 'galaxy-s25'],
  ['galaxy-s26-ultra', 'galaxy-s25-ultra'],
  ['galaxy-s26-ultra', 'iphone-17-pro'],
  ['iphone-16', 'iphone-17'],
  ['iphone-15', 'iphone-16e'],
  ['iphone-17', 'iphone-17-pro'],
  ['moto-g75-5g', 'galaxy-a26-5g']
];

const duelsIndex = [];
const seenPairKeys = new Set();

function addDuel(idA, idB) {
  const a = byId.get(idA);
  const b = byId.get(idB);
  if (!a || !b || a.id === b.id) return;
  const pairKey = [a.id, b.id].sort().join('::');
  if (seenPairKeys.has(pairKey)) return;
  seenPairKeys.add(pairKey);
  duelsIndex.push({
    slug: `${a.id}-vs-${b.id}`,
    a,
    b
  });
}

(catalog.popularDuels || []).forEach(d => {
  if (d.ids && d.ids.length >= 2) addDuel(d.ids[0], d.ids[1]);
});
EXTRA_DUEL_PAIRS.forEach(([a, b]) => addDuel(a, b));

// Limita a 30 duelos principais bem curados (mantendo todos os popularDuels)
const finalDuels = duelsIndex.slice(0, 30);
const duelSlugSet = new Set(finalDuels.map(d => d.slug));

// 2b. Duelos de Smart TVs
const tvDuelsIndex = [];
const seenTvPairs = new Set();
(tvCatalog.popularDuels || []).forEach(pair => {
  if (!Array.isArray(pair) || pair.length < 2) return;
  const a = tvById.get(pair[0]);
  const b = tvById.get(pair[1]);
  if (!a || !b || a.id === b.id) return;
  const key = [a.id, b.id].sort().join('::');
  if (seenTvPairs.has(key)) return;
  seenTvPairs.add(key);
  tvDuelsIndex.push({ slug: `${a.id}-vs-${b.id}`, a, b });
});
const tvDuelSlugSet = new Set(tvDuelsIndex.map(d => d.slug));

// 2c. Duelos de Bicicletas
const bikeDuelsIndex = [];
const seenBikePairs = new Set();
(bikeCatalog.popularDuels || []).forEach(pair => {
  if (!Array.isArray(pair) || pair.length < 2) return;
  const a = bikeById.get(pair[0]);
  const b = bikeById.get(pair[1]);
  if (!a || !b || a.id === b.id) return;
  const key = [a.id, b.id].sort().join('::');
  if (seenBikePairs.has(key)) return;
  seenBikePairs.add(key);
  bikeDuelsIndex.push({ slug: `${a.id}-vs-${b.id}`, a, b });
});
const bikeDuelSlugSet = new Set(bikeDuelsIndex.map(d => d.slug));

// 2d. Duelos de Lava e Seca & Lavadoras
const washerDuelsIndex = [];
const seenWasherPairs = new Set();
(washerCatalog.popularDuels || []).forEach(pair => {
  if (!Array.isArray(pair) || pair.length < 2) return;
  const a = washerById.get(pair[0]);
  const b = washerById.get(pair[1]);
  if (!a || !b || a.id === b.id) return;
  const key = [a.id, b.id].sort().join('::');
  if (seenWasherPairs.has(key)) return;
  seenWasherPairs.add(key);
  washerDuelsIndex.push({ slug: `${a.id}-vs-${b.id}`, a, b });
});
const washerDuelSlugSet = new Set(washerDuelsIndex.map(d => d.slug));

// 2e. Duelos de Air Fryers
const airfryerDuelsIndex = [];
const seenAirFryerPairs = new Set();
(airfryerCatalog.popularDuels || []).forEach(pair => {
  if (!Array.isArray(pair) || pair.length < 2) return;
  const a = airfryerById.get(pair[0]);
  const b = airfryerById.get(pair[1]);
  if (!a || !b || a.id === b.id) return;
  const key = [a.id, b.id].sort().join('::');
  if (seenAirFryerPairs.has(key)) return;
  seenAirFryerPairs.add(key);
  airfryerDuelsIndex.push({ slug: `${a.id}-vs-${b.id}`, a, b });
});
const airfryerDuelSlugSet = new Set(airfryerDuelsIndex.map(d => d.slug));

// 2f. Duelos de Geladeiras
const fridgeDuelsIndex = [];
const seenFridgePairs = new Set();
(fridgeCatalog.popularDuels || []).forEach(pair => {
  if (!Array.isArray(pair) || pair.length < 2) return;
  const a = fridgeById.get(pair[0]);
  const b = fridgeById.get(pair[1]);
  if (!a || !b || a.id === b.id) return;
  const key = [a.id, b.id].sort().join('::');
  if (seenFridgePairs.has(key)) return;
  seenFridgePairs.add(key);
  fridgeDuelsIndex.push({ slug: `${a.id}-vs-${b.id}`, a, b });
});
const fridgeDuelSlugSet = new Set(fridgeDuelsIndex.map(d => d.slug));

// 2g. Duelos de Notebooks
const notebookDuelsIndex = [];
const seenNotebookPairs = new Set();
(notebookCatalog.popularDuels || []).forEach(pair => {
  if (!Array.isArray(pair) || pair.length < 2) return;
  const a = notebookById.get(pair[0]);
  const b = notebookById.get(pair[1]);
  if (!a || !b || a.id === b.id) return;
  const key = [a.id, b.id].sort().join('::');
  if (seenNotebookPairs.has(key)) return;
  seenNotebookPairs.add(key);
  notebookDuelsIndex.push({ slug: `${a.id}-vs-${b.id}`, a, b });
});
const notebookDuelSlugSet = new Set(notebookDuelsIndex.map(d => d.slug));

const ctx = {
  app,
  allPhones,
  duelsIndex: finalDuels,
  duelSlugSet,
  allTvs,
  tvDuelsIndex,
  tvDuelSlugSet,
  allBikes,
  bikeDuelsIndex,
  bikeDuelSlugSet,
  allWashers,
  washerDuelsIndex,
  washerDuelSlugSet,
  allAirFryers,
  airfryerDuelsIndex,
  airfryerDuelSlugSet,
  allFridges,
  fridgeDuelsIndex,
  fridgeDuelSlugSet,
  allNotebooks,
  notebookDuelsIndex,
  notebookDuelSlugSet,
  priceHistoryDb
};

function writeHtml(relPath, html) {
  const fullPath = path.join(ROOT, relPath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, html, 'utf8');
}

const generatedRoutes = [];

// 3. Gerar 40 páginas de Ficha Técnica (/celular/<id>)
allPhones.forEach(phone => {
  const relPath = path.join('celular', phone.id, 'index.html');
  const html = renderPhonePage(phone, ctx);
  writeHtml(relPath, html);
  generatedRoutes.push({
    url: `https://www.minhadecisaocerta.com.br/celular/${phone.id}`,
    relPath: relPath.replace(/\\/g, '/'),
    priority: '0.85',
    changefreq: 'weekly'
  });
});

// 4. Gerar 30 páginas estáticas de Duelos (/comparar/<id-a>-vs-<id-b>)
finalDuels.forEach(duel => {
  const relPath = path.join('comparar', duel.slug, 'index.html');
  const html = renderDuelPage(duel, ctx);
  writeHtml(relPath, html);
  generatedRoutes.push({
    url: `https://www.minhadecisaocerta.com.br/comparar/${duel.slug}`,
    relPath: relPath.replace(/\\/g, '/'),
    priority: '0.80',
    changefreq: 'weekly'
  });
});

// 4b. Gerar 25 páginas de Ficha Técnica de Smart TVs (/tv/<id>)
allTvs.forEach(tv => {
  const relPath = path.join('tv', tv.id, 'index.html');
  const html = renderTvPage(tv, ctx);
  writeHtml(relPath, html);
  generatedRoutes.push({
    url: `https://www.minhadecisaocerta.com.br/tv/${tv.id}`,
    relPath: relPath.replace(/\\/g, '/'),
    priority: '0.85',
    changefreq: 'weekly'
  });
});

// 4c. Gerar 20 páginas estáticas de Duelos de TVs (/comparar-tv/<id-a>-vs-<id-b>)
tvDuelsIndex.forEach(duel => {
  const relPath = path.join('comparar-tv', duel.slug, 'index.html');
  const html = renderTvDuelPage(duel, ctx);
  writeHtml(relPath, html);
  generatedRoutes.push({
    url: `https://www.minhadecisaocerta.com.br/comparar-tv/${duel.slug}`,
    relPath: relPath.replace(/\\/g, '/'),
    priority: '0.80',
    changefreq: 'weekly'
  });
});

// 4d. Gerar 17 páginas de Ficha Técnica de Bicicletas (/bicicleta/<id>)
allBikes.forEach(bike => {
  const relPath = path.join('bicicleta', bike.id, 'index.html');
  const html = renderBikePage(bike, ctx);
  writeHtml(relPath, html);
  generatedRoutes.push({
    url: `https://www.minhadecisaocerta.com.br/bicicleta/${bike.id}`,
    relPath: relPath.replace(/\\/g, '/'),
    priority: '0.85',
    changefreq: 'weekly'
  });
});

// 4e. Gerar 15 páginas estáticas de Duelos de Bicicletas (/comparar-bicicleta/<id-a>-vs-<id-b>)
bikeDuelsIndex.forEach(duel => {
  const relPath = path.join('comparar-bicicleta', duel.slug, 'index.html');
  const html = renderBikeDuelPage(duel, ctx);
  writeHtml(relPath, html);
  generatedRoutes.push({
    url: `https://www.minhadecisaocerta.com.br/comparar-bicicleta/${duel.slug}`,
    relPath: relPath.replace(/\\/g, '/'),
    priority: '0.80',
    changefreq: 'weekly'
  });
});

// 4f. Gerar 15 páginas de Ficha Técnica de Lava e Seca / Lavadoras (/lavadora/<id>)
allWashers.forEach(w => {
  const relPath = path.join('lavadora', w.id, 'index.html');
  const html = renderWasherPage(w, ctx);
  writeHtml(relPath, html);
  generatedRoutes.push({
    url: `https://www.minhadecisaocerta.com.br/lavadora/${w.id}`,
    relPath: relPath.replace(/\\/g, '/'),
    priority: '0.85',
    changefreq: 'weekly'
  });
});

// 4g. Gerar 15 páginas estáticas de Duelos de Lava e Seca / Lavadoras (/comparar-lavadora/<id-a>-vs-<id-b>)
washerDuelsIndex.forEach(duel => {
  const relPath = path.join('comparar-lavadora', duel.slug, 'index.html');
  const html = renderWasherDuelPage(duel, ctx);
  writeHtml(relPath, html);
  generatedRoutes.push({
    url: `https://www.minhadecisaocerta.com.br/comparar-lavadora/${duel.slug}`,
    relPath: relPath.replace(/\\/g, '/'),
    priority: '0.80',
    changefreq: 'weekly'
  });
});

// 4h. Gerar páginas de Ficha Técnica de Air Fryers (/airfryer/<id>)
allAirFryers.forEach(af => {
  const relPath = path.join('airfryer', af.id, 'index.html');
  const html = renderAirFryerPage(af, ctx);
  writeHtml(relPath, html);
  generatedRoutes.push({
    url: `https://www.minhadecisaocerta.com.br/airfryer/${af.id}`,
    relPath: relPath.replace(/\\/g, '/'),
    priority: '0.85',
    changefreq: 'weekly'
  });
});

// 4i. Gerar páginas estáticas de Duelos de Air Fryers (/comparar-airfryer/<id-a>-vs-<id-b>)
airfryerDuelsIndex.forEach(duel => {
  const relPath = path.join('comparar-airfryer', duel.slug, 'index.html');
  const html = renderAirFryerDuelPage(duel, ctx);
  writeHtml(relPath, html);
  generatedRoutes.push({
    url: `https://www.minhadecisaocerta.com.br/comparar-airfryer/${duel.slug}`,
    relPath: relPath.replace(/\\/g, '/'),
    priority: '0.80',
    changefreq: 'weekly'
  });
});

// 4j. Gerar páginas de Ficha Técnica de Geladeiras (/geladeira/<id>)
allFridges.forEach(fr => {
  const relPath = path.join('geladeira', fr.id, 'index.html');
  const html = renderFridgePage(fr, ctx);
  writeHtml(relPath, html);
  generatedRoutes.push({
    url: `https://www.minhadecisaocerta.com.br/geladeira/${fr.id}`,
    relPath: relPath.replace(/\\/g, '/'),
    priority: '0.85',
    changefreq: 'weekly'
  });
});

// 4k. Gerar páginas estáticas de Duelos de Geladeiras (/comparar-geladeira/<id-a>-vs-<id-b>)
fridgeDuelsIndex.forEach(duel => {
  const relPath = path.join('comparar-geladeira', duel.slug, 'index.html');
  const html = renderFridgeDuelPage(duel, ctx);
  writeHtml(relPath, html);
  generatedRoutes.push({
    url: `https://www.minhadecisaocerta.com.br/comparar-geladeira/${duel.slug}`,
    relPath: relPath.replace(/\\/g, '/'),
    priority: '0.80',
    changefreq: 'weekly'
  });
});

// 4l. Gerar páginas de Ficha Técnica de Notebooks (/notebook/<id>)
allNotebooks.forEach(nb => {
  const relPath = path.join('notebook', nb.id, 'index.html');
  const html = renderNotebookPage(nb, ctx);
  writeHtml(relPath, html);
  generatedRoutes.push({
    url: `https://www.minhadecisaocerta.com.br/notebook/${nb.id}`,
    relPath: relPath.replace(/\\/g, '/'),
    priority: '0.85',
    changefreq: 'weekly'
  });
});

// 4m. Gerar páginas estáticas de Duelos de Notebooks (/comparar-notebook/<id-a>-vs-<id-b>)
notebookDuelsIndex.forEach(duel => {
  const relPath = path.join('comparar-notebook', duel.slug, 'index.html');
  const html = renderNotebookDuelPage(duel, ctx);
  writeHtml(relPath, html);
  generatedRoutes.push({
    url: `https://www.minhadecisaocerta.com.br/comparar-notebook/${duel.slug}`,
    relPath: relPath.replace(/\\/g, '/'),
    priority: '0.80',
    changefreq: 'weekly'
  });
});

// 5. Gerar hubs e Radar de Ofertas /ofertas
writeHtml('fichas-celulares.html', renderHubFichasPage(ctx));
writeHtml('fichas-tvs.html', renderHubTvsPage(ctx));
writeHtml('fichas-bicicletas.html', renderHubBikesPage(ctx));
writeHtml('fichas-lava-e-seca.html', renderHubWashersPage(ctx));
writeHtml('fichas-airfryers.html', renderHubAirFryersPage(ctx));
writeHtml('fichas-geladeiras.html', renderHubFridgesPage(ctx));
writeHtml('fichas-notebooks.html', renderHubNotebooksPage(ctx));
writeHtml('ofertas.html', renderRadarOfertasPage(ctx));

// 6. Salvar manifesto de rotas geradas (usado pelo generate_sitemap.js)
fs.writeFileSync(
  path.join(ROOT, 'data', 'generated-routes.json'),
  JSON.stringify({
    generatedAt: new Date().toISOString(),
    phonesCount: allPhones.length,
    duelsCount: finalDuels.length,
    tvsCount: allTvs.length,
    tvDuelsCount: tvDuelsIndex.length,
    bikesCount: allBikes.length,
    bikeDuelsCount: bikeDuelsIndex.length,
    washersCount: allWashers.length,
    washerDuelsCount: washerDuelsIndex.length,
    airfryersCount: allAirFryers.length,
    airfryerDuelsCount: airfryerDuelsIndex.length,
    fridgesCount: allFridges.length,
    fridgeDuelsCount: fridgeDuelsIndex.length,
    notebooksCount: allNotebooks.length,
    notebookDuelsCount: notebookDuelsIndex.length,
    routes: generatedRoutes
  }, null, 2) + '\n',
  'utf8'
);

// 7. Regenerar sitemap.xml automaticamente
execFileSync(process.execPath, [path.join(ROOT, 'generate_sitemap.js')], { stdio: 'inherit' });

console.log(`\n🚀 Build concluído: ${allPhones.length} celulares + ${allNotebooks.length} notebooks + ${allTvs.length} TVs + ${allBikes.length} bicicletas + ${allWashers.length} lava e seca/lavadoras + ${allAirFryers.length} Air Fryers + ${allFridges.length} geladeiras (${generatedRoutes.length} páginas geradas + hubs + /ofertas).`);
