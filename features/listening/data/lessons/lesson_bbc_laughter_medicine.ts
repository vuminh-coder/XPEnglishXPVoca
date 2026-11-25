import { MockVideoLesson, VideoQuizData } from "../types";

/**
 * Bilingual Contextual Reading Comprehension Quiz for BBC Learning English: What Makes Us Laugh? (Is Laughter the Best Medicine?)
 * Category: cat_bbc_6min (BBC 6 Minute English)
 * 8 CEFR-aligned contextual questions covering comedy psychology, social bonding, gelotology, and perseverance
 */
export const QUIZ_BBC_LAUGHTER_MEDICINE: VideoQuizData = {
  lessonId: "vid_bbc_laughter_medicine",
  lessonTitle: "BBC Learning English: What Makes Us Laugh? - 6 Minute English",
  totalQuestions: 8,
  xpReward: 40,
  questions: [
    {
        "id": "q_bbc_laughter_med_1",
        "question": "What punny joke does Neil tell Alice to open the programme?",
        "questionEn": "What punny joke does Neil tell Alice to open the programme?",
        "questionVi": "Neil đã kể câu chuyện đùa chơi chữ nào với Alice để mở đầu chương trình?",
        "options": [
            "What is the Mexican version of One Direction? Juan Direction!",
            "Why did the tomato blush? Because it saw the salad dressing!",
            "What's a rat's favourite game? Hide and squeak!",
            "Why do we never tell secrets on a farm? Because the potatoes have eyes!"
        ],
        "optionsEn": [
            "What is the Mexican version of One Direction? Juan Direction!",
            "Why did the tomato blush? Because it saw the salad dressing!",
            "What's a rat's favourite game? Hide and squeak!",
            "Why do we never tell secrets on a farm? Because the potatoes have eyes!"
        ],
        "optionsVi": [
            "Phiên bản Mexico của ban nhạc One Direction là gì? Juan Direction!",
            "Tại sao quả cà chua lại đỏ mặt? Vì nó thấy nước sốt xà lách!",
            "Trò chơi yêu thích của chuột là gì? Trốn và kêu chít chít!",
            "Tại sao đừng bao giờ nói bí mật ở nông trại? Vì củ khoai tây có mắt!"
        ],
        "correctAnswer": 0,
        "explanation": "In Segments 6 and 8, Neil asks: 'What is the Mexican version of One Direction? Juan Direction! Get it?' — playing on the Spanish name 'Juan' sounding like the English word 'One'.",
        "explanationEn": "In Segments 6 and 8, Neil asks: 'What is the Mexican version of One Direction? Juan Direction! Get it?' — playing on the Spanish name 'Juan' sounding like the English word 'One'.",
        "explanationVi": "Trong câu 6 và 8, Neil đố: 'Phiên bản Mexico của ban nhạc One Direction là gì? Juan Direction! Hiểu chưa hả?' — chơi chữ dựa trên tên riêng tiếng Tây Ban Nha 'Juan' phát âm gần giống từ 'One'.",
        "referenceSegmentIndex": 8,
        "targetedConcept": "Chơi chữ mở đầu (Pun: Juan Direction Joke)",
        "targetedConceptEn": "Pun: Juan Direction Joke",
        "targetedConceptVi": "Chơi chữ mở đầu"
    },
    {
        "id": "q_bbc_laughter_med_2",
        "question": "According to Neil, what physical and mental health benefits does laughter provide to our bodies?",
        "questionEn": "According to Neil, what physical and mental health benefits does laughter provide to our bodies?",
        "questionVi": "Theo lời Neil, tiếng cười mang lại những lợi ích thể chất và tinh thần nào cho cơ thể chúng ta?",
        "options": [
            "It is good for health, reduces stress, and releases feel-good hormones in the body",
            "It permanently cures chronic clinical insomnia without any medical therapy",
            "It doubles human lung capacity and triples metabolic speed instantly",
            "It completely replaces the biological necessity for daily physical exercise"
        ],
        "optionsEn": [
            "It is good for health, reduces stress, and releases feel-good hormones in the body",
            "It permanently cures chronic clinical insomnia without any medical therapy",
            "It doubles human lung capacity and triples metabolic speed instantly",
            "It completely replaces the biological necessity for daily physical exercise"
        ],
        "optionsVi": [
            "Nụ cười tốt cho sức khỏe, làm giảm căng thẳng và giải phóng các hormone tạo cảm giác hưng phấn trong cơ thể",
            "Nó chữa khỏi hoàn toàn chứng mất ngủ kinh niên mà không cần bất kỳ liệu pháp y tế nào",
            "Nó làm tăng gấp đôi dung tích phổi và tăng gấp ba tốc độ trao đổi chất ngay lập tức",
            "Nó thay thế hoàn toàn sự cần thiết sinh học của việc tập thể dục hàng ngày"
        ],
        "correctAnswer": 0,
        "explanation": "In Segment 18, Neil explains: 'It's good for our health, it reduces stress and releases feel-good hormones in the body.'",
        "explanationEn": "In Segment 18, Neil explains: 'It's good for our health, it reduces stress and releases feel-good hormones in the body.'",
        "explanationVi": "Trong câu 18, Neil giải thích: 'Nụ cười rất tốt cho sức khỏe, nó làm giảm căng thẳng và giải phóng các hormone tạo cảm giác hưng phấn trong cơ thể.'",
        "referenceSegmentIndex": 18,
        "targetedConcept": "Lợi ích sinh lý học của nụ cười (Physiological Benefits of Laughter)",
        "targetedConceptEn": "Physiological Benefits of Laughter",
        "targetedConceptVi": "Lợi ích sinh lý học của nụ cười"
    },
    {
        "id": "q_bbc_laughter_med_3",
        "question": "Which Greek-derived word specifically denotes the scientific study of laughter and its effects on the body?",
        "questionEn": "Which Greek-derived word specifically denotes the scientific study of laughter and its effects on the body?",
        "questionVi": "Từ gốc Hy Lạp nào biểu thị cụ thể ngành nghiên cứu khoa học về tiếng cười và các tác động của nó lên cơ thể?",
        "options": [
            "Gelotology (derived from the Greek word 'gelos' meaning laughter)",
            "Risology (from the Latin root risor)",
            "Comology (derived from the modern theatrical concept of comedy)",
            "Giggleology (informal colloquial slang)"
        ],
        "optionsEn": [
            "Gelotology (derived from the Greek word 'gelos' meaning laughter)",
            "Risology (from the Latin root risor)",
            "Comology (derived from the modern theatrical concept of comedy)",
            "Giggleology (informal colloquial slang)"
        ],
        "optionsVi": [
            "Gelotology (bắt nguồn từ từ tiếng Hy Lạp 'gelos' có nghĩa là tiếng cười)",
            "Risology (từ gốc Latin risor)",
            "Comology (bắt nguồn từ khái niệm sân khấu kịch nghệ hiện đại comedy)",
            "Giggleology (từ lóng thân mật không chính thức)"
        ],
        "correctAnswer": 0,
        "explanation": "In Segment 68, Alice reveals: 'It's actually b) gelotology – which comes from the Greek word, gelos, meaning laughter.'",
        "explanationEn": "In Segment 68, Alice reveals: 'It's actually b) gelotology – which comes from the Greek word, gelos, meaning laughter.'",
        "explanationVi": "Trong câu 68, Alice tiết lộ: 'Đáp án đúng thực ra là b) gelotology – bắt nguồn từ từ Hy Lạp gelos, có nghĩa là tiếng cười.'",
        "referenceSegmentIndex": 68,
        "targetedConcept": "Thuật ngữ khoa học Gelotology (Scientific Study of Laughter)",
        "targetedConceptEn": "Scientific Study of Laughter",
        "targetedConceptVi": "Thuật ngữ khoa học Gelotology"
    },
    {
        "id": "q_bbc_laughter_med_4",
        "question": "What have researchers discovered about the social nature and primary evolutionary purpose of laughter?",
        "questionEn": "What have researchers discovered about the social nature and primary evolutionary purpose of laughter?",
        "questionVi": "Các nhà nghiên cứu đã phát hiện ra điều gì về bản chất xã hội và mục đích tiến hóa chính của nụ cười?",
        "options": [
            "We rarely laugh alone because laughter helps humans bond with each other as a cohesive group",
            "Humans laugh primarily to intimidate predators and defend their physical territory",
            "Laughter is entirely an individual autonomic reflex with zero social implications",
            "People laugh more frequently in solitary isolation than in social gatherings"
        ],
        "optionsEn": [
            "We rarely laugh alone because laughter helps humans bond with each other as a cohesive group",
            "Humans laugh primarily to intimidate predators and defend their physical territory",
            "Laughter is entirely an individual autonomic reflex with zero social implications",
            "People laugh more frequently in solitary isolation than in social gatherings"
        ],
        "optionsVi": [
            "Chúng ta rất hiếm khi cười một mình bởi vì tiếng cười giúp con người gắn kết với nhau như một tập thể bền chặt",
            "Con người cười chủ yếu để đe dọa thú săn mồi và bảo vệ lãnh thổ vật lý của họ",
            "Tiếng cười hoàn toàn là một phản xạ tự động của cá nhân mà không mang ý nghĩa xã hội nào",
            "Con người cười thường xuyên hơn khi ở một mình cô độc so với khi tụ họp xã hội"
        ],
        "correctAnswer": 0,
        "explanation": "In Segments 28-29, Alice explains: '...the purpose of laughter is related to the way we bond with each other. And the more we laugh, the more we bond as a group.'",
        "explanationEn": "In Segments 28-29, Alice explains: '...the purpose of laughter is related to the way we bond with each other. And the more we laugh, the more we bond as a group.'",
        "explanationVi": "Trong câu 28-29, Alice giải thích: '...mục đích của tiếng cười có liên quan đến cách chúng ta gắn kết với nhau. Và chúng ta càng cười nhiều, chúng ta càng gắn bó khăng khít hơn như một tập thể.'",
        "referenceSegmentIndex": 28,
        "targetedConcept": "Chức năng gắn kết xã hội (Social Bonding Function of Laughter)",
        "targetedConceptEn": "Social Bonding Function of Laughter",
        "targetedConceptVi": "Chức năng gắn kết xã hội"
    },
    {
        "id": "q_bbc_laughter_med_5",
        "question": "According to comedian Steve Byrne, what essential advice should an aspiring comedian follow?",
        "questionEn": "According to comedian Steve Byrne, what essential advice should an aspiring comedian follow?",
        "questionVi": "Theo danh hài Steve Byrne, một diễn viên hài đầy hoài bão cần tuân theo lời khuyên thiết yếu nào?",
        "options": [
            "Write relentlessly and selfishly focus on what makes themselves laugh to find their unique voice",
            "Imitate famous senior comedians word-for-word until gaining audience popularity",
            "Rely exclusively on spontaneous stage improvisation without writing any scripts beforehand",
            "Hire ghostwriters to craft punchlines tailored strictly to commercial market trends"
        ],
        "optionsEn": [
            "Write relentlessly and selfishly focus on what makes themselves laugh to find their unique voice",
            "Imitate famous senior comedians word-for-word until gaining audience popularity",
            "Rely exclusively on spontaneous stage improvisation without writing any scripts beforehand",
            "Hire ghostwriters to craft punchlines tailored strictly to commercial market trends"
        ],
        "optionsVi": [
            "Viết kịch bản miệt mài và vị kỷ tập trung vào những điều khiến chính bản thân bật cười để tìm ra tiếng nói độc bản",
            "Bắt chước từng câu từng chữ các danh hài tiền bối nổi tiếng cho đến khi được khán giả yêu mến",
            "Chỉ dựa hoàn toàn vào sự ngẫu hứng tức thì trên sân khấu mà không cần viết kịch bản trước",
            "Thuê người viết thuê để sáng tác các câu chốt hài hước theo sát xu hướng thương mại"
        ],
        "correctAnswer": 0,
        "explanation": "In Segments 34-36, Steve Byrne advises: 'The one single thing an aspiring comedian should do is to write, write, write and talk about the things that make them laugh... Because that will get you closer to finding your voice.'",
        "explanationEn": "In Segments 34-36, Steve Byrne advises: 'The one single thing an aspiring comedian should do is to write, write, write and talk about the things that make them laugh... Because that will get you closer to finding your voice.'",
        "explanationVi": "Trong câu 34-36, Steve Byrne khuyên: 'Điều duy nhất mà một diễn viên hài đầy hoài bão nên làm là viết, viết, viết không ngừng và nói về những điều khiến chính bản thân họ bật cười... Bởi vì điều đó sẽ đưa bạn đến gần hơn với việc tìm ra tiếng nói riêng của mình.'",
        "referenceSegmentIndex": 34,
        "targetedConcept": "Lời khuyên sáng tác của Steve Byrne (Comedic Voice & Writing Practice)",
        "targetedConceptEn": "Comedic Voice & Writing Practice",
        "targetedConceptVi": "Lời khuyên sáng tác của Steve Byrne"
    },
    {
        "id": "q_bbc_laughter_med_6",
        "question": "What observational comedy joke does Steve Byrne tell regarding turning 40 years old?",
        "questionEn": "What observational comedy joke does Steve Byrne tell regarding turning 40 years old?",
        "questionVi": "Steve Byrne đã kể câu chuyện hài quan sát nào liên quan đến cột mốc bước sang tuổi 40?",
        "options": [
            "People start praising you with 'You look good for 40', which you never hear at young ages like 19",
            "Doctors prescribe magical youth potions the moment a person reaches 40 years of age",
            "Stand-up comedians are automatically forced into permanent retirement at age 40",
            "People at 40 universally lose the neurological capacity to experience genuine amusement"
        ],
        "optionsEn": [
            "People start praising you with 'You look good for 40', which you never hear at young ages like 19",
            "Doctors prescribe magical youth potions the moment a person reaches 40 years of age",
            "Stand-up comedians are automatically forced into permanent retirement at age 40",
            "People at 40 universally lose the neurological capacity to experience genuine amusement"
        ],
        "optionsVi": [
            "Mọi người bắt đầu khen 'Trông anh được đấy so với tuổi 40', điều bạn chẳng bao giờ nghe ở tuổi trẻ như 19",
            "Bác sĩ kê đơn thuốc tiên trẻ mãi không già ngay khoảnh khắc một người chạm mốc 40 tuổi",
            "Các nghệ sĩ hài độc thoại tự động bị buộc phải giải nghệ vĩnh viễn ở tuổi 40",
            "Mọi người ở tuổi 40 đều mất đi khả năng thần kinh để cảm nhận sự hài hước chân thực"
        ],
        "correctAnswer": 0,
        "explanation": "In Segments 46-47, Steve observes: ''You look good for 40. You look good for 52...' You never hear that when you're young. You never hear: 'You look good for 19.''",
        "explanationEn": "In Segments 46-47, Steve observes: ''You look good for 40. You look good for 52...' You never hear that when you're young. You never hear: 'You look good for 19.''",
        "explanationVi": "Trong câu 46-47, Steve quan sát: ''Trông anh phong độ so với tuổi 40 đấy...'. Bạn không bao giờ nghe thấy điều đó khi còn trẻ. Bạn chẳng bao giờ nghe ai bảo: 'Trông cậu được đấy so với tuổi 19''.",
        "referenceSegmentIndex": 46,
        "targetedConcept": "Quan sát hài hước về tuổi 40 (Turning 40 Observational Comedy)",
        "targetedConceptEn": "Turning 40 Observational Comedy",
        "targetedConceptVi": "Quan sát hài hước về tuổi 40"
    },
    {
        "id": "q_bbc_laughter_med_7",
        "question": "What psychological paradox do Alice and Neil discuss regarding comedians' personalities?",
        "questionEn": "What psychological paradox do Alice and Neil discuss regarding comedians' personalities?",
        "questionVi": "Nghịch lý tâm lý học nào được Alice và Neil thảo luận liên quan đến tính cách của các nghệ sĩ hài?",
        "options": [
            "While expected to be extroverts, many comedians are actually quiet introverts who struggle with depression",
            "All comedians have identical cheerful temperaments on and off stage without exception",
            "Comedians never experience any negative emotions because laughter permanently immunizes them",
            "Introverted people are completely incapable of performing stand-up comedy professionally"
        ],
        "optionsEn": [
            "While expected to be extroverts, many comedians are actually quiet introverts who struggle with depression",
            "All comedians have identical cheerful temperaments on and off stage without exception",
            "Comedians never experience any negative emotions because laughter permanently immunizes them",
            "Introverted people are completely incapable of performing stand-up comedy professionally"
        ],
        "optionsVi": [
            "Dù được kỳ vọng là người hướng ngoại, nhiều nghệ sĩ hài thực ra lại là người hướng nội trầm lặng và phải vật lộn với trầm cảm",
            "Mọi nghệ sĩ hài đều có tính khí vui vẻ giống hệt nhau cả trên sân khấu lẫn ngoài đời mà không có ngoại lệ",
            "Các nghệ sĩ hài không bao giờ trải qua cảm xúc tiêu cực vì tiếng cười mang lại miễn dịch vĩnh viễn cho họ",
            "Những người hướng nội hoàn toàn không có khả năng biểu diễn hài độc thoại chuyên nghiệp"
        ],
        "correctAnswer": 0,
        "explanation": "In Segments 60-63, Alice and Neil discuss how some people connect comedy with depression, noting that while people expect comedians to be extroverts, many are introverted.",
        "explanationEn": "In Segments 60-63, Alice and Neil discuss how some people connect comedy with depression, noting that while people expect comedians to be extroverts, many are introverted.",
        "explanationVi": "Trong câu 60-63, Alice và Neil thảo luận về mối liên hệ giữa hài kịch và trầm cảm, chỉ ra rằng dù công chúng nghĩ nghệ sĩ hài hướng ngoại, nhiều người thực chất lại hướng nội và trầm uất.",
        "referenceSegmentIndex": 60,
        "targetedConcept": "Nghịch lý hài kịch và trầm cảm (Comedy and Depression Paradox)",
        "targetedConceptEn": "Comedy and Depression Paradox",
        "targetedConceptVi": "Nghịch lý hài kịch và trầm cảm"
    },
    {
        "id": "q_bbc_laughter_med_8",
        "question": "What does the targeted vocabulary word 'outwork' mean according to Steve Byrne and Neil?",
        "questionEn": "What does the targeted vocabulary word 'outwork' mean according to Steve Byrne and Neil?",
        "questionVi": "Từ vựng trọng tâm 'outwork' có nghĩa là gì theo lời Steve Byrne và Neil?",
        "options": [
            "To work harder and put in more effort than everybody else in a competitive occupation",
            "To delegate all your tedious tasks to other workers in an office environment",
            "To retire early after achieving a single viral comedic success on television",
            "To refuse to collaborate with colleagues on any creative project whatsoever"
        ],
        "optionsEn": [
            "To work harder and put in more effort than everybody else in a competitive occupation",
            "To delegate all your tedious tasks to other workers in an office environment",
            "To retire early after achieving a single viral comedic success on television",
            "To refuse to collaborate with colleagues on any creative project whatsoever"
        ],
        "optionsVi": [
            "Làm việc chăm chỉ, nỗ lực và cống hiến nhiều hơn bất kỳ ai khác trong một nghề nghiệp đầy tính cạnh tranh",
            "Ủy thác toàn bộ công việc tẻ nhạt của bạn cho những nhân viên khác trong văn phòng",
            "Nghỉ hưu sớm sau khi đạt được một thành công hài kịch lan truyền duy nhất trên truyền hình",
            "Từ chối hợp tác với đồng nghiệp trong bất kỳ dự án sáng tạo nào"
        ],
        "correctAnswer": 0,
        "explanation": "In Segment 58, Neil defines the phrase: 'He says you have to outwork everybody – which means to work harder than everybody else.'",
        "explanationEn": "In Segment 58, Neil defines the phrase: 'He says you have to outwork everybody – which means to work harder than everybody else.'",
        "explanationVi": "Trong câu 58, Neil định nghĩa cụm từ: 'Ông ấy nói bạn phải outwork everybody – có nghĩa là làm việc nỗ lực và chăm chỉ hơn bất kỳ ai khác.'",
        "referenceSegmentIndex": 58,
        "targetedConcept": "Từ vựng trọng tâm Outwork (Target Vocabulary: Outwork)",
        "targetedConceptEn": "Target Vocabulary: Outwork",
        "targetedConceptVi": "Từ vựng trọng tâm Outwork"
    }
],
  generatedBy: "CONTEXTUAL_FALLBACK",
};

