// 공통 부품. 화면 세 종류(학생·사장님·운영팀)가 같이 씁니다.
// 원칙: 회색 바탕 위 흰 면, 그림자 없음, 강조색 하나, 그림 대신 선 아이콘.

import { useEffect, useRef, useState, useSyncExternalStore, type ButtonHTMLAttributes, type PointerEvent, type ReactNode } from "react"
import { Link, NavLink, useLocation } from "react-router-dom"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"
import { ArrowDown01Icon, ArrowRight01Icon, FavouriteIcon, Leaf01Icon, Search01Icon, Tick02Icon } from "@hugeicons/core-free-icons"

import { STORES, STORE_FILTERS, type Store } from "@/data/stores"
import { couponsLeft, serverOn, signOut, toggleFavorite, useAccount, useAppState, type Role } from "@/lib/state"

export function cx(...parts: (string | false | null | undefined)[]) {
  return parts.filter(Boolean).join(" ")
}

export function Icon({ icon, size = 22, className }: { icon: IconSvgElement; size?: number; className?: string }) {
  return <HugeiconsIcon icon={icon} size={size} strokeWidth={1.8} aria-hidden className={cx("shrink-0", className)} />
}

// ───────── 화면 너비 ─────────
// 넓은 화면(컴퓨터)에서는 교수님 웹의 구성을, 좁은 화면(폰)에서는 모바일 앱 구성을 보여 준다.

const desktopQuery = window.matchMedia("(min-width: 960px)")

export function useIsDesktop(): boolean {
  return useSyncExternalStore(
    (l) => {
      desktopQuery.addEventListener("change", l)
      return () => desktopQuery.removeEventListener("change", l)
    },
    () => desktopQuery.matches,
  )
}

export function Chevron() {
  return <Icon icon={ArrowRight01Icon} size={20} className="text-ink3" />
}

/** 교수님 웹과 같은 한신꿈길 마크 (public/icon.svg) */
export function Logo({ size = 28 }: { size?: number }) {
  return <img src="icon.svg" alt="" width={size} height={size} draggable={false} className="shrink-0" />
}

// ───────── 버튼 ─────────

const tones = {
  ink: "bg-ink text-white",
  leaf: "bg-leaf text-white",
  seal: "bg-seal text-white",
  line: "bg-card text-ink ring-1 ring-inset ring-line",
  soft: "bg-wash text-ink2",
} as const

export const btn = (tone: keyof typeof tones = "ink", size: "md" | "lg" | "sm" = "md", extra?: string) =>
  cx(
    "inline-flex shrink-0 items-center justify-center gap-1.5 font-semibold transition-[scale,opacity] duration-150 select-none active:scale-[0.97] active:opacity-90 disabled:opacity-35 disabled:active:scale-100",
    size === "lg"
      ? "min-h-14 rounded-2xl px-6 text-[17px]"
      : size === "sm"
        ? "min-h-9 rounded-[10px] px-3 text-[14px]"
        : "min-h-12 rounded-2xl px-5 text-[16px]",
    tones[tone],
    extra,
  )

export function Btn({
  tone,
  size,
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: keyof typeof tones; size?: "md" | "lg" | "sm" }) {
  return <button type="button" {...props} className={btn(tone, size, className)} />
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cx("rounded-3xl bg-card p-5", className)}>{children}</div>
}

export function SectionTitle({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="mb-3 flex items-baseline justify-between gap-3 px-1">
      <h2 className="text-[19px] leading-tight font-bold">{children}</h2>
      {aside && <span className="shrink-0 text-[13px] text-ink3">{aside}</span>}
    </div>
  )
}

export const fieldClass =
  "w-full rounded-2xl bg-card px-4 py-3.5 text-[16px] ring-1 ring-inset ring-line placeholder:text-ink3 focus:ring-2 focus:ring-ink focus:outline-none"

// ───────── 매장 그림 ─────────
// 실제 매장 사진이 있으면 사진을, 없으면 교수님 웹의 가게 로고를 가게 색 바탕에 올린다.
// 로고도 없으면 이름 첫 글자를 색 타일에 올린다.

