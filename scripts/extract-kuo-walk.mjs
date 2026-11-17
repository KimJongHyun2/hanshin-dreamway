// Offline extraction only. Download the pinned CC0 source listed in the notice first.
import { readFile, writeFile, mkdir, copyFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import * as THREE from 'three'

const source = new URL('../artifacts/kuo.local/source/', import.meta.url)
const bytes = await readFile(new URL('AnimationLibrary_Godot_Standard.bin', source))
const gltfBytes = await readFile(new URL('AnimationLibrary_Godot_Standard.gltf', source))
const gltf = JSON.parse(gltfBytes)
function accessor(index) {
  const a = gltf.accessors[index], view = gltf.bufferViews[a.bufferView]
  if (a.componentType !== 5126 || a.sparse) throw new Error('Expected float animation accessor')
  const width = { SCALAR: 1, VEC3: 3, VEC4: 4 }[a.type]
  const start = (view.byteOffset || 0) + (a.byteOffset || 0)
  return Float32Array.from({ length: a.count * width }, (_, i) => bytes.readFloatLE(start + Math.floor(i / width) * (view.byteStride || width * 4) + (i % width) * 4))
}
const nodes = gltf.nodes.map(n => {
  const o = new THREE.Object3D()
  o.name = n.name
  if (n.translation) o.position.fromArray(n.translation)
  if (n.rotation) o.quaternion.fromArray(n.rotation)
  if (n.scale) o.scale.fromArray(n.scale)
  return o
})
gltf.nodes.forEach((n, i) => n.children?.forEach(c => nodes[i].add(nodes[c])))
const root = nodes.find(n => n.name === 'Rig')
const sourceClip = gltf.animations.find(a => a.name === 'Walk_Loop')
const tracks = sourceClip.channels.map(c => {
  const sampler = sourceClip.samplers[c.sampler]
  const rotation = c.target.path === 'rotation'
  const Track = rotation ? THREE.QuaternionKeyframeTrack : THREE.VectorKeyframeTrack
  const path = { translation: 'position', rotation: 'quaternion', scale: 'scale' }[c.target.path]
  return new Track(`${nodes[c.target.node].uuid}.${path}`, accessor(sampler.input), accessor(sampler.output), sampler.interpolation === 'STEP' ? THREE.InterpolateDiscrete : THREE.InterpolateLinear)
})
const clip = new THREE.AnimationClip('Walk_Loop', -1, tracks)
const mixer = new THREE.AnimationMixer(root)
mixer.clipAction(clip).play()
const point = name => nodes.find(n => n.name === name).getWorldPosition(new THREE.Vector3())
const samples = []
for (let i = 0; i <= 64; i++) {
  mixer.setTime(clip.duration * i / 64)
  root.updateMatrixWorld(true)
  const hip = point('DEF-hips')
  const values = []
  for (const side of ['L', 'R']) {
    const foot = point(`DEF-foot.${side}`)
    const arm = point(`DEF-hand.${side}`).sub(point(`DEF-upper_arm.${side}`))
    values.push(foot.z - hip.z, foot.y, Math.atan2(-arm.z, -arm.y))
  }
  samples.push(values)
}
const ranges = Array.from({ length: 6 }, (_, k) => ({ min: Math.min(...samples.map(s => s[k])), max: Math.max(...samples.map(s => s[k])) }))
// Preserve source timing/left-right phasing; adapt the distances to KU-O.
const frames = samples.map(s => s.map((v, k) => {
  const { min, max } = ranges[k]
  const unit = (v - min) / (max - min || 1)
  return Number((k % 3 === 1 ? unit * 0.105 : (unit * 2 - 1) * (k % 3 === 0 ? 0.13 : 0.22)).toFixed(6))
}))
frames[64] = [...frames[0]]
const result = { source: 'Quaternius Universal Animation Library / Walk_Loop / CC0-1.0', duration: clip.duration, frameLayout: ['leftFootZ', 'leftLift', 'leftArmX', 'rightFootZ', 'rightLift', 'rightArmX'], frames }
await writeFile(new URL('../src/data/kuoWalk.json', import.meta.url), JSON.stringify(result))
await mkdir(new URL('../public/animations/quaternius/', import.meta.url), { recursive: true })
await copyFile(new URL('LICENSE', source), new URL('../public/animations/quaternius/LICENSE.txt', import.meta.url))
console.log(JSON.stringify({ duration: clip.duration, frames: frames.length, sourceRanges: ranges, gltfSha256: createHash('sha256').update(gltfBytes).digest('hex'), binSha256: createHash('sha256').update(bytes).digest('hex') }))
