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

const HARD_ACCESSORY_WORDS = [
  'capa', 'capinha', 'case', 'pelicula', 'peliculas', 'adaptador', 'headset',
  'adesivo', 'skin', 'bateria avulsa', 'display touch', 'tela display',
  'touch screen', 'modulo display', 'placa mae', 'conector', 'gaveta chip',
  'lente camera', 'tampa traseira', 'carcaca', 'vidro traseiro', 'aro frame',
  'fone de ouvido', 'cabo usb', 'cabo tipo c', 'suporte veicular', 'suporte de mesa',
  'tripe', 'ring light', 'protetor de lente', 'protetor camera', 'pelicula 3d',
  'tela frontal', 'lcd display', 'touch display', 'bateria original para'
];

const PREFIX_ACCESSORY_REGEX = /^(capa|capinha|case|pelicula|carregador|cabo|adaptador|suporte|fonte|fone|headset|kit\s+capa|kit\s+pelicula|combo\s+capa|protetor|tela|display|bateria|tampa|placa|conector|lente|vidro)\b/i;

const FOR_ACCESSORY_REGEX = /\b(carregador|fonte|cabo|fone|suporte|tela|display|bateria|capa|capinha|pelicula|tampa|vidro)\s+(para|p\/|compat[ií]vel|original\s+para)\b/i;

const USED_WORDS = [
  'usado', 'usada', 'seminovo', 'semi-novo', 'semi novo', 'recondicionado',
  'refurbished', 'open box', 'vitrine', 'mostruario', 'defeito', 'sucata', 'para pecas',
  'reembalado', 'outlet'
];

const VARIANT_SUFFIXES = ['ultra', 'pro', 'max', 'plus', 'fe', 'mini', 'neo', 'fusion', 'lite', 'air', 'turbo', 'edge', 'slim'];

