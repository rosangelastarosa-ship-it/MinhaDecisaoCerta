/**
 * Template do Hub / Diretório de Fichas Técnicas de Lava e Seca e Lavadoras (/fichas-lava-e-seca).
 */
'use strict';

const { SITE_URL, escapeHtml, formatBRL, fmtScore, renderPinterestButton, renderPage } = require('./layout');
const { computeWasherScores, shortWasherName } = require('./ficha-lavadora');

function renderHubWashersPage(ctx) {
  const { allWashers, washerDuelsIndex } = ctx;
  const lavaESeca = allWashers.filter(w => w.flags?.isLavaESeca).sort((a, b) => a.price - b.price);
  const topLoad = allWashers.filter(w => !w.flags?.isLavaESeca).sort((a, b) => a.price - b.price);

  function renderCards(list) {
    return list.map(w => {
      const sc = computeWasherScores(w);
      const flags = [];
      flags.push(w.flags?.isLavaESeca ? 'Lava e Seca' : 'Top Load');
      if (w.flags?.isInverter) flags.push('Inverter');
      if (w.flags?.hasVapor) flags.push('Vapor');
      if (w.flags?.hasWifi) flags.push('Wi-Fi');
      if (w.flags?.cestoInox) flags.push('Cesto Inox');

      return `
        <article class="tpl-mini-card" data-search="${escapeHtml((w.name + ' ' + w.brand + ' ' + w.specs.capacidade.text + ' ' + w.specs.motor.text + ' ' + w.specs.tecnologia.text + ' ' + w.tag).toLowerCase())}">
          <span class="tpl-mini-meta">${escapeHtml(w.brand)} • ${w.year} • Nota <strong>${fmtScore(sc.geral)}/10</strong> · CB <strong>${fmtScore(sc.custoBeneficio)}</strong></span>
          <h3><a href="/lavadora/${escapeHtml(w.id)}" style="color:inherit;text-decoration:none;">${escapeHtml(w.name)}</a></h3>
          <span class="tpl-mini-meta">${escapeHtml(w.specs.capacidade.text)}</span>
          <div class="tpl-flags" style="margin-top:2px;">
            ${flags.map(fl => `<span class="tpl-pill tpl-pill-light">${fl}</span>`).join('')}
          </div>
          <span class="tpl-mini-price">${formatBRL(w.price)}</span>
          <div class="tpl-mini-links">
            <a href="/lavadora/${escapeHtml(w.id)}">📋 Ficha completa →</a>
            <a href="/calculadora-lavadora">🧮 Calcular kg</a>
          </div>
        </article>`;
    }).join('');
  }

  const duelsHtml = washerDuelsIndex.map(d =>
    `<a class="hub-duel-link" href="/comparar-lavadora/${escapeHtml(d.slug)}"><span>${escapeHtml(shortWasherName(d.a.name))} vs ${escapeHtml(shortWasherName(d.b.name))}</span><span>→</span></a>`
  ).join('\n        ');

  const bodyHtml = `
    <nav class="tpl-breadcrumb" aria-label="Breadcrumb">
      <a href="/">Início</a> <span>›</span>
      <a href="/maquinas-de-lavar">Máquinas de Lavar &amp; Lava e Seca</a> <span>›</span>
      <span>Fichas Técnicas</span>
    </nav>

    <section class="tpl-hero-card">
      <span class="tpl-kicker">Catálogo Estruturado MDC • ${lavaESeca.length} Lava e Seca + ${topLoad.length} Lavadoras</span>
      <h1>Fichas Técnicas de Lava e Seca e Máquinas de Lavar (2026/2027)</h1>
      <p class="tpl-hero-sub">Compare Lava e Seca Front Load (LG VC4, Samsung Ecobubble, Midea HealthGuard, Philco Inverter) e lavadoras de 11kg a 17kg (Brastemp, Electrolux, Consul, Panasonic) com notas transparentes e ${washerDuelsIndex.length} duelos prontos.</p>
      <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:14px;">
        <a class="tpl-btn tpl-btn-primary" href="/calculadora-lavadora">🧮 Calculadora de kg e Conta de Luz</a>
        <a class="tpl-btn tpl-btn-outline" style="background:rgba(255,255,255,0.1);color:#fff;border-color:rgba(255,255,255,0.4);" href="/artigo-lava-e-seca-vale-a-pena-2027">📖 Lava e Seca Vale a Pena?</a>
        ${renderPinterestButton({
          url: '/fichas-lava-e-seca',
          media: '/img/capas/capa-lava-e-seca-2027.jpg',
          description: `Fichas Técnicas de ${allWashers.length} Lava e Seca e Máquinas de Lavar (LG, Samsung, Midea, Brastemp, Electrolux e Panasonic) • Minha Decisão Certa`
        })}
      </div>
    </section>

    <section class="tpl-section">
      <h2>🔎 Filtrar Lava e Seca ou Lavadora</h2>
      <input type="search" id="hub-washer-search" class="hub-search" placeholder="Digite marca, kg ou recurso (ex: LG VC4, Samsung, Midea, 15kg, inverter, vapor, ciclone, inox)..." aria-label="Filtrar fichas de lavadoras">
      <p id="hub-washer-count" class="tpl-section-sub" style="margin:0;">Exibindo todos os ${allWashers.length} modelos cadastrados.</p>
    </section>

    <section class="tpl-section brand-group" id="lava-e-seca">
      <h2>🔥 Lava e Seca Front Load (${lavaESeca.length} fichas técnicas)</h2>
      <p class="tpl-section-sub">Motor Inverter/Direct Drive, economia de água e roupas secas mesmo sem varal</p>
      <div class="tpl-cards-grid">${renderCards(lavaESeca)}
      </div>
    </section>

    <section class="tpl-section brand-group" id="lavadoras-automaticas">
      <h2>🧺 Lavadoras Automáticas Top Load — 11 kg a 17 kg (${topLoad.length} fichas técnicas)</h2>
      <p class="tpl-section-sub">Maior capacidade por real investido para quem tem varal e lava edredons grandes</p>
      <div class="tpl-cards-grid">${renderCards(topLoad)}
      </div>
    </section>

    <section class="tpl-section" id="duelos-lavadoras">
      <h2>⚔️ ${washerDuelsIndex.length} Comparativos Lado a Lado Prontos (Lava e Seca &amp; Lavadoras)</h2>
      <p class="tpl-section-sub">Duelos completos com placar técnico, veredito e tabela linha a linha</p>
      <div class="hub-duels-list">
        ${duelsHtml}
      </div>
    </section>
  `;

  const inlineScript = `
    (function () {
      var input = document.getElementById('hub-washer-search');
      var countEl = document.getElementById('hub-washer-count');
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
      name: 'Fichas Técnicas de Lava e Seca e Máquinas de Lavar — Minha Decisão Certa',
      url: `${SITE_URL}/fichas-lava-e-seca`,
      description: `Compare ${lavaESeca.length} Lava e Seca Front Load e ${topLoad.length} lavadoras automáticas (LG, Samsung, Midea, Brastemp, Electrolux, Consul e Panasonic) com ${washerDuelsIndex.length} duelos prontos.`
    }
  ];

  return renderPage({
    title: 'Fichas Técnicas de Lava e Seca e Lavadoras (2026/2027) | MDC',
    description: `Compare ${allWashers.length} modelos de Lava e Seca (LG VC4, Samsung Ecobubble, Midea HealthGuard) e lavadoras 11kg–17kg com notas MDC e ${washerDuelsIndex.length} duelos.`,
    canonicalPath: '/fichas-lava-e-seca',
    ogType: 'website',
    ogImage: 'img/capas/capa-lava-e-seca-2027.jpg',
    activeNav: 'home',
    bodyHtml,
    inlineScript,
    jsonLd
  });
}

module.exports = { renderHubWashersPage };
