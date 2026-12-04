// 교수님 웹(hanshin-dreamway.sonicdutchcoffee.chatgpt.site)에 올라온 매장 정보를 그대로 옮긴 것입니다.
// 2026-12-04에 가져왔습니다. 메뉴가 있는 매장: 장금이네 순대국, 태리로제, 유신이네, 나누리, 양산골, 내가 찜한 닭
// 손으로 고치지 마세요. 교수님 웹이 바뀌면 npm run sync 로 다시 가져옵니다.

import type { Store } from "./stores"

export const FROM_WEB: Record<string, Partial<Store>> = {
  "janggeum": {
    "name": "장금이네 순대국",
    "category": "순대국",
    "color": "#A77B27",
    "logo": "images/logos/janggeum-2000-20261124-transparent.webp",
    "tagline": "따뜻한 한 끼가 생각나는 날",
    "story": "장금이네 순대국 – 따뜻한 한 끼에 정을 담다\n\n2000년부터 한신대학교 앞을 지켜온 장금이네 순대국.\n\n오랜 세월 학생들과 지역 주민들의 든든한 한 끼를 책임져 온 따뜻한 동네 식당입니다.\n대표님의 정성이 담긴 순대국과 소고기육개장, 푸짐한 순대와 편육은 장금이네를 찾는 손님들에게 친숙한 맛을 선사합니다.\n\n이곳은 단순히 식사하는 공간을 넘어 학생들이 친구들과 밥을 먹고, 이야기를 나누며 추억을 쌓아가는 작은 사랑방입니다.\n따뜻한 국물 한 그릇에 정을 담고, 찾아오는 손님들을 반갑게 맞이하는 곳.\n\n“한 끼의 든든함이 하루의 힘이 되도록.”\n\n장금이네 순대국은 오늘도 변함없이 따뜻한 밥상을 준비합니다.\n\n장금이네 순대국 | Since 2000",
    "storyImage": "images/stores/janggeum-intro.webp",
    "address": "경기도 오산시 양산동 441, 1층",
    "phone": "031 373 3990",
    "closedOn": "매주 일요일 휴무/명절 휴무",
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
    "name": "태리로제",
    "category": "로제 떡볶이, 파스타, 닭강정",
    "color": "#BA5778",
    "logo": "images/logos/taerirose-20261126-transparent.webp",
    "tagline": "오늘의 식탁에 더하는 로제빛",
    "story": "태리로제 – 한신대 앞, 정성과 맛이 함께하는 따뜻한 공간\n\n태리로제는 한신대학교 앞에서 학생들과 지역 주민들에게 맛있는 한 끼를 제공하는 떡볶이·닭강정 전문점입니다.\n대표님의 따뜻한 정성과 친근한 분위기가 어우러진 이곳은 로제떡볶이, 바삭한 닭강정, 다양한 파스타와 사이드 메뉴까지 취향에 따라 즐길 수 있는 공간입니다.\n\n특히 부드럽고 진한 로제소스와 매콤달콤한 닭강정은 태리로제만의 매력을 보여줍니다.\n수업을 마친 학생들이 친구들과 함께 식사하고, 편안하게 이야기를 나누며 즐거운 추억을 쌓을 수 있는 곳.\n\n태리로제는 맛있는 음식과 따뜻한 마음으로 한신대 학생들의 일상에 작은 행복을 더하고자 합니다.\n\n태리로제 | Since 2021",
    "storyImage": "images/stores/terirose-intro.webp",
    "address": "경기도 오산시 양산동 399번지 1층 (한신대133번길 4 1층)",
    "phone": "010-2016-7626",
    "hours": "10:30-21:00",
    "closedOn": "방학 기간이나 개인 사정에 따른 임시 휴무 또는 영업시간 변경이 있을 수 있으므로, 방문 전 매장 전화로 문의 바랍니다.",
    "link": "https://share.diningcode.com/profile.php?rid=0MsK41AkyyQ0",
    "menus": [
      {
        "group": "떡볶이",
        "name": "로제 떡볶이 (1–2인)",
        "price": 11000,
        "image": "images/menus/terirose/rose-tteokbokki.webp"
      },
      {
        "group": "떡볶이",
        "name": "로제 떡볶이 (3–4인)",
        "price": 21000,
        "image": "images/menus/terirose/rose-tteokbokki.webp"
      },
      {
        "group": "떡볶이",
        "name": "투움바 떡볶이 (1–2인)",
        "price": 11000,
        "image": "images/menus/terirose/toowoomba-tteokbokki.webp"
      },
      {
        "group": "떡볶이",
        "name": "투움바 떡볶이 (3–4인)",
        "price": 22000,
        "image": "images/menus/terirose/toowoomba-tteokbokki.webp"
      },
      {
        "group": "떡볶이",
        "name": "마라로제 떡볶이 (1–2인)",
        "price": 13500,
        "image": "images/menus/terirose/mala-rose-tteokbokki.webp"
      },
      {
        "group": "떡볶이",
        "name": "마라로제 떡볶이 (3–4인)",
        "price": 20000,
        "image": "images/menus/terirose/mala-rose-tteokbokki.webp"
      },
      {
        "group": "떡볶이",
        "name": "마라국물 떡볶이 (1–2인)",
        "price": 11500,
        "image": "images/menus/terirose/mala-soup-tteokbokki.webp"
      },
      {
        "group": "떡볶이",
        "name": "마라국물 떡볶이 (3–4인)",
        "price": 21000,
        "image": "images/menus/terirose/mala-soup-tteokbokki.webp"
      },
      {
        "group": "떡볶이",
        "name": "트러플 떡볶이 (1–2인)",
        "price": 11000,
        "image": "images/menus/terirose/truffle-tteokbokki.webp"
      },
      {
        "group": "떡볶이",
        "name": "트러플 떡볶이 (3–4인)",
        "price": 21000,
        "image": "images/menus/terirose/truffle-tteokbokki.webp"
      },
      {
        "group": "떡볶이",
        "name": "국물 떡볶이 (1–2인)",
        "price": 8000,
        "image": "images/menus/terirose/soup-tteokbokki.webp"
      },
      {
        "group": "떡볶이",
        "name": "국물 떡볶이 (3–4인)",
        "price": 16000,
        "image": "images/menus/terirose/soup-tteokbokki.webp"
      },
      {
        "group": "떡볶이",
        "name": "짜장 떡볶이 (1–2인)",
        "price": 8000,
        "image": "images/menus/terirose/jjajang-tteokbokki.webp"
      },
      {
        "group": "떡볶이",
        "name": "짜장 떡볶이 (3–4인)",
        "price": 16000,
        "image": "images/menus/terirose/jjajang-tteokbokki.webp"
      },
      {
        "group": "파스타",
        "name": "크림 파스타",
        "price": 11000,
        "image": "images/menus/terirose/cream-pasta.webp"
      },
      {
        "group": "파스타",
        "name": "미트볼 파스타",
        "price": 11000,
        "image": "images/menus/terirose/meatball-pasta.webp"
      },
      {
        "group": "파스타",
        "name": "트러플 파스타",
        "price": 12000,
        "image": "images/menus/terirose/truffle-pasta.webp"
      },
      {
        "group": "파스타",
        "name": "투움바 파스타",
        "price": 12000,
        "image": "images/menus/terirose/toowoomba-pasta.webp"
      },
      {
        "group": "파스타",
        "name": "우삼겹 파스타",
        "price": 13500,
        "image": "images/menus/terirose/beef-pasta.webp"
      },
      {
        "group": "파스타",
        "name": "마라 국물 파스타",
        "price": 11500,
        "image": "images/menus/terirose/mala-soup-pasta.webp"
      },
      {
        "group": "파스타",
        "name": "마라 대패 국물 파스타",
        "price": 13500,
        "image": "images/menus/terirose/mala-pork-soup-pasta.webp"
      },
      {
        "group": "파스타",
        "name": "마라 크림 파스타",
        "price": 13500,
        "image": "images/menus/terirose/mala-cream-pasta.webp"
      },
      {
        "group": "떡도리탕",
        "name": "고추장떡도리탕",
        "price": 11500,
        "image": "images/menus/terirose/gochujang-tteokdoritang.webp"
      },
      {
        "group": "떡도리탕",
        "name": "간장떡도리탕",
        "price": 11500,
        "image": "images/menus/terirose/soy-tteokdoritang.webp"
      },
      {
        "group": "떡도리탕",
        "name": "로제떡도리탕",
        "price": 13500,
        "image": "images/menus/terirose/rose-tteokdoritang.webp"
      },
      {
        "group": "떡도리탕",
        "name": "마라떡도리탕",
        "price": 13500,
        "image": "images/menus/terirose/mala-tteokdoritang.webp"
      },
      {
        "group": "튀김",
        "name": "매콤김말이",
        "price": 2500,
        "image": "images/menus/terirose/spicy-gimmari.webp"
      },
      {
        "group": "튀김",
        "name": "대게살",
        "price": 3500,
        "image": "images/menus/terirose/crab-fry.webp"
      },
      {
        "group": "튀김",
        "name": "새우링",
        "price": 3500,
        "image": "images/menus/terirose/shrimp-rings.webp"
      },
      {
        "group": "튀김",
        "name": "감자고로케",
        "price": 3000,
        "image": "images/menus/terirose/potato-croquettes.webp"
      },
      {
        "group": "튀김",
        "name": "오징어",
        "price": 2500,
        "image": "images/menus/terirose/squid-fry.webp"
      },
      {
        "group": "튀김",
        "name": "왕새우",
        "price": 4000,
        "image": "images/menus/terirose/king-shrimp-fry.webp"
      },
      {
        "group": "튀김",
        "name": "치즈볼",
        "price": 1500,
        "image": "images/menus/terirose/cheese-balls.webp"
      },
      {
        "group": "튀김",
        "name": "만두",
        "price": 2000,
        "image": "images/menus/terirose/dumplings.webp"
      },
      {
        "group": "튀김",
        "name": "해쉬브라운",
        "price": 2000,
        "image": "images/menus/terirose/hash-browns.webp"
      },
      {
        "group": "튀김",
        "name": "핫도그",
        "price": 1500,
        "image": "images/menus/terirose/corn-dog.webp"
      },
      {
        "group": "튀김",
        "name": "고구마",
        "price": 3500,
        "image": "images/menus/terirose/sweet-potato-fry.webp"
      },
      {
        "group": "튀김",
        "name": "야채",
        "price": 2000,
        "image": "images/menus/terirose/vegetable-fritters.webp"
      },
      {
        "group": "튀김",
        "name": "고구마치즈스틱",
        "price": 3000,
        "image": "images/menus/terirose/sweet-potato-cheese-sticks.webp"
      },
      {
        "group": "튀김",
        "name": "똥집후라이드",
        "price": 5000,
        "image": "images/menus/terirose/gizzard-fry.webp"
      },
      {
        "group": "튀김",
        "name": "버갈감튀",
        "price": 5500,
        "image": "images/menus/terirose/butter-garlic-fries.webp"
      },
      {
        "group": "튀김",
        "name": "버갈옥튀",
        "price": 5500,
        "image": "images/menus/terirose/butter-garlic-corn.webp"
      },
      {
        "group": "튀김",
        "name": "소떡소떡",
        "price": 6500,
        "image": "images/menus/terirose/sotteok.webp"
      },
      {
        "group": "튀김",
        "name": "튀김세트",
        "price": 6500,
        "image": "images/menus/terirose/fried-set.webp"
      },
      {
        "group": "덮밥·볶음밥",
        "name": "고추장우삼겹덮밥",
        "price": 11000,
        "image": "images/menus/terirose/gochujang-beef-rice.webp"
      },
      {
        "group": "덮밥·볶음밥",
        "name": "간장우삼겹덮밥",
        "price": 11000,
        "image": "images/menus/terirose/soy-beef-rice.webp"
      },
      {
        "group": "덮밥·볶음밥",
        "name": "마라우삼겹덮밥",
        "price": 11000,
        "image": "images/menus/terirose/mala-beef-rice.webp"
      },
      {
        "group": "덮밥·볶음밥",
        "name": "닭볶음덮밥",
        "price": 10500,
        "image": "images/menus/terirose/chicken-stir-rice.webp"
      },
      {
        "group": "덮밥·볶음밥",
        "name": "치킨마요덮밥",
        "price": 9000,
        "image": "images/menus/terirose/chicken-mayo-rice.webp"
      },
      {
        "group": "덮밥·볶음밥",
        "name": "불맛고기김치볶음밥",
        "price": 9000,
        "image": "images/menus/terirose/kimchi-meat-fried-rice.webp"
      },
      {
        "group": "덮밥·볶음밥",
        "name": "간장대패덮밥",
        "price": 10500,
        "image": "images/menus/terirose/soy-pork-rice.webp"
      },
      {
        "group": "덮밥·볶음밥",
        "name": "고추장대패덮밥",
        "price": 10500,
        "image": "images/menus/terirose/gochujang-pork-rice.webp"
      },
      {
        "group": "덮밥·볶음밥",
        "name": "마라대패덮밥",
        "price": 10500,
        "image": "images/menus/terirose/mala-pork-rice.webp"
      },
      {
        "group": "덮밥·볶음밥",
        "name": "찜닭덮밥",
        "price": 10500,
        "image": "images/menus/terirose/jjimdak-rice.webp"
      },
      {
        "group": "덮밥·볶음밥",
        "name": "참치김치덮밥",
        "price": 8000,
        "image": "images/menus/terirose/tuna-kimchi-rice.webp"
      },
      {
        "group": "셀프주먹밥·뿌린시리즈",
        "name": "김가루밥",
        "price": 3500,
        "image": "images/menus/terirose/seaweed-rice.webp"
      },
      {
        "group": "셀프주먹밥·뿌린시리즈",
        "name": "날치알밥",
        "price": 4500,
        "image": "images/menus/terirose/flyingfish-roe-rice.webp"
      },
      {
        "group": "셀프주먹밥·뿌린시리즈",
        "name": "스팸마요",
        "price": 4000,
        "image": "images/menus/terirose/spam-mayo-rice.webp"
      },
      {
        "group": "셀프주먹밥·뿌린시리즈",
        "name": "참치마요",
        "price": 4000,
        "image": "images/menus/terirose/tuna-mayo-rice.webp"
      },
      {
        "group": "셀프주먹밥·뿌린시리즈",
        "name": "치즈뿌린치즈볼",
        "price": 5000,
        "image": "images/menus/terirose/cheese-seasoned-balls.webp"
      },
      {
        "group": "셀프주먹밥·뿌린시리즈",
        "name": "치즈뿌린핫도그",
        "price": 4000,
        "image": "images/menus/terirose/cheese-seasoned-corndogs.webp"
      },
      {
        "group": "셀프주먹밥·뿌린시리즈",
        "name": "치즈뿌린감자고로케",
        "price": 4500,
        "image": "images/menus/terirose/cheese-seasoned-croquettes.webp"
      },
      {
        "group": "순살닭강정",
        "name": "후라이드 닭강정",
        "price": 13000,
        "image": "images/menus/terirose/chicken-original.webp"
      },
      {
        "group": "순살닭강정",
        "name": "달콤 닭강정",
        "price": 14000,
        "image": "images/menus/terirose/chicken-sweet.webp"
      },
      {
        "group": "순살닭강정",
        "name": "매콤핫 닭강정",
        "price": 14500,
        "image": "images/menus/terirose/chicken-spicy.webp"
      },
      {
        "group": "순살닭강정",
        "name": "허니갈릭소이 닭강정",
        "price": 14000,
        "image": "images/menus/terirose/chicken-honey-garlic-soy.webp"
      },
      {
        "group": "순살닭강정",
        "name": "핫소이 닭강정",
        "price": 14500,
        "image": "images/menus/terirose/chicken-hot-soy.webp"
      },
      {
        "group": "순살닭강정",
        "name": "치즈뿌린 닭강정",
        "price": 14500,
        "image": "images/menus/terirose/chicken-cheese-seasoning.webp"
      },
      {
        "group": "순살닭강정",
        "name": "콘소메 닭강정",
        "price": 14500,
        "image": "images/menus/terirose/chicken-consomme.webp"
      },
      {
        "group": "순살닭강정",
        "name": "청양마요 닭강정",
        "price": 14500,
        "image": "images/menus/terirose/chicken-cheongyang-mayo.webp"
      },
      {
        "group": "순살닭강정",
        "name": "매콤딥치즈 닭강정",
        "price": 14500,
        "image": "images/menus/terirose/chicken-spicy-deep-cheese.webp"
      },
      {
        "group": "음료·주류",
        "name": "콜라 500ml",
        "price": 2000,
        "image": "images/menus/terirose/cola-500.webp"
      },
      {
        "group": "음료·주류",
        "name": "제로콜라 500ml",
        "price": 2000,
        "image": "images/menus/terirose/cola-zero-500.webp"
      },
      {
        "group": "음료·주류",
        "name": "스프라이트 500ml",
        "price": 2000,
        "image": "images/menus/terirose/sprite-500.webp"
      },
      {
        "group": "음료·주류",
        "name": "환타 오렌지 355ml",
        "price": 2000,
        "image": "images/menus/terirose/fanta-orange-355.webp"
      },
      {
        "group": "음료·주류",
        "name": "콜라 1.25L",
        "price": 3000,
        "image": "images/menus/terirose/cola-1250.webp"
      },
      {
        "group": "음료·주류",
        "name": "제로콜라 1.25L",
        "price": 3000,
        "image": "images/menus/terirose/cola-zero-1250.webp"
      },
      {
        "group": "음료·주류",
        "name": "스프라이트 1.25L",
        "price": 3000,
        "image": "images/menus/terirose/sprite-1250.webp"
      },
      {
        "group": "음료·주류",
        "name": "소주",
        "price": 5000,
        "image": "images/menus/terirose/soju.webp"
      },
      {
        "group": "음료·주류",
        "name": "맥주",
        "price": 5000,
        "image": "images/menus/terirose/beer.webp"
      },
      {
        "group": "사리 추가",
        "name": "스파게티면 추가",
        "price": 3500,
        "image": "images/menus/terirose/extra-spaghetti.webp"
      },
      {
        "group": "사리 추가",
        "name": "중국당면 추가",
        "price": 3500,
        "image": "images/menus/terirose/extra-glass-noodles.webp"
      },
      {
        "group": "사리 추가",
        "name": "분모자 추가",
        "price": 3500,
        "image": "images/menus/terirose/extra-fenmoza.webp"
      },
      {
        "group": "사리 추가",
        "name": "베이컨 추가",
        "price": 3000,
        "image": "images/menus/terirose/extra-bacon.webp"
      },
      {
        "group": "사리 추가",
        "name": "모짜치즈 추가",
        "price": 3000,
        "image": "images/menus/terirose/extra-mozzarella.webp"
      },
      {
        "group": "사리 추가",
        "name": "치즈떡 추가",
        "price": 2000,
        "image": "images/menus/terirose/extra-cheese-ricecakes.webp"
      },
      {
        "group": "사리 추가",
        "name": "소시지 추가",
        "price": 1000,
        "image": "images/menus/terirose/extra-sausage.webp"
      },
      {
        "group": "사리 추가",
        "name": "어묵 추가",
        "price": 1000,
        "image": "images/menus/terirose/extra-fishcake.webp"
      },
      {
        "group": "사리 추가",
        "name": "메추리알 추가",
        "price": 1000,
        "image": "images/menus/terirose/extra-quail-eggs.webp"
      },
      {
        "group": "떡 변경 추가금",
        "name": "분모자만 변경 (1–2인)",
        "price": 3000,
        "image": "images/menus/terirose/extra-fenmoza.webp"
      },
      {
        "group": "떡 변경 추가금",
        "name": "어묵만 변경 (국물·짜장)",
        "price": 1000,
        "image": "images/menus/terirose/extra-fishcake.webp"
      }
    ]
  },
  "yusin": {
    "name": "유신이네",
    "category": "삼겹살",
    "color": "#AE453D",
    "logo": "images/logos/yusin-20261122-transparent.webp",
    "tagline": "솥뚜껑 앞에 둘러앉아 나누는 따뜻한 시간",
    "story": "함께 먹는 한 끼에 담긴 이야기\n\n지글지글 고기가 익어가는 소리, 솥뚜껑 위에서 노릇하게 구워지는 삼겹살, 그리고 한 상에 둘러앉아 이야기를 나누는 사람들.\n한신대학교 인근에 자리한 유신이네는 이렇게 함께 식사하는 시간을 즐길 수 있는 솥뚜껑 삼겹살집입니다.\n\n넓은 솥뚜껑 위에 고기를 올리고 사장님이 직접 정성을 다해 만드신 김치와 콩나물을 함께 구워 먹는 한 상에는 특별한 즐거움이 있습니다.\n친구들과 하루의 이야기를 나누고, 가족들과 편안한 저녁을 보내며, 서로의 안부를 묻는 평범하지만 소중한 순간들이 이어지는 공간입니다.\n\n한 끼 식사보다 오래 남는 것\n\n누군가에게는 수업을 마치고 찾는 저녁 식당이고, 누군가에게는 오랜만에 만난 사람과 함께하는 모임 장소입니다.\n유신이네가 전하고 싶은 매력은 맛있는 고기뿐 만 아니라, 한 상에 둘러앉아 함께 먹고 이야기하는 즐거움입니다.\n\n화려한 식사보다 편안한 분위기가 생각나는 날, 익숙한 동네에서 든든한 한 끼를 즐기고 싶은 날 찾을 수 있는 곳.\n유신이네는 오늘도 솥뚜껑 위에 고기를 올리고, 손님들을 맞이하는 동네의 식당입니다.\n\n유신이네  | Since 2022",
    "storyImage": "images/stores/yusin-intro.webp",
    "address": "경기도 오산시 양산로 347 102호",
    "phone": "031-8050-0553",
    "hours": "13:00-24:00",
    "closedOn": "매주 첫째 주 일요일 휴무/명절휴무",
    "menus": [
      {
        "group": "돼지고기",
        "name": "생삼겹살",
        "price": 16000,
        "image": "images/menus/yusin/fresh-samgyeopsal.webp"
      },
      {
        "group": "돼지고기",
        "name": "생오겹살",
        "price": 16000,
        "image": "images/menus/yusin/fresh-ogyeopsal.webp"
      },
      {
        "group": "돼지고기",
        "name": "항정살",
        "price": 17000,
        "image": "images/menus/yusin/hangjeong.webp"
      },
      {
        "group": "돼지고기",
        "name": "대패삼겹살",
        "price": 13000,
        "image": "images/menus/yusin/daepae.webp"
      },
      {
        "group": "돼지고기",
        "name": "냉동삼겹살",
        "price": 13000,
        "image": "images/menus/yusin/frozen-samgyeopsal.webp"
      },
      {
        "group": "돼지고기",
        "name": "모듬한판",
        "price": 42000,
        "image": "images/menus/yusin/pork-platter.webp"
      },
      {
        "group": "소고기",
        "name": "소생갈비살",
        "price": 21000,
        "image": "images/menus/yusin/beef-rib.webp"
      },
      {
        "group": "소고기",
        "name": "소양념갈비살",
        "price": 21000,
        "image": "images/menus/yusin/marinated-beef-rib.webp"
      },
      {
        "group": "소고기",
        "name": "차돌박이",
        "price": 19000,
        "image": "images/menus/yusin/chadol.webp"
      },
      {
        "group": "특별메뉴",
        "name": "홍어",
        "price": 20000,
        "image": "images/menus/yusin/hongeo.webp"
      },
      {
        "group": "특별메뉴",
        "name": "홍어+대패",
        "price": 33000,
        "image": "images/menus/yusin/hongeo-daepae.webp"
      },
      {
        "group": "여름별미",
        "name": "냉면",
        "price": 9000,
        "image": "images/menus/yusin/naengmyeon.webp"
      },
      {
        "group": "여름별미",
        "name": "콩국수",
        "price": 9000,
        "image": "images/menus/yusin/kongguksu.webp"
      },
      {
        "group": "여름별미",
        "name": "열무국수",
        "price": 9000,
        "image": "images/menus/yusin/yeolmu-guksu.webp"
      },
      {
        "group": "여름별미",
        "name": "열무냉면",
        "price": 9000,
        "image": "images/menus/yusin/yeolmu-naengmyeon.webp"
      },
      {
        "group": "사이드",
        "name": "잔치국수",
        "price": 4000,
        "image": "images/menus/yusin/janchi-guksu.webp"
      },
      {
        "group": "사이드",
        "name": "비빔국수",
        "price": 4000,
        "image": "images/menus/yusin/bibim-guksu.webp"
      },
      {
        "group": "사이드",
        "name": "라면",
        "price": 5000,
        "image": "images/menus/yusin/ramyeon.webp"
      },
      {
        "group": "사이드",
        "name": "계란탕",
        "price": 4000,
        "image": "images/menus/yusin/egg-soup.webp"
      },
      {
        "group": "사이드",
        "name": "김치찌개",
        "price": 5000,
        "image": "images/menus/yusin/kimchi-jjigae.webp"
      },
      {
        "group": "사이드",
        "name": "된장찌개",
        "price": 4000,
        "image": "images/menus/yusin/doenjang-jjigae.webp"
      },
      {
        "group": "사이드",
        "name": "볶음밥",
        "price": 3000,
        "image": "images/menus/yusin/fried-rice.webp"
      },
      {
        "group": "사이드",
        "name": "껍데기",
        "price": 4000,
        "image": "images/menus/yusin/pork-rind.webp"
      },
      {
        "group": "사이드",
        "name": "된장술밥",
        "price": 5000,
        "image": "images/menus/yusin/doenjang-sulbap.webp"
      },
      {
        "group": "사이드",
        "name": "공기밥+된장찌개",
        "price": 3000,
        "image": "images/menus/yusin/rice-doenjang-set.webp"
      },
      {
        "group": "사이드",
        "name": "공기밥",
        "price": 1000,
        "image": "images/menus/yusin/rice.webp"
      },
      {
        "group": "주류·음료",
        "name": "소주",
        "price": 5000,
        "image": "images/menus/yusin/soju.webp"
      },
      {
        "group": "주류·음료",
        "name": "맥주",
        "price": 5000,
        "image": "images/menus/yusin/beer.webp"
      },
      {
        "group": "주류·음료",
        "name": "청하",
        "price": 6000,
        "image": "images/menus/yusin/cheongha.webp"
      },
      {
        "group": "주류·음료",
        "name": "복분자",
        "price": 14000,
        "image": "images/menus/yusin/bokbunja.webp"
      },
      {
        "group": "주류·음료",
        "name": "막걸리",
        "price": 5000,
        "image": "images/menus/yusin/makgeolli-5000.webp"
      },
      {
        "group": "주류·음료",
        "name": "막걸리",
        "price": 4000,
        "image": "images/menus/yusin/makgeolli-4000.webp"
      },
      {
        "group": "주류·음료",
        "name": "음료",
        "price": 2000,
        "image": "images/menus/yusin/soft-drink.webp"
      }
    ]
  },
  "nanuri": {
    "name": "나누리",
    "category": "치킨·호프",
    "color": "#365C8D",
    "logo": "images/logos/nanuri-20261123-transparent.webp",
    "tagline": "반가운 사람들과 나누는 시간",
    "story": "\"1994년부터 이어온 한신대 앞의 추억\"\n\n1994년부터 한신대학교 앞을 지켜온 나누리는 학생들의 웃음과 추억이 함께하는 따뜻한 공간입니다.\n수업을 마친 학생들이 친구들과 모여 하루의 이야기를 나누고, 맛있는 음식과 함께 소중한 추억을 만들어 온 곳입니다.\n\n바삭한 후라이드치킨과 다양한 양념치킨, 푸짐한 안주에는 손님들에게 즐거운 시간을 선물하고 싶은 대표님의 정성이 담겨 있습니다.\n오랜 세월 한신대 학생들과 함께해 온 나누리는 단순한 주점을 넘어 청춘의 이야기가 쌓이는 사랑방입니다.\n\n“맛있는 음식으로 마음을 나누고, 소중한 사람들과 추억을 만드는 곳.”\n\n나누리 | Since 1994",
    "storyImage": "images/stores/nanuri-intro.webp",
    "address": "경기도 오산시 한신대길126, 1층",
    "phone": "010-6231-2935",
    "hours": "월요일-목요일 : 15:00 -04:00\n금요일 :  15:00 - 02:00\n토요일 :  19:00 - 01:00",
    "closedOn": "명절휴무",
    "menus": [
      {
        "group": "떡볶이·볶음",
        "name": "치즈떡볶이전골",
        "price": 15000,
        "image": "images/menus/nanuri/menu-001.webp"
      },
      {
        "group": "떡볶이·볶음",
        "name": "차돌떡볶이전골",
        "price": 15000,
        "image": "images/menus/nanuri/menu-002.webp"
      },
      {
        "group": "떡볶이·볶음",
        "name": "국물떡볶이",
        "price": 14000,
        "image": "images/menus/nanuri/menu-003.webp"
      },
      {
        "group": "떡볶이·볶음",
        "name": "무뼈닭발볶음",
        "price": 15000,
        "image": "images/menus/nanuri/menu-004.webp"
      },
      {
        "group": "떡볶이·볶음",
        "name": "국물무뼈닭발",
        "price": 15000,
        "image": "images/menus/nanuri/menu-005.webp"
      },
      {
        "group": "떡볶이·볶음",
        "name": "콩삼이",
        "price": 15000,
        "image": "images/menus/nanuri/menu-006.webp"
      },
      {
        "group": "떡볶이·볶음",
        "name": "삼겹살김치두루치기",
        "price": 18000,
        "image": "images/menus/nanuri/menu-007.webp"
      },
      {
        "group": "떡볶이·볶음",
        "name": "두부김치",
        "price": 15000,
        "image": "images/menus/nanuri/menu-008.webp"
      },
      {
        "group": "떡볶이·볶음",
        "name": "치즈계란말이",
        "price": 15000,
        "image": "images/menus/nanuri/menu-009.webp"
      },
      {
        "group": "떡볶이·볶음",
        "name": "치즈닭갈비볶음",
        "price": 15000,
        "image": "images/menus/nanuri/menu-010.webp"
      },
      {
        "group": "떡볶이·볶음",
        "name": "똥집소금구이",
        "price": 15000,
        "image": "images/menus/nanuri/menu-011.webp"
      },
      {
        "group": "구이·전",
        "name": "대하소금구이",
        "price": 15000,
        "image": "images/menus/nanuri/menu-012.webp"
      },
      {
        "group": "구이·전",
        "name": "모듬쏘세지",
        "price": 14000,
        "image": "images/menus/nanuri/menu-013.webp"
      },
      {
        "group": "구이·전",
        "name": "콘치즈구이",
        "price": 14000,
        "image": "images/menus/nanuri/menu-014.webp"
      },
      {
        "group": "구이·전",
        "name": "해물파전",
        "price": 13000,
        "image": "images/menus/nanuri/menu-015.webp"
      },
      {
        "group": "구이·전",
        "name": "김치전",
        "price": 13000,
        "image": "images/menus/nanuri/menu-016.webp"
      },
      {
        "group": "구이·전",
        "name": "치즈고기김치전",
        "price": 15000,
        "image": "images/menus/nanuri/menu-017.webp"
      },
      {
        "group": "튀김",
        "name": "버터갈릭감자튀김",
        "price": 15000,
        "image": "images/menus/nanuri/menu-018.webp"
      },
      {
        "group": "튀김",
        "name": "치즈스틱",
        "price": 14000,
        "image": "images/menus/nanuri/menu-019.webp"
      },
      {
        "group": "튀김",
        "name": "치킨너겟",
        "price": 14000,
        "image": "images/menus/nanuri/menu-020.webp"
      },
      {
        "group": "튀김",
        "name": "타코야끼",
        "price": 13000,
        "image": "images/menus/nanuri/menu-021.webp"
      },
      {
        "group": "치킨",
        "name": "후라이드치킨",
        "price": 19000,
        "image": "images/menus/nanuri/menu-022.webp"
      },
      {
        "group": "치킨",
        "name": "양념치킨",
        "price": 20000,
        "image": "images/menus/nanuri/menu-023.webp"
      },
      {
        "group": "치킨",
        "name": "파후라이드치킨",
        "price": 20000,
        "image": "images/menus/nanuri/menu-024.webp"
      },
      {
        "group": "치킨",
        "name": "순살치킨",
        "price": 18000,
        "image": "images/menus/nanuri/menu-025.webp"
      },
      {
        "group": "치킨",
        "name": "양념순살치킨",
        "price": 19000,
        "image": "images/menus/nanuri/menu-026.webp"
      },
      {
        "group": "치킨",
        "name": "파순살치킨",
        "price": 19000,
        "image": "images/menus/nanuri/menu-027.webp"
      },
      {
        "group": "치킨",
        "name": "뿌링클순살치킨",
        "price": 20000,
        "image": "images/menus/nanuri/menu-028.webp"
      },
      {
        "group": "치킨",
        "name": "간장마늘고추순살치킨",
        "price": 20000,
        "image": "images/menus/nanuri/menu-029.webp"
      },
      {
        "group": "치킨",
        "name": "치즈양념순살치킨",
        "price": 20000,
        "image": "images/menus/nanuri/menu-030.webp"
      },
      {
        "group": "찌개·탕·전골",
        "name": "누룽지계란탕",
        "price": 14000,
        "image": "images/menus/nanuri/menu-031.webp"
      },
      {
        "group": "찌개·탕·전골",
        "name": "얼큰오뎅탕",
        "price": 14000,
        "image": "images/menus/nanuri/menu-032.webp"
      },
      {
        "group": "찌개·탕·전골",
        "name": "쫄면순두부찌개",
        "price": 15000,
        "image": "images/menus/nanuri/menu-033.webp"
      },
      {
        "group": "찌개·탕·전골",
        "name": "치즈폭탄계란찜",
        "price": 14000,
        "image": "images/menus/nanuri/menu-034.webp"
      },
      {
        "group": "찌개·탕·전골",
        "name": "순두부해물짬뽕",
        "price": 17000,
        "image": "images/menus/nanuri/menu-035.webp"
      },
      {
        "group": "찌개·탕·전골",
        "name": "치즈부대찌개",
        "price": 18000,
        "image": "images/menus/nanuri/menu-036.webp"
      },
      {
        "group": "찌개·탕·전골",
        "name": "치즈해장파스타",
        "price": 18000,
        "image": "images/menus/nanuri/menu-037.webp"
      },
      {
        "group": "찌개·탕·전골",
        "name": "소곱창전골",
        "price": 20000,
        "image": "images/menus/nanuri/menu-038.webp"
      },
      {
        "group": "찌개·탕·전골",
        "name": "돼지김치짜글이",
        "price": 15000,
        "image": "images/menus/nanuri/menu-039.webp"
      },
      {
        "group": "찌개·탕·전골",
        "name": "조개탕",
        "price": 14000,
        "image": "images/menus/nanuri/menu-040.webp"
      },
      {
        "group": "찌개·탕·전골",
        "name": "곱도리탕",
        "price": 27000,
        "image": "images/menus/nanuri/menu-041.webp"
      },
      {
        "group": "찌개·탕·전골",
        "name": "순살닭도리탕",
        "price": 22000,
        "image": "images/menus/nanuri/menu-042.webp"
      },
      {
        "group": "찌개·탕·전골",
        "name": "마라차돌순두부",
        "price": 15000,
        "image": "images/menus/nanuri/menu-043.webp"
      },
      {
        "group": "안주·과일",
        "name": "자연산골뱅이",
        "price": 15000,
        "image": "images/menus/nanuri/menu-044.webp"
      },
      {
        "group": "안주·과일",
        "name": "한치 + 땅콩",
        "price": 15000,
        "image": "images/menus/nanuri/menu-045.webp"
      },
      {
        "group": "안주·과일",
        "name": "노가리",
        "price": 15000,
        "image": "images/menus/nanuri/menu-046.webp"
      },
      {
        "group": "안주·과일",
        "name": "육포 + 땅콩",
        "price": 15000,
        "image": "images/menus/nanuri/menu-047.webp"
      },
      {
        "group": "안주·과일",
        "name": "쥐포 + 땅콩",
        "price": 14000,
        "image": "images/menus/nanuri/menu-048.webp"
      },
      {
        "group": "안주·과일",
        "name": "먹태",
        "price": 15000,
        "image": "images/menus/nanuri/menu-049.webp"
      },
      {
        "group": "안주·과일",
        "name": "딸기우유화채",
        "price": 15000,
        "image": "images/menus/nanuri/menu-050.webp"
      },
      {
        "group": "안주·과일",
        "name": "망고화채",
        "price": 14000,
        "image": "images/menus/nanuri/menu-051.webp"
      },
      {
        "group": "안주·과일",
        "name": "황도",
        "price": 14000,
        "image": "images/menus/nanuri/menu-052.webp"
      },
      {
        "group": "안주·과일",
        "name": "계절과일",
        "price": 20000,
        "image": "images/menus/nanuri/menu-053.webp"
      },
      {
        "group": "식사·사이드",
        "name": "김치삼겹덮밥",
        "price": 7000,
        "image": "images/menus/nanuri/menu-054.webp"
      },
      {
        "group": "식사·사이드",
        "name": "얼큰해장라면",
        "price": 5000,
        "image": "images/menus/nanuri/menu-055.webp"
      },
      {
        "group": "식사·사이드",
        "name": "날치알주먹밥",
        "price": 5000,
        "image": "images/menus/nanuri/menu-056.webp"
      },
      {
        "group": "식사·사이드",
        "name": "물만두 30개",
        "price": 9000,
        "image": "images/menus/nanuri/menu-057.webp"
      },
      {
        "group": "식사·사이드",
        "name": "번데기탕",
        "price": 7000,
        "image": "images/menus/nanuri/menu-058.webp"
      },
      {
        "group": "식사·사이드",
        "name": "파인애플샤베트",
        "price": 8000,
        "image": "images/menus/nanuri/menu-059.webp"
      },
      {
        "group": "식사·사이드",
        "name": "샤인머스켓",
        "price": 10000,
        "image": "images/menus/nanuri/menu-060.webp"
      },
      {
        "group": "식사·사이드",
        "name": "파인애플 1줄",
        "price": 2000,
        "image": "images/menus/nanuri/menu-061.webp"
      },
      {
        "group": "식사·사이드",
        "name": "공기밥",
        "price": 1000,
        "image": "images/menus/nanuri/menu-062.webp"
      },
      {
        "group": "식사·사이드",
        "name": "햇반",
        "price": 1500,
        "image": "images/menus/nanuri/menu-063.webp"
      },
      {
        "group": "식사·사이드",
        "name": "치즈사리",
        "price": 2000,
        "image": "images/menus/nanuri/menu-064.webp"
      },
      {
        "group": "식사·사이드",
        "name": "라면사리",
        "price": 2000,
        "image": "images/menus/nanuri/menu-065.webp"
      },
      {
        "group": "식사·사이드",
        "name": "국수사리",
        "price": 2000,
        "image": "images/menus/nanuri/menu-066.webp"
      },
      {
        "group": "식사·사이드",
        "name": "우동사리",
        "price": 2000,
        "image": "images/menus/nanuri/menu-067.webp"
      },
      {
        "group": "맥주·막걸리",
        "name": "카스",
        "price": 5000,
        "image": "images/menus/nanuri/menu-068.webp"
      },
      {
        "group": "맥주·막걸리",
        "name": "켈리",
        "price": 5000,
        "image": "images/menus/nanuri/menu-069.webp"
      },
      {
        "group": "맥주·막걸리",
        "name": "테라",
        "price": 5000,
        "image": "images/menus/nanuri/menu-070.webp"
      },
      {
        "group": "맥주·막걸리",
        "name": "스텔라",
        "price": 4000,
        "image": "images/menus/nanuri/menu-071.webp"
      },
      {
        "group": "맥주·막걸리",
        "name": "무알콜맥주",
        "price": 5000,
        "image": "images/menus/nanuri/menu-072.webp"
      },
      {
        "group": "맥주·막걸리",
        "name": "생맥주 500cc",
        "price": 5000,
        "image": "images/menus/nanuri/menu-073.webp"
      },
      {
        "group": "맥주·막걸리",
        "name": "생맥주 2000cc",
        "price": 15000,
        "image": "images/menus/nanuri/menu-074.webp"
      },
      {
        "group": "맥주·막걸리",
        "name": "생맥주 3000cc",
        "price": 22000,
        "image": "images/menus/nanuri/menu-075.webp"
      },
      {
        "group": "맥주·막걸리",
        "name": "지평막걸리",
        "price": 5000,
        "image": "images/menus/nanuri/menu-076.webp"
      },
      {
        "group": "소주·하이볼",
        "name": "참이슬",
        "price": 5000,
        "image": "images/menus/nanuri/menu-077.webp"
      },
      {
        "group": "소주·하이볼",
        "name": "처음처럼",
        "price": 5000,
        "image": "images/menus/nanuri/menu-078.webp"
      },
      {
        "group": "소주·하이볼",
        "name": "진로",
        "price": 5000,
        "image": "images/menus/nanuri/menu-079.webp"
      },
      {
        "group": "소주·하이볼",
        "name": "새로",
        "price": 5000,
        "image": "images/menus/nanuri/menu-080.webp"
      },
      {
        "group": "소주·하이볼",
        "name": "새로 살구",
        "price": 5000,
        "image": "images/menus/nanuri/menu-081.webp"
      },
      {
        "group": "소주·하이볼",
        "name": "새로 다래",
        "price": 5000,
        "image": "images/menus/nanuri/menu-082.webp"
      },
      {
        "group": "소주·하이볼",
        "name": "새로 오미자",
        "price": 5000,
        "image": "images/menus/nanuri/menu-083.webp"
      },
      {
        "group": "소주·하이볼",
        "name": "석류소주",
        "price": 5000,
        "image": "images/menus/nanuri/menu-084.webp"
      },
      {
        "group": "소주·하이볼",
        "name": "청하",
        "price": 6000,
        "image": "images/menus/nanuri/menu-085.webp"
      },
      {
        "group": "소주·하이볼",
        "name": "별빛청하",
        "price": 6000,
        "image": "images/menus/nanuri/menu-086.webp"
      },
      {
        "group": "소주·하이볼",
        "name": "매화수",
        "price": 6000,
        "image": "images/menus/nanuri/menu-087.webp"
      },
      {
        "group": "소주·하이볼",
        "name": "하이볼",
        "price": 6000,
        "image": "images/menus/nanuri/menu-088.webp"
      },
      {
        "group": "소주·하이볼",
        "name": "칵테일과일소주 병",
        "price": 5000,
        "image": "images/menus/nanuri/menu-089.webp"
      },
      {
        "group": "소주·하이볼",
        "name": "칵테일과일소주 피처",
        "price": 12000,
        "image": "images/menus/nanuri/menu-090.webp"
      },
      {
        "group": "음료",
        "name": "콜라 작은 페트",
        "price": 2000,
        "image": "images/menus/nanuri/menu-091.webp"
      },
      {
        "group": "음료",
        "name": "콜라 큰 페트",
        "price": 4000,
        "image": "images/menus/nanuri/menu-092.webp"
      },
      {
        "group": "음료",
        "name": "제로콜라 작은 페트",
        "price": 2000,
        "image": "images/menus/nanuri/menu-093.webp"
      },
      {
        "group": "음료",
        "name": "제로콜라 큰 페트",
        "price": 4000,
        "image": "images/menus/nanuri/menu-094.webp"
      },
      {
        "group": "음료",
        "name": "사이다 작은 페트",
        "price": 2000,
        "image": "images/menus/nanuri/menu-095.webp"
      },
      {
        "group": "음료",
        "name": "사이다 큰 페트",
        "price": 4000,
        "image": "images/menus/nanuri/menu-096.webp"
      },
      {
        "group": "음료",
        "name": "환타",
        "price": 2000,
        "image": "images/menus/nanuri/menu-097.webp"
      },
      {
        "group": "음료",
        "name": "토닉워터",
        "price": 2000,
        "image": "images/menus/nanuri/menu-098.webp"
      }
    ]
  },
  "yangsan": {
    "name": "양산골",
    "category": "주점",
    "color": "#256D55",
    "logo": "images/logos/yangsan-20261117-transparent.webp",
    "tagline": "청춘이 머물다 가고, 추억이 다시 찾아오는 곳",
    "story": "양산골 주막 – 청춘이 머물고, 추억이 다시 찾아오는 곳\n\n2007년부터 한신대학교 앞을 지켜온 양산골 주막은 학생들의 웃음과 고민, 꿈과 추억이 쌓여 있는 따뜻한 사랑방입니다.\n신입생 시절 처음 찾아온 학생들이 졸업 후 명함과 청첩장을 들고 다시 방문하고, 시간이 흘러 가족과 함께 찾아오는 특별한 인연이 이어지는 곳입니다.\n\n대표님은 이러한 만남을 가장 큰 보람으로 여기며, 학생들이 언제든 편안하게 머물 수 있는 공간을 만들고자 합니다.\n정성 가득한 음식과 벽면에 남겨진 학생들의 메시지, 오랜 공연 포스터에는 양산골이 함께한 청춘의 시간이 담겨 있습니다.\n\n“한신대의 어제와 오늘, 그리고 내일의 청춘이 만나는 곳.”\n\n양산골 주막 | Since 2007",
    "storyImage": "images/stores/yangsan-intro-20261117.webp",
    "address": "경기도 오산시 한신대길 113 (양산동 375)",
    "phone": "031-377-7371",
    "hours": "주중(월~금): 15:00 - 02:00\n주말(토~일): 16:00 - 24:00",
    "closedOn": "첫째, 셋째 주 일요일 휴무, 명절 휴무",
    "link": "https://naver.me/FHlfiYBH",
    "menus": [
      {
        "group": "식사·간단 안주",
        "name": "잔치국수",
        "price": 6000,
        "image": "images/menus/yangsan/janchi-guksu.webp"
      },
      {
        "group": "식사·간단 안주",
        "name": "추억의도시락",
        "price": 6000,
        "image": "images/menus/yangsan/dosirak.webp"
      },
      {
        "group": "식사·간단 안주",
        "name": "누룽지탕",
        "price": 6000,
        "image": "images/menus/yangsan/nurungji.webp"
      },
      {
        "group": "식사·간단 안주",
        "name": "추억의소세지",
        "price": 6000,
        "image": "images/menus/yangsan/pink-sausage.webp"
      },
      {
        "group": "식사·간단 안주",
        "name": "계란찜",
        "price": 10000,
        "image": "images/menus/yangsan/gyeranjjim.webp"
      },
      {
        "group": "식사·간단 안주",
        "name": "뻔데기탕",
        "price": 8000,
        "image": "images/menus/yangsan/beondegi.webp"
      },
      {
        "group": "식사·간단 안주",
        "name": "왕돈가스",
        "price": 13000,
        "image": "images/menus/yangsan/donkatsu.webp"
      },
      {
        "group": "식사·간단 안주",
        "name": "도토리묵무침",
        "price": 15000,
        "image": "images/menus/yangsan/acorn-jelly.webp"
      },
      {
        "group": "식사·간단 안주",
        "name": "계란말이",
        "price": 13000,
        "image": "images/menus/yangsan/egg-roll.webp"
      },
      {
        "group": "식사·간단 안주",
        "name": "치즈계란말이",
        "price": 15000,
        "image": "images/menus/yangsan/cheese-egg-roll.webp"
      },
      {
        "group": "볶음·무침",
        "name": "모래집볶음",
        "price": 15000,
        "image": "images/menus/yangsan/gizzard-stir.webp"
      },
      {
        "group": "볶음·무침",
        "name": "소세지야채볶음",
        "price": 15000,
        "image": "images/menus/yangsan/sausage-stir.webp"
      },
      {
        "group": "볶음·무침",
        "name": "무뼈닭발",
        "price": 15000,
        "image": "images/menus/yangsan/boneless-feet.webp"
      },
      {
        "group": "볶음·무침",
        "name": "오징어볶음+사리",
        "price": 18000,
        "image": "images/menus/yangsan/squid-noodles.webp"
      },
      {
        "group": "볶음·무침",
        "name": "낙지볶음+사리",
        "price": 18000,
        "image": "images/menus/yangsan/octopus-noodles.webp"
      },
      {
        "group": "볶음·무침",
        "name": "골뱅이무침+사리",
        "price": 18000,
        "image": "images/menus/yangsan/whelk-noodles.webp"
      },
      {
        "group": "볶음·무침",
        "name": "핫모듬소세지",
        "price": 15000,
        "image": "images/menus/yangsan/hot-sausages.webp"
      },
      {
        "group": "볶음·무침",
        "name": "오돌뼈+쫄면",
        "price": 16000,
        "image": "images/menus/yangsan/cartilage-jjolmyeon.webp"
      },
      {
        "group": "볶음·무침",
        "name": "김치삼겹두루치기",
        "price": 17000,
        "image": "images/menus/yangsan/kimchi-pork.webp"
      },
      {
        "group": "볶음·무침",
        "name": "돼지껍데기볶음",
        "price": 15000,
        "image": "images/menus/yangsan/pork-skin.webp"
      },
      {
        "group": "탕·찌개",
        "name": "참치찌개",
        "price": 18000,
        "image": "images/menus/yangsan/tuna-stew.webp"
      },
      {
        "group": "탕·찌개",
        "name": "부대찌개",
        "price": 18000,
        "image": "images/menus/yangsan/budae-stew.webp"
      },
      {
        "group": "탕·찌개",
        "name": "김치찌개",
        "price": 18000,
        "image": "images/menus/yangsan/kimchi-stew.webp"
      },
      {
        "group": "탕·찌개",
        "name": "오뎅탕",
        "price": 13000,
        "image": "images/menus/yangsan/fishcake-soup.webp"
      },
      {
        "group": "탕·찌개",
        "name": "알탕",
        "price": 30000,
        "image": "images/menus/yangsan/roe-soup.webp"
      },
      {
        "group": "탕·찌개",
        "name": "닭볶음탕",
        "price": 35000,
        "image": "images/menus/yangsan/dakbokkeum.webp"
      },
      {
        "group": "치킨",
        "name": "훈제치킨",
        "price": 19000,
        "image": "images/menus/yangsan/smoked-chicken.webp"
      },
      {
        "group": "치킨",
        "name": "후라이드치킨",
        "price": 19000,
        "image": "images/menus/yangsan/fried-chicken.webp"
      },
      {
        "group": "치킨",
        "name": "양념치킨",
        "price": 20000,
        "image": "images/menus/yangsan/yangnyeom-chicken.webp"
      },
      {
        "group": "치킨",
        "name": "마늘치킨",
        "price": 20000,
        "image": "images/menus/yangsan/garlic-chicken.webp"
      },
      {
        "group": "치킨",
        "name": "간장마늘치킨",
        "price": 20000,
        "image": "images/menus/yangsan/soy-garlic-chicken.webp"
      },
      {
        "group": "마른안주·튀김",
        "name": "노가리",
        "price": 14000,
        "image": "images/menus/yangsan/nogari.webp"
      },
      {
        "group": "마른안주·튀김",
        "name": "오징어+땅콩",
        "price": 15000,
        "image": "images/menus/yangsan/squid-peanuts.webp"
      },
      {
        "group": "마른안주·튀김",
        "name": "반건오징어",
        "price": 16000,
        "image": "images/menus/yangsan/half-dried-squid.webp"
      },
      {
        "group": "마른안주·튀김",
        "name": "한치구이",
        "price": 16000,
        "image": "images/menus/yangsan/hanchi.webp"
      },
      {
        "group": "마른안주·튀김",
        "name": "감자튀김",
        "price": 13000,
        "image": "images/menus/yangsan/fries.webp"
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
        "image": "images/menus/yangsan/shrimp-tempura.webp"
      },
      {
        "group": "마른안주·튀김",
        "name": "육포",
        "price": 15000,
        "image": "images/menus/yangsan/jerky.webp"
      },
      {
        "group": "마른안주·튀김",
        "name": "황태채구이(먹태)",
        "price": 13000,
        "image": "images/menus/yangsan/pollock-strips.webp"
      },
      {
        "group": "전·별미",
        "name": "치즈감자전",
        "price": 16000,
        "image": "images/menus/yangsan/cheese-potato-pancake-20261204.webp",
        "imageIsAi": true
      },
      {
        "group": "전·별미",
        "name": "두부김치",
        "price": 15000,
        "image": "images/menus/yangsan/tofu-kimchi.webp"
      },
      {
        "group": "전·별미",
        "name": "부추전",
        "price": 14000,
        "image": "images/menus/yangsan/chive-pancake.webp"
      },
      {
        "group": "전·별미",
        "name": "김치전",
        "price": 14000,
        "image": "images/menus/yangsan/kimchi-pancake.webp"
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
        "image": "images/menus/yangsan/mungbean-pancake.webp"
      },
      {
        "group": "전·별미",
        "name": "감자전",
        "price": 14000,
        "image": "images/menus/yangsan/potato-pancake.webp"
      },
      {
        "group": "전·별미",
        "name": "콘치즈",
        "price": 14000,
        "image": "images/menus/yangsan/corn-cheese.webp"
      },
      {
        "group": "전·별미",
        "name": "제육볶음",
        "price": 18000,
        "image": "images/menus/yangsan/jeyuk.webp"
      },
      {
        "group": "신메뉴·계절 메뉴",
        "name": "물냉면",
        "price": 6000,
        "image": "images/menus/yangsan/cold-noodles.webp"
      },
      {
        "group": "신메뉴·계절 메뉴",
        "name": "옛날떡볶이",
        "price": 13000,
        "image": "images/menus/yangsan/tteokbokki.webp"
      },
      {
        "group": "추가 메뉴",
        "name": "사리",
        "price": 2000,
        "image": "images/menus/yangsan/noodle-extra.webp"
      },
      {
        "group": "추가 메뉴",
        "name": "라면",
        "price": 5000,
        "image": "images/menus/yangsan/ramyeon.webp"
      },
      {
        "group": "추가 메뉴",
        "name": "볶음밥",
        "price": 3000,
        "image": "images/menus/yangsan/fried-rice.webp"
      },
      {
        "group": "추가 메뉴",
        "name": "공기밥",
        "price": 1000,
        "image": "images/menus/yangsan/rice.webp"
      },
      {
        "group": "음료",
        "name": "음료수",
        "price": 2500,
        "image": "images/menus/yangsan/soft-drink-20261202.webp",
        "imageIsAi": true
      },
      {
        "group": "주류",
        "name": "복분자주",
        "price": 15000,
        "image": "images/menus/yangsan/bokbunja-20261202.webp",
        "imageIsAi": true
      },
      {
        "group": "주류",
        "name": "뽕주",
        "price": 8000,
        "image": "images/menus/yangsan/ppongju-20261202.webp",
        "imageIsAi": true
      },
      {
        "group": "주류",
        "name": "죽통주",
        "price": 8000,
        "image": "images/menus/yangsan/juktongju-20261202.webp",
        "imageIsAi": true
      },
      {
        "group": "주류",
        "name": "청하",
        "price": 6000,
        "image": "images/menus/yangsan/cheongha-20261202.webp",
        "imageIsAi": true
      },
      {
        "group": "주류",
        "name": "한라산",
        "price": 6000,
        "image": "images/menus/yangsan/hallasan-20261202.webp",
        "imageIsAi": true
      },
      {
        "group": "주류",
        "name": "병맥주",
        "price": 5000,
        "image": "images/menus/yangsan/bottled-beer-20261202.webp",
        "imageIsAi": true
      },
      {
        "group": "주류",
        "name": "매화수",
        "price": 6000,
        "image": "images/menus/yangsan/maehwasu-20261202.webp",
        "imageIsAi": true
      },
      {
        "group": "주류",
        "name": "소주",
        "price": 5000,
        "image": "images/menus/yangsan/soju-20261202.webp",
        "imageIsAi": true
      },
      {
        "group": "주류",
        "name": "막걸리 (한잔)",
        "price": 2000,
        "image": "images/menus/yangsan/makgeolli-jar-20261202.webp",
        "imageIsAi": true
      },
      {
        "group": "주류",
        "name": "막걸리 (반되)",
        "price": 4000,
        "image": "images/menus/yangsan/makgeolli-jar-20261202.webp",
        "imageIsAi": true
      },
      {
        "group": "주류",
        "name": "막걸리 (한되)",
        "price": 7000,
        "image": "images/menus/yangsan/makgeolli-jar-20261202.webp",
        "imageIsAi": true
      },
      {
        "group": "주류",
        "name": "막걸리 (큰되)",
        "price": 9000,
        "image": "images/menus/yangsan/makgeolli-jar-20261202.webp",
        "imageIsAi": true
      }
    ]
  },
  "jjimdak": {
    "name": "내가 찜한 닭",
    "category": "닭요리",
    "color": "#CA633A",
    "logo": "images/logos/jjimdak-2014-20261202-transparent.webp",
    "tagline": "오늘 함께 먹고 싶은 닭요리",
    "story": "한신대 앞, 정성이 담긴 따뜻한 한 끼 ‘내가찜한닭’\n\n한신대학교 앞, 맛있는 찜닭 한 그릇에 따뜻한 마음까지 담아내는 작은 찜닭집 ‘내가찜한닭’.\n친근한 사장님이 홀로 운영하는 아담한 가게지만, 음식에 담긴 정성과 맛만큼은 결코 작지 않습니다.\n\n메뉴는 단출하지만, 그만큼 한 그릇 한 그릇에 깊은 맛과 정성을 담아냅니다.\n\n대표 메뉴인 안동찜닭은 짭조름한 간장 양념과 은은한 달콤함이 조화롭게 어우러져 남녀노소 누구나 부담 없이 즐길 수 있습니다. 고추장찜닭은 기분 좋은 매콤함으로 입맛을 돋우고, 지친 하루의 스트레스까지 날려줍니다.\n\n특히 화학조미료를 사용하지 않고 조리하며, 순살 메뉴에는 오직 부드러운 닭다리살만 사용하는 것이 이곳의 특별한 고집입니다.\n취향에 따라 매운맛을 조절할 수 있고, 모든 메뉴는 포장과 배달도 가능해 언제 어디서든 맛있는 찜닭을 즐길 수 있습니다.\n\n수업을 마치고 든든한 한 끼가 생각나는 날, 친구들과 맛있는 음식을 나누고 싶은 날.\n\n사장님의 따뜻한 인사와 정성이 담긴 찜닭 한 그릇이 기다리는 곳, ‘내가찜한닭’에서 오늘의 허기를 행복으로 채워보세요.\n\n“한 그릇의 찜닭에 정성을 담고, 따뜻한 한 끼에 마음을 더합니다.”\n\n내가 찜한 닭 | Since 2014",
    "storyImage": "images/stores/jjimdak-intro.webp",
    "address": "경기 오산시 양산로 347, 1층",
    "phone": "031-372-2356",
    "hours": "11:00 - 22:00",
    "closedOn": "방학 기간이나 개인 사정에 따른 임시 휴무 또는 영업시간 변경이 있을 수 있으므로, 방문 전 매장 전화로 문의 바랍니다.",
    "link": "https://naver.me/xB7f91Ez",
    "menus": [
      {
        "group": "찜닭",
        "name": "안동찜닭 (소)",
        "price": 21000,
        "image": "images/menus/jjimdak/andong-bone.webp"
      },
      {
        "group": "찜닭",
        "name": "안동찜닭 (중)",
        "price": 28000,
        "image": "images/menus/jjimdak/andong-bone.webp"
      },
      {
        "group": "찜닭",
        "name": "안동찜닭 (대)",
        "price": 35000,
        "image": "images/menus/jjimdak/andong-bone.webp"
      },
      {
        "group": "찜닭",
        "name": "고추장찜닭 (소)",
        "price": 21000,
        "image": "images/menus/jjimdak/gochujang-bone.webp"
      },
      {
        "group": "찜닭",
        "name": "고추장찜닭 (중)",
        "price": 28000,
        "image": "images/menus/jjimdak/gochujang-bone.webp"
      },
      {
        "group": "찜닭",
        "name": "고추장찜닭 (대)",
        "price": 35000,
        "image": "images/menus/jjimdak/gochujang-bone.webp"
      },
      {
        "group": "찜닭",
        "name": "순살안동찜닭 (소)",
        "price": 21000,
        "image": "images/menus/jjimdak/andong-boneless.webp"
      },
      {
        "group": "찜닭",
        "name": "순살안동찜닭 (중)",
        "price": 28000,
        "image": "images/menus/jjimdak/andong-boneless.webp"
      },
      {
        "group": "찜닭",
        "name": "순살안동찜닭 (대)",
        "price": 35000,
        "image": "images/menus/jjimdak/andong-boneless.webp"
      },
      {
        "group": "찜닭",
        "name": "순살고추장찜닭 (소)",
        "price": 21000,
        "image": "images/menus/jjimdak/gochujang-boneless.webp"
      },
      {
        "group": "찜닭",
        "name": "순살고추장찜닭 (중)",
        "price": 28000,
        "image": "images/menus/jjimdak/gochujang-boneless.webp"
      },
      {
        "group": "찜닭",
        "name": "순살고추장찜닭 (대)",
        "price": 35000,
        "image": "images/menus/jjimdak/gochujang-boneless.webp"
      },
      {
        "group": "찜닭",
        "name": "치즈순살찜닭 (소)",
        "price": 23000,
        "image": "images/menus/jjimdak/cheese-boneless.webp"
      },
      {
        "group": "찜닭",
        "name": "치즈순살찜닭 (중)",
        "price": 31000,
        "image": "images/menus/jjimdak/cheese-boneless.webp"
      },
      {
        "group": "찜닭",
        "name": "치즈순살찜닭 (대)",
        "price": 38000,
        "image": "images/menus/jjimdak/cheese-boneless.webp"
      },
      {
        "group": "추가 메뉴",
        "name": "치즈떡",
        "price": 2000,
        "image": "images/menus/jjimdak/cheese-tteok.webp"
      },
      {
        "group": "추가 메뉴",
        "name": "만두",
        "price": 2000,
        "image": "images/menus/jjimdak/mandu.webp"
      },
      {
        "group": "추가 메뉴",
        "name": "라면",
        "price": 2000,
        "image": "images/menus/jjimdak/ramyeon.webp"
      },
      {
        "group": "추가 메뉴",
        "name": "치즈토핑",
        "price": 4000,
        "image": "images/menus/jjimdak/cheese.webp"
      },
      {
        "group": "추가 메뉴",
        "name": "공기밥",
        "price": 1000,
        "image": "images/menus/jjimdak/rice.webp"
      },
      {
        "group": "추가 메뉴",
        "name": "감자",
        "price": 2500,
        "image": "images/menus/jjimdak/potato.webp"
      },
      {
        "group": "추가 메뉴",
        "name": "쌀떡",
        "price": 2000,
        "image": "images/menus/jjimdak/rice-tteok.webp"
      },
      {
        "group": "추가 메뉴",
        "name": "밀떡",
        "price": 2000,
        "image": "images/menus/jjimdak/wheat-tteok.webp"
      },
      {
        "group": "주류·음료",
        "name": "소주",
        "price": 5000,
        "image": "images/menus/jjimdak/soju.webp"
      },
      {
        "group": "주류·음료",
        "name": "맥주",
        "price": 5000,
        "image": "images/menus/jjimdak/beer.webp"
      },
      {
        "group": "주류·음료",
        "name": "음료수",
        "price": 2000,
        "image": "images/menus/jjimdak/drink.webp"
      },
      {
        "group": "주류·음료",
        "name": "음료수 (대)",
        "price": 3500,
        "image": "images/menus/jjimdak/drink-large.webp"
      }
    ]
  }
}
