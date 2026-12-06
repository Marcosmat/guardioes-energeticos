export class AssetsLoader {
  constructor() {
    this.images = new Map();
    this.sounds = new Map();
    this.muted = false;
  }

  loadImage(key, src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        this.images.set(key, img);
        resolve(img);
      };
      img.onerror = () => {
        // Sem erro fatal se o arquivo ainda não existir
        this.images.set(key, null);
        resolve(null);
      };
      img.src = src;
    });
  }

  loadSound(key, src) {
    if (!src) {
      this.sounds.set(key, null);
      return;
    }
    const audio = new Audio(src);
    audio.preload = "auto";
    audio.addEventListener("error", () => {
      this.sounds.set(key, null);
    });
    this.sounds.set(key, audio);
  }

  playSound(key) {
    if (this.muted) return;
    const baseAudio = this.sounds.get(key);
    if (!baseAudio) return;
    try {
      const clone = baseAudio.cloneNode();
      clone.volume = 0.35;
      clone.play().catch(() => {});
    } catch (_) {
      // Ignora bloqueio de áudio do navegador
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }
}