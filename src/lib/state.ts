// 앱의 기록을 모아 두는 곳입니다.
// 회원 정보, 도장, 쿠오, 관심 매장은 로그인하면 Supabase에 저장됩니다 (테이블은 supabase/schema.sql).
// 사장님이 고친 매장 정보, 영업 상태, 소식도 서버에 있고 누구에게나 보입니다 (supabase/owner-data.sql). 앱을 열 때와 다시 볼 때 불러옵니다.
// 문제 정의 보드는 아직 이 기기에만 저장됩니다.
// Supabase 주소와 키가 없으면(lib/supabase.ts) 전부 예전처럼 이 기기에만 저장합니다.

import { useSyncExternalStore } from "react"

import { STORES, type MenuItem, type Store } from "@/data/stores"
import type { KuoWear } from "@/kuoModel"
import { supabase } from "@/lib/supabase"

export type Role = "student" | "owner" | "admin"
export type Stamp = { storeId: string; at: number }
/** item = 뽑기로 나온 굿즈 id (kind가 gacha일 때) */
export type CouponUse = { storeId: string; kind: "cola" | "gacha" | "welcome"; at: number; item?: string }
export type StatusKind = "open" | "closed" | "soldout"
export type Post = { id: string; storeId?: string; at: number; body: string }
export type Feedback = { id: string; storeId: string; at: number; body: string }
export type Interest = { storeId: string; kind: "view" | "map"; at: number }
export type FindingState = "hypothesis" | "confirmed" | "rejected"
export type Finding = { id: string; storeId?: string; text: string; source: string; state: FindingState }
/** phone은 숫자만 저장한다. notify = 알림(문자·이메일·카카오)을 받겠다고 했는지 */
export type Member = { nick: string; at: number; email?: string; phone?: string; notify?: boolean }
export type StoreEdit = {
  address?: string
  phone?: string
  hours?: string
  closedOn?: string
  firstPick?: string
  benefit?: string
  menus?: MenuItem[]
}

type State = {
  stamps: Stamp[]
  /** 쓴 쿠폰 (supabase/coupons.sql) */
  coupons: CouponUse[]
  /** 사장님이 고친 매장 정보 */
  edits: Record<string, StoreEdit>
  /** 오늘의 영업 상태. day가 오늘일 때만 유효 */
  status: Record<string, { kind: StatusKind; day: string }>
  posts: Post[]
  feedback: Feedback[]
  /** 학생이 가게 화면을 열거나 길을 찾아본 기록. 사장님 화면의 관심 숫자가 된다 */
  interest: Interest[]
  /** 문제 정의 보드 */
  findings: Finding[]
  /** 관심 매장으로 담아 둔 가게 */
  favorites: string[]
  /** 꿈길에 가입한 사람. 로그인했으면 서버의 회원 정보(profiles)와 같다 */
  member: Member | null
  /** 쿠오 키우기. fed = 먹이를 준 기록, wear = 지금 쓰고 있는 꾸미기 (칸마다 하나) */
  kuo: { fed: { storeId: string; at: number }[]; wear: KuoWear }
  /** 내가 리뷰를 쓴 가게. 쿠오 꾸미기(첫 리뷰 선물)에 쓴다 */
  reviewed: string[]
  /** 출석한 날 (YYYY-MM-DD, 서울 기준). 들어올 때마다 오늘이 찍힌다 (supabase/attend.sql) */
  attend: string[]
  /** 쿠오가 먹고 싶다고 해서 받은 먹이 (supabase/kuo-craving.sql) */
  cravings: Craving[]
}

/** slot = 날짜+점심/저녁 (2026-12-04-lunch) */
export type Craving = { slot: string; storeId: string; menu: string; at: number }

/** 예전에는 목도리를 몸 칸에 입었다. 그 기록은 목 칸으로 옮겨 읽는다 */
function fixWear(wear: KuoWear | null | undefined): KuoWear {
  if (!wear) return {}
  if (wear.body !== "scarf") return wear
  return { ...wear, body: undefined, neck: wear.neck ?? "scarf" }
}

const KEY = "dreamway:v2"

const seedTime = new Date("2026-11-17T09:00:00").getTime()

