// Pega em segundos os erros que o navegador só mostraria na hora do clique.
// nome não declarado, importação sobrando, `ordem` repetida, contrato de M furado.
import fs from 'node:fs';
import path from 'node:path';
import * as acorn from 'acorn';
import * as scope from 'eslint-scope';
const raiz = process.argv[2] || 'fonte', erros = [];
const lista = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => { const p = path.join(d, e.name); return e.isDirectory() ? (['lib', 'a'].includes(e.name) ? [] : lista(p)) : p.endsWith('.js') ? [p] : []; });
const dado = new Set(['cena', 'fixo', 'mundo', 'mundoProps', 'uGr', 'V', 'R', 'add']), pedido = [], ordens = new Map(), exporta = {}, importa = [];
for (const f of lista(raiz)) {
  const s = fs.readFileSync(f, 'utf8'), erro = (n, m) => erros.push(`${f}:${n.loc.start.line} ${m}`);
  let ast; try { ast = acorn.parse(s, { ecmaVersion: 2022, sourceType: 'module', locations: true, ranges: true }); } catch (e) { erros.push(`${f} ${e.message}`); continue; }
  const sm = scope.analyze(ast, { ecmaVersion: 2022, sourceType: 'module' });
  for (const r of sm.globalScope.through) if (!(r.identifier.name in globalThis) && !NAV().has(r.identifier.name)) erro(r.identifier, `"${r.identifier.name}" não foi declarado nem importado`);
  for (const v of sm.globalScope.childScopes[0].variables) if (v.defs[0]?.type === 'ImportBinding' && !v.references.length) erro(v.defs[0].name, `importação "${v.name}" sobrando`);
  const ex = (exporta[path.normalize(f)] = new Set());
  for (const n of ast.body) {
    if (n.type === 'ImportDeclaration' && n.source.value.startsWith('.')) importa.push([f, n]);
    if (n.type === 'ExportNamedDeclaration') { n.specifiers.forEach(e => ex.add(e.exported.name)); const d = n.declaration; if (d?.id) ex.add(d.id.name); d?.declarations?.forEach(x => x.id.name && ex.add(x.id.name)); }
    if (n.type === 'ExportAllDeclaration') ex.add('*');
  }
  const pai = new Map();
  const v = (n, p) => {
    if (!n || typeof n.type !== 'string') return;
    pai.set(n, p);
    if (n.type === 'Property' && n.key.name === 'ordem' && n.value.type === 'Literal') { if (ordens.has(n.value.value)) erro(n, `ordem ${n.value.value} já usada em ${ordens.get(n.value.value)}`); ordens.set(n.value.value, f); }
    for (const k in n) { if (k === 'loc' || k === 'range') continue; const x = n[k]; Array.isArray(x) ? x.forEach(y => v(y, n)) : x && typeof x === 'object' && v(x, n); }
  };
  v(ast, null);
  // M: a prancheta de mundo/. Só vale o parâmetro M das funções criarX
  for (const sc of sm.scopes) if (sc.type === 'function' && /^(criar|montar)/.test(sc.block.id?.name || '')) for (const va of sc.variables) if (va.name === 'M') for (const r of va.references) {
    const id = r.identifier, p = pai.get(id), pede = (n, no) => pedido.push([n, () => erro(no, `M.${n} não é entregue por nenhum módulo`)]);
    if (p.type === 'CallExpression' && p.callee.property?.name === 'assign' && p.arguments[0] === id) p.arguments[1].properties.forEach(q => dado.add(q.key.name));
    else if (p.type === 'VariableDeclarator' && p.id.type === 'ObjectPattern') p.id.properties.forEach(q => pede(q.key.name, q));
    else if (p.type === 'MemberExpression' && p.object === id && !p.computed) { const g = pai.get(p); g.type === 'AssignmentExpression' && g.left === p ? dado.add(p.property.name) : pede(p.property.name, p); }
  }
}
for (const [f, n] of importa) { const de = exporta[path.normalize(path.join(path.dirname(f), n.source.value))]; if (!de) erros.push(`${f}:${n.loc.start.line} arquivo ${n.source.value} não existe`); else if (!de.has('*')) n.specifiers.forEach(e => e.imported && !de.has(e.imported.name) && erros.push(`${f}:${n.loc.start.line} ${n.source.value} não exporta "${e.imported.name}"`)); }
for (const [n, falha] of pedido) if (!dado.has(n)) falha();
function NAV() { return (NAV.s ||= new Set('window document addEventListener removeEventListener requestAnimationFrame cancelAnimationFrame devicePixelRatio matchMedia innerWidth innerHeight location Image createImageBitmap WebGL2RenderingContext AudioContext webkitAudioContext OfflineAudioContext localStorage HTMLElement self undefined'.split(' '))); }
console.log(erros.length ? erros.join('\n') + `\n${erros.length} problema(s)` : `verifica: ${Object.keys(exporta).length} arquivos sem problema`); process.exit(erros.length ? 1 : 0);
