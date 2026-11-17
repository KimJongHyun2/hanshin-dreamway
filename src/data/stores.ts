// 매장의 기본 정보.
//
// 지금 실제 값인 것: 이름, 종류, 한 줄 소개 (프로그램 포스터와 교수님 웹에서 가져옴)
// 양산골과 장금이네는 메뉴와 가격, 메뉴 사진도 교수님 웹에서 가져왔습니다 (fromWeb.ts). 양산골 메뉴 사진은 대부분 AI 참고 이미지입니다. 양산골은 이야기·주소·전화·쉬는 날까지 있습니다.
// 아직 모르는 것: 나머지 네 곳의 메뉴와 연락처, 여섯 곳 모두의 영업시간·도보 시간·혜택
// 나머지 네 곳의 사진은 예시입니다. 위키미디어 공용의 자유 이용 사진이고 실제 매장 음식이 아닙니다 (출처: sampleCredits.ts)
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
    photo: "images/stores/janggeum.webp",
    name: "장금이네",
    category: "순대국",
    tagline: "따뜻한 한 끼가 생각나는 날",
    emoji: "🍲",
    stampCode: "JG41",
    menus: [],
  },
  {
    id: "terirose",
    photo: "images/sample/terirose.jpg",
    photoIsSample: true,
    name: "테리로제",
    category: "로제 파스타",
    tagline: "오늘의 식탁에 더하는 로제빛",
    emoji: "🍝",
    stampCode: "TR27",
    menus: [{ name: "로제 파스타" }],
    menusAreSample: true,
  },
  {
    id: "yusin",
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

export const STORES: Store[] = BASE.map((s) => ({ ...s, ...FROM_WEB[s.id] }))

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
