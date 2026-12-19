# Minha Decisão Certa — relatório de revisão da calculadora de piso
Data: 19/12/2026. URL canônica preservada: https://www.minhadecisaocerta.com.br/calculadora-revestimento-piso

## Escopo
Preservados cabeçalho, identidade visual, página, URL limpa, links editoriais, sete tipos de revestimento, exemplos originais e cálculo de área, perda, embalagens, material e mão de obra. Não houve migração de URL, reconstrução do site, alteração de CSS compartilhado ou produção. A propriedade FAQPage foi removida do JSON-LD desta página porque as perguntas não estavam visíveis no conteúdo (WebApplication e BreadcrumbList continuam). Nenhuma dependência, API ou tag de terceiros foi introduzida.

## Implementação
- Orçamento opcional: saldo ou diferença em reais.
- Até 20 cômodos retangulares com o mesmo revestimento; soma das áreas antes de arredondar embalagens para cima.
- Rodapés opcionais: soma de perímetros menos soma das larguras de portas, custo por metro linear incluindo material e instalação; perdas do piso não incidem sobre o rodapé.
- PDF A4 pesquisável, em português, gerado localmente e baixado diretamente com cores e nome da marca; breakdown por cômodo, premissas, valores, orçamento, comparação e data.
- Compartilhamento por WhatsApp abre uma mensagem preenchida, sem envio automático.
- Salvar/carregar/apagar explicitamente o orçamento no armazenamento local do navegador; sem cadastro nem servidor.
- Guias por revestimento selecionado. Registro de ofertas preparado para exibir somente links de afiliado existentes e verificados, com marcação sponsored e botão de consulta. Não foi localizado link de afiliado correspondente a pisos nos cinco artigos, na central, em links.csv ou shopee_produtos.json. Nenhum botão de compra fictício foi apresentado; preencher OFFERS no JS após receber e validar os links reais.
- Comparação automática das sete alternativas usando a mesma área, perda e custo opcional de rodapés; o usuário informa o orçamento TOTAL da reforma tradicional no mesmo escopo. Exibe economia ou custo extra em reais e percentual, sem inventar orçamento comparador. Cada alternativa pode ser editada pelo seletor e seus dados permanecem no estado da sessão; salvamento explícito preserva as edições.
- Entradas inválidas/alteradas bloqueiam exportação, gravação ou compartilhamento do resultado antigo. Cálculos exatos com unidades inteiras, BigInt e centavos; arredondamento de subtotais ao centavo e divisão de embalagens para cima.
- GA4: não encontrada configuração na página, index.html, ferramentas.html, app.js ou scripts comuns auditados. Ganchos preparados para calculator_complete, budget_pdf_download e affiliate_click; somente executam com função gtag e window.mdcAnalyticsConsent === true. Caso se instale GA4, a camada de consentimento deve atualizar essa flag conforme a escolha do visitante. Não envia preços, medidas nem dados pessoais, não duplica tag e não simula eventos reais.
- Acessibilidade: labels e fieldsets, controles semânticos, mensagens de erro por role=alert, status, foco visível, tabela com cabeçalhos e região rolável focável, estado textual além de cores. CSS escopado / responsivo; revisar em navegadores reais.
- SEO: a URL já consta exatamente uma vez no sitemap.xml; todos os cinco artigos, a central Reforma Inteligente e a Central de Ferramentas já contêm links HTML para ela. Nenhuma edição necessária nesses arquivos.

## Origem da referência de 19/12/2026
Os números a seguir vieram do commit original 7ef439a1304c09f982a068a650495554b6447bc4, não de novas cotações. O código original não fornecia fontes por SKU, loja, condição, comprovante da mão de obra ou links das ofertas. Agora são rotulados como exemplos editáveis, não como médias verificadas.

| Exemplo legado | Cobertura da embalagem (m²) | Preço/cx (R$) | Instalação/m² (R$) |
|---|---:|---:|---:|
| Vinílico autocolante | 2,00 | 105,00 | 25,00 |
| Vinílico click | 2,78 | 550,00 | 45,00 |
| Tinta epóxi | 22,00 | 240,00 | 30,00 |
| Cimento queimado | 8,00 | 190,00 | 65,00 |
| Granito líquido | 5,00 | 480,00 | 110,00 |
| Porcelanato líquido | 5,00 | 450,00 | 110,00 |
| Porcelanato acetinado | 2,20 | 195,00 | 95,00 |

