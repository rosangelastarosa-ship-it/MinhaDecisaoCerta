/**
 * Template do Hub / Diretório de Fichas Técnicas (/fichas-celulares).
 * Equivalente à central de fichas técnicas do TudoCelular, com busca instantânea,
 * agrupamento por marca e índice de todos os duelos estáticos gerados.
 */
'use strict';

const { SITE_URL, escapeHtml, formatBRL, fmtScore, renderPinterestButton, renderPage } = require('./layout');
const { shortName } = require('./ficha-celular');

function renderHubFichasPage(ctx) {
  const { app, allPhones, duelsIndex } = ctx;
  const brands = ['Samsung', 'Xiaomi', 'Motorola', 'Apple'];

  const brandSectionsHtml = brands.map(brand => {
    const phones = allPhones
      .filter(p => p.brand === brand)
      .sort((a, b) => app.computePhoneScores(b).custoBeneficio - app.computePhoneScores(a).custoBeneficio);

    const cardsHtml = phones.map(p => {
      const sc = app.computePhoneScores(p);
      const flags = [];
      if (p.flags && p.flags.has5g) flags.push('5G');
      if (p.flags && p.flags.hasIp68) flags.push('IP67/68');
      if (p.flags && p.flags.hasOled) flags.push('AMOLED');
      if (p.flags && p.flags.has120hz) flags.push('120Hz');
      return `
        <article class="tpl-mini-card" data-search="${escapeHtml((p.name + ' ' + p.brand + ' ' + p.specs.processador.text + ' ' + p.tag).toLowerCase())}">
          <span class="tpl-mini-meta">${escapeHtml(brand)} • ${p.year} • Nota <strong>${fmtScore(sc.geral)}/10</strong> · CB <strong>${fmtScore(sc.custoBeneficio)}</strong></span>
          <h3><a href="/celular/${escapeHtml(p.id)}" style="color:inherit;text-decoration:none;">${escapeHtml(p.name)}</a></h3>
          <span class="tpl-mini-meta">${escapeHtml(p.specs.tela.text.split('•')[0].trim())} · ${escapeHtml(p.specs.bateria.text.split('(')[0].trim())}</span>
          <div class="tpl-flags" style="margin-top:2px;">
            ${flags.map(fl => `<span class="tpl-pill tpl-pill-light">${fl}</span>`).join('')}
          </div>
          <span class="tpl-mini-price">${formatBRL(p.price)}</span>
          <div class="tpl-mini-links">
            <a href="/celular/${escapeHtml(p.id)}">📋 Ficha completa →</a>
            <a href="/comparador?cat=celulares&amp;ids=${escapeHtml(p.id)}">⚔️ Comparar</a>
          </div>
        </article>`;
    }).join('');

    return `
      <section class="tpl-section brand-group" id="marca-${brand.toLowerCase()}">
        <h2>📱 Celulares ${escapeHtml(brand)} (${phones.length} fichas técnicas)</h2>
        <div class="tpl-cards-grid">${cardsHtml}
        </div>
      </section>`;
  }).join('');

  const duelsHtml = duelsIndex.map(d =>
    `<a class="hub-duel-link" href="/comparar/${escapeHtml(d.slug)}"><span>${escapeHtml(shortName(d.a.name))} vs ${escapeHtml(shortName(d.b.name))}</span><span>→</span></a>`
  ).join('\n        ');

  const bodyHtml = `
    <nav class="tpl-breadcrumb" aria-label="Breadcrumb">
      <a href="/">Início</a> <span>›</span>
      <a href="/celulares">Celulares</a> <span>›</span>
      <span>Fichas Técnicas</span>
    </nav>

    <section class="tpl-hero-card">
      <span class="tpl-kicker">Catálogo Estruturado MDC • ${allPhones.length} Modelos</span>
      <h1>Fichas Técnicas de Celulares (2024–2026)</h1>
      <p class="tpl-hero-sub">Consulte especificações oficiais, notas transparentes por quesito (Tela, Desempenho, Câmera, Bateria e Custo-Benefício) e ${duelsIndex.length} comparativos lado a lado prontos para consulta.</p>
      <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:14px;">
        <a class="tpl-btn tpl-btn-primary" href="/comparador">⚖️ Abrir Comparador com Filtros</a>
        ${renderPinterestButton({
          url: '/fichas-celulares',
          media: '/img/pins/pin_03_mdc_top5_celulares.jpg',
          description: `Fichas Técnicas de ${allPhones.length} Celulares (2024–2026) com notas transparentes e ${duelsIndex.length} comparativos • Minha Decisão Certa`
        })}
        ${brands.map(b => `<a class="tpl-btn tpl-btn-outline" style="background:rgba(255,255,255,0.1);color:#fff;border-color:rgba(255,255,255,0.35);" href="#marca-${b.toLowerCase()}">${b}</a>`).join('')}
      </div>
    </section>

    <section class="tpl-section">
      <h2>🔎 Filtrar ficha técnica rapidamente</h2>
      <input type="search" id="hub-search" class="hub-search" placeholder="Digite o modelo ou processador (ex: Galaxy A57, iPhone 17e, POCO X8, Edge 60, Snapdragon)..." aria-label="Filtrar fichas técnicas">
      <p id="hub-count" class="tpl-section-sub" style="margin:0;">Exibindo todas as ${allPhones.length} fichas técnicas cadastradas.</p>
    </section>

    ${brandSectionsHtml}

    <section class="tpl-section" id="duelos-indexaveis">
      <h2>⚔️ ${duelsIndex.length} Comparativos Lado a Lado Mais Buscados</h2>
      <p class="tpl-section-sub">Duelos completos com placar por quesito, diferenças destacadas e veredito automático</p>
      <div class="hub-duels-list">
        ${duelsHtml}
      </div>
    </section>
  `;

  const inlineScript = `
    (function () {
      var input = document.getElementById('hub-search');
      var count = document.getElementById('hub-count');
      if (!input) return;
      var cards = Array.prototype.slice.call(document.querySelectorAll('.tpl-mini-card[data-search]'));
      var groups = Array.prototype.slice.call(document.querySelectorAll('.brand-group'));
      input.addEventListener('input', function () {
        var q = (input.value || '').toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').trim();
        var shown = 0;
        cards.forEach(function (c) {
          var hay = (c.getAttribute('data-search') || '').normalize('NFD').replace(/[\\u0300-\\u036f]/g, '');
          var ok = !q || hay.indexOf(q) !== -1;
          c.style.display = ok ? '' : 'none';
          if (ok) shown++;
        });
        groups.forEach(function (g) {
          var visibleInGroup = g.querySelectorAll('.tpl-mini-card[data-search]:not([style*="display: none"])').length;
          g.style.display = visibleInGroup > 0 ? '' : 'none';
        });
        if (count) count.textContent = q ? ('Encontradas ' + shown + ' ficha(s) para "' + input.value + '".') : ('Exibindo todas as ' + cards.length + ' fichas técnicas cadastradas.');
      });
    })();
  `;

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Fichas Técnicas de Celulares | Minha Decisão Certa',
      url: `${SITE_URL}/fichas-celulares`,
      description: `Catálogo com ${allPhones.length} fichas técnicas oficiais de celulares Samsung, Xiaomi, Motorola e Apple com notas e comparativos lado a lado.`
    }
  ];

  return renderPage({
    title: `Fichas Técnicas de Celulares (2026): ${allPhones.length} Modelos e Comparativos | MDC`,
    description: `Consulte ${allPhones.length} fichas técnicas de celulares Samsung, Xiaomi, POCO, Motorola e Apple com notas de Tela, Câmera, Bateria, Desempenho e Custo-Benefício.`,
    canonicalPath: '/fichas-celulares',
    ogType: 'website',
    activeNav: 'fichas',
    jsonLd,
    bodyHtml,
    inlineScript
  });
}

module.exports = { renderHubFichasPage };
