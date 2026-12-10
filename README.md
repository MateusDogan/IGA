# IGA

Site institucional da **IGA Arquitetura**: uma página única com o escritório, os serviços, os projetos, a equipe e um formulário de contato.

HTML, CSS e JavaScript puro, publicado no GitHub Pages em `https://mateusdogan.github.io/IGA/`. Pendências em [PENDENCIAS.md](PENDENCIAS.md).

## Rodar localmente

```
python -m http.server 8765
```

Abra `http://localhost:8765`. Os scripts de manutenção precisam do Node 22+.

## Comandos

| Comando | Quando usar |
| --- | --- |
| `node scripts/gerar-css.js` | Depois de mudar qualquer CSS (gera `Public/css/site.min.css`, que não se edita à mão). |
| `node scripts/gerar-meta.js` | Depois de mudar `scripts/site.js` ou um `<script>` embutido (meta tags, sitemap, CSP). |
| `node scripts/nova-versao.js` | Antes de publicar: atualiza o `?v=` dos arquivos e já roda os dois acima. |
| `node scripts/verificar-site.js` | Confere links, âncoras, `alt`, tags e arquivos gerados. |
| `node --test "tests/*.test.js"` | Confere as regras do formulário. |

O GitHub roda a verificação e os testes a cada envio. A auditoria (Lighthouse, HTML, links) fica em `scripts/qa/` e pode ser acionada em Actions > Relatório do site.

## Estrutura

- `index.html`, `404.html`, `privacidade.html`: as páginas.
- `Public/css/`: `base/` (cores, fontes, estilo geral), `components/` e `sections/` (uma folha por seção).
- `Public/scripts/`: um script por comportamento (cursor, navbar, hero, processo, formulário, equipe, galeria, revelação).
- `Public/assets/`: imagens WebP (`marca`, `projetos`, `equipe`) e fontes. A logo editável é `marca/logo.svg`.
- `scripts/`: configuração do site (`site.js`) e os comandos acima.
- `docs/`: configuração do formulário (Google Sheets e Apps Script).
- `design/`: assinaturas e modelos de e-mail.

## Serviços externos

- **Formulário:** Google Apps Script valida, grava numa planilha privada e avisa o escritório por Gmail. A URL fica em `GOOGLE_SCRIPT_URL` (`Public/scripts/forms_validation.js`).
- **Fontes:** servidas pelo próprio site (Jost no texto, Libre Caslon Display nos títulos, Julius Sans One na navegação).
- **Previsto:** Cloudflare Turnstile contra robôs. Todo serviço novo de fora precisa entrar em `seguranca`, em `scripts/site.js`.

## Como trocar o conteúdo

- **Projetos:** troque `src`, `alt`, a `<figcaption>` e o texto em `.portfolio-details`. A galeria lê tudo sozinha.
- **Hero:** cada `<img class="hero-slide">` tem `data-name` e `data-meta`. Gere também o recorte `*-retrato.webp` (4:5) para celular.
- **Contato:** edite os links em `#social-links` e em `#footer-row`.
- **Endereço e compartilhamento:** só em `scripts/site.js`, depois rode `gerar-meta.js`. Não edite à mão os blocos `meta` e `seguranca` das páginas.

## Identidade visual

Use sempre as variáveis de `Public/css/base/colors.css`:

| Variável | Cor | Uso |
| --- | --- | --- |
| `--linho` | `#F2E8DC` | fundo creme |
| `--argila` | `#D9A58A` | acentos sobre a oliva |
| `--new-terracota` | `#B5583A` | acento principal |
| `--terracota` | `#8F3F24` | painel do processo, etiquetas |
| `--oliva` / `--oliva-escura` | `#6B7A3F` / `#5A6735` | contato e rodapé |
| `--grafite` / `--night` | `#2B2622` / `#1F1B18` | Projetos, textos escuros |
| `--white` | `#F7F2EC` | branco quente |

Regras:

- O **ponto terracota** marca só onde a pessoa age (chamadas de contato, envio) ou fecha um traço. Não use como enfeite.
- Elementos novos seguem a linguagem de prancha: cantos retos, linhas de 1px, sem sombra.
- No desktop largo, não diminua a altura do painel de contato (~670 px numa tela de 1536 × 730).
