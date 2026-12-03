// 가게 리뷰. 서버(Supabase)에만 있고 기기에는 저장하지 않는다. 테이블과 함수는 supabase/reviews*.sql.
// 리뷰는 모두에게 보이고, 회원은 먹을 때마다(같은 가게 하루 한 번) 새 리뷰를 쓰고, 새 리뷰마다 그 가게 도장이 찍힌다 (가게마다 6개까지).
// 사진·동영상은 Supabase Storage(review-media)에 올리고 리뷰에는 경로만 적는다.

import { useEffect, useState } from "react"

import { refreshMine, setReviewed, useAccount } from "@/lib/state"
import { supabase } from "@/lib/supabase"

const BUCKET = "review-media"

// 글은 공백 빼고 bodyMin자 이상, 전체 body자 이하 (서버도 같은 값으로 막는다: reviews-rules.sql)
export const REVIEW_LIMITS = { nick: 10, bodyMin: 20, body: 300, files: 5, imageMb: 30, videoMb: 30, totalMb: 50 }
/** 사진은 올리기 전에 긴 쪽을 이만큼(px)으로 줄여 JPEG로 바꾼다 */
const PHOTO_SIDE = 1600

/** 최소 글자 수를 셀 때 쓰는 길이. 공백은 세지 않는다 */
export const bodyLength = (body: string) => [...body.replace(/\s/g, "")].length
const TYPES: Record<string, { kind: "image" | "video"; ext: string }> = {
  "image/jpeg": { kind: "image", ext: "jpg" },
  "image/png": { kind: "image", ext: "png" },
  "image/webp": { kind: "image", ext: "webp" },
  "video/mp4": { kind: "video", ext: "mp4" },
  "video/quicktime": { kind: "video", ext: "mov" },
  "video/webm": { kind: "video", ext: "webm" },
}
export const REVIEW_ACCEPT = Object.keys(TYPES).join(",")

/** path = 저장소 안의 경로, url = 화면에 보여 줄 주소 */
export type Media = { path: string; kind: "image" | "video"; url: string }
/** nick = 리뷰에 적은 공개 닉네임(가입할 때 닉네임과 달라도 된다), mine = 내가 쓴 것인지 */
export type Review = { id: number; nick: string; body: string; media: Media[]; at: number; mine: boolean }

/** saved = 올라감, bad-nick = 닉네임이 비었거나 너무 김, no-profile = 가입을 마치지 않음, bad-body = 글이 비었거나 너무 김, bad-media = 첨부가 조건에 안 맞음, today-done = 오늘 이 가게에 이미 씀, not-found = 고칠 리뷰가 없음, failed = 서버에 닿지 못함 */
export type SaveResult = "saved" | "bad-nick" | "no-profile" | "bad-body" | "bad-media" | "today-done" | "not-found" | "failed"

type Row = { id: number; nick: string; body: string; media: { path: string; kind: "image" | "video" }[] | null; created_at: string; mine: boolean }

/** 올릴 수 없는 파일이면 그 이유를, 괜찮으면 null을 돌려준다. kept = 이미 붙어 있는 첨부 수 */
export function checkFiles(files: File[], kept: number): string | null {
  const mb = (n: number) => n * 1024 * 1024
  if (files.length + kept > REVIEW_LIMITS.files) return `사진·동영상은 합쳐서 ${REVIEW_LIMITS.files}개까지 올릴 수 있어요`
  for (const f of files) {
    const type = TYPES[f.type]
    if (!type) return "사진은 JPG·PNG·WebP, 동영상은 MP4·MOV·WebM만 올릴 수 있어요"
    if (type.kind === "image" && f.size > mb(REVIEW_LIMITS.imageMb)) return `사진은 한 장에 ${REVIEW_LIMITS.imageMb}MB까지 올릴 수 있어요`
    if (type.kind === "video" && f.size > mb(REVIEW_LIMITS.videoMb)) return `동영상은 하나에 ${REVIEW_LIMITS.videoMb}MB까지 올릴 수 있어요`
  }
  // 사진은 줄여서 올리니 동영상만 합계를 센다
  if (files.filter((f) => TYPES[f.type]?.kind === "video").reduce((sum, f) => sum + f.size, 0) > mb(REVIEW_LIMITS.totalMb)) return `한 번에 ${REVIEW_LIMITS.totalMb}MB까지 올릴 수 있어요`
  return null
}

