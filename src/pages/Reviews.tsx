import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react"
import { Link } from "react-router-dom"

import { REVIEW_ACCEPT, REVIEW_LIMITS, bodyLength, checkFiles, useReviews, type Media, type Review } from "@/lib/reviews"
import { STAMPS_PER_STORE, useAccount, useAppState } from "@/lib/state"
import { Btn, btn, cx, dateOnly, fieldClass, toast } from "@/ui"

// ───────── 가게 리뷰 ─────────
// 가게 화면(폰, 넓은 화면)에 같이 들어가는 리뷰 칸. 보는 것(목록)이 먼저이고, 쓰는 자리는 평소에 접혀 있다.
// 위에는 지금 필요한 것 하나만 보여 준다: 로그인 안내 → "리뷰 쓰기" 버튼. 버튼을 누르면 쓰는 자리가 열린다.
// 먹을 때마다(같은 가게 하루 한 번) 새 리뷰를 쓰고, 새 리뷰마다 도장이 찍힌다. 내가 쓴 리뷰는 목록의 내 글에서 "고치기"·"지우기"로 다룬다.
// 글과 함께 사진·동영상을 붙일 수 있다. 안내 문구와 조건은 교수님 웹의 것과 같다.
// 공개 닉네임은 가입할 때 닉네임이 먼저 채워져 있고, 리뷰마다 다른 이름으로 바꿔 쓸 수 있다.

const thumb = "size-[72px] shrink-0 rounded-xl bg-wash object-cover"

