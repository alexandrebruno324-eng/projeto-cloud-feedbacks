# Memória de cálculo — Cloud Feedbacks (FinOps, preços e cenários)

**Atualização da pesquisa: 02/12/2026.** Valores em **USD**. **Projeção de consumo, não fatura real nem orçamento oficial exportado da Google Cloud Calculator.** Esse documento se refere só ao **Cloud Feedbacks**, não à BRN Transportes.

## 1. Links oficiais de preços e políticas

| Fornecedor | Referência |
|---|---|
| Vercel | https://vercel.com/pricing ; https://vercel.com/docs/functions/usage-and-pricing (tarifas regionais) |
| Gemini API | https://ai.google.dev/gemini-api/docs/pricing ; modelo `gemini-3.5-flash-lite` |
| Resend | https://resend.com/pricing |
| Firestore Standard | https://cloud.google.com/firestore/pricing ; https://firebase.google.com/docs/firestore/quotas |
| Firebase Auth | https://firebase.google.com/docs/auth ; https://firebase.google.com/docs/projects/billing/firebase-pricing-plans |
| GitHub Actions | https://docs.github.com/en/billing/concepts/product-billing/github-actions |
| GitHub Container Registry | https://docs.github.com/en/billing/concepts/product-billing/github-packages |
| Google Cloud Calculator | https://cloud.google.com/products/calculator |
| Referência regional histórica SP (a reconfirmar) | https://www.ba.gov.br/prodeb/sites/site-prodeb/files/migracao_2024/arquivos/repositorio-midias/documentos/2024-12/Tabela%20de%20Pre%C3%A7os%20Servi%C3%A7os%20-%20Google_0.pdf |

## 2. Premissas do cálculo para 1 feedback

- **30 dias/mês** e o mesmo volume todos os dias.
- **Gemini 3.5 Flash-Lite Standard pago:** 500 tokens de entrada e 100 tokens de saída. A API considera também tokens de saída/raciocínio contabilizados; por isso medir os tokens reais de uma amostra é obrigatório antes de fechar orçamento.
- **Firestore Standard:** 1 leitura da transação de limite + 2 gravações (transação de limite e documento de feedback) + 1 consulta de histórico que retorna **5 documentos em média**; total **6 leituras e 2 escritas por análise**. Leitura de índice, histórico maior e outras consultas não estão incluídas.
- **E-mails Resend:** 20% de comentários negativos, 1 e-mail por negativo; conta **apenas alerta de feedback**, não mensagens de cadastro enviadas pelo Firebase.
- **Vercel:** site e funções no **Pro** para cliente comercial; 3 invocações de função por feedback (config, feedback e histórico). **Esse número é hipótese**: usuários podem consultar mais ou menos vezes.
- **Firebase Authentication:** login por e-mail/senha no serviço básico, sem custos adicionais de SMS ou Identity Platform. Quantidade de MAUs não foi informada; tarifação especial não incorporada.
- **Armazenamento Firestore:** **não incluído**, pois não medimos tamanho real de documento e índices. Ex.: com 2 KiB por documento, 1.500.000 feedbacks acumulam aproximadamente 2,86 GiB somente de documentos em um mês (sem índices); após ultrapassar 1 GiB, pode haver custo adicional. Tráfego, logs, backup e impostos também não foram medidos.
- **Região Firestore:** considerar SP `southamerica-east1` no cálculo oficial, **validar que é o banco realmente criado nessa região**.

## 3. Preços por serviço para apresentar ao cliente

