// 設計原則與適用限制詳見 EVIDENCE_REGISTRY.md。

export const ROOMS = [
  {
    id: 'entryway',
    name: '玄關走廊',
    shortName: '玄關',
    subtitle: '出入動線與第一道防走失門檻',
    cameraPos: [-3.1, 1.55, 3.6],
    lookAt: [-6.4, 0.72, 3.6]
  },
  {
    id: 'living',
    name: '客廳起居',
    shortName: '客廳',
    subtitle: '光影節律、定向感與智慧語音／用藥守護',
    cameraPos: [-2.35, 1.55, 1.37],
    lookAt: [-4.55, 1.02, -2.65]
  },
  {
    id: 'kitchen',
    name: '餐廳與廚房',
    shortName: '餐廚',
    subtitle: '用火防溢水安全、透明櫥櫃與高對比餐具',
    cameraPos: [1.1, 1.55, -0.9],
    lookAt: [3.8, 0.83, -3.6]
  },
  {
    id: 'bathroom',
    name: '浴廁空間',
    shortName: '浴廁',
    subtitle: '防滑對比、恆溫防燙、鏡像緩解與隱私雷達',
    cameraPos: [3.65, 1.55, 2.55],
    lookAt: [5.65, 1.15, 3.1]
  },
  {
    id: 'bedroom',
    name: '臥室休憩區',
    shortName: '臥室',
    subtitle: '離床預警床墊、衣櫃圖示與夜間起夜導引',
    cameraPos: [-1.05, 1.55, 1.05],
    lookAt: [0.65, 1.15, 3.85]
  }
];

