# Pendências

Lista revisada em 06/12/2026 (os itens da planilha e do Apps Script não foram conferidos nessa data). Próximo passo: publicar de novo o script, agora sem a conferência do domínio, e testar o e-mail para quem enviou (bloco 1), enquanto o escritório reúne o conteúdo (bloco 2). Só entra aqui o que ainda falta e foi confirmado para o projeto. O que ficou de fora está no fim, em "Fora do projeto por enquanto".

## 1. Formulário: e-mail para quem enviou (você)

- [ ] **Publicar de novo o script**: colar `docs/apps-script.gs`, salvar e publicar uma "Nova versão" (Implantar → Gerenciar implantações → Editar → Nova versão). Esta versão tira a conferência do domínio do e-mail. Não precisa rodar `configurar` de novo nem criar propriedade.
- [ ] **Testar o e-mail para quem enviou**: enviar uma mensagem pelo site com um e-mail seu e conferir que chegam o aviso ao escritório e o e-mail "recebemos sua mensagem", com o protocolo. Depois, `resumoSemanal` executado pelo editor.
- [ ] **Reordenar as colunas** (se quiser): o script acha cada coluna pelo título, e a ordem fica livre (sugestão no guia).
- [ ] **Apagar linhas de teste da planilha**: IGA-0003 ("Teste Automatico", domínio inventado) e, se houver, "Maria Teste" (maria@empresa.com.br).

## 2. Conteúdo do escritório

- [ ] **Projetos de design gráfico**: não há nenhum no site. O texto de Projetos diz "casas, interiores e estandes" até chegar algum.
- [ ] **Perfil da Empresa no Google e Google Search Console**: criados pelo escritório. Funcionam no endereço atual. A meta tag do Search Console vai no `<head>`.

## 3. Depende de conta

- [ ] **Cloudflare Turnstile**: verificação anti-robô conferida pelo script. Depende de uma conta gratuita na Cloudflare, criada pelo escritório; funciona no endereço do GitHub Pages. A chave pública vai no site; a secreta, nas Propriedades do script. Até lá, o e-mail para quem enviou se apoia no limite de envios (3 por hora por e-mail, 30 no total) e nas armadilhas contra robôs. Se houver abuso, `CONFIRMACAO` = `false` desliga esse e-mail na hora.

## 4. Relatório semanal (você)

- [ ] **Ligar o envio por e-mail**: no GitHub, em Settings → Secrets and variables → Actions, criar `MAIL_USER` (Gmail que envia), `MAIL_PASSWORD` (senha de app desse Gmail) e `MAIL_TO` (quem recebe). Depois, em Actions → "Relatório do site" → Run workflow, para testar. Opcional: revisão jurídica da política de privacidade.

## 5. Investigar depois

- [ ] **Conferir se o domínio do e-mail existe**: tirada em 26/11/2026 para o formulário funcionar sem ela. No teste com o script publicado, um domínio inventado foi aceito (IGA-0003), embora o DNS público do Google responda que ele não existe. A suspeita é que a consulta (`UrlFetchApp` para `dns.google`) falhe dentro do Apps Script, e o script aceitava o e-mail quando a consulta falhava. Os envios do site não mostram registro em Execuções (vêm de visitantes anônimos), então a investigação começa por uma função de teste rodada no editor. O código anterior está no commit `bb517ff` (`dominioRecebeEmail` em `docs/apps-script.gs`). Também falta decidir o que fazer com e-mails maliciosos.

## 6. Profissionalização (sugestões, a confirmar)

Incluídas em 05/12/2026. Vêm da leitura do repositório, sem auditoria de desempenho ou acessibilidade, e ainda não foram confirmadas para o projeto.


**Operação**

- [ ] **Teste mensal do formulário**: enviar uma mensagem de teste e conferir que chega.
- [ ] **Prazo para apagar dados**: por quanto tempo guardar os contatos e como atender pedido de exclusão (LGPD). Limpeza manual. Há uma especificação e um plano de exclusão automática em `docs/superpowers/` (05/12/2026), ainda não implementados: decidir se seguem.

**Qualidade técnica**

- [ ] **Texto de exemplo dos campos** (opcional): auditoria de 06/12/2026 feita e corrigida (área principal, link de pular, faixa, contraste do Processo, verde oliva escurecido para #627139 e títulos do rodapé). Sobrou o texto de exemplo dentro dos campos do formulário, em 2,96:1. Para chegar a 4,5:1 ele ficaria igual ao texto digitado, então foi mantido: o rótulo acima de cada campo já diz o que preencher. O carrossel do hero continua sem pausa, por decisão do projeto. Lighthouse em 06/12/2026 no site publicado, página inicial: 100 em todas as categorias, no celular e no desktop.

**Conteúdo**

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
- Área (m²) dos projetos: o escritório não vai informar as medidas reais; os valores atuais (240, 95 e 60 m²) ficam como estão, por decisão do projeto (06/12/2026).
- Imagens em alta: não há originais; ficam os renders do Instagram, que já estão todos no site, em `Public/assets/projetos/` (05/12/2026).
- Textos, bios e contatos do site: confirmados em 06/12/2026.
- Registro da marca no INPI: não será feito (06/12/2026). O design do site é de Mateus Dogan; as fotos são da IGA.
- Teste em aparelhos reais: feito (06/12/2026).
- Contas em nome do escritório e cópia periódica da planilha (06/12/2026).
- Pausa na faixa de marcas, versões menores das fotos e uma página por projeto: não serão feitas (06/12/2026).
