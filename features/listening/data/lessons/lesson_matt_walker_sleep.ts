import { MockVideoLesson, VideoQuizData } from "../types";

/**
 * Bilingual Contextual Reading Comprehension Quiz for Matt Walker: Sleep Is Your Superpower
 */
export const QUIZ_MATT_WALKER_SLEEP: VideoQuizData = {
  lessonId: "vid_matt_walker_sleep",
  lessonTitle: "Sleep Is Your Superpower | Matt Walker | TED",
  totalQuestions: 8,
  xpReward: 40,
  questions: [
    {
      id: "q_matt_walker_1",
      question: "According to research cited by Matt Walker in Segment 2, what physical impact does chronic short sleep (five hours a night) have on male reproductive physiology?",
      questionEn: "According to research cited by Matt Walker in Segment 2, what physical impact does chronic short sleep (five hours a night) have on male reproductive physiology?",
      questionVi: "Theo nghiên cứu được Matt Walker trích dẫn ở câu 2, việc thiếu ngủ kinh niên (5 tiếng mỗi đêm) có tác động thể chất nào đến sinh lý sinh sản của nam giới?",
      options: [
        "Men who sleep five hours a night have significantly smaller testicles than those who sleep seven hours or more.",
        "They develop superhuman bone density in their extremities.",
        "They double their natural aerobic endurance in athletic sprints.",
        "They experience rapid unassisted tooth enamel regeneration."
      ],
      optionsEn: [
        "Men who sleep five hours a night have significantly smaller testicles than those who sleep seven hours or more.",
        "They develop superhuman bone density in their extremities.",
        "They double their natural aerobic endurance in athletic sprints.",
        "They experience rapid unassisted tooth enamel regeneration."
      ],
      optionsVi: [
        "Những người đàn ông ngủ 5 tiếng mỗi đêm có tinh hoàn nhỏ hơn đáng kể so với người ngủ từ 7 tiếng trở lên.",
        "Họ phát triển mật độ xương phi thường ở các chi.",
        "Họ tăng gấp đôi sức bền hiếu khí tự nhiên trong các bài chạy nước rút.",
        "Họ trải qua quá trình tái tạo men răng nhanh chóng mà không cần hỗ trợ."
      ],
      correctAnswer: 0,
      explanation: 'In Segment 2, Matt Walker states: "Men who sleep five hours a night have significantly smaller testicles than those who sleep seven hours or more."',
      explanationEn: 'In Segment 2, Matt Walker states: "Men who sleep five hours a night have significantly smaller testicles than those who sleep seven hours or more."',
      explanationVi: 'Trong câu 2, Matt Walker tuyên bố: "Những người đàn ông chỉ ngủ 5 tiếng mỗi đêm có tinh hoàn nhỏ hơn đáng kể so với những người ngủ từ 7 tiếng trở lên."',
      referenceSegmentIndex: 2,
      targetedConcept: "Thời lượng giấc ngủ & Sinh lý sinh sản (Sleep Duration & Reproductive Physiology)",
      targetedConceptEn: "Sleep Duration & Reproductive Physiology",
      targetedConceptVi: "Thời lượng giấc ngủ & Sinh lý sinh sản"
    },
    {
      id: "q_matt_walker_2",
      question: "According to Matt Walker in Segment 3, how severely does sleeping only four to five hours a night degrade a man's testosterone levels?",
      questionEn: "According to Matt Walker in Segment 3, how severely does sleeping only four to five hours a night degrade a man's testosterone levels?",
      questionVi: "Theo Matt Walker ở câu 3, việc chỉ ngủ 4 đến 5 tiếng mỗi đêm làm suy giảm nồng độ testosterone của nam giới nghiêm trọng đến mức nào?",
      options: [
        "It ages him by a full decade (10 years) in terms of hormonal wellness, matching someone 10 years senior.",
        "It temporarily increases his physical strength by fifty percent.",
        "It has zero measurable impact on male or female endocrinology.",
        "It reverses biological aging and improves deep bone density."
      ],
      optionsEn: [
        "It ages him by a full decade (10 years) in terms of hormonal wellness, matching someone 10 years senior.",
        "It temporarily increases his physical strength by fifty percent.",
        "It has zero measurable impact on male or female endocrinology.",
        "It reverses biological aging and improves deep bone density."
      ],
      optionsVi: [
        "Nó làm người đó già đi cả một thập kỷ (10 năm) xét về phương diện nội tiết tố, tương đương một người già hơn 10 tuổi.",
        "Nó tạm thời làm tăng sức mạnh thể chất của ông ấy lên năm mươi phần trăm.",
        "Nó hoàn toàn không có tác động đo lường được nào đối với nội tiết tố nam hay nữ.",
        "Nó đảo ngược quá trình lão hóa sinh học và cải thiện mật độ xương sâu."
      ],
      correctAnswer: 0,
      explanation: 'In Segment 3, Walker explains: "men who routinely sleep just four to five hours a night will have a level of testosterone which is that of someone 10 years their senior."',
      explanationEn: 'In Segment 3, Walker explains: "men who routinely sleep just four to five hours a night will have a level of testosterone which is that of someone 10 years their senior."',
      explanationVi: 'Trong câu 3, Walker giải thích: "những người đàn ông thường xuyên chỉ ngủ 4 đến 5 tiếng mỗi đêm sẽ có nồng độ testosterone tương đương với người già hơn họ 10 tuổi."',
      referenceSegmentIndex: 3,
      targetedConcept: "Sức khỏe nội tiết & Lão hóa sớm (Endocrine Health & Premature Aging)",
      targetedConceptEn: "Endocrine Health & Premature Aging",
      targetedConceptVi: "Sức khỏe nội tiết & Lão hóa sớm"
    },
    {
      id: "q_matt_walker_3",
      question: "Which metaphor does Walker use in Segment 10 to describe why the brain requires sleep BEFORE learning?",
      questionEn: "Which metaphor does Walker use in Segment 10 to describe why the brain requires sleep BEFORE learning?",
      questionVi: "Phép ẩn dụ nào được Walker sử dụng ở câu 10 để mô tả lý do tại sao não bộ cần giấc ngủ TRƯỚC KHI học?",
      options: [
        "Like a dry sponge ready to initially soak up new information, contrasting with waterlogged circuits when sleep-deprived.",
        "Like a roaring diesel combustion engine needing motor oil to prevent mechanical seizure.",
        "Like a photographic camera sensor capturing photons across optical lenses.",
        "Like an ancient parchment scroll waiting for imperial calligraphy."
      ],
      optionsEn: [
        "Like a dry sponge ready to initially soak up new information, contrasting with waterlogged circuits when sleep-deprived.",
        "Like a roaring diesel combustion engine needing motor oil to prevent mechanical seizure.",
        "Like a photographic camera sensor capturing photons across optical lenses.",
        "Like an ancient parchment scroll waiting for imperial calligraphy."
      ],
      optionsVi: [
        "Như một miếng bọt biển khô sẵn sàng thấm hút thông tin mới, đối lập với các mạch nhớ úng nước khi thiếu ngủ.",
        "Như một động cơ diesel gầm rú cần dầu máy để chống kẹt cơ học.",
        "Như một cảm biến máy ảnh thu nhận các hạt photon qua ống kính quang học.",
        "Như một cuộn giấy da cổ xưa chờ đợi nét bút thư pháp hoàng gia."
      ],
      correctAnswer: 0,
      explanation: 'In Segment 10, Walker explains: "you also need sleep before learning to actually prepare your brain, almost like a dry sponge ready to initially soak up new information."',
      explanationEn: 'In Segment 10, Walker explains: "you also need sleep before learning to actually prepare your brain, almost like a dry sponge ready to initially soak up new information."',
      explanationVi: 'Trong câu 10, Walker giải thích: "bạn cũng cần giấc ngủ trước khi học để thực sự chuẩn bị cho não bộ, gần như một miếng bọt biển khô ráo sẵn sàng thấm hút thông tin mới."',
      referenceSegmentIndex: 10,
      targetedConcept: "Ẩn dụ bọt biển khô & Chuẩn bị não bộ (Dry Sponge Metaphor & Pre-Learning Preparation)",
      targetedConceptEn: "Dry Sponge Metaphor & Pre-Learning Preparation",
      targetedConceptVi: "Ẩn dụ bọt biển khô & Chuẩn bị não bộ"
    },
    {
      id: "q_matt_walker_4",
      question: "In the experimental learning study described in Segment 22, what significant memory deficit was observed in individuals who were sleep-deprived compared to those who got eight hours of sleep?",
      questionEn: "In the experimental learning study described in Segment 22, what significant memory deficit was observed in individuals who were sleep-deprived compared to those who got eight hours of sleep?",
      questionVi: "Trong nghiên cứu thực nghiệm học tập được mô tả ở câu 22, mức thâm hụt trí nhớ đáng kể nào đã được ghi nhận ở những người thiếu ngủ so với nhóm được ngủ đủ 8 tiếng?",
      options: [
        "A 40 percent deficit in the ability of the brain to cram new information and make new memories.",
        "A negligible two percent reduction in short-term arithmetic accuracy.",
        "A total and permanent loss of long-term semantic language comprehension.",
        "An unexpected fifty percent increase in spatial problem-solving agility."
      ],
      optionsEn: [
        "A 40 percent deficit in the ability of the brain to cram new information and make new memories.",
        "A negligible two percent reduction in short-term arithmetic accuracy.",
        "A total and permanent loss of long-term semantic language comprehension.",
        "An unexpected fifty percent increase in spatial problem-solving agility."
      ],
      optionsVi: [
        "Mức thâm hụt 40 phần trăm trong khả năng nạp thông tin mới và hình thành ký ức mới của não bộ.",
        "Mức giảm không đáng kể hai phần trăm trong độ chính xác làm toán ngắn hạn.",
        "Sự mất mát hoàn toàn và vĩnh viễn khả năng hiểu ngôn ngữ ngữ nghĩa dài hạn.",
        "Sự gia tăng bất ngờ năm mươi phần trăm trong sự nhạy bén giải quyết vấn đề không gian."
      ],
      correctAnswer: 0,
      explanation: 'In Segment 22, Walker reveals the experimental results: "it would be the difference in a child acing an exam versus failing it miserably -- 40 percent."',
      explanationEn: 'In Segment 22, Walker reveals the experimental results: "it would be the difference in a child acing an exam versus failing it miserably -- 40 percent."',
      explanationVi: 'Trong câu 22, Walker tiết lộ kết quả thực nghiệm: "nó tương đương với sự khác biệt giữa một đứa trẻ đạt điểm tuyệt đối trong kỳ thi so với việc thi trượt thảm hại -- 40 phần trăm."',
      referenceSegmentIndex: 22,
      targetedConcept: "Thâm hụt 40% khả năng ghi nhớ khi thức trắng đêm (40% Memory Deficit from Sleep Deprivation)",
      targetedConceptEn: "40% Memory Deficit from Sleep Deprivation",
      targetedConceptVi: "Thâm hụt 40% khả năng ghi nhớ khi thức trắng đêm"
    },
    {
      id: "q_matt_walker_5",
      question: "According to Segment 35, what critical role do deep sleep brainwaves (slow waves and sleep spindles) play in memory consolidation during the night?",
      questionEn: "According to Segment 35, what critical role do deep sleep brainwaves (slow waves and sleep spindles) play in memory consolidation during the night?",
      questionVi: "Theo câu 35, sóng não giấc ngủ sâu (sóng chậm và các thoi ngủ) đóng vai trò then chốt nào trong việc củng cố trí nhớ vào ban đêm?",
      options: [
        "They act as a nighttime file-transfer mechanism, shifting memories from the temporary hippocampus to the long-term cortex reservoir.",
        "They dissolve existing synaptic connections to erase all daytime emotional experiences.",
        "They stimulate continuous REM dream hallucinations to relieve psychological tension.",
        "They restrict glucose metabolism to keep neural tissue in complete cryogenic hibernation."
      ],
      optionsEn: [
        "They act as a nighttime file-transfer mechanism, shifting memories from the temporary hippocampus to the long-term cortex reservoir.",
        "They dissolve existing synaptic connections to erase all daytime emotional experiences.",
        "They stimulate continuous REM dream hallucinations to relieve psychological tension.",
        "They restrict glucose metabolism to keep neural tissue in complete cryogenic hibernation."
      ],
      optionsVi: [
        "Chúng hoạt động như cơ chế chuyển giao tập tin ban đêm, di chuyển ký ức từ vùng hồi hải mã tạm thời sang kho lưu trữ vỏ não dài hạn.",
        "Chúng hòa tan các kết nối khớp thần kinh hiện có để xóa sạch mọi trải nghiệm cảm xúc ban ngày.",
        "Chúng kích thích các ảo giác giấc mơ REM liên tục để giải tỏa căng thẳng tâm lý.",
        "Chúng hạn chế chuyển hóa glucose để giữ mô thần kinh trong trạng thái ngủ đông hoàn toàn."
      ],
      correctAnswer: 0,
      explanation: 'In Segment 35, Walker notes that deep-sleep brainwaves act like a file-transfer mechanism at night, shifting memories from a short-term vulnerable reservoir to a more permanent long-term storage site within the brain.',
      explanationEn: 'In Segment 35, Walker notes that deep-sleep brainwaves act like a file-transfer mechanism at night, shifting memories from a short-term vulnerable reservoir to a more permanent long-term storage site within the brain.',
      explanationVi: 'Trong câu 35, Walker ghi nhận rằng sóng não giấc ngủ sâu hoạt động như cơ chế chuyển giao dữ liệu ban đêm, dịch chuyển ký ức từ kho chứa ngắn hạn dễ tổn thương sang nơi lưu trữ dài hạn kiên cố hơn trong não bộ.',
      referenceSegmentIndex: 35,
      targetedConcept: "Chuyển giao ký ức từ Hồi hải mã sang Vỏ não (Memory File Transfer: Hippocampus to Cortex)",
      targetedConceptEn: "Memory File Transfer: Hippocampus to Cortex",
      targetedConceptVi: "Chuyển giao ký ức từ Hồi hải mã sang Vỏ não"
    },
    {
      id: "q_matt_walker_6",
      question: "According to Walker's research on immunology in Segment 75, what dramatic reduction in Natural Killer cell activity occurs after just a single night of four hours of sleep?",
      questionEn: "According to Walker's research on immunology in Segment 75, what dramatic reduction in Natural Killer cell activity occurs after just a single night of four hours of sleep?",
      questionVi: "Theo nghiên cứu của Walker về miễn dịch học ở câu 75, mức sụt giảm nghiêm trọng nào trong hoạt tính của tế bào tiêu diệt tự nhiên xảy ra chỉ sau một đêm duy nhất ngủ 4 tiếng?",
      options: [
        "A catastrophic 70 percent drop in natural killer cell activity, severely compromising anti-cancer immune defense.",
        "A mild five percent fluctuation in white blood cell counts that recovers by afternoon.",
        "A doubling of natural killer cell production due to acute biological stress stimulation.",
        "Zero measurable alteration in humoral or cellular immune markers."
      ],
      optionsEn: [
        "A catastrophic 70 percent drop in natural killer cell activity, severely compromising anti-cancer immune defense.",
        "A mild five percent fluctuation in white blood cell counts that recovers by afternoon.",
        "A doubling of natural killer cell production due to acute biological stress stimulation.",
        "Zero measurable alteration in humoral or cellular immune markers."
      ],
      optionsVi: [
        "Mức sụt giảm thảm họa 70 phần trăm hoạt tính tế bào tiêu diệt tự nhiên, làm tổn hại nghiêm trọng hệ miễn dịch phòng chống ung thư.",
        "Một dao động nhẹ năm phần trăm số lượng bạch cầu và tự hồi phục vào buổi chiều.",
        "Sự tăng gấp đôi sản sinh tế bào tiêu diệt tự nhiên do kích thích căng thẳng sinh học cấp tính.",
        "Hoàn toàn không có biến đổi đo lường được nào trong các chỉ dấu miễn dịch dịch thể hay tế bào."
      ],
      correctAnswer: 0,
      explanation: "In Segment 75, Walker highlights: \"There was a 70-percent drop in natural killer cell activity.\"",
      explanationEn: "In Segment 75, Walker highlights: \"There was a 70-percent drop in natural killer cell activity.\"",
      explanationVi: 'Trong câu 75, Walker nhấn mạnh: "Có một mức sụt giảm tới 70 phần trăm trong hoạt tính của tế bào tiêu diệt tự nhiên."',
      referenceSegmentIndex: 75,
      targetedConcept: "Sụt giảm 70% tế bào tiêu diệt tự nhiên & Miễn dịch ung thư (70% Drop in Natural Killer Cells & Immune Defense)",
      targetedConceptEn: "70% Drop in Natural Killer Cells & Immune Defense",
      targetedConceptVi: "Sụt giảm 70% tế bào tiêu diệt tự nhiên & Miễn dịch ung thư"
    },
    {
      id: "q_matt_walker_7",
      question: "What did the global 'Daylight Saving Time' natural experiment involving 1.6 billion people demonstrate regarding cardiovascular health in Segment 63?",
      questionEn: "What did the global 'Daylight Saving Time' natural experiment involving 1.6 billion people demonstrate regarding cardiovascular health in Segment 63?",
      questionVi: "Thực nghiệm tự nhiên toàn cầu về 'Quy ước giờ mùa hè' liên quan đến 1,6 tỷ người đã chứng minh điều gì về sức khỏe tim mạch ở câu 63?",
      options: [
        "In the spring when losing one hour of sleep, heart attacks spike by 24 percent, whereas in autumn when gaining one hour, heart attacks decrease by 21 percent.",
        "Changing clocks has zero epidemiological correlation with cardiac admissions or hospital discharge rates.",
        "Cardiovascular incidents increase uniformly regardless of whether sleep is gained or lost.",
        "The human heart adapts instantaneously to circadian disruptions with no hemodynamic consequences."
      ],
      optionsEn: [
        "In the spring when losing one hour of sleep, heart attacks spike by 24 percent, whereas in autumn when gaining one hour, heart attacks decrease by 21 percent.",
        "Changing clocks has zero epidemiological correlation with cardiac admissions or hospital discharge rates.",
        "Cardiovascular incidents increase uniformly regardless of whether sleep is gained or lost.",
        "The human heart adapts instantaneously to circadian disruptions with no hemodynamic consequences."
      ],
      optionsVi: [
        "Vào mùa xuân khi mất 1 giờ ngủ, số ca đau tim tăng vọt 24 phần trăm, trong khi vào mùa thu khi được ngủ thêm 1 giờ, số ca đau tim giảm 21 phần trăm.",
        "Việc chỉnh đồng hồ không có mối tương quan dịch tễ học nào với số ca nhập viện hay xuất viện vì tim mạch.",
        "Các biến cố tim mạch tăng đều đặn bất kể là ngủ thêm hay mất giờ ngủ.",
        "Trái tim con người thích nghi tức thì với sự xáo trộn nhịp sinh học mà không để lại hậu quả huyết động học nào."
      ],
      correctAnswer: 0,
      explanation: 'In Segment 63, Walker cites data: in the spring, when we lose one hour of sleep, we see a subsequent 24 percent increase in heart attacks that following day.',
      explanationEn: 'In Segment 63, Walker cites data: in the spring, when we lose one hour of sleep, we see a subsequent 24 percent increase in heart attacks that following day.',
      explanationVi: 'Trong câu 63, Walker trích dẫn dữ liệu: vào mùa xuân, khi chúng ta mất một giờ ngủ, chúng ta ghi nhận mức tăng 24 phần trăm số ca đau tim vào ngày hôm sau.',
      referenceSegmentIndex: 63,
      targetedConcept: "Quy ước giờ mùa hè & Tỷ lệ đau tim (Daylight Saving Time & Heart Attack Incidence)",
      targetedConceptEn: "Daylight Saving Time & Heart Attack Incidence",
      targetedConceptVi: "Quy ước giờ mùa hè & Tỷ lệ đau tim"
    },
    {
      id: "q_matt_walker_8",
      question: "In the concluding dialogue with David Biello (Segment 134), what behavioral technique does Matt Walker recommend when someone is tossing and turning in bed unable to sleep?",
      questionEn: "In the concluding dialogue with David Biello (Segment 134), what behavioral technique does Matt Walker recommend when someone is tossing and turning in bed unable to sleep?",
      questionVi: "Trong đoạn đối thoại kết bài với David Biello (câu 134), Matt Walker khuyến nghị kỹ thuật hành vi nào khi một người trằn trọc trên giường không ngủ được?",
      options: [
        "Get out of bed, go to a different room, and only return when sleepy to break the association of the bedroom with wakefulness.",
        "Remain lying in bed in darkness and forcefully concentrate on breathing until unconsciousness occurs.",
        "Turn on high-intensity overhead fluorescent lighting and consume a heavy carbohydrate meal.",
        "Perform vigorous aerobic jumping exercises in the bedroom until physical exhaustion sets in."
      ],
      optionsEn: [
        "Get out of bed, go to a different room, and only return when sleepy to break the association of the bedroom with wakefulness.",
        "Remain lying in bed in darkness and forcefully concentrate on breathing until unconsciousness occurs.",
        "Turn on high-intensity overhead fluorescent lighting and consume a heavy carbohydrate meal.",
        "Perform vigorous aerobic jumping exercises in the bedroom until physical exhaustion sets in."
      ],
      optionsVi: [
        "Rời khỏi giường, sang phòng khác và chỉ trở lại giường khi buồn ngủ nhằm phá vỡ sự gắn kết của não bộ giữa phòng ngủ và sự tỉnh táo.",
        "Tiếp tục nằm trên giường trong bóng tối và tập trung hít thở cưỡng bức cho đến khi bất tỉnh.",
        "Bật đèn huỳnh quang cường độ cao trên trần nhà và ăn một bữa nhiều carbohydrate nặng bụng.",
        "Thực hiện các bài tập nhảy hiếu khí mạnh mẽ ngay trong phòng ngủ cho đến khi kiệt sức."
      ],
      correctAnswer: 0,
      explanation: 'In Segment 134, Walker advises: "if you are staying in bed awake for too long, you should get out of bed and go to a different room and do something different... break that association."',
      explanationEn: 'In Segment 134, Walker advises: "if you are staying in bed awake for too long, you should get out of bed and go to a different room and do something different... break that association."',
      explanationVi: 'Trong câu 134, Walker khuyên: "nếu bạn nằm trên giường tỉnh táo quá lâu, bạn nên rời khỏi giường và đi sang một phòng khác và làm điều gì đó khác... để phá vỡ sự gắn kết đó."',
      referenceSegmentIndex: 134,
      targetedConcept: "Hành vi đối phó mất ngủ & Phá vỡ phản xạ có điều kiện (Insomnia Behavioral Management & Stimulus Control)",
      targetedConceptEn: "Insomnia Behavioral Management & Stimulus Control",
      targetedConceptVi: "Hành vi đối phó mất ngủ & Phá vỡ phản xạ có điều kiện"
    }

  ],
  generatedBy: "CONTEXTUAL_FALLBACK",
};


/**
 * Sleep Is Your Superpower | Matt Walker | TED
 * Slug: matt-walker-sleep-is-your-superpower
 * External ID: 5MuIMqhT8DM
 * 100% Calibrated Verbatim from YouTube Audio & Official Subtitles
 * 140 Pure Master Segments | 2,725 Verbatim Words (Zero Diffs) | Zero Merged Utterances Standard
 */
export const LESSON_MATT_WALKER_SLEEP: MockVideoLesson = {
  id: "vid_matt_walker_sleep",
  slug: "matt-walker-sleep-is-your-superpower",
  title: "Sleep Is Your Superpower | Matt Walker | TED",
  description: "Nhà khoa học thần kinh Matt Walker phân tích tác động kỳ diệu của giấc ngủ đối với não bộ: từ việc củng cố trí nhớ, tái tạo tế bào miễn dịch tự nhiên đến việc bảo vệ cơ thể khỏi lão hóa và suy giảm nhận thức.",
  sourceType: "YOUTUBE",
  externalId: "5MuIMqhT8DM",
  thumbnailUrl: "https://img.youtube.com/vi/5MuIMqhT8DM/hqdefault.jpg",
  durationSeconds: 1145,
  durationFormatted: "19:05",
  cefrLevel: "B2",
  supportedTypes: "BOTH",
  categoryId: "cat_ted_ed",
  categorySlug: "ted-ed",
  categoryName: "TED-Ed & Tư Duy Sâu",
  accent: "en-US",
  wpmSpeed: 140,
  viewCount: 17445000,
  studyCount: 12560,
  quiz: QUIZ_MATT_WALKER_SLEEP,
  segments: [
    {
      "orderIndex": 1,
      "startTime": 0.83,
      "endTime": 6.37,
      "text": "Thank you very much. Well, I would like to start with testicles.",
      "translationVi": "Cảm ơn rất nhiều. Tôi sẽ bắt đầu bằng việc nói về tinh hoàn.",
      "ipaUs": "/ˈθæŋk juː ˈveri ˈmʌtʃ ˈwel aɪ wʊd laɪk tuː ˈstɑːrt wɪð ˈtestɪklz/",
      "properNouns": [],
      "keywords": [
        "thank",
        "much",
        "well",
        "like"
      ],
      "explanationAi": "Phân tích mối liên hệ mật thiết giữa thời lượng giấc ngủ sâu và nồng độ nội tiết tố sinh dục nam (testosterone) cũng như khả năng sinh sản.",
      "tokenCount": 12,
      "wordTimings": [
        {
          "word": "Thank",
          "start": 0.83,
          "end": 1.326
        },
        {
          "word": "you",
          "start": 1.326,
          "end": 1.624
        },
        {
          "word": "very",
          "start": 1.624,
          "end": 2.021
        },
        {
          "word": "much.",
          "start": 2.021,
          "end": 2.637
        },
        {
          "word": "Well,",
          "start": 2.637,
          "end": 3.153
        },
        {
          "word": "I",
          "start": 3.153,
          "end": 3.272
        },
        {
          "word": "would",
          "start": 3.272,
          "end": 3.769
        },
        {
          "word": "like",
          "start": 3.769,
          "end": 4.166
        },
        {
          "word": "to",
          "start": 4.166,
          "end": 4.364
        },
        {
          "word": "start",
          "start": 4.364,
          "end": 4.861
        },
        {
          "word": "with",
          "start": 4.861,
          "end": 5.258
        },
        {
          "word": "testicles.",
          "start": 5.258,
          "end": 6.37
        }
      ]
    },
    {
      "orderIndex": 2,
      "startTime": 9.2,
      "endTime": 17.2,
      "text": "Men who sleep five hours a night have significantly smaller testicles than those who sleep seven hours or more.",
      "translationVi": "Đàn ông ngủ năm tiếng một đêm có tinh hoàn nhỏ hơn nhiều so với người ngủ bảy tiếng hoặc hơn.",
      "ipaUs": "/ˈmen huː ˈsliːp ˈfaɪv ˈaʊərz ə ˈnaɪt hæv ˈsɪɡnɪfɪkəntli ˈsmɔːlər ˈtestɪklz ðæn ˈðoʊz huː ˈsliːp ˈsevən ˈaʊərz ɔːr mɔːr/",
      "properNouns": [],
      "keywords": [
        "sleep",
        "five",
        "hours",
        "night"
      ],
      "explanationAi": "Phân tích mối liên hệ mật thiết giữa thời lượng giấc ngủ sâu và nồng độ nội tiết tố sinh dục nam (testosterone) cũng như khả năng sinh sản.",
      "tokenCount": 19,
      "wordTimings": [
        {
          "word": "Men",
          "start": 9.2,
          "end": 9.454
        },
        {
          "word": "who",
          "start": 9.454,
          "end": 9.708
        },
        {
          "word": "sleep",
          "start": 9.708,
          "end": 10.132
        },
        {
          "word": "five",
          "start": 10.132,
          "end": 10.471
        },
        {
          "word": "hours",
          "start": 10.471,
          "end": 10.895
        },
        {
          "word": "a",
          "start": 10.895,
          "end": 10.997
        },
        {
          "word": "night",
          "start": 10.997,
          "end": 11.42
        },
        {
          "word": "have",
          "start": 11.42,
          "end": 11.759
        },
        {
          "word": "significantly",
          "start": 11.759,
          "end": 12.861
        },
        {
          "word": "smaller",
          "start": 12.861,
          "end": 13.454
        },
        {
          "word": "testicles",
          "start": 13.454,
          "end": 14.217
        },
        {
          "word": "than",
          "start": 14.217,
          "end": 14.556
        },
        {
          "word": "those",
          "start": 14.556,
          "end": 14.98
        },
        {
          "word": "who",
          "start": 14.98,
          "end": 15.234
        },
        {
          "word": "sleep",
          "start": 15.234,
          "end": 15.658
        },
        {
          "word": "seven",
          "start": 15.658,
          "end": 16.081
        },
        {
          "word": "hours",
          "start": 16.081,
          "end": 16.505
        },
        {
          "word": "or",
          "start": 16.505,
          "end": 16.675
        },
        {
          "word": "more.",
          "start": 16.675,
          "end": 17.2
        }
      ]
    },
    {
      "orderIndex": 3,
      "startTime": 20.08,
      "endTime": 31.04,
      "text": "In addition, men who routinely sleep just four to five hours a night will have a level of testosterone which is that of someone 10 years their senior.",
      "translationVi": "Thêm vào đó, đàn ông thường ngủ chỉ bốn đến năm tiếng một đêm sẽ có lượng hóc môn nam bằng người già hơn họ mười tuổi.",
      "ipaUs": "/ɪn ˈədɪʃən ˈmen huː ˈrutiːnli ˈsliːp ˈdʒʌst ˈfɔːr tuː ˈfaɪv ˈaʊərz ə ˈnaɪt wɪl hæv ə ˈlevəl əv teˈstɑːstəroʊn wɪtʃ ɪz ðæt əv ˈsʌmwʌn ˈjɪrz ðer ˈsiːnjər/",
      "properNouns": [],
      "keywords": [
        "addition",
        "routinely",
        "sleep",
        "four"
      ],
      "explanationAi": "Phân tích mối liên hệ mật thiết giữa thời lượng giấc ngủ sâu và nồng độ nội tiết tố sinh dục nam (testosterone) cũng như khả năng sinh sản.",
      "tokenCount": 28,
      "wordTimings": [
        {
          "word": "In",
          "start": 20.08,
          "end": 20.256
        },
        {
          "word": "addition,",
          "start": 20.256,
          "end": 21.064
        },
        {
          "word": "men",
          "start": 21.064,
          "end": 21.327
        },
        {
          "word": "who",
          "start": 21.327,
          "end": 21.591
        },
        {
          "word": "routinely",
          "start": 21.591,
          "end": 22.381
        },
        {
          "word": "sleep",
          "start": 22.381,
          "end": 22.82
        },
        {
          "word": "just",
          "start": 22.82,
          "end": 23.171
        },
        {
          "word": "four",
          "start": 23.171,
          "end": 23.523
        },
        {
          "word": "to",
          "start": 23.523,
          "end": 23.698
        },
        {
          "word": "five",
          "start": 23.698,
          "end": 24.049
        },
        {
          "word": "hours",
          "start": 24.049,
          "end": 24.489
        },
        {
          "word": "a",
          "start": 24.489,
          "end": 24.594
        },
        {
          "word": "night",
          "start": 24.594,
          "end": 25.033
        },
        {
          "word": "will",
          "start": 25.033,
          "end": 25.384
        },
        {
          "word": "have",
          "start": 25.384,
          "end": 25.736
        },
        {
          "word": "a",
          "start": 25.736,
          "end": 25.841
        },
        {
          "word": "level",
          "start": 25.841,
          "end": 26.28
        },
        {
          "word": "of",
          "start": 26.28,
          "end": 26.456
        },
        {
          "word": "testosterone",
          "start": 26.456,
          "end": 27.51
        },
        {
          "word": "which",
          "start": 27.51,
          "end": 27.949
        },
        {
          "word": "is",
          "start": 27.949,
          "end": 28.124
        },
        {
          "word": "that",
          "start": 28.124,
          "end": 28.476
        },
        {
          "word": "of",
          "start": 28.476,
          "end": 28.651
        },
        {
          "word": "someone",
          "start": 28.651,
          "end": 29.266
        },
        {
          "word": "10",
          "start": 29.266,
          "end": 29.442
        },
        {
          "word": "years",
          "start": 29.442,
          "end": 29.881
        },
        {
          "word": "their",
          "start": 29.881,
          "end": 30.32
        },
        {
          "word": "senior.",
          "start": 30.32,
          "end": 31.04
        }
      ]
    },
    {
      "orderIndex": 4,
      "startTime": 33.08,
      "endTime": 39.66,
      "text": "So a lack of sleep will age a man by a decade in terms of that critical aspect of wellness.",
      "translationVi": "Thiếu ngủ khiến đàn ông già đi cả chục tuổi khi xem xét về khía cạnh sức khoẻ quan trọng này.",
      "ipaUs": "/soʊ ə ˈlæk əv ˈsliːp wɪl ˈeɪdʒ ə ˈmæn baɪ ə ˈdekeɪd ɪn ˈtɜːrmz əv ðæt ˈkrɪtɪkəl ˈæspekt əv ˈwelnəs/",
      "properNouns": [],
      "keywords": [
        "lack",
        "sleep",
        "decade",
        "terms"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 20,
      "wordTimings": [
        {
          "word": "So",
          "start": 33.08,
          "end": 33.258
        },
        {
          "word": "a",
          "start": 33.258,
          "end": 33.365
        },
        {
          "word": "lack",
          "start": 33.365,
          "end": 33.722
        },
        {
          "word": "of",
          "start": 33.722,
          "end": 33.9
        },
        {
          "word": "sleep",
          "start": 33.9,
          "end": 34.346
        },
        {
          "word": "will",
          "start": 34.346,
          "end": 34.703
        },
        {
          "word": "age",
          "start": 34.703,
          "end": 34.97
        },
        {
          "word": "a",
          "start": 34.97,
          "end": 35.077
        },
        {
          "word": "man",
          "start": 35.077,
          "end": 35.345
        },
        {
          "word": "by",
          "start": 35.345,
          "end": 35.523
        },
        {
          "word": "a",
          "start": 35.523,
          "end": 35.63
        },
        {
          "word": "decade",
          "start": 35.63,
          "end": 36.165
        },
        {
          "word": "in",
          "start": 36.165,
          "end": 36.343
        },
        {
          "word": "terms",
          "start": 36.343,
          "end": 36.789
        },
        {
          "word": "of",
          "start": 36.789,
          "end": 36.967
        },
        {
          "word": "that",
          "start": 36.967,
          "end": 37.324
        },
        {
          "word": "critical",
          "start": 37.324,
          "end": 38.037
        },
        {
          "word": "aspect",
          "start": 38.037,
          "end": 38.572
        },
        {
          "word": "of",
          "start": 38.572,
          "end": 38.751
        },
        {
          "word": "wellness.",
          "start": 38.751,
          "end": 39.66
        }
      ]
    },
    {
      "orderIndex": 5,
      "startTime": 41.95,
      "endTime": 47.79,
      "text": "And we see equivalent impairments in female reproductive health caused by a lack of sleep.",
      "translationVi": "Và chúng ta cũng thấy tác động xấu tới sức khoẻ sinh sản ở phụ nữ gây ra bởi việc thiếu ngủ.",
      "ipaUs": "/ænd wiː siː ˈɪkwɪvələnt ˈɪmpermənts ɪn ˈfiːmeɪl ˈriːprədʌktɪv ˈhelθ ˈkɑːzd baɪ ə ˈlæk əv ˈsliːp/",
      "properNouns": [],
      "keywords": [
        "equivalent",
        "impairments",
        "female",
        "reproductive"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 15,
      "wordTimings": [
        {
          "word": "And",
          "start": 41.95,
          "end": 42.176
        },
        {
          "word": "we",
          "start": 42.176,
          "end": 42.327
        },
        {
          "word": "see",
          "start": 42.327,
          "end": 42.554
        },
        {
          "word": "equivalent",
          "start": 42.554,
          "end": 43.308
        },
        {
          "word": "impairments",
          "start": 43.308,
          "end": 44.138
        },
        {
          "word": "in",
          "start": 44.138,
          "end": 44.289
        },
        {
          "word": "female",
          "start": 44.289,
          "end": 44.742
        },
        {
          "word": "reproductive",
          "start": 44.742,
          "end": 45.647
        },
        {
          "word": "health",
          "start": 45.647,
          "end": 46.1
        },
        {
          "word": "caused",
          "start": 46.1,
          "end": 46.553
        },
        {
          "word": "by",
          "start": 46.553,
          "end": 46.703
        },
        {
          "word": "a",
          "start": 46.703,
          "end": 46.794
        },
        {
          "word": "lack",
          "start": 46.794,
          "end": 47.096
        },
        {
          "word": "of",
          "start": 47.096,
          "end": 47.247
        },
        {
          "word": "sleep.",
          "start": 47.247,
          "end": 47.79
        }
      ]
    },
    {
      "orderIndex": 6,
      "startTime": 51.08,
      "endTime": 53.75,
      "text": "This is the best news that I have for you today.",
      "translationVi": "Đây tin tốt nhất cho bạn hôm nay đấy.",
      "ipaUs": "/ðɪs ɪz ðə ˈbest ˈnuːz ðæt aɪ hæv fɔːr juː ˈtədeɪ/",
      "properNouns": [],
      "keywords": [
        "best",
        "news",
        "today"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 11,
      "wordTimings": [
        {
          "word": "This",
          "start": 51.08,
          "end": 51.351
        },
        {
          "word": "is",
          "start": 51.351,
          "end": 51.487
        },
        {
          "word": "the",
          "start": 51.487,
          "end": 51.69
        },
        {
          "word": "best",
          "start": 51.69,
          "end": 51.961
        },
        {
          "word": "news",
          "start": 51.961,
          "end": 52.232
        },
        {
          "word": "that",
          "start": 52.232,
          "end": 52.503
        },
        {
          "word": "I",
          "start": 52.503,
          "end": 52.584
        },
        {
          "word": "have",
          "start": 52.584,
          "end": 52.855
        },
        {
          "word": "for",
          "start": 52.855,
          "end": 53.059
        },
        {
          "word": "you",
          "start": 53.059,
          "end": 53.262
        },
        {
          "word": "today.",
          "start": 53.262,
          "end": 53.75
        }
      ]
    },
    {
      "orderIndex": 7,
      "startTime": 56.45,
      "endTime": 58.78,
      "text": "From this point, it may only get worse.",
      "translationVi": "Từ đây trở đi, có thể là những tin xấu hơn mà thôi.",
      "ipaUs": "/frəm ðɪs ˈpɔɪnt ɪt meɪ ˈoʊnli ɡet ˈwɜːrs/",
      "properNouns": [],
      "keywords": [
        "point",
        "only",
        "worse"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 8,
      "wordTimings": [
        {
          "word": "From",
          "start": 56.45,
          "end": 56.729
        },
        {
          "word": "this",
          "start": 56.729,
          "end": 57.008
        },
        {
          "word": "point,",
          "start": 57.008,
          "end": 57.441
        },
        {
          "word": "it",
          "start": 57.441,
          "end": 57.58
        },
        {
          "word": "may",
          "start": 57.58,
          "end": 57.789
        },
        {
          "word": "only",
          "start": 57.789,
          "end": 58.068
        },
        {
          "word": "get",
          "start": 58.068,
          "end": 58.278
        },
        {
          "word": "worse.",
          "start": 58.278,
          "end": 58.78
        }
      ]
    },
    {
      "orderIndex": 8,
      "startTime": 58.87,
      "endTime": 70.54,
      "text": "Not only will I tell you about the wonderfully good things that happen when you get sleep, but the alarmingly bad things that happen when you don't get enough, both for your brain and for your body.",
      "translationVi": "Tôi không chỉ nói cho bạn biết những điều tuyệt vời xảy ra khi bạn ngủ đủ, mà những điều xấu xảy ra khi bạn không ngủ đủ, tới cả bộ não và cơ thể bạn.",
      "ipaUs": "/nɑːt ˈoʊnli wɪl aɪ ˈtel juː əˈbaʊt ðə ˈwʌndərfəli ˈɡʊd ˈθɪŋz ðæt ˈhæpən wen juː ɡet ˈsliːp bʌt ðə ˈəlɑːrmɪŋli ˈbæd ˈθɪŋz ðæt ˈhæpən wen juː ˈdoʊnt ɡet ˈɪnʌf ˈboʊθ fɔːr jʊər ˈbreɪn ænd fɔːr jʊər ˈbɑːdi/",
      "properNouns": [],
      "keywords": [
        "only",
        "tell",
        "wonderfully",
        "good"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 37,
      "wordTimings": [
        {
          "word": "Not",
          "start": 58.87,
          "end": 59.085
        },
        {
          "word": "only",
          "start": 59.085,
          "end": 59.372
        },
        {
          "word": "will",
          "start": 59.372,
          "end": 59.659
        },
        {
          "word": "I",
          "start": 59.659,
          "end": 59.745
        },
        {
          "word": "tell",
          "start": 59.745,
          "end": 60.031
        },
        {
          "word": "you",
          "start": 60.031,
          "end": 60.246
        },
        {
          "word": "about",
          "start": 60.246,
          "end": 60.605
        },
        {
          "word": "the",
          "start": 60.605,
          "end": 60.82
        },
        {
          "word": "wonderfully",
          "start": 60.82,
          "end": 61.608
        },
        {
          "word": "good",
          "start": 61.608,
          "end": 61.895
        },
        {
          "word": "things",
          "start": 61.895,
          "end": 62.325
        },
        {
          "word": "that",
          "start": 62.325,
          "end": 62.612
        },
        {
          "word": "happen",
          "start": 62.612,
          "end": 63.042
        },
        {
          "word": "when",
          "start": 63.042,
          "end": 63.329
        },
        {
          "word": "you",
          "start": 63.329,
          "end": 63.544
        },
        {
          "word": "get",
          "start": 63.544,
          "end": 63.759
        },
        {
          "word": "sleep,",
          "start": 63.759,
          "end": 64.203
        },
        {
          "word": "but",
          "start": 64.203,
          "end": 64.418
        },
        {
          "word": "the",
          "start": 64.418,
          "end": 64.633
        },
        {
          "word": "alarmingly",
          "start": 64.633,
          "end": 65.35
        },
        {
          "word": "bad",
          "start": 65.35,
          "end": 65.565
        },
        {
          "word": "things",
          "start": 65.565,
          "end": 65.995
        },
        {
          "word": "that",
          "start": 65.995,
          "end": 66.282
        },
        {
          "word": "happen",
          "start": 66.282,
          "end": 66.712
        },
        {
          "word": "when",
          "start": 66.712,
          "end": 66.999
        },
        {
          "word": "you",
          "start": 66.999,
          "end": 67.214
        },
        {
          "word": "don't",
          "start": 67.214,
          "end": 67.501
        },
        {
          "word": "get",
          "start": 67.501,
          "end": 67.716
        },
        {
          "word": "enough,",
          "start": 67.716,
          "end": 68.232
        },
        {
          "word": "both",
          "start": 68.232,
          "end": 68.519
        },
        {
          "word": "for",
          "start": 68.519,
          "end": 68.734
        },
        {
          "word": "your",
          "start": 68.734,
          "end": 69.02
        },
        {
          "word": "brain",
          "start": 69.02,
          "end": 69.379
        },
        {
          "word": "and",
          "start": 69.379,
          "end": 69.594
        },
        {
          "word": "for",
          "start": 69.594,
          "end": 69.809
        },
        {
          "word": "your",
          "start": 69.809,
          "end": 70.096
        },
        {
          "word": "body.",
          "start": 70.096,
          "end": 70.54
        }
      ]
    },
    {
      "orderIndex": 9,
      "startTime": 71.37,
      "endTime": 87.66,
      "text": "Let me start with the brain and the functions of learning and memory, because what we've discovered over the past 10 or so years is that you need sleep after learning to essentially hit the save button on those new memories so that you don't forget.",
      "translationVi": "Hãy để tôi bắt đầu nói về bộ não và những chức năng về học và ghi nhớ, vì những điều chúng ta phát hiện ra trong vòng mười năm trở lại đây đó là bạn cần ngủ sau khi học để nhấn nút giữ lại những kiến thức đó để bạn không quên chúng.",
      "ipaUs": "/ˈlet ˈmiː ˈstɑːrt wɪð ðə ˈbreɪn ænd ðə ˈfʌŋkʃənz əv ˈlɜːrnɪŋ ænd ˈmeməri ˈbɪkɔːz wʌt ˈwiːv ˈdɪskʌvərd ˈoʊvər ðə ˈpæst ɔːr soʊ ˈjɪrz ɪz ðæt juː ˈniːd ˈsliːp ˈæftər ˈlɜːrnɪŋ tuː ˈesenʃəli ˈhɪt ðə ˈseɪv ˈbʌtən ɑːn ˈðoʊz ˈnuː ˈmeməriz soʊ ðæt juː ˈdoʊnt ˈfərɡet/",
      "properNouns": [],
      "keywords": [
        "start",
        "brain",
        "functions",
        "learning"
      ],
      "explanationAi": "Quá trình củng cố trí nhớ (Memory Consolidation) diễn ra trong khi ngủ giúp chuyển dịch dữ liệu tạm thời thành ký ức dài hạn vĩnh viễn.",
      "tokenCount": 46,
      "wordTimings": [
        {
          "word": "Let",
          "start": 71.37,
          "end": 71.61
        },
        {
          "word": "me",
          "start": 71.61,
          "end": 71.77
        },
        {
          "word": "start",
          "start": 71.77,
          "end": 72.171
        },
        {
          "word": "with",
          "start": 72.171,
          "end": 72.491
        },
        {
          "word": "the",
          "start": 72.491,
          "end": 72.732
        },
        {
          "word": "brain",
          "start": 72.732,
          "end": 73.132
        },
        {
          "word": "and",
          "start": 73.132,
          "end": 73.372
        },
        {
          "word": "the",
          "start": 73.372,
          "end": 73.612
        },
        {
          "word": "functions",
          "start": 73.612,
          "end": 74.333
        },
        {
          "word": "of",
          "start": 74.333,
          "end": 74.493
        },
        {
          "word": "learning",
          "start": 74.493,
          "end": 75.134
        },
        {
          "word": "and",
          "start": 75.134,
          "end": 75.374
        },
        {
          "word": "memory,",
          "start": 75.374,
          "end": 75.951
        },
        {
          "word": "because",
          "start": 75.951,
          "end": 76.512
        },
        {
          "word": "what",
          "start": 76.512,
          "end": 76.832
        },
        {
          "word": "we've",
          "start": 76.832,
          "end": 77.152
        },
        {
          "word": "discovered",
          "start": 77.152,
          "end": 77.953
        },
        {
          "word": "over",
          "start": 77.953,
          "end": 78.274
        },
        {
          "word": "the",
          "start": 78.274,
          "end": 78.514
        },
        {
          "word": "past",
          "start": 78.514,
          "end": 78.834
        },
        {
          "word": "10",
          "start": 78.834,
          "end": 78.994
        },
        {
          "word": "or",
          "start": 78.994,
          "end": 79.155
        },
        {
          "word": "so",
          "start": 79.155,
          "end": 79.315
        },
        {
          "word": "years",
          "start": 79.315,
          "end": 79.715
        },
        {
          "word": "is",
          "start": 79.715,
          "end": 79.875
        },
        {
          "word": "that",
          "start": 79.875,
          "end": 80.196
        },
        {
          "word": "you",
          "start": 80.196,
          "end": 80.436
        },
        {
          "word": "need",
          "start": 80.436,
          "end": 80.756
        },
        {
          "word": "sleep",
          "start": 80.756,
          "end": 81.157
        },
        {
          "word": "after",
          "start": 81.157,
          "end": 81.557
        },
        {
          "word": "learning",
          "start": 81.557,
          "end": 82.198
        },
        {
          "word": "to",
          "start": 82.198,
          "end": 82.358
        },
        {
          "word": "essentially",
          "start": 82.358,
          "end": 83.239
        },
        {
          "word": "hit",
          "start": 83.239,
          "end": 83.479
        },
        {
          "word": "the",
          "start": 83.479,
          "end": 83.72
        },
        {
          "word": "save",
          "start": 83.72,
          "end": 84.04
        },
        {
          "word": "button",
          "start": 84.04,
          "end": 84.521
        },
        {
          "word": "on",
          "start": 84.521,
          "end": 84.681
        },
        {
          "word": "those",
          "start": 84.681,
          "end": 85.081
        },
        {
          "word": "new",
          "start": 85.081,
          "end": 85.321
        },
        {
          "word": "memories",
          "start": 85.321,
          "end": 85.962
        },
        {
          "word": "so",
          "start": 85.962,
          "end": 86.122
        },
        {
          "word": "that",
          "start": 86.122,
          "end": 86.443
        },
        {
          "word": "you",
          "start": 86.443,
          "end": 86.683
        },
        {
          "word": "don't",
          "start": 86.683,
          "end": 87.003
        },
        {
          "word": "forget.",
          "start": 87.003,
          "end": 87.66
        }
      ]
    },
    {
      "orderIndex": 10,
      "startTime": 88.95,
      "endTime": 102.12,
      "text": "But recently, we discovered that you also need sleep before learning to actually prepare your brain, almost like a dry sponge ready to initially soak up new information.",
      "translationVi": "Nhưng gần đây, chúng ta phát hiện ra bạn cần ngủ trước khi học để não bạn chuẩn bị, nó như là một cái miếng mút khô sẵn sàng thẩm thấu những thông tin mới.",
      "ipaUs": "/bʌt ˈriːsəntli wiː ˈdɪskʌvərd ðæt juː ˈɔːlsoʊ ˈniːd ˈsliːp ˈbɪfɔːr ˈlɜːrnɪŋ tuː ˈæktʃuːəli ˈpriper jʊər ˈbreɪn ˈɔːlmoʊst laɪk ə ˈdraɪ ˈspʌndʒ ˈredi tuː ˈɪnɪʃəli ˈsoʊk ʌp ˈnuː ˈɪnfərmeɪʃən/",
      "properNouns": [],
      "keywords": [
        "recently",
        "discovered",
        "need",
        "sleep"
      ],
      "explanationAi": "Ẩn dụ y sinh học đối lập giữa 'miếng bọt biển khô' (khả năng tiếp thu tối ưu sau khi ngủ đủ) và 'mạch nhớ úng nước' (tắc nghẽn thông tin do thiếu ngủ).",
      "tokenCount": 28,
      "wordTimings": [
        {
          "word": "But",
          "start": 88.95,
          "end": 89.225
        },
        {
          "word": "recently,",
          "start": 89.225,
          "end": 90.067
        },
        {
          "word": "we",
          "start": 90.067,
          "end": 90.251
        },
        {
          "word": "discovered",
          "start": 90.251,
          "end": 91.166
        },
        {
          "word": "that",
          "start": 91.166,
          "end": 91.533
        },
        {
          "word": "you",
          "start": 91.533,
          "end": 91.807
        },
        {
          "word": "also",
          "start": 91.807,
          "end": 92.174
        },
        {
          "word": "need",
          "start": 92.174,
          "end": 92.54
        },
        {
          "word": "sleep",
          "start": 92.54,
          "end": 92.998
        },
        {
          "word": "before",
          "start": 92.998,
          "end": 93.548
        },
        {
          "word": "learning",
          "start": 93.548,
          "end": 94.28
        },
        {
          "word": "to",
          "start": 94.28,
          "end": 94.463
        },
        {
          "word": "actually",
          "start": 94.463,
          "end": 95.196
        },
        {
          "word": "prepare",
          "start": 95.196,
          "end": 95.837
        },
        {
          "word": "your",
          "start": 95.837,
          "end": 96.204
        },
        {
          "word": "brain,",
          "start": 96.204,
          "end": 96.771
        },
        {
          "word": "almost",
          "start": 96.771,
          "end": 97.321
        },
        {
          "word": "like",
          "start": 97.321,
          "end": 97.687
        },
        {
          "word": "a",
          "start": 97.687,
          "end": 97.797
        },
        {
          "word": "dry",
          "start": 97.797,
          "end": 98.072
        },
        {
          "word": "sponge",
          "start": 98.072,
          "end": 98.621
        },
        {
          "word": "ready",
          "start": 98.621,
          "end": 99.079
        },
        {
          "word": "to",
          "start": 99.079,
          "end": 99.263
        },
        {
          "word": "initially",
          "start": 99.263,
          "end": 100.087
        },
        {
          "word": "soak",
          "start": 100.087,
          "end": 100.453
        },
        {
          "word": "up",
          "start": 100.453,
          "end": 100.636
        },
        {
          "word": "new",
          "start": 100.636,
          "end": 100.911
        },
        {
          "word": "information.",
          "start": 100.911,
          "end": 102.12
        }
      ]
    },
    {
      "orderIndex": 11,
      "startTime": 103.16,
      "endTime": 111.25,
      "text": "And without sleep, the memory circuits of the brain essentially become waterlogged, as it were, and you can't absorb new memories.",
      "translationVi": "Và không ngủ đủ, các mạch ghi nhớ trong não sẽ bị ngập úng, và vì thế, bạn không thể tiếp nhận những thông tin mới.",
      "ipaUs": "/ænd ˈwɪθaʊt ˈsliːp ðə ˈmeməri ˈsɜːrkəts əv ðə ˈbreɪn ˈesenʃəli ˈbɪkʌm ˈwɔːtərlɔːɡd æz ɪt wɜːr ænd juː ˈkænt ˈəbzɔːrb ˈnuː ˈmeməriz/",
      "properNouns": [],
      "keywords": [
        "without",
        "sleep",
        "memory",
        "circuits"
      ],
      "explanationAi": "Ẩn dụ y sinh học đối lập giữa 'miếng bọt biển khô' (khả năng tiếp thu tối ưu sau khi ngủ đủ) và 'mạch nhớ úng nước' (tắc nghẽn thông tin do thiếu ngủ).",
      "tokenCount": 21,
      "wordTimings": [
        {
          "word": "And",
          "start": 103.16,
          "end": 103.379
        },
        {
          "word": "without",
          "start": 103.379,
          "end": 103.89
        },
        {
          "word": "sleep,",
          "start": 103.89,
          "end": 104.343
        },
        {
          "word": "the",
          "start": 104.343,
          "end": 104.562
        },
        {
          "word": "memory",
          "start": 104.562,
          "end": 105
        },
        {
          "word": "circuits",
          "start": 105,
          "end": 105.584
        },
        {
          "word": "of",
          "start": 105.584,
          "end": 105.73
        },
        {
          "word": "the",
          "start": 105.73,
          "end": 105.949
        },
        {
          "word": "brain",
          "start": 105.949,
          "end": 106.314
        },
        {
          "word": "essentially",
          "start": 106.314,
          "end": 107.117
        },
        {
          "word": "become",
          "start": 107.117,
          "end": 107.555
        },
        {
          "word": "waterlogged,",
          "start": 107.555,
          "end": 108.446
        },
        {
          "word": "as",
          "start": 108.446,
          "end": 108.592
        },
        {
          "word": "it",
          "start": 108.592,
          "end": 108.738
        },
        {
          "word": "were,",
          "start": 108.738,
          "end": 109.118
        },
        {
          "word": "and",
          "start": 109.118,
          "end": 109.337
        },
        {
          "word": "you",
          "start": 109.337,
          "end": 109.556
        },
        {
          "word": "can't",
          "start": 109.556,
          "end": 109.848
        },
        {
          "word": "absorb",
          "start": 109.848,
          "end": 110.286
        },
        {
          "word": "new",
          "start": 110.286,
          "end": 110.505
        },
        {
          "word": "memories.",
          "start": 110.505,
          "end": 111.25
        }
      ]
    },
    {
      "orderIndex": 12,
      "startTime": 112.16,
      "endTime": 113.99,
      "text": "So let me show you the data.",
      "translationVi": "Hãy để tôi đưa ra một vài số liệu.",
      "ipaUs": "/soʊ ˈlet ˈmiː ˈʃoʊ juː ðə ˈdeɪtə/",
      "properNouns": [],
      "keywords": [
        "show",
        "data"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 7,
      "wordTimings": [
        {
          "word": "So",
          "start": 112.16,
          "end": 112.318
        },
        {
          "word": "let",
          "start": 112.318,
          "end": 112.554
        },
        {
          "word": "me",
          "start": 112.554,
          "end": 112.712
        },
        {
          "word": "show",
          "start": 112.712,
          "end": 113.028
        },
        {
          "word": "you",
          "start": 113.028,
          "end": 113.264
        },
        {
          "word": "the",
          "start": 113.264,
          "end": 113.501
        },
        {
          "word": "data.",
          "start": 113.501,
          "end": 113.99
        }
      ]
    },
    {
      "orderIndex": 13,
      "startTime": 114.08,
      "endTime": 120.91,
      "text": "Here in this study, we decided to test the hypothesis that pulling the all-nighter was a good idea.",
      "translationVi": "Trong nghiên cứu này, chúng tôi kiểm tra giả thuyết rằng thức trắng đêm để học là một ý kiến hay.",
      "ipaUs": "/ˈhiːr ɪn ðɪs ˈstʌdi wiː ˈdɪsaɪdɪd tuː ˈtest ðə ˈhaɪpɑːθəsəs ðæt ˈpʊlɪŋ ðə ɔːl ˈnaɪtər wʌz ə ˈɡʊd ˈaɪdiːə/",
      "properNouns": [],
      "keywords": [
        "here",
        "study",
        "decided",
        "test"
      ],
      "explanationAi": "Thực nghiệm chứng minh thức trắng đêm gây thâm hụt nghiêm trọng tới 40% dung lượng ghi nhớ thông tin mới vào cấu trúc thần kinh não bộ.",
      "tokenCount": 18,
      "wordTimings": [
        {
          "word": "Here",
          "start": 114.08,
          "end": 114.411
        },
        {
          "word": "in",
          "start": 114.411,
          "end": 114.576
        },
        {
          "word": "this",
          "start": 114.576,
          "end": 114.907
        },
        {
          "word": "study,",
          "start": 114.907,
          "end": 115.42
        },
        {
          "word": "we",
          "start": 115.42,
          "end": 115.585
        },
        {
          "word": "decided",
          "start": 115.585,
          "end": 116.164
        },
        {
          "word": "to",
          "start": 116.164,
          "end": 116.329
        },
        {
          "word": "test",
          "start": 116.329,
          "end": 116.66
        },
        {
          "word": "the",
          "start": 116.66,
          "end": 116.908
        },
        {
          "word": "hypothesis",
          "start": 116.908,
          "end": 117.735
        },
        {
          "word": "that",
          "start": 117.735,
          "end": 118.066
        },
        {
          "word": "pulling",
          "start": 118.066,
          "end": 118.644
        },
        {
          "word": "the",
          "start": 118.644,
          "end": 118.892
        },
        {
          "word": "all-nighter",
          "start": 118.892,
          "end": 119.719
        },
        {
          "word": "was",
          "start": 119.719,
          "end": 119.967
        },
        {
          "word": "a",
          "start": 119.967,
          "end": 120.067
        },
        {
          "word": "good",
          "start": 120.067,
          "end": 120.397
        },
        {
          "word": "idea.",
          "start": 120.397,
          "end": 120.91
        }
      ]
    },
    {
      "orderIndex": 14,
      "startTime": 122.25,
      "endTime": 131.57,
      "text": "So we took a group of individuals and we assigned them to one of two experimental groups: a sleep group and a sleep deprivation group.",
      "translationVi": "Chúng tôi chọn ra một nhóm người và chỉ định họ vào một trong hai nhóm thử nghiệm: Một nhóm ngủ và một nhóm thiếu ngủ.",
      "ipaUs": "/soʊ wiː ˈtʊk ə ˈɡruːp əv ˈɪndəvɪdʒəwəlz ænd wiː ˈəsaɪnd ðem tuː wʌn əv tuː ˈɪksperɪmentəl ˈɡruːps ə ˈsliːp ˈɡruːp ænd ə ˈsliːp ˈdeprəveɪʃən ˈɡruːp/",
      "properNouns": [],
      "keywords": [
        "took",
        "group",
        "individuals",
        "assigned"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 25,
      "wordTimings": [
        {
          "word": "So",
          "start": 122.25,
          "end": 122.416
        },
        {
          "word": "we",
          "start": 122.416,
          "end": 122.583
        },
        {
          "word": "took",
          "start": 122.583,
          "end": 122.916
        },
        {
          "word": "a",
          "start": 122.916,
          "end": 123.016
        },
        {
          "word": "group",
          "start": 123.016,
          "end": 123.432
        },
        {
          "word": "of",
          "start": 123.432,
          "end": 123.598
        },
        {
          "word": "individuals",
          "start": 123.598,
          "end": 124.513
        },
        {
          "word": "and",
          "start": 124.513,
          "end": 124.763
        },
        {
          "word": "we",
          "start": 124.763,
          "end": 124.93
        },
        {
          "word": "assigned",
          "start": 124.93,
          "end": 125.595
        },
        {
          "word": "them",
          "start": 125.595,
          "end": 125.928
        },
        {
          "word": "to",
          "start": 125.928,
          "end": 126.095
        },
        {
          "word": "one",
          "start": 126.095,
          "end": 126.344
        },
        {
          "word": "of",
          "start": 126.344,
          "end": 126.511
        },
        {
          "word": "two",
          "start": 126.511,
          "end": 126.76
        },
        {
          "word": "experimental",
          "start": 126.76,
          "end": 127.759
        },
        {
          "word": "groups:",
          "start": 127.759,
          "end": 128.358
        },
        {
          "word": "a",
          "start": 128.358,
          "end": 128.458
        },
        {
          "word": "sleep",
          "start": 128.458,
          "end": 128.874
        },
        {
          "word": "group",
          "start": 128.874,
          "end": 129.29
        },
        {
          "word": "and",
          "start": 129.29,
          "end": 129.54
        },
        {
          "word": "a",
          "start": 129.54,
          "end": 129.639
        },
        {
          "word": "sleep",
          "start": 129.639,
          "end": 130.056
        },
        {
          "word": "deprivation",
          "start": 130.056,
          "end": 130.971
        },
        {
          "word": "group.",
          "start": 130.971,
          "end": 131.57
        }
      ]
    },
    {
      "orderIndex": 15,
      "startTime": 131.66,
      "endTime": 141.16,
      "text": "Now the sleep group, they're going to get a full eight hours of slumber, but the deprivation group, we're going to keep them awake in the laboratory, under full supervision.",
      "translationVi": "Nhóm ngủ sẽ được ngủ đủ tám tiếng, Nhưng với nhóm thiếu ngủ, trong phòng thí nghiệm, và giám sát chặt chẽ.",
      "ipaUs": "/naʊ ðə ˈsliːp ˈɡruːp ˈðer ˈɡoʊɪŋ tuː ɡet ə ˈfʊl ˈeɪt ˈaʊərz əv ˈslʌmbər bʌt ðə ˈdeprəveɪʃən ˈɡruːp ˈwiːr ˈɡoʊɪŋ tuː ˈkiːp ðem ˈəweɪk ɪn ðə ˈlæbrətɔːri ˈʌndər ˈfʊl ˈsuːpərvɪʒən/",
      "properNouns": [],
      "keywords": [
        "sleep",
        "group",
        "full",
        "eight"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 30,
      "wordTimings": [
        {
          "word": "Now",
          "start": 131.66,
          "end": 131.858
        },
        {
          "word": "the",
          "start": 131.858,
          "end": 132.055
        },
        {
          "word": "sleep",
          "start": 132.055,
          "end": 132.385
        },
        {
          "word": "group,",
          "start": 132.385,
          "end": 132.793
        },
        {
          "word": "they're",
          "start": 132.793,
          "end": 133.188
        },
        {
          "word": "going",
          "start": 133.188,
          "end": 133.518
        },
        {
          "word": "to",
          "start": 133.518,
          "end": 133.65
        },
        {
          "word": "get",
          "start": 133.65,
          "end": 133.847
        },
        {
          "word": "a",
          "start": 133.847,
          "end": 133.926
        },
        {
          "word": "full",
          "start": 133.926,
          "end": 134.19
        },
        {
          "word": "eight",
          "start": 134.19,
          "end": 134.519
        },
        {
          "word": "hours",
          "start": 134.519,
          "end": 134.849
        },
        {
          "word": "of",
          "start": 134.849,
          "end": 134.98
        },
        {
          "word": "slumber,",
          "start": 134.98,
          "end": 135.521
        },
        {
          "word": "but",
          "start": 135.521,
          "end": 135.718
        },
        {
          "word": "the",
          "start": 135.718,
          "end": 135.916
        },
        {
          "word": "deprivation",
          "start": 135.916,
          "end": 136.641
        },
        {
          "word": "group,",
          "start": 136.641,
          "end": 137.049
        },
        {
          "word": "we're",
          "start": 137.049,
          "end": 137.313
        },
        {
          "word": "going",
          "start": 137.313,
          "end": 137.642
        },
        {
          "word": "to",
          "start": 137.642,
          "end": 137.774
        },
        {
          "word": "keep",
          "start": 137.774,
          "end": 138.037
        },
        {
          "word": "them",
          "start": 138.037,
          "end": 138.301
        },
        {
          "word": "awake",
          "start": 138.301,
          "end": 138.63
        },
        {
          "word": "in",
          "start": 138.63,
          "end": 138.762
        },
        {
          "word": "the",
          "start": 138.762,
          "end": 138.96
        },
        {
          "word": "laboratory,",
          "start": 138.96,
          "end": 139.697
        },
        {
          "word": "under",
          "start": 139.697,
          "end": 140.027
        },
        {
          "word": "full",
          "start": 140.027,
          "end": 140.29
        },
        {
          "word": "supervision.",
          "start": 140.29,
          "end": 141.16
        }
      ]
    },
    {
      "orderIndex": 16,
      "startTime": 141.66,
      "endTime": 146.04,
      "text": "There's no naps or caffeine, by the way, so it's miserable for everyone involved.",
      "translationVi": "Họ không được ngủ trưa hay uống cafe, nên điều đó khiến họ khổ sở.",
      "ipaUs": "/ˈðerz noʊ ˈnæps ɔːr ˈkæfiːn baɪ ðə weɪ soʊ ˈɪts ˈmɪzərəbəl fɔːr ˈevriwʌn ˈɪnvɑːlvd/",
      "properNouns": [],
      "keywords": [
        "naps",
        "caffeine",
        "miserable",
        "everyone"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 14,
      "wordTimings": [
        {
          "word": "There's",
          "start": 141.66,
          "end": 142.049
        },
        {
          "word": "no",
          "start": 142.049,
          "end": 142.178
        },
        {
          "word": "naps",
          "start": 142.178,
          "end": 142.438
        },
        {
          "word": "or",
          "start": 142.438,
          "end": 142.567
        },
        {
          "word": "caffeine,",
          "start": 142.567,
          "end": 143.163
        },
        {
          "word": "by",
          "start": 143.163,
          "end": 143.293
        },
        {
          "word": "the",
          "start": 143.293,
          "end": 143.487
        },
        {
          "word": "way,",
          "start": 143.487,
          "end": 143.759
        },
        {
          "word": "so",
          "start": 143.759,
          "end": 143.889
        },
        {
          "word": "it's",
          "start": 143.889,
          "end": 144.083
        },
        {
          "word": "miserable",
          "start": 144.083,
          "end": 144.666
        },
        {
          "word": "for",
          "start": 144.666,
          "end": 144.861
        },
        {
          "word": "everyone",
          "start": 144.861,
          "end": 145.379
        },
        {
          "word": "involved.",
          "start": 145.379,
          "end": 146.04
        }
      ]
    },
    {
      "orderIndex": 17,
      "startTime": 146.58,
      "endTime": 159.49,
      "text": "And then the next day, we're going to place those participants inside an MRI scanner and we're going to have them try and learn a whole list of new facts as we're taking snapshots of brain activity.",
      "translationVi": "Và ngày hôm sau, chúng tôi chụp cộng hưởng từ các thành viên tham gia thí nghiệm và để họ tiếp cận và học toàn bộ kiến thức mới cùng lúc chúng tôi chụp các hoạt động của bộ não.",
      "ipaUs": "/ænd ðen ðə ˈnekst deɪ ˈwiːr ˈɡoʊɪŋ tuː ˈpleɪs ˈðoʊz ˈpɑːrtɪsəpənts ˈɪnsaɪd æn ˌem ɑːr ˈaɪ ˈskænər ænd ˈwiːr ˈɡoʊɪŋ tuː hæv ðem ˈtraɪ ænd ˈlɜːrn ə ˈhoʊl ˈlɪst əv ˈnuː ˈfækts æz ˈwiːr ˈteɪkɪŋ ˈsnæpʃɑːts əv ˈbreɪn ˈæktɪvəti/",
      "properNouns": [
        "MRI"
      ],
      "keywords": [
        "next",
        "place",
        "those",
        "participants"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 37,
      "wordTimings": [
        {
          "word": "And",
          "start": 146.58,
          "end": 146.821
        },
        {
          "word": "then",
          "start": 146.821,
          "end": 147.143
        },
        {
          "word": "the",
          "start": 147.143,
          "end": 147.384
        },
        {
          "word": "next",
          "start": 147.384,
          "end": 147.705
        },
        {
          "word": "day,",
          "start": 147.705,
          "end": 148.043
        },
        {
          "word": "we're",
          "start": 148.043,
          "end": 148.365
        },
        {
          "word": "going",
          "start": 148.365,
          "end": 148.767
        },
        {
          "word": "to",
          "start": 148.767,
          "end": 148.927
        },
        {
          "word": "place",
          "start": 148.927,
          "end": 149.329
        },
        {
          "word": "those",
          "start": 149.329,
          "end": 149.731
        },
        {
          "word": "participants",
          "start": 149.731,
          "end": 150.696
        },
        {
          "word": "inside",
          "start": 150.696,
          "end": 151.178
        },
        {
          "word": "an",
          "start": 151.178,
          "end": 151.339
        },
        {
          "word": "MRI",
          "start": 151.339,
          "end": 151.58
        },
        {
          "word": "scanner",
          "start": 151.58,
          "end": 152.143
        },
        {
          "word": "and",
          "start": 152.143,
          "end": 152.384
        },
        {
          "word": "we're",
          "start": 152.384,
          "end": 152.705
        },
        {
          "word": "going",
          "start": 152.705,
          "end": 153.107
        },
        {
          "word": "to",
          "start": 153.107,
          "end": 153.268
        },
        {
          "word": "have",
          "start": 153.268,
          "end": 153.59
        },
        {
          "word": "them",
          "start": 153.59,
          "end": 153.911
        },
        {
          "word": "try",
          "start": 153.911,
          "end": 154.152
        },
        {
          "word": "and",
          "start": 154.152,
          "end": 154.394
        },
        {
          "word": "learn",
          "start": 154.394,
          "end": 154.795
        },
        {
          "word": "a",
          "start": 154.795,
          "end": 154.892
        },
        {
          "word": "whole",
          "start": 154.892,
          "end": 155.294
        },
        {
          "word": "list",
          "start": 155.294,
          "end": 155.615
        },
        {
          "word": "of",
          "start": 155.615,
          "end": 155.776
        },
        {
          "word": "new",
          "start": 155.776,
          "end": 156.017
        },
        {
          "word": "facts",
          "start": 156.017,
          "end": 156.419
        },
        {
          "word": "as",
          "start": 156.419,
          "end": 156.58
        },
        {
          "word": "we're",
          "start": 156.58,
          "end": 156.902
        },
        {
          "word": "taking",
          "start": 156.902,
          "end": 157.384
        },
        {
          "word": "snapshots",
          "start": 157.384,
          "end": 158.107
        },
        {
          "word": "of",
          "start": 158.107,
          "end": 158.268
        },
        {
          "word": "brain",
          "start": 158.268,
          "end": 158.67
        },
        {
          "word": "activity.",
          "start": 158.67,
          "end": 159.49
        }
      ]
    },
    {
      "orderIndex": 18,
      "startTime": 159.58,
      "endTime": 164.08,
      "text": "And then we're going to test them to see how effective that learning has been.",
      "translationVi": "Và sau đó chúng tôi kiểm tra chúng để xem việc học có hiệu quả như thế nào.",
      "ipaUs": "/ænd ðen ˈwiːr ˈɡoʊɪŋ tuː ˈtest ðem tuː siː haʊ ˈɪfektɪv ðæt ˈlɜːrnɪŋ hæz bɪn/",
      "properNouns": [],
      "keywords": [
        "test",
        "effective",
        "learning"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 15,
      "wordTimings": [
        {
          "word": "And",
          "start": 159.58,
          "end": 159.79
        },
        {
          "word": "then",
          "start": 159.79,
          "end": 160.071
        },
        {
          "word": "we're",
          "start": 160.071,
          "end": 160.351
        },
        {
          "word": "going",
          "start": 160.351,
          "end": 160.701
        },
        {
          "word": "to",
          "start": 160.701,
          "end": 160.842
        },
        {
          "word": "test",
          "start": 160.842,
          "end": 161.122
        },
        {
          "word": "them",
          "start": 161.122,
          "end": 161.402
        },
        {
          "word": "to",
          "start": 161.402,
          "end": 161.543
        },
        {
          "word": "see",
          "start": 161.543,
          "end": 161.753
        },
        {
          "word": "how",
          "start": 161.753,
          "end": 161.963
        },
        {
          "word": "effective",
          "start": 161.963,
          "end": 162.594
        },
        {
          "word": "that",
          "start": 162.594,
          "end": 162.874
        },
        {
          "word": "learning",
          "start": 162.874,
          "end": 163.435
        },
        {
          "word": "has",
          "start": 163.435,
          "end": 163.645
        },
        {
          "word": "been.",
          "start": 163.645,
          "end": 164.08
        }
      ]
    },
    {
      "orderIndex": 19,
      "startTime": 164.95,
      "endTime": 167.87,
      "text": "And that's what you're looking at here on the vertical axis.",
      "translationVi": "Và đó là những gì bạn nhìn thấy trên cột dọc kia.",
      "ipaUs": "/ænd ˈðæts wʌt ˈjʊr ˈlʊkɪŋ æt ˈhiːr ɑːn ðə ˈvɜːrtɪkəl ˈæksəs/",
      "properNouns": [],
      "keywords": [
        "looking",
        "here",
        "vertical",
        "axis"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 11,
      "wordTimings": [
        {
          "word": "And",
          "start": 164.95,
          "end": 165.128
        },
        {
          "word": "that's",
          "start": 165.128,
          "end": 165.425
        },
        {
          "word": "what",
          "start": 165.425,
          "end": 165.662
        },
        {
          "word": "you're",
          "start": 165.662,
          "end": 165.959
        },
        {
          "word": "looking",
          "start": 165.959,
          "end": 166.374
        },
        {
          "word": "at",
          "start": 166.374,
          "end": 166.493
        },
        {
          "word": "here",
          "start": 166.493,
          "end": 166.73
        },
        {
          "word": "on",
          "start": 166.73,
          "end": 166.849
        },
        {
          "word": "the",
          "start": 166.849,
          "end": 167.027
        },
        {
          "word": "vertical",
          "start": 167.027,
          "end": 167.502
        },
        {
          "word": "axis.",
          "start": 167.502,
          "end": 167.87
        }
      ]
    },
    {
      "orderIndex": 20,
      "startTime": 168.5,
      "endTime": 179.75,
      "text": "And when you put those two groups head to head, what you find is a quite significant, 40-percent deficit in the ability of the brain to make new memories without sleep.",
      "translationVi": "Và khi bạn đặt hai nhóm này bên cạnh nhau, bạn sẽ thấy một sự khác biệt rõ rệt, tới 40 phần trăm kém hơn trong khả năng của bộ não để tạo ra miền nhớ mới nếu không ngủ đủ.",
      "ipaUs": "/ænd wen juː ˈpʊt ˈðoʊz tuː ˈɡruːps ˈhed tuː ˈhed wʌt juː faɪnd ɪz ə ˈkwaɪt ˈsəɡnɪfɪkənt -percent ˈdefəsət ɪn ðə ˈəbɪlətiː əv ðə ˈbreɪn tuː meɪk ˈnuː ˈmeməriz ˈwɪθaʊt ˈsliːp/",
      "properNouns": [],
      "keywords": [
        "those",
        "groups",
        "head",
        "find"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 31,
      "wordTimings": [
        {
          "word": "And",
          "start": 168.5,
          "end": 168.743
        },
        {
          "word": "when",
          "start": 168.743,
          "end": 169.067
        },
        {
          "word": "you",
          "start": 169.067,
          "end": 169.311
        },
        {
          "word": "put",
          "start": 169.311,
          "end": 169.554
        },
        {
          "word": "those",
          "start": 169.554,
          "end": 169.959
        },
        {
          "word": "two",
          "start": 169.959,
          "end": 170.202
        },
        {
          "word": "groups",
          "start": 170.202,
          "end": 170.688
        },
        {
          "word": "head",
          "start": 170.688,
          "end": 171.013
        },
        {
          "word": "to",
          "start": 171.013,
          "end": 171.175
        },
        {
          "word": "head,",
          "start": 171.175,
          "end": 171.596
        },
        {
          "word": "what",
          "start": 171.596,
          "end": 171.92
        },
        {
          "word": "you",
          "start": 171.92,
          "end": 172.164
        },
        {
          "word": "find",
          "start": 172.164,
          "end": 172.488
        },
        {
          "word": "is",
          "start": 172.488,
          "end": 172.65
        },
        {
          "word": "a",
          "start": 172.65,
          "end": 172.747
        },
        {
          "word": "quite",
          "start": 172.747,
          "end": 173.152
        },
        {
          "word": "significant,",
          "start": 173.152,
          "end": 174.141
        },
        {
          "word": "40-percent",
          "start": 174.141,
          "end": 174.871
        },
        {
          "word": "deficit",
          "start": 174.871,
          "end": 175.438
        },
        {
          "word": "in",
          "start": 175.438,
          "end": 175.6
        },
        {
          "word": "the",
          "start": 175.6,
          "end": 175.843
        },
        {
          "word": "ability",
          "start": 175.843,
          "end": 176.411
        },
        {
          "word": "of",
          "start": 176.411,
          "end": 176.573
        },
        {
          "word": "the",
          "start": 176.573,
          "end": 176.816
        },
        {
          "word": "brain",
          "start": 176.816,
          "end": 177.221
        },
        {
          "word": "to",
          "start": 177.221,
          "end": 177.383
        },
        {
          "word": "make",
          "start": 177.383,
          "end": 177.707
        },
        {
          "word": "new",
          "start": 177.707,
          "end": 177.951
        },
        {
          "word": "memories",
          "start": 177.951,
          "end": 178.599
        },
        {
          "word": "without",
          "start": 178.599,
          "end": 179.166
        },
        {
          "word": "sleep.",
          "start": 179.166,
          "end": 179.75
        }
      ]
    },
    {
      "orderIndex": 21,
      "startTime": 181.04,
      "endTime": 187.58,
      "text": "I think this should be concerning, considering what we know is happening to sleep in our education populations right now.",
      "translationVi": "Tôi nghĩ điều này đáng lo ngại, khi xem xét những gì chúng ta đã biết giấc ngủ trong giáo dục phổ biến hiện tại.",
      "ipaUs": "/aɪ ˈθɪŋk ðɪs ˈʃʊd biː ˈkənsɜːrnɪŋ ˈkənsɪdərɪŋ wʌt wiː ˈnoʊ ɪz ˈhæpənɪŋ tuː ˈsliːp ɪn ˈaʊər ˈedʒəkeɪʃən ˈpɑːpjəleɪʃənz ˈraɪt naʊ/",
      "properNouns": [],
      "keywords": [
        "think",
        "should",
        "concerning",
        "considering"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 20,
      "wordTimings": [
        {
          "word": "I",
          "start": 181.04,
          "end": 181.116
        },
        {
          "word": "think",
          "start": 181.116,
          "end": 181.431
        },
        {
          "word": "this",
          "start": 181.431,
          "end": 181.684
        },
        {
          "word": "should",
          "start": 181.684,
          "end": 182.063
        },
        {
          "word": "be",
          "start": 182.063,
          "end": 182.189
        },
        {
          "word": "concerning,",
          "start": 182.189,
          "end": 182.896
        },
        {
          "word": "considering",
          "start": 182.896,
          "end": 183.59
        },
        {
          "word": "what",
          "start": 183.59,
          "end": 183.843
        },
        {
          "word": "we",
          "start": 183.843,
          "end": 183.969
        },
        {
          "word": "know",
          "start": 183.969,
          "end": 184.222
        },
        {
          "word": "is",
          "start": 184.222,
          "end": 184.348
        },
        {
          "word": "happening",
          "start": 184.348,
          "end": 184.916
        },
        {
          "word": "to",
          "start": 184.916,
          "end": 185.042
        },
        {
          "word": "sleep",
          "start": 185.042,
          "end": 185.358
        },
        {
          "word": "in",
          "start": 185.358,
          "end": 185.484
        },
        {
          "word": "our",
          "start": 185.484,
          "end": 185.674
        },
        {
          "word": "education",
          "start": 185.674,
          "end": 186.242
        },
        {
          "word": "populations",
          "start": 186.242,
          "end": 186.936
        },
        {
          "word": "right",
          "start": 186.936,
          "end": 187.252
        },
        {
          "word": "now.",
          "start": 187.252,
          "end": 187.58
        }
      ]
    },
    {
      "orderIndex": 22,
      "startTime": 188.54,
      "endTime": 196.79,
      "text": "In fact, to put that in context, it would be the difference in a child acing an exam versus failing it miserably -- 40 percent.",
      "translationVi": "Trên thực tế, để dễ hiểu hơn, Đó là sự khác biệt giữa một đứa trẻ thi tốt so với thi trượt thảm hại là 40 phần trăm.",
      "ipaUs": "/ɪn ˈfækt tuː ˈpʊt ðæt ɪn ˈkɑːntekst ɪt wʊd biː ðə ˈdɪfərəns ɪn ə ˈtʃaɪld acing æn ˈɪɡzæm ˈvɜːrsəs ˈfeɪlɪŋ ɪt ˈmɪzərəbli ˈpərsent/",
      "properNouns": [],
      "keywords": [
        "fact",
        "context",
        "difference",
        "child"
      ],
      "explanationAi": "Thực nghiệm chứng minh thức trắng đêm gây thâm hụt nghiêm trọng tới 40% dung lượng ghi nhớ thông tin mới vào cấu trúc thần kinh não bộ.",
      "tokenCount": 24,
      "wordTimings": [
        {
          "word": "In",
          "start": 188.54,
          "end": 188.699
        },
        {
          "word": "fact,",
          "start": 188.699,
          "end": 189.111
        },
        {
          "word": "to",
          "start": 189.111,
          "end": 189.27
        },
        {
          "word": "put",
          "start": 189.27,
          "end": 189.508
        },
        {
          "word": "that",
          "start": 189.508,
          "end": 189.825
        },
        {
          "word": "in",
          "start": 189.825,
          "end": 189.984
        },
        {
          "word": "context,",
          "start": 189.984,
          "end": 190.634
        },
        {
          "word": "it",
          "start": 190.634,
          "end": 190.793
        },
        {
          "word": "would",
          "start": 190.793,
          "end": 191.19
        },
        {
          "word": "be",
          "start": 191.19,
          "end": 191.348
        },
        {
          "word": "the",
          "start": 191.348,
          "end": 191.586
        },
        {
          "word": "difference",
          "start": 191.586,
          "end": 192.379
        },
        {
          "word": "in",
          "start": 192.379,
          "end": 192.538
        },
        {
          "word": "a",
          "start": 192.538,
          "end": 192.633
        },
        {
          "word": "child",
          "start": 192.633,
          "end": 193.03
        },
        {
          "word": "acing",
          "start": 193.03,
          "end": 193.427
        },
        {
          "word": "an",
          "start": 193.427,
          "end": 193.585
        },
        {
          "word": "exam",
          "start": 193.585,
          "end": 193.903
        },
        {
          "word": "versus",
          "start": 193.903,
          "end": 194.378
        },
        {
          "word": "failing",
          "start": 194.378,
          "end": 194.934
        },
        {
          "word": "it",
          "start": 194.934,
          "end": 195.092
        },
        {
          "word": "miserably",
          "start": 195.092,
          "end": 195.806
        },
        {
          "word": "--",
          "start": 195.806,
          "end": 195.902
        },
        {
          "word": "40",
          "start": 195.902,
          "end": 196.06
        },
        {
          "word": "percent.",
          "start": 196.06,
          "end": 196.79
        }
      ]
    },
    {
      "orderIndex": 23,
      "startTime": 198.29,
      "endTime": 205.62,
      "text": "And we've gone on to discover what goes wrong within your brain to produce these types of learning disabilities.",
      "translationVi": "Và chúng tôi tiếp tục tìm ra một số vấn đề trong não bộ của bạn khiến chúng tạo ra những khiếm khuyết về khả năng học tập.",
      "ipaUs": "/ænd ˈwiːv ˈɡɔːn ɑːn tuː ˈdɪskʌvər wʌt ˈɡoʊz ˈrɔːŋ ˈwɪðɪn jʊər ˈbreɪn tuː ˈprəduːs ðiːz ˈtaɪps əv ˈlɜːrnɪŋ ˈdɪsəbɪlətiz/",
      "properNouns": [],
      "keywords": [
        "gone",
        "discover",
        "goes",
        "wrong"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 19,
      "wordTimings": [
        {
          "word": "And",
          "start": 198.29,
          "end": 198.523
        },
        {
          "word": "we've",
          "start": 198.523,
          "end": 198.835
        },
        {
          "word": "gone",
          "start": 198.835,
          "end": 199.146
        },
        {
          "word": "on",
          "start": 199.146,
          "end": 199.302
        },
        {
          "word": "to",
          "start": 199.302,
          "end": 199.457
        },
        {
          "word": "discover",
          "start": 199.457,
          "end": 200.08
        },
        {
          "word": "what",
          "start": 200.08,
          "end": 200.391
        },
        {
          "word": "goes",
          "start": 200.391,
          "end": 200.702
        },
        {
          "word": "wrong",
          "start": 200.702,
          "end": 201.091
        },
        {
          "word": "within",
          "start": 201.091,
          "end": 201.558
        },
        {
          "word": "your",
          "start": 201.558,
          "end": 201.869
        },
        {
          "word": "brain",
          "start": 201.869,
          "end": 202.258
        },
        {
          "word": "to",
          "start": 202.258,
          "end": 202.414
        },
        {
          "word": "produce",
          "start": 202.414,
          "end": 202.959
        },
        {
          "word": "these",
          "start": 202.959,
          "end": 203.348
        },
        {
          "word": "types",
          "start": 203.348,
          "end": 203.737
        },
        {
          "word": "of",
          "start": 203.737,
          "end": 203.893
        },
        {
          "word": "learning",
          "start": 203.893,
          "end": 204.515
        },
        {
          "word": "disabilities.",
          "start": 204.515,
          "end": 205.62
        }
      ]
    },
    {
      "orderIndex": 24,
      "startTime": 206.75,
      "endTime": 212.91,
      "text": "And there's a structure that sits on the left and the right side of your brain, called the hippocampus.",
      "translationVi": "Và có một bộ phận nằm trên phía trái và phải của bộ não chúng ta, gọi là Hồi hải mã.",
      "ipaUs": "/ænd ˈðerz ə ˈstrʌktʃər ðæt ˈsɪts ɑːn ðə ˈleft ænd ðə ˈraɪt ˈsaɪd əv jʊər ˈbreɪn ˈkɔːld ðə ˌhɪpəˈkæmpəs/",
      "properNouns": [],
      "keywords": [
        "structure",
        "sits",
        "left",
        "right"
      ],
      "explanationAi": "Vùng hồi hải mã (Hippocampus) đóng vai trò như chiếc hộp thư tạm thời của não bộ, tiếp nhận và lưu giữ các gói dữ liệu ký ức mới trong ngày.",
      "tokenCount": 19,
      "wordTimings": [
        {
          "word": "And",
          "start": 206.75,
          "end": 206.966
        },
        {
          "word": "there's",
          "start": 206.966,
          "end": 207.398
        },
        {
          "word": "a",
          "start": 207.398,
          "end": 207.484
        },
        {
          "word": "structure",
          "start": 207.484,
          "end": 208.132
        },
        {
          "word": "that",
          "start": 208.132,
          "end": 208.42
        },
        {
          "word": "sits",
          "start": 208.42,
          "end": 208.707
        },
        {
          "word": "on",
          "start": 208.707,
          "end": 208.851
        },
        {
          "word": "the",
          "start": 208.851,
          "end": 209.067
        },
        {
          "word": "left",
          "start": 209.067,
          "end": 209.355
        },
        {
          "word": "and",
          "start": 209.355,
          "end": 209.571
        },
        {
          "word": "the",
          "start": 209.571,
          "end": 209.787
        },
        {
          "word": "right",
          "start": 209.787,
          "end": 210.147
        },
        {
          "word": "side",
          "start": 210.147,
          "end": 210.434
        },
        {
          "word": "of",
          "start": 210.434,
          "end": 210.578
        },
        {
          "word": "your",
          "start": 210.578,
          "end": 210.866
        },
        {
          "word": "brain,",
          "start": 210.866,
          "end": 211.312
        },
        {
          "word": "called",
          "start": 211.312,
          "end": 211.744
        },
        {
          "word": "the",
          "start": 211.744,
          "end": 211.96
        },
        {
          "word": "hippocampus.",
          "start": 211.96,
          "end": 212.91
        }
      ]
    },
    {
      "orderIndex": 25,
      "startTime": 213,
      "endTime": 218.04,
      "text": "And you can think of the hippocampus almost like the informational inbox of your brain.",
      "translationVi": "Và bạn có thể nghĩ về Hồi hải mã gần như là hộp thông tin của bộ não.",
      "ipaUs": "/ænd juː kæn ˈθɪŋk əv ðə ˌhɪpəˈkæmpəs ˈɔːlmoʊst laɪk ðə ˈɪnfərmeɪʃənəl ˈɪnbɑːks əv jʊər ˈbreɪn/",
      "properNouns": [],
      "keywords": [
        "think",
        "hippocampus",
        "almost",
        "like"
      ],
      "explanationAi": "Vùng hồi hải mã (Hippocampus) đóng vai trò như chiếc hộp thư tạm thời của não bộ, tiếp nhận và lưu giữ các gói dữ liệu ký ức mới trong ngày.",
      "tokenCount": 15,
      "wordTimings": [
        {
          "word": "And",
          "start": 213,
          "end": 213.204
        },
        {
          "word": "you",
          "start": 213.204,
          "end": 213.408
        },
        {
          "word": "can",
          "start": 213.408,
          "end": 213.611
        },
        {
          "word": "think",
          "start": 213.611,
          "end": 213.951
        },
        {
          "word": "of",
          "start": 213.951,
          "end": 214.087
        },
        {
          "word": "the",
          "start": 214.087,
          "end": 214.291
        },
        {
          "word": "hippocampus",
          "start": 214.291,
          "end": 215.038
        },
        {
          "word": "almost",
          "start": 215.038,
          "end": 215.445
        },
        {
          "word": "like",
          "start": 215.445,
          "end": 215.717
        },
        {
          "word": "the",
          "start": 215.717,
          "end": 215.921
        },
        {
          "word": "informational",
          "start": 215.921,
          "end": 216.804
        },
        {
          "word": "inbox",
          "start": 216.804,
          "end": 217.143
        },
        {
          "word": "of",
          "start": 217.143,
          "end": 217.279
        },
        {
          "word": "your",
          "start": 217.279,
          "end": 217.551
        },
        {
          "word": "brain.",
          "start": 217.551,
          "end": 218.04
        }
      ]
    },
    {
      "orderIndex": 26,
      "startTime": 218.62,
      "endTime": 223.33,
      "text": "It's very good at receiving new memory files and then holding on to them.",
      "translationVi": "Nó rất giỏi tiếp nhận thông tin mới và giữ chúng lại.",
      "ipaUs": "/ˈɪts ˈveri ˈɡʊd æt ˈrəsiːvɪŋ ˈnuː ˈmeməri ˈfaɪlz ænd ðen ˈhoʊldɪŋ ɑːn tuː ðem/",
      "properNouns": [],
      "keywords": [
        "good",
        "receiving",
        "memory",
        "files"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 14,
      "wordTimings": [
        {
          "word": "It's",
          "start": 218.62,
          "end": 218.855
        },
        {
          "word": "very",
          "start": 218.855,
          "end": 219.168
        },
        {
          "word": "good",
          "start": 219.168,
          "end": 219.481
        },
        {
          "word": "at",
          "start": 219.481,
          "end": 219.637
        },
        {
          "word": "receiving",
          "start": 219.637,
          "end": 220.341
        },
        {
          "word": "new",
          "start": 220.341,
          "end": 220.576
        },
        {
          "word": "memory",
          "start": 220.576,
          "end": 221.045
        },
        {
          "word": "files",
          "start": 221.045,
          "end": 221.437
        },
        {
          "word": "and",
          "start": 221.437,
          "end": 221.671
        },
        {
          "word": "then",
          "start": 221.671,
          "end": 221.984
        },
        {
          "word": "holding",
          "start": 221.984,
          "end": 222.532
        },
        {
          "word": "on",
          "start": 222.532,
          "end": 222.688
        },
        {
          "word": "to",
          "start": 222.688,
          "end": 222.845
        },
        {
          "word": "them.",
          "start": 222.845,
          "end": 223.33
        }
      ]
    },
    {
      "orderIndex": 27,
      "startTime": 224.91,
      "endTime": 233.29,
      "text": "And when you look at this structure in those people who'd had a full night of sleep, we saw lots of healthy learning-related activity.",
      "translationVi": "Và khi bạn nhìn vào bộ phận này ở những người ngủ đủ giấc, chúng tôi nhìn thấy rất nhiều hoạt động tích cực liên quan đến việc học.",
      "ipaUs": "/ænd wen juː lʊk æt ðɪs ˈstrʌktʃər ɪn ˈðoʊz ˈpiːpl ˈhuːd hæd ə ˈfʊl ˈnaɪt əv ˈsliːp wiː ˈsɔː ˈlɑːts əv ˈhelθi ˈlɜːrnɪŋ ˈrɪleɪtɪd ˈæktɪvəti/",
      "properNouns": [],
      "keywords": [
        "look",
        "structure",
        "those",
        "people"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 24,
      "wordTimings": [
        {
          "word": "And",
          "start": 224.91,
          "end": 225.137
        },
        {
          "word": "when",
          "start": 225.137,
          "end": 225.44
        },
        {
          "word": "you",
          "start": 225.44,
          "end": 225.668
        },
        {
          "word": "look",
          "start": 225.668,
          "end": 225.971
        },
        {
          "word": "at",
          "start": 225.971,
          "end": 226.122
        },
        {
          "word": "this",
          "start": 226.122,
          "end": 226.425
        },
        {
          "word": "structure",
          "start": 226.425,
          "end": 227.107
        },
        {
          "word": "in",
          "start": 227.107,
          "end": 227.259
        },
        {
          "word": "those",
          "start": 227.259,
          "end": 227.638
        },
        {
          "word": "people",
          "start": 227.638,
          "end": 228.092
        },
        {
          "word": "who'd",
          "start": 228.092,
          "end": 228.395
        },
        {
          "word": "had",
          "start": 228.395,
          "end": 228.623
        },
        {
          "word": "a",
          "start": 228.623,
          "end": 228.714
        },
        {
          "word": "full",
          "start": 228.714,
          "end": 229.017
        },
        {
          "word": "night",
          "start": 229.017,
          "end": 229.395
        },
        {
          "word": "of",
          "start": 229.395,
          "end": 229.547
        },
        {
          "word": "sleep,",
          "start": 229.547,
          "end": 230.017
        },
        {
          "word": "we",
          "start": 230.017,
          "end": 230.168
        },
        {
          "word": "saw",
          "start": 230.168,
          "end": 230.396
        },
        {
          "word": "lots",
          "start": 230.396,
          "end": 230.699
        },
        {
          "word": "of",
          "start": 230.699,
          "end": 230.85
        },
        {
          "word": "healthy",
          "start": 230.85,
          "end": 231.381
        },
        {
          "word": "learning-related",
          "start": 231.381,
          "end": 232.517
        },
        {
          "word": "activity.",
          "start": 232.517,
          "end": 233.29
        }
      ]
    },
    {
      "orderIndex": 28,
      "startTime": 234.62,
      "endTime": 241.25,
      "text": "Yet in those people who were sleep-deprived, we actually couldn't find any significant signal whatsoever.",
      "translationVi": "Nhưng ở những người thiếu ngủ, chúng ta thực tế không tìm thấy bấy cứ một tín hiệu quan trọng nào.",
      "ipaUs": "/ˈjet ɪn ˈðoʊz ˈpiːpl huː wɜːr ˈsliːp ˈdɪpraɪvd wiː ˈæktʃuːəli ˈkʊdənt faɪnd ˈeni ˈsəɡnɪfɪkənt ˈsɪɡnəl ˈwʌtsoʊevər/",
      "properNouns": [],
      "keywords": [
        "those",
        "people",
        "sleep-deprived",
        "actually"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 15,
      "wordTimings": [
        {
          "word": "Yet",
          "start": 234.62,
          "end": 234.84
        },
        {
          "word": "in",
          "start": 234.84,
          "end": 234.987
        },
        {
          "word": "those",
          "start": 234.987,
          "end": 235.353
        },
        {
          "word": "people",
          "start": 235.353,
          "end": 235.793
        },
        {
          "word": "who",
          "start": 235.793,
          "end": 236.013
        },
        {
          "word": "were",
          "start": 236.013,
          "end": 236.307
        },
        {
          "word": "sleep-deprived,",
          "start": 236.307,
          "end": 237.348
        },
        {
          "word": "we",
          "start": 237.348,
          "end": 237.495
        },
        {
          "word": "actually",
          "start": 237.495,
          "end": 238.082
        },
        {
          "word": "couldn't",
          "start": 238.082,
          "end": 238.595
        },
        {
          "word": "find",
          "start": 238.595,
          "end": 238.888
        },
        {
          "word": "any",
          "start": 238.888,
          "end": 239.108
        },
        {
          "word": "significant",
          "start": 239.108,
          "end": 239.915
        },
        {
          "word": "signal",
          "start": 239.915,
          "end": 240.355
        },
        {
          "word": "whatsoever.",
          "start": 240.355,
          "end": 241.25
        }
      ]
    },
    {
      "orderIndex": 29,
      "startTime": 242.75,
      "endTime": 250.7,
      "text": "So it's almost as though sleep deprivation had shut down your memory inbox, and any new incoming files -- they were just being bounced.",
      "translationVi": "Như thể việc thiếu ngủ đã đóng hộp ghi nhớ thông tin của bạn, và bất cứ thông tin mới nào đến -- sẽ bị bật lại.",
      "ipaUs": "/soʊ ˈɪts ˈɔːlmoʊst æz ˈðoʊ ˈsliːp ˈdeprəveɪʃən hæd ˈʃʌt daʊn jʊər ˈmeməri ˈɪnbɑːks ænd ˈeni ˈnuː ˈɪnkʌmɪŋ ˈfaɪlz ðeɪ wɜːr ˈdʒʌst ˈbiːɪŋ ˈbaʊnst/",
      "properNouns": [],
      "keywords": [
        "almost",
        "though",
        "sleep",
        "deprivation"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 23,
      "wordTimings": [
        {
          "word": "So",
          "start": 242.75,
          "end": 242.892
        },
        {
          "word": "it's",
          "start": 242.892,
          "end": 243.106
        },
        {
          "word": "almost",
          "start": 243.106,
          "end": 243.534
        },
        {
          "word": "as",
          "start": 243.534,
          "end": 243.676
        },
        {
          "word": "though",
          "start": 243.676,
          "end": 244.103
        },
        {
          "word": "sleep",
          "start": 244.103,
          "end": 244.46
        },
        {
          "word": "deprivation",
          "start": 244.46,
          "end": 245.243
        },
        {
          "word": "had",
          "start": 245.243,
          "end": 245.457
        },
        {
          "word": "shut",
          "start": 245.457,
          "end": 245.742
        },
        {
          "word": "down",
          "start": 245.742,
          "end": 246.027
        },
        {
          "word": "your",
          "start": 246.027,
          "end": 246.312
        },
        {
          "word": "memory",
          "start": 246.312,
          "end": 246.739
        },
        {
          "word": "inbox,",
          "start": 246.739,
          "end": 247.181
        },
        {
          "word": "and",
          "start": 247.181,
          "end": 247.395
        },
        {
          "word": "any",
          "start": 247.395,
          "end": 247.608
        },
        {
          "word": "new",
          "start": 247.608,
          "end": 247.822
        },
        {
          "word": "incoming",
          "start": 247.822,
          "end": 248.392
        },
        {
          "word": "files",
          "start": 248.392,
          "end": 248.748
        },
        {
          "word": "--",
          "start": 248.748,
          "end": 248.834
        },
        {
          "word": "they",
          "start": 248.834,
          "end": 249.119
        },
        {
          "word": "were",
          "start": 249.119,
          "end": 249.403
        },
        {
          "word": "just",
          "start": 249.403,
          "end": 249.688
        },
        {
          "word": "being",
          "start": 249.688,
          "end": 250.045
        },
        {
          "word": "bounced.",
          "start": 250.045,
          "end": 250.7
        }
      ]
    },
    {
      "orderIndex": 30,
      "startTime": 251.91,
      "endTime": 255.5,
      "text": "You couldn't effectively commit new experiences to memory.",
      "translationVi": "Bạn không thể kết nối dữ liệu mới tới bộ nhớ một cách hiệu quả.",
      "ipaUs": "/juː ˈkʊdənt ˈɪfektɪvli ˈkəmɪt ˈnuː ˈɪkspɪriənsɪz tuː ˈmeməri/",
      "properNouns": [],
      "keywords": [
        "couldn",
        "effectively",
        "commit",
        "experiences"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 8,
      "wordTimings": [
        {
          "word": "You",
          "start": 251.91,
          "end": 252.12
        },
        {
          "word": "couldn't",
          "start": 252.12,
          "end": 252.611
        },
        {
          "word": "effectively",
          "start": 252.611,
          "end": 253.382
        },
        {
          "word": "commit",
          "start": 253.382,
          "end": 253.803
        },
        {
          "word": "new",
          "start": 253.803,
          "end": 254.014
        },
        {
          "word": "experiences",
          "start": 254.014,
          "end": 254.785
        },
        {
          "word": "to",
          "start": 254.785,
          "end": 254.925
        },
        {
          "word": "memory.",
          "start": 254.925,
          "end": 255.5
        }
      ]
    },
    {
      "orderIndex": 31,
      "startTime": 258.04,
      "endTime": 265.66,
      "text": "So that's the bad that can happen if I were to take sleep away from you, but let me just come back to that control group for a second.",
      "translationVi": "Đó là điều xấu có thể xảy ra nếu tôi lấy đi giấc ngủ của bạn, nhưng hãy quay trở lại với nhóm được kiểm soát một chút.",
      "ipaUs": "/soʊ ˈðæts ðə ˈbæd ðæt kæn ˈhæpən ɪf aɪ wɜːr tuː ˈteɪk ˈsliːp ˈəweɪ frəm juː bʌt ˈlet ˈmiː ˈdʒʌst kʌm ˈbæk tuː ðæt ˈkəntroʊl ˈɡruːp fɔːr ə ˈsekənd/",
      "properNouns": [],
      "keywords": [
        "happen",
        "take",
        "sleep",
        "away"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 29,
      "wordTimings": [
        {
          "word": "So",
          "start": 258.04,
          "end": 258.183
        },
        {
          "word": "that's",
          "start": 258.183,
          "end": 258.539
        },
        {
          "word": "the",
          "start": 258.539,
          "end": 258.753
        },
        {
          "word": "bad",
          "start": 258.753,
          "end": 258.968
        },
        {
          "word": "that",
          "start": 258.968,
          "end": 259.253
        },
        {
          "word": "can",
          "start": 259.253,
          "end": 259.467
        },
        {
          "word": "happen",
          "start": 259.467,
          "end": 259.895
        },
        {
          "word": "if",
          "start": 259.895,
          "end": 260.038
        },
        {
          "word": "I",
          "start": 260.038,
          "end": 260.123
        },
        {
          "word": "were",
          "start": 260.123,
          "end": 260.409
        },
        {
          "word": "to",
          "start": 260.409,
          "end": 260.551
        },
        {
          "word": "take",
          "start": 260.551,
          "end": 260.837
        },
        {
          "word": "sleep",
          "start": 260.837,
          "end": 261.194
        },
        {
          "word": "away",
          "start": 261.194,
          "end": 261.479
        },
        {
          "word": "from",
          "start": 261.479,
          "end": 261.764
        },
        {
          "word": "you,",
          "start": 261.764,
          "end": 262.064
        },
        {
          "word": "but",
          "start": 262.064,
          "end": 262.278
        },
        {
          "word": "let",
          "start": 262.278,
          "end": 262.492
        },
        {
          "word": "me",
          "start": 262.492,
          "end": 262.635
        },
        {
          "word": "just",
          "start": 262.635,
          "end": 262.92
        },
        {
          "word": "come",
          "start": 262.92,
          "end": 263.206
        },
        {
          "word": "back",
          "start": 263.206,
          "end": 263.491
        },
        {
          "word": "to",
          "start": 263.491,
          "end": 263.634
        },
        {
          "word": "that",
          "start": 263.634,
          "end": 263.919
        },
        {
          "word": "control",
          "start": 263.919,
          "end": 264.419
        },
        {
          "word": "group",
          "start": 264.419,
          "end": 264.775
        },
        {
          "word": "for",
          "start": 264.775,
          "end": 264.989
        },
        {
          "word": "a",
          "start": 264.989,
          "end": 265.075
        },
        {
          "word": "second.",
          "start": 265.075,
          "end": 265.66
        }
      ]
    },
    {
      "orderIndex": 32,
      "startTime": 266.45,
      "endTime": 269.79,
      "text": "Do you remember those folks that got a full eight hours of sleep?",
      "translationVi": "Bạn có nhớ những bạn được ngủ đủ tám tiếng?",
      "ipaUs": "/duː juː ˈrɪmembər ˈðoʊz ˈfoʊks ðæt ˈɡɑːt ə ˈfʊl ˈeɪt ˈaʊərz əv ˈsliːp/",
      "properNouns": [],
      "keywords": [
        "remember",
        "those",
        "folks",
        "full"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 13,
      "wordTimings": [
        {
          "word": "Do",
          "start": 266.45,
          "end": 266.573
        },
        {
          "word": "you",
          "start": 266.573,
          "end": 266.757
        },
        {
          "word": "remember",
          "start": 266.757,
          "end": 267.248
        },
        {
          "word": "those",
          "start": 267.248,
          "end": 267.555
        },
        {
          "word": "folks",
          "start": 267.555,
          "end": 267.862
        },
        {
          "word": "that",
          "start": 267.862,
          "end": 268.108
        },
        {
          "word": "got",
          "start": 268.108,
          "end": 268.292
        },
        {
          "word": "a",
          "start": 268.292,
          "end": 268.366
        },
        {
          "word": "full",
          "start": 268.366,
          "end": 268.611
        },
        {
          "word": "eight",
          "start": 268.611,
          "end": 268.918
        },
        {
          "word": "hours",
          "start": 268.918,
          "end": 269.225
        },
        {
          "word": "of",
          "start": 269.225,
          "end": 269.348
        },
        {
          "word": "sleep?",
          "start": 269.348,
          "end": 269.79
        }
      ]
    },
    {
      "orderIndex": 33,
      "startTime": 270.41,
      "endTime": 283.08,
      "text": "Well, we can ask a very different question: What is it about the physiological quality of your sleep when you do get it that restores and enhances your memory and learning ability each and every day?",
      "translationVi": "Chúng ta có thể hỏi một câu hỏi rất khác: Điều gì về mặt sinh lý của chất lượng giấc ngủ ? khi bạn ngủ đủ có thể lưu trữ thông tin và tăng cường trí nhớ cũng như khả năng học tập mỗi ngày?",
      "ipaUs": "/ˈwel wiː kæn ˈæsk ə ˈveri ˈdɪfərənt ˈkwestʃən wʌt ɪz ɪt əˈbaʊt ðə ˈfɪziəlɑːdʒɪkəl ˈkwɑːləti əv jʊər ˈsliːp wen juː duː ɡet ɪt ðæt ˈrɪstɔːrz ænd ˈenhænsɪz jʊər ˈmeməri ænd ˈlɜːrnɪŋ ˈəbɪlətiː iːtʃ ænd ˈevəri deɪ/",
      "properNouns": [],
      "keywords": [
        "well",
        "different",
        "question",
        "physiological"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 36,
      "wordTimings": [
        {
          "word": "Well,",
          "start": 270.41,
          "end": 270.807
        },
        {
          "word": "we",
          "start": 270.807,
          "end": 270.96
        },
        {
          "word": "can",
          "start": 270.96,
          "end": 271.189
        },
        {
          "word": "ask",
          "start": 271.189,
          "end": 271.419
        },
        {
          "word": "a",
          "start": 271.419,
          "end": 271.51
        },
        {
          "word": "very",
          "start": 271.51,
          "end": 271.816
        },
        {
          "word": "different",
          "start": 271.816,
          "end": 272.504
        },
        {
          "word": "question:",
          "start": 272.504,
          "end": 273.207
        },
        {
          "word": "What",
          "start": 273.207,
          "end": 273.513
        },
        {
          "word": "is",
          "start": 273.513,
          "end": 273.665
        },
        {
          "word": "it",
          "start": 273.665,
          "end": 273.818
        },
        {
          "word": "about",
          "start": 273.818,
          "end": 274.2
        },
        {
          "word": "the",
          "start": 274.2,
          "end": 274.43
        },
        {
          "word": "physiological",
          "start": 274.43,
          "end": 275.423
        },
        {
          "word": "quality",
          "start": 275.423,
          "end": 275.958
        },
        {
          "word": "of",
          "start": 275.958,
          "end": 276.111
        },
        {
          "word": "your",
          "start": 276.111,
          "end": 276.416
        },
        {
          "word": "sleep",
          "start": 276.416,
          "end": 276.798
        },
        {
          "word": "when",
          "start": 276.798,
          "end": 277.104
        },
        {
          "word": "you",
          "start": 277.104,
          "end": 277.333
        },
        {
          "word": "do",
          "start": 277.333,
          "end": 277.486
        },
        {
          "word": "get",
          "start": 277.486,
          "end": 277.716
        },
        {
          "word": "it",
          "start": 277.716,
          "end": 277.868
        },
        {
          "word": "that",
          "start": 277.868,
          "end": 278.174
        },
        {
          "word": "restores",
          "start": 278.174,
          "end": 278.785
        },
        {
          "word": "and",
          "start": 278.785,
          "end": 279.015
        },
        {
          "word": "enhances",
          "start": 279.015,
          "end": 279.626
        },
        {
          "word": "your",
          "start": 279.626,
          "end": 279.932
        },
        {
          "word": "memory",
          "start": 279.932,
          "end": 280.39
        },
        {
          "word": "and",
          "start": 280.39,
          "end": 280.619
        },
        {
          "word": "learning",
          "start": 280.619,
          "end": 281.231
        },
        {
          "word": "ability",
          "start": 281.231,
          "end": 281.766
        },
        {
          "word": "each",
          "start": 281.766,
          "end": 282.071
        },
        {
          "word": "and",
          "start": 282.071,
          "end": 282.301
        },
        {
          "word": "every",
          "start": 282.301,
          "end": 282.683
        },
        {
          "word": "day?",
          "start": 282.683,
          "end": 283.08
        }
      ]
    },
    {
      "orderIndex": 34,
      "startTime": 284,
      "endTime": 302.08,
      "text": "And by placing electrodes all over the head, what we've discovered is that there are big, powerful brainwaves that happen during the very deepest stages of sleep that have riding on top of them these spectacular bursts of electrical activity that we call sleep spindles.",
      "translationVi": "Và bằng việc đặt điện cực khắp đầu họ, chúng tôi phát hiện ra rằng có những luồng điện não mạnh mẽ xảy ra trong giai đoạn bạn ngủ sâu nhất mà trên đỉnh của chúng là những tia lửa điện cực đẹp của hoạt động điện mà chúng ta gọi là những trục quay ngủ.",
      "ipaUs": "/ænd baɪ ˈpleɪsɪŋ ˈɪlektroʊdz ɔːl ˈoʊvər ðə ˈhed wʌt ˈwiːv ˈdɪskʌvərd ɪz ðæt ðer ɑːr ˈbɪɡ ˈpaʊərfəl brainwaves ðæt ˈhæpən ˈdʊrɪŋ ðə ˈveri ˈdiːpəst ˈsteɪdʒəz əv ˈsliːp ðæt hæv ˈraɪdɪŋ ɑːn ˈtɑːp əv ðem ðiːz ˈspektækjələr ˈbɜːrsts əv ˈɪlektrɪkəl ˈæktɪvəti ðæt wiː kɔːl ˈsliːp ˈspɪndlz/",
      "properNouns": [],
      "keywords": [
        "placing",
        "electrodes",
        "over",
        "head"
      ],
      "explanationAi": "Sóng ngủ sâu (Slow-wave sleep) kết hợp cùng các thoi ngủ (Sleep spindles) tạo nên luồng xung điện đồng bộ bảo vệ và truyền dẫn ký ức về vỏ não.",
      "tokenCount": 45,
      "wordTimings": [
        {
          "word": "And",
          "start": 284,
          "end": 284.239
        },
        {
          "word": "by",
          "start": 284.239,
          "end": 284.399
        },
        {
          "word": "placing",
          "start": 284.399,
          "end": 284.957
        },
        {
          "word": "electrodes",
          "start": 284.957,
          "end": 285.755
        },
        {
          "word": "all",
          "start": 285.755,
          "end": 285.995
        },
        {
          "word": "over",
          "start": 285.995,
          "end": 286.314
        },
        {
          "word": "the",
          "start": 286.314,
          "end": 286.553
        },
        {
          "word": "head,",
          "start": 286.553,
          "end": 286.968
        },
        {
          "word": "what",
          "start": 286.968,
          "end": 287.287
        },
        {
          "word": "we've",
          "start": 287.287,
          "end": 287.606
        },
        {
          "word": "discovered",
          "start": 287.606,
          "end": 288.404
        },
        {
          "word": "is",
          "start": 288.404,
          "end": 288.564
        },
        {
          "word": "that",
          "start": 288.564,
          "end": 288.883
        },
        {
          "word": "there",
          "start": 288.883,
          "end": 289.282
        },
        {
          "word": "are",
          "start": 289.282,
          "end": 289.521
        },
        {
          "word": "big,",
          "start": 289.521,
          "end": 289.856
        },
        {
          "word": "powerful",
          "start": 289.856,
          "end": 290.495
        },
        {
          "word": "brainwaves",
          "start": 290.495,
          "end": 291.293
        },
        {
          "word": "that",
          "start": 291.293,
          "end": 291.612
        },
        {
          "word": "happen",
          "start": 291.612,
          "end": 292.091
        },
        {
          "word": "during",
          "start": 292.091,
          "end": 292.569
        },
        {
          "word": "the",
          "start": 292.569,
          "end": 292.809
        },
        {
          "word": "very",
          "start": 292.809,
          "end": 293.128
        },
        {
          "word": "deepest",
          "start": 293.128,
          "end": 293.686
        },
        {
          "word": "stages",
          "start": 293.686,
          "end": 294.165
        },
        {
          "word": "of",
          "start": 294.165,
          "end": 294.325
        },
        {
          "word": "sleep",
          "start": 294.325,
          "end": 294.724
        },
        {
          "word": "that",
          "start": 294.724,
          "end": 295.043
        },
        {
          "word": "have",
          "start": 295.043,
          "end": 295.362
        },
        {
          "word": "riding",
          "start": 295.362,
          "end": 295.841
        },
        {
          "word": "on",
          "start": 295.841,
          "end": 296
        },
        {
          "word": "top",
          "start": 296,
          "end": 296.24
        },
        {
          "word": "of",
          "start": 296.24,
          "end": 296.399
        },
        {
          "word": "them",
          "start": 296.399,
          "end": 296.718
        },
        {
          "word": "these",
          "start": 296.718,
          "end": 297.117
        },
        {
          "word": "spectacular",
          "start": 297.117,
          "end": 297.995
        },
        {
          "word": "bursts",
          "start": 297.995,
          "end": 298.474
        },
        {
          "word": "of",
          "start": 298.474,
          "end": 298.633
        },
        {
          "word": "electrical",
          "start": 298.633,
          "end": 299.431
        },
        {
          "word": "activity",
          "start": 299.431,
          "end": 300.069
        },
        {
          "word": "that",
          "start": 300.069,
          "end": 300.388
        },
        {
          "word": "we",
          "start": 300.388,
          "end": 300.548
        },
        {
          "word": "call",
          "start": 300.548,
          "end": 300.867
        },
        {
          "word": "sleep",
          "start": 300.867,
          "end": 301.266
        },
        {
          "word": "spindles.",
          "start": 301.266,
          "end": 302.08
        }
      ]
    },
    {
      "orderIndex": 35,
      "startTime": 303.08,
      "endTime": 320.36,
      "text": "And it's the combined quality of these deep-sleep brainwaves that acts like a file-transfer mechanism at night, shifting memories from a short-term vulnerable reservoir to a more permanent long-term storage site within the brain,",
      "translationVi": "Và đó là chất lượng tổng hợp của của những dòng điện não ngủ sâu hoạt động như những hệ thống chuyển dữ liệu vào ban đêm, thay đổi trí nhớ từ khu vực trí nhớ tạm thời đếm vùng trí nhớ lâu dài trong bộ não,.",
      "ipaUs": "/ænd ˈɪts ðə ˈkəmbaɪnd ˈkwɑːləti əv ðiːz ˈdiːp ˈsliːp brainwaves ðæt ˈækts laɪk ə ˈfaɪl ˈtrænsfɜːr ˈmekənɪzəm æt ˈnaɪt ˈʃɪftɪŋ ˈmeməriz frəm ə ˈʃɔːrttɜːrm ˈvʌlnərəbəl ˈrezəvwɑːr tuː ə mɔːr ˈpɜːrmənənt ˈlɔːŋtɜːrm ˈstɔːrədʒ ˈsaɪt ˈwɪðɪn ðə ˈbreɪn/",
      "properNouns": [],
      "keywords": [
        "combined",
        "quality",
        "deep-sleep",
        "brainwaves"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 34,
      "wordTimings": [
        {
          "word": "And",
          "start": 303.08,
          "end": 303.35
        },
        {
          "word": "it's",
          "start": 303.35,
          "end": 303.62
        },
        {
          "word": "the",
          "start": 303.62,
          "end": 303.89
        },
        {
          "word": "combined",
          "start": 303.89,
          "end": 304.61
        },
        {
          "word": "quality",
          "start": 304.61,
          "end": 305.24
        },
        {
          "word": "of",
          "start": 305.24,
          "end": 305.42
        },
        {
          "word": "these",
          "start": 305.42,
          "end": 305.87
        },
        {
          "word": "deep-sleep",
          "start": 305.87,
          "end": 306.68
        },
        {
          "word": "brainwaves",
          "start": 306.68,
          "end": 307.58
        },
        {
          "word": "that",
          "start": 307.58,
          "end": 307.94
        },
        {
          "word": "acts",
          "start": 307.94,
          "end": 308.3
        },
        {
          "word": "like",
          "start": 308.3,
          "end": 308.66
        },
        {
          "word": "a",
          "start": 308.66,
          "end": 308.768
        },
        {
          "word": "file-transfer",
          "start": 308.768,
          "end": 309.848
        },
        {
          "word": "mechanism",
          "start": 309.848,
          "end": 310.658
        },
        {
          "word": "at",
          "start": 310.658,
          "end": 310.838
        },
        {
          "word": "night,",
          "start": 310.838,
          "end": 311.396
        },
        {
          "word": "shifting",
          "start": 311.396,
          "end": 312.116
        },
        {
          "word": "memories",
          "start": 312.116,
          "end": 312.836
        },
        {
          "word": "from",
          "start": 312.836,
          "end": 313.196
        },
        {
          "word": "a",
          "start": 313.196,
          "end": 313.304
        },
        {
          "word": "short-term",
          "start": 313.304,
          "end": 314.114
        },
        {
          "word": "vulnerable",
          "start": 314.114,
          "end": 315.014
        },
        {
          "word": "reservoir",
          "start": 315.014,
          "end": 315.824
        },
        {
          "word": "to",
          "start": 315.824,
          "end": 316.004
        },
        {
          "word": "a",
          "start": 316.004,
          "end": 316.112
        },
        {
          "word": "more",
          "start": 316.112,
          "end": 316.472
        },
        {
          "word": "permanent",
          "start": 316.472,
          "end": 317.282
        },
        {
          "word": "long-term",
          "start": 317.282,
          "end": 318.002
        },
        {
          "word": "storage",
          "start": 318.002,
          "end": 318.632
        },
        {
          "word": "site",
          "start": 318.632,
          "end": 318.992
        },
        {
          "word": "within",
          "start": 318.992,
          "end": 319.532
        },
        {
          "word": "the",
          "start": 319.532,
          "end": 319.802
        },
        {
          "word": "brain,",
          "start": 319.802,
          "end": 320.36
        }
      ]
    },
    {
      "orderIndex": 36,
      "startTime": 320.45,
      "endTime": 323.83,
      "text": "and therefore protecting them, making them safe.",
      "translationVi": "Và vì thế bảo vệ và mang lại an toàn cho chúng.",
      "ipaUs": "/ænd ˈðerfɔːr ˈprətektɪŋ ðem ˈmeɪkɪŋ ðem ˈseɪf/",
      "properNouns": [],
      "keywords": [
        "therefore",
        "protecting",
        "making",
        "safe"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 7,
      "wordTimings": [
        {
          "word": "and",
          "start": 320.45,
          "end": 320.684
        },
        {
          "word": "therefore",
          "start": 320.684,
          "end": 321.385
        },
        {
          "word": "protecting",
          "start": 321.385,
          "end": 322.163
        },
        {
          "word": "them,",
          "start": 322.163,
          "end": 322.568
        },
        {
          "word": "making",
          "start": 322.568,
          "end": 323.036
        },
        {
          "word": "them",
          "start": 323.036,
          "end": 323.347
        },
        {
          "word": "safe.",
          "start": 323.347,
          "end": 323.83
        }
      ]
    },
    {
      "orderIndex": 37,
      "startTime": 325.45,
      "endTime": 336.7,
      "text": "And it is important that we understand what during sleep actually transacts these memory benefits, because there are real medical and societal implications.",
      "translationVi": "Và một điều quan trọng chúng ta cần hiểu là điều gì trong khi ngủ thực sự trao đổi những lợi ích ghi nhớ, vì chúng liên quan thực tế đến khía cạnh xã hội và y tế.",
      "ipaUs": "/ænd ɪt ɪz ˈɪmpɔːrtənt ðæt wiː ˈʌndərstænd wʌt ˈdʊrɪŋ ˈsliːp ˈæktʃuːəli transacts ðiːz ˈmeməri ˈbenəfɪts ˈbɪkɔːz ðer ɑːr ˈriːl ˈmedəkəl ænd ˈsəsaɪɪtəl ˈɪmpləkeɪʃənz/",
      "properNouns": [],
      "keywords": [
        "important",
        "understand",
        "during",
        "sleep"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 23,
      "wordTimings": [
        {
          "word": "And",
          "start": 325.45,
          "end": 325.699
        },
        {
          "word": "it",
          "start": 325.699,
          "end": 325.865
        },
        {
          "word": "is",
          "start": 325.865,
          "end": 326.032
        },
        {
          "word": "important",
          "start": 326.032,
          "end": 326.779
        },
        {
          "word": "that",
          "start": 326.779,
          "end": 327.112
        },
        {
          "word": "we",
          "start": 327.112,
          "end": 327.278
        },
        {
          "word": "understand",
          "start": 327.278,
          "end": 328.109
        },
        {
          "word": "what",
          "start": 328.109,
          "end": 328.441
        },
        {
          "word": "during",
          "start": 328.441,
          "end": 328.94
        },
        {
          "word": "sleep",
          "start": 328.94,
          "end": 329.355
        },
        {
          "word": "actually",
          "start": 329.355,
          "end": 330.02
        },
        {
          "word": "transacts",
          "start": 330.02,
          "end": 330.768
        },
        {
          "word": "these",
          "start": 330.768,
          "end": 331.183
        },
        {
          "word": "memory",
          "start": 331.183,
          "end": 331.682
        },
        {
          "word": "benefits,",
          "start": 331.682,
          "end": 332.446
        },
        {
          "word": "because",
          "start": 332.446,
          "end": 333.028
        },
        {
          "word": "there",
          "start": 333.028,
          "end": 333.443
        },
        {
          "word": "are",
          "start": 333.443,
          "end": 333.692
        },
        {
          "word": "real",
          "start": 333.692,
          "end": 334.025
        },
        {
          "word": "medical",
          "start": 334.025,
          "end": 334.606
        },
        {
          "word": "and",
          "start": 334.606,
          "end": 334.855
        },
        {
          "word": "societal",
          "start": 334.855,
          "end": 335.52
        },
        {
          "word": "implications.",
          "start": 335.52,
          "end": 336.7
        }
      ]
    },
    {
      "orderIndex": 38,
      "startTime": 336.79,
      "endTime": 345.5,
      "text": "And let me just tell you about one area that we've moved this work out into, clinically, which is the context of aging and dementia.",
      "translationVi": "Và hãy để tôi cho bạn biết về một lĩnh vực mà chúng tôi áp dụng những khám phá này, đó là bệnh lão hoá và mất trí nhớ.",
      "ipaUs": "/ænd ˈlet ˈmiː ˈdʒʌst ˈtel juː əˈbaʊt wʌn ˈeriə ðæt ˈwiːv ˈmuːvd ðɪs ˈwɜːrk aʊt ˈɪntuː ˈklɪnɪkəli wɪtʃ ɪz ðə ˈkɑːntekst əv ˈeɪdʒɪŋ ænd ˈdɪmenʃiə/",
      "properNouns": [],
      "keywords": [
        "tell",
        "area",
        "moved",
        "work"
      ],
      "explanationAi": "Sự thiếu hụt giấc ngủ sóng chậm liên quan trực tiếp đến tốc độ tích tụ độc tố protein beta-amyloid, nguyên nhân cốt lõi dẫn đến bệnh suy giảm trí nhớ Alzheimer.",
      "tokenCount": 25,
      "wordTimings": [
        {
          "word": "And",
          "start": 336.79,
          "end": 337.031
        },
        {
          "word": "let",
          "start": 337.031,
          "end": 337.271
        },
        {
          "word": "me",
          "start": 337.271,
          "end": 337.432
        },
        {
          "word": "just",
          "start": 337.432,
          "end": 337.752
        },
        {
          "word": "tell",
          "start": 337.752,
          "end": 338.073
        },
        {
          "word": "you",
          "start": 338.073,
          "end": 338.314
        },
        {
          "word": "about",
          "start": 338.314,
          "end": 338.715
        },
        {
          "word": "one",
          "start": 338.715,
          "end": 338.955
        },
        {
          "word": "area",
          "start": 338.955,
          "end": 339.276
        },
        {
          "word": "that",
          "start": 339.276,
          "end": 339.597
        },
        {
          "word": "we've",
          "start": 339.597,
          "end": 339.918
        },
        {
          "word": "moved",
          "start": 339.918,
          "end": 340.319
        },
        {
          "word": "this",
          "start": 340.319,
          "end": 340.64
        },
        {
          "word": "work",
          "start": 340.64,
          "end": 340.961
        },
        {
          "word": "out",
          "start": 340.961,
          "end": 341.201
        },
        {
          "word": "into,",
          "start": 341.201,
          "end": 341.618
        },
        {
          "word": "clinically,",
          "start": 341.618,
          "end": 342.516
        },
        {
          "word": "which",
          "start": 342.516,
          "end": 342.917
        },
        {
          "word": "is",
          "start": 342.917,
          "end": 343.078
        },
        {
          "word": "the",
          "start": 343.078,
          "end": 343.318
        },
        {
          "word": "context",
          "start": 343.318,
          "end": 343.88
        },
        {
          "word": "of",
          "start": 343.88,
          "end": 344.04
        },
        {
          "word": "aging",
          "start": 344.04,
          "end": 344.441
        },
        {
          "word": "and",
          "start": 344.441,
          "end": 344.682
        },
        {
          "word": "dementia.",
          "start": 344.682,
          "end": 345.5
        }
      ]
    },
    {
      "orderIndex": 39,
      "startTime": 346.87,
      "endTime": 353.58,
      "text": "Because it's of course no secret that, as we get older, our learning and memory abilities begin to fade and decline.",
      "translationVi": "Vì dĩ nhiên là khi chúng ta già đi, khả năng học và ghi nhớ của chúng ta giảm dần đi.",
      "ipaUs": "/ˈbɪkɔːz ˈɪts əv ˈkɔːrs noʊ ˈsiːkrət ðæt æz wiː ɡet ˈoʊldər ˈaʊər ˈlɜːrnɪŋ ænd ˈmeməri ˈəbɪlətiːz ˈbɪɡɪn tuː ˈfeɪd ænd ˈdɪklaɪn/",
      "properNouns": [],
      "keywords": [
        "course",
        "secret",
        "older",
        "learning"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 21,
      "wordTimings": [
        {
          "word": "Because",
          "start": 346.87,
          "end": 347.356
        },
        {
          "word": "it's",
          "start": 347.356,
          "end": 347.565
        },
        {
          "word": "of",
          "start": 347.565,
          "end": 347.704
        },
        {
          "word": "course",
          "start": 347.704,
          "end": 348.12
        },
        {
          "word": "no",
          "start": 348.12,
          "end": 348.259
        },
        {
          "word": "secret",
          "start": 348.259,
          "end": 348.676
        },
        {
          "word": "that,",
          "start": 348.676,
          "end": 349.037
        },
        {
          "word": "as",
          "start": 349.037,
          "end": 349.176
        },
        {
          "word": "we",
          "start": 349.176,
          "end": 349.315
        },
        {
          "word": "get",
          "start": 349.315,
          "end": 349.523
        },
        {
          "word": "older,",
          "start": 349.523,
          "end": 349.954
        },
        {
          "word": "our",
          "start": 349.954,
          "end": 350.162
        },
        {
          "word": "learning",
          "start": 350.162,
          "end": 350.718
        },
        {
          "word": "and",
          "start": 350.718,
          "end": 350.927
        },
        {
          "word": "memory",
          "start": 350.927,
          "end": 351.343
        },
        {
          "word": "abilities",
          "start": 351.343,
          "end": 351.968
        },
        {
          "word": "begin",
          "start": 351.968,
          "end": 352.316
        },
        {
          "word": "to",
          "start": 352.316,
          "end": 352.455
        },
        {
          "word": "fade",
          "start": 352.455,
          "end": 352.733
        },
        {
          "word": "and",
          "start": 352.733,
          "end": 352.941
        },
        {
          "word": "decline.",
          "start": 352.941,
          "end": 353.58
        }
      ]
    },
    {
      "orderIndex": 40,
      "startTime": 355.04,
      "endTime": 367.29,
      "text": "But what we've also discovered is that a physiological signature of aging is that your sleep gets worse, especially that deep quality of sleep that I was just discussing.",
      "translationVi": "Nhưng chúng tôi cũng tìm ra dấu hiệu sinh lý đặc trưng của lão hoá là ngủ kém đi, đặc biệt là chất lượng giấc ngủ sâu mà tôi đang nói đến ở đây.",
      "ipaUs": "/bʌt wʌt ˈwiːv ˈɔːlsoʊ ˈdɪskʌvərd ɪz ðæt ə ˈfɪziəlɑːdʒɪkəl ˈsɪɡnətʃər əv ˈeɪdʒɪŋ ɪz ðæt jʊər ˈsliːp ˈɡets ˈwɜːrs ˈəspeʃli ðæt ˈdiːp ˈkwɑːləti əv ˈsliːp ðæt aɪ wʌz ˈdʒʌst ˈdɪskʌsɪŋ/",
      "properNouns": [],
      "keywords": [
        "discovered",
        "physiological",
        "signature",
        "aging"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 29,
      "wordTimings": [
        {
          "word": "But",
          "start": 355.04,
          "end": 355.297
        },
        {
          "word": "what",
          "start": 355.297,
          "end": 355.64
        },
        {
          "word": "we've",
          "start": 355.64,
          "end": 355.984
        },
        {
          "word": "also",
          "start": 355.984,
          "end": 356.327
        },
        {
          "word": "discovered",
          "start": 356.327,
          "end": 357.185
        },
        {
          "word": "is",
          "start": 357.185,
          "end": 357.356
        },
        {
          "word": "that",
          "start": 357.356,
          "end": 357.699
        },
        {
          "word": "a",
          "start": 357.699,
          "end": 357.802
        },
        {
          "word": "physiological",
          "start": 357.802,
          "end": 358.917
        },
        {
          "word": "signature",
          "start": 358.917,
          "end": 359.69
        },
        {
          "word": "of",
          "start": 359.69,
          "end": 359.861
        },
        {
          "word": "aging",
          "start": 359.861,
          "end": 360.29
        },
        {
          "word": "is",
          "start": 360.29,
          "end": 360.462
        },
        {
          "word": "that",
          "start": 360.462,
          "end": 360.805
        },
        {
          "word": "your",
          "start": 360.805,
          "end": 361.148
        },
        {
          "word": "sleep",
          "start": 361.148,
          "end": 361.577
        },
        {
          "word": "gets",
          "start": 361.577,
          "end": 361.92
        },
        {
          "word": "worse,",
          "start": 361.92,
          "end": 362.452
        },
        {
          "word": "especially",
          "start": 362.452,
          "end": 363.31
        },
        {
          "word": "that",
          "start": 363.31,
          "end": 363.653
        },
        {
          "word": "deep",
          "start": 363.653,
          "end": 363.996
        },
        {
          "word": "quality",
          "start": 363.996,
          "end": 364.596
        },
        {
          "word": "of",
          "start": 364.596,
          "end": 364.768
        },
        {
          "word": "sleep",
          "start": 364.768,
          "end": 365.197
        },
        {
          "word": "that",
          "start": 365.197,
          "end": 365.54
        },
        {
          "word": "I",
          "start": 365.54,
          "end": 365.643
        },
        {
          "word": "was",
          "start": 365.643,
          "end": 365.9
        },
        {
          "word": "just",
          "start": 365.9,
          "end": 366.243
        },
        {
          "word": "discussing.",
          "start": 366.243,
          "end": 367.29
        }
      ]
    },
    {
      "orderIndex": 41,
      "startTime": 368.62,
      "endTime": 377.54,
      "text": "And only last year, we finally published evidence that these two things, they're not simply co-occurring, they are significantly interrelated.",
      "translationVi": "Và chỉ trong năm ngoái, chúng tôi đã công bố bằng chứng rằng có hai điều, chúng không chỉ đồng thời xảy ra, chúng liên quan mật thiết đến nhau.",
      "ipaUs": "/ænd ˈoʊnli ˈlæst ˈjɪr wiː ˈfaɪnəli ˈpʌblɪʃt ˈevədəns ðæt ðiːz tuː ˈθɪŋz ˈðer nɑːt ˈsɪmpli ˈkoʊ ˈəkɜːrɪŋ ðeɪ ɑːr ˈsɪɡnɪfɪkəntli ˈɪntərrɪleɪtɪd/",
      "properNouns": [],
      "keywords": [
        "only",
        "last",
        "year",
        "finally"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 20,
      "wordTimings": [
        {
          "word": "And",
          "start": 368.62,
          "end": 368.838
        },
        {
          "word": "only",
          "start": 368.838,
          "end": 369.128
        },
        {
          "word": "last",
          "start": 369.128,
          "end": 369.419
        },
        {
          "word": "year,",
          "start": 369.419,
          "end": 369.797
        },
        {
          "word": "we",
          "start": 369.797,
          "end": 369.942
        },
        {
          "word": "finally",
          "start": 369.942,
          "end": 370.45
        },
        {
          "word": "published",
          "start": 370.45,
          "end": 371.104
        },
        {
          "word": "evidence",
          "start": 371.104,
          "end": 371.685
        },
        {
          "word": "that",
          "start": 371.685,
          "end": 371.976
        },
        {
          "word": "these",
          "start": 371.976,
          "end": 372.339
        },
        {
          "word": "two",
          "start": 372.339,
          "end": 372.557
        },
        {
          "word": "things,",
          "start": 372.557,
          "end": 373.08
        },
        {
          "word": "they're",
          "start": 373.08,
          "end": 373.516
        },
        {
          "word": "not",
          "start": 373.516,
          "end": 373.734
        },
        {
          "word": "simply",
          "start": 373.734,
          "end": 374.17
        },
        {
          "word": "co-occurring,",
          "start": 374.17,
          "end": 375.056
        },
        {
          "word": "they",
          "start": 375.056,
          "end": 375.346
        },
        {
          "word": "are",
          "start": 375.346,
          "end": 375.564
        },
        {
          "word": "significantly",
          "start": 375.564,
          "end": 376.509
        },
        {
          "word": "interrelated.",
          "start": 376.509,
          "end": 377.54
        }
      ]
    },
    {
      "orderIndex": 42,
      "startTime": 378.83,
      "endTime": 394.2,
      "text": "And it suggests that the disruption of deep sleep is an underappreciated factor that is contributing to cognitive decline or memory decline in aging, and most recently we've discovered, in Alzheimer's disease as well.",
      "translationVi": "Và điều đó có nghĩa là sự gián đoạn của giấc ngủ sâu là một yếu tố không được đánh giá cao nó tác động đến việc suy giảm trí nhớ và suy giảm nhận thức trong việc lão hoá, gần đây chúng ta phát hiện ra cả trong bệnh mất trí nhớ nữa.",
      "ipaUs": "/ænd ɪt ˈsədʒests ðæt ðə ˈdɪsrʌpʃən əv ˈdiːp ˈsliːp ɪz æn underappreciated ˈfæktər ðæt ɪz ˈkəntrɪbjutɪŋ tuː ˈkɑːɡnɪtɪv ˈdɪklaɪn ɔːr ˈmeməri ˈdɪklaɪn ɪn ˈeɪdʒɪŋ ænd ˈmoʊst ˈriːsəntli ˈwiːv ˈdɪskʌvərd ɪn ˈɑːltshaɪmərz ˈdɪziːz æz ˈwel/",
      "properNouns": [
        "Alzheimer's"
      ],
      "keywords": [
        "suggests",
        "disruption",
        "deep",
        "sleep"
      ],
      "explanationAi": "Sự thiếu hụt giấc ngủ sóng chậm liên quan trực tiếp đến tốc độ tích tụ độc tố protein beta-amyloid, nguyên nhân cốt lõi dẫn đến bệnh suy giảm trí nhớ Alzheimer.",
      "tokenCount": 34,
      "wordTimings": [
        {
          "word": "And",
          "start": 378.83,
          "end": 379.081
        },
        {
          "word": "it",
          "start": 379.081,
          "end": 379.249
        },
        {
          "word": "suggests",
          "start": 379.249,
          "end": 379.918
        },
        {
          "word": "that",
          "start": 379.918,
          "end": 380.253
        },
        {
          "word": "the",
          "start": 380.253,
          "end": 380.504
        },
        {
          "word": "disruption",
          "start": 380.504,
          "end": 381.341
        },
        {
          "word": "of",
          "start": 381.341,
          "end": 381.509
        },
        {
          "word": "deep",
          "start": 381.509,
          "end": 381.844
        },
        {
          "word": "sleep",
          "start": 381.844,
          "end": 382.262
        },
        {
          "word": "is",
          "start": 382.262,
          "end": 382.43
        },
        {
          "word": "an",
          "start": 382.43,
          "end": 382.597
        },
        {
          "word": "underappreciated",
          "start": 382.597,
          "end": 383.937
        },
        {
          "word": "factor",
          "start": 383.937,
          "end": 384.439
        },
        {
          "word": "that",
          "start": 384.439,
          "end": 384.774
        },
        {
          "word": "is",
          "start": 384.774,
          "end": 384.941
        },
        {
          "word": "contributing",
          "start": 384.941,
          "end": 385.946
        },
        {
          "word": "to",
          "start": 385.946,
          "end": 386.113
        },
        {
          "word": "cognitive",
          "start": 386.113,
          "end": 386.867
        },
        {
          "word": "decline",
          "start": 386.867,
          "end": 387.453
        },
        {
          "word": "or",
          "start": 387.453,
          "end": 387.62
        },
        {
          "word": "memory",
          "start": 387.62,
          "end": 388.122
        },
        {
          "word": "decline",
          "start": 388.122,
          "end": 388.708
        },
        {
          "word": "in",
          "start": 388.708,
          "end": 388.876
        },
        {
          "word": "aging,",
          "start": 388.876,
          "end": 389.395
        },
        {
          "word": "and",
          "start": 389.395,
          "end": 389.646
        },
        {
          "word": "most",
          "start": 389.646,
          "end": 389.981
        },
        {
          "word": "recently",
          "start": 389.981,
          "end": 390.651
        },
        {
          "word": "we've",
          "start": 390.651,
          "end": 390.985
        },
        {
          "word": "discovered,",
          "start": 390.985,
          "end": 391.923
        },
        {
          "word": "in",
          "start": 391.923,
          "end": 392.09
        },
        {
          "word": "Alzheimer's",
          "start": 392.09,
          "end": 392.928
        },
        {
          "word": "disease",
          "start": 392.928,
          "end": 393.514
        },
        {
          "word": "as",
          "start": 393.514,
          "end": 393.681
        },
        {
          "word": "well.",
          "start": 393.681,
          "end": 394.2
        }
      ]
    },
    {
      "orderIndex": 43,
      "startTime": 396.33,
      "endTime": 399.99,
      "text": "Now, I know this is remarkably depressing news.",
      "translationVi": "Tôi biết đây là một tin rất đáng buồn.",
      "ipaUs": "/naʊ aɪ ˈnoʊ ðɪs ɪz ˈrɪmɑːrkəbli ˈdɪpresɪŋ ˈnuːz/",
      "properNouns": [],
      "keywords": [
        "know",
        "remarkably",
        "depressing",
        "news"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 8,
      "wordTimings": [
        {
          "word": "Now,",
          "start": 396.33,
          "end": 396.7
        },
        {
          "word": "I",
          "start": 396.7,
          "end": 396.805
        },
        {
          "word": "know",
          "start": 396.805,
          "end": 397.157
        },
        {
          "word": "this",
          "start": 397.157,
          "end": 397.509
        },
        {
          "word": "is",
          "start": 397.509,
          "end": 397.685
        },
        {
          "word": "remarkably",
          "start": 397.685,
          "end": 398.565
        },
        {
          "word": "depressing",
          "start": 398.565,
          "end": 399.445
        },
        {
          "word": "news.",
          "start": 399.445,
          "end": 399.99
        }
      ]
    },
    {
      "orderIndex": 44,
      "startTime": 400.08,
      "endTime": 402.32,
      "text": "It's in the mail. It's coming at you.",
      "translationVi": "Nó đang trong hòm thư. Rồi nó sẽ đến với bạn.",
      "ipaUs": "/ˈɪts ɪn ðə ˈmeɪl ˈɪts ˈkʌmɪŋ æt juː/",
      "properNouns": [],
      "keywords": [
        "mail",
        "coming"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 8,
      "wordTimings": [
        {
          "word": "It's",
          "start": 400.08,
          "end": 400.301
        },
        {
          "word": "in",
          "start": 400.301,
          "end": 400.448
        },
        {
          "word": "the",
          "start": 400.448,
          "end": 400.669
        },
        {
          "word": "mail.",
          "start": 400.669,
          "end": 401.126
        },
        {
          "word": "It's",
          "start": 401.126,
          "end": 401.347
        },
        {
          "word": "coming",
          "start": 401.347,
          "end": 401.789
        },
        {
          "word": "at",
          "start": 401.789,
          "end": 401.937
        },
        {
          "word": "you.",
          "start": 401.937,
          "end": 402.32
        }
      ]
    },
    {
      "orderIndex": 45,
      "startTime": 402.41,
      "endTime": 404.7,
      "text": "But there's a potential silver lining here.",
      "translationVi": "Nhưng có một tin tốt lành ở đây.",
      "ipaUs": "/bʌt ˈðerz ə ˈpətenʃəl ˈsɪlvər ˈlaɪnɪŋ ˈhiːr/",
      "properNouns": [],
      "keywords": [
        "potential",
        "silver",
        "lining",
        "here"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 7,
      "wordTimings": [
        {
          "word": "But",
          "start": 402.41,
          "end": 402.594
        },
        {
          "word": "there's",
          "start": 402.594,
          "end": 402.961
        },
        {
          "word": "a",
          "start": 402.961,
          "end": 403.035
        },
        {
          "word": "potential",
          "start": 403.035,
          "end": 403.586
        },
        {
          "word": "silver",
          "start": 403.586,
          "end": 403.953
        },
        {
          "word": "lining",
          "start": 403.953,
          "end": 404.32
        },
        {
          "word": "here.",
          "start": 404.32,
          "end": 404.7
        }
      ]
    },
    {
      "orderIndex": 46,
      "startTime": 405.75,
      "endTime": 417.32,
      "text": "Unlike many of the other factors that we know are associated with aging, for example changes in the physical structure of the brain, that's fiendishly difficult to treat.",
      "translationVi": "Không giống như những yếu tố khác thường được nhắc đến về việc lão hoá, ví dụ như thay đổi về cấu tạo sinh lý của bộ não, Nó vô cùng khó chữa.",
      "ipaUs": "/ˈənlaɪk ˈmeni əv ðə ˈʌðər ˈfæktərz ðæt wiː ˈnoʊ ɑːr ˈəsoʊsieɪtɪd wɪð ˈeɪdʒɪŋ fɔːr ˈɪɡzæmpəl ˈtʃeɪndʒəz ɪn ðə ˈfɪzɪkəl ˈstrʌktʃər əv ðə ˈbreɪn ˈðæts fiendishly ˈdɪfəkəlt tuː ˈtriːt/",
      "properNouns": [],
      "keywords": [
        "unlike",
        "many",
        "factors",
        "know"
      ],
      "explanationAi": "Liệu pháp phản xạ có điều kiện: khi trằn trọc mất ngủ, cần rời khỏi giường sang phòng khác để não bộ không gắn kết chiếc giường với trạng thái tỉnh táo.",
      "tokenCount": 28,
      "wordTimings": [
        {
          "word": "Unlike",
          "start": 405.75,
          "end": 406.233
        },
        {
          "word": "many",
          "start": 406.233,
          "end": 406.556
        },
        {
          "word": "of",
          "start": 406.556,
          "end": 406.717
        },
        {
          "word": "the",
          "start": 406.717,
          "end": 406.959
        },
        {
          "word": "other",
          "start": 406.959,
          "end": 407.361
        },
        {
          "word": "factors",
          "start": 407.361,
          "end": 407.925
        },
        {
          "word": "that",
          "start": 407.925,
          "end": 408.248
        },
        {
          "word": "we",
          "start": 408.248,
          "end": 408.409
        },
        {
          "word": "know",
          "start": 408.409,
          "end": 408.731
        },
        {
          "word": "are",
          "start": 408.731,
          "end": 408.973
        },
        {
          "word": "associated",
          "start": 408.973,
          "end": 409.779
        },
        {
          "word": "with",
          "start": 409.779,
          "end": 410.101
        },
        {
          "word": "aging,",
          "start": 410.101,
          "end": 410.6
        },
        {
          "word": "for",
          "start": 410.6,
          "end": 410.842
        },
        {
          "word": "example",
          "start": 410.842,
          "end": 411.406
        },
        {
          "word": "changes",
          "start": 411.406,
          "end": 411.97
        },
        {
          "word": "in",
          "start": 411.97,
          "end": 412.131
        },
        {
          "word": "the",
          "start": 412.131,
          "end": 412.373
        },
        {
          "word": "physical",
          "start": 412.373,
          "end": 413.018
        },
        {
          "word": "structure",
          "start": 413.018,
          "end": 413.743
        },
        {
          "word": "of",
          "start": 413.743,
          "end": 413.904
        },
        {
          "word": "the",
          "start": 413.904,
          "end": 414.146
        },
        {
          "word": "brain,",
          "start": 414.146,
          "end": 414.645
        },
        {
          "word": "that's",
          "start": 414.645,
          "end": 415.048
        },
        {
          "word": "fiendishly",
          "start": 415.048,
          "end": 415.854
        },
        {
          "word": "difficult",
          "start": 415.854,
          "end": 416.579
        },
        {
          "word": "to",
          "start": 416.579,
          "end": 416.74
        },
        {
          "word": "treat.",
          "start": 416.74,
          "end": 417.32
        }
      ]
    },
    {
      "orderIndex": 47,
      "startTime": 417.41,
      "endTime": 427.33,
      "text": "But that sleep is a missing piece in the explanatory puzzle of aging and Alzheimer's is exciting because we may be able to do something about it.",
      "translationVi": "Nhưng việc tìm ra giấc ngủ là một mảnh ghép thiếu để giải thích việc lão hoá và bệnh mất trí nhớ là điều đáng khích lệ vì chúng ta có thể làm một điều gì đó về điều này.",
      "ipaUs": "/bʌt ðæt ˈsliːp ɪz ə ˈmɪsɪŋ ˈpiːs ɪn ðə ˈɪksplænətɔːri ˈpʌzəl əv ˈeɪdʒɪŋ ænd ˈɑːltshaɪmərz ɪz ˈɪksaɪtɪŋ ˈbɪkɔːz wiː meɪ biː ˈeɪbəl tuː duː ˈsʌmθɪŋ əˈbaʊt ɪt/",
      "properNouns": [
        "Alzheimer's"
      ],
      "keywords": [
        "sleep",
        "missing",
        "piece",
        "explanatory"
      ],
      "explanationAi": "Sự thiếu hụt giấc ngủ sóng chậm liên quan trực tiếp đến tốc độ tích tụ độc tố protein beta-amyloid, nguyên nhân cốt lõi dẫn đến bệnh suy giảm trí nhớ Alzheimer.",
      "tokenCount": 27,
      "wordTimings": [
        {
          "word": "But",
          "start": 417.41,
          "end": 417.659
        },
        {
          "word": "that",
          "start": 417.659,
          "end": 417.992
        },
        {
          "word": "sleep",
          "start": 417.992,
          "end": 418.407
        },
        {
          "word": "is",
          "start": 418.407,
          "end": 418.573
        },
        {
          "word": "a",
          "start": 418.573,
          "end": 418.673
        },
        {
          "word": "missing",
          "start": 418.673,
          "end": 419.254
        },
        {
          "word": "piece",
          "start": 419.254,
          "end": 419.67
        },
        {
          "word": "in",
          "start": 419.67,
          "end": 419.836
        },
        {
          "word": "the",
          "start": 419.836,
          "end": 420.085
        },
        {
          "word": "explanatory",
          "start": 420.085,
          "end": 420.999
        },
        {
          "word": "puzzle",
          "start": 420.999,
          "end": 421.498
        },
        {
          "word": "of",
          "start": 421.498,
          "end": 421.664
        },
        {
          "word": "aging",
          "start": 421.664,
          "end": 422.079
        },
        {
          "word": "and",
          "start": 422.079,
          "end": 422.328
        },
        {
          "word": "Alzheimer's",
          "start": 422.328,
          "end": 423.159
        },
        {
          "word": "is",
          "start": 423.159,
          "end": 423.325
        },
        {
          "word": "exciting",
          "start": 423.325,
          "end": 423.99
        },
        {
          "word": "because",
          "start": 423.99,
          "end": 424.572
        },
        {
          "word": "we",
          "start": 424.572,
          "end": 424.738
        },
        {
          "word": "may",
          "start": 424.738,
          "end": 424.987
        },
        {
          "word": "be",
          "start": 424.987,
          "end": 425.153
        },
        {
          "word": "able",
          "start": 425.153,
          "end": 425.486
        },
        {
          "word": "to",
          "start": 425.486,
          "end": 425.652
        },
        {
          "word": "do",
          "start": 425.652,
          "end": 425.818
        },
        {
          "word": "something",
          "start": 425.818,
          "end": 426.566
        },
        {
          "word": "about",
          "start": 426.566,
          "end": 426.981
        },
        {
          "word": "it.",
          "start": 426.981,
          "end": 427.33
        }
      ]
    },
    {
      "orderIndex": 48,
      "startTime": 428.54,
      "endTime": 435.41,
      "text": "And one way that we are approaching this at my sleep center is not by using sleeping pills, by the way.",
      "translationVi": "Và cách tiếp cận vấn đề này ở trung tâm chuyên về giấc ngủ của tôi không phải là dùng thuốc ngủ đâu nhé.",
      "ipaUs": "/ænd wʌn weɪ ðæt wiː ɑːr ˈəproʊtʃɪŋ ðɪs æt maɪ ˈsliːp ˈsentər ɪz nɑːt baɪ ˈjuːzɪŋ ˈsliːpɪŋ ˈpɪlz baɪ ðə weɪ/",
      "properNouns": [],
      "keywords": [
        "approaching",
        "sleep",
        "center",
        "using"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 21,
      "wordTimings": [
        {
          "word": "And",
          "start": 428.54,
          "end": 428.784
        },
        {
          "word": "one",
          "start": 428.784,
          "end": 429.028
        },
        {
          "word": "way",
          "start": 429.028,
          "end": 429.273
        },
        {
          "word": "that",
          "start": 429.273,
          "end": 429.598
        },
        {
          "word": "we",
          "start": 429.598,
          "end": 429.761
        },
        {
          "word": "are",
          "start": 429.761,
          "end": 430.005
        },
        {
          "word": "approaching",
          "start": 430.005,
          "end": 430.901
        },
        {
          "word": "this",
          "start": 430.901,
          "end": 431.226
        },
        {
          "word": "at",
          "start": 431.226,
          "end": 431.389
        },
        {
          "word": "my",
          "start": 431.389,
          "end": 431.552
        },
        {
          "word": "sleep",
          "start": 431.552,
          "end": 431.959
        },
        {
          "word": "center",
          "start": 431.959,
          "end": 432.447
        },
        {
          "word": "is",
          "start": 432.447,
          "end": 432.61
        },
        {
          "word": "not",
          "start": 432.61,
          "end": 432.854
        },
        {
          "word": "by",
          "start": 432.854,
          "end": 433.017
        },
        {
          "word": "using",
          "start": 433.017,
          "end": 433.424
        },
        {
          "word": "sleeping",
          "start": 433.424,
          "end": 434.075
        },
        {
          "word": "pills,",
          "start": 434.075,
          "end": 434.58
        },
        {
          "word": "by",
          "start": 434.58,
          "end": 434.743
        },
        {
          "word": "the",
          "start": 434.743,
          "end": 434.987
        },
        {
          "word": "way.",
          "start": 434.987,
          "end": 435.41
        }
      ]
    },
    {
      "orderIndex": 49,
      "startTime": 435.5,
      "endTime": 440.45,
      "text": "Unfortunately, they are blunt instruments that do not produce naturalistic sleep.",
      "translationVi": "Không may thay, chúng không tạo ra giấc ngủ tự nhiên.",
      "ipaUs": "/ˈənfɔːrtʃənətli ðeɪ ɑːr ˈblʌnt ˈɪnstrəmənts ðæt duː nɑːt ˈprəduːs ˈnætʃərəlɪstɪk ˈsliːp/",
      "properNouns": [],
      "keywords": [
        "unfortunately",
        "blunt",
        "instruments",
        "produce"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 11,
      "wordTimings": [
        {
          "word": "Unfortunately,",
          "start": 435.5,
          "end": 436.471
        },
        {
          "word": "they",
          "start": 436.471,
          "end": 436.744
        },
        {
          "word": "are",
          "start": 436.744,
          "end": 436.949
        },
        {
          "word": "blunt",
          "start": 436.949,
          "end": 437.291
        },
        {
          "word": "instruments",
          "start": 437.291,
          "end": 438.043
        },
        {
          "word": "that",
          "start": 438.043,
          "end": 438.317
        },
        {
          "word": "do",
          "start": 438.317,
          "end": 438.454
        },
        {
          "word": "not",
          "start": 438.454,
          "end": 438.659
        },
        {
          "word": "produce",
          "start": 438.659,
          "end": 439.137
        },
        {
          "word": "naturalistic",
          "start": 439.137,
          "end": 439.958
        },
        {
          "word": "sleep.",
          "start": 439.958,
          "end": 440.45
        }
      ]
    },
    {
      "orderIndex": 50,
      "startTime": 441.54,
      "endTime": 444.7,
      "text": "Instead, we're actually developing a method based on this.",
      "translationVi": "Thay vào đó, chúng tôi đang tạo ra một phương pháp dựa trên điều này.",
      "ipaUs": "/ˈɪnsted ˈwiːr ˈæktʃuːəli ˈdɪveləpɪŋ ə ˈmeθəd ˈbeɪst ɑːn ðɪs/",
      "properNouns": [],
      "keywords": [
        "instead",
        "actually",
        "developing",
        "method"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "Instead,",
          "start": 441.54,
          "end": 442.052
        },
        {
          "word": "we're",
          "start": 442.052,
          "end": 442.302
        },
        {
          "word": "actually",
          "start": 442.302,
          "end": 442.802
        },
        {
          "word": "developing",
          "start": 442.802,
          "end": 443.426
        },
        {
          "word": "a",
          "start": 443.426,
          "end": 443.501
        },
        {
          "word": "method",
          "start": 443.501,
          "end": 443.876
        },
        {
          "word": "based",
          "start": 443.876,
          "end": 444.188
        },
        {
          "word": "on",
          "start": 444.188,
          "end": 444.313
        },
        {
          "word": "this.",
          "start": 444.313,
          "end": 444.7
        }
      ]
    },
    {
      "orderIndex": 51,
      "startTime": 444.79,
      "endTime": 447.95,
      "text": "It's called direct current brain stimulation.",
      "translationVi": "Nó gọi là dòng kích thích não trực tiếp.",
      "ipaUs": "/ˈɪts ˈkɔːld ˈdərekt ˈkɜːrənt ˈbreɪn ˈstɪmjəleɪʃən/",
      "properNouns": [],
      "keywords": [
        "called",
        "direct",
        "current",
        "brain"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 6,
      "wordTimings": [
        {
          "word": "It's",
          "start": 444.79,
          "end": 445.026
        },
        {
          "word": "called",
          "start": 445.026,
          "end": 445.497
        },
        {
          "word": "direct",
          "start": 445.497,
          "end": 445.969
        },
        {
          "word": "current",
          "start": 445.969,
          "end": 446.519
        },
        {
          "word": "brain",
          "start": 446.519,
          "end": 446.912
        },
        {
          "word": "stimulation.",
          "start": 446.912,
          "end": 447.95
        }
      ]
    },
    {
      "orderIndex": 52,
      "startTime": 448.04,
      "endTime": 455.5,
      "text": "You insert a small amount of voltage into the brain, so small you typically don't feel it, but it has a measurable impact.",
      "translationVi": "Bạn đẩy một lượng điện nhỏ vào bộ não, nhỏ đến mức bạn không cảm thấy gì cả, nhưng nó tạo ra một tác động lớn.",
      "ipaUs": "/juː ˈɪnsɜːrt ə ˈsmɔːl ˈəmaʊnt əv ˈvoʊltədʒ ˈɪntuː ðə ˈbreɪn soʊ ˈsmɔːl juː ˈtɪpɪkli ˈdoʊnt ˈfiːl ɪt bʌt ɪt hæz ə ˈmeʒərəbəl ˈɪmpækt/",
      "properNouns": [],
      "keywords": [
        "insert",
        "small",
        "amount",
        "voltage"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 23,
      "wordTimings": [
        {
          "word": "You",
          "start": 448.04,
          "end": 448.262
        },
        {
          "word": "insert",
          "start": 448.262,
          "end": 448.705
        },
        {
          "word": "a",
          "start": 448.705,
          "end": 448.793
        },
        {
          "word": "small",
          "start": 448.793,
          "end": 449.163
        },
        {
          "word": "amount",
          "start": 449.163,
          "end": 449.606
        },
        {
          "word": "of",
          "start": 449.606,
          "end": 449.754
        },
        {
          "word": "voltage",
          "start": 449.754,
          "end": 450.271
        },
        {
          "word": "into",
          "start": 450.271,
          "end": 450.566
        },
        {
          "word": "the",
          "start": 450.566,
          "end": 450.788
        },
        {
          "word": "brain,",
          "start": 450.788,
          "end": 451.246
        },
        {
          "word": "so",
          "start": 451.246,
          "end": 451.393
        },
        {
          "word": "small",
          "start": 451.393,
          "end": 451.763
        },
        {
          "word": "you",
          "start": 451.763,
          "end": 451.984
        },
        {
          "word": "typically",
          "start": 451.984,
          "end": 452.649
        },
        {
          "word": "don't",
          "start": 452.649,
          "end": 452.944
        },
        {
          "word": "feel",
          "start": 452.944,
          "end": 453.24
        },
        {
          "word": "it,",
          "start": 453.24,
          "end": 453.476
        },
        {
          "word": "but",
          "start": 453.476,
          "end": 453.698
        },
        {
          "word": "it",
          "start": 453.698,
          "end": 453.846
        },
        {
          "word": "has",
          "start": 453.846,
          "end": 454.067
        },
        {
          "word": "a",
          "start": 454.067,
          "end": 454.156
        },
        {
          "word": "measurable",
          "start": 454.156,
          "end": 454.894
        },
        {
          "word": "impact.",
          "start": 454.894,
          "end": 455.5
        }
      ]
    },
    {
      "orderIndex": 53,
      "startTime": 456.83,
      "endTime": 472.41,
      "text": "Now if you apply this stimulation during sleep in young, healthy adults, as if you're sort of singing in time with those deep-sleep brainwaves, not only can you amplify the size of those deep-sleep brainwaves,",
      "translationVi": "Nếu bạn áp dụng sự kích thích này trong lúc ngủ tới người trẻ khoẻ mạnh, như thể bạn chìm vào thời gian với những sóng điện não ngủ sâu, không chỉ là tăng cường kích cỡ của những sóng điện não sâu này,.",
      "ipaUs": "/naʊ ɪf juː ˈəplaɪ ðɪs ˈstɪmjəleɪʃən ˈdʊrɪŋ ˈsliːp ɪn ˈjʌŋ ˈhelθi ˈədʌlts æz ɪf ˈjʊr ˈsɔːrt əv ˈsɪŋɪŋ ɪn taɪm wɪð ˈðoʊz ˈdiːp ˈsliːp brainwaves nɑːt ˈoʊnli kæn juː ˈæmpləfaɪ ðə ˈsaɪz əv ˈðoʊz ˈdiːp ˈsliːp brainwaves/",
      "properNouns": [],
      "keywords": [
        "apply",
        "stimulation",
        "during",
        "sleep"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 35,
      "wordTimings": [
        {
          "word": "Now",
          "start": 456.83,
          "end": 457.1
        },
        {
          "word": "if",
          "start": 457.1,
          "end": 457.281
        },
        {
          "word": "you",
          "start": 457.281,
          "end": 457.551
        },
        {
          "word": "apply",
          "start": 457.551,
          "end": 458.002
        },
        {
          "word": "this",
          "start": 458.002,
          "end": 458.363
        },
        {
          "word": "stimulation",
          "start": 458.363,
          "end": 459.355
        },
        {
          "word": "during",
          "start": 459.355,
          "end": 459.896
        },
        {
          "word": "sleep",
          "start": 459.896,
          "end": 460.346
        },
        {
          "word": "in",
          "start": 460.346,
          "end": 460.527
        },
        {
          "word": "young,",
          "start": 460.527,
          "end": 461.086
        },
        {
          "word": "healthy",
          "start": 461.086,
          "end": 461.717
        },
        {
          "word": "adults,",
          "start": 461.717,
          "end": 462.366
        },
        {
          "word": "as",
          "start": 462.366,
          "end": 462.546
        },
        {
          "word": "if",
          "start": 462.546,
          "end": 462.727
        },
        {
          "word": "you're",
          "start": 462.727,
          "end": 463.177
        },
        {
          "word": "sort",
          "start": 463.177,
          "end": 463.538
        },
        {
          "word": "of",
          "start": 463.538,
          "end": 463.718
        },
        {
          "word": "singing",
          "start": 463.718,
          "end": 464.35
        },
        {
          "word": "in",
          "start": 464.35,
          "end": 464.53
        },
        {
          "word": "time",
          "start": 464.53,
          "end": 464.89
        },
        {
          "word": "with",
          "start": 464.89,
          "end": 465.251
        },
        {
          "word": "those",
          "start": 465.251,
          "end": 465.702
        },
        {
          "word": "deep-sleep",
          "start": 465.702,
          "end": 466.513
        },
        {
          "word": "brainwaves,",
          "start": 466.513,
          "end": 467.523
        },
        {
          "word": "not",
          "start": 467.523,
          "end": 467.794
        },
        {
          "word": "only",
          "start": 467.794,
          "end": 468.154
        },
        {
          "word": "can",
          "start": 468.154,
          "end": 468.425
        },
        {
          "word": "you",
          "start": 468.425,
          "end": 468.695
        },
        {
          "word": "amplify",
          "start": 468.695,
          "end": 469.326
        },
        {
          "word": "the",
          "start": 469.326,
          "end": 469.597
        },
        {
          "word": "size",
          "start": 469.597,
          "end": 469.958
        },
        {
          "word": "of",
          "start": 469.958,
          "end": 470.138
        },
        {
          "word": "those",
          "start": 470.138,
          "end": 470.589
        },
        {
          "word": "deep-sleep",
          "start": 470.589,
          "end": 471.4
        },
        {
          "word": "brainwaves,",
          "start": 471.4,
          "end": 472.41
        }
      ]
    },
    {
      "orderIndex": 54,
      "startTime": 472.5,
      "endTime": 479.03,
      "text": "but in doing so, we can almost double the amount of memory benefit that you get from sleep.",
      "translationVi": "Mà bằng việc đó, ta có thể gần như tăng gấp đôi tác dụng của bộ nhớ mà bạn có được từ giấc ngủ.",
      "ipaUs": "/bʌt ɪn ˈduːɪŋ soʊ wiː kæn ˈɔːlmoʊst ˈdʌbəl ðə ˈəmaʊnt əv ˈmeməri ˈbenəfɪt ðæt juː ɡet frəm ˈsliːp/",
      "properNouns": [],
      "keywords": [
        "doing",
        "almost",
        "double",
        "amount"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 18,
      "wordTimings": [
        {
          "word": "but",
          "start": 472.5,
          "end": 472.76
        },
        {
          "word": "in",
          "start": 472.76,
          "end": 472.933
        },
        {
          "word": "doing",
          "start": 472.933,
          "end": 473.366
        },
        {
          "word": "so,",
          "start": 473.366,
          "end": 473.643
        },
        {
          "word": "we",
          "start": 473.643,
          "end": 473.816
        },
        {
          "word": "can",
          "start": 473.816,
          "end": 474.076
        },
        {
          "word": "almost",
          "start": 474.076,
          "end": 474.596
        },
        {
          "word": "double",
          "start": 474.596,
          "end": 475.115
        },
        {
          "word": "the",
          "start": 475.115,
          "end": 475.375
        },
        {
          "word": "amount",
          "start": 475.375,
          "end": 475.895
        },
        {
          "word": "of",
          "start": 475.895,
          "end": 476.068
        },
        {
          "word": "memory",
          "start": 476.068,
          "end": 476.588
        },
        {
          "word": "benefit",
          "start": 476.588,
          "end": 477.194
        },
        {
          "word": "that",
          "start": 477.194,
          "end": 477.54
        },
        {
          "word": "you",
          "start": 477.54,
          "end": 477.8
        },
        {
          "word": "get",
          "start": 477.8,
          "end": 478.06
        },
        {
          "word": "from",
          "start": 478.06,
          "end": 478.406
        },
        {
          "word": "sleep.",
          "start": 478.406,
          "end": 479.03
        }
      ]
    },
    {
      "orderIndex": 55,
      "startTime": 479.12,
      "endTime": 489.16,
      "text": "The question now is whether we can translate this same affordable, potentially portable piece of technology into older adults and those with dementia.",
      "translationVi": "Câu hỏi ở đây là liệu chúng ta có thể mang thiết bị dễ di chuyển với giá cả phải chăng này tới những người lớn tuổi và những người bị mất trí nhớ.",
      "ipaUs": "/ðə ˈkwestʃən naʊ ɪz ˈweðər wiː kæn ˈtrænzleɪt ðɪs ˈseɪm ˈəfɔːrdəbəl ˈpətenʃəli ˈpɔːrtəbəl ˈpiːs əv ˈteknɑːlədʒi ˈɪntuː ˈoʊldər ˈədʌlts ænd ˈðoʊz wɪð ˈdɪmenʃiə/",
      "properNouns": [],
      "keywords": [
        "question",
        "whether",
        "translate",
        "same"
      ],
      "explanationAi": "Sự thiếu hụt giấc ngủ sóng chậm liên quan trực tiếp đến tốc độ tích tụ độc tố protein beta-amyloid, nguyên nhân cốt lõi dẫn đến bệnh suy giảm trí nhớ Alzheimer.",
      "tokenCount": 23,
      "wordTimings": [
        {
          "word": "The",
          "start": 479.12,
          "end": 479.353
        },
        {
          "word": "question",
          "start": 479.353,
          "end": 479.973
        },
        {
          "word": "now",
          "start": 479.973,
          "end": 480.206
        },
        {
          "word": "is",
          "start": 480.206,
          "end": 480.361
        },
        {
          "word": "whether",
          "start": 480.361,
          "end": 480.905
        },
        {
          "word": "we",
          "start": 480.905,
          "end": 481.06
        },
        {
          "word": "can",
          "start": 481.06,
          "end": 481.292
        },
        {
          "word": "translate",
          "start": 481.292,
          "end": 481.991
        },
        {
          "word": "this",
          "start": 481.991,
          "end": 482.301
        },
        {
          "word": "same",
          "start": 482.301,
          "end": 482.611
        },
        {
          "word": "affordable,",
          "start": 482.611,
          "end": 483.48
        },
        {
          "word": "potentially",
          "start": 483.48,
          "end": 484.334
        },
        {
          "word": "portable",
          "start": 484.334,
          "end": 484.955
        },
        {
          "word": "piece",
          "start": 484.955,
          "end": 485.343
        },
        {
          "word": "of",
          "start": 485.343,
          "end": 485.498
        },
        {
          "word": "technology",
          "start": 485.498,
          "end": 486.274
        },
        {
          "word": "into",
          "start": 486.274,
          "end": 486.584
        },
        {
          "word": "older",
          "start": 486.584,
          "end": 486.972
        },
        {
          "word": "adults",
          "start": 486.972,
          "end": 487.438
        },
        {
          "word": "and",
          "start": 487.438,
          "end": 487.67
        },
        {
          "word": "those",
          "start": 487.67,
          "end": 488.058
        },
        {
          "word": "with",
          "start": 488.058,
          "end": 488.369
        },
        {
          "word": "dementia.",
          "start": 488.369,
          "end": 489.16
        }
      ]
    },
    {
      "orderIndex": 56,
      "startTime": 490.7,
      "endTime": 501.41,
      "text": "Can we restore back some healthy quality of deep sleep, and in doing so, can we salvage aspects of their learning and memory function?",
      "translationVi": "Liệu chúng ta có thể khôi phục lại những giấc ngủ sâu tốt cho sức khoẻ và làm như thế, liệu chúng ta có phá hủy khả năng học của họ và những chức năng ghi nhớ?",
      "ipaUs": "/kæn wiː ˈrɪstɔːr ˈbæk sʌm ˈhelθi ˈkwɑːləti əv ˈdiːp ˈsliːp ænd ɪn ˈduːɪŋ soʊ kæn wiː ˈsælvədʒ ˈæspekts əv ðer ˈlɜːrnɪŋ ænd ˈmeməri ˈfʌŋkʃən/",
      "properNouns": [],
      "keywords": [
        "restore",
        "back",
        "healthy",
        "quality"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 24,
      "wordTimings": [
        {
          "word": "Can",
          "start": 490.7,
          "end": 490.985
        },
        {
          "word": "we",
          "start": 490.985,
          "end": 491.176
        },
        {
          "word": "restore",
          "start": 491.176,
          "end": 491.841
        },
        {
          "word": "back",
          "start": 491.841,
          "end": 492.222
        },
        {
          "word": "some",
          "start": 492.222,
          "end": 492.602
        },
        {
          "word": "healthy",
          "start": 492.602,
          "end": 493.268
        },
        {
          "word": "quality",
          "start": 493.268,
          "end": 493.934
        },
        {
          "word": "of",
          "start": 493.934,
          "end": 494.124
        },
        {
          "word": "deep",
          "start": 494.124,
          "end": 494.505
        },
        {
          "word": "sleep,",
          "start": 494.505,
          "end": 495.094
        },
        {
          "word": "and",
          "start": 495.094,
          "end": 495.38
        },
        {
          "word": "in",
          "start": 495.38,
          "end": 495.57
        },
        {
          "word": "doing",
          "start": 495.57,
          "end": 496.045
        },
        {
          "word": "so,",
          "start": 496.045,
          "end": 496.35
        },
        {
          "word": "can",
          "start": 496.35,
          "end": 496.635
        },
        {
          "word": "we",
          "start": 496.635,
          "end": 496.825
        },
        {
          "word": "salvage",
          "start": 496.825,
          "end": 497.491
        },
        {
          "word": "aspects",
          "start": 497.491,
          "end": 498.157
        },
        {
          "word": "of",
          "start": 498.157,
          "end": 498.347
        },
        {
          "word": "their",
          "start": 498.347,
          "end": 498.823
        },
        {
          "word": "learning",
          "start": 498.823,
          "end": 499.584
        },
        {
          "word": "and",
          "start": 499.584,
          "end": 499.869
        },
        {
          "word": "memory",
          "start": 499.869,
          "end": 500.44
        },
        {
          "word": "function?",
          "start": 500.44,
          "end": 501.41
        }
      ]
    },
    {
      "orderIndex": 57,
      "startTime": 501.5,
      "endTime": 503.66,
      "text": "That is my real hope now.",
      "translationVi": "Đó là niềm hi vọng thực sự của tôi.",
      "ipaUs": "/ðæt ɪz maɪ ˈriːl ˈhoʊp naʊ/",
      "properNouns": [],
      "keywords": [
        "real",
        "hope"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 6,
      "wordTimings": [
        {
          "word": "That",
          "start": 501.5,
          "end": 501.908
        },
        {
          "word": "is",
          "start": 501.908,
          "end": 502.111
        },
        {
          "word": "my",
          "start": 502.111,
          "end": 502.315
        },
        {
          "word": "real",
          "start": 502.315,
          "end": 502.723
        },
        {
          "word": "hope",
          "start": 502.723,
          "end": 503.13
        },
        {
          "word": "now.",
          "start": 503.13,
          "end": 503.66
        }
      ]
    },
    {
      "orderIndex": 58,
      "startTime": 504.37,
      "endTime": 507.37,
      "text": "That's one of our moon-shot goals, as it were.",
      "translationVi": "Và đó là một mục tiêu đầy tham vọng, vì nó thực sự là thế.",
      "ipaUs": "/ˈðæts wʌn əv ˈaʊər ˈmuːn ˈʃɑːt ˈɡoʊlz æz ɪt wɜːr/",
      "properNouns": [],
      "keywords": [
        "moon-shot",
        "goals"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "That's",
          "start": 504.37,
          "end": 504.771
        },
        {
          "word": "one",
          "start": 504.771,
          "end": 505.012
        },
        {
          "word": "of",
          "start": 505.012,
          "end": 505.172
        },
        {
          "word": "our",
          "start": 505.172,
          "end": 505.413
        },
        {
          "word": "moon-shot",
          "start": 505.413,
          "end": 506.054
        },
        {
          "word": "goals,",
          "start": 506.054,
          "end": 506.552
        },
        {
          "word": "as",
          "start": 506.552,
          "end": 506.712
        },
        {
          "word": "it",
          "start": 506.712,
          "end": 506.873
        },
        {
          "word": "were.",
          "start": 506.873,
          "end": 507.37
        }
      ]
    },
    {
      "orderIndex": 59,
      "startTime": 509.33,
      "endTime": 515.91,
      "text": "So that's an example of sleep for your brain, but sleep is just as essential for your body.",
      "translationVi": "Đó là một ví dụ về giấc ngủ trong bộ não của bạn, nhưng giấc ngủ còn vô cùng cẩn thiết cho cơ thể của chúng ta.",
      "ipaUs": "/soʊ ˈðæts æn ˈɪɡzæmpəl əv ˈsliːp fɔːr jʊər ˈbreɪn bʌt ˈsliːp ɪz ˈdʒʌst æz ˈesenʃəl fɔːr jʊər ˈbɑːdi/",
      "properNouns": [],
      "keywords": [
        "example",
        "sleep",
        "brain",
        "essential"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 18,
      "wordTimings": [
        {
          "word": "So",
          "start": 509.33,
          "end": 509.507
        },
        {
          "word": "that's",
          "start": 509.507,
          "end": 509.949
        },
        {
          "word": "an",
          "start": 509.949,
          "end": 510.126
        },
        {
          "word": "example",
          "start": 510.126,
          "end": 510.745
        },
        {
          "word": "of",
          "start": 510.745,
          "end": 510.922
        },
        {
          "word": "sleep",
          "start": 510.922,
          "end": 511.364
        },
        {
          "word": "for",
          "start": 511.364,
          "end": 511.629
        },
        {
          "word": "your",
          "start": 511.629,
          "end": 511.983
        },
        {
          "word": "brain,",
          "start": 511.983,
          "end": 512.532
        },
        {
          "word": "but",
          "start": 512.532,
          "end": 512.797
        },
        {
          "word": "sleep",
          "start": 512.797,
          "end": 513.239
        },
        {
          "word": "is",
          "start": 513.239,
          "end": 513.416
        },
        {
          "word": "just",
          "start": 513.416,
          "end": 513.77
        },
        {
          "word": "as",
          "start": 513.77,
          "end": 513.947
        },
        {
          "word": "essential",
          "start": 513.947,
          "end": 514.743
        },
        {
          "word": "for",
          "start": 514.743,
          "end": 515.008
        },
        {
          "word": "your",
          "start": 515.008,
          "end": 515.362
        },
        {
          "word": "body.",
          "start": 515.362,
          "end": 515.91
        }
      ]
    },
    {
      "orderIndex": 60,
      "startTime": 517.29,
      "endTime": 520.95,
      "text": "We've already spoken about sleep loss and your reproductive system.",
      "translationVi": "Chúng ta đã nói đến việc thiếu ngủ và bộ phận sinh sản.",
      "ipaUs": "/ˈwiːv ˈɔːlredi ˈspoʊkən əˈbaʊt ˈsliːp ˈlɔːs ænd jʊər ˈriːprədʌktɪv ˈsɪstəm/",
      "properNouns": [],
      "keywords": [
        "already",
        "spoken",
        "sleep",
        "loss"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 10,
      "wordTimings": [
        {
          "word": "We've",
          "start": 517.29,
          "end": 517.542
        },
        {
          "word": "already",
          "start": 517.542,
          "end": 517.982
        },
        {
          "word": "spoken",
          "start": 517.982,
          "end": 518.359
        },
        {
          "word": "about",
          "start": 518.359,
          "end": 518.674
        },
        {
          "word": "sleep",
          "start": 518.674,
          "end": 518.988
        },
        {
          "word": "loss",
          "start": 518.988,
          "end": 519.239
        },
        {
          "word": "and",
          "start": 519.239,
          "end": 519.428
        },
        {
          "word": "your",
          "start": 519.428,
          "end": 519.68
        },
        {
          "word": "reproductive",
          "start": 519.68,
          "end": 520.434
        },
        {
          "word": "system.",
          "start": 520.434,
          "end": 520.95
        }
      ]
    },
    {
      "orderIndex": 61,
      "startTime": 521.87,
      "endTime": 529.86,
      "text": "Or I could tell you about sleep loss and your cardiovascular system, and that all it takes is one hour.",
      "translationVi": "Hoặc tôi có thể nói về việc mất ngủ và hệ thống tim mạch của bạn, và sẽ chỉ mất một tiếng đồng hồ.",
      "ipaUs": "/ɔːr aɪ kʊd ˈtel juː əˈbaʊt ˈsliːp ˈlɔːs ænd jʊər ˌkɑːrdioʊˈvæskjələr ˈsɪstəm ænd ðæt ɔːl ɪt ˈteɪks ɪz wʌn ˈaʊər/",
      "properNouns": [],
      "keywords": [
        "tell",
        "sleep",
        "loss",
        "cardiovascular"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 20,
      "wordTimings": [
        {
          "word": "Or",
          "start": 521.87,
          "end": 522.057
        },
        {
          "word": "I",
          "start": 522.057,
          "end": 522.169
        },
        {
          "word": "could",
          "start": 522.169,
          "end": 522.635
        },
        {
          "word": "tell",
          "start": 522.635,
          "end": 523.009
        },
        {
          "word": "you",
          "start": 523.009,
          "end": 523.289
        },
        {
          "word": "about",
          "start": 523.289,
          "end": 523.755
        },
        {
          "word": "sleep",
          "start": 523.755,
          "end": 524.222
        },
        {
          "word": "loss",
          "start": 524.222,
          "end": 524.596
        },
        {
          "word": "and",
          "start": 524.596,
          "end": 524.876
        },
        {
          "word": "your",
          "start": 524.876,
          "end": 525.249
        },
        {
          "word": "cardiovascular",
          "start": 525.249,
          "end": 526.556
        },
        {
          "word": "system,",
          "start": 526.556,
          "end": 527.228
        },
        {
          "word": "and",
          "start": 527.228,
          "end": 527.508
        },
        {
          "word": "that",
          "start": 527.508,
          "end": 527.881
        },
        {
          "word": "all",
          "start": 527.881,
          "end": 528.161
        },
        {
          "word": "it",
          "start": 528.161,
          "end": 528.348
        },
        {
          "word": "takes",
          "start": 528.348,
          "end": 528.815
        },
        {
          "word": "is",
          "start": 528.815,
          "end": 529.001
        },
        {
          "word": "one",
          "start": 529.001,
          "end": 529.281
        },
        {
          "word": "hour.",
          "start": 529.281,
          "end": 529.86
        }
      ]
    },
    {
      "orderIndex": 62,
      "startTime": 529.95,
      "endTime": 541.66,
      "text": "Because there is a global experiment performed on 1.6 billion people across 70 countries twice a year, and it's called daylight saving time.",
      "translationVi": "Vì có một thí nghiệm toàn cầu trên 1.6 tỉ người trên 70 đất nước hai lần trong một năm, và đó gọi là việc chuyển giờ theo mùa.",
      "ipaUs": "/ˈbɪkɔːz ðer ɪz ə ˈɡloʊbəl ˈɪksperəmənt ˈpərfɔːrmd ɑːn ˈbɪljən ˈpiːpl ˈəkrɔːs ˈkʌntriz ˈtwaɪs ə ˈjɪr ænd ˈɪts ˈkɔːld ˈdeɪlaɪt ˈseɪvɪŋ taɪm/",
      "properNouns": [],
      "keywords": [
        "global",
        "experiment",
        "performed",
        "billion"
      ],
      "explanationAi": "Nghiên cứu dịch tễ học toàn cầu 1,6 tỷ người vào ngày đổi giờ mùa hè: mất 1 giờ ngủ làm gia tăng 24% ca đau tim đột quỵ vào sáng thứ Hai kế tiếp.",
      "tokenCount": 23,
      "wordTimings": [
        {
          "word": "Because",
          "start": 529.95,
          "end": 530.646
        },
        {
          "word": "there",
          "start": 530.646,
          "end": 531.143
        },
        {
          "word": "is",
          "start": 531.143,
          "end": 531.342
        },
        {
          "word": "a",
          "start": 531.342,
          "end": 531.461
        },
        {
          "word": "global",
          "start": 531.461,
          "end": 532.057
        },
        {
          "word": "experiment",
          "start": 532.057,
          "end": 533.051
        },
        {
          "word": "performed",
          "start": 533.051,
          "end": 533.946
        },
        {
          "word": "on",
          "start": 533.946,
          "end": 534.145
        },
        {
          "word": "1.6",
          "start": 534.145,
          "end": 534.344
        },
        {
          "word": "billion",
          "start": 534.344,
          "end": 535.04
        },
        {
          "word": "people",
          "start": 535.04,
          "end": 535.636
        },
        {
          "word": "across",
          "start": 535.636,
          "end": 536.232
        },
        {
          "word": "70",
          "start": 536.232,
          "end": 536.431
        },
        {
          "word": "countries",
          "start": 536.431,
          "end": 537.326
        },
        {
          "word": "twice",
          "start": 537.326,
          "end": 537.823
        },
        {
          "word": "a",
          "start": 537.823,
          "end": 537.942
        },
        {
          "word": "year,",
          "start": 537.942,
          "end": 538.459
        },
        {
          "word": "and",
          "start": 538.459,
          "end": 538.757
        },
        {
          "word": "it's",
          "start": 538.757,
          "end": 539.056
        },
        {
          "word": "called",
          "start": 539.056,
          "end": 539.652
        },
        {
          "word": "daylight",
          "start": 539.652,
          "end": 540.447
        },
        {
          "word": "saving",
          "start": 540.447,
          "end": 541.044
        },
        {
          "word": "time.",
          "start": 541.044,
          "end": 541.66
        }
      ]
    },
    {
      "orderIndex": 63,
      "startTime": 542.91,
      "endTime": 552,
      "text": "Now, in the spring, when we lose one hour of sleep, we see a subsequent 24-percent increase in heart attacks that following day.",
      "translationVi": "Vào mùa xuân, khi chúng ta mất đi một giờ ngủ, chúng ta thấy số người bị đau tim tăng 24 phần trăm trong ngày hôm sau.",
      "ipaUs": "/naʊ ɪn ðə ˈsprɪŋ wen wiː ˈluːz wʌn ˈaʊər əv ˈsliːp wiː siː ə ˈsʌbsəkwənt -percent ˈɪnkriːs ɪn ˈhɑːrt ˈətæks ðæt ˈfɑːloʊɪŋ deɪ/",
      "properNouns": [],
      "keywords": [
        "spring",
        "lose",
        "hour",
        "sleep"
      ],
      "explanationAi": "Nghiên cứu dịch tễ học toàn cầu 1,6 tỷ người vào ngày đổi giờ mùa hè: mất 1 giờ ngủ làm gia tăng 24% ca đau tim đột quỵ vào sáng thứ Hai kế tiếp.",
      "tokenCount": 23,
      "wordTimings": [
        {
          "word": "Now,",
          "start": 542.91,
          "end": 543.267
        },
        {
          "word": "in",
          "start": 543.267,
          "end": 543.437
        },
        {
          "word": "the",
          "start": 543.437,
          "end": 543.692
        },
        {
          "word": "spring,",
          "start": 543.692,
          "end": 544.303
        },
        {
          "word": "when",
          "start": 544.303,
          "end": 544.643
        },
        {
          "word": "we",
          "start": 544.643,
          "end": 544.813
        },
        {
          "word": "lose",
          "start": 544.813,
          "end": 545.153
        },
        {
          "word": "one",
          "start": 545.153,
          "end": 545.408
        },
        {
          "word": "hour",
          "start": 545.408,
          "end": 545.747
        },
        {
          "word": "of",
          "start": 545.747,
          "end": 545.917
        },
        {
          "word": "sleep,",
          "start": 545.917,
          "end": 546.444
        },
        {
          "word": "we",
          "start": 546.444,
          "end": 546.614
        },
        {
          "word": "see",
          "start": 546.614,
          "end": 546.869
        },
        {
          "word": "a",
          "start": 546.869,
          "end": 546.971
        },
        {
          "word": "subsequent",
          "start": 546.971,
          "end": 547.82
        },
        {
          "word": "24-percent",
          "start": 547.82,
          "end": 548.585
        },
        {
          "word": "increase",
          "start": 548.585,
          "end": 549.265
        },
        {
          "word": "in",
          "start": 549.265,
          "end": 549.434
        },
        {
          "word": "heart",
          "start": 549.434,
          "end": 549.859
        },
        {
          "word": "attacks",
          "start": 549.859,
          "end": 550.454
        },
        {
          "word": "that",
          "start": 550.454,
          "end": 550.794
        },
        {
          "word": "following",
          "start": 550.794,
          "end": 551.558
        },
        {
          "word": "day.",
          "start": 551.558,
          "end": 552
        }
      ]
    },
    {
      "orderIndex": 64,
      "startTime": 554.95,
      "endTime": 562,
      "text": "In the autumn, when we gain an hour of sleep, we see a 21-percent reduction in heart attacks.",
      "translationVi": "Vào mùa thu, khi chúng ta có thêm một giờ ngủ, chúng ta thấy số người bị đau tim giảm đi 21 phần trăm.",
      "ipaUs": "/ɪn ðə ˈɔːtəm wen wiː ˈɡeɪn æn ˈaʊər əv ˈsliːp wiː siː ə -percent ˈrədʌkʃən ɪn ˈhɑːrt ˈətæks/",
      "properNouns": [],
      "keywords": [
        "autumn",
        "gain",
        "hour",
        "sleep"
      ],
      "explanationAi": "Nghiên cứu dịch tễ học toàn cầu 1,6 tỷ người vào ngày đổi giờ mùa hè: mất 1 giờ ngủ làm gia tăng 24% ca đau tim đột quỵ vào sáng thứ Hai kế tiếp.",
      "tokenCount": 18,
      "wordTimings": [
        {
          "word": "In",
          "start": 554.95,
          "end": 555.134
        },
        {
          "word": "the",
          "start": 555.134,
          "end": 555.409
        },
        {
          "word": "autumn,",
          "start": 555.409,
          "end": 556.07
        },
        {
          "word": "when",
          "start": 556.07,
          "end": 556.437
        },
        {
          "word": "we",
          "start": 556.437,
          "end": 556.621
        },
        {
          "word": "gain",
          "start": 556.621,
          "end": 556.988
        },
        {
          "word": "an",
          "start": 556.988,
          "end": 557.171
        },
        {
          "word": "hour",
          "start": 557.171,
          "end": 557.539
        },
        {
          "word": "of",
          "start": 557.539,
          "end": 557.722
        },
        {
          "word": "sleep,",
          "start": 557.722,
          "end": 558.291
        },
        {
          "word": "we",
          "start": 558.291,
          "end": 558.475
        },
        {
          "word": "see",
          "start": 558.475,
          "end": 558.75
        },
        {
          "word": "a",
          "start": 558.75,
          "end": 558.861
        },
        {
          "word": "21-percent",
          "start": 558.861,
          "end": 559.687
        },
        {
          "word": "reduction",
          "start": 559.687,
          "end": 560.513
        },
        {
          "word": "in",
          "start": 560.513,
          "end": 560.696
        },
        {
          "word": "heart",
          "start": 560.696,
          "end": 561.155
        },
        {
          "word": "attacks.",
          "start": 561.155,
          "end": 562
        }
      ]
    },
    {
      "orderIndex": 65,
      "startTime": 563.75,
      "endTime": 574.54,
      "text": "Isn't that incredible? And you see exactly the same profile for car crashes, road traffic accidents, even suicide rates.",
      "translationVi": "Thật đáng kinh ngạc phải không nào? Điều tương tự xảy ra ở số lượng tai nạn xe hơi, va chạm giao thông, thậm chí tỉ lệ tự tử.",
      "ipaUs": "/ˈɪzənt ðæt ˈɪnkredəbəl ænd juː siː ˈɪɡzæktli ðə ˈseɪm ˈproʊfaɪl fɔːr ˈkɑːr ˈkræʃɪz ˈroʊd ˈtræfɪk ˈæksədənts ˈiːvɪn ˈsuːəsaɪd ˈreɪts/",
      "properNouns": [],
      "keywords": [
        "incredible",
        "exactly",
        "same",
        "profile"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 19,
      "wordTimings": [
        {
          "word": "Isn't",
          "start": 563.75,
          "end": 564.166
        },
        {
          "word": "that",
          "start": 564.166,
          "end": 564.582
        },
        {
          "word": "incredible?",
          "start": 564.582,
          "end": 565.85
        },
        {
          "word": "And",
          "start": 565.85,
          "end": 566.162
        },
        {
          "word": "you",
          "start": 566.162,
          "end": 566.473
        },
        {
          "word": "see",
          "start": 566.473,
          "end": 566.785
        },
        {
          "word": "exactly",
          "start": 566.785,
          "end": 567.513
        },
        {
          "word": "the",
          "start": 567.513,
          "end": 567.825
        },
        {
          "word": "same",
          "start": 567.825,
          "end": 568.241
        },
        {
          "word": "profile",
          "start": 568.241,
          "end": 568.968
        },
        {
          "word": "for",
          "start": 568.968,
          "end": 569.28
        },
        {
          "word": "car",
          "start": 569.28,
          "end": 569.592
        },
        {
          "word": "crashes,",
          "start": 569.592,
          "end": 570.444
        },
        {
          "word": "road",
          "start": 570.444,
          "end": 570.86
        },
        {
          "word": "traffic",
          "start": 570.86,
          "end": 571.588
        },
        {
          "word": "accidents,",
          "start": 571.588,
          "end": 572.648
        },
        {
          "word": "even",
          "start": 572.648,
          "end": 573.064
        },
        {
          "word": "suicide",
          "start": 573.064,
          "end": 573.792
        },
        {
          "word": "rates.",
          "start": 573.792,
          "end": 574.54
        }
      ]
    },
    {
      "orderIndex": 66,
      "startTime": 576.91,
      "endTime": 582.33,
      "text": "But as a deeper dive, I want to focus on this: sleep loss and your immune system.",
      "translationVi": "Nhưng là người có cái nhìn sâu hơn, tôi muốn nhấn mạnh vấn đề: thiếu ngủ và hệ thống miễn dịch.",
      "ipaUs": "/bʌt æz ə ˈdiːpər ˈdaɪv aɪ ˈwɑːnt tuː ˈfoʊkəs ɑːn ðɪs ˈsliːp ˈlɔːs ænd jʊər ˈɪmjuːn ˈsɪstəm/",
      "properNouns": [],
      "keywords": [
        "deeper",
        "dive",
        "want",
        "focus"
      ],
      "explanationAi": "Tế bào tiêu diệt tự nhiên (Natural Killer Cells) là sát thủ miễn dịch tinh nhuệ; chỉ một đêm ngủ 4 tiếng đã triệt tiêu tới 70% hoạt lực bảo vệ cơ thể khỏi ung thư.",
      "tokenCount": 17,
      "wordTimings": [
        {
          "word": "But",
          "start": 576.91,
          "end": 577.153
        },
        {
          "word": "as",
          "start": 577.153,
          "end": 577.314
        },
        {
          "word": "a",
          "start": 577.314,
          "end": 577.412
        },
        {
          "word": "deeper",
          "start": 577.412,
          "end": 577.897
        },
        {
          "word": "dive,",
          "start": 577.897,
          "end": 578.318
        },
        {
          "word": "I",
          "start": 578.318,
          "end": 578.415
        },
        {
          "word": "want",
          "start": 578.415,
          "end": 578.738
        },
        {
          "word": "to",
          "start": 578.738,
          "end": 578.9
        },
        {
          "word": "focus",
          "start": 578.9,
          "end": 579.305
        },
        {
          "word": "on",
          "start": 579.305,
          "end": 579.466
        },
        {
          "word": "this:",
          "start": 579.466,
          "end": 579.887
        },
        {
          "word": "sleep",
          "start": 579.887,
          "end": 580.291
        },
        {
          "word": "loss",
          "start": 580.291,
          "end": 580.615
        },
        {
          "word": "and",
          "start": 580.615,
          "end": 580.858
        },
        {
          "word": "your",
          "start": 580.858,
          "end": 581.181
        },
        {
          "word": "immune",
          "start": 581.181,
          "end": 581.667
        },
        {
          "word": "system.",
          "start": 581.667,
          "end": 582.33
        }
      ]
    },
    {
      "orderIndex": 67,
      "startTime": 583.16,
      "endTime": 587.91,
      "text": "And here, I'll introduce these delightful blue elements in the image.",
      "translationVi": "Ở đây, tôi sẽ giới thiệu những nhân tố tốt trong bức tranh này.",
      "ipaUs": "/ænd ˈhiːr ˈaɪl ˈɪntrəduːs ðiːz ˈdɪlaɪtfəl ˈbluː ˈeləmənts ɪn ðə ˈɪmədʒ/",
      "properNouns": [],
      "keywords": [
        "here",
        "introduce",
        "delightful",
        "blue"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 11,
      "wordTimings": [
        {
          "word": "And",
          "start": 583.16,
          "end": 583.4
        },
        {
          "word": "here,",
          "start": 583.4,
          "end": 583.816
        },
        {
          "word": "I'll",
          "start": 583.816,
          "end": 584.056
        },
        {
          "word": "introduce",
          "start": 584.056,
          "end": 584.775
        },
        {
          "word": "these",
          "start": 584.775,
          "end": 585.175
        },
        {
          "word": "delightful",
          "start": 585.175,
          "end": 585.975
        },
        {
          "word": "blue",
          "start": 585.975,
          "end": 586.295
        },
        {
          "word": "elements",
          "start": 586.295,
          "end": 586.934
        },
        {
          "word": "in",
          "start": 586.934,
          "end": 587.094
        },
        {
          "word": "the",
          "start": 587.094,
          "end": 587.334
        },
        {
          "word": "image.",
          "start": 587.334,
          "end": 587.91
        }
      ]
    },
    {
      "orderIndex": 68,
      "startTime": 588,
      "endTime": 597.61,
      "text": "They are called natural killer cells, and you can think of natural killer cells almost like the secret service agents of your immune system.",
      "translationVi": "Chúng gọi là những tế bào tiêu diệt tự nhiên, và bạn có thể xem những tế bào tiêu diệt tự nhiên như những đặc vụ của hệ thống miễn dịch.",
      "ipaUs": "/ðeɪ ɑːr ˈkɔːld ˈnætʃərəl ˈkɪlər ˈselz ænd juː kæn ˈθɪŋk əv ˈnætʃərəl ˈkɪlər ˈselz ˈɔːlmoʊst laɪk ðə ˈsiːkrət ˈsɜːrvəs ˈeɪdʒənts əv jʊər ˈɪmjuːn ˈsɪstəm/",
      "properNouns": [],
      "keywords": [
        "called",
        "natural",
        "killer",
        "cells"
      ],
      "explanationAi": "Tế bào tiêu diệt tự nhiên (Natural Killer Cells) là sát thủ miễn dịch tinh nhuệ; chỉ một đêm ngủ 4 tiếng đã triệt tiêu tới 70% hoạt lực bảo vệ cơ thể khỏi ung thư.",
      "tokenCount": 24,
      "wordTimings": [
        {
          "word": "They",
          "start": 588,
          "end": 588.325
        },
        {
          "word": "are",
          "start": 588.325,
          "end": 588.568
        },
        {
          "word": "called",
          "start": 588.568,
          "end": 589.055
        },
        {
          "word": "natural",
          "start": 589.055,
          "end": 589.623
        },
        {
          "word": "killer",
          "start": 589.623,
          "end": 590.11
        },
        {
          "word": "cells,",
          "start": 590.11,
          "end": 590.614
        },
        {
          "word": "and",
          "start": 590.614,
          "end": 590.857
        },
        {
          "word": "you",
          "start": 590.857,
          "end": 591.101
        },
        {
          "word": "can",
          "start": 591.101,
          "end": 591.344
        },
        {
          "word": "think",
          "start": 591.344,
          "end": 591.75
        },
        {
          "word": "of",
          "start": 591.75,
          "end": 591.912
        },
        {
          "word": "natural",
          "start": 591.912,
          "end": 592.48
        },
        {
          "word": "killer",
          "start": 592.48,
          "end": 592.967
        },
        {
          "word": "cells",
          "start": 592.967,
          "end": 593.373
        },
        {
          "word": "almost",
          "start": 593.373,
          "end": 593.86
        },
        {
          "word": "like",
          "start": 593.86,
          "end": 594.185
        },
        {
          "word": "the",
          "start": 594.185,
          "end": 594.428
        },
        {
          "word": "secret",
          "start": 594.428,
          "end": 594.915
        },
        {
          "word": "service",
          "start": 594.915,
          "end": 595.483
        },
        {
          "word": "agents",
          "start": 595.483,
          "end": 595.97
        },
        {
          "word": "of",
          "start": 595.97,
          "end": 596.133
        },
        {
          "word": "your",
          "start": 596.133,
          "end": 596.457
        },
        {
          "word": "immune",
          "start": 596.457,
          "end": 596.944
        },
        {
          "word": "system.",
          "start": 596.944,
          "end": 597.61
        }
      ]
    },
    {
      "orderIndex": 69,
      "startTime": 597.7,
      "endTime": 604.12,
      "text": "They are very good at identifying dangerous, unwanted elements and eliminating them.",
      "translationVi": "Chúng rất giỏi trong việc nhận ra những thành tố nguy hiểm, không mong muốn và loại trừ chúng.",
      "ipaUs": "/ðeɪ ɑːr ˈveri ˈɡʊd æt ˈaɪdentəfaɪɪŋ ˈdeɪndʒərəs ˈənwɔːntɪd ˈeləmənts ænd ˈɪlɪməneɪtɪŋ ðem/",
      "properNouns": [],
      "keywords": [
        "good",
        "identifying",
        "dangerous",
        "unwanted"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 12,
      "wordTimings": [
        {
          "word": "They",
          "start": 597.7,
          "end": 598.045
        },
        {
          "word": "are",
          "start": 598.045,
          "end": 598.304
        },
        {
          "word": "very",
          "start": 598.304,
          "end": 598.649
        },
        {
          "word": "good",
          "start": 598.649,
          "end": 598.994
        },
        {
          "word": "at",
          "start": 598.994,
          "end": 599.167
        },
        {
          "word": "identifying",
          "start": 599.167,
          "end": 600.116
        },
        {
          "word": "dangerous,",
          "start": 600.116,
          "end": 600.996
        },
        {
          "word": "unwanted",
          "start": 600.996,
          "end": 601.687
        },
        {
          "word": "elements",
          "start": 601.687,
          "end": 602.377
        },
        {
          "word": "and",
          "start": 602.377,
          "end": 602.636
        },
        {
          "word": "eliminating",
          "start": 602.636,
          "end": 603.585
        },
        {
          "word": "them.",
          "start": 603.585,
          "end": 604.12
        }
      ]
    },
    {
      "orderIndex": 70,
      "startTime": 605.25,
      "endTime": 609.2,
      "text": "In fact, what they're doing here is destroying a cancerous tumor mass.",
      "translationVi": "Trên thực tế, chúng giúp phá huỷ những khối u ung thư.",
      "ipaUs": "/ɪn ˈfækt wʌt ˈðer ˈduːɪŋ ˈhiːr ɪz ˈdɪstrɔɪɪŋ ə ˈkænsərəs ˈtuːmər ˈmæs/",
      "properNouns": [],
      "keywords": [
        "fact",
        "doing",
        "here",
        "destroying"
      ],
      "explanationAi": "Tế bào tiêu diệt tự nhiên (Natural Killer Cells) là sát thủ miễn dịch tinh nhuệ; chỉ một đêm ngủ 4 tiếng đã triệt tiêu tới 70% hoạt lực bảo vệ cơ thể khỏi ung thư.",
      "tokenCount": 12,
      "wordTimings": [
        {
          "word": "In",
          "start": 605.25,
          "end": 605.383
        },
        {
          "word": "fact,",
          "start": 605.383,
          "end": 605.727
        },
        {
          "word": "what",
          "start": 605.727,
          "end": 605.992
        },
        {
          "word": "they're",
          "start": 605.992,
          "end": 606.39
        },
        {
          "word": "doing",
          "start": 606.39,
          "end": 606.721
        },
        {
          "word": "here",
          "start": 606.721,
          "end": 606.986
        },
        {
          "word": "is",
          "start": 606.986,
          "end": 607.119
        },
        {
          "word": "destroying",
          "start": 607.119,
          "end": 607.782
        },
        {
          "word": "a",
          "start": 607.782,
          "end": 607.861
        },
        {
          "word": "cancerous",
          "start": 607.861,
          "end": 608.458
        },
        {
          "word": "tumor",
          "start": 608.458,
          "end": 608.789
        },
        {
          "word": "mass.",
          "start": 608.789,
          "end": 609.2
        }
      ]
    },
    {
      "orderIndex": 71,
      "startTime": 610.58,
      "endTime": 622.41,
      "text": "So what you wish for is a virile set of these immune assassins at all times, and tragically, that's what you don't have if you're not sleeping enough.",
      "translationVi": "Nên thứ bạn muốn là những sát thủ miễn dịch này trong mọi thời điểm, điều tệ hại là, đó là thứ bạn không có nếu không ngủ đủ giấc.",
      "ipaUs": "/soʊ wʌt juː ˈwɪʃ fɔːr ɪz ə ˈvɪrəl ˈset əv ðiːz ˈɪmjuːn ˈəsæsənz æt ɔːl ˈtaɪmz ænd ˈtrædʒɪkli ˈðæts wʌt juː ˈdoʊnt hæv ɪf ˈjʊr nɑːt ˈsliːpɪŋ ˈɪnʌf/",
      "properNouns": [],
      "keywords": [
        "wish",
        "virile",
        "immune",
        "assassins"
      ],
      "explanationAi": "Tế bào tiêu diệt tự nhiên (Natural Killer Cells) là sát thủ miễn dịch tinh nhuệ; chỉ một đêm ngủ 4 tiếng đã triệt tiêu tới 70% hoạt lực bảo vệ cơ thể khỏi ung thư.",
      "tokenCount": 28,
      "wordTimings": [
        {
          "word": "So",
          "start": 610.58,
          "end": 610.774
        },
        {
          "word": "what",
          "start": 610.774,
          "end": 611.163
        },
        {
          "word": "you",
          "start": 611.163,
          "end": 611.454
        },
        {
          "word": "wish",
          "start": 611.454,
          "end": 611.843
        },
        {
          "word": "for",
          "start": 611.843,
          "end": 612.134
        },
        {
          "word": "is",
          "start": 612.134,
          "end": 612.328
        },
        {
          "word": "a",
          "start": 612.328,
          "end": 612.445
        },
        {
          "word": "virile",
          "start": 612.445,
          "end": 613.028
        },
        {
          "word": "set",
          "start": 613.028,
          "end": 613.319
        },
        {
          "word": "of",
          "start": 613.319,
          "end": 613.513
        },
        {
          "word": "these",
          "start": 613.513,
          "end": 613.999
        },
        {
          "word": "immune",
          "start": 613.999,
          "end": 614.582
        },
        {
          "word": "assassins",
          "start": 614.582,
          "end": 615.456
        },
        {
          "word": "at",
          "start": 615.456,
          "end": 615.65
        },
        {
          "word": "all",
          "start": 615.65,
          "end": 615.941
        },
        {
          "word": "times,",
          "start": 615.941,
          "end": 616.544
        },
        {
          "word": "and",
          "start": 616.544,
          "end": 616.835
        },
        {
          "word": "tragically,",
          "start": 616.835,
          "end": 617.923
        },
        {
          "word": "that's",
          "start": 617.923,
          "end": 618.408
        },
        {
          "word": "what",
          "start": 618.408,
          "end": 618.797
        },
        {
          "word": "you",
          "start": 618.797,
          "end": 619.088
        },
        {
          "word": "don't",
          "start": 619.088,
          "end": 619.477
        },
        {
          "word": "have",
          "start": 619.477,
          "end": 619.865
        },
        {
          "word": "if",
          "start": 619.865,
          "end": 620.06
        },
        {
          "word": "you're",
          "start": 620.06,
          "end": 620.545
        },
        {
          "word": "not",
          "start": 620.545,
          "end": 620.837
        },
        {
          "word": "sleeping",
          "start": 620.837,
          "end": 621.614
        },
        {
          "word": "enough.",
          "start": 621.614,
          "end": 622.41
        }
      ]
    },
    {
      "orderIndex": 72,
      "startTime": 623.83,
      "endTime": 634.57,
      "text": "So here in this experiment, you're not going to have your sleep deprived for an entire night, you're simply going to have your sleep restricted to four hours for one single night,",
      "translationVi": "Trong thí nghiệm này, bạn không bị bắt thức trắng đêm, đơn giản là giảm thời gian ngủ xuống còn bốn tiếng trong một đêm,.",
      "ipaUs": "/soʊ ˈhiːr ɪn ðɪs ˈɪksperəmənt ˈjʊr nɑːt ˈɡoʊɪŋ tuː hæv jʊər ˈsliːp ˈdɪpraɪvd fɔːr æn ˈɪntaɪər ˈnaɪt ˈjʊr ˈsɪmpli ˈɡoʊɪŋ tuː hæv jʊər ˈsliːp ˈristrɪktəd tuː ˈfɔːr ˈaʊərz fɔːr wʌn ˈsɪŋɡəl ˈnaɪt/",
      "properNouns": [],
      "keywords": [
        "here",
        "experiment",
        "sleep",
        "deprived"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 32,
      "wordTimings": [
        {
          "word": "So",
          "start": 623.83,
          "end": 623.977
        },
        {
          "word": "here",
          "start": 623.977,
          "end": 624.27
        },
        {
          "word": "in",
          "start": 624.27,
          "end": 624.416
        },
        {
          "word": "this",
          "start": 624.416,
          "end": 624.709
        },
        {
          "word": "experiment,",
          "start": 624.709,
          "end": 625.53
        },
        {
          "word": "you're",
          "start": 625.53,
          "end": 625.896
        },
        {
          "word": "not",
          "start": 625.896,
          "end": 626.116
        },
        {
          "word": "going",
          "start": 626.116,
          "end": 626.482
        },
        {
          "word": "to",
          "start": 626.482,
          "end": 626.629
        },
        {
          "word": "have",
          "start": 626.629,
          "end": 626.922
        },
        {
          "word": "your",
          "start": 626.922,
          "end": 627.215
        },
        {
          "word": "sleep",
          "start": 627.215,
          "end": 627.581
        },
        {
          "word": "deprived",
          "start": 627.581,
          "end": 628.167
        },
        {
          "word": "for",
          "start": 628.167,
          "end": 628.387
        },
        {
          "word": "an",
          "start": 628.387,
          "end": 628.533
        },
        {
          "word": "entire",
          "start": 628.533,
          "end": 628.973
        },
        {
          "word": "night,",
          "start": 628.973,
          "end": 629.427
        },
        {
          "word": "you're",
          "start": 629.427,
          "end": 629.793
        },
        {
          "word": "simply",
          "start": 629.793,
          "end": 630.233
        },
        {
          "word": "going",
          "start": 630.233,
          "end": 630.599
        },
        {
          "word": "to",
          "start": 630.599,
          "end": 630.746
        },
        {
          "word": "have",
          "start": 630.746,
          "end": 631.039
        },
        {
          "word": "your",
          "start": 631.039,
          "end": 631.332
        },
        {
          "word": "sleep",
          "start": 631.332,
          "end": 631.698
        },
        {
          "word": "restricted",
          "start": 631.698,
          "end": 632.431
        },
        {
          "word": "to",
          "start": 632.431,
          "end": 632.577
        },
        {
          "word": "four",
          "start": 632.577,
          "end": 632.87
        },
        {
          "word": "hours",
          "start": 632.87,
          "end": 633.237
        },
        {
          "word": "for",
          "start": 633.237,
          "end": 633.456
        },
        {
          "word": "one",
          "start": 633.456,
          "end": 633.676
        },
        {
          "word": "single",
          "start": 633.676,
          "end": 634.116
        },
        {
          "word": "night,",
          "start": 634.116,
          "end": 634.57
        }
      ]
    },
    {
      "orderIndex": 73,
      "startTime": 634.66,
      "endTime": 639.7,
      "text": "and then we're going to look to see what's the percent reduction in immune cell activity that you suffer.",
      "translationVi": "Và sau đó chúng tôi xem tỉ lệ phần trăm chậm lại hoạt động tế bào miễn dịch bạn hứng chịu.",
      "ipaUs": "/ænd ðen ˈwiːr ˈɡoʊɪŋ tuː lʊk tuː siː ˈwʌts ðə ˈpərsent ˈrədʌkʃən ɪn ˈɪmjuːn ˈsel ˈæktɪvəti ðæt juː ˈsʌfər/",
      "properNouns": [],
      "keywords": [
        "look",
        "percent",
        "reduction",
        "immune"
      ],
      "explanationAi": "Tế bào tiêu diệt tự nhiên (Natural Killer Cells) là sát thủ miễn dịch tinh nhuệ; chỉ một đêm ngủ 4 tiếng đã triệt tiêu tới 70% hoạt lực bảo vệ cơ thể khỏi ung thư.",
      "tokenCount": 19,
      "wordTimings": [
        {
          "word": "and",
          "start": 634.66,
          "end": 634.835
        },
        {
          "word": "then",
          "start": 634.835,
          "end": 635.069
        },
        {
          "word": "we're",
          "start": 635.069,
          "end": 635.303
        },
        {
          "word": "going",
          "start": 635.303,
          "end": 635.595
        },
        {
          "word": "to",
          "start": 635.595,
          "end": 635.712
        },
        {
          "word": "look",
          "start": 635.712,
          "end": 635.946
        },
        {
          "word": "to",
          "start": 635.946,
          "end": 636.063
        },
        {
          "word": "see",
          "start": 636.063,
          "end": 636.239
        },
        {
          "word": "what's",
          "start": 636.239,
          "end": 636.531
        },
        {
          "word": "the",
          "start": 636.531,
          "end": 636.706
        },
        {
          "word": "percent",
          "start": 636.706,
          "end": 637.116
        },
        {
          "word": "reduction",
          "start": 637.116,
          "end": 637.642
        },
        {
          "word": "in",
          "start": 637.642,
          "end": 637.759
        },
        {
          "word": "immune",
          "start": 637.759,
          "end": 638.11
        },
        {
          "word": "cell",
          "start": 638.11,
          "end": 638.344
        },
        {
          "word": "activity",
          "start": 638.344,
          "end": 638.811
        },
        {
          "word": "that",
          "start": 638.811,
          "end": 639.045
        },
        {
          "word": "you",
          "start": 639.045,
          "end": 639.221
        },
        {
          "word": "suffer.",
          "start": 639.221,
          "end": 639.7
        }
      ]
    },
    {
      "orderIndex": 74,
      "startTime": 640.79,
      "endTime": 645.57,
      "text": "And it's not small -- it's not 10 percent, it's not 20 percent.",
      "translationVi": "Và nó không nhỏ -- không phải mười phần trăm, không phải 20 phần trăm.",
      "ipaUs": "/ænd ˈɪts nɑːt ˈsmɔːl ˈɪts nɑːt ˈpərsent ˈɪts nɑːt ˈpərsent/",
      "properNouns": [],
      "keywords": [
        "small",
        "percent"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 12,
      "wordTimings": [
        {
          "word": "And",
          "start": 640.79,
          "end": 641.085
        },
        {
          "word": "it's",
          "start": 641.085,
          "end": 641.38
        },
        {
          "word": "not",
          "start": 641.38,
          "end": 641.675
        },
        {
          "word": "small",
          "start": 641.675,
          "end": 642.167
        },
        {
          "word": "--",
          "start": 642.167,
          "end": 642.285
        },
        {
          "word": "it's",
          "start": 642.285,
          "end": 642.58
        },
        {
          "word": "not",
          "start": 642.58,
          "end": 642.875
        },
        {
          "word": "10",
          "start": 642.875,
          "end": 643.072
        },
        {
          "word": "percent,",
          "start": 643.072,
          "end": 643.878
        },
        {
          "word": "it's",
          "start": 643.878,
          "end": 644.173
        },
        {
          "word": "not",
          "start": 644.173,
          "end": 644.468
        },
        {
          "word": "20",
          "start": 644.468,
          "end": 644.665
        },
        {
          "word": "percent.",
          "start": 644.665,
          "end": 645.57
        }
      ]
    },
    {
      "orderIndex": 75,
      "startTime": 645.66,
      "endTime": 650.2,
      "text": "There was a 70-percent drop in natural killer cell activity.",
      "translationVi": "Mà là giảm tới 70 phần trăm hoạt động của tế bào tiêu diệt tự nhiên.",
      "ipaUs": "/ðer wʌz ə -percent ˈdrɑːp ɪn ˈnætʃərəl ˈkɪlər ˈsel ˈæktɪvəti/",
      "properNouns": [],
      "keywords": [
        "70-percent",
        "drop",
        "natural",
        "killer"
      ],
      "explanationAi": "Tế bào tiêu diệt tự nhiên (Natural Killer Cells) là sát thủ miễn dịch tinh nhuệ; chỉ một đêm ngủ 4 tiếng đã triệt tiêu tới 70% hoạt lực bảo vệ cơ thể khỏi ung thư.",
      "tokenCount": 10,
      "wordTimings": [
        {
          "word": "There",
          "start": 645.66,
          "end": 646.102
        },
        {
          "word": "was",
          "start": 646.102,
          "end": 646.367
        },
        {
          "word": "a",
          "start": 646.367,
          "end": 646.473
        },
        {
          "word": "70-percent",
          "start": 646.473,
          "end": 647.268
        },
        {
          "word": "drop",
          "start": 647.268,
          "end": 647.621
        },
        {
          "word": "in",
          "start": 647.621,
          "end": 647.798
        },
        {
          "word": "natural",
          "start": 647.798,
          "end": 648.416
        },
        {
          "word": "killer",
          "start": 648.416,
          "end": 648.946
        },
        {
          "word": "cell",
          "start": 648.946,
          "end": 649.299
        },
        {
          "word": "activity.",
          "start": 649.299,
          "end": 650.2
        }
      ]
    },
    {
      "orderIndex": 76,
      "startTime": 651.79,
      "endTime": 668,
      "text": "That's a concerning state of immune deficiency, and you can perhaps understand why we're now finding significant links between short sleep duration and your risk for the development of numerous forms of cancer.",
      "translationVi": "Đó là mức độ đáng lo ngại trong suy giảm hệ miễn dịch, và giờ bạn có thể hiểu tại sao chúng tôi tìm ra một mối quan hệ quan trọng giữa việc ngủ ít và tác hại của nó đến việc hình thành các loại ung thư.",
      "ipaUs": "/ˈðæts ə ˈkənsɜːrnɪŋ ˈsteɪt əv ˈɪmjuːn dɪˈfɪʃənsi ænd juː kæn ˈpərhæps ˈʌndərstænd ˈwaɪ ˈwiːr naʊ ˈfaɪndɪŋ ˈsəɡnɪfɪkənt ˈlɪŋks ˈbɪtwiːn ˈʃɔːrt ˈsliːp ˈdʊreɪʃən ænd jʊər ˈrɪsk fɔːr ðə ˈdɪveləpmənt əv ˈnuːmərəs ˈfɔːrmz əv ˈkænsər/",
      "properNouns": [],
      "keywords": [
        "concerning",
        "state",
        "immune",
        "deficiency"
      ],
      "explanationAi": "Tế bào tiêu diệt tự nhiên (Natural Killer Cells) là sát thủ miễn dịch tinh nhuệ; chỉ một đêm ngủ 4 tiếng đã triệt tiêu tới 70% hoạt lực bảo vệ cơ thể khỏi ung thư.",
      "tokenCount": 33,
      "wordTimings": [
        {
          "word": "That's",
          "start": 651.79,
          "end": 652.246
        },
        {
          "word": "a",
          "start": 652.246,
          "end": 652.356
        },
        {
          "word": "concerning",
          "start": 652.356,
          "end": 653.269
        },
        {
          "word": "state",
          "start": 653.269,
          "end": 653.725
        },
        {
          "word": "of",
          "start": 653.725,
          "end": 653.908
        },
        {
          "word": "immune",
          "start": 653.908,
          "end": 654.455
        },
        {
          "word": "deficiency,",
          "start": 654.455,
          "end": 655.477
        },
        {
          "word": "and",
          "start": 655.477,
          "end": 655.751
        },
        {
          "word": "you",
          "start": 655.751,
          "end": 656.025
        },
        {
          "word": "can",
          "start": 656.025,
          "end": 656.299
        },
        {
          "word": "perhaps",
          "start": 656.299,
          "end": 656.938
        },
        {
          "word": "understand",
          "start": 656.938,
          "end": 657.85
        },
        {
          "word": "why",
          "start": 657.85,
          "end": 658.124
        },
        {
          "word": "we're",
          "start": 658.124,
          "end": 658.489
        },
        {
          "word": "now",
          "start": 658.489,
          "end": 658.763
        },
        {
          "word": "finding",
          "start": 658.763,
          "end": 659.402
        },
        {
          "word": "significant",
          "start": 659.402,
          "end": 660.406
        },
        {
          "word": "links",
          "start": 660.406,
          "end": 660.862
        },
        {
          "word": "between",
          "start": 660.862,
          "end": 661.501
        },
        {
          "word": "short",
          "start": 661.501,
          "end": 661.958
        },
        {
          "word": "sleep",
          "start": 661.958,
          "end": 662.414
        },
        {
          "word": "duration",
          "start": 662.414,
          "end": 663.144
        },
        {
          "word": "and",
          "start": 663.144,
          "end": 663.418
        },
        {
          "word": "your",
          "start": 663.418,
          "end": 663.783
        },
        {
          "word": "risk",
          "start": 663.783,
          "end": 664.148
        },
        {
          "word": "for",
          "start": 664.148,
          "end": 664.422
        },
        {
          "word": "the",
          "start": 664.422,
          "end": 664.696
        },
        {
          "word": "development",
          "start": 664.696,
          "end": 665.7
        },
        {
          "word": "of",
          "start": 665.7,
          "end": 665.882
        },
        {
          "word": "numerous",
          "start": 665.882,
          "end": 666.613
        },
        {
          "word": "forms",
          "start": 666.613,
          "end": 667.069
        },
        {
          "word": "of",
          "start": 667.069,
          "end": 667.252
        },
        {
          "word": "cancer.",
          "start": 667.252,
          "end": 668
        }
      ]
    },
    {
      "orderIndex": 77,
      "startTime": 669.87,
      "endTime": 675.95,
      "text": "Currently, that list includes cancer of the bowel, cancer of the prostate and cancer of the breast.",
      "translationVi": "Hiện tại, danh sách đó bao gồm ung thư ruột, ung thu tuyến tiền liệt và ung thư vú.",
      "ipaUs": "/ˈkɜːrəntli ðæt ˈlɪst ˈɪnkluːdz ˈkænsər əv ðə ˈbaʊəl ˈkænsər əv ðə ˈprɑːsteɪt ænd ˈkænsər əv ðə ˈbrest/",
      "properNouns": [],
      "keywords": [
        "currently",
        "list",
        "includes",
        "cancer"
      ],
      "explanationAi": "Tế bào tiêu diệt tự nhiên (Natural Killer Cells) là sát thủ miễn dịch tinh nhuệ; chỉ một đêm ngủ 4 tiếng đã triệt tiêu tới 70% hoạt lực bảo vệ cơ thể khỏi ung thư.",
      "tokenCount": 17,
      "wordTimings": [
        {
          "word": "Currently,",
          "start": 669.87,
          "end": 670.603
        },
        {
          "word": "that",
          "start": 670.603,
          "end": 670.891
        },
        {
          "word": "list",
          "start": 670.891,
          "end": 671.178
        },
        {
          "word": "includes",
          "start": 671.178,
          "end": 671.753
        },
        {
          "word": "cancer",
          "start": 671.753,
          "end": 672.184
        },
        {
          "word": "of",
          "start": 672.184,
          "end": 672.328
        },
        {
          "word": "the",
          "start": 672.328,
          "end": 672.543
        },
        {
          "word": "bowel,",
          "start": 672.543,
          "end": 672.989
        },
        {
          "word": "cancer",
          "start": 672.989,
          "end": 673.42
        },
        {
          "word": "of",
          "start": 673.42,
          "end": 673.564
        },
        {
          "word": "the",
          "start": 673.564,
          "end": 673.78
        },
        {
          "word": "prostate",
          "start": 673.78,
          "end": 674.355
        },
        {
          "word": "and",
          "start": 674.355,
          "end": 674.57
        },
        {
          "word": "cancer",
          "start": 674.57,
          "end": 675.001
        },
        {
          "word": "of",
          "start": 675.001,
          "end": 675.145
        },
        {
          "word": "the",
          "start": 675.145,
          "end": 675.361
        },
        {
          "word": "breast.",
          "start": 675.361,
          "end": 675.95
        }
      ]
    },
    {
      "orderIndex": 78,
      "startTime": 677.83,
      "endTime": 692.95,
      "text": "In fact, the link between a lack of sleep and cancer is now so strong that the World Health Organization has classified any form of nighttime shift work as a probable carcinogen,",
      "translationVi": "Trên thực tế, mối quan hệ giữa việc thiếu ngủ và bệnh ung thư chặt chẽ đến mức tổ chức Sức Khoẻ Thế Giới đã liệt kê bất cứ công việc nào làm ca đêm có khả năng gây ung thư,.",
      "ipaUs": "/ɪn ˈfækt ðə ˈlɪŋk ˈbɪtwiːn ə ˈlæk əv ˈsliːp ænd ˈkænsər ɪz naʊ soʊ ˈstrɔːŋ ðæt ðə ˈwɜːrld ˈhelθ ˈɔːrɡənəzeɪʃən hæz ˈklæsəfaɪd ˈeni ˈfɔːrm əv ˈnaɪttaɪm ˈʃɪft ˈwɜːrk æz ə ˈprɑːbəbəl ˈkɑːrsɪnədʒən/",
      "properNouns": [],
      "keywords": [
        "fact",
        "link",
        "between",
        "lack"
      ],
      "explanationAi": "Tế bào tiêu diệt tự nhiên (Natural Killer Cells) là sát thủ miễn dịch tinh nhuệ; chỉ một đêm ngủ 4 tiếng đã triệt tiêu tới 70% hoạt lực bảo vệ cơ thể khỏi ung thư.",
      "tokenCount": 32,
      "wordTimings": [
        {
          "word": "In",
          "start": 677.83,
          "end": 678.035
        },
        {
          "word": "fact,",
          "start": 678.035,
          "end": 678.567
        },
        {
          "word": "the",
          "start": 678.567,
          "end": 678.873
        },
        {
          "word": "link",
          "start": 678.873,
          "end": 679.283
        },
        {
          "word": "between",
          "start": 679.283,
          "end": 679.999
        },
        {
          "word": "a",
          "start": 679.999,
          "end": 680.122
        },
        {
          "word": "lack",
          "start": 680.122,
          "end": 680.531
        },
        {
          "word": "of",
          "start": 680.531,
          "end": 680.735
        },
        {
          "word": "sleep",
          "start": 680.735,
          "end": 681.247
        },
        {
          "word": "and",
          "start": 681.247,
          "end": 681.554
        },
        {
          "word": "cancer",
          "start": 681.554,
          "end": 682.168
        },
        {
          "word": "is",
          "start": 682.168,
          "end": 682.372
        },
        {
          "word": "now",
          "start": 682.372,
          "end": 682.679
        },
        {
          "word": "so",
          "start": 682.679,
          "end": 682.884
        },
        {
          "word": "strong",
          "start": 682.884,
          "end": 683.497
        },
        {
          "word": "that",
          "start": 683.497,
          "end": 683.907
        },
        {
          "word": "the",
          "start": 683.907,
          "end": 684.214
        },
        {
          "word": "World",
          "start": 684.214,
          "end": 684.725
        },
        {
          "word": "Health",
          "start": 684.725,
          "end": 685.339
        },
        {
          "word": "Organization",
          "start": 685.339,
          "end": 686.566
        },
        {
          "word": "has",
          "start": 686.566,
          "end": 686.873
        },
        {
          "word": "classified",
          "start": 686.873,
          "end": 687.896
        },
        {
          "word": "any",
          "start": 687.896,
          "end": 688.203
        },
        {
          "word": "form",
          "start": 688.203,
          "end": 688.612
        },
        {
          "word": "of",
          "start": 688.612,
          "end": 688.817
        },
        {
          "word": "nighttime",
          "start": 688.817,
          "end": 689.738
        },
        {
          "word": "shift",
          "start": 689.738,
          "end": 690.249
        },
        {
          "word": "work",
          "start": 690.249,
          "end": 690.658
        },
        {
          "word": "as",
          "start": 690.658,
          "end": 690.863
        },
        {
          "word": "a",
          "start": 690.863,
          "end": 690.986
        },
        {
          "word": "probable",
          "start": 690.986,
          "end": 691.804
        },
        {
          "word": "carcinogen,",
          "start": 691.804,
          "end": 692.95
        }
      ]
    },
    {
      "orderIndex": 79,
      "startTime": 693.04,
      "endTime": 695.7,
      "text": "because of a disruption of your sleep-wake rhythms.",
      "translationVi": "Vì nó phá vỡ nhịp ngủ-thức của bạn.",
      "ipaUs": "/ˈbɪkɔːz əv ə ˈdɪsrʌpʃən əv jʊər ˈsliːp ˈweɪk ˈrɪðəmz/",
      "properNouns": [],
      "keywords": [
        "disruption",
        "sleep-wake",
        "rhythms"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 8,
      "wordTimings": [
        {
          "word": "because",
          "start": 693.04,
          "end": 693.459
        },
        {
          "word": "of",
          "start": 693.459,
          "end": 693.579
        },
        {
          "word": "a",
          "start": 693.579,
          "end": 693.651
        },
        {
          "word": "disruption",
          "start": 693.651,
          "end": 694.25
        },
        {
          "word": "of",
          "start": 694.25,
          "end": 694.37
        },
        {
          "word": "your",
          "start": 694.37,
          "end": 694.61
        },
        {
          "word": "sleep-wake",
          "start": 694.61,
          "end": 695.149
        },
        {
          "word": "rhythms.",
          "start": 695.149,
          "end": 695.7
        }
      ]
    },
    {
      "orderIndex": 80,
      "startTime": 697.83,
      "endTime": 702.61,
      "text": "So you may have heard of that old maxim that you can sleep when you're dead.",
      "translationVi": "Nên bạn có thể đã nghe một câu nói quen thuộc rằng bạn có thể ngủ khi bạn chết.",
      "ipaUs": "/soʊ juː meɪ hæv ˈhɜːrd əv ðæt ˈoʊld ˈmæksəm ðæt juː kæn ˈsliːp wen ˈjʊr ˈded/",
      "properNouns": [],
      "keywords": [
        "heard",
        "maxim",
        "sleep",
        "dead"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 16,
      "wordTimings": [
        {
          "word": "So",
          "start": 697.83,
          "end": 697.986
        },
        {
          "word": "you",
          "start": 697.986,
          "end": 698.221
        },
        {
          "word": "may",
          "start": 698.221,
          "end": 698.455
        },
        {
          "word": "have",
          "start": 698.455,
          "end": 698.767
        },
        {
          "word": "heard",
          "start": 698.767,
          "end": 699.158
        },
        {
          "word": "of",
          "start": 699.158,
          "end": 699.314
        },
        {
          "word": "that",
          "start": 699.314,
          "end": 699.626
        },
        {
          "word": "old",
          "start": 699.626,
          "end": 699.861
        },
        {
          "word": "maxim",
          "start": 699.861,
          "end": 700.251
        },
        {
          "word": "that",
          "start": 700.251,
          "end": 700.564
        },
        {
          "word": "you",
          "start": 700.564,
          "end": 700.798
        },
        {
          "word": "can",
          "start": 700.798,
          "end": 701.032
        },
        {
          "word": "sleep",
          "start": 701.032,
          "end": 701.423
        },
        {
          "word": "when",
          "start": 701.423,
          "end": 701.735
        },
        {
          "word": "you're",
          "start": 701.735,
          "end": 702.126
        },
        {
          "word": "dead.",
          "start": 702.126,
          "end": 702.61
        }
      ]
    },
    {
      "orderIndex": 81,
      "startTime": 702.7,
      "endTime": 707.41,
      "text": "Well, I'm being quite serious now -- it is mortally unwise advice.",
      "translationVi": "Tôi nói nghiêm túc rằng -- đó là một lời khuyên không thông minh và chết người.",
      "ipaUs": "/ˈwel ˈaɪm ˈbiːɪŋ ˈkwaɪt ˈsɪriəs naʊ ɪt ɪz ˈmɔːrtəli ˈənwaɪz ˈædvaɪs/",
      "properNouns": [],
      "keywords": [
        "well",
        "being",
        "quite",
        "serious"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 11,
      "wordTimings": [
        {
          "word": "Well,",
          "start": 702.7,
          "end": 703.149
        },
        {
          "word": "I'm",
          "start": 703.149,
          "end": 703.321
        },
        {
          "word": "being",
          "start": 703.321,
          "end": 703.752
        },
        {
          "word": "quite",
          "start": 703.752,
          "end": 704.184
        },
        {
          "word": "serious",
          "start": 704.184,
          "end": 704.788
        },
        {
          "word": "now",
          "start": 704.788,
          "end": 705.046
        },
        {
          "word": "--",
          "start": 705.046,
          "end": 705.15
        },
        {
          "word": "it",
          "start": 705.15,
          "end": 705.322
        },
        {
          "word": "is",
          "start": 705.322,
          "end": 705.495
        },
        {
          "word": "mortally",
          "start": 705.495,
          "end": 706.185
        },
        {
          "word": "unwise",
          "start": 706.185,
          "end": 706.703
        },
        {
          "word": "advice.",
          "start": 706.703,
          "end": 707.41
        }
      ]
    },
    {
      "orderIndex": 82,
      "startTime": 708.37,
      "endTime": 713.32,
      "text": "We know this from epidemiological studies across millions of individuals.",
      "translationVi": "Chúng ta biết điều này từ những nghiên cứu trên hàng triệu người.",
      "ipaUs": "/wiː ˈnoʊ ðɪs frəm ˈepədimiəlɑːdʒɪkəl ˈstʌdiz ˈəkrɔːs ˈmɪljənz əv ˈɪndəvɪdʒəwəlz/",
      "properNouns": [],
      "keywords": [
        "know",
        "epidemiological",
        "studies",
        "across"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 10,
      "wordTimings": [
        {
          "word": "We",
          "start": 708.37,
          "end": 708.522
        },
        {
          "word": "know",
          "start": 708.522,
          "end": 708.826
        },
        {
          "word": "this",
          "start": 708.826,
          "end": 709.129
        },
        {
          "word": "from",
          "start": 709.129,
          "end": 709.433
        },
        {
          "word": "epidemiological",
          "start": 709.433,
          "end": 710.572
        },
        {
          "word": "studies",
          "start": 710.572,
          "end": 711.103
        },
        {
          "word": "across",
          "start": 711.103,
          "end": 711.559
        },
        {
          "word": "millions",
          "start": 711.559,
          "end": 712.166
        },
        {
          "word": "of",
          "start": 712.166,
          "end": 712.318
        },
        {
          "word": "individuals.",
          "start": 712.318,
          "end": 713.32
        }
      ]
    },
    {
      "orderIndex": 83,
      "startTime": 713.41,
      "endTime": 718.78,
      "text": "There's a simple truth: the shorter your sleep, the shorter your life.",
      "translationVi": "Đó là một sự thật đơn giản: Càng ngủ ngắn, bạn càng sống ít đi.",
      "ipaUs": "/ˈðerz ə ˈsɪmpəl ˈtruːθ ðə ˈʃɔːrtər jʊər ˈsliːp ðə ˈʃɔːrtər jʊər ˈlaɪf/",
      "properNouns": [],
      "keywords": [
        "simple",
        "truth",
        "shorter",
        "sleep"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 12,
      "wordTimings": [
        {
          "word": "There's",
          "start": 713.41,
          "end": 713.949
        },
        {
          "word": "a",
          "start": 713.949,
          "end": 714.057
        },
        {
          "word": "simple",
          "start": 714.057,
          "end": 714.595
        },
        {
          "word": "truth:",
          "start": 714.595,
          "end": 715.152
        },
        {
          "word": "the",
          "start": 715.152,
          "end": 715.422
        },
        {
          "word": "shorter",
          "start": 715.422,
          "end": 716.05
        },
        {
          "word": "your",
          "start": 716.05,
          "end": 716.409
        },
        {
          "word": "sleep,",
          "start": 716.409,
          "end": 716.966
        },
        {
          "word": "the",
          "start": 716.966,
          "end": 717.235
        },
        {
          "word": "shorter",
          "start": 717.235,
          "end": 717.864
        },
        {
          "word": "your",
          "start": 717.864,
          "end": 718.223
        },
        {
          "word": "life.",
          "start": 718.223,
          "end": 718.78
        }
      ]
    },
    {
      "orderIndex": 84,
      "startTime": 718.87,
      "endTime": 722.41,
      "text": "Short sleep predicts all-cause mortality.",
      "translationVi": "Ngủ ngắn báo hiệu nguyên nhân chết chóc.",
      "ipaUs": "/ˈʃɔːrt ˈsliːp ˈprɪdɪkts ɔːl ˈkɑːz ˈmɔːrtæləti/",
      "properNouns": [],
      "keywords": [
        "short",
        "sleep",
        "predicts",
        "all-cause"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 5,
      "wordTimings": [
        {
          "word": "Short",
          "start": 718.87,
          "end": 719.346
        },
        {
          "word": "sleep",
          "start": 719.346,
          "end": 719.822
        },
        {
          "word": "predicts",
          "start": 719.822,
          "end": 720.583
        },
        {
          "word": "all-cause",
          "start": 720.583,
          "end": 721.344
        },
        {
          "word": "mortality.",
          "start": 721.344,
          "end": 722.41
        }
      ]
    },
    {
      "orderIndex": 85,
      "startTime": 724.95,
      "endTime": 743.41,
      "text": "And if increasing your risk for the development of cancer or even Alzheimer's disease were not sufficiently disquieting, we have since discovered that a lack of sleep will even erode the very fabric of biological life itself,",
      "translationVi": "Và nếu việc tăng rủi ro trong việc phát triển ung thư hoặc thậm chí bệnh Mất Trí Nhớ không đủ yên tâm chúng tôi còn phát hiện ra việc thiếu ngủ thậm chí còn tàn phá chính những sợi dây sinh học của sự sống,.",
      "ipaUs": "/ænd ɪf ˈɪnkriːsɪŋ jʊər ˈrɪsk fɔːr ðə ˈdɪveləpmənt əv ˈkænsər ɔːr ˈiːvɪn ˈɑːltshaɪmərz ˈdɪziːz wɜːr nɑːt ˈsəfɪʃəntli ˈdɪskwaɪətɪŋ wiː hæv ˈsɪns ˈdɪskʌvərd ðæt ə ˈlæk əv ˈsliːp wɪl ˈiːvɪn ˈɪroʊd ðə ˈveri ˈfæbrɪk əv ˈbaɪəlɑːdʒɪkəl ˈlaɪf ˈɪtself/",
      "properNouns": [
        "Alzheimer's"
      ],
      "keywords": [
        "increasing",
        "risk",
        "development",
        "cancer"
      ],
      "explanationAi": "Sự thiếu hụt giấc ngủ sóng chậm liên quan trực tiếp đến tốc độ tích tụ độc tố protein beta-amyloid, nguyên nhân cốt lõi dẫn đến bệnh suy giảm trí nhớ Alzheimer.",
      "tokenCount": 37,
      "wordTimings": [
        {
          "word": "And",
          "start": 724.95,
          "end": 725.244
        },
        {
          "word": "if",
          "start": 725.244,
          "end": 725.439
        },
        {
          "word": "increasing",
          "start": 725.439,
          "end": 726.418
        },
        {
          "word": "your",
          "start": 726.418,
          "end": 726.81
        },
        {
          "word": "risk",
          "start": 726.81,
          "end": 727.201
        },
        {
          "word": "for",
          "start": 727.201,
          "end": 727.495
        },
        {
          "word": "the",
          "start": 727.495,
          "end": 727.788
        },
        {
          "word": "development",
          "start": 727.788,
          "end": 728.865
        },
        {
          "word": "of",
          "start": 728.865,
          "end": 729.061
        },
        {
          "word": "cancer",
          "start": 729.061,
          "end": 729.648
        },
        {
          "word": "or",
          "start": 729.648,
          "end": 729.844
        },
        {
          "word": "even",
          "start": 729.844,
          "end": 730.235
        },
        {
          "word": "Alzheimer's",
          "start": 730.235,
          "end": 731.214
        },
        {
          "word": "disease",
          "start": 731.214,
          "end": 731.899
        },
        {
          "word": "were",
          "start": 731.899,
          "end": 732.291
        },
        {
          "word": "not",
          "start": 732.291,
          "end": 732.585
        },
        {
          "word": "sufficiently",
          "start": 732.585,
          "end": 733.759
        },
        {
          "word": "disquieting,",
          "start": 733.759,
          "end": 734.953
        },
        {
          "word": "we",
          "start": 734.953,
          "end": 735.149
        },
        {
          "word": "have",
          "start": 735.149,
          "end": 735.541
        },
        {
          "word": "since",
          "start": 735.541,
          "end": 736.03
        },
        {
          "word": "discovered",
          "start": 736.03,
          "end": 737.009
        },
        {
          "word": "that",
          "start": 737.009,
          "end": 737.4
        },
        {
          "word": "a",
          "start": 737.4,
          "end": 737.518
        },
        {
          "word": "lack",
          "start": 737.518,
          "end": 737.909
        },
        {
          "word": "of",
          "start": 737.909,
          "end": 738.105
        },
        {
          "word": "sleep",
          "start": 738.105,
          "end": 738.594
        },
        {
          "word": "will",
          "start": 738.594,
          "end": 738.986
        },
        {
          "word": "even",
          "start": 738.986,
          "end": 739.377
        },
        {
          "word": "erode",
          "start": 739.377,
          "end": 739.867
        },
        {
          "word": "the",
          "start": 739.867,
          "end": 740.16
        },
        {
          "word": "very",
          "start": 740.16,
          "end": 740.552
        },
        {
          "word": "fabric",
          "start": 740.552,
          "end": 741.139
        },
        {
          "word": "of",
          "start": 741.139,
          "end": 741.335
        },
        {
          "word": "biological",
          "start": 741.335,
          "end": 742.314
        },
        {
          "word": "life",
          "start": 742.314,
          "end": 742.705
        },
        {
          "word": "itself,",
          "start": 742.705,
          "end": 743.41
        }
      ]
    },
    {
      "orderIndex": 86,
      "startTime": 744.66,
      "endTime": 757.32,
      "text": "your DNA genetic code. So here in this study, they took a group of healthy adults and they limited them to six hours of sleep a night for one week,",
      "translationVi": "Mã gen của bạn. Trong một nghiên cứu, họ chọn ra một nhóm người khoẻ mạnh và giới hạn họ ngủ sáu tiếng một đêm trong vòng một tuần,.",
      "ipaUs": "/jʊər ˈdiːeneɪ ˈdʒənetɪk ˈkoʊd soʊ ˈhiːr ɪn ðɪs ˈstʌdi ðeɪ ˈtʊk ə ˈɡruːp əv ˈhelθi ˈədʌlts ænd ðeɪ ˈlɪmətəd ðem tuː ˈsɪks ˈaʊərz əv ˈsliːp ə ˈnaɪt fɔːr wʌn ˈwiːk/",
      "properNouns": [],
      "keywords": [
        "genetic",
        "code",
        "here",
        "study"
      ],
      "explanationAi": "Thiếu ngủ làm xáo trộn biểu hiện của 711 gen di truyền, kích hoạt các gen thúc đẩy viêm mãn tính, stress và u bướu, đồng thời dập tắt các gen miễn dịch.",
      "tokenCount": 30,
      "wordTimings": [
        {
          "word": "your",
          "start": 744.66,
          "end": 745.082
        },
        {
          "word": "DNA",
          "start": 745.082,
          "end": 745.399
        },
        {
          "word": "genetic",
          "start": 745.399,
          "end": 746.137
        },
        {
          "word": "code.",
          "start": 746.137,
          "end": 746.791
        },
        {
          "word": "So",
          "start": 746.791,
          "end": 747.002
        },
        {
          "word": "here",
          "start": 747.002,
          "end": 747.424
        },
        {
          "word": "in",
          "start": 747.424,
          "end": 747.635
        },
        {
          "word": "this",
          "start": 747.635,
          "end": 748.057
        },
        {
          "word": "study,",
          "start": 748.057,
          "end": 748.711
        },
        {
          "word": "they",
          "start": 748.711,
          "end": 749.133
        },
        {
          "word": "took",
          "start": 749.133,
          "end": 749.555
        },
        {
          "word": "a",
          "start": 749.555,
          "end": 749.682
        },
        {
          "word": "group",
          "start": 749.682,
          "end": 750.209
        },
        {
          "word": "of",
          "start": 750.209,
          "end": 750.42
        },
        {
          "word": "healthy",
          "start": 750.42,
          "end": 751.159
        },
        {
          "word": "adults",
          "start": 751.159,
          "end": 751.792
        },
        {
          "word": "and",
          "start": 751.792,
          "end": 752.108
        },
        {
          "word": "they",
          "start": 752.108,
          "end": 752.53
        },
        {
          "word": "limited",
          "start": 752.53,
          "end": 753.269
        },
        {
          "word": "them",
          "start": 753.269,
          "end": 753.691
        },
        {
          "word": "to",
          "start": 753.691,
          "end": 753.902
        },
        {
          "word": "six",
          "start": 753.902,
          "end": 754.218
        },
        {
          "word": "hours",
          "start": 754.218,
          "end": 754.746
        },
        {
          "word": "of",
          "start": 754.746,
          "end": 754.957
        },
        {
          "word": "sleep",
          "start": 754.957,
          "end": 755.484
        },
        {
          "word": "a",
          "start": 755.484,
          "end": 755.611
        },
        {
          "word": "night",
          "start": 755.611,
          "end": 756.138
        },
        {
          "word": "for",
          "start": 756.138,
          "end": 756.455
        },
        {
          "word": "one",
          "start": 756.455,
          "end": 756.771
        },
        {
          "word": "week,",
          "start": 756.771,
          "end": 757.32
        }
      ]
    },
    {
      "orderIndex": 87,
      "startTime": 757.41,
      "endTime": 766.29,
      "text": "and then they measured the change in their gene activity profile relative to when those same individuals were getting a full eight hours of sleep a night.",
      "translationVi": "Sau đó họ đo sự thay đổi hoạt động của các mã gen trong cơ thể so sánh với chính cá nhân đó khi họ ngủ đủ tám tiếng mỗi đêm.",
      "ipaUs": "/ænd ðen ðeɪ ˈmeʒərd ðə ˈtʃeɪndʒ ɪn ðer ˈdʒiːn ˈæktɪvəti ˈproʊfaɪl ˈrelətɪv tuː wen ˈðoʊz ˈseɪm ˈɪndəvɪdʒəwəlz wɜːr ˈɡetɪŋ ə ˈfʊl ˈeɪt ˈaʊərz əv ˈsliːp ə ˈnaɪt/",
      "properNouns": [],
      "keywords": [
        "measured",
        "change",
        "gene",
        "activity"
      ],
      "explanationAi": "Thiếu ngủ làm xáo trộn biểu hiện của 711 gen di truyền, kích hoạt các gen thúc đẩy viêm mãn tính, stress và u bướu, đồng thời dập tắt các gen miễn dịch.",
      "tokenCount": 27,
      "wordTimings": [
        {
          "word": "and",
          "start": 757.41,
          "end": 757.616
        },
        {
          "word": "then",
          "start": 757.616,
          "end": 757.89
        },
        {
          "word": "they",
          "start": 757.89,
          "end": 758.164
        },
        {
          "word": "measured",
          "start": 758.164,
          "end": 758.712
        },
        {
          "word": "the",
          "start": 758.712,
          "end": 758.917
        },
        {
          "word": "change",
          "start": 758.917,
          "end": 759.329
        },
        {
          "word": "in",
          "start": 759.329,
          "end": 759.466
        },
        {
          "word": "their",
          "start": 759.466,
          "end": 759.808
        },
        {
          "word": "gene",
          "start": 759.808,
          "end": 760.082
        },
        {
          "word": "activity",
          "start": 760.082,
          "end": 760.63
        },
        {
          "word": "profile",
          "start": 760.63,
          "end": 761.11
        },
        {
          "word": "relative",
          "start": 761.11,
          "end": 761.658
        },
        {
          "word": "to",
          "start": 761.658,
          "end": 761.795
        },
        {
          "word": "when",
          "start": 761.795,
          "end": 762.069
        },
        {
          "word": "those",
          "start": 762.069,
          "end": 762.412
        },
        {
          "word": "same",
          "start": 762.412,
          "end": 762.686
        },
        {
          "word": "individuals",
          "start": 762.686,
          "end": 763.44
        },
        {
          "word": "were",
          "start": 763.44,
          "end": 763.714
        },
        {
          "word": "getting",
          "start": 763.714,
          "end": 764.193
        },
        {
          "word": "a",
          "start": 764.193,
          "end": 764.276
        },
        {
          "word": "full",
          "start": 764.276,
          "end": 764.55
        },
        {
          "word": "eight",
          "start": 764.55,
          "end": 764.892
        },
        {
          "word": "hours",
          "start": 764.892,
          "end": 765.235
        },
        {
          "word": "of",
          "start": 765.235,
          "end": 765.372
        },
        {
          "word": "sleep",
          "start": 765.372,
          "end": 765.714
        },
        {
          "word": "a",
          "start": 765.714,
          "end": 765.797
        },
        {
          "word": "night.",
          "start": 765.797,
          "end": 766.29
        }
      ]
    },
    {
      "orderIndex": 88,
      "startTime": 767.45,
      "endTime": 769.25,
      "text": "And there were two critical findings.",
      "translationVi": "Và có hai phát hiện quan trọng.",
      "ipaUs": "/ænd ðer wɜːr tuː ˈkrɪtɪkəl ˈfaɪndɪŋz/",
      "properNouns": [],
      "keywords": [
        "critical",
        "findings"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 6,
      "wordTimings": [
        {
          "word": "And",
          "start": 767.45,
          "end": 767.613
        },
        {
          "word": "there",
          "start": 767.613,
          "end": 767.884
        },
        {
          "word": "were",
          "start": 767.884,
          "end": 768.101
        },
        {
          "word": "two",
          "start": 768.101,
          "end": 768.263
        },
        {
          "word": "critical",
          "start": 768.263,
          "end": 768.697
        },
        {
          "word": "findings.",
          "start": 768.697,
          "end": 769.25
        }
      ]
    },
    {
      "orderIndex": 89,
      "startTime": 770.2,
      "endTime": 779.08,
      "text": "First, a sizable and significant 711 genes were distorted in their activity, caused by a lack of sleep.",
      "translationVi": "Đầu tiên, một số lượng lớn gồm 711 mã gen quan trọng bị tác động tới hoạt động vì thiếu ngủ.",
      "ipaUs": "/fɜːrst ə ˈsaɪzəbəl ænd ˈsəɡnɪfɪkənt ˈdʒiːnz wɜːr ˈdɪstɔːrtəd ɪn ðer ˈæktɪvəti ˈkɑːzd baɪ ə ˈlæk əv ˈsliːp/",
      "properNouns": [],
      "keywords": [
        "first",
        "sizable",
        "significant",
        "genes"
      ],
      "explanationAi": "Thiếu ngủ làm xáo trộn biểu hiện của 711 gen di truyền, kích hoạt các gen thúc đẩy viêm mãn tính, stress và u bướu, đồng thời dập tắt các gen miễn dịch.",
      "tokenCount": 18,
      "wordTimings": [
        {
          "word": "First,",
          "start": 770.2,
          "end": 770.826
        },
        {
          "word": "a",
          "start": 770.826,
          "end": 770.947
        },
        {
          "word": "sizable",
          "start": 770.947,
          "end": 771.653
        },
        {
          "word": "and",
          "start": 771.653,
          "end": 771.956
        },
        {
          "word": "significant",
          "start": 771.956,
          "end": 773.066
        },
        {
          "word": "711",
          "start": 773.066,
          "end": 773.369
        },
        {
          "word": "genes",
          "start": 773.369,
          "end": 773.873
        },
        {
          "word": "were",
          "start": 773.873,
          "end": 774.277
        },
        {
          "word": "distorted",
          "start": 774.277,
          "end": 775.185
        },
        {
          "word": "in",
          "start": 775.185,
          "end": 775.387
        },
        {
          "word": "their",
          "start": 775.387,
          "end": 775.891
        },
        {
          "word": "activity,",
          "start": 775.891,
          "end": 776.82
        },
        {
          "word": "caused",
          "start": 776.82,
          "end": 777.425
        },
        {
          "word": "by",
          "start": 777.425,
          "end": 777.627
        },
        {
          "word": "a",
          "start": 777.627,
          "end": 777.748
        },
        {
          "word": "lack",
          "start": 777.748,
          "end": 778.152
        },
        {
          "word": "of",
          "start": 778.152,
          "end": 778.353
        },
        {
          "word": "sleep.",
          "start": 778.353,
          "end": 779.08
        }
      ]
    },
    {
      "orderIndex": 90,
      "startTime": 779.91,
      "endTime": 785.5,
      "text": "The second result was that about half of those genes were actually increased in their activity.",
      "translationVi": "Phát hiện thứ hai là trong phân nửa số gen này thực tế hoạt động của nó tăng lên.",
      "ipaUs": "/ðə ˈsekənd ˈrɪzʌlt wʌz ðæt əˈbaʊt ˈhæf əv ˈðoʊz ˈdʒiːnz wɜːr ˈæktʃuːəli ˈɪnkriːst ɪn ðer ˈæktɪvəti/",
      "properNouns": [],
      "keywords": [
        "second",
        "result",
        "half",
        "those"
      ],
      "explanationAi": "Thiếu ngủ làm xáo trộn biểu hiện của 711 gen di truyền, kích hoạt các gen thúc đẩy viêm mãn tính, stress và u bướu, đồng thời dập tắt các gen miễn dịch.",
      "tokenCount": 16,
      "wordTimings": [
        {
          "word": "The",
          "start": 779.91,
          "end": 780.117
        },
        {
          "word": "second",
          "start": 780.117,
          "end": 780.53
        },
        {
          "word": "result",
          "start": 780.53,
          "end": 780.943
        },
        {
          "word": "was",
          "start": 780.943,
          "end": 781.149
        },
        {
          "word": "that",
          "start": 781.149,
          "end": 781.425
        },
        {
          "word": "about",
          "start": 781.425,
          "end": 781.769
        },
        {
          "word": "half",
          "start": 781.769,
          "end": 782.044
        },
        {
          "word": "of",
          "start": 782.044,
          "end": 782.182
        },
        {
          "word": "those",
          "start": 782.182,
          "end": 782.526
        },
        {
          "word": "genes",
          "start": 782.526,
          "end": 782.87
        },
        {
          "word": "were",
          "start": 782.87,
          "end": 783.146
        },
        {
          "word": "actually",
          "start": 783.146,
          "end": 783.696
        },
        {
          "word": "increased",
          "start": 783.696,
          "end": 784.316
        },
        {
          "word": "in",
          "start": 784.316,
          "end": 784.454
        },
        {
          "word": "their",
          "start": 784.454,
          "end": 784.798
        },
        {
          "word": "activity.",
          "start": 784.798,
          "end": 785.5
        }
      ]
    },
    {
      "orderIndex": 91,
      "startTime": 785.83,
      "endTime": 798.12,
      "text": "The other half were decreased. Now those genes that were switched off by a lack of sleep were genes associated with your immune system, so once again, you can see that immune deficiency.",
      "translationVi": "Nửa còn lại bị giảm đi. Những mã gen này bị ngừng hoạt động vì thiếu ngủ là mã gen liên quan đến hệ miễn dịch, một lần nữa, bạn có thể thấy hệ miễn dịch bị suy giảm.",
      "ipaUs": "/ðə ˈʌðər ˈhæf wɜːr ˈdɪkriːst naʊ ˈðoʊz ˈdʒiːnz ðæt wɜːr ˈswɪtʃt ˈɔːf baɪ ə ˈlæk əv ˈsliːp wɜːr ˈdʒiːnz ˈəsoʊsieɪtɪd wɪð jʊər ˈɪmjuːn ˈsɪstəm soʊ ˈwʌns ˈəɡen juː kæn siː ðæt ˈɪmjuːn dɪˈfɪʃənsi/",
      "properNouns": [],
      "keywords": [
        "half",
        "decreased",
        "those",
        "genes"
      ],
      "explanationAi": "Tế bào tiêu diệt tự nhiên (Natural Killer Cells) là sát thủ miễn dịch tinh nhuệ; chỉ một đêm ngủ 4 tiếng đã triệt tiêu tới 70% hoạt lực bảo vệ cơ thể khỏi ung thư.",
      "tokenCount": 33,
      "wordTimings": [
        {
          "word": "The",
          "start": 785.83,
          "end": 786.065
        },
        {
          "word": "other",
          "start": 786.065,
          "end": 786.456
        },
        {
          "word": "half",
          "start": 786.456,
          "end": 786.769
        },
        {
          "word": "were",
          "start": 786.769,
          "end": 787.082
        },
        {
          "word": "decreased.",
          "start": 787.082,
          "end": 787.959
        },
        {
          "word": "Now",
          "start": 787.959,
          "end": 788.194
        },
        {
          "word": "those",
          "start": 788.194,
          "end": 788.585
        },
        {
          "word": "genes",
          "start": 788.585,
          "end": 788.977
        },
        {
          "word": "that",
          "start": 788.977,
          "end": 789.29
        },
        {
          "word": "were",
          "start": 789.29,
          "end": 789.603
        },
        {
          "word": "switched",
          "start": 789.603,
          "end": 790.229
        },
        {
          "word": "off",
          "start": 790.229,
          "end": 790.464
        },
        {
          "word": "by",
          "start": 790.464,
          "end": 790.621
        },
        {
          "word": "a",
          "start": 790.621,
          "end": 790.715
        },
        {
          "word": "lack",
          "start": 790.715,
          "end": 791.028
        },
        {
          "word": "of",
          "start": 791.028,
          "end": 791.184
        },
        {
          "word": "sleep",
          "start": 791.184,
          "end": 791.576
        },
        {
          "word": "were",
          "start": 791.576,
          "end": 791.889
        },
        {
          "word": "genes",
          "start": 791.889,
          "end": 792.28
        },
        {
          "word": "associated",
          "start": 792.28,
          "end": 793.063
        },
        {
          "word": "with",
          "start": 793.063,
          "end": 793.376
        },
        {
          "word": "your",
          "start": 793.376,
          "end": 793.689
        },
        {
          "word": "immune",
          "start": 793.689,
          "end": 794.159
        },
        {
          "word": "system,",
          "start": 794.159,
          "end": 794.723
        },
        {
          "word": "so",
          "start": 794.723,
          "end": 794.879
        },
        {
          "word": "once",
          "start": 794.879,
          "end": 795.192
        },
        {
          "word": "again,",
          "start": 795.192,
          "end": 795.678
        },
        {
          "word": "you",
          "start": 795.678,
          "end": 795.912
        },
        {
          "word": "can",
          "start": 795.912,
          "end": 796.147
        },
        {
          "word": "see",
          "start": 796.147,
          "end": 796.382
        },
        {
          "word": "that",
          "start": 796.382,
          "end": 796.695
        },
        {
          "word": "immune",
          "start": 796.695,
          "end": 797.165
        },
        {
          "word": "deficiency.",
          "start": 797.165,
          "end": 798.12
        }
      ]
    },
    {
      "orderIndex": 92,
      "startTime": 799.33,
      "endTime": 813.86,
      "text": "In contrast, those genes that were actually upregulated or increased by way of a lack of sleep, were genes associated with the promotion of tumors, genes associated with long-term chronic inflammation within the body,",
      "translationVi": "Ngược lại, những mã gen bị hoạt động mạnh hơn hoặc tăng lên do thiếu ngủ, là những mã gen liên quan đến việc tạo ra các khối u, mã gen liên quan đến những bệnh lâu dài trong cơ thể bạn,.",
      "ipaUs": "/ɪn ˈkɑːntræst ˈðoʊz ˈdʒiːnz ðæt wɜːr ˈæktʃuːəli upregulated ɔːr ˈɪnkriːst baɪ weɪ əv ə ˈlæk əv ˈsliːp wɜːr ˈdʒiːnz ˈəsoʊsieɪtɪd wɪð ðə ˈprəmoʊʃən əv ˈtuːmərz ˈdʒiːnz ˈəsoʊsieɪtɪd wɪð ˈlɔːŋtɜːrm ˈkrɑːnɪk ˈɪnfləmeɪʃən ˈwɪðɪn ðə ˈbɑːdi/",
      "properNouns": [],
      "keywords": [
        "contrast",
        "those",
        "genes",
        "actually"
      ],
      "explanationAi": "Thiếu ngủ làm xáo trộn biểu hiện của 711 gen di truyền, kích hoạt các gen thúc đẩy viêm mãn tính, stress và u bướu, đồng thời dập tắt các gen miễn dịch.",
      "tokenCount": 34,
      "wordTimings": [
        {
          "word": "In",
          "start": 799.33,
          "end": 799.488
        },
        {
          "word": "contrast,",
          "start": 799.488,
          "end": 800.214
        },
        {
          "word": "those",
          "start": 800.214,
          "end": 800.609
        },
        {
          "word": "genes",
          "start": 800.609,
          "end": 801.004
        },
        {
          "word": "that",
          "start": 801.004,
          "end": 801.32
        },
        {
          "word": "were",
          "start": 801.32,
          "end": 801.636
        },
        {
          "word": "actually",
          "start": 801.636,
          "end": 802.268
        },
        {
          "word": "upregulated",
          "start": 802.268,
          "end": 803.136
        },
        {
          "word": "or",
          "start": 803.136,
          "end": 803.294
        },
        {
          "word": "increased",
          "start": 803.294,
          "end": 804.005
        },
        {
          "word": "by",
          "start": 804.005,
          "end": 804.163
        },
        {
          "word": "way",
          "start": 804.163,
          "end": 804.4
        },
        {
          "word": "of",
          "start": 804.4,
          "end": 804.558
        },
        {
          "word": "a",
          "start": 804.558,
          "end": 804.652
        },
        {
          "word": "lack",
          "start": 804.652,
          "end": 804.968
        },
        {
          "word": "of",
          "start": 804.968,
          "end": 805.126
        },
        {
          "word": "sleep,",
          "start": 805.126,
          "end": 805.616
        },
        {
          "word": "were",
          "start": 805.616,
          "end": 805.932
        },
        {
          "word": "genes",
          "start": 805.932,
          "end": 806.327
        },
        {
          "word": "associated",
          "start": 806.327,
          "end": 807.116
        },
        {
          "word": "with",
          "start": 807.116,
          "end": 807.432
        },
        {
          "word": "the",
          "start": 807.432,
          "end": 807.669
        },
        {
          "word": "promotion",
          "start": 807.669,
          "end": 808.38
        },
        {
          "word": "of",
          "start": 808.38,
          "end": 808.538
        },
        {
          "word": "tumors,",
          "start": 808.538,
          "end": 809.106
        },
        {
          "word": "genes",
          "start": 809.106,
          "end": 809.501
        },
        {
          "word": "associated",
          "start": 809.501,
          "end": 810.291
        },
        {
          "word": "with",
          "start": 810.291,
          "end": 810.607
        },
        {
          "word": "long-term",
          "start": 810.607,
          "end": 811.238
        },
        {
          "word": "chronic",
          "start": 811.238,
          "end": 811.791
        },
        {
          "word": "inflammation",
          "start": 811.791,
          "end": 812.739
        },
        {
          "word": "within",
          "start": 812.739,
          "end": 813.212
        },
        {
          "word": "the",
          "start": 813.212,
          "end": 813.449
        },
        {
          "word": "body,",
          "start": 813.449,
          "end": 813.86
        }
      ]
    },
    {
      "orderIndex": 93,
      "startTime": 813.95,
      "endTime": 819.79,
      "text": "and genes associated with stress, and, as a consequence, cardiovascular disease.",
      "translationVi": "Và mã gen gắn liền với căng thẳng, và một hệ quả là bệnh tim mạch.",
      "ipaUs": "/ænd ˈdʒiːnz ˈəsoʊsieɪtɪd wɪð ˈstres ænd æz ə ˈkɑːnsəkwəns ˌkɑːrdioʊˈvæskjələr ˈdɪziːz/",
      "properNouns": [],
      "keywords": [
        "genes",
        "associated",
        "stress",
        "consequence"
      ],
      "explanationAi": "Thiếu ngủ làm xáo trộn biểu hiện của 711 gen di truyền, kích hoạt các gen thúc đẩy viêm mãn tính, stress và u bướu, đồng thời dập tắt các gen miễn dịch.",
      "tokenCount": 11,
      "wordTimings": [
        {
          "word": "and",
          "start": 813.95,
          "end": 814.193
        },
        {
          "word": "genes",
          "start": 814.193,
          "end": 814.599
        },
        {
          "word": "associated",
          "start": 814.599,
          "end": 815.41
        },
        {
          "word": "with",
          "start": 815.41,
          "end": 815.734
        },
        {
          "word": "stress,",
          "start": 815.734,
          "end": 816.318
        },
        {
          "word": "and,",
          "start": 816.318,
          "end": 816.659
        },
        {
          "word": "as",
          "start": 816.659,
          "end": 816.821
        },
        {
          "word": "a",
          "start": 816.821,
          "end": 816.919
        },
        {
          "word": "consequence,",
          "start": 816.919,
          "end": 817.908
        },
        {
          "word": "cardiovascular",
          "start": 817.908,
          "end": 819.044
        },
        {
          "word": "disease.",
          "start": 819.044,
          "end": 819.79
        }
      ]
    },
    {
      "orderIndex": 94,
      "startTime": 821.16,
      "endTime": 829.95,
      "text": "There is simply no aspect of your wellness that can retreat at the sign of sleep deprivation and get away unscathed.",
      "translationVi": "Đơn giản là không có khía cạnh sức khoẻ nào của bạn có thể tránh xa việc thiếu ngủ và không bị tác động gì.",
      "ipaUs": "/ðer ɪz ˈsɪmpli noʊ ˈæspekt əv jʊər ˈwelnəs ðæt kæn ˈritriːt æt ðə ˈsaɪn əv ˈsliːp ˈdeprəveɪʃən ænd ɡet ˈəweɪ ˈənskeɪðd/",
      "properNouns": [],
      "keywords": [
        "simply",
        "aspect",
        "wellness",
        "retreat"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 21,
      "wordTimings": [
        {
          "word": "There",
          "start": 821.16,
          "end": 821.612
        },
        {
          "word": "is",
          "start": 821.612,
          "end": 821.793
        },
        {
          "word": "simply",
          "start": 821.793,
          "end": 822.336
        },
        {
          "word": "no",
          "start": 822.336,
          "end": 822.516
        },
        {
          "word": "aspect",
          "start": 822.516,
          "end": 823.059
        },
        {
          "word": "of",
          "start": 823.059,
          "end": 823.24
        },
        {
          "word": "your",
          "start": 823.24,
          "end": 823.602
        },
        {
          "word": "wellness",
          "start": 823.602,
          "end": 824.325
        },
        {
          "word": "that",
          "start": 824.325,
          "end": 824.687
        },
        {
          "word": "can",
          "start": 824.687,
          "end": 824.958
        },
        {
          "word": "retreat",
          "start": 824.958,
          "end": 825.591
        },
        {
          "word": "at",
          "start": 825.591,
          "end": 825.772
        },
        {
          "word": "the",
          "start": 825.772,
          "end": 826.043
        },
        {
          "word": "sign",
          "start": 826.043,
          "end": 826.405
        },
        {
          "word": "of",
          "start": 826.405,
          "end": 826.586
        },
        {
          "word": "sleep",
          "start": 826.586,
          "end": 827.038
        },
        {
          "word": "deprivation",
          "start": 827.038,
          "end": 828.033
        },
        {
          "word": "and",
          "start": 828.033,
          "end": 828.304
        },
        {
          "word": "get",
          "start": 828.304,
          "end": 828.575
        },
        {
          "word": "away",
          "start": 828.575,
          "end": 828.937
        },
        {
          "word": "unscathed.",
          "start": 828.937,
          "end": 829.95
        }
      ]
    },
    {
      "orderIndex": 95,
      "startTime": 830.91,
      "endTime": 833.86,
      "text": "It's rather like a broken water pipe in your home.",
      "translationVi": "Nó như là một ống nước bị hỏng trong nhà bạn.",
      "ipaUs": "/ˈɪts ˈræðər laɪk ə ˈbroʊkən ˈwɔːtər ˈpaɪp ɪn jʊər ˈhoʊm/",
      "properNouns": [],
      "keywords": [
        "rather",
        "like",
        "broken",
        "water"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 10,
      "wordTimings": [
        {
          "word": "It's",
          "start": 830.91,
          "end": 831.124
        },
        {
          "word": "rather",
          "start": 831.124,
          "end": 831.551
        },
        {
          "word": "like",
          "start": 831.551,
          "end": 831.836
        },
        {
          "word": "a",
          "start": 831.836,
          "end": 831.922
        },
        {
          "word": "broken",
          "start": 831.922,
          "end": 832.349
        },
        {
          "word": "water",
          "start": 832.349,
          "end": 832.706
        },
        {
          "word": "pipe",
          "start": 832.706,
          "end": 832.991
        },
        {
          "word": "in",
          "start": 832.991,
          "end": 833.133
        },
        {
          "word": "your",
          "start": 833.133,
          "end": 833.418
        },
        {
          "word": "home.",
          "start": 833.418,
          "end": 833.86
        }
      ]
    },
    {
      "orderIndex": 96,
      "startTime": 833.95,
      "endTime": 846.79,
      "text": "Sleep loss will leak down into every nook and cranny of your physiology, even tampering with the very DNA nucleic alphabet that spells out your daily health narrative.",
      "translationVi": "Thiếu ngủ sẽ rò rì vào những ngóc ngách trong cơ thể của bạn, thậm chí làm xáo trộn cả mã gen liên quan đến sức khoẻ hàng ngày của bạn.",
      "ipaUs": "/ˈsliːp ˈlɔːs wɪl ˈliːk daʊn ˈɪntuː ˈevəri ˈnʊk ænd ˈkræni əv jʊər ˈfɪziɑːlədʒi ˈiːvɪn ˈtæmpərɪŋ wɪð ðə ˈveri ˈdiːeneɪ ˈnukleɪɪk ˈælfəbet ðæt ˈspelz aʊt jʊər ˈdeɪli ˈhelθ ˈnærətɪv/",
      "properNouns": [],
      "keywords": [
        "sleep",
        "loss",
        "leak",
        "down"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 28,
      "wordTimings": [
        {
          "word": "Sleep",
          "start": 833.95,
          "end": 834.404
        },
        {
          "word": "loss",
          "start": 834.404,
          "end": 834.767
        },
        {
          "word": "will",
          "start": 834.767,
          "end": 835.13
        },
        {
          "word": "leak",
          "start": 835.13,
          "end": 835.494
        },
        {
          "word": "down",
          "start": 835.494,
          "end": 835.857
        },
        {
          "word": "into",
          "start": 835.857,
          "end": 836.22
        },
        {
          "word": "every",
          "start": 836.22,
          "end": 836.674
        },
        {
          "word": "nook",
          "start": 836.674,
          "end": 837.037
        },
        {
          "word": "and",
          "start": 837.037,
          "end": 837.31
        },
        {
          "word": "cranny",
          "start": 837.31,
          "end": 837.855
        },
        {
          "word": "of",
          "start": 837.855,
          "end": 838.036
        },
        {
          "word": "your",
          "start": 838.036,
          "end": 838.4
        },
        {
          "word": "physiology,",
          "start": 838.4,
          "end": 839.417
        },
        {
          "word": "even",
          "start": 839.417,
          "end": 839.78
        },
        {
          "word": "tampering",
          "start": 839.78,
          "end": 840.597
        },
        {
          "word": "with",
          "start": 840.597,
          "end": 840.96
        },
        {
          "word": "the",
          "start": 840.96,
          "end": 841.233
        },
        {
          "word": "very",
          "start": 841.233,
          "end": 841.596
        },
        {
          "word": "DNA",
          "start": 841.596,
          "end": 841.868
        },
        {
          "word": "nucleic",
          "start": 841.868,
          "end": 842.504
        },
        {
          "word": "alphabet",
          "start": 842.504,
          "end": 843.23
        },
        {
          "word": "that",
          "start": 843.23,
          "end": 843.594
        },
        {
          "word": "spells",
          "start": 843.594,
          "end": 844.138
        },
        {
          "word": "out",
          "start": 844.138,
          "end": 844.411
        },
        {
          "word": "your",
          "start": 844.411,
          "end": 844.774
        },
        {
          "word": "daily",
          "start": 844.774,
          "end": 845.228
        },
        {
          "word": "health",
          "start": 845.228,
          "end": 845.773
        },
        {
          "word": "narrative.",
          "start": 845.773,
          "end": 846.79
        }
      ]
    },
    {
      "orderIndex": 97,
      "startTime": 849.87,
      "endTime": 855.03,
      "text": "And at this point, you may be thinking, \"Oh my goodness, how do I start to get better sleep?",
      "translationVi": "Và đến đây, bạn có thể nghĩ, \"Ôi chúa ơi, làm sao để mình bắu đầu ngủ tốt hơn?",
      "ipaUs": "/ænd æt ðɪs ˈpɔɪnt juː meɪ biː ˈθɪŋkɪŋ ˈoʊ maɪ ˈɡʊdnəs haʊ duː aɪ ˈstɑːrt tuː ɡet ˈbetər ˈsliːp/",
      "properNouns": [],
      "keywords": [
        "point",
        "thinking",
        "goodness",
        "start"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 19,
      "wordTimings": [
        {
          "word": "And",
          "start": 849.87,
          "end": 850.076
        },
        {
          "word": "at",
          "start": 850.076,
          "end": 850.214
        },
        {
          "word": "this",
          "start": 850.214,
          "end": 850.489
        },
        {
          "word": "point,",
          "start": 850.489,
          "end": 850.916
        },
        {
          "word": "you",
          "start": 850.916,
          "end": 851.122
        },
        {
          "word": "may",
          "start": 851.122,
          "end": 851.329
        },
        {
          "word": "be",
          "start": 851.329,
          "end": 851.466
        },
        {
          "word": "thinking,",
          "start": 851.466,
          "end": 852.099
        },
        {
          "word": "\"Oh",
          "start": 852.099,
          "end": 852.237
        },
        {
          "word": "my",
          "start": 852.237,
          "end": 852.374
        },
        {
          "word": "goodness,",
          "start": 852.374,
          "end": 853.007
        },
        {
          "word": "how",
          "start": 853.007,
          "end": 853.214
        },
        {
          "word": "do",
          "start": 853.214,
          "end": 853.351
        },
        {
          "word": "I",
          "start": 853.351,
          "end": 853.434
        },
        {
          "word": "start",
          "start": 853.434,
          "end": 853.778
        },
        {
          "word": "to",
          "start": 853.778,
          "end": 853.915
        },
        {
          "word": "get",
          "start": 853.915,
          "end": 854.122
        },
        {
          "word": "better",
          "start": 854.122,
          "end": 854.535
        },
        {
          "word": "sleep?",
          "start": 854.535,
          "end": 855.03
        }
      ]
    },
    {
      "orderIndex": 98,
      "startTime": 855.12,
      "endTime": 857.37,
      "text": "What are you tips for good sleep?\"",
      "translationVi": "Bạn có mẹo nào để ngủ ngon không?\".",
      "ipaUs": "/wʌt ɑːr juː ˈtɪps fɔːr ˈɡʊd ˈsliːp/",
      "properNouns": [],
      "keywords": [
        "tips",
        "good",
        "sleep"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 7,
      "wordTimings": [
        {
          "word": "What",
          "start": 855.12,
          "end": 855.466
        },
        {
          "word": "are",
          "start": 855.466,
          "end": 855.726
        },
        {
          "word": "you",
          "start": 855.726,
          "end": 855.985
        },
        {
          "word": "tips",
          "start": 855.985,
          "end": 856.332
        },
        {
          "word": "for",
          "start": 856.332,
          "end": 856.591
        },
        {
          "word": "good",
          "start": 856.591,
          "end": 856.937
        },
        {
          "word": "sleep?\"",
          "start": 856.937,
          "end": 857.37
        }
      ]
    },
    {
      "orderIndex": 99,
      "startTime": 858.08,
      "endTime": 872.33,
      "text": "Well, beyond avoiding the damaging and harmful impact of alcohol and caffeine on sleep, and if you're struggling with sleep at night, avoiding naps during the day, I have two pieces of advice for you.",
      "translationVi": "Ngoài việc tránh tác động xấu và gây hại của rượu và caffeine đến giấc ngủ, nếu bạn khó ngủ buổi tối, tránh ngủ trưa trong ngày, Tôi có hai lời khuyên cho bạn.",
      "ipaUs": "/ˈwel ˈbɪɑːnd ˈəvɔɪdɪŋ ðə ˈdæmɪdʒɪŋ ænd ˈhɑːrmfəl ˈɪmpækt əv ˈælkəhɑːl ænd ˈkæfiːn ɑːn ˈsliːp ænd ɪf ˈjʊr ˈstrʌɡəlɪŋ wɪð ˈsliːp æt ˈnaɪt ˈəvɔɪdɪŋ ˈnæps ˈdʊrɪŋ ðə deɪ aɪ hæv tuː ˈpiːsəz əv ˈædvaɪs fɔːr juː/",
      "properNouns": [],
      "keywords": [
        "well",
        "beyond",
        "avoiding",
        "damaging"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 35,
      "wordTimings": [
        {
          "word": "Well,",
          "start": 858.08,
          "end": 858.523
        },
        {
          "word": "beyond",
          "start": 858.523,
          "end": 859.035
        },
        {
          "word": "avoiding",
          "start": 859.035,
          "end": 859.716
        },
        {
          "word": "the",
          "start": 859.716,
          "end": 859.972
        },
        {
          "word": "damaging",
          "start": 859.972,
          "end": 860.654
        },
        {
          "word": "and",
          "start": 860.654,
          "end": 860.91
        },
        {
          "word": "harmful",
          "start": 860.91,
          "end": 861.506
        },
        {
          "word": "impact",
          "start": 861.506,
          "end": 862.018
        },
        {
          "word": "of",
          "start": 862.018,
          "end": 862.188
        },
        {
          "word": "alcohol",
          "start": 862.188,
          "end": 862.785
        },
        {
          "word": "and",
          "start": 862.785,
          "end": 863.04
        },
        {
          "word": "caffeine",
          "start": 863.04,
          "end": 863.722
        },
        {
          "word": "on",
          "start": 863.722,
          "end": 863.893
        },
        {
          "word": "sleep,",
          "start": 863.893,
          "end": 864.421
        },
        {
          "word": "and",
          "start": 864.421,
          "end": 864.677
        },
        {
          "word": "if",
          "start": 864.677,
          "end": 864.847
        },
        {
          "word": "you're",
          "start": 864.847,
          "end": 865.273
        },
        {
          "word": "struggling",
          "start": 865.273,
          "end": 866.125
        },
        {
          "word": "with",
          "start": 866.125,
          "end": 866.466
        },
        {
          "word": "sleep",
          "start": 866.466,
          "end": 866.893
        },
        {
          "word": "at",
          "start": 866.893,
          "end": 867.063
        },
        {
          "word": "night,",
          "start": 867.063,
          "end": 867.591
        },
        {
          "word": "avoiding",
          "start": 867.591,
          "end": 868.273
        },
        {
          "word": "naps",
          "start": 868.273,
          "end": 868.614
        },
        {
          "word": "during",
          "start": 868.614,
          "end": 869.125
        },
        {
          "word": "the",
          "start": 869.125,
          "end": 869.381
        },
        {
          "word": "day,",
          "start": 869.381,
          "end": 869.739
        },
        {
          "word": "I",
          "start": 869.739,
          "end": 869.841
        },
        {
          "word": "have",
          "start": 869.841,
          "end": 870.182
        },
        {
          "word": "two",
          "start": 870.182,
          "end": 870.438
        },
        {
          "word": "pieces",
          "start": 870.438,
          "end": 870.949
        },
        {
          "word": "of",
          "start": 870.949,
          "end": 871.12
        },
        {
          "word": "advice",
          "start": 871.12,
          "end": 871.631
        },
        {
          "word": "for",
          "start": 871.631,
          "end": 871.887
        },
        {
          "word": "you.",
          "start": 871.887,
          "end": 872.33
        }
      ]
    },
    {
      "orderIndex": 100,
      "startTime": 873.08,
      "endTime": 882.36,
      "text": "The first is regularity. Go to bed at the same time, wake up at the same time, no matter whether it's the weekday or the weekend.",
      "translationVi": "Điều đầu tiên là sự đều đặn. Đi ngủ vào một giờ nhất định, thức dậy vào một giờ nhất định, cho dù là ngày trong tuần hay cuối tuần.",
      "ipaUs": "/ðə fɜːrst ɪz ˈreɡjəlerəti ɡoʊ tuː ˈbed æt ðə ˈseɪm taɪm ˈweɪk ʌp æt ðə ˈseɪm taɪm noʊ ˈmætər ˈweðər ˈɪts ðə ˈwiːkdeɪ ɔːr ðə ˈwiːkend/",
      "properNouns": [],
      "keywords": [
        "first",
        "regularity",
        "same",
        "wake"
      ],
      "explanationAi": "Hai nguyên tắc vàng của vệ sinh giấc ngủ (Sleep Hygiene): duy trì giờ thức - ngủ cố định mỗi ngày và hạ nhiệt độ phòng ngủ xuống mức mát mẻ (khoảng 18°C).",
      "tokenCount": 26,
      "wordTimings": [
        {
          "word": "The",
          "start": 873.08,
          "end": 873.343
        },
        {
          "word": "first",
          "start": 873.343,
          "end": 873.782
        },
        {
          "word": "is",
          "start": 873.782,
          "end": 873.957
        },
        {
          "word": "regularity.",
          "start": 873.957,
          "end": 875.027
        },
        {
          "word": "Go",
          "start": 875.027,
          "end": 875.203
        },
        {
          "word": "to",
          "start": 875.203,
          "end": 875.378
        },
        {
          "word": "bed",
          "start": 875.378,
          "end": 875.641
        },
        {
          "word": "at",
          "start": 875.641,
          "end": 875.817
        },
        {
          "word": "the",
          "start": 875.817,
          "end": 876.08
        },
        {
          "word": "same",
          "start": 876.08,
          "end": 876.431
        },
        {
          "word": "time,",
          "start": 876.431,
          "end": 876.887
        },
        {
          "word": "wake",
          "start": 876.887,
          "end": 877.238
        },
        {
          "word": "up",
          "start": 877.238,
          "end": 877.413
        },
        {
          "word": "at",
          "start": 877.413,
          "end": 877.588
        },
        {
          "word": "the",
          "start": 877.588,
          "end": 877.852
        },
        {
          "word": "same",
          "start": 877.852,
          "end": 878.202
        },
        {
          "word": "time,",
          "start": 878.202,
          "end": 878.659
        },
        {
          "word": "no",
          "start": 878.659,
          "end": 878.834
        },
        {
          "word": "matter",
          "start": 878.834,
          "end": 879.36
        },
        {
          "word": "whether",
          "start": 879.36,
          "end": 879.974
        },
        {
          "word": "it's",
          "start": 879.974,
          "end": 880.237
        },
        {
          "word": "the",
          "start": 880.237,
          "end": 880.5
        },
        {
          "word": "weekday",
          "start": 880.5,
          "end": 881.114
        },
        {
          "word": "or",
          "start": 881.114,
          "end": 881.29
        },
        {
          "word": "the",
          "start": 881.29,
          "end": 881.553
        },
        {
          "word": "weekend.",
          "start": 881.553,
          "end": 882.36
        }
      ]
    },
    {
      "orderIndex": 101,
      "startTime": 882.45,
      "endTime": 890.5,
      "text": "Regularity is king, and it will anchor your sleep and improve the quantity and the quality of that sleep.",
      "translationVi": "Sự đều đặn là quan trọng nhất, và nó sẽ cố định giấc ngủ và cải thiện số lượng và chất lượng giấc ngủ.",
      "ipaUs": "/ˈreɡjəlerəti ɪz ˈkɪŋ ænd ɪt wɪl ˈæŋkər jʊər ˈsliːp ænd ˈɪmpruːv ðə ˈkwɑːntəti ænd ðə ˈkwɑːləti əv ðæt ˈsliːp/",
      "properNouns": [],
      "keywords": [
        "regularity",
        "king",
        "anchor",
        "sleep"
      ],
      "explanationAi": "Hai nguyên tắc vàng của vệ sinh giấc ngủ (Sleep Hygiene): duy trì giờ thức - ngủ cố định mỗi ngày và hạ nhiệt độ phòng ngủ xuống mức mát mẻ (khoảng 18°C).",
      "tokenCount": 19,
      "wordTimings": [
        {
          "word": "Regularity",
          "start": 882.45,
          "end": 883.361
        },
        {
          "word": "is",
          "start": 883.361,
          "end": 883.543
        },
        {
          "word": "king,",
          "start": 883.543,
          "end": 884.016
        },
        {
          "word": "and",
          "start": 884.016,
          "end": 884.289
        },
        {
          "word": "it",
          "start": 884.289,
          "end": 884.472
        },
        {
          "word": "will",
          "start": 884.472,
          "end": 884.836
        },
        {
          "word": "anchor",
          "start": 884.836,
          "end": 885.382
        },
        {
          "word": "your",
          "start": 885.382,
          "end": 885.746
        },
        {
          "word": "sleep",
          "start": 885.746,
          "end": 886.202
        },
        {
          "word": "and",
          "start": 886.202,
          "end": 886.475
        },
        {
          "word": "improve",
          "start": 886.475,
          "end": 887.112
        },
        {
          "word": "the",
          "start": 887.112,
          "end": 887.386
        },
        {
          "word": "quantity",
          "start": 887.386,
          "end": 888.114
        },
        {
          "word": "and",
          "start": 888.114,
          "end": 888.387
        },
        {
          "word": "the",
          "start": 888.387,
          "end": 888.661
        },
        {
          "word": "quality",
          "start": 888.661,
          "end": 889.298
        },
        {
          "word": "of",
          "start": 889.298,
          "end": 889.48
        },
        {
          "word": "that",
          "start": 889.48,
          "end": 889.844
        },
        {
          "word": "sleep.",
          "start": 889.844,
          "end": 890.5
        }
      ]
    },
    {
      "orderIndex": 102,
      "startTime": 892.37,
      "endTime": 895.04,
      "text": "The second is keep it cool.",
      "translationVi": "Điều thứ hai là giữ phòng ngủ mát.",
      "ipaUs": "/ðə ˈsekənd ɪz ˈkiːp ɪt ˈkuːl/",
      "properNouns": [],
      "keywords": [
        "second",
        "keep",
        "cool"
      ],
      "explanationAi": "Hai nguyên tắc vàng của vệ sinh giấc ngủ (Sleep Hygiene): duy trì giờ thức - ngủ cố định mỗi ngày và hạ nhiệt độ phòng ngủ xuống mức mát mẻ (khoảng 18°C).",
      "tokenCount": 6,
      "wordTimings": [
        {
          "word": "The",
          "start": 892.37,
          "end": 892.715
        },
        {
          "word": "second",
          "start": 892.715,
          "end": 893.406
        },
        {
          "word": "is",
          "start": 893.406,
          "end": 893.636
        },
        {
          "word": "keep",
          "start": 893.636,
          "end": 894.096
        },
        {
          "word": "it",
          "start": 894.096,
          "end": 894.326
        },
        {
          "word": "cool.",
          "start": 894.326,
          "end": 895.04
        }
      ]
    },
    {
      "orderIndex": 103,
      "startTime": 896.08,
      "endTime": 911.04,
      "text": "Your body needs to drop its core temperature by about two to three degrees Fahrenheit to initiate sleep and then to stay asleep, and it's the reason you will always find it easier to fall asleep in a room that's too cold than too hot.",
      "translationVi": "Cơ thể bạn cần giảm nhiệt độ xuống khoảng hai đến ba độ Fahrenheit để bắt đầu ngủ và sau đó tiếp tục buồn ngủ, và đó là lí do bạn luôn cảm thấy dễ buồn ngủ trong phòng quá lạnh thay vì quá nóng.",
      "ipaUs": "/jʊər ˈbɑːdi ˈniːdz tuː ˈdrɑːp ɪts ˈkɔːr ˈtemprətʃər baɪ əˈbaʊt tuː tuː ˈθriː ˈdɪɡriːz ˈferənhaɪt tuː ˈɪnɪʃieɪt ˈsliːp ænd ðen tuː ˈsteɪ ˈəsliːp ænd ˈɪts ðə ˈriːzən juː wɪl ˈɔːlweɪz faɪnd ɪt ˈiːziər tuː ˈfɔːl ˈəsliːp ɪn ə ˈruːm ˈðæts ˈtuː ˈkoʊld ðæn ˈtuː ˈhɑːt/",
      "properNouns": [],
      "keywords": [
        "body",
        "needs",
        "drop",
        "core"
      ],
      "explanationAi": "Hai nguyên tắc vàng của vệ sinh giấc ngủ (Sleep Hygiene): duy trì giờ thức - ngủ cố định mỗi ngày và hạ nhiệt độ phòng ngủ xuống mức mát mẻ (khoảng 18°C).",
      "tokenCount": 45,
      "wordTimings": [
        {
          "word": "Your",
          "start": 896.08,
          "end": 896.396
        },
        {
          "word": "body",
          "start": 896.396,
          "end": 896.711
        },
        {
          "word": "needs",
          "start": 896.711,
          "end": 897.106
        },
        {
          "word": "to",
          "start": 897.106,
          "end": 897.264
        },
        {
          "word": "drop",
          "start": 897.264,
          "end": 897.579
        },
        {
          "word": "its",
          "start": 897.579,
          "end": 897.816
        },
        {
          "word": "core",
          "start": 897.816,
          "end": 898.131
        },
        {
          "word": "temperature",
          "start": 898.131,
          "end": 898.999
        },
        {
          "word": "by",
          "start": 898.999,
          "end": 899.157
        },
        {
          "word": "about",
          "start": 899.157,
          "end": 899.552
        },
        {
          "word": "two",
          "start": 899.552,
          "end": 899.788
        },
        {
          "word": "to",
          "start": 899.788,
          "end": 899.946
        },
        {
          "word": "three",
          "start": 899.946,
          "end": 900.341
        },
        {
          "word": "degrees",
          "start": 900.341,
          "end": 900.893
        },
        {
          "word": "Fahrenheit",
          "start": 900.893,
          "end": 901.682
        },
        {
          "word": "to",
          "start": 901.682,
          "end": 901.84
        },
        {
          "word": "initiate",
          "start": 901.84,
          "end": 902.471
        },
        {
          "word": "sleep",
          "start": 902.471,
          "end": 902.866
        },
        {
          "word": "and",
          "start": 902.866,
          "end": 903.102
        },
        {
          "word": "then",
          "start": 903.102,
          "end": 903.418
        },
        {
          "word": "to",
          "start": 903.418,
          "end": 903.576
        },
        {
          "word": "stay",
          "start": 903.576,
          "end": 903.891
        },
        {
          "word": "asleep,",
          "start": 903.891,
          "end": 904.459
        },
        {
          "word": "and",
          "start": 904.459,
          "end": 904.696
        },
        {
          "word": "it's",
          "start": 904.696,
          "end": 904.933
        },
        {
          "word": "the",
          "start": 904.933,
          "end": 905.17
        },
        {
          "word": "reason",
          "start": 905.17,
          "end": 905.643
        },
        {
          "word": "you",
          "start": 905.643,
          "end": 905.88
        },
        {
          "word": "will",
          "start": 905.88,
          "end": 906.195
        },
        {
          "word": "always",
          "start": 906.195,
          "end": 906.669
        },
        {
          "word": "find",
          "start": 906.669,
          "end": 906.984
        },
        {
          "word": "it",
          "start": 906.984,
          "end": 907.142
        },
        {
          "word": "easier",
          "start": 907.142,
          "end": 907.616
        },
        {
          "word": "to",
          "start": 907.616,
          "end": 907.773
        },
        {
          "word": "fall",
          "start": 907.773,
          "end": 908.089
        },
        {
          "word": "asleep",
          "start": 908.089,
          "end": 908.562
        },
        {
          "word": "in",
          "start": 908.562,
          "end": 908.72
        },
        {
          "word": "a",
          "start": 908.72,
          "end": 908.815
        },
        {
          "word": "room",
          "start": 908.815,
          "end": 909.131
        },
        {
          "word": "that's",
          "start": 909.131,
          "end": 909.525
        },
        {
          "word": "too",
          "start": 909.525,
          "end": 909.762
        },
        {
          "word": "cold",
          "start": 909.762,
          "end": 910.077
        },
        {
          "word": "than",
          "start": 910.077,
          "end": 910.393
        },
        {
          "word": "too",
          "start": 910.393,
          "end": 910.63
        },
        {
          "word": "hot.",
          "start": 910.63,
          "end": 911.04
        }
      ]
    },
    {
      "orderIndex": 104,
      "startTime": 912,
      "endTime": 917.45,
      "text": "So aim for a bedroom temperature of around 65 degrees, or about 18 degrees Celsius.",
      "translationVi": "Nên hãy để phòng ngủ của bạn ở tầm 65 độ F, hoặc 18 độ C.",
      "ipaUs": "/soʊ ˈeɪm fɔːr ə ˈbedruːm ˈtemprətʃər əv ˈəraʊnd ˈdɪɡriːz ɔːr əˈbaʊt ˈdɪɡriːz ˈselsiəs/",
      "properNouns": [],
      "keywords": [
        "bedroom",
        "temperature",
        "around",
        "degrees"
      ],
      "explanationAi": "Hai nguyên tắc vàng của vệ sinh giấc ngủ (Sleep Hygiene): duy trì giờ thức - ngủ cố định mỗi ngày và hạ nhiệt độ phòng ngủ xuống mức mát mẻ (khoảng 18°C).",
      "tokenCount": 15,
      "wordTimings": [
        {
          "word": "So",
          "start": 912,
          "end": 912.154
        },
        {
          "word": "aim",
          "start": 912.154,
          "end": 912.386
        },
        {
          "word": "for",
          "start": 912.386,
          "end": 912.618
        },
        {
          "word": "a",
          "start": 912.618,
          "end": 912.71
        },
        {
          "word": "bedroom",
          "start": 912.71,
          "end": 913.251
        },
        {
          "word": "temperature",
          "start": 913.251,
          "end": 914.1
        },
        {
          "word": "of",
          "start": 914.1,
          "end": 914.254
        },
        {
          "word": "around",
          "start": 914.254,
          "end": 914.717
        },
        {
          "word": "65",
          "start": 914.717,
          "end": 914.872
        },
        {
          "word": "degrees,",
          "start": 914.872,
          "end": 915.505
        },
        {
          "word": "or",
          "start": 915.505,
          "end": 915.659
        },
        {
          "word": "about",
          "start": 915.659,
          "end": 916.045
        },
        {
          "word": "18",
          "start": 916.045,
          "end": 916.199
        },
        {
          "word": "degrees",
          "start": 916.199,
          "end": 916.74
        },
        {
          "word": "Celsius.",
          "start": 916.74,
          "end": 917.45
        }
      ]
    },
    {
      "orderIndex": 105,
      "startTime": 917.54,
      "endTime": 920.29,
      "text": "That's going to be optimal for the sleep of most people.",
      "translationVi": "Đó là nhiệt độ lí tưởng cho việc ngủ với hầu hết chúng ta.",
      "ipaUs": "/ˈðæts ˈɡoʊɪŋ tuː biː ˈɑːptəməl fɔːr ðə ˈsliːp əv ˈmoʊst ˈpiːpl/",
      "properNouns": [],
      "keywords": [
        "optimal",
        "sleep",
        "most",
        "people"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 11,
      "wordTimings": [
        {
          "word": "That's",
          "start": 917.54,
          "end": 917.838
        },
        {
          "word": "going",
          "start": 917.838,
          "end": 918.135
        },
        {
          "word": "to",
          "start": 918.135,
          "end": 918.254
        },
        {
          "word": "be",
          "start": 918.254,
          "end": 918.373
        },
        {
          "word": "optimal",
          "start": 918.373,
          "end": 918.79
        },
        {
          "word": "for",
          "start": 918.79,
          "end": 918.969
        },
        {
          "word": "the",
          "start": 918.969,
          "end": 919.147
        },
        {
          "word": "sleep",
          "start": 919.147,
          "end": 919.445
        },
        {
          "word": "of",
          "start": 919.445,
          "end": 919.564
        },
        {
          "word": "most",
          "start": 919.564,
          "end": 919.802
        },
        {
          "word": "people.",
          "start": 919.802,
          "end": 920.29
        }
      ]
    },
    {
      "orderIndex": 106,
      "startTime": 922.45,
      "endTime": 929.16,
      "text": "And then finally, in taking a step back, then, what is the mission-critical statement here?",
      "translationVi": "Và cuối cùng, hãy nghĩ lại, vậy thì, Thông tin quan trọng nhất ở đây là gì?",
      "ipaUs": "/ænd ðen ˈfaɪnəli ɪn ˈteɪkɪŋ ə ˈstep ˈbæk ðen wʌt ɪz ðə ˈmɪʃən ˈkrɪtɪkəl ˈsteɪtmənt ˈhiːr/",
      "properNouns": [],
      "keywords": [
        "finally",
        "taking",
        "step",
        "back"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 15,
      "wordTimings": [
        {
          "word": "And",
          "start": 922.45,
          "end": 922.708
        },
        {
          "word": "then",
          "start": 922.708,
          "end": 923.052
        },
        {
          "word": "finally,",
          "start": 923.052,
          "end": 923.758
        },
        {
          "word": "in",
          "start": 923.758,
          "end": 923.93
        },
        {
          "word": "taking",
          "start": 923.93,
          "end": 924.446
        },
        {
          "word": "a",
          "start": 924.446,
          "end": 924.549
        },
        {
          "word": "step",
          "start": 924.549,
          "end": 924.893
        },
        {
          "word": "back,",
          "start": 924.893,
          "end": 925.34
        },
        {
          "word": "then,",
          "start": 925.34,
          "end": 925.788
        },
        {
          "word": "what",
          "start": 925.788,
          "end": 926.132
        },
        {
          "word": "is",
          "start": 926.132,
          "end": 926.304
        },
        {
          "word": "the",
          "start": 926.304,
          "end": 926.562
        },
        {
          "word": "mission-critical",
          "start": 926.562,
          "end": 927.852
        },
        {
          "word": "statement",
          "start": 927.852,
          "end": 928.627
        },
        {
          "word": "here?",
          "start": 928.627,
          "end": 929.16
        }
      ]
    },
    {
      "orderIndex": 107,
      "startTime": 930.79,
      "endTime": 938.29,
      "text": "Well, I think it may be this: sleep, unfortunately, is not an optional lifestyle luxury.",
      "translationVi": "Tôi nghĩ có thể là thế này: ngủ, đơn giản, không phải là một cách sống xa xỉ.",
      "ipaUs": "/ˈwel aɪ ˈθɪŋk ɪt meɪ biː ðɪs ˈsliːp ˈənfɔːrtʃənətli ɪz nɑːt æn ˈɑːpʃənəl ˈlaɪfstaɪl ˈlʌɡʒəri/",
      "properNouns": [],
      "keywords": [
        "well",
        "think",
        "sleep",
        "unfortunately"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 15,
      "wordTimings": [
        {
          "word": "Well,",
          "start": 930.79,
          "end": 931.302
        },
        {
          "word": "I",
          "start": 931.302,
          "end": 931.42
        },
        {
          "word": "think",
          "start": 931.42,
          "end": 931.912
        },
        {
          "word": "it",
          "start": 931.912,
          "end": 932.109
        },
        {
          "word": "may",
          "start": 932.109,
          "end": 932.404
        },
        {
          "word": "be",
          "start": 932.404,
          "end": 932.601
        },
        {
          "word": "this:",
          "start": 932.601,
          "end": 933.113
        },
        {
          "word": "sleep,",
          "start": 933.113,
          "end": 933.723
        },
        {
          "word": "unfortunately,",
          "start": 933.723,
          "end": 935.121
        },
        {
          "word": "is",
          "start": 935.121,
          "end": 935.318
        },
        {
          "word": "not",
          "start": 935.318,
          "end": 935.613
        },
        {
          "word": "an",
          "start": 935.613,
          "end": 935.81
        },
        {
          "word": "optional",
          "start": 935.81,
          "end": 936.597
        },
        {
          "word": "lifestyle",
          "start": 936.597,
          "end": 937.483
        },
        {
          "word": "luxury.",
          "start": 937.483,
          "end": 938.29
        }
      ]
    },
    {
      "orderIndex": 108,
      "startTime": 939.12,
      "endTime": 943.66,
      "text": "Sleep is a nonnegotiable biological necessity.",
      "translationVi": "Ngủ là một nhu cầu sinh học cần thiết và không thể thương lượng.",
      "ipaUs": "/ˈsliːp ɪz ə ˈnɑːnəɡoʊʃəbəl ˈbaɪəlɑːdʒɪkəl ˈnəsesəti/",
      "properNouns": [],
      "keywords": [
        "sleep",
        "nonnegotiable",
        "biological",
        "necessity"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 6,
      "wordTimings": [
        {
          "word": "Sleep",
          "start": 939.12,
          "end": 939.655
        },
        {
          "word": "is",
          "start": 939.655,
          "end": 939.87
        },
        {
          "word": "a",
          "start": 939.87,
          "end": 939.998
        },
        {
          "word": "nonnegotiable",
          "start": 939.998,
          "end": 941.39
        },
        {
          "word": "biological",
          "start": 941.39,
          "end": 942.461
        },
        {
          "word": "necessity.",
          "start": 942.461,
          "end": 943.66
        }
      ]
    },
    {
      "orderIndex": 109,
      "startTime": 944.87,
      "endTime": 953.12,
      "text": "It is your life-support system, and it is Mother Nature's best effort yet at immortality.",
      "translationVi": "Đó là hệ thống trợ giúp cuộc sống, và nỗ lực tuyệt vời của Mẹ Thiên Nhiên giúp ta duy trì sự sống lâu dài.",
      "ipaUs": "/ɪt ɪz jʊər ˈlaɪf ˈsəpɔːrt ˈsɪstəm ænd ɪt ɪz ˈmʌðər ˈneɪtʃərz ˈbest ˈefərt ˈjet æt ˈɪmɔːrtælɪti/",
      "properNouns": [
        "Mother Nature"
      ],
      "keywords": [
        "life-support",
        "system",
        "mother",
        "nature"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 15,
      "wordTimings": [
        {
          "word": "It",
          "start": 944.87,
          "end": 945.092
        },
        {
          "word": "is",
          "start": 945.092,
          "end": 945.314
        },
        {
          "word": "your",
          "start": 945.314,
          "end": 945.757
        },
        {
          "word": "life-support",
          "start": 945.757,
          "end": 946.977
        },
        {
          "word": "system,",
          "start": 946.977,
          "end": 947.775
        },
        {
          "word": "and",
          "start": 947.775,
          "end": 948.108
        },
        {
          "word": "it",
          "start": 948.108,
          "end": 948.33
        },
        {
          "word": "is",
          "start": 948.33,
          "end": 948.551
        },
        {
          "word": "Mother",
          "start": 948.551,
          "end": 949.217
        },
        {
          "word": "Nature's",
          "start": 949.217,
          "end": 949.993
        },
        {
          "word": "best",
          "start": 949.993,
          "end": 950.437
        },
        {
          "word": "effort",
          "start": 950.437,
          "end": 951.102
        },
        {
          "word": "yet",
          "start": 951.102,
          "end": 951.435
        },
        {
          "word": "at",
          "start": 951.435,
          "end": 951.656
        },
        {
          "word": "immortality.",
          "start": 951.656,
          "end": 953.12
        }
      ]
    },
    {
      "orderIndex": 110,
      "startTime": 954.7,
      "endTime": 967.16,
      "text": "And the decimation of sleep throughout industrialized nations is having a catastrophic impact on our health, our wellness, even the safety and the education of our children.",
      "translationVi": "Và việc thiếu ngủ ở những nước công nghiệp hiện đại có một tác động thảm khốc đến sức khoẻ và cuộc sống của chúng ta, thậm chí tới sự an toàn và giáo dục của con cái chúng ta.",
      "ipaUs": "/ænd ðə ˈdesəmeɪʃən əv ˈsliːp ˈθruaʊt ˈɪndʌstriəlaɪzd ˈneɪʃənz ɪz ˈhævɪŋ ə ˌkætəˈstrɑːfɪk ˈɪmpækt ɑːn ˈaʊər ˈhelθ ˈaʊər ˈwelnəs ˈiːvɪn ðə ˈseɪfti ænd ðə ˈedʒəkeɪʃən əv ˈaʊər ˈtʃɪldrən/",
      "properNouns": [],
      "keywords": [
        "decimation",
        "sleep",
        "throughout",
        "industrialized"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 27,
      "wordTimings": [
        {
          "word": "And",
          "start": 954.7,
          "end": 954.951
        },
        {
          "word": "the",
          "start": 954.951,
          "end": 955.202
        },
        {
          "word": "decimation",
          "start": 955.202,
          "end": 956.04
        },
        {
          "word": "of",
          "start": 956.04,
          "end": 956.207
        },
        {
          "word": "sleep",
          "start": 956.207,
          "end": 956.626
        },
        {
          "word": "throughout",
          "start": 956.626,
          "end": 957.463
        },
        {
          "word": "industrialized",
          "start": 957.463,
          "end": 958.636
        },
        {
          "word": "nations",
          "start": 958.636,
          "end": 959.222
        },
        {
          "word": "is",
          "start": 959.222,
          "end": 959.389
        },
        {
          "word": "having",
          "start": 959.389,
          "end": 959.892
        },
        {
          "word": "a",
          "start": 959.892,
          "end": 959.992
        },
        {
          "word": "catastrophic",
          "start": 959.992,
          "end": 960.997
        },
        {
          "word": "impact",
          "start": 960.997,
          "end": 961.499
        },
        {
          "word": "on",
          "start": 961.499,
          "end": 961.667
        },
        {
          "word": "our",
          "start": 961.667,
          "end": 961.918
        },
        {
          "word": "health,",
          "start": 961.918,
          "end": 962.521
        },
        {
          "word": "our",
          "start": 962.521,
          "end": 962.772
        },
        {
          "word": "wellness,",
          "start": 962.772,
          "end": 963.543
        },
        {
          "word": "even",
          "start": 963.543,
          "end": 963.878
        },
        {
          "word": "the",
          "start": 963.878,
          "end": 964.129
        },
        {
          "word": "safety",
          "start": 964.129,
          "end": 964.631
        },
        {
          "word": "and",
          "start": 964.631,
          "end": 964.882
        },
        {
          "word": "the",
          "start": 964.882,
          "end": 965.134
        },
        {
          "word": "education",
          "start": 965.134,
          "end": 965.887
        },
        {
          "word": "of",
          "start": 965.887,
          "end": 966.055
        },
        {
          "word": "our",
          "start": 966.055,
          "end": 966.306
        },
        {
          "word": "children.",
          "start": 966.306,
          "end": 967.16
        }
      ]
    },
    {
      "orderIndex": 111,
      "startTime": 968.33,
      "endTime": 977.45,
      "text": "It's a silent sleep loss epidemic, and it's fast becoming one of the greatest public health challenges that we face in the 21st century.",
      "translationVi": "Đó là nạn thiếu ngủ thầm lặng, và nó nhanh chóng trở thành một thách thức y tế công cộng rất lớn mà chúng ta phải đối diện trong thế kỉ 21.",
      "ipaUs": "/ˈɪts ə ˈsaɪlənt ˈsliːp ˈlɔːs ˈepədemɪk ænd ˈɪts ˈfæst ˈbɪkʌmɪŋ wʌn əv ðə ˈɡreɪtəst ˈpʌblɪk ˈhelθ ˈtʃæləndʒɪz ðæt wiː ˈfeɪs ɪn ðə ˈstriːt ˈsentʃəri/",
      "properNouns": [],
      "keywords": [
        "silent",
        "sleep",
        "loss",
        "epidemic"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 24,
      "wordTimings": [
        {
          "word": "It's",
          "start": 968.33,
          "end": 968.573
        },
        {
          "word": "a",
          "start": 968.573,
          "end": 968.67
        },
        {
          "word": "silent",
          "start": 968.67,
          "end": 969.156
        },
        {
          "word": "sleep",
          "start": 969.156,
          "end": 969.561
        },
        {
          "word": "loss",
          "start": 969.561,
          "end": 969.885
        },
        {
          "word": "epidemic,",
          "start": 969.885,
          "end": 970.63
        },
        {
          "word": "and",
          "start": 970.63,
          "end": 970.873
        },
        {
          "word": "it's",
          "start": 970.873,
          "end": 971.116
        },
        {
          "word": "fast",
          "start": 971.116,
          "end": 971.44
        },
        {
          "word": "becoming",
          "start": 971.44,
          "end": 972.088
        },
        {
          "word": "one",
          "start": 972.088,
          "end": 972.331
        },
        {
          "word": "of",
          "start": 972.331,
          "end": 972.493
        },
        {
          "word": "the",
          "start": 972.493,
          "end": 972.736
        },
        {
          "word": "greatest",
          "start": 972.736,
          "end": 973.384
        },
        {
          "word": "public",
          "start": 973.384,
          "end": 973.87
        },
        {
          "word": "health",
          "start": 973.87,
          "end": 974.356
        },
        {
          "word": "challenges",
          "start": 974.356,
          "end": 975.166
        },
        {
          "word": "that",
          "start": 975.166,
          "end": 975.49
        },
        {
          "word": "we",
          "start": 975.49,
          "end": 975.652
        },
        {
          "word": "face",
          "start": 975.652,
          "end": 975.976
        },
        {
          "word": "in",
          "start": 975.976,
          "end": 976.138
        },
        {
          "word": "the",
          "start": 976.138,
          "end": 976.381
        },
        {
          "word": "21st",
          "start": 976.381,
          "end": 976.705
        },
        {
          "word": "century.",
          "start": 976.705,
          "end": 977.45
        }
      ]
    },
    {
      "orderIndex": 112,
      "startTime": 980.29,
      "endTime": 993.58,
      "text": "I believe it is now time for us to reclaim our right to a full night of sleep, and without embarrassment or that unfortunate stigma of laziness.",
      "translationVi": "Tôi tin rằng đây là lúc chúng ta đòi lại quyền được có một đêm ngủ đủ giấc, mà không bị ngượng ngịu hay bị gắn mác là lười.",
      "ipaUs": "/aɪ ˈbɪliːv ɪt ɪz naʊ taɪm fɔːr ˈʌs tuː ˈrikleɪm ˈaʊər ˈraɪt tuː ə ˈfʊl ˈnaɪt əv ˈsliːp ænd ˈwɪθaʊt ˈɪmberəsmənt ɔːr ðæt ˈənfɔːrtʃənət ˈstɪɡmə əv ˈleɪzinəs/",
      "properNouns": [],
      "keywords": [
        "believe",
        "reclaim",
        "right",
        "full"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 27,
      "wordTimings": [
        {
          "word": "I",
          "start": 980.29,
          "end": 980.423
        },
        {
          "word": "believe",
          "start": 980.423,
          "end": 981.2
        },
        {
          "word": "it",
          "start": 981.2,
          "end": 981.422
        },
        {
          "word": "is",
          "start": 981.422,
          "end": 981.643
        },
        {
          "word": "now",
          "start": 981.643,
          "end": 981.976
        },
        {
          "word": "time",
          "start": 981.976,
          "end": 982.42
        },
        {
          "word": "for",
          "start": 982.42,
          "end": 982.753
        },
        {
          "word": "us",
          "start": 982.753,
          "end": 982.975
        },
        {
          "word": "to",
          "start": 982.975,
          "end": 983.196
        },
        {
          "word": "reclaim",
          "start": 983.196,
          "end": 983.973
        },
        {
          "word": "our",
          "start": 983.973,
          "end": 984.306
        },
        {
          "word": "right",
          "start": 984.306,
          "end": 984.861
        },
        {
          "word": "to",
          "start": 984.861,
          "end": 985.082
        },
        {
          "word": "a",
          "start": 985.082,
          "end": 985.216
        },
        {
          "word": "full",
          "start": 985.216,
          "end": 985.659
        },
        {
          "word": "night",
          "start": 985.659,
          "end": 986.214
        },
        {
          "word": "of",
          "start": 986.214,
          "end": 986.436
        },
        {
          "word": "sleep,",
          "start": 986.436,
          "end": 987.124
        },
        {
          "word": "and",
          "start": 987.124,
          "end": 987.456
        },
        {
          "word": "without",
          "start": 987.456,
          "end": 988.233
        },
        {
          "word": "embarrassment",
          "start": 988.233,
          "end": 989.675
        },
        {
          "word": "or",
          "start": 989.675,
          "end": 989.897
        },
        {
          "word": "that",
          "start": 989.897,
          "end": 990.341
        },
        {
          "word": "unfortunate",
          "start": 990.341,
          "end": 991.561
        },
        {
          "word": "stigma",
          "start": 991.561,
          "end": 992.227
        },
        {
          "word": "of",
          "start": 992.227,
          "end": 992.448
        },
        {
          "word": "laziness.",
          "start": 992.448,
          "end": 993.58
        }
      ]
    },
    {
      "orderIndex": 113,
      "startTime": 994.62,
      "endTime": 1004.75,
      "text": "And in doing so, we can be reunited with the most powerful elixir of life, the Swiss Army knife of health, as it were.",
      "translationVi": "Làm vậy, chúng ta có thể tìm lại liều thuốc quan trọng của cuộc sống, cái dao Quân đội Thuỵ Sĩ của sức khoẻ, vì nó là như vậy.",
      "ipaUs": "/ænd ɪn ˈduːɪŋ soʊ wiː kæn biː ˈriːunaɪtɪd wɪð ðə ˈmoʊst ˈpaʊərfəl ˈɪlɪksər əv ˈlaɪf ðə ˈswɪs ˈɑːrmi ˈnaɪf əv ˈhelθ æz ɪt wɜːr/",
      "properNouns": [
        "Swiss Army"
      ],
      "keywords": [
        "doing",
        "reunited",
        "most",
        "powerful"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 24,
      "wordTimings": [
        {
          "word": "And",
          "start": 994.62,
          "end": 994.934
        },
        {
          "word": "in",
          "start": 994.934,
          "end": 995.143
        },
        {
          "word": "doing",
          "start": 995.143,
          "end": 995.666
        },
        {
          "word": "so,",
          "start": 995.666,
          "end": 996.001
        },
        {
          "word": "we",
          "start": 996.001,
          "end": 996.211
        },
        {
          "word": "can",
          "start": 996.211,
          "end": 996.525
        },
        {
          "word": "be",
          "start": 996.525,
          "end": 996.734
        },
        {
          "word": "reunited",
          "start": 996.734,
          "end": 997.571
        },
        {
          "word": "with",
          "start": 997.571,
          "end": 997.99
        },
        {
          "word": "the",
          "start": 997.99,
          "end": 998.304
        },
        {
          "word": "most",
          "start": 998.304,
          "end": 998.722
        },
        {
          "word": "powerful",
          "start": 998.722,
          "end": 999.559
        },
        {
          "word": "elixir",
          "start": 999.559,
          "end": 1000.187
        },
        {
          "word": "of",
          "start": 1000.187,
          "end": 1000.397
        },
        {
          "word": "life,",
          "start": 1000.397,
          "end": 1000.941
        },
        {
          "word": "the",
          "start": 1000.941,
          "end": 1001.255
        },
        {
          "word": "Swiss",
          "start": 1001.255,
          "end": 1001.778
        },
        {
          "word": "Army",
          "start": 1001.778,
          "end": 1002.197
        },
        {
          "word": "knife",
          "start": 1002.197,
          "end": 1002.72
        },
        {
          "word": "of",
          "start": 1002.72,
          "end": 1002.929
        },
        {
          "word": "health,",
          "start": 1002.929,
          "end": 1003.683
        },
        {
          "word": "as",
          "start": 1003.683,
          "end": 1003.892
        },
        {
          "word": "it",
          "start": 1003.892,
          "end": 1004.101
        },
        {
          "word": "were.",
          "start": 1004.101,
          "end": 1004.75
        }
      ]
    },
    {
      "orderIndex": 114,
      "startTime": 1006.66,
      "endTime": 1012.58,
      "text": "And with that soapbox rant over, I will simply say, good night, good luck, and above all ...",
      "translationVi": "Và với bài diễn thuyết không chuyên này, Tôi tóm gọn lại là, chúc ngủ ngon và may mắn, và hơn hết...",
      "ipaUs": "/ænd wɪð ðæt ˈsoʊpbɑːks ˈrænt ˈoʊvər aɪ wɪl ˈsɪmpli ˈseɪ ˈɡʊd ˈnaɪt ˈɡʊd ˈlʌk ænd ˈəbʌv ɔːl/",
      "properNouns": [],
      "keywords": [
        "soapbox",
        "rant",
        "over",
        "simply"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 17,
      "wordTimings": [
        {
          "word": "And",
          "start": 1006.66,
          "end": 1006.896
        },
        {
          "word": "with",
          "start": 1006.896,
          "end": 1007.211
        },
        {
          "word": "that",
          "start": 1007.211,
          "end": 1007.526
        },
        {
          "word": "soapbox",
          "start": 1007.526,
          "end": 1008.077
        },
        {
          "word": "rant",
          "start": 1008.077,
          "end": 1008.392
        },
        {
          "word": "over,",
          "start": 1008.392,
          "end": 1008.801
        },
        {
          "word": "I",
          "start": 1008.801,
          "end": 1008.896
        },
        {
          "word": "will",
          "start": 1008.896,
          "end": 1009.211
        },
        {
          "word": "simply",
          "start": 1009.211,
          "end": 1009.683
        },
        {
          "word": "say,",
          "start": 1009.683,
          "end": 1010.014
        },
        {
          "word": "good",
          "start": 1010.014,
          "end": 1010.329
        },
        {
          "word": "night,",
          "start": 1010.329,
          "end": 1010.817
        },
        {
          "word": "good",
          "start": 1010.817,
          "end": 1011.131
        },
        {
          "word": "luck,",
          "start": 1011.131,
          "end": 1011.541
        },
        {
          "word": "and",
          "start": 1011.541,
          "end": 1011.777
        },
        {
          "word": "above",
          "start": 1011.777,
          "end": 1012.171
        },
        {
          "word": "all",
          "start": 1012.171,
          "end": 1012.407
        },
        {
          "word": "...",
          "start": 1012.407,
          "end": 1012.58
        }
      ]
    },
    {
      "orderIndex": 115,
      "startTime": 1014.87,
      "endTime": 1016.57,
      "text": "I do hope you sleep well.",
      "translationVi": "Tôi mong mọi người ngủ ngon.",
      "ipaUs": "/aɪ duː ˈhoʊp juː ˈsliːp ˈwel/",
      "properNouns": [],
      "keywords": [
        "hope",
        "sleep",
        "well"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 6,
      "wordTimings": [
        {
          "word": "I",
          "start": 1014.87,
          "end": 1014.965
        },
        {
          "word": "do",
          "start": 1014.965,
          "end": 1015.124
        },
        {
          "word": "hope",
          "start": 1015.124,
          "end": 1015.442
        },
        {
          "word": "you",
          "start": 1015.442,
          "end": 1015.68
        },
        {
          "word": "sleep",
          "start": 1015.68,
          "end": 1016.077
        },
        {
          "word": "well.",
          "start": 1016.077,
          "end": 1016.57
        }
      ]
    },
    {
      "orderIndex": 116,
      "startTime": 1016.66,
      "endTime": 1018.04,
      "text": "Thank you very much indeed.",
      "translationVi": "Thực sự cảm ơn rất nhiều.",
      "ipaUs": "/ˈθæŋk juː ˈveri ˈmʌtʃ ˈɪndiːd/",
      "properNouns": [],
      "keywords": [
        "thank",
        "much",
        "indeed"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 5,
      "wordTimings": [
        {
          "word": "Thank",
          "start": 1016.66,
          "end": 1016.945
        },
        {
          "word": "you",
          "start": 1016.945,
          "end": 1017.116
        },
        {
          "word": "very",
          "start": 1017.116,
          "end": 1017.344
        },
        {
          "word": "much",
          "start": 1017.344,
          "end": 1017.572
        },
        {
          "word": "indeed.",
          "start": 1017.572,
          "end": 1018.04
        }
      ]
    },
    {
      "orderIndex": 117,
      "startTime": 1022.62,
      "endTime": 1023.75,
      "text": "Thank you.",
      "translationVi": "Cảm ơn.",
      "ipaUs": "/ˈθæŋk juː/",
      "properNouns": [],
      "keywords": [
        "thank"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 2,
      "wordTimings": [
        {
          "word": "Thank",
          "start": 1022.62,
          "end": 1023.174
        },
        {
          "word": "you.",
          "start": 1023.174,
          "end": 1023.75
        }
      ]
    },
    {
      "orderIndex": 118,
      "startTime": 1026.66,
      "endTime": 1028.11,
      "text": "Thank you so much.",
      "translationVi": "Cảm ơn rất nhiều.",
      "ipaUs": "/ˈθæŋk juː soʊ ˈmʌtʃ/",
      "properNouns": [],
      "keywords": [
        "thank",
        "much"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 4,
      "wordTimings": [
        {
          "word": "Thank",
          "start": 1026.66,
          "end": 1027.108
        },
        {
          "word": "you",
          "start": 1027.108,
          "end": 1027.376
        },
        {
          "word": "so",
          "start": 1027.376,
          "end": 1027.555
        },
        {
          "word": "much.",
          "start": 1027.555,
          "end": 1028.11
        }
      ]
    },
    {
      "orderIndex": 119,
      "startTime": 1028.2,
      "endTime": 1030.91,
      "text": "No, no, no. Stay there for a second.",
      "translationVi": "Không, không, không Hãy ở lại đây một phút.",
      "ipaUs": "/noʊ noʊ noʊ ˈsteɪ ðer fɔːr ə ˈsekənd/",
      "properNouns": [],
      "keywords": [
        "stay",
        "second"
      ],
      "explanationAi": "Nhà báo khoa học David Biello (TED Science Curator) đối thoại đào sâu về các giải pháp thực tế đối phó với chứng mất ngủ và lịch làm việc ca kíp.",
      "tokenCount": 8,
      "wordTimings": [
        {
          "word": "No,",
          "start": 1028.2,
          "end": 1028.471
        },
        {
          "word": "no,",
          "start": 1028.471,
          "end": 1028.742
        },
        {
          "word": "no.",
          "start": 1028.742,
          "end": 1029.098
        },
        {
          "word": "Stay",
          "start": 1029.098,
          "end": 1029.436
        },
        {
          "word": "there",
          "start": 1029.436,
          "end": 1029.86
        },
        {
          "word": "for",
          "start": 1029.86,
          "end": 1030.114
        },
        {
          "word": "a",
          "start": 1030.114,
          "end": 1030.216
        },
        {
          "word": "second.",
          "start": 1030.216,
          "end": 1030.91
        }
      ]
    },
    {
      "orderIndex": 120,
      "startTime": 1031,
      "endTime": 1033.49,
      "text": "Good job not running away, though. I appreciate that.",
      "translationVi": "Rất cảm ơn đã không tháo chạy. Tôi cảm kích điều đó.",
      "ipaUs": "/ˈɡʊd ˈdʒɑːb nɑːt ˈrʌnɪŋ ˈəweɪ ˈðoʊ aɪ ˈəpriːʃieɪt ðæt/",
      "properNouns": [],
      "keywords": [
        "good",
        "running",
        "away",
        "though"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "Good",
          "start": 1031,
          "end": 1031.208
        },
        {
          "word": "job",
          "start": 1031.208,
          "end": 1031.365
        },
        {
          "word": "not",
          "start": 1031.365,
          "end": 1031.521
        },
        {
          "word": "running",
          "start": 1031.521,
          "end": 1031.886
        },
        {
          "word": "away,",
          "start": 1031.886,
          "end": 1032.156
        },
        {
          "word": "though.",
          "start": 1032.156,
          "end": 1032.584
        },
        {
          "word": "I",
          "start": 1032.584,
          "end": 1032.646
        },
        {
          "word": "appreciate",
          "start": 1032.646,
          "end": 1033.167
        },
        {
          "word": "that.",
          "start": 1033.167,
          "end": 1033.49
        }
      ]
    },
    {
      "orderIndex": 121,
      "startTime": 1033.58,
      "endTime": 1036.28,
      "text": "So that was terrifying. You're welcome.",
      "translationVi": "Điều này thật tệ hại. Không có gì.",
      "ipaUs": "/soʊ ðæt wʌz ˈterəfaɪɪŋ ˈjʊr ˈwelkəm/",
      "properNouns": [],
      "keywords": [
        "terrifying",
        "welcome"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 6,
      "wordTimings": [
        {
          "word": "So",
          "start": 1033.58,
          "end": 1033.733
        },
        {
          "word": "that",
          "start": 1033.733,
          "end": 1034.038
        },
        {
          "word": "was",
          "start": 1034.038,
          "end": 1034.266
        },
        {
          "word": "terrifying.",
          "start": 1034.266,
          "end": 1035.197
        },
        {
          "word": "You're",
          "start": 1035.197,
          "end": 1035.578
        },
        {
          "word": "welcome.",
          "start": 1035.578,
          "end": 1036.28
        }
      ]
    },
    {
      "orderIndex": 122,
      "startTime": 1036.37,
      "endTime": 1037.91,
      "text": "Yes, thank you, thank you.",
      "translationVi": "Vâng, cảm ơn, cảm ơn anh.",
      "ipaUs": "/ˈjes ˈθæŋk juː ˈθæŋk juː/",
      "properNouns": [],
      "keywords": [
        "thank",
        "thank"
      ],
      "explanationAi": "Nhà báo khoa học David Biello (TED Science Curator) đối thoại đào sâu về các giải pháp thực tế đối phó với chứng mất ngủ và lịch làm việc ca kíp.",
      "tokenCount": 5,
      "wordTimings": [
        {
          "word": "Yes,",
          "start": 1036.37,
          "end": 1036.644
        },
        {
          "word": "thank",
          "start": 1036.644,
          "end": 1036.97
        },
        {
          "word": "you,",
          "start": 1036.97,
          "end": 1037.244
        },
        {
          "word": "thank",
          "start": 1037.244,
          "end": 1037.571
        },
        {
          "word": "you.",
          "start": 1037.571,
          "end": 1037.91
        }
      ]
    },
    {
      "orderIndex": 123,
      "startTime": 1038.33,
      "endTime": 1043.41,
      "text": "Since we can't catch up on sleep, what are we supposed to do?",
      "translationVi": "Khi mà chúng ta không ngủ đủ, chúng ta nên làm gì?",
      "ipaUs": "/ˈsɪns wiː ˈkænt ˈkætʃ ʌp ɑːn ˈsliːp wʌt ɑːr wiː ˈsəpoʊzd tuː duː/",
      "properNouns": [],
      "keywords": [
        "since",
        "catch",
        "sleep",
        "supposed"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 13,
      "wordTimings": [
        {
          "word": "Since",
          "start": 1038.33,
          "end": 1038.844
        },
        {
          "word": "we",
          "start": 1038.844,
          "end": 1039.05
        },
        {
          "word": "can't",
          "start": 1039.05,
          "end": 1039.461
        },
        {
          "word": "catch",
          "start": 1039.461,
          "end": 1039.975
        },
        {
          "word": "up",
          "start": 1039.975,
          "end": 1040.181
        },
        {
          "word": "on",
          "start": 1040.181,
          "end": 1040.387
        },
        {
          "word": "sleep,",
          "start": 1040.387,
          "end": 1041.024
        },
        {
          "word": "what",
          "start": 1041.024,
          "end": 1041.436
        },
        {
          "word": "are",
          "start": 1041.436,
          "end": 1041.744
        },
        {
          "word": "we",
          "start": 1041.744,
          "end": 1041.95
        },
        {
          "word": "supposed",
          "start": 1041.95,
          "end": 1042.772
        },
        {
          "word": "to",
          "start": 1042.772,
          "end": 1042.978
        },
        {
          "word": "do?",
          "start": 1042.978,
          "end": 1043.41
        }
      ]
    },
    {
      "orderIndex": 124,
      "startTime": 1043.5,
      "endTime": 1050.07,
      "text": "What do we do when we're, like, tossing and turning in bed late at night or doing shift work or whatever else?",
      "translationVi": "Chúng ta nên làm gì khi trằn trọc trên giường buổi tối hay làm việc theo ca hay kiểu như thế?",
      "ipaUs": "/wʌt duː wiː duː wen ˈwiːr laɪk ˈtɔːsɪŋ ænd ˈtɜːrnɪŋ ɪn ˈbed ˈleɪt æt ˈnaɪt ɔːr ˈduːɪŋ ˈʃɪft ˈwɜːrk ɔːr ˈwʌtevər ˈels/",
      "properNouns": [],
      "keywords": [
        "like",
        "tossing",
        "turning",
        "late"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 22,
      "wordTimings": [
        {
          "word": "What",
          "start": 1043.5,
          "end": 1043.793
        },
        {
          "word": "do",
          "start": 1043.793,
          "end": 1043.94
        },
        {
          "word": "we",
          "start": 1043.94,
          "end": 1044.087
        },
        {
          "word": "do",
          "start": 1044.087,
          "end": 1044.233
        },
        {
          "word": "when",
          "start": 1044.233,
          "end": 1044.527
        },
        {
          "word": "we're,",
          "start": 1044.527,
          "end": 1044.908
        },
        {
          "word": "like,",
          "start": 1044.908,
          "end": 1045.289
        },
        {
          "word": "tossing",
          "start": 1045.289,
          "end": 1045.802
        },
        {
          "word": "and",
          "start": 1045.802,
          "end": 1046.022
        },
        {
          "word": "turning",
          "start": 1046.022,
          "end": 1046.536
        },
        {
          "word": "in",
          "start": 1046.536,
          "end": 1046.682
        },
        {
          "word": "bed",
          "start": 1046.682,
          "end": 1046.902
        },
        {
          "word": "late",
          "start": 1046.902,
          "end": 1047.196
        },
        {
          "word": "at",
          "start": 1047.196,
          "end": 1047.342
        },
        {
          "word": "night",
          "start": 1047.342,
          "end": 1047.709
        },
        {
          "word": "or",
          "start": 1047.709,
          "end": 1047.856
        },
        {
          "word": "doing",
          "start": 1047.856,
          "end": 1048.222
        },
        {
          "word": "shift",
          "start": 1048.222,
          "end": 1048.589
        },
        {
          "word": "work",
          "start": 1048.589,
          "end": 1048.882
        },
        {
          "word": "or",
          "start": 1048.882,
          "end": 1049.029
        },
        {
          "word": "whatever",
          "start": 1049.029,
          "end": 1049.615
        },
        {
          "word": "else?",
          "start": 1049.615,
          "end": 1050.07
        }
      ]
    },
    {
      "orderIndex": 125,
      "startTime": 1050.16,
      "endTime": 1052.45,
      "text": "So you're right, we can't catch up on sleep.",
      "translationVi": "Bạn nói đúng, chúng ta không ngủ đủ.",
      "ipaUs": "/soʊ ˈjʊr ˈraɪt wiː ˈkænt ˈkætʃ ʌp ɑːn ˈsliːp/",
      "properNouns": [],
      "keywords": [
        "right",
        "catch",
        "sleep"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "So",
          "start": 1050.16,
          "end": 1050.289
        },
        {
          "word": "you're",
          "start": 1050.289,
          "end": 1050.613
        },
        {
          "word": "right,",
          "start": 1050.613,
          "end": 1051.014
        },
        {
          "word": "we",
          "start": 1051.014,
          "end": 1051.143
        },
        {
          "word": "can't",
          "start": 1051.143,
          "end": 1051.402
        },
        {
          "word": "catch",
          "start": 1051.402,
          "end": 1051.725
        },
        {
          "word": "up",
          "start": 1051.725,
          "end": 1051.855
        },
        {
          "word": "on",
          "start": 1051.855,
          "end": 1051.984
        },
        {
          "word": "sleep.",
          "start": 1051.984,
          "end": 1052.45
        }
      ]
    },
    {
      "orderIndex": 126,
      "startTime": 1052.54,
      "endTime": 1053.78,
      "text": "Sleep is not like the bank.",
      "translationVi": "Ngủ không giống ngân hàng.",
      "ipaUs": "/ˈsliːp ɪz nɑːt laɪk ðə ˈbæŋk/",
      "properNouns": [],
      "keywords": [
        "sleep",
        "like",
        "bank"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 6,
      "wordTimings": [
        {
          "word": "Sleep",
          "start": 1052.54,
          "end": 1052.807
        },
        {
          "word": "is",
          "start": 1052.807,
          "end": 1052.914
        },
        {
          "word": "not",
          "start": 1052.914,
          "end": 1053.074
        },
        {
          "word": "like",
          "start": 1053.074,
          "end": 1053.288
        },
        {
          "word": "the",
          "start": 1053.288,
          "end": 1053.449
        },
        {
          "word": "bank.",
          "start": 1053.449,
          "end": 1053.78
        }
      ]
    },
    {
      "orderIndex": 127,
      "startTime": 1053.87,
      "endTime": 1058.57,
      "text": "You can't accumulate a debt and then hope to pay it off at a later point in time.",
      "translationVi": "Bạn không thể tích tụ nợ và sau đó hi vọng trả nợ trong tương lai.",
      "ipaUs": "/juː ˈkænt ˈəkjuːmjəleɪt ə ˈdet ænd ðen ˈhoʊp tuː ˈpeɪ ɪt ˈɔːf æt ə ˈleɪtər ˈpɔɪnt ɪn taɪm/",
      "properNouns": [],
      "keywords": [
        "accumulate",
        "debt",
        "hope",
        "later"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 18,
      "wordTimings": [
        {
          "word": "You",
          "start": 1053.87,
          "end": 1054.088
        },
        {
          "word": "can't",
          "start": 1054.088,
          "end": 1054.379
        },
        {
          "word": "accumulate",
          "start": 1054.379,
          "end": 1055.107
        },
        {
          "word": "a",
          "start": 1055.107,
          "end": 1055.194
        },
        {
          "word": "debt",
          "start": 1055.194,
          "end": 1055.485
        },
        {
          "word": "and",
          "start": 1055.485,
          "end": 1055.703
        },
        {
          "word": "then",
          "start": 1055.703,
          "end": 1055.994
        },
        {
          "word": "hope",
          "start": 1055.994,
          "end": 1056.285
        },
        {
          "word": "to",
          "start": 1056.285,
          "end": 1056.431
        },
        {
          "word": "pay",
          "start": 1056.431,
          "end": 1056.649
        },
        {
          "word": "it",
          "start": 1056.649,
          "end": 1056.795
        },
        {
          "word": "off",
          "start": 1056.795,
          "end": 1057.013
        },
        {
          "word": "at",
          "start": 1057.013,
          "end": 1057.159
        },
        {
          "word": "a",
          "start": 1057.159,
          "end": 1057.246
        },
        {
          "word": "later",
          "start": 1057.246,
          "end": 1057.61
        },
        {
          "word": "point",
          "start": 1057.61,
          "end": 1057.973
        },
        {
          "word": "in",
          "start": 1057.973,
          "end": 1058.119
        },
        {
          "word": "time.",
          "start": 1058.119,
          "end": 1058.57
        }
      ]
    },
    {
      "orderIndex": 128,
      "startTime": 1058.66,
      "endTime": 1072.49,
      "text": "I should also note the reason that it's so catastrophic and that our health deteriorates so quickly, first, it's because human beings are the only species that deliberately deprive themselves of sleep for no apparent reason.",
      "translationVi": "Tôi cũng nên nói lí do khiến điều này trở nên tệ hại đó là sức khoẻ của chúng ta xấu đi rất nhanh, đầu tiên, đó là vì con người là loài vật duy nhất cố tình khiến mình ngủ không đủ chẳng vì lí do hiển nhiên nào cả.",
      "ipaUs": "/aɪ ˈʃʊd ˈɔːlsoʊ ˈnoʊt ðə ˈriːzən ðæt ˈɪts soʊ ˌkætəˈstrɑːfɪk ænd ðæt ˈaʊər ˈhelθ dɪˈtɪriəreɪts soʊ ˈkwɪkli fɜːrst ˈɪts ˈbɪkɔːz ˈhjuːmən ˈbiːɪŋz ɑːr ðə ˈoʊnli ˈspiːʃiz ðæt ˈdɪlɪbərətli ˈdɪpraɪv ˈðemselvz əv ˈsliːp fɔːr noʊ ˈəperənt ˈriːzən/",
      "properNouns": [],
      "keywords": [
        "should",
        "note",
        "reason",
        "catastrophic"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 36,
      "wordTimings": [
        {
          "word": "I",
          "start": 1058.66,
          "end": 1058.748
        },
        {
          "word": "should",
          "start": 1058.748,
          "end": 1059.187
        },
        {
          "word": "also",
          "start": 1059.187,
          "end": 1059.48
        },
        {
          "word": "note",
          "start": 1059.48,
          "end": 1059.773
        },
        {
          "word": "the",
          "start": 1059.773,
          "end": 1059.993
        },
        {
          "word": "reason",
          "start": 1059.993,
          "end": 1060.433
        },
        {
          "word": "that",
          "start": 1060.433,
          "end": 1060.726
        },
        {
          "word": "it's",
          "start": 1060.726,
          "end": 1060.945
        },
        {
          "word": "so",
          "start": 1060.945,
          "end": 1061.092
        },
        {
          "word": "catastrophic",
          "start": 1061.092,
          "end": 1061.971
        },
        {
          "word": "and",
          "start": 1061.971,
          "end": 1062.191
        },
        {
          "word": "that",
          "start": 1062.191,
          "end": 1062.484
        },
        {
          "word": "our",
          "start": 1062.484,
          "end": 1062.704
        },
        {
          "word": "health",
          "start": 1062.704,
          "end": 1063.143
        },
        {
          "word": "deteriorates",
          "start": 1063.143,
          "end": 1064.022
        },
        {
          "word": "so",
          "start": 1064.022,
          "end": 1064.169
        },
        {
          "word": "quickly,",
          "start": 1064.169,
          "end": 1064.769
        },
        {
          "word": "first,",
          "start": 1064.769,
          "end": 1065.223
        },
        {
          "word": "it's",
          "start": 1065.223,
          "end": 1065.443
        },
        {
          "word": "because",
          "start": 1065.443,
          "end": 1065.956
        },
        {
          "word": "human",
          "start": 1065.956,
          "end": 1066.322
        },
        {
          "word": "beings",
          "start": 1066.322,
          "end": 1066.762
        },
        {
          "word": "are",
          "start": 1066.762,
          "end": 1066.981
        },
        {
          "word": "the",
          "start": 1066.981,
          "end": 1067.201
        },
        {
          "word": "only",
          "start": 1067.201,
          "end": 1067.494
        },
        {
          "word": "species",
          "start": 1067.494,
          "end": 1068.007
        },
        {
          "word": "that",
          "start": 1068.007,
          "end": 1068.3
        },
        {
          "word": "deliberately",
          "start": 1068.3,
          "end": 1069.179
        },
        {
          "word": "deprive",
          "start": 1069.179,
          "end": 1069.692
        },
        {
          "word": "themselves",
          "start": 1069.692,
          "end": 1070.424
        },
        {
          "word": "of",
          "start": 1070.424,
          "end": 1070.571
        },
        {
          "word": "sleep",
          "start": 1070.571,
          "end": 1070.937
        },
        {
          "word": "for",
          "start": 1070.937,
          "end": 1071.157
        },
        {
          "word": "no",
          "start": 1071.157,
          "end": 1071.303
        },
        {
          "word": "apparent",
          "start": 1071.303,
          "end": 1071.889
        },
        {
          "word": "reason.",
          "start": 1071.889,
          "end": 1072.49
        }
      ]
    },
    {
      "orderIndex": 129,
      "startTime": 1072.58,
      "endTime": 1073.66,
      "text": "Because we're smart.",
      "translationVi": "Vì ta thông minh.",
      "ipaUs": "/ˈbɪkɔːz ˈwiːr ˈsmɑːrt/",
      "properNouns": [],
      "keywords": [
        "because",
        "smart"
      ],
      "explanationAi": "Nhà báo khoa học David Biello (TED Science Curator) đối thoại đào sâu về các giải pháp thực tế đối phó với chứng mất ngủ và lịch làm việc ca kíp.",
      "tokenCount": 3,
      "wordTimings": [
        {
          "word": "Because",
          "start": 1072.58,
          "end": 1072.995
        },
        {
          "word": "we're",
          "start": 1072.995,
          "end": 1073.233
        },
        {
          "word": "smart.",
          "start": 1073.233,
          "end": 1073.66
        }
      ]
    },
    {
      "orderIndex": 130,
      "startTime": 1073.75,
      "endTime": 1084.62,
      "text": "And I make that point because it means that Mother Nature, throughout the course of evolution, has never had to face the challenge of this thing called sleep deprivation.",
      "translationVi": "Và tôi nói như vậy là vì Mẹ Thiên Nhiên, trong suốt quá trình tiến hoá, không bao giờ phải đối diện với vấn đề gọi là thiếu ngủ.",
      "ipaUs": "/ænd aɪ meɪk ðæt ˈpɔɪnt ˈbɪkɔːz ɪt ˈmiːnz ðæt ˈmʌðər ˈneɪtʃər ˈθruaʊt ðə ˈkɔːrs əv ˈevəluːʃən hæz ˈnevər hæd tuː ˈfeɪs ðə ˈtʃæləndʒ əv ðɪs ˈθɪŋ ˈkɔːld ˈsliːp ˈdeprəveɪʃən/",
      "properNouns": [
        "Mother Nature"
      ],
      "keywords": [
        "make",
        "point",
        "means",
        "mother"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 29,
      "wordTimings": [
        {
          "word": "And",
          "start": 1073.75,
          "end": 1073.977
        },
        {
          "word": "I",
          "start": 1073.977,
          "end": 1074.067
        },
        {
          "word": "make",
          "start": 1074.067,
          "end": 1074.37
        },
        {
          "word": "that",
          "start": 1074.37,
          "end": 1074.672
        },
        {
          "word": "point",
          "start": 1074.672,
          "end": 1075.05
        },
        {
          "word": "because",
          "start": 1075.05,
          "end": 1075.579
        },
        {
          "word": "it",
          "start": 1075.579,
          "end": 1075.73
        },
        {
          "word": "means",
          "start": 1075.73,
          "end": 1076.108
        },
        {
          "word": "that",
          "start": 1076.108,
          "end": 1076.411
        },
        {
          "word": "Mother",
          "start": 1076.411,
          "end": 1076.864
        },
        {
          "word": "Nature,",
          "start": 1076.864,
          "end": 1077.409
        },
        {
          "word": "throughout",
          "start": 1077.409,
          "end": 1078.165
        },
        {
          "word": "the",
          "start": 1078.165,
          "end": 1078.391
        },
        {
          "word": "course",
          "start": 1078.391,
          "end": 1078.845
        },
        {
          "word": "of",
          "start": 1078.845,
          "end": 1078.996
        },
        {
          "word": "evolution,",
          "start": 1078.996,
          "end": 1079.767
        },
        {
          "word": "has",
          "start": 1079.767,
          "end": 1079.994
        },
        {
          "word": "never",
          "start": 1079.994,
          "end": 1080.372
        },
        {
          "word": "had",
          "start": 1080.372,
          "end": 1080.599
        },
        {
          "word": "to",
          "start": 1080.599,
          "end": 1080.75
        },
        {
          "word": "face",
          "start": 1080.75,
          "end": 1081.052
        },
        {
          "word": "the",
          "start": 1081.052,
          "end": 1081.279
        },
        {
          "word": "challenge",
          "start": 1081.279,
          "end": 1081.959
        },
        {
          "word": "of",
          "start": 1081.959,
          "end": 1082.11
        },
        {
          "word": "this",
          "start": 1082.11,
          "end": 1082.413
        },
        {
          "word": "thing",
          "start": 1082.413,
          "end": 1082.791
        },
        {
          "word": "called",
          "start": 1082.791,
          "end": 1083.244
        },
        {
          "word": "sleep",
          "start": 1083.244,
          "end": 1083.622
        },
        {
          "word": "deprivation.",
          "start": 1083.622,
          "end": 1084.62
        }
      ]
    },
    {
      "orderIndex": 131,
      "startTime": 1085.29,
      "endTime": 1095.16,
      "text": "So she's never developed a safety net, and that's why when you undersleep, things just sort of implode so quickly, both within the brain and the body.",
      "translationVi": "Nên bà không phát triển mạng lưới an toàn, và đó là lí do tại sao khi bạn ngủ không đủ, nhiều thứ có thể sụp đổ nhanh chóng, cả trong bộ não và cơ thể.",
      "ipaUs": "/soʊ ˈʃiːz ˈnevər ˈdɪveləpt ə ˈseɪfti ˈnet ænd ˈðæts ˈwaɪ wen juː ˌʌndərˈsliːp ˈθɪŋz ˈdʒʌst ˈsɔːrt əv ˈɪmploʊd soʊ ˈkwɪkli ˈboʊθ ˈwɪðɪn ðə ˈbreɪn ænd ðə ˈbɑːdi/",
      "properNouns": [],
      "keywords": [
        "never",
        "developed",
        "safety",
        "undersleep"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 27,
      "wordTimings": [
        {
          "word": "So",
          "start": 1085.29,
          "end": 1085.449
        },
        {
          "word": "she's",
          "start": 1085.449,
          "end": 1085.768
        },
        {
          "word": "never",
          "start": 1085.768,
          "end": 1086.166
        },
        {
          "word": "developed",
          "start": 1086.166,
          "end": 1086.882
        },
        {
          "word": "a",
          "start": 1086.882,
          "end": 1086.977
        },
        {
          "word": "safety",
          "start": 1086.977,
          "end": 1087.455
        },
        {
          "word": "net,",
          "start": 1087.455,
          "end": 1087.789
        },
        {
          "word": "and",
          "start": 1087.789,
          "end": 1088.028
        },
        {
          "word": "that's",
          "start": 1088.028,
          "end": 1088.426
        },
        {
          "word": "why",
          "start": 1088.426,
          "end": 1088.665
        },
        {
          "word": "when",
          "start": 1088.665,
          "end": 1088.983
        },
        {
          "word": "you",
          "start": 1088.983,
          "end": 1089.222
        },
        {
          "word": "undersleep,",
          "start": 1089.222,
          "end": 1090.114
        },
        {
          "word": "things",
          "start": 1090.114,
          "end": 1090.591
        },
        {
          "word": "just",
          "start": 1090.591,
          "end": 1090.91
        },
        {
          "word": "sort",
          "start": 1090.91,
          "end": 1091.228
        },
        {
          "word": "of",
          "start": 1091.228,
          "end": 1091.387
        },
        {
          "word": "implode",
          "start": 1091.387,
          "end": 1091.944
        },
        {
          "word": "so",
          "start": 1091.944,
          "end": 1092.103
        },
        {
          "word": "quickly,",
          "start": 1092.103,
          "end": 1092.756
        },
        {
          "word": "both",
          "start": 1092.756,
          "end": 1093.075
        },
        {
          "word": "within",
          "start": 1093.075,
          "end": 1093.552
        },
        {
          "word": "the",
          "start": 1093.552,
          "end": 1093.791
        },
        {
          "word": "brain",
          "start": 1093.791,
          "end": 1094.189
        },
        {
          "word": "and",
          "start": 1094.189,
          "end": 1094.428
        },
        {
          "word": "the",
          "start": 1094.428,
          "end": 1094.667
        },
        {
          "word": "body.",
          "start": 1094.667,
          "end": 1095.16
        }
      ]
    },
    {
      "orderIndex": 132,
      "startTime": 1095.25,
      "endTime": 1097.95,
      "text": "So you just have to prioritize.",
      "translationVi": "Nên bạn phải ưu tiên.",
      "ipaUs": "/soʊ juː ˈdʒʌst hæv tuː ˈpraɪɔːrətaɪz/",
      "properNouns": [],
      "keywords": [
        "just",
        "have",
        "prioritize"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 6,
      "wordTimings": [
        {
          "word": "So",
          "start": 1095.25,
          "end": 1095.449
        },
        {
          "word": "you",
          "start": 1095.449,
          "end": 1095.746
        },
        {
          "word": "just",
          "start": 1095.746,
          "end": 1096.143
        },
        {
          "word": "have",
          "start": 1096.143,
          "end": 1096.54
        },
        {
          "word": "to",
          "start": 1096.54,
          "end": 1096.739
        },
        {
          "word": "prioritize.",
          "start": 1096.739,
          "end": 1097.95
        }
      ]
    },
    {
      "orderIndex": 133,
      "startTime": 1098.04,
      "endTime": 1101.28,
      "text": "OK, but tossing and turning in bed,",
      "translationVi": "Ok, nếu cứ trằn trọc trên giường,.",
      "ipaUs": "/ˈoʊkeɪ bʌt ˈtɔːsɪŋ ænd ˈtɜːrnɪŋ ɪn ˈbed/",
      "properNouns": [],
      "keywords": [
        "tossing",
        "turning"
      ],
      "explanationAi": "Nhà báo khoa học David Biello (TED Science Curator) đối thoại đào sâu về các giải pháp thực tế đối phó với chứng mất ngủ và lịch làm việc ca kíp.",
      "tokenCount": 7,
      "wordTimings": [
        {
          "word": "OK,",
          "start": 1098.04,
          "end": 1098.393
        },
        {
          "word": "but",
          "start": 1098.393,
          "end": 1098.723
        },
        {
          "word": "tossing",
          "start": 1098.723,
          "end": 1099.495
        },
        {
          "word": "and",
          "start": 1099.495,
          "end": 1099.825
        },
        {
          "word": "turning",
          "start": 1099.825,
          "end": 1100.597
        },
        {
          "word": "in",
          "start": 1100.597,
          "end": 1100.817
        },
        {
          "word": "bed,",
          "start": 1100.817,
          "end": 1101.28
        }
      ]
    },
    {
      "orderIndex": 134,
      "startTime": 1101.37,
      "endTime": 1111.95,
      "text": "what do I do? So if you are staying in bed awake for too long, you should get out of bed and go to a different room and do something different.",
      "translationVi": "Bạn cần làm gì? Nếu bạn nằm trên giường tỉnh như sáo quá lâu bạn nên ra khỏi giường và đi đến một phòng khác và hãy làm điều gì đó khác.",
      "ipaUs": "/wʌt duː aɪ duː soʊ ɪf juː ɑːr ˈsteɪɪŋ ɪn ˈbed ˈəweɪk fɔːr ˈtuː lɔːŋ juː ˈʃʊd ɡet aʊt əv ˈbed ænd ɡoʊ tuː ə ˈdɪfərənt ˈruːm ænd duː ˈsʌmθɪŋ ˈdɪfərənt/",
      "properNouns": [],
      "keywords": [
        "staying",
        "awake",
        "long",
        "should"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 31,
      "wordTimings": [
        {
          "word": "what",
          "start": 1101.37,
          "end": 1101.735
        },
        {
          "word": "do",
          "start": 1101.735,
          "end": 1101.917
        },
        {
          "word": "I",
          "start": 1101.917,
          "end": 1102.027
        },
        {
          "word": "do?",
          "start": 1102.027,
          "end": 1102.41
        },
        {
          "word": "So",
          "start": 1102.41,
          "end": 1102.592
        },
        {
          "word": "if",
          "start": 1102.592,
          "end": 1102.775
        },
        {
          "word": "you",
          "start": 1102.775,
          "end": 1103.048
        },
        {
          "word": "are",
          "start": 1103.048,
          "end": 1103.322
        },
        {
          "word": "staying",
          "start": 1103.322,
          "end": 1103.96
        },
        {
          "word": "in",
          "start": 1103.96,
          "end": 1104.143
        },
        {
          "word": "bed",
          "start": 1104.143,
          "end": 1104.416
        },
        {
          "word": "awake",
          "start": 1104.416,
          "end": 1104.872
        },
        {
          "word": "for",
          "start": 1104.872,
          "end": 1105.146
        },
        {
          "word": "too",
          "start": 1105.146,
          "end": 1105.42
        },
        {
          "word": "long,",
          "start": 1105.42,
          "end": 1105.894
        },
        {
          "word": "you",
          "start": 1105.894,
          "end": 1106.167
        },
        {
          "word": "should",
          "start": 1106.167,
          "end": 1106.715
        },
        {
          "word": "get",
          "start": 1106.715,
          "end": 1106.988
        },
        {
          "word": "out",
          "start": 1106.988,
          "end": 1107.262
        },
        {
          "word": "of",
          "start": 1107.262,
          "end": 1107.444
        },
        {
          "word": "bed",
          "start": 1107.444,
          "end": 1107.718
        },
        {
          "word": "and",
          "start": 1107.718,
          "end": 1107.992
        },
        {
          "word": "go",
          "start": 1107.992,
          "end": 1108.174
        },
        {
          "word": "to",
          "start": 1108.174,
          "end": 1108.356
        },
        {
          "word": "a",
          "start": 1108.356,
          "end": 1108.466
        },
        {
          "word": "different",
          "start": 1108.466,
          "end": 1109.287
        },
        {
          "word": "room",
          "start": 1109.287,
          "end": 1109.652
        },
        {
          "word": "and",
          "start": 1109.652,
          "end": 1109.925
        },
        {
          "word": "do",
          "start": 1109.925,
          "end": 1110.108
        },
        {
          "word": "something",
          "start": 1110.108,
          "end": 1110.928
        },
        {
          "word": "different.",
          "start": 1110.928,
          "end": 1111.95
        }
      ]
    },
    {
      "orderIndex": 135,
      "startTime": 1112.04,
      "endTime": 1121.36,
      "text": "The reason is because your brain will very quickly associate your bedroom with the place of wakefulness, and you need to break that association.",
      "translationVi": "Lí do là vì bộ não nhanh chóng kết nối phòng ngủ là nơi bạn tỉnh táo, và bạn cần phá vỡ sự kết nối đó.",
      "ipaUs": "/ðə ˈriːzən ɪz ˈbɪkɔːz jʊər ˈbreɪn wɪl ˈveri ˈkwɪkli ˈəsoʊsiət jʊər ˈbedruːm wɪð ðə ˈpleɪs əv ˈweɪkfəlnəs ænd juː ˈniːd tuː ˈbreɪk ðæt ˈəsoʊsieɪʃən/",
      "properNouns": [],
      "keywords": [
        "reason",
        "brain",
        "quickly",
        "associate"
      ],
      "explanationAi": "Liệu pháp phản xạ có điều kiện: khi trằn trọc mất ngủ, cần rời khỏi giường sang phòng khác để não bộ không gắn kết chiếc giường với trạng thái tỉnh táo.",
      "tokenCount": 24,
      "wordTimings": [
        {
          "word": "The",
          "start": 1112.04,
          "end": 1112.268
        },
        {
          "word": "reason",
          "start": 1112.268,
          "end": 1112.725
        },
        {
          "word": "is",
          "start": 1112.725,
          "end": 1112.878
        },
        {
          "word": "because",
          "start": 1112.878,
          "end": 1113.411
        },
        {
          "word": "your",
          "start": 1113.411,
          "end": 1113.715
        },
        {
          "word": "brain",
          "start": 1113.715,
          "end": 1114.096
        },
        {
          "word": "will",
          "start": 1114.096,
          "end": 1114.4
        },
        {
          "word": "very",
          "start": 1114.4,
          "end": 1114.705
        },
        {
          "word": "quickly",
          "start": 1114.705,
          "end": 1115.238
        },
        {
          "word": "associate",
          "start": 1115.238,
          "end": 1115.923
        },
        {
          "word": "your",
          "start": 1115.923,
          "end": 1116.228
        },
        {
          "word": "bedroom",
          "start": 1116.228,
          "end": 1116.761
        },
        {
          "word": "with",
          "start": 1116.761,
          "end": 1117.065
        },
        {
          "word": "the",
          "start": 1117.065,
          "end": 1117.294
        },
        {
          "word": "place",
          "start": 1117.294,
          "end": 1117.675
        },
        {
          "word": "of",
          "start": 1117.675,
          "end": 1117.827
        },
        {
          "word": "wakefulness,",
          "start": 1117.827,
          "end": 1118.756
        },
        {
          "word": "and",
          "start": 1118.756,
          "end": 1118.984
        },
        {
          "word": "you",
          "start": 1118.984,
          "end": 1119.213
        },
        {
          "word": "need",
          "start": 1119.213,
          "end": 1119.517
        },
        {
          "word": "to",
          "start": 1119.517,
          "end": 1119.67
        },
        {
          "word": "break",
          "start": 1119.67,
          "end": 1120.05
        },
        {
          "word": "that",
          "start": 1120.05,
          "end": 1120.355
        },
        {
          "word": "association.",
          "start": 1120.355,
          "end": 1121.36
        }
      ]
    },
    {
      "orderIndex": 136,
      "startTime": 1121.45,
      "endTime": 1130.36,
      "text": "So only return to bed when you are sleepy, and that way you will relearn the association that you once had, which is your bed is the place of sleep.",
      "translationVi": "Nên chỉ trở lại giường khi bạn đã buồn ngủ, và đó là cách bạn học lại sự kết nối bạn đã từng có, giường là nơi để ngủ.",
      "ipaUs": "/soʊ ˈoʊnli ˈrɪtɜːrn tuː ˈbed wen juː ɑːr ˈsliːpi ænd ðæt weɪ juː wɪl ˈrilern ðə ˈəsoʊsieɪʃən ðæt juː ˈwʌns hæd wɪtʃ ɪz jʊər ˈbed ɪz ðə ˈpleɪs əv ˈsliːp/",
      "properNouns": [],
      "keywords": [
        "only",
        "return",
        "sleepy",
        "relearn"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 30,
      "wordTimings": [
        {
          "word": "So",
          "start": 1121.45,
          "end": 1121.598
        },
        {
          "word": "only",
          "start": 1121.598,
          "end": 1121.893
        },
        {
          "word": "return",
          "start": 1121.893,
          "end": 1122.337
        },
        {
          "word": "to",
          "start": 1122.337,
          "end": 1122.484
        },
        {
          "word": "bed",
          "start": 1122.484,
          "end": 1122.706
        },
        {
          "word": "when",
          "start": 1122.706,
          "end": 1123.001
        },
        {
          "word": "you",
          "start": 1123.001,
          "end": 1123.223
        },
        {
          "word": "are",
          "start": 1123.223,
          "end": 1123.445
        },
        {
          "word": "sleepy,",
          "start": 1123.445,
          "end": 1123.977
        },
        {
          "word": "and",
          "start": 1123.977,
          "end": 1124.198
        },
        {
          "word": "that",
          "start": 1124.198,
          "end": 1124.494
        },
        {
          "word": "way",
          "start": 1124.494,
          "end": 1124.716
        },
        {
          "word": "you",
          "start": 1124.716,
          "end": 1124.937
        },
        {
          "word": "will",
          "start": 1124.937,
          "end": 1125.233
        },
        {
          "word": "relearn",
          "start": 1125.233,
          "end": 1125.75
        },
        {
          "word": "the",
          "start": 1125.75,
          "end": 1125.971
        },
        {
          "word": "association",
          "start": 1125.971,
          "end": 1126.784
        },
        {
          "word": "that",
          "start": 1126.784,
          "end": 1127.08
        },
        {
          "word": "you",
          "start": 1127.08,
          "end": 1127.301
        },
        {
          "word": "once",
          "start": 1127.301,
          "end": 1127.597
        },
        {
          "word": "had,",
          "start": 1127.597,
          "end": 1127.907
        },
        {
          "word": "which",
          "start": 1127.907,
          "end": 1128.277
        },
        {
          "word": "is",
          "start": 1128.277,
          "end": 1128.424
        },
        {
          "word": "your",
          "start": 1128.424,
          "end": 1128.72
        },
        {
          "word": "bed",
          "start": 1128.72,
          "end": 1128.941
        },
        {
          "word": "is",
          "start": 1128.941,
          "end": 1129.089
        },
        {
          "word": "the",
          "start": 1129.089,
          "end": 1129.311
        },
        {
          "word": "place",
          "start": 1129.311,
          "end": 1129.68
        },
        {
          "word": "of",
          "start": 1129.68,
          "end": 1129.828
        },
        {
          "word": "sleep.",
          "start": 1129.828,
          "end": 1130.36
        }
      ]
    },
    {
      "orderIndex": 137,
      "startTime": 1130.45,
      "endTime": 1138.7,
      "text": "So the analogy would be, you'd never sit at the dinner table, waiting to get hungry, so why would you lie in bed, waiting to get sleepy?",
      "translationVi": "Một so sánh thế này, bạn sẽ chẳng bao giờ ngồi ở bàn ăn, đợi đến khi bị đói, vậy tại sao bạn lại nằm trên giường chờ đến khi buồn ngủ?",
      "ipaUs": "/soʊ ðə ˈənælədʒi wʊd biː ˈjuːd ˈnevər ˈsɪt æt ðə ˈdɪnər ˈteɪbəl ˈweɪtɪŋ tuː ɡet ˈhʌŋɡri soʊ ˈwaɪ wʊd juː ˈlaɪ ɪn ˈbed ˈweɪtɪŋ tuː ɡet ˈsliːpi/",
      "properNouns": [],
      "keywords": [
        "analogy",
        "never",
        "dinner",
        "table"
      ],
      "explanationAi": "Liệu pháp phản xạ có điều kiện: khi trằn trọc mất ngủ, cần rời khỏi giường sang phòng khác để não bộ không gắn kết chiếc giường với trạng thái tỉnh táo.",
      "tokenCount": 27,
      "wordTimings": [
        {
          "word": "So",
          "start": 1130.45,
          "end": 1130.599
        },
        {
          "word": "the",
          "start": 1130.599,
          "end": 1130.822
        },
        {
          "word": "analogy",
          "start": 1130.822,
          "end": 1131.342
        },
        {
          "word": "would",
          "start": 1131.342,
          "end": 1131.714
        },
        {
          "word": "be,",
          "start": 1131.714,
          "end": 1131.951
        },
        {
          "word": "you'd",
          "start": 1131.951,
          "end": 1132.249
        },
        {
          "word": "never",
          "start": 1132.249,
          "end": 1132.62
        },
        {
          "word": "sit",
          "start": 1132.62,
          "end": 1132.843
        },
        {
          "word": "at",
          "start": 1132.843,
          "end": 1132.992
        },
        {
          "word": "the",
          "start": 1132.992,
          "end": 1133.215
        },
        {
          "word": "dinner",
          "start": 1133.215,
          "end": 1133.661
        },
        {
          "word": "table,",
          "start": 1133.661,
          "end": 1134.122
        },
        {
          "word": "waiting",
          "start": 1134.122,
          "end": 1134.642
        },
        {
          "word": "to",
          "start": 1134.642,
          "end": 1134.791
        },
        {
          "word": "get",
          "start": 1134.791,
          "end": 1135.014
        },
        {
          "word": "hungry,",
          "start": 1135.014,
          "end": 1135.549
        },
        {
          "word": "so",
          "start": 1135.549,
          "end": 1135.697
        },
        {
          "word": "why",
          "start": 1135.697,
          "end": 1135.92
        },
        {
          "word": "would",
          "start": 1135.92,
          "end": 1136.292
        },
        {
          "word": "you",
          "start": 1136.292,
          "end": 1136.515
        },
        {
          "word": "lie",
          "start": 1136.515,
          "end": 1136.738
        },
        {
          "word": "in",
          "start": 1136.738,
          "end": 1136.886
        },
        {
          "word": "bed,",
          "start": 1136.886,
          "end": 1137.199
        },
        {
          "word": "waiting",
          "start": 1137.199,
          "end": 1137.719
        },
        {
          "word": "to",
          "start": 1137.719,
          "end": 1137.868
        },
        {
          "word": "get",
          "start": 1137.868,
          "end": 1138.091
        },
        {
          "word": "sleepy?",
          "start": 1138.091,
          "end": 1138.7
        }
      ]
    },
    {
      "orderIndex": 138,
      "startTime": 1139.54,
      "endTime": 1141.49,
      "text": "Well, thank you for that wake-up call.",
      "translationVi": "Cảm ơn vì sự cảnh tỉnh này.",
      "ipaUs": "/ˈwel ˈθæŋk juː fɔːr ðæt ˈweɪkʌp kɔːl/",
      "properNouns": [],
      "keywords": [
        "well",
        "thank",
        "wake-up",
        "call"
      ],
      "explanationAi": "Nhà báo khoa học David Biello (TED Science Curator) đối thoại đào sâu về các giải pháp thực tế đối phó với chứng mất ngủ và lịch làm việc ca kíp.",
      "tokenCount": 7,
      "wordTimings": [
        {
          "word": "Well,",
          "start": 1139.54,
          "end": 1139.853
        },
        {
          "word": "thank",
          "start": 1139.853,
          "end": 1140.154
        },
        {
          "word": "you",
          "start": 1140.154,
          "end": 1140.334
        },
        {
          "word": "for",
          "start": 1140.334,
          "end": 1140.515
        },
        {
          "word": "that",
          "start": 1140.515,
          "end": 1140.756
        },
        {
          "word": "wake-up",
          "start": 1140.756,
          "end": 1141.117
        },
        {
          "word": "call.",
          "start": 1141.117,
          "end": 1141.49
        }
      ]
    },
    {
      "orderIndex": 139,
      "startTime": 1141.58,
      "endTime": 1142.66,
      "text": "Great job, Matt.",
      "translationVi": "Làm tốt lắm, Matt.",
      "ipaUs": "/ˈɡreɪt ˈdʒɑːb mæt/",
      "properNouns": [],
      "keywords": [
        "great",
        "matt"
      ],
      "explanationAi": "Nhà báo khoa học David Biello (TED Science Curator) đối thoại đào sâu về các giải pháp thực tế đối phó với chứng mất ngủ và lịch làm việc ca kíp.",
      "tokenCount": 3,
      "wordTimings": [
        {
          "word": "Great",
          "start": 1141.58,
          "end": 1141.931
        },
        {
          "word": "job,",
          "start": 1141.931,
          "end": 1142.225
        },
        {
          "word": "Matt.",
          "start": 1142.225,
          "end": 1142.66
        }
      ]
    },
    {
      "orderIndex": 140,
      "startTime": 1142.75,
      "endTime": 1144.95,
      "text": "You're very welcome. Thank you very much.",
      "translationVi": "Không có gì. Cảm ơn các bạn rất nhiều.",
      "ipaUs": "/ˈjʊr ˈveri ˈwelkəm ˈθæŋk juː ˈveri ˈmʌtʃ/",
      "properNouns": [],
      "keywords": [
        "welcome",
        "thank",
        "much"
      ],
      "explanationAi": "Giáo sư Matt Walker diễn giải các cơ chế sinh học phân tử và bằng chứng y khoa lâm sàng về tầm quan trọng sống còn của giấc ngủ đối với con người.",
      "tokenCount": 7,
      "wordTimings": [
        {
          "word": "You're",
          "start": 1142.75,
          "end": 1143.052
        },
        {
          "word": "very",
          "start": 1143.052,
          "end": 1143.294
        },
        {
          "word": "welcome.",
          "start": 1143.294,
          "end": 1143.85
        },
        {
          "word": "Thank",
          "start": 1143.85,
          "end": 1144.152
        },
        {
          "word": "you",
          "start": 1144.152,
          "end": 1144.334
        },
        {
          "word": "very",
          "start": 1144.334,
          "end": 1144.575
        },
        {
          "word": "much.",
          "start": 1144.575,
          "end": 1144.95
        }
      ]
    }
  ],
};
