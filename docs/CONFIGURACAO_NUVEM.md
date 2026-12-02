# Como ligar o sistema real — guia da Equipe 3

Este arquivo é um guia de execução. **Nenhum serviço real foi criado ou configurado automaticamente.** Não devemos enviar chaves ou tokens no WhatsApp, README ou no chat.

## 1. Firebase independente

1. Criar um projeto Firebase **novo**, separado de outros projetos.
2. Em **Authentication > Sign-in method**, ativar **Email/Password**. Configurar modelos de e-mail e domínios autorizados quando houver URL de deploy.
3. Em **Firestore Database**, escolher **Standard**, selecionar a região `southamerica-east1` caso esteja disponível no projeto/plano e criar o banco. A região, depois de definida, não pode ser alterada livremente.
4. Publicar as regras do arquivo `firestore.rules` na seção Rules: o navegador não pode ler/escrever documentos diretamente; somente o backend autorizado tem acesso por Admin SDK.
5. Em configurações do projeto, criar um **aplicativo Web** e anotar somente a configuração pública (`apiKey`, `authDomain`, `appId`, `projectId`).
6. Gerar credenciais de conta de serviço com permissões mínimas necessárias (por exemplo, no ambiente de laboratório), guardar em local seguro e configurar `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` e `FIREBASE_PROJECT_ID` **somente no backend**. Nunca versionar o JSON privado.

## 2. IA e alertas

1. Criar/usar uma chave de laboratório da Gemini API, configurar `GEMINI_API_KEY` e confirmar se `gemini-3.5-flash-lite` está liberado e quais os limites reais do projeto.
2. Configurar Resend, domínio/remetente autorizado (`RESEND_FROM_EMAIL`), destino de teste (`ALERT_EMAIL_TO`) e `RESEND_API_KEY` apenas no backend.
3. Fazer um teste **positivo, um negativo e um neutro**, conferir sentimento/categoria e observar as gravações no Firestore.
4. Para o negativo, conferir status no painel Resend; `aceito_pelo_servico` indica aceitação inicial da solicitação, não entrega garantida na caixa de entrada.

## 3. GitHub e Vercel

1. Publicar os arquivos em uma branch `cloud-feedbacks-academico` ou em repositório próprio (instruções em `COMO_PUBLICAR.md`).
2. Criar **projeto separado** na Vercel, definir o repositório e branch acadêmica, sem reconfigurar o site de outra aplicação.
3. Usar **Framework Preset: Other**, root directory do projeto e as variáveis do `.env.example` no painel de Environment Variables. O arquivo `vercel.json` contém rewrites `/` e `/health`.
4. Abrir URL HTTPS, conferir login e verificação de e-mail, testar `/api/health` e enviar um comentário real.
5. Inspecionar GitHub Actions e publicar link de execução verde e imagem GHCR. O workflow faz o build/teste/publicação de imagem; **não inclui deploy automático do Docker para nuvem**. A Vercel pode atualizar o site a cada push quando configurada.

## 4. Prova de segurança e custos

Use contas fictícias de laboratório e não exponha tokens nos prints. Testes: 401 sem token, 403 com e-mail não verificado, 400 para texto inválido, 429 na 6ª tentativa, histórico isolado entre dois UIDs. Ative alertas e restrições de gasto antes de testes de IA.

## 5. Notas

O sistema possui uma limitação por usuário, **não** um WAF global. Se o professor exigir WAF ativo, precisamos configurar uma ferramenta da borda e anexar sua evidência. Os números de RPS de `/api/health` não comprovam capacidade da IA.
