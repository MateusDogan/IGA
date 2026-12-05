# Pendências

Lista revisada em 05/12/2026 (os itens da planilha e do Apps Script não foram conferidos nessa data). Próximo passo: publicar de novo o script, agora sem a conferência do domínio, e testar o e-mail para quem enviou (bloco 1), enquanto o escritório reúne o conteúdo (bloco 2). Só entra aqui o que ainda falta e foi confirmado para o projeto. O que ficou de fora está no fim, em "Fora do projeto por enquanto".

## 1. Formulário: e-mail para quem enviou (você)

- [ ] **Publicar de novo o script**: colar `docs/apps-script.gs`, salvar e publicar uma "Nova versão" (Implantar → Gerenciar implantações → Editar → Nova versão). Esta versão tira a conferência do domínio do e-mail. Não precisa rodar `configurar` de novo nem criar propriedade.
- [ ] **Testar o e-mail para quem enviou**: enviar uma mensagem pelo site com um e-mail seu e conferir que chegam o aviso ao escritório e o e-mail "recebemos sua mensagem", com o protocolo. Depois, `resumoSemanal` executado pelo editor.
- [ ] **Reordenar as colunas** (se quiser): o script acha cada coluna pelo título, e a ordem fica livre (sugestão no guia).
- [ ] **Apagar linhas de teste da planilha**: IGA-0003 ("Teste Automatico", domínio inventado) e, se houver, "Maria Teste" (maria@empresa.com.br).

## 2. Conteúdo do escritório

- [ ] **Imagens em alta**: Projetos e o hero usam renders tirados do Instagram (Residência CP, Salão JM e Estande Alux), com 900 a 1440 px. Pedir os arquivos originais e, se houver, fotos de obra pronta.
- [ ] **Projetos de design gráfico**: não há nenhum no site. O texto de Projetos diz "casas, interiores e estandes" até chegar algum.
- [ ] **Confirmar textos**: nomes, locais e textos dos projetos (vieram das legendas do Instagram), bios da equipe (resumidas do Instagram), textos do escritório e dos serviços (escritos para o site) e as quatro etapas de cada frente em "Do traço à entrega".
- [ ] **Primeira foto do hero**: a legenda é genérica ("Projeto 1 · Arquitetura, 2025"). Pedir o nome e o ano do projeto e trocar `data-name`, `data-meta` e o `alt` em `index.html`.
- [ ] **Área dos projetos**: m² de cada um, para o carimbo. Campo vazio não aparece.
- [ ] **Contatos reais**: e-mail e telefone são provisórios (`iga@e-mail.com`, `+55 01 29876-5432`) e o LinkedIn aponta para a página inicial da rede. Aparecem em `index.html` (aba de contato e rodapé), em `privacidade.html` e em `CONTACT_EMAIL`, no topo de `forms_validation.js`.
- [ ] **Endereço e região**: rua e CEP, para trocar `Organization` por `LocalBusiness` nos dados estruturados. Confirmar se o escritório quer dizer que atende a região (os projetos estão em Sorocaba e São Paulo).
- [ ] **Faixa de marcas**: mostra "Outro Ipsum." repetido. Trocar pelos logos dos clientes (exemplo `nome.svg` comentado em `index.html`) ou por uma frase real.
- [ ] **Perfil da Empresa no Google e Google Search Console**: criados pelo escritório. Funcionam no endereço atual. A meta tag do Search Console vai no `<head>`.
- [ ] **Licença e marca**: `LICENSE` reserva todos os direitos a Mateus Dogan e IGA Arquitetura. Falta o nome legal do escritório, o acordo por escrito sobre a titularidade e, se quiserem, o registro da marca no INPI.

## 3. Depende de conta ou domínio

- [ ] **Cloudflare Turnstile**: verificação anti-robô conferida pelo script. Depende de uma conta gratuita na Cloudflare, criada pelo escritório, e do domínio próprio. A chave pública vai no site; a secreta, nas Propriedades do script. Até lá, o e-mail para quem enviou se apoia no limite de envios (3 por hora por e-mail, 30 no total) e nas armadilhas contra robôs. Se houver abuso, `CONFIRMACAO` = `false` desliga esse e-mail na hora.
- [ ] **Domínio**: se houver, trocar `mateusdogan.github.io/IGA/` no `<head>` de `index.html` (`canonical`, `og:url`, `og:image`), em `robots.txt` e em `sitemap.xml`, nos caminhos `/IGA/` de `404.html` (ícone, fontes e link de volta), em `SITE_URL` de `docs/apps-script.gs`, e configurar no GitHub Pages.

