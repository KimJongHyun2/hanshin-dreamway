// 쿠오가 서 있는 무대(맵). 기본 꿈길 동산과 사계절 넷: 봄 벚꽃길, 여름 바닷가, 가을 단풍숲, 겨울 눈마을.
// 모두 같은 크기의 둥근 섬 위에 꾸민다. 쿠오를 끌어서 돌려도 무대는 그대로 있다.
// 맵 이름과 하늘색은 kuoThemes.ts 에 있다.

import * as THREE from "three"

import type { KuoThemeId } from "./kuoThemes"

export type Scenery = {
  root: THREE.Group
  /** 구름, 눈, 물결 같은 움직임. animate가 거짓이면 멈춰 둔다 */
  update: (time: number, animate: boolean) => void
  /** 섬 위의 한 점을 margin만큼 가장자리 안쪽으로 끌어온다 (음식이 허공에 놓이지 않게) */
  keepOn: (x: number, z: number, margin: number) => { x: number; z: number }
  dispose: () => void
}

/** 섬 윗면 높이. 쿠오 바닥(-1.2)보다 살짝 아래라 그림자가 겹쳐 깜빡이지 않는다 */
const TOP = -1.205
/** 섬 모양: 가로로 긴 타원. 산책 길과 앞에 놓이는 음식이 다 들어가는 크기 */
const ISLAND = { x: 0, z: 0.3, rx: 1.85, rz: 1.55 }

type V3 = [number, number, number]

const matte = (color: number, roughness = 0.9) => new THREE.MeshStandardMaterial({ color, roughness, metalness: 0 })

/** 늘 같은 흐트러짐이 나오게 하는 난수 */
function seeded(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

/** 위에서 아래로 적은 [반지름, 높이] 점을 돌린다. 면이 바깥을 보도록 아래에서 위 순서로 뒤집어 넘긴다 */
const lathe = (points: [number, number][], segments = 72) =>
  new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)).reverse(), segments)

function put<T extends THREE.Object3D>(parent: THREE.Object3D, o: T, pos: V3, scale: V3 = [1, 1, 1], rot: V3 = [0, 0, 0]) {
  o.position.set(...pos)
  o.scale.set(...scale)
  o.rotation.set(...rot)
  parent.add(o)
  return o
}

const BALL = new THREE.SphereGeometry(1, 24, 18)

// ───────── 모든 맵이 같이 쓰는 부품 ─────────

/** 섬: 윗면(가장자리가 흙 위로 살짝 흘러내림)과 둥글게 오므라든 아랫부분 */
function island(root: THREE.Group, top: number, side: number, pebble: number, rand: () => number) {
  const g = put(root, new THREE.Group(), [ISLAND.x, TOP, ISLAND.z], [ISLAND.rx, 1, ISLAND.rz])
  const cap = lathe([
    [0, 0],
    [0.55, 0],
    [0.82, -0.008],
    [0.93, -0.03],
    [0.99, -0.07],
    [1.0, -0.11],
    [0.97, -0.145],
    [0.93, -0.155],
  ])
  const pos = cap.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i)
    if (y > -0.02) continue
    const x = pos.getX(i)
    const z = pos.getZ(i)
    const a = Math.atan2(z, x)
    const edge = THREE.MathUtils.smoothstep(-y, 0.02, 0.1)
    const k = 1 + 0.012 * Math.sin(a * 11) * edge
    pos.setXYZ(i, x * k, y - edge * 0.05 * Math.max(0, Math.sin(a * 7 + 0.6)) ** 2, z * k)
  }
  cap.computeVertexNormals()
  g.add(new THREE.Mesh(cap, matte(top, 0.85)))
  const body = lathe([
    [0.94, -0.12],
    [0.95, -0.2],
    [0.88, -0.32],
    [0.7, -0.43],
    [0.42, -0.5],
    [0, -0.53],
  ])
  g.add(new THREE.Mesh(body, matte(side)))
  const stoneMat = matte(pebble)
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + rand() * 0.4
    const y = -0.24 - rand() * 0.12
    const r = THREE.MathUtils.lerp(0.95, 0.72, (-y - 0.2) / 0.23) - 0.005
    const m = new THREE.Mesh(BALL, stoneMat)
    m.position.set(Math.cos(a) * r, y, Math.sin(a) * r)
    m.scale.set(0.056 / ISLAND.rx, 0.03, 0.056 / ISLAND.rz)
    g.add(m)
  }
}

