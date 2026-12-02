// PowerShell에서 Vite를 켠 뒤 실행한다. 결과는 로컬 확인용이다.
import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'

const { chromium } = await import(process.env.KUO_PLAYWRIGHT || 'playwright')
const origin = process.env.KUO_URL || 'http://127.0.0.1:5174'
const output = new URL('../artifacts/kuo-growth.local/', import.meta.url)
await mkdir(output, { recursive: true })
const browser = await chromium.launch({ headless: true, executablePath: process.env.KUO_CHROMIUM })
const errors = []
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 560 } })
  page.on('pageerror', e => errors.push(e.message))
  await page.goto(origin)
  await page.waitForLoadState('networkidle')
  const metrics = []
  for (const stage of [1, 2, 3]) {
    metrics.push(await page.evaluate(async stage => {
      const THREE = await import('/node_modules/three/build/three.module.js')
      const { buildKuo } = await import('/src/kuoModel.ts')
      const { createSoftShape } = await import('/src/kuoSoft.ts')
      window.review?.model.dispose()
      window.review?.renderer.dispose()
      document.body.innerHTML = ''
      document.body.style.cssText = 'margin:0;background:#eeeaf5'
      const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
      renderer.setSize(1200, 560)
      renderer.setClearColor(0xeeeaf5)
      document.body.appendChild(renderer.domElement)
      const scene = new THREE.Scene()
      scene.add(new THREE.HemisphereLight(0xffffff, 0xece6fa, 1.65))
      const key = new THREE.DirectionalLight(0xffffff, 2)
      key.position.set(-3, 4, 6)
      scene.add(key)
      const rim = new THREE.DirectionalLight(0xe6dcff, 0.5)
      rim.position.set(-3, 2, -3)
      scene.add(rim)
      const model = buildKuo(false, stage)
      scene.add(model.root)
      const shape = createSoftShape(stage)
      // 세 단계를 같은 축척과 바닥 높이로 비교한다.
      const framing = createSoftShape(3)
      const height = framing.HEAD[1] + 1.42 * framing.dimensions.head + 1.25
      const half = Math.max(height * 0.56, (1.8 * framing.dimensions.tail + 0.15) * 560 / 400)
      const camera = new THREE.OrthographicCamera(-half * 400 / 560, half * 400 / 560, half, -half, 0.1, 50)
      const target = (height - 2.5) / 2
      camera.position.set(0, target, 10)
      camera.lookAt(0, target, 0)
      const mixer = new THREE.AnimationMixer(model.root)
      const action = mixer.clipAction(model.rig.clip)
      const p = new THREE.Vector3(), q = new THREE.Vector3()
      let weightError = 0, restError = 0, tailError = 0, legDisplacement = 0, floor = Infinity
      const meshes = []
      model.root.traverse(o => { if (o.isSkinnedMesh) meshes.push(o) })
      const edges = new Map(), graph = new Map()
      for (const mesh of meshes) {
        const pos = mesh.geometry.attributes.position
        for (let i = 0; i < pos.count; i += 3) {
          const ids = [0, 1, 2].map(j => [pos.getX(i+j), pos.getY(i+j), pos.getZ(i+j)].join(','))
          for (let j = 0; j < 3; j++) {
            const a = ids[j], b = ids[(j+1)%3], key = [a,b].sort().join('|')
            edges.set(key, (edges.get(key) || 0) + 1)
            if (!graph.has(a)) graph.set(a, new Set())
            if (!graph.has(b)) graph.set(b, new Set())
            graph.get(a).add(b); graph.get(b).add(a)
          }
        }
      }
      const seen = new Set()
      let components = 0
      for (const start of graph.keys()) {
        if (seen.has(start)) continue
        components++
        const pending = [start]
        while (pending.length) {
          const v = pending.pop()
          if (seen.has(v)) continue
          seen.add(v)
          for (const next of graph.get(v)) if (!seen.has(next)) pending.push(next)
        }
      }
      const openEdges = [...edges.values()].filter(n => n === 1).length
      if (components !== 1 || openEdges) throw new Error(JSON.stringify({ stage, components, openEdges }))
      model.root.updateMatrixWorld(true)
      model.rig.skeleton.update()
      for (const mesh of meshes) {
        const pos = mesh.geometry.attributes.position, weights = mesh.geometry.attributes.skinWeight
        for (let i = 0; i < pos.count; i++) {
          p.fromBufferAttribute(pos, i)
          q.copy(p)
          mesh.applyBoneTransform(i, q)
          restError = Math.max(restError, p.distanceTo(q))
          const w = [weights.getX(i), weights.getY(i), weights.getZ(i), weights.getW(i)]
          if (!p.toArray().every(Number.isFinite) || w.some(x => !Number.isFinite(x) || x < -1e-7)) throw new Error('잘못된 메시/뼈 가중치')
          weightError = Math.max(weightError, Math.abs(w.reduce((a,b) => a+b, 0) - 1))
        }
      }
      action.play()
      for (let phase = 0; phase < 16; phase++) {
        mixer.setTime(model.rig.clip.duration * phase / 16)
        model.root.updateMatrixWorld(true)
        model.rig.skeleton.update()
        for (const mesh of meshes) {
          const pos = mesh.geometry.attributes.position
          for (let i = 0; i < pos.count; i += 3) {
            p.fromBufferAttribute(pos, i); q.copy(p)
            mesh.applyBoneTransform(i, q)
            if (!q.toArray().every(Number.isFinite)) throw new Error('잘못된 걷기 좌표')
            if (p.z < -0.5 && p.y < 0.2) tailError = Math.max(tailError, p.distanceTo(q))
            if (p.y < -1 && p.z > 0) { legDisplacement = Math.max(legDisplacement, p.distanceTo(q)); floor = Math.min(floor, q.y) }
          }
        }
      }
      action.stop(); mixer.update(0)
      const result = { stage, components, openEdges, weightError, restError, tailError, legDisplacement, floor, bones: model.rig.skeleton.bones.length }
      if (weightError > 1e-5 || restError > 1e-5 || tailError > 1e-5 || legDisplacement < 0.05 || floor < -1.3) throw new Error(JSON.stringify(result))
      window.review = { THREE, renderer, scene, camera, model, mixer, action }
      return result
    }, stage))
    for (const mode of ['views', 'outfits', 'outfits-side', 'outfits-back', 'walk']) {
      await page.evaluate(mode => {
        const { renderer, scene, camera, model, mixer, action } = window.review
        renderer.setScissorTest(true)
        for (let col = 0; col < 3; col++) {
          model.setWear(mode.startsWith('outfits') ? [{ body: 'jacket', neck: 'scarf' }, { head: 'cap' }, { head: 'crown' }][col] : {})
          model.root.rotation.y = mode === 'views' ? [0, Math.PI / 2, Math.PI][col]
            : mode === 'walk' || mode === 'outfits-side' ? Math.PI / 2 : mode === 'outfits-back' ? Math.PI : -0.18
          if (mode === 'walk') { action.play(); mixer.setTime(model.rig.clip.duration * col / 3) }
          renderer.setViewport(col * 400, 0, 400, 560)
          renderer.setScissor(col * 400, 0, 400, 560)
          renderer.render(scene, camera)
        }
      }, mode)
      await page.screenshot({ path: fileURLToPath(new URL(`stage-${stage}-${mode}.png`, output)) })
    }
  }
  await page.close()
  const app = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  // 격리된 브라우저에서 로컬 저장 모드로 확인한다.
  await app.route('**/src/lib/supabase.ts', route => route.fulfill({ contentType: 'application/javascript', body: 'export const supabase = null' }))
  app.on('pageerror', e => errors.push(e.message))
  for (const stage of [1, 2, 3]) {
    await app.goto(`${origin}/#/s/kuo?stage=${stage}&try=jacket,scarf&yaw=0`)
    await app.reload()
    await app.waitForLoadState('networkidle')
    await app.locator('canvas').waitFor()
    const bounds = await app.locator('canvas').boundingBox()
    assert.equal(bounds.height, 340)
    assert(bounds.x >= 0 && bounds.x + bounds.width <= 390)
    await app.screenshot({ path: fileURLToPath(new URL(`mobile-stage-${stage}.png`, output)), fullPage: true })
    await app.locator('canvas').screenshot({ path: fileURLToPath(new URL(`mobile-canvas-${stage}.png`, output)) })
  }
  await app.goto(`${origin}/#/s/kuo?admin=1&yaw=0`)
  await app.reload()
  await app.waitForLoadState('networkidle')
  const canvas = app.locator('canvas')
  await canvas.waitFor()
  const originalCanvas = await canvas.elementHandle()
  const beforeStorage = await app.evaluate(() => localStorage.getItem('dreamway:v2'))
  const buttons = await app.getByRole('button').allTextContents()
  assert(buttons.includes('주기'), '먹이 버튼 확인')
  const stages = []
  for (let feed = 0; feed <= 10; feed++) {
    if (feed > 0) await app.getByRole('button', { name: '주기', exact: true }).first().click()
    if ([0, 2, 3, 4, 9, 10].includes(feed)) {
      await app.waitForTimeout(1200)
      stages.push({ feed, png: await canvas.screenshot() })
      assert(await originalCanvas.evaluate(el => el === document.querySelector('canvas')), '성장 중 캔버스 유지')
    }
  }
  const shot = count => stages.find(s => s.feed === count).png
  assert(shot(0).equals(shot(2)), '먹이 0~2개는 아기')
  assert(!shot(2).equals(shot(3)), '먹이 3개에서 성장')
  assert(shot(3).equals(shot(4)), '먹이 4개에서도 2단계')
  assert(shot(4).equals(shot(9)), '먹이 9개까지 2단계')
  assert(!shot(9).equals(shot(10)), '먹이 10개에서 성장')
  assert.equal(await app.evaluate(() => localStorage.getItem('dreamway:v2')), beforeStorage)
  await app.getByRole('button', { name: /꾸미기/ }).click()
  await app.getByRole('button', { name: /목도리/ }).click()
  assert.equal(await app.getByRole('button', { name: /과잠/ }).getAttribute('aria-pressed'), 'true')
  assert.equal(await app.getByRole('button', { name: /목도리/ }).getAttribute('aria-pressed'), 'true')
  await app.getByRole('button', { name: '산책시키기', exact: true }).click()
  await app.waitForTimeout(800)
  await canvas.screenshot({ path: fileURLToPath(new URL('mobile-stage-3-walk.png', output)) })
  await app.getByRole('button', { name: '깡총!', exact: true }).click()
  await app.waitForTimeout(300)
  await canvas.screenshot({ path: fileURLToPath(new URL('mobile-stage-3-cheer.png', output)) })
  for (const count of [2, 9]) {
    await app.evaluate(async count => {
      const { STORES } = await import('/src/data/stores.ts')
      const food = { storeId: STORES[0].id, at: Date.now() }
      localStorage.setItem('dreamway:v2', JSON.stringify({
        member: { nick: '성장확인', at: Date.now() },
        stamps: Array.from({ length: count + 1 }, () => food),
        kuo: { fed: Array.from({ length: count }, () => food), wear: { body: 'jacket', neck: 'scarf' } },
      }))
    }, count)
    await app.goto(`${origin}/#/s/kuo?yaw=0`)
    await app.reload()
    await app.waitForLoadState('networkidle')
    await canvas.waitFor()
    const before = await canvas.screenshot()
    const kept = await canvas.elementHandle()
    await app.getByRole('button', { name: '주기', exact: true }).first().click()
    await app.waitForTimeout(1200)
    assert(!before.equals(await canvas.screenshot()))
    assert(await kept.evaluate(el => el === document.querySelector('canvas')))
    const saved = await app.evaluate(() => JSON.parse(localStorage.getItem('dreamway:v2')).kuo)
    assert.equal(saved.fed.length, count + 1)
    assert.deepEqual(saved.wear, { body: 'jacket', neck: 'scarf' })
  }
  await app.setViewportSize({ width: 1280, height: 1000 })
  await app.goto(`${origin}/#/s`)
  await app.waitForLoadState('networkidle')
  await canvas.waitFor()
  assert.equal((await canvas.boundingBox()).height, 200)
  await app.screenshot({ path: fileURLToPath(new URL('desktop-stage-3.png', output)), fullPage: true })
  await app.close()
  await writeFile(new URL('growth-check.json', output), JSON.stringify({ metrics, liveFeeding: true, persistedFeeding: true, sameCanvas: true, scarfWithJacket: true, mobile: true, desktop: true, errors }, null, 2))
  assert.deepEqual(errors, [])
  console.log(JSON.stringify(metrics))
} finally { await browser.close() }
