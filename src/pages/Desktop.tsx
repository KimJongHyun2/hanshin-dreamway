// 넓은 화면(컴퓨터)에서 보이는 학생 화면.
// 구성은 교수님 웹(hanshin-dreamway)의 것을 옮겼고, 모양은 폰 화면과 같은 Tailwind 색(index.css의 @theme)으로 그립니다.
// 데이터와 기록(도장, 쿠오, 소식, 한마디)은 모바일 화면과 같은 것을 씁니다 (lib/state.ts).
// 폰 너비로 만든 화면(꿈길, 코스, 수첩, 쿠오)은 넓은 화면에서도 가운데에 폰 너비 그대로 놓습니다.

import { useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from "react"
import { Link, Outlet, useLocation, useParams, useSearchParams } from "react-router-dom"
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  ArrowUpRight01Icon,
  Call02Icon,
  Clock01Icon,
  FavouriteIcon,
  Leaf01Icon,
  Location01Icon,
  Navigation03Icon,
  Notification01Icon,
  Search01Icon,
  Share08Icon,
  Store04Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons"

import { STORES, favoritesFirst, filterStores, mapUrl, type MenuItem, type Store } from "@/data/stores"
import type { KuoStage } from "@/kuo3d"
import {
  addFeedback,
  firstStamps,
  kuoFoods,
  logInterest,
  serverOn,
  todayStatus,
  toggleFavorite,
  useAppState,
  useStore,
  useStores,
} from "@/lib/state"
import { useRecommendation } from "@/lib/recommend"
import { useWeather } from "@/lib/weather"
import { HeroSlides } from "@/pages/HeroSlides"
import { MenuBook } from "@/pages/MenuBook"
import { levelOf, shownStage, stageFromParam } from "@/pages/Kuo"
import { Reviews, reviewCount } from "@/pages/Reviews"
import { StoreMap } from "@/pages/StoreMap"
import { useReviews } from "@/lib/reviews"
import { AccountMenu, FavoriteButton, Icon, Logo, Seal, StoreFilterBar, cx, dateOnly, dateTime, statusLabel, toast } from "@/ui"

const won = (n: number) => `${n.toLocaleString("ko-KR")}원`

/** 가게마다 정해 둔 색. 안쪽에서 text-(--accent), bg-(--wash)로 쓴다 */
const accents = (color: string) => ({ "--accent": color, "--wash": `color-mix(in srgb, ${color} 7%, white)` }) as CSSProperties

// ───────── 자주 쓰는 모양 ─────────

const button = (tone: "primary" | "accent" | "line", extra?: string) =>
  cx(
    "inline-flex items-center justify-center gap-2 rounded-[10px] px-[18px] py-3 text-[14px] leading-normal font-semibold transition hover:-translate-y-px disabled:opacity-50 disabled:hover:translate-y-0",
    tone === "primary" && "bg-leaf text-white hover:bg-leaf-deep",
    tone === "accent" && "bg-(--accent) text-white",
    tone === "line" && "bg-card text-ink ring-1 ring-line ring-inset",
    extra,
  )
const textLink = "inline-flex items-center gap-1.5 text-[13px] font-semibold text-leaf hover:underline"
const eyebrow = "flex items-center gap-1.5 text-[11px] font-bold tracking-[0.15em] text-ink3"
const panel = "rounded-2xl border border-line bg-card"
// ───────── 화면 틀: 위 메뉴와 아래 안내 ─────────

const nav = [
  { to: "/s", label: "동네 매장" },
  { to: "/s/news", label: "동네 소식" },
  { to: "/s/trail", label: "꿈길 도장 투어" },
  { to: "/s/courses", label: "코스로 걷기" },
  { to: "/s/book", label: "도장 수첩" },
  { to: "/s/kuo", label: "쿠오 키우기" },
]

/** 넓게 펼쳐서 보여 주는 화면. 나머지는 폰 너비로 가운데에 놓는다 */
const isWide = (path: string) => path === "/s" || path === "/s/kuo" || path === "/s/news" || path === "/s/saved" || path.startsWith("/s/store/")

export function DesktopLayout() {
  const { pathname } = useLocation()
  const path = pathname.replace(/\/$/, "") || "/"
  return (
    <div className="flex min-h-dvh flex-col bg-paper">
      <header className="no-print sticky top-0 z-30 h-[84px] border-b border-line bg-card/90 backdrop-blur-lg">
        <div className="mx-auto flex h-full max-w-[1190px] items-center justify-between gap-5 px-5">
          {/* 이미 첫 화면이면 맨 위 그림으로 올린다 */}
          <Link to="/s" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="한신꿈길 홈" className="flex shrink-0 items-center gap-2.5">
            <Logo size={42} />
            <span className="text-[24px] leading-tight font-extrabold tracking-[-0.06em]">
              한신꿈길
              <small className="mt-0.5 block text-[8px] font-semibold tracking-[0.15em] text-ink3">HANSHIN DREAMWAY</small>
            </span>
          </Link>
          <nav aria-label="주 메뉴" className="flex h-full min-w-0 flex-1 items-stretch justify-center gap-6 overflow-x-auto [scrollbar-width:none]">
            {nav.map((item) => {
              // 가게 화면은 "동네 매장" 아래에 있다
              const active = item.to === "/s" ? path === "/s" || path.startsWith("/s/store/") : path === item.to
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={active ? "page" : undefined}
                  className={cx(
                    "relative flex shrink-0 items-center text-[15px] font-semibold whitespace-nowrap transition-colors hover:text-leaf",
                    active
                      ? "text-leaf after:absolute after:bottom-0 after:left-1/2 after:h-[3px] after:w-6 after:-translate-x-1/2 after:rounded-sm after:bg-leaf"
                      : "text-ink3",
                  )}
                >
                  {item.label}
                </Link>
              )
            })}
          </nav>
          <AccountMenu />
        </div>
      </header>

      {isWide(path) ? (
        <main className="mx-auto w-full max-w-[1190px] flex-1 px-5 pt-8 pb-16">
          <Outlet />
        </main>
      ) : (
        <main className="mx-auto my-8 w-full max-w-[480px] flex-1 overflow-hidden rounded-[28px] bg-paper pb-10 ring-1 ring-line">
          <Outlet />
        </main>
      )}

      <footer className="no-print mx-auto flex w-full max-w-[1150px] items-center gap-7 border-t border-line px-5 pt-7 pb-9">
        <Link to="/s" className="flex items-center gap-2 opacity-85">
          <Logo size={26} />
          <strong className="text-[19px] tracking-[-0.06em]">한신꿈길</strong>
        </Link>
        <p className="text-[12px] leading-relaxed text-ink2">
          한신대학교 지역연계 상생 프로그램
          <br />
          <span className="text-ink3">매장의 최신 운영정보와 혜택 조건을 방문 전에 확인해 주세요.</span>
        </p>
      </footer>
    </div>
  )
}

