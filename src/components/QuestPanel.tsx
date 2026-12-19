import { useState } from 'react';
import { WORLD_LOCATIONS } from '../data/worldConfig';
import { progressManager } from '../systems/ProgressManager';
import type { GameProgressState } from '../types/game';

interface QuestPanelProps {
  progress: GameProgressState;
}

const STATUS_BADGE: Record<string, { text: string; className: string }> = {
  locked: { text: 'Terkunci', className: 'quest-status--locked' },
  unlocked: { text: 'Terbuka', className: 'quest-status--unlocked' },
  visited: { text: 'Dikunjungi', className: 'quest-status--visited' },
  completed: { text: 'Selesai ★', className: 'quest-status--completed' },
};

export function QuestPanel({ progress }: QuestPanelProps) {
  const [expanded, setExpanded] = useState(false);
  const activeId = progressManager.getActiveMissionLocation();
  const activeMeta = WORLD_LOCATIONS.find((l) => l.id === activeId) ?? WORLD_LOCATIONS[0];
  const currentMeta =
    WORLD_LOCATIONS.find((l) => l.id === progress.currentLocation) ?? WORLD_LOCATIONS[0];

  return (
    <section
      className="quest-panel sb-quest-bookmark"
      onPointerDown={(e) => e.stopPropagation()}
      aria-label="Quest and progression tracker"
    >
      <button
        type="button"
        className="quest-panel__header"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
      >
        <div className="quest-panel__summary">
          <span className="quest-panel__loc">
            <span aria-hidden="true">🔖</span> {currentMeta.name}
          </span>
          <span className="quest-panel__mission">
            {progress.freeExplorationUnlocked
              ? 'Semua udah beres — bebas muter-muter ke mana aja!'
              : `Misi: ${activeMeta.missionText}`}
          </span>
        </div>
        <span className="quest-panel__chevron" aria-hidden="true">
          {expanded ? '▲' : '▼'}
        </span>
      </button>

      {expanded && (
        <ul className="quest-panel__list">
          {WORLD_LOCATIONS.map((loc) => {
            const status = progress.locations[loc.id];
            const badge = STATUS_BADGE[status];
            return (
              <li key={loc.id} className="quest-panel__item">
                <span className="quest-panel__item-name">
                  {loc.order}. {loc.name}
                </span>
                <span className={`quest-status ${badge.className}`}>{badge.text}</span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
