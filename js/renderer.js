import { CONFIG } from "./config.js";

export class Renderer {
  constructor(canvas, assets) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.ctx.imageSmoothingEnabled = false;
    this.assets = assets;
    this.lastHitboxes = [];
    this.characterSprites = new Map();
    this.camera = { zoom: 1, offsetX: 0, offsetY: 0 };
    this.minimapBounds = null;
  }

  clear() {
    const ctx = this.ctx;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = CONFIG.colors.skyOrBackdrop;
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.restore();
  }

  drawBatteryBackpack(ctx, left, top, stepPhase) {
    const r = (x, y, width, height, color) => {
      ctx.fillStyle = color;
      ctx.fillRect(left + x, top + y, width, height);
    };
    const bob = stepPhase ? 1 : 0;
    r(3, -2, 6, 2, "#455965");
    r(4, -1, 4, 1, "#b8cbd1");
    r(1, 0, 10, 19, "#111b24");
    r(2, 1, 8, 17, "#80949d");
    r(3, 3, 6, 12, "#1c3039");
    r(4, 4 + bob, 4, 10, "#49d6e5");
    r(4, 4 + bob, 1, 8, "#c4fbff");
    r(5, 5 + bob, 2, 7, "#137e91");
    r(6, 6 + bob, 1, 3, "#ffe36b");
    r(5, 8 + bob, 2, 2, "#ffe36b");
    r(4, 10 + bob, 2, 2, "#ffe36b");
    r(3, 15, 6, 1, "#a9bbc1");
    r(2, 16, 8, 2, "#536a75");
    r(3, 17, 6, 1, "#c2d0d5");
  }

  drawPixelCharacter(ctx, char, facing, stepPhase) {
    const width = 40;
    const height = 48;
    const accent = char.accentColor;
    const suit = char.fallbackColor;
    const hair = char.hairColor;
    const hairLight = char.hairHighlight;
    const outline = "#17232d";
    const darkSuit = "#263b49";
    const lightMetal = "#a9bbc3";
    const skin = "#f0bf9d";
    const skinShadow = "#c98264";
    const r = (x, y, w, h, color) => {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, w, h);
    };
    const step = stepPhase ? 2 : 0;
    const side = facing === "left" || facing === "right";
    const back = facing === "up";
    const packX = back ? 14 : side ? 1 : 1;
    const packY = 16 - (stepPhase ? 1 : 0);

    ctx.clearRect(0, 0, width, height);
    r(8, 45, 25, 2, "rgba(0, 0, 0, 0.4)");

    if (!back) this.drawBatteryBackpack(ctx, packX, packY, stepPhase);

    if (side) {
      r(15, 30, 17, 10, outline);
      r(17, 31, 13, 9, suit);
      r(18, 33, 2, 5, accent);
      r(24, 32, 4, 3, "#344d5a");
      r(28, 33, 2, 2, "#f5d166");
      r(11, 22, 18, 11, outline);
      r(13, 23, 14, 8, suit);
      r(15, 24, 10, 2, accent);
      r(21, 26, 4, 4, darkSuit);
      r(23, 26, 1, 5, "#d9e7ea");
      r(14, 31, 8, 9, "#344a57");
      r(23, 31, 8, 9, "#243846");
      r(15, 35, 6, 3, "#526b78");
      r(24, 35, 6, 3, "#536d79");
      r(14, 39, 8, 3, "#192631");
      r(23, 39, 8, 3, "#192631");
      r(14 + step, 42, 9, 4, outline);
      r(24 - step, 42, 9, 4, outline);
      r(15 + step, 43, 6, 1, "#718792");
      r(25 - step, 43, 6, 1, "#718792");
      r(13 + step, 46, 11, 2, "#111a22");
      r(23 - step, 46, 11, 2, "#111a22");
      r(26, 22, 5, 7, outline);
      r(27, 23, 3, 5, suit);
      r(29, 28, 3, 5, skinShadow);
      r(29, 28, 2, 2, skin);
      r(10, 23, 4, 9, outline);
      r(11, 24, 2, 6, accent);
      r(10, 30, 4, 5, skinShadow);
      r(11, 30, 2, 3, skin);

      r(12, 3, 18, 17, outline);
      r(14, 2, 14, 2, outline);
      r(13, 4, 16, 3, "#738a95");
      r(12, 7, 18, 7, "#617984");
      r(14, 8, 13, 5, "#9edee0");
      r(15, 8, 7, 1, "#e3ffff");
      r(23, 9, 2, 2, "#cafcff");
      r(11, 8, 4, 8, "#a6bbc4");
      r(12, 10, 3, 3, "#596f7b");
      r(14, 12, 12, 8, outline);
      r(16, 12, 10, 6, skin);
      r(19, 11, 8, 3, hair);
      r(20, 11, 4, 1, hairLight);
      r(25, 15, 1, 1, outline);
      r(28, 16, 2, 1, "#ffe0bc");
      r(23, 18, 3, 1, "#a94b4b");
      r(11, 15, 3, 4, "#687e89");
      r(12, 17, 2, 1, accent);
      return;
    }

    r(12, 30, 16, 11, outline);
    r(14, 31, 5, 10, "#344a57");
    r(21, 31, 5, 10, "#243846");
    r(15, 33, 3, 5, suit);
    r(22, 33, 3, 5, suit);
    r(13, 36, 7, 4, "#445c69");
    r(21, 36, 7, 4, "#536d79");
    r(14, 38, 5, 2, accent);
    r(22, 38, 5, 2, accent);
    r(13 + step, 40, 8, 5, outline);
    r(22 - step, 40, 8, 5, outline);
    r(14 + step, 41, 5, 2, "#82969d");
    r(23 - step, 41, 5, 2, "#82969d");
    r(12 + step, 45, 10, 2, "#111a22");
    r(21 - step, 45, 10, 2, "#111a22");
    r(14 + step, 44, 5, 1, "#c2d0d5");
    r(23 - step, 44, 5, 1, "#c2d0d5");

    r(10, 21, 20, 13, outline);
    r(12, 22, 16, 10, back ? "#334a58" : suit);
    r(13, 22, 14, 2, accent);
    r(15, 25, 10, 5, darkSuit);
    r(18, 25, 4, 4, back ? "#526976" : "#1c3039");
    r(19, 26, 2, 2, accent);
    r(12, 31, 16, 2, "#aabac0");
    r(13, 33, 14, 2, outline);
    r(16, 33, 8, 1, "#f5d166");
    r(11, 22, 3, 3, lightMetal);
    r(26, 22, 3, 3, lightMetal);
    r(12, 25, 2, 5, suit);
    r(26, 25, 2, 5, suit);
    r(11, 29, 3, 4, skinShadow);
    r(12, 29, 2, 2, skin);
    r(27, 29, 3, 4, skinShadow);
    r(27, 29, 2, 2, skin);
    r(9, 26, 3, 3, "#d8e6e9");
    r(28, 26, 3, 3, "#d8e6e9");
    r(13, 21, 2, 1, "#e6f3f5");
    r(25, 21, 2, 1, "#e6f3f5");

    if (back) {
      r(11, 20, 18, 13, outline);
      r(13, 21, 14, 10, "#3b5360");
      r(15, 23, 10, 6, "#253b48");
      r(16, 24, 8, 1, accent);
      r(16, 28, 8, 1, "#f5d166");
      r(12, 32, 16, 2, "#aabac0");
      r(10, 3, 20, 17, outline);
      r(12, 1, 16, 3, outline);
      r(12, 3, 16, 2, "#a9bbc3");
      r(11, 5, 18, 10, "#718792");
      r(13, 6, 14, 8, "#9aadb4");
      r(14, 7, 12, 5, "#4b6470");
      r(15, 8, 10, 1, accent);
      r(15, 11, 10, 1, "#dce9ec");
      r(10, 8, 3, 7, "#a9bbc3");
      r(27, 8, 3, 7, "#586f7a");
      r(12, 16, 16, 3, "#354c58");
      this.drawBatteryBackpack(ctx, packX, packY, stepPhase);
    } else {
      r(8, 22, 5, 9, outline);
      r(9, 23, 3, 6, suit);
      r(8, 29, 4, 5, skinShadow);
      r(9, 29, 2, 3, skin);
      r(27, 22, 5, 9, outline);
      r(28, 23, 3, 6, suit);
      r(29, 29, 4, 5, skinShadow);
      r(29, 29, 2, 3, skin);

      r(10, 3, 20, 17, outline);
      r(12, 1, 16, 3, outline);
      r(12, 3, 16, 2, "#8da2aa");
      r(11, 5, 18, 3, "#738a95");
      r(10, 8, 20, 7, "#526a76");
      r(12, 8, 16, 5, "#8bdde0");
      r(13, 9, 9, 1, "#e4ffff");
      r(23, 9, 3, 2, "#c4fbff");
      r(10, 8, 2, 7, "#b4c6cc");
      r(28, 8, 2, 7, "#344a57");
      r(11, 14, 18, 4, "#899da6");
      r(13, 15, 14, 3, outline);
      r(15, 17, 10, 9, outline);
      r(16, 18, 8, 7, skinShadow);
      r(17, 18, 6, 6, skin);
      r(17, 19, 4, 1, "#ffd9b8");
      r(16, 22, 1, 2, "#e5a181");
      r(23, 22, 1, 2, "#e5a181");
      r(18, 22, 1, 1, outline);
      r(22, 22, 1, 1, outline);
      r(20, 24, 1, 1, "#b8665c");
      r(19, 25, 3, 1, "#a94b4b");
      r(18, 17, 6, 2, hair);
      r(19, 17, 3, 1, hairLight);
      if (char.hairStyle === "twinTails") {
        r(13, 17, 3, 5, hair);
        r(24, 17, 3, 5, hair);
        r(13, 19, 1, 1, hairLight);
        r(25, 19, 1, 1, hairLight);
      } else if (char.hairStyle === "ponytail") {
        r(25, 17, 4, 3, hair);
        r(28, 19, 3, 4, hair);
        r(29, 20, 1, 1, hairLight);
      } else if (char.hairStyle === "spiky") {
        r(17, 15, 3, 3, hair);
        r(21, 15, 3, 3, hair);
        r(24, 16, 2, 2, hairLight);
      } else {
        r(16, 17, 3, 3, hairLight);
        r(19, 18, 3, 1, hair);
      }
      r(11, 6, 2, 7, "#6a808a");
      r(12, 8, 1, 3, "#d1e0e3");
      r(27, 6, 2, 7, "#6a808a");
      r(28, 8, 1, 3, "#d1e0e3");
    }

    if (stepPhase) {
      r(11, 23, 2, 2, skin);
      r(28, 22, 2, 2, skin);
    }
  }

  drawBatteryBackpackOnImage(x, y, size, facing, stepPhase) {
    const ctx = this.ctx;
    const scale = size / 48;
    const drawWidth = 40 * scale;
    ctx.save();
    ctx.translate(x + (size - drawWidth) / 2, y);
    ctx.scale(scale, scale);
    const left = facing === "up" ? 14 : facing === "left" ? 28 : 1;
    this.drawBatteryBackpack(ctx, left, 16 - (stepPhase ? 1 : 0), stepPhase);
    ctx.restore();
  }

  drawCharacterSprite(char, x, y, size, facing = "down", stepPhase = 0) {
    const ctx = this.ctx;
    const img = this.assets.images.get(`char_${char.id}`);
    x = Math.round(x);
    y = Math.round(y);

    if (img) {
      ctx.save();
      if (facing === "left") {
        ctx.translate(x + size, y);
        ctx.scale(-1, 1);
        ctx.drawImage(img, 0, 0, img.width, img.height, 0, 0, size, size);
      } else {
        ctx.drawImage(img, x, y, size, size);
      }
      ctx.restore();
      this.drawBatteryBackpackOnImage(x, y, size, facing, stepPhase);
      return;
    }

    const key = `${char.id}:${facing}:${stepPhase ? 1 : 0}`;
    let sprite = this.characterSprites.get(key);
    if (!sprite) {
      sprite = document.createElement("canvas");
      sprite.width = 40;
      sprite.height = 48;
      const spriteCtx = sprite.getContext("2d");
      spriteCtx.imageSmoothingEnabled = false;
      if (facing === "left") {
        spriteCtx.save();
        spriteCtx.translate(40, 0);
        spriteCtx.scale(-1, 1);
        this.drawPixelCharacter(spriteCtx, char, "right", stepPhase);
        spriteCtx.restore();
      } else {
        this.drawPixelCharacter(spriteCtx, char, facing, stepPhase);
      }
      this.characterSprites.set(key, sprite);
    }

    const drawWidth = size * (40 / 48);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(sprite, x + (size - drawWidth) / 2, y, drawWidth, size);
    ctx.restore();
  }

  drawTitleScreen(characters, selectedIndex, level) {
    const ctx = this.ctx;
    this.clear();
    this.lastHitboxes = [];
    this.camera = { zoom: 1, offsetX: 0, offsetY: 0 };
    this.minimapBounds = null;

    ctx.fillStyle = CONFIG.colors.accent;
    ctx.font = "bold 28px 'Courier New', monospace";
    ctx.textAlign = "center";
    ctx.fillText(CONFIG.gameTitle, this.canvas.width / 2, 54);
    ctx.fillStyle = CONFIG.colors.textSecondary;
    ctx.font = "14px 'Courier New', monospace";
    ctx.fillText(CONFIG.subtitle, this.canvas.width / 2, 82);
    const targetCharge = level.numberLine.keyUnlockCharge;

    if (this.canvas.clientWidth > 0 && this.canvas.clientWidth < 480) {
      this.drawCompactTitleScreen(characters, selectedIndex, targetCharge);
      return;
    }

    const cardW = 140;
    const cardH = 190;
    const gap = 12;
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
      this.drawCharacterSprite(char, x + (cardW - 104) / 2, cardY, 104);

      ctx.fillStyle = CONFIG.colors.textPrimary;
      ctx.font = "bold 16px 'Courier New', monospace";
      ctx.textAlign = "center";
      ctx.fillText(char.name, x + cardW / 2, cardY + 116);
      ctx.fillStyle = CONFIG.colors.textSecondary;
      ctx.font = "11px 'Courier New', monospace";
      ctx.fillText(char.role, x + cardW / 2, cardY + 136, cardW - 8);

      if (isSelected) {
        ctx.fillStyle = CONFIG.colors.accent;
        ctx.font = "bold 11px 'Courier New', monospace";
        ctx.fillText("[ SELECIONADO ]", x + cardW / 2, cardY + 166);
      } else {
        ctx.fillStyle = CONFIG.colors.textSecondary;
        ctx.font = "11px 'Courier New', monospace";
        ctx.fillText("TECNOLOGIA", x + cardW / 2, cardY + 166);
      }
      this.lastHitboxes.push({ id: "select_char", index: idx, x, y: cardY, w: cardW, h: cardH });
    });

    const btnW = 220;
    const btnH = 44;
    const btnX = Math.floor((this.canvas.width - btnW) / 2);
    const btnY = 335;
    ctx.fillStyle = CONFIG.colors.accent;
    ctx.fillRect(btnX, btnY, btnW, btnH);
    ctx.fillStyle = CONFIG.colors.skyOrBackdrop;
    ctx.font = "bold 16px 'Courier New', monospace";
    ctx.textAlign = "center";
    ctx.fillText(CONFIG.startButtonLabel, btnX + btnW / 2, btnY + 28);
    this.lastHitboxes.push({ id: "start_game", x: btnX, y: btnY, w: btnW, h: btnH });

    ctx.fillStyle = CONFIG.colors.cardBg;
    ctx.fillRect(24, 393, this.canvas.width - 48, 132);
    ctx.strokeStyle = CONFIG.colors.cardBorder;
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 393, this.canvas.width - 48, 132);
    ctx.fillStyle = CONFIG.colors.accent;
    ctx.font = "bold 15px 'Courier New', monospace";
    ctx.textAlign = "left";
    ctx.fillText("COMO JOGAR", 40, 416);
    ctx.fillStyle = CONFIG.colors.textPrimary;
    ctx.font = "12px 'Courier New', monospace";
    ctx.fillText("1. Chegue perto do botão vermelho e aperte E.", 40, 439);
    ctx.fillText("2. Pegue os raios para somar. Cuidado com o robô!", 40, 462);
    ctx.fillText(`3. Faça ${targetCharge}, pegue a chave dourada e vá até a porta.`, 40, 485);
    ctx.fillStyle = CONFIG.colors.textSecondary;
    ctx.fillText("Ande com as setas/WASD ou use os controles de toque.", 40, 508);
  }

  drawCompactTitleScreen(characters, selectedIndex, targetCharge) {
    const ctx = this.ctx;
    const cardW = 286;
    const cardH = 124;
    const gapX = 12;
    const gapY = 8;
    const startX = Math.floor((this.canvas.width - cardW * 2 - gapX) / 2);
    const startY = 96;

    characters.forEach((char, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = startX + col * (cardW + gapX);
      const y = startY + row * (cardH + gapY);
      const isSelected = idx === selectedIndex;
      ctx.fillStyle = isSelected ? CONFIG.colors.cardSelected : CONFIG.colors.cardBg;
      ctx.fillRect(x, y, cardW, cardH);
      ctx.strokeStyle = isSelected ? CONFIG.colors.accent : CONFIG.colors.cardBorder;
      ctx.lineWidth = isSelected ? 3 : 2;
      ctx.strokeRect(x, y, cardW, cardH);
      this.drawCharacterSprite(char, x + 7, y + 18, 88);

      const textX = x + 91;
      const textW = cardW - 101;
      ctx.textAlign = "center";
      ctx.fillStyle = CONFIG.colors.textPrimary;
      ctx.font = "bold 18px 'Courier New', monospace";
      ctx.fillText(char.name, textX + textW / 2, y + 41);
      ctx.fillStyle = CONFIG.colors.textSecondary;
      ctx.font = "13px 'Courier New', monospace";
      ctx.fillText(char.role, textX + textW / 2, y + 63, textW);
      ctx.fillStyle = isSelected ? CONFIG.colors.accent : CONFIG.colors.amber;
      ctx.font = "bold 11px 'Courier New', monospace";
      ctx.fillText(isSelected ? "SELECIONADO" : "TOQUE PARA ESCOLHER",
        textX + textW / 2, y + 94, textW);
      this.lastHitboxes.push({ id: "select_char", index: idx, x, y, w: cardW, h: cardH });
    });

    const btnW = 220;
    const btnH = 42;
    const btnX = Math.floor((this.canvas.width - btnW) / 2);
    const btnY = 360;
    ctx.fillStyle = CONFIG.colors.accent;
    ctx.fillRect(btnX, btnY, btnW, btnH);
    ctx.fillStyle = CONFIG.colors.skyOrBackdrop;
    ctx.font = "bold 16px 'Courier New', monospace";
    ctx.textAlign = "center";
    ctx.fillText(CONFIG.startButtonLabel, btnX + btnW / 2, btnY + 27);
    this.lastHitboxes.push({ id: "start_game", x: btnX, y: btnY, w: btnW, h: btnH });

    ctx.fillStyle = CONFIG.colors.cardBg;
    ctx.fillRect(24, 416, this.canvas.width - 48, 144);
    ctx.strokeStyle = CONFIG.colors.cardBorder;
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 416, this.canvas.width - 48, 144);
    ctx.textAlign = "left";
    ctx.fillStyle = CONFIG.colors.accent;
    ctx.font = "bold 15px 'Courier New', monospace";
    ctx.fillText("COMO JOGAR", 40, 439);
    ctx.fillStyle = CONFIG.colors.textPrimary;
    ctx.font = "12px 'Courier New', monospace";
    ctx.fillText("1. Toque em AÇÃO ou aperte E perto do botão.", 40, 463);
    ctx.fillText(`2. Some até ${targetCharge}, pegue a chave e vá à saída.`, 40, 486);
    ctx.fillText("3. Desvie do robô: ele tira energia!", 40, 509);
    ctx.fillStyle = CONFIG.colors.textSecondary;
    ctx.fillText("Setas ou controles de toque: mover.", 40, 532);
  }

  drawFloor(col, row) {
    const ctx = this.ctx;
    const tile = CONFIG.tileSize;
    const x = CONFIG.levelMapOffsetX + col * tile;
    const y = CONFIG.levelMapOffsetY + row * tile;
    const margin = Math.floor(tile / 8);
    ctx.fillStyle = (row + col) % 2 === 0 ? CONFIG.colors.floorLight : CONFIG.colors.floorDark;
    ctx.fillRect(x, y, tile, tile);
    ctx.fillStyle = CONFIG.colors.floorDetail;
    ctx.fillRect(x + margin, y + margin, tile - margin * 2, 2);
    ctx.fillRect(x + margin, y + tile - margin - 2, tile - margin * 2, 2);
    ctx.fillRect(x + margin, y + margin, 2, margin);
    ctx.fillRect(x + tile - margin - 2, y + tile - margin, 2, margin);
    ctx.fillStyle = CONFIG.colors.gridLine;
    ctx.strokeStyle = CONFIG.colors.gridLine;
    ctx.lineWidth = 1;
    ctx.strokeRect(x, y, tile, tile);
  }

  drawWall(col, row) {
    const ctx = this.ctx;
    const tile = CONFIG.tileSize;
    const x = CONFIG.levelMapOffsetX + col * tile;
    const y = CONFIG.levelMapOffsetY + row * tile;
    ctx.fillStyle = CONFIG.colors.wall;
    ctx.fillRect(x, y, tile, tile);
    ctx.fillStyle = CONFIG.colors.wallHighlight;
    ctx.fillRect(x + 4, y + 5, tile - 8, 4);
    ctx.fillRect(x + 8, y + 14, tile - 16, 3);
    ctx.fillStyle = "#263844";
    ctx.fillRect(x + 8, y + 23, tile - 16, 34);
    ctx.fillStyle = CONFIG.colors.accent;
    ctx.fillRect(x + 12, y + 28, 4, 4);
    ctx.fillRect(x + tile - 16, y + 28, 4, 4);
    ctx.strokeStyle = CONFIG.colors.gridLine;
    ctx.lineWidth = 1;
    ctx.strokeRect(x, y, tile, tile);
  }

  drawEnergy(item, now) {
    const ctx = this.ctx;
    const tile = CONFIG.tileSize;
    const x = CONFIG.levelMapOffsetX + item.col * tile;
    const y = CONFIG.levelMapOffsetY + item.row * tile;
    const img = this.assets.images.get("energy");
    const valueX = x + Math.floor(tile * 0.08);
    const valueY = y + 1;
    const valueW = Math.floor(tile * 0.84);
    const pulse = 0.5 + 0.5 * Math.sin(now / 260);
    const pixel = Math.max(2, Math.floor(tile / 16));
    const boltRows = [
      "0000111000",
      "0000110000",
      "0001100000",
      "0011000000",
      "0111111110",
      "0000011100",
      "0000111000",
      "0001110000",
      "0011100000",
      "0111000000"
    ];
    ctx.save();
    ctx.globalAlpha = 0.62 + pulse * 0.38;
    if (img) {
      ctx.drawImage(img, x + tile * 0.18, y + tile * 0.28, tile * 0.64, tile * 0.68);
    } else {
      ctx.fillStyle = "#102531";
      ctx.fillRect(x + tile * 0.14, y + tile * 0.33, tile * 0.72, tile * 0.63);
      ctx.fillStyle = pulse > 0.5 ? "#eaffff" : "#71e5f2";
      ctx.fillRect(x + tile * 0.16, y + tile * 0.31, tile * 0.68, 3);
      ctx.fillStyle = "#506a78";
      ctx.fillRect(x + tile * 0.16, y + tile * 0.9, tile * 0.68, 3);
      ctx.fillStyle = pulse > 0.5 ? "#49d6e5" : "#286c7a";
      ctx.fillRect(x + tile * 0.2, y + tile * 0.38, tile * 0.6, tile * 0.48);

      const boltX = x + Math.floor((tile - pixel * 10) / 2);
      const boltY = y + Math.floor(tile * 0.38);
      boltRows.forEach((row, rowIndex) => {
        [...row].forEach((filled, colIndex) => {
          if (filled !== "1") return;
          ctx.fillStyle = "#153744";
          ctx.fillRect(boltX + colIndex * pixel + 1, boltY + rowIndex * pixel + 1, pixel, pixel);
        });
      });
      boltRows.forEach((row, rowIndex) => {
        [...row].forEach((filled, colIndex) => {
          if (filled !== "1") return;
          ctx.fillStyle = rowIndex < 4 || pulse > 0.65 ? "#fff5a6" : "#ffd83e";
          ctx.fillRect(boltX + colIndex * pixel, boltY + rowIndex * pixel, pixel, pixel);
        });
      });
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(boltX + pixel * 4, boltY + pixel, pixel, 2);
      ctx.fillRect(boltX + pixel * 3, boltY + pixel * 3, pixel, 2);
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#10202a";
    ctx.fillRect(valueX, valueY, valueW, 18);
    ctx.strokeStyle = item.active ? CONFIG.colors.positive : pulse > 0.5 ? "#fff08a" : CONFIG.colors.amber;
    ctx.lineWidth = 3;
    ctx.strokeRect(valueX, valueY, valueW, 18);
    ctx.lineWidth = 1;
    ctx.fillStyle = item.active ? CONFIG.colors.positive : CONFIG.colors.textPrimary;
    ctx.font = "bold 16px 'Courier New', monospace";
    ctx.textAlign = "center";
    ctx.fillText(`+${item.value}`, x + tile / 2, valueY + 14);
    ctx.fillStyle = pulse > 0.52 ? "#ffffff" : "#82f4ff";
    ctx.fillRect(x + tile * 0.1, y + tile * 0.58, 2, 4);
    ctx.fillRect(x + tile * 0.88, y + tile * 0.7, 2, 3);
    if (pulse > 0.72) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(x + tile * 0.08, y + tile * 0.42, 3, 3);
      ctx.fillRect(x + tile * 0.84, y + tile * 0.55, 3, 3);
    }
    ctx.restore();
  }

  drawChargingCell(cell, now) {
    const ctx = this.ctx;
    const tile = CONFIG.tileSize;
    const x = CONFIG.levelMapOffsetX + cell.col * tile;
    const y = CONFIG.levelMapOffsetY + cell.row * tile;
    const seconds = Math.max(0, Math.ceil((cell.respawnAt - now) / 1000));
    ctx.fillStyle = "#1b2b35";
    ctx.fillRect(x + 9, y + 8, 30, 30);
    ctx.strokeStyle = CONFIG.colors.floorDetail;
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 9, y + 8, 30, 30);
    ctx.lineWidth = 1;
    ctx.fillStyle = CONFIG.colors.textSecondary;
    ctx.fillRect(x + 18, y + 15, 12, 12);
    ctx.fillRect(x + 22, y + 11, 4, 20);
    ctx.font = "bold 10px 'Courier New', monospace";
    ctx.textAlign = "center";
    ctx.fillText(`${seconds}s`, x + tile / 2, y + 46);
  }

  drawButton(cell) {
    const ctx = this.ctx;
    const tile = CONFIG.tileSize;
    const x = CONFIG.levelMapOffsetX + cell.button.col * tile;
    const y = CONFIG.levelMapOffsetY + cell.button.row * tile;
    const buttonX = x + 8;
    const buttonY = y + 8;
    const isActive = cell.active && cell.ready;
    const buttonColor = !cell.ready
      ? CONFIG.colors.buttonUnavailable
      : isActive
        ? CONFIG.colors.buttonPressed
        : CONFIG.colors.button;

    ctx.fillStyle = "#0e1921";
    ctx.fillRect(buttonX, buttonY + 2, 32, 32);
    ctx.fillStyle = "#71838a";
    ctx.fillRect(buttonX + 2, buttonY, 28, 30);
    ctx.fillStyle = "#bac8cc";
    ctx.fillRect(buttonX + 4, buttonY + 2, 24, 25);
    ctx.fillStyle = "#273a44";
    ctx.fillRect(buttonX + 6, buttonY + 4, 20, 21);
    ctx.fillStyle = "#131f28";
    ctx.fillRect(buttonX + 8, buttonY + 7, 16, 15);
    ctx.fillStyle = buttonColor;
    ctx.fillRect(buttonX + 9, buttonY + 6, 14, 14);
    ctx.fillStyle = !cell.ready ? "#9aa6aa" : isActive ? "#d4fff0" : "#ff9a91";
    ctx.fillRect(buttonX + 11, buttonY + 7, 9, 3);
    ctx.fillStyle = !cell.ready ? "#4c5a60" : isActive ? "#2aa989" : "#b82f3d";
    ctx.fillRect(buttonX + 10, buttonY + 17, 12, 3);
    ctx.fillStyle = "#d6e0e2";
    ctx.fillRect(buttonX + 4, buttonY + 3, 2, 2);
    ctx.fillRect(buttonX + 24, buttonY + 3, 2, 2);
    ctx.fillRect(buttonX + 4, buttonY + 22, 2, 2);
    ctx.fillRect(buttonX + 24, buttonY + 22, 2, 2);

    ctx.fillStyle = !cell.ready ? "#69777d" : isActive ? "#68e5c4" : CONFIG.colors.amber;
    ctx.fillRect(buttonX + 25, buttonY + 9, 3, 3);
    ctx.fillStyle = "#17232d";
    ctx.fillRect(buttonX + 26, buttonY + 10, 1, 1);

    ctx.fillStyle = "#dce6e8";
    ctx.fillRect(buttonX + 9, buttonY + 27, 14, 2);
    ctx.fillStyle = "#405761";
    ctx.fillRect(buttonX + 11, buttonY + 30, 10, 1);

    ctx.lineWidth = 1;

    if (cell.ready && !cell.active) {
      this.lastHitboxes.push({
        id: "cell_button",
        cellId: cell.id,
        x: buttonX - 4,
        y: buttonY - 4,
        w: 40,
        h: 40
      });
    }
  }

  drawRobot(robot, position) {
    const ctx = this.ctx;
    const tile = CONFIG.tileSize;
    const screenX = Math.round(CONFIG.levelMapOffsetX + position.col * tile);
    const screenY = Math.round(CONFIG.levelMapOffsetY + position.row * tile);
    const scale = tile / 64;
    const img = this.assets.images.get("robot");
    ctx.save();
    ctx.translate(screenX, screenY);
    ctx.scale(scale, scale);
    const x = 0;
    const y = 0;
    if (img) {
      ctx.drawImage(img, x + 8, y + 5, 48, 52);
    } else {
      ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
      ctx.fillRect(x + 14, y + 58, 36, 3);

      ctx.fillStyle = "#748b99";
      ctx.fillRect(x + 30, y + 6, 4, 8);
      ctx.fillStyle = CONFIG.colors.amber;
      ctx.fillRect(x + 27, y + 4, 10, 4);
      ctx.fillStyle = "#273c48";
      ctx.fillRect(x + 14, y + 13, 36, 20);
      ctx.fillStyle = "#a9bdc7";
      ctx.fillRect(x + 18, y + 13, 28, 4);
      ctx.fillStyle = "#748b99";
      ctx.fillRect(x + 17, y + 17, 30, 13);
      ctx.fillStyle = "#10232e";
      ctx.fillRect(x + 20, y + 19, 24, 10);
      ctx.fillStyle = "#263f4c";
      ctx.fillRect(x + 10, y + 19, 5, 9);
      ctx.fillRect(x + 49, y + 19, 5, 9);
      ctx.fillStyle = CONFIG.colors.negative;
      ctx.fillRect(x + 11, y + 21, 3, 4);
      ctx.fillRect(x + 50, y + 21, 3, 4);
      ctx.fillStyle = CONFIG.colors.accent;
      ctx.fillRect(x + 23, y + 21, 7, 4);
      ctx.fillRect(x + 34, y + 21, 7, 4);
      ctx.fillStyle = "#e9ffff";
      ctx.fillRect(x + 25, y + 22, 3, 2);
      ctx.fillRect(x + 36, y + 22, 3, 2);
      ctx.fillStyle = "#91a8b2";
      ctx.fillRect(x + 29, y + 27, 6, 2);

      ctx.fillStyle = "#607986";
      ctx.fillRect(x + 28, y + 33, 8, 4);
      ctx.fillStyle = "#8299a5";
      ctx.fillRect(x + 18, y + 36, 28, 17);
      ctx.fillStyle = "#b5c6ce";
      ctx.fillRect(x + 21, y + 36, 22, 3);
      ctx.fillStyle = "#243d49";
      ctx.fillRect(x + 23, y + 41, 18, 8);
      ctx.fillStyle = CONFIG.colors.accent;
      ctx.fillRect(x + 29, y + 43, 6, 4);
      ctx.fillStyle = CONFIG.colors.amber;
      ctx.fillRect(x + 25, y + 43, 2, 2);
      ctx.fillRect(x + 37, y + 43, 2, 2);

      ctx.fillStyle = "#91a5af";
      ctx.fillRect(x + 12, y + 37, 7, 9);
      ctx.fillRect(x + 45, y + 37, 7, 9);
      ctx.fillStyle = "#536c79";
      ctx.fillRect(x + 9, y + 44, 7, 8);
      ctx.fillRect(x + 48, y + 44, 7, 8);
      ctx.fillStyle = "#263d49";
      ctx.fillRect(x + 7, y + 51, 10, 4);
      ctx.fillRect(x + 47, y + 51, 10, 4);

      ctx.fillStyle = "#718995";
      ctx.fillRect(x + 21, y + 51, 8, 6);
      ctx.fillRect(x + 35, y + 51, 8, 6);
      ctx.fillStyle = "#344d5a";
      ctx.fillRect(x + 19, y + 56, 12, 4);
      ctx.fillRect(x + 33, y + 56, 12, 4);
    }
    ctx.fillStyle = CONFIG.colors.robotBadge;
    ctx.fillRect(17, 39, 30, 13);
    ctx.strokeStyle = "#ffe4e7";
    ctx.lineWidth = 2;
    ctx.strokeRect(17, 39, 30, 13);
    ctx.fillStyle = CONFIG.colors.negative;
    ctx.font = "bold 12px 'Courier New', monospace";
    ctx.textAlign = "center";
    ctx.fillText(`${robot.value}`, 32, 49);
    ctx.restore();
  }

  drawKey(col, row, now) {
    const ctx = this.ctx;
    const tile = CONFIG.tileSize;
    const x = CONFIG.levelMapOffsetX + col * tile;
    const y = CONFIG.levelMapOffsetY + row * tile;
    const img = this.assets.images.get("key");
    const blinkOn = Math.floor(now / CONFIG.goalBlinkIntervalMs) % 2 === 0;
    ctx.save();
    ctx.globalAlpha = blinkOn ? 1 : 0.25;
    if (img) {
      ctx.drawImage(img, x + 7, y + 5, 34, 34);
    } else {
      ctx.fillStyle = CONFIG.colors.amber;
      ctx.fillRect(x + 8, y + 10, 12, 12);
      ctx.fillRect(x + 15, y + 14, 24, 5);
      ctx.fillRect(x + 32, y + 19, 5, 9);
      ctx.fillRect(x + 27, y + 23, 5, 5);
      ctx.fillStyle = "#fff1bd";
      ctx.fillRect(x + 12, y + 14, 4, 4);
    }
    ctx.fillStyle = CONFIG.colors.amber;
    ctx.font = "bold 10px 'Courier New', monospace";
    ctx.textAlign = "center";
    ctx.fillText("CHAVE", x + tile / 2, y + 45);
    ctx.restore();
  }

  drawPortal(col, row) {
    const ctx = this.ctx;
    const tile = CONFIG.tileSize;
    const x = CONFIG.levelMapOffsetX + col * tile;
    const y = CONFIG.levelMapOffsetY + row * tile;
    ctx.fillStyle = "#18303b";
    ctx.fillRect(x + 6, y + 6, 36, 36);
    ctx.fillStyle = CONFIG.colors.accent;
    ctx.fillRect(x + 8, y + 8, 3, 32);
    ctx.fillRect(x + 37, y + 8, 3, 32);
    ctx.fillStyle = "#335866";
    ctx.fillRect(x + 14, y + 12, 20, 26);
    ctx.fillStyle = CONFIG.colors.textSecondary;
    ctx.fillRect(x + 17, y + 15, 14, 2);
    ctx.fillRect(x + 17, y + 33, 14, 2);
  }

  drawExit(level, game, now) {
    const ctx = this.ctx;
    const tile = CONFIG.tileSize;
    const x = CONFIG.levelMapOffsetX + level.exit.col * tile;
    const y = CONFIG.levelMapOffsetY + level.exit.row * tile;
    const unlocked = game.hasKey;
    const blinkOn = Math.floor(now / CONFIG.goalBlinkIntervalMs) % 2 === 0;
    ctx.save();
    if (unlocked) ctx.globalAlpha = blinkOn ? 1 : 0.25;
    ctx.fillStyle = "#533d25";
    ctx.fillRect(x + 7, y + 4, 34, 40);
    ctx.fillStyle = unlocked ? CONFIG.colors.unlockedDoor : CONFIG.colors.lockedDoor;
    ctx.fillRect(x + 11, y + 7, 26, 35);
    ctx.fillStyle = "#263945";
    ctx.fillRect(x + 14, y + 11, 20, 31);
    ctx.fillStyle = unlocked ? CONFIG.colors.unlockedDoor : CONFIG.colors.accent;
    ctx.fillRect(x + 17, y + 16, 14, 3);
    ctx.fillRect(x + 17, y + 24, 14, 3);
    ctx.fillRect(x + 17, y + 32, 14, 3);
    ctx.fillStyle = unlocked ? CONFIG.colors.positive : CONFIG.colors.amber;
    ctx.fillRect(x + 30, y + 21, 2, 2);
    ctx.restore();
  }

  drawFloatingTexts(messages, now) {
    const ctx = this.ctx;
    messages.forEach((message) => {
      const progress = Math.min(1, (now - message.createdAt) / CONFIG.messageDurationMs);
      const x = CONFIG.levelMapOffsetX + message.col * CONFIG.tileSize + CONFIG.tileSize / 2;
      const y = CONFIG.levelMapOffsetY + message.row * CONFIG.tileSize + 18 - progress * 24;
      ctx.globalAlpha = 1 - progress;
      ctx.fillStyle = message.tone === "negative"
        ? CONFIG.colors.negative
        : message.tone === "warn"
          ? CONFIG.colors.amber
          : CONFIG.colors.positive;
      ctx.font = "bold 18px 'Courier New', monospace";
      ctx.textAlign = "center";
      ctx.fillText(message.text, x, y);
    });
    ctx.globalAlpha = 1;
  }

  drawChargeMeter(level, game, now) {
    const ctx = this.ctx;
    const { min, max } = level.numberLine;
    const mobile = this.canvas.clientWidth > 0 &&
      this.canvas.clientWidth < CONFIG.mobileCameraBreakpoint;
    const cellWidth = 44;
    const barX = 12;
    const barY = 42;
    const barHeight = 36;
    const cellCenter = (value) => barX + (value - min) * cellWidth + cellWidth / 2;
    const animation = game.chargeAnimation;
    let indicator = game.charge;

    if (animation && now - animation.startedAt < CONFIG.chargeAnimationMs) {
      const progress = Math.max(0, (now - animation.startedAt) / CONFIG.chargeAnimationMs);
      if (animation.reflected > 0) {
        const bouncePoint = 0.62;
        if (progress < bouncePoint) {
          const part = progress / bouncePoint;
          indicator = animation.from + (max - animation.from) * part;
        } else {
          const part = (progress - bouncePoint) / (1 - bouncePoint);
          indicator = max + (animation.value - max) * part;
        }
      } else {
        indicator = animation.from + (animation.value - animation.from) * progress;
      }
    }

    ctx.fillStyle = "#14232e";
    ctx.fillRect(0, 0, this.canvas.width, CONFIG.levelMapOffsetY);
    if (!mobile) {
      ctx.fillStyle = CONFIG.colors.accent;
      ctx.font = "bold 12px 'Courier New', monospace";
      ctx.textAlign = "center";
      ctx.fillText("BOTÃO VERMELHO: APERTE E OU TOQUE EM AÇÃO", this.canvas.width / 2, 13);
    }

    for (let value = min; value <= max; value++) {
      const index = value - min;
      const x = barX + index * cellWidth;
      const current = value === game.charge;
      ctx.fillStyle = CONFIG.colors.numberLine[index];
      ctx.fillRect(x, barY, cellWidth - 2, barHeight);
      if (value === max) {
        ctx.strokeStyle = CONFIG.colors.amber;
        ctx.lineWidth = 4;
        ctx.strokeRect(x + 1, barY + 1, cellWidth - 4, barHeight - 2);
      }
      if (value === 0) {
        ctx.strokeStyle = CONFIG.colors.textPrimary;
        ctx.lineWidth = 3;
        ctx.strokeRect(x + 1, barY + 1, cellWidth - 4, barHeight - 2);
      }
      if (current) {
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 4;
        ctx.strokeRect(x + 2, barY + 2, cellWidth - 6, barHeight - 4);
        ctx.strokeStyle = CONFIG.colors.accent;
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 5, barY + 5, cellWidth - 12, barHeight - 10);
      }
      ctx.lineWidth = 1;
      ctx.fillStyle = value === 0 || current ? "#0e1a22" : "#101922";
      const fontSize = mobile ? (current ? 22 : 20) : (current ? 16 : 14);
      ctx.font = `bold ${fontSize}px 'Courier New', monospace`;
      ctx.textAlign = "center";
      ctx.fillText(value > 0 ? `+${value}` : `${value}`, x + (cellWidth - 2) / 2, barY + 26);
    }

    const keyX = cellCenter(max);
    ctx.fillStyle = CONFIG.colors.amber;
    ctx.fillRect(keyX - 7, barY + 5, 8, 8);
    ctx.fillRect(keyX - 5, barY + 7, 4, 4);
    ctx.fillStyle = "#17232d";
    ctx.fillRect(keyX - 4, barY + 8, 2, 2);
    ctx.fillStyle = CONFIG.colors.amber;
    ctx.fillRect(keyX + 1, barY + 7, 12, 3);
    ctx.fillRect(keyX + 8, barY + 10, 3, 4);
    ctx.fillRect(keyX + 4, barY + 10, 3, 3);
    ctx.fillStyle = CONFIG.colors.amber;
    ctx.font = `bold ${mobile ? 11 : 8}px 'Courier New', monospace`;
    ctx.textAlign = "center";
    ctx.fillText("CHAVE", keyX + 1, barY + 34);

    const pointerX = Math.round(cellCenter(Math.max(min, Math.min(max, indicator))));
    const chargeX = Math.round(cellCenter(Math.max(min, Math.min(max, game.charge))));
    const chargeText = game.charge > 0 ? `+${game.charge}` : `${game.charge}`;
    const badgeWidth = mobile ? 56 : 46;
    const badgeHeight = mobile ? 21 : 18;
    const badgeY = mobile ? 14 : 18;
    ctx.fillStyle = "#09141c";
    ctx.fillRect(chargeX - badgeWidth / 2, badgeY, badgeWidth, badgeHeight);
    ctx.strokeStyle = game.charge < 0 ? CONFIG.colors.negative : CONFIG.colors.positive;
    ctx.lineWidth = mobile ? 3 : 2;
    ctx.strokeRect(chargeX - badgeWidth / 2 + 1, badgeY + 1, badgeWidth - 2, badgeHeight - 2);
    ctx.fillStyle = game.charge < 0 ? "#ff9aa5" : "#c5ffe5";
    ctx.font = `bold ${mobile ? 21 : 16}px 'Courier New', monospace`;
    ctx.textAlign = "center";
    ctx.fillText(chargeText, chargeX, badgeY + (mobile ? 16 : 15));
    ctx.lineWidth = 1;

    ctx.fillStyle = "#eaffff";
    ctx.fillRect(pointerX - 2, 36, 4, 4);
    ctx.fillRect(pointerX - 5, 39, 10, 3);
    ctx.fillStyle = CONFIG.colors.accent;
    ctx.fillRect(pointerX - 8, 41, 16, 3);

    if (game.chargeFeedback && now - game.chargeFeedback.createdAt < CONFIG.messageDurationMs) {
      ctx.fillStyle = game.chargeFeedback.tone === "warn"
        ? CONFIG.colors.amber
        : game.chargeFeedback.tone === "negative"
          ? CONFIG.colors.negative
          : CONFIG.colors.positive;
      ctx.font = `bold ${mobile ? 16 : 14}px 'Courier New', monospace`;
      ctx.textAlign = "center";
      ctx.fillText(game.chargeFeedback.text, this.canvas.width / 2, 94);
    }
  }

  drawLevel(level, character, game, screen, now) {
    const ctx = this.ctx;
    const tile = CONFIG.tileSize;
    this.clear();
    this.lastHitboxes = [];
    this.minimapBounds = null;
    this.drawChargeMeter(level, game, now);

    let robot = level.robot.route[game.robotRouteIndex];
    if (game.robotMove) {
      const progress = Math.min(1, Math.max(0,
        (now - game.robotMove.startedAt) / CONFIG.robot.moveDurationMs));
      const eased = progress * progress * (3 - 2 * progress);
      robot = {
        col: game.robotMove.from.col + (game.robotMove.to.col - game.robotMove.from.col) * eased,
        row: game.robotMove.from.row + (game.robotMove.to.row - game.robotMove.from.row) * eased
      };
    }

    let playerCol = game.playerPos.col;
    let playerRow = game.playerPos.row;
    if (game.move) {
      const progress = Math.min(1, Math.max(0, (now - game.move.startedAt) / CONFIG.movementDurationMs));
      const eased = progress * progress * (3 - 2 * progress);
      playerCol = game.move.from.col + (game.move.to.col - game.move.from.col) * eased;
      playerRow = game.move.from.row + (game.move.to.row - game.move.from.row) * eased;
    }

    const mobile = this.canvas.clientWidth > 0 &&
      this.canvas.clientWidth < CONFIG.mobileCameraBreakpoint;
    this.camera = mobile
      ? this.getMobileCamera(level, playerCol, playerRow)
      : { zoom: 1, offsetX: 0, offsetY: 0 };

    ctx.save();
    if (mobile) {
      ctx.beginPath();
      ctx.rect(
        0,
        CONFIG.levelMapOffsetY,
        this.canvas.width,
        this.canvas.height - CONFIG.levelMapOffsetY
      );
      ctx.clip();
      ctx.translate(this.camera.offsetX, this.camera.offsetY);
      ctx.scale(this.camera.zoom, this.camera.zoom);
    }

    for (let row = 0; row < level.rows; row++) {
      for (let col = 0; col < level.cols; col++) {
        const mapCell = level.map[row][col];
        if (mapCell === "#") this.drawWall(col, row);
        else {
          this.drawFloor(col, row);
          if (mapCell === "+") this.drawPortal(col, row);
        }
      }
    }

    this.drawExit(level, game, now);
    game.cells.forEach((cell) => {
      this.drawButton(cell);
      if (cell.ready) this.drawEnergy(cell, now);
      else this.drawChargingCell(cell, now);
    });

    if (game.keySpawned && !game.hasKey) this.drawKey(level.key.col, level.key.row, now);
    this.drawRobot(level.robot, robot);
    this.drawCharacterSprite(
      character,
      CONFIG.levelMapOffsetX + playerCol * tile,
      CONFIG.levelMapOffsetY + playerRow * tile,
      tile,
      game.facing,
      game.move ? game.stepPhase : 0
    );
    this.drawFloatingTexts(game.messages, now);
    ctx.restore();

    if (mobile) this.drawMinimap(level, game, playerCol, playerRow, robot);
    if (screen === "WON") this.drawVictoryOverlay(level);
  }

  getMobileCamera(level, playerCol, playerRow) {
    const tile = CONFIG.tileSize;
    const renderScale = this.canvas.getBoundingClientRect().width / this.canvas.width;
    const targetTileSize = Math.max(
      CONFIG.mobileMinTileSizePx,
      Math.min(CONFIG.mobileMaxTileSizePx, this.canvas.clientWidth * CONFIG.mobileTargetTileRatio)
    );
    const zoom = Math.max(
      1,
      Math.min(CONFIG.mobileMaxCameraZoom, targetTileSize / (tile * renderScale))
    );
    const left = CONFIG.levelMapOffsetX;
    const top = CONFIG.levelMapOffsetY;
    const mapWidth = level.cols * tile;
    const mapHeight = level.rows * tile;
    const viewWidth = this.canvas.width / zoom;
    const viewHeight = (this.canvas.height - top) / zoom;
    const playerX = left + (playerCol + 0.5) * tile;
    const playerY = top + (playerRow + 0.5) * tile;
    const cameraLeft = mapWidth <= viewWidth
      ? left - (viewWidth - mapWidth) / 2
      : Math.max(left, Math.min(playerX - viewWidth / 2, left + mapWidth - viewWidth));
    const cameraTop = mapHeight <= viewHeight
      ? top - (viewHeight - mapHeight) / 2
      : Math.max(top, Math.min(playerY - viewHeight / 2, top + mapHeight - viewHeight));

    return {
      zoom,
      offsetX: Math.round(-cameraLeft * zoom),
      offsetY: Math.round(top - cameraTop * zoom)
    };
  }

  drawMinimap(level, game, playerCol, playerRow, robot) {
    const ctx = this.ctx;
    const cellSize = CONFIG.mobileMinimapCellSize;
    const padding = 8;
    const labelHeight = 16;
    const width = level.cols * cellSize + padding * 2;
    const height = level.rows * cellSize + padding * 2 + labelHeight;
    const x = this.canvas.width - width - 8;
    const y = CONFIG.levelMapOffsetY + 8;
    const mapX = x + padding;
    const mapY = y + padding + labelHeight;

    this.minimapBounds = { x, y, width, height };
    ctx.save();
    ctx.fillStyle = "rgba(8, 18, 26, 0.94)";
    ctx.fillRect(x, y, width, height);
    ctx.strokeStyle = CONFIG.colors.accent;
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, width, height);
    ctx.fillStyle = CONFIG.colors.textPrimary;
    ctx.font = "bold 10px 'Courier New', monospace";
    ctx.textAlign = "left";
    ctx.fillText("MAPA", mapX, y + 12);

    for (let row = 0; row < level.rows; row++) {
      for (let col = 0; col < level.cols; col++) {
        const mapCell = level.map[row][col];
        ctx.fillStyle = mapCell === "#"
          ? CONFIG.colors.wallHighlight
          : mapCell === "+"
            ? CONFIG.colors.accent
            : "#425663";
        ctx.fillRect(
          mapX + col * cellSize,
          mapY + row * cellSize,
          cellSize - 1,
          cellSize - 1
        );
      }
    }

    game.cells.forEach((cell) => {
      if (!cell.ready) return;
      ctx.fillStyle = CONFIG.colors.amber;
      ctx.fillRect(
        mapX + cell.col * cellSize + 1,
        mapY + cell.row * cellSize + 1,
        cellSize - 2,
        cellSize - 2
      );
    });

    if (game.keySpawned && !game.hasKey) {
      ctx.fillStyle = CONFIG.colors.amber;
      ctx.fillRect(
        mapX + level.key.col * cellSize + 1,
        mapY + level.key.row * cellSize + 1,
        cellSize - 2,
        cellSize - 2
      );
    }

    ctx.fillStyle = game.hasKey ? CONFIG.colors.positive : CONFIG.colors.lockedDoor;
    ctx.fillRect(
      mapX + level.exit.col * cellSize + 1,
      mapY + level.exit.row * cellSize + 1,
      cellSize - 2,
      cellSize - 2
    );
    ctx.fillStyle = CONFIG.colors.negative;
    ctx.fillRect(
      mapX + Math.round(robot.col * cellSize) + 1,
      mapY + Math.round(robot.row * cellSize) + 1,
      cellSize - 2,
      cellSize - 2
    );
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(
      mapX + Math.round(playerCol * cellSize) + 1,
      mapY + Math.round(playerRow * cellSize) + 1,
      cellSize - 2,
      cellSize - 2
    );
    ctx.restore();
  }

  drawVictoryOverlay(level) {
    const ctx = this.ctx;
    ctx.fillStyle = "rgba(7, 17, 25, 0.82)";
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.fillStyle = CONFIG.colors.accent;
    ctx.font = "bold 32px 'Courier New', monospace";
    ctx.textAlign = "center";
    ctx.fillText("FASE CONCLUÍDA!", this.canvas.width / 2, 190);
    ctx.fillStyle = CONFIG.colors.textPrimary;
    ctx.font = "16px 'Courier New', monospace";
    ctx.fillText(level.name, this.canvas.width / 2, 230);
    ctx.fillStyle = CONFIG.colors.amber;
    ctx.fillText("R: reiniciar   •   Esc: menu", this.canvas.width / 2, 274);
  }

  getHitAt(x, y) {
    if (this.minimapBounds) {
      const { x: left, y: top, width, height } = this.minimapBounds;
      if (x >= left && x <= left + width && y >= top && y <= top + height) return null;
    }
    x = (x - this.camera.offsetX) / this.camera.zoom;
    y = (y - this.camera.offsetY) / this.camera.zoom;
    for (let i = this.lastHitboxes.length - 1; i >= 0; i--) {
      const box = this.lastHitboxes[i];
      if (x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h) return box;
    }
    return null;
  }
}
