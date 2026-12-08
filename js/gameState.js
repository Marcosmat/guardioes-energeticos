import { CONFIG } from "./config.js";

export function createGameState(level, now) {
  return {
    playerPos: { ...level.spawn },
    facing: "down",
    stepPhase: 0,
    lastMoveTime: 0,
    move: null,
    charge: level.initialCharge,
    chargeAnimation: null,
    chargeFeedback: null,
    cells: level.cells.map((cell) => ({
      ...cell,
      button: { ...cell.button },
      active: false,
      ready: true,
      respawnAt: null
    })),
    keySpawned: false,
    hasKey: false,
    robotRouteIndex: 0,
    robotNextMoveAt: now,
    robotMove: null,
    robotReadyAt: 0,
    messages: []
  };
}

export function applyChargeDelta(game, delta, level, now) {
  const from = game.charge;
  const raw = from + delta;
  let value = raw;
  let reflected = 0;
  const { min, max } = level.numberLine;

  while (value > max) {
    const overflow = value - max;
    value = max - overflow;
    reflected += overflow;
  }

  const hitLowerLimit = value < min;
  value = Math.max(min, value);
  game.charge = value;
  game.chargeAnimation = { from, raw, value, reflected, startedAt: now };

  if (!game.keySpawned && value >= level.numberLine.keyUnlockCharge) {
    game.keySpawned = true;
  }

  if (reflected > 0) {
    game.chargeFeedback = {
      text: `${delta > 0 ? "+" : ""}${delta}: ${raw} bate no ${max}, volta ${reflected} → ${value}`,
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
  cell.respawnAt = now + CONFIG.cellRespawnMs;
  return applyChargeDelta(game, cell.value, level, now);
}

export function refreshCells(game, now) {
  const refreshed = [];
  game.cells.forEach((cell) => {
    if (!cell.ready && now >= cell.respawnAt) {
      cell.ready = true;
      cell.active = false;
      cell.respawnAt = null;
      refreshed.push(cell);
    }
  });
  return refreshed;
}

export function advanceRobot(game, level, now) {
  if (game.robotMove) {
    if (now - game.robotMove.startedAt < CONFIG.robot.moveDurationMs) return false;
    game.robotRouteIndex = game.robotMove.toIndex;
    game.robotMove = null;
    game.robotNextMoveAt = now + CONFIG.robot.pauseDurationMs;
    return true;
  }
  if (now < game.robotNextMoveAt) return false;
  const toIndex = (game.robotRouteIndex + 1) % level.robot.route.length;
  game.robotMove = {
    from: { ...level.robot.route[game.robotRouteIndex] },
    to: { ...level.robot.route[toIndex] },
    toIndex,
    startedAt: now
  };
  return false;
}

export function getRobotPosition(game, level) {
  return level.robot.route[game.robotRouteIndex];
}

export function robotCollidesWithPlayer(game, level) {
  const robot = getRobotPosition(game, level);
  return robot.col === game.playerPos.col && robot.row === game.playerPos.row;
}
