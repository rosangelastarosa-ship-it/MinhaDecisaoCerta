/**
 * Renderizador de Histórico de Preços e Gráfico SVG (monitoramento real).
 * Leve, acessível, sem dependência de biblioteca externa e 100% honesto:
 * - Exclui referências de mercado (source === 'referencia') de médias, mínimos e gráfico.
 * - Para 1 única coleta comparável, exibe apenas o preço coletado.
 * - Para 2+ coletas comparáveis, exibe menor preço desde o início real do monitoramento,
 *   com data, número de coletas comparáveis e gráfico de tendência.
 */
'use strict';

const { escapeHtml, formatBRL } = require('./layout');

function fmtShortDate(isoDate) {
  if (!isoDate || isoDate.length < 10) return isoDate || '';
  return isoDate.slice(8, 10) + '/' + isoDate.slice(5, 7);
}

function fmtBrDate(isoDate) {
  if (!isoDate || isoDate.length < 10) return isoDate || '';
  return isoDate.slice(8, 10) + '/' + isoDate.slice(5, 7) + '/' + isoDate.slice(0, 4);
}

function isComparablePoint(pt) {
  if (!pt || !pt.date || !(Number(pt.price) > 0)) return false;
  const src = String(pt.source || '').trim().toLowerCase();
  return Boolean(src) && src !== 'referencia';
}

function renderPriceHistorySvg(history) {
  const pts = (history || []).filter(isComparablePoint);
  if (pts.length < 2) return '';

  const width = 680;
  const height = 190;
  const padL = 68;
  const padR = 20;
  const padT = 18;
  const padB = 30;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;

  const prices = pts.map(p => Number(p.price));
  const minP = Math.min(...prices);
  const maxP = Math.max(...prices);
  const spread = maxP - minP;
  const yMin = spread > 0 ? minP - spread * 0.15 : minP * 0.92;
  const yMax = spread > 0 ? maxP + spread * 0.15 : maxP * 1.08;
  const yRange = Math.max(1, yMax - yMin);

  const avgP = prices.reduce((s, v) => s + v, 0) / prices.length;

  const coords = pts.map((pt, i) => {
    const x = padL + (pts.length === 1 ? innerW / 2 : (i / (pts.length - 1)) * innerW);
    const y = padT + innerH - ((Number(pt.price) - yMin) / yRange) * innerH;
    return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)), pt };
  });

  const avgY = Number((padT + innerH - ((avgP - yMin) / yRange) * innerH).toFixed(1));
  const lineD = coords.map((c, i) => `${i === 0 ? 'M' : 'L'}${c.x},${c.y}`).join(' ');
  const areaD = `${lineD} L${coords[coords.length - 1].x},${padT + innerH} L${coords[0].x},${padT + innerH} Z`;

  const labelStep = Math.max(1, Math.ceil(coords.length / 6));
  const xLabels = coords
    .filter((_, i) => i === 0 || i === coords.length - 1 || i % labelStep === 0)
    .map(c => `<text x="${c.x}" y="${height - 8}" text-anchor="middle" font-size="11" fill="#64748b">${escapeHtml(fmtShortDate(c.pt.date))}</text>`)
    .join('');

  const dots = coords.map(c => {
    const isMin = Number(c.pt.price) <= minP;
    const fill = isMin ? '#15803d' : '#1e40af';
    const r = isMin ? 5 : 3.8;
    const tip = `${fmtBrDate(c.pt.date)}: ${formatBRL(c.pt.price)} (${c.pt.store || 'MDC'})`;
    return `<circle cx="${c.x}" cy="${c.y}" r="${r}" fill="${fill}" stroke="#ffffff" stroke-width="1.5"><title>${escapeHtml(tip)}</title></circle>`;
  }).join('');

  return `<div class="ph-chart-wrap">
    <svg class="ph-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Gráfico de histórico de preços com ${pts.length} coletas comparáveis desde ${escapeHtml(fmtBrDate(pts[0].date))}">
      <defs>
        <linearGradient id="phAreaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#2563eb" stop-opacity="0.22"/>
          <stop offset="100%" stop-color="#2563eb" stop-opacity="0.02"/>
        </linearGradient>
      </defs>
      <line x1="${padL}" y1="${padT}" x2="${width - padR}" y2="${padT}" stroke="#e2e8f0" stroke-dasharray="3 3"/>
      <line x1="${padL}" y1="${padT + innerH}" x2="${width - padR}" y2="${padT + innerH}" stroke="#cbd5e1"/>
      <line x1="${padL}" y1="${avgY}" x2="${width - padR}" y2="${avgY}" stroke="#d97706" stroke-dasharray="4 4" stroke-width="1.2"/>
      <text x="${padL - 8}" y="${padT + 4}" text-anchor="end" font-size="11" fill="#64748b">${escapeHtml(formatBRL(maxP))}</text>
      <text x="${padL - 8}" y="${padT + innerH}" text-anchor="end" font-size="11" fill="#15803d" font-weight="700">${escapeHtml(formatBRL(minP))}</text>
      <text x="${width - padR}" y="${Math.max(12, avgY - 4)}" text-anchor="end" font-size="10" fill="#b45309" font-weight="700">Média ${escapeHtml(formatBRL(avgP))}</text>
      <path d="${areaD}" fill="url(#phAreaGrad)"/>
      <path d="${lineD}" fill="none" stroke="#1e40af" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
      ${dots}
      ${xLabels}
    </svg>
  </div>`;
}

