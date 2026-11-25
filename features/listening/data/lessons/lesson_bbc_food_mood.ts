import { MockVideoLesson, VideoQuizData } from "../types";

/**
 * Bilingual Contextual Reading Comprehension Quiz for BBC Learning English: Food and Mood
 * Category: cat_bbc_6min (BBC 6 Minute English)
 * 8 CEFR-aligned contextual questions covering nutritional psychiatry, comfort food, and idiomatic expressions
 */
export const QUIZ_BBC_FOOD_MOOD: VideoQuizData = {
  lessonId: "vid_bbc_food_and_mood",
  lessonTitle: "BBC Learning English: Food and Mood - 6 Minute English",
  totalQuestions: 8,
  xpReward: 40,
  questions: [
    {
        "id": "q_bbc_food_mood_1",
        "question": "What is the central topic of discussion between presenters Sam and Rob in this episode of 6 Minute English?",
        "questionEn": "What is the central topic of discussion between presenters Sam and Rob in this episode of 6 Minute English?",
        "questionVi": "Chủ đề thảo luận trung tâm giữa hai người dẫn chương trình Sam và Rob trong tập 6 Minute English này là gì?",
        "options": [
            "The scientific connection between what we eat and how we feel (food and mood)",
            "The historical evolution of fine dining restaurants in seventeenth-century France",
            "Techniques for preserving fresh agricultural produce during overseas shipping",
            "How industrial refrigeration revolutionized domestic household kitchen appliances"
        ],
        "optionsEn": [
            "The scientific connection between what we eat and how we feel (food and mood)",
            "The historical evolution of fine dining restaurants in seventeenth-century France",
            "Techniques for preserving fresh agricultural produce during overseas shipping",
            "How industrial refrigeration revolutionized domestic household kitchen appliances"
        ],
        "optionsVi": [
            "Mối liên hệ khoa học giữa những gì chúng ta ăn và cảm xúc của chúng ta (thực phẩm và tâm trạng)",
            "Sự phát triển lịch sử của các nhà hàng ẩm thực cao cấp tại Pháp vào thế kỷ XVII",
            "Các kỹ thuật bảo quản nông sản tươi sống trong quá trình vận tải đường biển quốc tế",
            "Công nghệ làm lạnh công nghiệp đã cách mạng hóa thiết bị nhà bếp gia đình như thế nào"
        ],
        "correctAnswer": 0,
        "explanation": "In Segments 10 & 11, Sam explains: 'In this programme we’ll be investigating the connection between our food and our mood. We’ll hear how healthy eating makes us feel better...'",
        "explanationEn": "In Segments 10 & 11, Sam explains: 'In this programme we’ll be investigating the connection between our food and our mood. We’ll hear how healthy eating makes us feel better...'",
        "explanationVi": "Trong câu 10 & 11, Sam giải thích: 'Trong chương trình hôm nay chúng ta sẽ tìm hiểu mối liên kết giữa thực phẩm và tâm trạng. Chúng ta sẽ lắng nghe cách ăn uống lành mạnh giúp ta cảm thấy tốt hơn...'",
        "referenceSegmentIndex": 10,
        "targetedConcept": "Mối liên kết thực phẩm và tâm trạng (Food and Mood Connection)",
        "targetedConceptEn": "Food and Mood Connection",
        "targetedConceptVi": "Mối liên kết thực phẩm và tâm trạng"
    },
    {
        "id": "q_bbc_food_mood_2",
        "question": "What favourite comfort food does Rob mention when Sam asks him about his preferences?",
        "questionEn": "What favourite comfort food does Rob mention when Sam asks him about his preferences?",
        "questionVi": "Món ăn xoa dịu tâm trạng ưa thích nào được Rob nhắc đến khi Sam hỏi về sở thích của anh ấy?",
        "options": [
            "A cream chocolate éclair",
            "A peanut butter and strawberry jelly sandwich",
            "A hot bowl of spicy traditional chicken soup",
            "A slice of freshly baked Margherita cheese pizza"
        ],
        "optionsEn": [
            "A cream chocolate éclair",
            "A peanut butter and strawberry jelly sandwich",
            "A hot bowl of spicy traditional chicken soup",
            "A slice of freshly baked Margherita cheese pizza"
        ],
        "optionsVi": [
            "Bánh su kem phủ sô-cô-la (a cream chocolate éclair)",
            "Bánh mì kẹp bơ đậu phộng và mứt dâu tây",
            "Một tô súp gà cay truyền thống nóng hổi",
            "Một lát bánh pizza phô mai Margherita vừa nướng"
        ],
        "correctAnswer": 0,
        "explanation": "In Segment 6, Rob answers Sam: 'Hmm, maybe a cream chocolate éclair…'",
        "explanationEn": "In Segment 6, Rob answers Sam: 'Hmm, maybe a cream chocolate éclair…'",
        "explanationVi": "Trong câu 6, Rob trả lời Sam: 'Ừm, có lẽ là một chiếc bánh su kem phủ sô-cô-la...'",
        "referenceSegmentIndex": 6,
        "targetedConcept": "Món ăn xoa dịu tâm trạng của Rob (Rob's Favourite Comfort Food)",
        "targetedConceptEn": "Rob's Favourite Comfort Food",
        "targetedConceptVi": "Món ăn xoa dịu tâm trạng của Rob"
    },
    {
        "id": "q_bbc_food_mood_3",
        "question": "According to Rob, what is the negative downside of eating comfort food high in carbohydrates and sugar?",
        "questionEn": "According to Rob, what is the negative downside of eating comfort food high in carbohydrates and sugar?",
        "questionVi": "Theo Rob, mặt trái tiêu cực của việc ăn các món xoa dịu tâm trạng nhiều tinh bột và đường là gì?",
        "options": [
            "After a few minutes, it leaves us feeling even worse than before",
            "It permanently eliminates the human body's ability to digest vegetable fiber",
            "It instantly causes deep sleep and auditory hallucinations within seconds",
            "It makes people completely forget their native foreign language vocabulary"
        ],
        "optionsEn": [
            "After a few minutes, it leaves us feeling even worse than before",
            "It permanently eliminates the human body's ability to digest vegetable fiber",
            "It instantly causes deep sleep and auditory hallucinations within seconds",
            "It makes people completely forget their native foreign language vocabulary"
        ],
        "optionsVi": [
            "Sau vài phút, nó khiến chúng ta cảm thấy tồi tệ hơn cả lúc trước",
            "Nó triệt tiêu vĩnh viễn khả năng tiêu hóa chất xơ thực vật của cơ thể",
            "Nó lập tức gây ra giấc ngủ sâu và ảo giác thính giác chỉ trong vài giây",
            "Nó khiến con người hoàn toàn quên mất vốn từ vựng tiếng mẹ đẻ của mình"
        ],
        "correctAnswer": 0,
        "explanation": "In Segment 8, Rob points out: 'But unfortunately, most comfort food is high in carbohydrates and sugar and, after a few minutes, it leaves us feeling even worse than before.'",
        "explanationEn": "In Segment 8, Rob points out: 'But unfortunately, most comfort food is high in carbohydrates and sugar and, after a few minutes, it leaves us feeling even worse than before.'",
        "explanationVi": "Trong câu 8, Rob chỉ ra: 'Nhưng không may thay, hầu hết các món ăn xoa dịu tâm trạng lại chứa rất nhiều tinh bột và đường, và sau vài phút, nó khiến chúng ta cảm thấy tồi tệ hơn cả lúc trước.'",
        "referenceSegmentIndex": 8,
        "targetedConcept": "Tác dụng ngược của đồ ăn nhiều đường (Downside of High-Sugar Comfort Food)",
        "targetedConceptEn": "Downside of High-Sugar Comfort Food",
        "targetedConceptVi": "Tác dụng ngược của đồ ăn nhiều đường"
    },
    {
        "id": "q_bbc_food_mood_4",
        "question": "How much of the human body's total energy is used up by the brain, as revealed by Rob at the end of the programme?",
        "questionEn": "How much of the human body's total energy is used up by the brain, as revealed by Rob at the end of the programme?",
        "questionVi": "Bao nhiêu phần trăm tổng năng lượng của cơ thể người được não bộ tiêu thụ, theo đáp án Rob công bố ở cuối chương trình?",
        "options": [
            "Around 20 percent (even though the brain is only 2 percent of total body weight)",
            "Exactly 10 percent of total caloric expenditure",
            "Around 30 percent during sleep and 50 percent when walking",
            "Less than 1 percent because internal organs require the vast majority"
        ],
        "optionsEn": [
            "Around 20 percent (even though the brain is only 2 percent of total body weight)",
            "Exactly 10 percent of total caloric expenditure",
            "Around 30 percent during sleep and 50 percent when walking",
            "Less than 1 percent because internal organs require the vast majority"
        ],
        "optionsVi": [
            "Khoảng 20 phần trăm (mặc dù não bộ chỉ chiếm 2 phần trăm trọng lượng cơ thể)",
            "Chính xác 10 phần trăm tổng mức tiêu hao calo",
            "Khoảng 30 phần trăm khi ngủ và 50 phần trăm khi đi bộ",
            "Dưới 1 phần trăm vì các cơ quan nội tạng cần phần lớn năng lượng"
        ],
        "correctAnswer": 0,
        "explanation": "In Segment 48, Rob reveals: 'In fact, around 20 percent of the body’s energy goes to feeding the brain, even though it only makes up two percent of our total body weight.'",
        "explanationEn": "In Segment 48, Rob reveals: 'In fact, around 20 percent of the body’s energy goes to feeding the brain, even though it only makes up two percent of our total body weight.'",
        "explanationVi": "Trong câu 48, Rob tiết lộ: 'Trên thực tế, khoảng 20 phần trăm năng lượng cơ thể được dùng để nuôi não bộ, mặc dù nó chỉ chiếm hai phần trăm tổng trọng lượng cơ thể chúng ta.'",
        "referenceSegmentIndex": 48,
        "targetedConcept": "Mức tiêu thụ năng lượng của não bộ (Brain Energy Consumption)",
        "targetedConceptEn": "Brain Energy Consumption",
        "targetedConceptVi": "Mức tiêu thụ năng lượng của não bộ"
    },
    {
        "id": "q_bbc_food_mood_5",
        "question": "What paradoxical eating problem did chef Danny Edwards experience while working in a busy restaurant kitchen?",
        "questionEn": "What paradoxical eating problem did chef Danny Edwards experience while working in a busy restaurant kitchen?",
        "questionVi": "Vấn đề ăn uống nghịch lý nào mà đầu bếp Danny Edwards đã trải qua khi làm việc trong một gian bếp nhà hàng bận rộn?",
        "options": [
            "Working under prolonged stress suppressed his appetite, forcing him to grab food on the go",
            "Being surrounded by chefs compelled him to eat six full sit-down meals every shift",
            "He developed an allergy to kitchen spices and could only drink boiled vegetable broth",
            "His appetite increased tenfold, causing him to constantly sample every gourmet dessert"
        ],
        "optionsEn": [
            "Working under prolonged stress suppressed his appetite, forcing him to grab food on the go",
            "Being surrounded by chefs compelled him to eat six full sit-down meals every shift",
            "He developed an allergy to kitchen spices and could only drink boiled vegetable broth",
            "His appetite increased tenfold, causing him to constantly sample every gourmet dessert"
        ],
        "optionsVi": [
            "Làm việc dưới căng thẳng kéo dài khiến anh chán ăn, buộc phải ăn vội vàng trên đường đi",
            "Ở cạnh các đầu bếp buộc anh phải ăn sáu bữa ngồi đàng hoàng trong mỗi ca làm việc",
            "Anh bị dị ứng với các loại gia vị trong bếp và chỉ có thể uống nước luộc rau củ",
            "Sự thèm ăn của anh tăng gấp mười lần, khiến anh liên tục nếm thử mọi món tráng miệng"
        ],
        "correctAnswer": 0,
        "explanation": "In Segments 22 & 25, Danny explains that working under stress caused his appetite to become suppressed, leading him to grab and go instead of eating healthy sit-down meals.",
        "explanationEn": "In Segments 22 & 25, Danny explains that working under stress caused his appetite to become suppressed, leading him to grab and go instead of eating healthy sit-down meals.",
        "explanationVi": "Trong câu 22 & 25, Danny giải thích rằng làm việc dưới căng thẳng khiến cảm giác thèm ăn của anh bị ức chế, dẫn đến việc anh phải ăn vội mang đi thay vì ăn các bữa ăn ngồi lành mạnh.",
        "referenceSegmentIndex": 22,
        "targetedConcept": "Nghịch lý chán ăn của đầu bếp khi căng thẳng (Chef Stress and Suppressed Appetite)",
        "targetedConceptEn": "Chef Stress and Suppressed Appetite",
        "targetedConceptVi": "Nghịch lý chán ăn của đầu bếp khi căng thẳng"
    },
    {
        "id": "q_bbc_food_mood_6",
        "question": "What field of medical research does Professor Felice Jacka specialize in, and what did her study discover?",
        "questionEn": "What field of medical research does Professor Felice Jacka specialize in, and what did her study discover?",
        "questionVi": "Giáo sư Felice Jacka chuyên về lĩnh vực nghiên cứu y khoa nào, và nghiên cứu của bà đã phát hiện ra điều gì?",
        "options": [
            "Nutritional psychiatry: patients whose mental health improved had also improved their diet",
            "Pediatric surgery: sugar intake directly dictates the bone density of teenagers",
            "Dental hygiene: eating whole cereals prevents enamel erosion in senior citizens",
            "Veterinary pharmacology: organic pet diets increase the lifespan of domestic dogs"
        ],
        "optionsEn": [
            "Nutritional psychiatry: patients whose mental health improved had also improved their diet",
            "Pediatric surgery: sugar intake directly dictates the bone density of teenagers",
            "Dental hygiene: eating whole cereals prevents enamel erosion in senior citizens",
            "Veterinary pharmacology: organic pet diets increase the lifespan of domestic dogs"
        ],
        "optionsVi": [
            "Tâm thần học dinh dưỡng: bệnh nhân có sức khỏe tinh thần cải thiện cũng là những người cải thiện chế độ ăn",
            "Phẫu thuật nhi khoa: lượng đường nạp vào quy định trực tiếp mật độ xương của thanh thiếu niên",
            "Vệ sinh nha khoa: ăn ngũ cốc nguyên hạt ngăn ngừa mòn men răng ở người cao tuổi",
            "Dược học thú y: chế độ ăn hữu cơ cho thú cưng giúp tăng tuổi thọ của loài chó nhà"
        ],
        "correctAnswer": 0,
        "explanation": "In Segments 28 & 30, Rob states: 'Professor Felice Jacka, is an expert in nutritional psychiatry... Professor Jacka found that the patients whose mental health improved were the same patients who had also improved their diet.'",
        "explanationEn": "In Segments 28 & 30, Rob states: 'Professor Felice Jacka, is an expert in nutritional psychiatry... Professor Jacka found that the patients whose mental health improved were the same patients who had also improved their diet.'",
        "explanationVi": "Trong câu 28 & 30, Rob nêu: 'Giáo sư Felice Jacka là chuyên gia về tâm thần học dinh dưỡng... Giáo sư Jacka phát hiện ra rằng những bệnh nhân có sức khỏe tinh thần cải thiện cũng chính là những người đã cải thiện chế độ ăn.'",
        "referenceSegmentIndex": 28,
        "targetedConcept": "Tâm thần học dinh dưỡng của GS Felice Jacka (Nutritional Psychiatry Findings)",
        "targetedConceptEn": "Nutritional Psychiatry Findings",
        "targetedConceptVi": "Tâm thần học dinh dưỡng của GS Felice Jacka"
    },
    {
        "id": "q_bbc_food_mood_7",
        "question": "What is the name of Professor Felice Jacka's ground-breaking clinical research study mentioned in the programme?",
        "questionEn": "What is the name of Professor Felice Jacka's ground-breaking clinical research study mentioned in the programme?",
        "questionVi": "Tên của nghiên cứu thử nghiệm lâm sàng mang tính đột phá của Giáo sư Felice Jacka được nhắc đến trong chương trình là gì?",
        "options": [
            "'The Smile Trial'",
            "'The Mediterranean Feast Project'",
            "'The Brain Fuel Initiative'",
            "'The Happy Gut Experiment'"
        ],
        "optionsEn": [
            "'The Smile Trial'",
            "'The Mediterranean Feast Project'",
            "'The Brain Fuel Initiative'",
            "'The Happy Gut Experiment'"
        ],
        "optionsVi": [
            "‘The Smile Trial’ (Thử nghiệm Nụ Cười)",
            "‘The Mediterranean Feast Project’ (Dự án Bữa tiệc Địa Trung Hải)",
            "‘The Brain Fuel Initiative’ (Sáng kiến Nhiên liệu Não bộ)",
            "‘The Happy Gut Experiment’ (Thí nghiệm Đường ruột Hạnh phúc)"
        ],
        "correctAnswer": 0,
        "explanation": "In Segment 42, Sam notes: 'But her ground-breaking research, named ‘The Smile Trial’, has been successfully repeated elsewhere, clearly showing the link between eating well and feeling good.'",
        "explanationEn": "In Segment 42, Sam notes: 'But her ground-breaking research, named ‘The Smile Trial’, has been successfully repeated elsewhere, clearly showing the link between eating well and feeling good.'",
        "explanationVi": "Trong câu 42, Sam ghi nhận: 'Nhưng nghiên cứu mang tính đột phá của bà, mang tên ‘The Smile Trial’, đã được lặp lại thành công ở nhiều nơi khác, chứng minh rõ ràng mối liên kết giữa việc ăn ngon và cảm thấy vui vẻ.'",
        "referenceSegmentIndex": 42,
        "targetedConcept": "Thử nghiệm lâm sàng The Smile Trial (The Smile Trial Clinical Study)",
        "targetedConceptEn": "The Smile Trial Clinical Study",
        "targetedConceptVi": "Thử nghiệm lâm sàng The Smile Trial"
    },
    {
        "id": "q_bbc_food_mood_8",
        "question": "What slang word and bodily gesture did Professor Jacka's medical colleagues use when they initially doubted her PhD research topic?",
        "questionEn": "What slang word and bodily gesture did Professor Jacka's medical colleagues use when they initially doubted her PhD research topic?",
        "questionVi": "Từ lóng và cử chỉ cơ thể nào mà các đồng nghiệp y khoa của Giáo sư Jacka đã sử dụng khi họ ban đầu nghi ngờ đề tài nghiên cứu tiến sĩ của bà?",
        "options": [
            "They thought she was 'bananas' (silly or crazy) and they 'rolled their eyes' in disbelief",
            "They called her a 'couch potato' and gave her an energetic standing ovation",
            "They labeled her a 'bookworm' and pointed their index fingers towards the floor",
            "They accused her of being 'cold turkey' and aggressively shook their clenched fists"
        ],
        "optionsEn": [
            "They thought she was 'bananas' (silly or crazy) and they 'rolled their eyes' in disbelief",
            "They called her a 'couch potato' and gave her an energetic standing ovation",
            "They labeled her a 'bookworm' and pointed their index fingers towards the floor",
            "They accused her of being 'cold turkey' and aggressively shook their clenched fists"
        ],
        "optionsVi": [
            "Họ nghĩ bà bị 'bananas' (ngớ ngẩn hoặc điên rồ) và họ đã 'đảo mắt' (rolled their eyes) hoài nghi",
            "Họ gọi bà là kẻ lười biếng 'couch potato' và đứng dậy vỗ tay nhiệt liệt khen ngợi",
            "Họ gắn mác bà là 'mọt sách' và chỉ ngón tay trỏ xuống sàn nhà",
            "Họ cáo buộc bà là kẻ cai nghiện đột ngột 'cold turkey' và siết chặt nắm đấm"
        ],
        "correctAnswer": 0,
        "explanation": "In Segments 38 & 39, Rob explains: '...her colleagues thought she was bananas – a slang word meaning silly or crazy. They rolled their eyes – a phrase which describes the gesture of turning your eyes upwards to express annoyance, boredom or disbelief.'",
        "explanationEn": "In Segments 38 & 39, Rob explains: '...her colleagues thought she was bananas – a slang word meaning silly or crazy. They rolled their eyes – a phrase which describes the gesture of turning your eyes upwards to express annoyance, boredom or disbelief.'",
        "explanationVi": "Trong câu 38 & 39, Rob giải thích: '...các đồng nghiệp nghĩ bà bị bananas – một từ lóng có nghĩa là ngớ ngẩn hoặc điên rồ. Họ đã đảo mắt (rolled their eyes) – một cụm từ miêu tả hành động hướng mắt lên trên để biểu thị sự bực bội, buồn chán hoặc hoài nghi.'",
        "referenceSegmentIndex": 38,
        "targetedConcept": "Từ vựng 'bananas' và cử chỉ 'roll your eyes' (Idiomatic Expressions: Bananas & Eye Rolling)",
        "targetedConceptEn": "Idiomatic Expressions: Bananas & Eye Rolling",
        "targetedConceptVi": "Từ vựng 'bananas' và cử chỉ 'roll your eyes'"
    }
],
  generatedBy: "CONTEXTUAL_FALLBACK",
};

