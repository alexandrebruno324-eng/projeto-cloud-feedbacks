import test from "node:test";
import assert from "node:assert/strict";
import { validarTexto, validarAnalise, escaparHtml, podeEnviarFeedback } from "../lib/feedback.js";

test("texto vazio ou inválido é recusado", () => {
  assert.ok(validarTexto(123).erro);
  assert.ok(validarTexto("  ").erro);
  assert.ok(validarTexto("x".repeat(2001)).erro);
});
test("texto válido é normalizado", () => assert.equal(validarTexto("  Atendimento ótimo!  ").texto, "Atendimento ótimo!"));
test("IA só pode devolver categorias e sentimentos definidos", () => {
  assert.deepEqual(validarAnalise({ sentimento: "negativo", categoria: "Atendimento" }),
    { sentimento: "negativo", categoria: "Atendimento" });
  assert.throws(() => validarAnalise({ sentimento: "malicioso", categoria: "Atendimento" }));
});
test("conteúdo não confiável é escapado no e-mail", () => {
  assert.equal(escaparHtml('<script>"&'), "&lt;script&gt;&quot;&amp;");
});
test("limite por usuário restringe após cinco chamadas na janela", () => {
  const start = 1000000;
  let estado = { tentativas: 0, inicioJanela: start };
  for (let i=0;i<5;i++) {
    const atual = podeEnviarFeedback(estado, start+i);
    assert.equal(atual.permitido, true);
    estado = atual;
  }
  assert.equal(podeEnviarFeedback(estado, start+10).permitido, false);
  assert.equal(podeEnviarFeedback(estado, start+600000).permitido, true);
});
