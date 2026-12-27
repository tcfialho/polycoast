// Gera a pasta pronto/ a partir de fonte/. Uso: npm install (uma vez) e depois npm run montar
// node montar.mjs [fonte] [pronto]
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
const F = process.argv[2] || 'fonte', P = process.argv[3] || 'pronto';
fs.rmSync(P, { recursive: true, force: true });
fs.cpSync(F + '/a', P + '/a', { recursive: true });
const plugin = { name: 'enseada', setup(b) {
  b.onResolve({ filter: /^three$/ }, () => ({ path: path.resolve(F, 'lib/three.module.js') }));
  b.onResolve({ filter: /^three\/addons\// }, a => ({ path: path.resolve(F, 'lib', a.path.slice(13)) }));
  // o recuo dos shaders é só para leitura: sai do arquivo final
  b.onLoad({ filter: /\.js$/ }, a => a.path.includes(path.sep + 'lib' + path.sep) ? null : { contents: fs.readFileSync(a.path, 'utf8').replace(/\n[ \t]+/g, '\n'), loader: 'js' });
} };
await build({ entryPoints: [F + '/main.js'], bundle: true, minify: true, format: 'esm', target: 'es2022', outfile: P + '/app.js', plugins: [plugin] });
const h = fs.readFileSync(F + '/index.html', 'utf8').replace(/<script type="importmap">[\s\S]*?<\/script>/, '');
const tam = f => fs.statSync(P + '/a/' + f).size, A = fs.readdirSync(P + '/a').sort((x, y) => tam(y) - tam(x));
const pre = '<link rel="modulepreload" href="app.js">' + A.map(f => `<link rel="preload" as="fetch" crossorigin href="a/${f}">`).join('');
if (!h.includes('src="main.js"')) throw new Error('index.html sem src="main.js"');
fs.writeFileSync(P + '/index.html', h.replace('src="main.js"', 'src="app.js"').replace('</head>', () => pre + '</head>'));
console.log(P + '/ gerada');
