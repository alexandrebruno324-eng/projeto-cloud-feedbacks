import { readdir } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
const root = fileURLToPath(new URL('..', import.meta.url));
const files = ['server.mjs'];
for (const dir of ['api', 'lib', 'public', 'scripts', 'test']) {
  for (const file of await readdir(join(root, dir))) {
    if (/\.(mjs|js)$/.test(file)) files.push(join(dir, file));
  }
}
for (const file of files) {
  const result = spawnSync(process.execPath, ['--check', join(root, file)], { stdio: 'inherit' });
  if (result.status !== 0) process.exit(1);
}
console.log(`Sintaxe válida em ${files.length} arquivos JavaScript.`);
