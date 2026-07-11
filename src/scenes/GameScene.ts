import Phaser from 'phaser'
import { CellAudio } from '../audio/CellAudio'
import { CellEscape, type CellEvent, type CellTarget } from '../campaign/CellEscape'
import { cellPromptFor, visibleCellTargets } from '../campaign/CellRuntime'
import { facilityMap } from '../content/facilityMap'
import { GuardFightCutscene, loadFightViewings } from '../cutscenes/GuardFightCutscene'
import { CellGuardPatrol } from '../guards/CellGuardPatrol'
import { findInteractionTarget, type InteractionTarget } from '../interactions/InteractionTarget'
import { PlayerController } from '../player/PlayerController'
import { RaycastRenderer, type Billboard } from '../render/RaycastRenderer'
import { MinigameOverlay } from '../ui/MinigameOverlay'
import { validateMap } from '../world/validateMap'

const targets: InteractionTarget[] = [
  { id: 'cell-toilet', kind: 'toilet', label: 'SEARCH TOILET', x: 1.15, y: 1.5 },
  { id: 'food-tray', kind: 'food', label: 'EAT FOOD (+30 HP)', x: 1.55, y: 1.72 },
  { id: 'wifi-transmitter', kind: 'transmitter', label: 'HACK WI-FI TRANSMITTER', x: 2.45, y: 1.55 },
]

export class GameScene extends Phaser.Scene {
  private viewRenderer?: RaycastRenderer
  private player?: PlayerController
  private billboards: Billboard[] = []
  private guardBillboard?: Billboard
  private pausePanel?: Phaser.GameObjects.Container
  private escape = new CellEscape()
  private overlay?: MinigameOverlay
  private objectiveText?: Phaser.GameObjects.Text
  private healthText?: Phaser.GameObjects.Text
  private promptText?: Phaser.GameObjects.Text
  private subtitle?: Phaser.GameObjects.Text
  private interaction?: InteractionTarget | null
  private interactionKey?: Phaser.Input.Keyboard.Key
  private lockedForSequence = false
  private readonly patrol = new CellGuardPatrol()
  private readonly cellAudio = new CellAudio()

  constructor() { super('game') }

  create(): void {
    const errors = validateMap(facilityMap)
    if (errors.length > 0) throw new Error(`Invalid detention map:\n${errors.join('\n')}`)
    const start = facilityMap.playerStart
    if (!start) throw new Error('Detention map has no player start')
    const door = facilityMap.doors.find((candidate) => candidate.id === 'cell-door')
    if (door) door.openFraction = 0
    this.escape = new CellEscape(Math.random, { completedFightViewings: loadFightViewings() })

    this.viewRenderer = new RaycastRenderer(this)
    this.billboards = [
      ...facilityMap.guards.map((guard) => ({ ...guard, kind: 'guard' as const, color: 0x315f9e, scale: 0.36 })),
      ...facilityMap.pickups.map((pickup) => ({ ...pickup, kind: 'pickup' as const, color: pickup.kind === 'keycard' ? 0xffd15c : 0x62f5ff })),
      ...targets.map((target) => ({ ...target, kind: 'prop' as const, art: target.kind, scale: 0.55, color: target.kind === 'food' ? 0xe6a65a : target.kind === 'toilet' ? 0xa7c2c8 : 0x55d8e8 })),
    ]
    this.guardBillboard = this.billboards.find((billboard) => billboard.kind === 'guard')
    this.viewRenderer.render(facilityMap, start, this.billboards)

    this.add.rectangle(160, 174, 102, 12, 0x071018, 0.9).setStrokeStyle(1, 0x4cb6c4)
    this.add.text(6, 5, 'DETENTION BLOCK // CELL 07', { color: '#9fe8f2', fontFamily: 'monospace', fontSize: '7px' })
    this.healthText = this.add.text(6, 164, 'HP 100', { color: '#e8faff', fontFamily: 'monospace', fontSize: '7px' })
    this.add.text(268, 164, 'UNARMED', { color: '#63e4ff', fontFamily: 'monospace', fontSize: '7px' })
    this.add.rectangle(160, 90, 5, 1, 0xbdfaff); this.add.rectangle(160, 90, 1, 5, 0xbdfaff)
    this.objectiveText = this.add.text(160, 16, `OBJECTIVE: ${this.escape.objective}`, { color: '#ffd66b', fontFamily: 'monospace', fontSize: '7px' }).setOrigin(0.5)
    this.promptText = this.add.text(160, 128, '', { color: '#ffffff', backgroundColor: '#071018', fontFamily: 'monospace', fontSize: '7px', padding: { x: 4, y: 2 } }).setOrigin(0.5).setDepth(15)
    this.subtitle = this.add.text(160, 38, '', { color: '#ffcc74', backgroundColor: '#100703', fontFamily: 'monospace', fontSize: '7px', align: 'center', wordWrap: { width: 280 } }).setOrigin(0.5).setDepth(30)

    const shade = this.add.rectangle(160, 90, 238, 53, 0x03070c, 0.88).setStrokeStyle(1, 0x62e6ff)
    const title = this.add.text(160, 77, 'CLICK TO ENTER THE FACILITY', { color: '#bdfaff', fontFamily: 'monospace', fontSize: '9px' }).setOrigin(0.5)
    const controls = this.add.text(160, 94, 'WASD MOVE • MOUSE LOOK • E INTERACT • ESC PAUSE', { color: '#ffffff', fontFamily: 'monospace', fontSize: '6px' }).setOrigin(0.5)
    this.pausePanel = this.add.container(0, 0, [shade, title, controls]).setDepth(20)
    this.player = new PlayerController(this, facilityMap, start, (paused) => this.pausePanel?.setVisible(paused))
    this.interactionKey = this.input.keyboard?.addKey('E')
    this.interactionKey?.on('down', () => this.interact())
    this.events.once('shutdown', () => this.interactionKey?.destroy())
  }

