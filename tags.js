// NovelAI / Danbooru 프리셋 풀 (14개 세부 슬롯 — 감성 프리셋 & 혼돈/막장 모드용)
const VIBE_STYLE_TAGS = [
  { ko: "투명 수채화 감성", en: "watercolor (medium), soft colors, painterly" },
  { ko: "애니메이션 극장판", en: "anime coloring, cel shading, cinematic, vibrant colors" },
  { ko: "반실사 두꺼운 채색", en: "impasto, rich colors, painterly, dramatic shadows" },
  { ko: "레트로 90년대 애니", en: "1990s (style), retro artstyle, film grain, muted colors" },
  { ko: "사이버 네온 팝", en: "neon palette, chromatic aberration, glowing, high contrast" },
  { ko: "파스텔 몽환 일러", en: "pastel colors, dreamy, glowing particles, light leaks" },
  { ko: "다크 판타지 유화", en: "oil painting (medium), dark atmosphere, gothic, moody lighting" },
  { ko: "선명한 웹툰/라노벨", en: "clean lineart, glossy, bright colors, detailed eyes" },
  { ko: "연필 스케치 + 포인트 컬러", en: "sketch, spot color, loose lines" },
  { ko: "유리/보석 같은 투명감", en: "crystalline, iridescent, sparkling, refraction" }
];

const RANDOM_GENDER_POOL = [
  { label: "1girl, solo", maleFilter: false },
  { label: "1boy, solo", maleFilter: true }
];