Referências editoriais internas: artigo-quanto-custa-reformar-piso-20m2 (faixas de planejamento diferentes dos valores exatos da calculadora); artigo-piso-vinilico-autocolante-e-bom (Tarkett e Eucafloor); artigo-7-maneiras-renovar-piso-sem-quebrar-ceramica (Suvinil, Coral e outros). Esses artigos declaram consulta de 19/12/2026, porém não apresentam evidências suficientes dos preços exatos adotados no JS.

Fontes técnicas encontradas em consulta pública de 19/12/2026:
- [Ficha Tarkett Linha Tech](https://consolidado.tarkett.com.br/images/arquivos/FICHA%20TECNICA%20-%20LINHA%20TECH__17134386459591.pdf): registra caixa de 2,78 m² para uma versão do produto; [coleção Essence Tech atual](https://tarkett.com.br/categoria/piso-vinilico-spc/linha-tech?collection=linha-tech-essence) informa 2,77 m². Confirmar SKU e ficha do fabricante.
- [Suvinil Super Epóxi](https://loja.suvinil.com.br/produto/esmalte-suvinil-super-epoxi?color=RM181): cobertura depende da quantidade e das demãos; exemplo de 22 m² não comprovado para um SKU.
- Não houve validação documental de todos os rendimentos, preços ou mão de obra de dezembro. Substituir por dados da embalagem e orçamentos reais; não divulgar exemplos como preço da loja. A comparação não constitui orientação sobre compatibilidade técnica.

## Resultados verificáveis
1. `node --test tests/calculadora-revestimento-piso.test.js`: 11/11 testes passaram, cobrindo cálculo original, múltiplos cômodos, portas/rodapés, zero, decimal brasileiro, arredondamento preciso, entradas inválidas, economia, WhatsApp e estrutura PDF multipágina.
2. Exemplo original: 20 m²; 22 m² com 10%; 11 embalagens; material R$ 1.155; instalação R$ 500; total R$ 1.655; R$ 82,75/m².
3. Exemplo de teste (não cotação de mercado): 4×5 m + 3×2 m, 10% perda, cobertura 2 m², preço R$105/emb., instalação R$25/m²; 15 embalagens, 26,2 m de rodapé líquido (portas 0,8 m + 1 m), a R$10/m: total R$2.487. Orçamento disponível R$2.000: excede R$487. Tradicional informado R$3.500: economia R$1.013 (28,94%).
4. PDF aberto por pdfinfo e pdftotext, texto e valores conferidos; versões A4 de uma e duas páginas legíveis.
5. Auditoria estática passou: URL canônica, sitemap único, cinco artigos e dois hubs vinculados, 51 IDs únicos, 11 labels associados, JSON-LD parseado.
6. Teste integrado Playwright preparado em tests/calculadora-revestimento-piso.browser.py. O ambiente de execução não disponibilizou binário Chromium utilizável. Portanto, a responsividade visual, cliques reais, localStorage no navegador e evento GA4 real ainda precisam de verificação em prévia. A lógica e CSS foram implementados, mas não alegamos aprovação do fluxo de navegador nem Core Web Vitals de campo.

## Prévia e publicação
Revisar a branch de trabalho, sem merge em main, e acessar a prévia Vercel se a integração a gerar. Para testar localmente: na raiz do repositório, execute `python -m http.server 8765`, instale Playwright/Chromium se necessário e execute `python tests/calculadora-revestimento-piso.browser.py` (CHROMIUM_PATH é opcional). O HTML mantém cleanUrls na Vercel. Execute os testes Node. Validar em celular/desktop as larguras 320, 375, 390, 768 e 1280 px, salvamento, restauração, exclusão, PDF, navegação por teclado e comparação. Testar preview antes de aprovar merge. A produção só deve ser publicada mediante aprovação expressa.

Se necessário, descartar a branch sem realizar merge. Se uma publicação futura precisar ser revertida, reverta o commit dessa branch.

## Pendências comerciais
Receber links de afiliados reais de produtos de piso para validação, inclusão e teste. Ativar GA4 apenas se houver ID de medição e consentimento configurado. Atualizar presets com comprovantes específicos de produto e instalação se a proprietária desejar uma referência de mercado real.
