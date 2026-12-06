// Auditoria de um site: Lighthouse (celular e desktop), HTML e links. Grava um resumo curto.
// Uso: node qa.js <endereço> [outras páginas...]
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const urls = process.argv.slice(2);
if (!urls.length || !urls.every((u) => /^https?:\/\//.test(u))) {
  console.error('Uso: node qa.js <http://endereço> [outras páginas...]');
  process.exit(1);
}
const pasta = path.join(__dirname, 'relatorios', new URL(urls[0]).host.replace(/[^\w.-]/g, '_'));
fs.mkdirSync(pasta, { recursive: true });
const cli = path.join(__dirname, 'node_modules', 'lighthouse', 'cli', 'index.js');
const linhas = [`# Auditoria ${new Date().toLocaleString('pt-BR')}`];
const diz = (s) => linhas.push(s);

function lighthouse(url, modo, n) {
  const base = path.join(pasta, `p${n}-${modo}`);
  fs.rmSync(`${base}.report.json`, { force: true });
  const args = [cli, url, '--output=json', '--output=html', `--output-path=${base}`,
    '--chrome-flags=--headless=new', '--quiet', '--locale=pt-BR'];
  if (modo === 'desktop') args.push('--preset=desktop');
  spawnSync(process.execPath, args, { stdio: 'ignore', timeout: 180000 });
  // no Windows o Lighthouse pode falhar ao apagar a pasta temporária depois de já ter gravado
  if (!fs.existsSync(`${base}.report.json`)) { diz(`- ${modo}: Lighthouse não gerou relatório`); return; }
  const r = JSON.parse(fs.readFileSync(`${base}.report.json`, 'utf8'));
  diz(`\n### ${modo}`);
  diz(Object.values(r.categories).map((c) => `${c.title} ${c.score === null ? '-' : Math.round(c.score * 100)}`).join(' | '));
  for (const c of Object.values(r.categories)) {
    for (const ref of c.auditRefs) {
      const a = r.audits[ref.id];
      if (a.score === null || a.score >= 0.9 || ref.group === 'hidden') continue;
      const alvos = (Array.isArray(a.details?.items) ? a.details.items : []).map((i) => i.node?.selector).filter(Boolean).slice(0, 3);
      diz(`- [${c.id}] ${a.title}${a.displayValue ? ` (${a.displayValue})` : ''}${alvos.length ? `: ${alvos.join(' ; ')}` : ''}`);
    }
  }
}

(async () => {
  const { HtmlValidate } = require('html-validate');
  const { LinkChecker } = await import('linkinator');
  const validador = new HtmlValidate({ extends: ['html-validate:standard'] });

  for (const [i, url] of urls.entries()) {
    diz(`\n## ${url}`);
    lighthouse(url, 'mobile', i + 1);
    lighthouse(url, 'desktop', i + 1);

    diz('\n### HTML');
    try {
      const html = await (await fetch(url)).text();
      const msgs = (await validador.validateString(html)).results.flatMap((r) => r.messages);
      const porRegra = {};
      msgs.forEach((m) => { (porRegra[m.ruleId] ||= []).push(m); });
      if (!msgs.length) diz('sem erros');
      for (const [regra, l] of Object.entries(porRegra)) diz(`- ${regra} x${l.length}: ${l[0].message} (linha ${l[0].line})`);
    } catch (e) { diz(`- não foi possível validar: ${e.message}`); }
  }

  diz('\n## Links');
  try {
    const r = await new LinkChecker().check({ path: urls, timeout: 15000 });
    // redes sociais costumam recusar robôs (999, 403, 429): não é link quebrado, confira no navegador
    const recusado = (l) => /(linkedin|instagram)\.com/.test(l.url) && [999, 403, 429].includes(l.status);
    const falhas = r.links.filter((l) => l.state === 'BROKEN');
    const quebrados = falhas.filter((l) => !recusado(l));
    diz(`${r.links.length} conferidos, ${quebrados.length} com falha`);
    falhas.filter(recusado).forEach((l) => diz(`- recusou o robô (${l.status}), conferir à mão: ${l.url}`));
    quebrados.slice(0, 20).forEach((l) => diz(`- ${l.status || '?'} ${l.url}`));
  } catch (e) { diz(`- não foi possível conferir: ${e.message}`); }

  diz('\n## Conferir à mão\n- teclado (Tab, Enter, Esc)\n- leitor de tela\n- aparência no celular de verdade');
  const texto = linhas.join('\n') + '\n';
  fs.writeFileSync(path.join(pasta, 'resumo.md'), texto);
  console.log(texto);
  console.log(`Resumo e relatórios completos em: ${pasta}`);
})();
