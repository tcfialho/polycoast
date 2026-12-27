# PolyCoast

Uma costa em polígonos, no espírito dos jogos de corrida dos anos 90, com luz, água e clima de hoje. Este repositório reúne a **tech demo** que roda no navegador e os **seis cadernos** que explicam cada técnica.

![Enseada de dia](imagens/demo-enseada.jpg)

| | | |
|---|---|---|
| ![Carro à tarde](imagens/demo-carro.jpg) | ![Estrada à noite](imagens/demo-estrada-noite.jpg) | ![Bosque contra o sol](imagens/demo-bosque.jpg) |

**Atalhos:** [rodar a demo](#rodar-a-demo) · [cadernos](#cadernos) · [código](#onde-está-cada-coisa-fonte) · [vários agentes ao mesmo tempo](#vários-agentes-ao-mesmo-tempo) · [guia do projeto](CLAUDE.md)

## Rodar a demo
Não precisa instalar nada além do Node 18 ou do Python 3:

    node servir.mjs fonte 8081       # com Node
    python3 servir.py fonte 8081     # com Python

Abra http://localhost:8081 em Chrome, Edge ou Firefox, com aceleração de vídeo ligada. "Assistir" toca a apresentação com música. "Explorar" libera câmeras, hora do dia, chuva e o menu com as 101 técnicas, cada uma com antes e depois.

A página não abre com dois cliques, porque o navegador bloqueia módulos em `file://`.

## Cadernos

| [![Fachada em velocidade](imagens/Fachada-Velocidade.jpg)](ebooks/Fachada-Velocidade.pdf) | [![Água em movimento](imagens/Agua-Movimento.jpg)](ebooks/Agua-Movimento.pdf) | [![Acabamento de câmera](imagens/Camera-Acabamento.jpg)](ebooks/Camera-Acabamento.pdf) | [![Partículas de ambiente](imagens/Particulas-Ambiente.jpg)](ebooks/Particulas-Ambiente.pdf) | [![Chão vivo](imagens/Chao-Vivo.jpg)](ebooks/Chao-Vivo.pdf) | [![Céu e chuva](imagens/Ceu-Chuva.jpg)](ebooks/Ceu-Chuva.pdf) |
|---|---|---|---|---|---|

| Nº | Caderno | Assunto | Técnicas | Páginas | Tamanho |
|---|---|---|---|---|---|
| 02 | [Fachada em velocidade](ebooks/Fachada-Velocidade.pdf) | Do tijolo à silhueta do prédio | 16 | 55 | 10 MB |
| 03 | [Água em movimento](ebooks/Agua-Movimento.pdf) | O mar visto do carro e do alto | 22 | 70 | 22 MB |
| 04 | [Acabamento de câmera](ebooks/Camera-Acabamento.pdf) | A imagem depois do render | 28 | 83 | 17 MB |
| 05 | [Partículas de ambiente](ebooks/Particulas-Ambiente.pdf) | Poeira, folhas, faíscas, chuva e luz | 30 | 87 | 18 MB |
| 06 | [Chão vivo](ebooks/Chao-Vivo.pdf) | Terra, grama, flores, pneus e cones | 22 | 67 | 22 MB |
| 07 | [Céu e chuva](ebooks/Ceu-Chuva.pdf) | Do azul do meio-dia à tempestade | 30 | 85 | 19 MB |

## Editar
1. `npm install` (uma vez)
2. `npm run editar` abre `fonte/` em http://localhost:8081. Mudou um arquivo, recarregue a página.
3. `npm run verifica` aponta nome errado ou ligação quebrada em segundos. `npm run formata` arruma o formato.
4. `npm run montar` gera `pronto/`, a versão enxuta para hospedar. Ela não vai para o git.

A única coisa buscada na internet é a fonte Archivo; sem rede, entra uma fonte do sistema.

## Onde está cada coisa (`fonte/`)
| Pasta | O que tem |
|---|---|
| `mundo/` | Terreno, mar, plantas, casas, bichos, corrida. Partículas em `mundo/particulas/` |
| `carro/` | Modelo por fora, visão do piloto, peças básicas |
| `ceu/` e `clima.js` | Céu, nuvens, sol, chuva e pista molhada |
| `imagem/` | Tudo que acontece depois de desenhar a cena: raios, foco, cor, capacete, viseira |
| `camera/` | Câmeras, cockpit, perseguição |
| `apresentacao/` | `cenas.js` é o roteiro, com câmera, luz, textos e música de cada cena |
| `interface/` | Menu, comparação, teclado, ajuste de desempenho |
| `nucleo/` | Peças comuns a todos |
| `tecnicas.js` | As 101 técnicas do menu |

## Vários agentes ao mesmo tempo
O `CLAUDE.md` divide o projeto em sete partes sem arquivo em comum, e `.claude/agents/` traz um agente pronto para cada uma. Eles trabalham em cópias do git. Antes de começar:

    npm install
    python3 testes/igual.py base

Depois, no Claude Code, peça por exemplo: "use os agentes agua, vegetacao e lente em paralelo para melhorar X, Y e Z".

## Regras de estilo que o projeto segue
- Visual facetado, estilo Virtua Racing. Nunca suavizar terreno, pedras ou montanhas.
- Raios de sol poucos, largos e difusos, barrados pelo relevo e pelas nuvens.
- Fumaça de pneu só em freada brusca.
- Meta de 60 fps sem perder qualidade.

## Testes (opcional)
`python3 testes/igual.py base` grava 16 cenas; `python3 testes/igual.py` diz o que mudou desde então, com antes e depois lado a lado. Os outros tiram fotos avulsas. Precisa de `pip install playwright opencv-python` e `playwright install chromium`. Rode sempre da raiz:

    bash testes/ver.sh "dia+vol:praia;noite+vol+chuva:hotel" 960 540 12 1
    mkdir -p th && python testes/st.py th/s 960 540 .5 12 0,15,20 && python testes/fos.py 3 1

O resultado sai em `th/b.jpg`. Se quiser usar outro navegador, aponte a variável `CHROME` para ele.

## Créditos
Texturas e céus: Poly Haven, CC0. Motor: three.js 0.186.1, licença MIT.