function renderPriceHistorySection(phone, historyRecord) {
  const rec = historyRecord || {
    currentPrice: phone.price,
    currentStore: phone.store || 'Referência de mercado',
    currentSource: 'referencia',
    currentUrl: null,
    lastChecked: phone.priceDate,
    isReferenceOnly: true,
    comparableCount: 0,
    monitoringStartDate: null,
    minObserved: null,
    minObservedDate: null,
    maxObserved: null,
    avgObserved: null,
    isLowestObserved: false,
    dropPctFromMax: 0,
    referencePrice: phone.price,
    history: []
  };

  const comparableCount = Number(rec.comparableCount || 0);
  const isRefOnly = Boolean(rec.isReferenceOnly || comparableCount === 0);
  const startBr = rec.monitoringStartDate ? fmtBrDate(rec.monitoringStartDate) : '';
  const minDateBr = rec.minObservedDate ? fmtBrDate(rec.minObservedDate) : '';
  const lastBr = fmtBrDate(rec.lastChecked || phone.priceDate);

  let badgeHtml = '<span class="ph-badge monitor">📡 Monitoramento diário ativo</span>';
  let subtitleHtml = '';
  let statsGridHtml = '';
  let chartBlock = '';

  if (isRefOnly) {
    badgeHtml = '<span class="ph-badge monitor">📌 Referência de mercado</span>';
    subtitleHtml = 'Ainda sem coletas automáticas comparáveis — exibindo apenas a referência de mercado separadamente';
    statsGridHtml = `
      <div class="ph-stats-grid">
        <div class="ph-stat-card current">
          <span>Referência de mercado</span>
          <strong>${formatBRL(rec.currentPrice || phone.price)}</strong>
          <small>${escapeHtml(rec.currentStore || phone.store || 'Faixa de mercado')} • ${escapeHtml(lastBr)}</small>
        </div>
      </div>`;
    chartBlock = `<div class="ph-empty-chart">
        <strong>📌 Referência de mercado registrada em ${escapeHtml(lastBr)} (${formatBRL(rec.currentPrice || phone.price)}).</strong>
        <span>Este valor é uma referência editorial de mercado (não é coleta ao vivo) e fica excluído de médias e mínimos. Assim que nosso monitor registrar coletas comparáveis, o histórico real aparece aqui.</span>
      </div>`;
  } else if (comparableCount === 1) {
    badgeHtml = '<span class="ph-badge monitor">📍 1 coleta comparável</span>';
    subtitleHtml = `1 coleta comparável registrada em ${escapeHtml(lastBr)} (início do monitoramento)`;
    statsGridHtml = `
      <div class="ph-stats-grid">
        <div class="ph-stat-card current">
          <span>Preço coletado</span>
          <strong>${formatBRL(rec.currentPrice)}</strong>
          <small>${escapeHtml(rec.currentStore || phone.store)} • ${escapeHtml(lastBr)} • 1 coleta comparável</small>
        </div>
      </div>`;
    chartBlock = `<div class="ph-empty-chart">
        <strong>📍 Primeira coleta comparável registrada em ${escapeHtml(lastBr)} (${formatBRL(rec.currentPrice)}).</strong>
        <span>Com apenas 1 coleta comparável, exibimos somente o preço coletado. Menor preço, média e gráfico de tendência aparecem a partir da 2ª coleta comparável — sem dados inventados.</span>
      </div>`;
  } else {
    if (rec.isLowestObserved) {
      badgeHtml = `<span class="ph-badge lowest">🔥 Menor preço desde ${escapeHtml(startBr)}${rec.dropPctFromMax > 0 ? ` (-${rec.dropPctFromMax}%)` : ''}</span>`;
    } else if (rec.dropPctFromMax >= 5) {
      badgeHtml = `<span class="ph-badge drop">📉 ${rec.dropPctFromMax}% abaixo da máxima desde ${escapeHtml(startBr)}</span>`;
    }
    subtitleHtml = `Monitoramento real desde ${escapeHtml(startBr)} (${comparableCount} coletas comparáveis; retenção de até 90 dias)`;
    statsGridHtml = `
      <div class="ph-stats-grid">
        <div class="ph-stat-card current">
          <span>Preço coletado</span>
          <strong>${formatBRL(rec.currentPrice)}</strong>
          <small>${escapeHtml(rec.currentStore || phone.store)} • ${escapeHtml(lastBr)}</small>
        </div>
        <div class="ph-stat-card min">
          <span>Menor desde ${escapeHtml(fmtShortDate(rec.monitoringStartDate))}</span>
          <strong>${formatBRL(rec.minObserved)}</strong>
          <small>Em ${escapeHtml(minDateBr)} • ${comparableCount} coletas comparáveis</small>
        </div>
        <div class="ph-stat-card">
          <span>Média monitorada</span>
          <strong>${formatBRL(rec.avgObserved)}</strong>
          <small>Base: ${comparableCount} coletas comparáveis</small>
        </div>
        <div class="ph-stat-card">
          <span>Maior no período</span>
          <strong>${formatBRL(rec.maxObserved)}</strong>
          <small>Desde ${escapeHtml(startBr)}</small>
        </div>
      </div>`;
    chartBlock = renderPriceHistorySvg(rec.history);
  }

  const refSeparateNote = (!isRefOnly && Number(rec.referencePrice || phone.price) > 0)
    ? `<p class="tpl-section-sub" style="margin:10px 0 0;font-size:0.84rem;color:#64748b;">📌 <strong>Referência de mercado do guia:</strong> ${formatBRL(rec.referencePrice || phone.price)} (identificada separadamente e excluída das médias e mínimos acima).</p>`
    : '';

  const offerBtn = rec.currentUrl
    ? `<a class="tpl-btn tpl-btn-primary tpl-btn-sm" href="${escapeHtml(rec.currentUrl)}" target="_blank" rel="nofollow sponsored noopener noreferrer">Ver oferta atual (${escapeHtml(rec.currentStore || 'Loja')}) ↗</a>`
    : '';

  return `<section class="tpl-section" id="historico-preco">
      <div class="ph-head">
        <div>
          <h2>📈 Histórico e Monitoramento de Preço</h2>
          <p class="tpl-section-sub" style="margin:0;">${subtitleHtml}</p>
        </div>
        ${badgeHtml}
      </div>

      ${statsGridHtml}

      ${chartBlock}
      ${refSeparateNote}

      <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:12px;">
        ${offerBtn}
        <a class="tpl-btn tpl-btn-outline tpl-btn-sm" href="/comparador?cat=celulares&amp;ids=${escapeHtml(phone.id)}#lista-desejos">♥ Definir preço-alvo na Lista de Desejos</a>
        <a class="tpl-btn tpl-btn-outline tpl-btn-sm" href="/ofertas">🔥 Ver Radar de Ofertas do dia</a>
      </div>
    </section>`;
}

module.exports = {
  renderPriceHistorySvg,
  renderPriceHistorySection,
  isComparablePoint,
  fmtBrDate
};
