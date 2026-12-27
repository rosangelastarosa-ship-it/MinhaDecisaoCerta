/* Comparador Minha Decisão Certa — Nível TudoCelular.
 * Catálogo estruturado de 40 smartphones (data/celulares.json / data/celulares.js)
 * + Notebooks, TVs e Air fryers, com filtros avançados, notas transparentes por
 * quesito, ficha técnica completa, duelo lado a lado com link compartilhável,
 * quiz dinâmico, simulador de parcelas, calculadora de TV e lista de desejos.
 */
'use strict';

/* ------------------------------------------------------------------ */
/* Carregamento do catálogo estruturado de celulares                  */
/* ------------------------------------------------------------------ */

var CELULARES_CATALOG = (function loadCelularesCatalog() {
  if (typeof window !== 'undefined' && window.MDC_CELULARES_CATALOG) {
    return window.MDC_CELULARES_CATALOG;
  }
  if (typeof require === 'function') {
    try {
      return require('./data/celulares.json');
    } catch (e) {
      return { phones: [], popularDuels: [] };
    }
  }
  return { phones: [], popularDuels: [] };
})();

var TVS_CATALOG = (function loadTvsCatalog() {
  if (typeof window !== 'undefined' && window.MDC_TVS) {
    return window.MDC_TVS;
  }
  if (typeof require === 'function') {
    try {
      return require('./data/tvs.json');
    } catch (e) {
      return { tvs: [], popularDuels: [] };
    }
  }
  return { tvs: [], popularDuels: [] };
})();

var AIRFRYERS_CATALOG = (function loadAirFryersCatalog() {
  if (typeof window !== 'undefined' && window.MDC_AIRFRYERS) {
    return window.MDC_AIRFRYERS;
  }
  if (typeof require === 'function') {
    try {
      return require('./data/airfryers.json');
    } catch (e) {
      return { airfryers: [], popularDuels: [] };
    }
  }
  return { airfryers: [], popularDuels: [] };
})();

var NOTEBOOKS_CATALOG = (function loadNotebooksCatalog() {
  if (typeof window !== 'undefined' && window.MDC_NOTEBOOKS) {
    return window.MDC_NOTEBOOKS;
  }
  if (typeof require === 'function') {
    try {
      return require('./data/notebooks.json');
    } catch (e) {
      return { notebooks: [], popularDuels: [] };
    }
  }
  return { notebooks: [], popularDuels: [] };
})();

var CATEGORIES = [
  { id: 'celulares', label: 'Celulares', guide: 'https://www.minhadecisaocerta.com.br/celulares' },
  { id: 'notebooks', label: 'Notebooks', guide: 'https://www.minhadecisaocerta.com.br/notebooks' },
  { id: 'tvs', label: 'TVs de 50"', guide: 'https://www.minhadecisaocerta.com.br/tvs' },
  { id: 'airfryers', label: 'Air fryers', guide: 'https://www.minhadecisaocerta.com.br/airfryers' }
];

var OTHER_PRODUCTS = [];

/* ------------------------------------------------------------------ */
/* Motor de Notas Transparentes (0 a 10) estilo TudoCelular           */
/* ------------------------------------------------------------------ */

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function round1(v) {
  return Math.round(v * 10) / 10;
}

function computePhoneScores(phone, priceOverride) {
  if (!phone || !phone.scoreInputs) return null;
  var s = phone.scoreInputs;
  var flags = phone.flags || {};

  // 1. Tela (0–10)
  var panelBase = s.panelType === 'oled' ? 6.2 : 4.5;
  var resBonus = s.resTier === 'qhd' ? 2.2 : s.resTier === '1.5k' ? 1.7 : s.resTier === 'fhd' ? 1.2 : 0.2;
  var hzBonus = s.hz >= 120 ? 1.6 : s.hz >= 90 ? 0.8 : 0.2;
  var tela = round1(clamp(panelBase + resBonus + hzBonus, 1.0, 10.0));

  // 2. Desempenho (0–10)
  var ramScore = s.ramGb >= 12 ? 10.0 : s.ramGb >= 8 ? 8.5 : s.ramGb >= 6 ? 7.0 : 5.2;
  var desempenho = round1(clamp((s.socTier || 5) * 0.82 + ramScore * 0.18, 1.0, 10.0));

  // 3. Câmera (0–10)
  var camera = round1(clamp(s.cameraTier || 5.0, 1.0, 10.0));

  // 4. Bateria & Recarga (0–10)
  var capScore = clamp(4.0 + ((s.batteryMah || 4500) - 3000) / 550 + (s.batteryBonus || 0), 3.5, 10.0);
  var chgBase = s.chargeW >= 90 ? 9.8 : s.chargeW >= 60 ? 9.0 : s.chargeW >= 45 ? 8.2 : s.chargeW >= 30 ? 7.2 : s.chargeW >= 25 ? 6.5 : 5.5;
  var chgScore = clamp(chgBase + (flags.hasWireless ? 0.5 : 0), 4.0, 10.0);
  var bateria = round1(clamp(capScore * 0.72 + chgScore * 0.28, 1.0, 10.0));

  // 5. Proteção, Conectividade & Suporte (0–10)
  var ipMap = { ip69: 8.6, ip68: 8.2, ip67: 7.4, ip64: 6.2, ip54: 5.5, basic: 5.0, none: 4.0 };
  var extraBase = ipMap[s.ipLevel] || 4.5;
  var updBonus = s.updateYears >= 7 ? 1.1 : s.updateYears >= 6 ? 0.9 : s.updateYears >= 4 ? 0.5 : 0.1;
  var connBonus = (flags.has5g ? 0.3 : 0) + (flags.hasNfc ? 0.3 : 0) + (flags.hasEsim ? 0.2 : 0);
  var extras = round1(clamp(extraBase + updBonus + connBonus, 1.0, 10.0));

  // 6. Nota Geral MDC (ponderada)
  var geral = round1(clamp(
    tela * 0.22 + desempenho * 0.24 + camera * 0.24 + bateria * 0.20 + extras * 0.10,
    1.0, 10.0
  ));

  // 7. Custo-Benefício (0–10): nota técnica vs. curva esperada do preço no Brasil
  var pVal = (priceOverride && priceOverride > 0) ? priceOverride : (phone.price || 1500);
  var expected = 5.4 + 4.2 * (Math.log(Math.max(pVal, 650) / 650) / Math.LN10);
  var custoBeneficio = round1(clamp(7.8 + (geral - expected) * 1.15, 4.0, 9.8));

  return {
    geral: geral,
    custoBeneficio: custoBeneficio,
    tela: tela,
    desempenho: desempenho,
    camera: camera,
    bateria: bateria,
    extras: extras
  };
}

function computeTvScores(tv, priceOverride) {
  if (!tv || !tv.specs) return null;
  var sp = tv.specs;
  var num = function (k, fb) { return (sp[k] && typeof sp[k].score === 'number') ? sp[k].score : fb; };

  var imagem = round1(clamp((num('resolucao', 75) * 0.25 + num('painel', 75) * 0.50 + num('hdr', 72) * 0.25) / 10, 4.0, 9.9));
  var games  = round1(clamp((num('taxaHz', 60) * 0.50 + num('gamer', 62) * 0.35 + num('hdmi', 75) * 0.15) / 10, 4.0, 9.9));
  var som    = round1(clamp(num('som', 72) / 10, 4.0, 9.8));
  var sistema = round1(clamp((num('sistema', 80) * 0.65 + num('recursos', 78) * 0.35) / 10, 4.0, 9.8));

  var geral = round1(clamp(
    imagem * 0.42 + games * 0.22 + sistema * 0.20 + som * 0.16,
    4.5, 9.8
  ));

  var price = Number(priceOverride || tv.price || 2200);
  var expected = 5.6 + 3.5 * Math.log10(Math.max(price, 900) / 1050);
  var custoBeneficio = round1(clamp(7.8 + (geral - expected) * 1.15, 5.5, 9.6));

  return {
    geral: geral,
    custoBeneficio: custoBeneficio,
    imagem: imagem,
    games: games,
    som: som,
    sistema: sistema
  };
}

function computeAirFryerScores(af, priceOverride) {
  if (!af || !af.specs) return null;
  var sp = af.specs;
  var num = function (k, fb) { return (sp[k] && typeof sp[k].score === 'number') ? sp[k].score : fb; };

  var capacidade  = round1(clamp(num('capacidade', 78) / 10, 4.5, 9.8));
  var potencia    = round1(clamp(num('potencia', 80) / 10, 5.0, 9.9));
  var recursos    = round1(clamp((num('tipo', 84) * 0.40 + num('painel', 84) * 0.30 + num('recursos', 84) * 0.30) / 10, 5.0, 9.8));
  var praticidade = round1(clamp((num('revestimento', 86) * 0.65 + num('tomada', 82) * 0.35) / 10, 5.5, 9.8));

  var geral = round1(clamp(
    capacidade * 0.32 + potencia * 0.26 + recursos * 0.24 + praticidade * 0.18,
    5.5, 9.7
  ));

  var price = Number(priceOverride || af.price || 320);
  var expected = 7.3 + 2.8 * Math.log10(Math.max(price, 170) / 220);
  var custoBeneficio = round1(clamp(8.1 + (geral - expected) * 1.15, 6.0, 9.7));

  return {
    geral: geral,
    custoBeneficio: custoBeneficio,
    capacidade: capacidade,
    potencia: potencia,
    recursos: recursos,
    praticidade: praticidade
  };
}

function computeNotebookScores(nb, priceOverride) {
  if (!nb || !nb.specs) return null;
  var sp = nb.specs;
  var num = function (k, fb) { return (sp[k] && typeof sp[k].score === 'number') ? sp[k].score : fb; };

  var desempenho    = round1(clamp((num('processador', 82) * 0.55 + num('ram', 80) * 0.25 + num('gpu', 72) * 0.20) / 10, 5.0, 9.9));
  var tela          = round1(clamp(num('tela', 82) / 10, 5.0, 9.9));
  var bateria       = round1(clamp((num('bateria', 80) * 0.65 + num('portabilidade', 82) * 0.35) / 10, 4.5, 9.9));
  var armazenamento = round1(clamp((num('armazenamento', 82) * 0.65 + num('sistema', 84) * 0.35) / 10, 5.5, 9.8));

  var geral = round1(clamp(
    desempenho * 0.36 + tela * 0.24 + bateria * 0.22 + armazenamento * 0.18,
    5.5, 9.8
  ));

  var price = Number(priceOverride || nb.price || 3600);
  var expected = 6.9 + 3.4 * Math.log10(Math.max(price, 2000) / 2300);
  var custoBeneficio = round1(clamp(8.0 + (geral - expected) * 1.15, 5.8, 9.7));

  return {
    geral: geral,
    custoBeneficio: custoBeneficio,
    desempenho: desempenho,
    tela: tela,
    bateria: bateria,
    armazenamento: armazenamento
  };
}

/* Inicializa lista unificada PRODUCTS com notas calculadas nas 4 categorias */
var PHONE_PRODUCTS = (CELULARES_CATALOG.phones || []).map(function (p) {
  var copy = JSON.parse(JSON.stringify(p));
  copy.scores = computePhoneScores(copy);
  copy.rating = copy.scores ? copy.scores.geral : (copy.rating || null);
  return copy;
});

var TV_PRODUCTS = (TVS_CATALOG.tvs || []).map(function (t) {
  var copy = JSON.parse(JSON.stringify(t));
  copy.scores = computeTvScores(copy);
  copy.rating = copy.scores ? copy.scores.geral : (copy.rating || null);
  return copy;
});

var AIRFRYER_PRODUCTS = (AIRFRYERS_CATALOG.airfryers || []).map(function (af) {
  var copy = JSON.parse(JSON.stringify(af));
  copy.scores = computeAirFryerScores(copy);
  copy.rating = copy.scores ? copy.scores.geral : (copy.rating || null);
  return copy;
});

var NOTEBOOK_PRODUCTS = (NOTEBOOKS_CATALOG.notebooks || []).map(function (nb) {
  var copy = JSON.parse(JSON.stringify(nb));
  copy.scores = computeNotebookScores(copy);
  copy.rating = copy.scores ? copy.scores.geral : (copy.rating || null);
  return copy;
});

var PRODUCTS = PHONE_PRODUCTS.concat(NOTEBOOK_PRODUCTS).concat(TV_PRODUCTS).concat(AIRFRYER_PRODUCTS).concat(OTHER_PRODUCTS);

/* Linhas da tabela por categoria (todas as 4 categorias agrupadas com placar MDC). */
var SPEC_ROWS = {
  celulares: [
    { key: 'price', label: 'Preço', better: 'low', group: 'Resumo & Preço' },
    { key: 'scoreGeral', label: 'Nota Geral MDC', better: 'high', group: 'Resumo & Preço' },
    { key: 'scoreCB', label: 'Custo-Benefício', better: 'high', group: 'Resumo & Preço' },
    { key: 'tela', label: 'Tela', better: 'high', group: 'Tela' },
    { key: 'processador', label: 'Processador', better: 'high', group: 'Hardware & Memória' },
    { key: 'ram', label: 'Memória RAM', better: 'high', group: 'Hardware & Memória' },
    { key: 'armazenamento', label: 'Armazenamento', better: 'high', group: 'Hardware & Memória' },
    { key: 'camera', label: 'Câmera traseira', better: 'high', group: 'Câmeras' },
    { key: 'frontal', label: 'Câmera frontal', better: 'high', group: 'Câmeras' },
    { key: 'bateria', label: 'Bateria', better: 'high', group: 'Bateria & Recarga' },
    { key: 'carregamento', label: 'Carregamento', better: 'high', group: 'Bateria & Recarga' },
    { key: 'protecao', label: 'Proteção (IP / Vidro)', better: 'high', group: 'Proteção & Conectividade' },
    { key: 'conectividade', label: 'Conectividade', better: null, group: 'Proteção & Conectividade' },
    { key: 'sistema', label: 'Sistema e atualizações', better: 'high', group: 'Sistema & Dimensões' },
    { key: 'peso', label: 'Peso', better: 'low', group: 'Sistema & Dimensões' }
  ],
  notebooks: [
    { key: 'price', label: 'Preço', better: 'low', group: 'Resumo & Preço' },
    { key: 'scoreGeral', label: 'Nota Geral MDC', better: 'high', group: 'Resumo & Preço' },
    { key: 'scoreCB', label: 'Custo-Benefício', better: 'high', group: 'Resumo & Preço' },
    { key: 'processador', label: 'Processador (CPU)', better: 'high', group: 'Desempenho & Gráficos' },
    { key: 'gpu', label: 'Placa de Vídeo (GPU)', better: 'high', group: 'Desempenho & Gráficos' },
    { key: 'ram', label: 'Memória RAM', better: 'high', group: 'Memória & Armazenamento' },
    { key: 'armazenamento', label: 'Armazenamento (SSD)', better: 'high', group: 'Memória & Armazenamento' },
    { key: 'tela', label: 'Tela & Hz', better: 'high', group: 'Tela & Mobilidade' },
    { key: 'bateria', label: 'Bateria', better: 'high', group: 'Tela & Mobilidade' },
    { key: 'portabilidade', label: 'Peso & Construção', better: 'high', group: 'Tela & Mobilidade' },
    { key: 'sistema', label: 'Sistema Operacional', better: 'high', group: 'Sistema' }
  ],
  tvs: [
    { key: 'price', label: 'Preço', better: 'low', group: 'Resumo & Preço' },
    { key: 'scoreGeral', label: 'Nota Geral MDC', better: 'high', group: 'Resumo & Preço' },
    { key: 'scoreCB', label: 'Custo-Benefício', better: 'high', group: 'Resumo & Preço' },
    { key: 'tamanho', label: 'Tamanho & Distância', better: null, group: 'Tela & Imagem' },
    { key: 'resolucao', label: 'Resolução', better: 'high', group: 'Tela & Imagem' },
    { key: 'painel', label: 'Tecnologia de Painel', better: 'high', group: 'Tela & Imagem' },
    { key: 'hdr', label: 'HDR & Contraste', better: 'high', group: 'Tela & Imagem' },
    { key: 'taxaHz', label: 'Taxa de Atualização', better: 'high', group: 'Games & Fluidez' },
    { key: 'gamer', label: 'Recursos Gamer', better: 'high', group: 'Games & Fluidez' },
    { key: 'som', label: 'Áudio & Potência', better: 'high', group: 'Som & Conexões' },
    { key: 'hdmi', label: 'Entradas HDMI / USB', better: 'high', group: 'Som & Conexões' },
    { key: 'sistema', label: 'Sistema Smart', better: 'high', group: 'Sistema & Recursos' },
    { key: 'recursos', label: 'Destaques', better: null, group: 'Sistema & Recursos' }
  ],
  airfryers: [
    { key: 'price', label: 'Preço', better: 'low', group: 'Resumo & Preço' },
    { key: 'scoreGeral', label: 'Nota Geral MDC', better: 'high', group: 'Resumo & Preço' },
    { key: 'scoreCB', label: 'Custo-Benefício', better: 'high', group: 'Resumo & Preço' },
    { key: 'capacidade', label: 'Capacidade (Litros)', better: 'high', group: 'Tamanho & Potência' },
    { key: 'potencia', label: 'Potência (Watts)', better: 'high', group: 'Tamanho & Potência' },
    { key: 'tipo', label: 'Formato & Circulação', better: 'high', group: 'Formato & Recursos' },
    { key: 'painel', label: 'Painel & Controles', better: 'high', group: 'Formato & Recursos' },
    { key: 'recursos', label: 'Destaques & Acessórios', better: 'high', group: 'Formato & Recursos' },
    { key: 'revestimento', label: 'Antiaderente & Limpeza', better: 'high', group: 'Limpeza & Energia' },
    { key: 'tomada', label: 'Voltagem & Tomada', better: 'high', group: 'Limpeza & Energia' }
  ]
};

