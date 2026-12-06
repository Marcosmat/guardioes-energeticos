import { CONFIG } from "./config.js";
import { CHARACTERS } from "./characters.js";
import { LEVELS } from "./levels.js";
import { AssetsLoader } from "./assetsLoader.js";
import { InputHandler } from "./input.js";
import { Renderer } from "./renderer.js";

const canvas = document.getElementById("gameCanvas");
const hudEl = document.getElementById("hud");
const hintEl = document.getElementById("controlsHint");

const assets = new AssetsLoader();
const input = new InputHandler(canvas);
const renderer = new Renderer(canvas, assets);

const state = {
  screen: "TITLE", // "TITLE" | "PLAYING"
  selectedCharIndex: 0,
  currentLevelIndex: 0,
  playerPos: { col: 0, row: 0 },
  facing: "down", // "down" | "up" | "left" | "right"
  stepPhase: 0,
  lastMoveTime: 0
};

function getSelectedCharacter() {
  return CHARACTERS[state.selectedCharIndex] || CHARACTERS[0];
}

function getCurrentLevel() {
  return LEVELS[state.currentLevelIndex] || LEVELS[0];
}

function startLevel(levelIdx) {
  state.currentLevelIndex = levelIdx;
  const level = getCurrentLevel();
  state.playerPos = { col: level.spawn.col, row: level.spawn.row };
  state.facing = "down";
  state.stepPhase = 0;
  state.screen = "PLAYING";
  assets.playSound("select");
}

function updateHud() {
  const char = getSelectedCharacter();
  const muteLabel = assets.muted ? "Som: OFF (M)" : "Som: ON (M)";

  if (state.screen === "TITLE") {
    hudEl.innerHTML = `
      <span><strong>${CONFIG.gameTitle}</strong></span>
      <span>Personagem: <strong>${char.name}</strong></span>
      <span>${muteLabel}</span>
    `;
    hintEl.textContent =
      "Setas Esquerda/Direita ou clique nos cartões para escolher • Enter ou clique em Iniciar • M para mudo";
  } else {
    const level = getCurrentLevel();
    hudEl.innerHTML = `
      <span><strong>${level.name}</strong></span>
      <span>Jogador: <strong>${char.name}</strong> • Posição: (${state.playerPos.col}, ${state.playerPos.row})</span>
      <span>${muteLabel}</span>
    `;
    hintEl.textContent =
      "Setas ou WASD para caminhar pelo campo verde • Esc para voltar à escolha de personagem • M para mudo";
  }
}

function handleClicks() {
  const click = input.consumeClick();
  if (!click) return;

  const hit = renderer.getHitAt(click.x, click.y);
  if (!hit) return;

  if (state.screen === "TITLE") {
    if (hit.id === "select_char") {
      state.selectedCharIndex = hit.index;
      assets.playSound("select");
    } else if (hit.id === "start_game") {
      startLevel(0);
    }
  }
}

function updateTitle(now) {
  if (input.wasPressed("ArrowLeft") || input.wasPressed("KeyA")) {
    state.selectedCharIndex =
      (state.selectedCharIndex - 1 + CHARACTERS.length) % CHARACTERS.length;
    assets.playSound("select");
  }
  if (input.wasPressed("ArrowRight") || input.wasPressed("KeyD")) {
    state.selectedCharIndex = (state.selectedCharIndex + 1) % CHARACTERS.length;
    assets.playSound("select");
  }
  if (input.wasPressed("Enter") || input.wasPressed("Space")) {
    startLevel(0);
  }
}

function updatePlaying(now) {
  if (input.wasPressed("Escape")) {
    state.screen = "TITLE";
    assets.playSound("select");
    return;
  }

  if (now - state.lastMoveTime < CONFIG.moveCooldownMs) return;

let dCol = 0;
  let dRow = 0;
  let nextFacing = null;

  if (input.isDown("ArrowLeft") || input.isDown("KeyA")) {
    dCol = -1;
    nextFacing = "left";
  } else if (input.isDown("ArrowRight") || input.isDown("KeyD")) {
    dCol = 1;
    nextFacing = "right";
  } else if (input.isDown("ArrowUp") || input.isDown("KeyW")) {
    dRow = -1;
    nextFacing = "up";
  } else if (input.isDown("ArrowDown") || input.isDown("KeyS")) {
    dRow = 1;
    nextFacing = "down";
  }

  if (nextFacing) {
    state.facing = nextFacing;
    state.lastMoveTime = now;

    const level = getCurrentLevel();
    const nextCol = Math.max(0, Math.min(level.cols - 1, state.playerPos.col + dCol));
    const nextRow = Math.max(0, Math.min(level.rows - 1, state.playerPos.row + dRow));

    if (nextCol !== state.playerPos.col || nextRow !== state.playerPos.row) {
      state.playerPos.col = nextCol;
      state.playerPos.row = nextRow;
      state.stepPhase = state.stepPhase === 0 ? 1 : 0;
      assets.playSound("step");
    }
  }
}

function loop(now) {
  if (input.wasPressed("KeyM")) {
    assets.toggleMute();
  }

  handleClicks();

  if (state.screen === "TITLE") {
    updateTitle(now);
    renderer.drawTitleScreen(CHARACTERS, state.selectedCharIndex);
  } else {
    updatePlaying(now);
    renderer.drawGreenFieldLevel(
      getCurrentLevel(),
      getSelectedCharacter(),
      state.playerPos,
      state.facing,
      state.stepPhase
    );
  }

  updateHud();
  input.endFrame();
  requestAnimationFrame(loop);
}

async function init() {
  for (const char of CHARACTERS) {
    await assets.loadImage(`char_${char.id}`, char.sprite);
  }
  await assets.loadImage("grass_tile", "assets/sprites/grass_tile.png");

  if (CONFIG.audio.enabled) {
    assets.loadSound("select", CONFIG.audio.select);
    assets.loadSound("step", CONFIG.audio.step);
  }

  requestAnimationFrame(loop);
}

init();