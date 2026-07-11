export type CellGuardState = 'patrolling' | 'looking-in' | 'warning' | 'entering' | 'fight'

export class CellGuardPatrol {
  state: CellGuardState = 'patrolling'
  position = 0
  private elapsed = 0
  private direction = 1
  private minigameOpen = false
  get blocksDoor(): boolean { return this.state === 'entering' || this.state === 'fight' }
  setMinigameOpen(open: boolean): void { this.minigameOpen = open }
  advance(deltaMs: number): void {
    if (this.minigameOpen || this.state === 'entering' || this.state === 'fight') return
    this.elapsed += Math.max(0, deltaMs)
    if (this.state === 'warning') {
      if (this.elapsed >= 900) { this.state = 'patrolling'; this.elapsed = 0 }
      return
    }
    if (this.state === 'looking-in') {
      if (this.elapsed >= 1100) { this.state = 'patrolling'; this.elapsed = 0; this.direction *= -1 }
      return
    }
    this.position += this.direction * deltaMs / 1800
    if (this.elapsed >= 2800) { this.state = 'looking-in'; this.elapsed = 0; this.position = Math.max(-1, Math.min(1, this.position)) }
  }
  warn(investigate: boolean): void { this.state = investigate ? 'entering' : 'warning'; this.elapsed = 0 }
  startFight(): void { this.state = 'fight' }
  resetAfterFight(): void { this.state = 'patrolling'; this.position = 0; this.elapsed = 0; this.direction = 1 }
}