/** 사진을 긴 쪽 PHOTO_SIDE px JPEG로 줄인다. 이미 작거나 줄이지 못하면 그대로 */
async function shrinkPhoto(file: File): Promise<File> {
  try {
    const img = await createImageBitmap(file, { imageOrientation: "from-image" })
    const scale = Math.min(1, PHOTO_SIDE / Math.max(img.width, img.height))
    if (scale === 1 && file.size < 1024 * 1024) return file
    const canvas = document.createElement("canvas")
    canvas.width = Math.round(img.width * scale)
    canvas.height = Math.round(img.height * scale)
    canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height)
    img.close()
    const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, "image/jpeg", 0.85))
    if (!blob || blob.size >= file.size) return file
    return new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" })
  } catch {
    return file
  }
}

/** reviews가 null이면 아직 불러오는 중이다. */
export function useReviews(storeId: string) {
  const { ready, userId } = useAccount()
  const [reviews, setReviews] = useState<Review[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [round, setRound] = useState(0)

  // 가게가 바뀌거나, 로그인 상태가 바뀌거나(내 리뷰 표시가 달라진다), 내가 쓰거나 지운 뒤에 다시 불러온다
  useEffect(() => {
    const db = supabase
    if (!db || !ready) return
    let gone = false
    void db.rpc("list_reviews", { p_store: storeId }).then(({ data, error }) => {
      if (gone) return
      setFailed(error != null)
      if (error) return
      setReviews(
        (data as Row[]).map((r) => ({
          id: r.id,
          nick: r.nick,
          body: r.body,
          media: (r.media ?? []).map((m) => ({ ...m, url: db.storage.from(BUCKET).getPublicUrl(m.path).data.publicUrl })),
          at: Date.parse(r.created_at),
          mine: r.mine,
        })),
      )
    })
    return () => {
      gone = true
    }
  }, [storeId, ready, userId, round])

  const reload = () => setRound((n) => n + 1)
  // 오늘(한국 시간) 이 가게에 쓴 내 리뷰. 있으면 오늘은 새로 쓸 수 없다
  const kst = (t: number) => new Date(t + 9 * 3600_000).toISOString().slice(0, 10)
  const today = reviews?.find((r) => r.mine && kst(r.at) === kst(Date.now()))

  /** keep = 이미 올라가 있는 첨부 가운데 남길 것, files = 새로 올릴 파일, target = 고칠 내 리뷰 (없으면 새로 쓰기) */
  const save = async (nick: string, body: string, keep: Media[], files: File[], target?: Review): Promise<SaveResult> => {
    if (!supabase || !userId) return "failed"
    const store = supabase.storage.from(BUCKET)
    const added: { path: string; kind: "image" | "video" }[] = []
    const undo = () => (added.length ? store.remove(added.map((m) => m.path)) : null)

    for (const picked of files) {
      const file = TYPES[picked.type]?.kind === "image" ? await shrinkPhoto(picked) : picked
      const type = TYPES[file.type]
      if (!type) return "bad-media"
      const path = `${userId}/${storeId}/${crypto.randomUUID()}.${type.ext}`
      const { error } = await store.upload(path, file, { contentType: file.type })
      if (error) {
        await undo()
        return "failed"
      }
      added.push({ path, kind: type.kind })
    }

    const media = [...keep.map(({ path, kind }) => ({ path, kind })), ...added]
    const { data, error } = await supabase.rpc("save_review", { p_store: storeId, p_nick: nick, p_body: body, p_media: media, p_id: target?.id ?? null })
    if (error || data !== "saved") {
      // 리뷰가 올라가지 않았으면 방금 올린 파일도 남기지 않는다
      await undo()
      return error ? "failed" : (data as SaveResult)
    }
    // 고치면서 뺀 첨부는 저장소에서도 지운다
    const dropped = (target?.media ?? []).filter((m) => !keep.some((k) => k.path === m.path)).map((m) => m.path)
    if (dropped.length) await store.remove(dropped)
    setReviewed(storeId, true)
    // 새 리뷰면 서버가 도장을 같이 찍었으니 도장을 다시 받아 온다
    refreshMine()
    reload()
    return "saved"
  }

  const remove = async (target: Review): Promise<boolean> => {
    if (!supabase) return false
    const paths = target.media.map((m) => m.path)
    const { error } = await supabase.rpc("delete_review", { p_id: target.id })
    if (error) return false
    if (paths.length) await supabase.storage.from(BUCKET).remove(paths)
    // 이 가게에 남은 내 리뷰가 없으면 "리뷰 쓴 가게"에서 뺀다
    if (!reviews?.some((r) => r.mine && r.id !== target.id)) setReviewed(storeId, false)
    reload()
    return true
  }

  return { reviews, today, failed, reload, save, remove }
}