## 4. Antes de publicar de vez

- [ ] **Data no sitemap**: o `lastmod` de `sitemap.xml` está em 24/11/2026, anterior às últimas mudanças. Atualizar na publicação.
- [ ] **Política de privacidade**: revisão jurídica de `privacidade.html`. Ela já cita a planilha do Google, as fontes locais, o rascunho salvo no navegador e o e-mail de confirmação.
- [ ] **Teste em aparelhos reais**: iPhone, Android e Safari no Mac (menu, galeria e seus controles, formulário, rodapé, rascunho, hero em pé, navbar ao rolar).

## 5. Investigar depois

- [ ] **Conferir se o domínio do e-mail existe**: tirada em 26/11/2026 para o formulário funcionar sem ela. No teste com o script publicado, um domínio inventado foi aceito (IGA-0003), embora o DNS público do Google responda que ele não existe. A suspeita é que a consulta (`UrlFetchApp` para `dns.google`) falhe dentro do Apps Script, e o script aceitava o e-mail quando a consulta falhava. Os envios do site não mostram registro em Execuções (vêm de visitantes anônimos), então a investigação começa por uma função de teste rodada no editor. O código anterior está no commit `bb517ff` (`dominioRecebeEmail` em `docs/apps-script.gs`). Também falta decidir o que fazer com e-mails maliciosos.

## 6. Profissionalização (sugestões, a confirmar)

Incluídas em 05/12/2026. Vêm da leitura do repositório, sem auditoria de desempenho ou acessibilidade, e ainda não foram confirmadas para o projeto.

**Antes de código (conversa com o escritório)**

- [ ] **Domínio e e-mail próprios**: tratar como requisito, com SPF, DKIM e DMARC. Os arquivos a trocar estão em "Domínio" (bloco 3).
- [ ] **Contas em nome do escritório**: confirmar quem é dono e quem tem acesso ao repositório, à hospedagem, à planilha, ao Apps Script e ao domínio.
- [ ] **Acordo por escrito**: titularidade do site (ver "Licença e marca", bloco 2) e autorização para usar fotos, renders e nomes de clientes.

**Operação**

- [ ] **Aviso de falha e cópia dos contatos**: teste mensal do formulário e cópia periódica da planilha.
- [ ] **Prazo para apagar dados**: por quanto tempo guardar os contatos e como atender pedido de exclusão (LGPD). Limpeza manual.

**Qualidade técnica**

- [ ] **Verificação a cada publicação**: GitHub Actions conferindo links quebrados e HTML inválido.
- [ ] **Testes das regras do formulário**: elas existem no site e no script e podem divergir.
- [ ] **Versão dos arquivos automática**: script para trocar o `?v=AAAAMMDD`.
- [ ] **Auditoria de acessibilidade e desempenho**: Lighthouse e WCAG, com atenção ao cursor, ao carrossel, à faixa em movimento e ao contraste sobre o verde.

**Conteúdo**

- [ ] **Uma página por projeto**: ver `docs/revisao-design-conversao-seo.md`.
- [ ] **Depoimentos e perguntas frequentes**: prazo, atendimento e primeira conversa.
- [ ] **Manual curto para o escritório**: trocar fotos e textos e acompanhar os contatos.

## Fora do projeto por enquanto

Podem voltar se o escritório pedir.

- Aba "Suspeitos" na planilha (25/11/2026).
- Lista de e-mails temporários e sugestão de correção de digitação no e-mail: recusariam ou corrigiriam endereços reais de domínios fora das listas (26/11/2026).
- Campos de orçamento, prazo e área no formulário; anexos no Drive (25/11/2026).
- Botão de WhatsApp, agendamento de conversa e registro de consentimento LGPD com limpeza automática (25/11/2026).
- Estatísticas de visitas (25/11/2026).
- Esconder a faixa de marcas: ela fica até chegarem os logos (25/11/2026).
