/**
 * Template de Ficha Técnica Individual de Geladeira (/geladeira/<id>).
 */
'use strict';

const { SITE_URL, escapeHtml, formatBRL, fmtScore, renderPinterestButton, renderPage } = require('./layout');

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function round1(v) {
  return Math.round(v * 10) / 10;
}

function shortFridgeName(name) {
  return String(name || '').replace(/ \(.*?\)$/, '').trim();
}

function computeFridgeScores(fr, priceOverride) {
  const sp = (fr && fr.specs) || {};
  const s = (k, fb) => (sp[k] && typeof sp[k].score === 'number') ? sp[k].score : fb;

  const espaco = round1(clamp((s('capacidade', 82) * 0.65 + s('formato', 84) * 0.35) / 10, 5.0, 9.9));
  const economia = round1(clamp((s('motor', 82) * 0.45 + s('consumo', 84) * 0.55) / 10, 5.0, 9.9));
  const conservacao = round1(clamp(s('tecnologia', 84) / 10, 5.0, 9.8));
  const praticidade = round1(clamp((s('recursos', 84) * 0.65 + s('voltagem', 82) * 0.35) / 10, 5.5, 9.8));

  const geral = round1(clamp(
    economia * 0.32 + espaco * 0.28 + conservacao * 0.22 + praticidade * 0.18,
    5.5, 9.8
  ));

  const price = Number(priceOverride || fr.price || 2800);
  const expected = 7.2 + 3.4 * Math.log10(Math.max(price, 1500) / 1800);
  const custoBeneficio = round1(clamp(8.1 + (geral - expected) * 1.15, 6.0, 9.7));

  return { geral, custoBeneficio, espaco, economia, conservacao, praticidade };
}

const FRIDGE_SPEC_ROWS = [
  { key: 'capacidade', label: 'Capacidade Total (Litros)', better: 'high', group: 'Tamanho & Formato' },
  { key: 'formato', label: 'Formato & Acabamento', better: 'high', group: 'Tamanho & Formato' },
  { key: 'motor', label: 'Compressor & Motor', better: 'high', group: 'Economia & Energia' },
  { key: 'consumo', label: 'Consumo & Selo Procel', better: 'high', group: 'Economia & Energia' },
  { key: 'voltagem', label: 'Voltagem (127V / 220V / Bivolt)', better: 'high', group: 'Economia & Energia' },
  { key: 'tecnologia', label: 'Conservação & Tecnologias', better: 'high', group: 'Conservação & Recursos' },
  { key: 'recursos', label: 'Organização & Destaques', better: 'high', group: 'Conservação & Recursos' }
];

