// 쿠오 맵(배경) 목록. 3D 무대는 kuoScenery.ts, 받는 조건은 pages/Kuo.tsx 에 있다.
// sky = 쿠오 칸의 하늘 그라데이션 (위, 아래). 고른 맵에 따라 실행 중에 정해져서 style로 넘긴다.
// 첫 번째(main)가 기본 맵이다. 아무것도 고르지 않았으면 이 맵이 보인다.

export type KuoThemeId = "main" | "spring" | "summer" | "autumn" | "winter"

export const KUO_THEMES: { id: KuoThemeId; name: string; emoji: string; sky: [string, string] }[] = [
  { id: "main", name: "꿈길 동산", emoji: "🌳", sky: ["#efe9fd", "#e2d8fa"] },
  { id: "spring", name: "봄 벚꽃길", emoji: "🌸", sky: ["#fdeef4", "#efe1f6"] },
  { id: "summer", name: "여름 바닷가", emoji: "🏖️", sky: ["#dcf1fb", "#fbe7d5"] },
  { id: "autumn", name: "가을 단풍숲", emoji: "🍁", sky: ["#fdf0e1", "#f6d9c2"] },
  { id: "winter", name: "겨울 눈마을", emoji: "⛄", sky: ["#e9f1fb", "#d3e1f4"] },
]

export const themeOf = (id?: string) => KUO_THEMES.find((t) => t.id === id) ?? KUO_THEMES[0]
