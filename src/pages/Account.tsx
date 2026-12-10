import { useId, useState, type FormEvent, type InputHTMLAttributes, type ReactNode } from "react"
import { Link, Navigate, useParams } from "react-router-dom"

import { STORES } from "@/data/stores"
import { couponsLeft, firstStamps, reloadMine, saveProfile, serverOn, signInEmail, signInKakao, signOut, signUpEmail, useAccount, useAppState } from "@/lib/state"
import { Avatar, Btn, Chevron, CountBadge, SectionTitle, btn, cx, fieldClass, toast } from "@/ui"

// ───────── 로그인과 회원 정보 ─────────
// 로그인은 카카오 또는 이메일·비밀번호.
// 이메일로 가입할 때는 닉네임·전화번호까지 한 화면에서 받고, 카카오로 처음 들어오면 로그인 뒤에 받는다.
// 어느 화면을 로그인 뒤에만 보여 줄지는 App.tsx에서 LoginGate로 감싼 곳이 전부다.

/** 로그인하고 회원 정보까지 적은 사람에게만 안쪽을 보여 준다. 서버가 연결되지 않았으면 그냥 보여 준다. */
export function LoginGate({ children, page }: { children: ReactNode; page?: boolean }) {
  const account = useAccount()
  const { member } = useAppState()
  if (!serverOn || (account.ready && !account.failed && account.userId && member)) return children

  const body = (
    <div className="px-5 pt-6">
      <h1 className="px-1 text-[24px] leading-tight font-bold">{account.userId ? "조금만 더 알려 주세요" : "로그인하고 이어서 봐요"}</h1>
      <p className="mt-1.5 mb-5 px-1 text-[15px] text-ink2">꿈길, 코스, 도장 수첩, 쿠오는 로그인한 뒤에 쓸 수 있어요.</p>
      <AccountForm />
    </div>
  )
  // 틀(위 메뉴, 아래 탭) 없이 혼자 뜨는 화면에서는 폰 너비의 바탕을 직접 깐다
  return page ? <div className="mx-auto min-h-dvh w-full max-w-[480px] bg-paper pb-10">{body}</div> : body
}

/**
 * 운영진·사장님 계정에게만 안쪽을 보여 준다. 서버가 연결되지 않았으면 그냥 보여 준다.
 * need="admin" 은 운영진만, need="owner" 는 운영진과 그 가게의 사장님만. 사장님이 다른 가게 주소로 오면 자기 가게로 보낸다.
 * 학생 화면에는 이리로 오는 길이 없다. 주소를 직접 치고 온 사람에게만 아래 안내가 보인다.
 */
export function RoleGate({ need, children }: { need: "admin" | "owner"; children: ReactNode }) {
  const account = useAccount()
  const { id } = useParams()
  if (!serverOn) return children
  if (account.ready && account.admin) return children
  if (account.ready && need === "owner" && account.ownerOf) {
    return id === account.ownerOf ? children : <Navigate to={`/o/${account.ownerOf}`} replace />
  }
  return (
    <div className="mx-auto min-h-dvh w-full max-w-[480px] bg-paper px-5 pt-10 pb-10">
      <h1 className="px-1 text-[24px] leading-tight font-bold">관리 화면</h1>
      {!account.ready || !account.userId ? (
        <>
          <p className="mt-1.5 mb-5 px-1 text-[15px] text-ink2">운영진이나 사장님 계정으로 로그인해 주세요.</p>
          <AccountForm />
        </>
      ) : (
        <>
          <p className="mt-1.5 px-1 text-[15px] text-ink2">운영진과 사장님 계정만 볼 수 있어요.</p>
          <Link to="/s" className={btn("line", "md", "mt-5 w-full")}>
            학생 화면으로
          </Link>
        </>
      )}
    </div>
  )
}

/** 지금 상태에 맞는 것 하나: 불러오는 중 / 다시 시도 / 로그인 / 회원 정보 적기 */
function AccountForm() {
  const account = useAccount()
  const { member } = useAppState()

  if (!account.ready) return <p className="px-1 text-[15px] text-ink3">불러오는 중이에요</p>
  if (account.failed)
    return (
      <div className="rounded-3xl bg-card p-5">
        <p className="text-[15px] text-ink2">내 기록을 불러오지 못했어요.</p>
        <Btn className="mt-3 w-full" onClick={reloadMine}>
          다시 불러오기
        </Btn>
      </div>
    )
  if (!account.userId) return <LoginForm />
  if (!member) return <ProfileForm />
  return null
}

