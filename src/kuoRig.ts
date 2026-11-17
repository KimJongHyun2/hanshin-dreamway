import * as THREE from "three"
import walkData from "./data/kuoWalk.json"

const smooth = (a: number, b: number, x: number) => THREE.MathUtils.smoothstep(x, a, b)
const LEG_Y = 0.215
const KNEE_Z = 0.11
const LEG_LENGTH = Math.hypot(LEG_Y, KNEE_Z)
const REST_BEND = Math.atan2(KNEE_Z, LEG_Y)

/** Ten bones, shared by every material region. Tail vertices stay on Root. */
export function rigKuo(root: THREE.Group, meshes: THREE.SkinnedMesh[], head: THREE.Group, cuffs: THREE.Object3D[]) {
  const bones: THREE.Bone[] = []
  const bone = (name: string, parent: THREE.Object3D, position: [number, number, number]) => {
    const b = new THREE.Bone()
    b.name = name
    b.position.set(...position)
    parent.add(b)
    bones.push(b)
    return b
  }
  const pelvis = bone("KuoRoot", root, [0, 0, 0])
  const skull = bone("KuoHead", pelvis, [0, 0.55, 0.05])
  const arms = [-1, 1].map((side, i) => bone(`KuoArm${i}`, pelvis, [side * 0.9, 0.25, 0.06]))
  const legs = [-1, 1].map((side, i) => {
    const thigh = bone(`KuoThigh${i}`, pelvis, [side * 0.46, -0.62, 0.06])
    const shin = bone(`KuoShin${i}`, thigh, [0, -LEG_Y, KNEE_Z])
    const foot = bone(`KuoFoot${i}`, shin, [0, -LEG_Y, -KNEE_Z])
    return { thigh, shin, foot }
  })
  root.updateMatrixWorld(true)
  const skeleton = new THREE.Skeleton(bones)
  head.name = "kuo-head-details"
  skull.attach(head)
  cuffs.forEach((cuff, i) => arms[i].attach(cuff))

  for (const mesh of meshes) {
    const position = mesh.geometry.attributes.position
    const indices = new Uint16Array(position.count * 4)
    const weights = new Float32Array(position.count * 4)
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i), y = position.getY(i), z = position.getZ(i)
      const side = x < 0 ? 0 : 1
      let ids = [0, 1, 0, 0]
      let values = [1, 0, 0, 0]
      const headWeight = smooth(0.38, 0.78, y)
      if (headWeight > 0) values = [1 - headWeight, headWeight, 0, 0]
      else if (y > -0.75) {
        const armWeight = smooth(0.72, 1.07, Math.abs(x)) * smooth(-0.75, -0.53, y)
          * (1 - smooth(0.18, 0.38, y)) * (1 - smooth(0.27, 0.57, Math.abs(z - 0.06)))
        ids = [0, bones.indexOf(arms[side]), 0, 0]
        values = [1 - armWeight, armWeight, 0, 0]
      } else {
        // The entire rear/tail region has exactly zero leg influence.
        const legWeight = (1 - smooth(-0.99, -0.75, y)) * smooth(-0.43, -0.12, z)
          * (1 - smooth(0.78, 0.96, Math.abs(x))) * smooth(0.04, 0.2, Math.abs(x))
        const foot = 1 - smooth(-1.01, -0.89, y)
        const thigh = smooth(-0.89, -0.75, y)
        ids = [0, ...[legs[side].thigh, legs[side].shin, legs[side].foot].map(b => bones.indexOf(b))]
        values = [1 - legWeight, legWeight * thigh, legWeight * (1 - foot - thigh), legWeight * foot]
      }
      indices.set(ids, i * 4)
      weights.set(values, i * 4)
    }
    mesh.geometry.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(indices, 4))
    mesh.geometry.setAttribute("skinWeight", new THREE.Float32BufferAttribute(weights, 4))
    mesh.bind(skeleton, new THREE.Matrix4())
    // The bind-pose bounds do not cover lifted feet or swinging hands.
    mesh.frustumCulled = false
  }

  const times = walkData.frames.map((_, i) => i * walkData.duration / (walkData.frames.length - 1))
  const tracks: THREE.KeyframeTrack[] = []
  const rotations = new Map<THREE.Bone, number[]>()
  for (const b of [...arms, ...legs.flatMap(l => [l.thigh, l.shin, l.foot])]) rotations.set(b, [])
  const quaternion = new THREE.Quaternion()
  const xAxis = new THREE.Vector3(1, 0, 0)
  const append = (b: THREE.Bone, angle: number) => rotations.get(b)!.push(...quaternion.setFromAxisAngle(xAxis, angle).toArray())
  for (const frame of walkData.frames) {
    for (let side = 0; side < 2; side++) {
      const [stride, rawLift, arm] = frame.slice(side * 3, side * 3 + 3)
      // Keep the stance sole planted instead of copying a human heel-roll.
      const lift = Math.max(0, (rawLift - 0.0189) / 0.82)
      const down = LEG_Y * 2 - lift
      const reach = Math.min(2 * LEG_LENGTH - 0.0001, Math.hypot(down, stride))
      const bend = Math.acos(reach / (2 * LEG_LENGTH))
      const hipAngle = Math.atan2(-stride, down) - bend + REST_BEND
      const kneeAngle = 2 * (bend - REST_BEND)
      append(legs[side].thigh, hipAngle)
      append(legs[side].shin, kneeAngle)
      append(legs[side].foot, -hipAngle - kneeAngle)
      append(arms[side], arm * 0.8)
    }
  }
  for (const [b, values] of rotations) tracks.push(new THREE.QuaternionKeyframeTrack(`${b.name}.quaternion`, times, values))
  const clip = new THREE.AnimationClip("KuoWalk_Quaternius_CC0", walkData.duration, tracks)
  const mixer = new THREE.AnimationMixer(root)
  const action = mixer.clipAction(clip).play()
  action.setEffectiveWeight(0)
  let weight = 0
  return {
    skeleton,
    clip,
    update(dt: number, walking: boolean) {
      weight = THREE.MathUtils.damp(weight, walking ? 1 : 0, 9, dt)
      if (weight < 0.0001) weight = 0
      action.setEffectiveWeight(weight)
      if (weight > 0) mixer.update(dt)
      else { action.time = 0; mixer.update(0) }
    },
    dispose() { mixer.stopAllAction(); mixer.uncacheRoot(root); skeleton.dispose() },
  }
}
