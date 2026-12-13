# Guardiões Energéticos

## Documento pedagógico, técnico e de autoria assistida por inteligência artificial

**Produto:** jogo educacional digital em HTML5 Canvas  
**Tema matemático:** adição e subtração com números inteiros  
**Público previsto:** estudantes do Ensino Fundamental I, em contexto de apresentação, prática e mediação com foco entre os anos iniciais  
**Finalidade:** apoiar a construção de sentido para números positivos e negativos, operação com variações, zero, diferença e igualdade  

---

## 1. Síntese executiva

**Guardiões Energéticos** é um jogo de exploração em que o jogador recupera o Cristal Gemini em uma fortaleza controlada por robôs. O objetivo narrativo — restaurar a energia da Terra — é concretizado por ações matemáticas: acumular carga, alcançar uma temperatura negativa, comparar temperaturas laterais e resolver expressões para liberar o cristal.

Sob o olhar pedagógico, o jogo começa pela manipulação concreta e avança para relações mais abstratas. Sob o olhar técnico, a interface é implementada em HTML, CSS e JavaScript modular, com HTML5 Canvas para o cenário, os personagens e o feedback visual.

O projeto é adequado como recurso de investigação e apoio à aprendizagem, mas não substitui a explicação do professor nem garante a formalização das regras operatórias. Isso é especialmente importante porque números inteiros com operações formais são geralmente aprofundados em etapas posteriores do Ensino Fundamental. A BNCC estabelece a necessidade de resolver e elaborar problemas com adição e subtração, propriedades das operações e o uso de diferentes procedimentos; essas habilidades podem ser relacionadas ao jogo sem declarar que ele sozinho cobre todo o currículo. [1]

## 2. Mapeamento geral do jogo

| Elemento | Descrição |
|---|---|
| Gênero | Exploração, aventura educativa e resolução de problemas |
| Jogador | Um agente selecionável entre Caio, Luna, Davi e Bia |
| Ambiente | Fortaleza tecnológica dividida em três camadas |
| Objetivo narrativo | Recuperar o Cristal Gemini e restabelecer a energia |
| Objetivo matemático | Operar com positivos e negativos para formar cargas, temperaturas, diferenças e igualdades |
| Plataforma | Navegador de internet |
| Controles | Teclado, clique e controles por toque |
| Estrutura | Tela inicial, enredo, seleção de agente, fases e tela de vitória |

As telas e informações principais estão organizadas em [index.html](index.html), enquanto o painel visual, os personagens e os objetos são manipulados pelo JavaScript.

## 3. Enredo e propósito

No futuro, robôs controlados por inteligência artificial tomaram o Cristal Gemini, a principal fonte de energia da Terra. As cidades ficaram sem eletricidade e o jogador foi recrutado como agente para atravessar as três camadas da fortaleza, cumprir missões matemáticas e recuperar o cristal.

O enredo cumpre quatro funções pedagógicas:

1. fornece um objetivo claro que justifica o esforço do jogador;
2. atribui significado concreto à carga, ao frio, ao calor e ao equilíbrio;
3. organiza a progressão das fases em uma missão coerente;
4. cria uma finalidade de conclusão que reconhece a aplicação das habilidades.

A seleção de agentes não altera estatisticamente a resolução matemática; ela oferece identificação, representação e pertencimento. Os quatro agentes apresentam nomes, funções e retratos próprios em [characters.js](js/characters.js).

## 4. Objetivos educacionais

### 4.1 Objetivo geral

Desenvolver a compreensão inicial de adição e subtração com números inteiros por meio da manipulação de quantidades, da observação de mudanças na reta numérica e da resolução de situações-problema integradas à jogabilidade.

### 4.2 Objetivos específicos

Ao jogar com mediação adequada, espera-se que o estudante:

- compreenda que adicionar parcelas altera o estado atual de uma carga ou temperatura;
- reconheça números negativos em contextos de diminuição e frio;
- associe zero à neutralidade, ao ponto central e à diferença nula;
- combine valores positivos para atingir uma meta;
- adicione valores negativos para alcançar uma temperatura;
- identifique a diferença entre dois valores;
- compreenda que `A = B` representa uma situação de equilíbrio;
- realize adições e subtrações simples de cálculo mental;
- planeje combinações em vez de agir por tentativa aleatória;
- interprete feedbacks numéricos e revise sua estratégia após um erro.