/** 꿈길: 앞에서 왼쪽 뒤로 굽어 들어가는 납작한 징검돌 */
function steppingStones(root: THREE.Group, color: number, rand: () => number) {
  const path = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.35, 0, 1.72),
    new THREE.Vector3(-0.95, 0, 1.3),
    new THREE.Vector3(-1.42, 0, 0.62),
    new THREE.Vector3(-1.38, 0, -0.1),
    new THREE.Vector3(-0.95, 0, -0.75),
  ])
  const stone = new THREE.CylinderGeometry(1, 1, 1, 24)
  const pos = stone.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const r = Math.hypot(pos.getX(i), pos.getZ(i))
    if (pos.getY(i) > 0 && r > 0.75) pos.setY(i, 0.5 - (r - 0.75) * 1.2)
  }
  stone.computeVertexNormals()
  const mat = matte(color, 0.8)
  const N = 8
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1)
    const p = path.getPointAt(t)
    const side = new THREE.Vector3().crossVectors(path.getTangentAt(t), new THREE.Vector3(0, 1, 0)).normalize()
    const off = (i % 2 ? 1 : -1) * 0.07
    const s = 0.15 - t * 0.04 + rand() * 0.02
    put(root, new THREE.Mesh(stone, mat), [p.x + side.x * off, TOP + 0.012, p.z + side.z * off], [s * 1.2, 0.035, s], [0, rand() * Math.PI, 0])
  }
}

/** 갈색 기둥 위에 뭉게뭉게 둥근 잎 */
function roundTree(root: THREE.Group, x: number, z: number, size: number, leaves: THREE.Material[], trunk = 0xa9795a) {
  const g = put(root, new THREE.Group(), [x, TOP, z], [size, size, size])
  put(g, new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 0.55, 14), matte(trunk)), [0, 0.27, 0])
  for (const [dx, dy, dz, r, k] of [
    [0, 0.82, 0, 0.42, 0],
    [-0.26, 0.66, 0.08, 0.3, 1],
    [0.27, 0.68, 0.05, 0.32, 2],
    [0.04, 1.08, -0.02, 0.28, 1],
  ] as const)
    put(g, new THREE.Mesh(BALL, leaves[k % leaves.length]), [dx, dy, dz], [r, r, r])
  return g
}

/** 덤불: 둥근 잎 두 덩이 */
function bush(root: THREE.Group, x: number, z: number, s: number, a: THREE.Material, b: THREE.Material) {
  put(root, new THREE.Mesh(BALL, a), [x, TOP, z], [s * 1.3, s, s])
  put(root, new THREE.Mesh(BALL, b), [x + s * 0.8, TOP, z + 0.05], [s * 0.9, s * 0.75, s * 0.8])
}

/** 동그란 꽃잎 다섯 장 */
function flower(root: THREE.Group, x: number, z: number, petal: THREE.Material, heart: THREE.Material, size: number, rand: () => number) {
  const s = size * 1.7
  const g = put(root, new THREE.Group(), [x, TOP + 0.03 * s, z], [s, s, s], [0, rand() * Math.PI, 0])
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2
    put(g, new THREE.Mesh(BALL, petal), [Math.cos(a) * 0.05, 0, Math.sin(a) * 0.05], [0.045, 0.018, 0.045])
  }
  put(g, new THREE.Mesh(BALL, heart), [0, 0.01, 0], [0.03, 0.025, 0.03])
}

type Mover = (time: number, animate: boolean) => void

