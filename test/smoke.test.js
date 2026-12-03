import { fileURLToPath } from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';

const PORT = 37940 + (process.pid % 100);
const BASE = `http://127.0.0.1:${PORT}`;
let servidor;
async function aguardarServidor() {
  for (let i=0; i<40; i++) {
    if (servidor.exitCode != null) throw new Error(`Servidor encerrou: ${servidor.exitCode}`);
    try { return await fetch(`${BASE}/health`); }
    catch { await new Promise(resolve => setTimeout(resolve, 100)); }
  }
  throw new Error('Servidor não inicializou');
}

test('smoke HTTP: site, health, proteção de rotas e entradas inválidas', async () => {
  servidor = spawn(process.execPath, ['server.mjs'], {
    cwd: fileURLToPath(new URL('..', import.meta.url)),
    env: { ...process.env, PORT: String(PORT) }, stdio: 'ignore'
  });
  try {
    let resp = await aguardarServidor();
    assert.equal(resp.status, 200);
    assert.equal((await resp.json()).projeto, 'Cloud Feedbacks');
    resp = await fetch(BASE+'/'); assert.equal(resp.status, 200);
    assert.match(await resp.text(), /Cloud Feedbacks/);
    resp = await fetch(BASE+'/app.js'); assert.equal(resp.status, 200);
    resp = await fetch(BASE+'/ui.js'); assert.equal(resp.status, 200);
    assert.equal(resp.headers.get('x-frame-options'),'DENY');
    resp = await fetch(BASE+'/api/config'); assert.equal(resp.status, 503);
    resp = await fetch(BASE+'/api/feedback', { method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({texto:'teste'}) });
    assert.equal(resp.status, 401);
    resp = await fetch(BASE+'/api/meus-feedbacks'); assert.equal(resp.status, 401);
    resp = await fetch(BASE+'/api/feedback'); assert.equal(resp.status, 405);
    resp = await fetch(BASE+'/api/feedback', {method:'POST',headers:{'Content-Type':'application/json'},body:'{ inválido' });
    assert.equal(resp.status, 400);
    resp = await fetch(BASE+'/api/feedback', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({texto:'x'.repeat(20000)})});
    assert.equal(resp.status, 413);
    resp = await fetch(BASE+'/.env'); assert.equal(resp.status, 403);
    resp = await fetch(BASE+'/api/nao-existe'); assert.equal(resp.status, 404);
  } finally {
    servidor.kill('SIGTERM');
    await new Promise(resolve=>servidor.once('exit',resolve));
  }
});
