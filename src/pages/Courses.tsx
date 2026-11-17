import { Fragment } from "react"
import { Link } from "react-router-dom"
import { ArrowRight01Icon, Tick02Icon } from "@hugeicons/core-free-icons"

import { COURSES } from "@/data/courses"
import { firstStamps, useAppState, useStores } from "@/lib/state"
import { Icon, Thumb, cx } from "@/ui"

// 코스로 걷기: 가게 두세 곳을 이야기로 이어 보여준다.
// 꿈길(여섯 곳 완주)은 그대로 두고, 그 위에 얹는 작은 길이다. 도장은 같이 쓴다.
export function StudentCourses() {
  const stores = useStores()
  const { stamps } = useAppState()
  const got = firstStamps(stamps)

  return (
    <div className="px-5 pt-3">
      <h1 className="px-1 text-[26px] leading-[1.3] font-bold">코스로 걷기</h1>
      <p className="mt-1.5 px-1 text-[15px] leading-relaxed text-ink2">
        가게마다 어울리는 순간이 달라요. 오늘 상황에 맞는 코스를 골라 이어서 걸어 보세요.
      </p>

      <ul className="mt-5 space-y-3">
        {COURSES.map((course) => {
          const stops = course.stops
            .map((stop) => ({ ...stop, store: stores.find((s) => s.id === stop.storeId) }))
            .filter((stop): stop is typeof stop & { store: NonNullable<typeof stop.store> } => Boolean(stop.store))
          const doneCount = stops.filter((stop) => got.has(stop.storeId)).length
          const cleared = doneCount === stops.length

          return (
            <li key={course.id} className="rounded-3xl bg-card p-5">
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-leaf-soft px-1.5 py-0.5 text-[12px] font-semibold text-leaf-deep">{course.when}</span>
                {course.sample && <span className="rounded-md bg-wash px-1.5 py-0.5 text-[12px] font-semibold text-ink3">예시</span>}
                <span className={cx("ml-auto text-[13px] font-semibold tabular-nums", cleared ? "text-leaf" : "text-ink3")}>
                  {cleared ? "코스 완료" : `${doneCount} / ${stops.length}`}
                </span>
              </div>
              <h2 className="mt-3 text-[20px] leading-tight font-bold">{course.title}</h2>
              <p className="mt-1.5 text-[15px] leading-relaxed text-ink2">{course.story}</p>

              {/* 가게를 순서대로 잇는다 */}
              <ol className="mt-5 flex items-start">
                {stops.map((stop, i) => {
                  const stamped = got.has(stop.storeId)
                  return (
                    <Fragment key={stop.storeId}>
                      {i > 0 && (
                        <li aria-hidden className="mt-[22px] flex min-w-3 flex-1 items-center px-1">
                          <span className={cx("h-0.5 flex-1 rounded-full", got.has(stops[i - 1].storeId) && stamped ? "bg-leaf" : "bg-line")} />
                          <Icon icon={ArrowRight01Icon} size={14} className="-ml-1 text-ink3" />
                        </li>
                      )}
                      <li className="w-[84px] shrink-0">
                        <Link to={`/s/store/${stop.storeId}`} className="flex flex-col items-center transition-opacity active:opacity-60">
                          <span className="relative">
                            <Thumb
                              store={stop.store}
                              size={18}
                              className={cx("size-14 rounded-full ring-2 ring-offset-2", stamped ? "ring-leaf" : "ring-line")}
                            />
                            {stamped && (
                              <span className="absolute -right-1 -bottom-1 grid size-5 place-items-center rounded-full bg-leaf text-white ring-2 ring-card">
                                <Icon icon={Tick02Icon} size={12} />
                              </span>
                            )}
                          </span>
                          <span className="mt-2.5 text-center text-[14px] leading-tight font-bold">{stop.store.name}</span>
                          <span className="mt-1 text-center text-[12px] leading-snug text-ink3">{stop.scene}</span>
                        </Link>
                      </li>
                    </Fragment>
                  )
                })}
              </ol>
            </li>
          )
        })}
      </ul>

      <p className="mt-4 px-1 text-[13px] leading-relaxed text-ink3">
        코스에서 찍은 도장은 꿈길 도장과 같아요. 지금 코스는 예시이고, 사장님들 이야기를 듣고 다시 짤 예정이에요.
      </p>
    </div>
  )
}