const hues = [
  ["#fff0e6", "#d9570b"],
  ["#ffe9ee", "#d6336c"],
  ["#eaf3ff", "#1b64da"],
  ["#fff6d9", "#b27a00"],
  ["#e6f6ee", "#087a45"],
  ["#f1edff", "#6741d9"],
]

export function Thumb({
  store,
  className,
  size = 30,
  tag,
  steam,
  logo,
}: {
  store: Store
  /** 사진이 있어도 로고를 보여 준다. 가게를 나란히 늘어놓는 곳에 쓴다 */
  logo?: boolean
  className?: string
  size?: number
  /** 김이 오르고 사진이 천천히 움직이게 한다. 큰 사진에만 쓴다 */
  steam?: boolean
  /** 예시 사진일 때 "예시" 표시를 보일지. 작은 그림에서는 끈다 */
  tag?: boolean
}) {
  if (store.logo && (logo || !store.photo || store.photoIsSample)) {
    return (
      <div
        className={cx("relative overflow-hidden", className)}
        style={{ backgroundColor: `color-mix(in srgb, ${store.color} 7%, white)` }}
      >
        <img src={store.logo} alt="" loading="lazy" draggable={false} className="absolute inset-0 m-auto size-[88%] object-contain" />
      </div>
    )
  }
  if (store.photo) {
    return (
      <div className={cx("relative overflow-hidden bg-wash", className)}>
        <img src={store.photo} alt="" loading="lazy" draggable={false} className={cx("size-full object-cover", steam && "animate-drift")} />
        {steam && <Steam />}
        {tag && store.photoIsSample && (
          <span className="absolute bottom-2 left-2 rounded-md bg-black/55 px-1.5 py-0.5 text-[11px] font-semibold text-white">
            예시 사진
          </span>
        )}
      </div>
    )
  }
  const [bg, fg] = hues[Math.max(0, STORES.findIndex((s) => s.id === store.id)) % hues.length]
  return (
    <div
      aria-hidden
      className={cx("grid place-items-center font-bold select-none", className)}
      style={{ backgroundColor: bg, color: fg, fontSize: size, lineHeight: 1 }}
    >
      {store.name.replace(/\s/g, "").charAt(0)}
    </div>
  )
}

/** 음식 사진 위로 오르는 김. 부모에 relative와 overflow-hidden이 있어야 한다. */
export function Steam() {
  // 흐릿한 흰 덩어리 셋이 시간차를 두고 올라간다. 움직임을 줄여 달라고 한 기기에서는 보이지 않는다
  const puff = "absolute -bottom-[10%] h-3/4 w-[26%] animate-steam rounded-full bg-[radial-gradient(closest-side,rgb(255_255_255/0.6),transparent)] opacity-0 blur-md"
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden motion-reduce:hidden">
      <i className={cx(puff, "left-[18%]")} />
      <i className={cx(puff, "left-[40%] [animation-delay:1.7s] [animation-duration:6s]")} />
      <i className={cx(puff, "left-[60%] [animation-delay:3.1s] [animation-duration:5.5s]")} />
    </div>
  )
}

// ───────── 도장 ─────────

const sealDate = new Intl.DateTimeFormat("ko-KR", { month: "numeric", day: "numeric" })