/* Perfis guiados por categoria. */
var PROFILES = {
  celulares: [
    { label: '🏆 Melhor intermediário', product: 'galaxy-a57-5g', reason: 'O Galaxy A57 5G entrega o conjunto mais equilibrado de 2026: IP68, corpo fino de 179 g, Exynos 1680 e 6 anos de atualizações.' },
    { label: '🎮 Máxima potência e bateria', product: 'poco-x8-pro', reason: 'O POCO X8 Pro combina Dimensity 8500-Ultra, bateria de 6.500 mAh, recarga de 100 W e IP68/IP69 por volta de R$ 2.499.' },
    { label: '💰 Bom e barato com IP68', product: 'galaxy-a37-5g', reason: 'O Galaxy A37 5G traz proteção IP68, tela AMOLED 120 Hz e 6 anos de Android na faixa de R$ 1.749.' },
    { label: '🍎 iPhone mais racional', product: 'iphone-16e', reason: 'O iPhone 16e (128 GB) tem chip A18, Apple Intelligence e até 26h de vídeo sendo o iPhone novo mais acessível.' },
    { label: '🔋 Bateria gigante barata', product: 'galaxy-m35-5g', reason: 'O Galaxy M35 5G entrega 6.000 mAh, tela Super AMOLED 120 Hz e 256 GB na faixa de R$ 1.349.' },
    { label: '📸 Zoom 3x + 6.000 mAh', product: 'edge-60-pro', reason: 'O Motorola Edge 60 Pro une lente teleobjetiva 3x, 6.000 mAh com 90 W, 12 GB de RAM e proteção IP69.' }
  ],
  notebooks: [
    { label: '🎮 Melhor Gamer RTX', product: 'lenovo-loq-irx9-rtx3050', reason: 'O Lenovo LOQ IRX9 traz RTX 3050 6GB, i5 série HX e tela IPS 144Hz para jogos, vídeo e 3D.' },
    { label: '💼 Trabalho pesado (16GB + 1TB)', product: 'dell-inspiron-15-i5-16gb-1tb', reason: 'O Dell Inspiron 15 entrega Core i5 13ª Gen, 16GB RAM, 1TB SSD, tela 120Hz e Windows 11.' },
    { label: '💰 Custo-benefício estudos', product: 'acer-aspire-5', reason: 'O Acer Aspire 5 une tela Full HD IPS e Ryzen 5 5500U abaixo de R$ 2.900.' },
    { label: '🔋 Bateria o dia todo', product: 'macbook-air-m1', reason: 'O MacBook Air M1 entrega 14h+ longe da tomada, tela Retina e silêncio absoluto.' },
    { label: '🖥️ Melhor tela OLED', product: 'asus-vivobook', reason: 'O ASUS Vivobook (Ryzen 7, 16GB) tem tela OLED 100% DCI-P3 espetacular para design e filmes.' }
  ],
  tvs: [
    { label: '🏆 Melhor Mini LED 144Hz', product: 'tcl-55c6k', reason: 'A TCL 55" C6K QD-Mini LED combina brilho alto, local dimming, 144Hz, HDMI 2.1 e som Onkyo 2.1 com subwoofer.' },
    { label: '💰 50" 4K mais barata', product: 'philips-50pug7300', reason: 'A Philips 50PUG7300 entrega 4K UHD, Dolby Vision, Dolby Atmos e Google TV abaixo de R$ 1.900.' },
    { label: '📺 Melhor 50" QLED', product: 'tcl-50p7l', reason: 'A TCL 50P7L QLED entrega painel HVA de ótimo contraste, Dolby Vision/Atmos e Google TV completo.' },
    { label: '👵 Mais fácil para idosos', product: 'aoc-43s5155', reason: 'A AOC 43" Roku TV tem menu gigante, direto e super simples — ideal para idosos e quem quer praticidade.' },
    { label: '🎬 Cinema OLED definitivo', product: 'lg-48-oled-c5', reason: 'A LG OLED evo C5 entrega preto absoluto, Dolby Vision, 144Hz e 4× HDMI 2.1 para filmes e games.' }
  ],
  airfryers: [
    { label: '🏆 Melhor 5L custo-benefício', product: 'mondial-afn-50-bi-5l', reason: 'A Mondial Grand Family 5L une cesto quadrado espaçoso e 1.900 W de potência na faixa de R$ 261.' },
    { label: '🍗 Melhor Oven 12L', product: 'mondial-afon-12l', reason: 'A Mondial AFON-12L-BI entrega 12 L, 2.000 W (127V) / 2.200 W (220V) e cesto de 5L + assadeiras abaixo de R$ 480.' },
    { label: '👨‍👩‍👧‍👦 Cesto gigante barato (8,5L)', product: 'midea-fwm85p1-8-5l', reason: 'A Midea 8,5L entrega 1.900 W e o maior cesto único da lista abaixo de R$ 380 — fácil de sacudir e lavar.' },
    { label: '🍱 2 receitas ao mesmo tempo', product: 'arno-afd2-dual-8-3l', reason: 'A Arno Dual 8,3L tem 2 cestos independentes com função Sync para finalizar carne e acompanhamento juntos.' },
    { label: '💰 Digital baratinha c/ visor', product: 'gaabor-duo', reason: 'A Gaabor Duo Touchscreen (4,2 L) custa cerca de R$ 209 e já traz painel digital e visor transparente.' }
  ]
};

var CATEGORY_NOTES = {
  notebooks: '💻 18 Notebooks reais no Brasil (Gamer RTX 3050, Trabalho 16GB, MacBooks M1/M4 e Estudos) com notas MDC por Desempenho, Tela, Bateria e SSD. Veja a central completa em /fichas-notebooks!',
  tvs: '📺 25 Smart TVs reais no Brasil (32" a 75": LED, QLED, QNED, QD-Mini LED e OLED) com notas MDC por Imagem, Games, Som e Sistema. Veja também nossa central completa em /fichas-tvs!',
  airfryers: '🍟 19 Air Fryers reais no Brasil (1,4L a 12L: Cesto Único, Cesto Duplo e Forno Oven) com notas MDC, alerta de tomada 20A e central completa em /fichas-airfryers!'
};

/* ------------------------------------------------------------------ */
/* Quiz "Qual é o ideal para você?"                                   */
/* Em Celulares, pontua dinamicamente TODOS os 40 modelos usando      */
/* ficha oficial, flags, preço e notas calculadas.                    */
/* ------------------------------------------------------------------ */

var QUIZ = {
  celulares: [
    { id: 'orcamento', text: 'Qual é o seu orçamento máximo?',
      options: [
        { label: 'Até R$ 1.200', max: 1200 },
        { label: 'Até R$ 1.800', max: 1800 },
        { label: 'Até R$ 2.600', max: 2600 },
        { label: 'Até R$ 4.000', max: 4000 },
        { label: 'Sem limite definido', max: null }
      ] },
    { id: 'prioridade', text: 'O que pesa mais na sua escolha?',
      options: [
        { label: '📸 Câmera forte (fotos e vídeos)', trait: 'camera' },
        { label: '🔋 Bateria que dura muito', trait: 'bateria' },
        { label: '⚡ Jogos e desempenho rápido', trait: 'desempenho' },
        { label: '🏆 Melhor custo-benefício geral', trait: 'custoBeneficio' }
      ] },
    { id: 'protecao', text: 'Resistência à água (IP67/IP68) e durabilidade importam?',
      options: [
        { label: 'Sim, quero proteção real contra água', requireIp68: true },
        { label: 'Seria ótimo, mas não é obrigatório', preferIp68: true },
        { label: 'Tanto faz', neutral: true }
      ] },
    { id: 'tamanho', text: 'Qual tamanho e estilo de tela você prefere?',
      options: [
        { label: 'Compacto (até 6,4")', preferCompact: true },
        { label: 'Tela grande e fluida (AMOLED 120 Hz)', preferOled120: true },
        { label: 'Tanto faz', neutral: true }
      ] },
    { id: 'marca', text: 'Tem preferência de marca?',
      options: [
        { label: 'Tanto faz — quero o melhor do orçamento', brand: null },
        { label: 'Samsung', brand: 'Samsung' },
        { label: 'Xiaomi / Redmi / POCO', brand: 'Xiaomi' },
        { label: 'Motorola', brand: 'Motorola' },
        { label: 'Apple (iPhone)', brand: 'Apple' }
      ] }
  ],
  notebooks: [
    { id: 'orcamento', text: 'Qual é o seu orçamento?',
      options: [
        { label: 'Até R$ 2.000', max: 2000 },
        { label: 'Até R$ 3.000', max: 3000 },
        { label: 'De R$ 3.000 a R$ 5.500', max: 5500 },
        { label: 'Sem limite definido', max: null }
      ] },
    { id: 'uso', text: 'Para que você vai usar mais?',
      options: [
        { label: '📚 Estudos', scores: { 'acer-aspire-5': 2, 'macbook-air-m1': 1 }, why: { 'acer-aspire-5': 'melhor custo-benefício do ano no guia (nota 9,5)', 'macbook-air-m1': 'bateria de 14h+ para o dia inteiro de aula' } },
        { label: '💼 Trabalho', scores: { 'macbook-air-m1': 2, 'asus-vivobook': 1 }, why: { 'macbook-air-m1': 'bateria de 14h+ e tela Retina', 'asus-vivobook': '16 GB de RAM e processador Ryzen 7' } },
        { label: '🎮 Jogos leves', scores: { 'asus-vivobook': 2, 'acer-aspire-5': 1 }, why: { 'asus-vivobook': 'Ryzen 7 com 16 GB de RAM, o mais potente com Windows do grupo', 'acer-aspire-5': 'Ryzen 5 com bom custo-benefício' } },
        { label: '🌐 Só o básico (navegar e vídeos)', scores: { 'acer-aspire-5': 2 }, why: { 'acer-aspire-5': 'o mais barato do grupo, com nota 9,5 no guia' } }
      ] },
    { id: 'portabilidade', text: 'O que pesa mais para você?',
      options: [
        { label: '🪶 Leve e com bateria longa', scores: { 'macbook-air-m1': 3 }, why: { 'macbook-air-m1': 'bateria de 14h+ e não esquenta' } },
        { label: '💪 Potência máxima', scores: { 'asus-vivobook': 3 }, why: { 'asus-vivobook': 'Ryzen 7, 16 GB de RAM e tela OLED' } },
        { label: '⚖️ Equilíbrio entre os dois', scores: { 'acer-aspire-5': 2, 'macbook-air-m1': 1 }, why: { 'acer-aspire-5': 'equilíbrio entre preço e desempenho' } }
      ] },
    { id: 'tela', text: 'Prefere que tipo de tela?',
      options: [
        { label: 'OLED, cores vibrantes', scores: { 'asus-vivobook': 2 }, why: { 'asus-vivobook': 'tela OLED espetacular' } },
        { label: 'Retina, nitidez', scores: { 'macbook-air-m1': 2 }, why: { 'macbook-air-m1': 'tela Retina' } },
        { label: 'Tanto faz', scores: { 'acer-aspire-5': 1, 'macbook-air-m1': 1, 'asus-vivobook': 1 } }
      ] },
    { id: 'bateria', text: 'A bateria é importante para você?',
      options: [
        { label: 'Muito — uso longe da tomada', scores: { 'macbook-air-m1': 3, 'acer-aspire-5': 1 }, why: { 'macbook-air-m1': 'bateria de 14h+' } },
        { label: 'Mais ou menos', scores: { 'acer-aspire-5': 1, 'macbook-air-m1': 1 } },
        { label: 'Pouco — uso sempre na tomada', scores: { 'asus-vivobook': 1, 'acer-aspire-5': 1 } }
      ] }
  ],
  tvs: [
    { id: 'orcamento', text: 'Qual é o seu orçamento?',
      options: [
        { label: 'Até R$ 1.500', max: 1500 },
        { label: 'Até R$ 1.850', max: 1850 },
        { label: 'Até R$ 2.000', max: 2000 },
        { label: 'Sem limite definido', max: null }
      ] },
    { id: 'sala', text: 'Qual o tamanho da sala / distância do sofá?',
      options: [
        { label: 'Sala pequena (até 2 m)', scores: { 'semp-s42': 1, 'philips-50pug7300': 1 } },
        { label: 'Sala média (2 a 3 m)', scores: { 'semp-s42': 1, 'philips-50pug7300': 1 } },
        { label: 'Sala grande (mais de 3 m)', scores: { 'semp-s42': 1, 'philips-50pug7300': 1 } }
      ] },
    { id: 'prioridade', text: 'O que é mais importante para você?',
      options: [
        { label: '✨ Qualidade de imagem', scores: { 'philips-50pug7300': 3 }, why: { 'philips-50pug7300': 'resolução 4K UHD' } },
        { label: '📺 Recursos smart', scores: { 'philips-50pug7300': 2, 'semp-s42': 1 }, why: { 'philips-50pug7300': 'comando de voz e Bluetooth', 'semp-s42': 'Smart TV' } },
        { label: '💰 Menor preço', scores: { 'semp-s42': 3 }, why: { 'semp-s42': 'a TV 50" mais barata que encontramos: R$ 1.793,97' } }
      ] },
    { id: 'som', text: 'O som é importante para você?',
      options: [
        { label: 'Muito importante', scores: { 'semp-s42': 1, 'philips-50pug7300': 1 } },
        { label: 'Tanto faz — uso soundbar ou fone', scores: { 'semp-s42': 1, 'philips-50pug7300': 1 } },
        { label: 'Pouco importante', scores: { 'semp-s42': 1, 'philips-50pug7300': 1 } }
      ] },
    { id: 'jogos', text: 'Vai jogar videogame na TV?',
      options: [
        { label: 'Sim, bastante', scores: { 'semp-s42': 1, 'philips-50pug7300': 1 } },
        { label: 'Às vezes', scores: { 'semp-s42': 1, 'philips-50pug7300': 1 } },
        { label: 'Não', scores: { 'semp-s42': 1, 'philips-50pug7300': 1 } }
      ] }
  ],
  airfryers: [
    { id: 'orcamento', text: 'Qual é o seu orçamento?',
      options: [
        { label: 'Até R$ 150', max: 150 },
        { label: 'Até R$ 250', max: 250 },
        { label: 'Até R$ 450', max: 450 },
        { label: 'Até R$ 600', max: 600 },
        { label: 'Sem limite definido', max: null }
      ] },
    { id: 'pessoas', text: 'Para quantas pessoas você cozinha?',
      options: [
        { label: '1 a 2 pessoas', scores: { 'gaabor-duo': 2, 'britania-bfr21p': 1 }, why: { 'gaabor-duo': '4,2 L na medida para 1 ou 2 pessoas', 'britania-bfr21p': '4 L, tamanho ideal para pouca gente' } },
        { label: '3 a 4 pessoas', scores: { 'britania-bfr21p': 2, 'gaabor-duo': 1 }, why: { 'britania-bfr21p': '4 L com 1.500 W', 'gaabor-duo': '4,2 L com visor transparente' } },
        { label: '5 ou mais', scores: { 'mondial-afon-12l': 3 }, why: { 'mondial-afon-12l': 'oven de 12 litros — cabe a refeição da família inteira' } }
      ] },
    { id: 'prioridade', text: 'O que é mais importante para você?',
      options: [
        { label: '⚡ Potência', scores: { 'britania-bfr21p': 3 }, why: { 'britania-bfr21p': '1.500 W, a maior potência informada do grupo' } },
        { label: '📟 Painel digital', scores: { 'mondial-afon-12l': 2, 'gaabor-duo': 2 }, why: { 'mondial-afon-12l': 'painel digital', 'gaabor-duo': 'touchscreen com visor transparente' } },
        { label: '🍕 Função forno (oven)', scores: { 'mondial-afon-12l': 3 }, why: { 'mondial-afon-12l': 'oven 2 em 1 — funciona como forno' } }
      ] },
    { id: 'frequencia', text: 'Com que frequência vai usar?',
      options: [
        { label: 'Todo dia', scores: { 'britania-bfr21p': 1, 'mondial-afon-12l': 1, 'gaabor-duo': 1 } },
        { label: 'Algumas vezes por semana', scores: { 'britania-bfr21p': 1, 'mondial-afon-12l': 1, 'gaabor-duo': 1 } },
        { label: 'De vez em quando', scores: { 'gaabor-duo': 2 }, why: { 'gaabor-duo': 'a mais barata do grupo para uso eventual: R$ 209,00' } }
      ] },
    { id: 'limpeza', text: 'Facilidade de limpeza é importante?',
      options: [
        { label: 'Muito importante', scores: { 'britania-bfr21p': 1, 'mondial-afon-12l': 1, 'gaabor-duo': 1 } },
        { label: 'Tanto faz', scores: { 'britania-bfr21p': 1, 'mondial-afon-12l': 1, 'gaabor-duo': 1 } }
      ] }
  ]
};

