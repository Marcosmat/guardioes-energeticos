import { CONFIG } from "./config.js";
import { CHARACTERS } from "./characters.js";
import { LEVELS } from "./levels.js";
import { AssetsLoader } from "./assetsLoader.js";
import { InputHandler } from "./input.js";
import { Renderer } from "./renderer.js";
import {
  activateCell,
  advanceRobot,
  applyChargeDelta,
  collectCell,
  createGameState,
  getRobotPosition,
  refreshCells,
  robotCollidesWithPlayer
} from "./gameState.js";

const canvas = document.getElementById("gameCanvas");
const hudEl = document.getElementById("hud");
const hintEl = document.getElementById("controlsHint");
const appEl = document.querySelector(".app");
const gameLayoutEl = document.querySelector(".game-layout");
const canvasWrapperEl = document.querySelector(".canvas-wrapper");
const touchControlsEl = document.querySelector(".touch-controls");

const assets = new AssetsLoader();
const input = new InputHandler(canvas);
const renderer = new Renderer(canvas, assets);

const state = {
  screen: "TITLE",
  selectedCharIndex: 0,
  currentLevelIndex: 0,
  game: null,
  pendingVictory: false
};

let responsiveLayoutScheduled = false;

function updateResponsiveLayout() {
  const viewport = window.visualViewport;
  const viewportWidth = viewport ? viewport.width : window.innerWidth;
  const viewportHeight = viewport ? viewport.height : window.innerHeight;
  const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
  const touchLayout = coarsePointer || viewportWidth <= 720;
  document.body.classList.toggle("touch-layout", touchLayout);
  document.documentElement.style.setProperty("--viewport-height", `${Math.round(viewportHeight)}px`);

  if (!touchLayout) {
    canvas.style.width = "";
    return;
  }

  const wrapperWidth = canvasWrapperEl.clientWidth;
  if (!wrapperWidth) return;

  const appStyle = window.getComputedStyle(appEl);
  const bodyStyle = window.getComputedStyle(document.body);
  const appPadding = parseFloat(appStyle.paddingTop) + parseFloat(appStyle.paddingBottom);
  const appGap = parseFloat(appStyle.rowGap) || 0;
  const bodyPadding = parseFloat(bodyStyle.paddingTop) + parseFloat(bodyStyle.paddingBottom);
  const controlsVisible = document.body.classList.contains("game-playing");
  const controlsBesideCanvas = controlsVisible &&
    viewportWidth > viewportHeight &&
    viewportHeight <= 700;
  const controlsHeight = controlsVisible && !controlsBesideCanvas
    ? touchControlsEl.getBoundingClientRect().height
    : 0;
  const gameGap = controlsVisible && !controlsBesideCanvas
    ? (parseFloat(window.getComputedStyle(gameLayoutEl).rowGap) || 0)
    : 0;
  const reservedHeight = hudEl.getBoundingClientRect().height +
    hintEl.getBoundingClientRect().height +
    controlsHeight +
    appPadding +
    bodyPadding +
    appGap * 2 +
    gameGap +
    16;
  const availableHeight = Math.max(160, viewportHeight - reservedHeight);
  const aspectRatio = canvas.width / canvas.height;
  const fittedWidth = Math.min(640, wrapperWidth, availableHeight * aspectRatio);
  const widthStyle = `${Math.max(1, Math.floor(fittedWidth))}px`;

  if (canvas.style.width !== widthStyle) canvas.style.width = widthStyle;
}

function scheduleResponsiveLayout() {
  if (responsiveLayoutScheduled) return;
  responsiveLayoutScheduled = true;
  window.requestAnimationFrame(() => {
    responsiveLayoutScheduled = false;
    updateResponsiveLayout();
  });
}

window.addEventListener("resize", scheduleResponsiveLayout);
if (window.visualViewport) window.visualViewport.addEventListener("resize", scheduleResponsiveLayout);
if ("ResizeObserver" in window) {
  const layoutObserver = new ResizeObserver(scheduleResponsiveLayout);
  [appEl, hudEl, canvasWrapperEl, touchControlsEl, hintEl].forEach((element) => {
    layoutObserver.observe(element);
  });
}

