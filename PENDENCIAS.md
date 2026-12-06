# Pendências

Lista revisada em 06/12/2026 (os itens da planilha e do Apps Script não foram conferidos nessa data). Próximo passo: publicar de novo o script, agora sem a conferência do domínio, e testar o e-mail para quem enviou (bloco 1), enquanto o escritório reúne o conteúdo (bloco 2). Só entra aqui o que ainda falta e foi confirmado para o projeto. O que ficou de fora está no fim, em "Fora do projeto por enquanto".

## 1. Formulário: e-mail para quem enviou (você)

- [ ] **Publicar de novo o script**: colar `docs/apps-script.gs`, salvar e publicar uma "Nova versão" (Implantar → Gerenciar implantações → Editar → Nova versão). Esta versão tira a conferência do domínio do e-mail. Não precisa rodar `configurar` de novo nem criar propriedade.
- [ ] **Testar o e-mail para quem enviou**: enviar uma mensagem pelo site com um e-mail seu e conferir que chegam o aviso ao escritório e o e-mail "recebemos sua mensagem", com o protocolo. Depois, `resumoSemanal` executado pelo editor.
- [ ] **Reordenar as colunas** (se quiser): o script acha cada coluna pelo título, e a ordem fica livre (sugestão no guia).
- [ ] **Apagar linhas de teste da planilha**: IGA-0003 ("Teste Automatico", domínio inventado) e, se houver, "Maria Teste" (maria@empresa.com.br).

## 2. Conteúdo do escritório

- [ ] **Projetos de design gráfico**: não há nenhum no site. O texto de Projetos diz "casas, interiores e estandes" até chegar algum.
- [ ] **Confirmar textos**: nomes, locais e textos dos projetos (vieram das legendas do Instagram), bios da equipe (resumidas do Instagram), textos do escritório e dos serviços (escritos para o site) e as quatro etapas de cada frente em "Do traço à entrega".
- [ ] **Contatos reais**: e-mail e telefone são provisórios (`iga@e-mail.com`, `+55 01 29876-5432`) e o LinkedIn aponta para a página inicial da rede. Aparecem em `index.html` (aba de contato e rodapé), em `privacidade.html` e em `CONTACT_EMAIL`, no topo de `forms_validation.js`.
- [ ] **Perfil da Empresa no Google e Google Search Console**: criados pelo escritório. Funcionam no endereço atual. A meta tag do Search Console vai no `<head>`.
- [ ] **Licença e marca**: o `LICENSE` já está pronto (direitos de Mateus Dogan e IGA Arquitetura, nome legal confirmado em 05/12/2026). Falta só um acordo simples por escrito, até por e-mail, dizendo de quem é o site (código e design) e que o escritório autoriza usar as fotos, os renders e os nomes dos clientes. O registro da marca no INPI é opcional.

## 3. Depende de conta

- [ ] **Cloudflare Turnstile**: verificação anti-robô conferida pelo script. Depende de uma conta gratuita na Cloudflare, criada pelo escritório; funciona no endereço do GitHub Pages. A chave pública vai no site; a secreta, nas Propriedades do script. Até lá, o e-mail para quem enviou se apoia no limite de envios (3 por hora por e-mail, 30 no total) e nas armadilhas contra robôs. Se houver abuso, `CONFIRMACAO` = `false` desliga esse e-mail na hora.

## 4. Antes de publicar de vez

- [ ] **Política de privacidade**: reescrita em 05/12/2026, simples e com base legal, ANPD e servidores do Google fora do Brasil. Falta o e-mail real (ver "Contatos reais") e, se quiserem, revisão jurídica.
- [ ] **Teste em aparelhos reais**: iPhone, Android e Safari no Mac (menu, galeria e seus controles, formulário, rodapé, rascunho, hero em pé, navbar ao rolar).

## 5. Investigar depois

- [ ] **Conferir se o domínio do e-mail existe**: tirada em 26/11/2026 para o formulário funcionar sem ela. No teste com o script publicado, um domínio inventado foi aceito (IGA-0003), embora o DNS público do Google responda que ele não existe. A suspeita é que a consulta (`UrlFetchApp` para `dns.google`) falhe dentro do Apps Script, e o script aceitava o e-mail quando a consulta falhava. Os envios do site não mostram registro em Execuções (vêm de visitantes anônimos), então a investigação começa por uma função de teste rodada no editor. O código anterior está no commit `bb517ff` (`dominioRecebeEmail` em `docs/apps-script.gs`). Também falta decidir o que fazer com e-mails maliciosos.

## 6. Profissionalização (sugestões, a confirmar)

Incluídas em 05/12/2026. Vêm da leitura do repositório, sem auditoria de desempenho ou acessibilidade, e ainda não foram confirmadas para o projeto.

**Antes de código (conversa com o escritório)**

- [ ] **Contas em nome do escritório**: confirmar quem é dono e quem tem acesso ao repositório, à hospedagem, à planilha e ao Apps Script.

**Operação**

- [ ] **Aviso de falha e cópia dos contatos**: teste mensal do formulário e cópia periódica da planilha.
- [ ] **Prazo para apagar dados**: por quanto tempo guardar os contatos e como atender pedido de exclusão (LGPD). Limpeza manual. Há uma especificação e um plano de exclusão automática em `docs/superpowers/` (05/12/2026), ainda não implementados: decidir se seguem.

**Qualidade técnica**

- [ ] **Validador de HTML no GitHub Actions** (opcional): o `html-validate` já passa sem erros na auditoria local (06/12/2026); falta decidir se entra no Actions.
- [ ] **Faixa de marcas sem pausa**: a pausa ao passar o mouse foi retirada a pedido (06/12/2026). Só quem usa "reduzir movimento" consegue parar a faixa (a WCAG 2.2.2 pede um controle de pausa).
- [ ] **Medir o site publicado**: rodar a auditoria no endereço do GitHub Pages.
- [ ] **Versões menores das fotos de Projetos** (opcional): economia estimada pelo Lighthouse de 70 KB no celular e 300 KB no desktop; precisa de uma ferramenta de redimensionamento.
- [ ] **Texto de exemplo dos campos** (opcional): auditoria de 06/12/2026 feita e corrigida (área principal, link de pular, faixa, contraste do Processo, verde oliva escurecido para #627139 e títulos do rodapé). Sobrou o texto de exemplo dentro dos campos do formulário, em 2,96:1. Para chegar a 4,5:1 ele ficaria igual ao texto digitado, então foi mantido: o rótulo acima de cada campo já diz o que preencher. O carrossel do hero continua sem pausa, por decisão do projeto. Lighthouse em 06/12/2026, local, página inicial: acessibilidade, boas práticas e SEO em 100; desempenho 100 no desktop e, com compressão, 100 no celular.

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
- Domínio próprio: o site fica em `mateusdogan.github.io/IGA/` (decidido em 05/12/2026).
- Endereço físico: a equipe trabalha remotamente; o site diz só Campinas, SP (05/12/2026).
- Apto Natu 53 (reforma em Piracicaba): o Instagram só tem stories da obra, sem fotos do apartamento pronto (05/12/2026).
- Faixa de marcas: fica com os 10 logos fictícios de `Public/assets/marcas/` (decidido em 05/12/2026).
- Área (m²) dos projetos: o escritório não vai informar; o carimbo segue sem área (05/12/2026).
- Imagens em alta: não há originais; ficam os renders do Instagram, que já estão todos no site, em `Public/assets/projetos/` (05/12/2026).
