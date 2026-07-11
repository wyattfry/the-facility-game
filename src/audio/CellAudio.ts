export interface CellCue { frequency: number; duration: number; type: OscillatorType }
const cues: Record<string, CellCue> = {
  'metal-scrape': { frequency: 145, duration: 0.22, type: 'sawtooth' },
  'casing-break': { frequency: 95, duration: 0.16, type: 'square' },
  eat: { frequency: 330, duration: 0.14, type: 'sine' },
  shock: { frequency: 880, duration: 0.24, type: 'sawtooth' },
  'fist-impact': { frequency: 72, duration: 0.2, type: 'square' },
  warning: { frequency: 210, duration: 0.38, type: 'sawtooth' },
  'hack-success': { frequency: 620, duration: 0.16, type: 'sine' },
}
export function cellCue(id: string): CellCue | undefined { return cues[id] }

export class CellAudio {
  private context?: AudioContext
  play(id: string): void {
    const cue = cellCue(id)
    if (!cue || typeof AudioContext === 'undefined') return
    this.context ??= new AudioContext()
    const oscillator = this.context.createOscillator()
    const gain = this.context.createGain()
    oscillator.type = cue.type
    oscillator.frequency.value = cue.frequency
    gain.gain.setValueAtTime(0.055, this.context.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, this.context.currentTime + cue.duration)
    oscillator.connect(gain).connect(this.context.destination)
    oscillator.start(); oscillator.stop(this.context.currentTime + cue.duration)
  }
}
