import { Engine } from '@babylonjs/core/Engines/engine'
import { Scene } from '@babylonjs/core/scene'
import { Vector3, Color3 } from '@babylonjs/core/Maths/math'
import { UniversalCamera } from '@babylonjs/core/Cameras/universalCamera'
import { HemisphericLight } from '@babylonjs/core/Lights/hemisphericLight'
import { DirectionalLight } from '@babylonjs/core/Lights/directionalLight'
import '@babylonjs/core/Meshes/thinInstanceMesh'
import { buildRoom } from './buildRoom'
import { loadCharacter } from './loadCharacter'

const canvas = document.getElementById('renderCanvas') as HTMLCanvasElement
const engine = new Engine(canvas, true)
const scene = new Scene(engine)
scene.clearColor.set(0.04, 0.05, 0.07, 1)

const camera = new UniversalCamera('camera', new Vector3(4, 1.6, -3), scene)
camera.minZ = 0.05
camera.speed = 0.18
camera.angularSensibility = 2500
camera.keysUp = [87]    // W
camera.keysDown = [83]  // S
camera.keysLeft = [65]  // A
camera.keysRight = [68] // D
camera.attachControl(canvas, true)
camera.applyGravity = false
camera.checkCollisions = false

canvas.addEventListener('click', () => canvas.requestPointerLock())

new HemisphericLight('sky', new Vector3(0, 1, 0), scene).intensity = 0.65
const sun = new DirectionalLight('sun', new Vector3(-0.5, -1, 0.3), scene)
sun.intensity = 0.9
sun.diffuse = new Color3(1, 0.97, 0.9)

async function main(): Promise<void> {
  const doorPosition = await buildRoom(scene, 5, 6)
  camera.setTarget(new Vector3(4, 1.6, 5))

  const guard = await loadCharacter(scene, 'character-male-a.glb', new Vector3(2, 0, 4))
  guard.playIdle()

  const prisoner = await loadCharacter(scene, 'character-female-a.glb', new Vector3(6, 0, 6))
  prisoner.root.rotation.y = Math.PI
  prisoner.playIdle()
}

main().catch((error) => {
  console.error('Failed to build Babylon scene', error)
})

engine.runRenderLoop(() => scene.render())
window.addEventListener('resize', () => engine.resize())