const REEL_DEFINITIONS = [
  // ================= SECTION 1: 캐릭터 외형 (6칸) =================
  {
    id: "hair_color",
    section: "appearance",
    icon: "🎨",
    title: "머리 색상",
    normal: [
      { ko: "은발 / 백발", en: "silver hair", fem: 0 },
      { ko: "칠흑 같은 흑발", en: "black hair", fem: 0 },
      { ko: "따뜻한 금발", en: "blonde hair", fem: 0 },
      { ko: "연분홍 벚꽃발", en: "pink hair", fem: 0 },
      { ko: "깊은 남청발", en: "dark blue hair", fem: 0 },
      { ko: "선명한 적발", en: "red hair", fem: 0 },
      { ko: "보라색 자발", en: "purple hair", fem: 0 },
      { ko: "애쉬 그레이", en: "grey hair", fem: 0 },
      { ko: "초코 브라운", en: "brown hair", fem: 0 },
      { ko: "민트/청록발", en: "aqua hair", fem: 0 },
      { ko: "흑발 + 끝단 그라데이션", en: "black hair, gradient hair", fem: 0 },
      { ko: "투톤 시크릿 컬러", en: "two-tone hair, inner color", fem: 0 }
    ],
    chaos: [
      { ko: "무지개 게이밍 RGB 머리", en: "rainbow hair, glowing hair", fem: 0 },
      { ko: "형광 라임색", en: "neon green hair", fem: 0 },
      { ko: "불타오르는 불꽃 머리", en: "fiery hair, glowing", fem: 0 },
      { ko: "반반 갈라진 스플릿 헤어", en: "split-color hair, multicolored hair", fem: 0 }
    ]
  },
  {
    id: "hair_length",
    section: "appearance",
    icon: "✂️",
    title: "머리 길이",
    normal: [
      { ko: "숏컷 / 짧은 머리", en: "short hair", fem: 0 },
      { ko: "어깨선 미디엄", en: "medium hair", fem: 0 },
      { ko: "허리까지 롱헤어", en: "long hair", fem: 1 },
      { ko: "발목까지 초장발", en: "very long hair", fem: 1 },
      { ko: "목덜미 울프 길이", en: "shoulder-length hair", fem: 0 }
    ],
    chaos: [
      { ko: "바닥을 쓸고 다니는 극초장발", en: "absurdly long hair", fem: 0 },
      { ko: "중력을 거스르는 삐죽머리", en: "spiky hair, floating hair", fem: 0 }
    ]
  },
  {
    id: "hair_style",
    section: "appearance",
    icon: "💇",
    title: "헤어스타일",
    normal: [
      { ko: "부스스한 내추럴 컷", en: "messy hair", fem: 0 },
      { ko: "칼단발 보브컷", en: "bob cut", fem: 0 },
      { ko: "하이 포니테일", en: "high ponytail", fem: 0 },
      { ko: "트윈테일", en: "twintails", fem: 1 },
      { ko: "하프업 (반묶음)", en: "half updo", fem: 0 },
      { ko: "느슨하게 땋은 머리", en: "single braid", fem: 0 },
      { ko: "부드러운 웨이브", en: "wavy hair", fem: 0 },
      { ko: "히메컷", en: "hime cut", fem: 1 },
      { ko: "한쪽 눈 가린 앞머리", en: "hair over one eye", fem: 0 },
      { ko: "울프컷 / 레이어드", en: "wolf cut, layered hair", fem: 0 },
      { ko: "로우 번 (똥머리)", en: "hair bun, low bun", fem: 0 },
      { ko: "앞머리 깐 스타일", en: "swept bangs, forehead", fem: 0 }
    ],
    chaos: [
      { ko: "드릴 트윈테일", en: "twin drills, drill hair", fem: 0 },
      { ko: "안테나 바보털 3개", en: "ahoge, huge ahoge", fem: 0 },
      { ko: "폭탄 맞은 폭주 헤어", en: "wild hair, huge hair", fem: 0 }
    ]
  },
  {
    id: "eye_color",
    section: "appearance",
    icon: "👁️",
    title: "눈 색상",
    normal: [
      { ko: "선명한 적안", en: "red eyes", fem: 0 },
      { ko: "푸른 벽안", en: "blue eyes", fem: 0 },
      { ko: "호박색 금안", en: "amber eyes", fem: 0 },
      { ko: "신비한 자안", en: "purple eyes", fem: 0 },
      { ko: "에메랄드 녹안", en: "green eyes", fem: 0 },
      { ko: "은빛 회안", en: "grey eyes", fem: 0 },
      { ko: "오드아이 (짝눈)", en: "heterochromia", fem: 0 },
      { ko: "아쿠아 민트안", en: "aqua eyes", fem: 0 },
      { ko: "부드러운 갈안", en: "brown eyes", fem: 0 },
      { ko: "분홍빛 도화안", en: "pink eyes", fem: 0 }
    ],
    chaos: [
      { ko: "무지개빛 오색 눈동자", en: "multicolored eyes, rainbow eyes", fem: 0 },
      { ko: "형광으로 빛나는 눈", en: "glowing eyes, neon eyes", fem: 0 }
    ]
  },
  {
    id: "eye_face",
    section: "appearance",
    icon: "✨",
    title: "눈 모양 / 얼굴",
    normal: [
      { ko: "날카로운 고양이눈", en: "tsurime, sharp eyes", fem: 0 },
      { ko: "순한 처진 강아지눈", en: "tareme, gentle eyes", fem: 0 },
      { ko: "나른한 삼백안/반눈", en: "sanpaku, half-closed eyes", fem: 0 },
      { ko: "눈 밑 매력점", en: "mole under eye", fem: 0 },
      { ko: "살짝 보이는 송곳니", en: "fang, skin fang", fem: 0 },
      { ko: "파충류/고양이 세로동공", en: "slit pupils", fem: 0 },
      { ko: "눈 안의 별/반짝임", en: "symbol-shaped pupils, sparkling eyes", fem: 0 },
      { ko: "볼에 살짝 주근깨", en: "freckles", fem: 0 },
      { ko: "피곤한 다크서클", en: "bags under eyes", fem: 0 },
      { ko: "그라데이션 보석눈", en: "gradient eyes, detailed eyes", fem: 0 }
    ],
    chaos: [
      { ko: "소용돌이 빙글빙글 눈", en: "spiral eyes, ringed eyes", fem: 0 },
      { ko: "하트 동공", en: "heart-shaped pupils", fem: 0 },
      { ko: "빛나는 레이저 눈빛", en: "glowing eyes, light trails", fem: 0 }
    ]
  },
  {
    id: "concept",
    section: "appearance",
    icon: "🎭",
    title: "종족 / 컨셉",
    normal: [
      { ko: "별을 읽는 마법사", en: "witch, starry motifs", fem: 1 },
      { ko: "고양이 수인", en: "cat ears, cat tail, kemonomimi", fem: 0 },
      { ko: "고귀한 흡혈귀", en: "vampire, gothic aesthetic", fem: 0 },
      { ko: "타락천사", en: "fallen angel, black wings, halo", fem: 0 },
      { ko: "사이버펑크 해커", en: "cyberpunk, glowing headset", fem: 0 },
      { ko: "기계 인형 안드로이드", en: "android, mechanical joints", fem: 0 },
      { ko: "숲의 엘프", en: "elf, pointy ears", fem: 0 },
      { ko: "악마 뿔 + 꼬리", en: "demon horns, demon tail", fem: 0 },
      { ko: "여우 수인", en: "fox ears, fox tail", fem: 0 },
      { ko: "비 오는 날의 탐정", en: "detective, mysterious", fem: 0 }
    ],
    chaos: [
      { ko: "월급 밀린 마왕", en: "demon lord, horns, exhausted", fem: 0 },
      { ko: "편의점 털러 온 중세 기사", en: "knight, plate armor", fem: 0 },
      { ko: "치킨 배달하는 사이보그", en: "cyborg, helmet, delivery box", fem: 0 },
      { ko: "야근 중인 저승사자", en: "grim reaper, hood, coffee mug", fem: 0 },
      { ko: "라면 끓이는 우주비행사", en: "astronaut, spacesuit, chopsticks", fem: 0 }
    ]
  },

  // ================= SECTION 2: 의상 · 포즈 · 배경 · 연출 (8칸) =================
  {
    id: "outfit",
    section: "scene",
    icon: "👗",
    title: "의상 / 패션",
    normal: [
      { ko: "오버핏 후드티", en: "oversized hoodie, casual", fem: 0 },
      { ko: "고스로리 프릴 드레스", en: "gothic lolita, frilled dress, lace trim", fem: 1 },
      { ko: "세일러 교복 + 가디건", en: "sailor collar, pleated skirt, cardigan", fem: 1 },
      { ko: "스트릿 테크웨어", en: "techwear, cropped jacket, straps", fem: 0 },
      { ko: "화려한 기모노", en: "floral kimono, wide sleeves, obi", fem: 0 },
      { ko: "깔끔한 쓰리피스 정장", en: "tailored suit, vest, necktie", fem: 0 },
      { ko: "겨울 롱코트 + 목도리", en: "wool coat, plaid scarf", fem: 0 },
      { ko: "판타지 경갑 + 망토", en: "fantasy armor, shoulder cape", fem: 0 },
      { ko: "펑크 록 가죽 자켓", en: "leather jacket, boots", fem: 0 }
    ],
    chaos: [
      { ko: "갑옷 위에 파자마", en: "pajamas over plate armor", fem: 0 },
      { ko: "상어 잠옷 원피스", en: "shark onesie, hood up", fem: 0 },
      { ko: "김장 조끼 + 고스로리", en: "floral quilted vest, gothic lolita dress", fem: 0 },
      { ko: "바나나 코스튬", en: "banana costume", fem: 0 }
    ]
  },
  {
    id: "accessory",
    section: "scene",
    icon: "🎀",
    title: "액세서리",
    normal: [
      { ko: "동그란 금테 안경", en: "round eyewear, glasses", fem: 0 },
      { ko: "목에 건 헤드폰", en: "headphones around neck", fem: 0 },
      { ko: "베레모", en: "beret", fem: 0 },
      { ko: "십자가 귀걸이", en: "cross earrings", fem: 0 },
      { ko: "초커 목걸이", en: "choker", fem: 0 },
      { ko: "검은 가죽 장갑", en: "black gloves, fingerless gloves", fem: 0 },
      { ko: "한쪽 눈 안대", en: "eyepatch", fem: 0 },
      { ko: "코 위 반창고", en: "bandaid on nose", fem: 0 }
    ],
    chaos: [
      { ko: "머리 위에 교통 콘", en: "traffic cone on head", fem: 0 },
      { ko: "방독면", en: "gas mask", fem: 0 },
      { ko: "화려한 왕관 + 모노클", en: "crown, monocle", fem: 0 }
    ]
  },
  {
    id: "expression",
    section: "scene",
    icon: "😊",
    title: "표정 / 감정",
    normal: [
      { ko: "윙크 + 밝은 미소", en: "wink, cheerful smile", fem: 0 },
      { ko: "도도한 비웃음", en: "smug, smirk", fem: 0 },
      { ko: "얼굴 붉히며 당황", en: "blushing, embarrassed", fem: 0 },
      { ko: "아련하게 눈물 글썽", en: "tearing up, parted lips", fem: 0 },
      { ko: "졸린 하품", en: "sleepy, yawning", fem: 0 },
      { ko: "장난스러운 쉿", en: "playful smirk, shushing", fem: 0 },
      { ko: "무표정 + 차가운 시선", en: "expressionless, cold gaze", fem: 0 }
    ],
    chaos: [
      { ko: "영혼이 빠져나간 표정", en: "soul leaving body, blank stare", fem: 0 },
      { ko: "극대노 + 핏대", en: "furious, shouting, vein pop", fem: 0 },
      { ko: "볼 빵빵 음식 우물우물", en: "puffed cheeks, crumbs on face", fem: 0 },
      { ko: "광기 어린 웃음", en: "crazy smile, wide eyes", fem: 0 }
    ]
  },
  {
    id: "pose",
    section: "scene",
    icon: "💃",
    title: "포즈 / 행동",
    normal: [
      { ko: "뒤돌아보기", en: "looking back, over shoulder", fem: 0 },
      { ko: "무릎 감싸고 앉기", en: "sitting, hugging own legs", fem: 0 },
      { ko: "허공에 두둥실 떠있기", en: "floating, outstretched arms", fem: 0 },
      { ko: "고개 갸웃 + 앞으로 숙이기", en: "leaning forward, head tilt", fem: 0 },
      { ko: "창가에 턱 괴기", en: "head rest, elbow rest", fem: 0 },
      { ko: "주머니에 손 넣고 걷기", en: "hands in pockets, walking", fem: 0 }
    ],
    chaos: [
      { ko: "공중제비 도는 중", en: "midair, upside down, chaotic pose", fem: 0 },
      { ko: "바닥에 대자로 뻗음", en: "sprawled on floor, defeated", fem: 0 },
      { ko: "기묘한 죠죠 포즈", en: "jojo pose, dramatic hand gesture", fem: 0 },
      { ko: "비장하게 쌍따봉", en: "double thumbs up, intense determination", fem: 0 }
    ]
  },
  {
    id: "background",
    section: "scene",
    icon: "🌆",
    title: "배경 / 날씨",
    normal: [
      { ko: "비 내리는 네온 시티", en: "cyberpunk city, neon lights, rainy street, night", fem: 0 },
      { ko: "노을 지는 학교 옥상", en: "school rooftop, sunset, orange sky", fem: 0 },
      { ko: "마법 도서관", en: "grand library, floating books, candlelight", fem: 0 },
      { ko: "벚꽃 흩날리는 신사", en: "shinto shrine, cherry blossoms, spring", fem: 0 },
      { ko: "포근한 내 방", en: "cozy bedroom, fairy lights, night", fem: 0 },
      { ko: "은하수 쏟아지는 절벽", en: "cliff, starry sky, milky way", fem: 0 },
      { ko: "해 질 녘 전철 내부", en: "train interior, golden hour", fem: 0 }
    ],
    chaos: [
      { ko: "불타는 주방 한가운데", en: "kitchen on fire, smoke, burning frying pan", fem: 0 },
      { ko: "우주 한복판 포장마차", en: "outer space, planets, street food stall", fem: 0 },
      { ko: "거대 고양이 도시", en: "cityscape, giant cats in background", fem: 0 },
      { ko: "화산 분화구 앞 피크닉", en: "volcano erupting, lava, picnic blanket", fem: 0 }
    ]
  },
  {
    id: "camera",
    section: "scene",
    icon: "🎥",
    title: "구도 / 조명",
    normal: [
      { ko: "하이 앵글 + 역광", en: "from above, backlighting, rim lighting", fem: 0 },
      { ko: "더치 앵글 + 극적 조명", en: "dutch angle, dramatic lighting", fem: 0 },
      { ko: "클로즈업 + 보케", en: "close-up, portrait, bokeh", fem: 0 },
      { ko: "카우보이 샷 + 노을빛", en: "cowboy shot, golden hour", fem: 0 },
      { ko: "로우 앵글 + 위압감", en: "from below, dramatic shadows", fem: 0 },
      { ko: "어안 렌즈 (피쉬아이)", en: "fisheye lens, wide angle", fem: 0 }
    ],
    chaos: [
      { ko: "0.5배율 광각 셀카", en: "extreme close-up, fisheye distortion, goofy selfie", fem: 0 },
      { ko: "CCTV 감시카메라 시점", en: "security camera view, high angle, grainy", fem: 0 },
      { ko: "유리창에 얼굴 찌부됨", en: "face pressed against glass, close-up", fem: 0 }
    ]
  },
  {
    id: "prop",
    section: "scene",
    icon: "🎲",
    title: "소품 / 동물",
    normal: [
      { ko: "따뜻한 라떼 머그컵", en: "holding mug, steaming coffee", fem: 0 },
      { ko: "낡은 가죽 마도서", en: "holding grimoire, glowing runes", fem: 0 },
      { ko: "검은 고양이 한 마리", en: "black cat, holding cat", fem: 0 },
      { ko: "빛나는 검 / 무기", en: "holding glowing sword", fem: 0 },
      { ko: "레트로 필름 카메라", en: "holding vintage camera", fem: 0 },
      { ko: "푸른 장미 꽃다발", en: "holding bouquet of blue roses", fem: 0 }
    ],
    chaos: [
      { ko: "사람만 한 대왕 크루아상", en: "holding giant croissant", fem: 0 },
      { ko: "떠다니는 러버덕 군단", en: "surrounded by floating rubber ducks", fem: 0 },
      { ko: "불 뿜는 초미니 드래곤", en: "tiny dragon on shoulder", fem: 0 },
      { ko: "대파 쌍검술", en: "dual wielding green onions", fem: 0 },
      { ko: "선글라스 낀 비둘기", en: "pigeon wearing sunglasses on shoulder", fem: 0 }
    ]
  },
  {
    id: "effect",
    section: "scene",
    icon: "⚡",
    title: "이펙트 / 연출",
    normal: [
      { ko: "흩날리는 빛 가루", en: "light particles, sparkling", fem: 0 },
      { ko: "흩날리는 꽃잎", en: "falling petals, wind", fem: 0 },
      { ko: "렌즈 플레어 + 빛망울", en: "lens flare, bokeh", fem: 0 },
      { ko: "푸른 마법진 오라", en: "magic circle, glowing aura", fem: 0 },
      { ko: "흩날리는 깃털", en: "falling feathers", fem: 0 },
      { ko: "글리치 / 색수차", en: "chromatic aberration, glitch", fem: 0 }
    ],
    chaos: [
      { ko: "만화 집중선 + 충격파", en: "speed lines, impact frame", fem: 0 },
      { ko: "뒤에서 대폭발", en: "explosion in background, fire, sparks", fem: 0 },
      { ko: "무지개 오라 폭주", en: "rainbow aura, blinding light", fem: 0 }
    ]
  }
];
