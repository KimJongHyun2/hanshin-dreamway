// 한신대학교 마스코트 쿠오의 3D 모형.
// 학교의 정식 3D 파일이 아니라, 공개된 인형탈 사진과 공식 캐릭터 그림을 보고 재현한 것입니다.
// 정식 파일(glb)을 받으면 buildKuo만 바꾸면 됩니다.
//
// 만드는 법: 머리·몸·꼬리를 각각 직접 빚은 메시로 만든다. 색(보라/흰 경계, 홍조, 과잠 무늬)만 겉면에 칠하고,
// 턱과 볼, 눈, 콧구멍, 눈썹, 입 선, 송곳니, 돌기는 모두 입체로 올린다.
//
// 쿠오의 생김새 (인형탈 정면·후면 사진 기준)
//  · 키의 절반이 넘는 큰 머리. 연보라 돔 아래에 흰 턱·볼 덩어리가 머리를 한 바퀴 두르고 돔보다 바깥으로 나온다
//  · 흰색 경계: 양옆은 눈보다 조금 아래의 수평선, 가운데는 입까지 내려온다. 눈과 콧구멍은 보라색 위
//  · 눈 위에 갈매기 모양 눈썹(가운데가 내려옴), 세로로 긴 검은 눈, 가운데 모인 콧구멍 두 점
//  · 보라색 윗입술 아랫단이 곧 입 선(가운데 ω). 입 양 끝에서 흰 송곳니가 아래로 내려온다
//  · 볼 바깥쪽에 옅은 분홍 홍조, 이마에 학교 마크
//  · 꼭대기에 큰 보라 뿔, 뒤통수부터 꼬리까지 둥글납작한 보라 돌기가 점점 작아지며 이어진다
//  · 머리보다 조금 좁은 통통한 몸, 짧은 팔, 발가락 세 개짜리 뭉툭한 흰 발, 굵게 시작해 바닥으로 휘는 꼬리

import * as THREE from "three"
import { buildGoods } from "./kuoGoods"
import { rigKuo } from "./kuoRig"

import { createSoftShape, type GrowthStage } from "./kuoSoft"

const HEX = {
  skin: "#cfc7ea",
  dark: "#4a2a8c",
  darkLine: "#2c1a5c",
}
const C = { skin: 0xcfc7ea, pale: 0xf1edfa, dark: 0x4a2a8c, ink: 0x1f1a2e, white: 0xffffff, red: 0xe5484d, gold: 0xf5b400 }

/** 무광의 부드러운 천. 가장자리에 보송한 빛이 살짝 돈다 */
const cloth = { roughness: 1, metalness: 0, sheen: 0.25, sheenRoughness: 0.9, sheenColor: new THREE.Color(0xffffff) }
const mat = (color: number, roughness = 0.7) => new THREE.MeshStandardMaterial({ color, roughness, metalness: 0 })
const plush = (color: number) => new THREE.MeshPhysicalMaterial({ color, ...cloth })

type V3 = [number, number, number]

const smooth = (a: number, b: number, x: number) => {
  const t = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}
const bump = (lon: number, lat: number, atLon: number, atLat: number, wLon: number, wLat: number) =>
  Math.exp(-(((lon - atLon) / wLon) ** 2) - ((lat - atLat) / wLat) ** 2)
/** 방향: lon은 앞이 0이고 보는 사람 오른쪽이 +, lat은 위가 + (라디안) */
const dir = (lon: number, lat: number) => new THREE.Vector3(Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon))

function ball(r: number, color: number, pos: V3, scale: V3 = [1, 1, 1]) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 24), mat(color))
  m.position.set(...pos)
  m.scale.set(...scale)
  return m
}

