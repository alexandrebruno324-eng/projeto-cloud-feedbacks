# Evidências da Equipe 3 — o que já temos e o que falta fotografar

| Critério | Evidência local disponível | Evidência real a reunir |
|---|---|---|
| API sem token | Smoke HTTP local: 401 | Print do ambiente acadêmico publicado |
| E-mail não confirmado | Teste automatizado com resposta simulada 403 | Print com conta Firebase real |
| Texto inválido | Teste automatizado 400 | Print de requisição real autenticada |
| 6ª tentativa | Teste simulado 429 | Teste com conta Firebase + Firestore reais |
| UID isolado no histórico | Teste simulado com dois UIDs | Print de duas contas reais de laboratório |
| Gemini e Firestore | Módulos e testes com serviços simulados | Prints de análise, coleção e histórico |
| Resend | Teste simulado de escape HTML e chamada HTTP | Print do envio no painel Resend |
| Docker | Dockerfile e healthcheck escritos | Build/run/health em Docker instalado |
| GitHub Actions/GHCR | Workflows YAML escritos | Link de run verde + imagem publicada |
| Carga HTTP local | 180/180 respostas em `/api/health` | Teste controlado da análise completa com métricas |
| FinOps | Tabelas e referências em `ESCALABILIDADE_FINOPS.md` | Link/print da calculadora GCP com dados medidos |
| Deploy | `vercel.json` e workflow opcional | URL HTTPS ativa em projeto acadêmico |

Evitar tokens, chaves, e-mails pessoais e conteúdo sensível nas capturas.