function normalizeText(str) {
  return String(str || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
}

function escapeRegex(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function hasWord(hay, phrase) {
  return new RegExp('(?:^|[^a-z0-9])' + escapeRegex(phrase) + '(?:$|[^a-z0-9])', 'i').test(hay);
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

function hasVariantCollision(hay, exactModel) {
  if (!Array.isArray(exactModel) || exactModel.length === 0) return false;
  const joinedModel = normalizeText(exactModel.join(' '));

  // Se o modelo exato pede 5G, rejeita anúncio explicitamente 4G
  if (hasWord(joinedModel, '5g') && hasWord(hay, '4g') && !hasWord(hay, '5g')) {
    return true;
  }

  for (const rawToken of exactModel) {
    const token = normalizeText(rawToken);
    if (!token || token === '5g' || token === '4g') continue;

    // 1. Impede sufixo colado no número do modelo (ex: iphone 16 vs iphone 16e, note 14 vs note 14s/14c, a56 vs a56s)
    const gluedRegex = new RegExp('(?:^|[^a-z0-9])' + escapeRegex(token) + '(?:e|s|c|t|\\+)(?:$|[^a-z0-9])', 'i');
    if (gluedRegex.test(hay)) return true;

    // 2. Impede variante imediatamente após o token do modelo (ex: "iphone 15 pro", "galaxy s25 ultra", "note 14 pro", "x8 pro max")
    const forbidden = VARIANT_SUFFIXES.filter(v => !hasWord(joinedModel, v));
    if (forbidden.length > 0) {
      const suffixRegex = new RegExp(
        '(?:^|[^a-z0-9])' + escapeRegex(token) + '\\s*(?:5g\\s*)?(?:' + forbidden.join('|') + '|\\+)(?:$|[^a-z0-9])',
        'i'
      );
      if (suffixRegex.test(hay)) return true;
    }
  }
  return false;
}

function isValidOfferTitle(title, exactModel) {
  const hay = normalizeText(title);
  if (!hay) return false;
  if (PREFIX_ACCESSORY_REGEX.test(hay)) return false;
  if (FOR_ACCESSORY_REGEX.test(hay)) return false;
  if (HARD_ACCESSORY_WORDS.some(w => hasWord(hay, w))) return false;
  if (USED_WORDS.some(w => hasWord(hay, w))) return false;
  if (Array.isArray(exactModel) && exactModel.length > 0) {
    const allMatch = exactModel.every(m => {
      const normM = normalizeText(m);
      return hasWord(hay, normM) || hay.includes(normM);
    });
    if (!allMatch) return false;
    if (hasVariantCollision(hay, exactModel)) return false;
  }
  return true;
}

function isPriceSane(price, referencePrice) {
  if (!(price > 0) || !isFinite(price)) return false;
  if (!referencePrice || referencePrice <= 0) return price >= 200;
  return price >= referencePrice * 0.55 && price <= referencePrice * 1.55;
}

function buildShopeeQueries(product) {
  const queries = [];
  const add = (q, sortType) => {
    const clean = String(q || '').replace(/\s+/g, ' ').trim();
    if (!clean) return;
    const key = clean.toLowerCase() + '|' + sortType;
    if (!queries.some(x => (x.keyword.toLowerCase() + '|' + x.sortType) === key)) {
      queries.push({ keyword: clean, sortType });
    }
  };

  const base = String(product.shopeeQuery || product.name || '')
    .replace(/\b(smartphone|celular)\b/gi, '')
    .replace(/\b(64gb|128gb|256gb|512gb|1tb|nfc)\b/gi, '')
    .replace(/[()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const shortNoBrand = base
    .replace(/^(samsung|xiaomi|motorola|apple)\s+/i, '')
    .trim();

  // 1. Consulta com "Celular ..." (ou "Apple iPhone ...") evita que os 50 mais vendidos sejam só capinhas/películas
  if (/^iphone\b/i.test(shortNoBrand)) {
    add('Celular Apple ' + shortNoBrand, 2);
    add('Apple ' + shortNoBrand, 1);
  } else {
    add('Celular ' + base, 2);
    add('Smartphone ' + base, 1);
  }

  // 3. Fallback curto sem marca (captura títulos enxutos como "Celular Galaxy A56 256GB")
  const shorter = shortNoBrand.replace(/\b5g\b/gi, '').replace(/\s+/g, ' ').trim();
  if (shorter && !/^iphone\b/i.test(shorter) && !(product.exactModel || []).includes('5g')) {
    add('Celular ' + shorter, 2);
  }

  return queries;
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

let lastShopeeCallAt = 0;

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

async function fetchShopeeNodes(keyword, sortType, limit) {
  const maxAttempts = 3;
  let lastError = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    // Pacing educado (~1.35s entre chamadas) evita throttle error [10000] da Shopee Affiliate API
    const waitMs = Math.max(0, 1350 - (Date.now() - lastShopeeCallAt));
    if (waitMs > 0) await sleep(waitMs);
    lastShopeeCallAt = Date.now();

    const payload = JSON.stringify({
      query: `query SearchOffers($keyword: String!, $sortType: Int, $limit: Int) {
        productOfferV2(keyword: $keyword, page: 1, limit: $limit, sortType: $sortType) {
          nodes {
            productName
            priceMin
            sales
            ratingStar
            offerLink
          }
        }
      }`,
      variables: { keyword, sortType: sortType || 2, limit: limit || 50 }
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
    }, 10000);

    const errMsg = data?.errors?.[0]?.message || null;
    const nodes = data?.data?.productOfferV2?.nodes || [];

    if (!errMsg && data) {
      return { nodes, error: null };
    }

    lastError = errMsg || 'timeout/network';
    // Backoff progressivo em erro transitório / rate limit (error [10000])
    if (attempt < maxAttempts) {
      await sleep(2200 * attempt);
    }
  }

  return { nodes: [], error: lastError };
}

async function queryShopeeBestOffer(product) {
  if (!SHOPEE_APP_ID || !SHOPEE_SECRET || !product.shopeeQuery) return null;

  const queries = buildShopeeQueries(product);
  const validOffers = [];
  let totalNodes = 0;
  let titleRej = 0;
  let priceRej = 0;
  let lastError = null;
  let sampleTitle = '';

  for (const q of queries) {
    const { nodes, error } = await fetchShopeeNodes(q.keyword, q.sortType, 50);
    if (error) lastError = error;
    totalNodes += nodes.length;

    for (const node of nodes) {
      if (!sampleTitle && node.productName) sampleTitle = node.productName.slice(0, 70);
      if (!isValidOfferTitle(node.productName, product.exactModel)) {
        titleRej++;
        continue;
      }
      let price = Number(node.priceMin);
      if (price > 100000) price = price / 100;
      if (!isPriceSane(price, product.price)) {
        priceRej++;
        continue;
      }
      validOffers.push({
        price: round2(price),
        sales: Number(node.sales) || 0,
        store: 'Shopee',
        source: 'shopee-api',
        url: node.offerLink || null,
        matchedTitle: node.productName
      });
    }

    // Já encontrou oferta válida com vendas reais na consulta principal: não precisa gastar mais requisições
    if (validOffers.some(o => o.sales > 0)) break;
  }

  if (validOffers.length === 0) {
    console.log(`[Shopee MISS] ${product.id} | nodes=${totalNodes} titleRej=${titleRej} priceRej=${priceRej}${lastError ? ' err=' + lastError : ''}${sampleTitle ? ' ex="' + sampleTitle + '"' : ''}`);
    return null;
  }

  // Prioriza ofertas com vendas reais (evita anúncios fantasma/inflados) e pega o menor preço
  const withSales = validOffers.filter(o => o.sales > 0);
  const pool = withSales.length > 0 ? withSales : validOffers;
  pool.sort((a, b) => a.price - b.price);
  const best = pool[0];
  console.log(`[Shopee LIVE] ${product.id} | R$ ${best.price} (vendas=${best.sales}, cand=${validOffers.length}) | "${(best.matchedTitle || '').slice(0, 65)}"`);
  return {
    price: best.price,
    store: best.store,
    source: best.source,
    url: best.url
  };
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
 * Identifica se um ponto do histórico é uma coleta real comparável (exclui referências de mercado).
 */
function isComparablePoint(pt) {
  if (!pt || !pt.date || !(Number(pt.price) > 0)) return false;
  const src = String(pt.source || '').trim().toLowerCase();
  return Boolean(src) && src !== 'referencia';
}

/**
 * Recalcula estatísticas reais desde o início do monitoramento usando apenas coletas comparáveis.
 * Referências de mercado (source === 'referencia') são identificadas separadamente e excluídas
 * de médias, mínimos e máximos. Para 1 única coleta, retorna apenas o preço coletado (sem min/avg/max).
 * Função pura (exportada para testes).
 */
function computeHistoryStats(history, todayStr) {
  const sorted = (history || [])
    .filter(pt => pt && pt.date && Number(pt.price) > 0)
    .slice()
    .sort((a, b) => String(a.date).localeCompare(String(b.date)));

  const empty = {
    currentPrice: null,
    currentStore: null,
    currentSource: null,
    currentUrl: null,
    lastChecked: null,
    isReferenceOnly: false,
    comparableCount: 0,
    monitoringStartDate: null,
    minObserved: null,
    minObservedDate: null,
    maxObserved: null,
    avgObserved: null,
    min30d: null,
    max30d: null,
    avg30d: null,
    min90d: null,
    max90d: null,
    isLowestObserved: false,
    isLowest30d: false,
    dropPctFromMax: 0,
    dropPctFromAvg: 0,
    pointsCount: 0,
    referenceDate: null
  };

  if (sorted.length === 0) return empty;

  const refDate = new Date((todayStr || sorted[sorted.length - 1].date) + 'T12:00:00Z');
  const cutoff90 = new Date(refDate.getTime() - RETENTION_DAYS * 86400000).toISOString().slice(0, 10);
  const window90 = sorted.filter(pt => pt.date >= cutoff90);
  const activePool = window90.length ? window90 : sorted;

  const comparable = activePool.filter(isComparablePoint);
  const references = activePool.filter(pt => !isComparablePoint(pt));
  const latestRef = references.length ? references[references.length - 1] : null;

  // Caso 1: apenas referência de mercado (nenhuma coleta comparável ainda)
  if (comparable.length === 0) {
    return Object.assign({}, empty, {
      currentPrice: latestRef ? round2(latestRef.price) : null,
      currentStore: (latestRef && latestRef.store) || 'Referência de mercado',
      currentSource: 'referencia',
      currentUrl: null,
      lastChecked: latestRef ? latestRef.date : null,
      isReferenceOnly: true,
      comparableCount: 0,
      pointsCount: 0,
      referenceDate: latestRef ? latestRef.date : null
    });
  }

  const latest = comparable[comparable.length - 1];
  const currentPrice = round2(latest.price);
  const monitoringStartDate = comparable[0].date;

  // Caso 2: uma única coleta comparável -> exibe apenas o preço coletado (sem min/média/máx)
  if (comparable.length === 1) {
    return Object.assign({}, empty, {
      currentPrice,
      currentStore: latest.store || null,
      currentSource: latest.source || null,
      currentUrl: latest.url || null,
      lastChecked: latest.date,
      isReferenceOnly: false,
      comparableCount: 1,
      monitoringStartDate,
      pointsCount: 1,
      referenceDate: latestRef ? latestRef.date : null
    });
  }

  // Caso 3: 2+ coletas comparáveis -> calcula menor, média e maior desde o início real do monitoramento
  const prices = comparable.map(pt => round2(pt.price));
  const minObserved = round2(Math.min(...prices));
  const maxObserved = round2(Math.max(...prices));
  const avgObserved = round2(prices.reduce((s, v) => s + v, 0) / prices.length);

  let minObservedDate = comparable[0].date;
  for (const pt of comparable) {
    if (round2(pt.price) <= minObserved) {
      minObservedDate = pt.date;
    }
  }

  const dropPctFromMax = maxObserved > 0 ? Math.max(0, Math.round(((maxObserved - currentPrice) / maxObserved) * 100)) : 0;
  const dropPctFromAvg = avgObserved > 0 ? Math.round(((avgObserved - currentPrice) / avgObserved) * 100) : 0;
  const isLowestObserved = currentPrice <= minObserved && maxObserved > minObserved;

  return {
    currentPrice,
    currentStore: latest.store || null,
    currentSource: latest.source || null,
    currentUrl: latest.url || null,
    lastChecked: latest.date,
    isReferenceOnly: false,
    comparableCount: comparable.length,
    monitoringStartDate,
    minObserved,
    minObservedDate,
    maxObserved,
    avgObserved,
    min30d: minObserved,
    max30d: maxObserved,
    avg30d: avgObserved,
    min90d: minObserved,
    max90d: maxObserved,
    isLowestObserved,
    isLowest30d: isLowestObserved,
    dropPctFromMax,
    dropPctFromAvg,
    pointsCount: comparable.length,
    referenceDate: latestRef ? latestRef.date : null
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
  let globalStartDate = null;

  Object.keys(historyDb.products || {}).forEach(id => {
    const rec = historyDb.products[id];
    const phone = byId.get(id);
    if (!phone || !rec || !(rec.currentPrice > 0)) return;
    if (rec.monitoringStartDate && (!globalStartDate || rec.monitoringStartDate < globalStartDate)) {
      globalStartDate = rec.monitoringStartDate;
    }
    items.push({
      id,
      name: phone.name,
      brand: phone.brand,
      tag: phone.tag,
      price: rec.currentPrice,
      referencePrice: phone.price,
      store: rec.currentStore || phone.store,
      source: rec.currentSource || (rec.isReferenceOnly ? 'referencia' : null),
      url: rec.currentUrl || null,
      lastChecked: rec.lastChecked,
      isReferenceOnly: Boolean(rec.isReferenceOnly),
      comparableCount: Number(rec.comparableCount || 0),
      monitoringStartDate: rec.monitoringStartDate || null,
      minObserved: rec.minObserved != null ? rec.minObserved : null,
      minObservedDate: rec.minObservedDate || null,
      maxObserved: rec.maxObserved != null ? rec.maxObserved : null,
      avgObserved: rec.avgObserved != null ? rec.avgObserved : null,
      min30d: rec.min30d != null ? rec.min30d : null,
      max30d: rec.max30d != null ? rec.max30d : null,
      avg30d: rec.avg30d != null ? rec.avg30d : null,
      isLowestObserved: Boolean(rec.isLowestObserved),
      isLowest30d: Boolean(rec.isLowest30d),
      dropPctFromMax: Number(rec.dropPctFromMax || 0),
      dropPctFromAvg: Number(rec.dropPctFromAvg || 0),
      pointsCount: Number(rec.pointsCount || 0)
    });
  });

  // Ordena priorizando: menor preço observado (2+ coletas) -> maior queda % -> coletas comparáveis -> referência
  items.sort((a, b) => {
    if (b.isLowestObserved !== a.isLowestObserved) return b.isLowestObserved ? 1 : -1;
    if (b.dropPctFromMax !== a.dropPctFromMax) return b.dropPctFromMax - a.dropPctFromMax;
    if (a.isReferenceOnly !== b.isReferenceOnly) return a.isReferenceOnly ? 1 : -1;
    if (b.comparableCount !== a.comparableCount) return b.comparableCount - a.comparableCount;
    return a.price - b.price;
  });

  const lowestObservedCount = items.filter(x => x.isLowestObserved).length;
  const comparableModelsCount = items.filter(x => !x.isReferenceOnly && x.comparableCount > 0).length;
  const referenceOnlyCount = items.filter(x => x.isReferenceOnly).length;

  return {
    updatedAt: historyDb.updatedAt,
    monitoringStartDate: globalStartDate,
    totalMonitored: items.length,
    comparableModelsCount,
    referenceOnlyCount,
    lowestObservedCount,
    lowest30dCount: lowestObservedCount,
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
  isComparablePoint,
  buildShopeeQueries,
  computeHistoryStats,
  upsertDailyPoint,
  buildRadarDeals,
  runMonitor
};
