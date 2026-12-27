# PolyCoast: guia para trabalhar em paralelo

Demo WebGL2 com three.js 0.186.1; a costa da cena se chama Enseada. `ebooks/` e `imagens/` são só leitura. `fonte/` é o código, `pronto/` é gerado: nunca edite `pronto/`.

## Quem mexe em quê
Um agente por linha, cada um na própria cópia (git worktree). Os arquivos não se repetem, então a junção não dá conflito.

| Agente | Parte | Arquivos em `fonte/` |
|---|---|---|
| `agua` | Mar, ondas, espuma, cáusticas, reflexo da água, vida marinha, barcos, spray da arrebentação. | `mundo/mar.js`, `mundo/espectro.js`, `mundo/ondas-praia.js`, `mundo/vida-mar.js`, `mundo/veleiros.js`, `mundo/gaivotas.js`, `mundo/particulas/mar.js`, `imagem/ondas-mar.js` |
| `ceu-e-ar` | Céu, nuvens, sol, raios de luz, neblina, clima, chuva caindo, relâmpago. | `ceu/`, `clima.js`, `imagem/ar.js`, `mundo/particulas/chuva.js`, `mundo/particulas/ar.js` |
| `vegetacao` | Grama, palmeiras, árvores, pedras, macaco, lagarto. | `mundo/grama.js`, `mundo/vegetacao.js`, `mundo/macaco.js`, `mundo/lagarto.js` |
| `pista-e-carro` | Carro, cockpit, física da corrida, poeira, freada, escapamento, confete, asfalto molhado, postes. | `carro/`, `camera/cockpit.js`, `camera/perseguicao.js`, `mundo/carros.js`, `mundo/corrida.js`, `mundo/objetos-pista.js`, `mundo/postes.js`, `mundo/particulas/pista.js`, `imagem/reflexo-asfalto.js` |
| `costa-e-construcoes` | Relevo, casas, hotel, arquibancada, roda-gigante, túnel, materiais das superfícies. | `mundo/terreno.js`, `mundo/construcoes.js`, `mundo/marcos.js`, `mundo/pecas.js`, `mundo/material-cena.js` |
| `lente` | Exposição, cor, nitidez, foco, borrão, brilho, antisserrilhado, sombras de contato, capacete e viseira. | `imagem/final.js`, `imagem/cor.js`, `imagem/capacete.js`, `imagem/viseira.js`, `imagem/foco-borrao.js`, `imagem/brilho-exposicao.js`, `imagem/antisserrilhado.js`, `imagem/oclusao.js`, `imagem/copia.js` |
| `apresentacao` | Roteiro das cenas, textos, música, menu, botões, tela inicial. | `apresentacao/`, `interface/`, `tecnicas.js`, `index.html` |

Só o coordenador edita: `nucleo/`, `main.js`, `laco.js`, `quadro.js`, `camera/cameras.js`, `mundo/index.js`, `mundo/detalhes.js`, `mundo/particulas/index.js`, `ferramentas/`, `testes/`.
Uma mudança que atinge duas partes vira duas tarefas em sequência, não uma tarefa dividida.

## Fluxo do coordenador
1. `npm install`, projeto limpo e commitado. `python3 testes/igual.py base` grava a referência.
2. Faça antes, sozinho, o que for comum: técnica nova em `tecnicas.js`, uniforme novo em `nucleo/uniformes.js`. Commit.
3. Lance os agentes ao mesmo tempo.
4. Junte um de cada vez. A cada junção: `npm run verifica` e `python3 testes/igual.py`, olhando `testes/.igual/diferencas.jpg`.
5. `npm run montar`. Grave uma nova `base`.

A referência fica em `testes/.igual/`, não vai para o git e é achada sozinha pelas cópias em `.claude/worktrees/`. Para testar a cópia de um agente a partir da raiz: `python3 testes/igual.py --pasta CAMINHO/fonte`.

## Como as partes conversam
- **`Q`** (`nucleo/estado.js`): o que muda durante o quadro e é lido por mais de um arquivo. O comentário diz quem manda no campo.
- **`E`** (mesmo arquivo): o que o usuário escolheu (câmera, chuva, comparação). **`est`**: técnica ligada ou não.
- **`U`** (`nucleo/uniformes.js`): uniformes comuns a todos os shaders. **`F`**: interruptores. No shader, a técnica `abc` é `f_abc`.
- **`M`** (`mundo/`): cada `criarX(M)` lê o que precisa e devolve com `Object.assign(M, ...)`. `npm run verifica` acusa pedido que ninguém entrega.
- A ordem das funções em `mundo/index.js` define sorteios e ordem de desenho. Objeto novo que usa `M.R` (sorteio) muda tudo o que vem depois: use `rng(semente)` próprio.
- Nomes curtos nos shaders: `v` posição na tela, `P` ponto no mundo, `N` normal, `uT` tempo, `uK` carros (posição, velocidade, lado, ativo), `mapa()` altura do chão, `h31()` sorteio.

## Receitas
- **Partícula nova**: item em `mundo/particulas/{ar,pista,mar,chuva}.js`. `ordem` é a posição de desenho e não se repete; há folga de 10 em 10.
- **Cena nova**: item em `apresentacao/cenas.js`, com `mus`.
- **Técnica nova**: linha em `tecnicas.js` e `mix(antes, depois, f_abc)` no shader.
- **Cuidado com `.replace`** em `ceu/ceu.js`, `mundo/grama.js` e `mundo/vegetacao.js`: eles procuram um trecho exato de shader. Mudou o trecho, mude a busca.

## Regras do projeto
- Visual facetado, estilo Virtua Racing. Luz, água, plantas e carro realistas dentro dele.
- Meta de 60 fps sem perder qualidade. Nada de baixar resolução para ganhar tempo. O teste roda sem placa de vídeo: fps só se mede no navegador de verdade.
- Nada pisca, treme ou surge do nada.
- Efeito crível vale mais que efeito forte. Olhe a imagem antes de entregar.
- Textos em português, curtos.
