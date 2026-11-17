// Usage: KUO_PLAYWRIGHT=<playwright-core module URL> node scripts/verify-kuo.mjs
// Start Vite first. Outputs are local review artifacts, never application assets.
import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const { chromium } = await import(process.env.KUO_PLAYWRIGHT || 'playwright')
const origin = process.env.KUO_URL || 'http://127.0.0.1:5174'
const output = new URL('../artifacts/kuo.local/', import.meta.url)
await mkdir(output, { recursive: true })
const browser = await chromium.launch({ headless: true })
const errors = []
try {
  const page = await browser.newPage({ viewport: { width: 1500, height: 620 }, deviceScaleFactor: 1 })
  page.on('pageerror', e => errors.push(e.message))
  await page.goto(origin)
  await page.waitForLoadState('networkidle')
  const metrics = await page.evaluate(async () => {
    const THREE = await import('/node_modules/three/build/three.module.js')
    const { buildKuo } = await import('/src/kuoModel.ts')
    document.body.innerHTML = ''
    document.body.style.cssText = 'margin:0;background:#eeeaf5'
    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
    renderer.setSize(1500, 620)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.setClearColor(0xeeeaf5)
    document.body.appendChild(renderer.domElement)
    const scene = new THREE.Scene()
    scene.add(new THREE.HemisphereLight(0xffffff, 0xece6fa, 1.65))
    const key = new THREE.DirectionalLight(0xffffff, 2.0)
    key.position.set(-3, 4, 6)
    scene.add(key)
    const rim = new THREE.DirectionalLight(0xe6dcff, 0.5)
    rim.position.set(-3, 2, -3)
    scene.add(rim)
    const camera = new THREE.OrthographicCamera(-1.72, 1.72, 2.13, -2.13, 0.1, 50)
    camera.position.set(0, 0.7, 10)
    camera.lookAt(0, 0.7, 0)
    const model = buildKuo(false)
    scene.add(model.root)
    window.review = { THREE, scene, camera, renderer, model }
    const meshes = []
    model.root.traverse(o => {
      if (!o.isMesh) return
      const pos = o.geometry.attributes.position
      if (![...pos.array].every(Number.isFinite)) throw new Error('Non-finite mesh position')
      meshes.push(pos.count)
    })
    // The four body material regions must still form one closed welded surface.
    const parts = model.root.children.filter(o => o.isMesh).slice(0, 4)
    const vertices = new Map(), edges = new Map(), graph = new Map()
    let maxSeamNormalError = 0
    for (const mesh of parts) {
      const p = mesh.geometry.attributes.position, n = mesh.geometry.attributes.normal
      for (let i = 0; i < p.count; i += 3) {
        const ids = []
        for (let j = 0; j < 3; j++) {
          const k = i + j
          const id = [p.getX(k), p.getY(k), p.getZ(k)].join(',')
          const normal = [n.getX(k), n.getY(k), n.getZ(k)]
          if (vertices.has(id)) maxSeamNormalError = Math.max(maxSeamNormalError, Math.hypot(...normal.map((v, a) => v - vertices.get(id)[a])))
          else vertices.set(id, normal)
          ids.push(id)
        }
        for (let j = 0; j < 3; j++) {
          const a = ids[j], b = ids[(j + 1) % 3]
          const edge = [a, b].sort().join('|')
          edges.set(edge, (edges.get(edge) || 0) + 1)
          if (!graph.has(a)) graph.set(a, new Set())
          if (!graph.has(b)) graph.set(b, new Set())
          graph.get(a).add(b); graph.get(b).add(a)
        }
      }
    }
    let components = 0
    const seen = new Set()
    for (const start of graph.keys()) {
      if (seen.has(start)) continue
      components++
      const stack = [start]
      while (stack.length) {
        const v = stack.pop()
        if (seen.has(v)) continue
        seen.add(v)
        for (const next of graph.get(v)) if (!seen.has(next)) stack.push(next)
      }
    }
    const openEdges = [...edges.values()].filter(n => n === 1).length
    // Surface nets can have saddle edges in the existing toe/tail field.
    // Require manifold topology in the head and torso being edited here.
    const saddleEdges = [...edges.entries()].filter(([, n]) => n > 2)
    const upperSaddles = saddleEdges.filter(([edge]) => edge.split('|').some(v => Number(v.split(',')[1]) > -0.8)).length
    if (components !== 1 || openEdges || upperSaddles || maxSeamNormalError > 0.001) throw new Error(JSON.stringify({ components, openEdges, upperSaddles, maxSeamNormalError }))
    return { meshes: meshes.length, vertices: vertices.size, components, openEdges, upperSaddles, maxSeamNormalError, lowerSaddleEdges: saddleEdges.length }
  })
  for (const mode of ['base', 'clay', 'jacket']) {
    await page.evaluate(mode => {
      const { THREE, scene, camera, renderer, model } = window.review
      model.setWear(mode === 'jacket' ? { body: 'jacket' } : {})
      // First child is the facial/accessory group; its first child is expression.
      model.root.children[0].children[0].visible = mode !== 'clay'
      scene.overrideMaterial = mode === 'clay' ? new THREE.MeshStandardMaterial({ color: 0xcfc5d9, roughness: 1 }) : null
      renderer.setScissorTest(true)
      for (const [i, angle] of [0, Math.PI / 2, Math.PI].entries()) {
        renderer.setViewport(i * 500, 0, 500, 620)
        renderer.setScissor(i * 500, 0, 500, 620)
        model.root.rotation.y = angle
        renderer.render(scene, camera)
      }
    }, mode)
    await page.screenshot({ path: fileURLToPath(new URL(`${mode}-views.png`, output)) })
    console.log(`Rendered ${mode}`)
  }
  await writeFile(new URL('mesh-check.json', output), JSON.stringify(metrics, null, 2))
  await page.close()

  const app = await browser.newPage({ viewport: { width: 1100, height: 1000 }, deviceScaleFactor: 2, hasTouch: true })
  app.on('pageerror', e => errors.push(e.message))
  await app.goto(`${origin}/#/s/kuo?try=jacket&yaw=0`)
  await app.waitForLoadState('networkidle')
  const canvas = app.locator('canvas')
  await canvas.waitFor()
  await canvas.screenshot({ path: fileURLToPath(new URL('after-front.png', output)) })
  await app.screenshot({ path: fileURLToPath(new URL('after-page.png', output)) })
  const still = await canvas.screenshot()
  const bounds = await canvas.boundingBox()
  const x = bounds.x + bounds.width / 2, y = bounds.y + bounds.height / 2
  await app.mouse.move(x, y)
  await app.mouse.down()
  await app.mouse.move(x + 110, y, { steps: 8 })
  const mouseRotated = !still.equals(await canvas.screenshot())
  await app.mouse.up()
  if (!mouseRotated) throw new Error('Mouse rotation did not change the rendered view')

  await app.setViewportSize({ width: 390, height: 844 })
  await app.reload()
  await app.waitForLoadState('networkidle')
  await canvas.waitFor()
  await app.screenshot({ path: fileURLToPath(new URL('after-mobile.png', output)) })
  const touchStill = await canvas.screenshot()
  const touchBounds = await canvas.boundingBox()
  const tx = touchBounds.x + touchBounds.width / 2, ty = touchBounds.y + touchBounds.height / 2
  const cdp = await app.context().newCDPSession(app)
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: tx, y: ty }] })
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: tx + 90, y: ty }] })
  const touchRotated = !touchStill.equals(await canvas.screenshot())
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  if (!touchRotated) throw new Error('Touch rotation did not change the rendered view')

  // Exercise the existing local membership and outfit flow in an isolated browser.
  await app.goto(`${origin}/#/s/kuo?yaw=0`)
  await app.reload()
  await app.waitForLoadState('networkidle')
  await app.getByRole('textbox', { name: '별명', exact: true }).fill('조형확인')
  await app.getByRole('button', { name: '가입하기', exact: true }).click()
  await app.getByRole('button', { name: /꾸미기/ }).click()
  const jacketButton = app.getByRole('button', { name: /과잠/ })
  if (await jacketButton.getAttribute('aria-pressed') !== 'true') throw new Error('Membership jacket was not equipped')
  await app.waitForTimeout(1100) // Let the existing celebration finish.
  const dressed = await canvas.screenshot()
  await jacketButton.click()
  const removed = await canvas.screenshot()
  if (dressed.equals(removed) || await jacketButton.getAttribute('aria-pressed') !== 'false') throw new Error('Jacket toggle failed')
  await jacketButton.click()
  if (await jacketButton.getAttribute('aria-pressed') !== 'true') throw new Error('Jacket could not be re-equipped')
  await app.goto(`${origin}/#/s`)
  await app.goto(`${origin}/#/s/kuo?yaw=0`)
  await canvas.waitFor()
  if (await canvas.count() !== 1) throw new Error('Canvas lifecycle regression')
  const interaction = { mouseRotated, touchRotated, outfitToggle: true, remount: true, errors }
  await writeFile(new URL('interaction-check.json', output), JSON.stringify(interaction, null, 2))
  console.log(JSON.stringify({ metrics, interaction }))
  if (errors.length) throw new Error(errors.join('\n'))
} finally {
  await browser.close()
}