// 문제 정의 보드는 빈 상태로 시작한다. 가설과 인터뷰 내용은 코드에 적지 않고 운영팀이 화면에서 직접 적는다.
const SEED: State = {
  stamps: [],
  coupons: [],
  edits: {},
  status: {},
  feedback: [],
  interest: [],
  posts: [
    {
      id: "seed-open",
      at: seedTime,
      body: "한신꿈길을 만들고 있어요. 양산골과 장금이네 메뉴판을 먼저 올렸어요. 나머지 가게도 확인되는 대로 채웁니다.",
    },
  ],
  findings: [],
  favorites: [],
  member: null,
  kuo: { fed: [], wear: {} },
  reviewed: [],
  attend: [],
  cravings: [],
}

function read(): State {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return SEED
    const saved = JSON.parse(raw) as Partial<State>
    return { ...SEED, ...saved, kuo: { fed: saved.kuo?.fed ?? [], wear: fixWear(saved.kuo?.wear) }, reviewed: saved.reviewed ?? [], attend: saved.attend ?? [], cravings: saved.cravings ?? [] }
  } catch {
    return SEED
  }
}

let state: State = read()
const listeners = new Set<() => void>()

function emit() {
  listeners.forEach((l) => l())
}

function update(fn: (s: State) => State) {
  state = fn(state)
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    // 저장소를 못 쓰는 경우에도 켜져 있는 동안은 동작합니다.
  }
  emit()
}

window.addEventListener("storage", (e) => {
  if (e.key === KEY) {
    state = read()
    emit()
  }
})

function subscribe(l: () => void) {
  listeners.add(l)
  return () => listeners.delete(l)
}

export function useAppState(): State {
  return useSyncExternalStore(subscribe, () => state)
}

// ───────── 로그인 ─────────

/** Supabase가 연결되어 있는지. false면 로그인 없이 예전처럼 이 기기에만 저장한다 */
export const serverOn = supabase != null

/** ready = 로그인 여부와 내 기록을 다 확인했는지, failed = 내 기록을 불러오지 못했는지 */
/**
 * admin = 운영진 계정인지, ownerOf = 사장님 계정이면 맡은 가게 id (supabase/admin.sql, owners.sql). name = 카카오에서 넘어온 닉네임. 가입 화면의 닉네임 칸을 미리 채우는 데만 쓴다.
 * master = 시연용 마스터 계정인지 (supabase/master.sql). 학생 화면의 도장·쿠오가 전부 풀린다
 */
export type Account = { ready: boolean; failed: boolean; userId: string | null; email: string | null; name?: string; admin?: boolean; ownerOf?: string; master?: boolean }

/** 마스터 계정에 채워 보여 줄 가게당 도장 수 (도장 수첩 6칸) */
const MASTER_STAMPS = 6

/**
 * 마스터 계정은 여섯 가게 도장이 6개씩 다 있는 것처럼 보이게 한다. 오늘부터 하루씩 거슬러 하나씩.
 * 서버에는 넣지 않는다. 넣으면 사장님·운영진 화면의 도장 통계에 잡히기 때문이다
 */
function withMasterStamps(real: Stamp[]): Stamp[] {
  const all = [...real]
  const now = new Date()
  const sameDay = (a: number, b: number) => new Date(a).toDateString() === new Date(b).toDateString()
  for (const store of STORES)
    for (let k = 0; k < MASTER_STAMPS; k++) {
      const at = Math.min(new Date(now.getFullYear(), now.getMonth(), now.getDate() - k, 12).getTime(), now.getTime() - 60_000)
      if (all.some((s) => s.storeId === store.id && sameDay(s.at, at))) continue
      all.push({ storeId: store.id, at })
    }
  return all.sort((a, b) => a.at - b.at)
}

let account: Account = { ready: !supabase, failed: false, userId: null, email: null }

export function useAccount(): Account {
  return useSyncExternalStore(subscribe, () => account)
}

/** 방금 로그인했는지. 새로고침으로 로그인이 이어진 경우와 구분해서, 로그인한 직후에만 역할에 맞는 화면으로 보낸다 */
let entering = false

/** 로그인하러 나가기 전에 보고 있던 주소(#/...). 돌아오면 그 화면으로 다시 보낸다 */
const BACK = "dreamway:back"

