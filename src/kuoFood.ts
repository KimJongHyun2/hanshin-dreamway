// 쿠오에게 주는 가게 음식 3D. 밥을 줄 때만 잠깐 만들고 먹고 나면 지운다.
// 바닥(y = 0) 위에 놓이고, 3단계 쿠오 옆에서 손바닥만 한 크기(지름 1 안팎)다.

import * as THREE from "three"
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js"
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js"

export type Food = {
  root: THREE.Group
  /** t = 음식이 나온 뒤 지난 초. 김이 오르는 움직임 */
  update: (t: number) => void
  dispose: () => void
}

// ───────── 재료 ─────────

const matte = (color: number, roughness = 0.75) => new THREE.MeshStandardMaterial({ color, roughness, metalness: 0 })
/** 소스나 국물처럼 반들반들한 것 */
const glossy = (color: number, roughness = 0.35) =>
  new THREE.MeshPhysicalMaterial({ color, roughness, metalness: 0, clearcoat: 0.7, clearcoatRoughness: 0.25 })

type V3 = [number, number, number]

function put<T extends THREE.Object3D>(parent: THREE.Object3D, o: T, pos: V3 = [0, 0, 0], rot: V3 = [0, 0, 0], scale: V3 = [1, 1, 1]) {
  o.position.set(...pos)
  o.rotation.set(...rot)
  o.scale.set(...scale)
  parent.add(o)
  return o
}

const mesh = (geometry: THREE.BufferGeometry, material: THREE.Material) => new THREE.Mesh(geometry, material)

/** [반지름, 높이] 점을 돌려서 그릇 모양을 만든다 */
const lathe = (points: [number, number][], segments = 48) =>
  new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), segments)

/** 늘 같은 흐트러짐이 나오게 하는 난수 */
function seeded(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

/** 겉면을 살짝 울퉁불퉁하게 (튀김옷, 고기 덩어리). 점을 합쳐서 매끈하게 음영을 준다 */
function lumpy(source: THREE.BufferGeometry, amount: number, seed: number) {
  source.deleteAttribute("normal")
  source.deleteAttribute("uv")
  const geometry = mergeVertices(source)
  source.dispose()
  const rand = seeded(seed)
  const pos = geometry.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const k = 1 + (rand() - 0.5) * 2 * amount
    pos.setXYZ(i, pos.getX(i) * k, pos.getY(i) * k, pos.getZ(i) * k)
  }
  geometry.computeVertexNormals()
  return geometry
}

/** 하얀 김. 위로 오르며 사라진다 */
function steam(parent: THREE.Object3D, top: number, count = 3) {
  const puffs: { m: THREE.Mesh<THREE.SphereGeometry, THREE.MeshStandardMaterial>; x: number; z: number; phase: number }[] = []
  const geometry = new THREE.SphereGeometry(0.07, 16, 12)
  for (let i = 0; i < count; i++) {
    const material = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true, opacity: 0, depthWrite: false })
    const m = put(parent, new THREE.Mesh(geometry, material), [0, top, 0])
    puffs.push({ m, x: (i - (count - 1) / 2) * 0.16, z: (i % 2) * 0.08 - 0.04, phase: i / count })
  }
  return (t: number) => {
    for (const p of puffs) {
      const k = (t * 0.7 + p.phase) % 1
      p.m.position.set(p.x + Math.sin((k + p.phase) * 6) * 0.04, top + k * 0.55, p.z)
      p.m.scale.setScalar(0.7 + k * 1.1)
      p.m.material.opacity = Math.sin(k * Math.PI) * 0.38
    }
  }
}

/** 동그란 흰 접시. 높이 0.11 */
function plate(parent: THREE.Object3D, radius = 0.6, color = 0xfbf8f3) {
  const r = radius
  return put(
    parent,
    mesh(
      lathe([
        [0, 0],
        [r * 0.68, 0],
        [r * 0.86, 0.04],
        [r, 0.1],
        [r * 0.985, 0.115],
        [r * 0.93, 0.11],
        [r * 0.76, 0.06],
        [0, 0.05],
      ]),
      glossy(color, 0.3),
    ),
  )
}

