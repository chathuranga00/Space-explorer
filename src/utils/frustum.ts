import * as THREE from 'three'

const frustum = new THREE.Frustum()
const projScreenMatrix = new THREE.Matrix4()

export function isPointInCameraFrustum(
  camera: THREE.Camera,
  point: THREE.Vector3,
): boolean {
  projScreenMatrix.multiplyMatrices(
    camera.projectionMatrix,
    camera.matrixWorldInverse,
  )
  frustum.setFromProjectionMatrix(projScreenMatrix)
  return frustum.containsPoint(point)
}
