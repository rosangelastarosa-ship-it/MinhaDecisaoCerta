const searchIndex = [
  { title: "Calculadora de Desconto Real (Black Friday)", url: "/calculadora-desconto-real", desc: "Descubra se o desconto é de verdade ou metade do dobro com cupom e frete", icon: "fa-calculator", tags: "calculadora, desconto, black friday, metade do dobro, cupom, frete, oferta" },
  { title: "Calculadora À Vista ou Parcelado", url: "/calculadora-avista-ou-parcelado", desc: "Compare total pago à vista vs. parcelado com entrada, taxas e juros implícitos", icon: "fa-credit-card", tags: "a vista, parcelado, pix, cartao, juros, parcelas, entrada, calculadora" },
  { title: "Tecnologia para Todos (Acessibilidade)", url: "/tecnologia-para-todos", desc: "Guias de celulares para idosos, Smart TVs fáceis, tablets com acessibilidade e controles simples", icon: "fa-universal-access", tags: "acessibilidade, idosos, autismo, facil de usar, letras grandes, voz, tecnologia para todos" },
  { title: "Reforma Inteligente (Pisos Sem Quebra-Quebra)", url: "/reforma-inteligente", desc: "Central de revestimentos econômicos: granito líquido, porcelanato líquido, vinílico, tinta epóxi e cimento queimado", icon: "fa-house-chimney", tags: "reforma inteligente, piso, revestimento, sem quebra quebra, granito liquido, porcelanato liquido, vinilico, tinta epoxi, cimento queimado" },
  { title: "Calculadora de Revestimento de Piso", url: "/calculadora-revestimento-piso", desc: "Calcule m², sobra ajustável, embalagens, custo total e compare 7 tipos de piso", icon: "fa-ruler-combined", tags: "calculadora piso, revestimento, m2, caixas, galoes, desperdicio, reforma, orcamento piso" },
  { title: "Granito Líquido para Piso Vale a Pena?", url: "/artigo-granito-liquido-para-piso-vale-a-pena", desc: "Guia técnico sobre granito líquido: prós, contras, preparo da cerâmica, EPIs e preço estimado", icon: "fa-layer-group", tags: "granito liquido, piso, resina, quartzo, vale a pena, reforma" },
  { title: "7 Maneiras de Renovar Piso Sem Quebrar Cerâmica", url: "/artigo-7-maneiras-renovar-piso-sem-quebrar-ceramica", desc: "Compare tinta epóxi, vinílico autocolante, click, cimento queimado, modular, granito líquido e piso sobre piso", icon: "fa-hammer", tags: "renovar piso, sem quebrar ceramica, piso sobre piso, tinta epoxi, cimento queimado, modular" },
  { title: "Piso Vinílico Autocolante é Bom?", url: "/artigo-piso-vinilico-autocolante-e-bom", desc: "Análise honesta: autocolante vs. colado vs. click (SPC), nivelamento de rejuntes e custos", icon: "fa-border-all", tags: "piso vinilico, autocolante, vinilico click, spc, tarkett, eucafloor, descola" },
  { title: "Granito Líquido ou Porcelanato Líquido: Qual Escolher?", url: "/artigo-granito-liquido-ou-porcelanato-liquido", desc: "Comparativo direto entre textura mineral de quartzo e brilho espelhado autonivelante", icon: "fa-scale-balanced", tags: "granito liquido, porcelanato liquido, comparativo, resina epoxi, poliuretano" },
  { title: "Quanto Custa Reformar um Piso de 20 m²?", url: "/artigo-quanto-custa-reformar-piso-20m2", desc: "Tabela de orçamento real para 20 m² (com 10% de sobra) comparando 7 revestimentos", icon: "fa-coins", tags: "quanto custa, piso 20m2, orcamento reforma, preco m2, reforma economica" },
  { title: "Liquidação Fantástica Magalu 2027: Datas e Dicas", url: "/artigo-liquidacao-fantastica-magalu-2027", desc: "Calendário previsto de janeiro 2027, categorias que baixam de verdade e como evitar desconto falso", icon: "fa-tags", tags: "liquidacao fantastica, magalu 2027, saldao janeiro, ofertas, promocao, desconto real" },
  { title: "Ar-Condicionado Portátil ou Ventilador (Verão 2027)", url: "/artigo-ar-condicionado-portatil-ou-ventilador-verao-2027", desc: "Compare refrescância real, ruído, janela do duto e gasto mensal na conta de luz", icon: "fa-wind", tags: "ar condicionado portatil, ventilador, verao 2027, calor, conta de luz, btu" },
  { title: "Melhor Tablet com Caneta para Estudar em 2027", url: "/artigo-melhor-tablet-com-caneta-estudar-2027", desc: "Compare Galaxy Tab S10 Lite, Tab S10 FE, Lenovo Idea Tab, Redmi Pad 2 e iPad para Volta às Aulas", icon: "fa-pen-nib", tags: "tablet com caneta, estudar 2027, volta as aulas, s pen, galaxy tab s10, redmi pad 2, lenovo idea tab, ipad" },
  { title: "Galaxy S27 no Brasil (2027): Data, Rumores e Preço", url: "/artigo-galaxy-s27-brasil-2027-data-rumores-preco", desc: "Acompanhamento atualizado do lançamento do Samsung Galaxy S27 e comparativo com o S26", icon: "fa-mobile-screen-button", tags: "galaxy s27, samsung s27, lancamento 2027, unpacked, s26, celular" },
  { title: "Central Black Friday 2026", url: "/blog/black-friday-2026", desc: "Guia oficial de ofertas e comparativos para comprar sem arrependimentos", icon: "fa-bolt", tags: "black friday, ofertas, promocao, descontos, 2026, central" },
  { title: "Smart TVs 4K", url: "/tvs", desc: "Melhores Smart TVs 4K, QLED e OLED — Samsung, LG, TCL e Philips", icon: "fa-tv", tags: "tv, tvs, televisao, televisor, smart tv, 4k, oled, qled, samsung, lg, tcl, philips, 43, 50, 55, 65" },
  { title: "Comparador de Celulares e Produtos", url: "/comparador", desc: "Compare celulares e fichas técnicas lado a lado antes de comprar", icon: "fa-scale-balanced", tags: "comparador, comparar, celulares, smartphone, samsung, iphone, xiaomi, motorola, ficha tecnica, versus" },
  { title: "Tablets 2026", url: "/tablets", desc: "Melhores tablets para estudar e trabalhar com caneta e teclado — Samsung, Lenovo, Xiaomi, VAIO e iPad", icon: "fa-tablet-screen-button", tags: "tablet, tablets, galaxy tab, s10 fe, tab a11, redmi pad, lenovo idea tab, vaio tl10, vaio tl12, ipad, caneta, s pen, teclado, estudo" },
  { title: "Smartphones e Celulares", url: "/celulares", desc: "Os melhores celulares custo-benefício por faixa de preço", icon: "fa-mobile-screen", tags: "celular, celulares, smartphone, iphone, galaxy, samsung, xiaomi, redmi, poco, motorola" },
  { title: "Notebooks", url: "/notebooks", desc: "Melhores notebooks custo-benefício 2026 para estudo e trabalho", icon: "fa-laptop", tags: "notebook, notebooks, pc, computador, laptop, asus, dell, samsung, acer, lenovo, vaio, macbook" },
  { title: "Robôs Aspiradores", url: "/artigo-robos-aspiradores", desc: "Guia completo dos melhores robôs aspiradores com mop e mapeamento", icon: "fa-robot", tags: "robo aspirador, aspirador, limpeza, mop, wap, kabum, xiaomi, casa" },
  { title: "Air Fryers", url: "/airfryers", desc: "As melhores fritadeiras sem óleo de 4L a 12L", icon: "fa-fire-burner", tags: "air fryer, airfryer, fritadeira, mondial, electrolux, philips, walita, oster, cadence, britania" },
  { title: "Geladeiras", url: "/geladeiras", desc: "Análises de geladeiras Frost Free e Inverter econômicas", icon: "fa-snowflake", tags: "geladeira, geladeiras, refrigerador, frost free, inverter, brastemp, consul, electrolux, philco" },
  { title: "Máquinas de Lavar", url: "/maquinas-de-lavar", desc: "Lavadoras e Lava e Seca eficientes de 12kg a 17kg", icon: "fa-soap", tags: "maquina de lavar, lavadora, lava e seca, lavanderia, brastemp, consul, lg, midea, electrolux" },
  { title: "Bicicletas", url: "/bicicletas", desc: "MTB, Aro 29, Urbanas e Custo-Benefício", icon: "fa-bicycle", tags: "bicicleta, bicicletas, bike, aro 29, caloi, oggi, ksw, trilha, mtb" },
  { title: "Eletrônicos", url: "/eletronicos", desc: "Curadoria de eletrônicos e gadgets úteis", icon: "fa-microchip", tags: "eletronicos, gadgets, acessorios, tecnologia, tablet, fone" },
  { title: "Achadinhos", url: "/achadinhos", desc: "Pechinchas úteis do dia a dia garimpadas na Shopee e Amazon", icon: "fa-bag-shopping", tags: "achadinhos, shopee, amazon, barato, casa, cozinha, promocao" },
  { title: "Todas as Categorias", url: "/categorias", desc: "Navegue por todas as categorias e guias do site", icon: "fa-grid-2", tags: "categorias, guia, produtos, departamentos" },
  { title: "Guia de Suplementos (Creatina, Whey, Ômega 3)", url: "/guia-suplementos", desc: "Análises de creatina, whey protein, magnésio, colágeno e vitaminas", icon: "fa-dumbbell", tags: "suplementos, creatina, whey, protein, magnesio, colageno, omega 3, vitamina d" },
  { title: "Metade do Dobro na Black Friday", url: "/black-friday-metade-do-dobro-como-descobrir-desconto-verdadeiro", desc: "Como descobrir se o desconto da Black Friday é verdadeiro em 1 minuto", icon: "fa-magnifying-glass-dollar", tags: "metade do dobro, fraude, desconto falso, black friday, preco historico" },
  { title: "Receitas Air Fryer", url: "/receitas-airfryer", desc: "10 receitas fáceis para sua fritadeira sem óleo", icon: "fa-utensils", tags: "receitas, comida, saudavel, air fryer" },
  { title: "Blog e Guias", url: "/blog", desc: "Artigos, comparativos e dicas de compra inteligente", icon: "fa-newspaper", tags: "blog, artigos, noticias, dicas, analises" },
  { title: "Como Testamos", url: "/como-testamos", desc: "Conheça nossa metodologia independente de avaliação", icon: "fa-clipboard-check", tags: "metodologia, testes, transparencia, imparcial" },
  { title: "Sobre Nós", url: "/sobre", desc: "Conheça o Minha Decisão Certa e nossa curadoria", icon: "fa-info-circle", tags: "quem somos, sobre, contato, rosangela" }
];

