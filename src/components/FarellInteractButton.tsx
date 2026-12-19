import { useEffect, useState } from 'react';
import { gameInputBridge, type FarellPrompt } from '../game/systems/InputBridge';

export function FarellInteractButton() {
  const [prompt, setPrompt] = useState<FarellPrompt | null>(() =>
    gameInputBridge.getFarellPrompt(),
  );

  useEffect(() => {
    return gameInputBridge.subscribeFarellPrompt(setPrompt);
  }, []);

  if (!prompt || !prompt.visible) {
    return null;
  }

  return (
    <button
      type="button"
      className="interact-btn sb-farell-btn"
      onClick={() => gameInputBridge.triggerFarellInteract()}
      onPointerDown={(e) => e.stopPropagation()}
      aria-label={`${prompt.label} (tekan F)`}
    >
      <img
        src="/assets/ui/farell-portrait.svg"
        alt=""
        className="sb-farell-btn__avatar"
        aria-hidden="true"
      />
      <span className="interact-btn__label">{prompt.label}</span>
      <span className="interact-btn__key">F</span>
    </button>
  );
}
