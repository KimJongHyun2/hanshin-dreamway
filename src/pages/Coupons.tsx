// 쿠폰함. 신규 가입 쿠폰과 가게 음료 쿠폰을 한곳에 모은다. 폰·넓은 화면이 같이 쓴다.
// 쿠폰은 학생이 사장님 앞에서 직접 눌러 쓴다. 한 번 쓰면 "사용 완료"로 바뀌고 다시 쓸 수 없다.

import { useEffect, useState, type ReactNode } from "react"
import { Link, useLocation } from "react-router-dom"

import { WELCOME_AMOUNT, WELCOME_UNTIL, colaReady, redeemCoupon, redeemWelcome, useAccount, useAppState, useStores } from "@/lib/state"
import { Btn, btn, cx, dateTime, toast } from "@/ui"

const won = (n: number) => `${n.toLocaleString("ko-KR")}원`
const welcomeExpired = () => WELCOME_UNTIL != null && Date.now() > WELCOME_UNTIL

export function CouponsPage() {
  const stores = useStores()
  const { stamps, coupons } = useAppState()
  const { master } = useAccount()
  // 음료 쿠폰은 받은 가게만 (쓸 수 있거나 이미 쓴 것)
  const colas = stores.filter((s) => colaReady(s.id, stamps, coupons, master) || coupons.some((c) => c.kind === "cola" && c.storeId === s.id))

  return (
    <div className="mx-auto max-w-[560px] px-5 pt-4 pb-10">
      <h1 className="px-1 text-[26px] leading-tight font-bold">쿠폰함</h1>
      <p className="mt-1.5 px-1 text-[15px] text-ink2">쿠폰을 누르면 크게 보여요. 사장님께 보여 드리면서 써 주세요.</p>

      <ul className="mt-5 space-y-3">
        <li>
          <WelcomeCoupon />
        </li>
        {colas.map((s) => (
          <li key={s.id}>
            <ColaCoupon storeId={s.id} storeName={s.name} />
          </li>
        ))}
      </ul>

      <p className="mt-6 px-1 text-[13px] leading-relaxed text-ink3">음료 쿠폰은 한 가게에서 도장 3개를 모으면 생기고, 받은 가게에서만 쓸 수 있어요.</p>
    </div>
  )
}

// 쿠폰 한 줄. 누르면 아래가 펼쳐진다
function Ticket({
  mark,
  title,
  sub,
  state,
  open,
  onToggle,
  children,
}: {
  mark: ReactNode
  title: string
  sub: string
  state: "ready" | "used" | "expired"
  open: boolean
  onToggle: () => void
  children: ReactNode
}) {
  const off = state !== "ready"
  return (
    <div className="rounded-3xl bg-card p-3">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className={cx("flex w-full items-center gap-3 rounded-2xl border-2 border-dashed px-4 py-3 text-left", off ? "border-line bg-wash" : "border-leaf/40 bg-leaf-soft")}
      >
        <span className={cx("shrink-0 text-[20px] font-bold tabular-nums", off ? "text-ink3" : "text-leaf")}>{mark}</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15px] font-semibold">{title}</span>
          <span className="block truncate text-[12px] text-ink3">{sub}</span>
        </span>
        <span className={cx("shrink-0 rounded-full px-2.5 py-1 text-[12px] font-bold", state === "used" ? "bg-ink3 text-white" : state === "expired" ? "bg-line text-ink3" : "bg-leaf text-white")}>
          {state === "used" ? "사용 완료" : state === "expired" ? "만료" : "사용 가능"}
        </span>
      </button>
      {open && <div className="px-1 pt-4 pb-1">{children}</div>}
    </div>
  )
}

// 크게 보이는 쿠폰 (절취선 양옆이 파인 모양)
function CouponFace({ label, big, line, foot, off, used }: { label: string; big: string; line: string; foot: string; off: boolean; used: boolean }) {
  return (
    <div className={cx("relative overflow-hidden rounded-3xl px-6 pt-6 pb-5 text-white", off ? "bg-ink3" : "bg-leaf")}>
      <p className="text-[13px] font-semibold opacity-80">{label}</p>
      <p className="mt-2 text-[44px] leading-none font-bold tabular-nums">{big}</p>
      <p className="mt-2 text-[14px] opacity-90">{line}</p>
      <div className="relative my-5 border-t-2 border-dashed border-white/40">
        <span className="absolute -top-3 -left-9 size-6 rounded-full bg-card" />
        <span className="absolute -top-3 -right-9 size-6 rounded-full bg-card" />
      </div>
      <p className="text-[13px] opacity-80">{foot}</p>
      {used && <span className="absolute top-6 right-5 rotate-[-12deg] rounded-xl border-[3px] border-white px-3 py-1 text-[18px] font-bold">사용 완료</span>}
    </div>
  )
}

