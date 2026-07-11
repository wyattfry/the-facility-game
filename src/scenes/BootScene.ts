import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('boot');
  }

  create(): void {
    this.add.text(160, 90, 'FACILITY BREAKOUT', {
      color: '#d8f7ff',
      fontFamily: 'monospace',
      fontSize: '12px',
    }).setOrigin(0.5);
  }
}
