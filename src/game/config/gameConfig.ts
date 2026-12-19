import Phaser from 'phaser';
import { PreloadScene } from '../scenes/PreloadScene';
import { PrototypeP0Scene } from '../scenes/PrototypeP0Scene';
import { WelcomeGardenScene } from '../scenes/WelcomeGardenScene';

export function isPrototypeP0Mode(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  return new URLSearchParams(window.location.search).get('p0') === '1';
}

export function createPhaserConfig(parent: HTMLElement): Phaser.Types.Core.GameConfig {
  const scenes = isPrototypeP0Mode()
    ? [PrototypeP0Scene]
    : [PreloadScene, WelcomeGardenScene];

  return {
    type: Phaser.AUTO,
    parent,
    width: parent.clientWidth || window.innerWidth,
    height: parent.clientHeight || window.innerHeight,
    transparent: true,
    antialias: true,
    roundPixels: false,
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    scene: scenes,
  };
}
