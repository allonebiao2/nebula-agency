// Assemble le JavaScript : node construire.mjs
import { build } from 'esbuild'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import fs from 'node:fs';
const ici = path.dirname(fileURLToPath(import.meta.url)), dst = path.join(ici, '../site/assets/js');
const e = ['voyage', 'page', 'conseil', 'photo'].map(n => path.join(ici, 'src', n + '.js')).filter(f => fs.existsSync(f));
const r = await build({ entryPoints: e, bundle: true, format: 'esm', minify: true, target: 'es2022', outdir: dst, metafile: true, logLevel: 'warning', legalComments: 'none' });
for (const [f, o] of Object.entries(r.metafile.outputs)) console.log(path.basename(f), (o.bytes / 1024).toFixed(0), 'Ko');
