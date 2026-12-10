import { mkdir, readFile, writeFile } from 'node:fs/promises';

const files = [
  'layout.html', 'index.html', 'catalogo.html', 'descargas.html',
  'novedades.html', 'guias.html', 'desarrollo.html', 'soporte.html',
  'styles.css', 'productos.js', 'catalogo.js', 'patrocinio.js', 'descargas.js'
];
const entries = await Promise.all(files.map(async name => [name, await readFile('web/' + name, 'utf8')]));
const handler = await readFile('worker/index.js', 'utf8');
await mkdir('dist/server', { recursive: true });
await writeFile('dist/server/index.js', 'const assets = ' + JSON.stringify(Object.fromEntries(entries)) + ';\n' + handler);
