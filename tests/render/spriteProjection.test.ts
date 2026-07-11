import { describe, expect, it } from 'vitest'
import { projectBillboard, projectWallSlice, visibleBillboardSegments } from '../../src/render/spriteProjection'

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

  it('shifts billboards and wall slices around the same pitched horizon', () => {
    const billboard = projectBillboard(
      { x: 3, y: 2 },
      { x: 1, y: 2, facing: 0, pitch: 18 },
      { width: 320, height: 180, fov: Math.PI / 2 },
    )
    const wall = projectWallSlice(2, 180, 18)

    expect(billboard?.screenY).toBe(108)
    expect(wall).toEqual({ top: 63, height: 90 })
  })

  it('clips a billboard per screen column when a wall covers only its center', () => {
    const depthBuffer = [10, 10, 1, 1, 10, 10]

    expect(visibleBillboardSegments(
      { screenX: 3, screenY: 2, width: 6, height: 4, perpendicularDistance: 2 },
      depthBuffer,
      6,
    )).toEqual([{ start: 0, end: 2 }, { start: 4, end: 6 }])
  })

  it('clips a partially visible billboard to the viewport edge', () => {
    expect(visibleBillboardSegments(
      { screenX: 0, screenY: 2, width: 4, height: 4, perpendicularDistance: 2 },
      [10, 10, 10, 10, 10, 10],
      6,
    )).toEqual([{ start: 0, end: 2 }])
  })
})