## 5. Progressão pedagógica por fases

### 5.1 Fase 1 — Estação de Energia

**Metas configuradas:** carga inicial `0`, reta de `-3` a `10` e objetivo `10`.

**Atividade matemática:**

- o jogador ativa células com valores positivos;
- coleta `+3`, `+5`, `+1`, `+2` ou `+5`;
- acumula os valores na barra superior;
- pode sofrer uma variação `-2` ao entrar em contato com o robô;
- precisa planejar combinações cuja carga final seja exatamente `10`;
- recebe uma chave quando alcança a meta e sai pela porta.

**Aprendizagem principal:** associação entre acumulação e adição, uso da reta numérica, reconhecimento do deslocamento negativo e busca de parcelas que formem um total.

**Conteúdos emergentes:** soma de inteiros positivos, zero como referência, limite inferior, diferença entre estado atual e meta.

**Evidência de aprendizagem:** formar `10`, fazer surgir a chave, coletá-la e desbloquear a saída.

A configuração da fase está em [levels.js](js/levels.js:1).

### 5.2 Fase 2 — Sala de resfriamento

**Metas configuradas:** temperatura inicial `0`, reta de `-10` a `10`, objetivo `-10`.

**Atividade matemática:**

- o jogador coleta cápsulas com valores negativos;
- robôs móveis aquecem a arma em `+1` ou `+2`;
- o campo térmico do guardião exige evitar aproximação;
- o jogador precisa alcançar exatamente `-10`;
- dispara ao atingir o guardião e a temperatura retorna a zero.

**Aprendizagem principal:** adição de números negativos, direção oposta na reta, controle de uma meta negativa e retorno ao zero.

**Conteúdos emergentes:** soma de números negativos, diferença entre estado atual e objetivo, efeito contrário de negativo e positivo.

**Evidência de aprendizagem:** posicionar-se corretamente, alcançar `-10`, disparar e congelar o guardião.

A configuração da fase está em [levels.js](js/levels.js:83).

### 5.3 Fase 3 — Câmara do Cristal

**Metas configuradas:** dois robôs laterais recebem temperaturas aleatórias entre `-9` e `9`, sem serem iguais entre si; o robô central recebe o módulo da diferença.

**Atividade matemática:**

- o jogador observa os valores da extremidade esquerda e da extremidade direita;
- uma onda de radiação soma `+1` a uma extremidade selecionada;
- o robô central recalcula `|esquerda - direita|`;
- a barreira permanece fechada até que a diferença seja zero;
- após o equilíbrio, o jogador acessa o painel e resolve três expressões;
- cada expressão produz um dígito da senha do cristal.

**Aprendizagem principal:** relação entre diferença e distância, comparação de valores, igualdade como equilíbrio e cálculo com três termos.

**Conteúdos emergentes:** módulo da diferença, sinal positivo e negativo, operação sucessiva, resolução controlada por tentativa e verificação.

**Evidência de aprendizagem:** igualar as duas temperaturas, abrir a barreira, acertar os três dígitos e ativar o teletransporte.

A geração dos robôs e das expressões está em [gameState.js](js/gameState.js:15) e [gameState.js](js/gameState.js:92).

## 6. Relação progressiva entre as fases

| Fase | Forma inicial do conhecimento | Habilidade construída | Nível de abstração |
|---|---|---|---|
| 1 | Energia acumulada | Combinar valores para uma soma | Concreto-visual |
| 2 | Temperatura negativa | Somar negativos e controlar uma meta | Semiconcreto |
| 3 | Diferença e expressão | Comparar, equalizar e resolver expressões | Mais abstrato |

Essa progressão permite que o aluno veja o que ocorre antes de traduzir o conteúdo em símbolos. Ela não substitui a formalização da operação, mas cria situações que podem ser usadas pelo professor para introduzir linguagem como parcela, soma, diferença, oposto e sinal.

