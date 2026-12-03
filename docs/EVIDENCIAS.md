# Evidências — Cloud Feedbacks / Equipe 3

**02/12/2026.** Sem incluir chaves, tokens, dados pessoais ou credenciais em imagens.

## Registros já observados

| Item | Resultado conhecido | Evidência complementar |
|---|---|---|
| Site | https://cloud-feedbacks-equipe3-web.vercel.app | Print da página e do deploy `Ready` |
| API saúde | `GET /api/health` = **200** | Captura do teste no PowerShell |
| Firebase Web | `GET /api/config` = **200** | Captura sem dados privados |
| Login/IA | Login verificado e análise negativa em produção | Print das telas |
| Gemini | `negativo` / `Qualidade do Produto` | Print do resultado |
| Firestore | ID da análise: `IyoyjuKbydID0l3WkC88` | Localizar documento no console, ocultando identificação |
| Resend | `aceito_pelo_servico` | **Pendente confirmar entrega** no serviço ou e-mail |
| Segurança | Token falso `teste` deu **401** | Print da resposta, sem usar tokens verdadeiros |
| Testes | 14 testes aprovados; check + lint aprovados | Captura do terminal / run CI |
| Correção da Vercel | Commit `4fea342`, correção de `ERR_REQUIRE_ESM` | https://github.com/alexandrebruno324-eng/projeto-cloud-feedbacks/commit/4fea342 |

## Evidências a reunir, exigidas no enunciado

- **Segurança:** 400 texto inválido, 403 conta não confirmada, 429 sexta tentativa em 10 min e histórico isolado entre usuários.
- **Docker:** build, run e `/health`, além de link de workflow verde e imagem GHCR.
- **Custos:** link + print do Google Cloud Pricing Calculator, Firestore Standard São Paulo; fontes de preços e Free Tier no documento FinOps.
- **Rede:** HTTPS do domínio Vercel, explicação do DNS e WAF quando houver configuração efetiva.
- **Arquitetura:** imagem do diagrama ou renderização Mermaid no GitHub.
- **Equipe:** funções reais de cada integrante e divisão do trabalho.
- **Apresentação:** 15 minutos + 10 de arguição; todos devem conseguir explicar a solução.
