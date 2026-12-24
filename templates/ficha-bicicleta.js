/**
 * Template de Ficha Técnica Individual de Bicicleta (/bicicleta/<id>).
 * Inclui motor de notas transparente MDC (Quadro, Câmbio, Freios, Conforto, Custo-Benefício),
 * tabela agrupada, integração com a Calculadora de Tamanho de Bicicleta (/calculadora-bicicleta),
 * prós/contras, alternativas, duelos relacionados, botão Salvar no Pinterest e FAQ Schema.org.
 */
'use strict';

const { SITE_URL, escapeHtml, formatBRL, fmtScore, renderPinterestButton, renderPage } = require('./layout');

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function round1(v) {
  return Math.round(v * 10) / 10;
}

function shortBikeName(name) {
  return String(name || '').replace(/ \(.*?\)$/, '').trim();
}

function computeBikeScores(bike) {
  const sp = (bike && bike.specs) || {};
  const s = (k, fb) => (sp[k] && typeof sp[k].score === 'number') ? sp[k].score : fb;

  const quadro = round1(clamp((s('quadro', 75) * 0.65 + s('aro', 80) * 0.35) / 10, 4.5, 9.8));
  const cambio = round1(clamp(s('marchas', 72) / 10, 4.5, 9.8));
  const freios = round1(clamp(s('freios', 72) / 10, 4.5, 9.8));
  const conforto = round1(clamp((s('suspensao', 72) * 0.55 + s('indicacao', 78) * 0.45) / 10, 4.5, 9.8));

  const geral = round1(clamp(
    quadro * 0.32 + cambio * 0.25 + freios * 0.25 + conforto * 0.18,
    5.0, 9.7
  ));

  const price = Number(bike.price || 1200);
  const expected = 6.2 + 3.2 * Math.log10(Math.max(price, 600) / 700);
  const custoBeneficio = round1(clamp(7.9 + (geral - expected) * 1.15, 5.8, 9.6));

  return { geral, custoBeneficio, quadro, cambio, freios, conforto };
}

const BIKE_SPEC_ROWS = [
  { key: 'aro', label: 'Aro & Rodas', better: 'high', group: 'Quadro & Geometria' },
  { key: 'quadro', label: 'Material do Quadro', better: 'high', group: 'Quadro & Geometria' },
  { key: 'altura', label: 'Tamanhos & Altura Recomendada', better: null, group: 'Quadro & Geometria' },
  { key: 'marchas', label: 'Câmbio & Marchas', better: 'high', group: 'Transmissão & Freios' },
  { key: 'freios', label: 'Sistema de Freios', better: 'high', group: 'Transmissão & Freios' },
  { key: 'suspensao', label: 'Suspensão / Conforto', better: 'high', group: 'Conforto & Indicação' },
  { key: 'indicacao', label: 'Uso Recomendado', better: null, group: 'Conforto & Indicação' }
];