// ───────── 입력 칸 ─────────
// 이름은 칸 위에 두고, 틀린 곳은 그 칸을 벗어난 뒤(또는 버튼을 누른 뒤)에 칸 바로 아래에 알려 준다.

/** 틀렸으면 보여 줄 말, 맞으면 null */
const check = {
  email: (v: string) => (/^\S+@\S+\.\S+$/.test(v.trim()) ? null : "이메일 주소를 다시 확인해 주세요"),
  password: (v: string) => (v.length >= 6 ? null : "6자 이상으로 정해 주세요"),
  filled: (v: string) => (v ? null : "비밀번호를 적어 주세요"),
  nick: (v: string) => (v.trim() ? null : "닉네임을 적어 주세요"),
  phone: (v: string) => (/^01\d{8,9}$/.test(v.replace(/\D/g, "")) ? null : "010-1234-5678처럼 적어 주세요"),
}

/** 숫자만 받아 010-1234-5678 모양으로 보여 준다 */
function formatPhone(value: string) {
  const d = value.replace(/\D/g, "").slice(0, 11)
  if (d.length < 4) return d
  if (d.length < 8) return `${d.slice(0, 3)}-${d.slice(3)}`
  if (d.length < 11) return `${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6)}`
  return `${d.slice(0, 3)}-${d.slice(3, 7)}-${d.slice(7)}`
}

function Field({
  label,
  hint,
  error,
  show,
  trailing,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string; error: string | null; show: boolean; trailing?: ReactNode }) {
  const id = useId()
  const [left, setLeft] = useState(false)
  const bad = (show || left) && error
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block px-1 text-[13px] font-semibold text-ink2">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          {...props}
          onBlur={() => setLeft(true)}
          aria-invalid={bad ? true : undefined}
          aria-describedby={bad || hint ? `${id}-note` : undefined}
          className={cx(fieldClass, trailing != null && "pr-16", bad && "ring-2 ring-seal focus:ring-seal")}
        />
        {trailing}
      </div>
      {(bad || hint) && (
        <p id={`${id}-note`} className={cx("mt-1.5 px-1 text-[13px]", bad ? "text-seal" : "text-ink3")}>
          {bad || hint}
        </p>
      )}
    </div>
  )
}

function NotifyCheck({ checked, onChange }: { checked: boolean; onChange: (next: boolean) => void }) {
  return (
    <label className="flex items-center gap-3 rounded-2xl bg-wash px-4 py-3.5 text-[15px] text-ink">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="size-5 shrink-0 accent-leaf" />
      <span>
        알림 받기 <span className="text-ink3">(선택)</span>
        <span className="block text-[13px] text-ink3">문자·이메일·카카오로 보내 드려요</span>
      </span>
    </label>
  )
}

// ───────── 로그인 / 회원가입 ─────────

