/**
 * Template de Ficha Técnica Individual de Smart TV (/tv/<id>).
 * Gera páginas estáticas estilo TudoCelular / RTINGS com placar transparente MDC,
 * tabela completa agrupada, distância ideal de sofá, prós/contras, alternativas,
 * duelos relacionados, botão Salvar no Pinterest e FAQ em Schema.org.
 */
'use strict';

const { SITE_URL, escapeHtml, formatBRL, fmtScore, renderPinterestButton, renderPage } = require('./layout');

function shortTvName(name) {
  return String(name || '').replace(/ \(.*?\)$/, '').trim();
}

function renderTvPage(tv, ctx) {
  const { app, allTvs, tvDuelsIndex, tvDuelSlugSet } = ctx;
  const scores = app.computeTvScores(tv);
  const name = shortTvName(tv.name);
  const canonicalPath = `/tv/${tv.id}`;

  const flagBadges = [];
  if (tv.flags?.is4k) flagBadges.push('4K UHD');
  else flagBadges.push('Full HD');
  if (tv.flags?.isOled) flagBadges.push('OLED');
  else if (tv.flags?.isMiniLed) flagBadges.push('QD-Mini LED');
  else if (tv.flags?.isQled) flagBadges.push('QLED / QNED');
  if (tv.flags?.is120hz) flagBadges.push('120/144 Hz Gamer');
  if (tv.flags?.hasDolbyVision) flagBadges.push('Dolby Vision');
  if (tv.flags?.hasAmbilight) flagBadges.push('Ambilight');
  if (tv.flags?.easyForSeniors) flagBadges.push('Fácil de usar');

  // Alternativas na mesma faixa de preço (±35% ou mesma polegada)
  const alternatives = allTvs
    .filter(other => other.id !== tv.id)
    .map(other => ({
      tv: other,
      scores: app.computeTvScores(other),
      diff: Math.abs(other.price - tv.price) + Math.abs((other.specs.tamanho.score || 50) - (tv.specs.tamanho.score || 50)) * 25
    }))
    .sort((a, b) => a.diff - b.diff)
    .slice(0, 4);

  const relatedDuels = tvDuelsIndex.filter(d => d.a.id === tv.id || d.b.id === tv.id).slice(0, 6);

  const scoreBars = [
    { label: '📺 Imagem & Painel', val: scores.imagem },
    { label: '🎮 Games & Fluidez', val: scores.games },
    { label: '🔊 Som', val: scores.som },
    { label: '📲 Sistema Smart', val: scores.sistema },
    { label: '🏆 Custo-Benefício', val: scores.custoBeneficio }
  ];

  // Tabela agrupada de ficha técnica
  let currentGroup = null;
  let tableRowsHtml = '';
  app.SPEC_ROWS.tvs.forEach(row => {
    if (row.key === 'price' || row.key === 'scoreGeral' || row.key === 'scoreCB') return;
    if (row.group && row.group !== currentGroup) {
      currentGroup = row.group;
      tableRowsHtml += `<tr class="group-row"><th colspan="2">${escapeHtml(currentGroup)}</th></tr>\n`;
    }
    const v = app.rowValue(tv, row);
    tableRowsHtml += `<tr><th class="row-label" scope="row">${escapeHtml(row.label)}</th><td>${escapeHtml(v.text)}</td></tr>\n`;
  });

  const altCardsHtml = alternatives.map(({ tv: alt, scores: altSc }) => {
    const slugAB = `${tv.id}-vs-${alt.id}`;
    const slugBA = `${alt.id}-vs-${tv.id}`;
    const duelHref = tvDuelSlugSet.has(slugAB)
      ? `/comparar-tv/${slugAB}`
      : (tvDuelSlugSet.has(slugBA) ? `/comparar-tv/${slugBA}` : `/comparador?cat=tvs&ids=${tv.id},${alt.id}#duel`);
    return `
        <article class="tpl-mini-card">
          <span class="tpl-mini-meta">${escapeHtml(alt.brand)} • ${alt.year} • Nota ${fmtScore(altSc.geral)}/10 · CB ${fmtScore(altSc.custoBeneficio)}</span>
          <h3>${escapeHtml(alt.name)}</h3>
          <span class="tpl-mini-meta">${escapeHtml(alt.tag)}</span>
          <span class="tpl-mini-price">${formatBRL(alt.price)}</span>
          <div class="tpl-mini-links">
            <a href="/tv/${alt.id}">📋 Ficha técnica</a>
            <a href="${duelHref}">⚔️ Comparar com ${escapeHtml(name)}</a>
          </div>
        </article>`;
  }).join('');

  const duelsSectionHtml = relatedDuels.length
    ? `<section class="tpl-section">
        <h2>⚔️ Comparativos prontos com a ${escapeHtml(name)}</h2>
        <p class="tpl-section-sub">Veja o placar lado a lado contra as principais concorrentes</p>
        <div class="hub-duels-list">
          ${relatedDuels.map(d => `<a class="hub-duel-link" href="/comparar-tv/${d.slug}"><span>${escapeHtml(shortTvName(d.a.name))} vs ${escapeHtml(shortTvName(d.b.name))}</span><span>→</span></a>`).join('')}
        </div>
      </section>`
    : '';

  const buyIsExternal = /^https?:\/\//i.test(tv.buyUrl || '');
  const buyBtnHtml = buyIsExternal
    ? `<a class="tpl-btn tpl-btn-primary" href="${escapeHtml(tv.buyUrl)}" target="_blank" rel="nofollow sponsored noopener noreferrer">🛒 Ver oferta na ${escapeHtml(tv.store)}</a>`
    : `<a class="tpl-btn tpl-btn-primary" href="/comparador?cat=tvs&amp;ids=${escapeHtml(tv.id)}">⚔️ Comparar com outra TV</a>`;

  const compareBtnHtml = buyIsExternal
    ? `<a class="tpl-btn tpl-btn-outline" style="background:rgba(255,255,255,0.1);color:#fff;border-color:rgba(255,255,255,0.4);" href="/comparador?cat=tvs&amp;ids=${escapeHtml(tv.id)}">⚔️ Comparar no Comparador</a>`
    : '';

  const articleBtnHtml = (tv.articleUrl && tv.articleUrl !== '/tvs')
    ? `<a class="tpl-btn tpl-btn-outline" style="background:rgba(255,255,255,0.1);color:#fff;border-color:rgba(255,255,255,0.4);" href="${escapeHtml(tv.articleUrl)}">📖 Ler análise completa</a>`
    : '';

  const faqs = [
    {
      q: `A ${name} é boa e vale a pena em 2026/2027?`,
      a: `A ${tv.name} alcança Nota Geral ${fmtScore(scores.geral)}/10 e Custo-Benefício ${fmtScore(scores.custoBeneficio)}/10 na metodologia do Minha Decisão Certa. Seus destaques são ${tv.specs.painel.text}, ${tv.specs.sistema.text} e preço de referência de ${formatBRL(tv.price)}.`
    },
    {
      q: `Qual a distância ideal do sofá para a ${name}?`,
      a: `Com tela de ${tv.specs.tamanho.text}, recomendamos conferir a distância exata da sua sala na nossa Calculadora de Tamanho de TV (/calculadora-tamanho-tv) para máximo conforto visual.`
    },
    {
      q: `A ${name} é boa para jogos (PS5, Xbox Series X ou PC)?`,
      a: `Ela traz taxa de atualização de ${tv.specs.taxaHz.text} e ${tv.specs.gamer.text} (Nota Games MDC: ${fmtScore(scores.games)}/10).`
    }
  ];

  const bodyHtml = `
    <nav class="tpl-breadcrumb" aria-label="Breadcrumb">
      <a href="/">Início</a> <span>›</span>
      <a href="/tvs">Smart TVs</a> <span>›</span>
      <a href="/fichas-tvs">Fichas Técnicas de TVs</a> <span>›</span>
      <span>${escapeHtml(tv.name)}</span>
    </nav>

    <section class="tpl-hero-card">
      <div class="tpl-hero-grid">
        <div>
          <span class="tpl-kicker">${escapeHtml(tv.brand)} • Ficha Técnica ${tv.year}</span>
          <h1>${escapeHtml(tv.name)} — Ficha Técnica e Nota MDC</h1>
          <p class="tpl-hero-sub">${escapeHtml(tv.tag)}. Painel ${escapeHtml(tv.specs.painel.text)}, resolução ${escapeHtml(tv.specs.resolucao.text)}, taxa de ${escapeHtml(tv.specs.taxaHz.text)} e sistema ${escapeHtml(tv.specs.sistema.text)}.</p>
          <div class="tpl-flags">
            ${flagBadges.map(b => `<span class="tpl-pill">${escapeHtml(b)}</span>`).join('')}
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:16px;">
            ${buyBtnHtml}
            ${compareBtnHtml}
            ${renderPinterestButton({
              url: canonicalPath,
              media: tv.img || '/img/capas/capa-tvs-2026.jpg',
              description: `${tv.name} — Ficha técnica completa, Nota MDC ${fmtScore(scores.geral)}/10 e preço (${formatBRL(tv.price)}) • Minha Decisão Certa`
            })}
            ${articleBtnHtml}
          </div>
        </div>
        <div class="tpl-score-box">
          <div class="tpl-score-metric">
            <strong>${fmtScore(scores.geral)}</strong>
            <span>Nota Geral MDC</span>
          </div>
          <div class="tpl-score-metric cb">
            <strong>${fmtScore(scores.custoBeneficio)}</strong>
            <span>Custo-Benefício</span>
          </div>
          <div class="tpl-price-line">
            <small>Preço de referência (${escapeHtml(tv.store)}):</small><br>
            <strong>${formatBRL(tv.price)}</strong>
          </div>
        </div>
      </div>
    </section>

    <section class="tpl-section">
      <h2>📊 Placar Técnico MDC (0 a 10)</h2>
      <p class="tpl-section-sub">Notas calculadas de forma transparente pela ficha técnica oficial (painel, taxa Hz, HDR, áudio, sistema Smart e preço no Brasil)</p>
      <div class="tpl-bars">
        ${scoreBars.map(b => `
        <div class="tpl-bar-row">
          <span class="tpl-bar-label">${b.label}</span>
          <div class="tpl-bar-track"><div class="tpl-bar-fill" style="width:${Math.round(b.val * 10)}%"></div></div>
          <span class="tpl-bar-val">${fmtScore(b.val)} / 10</span>
        </div>`).join('')}
      </div>
    </section>

    <section class="tpl-section">
      <h2>✅ Pontos Fortes e ⚠️ Atenção antes de comprar</h2>
      <div class="tpl-pros-cons">
        <div class="tpl-box pros">
          <h3>Pontos fortes</h3>
          <ul>${(tv.pros || []).map(x => `<li>${escapeHtml(x)}</li>`).join('')}</ul>
        </div>
        <div class="tpl-box cons">
          <h3>Pontos de atenção</h3>
          <ul>${(tv.cons || []).map(x => `<li>${escapeHtml(x)}</li>`).join('')}</ul>
        </div>
      </div>
    </section>

    <section class="tpl-section">
      <h2>📋 Ficha Técnica Completa — ${escapeHtml(tv.name)}</h2>
      <p class="tpl-section-sub">Especificações organizadas por categoria · <a href="/calculadora-tamanho-tv">📐 Conferir distância ideal na Calculadora de TV →</a></p>
      <div class="tpl-table-wrap">
        <table class="tpl-table">
          <tbody>
            ${tableRowsHtml}
          </tbody>
        </table>
      </div>
    </section>

    ${duelsSectionHtml}

    <section class="tpl-section">
      <h2>🔄 Alternativas próximas na mesma faixa</h2>
      <p class="tpl-section-sub">Compare antes de fechar a compra</p>
      <div class="tpl-cards-grid">${altCardsHtml}
      </div>
    </section>

    <section class="tpl-section">
      <h2>❓ Perguntas frequentes sobre a ${escapeHtml(name)}</h2>
      ${faqs.map(f => `
      <details class="tpl-faq-item">
        <summary>${escapeHtml(f.q)}</summary>
        <p>${escapeHtml(f.a)}</p>
      </details>`).join('')}
    </section>
  `;

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: tv.name,
      brand: { '@type': 'Brand', name: tv.brand },
      description: `${tv.name}: ${tv.tag}. Painel ${tv.specs.painel.text}, ${tv.specs.resolucao.text}, ${tv.specs.taxaHz.text} e ${tv.specs.sistema.text}.`,
      image: `${SITE_URL}/${(tv.img || 'img/capas/capa-tvs-2026.jpg').replace(/^\/+/, '')}`,
      offers: {
        '@type': 'Offer',
        priceCurrency: 'BRL',
        price: Number(tv.price).toFixed(2),
        availability: 'https://schema.org/InStock',
        url: buyIsExternal ? tv.buyUrl : `${SITE_URL}${canonicalPath}`
      }
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Início', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'Smart TVs', item: `${SITE_URL}/tvs` },
        { '@type': 'ListItem', position: 3, name: 'Fichas Técnicas de TVs', item: `${SITE_URL}/fichas-tvs` },
        { '@type': 'ListItem', position: 4, name: tv.name, item: `${SITE_URL}${canonicalPath}` }
      ]
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map(f => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a }
      }))
    }
  ];

  return renderPage({
    title: `${name}: Ficha Técnica, Nota ${fmtScore(scores.geral)} e Preço | MDC`,
    description: `${tv.name} vale a pena? Veja ficha técnica completa (${tv.specs.painel.text}, ${tv.specs.taxaHz.text}, ${tv.specs.sistema.text}), Nota MDC ${fmtScore(scores.geral)}/10 e preço.`,
    canonicalPath,
    ogType: 'product',
    ogImage: tv.img || 'img/capas/capa-tvs-2026.jpg',
    activeNav: 'tvs',
    bodyHtml,
    jsonLd
  });
}

module.exports = { renderTvPage, shortTvName };
