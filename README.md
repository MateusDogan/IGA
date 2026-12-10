# IGA

Site institucional da **IGA Arquitetura**, escritório de três arquitetos e urbanistas que trabalha com arquitetura, interiores e design gráfico. É uma página única que apresenta o escritório, os serviços, os projetos e a equipe, e recebe pedidos de contato por um formulário.

Página estática em HTML, CSS e JavaScript puro. A única etapa de geração é juntar o CSS (`node scripts/gerar-css.js`). Publicada no GitHub Pages em `https://mateusdogan.github.io/IGA/`.

Para ver localmente, sirva a pasta com qualquer servidor estático (por exemplo `python -m http.server 8765`) e abra `http://localhost:8765`.

---

## Pendências

O que falta e o que ficou de fora estão em [PENDENCIAS.md](PENDENCIAS.md).

---

## Dependências do projeto

O site não tem gerenciador de pacotes (sem npm, sem bundler). Só o CSS é gerado, por um script próprio.

**Em produção**

- **GitHub Pages:** hospeda a pasta inteira a partir da branch `main`. O endereço atual é `https://mateusdogan.github.io/IGA/`.
- **Fontes:** Jost, Libre Caslon Display e Julius Sans One ficam em `Public/assets/fontes/` (WOFF2, só alfabetos latinos, licença SIL OFL nos arquivos `OFL-*.txt`). As regras estão em `Public/css/base/fonts.css`; `404.html` e `privacidade.html` declaram só Jost e Libre Caslon Display no próprio `<style>`. Nenhuma página consulta o Google Fonts.
- **Google Apps Script:** recebe o formulário, valida, grava na planilha, avisa o escritório por e-mail e devolve o protocolo. A URL está em `GOOGLE_SCRIPT_URL`, em `Public/scripts/forms_validation.js`.
- **Google Sheets:** planilha privada onde ficam as mensagens. Compartilhada só com o escritório. Colunas em `docs/google-sheets-setup.md`.
- **Gmail (via `MailApp`):** envia o aviso de cada contato. A cota depende da conta: cerca de 100 e-mails automáticos por dia numa conta Gmail comum, cerca de 1.500 no Google Workspace.

**Previstas**

- **Cloudflare Turnstile:** confere se quem envia é humano. Conta gratuita na Cloudflare, só para gerar as chaves.

**Para trabalhar no projeto**

- **Git** para versionar. O site não exige nenhum software para rodar.
- **Um servidor estático local**, como `python -m http.server 8765`.

---

## Estrutura

- `index.html`: página única, com todas as seções.
- `404.html`: página de erro, com estilos embutidos para não depender do resto.
- `privacidade.html`: política de privacidade.
- `Public/css/site.min.css`: gerado, não edite. É o que o `index.html` carrega. Depois de mudar um CSS, rode `node scripts/gerar-css.js` (o `nova-versao.js` já roda; o `verificar-site.js` avisa se ficou desatualizado).
- `Public/css/base/`: cores (`colors.css`), fontes (`fonts.css`) e estilo geral (`style.css`).
- `Public/css/components/`: navbar, cursor, faixa de marcas, barra de rolagem e `actions.css` (chamadas de contato e o ponto terracota).
- `Public/css/sections/`: uma folha por seção (hero, serviços, portfólio, processo, escritório, contato, rodapé).
- `Public/scripts/`: um script por comportamento:
  - `mouse.js`: cursor
  - `header.js`: navbar, menu do celular e cópia dos ícones de contato
  - `hero.js`: troca de fotos, automática e pelo clique
  - `process.js`: abas por frente em "Do traço à entrega"
  - `forms_validation.js`: formulário
  - `team.js`: bios da equipe no toque
  - `gallery.js`: galeria
  - `reveal.js`: revelação ao rolar
