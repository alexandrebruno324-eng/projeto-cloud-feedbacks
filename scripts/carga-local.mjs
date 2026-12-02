const endereco = process.env.TARGET || 'http://127.0.0.1:3000';
const alvo = new URL(endereco);
if (!['localhost','127.0.0.1','::1','[::1]'].includes(alvo.hostname)) {
  console.error('Este ensaio aceita somente localhost, para evitar carga não autorizada.');
  process.exit(2);
}
const total = 60;
const cenarios = [5,10,20];
function percentil(valores, p) { const ord = [...valores].sort((a,b)=>a-b);return ord[Math.max(0,Math.ceil(ord.length*p)-1)]||0; }
for (const concorrencia of cenarios) {
  let atual = 0;let sucesso=0;let erros=0;let tempos=[];
  const inicio = performance.now();
  async function trabalhador() {
    while (atual < total) {
      atual++;
      const comeco=performance.now();
      try { const r = await fetch(new URL('/api/health',endereco),{signal:AbortSignal.timeout(4000)}); if(r.status===200)sucesso++; else erros++; }
      catch { erros++; }
      tempos.push(performance.now()-comeco);
    }
  }
  await Promise.all(Array.from({length:concorrencia},trabalhador));
  const duracao = (performance.now()-inicio)/1000;
  console.log(JSON.stringify({rota:'/api/health',carga_concorrente:concorrencia,requisicoes:total,sucesso,erros,
    rps_observados:Number((total/duracao).toFixed(2)),latencia_media_ms:Number((tempos.reduce((a,b)=>a+b,0)/tempos.length).toFixed(2)),
    p95_ms:Number(percentil(tempos,.95).toFixed(2)),duracao_s:Number(duracao.toFixed(2))}));
}
