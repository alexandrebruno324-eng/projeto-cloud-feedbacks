import { banco, exigirUsuario } from '../lib/firebase.js';
import { validarTexto } from '../lib/feedback.js';
import { limitarRequisicoes } from '../lib/limites.js';
import { classificarFeedback } from '../lib/gemini.js';
import { avisarFeedbackNegativo } from '../lib/resend.js';

export { limitarRequisicoes } from '../lib/limites.js';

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
    let registro;
    try {
      registro = await db.collection('feedbacks').add({
        uid: autenticacao.usuario.uid,
        texto: entrada.texto,
        sentimento: analise.sentimento,
        categoria: analise.categoria,
        criadoEm: new Date(),
        alertaEmail: analise.sentimento === 'negativo' ? 'pendente' : 'nao_aplicavel',
        ...(analise.usoTokens ? { usoTokens: analise.usoTokens } : {})
      });
    } catch (erro) {
      console.error('Erro ao salvar feedback:', erro.message);
      return res.status(503).json({ erro: 'Não foi possível salvar o comentário.' });
    }
    let aviso = { status: 'nao_aplicavel', id: null };
    let alertaRegistrado = true;
    if (analise.sentimento === 'negativo') {
      try { aviso = await avisar(entrada.texto, analise, { idempotencyKey: `feedback-${registro.id}` }); }
      catch { aviso = { status: 'falha', id: null }; }
      try {
        await registro.update({ alertaEmail: aviso.status, alertaEmailId: aviso.id, alertaAtualizadoEm: new Date() });
      } catch {
        alertaRegistrado = false;
        console.error('Não foi possível atualizar o status do alerta.');
      }
    }
    // Uma falha no alerta não transforma uma gravação já concluída em "não salvou".
    return res.status(200).json({ id: registro.id, sentimento: analise.sentimento,
      categoria: analise.categoria, alertaEmail: aviso.status, alertaRegistrado });
  };
}

export default criarHandlerFeedback();
