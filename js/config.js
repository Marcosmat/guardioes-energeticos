export const CONFIG = {
  gameTitle: "Núcleo de Energia",
  subtitle: "Escolha sua equipe de exploração tecnológica",
  startButtonLabel: "INICIAR FASE 1",
  backButtonLabel: "TROCAR PERSONAGEM",
  tileSize: 48,
  levelMapOffsetX: 8,
  levelMapOffsetY: 96,
  spriteSourceSize: 32,
  movementDurationMs: 125,
  moveCooldownMs: 125,
  mobileCameraBreakpoint: 480,
  mobileTargetTileRatio: 0.12,
  mobileMinTileSizePx: 36,
  mobileMaxTileSizePx: 48,
  mobileMaxCameraZoom: 2.4,
  mobileMinimapCellSize: 8,
  chargeAnimationMs: 520,
  messageDurationMs: 1100,
  cellRespawnMs: 30000,
  goalBlinkIntervalMs: 300,
  assets: {
    energy: "assets/sprites/energy.png",
    robot: "assets/sprites/robot.png",
    key: "assets/sprites/key.png"
  },
  colors: {
    skyOrBackdrop: "#101922",
    cardBg: "#1b2b38",
    cardSelected: "#244657",
    cardBorder: "#496779",
    accent: "#55e6f2",
    amber: "#ffbf5b",
    textPrimary: "#effaff",
    textSecondary: "#b8cbd6",
    floorLight: "#344653",
    floorDark: "#2b3b48",
    floorDetail: "#506575",
    wall: "#17232d",
    wallHighlight: "#637887",
    gridLine: "rgba(164, 213, 230, 0.12)",
    positive: "#7df0c2",
    negative: "#ff6878",
    numberLine: [
      "#c83e50", "#df6c3e", "#e7b448", "#7d8b94",
      "#548e70", "#559e70", "#5eac72", "#6dbb75",
      "#7ac77d", "#8bd384", "#a0df8e", "#b3e99b", "#c5f0aa", "#d4f5b5"
    ],
    button: "#f04b59",
    buttonPressed: "#68e5c4",
    buttonUnavailable: "#64727b",
    robotBadge: "#a92f42",
    lockedDoor: "#e47755",
    unlockedDoor: "#68e5c4"
  },
  robot: {
    moveDurationMs: 620,
    pauseDurationMs: 80,
    collisionCooldownMs: 1250
  },
  audio: {
    enabled: true,
    select: "assets/audio/select.wav",
    step: "assets/audio/step.wav"
  }
};