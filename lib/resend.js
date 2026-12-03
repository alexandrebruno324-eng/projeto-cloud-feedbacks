import { escaparHtml } from './feedback.js';

export async function avisarFeedbackNegativo(texto, analise, { fetchFn = fetch, env = process.env, idempotencyKey } = {}) {
  if (analise.sentimento !== 'negativo') return { status: 'nao_aplicavel', id: null };
  const { RESEND_API_KEY, RESEND_FROM_EMAIL, ALERT_EMAIL_TO } = env;
  if (!RESEND_API_KEY || !RESEND_FROM_EMAIL || !ALERT_EMAIL_TO) return { status: 'nao_configurado', id: null };
  try {
    const resposta = await fetchFn('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json',
        ...(idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {}) },
      body: JSON.stringify({
        from: RESEND_FROM_EMAIL, to: [ALERT_EMAIL_TO],
        subject: 'Cloud Feedbacks — comentário negativo',
        html: `<h2>Novo comentário negativo</h2><p>${escaparHtml(texto).replace(/\n/g, '<br>')}</p><p>Categoria: ${escaparHtml(analise.categoria)}</p>`
      }),
      signal: AbortSignal.timeout(10000)
    });
    if (!resposta.ok) return { status: 'falha', id: null };
    const dados = await resposta.json();
    return { status: 'aceito_pelo_servico', id: typeof dados.id === 'string' ? dados.id : null };
  } catch {
    return { status: 'falha', id: null };
  }
}
