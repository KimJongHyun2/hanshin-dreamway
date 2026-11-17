import { useEffect, useMemo, useRef, useState, type FormEvent } from "react"
import { Link, Outlet, useNavigate, useParams, useSearchParams } from "react-router-dom"

import { STORES, mapUrl, rotateForToday } from "@/data/stores"
import {
  addFeedback,
  addStamp,
  findStoreByCode,
  firstStamps,
  todayStatus,
  useAppState,
  useStore,
  useStores,
} from "@/lib/state"
import { ArrowLeft01Icon, Home01Icon, Notification01Icon, Route01Icon, StampIcon, Tick02Icon } from "@hugeicons/core-free-icons"

import { Btn, Card, Carousel, Chevron, Icon, Seal, SectionTitle, Shell, Thumb, btn, cx, dateTime, fieldClass, statusLabel, statusTone, toast } from "@/ui"

const tabs = [
  { to: "/s", label: "홈", icon: Home01Icon, end: true },
  { to: "/s/trail", label: "꿈길", icon: Route01Icon },
  { to: "/s/book", label: "수첩", icon: StampIcon },
  { to: "/s/news", label: "소식", icon: Notification01Icon },
]

export function StudentLayout() {
  return (
    <Shell role="student" title="한신꿈길" tabs={tabs}>
      <Outlet />
    </Shell>
  )
}

function claim(storeId: string, name: string) {
  const result = addStamp(storeId)
  if (result === "already-today") toast(`${name} 도장은 오늘 이미 찍었어요`)
  else if (result === "completed") toast("꿈길 완주! 여섯 곳을 모두 다녀왔어요")
  else toast(`${name} 도장을 찍었어요`)
  return result
}

// ───────── 홈: 앱의 첫 화면. 이벤트와 가게, 소식으로 가는 입구 ─────────

