import { useEffect, useMemo, useRef, useState, type FormEvent } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { HangerIcon, IslandIcon, RiceBowl01Icon } from "@hugeicons/core-free-icons"

import { STORES } from "@/data/stores"
import type { KuoStage } from "@/kuo3d"
import type { KuoWear } from "@/kuoModel"
import { KUO_THEMES, themeOf, type KuoThemeId } from "@/kuoThemes"
import { feedKuo, firstStamps, joinDreamway, kuoFoods, nameKuo, shrinkKuo, useAccount, useAppState, useStores, wearKuo, type Stamp } from "@/lib/state"
import { Btn, Icon, SectionTitle, Thumb, cx, fieldClass, toast } from "@/ui"

// ───────── 쿠오 키우기 ─────────
// 도장을 받을 때마다 그 가게의 먹이가 하나 생기고, 먹이를 주면 쿠오가 자란다.
// 처음에는 맨몸이고, 꿈길에 가입하면 선물로 과잠을 받는다. 나머지 꾸미기는 도장·리뷰·성장에 따라 열린다.
//
// 아래 숫자, 단계 이름, 꾸미기 종류는 바꿀 수 있는 값입니다. 바꿀 때는 여기만 고치면 됩니다.
// 쿠오 모형은 kuo3d.ts, kuoModel.ts 에 있습니다.

/** at = 그 단계가 되는 먹이 수 (누적) */
const LEVELS = [
  { at: 0, name: "아기 쿠오" },
  { at: 1, name: "새내기 쿠오" },
  { at: 3, name: "씩씩한 쿠오" },
  { at: 6, name: "의젓한 쿠오" },
  { at: 10, name: "꿈길 대장 쿠오" },
]

export function levelOf(fedCount: number) {
  let i = 0
  while (i + 1 < LEVELS.length && fedCount >= LEVELS[i + 1].at) i++
  const next = LEVELS[i + 1]
  const percent = next ? ((fedCount - LEVELS[i].at) / (next.at - LEVELS[i].at)) * 100 : 100
  return { level: i + 1, name: LEVELS[i].name, next, percent }
}

/** 몸의 성장 단계 (1~3). 레벨 1–2 = 1단계, 3–4 = 2단계, 5 = 3단계 */
export function stageOf(level: number): 1 | 2 | 3 {
  return level >= 5 ? 3 : level >= 3 ? 2 : 1
}

/** 꾸미기가 열리는지 판단할 때 쓰는 값 */
type Progress = { member: boolean; visited: number; stamps: Stamp[]; reviewed: number; stage: number }

/** 한 가게에서 받은 도장이 가장 많은 수 */
const mostAtOneStore = (stamps: Stamp[]) => {
  const count = new Map<string, number>()
  for (const s of stamps) count.set(s.storeId, (count.get(s.storeId) ?? 0) + 1)
  return Math.max(0, ...count.values())
}
const decemberStamp = (stamps: Stamp[]) => stamps.some((s) => new Date(s.at).getMonth() === 11)

/**
 * 꾸미기 12개. slot이 같은 것은 하나만 쓸 수 있다. hint = 잠겨 있을 때 보여 줄 조건.
 * ready = 3D 모형이 있는지. 모형이 아직 없으면 "준비 중"으로 막아 둔다 (모형을 만들면 true로 바꾼다)
 */