function normalizeText(str) {
  return (str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

document.addEventListener('DOMContentLoaded', () => {
  // Inject self-contained CSS for the search modal so it works on every page
  if (!document.getElementById('mdc-search-modal-styles')) {
    const style = document.createElement('style');
    style.id = 'mdc-search-modal-styles';
    style.textContent = `
      .search-modal {
        position: fixed;
        inset: 0;
        background: rgba(15, 23, 42, 0.78);
        backdrop-filter: blur(6px);
        z-index: 10050;
        display: none;
        align-items: flex-start;
        justify-content: center;
        padding: 80px 16px 24px;
      }
      .search-modal.active {
        display: flex;
      }
      .search-modal .close-search {
        position: fixed;
        top: 20px;
        right: 24px;
        width: 44px;
        height: 44px;
        border-radius: 50%;
        border: 1px solid rgba(255,255,255,0.2);
        background: rgba(30, 41, 59, 0.9);
        color: #ffffff;
        font-size: 1.2rem;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .search-modal .close-search:hover {
        background: #f2b705;
        color: #0f172a;
      }
      .search-modal .search-container {
        width: 100%;
        max-width: 680px;
        background: #ffffff;
        border-radius: 16px;
        padding: 20px;
        box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.45);
      }
      .search-modal .search-input-wrapper {
        display: flex;
        align-items: center;
        gap: 12px;
        border: 2px solid #cbd5e1;
        border-radius: 12px;
        padding: 12px 16px;
        background: #f8fafc;
      }
      .search-modal .search-input-wrapper:focus-within {
        border-color: #1e40af;
        background: #ffffff;
      }
      .search-modal #global-search-input {
        width: 100%;
        border: none;
        outline: none;
        background: transparent;
        font-size: 1.05rem;
        color: #0f172a;
      }
      .search-modal .search-results {
        margin-top: 14px;
        max-height: 60vh;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .search-modal .search-item {
        display: flex;
        align-items: center;
        gap: 14px;
        padding: 12px 14px;
        border-radius: 10px;
        text-decoration: none;
        color: #0f172a;
        background: #f8fafc;
        border: 1px solid #e2e8f0;
        transition: background 0.15s, border-color 0.15s, transform 0.15s;
      }
      .search-modal .search-item:hover {
        background: #eff6ff;
        border-color: #93c5fd;
        transform: translateY(-1px);
      }
      .search-modal .search-item-icon {
        width: 38px;
        height: 38px;
        border-radius: 10px;
        background: #e0e7ff;
        color: #1e40af;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        font-size: 1rem;
      }
      .search-modal .search-item-info h3 {
        margin: 0 0 2px;
        font-size: 0.98rem;
        font-weight: 700;
        color: #0f172a;
      }
      .search-modal .search-item-info p {
        margin: 0;
        font-size: 0.85rem;
        color: #475569;
      }
    `;
    document.head.appendChild(style);
  }

  // Add Search HTML to Body
  const searchModalHTML = `
    <div class="search-modal" id="search-modal" role="dialog" aria-modal="true" aria-label="Pesquisar no site">
      <button class="close-search" id="close-search" aria-label="Fechar busca">&times;</button>
      <div class="search-container">
        <div class="search-input-wrapper">
          <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="#64748b" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input type="text" id="global-search-input" placeholder="Digite o que procura (ex: TV, celular, notebook, calculadora...)" autocomplete="off">
        </div>
        <div class="search-results" id="search-results"></div>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', searchModalHTML);

  const searchModal = document.getElementById('search-modal');
  const closeSearch = document.getElementById('close-search');
  const searchInput = document.getElementById('global-search-input');
  const searchResults = document.getElementById('search-results');
  const headerInput = document.getElementById('search-input-main');

  function runSearch(rawQuery) {
    const query = normalizeText(rawQuery);
    if (query.length < 2) {
      displayResults(searchIndex.slice(0, 6));
      return;
    }

    const terms = query.split(/\s+/).filter(Boolean);
    const filtered = searchIndex.filter(item => {
      const haystack = normalizeText(`${item.title} ${item.desc} ${item.tags}`);
      return terms.every(t => haystack.includes(t));
    });

    displayResults(filtered);
  }

  function openSearchModal(initialQuery = '') {
    searchModal.classList.add('active');
    document.body.style.overflow = 'hidden';
    searchInput.value = initialQuery;
    runSearch(initialQuery);
    setTimeout(() => searchInput.focus(), 60);
  }

  function closeSearchModal() {
    searchModal.classList.remove('active');
    document.body.style.overflow = '';
    searchInput.value = '';
    searchResults.innerHTML = '';
  }

  // Open Search when clicking triggers or submitting header search form
  const searchTriggers = document.querySelectorAll('.search-trigger, #nav-search-bar, .hero-search');
  searchTriggers.forEach(trigger => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      const val = headerInput ? headerInput.value : '';
      openSearchModal(val);
    });
  });

  const headerForm = document.querySelector('#nav-search-bar form');
  if (headerForm) {
    headerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      openSearchModal(headerInput ? headerInput.value : '');
    });
  }

  closeSearch.addEventListener('click', closeSearchModal);
  searchModal.addEventListener('click', (e) => {
    if (e.target === searchModal) closeSearchModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && searchModal.classList.contains('active')) {
      closeSearchModal();
    }
  });

  searchInput.addEventListener('input', (e) => {
    runSearch(e.target.value);
  });

  function displayResults(results) {
    if (results.length === 0) {
      searchResults.innerHTML = '<p style="text-align: center; color: #64748b; padding: 16px 0;">Nenhum resultado encontrado. Tente termos como TV, celular, notebook, air fryer ou calculadora.</p>';
      return;
    }

    searchResults.innerHTML = results.map(item => `
      <a href="${item.url}" class="search-item">
        <div class="search-item-icon"><i class="fas ${item.icon}"></i></div>
        <div class="search-item-info">
          <h3>${item.title}</h3>
          <p>${item.desc}</p>
        </div>
      </a>
    `).join('');
  }
});
