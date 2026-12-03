# Barema e tarefas de conclusão

03/12/2026 · Preparação local concluída; aprovação final depende de evidências da execução publicada. Os pontos são os pesos do instrumento, não nota atribuída pela auditoria.

| Critério | Peso | Preparado | Falta comprovar/concluir | Responsável |
|---|---:|---|---|---|
| Arquitetura, modelo, provedor e diagrama | 2,0 | README e diagramas coerentes com serverless + Docker alternativo | Registrar IDs/regiões; Firebase separado informado pelo grupo; conferir projeto Vercel | Gustavo |
| Identidade, segredos, TLS/DNS e borda | 1,5 | JWT, verificação, isolamento UID, limpeza de sessão, limites e headers | Regras/IAM, Auth real, WAF disponível e evidências TLS/DNS | João e Gustavo |
| RPS, escala e região | 1,5 | Faixas sem sobreposição, limites e plano de medição | Medição fim a fim limitada e região efetiva | Fred |
| Docker, Registry e CI/CD | 1,5 | Docker/npm ci, workflows e prova de execução anterior | Run/imagem/deploy desta revisão | Gustavo |
| Custos/Free Tier/monitoramento | 1,5 | Planilha formal com fórmulas e fontes; operações corrigidas | Tarifas/uso reais, campos pendentes, cotas dos painéis e alertas | Fred |
| Repositório, tarefas e documentação | 1,0 | README, divisão acordada e guias completos | Publicar PR, registrar tarefas reais, links de evidências e contribuições | Equipe |
| Diferencial e aplicação de negócio | 1,0 | IA + alerta negativo e explicação de valor | Demonstração real, limitações e confirmação de entrega | Bruno e João |

## Quatro correções da primeira parte

| Pedido do professor | Situação desta revisão |
|---|---|
| Relatório de custos/segurança e limites gratuitos | Documentado; planilha entregue, campos operacionais ainda pendentes |
| Faixas explícitas de RPS | Documentadas como planejamento; capacidade não certificada |
| Diagrama com Docker e CI/CD | Incluído, separando imagem GHCR de deploy Vercel |
| Autenticação operacional | Implementada e coberta localmente; revalidar com contas reais após deploy |

## Ordem de execução

- [ ] Gustavo: conferir IDs Firebase/Vercel e domínio acadêmico; preservar BRN.
- [ ] Gustavo/Bruno: criar índice `feedbacks`; revisar regras e IAM do Firebase acadêmico; manter histórico existente.
- [ ] Equipe: revisar nomes/funções, abrir PR com base acadêmica, CI aprovada e merge.
- [ ] Gustavo: guardar run, GHCR e deployment do mesmo commit.
- [ ] João/Bruno: testes reais A/B/C, sessão, 429, persistência, Resend e Docker.
- [ ] Fred: preencher planilha com região/tarifas, quotas e medição; registrar monitoramento.
- [ ] Equipe: atualizar links/prints em EVIDENCIAS e registrar tarefas no GitHub Issues/Projects com responsáveis reais.
- [ ] Equipe: ensaiar apresentação de até 15 minutos e perguntas de até 10 minutos.

Divisão da fala sugerida: Gustavo 4 minutos (problema/arquitetura/CI); Bruno 4 (fluxo e demonstração); João 4 (segurança/testes/evidências); Fred 3 (custos/RPS/limites). Isso é plano de apresentação, não evidência de autoria anterior. BRN fica como demonstração fictícia opcional, se solicitada.
