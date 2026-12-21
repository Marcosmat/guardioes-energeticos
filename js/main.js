import { CONFIG } from "./config.js";
import { CHARACTERS } from "./characters.js";
import { LEVELS } from "./levels.js";
import { AssetsLoader } from "./assetsLoader.js";
import { InputHandler } from "./input.js";
import { Renderer } from "./renderer.js";
import {
  activateCell,
  advanceRobots,
  applyChargeDelta,
  collectCell,
  createGameState,
  getRobotDefinitions,
  getRobotPosition,
  getRobotVisualPosition,
  refreshCells,
  robotCollidesWithPlayer,
  submitPuzzleAnswer
} from "./gameState.js";

const EQUIPMENT_SCREEN_ENABLED = true;
const canvas = document.getElementById("gameCanvas");
const CANVAS_WIDTH = canvas.width;
const CANVAS_HEIGHT = canvas.height;
const hudEl = document.getElementById("hud");
const hudContentEl = document.getElementById("hudContent");
const nextLevelButtonEl = document.getElementById("nextLevelButton");
const canvasRestartButtonEl = document.querySelector(".canvas-restart-button");
const finalRestartButtonEl = document.querySelector(".final-restart-button");
const hintEl = document.getElementById("controlsHint");
const gameTitleEl = document.getElementById("gameTitle");
const startButtonEl = document.getElementById("startButton");
const startScreenEl = document.getElementById("startScreen");
const soundConsentModalEl = document.getElementById("soundConsentModal");
const soundToggleButtonEl = document.getElementById("soundToggleButton");
const agentNameDisplayEl = document.getElementById("agentNameDisplay");
const instructionsScreenEl = document.getElementById("instructionsScreen");
const victoryScreenEl = document.getElementById("victoryScreen");
const storyOpeningEl = document.getElementById("storyOpening");
const storyMissionEl = document.getElementById("storyMission");
const characterScreenEl = document.getElementById("characterScreen");
const equipmentScreenEl = document.getElementById("equipmentScreen");
const equipmentInfoModalEl = document.getElementById("equipmentInfoModal");
const equipmentInfoTitleEl = document.getElementById("equipmentInfoTitle");
const equipmentInfoDescriptionEl = document.getElementById("equipmentInfoDescription");
const gameScreenEl = document.getElementById("gameScreen");
const characterPreviewCanvas = document.getElementById("characterPreview");
const characterNameEl = document.getElementById("characterName");
const characterRoleEl = document.getElementById("characterRole");
const equipmentAgentNameEl = document.getElementById("equipmentAgentName");
const equipmentAgentPortraitEl = document.getElementById("equipmentAgentPortrait");
const missionModalEl = document.getElementById("missionModal");
const missionHelpButtonEl = document.getElementById("missionHelpButton");
const missionModalTitleEl = document.getElementById("missionModalTitle");
const missionModalSummaryEl = document.getElementById("missionModalSummary");
const missionModalStepsEl = document.getElementById("missionModalSteps");
const consoleScreenEl = document.getElementById("consoleScreen");
const crystalWindowEl = document.querySelector(".crystal-window");
const consoleProgressEl = document.getElementById("consoleProgress");
const equationFieldsEl = document.getElementById("equationFields");
const consolePromptEl = document.getElementById("consolePrompt");
const consoleEntryEl = document.getElementById("consoleEntry");
const consoleFeedbackEl = document.getElementById("consoleFeedback");
const consoleKeypadEl = document.getElementById("consoleKeypad");
const consoleAssistSliderEl = document.getElementById("crystalAssistSlider");
const consoleAssistValueEl = document.getElementById("crystalAssistValue");
const consoleAssistScaleEl = document.querySelector(".console-assist-scale");
const consoleAssistSequencesEl = document.getElementById("consoleAssistSequences");
const consoleAssistPointerEl = document.getElementById("consoleAssistPointer");
const activateCrystalButtonEl = document.getElementById("activateCrystalButton");
const consoleHelpModalEl = document.getElementById("consoleHelpModal");
const appEl = document.querySelector(".app");
const gameScreenStyleTarget = document.querySelector(".game-screen");
const canvasWrapperEl = document.querySelector(".canvas-wrapper");
const touchControlsEl = document.querySelector(".touch-controls");
const DIRECTION_KEYS = {
  left: ["ArrowLeft", "KeyA"],
  right: ["ArrowRight", "KeyD"],
  up: ["ArrowUp", "KeyW"],
  down: ["ArrowDown", "KeyS"]
};
const EQUIPMENT_DESCRIPTIONS = {
  backpack: "Guarda até 10 pontos de energia. É o total necessário para suas missões",
  "ice-laser": "Arma laser que pode resfriar objetos quando chega a 10 negativos",
  "wave-weapon": "arma que dispara ondas radioativas que aumentam o calor de objetos em 1 ponto",
  "teleport-watch": "Relógio que pode levar ou trazer coisas por teletransporte. É alimentado pela mochila"
};
const KEY_SPAWN_INSTRUCTIONS = {
  title: "Próximos passos",
  summary: "Você usou 3 pontos de energia para trazer a chave pelo teletransporte. Agora:",
  steps: ["Pegue a chave", "Vá até a porta"]
};
let equipmentInfoTriggerEl = null;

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
  missionModalOpen: false
};

function setSoundConsentModal(open) {
  soundConsentModalEl.hidden = !open;
  if (open) {
    soundConsentModalEl.querySelector("[data-action='allow-sound']")
      .focus({ preventScroll: true });
  }
}

function startStoryWithSound(enabled) {
  assets.setMuted(!enabled);
  setSoundConsentModal(false);
  showStoryPart(0);
  showScreen("INSTRUCTIONS");
  if (enabled) assets.playMusic("introMusic");
}

function updateSoundToggleButton() {
  const enabled = !assets.muted;
  soundToggleButtonEl.textContent = "♫";
  soundToggleButtonEl.setAttribute("aria-label", enabled ? "Desativar som" : "Ativar som");
  soundToggleButtonEl.setAttribute("aria-pressed", String(enabled));
}

function setMissionModal(open, content = null) {
  state.missionModalOpen = open;
  missionModalEl.hidden = !open;
  if (open) {
    const mission = content || getCurrentLevel().mission;
    missionModalTitleEl.textContent = mission.title;
    missionModalSummaryEl.textContent = mission.summary;
    missionModalStepsEl.replaceChildren(...mission.steps.map((step) => {
      const item = document.createElement("li");
      item.textContent = step;
      return item;
    }));
    const modalCard = missionModalEl.querySelector(".mission-modal-card");
    modalCard.scrollTop = 0;
    missionModalEl.scrollTop = 0;
    missionModalEl.querySelector("[data-action='close-mission-modal']").focus({ preventScroll: true });
  }
}

