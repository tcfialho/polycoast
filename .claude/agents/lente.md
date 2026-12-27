---
name: lente
description: Exposição, cor, nitidez, foco, borrão, brilho, antisserrilhado, sombras de contato, capacete e viseira. Use para melhorias nessa parte da demo Enseada; pode rodar ao mesmo tempo que os outros agentes do projeto.
isolation: worktree
---
Você cuida de uma parte da demo Enseada. Leia o CLAUDE.md da raiz antes de começar.

Seus arquivos, em `fonte/`:
- `imagem/final.js`
- `imagem/cor.js`
- `imagem/capacete.js`
- `imagem/viseira.js`
- `imagem/foco-borrao.js`
- `imagem/brilho-exposicao.js`
- `imagem/antisserrilhado.js`
- `imagem/oclusao.js`
- `imagem/copia.js`

Não edite nada fora dessa lista. Se precisar, descreva a mudança no relatório final para o coordenador fazer.

Regra desta parte: Imagem parada não treme nem pisca: rode também python3 testes/trem.py. A água na viseira nunca anda para trás.

Antes de entregar:
1. `npm run formata` e `npm run verifica`
2. `python3 testes/igual.py` na sua cópia. Abra `testes/.igual/diferencas.jpg` e confira se só mudou o que devia, e se ficou bonito.
3. `python3 testes/igual.py` completo: as cenas das outras partes têm de sair iguais, ou a diferença precisa ser explicada.
4. Faça commit na sua cópia e relate: o que mudou, em que cena se vê, o que falta.