/** at이 있으면 찍힌 도장, 없으면 빈 자리. logo를 주면 가게 로고가 도장 모양이 된다. */
export function Seal({
  at,
  index,
  size = 72,
  animate,
  logo,
  lit,
}: {
  name?: string
  logo?: string
  at?: number
  /** 도장이 없어도 칼라로 보여 준다 (도장 수첩에서 고른 가게) */
  lit?: boolean
  index?: number
  size?: number
  animate?: boolean
}) {
  if (logo) {
    return (
      <div className={cx("relative", at != null && animate && "animate-stamp")} style={{ width: size, height: size }}>
        <div
          className={cx(
            "grid size-full place-items-center overflow-hidden rounded-full",
            at != null ? "bg-card ring-2 ring-leaf" : "bg-wash ring-1 ring-line",
          )}
        >
          <img src={logo} alt="" draggable={false} className={cx("size-[86%] object-contain", at == null && !lit && "opacity-25 grayscale")} />
        </div>
        {at != null && (
          <p
            className="absolute -bottom-1 left-1/2 -translate-x-1/2 rounded-full bg-leaf px-1.5 py-0.5 leading-none font-semibold whitespace-nowrap text-white tabular-nums"
            style={{ fontSize: Math.max(10, size * 0.13) }}
          >
            {sealDate.format(at)}
          </p>
        )}
      </div>
    )
  }
  if (at == null) {
    return (
      <div className="grid place-items-center rounded-full bg-wash text-ink3" style={{ width: size, height: size }}>
        <span className="font-bold tabular-nums" style={{ fontSize: size * 0.28 }}>
          {index}
        </span>
      </div>
    )
  }
  return (
    <div
      className={cx("grid place-items-center rounded-full bg-leaf text-white", animate && "animate-stamp")}
      style={{ width: size, height: size }}
    >
      <div className="text-center">
        <HugeiconsIcon icon={Tick02Icon} size={size * 0.36} strokeWidth={2.6} aria-hidden className="mx-auto" />
        <p className="font-semibold tabular-nums opacity-90" style={{ fontSize: Math.max(10, size * 0.15) }}>
          {sealDate.format(at)}
        </p>
      </div>
    </div>
  )
}

// ───────── 홈의 첫 그림 ─────────
// 교수님 웹의 첫 화면 그림. 넓은 화면에서는 소개 글과 버튼까지 크게 보여 주고,
// 폰에서는 도장과 가게가 첫 화면에 들어오도록 얇은 배너로만 보여 준다.

const HERO_ART = "images/neighborhood.webp"

