import Phaser from 'phaser'
import { facilityMap } from '../content/facilityMap'
import { PlayerController } from '../player/PlayerController'
import { RaycastRenderer, type Billboard } from '../render/RaycastRenderer'
import { validateMap } from '../world/validateMap'

export class GameScene extends Phaser.Scene {
  private viewRenderer?: RaycastRenderer
  private player?: PlayerController
  private billboards: Billboard[] = []
  private pausePanel?: Phaser.GameObjects.Container
  private weapon?: Phaser.GameObjects.Container

  constructor() {
    super('game')
  }

  create(): void {
    const errors = validateMap(facilityMap)
    if (errors.length > 0) throw new Error(`Invalid detention map:\n${errors.join('\n')}`)
    const start = facilityMap.playerStart
    if (!start) throw new Error('Detention map has no player start')

    this.viewRenderer = new RaycastRenderer(this)
    this.billboards = [
      ...facilityMap.guards.map((guard) => ({ ...guard, kind: 'guard' as const, color: 0x315f9e })),
      ...facilityMap.pickups.map((pickup) => ({ ...pickup, kind: 'pickup' as const, color: pickup.kind === 'keycard' ? 0xffd15c : 0x62f5ff })),
    ]
    this.viewRenderer.render(facilityMap, start, this.billboards)

    this.add.rectangle(160, 174, 102, 12, 0x071018, 0.9).setStrokeStyle(1, 0x4cb6c4)
    this.add.text(6, 5, 'DETENTION BLOCK // CELL 07', { color: '#9fe8f2', fontFamily: 'monospace', fontSize: '7px' })
    this.add.text(6, 164, 'HP 100', { color: '#e8faff', fontFamily: 'monospace', fontSize: '7px' })
    this.add.text(268, 164, 'HEAT 00', { color: '#63e4ff', fontFamily: 'monospace', fontSize: '7px' })
    const weaponGraphics = this.add.graphics()
      .fillStyle(0x182632).fillRect(137, 145, 46, 35)
      .fillStyle(0x4b7281).fillRect(145, 139, 30, 29)
      .fillStyle(0x62e6ff).fillRect(151, 142, 18, 3)
    this.weapon = this.add.container(0, 0, [weaponGraphics])
    this.add.rectangle(160, 90, 5, 1, 0xbdfaff)
    this.add.rectangle(160, 90, 1, 5, 0xbdfaff)
    this.add.text(160, 16, 'OBJECTIVE: ESCAPE YOUR CELL', { color: '#ffd66b', fontFamily: 'monospace', fontSize: '7px' }).setOrigin(0.5)

    const shade = this.add.rectangle(160, 90, 238, 53, 0x03070c, 0.88).setStrokeStyle(1, 0x62e6ff)
    const title = this.add.text(160, 77, 'CLICK TO ENTER THE FACILITY', { color: '#bdfaff', fontFamily: 'monospace', fontSize: '9px' }).setOrigin(0.5)
    const controls = this.add.text(160, 94, 'WASD MOVE  •  MOUSE LOOK  •  SHIFT SPRINT  •  ESC PAUSE', { color: '#ffffff', fontFamily: 'monospace', fontSize: '6px' }).setOrigin(0.5)
    this.pausePanel = this.add.container(0, 0, [shade, title, controls]).setDepth(20)
    this.player = new PlayerController(this, facilityMap, start, (paused) => this.pausePanel?.setVisible(paused))
  }

  update(_time: number, delta: number): void {
    if (!this.player || !this.viewRenderer) return
    this.player.update(delta)
    this.viewRenderer.render(facilityMap, this.player.position, this.billboards)
    if (this.weapon) this.weapon.y = this.player.position.pitch * 0.12
  }
}
