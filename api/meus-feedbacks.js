import { banco, exigirUsuario } from '../lib/firebase.js';
import { limitarRequisicoes, POLITICA_HISTORICO } from '../lib/limites.js';

export function criarHandlerHistorico({ autenticar = exigirUsuario, obterBanco = banco, agora = () => Date.now() } = {}) {
  return async function handler(req, res) {
    res.setHeader('Cache-Control', 'no-store');
    if (req.method !== 'GET') {
      res.setHeader('Allow', 'GET');
      return res.status(405).json({ erro: 'Método não permitido.' });
    }
    const autenticacao = await autenticar(req);
    if (autenticacao.erro) return res.status(autenticacao.status).json({ erro: autenticacao.erro });
    try {
      const db = await obterBanco();
      const limite = await limitarRequisicoes(db, autenticacao.usuario.uid, agora(), POLITICA_HISTORICO);
      if (!limite.permitido) {
        res.setHeader('Retry-After', String(limite.aguardar));
        return res.status(429).json({ erro: 'Muitas consultas de histórico. Aguarde um minuto.' });
      }
      const dados = await db.collection('feedbacks')
        .where('uid', '==', autenticacao.usuario.uid)
        .orderBy('criadoEm', 'desc')
        .limit(20).get();
      const feedbacks = dados.docs.map(doc => {
        const criadoEm = doc.get('criadoEm');
        const data = criadoEm?.toDate?.() || (criadoEm instanceof Date ? criadoEm : null);
        return {
          id: doc.id,
          texto: doc.get('texto'),
          sentimento: doc.get('sentimento'),
          categoria: doc.get('categoria'),
          criadoEm: data?.toISOString?.() || null
        };
      });
      return res.status(200).json({ feedbacks });
    } catch (erro) {
      console.error('Falha ao consultar feedbacks:', erro.message);
      return res.status(503).json({ erro: 'Não foi possível consultar os comentários.' });
    }
  };
}
export default criarHandlerHistorico();
