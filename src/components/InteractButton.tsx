import { useEffect, useState } from 'react';
import { gameInputBridge, type InteractPrompt } from '../game/systems/InputBridge';

export function InteractButton() {
  const [prompt, setPrompt] = useState<InteractPrompt | null>(() =>
    gameInputBridge.getInteractPrompt(),
  );

  useEffect(() => {
    return gameInputBridge.subscribeInteractPrompt(setPrompt);
  }, []);

  if (!prompt) {
    return null;
  }

  const isDoor = prompt.kind === 'door';
  const isLocked = Boolean(prompt.locked);
  const icon = isDoor ? (isLocked ? '🔒' : '🚪') : prompt.kind === 'object' ? '✿' : '♥';
  const badgeText = prompt.actionText ?? 'E';
  const buttonText = isDoor ? `${badgeText} · ${prompt.label}` : prompt.label;
  const hasMultiple = (prompt.candidateCount ?? 1) > 1;

  return (
    <div className="sb-interact-row" onPointerDown={(e) => e.stopPropagation()}>
      {hasMultiple && (
        <button
          type="button"
          className="sb-switch-target-btn"
          onClick={() => gameInputBridge.cycleInteractTarget()}
          aria-label="Ganti target interaksi terdekat"
          title="Ganti target interaksi (Tab)"
        >
          ↻ Target
        </button>
      )}
      <button
        type="button"
        className={`interact-btn sb-interact-stamp ${isLocked ? 'interact-btn--locked' : ''} ${
          isDoor && !isLocked ? 'interact-btn--door' : ''
        }`}
        onClick={() => gameInputBridge.triggerInteract()}
        aria-label={buttonText}
      >
        <span className="interact-btn__icon" aria-hidden="true">
          {icon}
        </span>
        <span className="interact-btn__label">{buttonText}</span>
        {!isDoor && <span className="interact-btn__key">{badgeText}</span>}
      </button>
    </div>
  );
}
