export async function iniciarInterface({ firebase, document: dom = globalThis.document, fetchFn = globalThis.fetch }) {
  const byId = id => dom.getElementById(id);
  const mostrar = (id, mensagem, erro = false) => {
    byId(id).textContent = mensagem;
    byId(id).classList.toggle('alert', erro);
  };
  let auth;
  let usuarioAtual = null;
  let sessao = 0;
  const chamadas = new Map();

  function estado() {
    byId('auth-form').classList.toggle('hidden', !!usuarioAtual);
    byId('logged').classList.toggle('hidden', !usuarioAtual);
    byId('logged-as').textContent = usuarioAtual
      ? `Conta: ${usuarioAtual.email} (${usuarioAtual.emailVerified ? 'verificada' : 'aguardando verificação'})` : '';
    const autorizado = !!usuarioAtual?.emailVerified;
    byId('analisar').disabled = !autorizado || chamadas.has('feedback');
    byId('historico').disabled = !autorizado || chamadas.has('historico');
  }

  function limparDados() {
    sessao++;
    for (const chamada of chamadas.values()) chamada.controller.abort();
    chamadas.clear();
    byId('texto').value = '';
    byId('password').value = '';
    byId('lista').textContent = '';
    byId('lista').classList.add('hidden');
    byId('resultado').textContent = 'Faça login, confirme seu e-mail e envie um comentário.';
    mostrar('feedback-status', '');
    mostrar('auth-status', '');
  }

  function mudarUsuario(usuario) {
    if ((usuarioAtual?.uid || null) !== (usuario?.uid || null)) limparDados();
    usuarioAtual = usuario;
    estado();
  }

  function iniciarChamada(tipo) {
    if (!usuarioAtual?.emailVerified || !auth?.currentUser || chamadas.has(tipo)) return null;
    const chamada = { usuario: auth.currentUser, sessao, controller: new AbortController() };
    chamadas.set(tipo, chamada);
    estado();
    return chamada;
  }

  function vigente(chamada) {
    return !chamada.controller.signal.aborted && chamada.sessao === sessao
      && usuarioAtual?.uid === chamada.usuario.uid && auth.currentUser?.uid === chamada.usuario.uid;
  }

  function finalizar(tipo, chamada) {
    if (chamadas.get(tipo) === chamada) chamadas.delete(tipo);
    estado();
  }

  byId('auth-form').addEventListener('submit', async evento => {
    evento.preventDefault();
    if (!auth) return;
    const senha = byId('password').value;
    byId('password').value = '';
    try {
      await firebase.signInWithEmailAndPassword(auth, byId('email').value.trim(), senha);
      mostrar('auth-status', auth.currentUser?.emailVerified ? 'Login efetuado.' : 'Confirme seu e-mail para analisar comentários.');
    } catch { mostrar('auth-status', 'Não foi possível entrar. Confira os dados.', true); }
  });

  byId('signup').addEventListener('click', async () => {
    if (!auth) return;
    const senha = byId('password').value;
    byId('password').value = '';
    try {
      const credencial = await firebase.createUserWithEmailAndPassword(auth, byId('email').value.trim(), senha);
      try {
        await firebase.sendEmailVerification(credencial.user);
        mostrar('auth-status', 'Conta criada! Enviamos um e-mail de confirmação.');
      } catch {
        mostrar('auth-status', 'Conta criada. Não foi possível enviar a confirmação agora; use Reenviar verificação.', true);
      }
    } catch { mostrar('auth-status', 'Não foi possível criar a conta. Verifique e-mail e senha.', true); }
  });

  byId('reset-password').addEventListener('click', async () => {
    if (!auth) return;
    const email = byId('email').value.trim();
    if (!email) return mostrar('auth-status', 'Informe seu e-mail para recuperar a senha.', true);
    try {
      await firebase.sendPasswordResetEmail(auth, email);
      mostrar('auth-status', 'Se a conta existir, enviaremos instruções de recuperação.');
    } catch { mostrar('auth-status', 'Não foi possível solicitar a recuperação agora.', true); }
  });

  byId('verify').addEventListener('click', async () => {
    const usuario = auth?.currentUser;
    const versao = sessao;
    if (!usuario) return;
    try {
      await firebase.sendEmailVerification(usuario);
      if (versao === sessao) mostrar('auth-status', 'Verificação reenviada.');
    } catch { if (versao === sessao) mostrar('auth-status', 'Não foi possível reenviar agora.', true); }
  });

  byId('refresh').addEventListener('click', async () => {
    const usuario = auth?.currentUser;
    const versao = sessao;
    if (!usuario) return;
    try {
      await firebase.reload(usuario);
      await firebase.getIdToken(usuario, true);
      if (versao !== sessao || auth.currentUser?.uid !== usuario.uid) return;
      mudarUsuario(usuario);
      mostrar('auth-status', usuario.emailVerified ? 'E-mail confirmado!' : 'Verificação ainda não confirmada.');
    } catch { if (versao === sessao) mostrar('auth-status', 'Não foi possível atualizar o cadastro.', true); }
  });

  byId('logout').addEventListener('click', async () => {
    // Esconde dados imediatamente, antes de aguardar o provedor de identidade.
    limparDados();
    usuarioAtual = null;
    estado();
    if (!auth) return;
    try {
      await firebase.signOut(auth);
      mostrar('auth-status', 'Você saiu da conta.');
    } catch {
      mudarUsuario(auth.currentUser);
      mostrar('auth-status', 'Não foi possível encerrar a sessão. Tente sair novamente.', true);
    }
  });

  byId('feedback-form').addEventListener('submit', async evento => {
    evento.preventDefault();
    const texto = byId('texto').value.trim();
    if (!texto) return;
    const chamada = iniciarChamada('feedback');
    if (!chamada) return;
    mostrar('feedback-status', 'Analisando...');
    try {
      const token = await firebase.getIdToken(chamada.usuario);
      if (!vigente(chamada)) return;
      const resposta = await fetchFn('/api/feedback', {
        method: 'POST', signal: chamada.controller.signal,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ texto })
      });
      const dados = await resposta.json();
      if (!vigente(chamada)) return;
      if (!resposta.ok) throw new Error(dados.erro || 'Falha ao analisar comentário.');
      const alertas = {
        nao_aplicavel: 'Não necessário para este comentário.',
        aceito_pelo_servico: 'Solicitado; a entrega ainda precisa ser confirmada.',
        nao_configurado: 'O envio de e-mail não está configurado.',
        falha: 'Não foi possível enviar o aviso; o feedback foi salvo.'
      };
      byId('resultado').textContent = `Sentimento: ${dados.sentimento}\nCategoria: ${dados.categoria}\nRegistro: ${dados.id}\nAlerta por e-mail: ${alertas[dados.alertaEmail] || 'Status indisponível.'}`;
      mostrar('feedback-status', dados.alertaRegistrado === false
        ? 'Feedback salvo; o acompanhamento do alerta está indisponível.' : 'Feedback analisado e salvo.');
    } catch (erro) {
      if (vigente(chamada)) mostrar('feedback-status', erro.message, true);
    } finally { finalizar('feedback', chamada); }
  });

  byId('historico').addEventListener('click', async () => {
    const chamada = iniciarChamada('historico');
    if (!chamada) return;
    try {
      const token = await firebase.getIdToken(chamada.usuario);
      if (!vigente(chamada)) return;
      const resposta = await fetchFn('/api/meus-feedbacks', {
        headers: { Authorization: `Bearer ${token}` }, cache: 'no-store', signal: chamada.controller.signal
      });
      const dados = await resposta.json();
      if (!vigente(chamada)) return;
      if (!resposta.ok) throw new Error(dados.erro || 'Falha na consulta.');
      byId('lista').textContent = dados.feedbacks.length
        ? dados.feedbacks.map(item => `${item.sentimento} · ${item.categoria}\n${item.texto}`).join('\n\n')
        : 'Nenhum feedback encontrado.';
      byId('lista').classList.remove('hidden');
    } catch (erro) {
      if (vigente(chamada)) {
        byId('lista').textContent = erro.message;
        byId('lista').classList.remove('hidden');
      }
    } finally { finalizar('historico', chamada); }
  });

  limparDados();
  estado();
  try {
    const resposta = await fetchFn('/api/config', { cache: 'no-store' });
    if (!resposta.ok) throw new Error('O acesso está temporariamente indisponível. Tente novamente mais tarde.');
    auth = firebase.getAuth(firebase.initializeApp(await resposta.json()));
    firebase.onAuthStateChanged(auth, mudarUsuario);
  } catch (erro) { mostrar('auth-status', erro.message, true); }
}
