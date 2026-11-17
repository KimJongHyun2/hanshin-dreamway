import { useNavigate } from "react-router-dom"

import { STORES } from "@/data/stores"
import { SAMPLE_CREDITS } from "@/data/sampleCredits"

// 예시 사진의 출처. 자유 이용 사진은 저작자와 라이선스를 밝혀야 쓸 수 있다.
export function Credits() {
  const navigate = useNavigate()
  return (
    <div className="mx-auto min-h-dvh w-full max-w-[480px] bg-paper px-5 pt-[calc(16px+env(safe-area-inset-top))] pb-10">
      <button type="button" onClick={() => navigate(-1)} className="text-[15px] font-semibold text-ink2">
        돌아가기
      </button>
      <h1 className="mt-4 px-1 text-[26px] leading-tight font-bold">사진 출처</h1>
      <p className="mt-1.5 px-1 text-[15px] leading-relaxed text-ink2">
        “예시”가 붙은 음식 사진은 위키미디어 공용에서 가져온 것입니다. 실제 매장의 음식이 아니며, 매장에서 찍은 사진으로 바꿀 예정입니다.
      </p>
      <ul className="mt-5 divide-y divide-line rounded-3xl bg-card px-5">
        {SAMPLE_CREDITS.map((c) => (
          <li key={c.storeId} className="py-4 text-[14px] leading-relaxed">
            <p className="text-[15px] font-bold">{STORES.find((s) => s.id === c.storeId)?.name}</p>
            <p className="mt-1 break-words text-ink2">
              <a href={c.source} target="_blank" rel="noreferrer" className="underline underline-offset-2">
                {c.title}
              </a>
            </p>
            <p className="text-ink3">
              {c.author} ·{" "}
              {c.licenseUrl ? (
                <a href={c.licenseUrl} target="_blank" rel="noreferrer" className="underline underline-offset-2">
                  {c.license}
                </a>
              ) : (
                c.license
              )}{" "}
              · 크기를 줄이고 화면에 맞게 잘라 씀
            </p>
          </li>
        ))}
      </ul>
    </div>
  )
}
