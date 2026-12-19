import { LOCATION_ORDER } from '../data/worldConfig';
import type { GameProgressState } from '../types/game';
import { WashiTape } from './scrapbook';

interface PlayerHudProps {
  progress: GameProgressState;
}

export function PlayerHud({ progress }: PlayerHudProps) {
  const completedCount = LOCATION_ORDER.filter(
    (id) => progress.locations[id] === 'completed',
  ).length;
  const totalCount = LOCATION_ORDER.length;

  return (
    <aside className="player-hud sb-hud-tag" aria-label="Player status">
      <WashiTape
        color="mint"
        rotation={-8}
        width={38}
        style={{ top: '-6px', left: '12px', height: '13px' }}
      />
      <div className="player-hud__avatar">
        <img
          src="/assets/ui/dirra-portrait.svg"
          alt="Dirra"
          className="player-hud__portrait-img"
        />
      </div>
      <div className="player-hud__info">
        <div className="player-hud__name">
          Dirra
          {progress.receivedFlowerCount > 0 ? (
            <span
              className="sb-hud-flower-badge"
              title={`Dapet ${progress.receivedFlowerCount} bunga dari Farell`}
            >
              🌸×{progress.receivedFlowerCount}
            </span>
          ) : null}
        </div>
        <div className="player-hud__progress">
          {progress.freeExplorationUnlocked
            ? 'Free Exploration ★'
            : `Scrapbook: ${completedCount}/${totalCount}`}
        </div>
      </div>
    </aside>
  );
}