/** 서버에서 내 회원 정보, 도장, 쿠오 기록을 가져와 화면에 쓰는 값을 바꾼다. */
async function loadMine(userId: string) {
  if (!supabase) return
  const [profile, stamps, fed, admin, coupons, reviewed, attend, cravings] = await Promise.all([
    supabase.from("profiles").select("nick, email, phone, notify, wear, favorites, created_at").eq("id", userId).maybeSingle(),
    supabase.from("stamps").select("store_id, at").eq("user_id", userId).order("at"),
    supabase.from("kuo_fed").select("store_id, at").eq("user_id", userId).order("at"),
    supabase.rpc("my_role"),
    supabase.from("coupon_uses").select("store_id, kind, at, item").eq("user_id", userId),
    supabase.rpc("my_reviewed"),
    supabase.rpc("check_in"),
    supabase.from("kuo_cravings").select("slot, store_id, menu, at").eq("user_id", userId),
  ])
  if (account.userId !== userId) return
  if (profile.error || stamps.error || fed.error) {
    account = { ...account, ready: true, failed: true }
    emit()
    return
  }
  const p = profile.data
  const saved: string[] = p?.favorites ?? []
  // 로그인 전에 이 기기에서 담아 둔 관심 매장은 계정으로 옮긴다
  const favorites = [...new Set([...saved, ...state.favorites])]
  const rows = (list: { store_id: string; at: string }[]) => list.map((r) => ({ storeId: r.store_id, at: Date.parse(r.at) }))
  const role = (admin.data ?? {}) as { admin?: boolean; store?: string | null; master?: boolean }
  account = { ...account, ready: true, failed: false, admin: role.admin === true, ownerOf: role.store ?? undefined, master: role.master === true }
  // 방금 로그인했으면 운영진은 운영진 화면, 사장님은 자기 가게 화면으로 바로 보낸다. 학생은 보던 화면 그대로
  if (entering) {
    entering = false
    if (role.admin) window.location.hash = "#/a"
    else if (role.store) window.location.hash = `#/o/${role.store}`
  }
  update((s) => ({
    ...s,
    member: p ? { nick: p.nick, at: Date.parse(p.created_at), email: p.email ?? undefined, phone: p.phone ?? undefined, notify: p.notify } : null,
    stamps: role.master ? withMasterStamps(rows(stamps.data)) : rows(stamps.data),
    // 쿠폰 표(coupons.sql)가 아직 없으면 빈 채로 둔다
    coupons: (coupons.data ?? []).map((r) => ({ storeId: r.store_id ?? "", kind: r.kind, at: Date.parse(r.at), item: r.item ?? undefined })),
    kuo: { fed: rows(fed.data), wear: fixWear(p?.wear) },
    // reviews-rules.sql을 아직 실행하지 않았으면 빈 채로 둔다
    reviewed: ((reviewed.data ?? []) as unknown[]).map(String),
    // attend.sql을 아직 실행하지 않았으면 빈 채로 둔다
    attend: ((attend.data ?? []) as unknown[]).map(String),
    // kuo-craving.sql을 아직 실행하지 않았으면 빈 채로 둔다
    cravings: (cravings.data ?? []).map((r) => ({ slot: r.slot, storeId: r.store_id, menu: r.menu, at: Date.parse(r.at) })),
    favorites,
  }))
  if (p && favorites.length !== saved.length) pushProfile({ favorites })
}

export function reloadMine() {
  const userId = account.userId
  if (!userId) return
  account = { ...account, ready: false, failed: false }
  emit()
  void loadMine(userId)
}

/** 회원 정보의 일부(꾸미기, 관심 매장)를 서버에 올린다. 로그인하지 않았으면 아무것도 하지 않는다. */
function pushProfile(patch: { wear?: State["kuo"]["wear"]; favorites?: string[] }) {
  const userId = account.userId
  if (!supabase || !userId || !state.member) return
  void supabase
    .from("profiles")
    .update(patch)
    .eq("id", userId)
    .then(({ error }) => {
      if (error) console.warn("회원 정보를 저장하지 못했습니다", error.message)
    })
}

if (supabase) {
  supabase.auth.onAuthStateChange((_event, session) => {
    const user = session?.user ?? null
    const back = sessionStorage.getItem(BACK)
    sessionStorage.removeItem(BACK)

    if (!user) {
      account = { ready: true, failed: false, userId: null, email: null }
      // 로그인하지 않은 기기에는 도장과 쿠오 기록을 남겨 두지 않는다. 관심 매장은 로그인 없이도 쓰므로 둔다.
      update((s) => ({ ...s, stamps: [], coupons: [], member: null, kuo: { fed: [], wear: {} }, reviewed: [], attend: [] }))
      return
    }
    if (back != null) entering = true
    if (back && back !== window.location.hash) window.location.hash = back
    if (user.id === account.userId) return
    // 카카오로 들어오면 카카오가 준 이메일과 닉네임이 여기에 들어 있다 (동의한 것만)
    const meta = user.user_metadata as { email?: string; name?: string; preferred_username?: string }
    account = { ready: false, failed: false, userId: user.id, email: user.email || meta.email || null, name: meta.name || meta.preferred_username }
    emit()
    // 이 콜백 안에서 바로 Supabase를 다시 부르면 멈출 수 있어서 한 박자 뒤에 부른다
    // 가입 중이면 signUpEmail이 회원 정보를 저장한 다음에 직접 불러온다
    if (!joining) setTimeout(() => void loadMine(user.id), 0)
  })
}

