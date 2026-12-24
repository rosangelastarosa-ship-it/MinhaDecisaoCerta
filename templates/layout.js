/**
 * Template base unificado do Minha Decisão Certa (Header, Nav, Footer, Head/SEO/GA4).
 * Fonte única de layout para todas as páginas geradas automaticamente.
 */
'use strict';

const SITE_URL = 'https://www.minhadecisaocerta.com.br';
const GA4_ID = 'G-XMCVQ120GF';

function escapeHtml(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatBRL(value) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
}

function fmtScore(num) {
  if (num == null) return '—';
  return Number(num).toFixed(1).replace('.', ',');
}

function renderHeader(activeNav) {
  const navItems = [
    { href: '/', label: 'Início', key: 'home' },
    { href: '/comparador', label: '⚖️ Comparador', key: 'comparador', cls: 'accent' },
    { href: '/fichas-celulares', label: '📋 Fichas Técnicas', key: 'fichas' },
    { href: '/ofertas', label: '🔥 Ofertas', key: 'ofertas' },
    { href: '/celulares', label: 'Smartphones', key: 'celulares' },
    { href: '/notebooks', label: 'Notebooks', key: 'notebooks' },
    { href: '/tvs', label: 'Smart TVs', key: 'tvs' },
    { href: '/airfryers', label: 'Air Fryers', key: 'airfryers' },
    { href: '/blog', label: 'Blog', key: 'blog' }
  ];

  const linksHtml = navItems.map(item => {
    const classes = [item.cls || '', activeNav === item.key ? 'active' : ''].filter(Boolean).join(' ');
    return `<a href="${item.href}"${classes ? ` class="${classes}"` : ''}>${item.label}</a>`;
  }).join('\n        ');

  return `  <div class="tpl-topbar">
    Guias e fichas técnicas imparciais. Podemos receber comissão por links de afiliados, sem custo extra para você. <a href="/divulgacao-afiliados">✓ Transparência</a>
  </div>
  <header class="tpl-header">
    <div class="tpl-wrap tpl-header-inner">
      <a class="tpl-brand" href="/">
        <img src="/img/favicon.png" alt="Logo Minha Decisão Certa" width="30" height="30">
        <span>Minha<span class="hi">Decisão</span>Certa</span>
      </a>
      <nav class="tpl-nav" aria-label="Navegação principal">
        ${linksHtml}
      </nav>
    </div>
  </header>`;
}

function renderFooter() {
  return `  <footer class="tpl-footer">
    <div class="tpl-wrap tpl-footer-grid">
      <div>
        <strong>🐝 Minha Decisão Certa</strong> — Compre certo. Sem arrependimentos.<br>
        <small>Especificações conferidas nas fichas oficiais dos fabricantes. Confira sempre o preço atual na loja.</small>
      </div>
      <div class="tpl-footer-links">
        <a href="/comparador">Comparador</a>
        <a href="/fichas-celulares">Fichas Celulares</a>
        <a href="/fichas-tvs">Fichas TVs</a>
        <a href="/fichas-bicicletas">Fichas Bicicletas</a>
        <a href="/fichas-lava-e-seca">Fichas Lava e Seca</a>
        <a href="/fichas-airfryers">Fichas Air Fryers</a>
        <a href="/fichas-geladeiras">Fichas Geladeiras</a>
        <a href="/fichas-notebooks">Fichas Notebooks</a>
        <a href="/ofertas">Radar de Ofertas</a>
        <a href="/celulares">Guia de Celulares</a>
        <a href="/tvs">Guia de TVs</a>
        <a href="/bicicletas">Guia de Bicicletas</a>
        <a href="/maquinas-de-lavar">Guia Lavadoras</a>
        <a href="/airfryers">Guia Air Fryers</a>
        <a href="/geladeiras">Guia Geladeiras</a>
        <a href="/notebooks">Guia Notebooks</a>
        <a href="/como-testamos">Metodologia</a>
        <a href="/divulgacao-afiliados">Afiliados</a>
      </div>
    </div>
  </footer>`;
}

const PINTEREST_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style="flex-shrink:0;"><path d="M12 2C6.477 2 2 6.477 2 12c0 4.237 2.636 7.855 6.356 9.312-.088-.791-.167-2.005.035-2.868.181-.78 1.172-4.97 1.172-4.97s-.299-.6-.299-1.486c0-1.39.806-2.428 1.81-2.428.852 0 1.264.64 1.264 1.408 0 .858-.546 2.14-.828 3.33-.236.995.5 1.807 1.48 1.807 1.778 0 3.144-1.874 3.144-4.58 0-2.393-1.72-4.068-4.176-4.068-2.845 0-4.516 2.135-4.516 4.34 0 .859.331 1.781.745 2.281a.3.3 0 0 1 .069.288l-.278 1.133c-.044.183-.145.223-.335.134-1.249-.581-2.03-2.407-2.03-3.874 0-3.154 2.292-6.052 6.608-6.052 3.469 0 6.165 2.473 6.165 5.776 0 3.447-2.173 6.22-5.19 6.22-1.013 0-1.965-.525-2.291-1.148l-.623 2.378c-.226.869-.835 1.958-1.244 2.621.937.29 1.931.446 2.962.446 5.523 0 10-4.477 10-10S17.523 2 12 2z"/></svg>';

