/**
 * Template de Ficha Técnica Individual (/celular/<id>).
 * Gera páginas estáticas estilo TudoCelular com placar transparente,
 * tabela completa agrupada, prós/contras, alternativas na mesma faixa,
 * duelos relacionados e FAQ em Schema.org.
 */
'use strict';

const { SITE_URL, escapeHtml, formatBRL, fmtScore, renderPinterestButton, renderPage } = require('./layout');
const { renderPriceHistorySection } = require('./price-chart');

function shortName(name) {
  return String(name || '').replace(/ \(.*?\)$/, '').trim();
}

function buildPhoneSeoTitle(phone) {
  const sn = shortName(phone.name);
  const full = String(phone.name || '');
  if (/iPhone/i.test(full)) {
    const clean = full.replace(/^Apple\s+/i, '');
    const t = `${clean}: Ficha Técnica, Bateria e Preço 2027`;
    if (t.length <= 60) return t;
  }
  const t1 = `${sn}: Ficha Técnica, Câmera e Preço 2027`;
  if (t1.length <= 60) return t1;
  const t2 = `${sn}: Ficha Técnica e Preço (2027)`;
  if (t2.length <= 60) return t2;
  return `${sn}: Ficha Técnica e Preço`;
}

function buildPhoneSeoDescription(phone, scores) {
  const base = `Ficha técnica completa do ${phone.name}: ${phone.specs.processador.text}, câmera ${phone.specs.camera.text}, bateria ${phone.specs.bateria.text}, prós, contras e nota ${fmtScore(scores.geral)}/10.`;
  if (base.length <= 160) return base;
  const compact = `Ficha técnica do ${shortName(phone.name)}: ${phone.specs.processador.text}, bateria ${phone.specs.bateria.text}, câmeras, prós, contras e preço em 2027.`;
  if (compact.length <= 160) return compact;
  return compact.slice(0, 157).replace(/\s+\S*$/, '') + '...';
}

function buildFaqItems(phone, scores) {
  const f = phone.flags || {};
  const name = shortName(phone.name);
  return [
    {
      q: `O ${name} tem 5G e NFC para pagamento por aproximação?`,
      a: `${f.has5g ? 'Sim, o ' + name + ' possui conectividade 5G' : 'Não, esta versão do ' + name + ' opera em rede 4G'}. Quanto a pagamentos por aproximação, ${f.hasNfc ? 'ele conta com NFC integrado' : 'esta versão não possui NFC'}. Conectividade completa: ${phone.specs.conectividade.text}.`
    },
    {
      q: `O ${name} é resistente à água?`,
      a: `${f.hasIp68 ? 'Sim, conta com proteção real contra água (' + phone.specs.protecao.text + ').' : 'Não possui certificação para submersão — a especificação oficial é: ' + phone.specs.protecao.text + '.'}`
    },
    {
      q: `Como é a bateria e o carregamento do ${name}?`,
      a: `O ${name} traz bateria de ${phone.specs.bateria.text} com carregamento de ${phone.specs.carregamento.text}, atingindo nota ${fmtScore(scores.bateria)}/10 no quesito Bateria & Recarga do MDC.`
    },
    {
      q: `O ${name} vale a pena em 2027 pelo preço atual?`,
      a: `Na faixa de referência de ${formatBRL(phone.price)} (${phone.priceDate}), o ${name} alcança Nota Geral MDC de ${fmtScore(scores.geral)}/10 e índice de Custo-Benefício ${fmtScore(scores.custoBeneficio)}/10. ${phone.tag}.`
    }
  ];
}

