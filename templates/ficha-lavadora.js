/**
 * Template de Ficha Técnica Individual de Lava e Seca e Lavadora (/lavadora/<id>).
 */
'use strict';

const { SITE_URL, escapeHtml, formatBRL, fmtScore, renderPinterestButton, renderPage } = require('./layout');

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function round1(v) {
  return Math.round(v * 10) / 10;
}

function shortWasherName(name) {
  return String(name || '').replace(/ \(.*?\)$/, '').trim();
}

function computeWasherScores(w) {
  const sp = (w && w.specs) || {};
  const s = (k, fb) => (sp[k] && typeof sp[k].score === 'number') ? sp[k].score : fb;

  const lavagem = round1(clamp((s('capacidade', 82) * 0.45 + s('tecnologia', 82) * 0.55) / 10, 5.0, 9.8));
  const secagem = round1(clamp(s('secagem', 60) / 10, 4.5, 9.8));
  const economia = round1(clamp((s('motor', 78) * 0.50 + s('consumo', 82) * 0.50) / 10, 5.0, 9.8));
  const recursos = round1(clamp((s('recursos', 82) * 0.65 + s('tipo', 80) * 0.35) / 10, 5.0, 9.8));

  const geral = round1(clamp(
    lavagem * 0.34 + economia * 0.26 + recursos * 0.20 + secagem * 0.20,
    5.5, 9.7
  ));

  const price = Number(w.price || 2000);
  const expected = 6.7 + 3.2 * Math.log10(Math.max(price, 1300) / 1500);
  const custoBeneficio = round1(clamp(8.0 + (geral - expected) * 1.15, 6.0, 9.6));

  return { geral, custoBeneficio, lavagem, secagem, economia, recursos };
}

const WASHER_SPEC_ROWS = [
  { key: 'tipo', label: 'Tipo & Abertura', better: 'high', group: 'Capacidade & Tipo' },
  { key: 'capacidade', label: 'Capacidade (Lavar / Secar)', better: 'high', group: 'Capacidade & Tipo' },
  { key: 'tecnologia', label: 'Tecnologia de Lavagem', better: 'high', group: 'Lavagem & Secagem' },
  { key: 'secagem', label: 'Secagem & Vapor', better: 'high', group: 'Lavagem & Secagem' },
  { key: 'motor', label: 'Motor & Silêncio', better: 'high', group: 'Economia & Motor' },
  { key: 'consumo', label: 'Consumo & Selo Procel', better: 'high', group: 'Economia & Motor' },
  { key: 'recursos', label: 'Recursos & Cesto', better: 'high', group: 'Praticidade' }
];