const ITEMS: { id: string; slot: keyof KuoWear; name: string; emoji: string; hint: string; ready: boolean; open: (p: Progress) => boolean }[] = [
  { id: "jacket", slot: "body", name: "과잠", emoji: "🧥", hint: "가입 선물", ready: true, open: (p) => p.member },
  { id: "cap", slot: "head", name: "모자", emoji: "🧢", hint: "첫 도장", ready: true, open: (p) => p.visited >= 1 },
  { id: "sunglasses", slot: "face", name: "선글라스", emoji: "🕶️", hint: "첫 리뷰", ready: true, open: (p) => p.reviewed >= 1 },
  { id: "scarf", slot: "neck", name: "목도리", emoji: "🧣", hint: "3곳 가면", ready: true, open: (p) => p.visited >= 3 },
  { id: "headphones", slot: "head", name: "헤드폰", emoji: "🎧", hint: "도장 5개", ready: true, open: (p) => p.stamps.length >= 5 },
  { id: "backpack", slot: "back", name: "책가방", emoji: "🎒", hint: "2단계", ready: true, open: (p) => p.stage >= 2 },
  { id: "santahat", slot: "head", name: "산타 모자", emoji: "🎅", hint: "12월 도장", ready: true, open: (p) => decemberStamp(p.stamps) },
  { id: "santasuit", slot: "body", name: "산타 옷", emoji: "🎄", hint: "12월 도장", ready: true, open: (p) => decemberStamp(p.stamps) },
  { id: "hoodie", slot: "body", name: "후드티", emoji: "👕", hint: "도장 10개", ready: true, open: (p) => p.stamps.length >= 10 },
  { id: "crown", slot: "head", name: "왕관", emoji: "👑", hint: "한 가게 6번", ready: true, open: (p) => mostAtOneStore(p.stamps) >= 6 },
  { id: "gradcap", slot: "head", name: "학사모", emoji: "🎓", hint: `${STORES.length}곳 모두`, ready: true, open: (p) => p.visited >= STORES.length },
  { id: "wings", slot: "back", name: "날개", emoji: "🪽", hint: "3단계", ready: true, open: (p) => p.stage >= 3 },
]

/** 맵(배경) 5개를 받는 조건. 이름·하늘색·3D는 kuoThemes.ts, kuoScenery.ts */
const MAP_OPEN: Record<KuoThemeId, { hint: string; open: (p: Progress) => boolean }> = {
  main: { hint: "처음부터", open: () => true },
  spring: { hint: "첫 도장", open: (p) => p.visited >= 1 },
  summer: { hint: "3곳 가면", open: (p) => p.visited >= 3 },
  autumn: { hint: "한 가게 3번", open: (p) => mostAtOneStore(p.stamps) >= 3 },
  winter: { hint: "12월 도장", open: (p) => decemberStamp(p.stamps) },
}

