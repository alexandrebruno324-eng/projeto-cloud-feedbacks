import { podeEnviarFeedback } from './feedback.js';

export const POLITICA_FEEDBACK = { colecao: 'limites_feedback', limite: 5, janelaMs: 600000 };
export const POLITICA_HISTORICO = { colecao: 'limites_historico', limite: 30, janelaMs: 60000 };

// O estado fica no Firestore para valer entre instâncias serverless.
export async function limitarRequisicoes(db, uid, agora = Date.now(), politica = POLITICA_FEEDBACK) {
  const { colecao, limite, janelaMs } = politica;
  const referencia = db.collection(colecao).doc(uid);
  return db.runTransaction(async tx => {
    const snap = await tx.get(referencia);
    const atual = snap.exists ? snap.data() : {};
    const resultado = podeEnviarFeedback(atual, agora, limite, janelaMs);
    if (!resultado.permitido) {
      const inicio = Number(atual.inicioJanela) || 0;
      return { permitido: false, aguardar: Math.max(1, Math.ceil((janelaMs - (agora - inicio)) / 1000)) };
    }
    tx.set(referencia, { inicioJanela: resultado.inicioJanela, tentativas: resultado.tentativas });
    return { permitido: true };
  });
}
