import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
const { chromium } = await import(process.env.KUO_PLAYWRIGHT || 'playwright')
const origin = process.env.KUO_URL || 'http://127.0.0.1:5175'
const out = new URL('../artifacts/kuo.local/', import.meta.url)
await mkdir(out, { recursive: true })
const browser = await chromium.launch({ headless: true })
try {
  const page = await browser.newPage({ viewport: { width: 1400, height: 920 } })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  await page.goto(origin)
  await page.waitForLoadState('networkidle')
  const metrics = await page.evaluate(async () => {
    const THREE = await import('/node_modules/three/build/three.module.js')
    const { buildKuo } = await import('/src/kuoModel.ts')
    const model = buildKuo()
    model.setWear({ body: 'jacket' })
    const meshes = []
    model.root.traverse(o => { if (o.isSkinnedMesh) meshes.push(o) })
    const before = new THREE.Vector3(), after = new THREE.Vector3()
    model.root.updateMatrixWorld(true)
    model.rig.skeleton.update()
    let restError = 0, weightError = 0, tailError = 0, legDisplacement = 0
    const seamWeights = new Map()
    let seamError = 0
    for (const mesh of meshes) {
      const p = mesh.geometry.attributes.position, w = mesh.geometry.attributes.skinWeight
      for (let i = 0; i < p.count; i++) {
        before.fromBufferAttribute(p, i)
        after.copy(before)
        mesh.applyBoneTransform(i, after)
        restError = Math.max(restError, before.distanceTo(after))
        const weights = [w.getX(i), w.getY(i), w.getZ(i), w.getW(i)]
        if (weights.some(w => !Number.isFinite(w) || w < 0)) throw new Error('Invalid skin weight')
        weightError = Math.max(weightError, Math.abs(weights.reduce((a,b) => a+b) - 1))
        const key = before.toArray().join(',')
        const old = seamWeights.get(key)
        if (old) seamError = Math.max(seamError, Math.hypot(...old.map((v,i) => v - weights[i])))
        seamWeights.set(key, weights)
      }
    }
    const mixer = new THREE.AnimationMixer(model.root)
    mixer.clipAction(model.rig.clip).play()
    for (const phase of [0, 0.25, 0.5, 0.75]) {
      mixer.setTime(model.rig.clip.duration * phase)
      model.root.updateMatrixWorld(true)
      model.rig.skeleton.update()
      for (const mesh of meshes) {
        const p = mesh.geometry.attributes.position
        for (let i = 0; i < p.count; i++) {
          before.fromBufferAttribute(p, i)
          after.copy(before)
          mesh.applyBoneTransform(i, after)
          if (!after.toArray().every(Number.isFinite)) throw new Error('Invalid animated vertex')
          const delta = before.distanceTo(after)
          if (before.z < -0.5 && before.y < 0.2) tailError = Math.max(tailError, delta)
          if (before.y < -1 && before.z > 0) legDisplacement = Math.max(legDisplacement, delta)
        }
      }
    }
    if (restError > 0.00001 || weightError > 0.00001 || tailError > 0.00001 || seamError > 0.00001 || legDisplacement < 0.05) throw new Error(JSON.stringify({ restError, weightError, tailError, seamError, legDisplacement }))

    document.body.innerHTML = ''
    document.body.style.cssText = 'margin:0;background:#eeeaf5'
    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
    renderer.setSize(1400, 920)
    renderer.setClearColor(0xeeeaf5)
    document.body.appendChild(renderer.domElement)
    const scene = new THREE.Scene()
    scene.add(model.root, new THREE.HemisphereLight(0xffffff, 0xece6fa, 1.65))
    const key = new THREE.DirectionalLight(0xffffff, 2)
    key.position.set(-3, 4, 6)
    scene.add(key)
    const camera = new THREE.OrthographicCamera(-1.65, 1.65, 2.17, -2.17, 0.1, 50)
    camera.position.set(0, 0.7, 10)
    camera.lookAt(0, 0.7, 0)
    const helper = new THREE.SkeletonHelper(model.root)
    helper.visible = false
    helper.material.depthTest = false
    helper.renderOrder = 10
    scene.add(helper)
    window.walkReview = { THREE, scene, renderer, camera, model, mixer, helper }
    return { bones: model.rig.skeleton.bones.length, skinnedMeshes: meshes.length, restError, weightError, seamError, tailError, legDisplacement }
  })
  for (const mode of ['poses', 'skeleton']) {
    await page.evaluate(mode => {
      const { scene, renderer, camera, model, mixer, helper } = window.walkReview
      helper.visible = mode === 'skeleton'
      renderer.setScissorTest(true)
      for (let row = 0; row < 2; row++) for (let col = 0; col < 4; col++) {
        model.root.rotation.y = row === 0 ? 0 : Math.PI / 2
        mixer.setTime(model.rig.clip.duration * col / 4)
        renderer.setViewport(col * 350, (1 - row) * 460, 350, 460)
        renderer.setScissor(col * 350, (1 - row) * 460, 350, 460)
        renderer.render(scene, camera)
      }
    }, mode)
    await page.screenshot({ path: fileURLToPath(new URL(`walk-${mode}.png`, out)) })
  }
  await page.close()
  const app = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', hasTouch: true })
  app.on('pageerror', e => errors.push(e.message))
  await app.goto(`${origin}/#/s/kuo?admin=1&yaw=0`)
  await app.waitForLoadState('networkidle')
  const canvas = app.locator('canvas')
  await canvas.waitFor()
  const stationary = await canvas.screenshot()
  await app.getByRole('button', { name: '산책시키기', exact: true }).click()
  await app.getByRole('button', { name: '멈추기', exact: true }).waitFor()
  await app.waitForTimeout(850)
  const walking = await canvas.screenshot({ path: fileURLToPath(new URL('walk-mobile.png', out)) })
  assert(!stationary.equals(walking))
  await app.getByRole('checkbox', { name: '뼈대 보기' }).check()
  await app.getByRole('button', { name: '깡총!', exact: true }).click()
  await app.getByRole('button', { name: /꾸미기/ }).click()
  await app.getByRole('button', { name: /왕관/ }).click()
  assert.equal(await app.getByRole('button', { name: /왕관/ }).getAttribute('aria-pressed'), 'true')
  await app.getByRole('button', { name: '멈추기', exact: true }).click()
  await app.getByRole('checkbox', { name: '뼈대 보기' }).uncheck()
  await app.waitForTimeout(2500)
  let stopped = await canvas.screenshot(), settled = false
  for (let i = 0; i < 8; i++) {
    await app.waitForTimeout(350)
    const next = await canvas.screenshot()
    if (stopped.equals(next)) { settled = true; break }
    stopped = next
  }
  assert(settled, 'Stopped animation must settle completely')
  await app.goto(`${origin}/#/s`)
  await app.goto(`${origin}/#/s/kuo?admin=1`)
  await canvas.waitFor()
  assert.equal(await canvas.count(), 1)
  assert.deepEqual(errors, [])
  await writeFile(new URL('walk-check.json', out), JSON.stringify({ metrics, movement: true, stop: true, outfitWhileWalking: true, remount: true, errors }, null, 2))
  console.log(JSON.stringify({ metrics, movement: true, stop: true, outfitWhileWalking: true, remount: true, errors }))
} finally { await browser.close() }
