// 홈 첫 화면에서 넘어가는 가게 슬라이드. 문구와 순서는 교수님 웹의 것을 그대로 옮겼습니다 (2026-11-29).
// 음식 그림은 public/images/home-hero/<가게 id>.webp 이고 npm run sync 로 다시 받습니다.
// 가게 이름, 로고, 색은 여기 적지 않고 매장 정보(stores.ts)에서 가져옵니다.

/** 한 장이 보이는 시간(초). 일곱 장이 한 바퀴 도는 데 49초 */
export const HERO_SECONDS = 7

export type HeroSlide = {
  /** 가게 id */
  id: string
  /** 그림 속 음식 이름 */
  food: string
  /** 큰 글씨 두 줄. 둘째 줄은 가게 색으로 보인다 */
  headline: [string, string]
  caption: string
  /** 김이 오르는 음식인지 */
  steam: boolean
}

export const HERO_SLIDES: HeroSlide[] = [
  { id: "janggeum", food: "순대국", headline: ["정성으로 끓인,", "따뜻한 한 그릇"], caption: "든든한 한 끼가 생각나는 날", steam: true },
  { id: "terirose", food: "로제떡볶이", headline: ["오늘의 기분은,", "부드러운 로제"], caption: "고소하고 부드러운 로제 한 상", steam: true },
  { id: "yusin", food: "삼겹살 한 판", headline: ["함께 구워 더 맛있는,", "우리의 한 판"], caption: "둘러앉아 나누는 삼겹살의 즐거움", steam: false },
  { id: "nanuri", food: "파후라이드치킨", headline: ["바삭한 한 입,", "즐거운 우리 사이"], caption: "반가운 사람들과 나누는 시간", steam: false },
  { id: "yangsan", food: "부대찌개", headline: ["하루 끝에 나누는,", "푸짐한 한 상"], caption: "학교 가까이, 편안하게 모이는 곳", steam: true },
  { id: "jjimdak", food: "안동찜닭", headline: ["달큰한 한 입,", "마음을 찜한 한 상"], caption: "오늘 함께 먹고 싶은 찜닭 한 상", steam: true },
]
