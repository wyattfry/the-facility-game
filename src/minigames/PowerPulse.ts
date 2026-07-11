export class PowerPulse {
  constructor(readonly target: number, readonly width: number) {}
  submit(value: number): boolean { return Math.abs(value - this.target) <= this.width / 2 + Number.EPSILON }
}
