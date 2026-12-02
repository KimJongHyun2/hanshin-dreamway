// 쿠오의 말랑한 몸.
// 머리, 볼과 턱, 몸통, 팔, 손, 다리, 발가락, 꼬리를 "거리 함수"로 정의해 서로 녹여 붙이고(smooth union),
// 그 겉면을 하나로 이어진 메시로 뽑아낸다. 부품이 만나는 곳이 모두 둥근 곡면으로 이어진다.
//
// 좌표: +x는 보는 사람 오른쪽, +y는 위, +z는 앞. 바닥은 y = -1.2.

import * as THREE from "three"

/** 최종형은 원본 치수, 작은 단계는 아기 비율이다. */
export type GrowthStage = 1 | 2 | 3
export const KUO_DIMENSIONS = {
  1: { size: 0.7, head: 1.04, headY: 0.98, headZ: 0.08, width: 0.8, height: 0.7, depth: 0.86, bodyY: -0.42, armHeight: 0.5, armY: -0.47, leg: -0.1, tail: 0.6, crest: 0.5, eyeX: 1.35, eyeY: 1.05, fang: 0.6 },
  2: { size: 0.86, head: 1.02, headY: 1.2, headZ: 0.065, width: 0.9, height: 0.85, depth: 0.93, bodyY: -0.29, armHeight: 0.72, armY: -0.36, leg: -0.05, tail: 0.8, crest: 0.75, eyeX: 1.15, eyeY: 1.025, fang: 0.8 },
  3: { size: 1, head: 1, headY: 1.42, headZ: 0.05, width: 1, height: 1, depth: 1, bodyY: -0.15, armHeight: 1, armY: -0.1, leg: 0, tail: 1, crest: 1, eyeX: 1, eyeY: 1, fang: 1 },
} as const