/** 뒤쪽 하늘의 뭉게구름 둘 */
function clouds(root: THREE.Group, color: number, rand: () => number): Mover {
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 1, metalness: 0, emissive: color, emissiveIntensity: 0.15 })
  const list: { g: THREE.Group; x: number; y: number; phase: number }[] = []
  for (const [x, y, z, s] of [
    [-2.45, 2.55, -3.2, 1.0],
    [2.6, 3.05, -3.6, 0.8],
  ] as const) {
    const g = put(root, new THREE.Group(), [x, y, z], [s, s, s])
    for (const [dx, dy, r] of [
      [0, 0, 0.42],
      [-0.42, -0.1, 0.3],
      [0.44, -0.08, 0.33],
      [0.16, 0.22, 0.3],
      [-0.2, 0.16, 0.26],
    ] as const)
      put(g, new THREE.Mesh(BALL, mat), [dx, dy, 0], [r, r * 0.85, r * 0.7])
    list.push({ g, x, y, phase: rand() * Math.PI * 2 })
  }
  return (time, animate) => {
    for (const c of list) {
      c.g.position.x = c.x + (animate ? Math.sin(time * 0.25 + c.phase) * 0.12 : 0)
      c.g.position.y = c.y + (animate ? Math.sin(time * 0.6 + c.phase) * 0.04 : 0)
    }
  }
}

// ───────── 꿈길 동산 (기본 맵) ─────────

function main(root: THREE.Group, rand: () => number): Mover[] {
  island(root, 0x9fd48a, 0xd1a47a, 0xb98a63, rand)
  steppingStones(root, 0xeee7da, rand)
  const leaves = [matte(0x7cc46a, 0.85), matte(0x92d17f, 0.85)]
  roundTree(root, -1.35, -0.48, 1.25, leaves)
  roundTree(root, 1.42, -0.38, 1.0, leaves)
  bush(root, 0.75, -0.9, 0.24, leaves[0], leaves[1])
  bush(root, -0.15, -1.08, 0.2, leaves[0], leaves[1])
  bush(root, 1.55, 0.55, 0.18, leaves[0], leaves[1])
  const petals = [matte(0xffb3c7, 0.7), matte(0xfff1a1, 0.7), matte(0xffffff, 0.7)]
  const heart = matte(0xffc93c, 0.6)
  for (const [x, z, c, s] of [
    [0.55, 1.55, 0, 1.1],
    [0.85, 1.38, 1, 1],
    [1.3, 1.05, 2, 1.1],
    [1.62, 0.15, 0, 0.9],
    [-1.75, 0.25, 1, 0.9],
    [-0.75, 1.62, 2, 0.9],
    [-1.05, -0.95, 0, 1],
    [0.3, -1.12, 1, 0.9],
    [1.05, -0.6, 2, 0.9],
  ] as const)
    flower(root, x, z, petals[c], heart, s, rand)
  return [clouds(root, 0xffffff, rand)]
}

// ───────── 봄 벚꽃길 ─────────

