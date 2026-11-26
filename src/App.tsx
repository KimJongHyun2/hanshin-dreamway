import { useEffect, type ReactNode } from "react"
import { HashRouter, Navigate, Route, Routes, useLocation } from "react-router-dom"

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
//   #/o/...       사장님
//   #/a/...       운영팀
//   #/stamp/...   매장 QR이 여는 주소 (가게 이야기 → 도장)
export function App() {
  return (
    <HashRouter>
      <ScrollToTop />
      <Routes>
        <Route index element={<Navigate to="/s" replace />} />

        <Route path="s" element={<Pick wide={<DesktopLayout />} narrow={<StudentLayout />} />}>
          <Route index element={<Pick wide={<DesktopHome />} narrow={<StudentHome />} />} />
          <Route path="trail" element={<StudentTrail />} />
          <Route path="courses" element={<StudentCourses />} />
          <Route path="store/:id" element={<Pick wide={<DesktopStore />} narrow={<StudentStore />} />} />
          <Route path="book" element={<StudentBook />} />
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
          <Route path="kuo" element={<StudentKuo />} />
        </Route>
        <Route path="stamp/:id" element={<StampStory />} />
        <Route path="credits" element={<Credits />} />

        <Route path="o" element={<OwnerPick />} />
        <Route path="o/:id" element={<OwnerLayout />}>
          <Route index element={<OwnerToday />} />
          <Route path="info" element={<OwnerInfo />} />
          <Route path="qr" element={<OwnerQr />} />
        </Route>

        <Route path="a" element={<AdminLayout />}>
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