/* ------------------------------------------------------------------ */
/* Funções puras (testáveis em Node)                                  */
/* ------------------------------------------------------------------ */

function escapeHtml(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function normalizeStr(str) {
  return String(str || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function formatBRL(value) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
}

function fmtScore(num) {
  if (num == null) return '—';
  return Number(num).toFixed(1).replace('.', ',');
}

function scoreColorClass(val) {
  if (val >= 8.5) return 'score-high';
  if (val >= 7.5) return 'score-good';
  if (val >= 6.5) return 'score-mid';
  return 'score-low';
}

function productById(id) {
  for (var i = 0; i < PRODUCTS.length; i++) {
    if (PRODUCTS[i].id === id) return PRODUCTS[i];
  }
  return null;
}

function productsOf(cat) {
  return PRODUCTS.filter(function (p) { return p.cat === cat; });
}

function getEffectiveScores(p) {
  if (!p) return null;
  var eff = effectivePrice(p);
  if (p.cat === 'celulares') return computePhoneScores(p, eff.price);
  if (p.cat === 'notebooks') return computeNotebookScores(p, eff.price);
  if (p.cat === 'tvs') return computeTvScores(p, eff.price);
  if (p.cat === 'airfryers') return computeAirFryerScores(p, eff.price);
  return null;
}

function filterPhones(phones, filters) {
  var f = filters || {};
  var q = normalizeStr(f.search || '').trim();
  var brand = f.brand || 'all';
  var priceBand = f.priceBand || 'all';
  var flags = f.flags || [];
  var sortBy = f.sortBy || 'custoBeneficio';

  var list = (phones || []).filter(function (p) {
    if (brand !== 'all' && p.brand !== brand) return false;

    var pPrice = (typeof state !== 'undefined' && state.live && state.live[p.id] && state.live[p.id].price) || p.price;
    if (priceBand === 'ate-1200' && pPrice > 1200) return false;
    if (priceBand === '1200-2000' && (pPrice < 1200 || pPrice > 2000)) return false;
    if (priceBand === '2000-3500' && (pPrice < 2000 || pPrice > 3500)) return false;
    if (priceBand === 'acima-3500' && pPrice <= 3500) return false;

    if (q) {
      var hay = normalizeStr([
        p.name, p.brand, p.tag,
        p.specs && p.specs.processador && p.specs.processador.text,
        p.specs && p.specs.camera && p.specs.camera.text,
        p.specs && p.specs.tela && p.specs.tela.text,
        p.specs && p.specs.conectividade && p.specs.conectividade.text
      ].join(' '));
      if (hay.indexOf(q) === -1) return false;
    }

    for (var i = 0; i < flags.length; i++) {
      var fl = flags[i];
      if (fl === 'bat5000') {
        if (!p.specs || !p.specs.bateria || (p.specs.bateria.num || 0) < 5000) return false;
      } else if (!p.flags || !p.flags[fl]) {
        return false;
      }
    }
    return true;
  });

  list.sort(function (a, b) {
    var sa = getEffectiveScores(a) || a.scores || {};
    var sb = getEffectiveScores(b) || b.scores || {};
    var pa = (typeof state !== 'undefined' && state.live && state.live[a.id] && state.live[a.id].price) || a.price;
    var pb = (typeof state !== 'undefined' && state.live && state.live[b.id] && state.live[b.id].price) || b.price;

    if (sortBy === 'geral') return (sb.geral || 0) - (sa.geral || 0) || pa - pb;
    if (sortBy === 'priceAsc') return pa - pb;
    if (sortBy === 'priceDesc') return pb - pa;
    if (sortBy === 'bateria') return ((b.specs.bateria && b.specs.bateria.num) || 0) - ((a.specs.bateria && a.specs.bateria.num) || 0) || (sb.bateria || 0) - (sa.bateria || 0);
    if (sortBy === 'camera') return (sb.camera || 0) - (sa.camera || 0) || pa - pb;
    if (sortBy === 'desempenho') return (sb.desempenho || 0) - (sa.desempenho || 0) || pa - pb;
    if (sortBy === 'yearDesc') return (b.year || 0) - (a.year || 0) || (sb.geral || 0) - (sa.geral || 0);
    return (sb.custoBeneficio || 0) - (sa.custoBeneficio || 0) || (sb.geral || 0) - (sa.geral || 0);
  });

  return list;
}

function rowValue(product, row) {
  if (row.key === 'price') {
    var eff = effectivePrice(product);
    return { text: formatBRL(eff.price), num: eff.price };
  }
  if (row.key === 'scoreGeral') {
    var sg = getEffectiveScores(product);
    if (!sg) return { text: '—' };
    return { text: fmtScore(sg.geral) + ' / 10', num: sg.geral };
  }
  if (row.key === 'scoreCB') {
    var sc = getEffectiveScores(product);
    if (!sc) return { text: '—' };
    return { text: fmtScore(sc.custoBeneficio) + ' / 10', num: sc.custoBeneficio };
  }
  if (row.key === 'rating') {
    if (product.rating == null) return { text: '—' };
    var scale = (product.cat === 'notebooks' || product.cat === 'celulares' || product.cat === 'tvs' || product.cat === 'airfryers') ? ' / 10' : ' / 5';
    return { text: String(product.rating).replace('.', ',') + scale, num: product.rating };
  }
  var spec = product.specs[row.key];
  if (!spec) return { text: '—' };
  if (spec.num == null && typeof spec.score === 'number') {
    return { text: spec.text, num: spec.score };
  }
  return spec;
}

function computeWinners(cat, selectedIds) {
  var winners = {};
  var selected = selectedIds.map(productById).filter(Boolean);
  if (selected.length < 2) return winners;
  SPEC_ROWS[cat].forEach(function (row) {
    if (!row.better) return;
    var best = null, bestNum = null, count = 0, tie = false;
    selected.forEach(function (p) {
      var v = rowValue(p, row);
      if (v.num == null) return;
      count++;
      if (bestNum == null ||
          (row.better === 'low' && v.num < bestNum) ||
          (row.better === 'high' && v.num > bestNum)) {
        best = p; bestNum = v.num; tie = false;
      } else if (v.num === bestNum) {
        tie = true;
      }
    });
    if (count >= 2 && best && !tie) winners[row.key] = best.id;
  });
  return winners;
}

function computeVerdict(cat, selectedIds) {
  var winners = computeWinners(cat, selectedIds);
  var counts = {};
  selectedIds.forEach(function (id) { counts[id] = 0; });
  Object.keys(winners).forEach(function (key) { counts[winners[key]]++; });
  var ranked = selectedIds.slice().sort(function (a, b) {
    if (counts[b] !== counts[a]) return counts[b] - counts[a];
    var pa = productById(a), pb = productById(b);
    var ra = pa.rating || 0, rb = pb.rating || 0;
    if (rb !== ra) return rb - ra;
    return effectivePrice(pa).price - effectivePrice(pb).price;
  });
  var winner = productById(ranked[0]);
  var tied = selectedIds.length > 1 && counts[ranked[1]] === counts[ranked[0]];
  var wonRows = Object.keys(winners).filter(function (k) { return winners[k] === winner.id; })
    .map(function (k) {
      var row = SPEC_ROWS[cat].filter(function (r) { return r.key === k; })[0];
      return row ? row.label : k;
    });
  return { winners: winners, counts: counts, winner: winner, wonRows: wonRows, tied: tied };
}

function buildSummary(cat, selectedIds) {
  var catLabel = CATEGORIES.filter(function (c) { return c.id === cat; })[0].label;
  var verdict = computeVerdict(cat, selectedIds);
  var lines = [];
  lines.push('DUELO — Minha Decisão Certa (' + catLabel + ')');
  lines.push(selectedIds.map(function (id) { return productById(id).name; }).join('  x  '));
  lines.push('');
  SPEC_ROWS[cat].forEach(function (row) {
    var cells = selectedIds.map(function (id) {
      var p = productById(id);
      var v = rowValue(p, row);
      var mark = verdict.winners[row.key] === id ? ' ★ melhor aqui' : '';
      return p.name + ': ' + v.text + mark;
    });
    var anyValue = selectedIds.some(function (id) {
      return rowValue(productById(id), row).text !== '—';
    });
    if (anyValue) lines.push('• ' + row.label + ' — ' + cells.join(' | '));
  });
  lines.push('');
  var w = verdict.winner;
  lines.push('VEREDITO: ' + w.name + ' vence o duelo' +
    (verdict.wonRows.length ? ' (melhor em: ' + verdict.wonRows.join(', ') + ')' : '') +
    (verdict.tied ? ' — empate em selos, desempate pela nota geral e menor preço.' : '.'));
  lines.push('');
  selectedIds.forEach(function (id) {
    var p = productById(id);
    var eff = effectivePrice(p);
    lines.push('• ' + p.name + ' — ' + formatBRL(eff.price) + ' (' + eff.source + ').');
  });
  lines.push('Link do duelo: https://www.minhadecisaocerta.com.br/comparador?cat=' + cat + '&ids=' + selectedIds.join(','));
  return lines.join('\n');
}

function scoreQuiz(cat, answers) {
  var questions = QUIZ[cat];
  if (!questions) return { ranked: [], top: [], overBudget: false, budgetMax: null };
  var products = productsOf(cat);
  var scores = {}, reasons = {}, budgetMax = null;
  products.forEach(function (p) { scores[p.id] = 0; reasons[p.id] = []; });

  if (cat === 'celulares') {
    var optBudget = questions[0].options[answers[0]];
    var optTrait  = questions[1].options[answers[1]];
    var optProt   = questions[2].options[answers[2]];
    var optSize   = questions[3].options[answers[3]];
    var optBrand  = questions[4].options[answers[4]];

    if (optBudget && optBudget.max != null) budgetMax = optBudget.max;

    products.forEach(function (p) {
      var sc = getEffectiveScores(p) || p.scores || {};
      var effP = effectivePrice(p).price;
      var total = (sc.geral || 6) * 0.8 + (sc.custoBeneficio || 6) * 0.6;

      if (optTrait && optTrait.trait) {
        var tv = sc[optTrait.trait] || 6;
        total += tv * 1.5;
        if (optTrait.trait === 'camera' && tv >= 7.8) reasons[p.id].push('Nota de câmera ' + fmtScore(tv) + '/10 (' + p.specs.camera.text + ')');
        if (optTrait.trait === 'bateria' && tv >= 7.8) reasons[p.id].push('Nota de bateria ' + fmtScore(tv) + '/10 (' + p.specs.bateria.text + ' • ' + p.specs.carregamento.text + ')');
        if (optTrait.trait === 'desempenho' && tv >= 8.0) reasons[p.id].push('Alto desempenho (' + p.specs.processador.text + ' • nota ' + fmtScore(tv) + ')');
        if (optTrait.trait === 'custoBeneficio' && tv >= 8.0) reasons[p.id].push('Excelente custo-benefício (nota ' + fmtScore(tv) + '/10)');
      }

      if (optProt && optProt.requireIp68) {
        if (p.flags && p.flags.hasIp68) {
          total += 5;
          reasons[p.id].push('Proteção real contra água (' + p.specs.protecao.text + ')');
        } else {
          total -= 6;
        }
      } else if (optProt && optProt.preferIp68 && p.flags && p.flags.hasIp68) {
        total += 2;
        reasons[p.id].push('Traz proteção ' + p.specs.protecao.text);
      }

      if (optSize && optSize.preferCompact) {
        var inchMatch = (p.specs.tela.text || '').match(/(\d+[,.]\d+)/);
        var inches = inchMatch ? parseFloat(inchMatch[1].replace(',', '.')) : 6.7;
        if (inches <= 6.45) {
          total += 4.5;
          reasons[p.id].push('Formato compacto (' + p.specs.tela.text + ' • ' + p.specs.peso.text + ')');
        }
      } else if (optSize && optSize.preferOled120 && p.flags && p.flags.hasOled && p.flags.has120hz) {
        total += 2.5;
        reasons[p.id].push('Tela fluida ' + p.specs.tela.text);
      }

      if (optBrand && optBrand.brand) {
        if (p.brand === optBrand.brand) {
          total += 6;
        } else {
          total -= 5;
        }
      }

      if (budgetMax != null && effP > budgetMax) {
        total -= 25;
      }

      scores[p.id] = total;
    });

    var overBudgetPhones = budgetMax != null && !products.some(function (p) {
      var brandOk = !(optBrand && optBrand.brand) || p.brand === optBrand.brand;
      return brandOk && effectivePrice(p).price <= budgetMax;
    });

    var rankedPhones = products.map(function (p) {
      return {
        id: p.id,
        score: scores[p.id],
        reasons: reasons[p.id].length ? reasons[p.id].slice(0, 3) : [p.tag]
      };
    }).sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return effectivePrice(productById(a.id)).price - effectivePrice(productById(b.id)).price;
    });

    return {
      ranked: rankedPhones,
      top: rankedPhones.slice(0, 2).map(function (r) { return r.id; }),
      overBudget: overBudgetPhones,
      budgetMax: budgetMax
    };
  }

  /* Categorias legadas (notebooks, tvs, airfryers) */
  (answers || []).forEach(function (optIdx, qi) {
    var q = questions[qi];
    if (!q || optIdx == null) return;
    var opt = q.options[optIdx];
    if (!opt) return;
    if (opt.max != null && budgetMax == null) budgetMax = opt.max;
    Object.keys(opt.scores || {}).forEach(function (pid) {
      if (scores[pid] == null) return;
      scores[pid] += opt.scores[pid];
      var why = (opt.why || {})[pid];
      if (why && reasons[pid].indexOf(why) === -1) reasons[pid].push(why);
    });
  });
  var overBudget = false;
  if (budgetMax != null) {
    var anyFits = products.some(function (p) { return p.price <= budgetMax; });
    overBudget = !anyFits;
    products.forEach(function (p) {
      if (p.price > budgetMax) scores[p.id] -= 10;
    });
  }
  var ranked = products.map(function (p) {
    return {
      id: p.id, score: scores[p.id],
      reasons: reasons[p.id].length ? reasons[p.id].slice(0, 2) : [p.tag]
    };
  }).sort(function (a, b) {
    if (b.score !== a.score) return b.score - a.score;
    var ra = productById(a.id).rating || 0, rb = productById(b.id).rating || 0;
    if (rb !== ra) return rb - ra;
    return productById(a.id).price - productById(b.id).price;
  });
  return {
    ranked: ranked,
    top: ranked.slice(0, 2).map(function (r) { return r.id; }),
    overBudget: overBudget,
    budgetMax: budgetMax
  };
}