/** flat = 넘어가는 그림(pages/HeroSlides.tsx) 안에 한 장으로 들어갈 때. 테두리와 둥근 모서리 없이 자리를 꽉 채운다 */
export function Hero({ wide, flat }: { wide?: boolean; flat?: boolean }) {
  if (!wide) {
    return (
      <section className={cx("relative overflow-hidden bg-[#f4f0e6]", flat ? "h-full" : "h-[116px] rounded-3xl border border-line")}>
        <img src={HERO_ART} alt="" draggable={false} className="absolute inset-y-0 right-0 h-full w-[64%] object-cover object-[62%_58%]" />
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(90deg,#f4f0e6_0%,#f4f0e6_40%,#f4f0e6a0_56%,transparent_74%)]" />
        <div className="relative flex h-full flex-col justify-center px-5">
          <span className="flex items-center gap-1 text-[12px] font-bold text-ink2">
            <Icon icon={Leaf01Icon} size={13} /> 한신대학교 상생 프로그램
          </span>
          <h1 className="mt-1.5 text-[20px] leading-[1.35] font-extrabold tracking-[-0.05em]">
            학교 옆, 우리 동네
            <br />
            <span className="text-[#477653]">좋은 가게를 만나는 길</span>
          </h1>
        </div>
      </section>
    )
  }
  return (
    <section className={cx("relative overflow-hidden bg-[#edeedd] px-12 py-11", flat ? "h-full" : "min-h-[350px] rounded-[22px] border border-line")}>
      <div aria-hidden className="absolute inset-0">
        <img src={HERO_ART} alt="" draggable={false} className="size-full object-cover object-[center_59%] opacity-95" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,#f4f0e6_0%,#f4f0e6ee_22%,#f4f0e6a0_38%,transparent_58%)]" />
        <span className="absolute right-6 bottom-4 rounded-full bg-[#fff9ed]/85 px-3 py-1 text-[11px] text-ink2">대학과 동네가 함께 걷는 길</span>
      </div>
      <div className="relative max-w-[510px]">
        <span className="flex items-center gap-1.5 text-[12px] font-bold text-ink2">
          <Icon icon={Leaf01Icon} size={15} /> 한신대학교 지역연계 상생 프로그램
        </span>
        <h1 className="mt-4 mb-4 text-[36px] leading-[1.5] font-extrabold tracking-[-0.06em]">
          학교 옆, 우리 동네
          <br />
          <span className="text-[#477653]">좋은 가게를 만나는 길</span>
        </h1>
        <p className="text-[15px] leading-[1.85] text-ink2">
          한신꿈길에서 오늘의 한 끼를 찾아보세요.
          <br />
          여러분의 방문이 우리 동네에 힘이 됩니다.
        </p>
        <button
          type="button"
          className={btn("leaf", "md", "mt-6 rounded-[10px]! text-[14px]!")}
          onClick={() => document.getElementById("store-section")?.scrollIntoView({ behavior: "smooth" })}
        >
          우리 동네 매장 보기
          <Icon icon={ArrowRight01Icon} size={18} />
        </button>
      </div>
    </section>
  )
}

// ───────── 관심 매장 하트 ─────────

export function FavoriteButton({ store, className }: { store: Store; className?: string }) {
  const { favorites } = useAppState()
  const saved = favorites.includes(store.id)
  return (
    <button
      type="button"
      aria-label={`${store.name} 관심 매장 ${saved ? "해제" : "추가"}`}
      aria-pressed={saved}
      onClick={() => toggleFavorite(store.id)}
      className={cx("grid place-items-center transition-colors hover:text-seal", saved ? "text-seal [&_path]:fill-current" : "text-ink3", className)}
    >
      <Icon icon={FavouriteIcon} size={20} />
    </button>
  )
}

// ───────── 가게 분류와 검색 ─────────

export function StoreFilterBar({
  filter,
  query,
  onFilter,
  onQuery,
  wide,
}: {
  filter: string
  query: string
  onFilter: (name: string) => void
  onQuery: (text: string) => void
  wide?: boolean
}) {
  return (
    <div className={cx("flex gap-3", wide ? "items-center justify-between" : "flex-col")}>
      <div
        role="group"
        aria-label="매장 분류"
        className={cx("flex items-center gap-1.5", wide ? "flex-wrap" : "-mx-5 overflow-x-auto px-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden")}
      >
        {STORE_FILTERS.map((f) => (
          <button
            key={f.name}
            type="button"
            onClick={() => onFilter(f.name)}
            className={cx(
              "shrink-0 rounded-full border whitespace-nowrap transition-colors",
              wide ? "px-3.5 py-2 text-[13px]" : "px-4 py-2 text-[14px]",
              filter === f.name ? "border-ink bg-ink text-white" : "border-line bg-card text-ink2",
            )}
          >
            {f.name}
          </button>
        ))}
      </div>
      <label className={cx("flex shrink-0 items-center gap-2.5 border border-line bg-card text-ink3", wide ? "h-10 w-[260px] rounded-[10px] px-3" : "h-12 rounded-2xl px-4")}>
        <Icon icon={Search01Icon} size={18} />
        <input
          aria-label="매장 또는 메뉴 검색"
          placeholder="매장 이름, 메뉴 검색"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          className={cx("w-full min-w-0 bg-transparent text-ink outline-none placeholder:text-ink3", wide ? "text-[13px]" : "text-[16px]")}
        />
        {query && (
          <button type="button" aria-label="검색어 지우기" className="text-[20px] leading-none" onClick={() => onQuery("")}>
            ×
          </button>
        )}
      </label>
    </div>
  )
}

// ───────── 알림 ─────────

let toastMsg: { id: number; text: string } | null = null
let toastTimer: ReturnType<typeof setTimeout> | undefined
const toastListeners = new Set<() => void>()

export function toast(text: string) {
  toastMsg = { id: Date.now(), text }
  toastListeners.forEach((l) => l())
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    toastMsg = null
    toastListeners.forEach((l) => l())
  }, 2600)
}

export function Toasts() {
  const msg = useSyncExternalStore(
    (l) => {
      toastListeners.add(l)
      return () => toastListeners.delete(l)
    },
    () => toastMsg,
  )
  return (
    <div
      aria-live="polite"
      className="no-print pointer-events-none fixed inset-x-0 bottom-[calc(88px+env(safe-area-inset-bottom))] z-50 flex justify-center px-5"
    >
      {msg && (
        <p key={msg.id} className="animate-rise rounded-2xl bg-ink/92 px-5 py-3.5 text-center text-[15px] font-semibold text-white backdrop-blur">
          {msg.text}
        </p>
      )}
    </div>
  )
}

