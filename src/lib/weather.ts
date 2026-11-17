// 지금 날씨에 맞는 메뉴 고르기.
// 날씨는 Open-Meteo(무료, 키 없음)에서 한신대 오산캠퍼스 근처 좌표로 받는다. 보내는 것은 이 좌표뿐이다.
//
// 아래 RULES는 화면을 보려고 넣은 임시 규칙입니다. 메뉴 이름에 들어 있는 글자로만 고릅니다.
// 메뉴가 올라온 가게에서만 고르고, 맞는 메뉴가 없으면 아무것도 보여 주지 않습니다.

import { useEffect, useState } from "react"

import type { MenuItem, Store } from "@/data/stores"

const URL =
  "https://api.open-meteo.com/v1/forecast?latitude=37.19&longitude=127.02&current=temperature_2m,weather_code&timezone=Asia%2FSeoul"
const CACHE_KEY = "dreamway:weather"
const CACHE_MS = 30 * 60_000

export type Weather = { temp: number; code: number }
export type WeatherKind = "rain" | "snow" | "cold" | "hot"

const RULES: Record<WeatherKind, { label: string; match: RegExp }> = {
  rain: { label: "비 오는 날", match: /전$/ },
  snow: { label: "눈 오는 날", match: /(국|탕|찌개|육개장)$/ },
  cold: { label: "쌀쌀한 날", match: /(국|탕|찌개|육개장)$/ },
  hot: { label: "더운 날", match: /냉면/ },
}

// WMO 날씨 코드: 51~67·80~82·95~99 비, 71~77·85~86 눈
export function weatherKind(w: Weather): WeatherKind | undefined {
  const c = w.code
  if ((c >= 71 && c <= 77) || c === 85 || c === 86) return "snow"
  if (c >= 51) return "rain"
  if (w.temp <= 10) return "cold"
  if (w.temp >= 27) return "hot"
  return undefined
}

export type WeatherPick = { label: string; temp: number; store: Store; menu: MenuItem }

export function pickForWeather(w: Weather, stores: Store[], now = new Date()): WeatherPick | undefined {
  const kind = weatherKind(w)
  if (!kind) return undefined
  const rule = RULES[kind]
  const found = stores.flatMap((store) =>
    store.menusAreSample
      ? []
      : store.menus.filter((menu) => rule.match.test(menu.name.replace(/\(.*?\)/g, "").trim())).map((menu) => ({ store, menu })),
  )
  if (found.length === 0) return undefined
  // 한 메뉴만 계속 나오지 않게 시간마다 돌아간다
  const turn = Math.floor(now.getTime() / 3_600_000) % found.length
  return { label: rule.label, temp: w.temp, ...found[turn] }
}

export function useWeather(): Weather | undefined {
  const [weather, setWeather] = useState<Weather | undefined>(() => {
    try {
      const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) ?? "null") as { at: number; w: Weather } | null
      return cached && Date.now() - cached.at < CACHE_MS ? cached.w : undefined
    } catch {
      return undefined
    }
  })

  useEffect(() => {
    if (weather) return
    const ctrl = new AbortController()
    fetch(URL, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d: { current?: { temperature_2m?: number; weather_code?: number } }) => {
        const temp = d.current?.temperature_2m
        const code = d.current?.weather_code
        if (typeof temp !== "number" || typeof code !== "number") return
        const w = { temp, code }
        try {
          sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), w }))
        } catch {
          // 저장을 못 해도 화면에는 보여 준다
        }
        setWeather(w)
      })
      .catch(() => {
        // 날씨를 못 받으면 추천 칸을 숨긴다
      })
    return () => ctrl.abort()
  }, [weather])

  return weather
}
