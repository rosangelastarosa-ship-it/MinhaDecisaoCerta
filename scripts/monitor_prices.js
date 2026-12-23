/**
 * Monitor e Histórico Diário de Preços — Minha Decisão Certa (Fase 3)
 *
 * Funcionalidades:
 *  1. Mantém data/price-history.json (janela rolante de 90 dias, 1 ponto/dia por produto)
 *  2. Consulta preços reais via:
 *     - Shopee Affiliate Open API (quando SHOPEE_APP_ID e SHOPEE_SECRET estão configurados)
 *     - Mercado Livre Search API pública (condition=new, opcionalmente ML_ACCESS_TOKEN)
 *  3. Aplica filtros rigorosos contra acessórios, usados/vitrine e preços fora de banda
 *  4. Nunca inventa pontos históricos: inicializa com a data real da conferência do catálogo
 *  5. Calcula min30d, max30d, avg30d, isLowest30d, dropPctFromMax e dropPctFromAvg
 *  6. Gera data/price-history.js (para o frontend) e data/ofertas-radar.json (para /ofertas e WhatsApp/Telegram)
 *
 * Uso:
 *   node scripts/monitor_prices.js           # consulta APIs (se configuradas/acessíveis) e atualiza histórico
 *   node scripts/monitor_prices.js --seed    # apenas sincroniza catálogo sem chamadas externas de rede
 */
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const CATALOG_PATH = path.join(ROOT, 'data', 'celulares.json');
const HISTORY_JSON_PATH = path.join(ROOT, 'data', 'price-history.json');
const HISTORY_JS_PATH = path.join(ROOT, 'data', 'price-history.js');
const RADAR_JSON_PATH = path.join(ROOT, 'data', 'ofertas-radar.json');

// Carrega .env.local quando existir (desenvolvimento local)
const envPath = path.join(ROOT, '.env.local');
if (fs.existsSync(envPath)) {
  fs.readFileSync(envPath, 'utf8').split('\n').forEach(line => {
    const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
    if (!match) return;
    const key = match[1];
    let value = (match[2] || '').trim();
    if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
    if (!process.env[key]) process.env[key] = value;
  });
}

const SHOPEE_APP_ID = (process.env.SHOPEE_APP_ID || '').trim();
const SHOPEE_SECRET = (process.env.SHOPEE_SECRET || process.env.SHOPEE_APP_SECRET || '').trim();
const ML_ACCESS_TOKEN = (process.env.ML_ACCESS_TOKEN || '').trim();
const SHOPEE_ENDPOINT = 'https://open-api.affiliate.shopee.com.br/graphql';
const RETENTION_DAYS = 90;

const ACCESSORY_WORDS = [
  'capa', 'capinha', 'case', 'pelicula', 'carregador', 'cabo', 'adaptador',
  'suporte', 'fonte', 'fone', 'headset', 'adesivo', 'skin', 'bateria avulsa',
  'display touch', 'tela display', 'touch screen', 'modulo display', 'placa mae',
  'conector', 'gaveta chip', 'lente camera', 'tampa traseira', 'carcaca'
];

const USED_WORDS = [
  'usado', 'usada', 'seminovo', 'semi-novo', 'semi novo', 'recondicionado',
  'refurbished', 'open box', 'vitrine', 'mostruario', 'defeito', 'sucata', 'para pecas'
];

