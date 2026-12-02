# Relatório dos testes locais — 02/12/2026

Verificamos a versão acadêmica no ambiente local com **Node.js v22.16.0**, sem credenciais reais e sem Docker. Este registro não é evidência de produção.

| Comando/verificação | Resultado |
|---|---|
| `npm run check` — sintaxe JS | **Aprovado** |
| `npm run lint` — checagem estática básica | **Aprovado** |
| `npm test` — unitários, handlers com mocks, HTTP local | **14 aprovados, 0 falhas** |
| `GET /` e `/app.js` no servidor local | **HTTP 200** |
| `GET /health` | **HTTP 200**, projeto `Cloud Feedbacks` |
| `GET /api/config` sem env | **HTTP 503 esperado** |
| `POST /api/feedback` sem token | **HTTP 401 esperado** |
| `GET /api/meus-feedbacks` sem token | **HTTP 401 esperado** |
| `POST /api/feedback` com JSON inválido | **HTTP 400 esperado** |
| `POST /api/feedback` com corpo acima de 16 KiB | **HTTP 413 esperado** |
| `GET /.env` | **HTTP 403 esperado** |
| `GET /api/nao-existe` | **HTTP 404 esperado** |
| Cenários 403, 429, análise e isolamento de UID | **Testados com simulações (mocks)** |
| Carga HTTP local `GET /api/health` | **180/180 respostas HTTP 200**, em 3 cenários de 60 requisições |
| `npm install --package-lock-only` | **Não realizado — npm Registry inacessível (`EAI_AGAIN`)** |
| Docker build / GitHub Actions / deploy / Firebase / IA / e-mail reais | **Não executados** |

As taxas de localhost na rota `/api/health` constam de [CARGA_HTTP_LOCAL.txt](CARGA_HTTP_LOCAL.txt). Elas não incluem Firebase/Gemini e não devem ser usadas como capacidade comprovada do sistema de IA.
