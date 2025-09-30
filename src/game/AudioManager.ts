export class AudioManager {
  private sounds: Map<string, HTMLAudioElement> = new Map();
  private enabled: boolean = true;

  constructor() {
    this.loadSounds();
  }

  private loadSounds() {
    const soundFiles = {
      smash: "/sounds/smash.wav",
      swing: "/sounds/swing.wav",
      break: "/sounds/break.wav",
    };

    Object.entries(soundFiles).forEach(([key, path]) => {
      try {
        const audio = new Audio();
        audio.preload = "auto";
        audio.volume = 0.3;

        // Handle loading errors gracefully
        audio.addEventListener("error", () => {
          console.warn(`Failed to load sound: ${key} from ${path}`);
        });

        audio.addEventListener("canplaythrough", () => {
          console.log(`Sound loaded: ${key}`);
        });

        audio.src = path;
        this.sounds.set(key, audio);
      } catch (error) {
        console.warn(`Error creating audio for ${key}:`, error);
      }
    });
  }

  play(soundKey: string, volume: number = 1) {
    if (!this.enabled) return;

    try {
      const sound = this.sounds.get(soundKey);
      if (sound) {
        sound.currentTime = 0;
        sound.volume = Math.min(volume * 0.3, 1);
        sound.play().catch((error) => {
          console.log(`Audio play failed for ${soundKey}:`, error.message);
        });
      }
    } catch (error) {
      console.warn(`Error playing sound ${soundKey}:`, error);
    }
  }

  playWithRandomPitch(soundKey: string, volume: number = 1) {
    if (!this.enabled) return;

    try {
      const sound = this.sounds.get(soundKey);
      if (sound) {
        sound.currentTime = 0;
        sound.volume = Math.min(volume * 0.3, 1);
        sound.playbackRate = 0.8 + Math.random() * 0.4;
        sound.play().catch((error) => {
          console.log(`Audio play failed for ${soundKey}:`, error.message);
        });
      }
    } catch (error) {
      console.warn(`Error playing sound ${soundKey}:`, error);
    }
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
    console.log("Audio", enabled ? "enabled" : "disabled");
  }

  isEnabled(): boolean {
    return this.enabled;
  }
}
