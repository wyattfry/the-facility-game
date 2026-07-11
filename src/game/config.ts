import Phaser from 'phaser';
import { BootScene } from '../scenes/BootScene';

export const gameConfig: Phaser.Types.Core.GameConfig = {
  type: Phaser.CANVAS,
  parent: 'game',
  width: 320,
  height: 180,
  pixelArt: true,
  scene: [BootScene],
};