const here = () => `${window.location.origin}${window.location.pathname}`

export function signInKakao() {
  if (!supabase) return
  sessionStorage.setItem(BACK, window.location.hash)
  void supabase.auth.signInWithOAuth({ provider: "kakao", options: { redirectTo: here() } })
}

/** 실패하면 보여 줄 말을 돌려준다. 성공하면 null */
export async function signInEmail(email: string, password: string): Promise<string | null> {
  if (!supabase) return "서버가 연결되어 있지 않아요"
  entering = true
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (!error) return null
  entering = false
  if (error.code === "email_not_confirmed") return "메일로 보낸 확인 링크를 먼저 눌러 주세요"
  return "이메일이나 비밀번호를 다시 확인해 주세요"
}

/** 이메일 가입이 진행 중인지. 이 동안에는 회원 정보를 저장한 뒤에 내 기록을 불러오도록 순서를 직접 잡는다 */
let joining = false

/**
 * 이메일·비밀번호와 회원 정보(닉네임·전화번호·알림)를 한 번에 받아 가입한다.
 * "in" = 가입하고 바로 로그인됨, "confirm" = 확인 메일을 보냄, 그 밖의 글자 = 실패해서 보여 줄 말
 */
export async function signUpEmail(email: string, password: string, profile: { nick: string; phone: string; notify: boolean }): Promise<string> {
  if (!supabase) return "서버가 연결되어 있지 않아요"
  sessionStorage.setItem(BACK, window.location.hash)
  joining = true
  try {
    const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: here() } })
    if (error) {
      sessionStorage.removeItem(BACK)
      if (error.code === "user_already_exists") return "이미 가입한 이메일이에요"
      if (error.code === "weak_password") return "비밀번호는 6자 이상으로 정해 주세요"
      return "가입하지 못했어요. 잠시 뒤에 다시 해 주세요"
    }
    if (data.session && data.user) {
      const userId = data.user.id
      if (account.userId !== userId) account = { ready: false, failed: false, userId, email }
      const ok = await saveProfile({ ...profile, email })
      await loadMine(userId)
      // 계정은 만들어졌으므로, 저장이 안 됐으면 이어서 나오는 화면에서 다시 적게 된다
      return ok ? "in" : "가입은 됐는데 정보를 저장하지 못했어요. 한 번 더 적어 주세요"
    }
    // 메일 확인을 켜 둔 경우, 이미 있는 이메일이면 오류 없이 빈 계정이 돌아온다
    if (data.user && data.user.identities?.length === 0) return "이미 가입한 이메일이에요"
    return "confirm"
  } finally {
    joining = false
  }
}

export function signOut() {
  void supabase?.auth.signOut()
}

/** 닉네임·이메일·전화번호를 저장한다. 처음 저장하는 것이 가입이다. */
export async function saveProfile(input: { nick: string; email: string; phone: string; notify: boolean }): Promise<boolean> {
  if (!supabase || !account.userId) return false
  const wear = state.kuo.wear
  // 나중에 문자를 보낼 때 바로 쓸 수 있게 숫자만 남긴다
  const phone = input.phone.replace(/\D/g, "")
  const row: Record<string, unknown> = { id: account.userId, nick: input.nick, email: input.email || null, phone: phone || null, notify: input.notify, wear, favorites: state.favorites }
  // 받겠다고 한 때는 값이 바뀔 때만 새로 적는다
  if (input.notify !== (state.member?.notify ?? false)) row.notify_at = input.notify ? new Date().toISOString() : null
  const { data, error } = await supabase.from("profiles").upsert(row).select("created_at").single()
  if (error) return false
  update((s) => ({
    ...s,
    member: { nick: input.nick, at: Date.parse(data.created_at), email: input.email || undefined, phone: phone || undefined, notify: input.notify },
    kuo: { ...s.kuo, wear },
  }))
  return true
}

const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

