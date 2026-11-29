import { useState, type FormEvent } from "react"
import { Link, Outlet } from "react-router-dom"
import { QRCodeSVG } from "qrcode.react"

import type { Store } from "@/data/stores"
import { useAdminOverview } from "@/lib/admin"
import { DailyStats } from "@/pages/Stats"
import {
  addFinding,
  removeFinding,
  resetAll,
  serverOn,
  setFindingState,
  useAppState,
  useStores,
  type Finding,
  type FindingState,
} from "@/lib/state"
import { stampUrl } from "@/pages/Owner"
import { Analytics01Icon, QrCodeIcon, Search01Icon } from "@hugeicons/core-free-icons"

import { Btn, Card, SectionTitle, Shell, cx, dateTime, fieldClass, toast } from "@/ui"

const tabs = [
  { to: "/a", label: "현황", icon: Analytics01Icon, end: true },
  { to: "/a/findings", label: "문제 정의", icon: Search01Icon },
  { to: "/a/tools", label: "QR·도구", icon: QrCodeIcon },
]

export function AdminLayout() {
  return (
    <Shell role="admin" title="한신꿈길" tabs={tabs}>
      <Outlet />
    </Shell>
  )
}

// ───────── 현황 ─────────

// 출시 전에 채워야 하는 칸
const required: { label: string; filled: (s: Store) => boolean }[] = [
  { label: "주소", filled: (s) => Boolean(s.address) },
  { label: "전화", filled: (s) => Boolean(s.phone) },
  { label: "영업시간", filled: (s) => Boolean(s.hours) },
  { label: "메뉴", filled: (s) => s.menus.length > 0 && !s.menusAreSample },
  { label: "사진", filled: (s) => Boolean(s.photo) && !s.photoIsSample },
]

