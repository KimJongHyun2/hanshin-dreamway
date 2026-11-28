// Supabase 연결. 주소와 키는 .env.local(로컬)과 Vercel 환경 변수에 넣는다.
//   VITE_SUPABASE_URL=https://xxxx.supabase.co
//   VITE_SUPABASE_ANON_KEY=...
// 둘 중 하나라도 없으면 supabase는 null이고, 앱은 예전처럼 이 기기에만 저장한다.

import { createClient } from "@supabase/supabase-js"

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

// 주소가 #/ 로 시작하는 구조라서, 로그인 뒤 돌아올 때 값을 # 뒤가 아니라 ?code= 로 받는 방식(pkce)을 쓴다.
export const supabase = url && key ? createClient(url, key, { auth: { flowType: "pkce" } }) : null