export function dayKey(t: number | Date = Date.now()): string {
  const d = new Date(t)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
}

// ───────── 매장 ─────────

function merge(base: Store, edit: StoreEdit | undefined): Store {
  if (!edit) return base
  const { menus, ...rest } = edit
  const filled = Object.fromEntries(Object.entries(rest).filter(([, v]) => v != null && v !== ""))
  return {
    ...base,
    ...filled,
    ...(menus ? { menus, menusAreSample: false } : {}),
  }
}

export function useStores(): Store[] {
  const { edits } = useAppState()
  return STORES.map((s) => merge(s, edits[s.id]))
}

export function useStore(id: string | undefined): Store | undefined {
  return useStores().find((s) => s.id === id)
}

export function saveStoreEdit(storeId: string, edit: StoreEdit) {
  update((s) => ({ ...s, edits: { ...s.edits, [storeId]: edit } }))
  push("save_store_edit", { p_store: storeId, p_data: edit })
}

// ───────── 스탬프 ─────────

/** 매장별 첫 스탬프 */
export function firstStamps(stamps: Stamp[]): Map<string, Stamp> {
  const map = new Map<string, Stamp>()
  for (const s of [...stamps].sort((a, b) => a.at - b.at)) if (!map.has(s.storeId)) map.set(s.storeId, s)
  return map
}

// ───────── 쿠폰 ─────────

/** 가게마다 한 판의 도장 수 */
export const BOARD = 6
/** 가게 판에서 몇 번째 도장에 그 가게 음료 쿠폰 */
export const COLA_AT = 3
/** 한 가게에서 받을 수 있는 도장 수 */
export const STAMPS_PER_STORE = BOARD

/** 가게마다 받은 도장 수 */
export function stampsByStore(stamps: Stamp[]) {
  const count = new Map<string, number>()
  for (const s of stamps) count.set(s.storeId, (count.get(s.storeId) ?? 0) + 1)
  return count
}

/** 도장 합계 = 쿠오 먹이 (가게마다 6개까지만 센다) */
export function stampTotal(stamps: Stamp[]) {
  let total = 0
  for (const n of stampsByStore(stamps).values()) total += Math.min(n, STAMPS_PER_STORE)
  return total
}

/** 그 가게 음료 쿠폰을 쓸 수 있는지. 그 가게 도장 3개, 그 가게에 한 번 (마스터는 쓰기 전이면 늘) */
export function colaReady(storeId: string, stamps: Stamp[], coupons: CouponUse[], master = false) {
  if (coupons.some((c) => c.kind === "cola" && c.storeId === storeId)) return false
  return master || (stampsByStore(stamps).get(storeId) ?? 0) >= COLA_AT
}

/** 테스트 기간: 리뷰(도장) 하나마다 뽑기 티켓 한 장. 끝나면 false (supabase/test-gacha.sql 도 되돌린다) */
export const TICKET_PER_REVIEW = true

/** 남은 뽑기 티켓. 도장 6개를 채운 가게 하나마다 한 장 (테스트 기간엔 도장 하나마다). 마스터는 늘 하나 */
export function ticketsLeft(stamps: Stamp[], coupons: CouponUse[], master = false) {
  if (master) return 1
  const earned = TICKET_PER_REVIEW ? stamps.length : [...stampsByStore(stamps).values()].filter((n) => n >= BOARD).length
  return Math.max(0, earned - coupons.filter((c) => c.kind === "gacha").length)
}

/** 그 가게 음료 쿠폰 쓰기. used = 이번에 씀, already = 이미 씀, not-yet = 도장이 모자람, failed = 서버에 닿지 못함 */
export async function redeemCoupon(storeId: string): Promise<"used" | "already" | "not-yet" | "failed"> {
  if (state.coupons.some((c) => c.kind === "cola" && c.storeId === storeId)) return "already"
  if (!colaReady(storeId, state.stamps, state.coupons, account.master)) return "not-yet"
  const put = () => update((s) => ({ ...s, coupons: [...s.coupons, { storeId, kind: "cola", at: Date.now() }] }))
  if (!supabase) {
    put()
    return "used"
  }
  if (!account.userId) return "failed"
  const { data, error } = await supabase.rpc("use_coupon", { p_store: storeId, p_kind: "cola" })
  if (error) return "failed"
  if (data === "used") put()
  else void loadMine(account.userId)
  return data
}