function spring(root: THREE.Group, rand: () => number): Mover[] {
  island(root, 0xa7d891, 0xd1a47a, 0xb98a63, rand)
  steppingStones(root, 0xf3ebe4, rand)
  const blossom = [matte(0xffc2d4, 0.85), matte(0xffdbe6, 0.85), matte(0xffaac4, 0.85)]
  roundTree(root, -1.35, -0.48, 1.3, blossom, 0x7d5646)
  roundTree(root, 1.42, -0.38, 1.05, [blossom[1], blossom[2], blossom[0]], 0x7d5646)
  const green = [matte(0x7cc46a, 0.85), matte(0x92d17f, 0.85)]
  bush(root, 0.75, -0.9, 0.22, green[0], green[1])
  bush(root, 1.55, 0.55, 0.17, green[0], green[1])

  // 바닥에 떨어진 꽃잎: 나무 아래에 더 많이
  const petalMats = [matte(0xffc2d4, 0.7), matte(0xffe3ec, 0.7), matte(0xffaac4, 0.7)]
  for (let i = 0; i < 60; i++) {
    const nearTree = i < 30
    const tx = i % 2 ? -1.35 : 1.42
    const tz = i % 2 ? -0.48 : -0.38
    const a = rand() * Math.PI * 2
    const d = nearTree ? 0.15 + rand() * 0.55 : Math.sqrt(rand()) * 1.6
    const x = nearTree ? tx + Math.cos(a) * d : ISLAND.x + Math.cos(a) * d * (ISLAND.rx / 1.6 - 0.1)
    const z = nearTree ? tz + Math.sin(a) * d * 0.7 : ISLAND.z + Math.sin(a) * d * (ISLAND.rz / 1.6 - 0.1)
    // 섬 밖이나 쿠오 발밑에는 두지 않는다
    if (Math.hypot((x - ISLAND.x) / (ISLAND.rx - 0.08), (z - ISLAND.z) / (ISLAND.rz - 0.08)) > 1) continue
    if (Math.hypot(x, z - 0.2) < 0.7) continue
    put(root, new THREE.Mesh(BALL, petalMats[i % 3]), [x, TOP + 0.006, z], [0.04, 0.006, 0.028], [0, rand() * Math.PI, 0])
  }
  // 작은 흰 꽃과 노란 꽃 몇 송이
  const heart = matte(0xffc93c, 0.6)
  for (const [x, z, c] of [
    [0.55, 1.55, 0],
    [1.3, 1.05, 1],
    [-0.75, 1.62, 0],
    [0.3, -1.12, 1],
  ] as const)
    flower(root, x, z, c ? matte(0xfff1a1, 0.7) : matte(0xffffff, 0.7), heart, 0.9, rand)

  // 흩날리는 꽃잎: 빙글 돌며 비스듬히 내려온다
  const COUNT = 46
  const falling = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), matte(0xffc2d4, 0.7), COUNT)
  const seeds = Array.from({ length: COUNT }, () => ({ x: (rand() - 0.5) * 6, y: rand() * 5, z: (rand() - 0.5) * 3.6 - 0.3, s: 0.22 + rand() * 0.15, w: rand() * Math.PI * 2, spin: 1 + rand() * 2 }))
  const dummy = new THREE.Object3D()
  const place = (time: number) => {
    seeds.forEach((f, i) => {
      const fall = ((f.y - time * f.s) % 5 + 5) % 5
      dummy.position.set(f.x + Math.sin(time * 0.7 + f.w) * 0.25 + (5 - fall) * 0.12, TOP + fall, f.z)
      dummy.rotation.set(time * f.spin + f.w, f.w, time * f.spin * 0.6)
      dummy.scale.set(0.06, 0.012, 0.042)
      dummy.updateMatrix()
      falling.setMatrixAt(i, dummy.matrix)
    })
    falling.instanceMatrix.needsUpdate = true
  }
  place(0)
  falling.frustumCulled = false
  root.add(falling)
  const drift: Mover = (time, animate) => {
    if (animate) place(time)
  }
  return [clouds(root, 0xffffff, rand), drift]
}

// ───────── 여름 바닷가 ─────────