// ───────── 화면 틀 ─────────

const roleChip: Record<Role, string | null> = { student: null, owner: "사장님", admin: "운영팀" }

// ───────── 위쪽 메뉴의 내 계정 자리 ─────────

/** 닉네임 첫 글자를 넣은 동그라미 */
export function Avatar({ name, size = 32 }: { name: string; size?: number }) {
  return (
    <span aria-hidden className="grid shrink-0 place-items-center rounded-full bg-leaf-soft font-bold text-leaf-deep" style={{ width: size, height: size, fontSize: size * 0.42 }}>
      {name.trim().charAt(0)}
    </span>
  )
}

/**
 * 로그인하지 않았으면 "로그인", 로그인했으면 동그라미(와 닉네임).
 * 넓은 화면에서는 누르면 작은 메뉴가 펼쳐지고, compact(폰)에서는 동그라미만 보이고 누르면 마이페이지로 간다.
 */
export function AccountMenu({ compact }: { compact?: boolean }) {
  const account = useAccount()
  const { member, stamps, coupons } = useAppState()
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const left = couponsLeft(stamps, coupons, account.master)

  // 메뉴 밖을 누르거나 Esc를 누르면 닫는다
  useEffect(() => {
    if (!open) return
    const out = (e: Event) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false)
    }
    const esc = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false)
    }
    document.addEventListener("pointerdown", out)
    document.addEventListener("keydown", esc)
    return () => {
      document.removeEventListener("pointerdown", out)
      document.removeEventListener("keydown", esc)
    }
  }, [open])

  if (!serverOn) return null
  if (!account.userId)
    return (
      <Link to="/s/me" className="shrink-0 rounded-[10px] px-2.5 py-2 text-[14px] font-semibold text-ink hover:text-leaf">
        로그인
      </Link>
    )

  const name = member?.nick ?? "회원"
  if (compact)
    return (
      <Link to="/s/me" aria-label={left ? `마이페이지, 쓸 수 있는 쿠폰 ${left}장` : "마이페이지"} className="relative shrink-0 rounded-full">
        <Avatar name={name} size={36} />
        {left > 0 && <NewDot />}
      </Link>
    )

  const item = "flex w-full items-center rounded-lg px-3 py-2.5 text-left text-[14px] text-ink hover:bg-wash"
  return (
    <div ref={box} className="relative shrink-0">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 rounded-full py-1 pr-2 pl-1 text-[14px] font-semibold text-ink hover:bg-wash"
      >
        <span className="relative">
          <Avatar name={name} />
          {left > 0 && !open && <NewDot />}
        </span>
        <span className="max-w-[96px] truncate">{name}</span>
        <Icon icon={ArrowDown01Icon} size={16} className={cx("text-ink3 transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div role="menu" className="absolute top-full right-0 z-40 mt-2 w-52 rounded-2xl bg-card p-1.5 shadow-[0_8px_24px_#17352b1f] ring-1 ring-line">
          <Link role="menuitem" to="/s/me" onClick={() => setOpen(false)} className={item}>
            마이페이지
          </Link>
          <Link role="menuitem" to="/s/book" onClick={() => setOpen(false)} className={item}>
            도장 수첩
          </Link>
          <Link role="menuitem" to="/s/coupons" onClick={() => setOpen(false)} className={item}>
            <span className="flex-1">쿠폰함</span>
            {left > 0 && <CountBadge n={left} />}
          </Link>
          <Link role="menuitem" to="/s/saved" onClick={() => setOpen(false)} className={item}>
            관심 매장
          </Link>
          {/* 아래 둘은 운영진·사장님 계정에만 보인다 */}
          {account.admin && (
            <Link role="menuitem" to="/a" onClick={() => setOpen(false)} className={item}>
              운영진 화면
            </Link>
          )}
          {account.ownerOf && (
            <Link role="menuitem" to={`/o/${account.ownerOf}`} onClick={() => setOpen(false)} className={item}>
              우리 가게 관리
            </Link>
          )}
          <div className="my-1.5 h-px bg-line" />
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false)
              signOut()
            }}
            className={cx(item, "text-ink2")}
          >
            로그아웃
          </button>
        </div>
      )}
    </div>
  )
}

