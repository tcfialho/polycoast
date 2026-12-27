// Deixa todo o código no mesmo formato, para dois agentes não brigarem por espaço em branco.
// npm run formata            formata fonte/ inteira
// node ferramentas/formata.mjs fonte/ceu/ceu.js   só os arquivos citados
// Quebra o GLSL dentro dos textos entre crases: uma instrução por linha, blocos curtos inteiros.
import fs from 'node:fs'; import * as acorn from 'acorn'; import * as prettier from 'prettier';
const LARG = 130; const todos = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? (['lib', 'a'].includes(e.name) ? [] : todos(d + '/' + e.name)) : e.name.endsWith('.js') ? [d + '/' + e.name] : []);
const arqs = process.argv.length > 2 ? process.argv.slice(2) : todos('fonte');
const eGlsl = t => (t.match(/;/g) || []).length > 1 && /\b(float|vec[234]|uniform|gl_|mat[34])\b/.test(t);
function fmt(txt, base) { // txt: texto cru com expressões já trocadas por \u0001n\u0002
  const out = []; let nv = 0, i = 0; const ind = () => ' '.repeat(base + 2 * Math.max(nv, 0));
  let at = ''; const solta = () => { const t = at.replace(/\s+/g, ' ').trim(); if (t) out.push(ind() + t); at = ''; };
  while (i < txt.length) { const c = txt[i];
    if (c === '/' && txt[i + 1] === '/') { const j = txt.indexOf('\n', i), k = j < 0 ? txt.length : j; const seq = at.trim(); if (seq) { at += ' ' + txt.slice(i, k); solta(); } else { at = txt.slice(i, k); solta(); } i = k; continue; }
    if (c === '#' && !at.trim()) { let j = i; while (j < txt.length && txt[j] !== '\n' && !(txt[j] === '\\' && txt[j + 1] === 'n')) j++; const esc = txt[j] === '\\'; out.push(txt.slice(i, j).trimEnd()); i = j + (esc ? 2 : 1); at = ''; continue; }
    if (c === '\\' && txt[i + 1] === 'n') { at += '\n'; i += 2; continue; }
    if (c === '(' || c === '[') { let p = 0, j = i; do { if ('(['.includes(txt[j])) p++; if (')]'.includes(txt[j])) p--; j++; } while (p && j < txt.length); if (p) return null; at += txt.slice(i, j); i = j; continue; }
    if (c === ';') { let j = i + 1; const m = /^[ \t]*(\/\/[^\n]*)/.exec(txt.slice(j)); at += ';'; if (m) { at += ' ' + m[1]; j += m[0].length; } solta(); i = j; continue; }
    if (c === '{') { let p = 0, j = i, com = false; do { if (txt[j] === '{') p++; if (txt[j] === '}') p--; if (txt.startsWith('//', j) || txt[j] === '#') com = true; j++; } while (p && j < txt.length);
      if (!p && !com) { const b = (at + txt.slice(i, j)).replace(/\s+/g, ' ').trim(); if (ind().length + b.length <= LARG) { at = b; i = j; const m = /^\s*(;|else\b)/.exec(txt.slice(i)); if (m && m[1] === ';') { at += ';'; i += m[0].length; } solta(); continue; } }
      at += '{'; solta(); nv++; i++; continue; }
    if (c === '}') { solta(); nv--; const m = /^}\s*;/.exec(txt.slice(i)); at = m ? '};' : '}'; solta(); i += m ? m[0].length : 1; continue; }
    at += c; i++; }
  solta(); return out.join('\n'); }
for (const f of arqs) { let s = await prettier.format(fs.readFileSync(f, 'utf8'), { parser: 'babel', printWidth: 130, singleQuote: true, arrowParens: 'avoid', objectWrap: 'collapse' });
  const ast = acorn.parse(s, { ecmaVersion: 2022, sourceType: 'module', locations: true }); const eds = [];
  (function v(n) { if (!n || typeof n.type !== 'string') return;
    let ini, fim, partes, exprs = []; if (n.type === 'TemplateLiteral') { [ini, fim] = [n.start + 1, n.end - 1]; exprs = n.expressions; partes = n.quasis.map(q => s.slice(q.start, q.end)); } else if (n.type === 'Literal' && typeof n.value === 'string' && n.value.length > 110 && !/[`\\$]/.test(n.raw)) { [ini, fim] = [n.start + 1, n.end - 1]; partes = [n.value]; }
    if (partes && eGlsl(partes.join('0'))) { const ex = exprs.map((e, k) => { const a = n.quasis[k].end, b = n.quasis[k + 1].start; return s.slice(a, b); }); let t = partes[0]; ex.forEach((e, k) => t += `\u0001${k}\u0002` + partes[k + 1]);
      if (fim - ini > 110) { const lin = s.slice(s.lastIndexOf('\n', n.start) + 1, n.start), base = /^\s*/.exec(lin)[0].length + 2; let r = fmt(t, base); if (r) { r = r.replace(/\u0001(\d+)\u0002/g, (_, k) => ex[k]); eds.push([n.start, n.end, '`\n' + r + '\n' + ' '.repeat(base - 2) + '`']); return; } } }
    for (const k in n) { if (k === 'loc') continue; const x = n[k]; Array.isArray(x) ? x.forEach(v) : x && typeof x === 'object' && v(x); } })(ast);
  for (const [a, b, t] of eds.sort((x, y) => y[0] - x[0])) s = s.slice(0, a) + t + s.slice(b); fs.writeFileSync(f, s); }
