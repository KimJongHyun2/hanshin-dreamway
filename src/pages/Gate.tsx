import { Link } from "react-router-dom"
import { Analytics01Icon, Store04Icon, UserIcon } from "@hugeicons/core-free-icons"

import { STORES } from "@/data/stores"
import { Chevron, Icon, Logo } from "@/ui"

// 첫 화면. 세 가지 입구가 있고, 지금은 잠금 없이 누구나 드나든다.
// 나중에 로그인을 붙일 자리는 이 화면 하나다.
const doors = [
  { to: "/s", icon: UserIcon, title: "학생으로 시작하기", desc: "가게를 고르고, 들러서 도장을 모아요" },
  { to: "/o", icon: Store04Icon, title: "사장님으로 시작하기", desc: "소식을 올리고 학생들의 한마디를 봐요" },
  { to: "/a", icon: Analytics01Icon, title: "운영팀으로 시작하기", desc: "방문 현황, 문제 정의, 매장 QR" },
]

export function Gate() {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col bg-card px-6 pt-[calc(72px+env(safe-area-inset-top))] pb-8">
      <p className="flex items-center gap-2.5 text-[17px] font-bold">
        <Logo size={36} />
        한신꿈길
      </p>
      <h1 className="mt-6 text-[30px] leading-[1.3] font-bold">
        학교 옆 가게 {STORES.length}곳,
        <br />
        걸어서 만나요
      </h1>

      <ul className="mt-12 divide-y divide-line border-y border-line">
        {doors.map((door) => (
          <li key={door.to}>
            <Link to={door.to} className="flex items-center gap-4 py-5 transition-opacity active:opacity-60">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-wash text-ink">
                <Icon icon={door.icon} size={24} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[17px] font-bold">{door.title}</span>
                <span className="mt-0.5 block text-[14px] text-ink3">{door.desc}</span>
              </span>
              <Chevron />
            </Link>
          </li>
        ))}
      </ul>

      <p className="mt-auto pt-10 text-[13px] leading-relaxed text-ink3">
        시험판이라 로그인 없이 세 화면을 모두 열 수 있어요.
        <br />
        기록은 이 기기에만 저장됩니다.
      </p>
    </div>
  )
}