/**
 * BBC Learning English: Food and Mood - 6 Minute English
 * Slug: bbc-learning-english-food-and-mood
 * YouTube ID: fG7dJ6A3l7w
 * Category: cat_bbc_6min (BBC 6 Minute English)
 * 100% Calibrated Pure Master Segments (Zero Merged Utterances Standard)
 * Full Timeline Coverage: 00:09.24 - 06:08.60 (381s / 06:21 Official YouTube Video - 1,022,000+ views)
 * 968 Verbatim Words (Zero Diffs 100% with BBC Official Subtitles)
 */
export const LESSON_BBC_FOOD_MOOD: MockVideoLesson = {
  id: "vid_bbc_food_and_mood",
  slug: "bbc-learning-english-food-and-mood",
  title: "BBC Learning English: Food and Mood - 6 Minute English",
  description: "Chương trình 6 Minute English từ đài BBC với hai người dẫn Sam và Rob khám phá mối liên hệ mật thiết giữa thực phẩm và tâm trạng: hiện tượng ăn uống theo cảm xúc (emotional eating), tâm thần học dinh dưỡng (nutritional psychiatry), nghiên cứu đột phá The Smile Trial của GS. Felice Jacka và mức tiêu thụ năng lượng của não bộ.",
  sourceType: "YOUTUBE",
  externalId: "fG7dJ6A3l7w",
  thumbnailUrl: "https://img.youtube.com/vi/fG7dJ6A3l7w/hqdefault.jpg",
  durationSeconds: 381,
  durationFormatted: "06:21",
  cefrLevel: "B1",
  supportedTypes: "BOTH",
  categoryId: "cat_bbc_6min",
  categorySlug: "bbc-6-minute",
  categoryName: "BBC 6 Minute English",
  accent: "en-GB",
  wpmSpeed: 152,
  viewCount: 1022400,
  studyCount: 88500,
  quiz: QUIZ_BBC_FOOD_MOOD,
  segments: [
    {
      "orderIndex": 1,
      "startTime": 9.14,
      "endTime": 13.06,
      "text": "Hello. This is 6 Minute English from BBC Learning English. I’m Sam.",
      "translationVi": "Xin chào. Đây là 6 Minute English từ BBC Learning English. Tôi là Sam.",
      "ipaUs": "/həlˈoʊ ðˈɪs ˈɪz sɪks mˈɪnət ˈɪŋɡlɪʃ frˈʌm bˌiːbisˈiː lˈɜːrnɪŋ ˈɪŋɡlɪʃ ˈaɪ ˈem sæm/",
      "properNouns": [
        "Sam",
        "BBC Learning English"
      ],
      "keywords": [
        "welcome",
        "learning english",
        "sam"
      ],
      "explanationAi": "Lời chào mở đầu chuẩn mực của Sam giới thiệu chương trình 6 Minute English từ BBC Learning English.",
      "tokenCount": 12,
      "wordTimings": [{"word":"Hello.","start":9.14,"end":9.6},{"word":"This","start":9.6,"end":9.89},{"word":"is","start":9.89,"end":10.03},{"word":"6","start":10.03,"end":10.18},{"word":"Minute","start":10.18,"end":10.61},{"word":"English","start":10.61,"end":11.11},{"word":"from","start":11.11,"end":11.4},{"word":"BBC","start":11.4,"end":11.62},{"word":"Learning","start":11.62,"end":12.19},{"word":"English.","start":12.19,"end":12.69},{"word":"I’m","start":12.69,"end":12.91},{"word":"Sam.","start":12.91,"end":13.06}]
    },
    {
      "orderIndex": 2,
      "startTime": 13.18,
      "endTime": 13.86,
      "text": "And I’m Rob.",
      "translationVi": "Và tôi là Rob.",
      "ipaUs": "/ənd ˈaɪ ˈem rɑːb/",
      "properNouns": [
        "Rob"
      ],
      "keywords": [
        "rob"
      ],
      "explanationAi": "Rob chào nối tiếp, hoàn thiện cặp đôi dẫn chuyện quen thuộc của đài BBC.",
      "tokenCount": 3,
      "wordTimings": [{"word":"And","start":13.18,"end":13.39},{"word":"I’m","start":13.39,"end":13.65},{"word":"Rob.","start":13.65,"end":13.86}]
    },
    {
      "orderIndex": 3,
      "startTime": 13.98,
      "endTime": 20.26,
      "text": "When someone feels sad or in a bad mood, they often try to feel better by eating their favourite food…",
      "translationVi": "Khi ai đó cảm thấy buồn bã hoặc tâm trạng tồi tệ, họ thường cố gắng cảm thấy dễ chịu hơn bằng cách ăn món ăn yêu thích của mình...",
      "ipaUs": "/wˈen sˈʌmwˌʌn fˈiːlz sˈæd ˈɔːr ɪn ə bˈæd mˈuːd ðˈeɪ ˈɔːfən trˈaɪ tˈuː fˈiːl bˈetər bˈaɪ ˈiːtɪŋ ðˈer fˈeɪvərɪt fˈuːd/",
      "properNouns": [],
      "keywords": [
        "bad mood",
        "favourite food"
      ],
      "explanationAi": "Mệnh đề 'When someone feels...' nêu ngữ cảnh tâm trạng tiêu cực dẫn đến hành vi tìm kiếm đồ ăn xoa dịu.",
      "tokenCount": 20,
      "wordTimings": [{"word":"When","start":13.98,"end":14.29},{"word":"someone","start":14.29,"end":14.92},{"word":"feels","start":14.92,"end":15.38},{"word":"sad","start":15.38,"end":15.65},{"word":"or","start":15.65,"end":15.84},{"word":"in","start":15.84,"end":16.02},{"word":"a","start":16.02,"end":16.2},{"word":"bad","start":16.2,"end":16.48},{"word":"mood,","start":16.48,"end":16.84},{"word":"they","start":16.84,"end":17.12},{"word":"often","start":17.12,"end":17.47},{"word":"try","start":17.47,"end":17.68},{"word":"to","start":17.68,"end":17.81},{"word":"feel","start":17.81,"end":18.09},{"word":"better","start":18.09,"end":18.51},{"word":"by","start":18.51,"end":18.65},{"word":"eating","start":18.65,"end":19.07},{"word":"their","start":19.07,"end":19.42},{"word":"favourite","start":19.42,"end":20.04},{"word":"food…","start":20.04,"end":20.26}]
    },
    {
      "orderIndex": 4,
      "startTime": 20.38,
      "endTime": 23.34,
      "text": "I usually go for a peanut butter sandwich myself.",
      "translationVi": "Bản thân tôi thì thường chọn một chiếc bánh mì kẹp bơ đậu phộng.",
      "ipaUs": "/ˈaɪ jˈuːʒəwəli ɡˈoʊ fˈɔːr ə pˈiːnət bˈʌtər sˈændwɪtʃ mˌaɪsˈelf/",
      "properNouns": [],
      "keywords": [
        "peanut butter",
        "sandwich"
      ],
      "explanationAi": "Cụm 'go for' mang nghĩa lựa chọn hoặc ưu tiên một món ăn; 'peanut butter sandwich' là bánh mì bơ đậu phộng.",
      "tokenCount": 9,
      "wordTimings": [{"word":"I","start":20.38,"end":20.47},{"word":"usually","start":20.47,"end":20.98},{"word":"go","start":20.98,"end":21.13},{"word":"for","start":21.13,"end":21.35},{"word":"a","start":21.35,"end":21.49},{"word":"peanut","start":21.49,"end":21.93},{"word":"butter","start":21.93,"end":22.37},{"word":"sandwich","start":22.37,"end":22.96},{"word":"myself.","start":22.96,"end":23.34}]
    },
    {
      "orderIndex": 5,
      "startTime": 23.46,
      "endTime": 25.42,
      "text": "Do you have a favourite comfort food, Rob?",
      "translationVi": "Anh có món ăn xoa dịu tâm trạng yêu thích nào không, Rob?",
      "ipaUs": "/dˈuː jˈuː hˈæv ə fˈeɪvərɪt kˈʌmfərt fˈuːd rɑːb/",
      "properNouns": [
        "Rob"
      ],
      "keywords": [
        "comfort food"
      ],
      "explanationAi": "Thuật ngữ 'comfort food' chỉ các món ăn quen thuộc mang lại sự an ủi cảm xúc khi buồn chán.",
      "tokenCount": 8,
      "wordTimings": [{"word":"Do","start":23.46,"end":23.52},{"word":"you","start":23.52,"end":23.71},{"word":"have","start":23.71,"end":23.95},{"word":"a","start":23.95,"end":24.07},{"word":"favourite","start":24.07,"end":24.62},{"word":"comfort","start":24.62,"end":25.05},{"word":"food,","start":25.05,"end":25.3},{"word":"Rob?","start":25.3,"end":25.42}]
    },
    {
      "orderIndex": 6,
      "startTime": 25.54,
      "endTime": 28.66,
      "text": "Hmm, maybe a cream chocolate éclair…",
      "translationVi": "Ừm, có lẽ là một chiếc bánh su kem sô-cô-la...",
      "ipaUs": "/hm mˈeɪbi ə krˈiːm tʃˈɔːklət eɪˈkler/",
      "properNouns": [],
      "keywords": [
        "cream chocolate",
        "eclair"
      ],
      "explanationAi": "'cream chocolate éclair' là loại bánh su kem phủ sô-cô-la dài xuất xứ từ Pháp, đồ ngọt ưa thích của Rob.",
      "tokenCount": 6,
      "wordTimings": [{"word":"Hmm,","start":25.54,"end":25.8},{"word":"maybe","start":25.8,"end":26.34},{"word":"a","start":26.34,"end":26.56},{"word":"cream","start":26.56,"end":27.1},{"word":"chocolate","start":27.1,"end":28.07},{"word":"éclair…","start":28.07,"end":28.66}]
    },
    {
      "orderIndex": 7,
      "startTime": 28.78,
      "endTime": 36.19,
      "text": "Comfort food is a type of emotional eating – eating lots of food because we feel sad, not because we’re hungry.",
      "translationVi": "Món ăn xoa dịu tâm trạng là một dạng ăn uống theo cảm xúc – ăn thật nhiều thức ăn vì chúng ta cảm thấy buồn, chứ không phải vì đang đói.",
      "ipaUs": "/kˈʌmfərt fˈuːd ˈɪz ə tˈaɪp ˈʌv ɪmˈoʊʃənəl ˈiːtɪŋ ˈiːtɪŋ lˈɑːts ˈʌv fˈuːd bɪkˈɔːz wˈiː fˈiːl sˈæd nˈɑːt bɪkˈɔːz wˈiː rˈeɪ hˈʌŋɡri/",
      "properNouns": [],
      "keywords": [
        "emotional eating",
        "hungry",
        "sad"
      ],
      "explanationAi": "Khái niệm 'emotional eating' (ăn uống cảm xúc) được định nghĩa: ăn vì buồn chứ không phải vì nhu cầu sinh học đói bụng.",
      "tokenCount": 20,
      "wordTimings": [{"word":"Comfort","start":28.78,"end":29.4},{"word":"food","start":29.4,"end":29.78},{"word":"is","start":29.78,"end":29.98},{"word":"a","start":29.98,"end":30.17},{"word":"type","start":30.17,"end":30.56},{"word":"of","start":30.56,"end":30.75},{"word":"emotional","start":30.75,"end":31.62},{"word":"eating","start":31.62,"end":31.91},{"word":"–","start":31.91,"end":32.2},{"word":"eating","start":32.2,"end":32.69},{"word":"lots","start":32.69,"end":33.01},{"word":"of","start":33.01,"end":33.17},{"word":"food","start":33.17,"end":33.5},{"word":"because","start":33.5,"end":34.07},{"word":"we","start":34.07,"end":34.23},{"word":"feel","start":34.23,"end":34.55},{"word":"sad,","start":34.55,"end":34.8},{"word":"not","start":34.8,"end":35.04},{"word":"because","start":35.04,"end":35.51},{"word":"we’re","start":35.51,"end":35.85},{"word":"hungry.","start":35.85,"end":36.19}]
    },
    {
      "orderIndex": 8,
      "startTime": 36.31,
      "endTime": 44.82,
      "text": "But unfortunately, most comfort food is high in carbohydrates and sugar and, after a few minutes, it leaves us feeling even worse than before.",
      "translationVi": "Nhưng không may thay, hầu hết các món ăn xoa dịu tâm trạng lại chứa rất nhiều tinh bột và đường, và sau vài phút, nó khiến chúng ta cảm thấy tồi tệ hơn cả lúc trước.",
      "ipaUs": "/bˈʌt ənfˈɔːrtʃənətli mˈoʊst kˈʌmfərt fˈuːd ˈɪz hˈaɪ ɪn kˌɑːrboʊhˈaɪdreɪts ənd ʃˈʊɡər ənd ˈæftər ə fjˈuː mˈɪnəts ˈɪt lˈiːvz ˈʌs fˈiːlɪŋ ˈiːvɪn wˈɜːrs ðˈæn bɪfˈɔːr/",
      "properNouns": [],
      "keywords": [
        "carbohydrates",
        "sugar",
        "worse"
      ],
      "explanationAi": "Cấu trúc 'high in carbohydrates and sugar' chỉ thực phẩm giàu tinh bột và đường, gây tụt năng lượng sau đó.",
      "tokenCount": 24,
      "wordTimings": [{"word":"But","start":36.31,"end":36.46},{"word":"unfortunately,","start":36.46,"end":37.33},{"word":"most","start":37.33,"end":37.6},{"word":"comfort","start":37.6,"end":38.1},{"word":"food","start":38.1,"end":38.39},{"word":"is","start":38.39,"end":38.54},{"word":"high","start":38.54,"end":38.82},{"word":"in","start":38.82,"end":38.97},{"word":"carbohydrates","start":38.97,"end":39.9},{"word":"and","start":39.9,"end":40.12},{"word":"sugar","start":40.12,"end":40.48},{"word":"and,","start":40.48,"end":40.74},{"word":"after","start":40.74,"end":41.16},{"word":"a","start":41.16,"end":41.33},{"word":"few","start":41.33,"end":41.58},{"word":"minutes,","start":41.58,"end":42.18},{"word":"it","start":42.18,"end":42.35},{"word":"leaves","start":42.35,"end":42.86},{"word":"us","start":42.86,"end":43.03},{"word":"feeling","start":43.03,"end":43.62},{"word":"even","start":43.62,"end":43.96},{"word":"worse","start":43.96,"end":44.27},{"word":"than","start":44.27,"end":44.51},{"word":"before.","start":44.51,"end":44.82}]
    },
    {
      "orderIndex": 9,
      "startTime": 44.94,
      "endTime": 51.06,
      "text": "Today, scientific research into the relationship between what we eat and how we feel is growing.",
      "translationVi": "Ngày nay, các nghiên cứu khoa học về mối liên hệ giữa những gì chúng ta ăn và cảm xúc của chúng ta đang ngày càng phát triển.",
      "ipaUs": "/tədˈeɪ sˌaɪəntˈɪfɪk risˈɜːrtʃ ˈɪntu ðə rilˈeɪʃənʃˌɪp bɪtwˈiːn wˈʌt wˈiː ˈiːt ənd hˈaʊ wˈiː fˈiːl ˈɪz ɡrˈoʊɪŋ/",
      "properNouns": [],
      "keywords": [
        "scientific research",
        "relationship"
      ],
      "explanationAi": "Cụm 'scientific research into' diễn tả các nghiên cứu khoa học chuyên sâu về mối liên kết giữa dinh dưỡng và cảm xúc.",
      "tokenCount": 16,
      "wordTimings": [{"word":"Today,","start":44.94,"end":45.24},{"word":"scientific","start":45.24,"end":45.97},{"word":"research","start":45.97,"end":46.55},{"word":"into","start":46.55,"end":46.83},{"word":"the","start":46.83,"end":47.05},{"word":"relationship","start":47.05,"end":47.92},{"word":"between","start":47.92,"end":48.53},{"word":"what","start":48.53,"end":48.87},{"word":"we","start":48.87,"end":49.04},{"word":"eat","start":49.04,"end":49.3},{"word":"and","start":49.3,"end":49.56},{"word":"how","start":49.56,"end":49.82},{"word":"we","start":49.82,"end":50},{"word":"feel","start":50,"end":50.34},{"word":"is","start":50.34,"end":50.52},{"word":"growing.","start":50.52,"end":51.06}]
    },
    {
      "orderIndex": 10,
      "startTime": 51.18,
      "endTime": 56.5,
      "text": "In this programme we’ll be investigating the connection between our food and our mood.",
      "translationVi": "Trong chương trình hôm nay, chúng ta sẽ tìm hiểu mối liên kết giữa thực phẩm và tâm trạng của chúng ta.",
      "ipaUs": "/ɪn ðˈɪs prˈoʊɡrˌæm wˈiː ll bˈiː ˌɪnvˈestəɡˌeɪtɪŋ ðə kənˈekʃən bɪtwˈiːn ˈaʊər fˈuːd ənd ˈaʊər mˈuːd/",
      "properNouns": [],
      "keywords": [
        "investigating",
        "connection",
        "food and mood"
      ],
      "explanationAi": "'investigating the connection' nhấn mạnh mục tiêu nghiên cứu và giải thích khoa học của tập phát sóng.",
      "tokenCount": 14,
      "wordTimings": [{"word":"In","start":51.18,"end":51.27},{"word":"this","start":51.27,"end":51.58},{"word":"programme","start":51.58,"end":52.26},{"word":"we’ll","start":52.26,"end":52.64},{"word":"be","start":52.64,"end":52.79},{"word":"investigating","start":52.79,"end":53.77},{"word":"the","start":53.77,"end":54},{"word":"connection","start":54,"end":54.75},{"word":"between","start":54.75,"end":55.28},{"word":"our","start":55.28,"end":55.51},{"word":"food","start":55.51,"end":55.81},{"word":"and","start":55.81,"end":56.03},{"word":"our","start":56.03,"end":56.26},{"word":"mood.","start":56.26,"end":56.5}]
    },
    {
      "orderIndex": 11,
      "startTime": 56.62,
      "endTime": 62.86,
      "text": "We’ll hear how healthy eating makes us feel better, and of course, we’ll be learning some new vocabulary as well.",
      "translationVi": "Chúng ta sẽ lắng nghe cách ăn uống lành mạnh giúp ta cảm thấy tốt hơn, và dĩ nhiên, chúng ta cũng sẽ học thêm một số từ vựng mới nữa.",
      "ipaUs": "/wˈiː ll hˈiːr hˈaʊ hˈelθi ˈiːtɪŋ mˈeɪks ˈʌs fˈiːl bˈetər ənd ˈʌv kˈɔːrs wˈiː ll bˈiː lˈɜːrnɪŋ sˈʌm nˈuː voʊkˈæbjəlˌeri ˈæz wˈel/",
      "properNouns": [],
      "keywords": [
        "healthy eating",
        "vocabulary"
      ],
      "explanationAi": "Thì tương lai tiếp diễn 'we'll be learning' diễn tả lộ trình học từ vựng tự nhiên xuyên suốt chương trình.",
      "tokenCount": 20,
      "wordTimings": [{"word":"We’ll","start":56.62,"end":56.94},{"word":"hear","start":56.94,"end":57.25},{"word":"how","start":57.25,"end":57.48},{"word":"healthy","start":57.48,"end":58.02},{"word":"eating","start":58.02,"end":58.48},{"word":"makes","start":58.48,"end":58.86},{"word":"us","start":58.86,"end":59.01},{"word":"feel","start":59.01,"end":59.32},{"word":"better,","start":59.32,"end":59.68},{"word":"and","start":59.68,"end":59.86},{"word":"of","start":59.86,"end":59.98},{"word":"course,","start":59.98,"end":60.34},{"word":"we’ll","start":60.34,"end":60.64},{"word":"be","start":60.64,"end":60.76},{"word":"learning","start":60.76,"end":61.24},{"word":"some","start":61.24,"end":61.48},{"word":"new","start":61.48,"end":61.71},{"word":"vocabulary","start":61.71,"end":62.47},{"word":"as","start":62.47,"end":62.62},{"word":"well.","start":62.62,"end":62.86}]
    },
    {
      "orderIndex": 12,
      "startTime": 62.98,
      "endTime": 68.54,
      "text": "Great! But first I have a question for you, Sam.",
      "translationVi": "Tuyệt vời! Nhưng trước tiên tôi có một câu hỏi dành cho bạn đây, Sam.",
      "ipaUs": "/ɡrˈeɪt bˈʌt fˈɜːrst ˈaɪ hˈæv ə kwˈestʃən fˈɔːr jˈuː sæm/",
      "properNouns": [
        "Sam"
      ],
      "keywords": [
        "question"
      ],
      "explanationAi": "Câu chuyển ý kinh điển của Rob để dẫn vào câu hỏi đố tương tác mở màn mỗi tập 6 Minute English.",
      "tokenCount": 10,
      "wordTimings": [{"word":"Great!","start":62.98,"end":63.67},{"word":"But","start":63.67,"end":64.12},{"word":"first","start":64.12,"end":64.86},{"word":"I","start":64.86,"end":65.16},{"word":"have","start":65.16,"end":65.76},{"word":"a","start":65.76,"end":66.06},{"word":"question","start":66.06,"end":67.26},{"word":"for","start":67.26,"end":67.7},{"word":"you,","start":67.7,"end":68.15},{"word":"Sam.","start":68.15,"end":68.54}]
    },
    {
      "orderIndex": 13,
      "startTime": 68.66,
      "endTime": 77.82,
      "text": "People who link what we eat with how we feel make a simple argument: the food you eat supplies nutrients and energy to the brain, and the brain controls our emotions.",
      "translationVi": "Những người liên kết những gì chúng ta ăn với cảm xúc đưa ra một lập luận đơn giản: thức ăn bạn nạp vào cung cấp dinh dưỡng và năng lượng cho não bộ, và não bộ thì điều khiển cảm xúc của chúng ta.",
      "ipaUs": "/pˈiːpəl hˈuː lˈɪŋk wˈʌt wˈiː ˈiːt wˈɪð hˈaʊ wˈiː fˈiːl mˈeɪk ə sˈɪmpəl ˈɑːrɡjəmənt ðə fˈuːd jˈuː ˈiːt səplˈaɪz nˈuːtriənts ənd ˈenərdʒi tˈuː ðə brˈeɪn ənd ðə brˈeɪn kəntrˈoʊlz ˈaʊər ɪmˈoʊʃənz/",
      "properNouns": [],
      "keywords": [
        "supplies nutrients",
        "energy",
        "brain",
        "emotions"
      ],
      "explanationAi": "Lập luận nhân quả: 'supplies nutrients and energy' (cung cấp dưỡng chất và năng lượng) điều khiển cảm xúc.",
      "tokenCount": 31,
      "wordTimings": [{"word":"People","start":68.66,"end":68.73},{"word":"who","start":68.73,"end":68.81},{"word":"link","start":68.81,"end":68.88},{"word":"what","start":68.88,"end":68.96},{"word":"we","start":68.96,"end":69.03},{"word":"eat","start":69.03,"end":69.11},{"word":"with","start":69.11,"end":69.18},{"word":"how","start":69.18,"end":69.26},{"word":"we","start":69.26,"end":69.33},{"word":"feel","start":69.33,"end":69.41},{"word":"make","start":69.41,"end":69.82},{"word":"a","start":69.82,"end":70.02},{"word":"simple","start":70.02,"end":70.64},{"word":"argument:","start":70.64,"end":71.46},{"word":"the","start":71.46,"end":71.76},{"word":"food","start":71.76,"end":72.17},{"word":"you","start":72.17,"end":72.48},{"word":"eat","start":72.48,"end":72.69},{"word":"supplies","start":72.69,"end":73.25},{"word":"nutrients","start":73.25,"end":73.88},{"word":"and","start":73.88,"end":74.08},{"word":"energy","start":74.08,"end":74.5},{"word":"to","start":74.5,"end":74.64},{"word":"the","start":74.64,"end":74.85},{"word":"brain,","start":74.85,"end":75.2},{"word":"and","start":75.2,"end":75.47},{"word":"the","start":75.47,"end":75.74},{"word":"brain","start":75.74,"end":76.18},{"word":"controls","start":76.18,"end":76.9},{"word":"our","start":76.9,"end":77.17},{"word":"emotions.","start":77.17,"end":77.82}]
    },
    {
      "orderIndex": 14,
      "startTime": 77.94,
      "endTime": 84.74,
      "text": "Now, that might sound simplistic, but the brain is a vital link in the connection between food and our mood.",
      "translationVi": "Giờ thì điều đó nghe có vẻ đơn giản hóa, nhưng não bộ thực sự là một mắt xích thiết yếu trong mối liên hệ giữa thực phẩm và tâm trạng.",
      "ipaUs": "/nˈaʊ ðˈæt mˈaɪt sˈaʊnd sɪmplˈɪstɪk bˈʌt ðə brˈeɪn ˈɪz ə vˈaɪtəl lˈɪŋk ɪn ðə kənˈekʃən bɪtwˈiːn fˈuːd ənd ˈaʊər mˈuːd/",
      "properNouns": [],
      "keywords": [
        "simplistic",
        "vital link"
      ],
      "explanationAi": "Tính từ 'simplistic' (quá đơn giản hóa) đối lập với 'vital link' (mắt xích sống còn, thiết yếu).",
      "tokenCount": 20,
      "wordTimings": [{"word":"Now,","start":77.94,"end":78.1},{"word":"that","start":78.1,"end":78.39},{"word":"might","start":78.39,"end":78.75},{"word":"sound","start":78.75,"end":79.11},{"word":"simplistic,","start":79.11,"end":79.83},{"word":"but","start":79.83,"end":80.05},{"word":"the","start":80.05,"end":80.27},{"word":"brain","start":80.27,"end":80.63},{"word":"is","start":80.63,"end":80.78},{"word":"a","start":80.78,"end":80.92},{"word":"vital","start":80.92,"end":81.34},{"word":"link","start":81.34,"end":81.68},{"word":"in","start":81.68,"end":81.85},{"word":"the","start":81.85,"end":82.1},{"word":"connection","start":82.1,"end":82.94},{"word":"between","start":82.94,"end":83.53},{"word":"food","start":83.53,"end":83.87},{"word":"and","start":83.87,"end":84.12},{"word":"our","start":84.12,"end":84.41},{"word":"mood.","start":84.41,"end":84.74}]
    },
    {
      "orderIndex": 15,
      "startTime": 84.86,
      "endTime": 91.3,
      "text": "So, Sam, my question is: how much of the body’s total energy is used up by the brain? Is it:",
      "translationVi": "Vậy nên, Sam này, câu hỏi của tôi là: bao nhiêu phần trăm tổng năng lượng cơ thể được não bộ tiêu thụ? Liệu đó là:",
      "ipaUs": "/sˈoʊ sæm mˈaɪ kwˈestʃən ˈɪz hˈaʊ mˈʌtʃ ˈʌv ðə bˈɑːdi ˈes tˈoʊtəl ˈenərdʒi ˈɪz jˈuːzd ˈʌp bˈaɪ ðə brˈeɪn ˈɪz ˈɪt/",
      "properNouns": [
        "Sam"
      ],
      "keywords": [
        "total energy",
        "used up",
        "brain"
      ],
      "explanationAi": "Cụm 'used up by' mang nghĩa bị tiêu hao hoặc tiêu thụ hết bởi cơ quan nào trong cơ thể.",
      "tokenCount": 20,
      "wordTimings": [{"word":"So,","start":84.86,"end":84.99},{"word":"Sam,","start":84.99,"end":85.28},{"word":"my","start":85.28,"end":85.48},{"word":"question","start":85.48,"end":86.25},{"word":"is:","start":86.25,"end":86.44},{"word":"how","start":86.44,"end":86.73},{"word":"much","start":86.73,"end":87.12},{"word":"of","start":87.12,"end":87.31},{"word":"the","start":87.31,"end":87.6},{"word":"body’s","start":87.6,"end":88.18},{"word":"total","start":88.18,"end":88.66},{"word":"energy","start":88.66,"end":89.24},{"word":"is","start":89.24,"end":89.43},{"word":"used","start":89.43,"end":89.82},{"word":"up","start":89.82,"end":90.01},{"word":"by","start":90.01,"end":90.2},{"word":"the","start":90.2,"end":90.49},{"word":"brain?","start":90.49,"end":90.98},{"word":"Is","start":90.98,"end":91.17},{"word":"it:","start":91.17,"end":91.3}]
    },
    {
      "orderIndex": 16,
      "startTime": 91.42,
      "endTime": 95.58,
      "text": "a) 10 percent, b) 20 percent, or c) 30 percent?",
      "translationVi": "a) 10 phần trăm, b) 20 phần trăm, hay c) 30 phần trăm?",
      "ipaUs": "/ə tɛn pərsˈent bˈiː ˈtwɛnti pərsˈent ˈɔːr sˈiː ˈθɜːrti pərsˈent/",
      "properNouns": [],
      "keywords": [
        "percent"
      ],
      "explanationAi": "Ba phương án trắc nghiệm quen thuộc của chương trình để người nghe cùng suy đoán.",
      "tokenCount": 10,
      "wordTimings": [{"word":"a)","start":91.42,"end":91.61},{"word":"10","start":91.61,"end":91.85},{"word":"percent,","start":91.85,"end":92.71},{"word":"b)","start":92.71,"end":92.95},{"word":"20","start":92.95,"end":93.19},{"word":"percent,","start":93.19,"end":94.05},{"word":"or","start":94.05,"end":94.3},{"word":"c)","start":94.3,"end":94.54},{"word":"30","start":94.54,"end":94.78},{"word":"percent?","start":94.78,"end":95.58}]
    },
    {
      "orderIndex": 17,
      "startTime": 95.7,
      "endTime": 100.5,
      "text": "Hmmm, that's a good question. I’ll say it’s a) 10 percent.",
      "translationVi": "Hừm, đó là một câu hỏi hay đấy. Tôi sẽ đoán là a) 10 phần trăm.",
      "ipaUs": "/hm ðæts ə ɡˈʊd kwˈestʃən ˈaɪ ll sˈeɪ ˈɪt ˈes ə tɛn pərsˈent/",
      "properNouns": [],
      "keywords": [
        "good question",
        "ten percent"
      ],
      "explanationAi": "Sam chọn phỏng đoán phương án a) 10% theo trực giác ban đầu.",
      "tokenCount": 11,
      "wordTimings": [{"word":"Hmmm,","start":95.7,"end":96.07},{"word":"that's","start":96.07,"end":96.71},{"word":"a","start":96.71,"end":96.92},{"word":"good","start":96.92,"end":97.35},{"word":"question.","start":97.35,"end":98.21},{"word":"I’ll","start":98.21,"end":98.64},{"word":"say","start":98.64,"end":98.96},{"word":"it’s","start":98.96,"end":99.38},{"word":"a)","start":99.38,"end":99.6},{"word":"10","start":99.6,"end":99.81},{"word":"percent.","start":99.81,"end":100.5}]
    },
    {
      "orderIndex": 18,
      "startTime": 100.62,
      "endTime": 103.98,
      "text": "Right. Well, I’ll reveal the answer later in the programme.",
      "translationVi": "Được rồi. Chà, tôi sẽ tiết lộ câu trả lời ở phần sau của chương trình.",
      "ipaUs": "/rˈaɪt wˈel ˈaɪ ll rɪvˈiːl ðə ˈænsər lˈeɪtər ɪn ðə prˈoʊɡrˌæm/",
      "properNouns": [],
      "keywords": [
        "reveal the answer",
        "later"
      ],
      "explanationAi": "Cụm 'reveal the answer' (tiết lộ đáp án) tạo sự tò mò và giữ chân thính giả đến cuối chương trình.",
      "tokenCount": 10,
      "wordTimings": [{"word":"Right.","start":100.62,"end":100.89},{"word":"Well,","start":100.89,"end":101.15},{"word":"I’ll","start":101.15,"end":101.41},{"word":"reveal","start":101.41,"end":101.8},{"word":"the","start":101.8,"end":102},{"word":"answer","start":102,"end":102.39},{"word":"later","start":102.39,"end":102.72},{"word":"in","start":102.72,"end":102.91},{"word":"the","start":102.91,"end":103.19},{"word":"programme.","start":103.19,"end":103.98}]
    },
    {
      "orderIndex": 19,
      "startTime": 104.1,
      "endTime": 109.41,
      "text": "Emotional eating is often caused by feelings of depression, anxiety or stress.",
      "translationVi": "Ăn uống theo cảm xúc thường xuất phát từ những cảm giác trầm cảm, lo âu hoặc căng thẳng.",
      "ipaUs": "/ɪmˈoʊʃənəl ˈiːtɪŋ ˈɪz ˈɔːfən kˈɑːzd bˈaɪ fˈiːlɪŋz ˈʌv dɪprˈeʃən æŋzˈaɪəti ˈɔːr strˈes/",
      "properNouns": [],
      "keywords": [
        "depression",
        "anxiety",
        "stress"
      ],
      "explanationAi": "Cấu trúc bị động 'is often caused by' chỉ ra nguyên nhân gốc rễ: trầm cảm (depression), lo âu (anxiety) hay stress.",
      "tokenCount": 12,
      "wordTimings": [{"word":"Emotional","start":104.1,"end":104.89},{"word":"eating","start":104.89,"end":105.45},{"word":"is","start":105.45,"end":105.64},{"word":"often","start":105.64,"end":105.97},{"word":"caused","start":105.97,"end":106.36},{"word":"by","start":106.36,"end":106.49},{"word":"feelings","start":106.49,"end":107.02},{"word":"of","start":107.02,"end":107.15},{"word":"depression,","start":107.15,"end":107.8},{"word":"anxiety","start":107.8,"end":108.58},{"word":"or","start":108.58,"end":108.8},{"word":"stress.","start":108.8,"end":109.41}]
    },
    {
      "orderIndex": 20,
      "startTime": 109.53,
      "endTime": 117.92,
      "text": "Chef Danny Edwards, who has suffered with depression, works in one of the most stressful places imaginable - a busy restaurant kitchen.",
      "translationVi": "Đầu bếp Danny Edwards, người từng trải qua chứng trầm cảm, làm việc ở một trong những nơi căng thẳng nhất có thể tưởng tượng được - gian bếp bận rộn của một nhà hàng.",
      "ipaUs": "/ʃˈef ˈdæni ˈedwərdz hˈuː hˈæz sˈʌfərd wˈɪð dɪprˈeʃən wˈɜːrks ɪn wˈʌn ˈʌv ðə mˈoʊst strˈesfəl plˈeɪsəz ˌɪmˈædʒənəbəl ə bˈɪzi rˈestərˌɑːnt kˈɪtʃən/",
      "properNouns": [
        "Danny Edwards"
      ],
      "keywords": [
        "chef",
        "stressful places",
        "busy kitchen"
      ],
      "explanationAi": "Mệnh đề quan hệ 'who has suffered with depression' bổ nghĩa cho đầu bếp Danny Edwards và môi trường bếp áp lực.",
      "tokenCount": 21,
      "wordTimings": [{"word":"Chef","start":109.53,"end":109.91},{"word":"Danny","start":109.91,"end":110.46},{"word":"Edwards,","start":110.46,"end":111.24},{"word":"who","start":111.24,"end":111.44},{"word":"has","start":111.44,"end":111.63},{"word":"suffered","start":111.63,"end":112.16},{"word":"with","start":112.16,"end":112.42},{"word":"depression,","start":112.42,"end":113.07},{"word":"works","start":113.07,"end":113.4},{"word":"in","start":113.4,"end":113.53},{"word":"one","start":113.53,"end":113.72},{"word":"of","start":113.72,"end":113.85},{"word":"the","start":113.85,"end":114.05},{"word":"most","start":114.05,"end":114.31},{"word":"stressful","start":114.31,"end":114.89},{"word":"places","start":114.89,"end":115.27},{"word":"imaginable","start":115.27,"end":115.6},{"word":"-","start":115.6,"end":115.92},{"word":"a","start":115.92,"end":116.1},{"word":"busy","start":116.1,"end":116.46},{"word":"restaurant","start":116.46,"end":117.35},{"word":"kitchen.","start":117.35,"end":117.92}]
    },
    {
      "orderIndex": 21,
      "startTime": 118.04,
      "endTime": 123.42,
      "text": "BBC World Service programme, The Food Chain, asked Danny about his eating habits at work:",
      "translationVi": "Chương trình The Food Chain của đài BBC World Service đã hỏi Danny về thói quen ăn uống của anh tại nơi làm việc:",
      "ipaUs": "/bˌiːbisˈiː wˈɜːrld sˈɜːrvəs prˈoʊɡrˌæm ðə fˈuːd tʃˈeɪn ˈæskt ˈdæni əbˈaʊt hˈɪz ˈiːtɪŋ hˈæbəts ˈæt wˈɜːrk/",
      "properNouns": [
        "BBC World Service",
        "The Food Chain",
        "Danny"
      ],
      "keywords": [
        "eating habits",
        "work"
      ],
      "explanationAi": "Giới thiệu nguồn trích dẫn uy tín: chương trình The Food Chain trên sóng BBC World Service.",
      "tokenCount": 15,
      "wordTimings": [{"word":"BBC","start":118.04,"end":118.25},{"word":"World","start":118.25,"end":118.69},{"word":"Service","start":118.69,"end":119.32},{"word":"programme,","start":119.32,"end":119.91},{"word":"The","start":119.91,"end":120.11},{"word":"Food","start":120.11,"end":120.37},{"word":"Chain,","start":120.37,"end":120.7},{"word":"asked","start":120.7,"end":121.03},{"word":"Danny","start":121.03,"end":121.36},{"word":"about","start":121.36,"end":121.77},{"word":"his","start":121.77,"end":122.01},{"word":"eating","start":122.01,"end":122.5},{"word":"habits","start":122.5,"end":122.99},{"word":"at","start":122.99,"end":123.15},{"word":"work:","start":123.15,"end":123.42}]
    },
    {
      "orderIndex": 22,
      "startTime": 123.54,
      "endTime": 135.61,
      "text": "Actually, when you’re working in a kitchen environment for long periods, your appetite can become suppressed because you sometimes don't want to eat, or you don't feel like you can stop and eat, and all of that.",
      "translationVi": "Thực ra, khi bạn làm việc trong môi trường nhà bếp suốt thời gian dài, cảm giác thèm ăn của bạn có thể bị kìm nén bởi vì đôi khi bạn chẳng muốn ăn, hoặc bạn cảm thấy mình không thể dừng tay lại để ăn, và tất cả những điều tương tự.",
      "ipaUs": "/ˈæktʃˌuːəli wˈen jˈuː rˈeɪ wˈɜːrkɪŋ ɪn ə kˈɪtʃən ɪnvˈaɪrənmənt fˈɔːr lˈɔːŋ pˈɪriədz jˈɔːr ˈæpətˌaɪt kˈæn bɪkˈʌm səprˈest bɪkˈɔːz jˈuː səmtˈaɪmz doʊnt wˈɑːnt tˈuː ˈiːt ˈɔːr jˈuː doʊnt fˈiːl lˈaɪk jˈuː kˈæn stˈɑːp ənd ˈiːt ənd ˈɔːl ˈʌv ðˈæt/",
      "properNouns": [],
      "keywords": [
        "appetite",
        "suppressed",
        "kitchen environment"
      ],
      "explanationAi": "Thuật ngữ y sinh 'appetite can become suppressed' nghĩa là cảm giác thèm ăn bị ức chế, triệt tiêu do căng thẳng kéo dài.",
      "tokenCount": 37,
      "wordTimings": [{"word":"Actually,","start":123.54,"end":123.94},{"word":"when","start":123.94,"end":124.17},{"word":"you’re","start":124.17,"end":124.52},{"word":"working","start":124.52,"end":124.92},{"word":"in","start":124.92,"end":125.04},{"word":"a","start":125.04,"end":125.16},{"word":"kitchen","start":125.16,"end":125.56},{"word":"environment","start":125.56,"end":126.1},{"word":"for","start":126.1,"end":126.24},{"word":"long","start":126.24,"end":126.44},{"word":"periods,","start":126.44,"end":126.78},{"word":"your","start":126.78,"end":126.97},{"word":"appetite","start":126.97,"end":127.36},{"word":"can","start":127.36,"end":127.58},{"word":"become","start":127.58,"end":128},{"word":"suppressed","start":128,"end":128.72},{"word":"because","start":128.72,"end":129.22},{"word":"you","start":129.22,"end":129.44},{"word":"sometimes","start":129.44,"end":130.08},{"word":"don't","start":130.08,"end":130.59},{"word":"want","start":130.59,"end":131},{"word":"to","start":131,"end":131.2},{"word":"eat,","start":131.2,"end":131.51},{"word":"or","start":131.51,"end":131.71},{"word":"you","start":131.71,"end":132.02},{"word":"don't","start":132.02,"end":132.53},{"word":"feel","start":132.53,"end":132.94},{"word":"like","start":132.94,"end":133.35},{"word":"you","start":133.35,"end":133.65},{"word":"can","start":133.65,"end":133.96},{"word":"stop","start":133.96,"end":134.27},{"word":"and","start":134.27,"end":134.51},{"word":"eat,","start":134.51,"end":134.74},{"word":"and","start":134.74,"end":134.97},{"word":"all","start":134.97,"end":135.21},{"word":"of","start":135.21,"end":135.36},{"word":"that.","start":135.36,"end":135.61}]
    },
    {
      "orderIndex": 23,
      "startTime": 135.73,
      "endTime": 141.19,
      "text": "So, it very often is grabbing something on the go which obviously, as we know, is not great for us…",
      "translationVi": "Vì thế, việc này rất thường là chụp vội thứ gì đó mang đi ăn, điều mà hiển nhiên như chúng ta đều biết, chẳng tốt chút nào cho cơ thể...",
      "ipaUs": "/sˈoʊ ˈɪt vˈeri ˈɔːfən ˈɪz ɡrˈæbɪŋ sˈʌmθɪŋ ˈɑːn ðə ɡˈoʊ wˈɪtʃ ˈɑːbviəsli ˈæz wˈiː nˈoʊ ˈɪz nˈɑːt ɡrˈeɪt fˈɔːr ˈʌs/",
      "properNouns": [],
      "keywords": [
        "grabbing something",
        "on the go"
      ],
      "explanationAi": "Cụm từ 'grabbing something on the go' chỉ hành động vồ lấy món ăn nhanh để ăn vội vã khi đang di chuyển.",
      "tokenCount": 20,
      "wordTimings": [{"word":"So,","start":135.73,"end":135.83},{"word":"it","start":135.83,"end":135.98},{"word":"very","start":135.98,"end":136.29},{"word":"often","start":136.29,"end":136.68},{"word":"is","start":136.68,"end":136.84},{"word":"grabbing","start":136.84,"end":137.36},{"word":"something","start":137.36,"end":137.95},{"word":"on","start":137.95,"end":138.08},{"word":"the","start":138.08,"end":138.28},{"word":"go","start":138.28,"end":138.41},{"word":"which","start":138.41,"end":138.73},{"word":"obviously,","start":138.73,"end":139.32},{"word":"as","start":139.32,"end":139.49},{"word":"we","start":139.49,"end":139.66},{"word":"know,","start":139.66,"end":139.99},{"word":"is","start":139.99,"end":140.16},{"word":"not","start":140.16,"end":140.41},{"word":"great","start":140.41,"end":140.83},{"word":"for","start":140.83,"end":141.08},{"word":"us…","start":141.08,"end":141.19}]
    },
    {
      "orderIndex": 24,
      "startTime": 141.31,
      "endTime": 146.62,
      "text": "So you go for something that’s quick, so hence why a lot of chefs have quite a bad diet.",
      "translationVi": "Do đó bạn chọn thứ gì đó nhanh gọn, và đó là lý do vì sao rất nhiều đầu bếp lại có chế độ ăn uống khá tệ hại.",
      "ipaUs": "/sˈoʊ jˈuː ɡˈoʊ fˈɔːr sˈʌmθɪŋ ðˈæt ˈes kwˈɪk sˈoʊ hˈens wˈaɪ ə lˈɑːt ˈʌv ʃˈefs hˈæv kwˈaɪt ə bˈæd dˈaɪət/",
      "properNouns": [],
      "keywords": [
        "quick",
        "bad diet",
        "chefs"
      ],
      "explanationAi": "Liên từ kết quả 'hence why' (chính vì thế mà) giải thích lý do nhiều đầu bếp chuyên nghiệp có chế độ ăn không tốt.",
      "tokenCount": 19,
      "wordTimings": [{"word":"So","start":141.31,"end":141.42},{"word":"you","start":141.42,"end":141.67},{"word":"go","start":141.67,"end":141.83},{"word":"for","start":141.83,"end":142.09},{"word":"something","start":142.09,"end":142.84},{"word":"that’s","start":142.84,"end":143.29},{"word":"quick,","start":143.29,"end":143.67},{"word":"so","start":143.67,"end":143.82},{"word":"hence","start":143.82,"end":144.2},{"word":"why","start":144.2,"end":144.42},{"word":"a","start":144.42,"end":144.57},{"word":"lot","start":144.57,"end":144.8},{"word":"of","start":144.8,"end":144.95},{"word":"chefs","start":144.95,"end":145.32},{"word":"have","start":145.32,"end":145.63},{"word":"quite","start":145.63,"end":146},{"word":"a","start":146,"end":146.15},{"word":"bad","start":146.15,"end":146.38},{"word":"diet.","start":146.38,"end":146.62}]
    },
    {
      "orderIndex": 25,
      "startTime": 146.74,
      "endTime": 156.1,
      "text": "Even though he’s surrounded by food, Danny says that working under stress actually decreases his appetite – the feeling that you want to eat food.",
      "translationVi": "Mặc dù xung quanh ngập tràn đồ ăn, Danny cho biết làm việc dưới áp lực căng thẳng thực chất lại làm suy giảm sự thèm ăn của anh – cảm giác muốn ăn thức ăn.",
      "ipaUs": "/ˈiːvɪn ðˈoʊ hˈiː ˈes sərˈaʊndɪd bˈaɪ fˈuːd ˈdæni sˈez ðˈæt wˈɜːrkɪŋ ˈʌndər strˈes ˈæktʃˌuːəli dɪkrˈiːsəz hˈɪz ˈæpətˌaɪt ðə fˈiːlɪŋ ðˈæt jˈuː wˈɑːnt tˈuː ˈiːt fˈuːd/",
      "properNouns": [
        "Danny"
      ],
      "keywords": [
        "surrounded by food",
        "decreases appetite"
      ],
      "explanationAi": "Mệnh đề nhượng bộ 'Even though he’s surrounded by food' làm nổi bật nghịch lý: ở giữa đồ ăn mà vẫn chán ăn do stress.",
      "tokenCount": 24,
      "wordTimings": [{"word":"Even","start":146.74,"end":147.06},{"word":"though","start":147.06,"end":147.64},{"word":"he’s","start":147.64,"end":148.02},{"word":"surrounded","start":148.02,"end":148.98},{"word":"by","start":148.98,"end":149.18},{"word":"food,","start":149.18,"end":149.56},{"word":"Danny","start":149.56,"end":150.04},{"word":"says","start":150.04,"end":150.34},{"word":"that","start":150.34,"end":150.64},{"word":"working","start":150.64,"end":151.17},{"word":"under","start":151.17,"end":151.55},{"word":"stress","start":151.55,"end":152},{"word":"actually","start":152,"end":152.6},{"word":"decreases","start":152.6,"end":153.28},{"word":"his","start":153.28,"end":153.49},{"word":"appetite","start":153.49,"end":153.77},{"word":"–","start":153.77,"end":154.05},{"word":"the","start":154.05,"end":154.26},{"word":"feeling","start":154.26,"end":154.76},{"word":"that","start":154.76,"end":155.04},{"word":"you","start":155.04,"end":155.25},{"word":"want","start":155.25,"end":155.53},{"word":"to","start":155.53,"end":155.67},{"word":"eat","start":155.67,"end":155.88},{"word":"food.","start":155.88,"end":156.1}]
    },
    {
      "orderIndex": 26,
      "startTime": 156.22,
      "endTime": 168.46,
      "text": "In a busy kitchen there’s no time for a sit-down meal, so Danny has to grab and go – take something quickly because he doesn’t have much time, although he knows this isn’t very healthy.",
      "translationVi": "Trong một gian bếp bận rộn không hề có thời gian cho một bữa ăn ngồi đàng hoàng, nên Danny phải ăn vội mang đi – lấy nhanh thứ gì đó vì anh không có nhiều thời gian, dẫu anh biết điều này không hề lành mạnh.",
      "ipaUs": "/ɪn ə bˈɪzi kˈɪtʃən ðˈer ˈes nˈoʊ tˈaɪm fˈɔːr ə sˈɪt dˈaʊn mˈiːl sˈoʊ ˈdæni hˈæz tˈuː ɡrˈæb ənd ɡˈoʊ tˈeɪk sˈʌmθɪŋ kwˈɪkli bɪkˈɔːz hˈiː doesn tˈiː hˈæv mˈʌtʃ tˈaɪm ˌɔːlðˈoʊ hˈiː nˈoʊz ðˈɪs isn tˈiː vˈeri hˈelθi/",
      "properNouns": [
        "Danny"
      ],
      "keywords": [
        "sit-down meal",
        "grab and go",
        "healthy"
      ],
      "explanationAi": "Định nghĩa thành ngữ 'grab and go': mua hoặc lấy thức ăn nhanh chóng khi không có thời gian ngồi ăn tử tế ('sit-down meal').",
      "tokenCount": 34,
      "wordTimings": [{"word":"In","start":156.22,"end":156.32},{"word":"a","start":156.32,"end":156.48},{"word":"busy","start":156.48,"end":156.81},{"word":"kitchen","start":156.81,"end":157.37},{"word":"there’s","start":157.37,"end":157.94},{"word":"no","start":157.94,"end":158.1},{"word":"time","start":158.1,"end":158.43},{"word":"for","start":158.43,"end":158.67},{"word":"a","start":158.67,"end":158.83},{"word":"sit-down","start":158.83,"end":159.4},{"word":"meal,","start":159.4,"end":159.72},{"word":"so","start":159.72,"end":159.93},{"word":"Danny","start":159.93,"end":160.44},{"word":"has","start":160.44,"end":160.74},{"word":"to","start":160.74,"end":160.95},{"word":"grab","start":160.95,"end":161.36},{"word":"and","start":161.36,"end":161.67},{"word":"go","start":161.67,"end":161.77},{"word":"–","start":161.77,"end":161.87},{"word":"take","start":161.87,"end":162.28},{"word":"something","start":162.28,"end":163.2},{"word":"quickly","start":163.2,"end":163.92},{"word":"because","start":163.92,"end":164.43},{"word":"he","start":164.43,"end":164.58},{"word":"doesn’t","start":164.58,"end":165.09},{"word":"have","start":165.09,"end":165.39},{"word":"much","start":165.39,"end":165.68},{"word":"time,","start":165.68,"end":165.97},{"word":"although","start":165.97,"end":166.56},{"word":"he","start":166.56,"end":166.71},{"word":"knows","start":166.71,"end":167.07},{"word":"this","start":167.07,"end":167.36},{"word":"isn’t","start":167.36,"end":167.72},{"word":"very","start":167.72,"end":168.01},{"word":"healthy.","start":168.01,"end":168.46}]
    },
    {
      "orderIndex": 27,
      "startTime": 168.58,
      "endTime": 173.75,
      "text": "So when even chefs have a difficult relationship with food, what about the rest of us?",
      "translationVi": "Vậy khi ngay cả những đầu bếp cũng gặp khó khăn trong mối quan hệ với thực phẩm, thì những người còn lại như chúng ta thì sao?",
      "ipaUs": "/sˈoʊ wˈen ˈiːvɪn ʃˈefs hˈæv ə dˈɪfəkəlt rilˈeɪʃənʃˌɪp wˈɪð fˈuːd wˈʌt əbˈaʊt ðə rˈest ˈʌv ˈʌs/",
      "properNouns": [],
      "keywords": [
        "difficult relationship",
        "rest of us"
      ],
      "explanationAi": "Câu hỏi tu từ 'what about the rest of us?' mở rộng vấn đề từ đầu bếp sang thói quen ăn uống của đại chúng.",
      "tokenCount": 16,
      "wordTimings": [{"word":"So","start":168.58,"end":168.66},{"word":"when","start":168.66,"end":168.93},{"word":"even","start":168.93,"end":169.2},{"word":"chefs","start":169.2,"end":169.53},{"word":"have","start":169.53,"end":169.81},{"word":"a","start":169.81,"end":169.94},{"word":"difficult","start":169.94,"end":170.55},{"word":"relationship","start":170.55,"end":171.36},{"word":"with","start":171.36,"end":171.71},{"word":"food,","start":171.71,"end":172.06},{"word":"what","start":172.06,"end":172.41},{"word":"about","start":172.41,"end":172.85},{"word":"the","start":172.85,"end":173.11},{"word":"rest","start":173.11,"end":173.46},{"word":"of","start":173.46,"end":173.64},{"word":"us?","start":173.64,"end":173.75}]
    },
    {
      "orderIndex": 28,
      "startTime": 173.87,
      "endTime": 178.07,
      "text": "Professor Felice Jacka, is an expert in nutritional psychiatry.",
      "translationVi": "Giáo sư Felice Jacka là một chuyên gia về tâm thần học dinh dưỡng.",
      "ipaUs": "/prəfˈesər fəˈliːs ˈdʒækə ˈɪz ˈæn ˈekspərt ɪn nutrˈɪʃənəl saɪkˈaɪətri/",
      "properNouns": [
        "Felice Jacka"
      ],
      "keywords": [
        "expert",
        "nutritional psychiatry"
      ],
      "explanationAi": "Giới thiệu Giáo sư Felice Jacka và chuyên ngành 'nutritional psychiatry' (tâm thần học dinh dưỡng).",
      "tokenCount": 9,
      "wordTimings": [{"word":"Professor","start":173.87,"end":174.6},{"word":"Felice","start":174.6,"end":175.12},{"word":"Jacka,","start":175.12,"end":175.56},{"word":"is","start":175.56,"end":175.72},{"word":"an","start":175.72,"end":175.87},{"word":"expert","start":175.87,"end":176.34},{"word":"in","start":176.34,"end":176.49},{"word":"nutritional","start":176.49,"end":177.35},{"word":"psychiatry.","start":177.35,"end":178.07}]
    },
    {
      "orderIndex": 29,
      "startTime": 178.19,
      "endTime": 188.06,
      "text": "She studied the effect of eating a healthy diet – food such as fresh fruit and vegetables, wholegrain cereals, and olive oil – on people suffering depression.",
      "translationVi": "Bà đã nghiên cứu tác động của việc áp dụng chế độ ăn lành mạnh – thực phẩm như hoa quả và rau tươi, ngũ cốc nguyên hạt và dầu ô liu – đối với những người đang mắc chứng trầm cảm.",
      "ipaUs": "/ʃˈiː stˈʌdid ðə ɪfˈekt ˈʌv ˈiːtɪŋ ə hˈelθi dˈaɪət fˈuːd sˈʌtʃ ˈæz frˈeʃ frˈuːt ənd vˈedʒtəbəlz ˈhoʊlɡreɪn sˈɪriəlz ənd ˈɑːləv ˈɔɪl ˈɑːn pˈiːpəl sˈʌfərɪŋ dɪprˈeʃən/",
      "properNouns": [],
      "keywords": [
        "healthy diet",
        "fresh fruit",
        "vegetables",
        "olive oil"
      ],
      "explanationAi": "Chế độ ăn Địa Trung Hải lành mạnh gồm rau quả tươi, ngũ cốc nguyên hạt (wholegrain cereals) và dầu ô liu.",
      "tokenCount": 25,
      "wordTimings": [{"word":"She","start":178.19,"end":178.36},{"word":"studied","start":178.36,"end":178.9},{"word":"the","start":178.9,"end":179.14},{"word":"effect","start":179.14,"end":179.6},{"word":"of","start":179.6,"end":179.76},{"word":"eating","start":179.76,"end":180.23},{"word":"a","start":180.23,"end":180.39},{"word":"healthy","start":180.39,"end":180.93},{"word":"diet","start":180.93,"end":181.09},{"word":"–","start":181.09,"end":181.24},{"word":"food","start":181.24,"end":181.56},{"word":"such","start":181.56,"end":181.87},{"word":"as","start":181.87,"end":182.03},{"word":"fresh","start":182.03,"end":182.42},{"word":"fruit","start":182.42,"end":182.81},{"word":"and","start":182.81,"end":183.04},{"word":"vegetables,","start":183.04,"end":183.85},{"word":"wholegrain","start":183.85,"end":184.66},{"word":"cereals,","start":184.66,"end":185.22},{"word":"and","start":185.22,"end":185.47},{"word":"olive","start":185.47,"end":185.87},{"word":"oil","start":185.87,"end":185.99},{"word":"–","start":185.99,"end":186.11},{"word":"on","start":186.11,"end":186.28},{"word":"people","start":186.28,"end":186.76},{"word":"suffering","start":186.76,"end":187.41},{"word":"depression.","start":187.41,"end":188.06}]
    },
    {
      "orderIndex": 30,
      "startTime": 188.18,
      "endTime": 195.42,
      "text": "Professor Jacka found that the patients whose mental health improved were the same patients who had also improved their diet.",
      "translationVi": "Giáo sư Jacka phát hiện ra rằng những bệnh nhân có sức khỏe tinh thần được cải thiện cũng chính là những bệnh nhân đã nâng cao chất lượng chế độ ăn của mình.",
      "ipaUs": "/prəfˈesər ˈdʒækə fˈaʊnd ðˈæt ðə pˈeɪʃənts hˈuːz mˈentəl hˈelθ ˌɪmprˈuːvd wˈɜːr ðə sˈeɪm pˈeɪʃənts hˈuː hˈæd ˈɔːlsoʊ ˌɪmprˈuːvd ðˈer dˈaɪət/",
      "properNouns": [
        "Jacka"
      ],
      "keywords": [
        "mental health",
        "improved diet"
      ],
      "explanationAi": "Phát hiện cốt lõi: sức khỏe tinh thần cải thiện đồng hành mật thiết với việc nâng cấp chất lượng dinh dưỡng bữa ăn.",
      "tokenCount": 20,
      "wordTimings": [{"word":"Professor","start":188.18,"end":188.77},{"word":"Jacka","start":188.77,"end":189.13},{"word":"found","start":189.13,"end":189.49},{"word":"that","start":189.49,"end":189.77},{"word":"the","start":189.77,"end":189.99},{"word":"patients","start":189.99,"end":190.56},{"word":"whose","start":190.56,"end":190.93},{"word":"mental","start":190.93,"end":191.38},{"word":"health","start":191.38,"end":191.83},{"word":"improved","start":191.83,"end":192.43},{"word":"were","start":192.43,"end":192.73},{"word":"the","start":192.73,"end":192.96},{"word":"same","start":192.96,"end":193.26},{"word":"patients","start":193.26,"end":193.86},{"word":"who","start":193.86,"end":194.08},{"word":"had","start":194.08,"end":194.26},{"word":"also","start":194.26,"end":194.49},{"word":"improved","start":194.49,"end":194.96},{"word":"their","start":194.96,"end":195.25},{"word":"diet.","start":195.25,"end":195.42}]
    },
    {
      "orderIndex": 31,
      "startTime": 195.54,
      "endTime": 199.91,
      "text": "But Professor Jacka’s ideas were not accepted by everyone.",
      "translationVi": "Nhưng những ý tưởng của Giáo sư Jacka không phải ai cũng chấp nhận.",
      "ipaUs": "/bˈʌt prəfˈesər ˈdʒækə ˈes aɪdˈiːəz wˈɜːr nˈɑːt æksˈeptɪd bˈaɪ ˈevriwˌʌn/",
      "properNouns": [
        "Jacka"
      ],
      "keywords": [
        "ideas",
        "not accepted"
      ],
      "explanationAi": "Mệnh đề 'were not accepted by everyone' phản ánh định kiến ban đầu của giới y khoa truyền thống.",
      "tokenCount": 9,
      "wordTimings": [{"word":"But","start":195.54,"end":195.76},{"word":"Professor","start":195.76,"end":196.6},{"word":"Jacka’s","start":196.6,"end":197.25},{"word":"ideas","start":197.25,"end":197.71},{"word":"were","start":197.71,"end":198.08},{"word":"not","start":198.08,"end":198.36},{"word":"accepted","start":198.36,"end":199.07},{"word":"by","start":199.07,"end":199.25},{"word":"everyone.","start":199.25,"end":199.91}]
    },
    {
      "orderIndex": 32,
      "startTime": 200.03,
      "endTime": 208.74,
      "text": "Here, she explains to Jordan Dunbar, presenter of BBC World Service’s, The Food Chain, about the opposition her study faced from other doctors:",
      "translationVi": "Tại đây, bà giải thích với Jordan Dunbar, người dẫn chương trình The Food Chain của đài BBC World Service, về sự phản đối mà nghiên cứu của bà phải đối mặt từ các bác sĩ khác:",
      "ipaUs": "/hˈiːr ʃˈiː ɪksplˈeɪnz tˈuː ˈdʒɔːrdən ˈdʌnbɑːr prˈezəntər ˈʌv bˌiːbisˈiː wˈɜːrld sˈɜːrvəs ˈes ðə fˈuːd tʃˈeɪn əbˈaʊt ðə ˌɑːpəzˈɪʃən hˈɜːr stˈʌdi fˈeɪst frˈʌm ˈʌðər dˈɑːktərz/",
      "properNouns": [
        "Jordan Dunbar",
        "BBC World Service",
        "The Food Chain"
      ],
      "keywords": [
        "presenter",
        "opposition",
        "doctors"
      ],
      "explanationAi": "Dẫn dắt vào cuộc phỏng vấn trực tiếp giữa GS Jacka và nhà báo Jordan Dunbar đài BBC.",
      "tokenCount": 23,
      "wordTimings": [{"word":"Here,","start":200.03,"end":200.32},{"word":"she","start":200.32,"end":200.59},{"word":"explains","start":200.59,"end":201.3},{"word":"to","start":201.3,"end":201.48},{"word":"Jordan","start":201.48,"end":201.88},{"word":"Dunbar,","start":201.88,"end":202.27},{"word":"presenter","start":202.27,"end":202.87},{"word":"of","start":202.87,"end":203},{"word":"BBC","start":203,"end":203.2},{"word":"World","start":203.2,"end":203.53},{"word":"Service’s,","start":203.53,"end":204.12},{"word":"The","start":204.12,"end":204.39},{"word":"Food","start":204.39,"end":204.75},{"word":"Chain,","start":204.75,"end":205.19},{"word":"about","start":205.19,"end":205.64},{"word":"the","start":205.64,"end":205.91},{"word":"opposition","start":205.91,"end":206.8},{"word":"her","start":206.8,"end":207.07},{"word":"study","start":207.07,"end":207.52},{"word":"faced","start":207.52,"end":207.83},{"word":"from","start":207.83,"end":208.07},{"word":"other","start":208.07,"end":208.37},{"word":"doctors:","start":208.37,"end":208.74}]
    },
    {
      "orderIndex": 33,
      "startTime": 208.86,
      "endTime": 218.81,
      "text": "So I proposed to do this for my PhD study, and everyone thought I was a bit bananas, you know, and there was quite a bit of, I guess, eye rolling maybe.",
      "translationVi": "Nên tôi đã đề xuất thực hiện đề tài này cho nghiên cứu tiến sĩ của mình, và mọi người đều nghĩ tôi hơi bị điên rồ, bạn biết đấy, và có lẽ đã có khá nhiều cái đảo mắt ngán ngẩm.",
      "ipaUs": "/sˈoʊ ˈaɪ prəpˈoʊzd tˈuː dˈuː ðˈɪs fˈɔːr mˈaɪ pˈiːˌeɪtʃdˈiː stˈʌdi ənd ˈevriwˌʌn θˈɔːt ˈaɪ wˈɑːz ə bˈɪt bəˈnænəz jˈuː nˈoʊ ənd ðˈer wˈɑːz kwˈaɪt ə bˈɪt ˈʌv ˈaɪ ɡˈes ˈaɪ rˈoʊlɪŋ mˈeɪbi/",
      "properNouns": [],
      "keywords": [
        "phd study",
        "bananas",
        "eye rolling"
      ],
      "explanationAi": "Tiếng lóng 'a bit bananas' (hơi khùng/điên rồ) và cử chỉ 'eye rolling' (đảo mắt chán chường) của giới học thuật.",
      "tokenCount": 32,
      "wordTimings": [{"word":"So","start":208.86,"end":209},{"word":"I","start":209,"end":209.2},{"word":"proposed","start":209.2,"end":209.99},{"word":"to","start":209.99,"end":210.19},{"word":"do","start":210.19,"end":210.39},{"word":"this","start":210.39,"end":210.78},{"word":"for","start":210.78,"end":211.08},{"word":"my","start":211.08,"end":211.28},{"word":"PhD","start":211.28,"end":211.58},{"word":"study,","start":211.58,"end":212.07},{"word":"and","start":212.07,"end":212.37},{"word":"everyone","start":212.37,"end":213.16},{"word":"thought","start":213.16,"end":213.66},{"word":"I","start":213.66,"end":213.8},{"word":"was","start":213.8,"end":214.01},{"word":"a","start":214.01,"end":214.15},{"word":"bit","start":214.15,"end":214.37},{"word":"bananas,","start":214.37,"end":214.86},{"word":"you","start":214.86,"end":215.08},{"word":"know,","start":215.08,"end":215.36},{"word":"and","start":215.36,"end":215.58},{"word":"there","start":215.58,"end":215.93},{"word":"was","start":215.93,"end":216.14},{"word":"quite","start":216.14,"end":216.5},{"word":"a","start":216.5,"end":216.64},{"word":"bit","start":216.64,"end":216.89},{"word":"of,","start":216.89,"end":217.05},{"word":"I","start":217.05,"end":217.22},{"word":"guess,","start":217.22,"end":217.63},{"word":"eye","start":217.63,"end":217.88},{"word":"rolling","start":217.88,"end":218.46},{"word":"maybe.","start":218.46,"end":218.81}]
    },
    {
      "orderIndex": 34,
      "startTime": 218.93,
      "endTime": 225.58,
      "text": "I'm not surprised by that because the discipline of psychiatry was very medication and brain focused.",
      "translationVi": "Tôi không ngạc nhiên trước điều đó vì chuyên ngành tâm thần học khi ấy tập trung rất nặng vào thuốc men và não bộ.",
      "ipaUs": "/aɪm nˈɑːt sərprˈaɪzd bˈaɪ ðˈæt bɪkˈɔːz ðə dˈɪsəplən ˈʌv saɪkˈaɪətri wˈɑːz vˈeri mˌedəkˈeɪʃən ənd brˈeɪn fˈoʊkəst/",
      "properNouns": [],
      "keywords": [
        "psychiatry",
        "medication",
        "brain focused"
      ],
      "explanationAi": "Lý do: chuyên ngành tâm thần học trước đây chỉ thuần túy tập trung vào thuốc biệt dược ('medication') và não bộ.",
      "tokenCount": 16,
      "wordTimings": [{"word":"I'm","start":218.93,"end":219.12},{"word":"not","start":219.12,"end":219.36},{"word":"surprised","start":219.36,"end":220.11},{"word":"by","start":220.11,"end":220.27},{"word":"that","start":220.27,"end":220.6},{"word":"because","start":220.6,"end":221.06},{"word":"the","start":221.06,"end":221.25},{"word":"discipline","start":221.25,"end":221.9},{"word":"of","start":221.9,"end":222.03},{"word":"psychiatry","start":222.03,"end":222.68},{"word":"was","start":222.68,"end":222.96},{"word":"very","start":222.96,"end":223.33},{"word":"medication","start":223.33,"end":224.25},{"word":"and","start":224.25,"end":224.53},{"word":"brain","start":224.53,"end":224.99},{"word":"focused.","start":224.99,"end":225.58}]
    },
    {
      "orderIndex": 35,
      "startTime": 225.7,
      "endTime": 229.1,
      "text": "What did people say in the field? Were they sceptical?",
      "translationVi": "Những người trong ngành đã nói gì? Họ có hoài nghi không?",
      "ipaUs": "/wˈʌt dˈɪd pˈiːpəl sˈeɪ ɪn ðə fˈiːld wˈɜːr ðˈeɪ ˈskeptɪkəl/",
      "properNouns": [],
      "keywords": [
        "sceptical"
      ],
      "explanationAi": "Jordan Dunbar đặt câu hỏi chất vấn về phản ứng hoài nghi ('sceptical') của các đồng nghiệp trong ngành.",
      "tokenCount": 10,
      "wordTimings": [{"word":"What","start":225.7,"end":226.01},{"word":"did","start":226.01,"end":226.29},{"word":"people","start":226.29,"end":226.84},{"word":"say","start":226.84,"end":227.12},{"word":"in","start":227.12,"end":227.27},{"word":"the","start":227.27,"end":227.5},{"word":"field?","start":227.5,"end":227.88},{"word":"Were","start":227.88,"end":228.18},{"word":"they","start":228.18,"end":228.48},{"word":"sceptical?","start":228.48,"end":229.1}]
    },
    {
      "orderIndex": 36,
      "startTime": 229.22,
      "endTime": 233.2,
      "text": "Oh, hugely sceptical and sometimes very patronising.",
      "translationVi": "Ồ, cực kỳ hoài nghi và đôi khi rất trịch thượng kẻ cả.",
      "ipaUs": "/ˈoʊ hjˈuːdʒli ˈskeptɪkəl ənd səmtˈaɪmz vˈeri ˈpeɪtrənaɪzɪŋ/",
      "properNouns": [],
      "keywords": [
        "hugely sceptical",
        "patronising"
      ],
      "explanationAi": "Tính từ mạnh 'hugely sceptical' (vô cùng hoài nghi) và 'patronising' (thái độ kẻ cả, trịch thượng coi thường).",
      "tokenCount": 7,
      "wordTimings": [{"word":"Oh,","start":229.22,"end":229.31},{"word":"hugely","start":229.31,"end":229.76},{"word":"sceptical","start":229.76,"end":230.44},{"word":"and","start":230.44,"end":230.75},{"word":"sometimes","start":230.75,"end":231.69},{"word":"very","start":231.69,"end":232.11},{"word":"patronising.","start":232.11,"end":233.2}]
    },
    {
      "orderIndex": 37,
      "startTime": 233.32,
      "endTime": 244.46,
      "text": "But this again comes from the fact that general practitioners, psychiatrists, medical specialists get almost no nutrition training through all those years of study.",
      "translationVi": "Nhưng điều này một lần nữa bắt nguồn từ thực tế là các bác sĩ đa khoa, bác sĩ tâm thần, các chuyên gia y tế hầu như không được đào tạo về dinh dưỡng trong suốt ngần ấy năm học tập.",
      "ipaUs": "/bˈʌt ðˈɪs əɡˈen kˈʌmz frˈʌm ðə fˈækt ðˈæt dʒˈenərəl præktˈɪʃənərz səkˈaɪətrəsts mˈedəkəl spˈeʃələsts ɡˈet ˈɔːlmˌoʊst nˈoʊ nutrˈɪʃən trˈeɪnɪŋ θrˈuː ˈɔːl ðˈoʊz jˈɪrz ˈʌv stˈʌdi/",
      "properNouns": [],
      "keywords": [
        "general practitioners",
        "psychiatrists",
        "nutrition training"
      ],
      "explanationAi": "Chỉ ra lỗ hổng giáo dục y khoa: bác sĩ và chuyên gia tâm thần hầu như không được đào tạo về dinh dưỡng trong trường y.",
      "tokenCount": 24,
      "wordTimings": [{"word":"But","start":233.32,"end":233.57},{"word":"this","start":233.57,"end":233.99},{"word":"again","start":233.99,"end":234.51},{"word":"comes","start":234.51,"end":235.03},{"word":"from","start":235.03,"end":235.45},{"word":"the","start":235.45,"end":235.76},{"word":"fact","start":235.76,"end":236.05},{"word":"that","start":236.05,"end":236.34},{"word":"general","start":236.34,"end":236.84},{"word":"practitioners,","start":236.84,"end":237.77},{"word":"psychiatrists,","start":237.77,"end":238.71},{"word":"medical","start":238.71,"end":239.21},{"word":"specialists","start":239.21,"end":240},{"word":"get","start":240,"end":240.25},{"word":"almost","start":240.25,"end":240.74},{"word":"no","start":240.74,"end":240.9},{"word":"nutrition","start":240.9,"end":241.64},{"word":"training","start":241.64,"end":242.3},{"word":"through","start":242.3,"end":242.88},{"word":"all","start":242.88,"end":243.12},{"word":"those","start":243.12,"end":243.53},{"word":"years","start":243.53,"end":243.95},{"word":"of","start":243.95,"end":244.11},{"word":"study.","start":244.11,"end":244.46}]
    },
    {
      "orderIndex": 38,
      "startTime": 244.58,
      "endTime": 254.28,
      "text": "When Professor Jacka investigated the link between food and mood, her colleagues thought she was bananas – a slang word meaning silly or crazy.",
      "translationVi": "Khi Giáo sư Jacka điều tra mối liên hệ giữa thức ăn và tâm trạng, các đồng nghiệp nghĩ bà bị 'bananas' – một từ lóng có nghĩa là ngớ ngẩn hoặc điên rồ.",
      "ipaUs": "/wˈen prəfˈesər ˈdʒækə ˌɪnvˈestəɡˌeɪtəd ðə lˈɪŋk bɪtwˈiːn fˈuːd ənd mˈuːd hˈɜːr kˈɑːliɡz θˈɔːt ʃˈiː wˈɑːz bəˈnænəz ə slˈæŋ wˈɜːrd mˈiːnɪŋ sˈɪli ˈɔːr krˈeɪzi/",
      "properNouns": [
        "Jacka"
      ],
      "keywords": [
        "bananas",
        "slang",
        "silly",
        "crazy"
      ],
      "explanationAi": "Rob giải nghĩa từ lóng 'bananas' là cách nói bình dân chỉ sự ngớ ngẩn (silly) hoặc điên rồ (crazy).",
      "tokenCount": 23,
      "wordTimings": [{"word":"When","start":244.58,"end":244.81},{"word":"Professor","start":244.81,"end":245.47},{"word":"Jacka","start":245.47,"end":245.83},{"word":"investigated","start":245.83,"end":246.71},{"word":"the","start":246.71,"end":246.93},{"word":"link","start":246.93,"end":247.22},{"word":"between","start":247.22,"end":247.73},{"word":"food","start":247.73,"end":248.02},{"word":"and","start":248.02,"end":248.24},{"word":"mood,","start":248.24,"end":248.63},{"word":"her","start":248.63,"end":248.92},{"word":"colleagues","start":248.92,"end":249.88},{"word":"thought","start":249.88,"end":250.55},{"word":"she","start":250.55,"end":250.84},{"word":"was","start":250.84,"end":251.13},{"word":"bananas","start":251.13,"end":251.47},{"word":"–","start":251.47,"end":251.81},{"word":"a","start":251.81,"end":252},{"word":"slang","start":252,"end":252.48},{"word":"word","start":252.48,"end":252.8},{"word":"meaning","start":252.8,"end":253.37},{"word":"silly","start":253.37,"end":253.77},{"word":"or","start":253.77,"end":253.93},{"word":"crazy.","start":253.93,"end":254.28}]
    },
    {
      "orderIndex": 39,
      "startTime": 254.4,
      "endTime": 262.86,
      "text": "They rolled their eyes – a phrase which describes the gesture of turning your eyes upwards to express annoyance, boredom or disbelief.",
      "translationVi": "Họ đã đảo mắt – một cụm từ miêu tả hành động hướng mắt lên trên để thể hiện sự bực bội, buồn chán hoặc không tin tưởng.",
      "ipaUs": "/ðˈeɪ rˈoʊld ðˈer ˈaɪz ə frˈeɪz wˈɪtʃ dɪskrˈaɪbz ðə dʒˈestʃər ˈʌv tˈɜːrnɪŋ jˈɔːr ˈaɪz ˈʌpwərdz tˈuː ɪksprˈes ənˈɔɪəns bˈɔːrdəm ˈɔːr dˌɪsbɪlˈiːf/",
      "properNouns": [],
      "keywords": [
        "rolled their eyes",
        "annoyance",
        "disbelief"
      ],
      "explanationAi": "Giải thích hành động 'roll their eyes': đảo mắt lên trên biểu lộ sự bực mình, ngán ngẩm hoặc không tin tưởng.",
      "tokenCount": 21,
      "wordTimings": [{"word":"They","start":254.4,"end":254.66},{"word":"rolled","start":254.66,"end":255.15},{"word":"their","start":255.15,"end":255.55},{"word":"eyes","start":255.55,"end":255.71},{"word":"–","start":255.71,"end":255.87},{"word":"a","start":255.87,"end":256.04},{"word":"phrase","start":256.04,"end":256.52},{"word":"which","start":256.52,"end":256.91},{"word":"describes","start":256.91,"end":257.62},{"word":"the","start":257.62,"end":257.85},{"word":"gesture","start":257.85,"end":258.4},{"word":"of","start":258.4,"end":258.56},{"word":"turning","start":258.56,"end":259.11},{"word":"your","start":259.11,"end":259.42},{"word":"eyes","start":259.42,"end":259.73},{"word":"upwards","start":259.73,"end":260.28},{"word":"to","start":260.28,"end":260.44},{"word":"express","start":260.44,"end":260.95},{"word":"annoyance,","start":260.95,"end":261.61},{"word":"boredom","start":261.61,"end":262.12},{"word":"or","start":262.12,"end":262.26},{"word":"disbelief.","start":262.26,"end":262.86}]
    },
    {
      "orderIndex": 40,
      "startTime": 262.98,
      "endTime": 269.36,
      "text": "Other colleagues were patronising – they behaved towards her as if she were stupid or unimportant.",
      "translationVi": "Các đồng nghiệp khác thì trịch thượng – họ cư xử với bà như thể bà ngốc nghếch hoặc chẳng quan trọng gì.",
      "ipaUs": "/ˈʌðər kˈɑːliɡz wˈɜːr ˈpeɪtrənaɪzɪŋ ðˈeɪ bɪhˈeɪvd təwˈɔːrdz hˈɜːr ˈæz ˈɪf ʃˈiː wˈɜːr stˈuːpəd ˈɔːr ənɪmpˈɔːrtənt/",
      "properNouns": [],
      "keywords": [
        "patronising",
        "stupid",
        "unimportant"
      ],
      "explanationAi": "Định nghĩa từ vựng 'patronising': cư xử với người khác với vẻ bề trên trịch thượng như thể họ ngu ngốc.",
      "tokenCount": 15,
      "wordTimings": [{"word":"Other","start":262.98,"end":263.3},{"word":"colleagues","start":263.3,"end":264.05},{"word":"were","start":264.05,"end":264.35},{"word":"patronising","start":264.35,"end":264.77},{"word":"–","start":264.77,"end":265.18},{"word":"they","start":265.18,"end":265.48},{"word":"behaved","start":265.48,"end":266.01},{"word":"towards","start":266.01,"end":266.53},{"word":"her","start":266.53,"end":266.76},{"word":"as","start":266.76,"end":266.94},{"word":"if","start":266.94,"end":267.12},{"word":"she","start":267.12,"end":267.38},{"word":"were","start":267.38,"end":267.74},{"word":"stupid","start":267.74,"end":268.27},{"word":"or","start":268.27,"end":268.45},{"word":"unimportant.","start":268.45,"end":269.36}]
    },
    {
      "orderIndex": 41,
      "startTime": 269.48,
      "endTime": 278.41,
      "text": "Professor Jacka thinks this is because most doctors have little or no training about nutrition and the effect of food on mental health.",
      "translationVi": "Giáo sư Jacka cho rằng điều này là do hầu hết các bác sĩ được đào tạo rất ít hoặc không hề được đào tạo về dinh dưỡng và tác động của thực phẩm đối với sức khỏe tinh thần.",
      "ipaUs": "/prəfˈesər ˈdʒækə θˈɪŋks ðˈɪs ˈɪz bɪkˈɔːz mˈoʊst dˈɑːktərz hˈæv lˈɪtəl ˈɔːr nˈoʊ trˈeɪnɪŋ əbˈaʊt nutrˈɪʃən ənd ðə ɪfˈekt ˈʌv fˈuːd ˈɑːn mˈentəl hˈelθ/",
      "properNouns": [
        "Jacka"
      ],
      "keywords": [
        "doctors",
        "training",
        "nutrition"
      ],
      "explanationAi": "Nhắc lại nguyên nhân cốt lõi khiến các bác sĩ thiếu am hiểu về tác động của thức ăn lên sức khỏe tâm thần.",
      "tokenCount": 23,
      "wordTimings": [{"word":"Professor","start":269.48,"end":270.22},{"word":"Jacka","start":270.22,"end":270.67},{"word":"thinks","start":270.67,"end":271.2},{"word":"this","start":271.2,"end":271.51},{"word":"is","start":271.51,"end":271.66},{"word":"because","start":271.66,"end":272.2},{"word":"most","start":272.2,"end":272.51},{"word":"doctors","start":272.51,"end":273.05},{"word":"have","start":273.05,"end":273.35},{"word":"little","start":273.35,"end":273.81},{"word":"or","start":273.81,"end":273.97},{"word":"no","start":273.97,"end":274.12},{"word":"training","start":274.12,"end":274.74},{"word":"about","start":274.74,"end":275.12},{"word":"nutrition","start":275.12,"end":275.86},{"word":"and","start":275.86,"end":276.1},{"word":"the","start":276.1,"end":276.35},{"word":"effect","start":276.35,"end":276.84},{"word":"of","start":276.84,"end":277},{"word":"food","start":277,"end":277.33},{"word":"on","start":277.33,"end":277.49},{"word":"mental","start":277.49,"end":277.98},{"word":"health.","start":277.98,"end":278.41}]
    },
    {
      "orderIndex": 42,
      "startTime": 278.53,
      "endTime": 289.5,
      "text": "But her ground-breaking research, named ‘The Smile Trial’, has been successfully repeated elsewhere, clearly showing the link between eating well and feeling good.",
      "translationVi": "Nhưng nghiên cứu mang tính đột phá của bà, mang tên 'The Smile Trial', đã được lặp lại thành công ở nhiều nơi khác, chứng minh rõ ràng mối liên kết giữa việc ăn uống tốt và cảm thấy vui khỏe.",
      "ipaUs": "/bˈʌt hˈɜːr ɡrˈaʊnd brˈeɪkɪŋ risˈɜːrtʃ nˈeɪmd ðə smˈaɪl trˈaɪəl hˈæz bˈɪn səksˈesfəli rɪpˈiːtɪd ˈelswˌer klˈɪrli ʃˈoʊɪŋ ðə lˈɪŋk bɪtwˈiːn ˈiːtɪŋ wˈel ənd fˈiːlɪŋ ɡˈʊd/",
      "properNouns": [
        "The Smile Trial"
      ],
      "keywords": [
        "ground-breaking",
        "The Smile Trial",
        "eating well"
      ],
      "explanationAi": "Thử nghiệm lâm sàng bước ngoặt mang tên 'The Smile Trial' đã chứng minh thuyết phục: ăn ngon giúp tâm trạng sảng khoái.",
      "tokenCount": 23,
      "wordTimings": [{"word":"But","start":278.53,"end":278.71},{"word":"her","start":278.71,"end":278.96},{"word":"ground-breaking","start":278.96,"end":280.37},{"word":"research,","start":280.37,"end":281.17},{"word":"named","start":281.17,"end":281.67},{"word":"‘The","start":281.67,"end":281.97},{"word":"Smile","start":281.97,"end":282.48},{"word":"Trial’,","start":282.48,"end":282.98},{"word":"has","start":282.98,"end":283.28},{"word":"been","start":283.28,"end":283.68},{"word":"successfully","start":283.68,"end":284.49},{"word":"repeated","start":284.49,"end":285.02},{"word":"elsewhere,","start":285.02,"end":285.63},{"word":"clearly","start":285.63,"end":286.1},{"word":"showing","start":286.1,"end":286.57},{"word":"the","start":286.57,"end":286.77},{"word":"link","start":286.77,"end":287.04},{"word":"between","start":287.04,"end":287.61},{"word":"eating","start":287.61,"end":288.1},{"word":"well","start":288.1,"end":288.42},{"word":"and","start":288.42,"end":288.67},{"word":"feeling","start":288.67,"end":289.24},{"word":"good.","start":289.24,"end":289.5}]
    },
    {
      "orderIndex": 43,
      "startTime": 289.62,
      "endTime": 297.46,
      "text": "So, the next time you’re feeling down and your brain is calling out for a donut, you might be better eating an apple instead!",
      "translationVi": "Vì thế, lần tới khi bạn cảm thấy chán nản và bộ não réo gọi một chiếc bánh donut, bạn có lẽ nên ăn một quả táo thay thế thì tốt hơn!",
      "ipaUs": "/sˈoʊ ðə nˈekst tˈaɪm jˈuː rˈeɪ fˈiːlɪŋ dˈaʊn ənd jˈɔːr brˈeɪn ˈɪz kˈɔːlɪŋ ˈaʊt fˈɔːr ə dˈoʊnˌʌt jˈuː mˈaɪt bˈiː bˈetər ˈiːtɪŋ ˈæn ˈæpəl ˌɪnstˈed/",
      "properNouns": [],
      "keywords": [
        "feeling down",
        "donut",
        "apple"
      ],
      "explanationAi": "Lời khuyên dí dỏm: khi buồn chán não thèm donut nhiều đường, hãy thay thế bằng một quả táo tươi mát bổ dưỡng.",
      "tokenCount": 24,
      "wordTimings": [{"word":"So,","start":289.62,"end":289.7},{"word":"the","start":289.7,"end":289.9},{"word":"next","start":289.9,"end":290.18},{"word":"time","start":290.18,"end":290.46},{"word":"you’re","start":290.46,"end":290.87},{"word":"feeling","start":290.87,"end":291.36},{"word":"down","start":291.36,"end":291.63},{"word":"and","start":291.63,"end":291.84},{"word":"your","start":291.84,"end":292.11},{"word":"brain","start":292.11,"end":292.46},{"word":"is","start":292.46,"end":292.6},{"word":"calling","start":292.6,"end":293.08},{"word":"out","start":293.08,"end":293.35},{"word":"for","start":293.35,"end":293.62},{"word":"a","start":293.62,"end":293.81},{"word":"donut,","start":293.81,"end":294.26},{"word":"you","start":294.26,"end":294.53},{"word":"might","start":294.53,"end":294.98},{"word":"be","start":294.98,"end":295.16},{"word":"better","start":295.16,"end":295.71},{"word":"eating","start":295.71,"end":296.25},{"word":"an","start":296.25,"end":296.43},{"word":"apple","start":296.43,"end":296.89},{"word":"instead!","start":296.89,"end":297.46}]
    },
    {
      "orderIndex": 44,
      "startTime": 297.58,
      "endTime": 302.1,
      "text": "And speaking of brains, Sam, it’s time to reveal the answer to my question.",
      "translationVi": "Và nhắc đến não bộ, Sam này, đã đến lúc tiết lộ câu trả lời cho câu hỏi của tôi rồi.",
      "ipaUs": "/ənd spˈiːkɪŋ ˈʌv brˈeɪnz sæm ˈɪt ˈes tˈaɪm tˈuː rɪvˈiːl ðə ˈænsər tˈuː mˈaɪ kwˈestʃən/",
      "properNouns": [
        "Sam"
      ],
      "keywords": [
        "brains",
        "reveal the answer"
      ],
      "explanationAi": "Rob khéo léo kết nối từ ẩn dụ bộ não để quay lại công bố đáp án cho câu hỏi đố đầu chương trình.",
      "tokenCount": 14,
      "wordTimings": [{"word":"And","start":297.58,"end":297.75},{"word":"speaking","start":297.75,"end":298.37},{"word":"of","start":298.37,"end":298.53},{"word":"brains,","start":298.53,"end":298.99},{"word":"Sam,","start":298.99,"end":299.23},{"word":"it’s","start":299.23,"end":299.54},{"word":"time","start":299.54,"end":299.85},{"word":"to","start":299.85,"end":300},{"word":"reveal","start":300,"end":300.44},{"word":"the","start":300.44,"end":300.65},{"word":"answer","start":300.65,"end":301.09},{"word":"to","start":301.09,"end":301.23},{"word":"my","start":301.23,"end":301.38},{"word":"question.","start":301.38,"end":302.1}]
    },
    {
      "orderIndex": 45,
      "startTime": 302.62,
      "endTime": 307.52,
      "text": "Yes, you asked me how much of the body’s energy is used up by the brain.",
      "translationVi": "Vâng, anh đã hỏi tôi bao nhiêu phần trăm năng lượng cơ thể được não bộ tiêu thụ.",
      "ipaUs": "/jˈes jˈuː ˈæskt mˈiː hˈaʊ mˈʌtʃ ˈʌv ðə bˈɑːdi ˈes ˈenərdʒi ˈɪz jˈuːzd ˈʌp bˈaɪ ðə brˈeɪn/",
      "properNouns": [],
      "keywords": [
        "energy",
        "used up"
      ],
      "explanationAi": "Sam nhắc lại câu hỏi về lượng năng lượng cơ thể mà não bộ tiêu thụ.",
      "tokenCount": 16,
      "wordTimings": [{"word":"Yes,","start":302.62,"end":302.97},{"word":"you","start":302.97,"end":303.22},{"word":"asked","start":303.22,"end":303.64},{"word":"me","start":303.64,"end":303.8},{"word":"how","start":303.8,"end":304.05},{"word":"much","start":304.05,"end":304.39},{"word":"of","start":304.39,"end":304.55},{"word":"the","start":304.55,"end":304.8},{"word":"body’s","start":304.8,"end":305.3},{"word":"energy","start":305.3,"end":305.8},{"word":"is","start":305.8,"end":306},{"word":"used","start":306,"end":306.39},{"word":"up","start":306.39,"end":306.59},{"word":"by","start":306.59,"end":306.79},{"word":"the","start":306.79,"end":307.08},{"word":"brain.","start":307.08,"end":307.52}]
    },
    {
      "orderIndex": 46,
      "startTime": 307.64,
      "endTime": 310.18,
      "text": "And I guessed it was ten percent…",
      "translationVi": "Và tôi đã đoán là mười phần trăm...",
      "ipaUs": "/ənd ˈaɪ ɡˈest ˈɪt wˈɑːz tˈen pərsˈent/",
      "properNouns": [],
      "keywords": [
        "guessed",
        "ten percent"
      ],
      "explanationAi": "Sam nhắc lại phỏng đoán 10% của mình ở đầu giờ.",
      "tokenCount": 7,
      "wordTimings": [{"word":"And","start":307.64,"end":307.87},{"word":"I","start":307.87,"end":308.07},{"word":"guessed","start":308.07,"end":308.76},{"word":"it","start":308.76,"end":308.96},{"word":"was","start":308.96,"end":309.25},{"word":"ten","start":309.25,"end":309.55},{"word":"percent…","start":309.55,"end":310.18}]
    },
    {
      "orderIndex": 47,
      "startTime": 310.3,
      "endTime": 312.39,
      "text": "Well, I’m afraid you are wrong.",
      "translationVi": "Chà, tôi e là bạn đoán sai rồi.",
      "ipaUs": "/wˈel ˈaɪ ˈem əfrˈeɪd jˈuː ˈɑːr rˈɔːŋ/",
      "properNouns": [],
      "keywords": [
        "afraid",
        "wrong"
      ],
      "explanationAi": "Cách nói lịch sự của Rob khi thông báo đối phương đoán sai: 'Well, I'm afraid you are wrong'.",
      "tokenCount": 6,
      "wordTimings": [{"word":"Well,","start":310.3,"end":310.61},{"word":"I’m","start":310.61,"end":310.89},{"word":"afraid","start":310.89,"end":311.44},{"word":"you","start":311.44,"end":311.72},{"word":"are","start":311.72,"end":311.99},{"word":"wrong.","start":311.99,"end":312.39}]
    },
    {
      "orderIndex": 48,
      "startTime": 312.51,
      "endTime": 320.38,
      "text": "In fact, around 20 percent of the body’s energy goes to feeding the brain, even though it only makes up two percent of our total body weight.",
      "translationVi": "Trên thực tế, khoảng 20 phần trăm năng lượng cơ thể được dùng để nuôi não bộ, mặc dù nó chỉ chiếm hai phần trăm tổng trọng lượng cơ thể chúng ta.",
      "ipaUs": "/ɪn fˈækt ərˈaʊnd ˈtwɛnti pərsˈent ˈʌv ðə bˈɑːdi ˈes ˈenərdʒi ɡˈoʊz tˈuː fˈiːdɪŋ ðə brˈeɪn ˈiːvɪn ðˈoʊ ˈɪt ˈoʊnli mˈeɪks ˈʌp tˈuː pərsˈent ˈʌv ˈaʊər tˈoʊtəl bˈɑːdi wˈeɪt/",
      "properNouns": [],
      "keywords": [
        "twenty percent",
        "feeding the brain",
        "body weight"
      ],
      "explanationAi": "Số liệu khoa học ấn tượng: não chỉ nặng 2% khối lượng nhưng tiêu tốn tới 20% tổng năng lượng toàn cơ thể.",
      "tokenCount": 27,
      "wordTimings": [{"word":"In","start":312.51,"end":312.64},{"word":"fact,","start":312.64,"end":313.01},{"word":"around","start":313.01,"end":313.56},{"word":"20","start":313.56,"end":313.7},{"word":"percent","start":313.7,"end":314.18},{"word":"of","start":314.18,"end":314.32},{"word":"the","start":314.32,"end":314.52},{"word":"body’s","start":314.52,"end":314.94},{"word":"energy","start":314.94,"end":315.35},{"word":"goes","start":315.35,"end":315.63},{"word":"to","start":315.63,"end":315.77},{"word":"feeding","start":315.77,"end":316.25},{"word":"the","start":316.25,"end":316.46},{"word":"brain,","start":316.46,"end":316.8},{"word":"even","start":316.8,"end":317.07},{"word":"though","start":317.07,"end":317.48},{"word":"it","start":317.48,"end":317.62},{"word":"only","start":317.62,"end":317.89},{"word":"makes","start":317.89,"end":318.23},{"word":"up","start":318.23,"end":318.37},{"word":"two","start":318.37,"end":318.57},{"word":"percent","start":318.57,"end":319.05},{"word":"of","start":319.05,"end":319.18},{"word":"our","start":319.18,"end":319.39},{"word":"total","start":319.39,"end":319.73},{"word":"body","start":319.73,"end":320},{"word":"weight.","start":320,"end":320.38}]
    },
    {
      "orderIndex": 49,
      "startTime": 320.5,
      "endTime": 330.66,
      "text": "OK, let’s recap the vocabulary we’ve learned from our discussion about emotional eating - that's eating too much food because of how you feel, not because you’re hungry.",
      "translationVi": "Được rồi, hãy cùng điểm lại các từ vựng chúng ta đã học từ cuộc thảo luận về 'emotional eating' - đó là việc ăn quá nhiều thức ăn vì cảm xúc của bạn, chứ không phải vì bạn đang đói.",
      "ipaUs": "/ˈoʊkˈeɪ lˈet ˈes rˈiːkˌæp ðə voʊkˈæbjəlˌeri wˈiː vˈiː lˈɜːrnd frˈʌm ˈaʊər dɪskˈʌʃən əbˈaʊt ɪmˈoʊʃənəl ˈiːtɪŋ ðæts ˈiːtɪŋ tˈuː mˈʌtʃ fˈuːd bɪkˈɔːz ˈʌv hˈaʊ jˈuː fˈiːl nˈɑːt bɪkˈɔːz jˈuː rˈeɪ hˈʌŋɡri/",
      "properNouns": [],
      "keywords": [
        "recap",
        "vocabulary",
        "emotional eating"
      ],
      "explanationAi": "Bắt đầu phần tổng kết từ vựng (recap vocabulary), củng cố lại khái niệm 'emotional eating'.",
      "tokenCount": 27,
      "wordTimings": [{"word":"OK,","start":320.5,"end":320.58},{"word":"let’s","start":320.58,"end":320.95},{"word":"recap","start":320.95,"end":321.31},{"word":"the","start":321.31,"end":321.53},{"word":"vocabulary","start":321.53,"end":322.26},{"word":"we’ve","start":322.26,"end":322.62},{"word":"learned","start":322.62,"end":323.13},{"word":"from","start":323.13,"end":323.42},{"word":"our","start":323.42,"end":323.64},{"word":"discussion","start":323.64,"end":324.43},{"word":"about","start":324.43,"end":324.83},{"word":"emotional","start":324.83,"end":325.54},{"word":"eating","start":325.54,"end":325.78},{"word":"-","start":325.78,"end":326.02},{"word":"that's","start":326.02,"end":326.49},{"word":"eating","start":326.49,"end":326.97},{"word":"too","start":326.97,"end":327.21},{"word":"much","start":327.21,"end":327.52},{"word":"food","start":327.52,"end":327.84},{"word":"because","start":327.84,"end":328.33},{"word":"of","start":328.33,"end":328.47},{"word":"how","start":328.47,"end":328.68},{"word":"you","start":328.68,"end":328.89},{"word":"feel,","start":328.89,"end":329.18},{"word":"not","start":329.18,"end":329.39},{"word":"because","start":329.39,"end":329.88},{"word":"you’re","start":329.88,"end":330.3},{"word":"hungry.","start":330.3,"end":330.66}]
    },
    {
      "orderIndex": 50,
      "startTime": 330.78,
      "endTime": 333.7,
      "text": "Appetite is the desire to eat food.",
      "translationVi": "'Appetite' là sự thèm ăn, cảm giác ham muốn ăn thức ăn.",
      "ipaUs": "/ˈæpətˌaɪt ˈɪz ðə dɪzˈaɪər tˈuː ˈiːt fˈuːd/",
      "properNouns": [],
      "keywords": [
        "appetite",
        "desire to eat"
      ],
      "explanationAi": "Định nghĩa chuẩn xác từ vựng 'appetite': lòng ham muốn hoặc cảm giác thèm ăn thức ăn.",
      "tokenCount": 7,
      "wordTimings": [{"word":"Appetite","start":330.78,"end":331.59},{"word":"is","start":331.59,"end":331.81},{"word":"the","start":331.81,"end":332.13},{"word":"desire","start":332.13,"end":332.78},{"word":"to","start":332.78,"end":333},{"word":"eat","start":333,"end":333.33},{"word":"food.","start":333.33,"end":333.7}]
    },
    {
      "orderIndex": 51,
      "startTime": 333.82,
      "endTime": 338.93,
      "text": "If you grab and go, you take something quickly because you don’t have much time.",
      "translationVi": "Nếu bạn 'grab and go', bạn lấy thứ gì đó thật nhanh vì bạn không có nhiều thời gian.",
      "ipaUs": "/ˈɪf jˈuː ɡrˈæb ənd ɡˈoʊ jˈuː tˈeɪk sˈʌmθɪŋ kwˈɪkli bɪkˈɔːz jˈuː dˈɑːn tˈiː hˈæv mˈʌtʃ tˈaɪm/",
      "properNouns": [],
      "keywords": [
        "grab and go",
        "quickly"
      ],
      "explanationAi": "Tổng kết thành ngữ 'grab and go': lấy đồ ăn nhanh mang đi vì quỹ thời gian eo hẹp.",
      "tokenCount": 15,
      "wordTimings": [{"word":"If","start":333.82,"end":333.92},{"word":"you","start":333.92,"end":334.17},{"word":"grab","start":334.17,"end":334.49},{"word":"and","start":334.49,"end":334.73},{"word":"go,","start":334.73,"end":334.9},{"word":"you","start":334.9,"end":335.14},{"word":"take","start":335.14,"end":335.46},{"word":"something","start":335.46,"end":336.19},{"word":"quickly","start":336.19,"end":336.76},{"word":"because","start":336.76,"end":337.34},{"word":"you","start":337.34,"end":337.58},{"word":"don’t","start":337.58,"end":338},{"word":"have","start":338,"end":338.33},{"word":"much","start":338.33,"end":338.66},{"word":"time.","start":338.66,"end":338.93}]
    },
    {
      "orderIndex": 52,
      "startTime": 339.05,
      "endTime": 343.07,
      "text": "Calling someone bananas is slang for silly or crazy.",
      "translationVi": "Gọi ai đó là 'bananas' là tiếng lóng chỉ sự ngớ ngẩn hoặc điên rồ.",
      "ipaUs": "/kˈɔːlɪŋ sˈʌmwˌʌn bəˈnænəz ˈɪz slˈæŋ fˈɔːr sˈɪli ˈɔːr krˈeɪzi/",
      "properNouns": [],
      "keywords": [
        "bananas",
        "silly",
        "crazy"
      ],
      "explanationAi": "Tổng kết từ lóng 'bananas': ngớ ngẩn hoặc điên rồ.",
      "tokenCount": 9,
      "wordTimings": [{"word":"Calling","start":339.05,"end":339.56},{"word":"someone","start":339.56,"end":340.14},{"word":"bananas","start":340.14,"end":340.72},{"word":"is","start":340.72,"end":340.88},{"word":"slang","start":340.88,"end":341.44},{"word":"for","start":341.44,"end":341.78},{"word":"silly","start":341.78,"end":342.34},{"word":"or","start":342.34,"end":342.57},{"word":"crazy.","start":342.57,"end":343.07}]
    },
    {
      "orderIndex": 53,
      "startTime": 343.19,
      "endTime": 351.38,
      "text": "If you roll your eyes, you move your eyes upwards to show you feel annoyed, bored or don’t believe what someone is telling you.",
      "translationVi": "Nếu bạn 'roll your eyes', bạn đảo mắt lên trên để biểu thị rằng bạn cảm thấy khó chịu, buồn tẻ hoặc không tin điều ai đó đang nói với bạn.",
      "ipaUs": "/ˈɪf jˈuː rˈoʊl jˈɔːr ˈaɪz jˈuː mˈuːv jˈɔːr ˈaɪz ˈʌpwərdz tˈuː ʃˈoʊ jˈuː fˈiːl ənˈɔɪd bˈɔːrd ˈɔːr dˈɑːn tˈiː bɪlˈiːv wˈʌt sˈʌmwˌʌn ˈɪz tˈelɪŋ jˈuː/",
      "properNouns": [],
      "keywords": [
        "roll your eyes",
        "annoyed",
        "bored"
      ],
      "explanationAi": "Tổng kết cụm hành vi 'roll your eyes': đảo mắt lên biểu lộ sự bực dọc, hoài nghi.",
      "tokenCount": 24,
      "wordTimings": [{"word":"If","start":343.19,"end":343.35},{"word":"you","start":343.35,"end":343.69},{"word":"roll","start":343.69,"end":344.14},{"word":"your","start":344.14,"end":344.59},{"word":"eyes,","start":344.59,"end":345.04},{"word":"you","start":345.04,"end":345.28},{"word":"move","start":345.28,"end":345.61},{"word":"your","start":345.61,"end":345.93},{"word":"eyes","start":345.93,"end":346.25},{"word":"upwards","start":346.25,"end":346.82},{"word":"to","start":346.82,"end":346.98},{"word":"show","start":346.98,"end":347.3},{"word":"you","start":347.3,"end":347.55},{"word":"feel","start":347.55,"end":347.87},{"word":"annoyed,","start":347.87,"end":348.43},{"word":"bored","start":348.43,"end":348.84},{"word":"or","start":348.84,"end":349},{"word":"don’t","start":349,"end":349.35},{"word":"believe","start":349.35,"end":349.84},{"word":"what","start":349.84,"end":350.12},{"word":"someone","start":350.12,"end":350.61},{"word":"is","start":350.61,"end":350.75},{"word":"telling","start":350.75,"end":351.23},{"word":"you.","start":351.23,"end":351.38}]
    },
    {
      "orderIndex": 54,
      "startTime": 351.5,
      "endTime": 359.18,
      "text": "And finally, if someone is patronising you, they speak or behave towards you as if you were stupid or unimportant.",
      "translationVi": "Và cuối cùng, nếu ai đó đang 'patronising' bạn, họ nói chuyện hoặc cư xử với bạn như thể bạn ngu ngốc hoặc chẳng quan trọng gì.",
      "ipaUs": "/ənd fˈaɪnəli ˈɪf sˈʌmwˌʌn ˈɪz ˈpeɪtrənaɪzɪŋ jˈuː ðˈeɪ spˈiːk ˈɔːr bɪhˈeɪv təwˈɔːrdz jˈuː ˈæz ˈɪf jˈuː wˈɜːr stˈuːpəd ˈɔːr ənɪmpˈɔːrtənt/",
      "properNouns": [],
      "keywords": [
        "patronising",
        "behave",
        "unimportant"
      ],
      "explanationAi": "Tổng kết tính từ 'patronising': nói chuyện hoặc hành xử kẻ cả xem thường người khác.",
      "tokenCount": 20,
      "wordTimings": [{"word":"And","start":351.5,"end":351.65},{"word":"finally,","start":351.65,"end":352.14},{"word":"if","start":352.14,"end":352.28},{"word":"someone","start":352.28,"end":352.87},{"word":"is","start":352.87,"end":353.04},{"word":"patronising","start":353.04,"end":353.96},{"word":"you,","start":353.96,"end":354.21},{"word":"they","start":354.21,"end":354.55},{"word":"speak","start":354.55,"end":354.97},{"word":"or","start":354.97,"end":355.14},{"word":"behave","start":355.14,"end":355.64},{"word":"towards","start":355.64,"end":356.23},{"word":"you","start":356.23,"end":356.48},{"word":"as","start":356.48,"end":356.65},{"word":"if","start":356.65,"end":356.82},{"word":"you","start":356.82,"end":357.08},{"word":"were","start":357.08,"end":357.42},{"word":"stupid","start":357.42,"end":357.93},{"word":"or","start":357.93,"end":358.1},{"word":"unimportant.","start":358.1,"end":359.18}]
    },
    {
      "orderIndex": 55,
      "startTime": 360.14,
      "endTime": 361.29,
      "text": "That's the end of our programme.",
      "translationVi": "Đó là phần kết thúc của chương trình chúng ta hôm nay.",
      "ipaUs": "/ðæts ðə ˈend ˈʌv ˈaʊər prˈoʊɡrˌæm/",
      "properNouns": [],
      "keywords": [
        "end of our programme"
      ],
      "explanationAi": "Lời báo hiệu kết thúc chương trình 6 Minute English thường lệ.",
      "tokenCount": 6,
      "wordTimings": [{"word":"That's","start":360.14,"end":360.5},{"word":"the","start":360.5,"end":360.62},{"word":"end","start":360.62,"end":360.75},{"word":"of","start":360.75,"end":360.84},{"word":"our","start":360.84,"end":360.97},{"word":"programme.","start":360.97,"end":361.29}]
    },
    {
      "orderIndex": 56,
      "startTime": 361.41,
      "endTime": 368.02,
      "text": "Don’t forget to join us again soon for more topical discussion and useful vocabulary here at 6 Minute English. Bye, everyone!",
      "translationVi": "Đừng quên sớm tham gia lại cùng chúng tôi để đón nhận thêm nhiều cuộc thảo luận thời sự và từ vựng hữu ích tại 6 Minute English nhé. Tạm biệt mọi người!",
      "ipaUs": "/dˈɑːn tˈiː fərɡˈet tˈuː dʒˈɔɪn ˈʌs əɡˈen sˈuːn fˈɔːr mˈɔːr tˈɑːpəkəl dɪskˈʌʃən ənd jˈuːsfəl voʊkˈæbjəlˌeri hˈiːr ˈæt sɪks mˈɪnət ˈɪŋɡlɪʃ bˈaɪ ˈevriwˌʌn/",
      "properNouns": [
        "BBC Learning English"
      ],
      "keywords": [
        "join us",
        "topical discussion",
        "useful vocabulary"
      ],
      "explanationAi": "Lời chào tạm biệt và hẹn gặp lại thính giả trong các chủ đề thời sự tiếp theo của Sam.",
      "tokenCount": 21,
      "wordTimings": [{"word":"Don’t","start":361.41,"end":361.56},{"word":"forget","start":361.56,"end":361.82},{"word":"to","start":361.82,"end":361.9},{"word":"join","start":361.9,"end":362.08},{"word":"us","start":362.08,"end":362.16},{"word":"again","start":362.16,"end":362.52},{"word":"soon","start":362.52,"end":362.81},{"word":"for","start":362.81,"end":363.03},{"word":"more","start":363.03,"end":363.32},{"word":"topical","start":363.32,"end":363.82},{"word":"discussion","start":363.82,"end":364.55},{"word":"and","start":364.55,"end":364.76},{"word":"useful","start":364.76,"end":365.2},{"word":"vocabulary","start":365.2,"end":365.92},{"word":"here","start":365.92,"end":366.19},{"word":"at","start":366.19,"end":366.33},{"word":"6","start":366.33,"end":366.46},{"word":"Minute","start":366.46,"end":366.87},{"word":"English.","start":366.87,"end":367.34},{"word":"Bye,","start":367.34,"end":367.54},{"word":"everyone!","start":367.54,"end":368.02}]
    },
    {
      "orderIndex": 57,
      "startTime": 368.14,
      "endTime": 368.74,
      "text": "Bye!",
      "translationVi": "Tạm biệt!",
      "ipaUs": "/bˈaɪ/",
      "properNouns": [],
      "keywords": [
        "bye"
      ],
      "explanationAi": "Lời chào tạm biệt dứt khoát kết thúc chương trình của Rob.",
      "tokenCount": 1,
      "wordTimings": [{"word":"Bye!","start":368.14,"end":368.74}]
    }
  ]
};
