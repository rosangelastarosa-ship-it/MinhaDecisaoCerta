/**
 * Template de Página Estática Indexável de Duelo de Smart TVs (/comparar-tv/<id-a>-vs-<id-b>).
 * Gera comparativos completos lado a lado com placar visual MDC,
 * tabela agrupada com selos "★ Melhor aqui", veredito automático, botão Pinterest e FAQ SEO.
 */
'use strict';

const { SITE_URL, escapeHtml, formatBRL, fmtScore, renderPinterestButton, renderPage } = require('./layout');
const { shortTvName } = require('./ficha-tv');

function renderTvDuelPage(duel, ctx) {
  const { app, tvDuelsIndex } = ctx;
  const a = duel.a;
  const b = duel.b;
  const sa = app.computeTvScores(a);
  const sb = app.computeTvScores(b);
  const nameA = shortTvName(a.name);
  const nameB = shortTvName(b.name);
  const canonicalPath = `/comparar-tv/${duel.slug}`;

  const verdict = app.computeVerdict('tvs', [a.id, b.id]);

  const metrics = [
    { key: 'geral', label: '⭐ Nota Geral MDC' },
    { key: 'custoBeneficio', label: '🏆 Custo-Benefício' },
    { key: 'imagem', label: '📺 Imagem & Painel' },
    { key: 'games', label: '🎮 Games & Fluidez' },
    { key: 'som', label: '🔊 Som' },
    { key: 'sistema', label: '📲 Sistema Smart' }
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

  let currentGroup = null;
  let rowsHtml = '';
  app.SPEC_ROWS.tvs.forEach(row => {
    if (row.group && row.group !== currentGroup) {
      currentGroup = row.group;
      rowsHtml += `<tr class="group-row"><th colspan="3">${escapeHtml(currentGroup)}</th></tr>\n`;
    }
    const va = app.rowValue(a, row);
    const vb = app.rowValue(b, row);
    const winA = verdict.winners[row.key] === a.id;
    const winB = verdict.winners[row.key] === b.id;
    rowsHtml += `<tr>
      <th class="row-label" scope="row">${escapeHtml(row.label)}</th>
      <td${winA ? ' class="best"' : ''}>${escapeHtml(va.text)}${winA ? '<span class="tpl-best-badge">★ Melhor aqui</span>' : ''}</td>
      <td${winB ? ' class="best"' : ''}>${escapeHtml(vb.text)}${winB ? '<span class="tpl-best-badge">★ Melhor aqui</span>' : ''}</td>
    </tr>\n`;
  });

  const winsA = Object.keys(verdict.winners)
    .filter(k => verdict.winners[k] === a.id)
    .map(k => (app.SPEC_ROWS.tvs.find(r => r.key === k) || {}).label || k);
  const winsB = Object.keys(verdict.winners)
    .filter(k => verdict.winners[k] === b.id)
    .map(k => (app.SPEC_ROWS.tvs.find(r => r.key === k) || {}).label || k);

  const cheapest = a.price <= b.price ? a : b;
  const priceDiff = Math.abs(a.price - b.price);
  const bestCB = sa.custoBeneficio >= sb.custoBeneficio ? a : b;
  const bestCBScore = Math.max(sa.custoBeneficio, sb.custoBeneficio);

  const faqs = [
    {
      q: `Qual Smart TV é melhor: ${nameA} ou ${nameB}?`,
      a: `No placar técnico do MDC, a ${shortTvName(verdict.winner.name)} vence em ${verdict.counts[verdict.winner.id]} quesito(s) (${verdict.wonRows.join(', ') || 'conjunto geral'}). A ${nameA} tem Nota Geral ${fmtScore(sa.geral)}/10 e a ${nameB} tem ${fmtScore(sb.geral)}/10.`
    },
    {
      q: `Qual tem melhor custo-benefício entre ${nameA} e ${nameB}?`,
      a: `Considerando os preços de referência (${formatBRL(a.price)} vs ${formatBRL(b.price)}), a ${shortTvName(bestCB.name)} entrega o maior Custo-Benefício (${fmtScore(bestCBScore)}/10).`
    },
    {
      q: `Qual tem melhor imagem e painel: ${nameA} ou ${nameB}?`,
      a: `A ${nameA} traz ${a.specs.painel.text} com ${a.specs.hdr.text} (Nota Imagem ${fmtScore(sa.imagem)}/10), enquanto a ${nameB} oferece ${b.specs.painel.text} com ${b.specs.hdr.text} (Nota Imagem ${fmtScore(sb.imagem)}/10).`
    }
  ];

  const otherDuels = tvDuelsIndex
    .filter(d => d.slug !== duel.slug && (d.a.id === a.id || d.b.id === a.id || d.a.id === b.id || d.b.id === b.id))
    .slice(0, 6);

  const bodyHtml = `
    <nav class="tpl-breadcrumb" aria-label="Breadcrumb">
      <a href="/">Início</a> <span>›</span>
      <a href="/tvs">Smart TVs</a> <span>›</span>
      <a href="/fichas-tvs">Fichas Técnicas de TVs</a> <span>›</span>
      <span>${escapeHtml(nameA)} vs ${escapeHtml(nameB)}</span>
    </nav>

    <section class="tpl-hero-card">
      <span class="tpl-kicker">⚔️ Comparativo de Smart TVs • 2026/2027</span>
      <h1>${escapeHtml(nameA)} vs ${escapeHtml(nameB)}: qual TV comprar?</h1>
      <p class="tpl-hero-sub">Comparamos tecnologia de painel, resolução, HDR, taxa Hz para games, áudio, sistema Smart e preço real no Brasil para você escolher sem arrependimentos.</p>
      <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:14px;">
        <a class="tpl-btn tpl-btn-primary" href="/comparador?cat=tvs&amp;ids=${escapeHtml(a.id)},${escapeHtml(b.id)}#duel">⚖️ Abrir no comparador interativo (+ 3ª TV)</a>
        ${renderPinterestButton({
          url: canonicalPath,
          media: a.img || b.img || '/img/capas/capa-tvs-2026.jpg',
          description: `${nameA} vs ${nameB}: qual Smart TV vale mais a pena? Veja o comparativo de imagem, games, som e preço • Minha Decisão Certa`
        })}
        <a class="tpl-btn tpl-btn-outline" style="background:rgba(255,255,255,0.1);color:#fff;border-color:rgba(255,255,255,0.4);" href="/tv/${escapeHtml(a.id)}">📋 Ficha ${escapeHtml(nameA)}</a>
        <a class="tpl-btn tpl-btn-outline" style="background:rgba(255,255,255,0.1);color:#fff;border-color:rgba(255,255,255,0.4);" href="/tv/${escapeHtml(b.id)}">📋 Ficha ${escapeHtml(nameB)}</a>
      </div>
    </section>

    <section class="tpl-section">
      <h2>🏆 Veredito rápido MDC</h2>
      <div class="tpl-verdict">
        <h3>${escapeHtml(verdict.headline)}</h3>
        <p>${escapeHtml(verdict.detail)} ${priceDiff > 0 ? `A ${escapeHtml(shortTvName(cheapest.name))} sai cerca de ${formatBRL(priceDiff)} mais barata na referência atual.` : 'Ambas estão na mesma faixa de preço.'}</p>
      </div>
      <div class="tpl-pros-cons" style="margin-top:16px;">
        <div class="tpl-box pros">
          <h3>Por que escolher a ${escapeHtml(nameA)} (${formatBRL(a.price)})</h3>
          <ul>
            ${winsA.length ? `<li><strong>Vence no duelo em:</strong> ${escapeHtml(winsA.join(', '))}</li>` : ''}
            ${(a.pros || []).slice(0, 3).map(x => `<li>${escapeHtml(x)}</li>`).join('')}
          </ul>
        </div>
        <div class="tpl-box pros">
          <h3>Por que escolher a ${escapeHtml(nameB)} (${formatBRL(b.price)})</h3>
          <ul>
            ${winsB.length ? `<li><strong>Vence no duelo em:</strong> ${escapeHtml(winsB.join(', '))}</li>` : ''}
            ${(b.pros || []).slice(0, 3).map(x => `<li>${escapeHtml(x)}</li>`).join('')}
          </ul>
        </div>
      </div>
    </section>

    <section class="tpl-section">
      <h2>📊 Placar Visual (0 a 10)</h2>
      <p class="tpl-section-sub">Comparativo direto das notas técnicas MDC em cada quesito</p>
      ${scoreRowsHtml}
    </section>

    <section class="tpl-section">
      <h2>📋 Comparativo Completo da Ficha Técnica</h2>
      <p class="tpl-section-sub">Todas as especificações oficiais lado a lado com destaque para quem vence cada linha</p>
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
      <h2>⚔️ Outros comparativos relacionados de Smart TVs</h2>
      <div class="hub-duels-list">
        ${otherDuels.map(d => `<a class="hub-duel-link" href="/comparar-tv/${d.slug}"><span>${escapeHtml(shortTvName(d.a.name))} vs ${escapeHtml(shortTvName(d.b.name))}</span><span>→</span></a>`).join('')}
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
        { '@type': 'ListItem', position: 2, name: 'Smart TVs', item: `${SITE_URL}/tvs` },
        { '@type': 'ListItem', position: 3, name: 'Fichas Técnicas de TVs', item: `${SITE_URL}/fichas-tvs` },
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
    title: `${nameA} vs ${nameB}: Qual TV Comprar? | MDC`,
    description: `Comparativo completo ${nameA} vs ${nameB}: painel, 4K/HDR, taxa Hz para games, som, sistema Smart e preço no Brasil.`,
    canonicalPath,
    ogType: 'article',
    ogImage: a.img || b.img || 'img/capas/capa-tvs-2026.jpg',
    activeNav: 'tvs',
    bodyHtml,
    jsonLd
  });
}

module.exports = { renderTvDuelPage };
