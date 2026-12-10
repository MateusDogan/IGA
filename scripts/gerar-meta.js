// Gera, a partir de scripts/site.js:
//   - o bloco entre <!-- meta:inicio --> e <!-- meta:fim --> de cada página (canonical e OpenGraph);
//   - o sitemap.xml (mantém o lastmod de cada endereço; o nova-versao.js atualiza as datas);
//   - o robots.txt;
//   - o bloco entre <!-- seguranca:inicio --> e <!-- seguranca:fim --> (CSP e Referrer-Policy em <meta>,
//     com o hash de cada <script> embutido), logo depois do <meta charset> de cada página.
// Se o endereço mudou, troca também o endereço antigo pelo novo no resto das páginas (JSON-LD)
// e o caminho antigo pelo novo na 404.html (que usa caminhos absolutos, como /IGA/).
// O GitHub Pages só serve arquivos prontos e os leitores de link (WhatsApp, LinkedIn...) não rodam
// JavaScript: por isso as tags são escritas no HTML antes de publicar.
// Rodar na pasta do projeto: node scripts/gerar-meta.js
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const site = require('./site');

const raiz = path.join(__dirname, '..');
const INICIO = '<!-- meta:inicio';
const FIM = '<!-- meta:fim -->';
const BLOCO = /([ \t]*)<!-- meta:inicio[\s\S]*?<!-- meta:fim -->/;
const BLOCO_SEG = /([ \t]*)<!-- seguranca:inicio[\s\S]*?<!-- seguranca:fim -->/;
const COM_SEGURANCA = ['index.html', 'privacidade.html', '404.html'];

const ler = (nome) => fs.readFileSync(path.join(raiz, nome), 'utf8');
const attr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const desfazAttr = (s) => s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const lf = (t) => t.split(String.fromCharCode(13)).join('');

function conferirConfig() {
  const u = new URL(site.endereco);
  if (!site.endereco.endsWith('/')) throw new Error('scripts/site.js: "endereco" tem de terminar em "/"');
  if (u.search || u.hash) throw new Error('scripts/site.js: "endereco" não pode ter ? nem #');
  return u.pathname; // "/IGA/" no GitHub Pages, "/" num domínio próprio
}

// Endereço em uso hoje: o canonical da página inicial
function enderecoAtual(index) {
  const m = index.match(/<link rel="canonical" href="([^"]+)"/);
  return m ? desfazAttr(m[1]) : site.endereco;
}

