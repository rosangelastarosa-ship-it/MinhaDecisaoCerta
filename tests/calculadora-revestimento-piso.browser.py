# Requer Playwright e Chromium; servidor estático em localhost:8765.
from playwright.sync_api import sync_playwright
from pathlib import Path
import os
URL=os.environ.get('MDC_TEST_URL','http://127.0.0.1:8765/calculadora-revestimento-piso.html')
OUT=Path('/tmp/mdc-floor-tests')
OUT.mkdir(exist_ok=True)
def money_str(page,id,amount):
    assert amount in page.locator('#'+id).inner_text().replace('\xa0',' '), (id,page.locator('#'+id).inner_text())
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),headless=True,args=['--no-sandbox'])
    context=browser.new_context(viewport={'width':1280,'height':900},accept_downloads=True)
    # Do not send live network requests during test.
    context.route('**/*', lambda route: route.continue_() if route.request.url.startswith('http://127.0.0.1:8765') else route.abort())
    page=context.new_page()
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.goto(URL)
    money_str(page,'out-custo-total','1.655,00')
    assert page.locator('#comp-tbody tr').count()==7
    page.screenshot(path=str(OUT/'desktop.png'),full_page=True)
    page.locator('#add-room').click()
    page.locator('#room-w-2').fill('3');page.locator('#room-l-2').fill('2')
    page.locator('#rodape-ativo').check()
    page.locator('#portas-1').fill('0,80');page.locator('#room-d-2').fill('1')
    page.locator('#rodape-preco').fill('10')
    page.locator('#orcamento').fill('2.000');page.locator('#tradicional').fill('3.500')
    assert page.locator('#save-budget').is_disabled()
    page.locator('button[type=submit]').click()
    money_str(page,'out-area','26,00');money_str(page,'out-custo-total','2.487,00');money_str(page,'out-rodape','26,2 m')
    assert '487,00' in page.locator('#budget-result').inner_text()
    assert '1.013,00' in page.locator('#saving-result').inner_text()
    assert page.locator('#comp-tbody tr').count()==8
    # Show the updated selected row with same total.
    assert '2.487,00' in page.locator('#comp-tbody tr.selected').inner_text()
    page.locator('#save-budget').click()
    page.reload()
    money_str(page,'out-custo-total','1.655,00')
    page.locator('#restore-budget').click()
    money_str(page,'out-custo-total','2.487,00')
    assert page.locator('[data-room]').count()==2
    # Remove room and verify dirty handling, then restore.
    page.locator('[data-remove]').click();assert page.locator('#download-pdf').is_disabled()
    page.locator('#restore-budget').click()
    with page.expect_download() as d:
        page.locator('#download-pdf').click()
    d.value.save_as(str(OUT/'orcamento.pdf'))
    assert d.value.suggested_filename=='orcamento-revestimento-MDC.pdf'
    # WhatsApp opens an encoded URL only; protect test against external request.
    page.evaluate("window.open=(url)=>{window.testWhatsapp=url}")
    page.locator('#share-whatsapp').click()
    assert page.evaluate("decodeURIComponent(window.testWhatsapp)").startswith('https://wa.me/?text=')
    assert '2.487,00' in page.evaluate("decodeURIComponent(window.testWhatsapp)")
    page.locator('#preco-emb').fill('150')
    page.locator('button[type=submit]').click()
    money_str(page,'out-custo-total','3.162,00')
    page.locator('#tipo-revestimento').select_option('tinta_epoxi')
    page.locator('#tipo-revestimento').select_option('vinilico_auto')
    assert page.locator('#preco-emb').input_value()=='150'
    money_str(page,'out-custo-total','3.162,00')
    # Analytics must not fire without consent; mock config only.
    page.evaluate("window.events=[];window.gtag=(...args)=>window.events.push(args)")
    page.locator('button[type=submit]').click()
    assert page.evaluate('window.events.length')==0
    page.evaluate('window.mdcAnalyticsConsent=true')
    page.locator('button[type=submit]').click()
    assert page.evaluate('window.events[0][1]')=='calculator_complete'
    with page.expect_download() as d2: page.locator('#download-pdf').click()
    assert page.evaluate('window.events[1][1]')=='budget_pdf_download'
    # Invalid current inputs never export stale results.
    page.locator('#rendimento-emb').fill('0')
    page.locator('button[type=submit]').click()
    assert page.locator('#piso-error').is_visible() and page.locator('#download-pdf').is_disabled()
    page.locator('#restore-budget').click()
    money_str(page,'out-custo-total','2.487,00')
    page.locator('#clear-budget').click()
    page.locator('#restore-budget').click()
    assert 'Nenhum orçamento' in page.locator('#storage-status').inner_text()
    # Phone widths and desktop: table may scroll internally but whole page must not.
    for width in [320,375,390,768,1280]:
        page.set_viewport_size({'width':width,'height':844})
        dims=page.evaluate("({viewport:window.innerWidth,doc:document.documentElement.scrollWidth,table:document.getElementById('comparison').scrollWidth,tableWidth:document.getElementById('comparison').clientWidth})")
        print(width,dims)
        assert dims['doc']<=dims['viewport']+1, dims
        if width<=768: assert dims['table']>dims['tableWidth']
        if width==390:
            page.screenshot(path=str(OUT/'mobile.png'),full_page=True)
            page.locator('#comparison').focus()
            assert page.evaluate("document.activeElement.id")=='comparison'
            page.locator('#comparison').evaluate('(el)=>el.scrollLeft=el.scrollWidth')
            assert page.locator('#comparison').evaluate('(el)=>el.scrollLeft')>0
    assert not errors,errors
    print('PASS: fluxo desktop e celular, cálculo, comparação, exportação, armazenamento, consentimento, validação, rolagem e ausência de erros JS')
    browser.close()
