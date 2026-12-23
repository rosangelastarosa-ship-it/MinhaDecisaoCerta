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
    { href: '/celulares', label: 'Smartphones', key: 'celulares' },
    { href: '/notebooks', label: 'Notebooks', key: 'notebooks' },
    { href: '/tvs', label: 'Smart TVs', key: 'tvs' },
    { href: '/airfryers', label: 'Air Fryers', key: 'airfryers' },
    { href: '/ferramentas', label: '🧮 Calculadoras', key: 'ferramentas' },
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
        <a href="/fichas-celulares">Fichas Técnicas</a>
        <a href="/celulares">Guia de Celulares</a>
        <a href="/como-testamos">Metodologia</a>
        <a href="/divulgacao-afiliados">Afiliados</a>
        <a href="/sobre">Sobre</a>
      </div>
    </div>
  </footer>`;
}

function renderPage(opts) {
  const canonical = opts.canonicalPath.startsWith('http')
    ? opts.canonicalPath
    : `${SITE_URL}${opts.canonicalPath}`;
  const ogImage = opts.ogImage
    ? (opts.ogImage.startsWith('http') ? opts.ogImage : `${SITE_URL}/${opts.ogImage.replace(/^\/+/, '')}`)
    : `${SITE_URL}/img/capas/capa-galaxy-a57-vs-a56-vs-a37.jpg`;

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
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(opts.title)}">
  <meta name="twitter:description" content="${escapeHtml(opts.description)}">
  <meta name="twitter:image" content="${escapeHtml(ogImage)}">
  <link rel="stylesheet" href="/css/fichas.css?v=1">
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
  escapeHtml,
  formatBRL,
  fmtScore,
  renderHeader,
  renderFooter,
  renderPage
};
