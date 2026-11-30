// 매장의 기본 정보.
//
// 이름, 종류, 색, 로고, 한 줄 소개, 이야기와 소개 그림, 주소·전화·영업시간·쉬는 날, 메뉴와 가격·메뉴 사진은
// 교수님 웹에서 가져온 값(fromWeb.ts)이 아래 BASE 값 위에 덮어씌워집니다. 교수님 웹이 바뀌면 npm run sync.
// 아직 모르는 것: 도보 시간, 혜택, 처음이면 권하는 메뉴
// 네 곳(태리로제, 유신이네, 나누리, 내가 찜한 닭)의 photo는 예시입니다. 위키미디어 공용의 자유 이용 사진이고 실제 매장 음식이 아닙니다 (출처: sampleCredits.ts)
//
// 모르는 칸은 비워 둡니다. 추측으로 채우지 마세요.
// 사장님 화면에서 고친 내용은 이 값 위에 덮어씌워집니다 (lib/state.ts).

import { FROM_WEB } from "./fromWeb"

export type MenuItem = {
  /** 메뉴판의 묶음 이름 (식사류, 안주류 …) */
  group?: string
  name: string
  /** 원 단위. 확인한 가격만 */
  price?: number
  /** 메뉴 사진 경로 (public/ 아래) */
  image?: string
  /** 교수님 웹에 "AI 참고 이미지"로 표시된 사진 */
  imageIsAi?: boolean
}

export type Store = {
  id: string
  name: string
  category: string
  tagline: string
  /** 가게마다 정해 둔 색 (교수님 웹과 같은 값). 넓은 화면의 가게 카드와 가게 화면에 씁니다 */
  color: string
  /** 가게 그림 로고 (교수님 웹에서 가져옴, public/ 아래) */
  logo?: string
  /** 메뉴판 위에 적는 주문 안내 (교수님 웹과 같은 내용) */
  menuNotes?: string[]
  /** 사진이 없을 때 쓰는 그림 */
  emoji: string
  /** 사진 경로 (public/ 아래) */
  photo?: string
  /** true이면 사진에 "예시"가 붙습니다. 실제 매장 사진으로 바꾸면 지우세요 */
  photoIsSample?: boolean
  /** 매장 QR에 들어가는 코드. 인쇄 전에 새 값으로 바꾸세요 */
  stampCode: string

  /** 가게 이야기. 빈 줄로 문단을 나눕니다 */
  story?: string
  /** 이야기 위에 놓는 그림 (public/ 아래) */
  storyImage?: string
  /** 가게가 알려 준 소개 링크 (네이버 플레이스 등) */
  link?: string
  address?: string
  phone?: string
  hours?: string
  closedOn?: string
  /** 정문에서 걸어서 걸리는 시간(분). 직접 잰 값만. 값이 있을 때만 화면에 나옵니다 */
  walkMinutes?: number
  /** 처음 온 사람에게 권하는 메뉴. 값이 있을 때만 화면에 나옵니다 */
  firstPick?: string
  /** 사장님이 확정한 혜택. 값이 있을 때만 화면에 나옵니다 */
  benefit?: string
  menus: MenuItem[]
  /** true이면 메뉴 옆에 "예시"가 붙습니다 */
  menusAreSample?: boolean
}

