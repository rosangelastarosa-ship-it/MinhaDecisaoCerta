/**
 * Template de Ficha Técnica Individual de Air Fryer (/airfryer/<id>).
 */
'use strict';

const { SITE_URL, escapeHtml, formatBRL, fmtScore, renderPinterestButton, renderPage } = require('./layout');

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function round1(v) {
  return Math.round(v * 10) / 10;
}

function shortAirFryerName(name) {
  return String(name || '').replace(/ \(.*?\)$/, '').trim();
}

function computeAirFryerScores(af, priceOverride) {
  const sp = (af && af.specs) || {};
  const s = (k, fb) => (sp[k] && typeof sp[k].score === 'number') ? sp[k].score : fb;

  const capacidade = round1(clamp(s('capacidade', 78) / 10, 4.5, 9.8));
  const potencia = round1(clamp(s('potencia', 80) / 10, 5.0, 9.9));
  const recursos = round1(clamp((s('tipo', 84) * 0.40 + s('painel', 84) * 0.30 + s('recursos', 84) * 0.30) / 10, 5.0, 9.8));
  const praticidade = round1(clamp((s('revestimento', 86) * 0.65 + s('tomada', 82) * 0.35) / 10, 5.5, 9.8));

  const geral = round1(clamp(
    capacidade * 0.32 + potencia * 0.26 + recursos * 0.24 + praticidade * 0.18,
    5.5, 9.7
  ));

  const price = Number(priceOverride || af.price || 320);
  const expected = 7.3 + 2.8 * Math.log10(Math.max(price, 170) / 220);
  const custoBeneficio = round1(clamp(8.1 + (geral - expected) * 1.15, 6.0, 9.7));

  return { geral, custoBeneficio, capacidade, potencia, recursos, praticidade };
}

const AIRFRYER_SPEC_ROWS = [
  { key: 'capacidade', label: 'Capacidade (Litros)', better: 'high', group: 'Tamanho & Potência' },
  { key: 'potencia', label: 'Potência (Watts)', better: 'high', group: 'Tamanho & Potência' },
  { key: 'tipo', label: 'Formato & Circulação', better: 'high', group: 'Formato & Recursos' },
  { key: 'painel', label: 'Painel & Controles', better: 'high', group: 'Formato & Recursos' },
  { key: 'recursos', label: 'Destaques & Acessórios', better: 'high', group: 'Formato & Recursos' },
  { key: 'revestimento', label: 'Antiaderente & Limpeza', better: 'high', group: 'Limpeza & Energia' },
  { key: 'tomada', label: 'Voltagem & Tomada (10A/20A)', better: 'high', group: 'Limpeza & Energia' }
];