// 쓸까요? 를 한 번 묻는 칸
function Confirm({ question, busy, onNo, onYes }: { question: string; busy: boolean; onNo: () => void; onYes: () => void }) {
  return (
    <div className="mt-4 rounded-2xl bg-seal-soft px-4 py-4">
      <p className="text-[16px] font-bold">{question}</p>
      <p className="mt-1 text-[13px] text-ink2">사장님께 보여 드리면서 눌러 주세요. 한 번 쓰면 다시 쓸 수 없어요.</p>
      <div className="mt-3 flex gap-2">
        <Btn tone="line" className="flex-1" onClick={onNo} disabled={busy}>
          아니요
        </Btn>
        <Btn className="flex-1" onClick={onYes} disabled={busy}>
          네, 쓸게요
        </Btn>
      </div>
    </div>
  )
}

// ───────── 신규 가입 쿠폰 ─────────
// 가게를 고른 뒤 "네, 쓸게요"를 누르면 그 가게에서 쓴 것으로 남는다. 한 사람 한 번

function WelcomeCoupon() {
  const stores = useStores()
  const { coupons } = useAppState()
  const used = coupons.find((c) => c.kind === "welcome")
  const usedStore = stores.find((s) => s.id === used?.storeId)
  const expired = !used && welcomeExpired()
  const [open, setOpen] = useState(false)
  const [pick, setPick] = useState<string | null>(null)
  const [asking, setAsking] = useState(false)
  const [busy, setBusy] = useState(false)
  const picked = stores.find((s) => s.id === pick)

  const use = async () => {
    if (!pick) return
    setBusy(true)
    const r = await redeemWelcome(pick)
    setBusy(false)
    setAsking(false)
    if (r === "failed") toast("쓰지 못했어요. 잠시 뒤에 다시 해 주세요")
    else if (r === "already") toast("이 쿠폰은 이미 썼어요")
    else if (r === "expired") toast("쿠폰 기간이 지났어요")
  }

  return (
    <Ticket
      mark={won(WELCOME_AMOUNT)}
      title="한신꿈길 웰컴 쿠폰"
      sub={used ? `${usedStore?.name ?? ""}에서 사용` : expired ? "기간이 지났어요" : "가게 한 곳에서 한 번"}
      state={used ? "used" : expired ? "expired" : "ready"}
      open={open}
      onToggle={() => setOpen(!open)}
    >
      <CouponFace
        label="한신꿈길 · 웰컴 쿠폰"
        big={won(WELCOME_AMOUNT)}
        line="꿈길 가게 어디서나 한 번"
        foot={`${WELCOME_UNTIL != null ? `${dateTime.format(WELCOME_UNTIL)}까지 · ` : ""}한 번 쓰면 다시 쓸 수 없어요`}
        off={!!used || expired}
        used={!!used}
      />
      {used ? (
        <>
          <RecentUse label={`🎟️ ${won(WELCOME_AMOUNT)} · ${usedStore?.name ?? ""}`} at={used.at} />
          <p className="mt-3 px-1 text-[13px] text-ink3">
            {usedStore?.name}에서 {dateTime.format(used.at)}에 썼어요
          </p>
        </>
      ) : expired ? null : asking && picked ? (
        <Confirm question={`${picked.name}에서 쓸까요?`} busy={busy} onNo={() => setAsking(false)} onYes={use} />
      ) : (
        <>
          <p className="mt-5 px-1 text-[15px] font-bold">어느 가게에서 쓸까요?</p>
          <ul className="mt-3 grid grid-cols-2 gap-2">
            {stores.map((store) => (
              <li key={store.id}>
                <button
                  type="button"
                  onClick={() => setPick(store.id)}
                  aria-pressed={pick === store.id}
                  className={cx("w-full truncate rounded-2xl px-3 py-3 text-[14px] font-semibold", pick === store.id ? "bg-leaf text-white" : "bg-wash text-ink")}
                >
                  {store.name}
                </button>
              </li>
            ))}
          </ul>
          <Btn className="mt-3 w-full" disabled={!pick} onClick={() => setAsking(true)}>
            {picked ? `${picked.name}에서 쓰기` : "가게를 골라 주세요"}
          </Btn>
        </>
      )}
    </Ticket>
  )
}

// ───────── 가게 음료 쿠폰 ─────────
// 그 가게 3번째 도장에 생기고 그 가게에서만 쓴다

