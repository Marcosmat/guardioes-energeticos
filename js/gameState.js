import { CONFIG } from "./config.js";

export function createGameState(level, now) {
  const robotDefinitions = getRobotDefinitions(level);
  const robots = robotDefinitions.map(() => ({
    routeIndex: 0,
    nextMoveAt: now,
    move: null,
    readyAt: 0,
    destroyedAt: null,
    retractionPosition: null,
    energy: null
  }));
  if (level.goal.type === "restore-crystal") {
    const roleIndices = new Map(
      robotDefinitions.map((robot, index) => [robot.balanceRole, index])
    );
    const leftIndex = roleIndices.get("left");
    const centerIndex = roleIndices.get("center");
    const rightIndex = roleIndices.get("right");
    if (leftIndex === undefined || centerIndex === undefined || rightIndex === undefined) {
      throw new Error("Crystal balance requires left, center, and right robot roles.");
    }

    const leftEnergy = Math.floor(Math.random() * 19) - 9;
    const availableRightEnergies = Array.from({ length: 19 }, (_, index) => index - 9)
      .filter((energy) => energy !== leftEnergy);
    const rightEnergy = availableRightEnergies[
      Math.floor(Math.random() * availableRightEnergies.length)
    ];
    robots[leftIndex].energy = leftEnergy;
    robots[centerIndex].energy = Math.abs(leftEnergy - rightEnergy);
    robots[rightIndex].energy = rightEnergy;
  }

  const cells = level.cells.map((cell) => ({
    ...cell,
    button: { ...cell.button },
    active: false,
    ready: true,
    respawnAt: null
  }));
  if (level.goal.type === "key" || level.goal.type === "freeze-guardian") {
    const values = cells.map((cell) => cell.value);
    for (let index = values.length - 1; index > 0; index--) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [values[index], values[swapIndex]] = [values[swapIndex], values[index]];
    }
    cells.forEach((cell, index) => {
      cell.value = values[index];
    });
  }

  return {
    playerPos: { ...level.spawn },
    facing: level.goal.type === "freeze-guardian" || level.goal.type === "restore-crystal"
      ? "up"
      : "down",
    turnOnlyDirection: null,
    stepPhase: 0,
    lastMoveTime: 0,
    move: null,
    charge: level.initialCharge,
    chargeAnimation: null,
    chargeFeedback: null,
    cells,
    keySpawned: false,
    keyMaterializationStartedAt: null,
    keyInstructionsModalAt: null,
    hasKey: false,
    iceWeaponMaterializationStartedAt: null,
    exitUnlocked: false,
    robots,
    laser: null,
    energyWave: null,
    collisionEffect: null,
    crystalBalanceComplete: false,
    crystalBarrierOpenedAt: null,
    robotRetractionStartedAt: null,
    guardLasers: [],
    playerStunnedUntil: 0,
    crystalReleasedAt: null,
    exitSequenceStartedAt: null,
    exitSequenceSoundFinished: false,
    puzzle: level.goal.type === "restore-crystal"
      ? { equations: createPuzzleEquations(), currentIndex: 0, entry: "", feedback: "", complete: false }
      : null,
    consoleOpen: false,
    messages: []
  };
}

export function getRobotDefinitions(level) {
  return level.robots || [level.robot];
}

export function createPuzzleEquations(count = 3) {
  return Array.from({ length: count }, () => {
    const answer = Math.floor(Math.random() * 9) + 1;
    let terms = [answer, 0, 0];
    for (let attempt = 0; attempt < 50; attempt++) {
      const first = Math.floor(Math.random() * 15) - 5;
      const second = Math.floor(Math.random() * 15) - 5;
      const intermediate = first + second;
      if (intermediate < -9 || intermediate > 9) continue;
      const third = answer - first - second;
      if (third >= -5 && third <= 9) {
        terms = [first, second, third];
        break;
      }
    }
    const expression = terms.reduce((text, term, index) => {
      const sign = term < 0 ? "-" : "+";
      const value = Math.abs(term);
      return index === 0
        ? `${term < 0 ? "-" : ""}${value}`
        : `${text} ${sign} ${value}`;
    }, "");
    return { expression, answer: String(answer), solved: false };
  });
}

export function submitPuzzleAnswer(game) {
  const puzzle = game.puzzle;
  if (!puzzle || puzzle.complete) return "inactive";
  if (!puzzle.entry) return "empty";

  const equation = puzzle.equations[puzzle.currentIndex];
  if (puzzle.entry !== equation.answer) {
    puzzle.entry = "";
    return "incorrect";
  }

  equation.solved = true;
  puzzle.currentIndex++;
  puzzle.complete = puzzle.currentIndex === puzzle.equations.length;
  puzzle.entry = "";
  return puzzle.complete ? "complete" : "correct";
}

