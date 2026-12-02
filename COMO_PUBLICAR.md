# Como publicar sem mexer na BRN

O GitHub conectado ao ChatGPT retornou **HTTP 403 (sem permissão de criar branch)**. Por isso, os arquivos desta pasta foram preparados localmente. Não houve alteração no GitHub.

## Opção 1: branch nova no repositório existente

1. Em um terminal com Git autenticado, clone o repositório `https://github.com/alexandrebruno324-eng/projeto-cloud-feedbacks.git`.
2. Crie a branch a partir de `main`, **nunca de `desenvolvimento-brn`**:

```bash
git checkout main
git pull origin main
git switch -c cloud-feedbacks-academico
```

3. Copie para a raiz desse clone os arquivos da pasta `Cloud_Feedbacks_Equipe3_Atualizado`. Antes de prosseguir, confira `git status`, especialmente os arquivos que pertencem à branch `main`.
4. Execute `npm install`, `npm run check`, `npm test`.
5. Confirme que não há `.env`, JSON de contas de serviço, chaves ou outros segredos staged.
6. Publique apenas a branch acadêmica:

```bash
git add README.md COMO_PUBLICAR.md PENDENCIAS.md Dockerfile .dockerignore .gitignore .env.example firestore.rules package.json server.mjs vercel.json api lib public test scripts docs .github/workflows
# Depois de instalar as dependencias (se existir):
git add package-lock.json
git commit -m "separa Cloud Feedbacks academico com seguranca e escalabilidade"
git push -u origin cloud-feedbacks-academico
```

`package-lock.json` só existirá depois de `npm install`. Revise alterações antes de `git add`. Se houver arquivos antigos do projeto `main`, mantenha apenas o que faz parte da versão acadêmica. Nenhuma alteração deve ser aplicada a `desenvolvimento-brn`.

## Opção 2: repositório independente

Crie um repositório novo (por exemplo, `cloud-feedbacks-academico`) e publique os arquivos desta pasta. Nesse caso, atualize o link do repositório e, no workflow, confira as permissões do GHCR. Esta é a separação mais nítida.

## Configuração após publicar

- Crie/configure o projeto Firebase destinado aos testes e habilite Authentication (e-mail/senha), Firestore e regras de acesso.
- Informe as variáveis de ambiente do `.env.example`, sem publicar os valores reais.
- Importe a branch acadêmica no Vercel, com root na raiz do repositório, e valide as rotas e a autenticação.
- Anexe as evidências e a cotação oficial de custos no README ou em `docs/`.

**Observação:** o pipeline já constrói a imagem, executa testes e publica no GHCR. O deploy automático da imagem em um serviço de contêiner NÃO está configurado; o deploy da aplicação na Vercel precisa ser testado separadamente.

## Deploy Vercel opcional pelo GitHub Actions

Criamos o arquivo `.github/workflows/vercel-deploy.yml`. Depois de configurar **um projeto Vercel independente**, cadastre no GitHub Secrets `CLOUD_FEEDBACKS_VERCEL_TOKEN`, `CLOUD_FEEDBACKS_VERCEL_ORG_ID` e `CLOUD_FEEDBACKS_VERCEL_PROJECT_ID`. O job executará testes e só fará deploy quando os três secrets estiverem presentes. Não configurar os IDs da BRN. Se usar a integração Git nativa da Vercel, podemos deixar o workflow opcional sem secrets para evitar deploy duplicado.