// 신규 가입 쿠폰 (supabase/welcome-coupon.sql). 가입한 사람은 누구나 한 장, 고른 가게에서 한 번
export const WELCOME_AMOUNT = 2000
/** 쓸 수 있는 마지막 때. 정해지면 적는다 (welcome-coupon.sql 의 until 과 같게). null = 아직 안 정함 */
export const WELCOME_UNTIL: number | null = null

/** 쿠폰함에서 지금 쓸 수 있는 쿠폰 수 (웰컴 쿠폰 + 받았지만 안 쓴 음료 쿠폰) */
export function couponsLeft(stamps: Stamp[], coupons: CouponUse[], master = false) {
  const welcome = !coupons.some((c) => c.kind === "welcome") && !(WELCOME_UNTIL != null && Date.now() > WELCOME_UNTIL) ? 1 : 0
  return welcome + STORES.filter((s) => colaReady(s.id, stamps, coupons, master)).length
}

/** 신규 가입 쿠폰 쓰기. used = 이번에 씀, already = 이미 씀, expired = 기간이 지남, failed = 서버에 닿지 못함 */
export async function redeemWelcome(storeId: string): Promise<"used" | "already" | "expired" | "failed"> {
  if (state.coupons.some((c) => c.kind === "welcome")) return "already"
  if (WELCOME_UNTIL != null && Date.now() > WELCOME_UNTIL) return "expired"
  const put = () => update((s) => ({ ...s, coupons: [...s.coupons, { storeId, kind: "welcome", at: Date.now() }] }))
  if (!supabase) {
    put()
    return "used"
  }
  if (!account.userId) return "failed"
  const { data, error } = await supabase.rpc("use_welcome", { p_store: storeId })
  if (error) return "failed"
  if (data === "used") put()
  else void loadMine(account.userId)
  return data
}

/** 뽑기 티켓 한 장 쓰기. pool(모든 굿즈 id) 중 하나를 고르게 뽑는다. 이미 가진 것이 나오면 꽝. 지금은 모두 같은 확률 */
export async function drawGacha(pool: string[]): Promise<{ result: "used" | "not-yet" | "failed" | "empty"; item?: string }> {
  if (ticketsLeft(state.stamps, state.coupons, account.master) < 1) return { result: "not-yet" }
  if (!pool.length) return { result: "empty" }
  const item = pool[Math.floor(Math.random() * pool.length)]
  const put = () => update((s) => ({ ...s, coupons: [...s.coupons, { storeId: "", kind: "gacha", at: Date.now(), item }] }))
  if (!supabase) {
    put()
    return { result: "used", item }
  }
  if (!account.userId) return { result: "failed" }
  const { data, error } = await supabase.rpc("draw_gacha", { p_item: item })
  if (error) return { result: "failed" }
  if (data === "used") put()
  else void loadMine(account.userId)
  return { result: data, item: data === "used" ? item : undefined }
}

/** 리뷰를 올린 뒤 도장·쿠폰을 서버와 다시 맞춘다 */
export function refreshMine() {
  if (account.userId) void loadMine(account.userId)
}

// ───────── 가입 ─────────

/** 가입 (과잠은 알이 부화할 때 받는다) */
export function joinDreamway(nick: string) {
  if (state.member) return
  update((s) => ({ ...s, member: { nick, at: Date.now() } }))
}

// ───────── 쿠오 키우기 ─────────

/** 가게별로 남은 먹이 수. 도장 하나가 먹이 하나, 쿠오가 먹고 싶다고 해서 받은 것도 하나다. */
export function kuoFoods(stamps: Stamp[], fed: State["kuo"]["fed"], cravings: Craving[] = []): Map<string, number> {
  const left = new Map<string, number>()
  for (const s of [...stamps, ...cravings]) left.set(s.storeId, (left.get(s.storeId) ?? 0) + 1)
  for (const f of fed) left.set(f.storeId, (left.get(f.storeId) ?? 0) - 1)
  return left
}

export function feedKuo(storeId: string) {
  if (!account.master && (kuoFoods(state.stamps, state.kuo.fed, state.cravings).get(storeId) ?? 0) <= 0) return
  update((s) => ({ ...s, kuo: { ...s.kuo, fed: [...s.kuo.fed, { storeId, at: Date.now() }] } }))
  const userId = account.userId
  if (!supabase || !userId) return
  // 화면에는 먼저 반영하고, 서버가 받아 주지 않으면 서버 기록으로 되돌린다
  void supabase.rpc("feed_kuo", { p_store: storeId }).then(({ data, error }) => {
    if (error || data !== true) void loadMine(userId)
  })
}

