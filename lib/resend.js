import { escaparHtml } from './feedback.js';

export async function avisarFeedbackNegativo(texto, analise, { fetchFn = fetch, env = process.env } = {}) {
  if (analise.sentimento !== 'negativo') return 'nao_aplicavel';
  const { RESEND_API_KEY, RESEND_FROM_EMAIL, ALERT_EMAIL_TO } = env;
  if (!RESEND_API_KEY || !RESEND_FROM_EMAIL || !ALERT_EMAIL_TO) return 'nao_configurado';
  try {
    const resposta = await fetchFn('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: RESEND_FROM_EMAIL, to: [ALERT_EMAIL_TO],
        subject: 'Cloud Feedbacks — comentário negativo',
        html: `<h2>Novo comentário negativo</h2><p>${escaparHtml(texto).replace(/\n/g, '<br>')}</p><p>Categoria: ${escaparHtml(analise.categoria)}</p>`
      }),
      signal: AbortSignal.timeout(10000)
    });
    return resposta.ok ? 'aceito_pelo_servico' : 'falha';
  } catch {
    return 'falha';
  }
}
