# Evidências e limites da validação

Revisão preparada em 03/12/2026 a partir de `bd9af99d185d22f3d95ffde098cfdafbf5d91ff4`. Os resultados abaixo distinguem versão anterior online e correções locais.

## Correções locais

`npm run check`, `npm run lint` e `npm test`: executar/ver resultado final em `VALIDACAO_LOCAL.txt` do pacote. A suíte cobre autenticação simulada, isolamento UID, consulta ordenada, cotas, validação, falhas IA/e-mail, persistência de status, tokens, sessão, respostas atrasadas, duplo envio e smoke HTTP real local. `test/isolamento.test.js` confirma controles de cota independentes e índice da consulta acadêmica. O lint é uma checagem heurística curta, não análise de segurança exaustiva.

Nenhum teste local comprova configurações dos provedores ou ausência absoluta de vulnerabilidades. Docker não está disponível no ambiente desta correção; validação Docker desta revisão depende de execução local do grupo ou Actions. O SDK Firebase real em navegador e as contas de teste também não foram exercitados nesta revisão.

## Configuração informada pelo grupo

Em 03/12/2026, o grupo confirmou Firebase acadêmico separado do BRN; Vercel e Resend compartilhados. Ainda falta distinguir conta Vercel compartilhada de projeto Vercel compartilhado e registrar os IDs. A correção preserva `feedbacks` e `limites_feedback`; não migra dados.

## Evidências anteriores que permanecem úteis

- [CI anterior aprovado com Docker e publicação GHCR](https://github.com/alexandrebruno324-eng/projeto-cloud-feedbacks/actions/runs/47017918509).
- [Pacote GHCR](https://github.com/alexandrebruno324-eng/projeto-cloud-feedbacks/pkgs/container/projeto-cloud-feedbacks).
- [Aplicação acadêmica](https://cloud-feedbacks-equipe3-web.vercel.app).
- A auditoria anterior verificou rotas públicas, 401/405 e proteção de arquivos; isso não é um teste autenticado completo.
- O README anterior relatava análise real em 02/12/2026, ID `IyoyjuKbydID0l3WkC88` e alerta aceito. É relato anterior da equipe, não nova execução desta revisão nem confirmação de entrega.
- O teste health local antigo registrou 180/180 respostas; não é capacidade do fluxo com IA.
- O workflow Vercel opcional anterior podia ficar verde com publicação pulada por falta de secrets. Foi corrigido para execução manual com erro explícito; aprovação CI não deve ser confundida com deploy Vercel.

## Preencher após publicar

| Evidência | Link/arquivo | Data/commit | Responsável |
|---|---|---|---|
| PR e CI desta revisão | PENDENTE | PENDENTE | Gustavo |
| Imagem GHCR e digest/tag | PENDENTE | PENDENTE | Gustavo |
| Deploy Vercel acadêmico | PENDENTE | PENDENTE | Gustavo |
| Firebase IDs/região/índice/regras | PENDENTE | PENDENTE | Gustavo/João |
| Testes A/B/C, 400/401/403/429 | PENDENTE | PENDENTE | João |
| Histórico recente e logout | PENDENTE | PENDENTE | João |
| Feedback e tokens persistidos | PENDENTE | PENDENTE | Bruno |
| Resend aceitação e entrega | PENDENTE | PENDENTE | Bruno |
| Planilha com tarifas reais e uso | PENDENTE | PENDENTE | Fred |
| Quotas/monitoramento/carga limitada | PENDENTE | PENDENTE | Fred |

Guardar evidências sem segredos ou dados pessoais de terceiros. Não preencher “aprovado” antes de executar.