- `Public/assets/`: imagens em WebP, separadas por `marca`, `projetos` e `equipe`, e as fontes em `fontes`.
- `Public/assets/marca/logo.svg`: a logo para editar e usar fora do site (grafite com ponto terracota). Variações: `logo-terracota.svg` e `logo-linho.svg` (fundos escuros). O `favicon.svg` é só para o favicon.
- `scripts/`: endereço do site e dados de compartilhamento (`site.js`), geração do CSS (`gerar-css.js`) e das meta tags (`gerar-meta.js`), versão (`nova-versao.js`), verificação (`verificar-site.js`) e auditoria com relatório (`qa/`).
- `tests/`: regras do formulário.
- `.github/workflows/`: verificação a cada envio e relatório sob demanda.
- `LICENSE` e `TRADEMARKS.md`: direitos e marcas.
- `PENDENCIAS.md`: o que falta.
- `design/`: assinaturas e modelos de e-mail (ver `design/README.md`).
- `docs/`: passo a passo do formulário no Google Sheets, o script do Apps Script.

### Como trocar o conteúdo

- **Foto de projeto**: em Projetos, troque o `src` e o `alt` do `<img>`, o carimbo da `<figcaption>` (nome, tipo, local, área, ano) e o texto em `.portfolio-details`. O número da prancha é automático e a galeria lê tudo isso sozinha.
- **Foto do hero**: cada `<img class="hero-slide">` tem `data-name` e `data-meta`, que viram a legenda. Cada foto fica num `<picture>` com uma versão retrato (`*-retrato.webp`, recorte central de 4:5) para celular em pé; ao trocar a foto, gere o recorte também. Com uma foto só, a troca automática desliga.
- **Links de contato**: edite só a aba `#social-links` em `index.html`. No celular e no tablet o site copia esses links para o rodapé e para o formulário. Os links das colunas do rodapé do desktop ficam em `#footer-row` e precisam ser trocados também.
- **Endereço, link canônico e compartilhamento**: o endereço do site, o título, a descrição e a imagem que aparecem ao compartilhar um link (WhatsApp, LinkedIn, Facebook, X) ficam só em `scripts/site.js`. Depois de mudar, rode `node scripts/gerar-meta.js` (o `nova-versao.js` já roda): ele reescreve o bloco entre `<!-- meta:inicio -->` e `<!-- meta:fim -->` de cada página, o `sitemap.xml`, o `robots.txt`, os endereços do JSON-LD e os caminhos `/IGA/` da `404.html`. Não edite esse bloco à mão; o `verificar-site.js` avisa se algo ficou diferente. Para usar um domínio próprio, troque só `endereco`. Página nova indexável: acrescente em `paginas` e ponha o bloco vazio no `<head>`.
- **Segurança (CSP)**: o GitHub Pages não deixa configurar cabeçalhos HTTP, então a Content-Security-Policy e a Referrer-Policy vão em `<meta>`, no bloco entre `<!-- seguranca:inicio -->` e `<!-- seguranca:fim -->`, logo depois do `<meta charset>` das três páginas. O `gerar-meta.js` monta esse bloco a partir de `seguranca` em `scripts/site.js`: só o próprio site é liberado, mais os endereços de fora listados ali (hoje, o Apps Script do formulário). Os `<script>` embutidos entram por hash: **depois de mudar um, rode `node scripts/gerar-meta.js`**, senão o navegador bloqueia o script (o `verificar-site.js` avisa). Serviço novo de fora (Turnstile, mapa, vídeo) precisa entrar em `seguranca`, senão é bloqueado. X-Content-Type-Options, Permissions-Policy e a proteção contra iframe (X-Frame-Options ou `frame-ancestors`) só funcionam como cabeçalho; ficam para quando houver domínio próprio com a Cloudflare na frente (ver `PENDENCIAS.md`).
- **Versão dos arquivos**: todo CSS e JS em `index.html` termina em `?v=AAAAMMDD` (com uma letra quando há mais de uma publicação no dia). Antes de publicar uma mudança, rode `node scripts/nova-versao.js`: ele troca o `?v=` de todos os links e a data do `sitemap.xml`. Sem isso, o navegador de quem já visitou o site continua usando os arquivos antigos.
- **Auditoria de qualidade**: `scripts/qa/` roda Lighthouse, validação de HTML e links. Localmente: `npm ci` nessa pasta e `node scripts/qa/qa.js <endereço>`. Quando acionado à mão (Actions > Relatório do site > Run workflow), o workflow faz o mesmo no site publicado e envia o resultado por e-mail (secrets `MAIL_USER`, `MAIL_PASSWORD`, `MAIL_TO`). Meça desempenho no site publicado: servidor local sem compressão dá notas menores.
- **Verificação**: `node scripts/verificar-site.js` confere arquivos citados, âncoras, `alt` das imagens e tags abertas e fechadas; `node --test "tests/*.test.js"` confere que as regras do formulário são iguais no site e no Apps Script. O GitHub roda os dois a cada envio (`.github/workflows/verificar.yml`) e mostra ❌ no commit se algo falhar. Precisa do Node 22 ou mais novo.

