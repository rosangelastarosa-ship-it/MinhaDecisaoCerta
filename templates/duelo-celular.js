/**
 * Template de Página Estática Indexável de Duelo (/comparar/<id-a>-vs-<id-b>).
 * Gera comparativos completos lado a lado estilo TudoCelular com placar visual,
 * tabela agrupada com selos "★ Melhor aqui", veredito automático e FAQ SEO.
 */
'use strict';

const { SITE_URL, escapeHtml, formatBRL, fmtScore, renderPinterestButton, renderPage } = require('./layout');
const { shortName } = require('./ficha-celular');

function renderDuelPage(duel, ctx) {
  const { app, duelsIndex } = ctx;
  const a = duel.a;
  const b = duel.b;
  const sa = app.computePhoneScores(a);
  const sb = app.computePhoneScores(b);
  const verdict = app.computeVerdict('celulares', [a.id, b.id]);
  const nameA = shortName(a.name);
  const nameB = shortName(b.name);
  const canonicalPath = `/comparar/${duel.slug}`;

  const metrics = [
    { key: 'geral', label: '⭐ Nota Geral MDC' },
    { key: 'custoBeneficio', label: '🏆 Custo-Benefício' },
    { key: 'tela', label: '📱 Tela' },
    { key: 'desempenho', label: '⚡ Desempenho' },
    { key: 'camera', label: '📸 Câmera' },
    { key: 'bateria', label: '🔋 Bateria & Recarga' },
    { key: 'extras', label: '🛡️ Proteção & Suporte' }
  ];

  const scoreboardHtml = metrics.map(m => {
    const va = sa[m.key];
    const vb = sb[m.key];
    const winA = va > vb;
    const winB = vb > va;
    return `
      <div class="tpl-sb-row">
        <span class="tpl-sb-label">${m.label}</span>
        <div class="tpl-sb-bars">
          <div class="tpl-sb-item${winA ? ' win' : ''}">
            <span class="tpl-sb-name">${escapeHtml(nameA)}</span>
            <div class="tpl-track"><div class="tpl-fill${winA ? ' win' : ''}" style="width:${Math.max(10, Math.min(100, va * 10))}%"></div></div>
            <span class="tpl-sb-val">${fmtScore(va)}</span>
          </div>
          <div class="tpl-sb-item${winB ? ' win' : ''}">
            <span class="tpl-sb-name">${escapeHtml(nameB)}</span>
            <div class="tpl-track"><div class="tpl-fill${winB ? ' win' : ''}" style="width:${Math.max(10, Math.min(100, vb * 10))}%"></div></div>
            <span class="tpl-sb-val">${fmtScore(vb)}</span>
          </div>
        </div>
      </div>`;
  }).join('');

  // Tabela agrupada lado a lado
  let currentGroup = null;
  let rowsHtml = '';
  app.SPEC_ROWS.celulares.forEach(row => {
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

  // Pontos em que cada um vence
  const winsA = Object.keys(verdict.winners)
    .filter(k => verdict.winners[k] === a.id)
    .map(k => (app.SPEC_ROWS.celulares.find(r => r.key === k) || {}).label || k);
  const winsB = Object.keys(verdict.winners)
    .filter(k => verdict.winners[k] === b.id)
    .map(k => (app.SPEC_ROWS.celulares.find(r => r.key === k) || {}).label || k);

  const cheapest = a.price <= b.price ? a : b;
  const priceDiff = Math.abs(a.price - b.price);
  const bestCB = sa.custoBeneficio >= sb.custoBeneficio ? a : b;
  const bestCBScore = Math.max(sa.custoBeneficio, sb.custoBeneficio);

  const faqs = [
    {
      q: `Qual é melhor: ${nameA} ou ${nameB}?`,
      a: `No placar técnico do MDC, o ${shortName(verdict.winner.name)} leva vantagem em ${verdict.counts[verdict.winner.id]} quesito(s) (${verdict.wonRows.join(', ') || 'conjunto geral'}). O ${nameA} tem Nota Geral ${fmtScore(sa.geral)}/10 e o ${nameB} tem ${fmtScore(sb.geral)}/10.`
    },
    {
      q: `Qual tem melhor custo-benefício entre ${nameA} e ${nameB}?`,
      a: `Considerando a faixa de preço de referência (${formatBRL(a.price)} vs ${formatBRL(b.price)}), o ${shortName(bestCB.name)} entrega o maior índice de Custo-Benefício (${fmtScore(bestCBScore)}/10).`
    },
    {
      q: `Qual tem melhor bateria: ${nameA} ou ${nameB}?`,
      a: `O ${nameA} traz ${a.specs.bateria.text} (${a.specs.carregamento.text}, nota ${fmtScore(sa.bateria)}/10), enquanto o ${nameB} traz ${b.specs.bateria.text} (${b.specs.carregamento.text}, nota ${fmtScore(sb.bateria)}/10).`
    }
  ];

  const otherDuels = duelsIndex
    .filter(d => d.slug !== duel.slug && (d.a.id === a.id || d.b.id === a.id || d.a.id === b.id || d.b.id === b.id))
    .slice(0, 6);

  const bodyHtml = `
    <nav class="tpl-breadcrumb" aria-label="Breadcrumb">
      <a href="/">Início</a> <span>›</span>
      <a href="/comparador">Comparador</a> <span>›</span>
      <a href="/fichas-celulares">Fichas Técnicas</a> <span>›</span>
      <span>${escapeHtml(nameA)} vs ${escapeHtml(nameB)}</span>
    </nav>

    <section class="tpl-hero-card">
      <span class="tpl-kicker">⚔️ Comparativo Lado a Lado • 2026</span>
      <h1>${escapeHtml(nameA)} vs ${escapeHtml(nameB)}: qual comprar?</h1>
      <p class="tpl-hero-sub">Comparamos tela, processador, câmeras, bateria, proteção contra água, atualizações e preço no Brasil para você decidir sem arrependimentos.</p>
      <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:14px;">
        <a class="tpl-btn tpl-btn-primary" href="/comparador?cat=celulares&amp;ids=${escapeHtml(a.id)},${escapeHtml(b.id)}#duel">⚖️ Abrir no comparador interativo (+ 3º modelo)</a>
        ${renderPinterestButton({
          url: `/comparar/${duel.slug}`,
          media: a.img || b.img || '/img/pins/pin_03_mdc_top5_celulares.jpg',
          description: `${nameA} vs ${nameB}: qual comprar em 2026? Veja o comparativo completo de tela, câmera, bateria e preço • Minha Decisão Certa`
        })}
        <a class="tpl-btn tpl-btn-outline" style="background:rgba(255,255,255,0.1);color:#fff;border-color:rgba(255,255,255,0.4);" href="/celular/${escapeHtml(a.id)}">📋 Ficha ${escapeHtml(nameA)}</a>
        <a class="tpl-btn tpl-btn-outline" style="background:rgba(255,255,255,0.1);color:#fff;border-color:rgba(255,255,255,0.4);" href="/celular/${escapeHtml(b.id)}">📋 Ficha ${escapeHtml(nameB)}</a>
      </div>
    </section>

    <section class="tpl-section">
      <h2>📊 Placar Técnico MDC (0 a 10)</h2>
      <p class="tpl-section-sub">Verde destaca quem vence em cada quesito com base na ficha técnica oficial.</p>
      ${scoreboardHtml}
    </section>

    <section class="tpl-section">
      <div class="tpl-verdict">
        <h2>🏆 Veredito: ${escapeHtml(verdict.winner.name)} vence no placar geral</h2>
        <p><strong>${escapeHtml(shortName(verdict.winner.name))}</strong> levou vantagem em <strong>${verdict.counts[verdict.winner.id]} quesito(s)</strong> (${escapeHtml(verdict.wonRows.join(', '))}).</p>
        <p>💰 <strong>Diferença de preço:</strong> ${priceDiff < 1 ? 'mesma faixa de preço' : `${escapeHtml(shortName(cheapest.name))} sai cerca de ${formatBRL(priceDiff)} mais barato`} · 🏆 <strong>Melhor custo-benefício:</strong> ${escapeHtml(shortName(bestCB.name))} (CB ${fmtScore(bestCBScore)}/10).</p>
      </div>
      <div class="tpl-pc-grid" style="margin-top:14px;">
        <div class="tpl-pros">
          <h3>Quando escolher o ${escapeHtml(nameA)}</h3>
          <ul>
            ${winsA.length ? `<li>Vence em: <strong>${escapeHtml(winsA.join(', '))}</strong></li>` : ''}
            ${(a.pros || []).slice(0, 2).map(x => `<li>${escapeHtml(x)}</li>`).join('')}
          </ul>
        </div>
        <div class="tpl-pros" style="background:#eff6ff;border-color:#bfdbfe;">
          <h3 style="color:#1e40af;">Quando escolher o ${escapeHtml(nameB)}</h3>
          <ul>
            ${winsB.length ? `<li>Vence em: <strong>${escapeHtml(winsB.join(', '))}</strong></li>` : ''}
            ${(b.pros || []).slice(0, 2).map(x => `<li>${escapeHtml(x)}</li>`).join('')}
          </ul>
        </div>
      </div>
    </section>

    <section class="tpl-section">
      <h2>📋 Ficha Técnica Lado a Lado</h2>
      <div class="tpl-table-scroll">
        <table class="tpl-table">
          <thead>
            <tr>
              <th>Especificação</th>
              <th><a href="/celular/${escapeHtml(a.id)}" style="color:inherit;">${escapeHtml(a.name)}</a></th>
              <th><a href="/celular/${escapeHtml(b.id)}" style="color:inherit;">${escapeHtml(b.name)}</a></th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>
      </div>
    </section>

    ${otherDuels.length ? `<section class="tpl-section">
      <h2>🔥 Outros comparativos relacionados</h2>
      <div class="hub-duels-list">
        ${otherDuels.map(d => `<a class="hub-duel-link" href="/comparar/${d.slug}"><span>${escapeHtml(shortName(d.a.name))} vs ${escapeHtml(shortName(d.b.name))}</span><span>→</span></a>`).join('')}
      </div>
    </section>` : ''}

    <section class="tpl-section">
      <h2>❓ Dúvidas frequentes: ${escapeHtml(nameA)} ou ${escapeHtml(nameB)}</h2>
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
        { '@type': 'ListItem', position: 2, name: 'Comparador', item: `${SITE_URL}/comparador` },
        { '@type': 'ListItem', position: 3, name: `${nameA} vs ${nameB}`, item: `${SITE_URL}${canonicalPath}` }
      ]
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
    title: `${nameA} vs ${nameB}: Qual Comprar em 2026? Ficha Técnica e Placar | MDC`,
    description: `Compare ${nameA} (${formatBRL(a.price)}) vs ${nameB} (${formatBRL(b.price)}) lado a lado: notas por quesito, tela, chip, câmeras, bateria, IP68 e veredito completo.`,
    canonicalPath,
    ogImage: a.img || b.img || 'img/capas/capa-galaxy-a57-vs-a56-vs-a37.jpg',
    activeNav: 'comparador',
    jsonLd,
    bodyHtml
  });
}

module.exports = { renderDuelPage };
