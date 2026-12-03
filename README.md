# Cloud Feedbacks — Análise de Feedbacks com IA

**UNIFAN | ADS | Computação em Nuvem — 2026.2**  
**Professor:** Rafael Levi Batista Costa  
**Equipe 3:** Bruno Alexandre, Gustavo Campinho, João Gabriel Leôncio e Fred Borges.

**Site em produção:** https://cloud-feedbacks-equipe3-web.vercel.app  
**Código:** https://github.com/alexandrebruno324-eng/projeto-cloud-feedbacks/tree/cloud-feedbacks-academico  
**Atualização:** 02/12/2026

## 1. Nosso projeto

Desenvolvemos um site para receber comentários e analisá-los com inteligência artificial. O usuário faz cadastro, confirma o e-mail e envia um feedback. O **Gemini** classifica sentimento e categoria; o **Firestore** salva o resultado e o **Resend** recebe uma solicitação de alerta quando a avaliação é negativa. O histórico é individual. O projeto é acadêmico e independente do sistema BRN Transportes.

## 2. Integrantes e funções

| Integrante | Participação |
|---|---|
| Bruno Alexandre | Desenvolvimento principal, integração, testes e publicação da aplicação acadêmica |
| Gustavo Campinho | Registrar contribuição real após validação da equipe |
| João Gabriel Leôncio | Registrar contribuição real após validação da equipe |
| Fred Borges | Registrar contribuição real após validação da equipe |

As funções dos colegas precisam ser confirmadas antes da apresentação. Todos devem conhecer a arquitetura, segurança, custos e funcionamento do sistema.

## 3. Tecnologias e arquitetura

| Tecnologia | Para que usamos |
|---|---|
| HTML, CSS e JavaScript | Interface |
| Node.js (22+) e Vercel Functions | APIs serverless |
| Firebase Authentication | Cadastro, verificação de e-mail e tokens JWT |
| Cloud Firestore (NoSQL) | Documentos de feedback e controle de limites |
| Gemini API | Classificação dos comentários |
| Resend | Alertas de feedback negativo |
| Docker | Empacotamento do servidor |
| GitHub Actions e GHCR | Testes, build e registro da imagem Docker |
| GitHub + integração Vercel | Versionamento e implantação da branch acadêmica |

```mermaid
flowchart TD
    U[Usuário] -->|HTTPS| W[Site Vercel]
    U -->|Cadastro e login| A[Firebase Auth]
    W -->|API + JWT| F[Node.js - Vercel Functions]
    F -->|Verificar token| A
    F -->|Ler e gravar| D[(Cloud Firestore)]
    F -->|Classificar comentário| G[Gemini API]
    F -->|Avaliação negativa| R[Resend]
    H[GitHub - branch acadêmica] --> C[Actions: check, lint e testes]
    C --> B[Build e teste Docker]
    B --> I[GHCR]
    H -->|Integração Git| V[Deploy Vercel]
    V --> W
    I -.-> T[Deploy de contêiner: não usado na Vercel]
```

Usamos **NoSQL** porque cada análise é armazenada como documento, com campos como `uid`, `texto`, `sentimento`, `categoria` e `criadoEm`. O Firestore também mantém a coleção `limites_feedback`. A Vercel executa funções *serverless*; a imagem do GHCR é um artefato de contêiner, não a infraestrutura que hospeda a Vercel. Para cálculo de Firestore, usamos São Paulo (`southamerica-east1`) como região de referência; devemos confirmar a região real configurada no Firebase. A região da Vercel é gerenciada separadamente.

## 4. Funcionamento comprovado

Em 02/12/2026, publicamos e testamos o sistema acadêmico:

| Teste | Resultado |
|---|---|
| Site na Vercel | Implantação concluída, HTTPS ativo |
| `GET /api/health` | HTTP 200 |
| `GET /api/config` | HTTP 200 |
| Login com e-mail verificado | Usuário conseguiu executar uma análise autenticada |
| Gemini | Sentimento **negativo**; categoria **Qualidade do Produto** |
| Firestore | API retornou registro `IyoyjuKbydID0l3WkC88` |
| Resend | `aceito_pelo_servico` — aceitou a solicitação, mas não confirma entrega do e-mail |
| Token inválido | HTTP 401, conforme esperado |
| Testes de código | 14 aprovados, 0 falhas; `npm run check` e `npm run lint` aprovados |