## 7. Mecânica matemática integrada

### 7.1 Adição

Na coleção de energia e cápsulas, o `delta` positivo ou negativo é somado à carga atual:

```text
estado novo = estado anterior + valor coletado
```

A implementação realiza essa operação em `applyChargeDelta` em [gameState.js](js/gameState.js:138). O resultado é mostrado na barra e no feedback textual.

### 7.2 Subtração

A subtração não é formalizada em uma expressão do tipo `a - b`. Ela aparece por variações negativas, retirada de temperatura e comparação de estados. Essa escolha cria sentido contextual, mas exige mediação: o professor deve relacionar o movimento para a esquerda, a perda de carga e o uso do sinal `-` à operação de subtração.

### 7.3 Reta numérica

A barra superior funciona como uma reta numérica visível. Seus limites, o zero destacado e o deslocamento do ponteiro oferecem apoio para:

- reconhecer negativos e positivos;
- identificar o sentido de aumento e diminuição;
- localizar o estado atual;
- comparar estado atual e objetivo;
- perceber zero como referência.

A barra é desenhada em [renderer.js](js/renderer.js:2053).

### 7.4 Diferença

Na Fase 3, o robô central mostra:

```text
diferença = |valor esquerdo - valor direito|
```

Quando os valores laterais são iguais, a diferença é zero e a barreira se abre.

### 7.5 Igualdade

A igualdade surge como condição do jogo. Não é apresentada apenas como símbolo:

- carga igual a `10`;
- temperatura igual a `-10`;
- diferença lateral igual a `0`;
- expressão igual a um dígito da senha.

## 8. Feedback e aprendizagem por tentativa

O jogo fornece feedback de várias formas:

- ponteiro e carga atual na reta numérica;
- mudança de cor positiva, negativa ou neutra;
- mensagens como `APROXIME-SE`, `CÁPSULA ESGOTADA`, `EQUILÍBRIO!` e `DÍGITO INCORRETO`;
- objetos que aparecem ou saem da tela;
- barreiras que se abrem;
- sons de sucesso e erro;
- animação da carga entre o valor anterior e o novo valor.

O feedback permite percepção imediata do resultado e revisão da próxima ação. Entretanto, o feedback não explica pedagogicamente todas as causas do erro. Por exemplo, ele não ensina o aluno a decompor `10` ou a calcular mentalmente a expressão; por isso, uma intervenção docente ou um modo de dicas deve acompanhar o recurso.

## 9. Uso por um professor

### Antes de jogar

- retome a ideia de deslocamento na reta numérica;
- diferencie número negativo como representação contextual e operação formal de sinais;
- pergunte o que acontece ao somar ou remover um valor;
- explique que a barra mostra o estado atual e não representa apenas uma pontuação.

### Durante o jogo

- peça ao aluno que diga qual é o estado atual antes de agir;
- solicite uma estimativa do próximo valor;
- peça justificativa antes da coleta ou disparo;
- incentive registros em forma de desenho ou expressão;
- observe as estratégias usadas em vez de apenas contar acertos.

### Depois de jogar

- registre os resultados encontrados;
- transforme a missão em expressões matemáticas;
- compare diferentes soluções para alcançar `10` ou `-10`;
- peça ao aluno que explique por que a diferença zero representa equilíbrio;
- formalize gradualmente termos como soma, parcela, oposto, diferença e igualdade.

## 10. Avaliação da aprendizagem

### Evidências observáveis

O aluno pode concluir o jogo sem explicar a operação utilizada, por isso a conclusão não deve ser tratada como avaliação isolada. O professor pode observar:

- antecipação do novo valor antes da ação;
- escolha deliberada de cápsulas;
- correção após feedback negativo;
- comparação entre resultados laterais;
- utilização de contagem ou decomposição;
- justificativa verbal;
- registro escrito das operações.

### Instrumentos sugeridos

1. folha de previsões antes de coletar cada valor;
2. tabela com estado anterior, operação e estado novo;
3. desenhos da reta numérica;
4. explicação oral da diferença entre os robôs;
5. problema final escrito com os três termos da expressão;
6. registro da estratégia vencedora em cada fase.

