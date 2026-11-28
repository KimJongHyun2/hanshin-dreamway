import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react"

import { MENU_BOOKS } from "@/data/menuBooks"
import { cx } from "@/ui"

// ───────── 메뉴북 ─────────
// 교수님 웹의 메뉴북을 넘겨 보는 자리. 쪽 그림은 npm run sync 로 받는다 (data/menuBooks.ts).
// 넓은 화면(spread)에서는 책을 펼친 것처럼 두 쪽씩, 폰에서는 한 쪽씩 보여 준다.
// 책의 왼쪽·오른쪽을 누르거나, 옆으로 밀거나, 키보드 좌우 방향키로 넘긴다.
// 넘길 때는 책장 한 장이 책등을 축으로 넘어간다 (index.css의 animate-turn-forward / backward).

/** 지금 쪽(page)에서 보이는 쪽과, 이전·다음으로 갈 쪽. 펼쳐 볼 때 표지는 오른쪽에 혼자 놓인다 */
function pageModel(page: number, total: number, spread: boolean) {
  if (!spread) return { left: null, right: page, previous: page > 0 ? page - 1 : null, next: page < total - 1 ? page + 1 : null }
  const n = Math.ceil(page / 2)
  const last = Math.ceil((total - 1) / 2)
  return {
    left: n === 0 ? null : n * 2 - 1,
    right: n * 2 < total ? n * 2 : null,
    previous: n === 0 ? null : n === 1 ? 0 : (n - 1) * 2 - 1,
    next: n === last ? null : (n + 1) * 2 - 1,
  }
}

