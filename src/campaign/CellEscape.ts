export const GUARD_WARNING = 'WHAT WAS THAT? DID ONE OF YOU GUYS TRY TO HACK SOMETHING?'
export type CellMinigame = 'wire' | 'frequency' | 'symbols' | 'pulse'
export type CellTarget = 'toilet' | 'food' | 'transmitter'
export type CellEvent =
  | { type: 'objective'; text: string }
  | { type: 'sound'; id: string }
  | { type: 'warning'; text: string }
  | { type: 'investigation' }
  | { type: 'damage'; amount: number }
  | { type: 'death' }
  | { type: 'door-open' }
  | { type: 'return-to-cell' }

const games: readonly CellMinigame[] = ['wire', 'frequency', 'symbols', 'pulse']
const objectives = [
  'SEARCH THE TOILET FOR A TOOL', 'BREAK OPEN THE WI-FI TRANSMITTER', 'HOT-WIRE THE TRANSMITTER',
  'TUNE THE MAINTENANCE FREQUENCY', 'RECONSTRUCT THE ACCESS CODE', 'OVERLOAD THE CELL LOCK', 'LEAVE THE CELL',
]

export class CellEscape {
  health: number
  readonly maxHealth = 100
  hasMetal = false
  casingOpen = false
  foodAvailable = true
  private completed = 0
  private pendingInvestigation = false
  completedFightViewings: number
  controlsEnabled = true
  constructor(private readonly random: () => number = Math.random, options: { health?: number; completedFightViewings?: number } = {}) {
    this.health = options.health ?? this.maxHealth
    this.completedFightViewings = options.completedFightViewings ?? 0
  }
  get doorOpen(): boolean { return this.completed === games.length }
  get activeMinigame(): CellMinigame | null { return this.casingOpen && !this.doorOpen ? games[this.completed] ?? null : null }
  get objective(): string { return objectives[(this.hasMetal ? 1 : 0) + (this.casingOpen ? 1 + this.completed : 0)] ?? objectives[0] }

  interact(target: CellTarget): CellEvent[] {
    if (target === 'food') {
      if (!this.foodAvailable || this.health >= this.maxHealth) return []
      this.foodAvailable = false
      this.health = Math.min(this.maxHealth, this.health + 30)
      return [{ type: 'sound', id: 'eat' }, { type: 'objective', text: this.objective }]
    }
    if (target === 'toilet' && !this.hasMetal) {
      this.hasMetal = true
      return [{ type: 'sound', id: 'metal-scrape' }, { type: 'objective', text: this.objective }]
    }
    if (target === 'transmitter' && this.hasMetal && !this.casingOpen) {
      this.casingOpen = true
      return [{ type: 'sound', id: 'casing-break' }, { type: 'objective', text: this.objective }]
    }
    return []
  }

  completeMinigame(game: CellMinigame): CellEvent[] {
    if (game !== this.activeMinigame) return []
    this.completed += 1
    const events: CellEvent[] = [{ type: 'sound', id: 'hack-success' }, { type: 'objective', text: this.objective }]
    if (this.doorOpen) events.push({ type: 'door-open' })
    return events
  }
  closeMinigame(): CellEvent[] { return [] }
  failMinigame(game: CellMinigame): CellEvent[] {
    if (game !== this.activeMinigame) return []
    const events: CellEvent[] = [{ type: 'sound', id: 'shock' }, { type: 'warning', text: GUARD_WARNING }]
    this.pendingInvestigation = this.random() < 0.25
    if (this.pendingInvestigation) events.push({ type: 'investigation' })
    return events
  }
  resolveInvestigation(): CellEvent[] {
    if (!this.pendingInvestigation) return []
    this.pendingInvestigation = false
    return [...this.damage(25), { type: 'sound', id: 'fist-impact' }, { type: 'return-to-cell' }]
  }
  beginFight(): void { this.controlsEnabled = false }
  finishFight(): void { this.controlsEnabled = true; this.completedFightViewings += 1 }
  damage(amount: number): CellEvent[] {
    this.health = Math.max(0, this.health - amount)
    const events: CellEvent[] = [{ type: 'damage', amount }]
    if (this.health === 0) { events.push({ type: 'death' }); this.reset() }
    return events
  }
  private reset(): void {
    this.health = this.maxHealth
    this.hasMetal = false
    this.casingOpen = false
    this.foodAvailable = true
    this.completed = 0
    this.pendingInvestigation = false
  }
}
