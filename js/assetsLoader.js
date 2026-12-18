export class AssetsLoader {
  constructor() {
    this.images = new Map();
    this.sounds = new Map();
    this.activeSounds = new Map();
    this.currentMusic = null;
    this.currentMusicKey = null;
    this.muted = true;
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
      console.warn(`Não foi possível carregar o áudio "${src}".`, audio.error);
    });
    this.sounds.set(key, audio);
  }

  playSound(key, onComplete = null) {
    if (this.muted) {
      if (onComplete) onComplete();
      return;
    }
    const baseAudio = this.sounds.get(key);
    if (!baseAudio) {
      if (onComplete) onComplete();
      return;
    }
    const sound = baseAudio.cloneNode();
    sound.volume = 0.35;
    let completed = false;
    const complete = () => {
      if (completed) return;
      completed = true;
      this.activeSounds.delete(sound);
      if (onComplete) onComplete();
    };
    this.activeSounds.set(sound, complete);
    sound.addEventListener("ended", complete, { once: true });
    sound.addEventListener("error", () => {
      console.warn(`Não foi possível reproduzir o efeito "${key}".`, sound.error);
      complete();
    }, { once: true });
    sound.play().catch((error) => {
      if (error.name !== "AbortError") {
        console.warn(`Não foi possível reproduzir o efeito "${key}".`, error);
      }
      complete();
    });
  }

  playMusic(key) {
    const music = this.sounds.get(key);
    if (!music) return;
    if (this.currentMusicKey === key && this.currentMusic === music && !music.paused) return;

    this.stopMusic(false);
    this.currentMusicKey = key;
    if (this.muted) return;

    music.loop = true;
    music.volume = 0.45;
    music.currentTime = 0;
    this.currentMusic = music;
    music.play().catch((error) => {
      if (this.currentMusic === music && error.name !== "AbortError") {
        console.warn(`Não foi possível reproduzir a trilha "${key}".`, error);
      }
    });
  }

  stopMusic(clearKey = true) {
    if (this.currentMusic) {
      this.currentMusic.pause();
      this.currentMusic.currentTime = 0;
      this.currentMusic.loop = false;
      this.currentMusic = null;
    }
    if (clearKey) this.currentMusicKey = null;
  }

  stopAllSounds() {
    this.stopMusic();
    this.stopActiveSounds();
  }

  stopActiveSounds() {
    const activeSounds = Array.from(this.activeSounds.entries());
    this.activeSounds.clear();
    activeSounds.forEach(([sound, complete]) => {
      sound.pause();
      sound.currentTime = 0;
      complete();
    });
  }

  setMuted(muted) {
    if (this.muted === muted) return this.muted;
    this.muted = muted;
    if (muted) {
      this.stopMusic(false);
      this.stopActiveSounds();
    } else if (this.currentMusicKey) {
      this.playMusic(this.currentMusicKey);
    }
    return this.muted;
  }

  toggleMute() {
    return this.setMuted(!this.muted);
  }
}