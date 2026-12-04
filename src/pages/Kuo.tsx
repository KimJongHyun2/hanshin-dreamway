import { useEffect, useMemo, useRef, useState, type FormEvent } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { HangerIcon, IslandIcon, RankingIcon, RiceBowl01Icon, Ticket01Icon } from "@hugeicons/core-free-icons"

import { STORES } from "@/data/stores"
import type { KuoStage, ShownStage } from "@/kuo3d"
import type { KuoWear } from "@/kuoModel"
import { KUO_THEMES, themeOf, type KuoThemeId } from "@/kuoThemes"
import { BOARD, claimCraving, cravingSlot, feedKuo, pickCraving, firstStamps, joinDreamway, kuoFoods, nameKuo, ticketsLeft, TICKET_PER_REVIEW, drawGacha, shrinkKuo, useAccount, useAppState, useStores, wearKuo, type CouponUse, type Stamp } from "@/lib/state"
import { supabase } from "@/lib/supabase"
import { Btn, Icon, SectionTitle, Thumb, cx, fieldClass, toast } from "@/ui"

// ───────── 쿠오 키우기 ─────────
// 도장을 받을 때마다 그 가게의 먹이가 하나 생기고, 먹이를 주면 쿠오가 자란다.
// 처음에는 알이고, 부화하면 선물로 과잠을 받는다. 나머지 꾸미기는 출석·가게 돌기·성장·뽑기로 열린다.
//
// 아래 숫자, 단계 이름, 꾸미기 종류는 바꿀 수 있는 값입니다. 바꿀 때는 여기만 고치면 됩니다.
// 쿠오 모형은 kuo3d.ts, kuoModel.ts 에 있습니다.

/** at = 그 단계가 되는 먹이 수 (누적). 1~4학년처럼 네 단계: 알 → 아기 → 꼬마 → 대장 */
const LEVELS = [
  { at: 0, name: "쿠오 알" },
  // 첫 리뷰에 부화, 음료 쿠폰(3번째) 받고 한 번 더 오면 꼬마, 10개면 대장
  { at: 1, name: "아기 쿠오" },
  { at: 4, name: "꼬마 쿠오" },
  { at: 10, name: "대장 쿠오" },
]

export function levelOf(fedCount: number) {
  let i = 0
  while (i + 1 < LEVELS.length && fedCount >= LEVELS[i + 1].at) i++
  const next = LEVELS[i + 1]
  const percent = next ? ((fedCount - LEVELS[i].at) / (next.at - LEVELS[i].at)) * 100 : 100
  return { level: i + 1, name: LEVELS[i].name, next, percent }
}

/** 몸 단계. 0 = 알, 1 = 아기, 2 = 꼬마, 3 = 대장 (레벨 1~4) */
export function stageOf(level: number): ShownStage {
  return Math.min(Math.max(level - 1, 0), 3) as ShownStage
}

/** 보여 줄 단계. 고른 크기(wear.size)가 있으면 지금 단계 안에서 그것을 쓴다 */
export function shownStage(fedCount: number, wear: KuoWear): ShownStage {
  const max = stageOf(levelOf(fedCount).level)
  const picked = wear.size == null ? NaN : Number(wear.size)
  return picked >= 0 && picked < max ? (picked as ShownStage) : max
}

/** ?stage=0~3 으로 저장값을 바꾸지 않고 단계를 확인한다 */
export function stageFromParam(value: string | null): ShownStage | null {
  return value === "0" || value === "1" || value === "2" || value === "3" ? (Number(value) as ShownStage) : null
}

const SIZES = [[0, "알"], [1, "아기"], [2, "꼬마"], [3, "대장"]] as const

/** 꾸미기가 열리는지 판단할 때 쓰는 값. attend = 출석한 날 (YYYY-MM-DD) */
type Progress = { visited: number; stamps: Stamp[]; attend: string[]; stage: number }

/** 뽑기로만 받는 굿즈 */
const GACHA_ONLY = () => false
/** 크리스마스 이브·크리스마스에 출석 */
const christmas = (attend: string[]) => attend.some((d) => d.endsWith("-12-24") || d.endsWith("-12-25"))
/** 끝판왕: 가게 6곳 도장판을 모두 채움 */
const allBoards = (stamps: Stamp[]) => STORES.every((s) => stamps.filter((x) => x.storeId === s.id).length >= BOARD)

/**
 * 꾸미기 12개. slot이 같은 것은 하나만 쓸 수 있다. hint = 잠겨 있을 때 보여 줄 조건.
 * ready = 3D 모형이 있는지. 모형이 아직 없으면 "준비 중"으로 막아 둔다 (모형을 만들면 true로 바꾼다)
 * 받는 길: 자라면서(과잠·책가방·날개), 출석(모자·선글라스·목도리), 가게 돌기(헤드폰·학사모), 크리스마스(산타), 끝판왕(왕관), 뽑기(후드티)
 */
const ITEMS: { id: string; slot: keyof KuoWear; name: string; emoji: string; hint: string; ready: boolean; open: (p: Progress) => boolean }[] = [
  { id: "jacket", slot: "body", name: "과잠", emoji: "🧥", hint: "알이 부화하면", ready: true, open: (p) => p.stage >= 1 },
  { id: "cap", slot: "head", name: "모자", emoji: "🧢", hint: "첫 출석", ready: true, open: (p) => p.attend.length >= 1 },
  { id: "sunglasses", slot: "face", name: "선글라스", emoji: "🕶️", hint: "출석 3일", ready: true, open: (p) => p.attend.length >= 3 },
  { id: "scarf", slot: "neck", name: "목도리", emoji: "🧣", hint: "출석 7일", ready: true, open: (p) => p.attend.length >= 7 },
  { id: "headphones", slot: "head", name: "헤드폰", emoji: "🎧", hint: "가게 2곳", ready: true, open: (p) => p.visited >= 2 },
  { id: "backpack", slot: "back", name: "책가방", emoji: "🎒", hint: "꼬마 쿠오", ready: true, open: (p) => p.stage >= 2 },
  { id: "santahat", slot: "head", name: "산타 모자", emoji: "🎅", hint: "크리스마스 출석", ready: true, open: (p) => christmas(p.attend) },
  { id: "santasuit", slot: "body", name: "산타 옷", emoji: "🎄", hint: "크리스마스 출석", ready: true, open: (p) => christmas(p.attend) },
  { id: "hoodie", slot: "body", name: "후드티", emoji: "👕", hint: "뽑기", ready: true, open: GACHA_ONLY },
  { id: "crown", slot: "head", name: "왕관", emoji: "👑", hint: "끝판왕: 도장판 모두", ready: true, open: (p) => allBoards(p.stamps) },
  { id: "gradcap", slot: "head", name: "학사모", emoji: "🎓", hint: `${STORES.length}곳 모두`, ready: true, open: (p) => p.visited >= STORES.length },
  { id: "wings", slot: "back", name: "날개", emoji: "🪽", hint: "대장 쿠오", ready: true, open: (p) => p.stage >= 3 },
]