function bloco(pagina, html, recuo) {
  const titulo = pagina.titulo ?? desfazAttr((html.match(/<title>([^<]*)<\/title>/) || [])[1] || '');
  const descricao = pagina.descricao ?? desfazAttr((html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '');
  if (!titulo || !descricao) throw new Error(`${pagina.arquivo}: falta título ou descrição (em site.js ou na página)`);
  const url = site.endereco + pagina.caminho;
  const img = { ...site.imagem, ...pagina.imagem };
  const linhas = [
    `${INICIO} · gerado por scripts/gerar-meta.js a partir de scripts/site.js; não edite à mão -->`,
    `<link rel="canonical" href="${attr(url)}">`,
    '<meta property="og:type" content="website">',
    `<meta property="og:locale" content="${attr(site.locale)}">`,
    `<meta property="og:site_name" content="${attr(site.nome)}">`,
    `<meta property="og:title" content="${attr(titulo)}">`,
    `<meta property="og:description" content="${attr(descricao)}">`,
    `<meta property="og:url" content="${attr(url)}">`,
    `<meta property="og:image" content="${attr(site.endereco + img.arquivo)}">`,
    `<meta property="og:image:width" content="${img.largura}">`,
    `<meta property="og:image:height" content="${img.altura}">`,
    `<meta property="og:image:alt" content="${attr(img.alt)}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    FIM,
  ];
  return linhas.map((l) => recuo + l).join('\n');
}

function sitemap(atual) {
  const datas = Object.fromEntries([...atual.matchAll(/<loc>([^<]*)<\/loc>\s*<lastmod>([^<]*)<\/lastmod>/g)]
    .map((m) => [m[1].slice(m[1].lastIndexOf('/') + 1), m[2]])); // casa pelo nome do arquivo, vale após troca de domínio
  const hoje = new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
  const urls = site.paginas.map((p) => {
    const loc = site.endereco + p.caminho;
    return `  <url><loc>${loc}</loc><lastmod>${datas[p.caminho] || hoje}</lastmod></url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
}

// Hash de cada <script> embutido (os de dados, como o JSON-LD, não rodam e não entram).
// Calculado com fim de linha LF, que é como o arquivo fica no repositório e é servido.
function hashesDeScripts(html) {
  return [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
    .filter(([, atributos]) => !/\bsrc=/i.test(atributos))
    .filter(([, atributos]) => { const t = (atributos.match(/\btype="([^"]*)"/i) || [])[1]; return !t || /javascript|module/i.test(t); })
    .map(([, , codigo]) => `'sha256-${crypto.createHash('sha256').update(lf(codigo)).digest('base64')}'`);
}

// frame-ancestors, X-Frame-Options, X-Content-Type-Options e Permissions-Policy não valem em <meta>:
// só como cabeçalho, que o GitHub Pages não permite.
function blocoSeguranca(html, recuo) {
  const seg = site.seguranca || {};
  const lista = (...itens) => [...new Set(itens.flat().filter(Boolean))].join(' ');
  const csp = [
    "default-src 'self'",
    `script-src ${lista("'self'", hashesDeScripts(html), seg.scripts)}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    `connect-src ${lista("'self'", seg.conexoes)}`,
    `frame-src ${seg.frames?.length ? lista(seg.frames) : "'none'"}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    'upgrade-insecure-requests',
  ].join('; ');
  return [
    '<!-- seguranca:inicio · gerado por scripts/gerar-meta.js a partir de scripts/site.js; não edite à mão -->',
    `<meta http-equiv="Content-Security-Policy" content="${attr(csp)}">`,
    '<meta name="referrer" content="strict-origin-when-cross-origin">',
    '<!-- seguranca:fim -->',
  ].map((l) => recuo + l).join('\n');
}

const robots = () => `User-agent: *\nAllow: /\n\nSitemap: ${site.endereco}sitemap.xml\n`;

// Devolve { arquivo: conteúdo novo } para todos os arquivos que este script mantém
function gerar() {
  const caminhoNovo = conferirConfig();
  const antigo = enderecoAtual(ler('index.html'));
  const caminhoAntigo = new URL(antigo).pathname;
  const saida = {};

  for (const pagina of site.paginas) {
    let html = ler(pagina.arquivo);
    if (!BLOCO.test(html)) throw new Error(`${pagina.arquivo}: falta o bloco ${INICIO} --> ... ${FIM} no <head>`);
    if (antigo !== site.endereco) html = html.split(antigo).join(site.endereco);
    saida[pagina.arquivo] = html.replace(BLOCO, (_, recuo) => bloco(pagina, html, recuo));
  }

  let p404 = ler('404.html');
  if (caminhoAntigo !== caminhoNovo) {
    if (caminhoAntigo === '/') throw new Error('404.html: o site saiu da raiz do domínio; troque os caminhos que começam com / à mão');
    p404 = p404.split(caminhoAntigo).join(caminhoNovo);
  }
  saida['404.html'] = p404;

  for (const nome of COM_SEGURANCA) {
    const html = saida[nome];
    if (!BLOCO_SEG.test(html)) throw new Error(`${nome}: falta o bloco <!-- seguranca:inicio --> ... <!-- seguranca:fim --> logo depois do <meta charset>`);
    saida[nome] = html.replace(BLOCO_SEG, (_, recuo) => blocoSeguranca(html, recuo));
  }
  saida['sitemap.xml'] = sitemap(ler('sitemap.xml'));
  saida['robots.txt'] = robots();
  return saida;
}

// Arquivos que estão diferentes do que o script geraria (fim de linha não conta)
function desatualizados() {
  return Object.entries(gerar()).filter(([nome, novo]) => lf(ler(nome)) !== lf(novo)).map(([nome]) => nome);
}

module.exports = { gerar, desatualizados, caminhoBase: () => new URL(site.endereco).pathname };
if (require.main === module) {
  const mudou = [];
  for (const [nome, novo] of Object.entries(gerar())) {
    if (lf(ler(nome)) === lf(novo)) continue;
    fs.writeFileSync(path.join(raiz, nome), novo);
    mudou.push(nome);
  }
  console.log(mudou.length ? `Meta tags: ${mudou.join(', ')} atualizados (${site.endereco}).` : `Meta tags em dia (${site.endereco}).`);
}
