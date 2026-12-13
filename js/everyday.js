// Everyday activities. A specific colour or sign is an illustration, not a prescription.
const nhs=['英國 NHS｜失智友善居家設計','https://www.nhs.uk/conditions/dementia/living-with-dementia/home-environment/'];
const memory=['英國 Alzheimer’s Society｜記憶輔助工具','https://www.alzheimers.org.uk/get-support/living-with-dementia/memory-aids-and-tools'];
const door=['英國 Alzheimer’s Society｜支持記憶的日常做法','https://www.alzheimers.org.uk/about-dementia/stages-and-symptoms/dementia-symptoms/memory-loss-support-tips'];
function example(id,roomId,title,anchor,viewPos,viewTarget,monologue,hazardDesc,solutionTitle,solutionDesc,practice,detail,[source,url]){
 return {id,roomId,title,anchor,viewPos,viewTarget,monologue,hazardDesc,solutionTitle,solutionDesc,practice,source,url,
  category:'日常活動',techProducts:[],evidence:[{code:'照護指引',detail}]};
}
export const everyday=[
 example('quiet-talk','living','談話與電視背景聲',[-.9,1.18,-3.35],[-2.83,1.34,-2.91],[-.85,.98,-3.5],
 '「你剛剛說什麼？我只聽到電視。」','電視和人聲混在一起時，聽話可能更費力。','談話前先問要不要關電視',
 '如果沒人在看，可以先關掉電視，再面對面交談。若正在看喜歡的節目，等一段落再聊。','在同一個座位試試開著和關掉電視的差別。哪一種情況下交談比較輕鬆？',
 'NHS 建議減少無人收聽的電視或廣播聲。畫面僅示範開關狀態，沒有播放聲音。',nhs),
 example('chair-outline','kitchen','餐椅與地板的對比',[3.48,.75,-1.63],[4.03,1.36,-.38],[3.21,.58,-1.66],
 '「我要坐哪裡？椅背跟桌子顏色好像。」','桌椅和木地板色調相近，從側面走近時，可能很難分辨椅子的位置。','讓椅背輪廓清楚',
 '先用家中現有的穩固餐椅試擺。選擇與地板和桌面明暗有別、本人坐得習慣的款式。','從平常走進餐廳的方向看，看得出椅背和座面在哪裡嗎？再換到晚餐時的燈光看看。',
 'NHS 建議讓桌椅與牆地面形成對比。深綠色只是這間餐廳的示例。',nhs),
 example('bed-outline','bedroom','床緣與寢具辨識',[1.93,.75,3.52],[-.83,1.44,2.1],[1.3,.52,3.69],
 '「毯子跟床單連在一起，我看不清楚床邊。」','淺色寢具在亮光中可能看起來連成一片，難以指出床緣。','用熟悉的素色寢具標出床面',
 '從現有床單選出與牆面、地面明暗不同的一件，保留喜歡的枕頭和原本的家具位置。','從房門和床側分別看過去，詢問本人能否辨認床緣。確認被角沒有拖到地上。',
 'NHS 建議床與周圍環境有明顯對比。換床單是其中一種嘗試，無法單靠顏色判定移位是否安全。',nhs),
 example('wash-cue','bathroom','洗手台旁的圖文提示',[6.79,1.31,2.72],[5.35,1.43,2.46],[6.79,1.28,2.29],
 '「水開了，接下來要做什麼？」','如果洗手時常在某一步停下來，一整張密密麻麻的說明可能更難讀。','只提示容易忘記的一步',
 '把「記得洗手」或本人熟悉的圖示貼在水槽旁，搭配固定位置的洗手乳。先確認本人願意使用。','站在平常洗手的位置，確認字體看得清楚。若提示沒有幫助，可改用示範或陪伴。',
 'Alzheimer’s Society 建議把短提示放在活動現場，例如在水槽邊提醒洗手。圖文需依閱讀習慣調整。',memory),
 example('door-note','entryway','出門前的備忘卡',[-6.8,1.43,3.48],[-5.17,1.48,3.56],[-6.8,1.41,3.54],
 '「要出門了，我是不是忘了帶什麼？」','臨出門要同時想起好幾樣東西，有時會反覆折返。','在門內側留一張短清單',
 '一起挑出最常忘的物件，例如鑰匙和錢包。把簡短圖文放在出門前會看到的位置，避免遮住門把。','下次出門前留時間讓本人自己看卡片。問問圖案或文字哪個好用，拿掉不需要的提示。',
 'Alzheimer’s Society 建議在門邊提醒攜帶鑰匙、錢包。卡片只是提示，不能代替需要的陪同。',door)
];
