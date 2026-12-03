// 쿠오 꾸미기 8개: 선글라스, 헤드폰, 책가방, 산타 모자, 산타 옷, 후드티, 학사모, 날개.
// 머리와 몸통 겉면(kuoSoft의 headSurface, torsoSurface)을 따라 붙여서 성장 단계가 바뀌어도 몸에 맞는다.
// 산타 옷과 후드티의 몸판 색은 kuoModel.ts가 과잠처럼 겉면에 칠하고, 여기서는 털·주머니·끈 같은 입체만 만든다.

import * as THREE from "three"
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js"

import type { KuoWear } from "./kuoModel"
import type { SoftShape } from "./kuoSoft"

type V3 = [number, number, number]

// ───────── 재료 ─────────

const cloth = { roughness: 1, metalness: 0, sheen: 0.4, sheenRoughness: 0.8, sheenColor: new THREE.Color(0xffffff) }
const plush = (color: number) => new THREE.MeshPhysicalMaterial({ color, ...cloth })
const matte = (color: number, roughness = 0.7) => new THREE.MeshStandardMaterial({ color, roughness, metalness: 0 })
const shiny = (color: number, roughness = 0.2) => new THREE.MeshPhysicalMaterial({ color, roughness, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.15 })
const gold = () => new THREE.MeshStandardMaterial({ color: 0xf5b400, roughness: 0.35, metalness: 0.55 })

const COLOR = {
  santa: 0xd7263d,
  fur: 0xfffdf8,
  hoodie: 0xe8d4b4,
  hoodieRib: 0xd6bf98,
  mint: 0x6fd3b8,
  bag: 0xffc93c,
  bagDark: 0xeeac1c,
  gradcap: 0x3a2470,
  pink: 0xff6b9a,
  lens: 0x2b1733,
  belt: 0x1f1b26,
}

// ───────── 모양 도구 ─────────

/**
 * 굵기가 변하는 관. fuzz를 주면 겉이 보송하게 울퉁불퉁해진다 (털).
 * flat < 1이면 굽은 쪽(겉면에 붙은 쪽) 두께를 줄여 겉면에 납작하게 눕힌다 (끈, 띠)
 */
function sweep(
  points: THREE.Vector3[],
  radius: (t: number) => number,
  options: { closed?: boolean; tubular?: number; radial?: number; fuzz?: number; flat?: number; out?: (p: THREE.Vector3) => THREE.Vector3 } = {},
) {
  const { closed = false, tubular = 64, radial = 14, fuzz = 0, flat = 1, out } = options
  const curve = new THREE.CatmullRomCurve3(points, closed, "centripetal")
  const frames = curve.computeFrenetFrames(tubular, closed)
  const position: number[] = []
  const index: number[] = []
  const p = new THREE.Vector3()
  const tangent = new THREE.Vector3()
  for (let i = 0; i <= tubular; i++) {
    const u = closed ? (i % tubular) / tubular : i / tubular
    curve.getPointAt(u, p)
    let n = frames.normals[i % (tubular + (closed ? 0 : 1))]
    let b = frames.binormals[i % (tubular + (closed ? 0 : 1))]
    if (out) {
      // 겉면 바깥 방향을 n으로 삼아야 flat이 겉면에 눕는 쪽으로 작용한다
      curve.getTangentAt(u, tangent)
      const o = out(p)
      n = o.addScaledVector(tangent, -o.dot(tangent)).normalize()
      b = new THREE.Vector3().crossVectors(tangent, n)
    }
    const r = radius(i / tubular)
    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * Math.PI * 2
      const ii = closed ? i % tubular : i
      const jj = j % radial
      const bumpy = fuzz ? 1 + fuzz * (Math.sin(ii * 2.3 + jj * 1.7) * Math.sin(ii * 0.9 - jj * 2.9 + 1.3)) : 1
      const c = Math.cos(a) * r * bumpy * flat
      const s = Math.sin(a) * r * bumpy
      position.push(p.x + n.x * c + b.x * s, p.y + n.y * c + b.y * s, p.z + n.z * c + b.z * s)
    }
  }
  for (let i = 0; i < tubular; i++)
    for (let j = 0; j < radial; j++) {
      const a = i * (radial + 1) + j
      const b = (i + 1) * (radial + 1) + j
      // 면이 바깥을 보게 감는다
      index.push(a, a + 1, b, b, a + 1, b + 1)
    }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  return geometry
}

