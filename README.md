# Guardiões Energéticos

Documentação ampliada: [Documento pedagógico e técnico](DOCUMENTO_PEDAGOGICO_TECNICO.md).

Jogo educacional em HTML5 Canvas e JavaScript, com pixel art. Para executar, abra `index.html` em um navegador.

## Organização

- `js/config.js`: paleta, tempos, recursos e configurações visuais compartilhadas.
- `js/levels.js`: dados das fases, incluindo mapa, posições, valores das células, meta, chave, saída e rota do robô.
- `js/gameState.js`: estado matemático, coleta de energia, limites e regras do robô.
- `js/renderer.js`: desenho do cenário, HUD, personagens, itens e telas.
- `js/input.js`: teclado, mouse e controles por toque.
- `js/main.js`: ciclo do jogo, fluxo de telas e conexão entre estado, entrada e renderização.
- `js/characters.js` e `js/assetsLoader.js`: personagens e carregamento de recursos com fallbacks.
- `assets/portraits/`: retratos pixel art exibidos apenas na seleção de agentes; os sprites de jogo continuam separados.

Em telas estreitas ou com ponteiro de toque, a câmera acompanha o personagem e o minimapa mantém a orientação geral. O tamanho do canvas é recalculado ao redimensionar ou girar a tela, preserva a proporção e reserva espaço para HUD e instruções. O zoom da câmera e o tamanho do minimapa são ajustáveis em `js/config.js`.

O início agora segue telas curtas: nome do jogo e botão **INICIAR**, enredo dividido em partes com a imagem do Cristal Gemini, objetivos e regras, seleção de um personagem por vez com setas, e então a fase. Em telas de toque, os controles direcionais e o botão de ação ficam em uma faixa própria abaixo do cenário, sem cobrir o personagem nem o mapa.

## Como adicionar uma fase

1. Acrescente um objeto a `LEVELS` em `js/levels.js`; mantenha `id` único.
2. Defina `cols` e `rows` de acordo com o tamanho de cada linha em `map`. Use `#` para paredes, `.` para piso, `+` para salas de energia e `D` para a saída.
3. Configure `spawn`, `initialCharge`, `numberLine`, `exit`, `cells`, `key` e `robot`. As coordenadas são índices de coluna e linha, começando em zero.
4. Confira se botões, células, chave, saída e rota do robô ficam em áreas acessíveis e se a meta pode ser atingida com as operações disponíveis.
5. Reutilize a lógica e o renderer existentes; altere `js/config.js` apenas para ajustes compartilhados entre fases.

O fluxo atual inicia a primeira fase da lista. A seleção/continuação entre fases ainda precisa ser implementada quando as próximas fases forem criadas.

## Escopo pedagógico atual

A Fase 1 apresenta somas com células positivas, subtração por contato com o robô (`-2`), uma reta numérica de `-3` a `10` e uma meta configurável. O limite superior usa uma regra especial de reflexão: o excesso em `10` retorna pela reta; portanto, essa regra deve ser explicada como uma mecânica do jogo, não como a operação usual de adição de inteiros.

O tema está representado, mas o conteúdo ainda é parcial: há uma única fase, um único valor de subtração no robô e não há uma sequência de exercícios ou explicações guiadas para praticar diferentes combinações de inteiros.

## Créditos e colaborações

- **Marcos Vinicius** — Vibe coder; implementação e integração do jogo.
- **Sterphane, Grazielle e Juliana** — colaboração na idealização das fases e na correspondência com o tema.
- **Assistente Copilot (Copilot SDK no VS Code)** — apoio no desenvolvimento e na documentação.
- **Google Gemini** — colaboração no desenvolvimento do projeto.
- **ChatGPT (OpenAI)** — geração das imagens dos personagens.

Mais detalhes sobre a autoria e o uso de IA estão no [documento pedagógico e técnico](DOCUMENTO_PEDAGOGICO_TECNICO.md#13-colaboração-e-apoio-de-inteligência-artificial).
