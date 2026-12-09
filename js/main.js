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
const gameTitleEl = document.getElementById("gameTitle");
const startButtonEl = document.getElementById("startButton");
const missionTargetEl = document.getElementById("missionTarget");
const startScreenEl = document.getElementById("startScreen");
const instructionsScreenEl = document.getElementById("instructionsScreen");
const storyOpeningEl = document.getElementById("storyOpening");
const storyMissionEl = document.getElementById("storyMission");
const characterScreenEl = document.getElementById("characterScreen");
const gameScreenEl = document.getElementById("gameScreen");
const characterPreviewCanvas = document.getElementById("characterPreview");
const characterNameEl = document.getElementById("characterName");
const characterRoleEl = document.getElementById("characterRole");
const appEl = document.querySelector(".app");
const gameScreenStyleTarget = document.querySelector(".game-screen");
const canvasWrapperEl = document.querySelector(".canvas-wrapper");
const touchControlsEl = document.querySelector(".touch-controls");

const assets = new AssetsLoader();
const input = new InputHandler(canvas);
const renderer = new Renderer(canvas, assets);
const characterPreviewRenderer = new Renderer(characterPreviewCanvas, assets);

const state = {
  screen: "START",
  selectedCharIndex: 0,
  currentLevelIndex: 0,
  storyPart: 0,
  game: null,
  pendingVictory: false
};

function showScreen(screen) {
  state.screen = screen;
  startScreenEl.hidden = screen !== "START";
  instructionsScreenEl.hidden = screen !== "INSTRUCTIONS";
  characterScreenEl.hidden = screen !== "CHARACTER_SELECT";
  gameScreenEl.hidden = screen !== "PLAYING" && screen !== "WON";
  document.body.classList.toggle("game-playing", screen === "PLAYING");
  scheduleResponsiveLayout();
}

function showStoryPart(part) {
  state.storyPart = part;
  storyOpeningEl.hidden = part !== 0;
  storyMissionEl.hidden = part !== 1;
}

function updateCharacterPreview() {
  const character = getSelectedCharacter();
  characterNameEl.textContent = character.name;
  characterRoleEl.textContent = character.role;
  characterPreviewCanvas.setAttribute("aria-label", `Prévia de ${character.name}`);
  characterPreviewRenderer.clear();
  characterPreviewRenderer.drawAgentPortrait(character);
}

