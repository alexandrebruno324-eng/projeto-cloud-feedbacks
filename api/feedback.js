import { banco, exigirUsuario } from '../lib/firebase.js';
import { validarTexto, podeEnviarFeedback } from '../lib/feedback.js';
import { classificarFeedback } from '../lib/gemini.js';
import { avisarFeedbackNegativo } from '../lib/resend.js';

const LIMITE = 5;
const JANELA_MS = 10 * 60 * 1000;

export async function limitarRequisicoes(db, uid, agora = Date.now()) {
  const referencia = db.collection('limites_feedback').doc(uid);
  return db.runTransaction(async tx => {
    const snap = await tx.get(referencia);
    const atual = snap.exists ? snap.data() : {};
    const resultado = podeEnviarFeedback(atual, agora, LIMITE, JANELA_MS);
    if (!resultado.permitido) {
      const inicio = Number(atual.inicioJanela) || 0;
      return { permitido: false, aguardar: Math.max(1, Math.ceil((JANELA_MS - (agora - inicio)) / 1000)) };
    }
    tx.set(referencia, { inicioJanela: resultado.inicioJanela, tentativas: resultado.tentativas });
    return { permitido: true };
  });
}

export function criarHandlerFeedback({
  autenticar = exigirUsuario,
  obterBanco = banco,
  classificar = classificarFeedback,
  avisar = avisarFeedbackNegativo,
  agora = () => Date.now()
} = {}) {
  return async function handler(req, res) {
    res.setHeader('Cache-Control', 'no-store');
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return res.status(405).json({ erro: 'Método não permitido.' });
    }
    const autenticacao = await autenticar(req);
    if (autenticacao.erro) return res.status(autenticacao.status).json({ erro: autenticacao.erro });
    const entrada = validarTexto(req.body?.texto);
    if (entrada.erro) return res.status(400).json({ erro: entrada.erro });
    if (!process.env.GEMINI_API_KEY && classificar === classificarFeedback) {
      return res.status(503).json({ erro: 'Serviço de IA não configurado.' });
    }
    let db;
    try {
      db = await obterBanco();
      const limite = await limitarRequisicoes(db, autenticacao.usuario.uid, agora());
      if (!limite.permitido) {
        res.setHeader('Retry-After', String(limite.aguardar));
        return res.status(429).json({ erro: 'Limite de 5 análises em 10 minutos. Tente depois.' });
      }
    } catch (erro) {
      console.error('Falha no controle de solicitações:', erro.message);
      return res.status(503).json({ erro: 'Serviço temporariamente indisponível.' });
    }
    let analise;
    try { analise = await classificar(entrada.texto); }
    catch (erro) {
      console.error('Erro da classificação:', erro.message);
      return res.status(502).json({ erro: 'Não foi possível analisar o comentário agora.' });
    }
    try {
      const registro = await db.collection('feedbacks').add({
        uid: autenticacao.usuario.uid,
        texto: entrada.texto,
        sentimento: analise.sentimento,
        categoria: analise.categoria,
        criadoEm: new Date()
      });
      const alertaEmail = await avisar(entrada.texto, analise);
      return res.status(200).json({ id: registro.id, ...analise, alertaEmail });
    } catch (erro) {
      console.error('Erro ao salvar feedback:', erro.message);
      return res.status(503).json({ erro: 'Não foi possível salvar o comentário.' });
    }
  };
}

export default criarHandlerFeedback();