const BASE: Store[] = [
  {
    id: "janggeum",
    color: "#A77B27",
    logo: "images/logos/janggeum-2000-20261124-transparent.webp",
    photo: "images/stores/janggeum.webp",
    name: "장금이네 순대국",
    category: "순대국",
    tagline: "따뜻한 한 끼가 생각나는 날",
    emoji: "🍲",
    stampCode: "JG41",
    menus: [],
  },
  {
    id: "terirose",
    color: "#BA5778",
    logo: "images/logos/taerirose-20261126-transparent.webp",
    photo: "images/sample/terirose.jpg",
    photoIsSample: true,
    name: "태리로제",
    category: "로제 떡볶이, 파스타, 닭강정",
    tagline: "오늘의 식탁에 더하는 로제빛",
    emoji: "🍝",
    stampCode: "TR27",
    menuNotes: [
      "떡 선택: 밀떡 · 쌀떡 · 후루룩누들밀떡",
      "맵기 선택: 순한맛 · 보통맛 · 조금매운맛 · 보통매운맛 · 아주매운맛",
      "1–2인 떡볶이 분모자만 변경 시 3,000원 추가",
      "국물·짜장 떡볶이 어묵만 변경 시 1,000원 추가",
      "떡볶이 세트 주문 시 파스타로 변경 가능",
    ],
    menus: [{ name: "로제 파스타" }],
    menusAreSample: true,
  },
  {
    id: "yusin",
    color: "#AE453D",
    logo: "images/logos/yusin-20261122-transparent.webp",
    photo: "images/sample/yusin.jpg",
    photoIsSample: true,
    name: "유신이네",
    category: "삼겹살",
    tagline: "함께 둘러앉아 즐기는 한 끼",
    emoji: "🥓",
    stampCode: "YS63",
    menus: [{ name: "삼겹살" }],
    menusAreSample: true,
  },
  {
    id: "nanuri",
    color: "#365C8D",
    logo: "images/logos/nanuri-20261123-transparent.webp",
    photo: "images/sample/nanuri.jpg",
    photoIsSample: true,
    name: "나누리",
    category: "치킨·호프",
    tagline: "반가운 사람들과 나누는 시간",
    emoji: "🍗",
    stampCode: "NR85",
    menus: [{ name: "치킨" }],
    menusAreSample: true,
  },
  {
    id: "yangsan",
    color: "#256D55",
    logo: "images/logos/yangsan-20261117-transparent.webp",
    photo: "images/stores/yangsan.webp",
    name: "양산골",
    category: "주점",
    tagline: "청춘이 머물다 가고, 추억이 다시 찾아오는 곳",
    emoji: "🍶",
    stampCode: "YG19",
    menus: [],
  },
  {
    id: "jjimdak",
    color: "#CA633A",
    logo: "images/logos/jjimdak-20261119-transparent.webp",
    photo: "images/sample/jjimdak.jpg",
    photoIsSample: true,
    name: "내가 찜한 닭",
    category: "닭요리",
    tagline: "오늘 함께 먹고 싶은 닭요리",
    emoji: "🐔",
    stampCode: "JD52",
    menus: [],
  },
]

// 교수님 웹에서 메뉴를 가져온 가게는 더 이상 예시 메뉴가 아니다
export const STORES: Store[] = BASE.map((s) => {
  const web = FROM_WEB[s.id]
  return { ...s, ...web, ...(web?.menus?.length ? { menusAreSample: false } : {}) }
})

// 순서는 날마다 한 칸씩 돌아갑니다. 어느 매장도 늘 첫 번째거나 마지막이 아니게 하려는 것입니다.
export function rotateForToday<T>(list: T[], now = new Date()): T[] {
  const day = Math.floor(
    (Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - Date.UTC(2026, 0, 1)) / 86_400_000,
  )
  const offset = ((day % list.length) + list.length) % list.length
  return [...list.slice(offset), ...list.slice(0, offset)]
}

export function mapUrl(store: Store): string {
  return `https://map.kakao.com/link/search/${encodeURIComponent(store.address ?? `한신대학교 ${store.name}`)}`
}

// 홈의 가게 분류. 폰과 컴퓨터 화면이 같은 것을 씁니다 (교수님 웹과 같은 묶음).
export const STORE_FILTERS: { name: string; ids?: string[] }[] = [
  { name: "전체" },
  { name: "든든한 한 끼", ids: ["janggeum", "terirose"] },
  { name: "함께 먹는 메뉴", ids: ["yusin", "nanuri", "jjimdak"] },
  { name: "모임하기 좋은 곳", ids: ["yangsan", "yusin", "nanuri"] },
]

/** 분류와 검색어(가게 이름, 종류, 메뉴 이름)로 가게를 거른다 */
export function filterStores(stores: Store[], filter: string, query: string): Store[] {
  const q = query.toLowerCase().replace(/\s/g, "")
  const ids = STORE_FILTERS.find((f) => f.name === filter)?.ids
  return stores.filter((s) => {
    const text = [s.name, s.category, s.tagline, ...s.menus.map((m) => m.name)].join("").toLowerCase().replace(/\s/g, "")
    return text.includes(q) && (!ids || ids.includes(s.id))
  })
}

/** 하트 누른 가게를 앞으로. 나머지 순서는 그대로 둔다 */
export function favoritesFirst(stores: Store[], favorites: string[]): Store[] {
  return [...stores.filter((s) => favorites.includes(s.id)), ...stores.filter((s) => !favorites.includes(s.id))]
}
