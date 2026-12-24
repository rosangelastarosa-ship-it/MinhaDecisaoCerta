/**
 * Template do Hub / Diretório de Fichas Técnicas de Bicicletas (/fichas-bicicletas).
 * Com busca instantânea, agrupamento por faixa/marca, calculadora de quadro e 15 duelos prontos.
 */
'use strict';

const { SITE_URL, escapeHtml, formatBRL, fmtScore, renderPinterestButton, renderPage } = require('./layout');
const { computeBikeScores, shortBikeName } = require('./ficha-bicicleta');

function renderHubBikesPage(ctx) {
  const { allBikes, bikeDuelsIndex } = ctx;
  const brandsOrder = ['Caloi', 'Oggi', 'KSW', 'Colli', 'KGT', 'GT Sprint', 'Vega', 'Ultra Bikes'];
  const presentBrands = brandsOrder.filter(b => allBikes.some(x => x.brand === b));

  const brandSectionsHtml = presentBrands.map(brand => {
    const bikes = allBikes.filter(x => x.brand === brand).sort((a, b) => a.price - b.price);
    const cardsHtml = bikes.map(b => {
      const sc = computeBikeScores(b);
      const flags = [];
      if (b.flags?.isEletrica) flags.push('⚡ Elétrica');
      else if (b.flags?.isAro29) flags.push('Aro 29');
      else flags.push(b.specs.aro.text.split('(')[0].trim());
      if (b.flags?.isAluminio) flags.push('Alumínio');
      if (b.flags?.hasHidraulico) flags.push('Hidráulico');
      if (b.flags?.hasShimano) flags.push('Shimano');

      return `
        <article class="tpl-mini-card" data-search="${escapeHtml((b.name + ' ' + b.brand + ' ' + b.specs.quadro.text + ' ' + b.specs.marchas.text + ' ' + b.specs.freios.text + ' ' + b.tag).toLowerCase())}">
          <span class="tpl-mini-meta">${escapeHtml(brand)} • ${b.year} • Nota <strong>${fmtScore(sc.geral)}/10</strong> · CB <strong>${fmtScore(sc.custoBeneficio)}</strong></span>
          <h3><a href="/bicicleta/${escapeHtml(b.id)}" style="color:inherit;text-decoration:none;">${escapeHtml(b.name)}</a></h3>
          <span class="tpl-mini-meta">${escapeHtml(b.specs.marchas.text.split('(')[0].trim())} · ${escapeHtml(b.specs.freios.text.split('(')[0].trim())}</span>
          <div class="tpl-flags" style="margin-top:2px;">
            ${flags.map(fl => `<span class="tpl-pill tpl-pill-light">${fl}</span>`).join('')}
          </div>
          <span class="tpl-mini-price">${formatBRL(b.price)}</span>
          <div class="tpl-mini-links">
            <a href="/bicicleta/${escapeHtml(b.id)}">📋 Ficha completa →</a>
            <a href="/calculadora-bicicleta">📏 Ver quadro ideal</a>
          </div>
        </article>`;
    }).join('');

    return `
      <section class="tpl-section brand-group" id="marca-${brand.toLowerCase().replace(/\s+/g, '-')}">
        <h2>🚲 Bicicletas ${escapeHtml(brand)} (${bikes.length} ${bikes.length === 1 ? 'ficha' : 'fichas'})</h2>
        <div class="tpl-cards-grid">${cardsHtml}
        </div>
      </section>`;
  }).join('');

  const duelsHtml = bikeDuelsIndex.map(d =>
    `<a class="hub-duel-link" href="/comparar-bicicleta/${escapeHtml(d.slug)}"><span>${escapeHtml(shortBikeName(d.a.name))} vs ${escapeHtml(shortBikeName(d.b.name))}</span><span>→</span></a>`
  ).join('\n        ');

  const bodyHtml = `
    <nav class="tpl-breadcrumb" aria-label="Breadcrumb">
      <a href="/">Início</a> <span>›</span>
      <a href="/bicicletas">Bicicletas</a> <span>›</span>
      <span>Fichas Técnicas de Bicicletas</span>
    </nav>

    <section class="tpl-hero-card">
      <span class="tpl-kicker">Catálogo Estruturado MDC • ${allBikes.length} Bicicletas (Aro 24, 26, 29 e Elétrica)</span>
      <h1>Fichas Técnicas de Bicicletas (2026/2027)</h1>
      <p class="tpl-hero-sub">Compare bicicletas Aro 29, MTB, urbanas e elétricas (Caloi, Oggi, KSW, Colli, KGT e mais) com notas transparentes de Quadro, Câmbio, Freios e Custo-Benefício + ${bikeDuelsIndex.length} duelos prontos.</p>
      <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:14px;">
        <a class="tpl-btn tpl-btn-primary" href="/calculadora-bicicleta">📏 Calculadora de Tamanho de Quadro</a>
        <a class="tpl-btn tpl-btn-outline" style="background:rgba(255,255,255,0.1);color:#fff;border-color:rgba(255,255,255,0.4);" href="/bicicletas">🚴 Guia Completo de Bicicletas</a>
        ${renderPinterestButton({
          url: '/fichas-bicicletas',
          media: '/img/oggi_hacker.png',
          description: `Fichas Técnicas de ${allBikes.length} Bicicletas (Caloi, Oggi, KSW, Colli e Elétrica) com notas MDC e ${bikeDuelsIndex.length} comparativos • Minha Decisão Certa`
        })}
      </div>
    </section>

    <section class="tpl-section">
      <h2>🔎 Filtrar bicicleta rapidamente</h2>
      <input type="search" id="hub-bike-search" class="hub-search" placeholder="Digite marca, aro ou recurso (ex: Oggi, Caloi, hidráulico, Shimano, aro 29, elétrica, KSW)..." aria-label="Filtrar fichas de bicicletas">
      <p id="hub-bike-count" class="tpl-section-sub" style="margin:0;">Exibindo todas as ${allBikes.length} bicicletas cadastradas.</p>
    </section>

    ${brandSectionsHtml}

    <section class="tpl-section" id="duelos-bicicletas">
      <h2>⚔️ ${bikeDuelsIndex.length} Comparativos Lado a Lado Prontos (Bicicletas)</h2>
      <p class="tpl-section-sub">Duelos diretos com placar técnico, veredito e tabela linha a linha</p>
      <div class="hub-duels-list">
        ${duelsHtml}
      </div>
    </section>
  `;

  const inlineScript = `
    (function () {
      var input = document.getElementById('hub-bike-search');
      var countEl = document.getElementById('hub-bike-count');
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
            ? 'Encontradas ' + visible + ' de ' + cards.length + ' bicicletas para "' + input.value + '".'
            : 'Exibindo todas as ' + cards.length + ' bicicletas cadastradas.';
        }
      });
    })();
  `;

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Fichas Técnicas de Bicicletas — Minha Decisão Certa',
      url: `${SITE_URL}/fichas-bicicletas`,
      description: `Diretório com ${allBikes.length} fichas técnicas de bicicletas (Aro 24, 26, 29 e Elétrica) e ${bikeDuelsIndex.length} comparativos lado a lado.`
    }
  ];

  return renderPage({
    title: 'Fichas Técnicas de Bicicletas Aro 29, MTB e Elétricas | MDC',
    description: `Compare ${allBikes.length} bicicletas (Caloi, Oggi, KSW, Colli e mais) por ficha técnica, freio hidráulico, câmbio Shimano e ${bikeDuelsIndex.length} duelos no Brasil.`,
    canonicalPath: '/fichas-bicicletas',
    ogType: 'website',
    ogImage: 'img/oggi_hacker.png',
    activeNav: 'home',
    bodyHtml,
    inlineScript,
    jsonLd
  });
}

module.exports = { renderHubBikesPage };