function calcInstallment(price, n, ratePct) {
  var i = (ratePct || 0) / 100;
  var monthly = i === 0 ? price / n : price * (i / (1 - Math.pow(1 + i, -n)));
  return { monthly: monthly, total: monthly * n, extra: monthly * n - price };
}

/* ------------------------------------------------------------------ */
/* Lista de desejos (localStorage)                                    */
/* ------------------------------------------------------------------ */

var WISHLIST_KEY = 'mdc-wishlist-v1';

function wishlistFromJson(json) {
  var map = {};
  var data;
  try { data = JSON.parse(json); } catch (e) { return map; }
  if (!data || typeof data !== 'object') return map;
  Object.keys(data).forEach(function (id) {
    if (!productById(id)) return;
    var t = data[id];
    if (t == null) { map[id] = null; return; }
    var n = Number(t);
    map[id] = (isFinite(n) && n > 0) ? n : null;
  });
  return map;
}

function wishlistToJson(map) { return JSON.stringify(map || {}); }

function wishlistStatus(p, target, eff) {
  if (target == null || !(target > 0)) return { state: 'no-target', gap: null };
  if (eff.price <= target) return { state: 'hit', gap: 0 };
  return { state: 'gap', gap: eff.price - target };
}

function wishlistToggle(map, productId) {
  var next = {};
  Object.keys(map || {}).forEach(function (k) { next[k] = map[k]; });
  if (!productById(productId)) return next;
  if (next.hasOwnProperty(productId)) delete next[productId];
  else next[productId] = null;
  return next;
}

function wishlistSetTarget(map, productId, target) {
  var next = {};
  Object.keys(map || {}).forEach(function (k) { next[k] = map[k]; });
  if (!productById(productId)) return next;
  var n = Number(target);
  next[productId] = (isFinite(n) && n > 0) ? n : null;
  return next;
}

/* ------------------------------------------------------------------ */
/* Matching de oferta Shopee                                          */
/* ------------------------------------------------------------------ */

var STOPWORDS = ['de', 'do', 'da', 'com', 'para', 'em', 'e', '5g', 'l', '4l', '12l', '42l', 'wifi', 'nfc'];
function nameTokens(name) {
  return normalizeStr(name).replace(/[^a-z0-9 ]/g, ' ').split(' ')
    .filter(function (t) { return t.length > 1 && STOPWORDS.indexOf(t) === -1; });
}

var ACCESSORY_WORDS = [
  'teclado', 'teclados', 'capa', 'capas', 'capinha', 'capinhas', 'case', 'cases',
  'pasta', 'maleta', 'bolsa', 'bolsas', 'bagagem', 'bagagens', 'bag', 'luva', 'luvas',
  'saco', 'sacos', 'mochila', 'mochilas', 'sleeve', 'sleeves', 'pelicula', 'peliculas',
  'carregador', 'carregadores', 'cabo', 'cabos', 'flat', 'adaptador', 'adaptadores',
  'plug', 'hub', 'dock', 'suporte', 'suportes', 'fonte', 'fontes', 'mouse', 'mouses',
  'mousepad', 'fone', 'fones', 'headset', 'headphone', 'cooler', 'coolers',
  'cooler pad', 'base refrigerada', 'adesivo', 'adesivos', 'skin', 'skins',
  'display touch', 'tela display', 'touch screen', 'modulo display',
  'cesto', 'grelha', 'tapete', 'forma de silicone', 'papel descartavel', 'resistencia eletrica'
];

var USED_WORDS = [
  'usado', 'usada', 'usados', 'usadas', 'seminovo', 'semi-novo', 'semi novo',
  'seminovos', 'semi novos', 'segunda mao', 'recondicionado', 'recondicionada',
  'refurbished', 'open box', 'open-box', 'vitrine', 'mostruario', 'defeito', 'sucata', 'para pecas'
];

function matchOffer(product, offers) {
  var tokens = nameTokens(product.name);
  var minPrice = product.price ? product.price * 0.5 : 50;
  var maxPrice = product.price ? product.price * 2.8 : 50000;
  var validOffers = [];

  (offers || []).forEach(function (o) {
    var hay = normalizeStr(o.productName || '');
    if (ACCESSORY_WORDS.some(function (w) { return hay.indexOf(w) !== -1; })) return;
    if (USED_WORDS.some(function (w) { return new RegExp('\\b' + w + '\\b', 'i').test(hay); })) return;

    if (Array.isArray(product.exactModel) && product.exactModel.length > 0) {
      var matchesExact = product.exactModel.every(function (m) {
        return hay.indexOf(m.toLowerCase()) !== -1;
      });
      if (!matchesExact) return;
    }

    var price = Number(o.priceMin);
    if (price > 100000) price = price / 100;
    if (!price || price <= 0) return;
    if (price < minPrice || price > maxPrice) return;

    var score = 0;
    tokens.forEach(function (t) { if (hay.indexOf(t) !== -1) score++; });
    validOffers.push({ offer: o, price: price, score: score });
  });

  if (validOffers.length === 0) return null;
  validOffers.sort(function (a, b) { return a.price - b.price; });
  return validOffers[0].offer;
}

/* ------------------------------------------------------------------ */
/* Estado e Interface (navegador)                                     */
/* ------------------------------------------------------------------ */

var INITIAL_PHONE_LIMIT = 12;

var state = {
  cat: 'celulares',
  selected: [],
  live: {},
  liveFetched: {},
  liveConfigured: null,
  onlyDiff: false,
  showAllPhones: false,
  filters: {
    search: '',
    brand: 'all',
    priceBand: 'all',
    flags: [],
    sortBy: 'custoBeneficio'
  }
};

var quizState = { cat: null, step: 0, answers: [] };
var wishlist = {};

function el(id) { return document.getElementById(id); }

function getPriceHistoryRecord(productId) {
  if (typeof window !== 'undefined' && window.MDC_PRICE_HISTORY && window.MDC_PRICE_HISTORY.products) {
    return window.MDC_PRICE_HISTORY.products[productId] || null;
  }
  return null;
}

function fmtShortDateIso(isoDate) {
  if (!isoDate || isoDate.length < 10) return isoDate || '';
  return isoDate.slice(8, 10) + '/' + isoDate.slice(5, 7);
}

function effectivePrice(p) {
  var live = state.live[p.id];
  if (live && live.price && live.price > 0) {
    return { price: live.price, source: 'Preço ao vivo via Shopee' };
  }
  var hist = getPriceHistoryRecord(p.id);
  if (hist && hist.currentPrice && hist.currentPrice > 0) {
    var isRef = Boolean(hist.isReferenceOnly || Number(hist.comparableCount || 0) === 0);
    var prefix = isRef ? 'Referência de mercado' : (hist.currentStore || p.store || 'Guia');
    return { price: hist.currentPrice, source: prefix + ' • ' + (hist.lastChecked || p.priceDate || 'Dez/2026') };
  }
  return { price: (p && p.price && p.price > 0) ? p.price : 0, source: (p.store || 'Referência de mercado') + ' • ' + (p.priceDate || 'Dez/2026') };
}

function priceHtml(p) {
  var live = state.live[p.id];
  var hist = getPriceHistoryRecord(p.id);
  var histBadge = '';
  var compCount = hist ? Number(hist.comparableCount || 0) : 0;
  if (hist && !hist.isReferenceOnly && compCount >= 2 && hist.isLowestObserved) {
    histBadge = '<span class="live-badge">🔥 Menor desde ' + fmtShortDateIso(hist.monitoringStartDate) + '</span>';
  } else if (hist && !hist.isReferenceOnly && compCount >= 2 && hist.dropPctFromMax >= 5) {
    histBadge = '<span class="live-badge">📉 -' + hist.dropPctFromMax + '%</span>';
  }
  if (live && live.price && live.price > 0) {
    return '<p class="product-price">' + formatBRL(live.price) +
      '<span class="live-badge">AO VIVO</span>' + histBadge +
      '<small>Preço ao vivo via Shopee — confira na loja</small></p>';
  }
  var eff = effectivePrice(p);
  return '<p class="product-price">' + formatBRL(eff.price) + histBadge +
    '<small>' + escapeHtml(eff.source) + '</small></p>';
}

/* Preview SVG elegante para modelos sem foto individual em img/ */
function phoneVisualHtml(p) {
  var sc = getEffectiveScores(p) || p.scores;
  var badges = sc
    ? '<span class="cb-badge-float">CB ' + fmtScore(sc.custoBeneficio) + '</span>' +
      '<span class="score-badge-float ' + scoreColorClass(sc.geral) + '"><strong>' + fmtScore(sc.geral) + '</strong><small>MDC</small></span>'
    : '';

  if (p.img) {
    return '<div class="phone-card-media">' +
      '<img src="' + escapeHtml(p.img) + '" alt="' + escapeHtml(p.name) + '" loading="lazy">' +
      badges + '</div>';
  }

  var palette = {
    Samsung:  { bg: 'linear-gradient(135deg,#e0ecff 0%,#f1f5f9 100%)', frame: '#1e3a8a', accent: '#3b82f6', text: '#0f172a' },
    Apple:    { bg: 'linear-gradient(135deg,#f1f5f9 0%,#e2e8f0 100%)', frame: '#1e293b', accent: '#475569', text: '#0f172a' },
    Xiaomi:   { bg: 'linear-gradient(135deg,#fff1e6 0%,#fef3c7 100%)', frame: '#9a3412', accent: '#ea580c', text: '#1c1917' },
    Motorola: { bg: 'linear-gradient(135deg,#ecfeff 0%,#e0f2fe 100%)', frame: '#0f4c5c', accent: '#0284c7', text: '#0f172a' }
  }[p.brand] || { bg: 'linear-gradient(135deg,#f8fafc 0%,#e2e8f0 100%)', frame: '#16233d', accent: '#334155', text: '#0f172a' };

  var shortScreen = ((p.specs && p.specs.tela && p.specs.tela.text) || '').split('•')[0].trim();
  var shortChip = ((p.specs && p.specs.processador && p.specs.processador.text) || '').split('(')[0].trim();

  var svgPhone =
    '<svg width="62" height="112" viewBox="0 0 62 112" aria-hidden="true">' +
      '<rect x="3" y="3" width="56" height="106" rx="11" fill="' + palette.frame + '"/>' +
      '<rect x="7" y="9" width="48" height="94" rx="7" fill="#0f172a"/>' +
      '<rect x="9" y="11" width="44" height="90" rx="6" fill="' + palette.accent + '" opacity="0.24"/>' +
      '<circle cx="31" cy="16" r="2.2" fill="#94a3b8"/>' +
      '<rect x="15" y="34" width="32" height="5" rx="2.5" fill="#ffffff" opacity="0.85"/>' +
      '<rect x="19" y="44" width="24" height="4" rx="2" fill="#cbd5e1" opacity="0.65"/>' +
      '<rect x="22" y="94" width="18" height="2.5" rx="1.2" fill="#cbd5e1" opacity="0.6"/>' +
    '</svg>';

  return '<div class="phone-card-media" style="background:' + palette.bg + ';color:' + palette.text + ';">' +
    '<div class="phone-svg-preview">' + svgPhone +
    '<div class="phone-svg-info">' +
      '<span class="phone-svg-brand">' + escapeHtml(p.brand) + ' • ' + escapeHtml(p.year || '') + '</span>' +
      '<span class="phone-svg-chip">' + escapeHtml(shortChip) + '</span>' +
      '<span class="phone-svg-year">' + escapeHtml(shortScreen) + '</span>' +
    '</div></div>' + badges + '</div>';
}

function renderTabs() {
  var tabs = document.querySelectorAll('.tab');
  tabs.forEach(function (t) {
    var active = t.dataset.cat === state.cat;
    t.classList.toggle('active', active);
    t.setAttribute('aria-selected', active ? 'true' : 'false');
    if (t.dataset.cat === 'celulares') {
      t.textContent = '📱 Celulares (' + productsOf('celulares').length + ')';
    }
  });
  var tools = el('phone-tools');
  if (tools) tools.hidden = state.cat !== 'celulares';
}

function populateQuickDuelSelectors() {
  var phones = productsOf('celulares').slice().sort(function (a, b) {
    return a.name.localeCompare(b.name, 'pt-BR');
  });
  ['qd-slot-0', 'qd-slot-1', 'qd-slot-2'].forEach(function (sid, idx) {
    var sel = el(sid);
    if (!sel) return;
    var current = state.selected[idx] || '';
    var html = '<option value="">' + (idx === 2 ? '— Nenhum (comparar 2) —' : 'Escolha um celular…') + '</option>';
    phones.forEach(function (p) {
      var label = p.name + ' • ' + formatBRL(effectivePrice(p).price);
      html += '<option value="' + escapeHtml(p.id) + '"' + (current === p.id ? ' selected' : '') + '>' + escapeHtml(label) + '</option>';
    });
    sel.innerHTML = html;
  });

  var popBox = el('popular-duels');
  if (popBox && !popBox.__rendered) {
    popBox.__rendered = true;
    var duels = CELULARES_CATALOG.popularDuels || [];
    var html = '<span class="popular-duels-label">🔥 Duelos mais buscados:</span>';
    duels.forEach(function (d, idx) {
      html += '<button type="button" class="popular-duel-chip" data-pop-idx="' + idx + '">' + escapeHtml(d.label) + '</button>';
    });
    popBox.innerHTML = html;
    popBox.addEventListener('click', function (ev) {
      var btn = ev.target && ev.target.closest ? ev.target.closest('.popular-duel-chip') : null;
      if (!btn) return;
      var duel = duels[parseInt(btn.getAttribute('data-pop-idx'), 10)];
      if (!duel || !duel.ids) return;
      state.cat = 'celulares';
      state.selected = duel.ids.filter(function (id) { return !!productById(id); }).slice(0, 3);
      syncUrlWithState();
      renderAll();
      fetchLivePrices();
      scrollToDuel();
    });
  }
}

function syncQuickDuelFromState() {
  if (state.cat !== 'celulares') return;
  ['qd-slot-0', 'qd-slot-1', 'qd-slot-2'].forEach(function (sid, idx) {
    var sel = el(sid);
    if (sel) sel.value = state.selected[idx] || '';
  });
}

