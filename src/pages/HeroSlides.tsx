import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react"

import { Link } from "react-router-dom"

import { HERO_SECONDS, HERO_SLIDES } from "@/data/heroSlides"
import { useStores } from "@/lib/state"
import { Hero, Steam, cx } from "@/ui"

// ───────── 홈 첫 화면의 넘어가는 그림 ─────────
// 교수님 웹의 구성을 옮긴 것. 첫 장은 동네 그림(Hero), 그 뒤로 가게마다 한 장씩.
// 보여 주기만 하는 그림이다. 넓은 화면의 "매장 둘러보기" 버튼만 가게 화면으로 간다.
// 몇 초마다 저절로 넘어가고, 마우스를 올리거나 안쪽을 누르고 있는 동안, 다른 탭을 보는 동안에는 멈춘다.
// 넓은 화면에는 아래에 가게 이름 탭과 이전·일시정지·다음이 있고, 폰에서는 얇은 배너에 점만 둔다 (손가락으로 넘긴다).

export function HeroSlides({ wide }: { wide?: boolean }) {
  const stores = useStores()
  const slides = HERO_SLIDES.flatMap((slide) => {
    const store = stores.find((s) => s.id === slide.id)
    return store ? [{ ...slide, store }] : []
  })
  const total = slides.length + 1

  const [at, setAt] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [hover, setHover] = useState(false)
  const [focus, setFocus] = useState(false)
  const [visible, setVisible] = useState(true)
  const running = playing && !hover && !focus && visible

  // 움직임을 줄여 달라고 한 기기에서는 저절로 넘기지 않는다
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false)
    const seen = () => setVisible(!document.hidden)
    seen()
    document.addEventListener("visibilitychange", seen)
    return () => document.removeEventListener("visibilitychange", seen)
  }, [])

  useEffect(() => {
    if (!running) return
    const timer = window.setTimeout(() => setAt((i) => (i + 1) % total), HERO_SECONDS * 1000)
    return () => window.clearTimeout(timer)
  }, [at, running, total])

  const go = (next: number) => setAt((next + total) % total)

  // 옆으로 밀어서 넘기기
  const from = useRef<{ x: number; y: number } | null>(null)
  const down = (e: PointerEvent) => {
    if (!(e.target as HTMLElement).closest("button")) from.current = { x: e.clientX, y: e.clientY }
  }
  const up = (e: PointerEvent) => {
    const start = from.current
    from.current = null
    if (!start) return
    const dx = e.clientX - start.x
    const dy = e.clientY - start.y
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.3) go(at + (dx < 0 ? 1 : -1))
  }
  const key = (e: KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return
    e.preventDefault()
    go(at + (e.key === "ArrowRight" ? 1 : -1))
  }

  const panel = (active: boolean) => cx("absolute inset-0 overflow-hidden transition-opacity duration-700", active ? "z-[2] opacity-100" : "pointer-events-none opacity-0")
  const names = ["우리 동네", ...slides.map((s) => s.store.name)]
  // 지금 보이는 가게의 색. 아래 탭과 숫자, 점까지 이 색을 따라간다. 첫 장(동네 그림)은 앱의 초록
  const accent = at === 0 ? "var(--color-leaf)" : slides[at - 1].store.color

  return (
    <section
      aria-label="우리 동네 매장 소개"
      aria-roledescription="슬라이드 배너"
      style={{ "--accent": accent } as CSSProperties}
      className={cx("overflow-hidden border border-line bg-card", wide ? "rounded-[22px]" : "rounded-3xl")}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
      onPointerLeave={() => setHover(false)}
      onFocusCapture={() => setFocus(true)}
      onBlurCapture={(e) => !e.currentTarget.contains(e.relatedTarget) && setFocus(false)}
      onPointerDown={down}
      onPointerUp={up}
      onPointerCancel={() => (from.current = null)}
      onKeyDown={key}
    >
      <div className={cx("relative touch-pan-y select-none", wide ? "h-[400px]" : "h-[116px]")}>
        <div role="group" aria-roledescription="슬라이드" aria-label={`1 / ${total} 동네 상점가`} inert={at !== 0} className={panel(at === 0)}>
          <Hero wide={wide} flat />
        </div>

        {slides.map((slide, i) => {
          const active = at === i + 1
          const { store } = slide
          return (
            <div
              key={slide.id}
              role="group"
              aria-roledescription="슬라이드"
              aria-label={`${i + 2} / ${total} ${store.name}`}
              inert={!active}
              style={{ "--accent": store.color } as CSSProperties}
              className={cx(panel(active), "bg-[linear-gradient(115deg,#fffdf8_5%,color-mix(in_srgb,var(--accent)_7%,white)_100%)]")}
            >
              <div className={cx("grid h-full grid-rows-[minmax(0,1fr)]", wide ? "grid-cols-[48%_52%]" : "grid-cols-[minmax(0,1fr)_116px]")}>
                <div className={cx("relative z-[3] min-w-0 self-center", wide ? "py-7 pl-12" : "pl-5")}>
                  {wide && <span className="text-[12px] font-bold tracking-[0.08em] text-(--accent)">오늘 만나는 동네 가게</span>}
                  <div className={cx("flex items-center font-bold text-(--accent)", wide ? "mt-2.5 mb-3 gap-3 text-[19px]" : "gap-1.5 text-[12px]")}>
                    {store.logo && <img src={store.logo} alt="" draggable={false} className={cx("shrink-0 object-contain", wide ? "size-[67px]" : "size-6")} />}
                    <span className="truncate">{store.name}</span>
                  </div>
                  <h2 className={cx("font-extrabold tracking-[-0.06em] text-[#302c27]", wide ? "mb-3 text-[35px] leading-[1.5]" : "mt-1 text-[18px] leading-[1.35]")}>
                    {slide.headline[0]}
                    <br />
                    <span className="text-(--accent)">{slide.headline[1]}</span>
                  </h2>
                  {wide && (
                    <>
                      <p className="text-[16px] leading-[1.8] text-ink2">{slide.caption}</p>
                      <Link
                        to={`/s/store/${store.id}`}
                        draggable={false}
                        className="mt-5 inline-flex min-h-12 items-center rounded-[10px] bg-(--accent) px-5 text-[14px] font-semibold text-white transition hover:brightness-95"
                      >
                        매장 둘러보기
                      </Link>
                    </>
                  )}
                </div>

                <div className={cx("relative flex h-full min-h-0 min-w-0 items-center justify-center", wide ? "pt-5 pr-6 pb-12" : "p-1.5")}>
                  <div
                    aria-hidden
                    className="absolute inset-[10%_6%_8%_0%] rounded-full bg-[radial-gradient(ellipse,color-mix(in_srgb,var(--accent)_16%,white)_0%,color-mix(in_srgb,var(--accent)_4%,white)_60%,transparent_72%)]"
                  />
                  <div className={cx("relative h-full min-h-0 w-full overflow-hidden", wide && "max-w-[440px]")}>
                    <img
                      src={`images/home-hero/${slide.id}.webp`}
                      alt={slide.food}
                      width={1200}
                      height={1200}
                      draggable={false}
                      className="absolute inset-0 size-full object-contain"
                    />
                    {slide.steam && active && <Steam />}
                  </div>
                  {wide && (
                    <span className="absolute bottom-4 left-1/2 -translate-x-1/2 border-t border-[color-mix(in_srgb,var(--accent)_28%,transparent)] px-3.5 py-1.5 text-[14px] tracking-[0.08em] whitespace-nowrap text-(--accent)">
                      {slide.food}
                    </span>
                  )}
                </div>
              </div>
            </div>
          )
        })}

        {/* 폰: 그림 아래쪽 가운데에 점. 누르면 그 장으로 간다 */}
        {!wide && (
          <div role="group" aria-label="보고 싶은 배너 선택" className="absolute inset-x-0 bottom-1 z-[4] flex justify-center">
            {names.map((name, i) => (
              <button key={i} type="button" aria-label={`${name} 배너 보기`} aria-pressed={at === i} onClick={() => go(i)} className="grid size-4 place-items-center">
                <span className={cx("block h-1.5 rounded-full transition-all", at === i ? "w-3.5 bg-(--accent)" : "w-1.5 bg-ink/25")} />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 넓은 화면: 가게 이름으로 고르기, 몇 번째인지, 이전·일시정지·다음 */}
      {wide && (
        <div className="flex min-h-[64px] items-center justify-between gap-4 border-t border-line bg-card px-6 py-2.5">
          <div role="group" aria-label="보고 싶은 배너 선택" className="flex min-w-0 gap-1 overflow-x-auto [scrollbar-width:none]">
            {names.map((name, i) => (
              <button
                key={i}
                type="button"
                aria-label={`${name} 배너 보기`}
                aria-pressed={at === i}
                onClick={() => go(i)}
                className={cx(
                  "relative shrink-0 rounded-lg px-3 py-2 text-[14px] whitespace-nowrap transition-colors focus-visible:outline-(--accent)",
                  at === i
                    ? "bg-[color-mix(in_srgb,var(--accent)_8%,white)] font-bold text-(--accent) after:absolute after:inset-x-3 after:bottom-1 after:h-0.5 after:rounded-full after:bg-(--accent)"
                    : "text-ink3 hover:text-(--accent)",
                )}
              >
                {name}
              </button>
            ))}
          </div>
          <div className="flex shrink-0 items-center gap-1 text-[13px] text-ink2">
            <span aria-live={playing ? "off" : "polite"} className="mr-2 tabular-nums">
              <strong className="text-(--accent)">{String(at + 1).padStart(2, "0")}</strong>
              <span className="text-ink3"> / {String(total).padStart(2, "0")}</span>
            </span>
            <button type="button" aria-label="이전 배너" onClick={() => go(at - 1)} className="rounded-lg px-2.5 py-2 hover:bg-wash">
              이전
            </button>
            <button
              type="button"
              aria-label={playing ? "자동 넘김 일시정지" : "자동 넘김 재생"}
              aria-pressed={playing}
              onClick={() => setPlaying(!playing)}
              className="rounded-lg px-2.5 py-2 hover:bg-wash"
            >
              {playing ? "일시정지" : "재생"}
            </button>
            <button type="button" aria-label="다음 배너" onClick={() => go(at + 1)} className="rounded-lg px-2.5 py-2 hover:bg-wash">
              다음
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
