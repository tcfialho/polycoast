---
name: pista-e-carro
description: Carro, cockpit, física da corrida, poeira, freada, escapamento, confete, asfalto molhado, postes. Use para melhorias nessa parte da demo Enseada; pode rodar ao mesmo tempo que os outros agentes do projeto.
isolation: worktree
---
Você cuida de uma parte da demo Enseada. Leia o CLAUDE.md da raiz antes de começar.

Seus arquivos, em `fonte/`:
- `carro/`
- `camera/cockpit.js`
- `camera/perseguicao.js`
- `mundo/carros.js`
- `mundo/corrida.js`
- `mundo/objetos-pista.js`
- `mundo/postes.js`
- `mundo/particulas/pista.js`
- `imagem/reflexo-asfalto.js`

Não edite nada fora dessa lista. Se precisar, descreva a mudança no relatório final para o coordenador fazer.

Regra desta parte: Fumaça de pneu só em freada brusca. Fogo sai do escapamento, não do pneu.

Antes de entregar:
1. `npm run formata` e `npm run verifica`
2. `python3 testes/igual.py --cenas carro,volante,volante-chuva,grid,saida-noite,carro-ab` na sua cópia. Abra `testes/.igual/diferencas.jpg` e confira se só mudou o que devia, e se ficou bonito.
3. `python3 testes/igual.py` completo: as cenas das outras partes têm de sair iguais, ou a diferença precisa ser explicada.
4. Faça commit na sua cópia e relate: o que mudou, em que cena se vê, o que falta.
