import { useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from "react"
import { Link, Outlet, useNavigate, useParams } from "react-router-dom"

import { STORES, favoritesFirst, filterStores, mapUrl, rotateForToday, type MenuItem } from "@/data/stores"
import {
  BOARD,
  STAMPS_PER_STORE,
  COLA_AT,
  addFeedback,
  logInterest,
  redeemCoupon,
  stampsByStore,
  ticketsLeft,
  TICKET_PER_REVIEW,
  colaReady,
  firstStamps,
  kuoFoods,
  serverOn,
  todayStatus,
  useAccount,
  useAppState,
  useStore,
  useStores,
} from "@/lib/state"
import { useRecommendation } from "@/lib/recommend"
import { AccountBanner } from "@/pages/Account"
import { HeroSlides } from "@/pages/HeroSlides"
import { MenuBook } from "@/pages/MenuBook"
import { Reviews, reviewCount } from "@/pages/Reviews"
import { StoreMap } from "@/pages/StoreMap"
import { useReviews } from "@/lib/reviews"
import { ArrowLeft01Icon, MapsIcon, MonsterIcon, Flag01Icon, Notification01Icon, Route01Icon, StampIcon, Store04Icon, Tick02Icon } from "@hugeicons/core-free-icons"

import { Btn, Card, Chevron, FavoriteButton, Icon, Seal, SectionTitle, Shell, Steam, StoreFilterBar, Thumb, btn, cx, dateTime, fieldClass, statusLabel, statusTone, toast } from "@/ui"

// 넓은 화면 위쪽 메뉴와 같은 순서, 같은 이름(줄인 말)이다
const tabs = [
  { to: "/s", label: "매장", icon: Store04Icon, end: true },
  { to: "/s/news", label: "소식", icon: Notification01Icon },
  { to: "/s/trail", label: "꿈길", icon: Route01Icon },
  { to: "/s/courses", label: "코스", icon: MapsIcon },
  { to: "/s/book", label: "수첩", icon: StampIcon },
  { to: "/s/kuo", label: "쿠오", icon: MonsterIcon },
]

export function StudentLayout() {
  return (
    <Shell role="student" title="한신꿈길" tabs={tabs}>
      <Outlet />
    </Shell>
  )
}

// ───────── 홈: 앱의 첫 화면. 이벤트와 가게, 소식으로 가는 입구 ─────────

export function StudentHome() {
  const stores = useStores()
  const { stamps, status, posts, kuo, favorites, cravings } = useAppState()
  const [filter, setFilter] = useState("전체")
  const [query, setQuery] = useState("")
  const got = firstStamps(stamps)
  const rec = useRecommendation()
  const recStatus = todayStatus(status, rec.store.id)
  const foodCount = [...kuoFoods(stamps, kuo.fed, cravings).values()].reduce((a, b) => a + b, 0)
  const ordered = useMemo(() => favoritesFirst(rotateForToday(stores), favorites), [stores, favorites])
  const latest = [...posts].sort((a, b) => b.at - a.at).slice(0, 2)
  const done = got.size === STORES.length
  const shown = useMemo(() => filterStores(ordered, filter, query), [ordered, filter, query])

  return (
    <div className="pt-2">
      <div className="px-5">
        <HeroSlides />
        <AccountBanner />
      </div>

      {/* 오늘의 추천. 날씨에 맞는 메뉴가 있으면 그 메뉴, 없으면 날마다 돌아가는 가게 (lib/recommend.ts) */}
      <div className="mt-3 px-5">
        <Link to={`/s/store/${rec.store.id}`} className="flex items-center gap-4 rounded-3xl bg-card p-4 transition-opacity active:opacity-70">
          {rec.menu?.image ? (
            <div className="relative size-[88px] shrink-0 overflow-hidden rounded-2xl bg-wash">
              <img src={rec.menu.image} alt="" className="size-full object-cover" />
              <Steam />
            </div>
          ) : (
            <Thumb store={rec.store} className="size-[88px] shrink-0 rounded-2xl" size={26} logo />
          )}
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-semibold text-leaf">
              오늘의 추천 · {rec.reason}
              <span className="ml-1.5 font-medium text-ink3">{rec.note}</span>
            </p>
            <p className="mt-0.5 truncate text-[20px] leading-snug font-bold">{rec.menu?.name ?? rec.store.name}</p>
            <p className="mt-0.5 truncate text-[14px] text-ink2">
              {rec.menu ? rec.store.name : rec.store.tagline}
              {rec.menu?.price != null && ` · ${rec.menu.price.toLocaleString("ko-KR")}원`}
            </p>
            {recStatus && (
              <span className={cx("mt-1.5 inline-block rounded-md px-1.5 py-0.5 text-[12px] font-semibold", statusTone[recStatus])}>
                {statusLabel[recStatus]}
              </span>
            )}
          </div>
          <Chevron />
        </Link>
      </div>

      {/* 도장 투어와 쿠오. 가게가 첫 화면에 보이도록 한 줄에 작게 놓는다 */}
      <div className="mt-3 grid grid-cols-2 gap-3 px-5">
        <Link to="/s/trail" className="rounded-3xl bg-ink px-4 py-3.5 text-white transition-opacity active:opacity-85">
          <p className="flex items-baseline justify-between gap-2">
            <span className="text-[15px] font-bold">꿈길 도장 투어</span>
            <span className="shrink-0 text-[14px] font-bold tabular-nums">
              {got.size} / {STORES.length}
            </span>
          </p>
          <div className="mt-2.5 flex gap-1" aria-hidden>
            {stores.map((s) => (
              <span key={s.id} className={cx("h-1.5 flex-1 rounded-full", got.has(s.id) ? "bg-white" : "bg-white/20")} />
            ))}
          </div>
          <p className="mt-2 truncate text-[12px] text-white/70">{done ? "여섯 곳을 모두 다녀왔어요" : "가게에 들러 도장을 모아요"}</p>
        </Link>
        <Link to="/s/kuo" className="flex items-center gap-2 rounded-3xl bg-card px-4 py-3.5 transition-opacity active:opacity-70">
          <div className="min-w-0 flex-1">
            <p className="text-[15px] font-bold">쿠오 키우기</p>
            <p className="mt-1 text-[12px] leading-snug text-ink2">{foodCount > 0 ? `줄 수 있는 먹이 ${foodCount}개` : "도장을 받으면 먹이가 생겨요"}</p>
          </div>
          <Chevron />
        </Link>
      </div>

      {/* 가게 여섯 곳 */}
      <section id="store-section" className="mt-6 scroll-mt-16">
        <div className="mb-4 px-5">
          <div className="mb-3 flex items-baseline justify-between gap-3 px-1">
            <h2 className="text-[19px] leading-tight font-bold">오늘은 어떤 가게에 갈까요?</h2>
            <Link to="/s/saved" className="shrink-0 text-[14px] font-semibold text-ink3">
              관심 매장{favorites.length > 0 && ` ${favorites.length}`}
            </Link>
          </div>
          <StoreFilterBar filter={filter} query={query} onFilter={setFilter} onQuery={setQuery} />
          {shown.length === 0 && (
            <p className="mt-4 rounded-3xl bg-card px-5 py-5 text-[15px] text-ink3">검색 결과가 없어요. 다른 매장 이름이나 메뉴로 다시 찾아보세요.</p>
          )}
        </div>
        <ul aria-label="참여 가게" className="grid grid-cols-2 gap-x-3 gap-y-5 px-5">
          {shown.map((store) => (
            <li key={store.id} className="relative min-w-0">
              <FavoriteButton store={store} className="absolute top-2 left-2 z-10 size-9 rounded-full bg-card/80 backdrop-blur" />
              <Link to={`/s/store/${store.id}`} className="block h-full overflow-hidden rounded-3xl bg-card ring-1 ring-line transition-opacity active:opacity-70">
                <div className="relative border-b border-line">
                  <Thumb store={store} className="h-[108px] w-full" size={32} logo />
                  {got.has(store.id) && (
                    <span className="absolute top-2.5 right-2.5 flex h-6 items-center gap-0.5 rounded-full bg-leaf pr-2 pl-1.5 text-[11px] font-bold text-white">
                      <Icon icon={Tick02Icon} size={13} />
                      도장
                    </span>
                  )}
                </div>
                <div className="px-3.5 pt-3 pb-4">
                  <p className="truncate text-[12px] font-semibold text-ink3">{store.category}</p>
                  <p className="mt-0.5 truncate text-[16px] font-bold">{store.name}</p>
                  <p className="mt-1 truncate text-[13px] text-ink2">{store.tagline}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* 소식 */}
      <section className="mt-8 px-5">
        <div className="mb-3 flex items-baseline justify-between px-1">
          <h2 className="text-[19px] leading-tight font-bold">동네 소식</h2>
          <Link to="/s/news" className="text-[14px] font-semibold text-ink3">
            전체 보기
          </Link>
        </div>
        <ul className="divide-y divide-line rounded-3xl bg-card px-5">
          {latest.map((post) => {
            const store = stores.find((s) => s.id === post.storeId)
            return (
              <li key={post.id} className="py-4">
                <p className="text-[13px] font-semibold text-ink3">
                  {store?.name ?? "한신꿈길"} · {dateTime.format(post.at)}
                </p>
                <p className="mt-1 line-clamp-2 text-[15px] leading-relaxed">{post.body}</p>
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}

// ───────── 꿈길: 여섯 가게를 잇는 퀘스트 길 ─────────
// 지도가 아니라 진행 상황을 그린 길이다. 다녀온 가게가 앞에 놓이고, 남은 가게는 날마다 순서가 바뀐다.

const MAP_W = 320
const NODE_GAP = 132
const FIRST_Y = 150
const nodeXY = (i: number) => ({ x: i % 2 === 0 ? 92 : 228, y: FIRST_Y + i * NODE_GAP })

function routePath(points: { x: number; y: number }[]) {
  return points
    .map((p, i) => {
      if (i === 0) return `M ${p.x} ${p.y}`
      const prev = points[i - 1]
      const mid = (prev.y + p.y) / 2
      return `C ${prev.x} ${mid}, ${p.x} ${mid}, ${p.x} ${p.y}`
    })
    .join(" ")
}

export function StudentTrail() {
  const stores = useStores()
  const { stamps } = useAppState()
  const got = firstStamps(stamps)
  const total = STORES.length

  // 다녀온 가게는 다녀온 순서대로 앞에, 남은 가게는 오늘의 순서대로 뒤에
  const route = useMemo(() => {
    const visited = stores.filter((s) => got.has(s.id)).sort((x, y) => got.get(x.id)!.at - got.get(y.id)!.at)
    const rest = rotateForToday(stores).filter((s) => !got.has(s.id))
    return [...visited, ...rest]
  }, [stores, stamps])

  const done = got.size
  const start = { x: MAP_W / 2, y: 56 }
  const finish = { x: MAP_W / 2, y: FIRST_Y + total * NODE_GAP + 16 }
  const points = [start, ...route.map((_, i) => nodeXY(i)), finish]
  const height = finish.y + 70
  const walked = points.slice(0, done === total ? points.length : done + 1)

  const weekAgo = Date.now() - 7 * 86_400_000
  const newThisWeek = [...got.values()].filter((x) => x.at >= weekAgo).length
  const quests = [
    { title: "첫 도장 찍기", now: Math.min(done, 1), goal: 1 },
    { title: "세 곳 다녀오기", now: Math.min(done, 3), goal: 3 },
    { title: "이번 주에 새 가게 한 곳", now: Math.min(newThisWeek, 1), goal: 1 },
    { title: "여섯 곳 완주", now: done, goal: total },
  ]

  return (
    <div className="px-5 pt-3">
      <p className="px-1 text-[14px] font-semibold text-leaf">진행 중인 이벤트</p>
      <h1 className="mt-1 px-1 text-[26px] leading-[1.3] font-bold">꿈길 도장 투어</h1>

      <div className="relative mt-4 overflow-hidden rounded-3xl bg-trail text-ink">
        {/* 옅은 점 무늬 */}
        <div aria-hidden className="absolute inset-0 [background-image:radial-gradient(rgba(12,157,90,0.13)_1px,transparent_1px)] [background-size:18px_18px]" />

        <dl className="relative z-10 m-3 grid grid-cols-3 rounded-2xl bg-card px-2 py-3 text-center">
          {[
            ["모은 도장", `${done} / ${total}`],
            ["남은 가게", `${total - done}곳`],
            ["이번 주 새 가게", `${newThisWeek}곳`],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-[12px] text-ink3">{label}</dt>
              <dd className="mt-0.5 text-[20px] font-bold text-leaf-deep tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="relative" style={{ height }}>
          <svg aria-hidden width="100%" height={height} viewBox={`0 0 ${MAP_W} ${height}`} preserveAspectRatio="none" className="absolute inset-0">
            <path d={routePath(points)} fill="none" stroke="rgba(12,157,90,0.3)" strokeWidth="3" strokeDasharray="2 9" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            {walked.length > 1 && (
              <path d={routePath(walked)} fill="none" stroke="var(--color-leaf)" strokeWidth="5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            )}
          </svg>

          <Pin x={start.x} y={start.y}>
            <span className="rounded-full bg-card px-3 py-1.5 text-[12px] font-semibold text-ink2">출발 · 한신대</span>
          </Pin>

          {route.map((store, i) => {
            const { x, y } = nodeXY(i)
            const stamp = got.get(store.id)
            const isNext = i === done
            return (
              <Pin key={store.id} x={x} y={y}>
                <Link to={`/s/store/${store.id}`} className="flex w-[136px] flex-col items-center transition-opacity active:opacity-70">
                  <span className="relative">
                    {isNext && <span aria-hidden className="absolute -inset-2 animate-ping rounded-full bg-leaf/25 [animation-duration:2.4s]" />}
                    <Thumb
                      store={store}
                      size={24}
                      logo
                      className={cx(
                        "relative size-[76px] rounded-full ring-4",
                        stamp ? "ring-leaf" : isNext ? "ring-leaf" : "opacity-75 ring-white saturate-50",
                      )}
                    />
                    {stamp && (
                      <span className="absolute -right-1 -bottom-1 grid size-7 place-items-center rounded-full bg-leaf text-white ring-4 ring-trail">
                        <Icon icon={Tick02Icon} size={16} />
                      </span>
                    )}
                  </span>
                  {isNext && <span className="mt-2 rounded-md bg-leaf px-1.5 py-0.5 text-[11px] font-bold text-white">다음 목적지</span>}
                  <span className={cx("text-center text-[15px] leading-tight font-bold", isNext ? "mt-1" : "mt-2", !stamp && !isNext && "text-ink2")}>
                    {store.name}
                  </span>
                  <span className="text-center text-[12px] text-ink3">{stamp ? "도장 완료" : store.category}</span>
                </Link>
              </Pin>
            )
          })}

          <Pin x={finish.x} y={finish.y}>
            <span className={cx("flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-bold", done === total ? "bg-leaf text-white" : "bg-card text-ink2")}>
              <Icon icon={Flag01Icon} size={14} />
              {done === total ? "꿈길 완주!" : "완주"}
            </span>
          </Pin>
        </div>
      </div>

      <section className="mt-8">
        <SectionTitle aside={`${quests.filter((q) => q.now >= q.goal).length} / ${quests.length}`}>퀘스트</SectionTitle>
        <ul className="divide-y divide-line rounded-3xl bg-card px-5">
          {quests.map((q) => {
            const cleared = q.now >= q.goal
            return (
              <li key={q.title} className="flex items-center gap-3.5 py-4">
                <span className={cx("grid size-8 shrink-0 place-items-center rounded-full", cleared ? "bg-leaf text-white" : "bg-wash text-ink3")}>
                  <Icon icon={Tick02Icon} size={16} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className={cx("text-[16px] font-bold", cleared && "text-ink3 line-through")}>{q.title}</p>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-wash">
                    <div className="h-full rounded-full bg-leaf transition-[width] duration-500" style={{ width: `${(q.now / q.goal) * 100}%` }} />
                  </div>
                </div>
                <span className="shrink-0 text-[14px] font-semibold text-ink3 tabular-nums">
                  {q.now} / {q.goal}
                </span>
              </li>
            )
          })}
        </ul>
        <p className="mt-3 px-1 text-[13px] leading-relaxed text-ink3">
          퀘스트 보상은 사장님들과 정한 뒤에 알려드릴게요. 남은 가게의 순서는 날마다 바뀌어요.
        </p>
      </section>
    </div>
  )
}

/** 길 위의 한 점. x는 지도 폭(320) 기준, y는 픽셀. */
function Pin({ x, y, children }: { x: number; y: number; children: ReactNode }) {
  return (
    <div className="absolute z-10 -translate-x-1/2 -translate-y-[38px]" style={{ left: `${(x / MAP_W) * 100}%`, top: y }}>
      {children}
    </div>
  )
}

// ───────── 가게 한 곳 ─────────

export function StudentStore() {
  const { id } = useParams()
  const store = useStore(id)
  const navigate = useNavigate()
  const { stamps, status, posts } = useAppState()
  const [note, setNote] = useState("")
  // 가게 화면은 홈·메뉴·리뷰·이용정보·매장소식 탭으로 나눈다. 리뷰는 서버에만 있어서 서버가 연결됐을 때만 탭이 있다
  const [tab, setTab] = useState("intro")
  const anchor = useRef<HTMLDivElement>(null)
  const reviewData = useReviews(store?.id ?? "")
  const count = reviewCount(reviewData.reviews)

  // 가게 화면을 연 것을 한 번 기록한다 (사장님 화면의 "살펴본 학생")
  const seen = useRef<string | null>(null)
  useEffect(() => {
    if (store && seen.current !== store.id) {
      seen.current = store.id
      setTab("intro")
      logInterest(store.id, "view")
    }
  }, [store])

  if (!store) {
    return (
      <div className="px-5 pt-16 text-center">
        <p className="text-[22px] font-bold">가게를 찾을 수 없어요</p>
        <Link to="/s" className={btn("ink", "md", "mt-6")}>
          홈으로
        </Link>
      </div>
    )
  }

  const stamp = firstStamps(stamps).get(store.id)
  const st = todayStatus(status, store.id)
  const latest = posts.find((p) => p.storeId === store.id)

  const send = (e: FormEvent) => {
    e.preventDefault()
    if (!note.trim()) return
    addFeedback(store.id, note.trim())
    setNote("")
    toast("사장님께 전했어요")
  }

  const tabs = [["intro", "홈"], ["menus", "메뉴"], ...(serverOn ? [["reviews", "리뷰"]] : []), ["info", "이용정보"], ["news", "매장소식"]]
  const news = posts.filter((p) => p.storeId === store.id).sort((a, b) => b.at - a.at)
  // 탭을 바꾸면, 아래로 내려와 있던 경우 새 내용의 처음(탭 줄 바로 아래)이 보이게 올려 준다
  const pick = (key: string) => {
    setTab(key)
    const top = (anchor.current?.getBoundingClientRect().top ?? 0) + window.scrollY - 52
    if (window.scrollY > top) window.scrollTo({ top })
  }

  return (
    <div className="px-5 pt-2">
      <button type="button" onClick={() => (window.history.length > 1 ? navigate(-1) : navigate("/s"))} aria-label="뒤로" className="-ml-1 grid size-10 place-items-center text-ink">
        <Icon icon={ArrowLeft01Icon} size={24} />
      </button>

      <div className="relative mt-2">
        {/* 가게 사진이 있어도 위에는 늘 로고를 보여 준다 */}
        <Thumb store={store} className="h-52 w-full rounded-3xl" size={52} tag steam logo />
        {stamp && (
          <div className="absolute right-3 -bottom-5 rounded-full bg-paper p-1">
            <Seal at={stamp.at} size={60} logo={store.logo} />
          </div>
        )}
      </div>

      <div className="mt-6 flex items-start justify-between gap-3 px-1">
        <div className="min-w-0">
          <p className="text-[14px] font-semibold text-ink3">
            {store.category}
            {serverOn && count && ` · 리뷰 ${count}`}
          </p>
          <h1 className="text-[26px] leading-tight font-bold">{store.name}</h1>
        </div>
        <FavoriteButton store={store} className="size-11 shrink-0 rounded-2xl bg-card ring-1 ring-line ring-inset" />
      </div>
      <p className="mt-1.5 px-1 text-[16px] leading-snug text-ink2">{store.tagline}</p>
      {st && <p className={cx("mt-3 inline-block rounded-full px-3 py-1.5 text-[13px] font-semibold", statusTone[st])}>{statusLabel[st]}</p>}

      <div className="mt-5 flex gap-2">
        <a href={mapUrl(store)} target="_blank" rel="noreferrer" onClick={() => logInterest(store.id, "map")} className={btn("ink", "lg", "flex-1")}>
          {store.address ? "길찾기" : "지도에서 찾기"}
        </a>
        {store.phone && (
          <a href={`tel:${store.phone}`} className={btn("line", "lg")}>
            전화
          </a>
        )}
      </div>

      {/* 탭. 내려 보는 동안 위쪽 메뉴 바로 아래에 붙어 있고, 고른 탭은 가게 색으로 표시한다 */}
      <div ref={anchor} />
      <div
        role="tablist"
        aria-label="가게 화면 나누기"
        style={{ "--accent": store.color } as CSSProperties}
        className="sticky top-[calc(52px+env(safe-area-inset-top))] z-20 -mx-5 mt-6 flex border-b border-line bg-paper px-5"
      >
        {tabs.map(([key, name]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            onClick={() => pick(key)}
            className={cx(
              "relative flex-1 py-3.5 text-[14px] whitespace-nowrap",
              tab === key ? "font-bold text-(--accent) after:absolute after:inset-x-2 after:-bottom-px after:h-[3px] after:rounded-full after:bg-(--accent)" : "text-ink3",
            )}
          >
            {name}
            {key === "reviews" && count && count !== "0" && (
              <span className="ml-1 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-(--accent) px-1 align-[2px] text-[11px] font-bold text-white">{count}</span>
            )}
          </button>
        ))}
      </div>

      {tab === "intro" && (
        <>
          {latest && (
            <Card className="mt-5 bg-leaf-soft! shadow-none!">
              <p className="text-[13px] font-semibold text-leaf-deep">사장님 소식 · {dateTime.format(latest.at)}</p>
              <p className="mt-1.5 text-[16px] leading-relaxed">{latest.body}</p>
            </Card>
          )}
          {store.benefit && (
            <Card className="mt-3 bg-seal-soft! shadow-none!">
              <p className="text-[13px] font-semibold text-seal">한신대생 혜택</p>
              <p className="mt-1 text-[17px] font-semibold">{store.benefit}</p>
            </Card>
          )}
          {store.story ? <Story text={store.story} image={store.storyImage} /> : <p className="mt-6 rounded-3xl bg-card px-5 py-5 text-[15px] text-ink3">가게 이야기를 준비하고 있어요</p>}
          {store.firstPick && (
            <Card className="mt-3">
              <p className="text-[13px] font-semibold text-ink2">처음이면 이 메뉴</p>
              <p className="mt-1 text-[20px] font-bold">{store.firstPick}</p>
            </Card>
          )}
          <section className="mt-8">
            <SectionTitle aside="사장님만 볼 수 있어요">사장님께 한마디</SectionTitle>
            <form onSubmit={send}>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={3}
                maxLength={300}
                placeholder="좋았던 점이나 바라는 점을 편하게 적어 주세요"
                className={fieldClass}
              />
              <Btn type="submit" tone="leaf" className="mt-2 w-full" disabled={!note.trim()}>
                사장님께 전하기
              </Btn>
            </form>
          </section>
        </>
      )}

      {tab === "menus" && (
        <section className="mt-6">
          {/* 메뉴북을 먼저, 그 아래 메뉴 목록 */}
          <MenuBook storeId={store.id} />
          <div className="mt-6">
            <SectionTitle aside={store.menusAreSample && store.menus.length > 0 ? "예시" : undefined}>메뉴</SectionTitle>
            {store.menus.length > 0 ? (
              <Menu key={store.id} menus={store.menus} />
            ) : (
              <p className="rounded-3xl bg-card px-5 py-5 text-[15px] text-ink3">메뉴는 매장에 다녀온 뒤에 올릴게요</p>
            )}
          </div>
        </section>
      )}

      {tab === "reviews" && (
        <section className="mt-6">
          <SectionTitle aside="도장을 받은 사람이 써요">리뷰 {count}</SectionTitle>
          <Reviews storeId={store.id} data={reviewData} />
        </section>
      )}

      {tab === "news" && (
        <section className="mt-6">
          <SectionTitle>매장소식</SectionTitle>
          {news.length ? (
            <ul className="space-y-3">
              {news.map((p) => (
                <li key={p.id}>
                  <Card>
                    <p className="text-[13px] font-semibold text-ink3">{dateTime.format(p.at)}</p>
                    <p className="mt-1.5 text-[16px] leading-relaxed whitespace-pre-line">{p.body}</p>
                  </Card>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-3xl bg-card px-5 py-5 text-[15px] text-ink3">아직 올라온 소식이 없어요</p>
          )}
        </section>
      )}

      {tab === "info" && (
        <>
          <section className="mt-6">
            <StoreMap store={store} />
            <a href={mapUrl(store)} target="_blank" rel="noreferrer" onClick={() => logInterest(store.id, "map")} className={btn("line", "md", "mt-3 w-full")}>
              카카오맵에서 길찾기
            </a>
          </section>
          <Card className="mt-4 divide-y divide-line py-1!">
            <Row label="영업시간" value={store.hours} />
            {store.closedOn && <Row label="쉬는 날" value={store.closedOn} />}
            <Row label="위치" value={store.address} />
            <Row label="전화" value={store.phone} />
            {store.walkMinutes != null && <Row label="걸어서" value={`정문에서 ${store.walkMinutes}분`} />}
          </Card>
          {store.photoIsSample && !store.logo && (
            <p className="mt-6 px-1 text-[13px] text-ink3">
              맨 위 사진은 이해를 돕기 위한 예시이고 실제 매장 음식이 아니에요.{" "}
              <Link to="/credits" className="underline underline-offset-2">
                사진 출처
              </Link>
            </p>
          )}
        </>
      )}
    </div>
  )
}

// 가게 이야기. 길면 첫 문단만 보이고 눌러서 펼친다.
function Story({ text, image }: { text: string; image?: string }) {
  const [open, setOpen] = useState(false)
  const paragraphs = text.split(/\n\s*\n/)
  const long = paragraphs.length > 2
  const shown = open || !long ? paragraphs : paragraphs.slice(0, 2)
  return (
    <section className="mt-8">
      <SectionTitle>가게 이야기</SectionTitle>
      <Card className={cx(image && "overflow-hidden")}>
        {image && <img src={image} alt="" loading="lazy" className="-mx-5 -mt-5 mb-5 block w-[calc(100%+2.5rem)] max-w-none" />}
        <div className="space-y-4 text-[16px] leading-relaxed whitespace-pre-line">
          {shown.map((p, i) => (
            <p key={i} className={cx(i === 0 && "font-semibold")}>
              {p}
            </p>
          ))}
        </div>
        {long && (
          <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="mt-4 text-[15px] font-semibold text-leaf-deep">
            {open ? "접기" : "이야기 더 보기"}
          </button>
        )}
      </Card>
    </section>
  )
}

// 메뉴판. 묶음(식사류, 안주류 …)이 있으면 묶음별로 나누고, 많으면 앞의 두 묶음만 먼저 보인다.
function Menu({ menus }: { menus: MenuItem[] }) {
  const [open, setOpen] = useState(false)
  const groups: { title?: string; items: MenuItem[] }[] = []
  for (const m of menus) {
    const last = groups[groups.length - 1]
    if (last && last.title === m.group) last.items.push(m)
    else groups.push({ title: m.group, items: [m] })
  }
  const long = groups.length > 2 && menus.length > 12
  const shown = open || !long ? groups : groups.slice(0, 2)
  return (
    <>
      <div className="space-y-3">
        {shown.map((g, gi) => (
          <Card key={gi} className="py-1!">
            {g.title && <p className="pt-4 pb-1 text-[13px] font-semibold text-ink3">{g.title}</p>}
            <div className="divide-y divide-line">
              {g.items.map((m, i) => (
                <div key={i} className="flex items-center justify-between gap-3 py-3">
                  {m.image && <img src={m.image} alt="" loading="lazy" className="size-14 shrink-0 rounded-xl bg-wash object-cover" />}
                  <span className="min-w-0 flex-1 text-[16px] font-semibold">{m.name}</span>
                  <span className="shrink-0 text-[15px] tabular-nums">
                    {m.price != null ? `${m.price.toLocaleString("ko-KR")}원` : <span className="text-ink3">가격 확인 중</span>}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
      {long && (
        <Btn tone="soft" className="mt-3 w-full" onClick={() => setOpen(!open)} aria-expanded={open}>
          {open ? "메뉴 접기" : `메뉴 ${menus.length}개 모두 보기`}
        </Btn>
      )}
      {menus.some((m) => m.imageIsAi) && (
        <p className="mt-3 px-1 text-[13px] text-ink3">메뉴 사진은 대부분 AI로 만든 참고 이미지예요. 실제 음식과 다를 수 있어요.</p>
      )}
    </>
  )
}

function Row({ label, value }: { label: string; value?: string }) {
  return (
    <div className="flex gap-4 py-3.5 text-[15px]">
      <span className="w-16 shrink-0 text-ink2">{label}</span>
      <span className={cx("min-w-0 flex-1 break-words", !value && "text-ink3")}>{value || "확인 중이에요"}</span>
    </div>
  )
}

// ───────── 수첩: 가게마다 도장 여섯 칸 ─────────

// 가게 판(6칸)에서 몇 번째 도장에 무엇을 주는지
const GIFTS: Partial<Record<number, { emoji: string; label: string }>> = {
  [COLA_AT]: { emoji: "🥤", label: "음료 1캔" },
  ...(TICKET_PER_REVIEW ? {} : { [BOARD]: { emoji: "🎟️", label: "뽑기 티켓" } }),
}

export function StudentBook() {
  const stores = useStores()
  const { stamps, coupons } = useAppState()
  const { master } = useAccount()
  const count = stampsByStore(stamps)
  const [open, setOpen] = useState<string | null>(null)
  const openStore = stores.find((s) => s.id === open)
  const openStamps = stamps.filter((x) => x.storeId === open).sort((a, b) => a.at - b.at).slice(0, BOARD)
  const tickets = ticketsLeft(stamps, coupons, master)
  const colaUsedAt = (storeId: string) => coupons.some((c) => c.kind === "cola" && c.storeId === storeId)

  return (
    <div className="px-5 pt-4">
      <h1 className="px-1 text-[26px] leading-tight font-bold">도장 수첩</h1>
      <p className="mt-1.5 px-1 text-[15px] text-ink2">가게마다 판이 있어요. 먹고 리뷰를 쓸 때마다 그 가게 도장이 하나 찍혀요.</p>

      {/* 가게 여섯 곳 */}
      <div className="mt-5 rounded-3xl bg-card px-4 py-6">
        <ul className="grid grid-cols-3 gap-x-2 gap-y-6">
          {stores.map((store, i) => {
            const n = Math.min(count.get(store.id) ?? 0, BOARD)
            return (
              <li key={store.id}>
                <button
                  type="button"
                  onClick={() => setOpen(open === store.id ? null : store.id)}
                  aria-expanded={open === store.id}
                  className={cx("relative flex w-full flex-col items-center gap-2 rounded-2xl py-1", open === store.id && "bg-wash")}
                >
                  <Seal name={store.name} at={n > 0 ? stamps.find((x) => x.storeId === store.id)?.at : undefined} index={i + 1} size={72} logo={store.logo} lit={open === store.id} />
                  {colaReady(store.id, stamps, coupons, master) && (
                    <span aria-label="음료 받을 수 있음" className="absolute top-0 right-3 grid size-6 place-items-center rounded-full bg-card text-[13px] ring-2 ring-leaf">🥤</span>
                  )}
                  <span className={cx("max-w-full truncate text-center text-[13px] font-semibold", n ? "text-ink" : "text-ink3")}>{store.name}</span>
                  <span className="text-[12px] text-ink3 tabular-nums">
                    {n} / {BOARD}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>

      {/* 고른 가게의 판 */}
      {openStore && (
        <div className="mt-4 rounded-3xl bg-card px-4 py-6">
          <p className="px-1 text-[17px] font-bold">{openStore.name} 도장</p>
          <ul className="mt-5 grid grid-cols-3 gap-x-2 gap-y-6">
            {Array.from({ length: BOARD }, (_, k) => {
              const s = openStamps[k]
              const gift = GIFTS[k + 1]
              const done = k + 1 === COLA_AT && colaUsedAt(openStore.id)
              return (
                <li key={k} className="flex flex-col items-center gap-2">
                  <div className="relative">
                    <Seal name={openStore.name} at={s?.at} index={k + 1} size={64} logo={openStore.logo} />
                    {gift && (
                      <span aria-label={gift.label} className={cx("absolute -top-1 -right-2 grid size-7 place-items-center rounded-full bg-card text-[15px]", s ? "ring-2 ring-leaf" : "ring-1 ring-line")}>
                        {gift.emoji}
                      </span>
                    )}
                  </div>
                  {gift && <span className={cx("text-[12px] font-semibold", done ? "text-ink3" : "text-leaf")}>{done ? "음료 사용 완료" : gift.label}</span>}
                </li>
              )
            })}
          </ul>
          <RecentCola storeId={openStore.id} />
          <ColaCoupon storeId={openStore.id} reached={Math.min(openStamps.length, COLA_AT)} ready={colaReady(openStore.id, stamps, coupons, master)} used={colaUsedAt(openStore.id)} />
        </div>
      )}

      {/* 뽑기 티켓. 뽑기는 쿠오 탭에서 */}
      {tickets > 0 && (
        <div className="mt-4 flex items-center gap-4 rounded-3xl border-2 border-dashed border-[#7c5cd6]/50 bg-[#efe9fd] px-5 py-4">
          <span className="text-[40px] leading-none">🎟️</span>
          <div className="min-w-0 flex-1">
            <p className="text-[17px] font-bold">쿠오 뽑기 티켓{!master && tickets > 1 ? ` ${tickets}장` : ""}</p>
            <p className="text-[13px] text-ink2">꾸미기나 맵 하나가 나와요. 이미 있으면 꽝</p>
          </div>
          <Link to="/s/kuo?panel=gacha" className={btn("ink", "sm", "shrink-0")}>
            뽑으러 가기
          </Link>
        </div>
      )}

      <p className="mt-6 px-1 text-[13px] leading-relaxed text-ink3">
        가게 화면의 리뷰 탭에서 리뷰를 올리면 그 가게 도장이 찍혀요 (하루 한 번, 가게마다 6개). 그 가게 3번째 도장에 그 가게 음료 1캔, {TICKET_PER_REVIEW ? "지금은 테스트 기간이라 도장 하나마다" : "6번째 도장에"} 쿠오 뽑기 티켓을 드려요. 음료는 받은 가게에서만 쓸 수 있어요.
      </p>
    </div>
  )
}

// 그 가게 음료 쿠폰 (그 가게 3번째 도장, 그 가게에서만). 학생이 사장님 앞에서 직접 눌러 쓴다.
// 3개 전에는 "음료 받기"가 잠겨 있고, 누르면 "지금 쓸까요?"를 한 번 묻는다. 쓰면 "사용했어요"가 크게 뜨고 "사용 완료"로 바뀐다
const SHOW_USED_MS = 10 * 60 * 1000
const clock = new Intl.DateTimeFormat("ko-KR", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false })

function ColaCoupon({ storeId, reached, ready, used }: { storeId: string; reached: number; ready: boolean; used: boolean }) {
  const [asking, setAsking] = useState(false)
  const [busy, setBusy] = useState(false)
  useEffect(() => setAsking(false), [storeId])

  const use = async () => {
    setBusy(true)
    const r = await redeemCoupon(storeId)
    setBusy(false)
    setAsking(false)
    if (r === "failed") toast("쓰지 못했어요. 잠시 뒤에 다시 해 주세요")
    else if (r === "not-yet") toast("도장이 아직 모자라요")
    else if (r === "already") toast("이 가게 음료는 이미 받았어요")
  }

  if (used) {
    return (
      <div className="mt-4 flex items-center gap-3 rounded-2xl bg-wash px-4 py-3.5">
        <span className="text-[24px] leading-none opacity-60">🥤</span>
        <p className="min-w-0 flex-1 text-[14px] font-semibold text-ink2">이 가게 음료 1캔</p>
        <span className="shrink-0 rounded-full bg-leaf px-2.5 py-1 text-[12px] font-bold text-white">사용 완료</span>
      </div>
    )
  }

  return (
    <div className={cx("mt-4 rounded-2xl px-4 py-4", ready ? "bg-seal-soft" : "bg-wash")}>
      <div className="flex items-center gap-3">
        <span className={cx("text-[28px] leading-none", !ready && "opacity-40 grayscale")}>🥤</span>
        <div className="min-w-0 flex-1">
          <p className="text-[16px] font-bold">음료 1캔</p>
          <p className="text-[13px] text-ink2">
            {!ready ? `이 가게 도장 3개를 모으면 받을 수 있어요 · ${reached} / 3` : asking ? "지금 쓸까요? 한 번 쓰면 다시 쓸 수 없어요." : "이 가게에서 사장님께 보여 드리면서 눌러 주세요"}
          </p>
        </div>
      </div>
      {asking ? (
        <div className="mt-3 flex gap-2">
          <Btn tone="line" className="flex-1" onClick={() => setAsking(false)} disabled={busy}>
            나중에
          </Btn>
          <Btn className="flex-1" onClick={use} disabled={busy}>
            지금 쓰기
          </Btn>
        </div>
      ) : (
        <Btn className="mt-3 w-full" disabled={!ready} onClick={() => setAsking(true)}>
          음료 받기
        </Btn>
      )}
    </div>
  )
}

// 방금(10분 안에) 이 가게에서 쓴 음료 쿠폰. 초까지 가는 시계로 캡처한 그림과 구분한다
function RecentCola({ storeId }: { storeId: string }) {
  const { coupons } = useAppState()
  const last = coupons.find((c) => c.kind === "cola" && c.storeId === storeId)
  const [now, setNow] = useState(Date.now())
  const fresh = last != null && now - last.at < SHOW_USED_MS

  useEffect(() => {
    if (!last) return
    setNow(Date.now())
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [last])

  if (!fresh) return null
  return (
    <div className="mt-4 rounded-2xl bg-leaf px-5 py-6 text-center text-white">
      <p className="text-[15px] font-semibold">🥤 음료 1캔</p>
      <p className="mt-1 text-[32px] font-bold">사용했어요</p>
      <p className="mt-2 text-[28px] font-bold tabular-nums">{clock.format(now)}</p>
      <p className="mt-2 text-[13px] opacity-80">사장님께 이 화면을 보여 주세요</p>
    </div>
  )
}

// ───────── 소식 ─────────

export function StudentNews() {
  const stores = useStores()
  const { posts } = useAppState()
  const sorted = [...posts].sort((a, b) => b.at - a.at)

  return (
    <div className="px-5 pt-4">
      <h1 className="px-1 text-[26px] leading-tight font-bold">동네 소식</h1>
      <p className="mt-1.5 px-1 text-[15px] text-ink2">사장님들이 직접 올리는 이야기</p>

      <ul className="mt-5 space-y-3">
        {sorted.map((post) => {
          const store = stores.find((s) => s.id === post.storeId)
          return (
            <li key={post.id}>
              <Card>
                <div className="flex items-center gap-2.5">
                  {store ? (
                    <Thumb store={store} className="size-9 rounded-full" size={15} />
                  ) : (
                    <span aria-hidden className="grid size-9 place-items-center rounded-full bg-ink text-[15px] font-bold text-white">
                      한
                    </span>
                  )}
                  {store ? (
                    <Link to={`/s/store/${store.id}`} className="text-[16px] font-bold">
                      {store.name}
                    </Link>
                  ) : (
                    <span className="text-[16px] font-bold">한신꿈길</span>
                  )}
                  <time className="ml-auto shrink-0 text-[13px] text-ink3">{dateTime.format(post.at)}</time>
                </div>
                <p className="mt-3 text-[16px] leading-relaxed">{post.body}</p>
              </Card>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