export function StudentHome() {
  const stores = useStores()
  const { stamps, status, posts } = useAppState()
  const got = firstStamps(stamps)
  const ordered = useMemo(() => rotateForToday(stores), [stores])
  // 오늘의 가게는 날마다 한 곳씩 돌아가며 소개한다
  const pick = ordered[0]
  const pickStatus = todayStatus(status, pick.id)
  const latest = [...posts].sort((a, b) => b.at - a.at).slice(0, 2)
  const done = got.size === STORES.length

  return (
    <div className="pt-3">
      <h1 className="px-6 text-[26px] leading-[1.3] font-bold">
        학교 옆 우리 동네,
        <br />
        오늘은 어디로 갈까요?
      </h1>

      {/* 이벤트 */}
      <div className="mt-5 px-5">
        <Link to="/s/trail" className="block rounded-3xl bg-ink p-6 text-white transition-opacity active:opacity-85">
          <p className="text-[13px] font-semibold text-white/60">진행 중인 이벤트</p>
          <p className="mt-1.5 text-[22px] leading-tight font-bold">꿈길 도장 투어</p>
          <p className="mt-1 text-[15px] text-white/70">
            {done ? "여섯 곳을 모두 다녀왔어요" : "여섯 가게에 들러 도장을 모아 보세요"}
          </p>
          <div className="mt-5 flex items-center gap-3">
            <div className="flex flex-1 gap-1.5" aria-hidden>
              {stores.map((s) => (
                <span key={s.id} className={cx("h-1.5 flex-1 rounded-full", got.has(s.id) ? "bg-leaf" : "bg-white/20")} />
              ))}
            </div>
            <p className="shrink-0 text-[14px] font-bold tabular-nums">
              {got.size} / {STORES.length}
            </p>
          </div>
        </Link>
      </div>

      {/* 오늘의 가게 */}
      <section className="mt-8 px-5">
        <SectionTitle aside="날마다 바뀌어요">오늘의 가게</SectionTitle>
        <Link to={`/s/store/${pick.id}`} className="block overflow-hidden rounded-3xl bg-card transition-opacity active:opacity-70">
          <Thumb store={pick} className="h-44 w-full" size={44} tag />
          <div className="flex items-center gap-3 p-5">
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold text-ink3">{pick.category}</p>
              <p className="text-[19px] font-bold">{pick.name}</p>
              <p className="mt-0.5 truncate text-[14px] text-ink2">{pick.tagline}</p>
              {pickStatus && (
                <span className={cx("mt-2 inline-block rounded-md px-1.5 py-0.5 text-[12px] font-semibold", statusTone[pickStatus])}>
                  {statusLabel[pickStatus]}
                </span>
              )}
            </div>
            <Chevron />
          </div>
        </Link>
      </section>

      {/* 가게 여섯 곳 */}
      <section className="mt-8">
        <div className="px-5">
          <SectionTitle aside={`${STORES.length}곳`}>참여 가게</SectionTitle>
        </div>
        <Carousel label="참여 가게">
          {ordered.map((store) => (
            <li key={store.id} className="w-[68%] max-w-[260px] shrink-0 snap-start">
              <Link
                to={`/s/store/${store.id}`}
                draggable={false}
                className="block overflow-hidden rounded-3xl bg-card transition-opacity active:opacity-70"
              >
                <div className="relative">
                  <Thumb store={store} className="h-32 w-full" size={36} tag />
                  {got.has(store.id) && (
                    <span className="absolute top-3 right-3 flex h-7 items-center gap-1 rounded-full bg-leaf pr-2.5 pl-2 text-[12px] font-bold text-white">
                      <Icon icon={Tick02Icon} size={14} />
                      도장
                    </span>
                  )}
                </div>
                <div className="p-4">
                  <p className="truncate text-[17px] font-bold">{store.name}</p>
                  <p className="mt-0.5 truncate text-[14px] text-ink3">{store.category}</p>
                  <p className="mt-2 truncate text-[14px] text-ink2">{store.tagline}</p>
                </div>
              </Link>
            </li>
          ))}
        </Carousel>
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

// ───────── 꿈길 도장 투어: 여섯 가게가 한 줄로 이어진 길 ─────────

export function StudentTrail() {
  const stores = useStores()
  const { stamps, status } = useAppState()
  const got = firstStamps(stamps)
  const ordered = useMemo(() => rotateForToday(stores), [stores])
  const next = ordered.find((s) => !got.has(s.id))

  return (
    <div className="px-5 pt-3">
      <p className="px-1 text-[14px] font-semibold text-leaf">진행 중인 이벤트</p>
      <h1 className="mt-1 px-1 text-[26px] leading-[1.3] font-bold">꿈길 도장 투어</h1>
      <p className="mt-1.5 px-1 text-[15px] text-ink2">여섯 가게에 들러 도장을 모두 모아 보세요</p>

      <Link to="/s/book" className="mt-5 block rounded-3xl bg-card p-5 transition-opacity active:opacity-70">
        <div className="flex items-center justify-between">
          <p className="text-[15px] font-semibold text-ink2">내 도장</p>
          <p className="flex items-center text-[14px] font-semibold text-ink3">
            수첩 보기 <Chevron />
          </p>
        </div>
        <p className="mt-1 text-[24px] font-bold tabular-nums">
          {got.size}
          <span className="text-ink3"> / {STORES.length}</span>
        </p>
        <div className="mt-3 flex gap-1.5" aria-hidden>
          {stores.map((s) => (
            <span key={s.id} className={cx("h-1.5 flex-1 rounded-full", got.has(s.id) ? "bg-leaf" : "bg-wash")} />
          ))}
        </div>
      </Link>

      {/* 길: 왼쪽 선이 가게들을 잇는다 */}
      <div className="mt-3 rounded-3xl bg-card px-5 py-2">
        <ol className="relative before:absolute before:top-10 before:bottom-10 before:left-[11px] before:w-0.5 before:bg-line">
          {ordered.map((store, i) => {
            const stamp = got.get(store.id)
            const st = todayStatus(status, store.id)
            return (
              <li key={store.id} className="relative flex items-center gap-4">
                <span
                  className={cx(
                    "relative z-10 grid size-6 shrink-0 place-items-center rounded-full text-[12px] font-bold ring-4 ring-card",
                    stamp ? "bg-leaf text-white" : store.id === next?.id ? "bg-ink text-white" : "bg-line text-ink2",
                  )}
                >
                  {stamp ? <Icon icon={Tick02Icon} size={14} /> : i + 1}
                </span>
                <Link
                  to={`/s/store/${store.id}`}
                  className={cx("flex min-w-0 flex-1 items-center gap-3.5 py-4 transition-opacity active:opacity-60", i > 0 && "border-t border-line")}
                >
                  <Thumb store={store} className="size-14 shrink-0 rounded-2xl" size={22} />
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate text-[17px] font-bold">{store.name}</h2>
                    <p className="mt-0.5 truncate text-[14px] text-ink3">
                      {store.category}
                      {store.walkMinutes != null && ` · 정문에서 ${store.walkMinutes}분`}
                    </p>
                    {st && <span className={cx("mt-1.5 inline-block rounded-md px-1.5 py-0.5 text-[12px] font-semibold", statusTone[st])}>{statusLabel[st]}</span>}
                  </div>
                  <Chevron />
                </Link>
              </li>
            )
          })}
        </ol>
      </div>
      <p className="mt-4 text-center text-[13px] text-ink3">가게 순서는 날마다 바뀌어요</p>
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

  return (
    <div className="px-5 pt-2">
      <button type="button" onClick={() => (window.history.length > 1 ? navigate(-1) : navigate("/s"))} aria-label="뒤로" className="-ml-1 grid size-10 place-items-center text-ink">
        <Icon icon={ArrowLeft01Icon} size={24} />
      </button>

      <div className="relative mt-2">
        <Thumb store={store} className="h-52 w-full rounded-3xl" size={52} tag />
        {stamp && (
          <div className="absolute right-3 -bottom-5 rounded-full bg-paper p-1">
            <Seal at={stamp.at} size={60} />
          </div>
        )}
      </div>

      <p className="mt-6 px-1 text-[14px] font-semibold text-ink3">{store.category}</p>
      <h1 className="px-1 text-[26px] leading-tight font-bold">{store.name}</h1>
      <p className="mt-1.5 px-1 text-[16px] leading-snug text-ink2">{store.tagline}</p>
      {st && <p className={cx("mt-3 inline-block rounded-full px-3 py-1.5 text-[13px] font-semibold", statusTone[st])}>{statusLabel[st]}</p>}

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

      <div className="mt-5 flex gap-2">
        <a href={mapUrl(store)} target="_blank" rel="noreferrer" className={btn("ink", "lg", "flex-1")}>
          {store.address ? "길찾기" : "지도에서 찾기"}
        </a>
        {store.phone && (
          <a href={`tel:${store.phone}`} className={btn("line", "lg")}>
            전화
          </a>
        )}
      </div>

      <Card className="mt-6 divide-y divide-line py-1!">
        <Row label="영업시간" value={store.hours && `${store.hours}${store.closedOn ? ` · ${store.closedOn} 휴무` : ""}`} />
        <Row label="위치" value={store.address} />
        <Row label="전화" value={store.phone} />
        {store.walkMinutes != null && <Row label="걸어서" value={`정문에서 ${store.walkMinutes}분`} />}
      </Card>

      {store.firstPick && (
        <Card className="mt-3">
          <p className="text-[13px] font-semibold text-ink2">처음이면 이 메뉴</p>
          <p className="mt-1 text-[20px] font-bold">{store.firstPick}</p>
        </Card>
      )}

      <section className="mt-8">
        <SectionTitle aside={store.menusAreSample && store.menus.length > 0 ? "예시" : undefined}>메뉴</SectionTitle>
        {store.menus.length > 0 ? (
          <Card className="divide-y divide-line py-1!">
            {store.menus.map((m) => (
              <div key={m.name} className="flex items-baseline justify-between gap-4 py-3.5">
                <span className="text-[16px] font-semibold">{m.name}</span>
                <span className="shrink-0 text-[15px] tabular-nums">
                  {m.price != null ? `${m.price.toLocaleString("ko-KR")}원` : <span className="text-ink3">가격 확인 중</span>}
                </span>
              </div>
            ))}
          </Card>
        ) : (
          <p className="rounded-3xl bg-card px-5 py-5 text-[15px] text-ink3">메뉴는 매장에 다녀온 뒤에 올릴게요</p>
        )}
      </section>

      {store.photoIsSample && (
        <p className="mt-6 px-1 text-[13px] text-ink3">
          사진은 이해를 돕기 위한 예시이고 실제 매장 음식이 아니에요.{" "}
          <Link to="/credits" className="underline underline-offset-2">
            사진 출처
          </Link>
        </p>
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
    </div>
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

// ───────── 수첩: 도장 여섯 칸 ─────────

export function StudentBook() {
  const stores = useStores()
  const { stamps } = useAppState()
  const got = firstStamps(stamps)
  const [code, setCode] = useState("")
  const [fresh, setFresh] = useState<string | null>(null)
  const done = got.size === STORES.length

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const store = findStoreByCode(code)
    if (!store) return toast("코드를 다시 확인해 주세요")
    if (claim(store.id, store.name) !== "already-today") setFresh(store.id)
    setCode("")
  }

  return (
    <div className="px-5 pt-4">
      <h1 className="px-1 text-[26px] leading-tight font-bold">도장 수첩</h1>
      <p className="mt-1.5 px-1 text-[15px] text-ink2">
        {done ? "여섯 곳을 모두 다녀왔어요. 고마워요." : `가게에 들를 때마다 도장이 찍혀요 · ${got.size} / ${STORES.length}`}
      </p>

      {/* 수첩 한 장 */}
      <div className="mt-5 rounded-3xl bg-card px-4 py-6">
        <ul className="grid grid-cols-3 gap-x-2 gap-y-6">
          {stores.map((store, i) => {
            const stamp = got.get(store.id)
            return (
              <li key={store.id}>
                <Link to={`/s/store/${store.id}`} className="flex flex-col items-center gap-2 rounded-2xl">
                  <Seal name={store.name} at={stamp?.at} index={i + 1} size={72} animate={fresh === store.id} />
                  <span className={cx("text-center text-[13px] font-semibold", stamp ? "text-ink" : "text-ink3")}>
                    {store.name}
                    <span className="sr-only">{stamp ? " 도장 찍음" : " 아직"}</span>
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>

      <section className="mt-8">
        <SectionTitle>도장 찍기</SectionTitle>
        <p className="text-[15px] leading-relaxed text-ink2">
          가게에 놓인 QR을 폰 카메라로 찍으면 바로 찍혀요. 안 되면 QR 아래 코드를 넣어 주세요.
        </p>
        <form onSubmit={submit} className="mt-3 flex gap-2">
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            maxLength={4}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            aria-label="매장 코드"
            placeholder="코드 4자리"
            className={cx(fieldClass, "min-w-0 flex-1 font-semibold tracking-[0.2em] placeholder:tracking-normal")}
          />
          <Btn type="submit" disabled={code.trim().length < 4}>
            찍기
          </Btn>
        </form>
        <p className="mt-3 text-[13px] leading-relaxed text-ink3">
          한 가게에서 하루에 한 번 찍을 수 있어요. 완주 선물은 정해지면 소식에서 알려드릴게요.
        </p>
      </section>
    </div>
  )
}

// 매장 QR이 여는 주소: #/stamp/<매장 id>?code=<코드>
export function StampLanding() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const handled = useRef(false)

  useEffect(() => {
    if (handled.current) return
    handled.current = true
    const store = STORES.find((s) => s.id === id)
    const code = (params.get("code") ?? "").trim().toUpperCase()
    if (store && code === store.stampCode) claim(store.id, store.name)
    else toast("이 QR로는 도장을 찍을 수 없어요")
    navigate("/s/book", { replace: true })
  }, [id, params, navigate])

  return null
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
