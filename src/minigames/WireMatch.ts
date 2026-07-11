export class WireMatch {
  private readonly matched = new Set<string>()
  constructor(private readonly colors: readonly string[]) {}
  connect(wire: string, socket: string): boolean {
    if (!this.colors.includes(wire) || wire !== socket) return false
    this.matched.add(wire)
    return true
  }
  get complete(): boolean { return this.matched.size === this.colors.length }
}