| Serviço | Preço base | Uso adicional/observação |
|---|---:|---|
| Vercel Hobby (acadêmico) | US$ 0/mês | Não é plano para uso comercial; limites e suspensão ao exceder cotas |
| Vercel Pro (cliente) | **US$ 20/mês** por assento dev | Inclui US$ 20 em crédito de uso; CPU, memória, invocações, CDN e transferências podem consumir crédito e exceder o valor |
| Vercel Function Invocations | Hobby: 1 milhão incluídas; **Pro: cobrança por uso desde a primeira** | US$ 0,60/1 milhão de invocações Pro; pode ser absorvido pelo crédito mensal de uso |
| Vercel Active CPU (hipótese em `gru1`) | **US$ 0,221/CPU-h** | Cobrada no Pro durante execução ativa; variar por região |
| Vercel Provisioned Memory (hipótese em `gru1`) | **US$ 0,0183/GB-h** | Cobrada no Pro durante vida da instância, inclusive espera de I/O |
| Gemini Flash-Lite | **US$ 0,30/1 milhão tokens de entrada** | **US$ 2,50/1 milhão tokens de saída** |
| Resend Free | US$ 0/mês | Máx. 100 e-mails/dia e 3.000/mês |
| Resend Pro | **US$ 20/mês** | Até 50.000 e-mails/mês; US$ 0,90/mil excedentes com pay-as-you-go ativo |
| Resend Scale | **US$ 90/mês** | Até 100.000 e-mails/mês; excedentes conforme tabela |
| Firestore Standard | Grátis até cotas | 50 mil leituras e 20 mil escritas por dia, 1 GiB armazenado e 10 GiB saída/mês |
| Firestore São Paulo (referência histórica) | **US$ 0,045/100 mil leituras** | **US$ 0,135/100 mil escritas**, **a confirmar em cotação oficial atual** |
| Firebase Auth básico | US$ 0 na modalidade utilizada | Identity Platform, MAU excedente, SMS e outros provedores exigem conferência da modalidade |
| GitHub Actions | US$ 0 para runners padrão públicos | Serviços premium e repositórios privados podem ter cobrança |
| GHCR | US$ 0 atualmente para imagens de contêiner | Armazenamento/transmissão de imagem gratuitos segundo GitHub |
| Docker Engine local | US$ 0 para o ambiente utilizado | Não inclui um servidor para hospedar contêiner; não implantado no projeto |
| HTTPS e domínio Vercel | US$ 0 adicional no domínio gerenciado | Domínio próprio será pago fora do sistema e dependerá do registrador |

Os custos reais dos serviços gerenciados são separados de manutenção, atendimento, tributos, domínio próprio e lucro do desenvolvedor.

## 4. Tabela de cenários operacionais (projeção para 30 dias)

| Feedbacks/dia | Feedbacks/mês | Leituras/dia | Escritas/dia | Invocações Vercel/mês | E-mails/mês | Gemini/mês | Resend/mês | Firestore operações/mês* | Vercel Pro estimada | **Subtotal projetado** |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 100 | 3.000 | 600 | 200 | 9.000 | 600 | US$ 1,20 | US$ 0,00 | US$ 0,00 | US$ 20,00 | **US$ 21,20** |
| 1.000 | 30.000 | 6.000 | 2.000 | 90.000 | 6.000 | US$ 12,00 | US$ 20,00 | US$ 0,00 | US$ 20,00 | **US$ 52,00** |
| 5.000 | 150.000 | 30.000 | 10.000 | 450.000 | 30.000 | US$ 60,00 | US$ 20,00 | US$ 0,00 | US$ 20,00 | **US$ 100,00** |
| 50.000 | 1.500.000 | 300.000 | 100.000 | 4.500.000 | 300.000 | US$ 600,00 | US$ 245,00 | US$ 6,62* | **US$ 41,76** (sim.) | **US$ 893,38*** |

\* Firestore calculado com **preço regional histórico** de SP, **não certificado como tarifa atual**. Requer cotação pelo calculador oficial. Todas as linhas excluem **Firestore armazenamento, transferências e índices adicionais**, **diferenças entre CPU/memória real e hipótese simulada, CDN/tráfego excedente**, impostos, domínio, eventual Firebase Identity Platform, custos de desenvolvimento/manutenção, incidentes e outros serviços não usados. **Portanto não apresentar como custo total garantido**.

\** O crédito de US$ 20 no Pro ajuda a cobrir os US$ 2,70 estimados em invocações e parte dos recursos de CPU/memória nesse cenário, mas isso depende do consumo do restante dos recursos. O valor **real** da CPU/memória/CDN é indeterminado sem telemetria; os US$ 41,76 da tabela são apenas simulação operacional. Não afirmar que 50 mil feedbacks por dia estejam operacionalmente validados.

## 5. Memória de cálculo, sem pular etapas

### IA

`custo por análise = (tokens_entrada × 0,30 + tokens_saida × 2,50) / 1.000.000`

Para 500 + 100 tokens: `(500 × 0,30 + 100 × 2,50) / 1.000.000 = US$ 0,00040`.

| Feedbacks/mês | Tokens entrada | Tokens saída | Custo IA |
|---:|---:|---:|---:|
| 3.000 | 1.500.000 | 300.000 | US$ 1,20 |
| 30.000 | 15.000.000 | 3.000.000 | US$ 12,00 |
| 150.000 | 75.000.000 | 15.000.000 | US$ 60,00 |
| 1.500.000 | 750.000.000 | 150.000.000 | US$ 600,00 |

