import { useEffect, useRef, useState } from "react"
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom"

import { addStamp, dayKey, useAppState, useStore, type StampResult } from "@/lib/state"
import { Btn, Seal, Steam, btn, toast } from "@/ui"

// 매장 QR이 여는 주소: #/stamp/<매장 id>?code=<코드>
// QR을 찍으면 가게 이야기가 한 장씩 나오고, 끝까지 읽으면 도장을 받는다.
// 이야기가 아직 없는 가게는 바로 도장 받는 장으로 간다.
export function StampStory() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const store = useStore(id)
  const { stamps } = useAppState()
  const [page, setPage] = useState(0)
  const [result, setResult] = useState<StampResult | null>(null)
  const [busy, setBusy] = useState(false)

  const code = (params.get("code") ?? "").trim().toUpperCase()
  const valid = Boolean(store && code === store.stampCode)

  const bounced = useRef(false)
  useEffect(() => {
    if (valid || bounced.current) return
    bounced.current = true
    toast("이 QR로는 도장을 찍을 수 없어요")
    navigate("/s/book", { replace: true })
  }, [valid, navigate])

  if (!store || !valid) return null

  const pages = store.story ? store.story.split(/\n\s*\n/) : []
  const last = page >= pages.length
  const stampedToday = stamps.some((x) => x.storeId === store.id && dayKey(x.at) === dayKey())
  const image = store.storyImage ?? store.photo

  const take = async () => {
    setBusy(true)
    const got = await addStamp(store.id, code)
    setBusy(false)
    if (got === "added" || got === "completed") setResult(got)
    else if (got === "bad-code") toast("이 QR로는 도장을 찍을 수 없어요")
    else if (got === "failed") toast("도장을 찍지 못했어요. 잠시 뒤에 다시 눌러 주세요")
  }

  return (
    <div className="relative mx-auto flex min-h-dvh w-full max-w-[480px] flex-col bg-ink text-white">
      <div className="relative h-60 shrink-0 overflow-hidden">
        {image && <img src={image} alt="" className="animate-drift size-full object-cover" />}
        <Steam />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-ink" />
      </div>

      <div className="flex flex-1 flex-col px-6 pt-2 pb-[calc(24px+env(safe-area-inset-bottom))]">
        <p className="text-[14px] font-semibold text-white/60">{store.category}</p>
        <h1 className="text-[26px] leading-tight font-bold">{store.name}</h1>

        {result ? (
          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <Seal at={Date.now()} size={132} animate logo={store.logo} />
            <p className="mt-6 text-[22px] font-bold">
              {result === "completed" ? "꿈길 완주! 여섯 곳을 모두 다녀왔어요" : `${store.name} 도장을 받았어요`}
            </p>
            <p className="mt-2 text-[15px] text-white/70">쿠오에게 줄 먹이도 하나 생겼어요</p>
            <div className="mt-8 flex w-full flex-col gap-2">
              <Link to="/s/kuo" replace className={btn("leaf", "lg", "w-full")}>
                쿠오에게 먹이 주기
              </Link>
              <Link to="/s/book" replace className={btn("line", "lg", "w-full")}>
                수첩 보기
              </Link>
            </div>
          </div>
        ) : stampedToday ? (
          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <p className="text-[20px] font-bold">오늘 도장은 이미 받았어요</p>
            <p className="mt-2 text-[15px] text-white/70">한 가게에서 하루에 한 번 받을 수 있어요</p>
            <Link to="/s/book" replace className={btn("line", "lg", "mt-8 w-full")}>
              수첩 보기
            </Link>
          </div>
        ) : (
          <>
            {pages.length > 0 && (
              <div className="mt-4 flex gap-1" aria-hidden>
                {[...pages, null].map((_, i) => (
                  <span key={i} className={`h-1 flex-1 rounded-full ${i <= page ? "bg-leaf" : "bg-white/20"}`} />
                ))}
              </div>
            )}

            <div key={page} className="animate-rise flex flex-1 flex-col justify-center py-6">
              {last ? (
                <div className="text-center">
                  <p className="text-[22px] leading-snug font-bold">
                    {pages.length > 0 ? "이야기를 끝까지 읽었어요" : `${store.name}에 오셨네요`}
                  </p>
                  <p className="mt-2 text-[15px] text-white/70">아래 버튼을 누르면 도장이 찍혀요</p>
                </div>
              ) : (
                <p className="text-[20px] leading-[1.7] whitespace-pre-line">{pages[page]}</p>
              )}
            </div>

            <div className="flex gap-2">
              {page > 0 && (
                <Btn tone="line" size="lg" onClick={() => setPage(page - 1)}>
                  이전
                </Btn>
              )}
              {last ? (
                <Btn tone="leaf" size="lg" className="flex-1" disabled={busy} onClick={take}>
                  도장 받기
                </Btn>
              ) : (
                <Btn tone="leaf" size="lg" className="flex-1" onClick={() => setPage(page + 1)}>
                  다음 ({page + 1} / {pages.length})
                </Btn>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