function renderWasherPage(w, ctx) {
  const { allWashers, washerDuelsIndex, washerDuelSlugSet } = ctx;
  const scores = computeWasherScores(w);
  const name = shortWasherName(w.name);
  const canonicalPath = `/lavadora/${w.id}`;

  const flagBadges = [];
  flagBadges.push(w.flags?.isLavaESeca ? '🔥 Lava e Seca Front Load' : '🧺 Lavadora Top Load');
  if (w.flags?.isInverter) flagBadges.push('Motor Inverter');
  if (w.flags?.hasVapor) flagBadges.push('Vapor / Esterilização');
  if (w.flags?.hasWifi) flagBadges.push('Wi-Fi Smart');
  if (w.flags?.cestoInox) flagBadges.push('Cesto Inox');
  if (w.flags?.easyForSeniors) flagBadges.push('Painel Fácil');

  const alternatives = allWashers
    .filter(other => other.id !== w.id)
    .map(other => ({
      w: other,
      scores: computeWasherScores(other),
      diff: Math.abs(other.price - w.price) + (Boolean(other.flags?.isLavaESeca) !== Boolean(w.flags?.isLavaESeca) ? 900 : 0)
    }))
    .sort((a, b) => a.diff - b.diff)
    .slice(0, 4);

  const relatedDuels = washerDuelsIndex.filter(d => d.a.id === w.id || d.b.id === w.id).slice(0, 6);

  const scoreBars = [
    { label: '🧺 Lavagem & Capacidade', val: scores.lavagem },
    { label: '💨 Secagem & Vapor', val: scores.secagem },
    { label: '⚡ Economia & Motor', val: scores.economia },
    { label: '✨ Recursos & Praticidade', val: scores.recursos },
    { label: '🏆 Custo-Benefício', val: scores.custoBeneficio }
  ];

  let currentGroup = null;
  let tableRowsHtml = '';
  WASHER_SPEC_ROWS.forEach(row => {
    if (row.group && row.group !== currentGroup) {
      currentGroup = row.group;
      tableRowsHtml += `<tr class="group-row"><th colspan="2">${escapeHtml(currentGroup)}</th></tr>\n`;
    }
    const spec = w.specs[row.key] || { text: '—' };
    tableRowsHtml += `<tr><th class="row-label" scope="row">${escapeHtml(row.label)}</th><td>${escapeHtml(spec.text)}</td></tr>\n`;
  });

  const altCardsHtml = alternatives.map(({ w: alt, scores: altSc }) => {
    const slugAB = `${w.id}-vs-${alt.id}`;
    const slugBA = `${alt.id}-vs-${w.id}`;
    const duelHref = washerDuelSlugSet.has(slugAB)
      ? `/comparar-lavadora/${slugAB}`
      : (washerDuelSlugSet.has(slugBA) ? `/comparar-lavadora/${slugBA}` : '/fichas-lava-e-seca');
    return `
        <article class="tpl-mini-card">
          <span class="tpl-mini-meta">${escapeHtml(alt.brand)} • ${alt.year} • Nota ${fmtScore(altSc.geral)}/10 · CB ${fmtScore(altSc.custoBeneficio)}</span>
          <h3>${escapeHtml(alt.name)}</h3>
          <span class="tpl-mini-meta">${escapeHtml(alt.tag)}</span>
          <span class="tpl-mini-price">${formatBRL(alt.price)}</span>
          <div class="tpl-mini-links">
            <a href="/lavadora/${alt.id}">📋 Ficha técnica</a>
            <a href="${duelHref}">⚔️ Comparar</a>
          </div>
        </article>`;
  }).join('');

  const duelsSectionHtml = relatedDuels.length
    ? `<section class="tpl-section">
        <h2>⚔️ Comparativos prontos com a ${escapeHtml(name)}</h2>
        <p class="tpl-section-sub">Compare capacidade, secagem, economia de água e motor lado a lado</p>
        <div class="hub-duels-list">
          ${relatedDuels.map(d => `<a class="hub-duel-link" href="/comparar-lavadora/${d.slug}"><span>${escapeHtml(shortWasherName(d.a.name))} vs ${escapeHtml(shortWasherName(d.b.name))}</span><span>→</span></a>`).join('')}
        </div>
      </section>`
    : '';

  const buyIsExternal = /^https?:\/\//i.test(w.buyUrl || '');
  const buyBtnHtml = buyIsExternal
    ? `<a class="tpl-btn tpl-btn-primary" href="${escapeHtml(w.buyUrl)}" target="_blank" rel="nofollow sponsored noopener noreferrer">🛒 Ver oferta na ${escapeHtml(w.store)}</a>`
    : `<a class="tpl-btn tpl-btn-primary" href="/maquinas-de-lavar">🧺 Ver no Guia de Lavadoras</a>`;

  const articleBtnHtml = (w.articleUrl && w.articleUrl !== '/maquinas-de-lavar')
    ? `<a class="tpl-btn tpl-btn-outline" style="background:rgba(255,255,255,0.1);color:#fff;border-color:rgba(255,255,255,0.4);" href="${escapeHtml(w.articleUrl)}">📖 Ler guia editorial</a>`
    : '';

  const faqs = [
    {
      q: `A ${name} é boa e vale a pena em 2026/2027?`,
      a: `A ${w.name} atinge Nota Geral ${fmtScore(scores.geral)}/10 e Custo-Benefício ${fmtScore(scores.custoBeneficio)}/10 no MDC. Destaca-se por ${w.specs.capacidade.text}, ${w.specs.motor.text} e ${w.specs.tecnologia.text}, na faixa de ${formatBRL(w.price)}.`
    },
    {
      q: `Qual capacidade ideal de kg devo escolher para minha casa?`,
      a: `Este modelo tem ${w.specs.capacidade.text}. Simule o número de pessoas, frequência de lavagem e edredom na nossa Calculadora de Lavadora e Lava e Seca (/calculadora-lavadora) para acertar no tamanho e no gasto de energia.`
    },
    {
      q: w.flags?.isLavaESeca
        ? `A ${name} gasta muita energia ao secar roupas?`
        : `A ${name} lava edredom casal sem esforço?`,
      a: w.flags?.isLavaESeca
        ? `Na lavagem, o motor Inverter e a abertura frontal economizam água e luz (Selo Procel A). O consumo maior ocorre apenas quando a secagem com ar quente é usada — e você pode escolher usar a secagem só em dias de chuva ou para toalhas/lençóis.`
        : `Com ${w.specs.capacidade.text}, confira sempre a etiqueta de peso molhado do edredom; modelos de 14 kg a 17 kg lavam edredom casal/queen com folga.`
    }
  ];

  const bodyHtml = `
    <nav class="tpl-breadcrumb" aria-label="Breadcrumb">
      <a href="/">Início</a> <span>›</span>
      <a href="/maquinas-de-lavar">Máquinas de Lavar &amp; Lava e Seca</a> <span>›</span>
      <a href="/fichas-lava-e-seca">Fichas Técnicas</a> <span>›</span>
      <span>${escapeHtml(w.name)}</span>
    </nav>

    <section class="tpl-hero-card">
      <div class="tpl-hero-grid">
        <div>
          <span class="tpl-kicker">${escapeHtml(w.brand)} • Ficha Técnica ${w.year}</span>
          <h1>${escapeHtml(w.name)} — Ficha Técnica e Nota MDC</h1>
          <p class="tpl-hero-sub">${escapeHtml(w.tag)}. ${escapeHtml(w.specs.tipo.text)}, ${escapeHtml(w.specs.capacidade.text)}, ${escapeHtml(w.specs.motor.text)} e ${escapeHtml(w.specs.tecnologia.text)}.</p>
          <div class="tpl-flags">
            ${flagBadges.map(b => `<span class="tpl-pill">${escapeHtml(b)}</span>`).join('')}
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:16px;">
            ${buyBtnHtml}
            <a class="tpl-btn tpl-btn-outline" style="background:rgba(255,255,255,0.1);color:#fff;border-color:rgba(255,255,255,0.4);" href="/calculadora-lavadora">🧮 Calcular kg e conta de luz</a>
            ${renderPinterestButton({
              url: canonicalPath,
              media: w.img || '/img/capas/capa-lava-e-seca-2027.jpg',
              description: `${w.name} — Ficha técnica completa, Nota MDC ${fmtScore(scores.geral)}/10 e preço (${formatBRL(w.price)}) • Minha Decisão Certa`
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
            <small>Preço de referência (${escapeHtml(w.store)}):</small><br>
            <strong>${formatBRL(w.price)}</strong>
          </div>
        </div>
      </div>
    </section>

    <section class="tpl-section">
      <h2>📊 Placar Técnico MDC (0 a 10)</h2>
      <p class="tpl-section-sub">Notas calculadas a partir da ficha técnica oficial (capacidade, tecnologia de lavagem, secagem/vapor, motor Inverter e consumo)</p>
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
          <ul>${(w.pros || []).map(x => `<li>${escapeHtml(x)}</li>`).join('')}</ul>
        </div>
        <div class="tpl-box cons">
          <h3>Pontos de atenção</h3>
          <ul>${(w.cons || []).map(x => `<li>${escapeHtml(x)}</li>`).join('')}</ul>
        </div>
      </div>
    </section>

    <section class="tpl-section">
      <h2>📋 Ficha Técnica Completa — ${escapeHtml(w.name)}</h2>
      <p class="tpl-section-sub">Quer estimar o gasto mensal de energia e a capacidade ideal? <a href="/calculadora-lavadora">🧮 Abra a Calculadora de Lavadora e Lava e Seca →</a></p>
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
      <h2>🔄 Modelos próximos na mesma faixa</h2>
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
      name: w.name,
      brand: { '@type': 'Brand', name: w.brand },
      description: `${w.name}: ${w.tag}. ${w.specs.capacidade.text}, ${w.specs.motor.text} e ${w.specs.tecnologia.text}.`,
      image: `${SITE_URL}/${(w.img || 'img/capas/capa-lava-e-seca-2027.jpg').replace(/^\/+/, '')}`,
      offers: {
        '@type': 'Offer',
        priceCurrency: 'BRL',
        price: Number(w.price).toFixed(2),
        availability: 'https://schema.org/InStock',
        url: buyIsExternal ? w.buyUrl : `${SITE_URL}${canonicalPath}`
      }
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Início', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'Máquinas de Lavar & Lava e Seca', item: `${SITE_URL}/maquinas-de-lavar` },
        { '@type': 'ListItem', position: 3, name: 'Fichas Técnicas Lava e Seca', item: `${SITE_URL}/fichas-lava-e-seca` },
        { '@type': 'ListItem', position: 4, name: w.name, item: `${SITE_URL}${canonicalPath}` }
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
    description: `${w.name} vale a pena? Veja ficha técnica (${w.specs.capacidade.text}, ${w.specs.motor.text}, ${w.specs.tecnologia.text}), Nota MDC ${fmtScore(scores.geral)}/10 e preço.`,
    canonicalPath,
    ogType: 'product',
    ogImage: w.img || 'img/capas/capa-lava-e-seca-2027.jpg',
    activeNav: 'home',
    bodyHtml,
    jsonLd
  });
}

module.exports = { renderWasherPage, computeWasherScores, shortWasherName, WASHER_SPEC_ROWS };