function summer(root: THREE.Group, rand: () => number): Mover[] {
  // 섬 둘레의 얕은 바다와 하얀 물거품
  const sea = put(root, new THREE.Mesh(new THREE.CircleGeometry(1, 64), new THREE.MeshStandardMaterial({ color: 0x7fd3df, roughness: 0.35, metalness: 0, transparent: true, opacity: 0.9 })), [ISLAND.x, TOP - 0.12, ISLAND.z], [ISLAND.rx * 1.32, ISLAND.rz * 1.32, 1], [-Math.PI / 2, 0, 0])
  sea.renderOrder = -1
  const foam = put(root, new THREE.Mesh(new THREE.TorusGeometry(1, 0.02, 8, 96), matte(0xffffff, 0.6)), [ISLAND.x, TOP - 0.11, ISLAND.z], [ISLAND.rx * 1.02, ISLAND.rz * 1.02, 1], [-Math.PI / 2, 0, 0])
  island(root, 0xf4e0ae, 0xdcc08f, 0xc4a271, rand)

  // 야자수: 휘어진 마디 줄기와 늘어진 잎
  {
    const g = put(root, new THREE.Group(), [-1.3, TOP, -0.45], [1.3, 1.3, 1.3])
    const bark = [matte(0xb98654), matte(0xa47447)]
    // 줄기: 위로 갈수록 가늘어지고 오른쪽으로 살짝 휘는 마디 아홉 개
    let p = new THREE.Vector3(0, 0, 0)
    for (let i = 0; i < 9; i++) {
      const next = new THREE.Vector3(0.012 * i * i * 0.5, 0.15 * (i + 1), 0)
      const r = 0.11 - i * 0.006
      put(g, new THREE.Mesh(BALL, bark[i % 2]), [(p.x + next.x) / 2, (p.y + next.y) / 2, 0], [r, 0.1, r], [0, 0, -0.1 - i * 0.02])
      p = next
    }
    const crown = new THREE.Vector3(p.x, p.y + 0.03, 0)
    const frond = [matte(0x4fb35f, 0.8), matte(0x6cc777, 0.8)]
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * Math.PI * 2 + 0.3
      const leaf = new THREE.Group()
      leaf.position.copy(crown)
      leaf.rotation.set(0, a, 0)
      g.add(leaf)
      // 바깥으로 뻗으며 아래로 늘어지는 넓적한 잎: 타원 네 개를 잇는다
      for (let j = 0; j < 4; j++) put(leaf, new THREE.Mesh(BALL, frond[k % 2]), [0.14 + j * 0.15, 0.02 - j * j * 0.045, 0], [0.13, 0.03, 0.11 - j * 0.02], [0, 0, -0.15 - j * 0.28])
    }
    const coconut = matte(0x8a5a3a)
    for (const [dx, dz] of [
      [0.07, 0.05],
      [-0.06, 0.06],
      [0.0, -0.08],
    ])
      put(g, new THREE.Mesh(BALL, coconut), [crown.x + dx, crown.y - 0.07, dz], [0.06, 0.06, 0.06])
  }

  // 파라솔: 빨강·흰색 번갈아 칠한 우산과 가는 기둥
  {
    const g = put(root, new THREE.Group(), [1.35, TOP, -0.35], [1, 1, 1], [0, 0, 0.12])
    put(g, new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.0, 10), matte(0xf2efe8, 0.5)), [0, 0.5, 0])
    const red = matte(0xef5a5a, 0.7)
    const white = matte(0xffffff, 0.7)
    for (let k = 0; k < 8; k++)
      put(g, new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.26, 16, 1, true, (k / 8) * Math.PI * 2, Math.PI / 4), k % 2 ? red : white), [0, 1.08, 0])
    put(g, new THREE.Mesh(BALL, white), [0, 1.22, 0], [0.035, 0.035, 0.035])
    // 그 아래 줄무늬 수건
    put(root, new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.012, 0.32), matte(0x6fc3e6, 0.8)), [1.25, TOP + 0.008, 0.25], [1, 1, 1], [0, 0.35, 0])
    put(root, new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.013, 0.06), white), [1.25, TOP + 0.009, 0.25], [1, 1, 1], [0, 0.35, 0])
  }

  // 모래성
  {
    const sand = matte(0xe8c98c, 0.95)
    const g = put(root, new THREE.Group(), [1.05, TOP, 1.2], [1, 1, 1], [0, -0.4, 0])
    put(g, new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.18, 20), sand), [0, 0.09, 0])
    for (const [dx, dz] of [
      [-0.15, 0],
      [0.15, 0],
    ]) {
      put(g, new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.28, 16), sand), [dx, 0.14, dz])
      put(g, new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.12, 16), sand), [dx, 0.34, dz])
    }
    put(g, new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.12, 0.08), matte(0xef5a5a, 0.6)), [0.15, 0.46, 0.04])
    put(g, new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.18, 6), matte(0x8a5a3a)), [0.15, 0.44, 0])
  }

  // 불가사리와 조개
  const star = (x: number, z: number, color: number, s: number) => {
    const g = put(root, new THREE.Group(), [x, TOP + 0.02, z], [s, s, s], [0, rand() * Math.PI, 0])
    const m = matte(color, 0.7)
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2
      put(g, new THREE.Mesh(BALL, m), [Math.cos(a) * 0.06, 0, Math.sin(a) * 0.06], [0.07, 0.02, 0.028], [0, -a, 0])
    }
    put(g, new THREE.Mesh(BALL, m), [0, 0.005, 0], [0.04, 0.025, 0.04])
  }
  star(-0.75, 1.55, 0xff8a5c, 1.1)
  star(0.4, 1.62, 0xffb44a, 0.9)
  star(-1.62, 0.35, 0xff8a5c, 0.8)
  const shell = (x: number, z: number, color: number) => {
    const g = put(root, new THREE.Group(), [x, TOP + 0.01, z], [1, 1, 1], [0, rand() * Math.PI, 0])
    put(g, new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 8, 0, Math.PI), matte(color, 0.6)), [0, 0, 0], [1, 0.9, 1], [-Math.PI / 2, 0, 0])
  }
  shell(0.85, 1.5, 0xffd9e3)
  shell(-1.1, 1.3, 0xfff3dc)
  shell(1.6, 0.6, 0xffd9e3)
  // 작은 바위
  put(root, new THREE.Mesh(new THREE.DodecahedronGeometry(0.16, 1), matte(0xb8b1a6, 0.9)), [0.3, TOP + 0.03, -1.05], [1.2, 0.6, 1])

  const waves: Mover = (time, animate) => {
    const k = animate ? 1 + Math.sin(time * 1.3) * 0.012 : 1
    foam.scale.set(ISLAND.rx * 1.02 * k, ISLAND.rz * 1.02 * k, 1)
  }
  return [clouds(root, 0xffffff, rand), waves]
}