function scrollToDuel() {
  var target = el('duel');
  if (target && !target.hidden && target.scrollIntoView) {
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function syncUrlWithState() {
  if (typeof window === 'undefined' || !window.history || !window.history.replaceState) return;
  try {
    var params = new URLSearchParams(window.location.search);
    if (state.selected.length > 0) {
      params.set('cat', state.cat);
      params.set('ids', state.selected.join(','));
    } else {
      params.delete('ids');
      if (state.cat === 'celulares') params.delete('cat');
      else params.set('cat', state.cat);
    }
    var qs = params.toString();
    var newUrl = window.location.pathname + (qs ? '?' + qs : '') + window.location.hash;
    window.history.replaceState(null, '', newUrl);
  } catch (e) { /* ambiente restrito */ }
}

function hasActivePhoneFilters() {
  var f = state.filters;
  return !!(f.search || f.brand !== 'all' || f.priceBand !== 'all' || f.flags.length > 0);
}

function renderProducts() {
  var grid = el('product-grid');
  if (!grid) return;
  grid.innerHTML = '';

  var items = productsOf(state.cat);
  var totalCount = items.length;
  var visibleItems = items;

  if (state.cat === 'celulares') {
    items = filterPhones(items, state.filters);
    var countEl = el('filter-count');
    var resetEl = el('filter-reset');
    if (countEl) {
      countEl.textContent = 'Mostrando ' + items.length + ' de ' + totalCount + ' celulares';
    }
    if (resetEl) resetEl.hidden = !hasActivePhoneFilters();

    var limit = (state.showAllPhones || hasActivePhoneFilters()) ? items.length : INITIAL_PHONE_LIMIT;
    visibleItems = items.slice(0, limit);

    var moreWrap = el('grid-more-wrap');
    var moreBtn = el('grid-show-all');
    if (moreWrap && moreBtn) {
      if (items.length > limit) {
        moreWrap.hidden = false;
        moreBtn.textContent = 'Mostrar todos os ' + items.length + ' celulares (' + (items.length - limit) + ' restantes)';
      } else {
        moreWrap.hidden = true;
      }
    }
  } else {
    var mw = el('grid-more-wrap');
    if (mw) mw.hidden = true;
  }

  if (visibleItems.length === 0) {
    grid.innerHTML = '<div class="grid-empty"><p>Nenhum celular encontrado com essa combinação de filtros.</p>' +
      '<button type="button" class="btn btn-primary btn-sm" id="empty-reset-btn">Limpar filtros</button></div>';
    var erb = el('empty-reset-btn');
    if (erb) erb.addEventListener('click', resetPhoneFilters);
  } else {
    visibleItems.forEach(function (p) {
      var cell = document.createElement('div');
      cell.className = 'product-cell';

      var isSel = state.selected.indexOf(p.id) !== -1;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'product-card' + (isSel ? ' selected' : '');
      btn.setAttribute('aria-pressed', isSel ? 'true' : 'false');

      var selectedLabel = isSel ? '✓ Selecionado para o duelo' : '＋ Selecionar para comparar';

      if (p.cat === 'celulares') {
        var flagPills = [];
        if (p.flags && p.flags.has5g) flagPills.push('<span class="mini-pill">5G</span>');
        if (p.flags && p.flags.hasNfc) flagPills.push('<span class="mini-pill">NFC</span>');
        if (p.flags && p.flags.hasIp68) flagPills.push('<span class="mini-pill ip">IP67/68</span>');
        if (p.flags && p.flags.hasOled) flagPills.push('<span class="mini-pill">AMOLED</span>');
        if (p.flags && p.flags.has120hz) flagPills.push('<span class="mini-pill">120 Hz</span>');

        var shortTela = (p.specs.tela.text || '').split('•')[0].trim();
        var shortCam = (p.specs.camera.text || '').split('+')[0].trim();
        var shortBat = (p.specs.bateria.text || '').split('(')[0].trim();
        var shortRam = (p.specs.ram.text || '') + ' / ' + ((p.specs.armazenamento.text || '').split(' ')[0] || '') + ' GB';

        btn.innerHTML =
          phoneVisualHtml(p) +
          '<span class="product-body">' +
          '<span class="product-tag">' + escapeHtml(p.tag) + '</span>' +
          '<h3>' + escapeHtml(p.name) + '</h3>' +
          '<div class="phone-mini-specs">' +
            '<span>📱 ' + escapeHtml(shortTela) + '</span>' +
            '<span>📸 ' + escapeHtml(shortCam) + '</span>' +
            '<span>🔋 ' + escapeHtml(shortBat) + '</span>' +
            '<span>💾 ' + escapeHtml(shortRam) + '</span>' +
          '</div>' +
          '<div class="phone-card-flags">' + flagPills.join('') + '</div>' +
          priceHtml(p) +
          '<span class="select-state">' + selectedLabel + '</span>' +
          '</span>';
      } else {
        var rating = p.ratingText ? '<p class="product-rating">⭐ ' + escapeHtml(p.ratingText) + '</p>' : '';
        btn.innerHTML =
          '<img src="' + escapeHtml(p.img) + '" alt="' + escapeHtml(p.name) + '" loading="lazy">' +
          '<span class="product-body">' +
          '<span class="product-tag">' + escapeHtml(p.tag) + '</span>' +
          '<h3>' + escapeHtml(p.name) + '</h3>' + rating + priceHtml(p) +
          '<span class="select-state">' + selectedLabel + '</span>' +
          '</span>';
      }

      btn.addEventListener('click', function () { toggleSelect(p.id); });
      cell.appendChild(btn);

      var actionsRow = document.createElement('div');
      actionsRow.className = 'card-action-row';

      if (p.cat === 'celulares') {
        var specBtn = document.createElement('button');
        specBtn.type = 'button';
        specBtn.className = 'spec-open-btn';
        specBtn.textContent = '📋 Ver ficha';
        specBtn.addEventListener('click', function () { openSpecModal(p.id); });
        actionsRow.appendChild(specBtn);
      } else if (p.cat === 'tvs' || p.cat === 'airfryers' || p.cat === 'notebooks') {
        var catSpecLink = document.createElement('a');
        catSpecLink.className = 'spec-open-btn';
        catSpecLink.href = (p.cat === 'tvs' ? '/tv/' : (p.cat === 'airfryers' ? '/airfryer/' : '/notebook/')) + p.id;
        catSpecLink.textContent = '📋 Ver ficha';
        catSpecLink.style.textDecoration = 'none';
        catSpecLink.style.textAlign = 'center';
        actionsRow.appendChild(catSpecLink);
      }

      var saved = wishlist.hasOwnProperty(p.id);
      var save = document.createElement('button');
      save.type = 'button';
      save.className = 'wish-save' + (saved ? ' saved' : '');
      save.setAttribute('aria-pressed', saved ? 'true' : 'false');
      save.setAttribute('data-product', p.id);
      save.textContent = saved ? '✓ Na lista' : '♥ Salvar';
      actionsRow.appendChild(save);

      var pinLink = document.createElement('a');
      pinLink.className = 'card-pin-btn';
      pinLink.href = buildPinterestPinUrl(
        p.cat === 'celulares' ? ('/celular/' + p.id)
          : (p.cat === 'tvs' ? ('/tv/' + p.id)
          : (p.cat === 'airfryers' ? ('/airfryer/' + p.id)
          : (p.cat === 'notebooks' ? ('/notebook/' + p.id) : ('/comparador?cat=' + p.cat + '&ids=' + p.id)))),
        p.img || '/img/pins/pin_03_mdc_top5_celulares.jpg',
        p.name + ' — ' + formatBRL(effectivePrice(p).price) + ' • Compare no Minha Decisão Certa'
      );
      pinLink.target = '_blank';
      pinLink.rel = 'nofollow noopener noreferrer';
      pinLink.setAttribute('aria-label', 'Salvar ' + p.name + ' no Pinterest');
      pinLink.innerHTML = PINTEREST_ICON_SVG + ' Pin';
      actionsRow.appendChild(pinLink);

      cell.appendChild(actionsRow);
      grid.appendChild(cell);
    });
  }

  var note = el('category-note');
  if (note) {
    if (CATEGORY_NOTES[state.cat]) {
      note.textContent = CATEGORY_NOTES[state.cat];
      note.hidden = false;
    } else {
      note.hidden = true;
    }
  }
}

function renderProfiles() {
  var box = el('profiles');
  if (!box) return;
  box.innerHTML = '<p class="profiles-label">Atalhos rápidos por perfil:</p>';
  (PROFILES[state.cat] || []).forEach(function (prof) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'profile-chip';
    b.textContent = prof.label;
    b.addEventListener('click', function () { applyProfile(prof, b); });
    box.appendChild(b);
  });
  var pr = el('profile-reason');
  if (pr) pr.hidden = true;
}

function applyProfile(prof, chip) {
  if (state.selected.indexOf(prof.product) === -1) {
    if (state.selected.length >= 3) state.selected.shift();
    state.selected.push(prof.product);
  }
  var reason = el('profile-reason');
  if (reason) {
    reason.textContent = '💡 ' + prof.reason;
    reason.hidden = false;
  }
  document.querySelectorAll('.profile-chip').forEach(function (c) { c.classList.remove('active'); });
  if (chip) chip.classList.add('active');
  syncUrlWithState();
  syncQuickDuelFromState();
  renderProducts();
  renderDuel();
  renderCompareTray();
  fetchLivePrices();
}

function toggleSelect(id) {
  var i = state.selected.indexOf(id);
  if (i !== -1) {
    state.selected.splice(i, 1);
  } else {
    if (state.selected.length >= 3) state.selected.shift();
    state.selected.push(id);
  }
  var pr = el('profile-reason');
  if (pr) pr.hidden = true;
  syncUrlWithState();
  syncQuickDuelFromState();
  renderProducts();
  renderDuel();
  renderCompareTray();
  fetchLivePrices();
}

function renderCompareTray() {
  var tray = el('compare-tray');
  var itemsBox = el('compare-tray-items');
  var goBtn = el('tray-go-duel');
  if (!tray || !itemsBox) return;

  if (state.selected.length === 0) {
    tray.hidden = true;
    document.body.classList.remove('has-tray');
    return;
  }

  tray.hidden = false;
  document.body.classList.add('has-tray');
  var html = '';
  state.selected.forEach(function (id) {
    var p = productById(id);
    if (!p) return;
    html += '<span class="tray-chip">' + escapeHtml(p.name) +
      ' <button type="button" data-tray-remove="' + escapeHtml(id) + '" aria-label="Remover ' + escapeHtml(p.name) + '">✕</button></span>';
  });
  if (state.selected.length === 1) {
    html += '<span style="font-size:.82rem;color:#cbd5e1;">Escolha mais 1 ou 2 modelos para iniciar o duelo</span>';
  }
  itemsBox.innerHTML = html;

  if (goBtn) {
    goBtn.disabled = state.selected.length < 2;
    goBtn.textContent = state.selected.length < 2
      ? 'Escolha +1 modelo (' + state.selected.length + '/3)'
      : '⚔️ Ver duelo (' + state.selected.length + ')';
  }
}

function renderScoreboard(selected) {
  var sb = el('duel-scoreboard');
  if (!sb) return;
  if (state.cat !== 'celulares' && state.cat !== 'tvs' && state.cat !== 'airfryers' && state.cat !== 'notebooks') {
    sb.hidden = true;
    sb.innerHTML = '';
    return;
  }

  var metrics = state.cat === 'tvs'
    ? [
        { key: 'geral', label: '⭐ Nota Geral' },
        { key: 'custoBeneficio', label: '🏆 Custo-Benefício' },
        { key: 'imagem', label: '📺 Imagem & Painel' },
        { key: 'games', label: '🎮 Games & Hz' },
        { key: 'som', label: '🔊 Som' },
        { key: 'sistema', label: '📲 Sistema Smart' }
      ]
    : state.cat === 'airfryers'
    ? [
        { key: 'geral', label: '⭐ Nota Geral' },
        { key: 'custoBeneficio', label: '🏆 Custo-Benefício' },
        { key: 'capacidade', label: '🍗 Capacidade & Família' },
        { key: 'potencia', label: '⚡ Potência & Rapidez' },
        { key: 'recursos', label: '✨ Recursos & Painel' },
        { key: 'praticidade', label: '🧽 Limpeza & Tomada' }
      ]
    : state.cat === 'notebooks'
    ? [
        { key: 'geral', label: '⭐ Nota Geral' },
        { key: 'custoBeneficio', label: '🏆 Custo-Benefício' },
        { key: 'desempenho', label: '⚡ Desempenho & GPU' },
        { key: 'tela', label: '🖥️ Tela & Cores' },
        { key: 'bateria', label: '🔋 Bateria & Peso' },
        { key: 'armazenamento', label: '💾 SSD & Sistema' }
      ]
    : [
        { key: 'geral', label: '⭐ Nota Geral' },
        { key: 'custoBeneficio', label: '🏆 Custo-Benefício' },
        { key: 'tela', label: '📱 Tela' },
        { key: 'desempenho', label: '⚡ Desempenho' },
        { key: 'camera', label: '📸 Câmera' },
        { key: 'bateria', label: '🔋 Bateria' },
        { key: 'extras', label: '🛡️ Proteção & Suporte' }
      ];

  var html = '<p class="scoreboard-title">📊 Placar Técnico MDC (0 a 10) <small>Calculado a partir da ficha técnica oficial</small></p><div class="scoreboard-grid">';
  metrics.forEach(function (m) {
    var vals = selected.map(function (p) {
      var sc = getEffectiveScores(p) || {};
      return { p: p, val: sc[m.key] || 0 };
    });
    var maxVal = Math.max.apply(null, vals.map(function (x) { return x.val; }));
    var maxCount = vals.filter(function (x) { return x.val === maxVal; }).length;

    html += '<div class="sb-row"><span class="sb-label">' + m.label + '</span><div class="sb-bars">';
    vals.forEach(function (item) {
      var isWin = maxCount === 1 && item.val === maxVal;
      var pct = clamp(item.val * 10, 8, 100);
      html += '<div class="sb-bar-item' + (isWin ? ' winner' : '') + '">' +
        '<span class="sb-bar-name">' + escapeHtml(item.p.name.replace(/ \(.*?\)/, '')) + '</span>' +
        '<div class="sb-track"><div class="sb-fill" style="width:' + pct + '%"></div></div>' +
        '<span class="sb-val">' + fmtScore(item.val) + '</span>' +
        '</div>';
    });
    html += '</div></div>';
  });
  html += '</div>';
  sb.innerHTML = html;
  sb.hidden = false;
}

var PINTEREST_ICON_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2C6.477 2 2 6.477 2 12c0 4.237 2.636 7.855 6.356 9.312-.088-.791-.167-2.005.035-2.868.181-.78 1.172-4.97 1.172-4.97s-.299-.6-.299-1.486c0-1.39.806-2.428 1.81-2.428.852 0 1.264.64 1.264 1.408 0 .858-.546 2.14-.828 3.33-.236.995.5 1.807 1.48 1.807 1.778 0 3.144-1.874 3.144-4.58 0-2.393-1.72-4.068-4.176-4.068-2.845 0-4.516 2.135-4.516 4.34 0 .859.331 1.781.745 2.281a.3.3 0 0 1 .069.288l-.278 1.133c-.044.183-.145.223-.335.134-1.249-.581-2.03-2.407-2.03-3.874 0-3.154 2.292-6.052 6.608-6.052 3.469 0 6.165 2.473 6.165 5.776 0 3.447-2.173 6.22-5.19 6.22-1.013 0-1.965-.525-2.291-1.148l-.623 2.378c-.226.869-.835 1.958-1.244 2.621.937.29 1.931.446 2.962.446 5.523 0 10-4.477 10-10S17.523 2 12 2z"/></svg>';

function buildPinterestPinUrl(targetPathOrUrl, mediaPathOrUrl, description) {
  var origin = (typeof window !== 'undefined' && window.location && window.location.origin && window.location.origin !== 'null')
    ? window.location.origin
    : 'https://www.minhadecisaocerta.com.br';
  var url = /^https?:\/\//i.test(targetPathOrUrl || '')
    ? targetPathOrUrl
    : origin + '/' + String(targetPathOrUrl || '').replace(/^\/+/, '');
  var rawMedia = mediaPathOrUrl || '/img/pins/pin_03_mdc_top5_celulares.jpg';
  var media = /^https?:\/\//i.test(rawMedia)
    ? rawMedia
    : origin + '/' + String(rawMedia).replace(/^\/+/, '');
  return 'https://www.pinterest.com/pin/create/button/?url=' + encodeURIComponent(url) +
    '&media=' + encodeURIComponent(media) +
    '&description=' + encodeURIComponent(description || 'Minha Decisão Certa');
}

function renderDuel() {
  var duel = el('duel');
  var hint = el('duel-hint');
  if (!duel || !hint) return;
  if (state.selected.length < 2) {
    duel.hidden = true;
    hint.hidden = false;
    var instBox = el('installments');
    if (instBox) instBox.innerHTML = '';
    return;
  }

  duel.hidden = false;
  hint.hidden = true;
  var selected = state.selected.map(productById).filter(Boolean);
  var verdict = computeVerdict(state.cat, state.selected);

  var sub = el('duel-subtitle');
  if (sub) {
    sub.textContent = selected.map(function (p) { return p.name; }).join('  vs  ');
  }

  var pinDuel = el('pin-duel');
  if (pinDuel && selected.length >= 2) {
    var duelUrl = '/comparador?cat=' + state.cat + '&ids=' + state.selected.join(',') + '#duel';
    var duelMedia = (selected[0] && selected[0].img) ? selected[0].img : '/img/pins/pin_03_mdc_top5_celulares.jpg';
    var duelDesc = selected.map(function (p) { return p.name; }).join(' vs ') + ' — Comparativo completo de ficha técnica e preço • Minha Decisão Certa';
    pinDuel.href = buildPinterestPinUrl(duelUrl, duelMedia, duelDesc);
  }

  renderScoreboard(selected);

  var table = el('duel-table');
  var html = '<thead><tr><th>Especificação</th>';
  selected.forEach(function (p) {
    var sc = getEffectiveScores(p);
    var scoreLine = sc ? '<span class="duel-th-score">Nota ' + fmtScore(sc.geral) + '/10 · CB ' + fmtScore(sc.custoBeneficio) + '</span>' : '';
    var artLink = (p.articleUrl && p.articleUrl !== '/celulares')
      ? '<a class="duel-th-article" href="' + escapeHtml(p.articleUrl) + '">Ler análise completa ↗</a>'
      : '';
    html += '<th><div class="duel-th-head"><span>' + escapeHtml(p.name) + '</span>' + scoreLine + artLink + '</div></th>';
  });
  html += '</tr></thead><tbody>';

  var currentGroup = null;
  SPEC_ROWS[state.cat].forEach(function (row) {
    var vals = selected.map(function (p) { return rowValue(p, row); });
    var anyValue = vals.some(function (v) { return v.text !== '—'; });
    if (!anyValue) return;

    if (state.onlyDiff) {
      var allSame = vals.every(function (v) { return v.text === vals[0].text; });
      if (allSame) return;
    }

    if (row.group && row.group !== currentGroup) {
      currentGroup = row.group;
      html += '<tr class="section-row"><th colspan="' + (selected.length + 1) + '">' + escapeHtml(currentGroup) + '</th></tr>';
    }

    html += '<tr><th class="row-label" scope="row">' + escapeHtml(row.label) + '</th>';
    selected.forEach(function (p, idx) {
      var v = vals[idx];
      var best = verdict.winners[row.key] === p.id;
      if (row.key === 'price') {
        var eff = effectivePrice(p);
        html += '<td class="price-cell' + (best ? ' best' : '') + '">' + escapeHtml(v.text) +
          (best ? '<span class="best-badge">★ Melhor aqui</span>' : '') +
          '<small>' + escapeHtml(eff.source) + '</small></td>';
      } else {
        html += '<td' + (best ? ' class="best"' : '') + '>' + escapeHtml(v.text) +
          (best ? '<span class="best-badge">★ Melhor aqui</span>' : '') + '</td>';
      }
    });
    html += '</tr>';
  });
  html += '</tbody>';
  table.innerHTML = html;

  var w = verdict.winner;
  var extraVerdict = '';
  if (state.cat === 'celulares') {
    var bestCB = selected.slice().sort(function (a, b) {
      return (getEffectiveScores(b).custoBeneficio || 0) - (getEffectiveScores(a).custoBeneficio || 0);
    })[0];
    var cheapest = selected.slice().sort(function (a, b) {
      return effectivePrice(a).price - effectivePrice(b).price;
    })[0];
    if (bestCB && bestCB.id !== w.id) {
      extraVerdict += ' · <strong>Melhor custo-benefício:</strong> ' + escapeHtml(bestCB.name) +
        ' (CB ' + fmtScore(getEffectiveScores(bestCB).custoBeneficio) + '/10 por ' + formatBRL(effectivePrice(bestCB).price) + ').';
    } else if (cheapest && cheapest.id !== w.id) {
      extraVerdict += ' · <strong>Opção mais econômica:</strong> ' + escapeHtml(cheapest.name) +
        ' (' + formatBRL(effectivePrice(cheapest).price) + ').';
    }
  }

  el('verdict').innerHTML = '<h3>🏆 Veredito do Duelo: ' + escapeHtml(w.name) + '</h3><p>' +
    'Levou vantagem em <strong>' + verdict.counts[w.id] + ' quesito(s)</strong>' +
    (verdict.wonRows.length ? ' (' + escapeHtml(verdict.wonRows.join(', ')) + ')' : '') +
    (verdict.tied ? ' — empate em selos, desempate pela nota geral e menor preço.' : '.') +
    extraVerdict +
    ' Confira sempre o valor atualizado na loja antes de fechar o pedido.</p>';
  renderInstallments();
}

/* ---------------- Modal de Ficha Técnica Completa ---------------- */

function openSpecModal(productId) {
  var p = productById(productId);
  var modal = el('spec-modal');
  var body = el('spec-modal-body');
  if (!p || !modal || !body) return;

  var sc = getEffectiveScores(p) || p.scores;
  var eff = effectivePrice(p);
  var isSel = state.selected.indexOf(p.id) !== -1;

  var bars = [
    { label: '📱 Tela', val: sc.tela },
    { label: '⚡ Desempenho', val: sc.desempenho },
    { label: '📸 Câmera', val: sc.camera },
    { label: '🔋 Bateria & Recarga', val: sc.bateria },
    { label: '🛡️ Proteção & Suporte', val: sc.extras }
  ];

  var html =
    '<div class="modal-hero">' +
      '<div>' +
        '<span class="modal-brand-tag">' + escapeHtml(p.brand) + ' • ' + escapeHtml(p.year || '') + '</span>' +
        '<h2 id="spec-modal-title">' + escapeHtml(p.name) + '</h2>' +
        '<p class="product-price" style="margin:2px 0 0;">' + formatBRL(eff.price) +
          ' <small style="display:inline;margin-left:6px;">' + escapeHtml(eff.source) + '</small></p>' +
      '</div>' +
      '<div class="modal-scores-row">' +
        '<div class="modal-score-pill"><strong>' + fmtScore(sc.geral) + '</strong><span>Nota MDC</span></div>' +
        '<div class="modal-score-pill cb"><strong>' + fmtScore(sc.custoBeneficio) + '</strong><span>Custo-Benef.</span></div>' +
      '</div>' +
    '</div>';

  html += '<div class="modal-bars">';
  bars.forEach(function (b) {
    html += '<div class="modal-bar-card">' +
      '<div class="modal-bar-head"><span>' + b.label + '</span><span>' + fmtScore(b.val) + '/10</span></div>' +
      '<div class="sb-track"><div class="sb-fill" style="width:' + clamp(b.val * 10, 10, 100) + '%;background:' + (b.val >= 8 ? '#16a34a' : '#2563eb') + '"></div></div>' +
    '</div>';
  });
  html += '</div>';

  var histRec = getPriceHistoryRecord(p.id);
  if (histRec) {
    var compCount = Number(histRec.comparableCount || 0);
    var isRefOnly = Boolean(histRec.isReferenceOnly || compCount === 0);
    var histSummary = '';
    if (isRefOnly) {
      histSummary = '📌 <strong>Referência de mercado:</strong> ' + formatBRL(histRec.currentPrice) + ' (sem coleta comparável; excluída de médias e mínimos)';
    } else if (compCount === 1) {
      histSummary = '📍 <strong>Preço coletado (1 coleta em ' + fmtShortDateIso(histRec.lastChecked) + '):</strong> ' + formatBRL(histRec.currentPrice);
    } else {
      histSummary = '📈 <strong>Histórico (' + compCount + ' coletas desde ' + fmtShortDateIso(histRec.monitoringStartDate) + '):</strong> Menor ' +
        formatBRL(histRec.minObserved) + ' (em ' + fmtShortDateIso(histRec.minObservedDate) + ') · Média ' + formatBRL(histRec.avgObserved) +
        ' · Máx ' + formatBRL(histRec.maxObserved) +
        (histRec.isLowestObserved ? ' · <strong style="color:#15803d;">🔥 Menor preço monitorado!</strong>' : '');
    }
    html += '<div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:10px;padding:10px 12px;margin-bottom:14px;font-size:.86rem;display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;align-items:center;">' +
      '<span>' + histSummary + '</span>' +
      '<a href="/celular/' + escapeHtml(p.id) + '#historico-preco" style="font-weight:700;color:#1e40af;">Ver histórico →</a>' +
    '</div>';
  }

  if ((p.pros && p.pros.length) || (p.cons && p.cons.length)) {
    html += '<div class="modal-pros-cons">' +
      '<div class="modal-pros"><h4>✓ Pontos fortes</h4><ul>' +
        (p.pros || []).map(function (x) { return '<li>' + escapeHtml(x) + '</li>'; }).join('') +
      '</ul></div>' +
      '<div class="modal-cons"><h4>✕ Pontos de atenção</h4><ul>' +
        (p.cons || []).map(function (x) { return '<li>' + escapeHtml(x) + '</li>'; }).join('') +
      '</ul></div>' +
    '</div>';
  }

  html += '<table class="modal-spec-table"><tbody>';
  SPEC_ROWS.celulares.forEach(function (r) {
    if (r.key === 'price' || r.key === 'scoreGeral' || r.key === 'scoreCB') return;
    var v = rowValue(p, r);
    html += '<tr><th>' + escapeHtml(r.label) + '</th><td>' + escapeHtml(v.text) + '</td></tr>';
  });
  html += '</tbody></table>';

  html += '<div class="modal-footer-actions">' +
    '<button type="button" class="btn btn-primary" id="modal-toggle-compare" data-id="' + escapeHtml(p.id) + '">' +
      (isSel ? '✓ Remover do duelo' : '⚔️ Adicionar ao duelo') +
    '</button>' +
    '<a class="btn btn-ghost" href="/celular/' + escapeHtml(p.id) + '">📄 Página completa da ficha ↗</a>' +
    ((p.articleUrl && p.articleUrl !== '/celulares')
      ? '<a class="btn btn-ghost" href="' + escapeHtml(p.articleUrl) + '">📖 Análise editorial ↗</a>'
      : '') +
    '<button type="button" class="wish-save' + (wishlist.hasOwnProperty(p.id) ? ' saved' : '') + '" data-product="' + escapeHtml(p.id) + '">' +
      (wishlist.hasOwnProperty(p.id) ? '✓ Na sua lista' : '♥ Salvar na lista') +
    '</button>' +
  '</div>';

  body.innerHTML = html;
  modal.hidden = false;

  var cmpBtn = el('modal-toggle-compare');
  if (cmpBtn) {
    cmpBtn.addEventListener('click', function () {
      toggleSelect(p.id);
      closeSpecModal();
      if (state.selected.length >= 2) scrollToDuel();
    });
  }
}

function closeSpecModal() {
  var modal = el('spec-modal');
  if (modal) modal.hidden = true;
}

/* ---------------- Parcelas ("Cabe no seu bolso?") ---------------- */

function installmentWidgetHtml(p, uid, eff) {
  var res = calcInstallment(eff.price, 12, 0);
  var opts = '';
  for (var n = 1; n <= 12; n++) {
    opts += '<option value="' + n + '"' + (n === 12 ? ' selected' : '') + '>' + n + 'x</option>';
  }
  return '<div class="inst-widget" data-product="' + escapeHtml(p.id) + '" data-uid="' + escapeHtml(uid) + '" data-price="' + eff.price + '">' +
    '<p class="inst-title">💳 Cabe no seu bolso?</p>' +
    '<p class="inst-product">' + escapeHtml(p.name) + '</p>' +
    '<p class="inst-price">Preço: <strong>' + formatBRL(eff.price) + '</strong> <span>— ' + escapeHtml(eff.source) + '</span></p>' +
    '<div class="inst-controls">' +
    '<label>Parcelas<select class="inst-n" aria-label="Número de parcelas">' + opts + '</select></label>' +
    '<label>Juros ao mês (%) — edite se a loja cobrar<input class="inst-rate" type="number" min="0" max="20" step="0.1" value="0" inputmode="decimal" aria-label="Juros ao mês em porcentagem"></label>' +
    '</div>' +
    '<p class="inst-result">Parcela: <strong class="inst-monthly">' + formatBRL(res.monthly) + '/mês</strong> · Total: <strong class="inst-total">' + formatBRL(res.total) + '</strong></p>' +
    '<p class="inst-compare">À vista (Pix): ' + formatBRL(eff.price) + ' · Parcelado em 12x: ' + formatBRL(res.monthly) + '/mês — total ' + formatBRL(res.total) + '</p>' +
    '<p class="inst-extra" hidden></p>' +
    '<p class="inst-note">Sem juros por padrão (0%). Se a loja cobrar juros, digite a taxa acima — o cálculo usa exatamente o valor que você informar.</p>' +
    '</div>';
}

function recalcInstallmentWidget(widget) {
  var price = parseFloat(widget.getAttribute('data-price'));
  if (!(price > 0)) return;
  var nEl = widget.querySelector('.inst-n');
  var rEl = widget.querySelector('.inst-rate');
  if (!nEl || !rEl) return;
  var n = parseInt(nEl.value, 10);
  if (isNaN(n) || n < 1) n = 1;
  if (n > 12) n = 12;
  var rate = parseFloat(String(rEl.value).replace(',', '.'));
  if (isNaN(rate) || rate < 0) rate = 0;
  var res = calcInstallment(price, n, rate);
  var monthlyEl = widget.querySelector('.inst-monthly');
  var totalEl = widget.querySelector('.inst-total');
  var compareEl = widget.querySelector('.inst-compare');
  var extraEl = widget.querySelector('.inst-extra');
  if (monthlyEl) monthlyEl.textContent = formatBRL(res.monthly) + '/mês';
  if (totalEl) totalEl.textContent = formatBRL(res.total);
  if (compareEl) {
    compareEl.textContent = n === 1
      ? 'À vista (Pix): ' + formatBRL(price) + ' — em 1 parcela de ' + formatBRL(res.monthly) + '.'
      : 'À vista (Pix): ' + formatBRL(price) + ' · Parcelado em ' + n + 'x: ' + formatBRL(res.monthly) + '/mês — total ' + formatBRL(res.total) + '.';
  }
  if (extraEl) {
    if (res.extra > 0.005) {
      extraEl.textContent = 'Com juros de ' + String(rate).replace('.', ',') + '% ao mês, você paga ' + formatBRL(res.extra) + ' a mais que à vista.';
      extraEl.hidden = false;
    } else {
      extraEl.textContent = '';
      extraEl.hidden = true;
    }
  }
}

function bindInstallmentContainer(container) {
  if (!container || container.__instBound) return;
  container.__instBound = true;
  function onInput(ev) {
    var t = ev && ev.target;
    if (!t || typeof t.closest !== 'function') return;
    var widget = t.closest('.inst-widget');
    if (widget) recalcInstallmentWidget(widget);
  }
  container.addEventListener('input', onInput);
  container.addEventListener('change', onInput);
}

function renderInstallments() {
  var box = el('installments');
  if (!box) return;
  var html = '<h3>💳 Cabe no seu bolso?</h3>' +
    '<p class="inst-intro">Simule as parcelas de cada produto do duelo. Por padrão, sem juros (0%) — edite a taxa se a loja cobrar.</p>' +
    '<div class="inst-grid">';
  state.selected.forEach(function (id) {
    var p = productById(id);
    if (p) html += installmentWidgetHtml(p, 'duel-' + id, effectivePrice(p));
  });
  html += '</div>';
  box.innerHTML = html;
  bindInstallmentContainer(box);
}

/* ---------------- Lista de desejos (interface) ---------------- */

function loadWishlist() {
  try {
    if (typeof localStorage === 'undefined') return {};
    var raw = localStorage.getItem(WISHLIST_KEY);
    return raw ? wishlistFromJson(raw) : {};
  } catch (e) { return {}; }
}

function saveWishlist() {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(WISHLIST_KEY, wishlistToJson(wishlist));
  } catch (e) {}
}