function LoginForm() {
  const [mode, setMode] = useState<"in" | "up">("in")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [seen, setSeen] = useState(false)
  const [nick, setNick] = useState("")
  const [phone, setPhone] = useState("")
  const [notify, setNotify] = useState(false)
  const [tried, setTried] = useState(false)
  const [busy, setBusy] = useState(false)
  const up = mode === "up"

  const errors = {
    email: check.email(email),
    password: up ? check.password(password) : check.filled(password),
    nick: up ? check.nick(nick) : null,
    phone: up ? check.phone(phone) : null,
  }

  const pick = (next: "in" | "up") => {
    setMode(next)
    setTried(false)
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setTried(true)
    if (Object.values(errors).some(Boolean)) return
    setBusy(true)
    if (!up) {
      const problem = await signInEmail(email.trim(), password)
      if (problem) toast(problem)
    } else {
      const result = await signUpEmail(email.trim(), password, { nick: nick.trim(), phone, notify })
      if (result === "in") toast("가입했어요")
      else if (result === "confirm") toast("확인 메일을 보냈어요. 메일의 링크를 눌러 주세요")
      else toast(result)
    }
    setBusy(false)
  }

  return (
    <div className="rounded-3xl bg-card p-5">
      {/* 로그인과 회원가입을 위에서 고른다 */}
      <div role="tablist" aria-label="로그인 또는 회원가입" className="grid grid-cols-2 gap-1 rounded-2xl bg-wash p-1">
        {(["in", "up"] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            onClick={() => pick(m)}
            className={cx("min-h-11 rounded-xl text-[15px] font-semibold transition-colors", mode === m ? "bg-card text-ink shadow-sm" : "text-ink3")}
          >
            {m === "in" ? "로그인" : "회원가입"}
          </button>
        ))}
      </div>

      {/* 순서: 계정(이메일, 비밀번호) → 나(닉네임) → 연락처(전화번호) → 알림 → 버튼 */}
      <form onSubmit={submit} noValidate className="mt-5 flex flex-col gap-4">
        <Field
          label="이메일"
          type="email"
          inputMode="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          placeholder="name@example.com"
          error={errors.email}
          show={tried}
        />
        <Field
          label="비밀번호"
          type={seen ? "text" : "password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete={up ? "new-password" : "current-password"}
          hint={up ? "6자 이상" : undefined}
          error={errors.password}
          show={tried}
          trailing={
            <button
              type="button"
              onClick={() => setSeen(!seen)}
              aria-pressed={seen}
              className="absolute inset-y-0 right-0 px-4 text-[13px] font-semibold text-ink2"
            >
              {seen ? "숨기기" : "보기"}
            </button>
          }
        />
        {up && (
          <>
            <Field
              label="닉네임"
              value={nick}
              onChange={(e) => setNick(e.target.value)}
              maxLength={10}
              autoComplete="nickname"
              hint="10자까지"
              error={errors.nick}
              show={tried}
            />
            <Field
              label="전화번호"
              type="tel"
              inputMode="numeric"
              value={phone}
              onChange={(e) => setPhone(formatPhone(e.target.value))}
              autoComplete="tel"
              placeholder="010-1234-5678"
              error={errors.phone}
              show={tried}
            />
            <NotifyCheck checked={notify} onChange={setNotify} />
          </>
        )}
        <Btn type="submit" size="lg" disabled={busy} className="w-full">
          {up ? "가입하기" : "로그인"}
        </Btn>
      </form>

      {/* 소셜 로그인은 이메일 폼 아래에 둔다. 지금은 카카오 하나라 바 하나다 */}
      <p className="my-5 flex items-center gap-3 text-[13px] text-ink3 before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">
        또는
      </p>
      <button
        type="button"
        onClick={signInKakao}
        className="flex min-h-12 w-full items-center justify-center rounded-2xl bg-[#fee500] px-5 text-[16px] font-semibold text-[#191919] transition-[scale,opacity] duration-150 active:scale-[0.97] active:opacity-90"
      >
        {up ? "카카오로 가입하기" : "카카오로 로그인"}
      </button>
    </div>
  )
}

// ───────── 회원 정보 ─────────

/** 닉네임·전화번호·이메일. 카카오로 처음 들어온 사람은 여기서 가입을 마치고, 그 뒤에는 고치는 화면이 된다 */
function ProfileForm() {
  const account = useAccount()
  const { member } = useAppState()
  const [nick, setNick] = useState(member?.nick ?? account.name?.slice(0, 10) ?? "")
  const [phone, setPhone] = useState(formatPhone(member?.phone ?? ""))
  const [email, setEmail] = useState(member?.email ?? account.email ?? "")
  const [notify, setNotify] = useState(member?.notify ?? false)
  const [tried, setTried] = useState(false)
  const [busy, setBusy] = useState(false)
  const first = !member

  const errors = { nick: check.nick(nick), phone: check.phone(phone), email: check.email(email) }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setTried(true)
    if (Object.values(errors).some(Boolean)) return
    setBusy(true)
    const ok = await saveProfile({ nick: nick.trim(), phone, email: email.trim(), notify })
    setBusy(false)
    toast(!ok ? "저장하지 못했어요. 잠시 뒤에 다시 해 주세요" : first ? "가입했어요" : "저장했어요")
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4 rounded-3xl bg-card p-5">
      <Field label="닉네임" value={nick} onChange={(e) => setNick(e.target.value)} maxLength={10} autoComplete="nickname" hint="10자까지" error={errors.nick} show={tried} />
      <Field
        label="전화번호"
        type="tel"
        inputMode="numeric"
        value={phone}
        onChange={(e) => setPhone(formatPhone(e.target.value))}
        autoComplete="tel"
        placeholder="010-1234-5678"
        error={errors.phone}
        show={tried}
      />
      <Field
        label="이메일"
        type="email"
        inputMode="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        autoComplete="email"
        placeholder="name@example.com"
        error={errors.email}
        show={tried}
      />
      <NotifyCheck checked={notify} onChange={setNotify} />
      <Btn type="submit" size="lg" disabled={busy} className="w-full">
        {first ? "가입하기" : "저장"}
      </Btn>
    </form>
  )
}