export function StudentKuo() {
  const stores = useStores()
  const { stamps, kuo, member, reviewed } = useAppState()
  const { master } = useAccount()
  const [nick, setNick] = useState("")
  const [naming, setNaming] = useState<string | null>(null)
  const [panel, setPanel] = useState<"feed" | "wear" | "map">("feed")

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
  const growth = stageParam === "1" || stageParam === "2" || stageParam === "3"
    ? Number(stageParam) as 1 | 2 | 3 : stageOf(levelOf(activeKuo.fed.length).level)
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

  const foods = kuoFoods(stamps, kuo.fed)
  const foodCount = [...foods.values()].reduce((a, b) => a + b, 0)
  const visited = firstStamps(stamps).size
  const { level, name, next, percent } = levelOf(activeKuo.fed.length)
  const pantry = adminTest ? stores : stores.filter((s) => (foods.get(s.id) ?? 0) > 0)
  const progress: Progress = { member: member != null, visited, stamps, reviewed: reviewed.length, stage: stageOf(level) }
  // 마스터 계정(supabase/master.sql)은 꾸미기와 맵이 전부 열린다
  const isOpen = (item: (typeof ITEMS)[number]) => adminTest || master || item.open(progress)
  const opened = ITEMS.filter(isOpen).length
  const isMapOpen = (id: KuoThemeId) => adminTest || master || MAP_OPEN[id].open(progress)
  const mapsOpened = KUO_THEMES.filter((t) => isMapOpen(t.id)).length

  const join = (e: FormEvent) => {
    e.preventDefault()
    if (!nick.trim()) return
    joinDreamway(nick.trim())
    stage.current?.cheer()
    toast("가입 선물로 과잠을 받았어요")
  }
  const lastFed = stores.find((s) => s.id === activeKuo.fed[activeKuo.fed.length - 1]?.storeId)

  const feed = (storeId: string, food: string) => {
    // 먹는 장면을 먼저 시작해야, 자랄 차례일 때 다 먹은 뒤에 자란다
    stage.current?.feed(storeId)
    if (adminTest) setTestFed((previous) => [...previous, { storeId, at: Date.now() }])
    else feedKuo(storeId)
    const after = levelOf(activeKuo.fed.length + 1)
    toast(after.level > level ? `레벨 ${after.level} ${after.name}가 됐어요` : `쿠오가 ${food}을(를) 먹었어요`)
  }

  return (
    <div className="px-5 pt-3">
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
          <span>{adminTest ? "먹이 무제한" : `먹이 ${foodCount}개`}</span>
          <span>다녀온 가게 {visited}곳</span>
        </div>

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
            <p className="truncate text-[24px] font-bold">{kuo.wear.name ?? (member ? `${member.nick}의 쿠오` : "쿠오")}</p>
          )}
          <p className="mt-0.5 text-[12px] text-ink3">
            끌어서 돌려 볼 수 있어요
            {naming == null && !adminTest && (
              <>
                {" · "}
                <button type="button" className="font-semibold text-[#5b3fa6] underline" onClick={() => setNaming(kuo.wear.name ?? "")}>이름 짓기</button>
              </>
            )}
          </p>
          <div className="mt-3 flex justify-center gap-2">
            <Btn tone="line" size="sm" disabled={no3d} aria-pressed={walking} onClick={() => setWalking((value) => !value)}>{walking ? "멈추기" : "산책시키기"}</Btn>
            <Btn tone="line" size="sm" disabled={no3d} onClick={() => stage.current?.cheer()}>깡총!</Btn>
          </div>
          {adminTest && (
            <label className="mt-3 inline-flex items-center gap-2 text-[12px] text-[#5b3fa6]">
              <input type="checkbox" checked={showRig} onChange={(e) => setShowRig(e.target.checked)} />뼈대 보기
            </label>
          )}
        </div>
      </div>

      {/* 가입하면 과잠을 선물로 받는다 */}
      {!member && !adminTest && (
        <form onSubmit={join} className="mt-3 rounded-3xl bg-[#4b2e91] p-5 text-white">
          <p className="text-[18px] font-bold">꿈길에 가입하면 과잠을 드려요</p>
          <p className="mt-1 text-[14px] text-white/75">닉네임만 정하면 끝이에요. 쿠오가 바로 과잠을 입어요.</p>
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
              {next ? `먹이 ${next.at - activeKuo.fed.length}개를 더 주면 레벨 ${level + 1}` : "다 자랐어요"}
            </p>
            {/* 마스터 계정만: 한 레벨 내리기 (시연용) */}
            {master && !adminTest && level > 1 && (
              <button type="button" className="shrink-0 text-[12px] font-semibold text-[#5b3fa6] underline" onClick={() => shrinkKuo(LEVELS[level - 2].at)}>
                레벨 내리기
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 밥 주기 / 꾸미기 / 맵 */}
      <div className="mt-3 grid grid-cols-3 gap-2.5">
        {(
          [
            { id: "feed", icon: RiceBowl01Icon, title: "밥 주기", sub: adminTest ? "무제한" : `${foodCount}개 보유` },
            { id: "wear", icon: HangerIcon, title: "꾸미기", sub: `${opened} / ${ITEMS.length}개 열림` },
            { id: "map", icon: IslandIcon, title: "맵", sub: `${mapsOpened} / ${KUO_THEMES.length}개 열림` },
          ] as const
        ).map((b) => (
          <button
            key={b.id}
            type="button"
            aria-pressed={panel === b.id}
            onClick={() => setPanel(b.id)}
            className={cx(
              "flex flex-col items-center rounded-3xl bg-card py-4 transition-opacity active:opacity-70",
              panel === b.id && "ring-2 ring-[#7c5cd6] ring-inset",
            )}
          >
            <Icon icon={b.icon} size={30} className="text-[#5b3fa6]" />
            <span className="mt-1.5 text-[16px] font-bold">{b.title}</span>
            <span className="text-[12px] text-ink3">{b.sub}</span>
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
  )
}