/**
 * Master Video Lesson: BBC Learning English - What Makes Us Laugh?
 * Slug: bbc-learning-english-is-laughter-the-best-medicine
 * YouTube ID: jIt35Ey2GN4
 * Duration: 376s (06:16)
 * Zero Merged Utterances Standard: 84 Pure Master Segments
 * Accent: British English (en-GB)
 */
export const LESSON_BBC_LAUGHTER_MEDICINE: MockVideoLesson = {
  id: "vid_bbc_laughter_medicine",
  slug: "bbc-learning-english-is-laughter-the-best-medicine",
  title: "BBC Learning English: What Makes Us Laugh?",
  description:
    "Chương trình 6 Minute English từ đài BBC với hai người dẫn Alice và Neil cùng diễn viên hài người Mỹ Steve Byrne khám phá khoa học về tiếng cười, hài độc thoại (stand-up comedy), sự bền chí (perseverance), nỗ lực vượt bậc (outwork) và nghịch lý tính cách của người làm hài kịch.",
  sourceType: "YOUTUBE",
  externalId: "jIt35Ey2GN4",
  thumbnailUrl: "https://img.youtube.com/vi/jIt35Ey2GN4/hqdefault.jpg",
  durationSeconds: 376,
  durationFormatted: "06:16",
  cefrLevel: "B1",
  supportedTypes: "BOTH",
  categoryId: "cat_bbc_6min",
  categorySlug: "bbc-6-minute",
  categoryName: "BBC 6 Minute English",
  accent: "en-GB",
  wpmSpeed: 145,
  viewCount: 465000,
  studyCount: 42100,
  quiz: QUIZ_BBC_LAUGHTER_MEDICINE,
  segments: [
    {
      "orderIndex": 1,
      "startTime": 0.06,
      "endTime": 6,
      "text": "This is a download from BBC Learning English. To find out more, visit our website.",
      "translationVi": "Đây là bản tải xuống từ BBC Learning English. Để tìm hiểu thêm, hãy truy cập trang web của chúng tôi.",
      "ipaUs": "/ˈðɪs ˈɪz ə ˈdaʊnloʊd ˈfrʌm ˌbiː biː ˈsiː ˈlɜːrnɪŋ ˈɪŋɡlɪʃ ˈtuː ˈfaɪnd ˈaʊt ˈmɔːr ˈvɪzɪt ˈaʊər ˈwebsaɪt/",
      "properNouns": [
        "BBC",
        "Learning English"
      ],
      "keywords": [
        "download",
        "learning",
        "visit",
        "website"
      ],
      "explanationAi": "Cụm danh từ 'a download from' chỉ bản tin hoặc tệp ghi âm được tải về từ đài truyền thông. 'To find out more' là mệnh đề chỉ mục đích (để tìm hiểu thêm thông tin).",
      "tokenCount": 15,
      "wordTimings": [{"word":"This","start":0.06,"end":0.48},{"word":"is","start":0.48,"end":0.64},{"word":"a","start":0.64,"end":0.8},{"word":"download","start":0.8,"end":1.36},{"word":"from","start":1.36,"end":1.52},{"word":"BBC","start":1.52,"end":2.08},{"word":"Learning","start":2.08,"end":2.48},{"word":"English.","start":2.48,"end":3.2},{"word":"To","start":3.2,"end":3.36},{"word":"find","start":3.36,"end":3.68},{"word":"out","start":3.68,"end":3.92},{"word":"more,","start":3.92,"end":4.4},{"word":"visit","start":4.4,"end":4.72},{"word":"our","start":4.72,"end":4.96},{"word":"website.","start":4.96,"end":6}]
    },
    {
      "orderIndex": 2,
      "startTime": 6.62,
      "endTime": 9.6,
      "text": "6 Minute English from bbclearningenglish.com.",
      "translationVi": "Chương trình 6 Minute English từ bbclearningenglish.com.",
      "ipaUs": "/6 ˈmɪnət ˈɪŋɡlɪʃ ˈfrʌm ˌbiː biː ˈsiː ˈlɜːrnɪŋ ˈɪŋɡlɪʃ kɑːm/",
      "properNouns": [
        "6 Minute English",
        "BBC"
      ],
      "keywords": [
        "minute",
        "english"
      ],
      "explanationAi": "Đoạn nhạc hiệu nhận diện chương trình luyện nghe podcast định dạng 6 phút trứ danh của đài BBC London.",
      "tokenCount": 5,
      "wordTimings": [{"word":"6","start":6.62,"end":7.04},{"word":"Minute","start":7.04,"end":7.44},{"word":"English","start":7.44,"end":8.32},{"word":"from","start":8.32,"end":8.56},{"word":"bbclearningenglish.com.","start":8.56,"end":9.6}]
    },
    {
      "orderIndex": 3,
      "startTime": 11.98,
      "endTime": 15.46,
      "text": "Hello and welcome to 6 Minute English. I'm Alice...",
      "translationVi": "Xin chào và chào mừng các bạn đến với 6 Minute English. Tôi là Alice...",
      "ipaUs": "/ˈhəloʊ ənd ˈwelkəm ˈtuː 6 ˈmɪnət ˈɪŋɡlɪʃ ˈaɪm ˈæləs/",
      "properNouns": [
        "6 Minute English",
        "Alice"
      ],
      "keywords": [
        "welcome",
        "minute",
        "english"
      ],
      "explanationAi": "Cấu trúc chào mừng người nghe quen thuộc của host: 'welcome to' đi cùng danh từ tên chương trình.",
      "tokenCount": 9,
      "wordTimings": [{"word":"Hello","start":11.98,"end":12.64},{"word":"and","start":12.64,"end":12.88},{"word":"welcome","start":12.88,"end":13.36},{"word":"to","start":13.36,"end":13.6},{"word":"6","start":13.6,"end":13.84},{"word":"Minute","start":13.84,"end":14.24},{"word":"English.","start":14.24,"end":14.8},{"word":"I'm","start":14.8,"end":15.04},{"word":"Alice...","start":15.04,"end":15.46}]
    },
    {
      "orderIndex": 4,
      "startTime": 15.58,
      "endTime": 20.42,
      "text": "...and I'm Neil. OK Alice, I've got something for you here... a question...",
      "translationVi": "...và tôi là Neil. Được rồi Alice, tôi có một điều này dành cho bạn ở đây... một câu hỏi...",
      "ipaUs": "/ənd ˈaɪm ˈniːl ˈoʊkeɪ ˈæləs ˈaɪv ˈɡɑːt ˈsʌmθɪŋ ˈfɔːr ˈjuː ˈhiːr ə ˈkwestʃən/",
      "properNouns": [
        "Neil",
        "Alice"
      ],
      "keywords": [
        "question",
        "something"
      ],
      "explanationAi": "Thành ngữ 'have got something for you' dùng để thu hút sự chú ý trước khi đưa ra câu đố bất ngờ.",
      "tokenCount": 13,
      "wordTimings": [{"word":"...and","start":15.58,"end":15.84},{"word":"I'm","start":15.84,"end":16.16},{"word":"Neil.","start":16.16,"end":16.96},{"word":"OK","start":16.96,"end":17.28},{"word":"Alice,","start":17.28,"end":18.48},{"word":"I've","start":18.48,"end":18.64},{"word":"got","start":18.64,"end":18.8},{"word":"something","start":18.8,"end":19.12},{"word":"for","start":19.12,"end":19.36},{"word":"you","start":19.36,"end":19.44},{"word":"here...","start":19.44,"end":19.64},{"word":"a","start":19.64,"end":19.84},{"word":"question...","start":19.84,"end":20.42}]
    },
    {
      "orderIndex": 5,
      "startTime": 20.54,
      "endTime": 21.14,
      "text": "Yeah?",
      "translationVi": "Vâng, sao thế?",
      "ipaUs": "/ˈjæ/",
      "properNouns": [],
      "keywords": [
        "yeah"
      ],
      "explanationAi": "Thán từ xác nhận trong giao tiếp thân mật, thể hiện sự chú ý và sẵn sàng lắng nghe.",
      "tokenCount": 1,
      "wordTimings": [{"word":"Yeah?","start":20.54,"end":21.14}]
    },
    {
      "orderIndex": 6,
      "startTime": 21.24,
      "endTime": 27.05,
      "text": "Ready? What is the Mexican version of One Direction?",
      "translationVi": "Sẵn sàng chưa? Phiên bản Mexico của ban nhạc One Direction là gì?",
      "ipaUs": "/ˈredi ˈwʌt ˈɪz ðə ˈmeksəkən ˈvɜːrʒən ˈʌv ˈwʌn ˈdərekʃən/",
      "properNouns": [
        "Mexican",
        "One Direction"
      ],
      "keywords": [
        "ready",
        "mexican",
        "version",
        "direction"
      ],
      "explanationAi": "Câu đố chữ (pun). 'Mexican version' chỉ phiên bản mang phong cách Mexico. 'One Direction' là nhóm nhạc pop nổi tiếng.",
      "tokenCount": 9,
      "wordTimings": [{"word":"Ready?","start":21.24,"end":22.16},{"word":"What","start":22.16,"end":22.56},{"word":"is","start":22.56,"end":22.88},{"word":"the","start":22.88,"end":23.2},{"word":"Mexican","start":23.2,"end":23.92},{"word":"version","start":23.92,"end":24.88},{"word":"of","start":24.88,"end":25.36},{"word":"One","start":25.36,"end":25.84},{"word":"Direction?","start":25.84,"end":27.05}]
    },
    {
      "orderIndex": 7,
      "startTime": 27.28,
      "endTime": 30.32,
      "text": "Um... No idea.",
      "translationVi": "Ừm... Tôi chịu, không biết đâu.",
      "ipaUs": "/ˈʌm ˈnoʊ ˈaɪdiːə/",
      "properNouns": [],
      "keywords": [
        "idea"
      ],
      "explanationAi": "Cụm 'no idea' là cách diễn đạt ngắn gọn thông dụng của 'I have no idea' (Tôi hoàn toàn không biết).",
      "tokenCount": 3,
      "wordTimings": [{"word":"Um...","start":27.28,"end":29.04},{"word":"No","start":29.04,"end":29.28},{"word":"idea.","start":29.28,"end":30.32}]
    },
    {
      "orderIndex": 8,
      "startTime": 30.54,
      "endTime": 34.66,
      "text": "Juan Direction! Get it?",
      "translationVi": "Juan Direction! Hiểu chưa hả?",
      "ipaUs": "/hwɑːn ˈdərekʃən ˈɡet ˈɪt/",
      "properNouns": [
        "Juan Direction"
      ],
      "keywords": [
        "direction"
      ],
      "explanationAi": "Lối chơi chữ hài hước dựa trên tên tiếng Tây Ban Nha 'Juan' phát âm gần giống với từ 'One' trong tiếng Anh. 'Get it?' nghĩa là bạn có hiểu ý đùa không.",
      "tokenCount": 4,
      "wordTimings": [{"word":"Juan","start":30.54,"end":31.6},{"word":"Direction!","start":31.6,"end":33.6},{"word":"Get","start":33.6,"end":33.76},{"word":"it?","start":33.76,"end":34.66}]
    },
    {
      "orderIndex": 9,
      "startTime": 34.8,
      "endTime": 35.82,
      "text": "Very good...",
      "translationVi": "Rất hay đấy...",
      "ipaUs": "/ˈveri ˈɡʊd/",
      "properNouns": [],
      "keywords": [
        "good"
      ],
      "explanationAi": "Câu phản hồi mỉa mai nhẹ nhàng (dry sarcasm) của Alice trước câu chuyện đùa ngô nghê của Neil.",
      "tokenCount": 2,
      "wordTimings": [{"word":"Very","start":34.8,"end":35.12},{"word":"good...","start":35.12,"end":35.82}]
    },
    {
      "orderIndex": 10,
      "startTime": 35.94,
      "endTime": 38,
      "text": "Juan Direction... You know?",
      "translationVi": "Juan Direction ấy... Bạn biết mà đúng không?",
      "ipaUs": "/hwɑːn ˈdərekʃən ˈjuː ˈnoʊ/",
      "properNouns": [
        "Juan Direction"
      ],
      "keywords": [
        "direction",
        "know"
      ],
      "explanationAi": "Neil nhắc lại tên gọi để đảm bảo Alice không bỏ sót sự tương đồng ngữ âm dí dỏm.",
      "tokenCount": 4,
      "wordTimings": [{"word":"Juan","start":35.94,"end":36.16},{"word":"Direction...","start":36.16,"end":36.8},{"word":"You","start":36.8,"end":36.96},{"word":"know?","start":36.96,"end":38}]
    },
    {
      "orderIndex": 11,
      "startTime": 38.24,
      "endTime": 39.94,
      "text": "Yes, yes, I get it.",
      "translationVi": "Vâng, vâng, tôi hiểu rồi mà.",
      "ipaUs": "/ˈjes ˈjes ˈaɪ ˈɡet ˈɪt/",
      "properNouns": [],
      "keywords": [
        "get"
      ],
      "explanationAi": "'I get it' đồng nghĩa với 'I understand the joke' (Tôi bắt kịp điểm gây cười rồi).",
      "tokenCount": 5,
      "wordTimings": [{"word":"Yes,","start":38.24,"end":38.64},{"word":"yes,","start":38.64,"end":38.96},{"word":"I","start":38.96,"end":39.04},{"word":"get","start":39.04,"end":39.28},{"word":"it.","start":39.28,"end":39.94}]
    },
    {
      "orderIndex": 12,
      "startTime": 40.06,
      "endTime": 44.6,
      "text": "Never mind. Can you guess what the subject of today's show is instead?",
      "translationVi": "Thôi bỏ qua đi. Thay vào đó, bạn có đoán được chủ đề của buổi phát sóng hôm nay là gì không?",
      "ipaUs": "/ˈnevər ˈmaɪnd ˈkæn ˈjuː ˈɡes ˈwʌt ðə ˈsəbdʒekt ˈʌv ˈtədeɪz ˈʃoʊ ˈɪz ˈɪnsted/",
      "properNouns": [],
      "keywords": [
        "mind",
        "guess",
        "subject",
        "show",
        "instead"
      ],
      "explanationAi": "'Never mind' dùng khi muốn chuyển đề tài. Cụm 'subject of today's show' chỉ chủ đề trọng tâm của bài học.",
      "tokenCount": 13,
      "wordTimings": [{"word":"Never","start":40.06,"end":40.24},{"word":"mind.","start":40.24,"end":41.04},{"word":"Can","start":41.04,"end":41.28},{"word":"you","start":41.28,"end":41.44},{"word":"guess","start":41.44,"end":41.84},{"word":"what","start":41.84,"end":42},{"word":"the","start":42,"end":42.16},{"word":"subject","start":42.16,"end":42.72},{"word":"of","start":42.72,"end":42.8},{"word":"today's","start":42.8,"end":43.28},{"word":"show","start":43.28,"end":43.52},{"word":"is","start":43.52,"end":43.76},{"word":"instead?","start":43.76,"end":44.6}]
    },
    {
      "orderIndex": 13,
      "startTime": 44.72,
      "endTime": 46.1,
      "text": "Is it bad jokes?",
      "translationVi": "Có phải là về những trò đùa dở tệ không?",
      "ipaUs": "/ˈɪz ˈɪt ˈbæd ˈdʒoʊks/",
      "properNouns": [],
      "keywords": [
        "bad",
        "jokes"
      ],
      "explanationAi": "Alice trêu Neil bằng cách gọi câu đùa của anh là 'bad jokes' (chuyện đùa nhạt nhẽo).",
      "tokenCount": 4,
      "wordTimings": [{"word":"Is","start":44.72,"end":44.88},{"word":"it","start":44.88,"end":45.2},{"word":"bad","start":45.2,"end":45.6},{"word":"jokes?","start":45.6,"end":46.1}]
    },
    {
      "orderIndex": 14,
      "startTime": 46.22,
      "endTime": 48.72,
      "text": "Come on! That was a good little gag!",
      "translationVi": "Thôi nào! Đó là một mẩu chuyện đùa dí dỏm hay đấy chứ!",
      "ipaUs": "/ˈkʌm ˈɑːn ˈðæt ˈwɑːz ə ˈɡʊd ˈlɪtəl ˈɡæɡ/",
      "properNouns": [],
      "keywords": [
        "gag",
        "good",
        "little"
      ],
      "explanationAi": "'Gag' là danh từ chỉ mẩu chuyện cười, trò hề ngắn. 'Come on!' thể hiện sự phân trần hóm hỉnh.",
      "tokenCount": 8,
      "wordTimings": [{"word":"Come","start":46.22,"end":46.32},{"word":"on!","start":46.32,"end":46.48},{"word":"That","start":46.48,"end":46.64},{"word":"was","start":46.64,"end":46.88},{"word":"a","start":46.88,"end":47.04},{"word":"good","start":47.04,"end":47.28},{"word":"little","start":47.28,"end":47.68},{"word":"gag!","start":47.68,"end":48.72}]
    },
    {
      "orderIndex": 15,
      "startTime": 48.88,
      "endTime": 52.26,
      "text": "Yes. The subject of today's show is... what makes us laugh.",
      "translationVi": "Đúng vậy. Chủ đề của chương trình hôm nay là... điều gì khiến chúng ta cười.",
      "ipaUs": "/ˈjes ðə ˈsəbdʒekt ˈʌv ˈtədeɪz ˈʃoʊ ˈɪz ˈwʌt ˈmeɪks ˈʌs ˈlæf/",
      "properNouns": [],
      "keywords": [
        "subject",
        "laugh"
      ],
      "explanationAi": "Mệnh đề danh ngữ 'what makes us laugh' làm bổ ngữ giải thích rõ ràng đề tài nghiên cứu tâm lý nụ cười.",
      "tokenCount": 11,
      "wordTimings": [{"word":"Yes.","start":48.88,"end":49.2},{"word":"The","start":49.2,"end":49.52},{"word":"subject","start":49.52,"end":49.92},{"word":"of","start":49.92,"end":50},{"word":"today's","start":50,"end":50.4},{"word":"show","start":50.4,"end":50.64},{"word":"is...","start":50.64,"end":50.88},{"word":"what","start":50.88,"end":51.2},{"word":"makes","start":51.2,"end":51.6},{"word":"us","start":51.6,"end":51.84},{"word":"laugh.","start":51.84,"end":52.26}]
    },
    {
      "orderIndex": 16,
      "startTime": 52.38,
      "endTime": 59.62,
      "text": "And in this context, to get something, for example a gag – or joke, means to understand it.",
      "translationVi": "Và trong ngữ cảnh này, 'to get something', ví dụ như một mẩu chuyện đùa – hay trò cười, có nghĩa là thấu hiểu nó.",
      "ipaUs": "/ənd ɪn ˈðɪs ˈkɑːntekst ˈtuː ˈɡet ˈsʌmθɪŋ ˈfɔːr ˈɪɡzæmpəl ə ˈɡæɡ ˈɔːr ˈdʒoʊk ˈmiːnz ˈtuː ˈʌndərstænd ˈɪt/",
      "properNouns": [],
      "keywords": [
        "context",
        "gag",
        "joke",
        "means",
        "understand"
      ],
      "explanationAi": "Neil định nghĩa từ vựng: cụm 'to get something' đối với chuyện hài có nghĩa là hiểu được ý tứ gây cười.",
      "tokenCount": 17,
      "wordTimings": [{"word":"And","start":52.38,"end":52.56},{"word":"in","start":52.56,"end":52.72},{"word":"this","start":52.72,"end":52.96},{"word":"context,","start":52.96,"end":53.92},{"word":"to","start":53.92,"end":54.24},{"word":"get","start":54.24,"end":54.56},{"word":"something,","start":54.56,"end":55.44},{"word":"for","start":55.44,"end":55.68},{"word":"example","start":55.68,"end":56.08},{"word":"a","start":56.08,"end":56.32},{"word":"gag","start":56.32,"end":56.52},{"word":"–","start":56.52,"end":56.72},{"word":"or","start":56.72,"end":57.04},{"word":"joke,","start":57.04,"end":57.68},{"word":"means","start":57.68,"end":57.92},{"word":"to","start":57.92,"end":58.24},{"word":"understand","start":58.24,"end":58.96},{"word":"it.","start":58.96,"end":59.62}]
    },
    {
      "orderIndex": 17,
      "startTime": 59.74,
      "endTime": 64.66,
      "text": "We all like to laugh – well not you Alice apparently – but most of us do!",
      "translationVi": "Tất cả chúng ta đều thích cười – à trừ bạn ra Alice rõ ràng là thế – nhưng hầu hết chúng ta đều thích!",
      "ipaUs": "/ˈwiː ˈɔːl ˈlaɪk ˈtuː ˈlæf ˈwel ˈnɑːt ˈjuː ˈæləs ˈəperəntli ˈbʌt ˈmoʊst ˈʌv ˈʌs ˈduː/",
      "properNouns": [
        "Alice"
      ],
      "keywords": [
        "laugh",
        "apparently"
      ],
      "explanationAi": "Trạng từ 'apparently' (rõ ràng là, dường như là) được dùng để đùa vui về tính cách nghiêm túc của Alice.",
      "tokenCount": 15,
      "wordTimings": [{"word":"We","start":59.74,"end":59.84},{"word":"all","start":59.84,"end":60.08},{"word":"like","start":60.08,"end":60.24},{"word":"to","start":60.24,"end":60.48},{"word":"laugh","start":60.48,"end":60.76},{"word":"–","start":60.76,"end":61.04},{"word":"well","start":61.04,"end":61.84},{"word":"not","start":61.84,"end":62.08},{"word":"you","start":62.08,"end":62.32},{"word":"Alice","start":62.32,"end":62.64},{"word":"apparently","start":62.64,"end":62.88},{"word":"–","start":62.88,"end":63.12},{"word":"but","start":63.12,"end":63.36},{"word":"most","start":63.36,"end":63.6},{"word":"of","start":63.6,"end":63.84},{"word":"us","start":63.84,"end":64},{"word":"do!","start":64,"end":64.66}]
    },
    {
      "orderIndex": 18,
      "startTime": 64.78,
      "endTime": 70.82,
      "text": "It's good for our health, it reduces stress and releases feel-good hormones in the body.",
      "translationVi": "Nụ cười rất tốt cho sức khỏe, nó làm giảm căng thẳng và giải phóng các hormone tạo cảm giác hưng phấn trong cơ thể.",
      "ipaUs": "/ˈɪts ˈɡʊd ˈfɔːr ˈaʊər ˈhelθ ˈɪt ˈrəduːsəz ˈstres ənd ˈrɪliːsɪz ˈfiːl ɡʊd ˈhɔːrmoʊnz ɪn ðə ˈbɑːdi/",
      "properNouns": [],
      "keywords": [
        "health",
        "reduces",
        "stress",
        "releases",
        "hormones"
      ],
      "explanationAi": "Tính từ ghép 'feel-good' bổ nghĩa cho 'hormones' (như endorphin) giúp cải thiện tâm trạng và giảm bớt âu lo.",
      "tokenCount": 15,
      "wordTimings": [{"word":"It's","start":64.78,"end":64.96},{"word":"good","start":64.96,"end":65.2},{"word":"for","start":65.2,"end":65.36},{"word":"our","start":65.36,"end":65.52},{"word":"health,","start":65.52,"end":66},{"word":"it","start":66,"end":66.08},{"word":"reduces","start":66.08,"end":66.72},{"word":"stress","start":66.72,"end":67.36},{"word":"and","start":67.36,"end":67.6},{"word":"releases","start":67.6,"end":68.48},{"word":"feel-good","start":68.48,"end":69.12},{"word":"hormones","start":69.12,"end":69.76},{"word":"in","start":69.76,"end":69.84},{"word":"the","start":69.84,"end":69.92},{"word":"body.","start":69.92,"end":70.82}]
    },
    {
      "orderIndex": 19,
      "startTime": 71.04,
      "endTime": 76.64,
      "text": "OK, thank you, Neil. But how about answering today's quiz question?",
      "translationVi": "Được rồi, cảm ơn Neil. Nhưng bạn thấy sao về việc trả lời câu hỏi đố hôm nay?",
      "ipaUs": "/ˈoʊkeɪ ˈθæŋk ˈjuː ˈniːl ˈbʌt ˈhaʊ ˈəbaʊt ˈænsərɪŋ ˈtədeɪz ˈkwɪz ˈkwestʃən/",
      "properNouns": [
        "Neil"
      ],
      "keywords": [
        "answering",
        "quiz",
        "question"
      ],
      "explanationAi": "Cấu trúc 'how about + V-ing' được Alice dùng để mở màn câu hỏi trắc nghiệm của tuần.",
      "tokenCount": 11,
      "wordTimings": [{"word":"OK,","start":71.04,"end":71.6},{"word":"thank","start":71.6,"end":71.92},{"word":"you,","start":71.92,"end":72.24},{"word":"Neil.","start":72.24,"end":73.28},{"word":"But","start":73.28,"end":73.6},{"word":"how","start":73.6,"end":73.76},{"word":"about","start":73.76,"end":74.16},{"word":"answering","start":74.16,"end":74.64},{"word":"today's","start":74.64,"end":75.2},{"word":"quiz","start":75.2,"end":75.6},{"word":"question?","start":75.6,"end":76.64}]
    },
    {
      "orderIndex": 20,
      "startTime": 76.8,
      "endTime": 81.94,
      "text": "Which Greek word means the study of laughter and its effects on the body?",
      "translationVi": "Từ gốc Hy Lạp nào có nghĩa là ngành nghiên cứu về tiếng cười và những tác động của nó đối với cơ thể?",
      "ipaUs": "/ˈwɪtʃ ˈɡriːk ˈwɜːrd ˈmiːnz ðə ˈstʌdi ˈʌv ˈlæftər ənd ˈɪts ˈɪfekts ˈɑːn ðə ˈbɑːdi/",
      "properNouns": [
        "Greek"
      ],
      "keywords": [
        "greek",
        "study",
        "laughter",
        "effects",
        "body"
      ],
      "explanationAi": "'The study of laughter' chỉ ngành khoa học nghiên cứu nụ cười. 'Effects on the body' nghĩa là tác động sinh học lên cơ thể.",
      "tokenCount": 14,
      "wordTimings": [{"word":"Which","start":76.8,"end":77.12},{"word":"Greek","start":77.12,"end":77.52},{"word":"word","start":77.52,"end":78},{"word":"means","start":78,"end":78.4},{"word":"the","start":78.4,"end":78.56},{"word":"study","start":78.56,"end":79.04},{"word":"of","start":79.04,"end":79.28},{"word":"laughter","start":79.28,"end":80.08},{"word":"and","start":80.08,"end":80.24},{"word":"its","start":80.24,"end":80.48},{"word":"effects","start":80.48,"end":80.88},{"word":"on","start":80.88,"end":81.04},{"word":"the","start":81.04,"end":81.12},{"word":"body?","start":81.12,"end":81.94}]
    },
    {
      "orderIndex": 21,
      "startTime": 82.06,
      "endTime": 90.49,
      "text": "Is it a) risology, b) gelotology? or c) comology?",
      "translationVi": "Đó là a) risology, b) gelotology, hay c) comology?",
      "ipaUs": "/ˈɪz ˈɪt ə rɪˈsɑːlədʒi ˈbiː ˌdʒeləˈtɑːlədʒi ˈɔːr ˈsiː kəˈmɑːlədʒi/",
      "properNouns": [],
      "keywords": [
        "risology",
        "gelotology",
        "comology"
      ],
      "explanationAi": "Ba thuật ngữ khoa học mang hậu tố '-ology' (ngành học/môn khoa học) xuất phát từ các gốc từ cổ điển.",
      "tokenCount": 9,
      "wordTimings": [{"word":"Is","start":82.06,"end":82.16},{"word":"it","start":82.16,"end":82.96},{"word":"a)","start":82.96,"end":83.76},{"word":"risology,","start":83.76,"end":85.36},{"word":"b)","start":85.36,"end":86.4},{"word":"gelotology?","start":86.4,"end":87.76},{"word":"or","start":87.76,"end":88.08},{"word":"c)","start":88.08,"end":89.04},{"word":"comology?","start":89.04,"end":90.49}]
    },
    {
      "orderIndex": 22,
      "startTime": 90.94,
      "endTime": 98.66,
      "text": "That's difficult and I'm going to say c) comology because it's got sort of the word 'comedy' in it, you see.",
      "translationVi": "Câu đó khó thật đấy và tôi xin chọn c) comology bởi vì nó có chứa từ 'comedy' (hài kịch) trong đó, bạn thấy đấy.",
      "ipaUs": "/ˈðæts ˈdɪfəkəlt ənd ˈaɪm ˈɡoʊɪŋ ˈtuː ˈseɪ ˈsiː kəˈmɑːlədʒi ˈbɪkɔːz ˈɪts ˈɡɑːt ˈsɔːrt ˈʌv ðə ˈwɜːrd ˈkɑːmədi ɪn ˈɪt ˈjuː ˈsiː/",
      "properNouns": [],
      "keywords": [
        "difficult",
        "comology",
        "comedy"
      ],
      "explanationAi": "Neil suy luận theo liên tưởng bề mặt từ 'comedy' (hài kịch) nên chọn comology, đây là phỏng đoán sai lầm.",
      "tokenCount": 21,
      "wordTimings": [{"word":"That's","start":90.94,"end":91.36},{"word":"difficult","start":91.36,"end":92.32},{"word":"and","start":92.32,"end":92.48},{"word":"I'm","start":92.48,"end":92.72},{"word":"going","start":92.72,"end":92.96},{"word":"to","start":92.96,"end":93.12},{"word":"say","start":93.12,"end":94.4},{"word":"c)","start":94.4,"end":95.2},{"word":"comology","start":95.2,"end":95.92},{"word":"because","start":95.92,"end":96.16},{"word":"it's","start":96.16,"end":96.32},{"word":"got","start":96.32,"end":96.64},{"word":"sort","start":96.64,"end":96.8},{"word":"of","start":96.8,"end":97.12},{"word":"the","start":97.12,"end":97.28},{"word":"word","start":97.28,"end":97.6},{"word":"'comedy'","start":97.6,"end":98},{"word":"in","start":98,"end":98.16},{"word":"it,","start":98.16,"end":98.24},{"word":"you","start":98.24,"end":98.4},{"word":"see.","start":98.4,"end":98.66}]
    },
    {
      "orderIndex": 23,
      "startTime": 98.78,
      "endTime": 103.46,
      "text": "Oh, very good. OK. Well, we'll find out later if you're right.",
      "translationVi": "Ồ, rất tốt. Được rồi. Chà, lát nữa chúng ta sẽ cùng tìm hiểu xem bạn có đúng hay không nhé.",
      "ipaUs": "/ˈoʊ ˈveri ˈɡʊd ˈoʊkeɪ ˈwel ˈwiːl ˈfaɪnd ˈaʊt ˈleɪtər ˈɪf ˈjʊr ˈraɪt/",
      "properNouns": [],
      "keywords": [
        "find",
        "later",
        "right"
      ],
      "explanationAi": "Cụm 'find out' mang nghĩa khám phá ra sự thật hoặc đáp án chuẩn xác ở phần sau của chương trình.",
      "tokenCount": 12,
      "wordTimings": [{"word":"Oh,","start":98.78,"end":99.12},{"word":"very","start":99.12,"end":99.44},{"word":"good.","start":99.44,"end":99.84},{"word":"OK.","start":99.84,"end":100.4},{"word":"Well,","start":100.4,"end":100.72},{"word":"we'll","start":100.72,"end":101.12},{"word":"find","start":101.12,"end":101.44},{"word":"out","start":101.44,"end":101.68},{"word":"later","start":101.68,"end":102.16},{"word":"if","start":102.16,"end":102.32},{"word":"you're","start":102.32,"end":102.56},{"word":"right.","start":102.56,"end":103.46}]
    },
    {
      "orderIndex": 24,
      "startTime": 103.6,
      "endTime": 107.94,
      "text": "Now, did you know, we rarely laugh when we're on our own?",
      "translationVi": "Nào, bạn có biết rằng, chúng ta rất hiếm khi cười khi chỉ có một mình không?",
      "ipaUs": "/ˈnaʊ ˈdɪd ˈjuː ˈnoʊ ˈwiː ˈrerli ˈlæf ˈwen ˈwiːr ˈɑːn ˈaʊər ˈoʊn/",
      "properNouns": [],
      "keywords": [
        "rarely",
        "laugh"
      ],
      "explanationAi": "'On our own' mang nghĩa 'alone' (đơn độc, một mình). Trạng từ tần suất 'rarely' nhấn mạnh tính hiếm thấy.",
      "tokenCount": 12,
      "wordTimings": [{"word":"Now,","start":103.6,"end":104},{"word":"did","start":104,"end":104.24},{"word":"you","start":104.24,"end":104.56},{"word":"know,","start":104.56,"end":105.04},{"word":"we","start":105.04,"end":105.36},{"word":"rarely","start":105.36,"end":105.76},{"word":"laugh","start":105.76,"end":106.16},{"word":"when","start":106.16,"end":106.4},{"word":"we're","start":106.4,"end":106.64},{"word":"on","start":106.64,"end":106.88},{"word":"our","start":106.88,"end":107.12},{"word":"own?","start":107.12,"end":107.94}]
    },
    {
      "orderIndex": 25,
      "startTime": 108.06,
      "endTime": 111.78,
      "text": "Laughter is a social thing that we generally like to share with other people.",
      "translationVi": "Tiếng cười là một hiện tượng mang tính xã hội mà chúng ta thường thích sẻ chia cùng người khác.",
      "ipaUs": "/ˈlæftər ˈɪz ə ˈsoʊʃəl ˈθɪŋ ˈðæt ˈwiː ˈdʒenərəli ˈlaɪk ˈtuː ˈʃer ˈwɪð ˈʌðər ˈpiːpəl/",
      "properNouns": [],
      "keywords": [
        "laughter",
        "social",
        "generally",
        "share"
      ],
      "explanationAi": "Tính từ 'social' mô tả hành vi mang tính tương tác cộng đồng. 'Share with other people' nghĩa là chia sẻ cùng người khác.",
      "tokenCount": 14,
      "wordTimings": [{"word":"Laughter","start":108.06,"end":108.48},{"word":"is","start":108.48,"end":108.64},{"word":"a","start":108.64,"end":108.72},{"word":"social","start":108.72,"end":109.12},{"word":"thing","start":109.12,"end":109.36},{"word":"that","start":109.36,"end":109.52},{"word":"we","start":109.52,"end":109.68},{"word":"generally","start":109.68,"end":110.08},{"word":"like","start":110.08,"end":110.24},{"word":"to","start":110.24,"end":110.4},{"word":"share","start":110.4,"end":110.64},{"word":"with","start":110.64,"end":110.8},{"word":"other","start":110.8,"end":110.96},{"word":"people.","start":110.96,"end":111.78}]
    },
    {
      "orderIndex": 26,
      "startTime": 111.9,
      "endTime": 115.7,
      "text": "Really? I laugh when I'm watching cartoons on my own – don't you, Alice?",
      "translationVi": "Thật sao? Tôi vẫn cười khi xem phim hoạt hình một mình mà – bạn không thế sao, Alice?",
      "ipaUs": "/ˈrɪli ˈaɪ ˈlæf ˈwen ˈaɪm ˈwɑːtʃɪŋ ˈkɑːrtuːnz ˈɑːn ˈmaɪ ˈoʊn ˈdoʊnt ˈjuː ˈæləs/",
      "properNouns": [
        "Alice"
      ],
      "keywords": [
        "cartoons",
        "watching"
      ],
      "explanationAi": "Câu hỏi đuôi 'don't you?' dùng để tìm kiếm sự đồng cảm hoặc thăm dò thói quen xem phim hoạt hình (cartoons).",
      "tokenCount": 13,
      "wordTimings": [{"word":"Really?","start":111.9,"end":112.08},{"word":"I","start":112.08,"end":112.32},{"word":"laugh","start":112.32,"end":112.56},{"word":"when","start":112.56,"end":112.8},{"word":"I'm","start":112.8,"end":112.96},{"word":"watching","start":112.96,"end":113.36},{"word":"cartoons","start":113.36,"end":113.92},{"word":"on","start":113.92,"end":114.08},{"word":"my","start":114.08,"end":114.24},{"word":"own","start":114.24,"end":114.36},{"word":"–","start":114.36,"end":114.48},{"word":"don't","start":114.48,"end":114.64},{"word":"you,","start":114.64,"end":114.88},{"word":"Alice?","start":114.88,"end":115.7}]
    },
    {
      "orderIndex": 27,
      "startTime": 115.82,
      "endTime": 117.62,
      "text": "No, Neil, I don't.",
      "translationVi": "Không, Neil, tôi không làm thế đâu.",
      "ipaUs": "/ˈnoʊ ˈniːl ˈaɪ ˈdoʊnt/",
      "properNouns": [
        "Neil"
      ],
      "keywords": [
        "negative response",
        "disagree"
      ],
      "explanationAi": "Câu phủ định dứt khoát của Alice tạo nên nét tương phản tính cách hài hước giữa hai người dẫn.",
      "tokenCount": 4,
      "wordTimings": [{"word":"No,","start":115.82,"end":116.08},{"word":"Neil,","start":116.08,"end":116.48},{"word":"I","start":116.48,"end":116.72},{"word":"don't.","start":116.72,"end":117.62}]
    },
    {
      "orderIndex": 28,
      "startTime": 117.76,
      "endTime": 124.18,
      "text": "Anyway, some researchers believe that the purpose of laughter is related to the way we bond with each other.",
      "translationVi": "Dù sao đi nữa, một số nhà nghiên cứu tin rằng mục đích của tiếng cười có liên quan đến cách chúng ta gắn kết với nhau.",
      "ipaUs": "/ˈeniweɪ ˈsʌm ˈriːsərtʃərz ˈbɪliːv ˈðæt ðə ˈpɜːrpəs ˈʌv ˈlæftər ˈɪz ˈrɪleɪtɪd ˈtuː ðə ˈweɪ ˈwiː ˈbɑːnd ˈwɪð ˈiːtʃ ˈʌðər/",
      "properNouns": [],
      "keywords": [
        "researchers",
        "purpose",
        "laughter",
        "related",
        "bond"
      ],
      "explanationAi": "'Be related to' (có liên quan tới). Động từ 'bond with each other' mang nghĩa kết nối và xây dựng tình cảm thân thiết.",
      "tokenCount": 19,
      "wordTimings": [{"word":"Anyway,","start":117.76,"end":118.64},{"word":"some","start":118.64,"end":118.88},{"word":"researchers","start":118.88,"end":119.52},{"word":"believe","start":119.52,"end":119.84},{"word":"that","start":119.84,"end":120},{"word":"the","start":120,"end":120.16},{"word":"purpose","start":120.16,"end":120.56},{"word":"of","start":120.56,"end":120.72},{"word":"laughter","start":120.72,"end":121.2},{"word":"is","start":121.2,"end":121.36},{"word":"related","start":121.36,"end":121.84},{"word":"to","start":121.84,"end":122},{"word":"the","start":122,"end":122.08},{"word":"way","start":122.08,"end":122.32},{"word":"we","start":122.32,"end":122.64},{"word":"bond","start":122.64,"end":123.04},{"word":"with","start":123.04,"end":123.28},{"word":"each","start":123.28,"end":123.52},{"word":"other.","start":123.52,"end":124.18}]
    },
    {
      "orderIndex": 29,
      "startTime": 124.3,
      "endTime": 127.22,
      "text": "And the more we laugh, the more we bond as a group.",
      "translationVi": "Và chúng ta càng cười nhiều, chúng ta càng gắn bó khăng khít hơn như một tập thể.",
      "ipaUs": "/ənd ðə ˈmɔːr ˈwiː ˈlæf ðə ˈmɔːr ˈwiː ˈbɑːnd ˈæz ə ˈɡruːp/",
      "properNouns": [],
      "keywords": [
        "laugh",
        "bond",
        "group"
      ],
      "explanationAi": "Cấu trúc so sánh đồng tiến kép 'The more... the more...' nhấn mạnh mối quan hệ tỷ lệ thuận giữa việc cười và sự đoàn kết nhóm.",
      "tokenCount": 12,
      "wordTimings": [{"word":"And","start":124.3,"end":124.4},{"word":"the","start":124.4,"end":124.56},{"word":"more","start":124.56,"end":124.72},{"word":"we","start":124.72,"end":124.88},{"word":"laugh,","start":124.88,"end":125.28},{"word":"the","start":125.28,"end":125.44},{"word":"more","start":125.44,"end":125.68},{"word":"we","start":125.68,"end":125.84},{"word":"bond","start":125.84,"end":126.16},{"word":"as","start":126.16,"end":126.24},{"word":"a","start":126.24,"end":126.32},{"word":"group.","start":126.32,"end":127.22}]
    },
    {
      "orderIndex": 30,
      "startTime": 127.36,
      "endTime": 128.66,
      "text": "Interesting idea.",
      "translationVi": "Một ý tưởng thật thú vị.",
      "ipaUs": "/ˈɪntrəstɪŋ ˈaɪdiːə/",
      "properNouns": [],
      "keywords": [
        "interesting",
        "idea"
      ],
      "explanationAi": "Lời nhận xét ngắn gọn thể hiện sự đồng tình trước giả thuyết khoa học về sự gắn kết bầy đàn.",
      "tokenCount": 2,
      "wordTimings": [{"word":"Interesting","start":127.36,"end":127.92},{"word":"idea.","start":127.92,"end":128.66}]
    },
    {
      "orderIndex": 31,
      "startTime": 128.78,
      "endTime": 138.74,
      "text": "It could explain why stand-up comedy – where a comedian performs in front of and talks directly to their audience – is very popular entertainment.",
      "translationVi": "Điều đó có thể giải thích tại sao hài độc thoại – nơi nghệ sĩ hài biểu diễn trước và nói chuyện trực tiếp với khán giả – lại là loại hình giải trí rất được yêu thích.",
      "ipaUs": "/ˈɪt ˈkʊd ˈɪkspleɪn ˈwaɪ ˈstænd ʌp ˈkɑːmədi ˈwer ə ˈkəmiːdiən ˈpərfɔːrmz ɪn ˈfrʌnt ˈʌv ənd ˈtɔːks ˈdərektli ˈtuː ˈðer ˈɑːdiəns ˈɪz ˈveri ˈpɑːpjələr ˈentərteɪnmənt/",
      "properNouns": [],
      "keywords": [
        "stand-up comedy",
        "comedian",
        "performs",
        "audience",
        "entertainment"
      ],
      "explanationAi": "Thuật ngữ sân khấu 'stand-up comedy' (hài độc thoại). Mệnh đề quan hệ giải thích 'where a comedian performs in front of and talks directly to their audience'.",
      "tokenCount": 23,
      "wordTimings": [{"word":"It","start":128.78,"end":128.88},{"word":"could","start":128.88,"end":129.12},{"word":"explain","start":129.12,"end":129.6},{"word":"why","start":129.6,"end":129.92},{"word":"stand-up","start":129.92,"end":130.64},{"word":"comedy","start":130.64,"end":131.04},{"word":"–","start":131.04,"end":131.44},{"word":"where","start":131.44,"end":131.68},{"word":"a","start":131.68,"end":131.84},{"word":"comedian","start":131.84,"end":132.4},{"word":"performs","start":132.4,"end":132.96},{"word":"in","start":132.96,"end":133.12},{"word":"front","start":133.12,"end":133.44},{"word":"of","start":133.44,"end":133.76},{"word":"and","start":133.76,"end":134},{"word":"talks","start":134,"end":134.4},{"word":"directly","start":134.4,"end":135.04},{"word":"to","start":135.04,"end":135.36},{"word":"their","start":135.36,"end":135.68},{"word":"audience","start":135.68,"end":136.04},{"word":"–","start":136.04,"end":136.4},{"word":"is","start":136.4,"end":136.64},{"word":"very","start":136.64,"end":137.12},{"word":"popular","start":137.12,"end":137.76},{"word":"entertainment.","start":137.76,"end":138.74}]
    },
    {
      "orderIndex": 32,
      "startTime": 138.86,
      "endTime": 141.94,
      "text": "But what does it take to keep your audience laughing?",
      "translationVi": "Nhưng cần phải có những yếu tố gì để giữ cho khán giả của bạn không ngừng cười?",
      "ipaUs": "/ˈbʌt ˈwʌt ˈdʌz ˈɪt ˈteɪk ˈtuː ˈkiːp ˈjɔːr ˈɑːdiəns ˈlæfɪŋ/",
      "properNouns": [],
      "keywords": [
        "audience",
        "laughing"
      ],
      "explanationAi": "Thành ngữ 'what does it take' đặt ra câu hỏi về năng lực, bí quyết và sự rèn luyện cần thiết để thành công.",
      "tokenCount": 10,
      "wordTimings": [{"word":"But","start":138.86,"end":139.04},{"word":"what","start":139.04,"end":139.2},{"word":"does","start":139.2,"end":139.44},{"word":"it","start":139.44,"end":139.6},{"word":"take","start":139.6,"end":139.92},{"word":"to","start":139.92,"end":140.08},{"word":"keep","start":140.08,"end":140.4},{"word":"your","start":140.4,"end":140.64},{"word":"audience","start":140.64,"end":141.2},{"word":"laughing?","start":141.2,"end":141.94}]
    },
    {
      "orderIndex": 33,
      "startTime": 142.06,
      "endTime": 146.88,
      "text": "Let's listen to Steve Byrne, a successful US comedian talking about this.",
      "translationVi": "Chúng ta hãy cùng lắng nghe Steve Byrne, một nghệ sĩ hài người Mỹ thành danh, chia sẻ về điều này.",
      "ipaUs": "/ˈlets ˈlɪsən ˈtuː ˈstiːv bɜːrn ə ˈsəksesfəl ˈʌs ˈkəmiːdiən ˈtɔːkɪŋ ˈəbaʊt ˈðɪs/",
      "properNouns": [
        "Steve Byrne",
        "US"
      ],
      "keywords": [
        "successful",
        "comedian",
        "talking"
      ],
      "explanationAi": "Giới thiệu nhân vật khách mời: danh hài Steve Byrne người Mỹ với cụm danh từ 'a successful US comedian'.",
      "tokenCount": 12,
      "wordTimings": [{"word":"Let's","start":142.06,"end":142.24},{"word":"listen","start":142.24,"end":142.48},{"word":"to","start":142.48,"end":142.64},{"word":"Steve","start":142.64,"end":143.04},{"word":"Byrne,","start":143.04,"end":143.44},{"word":"a","start":143.44,"end":143.52},{"word":"successful","start":143.52,"end":144.16},{"word":"US","start":144.16,"end":144.56},{"word":"comedian","start":144.56,"end":145.2},{"word":"talking","start":145.2,"end":145.52},{"word":"about","start":145.52,"end":145.84},{"word":"this.","start":145.84,"end":146.88}]
    },
    {
      "orderIndex": 34,
      "startTime": 147.9,
      "endTime": 156.26,
      "text": "The one single thing an aspiring comedian should do is to write, write, write and talk about the things that make them laugh.",
      "translationVi": "Điều duy nhất mà một diễn viên hài đầy hoài bão nên làm là viết, viết, viết không ngừng và nói về những điều khiến chính bản thân họ bật cười.",
      "ipaUs": "/ðə ˈwʌn ˈsɪŋɡəl ˈθɪŋ ˈæn ˈəspaɪrɪŋ ˈkəmiːdiən ˈʃʊd ˈduː ˈɪz ˈtuː ˈraɪt ˈraɪt ˈraɪt ənd ˈtɔːk ˈəbaʊt ðə ˈθɪŋz ˈðæt ˈmeɪk ˈðem ˈlæf/",
      "properNouns": [],
      "keywords": [
        "aspiring",
        "comedian",
        "write",
        "laugh"
      ],
      "explanationAi": "Tính từ 'aspiring' chỉ người đang nỗ lực đạt được hoài bão trong sự nghiệp. Điệp từ 'write, write, write' nhấn mạnh sự rèn luyện miệt mài.",
      "tokenCount": 23,
      "wordTimings": [{"word":"The","start":147.9,"end":148.16},{"word":"one","start":148.16,"end":148.4},{"word":"single","start":148.4,"end":148.64},{"word":"thing","start":148.64,"end":149.04},{"word":"an","start":149.04,"end":149.2},{"word":"aspiring","start":149.2,"end":149.6},{"word":"comedian","start":149.6,"end":150.16},{"word":"should","start":150.16,"end":150.4},{"word":"do","start":150.4,"end":151.04},{"word":"is","start":151.04,"end":151.28},{"word":"to","start":151.28,"end":151.6},{"word":"write,","start":151.6,"end":152.08},{"word":"write,","start":152.08,"end":152.56},{"word":"write","start":152.56,"end":153.04},{"word":"and","start":153.04,"end":153.6},{"word":"talk","start":153.6,"end":153.84},{"word":"about","start":153.84,"end":154},{"word":"the","start":154,"end":154.16},{"word":"things","start":154.16,"end":154.4},{"word":"that","start":154.4,"end":154.64},{"word":"make","start":154.64,"end":155.6},{"word":"them","start":155.6,"end":155.92},{"word":"laugh.","start":155.92,"end":156.26}]
    },
    {
      "orderIndex": 35,
      "startTime": 156.38,
      "endTime": 159.14,
      "text": "Selfishness – time to be selfish – time to be a little narcissistic.",
      "translationVi": "Sự vị kỷ – đã đến lúc phải biết vị kỷ – đã đến lúc phải tự ái tự tôn một chút.",
      "ipaUs": "/ˈselfɪʃnəs ˈtaɪm ˈtuː ˈbiː ˈselfɪʃ ˈtaɪm ˈtuː ˈbiː ə ˈlɪtəl ˈnɑːrsɪsɪstɪk/",
      "properNouns": [],
      "keywords": [
        "selfishness",
        "selfish",
        "narcissistic"
      ],
      "explanationAi": "Steve Byrne nêu ra triết lý sáng tạo: nghệ sĩ phải xuất phát từ sự say mê cá nhân ('selfish', 'narcissistic') để tạo nét độc đáo.",
      "tokenCount": 11,
      "wordTimings": [{"word":"Selfishness","start":156.38,"end":156.63},{"word":"–","start":156.63,"end":156.88},{"word":"time","start":156.88,"end":157.04},{"word":"to","start":157.04,"end":157.12},{"word":"be","start":157.12,"end":157.28},{"word":"selfish","start":157.28,"end":157.52},{"word":"–","start":157.52,"end":157.76},{"word":"time","start":157.76,"end":157.92},{"word":"to","start":157.92,"end":158},{"word":"be","start":158,"end":158.16},{"word":"a","start":158.16,"end":158.24},{"word":"little","start":158.24,"end":158.4},{"word":"narcissistic.","start":158.4,"end":159.14}]
    },
    {
      "orderIndex": 36,
      "startTime": 159.26,
      "endTime": 162.58,
      "text": "What is it that makes you laugh? Because that will get you closer to finding your voice.",
      "translationVi": "Điều gì là thứ khiến chính bạn bật cười? Bởi vì điều đó sẽ đưa bạn đến gần hơn với việc tìm ra tiếng nói riêng của mình.",
      "ipaUs": "/ˈwʌt ˈɪz ˈɪt ˈðæt ˈmeɪks ˈjuː ˈlæf ˈbɪkɔːz ˈðæt ˈwɪl ˈɡet ˈjuː ˈkloʊsər ˈtuː ˈfaɪndɪŋ ˈjɔːr ˈvɔɪs/",
      "properNouns": [],
      "keywords": [
        "closer",
        "finding",
        "voice"
      ],
      "explanationAi": "Thành ngữ nghệ thuật 'find your voice' chỉ việc khám phá và định hình phong cách biểu diễn độc bản của bản thân.",
      "tokenCount": 17,
      "wordTimings": [{"word":"What","start":159.26,"end":159.36},{"word":"is","start":159.36,"end":159.52},{"word":"it","start":159.52,"end":160.64},{"word":"that","start":160.64,"end":160.88},{"word":"makes","start":160.88,"end":161.12},{"word":"you","start":161.12,"end":161.29},{"word":"laugh?","start":161.29,"end":161.47},{"word":"Because","start":161.47,"end":161.64},{"word":"that","start":161.64,"end":161.81},{"word":"will","start":161.81,"end":161.99},{"word":"get","start":161.99,"end":162.16},{"word":"you","start":162.16,"end":162.23},{"word":"closer","start":162.23,"end":162.3},{"word":"to","start":162.3,"end":162.37},{"word":"finding","start":162.37,"end":162.44},{"word":"your","start":162.44,"end":162.51},{"word":"voice.","start":162.51,"end":162.58}]
    },
    {
      "orderIndex": 37,
      "startTime": 162.7,
      "endTime": 166.08,
      "text": "Because ultimately that's why people come see you.",
      "translationVi": "Bởi vì suy cho cùng, đó chính là lý do vì sao mọi người lại đến xem bạn biểu diễn.",
      "ipaUs": "/ˈbɪkɔːz ˈʌltəmətli ˈðæts ˈwaɪ ˈpiːpəl ˈkʌm ˈsiː ˈjuː/",
      "properNouns": [],
      "keywords": [
        "ultimately",
        "people"
      ],
      "explanationAi": "Trạng từ 'ultimately' nghĩa là xét đến cùng. Khán giả tìm đến một danh hài là vì tiếng nói và phong cách riêng biệt của họ.",
      "tokenCount": 8,
      "wordTimings": [{"word":"Because","start":162.7,"end":162.88},{"word":"ultimately","start":162.88,"end":163.76},{"word":"that's","start":163.76,"end":164},{"word":"why","start":164,"end":164.24},{"word":"people","start":164.24,"end":164.56},{"word":"come","start":164.56,"end":164.88},{"word":"see","start":164.88,"end":165.04},{"word":"you.","start":165.04,"end":166.08}]
    },
    {
      "orderIndex": 38,
      "startTime": 167.66,
      "endTime": 173.54,
      "text": "So comedians need to be selfish and narcissistic – that sounds pretty negative!",
      "translationVi": "Vậy là các nghệ sĩ hài cần phải vị kỷ và tự luyến ư – nghe có vẻ khá tiêu cực đấy chứ!",
      "ipaUs": "/ˈsoʊ ˈkəmiːdiənz ˈniːd ˈtuː ˈbiː ˈselfɪʃ ənd ˈnɑːrsɪsɪstɪk ˈðæt ˈsaʊndz ˈprɪti ˈneɡətɪv/",
      "properNouns": [],
      "keywords": [
        "comedians",
        "selfish",
        "narcissistic",
        "negative"
      ],
      "explanationAi": "'Sounds pretty negative' thể hiện phản ứng bất ngờ khi thấy danh hài khuyến khích đức tính thường bị coi là xấu trong đạo đức.",
      "tokenCount": 12,
      "wordTimings": [{"word":"So","start":167.66,"end":168},{"word":"comedians","start":168,"end":168.72},{"word":"need","start":168.72,"end":168.88},{"word":"to","start":168.88,"end":169.04},{"word":"be","start":169.04,"end":169.28},{"word":"selfish","start":169.28,"end":170},{"word":"and","start":170,"end":170.4},{"word":"narcissistic","start":170.4,"end":171.2},{"word":"–","start":171.2,"end":172},{"word":"that","start":172,"end":172.24},{"word":"sounds","start":172.24,"end":172.56},{"word":"pretty","start":172.56,"end":172.8},{"word":"negative!","start":172.8,"end":173.54}]
    },
    {
      "orderIndex": 39,
      "startTime": 173.66,
      "endTime": 174.98,
      "text": "Yes, it does.",
      "translationVi": "Đúng vậy, nghe đúng là thế.",
      "ipaUs": "/ˈjes ˈɪt ˈdʌz/",
      "properNouns": [],
      "keywords": [
        "agreement",
        "confirmation"
      ],
      "explanationAi": "Câu phụ họa tán đồng của Alice dẫn dắt vào phần giải thích chi tiết ý nghĩa ngữ dụng của từ.",
      "tokenCount": 3,
      "wordTimings": [{"word":"Yes,","start":173.66,"end":173.92},{"word":"it","start":173.92,"end":174.08},{"word":"does.","start":174.08,"end":174.98}]
    },
    {
      "orderIndex": 40,
      "startTime": 175.12,
      "endTime": 182.48,
      "text": "Narcissistic means being too interested in yourself – for example your appearance or other personal qualities.",
      "translationVi": "'Narcissistic' có nghĩa là quá bận tâm đến bản thân – chẳng hạn như ngoại hình hay những phẩm chất cá nhân khác của bạn.",
      "ipaUs": "/ˈnɑːrsɪsɪstɪk ˈmiːnz ˈbiːɪŋ ˈtuː ˈɪntrəstɪd ɪn ˈjərself ˈfɔːr ˈɪɡzæmpəl ˈjɔːr ˈəpɪrəns ˈɔːr ˈʌðər ˈpɜːrsɪnəl ˈkwɑːlətiz/",
      "properNouns": [],
      "keywords": [
        "narcissistic",
        "interested",
        "appearance",
        "qualities"
      ],
      "explanationAi": "Định nghĩa từ vựng: 'narcissistic' (bắt nguồn từ thần thoại chàng Narcissus) miêu tả người quá tự mê đắm ngoại hình và tính cách của mình.",
      "tokenCount": 15,
      "wordTimings": [{"word":"Narcissistic","start":175.12,"end":176.16},{"word":"means","start":176.16,"end":176.56},{"word":"being","start":176.56,"end":176.96},{"word":"too","start":176.96,"end":177.36},{"word":"interested","start":177.36,"end":178},{"word":"in","start":178,"end":178.16},{"word":"yourself","start":178.16,"end":178.56},{"word":"–","start":178.56,"end":178.96},{"word":"for","start":178.96,"end":179.2},{"word":"example","start":179.2,"end":179.6},{"word":"your","start":179.6,"end":179.92},{"word":"appearance","start":179.92,"end":180.56},{"word":"or","start":180.56,"end":180.8},{"word":"other","start":180.8,"end":180.96},{"word":"personal","start":180.96,"end":181.44},{"word":"qualities.","start":181.44,"end":182.48}]
    },
    {
      "orderIndex": 41,
      "startTime": 182.64,
      "endTime": 186.66,
      "text": "And aspiring means wanting to be successful in your chosen career.",
      "translationVi": "Và 'aspiring' có nghĩa là khao khát được thành công trong sự nghiệp mà bạn đã lựa chọn.",
      "ipaUs": "/ənd ˈəspaɪrɪŋ ˈmiːnz ˈwɑːntɪŋ ˈtuː ˈbiː ˈsəksesfəl ɪn ˈjɔːr ˈtʃoʊzən ˈkərɪr/",
      "properNouns": [],
      "keywords": [
        "aspiring",
        "successful",
        "career"
      ],
      "explanationAi": "Định nghĩa 'aspiring': ôm ấp ước mơ và nỗ lực đạt được thành tựu lớn trong một ngành nghề (chosen career).",
      "tokenCount": 11,
      "wordTimings": [{"word":"And","start":182.64,"end":182.88},{"word":"aspiring","start":182.88,"end":183.68},{"word":"means","start":183.68,"end":184.08},{"word":"wanting","start":184.08,"end":184.4},{"word":"to","start":184.4,"end":184.56},{"word":"be","start":184.56,"end":184.72},{"word":"successful","start":184.72,"end":185.28},{"word":"in","start":185.28,"end":185.36},{"word":"your","start":185.36,"end":185.6},{"word":"chosen","start":185.6,"end":186},{"word":"career.","start":186,"end":186.66}]
    },
    {
      "orderIndex": 42,
      "startTime": 186.78,
      "endTime": 191.46,
      "text": "And what does Steve mean when he says comedians need to find their voice?",
      "translationVi": "Thế còn Steve có ý gì khi ông ấy nói rằng các nghệ sĩ hài cần phải tìm ra tiếng nói riêng của họ?",
      "ipaUs": "/ənd ˈwʌt ˈdʌz ˈstiːv ˈmiːn ˈwen ˈhiː ˈsez ˈkəmiːdiənz ˈniːd ˈtuː ˈfaɪnd ˈðer ˈvɔɪs/",
      "properNouns": [
        "Steve"
      ],
      "keywords": [
        "mean",
        "comedians",
        "voice"
      ],
      "explanationAi": "Neil hỏi về ý nghĩa cụ thể của việc 'tìm thấy tiếng nói' (find their voice) trong giới sân khấu biểu diễn.",
      "tokenCount": 14,
      "wordTimings": [{"word":"And","start":186.78,"end":187.04},{"word":"what","start":187.04,"end":187.28},{"word":"does","start":187.28,"end":187.52},{"word":"Steve","start":187.52,"end":188},{"word":"mean","start":188,"end":188.32},{"word":"when","start":188.32,"end":188.48},{"word":"he","start":188.48,"end":188.64},{"word":"says","start":188.64,"end":189.04},{"word":"comedians","start":189.04,"end":189.68},{"word":"need","start":189.68,"end":189.92},{"word":"to","start":189.92,"end":190.16},{"word":"find","start":190.16,"end":190.56},{"word":"their","start":190.56,"end":190.96},{"word":"voice?","start":190.96,"end":191.46}]
    },
    {
      "orderIndex": 43,
      "startTime": 191.58,
      "endTime": 199.06,
      "text": "Well, he means they need to talk about what they think in a way that's unique – meaning unusual or special – to them.",
      "translationVi": "À, ông ấy muốn nói rằng họ cần phải giãi bày những suy nghĩ của mình theo cách độc nhất vô nhị – nghĩa là khác thường hay đặc biệt – mang dấu ấn của riêng họ.",
      "ipaUs": "/ˈwel ˈhiː ˈmiːnz ˈðeɪ ˈniːd ˈtuː ˈtɔːk ˈəbaʊt ˈwʌt ˈðeɪ ˈθɪŋk ɪn ə ˈweɪ ˈðæts ˈjuniːk ˈmiːnɪŋ ˈənjuːʒuːəl ˈɔːr ˈspeʃəl ˈtuː ˈðem/",
      "properNouns": [],
      "keywords": [
        "unique",
        "unusual",
        "special"
      ],
      "explanationAi": "'Unique' (độc nhất) được làm rõ thông qua hai từ đồng nghĩa 'unusual' (khác lạ) và 'special' (đặc biệt).",
      "tokenCount": 22,
      "wordTimings": [{"word":"Well,","start":191.58,"end":192},{"word":"he","start":192,"end":192.24},{"word":"means","start":192.24,"end":192.56},{"word":"they","start":192.56,"end":192.8},{"word":"need","start":192.8,"end":192.96},{"word":"to","start":192.96,"end":193.12},{"word":"talk","start":193.12,"end":193.36},{"word":"about","start":193.36,"end":193.68},{"word":"what","start":193.68,"end":193.84},{"word":"they","start":193.84,"end":194.16},{"word":"think","start":194.16,"end":194.48},{"word":"in","start":194.48,"end":194.64},{"word":"a","start":194.64,"end":194.72},{"word":"way","start":194.72,"end":194.96},{"word":"that's","start":194.96,"end":195.36},{"word":"unique","start":195.36,"end":195.8},{"word":"–","start":195.8,"end":196.24},{"word":"meaning","start":196.24,"end":196.72},{"word":"unusual","start":196.72,"end":197.44},{"word":"or","start":197.44,"end":197.6},{"word":"special","start":197.6,"end":197.96},{"word":"–","start":197.96,"end":198.32},{"word":"to","start":198.32,"end":198.48},{"word":"them.","start":198.48,"end":199.06}]
    },
    {
      "orderIndex": 44,
      "startTime": 199.18,
      "endTime": 206.4,
      "text": "OK. Let's listen to Steve again talking about turning 40 and what he finds funny about that.",
      "translationVi": "Được rồi. Hãy cùng nghe Steve chia sẻ tiếp về việc bước sang tuổi 40 và điều ông ấy thấy hài hước về điều đó nhé.",
      "ipaUs": "/ˈoʊkeɪ ˈlets ˈlɪsən ˈtuː ˈstiːv ˈəɡen ˈtɔːkɪŋ ˈəbaʊt ˈtɜːrnɪŋ 40 ənd ˈwʌt ˈhiː ˈfaɪndz ˈfʌni ˈəbaʊt ˈðæt/",
      "properNouns": [
        "Steve"
      ],
      "keywords": [
        "turning",
        "funny"
      ],
      "explanationAi": "Cụm 'turning 40' diễn tả cột mốc bước sang tuổi tứ tuần. 'What he finds funny' chỉ những góc nhìn trào phúng cá nhân.",
      "tokenCount": 17,
      "wordTimings": [{"word":"OK.","start":199.18,"end":199.6},{"word":"Let's","start":199.6,"end":199.84},{"word":"listen","start":199.84,"end":200.16},{"word":"to","start":200.16,"end":200.32},{"word":"Steve","start":200.32,"end":200.72},{"word":"again","start":200.72,"end":201.2},{"word":"talking","start":201.2,"end":201.68},{"word":"about","start":201.68,"end":202.16},{"word":"turning","start":202.16,"end":202.8},{"word":"40","start":202.8,"end":203.52},{"word":"and","start":203.52,"end":203.68},{"word":"what","start":203.68,"end":203.92},{"word":"he","start":203.92,"end":204.16},{"word":"finds","start":204.16,"end":204.64},{"word":"funny","start":204.64,"end":204.96},{"word":"about","start":204.96,"end":205.36},{"word":"that.","start":205.36,"end":206.4}]
    },
    {
      "orderIndex": 45,
      "startTime": 207.1,
      "endTime": 211.46,
      "text": "When you turn 40 you will hear this in your life and hopefully you'll hear it the rest of your life.",
      "translationVi": "Khi bạn bước sang tuổi 40, bạn sẽ nghe thấy điều này trong đời và hy vọng rằng bạn sẽ còn được nghe nó trong suốt quãng đời còn lại.",
      "ipaUs": "/ˈwen ˈjuː ˈtɜːrn 40 ˈjuː ˈwɪl ˈhiːr ˈðɪs ɪn ˈjɔːr ˈlaɪf ənd ˈhoʊpfəli ˈjuːl ˈhiːr ˈɪt ðə ˈrest ˈʌv ˈjɔːr ˈlaɪf/",
      "properNouns": [],
      "keywords": [
        "turn",
        "hear",
        "hopefully",
        "rest"
      ],
      "explanationAi": "Steve Byrne mở đầu tiết mục hài độc thoại bằng quan sát thực tế về những lời nhận xét tuổi tác.",
      "tokenCount": 21,
      "wordTimings": [{"word":"When","start":207.1,"end":207.36},{"word":"you","start":207.36,"end":207.52},{"word":"turn","start":207.52,"end":207.92},{"word":"40","start":207.92,"end":208.24},{"word":"you","start":208.24,"end":208.4},{"word":"will","start":208.4,"end":208.56},{"word":"hear","start":208.56,"end":208.72},{"word":"this","start":208.72,"end":208.88},{"word":"in","start":208.88,"end":208.96},{"word":"your","start":208.96,"end":209.04},{"word":"life","start":209.04,"end":209.28},{"word":"and","start":209.28,"end":209.36},{"word":"hopefully","start":209.36,"end":209.76},{"word":"you'll","start":209.76,"end":209.92},{"word":"hear","start":209.92,"end":210.08},{"word":"it","start":210.08,"end":210.16},{"word":"the","start":210.16,"end":210.32},{"word":"rest","start":210.32,"end":210.64},{"word":"of","start":210.64,"end":210.8},{"word":"your","start":210.8,"end":210.96},{"word":"life.","start":210.96,"end":211.46}]
    },
    {
      "orderIndex": 46,
      "startTime": 211.58,
      "endTime": 216.98,
      "text": "'You look good for 40. You look good for 52. You look great for 63.'",
      "translationVi": "'Trông anh phong độ so với tuổi 40 đấy. Trông anh tuyệt so với tuổi 52. Trông cụ vẫn tuyệt vời so với tuổi 63.'",
      "ipaUs": "/ˈjuː ˈlʊk ˈɡʊd ˈfɔːr 40 ˈjuː ˈlʊk ˈɡʊd ˈfɔːr 52 ˈjuː ˈlʊk ˈɡreɪt ˈfɔːr 63/",
      "properNouns": [],
      "keywords": [
        "look",
        "good",
        "great"
      ],
      "explanationAi": "Lối dùng giới từ 'for' chỉ sự so sánh tương quan: đẹp/trẻ trung so với độ tuổi già đi.",
      "tokenCount": 15,
      "wordTimings": [{"word":"'You","start":211.58,"end":211.68},{"word":"look","start":211.68,"end":211.92},{"word":"good","start":211.92,"end":212.16},{"word":"for","start":212.16,"end":212.32},{"word":"40.","start":212.32,"end":213.6},{"word":"You","start":213.6,"end":213.76},{"word":"look","start":213.76,"end":214},{"word":"good","start":214,"end":214.24},{"word":"for","start":214.24,"end":214.4},{"word":"52.","start":214.4,"end":215.12},{"word":"You","start":215.12,"end":215.28},{"word":"look","start":215.28,"end":215.44},{"word":"great","start":215.44,"end":215.76},{"word":"for","start":215.76,"end":215.92},{"word":"63.'","start":215.92,"end":216.98}]
    },
    {
      "orderIndex": 47,
      "startTime": 217.1,
      "endTime": 220.4,
      "text": "You never hear that when you're young. You never hear: 'You look good for 19.'",
      "translationVi": "Bạn không bao giờ nghe thấy điều đó khi còn trẻ. Bạn chẳng bao giờ nghe ai bảo: 'Trông cậu được đấy so với tuổi 19'.",
      "ipaUs": "/ˈjuː ˈnevər ˈhiːr ˈðæt ˈwen ˈjʊr ˈjʌŋ ˈjuː ˈnevər ˈhiːr ˈjuː ˈlʊk ˈɡʊd ˈfɔːr 19/",
      "properNouns": [],
      "keywords": [
        "never",
        "young"
      ],
      "explanationAi": "Nghệ thuật tương phản gây cười: thanh niên tuổi 19 không ai khen là 'nhìn được so với tuổi' vì sự tươi trẻ là tất yếu.",
      "tokenCount": 15,
      "wordTimings": [{"word":"You","start":217.1,"end":217.2},{"word":"never","start":217.2,"end":217.36},{"word":"hear","start":217.36,"end":217.52},{"word":"that","start":217.52,"end":217.68},{"word":"when","start":217.68,"end":217.84},{"word":"you're","start":217.84,"end":217.92},{"word":"young.","start":217.92,"end":218.16},{"word":"You","start":218.16,"end":218.32},{"word":"never","start":218.32,"end":218.48},{"word":"hear:","start":218.48,"end":218.64},{"word":"'You","start":218.64,"end":218.8},{"word":"look","start":218.8,"end":218.96},{"word":"good","start":218.96,"end":219.2},{"word":"for","start":219.2,"end":219.36},{"word":"19.'","start":219.36,"end":220.4}]
    },
    {
      "orderIndex": 48,
      "startTime": 221.26,
      "endTime": 226,
      "text": "You think there's gonna be some secret potion or some magic shortcut to it all.",
      "translationVi": "Bạn tưởng rằng sẽ có một thứ thuốc tiên bí mật hay con đường tắt diệu kỳ nào đó cho tất cả những điều này.",
      "ipaUs": "/ˈjuː ˈθɪŋk ˈðerz ˈɡənə ˈbiː ˈsʌm ˈsiːkrət ˈpoʊʃən ˈɔːr ˈsʌm ˈmædʒɪk ˈʃɔːrtkʌt ˈtuː ˈɪt ˈɔːl/",
      "properNouns": [],
      "keywords": [
        "secret",
        "potion",
        "magic",
        "shortcut"
      ],
      "explanationAi": "Ẩn dụ 'secret potion' (thần dược bí mật) và 'magic shortcut' (đường tắt mầu nhiệm) chỉ ảo tưởng muốn thành công không tốn công sức.",
      "tokenCount": 15,
      "wordTimings": [{"word":"You","start":221.26,"end":221.52},{"word":"think","start":221.52,"end":221.68},{"word":"there's","start":221.68,"end":221.84},{"word":"gonna","start":221.84,"end":222},{"word":"be","start":222,"end":222.08},{"word":"some","start":222.08,"end":222.32},{"word":"secret","start":222.32,"end":222.8},{"word":"potion","start":222.8,"end":223.12},{"word":"or","start":223.12,"end":223.36},{"word":"some","start":223.36,"end":223.6},{"word":"magic","start":223.6,"end":224.08},{"word":"shortcut","start":224.08,"end":224.64},{"word":"to","start":224.64,"end":224.8},{"word":"it","start":224.8,"end":224.96},{"word":"all.","start":224.96,"end":226}]
    },
    {
      "orderIndex": 49,
      "startTime": 226.22,
      "endTime": 229.44,
      "text": "It's writing and getting up on stage.",
      "translationVi": "Tất cả chỉ là viết lách và bước lên sân khấu biểu diễn.",
      "ipaUs": "/ˈɪts ˈraɪtɪŋ ənd ˈɡetɪŋ ˈʌp ˈɑːn ˈsteɪdʒ/",
      "properNouns": [],
      "keywords": [
        "writing",
        "stage"
      ],
      "explanationAi": "Bản chất nghề nghiệp hài kịch: lao động viết kịch bản hàng ngày và sự dũng cảm bước lên sân khấu đối diện khán giả.",
      "tokenCount": 7,
      "wordTimings": [{"word":"It's","start":226.22,"end":227.2},{"word":"writing","start":227.2,"end":227.68},{"word":"and","start":227.68,"end":227.84},{"word":"getting","start":227.84,"end":228.08},{"word":"up","start":228.08,"end":228.24},{"word":"on","start":228.24,"end":228.4},{"word":"stage.","start":228.4,"end":229.44}]
    },
    {
      "orderIndex": 50,
      "startTime": 229.66,
      "endTime": 233.7,
      "text": "It takes a lot of perseverance and it's such a competitive occupation.",
      "translationVi": "Nó đòi hỏi rất nhiều sự kiên trì bền bỉ và đó là một nghề nghiệp có tính cạnh tranh khốc liệt như vậy đấy.",
      "ipaUs": "/ˈɪt ˈteɪks ə ˈlɑːt ˈʌv ˈpɜːrsəvɪrəns ənd ˈɪts ˈsʌtʃ ə ˈkəmpetətɪv ˈɑːkjəpeɪʃən/",
      "properNouns": [],
      "keywords": [
        "perseverance",
        "competitive",
        "occupation"
      ],
      "explanationAi": "'Perseverance' (tính kiên nhẫn vượt khó) và 'competitive occupation' (nghề nghiệp cạnh tranh gay gắt đào thải cao).",
      "tokenCount": 12,
      "wordTimings": [{"word":"It","start":229.66,"end":229.92},{"word":"takes","start":229.92,"end":230.16},{"word":"a","start":230.16,"end":230.24},{"word":"lot","start":230.24,"end":230.4},{"word":"of","start":230.4,"end":230.48},{"word":"perseverance","start":230.48,"end":231.2},{"word":"and","start":231.2,"end":231.92},{"word":"it's","start":231.92,"end":232},{"word":"such","start":232,"end":232.24},{"word":"a","start":232.24,"end":232.32},{"word":"competitive","start":232.32,"end":232.88},{"word":"occupation.","start":232.88,"end":233.7}]
    },
    {
      "orderIndex": 51,
      "startTime": 233.82,
      "endTime": 235.92,
      "text": "You know, you've just got to outwork everybody.",
      "translationVi": "Bạn biết đấy, bạn buộc phải làm việc chăm chỉ vượt qua tất cả mọi người.",
      "ipaUs": "/ˈjuː ˈnoʊ ˈjuːv ˈdʒʌst ˈɡɑːt ˈtuː ˌaʊtˈwɜːrk ˈevribɑːdi/",
      "properNouns": [],
      "keywords": [
        "outwork",
        "everybody"
      ],
      "explanationAi": "Động từ 'outwork' mang nghĩa nỗ lực lao động nhiều hơn, chăm chỉ hơn tất cả những người khác.",
      "tokenCount": 8,
      "wordTimings": [{"word":"You","start":233.82,"end":233.91},{"word":"know,","start":233.91,"end":233.99},{"word":"you've","start":233.99,"end":234.08},{"word":"just","start":234.08,"end":234.24},{"word":"got","start":234.24,"end":234.36},{"word":"to","start":234.36,"end":234.48},{"word":"outwork","start":234.48,"end":234.88},{"word":"everybody.","start":234.88,"end":235.92}]
    },
    {
      "orderIndex": 52,
      "startTime": 237.34,
      "endTime": 240.34,
      "text": "Well, we heard Steve making his audience laugh there.",
      "translationVi": "Chà, chúng ta vừa nghe Steve chọc cười khán giả của ông ấy ở đoạn vừa rồi.",
      "ipaUs": "/ˈwel ˈwiː ˈhɜːrd ˈstiːv ˈmeɪkɪŋ ˈhɪz ˈɑːdiəns ˈlæf ˈðer/",
      "properNouns": [
        "Steve"
      ],
      "keywords": [
        "audience",
        "laugh"
      ],
      "explanationAi": "Cấu trúc 'hear someone doing something' chỉ việc chứng kiến/nghe thấy hành động đang diễn ra.",
      "tokenCount": 9,
      "wordTimings": [{"word":"Well,","start":237.34,"end":237.68},{"word":"we","start":237.68,"end":237.92},{"word":"heard","start":237.92,"end":238.16},{"word":"Steve","start":238.16,"end":238.56},{"word":"making","start":238.56,"end":238.88},{"word":"his","start":238.88,"end":239.2},{"word":"audience","start":239.2,"end":239.76},{"word":"laugh","start":239.76,"end":240.08},{"word":"there.","start":240.08,"end":240.34}]
    },
    {
      "orderIndex": 53,
      "startTime": 240.46,
      "endTime": 244.5,
      "text": "And by the way, Alice, you look fantastic for 40.",
      "translationVi": "Và nhân tiện thì, Alice, trông bạn vẫn vô cùng tuyệt vời so với tuổi 40 đấy nhé.",
      "ipaUs": "/ənd ˈbaɪ ðə ˈweɪ ˈæləs ˈjuː ˈlʊk ˈfæntæstɪk ˈfɔːr 40/",
      "properNouns": [
        "Alice"
      ],
      "keywords": [
        "fantastic"
      ],
      "explanationAi": "Neil áp dụng ngay câu đùa của Steve để trêu chọc tuổi tác của Alice, tạo tình huống hài hước giữa hai người bạn dẫn.",
      "tokenCount": 10,
      "wordTimings": [{"word":"And","start":240.46,"end":240.8},{"word":"by","start":240.8,"end":241.04},{"word":"the","start":241.04,"end":241.12},{"word":"way,","start":241.12,"end":241.28},{"word":"Alice,","start":241.28,"end":241.92},{"word":"you","start":241.92,"end":242.16},{"word":"look","start":242.16,"end":242.4},{"word":"fantastic","start":242.4,"end":243.36},{"word":"for","start":243.36,"end":243.6},{"word":"40.","start":243.6,"end":244.5}]
    },
    {
      "orderIndex": 54,
      "startTime": 244.64,
      "endTime": 248.18,
      "text": "That's not funny, Neil. I'm only 39 and you know it!",
      "translationVi": "Chẳng buồn cười chút nào đâu, Neil. Tôi mới chỉ 39 tuổi thôi và bạn thừa biết điều đó mà!",
      "ipaUs": "/ˈðæts ˈnɑːt ˈfʌni ˈniːl ˈaɪm ˈoʊnli 39 ənd ˈjuː ˈnoʊ ˈɪt/",
      "properNouns": [
        "Neil"
      ],
      "keywords": [
        "funny"
      ],
      "explanationAi": "Alice lập tức đính chính tuổi thật của mình chưa tới 40, phản bác trò trêu đùa của Neil.",
      "tokenCount": 11,
      "wordTimings": [{"word":"That's","start":244.64,"end":244.88},{"word":"not","start":244.88,"end":245.12},{"word":"funny,","start":245.12,"end":245.44},{"word":"Neil.","start":245.44,"end":246},{"word":"I'm","start":246,"end":246.16},{"word":"only","start":246.16,"end":246.4},{"word":"39","start":246.4,"end":246.96},{"word":"and","start":246.96,"end":247.12},{"word":"you","start":247.12,"end":247.28},{"word":"know","start":247.28,"end":247.52},{"word":"it!","start":247.52,"end":248.18}]
    },
    {
      "orderIndex": 55,
      "startTime": 248.3,
      "endTime": 254.42,
      "text": "Anyway, moving on, Steve says there's no magic potion or shortcut to success.",
      "translationVi": "Dù sao đi nữa, chuyển sang phần tiếp theo, Steve nói rằng không có thần dược hay con đường tắt nào dẫn tới thành công cả.",
      "ipaUs": "/ˈeniweɪ ˈmuːvɪŋ ˈɑːn ˈstiːv ˈsez ˈðerz ˈnoʊ ˈmædʒɪk ˈpoʊʃən ˈɔːr ˈʃɔːrtkʌt ˈtuː ˈsəkses/",
      "properNouns": [
        "Steve"
      ],
      "keywords": [
        "magic",
        "potion",
        "shortcut",
        "success"
      ],
      "explanationAi": "Alice chuyển chủ đề ('moving on') và tổng kết lại bài học cốt lõi: thành công không có lối đi tắt.",
      "tokenCount": 13,
      "wordTimings": [{"word":"Anyway,","start":248.3,"end":249.12},{"word":"moving","start":249.12,"end":249.6},{"word":"on,","start":249.6,"end":250.32},{"word":"Steve","start":250.32,"end":250.72},{"word":"says","start":250.72,"end":251.12},{"word":"there's","start":251.12,"end":251.44},{"word":"no","start":251.44,"end":251.68},{"word":"magic","start":251.68,"end":252.08},{"word":"potion","start":252.08,"end":252.56},{"word":"or","start":252.56,"end":252.8},{"word":"shortcut","start":252.8,"end":253.36},{"word":"to","start":253.36,"end":253.52},{"word":"success.","start":253.52,"end":254.42}]
    },
    {
      "orderIndex": 56,
      "startTime": 254.56,
      "endTime": 257.7,
      "text": "You have to work hard – it doesn't happen by itself.",
      "translationVi": "Bạn phải làm việc chăm chỉ – thành công không bao giờ tự nhiên ập đến.",
      "ipaUs": "/ˈjuː ˈhæv ˈtuː ˈwɜːrk ˈhɑːrd ˈɪt ˈdʌzənt ˈhæpən ˈbaɪ ˈɪtself/",
      "properNouns": [],
      "keywords": [
        "work",
        "hard",
        "happen"
      ],
      "explanationAi": "'Happen by itself' chỉ việc cái gì đó tự nhiên xảy ra mà không cần nỗ lực hay sự tác động.",
      "tokenCount": 10,
      "wordTimings": [{"word":"You","start":254.56,"end":254.72},{"word":"have","start":254.72,"end":254.88},{"word":"to","start":254.88,"end":255.04},{"word":"work","start":255.04,"end":255.36},{"word":"hard","start":255.36,"end":255.64},{"word":"–","start":255.64,"end":255.92},{"word":"it","start":255.92,"end":256.08},{"word":"doesn't","start":256.08,"end":256.32},{"word":"happen","start":256.32,"end":256.64},{"word":"by","start":256.64,"end":256.8},{"word":"itself.","start":256.8,"end":257.7}]
    },
    {
      "orderIndex": 57,
      "startTime": 257.84,
      "endTime": 262.98,
      "text": "And perseverance means to keep on trying to achieve something even when it's difficult.",
      "translationVi": "Và 'perseverance' có nghĩa là tiếp tục kiên trì cố gắng đạt được điều gì đó ngay cả khi gặp muôn vàn khó khăn.",
      "ipaUs": "/ənd ˈpɜːrsəvɪrəns ˈmiːnz ˈtuː ˈkiːp ˈɑːn ˈtraɪɪŋ ˈtuː ˈətʃiːv ˈsʌmθɪŋ ˈiːvɪn ˈwen ˈɪts ˈdɪfəkəlt/",
      "properNouns": [],
      "keywords": [
        "perseverance",
        "trying",
        "achieve",
        "difficult"
      ],
      "explanationAi": "Định nghĩa từ vựng trọng tâm: 'perseverance' là tính nhẫn nại, kiên trì theo đuổi mục đích tới cùng bất chấp gian nan.",
      "tokenCount": 14,
      "wordTimings": [{"word":"And","start":257.84,"end":258.24},{"word":"perseverance","start":258.24,"end":259.2},{"word":"means","start":259.2,"end":259.6},{"word":"to","start":259.6,"end":259.76},{"word":"keep","start":259.76,"end":260},{"word":"on","start":260,"end":260.32},{"word":"trying","start":260.32,"end":260.64},{"word":"to","start":260.64,"end":260.8},{"word":"achieve","start":260.8,"end":261.2},{"word":"something","start":261.2,"end":261.68},{"word":"even","start":261.68,"end":262},{"word":"when","start":262,"end":262.16},{"word":"it's","start":262.16,"end":262.4},{"word":"difficult.","start":262.4,"end":262.98}]
    },
    {
      "orderIndex": 58,
      "startTime": 263.1,
      "endTime": 268.98,
      "text": "He says you have to outwork everybody – which means to work harder than everybody else.",
      "translationVi": "Ông ấy nói bạn phải 'outwork everybody' – có nghĩa là làm việc nỗ lực và chăm chỉ hơn bất kỳ ai khác.",
      "ipaUs": "/ˈhiː ˈsez ˈjuː ˈhæv ˈtuː ˌaʊtˈwɜːrk ˈevribɑːdi ˈwɪtʃ ˈmiːnz ˈtuː ˈwɜːrk ˈhɑːrdər ˈðæn ˈevribɑːdi ˈels/",
      "properNouns": [],
      "keywords": [
        "outwork",
        "harder",
        "everybody"
      ],
      "explanationAi": "Định nghĩa 'outwork everybody': nỗ lực lao động và cống hiến vượt trên toàn bộ các đối thủ cùng lĩnh vực.",
      "tokenCount": 15,
      "wordTimings": [{"word":"He","start":263.1,"end":263.28},{"word":"says","start":263.28,"end":263.6},{"word":"you","start":263.6,"end":263.84},{"word":"have","start":263.84,"end":264},{"word":"to","start":264,"end":264.52},{"word":"outwork","start":264.52,"end":265.04},{"word":"everybody","start":265.04,"end":265.44},{"word":"–","start":265.44,"end":265.84},{"word":"which","start":265.84,"end":266.08},{"word":"means","start":266.08,"end":266.32},{"word":"to","start":266.32,"end":266.48},{"word":"work","start":266.48,"end":266.8},{"word":"harder","start":266.8,"end":267.28},{"word":"than","start":267.28,"end":267.52},{"word":"everybody","start":267.52,"end":268.08},{"word":"else.","start":268.08,"end":268.98}]
    },
    {
      "orderIndex": 59,
      "startTime": 269.12,
      "endTime": 272.34,
      "text": "Steve certainly doesn't make comedy sound much fun, does he?",
      "translationVi": "Steve quả thực không làm cho nghề hài kịch nghe có vẻ vui vẻ cho lắm, phải không nào?",
      "ipaUs": "/ˈstiːv ˈsɜːrtənli ˈdʌzənt ˈmeɪk ˈkɑːmədi ˈsaʊnd ˈmʌtʃ ˈfʌn ˈdʌz ˈhiː/",
      "properNouns": [
        "Steve"
      ],
      "keywords": [
        "comedy",
        "fun"
      ],
      "explanationAi": "Câu hỏi đuôi 'does he?' bày tỏ cảm nhận rằng phía sau ánh hào quang sân khấu là sự lao động gian nan, mệt nhọc.",
      "tokenCount": 10,
      "wordTimings": [{"word":"Steve","start":269.12,"end":269.52},{"word":"certainly","start":269.52,"end":269.92},{"word":"doesn't","start":269.92,"end":270.16},{"word":"make","start":270.16,"end":270.4},{"word":"comedy","start":270.4,"end":270.8},{"word":"sound","start":270.8,"end":271.04},{"word":"much","start":271.04,"end":271.36},{"word":"fun,","start":271.36,"end":271.68},{"word":"does","start":271.68,"end":271.92},{"word":"he?","start":271.92,"end":272.34}]
    },
    {
      "orderIndex": 60,
      "startTime": 272.46,
      "endTime": 279.94,
      "text": "No. In fact some people say there's a connection between depression and comedy – that comedians can be introverted and depressive.",
      "translationVi": "Đúng thế. Trên thực tế một số người nói rằng có mối liên hệ giữa bệnh trầm cảm và hài kịch – rằng các danh hài có thể rất hướng nội và dễ u uất.",
      "ipaUs": "/ˈnoʊ ɪn ˈfækt ˈsʌm ˈpiːpəl ˈseɪ ˈðerz ə ˈkənekʃən ˈbɪtwiːn ˈdɪpreʃən ənd ˈkɑːmədi ˈðæt ˈkəmiːdiənz ˈkæn ˈbiː ˈɪntroʊvɜːrtɪd ənd ˈdɪpresɪv/",
      "properNouns": [],
      "keywords": [
        "connection",
        "depression",
        "comedy",
        "introverted",
        "depressive"
      ],
      "explanationAi": "Mối nghịch lý tâm lý học sâu sắc: nghệ sĩ làm người khác cười thường phải đối mặt với nỗi u sầu, hướng nội và chứng trầm cảm.",
      "tokenCount": 20,
      "wordTimings": [{"word":"No.","start":272.46,"end":272.96},{"word":"In","start":272.96,"end":273.12},{"word":"fact","start":273.12,"end":273.52},{"word":"some","start":273.52,"end":273.76},{"word":"people","start":273.76,"end":274.16},{"word":"say","start":274.16,"end":274.4},{"word":"there's","start":274.4,"end":274.64},{"word":"a","start":274.64,"end":274.72},{"word":"connection","start":274.72,"end":275.28},{"word":"between","start":275.28,"end":275.68},{"word":"depression","start":275.68,"end":276.32},{"word":"and","start":276.32,"end":276.48},{"word":"comedy","start":276.48,"end":276.84},{"word":"–","start":276.84,"end":277.2},{"word":"that","start":277.2,"end":277.36},{"word":"comedians","start":277.36,"end":278},{"word":"can","start":278,"end":278.16},{"word":"be","start":278.16,"end":278.4},{"word":"introverted","start":278.4,"end":279.04},{"word":"and","start":279.04,"end":279.2},{"word":"depressive.","start":279.2,"end":279.94}]
    },
    {
      "orderIndex": 61,
      "startTime": 280.06,
      "endTime": 281.36,
      "text": "Is that right?",
      "translationVi": "Có đúng thế không nhỉ?",
      "ipaUs": "/ˈɪz ˈðæt ˈraɪt/",
      "properNouns": [],
      "keywords": [
        "right"
      ],
      "explanationAi": "Câu hỏi bày tỏ sự ngạc nhiên trước nghịch lý về thế giới nội tâm của các danh hài.",
      "tokenCount": 3,
      "wordTimings": [{"word":"Is","start":280.06,"end":280.19},{"word":"that","start":280.19,"end":280.32},{"word":"right?","start":280.32,"end":281.36}]
    },
    {
      "orderIndex": 62,
      "startTime": 281.5,
      "endTime": 288.26,
      "text": "Introverts are generally quiet people who are more interested in their own thoughts and feelings than in spending time with other people.",
      "translationVi": "Người hướng nội thường là những người trầm tính, những người quan tâm đến suy nghĩ và cảm xúc nội tâm của chính mình nhiều hơn là giao lưu cùng người khác.",
      "ipaUs": "/introverts ˈɑːr ˈdʒenərəli ˈkwaɪət ˈpiːpəl ˈhuː ˈɑːr ˈmɔːr ˈɪntrəstɪd ɪn ˈðer ˈoʊn ˈθɔːts ənd ˈfiːlɪŋz ˈðæn ɪn ˈspendɪŋ ˈtaɪm ˈwɪð ˈʌðər ˈpiːpəl/",
      "properNouns": [],
      "keywords": [
        "introverts",
        "quiet",
        "thoughts",
        "feelings",
        "spending"
      ],
      "explanationAi": "Định nghĩa học thuật về 'introverts' (người hướng nội): những người thích sự yên tĩnh và suy tư nội tâm.",
      "tokenCount": 22,
      "wordTimings": [{"word":"Introverts","start":281.5,"end":282.16},{"word":"are","start":282.16,"end":282.32},{"word":"generally","start":282.32,"end":282.72},{"word":"quiet","start":282.72,"end":283.12},{"word":"people","start":283.12,"end":283.6},{"word":"who","start":283.6,"end":283.84},{"word":"are","start":283.84,"end":283.92},{"word":"more","start":283.92,"end":284.16},{"word":"interested","start":284.16,"end":284.64},{"word":"in","start":284.64,"end":284.72},{"word":"their","start":284.72,"end":284.96},{"word":"own","start":284.96,"end":285.2},{"word":"thoughts","start":285.2,"end":285.6},{"word":"and","start":285.6,"end":285.76},{"word":"feelings","start":285.76,"end":286.16},{"word":"than","start":286.16,"end":286.32},{"word":"in","start":286.32,"end":286.48},{"word":"spending","start":286.48,"end":286.96},{"word":"time","start":286.96,"end":287.2},{"word":"with","start":287.2,"end":287.36},{"word":"other","start":287.36,"end":287.6},{"word":"people.","start":287.6,"end":288.26}]
    },
    {
      "orderIndex": 63,
      "startTime": 288.38,
      "endTime": 294.56,
      "text": "Yes, you'd think that most comedians would be extroverts – people who are lively and enjoy the company of others.",
      "translationVi": "Đúng vậy, bạn hẳn sẽ nghĩ rằng hầu hết nghệ sĩ hài đều là người hướng ngoại – những người hoạt bát và yêu thích sự hiện diện bên cạnh những người khác.",
      "ipaUs": "/ˈjes ˈjuːd ˈθɪŋk ˈðæt ˈmoʊst ˈkəmiːdiənz ˈwʊd ˈbiː extroverts ˈpiːpəl ˈhuː ˈɑːr ˈlaɪvli ənd ˈendʒɔɪ ðə ˈkʌmpəniː ˈʌv ˈʌðərz/",
      "properNouns": [],
      "keywords": [
        "extroverts",
        "lively",
        "company"
      ],
      "explanationAi": "Định nghĩa 'extroverts' (người hướng ngoại). 'Enjoy the company of others' nghĩa là thích tụ tập, vui vầy cùng bạn bè.",
      "tokenCount": 19,
      "wordTimings": [{"word":"Yes,","start":288.38,"end":288.64},{"word":"you'd","start":288.64,"end":288.88},{"word":"think","start":288.88,"end":289.12},{"word":"that","start":289.12,"end":289.36},{"word":"most","start":289.36,"end":289.6},{"word":"comedians","start":289.6,"end":290.16},{"word":"would","start":290.16,"end":290.32},{"word":"be","start":290.32,"end":290.56},{"word":"extroverts","start":290.56,"end":291.04},{"word":"–","start":291.04,"end":291.52},{"word":"people","start":291.52,"end":291.76},{"word":"who","start":291.76,"end":291.92},{"word":"are","start":291.92,"end":292},{"word":"lively","start":292,"end":292.4},{"word":"and","start":292.4,"end":292.56},{"word":"enjoy","start":292.56,"end":292.88},{"word":"the","start":292.88,"end":292.96},{"word":"company","start":292.96,"end":293.36},{"word":"of","start":293.36,"end":293.52},{"word":"others.","start":293.52,"end":294.56}]
    },
    {
      "orderIndex": 64,
      "startTime": 294.7,
      "endTime": 299.22,
      "text": "OK I think it's time for the answer to our quiz question, Neil.",
      "translationVi": "Được rồi, tôi nghĩ đã đến lúc công bố câu trả lời cho câu đố của chúng ta hôm nay, Neil à.",
      "ipaUs": "/ˈoʊkeɪ ˈaɪ ˈθɪŋk ˈɪts ˈtaɪm ˈfɔːr ðə ˈænsər ˈtuː ˈaʊər ˈkwɪz ˈkwestʃən ˈniːl/",
      "properNouns": [
        "Neil"
      ],
      "keywords": [
        "answer",
        "quiz",
        "question"
      ],
      "explanationAi": "Alice thông báo chuyển sang phần giải đáp câu đố đầu giờ.",
      "tokenCount": 13,
      "wordTimings": [{"word":"OK","start":294.7,"end":295.28},{"word":"I","start":295.28,"end":295.52},{"word":"think","start":295.52,"end":295.76},{"word":"it's","start":295.76,"end":295.92},{"word":"time","start":295.92,"end":296.16},{"word":"for","start":296.16,"end":296.32},{"word":"the","start":296.32,"end":296.48},{"word":"answer","start":296.48,"end":296.88},{"word":"to","start":296.88,"end":297.2},{"word":"our","start":297.2,"end":297.44},{"word":"quiz","start":297.44,"end":297.84},{"word":"question,","start":297.84,"end":298.32},{"word":"Neil.","start":298.32,"end":299.22}]
    },
    {
      "orderIndex": 65,
      "startTime": 299.36,
      "endTime": 312.48,
      "text": "I asked: Which Greek word means the study of laughter and its effects on the body? Is it a) risology, b) gelotology? or c) comology?",
      "translationVi": "Tôi đã hỏi: Từ gốc Hy Lạp nào có nghĩa là ngành nghiên cứu tiếng cười và các tác động của nó lên cơ thể? Đó là a) risology, b) gelotology, hay c) comology?",
      "ipaUs": "/ˈaɪ ˈæskt ˈwɪtʃ ˈɡriːk ˈwɜːrd ˈmiːnz ðə ˈstʌdi ˈʌv ˈlæftər ənd ˈɪts ˈɪfekts ˈɑːn ðə ˈbɑːdi ˈɪz ˈɪt ə rɪˈsɑːlədʒi ˈbiː ˌdʒeləˈtɑːlədʒi ˈɔːr ˈsiː kəˈmɑːlədʒi/",
      "properNouns": [
        "Greek"
      ],
      "keywords": [
        "greek",
        "laughter",
        "effects",
        "body",
        "risology",
        "gelotology",
        "comology"
      ],
      "explanationAi": "Alice nhắc lại câu hỏi và 3 phương án để người nghe kiểm tra lại trí nhớ và đáp án của mình.",
      "tokenCount": 25,
      "wordTimings": [{"word":"I","start":299.36,"end":299.68},{"word":"asked:","start":299.68,"end":300.64},{"word":"Which","start":300.64,"end":301.04},{"word":"Greek","start":301.04,"end":301.36},{"word":"word","start":301.36,"end":301.68},{"word":"means","start":301.68,"end":302},{"word":"the","start":302,"end":302.24},{"word":"study","start":302.24,"end":302.56},{"word":"of","start":302.56,"end":302.72},{"word":"laughter","start":302.72,"end":303.2},{"word":"and","start":303.2,"end":303.36},{"word":"its","start":303.36,"end":303.6},{"word":"effects","start":303.6,"end":304.16},{"word":"on","start":304.16,"end":304.24},{"word":"the","start":304.24,"end":304.48},{"word":"body?","start":304.48,"end":305.36},{"word":"Is","start":305.36,"end":305.52},{"word":"it","start":305.52,"end":305.84},{"word":"a)","start":305.84,"end":306.64},{"word":"risology,","start":306.64,"end":308.08},{"word":"b)","start":308.08,"end":308.96},{"word":"gelotology?","start":308.96,"end":310.24},{"word":"or","start":310.24,"end":310.56},{"word":"c)","start":310.56,"end":311.44},{"word":"comology?","start":311.44,"end":312.48}]
    },
    {
      "orderIndex": 66,
      "startTime": 313.02,
      "endTime": 318.44,
      "text": "Yes. I said c) comology, which I think I'm beginning to regret now.",
      "translationVi": "Vâng. Tôi đã chọn c) comology, điều mà bây giờ tôi nghĩ mình đang bắt đầu thấy hối hận rồi đấy.",
      "ipaUs": "/ˈjes ˈaɪ ˈsed ˈsiː kəˈmɑːlədʒi ˈwɪtʃ ˈaɪ ˈθɪŋk ˈaɪm ˈbɪɡɪnɪŋ ˈtuː ˈrəɡret ˈnaʊ/",
      "properNouns": [],
      "keywords": [
        "comology",
        "regret"
      ],
      "explanationAi": "Neil thừa nhận sự bất an về phán đoán sai lầm ban đầu của mình với động từ 'regret' (hối tiếc).",
      "tokenCount": 13,
      "wordTimings": [{"word":"Yes.","start":313.02,"end":313.52},{"word":"I","start":313.52,"end":313.68},{"word":"said","start":313.68,"end":314.08},{"word":"c)","start":314.08,"end":314.96},{"word":"comology,","start":314.96,"end":315.6},{"word":"which","start":315.6,"end":315.84},{"word":"I","start":315.84,"end":316.16},{"word":"think","start":316.16,"end":316.48},{"word":"I'm","start":316.48,"end":316.72},{"word":"beginning","start":316.72,"end":317.2},{"word":"to","start":317.2,"end":317.36},{"word":"regret","start":317.36,"end":317.9},{"word":"now.","start":317.9,"end":318.44}]
    },
    {
      "orderIndex": 67,
      "startTime": 318.64,
      "endTime": 323.28,
      "text": "Yes, well, indeed. Sorry, I'm afraid that's the wrong answer.",
      "translationVi": "Vâng, quả đúng là như vậy rồi. Rất tiếc, tôi e rằng đó là một câu trả lời sai.",
      "ipaUs": "/ˈjes ˈwel ˈɪndiːd ˈsɑːri ˈaɪm ˈəfreɪd ˈðæts ðə ˈrɔːŋ ˈænsər/",
      "properNouns": [],
      "keywords": [
        "indeed",
        "afraid",
        "wrong",
        "answer"
      ],
      "explanationAi": "Alice lịch sự xác nhận Neil đã đoán sai bằng cụm từ 'I'm afraid that's the wrong answer'.",
      "tokenCount": 10,
      "wordTimings": [{"word":"Yes,","start":318.64,"end":319.2},{"word":"well,","start":319.2,"end":319.68},{"word":"indeed.","start":319.68,"end":320.24},{"word":"Sorry,","start":320.24,"end":320.56},{"word":"I'm","start":320.56,"end":320.72},{"word":"afraid","start":320.72,"end":321.12},{"word":"that's","start":321.12,"end":321.36},{"word":"the","start":321.36,"end":321.6},{"word":"wrong","start":321.6,"end":322.24},{"word":"answer.","start":322.24,"end":323.28}]
    },
    {
      "orderIndex": 68,
      "startTime": 324.54,
      "endTime": 331.14,
      "text": "It's actually b) gelotology – which comes from the Greek word, gelos, meaning laughter.",
      "translationVi": "Đáp án đúng thực ra là b) gelotology – bắt nguồn từ từ Hy Lạp 'gelos', có nghĩa là tiếng cười.",
      "ipaUs": "/ˈɪts ˈæktʃuːəli ˈbiː ˌdʒeləˈtɑːlədʒi ˈwɪtʃ ˈkʌmz ˈfrʌm ðə ˈɡriːk ˈwɜːrd ˈɡeɪlɑːs ˈmiːnɪŋ ˈlæftər/",
      "properNouns": [
        "Greek",
        "gelos"
      ],
      "keywords": [
        "gelotology",
        "greek",
        "laughter"
      ],
      "explanationAi": "Nguồn gốc từ vựng học (etymology): Gelotology xuất phát từ tiếng Hy Lạp 'gelos' (tiếng cười), là ngành khoa học nghiên cứu tác động thể chất và tâm lý của nụ cười.",
      "tokenCount": 13,
      "wordTimings": [{"word":"It's","start":324.54,"end":325.04},{"word":"actually","start":325.04,"end":326.08},{"word":"b)","start":326.08,"end":326.8},{"word":"gelotology","start":326.8,"end":327.4},{"word":"–","start":327.4,"end":328},{"word":"which","start":328,"end":328.24},{"word":"comes","start":328.24,"end":328.48},{"word":"from","start":328.48,"end":328.64},{"word":"the","start":328.64,"end":328.8},{"word":"Greek","start":328.8,"end":329.12},{"word":"word,","start":329.12,"end":329.52},{"word":"gelos,","start":329.52,"end":330.16},{"word":"meaning","start":330.16,"end":330.64},{"word":"laughter.","start":330.64,"end":331.14}]
    },
    {
      "orderIndex": 69,
      "startTime": 331.26,
      "endTime": 335.58,
      "text": "OK. You can stop sniggering now, Alice and just tell us today's words once again?",
      "translationVi": "Được rồi. Bạn có thể thôi cười khúc khích được rồi đấy Alice, và nhắc lại các từ vựng của ngày hôm nay một lần nữa đi chứ?",
      "ipaUs": "/ˈoʊkeɪ ˈjuː ˈkæn ˈstɑːp ˈsnɪɡərɪŋ ˈnaʊ ˈæləs ənd ˈdʒʌst ˈtel ˈʌs ˈtədeɪz ˈwɜːrdz ˈwʌns ˈəɡen/",
      "properNouns": [
        "Alice"
      ],
      "keywords": [
        "sniggering",
        "words"
      ],
      "explanationAi": "Động từ 'sniggering' (cười khúc khích mỉa mai). Neil bảo Alice ngừng trêu chọc và chuyển sang phần ôn tập từ vựng.",
      "tokenCount": 15,
      "wordTimings": [{"word":"OK.","start":331.26,"end":331.6},{"word":"You","start":331.6,"end":331.76},{"word":"can","start":331.76,"end":331.84},{"word":"stop","start":331.84,"end":332.16},{"word":"sniggering","start":332.16,"end":332.8},{"word":"now,","start":332.8,"end":333.04},{"word":"Alice","start":333.04,"end":333.28},{"word":"and","start":333.28,"end":333.52},{"word":"just","start":333.52,"end":333.68},{"word":"tell","start":333.68,"end":333.92},{"word":"us","start":333.92,"end":334.08},{"word":"today's","start":334.08,"end":334.56},{"word":"words","start":334.56,"end":334.88},{"word":"once","start":334.88,"end":335.12},{"word":"again?","start":335.12,"end":335.58}]
    },
    {
      "orderIndex": 70,
      "startTime": 335.7,
      "endTime": 337.14,
      "text": "Alright then. Here they are:",
      "translationVi": "Được thôi. Các từ vựng đó đây:",
      "ipaUs": "/ˈɔːlraɪt ˈðen ˈhiːr ˈðeɪ ˈɑːr/",
      "properNouns": [],
      "keywords": [
        "alright then",
        "here they are"
      ],
      "explanationAi": "Lời dẫn tự nhiên bước vào phần tổng kết 10 từ vựng cốt lõi của bài học.",
      "tokenCount": 5,
      "wordTimings": [{"word":"Alright","start":335.7,"end":335.92},{"word":"then.","start":335.92,"end":336.08},{"word":"Here","start":336.08,"end":336.24},{"word":"they","start":336.24,"end":336.48},{"word":"are:","start":336.48,"end":337.14}]
    },
    {
      "orderIndex": 71,
      "startTime": 337.26,
      "endTime": 340.4,
      "text": "get something, for example a joke",
      "translationVi": "'get something', ví dụ như hiểu được một câu chuyện đùa",
      "ipaUs": "/ˈɡet ˈsʌmθɪŋ ˈfɔːr ˈɪɡzæmpəl ə ˈdʒoʊk/",
      "properNouns": [],
      "keywords": [
        "get",
        "example",
        "joke"
      ],
      "explanationAi": "Thành ngữ khẩu ngữ: 'get something' nghĩa là hiểu được ý tứ hoặc câu chuyện đùa của người khác.",
      "tokenCount": 6,
      "wordTimings": [{"word":"get","start":337.26,"end":337.52},{"word":"something,","start":337.52,"end":338.48},{"word":"for","start":338.48,"end":338.72},{"word":"example","start":338.72,"end":339.2},{"word":"a","start":339.2,"end":339.36},{"word":"joke","start":339.36,"end":340.4}]
    },
    {
      "orderIndex": 72,
      "startTime": 341.5,
      "endTime": 342.64,
      "text": "gag",
      "translationVi": "'gag' – mẩu chuyện đùa, trò hề",
      "ipaUs": "/ˈɡæɡ/",
      "properNouns": [],
      "keywords": [
        "gag"
      ],
      "explanationAi": "Danh từ ngắn gọn chỉ mẩu tiếu lâm, mảng miếng hài kịch ngắn.",
      "tokenCount": 1,
      "wordTimings": [{"word":"gag","start":341.5,"end":342.64}]
    },
    {
      "orderIndex": 73,
      "startTime": 343.66,
      "endTime": 345.44,
      "text": "stand-up comedy",
      "translationVi": "'stand-up comedy' – hài độc thoại",
      "ipaUs": "/ˈstænd ʌp ˈkɑːmədi/",
      "properNouns": [],
      "keywords": [
        "stand-up comedy"
      ],
      "explanationAi": "Thể loại biểu diễn nghệ thuật kịch nói mà một nghệ sĩ đứng độc thoại trực tiếp với khán giả.",
      "tokenCount": 2,
      "wordTimings": [{"word":"stand-up","start":343.66,"end":344.4},{"word":"comedy","start":344.4,"end":345.44}]
    },
    {
      "orderIndex": 74,
      "startTime": 347.02,
      "endTime": 348.16,
      "text": "narcissistic",
      "translationVi": "'narcissistic' – tự ái tự tôn, say mê bản thân thái quá",
      "ipaUs": "/ˈnɑːrsɪsɪstɪk/",
      "properNouns": [],
      "keywords": [
        "narcissistic"
      ],
      "explanationAi": "Tính từ chỉ người luôn quá bận tâm và ngưỡng mộ ngoại hình hoặc phẩm chất của chính mình.",
      "tokenCount": 1,
      "wordTimings": [{"word":"narcissistic","start":347.02,"end":348.16}]
    },
    {
      "orderIndex": 75,
      "startTime": 349.9,
      "endTime": 351.04,
      "text": "aspiring",
      "translationVi": "'aspiring' – đầy hoài bão, khát khao vươn lên",
      "ipaUs": "/ˈəspaɪrɪŋ/",
      "properNouns": [],
      "keywords": [
        "aspiring"
      ],
      "explanationAi": "Tính từ miêu tả người có ước mơ cháy bỏng và đang nỗ lực đạt được thành công trong sự nghiệp.",
      "tokenCount": 1,
      "wordTimings": [{"word":"aspiring","start":349.9,"end":351.04}]
    },
    {
      "orderIndex": 76,
      "startTime": 352.78,
      "endTime": 353.92,
      "text": "unique",
      "translationVi": "'unique' – độc nhất vô nhị, khác biệt đặc trưng",
      "ipaUs": "/ˈjuniːk/",
      "properNouns": [],
      "keywords": [
        "unique"
      ],
      "explanationAi": "Tính từ chỉ nét độc đáo, duy nhất và khác biệt của một người hay một vật thể.",
      "tokenCount": 1,
      "wordTimings": [{"word":"unique","start":352.78,"end":353.92}]
    },
    {
      "orderIndex": 77,
      "startTime": 355.5,
      "endTime": 356.49,
      "text": "perseverance",
      "translationVi": "'perseverance' – sự kiên trì, bền bỉ vượt khó",
      "ipaUs": "/ˈpɜːrsəvɪrəns/",
      "properNouns": [],
      "keywords": [
        "perseverance"
      ],
      "explanationAi": "Danh từ chỉ phẩm chất nhẫn nại, kiên định tới cùng trước mọi chướng ngại vật.",
      "tokenCount": 1,
      "wordTimings": [{"word":"perseverance","start":355.5,"end":356.49}]
    },
    {
      "orderIndex": 78,
      "startTime": 356.61,
      "endTime": 358.82,
      "text": "outwork",
      "translationVi": "'outwork' – làm việc nỗ lực vượt trên người khác",
      "ipaUs": "/ˌaʊtˈwɜːrk/",
      "properNouns": [],
      "keywords": [
        "outwork"
      ],
      "explanationAi": "Động từ chỉ hành động cống hiến thời gian và công sức nhiều hơn hẳn bất kỳ đối thủ nào.",
      "tokenCount": 1,
      "wordTimings": [{"word":"outwork","start":356.61,"end":358.82}]
    },
    {
      "orderIndex": 79,
      "startTime": 360.62,
      "endTime": 361.76,
      "text": "introverts",
      "translationVi": "'introverts' – những người hướng nội",
      "ipaUs": "/introverts/",
      "properNouns": [],
      "keywords": [
        "introverts"
      ],
      "explanationAi": "Danh từ chỉ nhóm người trầm tĩnh, thích hướng vào thế giới nội tâm cá nhân.",
      "tokenCount": 1,
      "wordTimings": [{"word":"introverts","start":360.62,"end":361.76}]
    },
    {
      "orderIndex": 80,
      "startTime": 362.54,
      "endTime": 363.68,
      "text": "extroverts",
      "translationVi": "'extroverts' – những người hướng ngoại",
      "ipaUs": "/extroverts/",
      "properNouns": [],
      "keywords": [
        "extroverts"
      ],
      "explanationAi": "Danh từ chỉ nhóm người sôi nổi, hoạt bát, thích giao du và tương tác xã hội.",
      "tokenCount": 1,
      "wordTimings": [{"word":"extroverts","start":362.54,"end":363.68}]
    },
    {
      "orderIndex": 81,
      "startTime": 364.62,
      "endTime": 368.1,
      "text": "Well, that just about brings us to the end of today's 6 Minute English.",
      "translationVi": "Chà, điều đó xem như đã đưa chúng ta đến hồi kết của chương trình 6 Minute English hôm nay rồi.",
      "ipaUs": "/ˈwel ˈðæt ˈdʒʌst ˈəbaʊt ˈbrɪŋz ˈʌs ˈtuː ðə ˈend ˈʌv ˈtədeɪz 6 ˈmɪnət ˈɪŋɡlɪʃ/",
      "properNouns": [
        "6 Minute English"
      ],
      "keywords": [
        "brings",
        "minute",
        "english"
      ],
      "explanationAi": "Cụm câu kết chương trình: 'brings us to the end of today's programme'.",
      "tokenCount": 14,
      "wordTimings": [{"word":"Well,","start":364.62,"end":365.04},{"word":"that","start":365.04,"end":365.28},{"word":"just","start":365.28,"end":365.52},{"word":"about","start":365.52,"end":365.84},{"word":"brings","start":365.84,"end":366.16},{"word":"us","start":366.16,"end":366.32},{"word":"to","start":366.32,"end":366.48},{"word":"the","start":366.48,"end":366.64},{"word":"end","start":366.64,"end":366.8},{"word":"of","start":366.8,"end":366.88},{"word":"today's","start":366.88,"end":367.28},{"word":"6","start":367.28,"end":367.52},{"word":"Minute","start":367.52,"end":367.84},{"word":"English.","start":367.84,"end":368.1}]
    },
    {
      "orderIndex": 82,
      "startTime": 368.22,
      "endTime": 369.22,
      "text": "See you next time.",
      "translationVi": "Hẹn gặp lại các bạn vào lần tới.",
      "ipaUs": "/ˈsiː ˈjuː ˈnekst ˈtaɪm/",
      "properNouns": [],
      "keywords": [
        "see",
        "time"
      ],
      "explanationAi": "Lời chào tạm biệt và hẹn gặp lại thính giả trong các số phát sóng tiếp theo.",
      "tokenCount": 4,
      "wordTimings": [{"word":"See","start":368.22,"end":368.32},{"word":"you","start":368.32,"end":368.4},{"word":"next","start":368.4,"end":368.72},{"word":"time.","start":368.72,"end":369.22}]
    },
    {
      "orderIndex": 83,
      "startTime": 369.34,
      "endTime": 370.32,
      "text": "Bye.",
      "translationVi": "Tạm biệt.",
      "ipaUs": "/ˈbaɪ/",
      "properNouns": [],
      "keywords": [
        "bye",
        "farewell"
      ],
      "explanationAi": "Lời chào tạm biệt ngắn gọn kết thúc buổi ghi hình của Alice và Neil.",
      "tokenCount": 1,
      "wordTimings": [{"word":"Bye.","start":369.34,"end":370.32}]
    },
    {
      "orderIndex": 84,
      "startTime": 370.94,
      "endTime": 373.92,
      "text": "6 Minute English from the BBC.",
      "translationVi": "Chương trình 6 Minute English từ đài BBC.",
      "ipaUs": "/6 ˈmɪnət ˈɪŋɡlɪʃ ˈfrʌm ðə ˌbiː biː ˈsiː/",
      "properNouns": [
        "6 Minute English",
        "BBC"
      ],
      "keywords": [
        "minute",
        "english",
        "bbc"
      ],
      "explanationAi": "Đoạn nhạc hiệu bản quyền thương hiệu đài phát thanh BBC London.",
      "tokenCount": 6,
      "wordTimings": [{"word":"6","start":370.94,"end":371.36},{"word":"Minute","start":371.36,"end":371.76},{"word":"English","start":371.76,"end":372.48},{"word":"from","start":372.48,"end":372.64},{"word":"the","start":372.64,"end":372.88},{"word":"BBC.","start":372.88,"end":373.92}]
    }
  ]
};
