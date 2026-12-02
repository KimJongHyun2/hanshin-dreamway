// 쿠오를 화면에 올리는 무대: 조명, 카메라, 끌어서 돌리기, 숨쉬기와 뛰기.
// 쿠오의 생김새는 kuoModel.ts 에 있습니다.

import * as THREE from "three"

import { buildFood, type Food } from "./kuoFood"
import { buildKuo, type KuoWear } from "./kuoModel"
import { buildScenery } from "./kuoScenery"
import { KUO_DIMENSIONS, type GrowthStage } from "./kuoSoft"

/** 카메라 자리. lookY = 바라보는 높이 */
const CAMERA = { y: 2.7, z: 12.4, lookY: 0.55 }

export type KuoStage = {
  setWear: (wear: KuoWear) => void
  /** 밥을 먹는 중이면 다 먹은 뒤에 바뀐다 */
  setStage: (stage: GrowthStage) => void
  /** 한 번 뛰면서 돈다 */
  cheer: () => void
  /** 그 가게 음식이 앞에 나오고, 세 입에 나눠 먹은 뒤 뛰면서 돈다 */
  feed: (storeId: string) => void
  /** 맵(배경)을 바꾼다 */
  setTheme: (theme: string) => void
  setWalking: (walking: boolean) => void
  setRigVisible: (visible: boolean) => void
  dispose: () => void
}

/**
 * el 안에 쿠오를 그린다. 끌어서 돌릴 수 있고, 놓으면 천천히 앞을 본다. WebGL을 못 쓰면 null.
 * fixedYaw를 주면 그 각도로 세워 두고 움직이지 않는다 (옆·뒤 모습을 확인할 때).
 * clay가 참이면 색과 무늬를 빼고 한 가지 색으로만 그린다 (형태만 확인할 때).
 * clouds가 거짓이면 뒤쪽 구름과 눈송이를 뺀다 (흰 바탕 칸). theme = 맵 (kuoThemes.ts)
 */