// 리뷰 개수를 가게 이름 밑·탭에도 보여 주려고, 리뷰는 가게 화면에서 한 번 불러와 넘겨 받는다
export function Reviews({ storeId, data }: { storeId: string; data: ReturnType<typeof useReviews> }) {
  const account = useAccount()
  const { member, stamps } = useAppState()
  const { reviews, today, failed, why, reload, save, remove, like } = data
  /** 고치는 중인 내 리뷰. null이면 새로 쓰기 */
  const [target, setTarget] = useState<Review | null>(null)
  const [nick, setNick] = useState("")
  const [body, setBody] = useState("")
  /** 이미 올라가 있는 첨부 가운데 남길 것 */
  const [keep, setKeep] = useState<Media[]>([])
  /** 새로 올릴 파일 */
  const [files, setFiles] = useState<File[]>([])
  const [busy, setBusy] = useState(false)
  /** 쓰는 자리가 열려 있는지 */
  const [open, setOpen] = useState(false)
  const picker = useRef<HTMLInputElement>(null)

  // 쓰는 자리를 처음 상태로: 내가 쓴 리뷰가 있으면 그 글과 첨부, 없으면 빈 칸
  const reset = () => {
    setNick(target?.nick ?? member?.nick ?? "")
    setBody(target?.body ?? "")
    setKeep(target?.media ?? [])
    setFiles([])
  }
  // 가게가 바뀌거나 내 리뷰가 바뀌면(올리거나 고치거나 지운 뒤) 쓰는 자리를 닫고 처음 상태로 돌린다
  useEffect(() => {
    setTarget(null)
    setOpen(false)
  }, [reviews, storeId])
  // 쓰는 자리를 열 때마다 새로 쓰기면 빈 칸, 고치기면 그 글로 채운다
  useEffect(() => {
    reset()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, target, member?.nick])

  // 새로 고른 파일을 올리기 전에 미리 보여 준다
  const previews = useMemo(() => files.map((file) => ({ file, url: URL.createObjectURL(file), video: file.type.startsWith("video/") })), [files])
  useEffect(() => () => previews.forEach((p) => URL.revokeObjectURL(p.url)), [previews])

  const signedUp = account.userId != null && member != null
  const stampsHere = stamps.filter((s) => s.storeId === storeId).length
  const same = target != null && nick.trim() === target.nick && body.trim() === target.body && files.length === 0 && keep.length === target.media.length
  const counted = bodyLength(body)
  const short = counted < REVIEW_LIMITS.bodyMin

  const pick = (e: ChangeEvent<HTMLInputElement>) => {
    const all = [...files, ...Array.from(e.target.files ?? [])]
    e.target.value = ""
    const problem = checkFiles(all, keep.length)
    if (problem) toast(problem)
    else setFiles(all)
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!nick.trim() || short) return
    setBusy(true)
    const result = await save(nick.trim(), body.trim(), keep, files, target ?? undefined)
    setBusy(false)
    toast(
      result === "saved"
        ? target
          ? "리뷰를 고쳤어요"
          : stampsHere >= STAMPS_PER_STORE
            ? "리뷰를 올렸어요"
            : "리뷰를 올리고 도장을 받았어요. 쿠오 먹이가 생겼어요"
        : result === "today-done"
          ? "이 가게 리뷰는 하루에 한 번 쓸 수 있어요"
          : result === "no-profile"
            ? "가입을 마친 뒤에 쓸 수 있어요"
            : result === "bad-heic"
              ? "이 브라우저에서는 HEIC 사진을 올릴 수 없어요. JPG로 바꿔 올려 주세요"
              : result === "bad-media"
              ? "첨부한 파일을 다시 확인해 주세요"
              : result === "bad-body"
                ? `후기는 공백 빼고 ${REVIEW_LIMITS.bodyMin}자 이상 써 주세요`
                : `리뷰를 올리지 못했어요. 잠시 뒤에 다시 해 주세요${why ? ` (${why})` : ""}`,
    )
  }

  const erase = async (r: Review) => {
    if (!window.confirm("이 리뷰를 지울까요? 받은 도장은 그대로예요.")) return
    setBusy(true)
    const ok = await remove(r)
    setBusy(false)
    toast(ok ? "리뷰를 지웠어요" : "지우지 못했어요. 잠시 뒤에 다시 해 주세요")
  }

  const tapLike = async (r: Review) => {
    const result = await like(r)
    if (result === "login") toast("로그인한 뒤에 누를 수 있어요")
    else if (result === "failed") toast("좋아요를 누르지 못했어요. 잠시 뒤에 다시 해 주세요")
  }

  const drop = "absolute -top-1.5 -right-1.5 grid size-6 place-items-center rounded-full bg-ink text-[13px] leading-none font-bold text-white"

  return (
    <div>
      {!signedUp ? (
        <div className="flex items-center justify-between gap-3 rounded-3xl bg-card p-5">
          <p className="text-[15px] text-ink2">로그인하면 리뷰를 쓰고 도장을 받을 수 있어요</p>
          <Link to="/s/me" className={btn("line", "sm")}>
            로그인
          </Link>
        </div>
      ) : !open ? (
        // 오늘 이미 썼으면 안내만. 쓴 글은 목록의 내 글에서 고치기·지우기
        today ? (
          <p className="rounded-3xl bg-card p-5 text-[15px] text-ink2">오늘은 이 가게 리뷰를 썼어요. 다음에 또 먹으러 오면 또 쓸 수 있어요</p>
        ) : (
          <div className="flex items-center justify-between gap-3 rounded-3xl bg-card p-5">
            <p className="text-[15px] text-ink2">
              {stampsHere >= STAMPS_PER_STORE ? `이 가게 도장 ${STAMPS_PER_STORE}개를 다 모았어요` : `먹고 리뷰를 쓰면 도장이 찍혀요 · ${stampsHere} / ${STAMPS_PER_STORE}`}
            </p>
            <Btn tone="leaf" size="sm" className="shrink-0" onClick={() => { setTarget(null); setOpen(true) }}>
              리뷰 쓰기
            </Btn>
          </div>
        )
      ) : (
        <form onSubmit={submit} className="rounded-3xl bg-card p-5">
          <label htmlFor="review-nick" className="mb-1.5 block px-1 text-[13px] font-semibold text-ink2">
            공개 닉네임
          </label>
          <input id="review-nick" value={nick} onChange={(e) => setNick(e.target.value)} maxLength={REVIEW_LIMITS.nick} autoComplete="off" className={cx(fieldClass, "max-w-60")} />
          <label htmlFor="review-body" className="mt-4 mb-1.5 block px-1 text-[13px] font-semibold text-ink2">
            {target ? "내 리뷰 고치기" : "먹어 본 후기"}
          </label>
          <textarea
            id="review-body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={4}
            maxLength={REVIEW_LIMITS.body}
            placeholder="어떤 메뉴를 드셨나요? 맛과 방문 경험을 자유롭게 적어 주세요."
            className={fieldClass}
          />
          <p className="mt-1 flex justify-between gap-3 px-1 text-[13px] text-ink3 tabular-nums">
            <span className={cx(short && body.trim() && "text-seal")}>
              {short ? `공백 빼고 ${REVIEW_LIMITS.bodyMin}자 이상 · 지금 ${counted}자` : `공백 빼고 ${counted}자`}
            </span>
            <span>
              {body.length.toLocaleString("ko-KR")} / {REVIEW_LIMITS.body.toLocaleString("ko-KR")}
            </span>
          </p>

          {(keep.length > 0 || previews.length > 0) && (
            <ul className="mt-3 flex flex-wrap gap-3">
              {keep.map((m) => (
                <li key={m.path} className="relative">
                  {m.kind === "video" ? <video src={m.url} muted preload="metadata" className={thumb} /> : <img src={m.url} alt="" className={thumb} />}
                  <button type="button" aria-label="첨부 빼기" onClick={() => setKeep(keep.filter((k) => k.path !== m.path))} className={drop}>
                    ×
                  </button>
                </li>
              ))}
              {previews.map((p) => (
                <li key={p.url} className="relative">
                  {p.video ? <video src={p.url} muted preload="metadata" className={thumb} /> : <img src={p.url} alt="" className={thumb} />}
                  <button type="button" aria-label="첨부 빼기" onClick={() => setFiles(files.filter((f) => f !== p.file))} className={drop}>
                    ×
                  </button>
                </li>
              ))}
            </ul>
          )}

          <p className="mt-3 px-1 text-[13px] leading-relaxed text-ink3">
            사진·동영상 합계 {REVIEW_LIMITS.files}개 · 하나에 {REVIEW_LIMITS.videoMb}MB 이내
            <br />
            사진 JPG·PNG·WebP / 동영상 MP4·MOV·WebM
          </p>
          <p className="mt-2 px-1 text-[13px] leading-relaxed text-ink3">닉네임과 후기는 공개됩니다. 직접 촬영한 파일을 올리고 다른 사람의 개인정보는 가려 주세요.</p>

          <input ref={picker} type="file" accept={REVIEW_ACCEPT} multiple hidden onChange={pick} />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <Btn tone="line" size="sm" disabled={busy || keep.length + files.length >= REVIEW_LIMITS.files} onClick={() => picker.current?.click()}>
              사진·동영상 첨부
            </Btn>
            <span className="flex gap-2">
              <Btn
                tone="line"
                size="sm"
                disabled={busy}
                onClick={() => {
                  setTarget(null)
                  setOpen(false)
                }}
              >
                취소
              </Btn>
              <Btn type="submit" tone="leaf" size="sm" disabled={busy || !nick.trim() || short || same}>
                {busy ? "올리는 중" : target ? "고치기" : "리뷰 등록"}
              </Btn>
            </span>
          </div>
        </form>
      )}

      <div className="mt-3">
        {failed ? (
          <div className="rounded-3xl bg-card p-5">
            <p className="text-[15px] text-ink2">리뷰를 불러오지 못했어요.</p>
            <Btn tone="line" size="sm" className="mt-3" onClick={reload}>
              다시 불러오기
            </Btn>
          </div>
        ) : reviews == null ? (
          <p className="px-1 py-3 text-[15px] text-ink3">불러오는 중이에요</p>
        ) : (
          <ReviewList reviews={shown(reviews)} sample busy={busy} editing={open} onEdit={(r) => { setTarget(r); setOpen(true) }} onErase={erase} onLike={tapLike} />
        )}
      </div>
    </div>
  )
}

