// Gera os HTML de e-mail desta pasta: node design/gerar.js
// A confirmação vem do próprio docs/apps-script.gs, para a prévia não ficar diferente do que é enviado.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const SITE = 'https://mateusdogan.github.io/IGA/';
const INSTAGRAM = 'https://www.instagram.com/iga.arquitetura/';
const SANS = "font-family:Jost,'Century Gothic',Helvetica,Arial,sans-serif;";
const SERIF = "font-family:'Libre Caslon Display',Georgia,'Times New Roman',serif;font-weight:400;";
const gravar = (nome, titulo, corpo) => fs.writeFileSync(path.join(__dirname, nome),
  `<!doctype html>\n<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${titulo}</title></head>\n<body style="margin:0;padding:0">\n${corpo}\n</body></html>\n`);
const tabela = (estilo = '', extra = '') => `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;${estilo}"${extra}>`;

// comLogo=false: no modelo o topo já mostra a marca
const assinatura = (nome, cargo, comLogo = true) => `${tabela(`${SANS}color:#2B2622`)}<tr>
${comLogo ? `<td valign="middle" style="padding:4px 18px 4px 0;border-right:2px solid #944226"><span style="font-size:34px;letter-spacing:5px;font-weight:300">iga</span><span style="font-size:34px;color:#944226">.</span></td>` : ''}
<td valign="middle" style="padding:4px 0 4px ${comLogo ? 18 : 0}px;line-height:1.5">
<div style="font-size:16px">${nome}</div>
<div style="font-size:12px;color:#5C554D">${cargo}</div>
<div style="font-size:12px;color:#5C554D;padding-top:6px">IGA Arquitetura, Campinas, SP</div>
<div style="font-size:12px"><a href="${SITE}" style="color:#944226;text-decoration:none">Site</a> &nbsp;·&nbsp; <a href="${INSTAGRAM}" style="color:#944226;text-decoration:none">Instagram</a></div>
</td></tr></table>`;

const EQUIPE = [
  ['mateus', 'Mateus Dogan', 'TI'],
  ['isabel', 'Isabel Recamon de Melo', 'Arquiteta e urbanista'],
  ['gustavo', 'Gustavo Henrique', 'Arquiteto e urbanista'],
  ['gabriela', 'Gabriela Muheim', 'Arquiteta e urbanista'],
];
for (const [arquivo, nome, cargo] of EQUIPE) {
  gravar(`assinatura-${arquivo}.html`, `Assinatura: ${nome}`, `<div style="padding:24px">${assinatura(nome, cargo)}</div>`);
}

// Moldura para e-mails escritos pela equipe (propostas, respostas): topo, texto e assinatura
gravar('email-modelo.html', 'Modelo de e-mail IGA', `${tabela('', ' width="100%" bgcolor="#EAE0D3"')}<tr><td align="center" style="padding:32px 12px">
${tabela('max-width:560px', ' width="100%" bgcolor="#F7F2EC"')}
<tr><td bgcolor="#2B2622" style="padding:28px 32px;${SANS}color:#F2E8DC"><span style="font-size:34px;letter-spacing:6px;font-weight:300">iga</span><span style="font-size:34px;color:#D9A58A">.</span><div style="font-size:12px;color:#D9CBB8;padding-top:4px">Arquitetura, interiores e design gráfico</div></td></tr>
<tr><td bgcolor="#944226" height="4" style="font-size:0;line-height:0">&nbsp;</td></tr>
<tr><td style="padding:36px 32px;${SANS}font-size:15px;line-height:1.7;color:#2B2622">
<h1 style="margin:0 0 16px;${SERIF}font-size:30px;line-height:1.15">Título do e-mail</h1>
<p style="margin:0 0 14px">Olá, [nome].</p>
<p style="margin:0">Escreva aqui a mensagem.</p></td></tr>
<tr><td style="padding:24px 32px 32px;border-top:1px solid #D9CBB8">${assinatura('Seu nome', 'Seu cargo', false)}</td></tr>
</table></td></tr></table>`);

const gs = vm.createContext({ Utilities: { formatDate: () => '06/12/2026' } });
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'docs', 'apps-script.gs'), 'utf8'), gs);
gravar('email-confirmacao.html', 'Prévia: confirmação do formulário',
  gs.htmlConfirmacao('Recebemos sua mensagem.', 'IGA-0001', '#', [['Frente', 'Interiores']],
    'Quero reformar a sala e a cozinha do meu apartamento, com mais luz e armários.'));
gravar('email-aviso.html', 'Prévia: aviso interno de novo contato', gs.htmlAviso({
  nome: 'Ana Souza', email: 'ana@exemplo.com.br', celular: '', cidade: 'Campinas', tipo: 'Interiores',
  mensagem: 'Quero reformar a sala e a cozinha do meu apartamento.' }, 'IGA-0001', ''));
console.log('E-mails gerados em design/.');