### Resend

`e-mails por mês = feedbacks/dia × 30 × 0,20`

- 600/mês, 20/dia: Free **US$ 0**.
- 6.000/mês, 200/dia: Free não atende limite diário; Pro **US$ 20**.
- 30.000/mês, 1.000/dia: Pro **US$ 20**.
- 300.000/mês: Pro + excedentes = `20 + (300.000 - 50.000) / 1.000 × 0,90 = US$ 245`. É indispensável habilitar overages e confirmar limites de envios/entregabilidade; para produção, o plano adequado pode ser outro.

### Firestore Standard (operações; exemplo 50.000/dia)

- Leitura diária: 50.000 × (1 transação + 5 documentos de histórico) = **300.000**.
- Leituras cobradas/dia: 300.000 – 50.000 gratuitas = **250.000**.
- Tarifa ilustrativa São Paulo: 250.000 × US$ 0,045 / 100.000 × 30 = **US$ 3,375/mês**.
- Escritas diárias: 50.000 × 2 = **100.000**.
- Escritas cobradas/dia: 100.000 – 20.000 gratuitas = **80.000**.
- Tarifa ilustrativa São Paulo: 80.000 × US$ 0,135 / 100.000 × 30 = **US$ 3,240/mês**.
- Subtotal de operações: **US$ 6,615 ≈ US$ 6,62/mês**. Tarifa regional **precisa ser confirmada**.

### Vercel (invocações)

- 50.000 × 30 × 3 = **4.500.000 invocações/mês**.
- Pro não inclui franquia de invocações (a referência de 1 milhão incluída é do Hobby).
- 4.500.000 / 1.000.000 × US$ 0,60 = **US$ 2,70** de uso; pode ser absorvido por créditos do Pro.
- Ilustração em **São Paulo (`gru1`)**: supondo **100 ms CPU ativa por invocação** e **0,5 GB alocados durante 1 s por invocação**, CPU = `4,5 milhões × 0,1s / 3600 × 0,221 = US$ 27,63`; memória = `4,5 milhões × 0,5GB × 1s / 3600 × 0,0183 = US$ 11,44`; invocações = US$ 2,70. Uso = US$ 41,76. **Vercel = US$ 20 assinatura + US$ 41,76 uso − US$ 20 crédito = US$ 41,76**. Essas durações e a região são só hipóteses; uso real é desconhecido.
- Sem medir duração ativa, memória e tráfego, **não há como garantir o valor mensal completo da Vercel**, especialmente com alto volume.

## 6. Cotas/limites que podem impedir escala mesmo com orçamento

- **5 feedbacks por usuário a cada 10 minutos** no código; não significa 5 RPS do sistema todo.
- Gemini tem limites RPM/TPM/RPD que dependem do plano e painel. 50.000 feedbacks/dia significam ~0,58 feedback/s em média, mas picos podem ser muitas vezes maiores.
- Resend limita mensagens por dia no Free; os planos pagos também podem precisar de verificação de domínio, ajustes de throughput e limites de API.
- Firestore tem cotas diárias e limites de índices/consultas; histórico não é sempre 5 documentos.
- Vercel Hobby não pode ser tratado como hospedagem comercial garantida; Pro tem cotas, créditos e cobrança adicional.

## 7. O que falta para a cotação formal exigida pelo professor

1. Entrar em https://cloud.google.com/products/calculator e selecionar **Firestore Standard**.
2. Escolher **São Paulo (`southamerica-east1`)**.
3. Inserir as operações do cenário, **descontar cotas gratuitas conforme instruções do calculador** e informar armazenamento/saída com medidas ou hipóteses documentadas.
4. Salvar o **link gerado e uma captura de tela com data e região**.
5. Conferir no Firebase a **região real do Firestore**; se diferente de SP, refazer o cálculo na região verdadeira ou explicar a diferença entre ambiente atual e proposta.
6. Medir consumo real de tokens do Gemini em 10–20 análises, tamanho médio de documento, número médio de consultas de histórico e CPU/banda Vercel. Só então converter a estimativa em orçamento operacional melhor fundamentado.
7. Configurar alertas de orçamento e uso em Google Cloud e Vercel; **alerta não necessariamente interrompe a cobrança**.

As faixas de RPS **planejadas** são 0–5, 5–10, 10–50, 50–100 e acima de 100. O ensaio local de `/api/health` fez 180 chamadas, sem testar Gemini; não apresentar isso como desempenho de IA.
