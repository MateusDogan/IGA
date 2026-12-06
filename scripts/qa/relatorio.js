// Relatório semanal: o site está no ar? Roda a auditoria (qa.js) e lista o que mudou na semana.
// Grava relatorio.txt e assunto.txt nesta pasta; o envio por e-mail é feito por enviar.py.
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const SITE = 'https://mateusdogan.github.io/IGA/';
const PAGINAS = [SITE, `${SITE}privacidade.html`];

(async () => {
  const alertas = [];
  for (const url of PAGINAS) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(20000) });
      if (!r.ok) alertas.push(`${url} respondeu ${r.status}`);
    } catch (e) { alertas.push(`${url} não respondeu: ${e.message}`); }
  }
  const noAr = !alertas.length;

  let auditoria = 'Auditoria não executada: o site não respondeu.';
  if (noAr) {
    const r = spawnSync(process.execPath, [path.join(__dirname, 'qa.js'), ...PAGINAS], { encoding: 'utf8', timeout: 900000 });
    auditoria = (r.stdout || '').split('\nResumo e relatórios completos em:')[0].trim();
    if (r.status !== 0 || !auditoria) alertas.push('a auditoria não terminou');
    // notas abaixo de 90, links com falha e itens que não puderam ser medidos
    for (const linha of auditoria.split('\n')) {
      const notas = linha.includes(' | ') ? [...linha.matchAll(/ (\d+)(?= \||$)/g)].map((m) => Number(m[1])) : [];
      if (notas.some((n) => n < 90)) alertas.push(`nota abaixo de 90: ${linha}`);
      if (/[1-9]\d* com falha|não gerou relatório|não foi possível/.test(linha)) alertas.push(linha.replace(/^- /, ''));
    }
    // o endereço que falhou vai junto nos avisos, no topo do e-mail
    const links = auditoria.split('## Links')[1]?.split('\n## ')[0] || '';
    alertas.push(...links.split('\n').filter((l) => /^- (\d+|\?) http/.test(l)).map((l) => `link com falha: ${l.slice(2)}`));
    const html = (auditoria.match(/### HTML\n- /g) || []).length;
    if (html) alertas.push(`erros de HTML em ${html} página(s)`);
  }

  const git = spawnSync('git', ['log', '--since=7 days ago', '--date=format:%d/%m', '--format=- %ad %s'], { encoding: 'utf8' });
  const feito = (git.stdout || '').trim() || 'Nenhuma mudança publicada nos últimos 7 dias.';

  const estado = !noAr ? 'FORA DO AR' : alertas.length ? 'NO AR, COM AVISOS' : 'NO AR E OK';
  const texto = [
    `Site: ${SITE}`,
    `Situação: ${estado}`,
    ...(alertas.length ? ['', 'Avisos:', ...alertas.map((a) => `- ${a}`)] : []),
    '', 'O que mudou na semana:', feito,
    '', auditoria, '',
  ].join('\n');
  fs.writeFileSync(path.join(__dirname, 'relatorio.txt'), texto);
  fs.writeFileSync(path.join(__dirname, 'assunto.txt'), `IGA: ${estado}`);
  console.log(texto);
})();
