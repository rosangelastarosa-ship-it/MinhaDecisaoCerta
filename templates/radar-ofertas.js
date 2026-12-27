/**
 * Template da página /ofertas (Radar de Ofertas & Quedas de Preço MDC).
 * Cruzamento automático entre o histórico diário de preços (data/price-history.json)
 * e o catálogo de 40 celulares, respeitando:
 * - Menor preço desde o início real do monitoramento (com data e nº de coletas comparáveis)
 * - Para 1 única coleta: exibe apenas o preço coletado
 * - Referências de mercado: identificadas separadamente e excluídas de médias e mínimos
 * - Preserva a URL (/ofertas) e todos os links de afiliado.
 */
'use strict';

const { SITE_URL, escapeHtml, formatBRL, fmtScore, renderPinterestButton, renderPage } = require('./layout');
const { fmtBrDate } = require('./price-chart');

function fmtShortDate(isoDate) {
  if (!isoDate || isoDate.length < 10) return isoDate || '';
  return isoDate.slice(8, 10) + '/' + isoDate.slice(5, 7);
}

function renderRadarOfertasPage(ctx) {
  const { app, allPhones, priceHistoryDb } = ctx;
  const productsMap = (priceHistoryDb && priceHistoryDb.products) || {};
  const updatedDate = (priceHistoryDb && priceHistoryDb.updatedAt)
    ? priceHistoryDb.updatedAt.slice(0, 10)
    : new Date().toISOString().slice(0, 10);
  const updatedBr = fmtBrDate(updatedDate);

  let globalStartDate = null;

  const items = allPhones.map(p => {
    const rec = productsMap[p.id] || {
      currentPrice: p.price,
      currentStore: p.store || 'Referência de mercado',
      currentSource: 'referencia',
      currentUrl: null,
      lastChecked: updatedDate,
      isReferenceOnly: true,
      comparableCount: 0,
      monitoringStartDate: null,
      minObserved: null,
      minObservedDate: null,
      maxObserved: null,
      avgObserved: null,
      isLowestObserved: false,
      dropPctFromMax: 0,
      pointsCount: 0
    };
    if (rec.monitoringStartDate && (!globalStartDate || rec.monitoringStartDate < globalStartDate)) {
      globalStartDate = rec.monitoringStartDate;
    }
    const sc = app.computePhoneScores(p, rec.currentPrice);
    return { phone: p, rec, sc };
  });

  const globalStartBr = globalStartDate ? fmtBrDate(globalStartDate) : updatedBr;

  // Ordena por: menor preço monitorado (2+ coletas) -> maior queda % -> coletas comparáveis -> Custo-Benefício
  items.sort((a, b) => {
    if (b.rec.isLowestObserved !== a.rec.isLowestObserved) return b.rec.isLowestObserved ? 1 : -1;
    if (b.rec.dropPctFromMax !== a.rec.dropPctFromMax) return b.rec.dropPctFromMax - a.rec.dropPctFromMax;
    const aRef = Boolean(a.rec.isReferenceOnly || Number(a.rec.comparableCount || 0) === 0);
    const bRef = Boolean(b.rec.isReferenceOnly || Number(b.rec.comparableCount || 0) === 0);
    if (aRef !== bRef) return aRef ? 1 : -1;
    return b.sc.custoBeneficio - a.sc.custoBeneficio;
  });

  const lowestCount = items.filter(x => x.rec.isLowestObserved && Number(x.rec.comparableCount || 0) >= 2).length;
  const comparableModelsCount = items.filter(x => !x.rec.isReferenceOnly && Number(x.rec.comparableCount || 0) > 0).length;
  const referenceOnlyCount = items.length - comparableModelsCount;

  const cardsHtml = items.map(({ phone: p, rec, sc }) => {
    const compCount = Number(rec.comparableCount || 0);
    const isRefOnly = Boolean(rec.isReferenceOnly || compCount === 0);
    const lastBr = fmtBrDate(rec.lastChecked || updatedDate);
    const startBr = rec.monitoringStartDate ? fmtBrDate(rec.monitoringStartDate) : '';
    const minDateBr = rec.minObservedDate ? fmtBrDate(rec.minObservedDate) : '';

    let badge = `<span class="ph-badge cb">🏆 CB ${fmtScore(sc.custoBeneficio)}/10</span>`;
    let priceMetaHtml = '';
    let shareHighlight = `⭐ Nota MDC ${fmtScore(sc.geral)}/10 · Custo-Benefício ${fmtScore(sc.custoBeneficio)}/10`;

    if (isRefOnly) {
      badge = '<span class="ph-badge monitor">📌 Referência de mercado</span>';
      priceMetaHtml = `Referência de mercado (${escapeHtml(rec.currentStore || p.store)}) · em ${escapeHtml(lastBr)} · sem coleta comparável`;
      shareHighlight = `📌 Referência de mercado em ${lastBr} (excluída de médias e mínimos)`;
    } else if (compCount === 1) {
      badge = '<span class="ph-badge monitor">📍 1 coleta comparável</span>';
      priceMetaHtml = `Preço coletado (${escapeHtml(rec.currentStore || p.store)}) · em ${escapeHtml(lastBr)} · 1 coleta comparável`;
      shareHighlight = `📍 Preço coletado em ${lastBr} (1 coleta comparável)`;
    } else {
      if (rec.isLowestObserved) {
        badge = `<span class="ph-badge lowest">🔥 Menor preço desde ${escapeHtml(fmtShortDate(rec.monitoringStartDate))}${rec.dropPctFromMax > 0 ? ` (-${rec.dropPctFromMax}%)` : ''}</span>`;
        shareHighlight = `📉 Menor preço desde ${startBr} (em ${minDateBr}, ${compCount} coletas comparáveis)!`;
      } else if (rec.dropPctFromMax >= 5) {
        badge = `<span class="ph-badge drop">📉 -${rec.dropPctFromMax}% da máxima monitorada</span>`;
      }
      priceMetaHtml = `${escapeHtml(rec.currentStore || p.store)} (${escapeHtml(lastBr)}) · Menor desde ${escapeHtml(fmtShortDate(rec.monitoringStartDate))}: ${formatBRL(rec.minObserved)} (em ${escapeHtml(fmtShortDate(rec.minObservedDate))}, ${compCount} coletas) · Média: ${formatBRL(rec.avgObserved)}`;
    }

    const shareMsg = [
      `🔥 ${p.name}`,
      isRefOnly
        ? `💰 Referência de mercado: ${formatBRL(rec.currentPrice)}`
        : `💰 ${formatBRL(rec.currentPrice)} (${rec.currentStore || p.store})`,
      shareHighlight,
      `📱 ${p.specs.tela.text} | 🔋 ${p.specs.bateria.text}`,
      `👉 Ficha e histórico: ${SITE_URL}/celular/${p.id}`
    ].join('\n');

    const buyBtn = rec.currentUrl
      ? `<a class="tpl-btn tpl-btn-primary tpl-btn-sm" href="${escapeHtml(rec.currentUrl)}" target="_blank" rel="nofollow sponsored noopener noreferrer">Ver oferta ↗</a>`
      : '';

    return `
      <article class="tpl-mini-card radar-card"
        data-brand="${escapeHtml(p.brand)}"
        data-price="${rec.currentPrice}"
        data-cb="${sc.custoBeneficio}"
        data-drop="${rec.dropPctFromMax || 0}"
        data-lowest="${rec.isLowestObserved ? '1' : '0'}"
        data-refonly="${isRefOnly ? '1' : '0'}"
        data-search="${escapeHtml((p.name + ' ' + p.brand + ' ' + p.tag + ' ' + p.specs.processador.text).toLowerCase())}">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
          ${badge}
          <span class="tpl-mini-meta">Nota ${fmtScore(sc.geral)}/10</span>
        </div>
        <h3><a href="/celular/${escapeHtml(p.id)}" style="color:inherit;text-decoration:none;">${escapeHtml(p.name)}</a></h3>
        <span class="tpl-mini-meta">${escapeHtml(p.tag)}</span>
        <div style="margin:4px 0;">
          <span class="tpl-mini-price">${formatBRL(rec.currentPrice)}</span>
          <div class="tpl-mini-meta">${priceMetaHtml}</div>
        </div>
        <div class="tpl-mini-links" style="gap:6px;">
          ${buyBtn}
          <a class="tpl-btn tpl-btn-outline tpl-btn-sm" href="/celular/${escapeHtml(p.id)}#historico-preco">📈 Histórico</a>
          <button type="button" class="tpl-btn tpl-btn-outline tpl-btn-sm radar-copy-btn" data-copy="${escapeHtml(shareMsg)}">📋 Copiar post</button>
          ${renderPinterestButton({
            url: `/celular/${p.id}`,
            media: p.img || '/img/pins/pin_03_mdc_top5_celulares.jpg',
            description: `${p.name} — ${isRefOnly ? 'referência de mercado' : 'preço coletado'} ${formatBRL(rec.currentPrice)} (${rec.currentStore || p.store}) · Nota ${fmtScore(sc.geral)}/10 • Minha Decisão Certa`,
            label: 'Salvar',
            small: true
          })}
        </div>
      </article>`;
  }).join('');

  const bodyHtml = `
    <nav class="tpl-breadcrumb" aria-label="Breadcrumb">
      <a href="/">Início</a> <span>›</span>
      <a href="/celulares">Celulares</a> <span>›</span>
      <span>Radar de Ofertas</span>
    </nav>

    <section class="tpl-hero-card">
      <span class="tpl-kicker">🔥 Radar Diário MDC • Atualizado em ${escapeHtml(updatedBr)}</span>
      <h1>Radar de Ofertas e Histórico Real de Preços de Celulares</h1>
      <p class="tpl-hero-sub">Acompanhamos diariamente os <strong>${items.length} celulares mais buscados do Brasil</strong> desde <strong>${escapeHtml(globalStartBr)}</strong>. Exibimos o menor preço desde o início real do monitoramento com data e número de coletas comparáveis; referências de mercado são identificadas separadamente e excluídas de médias e mínimos.</p>
      <div class="tpl-flags">
        <span class="tpl-pill">📡 ${comparableModelsCount} com coletas comparáveis</span>
        <span class="tpl-pill">🔥 ${lowestCount} no menor preço desde ${escapeHtml(globalStartBr)}</span>
        <span class="tpl-pill">📌 ${referenceOnlyCount} em referência de mercado</span>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:16px;">
        <a class="tpl-btn tpl-btn-primary" href="/comparador">⚖️ Comparar modelos lado a lado</a>
        ${renderPinterestButton({
          url: '/ofertas',
          media: '/img/pins/pin_03_mdc_top5_celulares.jpg',
          description: `Radar de Ofertas MDC: ${items.length} celulares acompanhados diariamente desde ${globalStartBr} com histórico real de coletas • Minha Decisão Certa`
        })}
        <a class="tpl-btn tpl-btn-outline" style="background:rgba(255,255,255,0.1);color:#fff;border-color:rgba(255,255,255,0.4);" href="/fichas-celulares">📋 Ver todas as fichas</a>
      </div>
    </section>

    <section class="tpl-section">
      <h2>🔎 Filtrar ofertas monitoradas</h2>
      <div class="radar-filters">
        <input type="search" id="radar-search" class="hub-search" style="margin:0;" placeholder="Buscar modelo (ex: Galaxy A57, POCO X8, iPhone 16e, Edge 60)..." aria-label="Buscar oferta">
        <select id="radar-brand" class="radar-select" aria-label="Filtrar por marca">
          <option value="all">Todas as marcas</option>
          <option value="Samsung">Samsung</option>
          <option value="Xiaomi">Xiaomi / POCO</option>
          <option value="Motorola">Motorola</option>
          <option value="Apple">Apple</option>
        </select>
        <select id="radar-price" class="radar-select" aria-label="Filtrar por preço máximo">
          <option value="all">Qualquer preço</option>
          <option value="1200">Até R$ 1.200</option>
          <option value="2000">Até R$ 2.000</option>
          <option value="3500">Até R$ 3.500</option>
        </select>
        <select id="radar-sort" class="radar-select" aria-label="Ordenar ofertas">
          <option value="best">🔥 Melhores oportunidades</option>
          <option value="cb">🏆 Maior Custo-Benefício</option>
          <option value="priceAsc">💰 Menor Preço</option>
          <option value="drop">📉 Maior Queda %</option>
        </select>
      </div>
      <p id="radar-status" class="tpl-section-sub" style="margin:10px 0 0;">Exibindo ${items.length} celulares (${comparableModelsCount} com coletas comparáveis desde ${escapeHtml(globalStartBr)} e ${referenceOnlyCount} em referência de mercado). Use "📋 Copiar post" para compartilhar no WhatsApp ou Telegram.</p>
    </section>

    <section class="tpl-section">
      <div class="tpl-cards-grid" id="radar-grid">${cardsHtml}
      </div>
    </section>
  `;

  const inlineScript = `
    (function () {
      var search = document.getElementById('radar-search');
      var brand = document.getElementById('radar-brand');
      var price = document.getElementById('radar-price');
      var sort = document.getElementById('radar-sort');
      var grid = document.getElementById('radar-grid');
      var status = document.getElementById('radar-status');
      if (!grid) return;

      var cards = Array.prototype.slice.call(grid.querySelectorAll('.radar-card'));

      function apply() {
        var q = (search.value || '').toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').trim();
        var b = brand.value || 'all';
        var maxP = price.value === 'all' ? Infinity : Number(price.value);
        var mode = sort.value || 'best';

        var visible = cards.filter(function (c) {
          var cbBrand = c.getAttribute('data-brand');
          var cbPrice = Number(c.getAttribute('data-price'));
          var hay = (c.getAttribute('data-search') || '').normalize('NFD').replace(/[\\u0300-\\u036f]/g, '');
          var ok = (b === 'all' || cbBrand === b) && cbPrice <= maxP && (!q || hay.indexOf(q) !== -1);
          c.style.display = ok ? '' : 'none';
          return ok;
        });

        visible.sort(function (a, bEl) {
          var pa = Number(a.getAttribute('data-price')), pb = Number(bEl.getAttribute('data-price'));
          var cba = Number(a.getAttribute('data-cb')), cbb = Number(bEl.getAttribute('data-cb'));
          var da = Number(a.getAttribute('data-drop')), db = Number(bEl.getAttribute('data-drop'));
          var la = Number(a.getAttribute('data-lowest')), lb = Number(bEl.getAttribute('data-lowest'));
          var ra = Number(a.getAttribute('data-refonly')), rb = Number(bEl.getAttribute('data-refonly'));
          if (mode === 'priceAsc') return pa - pb;
          if (mode === 'cb') return cbb - cba || pa - pb;
          if (mode === 'drop') return db - da || cbb - cba;
          return (lb - la) || (db - da) || (ra - rb) || (cbb - cba);
        });

        visible.forEach(function (c) { grid.appendChild(c); });
        if (status) status.textContent = 'Mostrando ' + visible.length + ' de ' + cards.length + ' celulares acompanhados.';
      }

      [search, brand, price, sort].forEach(function (el) {
        if (el) {
          el.addEventListener('input', apply);
          el.addEventListener('change', apply);
        }
      });

      grid.addEventListener('click', function (ev) {
        var btn = ev.target && ev.target.closest ? ev.target.closest('.radar-copy-btn') : null;
        if (!btn) return;
        var text = btn.getAttribute('data-copy') || '';
        function ok() {
          var prev = btn.textContent;
          btn.textContent = '✓ Copiado!';
          setTimeout(function () { btn.textContent = prev; }, 2200);
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(ok, ok);
        } else {
          ok();
        }
      });
    })();
  `;

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Radar de Ofertas e Histórico Real de Preços de Celulares | Minha Decisão Certa',
      url: `${SITE_URL}/ofertas`,
      dateModified: updatedDate,
      description: `Monitoramento diário de preços de ${items.length} celulares no Brasil desde ${globalStartBr}, exibindo menor preço observado por coletas comparáveis e identificando referências de mercado separadamente.`
    }
  ];

  return renderPage({
    title: 'Radar de Ofertas de Celulares (2026): Histórico Real de Preços | MDC',
    description: `Acompanhe os preços coletados de ${items.length} celulares Samsung, Xiaomi, Motorola e Apple desde ${globalStartBr}, com menor preço real por coletas comparáveis e referências de mercado separadas.`,
    canonicalPath: '/ofertas',
    ogType: 'website',
    activeNav: 'ofertas',
    jsonLd,
    bodyHtml,
    inlineScript
  });
}

module.exports = { renderRadarOfertasPage };
