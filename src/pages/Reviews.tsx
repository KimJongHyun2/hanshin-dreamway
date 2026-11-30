import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react"
import { Link } from "react-router-dom"

import { REVIEW_ACCEPT, REVIEW_LIMITS, checkFiles, useReviews, type Media } from "@/lib/reviews"
import { useAccount, useAppState } from "@/lib/state"
import { Btn, btn, cx, dateOnly, fieldClass, toast } from "@/ui"

// ───────── 가게 리뷰 ─────────
// 가게 화면(폰, 넓은 화면)에 같이 들어가는 리뷰 칸. 보는 것(목록)이 먼저이고, 쓰는 자리는 평소에 접혀 있다.
// 위에는 지금 필요한 것 하나만 보여 준다: 로그인 안내 → 도장 안내 → "리뷰 쓰기" 버튼. 버튼을 누르면 쓰는 자리가 열린다.
// 내가 쓴 리뷰는 목록의 내 글에서 "고치기"·"지우기"로 다룬다.
// 글과 함께 사진·동영상을 붙일 수 있다. 안내 문구와 조건은 교수님 웹의 것과 같다.
// 공개 닉네임은 가입할 때 닉네임이 먼저 채워져 있고, 리뷰마다 다른 이름으로 바꿔 쓸 수 있다.

const thumb = "size-[72px] shrink-0 rounded-xl bg-wash object-cover"

export function Reviews({ storeId }: { storeId: string }) {
  const account = useAccount()
  const { member, stamps } = useAppState()
  const { reviews, mine, failed, reload, save, remove } = useReviews(storeId)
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
    setNick(mine?.nick ?? member?.nick ?? "")
    setBody(mine?.body ?? "")
    setKeep(mine?.media ?? [])
    setFiles([])
  }
  // 가게가 바뀌거나 내 리뷰가 바뀌면(올리거나 고치거나 지운 뒤) 쓰는 자리를 닫고 처음 상태로 돌린다
  useEffect(() => {
    reset()
    setOpen(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mine, storeId, member?.nick])

  // 새로 고른 파일을 올리기 전에 미리 보여 준다
  const previews = useMemo(() => files.map((file) => ({ file, url: URL.createObjectURL(file), video: file.type.startsWith("video/") })), [files])
  useEffect(() => () => previews.forEach((p) => URL.revokeObjectURL(p.url)), [previews])

  const signedUp = account.userId != null && member != null
  const stamped = stamps.some((s) => s.storeId === storeId)
  const same = mine != null && nick.trim() === mine.nick && body.trim() === mine.body && files.length === 0 && keep.length === mine.media.length

  const pick = (e: ChangeEvent<HTMLInputElement>) => {
    const all = [...files, ...Array.from(e.target.files ?? [])]
    e.target.value = ""
    const problem = checkFiles(all, keep.length)
    if (problem) toast(problem)
    else setFiles(all)
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!nick.trim() || !body.trim()) return
    setBusy(true)
    const result = await save(nick.trim(), body.trim(), keep, files)
    setBusy(false)
    toast(
      result === "saved"
        ? mine
          ? "리뷰를 고쳤어요"
          : "리뷰를 올렸어요"
        : result === "no-stamp"
          ? "이 가게에서 도장을 받은 뒤에 쓸 수 있어요"
          : result === "no-profile"
            ? "가입을 마친 뒤에 쓸 수 있어요"
            : result === "bad-media"
              ? "첨부한 파일을 다시 확인해 주세요"
              : "리뷰를 올리지 못했어요. 잠시 뒤에 다시 해 주세요",
    )
  }

  const erase = async () => {
    if (!window.confirm("내 리뷰를 지울까요?")) return
    setBusy(true)
    const ok = await remove()
    setBusy(false)
    toast(ok ? "리뷰를 지웠어요" : "지우지 못했어요. 잠시 뒤에 다시 해 주세요")
  }

  const drop = "absolute -top-1.5 -right-1.5 grid size-6 place-items-center rounded-full bg-ink text-[13px] leading-none font-bold text-white"

  return (
    <div>
      {!signedUp ? (
        <div className="flex items-center justify-between gap-3 rounded-3xl bg-card p-5">
          <p className="text-[15px] text-ink2">로그인하고 도장을 받으면 리뷰를 쓸 수 있어요</p>
          <Link to="/s/me" className={btn("line", "sm")}>
            로그인
          </Link>
        </div>
      ) : !stamped ? (
        <p className="rounded-3xl bg-card p-5 text-[15px] text-ink2">이 가게에서 도장을 받으면 리뷰를 쓸 수 있어요</p>
      ) : !open ? (
        // 이미 쓴 사람에게는 아무것도 띄우지 않는다. 목록의 내 글에 고치기·지우기가 있다
        !mine && (
          <div className="flex items-center justify-between gap-3 rounded-3xl bg-card p-5">
            <p className="text-[15px] text-ink2">도장을 받은 가게예요. 리뷰를 쓸 수 있어요</p>
            <Btn tone="leaf" size="sm" onClick={() => setOpen(true)}>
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
            {mine ? "내 리뷰 고치기" : "먹어 본 후기"}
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
          <p className="mt-1 px-1 text-right text-[13px] text-ink3 tabular-nums">
            {body.length.toLocaleString("ko-KR")} / {REVIEW_LIMITS.body.toLocaleString("ko-KR")}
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
            사진·동영상 합계 {REVIEW_LIMITS.files}개 · 사진 {REVIEW_LIMITS.imageMb}MB / 동영상 {REVIEW_LIMITS.videoMb}MB · 전체 {REVIEW_LIMITS.totalMb}MB 이내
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
                  reset()
                  setOpen(false)
                }}
              >
                취소
              </Btn>
              <Btn type="submit" tone="leaf" size="sm" disabled={busy || !nick.trim() || !body.trim() || same}>
                {busy ? "올리는 중" : mine ? "고치기" : "리뷰 등록"}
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
        ) : reviews.length === 0 ? (
          <p className="px-1 py-3 text-[15px] text-ink3">아직 리뷰가 없어요</p>
        ) : (
          <ul className="divide-y divide-line rounded-3xl bg-card px-5">
            {reviews.map((r) => (
              <li key={r.id} className="py-4">
                <p className="flex items-baseline gap-2 text-[14px]">
                  <span className="min-w-0 truncate font-semibold">{r.nick}</span>
                  {r.mine && <span className="shrink-0 rounded-md bg-leaf-soft px-1.5 py-0.5 text-[12px] font-semibold text-leaf-deep">내 리뷰</span>}
                  <span className="ml-auto shrink-0 text-[13px] text-ink3">{dateOnly.format(r.at)}</span>
                </p>
                <p className="mt-1.5 text-[16px] leading-relaxed break-words whitespace-pre-line">{r.body}</p>
                {r.media.length > 0 && (
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {r.media.map((m) => (
                      <li key={m.path}>
                        {m.kind === "video" ? (
                          <video src={m.url} controls preload="metadata" className="h-40 max-w-full rounded-xl bg-wash" />
                        ) : (
                          <a href={m.url} target="_blank" rel="noreferrer">
                            <img src={m.url} alt={`${r.nick} 님이 올린 사진`} loading="lazy" className="size-28 rounded-xl bg-wash object-cover" />
                          </a>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
                {r.mine && !open && (
                  <div className="mt-3 flex justify-end gap-2">
                    <Btn tone="line" size="sm" disabled={busy} onClick={() => setOpen(true)}>
                      고치기
                    </Btn>
                    <Btn tone="line" size="sm" disabled={busy} onClick={erase}>
                      지우기
                    </Btn>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