export const HOTSPOTS = [
  {
    "id": "dark-mat",
    "roomId": "entryway",
    "title": "玄關地墊與高低差",
    "category": "行走安全",
    "anchor": [
      -5.5,
      0.25,
      3.6
    ],
    "viewPos": [
      -3.3,
      1.55,
      3.6
    ],
    "viewTarget": [
      -5.5,
      0.12,
      3.6
    ],
    "monologue": "「這裡有一階嗎？」",
    "hazardTitle": "顏色突然改變",
    "hazardDesc": "有些人會停在深色地墊前，或刻意抬腳跨過。鬆動的邊緣也容易勾住鞋尖。",
    "solutionTitle": "讓地面看起來連續",
    "solutionDesc": "先試著移走地墊。若需要吸水，選近似地板顏色、薄且牢固止滑的款式。",
    "techProducts": [
      "平整止滑地材"
    ],
    "evidence": [
      {
        "code": "照護建議",
        "detail": "部分人可能把地墊當成障礙物，並非每個人都會看成深坑。"
      }
    ],
    "practice": "從門外和屋內各看一次，確認開門時地墊不會捲起。",
    "source": "英國 NHS｜失智友善居家設計",
    "url": "https://www.nhs.uk/conditions/dementia/living-with-dementia/home-environment/"
  },
  {
    "id": "wandering-door",
    "roomId": "entryway",
    "title": "大門開啟提醒",
    "category": "外出自主",
    "anchor": [
      -6.68,
      1.35,
      3.6
    ],
    "viewPos": [
      -4,
      1.55,
      3.6
    ],
    "viewTarget": [
      -6.8,
      1.25,
      3.6
    ],
    "monologue": "「我想出去走一走。」",
    "hazardTitle": "出門時沒人知道",
    "hazardDesc": "若不容易辨認返家路線，獨自外出時可能需要協助。先了解想去哪裡。",
    "solutionTitle": "約好外出方式",
    "solutionDesc": "一起安排熟悉的散步路線。經本人同意，可用門磁通知家人，並保持逃生通道暢通。",
    "techProducts": [
      "門磁提示器",
      "聯絡手環"
    ],
    "evidence": [
      {
        "code": "輔具使用說明",
        "detail": "門磁只能提示門被打開。若考慮定位，需另談本人意願及誰能查看位置。"
      }
    ],
    "practice": "一起開門測試，確認誰會收到通知、誰能陪同外出。",
    "source": "英國 Alzheimer’s Society｜生活科技與輔具",
    "url": "https://www.alzheimers.org.uk/get-support/living-with-dementia/how-technology-can-help"
  },
  {
    "id": "glare-lighting",
    "roomId": "living",
    "title": "窗邊眩光與陰影",
    "category": "舒適照明",
    "anchor": [
      -6.5,
      1.72,
      -1.8
    ],
    "viewPos": [
      -2.6,
      1.55,
      -0.8
    ],
    "viewTarget": [
      -6,
      1.35,
      -1.8
    ],
    "monologue": "「下午坐這裡，有點刺眼。」",
    "hazardTitle": "窗邊亮、走道暗",
    "hazardDesc": "強光照在亮面地板上，可能讓人難以看清前方，也可能看起來像積水。",
    "solutionTitle": "保留日光，減少反光",
    "solutionDesc": "有直射光時拉上透光紗簾，傍晚提早開燈，補亮沙發和走道間的暗處。",
    "techProducts": [
      "透光窗簾",
      "可調亮度的燈具"
    ],
    "evidence": [
      {
        "code": "照護建議",
        "detail": "居家指引建議明亮、均勻的照明。畫面只示範光線變化，無法預測睡眠或情緒。"
      }
    ],
    "practice": "坐在常用的椅子上，早晚各看一次地面，找出刺眼的亮斑。",
    "source": "英國 NHS｜失智友善居家設計",
    "url": "https://www.nhs.uk/conditions/dementia/living-with-dementia/home-environment/"
  },
  {
    "id": "clock-orientation",
    "roomId": "living",
    "title": "日期與時間提示",
    "category": "時間辨識",
    "anchor": [
      -4.2,
      1.92,
      -4.65
    ],
    "viewPos": [
      -4.2,
      1.55,
      -3.0
    ],
    "viewTarget": [
      -4.2,
      1.78,
      -4.65
    ],
    "monologue": "「今天星期幾？」",
    "hazardTitle": "看得到鐘，讀不到日期",
    "hazardDesc": "只顯示時間的鐘，未必能回答現在是上午還是下午。",
    "solutionTitle": "把常問的資訊放在眼前",
    "solutionDesc": "依本人習慣，選大字日曆鐘或紙本日曆，放在坐下就能看見的位置。",
    "techProducts": [
      "日曆鐘",
      "每日行程卡"
    ],
    "evidence": [
      {
        "code": "輔具使用說明",
        "detail": "日曆鐘可整合日期與時段資訊。若熟悉指針鐘，也可以保留。 此處日期取自裝置，鐘面時間隨所選情境示範。"
      }
    ],
    "practice": "從沙發看過去，確認日期、星期和上下午都清楚，並定期校時。",
    "source": "英國 Alzheimer’s Society｜生活科技與輔具",
    "url": "https://www.alzheimers.org.uk/get-support/living-with-dementia/how-technology-can-help"
  },
  {
    "id": "clutter-rug",
    "roomId": "living",
    "title": "地毯與走道電線",
    "category": "行走安全",
    "anchor": [
      -3.95,
      0.06,
      -1.07
    ],
    "viewPos": [
      -1.4,
      1.55,
      0.4
    ],
    "viewTarget": [
      -3.5,
      0.25,
      -1.6
    ],
    "monologue": "「這條線擋住我的腳了。」",
    "hazardTitle": "腳邊有障礙",
    "hazardDesc": "地毯邊緣與散落的電線容易絆腳，繁複花紋也可能干擾地面辨識。",
    "solutionTitle": "留出順暢的走道",
    "solutionDesc": "移除鬆動地毯，將線材沿牆固定。確認桌角沒有伸進常走的路線。",
    "techProducts": [
      "沿牆線槽",
      "圓角桌"
    ],
    "evidence": [
      {
        "code": "照護建議",
        "detail": "指引建議避免易絆倒的地墊與強烈圖紋，選用穩固、邊角圓滑的桌子。"
      }
    ],
    "practice": "從沙發走到餐桌，檢查轉彎處和助行器經過的位置。",
    "source": "英國 NHS｜失智友善居家設計",
    "url": "https://www.nhs.uk/conditions/dementia/living-with-dementia/home-environment/"
  },
  {
    "id": "smart-speaker",
    "roomId": "living",
    "title": "日常語音提醒",
    "category": "生活作息",
    "anchor": [
      -5.75,
      0.72,
      -3.55
    ],
    "viewPos": [
      -5.65,
      1.34,
      -2.62
    ],
    "viewTarget": [
      -5.75,
      0.68,
      -3.55
    ],
    "monologue": "「下午是不是有約？」",
    "hazardTitle": "提醒太多，反而分心",
    "hazardDesc": "背景聲音大或訊息太長時，可能聽不清楚下一步要做什麼。",
    "solutionTitle": "一次只說一件事",
    "solutionDesc": "選用熟悉的聲音，在適當時間播放短句。若聲音令人不安，改用紙卡。",
    "techProducts": [
      "定時語音提醒器",
      "提示卡"
    ],
    "evidence": [
      {
        "code": "輔具使用說明",
        "detail": "語音可依作息預錄與排程。播放成功不代表已聽見或完成活動。"
      }
    ],
    "practice": "先關掉電視，試播「散步的時間到了」，問本人是否聽得清楚、願意繼續用。",
    "source": "英國 Alzheimer’s Society｜生活科技與輔具",
    "url": "https://www.alzheimers.org.uk/get-support/living-with-dementia/how-technology-can-help"
  },
  {
    "id": "smart-pillbox",
    "roomId": "living",
    "title": "分次取藥提醒",
    "category": "用藥安全",
    "anchor": [
      -5.75,
      0.71,
      -3.95
    ],
    "viewPos": [
      -5.34,
      1.31,
      -2.84
    ],
    "viewTarget": [
      -5.75,
      0.68,
      -3.84
    ],
    "monologue": "「這一格是今天的藥嗎？」",
    "hazardTitle": "不確定是否已服藥",
    "hazardDesc": "同時看到多個時段的藥，可能拿錯或重複取用。",
    "solutionTitle": "安排核對與協助",
    "solutionDesc": "請藥師確認藥物能否分裝，約定由誰核對。若不確定是否已服藥，先詢問藥師或醫師，勿自行補服。",
    "techProducts": [
      "定時分格藥盒",
      "服藥紀錄表"
    ],
    "evidence": [
      {
        "code": "輔具使用說明",
        "detail": "部分藥盒能在設定時間開啟指定格。取藥紀錄無法證實已吞服。"
      }
    ],
    "practice": "用空藥盒示範一次，確認提醒沒有人回應時由誰接手。",
    "source": "英國 Alzheimer’s Society｜生活科技與輔具",
    "url": "https://www.alzheimers.org.uk/get-support/living-with-dementia/how-technology-can-help"
  },
  {
    "id": "gas-stove",
    "roomId": "kitchen",
    "title": "爐火與關機提醒",
    "category": "烹調安全",
    "anchor": [
      4.2,
      1.05,
      -4.42
    ],
    "viewPos": [
      3.2,
      1.55,
      -2
    ],
    "viewTarget": [
      4.2,
      1,
      -4.42
    ],
    "monologue": "「我剛剛有關火嗎？」",
    "hazardTitle": "離開時爐具仍在加熱",
    "hazardDesc": "烹調中途分心，可能忘了鍋子還在加熱。",
    "solutionTitle": "一起煮，也一起檢查",
    "solutionDesc": "若曾忘記關火，先安排陪同烹調。請合格人員評估自動關閉裝置或合適的爐具。",
    "techProducts": [
      "自動關閉裝置",
      "電磁爐"
    ],
    "evidence": [
      {
        "code": "輔具使用說明",
        "detail": "部分設備可切斷供氣或關閉爐具。即使沒有明火，鍋具仍可能燙傷人。"
      }
    ],
    "practice": "在爐具關閉且冷卻時，確認開關標示是否清楚，練習指出關閉位置。",
    "source": "英國 Alzheimer’s Society｜生活科技與輔具",
    "url": "https://www.alzheimers.org.uk/get-support/living-with-dementia/how-technology-can-help"
  },
  {
    "id": "white-tableware",
    "roomId": "kitchen",
    "title": "餐盤與食物對比",
    "category": "自主用餐",
    "anchor": [
      2.35,
      0.92,
      -1.6
    ],
    "viewPos": [
      2.16,
      1.46,
      -0.82
    ],
    "viewTarget": [
      2.25,
      0.82,
      -1.6
    ],
    "monologue": "「白飯和盤子顏色好像。」",
    "hazardTitle": "食物輪廓不清",
    "hazardDesc": "淺色食物放在白盤上，或餐盤和桌面同色時，可能很難分辨邊界。",
    "solutionTitle": "讓食物和盤緣更好認",
    "solutionDesc": "依菜色選不同明暗的素色餐盤，再搭配顏色有別的桌面或餐墊。",
    "techProducts": [
      "素色餐盤",
      "止滑餐墊"
    ],
    "evidence": [
      {
        "code": "小型介入研究",
        "detail": "一項僅納入 9 位重度阿茲海默症男性的小型研究發現，高對比餐具有助部分人增加攝取量。沒有通用的最佳顏色。"
      }
    ],
    "practice": "用同一道菜比較兩種盤子，觀察哪一種更容易找到食物，並詢問本人偏好。",
    "source": "Dunne 等人（2004）｜餐具對比研究",
    "url": "https://pubmed.ncbi.nlm.nih.gov/15297089/"
  },
  {
    "id": "glass-cabinet",
    "roomId": "kitchen",
    "title": "櫥櫃餐具標示",
    "category": "物品辨識",
    "anchor": [
      5.55,
      2.15,
      -4.42
    ],
    "viewPos": [
      4.6,
      1.55,
      -2
    ],
    "viewTarget": [
      5.55,
      2.1,
      -4.5
    ],
    "monologue": "「我的杯子放在哪裡？」",
    "hazardTitle": "櫃門看起來都一樣",
    "hazardDesc": "相似的門板缺少線索，可能得打開好幾扇才找到杯子。",
    "solutionTitle": "讓常用物品容易找到",
    "solutionDesc": "保留熟悉位置，在櫃門貼杯子照片和簡短文字。常用物品放在不必踮腳就能拿到的地方。",
    "techProducts": [
      "實物照片",
      "透明櫃門"
    ],
    "evidence": [
      {
        "code": "照護建議",
        "detail": "櫃門標示可提供尋物線索。若透明門後的雜物太多，簡單照片可能更合適。"
      }
    ],
    "practice": "先只標示最常用的一格，觀察下次拿杯子時是否還需要逐格尋找。",
    "source": "英國 NHS｜失智友善居家設計",
    "url": "https://www.nhs.uk/conditions/dementia/living-with-dementia/home-environment/"
  },
  {
    "id": "water-flood",
    "roomId": "kitchen",
    "title": "水槽防溢提醒",
    "category": "用水安全",
    "anchor": [
      2.9,
      1.05,
      -4.42
    ],
    "viewPos": [
      3.03,
      1.55,
      -2.77
    ],
    "viewTarget": [
      2.9,
      0.71,
      -4.2
    ],
    "monologue": "「水龍頭還開著嗎？」",
    "hazardTitle": "水流沒有停",
    "hazardDesc": "水槽排水不順，加上忘記關水，可能造成地面積水。",
    "solutionTitle": "讓關水更直覺",
    "solutionDesc": "優先保留熟悉、容易操作的開關。反覆溢水時，可評估漏水警報或自動斷水裝置。",
    "techProducts": [
      "漏水感測器",
      "自動斷水閥"
    ],
    "evidence": [
      {
        "code": "輔具使用說明",
        "detail": "漏水警報與自動斷水是不同功能，安裝前需確認設備能做什麼。"
      }
    ],
    "practice": "保持地面乾燥，用設備的測試功能確認誰會收到警報。",
    "source": "英國 Alzheimer’s Society｜生活科技與輔具",
    "url": "https://www.alzheimers.org.uk/get-support/living-with-dementia/how-technology-can-help"
  },
  {
    "id": "white-toilet",
    "roomId": "bathroom",
    "title": "馬桶座與扶手",
    "category": "如廁安全",
    "anchor": [
      5.5,
      0.65,
      3.85
    ],
    "viewPos": [
      3.8,
      1.55,
      2.55
    ],
    "viewTarget": [
      5.5,
      0.55,
      3.85
    ],
    "monologue": "「哪裡可以扶一下？」",
    "hazardTitle": "座面和背景融在一起",
    "hazardDesc": "馬桶、牆壁和扶手都是白色時，可能不容易看出座面邊緣或支撐點。",
    "solutionTitle": "讓座面和扶手更顯眼",
    "solutionDesc": "換上有明暗對比的馬桶座，選霧面止滑地材。扶手位置與固定方式請專業人員評估。",
    "techProducts": [
      "對比色馬桶座",
      "固定式扶手"
    ],
    "evidence": [
      {
        "code": "照護建議",
        "detail": "NHS 建議馬桶座與周邊形成色彩對比，避免反光地坪。"
      }
    ],
    "practice": "從浴廁門口看，確認能分辨座面和扶手，再檢查地面有無反光或積水。",
    "source": "英國 NHS｜失智友善居家設計",
    "url": "https://www.nhs.uk/conditions/dementia/living-with-dementia/home-environment/"
  },
  {
    "id": "scald-tap",
    "roomId": "bathroom",
    "title": "水溫與沐浴椅",
    "category": "洗澡安全",
    "anchor": [
      4.2,
      1.2,
      0.72
    ],
    "viewPos": [
      4.56,
      1.55,
      2.84
    ],
    "viewTarget": [
      4.22,
      1.12,
      0.7
    ],
    "monologue": "「我想坐著慢慢洗。」",
    "hazardTitle": "水溫變化與站立負擔",
    "hazardDesc": "有些人不易察覺水太燙，或在濕滑環境中難以久站。",
    "solutionTitle": "先試水溫，再安心坐下",
    "solutionDesc": "每次洗澡前確認水溫，視需要陪同。請專業人員評估防燙裝置及穩固的沐浴椅。",
    "techProducts": [
      "恆溫混水閥",
      "沐浴椅"
    ],
    "evidence": [
      {
        "code": "照護建議",
        "detail": "洗浴建議包含確認水溫、使用坐椅及依能力提供協助。裝了恆溫設備仍需試水。"
      }
    ],
    "practice": "在地面乾燥時確認椅子穩固、用品伸手可及，避免坐下後還要起身拿東西。",
    "source": "美國 Alzheimer’s Association｜洗澡與安全",
    "url": "https://www.alz.org/help-support/caregiving/daily-care/bathing"
  },
  {
    "id": "mirror-agnosia",
    "roomId": "bathroom",
    "title": "鏡面與倒影",
    "category": "情緒舒適",
    "anchor": [
      6.75,
      1.52,
      2
    ],
    "viewPos": [
      4.2,
      1.55,
      2.1
    ],
    "viewTarget": [
      6.8,
      1.48,
      2
    ],
    "monologue": "「裡面是不是有人？」",
    "hazardTitle": "倒影讓人不安",
    "hazardDesc": "部分人可能沒認出自己的倒影，以為浴廁裡還有其他人。",
    "solutionTitle": "需要時才遮住鏡子",
    "solutionDesc": "若本人對倒影感到不安，先陪伴並暫時遮住鏡面。仍喜歡照鏡子的人可保留使用。",
    "techProducts": [
      "可開合的鏡面遮板"
    ],
    "evidence": [
      {
        "code": "照護建議",
        "detail": "指引建議依實際困擾決定是否遮鏡，並非所有失智者都需要。"
      }
    ],
    "practice": "留意不安是否只在特定角度或時段出現，比較遮住鏡子前後的反應。",
    "source": "英國 NHS｜失智友善居家設計",
    "url": "https://www.nhs.uk/conditions/dementia/living-with-dementia/home-environment/"
  },
  {
    "id": "bathroom-radar",
    "roomId": "bathroom",
    "title": "浴廁求助與隱私",
    "category": "緊急應變",
    "anchor": [
      4.8,
      2.28,
      4.75
    ],
    "viewPos": [
      3.9,
      1.55,
      2
    ],
    "viewTarget": [
      4.8,
      2,
      4.75
    ],
    "monologue": "「需要幫忙時，要怎麼叫人？」",
    "hazardTitle": "跌倒後可能碰不到按鈕",
    "hazardDesc": "浴廁內若無法自行站起，位置太高的求助鈴可能派不上用場。",
    "solutionTitle": "先安排誰來幫忙",
    "solutionDesc": "和本人討論可接受的求助方式。若考慮非攝影感測，先確認資料用途、通知對象及備援方式。",
    "techProducts": [
      "防水求助鈴",
      "跌倒感測器"
    ],
    "evidence": [
      {
        "code": "輔具使用說明",
        "detail": "感測器可能漏報或誤報。指引介紹警報用途，未保證畫面中的雷達能辨識每次跌倒。"
      }
    ],
    "practice": "用測試按鈕演練通知與回應，不需模擬跌倒。確認第一位聯絡人沒接時怎麼辦。",
    "source": "英國 Alzheimer’s Society｜生活科技與輔具",
    "url": "https://www.alzheimers.org.uk/get-support/living-with-dementia/how-technology-can-help"
  },
  {
    "id": "bed-exit",
    "roomId": "bedroom",
    "title": "床邊起身照明",
    "category": "夜間安全",
    "anchor": [
      1.3,
      0.72,
      3.7
    ],
    "viewPos": [
      -1,
      1.55,
      2.4
    ],
    "viewTarget": [
      1.3,
      0.62,
      3.7
    ],
    "monologue": "「腳要踩在哪裡？」",
    "hazardTitle": "下床時看不清地面",
    "hazardDesc": "床邊太暗，可能看不見拖鞋、家具和走道。",
    "solutionTitle": "腳落地前就有光",
    "solutionDesc": "床邊留一盞容易開啟的燈，或試用感應柔光。需要協助起身時，可和本人討論離床通知。",
    "techProducts": [
      "床邊感應燈",
      "離床感測墊"
    ],
    "evidence": [
      {
        "code": "輔具使用說明",
        "detail": "離床通知提醒照顧者查看，無法保證來得及到場或防止跌倒。"
      }
    ],
    "practice": "由家人在旁確認坐到床緣時燈已亮起，且光線不直射眼睛。",
    "source": "英國 Alzheimer’s Society｜生活科技與輔具",
    "url": "https://www.alzheimers.org.uk/get-support/living-with-dementia/how-technology-can-help"
  },
  {
    "id": "wardrobe-cues",
    "roomId": "bedroom",
    "title": "衣櫃分類與更衣",
    "category": "自主更衣",
    "anchor": [
      -0.95,
      1.45,
      4.55
    ],
    "viewPos": [
      0.4,
      1.55,
      2.1
    ],
    "viewTarget": [
      -0.95,
      1.35,
      4.65
    ],
    "monologue": "「我想穿那件藍上衣。」",
    "hazardTitle": "衣服太多難以選擇",
    "hazardDesc": "衣物堆得太滿，可能找不到喜歡的衣服，也不容易安排穿衣順序。",
    "solutionTitle": "讓本人挑選，再依序擺放",
    "solutionDesc": "用熟悉的圖文標示衣櫃，保留少量合季節的選項。選好後按穿衣順序排放。",
    "techProducts": [
      "衣物圖卡",
      "分類收納籃"
    ],
    "evidence": [
      {
        "code": "照護建議",
        "detail": "更衣指引建議簡化選項、依穿著順序排列，留足時間並尊重個人喜好。"
      }
    ],
    "practice": "請本人挑選想穿的衣服，留意需要協助的是找衣服、做選擇或穿衣順序。",
    "source": "美國 Alzheimer’s Association｜更衣與梳洗",
    "url": "https://www.alz.org/help-support/caregiving/daily-care/dressing-grooming"
  },
  {
    "id": "night-wayfinding",
    "roomId": "bedroom",
    "title": "夜間如廁路線",
    "category": "空間辨識",
    "anchor": [
      2.75,
      1.25,
      2.55
    ],
    "viewPos": [
      0.15,
      1.55,
      2.16
    ],
    "viewTarget": [
      3.0,
      1.12,
      2.28
    ],
    "monologue": "「哪扇門是廁所？」",
    "hazardTitle": "夜裡找不到正確的門",
    "hazardDesc": "門扇外觀相似、途中有暗處時，從床邊可能看不出廁所的位置。",
    "solutionTitle": "讓路線和目的地都清楚",
    "solutionDesc": "沿途保留柔和照明，浴廁門貼上熟悉的馬桶圖案與大字。確認轉角和回程也有光。",
    "techProducts": [
      "感應夜燈",
      "圖文門牌"
    ],
    "evidence": [
      {
        "code": "照護建議",
        "detail": "指引建議在浴廁門加上清楚標示，並重視如廁區域的照明。"
      }
    ],
    "practice": "由家人在夜間從床邊查看，確認門牌沒有被門扇遮住，燈光能維持到走完回程。",
    "source": "英國 NHS｜失智友善居家設計",
    "url": "https://www.nhs.uk/conditions/dementia/living-with-dementia/home-environment/"
  },
  {
    "id": "tv-remote-phone",
    "roomId": "living",
    "title": "遙控器與照片電話",
    "category": "溝通與操作簡化",
    "anchor": [
      -3.32,
      0.47,
      -1.32
    ],
    "viewPos": [
      -2.25,
      1.38,
      -0.25
    ],
    "viewTarget": [
      -3.32,
      0.48,
      -1.42
    ],
    "monologue": "「我想打給女兒，要按哪一個？」",
    "hazardTitle": "按鍵又多又小",
    "hazardDesc": "按鍵排列得太密，可能難以選台或找到要撥的號碼。",
    "solutionTitle": "保留常用功能，試用照片撥號",
    "solutionDesc": "依本人習慣挑選大按鍵遙控器。經同意後，把常聯絡的家人照片和名字放在速撥鍵上。",
    "techProducts": [
      "簡化遙控器",
      "照片速撥電話"
    ],
    "evidence": [
      {
        "code": "輔具功能",
        "detail": "照片鍵可直接撥號。若原有電話用得順手，可以保留。"
      }
    ],
    "practice": "一起試撥給家人，確認能認出照片、聽清聲音，也知道如何掛斷。",
    "source": "英國 Alzheimer’s Society｜生活科技與輔具",
    "url": "https://www.alzheimers.org.uk/get-support/living-with-dementia/how-technology-can-help"
  },
  {
    "id": "entry-grab-intercom",
    "roomId": "entryway",
    "title": "穿鞋扶手與視訊門鈴",
    "category": "玄關支撐與訪客確認",
    "anchor": [
      -5.45,
      1.18,
      4.52
    ],
    "viewPos": [
      -3.6,
      1.55,
      3.45
    ],
    "viewTarget": [
      -5.55,
      1.05,
      4.65
    ],
    "monologue": "「鞋子還沒穿好，是誰在按門鈴？」",
    "hazardTitle": "匆忙起身應門",
    "hazardDesc": "穿鞋時聽見門鈴，可能還沒站穩就急著走去開門。",
    "solutionTitle": "坐穩換鞋，先看清訪客",
    "solutionDesc": "備妥穩固的穿鞋椅，請專業人員評估扶手位置。可用視訊門鈴先確認來訪者。",
    "techProducts": [
      "穿鞋椅與扶手",
      "視訊門鈴"
    ],
    "evidence": [
      {
        "code": "照護建議",
        "detail": "門鈴能顯示門外影像，無法保證訪客身分。先取得本人同意，再決定誰能看到影像。"
      }
    ],
    "practice": "請熟悉的家人按門鈴，試試能否坐著確認來客，不必急著起身。",
    "source": "英國 Alzheimer’s Society｜居家與訪客安全",
    "url": "https://www.alzheimers.org.uk/get-support/living-with-dementia/keeping-secure-home"
  },
  {
    "id": "key-finder",
    "roomId": "entryway",
    "title": "鑰匙收納與尋物器",
    "category": "日常尋物減壓",
    "anchor": [
      -4.35,
      0.66,
      4.55
    ],
    "viewPos": [
      -3.35,
      1.48,
      3.55
    ],
    "viewTarget": [
      -4.45,
      0.56,
      4.65
    ],
    "monologue": "「我的鑰匙又放到哪裡去了？」",
    "hazardTitle": "出門前反覆尋找",
    "hazardDesc": "鑰匙放在不同角落，出門前可能要花很久才能找到。",
    "solutionTitle": "給鑰匙一個固定位置",
    "solutionDesc": "在習慣放東西的地方擺一個容易辨認的托盤。若仍常找不到，可試用聲響尋物器。",
    "techProducts": [
      "固定置物盤",
      "聲響尋物標籤"
    ],
    "evidence": [
      {
        "code": "輔具功能",
        "detail": "尋物標籤可發聲或閃光。遙控器也要放在固定位置，並確認電池有電。"
      }
    ],
    "practice": "請本人選放置托盤的位置，再從常坐的地方試聽尋物器。",
    "source": "英國 Alzheimer’s Society｜生活科技與輔具",
    "url": "https://www.alzheimers.org.uk/get-support/living-with-dementia/how-technology-can-help"
  },
  {
    "id": "fridge-expiry",
    "roomId": "kitchen",
    "title": "冰箱餐點與關門提醒",
    "category": "飲食衛生安全",
    "anchor": [
      5.95,
      1.48,
      -3.45
    ],
    "viewPos": [
      4.25,
      1.55,
      -2.35
    ],
    "viewTarget": [
      6.05,
      1.42,
      -3.45
    ],
    "monologue": "「這盒菜放幾天了？」",
    "hazardTitle": "難以判斷存放時間",
    "hazardDesc": "外觀相似的餐盒容易混淆。若冰箱門沒關緊，也會影響冷藏。",
    "solutionTitle": "標示日期，一起清點",
    "solutionDesc": "在餐盒標上日期，把今天要吃的餐點寫在冰箱門上。定期清理過期食品，必要時使用關門提醒。",
    "techProducts": [
      "大字餐點看板",
      "冰箱門未關提示器"
    ],
    "evidence": [
      {
        "code": "照護建議",
        "detail": "指引建議標記食物日期並清理過期品。看板和門燈無法判定食物是否安全。"
      }
    ],
    "practice": "一起對照看板和餐盒日期，找出今天的餐點，取出後確認冰箱門關妥。",
    "source": "美國 Alzheimer’s Association｜早期失智居家安全清單（PDF）",
    "url": "https://www.alz.org/getmedia/95cc1895-700d-47b0-9936-88b11edc3105/home-safety-checklist-early-stage-alzheimers-dementia.pdf"
  },
  {
    "id": "safe-kettle-lock",
    "roomId": "kitchen",
    "title": "熱水壺與清潔劑收納",
    "category": "防燙與防誤飲",
    "anchor": [
      3.45,
      1.06,
      -4.25
    ],
    "viewPos": [
      3.15,
      1.55,
      -2.4
    ],
    "viewTarget": [
      3.45,
      0.86,
      -4.4
    ],
    "monologue": "「水壺好重，我怕倒出來。」",
    "hazardTitle": "熱水潑灑與清潔劑誤飲",
    "hazardDesc": "提起整壺熱水可能不穩。清潔劑若和飲品放在一起，也可能拿錯。",
    "solutionTitle": "減少提壺，分開收納",
    "solutionDesc": "可試用單杯定量熱水機，視需要由家人協助。清潔劑保留原包裝，放入上鎖的專用櫃。",
    "techProducts": [
      "單杯定量熱水機",
      "櫥櫃安全鎖"
    ],
    "evidence": [
      {
        "code": "照護建議",
        "detail": "居家指引建議妥善收好清潔劑。定量出水仍有燙傷風險，需評估本人能否操作。"
      }
    ],
    "practice": "先不通電，試放杯子並辨認停止鍵。再確認清潔劑已和飲品分開收妥。",
    "source": "美國 Alzheimer’s Association｜居家安全",
    "url": "https://www.alz.org/help-support/caregiving/safety/home-safety"
  },
  {
    "id": "door-emergency-lock",
    "roomId": "bathroom",
    "title": "浴廁門鎖與燈光開關",
    "category": "緊急救援與辨識",
    "anchor": [
      3.25,
      1.16,
      2.02
    ],
    "viewPos": [
      4.92,
      1.42,
      2.52
    ],
    "viewTarget": [
      3.21,
      1.16,
      2.61
    ],
    "monologue": "「開關和牆一樣白，我找不到。」",
    "hazardTitle": "開關難找，反鎖後難以求助",
    "hazardDesc": "摸黑進浴廁可能找不到開關。若反鎖後無法自行開門，家人也難以進入協助。",
    "solutionTitle": "讓開關醒目，保留緊急協助方式",
    "solutionDesc": "用對比色標出開關。與本人討論隱私需求，請專業人員評估可從外側緊急開啟的門鎖。",
    "techProducts": [
      "高對比開關面板",
      "可從外側緊急開啟的浴廁門鎖"
    ],
    "evidence": [
      {
        "code": "照護建議",
        "detail": "居家指引建議避免室內門反鎖受困。緊急開啟前應先呼叫並確認需要協助。"
      }
    ],
    "practice": "在浴廁無人時確認緊急開門方式，再從入口查看開關是否容易辨識。",
    "source": "美國 Alzheimer’s Association｜居家安全",
    "url": "https://www.alz.org/help-support/caregiving/safety/home-safety"
  },
  {
    "id": "smoke-co-alarm",
    "roomId": "bedroom",
    "title": "火警低頻與震動提示",
    "category": "高齡聽損防災避難",
    "anchor": [
      0.55,
      0.92,
      4.42
    ],
    "viewPos": [
      -0.4,
      1.44,
      3.11
    ],
    "viewTarget": [
      0.37,
      0.65,
      4.4
    ],
    "monologue": "「睡前拿掉助聽器，我還聽得到警報嗎？」",
    "hazardTitle": "睡著後可能聽不到警報",
    "hazardDesc": "有聽力損失的人在熟睡時，可能沒有察覺高頻的火警聲。",
    "solutionTitle": "評估合適的夜間警報",
    "solutionDesc": "請消防專業人員評估符合當地規定的住宅用火災警報器，以及可連動的低頻聲響或床邊震動裝置。",
    "techProducts": [
      "低頻火警提示裝置",
      "連動式床邊震動器"
    ],
    "evidence": [
      {
        "code": "睡眠實驗",
        "detail": "一項聽損成人睡眠實驗中，520 Hz 方波比高頻警報更常喚醒受試者。研究未針對失智症，也無法保證個人能醒來。"
      }
    ],
    "practice": "與家人確認誰負責依設備說明定期測試，並一起討論夜間警報響起時誰能協助離開。",
    "source": "Bruck 與 Thomas（2009）｜聽損成人的火警喚醒研究",
    "url": "https://pubmed.ncbi.nlm.nih.gov/19125029/"
  }
];
