import Phaser from 'phaser'
import type { CellMinigame } from '../campaign/CellEscape'
import { FrequencyTune } from '../minigames/FrequencyTune'
import { PowerPulse } from '../minigames/PowerPulse'
import { SymbolCode } from '../minigames/SymbolCode'
import { WireMatch } from '../minigames/WireMatch'
import { MinigameInput } from './MinigameInput'

const titles: Record<CellMinigame, string> = {
  wire: 'HOT-WIRE: PRESS 1 2 3', frequency: 'TUNE SIGNAL: PRESS SPACE IN BAND',
  symbols: 'ACCESS CODE: 1 2 3', pulse: 'LOCK OVERLOAD: PRESS SPACE IN BAND',
}

export class MinigameOverlay {
  private readonly container: Phaser.GameObjects.Container
  private readonly marker: Phaser.GameObjects.Rectangle
  private readonly status: Phaser.GameObjects.Text
  private readonly keys: Phaser.Input.Keyboard.Key[]
  private readonly keyHandlers: Array<() => void>
  private readonly inputModel: MinigameInput
  private elapsed = 0
  private step = 0
  private wire?: WireMatch
  private frequency?: FrequencyTune
  private symbols?: SymbolCode
  private pulse?: PowerPulse

  constructor(
    scene: Phaser.Scene,
    readonly kind: CellMinigame,
    private readonly onSuccess: () => void,
    private readonly onFailure: () => void,
    private readonly onClose: () => void,
  ) {
    const keyboard = scene.input.keyboard
    if (!keyboard) throw new Error('Keyboard input unavailable')
    const shade = scene.add.rectangle(160, 90, 280, 112, 0x02070c, 0.94).setStrokeStyle(2, 0x5deaff)
    const title = scene.add.text(160, 49, titles[kind], { color: '#c9faff', fontFamily: 'monospace', fontSize: '8px' }).setOrigin(0.5)
    const track = scene.add.rectangle(160, 94, 190, 10, 0x122939).setStrokeStyle(1, 0x4d8597)
    const band = scene.add.rectangle(kind === 'frequency' ? 179 : 217, 94, kind === 'frequency' ? 20 : 16, 8, 0x45d98c, 0.7)
    this.marker = scene.add.rectangle(66, 94, 3, 16, 0xffd85a)
    this.status = scene.add.text(160, 118, 'ESC CANCELS SAFELY', { color: '#ffd85a', fontFamily: 'monospace', fontSize: '7px' }).setOrigin(0.5)
    this.inputModel = new MinigameInput(onSuccess, onFailure, onClose, (action) => {
      if (action.kind === 'number') this.number(action.value); else this.submitTiming(action.value)
    })
    const buttons = [1, 2, 3].map((number, index) => scene.add.text(126 + index * 34, 137, `[ ${number} ]`, {
      color: '#c9faff', backgroundColor: '#102431', fontFamily: 'monospace', fontSize: '8px', padding: { x: 3, y: 2 },
    }).setOrigin(0.5).setInteractive().on('pointerdown', () => this.inputModel.mouseNumber(number)))
    track.setInteractive().on('pointerdown', (pointer: Phaser.Input.Pointer) => this.inputModel.mouseTiming((pointer.x - 65) / 190))
    this.container = scene.add.container(0, 0, [shade, title, track, band, this.marker, this.status, ...buttons]).setDepth(40)
    this.keys = [keyboard.addKey('ONE'), keyboard.addKey('TWO'), keyboard.addKey('THREE'), keyboard.addKey('SPACE'), keyboard.addKey('ESC')]
    this.keyHandlers = [() => this.number(1), () => this.number(2), () => this.number(3), () => this.submitTiming(), () => { this.inputModel.escape(); this.destroy() }]
    this.keys.forEach((key, index) => key.on('down', this.keyHandlers[index]))
    if (kind === 'wire') this.wire = new WireMatch(['cyan', 'amber', 'violet'])
    if (kind === 'frequency') this.frequency = new FrequencyTune(0.6, 0.1)
    if (kind === 'symbols') this.symbols = new SymbolCode(['1', '2', '3'])
    if (kind === 'pulse') this.pulse = new PowerPulse(0.8, 0.08)
  }
  update(delta: number): void {
    this.elapsed = (this.elapsed + delta / 1800) % 1
    const value = this.elapsed < 0.5 ? this.elapsed * 2 : (1 - this.elapsed) * 2
    this.marker.x = 65 + value * 190
  }
  private number(number: number): void {
    if (this.kind === 'wire' && this.wire) {
      const colors = ['cyan', 'amber', 'violet']
      const color = colors[this.step]
      if (!color || number !== this.step + 1 || !this.wire.connect(color, color)) return this.fail()
      this.step += 1
      this.status.setText(`CIRCUITS CONNECTED ${this.step}/3`)
      if (this.wire.complete) this.succeed()
    } else if (this.kind === 'symbols' && this.symbols) {
      const result = this.symbols.enter(String(number))
      if (result === 'failed') this.fail()
      else if (result === 'complete') this.succeed()
      else this.status.setText('SEQUENCE ACCEPTED...')
    }
  }
  private submitTiming(clickedValue?: number): void {
    const value = clickedValue ?? (this.elapsed < 0.5 ? this.elapsed * 2 : (1 - this.elapsed) * 2)
    const success = this.frequency?.submit(value) ?? this.pulse?.submit(value) ?? false
    if (success) this.succeed(); else this.fail()
  }
  private succeed(): void { this.onSuccess(); this.destroy() }
  private fail(): void { this.onFailure(); this.destroy() }
  destroy(): void {
    this.keys.forEach((key, index) => key.off('down', this.keyHandlers[index]))
    this.container.destroy()
  }
}
