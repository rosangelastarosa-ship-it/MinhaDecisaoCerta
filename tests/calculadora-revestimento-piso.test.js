'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const p=require('../js/calculadora-revestimento-piso.js');
const base=()=>({type:'vinilico_auto',rooms:[{width:'4',length:'5',doors:'0'}],loss:'10',values:['2','105','25'],rodape:false,rodapePrice:'',budget:'',traditional:''});
test('Preserva o exemplo de 20 m²: 11 embalagens e R$ 1.655,00',()=>{
  const s=p.evaluate(base()).selected;
  assert.equal(s.packages,11n);assert.equal(s.material,115500n);assert.equal(s.installation,50000n);
  assert.equal(s.total,165500n);assert.equal(s.unit,8275n);
});
test('Vários cômodos, perdas, rodapés com portas e orçamento',()=>{
  const d=base(); d.rooms.push({width:'3',length:'2',doors:'1,00'});d.rooms[0].doors='0,80';d.rodape=true;d.rodapePrice='10,00';d.budget='2.000,00';d.traditional='3.500,00';
  const r=p.evaluate(d); assert.equal(r.g.area,26000000n);assert.equal(r.g.length,26200n);
  assert.equal(r.selected.packages,15n);assert.equal(r.selected.skirting,26200n);assert.equal(r.selected.total,248700n);
  assert.equal(r.selected.unit,9565n);assert.equal(r.budget-r.selected.total,-48700n);
  assert.equal(p.savings(r.traditional,r.selected.total).diff,101300n);
  assert.ok(Math.abs(p.savings(r.traditional,r.selected.total).pct-28.942857)<0.000001);
  assert.match(p.budgetText(r),/Acima do orçamento/);
});
test('Compra de embalagem exatamente no limite decimal',()=>{
  const d=base(); d.rooms=[{width:'0,1',length:'0,3',doors:'0'}];d.loss='0';d.values=['0,01','0,99','0'];
  assert.equal(p.evaluate(d).selected.packages,3n);assert.equal(p.evaluate(d).selected.total,297n);
});
test('Arredonda fração de centavo e embalagem ceil',()=>{
  const d=base();d.rooms=[{width:'0,5',length:'0,5',doors:'0'}];d.loss='0';d.values=['0,2','0,01','0,02'];
  const r=p.evaluate(d).selected;assert.equal(r.packages,2n);assert.equal(r.installation,1n);assert.equal(r.total,3n);
});
test('Valores zerados explícitos e orçamento exatamente igual',()=>{
  const d=base();d.values=['2','0','0'];d.budget='0';d.traditional='100';
  const r=p.evaluate(d);assert.equal(r.selected.total,0n);assert.match(p.budgetText(r),/Dentro/);assert.equal(p.savings(r.traditional,0n).pct,100);
});
test('Formato nacional e ponto decimal não ambíguo',()=>{
  assert.equal(p.decimal('1.234,56',2,'valor',{max:100000000n}),123456n);
  assert.equal(p.decimal('1.234',2,'valor'),123400n);assert.equal(p.decimal('2.78',3,'valor'),2780n);
  assert.equal(p.decimal('0,001',3,'valor'),1n);
});
test('Rejeita formatos inválidos e números inseguros',()=>{
  for(const x of ['','-1','1e3','Infinity','NaN','1.2.3','1,2,3','1,2345','abc','999999999999999999999999999']) assert.throws(()=>p.decimal(x,2,'valor'));
});
test('Valida margem, custo em branco, rendimento zero, tamanho, portas e comparação zero',()=>{
  for(const mutate of [
    d=>d.loss='51',d=>d.loss='',d=>d.values[0]='0',d=>d.values[1]='',d=>d.values[2]='-1',
    d=>d.rooms[0].width='0',d=>d.rooms[0].length='101',d=>d.traditional='0',
    d=>{d.rodape=true;d.rodapePrice='10';d.rooms[0].doors='19';},
    d=>{d.rodape=true;d.rodapePrice='';},d=>d.rooms=[],d=>d.rooms=Array.from({length:21},()=>d.rooms[0])]) {
    const d=base();mutate(d);assert.throws(()=>p.evaluate(d));
  }
});
test('Custo superior/inferior/igual à reforma tradicional; ausência de base',()=>{
  assert.equal(p.savings(null,200n),null);assert.equal(p.savings(100n,120n).pct,-20);
  assert.match(p.savingText(100n,120n),/a mais/);assert.match(p.savingText(100n,100n),/Mesmo custo/);
  assert.match(p.savingText(100n,80n),/economia/);
});
test('WhatsApp contém URL canônica, total, sem envio automático',()=>{
  const r=p.evaluate(base());const url=new URL(p.buildWhatsApp(r));
  assert.equal(url.origin,'https://wa.me');assert.match(url.searchParams.get('text'),/1\.655,00/);
  assert.match(url.searchParams.get('text'),/calculadora-revestimento-piso/);
});
test('PDF multipágina com cabeçalho, texto e estrutura de objetos',()=>{
  const d=base();d.rooms=Array.from({length:20},()=>({width:'4',length:'5',doors:'0,80'}));d.rodape=true;d.rodapePrice='10';d.budget='40000';d.traditional='50000';
  const r=p.evaluate(d);const pdf=p.makePDF(r);
  assert.ok(pdf.startsWith('%PDF-1.4'));assert.match(pdf,/\/Count 2/);
  assert.match(pdf,/TOTAL ESTIMADO/);assert.match(pdf,/%%EOF/);
});
