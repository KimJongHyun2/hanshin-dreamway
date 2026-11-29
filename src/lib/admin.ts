// 운영진 화면과 사장님 화면이 보는 서버 통계.
// 함수는 supabase/admin.sql 의 admin_overview (운영진만), owner-data.sql 의 store_overview (그 가게의 사장님과 운영진만).

import { useEffect, useState } from "react"

import { useAccount } from "@/lib/state"
import { supabase } from "@/lib/supabase"

/** *_week = 최근 7일, visitors = 도장을 받은 사람 수 */
export type StoreStat = { store_id: string; stamps: number; stamps_week: number; visitors: number; views_week: number; maps_week: number; reviews: number }
export type Overview = { members: number; stores: StoreStat[]; feedback: { id: number; store_id: string; body: string; at: string }[] }

/** null = 불러오는 중, "failed" = 불러오지 못함 */
export function useAdminOverview(): Overview | null | "failed" {
  const { ready, admin } = useAccount()
  const [data, setData] = useState<Overview | null | "failed">(null)

  useEffect(() => {
    if (!supabase || !ready || !admin) return
    let gone = false
    void supabase.rpc("admin_overview").then(({ data, error }) => {
      if (!gone) setData(error ? "failed" : (data as Overview))
    })
    return () => {
      gone = true
    }
  }, [ready, admin])

  return data
}

/** 한 가게의 최근 7일. lastTotal = 그 앞 7일의 살펴봄+길찾기+도장, viaOthers = 다른 가게에 먼저 들렀다가 온 도장 */
export type StoreOverview = { views: number; maps: number; visits: number; last_total: number; via_others: number; feedback: { id: number; body: string; at: string }[] }

/** null = 불러오는 중, "failed" = 불러오지 못함 */
export function useStoreOverview(storeId: string): StoreOverview | null | "failed" {
  const { ready, userId } = useAccount()
  const [data, setData] = useState<StoreOverview | null | "failed">(null)

  useEffect(() => {
    if (!supabase || !ready || !userId) return
    let gone = false
    void supabase.rpc("store_overview", { p_store: storeId }).then(({ data, error }) => {
      if (!gone) setData(error ? "failed" : (data as StoreOverview))
    })
    return () => {
      gone = true
    }
  }, [storeId, ready, userId])

  return data
}

/** 하루치 숫자. day = YYYY-MM-DD (한국 날짜) */
export type DayStat = { day: string; views: number; maps: number; stamps: number; reviews: number }

/** 최근 days일을 오래된 날부터. storeId가 null이면 여섯 가게 전체(운영진만). null = 불러오는 중, "failed" = 불러오지 못함 */
export function useDailyStats(storeId: string | null, days: number): DayStat[] | null | "failed" {
  const { ready, userId } = useAccount()
  const [data, setData] = useState<DayStat[] | null | "failed">(null)

  useEffect(() => {
    if (!supabase || !ready || !userId) return
    let gone = false
    void supabase.rpc("daily_stats", { p_store: storeId, p_days: days }).then(({ data, error }) => {
      if (!gone) setData(error ? "failed" : (data as DayStat[]))
    })
    return () => {
      gone = true
    }
  }, [storeId, days, ready, userId])

  return data
}
