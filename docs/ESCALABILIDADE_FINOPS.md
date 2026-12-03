# Escalabilidade, custos e segurança operacional

03/12/2026 · [Planilha formal editável](FinOps_Cloud_Feedbacks.xlsx). A planilha atende ao formato de estimativa por planilha previsto no instrumento; um print de calculadora oficial pode complementar, mas não substitui conferir região e premissas. Ainda não é orçamento fechado nem fatura do projeto.

## Modelo de operação corrigido

Uma análise aceita lê/grava o controle de uso e grava o feedback: **1 leitura + 2 escritas**. Cada histórico lê/grava seu próprio controle de cota e lê até 20 documentos. Um negativo gera mais uma escrita para atualizar o status do alerta. Assim, com 1 histórico por feedback, média de 5 documentos retornados e 20% negativos:

- Leituras por feedback: `1 + 1 × (1 + 5) = 7`.
- Escritas por feedback: `2 + 1 + 0,20 = 3,20`.
- A regra antiga de 6 leituras e 2 escritas ficou obsoleta após as correções.
- Tentativas bloqueadas, retries de transações, falhas, consultas extras, migrações e testes adicionam consumo. Consultas vazias têm leitura mínima. Uso BRN não está incluído. Firebase foi informado como separado; Vercel/Resend compartilhados podem disputar cotas e créditos da conta/equipe.
- O modelo não cobre armazenamento/índices, transferências, exclusões, backup, autenticação paga nem custos de outros produtos. Conferir a cobrança efetiva, inclusive entradas de índice quando aplicável.

A IA recebe limite de saída de 1.024 tokens. A planilha usa média hipotética de 500 tokens de entrada e 100 de saída por análise; substituir por medição de `usoTokens`. Incluir tokens de raciocínio cobrados. O teto de geração não é a média de consumo nem limita custos totais do projeto.

## Preços e limites de referência

| Serviço | Referência e condição | Conferência necessária |
|---|---|---|
| Firestore Standard | 50.000 leituras e 20.000 escritas/dia; 1 GiB de armazenamento e 10 GiB de saída/mês na base elegível | Região, tarifa e consumo do Firebase acadêmico. Tarifas de operações ficam vazias na planilha até confirmar; não usamos tabela histórica como atual |
| Gemini 3.5 Flash-Lite | Standard pago: USD 0,30/milhão de tokens de entrada e USD 2,50/milhão de saída | Modelo disponível, plano, RPM/TPM/RPD e tokens reais no AI Studio |
| Resend | Free: 100 e-mails/dia e 3.000/mês; referência Pro: USD 20/50.000, excedentes USD 0,90 por bloco de 1.000 | Domínio/remetente, limite por segundo e habilitação de excedentes; arredondar blocos para cima |
| Vercel | Cenário comercial Pro: hipótese 1 assento USD 20 e crédito USD 20; gru1 CPU USD 0,221/h, memória USD 0,0183/GB-h, invocações USD 0,60/milhão | Plano, região real, assentos, uso/crédito compartilhado; memória durante espera também conta |
| Firebase Auth | E-mail/senha depende da modalidade habilitada e limites operacionais | Spark/Blaze, Identity Platform, usuários ativos, envio de confirmação/reset; não supor quota ilimitada |
| GitHub/GHCR | Repositório público com runners padrão; imagem conforme política de preços do serviço | Plano, armazenamento e eventuais recursos pagos; não inclui hospedagem Docker externa |
| Domínio/TLS | Endereço padrão Vercel com HTTPS | Domínio próprio, se usado, tem registro/renovação à parte |

