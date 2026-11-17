// 쿠오를 화면에 올리는 무대: 조명, 카메라, 끌어서 돌리기, 숨쉬기와 뛰기.
// 쿠오의 생김새는 kuoModel.ts 에 있습니다.

import * as THREE from "three"

import { buildKuo, type KuoWear } from "./kuoModel"

export type KuoStage = {
  setWear: (wear: KuoWear) => void
  /** 밥을 먹었을 때: 한 번 뛰면서 돈다 */
  cheer: () => void
  setWalking: (walking: boolean) => void
  setRigVisible: (visible: boolean) => void
  dispose: () => void
}

/**
 * el 안에 쿠오를 그린다. 끌어서 돌릴 수 있고, 놓으면 천천히 앞을 본다. WebGL을 못 쓰면 null.
 * fixedYaw를 주면 그 각도로 세워 두고 움직이지 않는다 (옆·뒤 모습을 확인할 때).
 * clay가 참이면 색과 무늬를 빼고 한 가지 색으로만 그린다 (형태만 확인할 때).
 */
export function mountKuo(el: HTMLElement, fixedYaw?: number, clay = false): KuoStage | null {
  let renderer: THREE.WebGLRenderer
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  } catch {
    return null
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  el.appendChild(renderer.domElement)
  renderer.domElement.style.touchAction = "pan-y"
  renderer.domElement.style.cursor = "grab"
  renderer.domElement.style.display = "block"

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50)
  camera.position.set(0, 1.1, 11.4)
  camera.lookAt(0, 0.8, 0)

  scene.add(new THREE.HemisphereLight(0xffffff, 0xece6fa, 1.65))
  const key = new THREE.DirectionalLight(0xffffff, 2.0)
  key.position.set(-3, 4, 6)
  scene.add(key)
  const rim = new THREE.DirectionalLight(0xe6dcff, 0.5)
  rim.position.set(-3, 2, -3)
  scene.add(rim)

  const kuo = buildKuo(clay)
  scene.add(kuo.root)
  const rigHelper = new THREE.SkeletonHelper(kuo.root)
  rigHelper.visible = false
  const rigMaterials = Array.isArray(rigHelper.material) ? rigHelper.material : [rigHelper.material]
  for (const material of rigMaterials) material.depthTest = false
  rigHelper.renderOrder = 10
  scene.add(rigHelper)
  if (clay) scene.overrideMaterial = new THREE.MeshStandardMaterial({ color: 0xd9d3ea, roughness: 1 })

  // 바닥 그림자
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(1.25, 40),
    new THREE.MeshBasicMaterial({ color: 0x3b2a6b, transparent: true, opacity: 0.16 }),
  )
  shadow.rotation.x = -Math.PI / 2
  shadow.position.y = -1.2
  shadow.scale.set(1.25, 0.9, 1)
  shadow.position.x = 0.25
  scene.add(shadow)

  const resize = () => {
    const w = el.clientWidth
    const h = el.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    renderer.domElement.style.width = `${w}px`
    renderer.domElement.style.height = `${h}px`
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }
  const observer = new ResizeObserver(resize)
  observer.observe(el)
  resize()

  const REST = fixedYaw ?? -0.2
  let yaw = REST
  let dragging: { x: number; yaw: number } | null = null
  let cheerAt = -1
  let walking = false
  let routeAngle = 0
  let heading = 0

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
  const tick = () => {
    frame = requestAnimationFrame(tick)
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
    const moving = walking && !dragging && cheerAt < 0 && !document.hidden && Math.abs(turn) < 0.45
    if (moving) {
      // A small oval fits the existing mobile stage. Travel speed matches the
      // shortened source stride (~0.52 units per 1.33-second walk cycle).
      const tangentLength = Math.hypot(0.7 * Math.cos(routeAngle), 0.35 * Math.sin(routeAngle))
      routeAngle += 0.39 * dt / tangentLength
      kuo.root.position.x = 0.7 * Math.sin(routeAngle)
      kuo.root.position.z = 0.35 * (1 - Math.cos(routeAngle))
    }
    kuo.rig.update(dt, moving)

    let jump = 0
    let spin = 0
    if (cheerAt >= 0) {
      const p = (t - cheerAt) / 0.9
      if (p >= 1) cheerAt = -1
      else {
        jump = Math.sin(p * Math.PI) * 0.55
        spin = p * Math.PI * 2
      }
    }
    const breath = still || walking ? 0 : Math.sin(t * 2.2)
    kuo.root.rotation.y = yaw + heading + spin + (still || dragging || walking ? 0 : Math.sin(t * 0.8) * 0.12)
    kuo.root.position.y = jump + breath * 0.025
    kuo.root.scale.set(1 - breath * 0.012, 1 + breath * 0.018, 1 - breath * 0.012)
    shadow.scale.set(1.25 * (1 - jump * 0.5), 0.9 * (1 - jump * 0.5), 1)
    shadow.position.x = kuo.root.position.x + 0.25
    shadow.position.z = kuo.root.position.z
    renderer.render(scene, camera)
  }
  tick()

  return {
    setWear: kuo.setWear,
    setWalking: (value) => { walking = value },
    setRigVisible: (value) => { rigHelper.visible = value },
    cheer: () => {
      cheerAt = (performance.now() - start) / 1000
    },
    dispose: () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      canvas.removeEventListener("pointerdown", down)
      canvas.removeEventListener("pointermove", move)
      canvas.removeEventListener("pointerup", up)
      canvas.removeEventListener("pointercancel", up)
      kuo.rig.dispose()
      rigHelper.geometry.dispose()
      for (const material of rigMaterials) material.dispose()
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose()
          const materials = new Set<THREE.MeshStandardMaterial>([o.material, ...(o.userData.alternateMaterials ?? [])])
          for (const m of materials) {
            if (!m.isMaterial) continue
            m.map?.dispose()
            m.dispose()
          }
        }
      })
      renderer.dispose()
      if (scene.overrideMaterial) scene.overrideMaterial.dispose()
      canvas.remove()
    },
  }
}