function renderBikePage(bike, ctx) {
  const { allBikes, bikeDuelsIndex, bikeDuelSlugSet } = ctx;
  const scores = computeBikeScores(bike);
  const name = shortBikeName(bike.name);
  const canonicalPath = `/bicicleta/${bike.id}`;

  const flagBadges = [];
  if (bike.flags?.isEletrica) flagBadges.push('⚡ Elétrica 250W');
  else if (bike.flags?.isAro29) flagBadges.push('Aro 29');
  else flagBadges.push(bike.specs.aro.text.split('(')[0].trim());
  if (bike.flags?.isAluminio) flagBadges.push('Alumínio 6061');
  if (bike.flags?.hasHidraulico) flagBadges.push('Freio Hidráulico');
  if (bike.flags?.hasShimano) flagBadges.push('Shimano');

  const alternatives = allBikes
    .filter(other => other.id !== bike.id)
    .map(other => ({
      bike: other,
      scores: computeBikeScores(other),
      diff: Math.abs(other.price - bike.price)
    }))
    .sort((a, b) => a.diff - b.diff)
    .slice(0, 4);

  const relatedDuels = bikeDuelsIndex.filter(d => d.a.id === bike.id || d.b.id === bike.id).slice(0, 6);

  const scoreBars = [
    { label: '🚲 Quadro & Aro', val: scores.quadro },
    { label: '⚙️ Câmbio & Marchas', val: scores.cambio },
    { label: '🛑 Freios & Segurança', val: scores.freios },
    { label: '🛣️ Conforto & Uso', val: scores.conforto },
    { label: '🏆 Custo-Benefício', val: scores.custoBeneficio }
  ];

  let currentGroup = null;
  let tableRowsHtml = '';
  BIKE_SPEC_ROWS.forEach(row => {
    if (row.group && row.group !== currentGroup) {
      currentGroup = row.group;
      tableRowsHtml += `<tr class="group-row"><th colspan="2">${escapeHtml(currentGroup)}</th></tr>\n`;
    }
    const spec = bike.specs[row.key] || { text: '—' };
    tableRowsHtml += `<tr><th class="row-label" scope="row">${escapeHtml(row.label)}</th><td>${escapeHtml(spec.text)}</td></tr>\n`;
  });

  const altCardsHtml = alternatives.map(({ bike: alt, scores: altSc }) => {
    const slugAB = `${bike.id}-vs-${alt.id}`;
    const slugBA = `${alt.id}-vs-${bike.id}`;
    const duelHref = bikeDuelSlugSet.has(slugAB)
      ? `/comparar-bicicleta/${slugAB}`
      : (bikeDuelSlugSet.has(slugBA) ? `/comparar-bicicleta/${slugBA}` : `/fichas-bicicletas`);
    return `
        <article class="tpl-mini-card">
          <span class="tpl-mini-meta">${escapeHtml(alt.brand)} • ${alt.year} • Nota ${fmtScore(altSc.geral)}/10 · CB ${fmtScore(altSc.custoBeneficio)}</span>
          <h3>${escapeHtml(alt.name)}</h3>
          <span class="tpl-mini-meta">${escapeHtml(alt.tag)}</span>
          <span class="tpl-mini-price">${formatBRL(alt.price)}</span>
          <div class="tpl-mini-links">
            <a href="/bicicleta/${alt.id}">📋 Ficha técnica</a>
            <a href="${duelHref}">⚔️ Comparar</a>
          </div>
        </article>`;
  }).join('');

  const duelsSectionHtml = relatedDuels.length
    ? `<section class="tpl-section">
        <h2>⚔️ Comparativos prontos com a ${escapeHtml(name)}</h2>
        <p class="tpl-section-sub">Veja quem vence em quadro, câmbio Shimano, freios e custo-benefício</p>
        <div class="hub-duels-list">
          ${relatedDuels.map(d => `<a class="hub-duel-link" href="/comparar-bicicleta/${d.slug}"><span>${escapeHtml(shortBikeName(d.a.name))} vs ${escapeHtml(shortBikeName(d.b.name))}</span><span>→</span></a>`).join('')}
        </div>
      </section>`
    : '';

  const buyIsExternal = /^https?:\/\//i.test(bike.buyUrl || '');
  const buyBtnHtml = buyIsExternal
    ? `<a class="tpl-btn tpl-btn-primary" href="${escapeHtml(bike.buyUrl)}" target="_blank" rel="nofollow sponsored noopener noreferrer">🛒 Ver oferta na ${escapeHtml(bike.store)}</a>`
    : `<a class="tpl-btn tpl-btn-primary" href="/bicicletas">🚴 Ver no Guia de Bicicletas</a>`;

  const faqs = [
    {
      q: `A bicicleta ${name} é boa e vale a pena?`,
      a: `A ${bike.name} alcança Nota Geral ${fmtScore(scores.geral)}/10 e Custo-Benefício ${fmtScore(scores.custoBeneficio)}/10 no MDC. Destaca-se por ${bike.specs.quadro.text}, ${bike.specs.marchas.text} e ${bike.specs.freios.text}, na faixa de ${formatBRL(bike.price)}.`
    },
    {
      q: `Qual tamanho de quadro escolher para a ${name}?`,
      a: `Referência deste modelo: ${bike.specs.altura.text}. Use nossa Calculadora Gratuita de Tamanho de Bicicleta (/calculadora-bicicleta) com sua altura e cavalo para descobrir o quadro exato (15", 17", 19" ou 21").`
    },
    {
      q: `A ${name} chega montada ao comprar online?`,
      a: `Bicicletas compradas na Amazon ou Shopee chegam pré-montadas na caixa (por segurança no transporte). Recomendamos levar a uma bicicletaria local para montagem final, aperto de torque e regulagem de câmbio/freios antes do primeiro pedal.`
    }
  ];

  const bodyHtml = `
    <nav class="tpl-breadcrumb" aria-label="Breadcrumb">
      <a href="/">Início</a> <span>›</span>
      <a href="/bicicletas">Bicicletas</a> <span>›</span>
      <a href="/fichas-bicicletas">Fichas Técnicas de Bicicletas</a> <span>›</span>
      <span>${escapeHtml(bike.name)}</span>
    </nav>

    <section class="tpl-hero-card">
      <div class="tpl-hero-grid">
        <div>
          <span class="tpl-kicker">${escapeHtml(bike.brand)} • Ficha Técnica ${bike.year}</span>
          <h1>${escapeHtml(bike.name)} — Ficha Técnica e Nota MDC</h1>
          <p class="tpl-hero-sub">${escapeHtml(bike.tag)}. ${escapeHtml(bike.specs.aro.text)}, quadro em ${escapeHtml(bike.specs.quadro.text)}, ${escapeHtml(bike.specs.marchas.text)} e ${escapeHtml(bike.specs.freios.text)}.</p>
          <div class="tpl-flags">
            ${flagBadges.map(b => `<span class="tpl-pill">${escapeHtml(b)}</span>`).join('')}
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:16px;">
            ${buyBtnHtml}
            <a class="tpl-btn tpl-btn-outline" style="background:rgba(255,255,255,0.1);color:#fff;border-color:rgba(255,255,255,0.4);" href="/calculadora-bicicleta">📏 Calcular meu tamanho de quadro</a>
            ${renderPinterestButton({
              url: canonicalPath,
              media: bike.img || '/img/oggi_hacker.png',
              description: `${bike.name} — Ficha técnica completa, Nota MDC ${fmtScore(scores.geral)}/10 e preço (${formatBRL(bike.price)}) • Minha Decisão Certa`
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
            <small>Preço de referência (${escapeHtml(bike.store)}):</small><br>
            <strong>${formatBRL(bike.price)}</strong>
          </div>
        </div>
      </div>
    </section>

    <section class="tpl-section">
      <h2>📊 Placar Técnico MDC (0 a 10)</h2>
      <p class="tpl-section-sub">Avaliação transparente de quadro/aro, transmissão, freios, conforto e relação custo-benefício no Brasil</p>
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
          <ul>${(bike.pros || []).map(x => `<li>${escapeHtml(x)}</li>`).join('')}</ul>
        </div>
        <div class="tpl-box cons">
          <h3>Pontos de atenção</h3>
          <ul>${(bike.cons || []).map(x => `<li>${escapeHtml(x)}</li>`).join('')}</ul>
        </div>
      </div>
    </section>

    <section class="tpl-section">
      <h2>📋 Ficha Técnica Completa — ${escapeHtml(bike.name)}</h2>
      <p class="tpl-section-sub">Dúvida entre quadro 15", 17", 19" ou 21"? <a href="/calculadora-bicicleta">📏 Use a Calculadora de Tamanho de Bicicleta →</a></p>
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
      <h2>🔄 Bicicletas próximas na mesma faixa de preço</h2>
      <p class="tpl-section-sub">Compare antes de escolher sua bike</p>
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
      name: bike.name,
      brand: { '@type': 'Brand', name: bike.brand },
      description: `${bike.name}: ${bike.tag}. ${bike.specs.quadro.text}, ${bike.specs.marchas.text} e ${bike.specs.freios.text}.`,
      image: `${SITE_URL}/${(bike.img || 'img/oggi_hacker.png').replace(/^\/+/, '')}`,
      offers: {
        '@type': 'Offer',
        priceCurrency: 'BRL',
        price: Number(bike.price).toFixed(2),
        availability: 'https://schema.org/InStock',
        url: buyIsExternal ? bike.buyUrl : `${SITE_URL}${canonicalPath}`
      }
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Início', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'Bicicletas', item: `${SITE_URL}/bicicletas` },
        { '@type': 'ListItem', position: 3, name: 'Fichas Técnicas de Bicicletas', item: `${SITE_URL}/fichas-bicicletas` },
        { '@type': 'ListItem', position: 4, name: bike.name, item: `${SITE_URL}${canonicalPath}` }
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
    description: `A bicicleta ${bike.name} é boa? Veja ficha técnica (${bike.specs.quadro.text}, ${bike.specs.marchas.text}, ${bike.specs.freios.text}), Nota MDC ${fmtScore(scores.geral)}/10 e preço.`,
    canonicalPath,
    ogType: 'product',
    ogImage: bike.img || 'img/oggi_hacker.png',
    activeNav: 'home',
    bodyHtml,
    jsonLd
  });
}

module.exports = { renderBikePage, computeBikeScores, shortBikeName, BIKE_SPEC_ROWS };
