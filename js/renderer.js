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
    r(2, 0, 14, 30, "#111b24");
    r(3, 1, 12, 27, "#667a86");
    r(4, 2, 10, 24, "#a4b7bf");
    r(5, 4, 8, 19, "#1c3039");
    r(6, 5 + bob, 6, 17, "#20aebe");
    r(6, 5 + bob, 2, 15, "#d5ffff");
    r(8, 6 + bob, 3, 14, "#58e3eb");
    r(11, 7 + bob, 1, 12, "#16899a");
    r(5, 3, 8, 2, "#d4e5e9");
    r(6, 23, 6, 2, "#8ca2ac");
    r(4, 26, 10, 2, "#273b47");
    r(6, 8 + bob, 2, 3, "#fff1a1");
    r(8, 10 + bob, 3, 3, "#ffcb4f");
    r(7, 13 + bob, 3, 3, "#ffcb4f");
    r(6, 16 + bob, 4, 2, "#ffcb4f");
    r(5, 27, 8, 2, "#c9d8dd");
    r(2, 8, 2, 4, "#d2e0e4");
    r(14, 8, 2, 4, "#526772");
  }

  drawAgentPortrait(char) {
    const ctx = this.ctx;
    const portrait = this.assets.images.get(`portrait_${char.id}`);
    if (portrait) {
      const scale = Math.min(this.canvas.width / portrait.width, this.canvas.height / portrait.height);
      const width = Math.round(portrait.width * scale);
      const height = Math.round(portrait.height * scale);
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(
        portrait,
        Math.round((this.canvas.width - width) / 2),
        Math.round((this.canvas.height - height) / 2),
        width,
        height
      );
      ctx.restore();
      return;
    }

    const scale = Math.min(this.canvas.width / 96, this.canvas.height / 128);
    const offsetX = (this.canvas.width - 96 * scale) / 2;
    const offsetY = (this.canvas.height - 128 * scale) / 2;
    const r = (x, y, width, height, color) => {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, width, height);
    };
    const outline = "#101923";
    const suit = char.fallbackColor;
    const accent = char.accentColor;
    const hair = char.hairColor;
    const hairLight = char.hairHighlight;

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.translate(offsetX, offsetY);
    ctx.scale(scale, scale);

    r(0, 0, 96, 128, "#0b151e");
    r(3, 3, 90, 122, "#142630");
    r(6, 6, 84, 116, "#1a303c");
    r(0, 0, 18, 3, accent);
    r(0, 0, 3, 18, accent);
    r(78, 0, 18, 3, accent);
    r(93, 0, 3, 18, accent);
    r(0, 125, 18, 3, accent);
    r(0, 110, 3, 18, accent);
    r(78, 125, 18, 3, accent);
    r(93, 110, 3, 18, accent);
    r(15, 24, 4, 3, "#37566a");
    r(77, 29, 4, 3, "#37566a");
    r(79, 91, 4, 3, "#37566a");
    r(18, 100, 4, 3, "#37566a");
    r(24, 119, 48, 3, "#09121a");

    r(12, 43, 25, 50, outline);
    r(14, 45, 21, 46, "#788d96");
    r(17, 49, 15, 36, "#102832");
    r(19, 52, 11, 29, "#168fa2");
    r(19, 52, 3, 25, "#d7ffff");
    r(24, 54, 4, 4, "#5be5eb");
    r(23, 61, 6, 5, "#ffe15c");
    r(28, 66, 6, 5, "#ffe15c");
    r(24, 71, 6, 5, "#ffe15c");
    r(19, 76, 6, 4, "#ffe15c");
    r(17, 85, 16, 3, "#c8d6db");
    r(12, 54, 5, 14, "#344c58");
    r(32, 52, 5, 15, "#344c58");
    r(18, 46, 17, 3, "#e0edf0");
    r(21, 42, 12, 4, "#617984");

    r(35, 83, 20, 29, outline);
    r(37, 85, 16, 24, "#263947");
    r(40, 88, 10, 14, suit);
    r(38, 101, 14, 5, "#667c86");
    r(32, 108, 23, 11, outline);
    r(35, 111, 17, 4, "#718792");
    r(40, 108, 6, 3, accent);
    r(55, 83, 20, 29, outline);
    r(57, 85, 16, 24, "#263947");
    r(60, 88, 10, 14, suit);
    r(58, 101, 14, 5, "#667c86");
    r(55, 108, 25, 11, outline);
    r(59, 111, 18, 4, "#718792");
    r(63, 108, 6, 3, accent);
    r(41, 92, 11, 3, "#b8c9ce");
    r(60, 92, 11, 3, "#b8c9ce");
    r(46, 95, 4, 4, "#172630");
    r(65, 95, 4, 4, "#172630");
    r(38, 104, 13, 2, "#f5d166");
    r(61, 104, 13, 2, "#f5d166");

    r(29, 53, 48, 38, outline);
    r(32, 56, 42, 31, suit);
    r(34, 57, 38, 4, accent);
    r(38, 63, 31, 19, "#263b49");
    r(41, 65, 24, 13, "#344d5a");
    r(43, 67, 8, 8, "#142630");
    r(45, 69, 4, 4, accent);
    r(55, 66, 7, 4, "#aabcc5");
    r(56, 67, 5, 2, "#f3fbfc");
    r(38, 81, 31, 4, "#82969e");
    r(46, 81, 16, 8, outline);
    r(49, 83, 10, 4, "#f5bd4b");
    r(52, 84, 5, 2, "#fff2a1");
    r(33, 64, 5, 13, "#d4e0e3");
    r(68, 64, 5, 13, "#d4e0e3");
    r(34, 68, 3, 6, accent);
    r(69, 68, 3, 6, accent);
    r(29, 56, 8, 7, "#d4e0e3");
    r(69, 56, 8, 7, "#d4e0e3");
    r(31, 58, 5, 4, accent);
    r(70, 58, 5, 4, accent);

    r(23, 57, 15, 26, outline);
    r(25, 59, 11, 20, suit);
    r(27, 62, 6, 12, accent);
    r(22, 77, 14, 9, outline);
    r(24, 79, 10, 5, "#d4e0e3");
    r(21, 84, 13, 5, "#f0bf9d");
    r(70, 57, 15, 26, outline);
    r(72, 59, 11, 20, suit);
    r(74, 62, 6, 12, accent);
    r(71, 77, 14, 9, outline);
    r(73, 79, 10, 5, "#d4e0e3");
    r(73, 84, 13, 5, "#f0bf9d");
    r(26, 60, 8, 3, "#dff9f8");
    r(73, 60, 8, 3, "#dff9f8");

    r(28, 13, 42, 43, outline);
    r(34, 9, 32, 7, outline);
    r(37, 11, 26, 3, "#edf6f5");
    r(32, 17, 34, 8, "#80959e");
    r(29, 23, 40, 19, "#374d5a");
    r(33, 25, 32, 13, "#0d4351");
    r(35, 26, 27, 4, "#dcffff");
    r(37, 31, 23, 5, "#73dce3");
    r(32, 28, 4, 9, "#c8e3e7");
    r(65, 28, 4, 9, "#a9c2ca");
    r(31, 39, 37, 7, "#a9bbc3");
    r(34, 43, 31, 13, "#f0bf9d");
    r(37, 45, 25, 8, "#d89472");
    r(40, 46, 5, 4, outline);
    r(56, 46, 5, 4, outline);
    r(41, 47, 2, 2, "#ffffff");
    r(57, 47, 2, 2, "#ffffff");
    r(37, 50, 4, 2, "#f5a78f");
    r(61, 50, 4, 2, "#f5a78f");
    r(46, 51, 9, 2, "#ba6359");
    r(45, 53, 11, 2, "#9f4b4d");
    r(31, 42, 5, 9, "#d6e5e8");
    r(64, 42, 5, 9, "#d6e5e8");
    r(32, 45, 3, 5, accent);
    r(65, 45, 3, 5, accent);
    r(36, 42, 10, 4, hair);
    r(44, 41, 14, 4, hair);
    r(57, 42, 9, 4, hair);
    r(40, 40, 10, 3, hairLight);

    if (char.hairStyle === "twinTails") {
      r(25, 39, 7, 16, hair);
      r(67, 39, 7, 16, hair);
      r(26, 48, 5, 5, hairLight);
      r(68, 48, 5, 5, hairLight);
      r(37, 40, 7, 3, hairLight);
      r(58, 40, 7, 3, hairLight);
      r(27, 37, 5, 4, "#ffbf5b");
      r(67, 37, 5, 4, "#ffbf5b");
    } else if (char.hairStyle === "ponytail") {
      r(67, 34, 8, 8, hair);
      r(73, 40, 7, 16, hair);
      r(75, 47, 3, 6, hairLight);
      r(37, 40, 9, 3, hairLight);
    } else if (char.hairStyle === "spiky") {
      r(37, 7, 7, 9, hair);
      r(45, 3, 7, 13, hair);
      r(53, 7, 7, 9, hair);
      r(61, 5, 6, 11, hair);
      r(62, 8, 4, 4, hairLight);
    } else {
      r(32, 40, 10, 5, hairLight);
      r(41, 41, 13, 4, hair);
      r(54, 42, 10, 4, hair);
      r(63, 43, 5, 7, hair);
    }

    r(26, 48, 8, 8, "#879da5");
    r(64, 48, 8, 8, "#667d88");
    r(28, 50, 4, 4, accent);
    r(66, 50, 4, 4, accent);
    r(39, 57, 10, 3, "#f5d166");
    r(41, 57, 6, 2, "#fff1a1");
    r(32, 61, 4, 10, "#f5d166");
    r(69, 61, 4, 10, "#f5d166");
    r(34, 65, 2, 4, "#fff1a1");
    r(69, 65, 2, 4, "#fff1a1");
    ctx.restore();
    ctx.restore();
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
      r(15, 25, 3, 2, "#c7d7dc");
      r(17, 26, 2, 1, "#f5d166");
      r(18, 29, 5, 1, "#9edee0");
      r(20, 30, 2, 6, "#192a35");
      r(21, 31, 1, 4, accent);
      r(25, 32, 3, 2, "#dce9ec");
      r(17, 37, 5, 2, "#7f959f");
      r(24, 37, 5, 2, "#a8bac1");
      r(16, 40, 4, 2, "#f5d166");
      r(14, 45, 10, 1, "#c7d7dc");
      r(26, 45, 8, 1, "#c7d7dc");
      r(14, 47, 10, 1, "#516975");
      r(25, 47, 10, 1, "#516975");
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
    r(14 + step, 36, 6, 3, outline);
    r(15 + step, 36, 4, 2, "#9eafb6");
    r(16 + step, 37, 2, 1, "#e5eef0");
    r(22 - step, 36, 6, 3, outline);
    r(23 - step, 36, 4, 2, "#9eafb6");
    r(24 - step, 37, 2, 1, "#e5eef0");
    r(14 + step, 46, 8, 1, "#f5d166");
    r(21 - step, 46, 8, 1, "#f5d166");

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
    r(14, 24, 3, 3, "#d8e6e9");
    r(15, 25, 1, 1, "#ffffff");
    r(25, 24, 3, 3, "#9eafb6");
    r(26, 25, 1, 1, "#e9f4f6");
    r(15, 28, 2, 4, accent);
    r(17, 28, 1, 2, "#e4ffff");
    r(23, 27, 4, 2, "#f5d166");
    r(24, 28, 2, 1, "#fff1a1");
    r(18, 30, 1, 3, "#a9bbc3");
    r(21, 30, 1, 3, "#a9bbc3");
    r(20, 33, 2, 1, "#ffe17b");
    r(14, 31, 2, 3, "#344b58");
    r(27, 31, 2, 3, "#253945");
    r(12, 24, 1, 2, "#f5d166");
    r(30, 24, 1, 2, "#f5d166");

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
      r(14, 7, 1, 4, "#e9f4f6");
      r(15, 6, 2, 1, "#e9f4f6");
      r(24, 8, 3, 1, "#e4ffff");
      r(26, 9, 2, 2, "#d1ffff");
      r(18, 22, 1, 1, "#ffffff");
      r(22, 22, 1, 1, "#ffffff");
      r(17, 21, 2, 1, "#855347");
      r(22, 21, 2, 1, "#855347");
      r(20, 23, 1, 1, "#d38d70");
      r(17, 27, 2, 1, "#f5d166");
      r(21, 27, 2, 1, "#f5d166");
      r(18, 29, 2, 1, "#d9e7ea");
      r(24, 29, 2, 1, "#d9e7ea");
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
      ctx.fillText("ENERGIA DA SUA BATERIA:", this.canvas.width / 2, 13);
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
    const characterSize = Math.round(tile * 1.12);
    const characterInset = (characterSize - tile) / 2;
    this.drawCharacterSprite(
      character,
      CONFIG.levelMapOffsetX + playerCol * tile - characterInset,
      CONFIG.levelMapOffsetY + playerRow * tile - characterInset,
      characterSize,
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
