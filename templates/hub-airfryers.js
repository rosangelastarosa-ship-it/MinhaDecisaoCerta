/**
 * Template do Hub / Diretório de Fichas Técnicas de Air Fryers (/fichas-airfryers).
 */
'use strict';

const { SITE_URL, escapeHtml, formatBRL, fmtScore, renderPinterestButton, renderPage } = require('./layout');
const { computeAirFryerScores, shortAirFryerName } = require('./ficha-airfryer');

function renderHubAirFryersPage(ctx) {
  const { allAirFryers, airfryerDuelsIndex } = ctx;
  const ovenAndXL = allAirFryers.filter(af => af.flags?.isOven || af.flags?.isDualBasket || (af.specs.capacidade && af.specs.capacidade.num >= 8)).sort((a, b) => a.price - b.price);
  const baskets = allAirFryers.filter(af => !af.flags?.isOven && !af.flags?.isDualBasket && !(af.specs.capacidade && af.specs.capacidade.num >= 8)).sort((a, b) => a.price - b.price);

  function renderCards(list) {
    return list.map(af => {
      const sc = computeAirFryerScores(af);
      const flags = [];
      if (af.flags?.isOven) flags.push('Forno Oven');
      else if (af.flags?.isDualBasket) flags.push('Cesto Duplo');
      else flags.push('Cesto');
      if (af.flags?.isDigital) flags.push('Digital');
      if (af.flags?.hasWindow) flags.push('Visor');
      if (af.flags?.needs20A) flags.push('20A (127V)');

      return `
        <article class="tpl-mini-card" data-search="${escapeHtml((af.name + ' ' + af.brand + ' ' + af.specs.capacidade.text + ' ' + af.specs.potencia.text + ' ' + af.specs.tipo.text + ' ' + af.tag).toLowerCase())}">
          <span class="tpl-mini-meta">${escapeHtml(af.brand)} • ${af.year} • Nota <strong>${fmtScore(sc.geral)}/10</strong> · CB <strong>${fmtScore(sc.custoBeneficio)}</strong></span>
          <h3><a href="/airfryer/${escapeHtml(af.id)}" style="color:inherit;text-decoration:none;">${escapeHtml(af.name)}</a></h3>
          <span class="tpl-mini-meta">${escapeHtml(af.specs.capacidade.text)} · ${escapeHtml(af.specs.potencia.text)}</span>
          <div class="tpl-flags" style="margin-top:2px;">
            ${flags.map(fl => `<span class="tpl-pill tpl-pill-light">${fl}</span>`).join('')}
          </div>
          <span class="tpl-mini-price">${formatBRL(af.price)}</span>
          <div class="tpl-mini-links">
            <a href="/airfryer/${escapeHtml(af.id)}">📋 Ficha completa →</a>
            <a href="/comparador?cat=airfryers&ids=${escapeHtml(af.id)}">⚖️ Comparar</a>
          </div>
        </article>`;
    }).join('');
  }

  const duelsHtml = airfryerDuelsIndex.map(d =>
    `<a class="hub-duel-link" href="/comparar-airfryer/${escapeHtml(d.slug)}"><span>${escapeHtml(shortAirFryerName(d.a.name))} vs ${escapeHtml(shortAirFryerName(d.b.name))}</span><span>→</span></a>`
  ).join('\n        ');

  const bodyHtml = `
    <nav class="tpl-breadcrumb" aria-label="Breadcrumb">
      <a href="/">Início</a> <span>›</span>
      <a href="/airfryers">Air Fryers</a> <span>›</span>
      <span>Fichas Técnicas</span>
    </nav>

    <section class="tpl-hero-card">
      <span class="tpl-kicker">Catálogo Estruturado MDC • ${allAirFryers.length} Air Fryers Reais (1,4L a 12L)</span>
      <h1>Fichas Técnicas de Air Fryers — Cesto, Dupla e Oven 12L (2026/2027)</h1>
      <p class="tpl-hero-sub">Compare ${allAirFryers.length} Air Fryers de Mondial, Britânia, Philips Walita, Oster, Electrolux, Arno, Midea, Itatiaia e Gaabor com notas transparentes, alerta de tomada 20A e ${airfryerDuelsIndex.length} duelos prontos.</p>
      <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:14px;">
        <a class="tpl-btn tpl-btn-primary" href="/comparador?cat=airfryers">⚖️ Comparador de Air Fryers</a>
        <a class="tpl-btn tpl-btn-outline" style="background:rgba(255,255,255,0.1);color:#fff;border-color:rgba(255,255,255,0.4);" href="/calculadora-airfryer">🧮 Calculadora de Litros e Conta de Luz</a>
        <a class="tpl-btn tpl-btn-outline" style="background:rgba(255,255,255,0.1);color:#fff;border-color:rgba(255,255,255,0.4);" href="/artigo-melhor-air-fryer-oven-12l-e-8l">📖 Guia Oven 12L vs 8L</a>
        ${renderPinterestButton({
          url: '/fichas-airfryers',
          media: '/img/pins/pin_05_mdc_guia_airfryer.jpg',
          description: `Fichas Técnicas de ${allAirFryers.length} Air Fryers (Mondial, Britânia, Philips Walita, Oster, Arno, Midea e Electrolux) • Minha Decisão Certa`
        })}
      </div>
    </section>

    <section class="tpl-section">
      <h2>🔎 Filtrar Air Fryer</h2>
      <input type="search" id="hub-af-search" class="hub-search" placeholder="Digite marca, litros ou recurso (ex: Mondial, Oven 12L, Philips, Arno Dual, visor, 5L, 2000W)..." aria-label="Filtrar fichas de Air Fryers">
      <p id="hub-af-count" class="tpl-section-sub" style="margin:0;">Exibindo todos os ${allAirFryers.length} modelos cadastrados.</p>
    </section>

    <section class="tpl-section brand-group" id="oven-duplas-xl">
      <h2>🍗 Air Fryer Oven 11L–12L, Dupla e Cesto Gigante 8L+ (${ovenAndXL.length} fichas técnicas)</h2>
      <p class="tpl-section-sub">Para famílias grandes, 2 pratos ao mesmo tempo ou substituir o forno convencional</p>
      <div class="tpl-cards-grid">${renderCards(ovenAndXL)}
      </div>
    </section>

    <section class="tpl-section brand-group" id="cesto-tradicional">
      <h2>🍟 Air Fryers de Cesto — 1,4L a 6,2L (${baskets.length} fichas técnicas)</h2>
      <p class="tpl-section-sub">Práticas para lavar, rápidas para o dia a dia e ideais de 1 até 5 pessoas</p>
      <div class="tpl-cards-grid">${renderCards(baskets)}
      </div>
    </section>

    <section class="tpl-section" id="duelos-airfryers">
      <h2>⚔️ ${airfryerDuelsIndex.length} Comparativos Lado a Lado Prontos (Air Fryers)</h2>
      <p class="tpl-section-sub">Duelos completos com placar técnico, veredito e tabela linha a linha</p>
      <div class="hub-duels-list">
        ${duelsHtml}
      </div>
    </section>
  `;

  const inlineScript = `
    (function () {
      var input = document.getElementById('hub-af-search');
      var countEl = document.getElementById('hub-af-count');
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
            ? 'Encontrados ' + visible + ' de ' + cards.length + ' modelos para "' + input.value + '".'
            : 'Exibindo todos os ' + cards.length + ' modelos cadastrados.';
        }
      });
    })();
  `;

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Fichas Técnicas de Air Fryers — Minha Decisão Certa',
      url: `${SITE_URL}/fichas-airfryers`,
      description: `Compare ${allAirFryers.length} Air Fryers (Oven 12L, Dupla 8,3L, Cesto 3,5L a 8,5L) de Mondial, Britânia, Philips Walita, Oster, Arno, Midea e Electrolux com ${airfryerDuelsIndex.length} duelos prontos.`
    }
  ];

  return renderPage({
    title: 'Fichas Técnicas de Air Fryers: Cesto, Dupla e Oven 12L | MDC',
    description: `Compare ${allAirFryers.length} Air Fryers (Mondial, Britânia, Philips Walita, Oster, Arno Dual, Midea e Electrolux) com notas MDC, alerta de tomada 20A e ${airfryerDuelsIndex.length} duelos.`,
    canonicalPath: '/fichas-airfryers',
    ogType: 'website',
    ogImage: 'img/pins/pin_05_mdc_guia_airfryer.jpg',
    activeNav: 'airfryers',
    bodyHtml,
    inlineScript,
    jsonLd
  });
}

module.exports = { renderHubAirFryersPage };
