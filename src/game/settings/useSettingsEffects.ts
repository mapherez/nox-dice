import { useEffect } from 'react';
import { noxAudio } from '../audio/audioEngine';
import { useSettingsStore } from '../store/useSettingsStore';

export function useSettingsEffects() {
  const animationSpeed = useSettingsStore((state) => state.animationSpeed);
  const musicVolume = useSettingsStore((state) => state.musicVolume);
  const reducedMotion = useSettingsStore((state) => state.reducedMotion);
  const sfxVolume = useSettingsStore((state) => state.sfxVolume);

  useEffect(() => {
    noxAudio.applySettings({ musicVolume, sfxVolume });
  }, [musicVolume, sfxVolume]);

  useEffect(() => {
    document.documentElement.dataset.noxAnimationSpeed = animationSpeed;
    document.documentElement.dataset.noxReducedMotion = String(reducedMotion);

    return () => {
      delete document.documentElement.dataset.noxAnimationSpeed;
      delete document.documentElement.dataset.noxReducedMotion;
    };
  }, [animationSpeed, reducedMotion]);

  useEffect(() => {
    const unlockAudio = () => {
      void noxAudio.unlock();
    };

    window.addEventListener('pointerdown', unlockAudio, { capture: true });
    window.addEventListener('keydown', unlockAudio, { capture: true });

    return () => {
      window.removeEventListener('pointerdown', unlockAudio, { capture: true });
      window.removeEventListener('keydown', unlockAudio, { capture: true });
    };
  }, []);
}
