/**
 * Template de Ficha Técnica Individual de Notebook (/notebook/<id>).
 */
'use strict';

const { SITE_URL, escapeHtml, formatBRL, fmtScore, renderPinterestButton, renderPage } = require('./layout');

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function round1(v) {
  return Math.round(v * 10) / 10;
}

function shortNotebookName(name) {
  return String(name || '').replace(/ \(.*?\)$/, '').trim();
}

function computeNotebookScores(nb, priceOverride) {
  const sp = (nb && nb.specs) || {};
  const s = (k, fb) => (sp[k] && typeof sp[k].score === 'number') ? sp[k].score : fb;

  const desempenho = round1(clamp((s('processador', 82) * 0.55 + s('ram', 80) * 0.25 + s('gpu', 72) * 0.20) / 10, 5.0, 9.9));
  const tela = round1(clamp(s('tela', 82) / 10, 5.0, 9.9));
  const bateria = round1(clamp((s('bateria', 80) * 0.65 + s('portabilidade', 82) * 0.35) / 10, 4.5, 9.9));
  const armazenamento = round1(clamp((s('armazenamento', 82) * 0.65 + s('sistema', 84) * 0.35) / 10, 5.5, 9.8));

  const geral = round1(clamp(
    desempenho * 0.36 + tela * 0.24 + bateria * 0.22 + armazenamento * 0.18,
    5.5, 9.8
  ));

  const price = Number(priceOverride || nb.price || 3600);
  const expected = 6.9 + 3.4 * Math.log10(Math.max(price, 2000) / 2300);
  const custoBeneficio = round1(clamp(8.0 + (geral - expected) * 1.15, 5.8, 9.7));

  return { geral, custoBeneficio, desempenho, tela, bateria, armazenamento };
}

const NOTEBOOK_SPEC_ROWS = [
  { key: 'processador', label: 'Processador (CPU)', better: 'high', group: 'Desempenho & Gráficos' },
  { key: 'gpu', label: 'Placa de Vídeo (GPU)', better: 'high', group: 'Desempenho & Gráficos' },
  { key: 'ram', label: 'Memória RAM', better: 'high', group: 'Memória & Armazenamento' },
  { key: 'armazenamento', label: 'Armazenamento (SSD)', better: 'high', group: 'Memória & Armazenamento' },
  { key: 'tela', label: 'Tela & Taxa de Atualização', better: 'high', group: 'Tela & Mobilidade' },
  { key: 'bateria', label: 'Bateria & Autonomia', better: 'high', group: 'Tela & Mobilidade' },
  { key: 'portabilidade', label: 'Peso & Construção', better: 'high', group: 'Tela & Mobilidade' },
  { key: 'sistema', label: 'Sistema Operacional', better: 'high', group: 'Sistema' }
];

