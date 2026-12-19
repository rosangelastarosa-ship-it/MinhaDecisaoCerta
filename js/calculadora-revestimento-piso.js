/* Minha Decisão Certa — calculadora de revestimento, sem dependências. */
'use strict';
const PisoMDC = (() => {
  // Valores legados de 19/12/2026: cenários ilustrativos, não ofertas nem
  // médias verificadas. Não adicionar novos valores sem evidência.
  const PRESETS = Object.freeze({
    vinilico_auto: { label: 'Piso vinílico autocolante', values: ['2,00','105,00','25,00'], link: '/artigo-piso-vinilico-autocolante-e-bom' },
    vinilico_click: { label: 'Piso vinílico click (SPC)', values: ['2,78','550,00','45,00'], link: '/artigo-piso-vinilico-autocolante-e-bom' },
    tinta_epoxi: { label: 'Tinta epóxi para piso', values: ['22,00','240,00','30,00'], link: '/artigo-7-maneiras-renovar-piso-sem-quebrar-ceramica' },
    cimento_queimado: { label: 'Cimento queimado para piso', values: ['8,00','190,00','65,00'], link: '/artigo-7-maneiras-renovar-piso-sem-quebrar-ceramica' },
    granito_liquido: { label: 'Granito líquido (resina + quartzo)', values: ['5,00','480,00','110,00'], link: '/artigo-granito-liquido-para-piso-vale-a-pena' },
    porcelanato_liquido: { label: 'Porcelanato líquido (autonivelante)', values: ['5,00','450,00','110,00'], link: '/artigo-granito-liquido-ou-porcelanato-liquido' },
    porcelanato_acetinado: { label: 'Porcelanato acetinado (piso sobre piso)', values: ['2,20','195,00','95,00'], link: '/artigo-quanto-custa-reformar-piso-20m2' }
  });
  // Registrar somente links existentes, com produto/loja e verificação real.
  // Nenhum link de afiliado para pisos foi localizado no catálogo examinado.
  const OFFERS = Object.freeze({});
  const URL = 'https://www.minhadecisaocerta.com.br/calculadora-revestimento-piso';
  const KEY = 'mdc-orcamento-piso-v1';
  const fmt = new Intl.NumberFormat('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2});
  const brl = new Intl.NumberFormat('pt-BR', {style: 'currency', currency: 'BRL'});
  const number = (n) => fmt.format(n);
  const money = cents => brl.format(Number(cents) / 100);
  const ceil = (n,d) => (n+d-1n)/d;
  const round = (n,d) => (n+d/2n)/d;
  const safeMoney = n => {
    if (n > BigInt(Number.MAX_SAFE_INTEGER)) throw new Error('Custo muito alto. Verifique as entradas.');
    return n;
  };

  // Decimal brasileiro com até scale casas; aceita ponto decimal não ambíguo
  // e agrupamento regular de milhares (1.234,56). Rejeita notação científica.
  function decimal(raw, scale, field, {optional = false, min = 0n, max = 100000000n} = {}) {
    if (typeof raw !== 'string' || raw.length > 35) throw new Error(field + ': valor inválido.');
    let s = raw.trim();
    if (!s && optional) return null;
    if (!s) throw new Error(field + ': informe um valor.');
    if (s.includes(',')) {
      if (!/^(?:\d+|\d{1,3}(?:\.\d{3})+),\d+$/.test(s)) throw new Error(field + ': use um número válido.');
      s = s.replace(/\./g,'').replace(',','.');
    } else if (/^\d{1,3}(?:\.\d{3})+$/.test(s)) {
      s = s.replace(/\./g,'');
    }
    if (!/^\d+(?:\.\d+)?$/.test(s)) throw new Error(field + ': use um número positivo ou zero.');
    const [whole, fraction = ''] = s.split('.');
    if (fraction.length > scale) throw new Error(field + ': use até ' + scale + ' casas decimais.');
    const n = BigInt(whole) * 10n ** BigInt(scale) + BigInt(fraction.padEnd(scale,'0') || '0');
    if (n < min || n > max) throw new Error(field + ': valor fora do limite permitido.');
    return n;
  }

  function geometry(rooms, rodape) {
    if (!Array.isArray(rooms) || rooms.length < 1 || rooms.length > 20) throw new Error('Informe de 1 a 20 cômodos.');
    let area = 0n, length = 0n;
    const details = rooms.map((r,i) => {
      const w = decimal(r.width,3,'Largura do cômodo '+(i+1),{min:1n,max:100000n});
      const l = decimal(r.length,3,'Comprimento do cômodo '+(i+1),{min:1n,max:100000n});
      const perimeter = 2n*(w+l);
      const doors = rodape ? decimal(r.doors ?? '0',3,'Portas do cômodo '+(i+1),{max:perimeter}) : 0n;
      const net = rodape ? perimeter-doors : 0n;
      area += w*l; length += net;
      return {w,l,area:w*l,doors,net};
    });
    return {area,length,details};
  }

  function costs(g, loss, values, rodapeCost) {
    const yieldM = decimal(values[0],3,'Rendimento',{min:1n,max:100000000n});
    const price = decimal(values[1],2,'Preço por embalagem');
    const installRate = decimal(values[2],2,'Instalação / preparo');
    const areaLoss = g.area*(10000n+loss);
    const packages = ceil(areaLoss, yieldM*10000000n);
    const material = safeMoney(packages*price);
    const installation = round(g.area*installRate,1000000n);
    const skirting = round(g.length*rodapeCost,1000n);
    const total = safeMoney(material+installation+skirting);
    const unit = safeMoney(round(total*1000000n,g.area));
    return {areaLoss,packages,material,installation,skirting,total,unit,yieldM,price,installRate};
  }
  function evaluate(data) {
    if (!Object.hasOwn(PRESETS,data.type)) throw new Error('Selecione um revestimento válido.');
    const g = geometry(data.rooms,data.rodape);
    const loss = decimal(data.loss,2,'Margem de desperdício',{max:5000n});
    const rodapePrice = data.rodape ? decimal(data.rodapePrice,2,'Preço por metro de rodapé') : 0n;
    const budget = decimal(data.budget,2,'Orçamento disponível',{optional:true});
    const traditional = decimal(data.traditional,2,'Orçamento da reforma tradicional',{optional:true,min:1n});
    const selected = costs(g,loss,data.values,rodapePrice);
    return {g,loss,rodapePrice,budget,traditional,selected,type:data.type,rodape:data.rodape};
  }
  function savings(base,total) {
    if (base === null || base <= 0n) return null;
    return {diff:base-total,pct:Number(base-total)/Number(base)*100};
  }
  function savingText(base,total) {
    const s = savings(base,total);
    if (!s) return 'Informe o orçamento tradicional';
    if (s.diff === 0n) return 'Mesmo custo (0,00%)';
    return money(s.diff < 0n ? -s.diff : s.diff) + ' (' + number(Math.abs(s.pct)) + '%) ' +
      (s.diff > 0n ? 'de economia' : 'a mais');
  }
  function budgetText(result) {
    if (result.budget === null) return '';
    const diff = result.budget-result.selected.total;
    return diff >= 0n ? 'Dentro do orçamento — saldo de '+money(diff) :
      'Acima do orçamento — excede em '+money(-diff);
  }
  const areaText = v => number(Number(v)/1e6)+' m²';
  const metres = v => new Intl.NumberFormat('pt-BR',{maximumFractionDigits:3}).format(Number(v)/1000)+' m';
  const coverText = v => new Intl.NumberFormat('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:3}).format(Number(v)/1000)+' m²';

  function reportLines(r) {
    const s = r.selected;
    const lines = [
      'Data de geração: '+new Intl.DateTimeFormat('pt-BR').format(new Date()),
      'Revestimento: '+PRESETS[r.type].label,
      'Área total: '+areaText(r.g.area),
      ...r.g.details.map((room,i)=>'Cômodo '+(i+1)+': '+metres(room.w)+' x '+metres(room.l)+' = '+areaText(room.area)+
        (r.rodape ? ' | portas '+metres(room.doors)+' | rodapé '+metres(room.net) : '')),
      'Margem de perda: '+number(Number(r.loss)/100)+'%',
      'Material necessário: '+number(Number(s.areaLoss)/1e10)+' m²',
      'Rendimento final por embalagem: '+coverText(s.yieldM),
      'Embalagens necessárias: '+s.packages,
      'Preço por embalagem: '+money(s.price),
      'Material: '+money(s.material),
      'Instalação/preparo: '+money(s.installRate)+' / m² | subtotal '+money(s.installation),
      ...(r.rodape ? ['Rodapé líquido: '+metres(r.g.length)+' | '+money(r.rodapePrice)+' / m | subtotal '+money(s.skirting)] : ['Rodapés: não incluídos']),
      'TOTAL ESTIMADO: '+money(s.total),
      'Custo final por m²: '+money(s.unit),
      ...(r.budget!==null?['Orçamento disponível: '+money(r.budget),budgetText(r)]:[]),
      ...(r.traditional!==null?['Reforma tradicional (valor informado): '+money(r.traditional),savingText(r.traditional,s.total)]:[]),
      'Estimativa baseada nos dados informados ou exemplos editáveis; não é uma cotação.',
      'Confirme rendimento, preço, frete, preparo e compatibilidade com o fabricante.',
      URL
    ];
    return lines;
  }

  // PDF leve, A4, texto pesquisável, sem bibliotecas ou serviços externos.
  // WinAnsi atende português; caracteres fora do repertório são substituídos.
  function pdfString(s) {
    return [...s.replace(/[–—]/g,'-').replace(/\u00a0/g,' ')].map(ch=>{
      const n=ch.charCodeAt(0);
      if (n===40||n===41||n===92) return '\\'+ch;
      if (n>=32&&n<=126) return ch;
      if (n>=160&&n<=255) return '\\'+n.toString(8).padStart(3,'0');
      return '?';
    }).join('');
  }
  function wrapLines(lines) {
    return lines.flatMap(line=>{
      const chunks=[]; let current='';
      for (const word of line.split(' ')) {
        if (current && (current+' '+word).length>82) { chunks.push(current); current=''; }
        current+=(current?' ':'')+word;
      }
      if(current) chunks.push(current);
      return chunks;
    });
  }
  function makePDF(r) {
    const lines=wrapLines(reportLines(r));
    const pageLines=36;
    const pages=[];
    for(let i=0;i<lines.length;i+=pageLines) pages.push(lines.slice(i,i+pageLines));
    const objects=[null,'<< /Type /Catalog /Pages 2 0 R >>','', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'];
    const refs=[];
    pages.forEach((page,index)=>{
      const id=objects.length; refs.push(id+' 0 R');
      const title=(font,size,x,y,str)=>'BT /'+font+' '+size+' Tf 1 0 0 1 '+x+' '+y+' Tm ('+pdfString(str)+') Tj ET\n';
      let stream='0.06 0.09 0.16 rg 0 752 595 90 re f\n0.95 0.72 0.02 rg 0 748 595 4 re f\n1 1 1 rg\n';
      stream+=title('F2',20,36,803,'Minha Decisão Certa');
      stream+=title('F1',13,36,775,'Orçamento de revestimento de piso');
      stream+='0.06 0.09 0.16 rg\n';
      let y=718;
      page.forEach(line=>{
        const prominent=line.startsWith('TOTAL ESTIMADO');
        stream+=title(prominent?'F2':'F1',prominent?13:10.5,36,y,line);
        y-=18;
      });
      stream+='0.35 0.41 0.49 rg\n'+title('F1',9,36,30,'Minha Decisão Certa | Página '+(index+1)+' de '+pages.length);
      objects.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents '+(id+1)+' 0 R >>');
      objects.push('<< /Length '+stream.length+' >>\nstream\n'+stream+'endstream');
    });
    objects[2]='<< /Type /Pages /Kids ['+refs.join(' ')+'] /Count '+refs.length+' >>';
    let pdf='%PDF-1.4\n', offsets=[0];
    for(let i=1;i<objects.length;i++){
      offsets[i]=pdf.length; pdf+=i+' 0 obj\n'+objects[i]+'\nendobj\n';
    }
    const xref=pdf.length;
    pdf+='xref\n0 '+objects.length+'\n0000000000 65535 f \n';
    offsets.slice(1).forEach(o=>{pdf+=String(o).padStart(10,'0')+' 00000 n \n';});
    pdf+='trailer\n<< /Size '+objects.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n';
    return pdf;
  }
  function buildWhatsApp(r) {
    const lines=['Minha Decisão Certa — orçamento estimado',PRESETS[r.type].label,'Área: '+areaText(r.g.area),
      'Embalagens: '+r.selected.packages,'Total: '+money(r.selected.total),'Custo/m²: '+money(r.selected.unit),
      ...(r.rodape?['Rodapé: '+metres(r.g.length)+' | '+money(r.selected.skirting)]:[]),
      ...(r.budget!==null?[budgetText(r)]:[]),
      ...(r.traditional!==null?[savingText(r.traditional,r.selected.total)+' vs. reforma tradicional']:[]),
      'Estimativa, confirme os valores antes de comprar.',URL];
    return 'https://wa.me/?text='+encodeURIComponent(lines.join('\n'));
  }

  function mount(doc) {
    const $=id=>doc.getElementById(id);
    const form=$('piso-form'); if(!form) return;
    const roomWrap=$('rooms'), selection=$('tipo-revestimento');
    const valueIds=['rendimento-emb','preco-emb','custo-instalacao'];
    const edits={}; let active=selection.value, nextId=2, current=null;
    const actionIds=['download-pdf','share-whatsapp','save-budget'];
    const out=(id,value)=>{$(id).textContent=value;};
    function track(event, extra={}) {
      // Só envia eventos se a futura integração GA4 sinalizar
      // explicitamente consentimento analítico. Não carrega nenhuma tag.
      if (window.mdcAnalyticsConsent === true && typeof window.gtag==='function') {
        try { window.gtag('event',event,{calculator:'revestimento_piso',revestimento:active,...extra}); } catch (_) { /* não bloqueia cálculo */ }
      }
    }
    function roomData() {
      return [...roomWrap.querySelectorAll('[data-room]')].map(el=>({
        width:el.querySelector('[data-field="width"]').value,
        length:el.querySelector('[data-field="length"]').value,
        doors:el.querySelector('[data-field="doors"]').value
      }));
    }
    function currentValues(){return valueIds.map(id=>$(id).value);}
    function setValues(values){valueIds.forEach((id,i)=>{$(id).value=values[i];});}
    function state(){
      return {version:1,type:selection.value,rooms:roomData(),loss:$('margem-perda').value,
        values:currentValues(),rodape:$('rodape-ativo').checked,rodapePrice:$('rodape-preco').value,
        budget:$('orcamento').value,traditional:$('tradicional').value,edits:{...edits}};
    }
    function toggleRodape(){
      const enable=$('rodape-ativo').checked;
      $('rodape-config').hidden=!enable;
      roomWrap.querySelectorAll('.door-fields').forEach(el=>{el.hidden=!enable;});
    }
    function relabel(){
      [...roomWrap.querySelectorAll('[data-room]')].forEach((el,i)=>{
        el.querySelector('legend').textContent='Cômodo '+(i+1);
        const remove=el.querySelector('[data-remove]');
        if(remove) remove.setAttribute('aria-label','Remover cômodo '+(i+1));
      });
      $('add-room').disabled=roomWrap.children.length>=20;
    }
    function dirty(){
      current=null;
      actionIds.forEach(id=>{$(id).disabled=true;});
      $('results').hidden=true; $('budget-result').hidden=true; $('saving-result').hidden=true;
      $('comparison').hidden=true; out('comp-area-label','—');
      $('piso-error').style.display='none';
      out('calc-status','Dados alterados. Calcule para atualizar os resultados.');
    }
    function addRoom(data={width:'',length:'',doors:'0'},focus=true){
      if(roomWrap.children.length>=20) return;
      const k=nextId++;
      const field=doc.createElement('fieldset'); field.className='room-card';field.dataset.room=k;
      field.innerHTML='<legend>Cômodo</legend><div class="field-row">'+
        '<div class="field-group"><label for="room-w-'+k+'">Largura (m)</label><input id="room-w-'+k+'" type="text" inputmode="decimal" data-field="width" required></div>'+
        '<div class="field-group"><label for="room-l-'+k+'">Comprimento (m)</label><input id="room-l-'+k+'" type="text" inputmode="decimal" data-field="length" required></div></div>'+
        '<div class="field-group door-fields"><label for="room-d-'+k+'">Soma das larguras das portas (m)</label><input id="room-d-'+k+'" type="text" inputmode="decimal" data-field="doors"><small>Desconte apenas a abertura sem rodapé.</small></div>'+
        '<button type="button" class="secondary-btn" data-remove>Remover cômodo</button>';
      roomWrap.append(field);
      ['width','length','doors'].forEach(name=>{field.querySelector('[data-field="'+name+'"]').value=data[name];});
      field.querySelector('[data-remove]').addEventListener('click',()=>{field.remove();relabel();dirty();$('add-room').focus();});
      toggleRodape();relabel(); if(focus){dirty();field.querySelector('input').focus();}
    }
    function related() {
      const p=PRESETS[active]; $('related-guide').href=p.link;
      out('related-description',p.label+' — consulte o guia para conferir características e cuidados antes da compra.');
      const box=$('related-offers');box.replaceChildren();
      const offers=(OFFERS[active]||[]).filter(o=>o.verifiedOn && o.product && o.store && /^https:\/\//.test(o.url));
      $('offers-note').hidden=offers.length>0;
      offers.forEach(o=>{
        const item=doc.createElement('p'), a=doc.createElement('a');a.className='guide-link-btn';
        a.href=o.url;a.rel='sponsored noopener noreferrer';a.target='_blank';
        a.textContent='Consultar preço na '+o.store+' — '+o.product;
        a.addEventListener('click',()=>track('affiliate_click',{store:o.store}));
        item.append(a);box.append(item);
      });
    }
    function cell(row,text,heading=false) {
      const td=doc.createElement(heading?'th':'td'); if(heading) td.scope='row';
      td.textContent=text;row.append(td);return td;
    }
    function renderCompare(r) {
      const body=$('comp-tbody');body.replaceChildren();
      if(r.traditional!==null) {
        const row=doc.createElement('tr');cell(row,'Reforma tradicional (orçamento informado)');
        ['—','—',money(r.traditional)+' ('+money(round(r.traditional*1000000n,r.g.area))+'/m²)','Base de comparação','—'].forEach(t=>cell(row,t));
        body.append(row);
      }
      Object.entries(PRESETS).forEach(([key,p])=>{
        const row=doc.createElement('tr');if(key===active)row.className='selected';
        const label=cell(row,p.label+(key===active?' (selecionado)':''));
        const note=doc.createElement('small');
        note.textContent=key===active||edits[key]?'Dados editáveis (confira antes de comprar)':'Exemplo original, não cotação';
        label.append(note);
        try{
          const alt=key===active?r.selected:costs(r.g,r.loss,edits[key]||p.values,r.rodapePrice);
          cell(row,coverText(alt.yieldM));cell(row,String(alt.packages)+' un.');
          cell(row,money(alt.total)+' ('+money(alt.unit)+'/m²)');
          cell(row,savingText(r.traditional,alt.total));
        }catch(_){['—','—','Preencha dados válidos','—'].forEach(t=>cell(row,t));}
        const a=doc.createElement('a');a.href=p.link;a.textContent='Ler guia →';a.style.color='#1e40af';
        cell(row,'').append(a);body.append(row);
      });
    }
    function calculate(userAction=false) {
      $('piso-error').style.display='none';
      try {
        const data=state(), r=evaluate(data), s=r.selected;
        edits[active]=data.values;
        current=r;
        out('out-area',areaText(r.g.area));out('out-area-perda',number(Number(s.areaLoss)/1e10)+' m² (+'+number(Number(r.loss)/100)+'%)');
        out('out-embalagens',String(s.packages)+(s.packages===1n?' embalagem':' embalagens'));
        out('out-custo-mat',money(s.material));out('out-custo-inst',money(s.installation));
        out('out-custo-total',money(s.total));out('out-preco-m2',money(s.unit)+' / m²');
        $('rodape-result').hidden=!r.rodape;out('out-rodape',metres(r.g.length)+' | '+money(s.skirting));
        $('budget-result').hidden=r.budget===null;out('budget-result',budgetText(r));
        $('budget-result').dataset.state=r.budget!==null&&r.budget<s.total?'over':'ok';
        $('saving-result').hidden=r.traditional===null;
        out('saving-result',r.traditional===null?'':savingText(r.traditional,s.total)+' em relação à reforma tradicional.');
        $('saving-result').dataset.state=r.traditional!==null&&s.total>r.traditional?'over':'ok';
        out('comp-area-label',areaText(r.g.area));renderCompare(r);related();
        $('results').hidden=false;$('comparison').hidden=false;
        actionIds.forEach(id=>{$(id).disabled=false;});
        out('calc-status','Cálculo atualizado: '+money(s.total)+'.');
        if(userAction) track('calculator_complete');
        return true;
      }catch(err){
        dirty();out('calc-status','Confira os campos e calcule novamente.');
        out('piso-error',err.message);$('piso-error').style.display='block';
        return false;
      }
    }
    function validSaved(value){
      if(!value||value.version!==1||typeof value.rodape!=='boolean'||!Object.hasOwn(PRESETS,value.type))throw new Error('Incompatível');
      evaluate(value);
      const valid={};
      for(const [k,v] of Object.entries(value.edits||{})){
        if(Object.hasOwn(PRESETS,k)&&Array.isArray(v)&&v.length===3){
          try{costs(geometry(value.rooms,value.rodape),decimal(value.loss,2,'Margem',{max:5000n}),v,0n);valid[k]=v;}catch(_){}
        }
      }
      return {...value,edits:valid};
    }
    form.addEventListener('input',e=>{if(e.target!==selection){if(e.target.id==='rodape-ativo')toggleRodape();dirty();}});
    form.addEventListener('submit',e=>{e.preventDefault();calculate(true);});
    selection.addEventListener('change',()=>{
      // Store only valid per-material values, so a typo does not poison comparison.
      try{costs({area:1000000n,length:0n},0n,currentValues(),0n);edits[active]=currentValues();}catch(_){}
      active=selection.value;setValues(edits[active]||PRESETS[active].values);related();calculate(false);
    });
    $('add-room').addEventListener('click',()=>addRoom());
    $('download-pdf').addEventListener('click',()=>{
      if(!current)return;
      const blob=new Blob([makePDF(current)],{type:'application/pdf'});
      const href=window.URL.createObjectURL(blob), a=doc.createElement('a');
      a.href=href;a.download='orcamento-revestimento-MDC.pdf';doc.body.append(a);a.click();a.remove();
      setTimeout(()=>window.URL.revokeObjectURL(href),1000);
      track('budget_pdf_download');out('storage-status','Orçamento em PDF gerado.');
    });
    $('share-whatsapp').addEventListener('click',()=>{if(current)window.open(buildWhatsApp(current),'_blank','noopener,noreferrer');});
    $('save-budget').addEventListener('click',()=>{
      if(!current)return;
      try{localStorage.setItem(KEY,JSON.stringify(state()));out('storage-status','Orçamento salvo somente neste dispositivo.');}
      catch(_){out('storage-status','Não foi possível salvar. Verifique o armazenamento do navegador.');}
    });
    $('restore-budget').addEventListener('click',()=>{
      try{
        const raw=localStorage.getItem(KEY);if(!raw){out('storage-status','Nenhum orçamento salvo neste dispositivo.');return;}
        const v=validSaved(JSON.parse(raw));
        Object.keys(edits).forEach(k=>delete edits[k]);Object.assign(edits,v.edits);
        active=v.type;selection.value=v.type;setValues(v.values);
        $('margem-perda').value=v.loss;$('rodape-ativo').checked=v.rodape;$('rodape-preco').value=v.rodapePrice;
        $('orcamento').value=v.budget;$('tradicional').value=v.traditional;
        [...roomWrap.children].slice(1).forEach(el=>el.remove());
        const first=roomWrap.firstElementChild;
        ['width','length','doors'].forEach(name=>{first.querySelector('[data-field="'+name+'"]').value=v.rooms[0][name]??'0';});
        v.rooms.slice(1).forEach(r=>addRoom(r,false));toggleRodape();relabel();calculate(false);
        out('storage-status','Orçamento salvo carregado.');
      }catch(_){out('storage-status','Não foi possível carregar o orçamento salvo.');}
    });
    $('clear-budget').addEventListener('click',()=>{
      try{localStorage.removeItem(KEY);out('storage-status','Orçamento salvo apagado.');}
      catch(_){out('storage-status','Não foi possível apagar o orçamento salvo.');}
    });
    toggleRodape();relabel();calculate(false);
  }
  return {PRESETS,decimal,geometry,costs,evaluate,savings,savingText,budgetText,reportLines,makePDF,buildWhatsApp,mount};
})();
if(typeof module!=='undefined' && module.exports)module.exports=PisoMDC;
if(typeof document!=='undefined')PisoMDC.mount(document);
