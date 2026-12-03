# Checklist final — Equipe 3 / Cloud Feedbacks

**02/12/2026.** Apenas branch `cloud-feedbacks-academico`.

## Concluído e confirmado

- [x] Aplicação separada da BRN, código publicado e `package-lock.json` versionado.
- [x] Website e APIs publicados em **HTTPS na Vercel**: https://cloud-feedbacks-equipe3-web.vercel.app.
- [x] Firebase Authentication (e-mail verificado) e análise real autenticada.
- [x] Gemini classifica feedbacks; Firestore registra resultados; Resend aceitou um envio negativo.
- [x] Rotas `/api/health` e `/api/config` responderam HTTP 200.
- [x] Token falso rejeitado com HTTP 401 na API real.
- [x] `npm run check`, `npm run lint` e **14 testes automatizados** aprovados.
- [x] Dockerfile e workflows de CI/CD presentes; diagrama e custos documentados.
- [x] README com **tabela de preços de todos os serviços e cenários mensais** (projeções claramente identificadas).

## Falta provar ou finalizar

- [ ] **Calculadora oficial da Google Cloud**: print/link de Firestore Standard **São Paulo**. É obrigatório para a nota; preço histórico de SP no README não substitui cotação atual.
- [ ] Conferir **região real do Firestore** no console e alinhar com o relatório.
- [ ] Medir **tokens reais da IA**, tamanho do documento, tráfego e uso de Vercel para refinar custo.
- [ ] Print do **Firestore com o documento retornado pelo ID de teste e print do histórico.
- [ ] Comprovar status **entregue** de e-mail no painel Resend (a API só confirmou `aceito_pelo_servico`).
- [ ] Reunir evidências de **Docker real/CI no GitHub/GHCR** com URL de execução verde, tags da imagem e prints.
- [ ] Testar e salvar os HTTP **400, 403 e 429 reais**, além do isolamento de dados entre duas contas.
- [ ] Verificar e documentar HTTPS, DNS e eventual regra específica de WAF/rate limit global (não alegar que está ligada sem evidência).
- [ ] Confirmar as **funções de Gustavo, João Gabriel e Fred** com os próprios integrantes.
- [ ] Registrar organização do trabalho (issues/commits/quadros) e preparar uma demo de até **15 min + 10 min de perguntas**.
- [ ] Revisar `.gitignore` e imagens antes do push: **nunca** subir `.env`, `.env.local`, chaves, e-mails pessoais, tokens ou JSON de conta de serviço.

**Para avaliação:** nota depende de evidência e arguição. O projeto funciona, mas alguns itens não podem ser marcados como concluídos sem print/link.
