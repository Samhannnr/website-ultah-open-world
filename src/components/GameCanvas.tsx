import { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import { createPhaserConfig } from '../game/config/gameConfig';

export function GameCanvas() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const gameRef = useRef<Phaser.Game | null>(null);

  useEffect(() => {
    const host = containerRef.current;
    if (!host || gameRef.current) {
      return;
    }

    const game = new Phaser.Game(createPhaserConfig(host));
    gameRef.current = game;

    return () => {
      game.destroy(true);
      gameRef.current = null;
    };
  }, []);

  return <div ref={containerRef} className="game-canvas-host" aria-label="Dirra's Little World canvas" />;
}
