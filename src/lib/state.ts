// 앱의 모든 기록은 이 기기(브라우저)에만 저장됩니다. 서버가 없습니다.
// 그래서 학생·사장님·운영팀 화면이 같은 기기 안에서만 서로 이어집니다.
// 서버를 붙일 때는 이 파일의 read/write만 바꾸면 됩니다.

import { useSyncExternalStore } from "react"

import { STORES, type MenuItem, type Store } from "@/data/stores"

export type Role = "student" | "owner" | "admin"
export type Stamp = { storeId: string; at: number }
export type StatusKind = "open" | "closed" | "soldout"
export type Post = { id: string; storeId?: string; at: number; body: string }
export type Feedback = { id: string; storeId: string; at: number; body: string }
export type Interest = { storeId: string; kind: "view" | "map"; at: number }
export type FindingState = "hypothesis" | "confirmed" | "rejected"
export type Finding = { id: string; storeId?: string; text: string; source: string; state: FindingState }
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
}

const KEY = "dreamway:v2"

const seedTime = new Date("2026-11-17T09:00:00").getTime()

// 문제 정의 보드는 빈 상태로 시작한다. 가설과 인터뷰 내용은 코드에 적지 않고 운영팀이 화면에서 직접 적는다.
const SEED: State = {
  stamps: [],
  edits: {},
  status: {},
  feedback: [],
  interest: [],
  posts: [
    {
      id: "seed-open",
      at: seedTime,
      body: "한신꿈길을 만들고 있어요. 영업시간과 메뉴는 매장을 직접 찾아가 확인한 뒤에 채웁니다.",
    },
  ],
  findings: [],
}

function read(): State {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return SEED
    return { ...SEED, ...(JSON.parse(raw) as Partial<State>) }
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
}

// ───────── 스탬프 ─────────

export type StampResult = "added" | "already-today" | "completed"

/** 한 매장에서 하루에 한 번만 쌓입니다. */
export function addStamp(storeId: string): StampResult {
  const today = dayKey()
  if (state.stamps.some((x) => x.storeId === storeId && dayKey(x.at) === today)) return "already-today"
  const before = new Set(state.stamps.map((x) => x.storeId))
  update((s) => ({ ...s, stamps: [...s.stamps, { storeId, at: Date.now() }] }))
  return !before.has(storeId) && before.size === STORES.length - 1 ? "completed" : "added"
}

export function findStoreByCode(code: string): Store | undefined {
  const c = code.trim().toUpperCase()
  return c ? STORES.find((s) => s.stampCode === c) : undefined
}

/** 매장별 첫 스탬프 */
export function firstStamps(stamps: Stamp[]): Map<string, Stamp> {
  const map = new Map<string, Stamp>()
  for (const s of [...stamps].sort((a, b) => a.at - b.at)) if (!map.has(s.storeId)) map.set(s.storeId, s)
  return map
}

// ───────── 사장님이 쓰는 것 ─────────

export function setStatus(storeId: string, kind: StatusKind | null) {
  update((s) => {
    const status = { ...s.status }
    if (kind) status[storeId] = { kind, day: dayKey() }
    else delete status[storeId]
    return { ...s, status }
  })
}

export function todayStatus(status: State["status"], storeId: string): StatusKind | undefined {
  const st = status[storeId]
  return st && st.day === dayKey() ? st.kind : undefined
}

export function addPost(body: string, storeId?: string) {
  update((s) => ({ ...s, posts: [{ id: newId(), storeId, at: Date.now(), body }, ...s.posts] }))
}

export function removePost(id: string) {
  update((s) => ({ ...s, posts: s.posts.filter((p) => p.id !== id) }))
}

// ───────── 학생의 관심 기록 ─────────

export function logInterest(storeId: string, kind: Interest["kind"]) {
  update((s) => ({ ...s, interest: [...s.interest, { storeId, kind, at: Date.now() }] }))
}

// ───────── 학생이 사장님께만 남기는 한마디 ─────────

export function addFeedback(storeId: string, body: string) {
  update((s) => ({ ...s, feedback: [{ id: newId(), storeId, at: Date.now(), body }, ...s.feedback] }))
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
