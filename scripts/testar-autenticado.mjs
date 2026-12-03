// Execução manual e limitada. Não imprime senhas, tokens, e-mails ou comentários anteriores.
const env = process.env;
const base = new URL(env.TEST_BASE_URL || 'https://cloud-feedbacks-equipe3-web.vercel.app');
if (!['cloud-feedbacks-equipe3-web.vercel.app','127.0.0.1','localhost'].includes(base.hostname)) {
  throw new Error('Destino não autorizado pelo roteiro acadêmico.');
}
const escrever = process.argv.includes('--gravar');
const resultados = [];
function resultado(teste,passou,detalhe) {
  resultados.push({teste,passou,detalhe});console.log(JSON.stringify(resultados.at(-1)));
}
async function api(path,token,body) {
  const r = await fetch(new URL(path,base), {method:body===undefined?'GET':'POST',redirect:'error',
    headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},
    ...(body===undefined?{}:{body:JSON.stringify(body)}),signal:AbortSignal.timeout(60000)});
  return {status:r.status,body:await r.json(),retryAfter:r.headers.get('Retry-After')};
}
async function login(letra,apiKey) {
  const email=env[`TEST_${letra}_EMAIL`],password=env[`TEST_${letra}_PASSWORD`];
  if(!email||!password)throw new Error(`Preencha TEST_${letra}_EMAIL e TEST_${letra}_PASSWORD no arquivo local.`);
  const r=await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${encodeURIComponent(apiKey)}`,{
    method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password,returnSecureToken:true}),signal:AbortSignal.timeout(20000)});
  const data=await r.json();if(!r.ok||!data.idToken)throw new Error(`Login da conta ${letra} falhou. Verifique os dados no Firebase.`);
  return {token:data.idToken,uid:data.localId};
}
try {
  const configResp=await fetch(new URL('/api/config',base),{redirect:'error',signal:AbortSignal.timeout(20000)});
  if(!configResp.ok)throw new Error('Configuração pública indisponível.');
  const config=await configResp.json();
  const a=await login('A',config.apiKey),b=await login('B',config.apiKey);
  if(a.uid===b.uid)throw new Error('A e B precisam ser contas diferentes.');
  for(const [nome,conta] of [['A',a],['B',b]]){
    const r=await api('/api/meus-feedbacks',conta.token);resultado(`Histórico autenticado ${nome}`,r.status===200,`HTTP ${r.status}`);
  }
  for(const texto of ['', 'x'.repeat(2001), 42]){
    const r=await api('/api/feedback',a.token,{texto});resultado(`Validação ${typeof texto==='string'?texto.length:'tipo'}`,r.status===400,`HTTP ${r.status}`);
  }
  if(env.TEST_C_EMAIL&&env.TEST_C_PASSWORD){
    const c=await login('C',config.apiKey);const r=await api('/api/feedback',c.token,{texto:'Conta ainda não verificada'});
    resultado('Conta C não verificada',r.status===403,`HTTP ${r.status}`);
  } else console.log('PENDENTE: conta C não verificada não configurada.');
  if(escrever){
    const marca=`auditoria-${Date.now()}`;
    const textos=['O atendimento foi excelente.','A entrega veio quebrada e estou insatisfeito.','Recebi o produto ontem.','O serviço foi muito bom.','Atendimento rápido e atencioso.'];
    const idsA=[];
    for(let i=0;i<textos.length;i++){
      const r=await api('/api/feedback',a.token,{texto:`${marca}-A-${i} ${textos[i]}`});
      resultado(`Análise A ${i+1}`,r.status===200,`HTTP ${r.status}`);
      if(r.status!==200)throw new Error('Interrompido: análise falhou. Aguarde a janela e verifique os serviços antes de repetir.');
      idsA.push(r.body.id);console.log(JSON.stringify({cenario:i+1,sentimento:r.body.sentimento,categoria:r.body.categoria,alerta:r.body.alertaEmail}));
      if(i<3) resultado(`Sentimento esperado cenário ${i+1}`,r.body.sentimento===['positivo','negativo','neutro'][i],r.body.sentimento);
      if(i===1) resultado('Alerta negativo aceito e status persistido',r.body.alertaEmail==='aceito_pelo_servico'&&r.body.alertaRegistrado===true,'Confirmar entrega no painel Resend separadamente');
    }
    const sexta=await api('/api/feedback',a.token,{texto:`${marca} sexta tentativa`});
    resultado('Sexta análise bloqueada',sexta.status===429&&Number(sexta.retryAfter)>0,`HTTP ${sexta.status}`);
    const rb=await api('/api/feedback',b.token,{texto:`${marca}-B Atendimento excelente!`});
    resultado('Cota independente B',rb.status===200,`HTTP ${rb.status}`);
    const ha=await api('/api/meus-feedbacks',a.token),hb=await api('/api/meus-feedbacks',b.token);
    const haIds=(ha.body.feedbacks||[]).map(x=>x.id),hbIds=(hb.body.feedbacks||[]).map(x=>x.id);
    resultado('A vê seus registros recentes',ha.status===200&&idsA.every(id=>haIds.includes(id)),'Conferência por IDs sem imprimir dados');
    resultado('Isolamento A/B',rb.status===200&&hb.status===200&&hbIds.includes(rb.body.id)&&!haIds.includes(rb.body.id)&&idsA.every(id=>!hbIds.includes(id)),'Conferência das duas contas');
  } else console.log('Modo de leitura e validação: nenhuma análise válida enviada. Use --gravar para até 6 análises aceitas, persistência, alerta e teste 429.');
  process.exitCode=resultados.some(x=>!x.passou)?1:0;
} catch(erro) { console.error(erro.message);process.exitCode=1; }