// ───────── 작은 부품 ─────────

/** 가게 로고. 로고가 없으면 가게 색 바탕에 아이콘을 올린다 */
function Mark({ store, className }: { store: Store; className?: string }) {
  if (store.logo) return <img src={store.logo} alt={`${store.name} 로고`} draggable={false} className={cx("shrink-0 object-contain", className)} />
  return (
    <span style={accents(store.color)} className={cx("grid shrink-0 place-items-center rounded-2xl bg-(--wash) text-(--accent)", className)}>
      <Icon icon={Store04Icon} size={28} />
    </span>
  )
}

function Empty({ icon, title, body, action }: { icon?: ReactNode; title: string; body: string; action?: ReactNode }) {
  return (
    <div className="flex min-h-[270px] flex-col items-center justify-center gap-2.5 rounded-2xl border border-dashed border-line bg-card/60 px-5 py-14 text-center text-ink3">
      {icon ?? <Icon icon={Store04Icon} size={32} />}
      <h3 className="mt-2 text-[19px] font-bold text-ink">{title}</h3>
      <p className="max-w-[460px] text-[14px] leading-relaxed">{body}</p>
      {action && <div className="mt-3">{action}</div>}
    </div>
  )
}

function Heading({ eyebrow: label, title, aside, big }: { eyebrow?: string; title: string; aside?: ReactNode; big?: boolean }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-5">
      <div>
        {label && <span className={eyebrow}>{label}</span>}
        <h2 className={cx("mt-2 leading-snug font-bold tracking-[-0.05em]", big ? "text-[31px]" : "text-[25px]")}>{title}</h2>
      </div>
      {aside}
    </div>
  )
}

// ───────── 홈 ─────────

export function DesktopHome() {
  const stores = useStores()
  const weather = useWeather()
  return (
    <>
      <HeroSlides wide />

      <div className="flex items-center justify-between gap-5 border-b border-line px-1 py-6">
        <div className="flex items-center gap-4">
          <span className="text-[34px] leading-none font-bold text-leaf tabular-nums">{String(stores.length).padStart(2, "0")}</span>
          <div>
            <strong className="text-[14px]">우리 동네 참여 매장</strong>
            <p className="text-[12px] text-ink3">매장마다 다른 이야기를 만나보세요</p>
          </div>
        </div>
        {weather && (
          <span className="flex items-center gap-2 text-[12px] text-ink2">
            <i className="size-1.5 rounded-full bg-leaf ring-4 ring-leaf-soft" />
            지금 오산 {Math.round(weather.temp)}°
          </span>
        )}
      </div>

      <Play />
      <StoreGrid stores={stores} />

      <div className="mt-8 flex items-center gap-5 rounded-2xl bg-leaf-soft px-7 py-6 text-leaf">
        <Icon icon={Leaf01Icon} size={30} />
        <div>
          <h3 className="text-[16px] font-bold">한 번의 방문이 만드는 동네의 변화</h3>
          <p className="mt-1 text-[13px] text-ink2">학생과 교직원의 일상에 가까운 가게들. 함께 찾고, 함께 즐겨요.</p>
        </div>
        <Link to="/s/news" className="ml-auto flex items-center gap-2 text-[13px] font-semibold whitespace-nowrap">
          매장 소식 살펴보기
          <Icon icon={ArrowRight01Icon} size={18} />
        </Link>
      </div>
    </>
  )
}

