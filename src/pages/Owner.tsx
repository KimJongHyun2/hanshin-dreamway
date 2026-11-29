import { useState, type FormEvent } from "react"
import { Link, Navigate, Outlet, useOutletContext, useParams } from "react-router-dom"
import { QRCodeSVG } from "qrcode.react"

import type { MenuItem, Store } from "@/data/stores"
import { useStoreOverview } from "@/lib/admin"
import { DailyStats } from "@/pages/Stats"
import {
  addPost,
  removePost,
  saveStoreEdit,
  serverOn,
  setStatus,
  todayStatus,
  useAppState,
  useStore,
  useStores,
} from "@/lib/state"
import { Analytics01Icon, Note01Icon, QrCodeIcon } from "@hugeicons/core-free-icons"

import { Btn, Card, Chevron, SectionTitle, Shell, Thumb, cx, dateTime, fieldClass, toast } from "@/ui"

// 사장님 화면의 원칙: 글씨는 크게, 한 화면에 할 일은 하나씩, 1분 안에 끝나게.

export function stampUrl(store: Store) {
  return `${window.location.origin}${window.location.pathname}#/stamp/${store.id}?code=${store.stampCode}`
}

// ───────── 어느 가게인지 고르기 (운영진에게만 보인다. 사장님은 자기 가게로 바로 간다) ─────────