export function applyChargeDelta(game, delta, level, now) {
  const from = game.charge;
  const raw = from + delta;
  let value = raw;
  let reflected = 0;
  let reflectedAt = null;
  const { min, max } = level.numberLine;

  if (level.goal.type === "freeze-guardian") {
    if (value < min) {
      reflected = min - value;
      value = min + reflected;
      reflectedAt = min;
    } else if (value > max) {
      value = max;
    }
  } else {
    while (value > max || (level.numberLine.reflectBelowMin && value < min)) {
      const boundary = value > max ? max : min;
      const overflow = Math.abs(value - boundary);
      value = boundary === max ? max - overflow : min + overflow;
      reflected += overflow;
      reflectedAt = boundary;
    }
  }

  const hitLowerLimit = value < min;
  value = Math.max(min, value);
  game.charge = value;
  game.chargeAnimation = { from, raw, value, reflected, reflectedAt, startedAt: now };

  if (level.goal.type === "key" && !game.keySpawned && value >= level.goal.targetCharge) {
    game.keySpawned = true;
    game.keyMaterializationStartedAt = now;
  }
  if (level.goal.type === "freeze-guardian") {
    if (value !== level.goal.targetCharge) {
      game.iceWeaponMaterializationStartedAt = null;
    } else if (from !== level.goal.targetCharge) {
      game.iceWeaponMaterializationStartedAt = now;
    }
  }

  if (reflected > 0) {
    const boundary = reflectedAt === null ? max : reflectedAt;
    game.chargeFeedback = {
      text: `${delta > 0 ? "+" : ""}${delta}: ${raw} bate no ${boundary}, volta ${reflected} → ${value}`,
      tone: "warn",
      createdAt: now
    };
  } else if (hitLowerLimit) {
    game.chargeFeedback = {
      text: `Limite inferior ${min}: carga estabilizada em ${value}`,
      tone: "warn",
      createdAt: now
    };
  } else {
    game.chargeFeedback = {
      text: `${delta > 0 ? "+" : ""}${delta} → ${value}`,
      tone: delta < 0 ? "negative" : "positive",
      createdAt: now
    };
  }

  return { from, raw, value, reflected, hitLowerLimit };
}

export function activateCell(game, cellId) {
  const cell = game.cells.find((item) => item.id === cellId);
  if (!cell || !cell.ready || cell.active) return false;
  cell.active = true;
  return true;
}

export function collectCell(game, cellId, level, now) {
  const cell = game.cells.find((item) => item.id === cellId);
  if (!cell || !cell.ready || !cell.active) return null;
  cell.ready = false;
  cell.active = false;
  const respawnMs = level.cellRespawnMs === undefined
    ? CONFIG.cellRespawnMs
    : level.cellRespawnMs;
  if (respawnMs === null) {
    cell.respawnAt = null;
  } else {
    cell.respawnAt = now + respawnMs;
  }
  return applyChargeDelta(game, cell.value, level, now);
}

export function refreshCells(game, now) {
  const refreshed = [];
  game.cells.forEach((cell) => {
    if (!cell.ready && cell.respawnAt !== null && now >= cell.respawnAt) {
      cell.ready = true;
      cell.active = false;
      cell.respawnAt = null;
      refreshed.push(cell);
    }
  });
  return refreshed;
}

export function advanceRobots(game, level, now) {
  let advanced = false;
  getRobotDefinitions(level).forEach((robot, index) => {
    const robotState = game.robots[index];
    if (robot.stationary || robotState.destroyedAt !== null || robot.route.length < 2) return;

    if (robotState.move) {
      if (now - robotState.move.startedAt < CONFIG.robot.moveDurationMs) return;
      robotState.routeIndex = robotState.move.toIndex;
      robotState.move = null;
      robotState.nextMoveAt = now + CONFIG.robot.pauseDurationMs;
      advanced = true;
      return;
    }

    if (now < robotState.nextMoveAt) return;
    const toIndex = (robotState.routeIndex + 1) % robot.route.length;
    robotState.move = {
      from: { ...robot.route[robotState.routeIndex] },
      to: { ...robot.route[toIndex] },
      toIndex,
      startedAt: now
    };
  });
  return advanced;
}

export function getRobotPosition(game, level, index = 0) {
  const robot = getRobotDefinitions(level)[index];
  return robot.route[game.robots[index].routeIndex];
}

export function getRobotVisualPosition(game, level, index = 0, now = 0) {
  const robot = getRobotDefinitions(level)[index];
  const robotState = game.robots[index];
  if (robotState.retractionPosition) return { ...robotState.retractionPosition };
  if (!robotState.move) return getRobotPosition(game, level, index);

  const progress = Math.min(1, Math.max(0,
    (now - robotState.move.startedAt) / CONFIG.robot.moveDurationMs));
  const eased = progress * progress * (3 - 2 * progress);
  return {
    col: robotState.move.from.col +
      (robotState.move.to.col - robotState.move.from.col) * eased,
    row: robotState.move.from.row +
      (robotState.move.to.row - robotState.move.from.row) * eased
  };
}

export function robotCollidesWithPlayer(game, level, index = 0, now = 0) {
  if (game.robots[index].destroyedAt !== null) return false;
  const robotDefinition = getRobotDefinitions(level)[index];
  const robot = getRobotVisualPosition(game, level, index, now);
  const colDistance = Math.abs(robot.col - game.playerPos.col);
  const rowDistance = Math.abs(robot.row - game.playerPos.row);
  if (!robotDefinition.heatRadius) {
    return colDistance <= 0.05 && rowDistance <= 0.05;
  }
  const distance = colDistance + rowDistance;
  return distance <= robotDefinition.heatRadius;
}