// 오늘의 추천, 도장 투어, 쿠오. 폰 홈의 위쪽 세 칸과 같은 내용이다.
function Play() {
  const stores = useStores()
  const { stamps, kuo, cravings } = useAppState()
  const got = firstStamps(stamps)
  const rec = useRecommendation()
  const foodCount = [...kuoFoods(stamps, kuo.fed, cravings).values()].reduce((a, b) => a + b, 0)
  const done = got.size === STORES.length
  const card = cx(panel, "flex min-w-0 flex-col p-6")
  const label = "text-[12px] font-bold text-leaf"
  const title = "mt-1 mb-1.5 text-[21px] font-bold tracking-[-0.05em]"
  const foot = "mt-auto flex gap-5 border-t border-line pt-3.5"

  return (
    <section className="pt-9">
      <Heading eyebrow="DREAMWAY TOUR" title="오늘의 추천, 그리고 도장과 쿠오" />
      <div className="grid grid-cols-[1fr_1fr_1.3fr] gap-5">
        {/* 오늘의 추천. 날씨에 맞는 메뉴가 있으면 그 메뉴, 없으면 날마다 돌아가는 가게 (lib/recommend.ts) */}
        <article className={card}>
          <span className={label}>
            오늘의 추천 · {rec.reason}
            <span className="ml-1.5 font-medium text-ink3">{rec.note}</span>
          </span>
          <Link to={`/s/store/${rec.store.id}`} className="mt-3 mb-4 flex items-center gap-3.5">
            {rec.menu?.image ? (
              <img src={rec.menu.image} alt="" className="size-[84px] shrink-0 rounded-xl object-cover" />
            ) : (
              <Mark store={rec.store} className="size-[84px]" />
            )}
            <span className="min-w-0 text-[13px] text-ink3">
              <strong className="mb-0.5 block text-[19px] leading-snug text-ink">{rec.menu?.name ?? rec.store.name}</strong>
              {rec.menu ? rec.store.name : rec.store.tagline}
              {rec.menu?.price != null && ` · ${won(rec.menu.price)}`}
            </span>
          </Link>
          <div className={foot}>
            <Link className={textLink} to={`/s/store/${rec.store.id}`}>
              매장 둘러보기
              <Icon icon={ArrowUpRight01Icon} size={15} />
            </Link>
          </div>
        </article>
        <article className={card}>
          <span className={label}>꿈길 도장 투어</span>
          <h3 className={cx(title, "tabular-nums")}>
            {got.size} / {STORES.length}
          </h3>
          <p className="text-[13px] text-ink3">{done ? "여섯 곳을 모두 다녀왔어요" : "여섯 가게에 들러 도장을 모아 보세요"}</p>
          <div className="my-4 flex justify-between">
            {stores.map((s) => (
              <Link key={s.id} to={`/s/store/${s.id}`} title={s.name} aria-label={`${s.name}${got.has(s.id) ? " 도장 찍음" : " 아직"}`}>
                <Seal logo={s.logo} at={got.get(s.id)?.at} size={44} />
              </Link>
            ))}
          </div>
          <div className={foot}>
            <Link className={textLink} to="/s/trail">
              꿈길 보기
              <Icon icon={ArrowUpRight01Icon} size={15} />
            </Link>
            <Link className={textLink} to="/s/book">
              도장 수첩
              <Icon icon={ArrowUpRight01Icon} size={15} />
            </Link>
          </div>
        </article>

        <article className={cx(panel, "flex min-w-0 items-center gap-1.5 py-2 pr-6 pl-1")}>
          <KuoPreview />
          <div className="min-w-0">
            <span className={label}>쿠오 키우기</span>
            <h3 className={title}>{levelOf(kuo.fed.length).name}</h3>
            <p className="text-[13px] text-ink3">{foodCount > 0 ? `줄 수 있는 먹이가 ${foodCount}개 있어요` : "도장을 받으면 쿠오 먹이가 생겨요"}</p>
            <Link className={button("primary", "mt-4 px-3.5! py-2.5! text-[13px]!")} to="/s/kuo">
              쿠오 만나러 가기
              <Icon icon={ArrowRight01Icon} size={16} />
            </Link>
          </div>
        </article>

      </div>
    </section>
  )
}