// ───────── 쿠오가 먹고 싶은 것 ─────────

/** 열리는 시간 (서울, 하루 중 분). 오전 11:30, 오후 5:30부터 한 시간 */
const CRAVE_TIMES = [
  { id: "lunch", label: "점심", from: 690 },
  { id: "dinner", label: "저녁", from: 1050 },
] as const
const CRAVE_MINUTES = 60

/** 지금 열린 칸. 닫혀 있으면 null */
export function cravingSlot(now = Date.now()) {
  // 서울 시간 = UTC+9
  const t = new Date(now + 9 * 3600_000)
  const m = t.getUTCHours() * 60 + t.getUTCMinutes()
  const time = CRAVE_TIMES.find((c) => m >= c.from && m < c.from + CRAVE_MINUTES)
  if (!time) return null
  return { key: `${t.toISOString().slice(0, 10)}-${time.id}`, label: time.label, endsAt: now + (time.from + CRAVE_MINUTES - m) * 60_000 - t.getUTCSeconds() * 1000 }
}

/** 이 사람이 이 칸에 먹고 싶은 메뉴. 사람마다 다르게 고르고, 같은 칸 안에서는 바뀌지 않는다 (사진 있는 메뉴만) */
export function pickCraving(stores: Store[], who: string, slot: string) {
  const menus = stores.flatMap((store) => (store.menusAreSample ? [] : store.menus).filter((m) => m.image).map((menu) => ({ store, menu })))
  if (!menus.length) return null
  let h = 0
  for (const ch of `${who}|${slot}`) h = (Math.imul(h, 31) + ch.charCodeAt(0)) | 0
  return menus[Math.abs(h) % menus.length]
}

/** 확인 누르기: 그 가게 먹이 하나. got = 받음, already = 이미 받음, closed = 시간이 지남, failed = 서버에 닿지 못함 */
export async function claimCraving(slot: string, storeId: string, menu: string): Promise<"got" | "already" | "closed" | "failed"> {
  if (state.cravings.some((c) => c.slot === slot)) return "already"
  const put = () => update((s) => ({ ...s, cravings: [...s.cravings, { slot, storeId, menu, at: Date.now() }] }))
  if (!supabase) {
    put()
    return "got"
  }
  if (!account.userId) return "failed"
  const { data, error } = await supabase.rpc("claim_craving", { p_store: storeId, p_menu: menu })
  if (error) return "failed"
  if (data === "got") put()
  else void loadMine(account.userId)
  return data
}

/** 마스터 계정만: 먹이 기록을 최근 것부터 지워 keep개만 남긴다 (레벨 내리기 시연용) */
export function shrinkKuo(keep: number) {
  if (!account.master || keep >= state.kuo.fed.length) return
  update((s) => ({ ...s, kuo: { ...s.kuo, fed: s.kuo.fed.slice(0, keep) } }))
  const userId = account.userId
  if (!supabase || !userId) return
  void supabase.rpc("kuo_shrink", { p_keep: keep }).then(({ data, error }) => {
    if (error || data !== true) void loadMine(userId)
  })
}

export function wearKuo(slot: keyof KuoWear, itemId: string | null) {
  update((s) => ({ ...s, kuo: { ...s.kuo, wear: { ...s.kuo.wear, [slot]: itemId ?? undefined } } }))
  pushProfile({ wear: state.kuo.wear })
}

/** 쿠오 이름 짓기. 꾸미기 기록(wear)에 같이 저장한다. 빈 값이면 이름을 지운다 */
export function nameKuo(name: string) {
  const clean = name.trim().slice(0, 10) || undefined
  update((s) => ({ ...s, kuo: { ...s.kuo, wear: { ...s.kuo.wear, name: clean } } }))
  pushProfile({ wear: state.kuo.wear })
}

/** 리뷰를 쓰거나 지웠을 때 내가 리뷰를 쓴 가게 목록을 고친다 */
export function setReviewed(storeId: string, on: boolean) {
  update((s) => {
    const rest = s.reviewed.filter((id) => id !== storeId)
    return { ...s, reviewed: on ? [...rest, storeId] : rest }
  })
}

// ───────── 모두가 같이 보는 것: 소식, 오늘의 영업 상태, 사장님이 고친 가게 정보 ─────────

