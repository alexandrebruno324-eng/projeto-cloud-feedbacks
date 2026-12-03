import http from "node:http";
import { readFile, stat } from "node:fs/promises";
import { dirname, resolve, relative, sep, extname } from "node:path";
import { fileURLToPath } from "node:url";
const raiz = dirname(fileURLToPath(import.meta.url));
const publicDir = resolve(raiz, "public");
const PORT = Number(process.env.PORT || 3000);
const endpoints = {
  "/api/feedback": "./api/feedback.js",
  "/api/meus-feedbacks": "./api/meus-feedbacks.js",
  "/api/config": "./api/config.js",
  "/api/health": "./api/health.js"
};
const tipos = { ".html":"text/html; charset=utf-8", ".js":"text/javascript; charset=utf-8", ".css":"text/css; charset=utf-8", ".svg":"image/svg+xml", ".png":"image/png", ".ico":"image/x-icon" };
function respostaErro(res,status,mensagem){
  if(res.writableEnded) return;
  res.writeHead(status,{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"});
  res.end(JSON.stringify({erro:mensagem}));
}
function adaptarResposta(res){
  res.status = status => {res.statusCode = status; return res;};
  res.json = obj => {if(!res.writableEnded){res.setHeader("Content-Type","application/json; charset=utf-8");res.end(JSON.stringify(obj));}return res;};
}
async function corpoJson(req){
  const pedacos=[];let bytes=0;
  for await (const p of req){bytes+=p.length;if(bytes>16*1024){const err=new Error("Corpo maior que 16 KiB");err.status=413;throw err;}pedacos.push(p);}
  if(!bytes)return {};
  try {return JSON.parse(Buffer.concat(pedacos).toString("utf8"));}
  catch {const err=new Error("JSON inválido");err.status=400;throw err;}
}
const server=http.createServer(async(req,res)=>{
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  try{
    const caminho = new URL(req.url,`http://${req.headers.host || "localhost"}`).pathname;
    if(caminho==="/health" || caminho==="/api/health"){
      adaptarResposta(res);return (await import("./api/health.js")).default(req,res);
    }
    if(caminho.startsWith("/api/")){
      if(!endpoints[caminho])return respostaErro(res,404,"API não encontrada");
      adaptarResposta(res);
      if(req.method==="POST")req.body=await corpoJson(req);
      return (await import(endpoints[caminho])).default(req,res);
    }
    if(!["GET","HEAD"].includes(req.method))return respostaErro(res,405,"Método não permitido");
    let entrada;
    try{entrada=decodeURIComponent(caminho);}catch{return respostaErro(res,400,"Caminho inválido");}
    if(entrada.includes("\0") || entrada.split("/").some(p=>p.startsWith(".")))return respostaErro(res,403,"Acesso negado");
    const destino=resolve(publicDir,"."+(entrada==="/"?"/index.html":entrada));
    const rel=relative(publicDir,destino);
    if(rel===".." || rel.startsWith(".."+sep) || rel.startsWith(sep))return respostaErro(res,403,"Acesso negado");
    try{
      const info=await stat(destino);if(!info.isFile())return respostaErro(res,404,"Arquivo não encontrado");
      const dados=await readFile(destino);
      res.writeHead(200,{"Content-Type":tipos[extname(destino)]||"application/octet-stream","X-Content-Type-Options":"nosniff"});
      return res.end(req.method==="HEAD"?undefined:dados);
    }catch{return respostaErro(res,404,"Arquivo não encontrado");}
  }catch(e){console.error("Erro no servidor:",e.message);return respostaErro(res,e.status||500,e.status?e.message:"Erro interno");}
});
server.listen(PORT,"0.0.0.0",()=>console.log(`Cloud Feedbacks iniciado na porta ${PORT}`));