function absoluteUrl(pathOrUrl, fallbackPath) {
  const raw = pathOrUrl || fallbackPath || '/img/pins/pin_03_mdc_top5_celulares.jpg';
  if (raw.startsWith('http://') || raw.startsWith('https://')) return raw;
  return `${SITE_URL}/${raw.replace(/^\/+/, '')}`;
}

function buildPinterestUrl(opts) {
  const targetUrl = absoluteUrl(opts.url, '/');
  const mediaUrl = absoluteUrl(opts.media, '/img/pins/pin_03_mdc_top5_celulares.jpg');
  const desc = opts.description || 'Minha Decisão Certa — Compre certo, sem arrependimentos.';
  return `https://www.pinterest.com/pin/create/button/?url=${encodeURIComponent(targetUrl)}&media=${encodeURIComponent(mediaUrl)}&description=${encodeURIComponent(desc)}`;
}

function renderPinterestButton(opts) {
  const href = buildPinterestUrl(opts);
  const cls = opts.small ? 'tpl-btn tpl-btn-pinterest tpl-btn-sm' : 'tpl-btn tpl-btn-pinterest';
  const label = opts.label || 'Salvar no Pinterest';
  return `<a class="${cls}" href="${escapeHtml(href)}" target="_blank" rel="nofollow noopener noreferrer" aria-label="${escapeHtml(label)}">${PINTEREST_SVG} ${escapeHtml(label)}</a>`;
}

function renderPage(opts) {
  const canonical = opts.canonicalPath.startsWith('http')
    ? opts.canonicalPath
    : `${SITE_URL}${opts.canonicalPath}`;
  const ogImage = opts.ogImage
    ? (opts.ogImage.startsWith('http') ? opts.ogImage : `${SITE_URL}/${opts.ogImage.replace(/^\/+/, '')}`)
    : `${SITE_URL}/img/pins/pin_03_mdc_top5_celulares.jpg`;

  const schemas = (opts.jsonLd || []).map(obj =>
    `<script type="application/ld+json">\n${JSON.stringify(obj, null, 2)}\n</script>`
  ).join('\n  ');

  const extraScript = opts.inlineScript ? `\n<script>\n${opts.inlineScript}\n</script>` : '';

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <!-- Google tag (gtag.js) - GA4 -->
  <script async src="https://www.googletagmanager.com/gtag/js?id=${GA4_ID}"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', '${GA4_ID}');
  </script>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(opts.title)}</title>
  <meta name="description" content="${escapeHtml(opts.description)}">
  <meta name="robots" content="index, follow, max-image-preview:large">
  <link rel="canonical" href="${escapeHtml(canonical)}">
  <link rel="icon" type="image/png" href="/img/favicon.png">
  <meta property="og:type" content="${escapeHtml(opts.ogType || 'article')}">
  <meta property="og:locale" content="pt_BR">
  <meta property="og:site_name" content="Minha Decisão Certa">
  <meta property="og:url" content="${escapeHtml(canonical)}">
  <meta property="og:title" content="${escapeHtml(opts.title)}">
  <meta property="og:description" content="${escapeHtml(opts.description)}">
  <meta property="og:image" content="${escapeHtml(ogImage)}">
  <meta name="pinterest:image" content="${escapeHtml(ogImage)}">
  <meta name="pinterest:description" content="${escapeHtml(opts.description)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(opts.title)}">
  <meta name="twitter:description" content="${escapeHtml(opts.description)}">
  <meta name="twitter:image" content="${escapeHtml(ogImage)}">
  <link rel="stylesheet" href="/css/fichas.css?v=2">
  ${schemas}
</head>
<body class="mdc-tpl">
${renderHeader(opts.activeNav || 'fichas')}
  <main class="tpl-wrap">
${opts.bodyHtml}
  </main>
${renderFooter()}${extraScript}
</body>
</html>
`;
}

module.exports = {
  SITE_URL,
  PINTEREST_SVG,
  escapeHtml,
  formatBRL,
  fmtScore,
  buildPinterestUrl,
  renderPinterestButton,
  renderHeader,
  renderFooter,
  renderPage
};