export function AdminOverview() {
  const stores = useStores()
  const local = useAppState()
  const server = useAdminOverview()
  // 서버가 연결되어 있으면 서버에 모인 전체 기록을, 아니면 이 기기에 쌓인 기록을 센다
  const data = serverOn && server && server !== "failed" ? server : null
  const stat = (id: string) => data?.stores.find((x) => x.store_id === id)
  const counts = stores.map((s) => ({ store: s, n: data ? (stat(s.id)?.stamps ?? 0) : local.stamps.filter((x) => x.storeId === s.id).length }))
  const max = Math.max(1, ...counts.map((c) => c.n))
  const total = counts.reduce((sum, c) => sum + c.n, 0)
  const least = [...counts].sort((a, b) => a.n - b.n)[0]
  const feedback = data ? data.feedback.map((f) => ({ id: String(f.id), storeId: f.store_id, body: f.body, at: Date.parse(f.at) })) : local.feedback

  if (serverOn && !data)
    return <p className="px-6 pt-8 text-[15px] text-ink3">{server === "failed" ? "현황을 불러오지 못했어요. 새로고침해 주세요." : "불러오는 중이에요"}</p>

  return (
    <div className="space-y-8 px-5 pt-6 min-[960px]:grid min-[960px]:grid-cols-2 min-[960px]:items-start min-[960px]:gap-6 min-[960px]:space-y-0">
      {data && <DailyStats pick={stores} className="min-[960px]:col-span-2" />}
      <section>
        <SectionTitle aside={data ? "서버에 모인 전체 기록" : "이 기기에 쌓인 기록 기준"}>방문 인증</SectionTitle>
        <div className="grid grid-cols-3 gap-2">
          {data && <Stat label="회원" value={data.members} />}
          <Stat label="도장" value={total} />
          {data && <Stat label="리뷰" value={data.stores.reduce((sum, x) => sum + x.reviews, 0)} />}
          {!data && <Stat label="한마디" value={feedback.length} />}
          {!data && <Stat label="매장 소식" value={local.posts.filter((p) => p.storeId).length} />}
        </div>
        <Card className="mt-2">
          <ul className="space-y-3">
            {counts.map(({ store, n }) => (
              <li key={store.id} className="flex items-center gap-3 text-[14px]">
                <span className="w-20 shrink-0 truncate font-semibold">{store.name}</span>
                <span className="h-3 flex-1 overflow-hidden rounded-full bg-wash">
                  <span className="block h-full rounded-full bg-leaf" style={{ width: `${(n / max) * 100}%` }} />
                </span>
                <span className="w-6 shrink-0 text-right font-semibold tabular-nums">{n}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 border-t border-line pt-3 text-[13px] leading-relaxed text-ink2">
            {total === 0
              ? "아직 도장이 없습니다."
              : `가장 적은 곳은 ${least.store.name} (${least.n}건, 전체의 ${Math.round((least.n / total) * 100)}%). 한두 곳에만 몰리지 않는지 봅니다.`}
          </p>
        </Card>
      </section>

      {data && (
        <section className="min-[960px]:col-span-2 min-[960px]:order-last">
          <SectionTitle aside="최근 7일">가게별 관심</SectionTitle>
          <Card className="overflow-x-auto p-0!">
            <table className="w-full min-w-[400px] text-right text-[14px] tabular-nums">
              <thead className="text-[12px] text-ink3">
                <tr className="border-b border-line">
                  <th scope="col" className="px-4 py-3 text-left font-semibold">가게</th>
                  <th scope="col" className="px-2 py-3 font-semibold">살펴봄</th>
                  <th scope="col" className="px-2 py-3 font-semibold">길찾기</th>
                  <th scope="col" className="px-2 py-3 font-semibold">도장</th>
                  <th scope="col" className="px-2 py-3 font-semibold">다녀간 사람</th>
                  <th scope="col" className="py-3 pr-4 pl-2 font-semibold">리뷰</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {stores.map((store) => {
                  const x = stat(store.id)
                  return (
                    <tr key={store.id}>
                      <th scope="row" className="px-4 py-3 text-left font-semibold">{store.name}</th>
                      <td className="px-2 py-3">{x?.views_week ?? 0}</td>
                      <td className="px-2 py-3">{x?.maps_week ?? 0}</td>
                      <td className="px-2 py-3">{x?.stamps_week ?? 0}</td>
                      <td className="px-2 py-3">{x?.visitors ?? 0}</td>
                      <td className="py-3 pr-4 pl-2">{x?.reviews ?? 0}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </Card>
          <p className="mt-2 px-1 text-[13px] leading-relaxed text-ink3">살펴봄·길찾기·도장은 최근 7일, 다녀간 사람과 리뷰는 전체 기간입니다.</p>
        </section>
      )}

      <section>
        <SectionTitle aside="공개되지 않아요">학생들이 남긴 한마디</SectionTitle>
        {feedback.length > 0 ? (
          <ul className="space-y-2">
            {feedback.map((f) => (
              <li key={f.id} className="rounded-2xl bg-card p-4">
                <p className="text-[13px] font-semibold text-ink2">{stores.find((s) => s.id === f.storeId)?.name}</p>
                <p className="mt-1 text-[16px] leading-relaxed break-words">{f.body}</p>
                <p className="mt-1 text-[13px] text-ink3">{dateTime.format(f.at)}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-3xl bg-card px-5 py-5 text-[15px] text-ink3">아직 없습니다.</p>
        )}
      </section>

      <section>
        <SectionTitle aside="출시 전에 모두 채우기">매장 정보 채움</SectionTitle>
        <ul className="space-y-2">
          {stores.map((store) => {
            const missing = required.filter((r) => !r.filled(store))
            return (
              <li key={store.id}>
                <Link
                  to={`/o/${store.id}/info`}
                  className="flex items-center gap-3 rounded-2xl bg-card p-4 transition-opacity active:opacity-60"
                >
                  <span
                    className={cx(
                      "grid size-10 shrink-0 place-items-center rounded-full text-[13px] font-bold tabular-nums",
                      missing.length === 0 ? "bg-leaf text-card" : "bg-wash text-ink2",
                    )}
                  >
                    {required.length - missing.length}/{required.length}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[16px] font-semibold">{store.name}</span>
                    <span className="block truncate text-[13px] text-ink2">
                      {missing.length === 0 ? "다 채웠어요" : `빈 칸: ${missing.map((m) => m.label).join(", ")}`}
                    </span>
                  </span>
                  <span className="shrink-0 text-[13px] font-semibold text-leaf">채우기</span>
                </Link>
              </li>
            )
          })}
        </ul>
        <p className="mt-2 text-[13px] text-ink3">사진은 코드의 매장 파일(src/data/stores.ts)에서 넣습니다.</p>
      </section>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <Card className="p-4!">
      <p className="text-[13px] text-ink2">{label}</p>
      <p className="mt-1 text-[30px] leading-none font-bold tabular-nums">{value}</p>
    </Card>
  )
}

// ───────── 문제 정의 보드 ─────────
// 가설은 가설 칸에 둔다. 인터뷰·조사로 근거가 생긴 것만 "확인됨"으로 옮긴다.

const columns: { state: FindingState; title: string; empty: string; tone: string }[] = [
  { state: "confirmed", title: "확인된 문제", empty: "아직 없습니다. 인터뷰와 조사 뒤에 채웁니다.", tone: "bg-leaf text-white" },
  { state: "hypothesis", title: "가설 (확인 전)", empty: "가설이 없습니다.", tone: "bg-sun text-ink" },
  { state: "rejected", title: "틀린 것으로 확인", empty: "아직 없습니다.", tone: "bg-wash text-ink2" },
]

export function AdminFindings() {
  const stores = useStores()
  const { findings } = useAppState()
  const [text, setText] = useState("")
  const [source, setSource] = useState("")
  const [storeId, setStoreId] = useState("")

  const add = (e: FormEvent) => {
    e.preventDefault()
    if (!text.trim()) return
    addFinding({ text: text.trim(), source: source.trim() || "출처 없음", storeId: storeId || undefined, state: "hypothesis" })
    setText("")
    setSource("")
    toast("가설 칸에 추가했어요")
  }

  return (
    <div className="space-y-8 px-5 pt-6 min-[960px]:grid min-[960px]:grid-cols-3 min-[960px]:items-start min-[960px]:gap-6 min-[960px]:space-y-0">
      <p className="rounded-2xl bg-card px-4 py-3 text-[14px] leading-relaxed text-ink2">
        새로 적는 것은 모두 가설로 들어갑니다. 근거(어느 매장, 몇 명)가 생겼을 때만 "확인됨"으로 옮기세요.
      </p>

      {columns.map((col) => {
        const items = findings.filter((f) => f.state === col.state)
        return (
          <section key={col.state}>
            <div className="mb-3 flex items-center gap-2">
              <span className={cx("rounded-full px-3 py-1 text-[13px] font-bold", col.tone)}>{col.title}</span>
              <span className="text-[13px] text-ink3 tabular-nums">{items.length}</span>
            </div>
            {items.length > 0 ? (
              <ul className="space-y-2">
                {items.map((f) => (
                  <FindingCard key={f.id} finding={f} storeName={stores.find((s) => s.id === f.storeId)?.name} />
                ))}
              </ul>
            ) : (
              <p className="rounded-2xl bg-card px-4 py-5 text-[14px] text-ink3">{col.empty}</p>
            )}
          </section>
        )
      })}

      <section>
        <SectionTitle>새로 적기</SectionTitle>
        <form onSubmit={add} className="space-y-2">
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} placeholder="들은 이야기나 떠오른 문제" className={fieldClass} />
          <input value={source} onChange={(e) => setSource(e.target.value)} placeholder="출처 (예: 장금이네 사장님 인터뷰 11/20)" className={fieldClass} />
          <select value={storeId} onChange={(e) => setStoreId(e.target.value)} aria-label="해당 매장" className={fieldClass}>
            <option value="">매장 전체에 해당</option>
            {stores.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          <Btn type="submit" className="w-full" disabled={!text.trim()}>
            가설로 추가
          </Btn>
        </form>
      </section>
    </div>
  )
}

const moves: Record<FindingState, { to: FindingState; label: string }[]> = {
  hypothesis: [
    { to: "confirmed", label: "확인됨" },
    { to: "rejected", label: "틀림" },
  ],
  confirmed: [{ to: "hypothesis", label: "가설로 되돌리기" }],
  rejected: [{ to: "hypothesis", label: "가설로 되돌리기" }],
}

function FindingCard({ finding, storeName }: { finding: Finding; storeName?: string }) {
  return (
    <li className="rounded-2xl bg-card p-4">
      <p className="text-[16px] leading-snug font-semibold">{finding.text}</p>
      <p className="mt-1.5 text-[13px] text-ink2">
        {storeName ?? "매장 전체"} · 출처: {finding.source}
      </p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {moves[finding.state].map((m) => (
          <Btn key={m.to} tone="soft" size="sm" onClick={() => setFindingState(finding.id, m.to)}>
            {m.label}
          </Btn>
        ))}
        <Btn tone="line" size="sm" className="ml-auto text-seal!" onClick={() => removeFinding(finding.id)}>
          지우기
        </Btn>
      </div>
    </li>
  )
}

// ───────── QR·도구 ─────────

export function AdminTools() {
  const stores = useStores()
  const local = /^(localhost|127\.|192\.168\.|10\.)/.test(window.location.hostname)

  return (
    <div className="px-5 pt-6">
      <div className="no-print">
        <SectionTitle>매장에 놓을 QR</SectionTitle>
        {local && (
          <p className="mb-3 rounded-2xl bg-sun/25 px-4 py-3 text-[14px] leading-relaxed">
            지금 주소({window.location.host})는 밖에서 열리지 않습니다. 매장에 놓을 QR은 배포한 주소에서 인쇄하세요.
          </p>
        )}
        <Btn onClick={() => window.print()}>인쇄하기</Btn>
      </div>

      <ul className="mt-5 grid grid-cols-2 gap-3 min-[960px]:grid-cols-3 print:grid-cols-2">
        {stores.map((store) => (
          <li key={store.id} className="flex break-inside-avoid flex-col items-center rounded-3xl bg-white p-4 text-center ring-1 ring-line">
            <p className="text-[12px] font-semibold text-leaf">한신꿈길 도장</p>
            <p className="text-[18px] font-bold">{store.name}</p>
            <QRCodeSVG value={stampUrl(store)} size={128} level="M" className="mt-2" title={`${store.name} 도장 QR`} />
            <p className="mt-2 text-[20px] font-bold tracking-[0.2em]">{store.stampCode}</p>
          </li>
        ))}
      </ul>

      <div className="no-print mt-10">
        <SectionTitle>시험 기록 지우기</SectionTitle>
        <p className="text-[14px] leading-relaxed text-ink2">
          이 기기에 쌓인 도장, 소식, 한마디, 사장님이 고친 매장 정보, 문제 정의 보드를 처음 상태로 되돌립니다.
        </p>
        <Btn
          tone="line"
          className="mt-3 text-seal!"
          onClick={() => {
            if (window.confirm("이 기기의 기록을 모두 지우고 처음 상태로 되돌릴까요?")) {
              resetAll()
              toast("처음 상태로 되돌렸어요")
            }
          }}
        >
          모두 지우기
        </Btn>
      </div>
    </div>
  )
}
