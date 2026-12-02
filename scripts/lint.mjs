import { fileURLToPath } from 'node:url';
import { readFile, readdir } from 'node:fs/promises';
import { join, extname } from 'node:path';
const root = fileURLToPath(new URL('..', import.meta.url));
const dirs = ['api','lib','public','scripts','test'];
const problemas=[];
for (const dir of dirs) {
  for (const file of await readdir(join(root,dir))) {
    if (!['.js','.mjs'].includes(extname(file))) continue;
    const fonte=await readFile(join(root,dir,file),'utf8');
    if (/\beval\s*\(/.test(fonte)) problemas.push(`${dir}/${file}: uso de eval`);
    if (/-----BEGIN (?:RSA )?PRIVATE KEY-----/.test(fonte)) problemas.push(`${dir}/${file}: chave privada aparente`);
    if (/AIza[0-9A-Za-z_-]{30,}/.test(fonte)) problemas.push(`${dir}/${file}: chave Google aparente`);
    if (/\bdebugger\s*;/.test(fonte)) problemas.push(`${dir}/${file}: debugger em código`);
  }
}
if (problemas.length) { console.error(problemas.join('\n'));process.exit(1); }
console.log('Verificação estática básica: sem padrões inseguros identificados.');