function ColaCoupon({ storeId, storeName }: { storeId: string; storeName: string }) {
  const { coupons } = useAppState()
  const used = coupons.find((c) => c.kind === "cola" && c.storeId === storeId)
  const [open, setOpen] = useState(false)
  const [asking, setAsking] = useState(false)
  const [busy, setBusy] = useState(false)

  const use = async () => {
    setBusy(true)
    const r = await redeemCoupon(storeId)
    setBusy(false)
    setAsking(false)
    if (r === "failed") toast("쓰지 못했어요. 잠시 뒤에 다시 해 주세요")
    else if (r === "not-yet") toast("도장이 아직 모자라요")
    else if (r === "already") toast("이 가게 음료는 이미 받았어요")
  }

  return (
    <Ticket mark="🥤" title={`${storeName} 음료 1캔`} sub={used ? `${dateTime.format(used.at)} 사용` : `${storeName}에서만`} state={used ? "used" : "ready"} open={open} onToggle={() => setOpen(!open)}>
      <CouponFace label={`${storeName} · 음료 쿠폰`} big="음료 1캔" line={`${storeName}에서만 쓸 수 있어요`} foot="도장 3개 선물 · 한 번 쓰면 다시 쓸 수 없어요" off={!!used} used={!!used} />
      {used ? (
        <RecentUse label={`🥤 음료 1캔 · ${storeName}`} at={used.at} />
      ) : asking ? (
        <Confirm question={`${storeName}에서 음료를 받을까요?`} busy={busy} onNo={() => setAsking(false)} onYes={use} />
      ) : (
        <Btn className="mt-4 w-full" onClick={() => setAsking(true)}>
          음료 받기
        </Btn>
      )}
    </Ticket>
  )
}

// 방금(10분 안에) 쓴 쿠폰. 초까지 가는 시계로 캡처한 그림과 구분한다
const SHOW_USED_MS = 10 * 60 * 1000
const clock = new Intl.DateTimeFormat("ko-KR", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false })

function RecentUse({ label, at }: { label: string; at?: number }) {
  const [now, setNow] = useState(Date.now())
  const fresh = at != null && now - at < SHOW_USED_MS

  useEffect(() => {
    if (at == null) return
    setNow(Date.now())
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [at])

  if (!fresh) return null
  return (
    <div className="mt-4 rounded-2xl bg-leaf px-5 py-6 text-center text-white">
      <p className="text-[15px] font-semibold">{label}</p>
      <p className="mt-1 text-[32px] font-bold">사용했어요</p>
      <p className="mt-2 text-[28px] font-bold tabular-nums">{clock.format(now)}</p>
      <p className="mt-2 text-[13px] opacity-80">사장님께 이 화면을 보여 주세요</p>
    </div>
  )
}

// ───────── 웰컴 쿠폰 알림 ─────────
// 로그인한 계정에 웰컴 쿠폰이 안 쓴 채로 있으면 학생 화면에서 한 번 띄운다. 닫으면 이 기기에서는 다시 안 뜬다

const SEEN = "dreamway:welcome-seen:"

function seen(userId: string) {
  try {
    return localStorage.getItem(SEEN + userId) === "1"
  } catch {
    return true
  }
}

export function WelcomeModal() {
  const account = useAccount()
  const { member, coupons } = useAppState()
  const { pathname } = useLocation()
  // 닫은 계정. 같은 창에서 로그아웃하고 다른 계정으로 가입해도 그 계정에는 다시 뜬다
  const [closedFor, setClosedFor] = useState<string | null>(null)
  const userId = account.userId

  const show =
    !!userId && closedFor !== userId && account.ready && !!member && pathname.startsWith("/s") && !coupons.some((c) => c.kind === "welcome") && !welcomeExpired() && !seen(userId)
  if (!show) return null

  const close = () => {
    try {
      localStorage.setItem(SEEN + userId, "1")
    } catch {
      // 저장이 안 되면 이번만 닫는다
    }
    setClosedFor(userId)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 px-5" onClick={close}>
      <div role="dialog" aria-modal="true" aria-label="웰컴 쿠폰" className="animate-rise w-full max-w-[380px] rounded-3xl bg-card p-5" onClick={(e) => e.stopPropagation()}>
        <CouponFace label="한신꿈길 · 웰컴 쿠폰" big={won(WELCOME_AMOUNT)} line="꿈길 가게 어디서나 한 번" foot="쿠폰함에 넣어 뒀어요" off={false} used={false} />
        <p className="mt-5 text-center text-[20px] font-bold">{won(WELCOME_AMOUNT)} 웰컴 쿠폰을 받았어요</p>
        <p className="mt-1.5 text-center text-[14px] text-ink2">가입을 축하해요! 꿈길 가게 한 곳에서 쓸 수 있어요.</p>
        <div className="mt-5 flex gap-2">
          <Btn tone="line" className="flex-1" onClick={close}>
            닫기
          </Btn>
          <Link to="/s/coupons" onClick={close} className={btn("ink", "md", "flex-1")}>
            쿠폰함 보기
          </Link>
        </div>
      </div>
    </div>
  )
}
