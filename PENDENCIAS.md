# Pendências

Lista revisada em 06/12/2026 (os itens da planilha e do Apps Script não foram conferidos nessa data). Só entra aqui o que ainda falta.

## 1. Formulário: e-mail para quem enviou (você)

- [ ] **Publicar de novo o script**: colar `docs/apps-script.gs`, salvar e publicar uma "Nova versão" (Implantar → Gerenciar implantações → Editar → Nova versão). Esta versão tira a conferência do domínio do e-mail. Não precisa rodar `configurar` de novo nem criar propriedade.
- [ ] **Testar o e-mail para quem enviou**: enviar uma mensagem pelo site com um e-mail seu e conferir que chegam o aviso ao escritório e o e-mail "recebemos sua mensagem", com o protocolo. Depois, `resumoSemanal` executado pelo editor.
- [ ] **Reordenar as colunas** (se quiser): o script acha cada coluna pelo título, e a ordem fica livre (sugestão no guia).
- [ ] **Apagar linhas de teste da planilha**: IGA-0003 ("Teste Automatico", domínio inventado) e, se houver, "Maria Teste" (maria@empresa.com.br).

## 2. Conteúdo do escritório

- [ ] **Perfil da Empresa no Google e Google Search Console**: criados pelo escritório. Funcionam no endereço atual. A meta tag do Search Console vai no `<head>`.

## 3. Depende de conta

- [ ] **Cloudflare Turnstile**: verificação anti-robô conferida pelo script. Depende de uma conta gratuita na Cloudflare, criada pelo escritório; funciona no endereço do GitHub Pages. A chave pública vai no site; a secreta, nas Propriedades do script. Até lá, o e-mail para quem enviou se apoia no limite de envios (3 por hora por e-mail, 30 no total) e nas armadilhas contra robôs. Se houver abuso, `CONFIRMACAO` = `false` desliga esse e-mail na hora.

## 4. Operação

- [ ] **Teste mensal do formulário**: enviar uma mensagem de teste e conferir que chega.
- [ ] **Prazo para apagar dados**: por quanto tempo guardar os contatos e como atender pedido de exclusão (LGPD). Hoje a limpeza é manual. A exclusão automática não foi implementada.
