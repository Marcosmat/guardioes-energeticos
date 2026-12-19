import { CONFIG } from "./config.js";

const TEMPERATURE_COLORS = [
  "#164f92", "#1c61a5", "#2474b8", "#2c87c9", "#3b9bd7",
  "#52adde", "#6abfe8", "#83cff0", "#a0ddf6", "#c5eafb",
  "#76858d",
  "#ffe0e0", "#ffc5c5", "#ffa9aa", "#ff8c91", "#f97580",
  "#ed596b", "#da4056", "#c92e49", "#b5233c", "#961b35"
];

function smoothstep(value) {
  const clamped = Math.max(0, Math.min(1, value));
  return clamped * clamped * (3 - 2 * clamped);
}

function getExitDoorOpenAmount(game, now) {
  if (game.exitSequenceStartedAt === null) return 0;
  const duration = CONFIG.exitSequenceAnimationMs;
  const elapsed = Math.max(0, now - game.exitSequenceStartedAt);
  const openingEnd = duration * 0.2;
  const closingStart = duration * 0.72;
  if (elapsed < openingEnd) return elapsed / openingEnd;
  if (elapsed < closingStart) return 1;
  return 1 - Math.min(1, (elapsed - closingStart) / (duration - closingStart));
}

function getExitEntryProgress(game, now) {
  if (game.exitSequenceStartedAt === null) return 0;
  const progress = (now - game.exitSequenceStartedAt) / CONFIG.exitSequenceAnimationMs;
  return smoothstep((progress - 0.18) / 0.48);
}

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

  isMobileCanvas() {
    return this.canvas.clientWidth > 0 &&
      (this.canvas.clientWidth < CONFIG.mobileCameraBreakpoint ||
        window.matchMedia("(pointer: coarse)").matches);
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

  drawFloor(col, row, groundType) {
    const ctx = this.ctx;
    const tile = CONFIG.tileSize;
    const x = CONFIG.levelMapOffsetX + col * tile;
    const y = CONFIG.levelMapOffsetY + row * tile;
    if (groundType === "oval_cavern") {
      ctx.fillStyle = "#087f85";
      ctx.fillRect(x, y, tile, tile);
      ctx.fillStyle = (row + col) % 2 === 0 ? "rgba(40, 190, 174, 0.16)" : "rgba(0, 76, 80, 0.12)";
      ctx.fillRect(x + 7, y + 9, 4, 3);
      ctx.fillRect(x + 32, y + 34, 6, 3);
      ctx.strokeStyle = "rgba(0, 32, 37, 0.16)";
      ctx.lineWidth = 1;
      ctx.strokeRect(x, y, tile, tile);
      return;
    }
    if (groundType === "hex_lab") {
      ctx.fillStyle = (row + col) % 2 === 0 ? "#293d50" : "#233647";
      ctx.fillRect(x, y, tile, tile);
      ctx.fillStyle = "rgba(80, 225, 241, 0.3)";
      ctx.fillRect(x + 5, y + 5, tile - 10, 2);
      ctx.fillStyle = "rgba(7, 18, 30, 0.5)";
      ctx.fillRect(x + 5, y + tile - 7, tile - 10, 2);
      ctx.strokeStyle = "rgba(104, 223, 239, 0.16)";
      ctx.lineWidth = 1;
      ctx.strokeRect(x, y, tile, tile);
      return;
    }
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

  drawWall(col, row, groundType) {
    const ctx = this.ctx;
    const tile = CONFIG.tileSize;
    const x = CONFIG.levelMapOffsetX + col * tile;
    const y = CONFIG.levelMapOffsetY + row * tile;
    if (groundType === "oval_cavern") {
      ctx.fillStyle = "#111a1d";
      ctx.fillRect(x, y, tile, tile);
      ctx.fillStyle = "#d4d7d3";
      ctx.fillRect(x + 3, y + 3, tile - 6, tile - 6);
      ctx.fillStyle = "#9ca4a2";
      ctx.fillRect(x + 3, y + 22, tile - 6, 4);
      ctx.fillRect(x + 22, y + 4, 4, 18);
      ctx.fillRect(x + 10, y + 27, 4, 16);
      ctx.fillStyle = "#f0f0e9";
      ctx.fillRect(x + 5, y + 5, 15, 3);
      ctx.fillRect(x + 28, y + 29, 13, 3);
      ctx.strokeStyle = "#111a1d";
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 1, y + 1, tile - 2, tile - 2);
      ctx.lineWidth = 1;
      return;
    }
    if (groundType === "hex_lab") {
      ctx.fillStyle = "#101c2a";
      ctx.fillRect(x, y, tile, tile);
      ctx.fillStyle = "#365266";
      ctx.fillRect(x + 3, y + 3, tile - 6, 5);
      ctx.fillStyle = "#1a2c3b";
      ctx.fillRect(x + 5, y + 10, tile - 10, tile - 14);
      ctx.fillStyle = "#63d9e8";
      ctx.fillRect(x + 7, y + 17, 3, 5);
      ctx.fillRect(x + tile - 10, y + 17, 3, 5);
      ctx.strokeStyle = "#080f19";
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 1, y + 1, tile - 2, tile - 2);
      ctx.lineWidth = 1;
      return;
    }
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

  drawActiveCellHalo(item, now, color) {
    if (!item.active) return;

    const ctx = this.ctx;
    const tile = CONFIG.tileSize;
    const centerX = CONFIG.levelMapOffsetX + (item.col + 0.5) * tile;
    const centerY = CONFIG.levelMapOffsetY + item.row * tile + tile * 0.62;
    const blinkOn = Math.floor(now / 350) % 2 === 0;

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(centerX, centerY, tile * 0.5, tile * 0.56, 0, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.globalAlpha = blinkOn ? 0.16 : 0.04;
    ctx.fill();
    ctx.globalAlpha = blinkOn ? 0.95 : 0.24;
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.shadowColor = color;
    ctx.shadowBlur = blinkOn ? 16 : 4;
    ctx.stroke();
    ctx.restore();
  }

  drawEnergy(item, now) {
    if (item.value < 0) {
      this.drawColdCapsule(item, now);
      return;
    }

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
    this.drawActiveCellHalo(item, now, "#fff0a6");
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
    const energyLabel = `+${item.value}`;
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 15px 'Arial Black', Arial, sans-serif";
    const energyFontSize = Math.max(
      9,
      Math.floor(15 * Math.min(1, (valueW - 6) / ctx.measureText(energyLabel).width))
    );
    ctx.font = `900 ${energyFontSize}px 'Arial Black', Arial, sans-serif`;
    ctx.textAlign = "center";
    ctx.strokeStyle = "#07151c";
    ctx.lineWidth = 2.5;
    ctx.strokeText(energyLabel, x + tile / 2, valueY + 14);
    ctx.lineWidth = 1;
    ctx.fillText(energyLabel, x + tile / 2, valueY + 14);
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

  drawColdCapsule(item, now) {
    const ctx = this.ctx;
    const tile = CONFIG.tileSize;
    const x = CONFIG.levelMapOffsetX + item.col * tile;
    const y = CONFIG.levelMapOffsetY + item.row * tile;
    const centerX = x + tile / 2;
    const pulse = 0.5 + 0.5 * Math.sin(now / 260);
    ctx.save();
    this.drawActiveCellHalo(item, now, "#8ff2ff");
    const auraRadius = 13 + pulse * 4;
    const aura = ctx.createRadialGradient(centerX, y + 33, 3, centerX, y + 33, auraRadius);
    aura.addColorStop(0, "rgba(137, 240, 255, 0.4)");
    aura.addColorStop(0.62, "rgba(105, 223, 250, 0.22)");
    aura.addColorStop(1, "rgba(105, 223, 250, 0)");
    ctx.globalAlpha = 0.82 + pulse * 0.18;
    ctx.fillStyle = aura;
    ctx.fillRect(centerX - auraRadius, y + 33 - auraRadius, auraRadius * 2, auraRadius * 2);
    ctx.globalAlpha = 0.22 + pulse * 0.28;
    ctx.shadowColor = "#8ff2ff";
    ctx.shadowBlur = 7 + pulse * 9;
    ctx.strokeStyle = pulse > 0.5 ? "#d9fbff" : "#72dff4";
    ctx.lineWidth = 2;
    ctx.strokeRect(centerX - 12, y + 18, 24, 29);
    ctx.shadowBlur = 0;
    const capsuleAlpha = 0.72 + pulse * 0.28;
    ctx.globalAlpha = capsuleAlpha;
    ctx.fillStyle = "#10202a";
    ctx.fillRect(x + 5, y + 1, tile - 10, 18);
    ctx.strokeStyle = pulse > 0.5 ? "#c9fbff" : "#6bd9f2";
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 5, y + 1, tile - 10, 18);
    const capsuleLabel = `${item.value}`;
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 15px 'Arial Black', Arial, sans-serif";
    const capsuleFontSize = Math.max(
      9,
      Math.floor(15 * Math.min(1, (tile - 16) / ctx.measureText(capsuleLabel).width))
    );
    ctx.font = `900 ${capsuleFontSize}px 'Arial Black', Arial, sans-serif`;
    ctx.textAlign = "center";
    ctx.strokeStyle = "#07151c";
    ctx.lineWidth = 2.5;
    ctx.strokeText(capsuleLabel, centerX, y + 14);
    ctx.lineWidth = 1;
    ctx.fillText(capsuleLabel, centerX, y + 14);
    ctx.globalAlpha = capsuleAlpha;
    ctx.fillStyle = "#082a39";
    ctx.fillRect(centerX - 5, y + 19, 10, 3);
    ctx.fillRect(centerX - 8, y + 22, 16, 3);
    ctx.fillRect(centerX - 10, y + 25, 20, 15);
    ctx.fillRect(centerX - 8, y + 40, 16, 4);
    ctx.fillRect(centerX - 5, y + 44, 10, 2);
    ctx.fillStyle = "#247f9c";
    ctx.fillRect(centerX - 5, y + 20, 10, 3);
    ctx.fillRect(centerX - 7, y + 23, 14, 3);
    ctx.fillRect(centerX - 9, y + 26, 18, 13);
    ctx.fillRect(centerX - 7, y + 39, 14, 4);
    ctx.fillStyle = "#c8f8ff";
    ctx.fillRect(centerX - 5, y + 24, 10, 17);
    ctx.fillStyle = "#1a6078";
    ctx.fillRect(centerX - 3, y + 28, 7, 10);
    ctx.fillStyle = pulse > 0.5 ? "#71efff" : "#35bcd9";
    ctx.fillRect(centerX - 2, y + 30, 5, 6);
    ctx.fillStyle = "#f1ffff";
    ctx.fillRect(centerX - 4, y + 21, 8, 2);
    ctx.fillRect(centerX - 4, y + 41, 8, 2);
    ctx.fillRect(centerX - 1, y + 30, 2, 6);
    ctx.fillRect(centerX - 3, y + 32, 6, 2);
    ctx.restore();
  }

  drawChargingCell(cell, now) {
    const ctx = this.ctx;
    const tile = CONFIG.tileSize;
    const x = CONFIG.levelMapOffsetX + cell.col * tile;
    const y = CONFIG.levelMapOffsetY + cell.row * tile;
    if (cell.respawnAt === null) {
      ctx.fillStyle = "#153744";
      ctx.fillRect(x + 8, y + 11, 32, 27);
      ctx.strokeStyle = "#62808a";
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 8, y + 11, 32, 27);
      ctx.fillStyle = "#8ea6ab";
      ctx.fillRect(x + 14, y + 17, 20, 3);
      ctx.fillRect(x + 18, y + 23, 12, 3);
      ctx.font = "bold 8px 'Courier New', monospace";
      ctx.textAlign = "center";
      ctx.fillText("ESGOTADA", x + tile / 2, y + 47);
      ctx.lineWidth = 1;
      return;
    }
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
    const timerLabel = `${seconds}s`;
    const timerX = x + 5;
    const timerY = y + 35;
    const timerWidth = tile - 10;
    ctx.fillStyle = "#07131c";
    ctx.fillRect(timerX, timerY, timerWidth, 13);
    ctx.strokeStyle = "#8ff1ff";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(timerX + 0.5, timerY + 0.5, timerWidth - 1, 12);
    ctx.font = "900 12px 'Arial Black', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#02080d";
    ctx.strokeText(timerLabel, x + tile / 2, timerY + 6.5);
    ctx.fillStyle = "#ffffff";
    ctx.fillText(timerLabel, x + tile / 2, timerY + 6.5);
    ctx.textBaseline = "alphabetic";
    ctx.lineWidth = 1;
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

  drawRobot(robot, position, poweredDown = false, sinkProgress = 0) {
    const ctx = this.ctx;
    const tile = CONFIG.tileSize;
    const screenX = Math.round(CONFIG.levelMapOffsetX + position.col * tile);
    const screenY = Math.round(CONFIG.levelMapOffsetY + position.row * tile);
    const img = this.assets.images.get("robot");
    const isCentralRobot = robot.balanceRole === "center";
    const isThermalRobot = robot.kind === "heater" ||
      robot.kind === "guardian" ||
      robot.kind === "laser-guard" ||
      Boolean(robot.balanceRole);
    const armor = poweredDown ? "#727a7e" : isCentralRobot ? "#79283e" : isThermalRobot ? "#a83246" : "#748b99";
    const armorLight = poweredDown ? "#a8adaf" : isCentralRobot ? "#ff8392" : isThermalRobot ? "#f06a7a" : "#a9bdc7";
    const armorDark = poweredDown ? "#454c4f" : isCentralRobot ? "#451b2b" : isThermalRobot ? "#5d2635" : "#263f4c";
    const scale = tile / 64 * (isCentralRobot ? 1.24 : 1);
    const robotSize = 64 * scale;
    const descent = smoothstep((sinkProgress - 0.18) / 0.82);
    const robotScale = 1 - descent * 0.45;
    const fade = smoothstep((sinkProgress - 0.58) / 0.42);
    ctx.save();
    ctx.globalAlpha *= 1 - fade;
    ctx.translate(
      screenX + (tile - robotSize * robotScale) / 2,
      screenY + (tile - robotSize * robotScale) / 2 + descent * tile * 0.62
    );
    ctx.scale(scale * robotScale, scale * robotScale);
    const x = 0;
    const y = 0;
    if (isCentralRobot) {
      ctx.fillStyle = poweredDown ? "#555d61" : "#481c2d";
      ctx.beginPath();
      ctx.moveTo(5, 18);
      ctx.lineTo(13, 11);
      ctx.lineTo(51, 11);
      ctx.lineTo(59, 18);
      ctx.lineTo(61, 34);
      ctx.lineTo(51, 39);
      ctx.lineTo(13, 39);
      ctx.lineTo(3, 34);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = poweredDown ? "#a4abad" : "#ff768a";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    if (img) {
      if (poweredDown) ctx.filter = "grayscale(1) brightness(0.72)";
      else if (isThermalRobot) ctx.filter = "sepia(1) saturate(8) hue-rotate(300deg)";
      ctx.drawImage(img, x + 8, y + 5, 48, 52);
      ctx.filter = "none";
    } else {
      if (poweredDown) ctx.filter = "grayscale(1) brightness(0.72)";
      ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
      ctx.fillRect(x + 14, y + 58, 36, 3);

      ctx.fillStyle = armor;
      ctx.fillRect(x + 30, y + 6, 4, 8);
      ctx.fillStyle = CONFIG.colors.amber;
      ctx.fillRect(x + 27, y + 4, 10, 4);
      ctx.fillStyle = armorDark;
      ctx.fillRect(x + 14, y + 13, 36, 20);
      ctx.fillStyle = armorLight;
      ctx.fillRect(x + 18, y + 13, 28, 4);
      ctx.fillStyle = armor;
      ctx.fillRect(x + 17, y + 17, 30, 13);
      ctx.fillStyle = "#10232e";
      ctx.fillRect(x + 20, y + 19, 24, 10);
      ctx.fillStyle = armorDark;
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
      ctx.fillStyle = armorLight;
      ctx.fillRect(x + 18, y + 36, 28, 17);
      ctx.fillStyle = isThermalRobot ? "#ffacb7" : "#b5c6ce";
      ctx.fillRect(x + 21, y + 36, 22, 3);
      ctx.fillStyle = armorDark;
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
      ctx.fillStyle = armorDark;
      ctx.fillRect(x + 7, y + 51, 10, 4);
      ctx.fillRect(x + 47, y + 51, 10, 4);

      ctx.fillStyle = "#718995";
      ctx.fillRect(x + 21, y + 51, 8, 6);
      ctx.fillRect(x + 35, y + 51, 8, 6);
      ctx.fillStyle = "#344d5a";
      ctx.fillRect(x + 19, y + 56, 12, 4);
      ctx.fillRect(x + 33, y + 56, 12, 4);
      ctx.filter = "none";
    }
    if (isCentralRobot) {
      ctx.fillStyle = poweredDown ? "#737b7f" : "#962d46";
      ctx.strokeStyle = poweredDown ? "#b3babc" : "#ff9ba7";
      ctx.lineWidth = 2;
      ctx.fillRect(3, 19, 13, 15);
      ctx.strokeRect(3, 19, 13, 15);
      ctx.fillRect(48, 19, 13, 15);
      ctx.strokeRect(48, 19, 13, 15);
      ctx.fillStyle = poweredDown ? "#c4c9ca" : "#ffd16b";
      ctx.fillRect(7, 24, 4, 4);
      ctx.fillRect(53, 24, 4, 4);
    }
    if (robot.kind === "laser-guard" && robot.firesLasers !== false) {
      const emitter = {
        up: [27, 4, 10, 5],
        down: [27, 55, 10, 5],
        left: [5, 23, 6, 10],
        right: [53, 23, 6, 10]
      }[robot.facing];
      ctx.fillStyle = "#ff284d";
      ctx.shadowColor = "#ff284d";
      ctx.shadowBlur = 8;
      ctx.fillRect(...emitter);
      ctx.shadowBlur = 0;
    }
    ctx.fillStyle = poweredDown
      ? "#596367"
      : isThermalRobot ? "#a91e37" : CONFIG.colors.robotBadge;
    const isGuardian = robot.kind === "guardian";
    const badgeX = isCentralRobot ? 12 : isGuardian ? 15 : 15;
    const badgeWidth = isCentralRobot ? 40 : isGuardian ? 34 : 34;
    const badgeHeight = isCentralRobot ? 15 : isGuardian ? 15 : 14;
    ctx.fillRect(badgeX, 38, badgeWidth, badgeHeight);
    ctx.strokeStyle = poweredDown ? "#abb3b6" : "#ffe4e7";
    ctx.lineWidth = 2;
    ctx.strokeRect(badgeX, 38, badgeWidth, badgeHeight);
    ctx.fillStyle = poweredDown
      ? "#d0d5d6"
      : (robot.balanceRole || robot.kind === "laser-guard")
        ? "#ffffff"
        : CONFIG.colors.negative;
    ctx.font = robot.balanceRole
      ? "bold 10px 'Courier New', monospace"
      : robot.kind === "laser-guard"
        ? "bold 10px 'Courier New', monospace"
        : isGuardian
          ? "900 18px 'Arial Black', Arial, sans-serif"
          : "900 16px 'Arial Black', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    const badgeText = robot.balanceRole
      ? (poweredDown ? "OFF" : isCentralRobot ? "CORE" : "ON")
      : robot.kind === "laser-guard" ? "LASER" : `${robot.value > 0 ? "+" : ""}${robot.value}`;
    ctx.shadowColor = poweredDown ? "transparent" : "#02080d";
    ctx.shadowBlur = 2;
    ctx.lineJoin = "round";
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#07131c";
    ctx.strokeText(badgeText, 32, 50);
    ctx.shadowBlur = 0;
    ctx.fillStyle = poweredDown
      ? "#d0d5d6"
      : isGuardian
        ? "#fff4a8"
        : "#ffffff";
    ctx.fillText(badgeText, 32, 50);
    ctx.restore();
  }

  drawPhaseOneElectricEffect(position, now) {
    const ctx = this.ctx;
    const tile = CONFIG.tileSize;
    const centerX = CONFIG.levelMapOffsetX + (position.col + 0.5) * tile;
    const centerY = CONFIG.levelMapOffsetY + (position.row + 0.5) * tile;
    const phase = Math.floor(now / 110);

    ctx.save();
    ctx.lineCap = "butt";
    ctx.lineJoin = "miter";
    ctx.globalAlpha = 0.75 + (phase % 2) * 0.25;
    [-1, 1].forEach((side, index) => {
      ctx.save();
      ctx.translate(centerX + side * tile * 0.34, centerY);
      ctx.scale(side, 1);
      ctx.beginPath();
      ctx.moveTo(0, -3);
      ctx.lineTo(9, -3);
      ctx.lineTo(9, -6);
      ctx.lineTo(19, 0);
      ctx.lineTo(9, 6);
      ctx.lineTo(9, 3);
      ctx.lineTo(0, 3);
      ctx.lineTo(4, 0);
      ctx.closePath();
      ctx.shadowColor = "#6eeeff";
      ctx.shadowBlur = 7;
      ctx.strokeStyle = "#dfffff";
      ctx.lineWidth = 2;
      ctx.fillStyle = "#72efff";
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });
    ctx.restore();
  }

  drawCollisionArc(effect, now) {
    if (!effect) return;
    const elapsed = now - effect.startedAt;
    if (elapsed < 0 || elapsed > CONFIG.robot.collisionEffectMs) return;

    const ctx = this.ctx;
    const tile = CONFIG.tileSize;
    const centerX = CONFIG.levelMapOffsetX + (effect.col + 0.5) * tile;
    const centerY = CONFIG.levelMapOffsetY + (effect.row + 0.5) * tile;
    const progress = elapsed / CONFIG.robot.collisionEffectMs;
    const fade = 1 - progress;
    const effectScale = effect.scale || 1;
    const radius = tile * (0.24 + progress * 0.42) * effectScale;

    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    ctx.globalAlpha = fade;
    ctx.shadowColor = "#80efff";
    ctx.shadowBlur = 12;
    ctx.strokeStyle = "#dfffff";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, radius, -Math.PI * 0.92, -Math.PI * 0.12);
    ctx.stroke();

    ctx.strokeStyle = "#42daf4";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.82, Math.PI * 0.08, Math.PI * 0.88);
    ctx.stroke();

    ctx.globalAlpha = fade * 0.9;
    ctx.fillStyle = "#efffff";
    for (let spark = 0; spark < 6; spark++) {
      const angle = (spark / 6) * Math.PI * 2 + elapsed * 0.012;
      const distance = radius * (0.72 + (spark % 2) * 0.28);
      const length = tile * (0.08 + (spark % 3) * 0.025) * effectScale;
      ctx.beginPath();
      ctx.moveTo(
        Math.cos(angle) * distance,
        Math.sin(angle) * distance
      );
      ctx.lineTo(
        Math.cos(angle) * (distance + length),
        Math.sin(angle) * (distance + length)
      );
      ctx.strokeStyle = spark % 2 ? "#72efff" : "#fff1a1";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();
  }

  drawRobotCompartment(position, progress, now) {
    const ctx = this.ctx;
    const tile = CONFIG.tileSize;
    const x = CONFIG.levelMapOffsetX + position.col * tile;
    const y = CONFIG.levelMapOffsetY + position.row * tile;
    const opening = smoothstep(progress / 0.38);
    const panelSlide = opening * tile * 0.12;
    const panelAlpha = 1 - opening;
    const pulse = 0.5 + 0.5 * Math.sin(now / 90);

    ctx.save();
    ctx.fillStyle = "#07131c";
    ctx.beginPath();
    ctx.moveTo(x + 5, y + 24);
    ctx.lineTo(x + tile - 5, y + 24);
    ctx.lineTo(x + tile - 11, y + tile - 3);
    ctx.lineTo(x + 11, y + tile - 3);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#5e7d89";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#12313d";
    ctx.fillRect(x + 12, y + 29, tile - 24, tile - 34);
    ctx.fillStyle = "#55d9e8";
    ctx.globalAlpha = opening * (0.45 + pulse * 0.4);
    ctx.fillRect(x + 14, y + 31, 2, tile - 38);
    ctx.fillRect(x + tile - 16, y + 31, 2, tile - 38);

    ctx.globalAlpha = panelAlpha;
    ctx.fillStyle = "#526c78";
    ctx.fillRect(x + 6 - panelSlide, y + 27, tile / 2 - 7, 11);
    ctx.fillRect(x + tile / 2 + panelSlide, y + 27, tile / 2 - 7, 11);
    ctx.strokeStyle = "#c1d9df";
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 6 - panelSlide, y + 27, tile / 2 - 7, 11);
    ctx.strokeRect(x + tile / 2 + panelSlide, y + 27, tile / 2 - 7, 11);
    ctx.fillStyle = "#d5a95b";
    ctx.fillRect(x + 10 - panelSlide, y + 30, 4, 2);
    ctx.fillRect(x + tile - 14 + panelSlide, y + 30, 4, 2);
    ctx.restore();
  }

  drawRobotEnergy(robot, position, robotState, game, now) {
    if (robotState.energy === null) return;

    const ctx = this.ctx;
    const tile = CONFIG.tileSize;
    const centerX = CONFIG.levelMapOffsetX + (position.col + 0.5) * tile;
    const topY = CONFIG.levelMapOffsetY + position.row * tile - 29;
    const isBalanced = robot.balanceRole === "center" && robotState.energy === 0;
    const accent = game.crystalBalanceComplete
      ? "#b3bec2"
      : isBalanced
        ? "#7dffc1"
        : robot.balanceRole === "center"
          ? "#ffd46b"
          : robot.balanceRole === "left"
            ? "#62edff"
            : "#ffd166";
    const pulseTarget = game.energyWave &&
      game.energyWave.targetRobotId === robot.id &&
      now - game.energyWave.startedAt < CONFIG.energyWaveDurationMs;

    ctx.save();
    ctx.fillStyle = "#07131c";
    ctx.fillRect(centerX - 39, topY, 78, 27);
    ctx.fillStyle = "#122a37";
    ctx.fillRect(centerX - 36, topY + 2, 72, 23);
    ctx.strokeStyle = accent;
    ctx.lineWidth = pulseTarget ? 3 : 2;
    ctx.shadowColor = accent;
    ctx.shadowBlur = pulseTarget ? 12 : 4;
    ctx.strokeRect(centerX - 38, topY + 1, 76, 25);
    ctx.shadowBlur = 0;
    ctx.textAlign = "center";
    ctx.fillStyle = accent;
    ctx.font = "900 18px 'Arial Black', Arial, sans-serif";
    ctx.lineJoin = "round";
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#07131c";
    ctx.strokeText(
      `${robotState.energy > 0 ? "+" : ""}${robotState.energy}`,
      centerX,
      topY + 18
    );
    ctx.fillText(
      `${robotState.energy > 0 ? "+" : ""}${robotState.energy}`,
      centerX,
      topY + 18
    );
    ctx.restore();
  }

  drawHeatField(robot, position, now) {
    const radius = robot.heatRadius || 0;
    if (radius === 0) return;

    const ctx = this.ctx;
    const tile = CONFIG.tileSize;
    const centerCol = Math.round(position.col);
    const centerRow = Math.round(position.row);
    const pulse = 0.5 + 0.5 * Math.sin(now / 170);
    if (robot.kind === "guardian") {
      this.drawGuardianHeatField(centerCol, centerRow, radius, now);
      return;
    }

    ctx.save();
    for (let rowOffset = -radius; rowOffset <= radius; rowOffset++) {
      for (let colOffset = -radius; colOffset <= radius; colOffset++) {
        const distance = Math.abs(colOffset) + Math.abs(rowOffset);
        if (distance > radius) continue;
        const col = centerCol + colOffset;
        const row = centerRow + rowOffset;
        const x = CONFIG.levelMapOffsetX + col * tile;
        const y = CONFIG.levelMapOffsetY + row * tile;
        const strength = (radius + 1 - distance) / (radius + 1);
        ctx.globalAlpha = 0.2 + strength * 0.22 + pulse * 0.08;
        ctx.fillStyle = distance === 0 ? "#ff8b38" : "#e34a2d";
        ctx.fillRect(x + 3, y + 3, tile - 6, tile - 6);
        ctx.globalAlpha = 0.22 + strength * 0.2 + pulse * 0.08;
        ctx.fillStyle = distance === 0 ? "#ffe09a" : "#ff9a4f";
        if (colOffset === 0) {
          ctx.fillRect(x + 18, y + 4, 12, tile - 8);
        } else {
          ctx.fillRect(x + 4, y + 18, tile - 8, 12);
        }
        ctx.globalAlpha = 0.45 + pulse * 0.3;
        ctx.fillStyle = "#ffe4a3";
        ctx.fillRect(x + (col * 7 + row * 3) % 31 + 8, y + 11, 3, 3);
      }
    }
    ctx.restore();
  }

  drawGuardianHeatField(centerCol, centerRow, radius, now) {
    const ctx = this.ctx;
    const tile = CONFIG.tileSize;
    const centerX = CONFIG.levelMapOffsetX + (centerCol + 0.5) * tile;
    const centerY = CONFIG.levelMapOffsetY + (centerRow + 0.5) * tile;
    const extent = (radius + 0.5) * tile;
    const halfTile = tile / 2;
    const pulse = 0.5 + 0.5 * Math.sin(now / 150);
    const boundary = [
      [centerX - halfTile, centerY - extent],
      [centerX + halfTile, centerY - extent],
      [centerX + extent, centerY - halfTile],
      [centerX + extent, centerY + halfTile],
      [centerX + halfTile, centerY + extent],
      [centerX - halfTile, centerY + extent],
      [centerX - extent, centerY + halfTile],
      [centerX - extent, centerY - halfTile]
    ];
    const traceBoundary = () => {
      ctx.beginPath();
      boundary.forEach(([x, y], index) => {
        if (index === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
    };

    ctx.save();
    traceBoundary();
    ctx.clip();

    const glowRadius = radius * tile;
    const aura = ctx.createRadialGradient(
      centerX,
      centerY,
      tile * 0.2,
      centerX,
      centerY,
      glowRadius
    );
    aura.addColorStop(0, "rgba(255, 70, 24, 0.42)");
    aura.addColorStop(0.4, "rgba(255, 64, 30, 0.24)");
    aura.addColorStop(1, "rgba(255, 64, 30, 0.06)");
    ctx.fillStyle = aura;
    ctx.fillRect(centerX - extent, centerY - extent, extent * 2, extent * 2);

    for (let rowOffset = -radius; rowOffset <= radius; rowOffset++) {
      for (let colOffset = -radius; colOffset <= radius; colOffset++) {
        const distance = Math.abs(colOffset) + Math.abs(rowOffset);
        if (distance > radius) continue;

        const x = CONFIG.levelMapOffsetX + (centerCol + colOffset) * tile;
        const y = CONFIG.levelMapOffsetY + (centerRow + rowOffset) * tile;
        const strength = (radius + 1 - distance) / (radius + 1);
        const flicker = 0.5 + 0.5 * Math.sin(now / 110 + distance * 0.9);
        ctx.fillStyle = distance === 0
          ? `rgba(255, 66, 20, ${0.22 + flicker * 0.1})`
          : `rgba(255, 72, 32, ${0.1 + strength * 0.12 + flicker * 0.05})`;
        ctx.fillRect(x + 2, y + 2, tile - 4, tile - 4);

        ctx.strokeStyle = distance === 0
          ? `rgba(255, 221, 130, ${0.72 + pulse * 0.24})`
          : `rgba(255, 151, 77, ${0.38 + strength * 0.3})`;
        ctx.lineWidth = distance === 0 ? 2 : 1;
        ctx.strokeRect(x + 2.5, y + 2.5, tile - 5, tile - 5);
      }
    }

    for (let wave = 0; wave < 2; wave++) {
      const progress = (now / 1350 + wave * 0.5) % 1;
      const waveRadius = tile * (0.2 + progress * (radius + 0.45));
      ctx.globalAlpha = 0.8 * (1 - progress);
      ctx.beginPath();
      ctx.moveTo(centerX, centerY - waveRadius);
      ctx.lineTo(centerX + waveRadius, centerY);
      ctx.lineTo(centerX, centerY + waveRadius);
      ctx.lineTo(centerX - waveRadius, centerY);
      ctx.closePath();
      ctx.strokeStyle = "#fff0a8";
      ctx.shadowColor = "#ff512b";
      ctx.shadowBlur = 12;
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }

    ctx.globalAlpha = 0.8 + pulse * 0.2;
    ctx.beginPath();
    ctx.arc(centerX, centerY, tile * (0.38 + pulse * 0.08), 0, Math.PI * 2);
    ctx.strokeStyle = "#fff3c0";
    ctx.shadowColor = "#ff3b1f";
    ctx.shadowBlur = 18;
    ctx.lineWidth = 2;
    ctx.stroke();

    for (let spark = 0; spark < 4; spark++) {
      const angle = now / 260 + spark * Math.PI / 2;
      const sparkX = centerX + Math.cos(angle) * tile * 0.72;
      const sparkY = centerY + Math.sin(angle) * tile * 0.58;
      ctx.fillStyle = "#fff4c4";
      ctx.shadowColor = "#ff4d24";
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(sparkX, sparkY, 2 + pulse, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
    traceBoundary();
    ctx.setLineDash([7, 5]);
    ctx.lineDashOffset = -now / 42;
    ctx.strokeStyle = "#ff7246";
    ctx.shadowColor = "#ff351f";
    ctx.shadowBlur = 15 + pulse * 8;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.shadowBlur = 0;
  }

  drawKey(col, row, now) {
    const ctx = this.ctx;
    const tile = CONFIG.tileSize;
    const x = CONFIG.levelMapOffsetX + col * tile;
    const y = CONFIG.levelMapOffsetY + row * tile;
    const img = this.assets.images.get("key");
    const blinkOn = Math.floor(now / CONFIG.goalBlinkIntervalMs) % 2 === 0;
    const pulse = 0.5 + 0.5 * Math.sin(now / 230);
    ctx.save();
    const centerX = x + tile / 2;
    const centerY = y + tile * 0.48;
    const auraRadius = tile * (0.46 + pulse * 0.1);
    const aura = ctx.createRadialGradient(centerX, centerY, 2, centerX, centerY, auraRadius);
    aura.addColorStop(0, "rgba(227, 255, 255, 0.72)");
    aura.addColorStop(0.35, "rgba(105, 229, 255, 0.36)");
    aura.addColorStop(1, "rgba(105, 229, 255, 0)");
    ctx.globalAlpha = blinkOn ? 0.7 + pulse * 0.3 : 0.3 + pulse * 0.18;
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.ellipse(centerX, centerY, auraRadius, auraRadius * 0.72, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = blinkOn ? 0.9 : 0.35;
    ctx.strokeStyle = pulse > 0.5 ? "#eaffff" : "#75eaff";
    ctx.shadowColor = "#70eaff";
    ctx.shadowBlur = 7 + pulse * 11;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(centerX, centerY, tile * (0.27 + pulse * 0.08), tile * 0.22, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.globalAlpha = blinkOn ? 1 : 0.25;
    ctx.shadowColor = "#8ff2ff";
    ctx.shadowBlur = 8 + pulse * 10;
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
    ctx.shadowBlur = 0;
    ctx.fillStyle = CONFIG.colors.amber;
    ctx.font = "bold 10px 'Courier New', monospace";
    ctx.textAlign = "center";
    ctx.fillText("CHAVE", x + tile / 2, y + 45);
    ctx.restore();
  }

  drawKeyMaterialization(now, startedAt) {
    if (startedAt === null) return;
    const elapsed = now - startedAt;
    if (elapsed < 0 || elapsed >= CONFIG.keyMaterializationMs) return;
    const progress = elapsed / CONFIG.keyMaterializationMs;
    const appear = smoothstep(progress / 0.22);
    const fade = 1 - smoothstep((progress - 0.78) / 0.22);
    const pulse = 0.5 + 0.5 * Math.sin(now / 75);
    const centerX = this.canvas.width / 2;
    const centerY = this.canvas.height / 2;
    const ctx = this.ctx;

    ctx.save();
    ctx.globalAlpha = fade;
    const beam = ctx.createLinearGradient(centerX, centerY - 115, centerX, centerY + 100);
    beam.addColorStop(0, "rgba(120, 239, 255, 0)");
    beam.addColorStop(0.48, "rgba(139, 247, 255, 0.25)");
    beam.addColorStop(0.88, "rgba(227, 255, 255, 0.72)");
    beam.addColorStop(1, "rgba(91, 220, 255, 0)");
    ctx.fillStyle = beam;
    ctx.fillRect(centerX - 34, centerY - 115, 68, 215);

    ctx.strokeStyle = "#b8fbff";
    ctx.shadowColor = "#4ddfff";
    ctx.shadowBlur = 20 + pulse * 12;
    ctx.lineWidth = 3;
    for (let ring = 0; ring < 3; ring++) {
      const radius = 30 + progress * (45 + ring * 13);
      ctx.globalAlpha = fade * (0.75 - ring * 0.15);
      ctx.beginPath();
      ctx.ellipse(centerX, centerY + ring * 2, radius, radius * 0.34, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    for (let particle = 0; particle < 14; particle++) {
      const angle = now / 145 + particle * (Math.PI * 2 / 14);
      const radius = 43 + 10 * Math.sin(now / 180 + particle);
      const x = centerX + Math.cos(angle) * radius;
      const y = centerY + Math.sin(angle) * radius * 0.62;
      const size = particle % 3 === 0 ? 4 : 2.5;
      ctx.globalAlpha = fade * (0.55 + pulse * 0.4);
      ctx.fillStyle = particle % 2 ? "#82edff" : "#fff3b0";
      ctx.beginPath();
      ctx.moveTo(x, y - size);
      ctx.lineTo(x + size * 0.7, y);
      ctx.lineTo(x, y + size);
      ctx.lineTo(x - size * 0.7, y);
      ctx.closePath();
      ctx.fill();
    }

    ctx.globalAlpha = fade * appear;
    ctx.shadowColor = "#70eaff";
    ctx.shadowBlur = 18 + pulse * 12;
    const image = this.assets.images.get("key");
    const size = 88 * (0.55 + appear * 0.45);
    if (image) {
      ctx.drawImage(image, centerX - size / 2, centerY - size / 2, size, size);
    } else {
      const scale = size / 48;
      ctx.save();
      ctx.translate(centerX - 24 * scale, centerY - 20 * scale);
      ctx.scale(scale, scale);
      ctx.fillStyle = CONFIG.colors.amber;
      ctx.fillRect(8, 10, 12, 12);
      ctx.fillRect(15, 14, 24, 5);
      ctx.fillRect(32, 19, 5, 9);
      ctx.fillRect(27, 23, 5, 5);
      ctx.fillStyle = "#fff1bd";
      ctx.fillRect(12, 14, 4, 4);
      ctx.restore();
    }
    ctx.shadowBlur = 0;
    ctx.globalAlpha = fade;
    ctx.fillStyle = "#eaffff";
    ctx.font = "bold 18px 'Courier New', monospace";
    ctx.textAlign = "center";
    ctx.fillText("CHAVE MATERIALIZADA", centerX, centerY + 78);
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

  drawCrystalProgress(game, now) {
    const ctx = this.ctx;
    const label = "CRISTAL BLOQUEADO";
    const cellWidth = 58;
    const gap = 8;
    const totalWidth = cellWidth * 3 + gap * 2;
    const startX = Math.floor((this.canvas.width - totalWidth) / 2);
    ctx.fillStyle = CONFIG.colors.accent;
    ctx.font = "bold 12px 'Courier New', monospace";
    ctx.textAlign = "center";
    ctx.fillText(label, this.canvas.width / 2, 14);
    game.puzzle.equations.forEach((equation, index) => {
      const x = startX + index * (cellWidth + gap);
      ctx.fillStyle = equation.solved ? "#165b48" : "#101c27";
      ctx.fillRect(x, 22, cellWidth, 30);
      ctx.strokeStyle = equation.solved ? "#8affc7" : "#527383";
      ctx.lineWidth = index === game.puzzle.currentIndex && !game.puzzle.complete ? 3 : 2;
      ctx.strokeRect(x + 1, 23, cellWidth - 2, 28);
      ctx.fillStyle = equation.solved ? "#ffffff" : "#829ba6";
      ctx.font = "900 22px 'Arial Black', Arial, sans-serif";
      ctx.fillText(equation.solved ? equation.answer : "•", x + cellWidth / 2, 45);
    });
    ctx.lineWidth = 1;
    if (game.crystalReleasedAt !== null) {
      const pulse = 0.5 + 0.5 * Math.sin(now / 70);
      ctx.globalAlpha = 0.55 + pulse * 0.45;
      ctx.fillStyle = "#fff4a8";
      ctx.font = "bold 11px 'Courier New', monospace";
      ctx.fillText("TELETRANSPORTE ATIVADO", this.canvas.width / 2, 78);
      ctx.globalAlpha = 1;
    }
  }

  drawCrystalBalanceBar(level, game, now) {
    if (game.crystalReleasedAt !== null) return;
    const robots = level.robots || [];
    const leftIndex = robots.findIndex((robot) => robot.balanceRole === "left");
    const rightIndex = robots.findIndex((robot) => robot.balanceRole === "right");
    if (leftIndex < 0 || rightIndex < 0) return;

    const ctx = this.ctx;
    const width = this.canvas.width;
    const min = -9;
    const max = 9;
    const valueCount = max - min + 1;
    const cellWidth = Math.floor(Math.min(44, (width - 100) / valueCount));
    const barX = Math.floor((width - cellWidth * valueCount) / 2);
    const barY = 64;
    const barHeight = 22;
    const cellCenter = (value) => barX + (value - min) * cellWidth + cellWidth / 2;
    const leftEnergy = game.robots[leftIndex].energy;
    const rightEnergy = game.robots[rightIndex].energy;
    const pointerX = (energy) => cellCenter(Math.max(min, Math.min(max, energy)));
    const leftX = pointerX(leftEnergy);
    const rightX = pointerX(rightEnergy);
    const leftColor = "#62edff";
    const rightColor = "#ffd166";

    ctx.save();
    ctx.fillStyle = "#0a1720";
    ctx.fillRect(0, 53, width, 43);
    ctx.fillStyle = "#a8c1ca";
    ctx.font = "bold 8px 'Courier New', monospace";
    ctx.textAlign = "left";
    ctx.fillText("TEMP", 8, 80);

    for (let value = min; value <= max; value++) {
      const index = value - min;
      const x = barX + index * cellWidth;
      const label = `${value}`;
      const needsLightText = value <= -7 || value >= 7;
      ctx.fillStyle = TEMPERATURE_COLORS[value + 10];
      ctx.fillRect(x, barY, cellWidth - 2, barHeight);
      if (value === 0) {
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 1, barY + 1, cellWidth - 4, barHeight - 2);
      }
      const maxFontSize = 19;
      ctx.font = `900 ${maxFontSize}px 'Arial Black', Arial, sans-serif`;
      const fontSize = Math.max(
        9,
        Math.floor(maxFontSize * Math.min(1, (cellWidth - 4) / ctx.measureText(label).width))
      );
      ctx.font = `900 ${fontSize}px 'Arial Black', Arial, sans-serif`;
      ctx.textAlign = "center";
      ctx.lineWidth = 2;
      ctx.strokeStyle = needsLightText ? "#08151c" : "#f4ffff";
      ctx.strokeText(label, x + (cellWidth - 2) / 2, barY + 17);
      ctx.fillStyle = needsLightText ? "#ffffff" : "#101922";
      ctx.fillText(label, x + (cellWidth - 2) / 2, barY + 17);
    }

    const drawPointer = (x, color, pointsDown, shouldBlink, now) => {
      ctx.save();
      if (shouldBlink && Math.floor(now / 420) % 2 === 0) {
        ctx.globalAlpha = 0.42;
      }
      const baseY = pointsDown ? barY - 5 : barY + barHeight + 5;
      const tipY = pointsDown ? barY + 8 : barY + barHeight - 8;
      const halfWidth = 9;
      const drawShape = () => {
        ctx.beginPath();
        ctx.moveTo(x, tipY);
        ctx.lineTo(x - halfWidth, baseY);
        ctx.lineTo(x + halfWidth, baseY);
        ctx.closePath();
      };

      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 14;
      drawShape();
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "#07131c";
      ctx.lineWidth = 4;
      drawShape();
      ctx.stroke();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.5;
      drawShape();
      ctx.stroke();
      ctx.restore();
    };
    drawPointer(leftX, leftColor, true, true, now);
    drawPointer(rightX, rightColor, false, true, now);
    ctx.restore();
  }

  drawCrystalConduits(level, robots, game, now) {
    if (!level.crystal || game.crystalReleasedAt !== null) return;
    const rolePosition = (role) => robots.find((entry) => entry.robot.balanceRole === role);
    const center = rolePosition("center");
    const left = rolePosition("left");
    const right = rolePosition("right");
    if (!center || !left || !right) return;

    const ctx = this.ctx;
    const tile = CONFIG.tileSize;
    const pointFor = (position) => ({
      x: CONFIG.levelMapOffsetX + (position.col + 0.5) * tile,
      y: CONFIG.levelMapOffsetY + (position.row + 0.5) * tile
    });
    const centerPoint = pointFor(center.position);
    const leftPoint = pointFor(left.position);
    const rightPoint = pointFor(right.position);
    const branches = [
      { start: centerPoint, end: leftPoint },
      { start: centerPoint, end: rightPoint }
    ];
    const barrierRow = Math.max(left.position.row, right.position.row);
    const barrierColumns = Array.from(level.map[barrierRow])
      .map((cell, col) => ({ cell, col }))
      .filter(({ cell }) => cell !== "#" && cell !== " " && cell !== "X")
      .map(({ col }) => col);
    if (barrierColumns.length > 0) {
      const leftEdgeCol = barrierColumns[0];
      const rightEdgeCol = barrierColumns[barrierColumns.length - 1];
      if (leftEdgeCol < left.position.col) {
        branches.push({
          start: pointFor({ col: leftEdgeCol, row: barrierRow }),
          end: leftPoint
        });
      }
      if (rightEdgeCol > right.position.col) {
        branches.push({
          start: rightPoint,
          end: pointFor({ col: rightEdgeCol, row: barrierRow })
        });
      }
    }
    const discharging = game.crystalBalanceComplete;
    const dischargeProgress = discharging
      ? Math.min(1, Math.max(0,
        (now - game.crystalBarrierOpenedAt) / CONFIG.crystalConduitDischargeMs))
      : 0;

    if (discharging && dischargeProgress >= 1) return;
    ctx.save();
    branches.forEach(({ start, end }, branchIndex) => {
      const deltaX = end.x - start.x;
      const deltaY = end.y - start.y;
      const segments = 14;
      const amplitude = Math.min(10, Math.hypot(deltaX, deltaY) * 0.035);
      const alpha = discharging ? 1 - dischargeProgress : 1;
      const pathPoint = (index) => {
        const progress = index / segments;
        const envelope = Math.sin(progress * Math.PI);
        const jitter = Math.sin(now / 37 + index * 2.4 + branchIndex * 1.7) *
          amplitude * envelope;
        return {
          x: start.x + deltaX * progress - (deltaY / Math.hypot(deltaX, deltaY)) * jitter,
          y: start.y + deltaY * progress + (deltaX / Math.hypot(deltaX, deltaY)) * jitter
        };
      };

      ctx.globalAlpha = alpha;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(start.x, start.y);
      ctx.lineTo(end.x, end.y);
      ctx.strokeStyle = "#123746";
      ctx.lineWidth = 9;
      ctx.stroke();

      ctx.beginPath();
      for (let index = 0; index <= segments; index++) {
        const point = pathPoint(index);
        if (index === 0) ctx.moveTo(point.x, point.y);
        else ctx.lineTo(point.x, point.y);
      }
      ctx.strokeStyle = "#45d9f5";
      ctx.shadowColor = "#59eaff";
      ctx.shadowBlur = 10 + Math.sin(now / 90) * 4;
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.strokeStyle = "#eaffff";
      ctx.shadowBlur = 5;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.shadowBlur = 0;

      if (!discharging) {
        const pulseProgress = (now / 750 + branchIndex * 0.43) % 1;
        const pulsePoint = pathPoint(Math.round(pulseProgress * segments));
        ctx.fillStyle = "#ffffff";
        ctx.shadowColor = "#65f4ff";
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(pulsePoint.x, pulsePoint.y, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      } else {
        const cutPoint = {
          x: start.x + deltaX * dischargeProgress,
          y: start.y + deltaY * dischargeProgress
        };
        ctx.globalAlpha = 1 - dischargeProgress;
        ctx.fillStyle = "#f3ffff";
        ctx.shadowColor = "#68f4ff";
        ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.arc(cutPoint.x, cutPoint.y, 4 + 8 * (1 - dischargeProgress), 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    });
    ctx.restore();
  }

  drawCrystal(level, now, game) {
    if (!level.crystal) return;
    const ctx = this.ctx;
    const tile = CONFIG.tileSize;
    const startX = CONFIG.levelMapOffsetX + (level.crystal.col + 0.5) * tile;
    const startY = CONFIG.levelMapOffsetY + level.crystal.row * tile + 40;
    const progress = game.crystalReleasedAt === null
      ? 0
      : Math.min(1, Math.max(0, (now - game.crystalReleasedAt) / CONFIG.crystalTeleportMs));
    const flight = smoothstep(Math.min(1, progress / 0.78));
    const playerX = CONFIG.levelMapOffsetX + (game.playerPos.col + 0.5) * tile;
    const playerY = CONFIG.levelMapOffsetY + (game.playerPos.row + 0.5) * tile;
    const centerX = startX + (playerX - startX) * flight;
    const centerY = startY + (playerY - startY) * flight - Math.sin(flight * Math.PI) * tile * 0.9;
    const scale = 1 - flight * 0.58;
    const halfWidth = tile * 0.34 * scale;
    const height = tile * 1.28 * scale;
    const pulse = 0.5 + 0.5 * Math.sin(now / 190);
    const crystalAlpha = 1 - smoothstep((progress - 0.74) / 0.26);
    const panelAlpha = 1 - smoothstep(progress / 0.8);
    const panelY = startY + tile * 0.62;

    ctx.save();
    if (panelAlpha > 0) {
      ctx.globalAlpha = panelAlpha;
      ctx.lineJoin = "round";
      for (let wire = -1; wire <= 1; wire++) {
        const wireX = startX + wire * 10;
        ctx.beginPath();
        ctx.moveTo(wireX, panelY + 4);
        ctx.lineTo(wireX, panelY + 12);
        ctx.lineTo(wireX + wire * 5, panelY + 19);
        ctx.lineTo(wireX + wire * 5, panelY + 28);
        ctx.strokeStyle = "#0b2433";
        ctx.lineWidth = 5;
        ctx.stroke();
        ctx.strokeStyle = wire === 0 ? "#aaffff" : wire < 0 ? "#4ddcf3" : "#b39cff";
        ctx.shadowColor = ctx.strokeStyle;
        ctx.shadowBlur = 7 + pulse * 5;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#07151f";
      ctx.fillRect(startX - 29, panelY - 5, 58, 15);
      ctx.fillStyle = "#21495d";
      ctx.fillRect(startX - 27, panelY - 7, 54, 11);
      ctx.fillStyle = pulse > 0.5 ? "#caffff" : "#5ee7f4";
      ctx.fillRect(startX - 23, panelY - 5, 46, 3);
      ctx.fillStyle = "#102b3b";
      ctx.fillRect(startX - 20, panelY, 40, 5);
      ctx.strokeStyle = "#9cffff";
      ctx.lineWidth = 1;
      ctx.strokeRect(startX - 27, panelY - 7, 54, 11);
      for (let port = -1; port <= 1; port++) {
        ctx.fillStyle = port === 0 ? "#f8ffff" : "#75eaff";
        ctx.fillRect(startX + port * 14 - 2, panelY + 1, 4, 2);
      }
    }

    ctx.globalAlpha = crystalAlpha;
    ctx.shadowColor = "#83f7ff";
    ctx.shadowBlur = 18 + pulse * 18;
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate(flight * Math.PI * 1.5);
    ctx.beginPath();
    ctx.moveTo(0, -height / 2);
    ctx.lineTo(halfWidth * 0.78, -height * 0.23);
    ctx.lineTo(halfWidth, height * 0.22);
    ctx.lineTo(0, height / 2);
    ctx.lineTo(-halfWidth, height * 0.22);
    ctx.lineTo(-halfWidth * 0.78, -height * 0.23);
    ctx.closePath();
    const crystalGradient = ctx.createLinearGradient(-halfWidth, 0, halfWidth, 0);
    crystalGradient.addColorStop(0, "#35c8ec");
    crystalGradient.addColorStop(0.28, "#e5ffff");
    crystalGradient.addColorStop(0.54, "#827eff");
    crystalGradient.addColorStop(0.78, "#fff8a8");
    crystalGradient.addColorStop(1, "#36c5ed");
    ctx.fillStyle = crystalGradient;
    ctx.fill();
    ctx.strokeStyle = "#e9ffff";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "rgba(37, 121, 206, 0.44)";
    ctx.beginPath();
    ctx.moveTo(0, -height / 2);
    ctx.lineTo(-halfWidth * 0.78, -height * 0.23);
    ctx.lineTo(-halfWidth, height * 0.22);
    ctx.lineTo(0, height / 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(255, 255, 255, 0.74)";
    ctx.beginPath();
    ctx.moveTo(-halfWidth * 0.13, -height * 0.38);
    ctx.lineTo(halfWidth * 0.32, -height * 0.2);
    ctx.lineTo(halfWidth * 0.12, height * 0.22);
    ctx.lineTo(-halfWidth * 0.06, height * 0.34);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.7)";
    ctx.lineWidth = Math.max(1, tile * 0.025);
    ctx.beginPath();
    ctx.moveTo(0, -height * 0.43);
    ctx.lineTo(0, height * 0.45);
    ctx.stroke();
    ctx.restore();

    if (flight > 0.02 && crystalAlpha > 0) {
      ctx.save();
      for (let particle = 0; particle < 9; particle++) {
        const tail = Math.max(0, flight - particle * 0.055);
        const x = startX + (playerX - startX) * tail;
        const y = startY + (playerY - startY) * tail - Math.sin(tail * Math.PI) * tile * 0.9;
        const angle = now / 130 + particle * 2.4;
        const orbit = tile * (0.18 + (particle % 3) * 0.09);
        const particleX = x + Math.cos(angle) * orbit;
        const particleY = y + Math.sin(angle) * orbit;
        const size = 2 + (particle % 3);
        ctx.globalAlpha = crystalAlpha * (1 - particle / 10);
        ctx.fillStyle = particle % 2 ? "#a6faff" : "#fff3ad";
        ctx.shadowColor = ctx.fillStyle;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.moveTo(particleX, particleY - size);
        ctx.lineTo(particleX + size * 0.65, particleY);
        ctx.lineTo(particleX, particleY + size);
        ctx.lineTo(particleX - size * 0.65, particleY);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  drawBench(level, game, now) {
    if (!level.bench) return;
    const ctx = this.ctx;
    const tile = CONFIG.tileSize;
    const x = CONFIG.levelMapOffsetX + level.bench.col * tile;
    const y = CONFIG.levelMapOffsetY + level.bench.row * tile;
    const unlocked = game.crystalBalanceComplete;
    const blinkOn = Math.floor(now / 260) % 2 === 0;
    const panelColor = unlocked
      ? blinkOn ? "#9dffd6" : "#51d9b0"
      : "#6bdce8";
    ctx.save();
    ctx.fillStyle = "#101923";
    ctx.fillRect(x + 4, y + 12, tile - 8, 24);
    ctx.fillStyle = panelColor;
    ctx.fillRect(x + 4, y + 12, tile - 8, 4);
    ctx.shadowColor = panelColor;
    ctx.shadowBlur = unlocked && blinkOn ? 14 : 4;
    ctx.fillStyle = "#223b49";
    ctx.fillRect(x + 8, y + 18, tile - 16, 13);
    for (let index = 0; index < 3; index++) {
      ctx.fillStyle = unlocked
        ? blinkOn ? "#dffff3" : "#49e5ab"
        : ["#6ef5ff", "#ffcb5b", "#99ffbd"][index];
      ctx.fillRect(x + 10 + index * 10, y + 21, 6, 6);
      ctx.fillStyle = "#d9ffff";
      ctx.fillRect(x + 11 + index * 10, y + 22, 2, 2);
    }
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#516b78";
    ctx.fillRect(x + 8, y + 36, 4, 9);
    ctx.fillRect(x + tile - 12, y + 36, 4, 9);

    if (!unlocked) {
      const pulse = 0.5 + 0.5 * Math.sin(now / 150);
      ctx.globalAlpha = 0.3 + pulse * 0.2;
      ctx.fillStyle = "#48d9f4";
      ctx.fillRect(x + 5, y + 5, tile - 10, 39);
      ctx.globalAlpha = 0.7 + pulse * 0.25;
      ctx.strokeStyle = "#a9f8ff";
      ctx.shadowColor = "#42ddff";
      ctx.shadowBlur = 8 + pulse * 10;
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 7, y + 7, tile - 14, 35);
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#e7ffff";
      ctx.font = "bold 7px 'Courier New', monospace";
      ctx.textAlign = "center";
      ctx.fillText("ESCUDO", x + tile / 2, y + 11);
    } else {
      ctx.globalAlpha = blinkOn ? 1 : 0.35;
      ctx.strokeStyle = "#a8ffdf";
      ctx.shadowColor = "#6affc5";
      ctx.shadowBlur = blinkOn ? 13 : 3;
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 5, y + 11, tile - 10, 26);
    }
    ctx.restore();
  }

  drawGuardLasers(lasers, now) {
    const ctx = this.ctx;
    const tile = CONFIG.tileSize;
    lasers.forEach((laser) => {
      const elapsed = now - laser.startedAt;
      if (elapsed < 0 || elapsed > CONFIG.robot.laserDurationMs) return;
      const fade = 1 - elapsed / CONFIG.robot.laserDurationMs;
      const fromX = CONFIG.levelMapOffsetX + (laser.from.col + 0.5) * tile;
      const fromY = CONFIG.levelMapOffsetY + (laser.from.row + 0.5) * tile;
      const toX = CONFIG.levelMapOffsetX + (laser.to.col + 0.5) * tile;
      const toY = CONFIG.levelMapOffsetY + (laser.to.row + 0.5) * tile;
      ctx.save();
      ctx.globalAlpha = fade;
      ctx.lineCap = "square";
      ctx.shadowColor = "#ff1e46";
      ctx.shadowBlur = 15;
      ctx.strokeStyle = "#ff294d";
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(fromX, fromY);
      ctx.lineTo(toX, toY);
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "#fff2f4";
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    });
  }

  drawTeleportEffect(position, source, now, startedAt) {
    if (startedAt === null) return;
    const elapsed = now - startedAt;
    const progress = Math.min(1, Math.max(0, elapsed / CONFIG.crystalTeleportMs));
    const ctx = this.ctx;
    const tile = CONFIG.tileSize;
    const centerX = CONFIG.levelMapOffsetX + (position.col + 0.5) * tile;
    const centerY = CONFIG.levelMapOffsetY + (position.row + 0.5) * tile;
    const sourceX = CONFIG.levelMapOffsetX + (source.col + 0.5) * tile;
    const sourceY = CONFIG.levelMapOffsetY + (source.row + 0.85) * tile;
    const pulse = 0.5 + 0.5 * Math.sin(now / 75);

    ctx.save();
    const drawBeam = (x, y, alpha) => {
      if (alpha <= 0.01) return;
      ctx.globalAlpha = alpha;
      const beam = ctx.createLinearGradient(x, y - tile * 1.65, x, y + tile * 0.15);
      beam.addColorStop(0, "rgba(143, 251, 255, 0)");
      beam.addColorStop(0.46, "rgba(128, 244, 255, 0.2)");
      beam.addColorStop(0.88, "rgba(220, 255, 255, 0.7)");
      beam.addColorStop(1, "rgba(102, 220, 255, 0)");
      ctx.fillStyle = beam;
      ctx.fillRect(x - tile * 0.28, y - tile * 1.65, tile * 0.56, tile * 1.8);
      const floorGlow = ctx.createRadialGradient(x, y, 2, x, y, tile * 0.9);
      floorGlow.addColorStop(0, "rgba(235, 255, 255, 0.86)");
      floorGlow.addColorStop(0.28, "rgba(81, 225, 255, 0.42)");
      floorGlow.addColorStop(1, "rgba(70, 199, 255, 0)");
      ctx.fillStyle = floorGlow;
      ctx.beginPath();
      ctx.ellipse(x, y, tile * 0.9, tile * 0.38, 0, 0, Math.PI * 2);
      ctx.fill();
    };
    drawBeam(sourceX, sourceY, 1 - smoothstep(progress / 0.72));
    drawBeam(centerX, centerY, 0.55 + pulse * 0.35);

    ctx.globalAlpha = 0.5 + pulse * 0.45;
    ctx.strokeStyle = "#a9ffff";
    ctx.shadowColor = "#45ddff";
    ctx.shadowBlur = 18 + pulse * 10;
    ctx.lineWidth = 3;
    for (let ring = 0; ring < 4; ring++) {
      const radius = tile * (0.24 + progress * (1.5 + ring * 0.19));
      ctx.beginPath();
      ctx.ellipse(
        centerX,
        centerY + ring * 2,
        radius,
        radius * (0.32 + ring * 0.035),
        progress * Math.PI * (ring % 2 ? -0.5 : 0.5),
        0,
        Math.PI * 2
      );
      ctx.stroke();
    }
    ctx.shadowBlur = 0;
    for (let particle = 0; particle < 14; particle++) {
      const angle = now / 145 + particle * (Math.PI * 2 / 14);
      const radius = tile * (0.38 + 0.2 * Math.sin(now / 180 + particle));
      const x = centerX + Math.cos(angle) * radius;
      const y = centerY + Math.sin(angle) * radius * 0.56;
      const size = particle % 3 === 0 ? 4 : 2.5;
      ctx.globalAlpha = 0.46 + 0.5 * pulse;
      ctx.fillStyle = particle % 2 ? "#82edff" : "#fff3b0";
      ctx.beginPath();
      ctx.moveTo(x, y - size);
      ctx.lineTo(x + size * 0.7, y);
      ctx.lineTo(x, y + size);
      ctx.lineTo(x - size * 0.7, y);
      ctx.closePath();
      ctx.fill();
    }

    const activationFlash = Math.max(0, 1 - progress / 0.12) * 0.16;
    const arrivalFlash = Math.max(0, 1 - Math.abs(progress - 0.93) / 0.07) * 0.24;
    if (activationFlash + arrivalFlash > 0) {
      ctx.globalAlpha = activationFlash + arrivalFlash;
      ctx.fillStyle = "#b9fbff";
      ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }
    ctx.restore();
  }

  drawExit(level, game, now) {
    const ctx = this.ctx;
    const tile = CONFIG.tileSize;
    const x = CONFIG.levelMapOffsetX + level.exit.col * tile;
    const y = CONFIG.levelMapOffsetY + level.exit.row * tile;
    const unlocked = game.exitUnlocked;
    const exitSequenceActive = game.exitSequenceStartedAt !== null;
    const doorOpenAmount = getExitDoorOpenAmount(game, now);
    if (unlocked && level.goal.type === "freeze-guardian") {
      const blinkOn = Math.floor(now / CONFIG.goalBlinkIntervalMs) % 2 === 0;
      ctx.save();
      ctx.globalAlpha = exitSequenceActive || blinkOn ? 1 : 0.25;
      this.drawPortal(level.exit.col, level.exit.row);
      if (exitSequenceActive) {
        ctx.globalAlpha = 1 - doorOpenAmount;
        ctx.fillStyle = "#18303b";
        ctx.fillRect(x + 14, y + 12, 20, 26);
        ctx.fillStyle = CONFIG.colors.accent;
        ctx.fillRect(x + 17, y + 24, 14, 2);
      }
      ctx.restore();
      return;
    }
    const blinkOn = Math.floor(now / CONFIG.goalBlinkIntervalMs) % 2 === 0;
    ctx.save();
    if (unlocked && !exitSequenceActive) ctx.globalAlpha = blinkOn ? 1 : 0.25;
    ctx.fillStyle = "#533d25";
    ctx.fillRect(x + 7, y + 4, 34, 40);
    ctx.fillStyle = "#263945";
    ctx.fillRect(x + 14, y + 11, 20, 31);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x + 11, y + 7, 26, 35);
    ctx.clip();
    const panelY = y + 7 - doorOpenAmount * 35;
    ctx.fillStyle = unlocked ? CONFIG.colors.unlockedDoor : CONFIG.colors.lockedDoor;
    ctx.fillRect(x + 11, panelY, 26, 35);
    ctx.fillStyle = "#263945";
    ctx.fillRect(x + 14, panelY + 4, 20, 31);
    ctx.fillStyle = unlocked ? CONFIG.colors.unlockedDoor : CONFIG.colors.accent;
    ctx.fillRect(x + 17, panelY + 9, 14, 3);
    ctx.fillRect(x + 17, panelY + 17, 14, 3);
    ctx.fillRect(x + 17, panelY + 25, 14, 3);
    ctx.fillStyle = unlocked ? CONFIG.colors.positive : CONFIG.colors.amber;
    ctx.fillRect(x + 30, panelY + 14, 2, 2);
    ctx.restore();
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
    const mobile = this.isMobileCanvas();
    const valueCount = max - min + 1;
    const cellWidth = Math.floor(Math.min(44, (this.canvas.width - 24) / valueCount));
    const barX = Math.floor((this.canvas.width - cellWidth * valueCount) / 2);
    const barY = 60;
    const barHeight = 32;
    const cellCenter = (value) => barX + (value - min) * cellWidth + cellWidth / 2;
    const animation = game.chargeAnimation;
    let indicator = game.charge;

    if (animation && now - animation.startedAt < CONFIG.chargeAnimationMs) {
      const progress = Math.max(0, (now - animation.startedAt) / CONFIG.chargeAnimationMs);
      if (animation.reflected > 0) {
        const bouncePoint = 0.62;
        const boundary = animation.reflectedAt === null ? max : animation.reflectedAt;
        if (progress < bouncePoint) {
          const part = progress / bouncePoint;
          indicator = animation.from + (boundary - animation.from) * part;
        } else {
          const part = (progress - bouncePoint) / (1 - bouncePoint);
          indicator = boundary + (animation.value - boundary) * part;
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
      ctx.fillText(
        level.goal.type === "key" ? "C A R G A  N A  M O C H I L A:" : "T E M P E R A T U R A  D A  S U A  A R M A:",
        this.canvas.width / 2,
        13
      );
    }

    for (let value = min; value <= max; value++) {
      const index = value - min;
      const x = barX + index * cellWidth;
      const current = value === game.charge;
      ctx.fillStyle = level.goal.type === "freeze-guardian"
        ? TEMPERATURE_COLORS[value - min]
        : CONFIG.colors.numberLine[index];
      ctx.fillRect(x, barY, cellWidth - 2, barHeight);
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
      const needsLightText = level.goal.type === "freeze-guardian" &&
        (value <= -7 || value >= 7);
      ctx.fillStyle = needsLightText ? "#ffffff" : "#101922";
      const label = `${value}`;
      const maxFontSize = Math.floor(barHeight * 0.82);
      ctx.font = `900 ${maxFontSize}px 'Arial Black', Arial, sans-serif`;
      const availableTextWidth = cellWidth - 6;
      const measuredTextWidth = ctx.measureText(label).width;
      const fontSize = Math.max(
        9,
        Math.floor(maxFontSize * Math.min(1, availableTextWidth / measuredTextWidth))
      );
      ctx.font = `900 ${fontSize}px 'Arial Black', Arial, sans-serif`;
      ctx.textAlign = "center";
      ctx.lineWidth = current ? 3 : 2;
      ctx.strokeStyle = needsLightText ? "#08151c" : "#f4ffff";
      ctx.strokeText(label, x + (cellWidth - 2) / 2, barY + 26);
      ctx.lineWidth = 1;
      ctx.fillText(label, x + (cellWidth - 2) / 2, barY + 26);
    }

    const targetX = cellCenter(level.goal.targetCharge);
    const targetIconY = barY - 14;
    if (level.goal.type === "key") {
      ctx.fillStyle = CONFIG.colors.amber;
      ctx.fillRect(targetX - 7, targetIconY + 2, 8, 8);
      ctx.fillRect(targetX - 5, targetIconY + 4, 4, 4);
      ctx.fillStyle = "#17232d";
      ctx.fillRect(targetX - 4, targetIconY + 5, 2, 2);
      ctx.fillStyle = CONFIG.colors.amber;
      ctx.fillRect(targetX + 1, targetIconY + 4, 12, 3);
      ctx.fillRect(targetX + 8, targetIconY + 7, 3, 4);
      ctx.fillRect(targetX + 4, targetIconY + 7, 3, 3);
    } else {
      ctx.fillStyle = "#d9ffff";
      ctx.fillRect(targetX - 1, targetIconY, 3, 14);
      ctx.fillRect(targetX - 7, targetIconY + 5, 15, 3);
      ctx.fillRect(targetX - 5, targetIconY + 2, 3, 3);
      ctx.fillRect(targetX + 3, targetIconY + 9, 3, 3);
      ctx.fillRect(targetX + 3, targetIconY + 2, 3, 3);
      ctx.fillRect(targetX - 5, targetIconY + 9, 3, 3);
    }

    const pointerX = Math.round(cellCenter(Math.max(min, Math.min(max, indicator))));
    const chargeX = Math.round(cellCenter(Math.max(min, Math.min(max, game.charge))));
    const chargeText = `${game.charge}`;
    const badgeWidth = mobile ? 56 : 46;
    const badgeHeight = mobile ? 21 : 18;
    const badgeY = mobile ? 14 : 18;
    const chargeColor = level.goal.type === "freeze-guardian"
      ? game.charge < 0
        ? "#65dff5"
        : game.charge > 0
          ? "#ff6878"
          : "#a9c1c8"
      : game.charge < 0
        ? CONFIG.colors.negative
        : CONFIG.colors.positive;
    ctx.fillStyle = "#09141c";
    ctx.fillRect(chargeX - badgeWidth / 2, badgeY, badgeWidth, badgeHeight);
    ctx.strokeStyle = chargeColor;
    ctx.lineWidth = mobile ? 3 : 2;
    ctx.strokeRect(chargeX - badgeWidth / 2 + 1, badgeY + 1, badgeWidth - 2, badgeHeight - 2);
    ctx.fillStyle = level.goal.type === "freeze-guardian"
      ? game.charge < 0 ? "#c8f2ff" : game.charge > 0 ? "#ffd6d8" : "#effaff"
      : game.charge < 0 ? "#ff9aa5" : "#c5ffe5";
    ctx.font = `bold ${mobile ? 21 : 16}px 'Courier New', monospace`;
    ctx.textAlign = "center";
    ctx.fillText(chargeText, chargeX, badgeY + (mobile ? 16 : 15));
    ctx.lineWidth = 1;

    if (Math.floor(now / 500) % 2 === 0) {
      ctx.fillStyle = "#eaffff";
      if (level.goal.type === "freeze-guardian") {
        ctx.fillRect(pointerX - 2, 36, 4, 3);
        ctx.fillRect(pointerX - 8, 39, 16, 3);
        ctx.fillRect(pointerX - 5, 42, 10, 3);
        ctx.fillRect(pointerX - 2, 45, 4, 3);
        ctx.fillStyle = CONFIG.colors.accent;
        ctx.fillRect(pointerX - 1, 37, 2, 2);
        ctx.fillRect(pointerX - 6, 40, 12, 2);
        ctx.fillRect(pointerX - 3, 43, 6, 2);
      } else {
        ctx.beginPath();
        ctx.moveTo(pointerX - 9, 36);
        ctx.lineTo(pointerX + 9, 36);
        ctx.lineTo(pointerX + 9, 43);
        ctx.lineTo(pointerX + 5, 43);
        ctx.lineTo(pointerX, 49);
        ctx.lineTo(pointerX - 5, 43);
        ctx.lineTo(pointerX - 9, 43);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#07131c";
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }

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

  drawLaser(laser, now) {
    if (!laser) return;
    const elapsed = now - laser.startedAt;
    if (elapsed < 0 || elapsed > 240) return;

    const ctx = this.ctx;
    const tile = CONFIG.tileSize;
    const fade = 1 - elapsed / 240;
    const fromX = CONFIG.levelMapOffsetX + (laser.from.col + 0.5) * tile;
    const fromY = CONFIG.levelMapOffsetY + (laser.from.row + 0.5) * tile;
    const toX = CONFIG.levelMapOffsetX + (laser.to.col + 0.5) * tile;
    const toY = CONFIG.levelMapOffsetY + (laser.to.row + 0.5) * tile;

    ctx.save();
    ctx.globalAlpha = fade;
    ctx.lineCap = "square";
    ctx.shadowColor = "#8ff2ff";
    ctx.shadowBlur = 16;
    ctx.strokeStyle = "#35d9ff";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(fromX, fromY);
    ctx.lineTo(toX, toY);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "#efffff";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  }

  drawEnergyWave(wave, now) {
    if (!wave) return;
    const elapsed = now - wave.startedAt;
    if (elapsed < 0 || elapsed > CONFIG.energyWaveDurationMs) return;

    const progress = elapsed / CONFIG.energyWaveDurationMs;
    const ctx = this.ctx;
    const tile = CONFIG.tileSize;
    const fromX = CONFIG.levelMapOffsetX + (wave.from.col + 0.5) * tile;
    const fromY = CONFIG.levelMapOffsetY + (wave.from.row + 0.5) * tile;
    const toX = CONFIG.levelMapOffsetX + (wave.to.col + 0.5) * tile;
    const toY = CONFIG.levelMapOffsetY + (wave.to.row + 0.5) * tile;
    const distance = Math.max(0.7, Math.abs(wave.to.col - wave.from.col) +
      Math.abs(wave.to.row - wave.from.row));
    const facingAngle = {
      right: 0,
      down: Math.PI / 2,
      left: Math.PI,
      up: -Math.PI / 2
    }[wave.facing] || 0;
    const fade = 1 - progress * 0.65;

    ctx.save();
    ctx.globalAlpha = fade;
    ctx.translate(fromX, fromY);
    ctx.rotate(facingAngle);
    for (let ring = 0; ring < 3; ring++) {
      const ringProgress = progress - ring * 0.16;
      if (ringProgress < 0) continue;
      const radius = tile * (0.2 + ringProgress * distance);
      ctx.globalAlpha = fade * (1 - ring * 0.12);
      ctx.strokeStyle = ring === 1 ? "#aaffc8" : "#e4fff5";
      ctx.shadowColor = "#6bffc9";
      ctx.shadowBlur = 8 + (1 - progress) * 9;
      ctx.lineWidth = ring === 1 ? 2.5 : 2;
      ctx.beginPath();
      ctx.arc(0, 0, radius, -0.78, 0.78);
      ctx.stroke();
    }

    if (wave.targetRobotId) {
      ctx.globalAlpha = fade;
      ctx.rotate(-facingAngle);
      ctx.translate(-fromX, -fromY);
      ctx.strokeStyle = "#e7fff0";
      ctx.shadowColor = "#5affb7";
      ctx.shadowBlur = 16;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(toX, toY, tile * (0.28 + progress * 0.25), 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawIceWeapon(position, facing) {
    const tile = CONFIG.tileSize;
    const angle = {
      right: 0,
      down: Math.PI / 2,
      left: Math.PI,
      up: -Math.PI / 2
    }[facing];
    this.drawIceWeaponSprite(
      CONFIG.levelMapOffsetX + (position.col + 0.5) * tile,
      CONFIG.levelMapOffsetY + (position.row + 0.5) * tile,
      1,
      angle
    );
  }

  drawIceWeaponSprite(x, y, scale, angle) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    ctx.shadowColor = "#48dfff";
    ctx.shadowBlur = 7;
    ctx.fillStyle = "#071b2b";
    ctx.fillRect(3, -7, 25, 14);
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#385b6c";
    ctx.fillRect(5, -9, 17, 3);
    ctx.fillStyle = "#b8f6ff";
    ctx.fillRect(9, -8, 10, 2);
    ctx.fillStyle = "#12627e";
    ctx.fillRect(5, -4, 20, 8);
    ctx.fillStyle = "#54e2f5";
    ctx.fillRect(11, -3, 8, 6);
    ctx.fillStyle = "#eaffff";
    ctx.fillRect(13, -2, 4, 4);
    ctx.fillStyle = "#0d3348";
    ctx.fillRect(24, -4, 12, 8);
    ctx.fillStyle = "#2aaac7";
    ctx.fillRect(27, -3, 8, 6);
    ctx.fillStyle = "#efffff";
    ctx.fillRect(34, -5, 4, 10);
    ctx.fillStyle = "#73ecff";
    ctx.fillRect(35, -2, 3, 4);
    ctx.fillStyle = "#102a3a";
    ctx.fillRect(8, 6, 9, 8);
    ctx.fillStyle = "#7996a3";
    ctx.fillRect(9, 7, 6, 5);
    ctx.fillStyle = "#ffcf63";
    ctx.fillRect(21, -5, 2, 2);
    ctx.restore();
  }

  drawIceWeaponMaterialization(level, game, now) {
    const startedAt = game.iceWeaponMaterializationStartedAt;
    if (level.goal.type !== "freeze-guardian" ||
        startedAt === null ||
        game.charge !== level.goal.targetCharge) return;
    const elapsed = now - startedAt;
    if (elapsed < 0 || elapsed >= CONFIG.iceWeaponReadyMs) return;

    const progress = smoothstep(elapsed / CONFIG.iceWeaponReadyMs);
    const min = level.numberLine.min;
    const max = level.numberLine.max;
    const valueCount = max - min + 1;
    const cellWidth = Math.floor(Math.min(44, (this.canvas.width - 24) / valueCount));
    const barX = Math.floor((this.canvas.width - cellWidth * valueCount) / 2);
    const targetX = barX + (level.goal.targetCharge - min) * cellWidth + cellWidth / 2;
    const targetY = 46;
    const startX = this.canvas.width / 2;
    const startY = this.canvas.height / 2;
    const x = startX + (targetX - startX) * progress;
    const y = startY + (targetY - startY) * progress;
    const scale = 2.5 - progress * 2;

    this.drawIceWeaponSprite(
      x - 20 * scale,
      y,
      scale,
      0
    );
  }

  drawPlayerIndicator(col, row, facing, now) {
    const ctx = this.ctx;
    const tile = CONFIG.tileSize;
    const centerX = CONFIG.levelMapOffsetX + (col + 0.5) * tile;
    const bob = Math.round(Math.sin(now / 180) * 2);
    const arrowY = CONFIG.levelMapOffsetY + row * tile - 23 + bob;
    const rotation = facing === "up"
      ? Math.PI
      : facing === "left"
        ? Math.PI / 2
        : facing === "right"
          ? -Math.PI / 2
          : 0;

    ctx.save();
    ctx.globalAlpha = Math.floor(now / 320) % 2 === 0 ? 1 : 0.4;
    ctx.translate(centerX, arrowY);
    ctx.rotate(rotation);
    ctx.fillStyle = "#07131c";
    ctx.fillRect(-3, 0, 6, 8);
    ctx.fillRect(-9, 6, 18, 4);
    ctx.fillRect(-7, 10, 14, 4);
    ctx.fillRect(-5, 14, 10, 3);
    ctx.fillRect(-2, 17, 4, 2);
    ctx.fillStyle = "#ffcf63";
    ctx.fillRect(-1, 1, 2, 6);
    ctx.fillRect(-7, 7, 14, 2);
    ctx.fillRect(-5, 9, 10, 4);
    ctx.fillRect(-3, 13, 6, 3);
    ctx.fillRect(-1, 16, 2, 2);
    ctx.restore();
  }

  drawPlayerShock(col, row, now, stunnedUntil) {
    if (stunnedUntil <= now) return;
    const elapsed = CONFIG.robot.laserStunMs - (stunnedUntil - now);
    if (elapsed < 0 || elapsed > CONFIG.robot.laserStunMs) return;

    const ctx = this.ctx;
    const tile = CONFIG.tileSize;
    const centerX = CONFIG.levelMapOffsetX + (col + 0.5) * tile;
    const centerY = CONFIG.levelMapOffsetY + (row + 0.5) * tile;
    const flicker = 0.55 + Math.abs(Math.sin(now / 24)) * 0.45;
    ctx.save();
    ctx.globalAlpha = flicker;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    for (let bolt = 0; bolt < 4; bolt++) {
      const angle = bolt * Math.PI / 2 + now / 180;
      const radius = tile * 0.34;
      ctx.beginPath();
      ctx.moveTo(centerX + Math.cos(angle) * radius * 0.35, centerY + Math.sin(angle) * radius * 0.35);
      for (let segment = 1; segment <= 3; segment++) {
        const distance = radius * segment / 3;
        const jitter = Math.sin(now / 19 + bolt * 2 + segment * 3) * tile * 0.09;
        ctx.lineTo(
          centerX + Math.cos(angle) * distance + Math.cos(angle + Math.PI / 2) * jitter,
          centerY + Math.sin(angle) * distance + Math.sin(angle + Math.PI / 2) * jitter
        );
      }
      ctx.strokeStyle = "#d9ffff";
      ctx.shadowColor = "#36dfff";
      ctx.shadowBlur = 12;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    ctx.restore();
  }

  drawShatterEffect(position, destroyedAt, now) {
    const elapsed = now - destroyedAt;
    if (elapsed < 0 || elapsed > 700) return;

    const ctx = this.ctx;
    const tile = CONFIG.tileSize;
    const centerX = CONFIG.levelMapOffsetX + (position.col + 0.5) * tile;
    const centerY = CONFIG.levelMapOffsetY + (position.row + 0.5) * tile;
    const progress = elapsed / 700;
    ctx.save();
    ctx.globalAlpha = 1 - progress;
    if (progress < 0.18) {
      ctx.strokeStyle = "#d9ffff";
      ctx.lineWidth = 4;
      ctx.strokeRect(centerX - 20, centerY - 23, 40, 42);
      ctx.fillStyle = "rgba(82, 206, 232, 0.35)";
      ctx.fillRect(centerX - 20, centerY - 23, 40, 42);
    } else {
      const shards = [
        [-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]
      ];
      const distance = 8 + progress * 26;
      shards.forEach(([dx, dy], index) => {
        const x = centerX + dx * distance;
        const y = centerY + dy * distance + progress * progress * 12;
        ctx.fillStyle = index % 2 ? "#65dff5" : "#eaffff";
        ctx.beginPath();
        ctx.moveTo(x, y - 5);
        ctx.lineTo(x + 4, y);
        ctx.lineTo(x, y + 5);
        ctx.lineTo(x - 4, y);
        ctx.closePath();
        ctx.fill();
      });
    }
    ctx.restore();
  }

  drawLevel(level, character, game, screen, now, hasNextLevel = false) {
    const ctx = this.ctx;
    const tile = CONFIG.tileSize;
    this.clear();
    this.lastHitboxes = [];
    this.minimapBounds = null;
    if (level.goal.type === "restore-crystal") {
      this.drawCrystalProgress(game, now);
      this.drawCrystalBalanceBar(level, game, now);
    } else {
      this.drawChargeMeter(level, game, now);
    }

    const robots = (level.robots || [level.robot]).map((robot, index) => {
      const robotState = game.robots[index];
      let position = robotState.retractionPosition
        ? { ...robotState.retractionPosition }
        : robot.route[robotState.routeIndex];
      if (robotState.move && !robotState.retractionPosition) {
        const progress = Math.min(1, Math.max(0,
          (now - robotState.move.startedAt) / CONFIG.robot.moveDurationMs));
        const eased = progress * progress * (3 - 2 * progress);
        position = {
          col: robotState.move.from.col + (robotState.move.to.col - robotState.move.from.col) * eased,
          row: robotState.move.from.row + (robotState.move.to.row - robotState.move.from.row) * eased
        };
      }
      return { robot, position, state: robotState };
    });

    let playerCol = game.playerPos.col;
    let playerRow = game.playerPos.row;
    if (game.move) {
      const progress = Math.min(1, Math.max(0, (now - game.move.startedAt) / CONFIG.movementDurationMs));
      const eased = progress * progress * (3 - 2 * progress);
      playerCol = game.move.from.col + (game.move.to.col - game.move.from.col) * eased;
      playerRow = game.move.from.row + (game.move.to.row - game.move.from.row) * eased;
    }

    const mobile = this.isMobileCanvas();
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
        if (mapCell === " ") continue;
        if (mapCell === "#" || mapCell === "X") this.drawWall(col, row, level.groundType);
        else {
          this.drawFloor(col, row, level.groundType);
          if (mapCell === "+") this.drawPortal(col, row);
        }
      }
    }

    const retractingSentries = (level.goal.type === "restore-crystal" &&
      game.crystalBalanceComplete) ||
      (level.goal.type === "freeze-guardian" &&
        game.robotRetractionStartedAt !== null);
    const robotRetractionProgress = retractingSentries &&
      game.robotRetractionStartedAt !== null
      ? Math.min(1, Math.max(0,
        (now - game.robotRetractionStartedAt) / CONFIG.crystalRobotRetractionMs))
      : 0;

    this.drawCrystalConduits(level, robots, game, now);
    robots.forEach(({ robot, position, state: robotState }) => {
      if (robotState.destroyedAt === null) this.drawHeatField(robot, position, now);
    });
    if (level.exit) this.drawExit(level, game, now);
    this.drawBench(level, game, now);
    this.drawCrystal(level, now, game);
    game.cells.forEach((cell) => {
      if (level.goal.type !== "freeze-guardian") this.drawButton(cell);
      if (cell.ready) this.drawEnergy(cell, now);
      else this.drawChargingCell(cell, now);
    });
    if (retractingSentries) {
      robots.forEach(({ robot, position }) => {
        this.drawRobotCompartment(position, robotRetractionProgress, now);
      });
    }

    if (level.goal.type === "key" && game.keySpawned && !game.hasKey) {
      this.drawKey(level.key.col, level.key.row, now);
    }
    robots.forEach(({ robot, position, state: robotState }) => {
      const shouldRetract = retractingSentries &&
        (level.goal.type === "freeze-guardian" || Boolean(robot.balanceRole));
      const retractionComplete = shouldRetract && robotRetractionProgress >= 1;
      if (robotState.destroyedAt === null) {
        if (retractionComplete) return;
        this.drawRobot(
          robot,
          position,
          shouldRetract,
          shouldRetract ? robotRetractionProgress : 0
        );
        if (level.goal.type === "key" && !shouldRetract) {
          this.drawPhaseOneElectricEffect(position, now);
        }
        if (!shouldRetract) {
          this.drawRobotEnergy(robot, position, robotState, game, now);
        }
      } else if (shouldRetract) {
        if (!retractionComplete) {
          this.drawRobot(robot, position, true, robotRetractionProgress);
        }
      } else {
        this.drawShatterEffect(position, robotState.destroyedAt, now);
      }
    });
    this.drawGuardLasers(game.guardLasers, now);
    this.drawLaser(game.laser, now);
    this.drawEnergyWave(game.energyWave, now);
    if (level.goal.type === "key" || level.goal.type === "freeze-guardian") {
      this.drawCollisionArc(game.collisionEffect, now);
    }
    const characterSize = playerRow >= level.rows - 1
      ? tile
      : Math.round(tile * 1.12);
    const isExitSequence = game.exitSequenceStartedAt !== null &&
      level.exit &&
      game.playerPos.col === level.exit.col &&
      game.playerPos.row === level.exit.row;
    const exitEntryProgress = isExitSequence ? getExitEntryProgress(game, now) : 0;
    const playerVisibleInScene = !isExitSequence || exitEntryProgress < 0.9;
    if (game.crystalReleasedAt !== null) {
      const progress = Math.min(1, (now - game.crystalReleasedAt) / CONFIG.crystalTeleportMs);
      this.drawTeleportEffect(game.playerPos, level.crystal, now, game.crystalReleasedAt);
      const rise = Math.sin(Math.min(1, progress / 0.62) * Math.PI / 2) * tile * 0.48;
      const fade = smoothstep((progress - 0.52) / 0.48);
      const shrinking = smoothstep((progress - 0.38) / 0.62);
      const transportedSize = Math.round(characterSize * (1 - shrinking * 0.28));
      ctx.save();
      ctx.globalAlpha = 1 - fade;
      this.drawCharacterSprite(
        character,
        CONFIG.levelMapOffsetX + playerCol * tile - (transportedSize - tile) / 2,
        CONFIG.levelMapOffsetY + playerRow * tile - (transportedSize - tile) / 2 - rise,
        transportedSize,
        game.facing,
        0
      );
      ctx.restore();
    } else {
      const exitingCharacterSize = isExitSequence
        ? Math.max(1, Math.round(characterSize * (1 - exitEntryProgress * 0.82)))
        : characterSize;
      ctx.save();
      ctx.globalAlpha = 1 - exitEntryProgress;
      this.drawCharacterSprite(
        character,
        CONFIG.levelMapOffsetX + playerCol * tile + (tile - exitingCharacterSize) / 2,
        CONFIG.levelMapOffsetY + playerRow * tile + (tile - exitingCharacterSize) / 2,
        exitingCharacterSize,
        game.facing,
        game.move ? game.stepPhase : 0
      );
      ctx.restore();
    }
    if (playerVisibleInScene &&
        (level.goal.type === "freeze-guardian" || level.goal.type === "restore-crystal")) {
      this.drawIceWeapon(game.playerPos, game.facing);
    }
    if (playerVisibleInScene) {
      this.drawPlayerShock(playerCol, playerRow, now, game.playerStunnedUntil);
      this.drawPlayerIndicator(playerCol, playerRow, game.facing, now);
    }
    this.drawFloatingTexts(game.messages, now);
    ctx.restore();

    if (mobile) this.drawMinimap(level, game, playerCol, playerRow, robots, now);
    this.drawKeyMaterialization(now, game.keyMaterializationStartedAt);
    this.drawIceWeaponMaterialization(level, game, now);
    if (screen === "WON") this.drawVictoryOverlay(level, hasNextLevel);
  }

  getMobileCamera(level, playerCol, playerRow) {
    const tile = CONFIG.tileSize;
    const renderScale = this.canvas.getBoundingClientRect().width / this.canvas.width;
    const landscape = window.matchMedia("(pointer: coarse) and (orientation: landscape)").matches;
    const targetTileSize = landscape
      ? Math.max(
        CONFIG.mobileMinTileSizePx,
        Math.min(
          CONFIG.mobileLandscapeMaxTileSizePx,
          this.canvas.clientWidth * CONFIG.mobileLandscapeMapWidthRatio / level.cols
        )
      )
      : Math.max(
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

  drawMinimap(level, game, playerCol, playerRow, robots, now) {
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
        ctx.fillStyle = mapCell === " "
          ? "#08111a"
          : mapCell === "#" || mapCell === "X"
            ? CONFIG.colors.wallHighlight
            : mapCell === "+" || mapCell === "C"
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
      ctx.fillStyle = cell.value < 0 ? "#65dff5" : CONFIG.colors.amber;
      ctx.fillRect(
        mapX + cell.col * cellSize + 1,
        mapY + cell.row * cellSize + 1,
        cellSize - 2,
        cellSize - 2
      );
    });

    if (level.goal.type === "key" && game.keySpawned && !game.hasKey) {
      ctx.fillStyle = CONFIG.colors.amber;
      ctx.fillRect(
        mapX + level.key.col * cellSize + 1,
        mapY + level.key.row * cellSize + 1,
        cellSize - 2,
        cellSize - 2
      );
    }

    if (level.exit) {
      ctx.fillStyle = game.exitUnlocked ? CONFIG.colors.positive : CONFIG.colors.lockedDoor;
      ctx.fillRect(
        mapX + level.exit.col * cellSize + 1,
        mapY + level.exit.row * cellSize + 1,
        cellSize - 2,
        cellSize - 2
      );
    }
    if (level.crystal) {
      ctx.fillStyle = "#eaffff";
      ctx.fillRect(
        mapX + level.crystal.col * cellSize + 1,
        mapY + level.crystal.row * cellSize + 1,
        cellSize - 2,
        cellSize - 2
      );
    }
    if (level.bench) {
      ctx.fillStyle = CONFIG.colors.amber;
      ctx.fillRect(
        mapX + level.bench.col * cellSize + 1,
        mapY + level.bench.row * cellSize + 1,
        cellSize - 2,
        cellSize - 2
      );
    }
    robots.forEach(({ robot, position, state: robotState }) => {
      const retractsIntoCompartment =
        (level.goal.type === "restore-crystal" &&
          Boolean(robot.balanceRole) &&
          game.crystalBalanceComplete) ||
        (level.goal.type === "freeze-guardian" &&
          game.robotRetractionStartedAt !== null);
      if (robotState.destroyedAt !== null && !retractsIntoCompartment) return;
      if (retractsIntoCompartment &&
          game.robotRetractionStartedAt !== null &&
          now - game.robotRetractionStartedAt >= CONFIG.crystalRobotRetractionMs) return;
      ctx.fillStyle = retractsIntoCompartment
        ? "#879196"
        : robot.kind === "heater" || robot.kind === "laser-guard" || robot.balanceRole
          ? "#ff455f"
          : CONFIG.colors.negative;
      ctx.fillRect(
        mapX + Math.round(position.col * cellSize) + 1,
        mapY + Math.round(position.row * cellSize) + 1,
        cellSize - 2,
        cellSize - 2
      );
    });
    if (game.exitSequenceStartedAt === null) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(
        mapX + Math.round(playerCol * cellSize) + 1,
        mapY + Math.round(playerRow * cellSize) + 1,
        cellSize - 2,
        cellSize - 2
      );
    }
    ctx.restore();
  }

  drawVictoryOverlay(level, hasNextLevel) {
    const ctx = this.ctx;
    ctx.fillStyle = "rgba(7, 17, 25, 0.82)";
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.fillStyle = CONFIG.colors.accent;
    ctx.textAlign = "center";
    const finalVictory = level.goal.type === "restore-crystal";
    ctx.font = finalVictory
      ? "bold 25px 'Courier New', monospace"
      : "bold 32px 'Courier New', monospace";
    ctx.fillText(
      finalVictory ? "CRISTAL GEMINI RESGATADO!" : "FASE CONCLUÍDA!",
      this.canvas.width / 2,
      190
    );
    ctx.fillStyle = CONFIG.colors.textPrimary;
    ctx.font = "16px 'Courier New', monospace";
    ctx.fillText(
      finalVictory ? "Agente e cristal teleportados." : level.name,
      this.canvas.width / 2,
      230
    );
    ctx.fillStyle = CONFIG.colors.amber;
    ctx.fillText(
     hasNextLevel ? "Clique em \"R\" para REINICIAR" : "Clique em \"R\" para REINICIAR   •   Esc: menu",

      this.canvas.width / 2,
      274
    );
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