/** 위는 평평하고 아래가 둥근 이빨 모양. 윗변 가운데가 원점이고 아래로 내려온다 */
function toothShape(halfWidth: number, length: number) {
  const s = new THREE.Shape()
  s.moveTo(-halfWidth, 0)
  s.lineTo(-halfWidth, -length * 0.45)
  s.quadraticCurveTo(-halfWidth * 0.9, -length, 0, -length)
  s.quadraticCurveTo(halfWidth * 0.9, -length, halfWidth, -length * 0.45)
  s.lineTo(halfWidth, 0)
  s.closePath()
  return s
}

/** 밑이 둥글고 끝이 뭉툭한 돌기. 축은 +z. point가 클수록 끝이 뾰족하다 */
function knob(r: number, h: number, color: number, point = 0) {
  const pts: THREE.Vector2[] = []
  for (let i = 0; i <= 24; i++) {
    const a = i / 24
    const dome = Math.sqrt(1 - a * a)
    const cone = 1 - a ** 1.5
    pts.push(new THREE.Vector2(Math.max(0.0001, r * (dome * (1 - point) + cone * point)), h * a))
  }
  const geo = new THREE.LatheGeometry(pts, 40)
  geo.rotateX(Math.PI / 2)
  return new THREE.Mesh(geo, mat(color))
}

// ───────── 겉면에 색 칠하기 ─────────

const TEX_W = 2048
const TEX_H = 1024
const px = (lon: number) => (0.25 + lon / (Math.PI * 2)) * TEX_W
const py = (lat: number) => (0.5 - lat / Math.PI) * TEX_H
const sx = (lon: number) => (lon / (Math.PI * 2)) * TEX_W
const sy = (lat: number) => (lat / Math.PI) * TEX_H

function paint(base: string, draw: (g: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas")
  canvas.width = TEX_W
  canvas.height = TEX_H
  const g = canvas.getContext("2d")!
  g.fillStyle = base
  g.fillRect(0, 0, TEX_W, TEX_H)
  g.lineCap = "round"
  g.lineJoin = "round"
  draw(g)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  tex.wrapS = THREE.RepeatWrapping
  return new THREE.MeshPhysicalMaterial({ map: tex, ...cloth })
}

const oval = (g: CanvasRenderingContext2D, lon: number, lat: number, rLon: number, rLat: number) => {
  g.beginPath()
  g.ellipse(px(lon), py(lat), sx(rLon), sy(rLat), 0, 0, Math.PI * 2)
  g.fill()
}

/** 육각 상자 모양의 마크 자리 (정식 학교 마크가 아니다) */
function markAt(g: CanvasRenderingContext2D, cx: number, cy: number, r: number, width: number) {
  g.strokeStyle = "#ffffff"
  g.lineWidth = width
  g.beginPath()
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 - Math.PI / 2
    if (i === 0) g.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r)
    else g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r)
  }
  g.closePath()
  for (const i of [1, 3, 5]) {
    const a = (i / 6) * Math.PI * 2 - Math.PI / 2
    g.moveTo(cx, cy)
    g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r)
  }
  // 상자 위로 뻗은 두 팔
  for (const s of [-1, 1]) {
    g.moveTo(cx + s * r * 0.87, cy - r * 0.5)
    g.lineTo(cx + s * r * 1.5, cy - r * 1.05)
  }
  g.stroke()
}

// ───────── 머리 ─────────

const SIDE_LINE = -0.26 // 양옆: 보라 돔과 흰 볼이 만나는 높이
const MOUTH_LINE = -0.4 // 가운데: 입 높이
const FANG_LON = 0.3

/** 보라색과 흰색이 만나는 선의 높이. 가운데는 입(ω)까지 내려오고 양옆과 뒤는 수평이다 */
function faceLine(lon: number) {
  const a = Math.abs(lon)
  const mouth = MOUTH_LINE - (a < 0.24 ? 0.035 * Math.abs(Math.sin((Math.PI * a) / 0.24)) : 0)
  return THREE.MathUtils.lerp(mouth, SIDE_LINE, smooth(0.36, 0.52, a))
}