// ───────── 가게별 음식 ─────────

/** 장금이네 순대국: 뚝배기에 뽀얀 국물, 순대, 다대기, 송송 썬 파 */
function sundaeGukbap(root: THREE.Group) {
  const bowl = mesh(
    lathe([
      [0, 0],
      [0.32, 0],
      [0.4, 0.03],
      [0.47, 0.14],
      [0.5, 0.3],
      [0.5, 0.37],
      [0.46, 0.39],
      [0.43, 0.36],
      [0.41, 0.22],
      [0.34, 0.1],
      [0, 0.08],
    ]),
    glossy(0x3b2b27, 0.45),
  )
  put(root, bowl)
  // 받침
  put(root, mesh(new THREE.CylinderGeometry(0.56, 0.58, 0.05, 48), matte(0x8a5a3a, 0.8)), [0, -0.025, 0])
  root.children.forEach((c) => (c.position.y += 0.05))

  const top = 0.36
  put(root, mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.02, 48), glossy(0xf2e8d5, 0.25)), [0, top, 0])

  const sundae = glossy(0x3a2230, 0.5)
  const sundaeSide = new THREE.CylinderGeometry(0.1, 0.1, 0.065, 24)
  const slices: [number, number, number][] = [
    [-0.2, 0.08, 0.3],
    [-0.06, 0.24, -0.4],
    [0.18, 0.14, 0.2],
    [0.05, -0.2, -0.25],
    [-0.22, -0.14, 0.45],
  ]
  for (const [x, z, tilt] of slices) put(root, mesh(sundaeSide, sundae), [x, top + 0.035, z], [tilt, 0, tilt * 0.6])
  // 순대 속 (밝은 점)
  const filling = matte(0x7b5560, 0.8)
  for (const [x, z, tilt] of slices) put(root, mesh(new THREE.CircleGeometry(0.075, 20), filling), [x, top + 0.07, z], [-Math.PI / 2 + tilt, 0, tilt * 0.6])

  // 다대기
  put(root, mesh(new THREE.SphereGeometry(0.09, 20, 14), matte(0xc4402b, 0.85)), [0.16, top + 0.02, -0.12], [0, 0, 0], [1, 0.45, 1])

  // 송송 썬 파
  const rand = seeded(11)
  const ring = new THREE.TorusGeometry(0.032, 0.012, 8, 18)
  const greens = [matte(0x5fb342, 0.6), matte(0xcfe8a6, 0.6)]
  for (let i = 0; i < 14; i++) {
    const a = rand() * Math.PI * 2
    const d = 0.08 + rand() * 0.28
    put(root, mesh(ring, greens[i % 2]), [Math.cos(a) * d, top + 0.03 + rand() * 0.02, Math.sin(a) * d], [Math.PI / 2 + (rand() - 0.5) * 0.6, 0, rand()])
  }
  return steam(root, top + 0.1)
}

/** 태리로제: 접시에 담긴 로제 떡볶이 */
function roseTteokbokki(root: THREE.Group) {
  plate(root, 0.6)
  // 소스
  put(root, mesh(new THREE.SphereGeometry(0.48, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), glossy(0xec8466, 0.25)), [0, 0.06, 0], [0, 0, 0], [1, 0.16, 1])

  const rand = seeded(7)
  // 가래떡: 소시지처럼 보이지 않게 가늘고 하얗게, 소스가 살짝 묻은 색
  const tteok = new THREE.CapsuleGeometry(0.052, 0.26, 6, 16)
  const coat = glossy(0xfbe1d5, 0.3)
  const spots: [number, number][] = [
    [-0.22, -0.1],
    [-0.05, 0.18],
    [0.2, 0.05],
    [0.02, -0.22],
    [-0.2, 0.17],
    [0.24, -0.18],
    [0.0, 0.0],
    [0.18, 0.24],
  ]
  spots.forEach(([x, z], i) => {
    const lift = i === 6 ? 0.1 : 0
    put(root, mesh(tteok, coat), [x, 0.15 + lift + rand() * 0.02, z], [0, rand() * Math.PI, Math.PI / 2 + (rand() - 0.5) * 0.3])
  })
  // 파슬리
  const herb = matte(0x4c9a35, 0.7)
  const bit = new THREE.SphereGeometry(0.018, 8, 6)
  for (let i = 0; i < 16; i++) {
    const a = rand() * Math.PI * 2
    const d = rand() * 0.38
    put(root, mesh(bit, herb), [Math.cos(a) * d, 0.2 + rand() * 0.06, Math.sin(a) * d])
  }
  return steam(root, 0.3, 2)
}