/** 아래가 뾰족한 하트 */
function heart(s: number) {
  const h = new THREE.Shape()
  h.moveTo(0, -0.95 * s)
  h.bezierCurveTo(-0.2 * s, -0.7 * s, -1.05 * s, -0.3 * s, -1.05 * s, 0.25 * s)
  h.bezierCurveTo(-1.05 * s, 0.85 * s, -0.35 * s, 1.05 * s, 0, 0.55 * s)
  h.bezierCurveTo(0.35 * s, 1.05 * s, 1.05 * s, 0.85 * s, 1.05 * s, 0.25 * s)
  h.bezierCurveTo(1.05 * s, -0.3 * s, 0.2 * s, -0.7 * s, 0, -0.95 * s)
  return h
}

// ───────── Codex 버전에서 가져온 도구 (산타 모자, 학사모, 날개) ─────────

const codexMat = (color: number, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness: metalness ? 0.35 : 0.85, metalness })

function codexTube(points: THREE.Vector3[], radius: number, material: THREE.Material, closed = false) {
  return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points, closed), Math.max(32, points.length * 3), radius, 8, closed), material)
}

function oval(parent: THREE.Object3D, material: THREE.Material, pos: number[], scale: number[]) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), material)
  m.position.set(pos[0], pos[1], pos[2])
  m.scale.set(scale[0], scale[1], scale[2])
  parent.add(m)
  return m
}

/** 모서리가 둥근 납작한 판 */
function slab(w: number, h: number, depth: number, radius: number, material: THREE.Material) {
  const s = new THREE.Shape()
  const x = -w / 2
  const y = -h / 2
  const r = radius
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y)
  s.quadraticCurveTo(x + w, y, x + w, y + r)
  s.lineTo(x + w, y + h - r)
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  s.lineTo(x + r, y + h)
  s.quadraticCurveTo(x, y + h, x, y + h - r)
  s.lineTo(x, y + r)
  s.quadraticCurveTo(x, y, x + r, y)
  const geometry = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 3, steps: 1, curveSegments: 8 })
  geometry.translate(0, 0, -depth / 2)
  return new THREE.Mesh(geometry, material)
}

type Surface = (lon: number, lat: number) => THREE.Vector3

function surfaceFrame(surface: Surface, lon: number, lat: number, lift = 0) {
  const p = surface(lon, lat)
  const right = surface(lon + 0.001, lat).sub(surface(lon - 0.001, lat)).normalize()
  const up = surface(lon, lat + 0.001).sub(surface(lon, lat - 0.001)).normalize()
  const normal = right.clone().cross(up).normalize()
  return { p: p.addScaledVector(normal, lift) }
}

/** 겉면 한 조각을 lift만큼 띄워 덮는다 */
function patch(surface: Surface, lon0: number, lon1: number, lat0: number, lat1: number, lift: number, material: THREE.Material) {
  const pos: number[] = []
  const indices: number[] = []
  const n = 24
  for (let j = 0; j <= n; j++)
    for (let i = 0; i <= n; i++) {
      pos.push(...surfaceFrame(surface, THREE.MathUtils.lerp(lon0, lon1, i / n), THREE.MathUtils.lerp(lat0, lat1, j / n), lift).p.toArray())
      if (i < n && j < n) {
        const a = j * (n + 1) + i
        indices.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1)
      }
    }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return new THREE.Mesh(geo, material)
}

const mesh = (geometry: THREE.BufferGeometry, material: THREE.Material) => new THREE.Mesh(geometry, material)
function put<T extends THREE.Object3D>(parent: THREE.Object3D, o: T, pos: V3 = [0, 0, 0], rot: V3 = [0, 0, 0], scale: V3 = [1, 1, 1]) {
  o.position.set(...pos)
  o.rotation.set(...rot)
  o.scale.set(...scale)
  parent.add(o)
  return o
}

