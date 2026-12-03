import test from 'node:test';
import assert from 'node:assert/strict';
import { iniciarInterface } from '../public/ui.js';

const A={uid:'A',email:'a@example.test',emailVerified:true};
const B={uid:'B',email:'b@example.test',emailVerified:true};
const dados=texto=>({ok:true,json:async()=>({feedbacks:[{texto,sentimento:'neutro',categoria:'Outros'}]})});
function pendente(){let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b});return {promise,resolve,reject}}
async function tela({fetchApi=async()=>dados('PRIVADO A'),getIdToken=async()=> 'fake',user=A}={}) {
  const elements=new Map();
  const el=id=>{
    if(!elements.has(id)){
      const classes=new Set();elements.set(id,{value:'',textContent:'',disabled:false,listeners:{},
        classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,b)=>b?classes.add(k):classes.delete(k)},
        addEventListener(k,fn){this.listeners[k]=fn}});
    }
    return elements.get(id);
  };
  const auth={currentUser:user};let observer;
  const firebase={initializeApp:x=>x,getAuth:()=>auth,onAuthStateChanged:(_a,cb)=>{observer=cb;cb(auth.currentUser)},
    getIdToken,signOut:async()=>{auth.currentUser=null;observer(null)},sendPasswordResetEmail:async()=>{},sendEmailVerification:async()=>{},reload:async()=>{},
    signInWithEmailAndPassword:async()=>{},createUserWithEmailAndPassword:async()=>({user:auth.currentUser})};
  await iniciarInterface({firebase,document:{getElementById:el},fetchFn:(url,opts)=>url==='/api/config'?Promise.resolve({ok:true,json:async()=>({})}):fetchApi(url,opts)});
  return {el,auth,click:id=>el(id).listeners.click(),submit:()=>el('feedback-form').listeners.submit({preventDefault(){}}),
    switchUser:u=>{auth.currentUser=u;observer(u)}};
}

test('logout limpa histórico, resultado, texto e senha',async()=>{
  const t=await tela();await t.click('historico');t.el('texto').value='rascunho A';t.el('password').value='senha';t.el('resultado').textContent='resultado A';
  await t.click('logout');assert.equal(t.el('lista').textContent,'');assert.equal(t.el('texto').value,'');assert.equal(t.el('password').value,'');
  assert.ok(t.el('lista').classList.contains('hidden'));assert.ok(!t.el('resultado').textContent.includes('resultado A'));assert.equal(t.el('analisar').disabled,true);
});
test('troca de conta limpa dados anteriores sem exigir logout explícito',async()=>{
  const t=await tela();await t.click('historico');t.switchUser(B);assert.equal(t.el('lista').textContent,'');assert.ok(t.el('lista').classList.contains('hidden'));
});
test('histórico em trânsito é cancelado e descartado após logout, mesmo se fetch ignora abort',async()=>{
  const p=pendente();let signal;const iniciado=pendente();
  const t=await tela({fetchApi:async(_url,opts)=>{signal=opts.signal;iniciado.resolve();return p.promise}});
  const action=t.click('historico');await iniciado.promise;await t.click('logout');assert.equal(signal.aborted,true);
  p.resolve(dados('PRIVADO A'));await action;assert.equal(t.el('lista').textContent,'');assert.ok(t.el('lista').classList.contains('hidden'));
});
test('análise em trânsito não reaparece após logout e novo login da mesma conta',async()=>{
  const p=pendente(),iniciado=pendente();const t=await tela({fetchApi:async()=>{iniciado.resolve();return p.promise}});
  t.el('texto').value='feedback A';const action=t.submit();await iniciado.promise;await t.click('logout');t.switchUser(A);
  p.resolve({ok:true,json:async()=>({id:'REGISTRO-A',sentimento:'positivo',categoria:'Outros',alertaEmail:'nao_aplicavel'})});await action;
  assert.ok(!t.el('resultado').textContent.includes('REGISTRO-A'));
});
test('saída durante obtenção de token evita enviar a requisição',async()=>{
  const token=pendente();let chamadas=0;const t=await tela({getIdToken:()=>token.promise,fetchApi:async()=>{chamadas++;return dados('A')}});
  const action=t.click('historico');await t.click('logout');token.resolve('fake');await action;assert.equal(chamadas,0);
});
test('erro de conta antiga não sobrescreve histórico da nova conta',async()=>{
  const p=pendente(),inicio=pendente();let count=0;const t=await tela({fetchApi:async()=>{if(++count===1){inicio.resolve();return p.promise}return dados('CONTA B')}});
  const action=t.click('historico');await inicio.promise;t.switchUser(B);await t.click('historico');p.reject(Error('erro antigo'));await action;
  assert.ok(t.el('lista').textContent.includes('CONTA B'));assert.ok(!t.el('lista').textContent.includes('erro antigo'));
});
test('duplo envio enquanto análise está em andamento faz uma chamada',async()=>{
  const p=pendente(),inicio=pendente();let chamadas=0;const t=await tela({fetchApi:async()=>{chamadas++;inicio.resolve();return p.promise}});
  t.el('texto').value='teste';const action=t.submit();await inicio.promise;await t.submit();assert.equal(chamadas,1);
  p.resolve({ok:true,json:async()=>({id:'id-1',sentimento:'positivo',categoria:'Outros',alertaEmail:'nao_aplicavel'})});await action;
  assert.equal(t.el('analisar').disabled,false);assert.ok(t.el('resultado').textContent.includes('id-1'));
});
test('conta não verificada não dispara histórico nem análise',async()=>{
  let chamadas=0;const t=await tela({user:{...A,emailVerified:false},fetchApi:async()=>{chamadas++;return dados('A')}});
  t.el('texto').value='teste';await t.submit();await t.click('historico');assert.equal(chamadas,0);assert.equal(t.el('analisar').disabled,true);
});