function paintHead() {
  return paint(HEX.skin, (g) => {
    // 흰 턱과 볼: 선 아래 전부, 뒤통수까지 한 바퀴
    g.fillStyle = "#ffffff"
    g.beginPath()
    g.moveTo(0, TEX_H)
    for (let x = 0; x <= TEX_W; x += 2) {
      let lon = (x / TEX_W - 0.25) * Math.PI * 2
      if (lon > Math.PI) lon -= Math.PI * 2
      g.lineTo(x, py(faceLine(lon)))
    }
    g.lineTo(TEX_W, TEX_H)
    g.closePath()
    g.fill()

    // 볼의 홍조: 가장자리가 흐린 옅은 분홍
    for (const side of [-1, 1]) {
      g.save()
      g.translate(px(side * 0.8), py(-0.52))
      g.scale(1, 0.62)
      const blush = g.createRadialGradient(0, 0, 0, 0, 0, sx(0.21))
      blush.addColorStop(0, "rgba(246, 190, 208, 0.95)")
      blush.addColorStop(0.65, "rgba(246, 190, 208, 0.6)")
      blush.addColorStop(1, "rgba(246, 190, 208, 0)")
      g.fillStyle = blush
      g.beginPath()
      g.arc(0, 0, sx(0.21), 0, Math.PI * 2)
      g.fill()
      g.restore()
    }

    // 이마의 학교 마크 자리
    markAt(g, px(0), py(0.72), sy(0.085), 7)
  })
}

// ───────── 몸 ─────────

function paintBody() {
  return paint(HEX.skin, (g) => {
    g.fillStyle = "#ffffff"
    oval(g, 0, -0.18, 0.72, 0.62)
  })
}

