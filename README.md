# Cloud Feedbacks — Equipe 3

UNIFAN · ADS · Computação em Nuvem 2026.2 · Professor Rafael Levi Batista Costa
Revisão: 03/12/2026. Branch de entrega: **cloud-feedbacks-academico**.

[Aplicação](https://cloud-feedbacks-equipe3-web.vercel.app) · [Publicação segura](COMO_PUBLICAR.md) · [Custos editáveis](docs/FinOps_Cloud_Feedbacks.xlsx) · [Evidências](docs/EVIDENCIAS.md) · [Pendências e barema](PENDENCIAS.md)

**Esta revisão contém correções locais testadas; ainda precisa ser publicada e validada na nuvem.** A branch `desenvolvimento-brn` contém a demonstração fictícia opcional e não faz parte desta entrega. O grupo confirmou Firebase separado para acadêmico e BRN, com Vercel e Resend compartilhados. Na Vercel, falta confirmar se o compartilhamento é apenas da conta ou também do projeto de publicação.

## Problema e solução

O sistema recebe opiniões, classifica sentimento e categoria com Gemini, armazena o resultado e solicita alerta por e-mail quando o comentário é negativo. O usuário cria uma conta, confirma seu e-mail e consulta somente seus próprios registros. O diferencial é transformar comentários em informação organizada para apoiar o atendimento. A classificação pode errar e deve ser revisada antes de decisões importantes.

## Integrantes e divisão das atividades

Distribuição acordada para concluir, revisar e apresentar a entrega; não representa comprovação de autoria passada.

| Integrante | Responsabilidade na conclusão |
|---|---|
| Bruno Nechandro | Backend, frontend, integrações Firebase/Gemini/Resend e correções funcionais |
| Gustavo Campinho | Arquitetura, Vercel, Docker, Actions/GHCR e TLS/DNS |
| Fred Borges | Planilha de custos, cotas, regiões, RPS, monitoramento e análise de escala |
| João Gabriel Leôncio | Testes funcionais/segurança, evidências, roteiro da demonstração e checklist |

O repositório anterior identificava Bruno como “Bruno Alexandre”; o nome acima segue a identificação informada pelo grupo. Os commits históricos permanecem com seus autores originais. Todos devem dominar o fluxo completo e registrar as atividades realmente executadas.

## Arquitetura e modelos de serviço

| Componente | Função e modelo |
|---|---|
| HTML/CSS/JavaScript | Interface estática |
| Vercel | CDN, HTTPS, hospedagem e funções Node.js serverless |
| Firebase Auth | Identidade gerenciada, e-mail/senha, verificação e JWT |
| Firestore Standard | Banco NoSQL gerenciado, documentos e transações |
| Gemini 3.5 Flash-Lite | API de classificação; modelo configurável |
| Resend | API de e-mail transacional |
| GitHub Actions + GHCR | Integração contínua e registro de imagem Docker |

```mermaid
flowchart TD
  U["Navegador"] --> A["Firebase Auth"]
  U -->|HTTPS e JWT| V["Vercel: site e APIs"]
  V -->|Valida identidade| A
  V --> D["Firestore: coleções acadêmicas"]
  V --> G["Gemini: classificação"]
  V --> R["Resend: alerta negativo"]
```

NoSQL atende documentos de feedback e consulta por UID/data. Região planejada do Firestore: São Paulo (`southamerica-east1`); a região efetiva ainda exige confirmação. A localização do banco não comprova a região da Vercel ou do Gemini.

### Separação da BRN e preservação do histórico

O grupo confirmou em 03/12/2026 que os projetos Firebase são separados. Por isso, a versão acadêmica mantém as coleções **feedbacks** e **limites_feedback**, acrescentando **limites_historico**. Nenhum histórico é migrado ou apagado nesta atualização. O índice novo é criado no Firebase acadêmico.

Vercel e Resend são compartilhados, segundo o grupo. Compartilhar conta Vercel não significa compartilhar projeto; confirmar Project ID, domínio e branch antes de publicar. No Resend, chaves distintas podem consumir a mesma cota da equipe. Registrar o consumo total e usar remetente/destinatário de teste corretos. [Conferência dos painéis](docs/CONFIGURACAO_NUVEM.md).

## Segurança e comportamento

- Backend verifica token Firebase, revogação e e-mail confirmado; UID vem do token.
- Limite distribuído no Firestore: 5 tentativas válidas de análise/10 minutos/UID; 30 consultas de histórico/minuto/UID. Falha da IA também consome tentativa.
- Histórico consulta os 20 mais recentes com `orderBy` antes do limite; requer índice composto publicado.
- Logout/troca de conta limpa os dados da tela, cancela chamadas e descarta respostas de sessões anteriores.
- Entrada limitada a 2.000 caracteres; classificação validada por listas permitidas; conteúdo escapado no e-mail.
- Saída Gemini limitada a 1.024 tokens; consumo informado pela API é registrado no feedback quando disponível.
- Status e ID do alerta são persistidos; falha do e-mail não invalida um feedback já salvo. Aceitação no Resend não significa entrega. Não há fila de reenvio/webhook de entrega.
- Chave de idempotência de e-mail usa o ID do documento. Repetir o POST inteiro ainda pode criar outro feedback; não há idempotência completa da API.
- Cabeçalhos de proteção presentes no servidor local/Docker e na Vercel. Produção usa HTTPS gerenciado; execução local HTTP não é TLS.
- Regras do banco/IAM/WAF reais precisam ser verificadas. `firestore.rules` é exemplo de bloqueio total do cliente para projeto dedicado; não é publicado pelo `firebase.json` e não deve substituir regras compartilhadas sem análise.

## Executar e testar

Requer Node.js 22 ou superior. Na pasta desta versão:

```bash
npm ci
cp .env.example .env
# Preencher somente no computador local.
npm run check
npm run lint
npm test
node --env-file=.env server.mjs
```

PowerShell: `Copy-Item .env.example .env`; se necessário, usar `npm.cmd`. Abrir http://localhost:3000. Para os testes automatizados, `.env` não é necessário: integrações externas são simuladas. [Testes reais, limites e resultados esperados](docs/TESTES_MANUAIS.md).

```bash
docker build -t cloud-feedbacks-academico .
docker run --rm --env-file .env -p 3001:3000 cloud-feedbacks-academico
```

Docker usa Node 22 Alpine, `npm ci`, usuário não root e healthcheck. Não é o runtime do site na Vercel.

## API

| Método | Rota | Comportamento |
|---|---|---|
| GET | `/api/health` | 200; não verifica disponibilidade dos provedores |
| GET | `/api/config` | Configuração pública Firebase Web; 503 se incompleta |
| POST | `/api/feedback` | `{"texto":"Atendimento excelente."}`; análise, gravação e alerta |
| GET | `/api/meus-feedbacks` | Até 20 registros do UID em ordem decrescente de criação |

Rotas protegidas exigem `Authorization: Bearer <JWT Firebase>`. Respostas relevantes: 400 entrada inválida; 401 sessão inválida; 403 e-mail não confirmado; 405 método; 429 limite com `Retry-After`; 502 falha Gemini; 503 indisponibilidade/configuração/persistência. Falha do Resend após salvar retorna 200 com status de alerta, para evitar informar incorretamente que nada foi gravado.

## Variáveis

| Nome | Uso |
|---|---|
| FIREBASE_PROJECT_ID | ID do projeto usado pelo backend e configuração Web |
| FIREBASE_CLIENT_EMAIL | Conta de serviço do backend |
| FIREBASE_PRIVATE_KEY | Chave privada da conta de serviço; secreta |
| FIREBASE_WEB_API_KEY | Chave pública Firebase Web, restrita às APIs Firebase |
| FIREBASE_AUTH_DOMAIN / FIREBASE_APP_ID | Aplicativo Web do mesmo projeto |
| GEMINI_API_KEY / GEMINI_MODEL | Chave secreta e modelo da IA |
| RESEND_API_KEY / RESEND_FROM_EMAIL / ALERT_EMAIL_TO | Chave secreta, remetente autorizado e destinatário de testes |
| PORT | Porta local/Docker; padrão 3000 |

Exemplo sem segredos: [.env.example](.env.example). Credenciais de teste: [.env.test.example](.env.test.example). Não enviar `.env`, JWT, cookies, chaves privadas ou senhas ao GitHub nem em evidências.

## Docker, CI/CD e publicação

```mermaid
flowchart TD
  G["Push ou PR para acadêmico"] --> T["Check, lint e testes"]
  T --> D["Build e smoke Docker"]
  D -->|Somente push acadêmico| R["GHCR: imagem acadêmica"]
  G -->|Integração Git configurada| V["Vercel: publicação do site"]
```

O workflow CI usa dependências do lockfile. O deploy Git da Vercel e a CI são fluxos distintos: sem proteção/configuração adicional, deploy Git não espera a CI passar. Usar PR com verificação aprovada antes do merge. O workflow Vercel opcional passou a ser manual, restrito à branch acadêmica e falha explicitamente se faltarem secrets, evitando execução verde sem publicação.

Existe [run anterior aprovado](https://github.com/alexandrebruno324-eng/projeto-cloud-feedbacks/actions/runs/47017918509) e [pacote GHCR](https://github.com/alexandrebruno324-eng/projeto-cloud-feedbacks/pkgs/container/projeto-cloud-feedbacks); isso não comprova publicação desta revisão. [Como atualizar sem afetar BRN](COMO_PUBLICAR.md).

## Custos, Free Tier e escala

A [planilha formal editável](docs/FinOps_Cloud_Feedbacks.xlsx) contém premissas, fórmulas e fontes. É estimativa, não fatura nem capacidade comprovada. Alguns campos permanecem pendentes até consultar a região, tarifas e uso reais. [FinOps completo](docs/ESCALABILIDADE_FINOPS.md).

Faixas de planejamento: 0–5 RPS monitorar; acima de 5 até 10 medir provedores/concorrência; acima de 10 até 50 avaliar cache/fila; acima de 50 até 100 planejar processamento assíncrono; acima de 100 revisar arquitetura e quotas. Não são benchmarks da análise com IA. O teste antigo de 180 chamadas locais de health não comprova essas faixas.

## Situação da entrega

Correções de código e documentação preparadas; testes locais descritos em [EVIDENCIAS](docs/EVIDENCIAS.md). Faltam publicação, validação com contas reais e evidências dos painéis. O README está estruturado com os itens exigidos, mas os campos operacionais pendentes precisam de evidências verdadeiras antes de declarar o barema integralmente atendido. [Checklist por critério e responsável](PENDENCIAS.md).
