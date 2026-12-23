/**
 * Template da página /ofertas (Radar de Ofertas & Quedas de Preço MDC).
 * Cruzamento automático entre o histórico diário de preços (data/price-history.json)
 * e o catálogo de 40 celulares, com filtros e botão de copiar post pronto para
 * WhatsApp/Telegram.
 */
'use strict';

const { SITE_URL, escapeHtml, formatBRL, fmtScore, renderPinterestButton, renderPage } = require('./layout');

function renderRadarOfertasPage(ctx) {
  const { app, allPhones, priceHistoryDb } = ctx;
  const productsMap = (priceHistoryDb && priceHistoryDb.products) || {};
  const updatedDate = (priceHistoryDb && priceHistoryDb.updatedAt)
    ? priceHistoryDb.updatedAt.slice(0, 10)
    : new Date().toISOString().slice(0, 10);

  const items = allPhones.map(p => {
    const rec = productsMap[p.id] || {
      currentPrice: p.price,
      currentStore: p.store,
      currentUrl: null,
      lastChecked: updatedDate,
      min30d: p.price,
      max30d: p.price,
      avg30d: p.price,
      isLowest30d: false,
      dropPctFromMax: 0,
      pointsCount: 1
    };
    const sc = app.computePhoneScores(p, rec.currentPrice);
    return { phone: p, rec, sc };
  });

  // Ordena por: menor preço 30d -> maior queda % -> maior Custo-Benefício
  items.sort((a, b) => {
    if (b.rec.isLowest30d !== a.rec.isLowest30d) return b.rec.isLowest30d ? 1 : -1;
    if (b.rec.dropPctFromMax !== a.rec.dropPctFromMax) return b.rec.dropPctFromMax - a.rec.dropPctFromMax;
    return b.sc.custoBeneficio - a.sc.custoBeneficio;
  });

  const lowestCount = items.filter(x => x.rec.isLowest30d).length;

  const cardsHtml = items.map(({ phone: p, rec, sc }) => {
    const badge = rec.isLowest30d
      ? `<span class="ph-badge lowest">🔥 Menor preço 30d${rec.dropPctFromMax > 0 ? ` (-${rec.dropPctFromMax}%)` : ''}</span>`
      : (rec.dropPctFromMax >= 5
        ? `<span class="ph-badge drop">📉 -${rec.dropPctFromMax}% da máxima</span>`
        : `<span class="ph-badge cb">🏆 CB ${fmtScore(sc.custoBeneficio)}/10</span>`);

    const shareMsg = [
      `🔥 ${p.name}`,
      `💰 ${formatBRL(rec.currentPrice)} (${rec.currentStore || p.store})`,
      rec.isLowest30d ? `📉 Menor preço nos últimos 30 dias!` : `⭐ Nota MDC ${fmtScore(sc.geral)}/10 · Custo-Benefício ${fmtScore(sc.custoBeneficio)}/10`,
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
        data-drop="${rec.dropPctFromMax}"
        data-lowest="${rec.isLowest30d ? '1' : '0'}"
        data-search="${escapeHtml((p.name + ' ' + p.brand + ' ' + p.tag + ' ' + p.specs.processador.text).toLowerCase())}">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
          ${badge}
          <span class="tpl-mini-meta">Nota ${fmtScore(sc.geral)}/10</span>
        </div>
        <h3><a href="/celular/${escapeHtml(p.id)}" style="color:inherit;text-decoration:none;">${escapeHtml(p.name)}</a></h3>
        <span class="tpl-mini-meta">${escapeHtml(p.tag)}</span>
        <div style="margin:4px 0;">
          <span class="tpl-mini-price">${formatBRL(rec.currentPrice)}</span>
          <div class="tpl-mini-meta">${escapeHtml(rec.currentStore || p.store)} · Mín 30d: ${formatBRL(rec.min30d)} · Média: ${formatBRL(rec.avg30d)}</div>
        </div>
        <div class="tpl-mini-links" style="gap:6px;">
          ${buyBtn}
          <a class="tpl-btn tpl-btn-outline tpl-btn-sm" href="/celular/${escapeHtml(p.id)}#historico-preco">📈 Histórico</a>
          <button type="button" class="tpl-btn tpl-btn-outline tpl-btn-sm radar-copy-btn" data-copy="${escapeHtml(shareMsg)}">📋 Copiar post</button>
          ${renderPinterestButton({
            url: `/celular/${p.id}`,
            media: p.img || '/img/pins/pin_03_mdc_top5_celulares.jpg',
            description: `${p.name} por ${formatBRL(rec.currentPrice)} (${rec.currentStore || p.store}) — Nota ${fmtScore(sc.geral)}/10 • Minha Decisão Certa`,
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
      <span class="tpl-kicker">🔥 Radar Diário MDC • Atualizado em ${escapeHtml(updatedDate)}</span>
      <h1>Radar de Ofertas e Menores Preços de Celulares</h1>
      <p class="tpl-hero-sub">Monitoramos diariamente os <strong>${items.length} celulares mais buscados do Brasil</strong> para destacar quedas reais de preço, menor valor dos últimos 30 dias e melhor custo-benefício — sem desconto maquiado.</p>
      <div class="tpl-flags">
        <span class="tpl-pill">📡 ${items.length} modelos monitorados</span>
        <span class="tpl-pill">🔥 ${lowestCount} no menor preço em 30 dias</span>
        <span class="tpl-pill">🔄 Varredura diária automática</span>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:16px;">
        <a class="tpl-btn tpl-btn-primary" href="/comparador">⚖️ Comparar modelos lado a lado</a>
        ${renderPinterestButton({
          url: '/ofertas',
          media: '/img/pins/pin_03_mdc_top5_celulares.jpg',
          description: `Radar de Ofertas MDC: ${items.length} celulares monitorados diariamente com preços reais e histórico de 90 dias • Minha Decisão Certa`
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
      <p id="radar-status" class="tpl-section-sub" style="margin:10px 0 0;">Exibindo ${items.length} celulares monitorados. Use "📋 Copiar post" para compartilhar qualquer oferta no WhatsApp ou Telegram.</p>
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
          if (mode === 'priceAsc') return pa - pb;
          if (mode === 'cb') return cbb - cba || pa - pb;
          if (mode === 'drop') return db - da || cbb - cba;
          return (lb - la) || (db - da) || (cbb - cba);
        });

        visible.forEach(function (c) { grid.appendChild(c); });
        if (status) status.textContent = 'Mostrando ' + visible.length + ' de ' + cards.length + ' celulares monitorados.';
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
      name: 'Radar de Ofertas e Menores Preços de Celulares | Minha Decisão Certa',
      url: `${SITE_URL}/ofertas`,
      description: 'Monitoramento diário de preços dos 40 celulares mais buscados no Brasil com histórico de 30 e 90 dias.'
    }
  ];

  return renderPage({
    title: 'Radar de Ofertas de Celulares (2026): Histórico e Menor Preço 30d | MDC',
    description: 'Acompanhe o radar diário de preços de 40 celulares Samsung, Xiaomi, Motorola e Apple com histórico de 30/90 dias e selo de menor preço real.',
    canonicalPath: '/ofertas',
    ogType: 'website',
    activeNav: 'ofertas',
    jsonLd,
    bodyHtml,
    inlineScript
  });
}

module.exports = { renderRadarOfertasPage };