/** 쓸 수 있는 쿠폰 수 (빨간 동그라미) */
export function CountBadge({ n }: { n: number }) {
  return <span className="grid h-5 min-w-5 shrink-0 place-items-center rounded-full bg-seal px-1.5 text-[12px] leading-none font-bold text-white tabular-nums">{n}</span>
}

/** 쓸 수 있는 쿠폰이 있을 때 동그라미 오른쪽 위의 빨간 점 */
function NewDot() {
  return <span aria-hidden className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-seal ring-2 ring-card" />
}

export type Tab = { to: string; label: string; icon: IconSvgElement; end?: boolean }

export function Shell({
  role,
  title,
  tabs,
  children,
}: {
  role: Role
  title: string
  tabs?: Tab[]
  children: ReactNode
}) {
  const wide = useIsDesktop()
  const { pathname } = useLocation()
  // 지금 보고 있는 탭의 이름. 넓은 화면에서 모든 화면이 같은 자리에서 시작하게 맨 위에 제목으로 둔다
  const here = tabs?.filter((tab) => (tab.end ? pathname === tab.to : pathname.startsWith(tab.to))).sort((a, b) => b.to.length - a.to.length)[0]
  // 사장님·운영팀 화면은 넓은 화면에서 왼쪽에 메뉴를 세우고 오른쪽을 넓게 쓴다. 폰에서는 아래 탭이 있는 기존 모양 그대로
  if (wide && role !== "student")
    return (
      <div className="flex min-h-dvh bg-paper">
        <aside className="no-print sticky top-0 flex h-dvh w-60 shrink-0 flex-col border-r border-line bg-card px-4 py-6">
          <Link to="/s" aria-label="한신꿈길 홈" className="flex items-center gap-2 px-2">
            <Logo size={32} />
            <span className="text-[19px] font-extrabold tracking-[-0.05em]">한신꿈길</span>
          </Link>
          <p className="mt-7 px-2 text-[12px] font-semibold text-ink3">{roleChip[role]}</p>
          <p className="mt-1 truncate px-2 text-[17px] font-bold">{role === "admin" ? "운영진 화면" : title}</p>
          {tabs && (
            <nav aria-label="메뉴" className="mt-5 flex flex-col gap-1">
              {tabs.map((tab) => (
                <NavLink
                  key={tab.to}
                  to={tab.to}
                  end={tab.end}
                  className={({ isActive }) =>
                    cx("flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-semibold transition-colors", isActive ? "bg-leaf-soft text-leaf-deep" : "text-ink2 hover:bg-wash")
                  }
                >
                  <Icon icon={tab.icon} size={20} />
                  {tab.label}
                </NavLink>
              ))}
            </nav>
          )}
          <div className="mt-auto flex flex-col gap-1 border-t border-line pt-4">
            <Link to="/s" className="rounded-xl px-3 py-2.5 text-[14px] font-semibold text-ink2 hover:bg-wash">
              학생 화면
            </Link>
            {serverOn && (
              <button type="button" onClick={signOut} className="rounded-xl px-3 py-2.5 text-left text-[14px] font-semibold text-ink3 hover:bg-wash">
                로그아웃
              </button>
            )}
          </div>
        </aside>
        <main className="animate-rise min-w-0 flex-1 pb-16">
          {/* 어느 탭이든 제목과 내용이 같은 왼쪽 선, 같은 높이에서 시작한다 */}
          <div className="mx-auto w-full max-w-[1080px] px-5 pt-10">
            <h1 className="px-6 text-[28px] leading-tight font-bold">{here?.label ?? title}</h1>
            {children}
          </div>
        </main>
      </div>
    )

  return (
    <div className="relative mx-auto min-h-dvh w-full max-w-[480px] bg-paper">
      <header className="no-print sticky top-0 z-30 flex h-[calc(52px+env(safe-area-inset-top))] items-center justify-between gap-3 bg-paper/90 px-5 pt-[env(safe-area-inset-top)] backdrop-blur-md">
        <p className="flex min-w-0 items-center gap-2">
          {role === "student" && (
            <Link to="/s" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="한신꿈길 홈" className="shrink-0">
              <Logo size={28} />
            </Link>
          )}
          <span className="truncate text-[18px] font-bold">{title}</span>
          {roleChip[role] && (
            <span className={cx("shrink-0 rounded-md px-1.5 py-0.5 text-[12px] font-semibold", role === "owner" ? "bg-leaf-soft text-leaf-deep" : "bg-ink text-white")}>
              {roleChip[role]}
            </span>
          )}
        </p>
        {role === "student" ? (
          <span className="flex shrink-0 items-center gap-2">
            <AccountMenu compact />
          </span>
        ) : (
          <Link to="/s" className="shrink-0 text-[14px] font-semibold text-ink3">
            학생 화면
          </Link>
        )}
      </header>

      <main className={cx("animate-rise", tabs ? "pb-[calc(84px+env(safe-area-inset-bottom))]" : "pb-10")}>{children}</main>

      {tabs && (
        <nav
          aria-label="메뉴"
          className="no-print fixed inset-x-0 bottom-0 z-30 mx-auto flex w-full max-w-[480px] border-t border-line bg-card px-2 pb-[env(safe-area-inset-bottom)]"
        >
          {tabs.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.end}
              className={({ isActive }) =>
                cx(
                  "flex min-h-[60px] flex-1 flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors",
                  isActive ? "text-ink" : "text-ink3",
                )
              }
            >
              <Icon icon={tab.icon} size={24} />
              {tab.label}
            </NavLink>
          ))}
        </nav>
      )}
    </div>
  )
}