// ───────── 가을 단풍숲 ─────────

function autumn(root: THREE.Group, rand: () => number): Mover[] {
  island(root, 0xc9cf7e, 0xc79a6c, 0xa77a55, rand)
  steppingStones(root, 0xf1e6d2, rand)
  const reds = [matte(0xe8643e, 0.85), matte(0xf49a3c, 0.85), matte(0xf6c445, 0.85)]
  roundTree(root, -1.35, -0.48, 1.25, [reds[0], reds[1], reds[2]])
  roundTree(root, 1.42, -0.38, 1.0, [reds[2], reds[1], reds[0]])
  bush(root, 0.75, -0.9, 0.24, reds[1], reds[2])
  bush(root, -0.15, -1.08, 0.2, reds[0], reds[1])
  // 바닥의 낙엽
  const leafColors = [matte(0xe8643e, 0.8), matte(0xf49a3c, 0.8), matte(0xf6c445, 0.8), matte(0xb5553a, 0.8)]
  for (let i = 0; i < 26; i++) {
    const a = rand() * Math.PI * 2
    const d = Math.sqrt(rand())
    const x = ISLAND.x + Math.cos(a) * d * (ISLAND.rx - 0.15)
    const z = ISLAND.z + Math.sin(a) * d * (ISLAND.rz - 0.15)
    if (Math.hypot(x, z - 0.2) < 0.75) continue
    put(root, new THREE.Mesh(BALL, leafColors[i % 4]), [x, TOP + 0.008, z], [0.07, 0.008, 0.04], [0, rand() * Math.PI, 0])
  }
  // 빨간 갓에 흰 점 버섯
  const mushroom = (x: number, z: number, s: number) => {
    const g = put(root, new THREE.Group(), [x, TOP, z], [s, s, s])
    put(g, new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.065, 0.14, 14), matte(0xfbf3e4, 0.8)), [0, 0.07, 0])
    put(g, new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), matte(0xe0453a, 0.6)), [0, 0.12, 0], [1, 0.75, 1])
    for (const [dx, dz] of [
      [0.05, 0.05],
      [-0.06, 0.02],
      [0.01, -0.07],
    ])
      put(g, new THREE.Mesh(BALL, matte(0xffffff, 0.6)), [dx, 0.19, dz], [0.022, 0.012, 0.022])
  }
  mushroom(1.15, 1.15, 1.2)
  mushroom(1.35, 0.95, 0.8)
  mushroom(-1.55, 0.95, 0.9)
  // 호박 하나
  {
    const g = put(root, new THREE.Group(), [0.55, TOP, 1.55], [1, 1, 1])
    const orange = matte(0xf28a2e, 0.7)
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2
      put(g, new THREE.Mesh(BALL, orange), [Math.cos(a) * 0.05, 0.1, Math.sin(a) * 0.05], [0.09, 0.1, 0.09])
    }
    put(g, new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.07, 8), matte(0x6b8e3a)), [0, 0.22, 0], [1, 1, 1], [0, 0, 0.3])
  }
  // 도토리
  for (const [x, z] of [
    [-0.7, 1.6],
    [-0.5, 1.68],
  ]) {
    put(root, new THREE.Mesh(BALL, matte(0xb57a45, 0.6)), [x, TOP + 0.04, z], [0.04, 0.05, 0.04])
    put(root, new THREE.Mesh(BALL, matte(0x7a5134, 0.9)), [x, TOP + 0.075, z], [0.045, 0.022, 0.045])
  }
  return [clouds(root, 0xfffaf2, rand)]
}