/** 과잠: 보라 몸판, 검은 여밈선과 단추 셋, 가슴의 H, 줄무늬 깃과 밑단, 등의 대학 로고 자리 */
function paintJacket(hemLat: number) {
  return paint(HEX.dark, (g) => {
    // The jacket uses the body's surface and UVs; below the hem stays skin.
    g.fillStyle = HEX.skin
    g.fillRect(0, py(hemLat), TEX_W, TEX_H - py(hemLat))
    // 밑단: 흰 바탕에 어두운 줄
    const hemTop = hemLat + 0.2
    g.fillStyle = "#ffffff"
    g.fillRect(0, py(hemTop), TEX_W, sy(0.2) + 2)
    g.fillStyle = HEX.darkLine
    for (const k of [0.045, 0.1, 0.155]) g.fillRect(0, py(hemTop - k), TEX_W, sy(0.022))

    // 깃: V자로 내려오는 줄무늬 띠, 그 안쪽은 목(연보라)
    const vTip = 0.5
    g.fillStyle = HEX.skin
    g.beginPath()
    g.moveTo(px(-0.75), py(1.2))
    g.lineTo(px(0), py(vTip + 0.06))
    g.lineTo(px(0.75), py(1.2))
    g.closePath()
    g.fill()
    for (const side of [-1, 1]) {
      const band = (width: number, color: string, shift: number) => {
        g.lineWidth = sy(width)
        g.strokeStyle = color
        g.beginPath()
        g.moveTo(px(side * 0.8), py(1.2 + shift))
        g.lineTo(px(0), py(vTip + shift))
        g.stroke()
      }
      g.lineCap = "butt"
      band(0.16, "#ffffff", 0)
      for (const s of [-0.045, 0, 0.045]) band(0.018, HEX.darkLine, s)
      g.lineCap = "round"
    }

    // 여밈선과 단추
    g.strokeStyle = HEX.darkLine
    g.lineWidth = 9
    g.beginPath()
    g.moveTo(px(0), py(vTip - 0.06))
    g.lineTo(px(0), py(hemTop))
    g.stroke()
    for (const lat of [0.22, -0.06, -0.34]) {
      g.fillStyle = "#ffffff"
      oval(g, 0, lat, 0.048, 0.048)
      g.fillStyle = HEX.darkLine
      oval(g, 0, lat, 0.018, 0.018)
    }

    // 가슴의 H (입은 쪽에서 왼쪽 가슴 = 보는 사람 오른쪽)
    {
      const cx = px(0.52)
      const cy = py(0.14)
      const w = sx(0.27)
      const h = sy(0.34)
      const t = w * 0.27
      const serif = t * 0.35
      g.fillStyle = "#ffffff"
      for (const s of [-1, 1]) {
        g.fillRect(cx + s * (w / 2 - t / 2) - t / 2, cy - h / 2, t, h)
        g.fillRect(cx + s * (w / 2 - t / 2) - t / 2 - serif, cy - h / 2, t + serif * 2, t * 0.38)
        g.fillRect(cx + s * (w / 2 - t / 2) - t / 2 - serif, cy + h / 2 - t * 0.38, t + serif * 2, t * 0.38)
      }
      g.fillRect(cx - w / 2 + t / 2, cy - t * 0.38, w - t, t * 0.76)
    }

    // 등의 대학 로고 자리: 둥글게 두른 글자와 마크 (정식 로고가 아니다)
    {
      const cx = px(Math.PI)
      const cy = py(-0.02)
      const R = sy(0.4)
      g.fillStyle = "#ffffff"
      g.font = `700 ${Math.round(R * 0.26)}px sans-serif`
      g.textAlign = "center"
      g.textBaseline = "middle"
      const text = "HANSHIN UNIVERSITY"
      const span = Math.PI * 1.05
      for (let i = 0; i < text.length; i++) {
        const a = -Math.PI / 2 - span / 2 + (span * i) / (text.length - 1)
        g.save()
        g.translate(cx + Math.cos(a) * R, cy + Math.sin(a) * R)
        g.rotate(a + Math.PI / 2)
        g.fillText(text[i], 0, 0)
        g.restore()
      }
      markAt(g, cx, cy + R * 0.12, R * 0.34, 9)
      // 아래쪽 월계수 자리
      g.lineWidth = 8
      g.beginPath()
      g.arc(cx, cy, R * 0.98, Math.PI * 0.18, Math.PI * 0.82)
      g.stroke()
    }
  })
}

/** 산타 옷·후드티의 몸판. 털, 벨트, 주머니 같은 입체는 kuoGoods.ts에 있다 */
function paintTop(base: string, hemLat: number) {
  const material = paint(base, (g) => {
    g.fillStyle = HEX.skin
    g.fillRect(0, py(hemLat), TEX_W, TEX_H - py(hemLat))
  })
  material.sheen = 0.15
  return material
}

// ───────── 메시 빚기 ─────────

/** 꾸미기 칸. 칸마다 하나만 입는다. theme은 입는 것이 아니라 고른 맵(배경)이다 (같이 저장하려고 여기에 둔다) */
export type KuoWear = { head?: string; face?: string; neck?: string; body?: string; back?: string; theme?: string; name?: string; size?: string }

export type KuoModel = {
  root: THREE.Group
  setWear: (wear: KuoWear) => void
  /** 날개 같은 꾸미기 움직임 */
  update: (time: number, animate: boolean) => void
  rig: ReturnType<typeof rigKuo>
  dispose: () => void
}

