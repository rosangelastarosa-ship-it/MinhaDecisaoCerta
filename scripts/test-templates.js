/**
 * Testes automatizados do gerador de templates estáticos (Fase 2).
 * Valida todas as 40 fichas técnicas, 30 duelos, o hub /fichas-celulares e o sitemap.xml.
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const catalog = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'celulares.json'), 'utf8'));
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'generated-routes.json'), 'utf8'));
const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log('✓ ' + name);
}

test('Manifesto contém todas as fichas técnicas e duelos estáticos gerados', () => {
  assert.strictEqual(manifest.phonesCount, catalog.phones.length);
  assert.strictEqual(manifest.duelsCount, 30);
  const expectedTotal = manifest.phonesCount + manifest.duelsCount + (manifest.tvsCount || 0) + (manifest.tvDuelsCount || 0) + (manifest.bikesCount || 0) + (manifest.bikeDuelsCount || 0) + (manifest.washersCount || 0) + (manifest.washerDuelsCount || 0) + (manifest.airfryersCount || 0) + (manifest.airfryerDuelsCount || 0) + (manifest.fridgesCount || 0) + (manifest.fridgeDuelsCount || 0) + (manifest.notebooksCount || 0) + (manifest.notebookDuelsCount || 0);
  assert.strictEqual(manifest.routes.length, expectedTotal);
});

test('Todas as 40 páginas /celular/<id>/index.html existem e têm SEO + JSON-LD válidos', () => {
  catalog.phones.forEach(p => {
    const file = path.join(ROOT, 'celular', p.id, 'index.html');
    assert(fs.existsSync(file), 'Arquivo ausente: ' + file);
    const html = fs.readFileSync(file, 'utf8');
    assert(html.includes(`<link rel="canonical" href="https://www.minhadecisaocerta.com.br/celular/${p.id}">`), 'Canonical ausente em ' + p.id);
    assert(html.includes('"@type": "Product"'), 'Schema Product ausente em ' + p.id);
    assert(html.includes('"@type": "FAQPage"'), 'Schema FAQPage ausente em ' + p.id);
    assert(!html.includes('undefined') && !html.includes('NaN'), 'Valor undefined/NaN encontrado em ' + p.id);
    assert(sitemap.includes(`<loc>https://www.minhadecisaocerta.com.br/celular/${p.id}</loc>`), 'URL ausente no sitemap: ' + p.id);
  });
});

test('Todas as 30 páginas /comparar/<slug>/index.html existem e têm placar + veredito + FAQ', () => {
  const duelRoutes = manifest.routes.filter(r => r.relPath.startsWith('comparar/'));
  assert.strictEqual(duelRoutes.length, 30);
  duelRoutes.forEach(r => {
    const file = path.join(ROOT, r.relPath);
    assert(fs.existsSync(file), 'Arquivo ausente: ' + file);
    const html = fs.readFileSync(file, 'utf8');
    assert(html.includes(`<link rel="canonical" href="${r.url}">`), 'Canonical ausente em ' + r.relPath);
    assert(html.includes('Placar Técnico MDC'), 'Placar ausente em ' + r.relPath);
    assert(html.includes('Veredito:'), 'Veredito ausente em ' + r.relPath);
    assert(html.includes('"@type": "FAQPage"'), 'Schema FAQPage ausente em ' + r.relPath);
    assert(!html.includes('undefined') && !html.includes('NaN'), 'Valor undefined/NaN encontrado em ' + r.relPath);
    assert(sitemap.includes(`<loc>${r.url}</loc>`), 'URL de duelo ausente no sitemap: ' + r.url);
  });
});

test('Hub /fichas-celulares referencia todos os 40 celulares e 30 duelos e está no sitemap', () => {
  const hubPath = path.join(ROOT, 'fichas-celulares.html');
  assert(fs.existsSync(hubPath), 'fichas-celulares.html ausente');
  const html = fs.readFileSync(hubPath, 'utf8');
  catalog.phones.forEach(p => {
    assert(html.includes(`/celular/${p.id}`), 'Link de ficha ausente no hub: ' + p.id);
  });
  const duelRoutes = manifest.routes.filter(r => r.relPath.startsWith('comparar/'));
  duelRoutes.forEach(r => {
    const slug = r.relPath.replace(/^comparar\//, '').replace(/\/index\.html$/, '');
    assert(html.includes(`/comparar/${slug}`), 'Link de duelo ausente no hub: ' + slug);
  });
  assert(sitemap.includes('<loc>https://www.minhadecisaocerta.com.br/fichas-celulares</loc>'));
});

test('Nenhuma página existente principal foi perdida no sitemap', () => {
  [
    'https://www.minhadecisaocerta.com.br/',
    'https://www.minhadecisaocerta.com.br/celulares',
    'https://www.minhadecisaocerta.com.br/comparador',
    'https://www.minhadecisaocerta.com.br/notebooks',
    'https://www.minhadecisaocerta.com.br/tvs',
    'https://www.minhadecisaocerta.com.br/como-testamos'
  ].forEach(url => {
    assert(sitemap.includes(`<loc>${url}</loc>`), 'URL existente ausente no sitemap: ' + url);
  });
});

console.log(`\n✅ Todos os ${passed} testes de templates e SEO passaram com sucesso!`);
