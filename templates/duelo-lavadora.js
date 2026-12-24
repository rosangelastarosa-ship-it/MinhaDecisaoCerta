/**
 * Template de Página Estática Indexável de Duelo de Lava e Seca / Lavadoras (/comparar-lavadora/<id-a>-vs-<id-b>).
 */
'use strict';

const { SITE_URL, escapeHtml, formatBRL, fmtScore, renderPinterestButton, renderPage } = require('./layout');
const { computeWasherScores, shortWasherName, WASHER_SPEC_ROWS } = require('./ficha-lavadora');

function renderWasherDuelPage(duel, ctx) {
  const { washerDuelsIndex } = ctx;
  const a = duel.a;
  const b = duel.b;
  const sa = computeWasherScores(a);
  const sb = computeWasherScores(b);
  const nameA = shortWasherName(a.name);
  const nameB = shortWasherName(b.name);
  const canonicalPath = `/comparar-lavadora/${duel.slug}`;

  const metrics = [
    { key: 'geral', label: '⭐ Nota Geral MDC' },
    { key: 'custoBeneficio', label: '🏆 Custo-Benefício' },
    { key: 'lavagem', label: '🧺 Lavagem & Capacidade' },
    { key: 'secagem', label: '💨 Secagem & Vapor' },
    { key: 'economia', label: '⚡ Economia & Motor' },
    { key: 'recursos', label: '✨ Recursos & Praticidade' }
  ];

  const scoreRowsHtml = metrics.map(m => {
    const va = sa[m.key];
    const vb = sb[m.key];
    return `
      <div class="duel-score-row">
        <div class="duel-score-head">
          <span>${m.label}</span>
          <span>${escapeHtml(nameA)}: <strong>${fmtScore(va)}</strong> · ${escapeHtml(nameB)}: <strong>${fmtScore(vb)}</strong></span>
        </div>
        <div class="duel-dual-bars">
          <div class="tpl-bar-row">
            <span class="tpl-bar-label">${escapeHtml(nameA)}</span>
            <div class="tpl-bar-track"><div class="tpl-bar-fill${va >= vb ? ' win' : ''}" style="width:${Math.round(va * 10)}%"></div></div>
            <span class="tpl-bar-val">${fmtScore(va)}</span>
          </div>
          <div class="tpl-bar-row">
            <span class="tpl-bar-label">${escapeHtml(nameB)}</span>
            <div class="tpl-bar-track"><div class="tpl-bar-fill${vb >= va ? ' win' : ''}" style="width:${Math.round(vb * 10)}%"></div></div>
            <span class="tpl-bar-val">${fmtScore(vb)}</span>
          </div>
        </div>
      </div>`;
  }).join('');

  const winsA = [];
  const winsB = [];
  const cheaperId = a.price < b.price ? a.id : (b.price < a.price ? b.id : null);
  if (cheaperId === a.id) winsA.push('Menor preço');
  else if (cheaperId === b.id) winsB.push('Menor preço');

  let currentGroup = null;
  let rowsHtml = `<tr class="group-row"><th colspan="3">Resumo & Preço</th></tr>\n`;
  rowsHtml += `<tr>
    <th class="row-label" scope="row">Preço de referência</th>
    <td${cheaperId === a.id ? ' class="best"' : ''}>${formatBRL(a.price)}${cheaperId === a.id ? '<span class="tpl-best-badge">★ Mais barata</span>' : ''}</td>
    <td${cheaperId === b.id ? ' class="best"' : ''}>${formatBRL(b.price)}${cheaperId === b.id ? '<span class="tpl-best-badge">★ Mais barata</span>' : ''}</td>
  </tr>\n`;
  rowsHtml += `<tr>
    <th class="row-label" scope="row">Nota Geral MDC</th>
    <td${sa.geral > sb.geral ? ' class="best"' : ''}>${fmtScore(sa.geral)} / 10${sa.geral > sb.geral ? '<span class="tpl-best-badge">★ Melhor nota</span>' : ''}</td>
    <td${sb.geral > sa.geral ? ' class="best"' : ''}>${fmtScore(sb.geral)} / 10${sb.geral > sa.geral ? '<span class="tpl-best-badge">★ Melhor nota</span>' : ''}</td>
  </tr>\n`;
  rowsHtml += `<tr>
    <th class="row-label" scope="row">Custo-Benefício</th>
    <td${sa.custoBeneficio > sb.custoBeneficio ? ' class="best"' : ''}>${fmtScore(sa.custoBeneficio)} / 10${sa.custoBeneficio > sb.custoBeneficio ? '<span class="tpl-best-badge">★ Melhor CB</span>' : ''}</td>
    <td${sb.custoBeneficio > sa.custoBeneficio ? ' class="best"' : ''}>${fmtScore(sb.custoBeneficio)} / 10${sb.custoBeneficio > sa.custoBeneficio ? '<span class="tpl-best-badge">★ Melhor CB</span>' : ''}</td>
  </tr>\n`;

  WASHER_SPEC_ROWS.forEach(row => {
    if (row.group && row.group !== currentGroup) {
      currentGroup = row.group;
      rowsHtml += `<tr class="group-row"><th colspan="3">${escapeHtml(currentGroup)}</th></tr>\n`;
    }
    const va = a.specs[row.key] || { text: '—', score: 0 };
    const vb = b.specs[row.key] || { text: '—', score: 0 };
    let winA = false;
    let winB = false;
    if (row.better === 'high') {
      if (va.score > vb.score) { winA = true; winsA.push(row.label); }
      else if (vb.score > va.score) { winB = true; winsB.push(row.label); }
    }
    rowsHtml += `<tr>
      <th class="row-label" scope="row">${escapeHtml(row.label)}</th>
      <td${winA ? ' class="best"' : ''}>${escapeHtml(va.text)}${winA ? '<span class="tpl-best-badge">★ Melhor aqui</span>' : ''}</td>
      <td${winB ? ' class="best"' : ''}>${escapeHtml(vb.text)}${winB ? '<span class="tpl-best-badge">★ Melhor aqui</span>' : ''}</td>
    </tr>\n`;
  });

  const winner = sa.geral >= sb.geral ? a : b;
  const winnerScores = sa.geral >= sb.geral ? sa : sb;
  const cheapest = a.price <= b.price ? a : b;
  const priceDiff = Math.abs(a.price - b.price);
  const bestCB = sa.custoBeneficio >= sb.custoBeneficio ? a : b;

  const faqs = [
    {
      q: `Qual é melhor: ${nameA} ou ${nameB}?`,
      a: `No placar técnico MDC, a ${shortWasherName(winner.name)} lidera com Nota Geral ${fmtScore(winnerScores.geral)}/10 (${nameA}: ${fmtScore(sa.geral)} vs ${nameB}: ${fmtScore(sb.geral)}).`
    },
    {
      q: `Qual tem melhor custo-benefício entre ${nameA} e ${nameB}?`,
      a: `Considerando os preços de referência (${formatBRL(a.price)} vs ${formatBRL(b.price)}), a ${shortWasherName(bestCB.name)} entrega o maior Custo-Benefício (${fmtScore(Math.max(sa.custoBeneficio, sb.custoBeneficio))}/10).`
    },
    {
      q: `Qual economiza mais água e energia entre ${nameA} e ${nameB}?`,
      a: `A ${nameA} traz ${a.specs.motor.text} (${a.specs.consumo.text}, nota ${fmtScore(sa.economia)}/10), enquanto a ${nameB} traz ${b.specs.motor.text} (${b.specs.consumo.text}, nota ${fmtScore(sb.economia)}/10).`
    }
  ];

  const otherDuels = washerDuelsIndex
    .filter(d => d.slug !== duel.slug && (d.a.id === a.id || d.b.id === a.id || d.a.id === b.id || d.b.id === b.id))
    .slice(0, 6);

  const bodyHtml = `
    <nav class="tpl-breadcrumb" aria-label="Breadcrumb">
      <a href="/">Início</a> <span>›</span>
      <a href="/maquinas-de-lavar">Máquinas de Lavar &amp; Lava e Seca</a> <span>›</span>
      <a href="/fichas-lava-e-seca">Fichas Técnicas</a> <span>›</span>
      <span>${escapeHtml(nameA)} vs ${escapeHtml(nameB)}</span>
    </nav>

    <section class="tpl-hero-card">
      <span class="tpl-kicker">⚔️ Comparativo Lava e Seca &amp; Lavadoras • 2026/2027</span>
      <h1>${escapeHtml(nameA)} vs ${escapeHtml(nameB)}: qual comprar?</h1>
      <p class="tpl-hero-sub">Comparamos capacidade de lavagem e secagem, motor Inverter/Direct Drive, tecnologia de limpeza (AI DD, Ecobubble, Vapor), consumo e preço real no Brasil.</p>
      <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:14px;">
        <a class="tpl-btn tpl-btn-primary" href="/calculadora-lavadora">🧮 Calcular kg e gasto na conta de luz</a>
        ${renderPinterestButton({
          url: canonicalPath,
          media: a.img || b.img || '/img/capas/capa-lava-e-seca-2027.jpg',
          description: `${nameA} vs ${nameB}: qual Lava e Seca / Lavadora vale mais a pena em 2026/2027? • Minha Decisão Certa`
        })}
        <a class="tpl-btn tpl-btn-outline" style="background:rgba(255,255,255,0.1);color:#fff;border-color:rgba(255,255,255,0.4);" href="/lavadora/${escapeHtml(a.id)}">📋 Ficha ${escapeHtml(nameA)}</a>
        <a class="tpl-btn tpl-btn-outline" style="background:rgba(255,255,255,0.1);color:#fff;border-color:rgba(255,255,255,0.4);" href="/lavadora/${escapeHtml(b.id)}">📋 Ficha ${escapeHtml(nameB)}</a>
      </div>
    </section>

    <section class="tpl-section">
      <h2>🏆 Veredito rápido MDC</h2>
      <div class="tpl-verdict">
        <h3>${escapeHtml(shortWasherName(winner.name))} lidera no conjunto técnico (${fmtScore(winnerScores.geral)}/10)</h3>
        <p>${priceDiff > 0 ? `A ${escapeHtml(shortWasherName(cheapest.name))} sai cerca de ${formatBRL(priceDiff)} mais barata na referência atual. ` : ''}No Custo-Benefício geral, o destaque vai para a <strong>${escapeHtml(shortWasherName(bestCB.name))}</strong> (${fmtScore(Math.max(sa.custoBeneficio, sb.custoBeneficio))}/10).</p>
      </div>
      <div class="tpl-pros-cons" style="margin-top:16px;">
        <div class="tpl-box pros">
          <h3>Por que escolher a ${escapeHtml(nameA)} (${formatBRL(a.price)})</h3>
          <ul>
            ${winsA.length ? `<li><strong>Leva vantagem em:</strong> ${escapeHtml(winsA.join(', '))}</li>` : ''}
            ${(a.pros || []).slice(0, 3).map(x => `<li>${escapeHtml(x)}</li>`).join('')}
          </ul>
        </div>
        <div class="tpl-box pros">
          <h3>Por que escolher a ${escapeHtml(nameB)} (${formatBRL(b.price)})</h3>
          <ul>
            ${winsB.length ? `<li><strong>Leva vantagem em:</strong> ${escapeHtml(winsB.join(', '))}</li>` : ''}
            ${(b.pros || []).slice(0, 3).map(x => `<li>${escapeHtml(x)}</li>`).join('')}
          </ul>
        </div>
      </div>
    </section>

    <section class="tpl-section">
      <h2>📊 Placar Visual (0 a 10)</h2>
      ${scoreRowsHtml}
    </section>

    <section class="tpl-section">
      <h2>📋 Comparativo Completo da Ficha Técnica</h2>
      <div class="tpl-table-wrap">
        <table class="tpl-table">
          <thead>
            <tr>
              <th>Especificação</th>
              <th>${escapeHtml(a.name)}</th>
              <th>${escapeHtml(b.name)}</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>
      </div>
    </section>

    ${otherDuels.length ? `
    <section class="tpl-section">
      <h2>⚔️ Outros comparativos de Lava e Seca e Lavadoras</h2>
      <div class="hub-duels-list">
        ${otherDuels.map(d => `<a class="hub-duel-link" href="/comparar-lavadora/${d.slug}"><span>${escapeHtml(shortWasherName(d.a.name))} vs ${escapeHtml(shortWasherName(d.b.name))}</span><span>→</span></a>`).join('')}
      </div>
    </section>` : ''}

    <section class="tpl-section">
      <h2>❓ Perguntas frequentes</h2>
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
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Início', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'Máquinas de Lavar & Lava e Seca', item: `${SITE_URL}/maquinas-de-lavar` },
        { '@type': 'ListItem', position: 3, name: 'Fichas Técnicas', item: `${SITE_URL}/fichas-lava-e-seca` },
        { '@type': 'ListItem', position: 4, name: `${nameA} vs ${nameB}`, item: `${SITE_URL}${canonicalPath}` }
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
    title: `${nameA} vs ${nameB}: Qual Comprar? | MDC`,
    description: `Comparativo completo ${nameA} vs ${nameB}: capacidade, secagem, motor Inverter/Direct Drive, economia de água e preço no Brasil.`,
    canonicalPath,
    ogType: 'article',
    ogImage: a.img || b.img || 'img/capas/capa-lava-e-seca-2027.jpg',
    activeNav: 'home',
    bodyHtml,
    jsonLd
  });
}

module.exports = { renderWasherDuelPage };