Durante a publicação, corrigimos a incompatibilidade `ERR_REQUIRE_ESM` entre dependências do Firebase Admin e o ambiente Vercel, registrada no [commit 4fea342](https://github.com/alexandrebruno324-eng/projeto-cloud-feedbacks/commit/4fea342).

**Evidências:** [site publicado](https://cloud-feedbacks-equipe3-web.vercel.app), [API de saúde](https://cloud-feedbacks-equipe3-web.vercel.app/api/health), [GitHub Actions](https://github.com/alexandrebruno324-eng/projeto-cloud-feedbacks/actions) e [roteiro de prints](docs/EVIDENCIAS.md). Testes automatizados de 400, 403, 429 e isolamento de usuários não substituem a comprovação com contas reais.

## 5. Segurança e identidade

- Login por Firebase Authentication, verificação de e-mail e token JWT validado no backend.
- API usa o `uid` do token, sem confiar no identificador informado pelo navegador, para acessar apenas o histórico do usuário.
- Regras do Firestore negam leitura/escrita direta do navegador; a API usa credenciais administrativas protegidas.
- Limite de **5 análises por conta a cada 10 minutos**, controlado no Firestore.
- Validação de texto no servidor, com limite de 2.000 caracteres; tratamento dos códigos 400, 401, 403, 429 e erros dos serviços.
- Segredos mantidos em variáveis da Vercel ou `.env` local ignorado pelo Git. Nenhuma chave deve aparecer no README, prints ou repositório.
- HTTPS/TLS no domínio `*.vercel.app`, roteamento DNS gerenciado pela Vercel e cabeçalhos de segurança em `vercel.json`.
- **Pendente:** detalhar/validar WAF ou regras de firewall de borda; não afirmamos que uma configuração específica já existe.

## 6. Escalabilidade

**RPS** = requisições por segundo. As faixas abaixo são **planejamento**, não capacidade garantida do Gemini:

| Faixa planejada | O que faríamos |
|---|---|
| 0–5 RPS | Observar consumo, erros e tempo de resposta |
| 5–10 RPS | Medir concorrência, cotas de IA e banco |
| 10–50 RPS | Otimizar consultas e planejar filas |
| 50–100 RPS | Avaliar processamento assíncrono e planos pagos |
| Acima de 100 RPS | Revisar arquitetura, capacidade, orçamento e limites |

O escalonamento horizontal ocorre pela concorrência das funções serverless; a ampliação vertical depende do provedor. Nosso ensaio local teve **180 de 180 respostas** na rota simples `/api/health` em três níveis de concorrência; **não mede a capacidade do Gemini em produção**. Detalhes em [docs/ESCALABILIDADE_FINOPS.md](docs/ESCALABILIDADE_FINOPS.md).

## 7. Custos e Free Tier

Simulação de 30 dias, com 1 chamada de IA, aproximadamente 1 leitura e 2 escritas no Firestore por análise e 20% de comentários negativos:

| Análises/dia | Análises/mês | Leituras/dia | Escritas/dia | E-mails negativos/dia | Subtotal ilustrativo IA + Resend/mês |
|---:|---:|---:|---:|---:|---:|
| 100 | 3.000 | 100 | 200 | 20 | US$ 1,20 |
| 1.000 | 30.000 | 1.000 | 2.000 | 200 | US$ 32,00 |
| 5.000 | 150.000 | 5.000 | 10.000 | 1.000 | US$ 80,00 |

Esses valores são **hipóteses do documento de cálculo**, não cobrança real nem custo total. Não incluem possíveis despesas com Vercel, Firestore, armazenamento, rede, autenticação, impostos ou consumo acima das premissas. As cotas gratuitas de referência usadas são Firestore Standard (50 mil leituras/dia, 20 mil escritas/dia, 1 GiB) e Resend Free (3 mil e-mails/mês, 100/dia); precisam ser conferidas nos planos oficiais. O Gemini e a Vercel têm limites próprios. Alertas de orçamento ajudam a monitorar, mas não bloqueiam automaticamente cobranças.

**Falta anexar a cotação oficial** do [Google Cloud Pricing Calculator](https://cloud.google.com/products/calculator) para Firestore Standard em São Paulo (`southamerica-east1`), informando armazenamento e saída de dados. O cálculo detalhado está em [docs/ESCALABILIDADE_FINOPS.md](docs/ESCALABILIDADE_FINOPS.md).

## 8. Docker e CI/CD

O `Dockerfile` usa Node.js 22 Alpine, execução como usuário sem privilégios e healthcheck. O workflow `.github/workflows/cloud-feedbacks-ci.yml` contém sintaxe, lint, 14 testes, build Docker, verificação HTTP e publicação da imagem no GHCR. O resultado efetivo de cada execução e do registry deve ser comprovado com links ou prints, pois a existência do arquivo não é prova de execução verde.

A Vercel está conectada diretamente à branch `cloud-feedbacks-academico` e publica os commits por integração Git. O workflow `.github/workflows/vercel-deploy.yml` é **opcional** e só executa o deploy por CLI quando os segredos específicos estiverem configurados. O site em produção **não depende da imagem GHCR**.

## 9. Endpoints

| Método | Rota | Função |
|---|---|---|
| GET | `/api/health` ou `/health` | Saúde da API |
| GET | `/api/config` | Configuração pública do Firebase Web |
| POST | `/api/feedback` | Análise, gravação e eventual alerta, após autenticação |
| GET | `/api/meus-feedbacks` | Histórico da conta autenticada |

Corpo de exemplo: `{"texto":"O atendimento foi ótimo."}`. Rotas privadas exigem `Authorization: Bearer <token Firebase>`.

## 10. Como executar

Requisitos: Node.js 22+, variáveis configuradas conforme `.env.example` e contas próprias nos serviços.

```bash
git clone -b cloud-feedbacks-academico https://github.com/alexandrebruno324-eng/projeto-cloud-feedbacks.git
cd projeto-cloud-feedbacks
npm ci
cp .env.example .env
# Preencher .env apenas localmente, sem divulgar credenciais
npm run check
npm run lint
npm test
node --env-file=.env server.mjs
```

No Windows PowerShell, usar `Copy-Item .env.example .env` e, se necessário, `npm.cmd`. Site local: `http://localhost:3000`; saúde: `http://localhost:3000/health`.

Com Docker instalado:

```bash
docker build -t cloud-feedbacks-academico .
docker run --rm --env-file .env -p 3001:3000 cloud-feedbacks-academico
```

Saúde do contêiner: `http://localhost:3001/health`. Na Vercel, cadastrar variáveis de produção em projeto separado e autorizar o domínio do site no Firebase Authentication.

### Variáveis de ambiente (nomes apenas)

| Variável | Finalidade |
|---|---|
| `FIREBASE_PROJECT_ID` | Identificação do projeto Firebase |
| `FIREBASE_CLIENT_EMAIL` | Conta de serviço do Admin SDK |
| `FIREBASE_PRIVATE_KEY` | Chave de serviço **secreta** |
| `FIREBASE_WEB_API_KEY` | Configuração pública Firebase Web |
| `FIREBASE_AUTH_DOMAIN` | Domínio do Firebase Auth |
| `FIREBASE_APP_ID` | Aplicativo Firebase Web |
| `GEMINI_API_KEY` | API de IA **secreta** |
| `GEMINI_MODEL` | Modelo de IA utilizado |
| `RESEND_API_KEY` | API de e-mail **secreta** |
| `RESEND_FROM_EMAIL` | Remetente configurado |
| `ALERT_EMAIL_TO` | Destino do alerta |
| `PORT` | Porta para execução local/Docker |

Consulte `.env.example` para configurar sem versionar valores reais.

## 11. Preparação da entrega

O professor solicita repositório organizado, diagrama atualizado, rotas, variáveis, evidências do deploy, análise de custos, Docker/CI-CD e defesa. A apresentação dura até **15 minutos**, seguida de **10 minutos de perguntas**. Antes da banca, confirmar funções de todos, anexar evidências de segurança e Docker/Actions/GHCR, guardar o resultado da calculadora oficial, documentar o DNS/borda e ensaiar uma demonstração real. Veja [PENDENCIAS.md](PENDENCIAS.md) e [docs/EVIDENCIAS.md](docs/EVIDENCIAS.md).

Nosso diferencial é usar IA para transformar opiniões em resultados organizados e avisar rapidamente quando surge um comentário negativo.
