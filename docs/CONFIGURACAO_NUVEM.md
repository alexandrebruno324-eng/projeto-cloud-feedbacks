# Conferência e configuração da nuvem

03/12/2026. O grupo confirmou Firebase separado entre BRN e acadêmico; Vercel e Resend compartilhados. Registrar os IDs abaixo. Na Vercel, distinguir conta compartilhada de projeto compartilhado.

## Inventário sem segredos

| Informação | Acadêmico | BRN |
|---|---|---|
| Firebase projectId | PREENCHER | PREENCHER |
| Firestore databaseId e região | PREENCHER | PREENCHER |
| Vercel Project ID/nome | PREENCHER | PREENCHER |
| Branch de produção | cloud-feedbacks-academico | confirmar desenvolvimento-brn |
| Domínio | cloud-feedbacks-equipe3-web.vercel.app | PREENCHER |
| Conta/plano e orçamento | PREENCHER | PREENCHER |

1. Firebase → configurações do projeto → Geral: conferir **ID do projeto** e aplicativos Web. Comparar com `projectId` em `/api/config` acadêmico. Na BRN, o código público referencia `projeto-cloud-feedbacks`, mas isso não confirma todas as variáveis do backend.
2. Firestore → banco: conferir `(default)` e região. O código usa o banco padrão. Registrar região efetiva; não recriar nem mover o banco por causa da estimativa de São Paulo.
3. Vercel → projeto → Settings: comparar Project ID, repositório, branch de produção, domínio e variáveis do backend. Duas branches não equivalem a dois projetos Vercel.
4. Se um único projeto Vercel publica os dois sites, criar/importar **outro projeto** para o acadêmico e vincular somente a branch acadêmica. Preservar o domínio e deploy BRN. Se o domínio acadêmico já pertence ao projeto compartilhado, conferir cuidadosamente a transferência desse domínio; não mover domínio BRN.

## Firebase acadêmico separado

As coleções atuais `feedbacks` e `limites_feedback` são preservadas, e a correção acrescenta `limites_historico`. Não há troca de projeto, migração ou exclusão automática de documentos. Confirmar que o backend e o aplicativo Web apontam ao Firebase acadêmico. Não alterar configurações do Firebase BRN.

### Índice acadêmico

1. No projeto correto, Firestore → Indexes/Índices → Composite/Composto → Add index.
2. Collection ID: `feedbacks`; campos `uid` Ascending e `criadoEm` Descending; Query scope: Collection.
3. Criar e aguardar Enabled antes do deploy. Guardar print com projeto e índice, sem credenciais.
4. Em projeto dedicado, alternativa com Firebase CLI autenticado: `firebase deploy --only firestore:indexes --project ID_CONFIRMADO`. O arquivo local só contém o índice acadêmico; em compartilhado, usar o painel para preservar o inventário alheio e não aceitar remoção de índices existentes.

### Regras e IAM

No Firebase acadêmico dedicado, conferir se todos os acessos ao banco passam pelo backend Admin. Se sim, o `firestore.rules` pode bloquear o acesso direto de clientes. Antes de publicar pelo painel, salvar as regras atuais e testar o acesso direto. Não aplicar no Firebase BRN. O `firebase.json` não publica regras automaticamente.

As coleções acadêmicas devem negar leitura/escrita direta do cliente, pois o backend usa Admin SDK. Se existir um `match /{document=**}` permissivo, adicionar outro `allow false` não resolve: regras sobrepostas são permissivas se qualquer condição permitir. Revisar as regras completas do Firebase acadêmico e testar antes de publicar. O Admin SDK ignora essas regras; conferir IAM da conta de serviço e evitar papel Owner/Editor quando desnecessário. Validar também a permissão necessária à verificação de revogação no Firebase Auth. Preservar as credenciais do projeto BRN.

### Histórico existente

A consulta agora ordena no Firestore antes de aplicar o limite de 20. Os documentos atuais continuam na coleção `feedbacks`. Conferir `uid` e `criadoEm` do tipo timestamp; documentos sem esse campo não aparecem na consulta ordenada. Corrigir dados antigos apenas com data comprovada. Não copiar registros do Firebase BRN para a entrega acadêmica.

## Authentication e variáveis

Habilitar e-mail/senha no projeto acadêmico, conferir domínio acadêmico em Authorized domains e cadastrar duas contas de teste com confirmação por e-mail. Ter uma terceira conta não verificada para o cenário 403. Na Vercel, cadastrar as variáveis da `.env.example` no ambiente correto; Admin e configuração Web devem apontar ao mesmo projeto. A chave pública Firebase não deve autorizar APIs Gemini. Chaves Gemini/Resend e privada Admin nunca pertencem ao frontend.

Alterar variável exige novo deploy para aplicação. Não revelar valores em logs, screenshots ou README.

## E-mail, borda e custos

- Resend: a conta/equipe é compartilhada. Chaves diferentes não concedem cotas independentes. Preferir chave própria de envio do acadêmico, com escopo restrito quando disponível, sem revogar a chave BRN. Validar remetente/domínio e registros DNS pedidos pelo serviço. Usar destinatário de teste do grupo. Confirmar `alertaEmailId` em `feedbacks` e o evento de entrega no Resend; `aceito_pelo_servico` não comprova recebimento. Se falhar, corrigir configuração e repetir um teste novo; não existe reenvio automático.
- Vercel: confirmar HTTPS e domínio. Para domínio próprio, usar os registros DNS exibidos no painel; não inventar A/CNAME. O domínio padrão é suficiente para demonstração, sujeito ao barema.
- Firewall: registrar as proteções efetivamente disponíveis no plano. Se houver regra personalizada, aplicá-la só ao projeto/rotas acadêmicas, definir limite medido e validar em modo de observação quando disponível. Considerar vários alunos atrás do mesmo IP. Não declarar WAF customizado configurado só porque o serviço tem proteção padrão.
- Google Cloud Billing: registrar plano e orçamento, configurar alertas (por exemplo 50/80/100% do orçamento escolhido pelo grupo). Orçamentos apenas de alerta não interrompem gastos. Conferir recursos de limite de gasto disponíveis sem presumir suporte universal.
- Verificar Usage/Billing da Vercel, cotas RPM/TPM/RPD e plano do Gemini, cota de envio e excedentes do Resend. Vercel e Resend compartilhados exigem conferir o consumo total da conta/equipe, incluindo BRN. O Firebase foi informado como separado; conferir o escopo da conta de faturamento antes de configurar alertas. A planilha estima apenas o acadêmico.

Fontes: [Chaves Firebase](https://firebase.google.com/docs/projects/api-keys) · [Regras sobrepostas/Admin](https://firebase.google.com/docs/firestore/security/rules-structure) · [Índices](https://firebase.google.com/docs/firestore/query-data/indexing) · [Vercel Git](https://vercel.com/docs/git) · [Orçamentos](https://cloud.google.com/billing/docs/how-to/budgets).