function wishlistStatusLine(p, target, eff) {
  var st = wishlistStatus(p, target, eff);
  if (st.state === 'hit') {
    return '<p class="wish-status wish-hit">🎉 Já está no seu preço! Preço atual ' + formatBRL(eff.price) +
      ' ≤ sua meta de ' + formatBRL(target) + '.</p>';
  }
  if (st.state === 'gap') {
    return '<p class="wish-status wish-gap">Falta ' + formatBRL(st.gap) +
      ' para chegar no seu preço de ' + formatBRL(target) + '.</p>';
  }
  return '<p class="wish-status">Defina o preço que você quer pagar para acompanhar a queda.</p>';
}

function wishlistItemHtml(p, map) {
  var m = map || wishlist;
  var eff = effectivePrice(p);
  var target = m[p.id];
  var targetVal = target != null ? String(target) : '';
  var sc = getEffectiveScores(p);
  var rating = sc
    ? '<p class="product-rating">⭐ Nota MDC ' + fmtScore(sc.geral) + '/10 · CB ' + fmtScore(sc.custoBeneficio) + '</p>'
    : (p.ratingText ? '<p class="product-rating">⭐ ' + escapeHtml(p.ratingText) + '</p>' : '');
  var thumb = p.img
    ? '<img src="' + escapeHtml(p.img) + '" alt="' + escapeHtml(p.name) + '" loading="lazy">'
    : '<div style="width:84px;height:84px;border-radius:8px;background:#eef2f8;display:flex;align-items:center;justify-content:center;font-weight:800;color:#16233d;flex-shrink:0;font-size:.78rem;text-align:center;padding:4px;">' + escapeHtml(p.brand || 'MDC') + '</div>';
  return '<article class="wish-item" data-product="' + escapeHtml(p.id) + '">' + thumb +
    '<span class="wish-body">' +
    '<h3>' + escapeHtml(p.name) + '</h3>' + rating +
    '<p class="product-price">' + formatBRL(eff.price) + '<small>' + escapeHtml(eff.source) + ' — confira o preço atual na loja</small></p>' +
    wishlistStatusLine(p, target, eff) +
    '<label class="wish-target-label">Quero pagar até R$ ' +
    '<input class="wish-target" type="number" min="0" step="0.01" inputmode="decimal" value="' + escapeHtml(targetVal) + '" placeholder="Ex.: 1.600" aria-label="Preço-alvo em reais para ' + escapeHtml(p.name) + '"></label>' +
    '<span class="wish-actions"><button class="btn btn-ghost btn-sm wish-remove" type="button" data-product="' + escapeHtml(p.id) + '">Remover</button></span>' +
    '</span></article>';
}

