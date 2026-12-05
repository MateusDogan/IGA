// As regras do formulário existem em dois lugares: no site (Public/scripts/forms_validation.js)
// e no Apps Script (docs/apps-script.gs). Este teste passa os mesmos casos pelos dois e
// falha se um aceitar o que o outro recusa.
// Rodar: node --test "tests/*.test.js"
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const raiz = path.join(__dirname, '..');

// Site: roda o arquivo com um "document" falso e lê FORM_RULES
const site = vm.createContext({ document: { addEventListener() {} } });
vm.runInContext(fs.readFileSync(path.join(raiz, 'Public/scripts/forms_validation.js'), 'utf8'), site);
const { rules } = vm.runInContext('FORM_RULES', site);

// Script: roda o .gs (só declara funções) e usa lerDados + validar, como o doPost
const gs = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(raiz, 'docs/apps-script.gs'), 'utf8'), gs);
const camposInvalidosNoScript = (envio) => gs.validar(gs.lerDados(envio));

// Envio válido; cada caso troca um campo
const base = {
  name: 'Ana Souza', email: 'ana@exemplo.com.br', phone: '', city: 'Campinas',
  message: 'Quero reformar a cozinha do meu apartamento.', tipo: 'Interiores',
};

// [campo, valor, válido?]
const casos = [
  ['name', 'Ana Souza', true],
  ['name', 'José', true],
  ['name', 'A', false],
  ['name', '12', false],
  ['name', 'Ana www.spam.com', false],
  ['name', 'A'.repeat(101), false],
  ['email', 'ana@exemplo.com', true],
  ['email', 'ANA@Exemplo.COM', true],
  ['email', 'ana@exemplo', false],
  ['email', 'ana exemplo@x.com', false],
  ['email', 'ana@x.c', false],
  ['email', 'a@' + 'b'.repeat(250) + '.com', false],
  ['phone', '', true],
  ['phone', '19991827364', true],
  ['phone', '1932718465', true],
  ['phone', '19891827364', false],
  ['phone', '1962718465', false],
  ['phone', '10991827364', false],
  ['phone', '19998765432', false],
  ['phone', '19999999999', false],
  ['phone', '19912345678', false],
  ['phone', '199987654', false],
  ['city', 'Sorocaba', true],
  ['city', '', true],
  ['city', 'C'.repeat(101), false],
  ['message', 'Quero reformar a cozinha do meu apartamento.', true],
  ['message', 'Curta demais', false],
  ['message', '   ' + 'x'.repeat(19) + '   ', false],
  ['message', 'x'.repeat(3000), true],
  ['message', 'x'.repeat(3001), false],
  ['message', 'Veja http://a.com http://b.com http://c.com', true],
  ['message', 'Veja http://a.com http://b.com http://c.com www.d.com', false],
];

for (const [campo, valor, valido] of casos) {
  const nome = `${campo}: ${JSON.stringify(valor.length > 40 ? valor.slice(0, 40) + '…' : valor)}`;
  test(nome, () => {
    const noSite = rules[campo](valor);
    const noScript = !camposInvalidosNoScript({ ...base, [campo]: valor }).includes(campo);
    assert.strictEqual(noSite, valido, 'site');
    assert.strictEqual(noScript, valido, 'Apps Script');
  });
}

test('envio base é válido no script', () => {
  assert.deepStrictEqual([...camposInvalidosNoScript(base)], []);
});

test('script exige uma frente válida', () => {
  assert.ok(camposInvalidosNoScript({ ...base, tipo: '' }).includes('tipo'));
  assert.ok(camposInvalidosNoScript({ ...base, tipo: 'Paisagismo' }).includes('tipo'));
  assert.deepStrictEqual([...camposInvalidosNoScript({ ...base, tipo: 'Arquitetura,Design gráfico' })], []);
});