function changeCharacter(direction) {
  state.selectedCharIndex =
    (state.selectedCharIndex + direction + CHARACTERS.length) % CHARACTERS.length;
  updateCharacterPreview();
  assets.playSound("select");
}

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

  if (gameScreenEl.hidden) {
    canvas.style.width = "";
    return;
  }

  const wrapperWidth = canvasWrapperEl.clientWidth;
  if (!wrapperWidth) return;

  const appStyle = window.getComputedStyle(appEl);
  const bodyStyle = window.getComputedStyle(document.body);
  const gameScreenStyle = window.getComputedStyle(gameScreenStyleTarget);
  const appPadding = parseFloat(appStyle.paddingTop) + parseFloat(appStyle.paddingBottom);
  const bodyPadding = parseFloat(bodyStyle.paddingTop) + parseFloat(bodyStyle.paddingBottom);
  const gameGap = parseFloat(gameScreenStyle.rowGap) || 0;
  const touchControlsHeight = touchControlsEl.getBoundingClientRect().height;
  const reservedHeight = hudEl.getBoundingClientRect().height +
    touchControlsHeight +
    hintEl.getBoundingClientRect().height +
    appPadding +
    bodyPadding +
    gameGap * (touchControlsHeight > 0 ? 3 : 2) +
    16;
  const availableHeight = Math.max(1, viewportHeight - reservedHeight);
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
  [appEl, hudEl, gameScreenEl, canvasWrapperEl, touchControlsEl, hintEl].forEach((element) => {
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
  showScreen("PLAYING");
  assets.playSound("select");
}

function returnToMenu() {
  state.game = null;
  state.pendingVictory = false;
  showScreen("START");
  assets.playSound("select");
}

function updateHud() {
  if (state.screen !== "PLAYING" && state.screen !== "WON") return;

  const char = getSelectedCharacter();
  const muteLabel = assets.muted ? "Som: OFF (M)" : "Som: ON (M)";
  const level = getCurrentLevel();
  const game = state.game;
  const targetCharge = level.numberLine.keyUnlockCharge;
  const robotPenalty = Math.abs(level.robot.value);
  const keyStatus = game.hasKey
    ? `META: ${targetCharge} • CHAVE COLETADA`
    : game.keySpawned
      ? `META: ${targetCharge} • CHAVE LIBERADA`
      : `META: ${targetCharge}`;
  const keyClass = game.hasKey ? "collected" : game.keySpawned ? "available" : "locked";
  hudEl.innerHTML = `
    <span class="charge-display">${level.name}</span>
    <span class="key-status ${keyClass}">${keyStatus}</span>
    <span class="robot-warning">ROBÔ: <strong>${level.robot.value}</strong></span>
    <span>Agente: <strong>${char.name}</strong></span>
    <span>FORME <b>EXATAMENTE</b> <strong>${targetCharge}</strong> PONTOS PARA AVANÇAR</span> 
  `;
  hintEl.textContent = state.screen === "WON"
    ? "Fase concluída • R para reiniciar • Esc para voltar ao menu"
    : `Mova-se com as setas • Libere energia pressionando letra "E" ou clicando em "AÇÂO" sobre botão vermelho •Esc: menu`;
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

  if (state.screen !== "PLAYING") return;
  const hit = renderer.getHitAt(click.x, click.y);
  if (!hit || hit.id !== "cell_button") return;
  const cell = state.game.cells.find((item) => item.id === hit.cellId);
  if (cell) activateCellButton(cell, now);
}

document.addEventListener("click", (event) => {
  const actionButton = event.target.closest("[data-action]");
  if (!actionButton) return;

  const now = performance.now();
  switch (actionButton.dataset.action) {
    case "begin":
      showStoryPart(0);
      showScreen("INSTRUCTIONS");
      assets.playSound("select");
      break;
    case "next-story":
      showStoryPart(1);
      assets.playSound("select");
      break;
    case "show-characters":
      showScreen("CHARACTER_SELECT");
      updateCharacterPreview();
      assets.playSound("select");
      break;
    case "previous-character":
      changeCharacter(-1);
      break;
    case "next-character":
      changeCharacter(1);
      break;
    case "confirm-character":
      startLevel(0, now);
      break;
  }
});

function updateFlow(now) {
  if (state.screen === "START") {
    if (input.wasPressed("Enter") || input.wasPressed("Space")) showScreen("INSTRUCTIONS");
    return;
  }

  if (state.screen === "INSTRUCTIONS") {
    if (input.wasPressed("Escape")) showScreen("START");
    else if (input.wasPressed("Enter") || input.wasPressed("Space")) {
      if (state.storyPart === 0) {
        showStoryPart(1);
      } else {
        showScreen("CHARACTER_SELECT");
        updateCharacterPreview();
      }
    }
    return;
  }

  if (state.screen !== "CHARACTER_SELECT") return;
  if (input.wasPressed("Escape")) {
    showScreen("INSTRUCTIONS");
    return;
  }
  if (input.wasPressed("ArrowLeft") || input.wasPressed("KeyA")) changeCharacter(-1);
  if (input.wasPressed("ArrowRight") || input.wasPressed("KeyD")) changeCharacter(1);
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
        showScreen("WON");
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

  if (state.screen === "START" ||
      state.screen === "INSTRUCTIONS" ||
      state.screen === "CHARACTER_SELECT") {
    updateFlow(now);
  } else {
    updatePlaying(now);
    if (state.game) {
      renderer.drawLevel(getCurrentLevel(), getSelectedCharacter(), state.game, state.screen, now);
    }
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
  gameTitleEl.textContent = CONFIG.gameTitle;
  startButtonEl.textContent = CONFIG.startButtonLabel;
  if (missionTargetEl) {
    missionTargetEl.textContent = LEVELS[0].numberLine.keyUnlockCharge;
  }
  await Promise.all([
    ...CHARACTERS.map((char) => assets.loadImage(`char_${char.id}`, char.sprite)),
    ...CHARACTERS.map((char) => assets.loadImage(`portrait_${char.id}`, char.portrait))
  ]);
  await Promise.all([
    assets.loadImage("energy", CONFIG.assets.energy),
    assets.loadImage("robot", CONFIG.assets.robot),
    assets.loadImage("key", CONFIG.assets.key)
  ]);
  if (CONFIG.audio.enabled) {
    assets.loadSound("select", CONFIG.audio.select);
    assets.loadSound("step", CONFIG.audio.step);
  }
  updateCharacterPreview();
  showScreen("START");
  updateHud();
  updateResponsiveLayout();
  requestAnimationFrame(loop);
}

init();