function getSelectedCharacter() {
  return CHARACTERS[state.selectedCharIndex] || CHARACTERS[0];
}

function getCurrentLevel() {
  return LEVELS[state.currentLevelIndex] || LEVELS[0];
}

function addMessage(col, row, text, tone, now) {
  state.game.messages.push({ col, row, text, tone, createdAt: now });
}

function startLevel(levelIdx, now = performance.now()) {
  state.currentLevelIndex = levelIdx;
  state.game = createGameState(getCurrentLevel(), now);
  state.pendingVictory = false;
  state.screen = "PLAYING";
  assets.playSound("select");
}

function returnToMenu() {
  state.screen = "TITLE";
  state.pendingVictory = false;
  assets.playSound("select");
}

function updateHud() {
  const char = getSelectedCharacter();
  const muteLabel = assets.muted ? "Som: OFF (M)" : "Som: ON (M)";
  const showTouchControls = state.screen === "PLAYING";
  if (document.body.classList.contains("game-playing") !== showTouchControls) {
    document.body.classList.toggle("game-playing", showTouchControls);
    scheduleResponsiveLayout();
  }

  if (state.screen === "TITLE") {
    hudEl.innerHTML = `
      <span><strong>${CONFIG.gameTitle}</strong></span>
      <span>Equipe: <strong>${char.name}</strong></span>
      <span>${muteLabel}</span>
    `;
    hintEl.textContent =
      `Como jogar: perto do botão, aperte E ou toque em AÇÃO para liberar o raio. Some até ${LEVELS[0].numberLine.keyUnlockCharge}, pegue a chave e evite o robô.`;
    return;
  }

  const level = getCurrentLevel();
  const game = state.game;
  const targetCharge = level.numberLine.keyUnlockCharge;
  const robotPenalty = Math.abs(level.robot.value);
  const keyStatus = game.hasKey
    ? "CHAVE COLETADA"
    : game.keySpawned
      ? "CHAVE LIBERADA"
      : `META: ${targetCharge} PARA LIBERAR A CHAVE`;
  const keyClass = game.hasKey ? "collected" : game.keySpawned ? "available" : "locked";
  hudEl.innerHTML = `
    <span><strong>${level.name}</strong></span>
    <span class="charge-display">MOCHILA: <strong>${game.charge}</strong></span>
    <span class="key-status ${keyClass}">${keyStatus}</span>
    <span class="robot-warning">ROBÔ REMOVE <strong>${level.robot.value}</strong></span>
    <span>Equipe: <strong>${char.name}</strong> • ${muteLabel}</span>
  `;
  hintEl.textContent = state.screen === "WON"
    ? "Fase concluída • R para reiniciar • Esc para voltar ao menu"
    : `Setas/toque: andar • Perto do botão, aperte E ou toque em AÇÃO • O robô tira ${robotPenalty} • Esc: menu • M: som`;
}

function isNear(position, target) {
  return Math.abs(position.col - target.col) + Math.abs(position.row - target.row) <= 1;
}

function activateCellButton(cell, now) {
  const game = state.game;
  if (!cell.ready) {
    const seconds = Math.ceil((cell.respawnAt - now) / 1000);
    addMessage(cell.button.col, cell.button.row, `RECARREGA EM ${seconds}s`, "warn", now);
    return false;
  }
  if (!isNear(game.playerPos, cell.button)) {
    addMessage(cell.button.col, cell.button.row, "APROXIME-SE", "warn", now);
    return false;
  }
  if (!activateCell(game, cell.id)) return false;
  addMessage(cell.button.col, cell.button.row, "CÉLULA LIBERADA", "positive", now);
  assets.playSound("select");
  if (game.playerPos.col === cell.col && game.playerPos.row === cell.row) {
    enterTile(getCurrentLevel(), cell.col, cell.row, now);
  }
  return true;
}

