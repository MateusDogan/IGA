// Endereço do site e dados de compartilhamento de cada página: a única fonte deles.
// Depois de mudar algo aqui, rode: node scripts/gerar-meta.js (o nova-versao.js já roda).
// Ele reescreve o canonical e o OpenGraph de cada página, o sitemap.xml, o robots.txt,
// os endereços do JSON-LD e os caminhos da 404.html.
//
// Para trocar de domínio (por exemplo, https://igaarquitetura.com.br/), mude só "endereco".
// O endereço termina sempre em "/".
module.exports = {
  endereco: 'https://mateusdogan.github.io/IGA/',
  nome: 'IGA Arquitetura',
  locale: 'pt_BR',

  // Imagem padrão para compartilhamento (1200×630). Caminho relativo à raiz do site.
  imagem: {
    arquivo: 'Public/assets/marca/compartilhar.jpg',
    largura: 1200,
    altura: 630,
    alt: 'Fachada de casa projetada pela IGA com o texto Espaços e marcas, desenhados juntos',
  },

  // Política de segurança (CSP) das páginas, em <meta>: o GitHub Pages não deixa configurar cabeçalhos.
  // Por padrão só vale o próprio site; aqui entram os endereços de fora que o site usa.
  // Os <script> embutidos são liberados por hash, calculado pelo gerar-meta.js: depois de mudar um, rode o script.
  seguranca: {
    // fetch(): o formulário vai para o Apps Script, que responde por script.googleusercontent.com
    conexoes: ['https://script.google.com', 'https://script.googleusercontent.com'],
    // Quando o Cloudflare Turnstile entrar, acrescente 'https://challenges.cloudflare.com' em scripts e frames
    scripts: [],
    frames: [],
  },

  // Páginas indexáveis, na ordem do sitemap. "caminho" é o endereço relativo ("" é a página inicial).
  // Sem "titulo" ou "descricao", o OpenGraph usa o <title> e a <meta name="description"> da página.
  paginas: [
    {
      arquivo: 'index.html',
      caminho: '',
      titulo: 'IGA Arquitetura | Espaços e marcas, desenhados juntos',
      descricao: 'Arquitetura, interiores e design gráfico pensados juntos, do primeiro traço à entrega da obra.',
    },
    {
      arquivo: 'privacidade.html',
      caminho: 'privacidade.html',
    },
  ],
};
