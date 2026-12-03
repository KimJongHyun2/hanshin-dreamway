// 쿠오 알. 먹이 2개를 먹으면 부화해 아기 쿠오가 된다.
// 동글동글한 보라색 알에 진보라 점박이, 꼭대기에 쿠오 뿔이 살짝 비친다. 바닥(원점)에 서 있다.
// 깨질 때 쓰려고 윗껍질(top)과 아랫껍질(bottom)을 따로 둔다. 갈라지는 곳은 지그재그 이빨로 꾸민다.

import * as THREE from "three"

export type KuoEgg = {
  root: THREE.Group
  top: THREE.Group
  bottom: THREE.Group
  /** 갈라지는 곳의 지그재그 이빨. 평소엔 숨겨 두고 깨질 때만 보인다 */
  teeth: THREE.Group
  /** 깨진 껍질을 처음 자리로 */
  reset: () => void
  dispose: () => void
}

/** 알 높이와 가장 넓은 곳의 반지름 */
export const EGG_HEIGHT = 1.42
const R = 0.67
/** 껍질이 갈라지는 높이 (0~1) */
const SPLIT = 0.56

/** 높이 t(0~1)에서의 반지름. 아래가 통통하고 위로 갈수록 좁아지는 알 모양 */
const radiusAt = (t: number) => Math.sin(Math.acos(1 - 2 * t)) * R * (1 - 0.18 * t)

export function buildEgg(): KuoEgg {
  const root = new THREE.Group()
  const top = new THREE.Group()
  const bottom = new THREE.Group()
  root.add(top, bottom)
  const geometries: THREE.BufferGeometry[] = []
  const materials: THREE.Material[] = []
  const add = <T extends THREE.BufferGeometry>(g: T) => (geometries.push(g), g)
  const mat = (color: number, roughness = 0.5) => {
    const m = new THREE.MeshPhysicalMaterial({ color, roughness, metalness: 0, clearcoat: 0.4, clearcoatRoughness: 0.35, side: THREE.DoubleSide })
    materials.push(m)
    return m
  }
  const shellMat = mat(0xc4b0f2)

  // 옆모습을 돌려 껍질 반쪽씩 만든다
  const lathe = (from: number, to: number) => {
    const points: THREE.Vector2[] = []
    for (let i = 0; i <= 24; i++) {
      const t = from + ((to - from) * i) / 24
      points.push(new THREE.Vector2(Math.max(radiusAt(t), 0.0001), t * EGG_HEIGHT))
    }
    return new THREE.Mesh(add(new THREE.LatheGeometry(points, 56)), shellMat)
  }
  bottom.add(lathe(0, SPLIT))
  top.add(lathe(SPLIT, 1))

  // 갈라지는 곳의 지그재그 이빨 (아랫껍질 위로 솟는다)
  const splitY = SPLIT * EGG_HEIGHT
  const splitR = radiusAt(SPLIT)
  const TEETH = 14
  const teeth = new THREE.Group()
  teeth.visible = false
  bottom.add(teeth)
  for (let i = 0; i < TEETH; i++) {
    const a = (i / TEETH) * Math.PI * 2
    const tooth = new THREE.Mesh(add(new THREE.ConeGeometry(0.075, 0.13, 4)), shellMat)
    tooth.scale.set(1, 1, 0.35)
    tooth.position.set(Math.sin(a) * splitR * 0.99, splitY + 0.05, Math.cos(a) * splitR * 0.99)
    tooth.rotation.y = a
    teeth.add(tooth)
  }

  // 겉면의 한 점 (높이 t 0~1, 둘레 각 a)과 바깥 방향
  const surface = (t: number, a: number) => {
    const r = radiusAt(t)
    return { pos: new THREE.Vector3(Math.sin(a) * r, t * EGG_HEIGHT, Math.cos(a) * r), normal: new THREE.Vector3(Math.sin(a), 0.6 - t * 1.2, Math.cos(a)).normalize() }
  }

  // 진보라 점박이
  const spot = mat(0x8a68d6, 0.55)
  const spots: [number, number, number][] = [
    [0.25, 0.3, 0.15], [0.42, -0.6, 0.12], [0.38, 1.3, 0.13], [0.3, 2.3, 0.1], [0.45, 3.1, 0.14], [0.28, 4.2, 0.11], [0.4, 5.2, 0.12],
    [0.72, 0.9, 0.12], [0.8, 2.6, 0.1], [0.7, 4.0, 0.13], [0.86, 5.6, 0.09], [0.66, -0.2, 0.1],
  ]
  for (const [t, a, s] of spots) {
    const { pos, normal } = surface(t, a)
    const dot = new THREE.Mesh(add(new THREE.SphereGeometry(s, 20, 12)), spot)
    dot.scale.set(1, 1, 0.2)
    dot.position.copy(pos).addScaledVector(normal, -0.004)
    dot.lookAt(pos.clone().add(normal))
    ;(t < SPLIT ? bottom : top).add(dot)
  }

  // 꼭대기에 살짝 비치는 쿠오 뿔
  const crest = new THREE.Mesh(add(new THREE.ConeGeometry(0.1, 0.18, 20)), mat(0x5b3fa6))
  crest.position.y = EGG_HEIGHT + 0.05
  top.add(crest)

  // 반짝이
  const shineMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 })
  materials.push(shineMat)
  const shine = new THREE.Mesh(add(new THREE.SphereGeometry(0.09, 16, 10)), shineMat)
  shine.scale.set(0.7, 1.3, 0.3)
  const s = surface(0.7, -0.6)
  shine.position.copy(s.pos).addScaledVector(s.normal, 0.01)
  shine.lookAt(s.pos.clone().add(s.normal))
  top.add(shine)

  return {
    root,
    top,
    bottom,
    teeth,
    reset: () => {
      teeth.visible = false
      for (const g of [top, bottom]) {
        g.position.set(0, 0, 0)
        g.rotation.set(0, 0, 0)
        g.scale.setScalar(1)
        g.visible = true
      }
    },
    dispose: () => {
      for (const g of geometries) g.dispose()
      for (const m of materials) m.dispose()
    },
  }
}