export function mountKuo(el: HTMLElement, growth: GrowthStage = 1, fixedYaw?: number, clay = false, { clouds = true, theme = "main" } = {}): KuoStage | null {
  let renderer: THREE.WebGLRenderer
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  } catch {
    return null
  }
  /** 화면 배율에 맞춘 해상도. 브라우저를 확대하면 바뀐다 */
  const sharpness = () => Math.min(window.devicePixelRatio, 2)
  renderer.setPixelRatio(sharpness())
  renderer.outputColorSpace = THREE.SRGBColorSpace
  el.appendChild(renderer.domElement)
  renderer.domElement.style.touchAction = "pan-y"
  renderer.domElement.style.cursor = "grab"
  renderer.domElement.style.display = "block"

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50)

  scene.add(new THREE.HemisphereLight(0xffffff, 0xece6fa, 1.65))
  const key = new THREE.DirectionalLight(0xffffff, 2.0)
  key.position.set(-3, 4, 6)
  scene.add(key)
  const rim = new THREE.DirectionalLight(0xe6dcff, 0.5)
  rim.position.set(-3, 2, -3)
  scene.add(rim)

  let currentStage = growth
  let wear: KuoWear = {}
  let kuo = buildKuo(clay, growth)
  scene.add(kuo.root)
  const makeHelper = () => {
    const helper = new THREE.SkeletonHelper(kuo.root)
    helper.visible = false
    for (const material of [helper.material].flat()) material.depthTest = false
    helper.renderOrder = 10
    scene.add(helper)
    return helper
  }
  const disposeHelper = (helper: THREE.SkeletonHelper) => {
    scene.remove(helper)
    helper.geometry.dispose()
    for (const material of [helper.material].flat()) material.dispose()
  }
  let rigHelper = makeHelper()
  if (clay) scene.overrideMaterial = new THREE.MeshStandardMaterial({ color: 0xd9d3ea, roughness: 1 })

  // 무대: 잔디 섬과 나무, 구름. 쿠오와 함께 돌지 않는다
  let currentTheme = theme
  let scenery = buildScenery({ clouds, theme })
  scene.add(scenery.root)

  // 바닥 그림자 (잔디·모래·눈 어디에나 어울리는 어두운 색)
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(1.25, 40),
    new THREE.MeshBasicMaterial({ color: 0x3a3550, transparent: true, opacity: 0.18, depthWrite: false }),
  )
  shadow.rotation.x = -Math.PI / 2
  shadow.position.y = -1.2
  shadow.scale.set(1.25, 0.9, 1)
  shadow.position.x = 0.25
  scene.add(shadow)

  // 세 단계 모두 같은 카메라와 바닥을 쓴다. 섬 앞쪽 가장자리까지 들어오게 조금 아래를 본다
  const fitCamera = () => {
    camera.position.set(0, CAMERA.y, CAMERA.z)
    camera.lookAt(0, CAMERA.lookY, 0)
    camera.updateProjectionMatrix()
  }
  const resize = () => {
    const w = el.clientWidth
    const h = el.clientHeight
    if (!w || !h) return
    renderer.setPixelRatio(sharpness())
    renderer.setSize(w, h, false)
    renderer.domElement.style.width = `${w}px`
    renderer.domElement.style.height = `${h}px`
    camera.aspect = w / h
    fitCamera()
  }
  const observer = new ResizeObserver(resize)
  observer.observe(el)
  resize()

  const REST = fixedYaw ?? -0.2
  let yaw = REST
  let dragging: { x: number; yaw: number } | null = null
  let cheerAt = -1
  /** 먹는 중인 음식. at = 나온 시각(초) */
  let meal: { food: Food; at: number } | null = null
  let pendingStage: GrowthStage | null = null
  let walking = false
  let routeAngle = 0
  let heading = 0
  /** 쿠오가 서 있는 바닥 자리 (산책하면 움직인다) */
  const spot = { x: 0, z: 0 }

  const canvas = renderer.domElement
  const down = (e: PointerEvent) => {
    dragging = { x: e.clientX, yaw }
    canvas.setPointerCapture(e.pointerId)
    canvas.style.cursor = "grabbing"
  }
  const move = (e: PointerEvent) => {
    if (dragging) yaw = dragging.yaw + (e.clientX - dragging.x) * 0.012
  }
  const up = () => {
    dragging = null
    canvas.style.cursor = "grab"
  }
  canvas.addEventListener("pointerdown", down)
  canvas.addEventListener("pointermove", move)
  canvas.addEventListener("pointerup", up)
  canvas.addEventListener("pointercancel", up)

  const still = fixedYaw != null || window.matchMedia("(prefers-reduced-motion: reduce)").matches
  const start = performance.now()
  let previous = start
  let frame = 0

  const applyStage = (value: GrowthStage) => {
    if (value === currentStage) return
    const before = performance.now()
    const next = buildKuo(clay, value)
    next.setWear(wear)
    next.root.position.copy(kuo.root.position)
    next.root.quaternion.copy(kuo.root.quaternion)
    next.root.scale.copy(kuo.root.scale)
    const rigVisible = rigHelper.visible
    disposeHelper(rigHelper)
    scene.remove(kuo.root)
    kuo.dispose()
    kuo = next
    currentStage = value
    scene.add(kuo.root)
    rigHelper = makeHelper()
    rigHelper.visible = rigVisible
    if (cheerAt >= 0) cheerAt += (performance.now() - before) / 1000
    previous = performance.now()
    fitCamera()
  }

  // ── 밥 먹기: 톡 나타남 → 세 입 → 다 먹으면 (자랄 차례면 자라고) 뛰면서 돈다
  const POP = 0.35
  const BITE_START = 0.45
  const BITE = 0.42
  const BITES = 3
  const MEAL_END = BITE_START + BITE * BITES + 0.1
  /** 음식 크기. 작은 쿠오에게는 음식을 덜 줄여서 큰 그릇을 받은 느낌을 준다 */
  const foodSize = (size: number) => 1.05 * Math.sqrt(size)
  /** 쿠오 몸 앞에 음식 그릇이 닿지 않게 놓는 거리 */
  const foodGap = (size: number) => 0.95 * size + 0.62 * foodSize(size)
  const FLOOR = -1.2
  const foodShadow = new THREE.Mesh(new THREE.CircleGeometry(0.62, 32), shadow.material)
  foodShadow.rotation.x = -Math.PI / 2
  foodShadow.visible = false
  scene.add(foodShadow)

  const endMeal = (celebrate: boolean, t: number) => {
    if (!meal) return
    meal.food.dispose()
    meal = null
    foodShadow.visible = false
    if (!celebrate) return
    if (pendingStage != null) applyStage(pendingStage)
    pendingStage = null
    cheerAt = t
  }
  const backOut = (k: number) => 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2)

  const tick = () => {
    frame = requestAnimationFrame(tick)
    // 확대·축소해도 칸 크기는 그대로라 ResizeObserver가 안 불릴 수 있다
    if (renderer.getPixelRatio() !== sharpness()) resize()
    const now = performance.now()
    const dt = document.hidden ? 0 : Math.min((now - previous) / 1000, 0.1)
    previous = now
    const t = (now - start) / 1000
    if (!dragging) {
      yaw = THREE.MathUtils.damp(yaw, REST, 2, dt)
      if (Math.abs(yaw - REST) < 0.0001) yaw = REST
    }

    const targetHeading = walking ? Math.atan2(0.7 * Math.cos(routeAngle), 0.35 * Math.sin(routeAngle)) : 0
    const turn = Math.atan2(Math.sin(targetHeading - heading), Math.cos(targetHeading - heading))
    heading = Math.abs(turn) < 0.001 ? targetHeading : heading + turn * (1 - Math.exp(-6 * dt))
    // Turn towards the path before taking the first step, avoiding a sideways slide.
    const moving = walking && !dragging && cheerAt < 0 && !meal && !document.hidden && Math.abs(turn) < 0.45
    if (moving) {
      // A small oval fits the existing mobile stage. Travel speed matches the
      // shortened source stride (~0.52 units per 1.33-second walk cycle).
      const tangentLength = Math.hypot(0.7 * Math.cos(routeAngle), 0.35 * Math.sin(routeAngle))
      routeAngle += 0.39 * kuo.rig.strideScale * dt / tangentLength
      spot.x = 0.7 * Math.sin(routeAngle)
      spot.z = 0.35 * (1 - Math.cos(routeAngle))
    }
    kuo.rig.update(dt, moving)
    kuo.update(t, !still && !document.hidden)
    scenery.update(t, !still && !document.hidden)

    let jump = 0
    let spin = 0
    if (cheerAt >= 0) {
      const p = (t - cheerAt) / 0.9
      if (p >= 1) cheerAt = -1
      else {
        jump = Math.sin(p * Math.PI) * 0.55 * KUO_DIMENSIONS[currentStage].size
        spin = p * Math.PI * 2
      }
    }
    const size = KUO_DIMENSIONS[currentStage].size
    // 한 입 먹을 때마다 앞으로 숙인다 (0~1)
    let bow = 0
    if (meal) {
      const p = t - meal.at
      let amount = 1
      if (p < POP) amount = backOut(p / POP)
      else if (p >= BITE_START) {
        const b = (p - BITE_START) / BITE
        if (b < BITES) {
          const within = b % 1
          bow = Math.sin(within * Math.PI)
          amount = 1 - (Math.floor(b) + THREE.MathUtils.smoothstep(within, 0.45, 0.6)) / BITES
        } else amount = 0
      }
      const s = Math.max(amount, 0) * foodSize(size)
      meal.food.root.scale.set(s, s * (1 - bow * 0.12), s)
      meal.food.update(p)
      foodShadow.scale.setScalar(s)
      if (p >= MEAL_END) endMeal(true, t)
    }

    const breath = still || walking || meal ? 0 : Math.sin(t * 2.2)
    const facing = yaw + heading + spin + (still || dragging || walking ? 0 : Math.sin(t * 0.8) * 0.12)
    // 숙일 때는 발을 축으로 몸만 앞으로 기운다
    const tilt = bow * 0.42
    kuo.root.rotation.order = "YXZ"
    kuo.root.rotation.set(tilt, facing, 0)
    const reach = -FLOOR * Math.sin(tilt)
    kuo.root.position.set(
      spot.x + Math.sin(facing) * reach,
      jump + breath * 0.025 * size + FLOOR * (1 - Math.cos(tilt)) - bow * 0.05 * size,
      spot.z + Math.cos(facing) * reach,
    )
    kuo.root.scale.set(1 - breath * 0.012, 1 + breath * 0.018, 1 - breath * 0.012)
    shadow.scale.set(1.25 * size * (1 - jump * 0.5), 0.9 * size * (1 - jump * 0.5), 1)
    shadow.position.x = spot.x + 0.25 * size
    shadow.position.z = spot.z
    renderer.render(scene, camera)
  }
  tick()

  return {
    setWear: (value) => { wear = { ...value }; kuo.setWear(wear) },
    setStage: (value) => {
      if (meal) pendingStage = value
      else applyStage(value)
    },
    setTheme: (value) => {
      if (value === currentTheme) return
      currentTheme = value
      scenery.dispose()
      scenery = buildScenery({ clouds, theme: value })
      scene.add(scenery.root)
    },
    setWalking: (value) => { walking = value },
    setRigVisible: (value) => { rigHelper.visible = value },
    cheer: () => {
      if (meal) return
      cheerAt = (performance.now() - start) / 1000
    },
    feed: (storeId) => {
      const t = (performance.now() - start) / 1000
      endMeal(false, t)
      cheerAt = -1
      const food = buildFood(storeId)
      const size = KUO_DIMENSIONS[currentStage].size
      // 쿠오가 보고 있는 쪽 앞에 놓는다
      const facing = yaw + heading
      // 섬 밖 허공에 놓이지 않게 그릇 크기만큼 안쪽으로 끌어온다
      const { x, z } = scenery.keepOn(spot.x + Math.sin(facing) * foodGap(size), spot.z + Math.cos(facing) * foodGap(size), 0.62 * foodSize(size))
      food.root.position.set(x, FLOOR, z)
      food.root.rotation.y = facing
      food.root.scale.setScalar(0)
      scene.add(food.root)
      foodShadow.position.set(x, FLOOR + 0.002, z)
      foodShadow.scale.setScalar(0)
      foodShadow.visible = true
      meal = { food, at: t }
    },
    dispose: () => {
      cancelAnimationFrame(frame)
      endMeal(false, 0)
      scenery.dispose()
      foodShadow.geometry.dispose()
      observer.disconnect()
      canvas.removeEventListener("pointerdown", down)
      canvas.removeEventListener("pointermove", move)
      canvas.removeEventListener("pointerup", up)
      canvas.removeEventListener("pointercancel", up)
      kuo.dispose()
      disposeHelper(rigHelper)
      shadow.geometry.dispose()
      shadow.material.dispose()
      renderer.dispose()
      if (scene.overrideMaterial) scene.overrideMaterial.dispose()
      canvas.remove()
    },
  }
}