/** 홈에 놓는 움직이는 쿠오      </div>
    </section>
  )
}

/** 홈에 놓는 움직이는 쿠오. 끌어서 돌릴 수 있고, 지금 입고 있는 꾸미기를 그대로 보여 준다. */
function KuoPreview() {
  const { kuo } = useAppState()
  const [params] = useSearchParams()
  const box = useRef<HTMLDivElement>(null)
  const stage = useRef<KuoStage | null>(null)
  const wear = useRef(kuo.wear)
  wear.current = kuo.wear
  const stageParam = params.get("stage")
  const growth = stageFromParam(stageParam) ?? shownStage(kuo.fed.length, kuo.wear)
  const liveGrowth = useRef(growth)
  liveGrowth.current = growth

  useEffect(() => {
    let gone = false
    import("@/kuo3d")
      .then(({ mountKuo }) => {
        if (gone || !box.current) return
        stage.current = mountKuo(box.current, liveGrowth.current, undefined, false, { clouds: false, theme: wear.current.theme })
        stage.current?.setWear(wear.current)
      })
      .catch(() => {})
    return () => {
      gone = true
      stage.current?.dispose()
      stage.current = null
    }
  }, [])

  useEffect(() => {
    stage.current?.setWear(kuo.wear)
  }, [kuo.wear])

  useEffect(() => {
    stage.current?.setTheme(kuo.wear.theme ?? "main")
  }, [kuo.wear.theme])
  useEffect(() => { stage.current?.setStage(growth) }, [growth])

  return <div ref={box} role="img" aria-label="쿠오" className="h-[200px] min-w-0 shrink-0 basis-[46%]" />
}

const storeGrid = "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"

function StoreGrid({ stores }: { stores: Store[] }) {
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState("전체")
  const { favorites } = useAppState()
  const filtered = useMemo(() => filterStores(favoritesFirst(stores, favorites), filter, query), [stores, favorites, filter, query])

  return (
    <section id="store-section" className="scroll-mt-[100px] pt-9">
      <Heading
        eyebrow="OUR LOCAL STORES"
        title="오늘은 어떤 가게에 갈까요?"
        aside={
          <span className="text-[14px] text-ink3">
            함께하는 매장 <b className="text-leaf">{stores.length}</b>곳
          </span>
        }
      />
      <div className="mb-6">
        <StoreFilterBar wide filter={filter} query={query} onFilter={setFilter} onQuery={setQuery} />
      </div>
      {filtered.length ? (
        <div className={storeGrid}>
          {filtered.map((s) => (
            <StoreCard key={s.id} store={s} />
          ))}
        </div>
      ) : (
        <Empty
          icon={<Icon icon={Search01Icon} size={32} />}
          title="검색 결과가 없어요"
          body="다른 매장 이름이나 메뉴로 다시 찾아보세요."
          action={
            <button
              type="button"
              className={button("line")}
              onClick={() => {
                setQuery("")
                setFilter("전체")
              }}
            >
              전체 매장 보기
            </button>
          }
        />
      )}
    </section>
  )
}

function StoreCard({ store: s }: { store: Store }) {
  const { stamps, status } = useAppState()
  const stamped = firstStamps(stamps).has(s.id)
  const st = todayStatus(status, s.id)
  const to = `/s/store/${s.id}`
  return (
    <article style={accents(s.color)} className={cx(panel, "overflow-hidden transition duration-200 hover:-translate-y-1 hover:shadow-[0_12px_28px_#263c2711]")}>
      <div className="relative h-[165px] overflow-hidden bg-(--wash)">
        <Link to={to} tabIndex={-1} aria-hidden="true" className="relative flex size-full items-center justify-center">
          <span className="pointer-events-none absolute -top-6 left-4 text-[160px] leading-[1.4] font-extrabold text-(--accent) opacity-[0.055]">
            {s.name[0]}
          </span>
          <Mark store={s} className="relative size-[136px]" />
        </Link>
        <FavoriteButton store={s} className="absolute top-3 right-3 size-[34px] rounded-full bg-card/70 backdrop-blur" />
        {(st && st !== "open") || stamped ? (
          <span className="absolute bottom-3 left-3 flex items-center gap-1 rounded bg-card px-2 py-1 text-[11px] font-semibold text-(--accent)">
            {st && st !== "open" ? (
              statusLabel[st]
            ) : (
              <>
                <Icon icon={Tick02Icon} size={13} />
                도장 완료
              </>
            )}
          </span>
        ) : null}
      </div>
      <div className="px-5 pt-5 pb-4">
        <span className="text-[12px] font-bold text-(--accent)">{s.category}</span>
        <h3 className="mt-1 mb-2 text-[21px] font-bold tracking-[-0.05em]">
          <Link to={to} className="flex items-center justify-between gap-1.5">
            {s.name}
            <Icon icon={ArrowUpRight01Icon} size={20} className="text-ink3" />
          </Link>
        </h3>
        <p className="truncate text-[13px] text-ink3">{s.tagline}</p>
        <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3">
          <span className="flex items-center gap-1 text-[12px] text-ink3">
            <Icon icon={Location01Icon} size={14} />
            {s.address ? "위치 정보 확인" : "한신대학교 주변 매장"}
          </span>
          <Link className={cx(textLink, "text-[12px]!")} to={to}>
            자세히 보기
            <Icon icon={ArrowUpRight01Icon} size={14} />
          </Link>
        </div>
      </div>
    </article>
  )
}

