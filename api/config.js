export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") { res.setHeader("Allow", "GET"); return res.status(405).json({ erro: "Método não permitido." }); }
  const { FIREBASE_WEB_API_KEY: apiKey, FIREBASE_AUTH_DOMAIN: authDomain,
    FIREBASE_PROJECT_ID: projectId, FIREBASE_APP_ID: appId } = process.env;
  if (!apiKey || !authDomain || !projectId || !appId) {
    return res.status(503).json({ erro: "Configuração pública do Firebase incompleta." });
  }
  return res.status(200).json({ apiKey, authDomain, projectId, appId });
}
