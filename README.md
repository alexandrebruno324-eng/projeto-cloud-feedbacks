# Cloud Feedbacks — Análise de Feedbacks com IA

**UNIFAN | Análise e Desenvolvimento de Sistemas | Computação em Nuvem — 2026.2**  
**Professor:** Rafael Levi Batista Costa  
**Equipe 3:** Bruno Alexandre, Gustavo Campinho, João Gabriel Leôncio e Fred Borges.  
**Versão desta documentação:** 02/12/2026.

**[Site publicado](https://cloud-feedbacks-equipe3-web.vercel.app)** · **[Branch acadêmica](https://github.com/alexandrebruno324-eng/projeto-cloud-feedbacks/tree/cloud-feedbacks-academico)** · **[FinOps detalhado](docs/ESCALABILIDADE_FINOPS.md)** · **[Evidências](docs/EVIDENCIAS.md)** · **[Checklist](PENDENCIAS.md)**

> Este projeto acadêmico é **independente** da BRN Transportes. Não usa encomendas ou dados da transportadora.

## 1. O que nosso projeto resolve

Criamos um site para receber opiniões de clientes e organizar automaticamente esses comentários. O usuário faz cadastro, confirma seu e-mail e escreve um feedback. A inteligência artificial Gemini identifica o sentimento (positivo, negativo ou neutro) e a categoria. O resultado fica salvo no Firestore e, se o sentimento for negativo, o sistema solicita o envio de um aviso pelo Resend. Cada usuário consulta apenas seus próprios feedbacks.

O diferencial não é só guardar comentários: é **classificar opiniões com IA e chamar a atenção rapidamente para problemas**. Isso pode ajudar empresas a acompanhar o atendimento e tomar decisões.

## 2. Equipe e responsabilidades

| Integrante | Responsabilidade registrada |
|---|---|
| Bruno Alexandre | Desenvolvimento principal, integração das APIs, testes e publicação acadêmica |
| Gustavo Campinho | **A confirmar com o integrante** |
| João Gabriel Leôncio | **A confirmar com o integrante** |
| Fred Borges | **A confirmar com o integrante** |

A equipe deve confirmar e registrar as funções reais antes da entrega. Todos devem conhecer a arquitetura, segurança, custos e fluxo de execução.

## 3. Tecnologias, modelos de serviço e arquitetura

| Serviço | Utilização | Modelo/observação |
|---|---|---|
| HTML, CSS e JavaScript | Interface do usuário | Frontend estático |
| Vercel e Node.js | Hospedagem, APIs e HTTPS | Serverless / serviço gerenciado |
| Firebase Authentication | Cadastro, login, confirmação de e-mail, JWT | Identidade gerenciada |
| Cloud Firestore **Standard** | Feedbacks e controle de requisições | Banco NoSQL gerenciado |
| Gemini 3.5 Flash-Lite | Classificar feedbacks | API de IA (paga por tokens, conforme plano) |
| Resend | Alertas de feedbacks negativos | API de e-mail transacional |
| GitHub / GitHub Actions | Código, checagens, testes e CI | Versionamento/automação |
| Docker / GHCR | Imagem de contêiner e registro | **Não é a hospedagem da Vercel** |

```mermaid
flowchart TD
    U[Usuário no navegador] -->|HTTPS| E[Vercel Edge - CDN e roteamento /api]
    E --> W[Site na Vercel]
    U -->|Cadastro e login| A[Firebase Authentication]
    W -->|Fetch /api + JWT| E
    E --> F[Node.js - Vercel Functions]
    F -->|Validação JWT| A
    F -->|Leituras e escritas| D[(Cloud Firestore Standard)]
    F -->|Análise de sentimentos| G[Gemini API]
    F -->|Comentários negativos| R[Resend]
    H[GitHub: cloud-feedbacks-academico] --> CI[GitHub Actions: check, lint, testes]
    CI --> DK[Build e verificação Docker]
    DK --> CR[GitHub Container Registry]
    H -->|Deploy automático por integração Git| V[Vercel]
    CR -.-> C[Deploy em hospedagem Docker: não adotado]
    V --> W
```

**Por que Firestore e não SQL?** Nossos feedbacks são documentos com campos `uid`, `texto`, `sentimento`, `categoria` e `criadoEm`. O banco NoSQL facilita armazenar esse formato e filtrar o histórico por usuário. Também usamos uma coleção `limites_feedback` para controlar tentativas.

**Região:** a cotação de referência é **São Paulo (`southamerica-east1`)**, como definido no planejamento. A região efetiva do banco deve ser confirmada no console Firebase; não devemos afirmar que a Vercel e o Gemini executam nessa mesma região. Escolhemos SP para reduzir latência de dados brasileiros, sabendo que o preço regional pode ser superior ao de regiões nos EUA.

## 4. Segurança e autorização

- Autenticação por Firebase Authentication, e-mail verificado e validação do JWT no backend.
- Cada histórico é filtrado pelo `uid` validado; o frontend não define de quem são os dados.
- As regras do Firestore negam acesso direto do cliente. O backend acessa via Admin SDK e verifica permissões.
- Proteção de até **5 análises por usuário a cada 10 minutos**; isso é um limite **por conta**, não um firewall global.
- Validação de texto, tamanho máximo de **2.000 caracteres** e tratamento de saída HTML nos alertas.
- Chaves e contas de serviço somente em variáveis de ambiente (`.env` local ou **Secrets de produção na Vercel**); nunca versioná-las.
- HTTPS/TLS e endereço `*.vercel.app` gerenciados pelo provedor. Para domínio próprio, configurar DNS A/CNAME conforme documentação da Vercel.
- A Vercel oferece recursos de firewall/DDoS, mas **regras WAF personalizadas não estão comprovadas como configuradas neste projeto**.

Códigos HTTP a demonstrar: **400** (texto inválido), **401** (sem token/token inválido), **403** (e-mail não verificado), **429** (limite de uso); além de testar contas diferentes para garantir isolamento.

## 5. O que já funcionou na internet

Em **02/12/2026**, publicamos o Cloud Feedbacks na Vercel e confirmamos o fluxo de análise de feedback em produção.

| Teste | Resultado |
|---|---|
| `GET /api/health` | **HTTP 200** |
| `GET /api/config` | **HTTP 200** |
| Login Firebase em produção | Autenticação permitiu acessar análise de feedback |
| Feedback negativo | **negativo / Qualidade do Produto** |
| Identificador do registro retornado | `IyoyjuKbydID0l3WkC88` |
| Alerta Resend | `aceito_pelo_servico`: **solicitação aceita, entrega ainda não confirmada** |
| Token falso no endpoint de histórico | **HTTP 401**, como esperado |
| `npm run check`, `npm run lint` e `npm test` locais | **14 testes aprovados, zero falhas** |

Corrigimos a incompatibilidade de módulos que causava `ERR_REQUIRE_ESM` no Firebase Admin na Vercel (commit [`4fea342`](https://github.com/alexandrebruno324-eng/projeto-cloud-feedbacks/commit/4fea342)). Essa correção foi testada no fluxo real de feedback.

Os testes automatizados não substituem as evidências dos cenários 400, 403, 429, isolamento de contas, Docker e entrega do e-mail. Ver [docs/EVIDENCIAS.md](docs/EVIDENCIAS.md).

## 6. Custos: laboratório x utilização por cliente

O projeto pode funcionar em **planos gratuitos durante testes**, dentro de limites e da política de cada provedor. **Uma empresa que queira utilizar comercialmente a aplicação deve prever infraestrutura e cobranças por uso**. A Vercel Hobby é para uso pessoal/não comercial; para os cenários de cliente abaixo usamos **Vercel Pro, a partir de US$ 20/mês**.

### Preços públicos considerados (USD, consultados em 02/12/2026)

| Item | Cota gratuita / situação de teste | Plano pago / preço de referência |
|---|---|---|
| **Vercel** (site + funções) | **Hobby: US$ 0/mês**, somente uso permitido não comercial | **Pro: US$ 20/mês por assento de desenvolvedor**, com US$ 20 de crédito mensal de uso. Referência São Paulo (`gru1`): **CPU ativa US$ 0,221/h; memória US$ 0,0183/GB-h; invocações US$ 0,60/milhão**. Cobrança real depende da região e uso |
| **Gemini 3.5 Flash-Lite** | Tier gratuito sujeito a limites de solicitações/tokens | **US$ 0,30 por 1 milhão de tokens de entrada** + **US$ 2,50 por 1 milhão de tokens de saída** (Standard paid) |
| **Resend** (alertas) | **US$ 0/mês**, até **100/dia** e **3.000/mês** | **Pro: US$ 20/mês** com 50.000 e-mails; **US$ 0,90/1.000 e-mails excedentes** se habilitado pay-as-you-go |
| **Firestore Standard** | **50.000 leituras/dia; 20.000 escritas/dia; 1 GiB armazenado; 10 GiB de saída/mês** no banco gratuito | Preço por documento, armazenamento e tráfego. **São Paulo: referência regional histórica US$ 0,045/100 mil leituras e US$ 0,135/100 mil escritas**; **confirmar preço atualizado na calculadora oficial** |
| **Firebase Authentication** | Autenticação básica por e-mail/senha sem custo na configuração utilizada, respeitadas as cotas | Se Identity Platform for habilitado, há regras específicas por usuário ativo (até **50.000 MAUs gratuitos** na modalidade Blaze; excedente por faixa); SMS/SAML/OIDC podem custar mais |
| **GitHub Actions** | Runners padrão em repositórios públicos: sem cobrança por tempo de execução | Runners especiais, repositórios privados e armazenamento podem ser cobrados conforme plano |
| **GitHub Container Registry (GHCR)** | Armazenamento e transferência de imagens de contêiner atualmente gratuitos | Sem custo de imagem declarado nesse modelo atual; verificar alterações futuras |
| **Docker Engine** | **US$ 0** para executar a imagem localmente no ambiente utilizado | Hospedagem de contêiner de terceiros não contratada e **não incluída** |
| **Domínio/HTTPS** | `cloud-feedbacks-equipe3-web.vercel.app` e HTTPS gerenciados pelo provedor | Domínio próprio: registro/renovação à parte, preço depende do nome e registrador |

**Fontes verificáveis:** [Vercel](https://vercel.com/pricing) · [Gemini](https://ai.google.dev/gemini-api/docs/pricing) · [Resend](https://resend.com/pricing) · [Firestore Standard](https://cloud.google.com/firestore/pricing) · [cotas do Firestore](https://firebase.google.com/docs/firestore/quotas) · [Firebase Auth](https://firebase.google.com/docs/auth) · [GitHub Actions](https://docs.github.com/en/billing/concepts/product-billing/github-actions) · [GHCR](https://docs.github.com/en/billing/concepts/product-billing/github-packages). **A referência regional histórica de São Paulo consta em uma [tabela pública de SKUs de 2024](https://www.ba.gov.br/prodeb/sites/site-prodeb/files/migracao_2024/arquivos/repositorio-midias/documentos/2024-12/Tabela%20de%20Pre%C3%A7os%20Servi%C3%A7os%20-%20Google_0.pdf), e NÃO substitui a cotação oficial atual.**

### Simulação mensal para cliente (30 dias)

**Hipóteses explícitas:** por feedback concluído, **1 chamada Gemini** com **500 tokens de entrada + 100 tokens de saída**, **1 leitura + 2 escritas** no Firestore (transação de limite + feedback), **1 consulta de histórico com média de 5 documentos lidos** e **3 invocações de função** (configuração, feedback e histórico). **20% dos feedbacks negativos**, gerando 1 e-mail cada. Contamos somente documentos e invocações descritos; outras consultas e chamadas podem aumentar a conta. Valores em dólar e arredondados.

| Feedbacks/dia | Análises/mês | Gemini/mês | Resend/mês | Firestore operações/mês* | Vercel Pro/mês (estim.) | **Subtotal estimado/mês** |
|---:|---:|---:|---:|---:|---:|---:|
| 100 | 3.000 | US$ 1,20 | US$ 0,00 | US$ 0,00 | US$ 20,00 | **US$ 21,20** |
| 1.000 | 30.000 | US$ 12,00 | US$ 20,00 | US$ 0,00 | US$ 20,00 | **US$ 52,00** |
| 5.000 | 150.000 | US$ 60,00 | US$ 20,00 | US$ 0,00 | US$ 20,00 | **US$ 100,00** |
| 50.000 | 1.500.000 | US$ 600,00 | US$ 245,00 | **US$ 6,62*** | **US$ 41,76** (sim.) | **US$ 893,38*** |

\* **Firestore em SP é valor provisório**, calculado com tarifa regional histórica, não validado na calculadora atual. As cotas gratuitas diárias são aplicadas antes de cobrar. **Não inclui** armazenamento acima de 1 GiB, tráfego acima de 10 GiB, índices cobrados, backups, leituras adicionais ou cobranças de outros bancos. Os três primeiros cenários ficam dentro das cotas de operações *nessas hipóteses*.

\** Para 50.000 feedbacks/dia são **4,5 milhões de invocações/mês** (hipótese de 3 por feedback). A tarifa publicada é **US$ 0,60 por milhão de invocações no Pro, desde a primeira**, equivalendo a **US$ 2,70** de uso; esse valor **pode ser absorvido pelo crédito mensal de US$ 20 do Pro**, mas CPU, memória, banda/CDN e outras cobranças também consomem créditos. Na simulação **extra**, estimamos ainda **100 ms de CPU ativa e 0,5 GB de memória durante 1 segundo por invocação**, usando tarifa Vercel **São Paulo `gru1`**: CPU **US$ 27,63**, memória **US$ 11,44**, invocações **US$ 2,70**; consumo **US$ 41,76**. Subtraindo US$ 20 de crédito de uso e somando a assinatura Pro de US$ 20, resultam **US$ 41,76 de Vercel**. É apenas uma hipótese, não medição; região e consumo real podem mudar. Por isso **não é orçamento garantido** de 50 mil/dia.

### Como calculamos (exemplo: 50.000 feedbacks/dia)

1. **Volume:** 50.000 × 30 = **1.500.000 análises/mês**.
2. **Gemini:** (500 × US$ 0,30 + 100 × US$ 2,50) / 1.000.000 = **US$ 0,00040 por feedback** → **US$ 600/mês**. Tokens de raciocínio/saída extras aumentam esse valor.
3. **Resend:** 20% negativos = 10.000 avisos/dia, ou **300.000/mês**. Pro = US$ 20 + 250.000 excedentes × US$ 0,90 / 1.000 = **US$ 245/mês** (com excedentes habilitados e limites operacionais adequados).
4. **Firestore:** 50.000 × (1 + 5) = 300.000 leituras/dia; excedem 50.000 em 250.000 → **US$ 3,375/mês** usando US$ 0,045/100 mil. Escritas = 100.000/dia; 80.000 acima da cota → **US$ 3,24/mês** usando US$ 0,135/100 mil. **Total estimado para operações: US$ 6,615/mês**.
5. **Vercel:** 3 × 1.500.000 = **4.500.000 invocações Pro**; custo de invocações **US$ 2,70**. A simulação de São Paulo com 100 ms de CPU ativa e 0,5 GB durante 1 segundo por invocação adiciona **US$ 27,63 de CPU** e **US$ 11,44 de memória**. O consumo simulado fica **US$ 41,76** antes de aplicar o crédito mensal. A hospedagem Pro estimada fica **US$ 41,76/mês**, mas valores reais de CPU, memória, tráfego e região não foram medidos.

**Atenção:** o volume de 50.000/dia é apenas cenário comercial. **Não testamos se Gemini, Resend, Vercel e Firestore suportam essa carga simultânea**; o limite de 5 feedbacks por usuário a cada 10 minutos também exige múltiplos usuários reais. O subtotal é uma **projeção condicionada às hipóteses**, não a fatura da conta nem proposta comercial fechada. Uma empresa também deve prever domínio, tributos, suporte, manutenção e margem de segurança.

A memória completa, cálculos por operação e pendências da calculadora estão em [docs/ESCALABILIDADE_FINOPS.md](docs/ESCALABILIDADE_FINOPS.md).

## 7. Escalabilidade e limites de requisições

RPS são requisições por segundo. Definimos **faixas de planejamento**, não capacidade verificada:

| RPS planejados | Conduta prevista |
|---|---|
| 0–5 | Monitorar tempos, falhas e uso de cotas |
| 5–10 | Medir Gemini, Firestore e concorrência |
| 10–50 | Otimizar e avaliar fila para processar feedbacks |
| 50–100 | Planejar processamento assíncrono, novos limites e planos pagos |
| Acima de 100 | Testar arquitetura, custos, disponibilidade e rate limits |

Fizemos teste local de **180/180 respostas em `/api/health`** nos níveis de 5, 10 e 20 requisições concorrentes. O teste verifica a resposta rápida da rota de saúde; **não demonstra RPS do Gemini**, nem desempenho real de infraestrutura em nuvem.

## 8. Docker, registro de imagem e CI/CD

O `Dockerfile` usa Node 22 Alpine, executa como usuário não-root e inclui healthcheck. O workflow [cloud-feedbacks-ci.yml](.github/workflows/cloud-feedbacks-ci.yml) define check, lint, testes, build e health Docker, além de publicação da imagem no GHCR em pushes na branch acadêmica. Precisamos anexar o link exato do run aprovado e verificar a imagem publicada no pacote do GitHub; **não afirmar que foi publicado sem comprovar**.

A publicação da aplicação na Vercel ocorre por **integração do GitHub à branch `cloud-feedbacks-academico`**; esse caminho é diferente do pipeline de imagem Docker. Existe um [workflow de deploy Vercel opcional](.github/workflows/vercel-deploy.yml) que depende de segredos específicos do projeto e não é obrigatório para a integração Git funcionar.

```mermaid
flowchart LR
  A[Push acadêmico] --> B[GitHub Actions]
  B --> C[Check + lint + testes]
  C --> D[Build Docker + health]
  D --> E[GHCR]
  A --> F[Vercel via Git]
  F --> G[Site e funções online]
```

## 9. API: rotas e respostas

| Método | Endpoint | Uso |
|---|---|---|
| GET | `/api/health` (ou `/health` local) | Saúde da API |
| GET | `/api/config` | Configuração **pública** do Firebase Web |
| POST | `/api/feedback` | Autentica, valida, analisa e registra comentário |
| GET | `/api/meus-feedbacks` | Lista histórico do UID autenticado |

Exemplo do corpo de `POST /api/feedback`: `{"texto":"A entrega foi excelente."}`. Rotas protegidas precisam de `Authorization: Bearer <token JWT Firebase>`; **nunca enviar esse token em evidências**.

## 10. Como executar localmente, no Docker e na nuvem

```bash
git clone -b cloud-feedbacks-academico https://github.com/alexandrebruno324-eng/projeto-cloud-feedbacks.git
cd projeto-cloud-feedbacks
npm ci
cp .env.example .env
# Preencha localmente; nunca publique .env.
npm run check
npm run lint
npm test
node --env-file=.env server.mjs
```

No PowerShell, pode usar `Copy-Item .env.example .env` e `npm.cmd` nos comandos. Local: http://localhost:3000 e http://localhost:3000/health.

```bash
docker build -t cloud-feedbacks-academico .
docker run --rm --env-file .env -p 3001:3000 cloud-feedbacks-academico
```

Docker: http://localhost:3001/health. A imagem é uma opção de execução, não é a que hospeda a aplicação da Vercel.

**Produção:** https://cloud-feedbacks-equipe3-web.vercel.app. Para uma cópia separada, criar novo projeto na Vercel, vincular a branch adequada, preencher as variáveis de ambiente no painel (Production), cadastrar o domínio no Firebase Auth e executar o deploy. Não compartilhar tokens ou chaves privadas.

### Variáveis de ambiente (sem valores de segredos)

| Nome | O que configura |
|---|---|
| `FIREBASE_PROJECT_ID` | Projeto Firebase |
| `FIREBASE_CLIENT_EMAIL` | Conta de serviço do Admin SDK |
| `FIREBASE_PRIVATE_KEY` | Chave privada do Admin SDK (**secreta**) |
| `FIREBASE_WEB_API_KEY` | Configuração pública do Firebase no navegador |
| `FIREBASE_AUTH_DOMAIN` | Domínio Firebase Authentication |
| `FIREBASE_APP_ID` | Identificação da aplicação Web |
| `GEMINI_API_KEY` | Chave da API Gemini (**secreta**) |
| `GEMINI_MODEL` | Modelo da IA, conforme disponibilidade e plano |
| `RESEND_API_KEY` | Chave do Resend (**secreta**) |
| `RESEND_FROM_EMAIL` | Remetente permitido |
| `ALERT_EMAIL_TO` | Destinatário do alerta |
| `PORT` | Porta do servidor local |

Existe um exemplo sem segredos em [.env.example](.env.example). Nunca versionar `.env` ou `.env.local`.

## 11. O que ainda precisa de evidência para o professor

O instrumento avaliativo do professor pede: **README com integrantes/funções; descrição; arquitetura real; guia local e nuvem; rotas; variáveis sem valores sensíveis; prints/links; estimativa formal de custos; Docker/Registry; CI/CD; identidade, TLS/DNS/borda; faixas de RPS; Free Tier e apresentação técnica**. Nosso código e documento cobrem boa parte, mas é obrigatório guardar provas verificáveis.

Pendências principais: **print da calculadora oficial Google Cloud (Firestore Standard em São Paulo)**, checagem do local efetivo do banco, evidências de **Docker/CI/GHCR**, entrega real do e-mail, segurança 400/403/429/isolamento, captura do Firestore e histórico, política efetiva de WAF/limites, funções reais do grupo e ensaio da banca. Consulte [PENDENCIAS.md](PENDENCIAS.md).

A banca prevê **até 15 minutos de exposição + 10 minutos de arguição** e todos os integrantes precisam conhecer a solução.