export function MenuBook({ storeId, spread = false }: { storeId: string; spread?: boolean }) {
  const book = MENU_BOOKS[storeId]
  const [page, setPage] = useState(0)
  /** 넘어가는 중이면 어디로 가는지. 다 넘어가면 page가 바뀌고 null이 된다 */
  const [turning, setTurning] = useState<number | null>(null)
  const from = useRef<number | null>(null)

  // 다른 가게로 넘어가면 표지부터 다시 본다
  useEffect(() => {
    setPage(0)
    setTurning(null)
  }, [storeId])

  if (!book || book.pages.length === 0) return null

  const total = book.pages.length
  const at = Math.min(page, total - 1)
  const now = pageModel(at, total, spread)
  const next = turning == null ? null : pageModel(turning, total, spread)
  const forward = turning != null && turning > at
  // 몇 쪽인지는 넘기는 순간 바로 바뀐다
  const shownAt = turning ?? at
  const shown = [(next ?? now).left, (next ?? now).right].filter((n): n is number => n != null)

  const go = (target: number | null) => {
    if (target == null || turning != null || target === at) return
    const to = pageModel(target, total, spread)
    // 같은 펼침 안이거나, 움직임을 줄여 달라고 한 기기에서는 바로 바꾼다
    if ((to.left === now.left && to.right === now.right) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPage(target)
    else setTurning(target)
  }
  const done = () => {
    if (turning == null) return
    setPage(turning)
    setTurning(null)
  }

  const key = (e: KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return
    e.preventDefault()
    go(e.key === "ArrowRight" ? now.next : now.previous)
  }
  // 밀었으면 그 방향으로, 그냥 눌렀으면 누른 쪽(왼쪽 절반·오른쪽 절반)으로 넘긴다
  const up = (e: PointerEvent<HTMLDivElement>) => {
    const start = from.current
    from.current = null
    if (start == null) return
    const dx = e.clientX - start
    const box = e.currentTarget.getBoundingClientRect()
    if (Math.abs(dx) > 40) go(dx < 0 ? now.next : now.previous)
    else if (Math.abs(dx) < 8) go(e.clientX > box.left + box.width / 2 ? now.next : now.previous)
  }

  const paper = "bg-card shadow-[0_6px_18px_#17352b22]"
  /** 바닥에 놓인 한 쪽. 쪽이 없는 자리(표지 옆, 마지막 쪽 옆)는 같은 크기로 비워 둔다 */
  const sheet = (index: number | null, side: string) => {
    const p = index == null ? null : book.pages[index]
    return (
      <div key={side} className={cx("min-w-0", spread ? "w-1/2" : "w-full")}>
        {p ? (
          <img src={p.image} alt={p.alt} width={p.width} height={p.height} draggable={false} className={cx("block h-auto w-full", paper)} />
        ) : (
          <div style={{ aspectRatio: `${book.pages[0].width} / ${book.pages[0].height}` }} />
        )}
      </div>
    )
  }
  /** 넘어가는 책장의 한 면. back이면 뒤집힌 뒷면 */
  const face = (index: number | null, back?: boolean) =>
    index != null && <img src={book.pages[index].image} alt="" draggable={false} className={cx("absolute inset-0 size-full backface-hidden", paper, back && "rotate-y-180")} />

  // 넘어가는 동안 바닥에는 책장 아래로 드러날 쪽을 깔아 둔다
  let floor = spread ? [sheet(now.left, "left"), sheet(now.right, "right")] : [sheet(now.right, "right")]
  let leaf = null
  if (next) {
    if (spread) {
      // 다음으로: 오른쪽 장이 왼쪽으로 넘어간다 (앞면 = 지금 오른쪽, 뒷면 = 새 왼쪽). 이전으로는 그 반대
      floor = forward ? [sheet(now.left, "left"), sheet(next.right, "right")] : [sheet(next.left, "left"), sheet(now.right, "right")]
      leaf = (
        <div
          aria-hidden
          onAnimationEnd={done}
          className={cx("absolute inset-y-0 w-1/2 transform-3d", forward ? "right-0 origin-left animate-turn-forward" : "left-0 origin-right animate-turn-backward")}
        >
          {face(forward ? now.right : now.left)}
          {face(forward ? next.left : next.right, true)}
        </div>
      )
    } else {
      // 한 쪽씩 볼 때: 다음으로는 지금 쪽이 넘어가 사라지고, 이전으로는 앞 쪽이 넘어와 덮는다
      floor = [sheet(forward ? next.right : now.right, "right")]
      leaf = (
        <div aria-hidden onAnimationEnd={done} className={cx("absolute inset-0 origin-left animate-turn-forward transform-3d", !forward && "[animation-direction:reverse]")}>
          {face(forward ? now.right : next.right)}
        </div>
      )
    }
  }

  const step = "min-h-10 rounded-[10px] bg-card px-3.5 text-[14px] font-semibold text-ink ring-1 ring-line ring-inset disabled:opacity-40"
  const busy = turning != null

  return (
    <section aria-label={book.title} className="mb-8">
      <div className="mb-3 flex items-end justify-between gap-3 px-1">
        <div>
          <h3 className="text-[19px] leading-tight font-bold">{book.title}</h3>
          <p className="mt-1 text-[13px] text-ink3">책자 양옆을 눌러 페이지를 넘겨보세요.</p>
        </div>
        <span className="shrink-0 text-[12px] text-ink3 tabular-nums">{book.updated.slice(0, 7).replace("-", ".")}</span>
      </div>

      <div className={cx("overflow-hidden rounded-2xl bg-wash", spread ? "p-5" : "p-4")}>
        <div
          role="group"
          tabIndex={0}
          aria-busy={busy}
          aria-label={`${book.title}. 양옆을 누르거나 키보드 좌우 방향키로 페이지를 넘길 수 있습니다.`}
          onKeyDown={key}
          onPointerDown={(e) => (from.current = e.clientX)}
          onPointerUp={up}
          onPointerCancel={() => (from.current = null)}
          className={cx("relative mx-auto flex cursor-pointer touch-pan-y select-none perspective-[1800px]", spread ? "max-w-[640px]" : "max-w-[320px]")}
        >
          {floor}
          {leaf}
        </div>

        <div className="mt-4 flex items-center justify-center gap-2">
          <button type="button" className={step} disabled={busy || now.previous == null} onClick={() => go(now.previous)}>
            이전 쪽
          </button>
          <select
            aria-label="메뉴북 페이지 선택"
            value={shownAt}
            disabled={busy}
            onChange={(e) => go(Number(e.target.value))}
            className="min-h-10 min-w-0 max-w-[200px] flex-1 truncate rounded-[10px] bg-card px-2.5 text-[14px] ring-1 ring-line ring-inset"
          >
            {book.pages.map((p, i) => (
              <option key={i} value={i}>
                {i + 1}쪽 {p.title}
              </option>
            ))}
          </select>
          <button type="button" className={step} disabled={busy || now.next == null} onClick={() => go(now.next)}>
            다음 쪽
          </button>
        </div>

        <div className="mt-3 flex items-center justify-between gap-3 text-[13px]">
          <span aria-live="polite" className="font-semibold tabular-nums">
            {shown.map((n) => n + 1).join(" - ")} / {total}쪽
          </span>
          <a
            href={book.pages[shownAt].image}
            target="_blank"
            rel="noreferrer"
            aria-label={`${shownAt + 1}쪽 ${book.pages[shownAt].title} 확대해서 보기`}
            className="text-ink2 underline underline-offset-2"
          >
            선택한 쪽 확대
          </a>
        </div>
        <div aria-hidden className="mt-2 h-1 overflow-hidden rounded-full bg-line">
          <div className="h-full rounded-full bg-leaf transition-[width] duration-300" style={{ width: `${((Math.max(...shown) + 1) / total) * 100}%` }} />
        </div>
      </div>
    </section>
  )
}