function renderAirFryerPage(af, ctx) {
  const { allAirFryers, airfryerDuelsIndex, airfryerDuelSlugSet } = ctx;
  const scores = computeAirFryerScores(af);
  const name = shortAirFryerName(af.name);
  const canonicalPath = `/airfryer/${af.id}`;

  const flagBadges = [];
  if (af.flags?.isOven) flagBadges.push('🍗 Forno Oven');
  else if (af.flags?.isDualBasket) flagBadges.push('🍱 Cesto Duplo');
  else flagBadges.push('🍟 Cesto Único');
  if (af.flags?.isFamilyXL) flagBadges.push('Família Grande (XL)');
  if (af.flags?.isDigital) flagBadges.push('Painel Digital');
  if (af.flags?.hasWindow) flagBadges.push('Visor Transparente');
  if (af.flags?.needs20A) flagBadges.push('⚡ Tomada 20A (127V)');
  if (af.flags?.easyClean) flagBadges.push('Fácil de Limpar');

  const alternatives = allAirFryers
    .filter(other => other.id !== af.id)
    .map(other => ({
      af: other,
      scores: computeAirFryerScores(other),
      diff: Math.abs(other.price - af.price) + (Boolean(other.flags?.isOven) !== Boolean(af.flags?.isOven) ? 180 : 0)
    }))
    .sort((a, b) => a.diff - b.diff)
    .slice(0, 4);

  const relatedDuels = airfryerDuelsIndex.filter(d => d.a.id === af.id || d.b.id === af.id).slice(0, 6);

  const scoreBars = [
    { label: '🍗 Capacidade & Família', val: scores.capacidade },
    { label: '⚡ Potência & Rapidez', val: scores.potencia },
    { label: '✨ Recursos & Painel', val: scores.recursos },
    { label: '🧽 Limpeza & Tomada', val: scores.praticidade },
    { label: '🏆 Custo-Benefício', val: scores.custoBeneficio }
  ];

  let currentGroup = null;
  let tableRowsHtml = '';
  AIRFRYER_SPEC_ROWS.forEach(row => {
    if (row.group && row.group !== currentGroup) {
      currentGroup = row.group;
      tableRowsHtml += `<tr class="group-row"><th colspan="2">${escapeHtml(currentGroup)}</th></tr>\n`;
    }
    const spec = af.specs[row.key] || { text: '—' };
    tableRowsHtml += `<tr><th class="row-label" scope="row">${escapeHtml(row.label)}</th><td>${escapeHtml(spec.text)}</td></tr>\n`;
  });

  const altCardsHtml = alternatives.map(({ af: alt, scores: altSc }) => {
    const slugAB = `${af.id}-vs-${alt.id}`;
    const slugBA = `${alt.id}-vs-${af.id}`;
    const duelHref = airfryerDuelSlugSet.has(slugAB)
      ? `/comparar-airfryer/${slugAB}`
      : (airfryerDuelSlugSet.has(slugBA) ? `/comparar-airfryer/${slugBA}` : `/comparador?cat=airfryers&ids=${af.id},${alt.id}`);
    return `
        <article class="tpl-mini-card">
          <span class="tpl-mini-meta">${escapeHtml(alt.brand)} • ${alt.year} • Nota ${fmtScore(altSc.geral)}/10 · CB ${fmtScore(altSc.custoBeneficio)}</span>
          <h3>${escapeHtml(alt.name)}</h3>
          <span class="tpl-mini-meta">${escapeHtml(alt.tag)}</span>
          <span class="tpl-mini-price">${formatBRL(alt.price)}</span>
          <div class="tpl-mini-links">
            <a href="/airfryer/${alt.id}">📋 Ficha técnica</a>
            <a href="${duelHref}">⚔️ Comparar</a>
          </div>
        </article>`;
  }).join('');

  const duelsSectionHtml = relatedDuels.length
    ? `<section class="tpl-section">
        <h2>⚔️ Comparativos prontos com a ${escapeHtml(name)}</h2>
        <p class="tpl-section-sub">Compare litros, potência, tomada 20A, facilidade de limpeza e preço lado a lado</p>
        <div class="hub-duels-list">
          ${relatedDuels.map(d => `<a class="hub-duel-link" href="/comparar-airfryer/${d.slug}"><span>${escapeHtml(shortAirFryerName(d.a.name))} vs ${escapeHtml(shortAirFryerName(d.b.name))}</span><span>→</span></a>`).join('')}
        </div>
      </section>`
    : '';

  const buyIsExternal = /^https?:\/\//i.test(af.buyUrl || '');
  const buyBtnHtml = buyIsExternal
    ? `<a class="tpl-btn tpl-btn-primary" href="${escapeHtml(af.buyUrl)}" target="_blank" rel="nofollow sponsored noopener noreferrer">🛒 Ver oferta na ${escapeHtml(af.store)}</a>`
    : `<a class="tpl-btn tpl-btn-primary" href="/airfryers">🍟 Ver no Guia de Air Fryers</a>`;

  const altBuyBtnHtml = /^https?:\/\//i.test(af.altBuyUrl || '')
    ? `<a class="tpl-btn tpl-btn-outline" style="background:rgba(255,255,255,0.1);color:#fff;border-color:rgba(255,255,255,0.4);" href="${escapeHtml(af.altBuyUrl)}" target="_blank" rel="nofollow sponsored noopener noreferrer">🛍️ Conferir também na Shopee</a>`
    : '';

  const watts = (af.specs.potencia && af.specs.potencia.num) || 1500;
  const costPer30Min = ((watts / 1000) * 0.5 * 0.7 * 0.88).toFixed(2).replace('.', ',');
  const costPerMonth = ((watts / 1000) * 0.5 * 0.7 * 0.88 * 30).toFixed(2).replace('.', ',');

  const faqs = [
    {
      q: `A ${name} é boa e vale a pena em 2026/2027?`,
      a: `A ${af.name} alcança Nota Geral ${fmtScore(scores.geral)}/10 e Custo-Benefício ${fmtScore(scores.custoBeneficio)}/10 no MDC. Destaca-se por ${af.specs.capacidade.text}, ${af.specs.potencia.text} e ${af.specs.tipo.text}, na faixa de ${formatBRL(af.price)}.`
    },
    {
      q: `A ${name} precisa de tomada 20A (pino grosso)?`,
      a: af.flags?.needs20A
        ? `Sim, na versão 127V (110V) modelos de ${watts}W exigem tomada dedicada de 20A (pino mais grosso). Nunca use benjamim ("T") ou adaptadores baratos para evitar aquecimento.`
        : `${af.specs.tomada.text}. Confira sempre a voltagem (127V ou 220V) da sua cozinha antes de finalizar o pedido.`
    },
    {
      q: `Quanto a ${name} (${watts}W) gasta na conta de luz por mês?`,
      a: `Usando 30 minutos por dia (com ciclo efetivo do termostato em ~70% e tarifa média de R$ 0,88/kWh), o gasto estimado é de cerca de R$ ${costPer30Min} por preparo — aproximadamente R$ ${costPerMonth} por mês. Simule sua tarifa exata na nossa Calculadora de Air Fryer (/calculadora-airfryer).`
    }
  ];

  const bodyHtml = `
    <nav class="tpl-breadcrumb" aria-label="Breadcrumb">
      <a href="/">Início</a> <span>›</span>
      <a href="/airfryers">Air Fryers</a> <span>›</span>
      <a href="/fichas-airfryers">Fichas Técnicas</a> <span>›</span>
      <span>${escapeHtml(af.name)}</span>
    </nav>

    <section class="tpl-hero-card">
      <div class="tpl-hero-grid">
        <div>
          <span class="tpl-kicker">${escapeHtml(af.brand)} • Ficha Técnica ${af.year}</span>
          <h1>${escapeHtml(af.name)} — Ficha Técnica e Nota MDC</h1>
          <p class="tpl-hero-sub">${escapeHtml(af.tag)}. ${escapeHtml(af.specs.capacidade.text)}, ${escapeHtml(af.specs.potencia.text)}, ${escapeHtml(af.specs.painel.text)}.</p>
          <div class="tpl-flags">
            ${flagBadges.map(b => `<span class="tpl-pill">${escapeHtml(b)}</span>`).join('')}
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:16px;">
            ${buyBtnHtml}
            ${altBuyBtnHtml}
            <a class="tpl-btn tpl-btn-outline" style="background:rgba(255,255,255,0.1);color:#fff;border-color:rgba(255,255,255,0.4);" href="/comparador?cat=airfryers&ids=${escapeHtml(af.id)}">⚖️ Comparar lado a lado</a>
            <a class="tpl-btn tpl-btn-outline" style="background:rgba(255,255,255,0.1);color:#fff;border-color:rgba(255,255,255,0.4);" href="/calculadora-airfryer">🧮 Calcular litros e luz</a>
            ${renderPinterestButton({
              url: canonicalPath,
              media: af.img || '/img/pins/pin_05_mdc_guia_airfryer.jpg',
              description: `${af.name} — Ficha técnica completa, Nota MDC ${fmtScore(scores.geral)}/10 e preço (${formatBRL(af.price)}) • Minha Decisão Certa`
            })}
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
            <small>Preço de referência (${escapeHtml(af.store)}):</small><br>
            <strong>${formatBRL(af.price)}</strong>
          </div>
        </div>
      </div>
    </section>

    <section class="tpl-section">
      <h2>📊 Placar Técnico MDC (0 a 10)</h2>
      <p class="tpl-section-sub">Notas calculadas a partir da ficha técnica oficial (litros úteis, potência em Watts, formato/painel, revestimento e tomada)</p>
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
          <ul>${(af.pros || []).map(x => `<li>${escapeHtml(x)}</li>`).join('')}</ul>
        </div>
        <div class="tpl-box cons">
          <h3>Pontos de atenção</h3>
          <ul>${(af.cons || []).map(x => `<li>${escapeHtml(x)}</li>`).join('')}</ul>
        </div>
      </div>
    </section>

    <section class="tpl-section">
      <h2>📋 Ficha Técnica Completa — ${escapeHtml(af.name)}</h2>
      <p class="tpl-section-sub">Quer descobrir quantos litros cabem na sua família e o gasto mensal na conta de luz? <a href="/calculadora-airfryer">🧮 Abra a Calculadora de Air Fryer →</a></p>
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
      name: af.name,
      brand: { '@type': 'Brand', name: af.brand },
      description: `${af.name}: ${af.tag}. ${af.specs.capacidade.text}, ${af.specs.potencia.text} e ${af.specs.tipo.text}.`,
      image: `${SITE_URL}/${(af.img || 'img/pins/pin_05_mdc_guia_airfryer.jpg').replace(/^\/+/, '')}`,
      offers: {
        '@type': 'Offer',
        priceCurrency: 'BRL',
        price: Number(af.price).toFixed(2),
        availability: 'https://schema.org/InStock',
        url: buyIsExternal ? af.buyUrl : `${SITE_URL}${canonicalPath}`
      }
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Início', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'Air Fryers', item: `${SITE_URL}/airfryers` },
        { '@type': 'ListItem', position: 3, name: 'Fichas Técnicas Air Fryers', item: `${SITE_URL}/fichas-airfryers` },
        { '@type': 'ListItem', position: 4, name: af.name, item: `${SITE_URL}${canonicalPath}` }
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
    description: `${af.name} vale a pena? Veja ficha técnica (${af.specs.capacidade.text}, ${af.specs.potencia.text}, tomada 20A), Nota MDC ${fmtScore(scores.geral)}/10 e preço.`,
    canonicalPath,
    ogType: 'product',
    ogImage: af.img || 'img/pins/pin_05_mdc_guia_airfryer.jpg',
    activeNav: 'airfryers',
    bodyHtml,
    jsonLd
  });
}

module.exports = { renderAirFryerPage, computeAirFryerScores, shortAirFryerName, AIRFRYER_SPEC_ROWS };
