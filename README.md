# Cloud Feedbacks — Equipe 3

Nós, da Equipe 3, desenvolvemos o Cloud Feedbacks para o trabalho de Computação em Nuvem da UNIFAN. Nossa proposta é transformar comentários em informações que ajudem a identificar problemas de atendimento: a pessoa entra na plataforma, envia um feedback e recebe uma classificação de sentimento e categoria. Quando o comentário é negativo, enviamos um alerta por e-mail ao responsável.

Escolhemos esse fluxo porque ele reúne autenticação, processamento com IA, persistência e comunicação entre serviços de nuvem em uma aplicação que conseguimos demonstrar do início ao fim.

**[Acessar nossa aplicação](https://cloud-feedbacks-equipe3-web.vercel.app/)**

| Integrantes          | Atividades                                         |
| -------------------- | -------------------------------------------------- |
| Bruno Alexandre      | Aplicação, integrações e demonstração do fluxo     |
| Gustavo Campinho     | Arquitetura, configuração da nuvem, Docker e CI/CD |
| João Gabriel Leôncio | Testes, segurança e evidências                     |
| Fred Borges          | Custos, cotas gratuitas e planejamento de escala   |

## Como funciona

1. Criamos uma conta com e-mail e senha e confirmamos o e-mail pelo Firebase Authentication.
2. Enviamos um comentário de até 2.000 caracteres. A API valida a sessão, a confirmação do e-mail e o limite de uso.
3. O Gemini classifica o sentimento e a categoria. Salvamos o resultado no Firestore com o UID da pessoa autenticada.
4. Nos comentários negativos, solicitamos o alerta pelo Resend. Se o envio falhar, o feedback continua salvo e a interface informa a falha.
5. Cada pessoa consulta seus 20 feedbacks mais recentes. Ao sair ou trocar de conta, limpamos os dados da tela.

O alerta vai para o responsável configurado em `ALERT_EMAIL_TO`, não automaticamente para quem escreveu o comentário. Na demonstração usamos o remetente de teste do Resend e o destinatário autorizado da conta.

## Nossa arquitetura

Usamos serviços gerenciados para concentrar o trabalho na aplicação e nas integrações. A Vercel hospeda o frontend e executa as APIs Node.js em funções serverless. O Firebase cuida da identidade e do banco; Gemini e Resend são acessados somente pelo backend.

```mermaid
flowchart TD
  U["Navegador"] -->|Cadastro e login| A["Firebase Authentication"]
  U -->|HTTPS e JWT| E["Vercel: CDN, TLS e firewall"]
  E --> F["Funções Node.js"]
  F -->|Validação do token| A
  F --> D["Firestore: dados e limites por UID"]
  F --> G["Gemini 3.5 Flash-Lite"]
  F -->|Comentário negativo| R["Resend: alerta por e-mail"]
```

| Componente              | Escolha e motivo                                                                           |
| ----------------------- | ------------------------------------------------------------------------------------------ |
| Vercel                  | Plataforma gerenciada para o site e funções sob demanda, sem administrar máquinas virtuais |
| Firebase Authentication | Identidade gerenciada, verificação de e-mail e tokens JWT                                  |
| Firestore Standard      | Banco NoSQL de documentos, adequado ao feedback e à consulta por usuário e data            |
| Gemini 3.5 Flash-Lite   | Classificação de textos curtos com controle do tamanho da resposta                         |
| Resend                  | Envio transacional e acompanhamento dos eventos de entrega                                 |
| GitHub Actions e GHCR   | Testes, construção e publicação da imagem Docker                                           |

Escolhemos NoSQL porque nossos registros têm estrutura simples e não exigem junções relacionais. Mantemos os feedbacks em `feedbacks` e os controles de uso em `limites_feedback` e `limites_historico`. O índice composto usa `uid` crescente e `criadoEm` decrescente, com escopo de coleção.

O banco acadêmico é `cloud-feedbacks-equipe3`, `(default)`, em São Paulo (`southamerica-east1`). Configuramos as funções na Vercel para São Paulo (`gru1`), aproximando aplicação e banco. Isso não garante que os demais provedores processem dados na mesma região.

Mantemos os projetos Firebase e Vercel acadêmicos separados da BRN. No Resend, a conta/equipe é compartilhada; acompanhamos a cota total, mesmo usando chaves diferentes. [Inventário e configuração](docs/CONFIGURACAO_NUVEM.md).

## Segurança e limites

- Validamos token Firebase, revogação e e-mail confirmado no backend. O UID das consultas vem do token.
- Aplicamos limites por UID em transações do Firestore: 5 tentativas válidas de análise em 10 minutos e 30 consultas de histórico por minuto. Falhas da IA também consomem tentativa.
- Bloqueamos leitura e escrita direta do cliente nas regras do Firestore. O backend usa Admin SDK, sujeito ao IAM da conta de serviço.
- Guardamos credenciais nas variáveis de ambiente. Chaves privadas, senhas, tokens e arquivos `.env` não devem entrar no repositório.
- Validamos a entrada e a classificação, escapamos o conteúdo do e-mail e exibimos o resultado como texto no navegador.
- Cancelamos chamadas e descartamos respostas antigas ao sair ou trocar de conta.
- Usamos HTTPS no domínio Vercel e uma regra de firewall que nega caminhos iniciados por `/.env` ou `/.git`. Nos testes, esses caminhos retornaram 403 e o site continuou acessível.

Essa regra não representa proteção OWASP completa. A aceitação do Resend também não equivale à entrega na caixa de entrada: conferimos a entrega durante o teste manual, mas não implementamos webhook, fila persistente ou reenvio automático. O ID do documento é usado como chave de idempotência do e-mail; repetir a requisição inteira ainda pode criar outro feedback.

## Executar localmente

Usamos Node.js 22 ou superior:

```bash
npm ci
cp .env.example .env
# Preencher o .env somente no computador local.
npm run check
npm run lint
npm test
node --env-file=.env server.mjs
```

No PowerShell: `Copy-Item .env.example .env`; se necessário, usar `npm.cmd`. Abrimos http://localhost:3000. Os testes automatizados simulam as integrações e não precisam de chaves reais.

| Variável                                         | Finalidade                                       |
| ------------------------------------------------ | ------------------------------------------------ |
| `FIREBASE_PROJECT_ID`                            | Projeto acadêmico do backend e do aplicativo Web |
| `FIREBASE_CLIENT_EMAIL` / `FIREBASE_PRIVATE_KEY` | Conta de serviço e chave privada do backend      |
| `FIREBASE_WEB_API_KEY`                           | Configuração pública do Firebase Web             |
| `FIREBASE_AUTH_DOMAIN` / `FIREBASE_APP_ID`       | Domínio de autenticação e aplicativo             |
| `GEMINI_API_KEY` / `GEMINI_MODEL`                | Chave do Gemini e modelo `gemini-3.5-flash-lite` |
| `RESEND_API_KEY` / `RESEND_FROM_EMAIL`           | Chave de envio e remetente autorizado            |
| `ALERT_EMAIL_TO`                                 | Responsável pelos alertas negativos              |
| `PORT`                                           | Porta local; padrão 3000                         |

Disponibilizamos exemplos sem segredos em [.env.example](.env.example) e [.env.test.example](.env.test.example).

## API

| Método | Rota                  | Função                                                           |
| ------ | --------------------- | ---------------------------------------------------------------- |
| GET    | `/api/health`         | Verifica a resposta da aplicação, sem testar provedores externos |
| GET    | `/api/config`         | Configuração pública do Firebase Web                             |
| POST   | `/api/feedback`       | Recebe `{"texto":"Atendimento excelente."}`, analisa e salva     |
| GET    | `/api/meus-feedbacks` | Até 20 registros da pessoa autenticada                           |

As rotas protegidas exigem `Authorization: Bearer <JWT Firebase>`. Usamos 400 para entrada inválida, 401 para sessão inválida, 403 para e-mail não confirmado, 405 para método incorreto e 429 para limite excedido, com `Retry-After`. Falhas de integração podem retornar 502 ou 503. Se o feedback foi salvo e só o e-mail falha, respondemos 200 com o status do alerta.

## Docker e CI/CD

```bash
docker build -t cloud-feedbacks-academico .
docker run --rm --env-file .env -p 3001:3000 cloud-feedbacks-academico
```

Nossa imagem usa Node 22 Alpine, lockfile, usuário não root e healthcheck. Ela oferece uma execução reproduzível; o site na Vercel utiliza funções serverless, não essa imagem Docker.

```mermaid
flowchart TD
  G["Push ou PR acadêmico"] --> T["Sintaxe, lint e testes"]
  T --> D["Build e teste da imagem Docker"]
  D -->|Push na branch acadêmica| R["Publicação no GHCR"]
  G -->|Integração Git| V["Deploy na Vercel"]
```

Integramos o [PR #1](https://github.com/alexandrebruno324-eng/projeto-cloud-feedbacks/pull/1), commit `3e2936a`. O [workflow dessa publicação](https://github.com/alexandrebruno324-eng/projeto-cloud-feedbacks/actions/runs/47188884774) concluiu testes, build, inicialização e publicação da imagem no [GHCR](https://github.com/alexandrebruno324-eng/projeto-cloud-feedbacks/pkgs/container/projeto-cloud-feedbacks). A Vercel exibiu o deploy de produção como Ready.

Deploy Git e GitHub Actions são fluxos distintos. Conferimos a CI antes de integrar o PR. O workflow opcional de deploy Vercel é manual e exige os secrets correspondentes. [Guia de publicação](COMO_PUBLICAR.md).

## Custos e crescimento

Para a apresentação, usamos Vercel Hobby, Firebase Spark, Gemini gratuito e Resend Free. Nosso custo previsto é **R$ 0,00**, mantendo o uso dentro das cotas e sem adicionais pagos. É a previsão da demonstração, não uma fatura auditada.

| Cenário mensal de 30 dias                     | Gemini, Resend e Vercel |  Firestore em São Paulo |
| --------------------------------------------- | ----------------------: | ----------------------: |
| Demonstração com baixo uso e planos gratuitos |        R$ 0,00 previsto |        R$ 0,00 previsto |
| Simulação comercial: 1.000 feedbacks/dia      |   US$ 52,00 de subtotal |  R$ 0,00 na calculadora |
| Simulação comercial: 50.000 feedbacks/dia     |  US$ 921,08 de subtotal | R$ 67,81 na calculadora |

Os cenários comerciais usam tarifas pagas e hipóteses de consumo. Não somamos dólares e reais sem definir câmbio. Transferência excedente, autenticação paga, backups, domínio próprio, impostos e outros adicionais ficam fora desses subtotais.

A [planilha](docs/FinOps_Cloud_Feedbacks.xlsx) contém premissas editáveis. O [relatório FinOps](docs/ESCALABILIDADE_FINOPS.md) reúne memória de cálculo, calculadoras oficiais, cotas, monitoramento e contenção de gastos, detalhando o objetivo 5 da avaliação.

Planejamos a escala por faixas de RPS, acompanhando latência, erros e cotas. Essas faixas orientam decisões; ainda não medimos a capacidade máxima do fluxo com IA. O limite por usuário também não é um limite global de gastos.

## Validação e próximos passos

Nos testes manuais, conseguimos cadastrar e verificar contas, analisar e salvar feedbacks, recuperar o histórico, confirmar o isolamento entre usuários e receber o alerta negativo. Observamos também o bloqueio após cinco análises na mesma janela. Separamos testes automatizados, verificações públicas e testes manuais em [Evidências](docs/EVIDENCIAS.md).

Antes da entrega, precisamos publicar esta atualização, guardar as evidências finais sem dados pessoais, registrar as cotas RPM/TPM/RPD do Gemini e completar os links de tarefas e contribuições reais. O [checklist](PENDENCIAS.md) reúne esses pontos e as melhorias futuras. Apresentamos a implementação e seus limites para avaliação do professor.
