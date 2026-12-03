# Verificação local

Executar `npm ci`, `npm run check`, `npm run lint`, `npm test` e `npm audit --omit=dev`. Os testes não exigem chaves reais. A saída desta revisão está em `VALIDACAO_LOCAL.txt` no pacote; os resultados antigos continuam no relatório anterior, mas não substituem os novos.

O teste smoke inicia um servidor HTTP local real. Integrações Firebase/Gemini/Resend e o DOM da interface são simulados nos testes unitários. Docker, navegador real, concorrência Firestore, quotas e envio de e-mail precisam de validação externa. Ver [roteiro completo](TESTES_MANUAIS.md).

`npm run load:health` mede somente a rota health local. Não usar seu resultado para afirmar capacidade de processamento com IA.