function handleClicks(now) {
  const click = input.consumeClick();
  if (!click) return;

  if (state.screen === "TITLE") {
    const hit = renderer.getHitAt(click.x, click.y);
    if (!hit) return;
    if (hit.id === "select_char") {
      state.selectedCharIndex = hit.index;
      assets.playSound("select");
    } else if (hit.id === "start_game") {
      startLevel(0, now);
    }
    return;
  }

  if (state.screen !== "PLAYING") return;
  const hit = renderer.getHitAt(click.x, click.y);
  if (!hit || hit.id !== "cell_button") return;
  const cell = state.game.cells.find((item) => item.id === hit.cellId);
  if (cell) activateCellButton(cell, now);
}

function updateTitle(now) {
  if (input.wasPressed("ArrowLeft") || input.wasPressed("KeyA")) {
    state.selectedCharIndex = (state.selectedCharIndex - 1 + CHARACTERS.length) % CHARACTERS.length;
    assets.playSound("select");
  }
  if (input.wasPressed("ArrowRight") || input.wasPressed("KeyD")) {
    state.selectedCharIndex = (state.selectedCharIndex + 1) % CHARACTERS.length;
    assets.playSound("select");
  }
  if (input.wasPressed("Enter") || input.wasPressed("Space")) startLevel(0, now);
}

function activateNearbyCell(now) {
  const cell = state.game.cells
    .filter((item) => item.ready && !item.active && isNear(state.game.playerPos, item.button))
    .sort((a, b) => {
      const distanceA = Math.abs(state.game.playerPos.col - a.button.col) +
        Math.abs(state.game.playerPos.row - a.button.row);
      const distanceB = Math.abs(state.game.playerPos.col - b.button.col) +
        Math.abs(state.game.playerPos.row - b.button.row);
      return distanceA - distanceB;
    })[0];
  if (cell) activateCellButton(cell, now);
}

function checkRobotCollision(level, now) {
  const game = state.game;
  if (now < game.robotReadyAt || !robotCollidesWithPlayer(game, level)) return;

  const robotPosition = getRobotPosition(game, level);
  const result = applyChargeDelta(game, level.robot.value, level, now);
  game.robotReadyAt = now + CONFIG.robot.collisionCooldownMs;
  addMessage(robotPosition.col, robotPosition.row, `${level.robot.value}`, "negative", now);
  if (result.hitLowerLimit) {
    game.chargeFeedback.text = `Robô ${level.robot.value}: limite ${level.numberLine.min} → ${game.charge}`;
  }
  assets.playSound("step");
}

function enterTile(level, col, row, now) {
  const game = state.game;
  const cell = game.cells.find((item) => item.col === col && item.row === row);
  if (cell) {
    const result = cell.ready ? collectCell(game, cell.id, level, now) : null;
    if (result) {
      addMessage(col, row, `+${cell.value}`, result.reflected > 0 ? "warn" : "positive", now);
      assets.playSound("select");
      if (game.keySpawned && !game.hasKey) {
        addMessage(level.key.col, level.key.row, "A CHAVE SURGIU!", "warn", now);
      }
    } else if (cell.ready) {
      addMessage(col, row, "ACIONE O BOTÃO", "warn", now);
    } else {
      const seconds = Math.ceil((cell.respawnAt - now) / 1000);
      addMessage(col, row, `RECARREGA EM ${seconds}s`, "warn", now);
    }
  }

  if (game.keySpawned && !game.hasKey && col === level.key.col && row === level.key.row) {
    game.hasKey = true;
    addMessage(col, row, "CHAVE!", "warn", now);
    assets.playSound("select");
  }

  if (col === level.exit.col && row === level.exit.row && game.hasKey) {
    state.pendingVictory = true;
  }
}