/** 유신이네: 작은 불판 위 삼겹살 */
function samgyeopsal(root: THREE.Group) {
  // 나무 받침과 불판
  put(root, mesh(new THREE.CylinderGeometry(0.46, 0.5, 0.12, 48), matte(0x8a5a3a, 0.8)), [0, 0.06, 0])
  put(root, mesh(new THREE.CylinderGeometry(0.56, 0.54, 0.05, 48), matte(0x34343a, 0.5)), [0, 0.145, 0])
  const ridge = matte(0x232328, 0.55)
  for (const r of [0.16, 0.3, 0.44]) put(root, mesh(new THREE.TorusGeometry(r, 0.012, 6, 48), ridge), [0, 0.172, 0], [Math.PI / 2, 0, 0])

  const meat = matte(0xd98d58, 0.55)
  const fat = matte(0xfbeadb, 0.6)
  const mark = matte(0x7a3e22, 0.7)
  const strip = new RoundedBoxGeometry(0.6, 0.07, 0.15, 3, 0.03)
  const fatLine = new RoundedBoxGeometry(0.56, 0.012, 0.026, 2, 0.006)
  const markLine = new THREE.BoxGeometry(0.03, 0.01, 0.13)
  const rows: [number, number][] = [
    [-0.23, 0.12],
    [0, -0.06],
    [0.23, 0.08],
  ]
  for (const [z, yaw] of rows) {
    const g = put(root, new THREE.Group(), [0, 0.215, z], [0, yaw, 0])
    put(g, mesh(strip, meat))
    put(g, mesh(fatLine, fat), [0, 0.037, -0.035])
    put(g, mesh(fatLine, fat), [0, 0.037, 0.04])
    for (const x of [-0.18, 0, 0.18]) put(g, mesh(markLine, mark), [x, 0.039, 0], [0, 0.5, 0])
  }
  // 마늘
  const garlic = matte(0xf6ecc9, 0.6)
  const clove = new THREE.SphereGeometry(0.05, 16, 10)
  for (const [x, z] of [
    [0.38, -0.3],
    [0.43, 0.22],
    [-0.4, 0.3],
  ] as const)
    put(root, mesh(clove, garlic), [x, 0.19, z], [0, 0, 0], [1, 0.45, 0.8])
  return steam(root, 0.3, 2)
}

