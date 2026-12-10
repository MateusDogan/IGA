// Prepara uma publicação: gera o CSS e as meta tags (canonical, OpenGraph, sitemap, robots),
// troca o ?v= de todos os CSS e JS do index.html pela data de hoje e atualiza o lastmod do sitemap.xml. Se já houve publicação hoje, acrescenta uma letra
// (20261205 → 20261205b → 20261205c...), para o navegador de quem já visitou baixar de novo.
// Rodar na pasta do projeto: node scripts/nova-versao.js
const fs = require('node:fs');
const path = require('node:path');

const raiz = path.join(__dirname, '..');
const indexPath = path.join(raiz, 'index.html');
const sitemapPath = path.join(raiz, 'sitemap.xml');

const agora = new Date();
const dia = agora.toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' }); // AAAA-MM-DD
const hoje = dia.replaceAll('-', '');

const { gerar, saida } = require('./gerar-css');
fs.writeFileSync(saida, gerar());

for (const [nome, conteudo] of Object.entries(require('./gerar-meta').gerar())) {
  fs.writeFileSync(path.join(raiz, nome), conteudo);
}

const index = fs.readFileSync(indexPath, 'utf8');
const atuais = [...new Set([...index.matchAll(/\?v=(\d{8}[a-z]*)/g)].map((m) => m[1]))];
if (!atuais.length) throw new Error('Nenhum ?v= encontrado em index.html');

// Próxima versão: a data de hoje, ou a próxima letra se hoje já foi usado
const deHoje = atuais.filter((v) => v.startsWith(hoje)).sort();
let nova = hoje;
if (deHoje.length) {
  const ultima = deHoje[deHoje.length - 1];
  const letras = ultima.slice(8) || 'a';
  const fim = letras.slice(-1);
  // depois do z, acrescenta outra letra (z → za → zb...)
  nova = hoje + (fim === 'z' ? letras + 'a' : letras.slice(0, -1) + String.fromCharCode(fim.charCodeAt(0) + 1));
}

const novoIndex = index.replace(/\?v=\d{8}[a-z]*/g, `?v=${nova}`);
const trocas = (index.match(/\?v=\d{8}[a-z]*/g) || []).length;
fs.writeFileSync(indexPath, novoIndex);

const sitemap = fs.readFileSync(sitemapPath, 'utf8');
fs.writeFileSync(sitemapPath, sitemap.replace(/<lastmod>[^<]*<\/lastmod>/g, `<lastmod>${dia}</lastmod>`));

console.log(`Versão ${atuais.join(', ')} → ${nova} (${trocas} links). Sitemap: ${dia}.`);
