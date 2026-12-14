/* =============================================================
   DEADLY SINS — 가격 · 메뉴 · 맛 정보
   2026-12-13 최종본: 7대 죄악 셰리 14종(인쇄 메뉴판과 동일 순서·가격) + 기존 4종 한정 판매.
   영업시간은 promo.hours. 손님 화면(enhance.js)이 /api/menu 오버라이드를 이 파일 위에 덮는다.
   ============================================================= */
window.DS_DATA = {
  "signaturePrice": 16000,
  "drinks": {
    "교": {
      "line": {
        "ko": "은은한 꽃향과 단단한 기품이 입안을 지배한다.",
        "en": "Soft florals and a firm poise take over the palate.",
        "zh": "淡雅的花香与凛然的气度，主宰唇齿之间。",
        "ja": "ほのかな花の香りと揺るぎない気品が、口の中を支配する。",
        "confirmed": true
      },
      "style": {
        "ko": "깊고 우아한",
        "en": "Deep and elegant",
        "zh": "深邃而优雅",
        "ja": "深く、エレガント"
      },
      "desc": {
        "ko": "깊고 부드러운 맛에 화사한 꽃향을 더해 우아한 느낌을 표현한 칵테일.",
        "en": "Deep, smooth flavour lifted with bright florals — a cocktail of quiet elegance.",
        "zh": "在深邃柔顺的口感中添一抹明丽花香，尽显优雅的鸡尾酒。",
        "ja": "深くまろやかな味わいに華やかな花の香りを重ね、優雅さを表現したカクテル。"
      },
      "aroma": {
        "ko": "꽃 향기, 시트러스",
        "en": "Florals, citrus",
        "zh": "花香、柑橘",
        "ja": "花の香り、シトラス"
      },
      "taste": {
        "ko": "가벼운 단맛, 약간 쌉싸름한",
        "en": "Lightly sweet, faintly bitter",
        "zh": "微甜，略带苦味",
        "ja": "軽い甘み、ほのかな苦み"
      },
      "finish": {
        "ko": "드라이하고 부드러운",
        "en": "Dry and smooth",
        "zh": "干爽而柔顺",
        "ja": "ドライでなめらか"
      },
      "strength": {
        "ko": "중간",
        "en": "Medium",
        "zh": "中等",
        "ja": "ふつう"
      },
      "level": 3
    },
    "질": {
      "line": {
        "ko": "상큼한 열망이 톡 쏘며, 마음을 간질인다.",
        "en": "A bright longing fizzes up and tickles the heart.",
        "zh": "清新的渴望在舌尖轻轻迸开，撩得人心痒。",
        "ja": "爽やかな渇望がピリッとはじけ、心をくすぐる。",
        "confirmed": true
      },
      "style": {
        "ko": "상큼하고 쌉쌀한",
        "en": "Bright and bittersweet",
        "zh": "清新而微苦",
        "ja": "爽やかでほろ苦い"
      },
      "desc": {
        "ko": "상큼함과 쌉쌀함의 대비로 질투의 양면성을 표현한 칵테일.",
        "en": "Bright against bitter — a cocktail for the two faces of envy.",
        "zh": "以清新与微苦的对比，表现嫉妒两面性的鸡尾酒。",
        "ja": "爽やかさとほろ苦さの対比で、嫉妬の二面性を表現したカクテル。"
      },
      "aroma": {
        "ko": "베르가못, 오렌지",
        "en": "Bergamot, orange",
        "zh": "佛手柑、橙子",
        "ja": "ベルガモット、オレンジ"
      },
      "taste": {
        "ko": "상큼하고 은은한 산미",
        "en": "Fresh, with a gentle acidity",
        "zh": "清新，酸度柔和",
        "ja": "爽やかで、ほのかな酸味"
      },
      "finish": {
        "ko": "짧고 깔끔한",
        "en": "Short and clean",
        "zh": "短而干净",
        "ja": "短く、すっきり"
      },
      "strength": {
        "ko": "낮음",
        "en": "Low",
        "zh": "低",
        "ja": "弱め"
      },
      "level": 1
    },
    "분": {
      "line": {
        "ko": "불꽃처럼 타오르는 열기가 목을 타고 흐르며 뜨거운 에너지가 폭발한다.",
        "en": "Flame-like heat runs down the throat, then bursts into fiery energy.",
        "zh": "如烈焰般燃烧的热意顺喉而下，炽热的能量随之爆发。",
        "ja": "炎のように燃え上がる熱が喉を駆け下り、灼熱のエネルギーが爆発する。",
        "confirmed": true
      },
      "style": {
        "ko": "강렬하고 스모키한",
        "en": "Intense and smoky",
        "zh": "浓烈，带烟熏感",
        "ja": "強烈でスモーキー"
      },
      "desc": {
        "ko": "높은 도수와 짙은 훈연 향으로 분노의 강렬함을 표현한 칵테일.",
        "en": "High proof and deep smoke — a cocktail with all the force of wrath.",
        "zh": "以高酒精度与浓重烟熏香，表现暴怒之烈的鸡尾酒。",
        "ja": "高い度数と濃いスモーク香で、憤怒の激しさを表現したカクテル。"
      },
      "aroma": {
        "ko": "스모키, 구운 오크",
        "en": "Smoke, toasted oak",
        "zh": "烟熏、烘烤橡木",
        "ja": "スモーキー、トーストオーク"
      },
      "taste": {
        "ko": "다층적이고 강렬한",
        "en": "Layered and forceful",
        "zh": "层次丰富而浓烈",
        "ja": "重層的で強烈"
      },
      "finish": {
        "ko": "길고 묵직한 여운",
        "en": "Long and heavy",
        "zh": "悠长而厚重",
        "ja": "長く重厚な余韻"
      },
      "strength": {
        "ko": "매우 높음",
        "en": "Very high",
        "zh": "非常高",
        "ja": "とても強い"
      },
      "level": 5
    },
    "나": {
      "line": {
        "ko": "부드럽고 상쾌한 맛이 나른함을 풀어주며 편안한 쉼을 안겨준다.",
        "en": "Smooth and refreshing, it loosens you up and hands you a slow, easy rest.",
        "zh": "柔和清爽的滋味化开倦意，带来安适的休憩。",
        "ja": "やわらかく爽快な味わいが気だるさをほどき、安らかなひとときをもたらす。",
        "confirmed": true
      },
      "style": {
        "ko": "가볍고 청량한",
        "en": "Light and crisp",
        "zh": "轻盈而清爽",
        "ja": "軽やかで爽快"
      },
      "desc": {
        "ko": "가볍고 청량한 맛으로 편안하고 느슨한 느낌을 표현한 칵테일.",
        "en": "Light and crisp — a cocktail for an easy, unhurried, loosened-up mood.",
        "zh": "以轻盈清爽的口感，表现舒适松弛之感的鸡尾酒。",
        "ja": "軽く爽快な味わいで、ゆったりとくつろいだ気分を表現したカクテル。"
      },
      "aroma": {
        "ko": "진저, 시트러스",
        "en": "Ginger, citrus",
        "zh": "生姜、柑橘",
        "ja": "ジンジャー、シトラス"
      },
      "taste": {
        "ko": "가볍고 향긋한 스파이시",
        "en": "Light, fragrant spice",
        "zh": "轻盈芬芳的辛香",
        "ja": "軽やかで香り高いスパイス感"
      },
      "finish": {
        "ko": "짧고 깔끔한",
        "en": "Short and clean",
        "zh": "短而干净",
        "ja": "短く、すっきり"
      },
      "strength": {
        "ko": "낮음",
        "en": "Low",
        "zh": "低",
        "ja": "弱め"
      },
      "level": 1
    },
    "탐": {
      "line": {
        "ko": "달콤한 유혹과 쌉싸름한 깊이가 교차하며 끝없는 욕망을 부른다.",
        "en": "Sweet temptation meets bitter depth, stirring a desire that never ends.",
        "zh": "甜美的诱惑与微苦的深邃交织，唤起无尽的欲望。",
        "ja": "甘い誘惑とほろ苦い深みが交錯し、尽きない欲望を呼ぶ。",
        "confirmed": true
      },
      "style": {
        "ko": "강하고 아로마틱한",
        "en": "Bold and aromatic",
        "zh": "强劲而芳香",
        "ja": "力強くアロマティック"
      },
      "desc": {
        "ko": "짙은 허브향과 스파이시함으로 강한 욕망을 표현한 칵테일.",
        "en": "Dark herbs and spice — a cocktail of strong desire.",
        "zh": "以浓郁草本香与辛香，表现强烈欲望的鸡尾酒。",
        "ja": "濃厚なハーブの香りとスパイス感で、強い欲望を表現したカクテル。"
      },
      "aroma": {
        "ko": "레몬, 허브, 스파이시",
        "en": "Lemon, herbs, spice",
        "zh": "柠檬、草本、辛香",
        "ja": "レモン、ハーブ、スパイシー"
      },
      "taste": {
        "ko": "드라이, 은은한 단맛",
        "en": "Dry, with a quiet sweetness",
        "zh": "干爽，淡淡甜味",
        "ja": "ドライ、ほのかな甘み"
      },
      "finish": {
        "ko": "강렬한 시트러스",
        "en": "A sharp citrus close",
        "zh": "强烈的柑橘感",
        "ja": "鮮烈なシトラス"
      },
      "strength": {
        "ko": "높음",
        "en": "High",
        "zh": "高",
        "ja": "強め"
      },
      "level": 4
    },
    "식": {
      "line": {
        "ko": "따스한 시나몬 향이 입안을 가득 채우며 끝없이 탐식하게 만든다.",
        "en": "Warm cinnamon fills the mouth and keeps you reaching for more.",
        "zh": "温暖的肉桂香盈满口中，令人贪食不止。",
        "ja": "温かなシナモンの香りが口いっぱいに広がり、とめどなく貪りたくなる。",
        "confirmed": true
      },
      "style": {
        "ko": "달큰하고 농밀한",
        "en": "Sweet and rich",
        "zh": "甜润而浓郁",
        "ja": "甘く濃密"
      },
      "desc": {
        "ko": "달큰하고 농밀한 맛으로 풍성하고 계속 손이 가는 느낌을 표현한 칵테일.",
        "en": "Sweet and dense — a generous cocktail you keep reaching for.",
        "zh": "以甜润浓郁的口感，表现丰盛且令人欲罢不能的鸡尾酒。",
        "ja": "甘く濃密な味わいで、豊かでつい手が伸びる感覚を表現したカクテル。"
      },
      "aroma": {
        "ko": "아몬드, 사과",
        "en": "Almond, apple",
        "zh": "杏仁、苹果",
        "ja": "アーモンド、リンゴ"
      },
      "taste": {
        "ko": "달콤하고 부드러운",
        "en": "Sweet and soft",
        "zh": "香甜而柔和",
        "ja": "甘くやわらか"
      },
      "finish": {
        "ko": "따뜻하고 긴 여운",
        "en": "Warm and lingering",
        "zh": "温暖而悠长",
        "ja": "温かく長い余韻"
      },
      "strength": {
        "ko": "중간",
        "en": "Medium",
        "zh": "中等",
        "ja": "ふつう"
      },
      "level": 3
    },
    "색": {
      "line": {
        "ko": "향긋하고 유혹적인 향기가 혀끝을 간질이며 감각을 자극한다.",
        "en": "A fragrant, tempting scent teases the tongue and wakes the senses.",
        "zh": "芬芳诱人的香气轻撩舌尖，唤醒感官。",
        "ja": "芳しく誘うような香りが舌先をくすぐり、感覚を刺激する。",
        "confirmed": true
      },
      "style": {
        "ko": "향긋하고 달콤한",
        "en": "Fragrant and sweet",
        "zh": "芬芳而甜美",
        "ja": "香り高く甘い"
      },
      "desc": {
        "ko": "은은한 꽃향과 달콤함으로 부드럽고 유혹적인 느낌을 표현한 칵테일.",
        "en": "Soft florals and sweetness — a cocktail that feels gentle and seductive.",
        "zh": "以淡雅花香与甜美，表现温柔而诱惑之感的鸡尾酒。",
        "ja": "ほのかな花の香りと甘さで、やわらかく誘惑的な雰囲気を表現したカクテル。"
      },
      "aroma": {
        "ko": "꽃 향기, 시트러스",
        "en": "Florals, citrus",
        "zh": "花香、柑橘",
        "ja": "花の香り、シトラス"
      },
      "taste": {
        "ko": "달콤하고 부드러운",
        "en": "Sweet and soft",
        "zh": "香甜而柔和",
        "ja": "甘くやわらか"
      },
      "finish": {
        "ko": "깔끔하고 상쾌한",
        "en": "Clean and refreshing",
        "zh": "干净而清爽",
        "ja": "すっきり爽やか"
      },
      "strength": {
        "ko": "낮음",
        "en": "Low",
        "zh": "低",
        "ja": "弱め"
      },
      "level": 1
    }
  },
  "menu": {
    "whiskyHead": {
      "ko": "\"죄는 취향이 된다\"",
      "en": "\"Sin becomes taste\"",
      "zh": "“罪，化为品味”",
      "ja": "「罪は嗜好になる」"
    },
    "whiskyNote": {
        "ko": "G · 글라스   |   B · 보틀   ·   강도는 5단계 체감 기준이며 도수가 아닙니다",
        "en": "G · glass   |   B · bottle   ·   Intensity is a 5-point scale, not ABV",
        "zh": "G · 单杯   |   B · 整瓶   ·   强度为5档体感标准，与酒精度无关",
        "ja": "G · グラス   |   B · ボトル   ·   強さは5段階の体感基準（度数ではありません）"
      },
    "whisky": [
      {
        "sin": "나",
        "label": {
          "ko": "“Pereza · 아무 생각 없이”",
          "en": "“Pereza · Not a single thought”",
          "zh": "“Pereza · 什么都不想”",
          "ja": "「Pereza · 何も考えずに」"
        },
        "items": [
          {
            "ko": "탐나불린 셰리",
            "en": "Tamnavulin Sherry Cask",
            "id": "tamnavulin-sherry",
            "g": "10,000",
            "b": "140,000"
          },
          {
            "ko": "노마드 아웃랜드",
            "en": "Nomad Outland",
            "id": "nomad-outland",
            "g": "13,000",
            "b": "180,000"
          }
        ]
      },
      {
        "sin": "질",
        "label": {
          "ko": "“Envidia · 갖고 싶지?”",
          "en": "“Envidia · You want this, don't you?”",
          "zh": "“Envidia · 想要吧？”",
          "ja": "「Envidia · 欲しいでしょ？」"
        },
        "items": [
          {
            "ko": "글렌피딕 12 셰리",
            "en": "Glenfiddich 12 Sherry Cask",
            "id": "glenfiddich-12-sherry",
            "g": "14,000",
            "b": "220,000"
          },
          {
            "ko": "맥캘란 12 셰리",
            "en": "Macallan 12 Sherry Oak",
            "id": "macallan-12-sherry",
            "g": "17,000",
            "b": "280,000"
          }
        ]
      },
      {
        "sin": "색",
        "label": {
          "ko": "“Lujuria · 끌리잖아”",
          "en": "“Lujuria · You're drawn in”",
          "zh": "“Lujuria · 被吸引了吧”",
          "ja": "「Lujuria · 惹かれるでしょ」"
        },
        "items": [
          {
            "ko": "글렌드로낙 12",
            "en": "Glendronach 12",
            "id": "glendronach-12-sherry",
            "g": "16,000",
            "b": "250,000"
          },
          {
            "ko": "탐두 12",
            "en": "Tamdhu 12",
            "id": "tamdhu-12",
            "g": "19,000",
            "b": "340,000"
          }
        ]
      },
      {
        "sin": "식",
        "label": {
          "ko": "“Gula · 한 잔으론 부족해”",
          "en": "“Gula · One glass is not enough”",
          "zh": "“Gula · 一杯不够”",
          "ja": "「Gula · 一杯では足りない」"
        },
        "items": [
          {
            "ko": "글렌파클라스 15",
            "en": "Glenfarclas 15",
            "id": "glenfarclas-15",
            "g": "21,000",
            "b": "380,000"
          },
          {
            "ko": "글렌알라키 15",
            "en": "GlenAllachie 15",
            "id": "glenallachie-15",
            "g": "25,000",
            "b": "400,000"
          }
        ]
      },
      {
        "sin": "탐",
        "label": {
          "ko": "“Avaricia · 더 진한 걸 원해”",
          "en": "“Avaricia · I want it richer”",
          "zh": "“Avaricia · 我要更浓的”",
          "ja": "「Avaricia · もっと濃いのが欲しい」"
        },
        "items": [
          {
            "ko": "아벨라워 아부나흐",
            "en": "Aberlour A'bunadh",
            "id": "aberlour-abunadh",
            "g": "28,000",
            "b": "450,000"
          },
          {
            "ko": "카발란 솔리스트 셰리",
            "en": "Kavalan Solist Oloroso Sherry",
            "id": "kavalan-solist-sherry",
            "g": "39,000",
            "b": "690,000"
          }
        ]
      },
      {
        "sin": "분",
        "label": {
          "ko": "“Ira · 전부 태워버려”",
          "en": "“Ira · Burn it all”",
          "zh": "“Ira · 全部烧掉”",
          "ja": "「Ira · 全部燃やしてしまえ」"
        },
        "items": [
          {
            "ko": "킬호만 사닉",
            "en": "Kilchoman Sanaig",
            "id": "kilchoman-sanaig",
            "g": "21,000",
            "b": "310,000"
          },
          {
            "ko": "아드벡 우거다일",
            "en": "Ardbeg Uigeadail",
            "id": "ardbeg-uigeadail",
            "g": "22,000",
            "b": "390,000"
          }
        ]
      },
      {
        "sin": "교",
        "label": {
          "ko": "“Soberbia · 난 격이 달라”",
          "en": "“Soberbia · I'm not like them”",
          "zh": "“Soberbia · 我与众不同”",
          "ja": "「Soberbia · 私は違う」"
        },
        "items": [
          {
            "ko": "맥캘란 18년 셰리",
            "en": "Macallan 18 Sherry",
            "id": "macallan-18",
            "g": "62,000",
            "b": "990,000"
          },
          {
            "ko": "글렌파클라스 25년",
            "en": "Glenfarclas 25",
            "id": "glenfarclas-25",
            "g": "95,000",
            "b": "1,570,000"
          }
        ]
      }
    ],
    "final": {
      "title": "Limited",
      "label": {
        "ko": "“재고 소진 시까지”",
        "en": "“Until the last bottle”",
        "zh": "“售完为止”",
        "ja": "「在庫がなくなるまで」"
      },
      "items": [
        {
          "ko": "발베니 14 캐리비안 (한정)",
          "en": "Balvenie 14 Caribbean Cask (last bottles)",
          "id": "balvenie-14-caribbean",
          "g": "24,000",
          "b": "380,000"
        },
        {
          "ko": "달모어 15년 (한정)",
          "en": "Dalmore 15 (last bottles)",
          "id": "dalmore-15",
          "g": "28,000",
          "b": "450,000"
        },
        {
          "ko": "글렌모렌지 16 넥타 (한정)",
          "en": "Glenmorangie 16 Nectar d'Or (last bottles)",
          "id": "glenmorangie-nectar-dor",
          "g": "25,000",
          "b": "400,000"
        },
        {
          "ko": "블랑톤 (한정)",
          "en": "Blanton's (last bottles)",
          "id": "blantons",
          "g": "35,000",
          "b": "600,000"
        }
      ]
    },
    "bites": [
      {
        "ko": "크래커",
        "en": "Crackers",
        "zh": "薄脆饼干",
        "ja": "クラッカー",
        "id": "cracker",
        "p": "8,000"
      },
      {
        "ko": "체리 요거트 푸딩",
        "en": "Cherry Yogurt Pudding",
        "zh": "樱桃酸奶布丁",
        "ja": "チェリーヨーグルトプリン",
        "id": "cherry-yogurt-pudding",
        "p": "8,000"
      },
      {
        "ko": "치즈케이크",
        "en": "Cheesecake",
        "zh": "芝士蛋糕",
        "ja": "チーズケーキ",
        "id": "cheesecake",
        "new": true,
        "p": "8,000"
      },
      {
        "ko": "바질 치즈 미니피자",
        "en": "Basil Cheese Mini Pizza",
        "zh": "罗勒芝士迷你披萨",
        "ja": "バジルチーズミニピザ",
        "id": "basil-cheese-mini-pizza",
        "new": true,
        "p": "8,000"
      }
    ],
    "cocktails": [
      {
        "ko": "올드패션드",
        "en": "Old Fashioned",
        "zh": "古典鸡尾酒",
        "ja": "オールドファッションド",
        "id": "old-fashioned",
        "p": "22,000"
      }
    ],
    "beverages": [
      {
        "ko": "콜라제로",
        "en": "Coke Zero",
        "zh": "零度可口可乐",
        "ja": "コーラゼロ",
        "id": "coke-zero",
        "p": "3,000"
      },
      {
        "ko": "진저에일",
        "en": "Ginger Ale",
        "zh": "干姜水",
        "ja": "ジンジャーエール",
        "id": "ginger-ale",
        "p": "3,000"
      },
      {
        "ko": "소다워터",
        "en": "Soda Water",
        "zh": "苏打水",
        "ja": "ソーダ",
        "id": "soda-water",
        "p": "3,000"
      }
    ],
    "info": [
      {
        "ko": "커버차지는 없습니다. 편하게 즐겨주세요.",
        "en": "No cover charge. Make yourself at home.",
        "zh": "本店不收座位费，请安心享用。",
        "ja": "チャージ料はございません。どうぞお気軽にお楽しみください。"
      },
      {
        "ko": "콜키지는 제공하지 않습니다. 양해 부탁드립니다.",
        "en": "We don't offer corkage, so please don't bring your own bottles. Thank you for understanding.",
        "zh": "谢绝自带酒水（不提供开瓶服务），敬请谅解。",
        "ja": "お飲み物は持ち込み不可です。ご了承ください。"
      },
      {
        "ko": "킵바틀은 첫 이용일로부터 1달간 보관됩니다. (재방문 시 10,000원)",
        "en": "We keep your unfinished bottle for one month from the day you first open it. (A 10,000 KRW storage and reopening charge applies when you come back for it.)",
        "zh": "存酒自首次开瓶之日起保管1个月。（再次光临饮用时，另收保管及开瓶费10,000韩元）",
        "ja": "キープボトルは初回ご利用日から1か月間お預かりします。（再来店時、保管料と開栓料として10,000ウォンを別途いただきます）"
      },
      {
        "ko": "잔 및 기물 파손 시 구입가의 50%가 청구됩니다.",
        "en": "Broken glasses or bar items are charged at 50% of their purchase price.",
        "zh": "如损坏酒杯或器具，将按购入价的50%收费。",
        "ja": "グラスや備品を破損された場合は、購入価格の50%をご請求いたします。"
      }
    ]
  },
  "details": {
    "glenfarclas-25": {
      "kind": {
        "ko": "스카치 싱글 몰트",
        "en": "Single malt Scotch",
        "zh": "单一麦芽苏格兰威士忌",
        "ja": "シングルモルト・スコッチ"
      },
      "region": {
        "ko": "스코틀랜드 스페이사이드",
        "en": "Speyside, Scotland",
        "zh": "苏格兰斯佩塞",
        "ja": "スコットランド・スペイサイド"
      },
      "abv": "43%",
      "cask": {
        "ko": "올로로소 셰리",
        "en": "Oloroso sherry",
        "zh": "Oloroso 雪莉桶",
        "ja": "オロロソ・シェリー樽"
      },
      "about": {
        "ko": "25년 세월이 빚은 실크 같은 셰리, 천천히 음미할 잔",
        "en": "Twenty-five years of silky sherry — savor slowly",
        "zh": "25年岁月酿成的丝滑雪莉，值得慢慢品味",
        "ja": "25年の歳月が紡ぐシルクのようなシェリー、ゆっくり味わう一杯"
      },
      "nose": {
        "ko": "견과류·오래된 오크",
        "en": "Nuts · old oak",
        "zh": "坚果、陈年橡木",
        "ja": "ナッツ、古いオーク"
      },
      "palate": {
        "ko": "다크초콜릿·말린 과일",
        "en": "Dark chocolate · dried fruit",
        "zh": "黑巧克力、果干",
        "ja": "ダークチョコレート、ドライフルーツ"
      },
      "finish": {
        "ko": "길고 깊은 여운",
        "en": "Long, deep finish",
        "zh": "悠长深邃的余韵",
        "ja": "長く深い余韻"
      },
      "strength": "●●●●○",
      "photo": "img/menu/glenfarclas-25.webp",
      "photoCredit": null
    },
    "macallan-18": {
      "kind": {
        "ko": "스카치 싱글 몰트",
        "en": "Single malt Scotch",
        "zh": "单一麦芽苏格兰威士忌",
        "ja": "シングルモルト・スコッチ"
      },
      "region": {
        "ko": "스코틀랜드 스페이사이드",
        "en": "Speyside, Scotland",
        "zh": "苏格兰斯佩塞",
        "ja": "スコットランド・スペイサイド"
      },
      "abv": "43%",
      "cask": {
        "ko": "스페인 헤레스 셰리 시즈닝 오크",
        "en": "Sherry-seasoned oak from Jerez",
        "zh": "西班牙赫雷斯雪莉酒润过的橡木桶",
        "ja": "スペイン・ヘレスのシェリーシーズニング・オーク樽"
      },
      "about": {
        "ko": "18년 숙성의 우아한 셰리, 기념일에 꺼내는 잔",
        "en": "Eighteen years of poised sherry for special nights",
        "zh": "18年熟成的优雅雪莉，纪念日才开的一杯",
        "ja": "18年熟成の優雅なシェリー、記念日に開ける一杯"
      },
      "nose": {
        "ko": "건과일·진저",
        "en": "Dried fruit · ginger",
        "zh": "果脯、生姜",
        "ja": "ドライフルーツ、ジンジャー"
      },
      "palate": {
        "ko": "진한 셰리·오크",
        "en": "Rich sherry · oak",
        "zh": "浓郁的雪莉、橡木",
        "ja": "濃厚なシェリー、オーク"
      },
      "finish": {
        "ko": "길고 풍부한 여운",
        "en": "Long, full finish",
        "zh": "悠长丰富的余韵",
        "ja": "長く豊かな余韻"
      },
      "strength": "●●●●○",
      "photo": "img/menu/macallan-18.webp",
      "photoCredit": null
    },
    "blantons": {
      "kind": {
        "ko": "켄터키 스트레이트 버번",
        "en": "Kentucky straight bourbon",
        "zh": "肯塔基纯波本威士忌",
        "ja": "ケンタッキー・ストレート・バーボン"
      },
      "region": {
        "ko": "미국 켄터키",
        "en": "Kentucky, USA",
        "zh": "美国肯塔基州",
        "ja": "ケンタッキー州（アメリカ）"
      },
      "abv": "46.5%",
      "cask": {
        "ko": "싱글 배럴 (새 아메리칸 오크)",
        "en": "Single barrel, new American oak",
        "zh": "单桶（全新美国橡木桶）",
        "ja": "シングルバレル（アメリカンオークの新樽）"
      },
      "about": {
        "ko": "처음으로 \"싱글 배럴\"을 내건 버번. 병마개의 경주마는 8가지 자세라 모으는 사람도 있다.",
        "en": "The first bourbon sold as a single barrel. The racehorse stopper comes in eight poses — people collect them.",
        "zh": "首款打出“单桶”旗号的波本。瓶塞上的赛马共有8种姿态，也有人专门收集。",
        "ja": "初めて「シングルバレル」を掲げたバーボン。ボトルの栓に付いた競走馬は8種類のポーズがあり、集める人もいる。"
      },
      "nose": {
        "ko": "바닐라, 캐러멜, 오렌지 껍질",
        "en": "Vanilla, caramel, orange peel",
        "zh": "香草、焦糖、橙皮",
        "ja": "バニラ、キャラメル、オレンジピール"
      },
      "palate": {
        "ko": "꿀, 토피, 시트러스",
        "en": "Honey, toffee, citrus",
        "zh": "蜂蜜、太妃糖、柑橘",
        "ja": "ハチミツ、トフィー、シトラス"
      },
      "finish": {
        "ko": "중간 길이, 따뜻한 스파이스",
        "en": "Medium, warm spice",
        "zh": "中等长度，温暖的香料",
        "ja": "ミディアム、温かなスパイス"
      },
      "photo": "img/menu/blantons.webp",
      "photoCredit": null
    },
    "dalmore-15": {
      "kind": {
        "ko": "스카치 싱글 몰트",
        "en": "Single malt Scotch",
        "zh": "单一麦芽苏格兰威士忌",
        "ja": "シングルモルト・スコッチ"
      },
      "region": {
        "ko": "스코틀랜드 하이랜드",
        "en": "Highlands, Scotland",
        "zh": "苏格兰高地",
        "ja": "スコットランド・ハイランド"
      },
      "abv": "40%",
      "cask": {
        "ko": "버번 통 → 세 가지 셰리 통 마무리",
        "en": "Bourbon cask, finished in three sherry casks",
        "zh": "波本桶 → 三种雪莉桶过桶",
        "ja": "バーボン樽 → 3種のシェリー樽でフィニッシュ"
      },
      "about": {
        "ko": "병에 박힌 12갈래 뿔의 수사슴. 세 종류의 셰리 통에서 마무리한 하이랜드 몰트.",
        "en": "The twelve-point stag on the bottle. A Highland malt finished in three kinds of sherry cask.",
        "zh": "瓶身上嵌着12叉鹿角的雄鹿。在三种雪莉桶中过桶的高地麦芽威士忌。",
        "ja": "ボトルに付いた、12本に枝分かれした角を持つ牡鹿。3種のシェリー樽でフィニッシュしたハイランドモルト。"
      },
      "nose": {
        "ko": "오렌지 마멀레이드, 크리스마스 케이크",
        "en": "Orange marmalade, Christmas cake",
        "zh": "橙子果酱、圣诞蛋糕",
        "ja": "オレンジマーマレード、クリスマスケーキ"
      },
      "palate": {
        "ko": "오렌지, 생강, 다크 초콜릿",
        "en": "Orange, ginger, dark chocolate",
        "zh": "橙子、生姜、黑巧克力",
        "ja": "オレンジ、ジンジャー、ダークチョコレート"
      },
      "finish": {
        "ko": "부드럽고 달콤한 향신료",
        "en": "Smooth, sweet spice",
        "zh": "柔顺甜美的香料",
        "ja": "なめらかで甘いスパイス"
      },
      "photo": "img/menu/dalmore-15.webp",
      "photoCredit": null
    },
    "aberlour-abunadh": {
      "kind": {
        "ko": "스카치 싱글 몰트",
        "en": "Single malt Scotch",
        "zh": "单一麦芽苏格兰威士忌",
        "ja": "シングルモルト・スコッチ"
      },
      "region": {
        "ko": "스코틀랜드 스페이사이드",
        "en": "Speyside, Scotland",
        "zh": "苏格兰斯佩塞",
        "ja": "スコットランド・スペイサイド"
      },
      "abv": null,
      "abvNote": {
        "ko": "캐스크 스트렝스 · 배치마다 다름 (보통 60% 안팎)",
        "en": "Cask strength, varies by batch (around 60%)",
        "zh": "原桶强度 · 每批次不同（通常60%上下）",
        "ja": "カスクストレングス · バッチごとに異なる（通常60%前後）"
      },
      "cask": {
        "ko": "올로로소 셰리",
        "en": "Oloroso sherry",
        "zh": "Oloroso 雪莉桶",
        "ja": "オロロソ・シェリー樽"
      },
      "about": {
        "ko": "물 한 방울 없이 60도대 원액 그대로 즐기는 진한 셰리",
        "en": "Cask-strength, undiluted sherry in full force",
        "zh": "不加一滴水，60度原酒直饮的浓郁雪莉",
        "ja": "一滴の水も加えず、60度台の原酒そのままの濃厚シェリー"
      },
      "nose": {
        "ko": "다크초콜릿·오렌지",
        "en": "Dark chocolate · orange",
        "zh": "黑巧克力、橙子",
        "ja": "ダークチョコレート、オレンジ"
      },
      "palate": {
        "ko": "진한 셰리·시나몬",
        "en": "Rich sherry · cinnamon",
        "zh": "浓郁的雪莉、肉桂",
        "ja": "濃厚なシェリー、シナモン"
      },
      "finish": {
        "ko": "강하고 긴 스파이스",
        "en": "Long, strong spice",
        "zh": "强烈悠长的香料",
        "ja": "強く長いスパイス"
      },
      "strength": "●●●●●",
      "photo": "img/menu/aberlour-abunadh.webp",
      "photoCredit": null
    },
    "glenallachie-15": {
      "kind": {
        "ko": "스카치 싱글 몰트",
        "en": "Single malt Scotch",
        "zh": "单一麦芽苏格兰威士忌",
        "ja": "シングルモルト・スコッチ"
      },
      "region": {
        "ko": "스코틀랜드 스페이사이드",
        "en": "Speyside, Scotland",
        "zh": "苏格兰斯佩塞",
        "ja": "スコットランド・スペイサイド"
      },
      "abv": "46%",
      "cask": {
        "ko": "페드로 히메네스 · 올로로소 셰리",
        "en": "Pedro Ximénez and Oloroso sherry",
        "zh": "PX · Oloroso 雪莉桶",
        "ja": "PX · オロロソ・シェリー樽"
      },
      "about": {
        "ko": "다크초콜릿처럼 진득하게 남는 셰리의 정점",
        "en": "Dark-chocolate richness — sherry at its boldest",
        "zh": "如黑巧克力般久久萦绕，雪莉的顶点",
        "ja": "ダークチョコのように濃く残るシェリーの頂点"
      },
      "nose": {
        "ko": "건포도·오렌지",
        "en": "Raisin · orange",
        "zh": "葡萄干、橙子",
        "ja": "レーズン、オレンジ"
      },
      "palate": {
        "ko": "다크초콜릿·진한 셰리",
        "en": "Dark chocolate · rich sherry",
        "zh": "黑巧克力、浓郁的雪莉",
        "ja": "ダークチョコレート、濃厚なシェリー"
      },
      "finish": {
        "ko": "코코아·긴 여운",
        "en": "Cocoa · long finish",
        "zh": "可可、悠长的余韵",
        "ja": "ココア、長い余韻"
      },
      "strength": "●●●●○",
      "pick": {
        "ko": "한 단계 더 깊게",
        "en": "One step deeper",
        "zh": "再深一步",
        "ja": "もう一段深く"
      },
      "photo": "img/menu/glenallachie-15.webp",
      "photoCredit": null
    },
    "glendronach-12": {
      "kind": {
        "ko": "스카치 싱글 몰트",
        "en": "Single malt Scotch",
        "zh": "单一麦芽苏格兰威士忌",
        "ja": "シングルモルト・スコッチ"
      },
      "region": {
        "ko": "스코틀랜드 하이랜드",
        "en": "Highlands, Scotland",
        "zh": "苏格兰高地",
        "ja": "スコットランド・ハイランド"
      },
      "abv": "43%",
      "cask": {
        "ko": "페드로 히메네스 · 올로로소 셰리",
        "en": "Pedro Ximénez and Oloroso sherry",
        "zh": "Pedro Ximénez (PX) · Oloroso 雪莉桶",
        "ja": "ペドロ・ヒメネス（PX） · オロロソ・シェリー樽"
      },
      "about": {
        "ko": "꾸덕한 셰리 본연의 깊이가 당기는 두 번째 잔",
        "en": "Rich, classic sherry depth for your second glass",
        "zh": "浓郁雪莉本真的深度，让人想再来一杯",
        "ja": "濃厚なシェリー本来の深みが誘う二杯目"
      },
      "nose": {
        "ko": "체리·다크초콜릿",
        "en": "Cherry · dark chocolate",
        "zh": "樱桃、黑巧克力",
        "ja": "チェリー、ダークチョコレート"
      },
      "palate": {
        "ko": "진한 셰리·시나몬",
        "en": "Rich sherry · cinnamon",
        "zh": "浓郁的雪莉、肉桂",
        "ja": "濃厚なシェリー、シナモン"
      },
      "finish": {
        "ko": "달콤한 다크초콜릿",
        "en": "Sweet dark chocolate",
        "zh": "甜美的黑巧克力",
        "ja": "甘いダークチョコレート"
      },
      "strength": "●●●○○",
      "photo": "img/menu/glendronach-12.webp",
      "photoCredit": null
    },
    "glenmorangie-nectar-dor": {
      "kind": {
        "ko": "스카치 싱글 몰트",
        "en": "Single malt Scotch",
        "zh": "单一麦芽苏格兰威士忌",
        "ja": "シングルモルト・スコッチ"
      },
      "region": {
        "ko": "스코틀랜드 하이랜드",
        "en": "Highlands, Scotland",
        "zh": "苏格兰高地",
        "ja": "スコットランド・ハイランド"
      },
      "abv": "46%",
      "cask": {
        "ko": "버번 통 → 프랑스 소테른 와인 통 마무리",
        "en": "Bourbon cask, finished in Sauternes wine casks",
        "zh": "波本桶 → 法国苏玳 (Sauternes) 贵腐甜酒桶过桶",
        "ja": "バーボン樽 → フランス産ソーテルヌ（貴腐ワイン）樽でフィニッシュ"
      },
      "about": {
        "ko": "프랑스 디저트 와인(소테른) 통에서 마무리해 꿀처럼 달고 부드럽다.",
        "en": "Finished in casks that held Sauternes, the French dessert wine. Honeyed and smooth.",
        "zh": "在法国甜酒苏玳 (Sauternes) 的酒桶中过桶，如蜂蜜般甜润柔滑。",
        "ja": "フランスのデザートワイン（ソーテルヌ）の樽でフィニッシュ。ハチミツのように甘くなめらか。"
      },
      "nose": {
        "ko": "꿀, 레몬, 아몬드",
        "en": "Honey, lemon, almond",
        "zh": "蜂蜜、柠檬、杏仁",
        "ja": "ハチミツ、レモン、アーモンド"
      },
      "palate": {
        "ko": "꿀, 생강, 넛맥",
        "en": "Honey, ginger, nutmeg",
        "zh": "蜂蜜、生姜、肉豆蔻",
        "ja": "ハチミツ、ジンジャー、ナツメグ"
      },
      "finish": {
        "ko": "길고 달콤",
        "en": "Long and sweet",
        "zh": "悠长甜美",
        "ja": "長く甘い"
      },
      "photo": "img/menu/glenmorangie-nectar-dor.webp",
      "photoCredit": null
    },
    "balvenie-14-caribbean": {
      "kind": {
        "ko": "스카치 싱글 몰트",
        "en": "Single malt Scotch",
        "zh": "单一麦芽苏格兰威士忌",
        "ja": "シングルモルト・スコッチ"
      },
      "region": {
        "ko": "스코틀랜드 스페이사이드",
        "en": "Speyside, Scotland",
        "zh": "苏格兰斯佩塞",
        "ja": "スコットランド・スペイサイド"
      },
      "abv": "43%",
      "cask": {
        "ko": "버번 통 → 카리브 럼 통 마무리",
        "en": "Bourbon cask, finished in Caribbean rum casks",
        "zh": "波本桶 → 加勒比朗姆酒桶过桶",
        "ja": "バーボン樽 → カリブ産ラム樽でフィニッシュ"
      },
      "about": {
        "ko": "카리브 럼을 담았던 통에서 마무리해 토피와 열대 과일 향이 난다.",
        "en": "Finished in casks that held Caribbean rum: toffee and tropical fruit.",
        "zh": "在盛过加勒比朗姆酒的酒桶中过桶，带有太妃糖与热带水果的香气。",
        "ja": "カリブ産ラムを貯蔵していた樽でフィニッシュ。トフィーとトロピカルフルーツの香り。"
      },
      "nose": {
        "ko": "토피, 바닐라, 열대 과일",
        "en": "Toffee, vanilla, tropical fruit",
        "zh": "太妃糖、香草、热带水果",
        "ja": "トフィー、バニラ、トロピカルフルーツ"
      },
      "palate": {
        "ko": "바닐라, 토피, 달콤한 오크",
        "en": "Vanilla, toffee, sweet oak",
        "zh": "香草、太妃糖、甜美的橡木",
        "ja": "バニラ、トフィー、甘いオーク"
      },
      "finish": {
        "ko": "부드럽고 따뜻",
        "en": "Soft and warm",
        "zh": "柔和温暖",
        "ja": "やわらかく温かい"
      },
      "photo": "img/menu/balvenie-14-caribbean.webp",
      "photoCredit": null
    },
    "old-fashioned": {
      "kind": {
        "ko": "클래식 칵테일",
        "en": "Classic cocktail",
        "zh": "经典鸡尾酒",
        "ja": "クラシックカクテル"
      },
      "region": null,
      "abv": null,
      "recipe": {
        "ko": "버번(또는 라이) · 설탕 · 앙고스투라 비터스 · 오렌지 필",
        "en": "Bourbon or rye, sugar, Angostura bitters, orange peel",
        "zh": "波本（或黑麦威士忌） · 糖 · Angostura 苦精 · 橙皮",
        "ja": "バーボン（またはライ） · 砂糖 · Angostura ビターズ · オレンジピール"
      },
      "about": {
        "ko": "\"칵테일\"이라는 말이 막 생겼을 무렵의 방식 그대로. 위스키를 가장 위스키답게 마시는 한 잔.",
        "en": "Made the way the word \"cocktail\" first meant it. Whisky, at its most whisky.",
        "zh": "沿用“鸡尾酒”一词刚诞生时的做法。让威士忌喝起来最像威士忌的一杯。",
        "ja": "「カクテル」という言葉が生まれた頃の作り方そのままに。ウイスキーを最もウイスキーらしく味わう一杯。"
      },
      "nose": {
        "ko": "오렌지 껍질, 바닐라",
        "en": "Orange peel, vanilla",
        "zh": "橙皮、香草",
        "ja": "オレンジピール、バニラ"
      },
      "palate": {
        "ko": "진한 위스키, 은은한 단맛, 비터스",
        "en": "Rich whisky, gentle sweetness, bitters",
        "zh": "浓郁的威士忌、淡淡甜味、苦精",
        "ja": "濃厚なウイスキー、ほのかな甘み、ビターズ"
      },
      "finish": {
        "ko": "따뜻하고 길다",
        "en": "Warm and long",
        "zh": "温暖而悠长",
        "ja": "温かく長い"
      },
      "photo": "img/menu/old-fashioned.webp",
      "photoCredit": null
    },
    "cracker": {
      "kind": {
        "ko": "안주",
        "en": "Bite",
        "zh": "小食",
        "ja": "おつまみ"
      },
      "region": null,
      "abv": null,
      "about": {
        "ko": "트러플 크래커에 블루베리 크림을 얹어 먹는 플레이트. 블루베리 · 올리브 · 아몬드가 곁들여 나온다.",
        "en": "Truffle crackers to spread with blueberry cream, with blueberries, olives and almonds on the side.",
        "zh": "把蓝莓奶油抹在松露薄脆饼干上享用的拼盘，佐以蓝莓 · 橄榄 · 杏仁。",
        "ja": "トリュフクラッカーにブルーベリークリームをのせて味わうプレート。ブルーベリー · オリーブ · アーモンドを添えて。"
      },
      "plate": {
        "ko": "트러플 크래커 · 블루베리크림 · 블루베리 · 올리브 · 아몬드",
        "en": "Truffle crackers, blueberry cream, blueberries, olives, almonds",
        "zh": "松露薄脆饼干 · 蓝莓奶油 · 蓝莓 · 橄榄 · 杏仁",
        "ja": "トリュフクラッカー · ブルーベリークリーム · ブルーベリー · オリーブ · アーモンド"
      },
      "scene": true,
      "photo": "img/menu/cracker.webp",
      "photoCredit": null
    },
    "cherry-yogurt-pudding": {
      "kind": {
        "ko": "안주 · 디저트",
        "en": "Bite · dessert",
        "zh": "小食 · 甜点",
        "ja": "おつまみ · デザート"
      },
      "region": null,
      "abv": null,
      "about": {
        "ko": "요거트 푸딩에 체리를 듬뿍 올린 디저트.",
        "en": "Yogurt pudding heaped with cherries.",
        "zh": "酸奶布丁上满满堆着樱桃。",
        "ja": "ヨーグルトプリンに、チェリーをたっぷりのせたデザート。"
      },
      "plate": {
        "ko": "체리 요거트 푸딩 · 체리",
        "en": "Cherry yogurt pudding, cherries",
        "zh": "樱桃酸奶布丁 · 樱桃",
        "ja": "チェリーヨーグルトプリン · チェリー"
      },
      "scene": true,
      "photo": "img/menu/cherry-yogurt-pudding.webp",
      "photoCredit": null
    },
    "cheesecake": {
      "kind": {
        "ko": "안주 · 디저트",
        "en": "Bite · dessert",
        "zh": "小食 · 甜点",
        "ja": "おつまみ · デザート"
      },
      "region": null,
      "abv": null,
      "about": {
        "ko": "치즈케이크 한 조각에 블루베리 크림과 블루베리를 곁들인 디저트.",
        "en": "A slice of cheesecake with blueberry cream and blueberries.",
        "zh": "一块芝士蛋糕，配上蓝莓奶油和蓝莓。",
        "ja": "チーズケーキ1切れに、ブルーベリークリームとブルーベリーを添えたデザート。"
      },
      "plate": {
        "ko": "치즈케이크 · 블루베리크림 · 블루베리",
        "en": "Cheesecake, blueberry cream, blueberries",
        "zh": "芝士蛋糕 · 蓝莓奶油 · 蓝莓",
        "ja": "チーズケーキ · ブルーベリークリーム · ブルーベリー"
      },
      "scene": true,
      "photo": "img/menu/cheesecake.webp",
      "photoCredit": null
    },
    "basil-cheese-mini-pizza": {
      "kind": {
        "ko": "안주",
        "en": "Bite",
        "zh": "小食",
        "ja": "おつまみ"
      },
      "region": null,
      "abv": null,
      "about": {
        "ko": "바질페스토와 네 가지 치즈(모짜렐라 · 체다 · 고다 · 탈레지오)로 구운 미니 피자.",
        "en": "A mini pizza baked with basil pesto and four cheeses: mozzarella, cheddar, gouda and taleggio.",
        "zh": "用罗勒青酱和四种芝士（马苏里拉、切达、高达、塔雷吉欧）烤制的迷你披萨。",
        "ja": "バジルペーストと4種のチーズ（モッツァレラ・チェダー・ゴーダ・タレッジョ）で焼き上げたミニピザ。"
      },
      "plate": {
        "ko": "바질페스토 · 모짜렐라 · 체다 · 고다 · 탈레지오",
        "en": "Basil pesto, mozzarella, cheddar, gouda, taleggio",
        "zh": "罗勒青酱 · 马苏里拉 · 切达 · 高达 · 塔雷吉欧",
        "ja": "バジルペースト · モッツァレラ · チェダー · ゴーダ · タレッジョ"
      },
      "scene": true,
      "photo": "img/menu/basil-cheese-mini-pizza.webp",
      "photoCredit": null
    },
    "acqua-panna": {
      "kind": {
        "ko": "생수 · 탄산 없음",
        "en": "Still mineral water",
        "zh": "矿泉水 · 无气泡",
        "ja": "ミネラルウォーター · 炭酸なし"
      },
      "region": {
        "ko": "이탈리아 토스카나",
        "en": "Tuscany, Italy",
        "zh": "意大利托斯卡纳",
        "ja": "イタリア・トスカーナ"
      },
      "abv": null,
      "about": {
        "ko": "토스카나 언덕의 샘에서 나는 이탈리아 내추럴 미네랄워터. 순하고 부드러워서 위스키 사이사이 입을 헹구는 체이서로 좋다.",
        "en": "Natural mineral water from a spring in the Tuscan hills. Soft and smooth — a good chaser between whiskies.",
        "zh": "源自托斯卡纳山丘泉眼的意大利天然矿泉水。口感温和柔顺，很适合在威士忌之间用来清口。",
        "ja": "トスカーナの丘の泉から湧く、イタリアのナチュラルミネラルウォーター。やさしくまろやかで、ウイスキーの合間に口をリセットするチェイサーにおすすめ。"
      },
      "photo": "img/menu/acqua-panna.webp",
      "photoCredit": {
        "author": "Smuconlaw",
        "license": "CC BY-SA 4.0",
        "url": "https://commons.wikimedia.org/wiki/File:Acqua_Panna_mineral_water_in_a_glass_bottle_-_20140408.jpg"
      }
    },
    "coke": {
      "kind": {
        "ko": "탄산음료 · 캔",
        "en": "Soft drink · can",
        "zh": "软饮 · 罐装",
        "ja": "ソフトドリンク · 缶"
      },
      "region": null,
      "abv": null,
      "about": {
        "ko": "코카콜라 오리지널.",
        "en": "Coca-Cola Original.",
        "zh": "Coca-Cola 经典原味。",
        "ja": "Coca-Cola Original。"
      },
      "photo": "img/menu/coke.webp",
      "photoCredit": {
        "author": "James Larrison",
        "license": "CC BY 2.0",
        "url": "https://commons.wikimedia.org/wiki/File:Coca-Cola_Trio-_Zero_Sugar,_Original,_and_Diet_Coke.jpg"
      }
    },
    "coke-zero": {
      "kind": {
        "ko": "탄산음료 · 캔",
        "en": "Soft drink · can",
        "zh": "软饮 · 罐装",
        "ja": "ソフトドリンク · 缶"
      },
      "region": null,
      "abv": null,
      "about": {
        "ko": "설탕 없는 코카콜라 제로.",
        "en": "Coca-Cola Zero Sugar.",
        "zh": "无糖的 Coca-Cola Zero。",
        "ja": "砂糖不使用のCoca-Cola Zero Sugar。"
      },
      "photo": "img/menu/coke-zero.webp",
      "photoCredit": {
        "author": "James Larrison",
        "license": "CC BY 2.0",
        "url": "https://commons.wikimedia.org/wiki/File:Coca-Cola_Trio-_Zero_Sugar,_Original,_and_Diet_Coke.jpg"
      }
    },
    "ginger-ale": {
      "kind": {
        "ko": "탄산음료",
        "en": "Soft drink",
        "zh": "软饮",
        "ja": "ソフトドリンク"
      },
      "region": null,
      "abv": null,
      "about": {
        "ko": "캐나다드라이 진저에일. 생강 향이 은은하고 달지 않은 편이라 위스키에 섞어 마시기도 좋다.",
        "en": "Canada Dry Ginger Ale — gently gingery and not too sweet, so it also mixes well with whisky.",
        "zh": "Canada Dry 干姜水。姜香淡雅，不太甜，也很适合兑威士忌饮用。",
        "ja": "Canada Dryのジンジャーエール。生姜の香りがほのかで甘さ控えめなので、ウイスキーを割るのにもぴったり。"
      },
      "photo": "img/menu/ginger-ale.webp",
      "photoCredit": {
        "author": "Fmvh",
        "license": "CC BY-SA 4.0",
        "url": "https://commons.wikimedia.org/wiki/File:Canada_Dry_ginger_ale_can.jpg"
      }
    },
    "soda-water": {
      "kind": {
        "ko": "탄산수",
        "en": "Sparkling water",
        "zh": "气泡水",
        "ja": "炭酸水"
      },
      "region": null,
      "abv": null,
      "about": {
        "ko": "단맛도 향도 없는 탄산수. 그대로 마시거나, 위스키에 부어 하이볼로.",
        "en": "Plain sparkling water, no sugar, no flavour. On its own, or poured over whisky for a highball.",
        "zh": "无糖、无香味的气泡水。可直接饮用，或兑入威士忌做成嗨棒。",
        "ja": "甘みも香りもない炭酸水。そのままで、またはウイスキーに注いでハイボールに。"
      },
      "photo": "img/menu/soda-water.webp",
      "photoCredit": {
        "author": "Égoïté",
        "license": "CC BY-SA 3.0",
        "url": "https://commons.wikimedia.org/wiki/File:Verre-eau-gazeuse-au-jardin.jpg",
        "gray": true
      }
    },
    "tamnavulin-sherry": {
      "kind": {
        "ko": "스카치 싱글 몰트",
        "en": "Single malt Scotch",
        "zh": "单一麦芽苏格兰威士忌",
        "ja": "シングルモルト・スコッチ"
      },
      "region": {
        "ko": "스코틀랜드 스페이사이드",
        "en": "Speyside, Scotland",
        "zh": "苏格兰斯佩塞",
        "ja": "スコットランド・スペイサイド"
      },
      "abv": "40%",
      "cask": {
        "ko": "올로로소 셰리",
        "en": "Oloroso sherry",
        "zh": "Oloroso 雪莉桶",
        "ja": "オロロソ・シェリー樽"
      },
      "about": {
        "ko": "가볍고 달콤하게 여는 첫 셰리 데이트",
        "en": "A light, sweet first date with sherry",
        "zh": "轻盈甜美，与雪莉的第一场约会",
        "ja": "軽やかで甘い、シェリーとの初デート"
      },
      "nose": {
        "ko": "바닐라·바나나",
        "en": "Vanilla · banana",
        "zh": "香草、香蕉",
        "ja": "バニラ、バナナ"
      },
      "palate": {
        "ko": "메이플시럽·건포도",
        "en": "Maple syrup · raisin",
        "zh": "枫糖浆、葡萄干",
        "ja": "メープルシロップ、レーズン"
      },
      "finish": {
        "ko": "부드러운 몰트",
        "en": "Soft malt",
        "zh": "柔和的麦芽",
        "ja": "やわらかなモルト"
      },
      "strength": "●●○○○",
      "pick": {
        "ko": "셰리 입문 첫 잔",
        "en": "Your first sherry malt",
        "zh": "雪莉入门第一杯",
        "ja": "シェリー入門の一杯"
      },
      "photo": "img/menu/tamnavulin-sherry.webp",
      "photoCredit": null
    },
    "nomad-outland": {
      "kind": {
        "ko": "블렌디드 스카치",
        "en": "Blended Scotch",
        "zh": "调和苏格兰威士忌",
        "ja": "ブレンデッド・スコッチ"
      },
      "region": {
        "ko": "스코틀랜드 스페이사이드",
        "en": "Speyside, Scotland",
        "zh": "苏格兰斯佩塞",
        "ja": "スコットランド・スペイサイド"
      },
      "abv": "41.3%",
      "cask": {
        "ko": "스코틀랜드 원액 → 헤레스 셰리 통 숙성",
        "en": "Scottish spirit, aged in Jerez sherry casks",
        "zh": "苏格兰原酒在赫雷斯雪莉桶中陈年",
        "ja": "スコットランド原酒をヘレス産シェリー樽で熟成"
      },
      "about": {
        "ko": "헤레스에서 건너온 꿀·건포도의 달큰한 셰리",
        "en": "Honeyed, raisin-sweet sherry from Jerez",
        "zh": "来自赫雷斯的蜂蜜与葡萄干，甜润的雪莉",
        "ja": "ヘレスから渡ってきた蜂蜜とレーズンの甘いシェリー"
      },
      "nose": {
        "ko": "건포도·꿀",
        "en": "Raisin · honey",
        "zh": "葡萄干、蜂蜜",
        "ja": "レーズン、ハチミツ"
      },
      "palate": {
        "ko": "PX 셰리·바닐라",
        "en": "PX sherry · vanilla",
        "zh": "PX雪莉、香草",
        "ja": "PXシェリー、バニラ"
      },
      "finish": {
        "ko": "둥근 견과류 단맛",
        "en": "Round nutty sweetness",
        "zh": "圆润的坚果甜味",
        "ja": "丸みのあるナッツの甘み"
      },
      "strength": "●●●○○",
      "pick": {
        "ko": "달콤한 셰리 블렌드",
        "en": "A sweet sherry blend",
        "zh": "甜美的雪莉调和",
        "ja": "甘いシェリー・ブレンド"
      },
      "photo": "img/menu/nomad-outland.webp",
      "photoCredit": null
    },
    "glenfiddich-12-sherry": {
      "kind": {
        "ko": "스카치 싱글 몰트",
        "en": "Single malt Scotch",
        "zh": "单一麦芽苏格兰威士忌",
        "ja": "シングルモルト・スコッチ"
      },
      "region": {
        "ko": "스코틀랜드 스페이사이드",
        "en": "Speyside, Scotland",
        "zh": "苏格兰斯佩塞",
        "ja": "スコットランド・スペイサイド"
      },
      "abv": "40%",
      "cask": {
        "ko": "버번 통 → 셰리 통 피니시",
        "en": "Bourbon cask, sherry finish",
        "zh": "波本桶 → 雪莉桶过桶",
        "ja": "バーボン樽 → シェリー樽フィニッシュ"
      },
      "about": {
        "ko": "단맛 덜고 깔끔하게 넘어가는 드라이 셰리",
        "en": "Crisp, clean dry sherry without the heaviness",
        "zh": "甜度收敛，干净利落的干型雪莉",
        "ja": "甘さを抑えた、すっきりしたドライシェリー"
      },
      "nose": {
        "ko": "배·말린 살구",
        "en": "Pear · dried apricot",
        "zh": "梨、杏干",
        "ja": "洋梨、干しあんず"
      },
      "palate": {
        "ko": "오크·시트러스",
        "en": "Oak · citrus",
        "zh": "橡木、柑橘",
        "ja": "オーク、シトラス"
      },
      "finish": {
        "ko": "깔끔한 드라이 셰리",
        "en": "Clean, dry sherry",
        "zh": "干净的干型雪莉",
        "ja": "すっきりしたドライシェリー"
      },
      "strength": "●●○○○",
      "pick": {
        "ko": "달지 않은 셰리 — 깔끔한 한 잔",
        "en": "Dry sherry, clean pour",
        "zh": "不甜的雪莉，清爽一杯",
        "ja": "甘くないシェリー、すっきり一杯"
      },
      "photo": "img/menu/glenfiddich-12-sherry.webp",
      "photoCredit": null
    },
    "macallan-12-sherry": {
      "kind": {
        "ko": "스카치 싱글 몰트",
        "en": "Single malt Scotch",
        "zh": "单一麦芽苏格兰威士忌",
        "ja": "シングルモルト・スコッチ"
      },
      "region": {
        "ko": "스코틀랜드 스페이사이드",
        "en": "Speyside, Scotland",
        "zh": "苏格兰斯佩塞",
        "ja": "スコットランド・スペイサイド"
      },
      "abv": "40%",
      "cask": {
        "ko": "스페인 헤레스 셰리 시즈닝 오크",
        "en": "Sherry-seasoned oak from Jerez",
        "zh": "西班牙赫雷斯雪莉酒润过的橡木桶",
        "ja": "ヘレス産シェリーシーズニング・オーク樽"
      },
      "about": {
        "ko": "클래식한 말린 과일과 스파이스, 선물 같은 셰리",
        "en": "Classic dried fruit and spice — a gift in a glass",
        "zh": "经典的果干与香料，如礼物般的雪莉",
        "ja": "王道のドライフルーツとスパイス、贈り物のようなシェリー"
      },
      "nose": {
        "ko": "무화과·육두구",
        "en": "Fig · nutmeg",
        "zh": "无花果、肉豆蔻",
        "ja": "イチジク、ナツメグ"
      },
      "palate": {
        "ko": "말린 과일·생강",
        "en": "Dried fruit · ginger",
        "zh": "果干、生姜",
        "ja": "ドライフルーツ、ジンジャー"
      },
      "finish": {
        "ko": "따뜻한 스파이스",
        "en": "Warm spice",
        "zh": "温暖的香料",
        "ja": "温かいスパイス"
      },
      "strength": "●●●○○",
      "pick": {
        "ko": "셰리 오크의 기준",
        "en": "The sherry-oak benchmark",
        "zh": "雪莉橡木的标准",
        "ja": "シェリーオークの基準"
      },
      "photo": "img/menu/macallan-12-sherry.webp",
      "photoCredit": null
    },
    "glendronach-12-sherry": {
      "kind": {
        "ko": "스카치 싱글 몰트",
        "en": "Single malt Scotch",
        "zh": "单一麦芽苏格兰威士忌",
        "ja": "シングルモルト・スコッチ"
      },
      "region": {
        "ko": "스코틀랜드 하이랜드",
        "en": "Highlands, Scotland",
        "zh": "苏格兰高地",
        "ja": "スコットランド・ハイランド"
      },
      "abv": "43%",
      "cask": {
        "ko": "페드로 히메네스 · 올로로소 셰리",
        "en": "Pedro Ximénez and Oloroso sherry",
        "zh": "PX · Oloroso 雪莉桶",
        "ja": "PX · オロロソ・シェリー樽"
      },
      "about": {
        "ko": "진하고 달콤한 셰리. 2차 한 잔으로 가장 무난한 선택입니다.",
        "en": "Rich and sweet. The safest second glass of the night.",
        "zh": "浓郁甜美。第二杯最稳妥的选择。",
        "ja": "濃厚で甘いシェリー。2杯目にいちばん無難な一杯。"
      },
      "nose": {
        "ko": "건포도 · 체리 · 초콜릿",
        "en": "Raisin, cherry, chocolate",
        "zh": "葡萄干、樱桃、巧克力",
        "ja": "レーズン、チェリー、チョコレート"
      },
      "palate": {
        "ko": "말린 과일 · 진한 셰리 · 시나몬",
        "en": "Dried fruit, rich sherry, cinnamon",
        "zh": "果干、浓郁雪莉、肉桂",
        "ja": "ドライフルーツ、濃厚シェリー、シナモン"
      },
      "finish": {
        "ko": "다크초콜릿 · 스파이스 · 달콤한 여운",
        "en": "Dark chocolate, spice, sweet finish",
        "zh": "黑巧克力、香料、甜美的余韵",
        "ja": "ダークチョコレート、スパイス、甘い余韻"
      },
      "pick": {
        "ko": "2차 한 잔으로 가장 무난",
        "en": "The safest second glass",
        "zh": "第二杯最稳妥",
        "ja": "2杯目にいちばん無難"
      },
      "photo": "img/menu/glendronach-12.webp",
      "photoCredit": null
    },
    "tamdhu-12": {
      "kind": {
        "ko": "스카치 싱글 몰트",
        "en": "Single malt Scotch",
        "zh": "单一麦芽苏格兰威士忌",
        "ja": "シングルモルト・スコッチ"
      },
      "region": {
        "ko": "스코틀랜드 스페이사이드",
        "en": "Speyside, Scotland",
        "zh": "苏格兰斯佩塞",
        "ja": "スコットランド・スペイサイド"
      },
      "abv": "43%",
      "cask": {
        "ko": "셰리 통 100%",
        "en": "100% sherry casks",
        "zh": "100% 雪莉桶",
        "ja": "シェリー樽100%"
      },
      "about": {
        "ko": "묵직한 과실향으로 입안을 채우는 정통 셰리",
        "en": "Full-bodied fruit richness in true sherry style",
        "zh": "沉甸甸的果香填满口腔，正统雪莉",
        "ja": "ずっしりとした果実香で口中を満たす正統派シェリー"
      },
      "nose": {
        "ko": "오렌지·시나몬",
        "en": "Orange · cinnamon",
        "zh": "橙子、肉桂",
        "ja": "オレンジ、シナモン"
      },
      "palate": {
        "ko": "라즈베리잼·오크",
        "en": "Raspberry jam · oak",
        "zh": "覆盆子果酱、橡木",
        "ja": "ラズベリージャム、オーク"
      },
      "finish": {
        "ko": "길게 남는 시트러스",
        "en": "Long, lingering citrus",
        "zh": "悠长的柑橘",
        "ja": "長く残るシトラス"
      },
      "strength": "●●●○○",
      "pick": {
        "ko": "과일 향 좋아하면 이 잔",
        "en": "For fruit lovers",
        "zh": "喜欢果香就选它",
        "ja": "フルーツ好きに"
      },
      "photo": "img/menu/tamdhu-12.webp",
      "photoCredit": null
    },
    "glenfarclas-15": {
      "kind": {
        "ko": "스카치 싱글 몰트",
        "en": "Single malt Scotch",
        "zh": "单一麦芽苏格兰威士忌",
        "ja": "シングルモルト・スコッチ"
      },
      "region": {
        "ko": "스코틀랜드 스페이사이드",
        "en": "Speyside, Scotland",
        "zh": "苏格兰斯佩塞",
        "ja": "スコットランド・スペイサイド"
      },
      "abv": "46%",
      "cask": {
        "ko": "올로로소 셰리",
        "en": "Oloroso sherry",
        "zh": "Oloroso 雪莉桶",
        "ja": "オロロソ・シェリー樽"
      },
      "about": {
        "ko": "46도의 묵직함과 향신료가 감싸는 깊은 셰리 밤",
        "en": "46% warmth and spice for a deep sherry night",
        "zh": "46度的厚重与香料包裹的深邃雪莉之夜",
        "ja": "46度の重みとスパイスが包む深いシェリーの夜"
      },
      "nose": {
        "ko": "크리스마스 케이크",
        "en": "Christmas cake",
        "zh": "圣诞蛋糕",
        "ja": "クリスマスケーキ"
      },
      "palate": {
        "ko": "흑설탕·오크 스파이스",
        "en": "Brown sugar · oak spice",
        "zh": "黑糖、橡木香料",
        "ja": "黒糖、オークスパイス"
      },
      "finish": {
        "ko": "길고 따뜻한 드라이",
        "en": "Long, warm and dry",
        "zh": "悠长温暖的干型",
        "ja": "長く温かいドライ"
      },
      "strength": "●●●●○",
      "pick": {
        "ko": "15년의 깊이",
        "en": "Fifteen years deep",
        "zh": "15年的深度",
        "ja": "15年の深み"
      },
      "photo": "img/menu/glenfarclas-15.webp",
      "photoCredit": null
    },
    "kavalan-solist-sherry": {
      "kind": {
        "ko": "스카치 싱글 몰트",
        "en": "Single malt Scotch",
        "zh": "单一麦芽苏格兰威士忌",
        "ja": "シングルモルト・スコッチ"
      },
      "region": {
        "ko": "대만 이란",
        "en": "Yilan, Taiwan",
        "zh": "台湾 宜兰",
        "ja": "台湾・宜蘭"
      },
      "abv": null,
      "abvNote": {
        "ko": "캐스크 스트렝스 · 배치마다 다름 (보통 54~58%)",
        "en": "Cask strength, varies by batch (usually 54–58%)",
        "zh": "原桶强度 · 每批次不同（通常54–58%）",
        "ja": "カスクストレングス · バッチにより異なる（通常54〜58%）"
      },
      "cask": {
        "ko": "싱글 캐스크 · 올로로소 셰리",
        "en": "Single cask, Oloroso sherry",
        "zh": "单桶 · Oloroso 雪莉桶",
        "ja": "シングルカスク · オロロソ・シェリー樽"
      },
      "about": {
        "ko": "한 통에서 나온 열대과일과 셰리의 강렬한 폭발",
        "en": "Single-cask explosion of tropical fruit and sherry",
        "zh": "单一橡木桶迸发的热带水果与雪莉",
        "ja": "一樽から生まれたトロピカルフルーツとシェリーの爆発"
      },
      "nose": {
        "ko": "대추야자·다크초콜릿",
        "en": "Date · dark chocolate",
        "zh": "椰枣、黑巧克力",
        "ja": "デーツ、ダークチョコレート"
      },
      "palate": {
        "ko": "오크·오렌지",
        "en": "Oak · orange",
        "zh": "橡木、橙子",
        "ja": "オーク、オレンジ"
      },
      "finish": {
        "ko": "깊은 오크와 스파이스",
        "en": "Deep oak and spice",
        "zh": "深邃的橡木与香料",
        "ja": "深いオークとスパイス"
      },
      "strength": "●●●●●",
      "pick": {
        "ko": "진한 셰리의 정점",
        "en": "Sherry at its densest",
        "zh": "浓郁雪莉的顶点",
        "ja": "濃厚シェリーの頂点"
      },
      "photo": "img/menu/kavalan-solist-sherry.webp",
      "photoCredit": null
    },
    "kilchoman-sanaig": {
      "kind": {
        "ko": "스카치 싱글 몰트",
        "en": "Single malt Scotch",
        "zh": "单一麦芽苏格兰威士忌",
        "ja": "シングルモルト・スコッチ"
      },
      "region": {
        "ko": "스코틀랜드 아일라",
        "en": "Islay, Scotland",
        "zh": "苏格兰艾雷岛",
        "ja": "スコットランド・アイラ"
      },
      "abv": "46%",
      "cask": {
        "ko": "버번 통 · 셰리 통 숙성",
        "en": "Ex-bourbon and sherry casks",
        "zh": "波本桶 · 雪莉桶",
        "ja": "バーボン樽 · シェリー樽"
      },
      "about": {
        "ko": "은은한 연기가 달콤한 셰리를 감싸는 반전 밤",
        "en": "Gentle peat smoke wrapped around sweet sherry",
        "zh": "淡淡烟熏包裹甜美雪莉的反转之夜",
        "ja": "ほのかな煙が甘いシェリーを包む反転の夜"
      },
      "nose": {
        "ko": "피트 스모크·오렌지필",
        "en": "Peat smoke · orange peel",
        "zh": "泥煤烟熏、橙皮",
        "ja": "ピートスモーク、オレンジピール"
      },
      "palate": {
        "ko": "진한 셰리·오크",
        "en": "Rich sherry · oak",
        "zh": "浓郁的雪莉、橡木",
        "ja": "濃厚なシェリー、オーク"
      },
      "finish": {
        "ko": "길게 남는 연기",
        "en": "Long, lingering smoke",
        "zh": "悠长的烟熏",
        "ja": "長く残る煙"
      },
      "strength": "●●●●○",
      "pick": {
        "ko": "피트와 셰리의 균형",
        "en": "Peat and sherry in balance",
        "zh": "泥煤与雪莉的平衡",
        "ja": "ピートとシェリーの均衡"
      },
      "photo": "img/menu/kilchoman-sanaig.webp",
      "photoCredit": null
    },
    "ardbeg-uigeadail": {
      "kind": {
        "ko": "스카치 싱글 몰트",
        "en": "Single malt Scotch",
        "zh": "单一麦芽苏格兰威士忌",
        "ja": "シングルモルト・スコッチ"
      },
      "region": {
        "ko": "스코틀랜드 아일라",
        "en": "Islay, Scotland",
        "zh": "苏格兰艾雷岛",
        "ja": "スコットランド・アイラ"
      },
      "abv": "54.2%",
      "cask": {
        "ko": "버번 통 · 셰리 통 숙성",
        "en": "Ex-bourbon and sherry casks",
        "zh": "波本桶 · 雪莉桶",
        "ja": "バーボン樽 · シェリー樽"
      },
      "about": {
        "ko": "강렬한 모닥불 피트 뒤로 셰리가 터지는 한 방",
        "en": "Bold bonfire peat balanced by a rich sherry finish",
        "zh": "强烈篝火泥煤之后，雪莉轰然绽放",
        "ja": "強烈な焚き火ピートの後にシェリーが弾ける一杯"
      },
      "nose": {
        "ko": "타르·모카",
        "en": "Tar · mocha",
        "zh": "焦油、摩卡",
        "ja": "タール、モカ"
      },
      "palate": {
        "ko": "피트 스모크·호두기름",
        "en": "Peat smoke · walnut oil",
        "zh": "泥煤烟熏、核桃油",
        "ja": "ピートスモーク、クルミ油"
      },
      "finish": {
        "ko": "그을린 단맛",
        "en": "Scorched sweetness",
        "zh": "焦烤的甜味",
        "ja": "焦げた甘み"
      },
      "strength": "●●●●●",
      "pick": {
        "ko": "아일라의 힘",
        "en": "The force of Islay",
        "zh": "艾雷岛的力量",
        "ja": "アイラの力"
      },
      "photo": "img/menu/ardbeg-uigeadail.webp",
      "photoCredit": null
    }
  },
  "promo": {
    "floor": 5,
    "address": {
      "ko": "서울 송파구 백제고분로41길 42-20, 5층",
      "en": "5F, 42-20 Baekjegobun-ro 41-gil, Songpa-gu, Seoul",
      "zh": "首尔 松坡区 百济古坟路41街 42-20, 5楼",
      "ja": "ソウル 松坡区 百済古墳路41ギル 42-20、5階"
    },
    "station": {
      "ko": "잠실역 2·8호선 10번 출구에서 900m",
      "en": "900 m from Jamsil Station (Lines 2 & 8), Exit 10",
      "zh": "距蚕室站（2号线、8号线）10号出口900米",
      "ja": "蚕室（チャムシル）駅 2・8号線 10番出口から900m"
    },
    "directions": {
      "ko": "건물 입구로 들어오시면 바로 엘리베이터가 있어요. 5층으로 올라와 주세요.",
      "en": "The elevator is just inside the building entrance. Take it up to the 5th floor.",
      "zh": "一进大楼入口就是电梯，请乘电梯上到5楼。",
      "ja": "建物の入口を入るとすぐにエレベーターがあります。5階までお上がりください。"
    },
    "parking": {
      "ko": "주차는 지원되지 않아요 · 근처 주차장을 이용해 주세요",
      "en": "No parking on site · please use a nearby parking lot",
      "zh": "本店不提供停车 · 请使用附近停车场",
      "ja": "駐車場のご用意はありません · 近くの駐車場をご利用ください"
    },
    "maps": [
      {
        "name": {
          "ko": "네이버 지도",
          "en": "Naver Map",
          "zh": "Naver 地图",
          "ja": "NAVER マップ"
        },
        "url": "https://naver.me/GUTF4SLo"
      },
      {
        "name": {
          "ko": "카카오맵",
          "en": "Kakao Map",
          "zh": "Kakao 地图",
          "ja": "カカオマップ"
        },
        "url": "https://kko.to/4nOHx5G0m"
      }
    ],
    "hours": [
      {
        "days": [
          2,
          3,
          4
        ],
        "open": "19:30",
        "close": "01:00",
        "last": "00:30"
      },
      {
        "days": [
          5
        ],
        "open": "19:30",
        "close": "02:00",
        "last": "01:00"
      },
      {
        "days": [
          6
        ],
        "open": "18:00",
        "close": "02:00",
        "last": "01:00"
      },
      {
        "days": [
          0
        ],
        "open": "18:00",
        "close": "01:00",
        "last": "00:30"
      }
    ],
    "instagram": "deadlysins.bar",
    "phone": "0507-1304-6522",
    "email": "deadly_sins@naver.com",
    "offer": null,
    "photos": {
      "wall": "img/room/sin-wall.webp",
      "entrance": "img/room/entrance.webp",
      "room": [
        "img/room/couple.webp",
        "img/room/table.webp",
        "img/room/long-table.webp"
      ]
    }
  },
  "collect": {
    "enabled": true
  }
};
