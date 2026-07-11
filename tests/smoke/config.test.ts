import { describe, expect, it } from 'vitest';
import Phaser from 'phaser';
import { gameConfig } from '../../src/game/config';
import { BootScene } from '../../src/scenes/BootScene';
import { GameScene } from '../../src/scenes/GameScene';

describe('game config', () => {
  it('configures a pixel-art canvas at the internal resolution with the boot scene', () => {
    expect(gameConfig.type).toBe(Phaser.CANVAS);
    expect(gameConfig.width).toBe(320);
    expect(gameConfig.height).toBe(180);
    expect(gameConfig.pixelArt).toBe(true);
    expect(gameConfig.scene).toEqual([BootScene, GameScene]);
  });
});
