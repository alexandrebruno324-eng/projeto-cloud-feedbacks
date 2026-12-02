# Cloud Feedbacks — Análise de Feedbacks com IA

**UNIFAN | Análise e Desenvolvimento de Sistemas | Computação em Nuvem — 2026.2**  
**Professor:** Rafael Levi Batista Costa  
**Equipe 3:** Bruno Alexandre, Gustavo Campinho, João Gabriel Leôncio e Fred Borges.

## 1. Nosso projeto

Desenvolvemos um sistema web para receber comentários e classificá-los automaticamente com inteligência artificial. O usuário cria uma conta, confirma o e-mail e envia um feedback. O **Gemini** identifica o sentimento (positivo, negativo ou neutro) e a categoria. Em seguida, registramos o resultado no **Firestore** e, para comentários negativos, podemos enviar um alerta pelo **Resend**.

Esta é a **versão acadêmica independente**: ela não utiliza encomendas, rastreamento ou dados de outros projetos.

## 2. Tecnologias e arquitetura

| Tecnologia | Utilização |
|---|---|
| HTML, CSS e JavaScript | Interface web |
| Node.js 22 e Vercel | APIs e hospedagem serverless |
| Firebase Authentication | Cadastro, login e tokens |
| Cloud Firestore (NoSQL) | Armazenamento dos comentários |
| Gemini | Classificação com IA |
| Resend | Alertas de feedback negativo |
| Docker, GitHub Actions e GHCR | Contêiner, testes e publicação de imagem |

```mermaid
flowchart TD
    A[Usuário] -->|HTTPS| B[Site Vercel]
    A -->|Login| C[Firebase Authentication]
    B --> D[API Node.js]
    D -->|Verifica token| C
    D --> E[Gemini]
    D --> F[(Firestore)]
    D -->|Feedback negativo| G[Resend]
    H[GitHub] --> I[Actions: testes e build]
    I --> J[Docker / GHCR]
    J -.-> K[Hospedagem de contêiner futura]
```

Escolhemos o **Firestore** porque nossos feedbacks se adaptam bem a documentos NoSQL. A região desejada é São Paulo (`southamerica-east1`), sujeita à confirmação no projeto Firebase e na calculadora oficial. A Vercel é gerenciada separadamente; publicar uma imagem no GHCR não significa fazer deploy do contêiner.

## 3. Segurança

| Recurso | Como funciona |
|---|---|
| Login | Firebase Auth com e-mail/senha e confirmação de e-mail |
| Acesso às APIs | Backend verifica o token Firebase; cada usuário consulta apenas seus próprios dados |
| Firestore | Regras bloqueiam acesso direto do cliente; API valida permissões antes de acessar o Admin SDK |
| Proteção contra abuso | Até **5 envios por usuário em 10 minutos**, com contador no Firestore |
| Dados de entrada | Comentários limitados a 2.000 caracteres, com validação no backend |
| Credenciais | Chaves privadas somente em variáveis de ambiente, nunca no frontend ou Git |
| Rede | HTTPS/TLS na hospedagem; confirmar DNS e proteção de borda no deploy |

Nos testes reais, precisamos registrar os retornos **400** (texto inválido), **401** (sem autenticação), **403** (e-mail não confirmado) e **429** (limite excedido), além de testar contas distintas. Os testes automatizados locais não substituem essa comprovação no Firebase real.

## 4. Escalabilidade

RPS é a quantidade de requisições por segundo. Definimos estas **faixas de planejamento**, que ainda não representam capacidade comprovada:

| Faixa | Cenário | Nossa estratégia |
|---|---|---|
| **0–5 RPS** | Inicial | Monitorar tempo de resposta, erros e cotas |
| **Acima de 5–10 RPS** | Moderado | Medir concorrência e consumo do Gemini/Firestore |
| **Acima de 10–50 RPS** | Elevado | Otimizar consultas, limitar solicitações e avaliar filas |
| **Acima de 50–100 RPS** | Pico | Processamento assíncrono e avaliação de planos pagos |
| **Acima de 100 RPS** | Expansão | Revisar arquitetura, orçamento e disponibilidade |

O escalonamento **horizontal** pode aumentar funções simultâneas ou réplicas; o **vertical** amplia recursos de execução, quando permitido. Executamos um ensaio local de **180 respostas em `/api/health`**, sem falhas, mas **não testamos a capacidade do Gemini em produção**. O plano de medição inclui latência p95, taxa de erros, limite do provedor e custo por requisição.

## 5. Custos e planos gratuitos