## 11. Arquitetura técnica

### 11.1 Tecnologias

- HTML5 para estrutura e acessibilidade básica;
- CSS para identidade visual, responsividade e controles;
- JavaScript moderno com módulos ES;
- HTML5 Canvas para o mapa, os personagens e os efeitos;
- API Web Audio para sons;
- controles de teclado, ponteiros e toque;
- recursos de imagem JPEG/PNG.

Não há dependências externas, framework ou gerenciador de pacotes identificado no projeto.

### 11.2 Organização dos arquivos

| Arquivo/pasta | Responsabilidade |
|---|---|
| [index.html](index.html) | Telas, HUD, painel do cristal e controles |
| [style.css](css/style.css) | Aparência, responsividade e estados visuais |
| [main.js](js/main.js) | Fluxo das telas, ciclo de jogo e integração |
| [levels.js](js/levels.js) | Dados das fases, mapas, metas e robôs |
| [gameState.js](js/gameState.js) | Estado matemático e regras das operações |
| [renderer.js](js/renderer.js) | Desenho do jogo e feedback visual |
| [input.js](js/input.js) | Teclado, clique e toque |
| [config.js](js/config.js) | Paleta, tempos e parâmetros compartilhados |
| [characters.js](js/characters.js) | Dados dos agentes |
| [assetsLoader.js](js/assetsLoader.js) | Carregamento de imagens e som |
| [README.md](README.md) | Orientação geral do projeto |
| [assets/](assets/) | Artes e recursos visuais |

### 11.3 Estrutura dos dados das fases

Cada fase é representada por um objeto que pode conter mapa, posição inicial, saída, limite da reta, carga inicial, meta, células, chave e robôs. A separação entre dados e regras permite ampliar o jogo sem reescrever toda a lógica.

Exemplo conceitual:

```text
fase
├── nome e mapa
├── posição inicial e saída
├── limite mínimo e máximo
├── carga inicial
├── meta
├── células ou cápsulas
└── robôs e condições de vitória
```

### 11.4 Estado matemático

O estado principal guarda carga, células coletadas, chave, desbloqueio da saída, diferenças dos robôs, equações e conclusão da missão. Essa separação está em [gameState.js](js/gameState.js).

### 11.5 Interface responsiva

O projeto adapta o Canvas a telas menores e oferece controles por toque. Em paisagens estreitas, há câmera acompanhando o personagem e minimapa. Essas decisões reduzem a dependência exclusiva de teclado e ampliam o uso em tablets.

### 11.6 Execução

Para o uso atual, abra `index.html` em navegador compatível com módulos JavaScript ou execute a pasta por um servidor local. Não há script de instalação. O Canvas utiliza recursos locais e dimensões de tela responsivas.

## 12. Ferramentas de desenvolvimento

Ferramentas observadas ou compatíveis com o projeto:

- VS Code como ambiente de edição;
- navegador moderno para execução e testes;
- DevTools do navegador para inspeção de JavaScript, Canvas, console e responsividade;
- HTML5 Canvas para renderização;
- JavaScript sem framework;
- CSS sem biblioteca externa;
- áudio e imagens locais;
- IA generativa como apoio de programação, documentação, revisão pedagógica e arte.

O projeto não contém arquivos de configuração de npm, build ou testes automatizados. Essa ausência facilita a execução direta, mas dificulta verificar mudanças por meio de testes repetíveis.

## 13. Apoio de inteligência artificial na criação

### 13.1 Transparência necessária

O código e as imagens disponíveis não registram prompts, conversas ou metadados suficientes para provar quais ferramentas criaram cada recurso. Por isso, esta seção distingue contribuições declaradas de evidências verificáveis:

- existem textos e imagens consistentes com apoio de ferramentas generativas;
- não há registro técnico que confirme o modelo usado em cada imagem;
- não há registro que confira a autoria integral de trechos específicos;
- toda saída de IA precisa ser revisada por autor humano antes da publicação.

### 13.2 Google Gemini

O **Gemini** pode ter sido usado, em um fluxo real de produção, para:

