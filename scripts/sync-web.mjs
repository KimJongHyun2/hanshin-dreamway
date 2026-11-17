// 교수님 웹의 매장 정보를 받아 src/data/fromWeb.ts와 public/images 아래 사진을 다시 만듭니다.
// 실행: npm run sync
//
// 교수님 웹에 없는 값은 만들지 않습니다. 비어 있으면 비어 있는 대로 둡니다.

import { mkdir, writeFile } from "node:fs/promises"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const SITE = "https://hanshin-dreamway.sonicdutchcoffee.chatgpt.site"
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..")
// 이야기가 아직 없는 매장에 교수님 웹이 넣어 두는 자리 채움 문장
const PLACEHOLDER = "자세한 매장 이야기를 곧 만나보세요"
const IMAGE_PATH = /^\/images\/(menus\/[a-z0-9-]+|stores)\/[A-Za-z0-9._-]+\.(webp|png|jpg|jpeg)$/

const res = await fetch(`${SITE}/api/stores`, { headers: { "User-Agent": "Mozilla/5.0" } })
if (!res.ok) throw new Error(`매장 정보를 받지 못했습니다 (${res.status})`)
const { stores } = await res.json()

const images = new Set()
const local = (path) => {
  if (!path) return undefined
  if (!IMAGE_PATH.test(path)) return undefined // 올린 파일(/api/media/...) 등은 건너뜁니다
  images.add(path)
  return path.slice(1)
}
const text = (v) => (typeof v === "string" && v.trim() ? v.trim() : undefined)

const out = {}
for (const s of stores) {
  const description = text(s.description)
  const story =
    description && !description.includes(PLACEHOLDER)
      ? description
          .replace(/\r/g, "")
          .split("\n")
          .map((l) => l.trimEnd())
          .join("\n")
      : undefined
  const entry = {
    tagline: text(s.tagline),
    story,
    storyImage: local(s.introImage),
    address: text(s.address),
    phone: text(s.phone),
    hours: text(s.hours),
    closedOn: text(s.holiday),
    link: text(s.instagram),
    menus: (s.menus ?? []).map((m) => ({
      group: text(m.category),
      name: m.name,
      price: typeof m.price === "number" ? m.price : undefined,
      image: local(m.image),
      imageIsAi: m.imageCaption === "AI 참고 이미지" ? true : undefined,
    })),
  }
  if (entry.menus.length === 0) delete entry.menus
  out[s.id] = entry
}

const today = new Date().toISOString().slice(0, 10)
const filled = stores.filter((s) => (s.menus ?? []).length > 0).map((s) => s.name)
const file = `// 교수님 웹(${SITE.replace("https://", "")})에 올라온 매장 정보를 그대로 옮긴 것입니다.
// ${today}에 가져왔습니다. 메뉴가 있는 매장: ${filled.join(", ") || "없음"}
// 손으로 고치지 마세요. 교수님 웹이 바뀌면 npm run sync 로 다시 가져옵니다.

import type { Store } from "./stores"

export const FROM_WEB: Record<string, Partial<Store>> = ${JSON.stringify(out, null, 2)}
`
await writeFile(join(ROOT, "src/data/fromWeb.ts"), file, "utf8")

let failed = 0
for (const path of images) {
  const r = await fetch(SITE + path, { headers: { "User-Agent": "Mozilla/5.0" } })
  if (!r.ok) {
    failed++
    console.warn(`사진을 받지 못했습니다: ${path} (${r.status})`)
    continue
  }
  const target = join(ROOT, "public", path)
  await mkdir(dirname(target), { recursive: true })
  await writeFile(target, Buffer.from(await r.arrayBuffer()))
}

for (const s of stores) {
  const e = out[s.id]
  console.log(`${s.name}: 메뉴 ${e.menus?.length ?? 0}개, 이야기 ${e.story ? "있음" : "없음"}`)
}
console.log(`사진 ${images.size - failed}장 받음${failed ? `, ${failed}장 실패` : ""}`)
if (failed) process.exitCode = 1
