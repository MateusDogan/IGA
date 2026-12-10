// Confere as páginas do site antes de publicar, sem dependências:
//   - arquivos locais citados (src, href, srcset, poster, url() no CSS) existem;
//   - links internos (#id e pagina.html#id) apontam para um id que existe;
//   - não há id repetido na mesma página;
//   - toda <img> tem alt (alt="" vale para imagem decorativa);
//   - tags que abrem e fecham estão equilibradas (div, section, a, ul, ...);
//   - o CSS gerado e as meta tags (canonical, OpenGraph, sitemap, robots) estão em dia.
// Links externos (https://...) não são conferidos: dependem da rede e falham à toa.
// Rodar na pasta do projeto: node scripts/verificar-site.js
const fs = require('node:fs');
const path = require('node:path');

const raiz = path.join(__dirname, '..');
const PAGINAS = ['index.html', 'privacidade.html', '404.html'];
const erros = [];
const erro = (arquivo, msg) => erros.push(`${arquivo}: ${msg}`);

const semComentarios = (html) => html.replace(/<!--[\s\S]*?-->/g, (c) => c.replace(/[^\n]/g, ' '));
const externo = (u) => /^(https?:|mailto:|tel:|data:|javascript:|\/\/)/i.test(u);

// No GitHub Pages o site fica em /IGA/ (ver scripts/site.js); a 404.html usa caminhos absolutos /IGA/...
const base = require('./gerar-meta').caminhoBase();
function caminhoLocal(deArquivo, url) {
  let u = url.split('#')[0].split('?')[0];
  if (!u) return null;
  u = decodeURI(u);
  if (u.startsWith(base)) return path.join(raiz, u.slice(base.length));
  if (u.startsWith('/')) return path.join(raiz, u.slice(1));
  return path.join(path.dirname(deArquivo), u);
}

function conferirArquivo(arquivo, url) {
  if (!url || externo(url) || /^[#%]/.test(url)) return; // %23 = # dentro de SVG embutido
  const alvo = caminhoLocal(arquivo, url);
  if (!alvo) return;
  const existe = fs.existsSync(alvo) && (fs.statSync(alvo).isFile() || fs.existsSync(path.join(alvo, 'index.html')));
  if (!existe) erro(path.relative(raiz, arquivo), `arquivo não encontrado: ${url}`);
}

const ids = {};
const paginas = {};
for (const nome of PAGINAS) {
  const html = semComentarios(fs.readFileSync(path.join(raiz, nome), 'utf8'));
  paginas[nome] = html;
  ids[nome] = new Set();
  for (const m of html.matchAll(/\sid="([^"]+)"/g)) {
    if (ids[nome].has(m[1])) erro(nome, `id repetido: ${m[1]}`);
    ids[nome].add(m[1]);
  }
}

const VAZIAS = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr', 'path', 'circle', 'rect', 'line', 'polyline', 'polygon', 'ellipse', 'use', 'stop']);
const CONFERIR_EQUILIBRIO = new Set(['html', 'head', 'body', 'main', 'header', 'footer', 'nav', 'section', 'article', 'aside', 'div', 'ul', 'ol', 'li', 'a', 'button', 'form', 'fieldset', 'label', 'figure', 'figcaption', 'p', 'span', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'picture', 'svg', 'dl', 'dt', 'dd', 'table', 'tr', 'td', 'th', 'select', 'textarea', 'template', 'details', 'summary']);

for (const [nome, html] of Object.entries(paginas)) {
  const arquivo = path.join(raiz, nome);
  const semScripts = html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, (b) => b.replace(/>([\s\S]*)<\//, (_, meio) => '>' + meio.replace(/[^\n]/g, ' ') + '</'));

  // Arquivos citados
  for (const m of semScripts.matchAll(/\s(?:src|href|poster)="([^"]*)"/g)) conferirArquivo(arquivo, m[1]);
  for (const m of semScripts.matchAll(/\ssrcset="([^"]*)"/g)) {
    m[1].split(',').map((s) => s.trim().split(/\s+/)[0]).forEach((u) => conferirArquivo(arquivo, u));
  }
  for (const m of html.matchAll(/url\(['"]?([^'")]+)['"]?\)/g)) conferirArquivo(arquivo, m[1]);

  // Âncoras
  for (const m of semScripts.matchAll(/\shref="([^"]*#[^"]*)"/g)) {
    const [pagina, id] = m[1].split('#');
    if (!id || externo(m[1])) continue;
    const destino = pagina ? path.basename(pagina.split('?')[0]) : nome;
    if (ids[destino] && !ids[destino].has(id)) erro(nome, `âncora sem destino: ${m[1]}`);
  }

  // Imagens sem alt
  for (const m of semScripts.matchAll(/<img\b[^>]*>/g)) {
    if (!/\salt=/.test(m[0])) erro(nome, `imagem sem alt: ${m[0].slice(0, 80)}`);
  }

  // Equilíbrio de tags
  const pilha = [];
  for (const m of semScripts.matchAll(/<(\/?)([a-zA-Z][\w-]*)\b[^>]*?(\/?)>/g)) {
    const [, fecha, tagBruta, autoFecha] = m;
    const tag = tagBruta.toLowerCase();
    if (!CONFERIR_EQUILIBRIO.has(tag) || VAZIAS.has(tag) || autoFecha) continue;
    const linha = semScripts.slice(0, m.index).split('\n').length;
    if (!fecha) { pilha.push({ tag, linha }); continue; }
    const topo = pilha.pop();
    if (!topo) { erro(nome, `</${tag}> sem abertura (linha ${linha})`); continue; }
    if (topo.tag !== tag) {
      erro(nome, `<${topo.tag}> da linha ${topo.linha} fechada por </${tag}> na linha ${linha}`);
      break; // depois do primeiro desencontro, o resto vira ruído
    }
  }
  pilha.slice(0, 3).forEach((t) => erro(nome, `<${t.tag}> da linha ${t.linha} não foi fechada`));
}

// CSS: url() de fontes e imagens
for (const dir of ['Public/css']) {
  const andar = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? andar(path.join(d, e.name)) : [path.join(d, e.name)]);
  for (const css of andar(path.join(raiz, dir)).filter((f) => f.endsWith('.css'))) {
    const texto = fs.readFileSync(css, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    for (const m of texto.matchAll(/url\(['"]?([^'")]+)['"]?\)/g)) conferirArquivo(css, m[1]);
  }
}

// O CSS publicado tem de estar em dia com os arquivos de origem (fim de linha não conta)
const { gerar, saida } = require('./gerar-css');
const lf = (t) => t.split(String.fromCharCode(13)).join('');
if (!fs.existsSync(saida) || lf(fs.readFileSync(saida, 'utf8')) !== lf(gerar())) {
  erro('Public/css/site.min.css', 'desatualizado: rode node scripts/gerar-css.js');
}

// Canonical, OpenGraph, sitemap e robots têm de estar em dia com scripts/site.js
try {
  for (const nome of require('./gerar-meta').desatualizados()) erro(nome, 'meta tags desatualizadas: rode node scripts/gerar-meta.js');
} catch (e) {
  erro('scripts/site.js', e.message);
}

if (erros.length) {
  console.error(`${erros.length} problema(s):\n- ${erros.join('\n- ')}`);
  process.exit(1);
}
console.log(`OK: ${PAGINAS.length} páginas, o CSS e as meta tags conferidos.`);