export function buildKuo(clay = false, stage: GrowthStage = 1): KuoModel {
  const shape = createSoftShape(stage)
  const { HEAD, TORSO, dimensions: d, bodyPoint, armPoint, buildSoftBody, headSurface: headPoint, tailCurve, tailR, torsoSurface } = shape
  const root = new THREE.Group()

  // ── 머리
  const head = new THREE.Group()
  head.position.set(...HEAD)
  root.add(head)
  const expression = new THREE.Group()
  expression.name = "kuo-expression"
  expression.visible = !clay
  head.add(expression)

  // ── 말랑한 몸: 머리·몸통·팔·손·다리·꼬리가 하나로 이어진 겉면. 색만 부분별로 다르게 칠한다
  const soft = buildSoftBody()
  const armMat = plush(C.skin)
  const skinHead = new THREE.SkinnedMesh(soft.head, paintHead())
  root.add(skinHead)
  const bodyMaterial = paintBody()
  const torso = new THREE.SkinnedMesh(soft.torso, bodyMaterial)
  root.add(torso)
  const skinArms = new THREE.SkinnedMesh(soft.arm, armMat)
  const skinPale = new THREE.SkinnedMesh(soft.pale, plush(C.pale))
  root.add(skinArms, skinPale)

  const lifted = (lon: number, lat: number, lift: number) => {
    const p = headPoint(lon, lat)
    return p.add(p.clone().normalize().multiplyScalar(lift))
  }
  /** 머리 겉면에 붙인다. 물체의 +z가 바깥을, +y가 위를 향한다 */
  const stick = (m: THREE.Object3D, lon: number, lat: number, lift = 0, parent = head) => {
    const e = 0.004
    const right = headPoint(lon + e, lat).sub(headPoint(lon - e, lat)).normalize()
    const up = headPoint(lon, lat + e).sub(headPoint(lon, lat - e)).normalize()
    const out = new THREE.Vector3().crossVectors(right, up).normalize()
    const realUp = new THREE.Vector3().crossVectors(out, right).normalize()
    m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(right, realUp, out))
    m.position.copy(headPoint(lon, lat)).addScaledVector(out, lift)
    parent.add(m)
    return m
  }
  /** 머리 겉면을 따라가는 검은 선 */
  const line = (latOf: (lon: number) => number, from: number, to: number, thick = 0.017) => {
    const pts: THREE.Vector3[] = []
    for (let i = 0; i <= 60; i++) {
      const lon = from + ((to - from) * i) / 60
      pts.push(lifted(lon, latOf(lon), 0.004))
    }
    expression.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, thick, 10), mat(C.ink, 0.5)))
    for (const p of [pts[0], pts[pts.length - 1]]) expression.add(ball(thick, C.ink, [p.x, p.y, p.z]))
  }

  // 눈썹: 눈 위에 뜬 갈매기 모양. 가운데가 내려온다
  line((lon) => 0.085 + 0.05 * Math.sin((Math.PI * Math.abs(lon)) / 0.21) ** 0.8, -0.21, 0.21, 0.016)
  // 입: 보라색 윗입술의 아랫단 (가운데 ω), 양옆으로는 볼 윗선까지 이어진다
  line(faceLine, -0.36, 0.36)
  for (const side of [-1, 1]) {
    line(faceLine, side * 0.53, side * 0.97)
    // 눈: 세로로 긴 검은 타원
    stick(ball(1, C.ink, [0, 0, 0], [0.058 * d.eyeX, 0.092 * d.eyeY, 0.014]), side * 0.28, -0.15, 0.004, expression)
    // 콧구멍
    stick(ball(1, C.ink, [0, 0, 0], [0.019, 0.017, 0.008]), side * 0.04, -0.29, 0.003, expression)

    // 송곳니: 입 끝에서 아래로 내려오는 흰 이빨에 검은 테두리. 볼 위에 도톰하게 얹힌다
    const fang = new THREE.Group()
    const tooth = new THREE.Mesh(new THREE.ExtrudeGeometry(toothShape(0.058, 0.15), { depth: 0.012, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.01, bevelSegments: 3 }), mat(C.white, 0.6))
    const edge = new THREE.Mesh(new THREE.ShapeGeometry(toothShape(0.084, 0.18)), new THREE.MeshBasicMaterial({ color: C.ink }))
    edge.position.set(0, 0.006, -0.002)
    fang.add(tooth, edge)
    fang.scale.setScalar(d.fang)
    stick(fang, side * FANG_LON, faceLine(FANG_LON) + 0.012, 0.006, expression)
  }

  // 머리 꼭대기의 큰 뿔과 뒤통수의 둥글납작한 돌기들 (위에서 아래로 점점 작아진다)
  const crest = stick(knob(0.36 * d.crest, 0.38 * d.crest, C.dark, 0.55), Math.PI, 1.38, -0.03)
  const upperCrest = stick(knob(0.33 * d.crest, 0.17 * d.crest, C.dark, 0.25), Math.PI, 0.72, -0.01)
  stick(knob(0.27 * d.crest, 0.15 * d.crest, C.dark, 0.25), Math.PI, 0.16, -0.01)
  stick(knob(0.19 * d.crest, 0.11 * d.crest, C.dark, 0.25), Math.PI, -0.5, -0.01)

  // ── 소매 끝: 흰 띠에 어두운 줄 (과잠을 입었을 때만)
  const cuffs: THREE.Object3D[] = []
  for (const side of [-1, 1]) {
    const cuff = new THREE.Group()
    const jacketCuff = new THREE.Group()
    jacketCuff.name = "jacket-cuff"
    jacketCuff.add(new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.07, 12, 32), mat(C.white, 0.95)))
    for (const dz of [-0.03, 0.03]) {
      const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.012, 8, 32), mat(0x2c1a5c, 0.95))
      stripe.position.z = dz
      jacketCuff.add(stripe)
    }
    cuff.add(jacketCuff)
    cuff.rotation.set(Math.PI / 2, side * 0.28, 0)
    cuff.position.copy(armPoint(side * 1.1, -0.4, 0.07))
    cuff.scale.set(d.width, d.depth, d.armHeight)
    cuffs.push(cuff)
    root.add(cuff)
  }

  // ── 꼬리 위의 보라 돌기
  for (const t of [0.3, 0.5, 0.68, 0.84]) {
    const p = tailCurve.getPointAt(t)
    const along = tailCurve.getTangentAt(t)
    // 꼬리 윗면 방향: 위쪽에서 꼬리 방향 성분을 뺀 것
    const up = new THREE.Vector3(0, 1, 0).addScaledVector(along, -along.y).normalize()
    const r = tailR(t)
    const dot = knob(r * 0.62, r * 0.32, C.dark, 0.25)
    dot.position.copy(p).addScaledVector(up, r * 0.92)
    dot.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), up)
    root.add(dot)
  }
  // 등의 돌기 (과잠을 입으면 옷에 가린다)
  const backDot = knob(0.2, 0.12, C.dark, 0.25)
  backDot.position.copy(torsoSurface(Math.PI, 0.1)).add(new THREE.Vector3(...TORSO))
  backDot.rotation.y = Math.PI
  root.add(backDot)

  // ── 과잠: 같은 연속 표면에 입힌다. 별도 껍데기의 교차선이 생기지 않는다.
  const CUT = 0.75 // 위에서부터 이만큼만 덮는다 (0~1)
  const hemLat = Math.PI / 2 - CUT * Math.PI
  const coat = paintJacket(hemLat)
  // 과잠은 짙은 색이라 보송한 빛을 빼야 색이 뿌옇게 뜨지 않는다
  coat.sheen = 0
  const tops: Record<string, { material: THREE.MeshPhysicalMaterial; arm: number }> = {
    jacket: { material: coat, arm: C.white },
    santasuit: { material: paintTop("#d7263d", hemLat), arm: 0xd7263d },
    hoodie: { material: paintTop("#e8d4b4", hemLat), arm: 0xe8d4b4 },
  }
  torso.userData.alternateMaterials = [bodyMaterial, ...Object.values(tops).map((t) => t.material)]

  // ── 꾸미기: 머리
  const cap = new THREE.Group()
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), mat(C.dark, 0.85))
  dome.scale.set(0.93, 0.5, 0.9)
  cap.add(dome)
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.05, 48), mat(C.dark, 0.85))
  brim.scale.z = 0.8
  brim.position.set(0, 0.03, 0.72)
  brim.rotation.x = 0.2
  cap.add(brim)
  cap.add(ball(0.08, C.white, [0, 0.5, 0]))
  cap.position.set(0, 0.5 * d.head, 0.02 * d.head)
  cap.scale.setScalar(d.head)
  cap.rotation.x = -0.06
  head.add(cap)

  const crown = new THREE.Group()
  const gold = () => new THREE.MeshStandardMaterial({ color: C.gold, roughness: 0.3, metalness: 0.5, side: THREE.DoubleSide })
  crown.add(new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.37, 0.22, 32, 1, true), gold()))
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.24, 16), gold())
    spike.position.set(Math.sin(a) * 0.38, 0.22, Math.cos(a) * 0.38)
    crown.add(spike)
    crown.add(ball(0.04, C.red, [Math.sin(a) * 0.4, 0, Math.cos(a) * 0.4]))
  }
  crown.position.set(0, 0.9 * d.head, 0.35 * d.head)
  crown.scale.setScalar(d.head)
  crown.rotation.x = 0.4
  head.add(crown)

  // ── 꾸미기: 몸
  const scarf = new THREE.Group()
  const wrap = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.12, 12, 48), mat(C.red, 0.85))
  wrap.rotation.x = Math.PI / 2
  wrap.scale.set(1, 0.92, 1)
  scarf.add(wrap)
  const drop = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.5, 0.08), mat(C.red, 0.85))
  drop.position.set(0.3, -0.28, 0.8)
  drop.rotation.set(-0.15, 0, -0.1)
  scarf.add(drop)
  scarf.position.copy(bodyPoint(0, 0.38, 0.02))
  scarf.scale.set(d.width, d.height, d.depth)
  if (stage < 3) {
    // 큰 아기 턱 아래로 내리고 가슴 앞에 놓는다.
    scarf.position.y = HEAD[1] - 1.08 * d.head
    drop.position.z += 0.08
  }
  root.add(scarf)

  const goods = buildGoods(head, root, shape, cuffs)
  const setWear = (wear: KuoWear) => {
    const top = wear.body ? tops[wear.body] : undefined
    cap.visible = wear.head === "cap"
    crown.visible = wear.head === "crown"
    // 머리를 덮는 모자를 쓰면 꼭대기 뿔이 가려진다
    crest.visible = !["cap", "santahat", "gradcap"].includes(wear.head ?? "")
    upperCrest.visible = wear.head !== "santahat" && wear.head !== "gradcap"
    scarf.visible = wear.neck === "scarf"
    torso.material = top?.material ?? bodyMaterial
    backDot.visible = !top && !wear.back
    for (const cuff of cuffs) {
      cuff.visible = top != null
      cuff.getObjectByName("jacket-cuff")!.visible = wear.body === "jacket"
    }
    armMat.color.set(top?.arm ?? C.skin)
    goods.setWear(wear)
  }
  setWear({})

  const rig = rigKuo(root, [skinHead, torso, skinArms, skinPale], head, cuffs, shape)
  const dispose = () => {
    rig.dispose()
    const materials = new Set<THREE.Material>()
    root.traverse(o => {
      if (!(o instanceof THREE.Mesh)) return
      o.geometry.dispose()
      for (const m of [o.material, ...(o.userData.alternateMaterials ?? [])].flat()) materials.add(m)
    })
    for (const material of materials) {
      if ("map" in material) (material.map as THREE.Texture | null)?.dispose()
      material.dispose()
    }
  }
  // 같은 바닥에서 체형과 함께 자란다.
  const display = new THREE.Group()
  display.userData.stage = stage
  display.add(root)
  root.scale.setScalar(d.size)
  root.position.y = -1.23 * (1 - d.size)
  return { root: display, setWear, update: goods.update, rig, dispose }
}
