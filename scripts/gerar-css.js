// Junta e enxuga o CSS da página inicial em Public/css/site.min.css (um pedido só, primeira pintura mais rápida).
// Edite sempre os arquivos de base/, components/ e sections/ e depois rode: node scripts/gerar-css.js
// (nova-versao.js já roda isto). A ordem da lista abaixo é a ordem da cascata.
const fs = require('node:fs');
const path = require('node:path');

const css = path.join(__dirname, '..', 'Public', 'css');
const saida = path.join(css, 'site.min.css');
const ARQUIVOS = [
  'base/colors', 'base/fonts', 'base/style',
  'components/navbar', 'components/mouse', 'components/marquee', 'components/scrollbar', 'components/actions',
  'sections/hero', 'sections/services', 'sections/portfolio', 'sections/process',
  'sections/office', 'sections/contact', 'sections/footer',
];

function enxugar(texto, pasta) {
  const guardados = [];
  const guarda = (s) => `\u0001${guardados.push(s) - 1}\u0001`;
  return texto
    // textos entre aspas ficam intactos; comentários somem (numa passada só, para um não confundir o outro)
    .replace(/\/\*[\s\S]*?\*\/|"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'/g, (t) => (t[0] === '/' ? ' ' : guarda(t)))
    .replace(/\s+/g, ' ')
    .replace(/ ?([{};,]) ?/g, '$1')
    .replace(/: /g, ':')
    .replace(/;}/g, '}')
    .replace(/\u0001(\d+)\u0001/g, (_, i) => guardados[i])
    // caminhos relativos passam a valer a partir de Public/css/
    .replace(/url\((['"]?)(?!data:|https?:|\/|#|%23)([^'")]+)\1\)/g, (_, a, u) =>
      `url(${a}${path.posix.join(pasta, u)}${a})`)
    .trim();
}

function gerar() {
  return ARQUIVOS.map((nome) =>
    enxugar(fs.readFileSync(path.join(css, `${nome}.css`), 'utf8').replace(/^\uFEFF/, ''), path.posix.dirname(nome))
  ).join('\n') + '\n';
}

module.exports = { gerar, saida };
if (require.main === module) {
  fs.writeFileSync(saida, gerar());
  console.log(`Public/css/site.min.css: ${Math.round(fs.statSync(saida).size / 1024)} KB`);
}