// ───────── 폰 홈의 계정 배너 ─────────
// 폰은 위쪽 메뉴가 좁아서, 홈 첫 그림 바로 아래에 한 줄로 둔다. 누르면 마이페이지(로그인 전이면 로그인)로 간다.

export function AccountBanner() {
  const account = useAccount()
  const { member, stamps } = useAppState()
  if (!serverOn || !account.ready) return null
  const row = "mt-3 flex items-center gap-3 rounded-3xl bg-card px-4 py-3 transition-opacity active:opacity-70"
  if (!account.userId || !member)
    return (
      <Link to="/s/me" className={row}>
        <span className="min-w-0 flex-1 text-[15px] text-ink2">로그인하면 도장을 모을 수 있어요</span>
        <span className={btn("leaf", "sm")}>로그인</span>
      </Link>
    )
  return (
    <Link to="/s/me" className={row}>
      <Avatar name={member.nick} size={36} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-bold">{member.nick} 님</span>
        <span className="block text-[13px] text-ink3 tabular-nums">
          도장 {firstStamps(stamps).size} / {STORES.length}
        </span>
      </span>
      <Chevron />
    </Link>
  )
}

// ───────── 마이페이지 (#/s/me) ─────────
// 로그인 전에는 로그인·회원가입, 로그인 뒤에는 내 기록으로 가는 길과 회원 정보 고치기, 로그아웃.

export function AccountPage() {
  const account = useAccount()
  const { member, stamps, favorites, coupons } = useAppState()

  if (!serverOn)
    return (
      <div className="px-5 pt-4">
        <p className="px-1 text-[15px] text-ink2">서버가 연결되어 있지 않아 로그인할 수 없어요.</p>
      </div>
    )

  if (!account.ready || account.failed || !account.userId || !member)
    return (
      <div className="px-5 pt-4">
        <h1 className="px-1 text-[26px] leading-tight font-bold">{account.userId ? "회원 정보" : "한신꿈길 시작하기"}</h1>
        <div className="mt-5">
          <AccountForm />
          {account.userId && (
            <button type="button" onClick={signOut} className="mt-4 w-full text-center text-[14px] font-semibold text-ink3 underline">
              로그아웃
            </button>
          )}
        </div>
      </div>
    )

  const go = "flex items-center gap-3 py-4 text-[16px] font-semibold"
  return (
    <div className="px-5 pt-4">
      <h1 className="sr-only">마이페이지</h1>
      <div className="flex items-center gap-4 px-1">
        <Avatar name={member.nick} size={56} />
        <div className="min-w-0">
          <p className="truncate text-[22px] leading-tight font-bold">{member.nick} 님</p>
          {member.email && <p className="mt-0.5 truncate text-[14px] text-ink3">{member.email}</p>}
        </div>
      </div>

      <nav aria-label="내 기록" className="mt-5 divide-y divide-line rounded-3xl bg-card px-5">
        <Link to="/s/book" className={go}>
          <span className="flex-1">도장 수첩</span>
          <span className="text-[14px] font-medium text-ink3 tabular-nums">
            {firstStamps(stamps).size} / {STORES.length}
          </span>
          <Chevron />
        </Link>
        <Link to="/s/coupons" className={go}>
          <span className="flex-1">쿠폰함</span>
          {couponsLeft(stamps, coupons, account.master) > 0 && <CountBadge n={couponsLeft(stamps, coupons, account.master)} />}
          <Chevron />
        </Link>
        <Link to="/s/saved" className={go}>
          <span className="flex-1">관심 매장</span>
          <span className="text-[14px] font-medium text-ink3 tabular-nums">{favorites.length}곳</span>
          <Chevron />
        </Link>
        <Link to="/s/kuo" className={go}>
          <span className="flex-1">쿠오 키우기</span>
          <Chevron />
        </Link>
        {/* 아래 둘은 운영진·사장님 계정에만 보인다 */}
        {account.admin && (
          <Link to="/a" className={go}>
            <span className="flex-1">운영진 화면</span>
            <Chevron />
          </Link>
        )}
        {account.ownerOf && (
          <Link to={`/o/${account.ownerOf}`} className={go}>
            <span className="flex-1">우리 가게 관리</span>
            <Chevron />
          </Link>
        )}
      </nav>

      <section className="mt-8">
        <SectionTitle>회원 정보</SectionTitle>
        <ProfileForm />
      </section>

      <Btn tone="line" className="mt-6 w-full" onClick={signOut}>
        로그아웃
      </Btn>
    </div>
  )
}