export const dateTime = new Intl.DateTimeFormat("ko-KR", { month: "long", day: "numeric", hour: "numeric", minute: "2-digit" })
export const dateOnly = new Intl.DateTimeFormat("ko-KR", { month: "long", day: "numeric", weekday: "short" })

export const statusLabel = { open: "오늘 영업해요", closed: "오늘 쉬어요", soldout: "재료가 다 나갔어요" } as const
export const statusTone = {
  open: "bg-leaf-soft text-leaf-deep",
  closed: "bg-line text-ink2",
  soldout: "bg-seal-soft text-seal",
} as const

// ───────── 옆으로 넘기는 슬라이드 ─────────
// 폰에서는 손가락으로 넘기고, 컴퓨터에서는 마우스로 끌거나 휠(Shift+휠, 트랙패드)로 넘긴다.
// 넘긴 뒤에는 카드 단위로 딱 멈춘다.

export function Carousel({ children, label }: { children: ReactNode; label: string }) {
  const ref = useRef<HTMLUListElement>(null)
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null)

  const down = (e: PointerEvent<HTMLUListElement>) => {
    if (e.pointerType !== "mouse" || e.button !== 0 || !ref.current) return
    drag.current = { x: e.clientX, left: ref.current.scrollLeft, moved: false }
  }
  const move = (e: PointerEvent<HTMLUListElement>) => {
    const d = drag.current
    const el = ref.current
    if (!d || !el) return
    const dx = e.clientX - d.x
    if (!d.moved && Math.abs(dx) > 5) {
      d.moved = true
      el.setPointerCapture(e.pointerId)
      el.style.scrollSnapType = "none"
      el.style.cursor = "grabbing"
    }
    if (d.moved) el.scrollLeft = d.left - dx
  }
  const up = () => {
    const el = ref.current
    if (el && drag.current?.moved) {
      el.style.scrollSnapType = ""
      el.style.cursor = ""
      // 끌다가 놓은 것이 카드를 누른 것으로 처리되지 않게 한다
      const stop = (ev: Event) => {
        ev.preventDefault()
        ev.stopPropagation()
      }
      el.addEventListener("click", stop, { capture: true, once: true })
      setTimeout(() => el.removeEventListener("click", stop, { capture: true }), 0)
    }
    drag.current = null
  }

  return (
    <ul
      ref={ref}
      aria-label={label}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onDragStart={(e) => e.preventDefault()}
      className="flex cursor-grab snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto overscroll-x-contain px-5 pb-1 select-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {children}
    </ul>
  )
}
