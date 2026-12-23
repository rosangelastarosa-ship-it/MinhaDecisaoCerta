document.addEventListener('DOMContentLoaded', () => {
    const pageUrl = window.location.href;
    const pageTitle = document.title || 'Minha Decisão Certa';
    
    // Obter imagem de destaque da página (og:image ou pinterest:image ou hero)
    let pageImage = '';
    const ogImgMeta = document.querySelector('meta[property="og:image"], meta[name="pinterest:image"]');
    if (ogImgMeta) {
        pageImage = ogImgMeta.getAttribute('content');
    }
    if (!pageImage) {
        const heroImg = document.querySelector('.article-hero img, .article-content img, .product-img, header img');
        if (heroImg) {
            const src = heroImg.getAttribute('src');
            pageImage = src.startsWith('http') ? src : window.location.origin + (src.startsWith('/') ? '' : '/') + src;
        }
    }
    if (!pageImage) {
        pageImage = window.location.origin + '/img/pinterest-bf-metade-do-dobro.jpg';
    }

    const encodedPageUrl = encodeURIComponent(pageUrl);
    const encodedMediaUrl = encodeURIComponent(pageImage);
    const encodedDesc = encodeURIComponent(pageTitle + ' • Minha Decisão Certa: Compre certo, sem arrependimentos.');

    const pinterestShareUrl = `https://www.pinterest.com/pin/create/button/?url=${encodedPageUrl}&media=${encodedMediaUrl}&description=${encodedDesc}`;

    const pinterestSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style="flex-shrink:0;"><path d="M12 2C6.477 2 2 6.477 2 12c0 4.237 2.636 7.855 6.356 9.312-.088-.791-.167-2.005.035-2.868.181-.78 1.172-4.97 1.172-4.97s-.299-.6-.299-1.486c0-1.39.806-2.428 1.81-2.428.852 0 1.264.64 1.264 1.408 0 .858-.546 2.14-.828 3.33-.236.995.5 1.807 1.48 1.807 1.778 0 3.144-1.874 3.144-4.58 0-2.393-1.72-4.068-4.176-4.068-2.845 0-4.516 2.135-4.516 4.34 0 .859.331 1.781.745 2.281a.3.3 0 0 1 .069.288l-.278 1.133c-.044.183-.145.223-.335.134-1.249-.581-2.03-2.407-2.03-3.874 0-3.154 2.292-6.052 6.608-6.052 3.469 0 6.165 2.473 6.165 5.776 0 3.447-2.173 6.22-5.19 6.22-1.013 0-1.965-.525-2.291-1.148l-.623 2.378c-.226.869-.835 1.958-1.244 2.621.937.29 1.931.446 2.962.446 5.523 0 10-4.477 10-10S17.523 2 12 2z"/></svg>';

    // 1. Botão "Salvar no Pinterest" visível apenas em páginas de artigo/guia (nunca dentro de cards ou na home)
    const pathname = window.location.pathname || '/';
    const isHomePage = pathname === '/' || pathname === '/index.html';
    const rawArticleContainer = isHomePage
        ? null
        : document.querySelector('.article-content, .article-body, .guide-content, main > article:not(.product-card):not(.review-card):not(.article-card):not(.blog-card)');
    const articleContainer = rawArticleContainer && !rawArticleContainer.closest('.reviews-grid, .products-grid, .cards-grid')
        ? rawArticleContainer
        : null;
    const existingShareBar = document.querySelector('.share-buttons, .social-share, .article-share, .hero-meta-bar');

    if (existingShareBar && !existingShareBar.querySelector('.btn-pinterest-share-main')) {
        const pinShareLink = document.createElement('a');
        pinShareLink.className = 'btn-pinterest-share-main';
        pinShareLink.href = pinterestShareUrl;
        pinShareLink.target = '_blank';
        pinShareLink.rel = 'nofollow noreferrer';
        pinShareLink.style.cssText = 'display: inline-flex; align-items: center; gap: 6px; background: #e60023; color: #ffffff; padding: 6px 14px; border-radius: 100px; font-size: 0.85rem; font-weight: 700; text-decoration: none; box-shadow: 0 2px 8px rgba(230,0,35,0.25); margin: 6px 0; transition: transform 0.2s, background 0.2s;';
        pinShareLink.innerHTML = `${pinterestSvg} Salvar no Pinterest`;
        pinShareLink.onmouseover = () => { pinShareLink.style.background = '#bd081c'; pinShareLink.style.transform = 'translateY(-1px)'; };
        pinShareLink.onmouseout = () => { pinShareLink.style.background = '#e60023'; pinShareLink.style.transform = 'translateY(0)'; };
        existingShareBar.appendChild(pinShareLink);
    } else if (articleContainer && !document.querySelector('.btn-pinterest-article-box')) {
        const pinBox = document.createElement('div');
        pinBox.className = 'btn-pinterest-article-box';
        pinBox.style.cssText = 'margin: 2rem 0; padding: 1rem 1.25rem; background: #fff5f5; border: 1px solid #fed7d7; border-radius: 12px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1rem;';
        pinBox.innerHTML = `
            <div style="display: flex; align-items: center; gap: 10px;">
                <span style="display: inline-flex; align-items: center; justify-content: center; width: 32px; height: 32px; border-radius: 50%; background: #e60023; color: #ffffff; flex-shrink: 0;">${pinterestSvg}</span>
                <div>
                    <strong style="color: #9b2c2c; font-size: 0.95rem; display: block;">Gostou deste guia?</strong>
                    <span style="color: #742a2a; font-size: 0.85rem;">Guarde no Pinterest para consultar sempre que precisar comprar certo!</span>
                </div>
            </div>
            <a href="${pinterestShareUrl}" target="_blank" rel="nofollow noreferrer" style="display: inline-flex; align-items: center; gap: 8px; background: #e60023; color: #ffffff; padding: 10px 18px; border-radius: 100px; font-weight: 800; font-size: 0.88rem; text-decoration: none; box-shadow: 0 4px 12px rgba(230,0,35,0.3); transition: transform 0.2s;">
                ${pinterestSvg} Salvar no Pinterest
            </a>
        `;
        articleContainer.insertBefore(pinBox, articleContainer.firstChild);
    }

    // 2. Botão nos cards de produtos e reviews (inclusive na home e nos guias)
    const productCards = document.querySelectorAll('.product-card, .review-card, .product-review-card');
    productCards.forEach(card => {
        const img = card.querySelector('.product-img, img');
        const title = card.querySelector('h2, h3, h4')?.innerText?.trim() || pageTitle;
        const cardAnchor = card.querySelector('a[href]:not(.pin-it-btn)');
        let cardTargetUrl = pageUrl;
        if (cardAnchor) {
            const rawHref = cardAnchor.getAttribute('href');
            if (rawHref && !rawHref.startsWith('#') && !rawHref.startsWith('javascript:')) {
                try {
                    cardTargetUrl = new URL(rawHref, window.location.origin).href;
                } catch (e) {}
            }
        }
        
        if (img && !card.querySelector('.pin-it-btn')) {
            const container = document.createElement('div');
            container.className = 'img-container';
            container.style.position = 'relative';
            
            img.parentNode.insertBefore(container, img);
            container.appendChild(img);
            
            const cardImgSrc = img.getAttribute('src');
            const cardMedia = cardImgSrc ? (cardImgSrc.startsWith('http') ? cardImgSrc : window.location.origin + (cardImgSrc.startsWith('/') ? '' : '/') + cardImgSrc) : pageImage;
            
            const cardPinUrl = `https://www.pinterest.com/pin/create/button/?url=${encodeURIComponent(cardTargetUrl)}&media=${encodeURIComponent(cardMedia)}&description=${encodeURIComponent(title + ' • Minha Decisão Certa')}`;
            
            const pinBtn = document.createElement('a');
            pinBtn.className = 'pin-it-btn';
            pinBtn.href = cardPinUrl;
            pinBtn.target = '_blank';
            pinBtn.rel = 'nofollow noopener noreferrer';
            pinBtn.setAttribute('aria-label', 'Salvar ' + title + ' no Pinterest');
            pinBtn.innerHTML = `${pinterestSvg} Salvar`;
            
            container.appendChild(pinBtn);
        }
    });
});