export function OwnerPick() {
  const stores = useStores()
  return (
    <Shell role="owner" title="한신꿈길">
      <div className="px-5 pt-6">
        <h1 className="px-1 text-[26px] leading-tight font-bold">어느 가게 사장님이세요?</h1>
        <p className="mt-1.5 px-1 text-[16px] text-ink2">가게를 누르면 바로 들어갑니다.</p>
        <ul className="mt-6 divide-y divide-line rounded-3xl bg-card px-5">
          {stores.map((store) => (
            <li key={store.id}>
              <Link
                to={`/o/${store.id}`}
                className="flex items-center gap-4 py-4 transition-opacity active:opacity-60"
              >
                <Thumb store={store} className="size-12 shrink-0 rounded-2xl" size={20} />
                <span className="min-w-0 flex-1">
                  <span className="block text-[18px] font-bold">{store.name}</span>
                  <span className="block text-[14px] text-ink3">{store.category}</span>
                </span>
                <Chevron />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </Shell>
  )
}

export function OwnerLayout() {
  const { id } = useParams()
  const store = useStore(id)
  if (!store) return <Navigate to="/o" replace />
  const tabs = [
    { to: `/o/${store.id}`, label: "우리 가게", icon: Analytics01Icon, end: true },
    { to: `/o/${store.id}/info`, label: "가게 정보", icon: Note01Icon },
    { to: `/o/${store.id}/qr`, label: "도장 QR", icon: QrCodeIcon },
  ]
  return (
    <Shell role="owner" title={store.name} tabs={tabs}>
      <Outlet context={store} />
    </Shell>
  )
}

const useOwnerStore = () => useOutletContext<Store>()

// ───────── 우리 가게 ─────────
// 사장님이 매일 해야 하는 일은 없다. 열면 학생들의 관심이 보이고, 올리고 싶을 때만 소식을 올린다.
// 숫자는 이 가게의 것만 보여준다. 다른 가게와 비교하거나 순위를 매기지 않는다.
// 줄어든 것은 강조하지 않는다. 기록이 없을 때는 0 대신 말로 알린다.

const WEEK = 7 * 86_400_000

export function OwnerToday() {
  const store = useOwnerStore()
  const { status, posts, feedback, stamps, interest } = useAppState()
  const [text, setText] = useState("")
  const now = Date.now()
  const inThisWeek = (at: number) => at >= now - WEEK
  const inLastWeek = (at: number) => at >= now - 2 * WEEK && at < now - WEEK

  // 서버가 연결되어 있으면 서버에 모인 이 가게의 전체 기록을, 아니면 이 기기에 쌓인 기록을 센다
  const server = useStoreOverview(store.id)
  const live = serverOn && server && server !== "failed" ? server : null
  const mine = interest.filter((x) => x.storeId === store.id)
  const myStamps = stamps.filter((x) => x.storeId === store.id)
  const views = live ? live.views : mine.filter((x) => x.kind === "view" && inThisWeek(x.at)).length
  const maps = live ? live.maps : mine.filter((x) => x.kind === "map" && inThisWeek(x.at)).length
  const visits = live ? live.visits : myStamps.filter((x) => inThisWeek(x.at)).length
  const total = views + maps + visits
  const lastTotal = live ? live.last_total : mine.filter((x) => inLastWeek(x.at)).length + myStamps.filter((x) => inLastWeek(x.at)).length
  // 다른 가게에 먼저 들렀다가 이 가게에 온 경우
  const viaOthers = live
    ? live.via_others
    : myStamps.filter((m) => inThisWeek(m.at) && stamps.some((o) => o.storeId !== store.id && o.at < m.at)).length

  const myPosts = posts.filter((p) => p.storeId === store.id)
  const myFeedback = live ? live.feedback.map((f) => ({ id: String(f.id), body: f.body, at: Date.parse(f.at) })) : feedback.filter((f) => f.storeId === store.id)
  const closedToday = todayStatus(status, store.id) === "closed"

  const headline =
    visits > 0
      ? `이번 주에 학생이 ${visits}번 다녀갔어요`
      : views > 0
        ? `이번 주에 학생들이 가게를 ${views}번 살펴봤어요`
        : "학생들이 가게를 살펴보면 여기에 쌓여요"

  const steps = [
    { label: "가게를 살펴봤어요", n: views },
    { label: "길을 찾아봤어요", n: maps },
    { label: "다녀갔어요", n: visits },
  ]

  const post = (e: FormEvent) => {
    e.preventDefault()
    if (!text.trim()) return
    addPost(text.trim(), store.id)
    setText("")
    toast("소식을 올렸어요")
  }

  return (
    <div className="space-y-8 px-5 pt-6 min-[960px]:grid min-[960px]:grid-cols-2 min-[960px]:items-start min-[960px]:gap-6 min-[960px]:space-y-0">
      {serverOn && <DailyStats storeId={store.id} className="min-[960px]:col-span-2" />}
      <section>
        <SectionTitle aside="최근 7일">학생들의 관심</SectionTitle>
        <Card>
          <p className="text-[20px] leading-snug font-bold">{headline}</p>
          {total > lastTotal && lastTotal > 0 && (
            <p className="mt-1.5 text-[15px] font-semibold text-leaf">지난주보다 관심이 늘었어요</p>
          )}
          <ol className="mt-5 grid grid-cols-3 gap-2">
            {steps.map((step) => (
              <li key={step.label} className="rounded-2xl bg-wash px-2 py-4 text-center">
                <p className={cx("text-[26px] leading-none font-bold tabular-nums", step.n === 0 && "text-ink3")}>
                  {step.n === 0 ? "·" : step.n}
                </p>
                <p className="mt-2 text-[13px] leading-tight text-ink2">{step.label}</p>
              </li>
            ))}
          </ol>
          {viaOthers > 0 && (
            <p className="mt-4 rounded-2xl bg-leaf-soft px-4 py-3 text-[15px] leading-snug font-semibold text-leaf-deep">
              다른 가게에 들렀다가 온 학생이 {viaOthers}번 있었어요
            </p>
          )}
        </Card>
        <p className="mt-2 px-1 text-[13px] leading-relaxed text-ink3">
          {live ? "우리 가게 기록만 보여요." : serverOn ? (server === "failed" ? "기록을 불러오지 못했어요." : "불러오는 중이에요") : "우리 가게 기록만 보여요. 서버가 연결되지 않아 이 기기에 쌓인 기록만 셉니다."}
        </p>
      </section>

      <section>
        <SectionTitle aside="사장님만 볼 수 있어요">학생들이 남긴 한마디</SectionTitle>
        {myFeedback.length > 0 ? (
          <ul className="space-y-2">
            {myFeedback.map((f) => (
              <li key={f.id} className="rounded-2xl bg-card p-4">
                <p className="text-[17px] leading-relaxed">{f.body}</p>
                <p className="mt-1 text-[13px] text-ink3">{dateTime.format(f.at)}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-3xl bg-card px-5 py-5 text-[16px] text-ink3">학생이 한마디를 남기면 여기에 보여요.</p>
        )}
      </section>

      <section>
        <SectionTitle aside="올리고 싶을 때만">소식 올리기</SectionTitle>
        <form onSubmit={post}>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={2}
            maxLength={200}
            placeholder="예) 오늘 김치 새로 담갔어요"
            className={cx(fieldClass, "text-[17px]!")}
          />
          <Btn type="submit" tone="leaf" className="mt-2 w-full" disabled={!text.trim()}>
            올리기
          </Btn>
        </form>
        {myPosts.length > 0 && (
          <ul className="mt-3 space-y-2">
            {myPosts.map((p) => (
              <li key={p.id} className="flex items-start gap-3 rounded-2xl bg-card p-4">
                <div className="min-w-0 flex-1">
                  <p className="text-[16px] leading-relaxed">{p.body}</p>
                  <p className="mt-1 text-[13px] text-ink3">{dateTime.format(p.at)}</p>
                </div>
                <button type="button" onClick={() => removePost(p.id)} className="shrink-0 rounded-full px-2 py-1 text-[14px] font-semibold text-seal">
                  지우기
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* 영업 여부는 가게 정보의 영업시간과 쉬는 날을 따른다. 여기는 갑자기 쉬는 날에만 쓴다 */}
      <section>
        <button
          type="button"
          role="switch"
          aria-checked={closedToday}
          onClick={() => {
            setStatus(store.id, closedToday ? null : "closed")
            toast(closedToday ? "임시 휴무를 풀었어요" : "오늘 임시 휴무로 알렸어요")
          }}
          className="flex w-full items-center gap-4 rounded-3xl bg-card p-5 text-left"
        >
          <span className="min-w-0 flex-1">
            <span className="block text-[16px] font-bold">오늘 갑자기 쉬어요</span>
            <span className="mt-0.5 block text-[14px] leading-snug text-ink3">평소에는 누르지 않아도 돼요. 내일이면 저절로 풀려요</span>
          </span>
          <span className={cx("flex h-8 w-14 shrink-0 items-center rounded-full p-1 transition-colors", closedToday ? "bg-ink" : "bg-line")}>
            <span className={cx("size-6 rounded-full bg-white transition-transform", closedToday && "translate-x-6")} />
          </span>
        </button>
      </section>
    </div>
  )
}

// ───────── 가게 정보 ─────────

const fields = [
  { key: "hours", label: "영업시간", placeholder: "예) 11:00 ~ 21:00" },
  { key: "closedOn", label: "쉬는 날", placeholder: "예) 일요일" },
  { key: "phone", label: "전화번호", placeholder: "예) 031-000-0000", inputMode: "tel" },
  { key: "address", label: "주소", placeholder: "도로명 주소" },
  { key: "firstPick", label: "처음 온 학생에게 권하는 메뉴", placeholder: "비워 두면 학생 화면에 안 나와요" },
  { key: "benefit", label: "한신대생 혜택", placeholder: "비워 두면 학생 화면에 안 나와요" },
] as const

type FieldKey = (typeof fields)[number]["key"]

export function OwnerInfo() {
  const store = useOwnerStore()
  const [form, setForm] = useState<Record<FieldKey, string>>(() =>
    Object.fromEntries(fields.map((f) => [f.key, store[f.key] ?? ""])) as Record<FieldKey, string>,
  )
  // 예시 메뉴는 불러오지 않는다. 사장님이 직접 적은 것만 남긴다.
  const [menus, setMenus] = useState<(Omit<MenuItem, "price"> & { price: string })[]>(() =>
    store.menusAreSample ? [] : store.menus.map((m) => ({ ...m, price: m.price?.toString() ?? "" })),
  )

  const save = (e: FormEvent) => {
    e.preventDefault()
    const cleaned: MenuItem[] = menus
      .filter((m) => m.name.trim())
      .map(({ price, ...rest }) => ({ ...rest, name: rest.name.trim(), ...(price.trim() ? { price: Number(price.replace(/\D/g, "")) } : {}) }))
    saveStoreEdit(store.id, { ...form, ...(cleaned.length > 0 ? { menus: cleaned } : {}) })
    toast("저장했어요. 학생 화면에 바로 보여요")
  }

  return (
    <form onSubmit={save} className="space-y-8 px-5 pt-6 min-[960px]:grid min-[960px]:grid-cols-2 min-[960px]:items-start min-[960px]:gap-6 min-[960px]:space-y-0">
      <section>
        <SectionTitle>가게 정보</SectionTitle>
        <div className="space-y-4">
          {fields.map((f) => (
            <label key={f.key} className="block">
              <span className="mb-1.5 block text-[15px] font-semibold">{f.label}</span>
              <input
                value={form[f.key]}
                onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                placeholder={f.placeholder}
                inputMode={"inputMode" in f ? f.inputMode : undefined}
                className={fieldClass}
              />
            </label>
          ))}
        </div>
      </section>

      <section>
        <SectionTitle>메뉴</SectionTitle>
        <ul className="space-y-2">
          {menus.map((m, i) => (
            <li key={i} className="flex gap-2">
              <input
                value={m.name}
                onChange={(e) => setMenus(menus.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))}
                placeholder="메뉴 이름"
                aria-label={`메뉴 ${i + 1} 이름`}
                className={cx(fieldClass, "min-w-0 flex-1")}
              />
              <input
                value={m.price}
                onChange={(e) => setMenus(menus.map((x, j) => (j === i ? { ...x, price: e.target.value } : x)))}
                placeholder="가격"
                inputMode="numeric"
                aria-label={`메뉴 ${i + 1} 가격`}
                className={cx(fieldClass, "w-24!")}
              />
              <button
                type="button"
                aria-label={`메뉴 ${i + 1} 지우기`}
                onClick={() => setMenus(menus.filter((_, j) => j !== i))}
                className="shrink-0 px-1 text-[20px] text-ink3"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
        <Btn tone="soft" className="mt-2 w-full" onClick={() => setMenus([...menus, { name: "", price: "" }])}>
          + 메뉴 추가
        </Btn>
      </section>

      <Btn type="submit" tone="leaf" size="lg" className="w-full min-[960px]:col-span-2 min-[960px]:w-60 min-[960px]:justify-self-end">
        저장하기
      </Btn>
    </form>
  )
}

// ───────── 도장 QR ─────────

export function OwnerQr() {
  const store = useOwnerStore()
  return (
    <div className="px-5 pt-6 text-center min-[960px]:mx-5 min-[960px]:mt-6 min-[960px]:max-w-[440px] min-[960px]:rounded-3xl min-[960px]:bg-card min-[960px]:p-10">
      <h1 className="text-[24px] font-bold">학생에게 보여 주세요</h1>
      <p className="mt-2 text-[16px] text-ink2">폰 카메라로 찍으면 도장이 찍혀요.</p>
      <div className="mx-auto mt-6 w-fit rounded-3xl bg-white p-5 min-[960px]:ring-1 min-[960px]:ring-line">
        <QRCodeSVG value={stampUrl(store)} size={232} level="M" title={`${store.name} 도장 QR`} />
      </div>
      <p className="mt-6 text-[15px] text-ink2">QR이 안 찍히면 이 코드를 불러 주세요</p>
      <p className="mt-1 text-[44px] leading-none font-bold tracking-[0.2em]">{store.stampCode}</p>
    </div>
  )
}