// ───────── 겨울 눈마을 ─────────

function winter(root: THREE.Group, rand: () => number): Mover[] {
  island(root, 0xf7fbff, 0xb9a99a, 0x9a8a7c, rand)
  steppingStones(root, 0xd9e2ec, rand)
  // 눈 쌓인 전나무: 세 층의 원뿔, 층마다 끝에 눈
  const pine = (x: number, z: number, s: number) => {
    const g = put(root, new THREE.Group(), [x, TOP, z], [s, s, s])
    put(g, new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.25, 12), matte(0x8a6046)), [0, 0.12, 0])
    const green = matte(0x4f9a73, 0.85)
    const snow = matte(0xffffff, 0.8)
    for (const [y, r, h] of [
      [0.42, 0.5, 0.5],
      [0.78, 0.38, 0.42],
      [1.08, 0.26, 0.36],
    ]) {
      put(g, new THREE.Mesh(new THREE.ConeGeometry(r, h, 24), green), [0, y, 0])
      put(g, new THREE.Mesh(new THREE.ConeGeometry(r * 0.55, h * 0.5, 24), snow), [0, y + h * 0.26, 0])
    }
    put(g, new THREE.Mesh(BALL, matte(0xffd34d, 0.4)), [0, 1.3, 0], [0.05, 0.05, 0.05])
  }
  pine(-1.35, -0.48, 1.25)
  pine(1.42, -0.38, 1.0)
  // 눈사람: 몸 둘, 숯 눈, 당근 코, 빨간 목도리
  {
    const g = put(root, new THREE.Group(), [1.2, TOP, 1.05], [0.9, 0.9, 0.9], [0, -0.5, 0])
    const snow = matte(0xffffff, 0.85)
    put(g, new THREE.Mesh(BALL, snow), [0, 0.2, 0], [0.22, 0.2, 0.22])
    put(g, new THREE.Mesh(BALL, snow), [0, 0.48, 0], [0.15, 0.15, 0.15])
    const coal = matte(0x2a2730, 0.6)
    for (const dx of [-0.05, 0.05]) put(g, new THREE.Mesh(BALL, coal), [dx, 0.52, 0.135], [0.018, 0.018, 0.018])
    for (const y of [0.16, 0.24]) put(g, new THREE.Mesh(BALL, coal), [0, y, 0.21], [0.02, 0.02, 0.02])
    put(g, new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.12, 12), matte(0xf28a2e, 0.6)), [0, 0.47, 0.19], [1, 1, 1], [Math.PI / 2, 0, 0])
    put(g, new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.035, 10, 24), matte(0xe5484d, 0.8)), [0, 0.37, 0], [1, 1, 1], [Math.PI / 2, 0, 0])
    put(g, new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.03), matte(0xe5484d, 0.8)), [0.07, 0.3, 0.12], [1, 1, 1], [0.2, 0, 0.1])
  }
  // 선물 상자 둘
  const gift = (x: number, z: number, box: number, ribbon: number, s: number) => {
    const g = put(root, new THREE.Group(), [x, TOP, z], [s, s, s], [0, rand() * 0.8, 0])
    put(g, new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.18, 0.2), matte(box, 0.7)), [0, 0.09, 0])
    const r = matte(ribbon, 0.5)
    put(g, new THREE.Mesh(new THREE.BoxGeometry(0.205, 0.185, 0.04), r), [0, 0.09, 0])
    put(g, new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.185, 0.205), r), [0, 0.09, 0])
    for (const a of [-0.6, 0.6]) put(g, new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.012, 8, 16), r), [0, 0.2, 0], [1, 1, 1], [0, a, 0])
  }
  gift(-0.75, 1.55, 0x7c5cd6, 0xffd34d, 1)
  gift(-0.48, 1.68, 0x5fbf8a, 0xe5484d, 0.8)
  // 눈 더미
  const snowMat = matte(0xffffff, 0.85)
  for (const [x, z, s] of [
    [0.75, -0.9, 0.22],
    [-0.15, -1.08, 0.18],
    [1.6, 0.4, 0.16],
    [-1.65, 0.6, 0.14],
  ] as const)
    put(root, new THREE.Mesh(BALL, snowMat), [x, TOP, z], [s * 1.5, s * 0.7, s])

  // 내리는 눈
  const COUNT = 70
  const flakes = new THREE.InstancedMesh(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), COUNT)
  const seeds = Array.from({ length: COUNT }, () => ({ x: (rand() - 0.5) * 6, y: rand() * 5, z: (rand() - 0.5) * 4 - 0.5, s: 0.25 + rand() * 0.2, w: rand() * Math.PI * 2, r: 0.7 + rand() * 0.8 }))
  const m = new THREE.Matrix4()
  const place = (time: number) => {
    seeds.forEach((f, i) => {
      const y = TOP + ((f.y - time * f.s) % 5 + 5) % 5
      m.makeScale(f.r, f.r, f.r).setPosition(f.x + Math.sin(time * 0.8 + f.w) * 0.15, y, f.z)
      flakes.setMatrixAt(i, m)
    })
    flakes.instanceMatrix.needsUpdate = true
  }
  place(0)
  flakes.frustumCulled = false
  root.add(flakes)
  const snowfall: Mover = (time, animate) => {
    if (animate) place(time)
  }
  return [clouds(root, 0xf4f8fd, rand), snowfall]
}