// ───────── 관심 매장 ─────────

export function DesktopSaved() {
  const stores = useStores()
  const { favorites } = useAppState()
  const saved = stores.filter((s) => favorites.includes(s.id))
  return (
    <section className="pt-4">
      <Heading big eyebrow="MY NEIGHBORHOOD" title="다시 가고 싶은 가게" aside={<span className="text-[13px] text-ink3">관심 매장은 이 기기에 저장됩니다</span>} />
      {saved.length ? (
        <div className={storeGrid}>
          {saved.map((s) => (
            <StoreCard key={s.id} store={s} />
          ))}
        </div>
      ) : (
        <Empty
          icon={<Icon icon={FavouriteIcon} size={36} />}
          title="마음에 드는 매장을 담아보세요"
          body="매장 카드의 하트를 누르면 이곳에서 다시 볼 수 있어요."
          action={
            <Link className={button("primary")} to="/s">
              매장 둘러보기
              <Icon icon={ArrowRight01Icon} size={16} />
            </Link>
          }
        />
      )}
    </section>
  )
}

// ───────── 동네 소식 ─────────

function PostCard({ store, at, body }: { store?: Store; at: number; body: string }) {
  return (
    <article style={accents(store?.color ?? "#245e49")} className={cx(panel, "p-6")}>
      <div className="mb-5 flex items-center gap-3">
        {store ? <Mark store={store} className="size-[52px]" /> : <Logo size={52} />}
        <span className="text-[14px] font-semibold">
          {store?.name ?? "한신꿈길"}
          <small className="block text-[12px] font-normal text-(--accent)">{dateTime.format(at)}</small>
        </span>
        <Icon icon={Notification01Icon} size={22} className="ml-auto text-(--accent)" />
      </div>
      <p className="text-[15px] leading-[1.9] break-words whitespace-pre-wrap text-ink2">{body}</p>
      {store && (
        <Link className={cx(textLink, "mt-5")} to={`/s/store/${store.id}`}>
          매장 정보와 방문 안내
          <Icon icon={ArrowUpRight01Icon} size={17} />
        </Link>
      )}
    </article>
  )
}

export function DesktopNews() {
  const stores = useStores()
  const { posts } = useAppState()
  const sorted = [...posts].sort((a, b) => b.at - a.at)
  return (
    <section className="pt-4">
      <Heading big eyebrow="NEIGHBORHOOD NEWS" title="동네의 새로운 소식" />
      <p className="-mt-2 mb-6 text-[15px] text-ink2">사장님들이 직접 올리는 이야기</p>
      {sorted.length ? (
        <div className="grid grid-cols-2 gap-5">
          {sorted.map((post) => (
            <PostCard key={post.id} store={stores.find((s) => s.id === post.storeId)} at={post.at} body={post.body} />
          ))}
        </div>
      ) : (
        <Empty
          icon={<Icon icon={Notification01Icon} size={40} />}
          title="새로운 소식을 준비하고 있어요"
          body="사장님이 올린 소식이 이곳에 나타나요."
          action={
            <Link className={button("line")} to="/s">
              먼저 매장 둘러보기
              <Icon icon={ArrowRight01Icon} size={16} />
            </Link>
          }
        />
      )}
    </section>
  )
}

// ───────── 가게 한 곳 ─────────

const NO_STORY = "한신대학교 지역연계 상생 프로그램과 함께하는 매장입니다. 자세한 매장 이야기를 곧 만나보세요."
const h2 = "mt-8 mb-5 text-[21px] font-bold tracking-[-0.05em] first:mt-0"
const prose = "text-[15px] leading-[2] break-words whitespace-pre-wrap text-ink2"