Fontes oficiais consultadas/referenciadas em 03/12/2026: [Firestore](https://cloud.google.com/firestore/pricing), [Gemini](https://ai.google.dev/gemini-api/docs/pricing), [Resend](https://resend.com/pricing), [excedentes Resend](https://resend.com/changelog/pay-as-you-go-pricing), [Vercel compute](https://vercel.com/docs/functions/usage-and-pricing), [Vercel planos](https://vercel.com/pricing), [Auth limites](https://firebase.google.com/docs/auth/limits), [GitHub Actions](https://docs.github.com/en/billing/concepts/product-billing/github-actions), [GitHub Packages](https://docs.github.com/en/billing/concepts/product-billing/github-packages).

## Usar a planilha

1. Em **Premissas**, editar células azuis com valores efetivos. Os campos vermelhos de tarifa Firestore precisam da região real e unidade USD/100 mil documentos. Não converter por engano preços por milhão sem ajustar a unidade.
2. O cenário-base é **1.000 feedbacks/dia, 30 dias** e carga uniforme. Ajustar histórias por feedback, documentos lidos, proporção negativa e tokens. Cota diária não acumula para outros dias.
3. A aba **Custos** calcula volume, operações, excedentes e subtotal operacional. Com as hipóteses base: 30.000 análises, IA USD 12, Resend USD 20, Firestore operações USD 0 e Vercel USD 20: **subtotal parcial USD 52/mês**. É um cenário comercial pago, não custo observado do trabalho acadêmico.
4. Os custos Firestore de documentos podem ser zero dentro das cotas modeladas mesmo com tarifa vazia. Quando o volume excede a cota, a célula e o subtotal exibem **PENDENTE** até preencher as tarifas. Não interpretar pendência como gratuidade.
5. O modelo Vercel usa 3 funções por feedback, 100 ms de CPU ativa e 0,5 GB por 1 segundo por invocação. São hipóteses simplificadas; substituir pelo painel, observando concorrência e vida da instância.
6. Acrescentar uma estimativa dos itens excluídos ao orçamento final e registrar fontes/data/plano no relatório. Não converter USD para BRL sem taxa/data explícitas. Não contratar plano pago só para produzir evidência.

O laboratório pode operar parcialmente no Free Tier, sujeito às políticas dos planos; a planilha usa tarifas pagas para mostrar uma implantação comercial. Não extrapolar o modelo Pro para Hobby: cotas e restrições são diferentes. BRN não entra como cliente real nem faturamento demonstrado.

## RPS e escalabilidade

| Faixa planejada | Conduta proposta |
|---|---|
| 0 a 5 RPS | Medir latência/erros, quotas e consumo; confirmar tráfego permitido |
| Acima de 5 até 10 RPS | Avaliar gargalo Gemini/Resend, transações e concorrência |
| Acima de 10 até 50 RPS | Avaliar fila, backoff e cache apropriado sem expor histórico de outro UID |
| Acima de 50 até 100 RPS | Projetar processamento assíncrono, ajustar quotas e orçamento |
| Acima de 100 RPS | Reavaliar arquitetura, disponibilidade, capacidade e custo antes de executar |

São faixas de planejamento, não capacidade comprovada. O fluxo atual é síncrono, sem fila/retry persistente. Por UID, 5 análises/10 minutos equivale a média de cerca de 0,0083 RPS; isso não limita globalmente cadastros múltiplos. A proteção de histórico é 30/minuto/UID. Firestore permite limite entre instâncias; transações podem repetir sob disputa. Provar isso no ambiente de teste, sem atacar produção compartilhada.

O teste antigo de 180 respostas health local verifica apenas a rota leve. A capacidade fim a fim depende de latência, quotas de IA, banco, e-mail, contas e distribuição de requisições. Registrar p50/p95, RPS enviado, 429/5xx, tokens e gastos em teste limitado descrito no [roteiro](TESTES_MANUAIS.md).

## Segurança e monitoramento a comprovar

Revisar região, regras/IAM do Firebase acadêmico, compartilhamento Vercel/Resend, WAF e contas reais conforme [CONFIGURACAO_NUVEM](CONFIGURACAO_NUVEM.md). Registrar Usage e quotas dos provedores e alertas do orçamento escolhido. Alertas por si só não bloqueiam gastos. Guardar prints sem dados sensíveis. Definir responsável por responder a erro 5xx, pico de 429 e alerta de consumo. O código não fornece painel central de observabilidade, webhook de entrega ou desligamento automático por orçamento.