  update(_time: number, delta: number): void {
    if (!this.player || !this.viewRenderer) return
    this.patrol.setMinigameOpen(Boolean(this.overlay))
    this.patrol.advance(delta)
    if (this.guardBillboard) {
      // Draw just behind the energy-bar plane so the guard remains readable through it.
      this.guardBillboard.x = this.patrol.state === 'entering' ? 2.55 : 2.88
      this.guardBillboard.y = 2.5 + this.patrol.position * 0.42
    }
    if (this.overlay) this.overlay.update(delta)
    else if (!this.lockedForSequence) this.player.update(delta)
    const visibleKinds = new Set(visibleCellTargets(this.escape))
    const visibleTargets = targets.filter((target) => visibleKinds.has(target.kind))
    const visibleBillboards = this.billboards.filter((billboard) => billboard.kind !== 'prop' || visibleTargets.some((target) => target.id === billboard.id))
    this.viewRenderer.render(facilityMap, this.player.position, visibleBillboards)
    this.interaction = this.overlay || this.lockedForSequence ? null : findInteractionTarget(this.player.position, visibleTargets)
    this.promptText?.setText(this.interaction ? `[E] ${cellPromptFor(this.interaction.kind, this.escape)}` : '')
  }

  private interact(): void {
    if (!this.interaction || this.overlay || this.lockedForSequence) return
    const kind = this.interaction.kind as CellTarget
    this.handleEvents(this.escape.interact(kind))
    if (kind === 'transmitter' && this.escape.activeMinigame) this.openMinigame()
  }

  private openMinigame(): void {
    const game = this.escape.activeMinigame
    if (!game) return
    this.overlay = new MinigameOverlay(this, game,
      () => { this.overlay = undefined; this.handleEvents(this.escape.completeMinigame(game)); if (this.escape.activeMinigame) this.time.delayedCall(350, () => this.openMinigame()) },
      () => { this.overlay = undefined; this.handleEvents(this.escape.failMinigame(game)) },
      () => { this.overlay = undefined; this.escape.closeMinigame() },
    )
  }

  private handleEvents(events: CellEvent[]): void {
    this.objectiveText?.setText(`OBJECTIVE: ${this.escape.objective}`)
    this.healthText?.setText(`HP ${this.escape.health}`)
    const investigate = events.some((event) => event.type === 'investigation')
    for (const event of events) {
      if (event.type === 'sound') this.cellAudio.play(event.id)
      if (event.type === 'warning') {
        this.cellAudio.play('warning')
        this.patrol.warn(investigate)
        this.subtitle?.setText(event.text)
        this.time.delayedCall(2400, () => this.subtitle?.setText(''))
      } else if (event.type === 'door-open') {
        const door = facilityMap.doors.find((candidate) => candidate.id === 'cell-door')
        if (door) door.openFraction = 1
      } else if (event.type === 'investigation') {
        this.lockedForSequence = true
        this.escape.beginFight()
        this.time.delayedCall(900, () => this.startFight())
      } else if (event.type === 'death') {
        const door = facilityMap.doors.find((candidate) => candidate.id === 'cell-door')
        if (door) door.openFraction = 0
      }
    }
  }

  private startFight(): void {
    this.patrol.startFight()
    this.subtitle?.setText('')
    new GuardFightCutscene(this, this.escape.completedFightViewings,
      () => { this.cameras.main.shake(280, 0.018); this.handleEvents(this.escape.resolveInvestigation()) },
      () => this.finishBeating(),
    )
  }

  private finishBeating(): void {
    this.escape.finishFight()
    const start = facilityMap.playerStart
    if (start) this.player?.returnTo(start)
    this.patrol.resetAfterFight()
    this.lockedForSequence = false
    this.subtitle?.setText('')
  }
}
