// 오늘의 추천: 홈 맨 위 한 칸에 보여 줄 가게(와 메뉴)를 하나 고른다.
//
// 쓸 수 있는 정보가 많을수록 더 잘 맞춘다.
//   1. 날씨에 맞는 메뉴가 있으면 그 메뉴 (lib/weather.ts)
//   2. 없으면 날마다 한 곳씩 돌아가는 가게. 어느 가게도 늘 빠지지 않게 하려는 것이다
//
// 계획: 로그인이 붙으면 사용자의 음식 취향을 1번 앞에 더한다.
// 추천한 이유(reason)는 화면에 그대로 보여 주고, 나중에 "추천을 보고 실제로 갔는지"를 셀 때도 같이 남긴다.

import { rotateForToday, type MenuItem, type Store } from "@/data/stores"
import { useStores } from "@/lib/state"
import { pickForWeather, useWeather } from "@/lib/weather"

export type Recommendation = {
  store: Store
  /** 메뉴까지 고른 경우에만 있다 */
  menu?: MenuItem
  /** 왜 이것을 권하는지. 화면에 그대로 나온다 */
  reason: string
  /** 이유 옆에 붙이는 짧은 설명 */
  note: string
  kind: "weather" | "rotation"
}

export function useRecommendation(): Recommendation {
  const stores = useStores()
  const weather = useWeather()
  const byWeather = weather && pickForWeather(weather, stores)
  if (byWeather) {
    return {
      store: byWeather.store,
      menu: byWeather.menu,
      reason: `${byWeather.label}엔`,
      note: `지금 오산 ${Math.round(byWeather.temp)}°`,
      kind: "weather",
    }
  }
  return { store: rotateForToday(stores)[0], reason: "오늘의 가게", note: "날마다 바뀌어요", kind: "rotation" }
}