function renderNotebookPage(nb, ctx) {
  const { allNotebooks, notebookDuelsIndex, notebookDuelSlugSet } = ctx;
  const scores = computeNotebookScores(nb);
  const name = shortNotebookName(nb.name);
  const canonicalPath = `/notebook/${nb.id}`;

  const flagBadges = [];
  if (nb.flags?.isGamer) flagBadges.push('🎮 Notebook Gamer');
  else if (nb.flags?.isMacOs) flagBadges.push('🍎 Apple macOS');
  else if (nb.flags?.isUltrabook) flagBadges.push('🪶 Leve / Mobilidade');
  else flagBadges.push('💼 Trabalho & Estudo');
  if (nb.flags?.hasDedicatedGpu) flagBadges.push('GPU Dedicada RTX');
  if (nb.flags?.has16GbRam) flagBadges.push('16GB RAM');
  if (nb.flags?.isIpsOrOled) flagBadges.push('Tela IPS / OLED / Retina');
  if (nb.flags?.isWindows) flagBadges.push('Windows 11');

  const alternatives = allNotebooks
    .filter(other => other.id !== nb.id)
    .map(other => ({
      nb: other,
      scores: computeNotebookScores(other),
      diff: Math.abs(other.price - nb.price) + (Boolean(other.flags?.isGamer) !== Boolean(nb.flags?.isGamer) ? 1200 : 0)
    }))
    .sort((a, b) => a.diff - b.diff)
    .slice(0, 4);

  const relatedDuels = notebookDuelsIndex.filter(d => d.a.id === nb.id || d.b.id === nb.id).slice(0, 6);

  const scoreBars = [
    { label: '⚡ Desempenho & GPU', val: scores.desempenho },
    { label: '🖥️ Tela & Cores', val: scores.tela },
    { label: '🔋 Bateria & Portabilidade', val: scores.bateria },
    { label: '💾 SSD & Sistema', val: scores.armazenamento },
    { label: '🏆 Custo-Benefício', val: scores.custoBeneficio }
  ];

  let currentGroup = null;
  let tableRowsHtml = '';
  NOTEBOOK_SPEC_ROWS.forEach(row => {
    if (row.group && row.group !== currentGroup) {
      currentGroup = row.group;
      tableRowsHtml += `<tr class="group-row"><th colspan="2">${escapeHtml(currentGroup)}</th></tr>\n`;
    }
    const spec = nb.specs[row.key] || { text: '—' };
    tableRowsHtml += `<tr><th class="row-label" scope="row">${escapeHtml(row.label)}</th><td>${escapeHtml(spec.text)}</td></tr>\n`;
  });

  const altCardsHtml = alternatives.map(({ nb: alt, scores: altSc }) => {
    const slugAB = `${nb.id}-vs-${alt.id}`;
    const slugBA = `${alt.id}-vs-${nb.id}`;
    const duelHref = notebookDuelSlugSet.has(slugAB)
      ? `/comparar-notebook/${slugAB}`
      : (notebookDuelSlugSet.has(slugBA) ? `/comparar-notebook/${slugBA}` : `/comparador?cat=notebooks&ids=${nb.id},${alt.id}`);
    return `
        <article class="tpl-mini-card">
          <span class="tpl-mini-meta">${escapeHtml(alt.brand)} • ${alt.year} • Nota ${fmtScore(altSc.geral)}/10 · CB ${fmtScore(altSc.custoBeneficio)}</span>
          <h3>${escapeHtml(alt.name)}</h3>
          <span class="tpl-mini-meta">${escapeHtml(alt.tag)}</span>
          <span class="tpl-mini-price">${formatBRL(alt.price)}</span>
          <div class="tpl-mini-links">
            <a href="/notebook/${alt.id}">📋 Ficha técnica</a>
            <a href="${duelHref}">⚔️ Comparar</a>
          </div>
        </article>`;
  }).join('');

  const duelsSectionHtml = relatedDuels.length
    ? `<section class="tpl-section">
        <h2>⚔️ Comparativos prontos com o ${escapeHtml(name)}</h2>
        <p class="tpl-section-sub">Compare processador, RAM, placa de vídeo, tela, bateria e preço lado a lado</p>
        <div class="hub-duels-list">
          ${relatedDuels.map(d => `<a class="hub-duel-link" href="/comparar-notebook/${d.slug}"><span>${escapeHtml(shortNotebookName(d.a.name))} vs ${escapeHtml(shortNotebookName(d.b.name))}</span><span>→</span></a>`).join('')}
        </div>
      </section>`
    : '';

  const buyIsExternal = /^https?:\/\//i.test(nb.buyUrl || '');
  const buyBtnHtml = buyIsExternal
    ? `<a class="tpl-btn tpl-btn-primary" href="${escapeHtml(nb.buyUrl)}" target="_blank" rel="nofollow sponsored noopener noreferrer">🛒 Ver oferta na ${escapeHtml(nb.store)}</a>`
    : `<a class="tpl-btn tpl-btn-primary" href="/notebooks">💻 Ver no Guia de Notebooks</a>`;

  const reviewBtnHtml = (nb.articleUrl && nb.articleUrl !== '/notebooks' && nb.articleUrl !== '/calculadora-notebook')
    ? `<a class="tpl-btn tpl-btn-outline" style="background:rgba(255,255,255,0.1);color:#fff;border-color:rgba(255,255,255,0.4);" href="${escapeHtml(nb.articleUrl)}">📖 Ler review / guia</a>`
    : '';

  const faqs = [
    {
      q: `O ${name} é bom e vale a pena em 2026/2027?`,
      a: `O ${nb.name} atinge Nota Geral ${fmtScore(scores.geral)}/10 e Custo-Benefício ${fmtScore(scores.custoBeneficio)}/10 no MDC. Destaca-se por ${nb.specs.processador.text}, ${nb.specs.ram.text} e ${nb.specs.tela.text}, na faixa de ${formatBRL(nb.price)}.`
    },
    {
      q: `O ${name} roda jogos pesados e edição de vídeo?`,
      a: nb.flags?.hasDedicatedGpu
        ? `Sim! Por contar com ${nb.specs.gpu.text} e ${nb.specs.processador.text}, este modelo roda jogos modernos, edição de vídeo e projetos 3D com folga.`
        : `Ele usa ${nb.specs.gpu.text}, excelente para estudos, trabalho, navegador com muitas abas e jogos leves. Para jogos AAA pesados ou render 3D intenso, prefira um notebook gamer com GPU dedicada RTX (como o Lenovo LOQ IRX9).`
    },
    {
      q: `Qual a configuração ideal de RAM e SSD para o meu perfil?`,
      a: `Este modelo vem com ${nb.specs.ram.text} e ${nb.specs.armazenamento.text}. Se estiver em dúvida entre 8 GB ou 16 GB, Windows ou Linux, teste grátis nossa Calculadora de Notebook Ideal (/calculadora-notebook).`
    }
  ];

  const bodyHtml = `
    <nav class="tpl-breadcrumb" aria-label="Breadcrumb">
      <a href="/">Início</a> <span>›</span>
      <a href="/notebooks">Notebooks</a> <span>›</span>
      <a href="/fichas-notebooks">Fichas Técnicas</a> <span>›</span>
      <span>${escapeHtml(nb.name)}</span>
    </nav>

    <section class="tpl-hero-card">
      <div class="tpl-hero-grid">
        <div>
          <span class="tpl-kicker">${escapeHtml(nb.brand)} • Ficha Técnica ${nb.year}</span>
          <h1>${escapeHtml(nb.name)} — Ficha Técnica e Nota MDC</h1>
          <p class="tpl-hero-sub">${escapeHtml(nb.tag)}. ${escapeHtml(nb.specs.processador.text)}, ${escapeHtml(nb.specs.ram.text)}, ${escapeHtml(nb.specs.armazenamento.text)} e ${escapeHtml(nb.specs.tela.text)}.</p>
          <div class="tpl-flags">
            ${flagBadges.map(b => `<span class="tpl-pill">${escapeHtml(b)}</span>`).join('')}
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:16px;">
            ${buyBtnHtml}
            <a class="tpl-btn tpl-btn-outline" style="background:rgba(255,255,255,0.1);color:#fff;border-color:rgba(255,255,255,0.4);" href="/comparador?cat=notebooks&ids=${escapeHtml(nb.id)}">⚖️ Comparar lado a lado</a>
            <a class="tpl-btn tpl-btn-outline" style="background:rgba(255,255,255,0.1);color:#fff;border-color:rgba(255,255,255,0.4);" href="/calculadora-notebook">🧮 Calculadora de Notebook</a>
            ${renderPinterestButton({
              url: canonicalPath,
              media: nb.img || '/img/pins/pin_07_mdc_acer_aspire_5.jpg',
              description: `${nb.name} — Ficha técnica completa, Nota MDC ${fmtScore(scores.geral)}/10 e preço (${formatBRL(nb.price)}) • Minha Decisão Certa`
            })}
            ${reviewBtnHtml}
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
            <small>Preço de referência (${escapeHtml(nb.store)}):</small><br>
            <strong>${formatBRL(nb.price)}</strong>
          </div>
        </div>
      </div>
    </section>

    <section class="tpl-section">
      <h2>📊 Placar Técnico MDC (0 a 10)</h2>
      <p class="tpl-section-sub">Notas calculadas a partir da ficha técnica oficial (CPU, GPU dedicada/integrada, RAM, painel IPS/OLED/144Hz, bateria e SSD)</p>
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
          <ul>${(nb.pros || []).map(x => `<li>${escapeHtml(x)}</li>`).join('')}</ul>
        </div>
        <div class="tpl-box cons">
          <h3>Pontos de atenção</h3>
          <ul>${(nb.cons || []).map(x => `<li>${escapeHtml(x)}</li>`).join('')}</ul>
        </div>
      </div>
    </section>

    <section class="tpl-section">
      <h2>📋 Ficha Técnica Completa — ${escapeHtml(nb.name)}</h2>
      <p class="tpl-section-sub">Quer descobrir a configuração exata de CPU, RAM e sistema operacional para seu uso? <a href="/calculadora-notebook">🧮 Abra a Calculadora de Notebook Ideal →</a></p>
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
      <h2>🔄 Notebooks próximos na mesma faixa</h2>
      <p class="tpl-section-sub">Compare antes de fechar a compra</p>
      <div class="tpl-cards-grid">${altCardsHtml}
      </div>
    </section>

    <section class="tpl-section">
      <h2>❓ Perguntas frequentes sobre o ${escapeHtml(name)}</h2>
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
      name: nb.name,
      brand: { '@type': 'Brand', name: nb.brand },
      description: `${nb.name}: ${nb.tag}. ${nb.specs.processador.text}, ${nb.specs.ram.text}, ${nb.specs.armazenamento.text} e ${nb.specs.tela.text}.`,
      image: `${SITE_URL}/${(nb.img || 'img/pins/pin_07_mdc_acer_aspire_5.jpg').replace(/^\/+/, '')}`,
      offers: {
        '@type': 'Offer',
        priceCurrency: 'BRL',
        price: Number(nb.price).toFixed(2),
        availability: 'https://schema.org/InStock',
        url: buyIsExternal ? nb.buyUrl : `${SITE_URL}${canonicalPath}`
      }
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Início', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'Notebooks', item: `${SITE_URL}/notebooks` },
        { '@type': 'ListItem', position: 3, name: 'Fichas Técnicas Notebooks', item: `${SITE_URL}/fichas-notebooks` },
        { '@type': 'ListItem', position: 4, name: nb.name, item: `${SITE_URL}${canonicalPath}` }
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
    description: `${nb.name} vale a pena? Veja ficha técnica (${nb.specs.processador.text}, ${nb.specs.ram.text}, ${nb.specs.tela.text}), Nota MDC ${fmtScore(scores.geral)}/10 e preço.`,
    canonicalPath,
    ogType: 'product',
    ogImage: nb.img || 'img/pins/pin_07_mdc_acer_aspire_5.jpg',
    activeNav: 'notebooks',
    bodyHtml,
    jsonLd
  });
}

module.exports = { renderNotebookPage, computeNotebookScores, shortNotebookName, NOTEBOOK_SPEC_ROWS };
