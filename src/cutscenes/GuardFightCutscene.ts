import Phaser from 'phaser'
import { GUARD_WARNING } from '../campaign/CellEscape'
import { GuardFightTimeline, type GuardFightPhase } from './GuardFightTimeline'

const VIEWINGS_KEY = 'kamikazi.guardFightViewings'
export function loadFightViewings(): number {
  try { return Math.max(0, Number.parseInt(localStorage.getItem(VIEWINGS_KEY) ?? '0', 10) || 0) } catch { return 0 }
}
export function saveFightViewings(count: number): void {
  try { localStorage.setItem(VIEWINGS_KEY, String(Math.max(0, count))) } catch { /* storage can be disabled */ }
}

export class GuardFightCutscene {
  private readonly timeline: GuardFightTimeline
  private readonly container: Phaser.GameObjects.Container
  private readonly guard: Phaser.GameObjects.Rectangle
  private readonly prisoner: Phaser.GameObjects.Rectangle
  private readonly caption: Phaser.GameObjects.Text
  private readonly fade: Phaser.GameObjects.Rectangle
  private readonly keys: Phaser.Input.Keyboard.Key[]
  private readonly skipHandler: () => void
  private lastPhase?: GuardFightPhase
  private impactApplied = false
  private done = false
  private readonly updateHandler: (_time: number, delta: number) => void

  constructor(scene: Phaser.Scene, completedViewings: number, private readonly onImpact: () => void, private readonly onComplete: (viewings: number) => void) {
    this.timeline = new GuardFightTimeline(completedViewings)
    const background = scene.add.rectangle(160, 90, 320, 180, 0x121b26)
    const floor = scene.add.rectangle(160, 145, 320, 70, 0x25282d)
    const wallLine = scene.add.rectangle(160, 111, 320, 3, 0x4b6670)
    this.guard = scene.add.rectangle(-25, 105, 22, 62, 0x315f9e).setStrokeStyle(3, 0x0c1520)
    this.prisoner = scene.add.rectangle(112, 112, 18, 54, 0x8f805f).setStrokeStyle(3, 0x17130d)
    this.caption = scene.add.text(160, 28, '', { color: '#ffd27a', backgroundColor: '#090c11', fontFamily: 'monospace', fontSize: '8px', align: 'center', wordWrap: { width: 290 }, padding: { x: 5, y: 3 } }).setOrigin(0.5)
    const skip = scene.add.text(160, 164, this.timeline.canSkip ? 'ESC OR SPACE TO SKIP' : '', { color: '#9fe8f2', fontFamily: 'monospace', fontSize: '7px' }).setOrigin(0.5)
    this.fade = scene.add.rectangle(160, 90, 320, 180, 0x000000, 1)
    this.container = scene.add.container(0, 0, [background, floor, wallLine, this.guard, this.prisoner, this.caption, skip, this.fade]).setDepth(80)
    const keyboard = scene.input.keyboard
    if (!keyboard) throw new Error('Keyboard input unavailable')
    this.keys = [keyboard.addKey('ESC'), keyboard.addKey('SPACE')]
    this.skipHandler = () => this.finish(this.timeline.skip())
    for (const key of this.keys) key.on('down', this.skipHandler)
    this.updateHandler = (_time, delta) => { this.renderPhase(); this.finish(this.timeline.advance(delta)) }
    scene.events.on('update', this.updateHandler)
  }
  private renderPhase(): void {
    const phase = this.timeline.phase
    if (phase === this.lastPhase) return
    this.lastPhase = phase
    this.fade.alpha = phase === 'fade-in' ? 0.65 : phase === 'fade-out' ? 0.7 : 0
    if (phase === 'guard-enters') this.guard.x = 72
    if (phase === 'warning') this.caption.setText(GUARD_WARNING)
    if (phase === 'prisoner-punch-one') { this.caption.setText(''); this.prisoner.x = 127; this.prisoner.angle = -8 }
    if (phase === 'prisoner-punch-two') { this.prisoner.x = 137; this.prisoner.angle = 7 }
    if (phase === 'guard-blocks') { this.guard.x = 91; this.guard.angle = -5 }
    if (phase === 'guard-counters') { this.guard.x = 108; this.guard.angle = 12; this.prisoner.x = 147 }
    if (phase === 'knockdown') { this.prisoner.y = 137; this.prisoner.angle = 82; this.applyImpact() }
  }
  private finish(result: { completed: boolean; applyDamage: boolean }): void {
    if (!result.completed || this.done) return
    this.done = true
    if (result.applyDamage) this.applyImpact()
    const count = this.timeline.nextCompletedViewingCount
    saveFightViewings(count)
    this.onComplete(count)
    this.destroy()
  }
  private applyImpact(): void { if (!this.impactApplied) { this.impactApplied = true; this.onImpact() } }
  destroy(): void {
    this.container.scene.events.off('update', this.updateHandler)
    for (const key of this.keys) key.off('down', this.skipHandler)
    this.container.destroy()
  }
}