function renderConsole() {
  const puzzle = state.game && state.game.puzzle;
  if (!puzzle) return;

  const watchAppearance = getSelectedCharacter().teleportWatch;
  const watchArm = activateCrystalButtonEl.querySelector(".teleport-watch-arm");
  watchArm.style.setProperty("--watch-glove", watchAppearance.glove);
  watchArm.style.setProperty("--watch-glove-highlight", watchAppearance.gloveHighlight);
  watchArm.style.setProperty("--watch-glove-shadow", watchAppearance.gloveShadow);
  watchArm.style.setProperty("--watch-skin-highlight", watchAppearance.skinHighlight);
  watchArm.style.setProperty("--watch-skin", watchAppearance.skin);
  watchArm.style.setProperty("--watch-skin-shadow", watchAppearance.skinShadow);

  equationFieldsEl.replaceChildren(...puzzle.equations.map((equation, index) => {
    const field = document.createElement("div");
    field.className = "equation-field";
    if (equation.solved) field.classList.add("solved");
    else if (index === puzzle.currentIndex) field.classList.add("active");

    const label = document.createElement("span");
    label.className = "equation-field-label";
    label.textContent = `DÍGITO ${index + 1}`;
    const expression = document.createElement("span");
    expression.className = "equation-expression";
    expression.textContent = equation.expression;
    const digit = document.createElement("span");
    digit.className = "equation-digit";
    digit.textContent = equation.solved ? equation.answer : "•";
    field.append(label, expression, digit);
    return field;
  }));

  const complete = puzzle.complete;
  crystalWindowEl.classList.toggle("crystal-liberated", complete);
  const activeNumber = Math.min(puzzle.currentIndex + 1, puzzle.equations.length);
  consoleProgressEl.textContent = complete
    ? `SENHA CORRETA!`
    : `Resolva para achar o dígito ${activeNumber} da senha:`;
  consolePromptEl.textContent = complete ? "SENHA" : `RESPOSTA ${activeNumber}`;
  consoleEntryEl.textContent = complete
    ? puzzle.equations.map((equation) => equation.answer).join("")
    : puzzle.entry || "_";
  consoleFeedbackEl.textContent = puzzle.feedback;
  consoleFeedbackEl.classList.toggle(
    "console-feedback-bold",
    puzzle.feedback === "O CRISTAL ESTÁ LIBERADO!!!"
  );
  consoleKeypadEl.hidden = complete;
  activateCrystalButtonEl.hidden = !complete;
}

function setConsoleOpen(open) {
  if (!state.game) return;
  const wasOpen = state.game.consoleOpen;
  state.game.consoleOpen = open;
  consoleScreenEl.hidden = !open;
  document.body.classList.toggle("console-open", open);
  if (!open) {
    setConsoleHelpModal(false);
  } else {
    setConsoleHelpModal(true);
  }
  if (open) {
    renderConsole();
    assets.playMusic("passwordMusic");
  } else if (wasOpen) {
    assets.stopMusic();
  }
}

function setConsoleHelpModal(open) {
  consoleHelpModalEl.hidden = !open;
  if (open) {
    consoleHelpModalEl.querySelector("[data-action='close-console-help']")
      .focus({ preventScroll: true });
  } else if (!consoleScreenEl.hidden) {
    document.getElementById("consoleHelpButton").focus({ preventScroll: true });
  }
}

function openCrystalConsole(now) {
  const level = getCurrentLevel();
  const game = state.game;
  if (!game.crystalBalanceComplete) {
    addMessage(
      game.playerPos.col,
      game.playerPos.row,
      "BARREIRA ATIVA • EQUILIBRE OS ROBÔS",
      "warn",
      now
    );
    return;
  }
  if (!level.bench || !isNear(game.playerPos, level.bench)) {
    addMessage(game.playerPos.col, game.playerPos.row, "APROXIME-SE DA BANCADA", "warn", now);
    return;
  }
  setConsoleOpen(true);
}

function crossesCrystalBarrier(level, from, to) {
  if (level.goal.type !== "restore-crystal" || from.col !== to.col) return false;

  const game = state.game;
  const robots = getRobotDefinitions(level);
  const centerIndex = robots.findIndex((robot) => robot.balanceRole === "center");
  const leftIndex = robots.findIndex((robot) => robot.balanceRole === "left");
  const rightIndex = robots.findIndex((robot) => robot.balanceRole === "right");
  const center = getRobotPosition(game, level, centerIndex);
  const left = getRobotPosition(game, level, leftIndex);
  const right = getRobotPosition(game, level, rightIndex);
  const barrierRow = Math.max(left.row, right.row);
  const centerRow = center.row;
  const crossing = (from.row === barrierRow && to.row === centerRow) ||
    (from.row === centerRow && to.row === barrierRow);

  return crossing;
}

function shockPlayerAtBarrier(now) {
  const game = state.game;
  game.playerStunnedUntil = now + CONFIG.robot.laserStunMs;
  addMessage(game.playerPos.col, game.playerPos.row, "CHOQUE ELÉTRICO!", "negative", now);
  assets.playSound("step");
}

function enterConsoleDigit(digit) {
  const puzzle = state.game && state.game.puzzle;
  if (!puzzle || puzzle.complete) return;
  puzzle.entry = digit;
  puzzle.feedback = "";
  renderConsole();
}

function clearConsoleEntry() {
  const puzzle = state.game && state.game.puzzle;
  if (!puzzle || puzzle.complete) return;
  puzzle.entry = "";
  puzzle.feedback = "";
  renderConsole();
}

function submitConsoleAnswer() {
  const puzzle = state.game && state.game.puzzle;
  if (!puzzle || puzzle.complete) return;
  const result = submitPuzzleAnswer(state.game);
  if (result === "empty") {
    puzzle.feedback = "SELECIONE UM DÍGITO";
    renderConsole();
    return;
  }
  if (result === "correct" || result === "complete") {
    puzzle.feedback = result === "complete"
      ? "O CRISTAL ESTÁ LIBERADO!!!"
      : "DÍGITO CORRETO";
    assets.playSound(result === "complete" ? "passwordCorrect" : "passwordOk");
  } else {
    puzzle.feedback = "RESPOSTA INCORRETA — TENTE NOVAMENTE";
    assets.playSound("passwordWrong");
  }
  renderConsole();
}

function releaseCrystal(now) {
  const game = state.game;
  if (!game || !game.puzzle || !game.puzzle.complete) return;
  assets.stopMusic();
  game.crystalReleasedAt = now;
  game.consoleOpen = false;
  consoleScreenEl.hidden = true;
  document.body.classList.remove("console-open");
  addMessage(game.playerPos.col, game.playerPos.row, "CRISTAL LIBERADO!", "positive", now);
  assets.playSound("teleport");
}

consoleScreenEl.addEventListener("keydown", (event) => {
  if (event.code === "Enter") event.preventDefault();
});

function updateConsoleAssistMeter() {
  const value = Number(consoleAssistSliderEl.value);
  const min = Number(consoleAssistSliderEl.min);
  const max = Number(consoleAssistSliderEl.max);
  const index = value - min;
  const cells = consoleAssistScaleEl.children;
  consoleAssistPointerEl.style.left = `${((index + 0.5) / cells.length) * 100}%`;
  const sequenceLabels = [];
  for (let distance = 1; distance <= value - min; distance++) {
    sequenceLabels.push({ distance, cellIndex: index - distance });
  }
  for (let distance = 1; distance <= max - value; distance++) {
    sequenceLabels.push({ distance, cellIndex: index + distance });
  }
  consoleAssistSequencesEl.replaceChildren(...sequenceLabels.map(({ distance, cellIndex }) => {
    const label = document.createElement("span");
    label.textContent = String(distance);
    label.style.left = `${((cellIndex + 0.5) / cells.length) * 100}%`;
    return label;
  }));
  Array.from(cells).forEach((cell, cellIndex) => {
    cell.classList.toggle("is-current", cellIndex === index);
  });
  consoleAssistValueEl.textContent = `${value}`;
}

consoleAssistSliderEl.addEventListener("input", updateConsoleAssistMeter);
updateConsoleAssistMeter();

missionHelpButtonEl.addEventListener("click", () => {
  setMissionModal(
    true,
    state.game && state.game.keySpawned ? KEY_SPAWN_INSTRUCTIONS : null
  );
  assets.playSound("select");
});

