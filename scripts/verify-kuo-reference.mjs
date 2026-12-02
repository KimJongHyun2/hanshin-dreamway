// PowerShell에서 Vite를 켠 뒤 원본과 최종형을 비교한다.
import { execFileSync } from 'node:child_process'
import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import sharp from 'sharp'
const { chromium } = await import(process.env.KUO_PLAYWRIGHT || 'playwright')
const origin = process.env.KUO_URL || 'http://127.0.0.1:5174'
const output = new URL('../artifacts/kuo-reverse.local/', import.meta.url)
await mkdir(new URL('reference/', output), { recursive: true })
for (const name of ['kuoSoft.ts', 'kuoModel.ts', 'kuoRig.ts', 'kuo3d.ts']) {
  let text = execFileSync('git', ['show', `314b978:src/${name}`], { encoding: 'utf8' })
  if (name === 'kuoRig.ts') text = text.replace('./data/kuoWalk.json', '/src/data/kuoWalk.json')
  await writeFile(new URL(`reference/${name}`, output), text)
}
const browser = await chromium.launch({ headless: true, executablePath: process.env.KUO_CHROMIUM })
const errors = []
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 440 } })
  page.on('pageerror', e => errors.push(e.message))
  await page.goto(origin)
  await page.waitForLoadState('networkidle')
  const metrics = await page.evaluate(async () => {
    const THREE = await import('/node_modules/three/build/three.module.js')
    const { buildKuo } = await import('/src/kuoModel.ts')
    const { buildKuo: original } = await import('/artifacts/kuo-reverse.local/reference/kuoModel.ts')
    document.body.innerHTML = ''
    document.body.style.cssText = 'margin:0;background:#eeeaf5'
    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
    renderer.setSize(1200, 440)
    renderer.setClearColor(0xeeeaf5)
    document.body.appendChild(renderer.domElement)
    const scene = new THREE.Scene()
    scene.add(new THREE.HemisphereLight(0xffffff, 0xece6fa, 1.65))
    const key = new THREE.DirectionalLight(0xffffff, 2)
    key.position.set(-3, 4, 6); scene.add(key)
    const rim = new THREE.DirectionalLight(0xe6dcff, 0.5)
    rim.position.set(-3, 2, -3); scene.add(rim)
    const camera = new THREE.PerspectiveCamera(28, 400 / 440, 0.1, 50)
    camera.position.set(0, 1.1, 11.4); camera.lookAt(0, 0.8, 0)
    const models = [buildKuo(false, 1), buildKuo(false, 2), buildKuo(false, 3)]
    const reference = original()
    const meshes = model => { const result = []; model.root.traverse(o => { if (o.isSkinnedMesh) result.push(o) }); return result }
    const originalMeshes = meshes(reference), finalMeshes = meshes(models[2])
    const geometry = []
    for (let i = 0; i < 4; i++) for (const name of ['position', 'normal', 'uv', 'skinWeight', 'skinIndex']) {
      const a = originalMeshes[i].geometry.attributes[name].array, b = finalMeshes[i].geometry.attributes[name].array
      let error = 0
      if (a.length === b.length) for (let j = 0; j < a.length; j++) error = Math.max(error, Math.abs(a[j] - b[j]))
      else error = Infinity
      geometry.push({ part: i, attribute: name, originalCount: a.length, finalCount: b.length, error })
    }
    const heights = models.map(model => {
      model.root.updateMatrixWorld(true); model.rig.skeleton.update()
      const box = new THREE.Box3(), v = new THREE.Vector3()
      model.root.traverseVisible(o => {
        if (!o.isMesh) return
        const p = o.geometry.attributes.position
        for (let i = 0; i < p.count; i++) {
          v.fromBufferAttribute(p, i)
          if (o.isSkinnedMesh) o.applyBoneTransform(i, v)
          box.expandByPoint(v.applyMatrix4(o.matrixWorld))
        }
      })
      return { height: box.max.y - box.min.y, floor: box.min.y }
    })
    window.review = { THREE, scene, camera, renderer, models, reference }
    return { geometry, heights }
  })
  for (const stage of [1, 2, 3]) for (const mode of ['views', 'outfits', 'outfits-side', 'outfits-back']) {
    await page.evaluate(({ stage, mode }) => {
      const { scene, camera, renderer, models } = window.review
      for (const model of models) scene.remove(model.root)
      const model = models[stage - 1]; scene.add(model.root)
      renderer.setScissorTest(true)
      for (let col = 0; col < 3; col++) {
        model.setWear(mode === 'views' ? {} : [{ body: 'jacket', neck: 'scarf' }, { head: 'cap' }, { head: 'crown' }][col])
        model.root.rotation.y = mode === 'views' ? [0, Math.PI / 2, Math.PI][col] : mode === 'outfits-side' ? Math.PI / 2 : mode === 'outfits-back' ? Math.PI : 0
        renderer.setViewport(col * 400, 0, 400, 440); renderer.setScissor(col * 400, 0, 400, 440)
        renderer.render(scene, camera)
      }
    }, { stage, mode })
    await page.screenshot({ path: fileURLToPath(new URL(`stage-${stage}-${mode}.png`, output)) })
  }
  const pixels = []
  for (const [mode, wear] of Object.entries({ base: {}, jacket: { body: 'jacket' }, scarf: { body: 'jacket', neck: 'scarf' }, cap: { head: 'cap' }, crown: { head: 'crown' } })) {
    for (const version of ['reference', 'final']) {
      const data = await page.evaluate(({ version, wear }) => {
        const { scene, camera, renderer, models, reference } = window.review
        for (const model of [...models, reference]) scene.remove(model.root)
        const model = version === 'reference' ? reference : models[2]
        scene.add(model.root); model.setWear(wear)
        for (let col = 0; col < 3; col++) {
          model.root.rotation.y = [0, Math.PI / 2, Math.PI][col]
          renderer.setViewport(col * 400, 0, 400, 440); renderer.setScissor(col * 400, 0, 400, 440)
          renderer.render(scene, camera)
        }
        return renderer.domElement.toDataURL().split(',')[1]
      }, { version, wear })
      await writeFile(new URL(`${mode}-${version}.png`, output), Buffer.from(data, 'base64'))
    }
    const a = await sharp(fileURLToPath(new URL(`${mode}-reference.png`, output))).raw().toBuffer()
    const b = await sharp(fileURLToPath(new URL(`${mode}-final.png`, output))).raw().toBuffer()
    let changed = 0, maxError = 0
    for (let i = 0; i < a.length; i++) { const delta = Math.abs(a[i] - b[i]); if (delta) changed++; maxError = Math.max(maxError, delta) }
    pixels.push({ mode, changedChannels: changed, maxError })
  }
  await page.setViewportSize({ width: 700, height: 340 })
  await page.evaluate(async () => {
    window.review.renderer.dispose()
    const { mountKuo } = await import('/src/kuo3d.ts')
    const { mountKuo: original } = await import('/artifacts/kuo-reverse.local/reference/kuo3d.ts')
    document.body.innerHTML = '<div id="original"></div><div id="final"></div>'
    document.body.style.display = 'flex'
    for (const el of document.body.children) { el.style.width = '350px'; el.style.height = '340px' }
    window.stages = [original(document.querySelector('#original'), 0), mountKuo(document.querySelector('#final'), 3, 0)]
  })
  const stagePixels = []
  for (const [mode, wear] of Object.entries({ base: {}, jacket: { body: 'jacket' }, scarf: { body: 'jacket', neck: 'scarf' }, cap: { head: 'cap' }, crown: { head: 'crown' } })) {
    await page.evaluate(async wear => {
      window.stages.forEach(stage => stage.setWear(wear))
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    }, wear)
    const a = await sharp(await page.locator('#original').screenshot()).raw().toBuffer()
    const b = await sharp(await page.locator('#final').screenshot()).raw().toBuffer()
    let changed = 0
    for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) changed++
    stagePixels.push({ mode, changedChannels: changed })
    await page.screenshot({ path: fileURLToPath(new URL(`stage-comparison-${mode}.png`, output)) })
  }
  await page.evaluate(() => window.stages.forEach(stage => stage.dispose()))
  await writeFile(new URL('reference-check.json', output), JSON.stringify({ ...metrics, pixels, stagePixels, errors }, null, 2))
  console.log(JSON.stringify({ ...metrics, pixels, stagePixels, errors }))
  assert(metrics.geometry.every(g => g.error === 0), '최종형 메시가 원본과 같아야 한다')
  assert(pixels.every(p => p.changedChannels === 0), '최종형 화면이 원본과 같아야 한다')
  assert(stagePixels.every(p => p.changedChannels === 0), '카메라와 그림자도 원본과 같아야 한다')
  const [baby, middle, adult] = metrics.heights
  assert(baby.height / adult.height > 0.55 && baby.height / adult.height < 0.65)
  assert(middle.height / adult.height > 0.75 && middle.height / adult.height < 0.85)
  assert.deepEqual(errors, [])
} finally { await browser.close() }
