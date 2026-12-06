import { CONFIG } from "./config.js";

export class Renderer {
  constructor(canvas, assets) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.ctx.imageSmoothingEnabled = false;
    this.assets = assets;
    this.lastHitboxes = [];
  }

  clear() {
    this.ctx.save();
    this.ctx.imageSmoothingEnabled = false;
    this.ctx.fillStyle = CONFIG.colors.skyOrBackdrop;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    this.ctx.restore();
  }

  drawCharacterSprite(char, x, y, size, facing = "down", stepPhase = 0) {
    const ctx = this.ctx;
    const img = this.assets.images.get(`char_${char.id}`);

    if (img) {
      // Caso futuro: se tiver spritesheet com 4 direções (linhas: down, up, left, right)
      // e colunas de animação, você pode mapear aqui depois.
      const frameSize = img.height || CONFIG.spriteSourceSize;
      ctx.save();
      if (facing === "left") {
        ctx.translate(x + size, y);
        ctx.scale(-1, 1);
        ctx.drawImage(img, 0, 0, frameSize, frameSize, 0, 0, size, size);
      } else {
        ctx.drawImage(img, 0, 0, frameSize, frameSize, x, y, size, size);
      }
      ctx.restore();
      return;
    }

    const p = Math.max(2, Math.floor(size / 16));
    const ox = Math.floor(x + (size - p * 12) / 2);
    const oy = Math.floor(y + (size - p * 14) / 2) + (stepPhase === 1 ? -1 : 0);

    // Sombra no chão
    ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
    ctx.fillRect(ox + p, oy + p * 13, p * 10, p * 2);

    // Pernas (alternam levemente ao caminhar)
    ctx.fillStyle = "#2d3748";
    const leftLegOffset = stepPhase === 0 ? 0 : -p;
    const rightLegOffset = stepPhase === 0 ? 0 : p;
    ctx.fillRect(ox + p * 3 + (facing === "left" || facing === "right" ? leftLegOffset : 0), oy + p * 11, p * 2, p * 3);
    ctx.fillRect(ox + p * 7 + (facing === "left" || facing === "right" ? rightLegOffset : 0), oy + p * 11, p * 2, p * 3);

    // Corpo / roupa
    ctx.fillStyle = char.accentColor;
    ctx.fillRect(ox + p * 3, oy + p * 7, p * 6, p * 4);

    // Cabeça
    ctx.fillStyle = "#f2c6a0";
    ctx.fillRect(ox + p * 3, oy + p * 2, p * 6, p * 5);

    if (facing === "up") {
      // De costas: cabelo/chapéu cobre quase toda a cabeça e não mostra rosto
      ctx.fillStyle = char.fallbackColor;
      ctx.fillRect(ox + p * 2, oy + p * 1, p * 8, p * 6);
      return;
    }

    // Cabelo / chapéu (frente e lados)
    ctx.fillStyle = char.fallbackColor;
    ctx.fillRect(ox + p * 2, oy + p * 1, p * 8, p * 2);
    ctx.fillRect(ox + p * 2, oy + p * 3, p * 1, p * 2);
    ctx.fillRect(ox + p * 9, oy + p * 3, p * 1, p * 2);

    // Olhos deslocados conforme a direção horizontal
    ctx.fillStyle = "#1a1a1a";
    if (facing === "left") {
      ctx.fillRect(ox + p * 3, oy + p * 4, p, p);
      ctx.fillRect(ox + p * 5, oy + p * 4, p, p);
    } else if (facing === "right") {
      ctx.fillRect(ox + p * 6, oy + p * 4, p, p);
      ctx.fillRect(ox + p * 8, oy + p * 4, p, p);
    } else {
      ctx.fillRect(ox + p * 4, oy + p * 4, p, p);
      ctx.fillRect(ox + p * 7, oy + p * 4, p, p);
    }
  }

  drawTitleScreen(characters, selectedIndex) {
    const ctx = this.ctx;
    this.clear();
    this.lastHitboxes = [];

    // Título
    ctx.fillStyle = CONFIG.colors.accent;
    ctx.font = "bold 28px 'Courier New', monospace";
    ctx.textAlign = "center";
    ctx.fillText(CONFIG.gameTitle, this.canvas.width / 2, 54);

    ctx.fillStyle = CONFIG.colors.textSecondary;
    ctx.font = "14px 'Courier New', monospace";
    ctx.fillText(CONFIG.subtitle, this.canvas.width / 2, 82);

    // Cartões de personagens
    const cardW = 170;
    const cardH = 185;
    const gap = 24;
    const totalW = characters.length * cardW + (characters.length - 1) * gap;
    const startX = Math.floor((this.canvas.width - totalW) / 2);
    const cardY = 112;

    characters.forEach((char, idx) => {
      const x = startX + idx * (cardW + gap);
      const isSelected = idx === selectedIndex;

      ctx.fillStyle = isSelected ? CONFIG.colors.cardSelected : CONFIG.colors.cardBg;
      ctx.fillRect(x, cardY, cardW, cardH);

      ctx.strokeStyle = isSelected ? CONFIG.colors.accent : CONFIG.colors.cardBorder;
      ctx.lineWidth = isSelected ? 3 : 2;
      ctx.strokeRect(x, cardY, cardW, cardH);

      this.drawCharacterSprite(char, x + (cardW - 72) / 2, cardY + 14, 72);

      ctx.fillStyle = CONFIG.colors.textPrimary;
      ctx.font = "bold 16px 'Courier New', monospace";
      ctx.textAlign = "center";
      ctx.fillText(char.name, x + cardW / 2, cardY + 114);

      ctx.fillStyle = CONFIG.colors.textSecondary;
      ctx.font = "12px 'Courier New', monospace";
      ctx.fillText(char.role, x + cardW / 2, cardY + 136);

      if (isSelected) {
        ctx.fillStyle = CONFIG.colors.accent;
        ctx.font = "bold 12px 'Courier New', monospace";
        ctx.fillText("[ SELECIONADO ]", x + cardW / 2, cardY + 164);
      }

      this.lastHitboxes.push({
        id: "select_char",
        index: idx,
        x,
        y: cardY,
        w: cardW,
        h: cardH
      });
    });

    // Botão Iniciar
    const btnW = 220;
    const btnH = 44;
    const btnX = Math.floor((this.canvas.width - btnW) / 2);
    const btnY = 335;

    ctx.fillStyle = CONFIG.colors.accent;
    ctx.fillRect(btnX, btnY, btnW, btnH);

    ctx.fillStyle = "#18201c";
    ctx.font = "bold 16px 'Courier New', monospace";
    ctx.textAlign = "center";
    ctx.fillText(CONFIG.startButtonLabel, btnX + btnW / 2, btnY + 28);

    this.lastHitboxes.push({
      id: "start_game",
      x: btnX,
      y: btnY,
      w: btnW,
      h: btnH
    });
  }

  drawGreenFieldLevel(level, character, playerPos, facing = "down", stepPhase = 0) {
    const ctx = this.ctx;
    const tile = CONFIG.tileSize;
    const tileImg = this.assets.images.get("grass_tile");

    this.clear();
    this.lastHitboxes = [];

    for (let r = 0; r < level.rows; r++) {
      for (let c = 0; c < level.cols; c++) {
        const x = c * tile;
        const y = r * tile;

        if (tileImg) {
          ctx.drawImage(tileImg, x, y, tile, tile);
        } else {
          ctx.fillStyle = (r + c) % 2 === 0 ? CONFIG.colors.grassLight : CONFIG.colors.grassDark;
          ctx.fillRect(x, y, tile, tile);

          // Pequenos tufos de grama em pixel art
          ctx.fillStyle = CONFIG.colors.grassDetail;
          ctx.fillRect(x + 12, y + 18, 4, 8);
          ctx.fillRect(x + 16, y + 22, 4, 4);
          ctx.fillRect(x + 42, y + 40, 4, 8);
        }

        ctx.strokeStyle = CONFIG.colors.gridLine;
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, tile, tile);
      }
    }

    // Desenha personagem na célula atual
    const px = playerPos.col * tile;
    const py = playerPos.row * tile;
    this.drawCharacterSprite(character, px, py, tile, facing, stepPhase);
  }

  getHitAt(x, y) {
    for (let i = this.lastHitboxes.length - 1; i >= 0; i--) {
      const box = this.lastHitboxes[i];
      if (x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h) {
        return box;
      }
    }
    return null;
  }
}