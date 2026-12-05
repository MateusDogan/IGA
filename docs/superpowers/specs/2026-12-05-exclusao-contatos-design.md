# Exclusão automática de contatos (desenho)

## Intenção
Não guardar na planilha dados de contatos que não avançaram, sem risco de apagar um cliente por status esquecido.

## Regras
| Status | O que acontece |
| --- | --- |
| Novo (ou vazio) | apagado 12 meses após a data de envio, depois de avisado há pelo menos 30 dias |
| Em contato, Proposta | nunca apagado; com mais de 12 meses, aparece no resumo para revisão |
| Fechado | nunca apagado |

## Funcionamento
- Roda junto do `resumoSemanal` (segunda, por volta das 8h). Não cria gatilho novo.
- Coluna nova `avisado`: data em que o contato entrou no aviso. O aviso começa quando faltam 30 dias para os 12 meses. A data só é gravada depois que o e-mail sai.
- Só apaga linha com status Novo, 12 meses completos e `avisado` há 30 dias ou mais. Pode ocorrer até uma semana depois do prazo.
- Mudar o status cancela: a rotina limpa `avisado`. Se voltar a Novo, é avisado de novo.
- Linha sem data válida nunca é apagada.
- O resumo lista: a vencer (protocolo, nome, data prevista), apagados (só protocolo) e para revisão.
- Propriedade `EXCLUSAO`: só com `true` apaga. Sem ela, o resumo mostra o que seria apagado. Os avisos são gravados nos dois casos.
- Apaga de baixo para cima, com a mesma trava da gravação. A marcação de `confirmado` passa a procurar a linha pelo protocolo dentro da trava, porque os números das linhas mudam.

## Fora do alcance
- E-mails na caixa do escritório e nos enviados: limpeza manual.
- Histórico de versões da planilha: pode conservar o que foi apagado.

## Documentos a ajustar
`privacidade.html` (prazo de 12 meses e cópias em e-mail), `docs/google-sheets-setup.md` (coluna e propriedade) e `PENDENCIAS.md` (a limpeza automática sai de "Fora do projeto"; o registro de consentimento continua lá).

## Abordagens
- **Avisar antes (escolhida):** permite corrigir um status esquecido; um pouco mais de código.
- **Apagar direto:** mais simples; um erro passa despercebido.
- **Anonimizar:** preserva contagens; o texto pode sobrar no histórico.

## Como testar
Com `EXCLUSAO` desligada, numa cópia da planilha, usar linhas com datas antigas em cada status e conferir o resumo; depois ligar e conferir que só saem as linhas Novo avisadas há 30 dias.

## A critério de quem implementa
Nomes de funções e texto do resumo.
