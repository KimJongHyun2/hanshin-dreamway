// 교수님 웹의 매장 정보를 받아 src/data/fromWeb.ts와 public/images 아래 사진을 다시 만듭니다.
// 메뉴북(쪽 그림)도 받아 public/menu-books 와 src/data/menuBooks.ts 를 다시 만듭니다.
// 실행: npm run sync
//
// 교수님 웹에 없는 값은 만들지 않습니다. 비어 있으면 비어 있는 대로 둡니다.

import { mkdir, writeFile } from "node:fs/promises"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

import sharp from "sharp"

const SITE = "https://hanshin-dreamway.sonicdutchcoffee.chatgpt.site"
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..")
// 이야기가 아직 없는 매장에 교수님 웹이 넣어 두는 자리 채움 문장
const PLACEHOLDER = "자세한 매장 이야기를 곧 만나보세요"
const IMAGE_PATH = /^\/images\/(menus\/[a-z0-9-]+|stores|logos|home-hero)\/[A-Za-z0-9._-]+\.(webp|png|jpg|jpeg)$/
// 사장님 화면에서 올린 파일. 가게 소개 그림이 이 주소로 온다 (2~3MB짜리 PNG)
const UPLOAD_PATH = /^\/api\/media\/[a-z0-9-]+\/[A-Za-z0-9._-]+\.(webp|png|jpg|jpeg)$/

const res = await fetch(`${SITE}/api/stores`, { headers: { "User-Agent": "Mozilla/5.0" } })
if (!res.ok) throw new Error(`매장 정보를 받지 못했습니다 (${res.status})`)
const { stores } = await res.json()

const images = new Set()
const local = (path) => {
  if (!path) return undefined
  if (!IMAGE_PATH.test(path)) return undefined
  images.add(path)
  return path.slice(1)
}
// 올린 가게 소개 그림은 가로 1600px 이하의 webp로 줄여서 images/stores/<가게 id>-intro.webp 로 둔다
const uploads = new Map()
const intro = (id, path) => {
  if (!path || !UPLOAD_PATH.test(path)) return local(path)
  const target = `images/stores/${id}-intro.webp`
  uploads.set(path, target)
  return target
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
    name: text(s.name),
    category: text(s.category),
    color: text(s.color),
    logo: local(s.logo),
    tagline: text(s.tagline),
    story,
    storyImage: intro(s.id, s.introImage),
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

// 홈 첫 화면의 넘어가는 그림에 쓰는 가게별 음식 그림 (문구는 src/data/heroSlides.ts)
for (const s of stores) local(`/images/home-hero/${s.id}.webp`)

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

for (const [path, target] of uploads) {
  const r = await fetch(SITE + path, { headers: { "User-Agent": "Mozilla/5.0" } })
  if (!r.ok) {
    failed++
    console.warn(`가게 소개 그림을 받지 못했습니다: ${path} (${r.status})`)
    continue
  }
  const file = join(ROOT, "public", target)
  await mkdir(dirname(file), { recursive: true })
  await sharp(Buffer.from(await r.arrayBuffer())).resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 82 }).toFile(file)
}

// ───────── 메뉴북 ─────────
// 교수님 웹은 가게마다 /menu-books/<가게 id>-<날짜>/ 아래에 쪽 그림(page-01.webp …)과 쪽 목록(book.json)을 둔다. PDF도 있지만 가져오지 않는다.
// 폴더 이름의 날짜는 교수님 웹의 화면 코드 안에만 적혀 있어서, 첫 화면이 불러오는 스크립트에서 찾아낸다.
// 쪽 그림은 public/menu-books/<가게 id>/ 에 두고, 쪽 목록은 src/data/menuBooks.ts 로 만든다. 넘겨 보는 화면은 pages/MenuBook.tsx.
const get = (path) => fetch(SITE + path, { headers: { "User-Agent": "Mozilla/5.0" } })
const html = await (await get("/")).text()
const folders = new Map()
for (const src of new Set([...html.matchAll(/(?:src|href)="([^"]+\.js)"/g)].map((m) => m[1]))) {
  const js = await (await get(src)).text()
  for (const [, folder, id] of js.matchAll(/\/menu-books\/(([a-z]+)-[0-9]+)\//g)) folders.set(id, folder)
}
const books = {}
let bookFiles = 0
for (const s of stores) {
  const folder = folders.get(s.id)
  if (!folder) continue
  const base = `/menu-books/${folder}/`
  const r = await get(base + "book.json")
  if (!r.ok) {
    failed++
    console.warn(`메뉴북을 받지 못했습니다: ${s.name} (${r.status})`)
    continue
  }
  const book = await r.json()
  const dir = `menu-books/${s.id}`
  await mkdir(join(ROOT, "public", dir), { recursive: true })
  // 주소 끝의 ?v=... 를 떼고 파일 이름만 남긴다
  const name = (ref) => ref.replace(/^\.\//, "").replace(/\?.*$/, "")
  const save = async (ref) => {
    if (!ref || !/^[A-Za-z0-9._-]+$/.test(name(ref))) return undefined
    const file = await get(base + name(ref))
    if (!file.ok) {
      failed++
      console.warn(`메뉴북 파일을 받지 못했습니다: ${base}${name(ref)} (${file.status})`)
      return undefined
    }
    await writeFile(join(ROOT, "public", dir, name(ref)), Buffer.from(await file.arrayBuffer()))
    bookFiles++
    return `${dir}/${name(ref)}`
  }
  const pages = []
  for (const p of book.pages) {
    const image = await save(p.image)
    if (!image) continue
    const items = (p.items ?? []).map((x) => `${x.name} ${x.price.toLocaleString("ko-KR")}원`).join(", ")
    pages.push({ title: p.title, image, alt: p.title + (items ? `. ${items}` : ""), width: p.width, height: p.height })
  }
  books[s.id] = { title: book.title, updated: book.updated, pages }
}
await writeFile(
  join(ROOT, "src/data/menuBooks.ts"),
  `// 교수님 웹(${SITE.replace("https://", "")})에 올라온 메뉴북의 쪽 목록입니다. 쪽 그림은 public/menu-books 아래에 있습니다.
// ${today}에 가져왔습니다. 손으로 고치지 마세요. 교수님 웹이 바뀌면 npm run sync 로 다시 가져옵니다.

export type MenuBookPage = {
  title: string
  /** 쪽 그림 경로 (public/ 아래) */
  image: string
  /** 그림을 못 보는 사람에게 읽어 줄 말: 쪽 제목과 그 쪽의 메뉴·가격 */
  alt: string
  width: number
  height: number
}

export type MenuBook = {
  title: string
  /** 교수님 웹에 적힌 고친 날 (YYYY-MM-DD) */
  updated: string
  pages: MenuBookPage[]
}

export const MENU_BOOKS: Record<string, MenuBook> = ${JSON.stringify(books, null, 2)}
`,
  "utf8",
)

for (const s of stores) {
  const e = out[s.id]
  console.log(`${s.name}: 메뉴 ${e.menus?.length ?? 0}개, 이야기 ${e.story ? "있음" : "없음"}, 소개 그림 ${e.storyImage ? "있음" : "없음"}, 메뉴북 ${books[s.id]?.pages.length ?? 0}쪽`)
}
console.log(`메뉴북 파일 ${bookFiles}개 받음`)
console.log(`사진 ${images.size + uploads.size - failed}장 받음${failed ? `, ${failed}장 실패` : ""}`)
if (failed) process.exitCode = 1
