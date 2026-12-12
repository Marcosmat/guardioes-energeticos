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
      summary: "SOME EXATAMENTE 10 PONTOS NA BARRA",
      steps: [
        "Aperte o botão vermelho (letra \"E\" ou botão \"Ação\") para liberar uma energia;",
        "Junte energias que resultam no valor de soma 10;",
        "Uma chave será materializada ao alcançar o valor, pegue-a;",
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
    name: "Fase 2: Câmara Criogênica",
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
      title: "Missão 2: Congelamento",
      summary: "ENCONTRE UMA COMBINAÇÃO QUE LEVE A BARRA EXATAMENTE A -10",
      steps: [
        "Acione os botões e combine cápsulas com valores negativos;",
        "Cada cápsula recarrega 30 segundos após a captura;",
        "Se passar de -10, a temperatura rebate na extremidade da barra;",
        "Os robôs móveis aquecem ao encostar; o guardião emite um campo de calor;",
        "Com -10 exatos, mantenha distância do guardião, mire nele e pressione E ou Ação."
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
      "     #.#     ",
      "    #.B.#    ",
      "   #.....#   ",
      "  #.......#  ",
      " #.........# ",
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
      summary: "RESOLVA AS TRÊS EQUAÇÕES E LIBERE O CRISTAL GEMINI",
      steps: [
        "Desvie dos robôs sentinelas e de seus feixes de laser;",
        "Aproxime-se da bancada junto ao cristal e pressione E ou Ação;",
        "Resolva as três equações usando o teclado numérico da bancada;",
        "Com todos os dígitos liberados, pressione E ou Ação para resgatar o cristal."
      ]
    },
    cells: [],
    crystal: { col: 6, row: 0 },
    bench: { col: 6, row: 2 },
    robots: [
      {
        id: "sentinel-left",
        kind: "laser-guard",
        value: 0,
        facing: "right",
        laserRange: 8,
        stationary: true,
        route: [{ col: 3, row: 5 }]
      },
      {
        id: "sentinel-right",
        kind: "laser-guard",
        value: 0,
        facing: "left",
        laserRange: 8,
        stationary: true,
        route: [{ col: 9, row: 5 }]
      },
      {
        id: "sentinel-center",
        kind: "laser-guard",
        value: 0,
        facing: "down",
        laserRange: 8,
        stationary: true,
        route: [{ col: 6, row: 3 }]
      }
    ]
  }
];