export function DesktopStore() {
  const { id } = useParams()
  const store = useStore(id)
  const { stamps, status, posts } = useAppState()
  const [tab, setTab] = useState("intro")
  const [note, setNote] = useState("")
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
      <Empty
        title="매장을 찾을 수 없어요"
        body="참여 중인 매장을 목록에서 다시 찾아보세요."
        action={
          <Link className={button("primary")} to="/s">
            매장 목록으로
          </Link>
        }
      />
    )
  }

  const s = store
  const stamp = firstStamps(stamps).get(s.id)
  const st = todayStatus(status, s.id)
  const news = posts.filter((p) => p.storeId === s.id).sort((a, b) => b.at - a.at)
  // 예시 사진은 실제 매장 사진이 아니라서 큰 자리에는 쓰지 않는다
  const cover = s.storyImage ?? (s.photoIsSample ? undefined : s.photo)

  const share = () => {
    if (navigator.share) void navigator.share({ title: `${s.name} · 한신꿈길`, url: location.href }).catch(() => {})
    else void navigator.clipboard.writeText(location.href).then(() => toast("매장 링크를 복사했어요"))
  }
  const send = (e: FormEvent) => {
    e.preventDefault()
    if (!note.trim()) return
    addFeedback(s.id, note.trim())
    setNote("")
    toast("사장님께 전했어요")
  }

  const tabs = [
    ["intro", "홈"],
    ["menus", "메뉴"],
    // 리뷰는 서버에만 있어서, 서버가 연결되지 않았으면 탭을 보여 주지 않는다
    ...(serverOn ? [["reviews", "리뷰"]] : []),
    ["info", "이용정보"],
    ["news", `매장소식${news.length ? ` ${news.length}` : ""}`],
  ]

  return (
    <section style={accents(s.color)}>
      <Link to="/s" className="mb-6 inline-flex items-center gap-1 text-[13px] text-ink3 hover:text-leaf">
        <Icon icon={ArrowLeft01Icon} size={17} />
        우리 동네 매장
      </Link>
      <div className="mb-7 flex items-center justify-between gap-5">
        <div className="flex items-center gap-5">
          <Mark store={s} className="size-[91px]" />
          <div>
            <span className="text-[12px] font-bold text-(--accent)">{s.category}</span>
            {serverOn && count && <span className="text-[12px] text-ink3"> · 리뷰 {count}</span>}
            <h1 className="mt-1 mb-1.5 text-[34px] leading-snug font-bold tracking-[-0.05em]">{s.name}</h1>
            <p className="text-[14px] text-ink3">{s.tagline}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <FavoriteButton store={s} className="size-[46px] rounded-[10px] bg-card ring-1 ring-line ring-inset" />
          <button type="button" className={button("line")} onClick={share}>
            <Icon icon={Share08Icon} size={16} />
            공유
          </button>
        </div>
      </div>

      <div role="tablist" className="mb-7 flex gap-9 border-b border-line">
        {tabs.map(([key, name]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={cx(
              "relative pb-4 text-[15px]",
              tab === key ? "font-bold text-(--accent) after:absolute after:inset-x-0 after:-bottom-px after:h-[3px] after:bg-(--accent)" : "text-ink3",
            )}
          >
            {name}
            {key === "reviews" && count && count !== "0" && (
              <span className="ml-1 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-(--accent) px-1 align-[2px] text-[11px] font-bold text-white">{count}</span>
            )}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)_307px] items-start gap-9">
        <div className="min-w-0">
          {tab === "intro" && (
            <>
              {cover ? (
                <div className={cx("overflow-hidden rounded-2xl bg-(--wash)", !s.storyImage && "aspect-[2.15]")}>
                  <img
                    src={cover}
                    alt={s.storyImage ? `${s.name} 소개 메인 이미지` : `${s.name} 매장 사진`}
                    className={s.storyImage ? "block w-full" : "size-full object-cover"}
                  />
                </div>
              ) : (
                <div className="flex aspect-[2.15] flex-col items-center justify-center gap-2.5 rounded-2xl bg-(--wash) text-(--accent)">
                  <Mark store={s} className="size-[120px]" />
                  <span className="text-[18px] font-semibold">우리 동네, {s.name}</span>
                  <small className="text-[12px] opacity-60">매장 사진을 준비하고 있어요</small>
                </div>
              )}
              <h2 className={h2}>가게 이야기</h2>
              <p className={prose}>{s.story ?? NO_STORY}</p>
              {s.firstPick && (
                <>
                  <h2 className={h2}>처음이면 이 메뉴</h2>
                  <p className={prose}>{s.firstPick}</p>
                </>
              )}
              {s.benefit && (
                <>
                  <h2 className={h2}>한신대생 혜택</h2>
                  <p className={prose}>{s.benefit}</p>
                </>
              )}
              {news.length > 0 && (
                <>
                  <h2 className={h2}>사장님 소식</h2>
                  <PostCard store={s} at={news[0].at} body={news[0].body} />
                </>
              )}
              {s.link && (
                <a className={cx(textLink, "mt-6")} href={s.link} target="_blank" rel="noreferrer">
                  가게 소개 링크 열기
                  <Icon icon={ArrowUpRight01Icon} size={17} />
                </a>
              )}
              <h2 className={h2}>사장님께 한마디</h2>
              <form onSubmit={send}>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={3}
                  maxLength={300}
                  aria-label="사장님께 한마디"
                  placeholder="좋았던 점이나 바라는 점을 편하게 적어 주세요"
                  className="w-full resize-y rounded-[10px] border border-line bg-card px-3.5 py-3 text-[14px] leading-relaxed outline-none placeholder:text-ink3 focus:border-leaf focus:ring-3 focus:ring-leaf-soft"
                />
                <div className="mt-2.5 flex items-center justify-between gap-3">
                  <span className="text-[13px] text-ink3">사장님만 볼 수 있어요</span>
                  <button type="submit" className={button("accent")} disabled={!note.trim()}>
                    사장님께 전하기
                  </button>
                </div>
              </form>
            </>
          )}

          {tab === "menus" && (
            <>
              {/* 메뉴북을 먼저, 그 아래 메뉴 목록 */}
              <div className="mb-8">
                <MenuBook storeId={s.id} spread />
              </div>
              <h2 className={h2}>메뉴</h2>
              {s.menuNotes && s.menus.length > 0 && !s.menusAreSample && (
                <aside aria-label="주문 안내" className="mb-5 rounded-xl border border-line bg-wash px-5 py-4 text-[14px] leading-[1.8]">
                  <strong>주문 안내</strong>
                  <ul className="mt-2 list-disc pl-5">
                    {s.menuNotes.map((n) => (
                      <li key={n}>{n}</li>
                    ))}
                  </ul>
                </aside>
              )}
              {s.menus.length ? (
                <MenuList menus={s.menus} sample={s.menusAreSample} />
              ) : (
                <Empty title="메뉴를 준비하고 있어요" body="사장님이 확인한 메뉴와 가격을 등록하면 이곳에서 볼 수 있어요." />
              )}
            </>
          )}

          {tab === "info" && (
            <>
              <h2 className={h2}>방문 전에 확인해 주세요</h2>
              <dl className="mb-7">
                {(
                  [
                    ["주소", s.address],
                    ["영업시간", s.hours],
                    ["휴무일", s.closedOn],
                    ["전화", s.phone],
                    ...(s.walkMinutes != null ? [["걸어서", `정문에서 ${s.walkMinutes}분`]] : []),
                  ] as [string, string | undefined][]
                ).map(([name, value]) => (
                  <div key={name} className="grid grid-cols-[110px_1fr] gap-4 border-b border-line py-4 text-[14px]">
                    <dt className="font-semibold">{name}</dt>
                    <dd className={cx("whitespace-pre-wrap", !value && "text-ink3")}>{value || "매장에서 확인 후 안내할 예정이에요"}</dd>
                  </div>
                ))}
              </dl>
              <StoreMap store={s} className="mb-5 h-[420px] w-full overflow-hidden rounded-2xl bg-wash" />
              <MapButton store={s} />
              {!s.address && <p className="mt-3 text-[12px] text-ink3">아직 정확한 주소를 등록하지 않아 지도 검색 결과로 연결합니다.</p>}
            </>
          )}

          {tab === "news" && (
            <>
              <h2 className={h2}>매장 소식</h2>
              {news.length ? (
                <div className="space-y-4">
                  {news.map((p) => (
                    <PostCard key={p.id} store={s} at={p.at} body={p.body} />
                  ))}
                </div>
              ) : (
                <Empty icon={<Icon icon={Notification01Icon} size={34} />} title="아직 올라온 소식이 없어요" body="사장님이 소식을 올리면 이곳에서 볼 수 있어요." />
              )}
            </>
          )}

          {tab === "reviews" && (
            <>
              <h2 className={h2}>리뷰 {count}</h2>
              <p className="mb-4 text-[13px] text-ink3">이 가게에서 도장을 받은 사람이 써요.</p>
              <Reviews storeId={s.id} data={reviewData} />
            </>
          )}

        </div>

        <aside className={cx(panel, "sticky top-[108px] px-6 py-6")}>
          <span className={eyebrow}>LET’S VISIT</span>
          <h2 className="my-2.5 text-[21px] font-bold tracking-[-0.05em]">오늘, 직접 만나볼까요?</h2>
          <p className="mb-6 text-[13px] leading-[1.9] text-ink3">
            메뉴를 살펴보고
            <br />
            우리 동네 가게로 발걸음해 보세요.
          </p>
          {st && <span className="mb-4 inline-block rounded-full bg-(--wash) px-2.5 py-1 text-[12px] font-semibold text-(--accent)">{statusLabel[st]}</span>}
          <div className="mb-3.5 flex items-start gap-2.5 text-[13px] whitespace-pre-wrap text-ink2">
            <Icon icon={Clock01Icon} size={17} className="mt-0.5 text-ink3" />
            <span>{s.hours || "영업시간 확인 후 안내 예정"}</span>
          </div>
          <div className="mb-3.5 flex items-start gap-2.5 text-[13px] whitespace-pre-wrap text-ink2">
            <Icon icon={Location01Icon} size={17} className="mt-0.5 text-ink3" />
            <span>{s.address || "정확한 위치 확인 후 안내 예정"}</span>
          </div>
          <MapButton store={s} className="mt-3 w-full text-[13px]!" />
          {s.phone ? (
            <a className={button("line", "mt-2.5 w-full text-[13px]!")} href={`tel:${s.phone.replace(/[^0-9+]/g, "")}`}>
              <Icon icon={Call02Icon} size={17} />
              방문 전 전화 문의
            </a>
          ) : (
            <div className="mt-2.5 flex items-center justify-center gap-2 rounded-[10px] border border-line p-3 text-[13px] text-ink3">
              <Icon icon={Call02Icon} size={16} />
              전화번호 등록 예정
            </div>
          )}
          <div className="mt-3.5 flex items-center gap-3 rounded-[10px] bg-(--wash) p-3 text-[12px] leading-[1.7] text-ink2">
            <Seal logo={s.logo} at={stamp?.at} size={44} />
            <span className="min-w-0 flex-1">
              {stamp
                ? `${dateOnly.format(stamp.at)}에 도장을 찍었어요`
                : "먹고 리뷰를 올릴 때마다 도장이 찍혀요."}
            </span>
          </div>
          <small className="mt-4 block text-center text-[11px] text-ink3">영업정보와 혜택 조건은 방문 전 확인해 주세요.</small>
        </aside>
      </div>
    </section>
  )
}

