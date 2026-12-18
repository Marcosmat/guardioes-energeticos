export class InputHandler {
  constructor(canvas) {
    this.canvas = canvas;
    this.keysDown = new Set();
    this.justPressed = new Set();
    this.clickQueue = [];
    this.touchPointers = new Map();

    window.addEventListener("keydown", (e) => {
      const code = e.code;
      const isRangeSlider = e.target instanceof HTMLInputElement && e.target.type === "range";
      const isNativeActionButton = e.target instanceof HTMLButtonElement &&
        (e.target.classList.contains("equipment-image-button") ||
          e.target.closest(".equipment-info-modal"));
      if (!isRangeSlider && !isNativeActionButton &&
          ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(code)) {
        e.preventDefault();
      }
      if (!this.keysDown.has(code)) {
        this.justPressed.add(code);
      }
      this.keysDown.add(code);
    });

    window.addEventListener("keyup", (e) => {
      this.keysDown.delete(e.code);
    });

    this.canvas.addEventListener("click", (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const scaleX = this.canvas.width / rect.width;
      const scaleY = this.canvas.height / rect.height;
      this.clickQueue.push({
        x: (e.clientX - rect.left) * scaleX,
        y: (e.clientY - rect.top) * scaleY
      });
    });

    document.querySelectorAll(".touch-controls [data-key]").forEach((button) => {
      button.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        const code = button.dataset.key;
        this.pressKey(code);
        this.touchPointers.set(e.pointerId, code);
        button.setPointerCapture(e.pointerId);
      });

      const releasePointer = (e) => {
        const code = this.touchPointers.get(e.pointerId);
        if (!code) return;
        this.touchPointers.delete(e.pointerId);
        this.releaseKey(code);
      };

      button.addEventListener("pointerup", releasePointer);
      button.addEventListener("pointercancel", releasePointer);
      button.addEventListener("lostpointercapture", releasePointer);
      button.addEventListener("contextmenu", (e) => e.preventDefault());
    });
  }

  pressKey(code) {
    if (!this.keysDown.has(code)) this.justPressed.add(code);
    this.keysDown.add(code);
  }

  releaseKey(code) {
    this.keysDown.delete(code);
  }

  isDown(code) {
    return this.keysDown.has(code);
  }

  wasPressed(code) {
    return this.justPressed.has(code);
  }

  consumeClick() {
    return this.clickQueue.shift() || null;
  }

  endFrame() {
    this.justPressed.clear();
  }
}