const base = new URL(process.argv[2] || 'https://cloud-feedbacks-equipe3-web.vercel.app');
if (!['cloud-feedbacks-equipe3-web.vercel.app', '127.0.0.1', 'localhost'].includes(base.hostname)) {
  throw new Error('Use o domínio acadêmico ou localhost; este roteiro não testa a BRN.');
}
const casos = [
  ['GET','/',200], ['GET','/app.js',200], ['GET','/ui.js',200], ['GET','/api/health',200],
  ['POST','/api/health',405], ['GET','/api/meus-feedbacks',401],
  ['GET','/api/meus-feedbacks',401,'token-falso'], ['POST','/api/feedback',401],
  ['POST','/api/feedback',401,'token-falso'], ['GET','/api/feedback',405]
];
let falhas = 0;
for (const [method, path, esperado, token] of casos) {
  try {
    const resp = await fetch(new URL(path,base), {
      method, redirect: 'error', signal: AbortSignal.timeout(30000),
      headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), 'Content-Type':'application/json' },
      ...(method==='POST' ? { body:JSON.stringify({texto:'Teste sem autorização'}) } : {})
    });
    const passou = resp.status === esperado;
    if (!passou) falhas++;
    console.log(JSON.stringify({method,path,tokenFalso:!!token,esperado,recebido:resp.status,passou}));
    await resp.arrayBuffer();
  } catch { falhas++;console.log(JSON.stringify({method,path,passou:false,erro:'Falha de conexão ou redirecionamento'})); }
}
process.exitCode = falhas ? 1 : 0;