/** 체크무늬 종이 */
function checker() {
  const c = document.createElement("canvas")
  c.width = c.height = 64
  const g = c.getContext("2d")
  if (g) {
    g.fillStyle = "#fff8ee"
    g.fillRect(0, 0, 64, 64)
    g.fillStyle = "#e5484d"
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if ((x + y) % 2 === 0) g.fillRect(x * 8, y * 8, 8, 8)
  }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function drumstick(parent: THREE.Object3D, crust: THREE.Material, bone: THREE.Material, seed: number, pos: V3, rot: V3) {
  const g = put(parent, new THREE.Group(), pos, rot)
  put(g, mesh(lumpy(new THREE.IcosahedronGeometry(0.15, 3), 0.06, seed), crust), [0, 0, 0], [0, 0, 0], [1.25, 0.9, 0.9])
  put(g, mesh(new THREE.CylinderGeometry(0.028, 0.034, 0.14, 12), bone), [0.24, 0, 0], [0, 0, Math.PI / 2])
  put(g, mesh(new THREE.SphereGeometry(0.035, 12, 10), bone), [0.31, 0.02, 0])
  put(g, mesh(new THREE.SphereGeometry(0.035, 12, 10), bone), [0.31, -0.02, 0])
}

/** 나누리: 치킨 바구니와 맥주 */
function chickenBeer(root: THREE.Group) {
  const basket = put(root, new THREE.Group(), [-0.2, 0, 0])
  put(
    basket,
    mesh(
      lathe([
        [0, 0],
        [0.3, 0],
        [0.36, 0.02],
        [0.42, 0.2],
        [0.44, 0.22],
        [0.4, 0.22],
        [0.34, 0.06],
        [0, 0.05],
      ]),
      matte(0xc98d4b, 0.85),
    ),
  )
  // 엮은 줄
  const weave = matte(0xa56f37, 0.85)
  for (const [r, y] of [
    [0.385, 0.08],
    [0.41, 0.15],
  ])
    put(basket, mesh(new THREE.TorusGeometry(r, 0.012, 6, 40), weave), [0, y, 0], [Math.PI / 2, 0, 0])
  const paper = new THREE.MeshStandardMaterial({ map: checker(), roughness: 0.9, side: THREE.DoubleSide })
  put(basket, mesh(new THREE.PlaneGeometry(0.66, 0.66), paper), [0, 0.16, 0], [-Math.PI / 2, 0, Math.PI / 4])

  const crust = matte(0xd4892f, 0.85)
  const bone = matte(0xf6eedf, 0.6)
  drumstick(basket, crust, bone, 3, [-0.08, 0.27, 0.06], [0.2, 0.5, 0.25])
  drumstick(basket, crust, bone, 5, [0.06, 0.3, -0.1], [-0.15, -2.4, -0.2])
  put(basket, mesh(lumpy(new THREE.IcosahedronGeometry(0.13, 3), 0.08, 9), crust), [0.12, 0.27, 0.14], [0, 0, 0], [1.1, 0.85, 1])
  put(basket, mesh(lumpy(new THREE.IcosahedronGeometry(0.12, 3), 0.08, 13), crust), [-0.18, 0.25, -0.14], [0, 0, 0], [1.1, 0.85, 1])

  // 맥주잔
  const mug = put(root, new THREE.Group(), [0.42, 0, 0.05])
  put(mug, mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.34, 32), glossy(0xf2b12e, 0.2)), [0, 0.19, 0])
  put(
    mug,
    mesh(
      new THREE.CylinderGeometry(0.168, 0.168, 0.4, 32, 1, true),
      new THREE.MeshPhysicalMaterial({ color: 0xeaf6fb, roughness: 0.1, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false }),
    ),
    [0, 0.2, 0],
  )
  put(mug, mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.02, 32), matte(0xdfeef4, 0.3)), [0, 0.01, 0])
  const foam = matte(0xfffaf0, 0.9)
  put(mug, mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.05, 32), foam), [0, 0.38, 0])
  for (const [x, z, r] of [
    [-0.06, 0.03, 0.075],
    [0.06, -0.02, 0.08],
    [0, 0.07, 0.06],
    [0.03, -0.08, 0.065],
  ] as const)
    put(mug, mesh(new THREE.SphereGeometry(r, 16, 12), foam), [x, 0.41, z])
  put(mug, mesh(new THREE.TorusGeometry(0.09, 0.028, 10, 24, Math.PI), matte(0xdfeef4, 0.3)), [0.165, 0.2, 0], [0, 0, -Math.PI / 2])
  return () => {}
}