- gerar ou revisar conceitos visuais;
- criar cenas de apoio, personagens ou o Cristal Gemini;
- sugerir prompts para imagem;
- organizar o enredo;
- propor variações pedagógicas e desafios.

O uso de imagens produzidas por IA exige revisão humana de direitos, semelhança, legibilidade, adequação infantil e consistência visual. No documento de entrega, recomenda-se acrescentar prompts, data, versão do modelo e revisão aplicada.

Referência oficial do produto: Google, “Gemini”. [2]

### 13.3 GitHub Copilot ou Microsoft Copilot

O **Copilot** pode apoiar:

- criação e adaptação de componentes HTML e CSS;
- sugestão de funções JavaScript;
- modularização de estados e fases;
- busca de erros;
- testes de casos matemáticos;
- documentação técnica.

Neste projeto, o modelo atual não é suficiente para assumir autoria de uma decisão pedagógica. A validação da soma, dos limites e das recompensas depende de testes humanos e de critérios documentados.

Referência oficial do produto: Microsoft, “Microsoft Copilot”. [3]

### 13.4 ChatGPT ou GPT

O **GPT/ChatGPT** pode apoiar:

- concepção do enredo;
- descrição dos objetivos;
- geração de textos curtos para interface;
- sugestões de fases;
- revisão da progressão;
- elaboração de questões avaliativas;
- análise crítica de riscos pedagógicos.

O uso requer revisão factual e técnica, pois um modelo pode gerar regras incorretas ou pressupor que uma operação é formalmente equivalente a outra. Neste jogo, por exemplo, a regra especial de reflexão da reta não representa a operação comum de adição.

Referência oficial do modelo: OpenAI, “GPT-4”. [4]

### 13.5 Recomendação de registro de autoria

Cada imagem ou trecho assistido por IA deve ser registrado em tabela semelhante a:

| Artefato | Ferramenta | Tipo de apoio | Prompt ou instrução | Revisão humana | Resultado |
|---|---|---|---|---:|---|
| Cena do Cristal | Gemini / ferramenta registrada | Geração de imagem | Registrar | Aprovação, alteração ou descarte | Arquivo final |
| Personagens | Gemini/Copilot/GPT, conforme uso real | Conceito ou revisão | Registrar | Aprovação e ajustes | Arquivo final |
| Código das fases | Copilot/ChatGPT | Sugestão ou revisão | Registrar | Testes e alterações | Arquivo final |
| Documento | Copilot/ChatGPT | Estrutura e redação | Registrar | Validação pedagógica | Versão aprovada |

Não se deve afirmar a participação de uma ferramenta sem evidência. Essa tabela pode ser preenchida pelo(s) autor(es) reais do projeto.

## 14. Criação e uso de imagens

O projeto utiliza imagens de história, retratos e elementos gráficos locais. Os recursos encontrados incluem:

- [cristal-gemini.png](assets/story/cristal-gemini.png): introdução da ameaça aos robôs;
- [img_missions.jpeg](assets/story/img_missions.jpeg): apresentação das três camadas;
- [cristalRecuperado.png](assets/story/cristalRecuperado.png): conclusão da missão;
- retratos de Caio, Luna, Davi e Bia.

Recomendações de documentação:

- registrar a ferramenta de geração;
- registrar se houve edição posterior em software gráfico;
- confirmar licença, permissões e direitos de uso;
- evitar nomes ou semelhantes a pessoas reais sem consentimento;
- manter contraste, legenda e descrição alternativa;
- testar legibilidade em dispositivos pequenos;
- não associar premiação ou eficiência a gênero, aparência ou idade.

## 15. Acessibilidade

Elementos já presentes:

- atributos `aria-label` em controles;
- controles por toque;
- foco em botões;
- mensagens em regiões com `aria-live`;
- imagens com texto alternativo;
- contraste visual em elementos principais;
- redimensionamento da interface.

Elementos recomendados:

- instrução por áudio opcional;
- modo sem som;
- opção de texto ampliado;
- modo de alto contraste;
- indicação sonora diferente de símbolos e cores;
- pausa e tempo sem punição;
- versão de exercícios em papel vinculada às fases;
- suporte a leitores de tela em toda a jornada.