function showScreen(screen) {
  const previousScreen = state.screen;
  state.screen = screen;
  const isFinalVictory = screen === "WON" && state.currentLevelIndex === LEVELS.length - 1;
  startScreenEl.hidden = screen !== "START";
  instructionsScreenEl.hidden = screen !== "INSTRUCTIONS";
  characterScreenEl.hidden = screen !== "CHARACTER_SELECT";
  equipmentScreenEl.hidden = screen !== "EQUIPMENT_BRIEFING";
  gameScreenEl.hidden = screen !== "PLAYING" && screen !== "WON";
  gameScreenEl.classList.toggle("is-final-victory", isFinalVictory);
  victoryScreenEl.hidden = !isFinalVictory;
  canvasRestartButtonEl.hidden = screen !== "WON" || isFinalVictory;
  finalRestartButtonEl.hidden = screen !== "WON" || !isFinalVictory;
  nextLevelButtonEl.hidden = screen !== "WON" || state.currentLevelIndex >= LEVELS.length - 1;
  document.body.classList.toggle("game-playing", screen === "PLAYING");
  if (previousScreen !== screen) {
    if (screen === "CHARACTER_SELECT") assets.playMusic("mainMusic");
    else if (screen === "WON" && state.currentLevelIndex === LEVELS.length - 1) {
      assets.playMusic("mainMusic");
    } else if (screen === "START") {
      assets.stopAllSounds();
    }
  }
  updateSoundToggleButton();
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
  equipmentAgentNameEl.textContent = character.name;
  equipmentAgentPortraitEl.src = character.equipmentPortrait;
  equipmentAgentPortraitEl.alt = `${character.name}, agente escolhido para a missão`;
  characterPreviewRenderer.clear();
  characterPreviewRenderer.drawAgentPortrait(character);
}

function openEquipmentInfo(button) {
  const description = EQUIPMENT_DESCRIPTIONS[button.dataset.equipment];
  const equipmentCard = button.closest(".equipment-card");
  const equipmentName = equipmentCard && equipmentCard.querySelector("figcaption");
  if (!description || !equipmentName) {
    console.warn(`Descrição de equipamento não encontrada: ${button.dataset.equipment}`);
    return;
  }

  equipmentScreenEl.querySelectorAll(".equipment-image-button").forEach((equipmentButton) => {
    equipmentButton.setAttribute("aria-expanded", "false");
  });
  equipmentInfoTriggerEl = button;
  equipmentInfoTitleEl.textContent = equipmentName.textContent.trim();
  equipmentInfoDescriptionEl.textContent = description;
  button.setAttribute("aria-expanded", "true");
  equipmentInfoModalEl.hidden = false;
  equipmentInfoModalEl.querySelector("[data-action='close-equipment-info']")
    .focus({ preventScroll: true });
}

function closeEquipmentInfo() {
  equipmentInfoModalEl.hidden = true;
  equipmentInfoTitleEl.textContent = "";
  equipmentInfoDescriptionEl.textContent = "";
  equipmentScreenEl.querySelectorAll(".equipment-image-button").forEach((button) => {
    button.setAttribute("aria-expanded", "false");
  });
  if (equipmentInfoTriggerEl && equipmentInfoTriggerEl.isConnected) {
    equipmentInfoTriggerEl.focus({ preventScroll: true });
  }
  equipmentInfoTriggerEl = null;
}

function changeCharacter(direction) {
  state.selectedCharIndex =
    (state.selectedCharIndex + direction + CHARACTERS.length) % CHARACTERS.length;
  updateCharacterPreview();
  assets.playSound("select");
}

let responsiveLayoutScheduled = false;

function setCanvasResolution(width, height) {
  if (canvas.width === width && canvas.height === height) return;
  canvas.width = width;
  canvas.height = height;
  canvas.getContext("2d").imageSmoothingEnabled = false;
}