/** 뽑기에서 안 나오는 것 (끝판왕 선물) */
const NOT_IN_GACHA = new Set(["crown"])

/** 맵(배경) 5개를 받는 조건. 이름·하늘색·3D는 kuoThemes.ts, kuoScenery.ts */
const MAP_OPEN: Record<KuoThemeId, { hint: string; open: (p: Progress) => boolean }> = {
  main: { hint: "처음부터", open: () => true },
  spring: { hint: "출석 7일", open: (p) => p.attend.length >= 7 },
  summer: { hint: "가게 3곳", open: (p) => p.visited >= 3 },
  autumn: { hint: "뽑기", open: GACHA_ONLY },
  winter: { hint: "크리스마스 출석", open: (p) => christmas(p.attend) },
}

/** 뽑기통에 들어가는 굿즈: 꾸미기와 맵 (기본 맵은 뺀다) */
export const GOODS = [
  ...ITEMS.map((i) => ({ id: i.id, name: i.name, emoji: i.emoji })),
  ...KUO_THEMES.filter((t) => t.id !== "main").map((t) => ({ id: t.id, name: t.name, emoji: t.emoji })),
]

/** 뽑기로 받은 굿즈 id */
export const wonGoods = (coupons: CouponUse[]) => new Set(coupons.flatMap((c) => (c.kind === "gacha" && c.item ? [c.item] : [])))

/** 뽑기에서 나올 수 있는 것: 아직 조건으로도 뽑기로도 안 가진 굿즈. 지금은 모두 같은 확률 */
export function gachaPool(p: { stamps: Stamp[]; attend: string[]; fedCount: number; coupons: CouponUse[] }) {
  const progress: Progress = { visited: firstStamps(p.stamps).size, stamps: p.stamps, attend: p.attend, stage: stageOf(levelOf(p.fedCount).level) }
  const won = wonGoods(p.coupons)
  const open = new Set([...ITEMS.filter((i) => i.open(progress)).map((i) => i.id), ...KUO_THEMES.filter((t) => MAP_OPEN[t.id].open(progress)).map((t) => t.id)])
  return GOODS.filter((g) => !open.has(g.id) && !won.has(g.id) && !NOT_IN_GACHA.has(g.id)).map((g) => g.id)
}

const PANELS = ["feed", "wear", "map", "gacha", "rank"] as const
type Panel = (typeof PANELS)[number]

/** 넓은 화면(960px 이상)인지. 순위표를 오른쪽에 둘지 정한다 */
function useWide() {
  const query = "(min-width: 960px)"
  const [wide, setWide] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const m = window.matchMedia(query)
    const on = () => setWide(m.matches)
    m.addEventListener("change", on)
    return () => m.removeEventListener("change", on)
  }, [])
  return wide
}