## 16. Pontos fortes

- integração real entre matemática e ação;
- progressão em complexidade;
- feedback imediato;
- uso de contexto e enredo;
- números negativos representados além de uma folha de exercícios;
- tela de zero e diferença bem visualizadas;
- arquitetura separada por dados e estado;
- execução simples em navegador;
- possibilidade de uso em computador e dispositivo móvel.

## 17. Limitações críticas

1. A subtração formal não é apresentada claramente.
2. O jogo não explica regras gerais como sinais opostos ou soma de negativos.
3. A reflexão acima de `10` e abaixo de `-10` é uma convenção da mecânica e não uma propriedade da operação usual.
4. As fases dependem de recursos de apoio ao professor para formalização.
5. Não há trilha completa de registro individual dos resultados.
6. Não há testes automatizados registrados.
7. Não há registro formal de prompts e de autoria assistida por IA.
8. O nível aleatório pode gerar dificuldade variável.
9. Personagens e imagens dependem de arquivos externos não incluídos em algumas referências de sprite.

## 18. Recomendações de evolução

### Pedagógicas

- adicionar explicações curtas após três tentativas;
- incluir decomposição e registros das parcelas;
- mostrar expressões correspondentes a cada ação;
- permitir que o aluno escolha o nível de apoio da reta;
- incluir situações de adição de negativos e positivos;
- criar uma fase intermediária de formalização;
- criar relatório de acertos, erros e tempo.

### Técnicas

- adicionar testes unitários para somas, limites e diferença;
- validar o mapa e as posições das fases;
- adicionar manifesto ou catálogo de recursos com licença;
- corrigir referências ausentes de sprites;
- implementar persistência opcional;
- separar configuração visual de regras matemáticas;
- registrar metadados de uso de IA e alterações humanas;
- incluir modo de acessibilidade ampliado.

## 19. Conclusão

**Guardiões Energéticos** tem potencial pedagógico porque transforma operações em eventos observáveis: acumular carga, resfriar uma arma, equalizar robôs e libertar um cristal. A progressão faz sentido, pois começa em quantidade positiva, avança para negativos e culmina em diferença, igualdade e expressões.

Como recurso de Ensino Fundamental I, o jogo é mais seguro quando utilizado com acompanhamento de um adulto ou professor. Ele oferece descoberta e motivação, mas não substitui explicação, formalização e registro. Sob o olhar do desenvolvimento, o projeto possui arquitetura clara e leve, com separação entre fases, estado e renderização; seu principal caminho de melhoria é documentar testes, autoria assistida por IA, acessibilidade e formalização matemática.

## 20. Referências e links oficiais

[1] BRASIL. **Ministério da Educação. Base Nacional Comum Curricular: Educação Infantil e Ensino Fundamental.** Brasília: MEC, 2018. Disponível em: https://basenacionalcomum.mec.gov.br/

**Relação usada neste documento:** habilidades de resolução de problemas com adição e subtração, propriedades das operações e cálculo por diferentes procedimentos.

[2] GOOGLE. **Gemini.** Página oficial do produto. Disponível em: https://gemini.google.com/

[3] MICROSOFT. **Microsoft Copilot.** Página oficial do produto. Disponível em: https://copilot.microsoft.com/

[4] OPENAI. **GPT-4: Our most advanced system.** Publicação oficial, 2023. Disponível em: https://openai.com/index/gpt-4/

[5] MOZILLA. **Canvas API.** Documentação oficial para HTML5 Canvas. Disponível em: https://developer.mozilla.org/docs/Web/API/Canvas_API

[6] MOZILLA. **JavaScript modules.** Documentação oficial. Disponível em: https://developer.mozilla.org/docs/Web/JavaScript/Guide/Modules

---

**Nota de responsabilidade:** as referências a Gemini, Copilot e GPT nesta análise devem ser confirmadas pelo(s) autor(es) reais com prompts, registros de conversa e históricos de edição antes de serem apresentadas como autoria documental. O documento foi elaborado com base no código e nos recursos atualmente presentes na pasta do projeto.