function renderPhonePage(phone, ctx) {
  const { app, allPhones, duelsIndex, duelSlugSet, priceHistoryDb } = ctx;
  const historyRecord = (priceHistoryDb && priceHistoryDb.products && priceHistoryDb.products[phone.id]) || null;
  const effectivePrice = (historyRecord && historyRecord.currentPrice > 0) ? historyRecord.currentPrice : phone.price;
  const scores = app.computePhoneScores(phone, effectivePrice);
  const name = shortName(phone.name);
  const canonicalPath = `/celular/${phone.id}`;
  const faqs = buildFaqItems(phone, scores);

  // Alternativas na mesma faixa de preço (4 modelos mais próximos)
  const alternatives = allPhones
    .filter(p => p.id !== phone.id)
    .map(p => ({
      phone: p,
      scores: app.computePhoneScores(p),
      diff: Math.abs(p.price - phone.price)
    }))
    .sort((a, b) => a.diff - b.diff || b.scores.custoBeneficio - a.scores.custoBeneficio)
    .slice(0, 6);

  // Duelos estáticos indexáveis que envolvem este celular
  const relatedDuels = duelsIndex.filter(d => d.a.id === phone.id || d.b.id === phone.id);

  // Flags visuais
  const f = phone.flags || {};
  const flagBadges = [
    f.has5g ? '✓ 5G' : '4G',
    f.hasNfc ? '✓ NFC' : null,
    f.hasIp68 ? '✓ IP67/IP68+' : null,
    f.hasOled ? '✓ AMOLED/OLED' : 'IPS LCD',
    f.has120hz ? '✓ 120 Hz' : null,
    f.hasOis ? '✓ Câmera OIS' : null,
    f.hasWireless ? '✓ Sem fio' : null,
    f.hasEsim ? '✓ eSIM' : null,
    f.hasMicroSd ? '✓ microSD' : null
  ].filter(Boolean);

  // Barras de pontuação
  const scoreBars = [
    { label: '📱 Tela', val: scores.tela },
    { label: '⚡ Desempenho', val: scores.desempenho },
    { label: '📸 Câmera', val: scores.camera },
    { label: '🔋 Bateria & Recarga', val: scores.bateria },
    { label: '🛡️ Proteção & Suporte', val: scores.extras }
  ];

  const barsHtml = scoreBars.map(b => `
        <div class="tpl-bar-card">
          <div class="tpl-bar-head"><span>${b.label}</span><span>${fmtScore(b.val)} / 10</span></div>
          <div class="tpl-track"><div class="tpl-fill${b.val >= 8 ? ' win' : ''}" style="width:${Math.max(10, Math.min(100, b.val * 10))}%"></div></div>
        </div>`).join('');

  // Tabela agrupada de ficha técnica
  let currentGroup = null;
  let tableRowsHtml = '';
  app.SPEC_ROWS.celulares.forEach(row => {
    if (row.key === 'price' || row.key === 'scoreGeral' || row.key === 'scoreCB') return;
    if (row.group && row.group !== currentGroup) {
      currentGroup = row.group;
      tableRowsHtml += `<tr class="group-row"><th colspan="2">${escapeHtml(currentGroup)}</th></tr>\n`;
    }
    const v = app.rowValue(phone, row);
    tableRowsHtml += `<tr><th class="row-label" scope="row">${escapeHtml(row.label)}</th><td>${escapeHtml(v.text)}</td></tr>\n`;
  });

  // Alternativas + link direto para duelo estático (se existir) ou comparador interativo
  const altCardsHtml = alternatives.map(({ phone: alt, scores: altSc }) => {
    const slugAB = `${phone.id}-vs-${alt.id}`;
    const slugBA = `${alt.id}-vs-${phone.id}`;
    const duelHref = duelSlugSet.has(slugAB)
      ? `/comparar/${slugAB}`
      : (duelSlugSet.has(slugBA) ? `/comparar/${slugBA}` : `/comparador?cat=celulares&ids=${phone.id},${alt.id}#duel`);
    return `
        <article class="tpl-mini-card">
          <span class="tpl-mini-meta">${escapeHtml(alt.brand)} • ${alt.year} • Nota ${fmtScore(altSc.geral)}/10 · CB ${fmtScore(altSc.custoBeneficio)}</span>
          <h3>${escapeHtml(alt.name)}</h3>
          <span class="tpl-mini-meta">${escapeHtml(alt.tag)}</span>
          <span class="tpl-mini-price">${formatBRL(alt.price)}</span>
          <div class="tpl-mini-links">
            <a href="/celular/${alt.id}">📋 Ficha técnica</a>
            <a href="${duelHref}">⚔️ Comparar com ${escapeHtml(name)}</a>
          </div>
        </article>`;
  }).join('');

  const duelsSectionHtml = relatedDuels.length
    ? `<section class="tpl-section">
        <h2>⚔️ Comparativos prontos com o ${escapeHtml(name)}</h2>
        <p class="tpl-section-sub">Veja o placar lado a lado contra os principais concorrentes</p>
        <div class="hub-duels-list">
          ${relatedDuels.map(d => `<a class="hub-duel-link" href="/comparar/${d.slug}"><span>${escapeHtml(shortName(d.a.name))} vs ${escapeHtml(shortName(d.b.name))}</span><span>→</span></a>`).join('')}
        </div>
      </section>`
    : '';

  const articleBtnHtml = (phone.articleUrl && phone.articleUrl !== '/celulares')
    ? `<a class="tpl-btn tpl-btn-outline" href="${escapeHtml(phone.articleUrl)}">📖 Ler análise editorial completa</a>`
    : '';

  const bodyHtml = `
    <nav class="tpl-breadcrumb" aria-label="Breadcrumb">
      <a href="/">Início</a> <span>›</span>
      <a href="/celulares">Celulares</a> <span>›</span>
      <a href="/fichas-celulares">Fichas Técnicas</a> <span>›</span>
      <span>${escapeHtml(phone.name)}</span>
    </nav>

    <section class="tpl-hero-card">
      <div class="tpl-hero-grid">
        <div>
          <span class="tpl-kicker">${escapeHtml(phone.brand)} • Ficha Técnica ${phone.year}</span>
          <h1>${escapeHtml(phone.name)} — Ficha Técnica e Nota MDC</h1>
          <p class="tpl-hero-sub">${escapeHtml(phone.tag)}. Processador ${escapeHtml(phone.specs.processador.text)}, tela ${escapeHtml(phone.specs.tela.text)}, câmera ${escapeHtml(phone.specs.camera.text)} e bateria de ${escapeHtml(phone.specs.bateria.text)}.</p>
          <div class="tpl-flags">
            ${flagBadges.map(b => `<span class="tpl-pill">${escapeHtml(b)}</span>`).join('')}
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:16px;">
            <a class="tpl-btn tpl-btn-primary" href="/comparador?cat=celulares&amp;ids=${escapeHtml(phone.id)}">⚔️ Comparar com outro celular</a>
            ${renderPinterestButton({
              url: `/celular/${phone.id}`,
              media: phone.img || '/img/pins/pin_03_mdc_top5_celulares.jpg',
              description: `${phone.name} — Ficha técnica completa, Nota MDC ${fmtScore(scores.geral)}/10 e histórico de preços • Minha Decisão Certa`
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
          <div class="tpl-price-strip">
            <strong>${formatBRL(phone.price)}</strong>
            <small>${escapeHtml(phone.store)} • ${escapeHtml(phone.priceDate)} — confira o preço atual na loja</small>
          </div>
        </div>
      </div>
    </section>

    <section class="tpl-section">
      <h2>📊 Placar Técnico MDC por Quesito</h2>
      <p class="tpl-section-sub">Notas de 0 a 10 calculadas pela <a href="/como-testamos">metodologia transparente do MDC</a> com base nas especificações oficiais.</p>
      <div class="tpl-bars-grid">${barsHtml}
      </div>
    </section>

    ${renderPriceHistorySection(phone, historyRecord)}

    <section class="tpl-section">
      <h2>✅ Prós e Contras do ${escapeHtml(name)}</h2>
      <div class="tpl-pc-grid">
        <div class="tpl-pros">
          <h3>✓ Pontos fortes</h3>
          <ul>${(phone.pros || []).map(x => `<li>${escapeHtml(x)}</li>`).join('')}</ul>
        </div>
        <div class="tpl-cons">
          <h3>✕ Pontos de atenção</h3>
          <ul>${(phone.cons || []).map(x => `<li>${escapeHtml(x)}</li>`).join('')}</ul>
        </div>
      </div>
    </section>

    <section class="tpl-section">
      <h2>📋 Ficha Técnica Completa — ${escapeHtml(phone.name)}</h2>
      <div class="tpl-table-scroll">
        <table class="tpl-table">
          <tbody>
            ${tableRowsHtml}
          </tbody>
        </table>
      </div>
    </section>

    ${duelsSectionHtml}

    <section class="tpl-section">
      <h2>🔄 Alternativas na mesma faixa de preço</h2>
      <p class="tpl-section-sub">Concorrentes diretos próximos de ${formatBRL(phone.price)} para você comparar antes de decidir</p>
      <div class="tpl-cards-grid">${altCardsHtml}
      </div>
    </section>

    <section class="tpl-section">
      <h2>❓ Perguntas frequentes sobre o ${escapeHtml(name)}</h2>
      <div class="tpl-faq-list">
        ${faqs.map(item => `<div class="tpl-faq-item"><h3>${escapeHtml(item.q)}</h3><p>${escapeHtml(item.a)}</p></div>`).join('')}
      </div>
    </section>
  `;

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Início', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'Fichas Técnicas de Celulares', item: `${SITE_URL}/fichas-celulares` },
        { '@type': 'ListItem', position: 3, name: phone.name, item: `${SITE_URL}${canonicalPath}` }
      ]
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: phone.name,
      brand: { '@type': 'Brand', name: phone.brand },
      description: `${phone.name}: ${phone.tag}. Tela ${phone.specs.tela.text}, ${phone.specs.processador.text}, câmera ${phone.specs.camera.text} e bateria ${phone.specs.bateria.text}.`,
      image: phone.img ? `${SITE_URL}/${phone.img}` : `${SITE_URL}/img/capas/capa-galaxy-a57-vs-a56-vs-a37.jpg`,
      offers: {
        '@type': 'Offer',
        priceCurrency: 'BRL',
        price: Number(effectivePrice).toFixed(2),
        availability: 'https://schema.org/InStock',
        url: `${SITE_URL}${canonicalPath}`
      }
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map(item => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: item.a }
      }))
    }
  ];

  return renderPage({
    title: buildPhoneSeoTitle(phone),
    description: buildPhoneSeoDescription(phone, scores),
    canonicalPath,
    ogImage: phone.img || 'img/capas/capa-galaxy-a57-vs-a56-vs-a37.jpg',
    activeNav: 'fichas',
    jsonLd,
    bodyHtml
  });
}

module.exports = { renderPhonePage, shortName };
