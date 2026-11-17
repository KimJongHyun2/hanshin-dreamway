import { useState, type FormEvent } from "react"
import { Link, Navigate, Outlet, useOutletContext, useParams } from "react-router-dom"
import { QRCodeSVG } from "qrcode.react"

import type { MenuItem, Store } from "@/data/stores"
import {
  addPost,
  removePost,
  saveStoreEdit,
  setStatus,
  todayStatus,
  useAppState,
  useStore,
  useStores,
  type StatusKind,
} from "@/lib/state"
import { Cancel01Icon, CheckmarkCircle02Icon, Moon02Icon, Note01Icon, QrCodeIcon, Sun03Icon } from "@hugeicons/core-free-icons"
import type { IconSvgElement } from "@hugeicons/react"

import { Btn, Card, Chevron, Icon, SectionTitle, Shell, Thumb, cx, dateTime, fieldClass, statusLabel, toast } from "@/ui"

// 사장님 화면의 원칙: 글씨는 크게, 한 화면에 할 일은 하나씩, 1분 안에 끝나게.

export function stampUrl(store: Store) {
  return `${window.location.origin}${window.location.pathname}#/stamp/${store.id}?code=${store.stampCode}`
}

// ───────── 어느 가게인지 고르기 (지금은 잠금 없음) ─────────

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
    { to: `/o/${store.id}`, label: "오늘", icon: Sun03Icon, end: true },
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

// ───────── 오늘 ─────────

const statusChoices: { kind: StatusKind; icon: IconSvgElement }[] = [
  { kind: "open", icon: CheckmarkCircle02Icon },
  { kind: "closed", icon: Moon02Icon },
  { kind: "soldout", icon: Cancel01Icon },
]

export function OwnerToday() {
  const store = useOwnerStore()
  const { status, posts, feedback, stamps } = useAppState()
  const [text, setText] = useState("")
  const current = todayStatus(status, store.id)
  const myPosts = posts.filter((p) => p.storeId === store.id)
  const myFeedback = feedback.filter((f) => f.storeId === store.id)
  const myStamps = stamps.filter((s) => s.storeId === store.id)
  const weekAgo = Date.now() - 7 * 86_400_000
  const thisWeek = myStamps.filter((s) => s.at >= weekAgo).length

  const post = (e: FormEvent) => {
    e.preventDefault()
    if (!text.trim()) return
    addPost(text.trim(), store.id)
    setText("")
    toast("소식을 올렸어요")
  }

  return (
    <div className="space-y-8 px-5 pt-6">
      <section>
        <SectionTitle>오늘 가게는요</SectionTitle>
        <div className="grid grid-cols-3 gap-2">
          {statusChoices.map(({ kind, icon }) => {
            const on = current === kind
            return (
              <button
                key={kind}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  setStatus(store.id, on ? null : kind)
                  toast(on ? "표시를 지웠어요" : `학생들에게 "${statusLabel[kind]}"로 보여요`)
                }}
                className={cx(
                  "flex min-h-24 flex-col items-center justify-center gap-2 rounded-3xl px-2 text-center text-[15px] leading-tight font-semibold transition-transform duration-150 active:scale-[0.96]",
                  on ? "bg-ink text-white" : "bg-card text-ink2",
                )}
              >
                <Icon icon={icon} size={26} />
                {statusLabel[kind]}
              </button>
            )
          })}
        </div>
        <p className="mt-2 text-[14px] text-ink2">누르면 학생 화면에 바로 보이고, 내일이면 저절로 지워져요.</p>
      </section>

      <section>
        <SectionTitle>소식 한 줄 올리기</SectionTitle>
        <form onSubmit={post}>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={3}
            maxLength={200}
            placeholder="예) 오늘 김치 새로 담갔어요"
            className={cx(fieldClass, "text-[18px]!")}
          />
          <Btn type="submit" tone="leaf" size="lg" className="mt-2 w-full" disabled={!text.trim()}>
            올리기
          </Btn>
        </form>
        {myPosts.length > 0 && (
          <ul className="mt-4 space-y-2">
            {myPosts.map((p) => (
              <li key={p.id} className="flex items-start gap-3 rounded-2xl bg-card p-4">
                <div className="min-w-0 flex-1">
                  <p className="text-[16px] leading-relaxed">{p.body}</p>
                  <p className="mt-1 text-[13px] text-ink3">{dateTime.format(p.at)}</p>
                </div>
                <button
                  type="button"
                  onClick={() => removePost(p.id)}
                  className="shrink-0 rounded-full px-2 py-1 text-[14px] font-semibold text-seal"
                >
                  지우기
                </button>
              </li>
            ))}
          </ul>
        )}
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
          <p className="rounded-3xl bg-card px-5 py-5 text-[16px] text-ink3">아직 받은 한마디가 없어요.</p>
        )}
      </section>

      <section>
        <SectionTitle aside="이 기기에 쌓인 기록 기준">도장 찍고 간 학생</SectionTitle>
        <div className="grid grid-cols-2 gap-2">
          <Card>
            <p className="text-[14px] text-ink2">최근 7일</p>
            <p className="mt-1 text-[34px] leading-none font-bold tabular-nums">{thisWeek}</p>
          </Card>
          <Card>
            <p className="text-[14px] text-ink2">지금까지</p>
            <p className="mt-1 text-[34px] leading-none font-bold tabular-nums">{myStamps.length}</p>
          </Card>
        </div>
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
  const [menus, setMenus] = useState<{ name: string; price: string }[]>(() =>
    store.menusAreSample ? [] : store.menus.map((m) => ({ name: m.name, price: m.price?.toString() ?? "" })),
  )

  const save = (e: FormEvent) => {
    e.preventDefault()
    const cleaned: MenuItem[] = menus
      .filter((m) => m.name.trim())
      .map((m) => ({ name: m.name.trim(), ...(m.price.trim() ? { price: Number(m.price.replace(/\D/g, "")) } : {}) }))
    saveStoreEdit(store.id, { ...form, ...(cleaned.length > 0 ? { menus: cleaned } : {}) })
    toast("저장했어요. 학생 화면에 바로 보여요")
  }

  return (
    <form onSubmit={save} className="space-y-8 px-5 pt-6">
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

      <Btn type="submit" tone="leaf" size="lg" className="w-full">
        저장하기
      </Btn>
    </form>
  )
}

// ───────── 도장 QR ─────────

export function OwnerQr() {
  const store = useOwnerStore()
  return (
    <div className="px-5 pt-6 text-center">
      <h1 className="text-[24px] font-bold">학생에게 보여 주세요</h1>
      <p className="mt-2 text-[16px] text-ink2">폰 카메라로 찍으면 도장이 찍혀요.</p>
      <div className="mx-auto mt-6 w-fit rounded-3xl bg-white p-5 ">
        <QRCodeSVG value={stampUrl(store)} size={232} level="M" title={`${store.name} 도장 QR`} />
      </div>
      <p className="mt-6 text-[15px] text-ink2">QR이 안 찍히면 이 코드를 불러 주세요</p>
      <p className="mt-1 text-[44px] leading-none font-bold tracking-[0.2em]">{store.stampCode}</p>
    </div>
  )
}
