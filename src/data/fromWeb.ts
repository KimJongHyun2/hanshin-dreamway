// 교수님 웹(hanshin-dreamway.sonicdutchcoffee.chatgpt.site)에 올라온 매장 정보를 그대로 옮긴 것입니다.
// 2026-11-17에 가져왔습니다. 메뉴가 있는 매장: 장금이네 순대국, 양산골
// 손으로 고치지 마세요. 교수님 웹이 바뀌면 npm run sync 로 다시 가져옵니다.

import type { Store } from "./stores"

export const FROM_WEB: Record<string, Partial<Store>> = {
  "janggeum": {
    "tagline": "따뜻한 한 끼가 생각나는 날",
    "menus": [
      {
        "group": "식사류",
        "name": "소고기육개장",
        "price": 10000,
        "image": "images/menus/janggeum/yukgaejang.webp"
      },
      {
        "group": "식사류",
        "name": "순대국",
        "price": 10000,
        "image": "images/menus/janggeum/sundaeguk.webp"
      },
      {
        "group": "식사류",
        "name": "순대국(특)",
        "price": 12000,
        "image": "images/menus/janggeum/sundaeguk.webp"
      },
      {
        "group": "식사류",
        "name": "순대탕(순대만)",
        "price": 10000,
        "image": "images/menus/janggeum/sundae-only.webp"
      },
      {
        "group": "식사류",
        "name": "내장탕(곱창만)",
        "price": 11000,
        "image": "images/menus/janggeum/gopchang.webp"
      },
      {
        "group": "식사류",
        "name": "오소리국(오소리만)",
        "price": 11000,
        "image": "images/menus/janggeum/osori.webp"
      },
      {
        "group": "식사류",
        "name": "뚝배기불고기",
        "price": 11000,
        "image": "images/menus/janggeum/bulgogi.webp"
      },
      {
        "group": "안주류",
        "name": "술국",
        "price": 18000,
        "image": "images/menus/janggeum/sulguk.webp"
      },
      {
        "group": "안주류",
        "name": "모듬안주",
        "price": 25000,
        "image": "images/menus/janggeum/assorted.webp"
      },
      {
        "group": "안주류",
        "name": "편육",
        "price": 12000,
        "image": "images/menus/janggeum/pyeonyuk.webp"
      },
      {
        "group": "안주류",
        "name": "백암순대",
        "price": 8000,
        "image": "images/menus/janggeum/baegam-sundae.webp"
      },
      {
        "group": "주류·음료",
        "name": "소주",
        "price": 5000,
        "image": "images/menus/janggeum/soju.webp"
      },
      {
        "group": "주류·음료",
        "name": "맥주",
        "price": 5000,
        "image": "images/menus/janggeum/beer.webp"
      },
      {
        "group": "주류·음료",
        "name": "막걸리",
        "price": 4000,
        "image": "images/menus/janggeum/makgeolli.webp"
      },
      {
        "group": "주류·음료",
        "name": "콜라·사이다",
        "price": 2000,
        "image": "images/menus/janggeum/soft-drink.webp"
      },
      {
        "group": "추가 메뉴",
        "name": "공기밥",
        "price": 1000,
        "image": "images/menus/janggeum/rice.webp"
      }
    ]
  },
  "terirose": {
    "tagline": "오늘의 식탁에 더하는 로제빛"
  },
  "yusin": {
    "tagline": "함께 둘러앉아 즐기는 한 끼"
  },
  "nanuri": {
    "tagline": "반가운 사람들과 나누는 시간"
  },
  "yangsan": {
    "tagline": "청춘이 머물다 가고, 추억이 다시 찾아오는 곳",
    "story": "2007년부터 이어온 한신대 앞의 따뜻한 사랑방, 양산골 주막.\n\n양산골은 단순히 술을 마시고 음식을 먹는 공간이 아닙니다.\n한신대학교 학생들이 수업을 마치고 친구들과 웃고 떠들며, 때로는 고민을 나누고 서로의 꿈을 이야기하던 청춘의 추억이 쌓여 있는 공간입니다.\n\n처음에는 잠시 운영하고 떠날 생각도 있었습니다.\n하지만 매년 새로운 신입생들이 찾아오고, 학생들과 이야기를 나누는 시간이 좋아 어느덧 오랜 세월 한신대 앞을 지키게 되었습니다.\n\n양산골에는 조금 특별한 손님들이 있습니다.\n신입생 시절 처음 방문했던 학생이 졸업을 앞두고 다시 찾아와 인사합니다.\n취업한 학생은 자신의 명함을 건네고, 결혼을 앞둔 졸업생은 청첩장을 들고 찾아옵니다.\n그리고 시간이 흘러 아이를 낳고 가족과 함께 다시 방문하기도 합니다.\n\n대표님은 이런 만남을 가장 소중한 보람으로 생각합니다.\n“학생들이 졸업하고도 잊지 않고 찾아와 주는 것이 가장 큰 기쁨입니다.”\n\n음식에는 정성을, 학생들에게는 진심을\n다양한 안주와 식사 메뉴가 준비되어 있고, 친구들과 둘러앉아 편안하게 음식을 나눌 수 있습니다.\n벽면을 가득 채운 학생들의 낙서와 메시지, 오래된 공연 포스터와 추억의 흔적들은 양산골이 걸어온 시간을 보여줍니다.\n\n이곳에서는 특별한 날이 아니어도 괜찮습니다.\n하루 수업이 끝난 저녁, 친구들과 함께하고 싶은 날, 누군가에게 고민을 털어놓고 싶은 날, 언제든 편안하게 들를 수 있는 공간이 되고자 합니다.\n\n우리의 철학\n“학생들이 편안하게 머물렀다가 가는 곳이었으면 좋겠습니다.”\n양산골이 바라는 것은 거창하지 않습니다.\n학생들이 부담 없이 찾아와 웃고 이야기하며, 좋은 추억 하나를 더 만들어 가는 것입니다.\n한신대학교 앞에서 가게를 운영한다는 자부심, 그리고 오랜 시간이 흘러도 다시 찾아주는 학생들과의 인연.\n\n그것이 양산골이 지금까지 지켜온 가장 소중한 가치입니다.\n\n양산골 주막 | Since 2007\n\n한신대의 어제와 오늘, 그리고 내일의 청춘이 만나는 곳.\n오늘도 양산골은 여러분의 이야기를 기다립니다.",
    "storyImage": "images/stores/yangsan-intro-20261117.webp",
    "address": "경기도 오산시 한신대길 113 (양산동 375)",
    "phone": "031-377-7371",
    "closedOn": "매주 일요일",
    "link": "https://naver.me/FHlfiYBH",
    "menus": [
      {
        "group": "식사·간단 안주",
        "name": "잔치국수",
        "price": 6000,
        "image": "images/menus/yangsan/janchi-guksu.webp",
        "imageIsAi": true
      },
      {
        "group": "식사·간단 안주",
        "name": "추억의도시락",
        "price": 6000,
        "image": "images/menus/yangsan/dosirak.webp",
        "imageIsAi": true
      },
      {
        "group": "식사·간단 안주",
        "name": "누룽지탕",
        "price": 6000,
        "image": "images/menus/yangsan/nurungji.webp",
        "imageIsAi": true
      },
      {
        "group": "식사·간단 안주",
        "name": "추억의소세지",
        "price": 6000,
        "image": "images/menus/yangsan/pink-sausage.webp",
        "imageIsAi": true
      },
      {
        "group": "식사·간단 안주",
        "name": "계란찜",
        "price": 10000,
        "image": "images/menus/yangsan/gyeranjjim.webp",
        "imageIsAi": true
      },
      {
        "group": "식사·간단 안주",
        "name": "뻔데기탕",
        "price": 8000,
        "image": "images/menus/yangsan/beondegi.webp",
        "imageIsAi": true
      },
      {
        "group": "식사·간단 안주",
        "name": "왕돈가스",
        "price": 13000,
        "image": "images/menus/yangsan/donkatsu.webp",
        "imageIsAi": true
      },
      {
        "group": "식사·간단 안주",
        "name": "도토리묵무침",
        "price": 15000,
        "image": "images/menus/yangsan/acorn-jelly.webp",
        "imageIsAi": true
      },
      {
        "group": "식사·간단 안주",
        "name": "계란말이",
        "price": 13000,
        "image": "images/menus/yangsan/egg-roll.webp",
        "imageIsAi": true
      },
      {
        "group": "식사·간단 안주",
        "name": "치즈계란말이",
        "price": 15000,
        "image": "images/menus/yangsan/cheese-egg-roll.webp",
        "imageIsAi": true
      },
      {
        "group": "볶음·무침",
        "name": "모래집볶음",
        "price": 15000,
        "image": "images/menus/yangsan/gizzard-stir.webp",
        "imageIsAi": true
      },
      {
        "group": "볶음·무침",
        "name": "소세지야채볶음",
        "price": 15000,
        "image": "images/menus/yangsan/sausage-stir.webp",
        "imageIsAi": true
      },
      {
        "group": "볶음·무침",
        "name": "무뼈닭발",
        "price": 15000,
        "image": "images/menus/yangsan/boneless-feet.webp",
        "imageIsAi": true
      },
      {
        "group": "볶음·무침",
        "name": "오징어볶음+사리",
        "price": 18000,
        "image": "images/menus/yangsan/squid-noodles.webp",
        "imageIsAi": true
      },
      {
        "group": "볶음·무침",
        "name": "낙지볶음+사리",
        "price": 18000,
        "image": "images/menus/yangsan/octopus-noodles.webp",
        "imageIsAi": true
      },
      {
        "group": "볶음·무침",
        "name": "골뱅이무침+사리",
        "price": 18000,
        "image": "images/menus/yangsan/whelk-noodles.webp",
        "imageIsAi": true
      },
      {
        "group": "볶음·무침",
        "name": "핫모듬소세지",
        "price": 15000,
        "image": "images/menus/yangsan/hot-sausages.webp",
        "imageIsAi": true
      },
      {
        "group": "볶음·무침",
        "name": "오돌뼈+쫄면",
        "price": 16000,
        "image": "images/menus/yangsan/cartilage-jjolmyeon.webp",
        "imageIsAi": true
      },
      {
        "group": "볶음·무침",
        "name": "김치삼겹두루치기",
        "price": 17000,
        "image": "images/menus/yangsan/kimchi-pork.webp",
        "imageIsAi": true
      },
      {
        "group": "볶음·무침",
        "name": "돼지껍데기볶음",
        "price": 15000,
        "image": "images/menus/yangsan/pork-skin.webp",
        "imageIsAi": true
      },
      {
        "group": "탕·찌개",
        "name": "참치찌개",
        "price": 18000,
        "image": "images/menus/yangsan/tuna-stew.webp",
        "imageIsAi": true
      },
      {
        "group": "탕·찌개",
        "name": "부대찌개",
        "price": 18000,
        "image": "images/menus/yangsan/budae-stew.webp",
        "imageIsAi": true
      },
      {
        "group": "탕·찌개",
        "name": "김치찌개",
        "price": 18000,
        "image": "images/menus/yangsan/kimchi-stew.webp",
        "imageIsAi": true
      },
      {
        "group": "탕·찌개",
        "name": "오뎅탕",
        "price": 13000,
        "image": "images/menus/yangsan/fishcake-soup.webp",
        "imageIsAi": true
      },
      {
        "group": "탕·찌개",
        "name": "알탕",
        "price": 30000,
        "image": "images/menus/yangsan/roe-soup.webp",
        "imageIsAi": true
      },
      {
        "group": "탕·찌개",
        "name": "닭볶음탕",
        "price": 35000,
        "image": "images/menus/yangsan/dakbokkeum.webp",
        "imageIsAi": true
      },
      {
        "group": "치킨",
        "name": "훈제치킨",
        "price": 19000,
        "image": "images/menus/yangsan/smoked-chicken.webp",
        "imageIsAi": true
      },
      {
        "group": "치킨",
        "name": "후라이드치킨",
        "price": 19000,
        "image": "images/menus/yangsan/fried-chicken.webp",
        "imageIsAi": true
      },
      {
        "group": "치킨",
        "name": "양념치킨",
        "price": 20000,
        "image": "images/menus/yangsan/yangnyeom-chicken.webp",
        "imageIsAi": true
      },
      {
        "group": "치킨",
        "name": "마늘치킨",
        "price": 20000,
        "image": "images/menus/yangsan/garlic-chicken.webp",
        "imageIsAi": true
      },
      {
        "group": "치킨",
        "name": "간장마늘치킨",
        "price": 20000,
        "image": "images/menus/yangsan/soy-garlic-chicken.webp",
        "imageIsAi": true
      },
      {
        "group": "마른안주·튀김",
        "name": "노가리",
        "price": 14000,
        "image": "images/menus/yangsan/nogari.webp",
        "imageIsAi": true
      },
      {
        "group": "마른안주·튀김",
        "name": "오징어+땅콩",
        "price": 15000,
        "image": "images/menus/yangsan/squid-peanuts.webp",
        "imageIsAi": true
      },
      {
        "group": "마른안주·튀김",
        "name": "반건오징어",
        "price": 16000,
        "image": "images/menus/yangsan/half-dried-squid.webp",
        "imageIsAi": true
      },
      {
        "group": "마른안주·튀김",
        "name": "한치구이",
        "price": 16000,
        "image": "images/menus/yangsan/hanchi.webp",
        "imageIsAi": true
      },
      {
        "group": "마른안주·튀김",
        "name": "감자튀김",
        "price": 13000,
        "image": "images/menus/yangsan/fries.webp",
        "imageIsAi": true
      },
      {
        "group": "마른안주·튀김",
        "name": "모래집튀김",
        "price": 15000,
        "image": "images/menus/yangsan/fried-gizzards.webp"
      },
      {
        "group": "마른안주·튀김",
        "name": "왕새우튀김",
        "price": 13000,
        "image": "images/menus/yangsan/shrimp-tempura.webp",
        "imageIsAi": true
      },
      {
        "group": "마른안주·튀김",
        "name": "육포",
        "price": 15000,
        "image": "images/menus/yangsan/jerky.webp",
        "imageIsAi": true
      },
      {
        "group": "마른안주·튀김",
        "name": "황태채구이(먹태)",
        "price": 13000,
        "image": "images/menus/yangsan/pollock-strips.webp",
        "imageIsAi": true
      },
      {
        "group": "전·별미",
        "name": "치즈닭오돌뼈",
        "price": 15000,
        "image": "images/menus/yangsan/cheese-cartilage.webp",
        "imageIsAi": true
      },
      {
        "group": "전·별미",
        "name": "두부김치",
        "price": 15000,
        "image": "images/menus/yangsan/tofu-kimchi.webp",
        "imageIsAi": true
      },
      {
        "group": "전·별미",
        "name": "부추전",
        "price": 14000,
        "image": "images/menus/yangsan/chive-pancake.webp",
        "imageIsAi": true
      },
      {
        "group": "전·별미",
        "name": "김치전",
        "price": 14000,
        "image": "images/menus/yangsan/kimchi-pancake.webp",
        "imageIsAi": true
      },
      {
        "group": "전·별미",
        "name": "치즈김치전",
        "price": 16000,
        "image": "images/menus/yangsan/cheese-kimchi-pancake.webp"
      },
      {
        "group": "전·별미",
        "name": "해물파전",
        "price": 15000,
        "image": "images/menus/yangsan/seafood-pancake.webp"
      },
      {
        "group": "전·별미",
        "name": "녹두전",
        "price": 14000,
        "image": "images/menus/yangsan/mungbean-pancake.webp",
        "imageIsAi": true
      },
      {
        "group": "전·별미",
        "name": "감자전",
        "price": 14000,
        "image": "images/menus/yangsan/potato-pancake.webp",
        "imageIsAi": true
      },
      {
        "group": "전·별미",
        "name": "콘치즈",
        "price": 14000,
        "image": "images/menus/yangsan/corn-cheese.webp",
        "imageIsAi": true
      },
      {
        "group": "전·별미",
        "name": "제육볶음",
        "price": 18000,
        "image": "images/menus/yangsan/jeyuk.webp",
        "imageIsAi": true
      },
      {
        "group": "신메뉴·계절 메뉴",
        "name": "물냉면",
        "price": 6000,
        "image": "images/menus/yangsan/cold-noodles.webp",
        "imageIsAi": true
      },
      {
        "group": "신메뉴·계절 메뉴",
        "name": "옛날떡볶이",
        "price": 13000,
        "image": "images/menus/yangsan/tteokbokki.webp",
        "imageIsAi": true
      },
      {
        "group": "추가 메뉴",
        "name": "사리",
        "price": 2000,
        "image": "images/menus/yangsan/noodle-extra.webp",
        "imageIsAi": true
      },
      {
        "group": "추가 메뉴",
        "name": "라면",
        "price": 5000,
        "image": "images/menus/yangsan/ramyeon.webp",
        "imageIsAi": true
      },
      {
        "group": "추가 메뉴",
        "name": "볶음밥",
        "price": 3000,
        "image": "images/menus/yangsan/fried-rice.webp",
        "imageIsAi": true
      },
      {
        "group": "추가 메뉴",
        "name": "공기밥",
        "price": 1000,
        "image": "images/menus/yangsan/rice.webp",
        "imageIsAi": true
      },
      {
        "group": "음료",
        "name": "음료수",
        "price": 2500,
        "image": "images/menus/yangsan/soft-drink.webp",
        "imageIsAi": true
      }
    ]
  },
  "jjimdak": {
    "tagline": "오늘 함께 먹고 싶은 닭요리"
  }
}
