/**
 * Template do Hub / Diretório de Fichas Técnicas de Geladeiras (/fichas-geladeiras).
 */
'use strict';

const { SITE_URL, escapeHtml, formatBRL, fmtScore, renderPinterestButton, renderPage } = require('./layout');
const { computeFridgeScores, shortFridgeName } = require('./ficha-geladeira');

function renderHubFridgesPage(ctx) {
  const { allFridges, fridgeDuelsIndex } = ctx;
  const inverterAndPremium = allFridges.filter(fr => fr.flags?.isInverter || fr.flags?.isInverse || fr.flags?.isFrenchDoor || fr.flags?.isSideBySide).sort((a, b) => a.price - b.price);
  const duplexAndCompact = allFridges.filter(fr => !fr.flags?.isInverter && !fr.flags?.isInverse && !fr.flags?.isFrenchDoor && !fr.flags?.isSideBySide).sort((a, b) => a.price - b.price);

  function renderCards(list) {
    return list.map(fr => {
      const sc = computeFridgeScores(fr);
      const flags = [];
      if (fr.flags?.isFrenchDoor) flags.push('French Door');
      else if (fr.flags?.isSideBySide) flags.push('Side by Side');
      else if (fr.flags?.isInverse) flags.push('Inverse');
      else flags.push(fr.flags?.isFrostFree ? 'Frost Free' : 'Cycle Defrost');
      if (fr.flags?.isInverter) flags.push('Inverter');
      if (fr.flags?.isAPlusPlusPlus) flags.push('A+++');
      if (fr.flags?.isBivolt) flags.push('Bivolt');

      return `
        <article class="tpl-mini-card" data-search="${escapeHtml((fr.name + ' ' + fr.brand + ' ' + fr.specs.capacidade.text + ' ' + fr.specs.formato.text + ' ' + fr.specs.motor.text + ' ' + fr.specs.voltagem.text + ' ' + fr.tag).toLowerCase())}">
          <span class="tpl-mini-meta">${escapeHtml(fr.brand)} • ${fr.year} • Nota <strong>${fmtScore(sc.geral)}/10</strong> · CB <strong>${fmtScore(sc.custoBeneficio)}</strong></span>
          <h3><a href="/geladeira/${escapeHtml(fr.id)}" style="color:inherit;text-decoration:none;">${escapeHtml(fr.name)}</a></h3>
          <span class="tpl-mini-meta">${escapeHtml(fr.specs.capacidade.text)}</span>
          <div class="tpl-flags" style="margin-top:2px;">
            ${flags.map(fl => `<span class="tpl-pill tpl-pill-light">${fl}</span>`).join('')}
          </div>
          <span class="tpl-mini-price">${formatBRL(fr.price)}</span>
          <div class="tpl-mini-links">
            <a href="/geladeira/${escapeHtml(fr.id)}">📋 Ficha completa →</a>
            <a href="/calculadora-geladeira">🧮 Calcular litros</a>
          </div>
        </article>`;
    }).join('');
  }

  const duelsHtml = fridgeDuelsIndex.map(d =>
    `<a class="hub-duel-link" href="/comparar-geladeira/${escapeHtml(d.slug)}"><span>${escapeHtml(shortFridgeName(d.a.name))} vs ${escapeHtml(shortFridgeName(d.b.name))}</span><span>→</span></a>`
  ).join('\n        ');

  const bodyHtml = `
    <nav class="tpl-breadcrumb" aria-label="Breadcrumb">
      <a href="/">Início</a> <span>›</span>
      <a href="/geladeiras">Geladeiras</a> <span>›</span>
      <span>Fichas Técnicas</span>
    </nav>

    <section class="tpl-hero-card">
      <span class="tpl-kicker">Catálogo Estruturado MDC • ${allFridges.length} Geladeiras Reais (297L a 590L)</span>
      <h1>Fichas Técnicas de Geladeiras Frost Free, Inverter e Inverse (2026/2027)</h1>
      <p class="tpl-hero-sub">Compare ${allFridges.length} geladeiras de Electrolux, Brastemp, Consul, Panasonic, Midea, Philco e Esmaltec com notas transparentes, consumo A+++ e ${fridgeDuelsIndex.length} duelos prontos.</p>
      <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:14px;">
        <a class="tpl-btn tpl-btn-primary" href="/calculadora-geladeira">🧮 Calculadora de Litragem e Conta de Luz</a>
        <a class="tpl-btn tpl-btn-outline" style="background:rgba(255,255,255,0.1);color:#fff;border-color:rgba(255,255,255,0.4);" href="/artigo-melhor-geladeira-frost-free-370l-450l-2027">📖 Melhor Frost Free 370L–450L</a>
        ${renderPinterestButton({
          url: '/fichas-geladeiras',
          media: '/img/pins/pin_11_mdc_geladeira_ideal.jpg',
          description: `Fichas Técnicas de ${allFridges.length} Geladeiras Frost Free, Inverter, Inverse e French Door (297L a 590L) • Minha Decisão Certa`
        })}
      </div>
    </section>

    <section class="tpl-section">
      <h2>🔎 Filtrar Geladeira</h2>
      <input type="search" id="hub-fr-search" class="hub-search" placeholder="Digite marca, litros ou recurso (ex: Panasonic, Bivolt, Midea, Brastemp, Electrolux, 431L, Inverse, French Door, A+++)..." aria-label="Filtrar fichas de geladeiras">
      <p id="hub-fr-count" class="tpl-section-sub" style="margin:0;">Exibindo todos os ${allFridges.length} modelos cadastrados.</p>
    </section>

    <section class="tpl-section brand-group" id="inverter-inverse-french">
      <h2>⚡ Geladeiras Inverter, Inverse, Side by Side &amp; French Door (${inverterAndPremium.length} fichas técnicas)</h2>
      <p class="tpl-section-sub">Máxima economia na conta de luz (Selo A+++), menor ruído e versões Bivolt e 3 Portas</p>
      <div class="tpl-cards-grid">${renderCards(inverterAndPremium)}
      </div>
    </section>

    <section class="tpl-section brand-group" id="duplex-frost-free">
      <h2>❄️ Geladeiras Duplex Frost Free &amp; Compactas — 297L a 431L (${duplexAndCompact.length} fichas técnicas)</h2>
      <p class="tpl-section-sub">Modelos práticos de Brastemp, Consul, Electrolux e Esmaltec com ótimo custo por litro</p>
      <div class="tpl-cards-grid">${renderCards(duplexAndCompact)}
      </div>
    </section>

    <section class="tpl-section" id="duelos-geladeiras">
      <h2>⚔️ ${fridgeDuelsIndex.length} Comparativos Lado a Lado Prontos (Geladeiras)</h2>
      <p class="tpl-section-sub">Duelos completos com placar técnico, veredito e tabela linha a linha</p>
      <div class="hub-duels-list">
        ${duelsHtml}
      </div>
    </section>
  `;

  const inlineScript = `
    (function () {
      var input = document.getElementById('hub-fr-search');
      var countEl = document.getElementById('hub-fr-count');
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
      name: 'Fichas Técnicas de Geladeiras Frost Free — Minha Decisão Certa',
      url: `${SITE_URL}/fichas-geladeiras`,
      description: `Compare ${allFridges.length} Geladeiras Frost Free, Inverter, Inverse, Side by Side e French Door (297L a 590L) com ${fridgeDuelsIndex.length} duelos prontos.`
    }
  ];

  return renderPage({
    title: 'Fichas Técnicas de Geladeiras Frost Free e Inverter | MDC',
    description: `Compare ${allFridges.length} Geladeiras Frost Free, Inverter, Inverse e French Door (Consul, Brastemp, Electrolux, Panasonic, Midea e Philco) com notas MDC e ${fridgeDuelsIndex.length} duelos.`,
    canonicalPath: '/fichas-geladeiras',
    ogType: 'website',
    ogImage: 'img/pins/pin_11_mdc_geladeira_ideal.jpg',
    activeNav: 'home',
    bodyHtml,
    inlineScript,
    jsonLd
  });
}

module.exports = { renderHubFridgesPage };