/** 양산골: 해물파전과 간장 */
function haemulPajeon(root: THREE.Group) {
  plate(root, 0.6)
  put(root, mesh(new THREE.TorusGeometry(0.585, 0.012, 6, 64), matte(0x6f8fc9, 0.5)), [0, 0.112, 0], [Math.PI / 2, 0, 0])

  // 부침개: 가장자리를 살짝 들쭉날쭉하게
  const disk = new THREE.CylinderGeometry(0.44, 0.46, 0.07, 48, 1)
  const pos = disk.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const z = pos.getZ(i)
    const r = Math.hypot(x, z)
    if (r < 0.3) continue
    const a = Math.atan2(z, x)
    const k = 1 + Math.sin(a * 5) * 0.035 + Math.sin(a * 9 + 1) * 0.02
    pos.setX(i, x * k)
    pos.setZ(i, z * k)
  }
  disk.computeVertexNormals()
  put(root, mesh(disk, matte(0xe8b04e, 0.7)), [0, 0.1, 0])
  const rand = seeded(5)
  const brown = matte(0xc5802f, 0.75)
  const spot = new THREE.CircleGeometry(0.05, 14)
  for (let i = 0; i < 9; i++) {
    const a = rand() * Math.PI * 2
    const d = rand() * 0.36
    put(root, mesh(spot, brown), [Math.cos(a) * d, 0.136, Math.sin(a) * d], [-Math.PI / 2, 0, 0], [1 + rand(), 0.7 + rand() * 0.5, 1])
  }
  // 쪽파
  const scallion = matte(0x5aae40, 0.6)
  const stalk = new THREE.CapsuleGeometry(0.02, 0.62, 4, 10)
  for (let i = 0; i < 6; i++) put(root, mesh(stalk, scallion), [(i - 2.5) * 0.12, 0.155, (rand() - 0.5) * 0.06], [Math.PI / 2, 0, 0.25 + (rand() - 0.5) * 0.15])
  // 새우
  const shrimp = matte(0xf2895a, 0.6)
  for (const [x, z, a] of [
    [-0.2, -0.15, 0.4],
    [0.18, 0.2, 2.2],
    [0.22, -0.18, -1.2],
  ] as const)
    put(root, mesh(new THREE.TorusGeometry(0.065, 0.03, 10, 18, Math.PI * 1.3), shrimp), [x, 0.17, z], [Math.PI / 2, 0, a])
  // 오징어
  const squid = matte(0xf6efe3, 0.55)
  for (const [x, z] of [
    [-0.05, 0.22],
    [0.02, -0.25],
    [-0.27, 0.08],
  ] as const)
    put(root, mesh(new THREE.TorusGeometry(0.05, 0.018, 8, 18), squid), [x, 0.16, z], [Math.PI / 2, 0, 0])
  // 홍고추
  const chili = matte(0xd8352a, 0.5)
  for (const [x, z] of [
    [0.08, 0.05],
    [-0.15, 0.3],
    [0.3, -0.02],
  ] as const)
    put(root, mesh(new THREE.TorusGeometry(0.025, 0.01, 6, 14), chili), [x, 0.17, z], [Math.PI / 2, 0, 0])
  return steam(root, 0.25, 2)
}

