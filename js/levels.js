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
    numberLine: { min: -3, max: 10, keyUnlockCharge: 10 },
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
  }
];
