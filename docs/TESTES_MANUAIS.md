# Testes pendentes na nuvem e no navegador

03/12/2026. Executar após atualizar o acadêmico e publicar o índice. Usar dados fictícios e contas de teste. Não executar contra BRN. Testes locais usam serviços simulados; não comprovam permissões, quotas ou entrega reais.

## 1. Rotas públicas — sem credenciais

```bash
npm run test:public
```

São 10 requisições, sem análise válida nem consumo Gemini/Resend: página, JS, health, métodos e autenticação negativa. Antes da atualização, `/ui.js` pode falhar porque ainda não existe na versão antiga. Todos devem passar na nova versão. O script também aceita `node scripts/testar-publico.mjs http://localhost:3000`.

## 2. Contas reais — credenciais só no computador

Copiar `.env.test.example` para `.env.test` (PowerShell: `Copy-Item`). Preencher A e B com contas distintas e e-mail confirmado. Opcional C com conta não verificada. O arquivo é ignorado pelo Git. Não copiar tokens da aba Network para relatórios.

```bash
node --env-file=.env.test scripts/testar-autenticado.mjs
```

Primeiro modo: login A/B, histórico 200, texto vazio/longo/tipo errado 400 e conta C 403. Não envia análise válida; consultas de histórico consomem sua pequena cota e operações Firestore. Se a chave Web tiver restrições incompatíveis com login REST local, usar o navegador; não remover restrições indiscriminadamente só para o script.

Após pelo menos 10 minutos sem análises da conta A e com cota B disponível:

```bash
node --env-file=.env.test scripts/testar-autenticado.mjs --gravar
```

Esse comando grava até **6 feedbacks aceitos**, faz chamadas reais Gemini e pode enviar alertas ao destinatário configurado. Testa 5 análises A, bloqueio da sexta com 429/Retry-After, uma análise B e isolamento dos IDs novos. Verifica sentimentos de exemplos positivo/negativo/neutro e status do alerta negativo. Classificação divergente precisa de revisão; não alterar a expectativa apenas para obter verde. Não repetir em laço. Guardar saída sem credenciais; conferir entrega do e-mail separadamente.

## 3. Checklist de aceitação

| Cenário | Procedimento e resultado esperado |
|---|---|
| Cadastro e confirmação | Criar conta fictícia, receber link, confirmar e usar “Já confirmei”; funcionalidades liberadas só depois |
| Recuperação | Solicitar reset e validar link; nunca anexar o link ao relatório |
| Sessão entre contas | A carrega histórico; sair; texto/senha/resultado/histórico desaparecem; B vê só B |
| Resposta atrasada | DevTools Network com rede lenta: A inicia histórico/análise e sai antes da resposta; resultado A não reaparece, mesmo voltando a A |
| Histórico recente | Com mais de 20 documentos acadêmicos de teste, confirmar 20 mais recentes por timestamp; teste local de 25 já cobre a regressão lógica |
| Isolamento servidor | Trocar query `uid` não muda usuário; nunca usar conta de outra pessoa para testar |
| Concorrência | Em ambiente de teste, 6 POST simultâneos A numa janela vazia: no máximo 5 avançam à IA e um retorna 429; validar transação Firestore real |
| Limite histórico | Com janela de 1 minuto vazia, 30 GET A aceitos e 31º 429; B independente; evitar usar junto aos demais testes na mesma janela |
| Acesso direto Firestore | Rules Playground/SDK cliente autenticado e anônimo devem negar leitura/escrita em coleções acadêmicas; confirmar regras BRN preservadas |
| Alerta | Um negativo salvo; conferir status/ID no banco, evento de entrega Resend e caixa do destinatário; não confundir aceito com entregue |
| Falhas externas | Em projeto de teste, simular Gemini/Resend indisponível e conferir mensagens/status; não trocar chave da produção compartilhada para isso |
| TLS/DNS/cabeçalhos | Abrir HTTPS sem erro de certificado, conferir domínio e headers; não basta screenshot de health |
| Docker real | Build/start/health local ou Actions desta revisão; executar autenticação/fluxo com env local se for demonstrar Docker funcional |

Testar a aplicação em Chrome/Edge e celular. Os testes de interface automatizados usam DOM/Firebase simulados; não substituem o navegador real com SDK remoto.

## 4. Carga e métricas

`scripts/carga-local.mjs` testa apenas health local. Para medir IA, usar ambiente de teste isolado, limite de gasto e um volume pequeno combinado pelo grupo. Registrar RPS efetivamente enviado, número de contas, duração, p50/p95, erros, 429, tokens e gasto. Primeiro medir 1 RPS; aumentar só se quotas e orçamento permitirem. As faixas 5/10/50/100 RPS do planejamento não autorizam um teste de estresse em produção compartilhada.

## 5. Evidência e limpeza

Anotar data, commit/deployment, cenário, resultado e responsável. Screenshots devem ocultar e-mails pessoais, JWT, senhas e chaves. Registrar pendências em vez de marcar como aprovado sem executar. Só apagar documentos identificados pelo prefixo `auditoria-` e IDs desta execução se o grupo não precisar deles como evidência; não limpar coleções completas. Guardar credenciais localmente durante os testes e remover o arquivo ao terminar, conforme política do grupo.