/** 내가 찜한 닭: 넓은 접시의 찜닭 */
function jjimdak(root: THREE.Group) {
  put(
    root,
    mesh(
      lathe([
        [0, 0],
        [0.4, 0],
        [0.56, 0.06],
        [0.62, 0.18],
        [0.6, 0.2],
        [0.54, 0.16],
        [0.44, 0.08],
        [0, 0.06],
      ]),
      glossy(0xfbf8f3, 0.3),
    ),
  )
  put(root, mesh(new THREE.CylinderGeometry(0.53, 0.47, 0.06, 48), glossy(0x6a3417, 0.2)), [0, 0.1, 0])

  const rand = seeded(17)
  // 당면
  const noodle = new THREE.MeshPhysicalMaterial({ color: 0x3e2213, roughness: 0.25, clearcoat: 0.8, transparent: true, opacity: 0.85 })
  for (let i = 0; i < 7; i++) {
    const a0 = rand() * Math.PI * 2
    const pts: THREE.Vector3[] = []
    for (let k = 0; k < 6; k++) {
      const a = a0 + k * 0.35
      const d = 0.15 + rand() * 0.3
      pts.push(new THREE.Vector3(Math.cos(a) * d, 0.14 + rand() * 0.03, Math.sin(a) * d))
    }
    put(root, mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.013, 6), noodle))
  }
  // 닭
  const chicken = glossy(0x8a4723, 0.35)
  for (const [x, z, s] of [
    [-0.18, -0.08, 1],
    [0.14, -0.18, 0.9],
    [0.05, 0.16, 1.05],
    [-0.25, 0.2, 0.85],
    [0.3, 0.1, 0.8],
  ] as const)
    put(root, mesh(lumpy(new THREE.IcosahedronGeometry(0.12 * s, 3), 0.1, Math.round(x * 100 + 50)), chicken), [x, 0.18, z], [rand(), rand(), rand()], [1.2, 0.8, 1])
  // 감자, 당근
  const potato = new RoundedBoxGeometry(0.15, 0.11, 0.13, 2, 0.04)
  const potatoMat = glossy(0xd9a24f, 0.4)
  for (const [x, z] of [
    [-0.02, -0.02],
    [0.3, -0.12],
    [-0.32, 0.0],
    [0.15, 0.3],
  ] as const)
    put(root, mesh(potato, potatoMat), [x, 0.18, z], [rand(), rand() * 3, rand()])
  const carrot = new RoundedBoxGeometry(0.1, 0.07, 0.09, 2, 0.025)
  const carrotMat = glossy(0xe8742c, 0.4)
  for (const [x, z] of [
    [-0.1, 0.3],
    [0.2, -0.32],
    [-0.36, -0.2],
  ] as const)
    put(root, mesh(carrot, carrotMat), [x, 0.16, z], [rand(), rand() * 3, rand()])
  // 파, 고추
  const scallion = matte(0x5fb342, 0.6)
  const chili = matte(0xd8352a, 0.5)
  for (let i = 0; i < 6; i++) {
    const a = rand() * Math.PI * 2
    const d = 0.1 + rand() * 0.32
    put(root, mesh(new THREE.TorusGeometry(0.028, 0.011, 6, 14), i % 2 ? chili : scallion), [Math.cos(a) * d, 0.24, Math.sin(a) * d], [Math.PI / 2 + rand() * 0.5, 0, 0])
  }
  return steam(root, 0.32)
}

/** 모르는 가게면 밥 한 공기 */
function riceBowl(root: THREE.Group) {
  put(root, mesh(lathe([[0, 0], [0.18, 0], [0.3, 0.1], [0.34, 0.26], [0.31, 0.27], [0.26, 0.12], [0, 0.08]]), glossy(0xf1ece2, 0.3)))
  put(root, mesh(new THREE.SphereGeometry(0.3, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), matte(0xffffff, 0.9)), [0, 0.2, 0], [0, 0, 0], [1, 0.55, 1])
  return steam(root, 0.32, 2)
}

const BUILDERS: Record<string, (root: THREE.Group) => (t: number) => void> = {
  janggeum: sundaeGukbap,
  terirose: roseTteokbokki,
  yusin: samgyeopsal,
  nanuri: chickenBeer,
  yangsan: haemulPajeon,
  jjimdak,
}

export function buildFood(storeId: string): Food {
  const root = new THREE.Group()
  root.name = `food-${storeId}`
  const update = (BUILDERS[storeId] ?? riceBowl)(root)
  return {
    root,
    update,
    dispose: () => {
      const geometries = new Set<THREE.BufferGeometry>()
      const materials = new Set<THREE.Material>()
      root.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return
        geometries.add(o.geometry)
        for (const m of [o.material].flat()) materials.add(m)
      })
      geometries.forEach((g) => g.dispose())
      materials.forEach((m) => {
        if ("map" in m) (m.map as THREE.Texture | null)?.dispose()
        m.dispose()
      })
      root.removeFromParent()
    },
  }
}
