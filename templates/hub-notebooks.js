/**
 * Template do Hub / Diretório de Fichas Técnicas de Notebooks (/fichas-notebooks).
 */
'use strict';

const { SITE_URL, escapeHtml, formatBRL, fmtScore, renderPinterestButton, renderPage } = require('./layout');
const { computeNotebookScores, shortNotebookName } = require('./ficha-notebook');

function renderHubNotebooksPage(ctx) {
  const { allNotebooks, notebookDuelsIndex } = ctx;
  const gamerAndPro = allNotebooks.filter(nb => nb.flags?.isGamer || nb.flags?.has16GbRam || nb.flags?.isMacOs).sort((a, b) => a.price - b.price);
  const studyAndBudget = allNotebooks.filter(nb => !nb.flags?.isGamer && !nb.flags?.has16GbRam && !nb.flags?.isMacOs).sort((a, b) => a.price - b.price);

  function renderCards(list) {
    return list.map(nb => {
      const sc = computeNotebookScores(nb);
      const flags = [];
      if (nb.flags?.isGamer) flags.push('Gamer RTX');
      else if (nb.flags?.isMacOs) flags.push('macOS');
      else if (nb.flags?.isUltrabook) flags.push('Leve');
      if (nb.flags?.has16GbRam) flags.push('16GB RAM');
      else flags.push('8GB RAM');
      if (nb.flags?.isIpsOrOled) flags.push('IPS/OLED');
      if (nb.flags?.isWindows) flags.push('Win 11');

      return `
        <article class="tpl-mini-card" data-search="${escapeHtml((nb.name + ' ' + nb.brand + ' ' + nb.specs.processador.text + ' ' + nb.specs.gpu.text + ' ' + nb.specs.ram.text + ' ' + nb.specs.armazenamento.text + ' ' + nb.specs.tela.text + ' ' + nb.tag).toLowerCase())}">
          <span class="tpl-mini-meta">${escapeHtml(nb.brand)} • ${nb.year} • Nota <strong>${fmtScore(sc.geral)}/10</strong> · CB <strong>${fmtScore(sc.custoBeneficio)}</strong></span>
          <h3><a href="/notebook/${escapeHtml(nb.id)}" style="color:inherit;text-decoration:none;">${escapeHtml(nb.name)}</a></h3>
          <span class="tpl-mini-meta">${escapeHtml(nb.specs.processador.text)}</span>
          <div class="tpl-flags" style="margin-top:2px;">
            ${flags.map(fl => `<span class="tpl-pill tpl-pill-light">${fl}</span>`).join('')}
          </div>
          <span class="tpl-mini-price">${formatBRL(nb.price)}</span>
          <div class="tpl-mini-links">
            <a href="/notebook/${escapeHtml(nb.id)}">📋 Ficha completa →</a>
            <a href="/comparador?cat=notebooks&ids=${escapeHtml(nb.id)}">⚖️ Comparar</a>
          </div>
        </article>`;
    }).join('');
  }

  const duelsHtml = notebookDuelsIndex.map(d =>
    `<a class="hub-duel-link" href="/comparar-notebook/${escapeHtml(d.slug)}"><span>${escapeHtml(shortNotebookName(d.a.name))} vs ${escapeHtml(shortNotebookName(d.b.name))}</span><span>→</span></a>`
  ).join('\n        ');

  const bodyHtml = `
    <nav class="tpl-breadcrumb" aria-label="Breadcrumb">
      <a href="/">Início</a> <span>›</span>
      <a href="/notebooks">Notebooks</a> <span>›</span>
      <span>Fichas Técnicas</span>
    </nav>

    <section class="tpl-hero-card">
      <span class="tpl-kicker">Catálogo Estruturado MDC • ${allNotebooks.length} Notebooks Reais (Gamer, Trabalho e Estudo)</span>
      <h1>Fichas Técnicas de Notebooks — Gamer RTX, Trabalho 16GB e Estudos (2026/2027)</h1>
      <p class="tpl-hero-sub">Compare ${allNotebooks.length} notebooks de Lenovo, Acer, Dell, Samsung, ASUS, VAIO e Apple (MacBook M1 e M4) com notas transparentes, comparador lado a lado e ${notebookDuelsIndex.length} duelos prontos.</p>
      <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:14px;">
        <a class="tpl-btn tpl-btn-primary" href="/comparador?cat=notebooks">⚖️ Comparador de Notebooks</a>
        <a class="tpl-btn tpl-btn-outline" style="background:rgba(255,255,255,0.1);color:#fff;border-color:rgba(255,255,255,0.4);" href="/calculadora-notebook">🧮 Calculadora de Notebook Ideal</a>
        <a class="tpl-btn tpl-btn-outline" style="background:rgba(255,255,255,0.1);color:#fff;border-color:rgba(255,255,255,0.4);" href="/artigo-notebook-gamers">🎮 Guia Notebook Gamer</a>
        ${renderPinterestButton({
          url: '/fichas-notebooks',
          media: '/img/pins/pin_07_mdc_acer_aspire_5.jpg',
          description: `Fichas Técnicas de ${allNotebooks.length} Notebooks (Lenovo LOQ RTX, Dell Inspiron 16GB, MacBook M1/M4, Galaxy Book4, Acer Aspire e VAIO FE16) • Minha Decisão Certa`
        })}
      </div>
    </section>

    <section class="tpl-section">
      <h2>🔎 Filtrar Notebook</h2>
      <input type="search" id="hub-nb-search" class="hub-search" placeholder="Digite marca, chip ou recurso (ex: RTX 3050, MacBook, Dell 1TB, Ryzen 7, 16GB, OLED, Acer, Samsung, Windows)..." aria-label="Filtrar fichas de notebooks">
      <p id="hub-nb-count" class="tpl-section-sub" style="margin:0;">Exibindo todos os ${allNotebooks.length} modelos cadastrados.</p>
    </section>

    <section class="tpl-section brand-group" id="gamer-trabalho-pro">
      <h2>🎮 Notebooks Gamer RTX, Trabalho 16GB &amp; MacBooks (${gamerAndPro.length} fichas técnicas)</h2>
      <p class="tpl-section-sub">Para jogos modernos, edição de vídeo, programação, planilhas pesadas e máxima longevidade</p>
      <div class="tpl-cards-grid">${renderCards(gamerAndPro)}
      </div>
    </section>

    <section class="tpl-section brand-group" id="estudos-custo-beneficio">
      <h2>📚 Notebooks para Estudos, Faculdade &amp; Custo-Benefício (${studyAndBudget.length} fichas técnicas)</h2>
      <p class="tpl-section-sub">Todos com 8GB+ de RAM e SSD rápido — zero Celeron lento para estudar e trabalhar sem travar</p>
      <div class="tpl-cards-grid">${renderCards(studyAndBudget)}
      </div>
    </section>

    <section class="tpl-section" id="duelos-notebooks">
      <h2>⚔️ ${notebookDuelsIndex.length} Comparativos Lado a Lado Prontos (Notebooks)</h2>
      <p class="tpl-section-sub">Duelos completos com placar técnico, veredito e tabela linha a linha</p>
      <div class="hub-duels-list">
        ${duelsHtml}
      </div>
    </section>
  `;

  const inlineScript = `
    (function () {
      var input = document.getElementById('hub-nb-search');
      var countEl = document.getElementById('hub-nb-count');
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
      name: 'Fichas Técnicas de Notebooks — Minha Decisão Certa',
      url: `${SITE_URL}/fichas-notebooks`,
      description: `Compare ${allNotebooks.length} Notebooks (Gamer RTX 3050, Trabalho 16GB, MacBook Air M1/M4 e Estudos) com ${notebookDuelsIndex.length} duelos prontos.`
    }
  ];

  return renderPage({
    title: 'Fichas Técnicas de Notebooks: Gamer RTX, Trabalho e Estudos | MDC',
    description: `Compare ${allNotebooks.length} notebooks (Lenovo LOQ RTX, Dell Inspiron 16GB, MacBook M1/M4, Galaxy Book4, Acer Aspire e VAIO FE16) com notas MDC e ${notebookDuelsIndex.length} duelos.`,
    canonicalPath: '/fichas-notebooks',
    ogType: 'website',
    ogImage: 'img/pins/pin_07_mdc_acer_aspire_5.jpg',
    activeNav: 'notebooks',
    bodyHtml,
    inlineScript,
    jsonLd
  });
}

module.exports = { renderHubNotebooksPage };