const BUILDERS: Record<KuoThemeId, (root: THREE.Group, rand: () => number) => Mover[]> = { main, spring, summer, autumn, winter }

/** clouds = 뒤쪽 구름과 눈송이. 흰 바탕 칸에서는 얼룩처럼 보여서 뺀다 */
export function buildScenery({ theme = "main", clouds: withSky = true }: { theme?: string; clouds?: boolean } = {}): Scenery {
  const root = new THREE.Group()
  root.name = "kuo-scenery"
  const build = BUILDERS[theme as KuoThemeId] ?? main
  const movers = build(root, seeded(23))
  if (!withSky) {
    // 하늘에 떠 있는 것(구름, 눈송이)만 숨긴다
    root.traverse((o) => {
      if (o.position.y > 1.5 && o.parent === root) o.visible = false
      if (o instanceof THREE.InstancedMesh) o.visible = false
    })
  }

  const keepOn = (x: number, z: number, margin: number) => {
    const rx = ISLAND.rx - margin
    const rz = ISLAND.rz - margin
    const dx = x - ISLAND.x
    const dz = z - ISLAND.z
    const k = Math.hypot(dx / rx, dz / rz)
    if (k <= 1) return { x, z }
    return { x: ISLAND.x + dx / k, z: ISLAND.z + dz / k }
  }

  return {
    root,
    update: (time, animate) => {
      for (const move of movers) move(time, animate)
    },
    keepOn,
    dispose: () => {
      const geometries = new Set<THREE.BufferGeometry>()
      const materials = new Set<THREE.Material>()
      root.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return
        if (o.geometry !== BALL) geometries.add(o.geometry)
        materials.add(o.material as THREE.Material)
      })
      geometries.forEach((g) => g.dispose())
      materials.forEach((m) => m.dispose())
      root.removeFromParent()
    },
  }
}