function renderFridgePage(fr, ctx) {
  const { allFridges, fridgeDuelsIndex, fridgeDuelSlugSet } = ctx;
  const scores = computeFridgeScores(fr);
  const name = shortFridgeName(fr.name);
  const canonicalPath = `/geladeira/${fr.id}`;

  const flagBadges = [];
  if (fr.flags?.isFrenchDoor) flagBadges.push('✨ French Door 3 Portas');
  else if (fr.flags?.isSideBySide) flagBadges.push('🚪 Side by Side');
  else if (fr.flags?.isInverse) flagBadges.push('❄️ Inverse (Freezer embaixo)');
  else flagBadges.push(fr.flags?.isFrostFree ? '❄️ Frost Free' : '🧊 Cycle Defrost');
  if (fr.flags?.isInverter) flagBadges.push('⚡ Motor Inverter');
  if (fr.flags?.isAPlusPlusPlus) flagBadges.push('🌱 Selo A+++');
  if (fr.flags?.isBivolt) flagBadges.push('🔌 Bivolt Automático');

  const alternatives = allFridges
    .filter(other => other.id !== fr.id)
    .map(other => ({
      fr: other,
      scores: computeFridgeScores(other),
      diff: Math.abs(other.price - fr.price) + (Boolean(other.flags?.isInverter) !== Boolean(fr.flags?.isInverter) ? 500 : 0)
    }))
    .sort((a, b) => a.diff - b.diff)
    .slice(0, 4);

  const relatedDuels = fridgeDuelsIndex.filter(d => d.a.id === fr.id || d.b.id === fr.id).slice(0, 6);

  const scoreBars = [
    { label: '⚡ Economia & Motor', val: scores.economia },
    { label: '❄️ Capacidade & Formato', val: scores.espaco },
    { label: '🥬 Conservação & Tecnologia', val: scores.conservacao },
    { label: '✨ Organização & Voltagem', val: scores.praticidade },
    { label: '🏆 Custo-Benefício', val: scores.custoBeneficio }
  ];

  let currentGroup = null;
  let tableRowsHtml = '';
  FRIDGE_SPEC_ROWS.forEach(row => {
    if (row.group && row.group !== currentGroup) {
      currentGroup = row.group;
      tableRowsHtml += `<tr class="group-row"><th colspan="2">${escapeHtml(currentGroup)}</th></tr>\n`;
    }
    const spec = fr.specs[row.key] || { text: '—' };
    tableRowsHtml += `<tr><th class="row-label" scope="row">${escapeHtml(row.label)}</th><td>${escapeHtml(spec.text)}</td></tr>\n`;
  });

  const altCardsHtml = alternatives.map(({ fr: alt, scores: altSc }) => {
    const slugAB = `${fr.id}-vs-${alt.id}`;
    const slugBA = `${alt.id}-vs-${fr.id}`;
    const duelHref = fridgeDuelSlugSet.has(slugAB)
      ? `/comparar-geladeira/${slugAB}`
      : (fridgeDuelSlugSet.has(slugBA) ? `/comparar-geladeira/${slugBA}` : '/fichas-geladeiras');
    return `
        <article class="tpl-mini-card">
          <span class="tpl-mini-meta">${escapeHtml(alt.brand)} • ${alt.year} • Nota ${fmtScore(altSc.geral)}/10 · CB ${fmtScore(altSc.custoBeneficio)}</span>
          <h3>${escapeHtml(alt.name)}</h3>
          <span class="tpl-mini-meta">${escapeHtml(alt.tag)}</span>
          <span class="tpl-mini-price">${formatBRL(alt.price)}</span>
          <div class="tpl-mini-links">
            <a href="/geladeira/${alt.id}">📋 Ficha técnica</a>
            <a href="${duelHref}">⚔️ Comparar</a>
          </div>
        </article>`;
  }).join('');

  const duelsSectionHtml = relatedDuels.length
    ? `<section class="tpl-section">
        <h2>⚔️ Comparativos prontos com a ${escapeHtml(name)}</h2>
        <p class="tpl-section-sub">Compare litragem, motor Inverter, selo A+++, formato e preço lado a lado</p>
        <div class="hub-duels-list">
          ${relatedDuels.map(d => `<a class="hub-duel-link" href="/comparar-geladeira/${d.slug}"><span>${escapeHtml(shortFridgeName(d.a.name))} vs ${escapeHtml(shortFridgeName(d.b.name))}</span><span>→</span></a>`).join('')}
        </div>
      </section>`
    : '';

  const buyIsExternal = /^https?:\/\//i.test(fr.buyUrl || '');
  const buyBtnHtml = buyIsExternal
    ? `<a class="tpl-btn tpl-btn-primary" href="${escapeHtml(fr.buyUrl)}" target="_blank" rel="nofollow sponsored noopener noreferrer">🛒 Ver oferta na ${escapeHtml(fr.store)}</a>`
    : `<a class="tpl-btn tpl-btn-primary" href="/geladeiras">❄️ Ver no Guia de Geladeiras</a>`;

  const articleBtnHtml = (fr.articleUrl && fr.articleUrl !== '/geladeiras' && fr.articleUrl !== '/calculadora-geladeira')
    ? `<a class="tpl-btn tpl-btn-outline" style="background:rgba(255,255,255,0.1);color:#fff;border-color:rgba(255,255,255,0.4);" href="${escapeHtml(fr.articleUrl)}">📖 Ler guia editorial</a>`
    : '';

  const liters = (fr.specs.capacidade && fr.specs.capacidade.num) || 385;
  const peopleText = liters >= 475 ? '4 a 6 pessoas' : (liters >= 375 ? '2 a 4 pessoas' : '1 a 2 pessoas');

  const faqs = [
    {
      q: `A ${name} é boa e vale a pena em 2026/2027?`,
      a: `A ${fr.name} alcança Nota Geral ${fmtScore(scores.geral)}/10 e Custo-Benefício ${fmtScore(scores.custoBeneficio)}/10 no MDC. Destaca-se por ${fr.specs.capacidade.text}, ${fr.specs.motor.text} e ${fr.specs.consumo.text}, na faixa de ${formatBRL(fr.price)}.`
    },
    {
      q: `A ${name} (${liters}L) serve para quantas pessoas?`,
      a: `Com ${liters} litros, este modelo atende com conforto casas de ${peopleText}. Use nossa Calculadora de Geladeira (/calculadora-geladeira) para confirmar a litragem ideal pelo seu hábito de compras e simular o gasto mensal na conta de luz.`
    },
    {
      q: `O que conferir antes de comprar a ${name} online?`,
      a: `${fr.flags?.isBivolt ? 'Este modelo é Bivolt automático, mas ainda assim' : 'Confirme primeiro a voltagem exata da cozinha (127V ou 220V) e'} meça a largura de portas, elevador, corredores e do nicho deixando cerca de 5 a 10 cm livres nas laterais e atrás para circulação de ar.`
    }
  ];

  const bodyHtml = `
    <nav class="tpl-breadcrumb" aria-label="Breadcrumb">
      <a href="/">Início</a> <span>›</span>
      <a href="/geladeiras">Geladeiras</a> <span>›</span>
      <a href="/fichas-geladeiras">Fichas Técnicas</a> <span>›</span>
      <span>${escapeHtml(fr.name)}</span>
    </nav>

    <section class="tpl-hero-card">
      <div class="tpl-hero-grid">
        <div>
          <span class="tpl-kicker">${escapeHtml(fr.brand)} • Ficha Técnica ${fr.year}</span>
          <h1>${escapeHtml(fr.name)} — Ficha Técnica e Nota MDC</h1>
          <p class="tpl-hero-sub">${escapeHtml(fr.tag)}. ${escapeHtml(fr.specs.capacidade.text)}, ${escapeHtml(fr.specs.motor.text)} e ${escapeHtml(fr.specs.consumo.text)}.</p>
          <div class="tpl-flags">
            ${flagBadges.map(b => `<span class="tpl-pill">${escapeHtml(b)}</span>`).join('')}
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:16px;">
            ${buyBtnHtml}
            <a class="tpl-btn tpl-btn-outline" style="background:rgba(255,255,255,0.1);color:#fff;border-color:rgba(255,255,255,0.4);" href="/calculadora-geladeira">🧮 Calcular litros e conta de luz</a>
            ${renderPinterestButton({
              url: canonicalPath,
              media: fr.img || '/img/pins/pin_11_mdc_geladeira_ideal.jpg',
              description: `${fr.name} — Ficha técnica completa, Nota MDC ${fmtScore(scores.geral)}/10 e preço (${formatBRL(fr.price)}) • Minha Decisão Certa`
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
            <small>Preço de referência (${escapeHtml(fr.store)}):</small><br>
            <strong>${formatBRL(fr.price)}</strong>
          </div>
        </div>
      </div>
    </section>

    <section class="tpl-section">
      <h2>📊 Placar Técnico MDC (0 a 10)</h2>
      <p class="tpl-section-sub">Notas calculadas a partir da ficha técnica oficial (motor Inverter, Selo Procel A+++, capacidade útil, conservação e ergonomia)</p>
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
          <ul>${(fr.pros || []).map(x => `<li>${escapeHtml(x)}</li>`).join('')}</ul>
        </div>
        <div class="tpl-box cons">
          <h3>Pontos de atenção</h3>
          <ul>${(fr.cons || []).map(x => `<li>${escapeHtml(x)}</li>`).join('')}</ul>
        </div>
      </div>
    </section>

    <section class="tpl-section">
      <h2>📋 Ficha Técnica Completa — ${escapeHtml(fr.name)}</h2>
      <p class="tpl-section-sub">Quer confirmar a litragem ideal para sua família e comparar Inverter vs convencional na conta de luz? <a href="/calculadora-geladeira">🧮 Abra a Calculadora de Geladeira →</a></p>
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
      name: fr.name,
      brand: { '@type': 'Brand', name: fr.brand },
      description: `${fr.name}: ${fr.tag}. ${fr.specs.capacidade.text}, ${fr.specs.motor.text} e ${fr.specs.consumo.text}.`,
      image: `${SITE_URL}/${(fr.img || 'img/pins/pin_11_mdc_geladeira_ideal.jpg').replace(/^\/+/, '')}`,
      offers: {
        '@type': 'Offer',
        priceCurrency: 'BRL',
        price: Number(fr.price).toFixed(2),
        availability: 'https://schema.org/InStock',
        url: buyIsExternal ? fr.buyUrl : `${SITE_URL}${canonicalPath}`
      }
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Início', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'Geladeiras', item: `${SITE_URL}/geladeiras` },
        { '@type': 'ListItem', position: 3, name: 'Fichas Técnicas Geladeiras', item: `${SITE_URL}/fichas-geladeiras` },
        { '@type': 'ListItem', position: 4, name: fr.name, item: `${SITE_URL}${canonicalPath}` }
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
    description: `${fr.name} vale a pena? Veja ficha técnica (${fr.specs.capacidade.text}, ${fr.specs.motor.text}, ${fr.specs.consumo.text}), Nota MDC ${fmtScore(scores.geral)}/10 e preço.`,
    canonicalPath,
    ogType: 'product',
    ogImage: fr.img || 'img/pins/pin_11_mdc_geladeira_ideal.jpg',
    activeNav: 'home',
    bodyHtml,
    jsonLd
  });
}

module.exports = { renderFridgePage, computeFridgeScores, shortFridgeName, FRIDGE_SPEC_ROWS };