export function StudentKuo() {
  const wide = useWide()
  const stores = useStores()
  const { stamps, kuo, member, attend, coupons, cravings } = useAppState()
  const { master, ready } = useAccount()
  const [nick, setNick] = useState("")
  const [naming, setNaming] = useState<string | null>(null)
  // 도장 수첩의 "뽑으러 가기"로 오면 ?panel=gacha
  const [panel, setPanel] = useState<Panel>(() => {
    const p = new URLSearchParams(window.location.hash.split("?")[1] ?? "").get("panel")
    return PANELS.includes(p as Panel) ? (p as Panel) : "feed"
  })

  const box = useRef<HTMLDivElement>(null)
  const stage = useRef<KuoStage | null>(null)
  const [no3d, setNo3d] = useState(false)
  // 미리보기: 주소 끝에 ?try=cap,jacket 을 붙이면 아직 안 열린 꾸미기도 입혀 볼 수 있다.
  // ?yaw=1.57 처럼 각도(라디안)를 주면 그 방향으로 세워 둔다 (옆·뒤 모습 확인용).
  // ?clay 를 붙이면 색과 무늬 없이 형태만 보여 준다
  const [params, setParams] = useSearchParams()
  const [walking, setWalking] = useState(() => params.get("walk") === "1")
  const [showRig, setShowRig] = useState(false)
  // A temporary sandbox, not an account role: never write test actions to storage.
  const adminTest = params.get("admin") === "1"
  const [testFed, setTestFed] = useState<typeof kuo.fed>([])
  const [testWear, setTestWear] = useState<typeof kuo.wear>({ body: "jacket" })
  const activeKuo = adminTest ? { fed: testFed, wear: testWear } : kuo
  const toggleAdminTest = () => {
    setParams((previous) => {
      const next = new URLSearchParams(previous)
      if (adminTest) next.delete("admin")
      else next.set("admin", "1")
      next.delete("try")
      return next
    })
  }
  const tryOn = params.get("try")
  const wear = useMemo(() => {
    if (adminTest) return testWear
    if (!tryOn) return kuo.wear
    const picked: KuoWear = {}
    for (const id of tryOn.split(",")) {
      const item = ITEMS.find((i) => i.id === id)
      if (item) picked[item.slot] = item.id
    }
    return picked
  }, [adminTest, testWear, tryOn, kuo.wear])
  // ?stage=2로 저장값을 바꾸지 않고 체형을 확인한다.
  const stageParam = params.get("stage")
  const growth = stageFromParam(stageParam) ?? shownStage(activeKuo.fed.length, wear)
  // ?theme=winter 로 저장값을 바꾸지 않고 맵을 확인한다
  const theme = themeOf(params.get("theme") ?? wear.theme)
  const liveStageOptions = useRef({ wear, walking, growth, theme: theme.id, showRig: adminTest && showRig })
  liveStageOptions.current = { wear, walking, growth, theme: theme.id, showRig: adminTest && showRig }

  // 3D는 이 화면에 들어올 때만 불러온다
  useEffect(() => {
    let gone = false
    import("@/kuo3d")
      .then(({ mountKuo }) => {
        if (gone || !box.current) return
        const yaw = Number(params.get("yaw"))
        stage.current = mountKuo(box.current, liveStageOptions.current.growth, params.has("yaw") && Number.isFinite(yaw) ? yaw : undefined, params.has("clay"), {
          theme: liveStageOptions.current.theme,
        })
        if (!stage.current) setNo3d(true)
        else {
          stage.current.setWear(liveStageOptions.current.wear)
          stage.current.setWalking(liveStageOptions.current.walking)
          stage.current.setRigVisible(liveStageOptions.current.showRig)
        }
      })
      .catch(() => setNo3d(true))
    return () => {
      gone = true
      stage.current?.dispose()
      stage.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    stage.current?.setWear(wear)
  }, [wear])

  useEffect(() => { stage.current?.setWalking(walking) }, [walking])
  useEffect(() => { stage.current?.setStage(growth) }, [growth])
  useEffect(() => { stage.current?.setTheme(theme.id) }, [theme.id])
  useEffect(() => { stage.current?.setRigVisible(adminTest && showRig) }, [adminTest, showRig])

  const foods = kuoFoods(stamps, kuo.fed, cravings)
  const foodCount = [...foods.values()].reduce((a, b) => a + Math.max(b, 0), 0)
  // 마스터 계정은 먹이가 무제한이다 (서버 feed_kuo도 받아 준다)
  const unlimited = adminTest || master
  const visited = firstStamps(stamps).size
  const { level, name, next, percent } = levelOf(activeKuo.fed.length)
  const pantry = unlimited ? stores : stores.filter((s) => (foods.get(s.id) ?? 0) > 0)
  const progress: Progress = { visited, stamps, attend, stage: stageOf(level) }
  // 마스터 계정(supabase/master.sql)은 꾸미기와 맵이 전부 열린다
  const won = wonGoods(coupons)
  const tickets = ticketsLeft(stamps, coupons, master)
  const isOpen = (item: (typeof ITEMS)[number]) => adminTest || master || won.has(item.id) || item.open(progress)
  const opened = ITEMS.filter(isOpen).length
  const isMapOpen = (id: KuoThemeId) => adminTest || master || won.has(id) || MAP_OPEN[id].open(progress)
  const mapsOpened = KUO_THEMES.filter((t) => isMapOpen(t.id)).length

  // 조건이 바뀌어 잠긴 꾸미기·맵은 벗긴다 (내 기록을 다 불러온 뒤에만)
  useEffect(() => {
    if (!ready || adminTest || master) return
    for (const item of ITEMS) if (kuo.wear[item.slot] === item.id && !isOpen(item)) wearKuo(item.slot, null)
    if (kuo.wear.theme && !isMapOpen(kuo.wear.theme as KuoThemeId)) wearKuo("theme", null)
  })

  const join = (e: FormEvent) => {
    e.preventDefault()
    if (!nick.trim()) return
    joinDreamway(nick.trim())
    stage.current?.cheer()
    toast("가입했어요")
  }
  const lastFed = stores.find((s) => s.id === activeKuo.fed[activeKuo.fed.length - 1]?.storeId)

  const feed = (storeId: string, food: string) => {
    // 먹는 장면을 먼저 시작해야, 자랄 차례일 때 다 먹은 뒤에 자란다
    stage.current?.feed(storeId)
    if (adminTest) setTestFed((previous) => [...previous, { storeId, at: Date.now() }])
    else feedKuo(storeId)
    const after = levelOf(activeKuo.fed.length + 1)
    let afterShown = stageOf(after.level)
    // 작은 모습을 골라 둔 채 먹이를 주면 한 단계씩 자란다 (자란 단계까지 오면 고른 값을 지운다)
    if (!adminTest && kuo.wear.size != null) {
      const nextSize = Math.min(Number(kuo.wear.size) + 1, afterShown)
      wearKuo("size", nextSize >= afterShown ? null : String(nextSize))
      afterShown = nextSize as ShownStage
    }
    // 부화 선물: 과잠을 바로 입는다
    const hatched = levelOf(activeKuo.fed.length).level === 0 && after.level > 0
    if (hatched && !adminTest && !kuo.wear.body) wearKuo("body", "jacket")
    toast(
      hatched
        ? "알이 부화했어요! 선물로 과잠을 받았어요"
        : growth === 0 && afterShown > 0
        ? "알이 부화했어요! 아기 쿠오가 태어났어요"
        : afterShown > growth
          ? `${LEVELS[afterShown].name}가 됐어요`
          : growth === 0
            ? `알이 ${food}을(를) 먹었어요. 곧 부화할 것 같아요`
            : `쿠오가 ${food}을(를) 먹었어요`,
    )
  }

  // 넓은 화면: 쿠오 칸은 전처럼 가운데 그대로 두고, 오른쪽 빈자리에 순위표를 늘 펼쳐 둔다
  return (
    <div className="min-[960px]:grid min-[960px]:grid-cols-[minmax(0,1fr)_480px_minmax(0,1fr)] min-[960px]:items-start min-[960px]:gap-6">
    <div className="px-5 pt-3 min-[960px]:col-start-2 min-[960px]:overflow-hidden min-[960px]:rounded-[28px] min-[960px]:pb-10 min-[960px]:ring-1 min-[960px]:ring-line">
      {(import.meta.env.DEV || adminTest) && (
        <div className="mb-3 rounded-2xl border border-[#cbbbe9] bg-[#f5f0ff] p-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[14px] font-bold text-[#5b3fa6]">{adminTest ? "관리자 테스트 모드 · ON" : "쿠오 테스트"}</p>
            <Btn tone="line" size="sm" onClick={toggleAdminTest}>{adminTest ? "테스트 종료" : "전체 잠금 해제"}</Btn>
          </div>
          {adminTest && (
            <>
              <p className="mt-2 text-[12px] text-ink2">모든 꾸미기와 먹이 무제한 · 테스트 기록은 저장되지 않아요.</p>
              <button type="button" className="mt-2 text-[12px] font-semibold text-[#5b3fa6] underline" onClick={() => { setTestFed([]); setTestWear({ body: "jacket" }) }}>테스트 초기화</button>
            </>
          )}
        </div>
      )}
      {/* 하늘색은 고른 맵에 따라 바뀐다 */}
      <div className="overflow-hidden rounded-3xl" style={{ background: `linear-gradient(${theme.sky[0]}, ${theme.sky[1]})` }}>
        <div className="flex items-center justify-between px-5 pt-5 text-[13px] font-semibold text-[#5b3fa6]">
          <span>{unlimited ? "먹이 무제한" : `먹이 ${foodCount}개`}</span>
          <span>다녀온 가게 {visited}곳</span>
        </div>

        {!adminTest && <KuoCraving onGot={() => stage.current?.cheer()} />}
        <div ref={box} className="relative h-[340px] w-full">
          {no3d && (
            <div className="absolute inset-0 grid place-items-center">
              <div className="grid size-40 place-items-center rounded-full bg-card text-[30px] font-bold text-[#5b3fa6]">쿠오</div>
            </div>
          )}
        </div>

        <div className="px-5 pb-5 text-center">
          {naming != null ? (
            <form
              className="mx-auto flex max-w-[280px] gap-2"
              onSubmit={(e) => { e.preventDefault(); nameKuo(naming); setNaming(null) }}
            >
              <input
                value={naming}
                onChange={(e) => setNaming(e.target.value)}
                maxLength={10}
                autoFocus
                autoComplete="off"
                aria-label="쿠오 이름"
                placeholder="쿠오 이름"
                className={cx(fieldClass, "min-w-0 flex-1 text-ink")}
              />
              <Btn type="submit" tone="ink" size="sm">저장</Btn>
            </form>
          ) : (
            <div className="flex items-center justify-center gap-1.5">
              <p className="min-w-0 truncate text-[24px] font-bold">{kuo.wear.name ?? (member ? `${member.nick}의 쿠오` : "쿠오")}</p>
              {!adminTest && (
                <button
                  type="button"
                  aria-label="이름 짓기"
                  title="이름 짓기"
                  className="grid size-8 shrink-0 place-items-center rounded-full border border-[#5b3fa6]/20 bg-white/80 text-[#5b3fa6] active:scale-95"
                  onClick={() => setNaming(kuo.wear.name ?? "")}
                >
                  {/* 연필 */}
                  <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4Z" />
                    <path d="m13.5 6.5 4 4" />
                  </svg>
                </button>
              )}
            </div>
          )}
          <p className="mt-0.5 text-[12px] text-ink3">끌어서 돌려 볼 수 있어요</p>
          <div className="mt-3 flex justify-center gap-2">
            <Btn tone="line" size="sm" disabled={no3d} aria-pressed={walking} onClick={() => setWalking((value) => !value)}>{walking ? "멈추기" : "산책시키기"}</Btn>
            <Btn tone="line" size="sm" disabled={no3d} onClick={() => stage.current?.cheer()}>깡총!</Btn>
          </div>
          {/* 크기 고르기. 자란 단계까지만 열린다 */}
          {!adminTest && stageOf(level) > 0 && (
            <div role="radiogroup" aria-label="쿠오 크기" className="mx-auto mt-3 flex w-fit rounded-full bg-white/70 p-1">
              {SIZES.map(([size, label]) => {
                const locked = size > stageOf(level)
                return (
                  <button
                    key={size}
                    type="button"
                    role="radio"
                    aria-checked={growth === size}
                    disabled={locked}
                    onClick={() => wearKuo("size", size === stageOf(level) ? null : String(size))}
                    className={cx(
                      "rounded-full px-3.5 py-1.5 text-[13px] font-semibold",
                      growth === size ? "bg-[#5b3fa6] text-white" : "text-ink2",
                      locked && "opacity-35",
                    )}
                  >
                    {label}
                  </button>
                )
              })}
            </div>
          )}
          {adminTest && (
            <label className="mt-3 inline-flex items-center gap-2 text-[12px] text-[#5b3fa6]">
              <input type="checkbox" checked={showRig} onChange={(e) => setShowRig(e.target.checked)} />뼈대 보기
            </label>
          )}
        </div>
      </div>

      {/* 가입 안내 */}
      {!member && !adminTest && (
        <form onSubmit={join} className="mt-3 rounded-3xl bg-[#4b2e91] p-5 text-white">
          <p className="text-[18px] font-bold">꿈길에 가입하고 쿠오를 키워요</p>
          <p className="mt-1 text-[14px] text-white/75">닉네임만 정하면 끝이에요. 알이 부화하면 과잠을 드려요.</p>
          <div className="mt-4 flex gap-2">
            <input
              value={nick}
              onChange={(e) => setNick(e.target.value)}
              maxLength={10}
              autoComplete="off"
              aria-label="닉네임"
              placeholder="닉네임"
              className={cx(fieldClass, "min-w-0 flex-1 text-ink")}
            />
            <Btn type="submit" tone="line" disabled={!nick.trim()}>
              가입하기
            </Btn>
          </div>
        </form>
      )}

      {/* 레벨 */}
      <div className="mt-3 flex items-center gap-4 rounded-3xl bg-card p-4">
        {lastFed ? (
          <Thumb store={lastFed} className="size-14 shrink-0 rounded-2xl" size={20} />
        ) : (
          <div className="grid size-14 shrink-0 place-items-center rounded-2xl bg-wash text-ink3">
            <Icon icon={RiceBowl01Icon} size={26} />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-2">
            <p className="truncate text-[15px] font-bold">
              레벨 {level} {name}
            </p>
            <p className="shrink-0 text-[15px] font-bold tabular-nums">{Math.round(percent)}%</p>
          </div>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-wash">
            <div className="h-full rounded-full bg-[#7c5cd6] transition-[width] duration-500" style={{ width: `${percent}%` }} />
          </div>
          <div className="mt-1.5 flex items-center justify-between gap-2">
            <p className="min-w-0 truncate text-[12px] text-ink3">
              {next ? `먹이 ${next.at - activeKuo.fed.length}개를 더 주면 ${level === 1 ? "부화해요" : next.name}` : "다 자랐어요"}
            </p>
            {/* 마스터 계정만: 한 레벨 내리기 (시연용) */}
            {master && !adminTest && level > 1 && (
              <button type="button" className="shrink-0 rounded-full border border-[#5b3fa6]/25 px-2.5 py-1 text-[12px] font-semibold text-[#5b3fa6] active:scale-95" onClick={() => shrinkKuo(LEVELS[level - 2].at)}>
                레벨 내리기
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 밥 주기 / 꾸미기 / 맵 / 뽑기 / 순위 */}
      <div className="mt-3 grid grid-cols-5 gap-1.5 min-[960px]:grid-cols-4">
        {(
          [
            { id: "feed", icon: RiceBowl01Icon, title: "밥 주기", sub: unlimited ? "무제한" : `${foodCount}개` },
            { id: "wear", icon: HangerIcon, title: "꾸미기", sub: `${opened}/${ITEMS.length}` },
            { id: "map", icon: IslandIcon, title: "맵", sub: `${mapsOpened}/${KUO_THEMES.length}` },
            { id: "gacha", icon: Ticket01Icon, title: "뽑기", sub: master ? "시연" : `티켓 ${tickets}` },
            { id: "rank", icon: RankingIcon, title: "순위", sub: "먹이 수" },
          ] as const
        ).map((b) => (
          <button
            key={b.id}
            type="button"
            aria-pressed={panel === b.id}
            onClick={() => setPanel(b.id)}
            className={cx(
              "relative flex min-w-0 flex-col items-center rounded-2xl bg-card px-1 py-3 transition-opacity active:opacity-70",
              b.id === "rank" && "min-[960px]:hidden",
              panel === b.id && "ring-2 ring-[#7c5cd6] ring-inset",
            )}
          >
            <Icon icon={b.icon} size={26} className="text-[#5b3fa6]" />
            <span className="mt-1 text-[13px] font-bold whitespace-nowrap">{b.title}</span>
            <span className="max-w-full truncate text-[11px] text-ink3">{b.sub}</span>
            {b.id === "gacha" && tickets > 0 && !master && <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-seal" />}
          </button>
        ))}
      </div>

      {panel === "feed" ? (
        <section className="mt-6">
          <SectionTitle aside={adminTest ? "모든 먹이 무제한" : "도장 하나에 먹이 하나"}>먹이</SectionTitle>
          {pantry.length > 0 ? (
            <ul className="divide-y divide-line rounded-3xl bg-card px-5">
              {pantry.map((s) => (
                <li key={s.id} className="flex items-center gap-3 py-3.5">
                  <Thumb store={s} className="size-12 shrink-0 rounded-xl" size={18} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[16px] font-bold">{s.category}</p>
                    <p className="truncate text-[13px] text-ink3">
                      {s.name} · {adminTest ? "무제한" : `${foods.get(s.id)}개`}
                    </p>
                  </div>
                  <Btn tone="ink" size="sm" onClick={() => feed(s.id, s.category)}>
                    주기
                  </Btn>
                </li>
              ))}
            </ul>
          ) : (
            <div className="rounded-3xl bg-card p-5">
              <p className="text-[15px] text-ink2">지금은 먹이가 없어요. 가게에 들러 도장을 받으면 그 가게 음식이 먹이로 생겨요.</p>
              <Link to="/s/trail" className="mt-3 inline-block text-[15px] font-semibold text-leaf-deep">
                꿈길 보러 가기
              </Link>
            </div>
          )}
        </section>
      ) : panel === "wear" ? (
        <section className="mt-6">
          <SectionTitle aside={adminTest ? "전체 잠금 해제" : "머리·얼굴·목·몸·등 하나씩"}>꾸미기</SectionTitle>
          <ul className="grid grid-cols-4 gap-2">
            {ITEMS.map((item) => {
              const open = isOpen(item)
              const on = wear[item.slot] === item.id
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    disabled={!open || !item.ready}
                    aria-pressed={on}
                    onClick={() => {
                      if (adminTest) setTestWear((previous) => ({ ...previous, [item.slot]: on ? undefined : item.id }))
                      else wearKuo(item.slot, on ? null : item.id)
                    }}
                    className={cx(
                      "flex w-full flex-col items-center rounded-2xl bg-card px-1 py-3.5 transition-opacity active:opacity-70",
                      on && "ring-2 ring-[#7c5cd6] ring-inset",
                    )}
                  >
                    <span className={cx("text-[30px] leading-none", (!open || !item.ready) && "opacity-25 grayscale")}>{item.emoji}</span>
                    <span className="mt-2 w-full truncate text-center text-[13px] font-bold">{item.name}</span>
                    <span className="w-full truncate text-center text-[11px] text-ink3">{!open ? item.hint : !item.ready ? "준비 중" : on ? "쓰는 중" : "쓰기"}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      ) : panel === "gacha" ? (
        <KuoGacha />
      ) : panel === "rank" ? (
        // 넓은 화면은 오른쪽에 순위표가 늘 있어서 여기서는 숨긴다
        adminTest || wide ? null : <KuoRanking />
      ) : (
        <section className="mt-6">
          <SectionTitle aside={adminTest ? "전체 잠금 해제" : "쿠오가 사는 곳"}>맵</SectionTitle>
          <ul className="grid grid-cols-2 gap-2.5">
            {KUO_THEMES.map((t) => {
              const open = isMapOpen(t.id)
              const on = theme.id === t.id
              return (
                <li key={t.id}>
                  <button
                    type="button"
                    disabled={!open}
                    aria-pressed={on}
                    onClick={() => {
                      // 꿈길 동산은 기본 맵이라 저장값을 비워 둔다
                      const id = t.id === "main" ? undefined : t.id
                      if (adminTest) setTestWear((previous) => ({ ...previous, theme: id }))
                      else wearKuo("theme", id ?? null)
                    }}
                    className={cx("w-full overflow-hidden rounded-2xl bg-card text-left transition-opacity active:opacity-70", on && "ring-2 ring-[#7c5cd6]")}
                  >
                    {/* 맵의 하늘색을 그대로 보여 주는 작은 창 */}
                    <span className={cx("grid h-20 place-items-center text-[38px] leading-none", !open && "opacity-30 grayscale")} style={{ background: `linear-gradient(${t.sky[0]}, ${t.sky[1]})` }}>
                      {t.emoji}
                    </span>
                    <span className="block px-3.5 pt-2.5 text-[14px] font-bold">{t.name}</span>
                    <span className="block px-3.5 pb-3 text-[12px] text-ink3">{!open ? MAP_OPEN[t.id].hint : on ? "지금 맵" : "고르기"}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      )}
    </div>
    {!adminTest && wide && (
      <aside className="sticky top-6 col-start-3">
        <KuoRanking />
      </aside>
    )}
    </div>
  )
}

type RankRow = { rank: number; nick: string; kuo_name: string | null; wear: KuoWear | null; fed: number; me: boolean }

const rankKey = (r: RankRow) => `${r.rank}-${r.nick}-${r.me}`

// 순위 1~3등 메달 색
const MEDAL = ["bg-[#f6d77a] text-[#7a5a00]", "bg-[#dfe3ea] text-[#4a5160]", "bg-[#f1c5a0] text-[#7a4318]"]

// 쿠오 순위표. 준 먹이 총수로 줄 세운다 (supabase/ranking.sql). 서버가 없으면 보여 주지 않는다.
// 목록은 한 줄씩 작게(순위·작은 쿠오·닉네임·먹이), 누르면 상세 창에 꾸민 쿠오와 자세한 정보
/** 오전 11:30, 오후 5:30부터 한 시간 동안 쿠오가 먹고 싶은 메뉴를 말한다. 확인하면 그 가게 먹이 하나 */
function KuoCraving({ onGot }: { onGot: () => void }) {
  const stores = useStores()
  const { cravings, member } = useAppState()
  const { userId } = useAccount()
  const [now, setNow] = useState(() => Date.now())
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 20_000)
    return () => window.clearInterval(id)
  }, [])
  // 미리보기: 개발 서버이거나 주소 끝에 ?crave 를 붙이면 시간과 상관없이 말풍선을 보여 준다 (받기는 서버가 시간을 봐서 막는다)
  const [params] = useSearchParams()
  const slot = cravingSlot(now) ?? (import.meta.env.DEV || params.has("crave") ? { key: `preview-${new Date(now).toDateString()}`, label: "점심" } : null)
  const pick = slot && pickCraving(stores, userId ?? member?.nick ?? "guest", slot.key)
  const got = slot && cravings.find((c) => c.slot === slot.key)

  // 열린 시간(11:30, 17:30부터 한 시간)이 아니면 아무것도 띄우지 않는다
  if (!slot || !pick) return null

  const claim = async () => {
    setBusy(true)
    const result = await claimCraving(slot.key, pick.store.id, pick.menu.name)
    setBusy(false)
    if (result === "got") {
      onGot()
      toast(`${pick.store.name} 먹이를 하나 받았어요`)
    } else if (result === "already") toast("이번엔 이미 받았어요")
    else if (result === "closed") toast("시간이 지났어요. 다음에 또 말할게요")
    else toast("받지 못했어요. 다시 눌러 주세요")
  }

  return (
    // 쿠오 칸 바로 위에 둔다. 쿠오와 겹치지 않는다
    <div className="mt-2 -mb-3 flex justify-center px-4">
      {/* 동그란 말풍선. 아래 꼬리가 쿠오를 가리킨다 */}
      <div className="relative z-10 flex max-w-full items-center gap-2.5 rounded-[50%] bg-card px-8 py-3.5 shadow-sm after:absolute after:-bottom-1.5 after:left-1/2 after:size-4 after:-translate-x-1/2 after:rotate-45 after:rounded-br-md after:bg-card">
        <img src={pick.menu.image} alt="" draggable={false} className="size-11 shrink-0 rounded-full object-cover" />
        <div className="min-w-0">
          <p className="truncate text-[11px] font-semibold text-[#5b3fa6]">오늘 {slot.label} · {pick.store.name}</p>
          <p className="text-[14px] leading-snug font-bold break-keep">{pick.menu.name} 먹고 싶어!</p>
          <button type="button" disabled={busy || !!got} onClick={claim} className="relative z-10 mt-1.5 rounded-full bg-leaf px-3 py-1 text-[12px] font-bold text-white transition active:scale-95 disabled:bg-wash disabled:text-ink3">
            {got ? "먹이를 받았어요" : "확인하고 먹이 받기"}
          </button>
        </div>
      </div>
    </div>
  )
}

function KuoRanking() {
  const { userId } = useAccount()
  const { kuo } = useAppState()
  const [rows, setRows] = useState<RankRow[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [picked, setPicked] = useState<string | null>(null)
  const [sheet, setSheet] = useState(false)
  const thumbs = useKuoThumbs(rows)

  // 내가 밥을 주면 다시 불러온다
  useEffect(() => {
    if (!supabase || !userId) return
    let gone = false
    supabase.rpc("kuo_ranking", { p_limit: 100 }).then(({ data, error }) => {
      if (gone) return
      if (error) setFailed(true)
      else setRows((data ?? []) as RankRow[])
    })
    return () => { gone = true }
  }, [userId, kuo.fed.length])

  if (!supabase || !userId) return null
  const shown = rows?.find((r) => rankKey(r) === picked) ?? rows?.[0]

  return (
    <section className="mt-6">
      <SectionTitle aside="준 먹이 수">쿠오 순위</SectionTitle>
      {failed ? (
        <p className="rounded-3xl bg-card p-5 text-[15px] text-ink2">순위를 불러오지 못했어요.</p>
      ) : rows == null ? (
        <p className="rounded-3xl bg-card p-5 text-[15px] text-ink3">불러오는 중</p>
      ) : rows.length === 0 ? (
        <p className="rounded-3xl bg-card p-5 text-[15px] text-ink2">아직 밥을 준 쿠오가 없어요.</p>
      ) : (
        // 몇백 명이어도 되게 한 줄씩 촘촘히, 칸 안에서만 스크롤. 누르면 상세 창이 뜬다
        <ol className="max-h-[70vh] divide-y divide-line overflow-y-auto rounded-3xl bg-card px-2 py-1">
          {rows.map((r) => (
            <li key={rankKey(r)}>
              <button
                type="button"
                onClick={() => { setPicked(rankKey(r)); setSheet(true) }}
                className={cx("flex w-full items-center gap-2.5 rounded-xl px-2 py-1.5 text-left hover:bg-wash", r.me && "bg-[#f5f0ff]")}
              >
                <span className={cx("grid size-7 shrink-0 place-items-center rounded-full text-[13px] font-bold tabular-nums", r.rank <= 3 ? MEDAL[r.rank - 1] : "text-ink3")}>
                  {r.rank}
                </span>
                <span className="size-10 shrink-0 overflow-hidden rounded-full bg-linear-to-b from-[#f5f0ff] to-[#e9e0fb]">
                  {thumbs[rankKey(r)] && <img src={thumbs[rankKey(r)]} alt="" className="size-full scale-[1.8] object-cover" />}
                </span>
                <span className="min-w-0 flex-1 truncate text-[15px] font-bold">{r.nick}</span>
                {r.me && <span className="shrink-0 rounded-md bg-[#efe9fd] px-1.5 py-0.5 text-[11px] font-semibold text-[#5b3fa6]">나</span>}
                <span className="shrink-0 text-[13px] whitespace-nowrap tabular-nums text-ink3">먹이 {r.fed.toLocaleString("ko-KR")}</span>
              </button>
            </li>
          ))}
        </ol>
      )}

      {/* 누르면 뜨는 상세 창: 폰은 아래에서, 넓은 화면은 가운데 */}
      {sheet && shown && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 min-[960px]:items-center" onClick={() => setSheet(false)}>
          <div className="animate-rise w-full max-w-[420px] rounded-t-3xl bg-paper p-4 pb-[calc(16px+env(safe-area-inset-bottom))] min-[960px]:rounded-3xl min-[960px]:pb-4" onClick={(e) => e.stopPropagation()}>
            <RankKuoCard row={shown} />
            <Btn tone="line" className="mt-3 w-full" onClick={() => setSheet(false)}>
              닫기
            </Btn>
          </div>
        </div>
      )}
    </section>
  )
}

/** 순위표의 작은 쿠오 그림. 화면 밖에 3D를 하나만 띄워 한 사람씩 찍는다 */
function useKuoThumbs(rows: RankRow[] | null) {
  const [thumbs, setThumbs] = useState<Record<string, string>>({})
  useEffect(() => {
    if (!rows?.length) return
    let gone = false
    const box = document.createElement("div")
    box.style.cssText = "position:fixed;left:-10000px;top:0;width:160px;height:160px"
    document.body.appendChild(box)
    let mounted: KuoStage | null = null
    import("@/kuo3d")
      .then(({ mountKuo }) => {
        if (gone) return
        mounted = mountKuo(box, 1, -0.25, false, { clouds: false, island: false })
        if (!mounted) return
        const shots: Record<string, string> = {}
        for (const r of rows) {
          const wear = r.wear ?? {}
          mounted.setStage(shownStage(r.fed, wear))
          mounted.setWear(wear)
          shots[rankKey(r)] = mounted.snapshot()
        }
        if (!gone) setThumbs(shots)
      })
      .catch(() => {})
    return () => {
      gone = true
      mounted?.dispose()
      box.remove()
    }
  }, [rows])
  return thumbs
}

/** 입고 있는 꾸미기 (맵·이름·크기는 뺀다) */
function wornItems(wear: KuoWear | null) {
  if (!wear) return []
  return ITEMS.filter((i) => wear[i.slot] === i.id)
}

// 순위표에서 고른 사람. 그 사람의 맵 위에 꾸민 그대로 3D로 보여 주고 자세한 정보를 붙인다
function RankKuoCard({ row }: { row: RankRow }) {
  const wear = row.wear ?? {}
  const theme = themeOf(wear.theme)
  const worn = wornItems(row.wear)
  const info: [string, string][] = [
    ["쿠오 이름", row.kuo_name || `${row.nick}의 쿠오`],
    ["단계", levelOf(row.fed).name],
    ["준 먹이", `${row.fed.toLocaleString("ko-KR")}개`],
    ["꾸미기", worn.length ? worn.map((i) => `${i.emoji} ${i.name}`).join("  ") : "없음"],
    ["맵", `${theme.emoji} ${theme.name}`],
  ]
  return (
    <div className="overflow-hidden rounded-3xl bg-card">
      <div className="relative h-[240px]" style={{ background: `linear-gradient(${theme.sky[0]}, ${theme.sky[1]})` }}>
        <KuoViewer key={rankKey(row)} wear={wear} stage={shownStage(row.fed, wear)} theme={theme.id} />
        <span className={cx("absolute top-3 left-3 rounded-full px-3 py-1 text-[13px] font-bold", row.rank <= 3 ? MEDAL[row.rank - 1] : "bg-white/80 text-ink2")}>
          {row.rank}등
        </span>
      </div>
      <div className="p-5">
        <p className="truncate text-[20px] font-bold">
          {row.nick}
          {row.me && <span className="ml-1.5 align-middle text-[13px] font-semibold text-[#5b3fa6]">나</span>}
        </p>
        <dl className="mt-3 space-y-2">
          {info.map(([label, value]) => (
            <div key={label} className="flex gap-3 text-[14px]">
              <dt className="w-16 shrink-0 text-ink3">{label}</dt>
              <dd className="min-w-0 flex-1 break-keep text-ink">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  )
}

// 남의 쿠오를 보는 작은 3D 창. 끌어서 돌려 볼 수 있다
function KuoViewer({ wear, stage, theme }: { wear: KuoWear; stage: ShownStage; theme: string }) {
  const box = useRef<HTMLDivElement>(null)
  const [no3d, setNo3d] = useState(false)
  useEffect(() => {
    let gone = false
    let mounted: KuoStage | null = null
    import("@/kuo3d")
      .then(({ mountKuo }) => {
        if (gone || !box.current) return
        mounted = mountKuo(box.current, stage, undefined, false, { clouds: false, theme })
        if (!mounted) setNo3d(true)
        else mounted.setWear(wear)
      })
      .catch(() => setNo3d(true))
    return () => {
      gone = true
      mounted?.dispose()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  if (no3d) return <div className="grid size-full place-items-center text-[15px] text-ink3">3D를 볼 수 없는 기기예요</div>
  return <div ref={box} className="size-full" />
}

// 쿠오 뽑기. 도장 수첩의 뽑기 티켓을 여기서 쓴다. 아직 없는 꾸미기·맵 하나가 나온다.
// 누르면 기계가 흔들리고 → 구슬이 떨어져 통통 튀고 → 펑 터지면서 굿즈가 나온다. 서버에는 누를 때 바로 남긴다
type GachaPhase = "idle" | "shake" | "drop" | "pop" | "done"
const GACHA_STEPS: [GachaPhase, number][] = [["shake", 700], ["drop", 1300], ["pop", 450]]

function KuoGacha() {
  const { coupons, stamps, attend, kuo } = useAppState()
  const { master } = useAccount()
  const tickets = ticketsLeft(stamps, coupons, master)
  const [phase, setPhase] = useState<GachaPhase>("idle")
  const [prizeId, setPrizeId] = useState<string>()
  const [dup, setDup] = useState(false)
  const prize = GOODS.find((g) => g.id === prizeId)
  const timers = useRef<number[]>([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const draw = async () => {
    // 모든 굿즈가 같은 확률로 나온다. 이미 가진 것이 나오면 꽝 (마스터는 다 가지고 있어 늘 꽝)
    const fresh = new Set(gachaPool({ stamps, attend, fedCount: kuo.fed.length, coupons }))
    const pool = GOODS.map((g) => g.id)
    // 움직임과 서버 저장을 같이 시작하고, 둘 다 끝나면 결과를 보여 준다
    setPhase("shake")
    const shown = new Promise<void>((done) => {
      let at = 0
      GACHA_STEPS.forEach(([step, ms], i) => {
        if (i > 0) timers.current.push(window.setTimeout(() => setPhase(step), at))
        at += ms
      })
      timers.current.push(window.setTimeout(done, at))
    })
    const [r] = await Promise.all([drawGacha(pool), shown])
    if (r.result === "used") {
      setPrizeId(r.item)
      setDup(master || !fresh.has(r.item ?? ""))
      return setPhase("done")
    }
    setPhase("idle")
    toast(r.result === "not-yet" ? "뽑기 티켓이 없어요" : "뽑지 못했어요. 잠시 뒤에 다시 해 주세요")
  }

  return (
    <section className="mt-6">
      <SectionTitle aside={master ? "시연용 무제한" : `남은 티켓 ${tickets}장`}>뽑기</SectionTitle>
      <div className="overflow-hidden rounded-3xl bg-[#efe9fd] px-5 py-6 text-center">
        <div className="relative mx-auto h-[250px] w-[200px]">
          {phase === "done" && prize ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="animate-stamp">
                <span className={cx("animate-gacha-float block text-[84px] leading-none", dup && "opacity-60 grayscale")}>{prize.emoji}</span>
              </div>
              <p className="animate-rise mt-4 text-[20px] font-bold">{dup ? "꽝!" : prize.name}</p>
              <p className="animate-rise text-[14px] text-ink2">{dup ? `${prize.name}은(는) 이미 가지고 있어요` : "을(를) 받았어요! 꾸미기·맵에서 써 보세요"}</p>
            </div>
          ) : (
            <>
              <div className={cx("origin-bottom", phase === "shake" && "animate-gacha-shake")}>
                <GachaMachine />
              </div>
              {/* 나오는 구슬 */}
              {(phase === "drop" || phase === "pop") && (
                <div className="absolute bottom-0 left-1/2 -ml-[22px] size-11">
                  {phase === "drop" ? (
                    <span className="animate-gacha-drop block size-11 rounded-full bg-linear-to-b from-[#f2a2c0] from-50% to-white to-50% ring-2 ring-[#d97aa0]" />
                  ) : (
                    <>
                      <span className="animate-gacha-pop absolute inset-0 rounded-full bg-white" />
                      <span className="animate-gacha-pop absolute inset-0 rounded-full ring-4 ring-[#f2a2c0]" />
                    </>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {phase === "done" ? (
          <Btn tone="line" className="mt-5 w-full" onClick={() => setPhase("idle")}>
            확인
          </Btn>
        ) : phase === "idle" ? (
          tickets > 0 ? (
            <Btn className="mt-5 w-full" onClick={draw}>
              🎟️ 티켓 1장으로 뽑기
            </Btn>
          ) : (
            <p className="mt-5 text-[14px] text-ink2">{TICKET_PER_REVIEW ? "리뷰를 남기면 뽑기 티켓이 생겨요" : "도장 6개를 채우면 뽑기 티켓이 생겨요"}</p>
          )
        ) : (
          <p className="mt-5 text-[14px] font-semibold text-[#5b3fa6]">두근두근…</p>
        )}
      </div>
    </section>
  )
}

// 뽑기 기계 그림. 둥근 통 안에 구슬, 아래에 손잡이와 구슬 나오는 곳
function GachaMachine() {
  const balls: [number, number, string][] = [
    [62, 92, "#f2a2c0"], [100, 84, "#a8d8f0"], [138, 94, "#f6e08a"],
    [50, 128, "#b8e3b0"], [86, 122, "#d6c2f5"], [124, 126, "#f9c49a"], [158, 130, "#a8d8f0"],
    [70, 158, "#f6e08a"], [108, 160, "#f2a2c0"], [144, 160, "#b8e3b0"],
  ]
  return (
    <svg viewBox="0 0 200 210" className="h-[210px] w-[200px]" aria-hidden="true">
      {/* 뚜껑 */}
      <rect x="62" y="18" width="76" height="20" rx="10" fill="#7c5cd6" />
      {/* 통 */}
      <circle cx="100" cy="112" r="80" fill="#ffffff" fillOpacity="0.75" stroke="#5b3fa6" strokeWidth="4" />
      {balls.map(([x, y, c], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="17" fill={c} />
          <circle cx={x - 6} cy={y - 6} r="4" fill="#ffffff" fillOpacity="0.8" />
        </g>
      ))}
      <path d="M48 70 A70 70 0 0 1 92 40" fill="none" stroke="#ffffff" strokeWidth="8" strokeLinecap="round" />
      {/* 받침 */}
      <path d="M44 176 H156 L166 210 H34 Z" fill="#7c5cd6" />
      <rect x="40" y="170" width="120" height="14" rx="7" fill="#5b3fa6" />
      {/* 손잡이 */}
      <circle cx="136" cy="196" r="9" fill="#f6e08a" stroke="#5b3fa6" strokeWidth="3" />
      {/* 구슬 나오는 곳 */}
      <rect x="76" y="188" width="40" height="22" rx="8" fill="#3d2a75" />
    </svg>
  )
}

