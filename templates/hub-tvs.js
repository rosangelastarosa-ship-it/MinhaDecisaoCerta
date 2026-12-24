/**
 * Template do Hub / Diretório de Fichas Técnicas de Smart TVs (/fichas-tvs).
 * Com busca instantânea, filtros por marca/painel, agrupamento por marca
 * e índice de todos os 20 duelos estáticos de Smart TVs.
 */
'use strict';

const { SITE_URL, escapeHtml, formatBRL, fmtScore, renderPinterestButton, renderPage } = require('./layout');
const { shortTvName } = require('./ficha-tv');

function renderHubTvsPage(ctx) {
  const { app, allTvs, tvDuelsIndex } = ctx;
  const brandsOrder = ['Samsung', 'LG', 'TCL', 'Philips', 'Philco', 'Hisense', 'AOC', 'SEMP'];
  const presentBrands = brandsOrder.filter(b => allTvs.some(t => t.brand === b));

  const brandSectionsHtml = presentBrands.map(brand => {
    const tvs = allTvs
      .filter(t => t.brand === brand)
      .sort((a, b) => a.price - b.price);

    const cardsHtml = tvs.map(t => {
      const sc = app.computeTvScores(t);
      const flags = [];
      flags.push(t.flags?.is4k ? '4K' : 'Full HD');
      if (t.flags?.isOled) flags.push('OLED');
      else if (t.flags?.isMiniLed) flags.push('QD-Mini LED');
      else if (t.flags?.isQled) flags.push('QLED');
      if (t.flags?.is120hz) flags.push('120/144Hz');
      if (t.flags?.hasAmbilight) flags.push('Ambilight');
      if (t.flags?.hasDolbyVision) flags.push('Dolby Vision');

      return `
        <article class="tpl-mini-card" data-search="${escapeHtml((t.name + ' ' + t.brand + ' ' + t.specs.painel.text + ' ' + t.specs.sistema.text + ' ' + t.tag).toLowerCase())}">
          <span class="tpl-mini-meta">${escapeHtml(brand)} • ${t.year} • Nota <strong>${fmtScore(sc.geral)}/10</strong> · CB <strong>${fmtScore(sc.custoBeneficio)}</strong></span>
          <h3><a href="/tv/${escapeHtml(t.id)}" style="color:inherit;text-decoration:none;">${escapeHtml(t.name)}</a></h3>
          <span class="tpl-mini-meta">${escapeHtml(t.specs.painel.text.split('•')[0].trim())} · ${escapeHtml(t.specs.sistema.text.split('+')[0].trim())}</span>
          <div class="tpl-flags" style="margin-top:2px;">
            ${flags.map(fl => `<span class="tpl-pill tpl-pill-light">${fl}</span>`).join('')}
          </div>
          <span class="tpl-mini-price">${formatBRL(t.price)}</span>
          <div class="tpl-mini-links">
            <a href="/tv/${escapeHtml(t.id)}">📋 Ficha completa →</a>
            <a href="/comparador?cat=tvs&amp;ids=${escapeHtml(t.id)}">⚔️ Comparar</a>
          </div>
        </article>`;
    }).join('');

    return `
      <section class="tpl-section brand-group" id="marca-${brand.toLowerCase()}">
        <h2>📺 Smart TVs ${escapeHtml(brand)} (${tvs.length} ${tvs.length === 1 ? 'ficha técnica' : 'fichas técnicas'})</h2>
        <div class="tpl-cards-grid">${cardsHtml}
        </div>
      </section>`;
  }).join('');

  const duelsHtml = tvDuelsIndex.map(d =>
    `<a class="hub-duel-link" href="/comparar-tv/${escapeHtml(d.slug)}"><span>${escapeHtml(shortTvName(d.a.name))} vs ${escapeHtml(shortTvName(d.b.name))}</span><span>→</span></a>`
  ).join('\n        ');

  const bodyHtml = `
    <nav class="tpl-breadcrumb" aria-label="Breadcrumb">
      <a href="/">Início</a> <span>›</span>
      <a href="/tvs">Smart TVs</a> <span>›</span>
      <span>Fichas Técnicas de TVs</span>
    </nav>

    <section class="tpl-hero-card">
      <span class="tpl-kicker">Catálogo Estruturado MDC • ${allTvs.length} Smart TVs (32" a 75")</span>
      <h1>Fichas Técnicas de Smart TVs (2025–2027)</h1>
      <p class="tpl-hero-sub">Consulte especificações oficiais de TVs 4K, QLED, QNED, QD-Mini LED e OLED, notas transparentes por Imagem, Games, Som e Sistema, e ${tvDuelsIndex.length} comparativos lado a lado prontos.</p>
      <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:14px;">
        <a class="tpl-btn tpl-btn-primary" href="/comparador?cat=tvs">⚖️ Abrir Comparador de TVs</a>
        <a class="tpl-btn tpl-btn-outline" style="background:rgba(255,255,255,0.1);color:#fff;border-color:rgba(255,255,255,0.4);" href="/calculadora-tamanho-tv">📐 Calculadora de Polegadas</a>
        ${renderPinterestButton({
          url: '/fichas-tvs',
          media: '/img/capas/capa-tvs-2026.jpg',
          description: `Fichas Técnicas de ${allTvs.length} Smart TVs (Samsung, LG, TCL, Philips, Philco e Hisense) com notas MDC e ${tvDuelsIndex.length} duelos • Minha Decisão Certa`
        })}
      </div>
    </section>

    <section class="tpl-section">
      <h2>🔎 Filtrar Smart TV rapidamente</h2>
      <input type="search" id="hub-tv-search" class="hub-search" placeholder="Digite marca, polegadas ou painel (ex: TCL C6K, OLED, 50, QLED, Roku, Ambilight, Hisense)..." aria-label="Filtrar fichas de TVs">
      <p id="hub-tv-count" class="tpl-section-sub" style="margin:0;">Exibindo todas as ${allTvs.length} Smart TVs cadastradas.</p>
    </section>

    ${brandSectionsHtml}

    <section class="tpl-section" id="duelos-tvs">
      <h2>⚔️ ${tvDuelsIndex.length} Comparativos Lado a Lado Prontos (Smart TVs)</h2>
      <p class="tpl-section-sub">Duelos completos com placar técnico, veredito e tabela linha a linha</p>
      <div class="hub-duels-list">
        ${duelsHtml}
      </div>
    </section>
  `;

  const inlineScript = `
    (function () {
      var input = document.getElementById('hub-tv-search');
      var countEl = document.getElementById('hub-tv-count');
      if (!input) return;
      var cards = Array.prototype.slice.call(document.querySelectorAll('.tpl-mini-card[data-search]'));
      var groups = Array.prototype.slice.call(document.querySelectorAll('.brand-group'));
      input.addEventListener('input', function () {
        var q = input.value.toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').trim();
        var visible = 0;
        cards.forEach(function (card) {
          var hay = (card.getAttribute('data-search') || '').normalize('NFD').replace(/[\\u0300-\\u036f]/g, '');
          var ok = !q || hay.indexOf(q) !== -1;
          card.style.display = ok ? '' : 'none';
          if (ok) visible++;
        });
        groups.forEach(function (group) {
          var hasAny = Array.prototype.some.call(group.querySelectorAll('.tpl-mini-card[data-search]'), function (c) {
            return c.style.display !== 'none';
          });
          group.style.display = hasAny ? '' : 'none';
        });
        if (countEl) {
          countEl.textContent = q
            ? 'Encontradas ' + visible + ' de ' + cards.length + ' Smart TVs para "' + input.value + '".'
            : 'Exibindo todas as ' + cards.length + ' Smart TVs cadastradas.';
        }
      });
    })();
  `;

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Fichas Técnicas de Smart TVs — Minha Decisão Certa',
      url: `${SITE_URL}/fichas-tvs`,
      description: `Diretório com ${allTvs.length} fichas técnicas oficiais de Smart TVs (Samsung, LG, TCL, Philips, Philco, Hisense, AOC e SEMP) e ${tvDuelsIndex.length} comparativos lado a lado.`
    }
  ];

  return renderPage({
    title: 'Fichas Técnicas de Smart TVs (2025–2027) | Minha Decisão Certa',
    description: `Compare ${allTvs.length} Smart TVs 4K, QLED, Mini LED e OLED por ficha técnica oficial, notas MDC e ${tvDuelsIndex.length} duelos lado a lado no Brasil.`,
    canonicalPath: '/fichas-tvs',
    ogType: 'website',
    ogImage: 'img/capas/capa-tvs-2026.jpg',
    activeNav: 'tvs',
    bodyHtml,
    inlineScript,
    jsonLd
  });
}

module.exports = { renderHubTvsPage };
