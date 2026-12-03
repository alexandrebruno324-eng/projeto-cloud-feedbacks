# Atualizar somente o acadêmico

03/12/2026 · Não executar na branch `desenvolvimento-brn` ou `main`.

## 1. Conferir os destinos antes de publicar

Abrir [CONFIGURACAO_NUVEM](docs/CONFIGURACAO_NUVEM.md) e preencher os IDs. Confirmar o domínio acadêmico, projeto Vercel e Firebase. O grupo confirmou Firebase separado; registrar o ID acadêmico e não alterar o Firebase BRN. Se o mesmo projeto Vercel atende o BRN, criar um projeto Vercel separado para o acadêmico antes de mudar a branch de produção. Não modificar o projeto que publica a BRN.

## 2. Aplicar o pacote numa cópia limpa

A revisão parte do commit `bd9af99d185d22f3d95ffde098cfdafbf5d91ff4`. O ZIP de entrega inclui a pasta `projeto-academico`, o patch binário `correcoes-academico.patch` e este guia. Não inclui segredos, `.git` ou `node_modules`.

```bash
git clone --branch cloud-feedbacks-academico --single-branch https://github.com/alexandrebruno324-eng/projeto-cloud-feedbacks.git
cd projeto-cloud-feedbacks
git status --short
git switch -c fix/academico-auditoria
# Ajustar o caminho para onde o ZIP foi extraído:
git apply --check ../correcoes-academico.patch
git apply ../correcoes-academico.patch
npm ci
npm run check
npm run lint
npm test
git diff --check
git status --short
```

Se `git apply --check` falhar, a branch evoluiu: não forçar nem usar reset. Comparar os arquivos da pasta `projeto-academico` e resolver diferenças numa branch de correção. O patch inclui a planilha XLSX em formato binário Git.

Revisar os nomes da equipe, mudanças e arquivos. Nunca adicionar `.env`, `.env.test` ou conta de serviço.

```bash
git add .
git commit -m "Corrige fluxo academico, isolamento e documentacao"
git push -u origin fix/academico-auditoria
```

No GitHub, abrir Pull Request com **base `cloud-feedbacks-academico`** e compare `fix/academico-auditoria`. Esperar CI aprovada. Não escolher `main` ou BRN como base. Se não tiver permissão de push, pedir ao proprietário para aplicar o pacote; não compartilhar token pelo chat.

## 3. Preparar Firebase antes do merge/deploy

Criar o índice composto `feedbacks`: `uid` crescente + `criadoEm` decrescente, escopo coleção; esperar estado Enabled. Criar pelo painel preserva os demais índices existentes. Selecionar o Firebase acadêmico, que o grupo confirmou estar separado da BRN. Ver passos detalhados no guia de nuvem.

As coleções atuais são preservadas no Firebase acadêmico: não é necessário migrar o histórico. Registros antigos precisam de `uid` e `criadoEm` válido para aparecer na consulta ordenada.

## 4. Publicar e verificar

1. Conferir que o projeto Vercel acadêmico aponta para `cloud-feedbacks-academico`, com variáveis corretas em Production, Node 22 e pasta pública conforme configuração existente.
2. Fazer merge do PR aprovado. Na integração Git, conferir o deployment e seu commit. Se necessário, Redeploy desse commit no projeto acadêmico.
3. Na Actions, salvar o run desta revisão; verificar build/smoke e push GHCR. A imagem terá tag `cloud-feedbacks-academico` e `cloud-<SHA>`.
4. Executar `npm run test:public`, depois testes autenticados do [roteiro](docs/TESTES_MANUAIS.md).
5. Confirmar o alerta negativo no Resend e no destinatário, registrar prints sem segredos e atualizar [EVIDENCIAS](docs/EVIDENCIAS.md).

O workflow Vercel opcional é manual. Usá-lo apenas se preferirem essa rota: configurar secrets `CLOUD_FEEDBACKS_VERCEL_TOKEN`, `CLOUD_FEEDBACKS_VERCEL_ORG_ID`, `CLOUD_FEEDBACKS_VERCEL_PROJECT_ID` do projeto acadêmico, selecionar a branch acadêmica e executar. Não é necessário para deploy pela integração Git; não ativar os dois caminhos automaticamente.

## 5. Se ocorrer falha

Conferir o índice Enabled, configuração do projeto e logs sem expor segredos. Se necessário, reverter somente o deployment acadêmico ao commit anterior; os novos campos de status não impedem a versão antiga de ler os documentos. As falhas corrigidas voltarão nessa versão. Não apagar coleções para resolver um erro de deploy.

## Acesso assistido

Com uma sessão autenticada e permissões suficientes, é possível auxiliar na conferência dos painéis, PR, publicação e testes. Entrar por login seguro no navegador disponibilizado quando solicitado; MFA e aprovação de login ficam com o titular. Não enviar senhas, cookies, tokens, JSON de conta de serviço ou chaves privadas pelo chat. Se a conexão não oferecer a operação necessária, executar os passos acima no próprio computador. Nesta entrega, nenhum push, merge, alteração de painel ou deploy foi realizado.