function normalizeText(str) {
  return String(str || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function getTodayBRT(dateObj) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(dateObj || new Date());
}

function round2(n) {
  return Math.round(Number(n) * 100) / 100;
}

function isValidOfferTitle(title, exactModel) {
  const hay = normalizeText(title);
  if (!hay) return false;
  if (ACCESSORY_WORDS.some(w => hay.includes(w))) return false;
  if (USED_WORDS.some(w => new RegExp('\\b' + w + '\\b', 'i').test(hay))) return false;
  if (Array.isArray(exactModel) && exactModel.length > 0) {
    return exactModel.every(m => hay.includes(normalizeText(m)));
  }
  return true;
}

function isPriceSane(price, referencePrice) {
  if (!(price > 0) || !isFinite(price)) return false;
  if (!referencePrice || referencePrice <= 0) return price >= 200;
  return price >= referencePrice * 0.55 && price <= referencePrice * 2.2;
}

async function fetchJsonWithTimeout(url, options, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs || 8000);
  try {
    const res = await fetch(url, Object.assign({}, options, { signal: controller.signal }));
    if (!res.ok) return null;
    return await res.json();
  } catch (e) {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function queryShopeeBestOffer(product) {
  if (!SHOPEE_APP_ID || !SHOPEE_SECRET || !product.shopeeQuery) return null;

  const payload = JSON.stringify({
    query: `query SearchOffers($keyword: String!) {
      productOfferV2(keyword: $keyword, page: 1, limit: 15) {
        nodes {
          productName
          priceMin
          offerLink
        }
      }
    }`,
    variables: { keyword: product.shopeeQuery }
  });

  const timestamp = Math.floor(Date.now() / 1000);
  const signature = crypto
    .createHash('sha256')
    .update(`${SHOPEE_APP_ID}${timestamp}${payload}${SHOPEE_SECRET}`)
    .digest('hex');

  const data = await fetchJsonWithTimeout(SHOPEE_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `SHA256 Credential=${SHOPEE_APP_ID}, Timestamp=${timestamp}, Signature=${signature}`
    },
    body: payload
  }, 8000);

  const nodes = data?.data?.productOfferV2?.nodes || [];
  let best = null;
  for (const node of nodes) {
    if (!isValidOfferTitle(node.productName, product.exactModel)) continue;
    let price = Number(node.priceMin);
    if (price > 100000) price = price / 100;
    if (!isPriceSane(price, product.price)) continue;
    if (!best || price < best.price) {
      best = {
        price: round2(price),
        store: 'Shopee',
        source: 'shopee-api',
        url: node.offerLink || null
      };
    }
  }
  return best;
}

async function queryMercadoLivreBestOffer(product) {
  const query = product.shopeeQuery || product.name;
  if (!query) return null;
  const url = `https://api.mercadolibre.com/sites/MLB/search?q=${encodeURIComponent(query)}&condition=new&limit=15`;
  const headers = { 'Accept': 'application/json', 'User-Agent': 'MinhaDecisaoCerta-PriceMonitor/1.0' };
  if (ML_ACCESS_TOKEN) headers['Authorization'] = `Bearer ${ML_ACCESS_TOKEN}`;

  const data = await fetchJsonWithTimeout(url, { method: 'GET', headers }, 7000);
  const results = data?.results || [];
  let best = null;
  for (const item of results) {
    if (item.condition && item.condition !== 'new') continue;
    if (!isValidOfferTitle(item.title, product.exactModel)) continue;
    const price = Number(item.price);
    if (!isPriceSane(price, product.price)) continue;
    if (!best || price < best.price) {
      best = {
        price: round2(price),
        store: 'Mercado Livre',
        source: 'mercadolivre-api',
        url: item.permalink || null
      };
    }
  }
  return best;
}

/**
 * Recalcula estatísticas de 30 e 90 dias a partir do array de histórico ordenado por data.
 * Função pura (exportada para testes).
 */