// ───────── 꾸미기 ─────────

export type Goods = {
  setWear: (wear: KuoWear) => void
  /** 날개 파닥임. animate가 거짓이면 멈춰 둔다 */
  update: (time: number, animate: boolean) => void
}

/**
 * head = 머리 그룹(머리 중심이 원점), root = 몸 그룹, cuffs = 팔에 붙은 소매 끝 그룹 (산타 옷·후드티의 소매 털을 여기에 단다)
 */
export function buildGoods(head: THREE.Group, root: THREE.Group, shape: SoftShape, cuffs: THREE.Object3D[]): Goods {
  const { headSurface, torsoSurface, TORSO, dimensions: d } = shape
  const center = new THREE.Vector3(...TORSO)

  // 겉면 위 한 점의 방향들. right = 오른쪽(lon 증가), up = 위(lat 증가), out = 바깥
  const frameOf = (surface: (lon: number, lat: number) => THREE.Vector3, lon: number, lat: number) => {
    const e = 0.004
    const right = surface(lon + e, lat).sub(surface(lon - e, lat)).normalize()
    const up = surface(lon, lat + e).sub(surface(lon, lat - e)).normalize()
    const out = new THREE.Vector3().crossVectors(right, up).normalize()
    return { right, up: new THREE.Vector3().crossVectors(out, right).normalize(), out }
  }
  /** 머리 겉면에서 lift만큼 띄운 점 (머리 그룹 좌표) */
  const onHead = (lon: number, lat: number, lift = 0) => headSurface(lon, lat).addScaledVector(frameOf(headSurface, lon, lat).out, lift)
  /** 몸통 겉면에서 lift만큼 띄운 점 (몸 그룹 좌표) */
  const onTorso = (lon: number, lat: number, lift = 0) => torsoSurface(lon, lat).addScaledVector(frameOf(torsoSurface, lon, lat).out, lift).add(center)
  /** 물체의 +z가 겉면 바깥을, +y가 위를 보게 놓는다 */
  const orient = (o: THREE.Object3D, surface: (lon: number, lat: number) => THREE.Vector3, lon: number, lat: number) => {
    const f = frameOf(surface, lon, lat)
    o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(f.right, f.up, f.out))
  }
  const ring = (at: (lon: number) => THREE.Vector3, n = 48) => Array.from({ length: n }, (_, i) => at((i / n) * Math.PI * 2))
  /** 관을 겉면에 눕힐 때 쓰는 바깥 방향 (대략 중심에서 바깥) */
  const headOut = (p: THREE.Vector3) => p.clone().normalize()
  const torsoOut = (p: THREE.Vector3) => p.clone().sub(center).normalize()

  const items: Record<string, THREE.Object3D[]> = {}
  const add = (id: string, parent: THREE.Object3D, o: THREE.Object3D) => {
    parent.add(o)
    ;(items[id] ??= []).push(o)
    return o
  }

  // ── 선글라스: 분홍 테의 하트 렌즈
  {
    const g = add("sunglasses", head, new THREE.Group())
    const frame = matte(COLOR.pink, 0.45)
    const lens = shiny(COLOR.lens, 0.12)
    const glint = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 })
    const s = 0.19 * d.head
    for (const side of [-1, 1]) {
      const lon = side * 0.3
      const lat = -0.12
      const holder = new THREE.Group()
      holder.position.copy(onHead(lon, lat, 0.05 * d.head))
      orient(holder, headSurface, lon, lat)
      // 바깥쪽으로 살짝 돌려 얼굴을 감싸게
      holder.rotateY(side * -0.12)
      g.add(holder)
      const rim = mesh(new THREE.ExtrudeGeometry(heart(s * 1.22), { depth: 0.02, bevelEnabled: true, bevelThickness: 0.014, bevelSize: 0.012, bevelSegments: 3 }), frame)
      holder.add(rim)
      const glass = mesh(new THREE.ExtrudeGeometry(heart(s), { depth: 0.02, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.008, bevelSegments: 3 }), lens)
      glass.position.z = 0.022
      holder.add(glass)
      put(holder, mesh(new THREE.CircleGeometry(s * 0.2, 16), glint), [-s * 0.42, s * 0.3, 0.058], [0, 0, 0], [1, 0.7, 1])
      put(holder, mesh(new THREE.CircleGeometry(s * 0.09, 12), glint), [-s * 0.12, s * 0.48, 0.058])
      // 다리: 얼굴 옆을 따라 뒤로
      const temple: THREE.Vector3[] = []
      for (let k = 0; k <= 6; k++) temple.push(onHead(side * (0.52 + k * 0.09), -0.06, (0.03 - k * 0.005) * d.head))
      g.add(mesh(sweep(temple, () => 0.016 * d.head, { tubular: 20, radial: 8 }), frame))
    }
    // 코걸이
    const bridge = [onHead(-0.12, -0.08, 0.07 * d.head), onHead(0, -0.05, 0.085 * d.head), onHead(0.12, -0.08, 0.07 * d.head)]
    g.add(mesh(sweep(bridge, () => 0.02 * d.head, { tubular: 16, radial: 8 }), frame))
  }

  // ── 헤드폰: 머리 위로 넘어가는 띠, 양옆 민트색 귀덮개
  {
    const g = add("headphones", head, new THREE.Group())
    const tilt = 0.32 // 띠를 앞으로 기울여 뿔 앞을 지나게
    const along = (theta: number, lift: number) => {
      const v = new THREE.Vector3(Math.sin(theta), Math.cos(theta) * Math.cos(tilt), Math.cos(theta) * Math.sin(tilt))
      return onHead(Math.atan2(v.x, v.z), Math.asin(THREE.MathUtils.clamp(v.y, -1, 1)), lift)
    }
    const band: THREE.Vector3[] = []
    for (let k = 0; k <= 24; k++) band.push(along(-1.3 + (2.6 * k) / 24, 0.06 * d.head))
    g.add(mesh(sweep(band, () => 0.075 * d.head, { tubular: 80, radial: 14, flat: 0.6, out: headOut }), matte(0xf7f4fb, 0.4)))
    const pad: THREE.Vector3[] = []
    for (let k = 0; k <= 12; k++) pad.push(along(-0.6 + (1.2 * k) / 12, 0.1 * d.head))
    g.add(mesh(sweep(pad, (t) => (0.07 + 0.03 * Math.sin(t * Math.PI)) * d.head, { tubular: 40, radial: 14, flat: 0.7, out: headOut }), plush(COLOR.mint)))
    // 귀덮개: 바깥 껍데기 + 안쪽 쿠션 + 바깥 동그라미
    const shellGeometry = new THREE.LatheGeometry(
      [[0.0001, 0.16], [0.17, 0.16], [0.22, 0.13], [0.24, 0.06], [0.235, 0], [0.0001, 0]].map(([r, y]) => new THREE.Vector2(r, y)),
      40,
    ).rotateX(Math.PI / 2)
    for (const side of [-1, 1]) {
      const cup = new THREE.Group()
      const lon = side * (Math.PI / 2)
      cup.position.copy(onHead(lon, 0, 0.06 * d.head))
      orient(cup, headSurface, lon, 0)
      cup.scale.setScalar(1.35 * d.head)
      put(cup, mesh(shellGeometry, matte(COLOR.mint, 0.45)), [0, 0, 0.04])
      put(cup, mesh(new THREE.TorusGeometry(0.17, 0.065, 14, 36), plush(0xffffff)), [0, 0, 0.03])
      put(cup, mesh(new THREE.CircleGeometry(0.1, 32), matte(0xffffff, 0.4)), [0, 0, 0.205])
      g.add(cup)
    }
  }

  // ── 산타 모자·학사모: Codex 버전 (artifacts/kuo-items-codex.local). 두상의 실제 단면을 따라 덮어서 빈 곳이 없다
  {
    const santahat = add("santahat", head, new THREE.Group())
    const red = codexMat(0xc92c42), ivory = codexMat(0xfff8eb)
    // 털 테두리는 두상의 실제 단면을 따른다.
    const rim = Array.from({ length: 64 }, (_, i) => {
      const lon = (i * Math.PI * 2) / 64
      let low = 0
      let high = 1.5
      for (let k = 0; k < 18; k++) {
        const mid = (low + high) / 2
        if (headSurface(lon, mid).y < 0.52 * d.head) low = mid
        else high = mid
      }
      return surfaceFrame(headSurface, lon, (low + high) / 2, 0.035).p
    })
    const centers = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.52, 0), new THREE.Vector3(0, 0.85, -0.01),
      new THREE.Vector3(0.1, 1.12, 0), new THREE.Vector3(0.5, 1.36, 0.04),
      new THREE.Vector3(0.94, 1.18, 0.1), new THREE.Vector3(1.1, 0.92, 0.18),
    ])
    const radii = [1, 0.83, 0.53, 0.29, 0.13, 0.01]
    const positions: number[] = []
    const indices: number[] = []
    for (let j = 0; j <= 40; j++) {
      const t = j / 40
      const c = centers.getPoint(t).multiplyScalar(d.head)
      const tangent = centers.getTangent(t)
      const across = new THREE.Vector3(tangent.y, -tangent.x, 0).normalize()
      const k = Math.min(4, Math.floor(t * 5))
      const r = THREE.MathUtils.lerp(radii[k], radii[k + 1], t * 5 - k)
      for (let i = 0; i <= 64; i++) {
        const p = rim[i % 64]
        positions.push(c.x + across.x * p.x * r, c.y + across.y * p.x * r, c.z + p.z * r)
        if (j < 40 && i < 64) {
          const a = j * 65 + i
          indices.push(a, a + 1, a + 65, a + 1, a + 66, a + 65)
        }
      }
    }
    const hatGeo = new THREE.BufferGeometry()
    hatGeo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3))
    hatGeo.setIndex(indices)
    hatGeo.scale(1, 0.75, 1)
    hatGeo.translate(0, 0.13 * d.head, 0)
    hatGeo.computeVertexNormals()
    // 접힌 천 아래도 두상을 감싸서 머리가 비치지 않는다.
    santahat.add(patch(headSurface, -Math.PI, Math.PI, 0.5, 1.55, 0.035, red), new THREE.Mesh(hatGeo, red), codexTube(rim, 0.085 * d.head, ivory, true))
    for (let i = 0; i < rim.length; i += 2) oval(santahat, ivory, rim[i].toArray(), [0.086 * d.head, 0.09 * d.head, 0.086 * d.head])
    const pom = centers.getPoint(1).multiplyScalar(d.head)
    pom.y = pom.y * 0.75 + 0.13 * d.head
    oval(santahat, ivory, pom.toArray(), [0.15 * d.head, 0.16 * d.head, 0.15 * d.head])

    const gradcap = add("gradcap", head, new THREE.Group())
    const deep = codexMat(0x382753), gold = codexMat(0xe6b74a, 0.55)
    gradcap.add(patch(headSurface, -Math.PI, Math.PI, 0.77, 1.55, 0.025, deep))
    const board = slab(1.55, 1.55, 0.06, 0.025, deep)
    board.rotation.x = -Math.PI / 2
    board.position.y = 1.02 * d.head
    board.scale.setScalar(d.head)
    gradcap.add(board)
    oval(gradcap, deep, [0, 1.065 * d.head, 0], [0.06 * d.head, 0.025, 0.06 * d.head])
    const tassel = ([[0, 1.09, 0], [0.45, 1.09, 0.45], [0.78, 1.05, 0.7], [0.97, 0.72, 0.65], [1.04, 0.39, 0.55]] as V3[]).map((p) => new THREE.Vector3(...p).multiplyScalar(d.head))
    gradcap.add(codexTube(tassel, 0.018 * d.head, gold))
    oval(gradcap, gold, tassel[tassel.length - 1].clone().add(new THREE.Vector3(0, -0.055 * d.head, 0)).toArray(), [0.045 * d.head, 0.11 * d.head, 0.045 * d.head])
  }

  // ── 책가방: 등에 멘 노란 가방, 어깨끈이 앞으로 보인다
  {
    const g = add("backpack", root, new THREE.Group())
    const s = d.width
    const pack = new THREE.Group()
    const LAT = 0.12
    pack.position.copy(onTorso(Math.PI, LAT, 0.24 * s))
    orient(pack, torsoSurface, Math.PI, LAT)
    pack.scale.set(1.22 * d.width, 1.22 * d.height, 1.1 * d.depth)
    g.add(pack)
    const yellow = matte(COLOR.bag, 0.65)
    const dark = matte(COLOR.bagDark, 0.65)
    put(pack, mesh(new RoundedBoxGeometry(0.98, 0.9, 0.4, 4, 0.16), yellow))
    put(pack, mesh(new RoundedBoxGeometry(0.98, 0.32, 0.43, 4, 0.12), dark), [0, 0.32, 0.01])
    put(pack, mesh(new RoundedBoxGeometry(0.66, 0.36, 0.14, 4, 0.07), dark), [0, -0.18, 0.22])
    put(pack, mesh(new THREE.TorusGeometry(0.1, 0.03, 10, 24, Math.PI), dark), [0, 0.46, 0])
    // 작은 하트 고리
    put(pack, mesh(new THREE.ExtrudeGeometry(heart(0.06), { depth: 0.02, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 2 }), matte(COLOR.pink, 0.4)), [0.18, -0.1, 0.32])
    const strap = matte(COLOR.bagDark, 0.7)
    for (const side of [-1, 1]) {
      const path = [
        [Math.PI - side * 0.5, 0.45],
        [side * 2.35, 0.62],
        [side * 1.55, 0.8],
        [side * 0.8, 0.62],
        [side * 0.52, 0.25],
        [side * 0.5, -0.1],
        [side * 0.62, -0.42],
      ].map(([lon, lat]) => onTorso(lon, lat, 0.035 * s))
      g.add(mesh(sweep(path, () => 0.06 * s, { tubular: 64, radial: 10, flat: 0.45, out: torsoOut }), strap))
      const buckle = mesh(new RoundedBoxGeometry(0.13, 0.1, 0.04, 2, 0.015), matte(0xd9d4e3, 0.35))
      buckle.position.copy(onTorso(side * 0.5, 0.02, 0.07 * s))
      orient(buckle, torsoSurface, side * 0.5, 0.02)
      buckle.scale.setScalar(s)
      g.add(buckle)
    }
  }

  // ── 날개: Codex 버전. 등 아래쪽에서 옆으로 펼쳐진다
  const wingPivots: THREE.Group[] = []
  {
    const wings = add("wings", root, new THREE.Group())
    const ivory = codexMat(0xfff8eb)
    for (const side of [-1, 1]) {
      const pivot = new THREE.Group()
      pivot.position.copy(torsoSurface(Math.PI - side * 0.35, 0.03).add(center))
      pivot.position.z -= 0.045 * d.depth
      pivot.scale.set(side * d.width, d.height, d.depth)
      const feather = new THREE.Shape()
      feather.moveTo(0, -0.17)
      feather.bezierCurveTo(0.18, -0.36, 0.7, -0.3, 0.98, 0.02)
      feather.bezierCurveTo(1.15, 0.19, 1.24, 0.56, 1.09, 0.63)
      feather.bezierCurveTo(0.96, 0.68, 0.82, 0.38, 0.5, 0.39)
      feather.bezierCurveTo(0.18, 0.4, -0.04, 0.17, 0, -0.17)
      const geo = new THREE.ExtrudeGeometry(feather, { depth: 0.065, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.045, bevelSegments: 4, curveSegments: 16, steps: 1 })
      pivot.add(new THREE.Mesh(geo, ivory))
      for (let i = 0; i < 3; i++) {
        const plume = oval(pivot, ivory, [0.43 + i * 0.17, -0.04 + i * 0.1, -0.055], [0.28, 0.1, 0.07])
        plume.rotation.z = 0.45 + i * 0.12
      }
      wings.add(pivot)
      wingPivots.push(pivot)
    }
  }
  const flap = (time: number, animate: boolean) => {
    wingPivots.forEach((pivot, i) => {
      pivot.rotation.y = (i === 0 ? -1 : 1) * (0.13 + (animate ? Math.sin(time * 1.5) * 0.09 : 0))
    })
  }
  flap(0, false)


  // ── 산타 옷: 밑단·앞여밈·소매의 흰 털, 검은 벨트와 금 버클
  {
    const g = add("santasuit", root, new THREE.Group())
    const hem = Math.PI / 2 - 0.75 * Math.PI
    const fur = plush(COLOR.fur)
    g.add(mesh(sweep(ring((lon) => onTorso(lon, hem + 0.07, 0.03)), () => 0.09 * d.width, { closed: true, tubular: 96, radial: 14, fuzz: 0.14, flat: 0.75, out: torsoOut }), fur))
    const front: THREE.Vector3[] = []
    for (let k = 0; k <= 10; k++) front.push(onTorso(0, 0.62 - (k / 10) * (0.62 - hem - 0.12), 0.035))
    g.add(mesh(sweep(front, () => 0.075 * d.width, { tubular: 40, radial: 14, fuzz: 0.12, flat: 0.55, out: torsoOut }), fur))
    const beltLat = -0.3
    // 벨트는 앞과 옆만. 등 쪽은 꼬리가 붙는 자리라 끝을 팔 뒤로 숨긴다
    const belt: THREE.Vector3[] = []
    for (let k = 0; k <= 32; k++) belt.push(onTorso(-2.1 + (4.2 * k) / 32, beltLat, 0.025))
    g.add(mesh(sweep(belt, () => 0.06 * d.width, { tubular: 96, radial: 10, flat: 0.45, out: torsoOut }), matte(COLOR.belt, 0.5)))
    const buckle = new THREE.Group()
    buckle.position.copy(onTorso(0, beltLat, 0.07))
    orient(buckle, torsoSurface, 0, beltLat)
    buckle.scale.setScalar(d.width)
    put(buckle, mesh(new RoundedBoxGeometry(0.3, 0.22, 0.04, 2, 0.02), gold()))
    put(buckle, mesh(new RoundedBoxGeometry(0.18, 0.1, 0.03, 2, 0.012), matte(COLOR.belt, 0.5)), [0, 0, 0.012])
    g.add(buckle)
    for (const cuff of cuffs) add("santasuit", cuff, mesh(new THREE.TorusGeometry(0.2, 0.09, 14, 36, Math.PI * 2), fur))
  }

  // ── 후드티: 등 뒤에 뭉친 모자, 앞의 끈 두 줄, 캥거루 주머니, 시보리 밑단과 소매
  {
    const g = add("hoodie", root, new THREE.Group())
    const hem = Math.PI / 2 - 0.75 * Math.PI
    const knit = plush(COLOR.hoodie)
    const rib = plush(COLOR.hoodieRib)
    // 모자: 목 뒤를 두르는 도톰한 둘레와 등으로 늘어진 모자 자루
    const collar: THREE.Vector3[] = []
    for (let k = 0; k <= 16; k++) collar.push(onTorso(0.95 + (k / 16) * (Math.PI * 2 - 1.9), 0.6, 0.06))
    g.add(mesh(sweep(collar, (t) => (0.12 + 0.06 * Math.sin(t * Math.PI)) * d.width, { tubular: 48, radial: 16, out: torsoOut }), knit))
    const hood = new THREE.Group()
    hood.position.copy(onTorso(Math.PI, 0.38, 0.1))
    orient(hood, torsoSurface, Math.PI, 0.38)
    hood.scale.set(d.width, d.height, d.depth)
    put(hood, mesh(new THREE.SphereGeometry(0.42, 32, 20), knit), [0, 0, 0], [0, 0, 0], [1, 0.8, 0.35])
    put(hood, mesh(new THREE.SphereGeometry(0.3, 28, 16), rib), [0, 0.08, 0.06], [0, 0, 0], [1, 0.62, 0.3])
    g.add(hood)
    // 끈
    const string = matte(0xffffff, 0.6)
    for (const side of [-1, 1]) {
      const path: THREE.Vector3[] = []
      for (let k = 0; k <= 6; k++) path.push(onTorso(side * (0.16 + k * 0.006), 0.5 - k * 0.075, 0.03 + k * 0.004))
      g.add(mesh(sweep(path, () => 0.02 * d.width, { tubular: 24, radial: 8 }), string))
      const end = mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.07, 12), matte(0xd9cbb3, 0.5))
      end.position.copy(path[path.length - 1]).add(new THREE.Vector3(0, -0.035, 0))
      g.add(end)
    }
    // 주머니: 몸통 앞에 도톰하게 부푼 천
    const nu = 24
    const nv = 12
    const lon0 = -0.52
    const lon1 = 0.52
    const lat0 = -0.62
    const lat1 = -0.2
    const position: number[] = []
    const index: number[] = []
    for (let i = 0; i <= nu; i++)
      for (let j = 0; j <= nv; j++) {
        const u = i / nu
        const v = j / nv
        // 위쪽 모서리가 안쪽으로 좁아지는 사다리꼴
        const narrow = THREE.MathUtils.lerp(1, 0.72, v)
        const lon = THREE.MathUtils.lerp(lon0, lon1, 0.5 + (u - 0.5) * narrow)
        const lat = THREE.MathUtils.lerp(lat0, lat1, v)
        const puff = 0.012 + 0.03 * Math.pow(Math.sin(Math.PI * u), 0.4) * Math.pow(Math.sin(Math.PI * v), 0.4)
        const p = onTorso(lon, lat, puff)
        position.push(p.x, p.y, p.z)
      }
    for (let i = 0; i < nu; i++)
      for (let j = 0; j < nv; j++) {
        const a = i * (nv + 1) + j
        const b = (i + 1) * (nv + 1) + j
        index.push(a, b, a + 1, b, b + 1, a + 1)
      }
    const pocket = new THREE.BufferGeometry()
    pocket.setAttribute("position", new THREE.Float32BufferAttribute(position, 3))
    pocket.setIndex(index)
    pocket.computeVertexNormals()
    g.add(mesh(pocket, rib))
    const seam = matte(0xb9a78d, 0.8)
    for (const side of [-1, 1]) {
      const edge: THREE.Vector3[] = []
      for (let k = 0; k <= 6; k++) {
        const v = k / 6
        const lon = side * 0.52 * THREE.MathUtils.lerp(1, 0.72, v)
        edge.push(onTorso(lon, THREE.MathUtils.lerp(lat0, lat1, v), 0.03))
      }
      g.add(mesh(sweep(edge, () => 0.011, { tubular: 16, radial: 6 }), seam))
    }
    g.add(mesh(sweep(ring((lon) => onTorso(lon, hem + 0.06, 0.02)), () => 0.06 * d.width, { closed: true, tubular: 96, radial: 12, flat: 0.8, out: torsoOut }), rib))
    for (const cuff of cuffs) add("hoodie", cuff, mesh(new THREE.TorusGeometry(0.2, 0.08, 12, 36), rib))
  }

  const setWear = (wear: KuoWear) => {
    // 이름·크기가 꾸미기 id와 같아도 입혀지지 않게 뺀다
    const on = new Set(Object.values({ ...wear, name: undefined, size: undefined }))
    for (const [id, list] of Object.entries(items)) for (const o of list) o.visible = on.has(id)
  }
  setWear({})

  return {
    setWear,
    update: (time, animate) => {
      if (!items.wings[0].visible) return
      flap(time, animate)
    },
  }
}
