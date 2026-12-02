let sdkPromise;
function carregarSdk() {
  if (!sdkPromise) {
    sdkPromise = Promise.all([
      import('firebase-admin/app'),
      import('firebase-admin/auth'),
      import('firebase-admin/firestore')
    ]).catch(erro => { sdkPromise = undefined; throw erro; });
  }
  return sdkPromise;
}
async function firebaseApp() {
  const [app] = await carregarSdk();
  const existente = app.getApps().find(item => item.name === 'cloud-feedbacks-academico');
  if (existente) return existente;
  const { FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY } = process.env;
  if (!FIREBASE_PROJECT_ID || !FIREBASE_CLIENT_EMAIL || !FIREBASE_PRIVATE_KEY) {
    throw new Error('Credenciais do Firebase Admin não configuradas.');
  }
  return app.initializeApp({ credential: app.cert({
    projectId: FIREBASE_PROJECT_ID,
    clientEmail: FIREBASE_CLIENT_EMAIL,
    privateKey: FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n')
  }) }, 'cloud-feedbacks-academico');
}
export async function banco() {
  const [, , firestore] = await carregarSdk();
  return firestore.getFirestore(await firebaseApp());
}
export async function exigirUsuario(req) {
  const header = req.headers?.authorization || '';
  if (!header.startsWith('Bearer ') || !header.slice(7).trim()) {
    return { erro: 'Faça login para continuar.', status: 401 };
  }
  try {
    const [, auth] = await carregarSdk();
    const usuario = await auth.getAuth(await firebaseApp()).verifyIdToken(header.slice(7).trim(), true);
    if (!usuario.email_verified) {
      return { erro: 'Confirme seu e-mail antes de enviar comentários.', status: 403 };
    }
    return { usuario };
  } catch (erro) {
    console.error('Falha ao verificar identidade:', erro?.code || erro?.name || 'erro');
    return { erro: 'Não foi possível validar sua sessão.', status: 401 };
  }
}
