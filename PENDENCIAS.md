# Pendências

Lista revisada em 06/12/2026. Só entra aqui o que ainda falta.

## 1. Conteúdo do escritório

- [ ] **Perfil da Empresa no Google e Google Search Console**: criados pelo escritório. Funcionam no endereço atual. A meta tag do Search Console vai no `<head>`.

## 2. Depende de conta

- [ ] **Cloudflare Turnstile**: verificação anti-robô conferida pelo script. Depende de uma conta gratuita na Cloudflare, criada pelo escritório; funciona no endereço do GitHub Pages. A chave pública vai no site; a secreta, nas Propriedades do script. Até lá, o e-mail para quem enviou se apoia no limite de envios (3 por hora por e-mail, 30 no total) e nas armadilhas contra robôs. Se houver abuso, `CONFIRMACAO` = `false` desliga esse e-mail na hora.

## 3. Depende de domínio próprio

- [ ] **Cabeçalhos de segurança que o GitHub Pages não permite**: X-Content-Type-Options, Permissions-Policy e proteção contra iframe (X-Frame-Options ou `frame-ancestors` na CSP). Só funcionam como cabeçalho HTTP, não em `<meta>`. Com um domínio próprio apontado pela Cloudflare (plano gratuito), uma regra de transformação de resposta acrescenta os três. A CSP e a Referrer-Policy já estão em `<meta>` (ver README).
