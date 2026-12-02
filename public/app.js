import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {
  getAuth, onAuthStateChanged, createUserWithEmailAndPassword,
  signInWithEmailAndPassword, sendEmailVerification, signOut,
  reload, getIdToken, sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
const byId=id=>document.getElementById(id);
let auth;
let usuarioAtual=null;
const mostrar=(id,msg,erro=false)=>{const e=byId(id);e.textContent=msg;e.classList.toggle("alert",erro);};
function estado(){
  byId("auth-form").classList.toggle("hidden",!!usuarioAtual);
  byId("logged").classList.toggle("hidden",!usuarioAtual);
  byId("logged-as").textContent=usuarioAtual?`Conta: ${usuarioAtual.email} (${usuarioAtual.emailVerified ? "verificada" : "aguardando verificação"})`:"";
  byId("analisar").disabled=!usuarioAtual || !usuarioAtual.emailVerified;
  byId("historico").disabled=!usuarioAtual || !usuarioAtual.emailVerified;
}
try {
  const resp=await fetch("/api/config",{cache:"no-store"});
  if(!resp.ok)throw new Error("Configuração do Firebase Web pendente. Veja o README.");
  const config=await resp.json();
  auth=getAuth(initializeApp(config));
  onAuthStateChanged(auth,u=>{usuarioAtual=u;estado();});
} catch(e){mostrar("auth-status",e.message,true);}
byId("auth-form").addEventListener("submit",async e=>{
  e.preventDefault();if(!auth)return;
  try{await signInWithEmailAndPassword(auth,byId("email").value,byId("password").value);
    mostrar("auth-status","Login efetuado. Confirme o e-mail para analisar comentários.");}
  catch(e){mostrar("auth-status","Não foi possível entrar. Confira os dados.",true);}
});
byId("reset-password").addEventListener("click", async()=>{
  if(!auth)return;
  const email=byId("email").value.trim();
  if(!email){mostrar("auth-status","Informe seu e-mail para recuperar a senha.",true);return;}
  try{await sendPasswordResetEmail(auth,email);mostrar("auth-status","Se a conta existir, enviaremos instruções de recuperação.");}
  catch{mostrar("auth-status","Não foi possível solicitar a recuperação agora.",true);}
});
byId("signup").addEventListener("click",async()=>{
  if(!auth)return;
  try{const u=await createUserWithEmailAndPassword(auth,byId("email").value,byId("password").value);
    await sendEmailVerification(u.user);mostrar("auth-status","Conta criada! Enviamos um e-mail de confirmação.");}
  catch(e){mostrar("auth-status","Não foi possível criar a conta. Verifique e-mail e senha.",true);}
});
byId("verify").addEventListener("click",async()=>{
  try{await sendEmailVerification(auth.currentUser);mostrar("auth-status","Verificação reenviada.");}
  catch{mostrar("auth-status","Não foi possível reenviar agora.",true);}
});
byId("refresh").addEventListener("click",async()=>{
  try{await reload(auth.currentUser);await getIdToken(auth.currentUser,true);usuarioAtual=auth.currentUser;estado();mostrar("auth-status",usuarioAtual.emailVerified?"E-mail confirmado!":"Verificação ainda não confirmada.");}
  catch{mostrar("auth-status","Não foi possível atualizar o cadastro.",true);}
});
byId("logout").addEventListener("click",async()=>{if(auth)await signOut(auth);mostrar("auth-status","Você saiu da conta.");});
byId("feedback-form").addEventListener("submit",async e=>{
  e.preventDefault();if(!auth?.currentUser)return;
  const texto=byId("texto").value.trim();if(!texto)return;
  byId("analisar").disabled=true;mostrar("feedback-status","Analisando...");
  try {
    const token=await getIdToken(auth.currentUser);
    const resposta=await fetch("/api/feedback",{method:"POST",headers:{"Content-Type":"application/json","Authorization":`Bearer ${token}`},body:JSON.stringify({texto})});
    const dados=await resposta.json();
    if(!resposta.ok)throw new Error(dados.erro||"Falha ao analisar comentário.");
    byId("resultado").textContent=`Sentimento: ${dados.sentimento}\nCategoria: ${dados.categoria}\nRegistro: ${dados.id}\nAlerta por e-mail: ${dados.alertaEmail}`;
    mostrar("feedback-status","Feedback analisado e salvo.");
  }catch(e){mostrar("feedback-status",e.message,true);}
  finally{estado();}
});
byId("historico").addEventListener("click",async()=>{
  try{
    const token=await getIdToken(auth.currentUser);
    const resp=await fetch("/api/meus-feedbacks",{headers:{Authorization:`Bearer ${token}`},cache:"no-store"});
    const dados=await resp.json();if(!resp.ok)throw new Error(dados.erro||"Falha na consulta.");
    byId("lista").textContent=dados.feedbacks.length?dados.feedbacks.map(x=>`${x.sentimento} · ${x.categoria}\n${x.texto}`).join("\n\n"):"Nenhum feedback encontrado.";
    byId("lista").classList.remove("hidden");
  }catch(e){byId("lista").textContent=e.message;byId("lista").classList.remove("hidden");}
});
