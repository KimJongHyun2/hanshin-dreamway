// 코스: 가게 두세 곳을 하나의 이야기로 잇는 짧은 길.
//
// 지금 들어 있는 코스는 업종만 보고 만든 예시입니다.
// 실제 코스는 사장님 인터뷰에서 "우리 가게 다음에 어디 가면 좋을까요"를 듣고 고칩니다.
// 고칠 때는 가게마다 등장 횟수와 첫 자리 횟수가 비슷한지 확인하세요. 첫 자리가 손님이 가장 많이 가는 자리입니다.

export type CourseStop = {
  storeId: string
  /** 이 가게에서 벌어지는 장면. 짧게 */
  scene: string
}

export type Course = {
  id: string
  /** 언제 걷는 코스인지 */
  when: string
  title: string
  story: string
  stops: CourseStop[]
  /** true이면 "예시"가 붙습니다 */
  sample?: boolean
}

export const COURSES: Course[] = [
  {
    id: "friday",
    when: "금요일 저녁",
    title: "불금 코스",
    story: "한 주를 끝낸 날, 고기로 시작해서 다음 날 따뜻한 국물로 마무리해요.",
    stops: [
      { storeId: "yusin", scene: "고기부터 굽고" },
      { storeId: "yangsan", scene: "자리를 옮겨 한잔" },
      { storeId: "janggeum", scene: "다음 날은 해장" },
    ],
    sample: true,
  },
  {
    id: "after-exam",
    when: "시험 끝난 날",
    title: "수고했어 코스",
    story: "든든하게 먹고, 못다 한 이야기는 2차에서 이어 가요.",
    stops: [
      { storeId: "jjimdak", scene: "든든하게 한 끼" },
      { storeId: "nanuri", scene: "2차는 치킨" },
    ],
    sample: true,
  },
  {
    id: "two",
    when: "둘이서",
    title: "오붓한 코스",
    story: "파스타로 저녁을 먹고, 조용한 자리에서 이야기를 더 나눠요.",
    stops: [
      { storeId: "terirose", scene: "파스타로 저녁" },
      { storeId: "yangsan", scene: "조용히 한잔" },
    ],
    sample: true,
  },
  {
    id: "morning-after",
    when: "치킨 먹은 다음 날",
    title: "속풀이 코스",
    story: "어제는 치킨, 오늘 점심은 순대국. 이틀에 걸쳐 걷는 코스예요.",
    stops: [
      { storeId: "nanuri", scene: "어제는 치킨" },
      { storeId: "janggeum", scene: "오늘은 순대국" },
    ],
    sample: true,
  },
]
