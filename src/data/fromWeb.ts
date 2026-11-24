// 교수님 웹(hanshin-dreamway.sonicdutchcoffee.chatgpt.site)에 올라온 매장 정보를 그대로 옮긴 것입니다.
// 2026-11-24에 가져왔습니다. 메뉴가 있는 매장: 장금이네 순대국, 테리로제, 유신이네, 양산골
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
    "tagline": "오늘의 식탁에 더하는 로제빛",
    "menus": [
      {
        "group": "떡볶이",
        "name": "로제 떡볶이 (1–2인)",
        "price": 11000,
        "image": "images/menus/terirose/rose-tteokbokki.webp",
        "imageIsAi": true
      },
      {
        "group": "떡볶이",
        "name": "로제 떡볶이 (3–4인)",
        "price": 21000,
        "image": "images/menus/terirose/rose-tteokbokki.webp",
        "imageIsAi": true
      },
      {
        "group": "떡볶이",
        "name": "투움바 떡볶이 (1–2인)",
        "image": "images/menus/terirose/toowoomba-tteokbokki.webp",
        "imageIsAi": true
      },
      {
        "group": "떡볶이",
        "name": "투움바 떡볶이 (3–4인)",
        "price": 22000,
        "image": "images/menus/terirose/toowoomba-tteokbokki.webp",
        "imageIsAi": true
      },
      {
        "group": "떡볶이",
        "name": "마라로제 떡볶이 (1–2인)",
        "image": "images/menus/terirose/mala-rose-tteokbokki.webp",
        "imageIsAi": true
      },
      {
        "group": "떡볶이",
        "name": "마라로제 떡볶이 (3–4인)",
        "image": "images/menus/terirose/mala-rose-tteokbokki.webp",
        "imageIsAi": true
      },
      {
        "group": "떡볶이",
        "name": "마라국물 떡볶이 (1–2인)",
        "price": 11500,
        "image": "images/menus/terirose/mala-soup-tteokbokki.webp",
        "imageIsAi": true
      },
      {
        "group": "떡볶이",
        "name": "마라국물 떡볶이 (3–4인)",
        "price": 21000,
        "image": "images/menus/terirose/mala-soup-tteokbokki.webp",
        "imageIsAi": true
      },
      {
        "group": "떡볶이",
        "name": "트러플 떡볶이 (1–2인)",
        "price": 11000,
        "image": "images/menus/terirose/truffle-tteokbokki.webp",
        "imageIsAi": true
      },
      {
        "group": "떡볶이",
        "name": "트러플 떡볶이 (3–4인)",
        "price": 21000,
        "image": "images/menus/terirose/truffle-tteokbokki.webp",
        "imageIsAi": true
      },
      {
        "group": "떡볶이",
        "name": "국물 떡볶이 (1–2인)",
        "price": 8000,
        "image": "images/menus/terirose/soup-tteokbokki.webp",
        "imageIsAi": true
      },
      {
        "group": "떡볶이",
        "name": "국물 떡볶이 (3–4인)",
        "price": 16000,
        "image": "images/menus/terirose/soup-tteokbokki.webp",
        "imageIsAi": true
      },
      {
        "group": "떡볶이",
        "name": "짜장 떡볶이 (1–2인)",
        "price": 8000,
        "image": "images/menus/terirose/jjajang-tteokbokki.webp",
        "imageIsAi": true
      },
      {
        "group": "떡볶이",
        "name": "짜장 떡볶이 (3–4인)",
        "price": 16000,
        "image": "images/menus/terirose/jjajang-tteokbokki.webp",
        "imageIsAi": true
      },
      {
        "group": "파스타",
        "name": "크림 파스타",
        "price": 11000,
        "image": "images/menus/terirose/cream-pasta.webp",
        "imageIsAi": true
      },
      {
        "group": "파스타",
        "name": "미트볼 파스타",
        "price": 11000,
        "image": "images/menus/terirose/meatball-pasta.webp",
        "imageIsAi": true
      },
      {
        "group": "파스타",
        "name": "트러플 파스타",
        "price": 12000,
        "image": "images/menus/terirose/truffle-pasta.webp",
        "imageIsAi": true
      },
      {
        "group": "파스타",
        "name": "투움바 파스타",
        "price": 12000,
        "image": "images/menus/terirose/toowoomba-pasta.webp",
        "imageIsAi": true
      },
      {
        "group": "파스타",
        "name": "우삼겹 파스타",
        "price": 13500,
        "image": "images/menus/terirose/beef-pasta.webp",
        "imageIsAi": true
      },
      {
        "group": "파스타",
        "name": "마라 국물 파스타",
        "price": 11500,
        "image": "images/menus/terirose/mala-soup-pasta.webp",
        "imageIsAi": true
      },
      {
        "group": "파스타",
        "name": "마라 대패 국물 파스타",
        "price": 13500,
        "image": "images/menus/terirose/mala-pork-soup-pasta.webp",
        "imageIsAi": true
      },
      {
        "group": "파스타",
        "name": "마라 크림 파스타",
        "price": 13500,
        "image": "images/menus/terirose/mala-cream-pasta.webp",
        "imageIsAi": true
      },
      {
        "group": "떡도리탕",
        "name": "고추장떡도리탕",
        "price": 11500,
        "image": "images/menus/terirose/gochujang-tteokdoritang.webp",
        "imageIsAi": true
      },
      {
        "group": "떡도리탕",
        "name": "간장떡도리탕",
        "price": 11500,
        "image": "images/menus/terirose/soy-tteokdoritang.webp",
        "imageIsAi": true
      },
      {
        "group": "떡도리탕",
        "name": "로제떡도리탕",
        "price": 13500,
        "image": "images/menus/terirose/rose-tteokdoritang.webp",
        "imageIsAi": true
      },
      {
        "group": "떡도리탕",
        "name": "마라떡도리탕",
        "price": 13500,
        "image": "images/menus/terirose/mala-tteokdoritang.webp",
        "imageIsAi": true
      },
      {
        "group": "튀김",
        "name": "매콤김말이",
        "price": 2500,
        "image": "images/menus/terirose/spicy-gimmari.webp",
        "imageIsAi": true
      },
      {
        "group": "튀김",
        "name": "대게살",
        "price": 3500,
        "image": "images/menus/terirose/crab-fry.webp",
        "imageIsAi": true
      },
      {
        "group": "튀김",
        "name": "새우링",
        "price": 3500,
        "image": "images/menus/terirose/shrimp-rings.webp",
        "imageIsAi": true
      },
      {
        "group": "튀김",
        "name": "감자고로케",
        "price": 3000,
        "image": "images/menus/terirose/potato-croquettes.webp",
        "imageIsAi": true
      },
      {
        "group": "튀김",
        "name": "오징어",
        "price": 2500,
        "image": "images/menus/terirose/squid-fry.webp",
        "imageIsAi": true
      },
      {
        "group": "튀김",
        "name": "왕새우",
        "price": 4000,
        "image": "images/menus/terirose/king-shrimp-fry.webp",
        "imageIsAi": true
      },
      {
        "group": "튀김",
        "name": "치즈볼",
        "price": 1500,
        "image": "images/menus/terirose/cheese-balls.webp",
        "imageIsAi": true
      },
      {
        "group": "튀김",
        "name": "만두",
        "price": 2000,
        "image": "images/menus/terirose/dumplings.webp",
        "imageIsAi": true
      },
      {
        "group": "튀김",
        "name": "해쉬브라운",
        "price": 2000,
        "image": "images/menus/terirose/hash-browns.webp",
        "imageIsAi": true
      },
      {
        "group": "튀김",
        "name": "핫도그",
        "price": 1500,
        "image": "images/menus/terirose/corn-dog.webp",
        "imageIsAi": true
      },
      {
        "group": "튀김",
        "name": "고구마",
        "price": 3500,
        "image": "images/menus/terirose/sweet-potato-fry.webp",
        "imageIsAi": true
      },
      {
        "group": "튀김",
        "name": "야채",
        "price": 2000,
        "image": "images/menus/terirose/vegetable-fritters.webp",
        "imageIsAi": true
      },
      {
        "group": "튀김",
        "name": "고구마치즈스틱",
        "price": 3000,
        "image": "images/menus/terirose/sweet-potato-cheese-sticks.webp",
        "imageIsAi": true
      },
      {
        "group": "튀김",
        "name": "똥집후라이드",
        "price": 5000,
        "image": "images/menus/terirose/gizzard-fry.webp",
        "imageIsAi": true
      },
      {
        "group": "튀김",
        "name": "버갈감튀",
        "price": 5500,
        "image": "images/menus/terirose/butter-garlic-fries.webp",
        "imageIsAi": true
      },
      {
        "group": "튀김",
        "name": "버갈옥튀",
        "price": 5500,
        "image": "images/menus/terirose/butter-garlic-corn.webp",
        "imageIsAi": true
      },
      {
        "group": "튀김",
        "name": "소떡소떡",
        "price": 6500,
        "image": "images/menus/terirose/sotteok.webp",
        "imageIsAi": true
      },
      {
        "group": "튀김",
        "name": "튀김세트",
        "price": 6500,
        "image": "images/menus/terirose/fried-set.webp",
        "imageIsAi": true
      },
      {
        "group": "덮밥·볶음밥",
        "name": "고추장우삼겹덮밥",
        "price": 11000,
        "image": "images/menus/terirose/gochujang-beef-rice.webp",
        "imageIsAi": true
      },
      {
        "group": "덮밥·볶음밥",
        "name": "간장우삼겹덮밥",
        "price": 11000,
        "image": "images/menus/terirose/soy-beef-rice.webp",
        "imageIsAi": true
      },
      {
        "group": "덮밥·볶음밥",
        "name": "마라우삼겹덮밥",
        "price": 11000,
        "image": "images/menus/terirose/mala-beef-rice.webp",
        "imageIsAi": true
      },
      {
        "group": "덮밥·볶음밥",
        "name": "닭볶음덮밥",
        "price": 10500,
        "image": "images/menus/terirose/chicken-stir-rice.webp",
        "imageIsAi": true
      },
      {
        "group": "덮밥·볶음밥",
        "name": "치킨마요덮밥",
        "price": 9000,
        "image": "images/menus/terirose/chicken-mayo-rice.webp",
        "imageIsAi": true
      },
      {
        "group": "덮밥·볶음밥",
        "name": "불맛고기김치볶음밥",
        "price": 9000,
        "image": "images/menus/terirose/kimchi-meat-fried-rice.webp",
        "imageIsAi": true
      },
      {
        "group": "덮밥·볶음밥",
        "name": "간장대패덮밥",
        "price": 10500,
        "image": "images/menus/terirose/soy-pork-rice.webp",
        "imageIsAi": true
      },
      {
        "group": "덮밥·볶음밥",
        "name": "고추장대패덮밥",
        "price": 10500,
        "image": "images/menus/terirose/gochujang-pork-rice.webp",
        "imageIsAi": true
      },
      {
        "group": "덮밥·볶음밥",
        "name": "마라대패덮밥",
        "price": 10500,
        "image": "images/menus/terirose/mala-pork-rice.webp",
        "imageIsAi": true
      },
      {
        "group": "덮밥·볶음밥",
        "name": "찜닭덮밥",
        "price": 10500,
        "image": "images/menus/terirose/jjimdak-rice.webp",
        "imageIsAi": true
      },
      {
        "group": "덮밥·볶음밥",
        "name": "참치김치덮밥",
        "price": 8000,
        "image": "images/menus/terirose/tuna-kimchi-rice.webp",
        "imageIsAi": true
      },
      {
        "group": "셀프주먹밥·뿌린시리즈",
        "name": "김가루밥",
        "price": 3500,
        "image": "images/menus/terirose/seaweed-rice.webp",
        "imageIsAi": true
      },
      {
        "group": "셀프주먹밥·뿌린시리즈",
        "name": "날치알밥",
        "price": 4500,
        "image": "images/menus/terirose/flyingfish-roe-rice.webp",
        "imageIsAi": true
      },
      {
        "group": "셀프주먹밥·뿌린시리즈",
        "name": "스팸마요",
        "price": 4000,
        "image": "images/menus/terirose/spam-mayo-rice.webp",
        "imageIsAi": true
      },
      {
        "group": "셀프주먹밥·뿌린시리즈",
        "name": "참치마요",
        "price": 4000,
        "image": "images/menus/terirose/tuna-mayo-rice.webp",
        "imageIsAi": true
      },
      {
        "group": "셀프주먹밥·뿌린시리즈",
        "name": "치즈뿌린치즈볼",
        "price": 5000,
        "image": "images/menus/terirose/cheese-seasoned-balls.webp",
        "imageIsAi": true
      },
      {
        "group": "셀프주먹밥·뿌린시리즈",
        "name": "치즈뿌린핫도그",
        "price": 4000,
        "image": "images/menus/terirose/cheese-seasoned-corndogs.webp",
        "imageIsAi": true
      },
      {
        "group": "셀프주먹밥·뿌린시리즈",
        "name": "치즈뿌린감자고로케",
        "price": 4500,
        "image": "images/menus/terirose/cheese-seasoned-croquettes.webp",
        "imageIsAi": true
      },
      {
        "group": "순살닭강정",
        "name": "후라이드 닭강정",
        "price": 13000,
        "image": "images/menus/terirose/chicken-original.webp",
        "imageIsAi": true
      },
      {
        "group": "순살닭강정",
        "name": "달콤 닭강정",
        "price": 14000,
        "image": "images/menus/terirose/chicken-sweet.webp",
        "imageIsAi": true
      },
      {
        "group": "순살닭강정",
        "name": "매콤핫 닭강정",
        "price": 14500,
        "image": "images/menus/terirose/chicken-spicy.webp",
        "imageIsAi": true
      },
      {
        "group": "순살닭강정",
        "name": "허니갈릭소이 닭강정",
        "price": 14000,
        "image": "images/menus/terirose/chicken-honey-garlic-soy.webp",
        "imageIsAi": true
      },
      {
        "group": "순살닭강정",
        "name": "핫소이 닭강정",
        "price": 14500,
        "image": "images/menus/terirose/chicken-hot-soy.webp",
        "imageIsAi": true
      },
      {
        "group": "순살닭강정",
        "name": "치즈뿌린 닭강정",
        "price": 14500,
        "image": "images/menus/terirose/chicken-cheese-seasoning.webp",
        "imageIsAi": true
      },
      {
        "group": "순살닭강정",
        "name": "콘소메 닭강정",
        "price": 14500,
        "image": "images/menus/terirose/chicken-consomme.webp",
        "imageIsAi": true
      },
      {
        "group": "순살닭강정",
        "name": "청양마요 닭강정",
        "price": 14500,
        "image": "images/menus/terirose/chicken-cheongyang-mayo.webp",
        "imageIsAi": true
      },
      {
        "group": "순살닭강정",
        "name": "매콤딥치즈 닭강정",
        "price": 14500,
        "image": "images/menus/terirose/chicken-spicy-deep-cheese.webp",
        "imageIsAi": true
      },
      {
        "group": "음료·주류",
        "name": "콜라 500ml",
        "price": 2000,
        "image": "images/menus/terirose/cola-500.webp",
        "imageIsAi": true
      },
      {
        "group": "음료·주류",
        "name": "제로콜라 500ml",
        "price": 2000,
        "image": "images/menus/terirose/cola-zero-500.webp",
        "imageIsAi": true
      },
      {
        "group": "음료·주류",
        "name": "스프라이트 500ml",
        "price": 2000,
        "image": "images/menus/terirose/sprite-500.webp",
        "imageIsAi": true
      },
      {
        "group": "음료·주류",
        "name": "환타 오렌지 355ml",
        "price": 2000,
        "image": "images/menus/terirose/fanta-orange-355.webp",
        "imageIsAi": true
      },
      {
        "group": "음료·주류",
        "name": "콜라 1.25L",
        "price": 3000,
        "image": "images/menus/terirose/cola-1250.webp",
        "imageIsAi": true
      },
      {
        "group": "음료·주류",
        "name": "제로콜라 1.25L",
        "price": 3000,
        "image": "images/menus/terirose/cola-zero-1250.webp",
        "imageIsAi": true
      },
      {
        "group": "음료·주류",
        "name": "스프라이트 1.25L",
        "price": 3000,
        "image": "images/menus/terirose/sprite-1250.webp",
        "imageIsAi": true
      },
      {
        "group": "음료·주류",
        "name": "소주",
        "price": 5000,
        "image": "images/menus/terirose/soju.webp",
        "imageIsAi": true
      },
      {
        "group": "음료·주류",
        "name": "맥주",
        "price": 5000,
        "image": "images/menus/terirose/beer.webp",
        "imageIsAi": true
      },
      {
        "group": "사리 추가",
        "name": "스파게티면 추가",
        "price": 3500,
        "image": "images/menus/terirose/extra-spaghetti.webp",
        "imageIsAi": true
      },
      {
        "group": "사리 추가",
        "name": "중국당면 추가",
        "price": 3500,
        "image": "images/menus/terirose/extra-glass-noodles.webp",
        "imageIsAi": true
      },
      {
        "group": "사리 추가",
        "name": "분모자 추가",
        "price": 3500,
        "image": "images/menus/terirose/extra-fenmoza.webp",
        "imageIsAi": true
      },
      {
        "group": "사리 추가",
        "name": "베이컨 추가",
        "price": 3000,
        "image": "images/menus/terirose/extra-bacon.webp",
        "imageIsAi": true
      },
      {
        "group": "사리 추가",
        "name": "모짜치즈 추가",
        "price": 3000,
        "image": "images/menus/terirose/extra-mozzarella.webp",
        "imageIsAi": true
      },
      {
        "group": "사리 추가",
        "name": "치즈떡 추가",
        "price": 2000,
        "image": "images/menus/terirose/extra-cheese-ricecakes.webp",
        "imageIsAi": true
      },
      {
        "group": "사리 추가",
        "name": "소시지 추가",
        "price": 1000,
        "image": "images/menus/terirose/extra-sausage.webp",
        "imageIsAi": true
      },
      {
        "group": "사리 추가",
        "name": "어묵 추가",
        "price": 1000,
        "image": "images/menus/terirose/extra-fishcake.webp",
        "imageIsAi": true
      },
      {
        "group": "사리 추가",
        "name": "메추리알 추가",
        "price": 1000,
        "image": "images/menus/terirose/extra-quail-eggs.webp",
        "imageIsAi": true
      },
      {
        "group": "떡 변경 추가금",
        "name": "분모자만 변경 (1–2인)",
        "price": 3000,
        "image": "images/menus/terirose/extra-fenmoza.webp",
        "imageIsAi": true
      },
      {
        "group": "떡 변경 추가금",
        "name": "어묵만 변경 (국물·짜장)",
        "price": 1000,
        "image": "images/menus/terirose/extra-fishcake.webp",
        "imageIsAi": true
      }
    ]
  },
  "yusin": {
    "tagline": "솥뚜껑 앞에 둘러앉아 나누는 따뜻한 시간",
    "story": "함께 먹는 한 끼에 담긴 이야기\n\n지글지글 고기가 익어가는 소리, 솥뚜껑 위에서 노릇하게 구워지는 삼겹살, 그리고 한 상에 둘러앉아 이야기를 나누는 사람들.\n한신대학교 인근에 자리한 유신이네는 이렇게 함께 식사하는 시간을 즐길 수 있는 솥뚜껑 삼겹살집입니다.\n\n넓은 솥뚜껑 위에 고기를 올리고 사장님이 직접 정성을 다해 만드신 김치와 콩나물을 함께 구워 먹는 한 상에는 특별한 즐거움이 있습니다.\n친구들과 하루의 이야기를 나누고, 가족들과 편안한 저녁을 보내며, 서로의 안부를 묻는 평범하지만 소중한 순간들이 이어지는 공간입니다.\n\n한 끼 식사보다 오래 남는 것\n\n누군가에게는 수업을 마치고 찾는 저녁 식당이고, 누군가에게는 오랜만에 만난 사람과 함께하는 모임 장소입니다.\n유신이네가 전하고 싶은 매력은 맛있는 고기뿐 만 아니라, 한 상에 둘러앉아 함께 먹고 이야기하는 즐거움입니다.\n\n화려한 식사보다 편안한 분위기가 생각나는 날, 익숙한 동네에서 든든한 한 끼를 즐기고 싶은 날 찾을 수 있는 곳.\n유신이네는 오늘도 솥뚜껑 위에 고기를 올리고, 손님들을 맞이하는 동네의 식당입니다.\n\n유신이네  | Since 2022",
    "menus": [
      {
        "group": "돼지고기",
        "name": "생삼겹살",
        "price": 16000,
        "image": "images/menus/yusin/fresh-samgyeopsal.webp",
        "imageIsAi": true
      },
      {
        "group": "돼지고기",
        "name": "생오겹살",
        "price": 16000,
        "image": "images/menus/yusin/fresh-ogyeopsal.webp",
        "imageIsAi": true
      },
      {
        "group": "돼지고기",
        "name": "항정살",
        "price": 17000,
        "image": "images/menus/yusin/hangjeong.webp",
        "imageIsAi": true
      },
      {
        "group": "돼지고기",
        "name": "대패삼겹살",
        "price": 13000,
        "image": "images/menus/yusin/daepae.webp",
        "imageIsAi": true
      },
      {
        "group": "돼지고기",
        "name": "냉동삼겹살",
        "price": 13000,
        "image": "images/menus/yusin/frozen-samgyeopsal.webp",
        "imageIsAi": true
      },
      {
        "group": "돼지고기",
        "name": "모듬한판",
        "price": 42000,
        "image": "images/menus/yusin/pork-platter.webp",
        "imageIsAi": true
      },
      {
        "group": "소고기",
        "name": "소생갈비살",
        "price": 21000,
        "image": "images/menus/yusin/beef-rib.webp",
        "imageIsAi": true
      },
      {
        "group": "소고기",
        "name": "소양념갈비살",
        "price": 21000,
        "image": "images/menus/yusin/marinated-beef-rib.webp",
        "imageIsAi": true
      },
      {
        "group": "소고기",
        "name": "차돌박이",
        "price": 19000,
        "image": "images/menus/yusin/chadol.webp",
        "imageIsAi": true
      },
      {
        "group": "특별메뉴",
        "name": "홍어",
        "price": 20000,
        "image": "images/menus/yusin/hongeo.webp",
        "imageIsAi": true
      },
      {
        "group": "특별메뉴",
        "name": "홍어+대패",
        "price": 33000,
        "image": "images/menus/yusin/hongeo-daepae.webp",
        "imageIsAi": true
      },
      {
        "group": "여름별미",
        "name": "냉면",
        "price": 9000,
        "image": "images/menus/yusin/naengmyeon.webp",
        "imageIsAi": true
      },
      {
        "group": "여름별미",
        "name": "콩국수",
        "price": 9000,
        "image": "images/menus/yusin/kongguksu.webp",
        "imageIsAi": true
      },
      {
        "group": "여름별미",
        "name": "열무국수",
        "price": 9000,
        "image": "images/menus/yusin/yeolmu-guksu.webp",
        "imageIsAi": true
      },
      {
        "group": "여름별미",
        "name": "열무냉면",
        "price": 9000,
        "image": "images/menus/yusin/yeolmu-naengmyeon.webp",
        "imageIsAi": true
      },
      {
        "group": "사이드",
        "name": "잔치국수",
        "price": 4000,
        "image": "images/menus/yusin/janchi-guksu.webp",
        "imageIsAi": true
      },
      {
        "group": "사이드",
        "name": "비빔국수",
        "price": 4000,
        "image": "images/menus/yusin/bibim-guksu.webp",
        "imageIsAi": true
      },
      {
        "group": "사이드",
        "name": "라면",
        "price": 5000,
        "image": "images/menus/yusin/ramyeon.webp",
        "imageIsAi": true
      },
      {
        "group": "사이드",
        "name": "계란탕",
        "price": 4000,
        "image": "images/menus/yusin/egg-soup.webp",
        "imageIsAi": true
      },
      {
        "group": "사이드",
        "name": "김치찌개",
        "price": 5000,
        "image": "images/menus/yusin/kimchi-jjigae.webp",
        "imageIsAi": true
      },
      {
        "group": "사이드",
        "name": "된장찌개",
        "price": 4000,
        "image": "images/menus/yusin/doenjang-jjigae.webp",
        "imageIsAi": true
      },
      {
        "group": "사이드",
        "name": "볶음밥",
        "price": 3000,
        "image": "images/menus/yusin/fried-rice.webp",
        "imageIsAi": true
      },
      {
        "group": "사이드",
        "name": "껍데기",
        "price": 4000,
        "image": "images/menus/yusin/pork-rind.webp",
        "imageIsAi": true
      },
      {
        "group": "사이드",
        "name": "된장술밥",
        "price": 5000,
        "image": "images/menus/yusin/doenjang-sulbap.webp",
        "imageIsAi": true
      },
      {
        "group": "사이드",
        "name": "공기밥+된장찌개",
        "price": 3000,
        "image": "images/menus/yusin/rice-doenjang-set.webp",
        "imageIsAi": true
      },
      {
        "group": "사이드",
        "name": "공기밥",
        "price": 1000,
        "image": "images/menus/yusin/rice.webp",
        "imageIsAi": true
      },
      {
        "group": "주류·음료",
        "name": "소주",
        "price": 5000,
        "image": "images/menus/yusin/soju.webp",
        "imageIsAi": true
      },
      {
        "group": "주류·음료",
        "name": "맥주",
        "price": 5000,
        "image": "images/menus/yusin/beer.webp",
        "imageIsAi": true
      },
      {
        "group": "주류·음료",
        "name": "청하",
        "price": 6000,
        "image": "images/menus/yusin/cheongha.webp",
        "imageIsAi": true
      },
      {
        "group": "주류·음료",
        "name": "복분자",
        "price": 14000,
        "image": "images/menus/yusin/bokbunja.webp",
        "imageIsAi": true
      },
      {
        "group": "주류·음료",
        "name": "막걸리",
        "price": 5000,
        "image": "images/menus/yusin/makgeolli-5000.webp",
        "imageIsAi": true
      },
      {
        "group": "주류·음료",
        "name": "막걸리",
        "price": 4000,
        "image": "images/menus/yusin/makgeolli-4000.webp",
        "imageIsAi": true
      },
      {
        "group": "주류·음료",
        "name": "음료",
        "price": 2000,
        "image": "images/menus/yusin/soft-drink.webp",
        "imageIsAi": true
      }
    ]
  },
  "nanuri": {
    "tagline": "반가운 사람들과 나누는 시간",
    "address": "경기도 오산시 한신대길126",
    "phone": "010-6231-2935",
    "hours": "월요일-목요일 : ,15:00 -04:00\n금요일 :  15:00 - 02:00\n토요일/ :  19:00-01:00",
    "closedOn": "명절휴무"
  },
  "yangsan": {
    "tagline": "청춘이 머물다 가고, 추억이 다시 찾아오는 곳",
    "story": "2007년부터 이어온 한신대 앞의 따뜻한 사랑방, 양산골 주막.\n\n양산골은 단순히 술을 마시고 음식을 먹는 공간이 아닙니다.\n한신대학교 학생들이 수업을 마치고 친구들과 웃고 떠들며, 때로는 고민을 나누고 서로의 꿈을 이야기하던 청춘의 추억이 쌓여 있는 공간입니다.\n\n처음에는 잠시 운영하고 떠날 생각도 있었습니다.\n하지만 매년 새로운 신입생들이 찾아오고, 학생들과 이야기를 나누는 시간이 좋아 어느덧 오랜 세월 한신대 앞을 지키게 되었습니다.\n\n양산골에는 조금 특별한 손님들이 있습니다.\n신입생 시절 처음 방문했던 학생이 졸업을 앞두고 다시 찾아와 인사합니다.\n취업한 학생은 자신의 명함을 건네고, 결혼을 앞둔 졸업생은 청첩장을 들고 찾아옵니다.\n그리고 시간이 흘러 아이를 낳고 가족과 함께 다시 방문하기도 합니다.\n\n대표님은 이런 만남을 가장 소중한 보람으로 생각합니다.\n“학생들이 졸업하고도 잊지 않고 찾아와 주는 것이 가장 큰 기쁨입니다.”\n\n음식에는 정성을, 학생들에게는 진심을\n다양한 안주와 식사 메뉴가 준비되어 있고, 친구들과 둘러앉아 편안하게 음식을 나눌 수 있습니다.\n벽면을 가득 채운 학생들의 낙서와 메시지, 오래된 공연 포스터와 추억의 흔적들은 양산골이 걸어온 시간을 보여줍니다.\n\n이곳에서는 특별한 날이 아니어도 괜찮습니다.\n하루 수업이 끝난 저녁, 친구들과 함께하고 싶은 날, 누군가에게 고민을 털어놓고 싶은 날, 언제든 편안하게 들를 수 있는 공간이 되고자 합니다.\n\n우리의 철학\n“학생들이 편안하게 머물렀다가 가는 곳이었으면 좋겠습니다.”\n양산골이 바라는 것은 거창하지 않습니다.\n학생들이 부담 없이 찾아와 웃고 이야기하며, 좋은 추억 하나를 더 만들어 가는 것입니다.\n한신대학교 앞에서 가게를 운영한다는 자부심, 그리고 오랜 시간이 흘러도 다시 찾아주는 학생들과의 인연.\n\n그것이 양산골이 지금까지 지켜온 가장 소중한 가치입니다.\n\n양산골 주막 | Since 2007\n\n한신대의 어제와 오늘, 그리고 내일의 청춘이 만나는 곳.\n오늘도 양산골은 여러분의 이야기를 기다립니다.",
    "storyImage": "images/stores/yangsan-intro-20261117.webp",
    "address": "경기도 오산시 한신대길 113 (양산동 375)",
    "phone": "031-377-7371",
    "hours": "주중(월~금): 15:00~02:00\n주말(토~일): (16:00~24:00)",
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
        "name": "치즈닭오돌뼈",
        "price": 15000,
        "image": "images/menus/yangsan/cheese-cartilage.webp"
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
        "price": 2500
      }
    ]
  },
  "jjimdak": {
    "tagline": "오늘 함께 먹고 싶은 닭요리"
  }
}
