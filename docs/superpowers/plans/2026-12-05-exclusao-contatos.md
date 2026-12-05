# Exclusão automática de contatos: plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:subagent-driven-development (recommended) or superpowers:executing-plans. Steps use checkbox syntax.

**Goal:** apagar contatos "Novo" com 12 meses, sempre depois de 30 dias de aviso.

**Architecture:** uma função pura decide o que fazer com cada linha; `resumoSemanal` aplica a decisão e escreve o e-mail. Tudo em `docs/apps-script.gs`.

**Tech Stack:** Google Apps Script; testes com `node --test` (módulo `vm`), sem dependências.

**Spec:** `docs/superpowers/specs/2026-12-05-exclusao-contatos-design.md`

## Global Constraints
- 12 meses de calendário a partir de `data`; aviso a partir de 30 dias antes; exclusão só com `avisado` há 30 dias ou mais.
- Só apaga com a propriedade `EXCLUSAO` exatamente `true`.
- Status vazio vale `Novo`. Linha sem data válida nunca é apagada.
- E-mail identifica apagados só pelo protocolo. Nenhum gatilho novo.

## Review Focus
- Falha no envio do resumo: nenhum `avisado` é gravado.
- `avisado` com texto digitado à mão: tratado como não avisado.
- Status desconhecido na célula: nunca apaga.
- Planilha só com títulos: resumo sai sem erro.
- Confirmação clicada de linha já apagada: página "Mensagem não encontrada".

### Task 1: Regra de decisão
**Files:** Modify `docs/apps-script.gs`; Create `tests/limpeza.test.js`.

**Interfaces:** Produces `classificar(status, data, avisado, hoje)` → `'apagar' | 'avisar' | 'aguardar' | 'limpar' | 'revisar' | 'nada'`.
- Novo/vazio, antes da janela: `limpar` se há `avisado`, senão `nada`.
- Novo/vazio, na janela, sem `avisado` válido: `avisar`.
- Novo/vazio, 12 meses completos e `avisado` há 30 dias: `apagar`; demais avisados: `aguardar`.
- Em contato/Proposta: `limpar` se há `avisado`; senão `revisar` após 12 meses, ou `nada`.
- Fechado ou desconhecido: `limpar` se há `avisado`, senão `nada`. Data inválida: `nada`.

- [ ] Escrever o teste: carregar o `.gs` com `vm.runInNewContext(fonte, ctx)` e, com `hoje = new ctx.Date('2026-12-07T12:00:00Z')` e datas criadas por `ctx.Date`, afirmar:
  - `('Novo','2025-12-01','2026-11-02')` → `apagar`
  - `('', '2025-12-01', '')` → `avisar`
  - `('Novo','2025-12-01','2026-11-30')` → `aguardar`
  - `('Novo','2026-06-01','')` → `nada`
  - `('Proposta','2025-01-01','')` → `revisar`
  - `('Fechado','2020-01-01','2025-01-01')` → `limpar`
  - `('???','2020-01-01','')` → `nada`
  - `('Novo','abc','2020-01-01')` → `nada`
  - `('Novo','2025-12-01','ontem')` → `avisar`
- [ ] Rodar `node --test tests/`: esperado FALHA (`classificar is not a function`).
- [ ] Implementar `classificar`.
- [ ] Rodar `node --test tests/`: esperado PASSA.
- [ ] Commit: `Regra de exclusão de contatos`.

### Task 2: Aplicar no resumo semanal
**Files:** Modify `docs/apps-script.gs` (`TITULOS`, `resumoSemanal`, `marcarConfirmado`, `doGet`, `doPost`, comentário do topo); Create `tests/resumo.test.js`.

**Interfaces:** Consumes `classificar`. Produces coluna `avisado` em `TITULOS`; `marcarConfirmado(protocolo, valor, manterConfirmacao)` → `boolean`, procurando a linha dentro de `LockService.getScriptLock()`.

Ordem em `resumoSemanal`, sob a trava: ler e classificar; montar o corpo (a vencer: protocolo, nome, maior data entre 12 meses e `avisado`+30; apagados ou "seriam apagados": protocolo; revisar: protocolo, nome); enviar; só depois do envio gravar/limpar `avisado` e, com `EXCLUSAO=true`, apagar de baixo para cima com `deleteRow`. Contagens por status excluem as linhas apagadas. Sem `EMAIL_ESCRITORIO`, não avisa nem apaga.

- [ ] Escrever testes com dublês de `SpreadsheetApp`, `MailApp`, `PropertiesService`, `LockService` e `Utilities` (matriz em memória): `sem_flag_nao_apaga`, `com_flag_apaga_de_baixo_para_cima` (duas vencidas não adjacentes), `falha_no_email_nao_grava_nem_apaga`, `planilha_so_com_titulos`, `confirmacao_de_linha_apagada_devolve_false`, `corpo_nao_contem_dados_dos_apagados`.
- [ ] Rodar `node --test tests/`: esperado FALHA nos novos.
- [ ] Implementar.
- [ ] Rodar `node --test tests/`: esperado PASSA.
- [ ] Commit: `Exclusão automática no resumo semanal`.

### Task 3: Documentos
**Files:** Modify `privacidade.html`, `docs/google-sheets-setup.md`, `PENDENCIAS.md`.

- [ ] Privacidade, "Por quanto tempo": contatos sem andamento saem da planilha após 12 meses (pode levar algumas semanas a mais); e-mails e histórico da planilha podem conservar cópias. Atualizar o mês no topo.
- [ ] Guia: coluna `avisado`, propriedade `EXCLUSAO`, rodar `configurar`, publicar nova versão, conferir um resumo antes de ligar.
- [ ] Pendências: tirar a limpeza automática de "Fora do projeto"; acrescentar publicar, testar numa cópia, ligar `EXCLUSAO`, limpar e-mails à mão e revisão jurídica do prazo. Enquanto `EXCLUSAO` não for ligada, não publicar o novo texto de privacidade.
- [ ] Conferir com `git diff`. Commit: `Documenta a exclusão de contatos`.