// ───────── 예시 리뷰 (느낌 보기용) ─────────
// 느낌을 보려고 진짜 리뷰 아래에 늘 붙여 보여 준다. 실제 서비스 전에 지운다.
const img = (name: string): Media => ({ path: `sample-${name}`, kind: "image", url: `/images/menus/jjimdak/${name}.webp` })
const DAY = 86_400_000
const SAMPLE: Review[] = [
  { id: -1, nick: "예시 리뷰 1", body: "예시 글입니다. 사진이 여러 장일 때 옆으로 넘겨 보는 모습을 확인하려고 넣었어요.", media: [img("cheese-boneless"), img("andong-boneless"), img("andong-bone"), img("gochujang-bone"), img("cheese-tteok")], at: Date.now() - 2 * DAY, mine: false, likes: 0, liked: false },
  { id: -2, nick: "예시 리뷰 2", body: "예시 글입니다. 사진 한 장짜리 리뷰는 이렇게 보여요.", media: [img("rice-tteok")], at: Date.now() - 9 * DAY, mine: false, likes: 0, liked: false },
  { id: -3, nick: "예시 리뷰 3", body: "예시 글입니다. 사진 없이 글만 있는 리뷰예요.", media: [], at: Date.now() - 20 * DAY, mine: false, likes: 0, liked: false },
]
// 예시 키워드 막대. 실제로 쓰려면 리뷰 쓸 때 고르는 단계와 DB 칸이 필요하다
const SAMPLE_KEYWORDS: [string, string, number][] = [
  ["😋", "음식이 맛있어요", 27],
  ["💗", "친절해요", 5],
  ["🍚", "양이 많아요", 4],
  ["👥", "단체모임 하기 좋아요", 4],
  ["💰", "가성비가 좋아요", 2],
]
const shown = (reviews: Review[]) => [...reviews, ...SAMPLE]

