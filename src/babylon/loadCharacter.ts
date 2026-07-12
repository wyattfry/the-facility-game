import { ImportMeshAsync } from '@babylonjs/core/Loading/sceneLoader'
import type { Scene } from '@babylonjs/core/scene'
import { TransformNode } from '@babylonjs/core/Meshes/transformNode'
import { Vector3 } from '@babylonjs/core/Maths/math.vector'
import '@babylonjs/loaders/glTF'

export interface LoadedCharacter {
  root: TransformNode
  playIdle: () => void
  playWalk: () => void
}

// Kenney mini-characters ship with baked animation clips (e.g. "idle", "walk").
// We start whichever loops we find so the model isn't a static T-pose.
export async function loadCharacter(scene: Scene, file: string, position: Vector3): Promise<LoadedCharacter> {
  const result = await ImportMeshAsync(`/assets/characters/${file}`, scene)
  const root = new TransformNode(`character-${file}`, scene)
  root.position = position
  for (const mesh of result.meshes) {
    if (mesh.parent === null) mesh.parent = root
  }

  const findClip = (needle: string) =>
    result.animationGroups.find((group) => group.name.toLowerCase().includes(needle))
  const idle = findClip('idle') ?? result.animationGroups[0]
  const walk = findClip('walk')

  for (const group of result.animationGroups) group.stop()

  return {
    root,
    playIdle: () => { walk?.stop(); idle?.start(true) },
    playWalk: () => { idle?.stop(); walk?.start(true) },
  }
}
