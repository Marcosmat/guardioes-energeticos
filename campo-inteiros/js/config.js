export const CONFIG = {
  gameTitle: "Aventura das Contas",
  subtitle: "Escolha seu personagem para iniciar",
  startButtonLabel: "INICIAR FASE 1",
  backButtonLabel: "TROCAR PERSONAGEM",
  tileSize: 64,       // Tamanho de cada célula desenhada no canvas (640 / 64 = 10 colunas; 448 / 64 = 7 linhas)
  spriteSourceSize: 32,
  moveCooldownMs: 130,
  colors: {
    skyOrBackdrop: "#1d2b24",
    cardBg: "#2b3b33",
    cardSelected: "#3b594a",
    cardBorder: "#789c88",
    accent: "#ffd166",
    textPrimary: "#f4f7f2",
    textSecondary: "#c4d4ca",
    grassLight: "#65ad4b",
    grassDark: "#589940",
    grassDetail: "#488233",
    gridLine: "rgba(255, 255, 255, 0.06)"
  },
  audio: {
    enabled: true,
    select: "assets/audio/select.wav",
    step: "assets/audio/step.wav"
  }
};