function ReviewList({ reviews, sample, busy, editing, onEdit, onErase, onLike }: { reviews: Review[]; sample: boolean; busy: boolean; editing: boolean; onEdit: (r: Review) => void; onErase: (r: Review) => void; onLike: (r: Review) => void }) {
  const photos = reviews.flatMap((r) => r.media)
  return (
    <div className="rounded-3xl bg-card">
      {sample && <p className="px-5 pt-4 text-[13px] font-semibold text-leaf-deep">예시 리뷰 3개를 함께 보여 주고 있어요 (느낌 보기용)</p>}
      {sample && <Keywords />}
      {photos.length > 0 && (
        <div className="border-b border-line py-5">
          <p className="px-5 text-[17px] font-bold">사진·영상 리뷰</p>
          <ul className="mt-3 flex snap-x gap-2 overflow-x-auto px-5 pb-1">
            {photos.map((m) => (
              <li key={m.path} className="aspect-[4/5] w-36 shrink-0 snap-start overflow-hidden rounded-2xl bg-wash">
                <MediaView m={m} />
              </li>
            ))}
          </ul>
        </div>
      )}
      <ul className="divide-y divide-line">
        {reviews.map((r) => (
          <li key={r.id} className="py-5">
            <div className="flex items-center gap-3 px-5">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-leaf-soft text-[15px] font-bold text-leaf-deep">{r.nick.slice(0, 1)}</span>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2">
                  <span className="min-w-0 truncate text-[15px] font-bold">{r.nick}</span>
                  {r.mine && <span className="shrink-0 rounded-md bg-leaf-soft px-1.5 py-0.5 text-[12px] font-semibold text-leaf-deep">내 리뷰</span>}
                </p>
                <p className="text-[13px] text-ink3">{dateOnly.format(r.at)}</p>
              </div>
            </div>
            {r.media.length > 0 && (
              <ul className="mt-3 flex snap-x snap-mandatory gap-2 overflow-x-auto px-5 pb-1">
                {r.media.map((m) => (
                  <li key={m.path} className={cx("aspect-[4/3] shrink-0 snap-start overflow-hidden rounded-2xl bg-wash", r.media.length === 1 ? "w-full max-w-md" : "w-[82%] max-w-md")}>
                    <MediaView m={m} />
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-3 px-5 text-[16px] leading-relaxed break-words whitespace-pre-line">{r.body}</p>
            <div className="mt-3 flex items-center gap-2 px-5">
              {/* 예시 리뷰와 내 리뷰는 누를 수 없다 */}
              <button
                type="button"
                disabled={r.mine || r.id < 0}
                aria-pressed={r.liked}
                onClick={() => onLike(r)}
                className={cx("flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-[14px] font-semibold tabular-nums disabled:opacity-60", r.liked ? "border-leaf bg-leaf-soft text-leaf-deep" : "border-line text-ink2")}
              >
                <span aria-hidden>{r.liked ? "♥" : "♡"}</span>
                좋아요{r.likes > 0 && ` ${r.likes.toLocaleString("ko-KR")}`}
              </button>
              {r.mine && !editing && (
                <div className="ml-auto flex gap-2">
                  <Btn tone="line" size="sm" disabled={busy} onClick={() => onEdit(r)}>
                    고치기
                  </Btn>
                  <Btn tone="line" size="sm" disabled={busy} onClick={() => onErase(r)}>
                    지우기
                  </Btn>
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Keywords() {
  const top = SAMPLE_KEYWORDS[0][2]
  return (
    <div className="border-b border-line px-5 py-5">
      <p className="text-[17px] font-bold">이런 점이 좋았어요</p>
      <ul className="mt-3 space-y-2">
        {SAMPLE_KEYWORDS.map(([icon, label, n]) => (
          <li key={label} className="relative overflow-hidden rounded-xl bg-wash">
            <span className="absolute inset-y-0 left-0 bg-leaf-soft" style={{ width: `${(n / top) * 100}%` }} />
            <span className="relative flex items-center gap-2.5 px-4 py-3 text-[15px] font-semibold">
              <span aria-hidden>{icon}</span>
              <span className="min-w-0 flex-1 truncate">"{label}"</span>
              <span className="shrink-0 text-leaf-deep tabular-nums">{n}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function MediaView({ m }: { m: Media }) {
  return m.kind === "video" ? (
    <video src={m.url} controls preload="metadata" className="size-full object-cover" />
  ) : (
    <a href={m.url} target="_blank" rel="noreferrer" className="block size-full">
      <img src={m.url} alt="리뷰 사진" loading="lazy" className="size-full object-cover" />
    </a>
  )
}

// 사진 탭. 리뷰에 올라온 사진·동영상을 2칸으로 모아 보여 준다. 올린 사람 이름은 얹지 않는다
export function ReviewPhotos({ reviews }: { reviews: Review[] | null }) {
  if (reviews == null) return <p className="px-1 py-3 text-[15px] text-ink3">불러오는 중이에요</p>
  const media = shown(reviews).flatMap((r) => r.media)
  return (
    <>
      <p className="mb-3 px-1 text-[13px] text-ink3">
        예시 사진을 함께 보여 주고 있어요 (느낌 보기용)
      </p>
      <ul className="grid grid-cols-2 gap-2 lg:grid-cols-3">
        {media.map((m) => (
          <li key={m.path} className="aspect-[4/3] overflow-hidden rounded-2xl bg-wash">
            <MediaView m={m} />
          </li>
        ))}
      </ul>
    </>
  )
}

/** 탭·가게 이름 밑에 붙이는 리뷰 개수. 아직 못 불러왔으면 빈 글자 */
export const reviewCount = (reviews: Review[] | null) => (reviews ? reviews.length.toLocaleString("ko-KR") : "")
