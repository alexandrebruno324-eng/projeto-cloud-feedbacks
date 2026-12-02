# Escalabilidade, custos e limites — Equipe 3

**Data da pesquisa:** 02/12/2026. **Projeto:** Cloud Feedbacks. Este planejamento trata de **comentários com IA**, não de encomendas.

## O que medimos de verdade

Fizemos ensaio local simples com Node.js e **60 requisições por cenário** à rota `/api/health`:

| Concorrência | Sucessos | Falhas | RPS observados | Latência média | p95 |
|---:|---:|---:|---:|---:|---:|
| 5 | 60/60 | 0 | 603,89 | 5,72 ms | 16,62 ms |
| 10 | 60/60 | 0 | 1.508,67 | 6,11 ms | 13,45 ms |
| 20 | 60/60 | 0 | 1.601,17 | 10,85 ms | 17,05 ms |

**ATENÇÃO:** é um teste curtíssimo em `localhost` para uma rota que apenas devolve JSON. Estes RPS **não representam capacidade para análise por IA** nem capacidade da Vercel, do Firebase ou do Gemini. Não usamos esses números como faixa garantida.

## Faixas planejadas para o processamento de feedbacks

| Faixa de RPS | Reação planejada |
|---|---|
| 0–5 | Medir tempo por feedback, erros, custo e cotas |
| 5–10 | Verificar taxa de uso da Gemini API, Firestore e concorrência |
| 10–50 | Filas de trabalho e limites de entrada; otimizar consultas |
| 50–100 | Dimensionar processamento assíncrono, planos pagos, réplicas |
| >100 | Testar capacidade e reavaliar arquitetura, orçamento e disponibilidade |

São hipóteses para a banca. Para comprovar a escala do fluxo real, precisamos criar contas de laboratório e executar testes controlados com autorização, respeitando o limite de 5 feedbacks por usuário a cada 10 minutos.

## Dados de consumo estimados

Adotamos **30 dias por mês**; **1 transação de limite de taxa (1 leitura + 1 gravação)** + **1 gravação de feedback** por análise. Admitimos **20% de feedbacks negativos**, que geram tentativa de e-mail. Não incluímos consultas de histórico, tentativas falhas, logs, índices, rede, armazenamento nem outros custos.

| Feedbacks/dia | Feedbacks/mês | Leituras Firestore/dia | Gravações/dia | Alertas/dia |
|---:|---:|---:|---:|---:|
| 100 | 3.000 | 100 | 200 | 20 |
| 1.000 | 30.000 | 1.000 | 2.000 | 200 |
| 5.000 | 150.000 | 5.000 | 10.000 | 1.000 |

## Cotas de referência verificadas

- **Firestore Standard:** 50 mil leituras/dia, 20 mil gravações/dia, 20 mil exclusões/dia, 1 GiB e 10 GiB de saída/mês. Uma base gratuita por projeto (https://firebase.google.com/docs/firestore/quotas). Não confundir com o Firestore Enterprise, que usa outra unidade de cobrança.
- **Resend Free:** 3.000 mensagens/mês **e** 100/dia. Resend Pro: US$ 20/mês por até 50 mil e-mails/mês (https://resend.com/pricing).
- **Gemini 3.5 Flash-Lite:** nível pago Standard: US$ 0,30 por 1 milhão de tokens de entrada e US$ 2,50 por 1 milhão de tokens de saída (https://ai.google.dev/gemini-api/docs/pricing). RPM/TPM/RPD precisam ser lidos no painel real do projeto.
- **Vercel Hobby:** gratuito para uso pessoal/não comercial; produção comercial precisa de plano compatível (https://vercel.com/docs/plans/hobby). Conferir limites da conta.
- **Firebase Auth:** limites e custos dependem do tipo de login e plano (https://firebase.google.com/pricing). Conferir usuários ativos e cotas no console.

## Memória de cálculo (simulação parcial)

Hipótese: 500 tokens de entrada e 100 de saída por feedback, com o modelo Gemini acima. O sistema envia um e-mail somente para os 20% negativos.

`custo IA por análise = 500 × US$ 0,30 / 1.000.000 + 100 × US$ 2,50 / 1.000.000 = US$ 0,00040`

| Feedbacks/dia | Gemini pago/mês (USD) | Resend mínimo indicado | Subtotal parcial (USD) |
|---:|---:|---|---:|
| 100 | 1,20 | Free (até 20 alertas/dia) | **1,20** |
| 1.000 | 12,00 | Pro (200 alertas/dia) = US$ 20/mês | **32,00** |
| 5.000 | 60,00 | Pro (1.000 alertas/dia) = US$ 20/mês | **80,00** |

**Importante:** os subtotais **não são custo total da aplicação**. Não incluem Vercel, armazenamento, rede, possíveis leituras extras do Firestore, autenticação, tributos e outros custos. Se alguma cota gratuita for alcançada ou preços variarem, o subtotal aumenta. Também não são cobranças reais e não foram exportados da calculadora oficial. O nível gratuito do Gemini pode reduzir o custo de testes quando disponível e permitido.

## Simulação oficial ainda necessária

Para gerar orçamento na [Google Cloud Pricing Calculator](https://cloud.google.com/products/calculator):

1. Selecionar **Firestore Standard** e a região **São Paulo (southamerica-east1)**.
2. Informar as operações mensais estimadas: 3.000/30.000/150.000 leituras mensais e 6.000/60.000/300.000 gravações mensais, conforme os cenários acima.
3. Incluir armazenamento estimado em GiB, banda de saída e leituras de histórico **medidas**. Não inventar esses valores.
4. Salvar link/print da simulação e acrescentar a nota sobre as cotas gratuitas, respeitando sua aplicação diária.
5. Somar Gemini, Resend e Vercel separadamente, pelos seus painéis de preços.

Orçamentos e alertas **avisam**, mas não interrompem automaticamente a cobrança (https://cloud.google.com/firestore/pricing). Devemos configurar alertas de gastos e limites de uso onde disponíveis.