function MapButton({ store, className }: { store: Store; className?: string }) {
  return (
    <a className={button("accent", className)} href={mapUrl(store)} target="_blank" rel="noreferrer" onClick={() => logInterest(store.id, "map")}>
      <Icon icon={Navigation03Icon} size={17} />
      {store.address ? "매장까지 길찾기" : "지도에서 매장 검색"}
      <Icon icon={ArrowUpRight01Icon} size={15} />
    </a>
  )
}

function MenuList({ menus, sample }: { menus: MenuItem[]; sample?: boolean }) {
  const groups = Array.from(new Set(menus.map((m) => m.group ?? "")))
  const note = "mb-5 rounded-lg bg-wash px-4 py-3 text-[13px] leading-[1.8] text-ink2"
  return (
    <div>
      {sample && <p className={note}>아직 확인하지 못한 예시 메뉴예요. 매장에 다녀온 뒤에 올릴게요.</p>}
      {menus.some((m) => m.imageIsAi) && <p className={note}>‘AI 참고 이미지’는 메뉴 이해를 돕기 위한 이미지로, 실제 제공 모습과 다를 수 있어요.</p>}
      {groups.map((group) => {
        const items = menus.filter((m) => (m.group ?? "") === group)
        return (
          <section key={group} aria-label={group || "메뉴 목록"} className="mt-7 first:mt-0">
            {group && (
              <h3 className="mb-3.5 flex items-center gap-2 text-[17px] font-bold">
                {group}
                <span className="rounded-full bg-(--wash) px-2 py-0.5 text-[12px] font-medium text-(--accent)">{items.length}</span>
              </h3>
            )}
            <div className="border-t border-line">
              {items.map((m, i) => (
                <article key={i} className="flex items-center gap-4 border-b border-line py-5">
                  {m.image && (
                    <figure className="w-24 shrink-0">
                      <img
                        src={m.image}
                        alt={m.name + (m.imageIsAi ? " · AI 참고 이미지" : "")}
                        loading="lazy"
                        width={96}
                        height={96}
                        className="size-24 rounded-[10px] object-cover"
                      />
                      {m.imageIsAi && <figcaption className="mt-1.5 text-center text-[11px] text-ink3">AI 참고 이미지</figcaption>}
                    </figure>
                  )}
                  <h4 className="min-w-0 flex-1 text-[17px] font-bold">{m.name}</h4>
                  <strong className="text-[16px] whitespace-nowrap tabular-nums">{m.price == null ? "가격 확인 중" : won(m.price)}</strong>
                </article>
              ))}
            </div>
          </section>
        )
      })}
    </div>
  )
}