| Serviço | Cota ou ponto de atenção |
|---|---|
| Firestore Standard | 50 mil leituras/dia, 20 mil gravações/dia e 1 GiB de dados no Free Tier |
| Resend Free | 3 mil e-mails/mês e 100 por dia |
| Gemini | Limites e tarifas dependem de modelo, conta e plano |
| Vercel | Plano Hobby sujeito a limites e destinado a uso pessoal/não comercial |
| Firebase Auth | Verificar cotas conforme plano e provedor de login |

Para simular um mês de **30 dias**, usamos 1 análise de IA, cerca de 1 leitura e 2 gravações no Firestore por feedback e 20% de feedbacks negativos. São estimativas, não valores medidos.

| Feedbacks/dia | Mês | Leituras/dia | Gravações/dia | Alertas/dia |
|---:|---:|---:|---:|---:|
| 100 | 3.000 | 100 | 200 | 20 |
| 1.000 | 30.000 | 1.000 | 2.000 | 200 |
| 5.000 | 150.000 | 5.000 | 10.000 | 1.000 |

O custo do Gemini varia por modelo, tokens utilizados e tabela vigente. A memória de cálculo e as fontes estão em [docs/ESCALABILIDADE_FINOPS.md](docs/ESCALABILIDADE_FINOPS.md). Para a entrega, ainda precisamos salvar uma simulação da [Google Cloud Pricing Calculator](https://cloud.google.com/products/calculator) para o Firestore em São Paulo, além de conferir os preços de Gemini, Resend e Vercel separadamente. Também planejamos alertas de orçamento, que **não interrompem cobranças automaticamente**.

## 6. Docker e CI/CD

O `Dockerfile` executa o servidor Node.js como usuário sem privilégios. O workflow `.github/workflows/cloud-feedbacks-ci.yml` executa checagens, testes, construção Docker, teste de saúde e publicação no GHCR após a configuração/publicação da branch. O workflow `.github/workflows/vercel-deploy.yml` é opcional e depende de segredos próprios do projeto acadêmico.

```mermaid
flowchart LR
    A[Push] --> B[GitHub Actions]
    B --> C[Checagens e testes]
    C --> D[Build Docker]
    D --> E[Teste health]
    E --> F[GHCR]
    F -.-> G[Deploy de contêiner: planejado]
```

Executamos localmente **14 testes automatizados**. A execução do Docker em máquina com Docker instalado, a publicação no GitHub e os workflows ainda precisam ser comprovados com links e capturas reais.

## 7. API

| Método | Rota | Função |
|---|---|---|
| GET | `/api/health` (`/health` no Docker) | Verificar o servidor |
| GET | `/api/config` | Entregar configuração pública do Firebase Web |
| POST | `/api/feedback` | Receber, classificar e salvar um comentário autenticado |
| GET | `/api/meus-feedbacks` | Consultar comentários do usuário autenticado |

Exemplo de corpo do POST: `{"texto":"O atendimento foi ótimo."}`. Nas rotas protegidas, enviamos `Authorization: Bearer <token Firebase>`.

## 8. Execução

Com Node.js 22 e as variáveis configuradas a partir de `.env.example`:

```bash
npm install
npm run check
npm test
npm start
```

Site: `http://localhost:3000` · Saúde: `http://localhost:3000/health`.

Com Docker:

```bash
docker build -t cloud-feedbacks-academico .
docker run --rm --env-file .env -p 3001:3000 cloud-feedbacks-academico
```

A Vercel deve usar **um projeto separado**, com as variáveis específicas da aplicação acadêmica. Nunca publicamos `FIREBASE_PRIVATE_KEY`, `FIREBASE_CLIENT_EMAIL`, `GEMINI_API_KEY` ou `RESEND_API_KEY` no repositório. As demais variáveis e suas funções estão em `.env.example`.

## 9. Próximas comprovações

Falta publicar a branch acadêmica, gerar `package-lock.json`, configurar Firebase/Gemini/Resend reais, validar login e os retornos de segurança, testar Docker e GitHub Actions, implantar na Vercel, medir a carga da IA e salvar cotação oficial e evidências. As funções individuais dos quatro integrantes também precisam ser registradas de acordo com o que o grupo confirmar.

Acompanhar em [PENDENCIAS.md](PENDENCIAS.md) e [docs/EVIDENCIAS.md](docs/EVIDENCIAS.md). A documentação completa de custos e cotas está em [docs/ESCALABILIDADE_FINOPS.md](docs/ESCALABILIDADE_FINOPS.md).
