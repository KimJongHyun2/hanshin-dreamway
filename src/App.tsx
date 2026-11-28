import { useEffect, type ReactNode } from "react"
import { HashRouter, Navigate, Route, Routes, useLocation } from "react-router-dom"

import { AccountPage, LoginGate, RoleGate } from "@/pages/Account"
import { AdminFindings, AdminLayout, AdminOverview, AdminTools } from "@/pages/Admin"
import { StudentCourses } from "@/pages/Courses"
import { DesktopHome, DesktopLayout, DesktopNews, DesktopSaved, DesktopStore } from "@/pages/Desktop"
import { Credits } from "@/pages/Credits"
import { OwnerInfo, OwnerLayout, OwnerPick, OwnerQr, OwnerToday } from "@/pages/Owner"
import { StudentKuo } from "@/pages/Kuo"
import { StampStory } from "@/pages/Stamp"
import { StudentBook, StudentHome, StudentLayout, StudentNews, StudentStore, StudentTrail } from "@/pages/Student"
import { Toasts, useIsDesktop } from "@/ui"

// 주소 구조
//   #/            학생 홈으로 보낸다
//   #/s/...       학생. 넓은 화면에서는 교수님 웹의 구성(pages/Desktop.tsx), 좁은 화면에서는 모바일 앱 구성(pages/Student.tsx)
//   #/o/...       사장님 화면 (그 가게의 사장님 계정과 운영진 계정만)
//   #/a/...       운영팀 (운영진 계정만)
// 학생 화면에는 사장님·운영팀 화면으로 가는 길이 없다. 같은 로그인 창에서 그 계정으로 로그인하면 자기 화면으로 바로 들어간다 (lib/state.ts).
//   #/stamp/...   매장 QR이 여는 주소 (가게 이야기 → 도장)
export function App() {
  return (
    <HashRouter>
      <ScrollToTop />
      <Routes>
        <Route index element={<Navigate to="/s" replace />} />

        <Route path="s" element={<Pick wide={<DesktopLayout />} narrow={<StudentLayout />} />}>
          <Route index element={<Pick wide={<DesktopHome />} narrow={<StudentHome />} />} />
          {/* 꿈길·코스·수첩·쿠오와 도장 받기는 로그인한 뒤에만 보인다. 이 기준을 바꾸려면 LoginGate로 감싼 곳만 옮기면 된다 */}
          <Route path="trail" element={<LoginGate><StudentTrail /></LoginGate>} />
          <Route path="courses" element={<LoginGate><StudentCourses /></LoginGate>} />
          <Route path="me" element={<AccountPage />} />
          <Route path="store/:id" element={<Pick wide={<DesktopStore />} narrow={<StudentStore />} />} />
          <Route path="book" element={<LoginGate><StudentBook /></LoginGate>} />
          <Route path="news" element={<Pick wide={<DesktopNews />} narrow={<StudentNews />} />} />
          <Route
            path="saved"
            element={
              <Pick
                wide={<DesktopSaved />}
                narrow={
                  <div className="px-5 pt-2">
                    <DesktopSaved />
                  </div>
                }
              />
            }
          />
          <Route path="kuo" element={<LoginGate><StudentKuo /></LoginGate>} />
        </Route>
        <Route path="stamp/:id" element={<LoginGate page><StampStory /></LoginGate>} />
        <Route path="credits" element={<Credits />} />

        <Route path="o" element={<RoleGate need="owner"><OwnerPick /></RoleGate>} />
        <Route path="o/:id" element={<RoleGate need="owner"><OwnerLayout /></RoleGate>}>
          <Route index element={<OwnerToday />} />
          <Route path="info" element={<OwnerInfo />} />
          <Route path="qr" element={<OwnerQr />} />
        </Route>

        <Route path="a" element={<RoleGate need="admin"><AdminLayout /></RoleGate>}>
          <Route index element={<AdminOverview />} />
          <Route path="findings" element={<AdminFindings />} />
          <Route path="tools" element={<AdminTools />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toasts />
    </HashRouter>
  )
}

/** 화면 너비에 따라 넓은 화면용과 좁은 화면용 가운데 하나를 보여 준다. 창 크기를 바꾸면 바로 바뀐다. */
function Pick({ wide, narrow }: { wide: ReactNode; narrow: ReactNode }) {
  return useIsDesktop() ? wide : narrow
}

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}