/** 몸과 옷, 뼈대가 같은 치수를 쓴다. */
export function createSoftShape(stage: GrowthStage = 1) {
  const dimensions = KUO_DIMENSIONS[stage]
  const HEAD: [number, number, number] = [0, dimensions.headY, dimensions.headZ]
  /** 몸통의 중심. 배 그림과 과잠은 이 점에서 본 방향으로 자리를 잡는다 */
  const TORSO: [number, number, number] = [0, dimensions.bodyY, 0]
  const bodyPoint = (x: number, y: number, z: number) => stage === 3 ? new THREE.Vector3(x, y, z)
    : new THREE.Vector3(x * dimensions.width, (y + 0.15) * dimensions.height + TORSO[1], z * dimensions.depth)
  const armPoint = (x: number, y: number, z: number) => stage === 3 ? new THREE.Vector3(x, y, z)
    : new THREE.Vector3(x * dimensions.width, (y + 0.1) * dimensions.armHeight + dimensions.armY, z * dimensions.depth)

  // ───────── 거리 함수 ─────────

  /** 두 덩어리를 녹여 붙인다. k가 클수록 이음매가 넓고 둥글다 */
  function melt(a: number, b: number, k: number) {
    const h = Math.max(k - Math.abs(a - b), 0) / k
    return Math.min(a, b) - h * h * k * 0.25
  }

  function ellipsoid(x: number, y: number, z: number, cx: number, cy: number, cz: number, rx: number, ry: number, rz: number) {
    const px = x - cx
    const py = y - cy
    const pz = z - cz
    const k0 = Math.hypot(px / rx, py / ry, pz / rz)
    const k1 = Math.hypot(px / (rx * rx), py / (ry * ry), pz / (rz * rz))
    return k1 < 1e-9 ? -Math.min(rx, ry, rz) : (k0 * (k0 - 1)) / k1
  }

  const sphere = (x: number, y: number, z: number, cx: number, cy: number, cz: number, r: number) => Math.hypot(x - cx, y - cy, z - cz) - r

  // 꼬리: 굵은 뿌리에서 바닥으로 휘어 내려와 옆으로 뻗는다
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.52 + dimensions.leg * 0.8, -0.5 * dimensions.depth),
    new THREE.Vector3(0.12, -0.8 + dimensions.leg * 0.4, -1.0 * dimensions.tail),
    new THREE.Vector3(0.6 * dimensions.tail, -0.98, -1.3 * dimensions.tail),
    new THREE.Vector3(1.2 * dimensions.tail, -1.08, -1.1 * dimensions.tail),
    new THREE.Vector3(1.62 * dimensions.tail, -1.12, -0.7 * dimensions.tail),
  ])
  const tailR = (t: number) => 0.36 * (1 - t) ** 0.8 + 0.07
  const tailSamples = Math.ceil(16 * dimensions.tail)
  const TAIL_BEADS = Array.from({ length: tailSamples }, (_, i) => {
    const t = i / (tailSamples - 1)
    const p = tailCurve.getPointAt(t)
    return [p.x, p.y, p.z, tailR(t)] as const
  })

  const ease = (a: number, b: number, x: number) => {
    const t = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)
  }

  /**
   * A single inflated envelope, not a union of a skull and two cheek balls.
   * The upper meridian is round; the lower meridian has a wider, gently flattened
   * chin. Both the exponent and cheek displacement vary smoothly through the head.
   * Colour boundaries do not participate in this field, so they cannot cut the skin.
   */
  function headDist(x: number, y: number, z: number) {
    x /= dimensions.head
    if (dimensions.head !== 1) z = (z - HEAD[2]) / dimensions.head + HEAD[2]
    const dy = (y - HEAD[1]) / dimensions.head
    const cheek = Math.exp(-(((dy + 0.44) / 0.38) ** 2))
    const lower = 1 - ease(-0.72, 0.08, dy)
    const power = 2 + 1.7 * lower
    const rx = 1.18 + 0.115 * cheek
    // Broad cheek fullness in depth, with no independent spherical lobe.
    const front = ease(-0.15, 0.65, z - HEAD[2])
    const cheekFront = Math.exp(-(((Math.abs(x) - 0.68) / 0.52) ** 2)) * cheek
    const rz = 0.90 + front * (0.055 * cheek + 0.10 * cheekFront)
    const radial = Math.hypot(x / rx, (z - HEAD[2]) / rz)
    const vertical = Math.abs(dy / (1 - 0.03 * lower))
    return (Math.pow(radial ** power + vertical ** power, 1 / power) - 1) * 0.94 * dimensions.head
  }

  /** One padded torso: broad belly, rounded shoulders and a soft lower return. */
  function torsoDist(x: number, y: number, z: number) {
    x /= dimensions.width
    z /= dimensions.depth
    const dy = (y - TORSO[1]) / dimensions.height
    const belly = Math.exp(-(((dy + 0.25) / 0.53) ** 2))
    const power = 2.05 + 0.65 * (1 - ease(-0.55, 0.4, dy))
    const radial = Math.hypot(x / (0.94 + 0.065 * belly), (z - 0.035 * belly) / (0.79 + 0.08 * belly))
    return (Math.pow(radial ** power + Math.abs(dy / 0.8) ** power, 1 / power) - 1) * 0.8 * dimensions.width
  }

  const ARM_COS = Math.cos(0.28)
  const ARM_SIN = Math.sin(0.28)

  function armDist(x: number, y: number, z: number) {
    x /= dimensions.width
    if (dimensions.armHeight !== 1) y = (y - dimensions.armY) / dimensions.armHeight - 0.1
    z /= dimensions.depth
    // 좌우 대칭이라 한쪽만 계산한다. 팔은 몸 바깥으로 살짝 벌어져 있다
    const px = Math.abs(x) - 0.96
    const py = y + 0.1
    const rx = px * ARM_COS - py * ARM_SIN
    const ry = px * ARM_SIN + py * ARM_COS
    return ellipsoid(rx, ry, z, 0, 0, 0.06, 0.26, 0.44, 0.29) * dimensions.width
  }

  const hand = armPoint(1.12, -0.5, 0.08)
  const handDist = (x: number, y: number, z: number) => sphere(Math.abs(x), y, z, hand.x, hand.y, hand.z, 0.19)

  function paleDist(x: number, y: number, z: number) {
    const ax = Math.abs(x)
    let d = handDist(x, y, z)
    // 다리와 발가락
    let foot = ellipsoid(ax, y, z, 0.46, -0.94 + dimensions.leg / 2, 0.06, 0.37 - dimensions.leg * 0.08, 0.29 + dimensions.leg / 2, 0.37)
    for (const k of [-1, 0, 1]) foot = melt(foot, sphere(ax, y, z, 0.46 + k * 0.21, -1.05, 0.35 - Math.abs(k) * 0.04, 0.155), 0.1)
    d = Math.min(d, foot)
    return Math.min(d, tailDist(x, y, z))
  }

  function tailDist(x: number, y: number, z: number) {
    let tail = Infinity
    for (const b of TAIL_BEADS) tail = melt(tail, sphere(x, y, z, b[0], b[1], b[2], b[3]), 0.12)
    return tail
  }

  function dist(x: number, y: number, z: number) {
    const head = headDist(x, y, z)
    const torso = torsoDist(x, y, z)
    const arm = armDist(x, y, z)
    const pale = paleDist(x, y, z)
    // 목은 살짝만, 팔과 다리와 꼬리는 넉넉하게 녹인다
    let d = melt(torso, arm, 0.4)
    d = melt(d, pale, 0.18)
    return melt(d, head, 0.16)
  }

  // ───────── 겉면 위의 점 찾기 ─────────

  function surfaceAlong(f: (x: number, y: number, z: number) => number, c: [number, number, number], lon: number, lat: number) {
    const dx = Math.cos(lat) * Math.sin(lon)
    const dy = Math.sin(lat)
    const dz = Math.cos(lat) * Math.cos(lon)
    let lo = 0.2
    let hi = 0.2
    while (hi < 3 && f(c[0] + dx * hi, c[1] + dy * hi, c[2] + dz * hi) < 0) {
      lo = hi
      hi += 0.05
    }
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2
      if (f(c[0] + dx * mid, c[1] + dy * mid, c[2] + dz * mid) < 0) lo = mid
      else hi = mid
    }
    const r = (lo + hi) / 2
    return new THREE.Vector3(dx * r, dy * r, dz * r)
  }

  /** 머리 중심에서 (lon, lat) 방향으로 나갔을 때 만나는 머리 겉면. 머리 중심 기준 좌표 */
  const headSurface = (lon: number, lat: number) => surfaceAlong(headDist, HEAD, lon, lat)
  /** 몸통 중심에서 (lon, lat) 방향으로 나갔을 때 만나는 몸통 겉면에 grow를 곱한 점. 몸통 중심 기준 좌표 */
  const torsoSurface = (lon: number, lat: number, grow = 1) => surfaceAlong(torsoDist, TORSO, lon, lat).multiplyScalar(grow)

  // ───────── 겉면을 메시로 뽑기 (surface nets) ─────────

  const CELL = 0.04
  /** 이 높이 위는 머리로 칠한다 (턱 밑과 몸이 만나는 높이) */
  const NECK_Y = stage === 3 ? 0.46 : HEAD[1] - 0.96 * dimensions.head
  const MIN: [number, number, number] = [-1.6, -1.36, stage === 3 ? -1.72 : -1.3 * dimensions.tail - 0.42]
  const MAX: [number, number, number] = stage === 3 ? [2, 2.56, 1.28] : [Math.max(1.6, 1.62 * dimensions.tail + 0.38), HEAD[1] + dimensions.head + 0.14, 1.28]

  /**
   * 부분별 메시 재료. 겉면은 하나로 이어져 있고, 색을 달리 칠하려고 부분별로 나눠 담았을 뿐이다.
   * 법선은 거리 함수에서 바로 구해서 부분 사이에 이음매가 보이지 않는다.
   * uv는 그 부분의 중심에서 본 방향(lon, lat)이다.
   */
  function buildSoftBody(): Record<SoftPart, THREE.BufferGeometry> {
    const nx = Math.ceil((MAX[0] - MIN[0]) / CELL) + 1
    const ny = Math.ceil((MAX[1] - MIN[1]) / CELL) + 1
    const nz = Math.ceil((MAX[2] - MIN[2]) / CELL) + 1
    const at = (i: number, j: number, k: number) => i + nx * (j + ny * k)

    const field = new Float32Array(nx * ny * nz)
    for (let k = 0; k < nz; k++)
      for (let j = 0; j < ny; j++)
        for (let i = 0; i < nx; i++) field[at(i, j, k)] = dist(MIN[0] + i * CELL, MIN[1] + j * CELL, MIN[2] + k * CELL)

    // 겉면이 지나가는 칸마다 점 하나
    const cellVertex = new Int32Array(nx * ny * nz).fill(-1)
    const verts: number[] = []
    const corners = [
      [0, 0, 0],
      [1, 0, 0],
      [0, 1, 0],
      [1, 1, 0],
      [0, 0, 1],
      [1, 0, 1],
      [0, 1, 1],
      [1, 1, 1],
    ]
    const edges = [
      [0, 1],
      [2, 3],
      [4, 5],
      [6, 7],
      [0, 2],
      [1, 3],
      [4, 6],
      [5, 7],
      [0, 4],
      [1, 5],
      [2, 6],
      [3, 7],
    ]
    const v = new Float32Array(8)
    for (let k = 0; k < nz - 1; k++)
      for (let j = 0; j < ny - 1; j++)
        for (let i = 0; i < nx - 1; i++) {
          let inside = 0
          for (let c = 0; c < 8; c++) {
            v[c] = field[at(i + corners[c][0], j + corners[c][1], k + corners[c][2])]
            if (v[c] < 0) inside++
          }
          if (inside === 0 || inside === 8) continue
          let sx = 0
          let sy = 0
          let sz = 0
          let n = 0
          for (const [a, b] of edges) {
            if (v[a] < 0 === v[b] < 0) continue
            const t = v[a] / (v[a] - v[b])
            sx += corners[a][0] + (corners[b][0] - corners[a][0]) * t
            sy += corners[a][1] + (corners[b][1] - corners[a][1]) * t
            sz += corners[a][2] + (corners[b][2] - corners[a][2]) * t
            n++
          }
          cellVertex[at(i, j, k)] = verts.length / 3
          verts.push(MIN[0] + (i + sx / n) * CELL, MIN[1] + (j + sy / n) * CELL, MIN[2] + (k + sz / n) * CELL)
        }

    // 점을 겉면에 정확히 올리고 법선을 구한다
    const count = verts.length / 3
    const normals = new Float32Array(count * 3)
    const E = 0.004
    const grad = (x: number, y: number, z: number, out: number[]) => {
      out[0] = dist(x + E, y, z) - dist(x - E, y, z)
      out[1] = dist(x, y + E, z) - dist(x, y - E, z)
      out[2] = dist(x, y, z + E) - dist(x, y, z - E)
      const len = Math.hypot(out[0], out[1], out[2]) || 1
      out[0] /= len
      out[1] /= len
      out[2] /= len
    }
    const g = [0, 0, 0]
    for (let i = 0; i < count; i++) {
      for (let step = 0; step < 2; step++) {
        grad(verts[i * 3], verts[i * 3 + 1], verts[i * 3 + 2], g)
        const d = dist(verts[i * 3], verts[i * 3 + 1], verts[i * 3 + 2])
        verts[i * 3] -= g[0] * d
        verts[i * 3 + 1] -= g[1] * d
        verts[i * 3 + 2] -= g[2] * d
      }
      grad(verts[i * 3], verts[i * 3 + 1], verts[i * 3 + 2], g)
      normals[i * 3] = g[0]
      normals[i * 3 + 1] = g[1]
      normals[i * 3 + 2] = g[2]
    }

    // 겉면을 가로지르는 격자 모서리마다 사각형 하나
    const out: Record<SoftPart, { pos: number[]; nor: number[]; uv: number[] }> = {
      head: { pos: [], nor: [], uv: [] },
      torso: { pos: [], nor: [], uv: [] },
      arm: { pos: [], nor: [], uv: [] },
      pale: { pos: [], nor: [], uv: [] },
    }
    const centers: Record<SoftPart, [number, number, number]> = { head: HEAD, torso: TORSO, arm: TORSO, pale: TORSO }
    // Keep the existing jacket artwork at its front-facing height while allowing
    // the underlying torso to blend into limbs. The hem must not climb each leg.
    const bodyRows = Array.from({ length: 129 }, (_, i) => {
      const lat = -Math.PI / 2 + Math.PI * i / 128
      return { lat, y: torsoSurface(0, lat).y + TORSO[1] }
    })
    const bodyLatitude = (y: number) => {
      let lo = 0, hi = bodyRows.length - 1
      while (hi - lo > 1) {
        const mid = (lo + hi) >> 1
        if (bodyRows[mid].y < y) lo = mid
        else hi = mid
      }
      const a = bodyRows[lo], b = bodyRows[hi]
      return THREE.MathUtils.lerp(a.lat, b.lat, THREE.MathUtils.clamp((y - a.y) / (b.y - a.y), 0, 1))
    }

    type Vertex = { p: THREE.Vector3; n: THREE.Vector3; sleeve: number; tail: number }
    const vertices: Vertex[] = Array.from({ length: count }, (_, i) => {
      const p = new THREE.Vector3().fromArray(verts, i * 3)
      return {
        p,
        n: new THREE.Vector3().fromArray(normals, i * 3),
        sleeve: Math.min(armDist(p.x, p.y, p.z), handDist(p.x, p.y, p.z)) - torsoDist(p.x, p.y, p.z) - 0.07,
        tail: stage === 3 ? p.z + 0.9 : tailDist(p.x, p.y, p.z) - torsoDist(p.x, p.y, p.z),
      }
    })

    // Cut colour regions *inside* triangles. Assigning a whole voxel quad to a
    // material produces stair steps, even when the underlying surface is smooth.
    // Intersections share interpolated positions and normals on both sides.
    const split = (poly: Vertex[], field: (v: Vertex) => number): [Vertex[], Vertex[]] => {
      const positive: Vertex[] = [], negative: Vertex[] = []
      for (let i = 0; i < poly.length; i++) {
        const a = poly[i], b = poly[(i + 1) % poly.length]
        const fa = field(a), fb = field(b)
        ;(fa >= 0 ? positive : negative).push(a)
        if ((fa >= 0) !== (fb >= 0)) {
          const t = fa / (fa - fb)
          const v = { p: a.p.clone().lerp(b.p, t), n: a.n.clone().lerp(b.n, t).normalize(), sleeve: THREE.MathUtils.lerp(a.sleeve, b.sleeve, t), tail: THREE.MathUtils.lerp(a.tail, b.tail, t) }
          positive.push(v)
          negative.push(v)
        }
      }
      return [positive, negative]
    }

    const triangle = (a: Vertex, b: Vertex, c: Vertex, name: SoftPart) => {
      const o = out[name]
      const center = centers[name]
      const us: number[] = []
      for (const vertex of [a, b, c]) {
        const { x, y, z } = vertex.p
        o.pos.push(x, y, z)
        o.nor.push(vertex.n.x, vertex.n.y, vertex.n.z)
        const dx = x - center[0]
        const dy = y - center[1]
        const dz = z - center[2]
        us.push(0.25 + Math.atan2(dx, dz) / (Math.PI * 2))
        const lat = name === "torso" ? bodyLatitude(y) : Math.asin(dy / (Math.hypot(dx, dy, dz) || 1))
        o.uv.push(0, 0.5 + lat / Math.PI)
      }
      // 뒤쪽 이음매를 넘는 삼각형은 u를 한 바퀴 올려 그림이 번지지 않게 한다
      if (Math.max(...us) - Math.min(...us) > 0.5) for (let i = 0; i < 3; i++) if (us[i] < 0.5) us[i] += 1
      for (let i = 0; i < 3; i++) o.uv[o.uv.length - 6 + i * 2] = us[i]
    }

    const emit = (poly: Vertex[], name: SoftPart) => {
      for (let i = 1; i < poly.length - 1; i++) triangle(poly[0], poly[i], poly[i + 1], name)
    }
    const colourTriangle = (a: number, b: number, c: number) => {
      // Use the same cuts on both sides of three-way material junctions.
      let polys = [[vertices[a], vertices[b], vertices[c]]]
      const legCut = -0.9 + dimensions.leg
      const wrist = armPoint(0, -0.38, 0).y
      const fields: ((v: Vertex) => number)[] = [v => v.p.y - NECK_Y, v => v.p.y - legCut, v => v.tail, v => v.sleeve, v => v.p.y - wrist]
      for (const field of fields) polys = polys.flatMap(poly => split(poly, field).filter(p => p.length >= 3))
      for (const poly of polys) {
        const center = new THREE.Vector3()
        let sleeve = 0, tail = 0
        for (const v of poly) { center.add(v.p); sleeve += v.sleeve; tail += v.tail }
        center.divideScalar(poly.length)
        const name: SoftPart = center.y > NECK_Y ? "head"
          : center.y < legCut || tail < 0 ? "pale"
          : sleeve < 0 ? (center.y < wrist ? "pale" : "arm") : "torso"
        emit(poly, name)
      }
    }

    const quad = (a: number, b: number, c: number, d: number, flip: boolean) => {
      if (a < 0 || b < 0 || c < 0 || d < 0) return
      if (flip) {
        colourTriangle(a, c, b)
        colourTriangle(a, d, c)
      } else {
        colourTriangle(a, b, c)
        colourTriangle(a, c, d)
      }
    }

    for (let k = 1; k < nz - 1; k++)
      for (let j = 1; j < ny - 1; j++)
        for (let i = 1; i < nx - 1; i++) {
          const here = field[at(i, j, k)] < 0
          const hx = field[at(i + 1, j, k)] < 0
          const hy = field[at(i, j + 1, k)] < 0
          const hz = field[at(i, j, k + 1)] < 0
          if (here === hx && here === hy && here === hz) continue
          if (here !== hx)
            quad(cellVertex[at(i, j - 1, k - 1)], cellVertex[at(i, j, k - 1)], cellVertex[at(i, j, k)], cellVertex[at(i, j - 1, k)], !here)
          if (here !== hy)
            quad(cellVertex[at(i - 1, j, k - 1)], cellVertex[at(i - 1, j, k)], cellVertex[at(i, j, k)], cellVertex[at(i, j, k - 1)], !here)
          if (here !== hz)
            quad(cellVertex[at(i - 1, j - 1, k)], cellVertex[at(i, j - 1, k)], cellVertex[at(i, j, k)], cellVertex[at(i - 1, j, k)], !here)
        }

    const make = (o: { pos: number[]; nor: number[]; uv: number[] }) => {
      const geo = new THREE.BufferGeometry()
      geo.setAttribute("position", new THREE.Float32BufferAttribute(o.pos, 3))
      geo.setAttribute("normal", new THREE.Float32BufferAttribute(o.nor, 3))
      geo.setAttribute("uv", new THREE.Float32BufferAttribute(o.uv, 2))
      return geo
    }
    return { head: make(out.head), torso: make(out.torso), arm: make(out.arm), pale: make(out.pale) }
  }

  return { dimensions, HEAD, TORSO, bodyPoint, armPoint, headSurface, torsoSurface, tailCurve, tailR, buildSoftBody }
}

export type SoftPart = "head" | "torso" | "arm" | "pale"
export type SoftShape = ReturnType<typeof createSoftShape>
