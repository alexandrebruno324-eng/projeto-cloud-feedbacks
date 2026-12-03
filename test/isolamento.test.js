import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { POLITICA_FEEDBACK, POLITICA_HISTORICO } from '../lib/limites.js';

test('histórico e análise usam controles de cota independentes', () => {
  assert.equal(POLITICA_FEEDBACK.colecao, 'limites_feedback');
  assert.equal(POLITICA_HISTORICO.colecao, 'limites_historico');
  assert.notEqual(POLITICA_FEEDBACK.colecao, POLITICA_HISTORICO.colecao);
});

test('índice versionado atende à consulta acadêmica ordenada', async () => {
  const arquivo = JSON.parse(await readFile(new URL('../firestore.indexes.json', import.meta.url), 'utf8'));
  assert.ok(arquivo.indexes.some(i => i.collectionGroup === 'feedbacks'
    && i.queryScope === 'COLLECTION'
    && i.fields.some(f => f.fieldPath === 'uid' && f.order === 'ASCENDING')
    && i.fields.some(f => f.fieldPath === 'criadoEm' && f.order === 'DESCENDING')));
});