### Cursor

O cursor customizado (`mouse.js` e `mouse.css`) só aparece em aparelhos com mouse e muda de forma conforme o lugar:

- **Padrão**: anel de 2,5 px que inverte as cores do fundo. Sobre o painel oliva, fica creme sem inverter.
- **Links e botões**: o anel cresce. No menu e no rodapé, ele vira o sublinhado da palavra.
- **Caixas de e-mail e telefone do rodapé**: o anel some.
- **Campos do formulário**: barra de digitação creme, sem atraso, para enxergar e selecionar texto sobre a oliva.
- **Fotos de Projetos**: círculo creme com a seta ↗, que abre a galeria. A foto ganha uma moldura terracota só no hover. Quando a galeria é aberta pelo teclado, a moldura volta como foco ao fechar.

### Painel de contato

No desktop largo (a partir de 1200 px), o formulário ocupa 2/3 do painel oliva e o rodapé vira uma coluna de índice, com um croqui entre a navegação e o contato (as medidas do desenho são fictícias). A altura do painel fica em torno de 670 px numa tela de 1536 × 730. Não diminua essa altura.

---

## Paleta e tipografia

As cores ficam só em `Public/css/base/colors.css`. Use sempre as variáveis:

| Variável | Cor | Uso |
| --- | --- | --- |
| `--linho` | `#F2E8DC` | fundo creme, texto sobre escuro |
| `--argila` | `#D9A58A` | acentos sobre a oliva |
| `--new-terracota` | `#B5583A` | acento principal: faixa de marcas, linha de cada serviço, sublinhado do menu, ponto de ação (ver abaixo) |
| `--terracota` | `#8F3F24` | painel "Do traço à entrega", etiquetas de Serviços, ícones da aba de contato, hover do botão Contato |
| `--oliva` / `--oliva-escura` | `#6B7A3F` / `#5A6735` | painel de contato e rodapé |
| `--grafite` / `--night` | `#2B2622` / `#1F1B18` | Projetos, textos escuros |
| `--white` | `#F7F2EC` | branco quente |

O verde ocupa o painel de Contato e o rodapé, então o terracota precisa aparecer em repouso, não só em hover.

**Ponto terracota.** O ponto do símbolo IGA marca onde a pessoa age ou onde ela está: chamadas de contato, botão de envio e o fim da confirmação de envio (em argila sobre a oliva). Ele também fecha o traço de "Do traço à entrega" (em creme sobre o painel terracota) e fica no canto de Projetos, como no logo. Não use o ponto como enfeite em outros lugares.

**Linguagem de prancha.** Botão Contato com "A1", carimbo nas legendas dos projetos, etiquetas retas, o seletor em células (`.segmented`, usado na frente do projeto do formulário e nas abas do processo) e o traço do processo vêm do desenho de arquitetura. Elementos novos devem seguir essa linguagem: cantos retos, linhas de 1px e nenhuma sombra.

Fontes (servidas pelo próprio site):

- **Jost:** texto.
- **Libre Caslon Display:** títulos.
- **Julius Sans One:** navegação e botão Contato.
