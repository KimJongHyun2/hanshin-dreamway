import { useEffect } from "react"
import { HashRouter, Navigate, Route, Routes, useLocation } from "react-router-dom"

import { AdminFindings, AdminLayout, AdminOverview, AdminTools } from "@/pages/Admin"
import { StudentCourses } from "@/pages/Courses"
import { Credits } from "@/pages/Credits"
import { Gate } from "@/pages/Gate"
import { OwnerInfo, OwnerLayout, OwnerPick, OwnerQr, OwnerToday } from "@/pages/Owner"
import { StudentKuo } from "@/pages/Kuo"
import { StampStory } from "@/pages/Stamp"
import { StudentBook, StudentHome, StudentLayout, StudentNews, StudentStore, StudentTrail } from "@/pages/Student"
import { Toasts } from "@/ui"

// 주소 구조
//   #/            입구 (학생 / 사장님 / 운영팀)
//   #/s/...       학생
//   #/o/...       사장님
//   #/a/...       운영팀
//   #/stamp/...   매장 QR이 여는 주소 (가게 이야기 → 도장)
export function App() {
  return (
    <HashRouter>
      <ScrollToTop />
      <Routes>
        <Route index element={<Gate />} />

        <Route path="s" element={<StudentLayout />}>
          <Route index element={<StudentHome />} />
          <Route path="trail" element={<StudentTrail />} />
          <Route path="courses" element={<StudentCourses />} />
          <Route path="store/:id" element={<StudentStore />} />
          <Route path="book" element={<StudentBook />} />
          <Route path="news" element={<StudentNews />} />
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

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}
