import { useEffect, useRef, useState } from "react"

import type { Store } from "@/data/stores"

// ───────── 지도 탭 ─────────
// 카카오맵을 화면 안에 띄운다. 키는 .env의 VITE_KAKAO_MAP_KEY (카카오 개발자 앱의 JavaScript 키).
// 키나 주소가 없으면 지도 대신 안내만 보여 준다. 길찾기 버튼은 화면마다 따로 둔다.

const KEY = import.meta.env.VITE_KAKAO_MAP_KEY as string | undefined

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Kakao = any
declare global {
  interface Window {
    kakao?: Kakao
  }
}

let loading: Promise<Kakao> | null = null
function loadKakao(): Promise<Kakao> {
  loading ??= new Promise((resolve, reject) => {
    const s = document.createElement("script")
    s.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${KEY}&autoload=false&libraries=services`
    s.onload = () => window.kakao.maps.load(() => resolve(window.kakao))
    s.onerror = () => {
      loading = null
      reject(new Error("kakao"))
    }
    document.head.appendChild(s)
  })
  return loading
}

export function StoreMap({ store, className }: { store: Store; className?: string }) {
  const box = useRef<HTMLDivElement>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!KEY || !store.address) return
    let gone = false
    loadKakao()
      .then((kakao) => {
        new kakao.maps.services.Geocoder().addressSearch(store.address, (result: { x: string; y: string }[], status: string) => {
          if (gone || !box.current) return
          if (status !== kakao.maps.services.Status.OK) return setFailed(true)
          const at = new kakao.maps.LatLng(result[0].y, result[0].x)
          const map = new kakao.maps.Map(box.current, { center: at, level: 3 })
          new kakao.maps.Marker({ map, position: at })
        })
      })
      .catch(() => !gone && setFailed(true))
    return () => {
      gone = true
    }
  }, [store.address])

  if (!KEY || !store.address || failed)
    return <p className="rounded-3xl bg-card px-5 py-5 text-[15px] text-ink3">{store.address ? "지도를 준비하고 있어요" : "정확한 위치를 확인하고 있어요"}</p>

  return <div ref={box} className={className ?? "h-72 w-full overflow-hidden rounded-3xl bg-wash"} />
}