function computeHistoryStats(history, todayStr) {
  const sorted = (history || [])
    .filter(pt => pt && pt.date && Number(pt.price) > 0)
    .slice()
    .sort((a, b) => String(a.date).localeCompare(String(b.date)));

  if (sorted.length === 0) {
    return {
      currentPrice: null,
      currentStore: null,
      currentUrl: null,
      lastChecked: null,
      min30d: null,
      max30d: null,
      avg30d: null,
      min90d: null,
      max90d: null,
      isLowest30d: false,
      dropPctFromMax: 0,
      dropPctFromAvg: 0,
      pointsCount: 0
    };
  }

  const refDate = new Date((todayStr || sorted[sorted.length - 1].date) + 'T12:00:00Z');
  const cutoff30 = new Date(refDate.getTime() - 30 * 86400000).toISOString().slice(0, 10);
  const cutoff90 = new Date(refDate.getTime() - RETENTION_DAYS * 86400000).toISOString().slice(0, 10);

  const window90 = sorted.filter(pt => pt.date >= cutoff90);
  const window30 = window90.filter(pt => pt.date >= cutoff30);
  const active30 = window30.length ? window30 : window90;

  const latest = window90[window90.length - 1] || sorted[sorted.length - 1];
  const prices30 = active30.map(pt => Number(pt.price));
  const prices90 = window90.map(pt => Number(pt.price));

  const min30d = round2(Math.min(...prices30));
  const max30d = round2(Math.max(...prices30));
  const avg30d = round2(prices30.reduce((s, v) => s + v, 0) / prices30.length);
  const min90d = round2(Math.min(...prices90));
  const max90d = round2(Math.max(...prices90));

  const currentPrice = round2(latest.price);
  const dropPctFromMax = max30d > 0 ? Math.max(0, Math.round(((max30d - currentPrice) / max30d) * 100)) : 0;
  const dropPctFromAvg = avg30d > 0 ? Math.round(((avg30d - currentPrice) / avg30d) * 100) : 0;
  const isLowest30d = active30.length >= 2 && currentPrice <= min30d && max30d > min30d;

  return {
    currentPrice,
    currentStore: latest.store || null,
    currentUrl: latest.url || null,
    lastChecked: latest.date,
    min30d,
    max30d,
    avg30d,
    min90d,
    max90d,
    isLowest30d,
    dropPctFromMax,
    dropPctFromAvg,
    pointsCount: window90.length
  };
}

/**
 * Insere ou atualiza o ponto diário (YYYY-MM-DD) mantendo retenção de 90 dias.
 * Função pura (exportada para testes).
 */
function upsertDailyPoint(history, point, retentionDays) {
  const maxDays = retentionDays || RETENTION_DAYS;
  const map = new Map();
  (history || []).forEach(pt => {
    if (pt && pt.date && Number(pt.price) > 0) map.set(pt.date, pt);
  });
  if (point && point.date && Number(point.price) > 0) {
    map.set(point.date, {
      date: point.date,
      price: round2(point.price),
      store: point.store || 'Guia MDC',
      source: point.source || 'referencia',
      ...(point.url ? { url: point.url } : {})
    });
  }
  const all = Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date));
  if (all.length === 0) return [];
  const newestDate = new Date(all[all.length - 1].date + 'T12:00:00Z');
  const cutoff = new Date(newestDate.getTime() - maxDays * 86400000).toISOString().slice(0, 10);
  return all.filter(pt => pt.date >= cutoff);
}

function buildRadarDeals(historyDb, catalogPhones) {
  const byId = new Map((catalogPhones || []).map(p => [p.id, p]));
  const items = [];
  Object.keys(historyDb.products || {}).forEach(id => {
    const rec = historyDb.products[id];
    const phone = byId.get(id);
    if (!phone || !rec || !(rec.currentPrice > 0)) return;
    items.push({
      id,
      name: phone.name,
      brand: phone.brand,
      tag: phone.tag,
      price: rec.currentPrice,
      referencePrice: phone.price,
      store: rec.currentStore || phone.store,
      url: rec.currentUrl || null,
      lastChecked: rec.lastChecked,
      min30d: rec.min30d,
      max30d: rec.max30d,
      avg30d: rec.avg30d,
      isLowest30d: rec.isLowest30d,
      dropPctFromMax: rec.dropPctFromMax,
      dropPctFromAvg: rec.dropPctFromAvg,
      pointsCount: rec.pointsCount
    });
  });

  // Ordena priorizando: menor preço 30d -> maior queda % -> menor preço
  items.sort((a, b) => {
    if (b.isLowest30d !== a.isLowest30d) return b.isLowest30d ? 1 : -1;
    if (b.dropPctFromMax !== a.dropPctFromMax) return b.dropPctFromMax - a.dropPctFromMax;
    if (b.dropPctFromAvg !== a.dropPctFromAvg) return b.dropPctFromAvg - a.dropPctFromAvg;
    return a.price - b.price;
  });

  return {
    updatedAt: historyDb.updatedAt,
    totalMonitored: items.length,
    lowest30dCount: items.filter(x => x.isLowest30d).length,
    deals: items
  };
}