function updateResponsiveLayout() {
  const viewport = window.visualViewport;
  const viewportWidth = viewport ? viewport.width : window.innerWidth;
  const viewportHeight = viewport ? viewport.height : window.innerHeight;
  const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
  const touchLayout = coarsePointer || viewportWidth <= 720;
  document.body.classList.toggle("touch-layout", touchLayout);
  document.documentElement.style.setProperty("--viewport-height", `${Math.round(viewportHeight)}px`);

  if (!touchLayout) {
    setCanvasResolution(CANVAS_WIDTH, CANVAS_HEIGHT);
    canvas.style.width = "";
    canvas.style.height = "";
    return;
  }

  if (gameScreenEl.hidden) {
    setCanvasResolution(CANVAS_WIDTH, CANVAS_HEIGHT);
    canvas.style.width = "";
    canvas.style.height = "";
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
    nextLevelButtonEl.getBoundingClientRect().height +
    touchControlsHeight +
    hintEl.getBoundingClientRect().height +
    appPadding +
    bodyPadding +
    gameGap * ((touchControlsHeight > 0 ? 3 : 2) + (nextLevelButtonEl.hidden ? 0 : 1)) +
    16;
  const availableHeight = Math.max(1, viewportHeight - reservedHeight);
  const landscapeMobile = coarsePointer &&
    window.matchMedia("(orientation: landscape)").matches;
  if (landscapeMobile) {
    const fittedWidth = Math.max(1, Math.floor(wrapperWidth));
    const fittedHeight = Math.max(1, Math.floor(availableHeight));
    setCanvasResolution(fittedWidth, fittedHeight);
    canvas.style.width = `${fittedWidth}px`;
    canvas.style.height = `${fittedHeight}px`;
    return;
  }

  setCanvasResolution(CANVAS_WIDTH, CANVAS_HEIGHT);
  canvas.style.height = "";
  const aspectRatio = CANVAS_WIDTH / CANVAS_HEIGHT;
  const fittedWidth = Math.min(CANVAS_WIDTH, wrapperWidth, availableHeight * aspectRatio);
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

function startMissionFromEquipment(now) {
  startLevel(0, now);
}

window.addEventListener("resize", scheduleResponsiveLayout);
window.addEventListener("orientationchange", scheduleResponsiveLayout);
document.addEventListener("fullscreenchange", scheduleResponsiveLayout);
if (window.visualViewport) window.visualViewport.addEventListener("resize", scheduleResponsiveLayout);
if ("ResizeObserver" in window) {
  const layoutObserver = new ResizeObserver(scheduleResponsiveLayout);
  [appEl, hudEl, nextLevelButtonEl, gameScreenEl, canvasWrapperEl, touchControlsEl, hintEl].forEach((element) => {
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
  assets.stopAllSounds();
  if (state.game) setConsoleOpen(false);
  state.currentLevelIndex = levelIdx;
  state.game = createGameState(getCurrentLevel(), now);
  showScreen("PLAYING");
  setMissionModal(Boolean(getCurrentLevel().mission));
}

function returnToMenu() {
  assets.stopAllSounds();
  if (state.game) setConsoleOpen(false);
  state.game = null;
  setMissionModal(false);
  showScreen("START");
  assets.playSound("select");
}

function updateHud(now = performance.now()) {
  if (state.screen !== "PLAYING" && state.screen !== "WON") return;

  const char = getSelectedCharacter();
  const level = getCurrentLevel();
  const game = state.game;
  agentNameDisplayEl.textContent = `Agente: ${char.name}`;
  const crystalLevel = level.goal.type === "restore-crystal";
  if (crystalLevel) {
    const solvedCount = game.puzzle.currentIndex;
    const centerIndex = getRobotDefinitions(level)
      .findIndex((robot) => robot.balanceRole === "center");
    const keyStatus = game.puzzle.complete
      ? "SEQUÊNCIA COMPLETA • CRISTAL PRONTO"
      : game.crystalBalanceComplete
        ? `PAINEL LIBERADO • PROTEÇÃO COM SENHA`
        : `DESEQUILÍBRIO CENTRAL: ${game.robots[centerIndex].energy}`;
    hudContentEl.innerHTML = `
      <span class="charge-display">${level.name}</span>
      <span class="key-status ${game.crystalBalanceComplete ? "crystal-ready" : "laser-charging"}">${keyStatus}</span>
      <span>ONDA E/AÇÃO: +1 • IGUALE AS ENERGIAS DAS EXTREMIDADES</span>
    `;
    missionHelpButtonEl.hidden = !level.mission;
    missionHelpButtonEl.setAttribute("aria-label", `Mostrar instruções da ${level.mission.title}`);
    hintEl.textContent = game.crystalReleasedAt !== null
      ? state.screen === "WON"
        ? "Cristal Gemini recuperado • Esc: menu • R: reiniciar"
        : "Cristal liberado • Teletransporte em andamento"
      : game.crystalBalanceComplete
        ? "Aproxime-se do painel piscante • E/Ação: interagir • Resolva as equações • Esc: menu"
        : "Aponte para uma extremidade e use E/Ação para emitir uma onda +1 • Esc: menu";
    return;
  }

  const targetCharge = level.goal.targetCharge;
  const iceWeaponMaterializing = level.goal.type === "freeze-guardian" &&
    game.charge === targetCharge &&
    game.iceWeaponMaterializationStartedAt !== null &&
    now - game.iceWeaponMaterializationStartedAt < CONFIG.iceWeaponReadyMs;
  const keyStatus = level.goal.type === "key"
    ? game.hasKey
      ? `META: ${targetCharge} • CHAVE COLETADA`
      : game.keySpawned
        ? `META: ${targetCharge} • CHAVE LIBERADA`
        : `META: ${targetCharge}`
    : game.charge === targetCharge
      ? iceWeaponMaterializing
        ? `TEMP: ${game.charge}°C • CARREGANDO...`
        : `TEMP: ${game.charge}°C • ARMA DE GELO PRONTA`
      : `TEMP: ${game.charge} • LASER EM ${targetCharge}`;
  const keyClass = level.goal.type === "key"
    ? game.hasKey ? "collected" : game.keySpawned ? "available" : "locked"
    : game.charge === targetCharge && !iceWeaponMaterializing
      ? "laser-ready"
      : "laser-charging";
  hudContentEl.innerHTML = `
    <span class="charge-display">${level.name}</span>
    <span class="key-status ${keyClass}">${keyStatus}</span>
    <span>${level.goal.type === "key"
      ? `FORME <b>EXATAMENTE</b> <strong style="font-size: 1.3em;">${targetCharge}</strong> PONTOS PARA AVANÇAR`
      : `ALCANCE <b>EXATAMENTE</b> <strong style="font-size: 1.3em;">${targetCharge}</strong> PARA DISPARAR`}</span>
  `;
  if (level.goal.type === "freeze-guardian" &&
      game.charge === targetCharge &&
      !iceWeaponMaterializing) {
    const laserStatusEl = hudContentEl.querySelector(".key-status");
    const blinkOn = Math.floor(now / 500) % 2 === 0;
    laserStatusEl.style.opacity = blinkOn ? "1" : "0.42";
    laserStatusEl.style.boxShadow = blinkOn
      ? "0 0 0 2px #257f9b, 0 0 16px rgba(111, 226, 255, 0.95)"
      : "0 0 0 2px #257f9b, 0 0 4px rgba(111, 226, 255, 0.35)";
  }
  missionHelpButtonEl.hidden = !level.mission;
  missionHelpButtonEl.setAttribute(
    "aria-label",
    game.keySpawned
      ? "Mostrar instruções para pegar a chave"
      : `Mostrar instruções da ${level.mission.title}`
  );
  hintEl.textContent = state.screen === "WON"
    ? state.currentLevelIndex < LEVELS.length - 1
      ? "Fase concluída • Próxima fase no botão acima • R para reiniciar • Esc para menu"
      : "Fase concluída • R para reiniciar • Esc para voltar ao menu"
    : level.goal.type === "key"
      ? `Mova-se com as setas • Fique sobre o botão vermelho e use E/Ação para liberar energia • Esc: menu`
      : `Setas: mover • Fique sobre a cápsula e pressione E/Ação para coletar • Dispare em -10 • Robôs móveis aquecem ao contato; o guardião tem campo de calor • Esc: menu`;
}

function isNear(position, target) {
  return Math.abs(position.col - target.col) + Math.abs(position.row - target.row) <= 1;
}

function isPlayerAtTile(game, target, now) {
  return game.playerPos.col === target.col &&
    game.playerPos.row === target.row &&
    (!game.move || now - game.move.startedAt >= CONFIG.movementDurationMs);
}

function activateCellButton(cell, now) {
  const game = state.game;
  if (!cell.ready) {
    if (cell.respawnAt === null) {
      addMessage(cell.button.col, cell.button.row, "CÁPSULA ESGOTADA", "warn", now);
      return false;
    }
    const seconds = Math.ceil((cell.respawnAt - now) / 1000);
    addMessage(cell.button.col, cell.button.row, `RECARREGA EM ${seconds}s`, "warn", now);
    return false;
  }
  if (!isPlayerAtTile(game, cell.button, now)) {
    const message = game.move && now - game.move.startedAt < CONFIG.movementDurationMs
      ? "AGUARDE O MOVIMENTO"
      : "FIQUE SOBRE O BOTÃO";
    addMessage(cell.button.col, cell.button.row, message, "warn", now);
    return false;
  }
  if (!activateCell(game, cell.id)) return false;
  addMessage(
    cell.button.col,
    cell.button.row,
    getCurrentLevel().goal.type === "freeze-guardian" ? "CÁPSULA LIBERADA" : "CÉLULA LIBERADA",
    "positive",
    now
  );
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
  if (getCurrentLevel().goal.type === "freeze-guardian") return;
  const cell = state.game.cells.find((item) => item.id === hit.cellId);
  if (cell) activateCellButton(cell, now);
}

document.addEventListener("click", (event) => {
  const actionButton = event.target.closest("[data-action]");
  if (!actionButton) return;

  const now = performance.now();
  switch (actionButton.dataset.action) {
    case "begin":
      setSoundConsentModal(true);
      break;
    case "allow-sound":
      startStoryWithSound(true);
      break;
    case "decline-sound":
      startStoryWithSound(false);
      break;
    case "toggle-sound":
      if (state.screen === "PLAYING" || state.screen === "WON") {
        assets.toggleMute();
        updateSoundToggleButton();
      }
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
      if (EQUIPMENT_SCREEN_ENABLED) {
        showScreen("EQUIPMENT_BRIEFING");
      } else {
        startMissionFromEquipment(now);
      }
      break;
    case "equipment-ready":
      startMissionFromEquipment(now);
      break;
    case "equipment-info":
      if (state.screen === "EQUIPMENT_BRIEFING") openEquipmentInfo(actionButton);
      break;
    case "close-equipment-info":
      closeEquipmentInfo();
      break;
    case "next-level":
      if (state.currentLevelIndex < LEVELS.length - 1) {
        startLevel(state.currentLevelIndex + 1, now);
      }
      break;
    case "restart-level":
      if (state.screen === "WON") startLevel(state.currentLevelIndex, now);
      break;
    case "close-mission-modal":
      setMissionModal(false);
      assets.playSound("select");
      break;
    case "close-console":
      setConsoleOpen(false);
      assets.playSound("select");
      break;
    case "open-console-help":
      setConsoleHelpModal(true);
      assets.playSound("select");
      break;
    case "close-console-help":
      setConsoleHelpModal(false);
      assets.playSound("select");
      break;
    case "console-digit":
      if (state.screen === "PLAYING" && state.game.consoleOpen) {
        enterConsoleDigit(actionButton.dataset.digit);
      }
      break;
    case "console-clear":
      if (state.screen === "PLAYING" && state.game.consoleOpen) clearConsoleEntry();
      break;
    case "console-enter":
      if (state.screen === "PLAYING" && state.game.consoleOpen) submitConsoleAnswer();
      break;
    case "activate-crystal":
      if (state.screen === "PLAYING" && state.game.consoleOpen) releaseCrystal(now);
      break;
  }
});

soundConsentModalEl.addEventListener("keydown", (event) => {
  if (event.code === "Escape") {
    event.preventDefault();
    event.stopPropagation();
    startStoryWithSound(false);
  }
});

equipmentInfoModalEl.addEventListener("keydown", (event) => {
  if (event.code === "Escape") {
    event.preventDefault();
    event.stopPropagation();
    closeEquipmentInfo();
  }
});

function updateFlow(now) {
  if (!soundConsentModalEl.hidden || !equipmentInfoModalEl.hidden) return;
  if (state.screen === "START") {
    if (input.wasPressed("Enter") || input.wasPressed("Space")) {
      setSoundConsentModal(true);
    }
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

  if (state.screen === "EQUIPMENT_BRIEFING") {
    if (input.wasPressed("Escape")) showScreen("CHARACTER_SELECT");
    else if ((input.wasPressed("Enter") || input.wasPressed("Space")) &&
        !document.activeElement.classList.contains("equipment-image-button")) {
      startMissionFromEquipment(now);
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
  if (input.wasPressed("Enter") || input.wasPressed("Space")) {
    if (EQUIPMENT_SCREEN_ENABLED) showScreen("EQUIPMENT_BRIEFING");
    else startMissionFromEquipment(now);
  }
}

function activateNearbyCell(now) {
  const game = state.game;
  const availableCells = game.cells.filter((cell) => cell.ready && !cell.active);
  const cell = availableCells.find((item) => isPlayerAtTile(game, item.button, now));
  if (cell) {
    activateCellButton(cell, now);
    return;
  }

  const nearbyCell = availableCells
    .filter((item) => isNear(game.playerPos, item.button))
    .sort((a, b) => {
      const distanceA = Math.abs(game.playerPos.col - a.button.col) +
        Math.abs(game.playerPos.row - a.button.row);
      const distanceB = Math.abs(game.playerPos.col - b.button.col) +
        Math.abs(game.playerPos.row - b.button.row);
      return distanceA - distanceB;
    })[0];
  if (nearbyCell) {
    const message = game.move && now - game.move.startedAt < CONFIG.movementDurationMs
      ? "AGUARDE O MOVIMENTO"
      : "FIQUE SOBRE O BOTÃO";
    addMessage(nearbyCell.button.col, nearbyCell.button.row, message, "warn", now);
  }
}

function collectNearbyCapsule(now) {
  const game = state.game;
  const level = getCurrentLevel();
  const availableCells = game.cells.filter((cell) => cell.ready && !cell.active);
  const cell = availableCells.find((item) => isPlayerAtTile(game, item, now));
  if (!cell) {
    const nearbyCell = availableCells
      .filter((item) => isNear(game.playerPos, item))
      .sort((a, b) => {
        const distanceA = Math.abs(game.playerPos.col - a.col) +
          Math.abs(game.playerPos.row - a.row);
        const distanceB = Math.abs(game.playerPos.col - b.col) +
          Math.abs(game.playerPos.row - b.row);
        return distanceA - distanceB;
      })[0];
    if (nearbyCell) {
      const message = game.move && now - game.move.startedAt < CONFIG.movementDurationMs
        ? "AGUARDE O MOVIMENTO"
        : "FIQUE SOBRE A CÁPSULA";
      addMessage(nearbyCell.col, nearbyCell.row, message, "warn", now);
    }
    return false;
  }
  if (!activateCell(game, cell.id)) return false;

  const result = collectCell(game, cell.id, level, now);
  if (!result) return false;
  addMessage(
    cell.col,
    cell.row,
    `${cell.value > 0 ? "+" : ""}${cell.value}`,
    result.reflected > 0 ? "warn" : cell.value < 0 ? "negative" : "positive",
    now
  );
  assets.playSound("select");
  return true;
}

function isIceWeaponReady(game, now) {
  return game.iceWeaponMaterializationStartedAt === null ||
    now - game.iceWeaponMaterializationStartedAt >= CONFIG.iceWeaponReadyMs;
}

function shockPlayerAwayFromSentry(level, robotPosition, robotIndex, now) {
  const game = state.game;
  const robotState = game.robots[robotIndex];
  const from = { ...game.playerPos };
  if (level.goal.type === "key" || level.goal.type === "freeze-guardian") {
    game.collisionEffect = {
      col: robotPosition.col,
      row: robotPosition.row,
      startedAt: now,
      scale: level.goal.type === "freeze-guardian" ? 1.32 : 1
    };
  }

  let colDirection = Math.sign(game.playerPos.col - robotPosition.col);
  let rowDirection = Math.sign(game.playerPos.row - robotPosition.row);
  if (colDirection === 0 && rowDirection === 0) {
    const oppositeFacing = {
      up: { col: 0, row: 1 },
      down: { col: 0, row: -1 },
      left: { col: 1, row: 0 },
      right: { col: -1, row: 0 }
    }[game.facing] || { col: 0, row: 1 };
    colDirection = oppositeFacing.col;
    rowDirection = oppositeFacing.row;
  }

  const candidateOffsets = [
    { col: colDirection * 2, row: rowDirection * 2 },
    { col: colDirection, row: rowDirection },
    { col: -rowDirection * 2, row: colDirection * 2 },
    { col: rowDirection * 2, row: -colDirection * 2 },
    { col: -rowDirection, row: colDirection },
    { col: rowDirection, row: -colDirection }
  ];

  const occupiedRobotTile = (position) => getRobotDefinitions(level).some((robot, index) => {
    if (game.robots[index].destroyedAt !== null) return false;
    const positionOnMap = getRobotPosition(game, level, index);
    return positionOnMap.col === position.col && positionOnMap.row === position.row;
  });

  let destination = null;
  for (const offset of candidateOffsets) {
    const candidate = {
      col: from.col + offset.col,
      row: from.row + offset.row
    };
    if (candidate.row < 0 || candidate.row >= level.rows ||
        candidate.col < 0 || candidate.col >= level.cols) continue;
    if (level.map[candidate.row][candidate.col] === "#" ||
        level.map[candidate.row][candidate.col] === "X" ||
        level.map[candidate.row][candidate.col] === " ") continue;
    if (occupiedRobotTile(candidate)) continue;
    if (level.crystal && candidate.col === level.crystal.col && candidate.row === level.crystal.row) continue;
    destination = candidate;
    break;
  }

  if (!destination) destination = from;
  game.playerPos = destination;
  game.move = destination.col === from.col && destination.row === from.row
    ? null
    : { from, to: destination, startedAt: now };
  game.stepPhase = game.stepPhase === 0 ? 1 : 0;
  game.playerStunnedUntil = now + CONFIG.robot.laserStunMs;
  robotState.readyAt = now + CONFIG.robot.collisionCooldownMs;
  addMessage(destination.col, destination.row, "CHOQUE ELÉTRICO!", "negative", now);
  assets.playSound("step");
}

function checkRobotCollisions(level, now) {
  const game = state.game;
  getRobotDefinitions(level).forEach((robot, index) => {
    const robotState = game.robots[index];
    if (robotState.destroyedAt !== null) return;
    if (robot.kind === "laser-guard" || robot.balanceRole) {
      if (level.goal.type !== "restore-crystal") return;
      const sentriesRetracted = game.crystalBalanceComplete &&
        game.robotRetractionStartedAt !== null &&
        now - game.robotRetractionStartedAt >= CONFIG.crystalRobotRetractionMs;
      if (sentriesRetracted || now < robotState.readyAt) return;
      const robotPosition = getRobotPosition(game, level, index);
      if (robotPosition.col === game.playerPos.col &&
          robotPosition.row === game.playerPos.row) {
        shockPlayerAwayFromSentry(level, robotPosition, index, now);
      }
      return;
    }
    if (now < robotState.readyAt || !robotCollidesWithPlayer(game, level, index, now)) return;

    const robotPosition = getRobotVisualPosition(game, level, index, now);
    if (level.goal.type === "key" || level.goal.type === "freeze-guardian") {
      const isHeatField = level.goal.type === "freeze-guardian" &&
        robot.kind === "guardian";
      game.collisionEffect = {
        col: isHeatField ? game.playerPos.col : robotPosition.col,
        row: isHeatField ? game.playerPos.row : robotPosition.row,
        startedAt: now,
        scale: isHeatField ? 1.58 : level.goal.type === "freeze-guardian" ? 1.32 : 1
      };
    }
    const result = applyChargeDelta(game, robot.value, level, now);
    robotState.readyAt = now + CONFIG.robot.collisionCooldownMs;
    const valueText = `${robot.value > 0 ? "+" : ""}${robot.value}`;
    addMessage(robotPosition.col, robotPosition.row, valueText, robot.value < 0 ? "negative" : "warn", now);
    if (result.hitLowerLimit) {
      game.chargeFeedback.text = `Robô ${valueText}: limite ${level.numberLine.min} → ${game.charge}`;
    }
    assets.playSound("step");
  });
}

function fireGuardLasers(level, now) {
  if (level.goal.type !== "restore-crystal") return;

  const directions = {
    up: { col: 0, row: -1 },
    down: { col: 0, row: 1 },
    left: { col: -1, row: 0 },
    right: { col: 1, row: 0 }
  };
  const game = state.game;
  getRobotDefinitions(level).forEach((robot, index) => {
    if (robot.kind !== "laser-guard" || robot.firesLasers === false) return;
    const robotState = game.robots[index];
    if (now < robotState.readyAt) return;

    const position = getRobotPosition(game, level, index);
    const direction = directions[robot.facing];
    const deltaCol = game.playerPos.col - position.col;
    const deltaRow = game.playerPos.row - position.row;
    const distance = Math.abs(deltaCol) + Math.abs(deltaRow);
    const inFront = robot.facing === "up"
      ? deltaCol === 0 && deltaRow < 0
      : robot.facing === "down"
        ? deltaCol === 0 && deltaRow > 0
        : robot.facing === "left"
          ? deltaRow === 0 && deltaCol < 0
          : deltaRow === 0 && deltaCol > 0;
    if (!inFront || distance > robot.laserRange) return;

    let blocked = false;
    for (let step = 1; step < distance; step++) {
      const col = position.col + direction.col * step;
      const row = position.row + direction.row * step;
      if (level.map[row][col] === "#" ||
          level.map[row][col] === "X" ||
          level.map[row][col] === " ") {
        blocked = true;
        break;
      }
    }
    if (blocked) return;

    game.guardLasers.push({
      from: { ...position },
      to: { ...game.playerPos },
      startedAt: now
    });
    game.playerStunnedUntil = now + CONFIG.robot.laserStunMs;
    robotState.readyAt = now + CONFIG.robot.laserCooldownMs;
    addMessage(game.playerPos.col, game.playerPos.row, "ATINGIDO PELO LASER!", "negative", now);
    assets.playSound("step");
  });
}

function fireLaser(level, now) {
  const game = state.game;
  if (game.charge !== level.goal.targetCharge) return;
  const direction = {
    up: { col: 0, row: -1 },
    down: { col: 0, row: 1 },
    left: { col: -1, row: 0 },
    right: { col: 1, row: 0 }
  }[game.facing];
  const robots = getRobotDefinitions(level);
  const guardianIndex = robots.findIndex((robot) => robot.id === level.goal.guardianId);
  const guardian = robots[guardianIndex];
  let endpoint = { ...game.playerPos };
  let guardianHit = null;
  for (let distance = 1; distance <= Math.max(level.cols, level.rows); distance++) {
    const col = game.playerPos.col + direction.col * distance;
    const row = game.playerPos.row + direction.row * distance;
    if (row < 0 || row >= level.rows || col < 0 || col >= level.cols) break;
    if (level.map[row][col] === "#" ||
        level.map[row][col] === "X" ||
        level.map[row][col] === " ") break;
    endpoint = { col, row };
    if (!guardian || game.robots[guardianIndex].destroyedAt !== null) continue;
    const guardianPosition = getRobotPosition(game, level, guardianIndex);
    if (guardianPosition.col === col && guardianPosition.row === row) {
      guardianHit = { col, row };
    }
  }

  if (guardianHit) {
    game.robotRetractionStartedAt = now;
    game.robots.forEach((robotState, index) => {
      if (robotState.destroyedAt !== null) return;
      const robot = robots[index];
      let position = robot.route[robotState.routeIndex];
      if (robotState.move) {
        const progress = Math.min(1, Math.max(
          0,
          (now - robotState.move.startedAt) / CONFIG.robot.moveDurationMs
        ));
        const eased = progress * progress * (3 - 2 * progress);
        position = {
          col: robotState.move.from.col +
            (robotState.move.to.col - robotState.move.from.col) * eased,
          row: robotState.move.from.row +
            (robotState.move.to.row - robotState.move.from.row) * eased
        };
      }
      robotState.retractionPosition = { ...position };
      robotState.move = null;
      robotState.destroyedAt = now;
    });
    game.exitUnlocked = true;
  }

  game.laser = {
    from: { ...game.playerPos },
    to: endpoint,
    startedAt: now
  };
  applyChargeDelta(game, -game.charge, level, now);
  game.chargeFeedback.text = "DISPARO: CARGA VOLTOU A 0";
  if (guardianHit) {
    addMessage(guardianHit.col, guardianHit.row, "NO ALVO!", "positive", now);
  } else {
    addMessage(game.playerPos.col, game.playerPos.row, "LASER NÃO ACERTOU • Aponte para o robô central", "warn", now);
  }
  if (level.goal.type === "freeze-guardian") {
    assets.playSound("iceLaser");
  } else {
    assets.playSound("select");
  }
}

function fireEnergyWave(level, now) {
  const game = state.game;
  if (game.crystalBalanceComplete) return;

  const directions = {
    up: { col: 0, row: -1 },
    down: { col: 0, row: 1 },
    left: { col: -1, row: 0 },
    right: { col: 1, row: 0 }
  };
  const direction = directions[game.facing];
  const robots = getRobotDefinitions(level);
  let endpoint = { ...game.playerPos };
  let targetIndex = -1;

  for (let distance = 1; distance <= Math.max(level.cols, level.rows); distance++) {
    const col = game.playerPos.col + direction.col * distance;
    const row = game.playerPos.row + direction.row * distance;
    if (row < 0 || row >= level.rows || col < 0 || col >= level.cols) break;
    if (level.map[row][col] === "#" ||
        level.map[row][col] === "X" ||
        level.map[row][col] === " ") break;
    endpoint = { col, row };

    targetIndex = robots.findIndex((robot, index) => {
      const position = getRobotPosition(game, level, index);
      return position.col === col && position.row === row;
    });
    if (targetIndex !== -1) break;
  }

  const target = targetIndex === -1 ? null : robots[targetIndex];
  game.energyWave = {
    from: { ...game.playerPos },
    to: endpoint,
    facing: game.facing,
    targetRobotId: target ? target.id : null,
    startedAt: now
  };
  if (!target) {
    addMessage(game.playerPos.col, game.playerPos.row, "NENHUM ROBÔ NA DIREÇÃO", "warn", now);
    assets.playSound("step");
    return;
  }

  const targetPosition = getRobotPosition(game, level, targetIndex);
  if (target.balanceRole === "center") {
    addMessage(targetPosition.col, targetPosition.row, "A ONDA SÓ AFETA AS EXTREMIDADES", "warn", now);
    assets.playSound("step");
    return;
  }
  if (game.robots[targetIndex].energy >= 9) {
    addMessage(
      game.playerPos.col,
      game.playerPos.row,
      "LIMITE +9 • TENTE A OUTRA EXTREMIDADE",
      "warn",
      now
    );
    assets.playSound("step");
    return;
  }

  const centerIndex = robots.findIndex((robot) => robot.balanceRole === "center");
  const leftIndex = robots.findIndex((robot) => robot.balanceRole === "left");
  const rightIndex = robots.findIndex((robot) => robot.balanceRole === "right");
  const previousDifference = game.robots[centerIndex].energy;
  game.robots[targetIndex].energy++;
  game.robots[centerIndex].energy = Math.abs(
    game.robots[leftIndex].energy - game.robots[rightIndex].energy
  );
  game.crystalBalanceComplete = game.robots[centerIndex].energy === 0;

  if (game.crystalBalanceComplete) {
    game.crystalBarrierOpenedAt = now;
    game.robotRetractionStartedAt = now;
    game.exitUnlocked = true;
    assets.playSound("endBlock");
    addMessage(game.playerPos.col, game.playerPos.row, "EQUILÍBRIO! BARREIRA ABERTA", "positive", now);
    addMessage(
      game.playerPos.col,
      game.playerPos.row,
      "PAINEL LIBERADO!",
      "positive",
      now
    );
  } else {
    const feedback = game.robots[centerIndex].energy < previousDifference
      ? `+1 → ${game.robots[targetIndex].energy} • DIFERENÇA ${game.robots[centerIndex].energy}`
      : `+1 → ${game.robots[targetIndex].energy} • TENTE A OUTRA EXTREMIDADE`;
    addMessage(game.playerPos.col, game.playerPos.row, feedback, "positive", now);
  }
  if (!game.crystalBalanceComplete) assets.playSound("select");
}

function enterTile(level, col, row, now) {
  const game = state.game;
  const cell = game.cells.find((item) => item.col === col && item.row === row);
  if (cell) {
    if (level.goal.type === "freeze-guardian") {
      if (cell.ready) {
        addMessage(col, row, "PRESSIONE E/AÇÃO PARA COLETAR", "positive", now);
      } else if (cell.respawnAt === null) {
        addMessage(col, row, "CÁPSULA ESGOTADA", "warn", now);
      } else {
        const seconds = Math.ceil((cell.respawnAt - now) / 1000);
        addMessage(col, row, `RECARREGA EM ${seconds}s`, "warn", now);
      }
    } else {
      const keyWasSpawned = game.keySpawned;
      const result = cell.ready ? collectCell(game, cell.id, level, now) : null;
      if (result) {
        const keyJustSpawned = !keyWasSpawned && game.keySpawned;
        if (keyJustSpawned) {
          applyChargeDelta(game, 7 - game.charge, level, now);
          game.keyInstructionsModalAt =
            now + CONFIG.keyMaterializationMs + CONFIG.keyInstructionsModalDelayMs;
        }
        addMessage(col, row, `${cell.value > 0 ? "+" : ""}${cell.value}`, result.reflected > 0 ? "warn" : cell.value < 0 ? "negative" : "positive", now);
        assets.playSound(keyJustSpawned ? "teleport" : "select");
        if (game.keySpawned && !game.hasKey) {
          addMessage(level.key.col, level.key.row, "A CHAVE SURGIU!", "warn", now);
        }
      } else if (cell.ready) {
        addMessage(col, row, "ACIONE O BOTÃO", "warn", now);
      } else if (cell.respawnAt === null) {
        addMessage(col, row, "CÁPSULA ESGOTADA", "warn", now);
      } else {
        const seconds = Math.ceil((cell.respawnAt - now) / 1000);
        addMessage(col, row, `RECARREGA EM ${seconds}s`, "warn", now);
      }
    }
  }

  if (game.keySpawned && !game.hasKey && col === level.key.col && row === level.key.row) {
    game.hasKey = true;
    game.exitUnlocked = true;
    addMessage(col, row, "CHAVE COLETADA!", "warn", now);
    assets.playSound("select");
  }

  if (level.bench && col === level.bench.col && row === level.bench.row) {
    openCrystalConsole(now);
  }

  if (level.exit && col === level.exit.col && row === level.exit.row && game.exitUnlocked) {
    game.exitSequenceStartedAt = now;
    game.exitSequenceSoundFinished = false;
    assets.playSound("phaseTransition", () => {
      if (state.game === game) game.exitSequenceSoundFinished = true;
    });
  }
}

function updatePlaying(now) {
  if (input.wasPressed("Escape")) {
    if (!consoleHelpModalEl.hidden) setConsoleHelpModal(false);
    else if (state.game && state.game.consoleOpen) setConsoleOpen(false);
    else if (state.missionModalOpen) setMissionModal(false);
    else returnToMenu();
    return;
  }
  if (input.wasPressed("KeyR") && state.screen === "WON") {
    startLevel(state.currentLevelIndex, now);
    return;
  }
  if (input.wasPressed("KeyN") && state.screen === "WON" &&
      state.currentLevelIndex < LEVELS.length - 1) {
    startLevel(state.currentLevelIndex + 1, now);
    return;
  }
  if (state.screen !== "PLAYING") return;
  if (!consoleHelpModalEl.hidden) return;
  const level = getCurrentLevel();
  const game = state.game;
  if (game.consoleOpen) {
    if (input.wasPressed("KeyE") && game.puzzle.complete) {
      releaseCrystal(now);
    } else if (input.wasPressed("Enter")) {
      submitConsoleAnswer();
    } else {
      for (let digit = 0; digit <= 9; digit++) {
        if (input.wasPressed(`Digit${digit}`) || input.wasPressed(`Numpad${digit}`)) {
          enterConsoleDigit(String(digit));
          break;
        }
      }
    }
    return;
  }
  if (game.crystalReleasedAt !== null) {
    if (now - game.crystalReleasedAt >= CONFIG.crystalTeleportMs) showScreen("WON");
    return;
  }
  if (state.missionModalOpen) return;
  if (game.keyInstructionsModalAt !== null) {
    if (game.move) {
      if (now - game.move.startedAt >= CONFIG.movementDurationMs) game.move = null;
      return;
    }
    if (now < game.keyInstructionsModalAt) return;
    game.keyInstructionsModalAt = null;
    setMissionModal(true, KEY_SPAWN_INSTRUCTIONS);
    return;
  }

  if (game.exitSequenceStartedAt !== null) {
    if (game.move) {
      if (now - game.move.startedAt >= CONFIG.movementDurationMs) game.move = null;
      return;
    }
    if (now - game.exitSequenceStartedAt >= CONFIG.exitSequenceAnimationMs &&
        game.exitSequenceSoundFinished) {
      showScreen("WON");
    }
    return;
  }

  refreshCells(game, now).forEach((cell) => {
    addMessage(
      cell.col,
      cell.row,
      level.goal.type === "freeze-guardian" ? "CÁPSULA RECARREGADA" : "ENERGIA RECARREGADA",
      "positive",
      now
    );
  });
  advanceRobots(game, level, now);
  checkRobotCollisions(level, now);
  fireGuardLasers(level, now);
  if (input.wasPressed("KeyE")) {
    if (level.goal.type === "freeze-guardian") {
      if (game.charge === level.goal.targetCharge) {
        if (isIceWeaponReady(game, now)) {
          fireLaser(level, now);
        } else {
          addMessage(
            game.playerPos.col,
            game.playerPos.row,
            "ARMA DE GELO SENDO PREPARADA",
            "warn",
            now
          );
        }
      } else {
        collectNearbyCapsule(now);
      }
    } else if (level.goal.type === "restore-crystal") {
      if (level.bench && isNear(game.playerPos, level.bench)) {
        openCrystalConsole(now);
      } else {
        fireEnergyWave(level, now);
      }
    } else {
      activateNearbyCell(now);
    }
  }

  if (game.move) {
    if (now - game.move.startedAt >= CONFIG.movementDurationMs) {
      game.move = null;
    }
    return;
  }

  if (now - game.lastMoveTime < CONFIG.moveCooldownMs) return;
  if (now < game.playerStunnedUntil) return;

  if (game.turnOnlyDirection &&
      !DIRECTION_KEYS[game.turnOnlyDirection].some((code) => input.isDown(code))) {
    game.turnOnlyDirection = null;
  }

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

  if (game.turnOnlyDirection === nextFacing) return;
  if (game.facing !== nextFacing) {
    game.facing = nextFacing;
    game.turnOnlyDirection = nextFacing;
    return;
  }
  game.turnOnlyDirection = null;
  game.lastMoveTime = now;
  const nextCol = game.playerPos.col + dCol;
  const nextRow = game.playerPos.row + dRow;
  if (nextRow < 0 || nextRow >= level.rows || nextCol < 0 || nextCol >= level.cols) return;
  if (level.map[nextRow][nextCol] === "#" ||
      level.map[nextRow][nextCol] === "X" ||
      level.map[nextRow][nextCol] === " ") return;

  if (!game.crystalBalanceComplete &&
      crossesCrystalBarrier(level, game.playerPos, { col: nextCol, row: nextRow })) {
    shockPlayerAtBarrier(now);
    return;
  }

  if (level.goal.type === "restore-crystal" &&
      level.bench &&
      nextCol === level.bench.col &&
      nextRow === level.bench.row &&
      !game.crystalBalanceComplete) {
    shockPlayerAtBarrier(now);
    return;
  }

  if (level.goal.type === "freeze-guardian") {
    const guardianIndex = getRobotDefinitions(level)
      .findIndex((robot) => robot.id === level.goal.guardianId);
    const guardian = getRobotPosition(game, level, guardianIndex);
    if (guardian.col === nextCol && guardian.row === nextRow &&
        game.robots[guardianIndex].destroyedAt === null) {
      shockPlayerAwayFromSentry(level, guardian, guardianIndex, now);
      return;
    }
  }

  const crystalSentriesRetracted = game.crystalBalanceComplete &&
    game.robotRetractionStartedAt !== null &&
    now - game.robotRetractionStartedAt >= CONFIG.crystalRobotRetractionMs;
  if (level.goal.type === "restore-crystal" &&
      !crystalSentriesRetracted &&
      getRobotDefinitions(level).some((robot, index) => {
        const position = getRobotPosition(game, level, index);
        return position.col === nextCol && position.row === nextRow;
      })) {
    const robotIndex = getRobotDefinitions(level).findIndex((robot, index) => {
      const position = getRobotPosition(game, level, index);
      return position.col === nextCol && position.row === nextRow;
    });
    if (game.crystalBalanceComplete) {
      addMessage(nextCol, nextRow, "ROBÔS SE RECOLHENDO", "warn", now);
    } else {
      const robotPosition = getRobotPosition(game, level, robotIndex);
      shockPlayerAwayFromSentry(level, robotPosition, robotIndex, now);
    }
    return;
  }

  if (level.crystal && nextCol === level.crystal.col && nextRow === level.crystal.row) {
    addMessage(nextCol, nextRow, "CRISTAL EM CONTENÇÃO", "warn", now);
    return;
  }

  if (level.exit && nextCol === level.exit.col && nextRow === level.exit.row && !game.exitUnlocked) {
    addMessage(
      nextCol,
      nextRow,
      level.goal.type === "key" ? "PRECISA DA CHAVE" : "CONGELE O GUARDIÃO",
      "warn",
      now
    );
    return;
  }

  const from = { ...game.playerPos };
  const to = { col: nextCol, row: nextRow };
  game.playerPos = to;
  game.move = { from, to, startedAt: now };
  game.stepPhase = game.stepPhase === 0 ? 1 : 0;
  enterTile(level, nextCol, nextRow, now);
  checkRobotCollisions(level, now);
  if (game.exitSequenceStartedAt === null) assets.playSound("step");
}

function loop(now) {
  if (input.wasPressed("KeyM") && (state.screen === "PLAYING" || state.screen === "WON")) {
    assets.toggleMute();
    updateSoundToggleButton();
  }
  handleClicks(now);

  if (state.screen === "START" ||
      state.screen === "INSTRUCTIONS" ||
      state.screen === "CHARACTER_SELECT" ||
      state.screen === "EQUIPMENT_BRIEFING") {
    updateFlow(now);
  } else {
    updatePlaying(now);
    if (state.game) {
      renderer.drawLevel(
        getCurrentLevel(),
        getSelectedCharacter(),
        state.game,
        state.screen,
        now,
        state.currentLevelIndex < LEVELS.length - 1
      );
    }
  }

  if (state.game) {
    state.game.guardLasers = state.game.guardLasers.filter(
      (laser) => now - laser.startedAt <= CONFIG.robot.laserDurationMs
    );
    state.game.messages = state.game.messages.filter(
      (message) => now - message.createdAt < CONFIG.messageDurationMs
    );
  }
  updateHud(now);
  input.endFrame();
  requestAnimationFrame(loop);
}

async function init() {
  gameTitleEl.textContent = CONFIG.gameTitle;
  startButtonEl.textContent = CONFIG.startButtonLabel;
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
    assets.loadSound("iceLaser", CONFIG.audio.iceLaser);
    assets.loadSound("endBlock", CONFIG.audio.endBlock);
    assets.loadSound("introMusic", CONFIG.audio.introMusic);
    assets.loadSound("mainMusic", CONFIG.audio.mainMusic);
    assets.loadSound("phaseTransition", CONFIG.audio.phaseTransition);
    assets.loadSound("teleport", CONFIG.audio.teleport);
    assets.loadSound("passwordMusic", CONFIG.audio.passwordMusic);
    assets.loadSound("passwordOk", CONFIG.audio.passwordOk);
    assets.loadSound("passwordWrong", CONFIG.audio.passwordWrong);
    assets.loadSound("passwordCorrect", CONFIG.audio.passwordCorrect);
  }
  updateSoundToggleButton();
  updateCharacterPreview();
  showScreen("START");
  updateHud();
  updateResponsiveLayout();
  requestAnimationFrame(loop);
}

init();