function wishlistListHtml(map) {
  var m = map || wishlist;
  var ids = Object.keys(m);
  if (!ids.length) {
    return '<p class="wish-empty">Sua lista está vazia por enquanto — toque em ♥ Salvar em qualquer produto do comparador para acompanhar o preço dele aqui.</p>';
  }
  var html = '<div class="wish-list">';
  ids.forEach(function (id) {
    var p = productById(id);
    if (p) html += wishlistItemHtml(p, m);
  });
  html += '</div>';
  html += '<p class="wish-actions"><button id="wishlist-clear" class="btn btn-ghost btn-sm" type="button">🗑️ Limpar lista</button></p>';
  return html;
}

function scrapeWishlistTargets() {
  var box = el('wishlist-items');
  if (!box || !box.querySelectorAll) return;
  var inputs = box.querySelectorAll('.wish-target');
  for (var i = 0; i < inputs.length; i++) {
    var input = inputs[i];
    var item = input.closest ? input.closest('.wish-item') : null;
    var id = item && item.getAttribute ? item.getAttribute('data-product') : null;
    if (!id || !wishlist.hasOwnProperty(id)) continue;
    var raw = String(input.value || '').replace(',', '.').trim();
    var n = parseFloat(raw);
    wishlist[id] = (isFinite(n) && n > 0) ? n : null;
  }
}

function updateWishlistCount() {
  var badge = el('wishlist-count');
  if (!badge) return;
  var n = Object.keys(wishlist).length;
  badge.textContent = String(n);
  badge.hidden = n === 0;
}

function renderWishlist() {
  var box = el('wishlist-items');
  if (!box) return;
  scrapeWishlistTargets();
  box.innerHTML = wishlistListHtml();
  updateWishlistCount();
}

function refreshWishSaveButtons() {
  if (typeof document === 'undefined' || !document.querySelectorAll) return;
  var btns = document.querySelectorAll('.wish-save');
  for (var i = 0; i < btns.length; i++) {
    var b = btns[i];
    var id = b.dataset && b.dataset.product;
    if (!id) continue;
    var saved = wishlist.hasOwnProperty(id);
    if (b.classList && b.classList.toggle) b.classList.toggle('saved', saved);
    b.setAttribute('aria-pressed', saved ? 'true' : 'false');
    b.textContent = saved ? '✓ Na lista' : '♥ Salvar';
  }
}

function toggleWishlist(productId) {
  if (!productById(productId)) return;
  wishlist = wishlistToggle(wishlist, productId);
  saveWishlist();
  renderWishlist();
  renderProducts();
  refreshWishSaveButtons();
}

function bindWishlist() {
  var section = el('lista-desejos');
  if (!section || section.__wishBound) return;
  section.__wishBound = true;
  section.addEventListener('click', function (ev) {
    var t = ev && ev.target;
    if (!t || typeof t.closest !== 'function') return;
    var rm = t.closest('.wish-remove');
    if (rm && rm.dataset && rm.dataset.product) {
      var id = rm.dataset.product;
      if (wishlist.hasOwnProperty(id)) {
        wishlist = wishlistToggle(wishlist, id);
        saveWishlist();
        renderWishlist();
        renderProducts();
        refreshWishSaveButtons();
      }
      return;
    }
    if (t.closest('#wishlist-clear')) {
      wishlist = {};
      saveWishlist();
      renderWishlist();
      renderProducts();
      refreshWishSaveButtons();
    }
  });
  section.addEventListener('change', function (ev) {
    var t = ev && ev.target;
    if (!t || !t.classList || !t.classList.contains('wish-target')) return;
    var item = t.closest ? t.closest('.wish-item') : null;
    var id = item && item.getAttribute ? item.getAttribute('data-product') : null;
    if (!id || !wishlist.hasOwnProperty(id)) return;
    var raw = String(t.value || '').replace(',', '.').trim();
    var n = parseFloat(raw);
    wishlist = wishlistSetTarget(wishlist, id, (isFinite(n) && n > 0) ? n : null);
    saveWishlist();
    renderWishlist();
  });
}

function initWishlist() {
  wishlist = loadWishlist();
  if (typeof document === 'undefined') return;
  if (!document.__wishSaveBound) {
    document.__wishSaveBound = true;
    document.addEventListener('click', function (ev) {
      var t = ev && ev.target;
      if (!t || typeof t.closest !== 'function') return;
      var b = t.closest('.wish-save');
      if (!b || !b.dataset || !b.dataset.product) return;
      toggleWishlist(b.dataset.product);
    });
  }
  bindWishlist();
  renderWishlist();
}

/* ---------------- Copiar resumo / link do duelo ---------------- */

function copyToClipboard(text, message) {
  function done() {
    var fb = el('copy-feedback');
    if (!fb) return;
    fb.textContent = message || '✓ Copiado!';
    fb.hidden = false;
    setTimeout(function () { fb.hidden = true; }, 3500);
  }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
  } else {
    fallbackCopy(text);
    done();
  }
}

function copySummary() {
  copyToClipboard(buildSummary(state.cat, state.selected), '✓ Resumo do duelo copiado!');
}

function copyDuelLink() {
  var url = (typeof window !== 'undefined' && window.location)
    ? window.location.origin + window.location.pathname + '?cat=' + state.cat + '&ids=' + state.selected.join(',') + '#duel'
    : 'https://www.minhadecisaocerta.com.br/comparador?cat=' + state.cat + '&ids=' + state.selected.join(',') + '#duel';
  copyToClipboard(url, '✓ Link compartilhável do duelo copiado!');
}

function fallbackCopy(text) {
  var ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand('copy'); } catch (e) {}
  document.body.removeChild(ta);
}

/* ---------------- Preços ao vivo (instantâneo via monitor + cache 15min) ---------------- */

var SHOPEE_CACHE_KEY = 'mdc_shopee_live_v1';
var SHOPEE_CACHE_TTL = 15 * 60 * 1000;

function readShopeeCache() {
  try {
    var raw = window.sessionStorage && window.sessionStorage.getItem(SHOPEE_CACHE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (e) {
    return {};
  }
}

function writeShopeeCache(cache) {
  try {
    if (window.sessionStorage) {
      window.sessionStorage.setItem(SHOPEE_CACHE_KEY, JSON.stringify(cache));
    }
  } catch (e) {}
}

function hydrateLiveFromMonitor() {
  if (typeof window === 'undefined' || !window.MDC_PRICE_HISTORY || !window.MDC_PRICE_HISTORY.products) return 0;
  var products = window.MDC_PRICE_HISTORY.products;
  var hydrated = 0;
  Object.keys(products).forEach(function (id) {
    var rec = products[id];
    if (rec && rec.currentPrice > 0 && rec.currentUrl && rec.currentStore === 'Shopee') {
      if (!state.live[id]) {
        state.live[id] = { price: Number(rec.currentPrice), offerLink: rec.currentUrl, fromMonitor: true };
      }
      state.liveFetched[id] = true;
      state.liveConfigured = true;
      hydrated++;
    }
  });
  return hydrated;
}

function fetchLivePrices() {
  var status = el('live-status');
  if (!status) return;

  /* 1. Hidrata imediatamente com os preços reais já coletados hoje pelo monitor diário (0ms de espera!) */
  hydrateLiveFromMonitor();
  updateLiveStatusBanner();

  if (typeof window === 'undefined' || !window.fetch) return;

  /* 2. Consulta /api/shopee sob demanda apenas para itens selecionados no duelo (ou categorias sem monitor diário) ainda sem oferta ao vivo */
  var targets = [];
  state.selected.forEach(function (id) {
    var p = productById(id);
    if (p && !state.liveFetched[p.id]) targets.push(p);
  });
  if (state.cat !== 'celulares') {
    productsOf(state.cat).forEach(function (p) {
      if (targets.length < 3 && !state.liveFetched[p.id] && targets.indexOf(p) === -1) {
        targets.push(p);
      }
    });
  }

  if (targets.length === 0) return;

  var cache = readShopeeCache();
  var now = Date.now();
  var pending = targets.length;
  var changed = false;

  targets.forEach(function (p) {
    state.liveFetched[p.id] = true;
    var query = p.shopeeQuery || (p.store === 'Shopee' ? p.name : null);
    if (!query) {
      doneOne();
      return;
    }

    var cached = cache[p.id];
    if (cached && (now - cached.ts) < SHOPEE_CACHE_TTL) {
      if (cached.offer && cached.offer.price > 0) {
        state.liveConfigured = true;
        state.live[p.id] = cached.offer;
        changed = true;
      }
      doneOne();
      return;
    }

    var minP = p.price ? Math.floor(p.price * 0.5) : 0;
    var exactParam = (p.exactModel && p.exactModel.length) ? '&exactModel=' + encodeURIComponent(p.exactModel.join(',')) : '';
    fetch('/api/shopee?keyword=' + encodeURIComponent(query) + '&minPrice=' + minP + exactParam)
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        var found = null;
        if (data && data.configured && Array.isArray(data.offers) && data.offers.length > 0) {
          state.liveConfigured = true;
          var offer = matchOffer(p, data.offers);
          if (offer && offer.priceMin != null) {
            var price = Number(offer.priceMin);
            if (price > 100000) price = price / 100;
            if (price > 0 && (!p.price || (price >= p.price * 0.5 && price <= p.price * 2.0))) {
              found = { price: price, offerLink: offer.offerLink || null };
              state.live[p.id] = found;
              changed = true;
            }
          }
        }
        cache[p.id] = { ts: Date.now(), offer: found };
        writeShopeeCache(cache);
      })
      .catch(function () {})
      .finally(doneOne);
  });

  function doneOne() {
    pending--;
    if (pending === 0 && changed) {
      updateLiveStatusBanner();
      renderProducts();
      renderDuel();
      renderWishlist();
    }
  }
}

function updateLiveStatusBanner() {
  var status = el('live-status');
  if (!status) return;
  var liveCount = Object.keys(state.live).length;
  if (state.liveConfigured && liveCount > 0) {
    status.textContent = '✅ Preços Shopee ativos (' + liveCount + ' oferta(s) conferida(s) pelo monitor diário).';
    status.classList.add('live');
  } else {
    status.textContent = '📊 40 celulares com ficha oficial e preços de referência (Dez/2026) — confira o valor final na loja.';
    status.classList.remove('live');
  }
}

/* ---------------- Quiz (interface) ---------------- */

function renderQuizCats() {
  var box = el('quiz-cats');
  if (!box) return;
  box.innerHTML = '';
  CATEGORIES.forEach(function (c) {
    var icon = c.id === 'celulares' ? '📱 ' : c.id === 'notebooks' ? '💻 ' : c.id === 'tvs' ? '📺 ' : '🍳 ';
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'quiz-cat';
    b.textContent = icon + c.label;
    b.addEventListener('click', function () { startQuiz(c.id); });
    box.appendChild(b);
  });
}

function startQuiz(cat) {
  quizState = { cat: cat, step: 0, answers: [] };
  el('quiz-result').hidden = true;
  el('quiz-box').hidden = false;
  renderQuizQuestion();
}

function quizCatLabel() {
  var c = CATEGORIES.filter(function (x) { return x.id === quizState.cat; })[0];
  return c ? c.label : '';
}

function renderQuizQuestion() {
  var questions = QUIZ[quizState.cat];
  var q = questions[quizState.step];
  el('quiz-progress').textContent = 'Pergunta ' + (quizState.step + 1) + ' de ' + questions.length + ' • ' + quizCatLabel();
  el('quiz-question').textContent = q.text;
  var box = el('quiz-options');
  box.innerHTML = '';
  q.options.forEach(function (opt, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'quiz-option';
    b.textContent = opt.label;
    b.addEventListener('click', function () { answerQuiz(i); });
    box.appendChild(b);
  });
}

function answerQuiz(optIdx) {
  quizState.answers[quizState.step] = optIdx;
  if (quizState.step < QUIZ[quizState.cat].length - 1) {
    quizState.step++;
    renderQuizQuestion();
  } else {
    showQuizResult();
  }
}

function quizBack() {
  if (quizState.step > 0) {
    quizState.step--;
    renderQuizQuestion();
  } else {
    el('quiz-box').hidden = true;
    el('quiz-result').hidden = true;
  }
}

function quizRestart() {
  el('quiz-box').hidden = true;
  el('quiz-result').hidden = true;
  quizState = { cat: null, step: 0, answers: [] };
}

function showQuizResult() {
  var result = scoreQuiz(quizState.cat, quizState.answers);
  el('quiz-box').hidden = true;
  var box = el('quiz-result');
  var html = '<h3>🎯 Nossas indicações para você</h3>';
  if (result.overBudget) {
    var cheapest = productsOf(quizState.cat).slice().sort(function (a, b) { return a.price - b.price; })[0];
    html += '<p class="quiz-note">⚠️ Nenhum modelo exato do catálogo com essa marca/filtro coube em ' + formatBRL(result.budgetMax) +
      ' — o modelo mais acessível da categoria é <strong>' + escapeHtml(cheapest.name) + '</strong> (' + formatBRL(cheapest.price) +
      '). Veja abaixo os 2 modelos mais próximos do seu perfil.</p>';
  }
  html += '<div class="quiz-result-cards">';
  result.top.forEach(function (id, i) {
    var p = productById(id);
    var r = result.ranked.filter(function (x) { return x.id === id; })[0];
    var sc = getEffectiveScores(p);
    var rating = sc
      ? '<p class="product-rating">⭐ Nota MDC ' + fmtScore(sc.geral) + '/10 · Custo-Benefício ' + fmtScore(sc.custoBeneficio) + '/10</p>'
      : (p.ratingText ? '<p class="product-rating">⭐ ' + escapeHtml(p.ratingText) + '</p>' : '');
    var media = p.cat === 'celulares' ? phoneVisualHtml(p) : '<img src="' + escapeHtml(p.img) + '" alt="' + escapeHtml(p.name) + '" loading="lazy">';
    html += '<article class="quiz-result-card">' + media +
      '<span class="product-body">' +
      '<span class="quiz-rank">' + (i === 0 ? '🥇 1ª indicação' : '🥈 2ª indicação') + '</span>' +
      '<h3>' + escapeHtml(p.name) + '</h3>' + rating + priceHtml(p) +
      '<button class="wish-save' + (wishlist.hasOwnProperty(p.id) ? ' saved' : '') + '" type="button" data-product="' + escapeHtml(p.id) + '" aria-pressed="' + (wishlist.hasOwnProperty(p.id) ? 'true' : 'false') + '">' + (wishlist.hasOwnProperty(p.id) ? '✓ Na lista' : '♥ Salvar') + '</button>' +
      installmentWidgetHtml(p, 'quiz-' + id, effectivePrice(p)) +
      '<ul class="quiz-reasons">' + r.reasons.map(function (w) { return '<li>' + escapeHtml(w) + '</li>'; }).join('') + '</ul>' +
      '</span></article>';
  });
  html += '</div>';
  html += '<div class="quiz-actions">' +
    '<button id="quiz-compare" class="btn btn-primary" type="button">⚔️ Comparar esses dois</button>' +
    '<button id="quiz-redo" class="btn btn-ghost" type="button">↩️ Refazer o quiz</button>' +
    '</div>';
  box.innerHTML = html;
  box.hidden = false;
  bindInstallmentContainer(box);
  el('quiz-compare').addEventListener('click', compareQuizPicks);
  el('quiz-redo').addEventListener('click', quizRestart);
}

