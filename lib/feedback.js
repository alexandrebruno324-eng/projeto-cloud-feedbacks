export const SENTIMENTOS = ["positivo", "negativo", "neutro"];
export const CATEGORIAS = [
  "Atendimento", "Entrega/Logística", "Qualidade do Produto",
  "Preço/Pagamento", "Usabilidade do Sistema", "Outros"
];
export function validarTexto(texto) {
  if (typeof texto !== "string" || !texto.trim()) {
    return { erro: "Digite um comentário válido." };
  }
  const limpo = texto.trim();
  if (limpo.length > 2000) {
    return { erro: "O comentário deve ter no máximo 2000 caracteres." };
  }
  return { texto: limpo };
}
export function validarAnalise(dados) {
  if (!dados || typeof dados !== "object" || Array.isArray(dados)) {
    throw new Error("Resposta da IA inválida.");
  }
  if (!SENTIMENTOS.includes(dados.sentimento) || !CATEGORIAS.includes(dados.categoria)) {
    throw new Error("Sentimento ou categoria não permitido.");
  }
  return { sentimento: dados.sentimento, categoria: dados.categoria };
}
export function escaparHtml(valor) {
  return String(valor).replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
export function podeEnviarFeedback({ tentativas = 0, inicioJanela = 0 }, agora, limite = 5, janelaMs = 600000) {
  if (agora - inicioJanela >= janelaMs || agora < inicioJanela) {
    return { permitido: true, tentativas: 1, inicioJanela: agora };
  }
  return { permitido: tentativas < limite, tentativas: tentativas + 1, inicioJanela };
}