function writeHistoryBundle(historyDb) {
  const js = [
    '/* AUTO-GERADO por scripts/monitor_prices.js a partir de data/price-history.json. */',
    '(function (root) {',
    '  var DATA = ' + JSON.stringify(historyDb, null, 2) + ';',
    '  if (typeof module !== "undefined" && module.exports) {',
    '    module.exports = DATA;',
    '  }',
    '  if (root) {',
    '    root.MDC_PRICE_HISTORY = DATA;',
    '  }',
    '})(typeof window !== "undefined" ? window : (typeof global !== "undefined" ? global : this));',
    ''
  ].join('\n');
  fs.writeFileSync(HISTORY_JS_PATH, js, 'utf8');
}

async function runMonitor(opts) {
  const seedOnly = !!(opts && opts.seedOnly);
  const today = getTodayBRT();
  const catalog = JSON.parse(fs.readFileSync(CATALOG_PATH, 'utf8'));
  const phones = catalog.phones || [];

  let db = { updatedAt: new Date().toISOString(), retentionDays: RETENTION_DAYS, products: {} };
  if (fs.existsSync(HISTORY_JSON_PATH)) {
    try {
      const existing = JSON.parse(fs.readFileSync(HISTORY_JSON_PATH, 'utf8'));
      if (existing && existing.products) db = existing;
    } catch (e) {}
  }

  let liveUpdated = 0;
  let seededCount = 0;

  for (const phone of phones) {
    const existingRec = db.products[phone.id] || { history: [] };
    let history = Array.isArray(existingRec.history) ? existingRec.history.slice() : [];

    let liveOffer = null;
    if (!seedOnly) {
      const candidates = [];
      const sp = await queryShopeeBestOffer(phone);
      if (sp) candidates.push(sp);
      const ml = await queryMercadoLivreBestOffer(phone);
      if (ml) candidates.push(ml);
      if (candidates.length > 0) {
        candidates.sort((a, b) => a.price - b.price);
        liveOffer = candidates[0];
      }
    }

    if (liveOffer) {
      history = upsertDailyPoint(history, {
        date: today,
        price: liveOffer.price,
        store: liveOffer.store,
        source: liveOffer.source,
        url: liveOffer.url
      }, RETENTION_DAYS);
      liveUpdated++;
    } else if (history.length === 0) {
      // Primeiro registro honesto: preço de referência conferido no catálogo
      history = upsertDailyPoint(history, {
        date: today,
        price: phone.price,
        store: phone.store || 'Guia MDC',
        source: 'referencia'
      }, RETENTION_DAYS);
      seededCount++;
    }

    const stats = computeHistoryStats(history, today);
    db.products[phone.id] = Object.assign({
      name: phone.name,
      brand: phone.brand,
      category: phone.cat || 'celulares',
      referencePrice: phone.price
    }, stats, { history });
  }

  db.updatedAt = new Date().toISOString();
  db.retentionDays = RETENTION_DAYS;

  fs.writeFileSync(HISTORY_JSON_PATH, JSON.stringify(db, null, 2) + '\n', 'utf8');
  writeHistoryBundle(db);

  const radar = buildRadarDeals(db, phones);
  fs.writeFileSync(RADAR_JSON_PATH, JSON.stringify(radar, null, 2) + '\n', 'utf8');

  console.log(`✅ Monitor de preços concluído (${today}): ${phones.length} modelos rastreados | ${liveUpdated} ofertas ao vivo | ${seededCount} referências iniciais.`);
  return { db, radar, liveUpdated, seededCount };
}

if (require.main === module) {
  const seedOnly = process.argv.includes('--seed');
  runMonitor({ seedOnly }).catch(err => {
    console.error('Erro no monitor de preços:', err);
    process.exit(1);
  });
}

module.exports = {
  isValidOfferTitle,
  isPriceSane,
  computeHistoryStats,
  upsertDailyPoint,
  buildRadarDeals,
  runMonitor
};