function compareQuizPicks() {
  var result = scoreQuiz(quizState.cat, quizState.answers);
  state.cat = quizState.cat;
  state.selected = result.top.slice(0, 2);
  syncUrlWithState();
  renderAll();
  fetchLivePrices();
  scrollToDuel();
}

/* ------------------------------------------------------------------ */
/* Calculadora de tamanho ideal de TV                                 */
/* ------------------------------------------------------------------ */

var TV_SIZES = [43, 50, 55, 65, 75, 85];
var INCH_M = 0.0254;

function tvIdealDistanceM(sizeIn) { return sizeIn * 1.2 * INCH_M; }
function tvDistanceRangeM(sizeIn) {
  return { min: sizeIn * 1.2 * INCH_M, max: sizeIn * 1.8660254 * INCH_M };
}
function tvDimensions(sizeIn) {
  return { widthCm: sizeIn * 0.8716 * 2.54, heightCm: sizeIn * 0.4903 * 2.54 };
}
function tvIdealSizeIn(distanceM) { return distanceM / INCH_M / 1.2; }
function tvNearestSize(idealIn) {
  var best = TV_SIZES[0];
  TV_SIZES.forEach(function (s) {
    if (Math.abs(s - idealIn) < Math.abs(best - idealIn)) best = s;
  });
  return best;
}

function fmtNumPt(value, decimals) {
  return value.toFixed(decimals).replace('.', ',');
}

var tvSizeState = { mode: 'distance', distance: 2.0, size: null };

function tvSizeResultHtmlFor(mode, distance, size) {
  var recSize, recLine;
  if (mode === 'size' && size) {
    recSize = size;
    recLine = '📺 TV de ' + size + ' polegadas: distância ideal de ' + fmtNumPt(tvIdealDistanceM(size), 2) + ' m.';
  } else {
    var ideal = tvIdealSizeIn(distance);
    recSize = tvNearestSize(ideal);
    recLine = '🛋️ Para ' + fmtNumPt(distance, 2) + ' m de distância, o tamanho ideal é de ~' +
      fmtNumPt(ideal, 1) + ' polegadas.';
  }
  var range = tvDistanceRangeM(recSize);
  var dims = tvDimensions(recSize);
  var html = '<p class="tv-rec">' + recLine + '</p>';
  if (mode !== 'size') {
    html += '<p class="tv-nearest">Tamanho comercial mais próximo: <strong>' + recSize + ' polegadas</strong>.</p>';
  }
  html += '<ul class="tv-facts">' +
    '<li>Distância ideal (Samsung): <strong>' + fmtNumPt(range.min, 2) + ' m</strong></li>' +
    '<li>Faixa confortável: de <strong>' + fmtNumPt(range.min, 2) + ' m</strong> a <strong>' + fmtNumPt(range.max, 2) + ' m</strong></li>' +
    '<li>Largura da tela: <strong>' + fmtNumPt(dims.widthCm, 1) + ' cm</strong> · Altura da tela: <strong>' + fmtNumPt(dims.heightCm, 1) + ' cm</strong></li>' +
    '</ul>' +
    '<p class="tv-note">💡 É uma recomendação, não uma regra: mais perto que o mínimo, a tela enche a visão e pode cansar os olhos; mais longe que o máximo, a tela parece pequena e você perde os detalhes.</p>';
  if (recSize === 50) {
    var tvs = productsOf('tvs');
    html += '<div class="tv-catalog"><h4>📺 No nosso catálogo, as TVs de 50" com preço verificado são:</h4>' +
      '<div class="tv-catalog-list">';
    tvs.forEach(function (p) {
      var eff = effectivePrice(p);
      html += '<div class="tv-catalog-item">' +
        '<img src="' + escapeHtml(p.img) + '" alt="' + escapeHtml(p.name) + '" loading="lazy">' +
        '<span><strong>' + escapeHtml(p.name) + '</strong><br>' + formatBRL(eff.price) + ' — ' + escapeHtml(eff.source) + '</span>' +
        '</div>';
    });
    html += '</div>' +
      '<button id="tv-size-compare" class="btn btn-primary" type="button">⚔️ Comparar essas TVs</button></div>';
  } else {
    html += '<div class="tv-catalog"><p>Nosso catálogo tem TVs de 50 polegadas com preço verificado — veja a categoria de TVs do comparador.</p>' +
      '<button id="tv-size-catalog" class="btn btn-primary" type="button">📺 Ver as TVs de 50"</button></div>';
  }
  return html;
}

function renderTvSize() {
  var box = el('tv-size-result');
  if (!box) return;
  box.innerHTML = tvSizeResultHtmlFor(tvSizeState.mode, tvSizeState.distance, tvSizeState.size);
  var out = el('tv-size-dist-out');
  if (out) out.textContent = fmtNumPt(tvSizeState.distance, 2) + ' m';
  var slider = el('tv-size-dist');
  if (slider) slider.value = String(tvSizeState.distance);
  var num = el('tv-size-dist-num');
  if (num) num.value = String(tvSizeState.distance);
  document.querySelectorAll('.tv-size-btn').forEach(function (b) {
    b.classList.toggle('active', tvSizeState.mode === 'size' && parseInt(b.dataset.size, 10) === tvSizeState.size);
  });
  var cmp = el('tv-size-compare');
  if (cmp) cmp.addEventListener('click', compareTvPicks);
  var cat = el('tv-size-catalog');
  if (cat) cat.addEventListener('click', showTvsCategory);
}

function compareTvPicks() {
  state.cat = 'tvs';
  state.selected = ['semp-s42', 'philips-50pug7300'];
  syncUrlWithState();
  renderAll();
  fetchLivePrices();
  scrollToDuel();
}

function showTvsCategory() {
  switchCategory('tvs');
  var target = el('comparador');
  if (target && target.scrollIntoView) target.scrollIntoView({ behavior: 'smooth' });
}

function initTvSize() {
  var slider = el('tv-size-dist');
  if (slider) slider.addEventListener('input', function (e) {
    var d = parseFloat(e.target.value);
    if (isNaN(d)) return;
    tvSizeState.mode = 'distance';
    tvSizeState.distance = d;
    tvSizeState.size = null;
    renderTvSize();
  });
  var num = el('tv-size-dist-num');
  if (num) num.addEventListener('change', function (e) {
    var d = parseFloat(String(e.target.value).replace(',', '.'));
    if (isNaN(d)) d = 2.0;
    if (d < 0.5) d = 0.5;
    if (d > 5) d = 5;
    tvSizeState.mode = 'distance';
    tvSizeState.distance = d;
    tvSizeState.size = null;
    renderTvSize();
  });
  var pick = el('tv-size-pick');
  if (pick) pick.addEventListener('click', function (e) {
    var btn = e.target && e.target.closest ? e.target.closest('.tv-size-btn') : null;
    if (!btn || !btn.dataset) return;
    var s = parseInt(btn.dataset.size, 10);
    if (TV_SIZES.indexOf(s) === -1) return;
    tvSizeState.mode = 'size';
    tvSizeState.size = s;
    renderTvSize();
  });
  renderTvSize();
}

/* ---------------- Filtros & Eventos ---------------- */

function resetPhoneFilters() {
  state.filters = { search: '', brand: 'all', priceBand: 'all', flags: [], sortBy: 'custoBeneficio' };
  var sEl = el('phone-search'); if (sEl) sEl.value = '';
  var pEl = el('phone-price-band'); if (pEl) pEl.value = 'all';
  var oEl = el('phone-sort'); if (oEl) oEl.value = 'custoBeneficio';
  document.querySelectorAll('.brand-pill').forEach(function (b) {
    b.classList.toggle('active', b.dataset.brand === 'all');
  });
  document.querySelectorAll('.flag-chip').forEach(function (c) {
    c.classList.remove('active');
  });
  renderProducts();
}

function bindPhoneTools() {
  var searchEl = el('phone-search');
  if (searchEl) {
    searchEl.addEventListener('input', function (e) {
      state.filters.search = e.target.value || '';
      renderProducts();
    });
  }
  var priceEl = el('phone-price-band');
  if (priceEl) {
    priceEl.addEventListener('change', function (e) {
      state.filters.priceBand = e.target.value || 'all';
      renderProducts();
    });
  }
  var sortEl = el('phone-sort');
  if (sortEl) {
    sortEl.addEventListener('change', function (e) {
      state.filters.sortBy = e.target.value || 'custoBeneficio';
      renderProducts();
    });
  }
  var brandsBox = el('phone-brands');
  if (brandsBox) {
    brandsBox.addEventListener('click', function (ev) {
      var btn = ev.target && ev.target.closest ? ev.target.closest('.brand-pill') : null;
      if (!btn) return;
      state.filters.brand = btn.dataset.brand || 'all';
      brandsBox.querySelectorAll('.brand-pill').forEach(function (b) {
        b.classList.toggle('active', b === btn);
      });
      renderProducts();
    });
  }
  var flagsBox = el('phone-flags');
  if (flagsBox) {
    flagsBox.addEventListener('click', function (ev) {
      var btn = ev.target && ev.target.closest ? ev.target.closest('.flag-chip') : null;
      if (!btn) return;
      var flag = btn.dataset.flag;
      var idx = state.filters.flags.indexOf(flag);
      if (idx === -1) state.filters.flags.push(flag);
      else state.filters.flags.splice(idx, 1);
      btn.classList.toggle('active', idx === -1);
      renderProducts();
    });
  }
  var resetBtn = el('filter-reset');
  if (resetBtn) resetBtn.addEventListener('click', resetPhoneFilters);

  var showAllBtn = el('grid-show-all');
  if (showAllBtn) {
    showAllBtn.addEventListener('click', function () {
      state.showAllPhones = true;
      renderProducts();
    });
  }

  var qdGo = el('qd-go');
  if (qdGo) {
    qdGo.addEventListener('click', function () {
      var picked = [];
      ['qd-slot-0', 'qd-slot-1', 'qd-slot-2'].forEach(function (sid) {
        var sel = el(sid);
        if (sel && sel.value && picked.indexOf(sel.value) === -1 && productById(sel.value)) {
          picked.push(sel.value);
        }
      });
      if (picked.length < 2) {
        var hint = el('duel-hint');
        if (hint) {
          hint.innerHTML = '<p style="color:#b3261e;font-weight:700;">⚠️ Escolha pelo menos 2 celulares diferentes nos seletores acima para comparar.</p>';
          hint.hidden = false;
        }
        return;
      }
      state.cat = 'celulares';
      state.selected = picked;
      syncUrlWithState();
      renderAll();
      fetchLivePrices();
      scrollToDuel();
    });
  }

  var diffCb = el('duel-only-diff');
  if (diffCb) {
    diffCb.addEventListener('change', function (e) {
      state.onlyDiff = !!e.target.checked;
      renderDuel();
    });
  }

  var modal = el('spec-modal');
  if (modal) {
    modal.addEventListener('click', function (ev) {
      if (ev.target && (ev.target.getAttribute('data-close-modal') === 'true' || ev.target.id === 'spec-modal-close')) {
        closeSpecModal();
      }
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && !modal.hidden) closeSpecModal();
    });
  }

  var tray = el('compare-tray');
  if (tray) {
    tray.addEventListener('click', function (ev) {
      var rm = ev.target && ev.target.closest ? ev.target.closest('[data-tray-remove]') : null;
      if (rm) {
        toggleSelect(rm.getAttribute('data-tray-remove'));
      }
    });
  }
  var trayGo = el('tray-go-duel');
  if (trayGo) trayGo.addEventListener('click', scrollToDuel);
  var trayClear = el('tray-clear');
  if (trayClear) {
    trayClear.addEventListener('click', function () {
      state.selected = [];
      syncUrlWithState();
      renderAll();
    });
  }
}

function hydrateFromUrl() {
  if (typeof window === 'undefined' || !window.location) return false;
  try {
    var params = new URLSearchParams(window.location.search);
    var catParam = params.get('cat');
    var idsParam = params.get('ids');
    var validCats = CATEGORIES.map(function (c) { return c.id; });
    if (catParam && validCats.indexOf(catParam) !== -1) {
      state.cat = catParam;
    }
    if (idsParam) {
      var ids = idsParam.split(',').map(function (s) { return s.trim(); }).filter(function (id) {
        var p = productById(id);
        return p && p.cat === state.cat;
      });
      if (ids.length > 0) {
        state.selected = ids.slice(0, 3);
        return ids.length >= 2;
      }
    }
  } catch (e) {}
  return false;
}

function renderAll() {
  renderTabs();
  populateQuickDuelSelectors();
  syncQuickDuelFromState();
  renderProfiles();
  renderProducts();
  renderDuel();
  renderCompareTray();
}

function switchCategory(cat) {
  state.cat = cat;
  state.selected = [];
  state.onlyDiff = false;
  var diffCb = el('duel-only-diff');
  if (diffCb) diffCb.checked = false;
  syncUrlWithState();
  renderAll();
  fetchLivePrices();
}

function init() {
  document.querySelectorAll('.tab').forEach(function (t) {
    t.addEventListener('click', function () { switchCategory(t.dataset.cat); });
  });
  var copyBtn = el('copy-summary');
  if (copyBtn) copyBtn.addEventListener('click', copySummary);
  var linkBtn = el('copy-link');
  if (linkBtn) linkBtn.addEventListener('click', copyDuelLink);
  var clearBtn = el('clear-duel');
  if (clearBtn) {
    clearBtn.addEventListener('click', function () {
      state.selected = [];
      syncUrlWithState();
      renderAll();
    });
  }
  var qBack = el('quiz-back'); if (qBack) qBack.addEventListener('click', quizBack);
  var qRestart = el('quiz-restart'); if (qRestart) qRestart.addEventListener('click', quizRestart);

  bindPhoneTools();
  var openedDuel = hydrateFromUrl();
  hydrateLiveFromMonitor();
  initWishlist();
  renderAll();
  renderQuizCats();
  initTvSize();
  fetchLivePrices();
  if (openedDuel) {
    setTimeout(scrollToDuel, 150);
  }
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
}

/* Exporta funções puras para testes em Node */
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    CATEGORIES: CATEGORIES,
    PRODUCTS: PRODUCTS,
    SPEC_ROWS: SPEC_ROWS,
    PROFILES: PROFILES,
    QUIZ: QUIZ,
    computePhoneScores: computePhoneScores,
    computeTvScores: computeTvScores,
    TVS_CATALOG: TVS_CATALOG,
    computeAirFryerScores: computeAirFryerScores,
    AIRFRYERS_CATALOG: AIRFRYERS_CATALOG,
    computeNotebookScores: computeNotebookScores,
    NOTEBOOKS_CATALOG: NOTEBOOKS_CATALOG,
    filterPhones: filterPhones,
    formatBRL: formatBRL,
    fmtScore: fmtScore,
    productById: productById,
    productsOf: productsOf,
    rowValue: rowValue,
    computeWinners: computeWinners,
    computeVerdict: computeVerdict,
    buildSummary: buildSummary,
    scoreQuiz: scoreQuiz,
    calcInstallment: calcInstallment,
    TV_SIZES: TV_SIZES,
    tvIdealDistanceM: tvIdealDistanceM,
    tvDistanceRangeM: tvDistanceRangeM,
    tvDimensions: tvDimensions,
    tvIdealSizeIn: tvIdealSizeIn,
    tvNearestSize: tvNearestSize,
    tvSizeResultHtmlFor: tvSizeResultHtmlFor,
    installmentWidgetHtml: installmentWidgetHtml,
    recalcInstallmentWidget: recalcInstallmentWidget,
    bindInstallmentContainer: bindInstallmentContainer,
    WISHLIST_KEY: WISHLIST_KEY,
    wishlistFromJson: wishlistFromJson,
    wishlistToJson: wishlistToJson,
    wishlistStatus: wishlistStatus,
    wishlistToggle: wishlistToggle,
    wishlistSetTarget: wishlistSetTarget,
    wishlistStatusLine: wishlistStatusLine,
    wishlistItemHtml: wishlistItemHtml,
    wishlistListHtml: wishlistListHtml,
    loadWishlist: loadWishlist,
    saveWishlist: saveWishlist,
    renderWishlist: renderWishlist,
    toggleWishlist: toggleWishlist,
    initWishlist: initWishlist,
    nameTokens: nameTokens,
    matchOffer: matchOffer
  };
}