function updatePlaying(now) {
  if (input.wasPressed("Escape")) {
    returnToMenu();
    return;
  }
  if (input.wasPressed("KeyR") && state.screen === "WON") {
    startLevel(state.currentLevelIndex, now);
    return;
  }
  if (state.screen !== "PLAYING") return;

  const level = getCurrentLevel();
  const game = state.game;
  refreshCells(game, now).forEach((cell) => {
    addMessage(cell.col, cell.row, "ENERGIA RECARREGADA", "positive", now);
  });
  if (advanceRobot(game, level, now)) checkRobotCollision(level, now);
  checkRobotCollision(level, now);
  if (input.wasPressed("KeyE")) activateNearbyCell(now);

  if (game.move) {
    if (now - game.move.startedAt >= CONFIG.movementDurationMs) {
      game.move = null;
      if (state.pendingVictory) {
        state.pendingVictory = false;
        state.screen = "WON";
      }
    }
    return;
  }

  if (now - game.lastMoveTime < CONFIG.moveCooldownMs) return;

  let dCol = 0;
  let dRow = 0;
  let nextFacing = null;
  if (input.isDown("ArrowLeft") || input.wasPressed("ArrowLeft") ||
      input.isDown("KeyA") || input.wasPressed("KeyA")) {
    dCol = -1;
    nextFacing = "left";
  } else if (input.isDown("ArrowRight") || input.wasPressed("ArrowRight") ||
      input.isDown("KeyD") || input.wasPressed("KeyD")) {
    dCol = 1;
    nextFacing = "right";
  } else if (input.isDown("ArrowUp") || input.wasPressed("ArrowUp") ||
      input.isDown("KeyW") || input.wasPressed("KeyW")) {
    dRow = -1;
    nextFacing = "up";
  } else if (input.isDown("ArrowDown") || input.wasPressed("ArrowDown") ||
      input.isDown("KeyS") || input.wasPressed("KeyS")) {
    dRow = 1;
    nextFacing = "down";
  }
  if (!nextFacing) return;

  game.facing = nextFacing;
  game.lastMoveTime = now;
  const nextCol = game.playerPos.col + dCol;
  const nextRow = game.playerPos.row + dRow;
  if (nextRow < 0 || nextRow >= level.rows || nextCol < 0 || nextCol >= level.cols) return;
  if (level.map[nextRow][nextCol] === "#") return;

  if (nextCol === level.exit.col && nextRow === level.exit.row && !game.hasKey) {
    addMessage(nextCol, nextRow, "PRECISA DA CHAVE", "warn", now);
    return;
  }

  const from = { ...game.playerPos };
  const to = { col: nextCol, row: nextRow };
  game.playerPos = to;
  game.move = { from, to, startedAt: now };
  game.stepPhase = game.stepPhase === 0 ? 1 : 0;
  enterTile(level, nextCol, nextRow, now);
  checkRobotCollision(level, now);
  assets.playSound("step");
}

function loop(now) {
  if (input.wasPressed("KeyM")) assets.toggleMute();
  handleClicks(now);

  if (state.screen === "TITLE") {
    updateTitle(now);
    renderer.drawTitleScreen(CHARACTERS, state.selectedCharIndex, LEVELS[0]);
  } else {
    updatePlaying(now);
    renderer.drawLevel(getCurrentLevel(), getSelectedCharacter(), state.game, state.screen, now);
  }

  if (state.game) {
    state.game.messages = state.game.messages.filter(
      (message) => now - message.createdAt < CONFIG.messageDurationMs
    );
  }
  updateHud();
  input.endFrame();
  requestAnimationFrame(loop);
}

async function init() {
  await Promise.all(CHARACTERS.map((char) => assets.loadImage(`char_${char.id}`, char.sprite)));
  await Promise.all([
    assets.loadImage("energy", CONFIG.assets.energy),
    assets.loadImage("robot", CONFIG.assets.robot),
    assets.loadImage("key", CONFIG.assets.key)
  ]);
  if (CONFIG.audio.enabled) {
    assets.loadSound("select", CONFIG.audio.select);
    assets.loadSound("step", CONFIG.audio.step);
  }
  updateHud();
  updateResponsiveLayout();
  requestAnimationFrame(loop);
}

init();
