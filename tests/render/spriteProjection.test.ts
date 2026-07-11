import { describe, expect, it } from 'vitest'
import { projectBillboard } from '../../src/render/spriteProjection'

describe('projectBillboard', () => {
  it('projects a billboard into screen coordinates', () => {
    const projection = projectBillboard(
      { x: 3, y: 2 },
      { x: 1, y: 2, facing: 0 },
      { width: 320, height: 180, fov: Math.PI / 2 },
    )

    expect(projection).not.toBeNull()
    expect(projection?.screenX).toBeCloseTo(160)
    expect(projection?.screenY).toBeCloseTo(90)
  })

  it('rejects sprites behind the camera', () => {
    const projection = projectBillboard(
      { x: 0, y: 2 },
      { x: 1, y: 2, facing: 0 },
      { width: 320, height: 180, fov: Math.PI / 2 },
    )

    expect(projection).toBeNull()
  })

  it('scales a billboard by its perpendicular distance', () => {
    const near = projectBillboard(
      { x: 2, y: 2 },
      { x: 1, y: 2, facing: 0 },
      { width: 320, height: 180, fov: Math.PI / 2 },
    )
    const far = projectBillboard(
      { x: 3, y: 2 },
      { x: 1, y: 2, facing: 0 },
      { width: 320, height: 180, fov: Math.PI / 2 },
    )

    expect(near?.perpendicularDistance).toBeCloseTo(1)
    expect(far?.perpendicularDistance).toBeCloseTo(2)
    expect(near?.height).toBeCloseTo((far?.height ?? 0) * 2)
  })
})
