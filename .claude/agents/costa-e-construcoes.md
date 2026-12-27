---
name: costa-e-construcoes
description: Relevo, casas, hotel, arquibancada, roda-gigante, túnel, materiais das superfícies. Use para melhorias nessa parte da demo Enseada; pode rodar ao mesmo tempo que os outros agentes do projeto.
isolation: worktree
---
Você cuida de uma parte da demo Enseada. Leia o CLAUDE.md da raiz antes de começar.

Seus arquivos, em `fonte/`:
- `mundo/terreno.js`
- `mundo/construcoes.js`
- `mundo/marcos.js`
- `mundo/pecas.js`
- `mundo/material-cena.js`

Não edite nada fora dessa lista. Se precisar, descreva a mudança no relatório final para o coordenador fazer.

Regra desta parte: Estilo Virtua Racing: faces planas à vista. Nunca suavizar terreno nem montanha.

Antes de entregar:
1. `npm run formata` e `npm run verifica`
2. `python3 testes/igual.py --cenas enseada,aerea,hotel,hotel-noite,saida-noite` na sua cópia. Abra `testes/.igual/diferencas.jpg` e confira se só mudou o que devia, e se ficou bonito.
3. `python3 testes/igual.py` completo: as cenas das outras partes têm de sair iguais, ou a diferença precisa ser explicada.
4. Faça commit na sua cópia e relate: o que mudou, em que cena se vê, o que falta.
