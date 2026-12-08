// Comportamento do Apps Script (docs/apps-script.gs) com os serviços do Google simulados.
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const fonte = fs.readFileSync(path.join(__dirname, '..', 'docs', 'apps-script.gs'), 'utf8');

function carregar(extras = {}) {
  const enviados = [];
  const gs = vm.createContext({
    console: { error() {}, log() {} },
    MailApp: { sendEmail: (m) => enviados.push(m), getRemainingDailyQuota: () => 100 },
    ScriptApp: { getService: () => ({ getUrl: () => 'https://script.test/exec' }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => (k === 'SEGREDO' ? 's' : null) }) },
    Utilities: { computeHmacSha256Signature: () => Array(32).fill(1), formatDate: () => '06/12/2026' },
    HtmlService: { createHtmlOutput: (html) => ({ html, setTitle() { return this; } }) },
    ...extras,
  });
  vm.runInContext(fonte, gs);
  return { gs, enviados };
}
const dados = { nome: 'Compre Agora', email: 'terceiro@exemplo.com', celular: '', cidade: 'Promo', mensagem: 'Visite http://golpe.test agora mesmo', tipo: 'Interiores' };
const props = { getProperty: () => null };

test('a confirmação mostra a mensagem, sem links, nome ou cidade', () => {
  const { gs, enviados } = carregar();
  assert.strictEqual(gs.enviarConfirmacao(props, { ...dados, mensagem: 'Visite http://golpe.test e loja.com.br <b>hoje</b>' }, 'IGA-0007', ''), true);
  const { subject, body, htmlBody } = enviados[0];
  const tudo = subject + body + htmlBody;
  for (const t of ['golpe', 'loja.com', 'Compre', 'Promo', '<b>']) assert.ok(!htmlBody.includes(t) && !(t !== '<b>' && tudo.includes(t)), t);
  for (const t of ['IGA-0007', 'Interiores', 'Visite [link removido]', '&amp;acao=cancelar']) assert.ok(tudo.includes(t), t);
});

test('as respostas da confirmação vão para todos os e-mails do escritório', () => {
  const { gs, enviados } = carregar();
  const comEscritorio = { getProperty: (k) => (k === 'EMAIL_ESCRITORIO' ? 'a@b.test, c@d.test' : null) };
  gs.enviarConfirmacao(comEscritorio, dados, 'IGA-0007', '');
  assert.strictEqual(enviados[0].replyTo, 'a@b.test,c@d.test');
});

const planilhaFalsa = (gs, contato) => {
  const marcas = [];
  gs.linhaDoProtocolo = () => 2;
  gs.lerContato = () => contato;
  gs.marcar = (linha, titulo, valor) => marcas.push([titulo, valor]);
  return marcas;
};
const contato = { confirmado: 'não confirmado' };
const link = (gs, extra) => ({ parameter: { confirmar: 'IGA-0007', t: gs.assinatura('IGA-0007'), ...extra } });

test('o link do e-mail confirma e só avisa que o time vai entrar em contato', () => {
  const { gs } = carregar();
  const marcas = planilhaFalsa(gs, contato);
  const pagina = gs.doGet(link(gs));
  assert.match(marcas[0][1], /^confirmado em/);
  assert.match(pagina.html, /entrar em contato/);
});

test('o link de cancelar só mostra o botão', () => {
  const { gs } = carregar();
  const marcas = planilhaFalsa(gs, contato);
  assert.match(gs.doGet(link(gs, { acao: 'cancelar' })).html, /<button type="submit"/);
  assert.deepStrictEqual(marcas, []);
});

test('assinatura errada não marca nada', () => {
  const { gs } = carregar();
  const marcas = planilhaFalsa(gs, contato);
  gs.doGet({ parameter: { confirmar: 'IGA-0007', t: 'errada' } });
  assert.deepStrictEqual(marcas, []);
});

test('cancelar marca a linha e avisa o escritório', () => {
  const { gs, enviados } = carregar({ PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => ({ SEGREDO: 's', EMAIL_ESCRITORIO: 'a@b.test' })[k] }) } });
  const marcas = planilhaFalsa(gs, contato);
  gs.cancelar({ confirmar: 'IGA-0007', t: gs.assinatura('IGA-0007') });
  assert.match(marcas[0][1], /^cancelado em/);
  assert.strictEqual(enviados.length, 1);
});

test('o aviso ao escritório informa se saiu', () => {
  assert.strictEqual(carregar().gs.avisarEscritorio('a@b.test', dados, 'IGA-0007', ''), true);
  assert.strictEqual(carregar().gs.avisarEscritorio(null, dados, 'IGA-0007', ''), false);
  const falha = carregar({ MailApp: { sendEmail() { throw new Error('cota'); } } });
  assert.strictEqual(falha.gs.avisarEscritorio('a@b.test', dados, 'IGA-0007', ''), false);
});

test('o aviso interno em HTML escapa o que foi digitado e é assinado', () => {
  const { gs } = carregar();
  const html = gs.htmlAviso({ ...dados, nome: '<img src=x>', mensagem: '<script>x</script>' }, 'IGA-0007', '');
  assert.ok(!html.includes('<img') && !html.includes('<script'));
  assert.match(html, /Mateus Dogan/);
});
