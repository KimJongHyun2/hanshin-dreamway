// 공통 부품. 화면 세 종류(학생·사장님·운영팀)가 같이 씁니다.
// 원칙: 회색 바탕 위 흰 면, 그림자 없음, 강조색 하나, 그림 대신 선 아이콘.

import { useRef, useSyncExternalStore, type ButtonHTMLAttributes, type PointerEvent, type ReactNode } from "react"
import { Link, NavLink } from "react-router-dom"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"
import { ArrowRight01Icon, Tick02Icon } from "@hugeicons/core-free-icons"

import { STORES, type Store } from "@/data/stores"
import type { Role } from "@/lib/state"

export function cx(...parts: (string | false | null | undefined)[]) {
  return parts.filter(Boolean).join(" ")
}

export function Icon({ icon, size = 22, className }: { icon: IconSvgElement; size?: number; className?: string }) {
  return <HugeiconsIcon icon={icon} size={size} strokeWidth={1.8} aria-hidden className={cx("shrink-0", className)} />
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
// 사진이 없으면 이름 첫 글자를 색 타일에 올린다.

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
}: {
  store: Store
  className?: string
  size?: number
  /** 김이 오르고 사진이 천천히 움직이게 한다. 큰 사진에만 쓴다 */
  steam?: boolean
  /** 예시 사진일 때 "예시" 표시를 보일지. 작은 그림에서는 끈다 */
  tag?: boolean
}) {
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
  return (
    <div aria-hidden className="steam">
      <i />
      <i />
      <i />
    </div>
  )
}

// ───────── 도장 ─────────

const sealDate = new Intl.DateTimeFormat("ko-KR", { month: "numeric", day: "numeric" })

/** at이 있으면 찍힌 도장, 없으면 빈 자리. */
export function Seal({
  at,
  index,
  size = 72,
  animate,
}: {
  name?: string
  at?: number
  index?: number
  size?: number
  animate?: boolean
}) {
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
  return (
    <div className="relative mx-auto min-h-dvh w-full max-w-[480px] bg-paper">
      <header className="no-print sticky top-0 z-30 flex h-[calc(52px+env(safe-area-inset-top))] items-center justify-between gap-3 bg-paper/90 px-5 pt-[env(safe-area-inset-top)] backdrop-blur-md">
        <p className="flex min-w-0 items-center gap-2">
          {role === "student" && <Logo size={28} />}
          <span className="truncate text-[18px] font-bold">{title}</span>
          {roleChip[role] && (
            <span className={cx("shrink-0 rounded-md px-1.5 py-0.5 text-[12px] font-semibold", role === "owner" ? "bg-leaf-soft text-leaf-deep" : "bg-ink text-white")}>
              {roleChip[role]}
            </span>
          )}
        </p>
        <Link to="/" className="shrink-0 text-[14px] font-semibold text-ink3">
          화면 바꾸기
        </Link>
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
