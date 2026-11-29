import { useState } from "react"

import type { Store } from "@/data/stores"
import { useDailyStats, type DayStat } from "@/lib/admin"
import { cx } from "@/ui"

// ───────── 날짜별 통계 그래프 ─────────
// 운영진 화면(여섯 가게 전체, 가게를 골라 볼 수도 있다)과 사장님 화면(자기 가게)에 같이 쓴다. 숫자는 서버에서 온다 (supabase/stats-daily.sql).
// 한 번에 한 가지(살펴봄·길찾기·도장·리뷰)만 막대로 보여 준다. 위에 오늘·어제·기간 합계, 아래에 하루하루의 막대.
// 막대에 마우스를 올리거나 누르면 그날의 숫자가 뜬다. 화면을 읽어 주는 기기용으로 같은 내용의 표가 숨어 있다.

const METRICS = [
  { key: "views", label: "살펴봄", unit: "번" },
  { key: "maps", label: "길찾기", unit: "번" },
  { key: "stamps", label: "도장", unit: "개" },
  { key: "reviews", label: "리뷰", unit: "개" },
] as const
type Metric = (typeof METRICS)[number]

const dayLabel = (day: string) => `${Number(day.slice(5, 7))}.${Number(day.slice(8, 10))}`

/** 눈금의 맨 위 값. 1·2·5로 떨어지는 수로 올리고, 반으로 나눠도 정수가 되게 최소 4로 둔다 */
function niceMax(max: number) {
  if (max <= 4) return 4
  const pow = 10 ** Math.floor(Math.log10(max))
  const step = [1, 2, 5, 10].find((m) => m * pow >= max) ?? 10
  return step * pow
}

/** storeId를 주면 그 가게만(사장님 화면). pick을 주면 "전체"와 가게 이름으로 골라 볼 수 있다(운영진 화면) */
export function DailyStats({ storeId, pick, className }: { storeId?: string; pick?: Store[]; className?: string }) {
  const [chosen, setChosen] = useState<string | null>(null)
  const [days, setDays] = useState(14)
  const [metric, setMetric] = useState<Metric>(METRICS[0])
  const [picked, setPicked] = useState<number | null>(null)
  const data = useDailyStats(storeId ?? chosen, days)

  const rows: DayStat[] = data && data !== "failed" ? data : []
  const values = rows.map((r) => r[metric.key])
  const top = niceMax(Math.max(0, ...values))
  const sum = values.reduce((a, b) => a + b, 0)
  const today = values[values.length - 1] ?? 0
  const yesterday = values[values.length - 2] ?? 0
  // 날짜 글자가 겹치지 않게 며칠에 하나씩만 적는다
  const every = Math.ceil(rows.length / 7)

  const chip = (on: boolean) => cx("rounded-lg px-3 py-1.5 text-[13px] font-semibold transition-colors", on ? "bg-ink text-white" : "text-ink2 hover:bg-wash")

  return (
    <section className={className}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
        <h2 className="text-[19px] leading-tight font-bold">날짜별 기록</h2>
        <div role="group" aria-label="기간" className="flex gap-1">
          {[14, 30].map((n) => (
            <button key={n} type="button" aria-pressed={days === n} onClick={() => setDays(n)} className={chip(days === n)}>
              {n}일
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-3xl bg-card p-5">
        {pick && (
          <div role="group" aria-label="볼 가게" className="mb-3 flex flex-wrap gap-1 border-b border-line pb-3">
            <button type="button" aria-pressed={chosen == null} onClick={() => setChosen(null)} className={chip(chosen == null)}>
              전체
            </button>
            {pick.map((s) => (
              <button key={s.id} type="button" aria-pressed={chosen === s.id} onClick={() => setChosen(s.id)} className={chip(chosen === s.id)}>
                {s.name}
              </button>
            ))}
          </div>
        )}
        <div role="group" aria-label="볼 항목" className="flex flex-wrap gap-1">
          {METRICS.map((m) => (
            <button key={m.key} type="button" aria-pressed={metric.key === m.key} onClick={() => setMetric(m)} className={chip(metric.key === m.key)}>
              {m.label}
            </button>
          ))}
        </div>

        {data === "failed" ? (
          <p className="py-10 text-center text-[15px] text-ink3">기록을 불러오지 못했어요.</p>
        ) : data == null ? (
          <p className="py-10 text-center text-[15px] text-ink3">불러오는 중이에요</p>
        ) : (
          <>
            <dl className="mt-5 grid grid-cols-3 gap-2">
              {[
                ["오늘", today],
                ["어제", yesterday],
                [`최근 ${rows.length}일`, sum],
              ].map(([name, value]) => (
                <div key={name} className="rounded-2xl bg-wash px-3 py-3">
                  <dt className="text-[13px] text-ink2">{name}</dt>
                  <dd className="mt-1 text-[24px] leading-none font-bold tabular-nums">
                    {value}
                    <span className="ml-0.5 text-[13px] font-medium text-ink3">{metric.unit}</span>
                  </dd>
                </div>
              ))}
            </dl>

            {/* 막대 그래프. 왼쪽에 눈금 숫자, 가로 눈금선 셋(맨 위·가운데·바닥) */}
            <div aria-hidden className="mt-6 flex gap-2">
              <div className="flex h-44 w-7 shrink-0 flex-col justify-between text-right text-[11px] leading-none text-ink3 tabular-nums">
                <span>{top}</span>
                <span>{top / 2}</span>
                <span>0</span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="relative h-44" onPointerLeave={() => setPicked(null)}>
                  <div className="absolute inset-0 flex flex-col justify-between">
                    <span className="h-px bg-line" />
                    <span className="h-px bg-line" />
                    <span className="h-px bg-ink3/50" />
                  </div>
                  <div className="absolute inset-0 flex items-end gap-[2px]">
                    {rows.map((r, i) => {
                      const v = r[metric.key]
                      return (
                        // 누르는 자리는 막대보다 넓게, 칸 전체로 잡는다
                        <div key={r.day} onPointerEnter={() => setPicked(i)} onPointerDown={() => setPicked(i)} className="relative flex h-full min-w-0 flex-1 items-end justify-center">
                          <span
                            className={cx("block w-full max-w-7 rounded-t-[4px] transition-colors", picked === i ? "bg-leaf-deep" : "bg-leaf", v === 0 && "bg-transparent")}
                            style={{ height: `${(v / top) * 100}%` }}
                          />
                          {picked === i && (
                            <span
                              className={cx(
                                "pointer-events-none absolute top-0 z-10 rounded-lg bg-ink px-2.5 py-1.5 text-[12px] leading-tight whitespace-nowrap text-white",
                                i < rows.length / 2 ? "left-0" : "right-0",
                              )}
                            >
                              {dayLabel(r.day)} · {metric.label} <strong className="tabular-nums">{v}</strong>
                              {metric.unit}
                            </span>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
                <div className="mt-1.5 flex gap-[2px] text-[11px] leading-none text-ink3 tabular-nums">
                  {rows.map((r, i) => (
                    <span key={r.day} className="min-w-0 flex-1 overflow-visible text-center whitespace-nowrap">
                      {(rows.length - 1 - i) % every === 0 ? dayLabel(r.day) : ""}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <table className="sr-only">
              <caption>
                날짜별 {metric.label} ({metric.unit})
              </caption>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.day}>
                    <th scope="row">{r.day}</th>
                    <td>{r[metric.key]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </div>
    </section>
  )
}
