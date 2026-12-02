import { banco, exigirUsuario } from '../lib/firebase.js';

export function criarHandlerHistorico({ autenticar = exigirUsuario, obterBanco = banco } = {}) {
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
      const dados = await db.collection('feedbacks').where('uid', '==', autenticacao.usuario.uid).limit(20).get();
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
      feedbacks.sort((a, b) => (b.criadoEm || '').localeCompare(a.criadoEm || ''));
      return res.status(200).json({ feedbacks });
    } catch (erro) {
      console.error('Falha ao consultar feedbacks:', erro.message);
      return res.status(503).json({ erro: 'Não foi possível consultar os comentários.' });
    }
  };
}
export default criarHandlerHistorico();