/** 서버에서 다시 불러와 화면에 쓰는 값을 바꾼다. 로그인하지 않아도 볼 수 있다. */
async function loadShared() {
  if (!supabase) return
  const [posts, status, edits] = await Promise.all([
    supabase.from("posts").select("id, store_id, body, at").order("at", { ascending: false }).limit(200),
    supabase.from("store_status").select("store_id, kind, day"),
    supabase.from("store_edits").select("store_id, data"),
  ])
  if (posts.error || status.error || edits.error) return
  update((s) => ({
    ...s,
    posts: posts.data.map((p) => ({ id: String(p.id), storeId: p.store_id ?? undefined, at: Date.parse(p.at), body: p.body })),
    status: Object.fromEntries(status.data.map((x) => [x.store_id, { kind: x.kind as StatusKind, day: x.day }])),
    edits: Object.fromEntries(edits.data.map((x) => [x.store_id, x.data as StoreEdit])),
  }))
}

if (supabase) {
  void loadShared()
  // 다른 탭이나 앱을 보다가 돌아오면 다시 불러온다 (1분에 한 번까지)
  let last = Date.now()
  document.addEventListener("visibilitychange", () => {
    if (document.hidden || Date.now() - last < 60_000) return
    last = Date.now()
    void loadShared()
  })
}

/** 사장님·운영진이 바꾼 것을 서버에 보낸다. 화면에는 먼저 반영해 두고, 끝나면 서버 값으로 다시 맞춘다 (서버가 받아 주지 않았으면 되돌아간다). */
function push(fn: string, args: Record<string, unknown>) {
  if (!supabase) return
  void supabase.rpc(fn, args).then(({ error }) => {
    if (error) console.warn("서버에 저장하지 못했습니다", fn, error.message)
    void loadShared()
  })
}

// ───────── 사장님이 쓰는 것 ─────────

export function setStatus(storeId: string, kind: StatusKind | null) {
  update((s) => {
    const status = { ...s.status }
    if (kind) status[storeId] = { kind, day: dayKey() }
    else delete status[storeId]
    return { ...s, status }
  })
  push("set_status", { p_store: storeId, p_kind: kind })
}

export function todayStatus(status: State["status"], storeId: string): StatusKind | undefined {
  const st = status[storeId]
  return st && st.day === dayKey() ? st.kind : undefined
}

export function addPost(body: string, storeId?: string) {
  update((s) => ({ ...s, posts: [{ id: newId(), storeId, at: Date.now(), body }, ...s.posts] }))
  push("add_post", { p_store: storeId ?? null, p_body: body })
}

export function removePost(id: string) {
  update((s) => ({ ...s, posts: s.posts.filter((p) => p.id !== id) }))
  // 서버에 올라간 소식의 id는 숫자다
  if (/^[0-9]+$/.test(id)) push("remove_post", { p_id: Number(id) })
}

// ───────── 학생의 관심 기록 ─────────

export function logInterest(storeId: string, kind: Interest["kind"]) {
  update((s) => ({ ...s, interest: [...s.interest, { storeId, kind, at: Date.now() }] }))
  // 운영진이 전체 숫자를 볼 수 있게 서버에도 남긴다. 누가 했는지는 보내지 않는다
  void supabase?.rpc("log_interest", { p_store: storeId, p_kind: kind }).then(() => {})
}

// ───────── 관심 매장 ─────────

export function toggleFavorite(storeId: string) {
  update((s) => ({
    ...s,
    favorites: s.favorites.includes(storeId) ? s.favorites.filter((id) => id !== storeId) : [...s.favorites, storeId],
  }))
  pushProfile({ favorites: state.favorites })
}

// ───────── 학생이 사장님께만 남기는 한마디 ─────────

export function addFeedback(storeId: string, body: string) {
  update((s) => ({ ...s, feedback: [{ id: newId(), storeId, at: Date.now(), body }, ...s.feedback] }))
  void supabase?.rpc("send_feedback", { p_store: storeId, p_body: body }).then(() => {})
}

// ───────── 문제 정의 보드 ─────────

export function addFinding(f: Omit<Finding, "id">) {
  update((s) => ({ ...s, findings: [...s.findings, { ...f, id: newId() }] }))
}

export function setFindingState(id: string, next: FindingState) {
  update((s) => ({ ...s, findings: s.findings.map((f) => (f.id === id ? { ...f, state: next } : f)) }))
}

export function removeFinding(id: string) {
  update((s) => ({ ...s, findings: s.findings.filter((f) => f.id !== id) }))
}

export function resetAll() {
  update(() => SEED)
}
