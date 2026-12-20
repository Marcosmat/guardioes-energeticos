export const LEVELS = [
  {
    id: 1,
    name: "Fase 1: Estação de Energia",
    groundType: "tech_rooms",
    cols: 13,
    rows: 10,
    map: [
      "#############",
      "#...#...#...#",
      "#.+.#.+.#.+.#",
      "#...........#",
      "#.+.#.+.#.+.#",
      "#.+.#.+.#.+.#",
      "#...........#",
      "#.+.#.+.#.+.#",
      "#...#...#..D#",
      "#############"
    ],
    spawn: { col: 1, row: 1 },
    initialCharge: 0,
    exit: { col: 11, row: 8 },
    numberLine: { min: -3, max: 10 },
    goal: { type: "key", targetCharge: 10 },
    mission: {
      title: "Missão 1: Infiltração",
      summary: "MOCHILA VAZIA. VOCÊ PRECISA EXATAMENTE DE 10 PONTOS DE ENERGIA PARA TRAZER A CHAVE DE ACESSO E AVANÇAR",
      steps: [
        "Junte energias que resultam no valor de soma 10",
        "Escolha uma energia e aperte 'E' ou o botão 'Ação' sobre o botão ao lado dela. Depois, é só pegá-la!", 
        "Uma chave vai aparecer ao alcançar o valor. Pegue-a",
        "Saia da Camada 1"
      ]
    },
    cells: [
      { id: "cell-a", col: 2, row: 1, value: 3, button: { col: 3, row: 1 } },
      { id: "cell-b", col: 6, row: 1, value: 5, button: { col: 7, row: 1 } },
      { id: "cell-c", col: 10, row: 1, value: 1, button: { col: 9, row: 1 } },
      { id: "cell-d", col: 2, row: 5, value: 2, button: { col: 3, row: 5 } },
      { id: "cell-e", col: 10, row: 5, value: 5, button: { col: 9, row: 5 } }
    ],
    key: { col: 6, row: 7 },
    robot: {
      value: -2,
      route: [
        { col: 1, row: 3 },
        { col: 2, row: 3 },
        { col: 3, row: 3 },
        { col: 4, row: 3 },
        { col: 5, row: 3 },
        { col: 6, row: 3 },
        { col: 7, row: 3 },
        { col: 8, row: 3 },
        { col: 9, row: 3 },
        { col: 10, row: 3 },
        { col: 11, row: 3 },
        { col: 10, row: 3 },
        { col: 9, row: 3 },
        { col: 8, row: 3 },
        { col: 7, row: 3 },
        { col: 6, row: 3 },
        { col: 5, row: 3 },
        { col: 4, row: 3 },
        { col: 3, row: 3 },
        { col: 2, row: 3 }
      ]
    }
  },
  {
    id: 2,
    name: "Fase 2: Sala de resfriamento",
    groundType: "oval_cavern",
    cols: 13,
    rows: 10,
    map: [
      "#############",
      "######.######",
      "###.......###",
      "##...#.#...##",
      "#...........#",
      "#...........#",
      "##...#.#...##",
      "##.........##",
      "###.......###",
      "######.######"
    ],
    spawn: { col: 6, row: 9 },
    initialCharge: 0,
    exit: { col: 6, row: 1 },
    numberLine: { min: -10, max: 10, reflectBelowMin: true },
    goal: { type: "freeze-guardian", targetCharge: -10, guardianId: "guardian" },
    mission: {
      title: "Missão 2: Tiro gelado",
      summary: "Sua arma de laser frio fica pronta com temperatura -10. Junte as cápsulas geladas corretas e neutralize o robô central!",
      steps: [
        "Ao escolher uma cápsula, pressione E/AÇÃO para coletá-la",
        "Os robôs aumentam a temperatura da sua arma",
        "Evite contato com os robôs ou com o campo de calor",
        "Use 'E' ou 'AÇÃO' para atirar na direção do robô central quando a arma ficar pronta",
        "Após atingir o robô central, aguarde os robôs se recolherem e siga para a saída"
      ]

    },
    cells: [
      { id: "gas-a", col: 3, row: 2, value: -1, button: { col: 4, row: 2 } },
      { id: "gas-b", col: 2, row: 5, value: -2, button: { col: 2, row: 6 } },
      { id: "gas-c", col: 9, row: 2, value: -3, button: { col: 8, row: 2 } },
      { id: "gas-d", col: 10, row: 5, value: -4, button: { col: 10, row: 6 } },
      { id: "gas-e", col: 5, row: 8, value: -5, button: { col: 5, row: 7 } },
      { id: "gas-f", col: 3, row: 7, value: -6, button: { col: 4, row: 7 } },
      { id: "gas-g", col: 9, row: 7, value: -7, button: { col: 8, row: 7 } }
    ],
    robots: [
      {
        id: "heater-one",
        kind: "heater",
        value: 1,
        route: [
          { col: 2, row: 4 },
          { col: 2, row: 5 },
          { col: 3, row: 5 },
          { col: 3, row: 4 }
        ]
      },
      {
        id: "heater-two",
        kind: "heater",
        value: 2,
        route: [
          { col: 10, row: 4 },
          { col: 10, row: 5 },
          { col: 9, row: 5 },
          { col: 9, row: 4 }
        ]
      },
      {
        id: "guardian",
        kind: "guardian",
        value: 10,
        heatRadius: 2,
        stationary: true,
        route: [{ col: 6, row: 4 }]
      }
    ]
  },
  {
    id: 3,
    name: "Fase 3: Câmara do Cristal",
    groundType: "hex_lab",
    cols: 13,
    rows: 10,
    map: [
      "      C      ",
      "   #.....#   ",
      "  #...B...#  ",
      "#...........#",
      "#...........#",
      "#...........#",
      "#...........#",
      " #.........# ",
      "  #.......#  ",
      "   ###.###   "
    ],
    spawn: { col: 3, row: 8 },
    initialCharge: 0,
    goal: { type: "restore-crystal" },
    mission: {
      title: "Missão 3: Resgate do Cristal",
      summary: "DESATIVE A BARREIRA DOS ROBÔS PARA ACESSAR O PAINEL DO CRISTAL",
      steps: [
        "Olhe as temperaturas dos robôs das pontas. O robô central mostra a diferença entre elas",
        "A barreira dos robôs funciona quando a temperatura do robô central está acima de zero",
        "Você precisa igualar a temperatura dos robôs das pontas",
        "SUA ARMA DE ONDAS AUMENTA A TEMPERATURA DA COISA QUE ELA ATINGE"
      ]
    },
    cells: [],
    crystal: { col: 6, row: 0 },
    bench: { col: 6, row: 2 },
    robots: [
      {
        id: "sentinel-left",
        balanceRole: "left",
        kind: "laser-guard",
        value: 0,
        firesLasers: false,
        stationary: true,
        route: [{ col: 3, row: 5 }]
      },
      {
        id: "sentinel-right",
        balanceRole: "right",
        kind: "laser-guard",
        value: 0,
        firesLasers: false,
        stationary: true,
        route: [{ col: 9, row: 5 }]
      },
      {
        id: "sentinel-center",
        balanceRole: "center",
        kind: "laser-guard",
        value: 0,
        firesLasers: false,
        stationary: true,
        route: [{ col: 6, row: 4 }]
      }
    ]
  }
];
