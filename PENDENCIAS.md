# Pendências reais — Equipe 3 / Projeto Cloud Feedbacks

**Atualização:** 02/12/2026. Nossa equipe separou o aplicativo acadêmico sem alterar a outra aplicação. Aqui distinguimos o que *executamos neste ambiente* do que depende dos nossos painéis e credenciais de serviços.

## Concluído em código e documentação

- [x] Sistema web e API próprios para comentários sem dependência de encomendas.
- [x] Interface com criação de conta, login, verificação de e-mail, recuperação de senha, feedback e histórico.
- [x] Controle de acesso: token, e-mail verificado, UID no backend, limitação de 5 análises por usuário em 10 minutos.
- [x] Módulos Gemini, Firestore e Resend com validações e configuração por ambiente (código pronto, **sem testes externos ainda**).
- [x] Dockerfile com usuário sem privilégios e verificação de saúde.
- [x] Dois workflows: testes/Docker/GHCR e deploy Vercel opcional mediante secrets.
- [x] README, diagrama, tabela de endpoints, RPS planejado e memória de cálculo de custos.
- [x] `npm run check` e `npm run lint` aprovados localmente.
- [x] **14 testes automatizados aprovados**: unidade, API com dependências simuladas e servidor HTTP local.
- [x] Ensaio local de 60 chamadas por nível (5, 10 e 20 concorrentes) em `/api/health`, sem falhas. **Não é teste de carga da IA.**
- [x] Conferência documental de cotas oficiais do Firestore Standard, Resend e preços de referência Gemini.

## Ainda depende do ambiente da equipe / de acesso externo

1. [ ] **Criar branch/repositório e publicar:** a integração GitHub deste chat respondeu HTTP 403 ao tentar criar a branch `cloud-feedbacks-academico`. Nada foi alterado na BRN.
2. [ ] **Instalar dependência e gerar `package-lock.json`:** o npm Registry respondeu `EAI_AGAIN`. Rodar `npm install` em um ambiente conectado e versionar o lockfile. Depois trocar `npm install` por `npm ci` no Docker/CI para builds reproduzíveis.
3. [ ] **Criar e configurar o Firebase acadêmico independente:** Authentication e-mail/senha, app Web, Firestore Standard, regras, conta de serviço com permissões mínimas, região e domínios autorizados.
4. [ ] **Configurar Gemini e Resend** com chaves de laboratório, verificar a disponibilidade/cotas do modelo, remetente e destino permitidos.
5. [ ] **Testes reais do sistema:** registrar resultados de cadastro, verificação, recuperação de senha, feedbacks positivo/negativo/neutro, banco de dados e e-mail.
6. [ ] **Testes reais de segurança:** sem token 401, sem confirmação 403, texto inválido 400, 6ª tentativa 429 e isolamento entre duas contas; os testes automatizados locais **simulam parte** desses cenários.
7. [ ] **Docker de verdade:** indisponível neste container. Construir imagem, rodar `/health` e guardar prints na máquina da equipe.
8. [ ] **GitHub Actions e GHCR:** executar após publicar a branch e anexar link de pipeline verde e da imagem.
9. [ ] **Deploy Vercel HTTPS independente:** criar projeto separado e configurar variáveis; o workflow opcional requer três secrets GitHub. Conferir o site e o login no link real.
10. [ ] **RPS real do fluxo de IA:** medir p95, erros, cota e custo em ambiente de teste autorizado; não apresentar o teste de `/health` como capacidade do Gemini.
11. [ ] **Cotação oficial Google Cloud:** no [Google Cloud Pricing Calculator](https://cloud.google.com/products/calculator), Firestore Standard na região São Paulo, incluir armazenamento/tráfego medidos, salvar link ou screenshot; o documento atual é cálculo manual, **não** cotação oficial.
12. [ ] **Segurança de borda e DNS:** verificar TLS e configuração DNS da URL acadêmica, avaliar WAF/rate limit global e anexar evidências caso instalado.
13. [ ] **Relatório e apresentação final:** colocar prints/links reais no README, identificar as funções individuais conforme o grupo confirmar e ensaiar a defesa de todos.

**Não estamos pedindo para copiar ou compartilhar chaves privadas por mensagem.** A configuração deve ser feita diretamente nos consoles Firebase, Vercel, Resend e Google AI Studio.
