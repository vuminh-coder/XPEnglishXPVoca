import { MockVideoLesson, VideoQuizData } from "../types";

/**
 * Bilingual Contextual Reading Comprehension Quiz for TED-Ed: The Science of Habits
 * 8 CEFR B2 Questions covering the entire 05:03 animated lecture:
 * Habit definition, Dopamine & Neuroplasticity, Habit Loop, 40% Daily Automation,
 * Environmental Friction, 2005 Transfer Study, and Habit Reversal Training.
 */
export const QUIZ_TED_SCIENCE_HABITS: VideoQuizData = {
  lessonId: "vid_ted_science_habits",
  lessonTitle: "TED-Ed: Why Is It So Hard to Break a Bad Habit? - Shannon Odell",
  totalQuestions: 8,
  xpReward: 40,
  questions: [
    {
        "id": "q_ted_habits_1",
        "question": "What extreme physical strategies do people employ when trying to stop a nail-biting habit, according to Segment 2?",
        "questionEn": "What extreme physical strategies do people employ when trying to stop a nail-biting habit, according to Segment 2?",
        "questionVi": "Những chiến lược vật lý cực đoan nào được mọi người áp dụng khi cố gắng dứt bỏ thói quen cắn móng tay, theo câu 2?",
        "options": [
            "Rubbing chili peppers on cuticles, wearing gloves all day, dipping hands in salt, and imagining bacteria",
            "Surgically removing fingernails and applying permanent synthetic ceramic coatings",
            "Taking prescription sleep medication during peak business hours",
            "Undergoing hypnotherapy sessions in soundproof underwater isolation tanks"
        ],
        "optionsEn": [
            "Rubbing chili peppers on cuticles, wearing gloves all day, dipping hands in salt, and imagining bacteria",
            "Surgically removing fingernails and applying permanent synthetic ceramic coatings",
            "Taking prescription sleep medication during peak business hours",
            "Undergoing hypnotherapy sessions in soundproof underwater isolation tanks"
        ],
        "optionsVi": [
            "Xát ớt vào khóe móng, đeo găng tay cả ngày, nhúng tay vào muối, và tưởng tượng vi khuẩn bò trên tay",
            "Phẫu thuật cắt bỏ móng tay và phủ lớp gốm tổng hợp vĩnh viễn",
            "Uống thuốc ngủ theo toa trong giờ làm việc cao điểm",
            "Tham gia các buổi thôi miên trong bể cách ly dưới nước cách âm"
        ],
        "correctAnswer": 0,
        "explanation": "In Segment 2, the speaker notes people employ strategies like: \"rubbing chili peppers on their cuticles, wearing gloves all day, dipping their hands in salt, and envisioning bacteria crawling on their fingers.\"",
        "explanationEn": "In Segment 2, the speaker notes people employ strategies like: \"rubbing chili peppers on their cuticles, wearing gloves all day, dipping their hands in salt, and envisioning bacteria crawling on their fingers.\"",
        "explanationVi": "Trong câu 2, diễn giả ghi nhận mọi người áp dụng các biện pháp: \"xát ớt vào khóe móng, đeo găng tay cả ngày, nhúng tay vào muối, và tưởng tượng vi khuẩn đang bò trên ngón tay.\"",
        "referenceSegmentIndex": 2,
        "targetedConcept": "Các biện pháp cực đoan đối trị thói quen cắn móng tay (Extreme Habit-Stopping Strategies)",
        "targetedConceptEn": "Extreme Habit-Stopping Strategies",
        "targetedConceptVi": "Các biện pháp cực đoan đối trị thói quen cắn móng tay"
    },
    {
        "id": "q_ted_habits_2",
        "question": "How do scientists formally define a habit in terms of environmental cues and cognitive awareness?",
        "questionEn": "How do scientists formally define a habit in terms of environmental cues and cognitive awareness?",
        "questionVi": "Các nhà khoa học định nghĩa chính thức về thói quen như thế nào xét theo các tín hiệu môi trường và nhận thức tư duy?",
        "options": [
            "Behaviors performed regularly and cued subconsciously in response to environments, locations, or emotional states",
            "Involuntary physical spasms triggered exclusively by acute vitamin B deficiencies",
            "Deliberate moral philosophies calculated through strict mathematical probability models",
            "Temporary genetic anomalies inherited from prehistoric hunter-gatherer ancestors"
        ],
        "optionsEn": [
            "Behaviors performed regularly and cued subconsciously in response to environments, locations, or emotional states",
            "Involuntary physical spasms triggered exclusively by acute vitamin B deficiencies",
            "Deliberate moral philosophies calculated through strict mathematical probability models",
            "Temporary genetic anomalies inherited from prehistoric hunter-gatherer ancestors"
        ],
        "optionsVi": [
            "Hành vi được thực hiện thường xuyên và được kích hoạt trong tiềm thức nhằm phản ứng với môi trường, địa điểm hoặc trạng thái cảm xúc",
            "Các cơn co thắt vật lý không tự chủ bị kích hoạt độc quyền bởi sự thiếu hụt vitamin B cấp tính",
            "Các triết lý đạo đức có chủ đích được tính toán qua các mô hình xác suất toán học nghiêm ngặt",
            "Các dị tật di truyền tạm thời thừa hưởng từ tổ tiên săn bắt hái lượm thời tiền sử"
        ],
        "correctAnswer": 0,
        "explanation": "In Segment 4, scientists define habits as: \"behaviors that are performed regularly, and cued subconsciously in response to certain environments, whether it be a location, time of day, or even an emotional state.\"",
        "explanationEn": "In Segment 4, scientists define habits as: \"behaviors that are performed regularly, and cued subconsciously in response to certain environments, whether it be a location, time of day, or even an emotional state.\"",
        "explanationVi": "Trong câu 4, các nhà khoa học định nghĩa thói quen là: \"những hành vi được thực hiện thường xuyên và được kích hoạt trong tiềm thức nhằm phản ứng lại các bối cảnh nhất định, dù đó là một địa điểm, thời điểm trong ngày hay thậm chí là trạng thái cảm xúc.\"",
        "referenceSegmentIndex": 4,
        "targetedConcept": "Định nghĩa khoa học về thói quen và kích hoạt tiềm thức (Scientific Definition of Habits & Subconscious Cues)",
        "targetedConceptEn": "Scientific Definition of Habits & Subconscious Cues",
        "targetedConceptVi": "Định nghĩa khoa học về thói quen và kích hoạt tiềm thức"
    },
    {
        "id": "q_ted_habits_3",
        "question": "What neurotransmitter is released during positive experiences, and what role does it play in neuroplasticity?",
        "questionEn": "What neurotransmitter is released during positive experiences, and what role does it play in neuroplasticity?",
        "questionVi": "Chất dẫn truyền thần kinh nào được giải phóng trong những trải nghiệm tích cực, và nó đóng vai trò gì trong tính mềm dẻo của hệ thần kinh?",
        "options": [
            "Dopamine, which mediates pleasure and changes how neurons wire and fire",
            "Serotonin, which permanently petrifies all existing synaptic pathways",
            "Cortisol, which shuts down blood circulation to the prefrontal cortex",
            "Melatonin, which immediately triggers deep rapid-eye-movement sleep"
        ],
        "optionsEn": [
            "Dopamine, which mediates pleasure and changes how neurons wire and fire",
            "Serotonin, which permanently petrifies all existing synaptic pathways",
            "Cortisol, which shuts down blood circulation to the prefrontal cortex",
            "Melatonin, which immediately triggers deep rapid-eye-movement sleep"
        ],
        "optionsVi": [
            "Dopamine, chất điều phối cảm giác hưng phấn và thay đổi cách các tế bào thần kinh liên kết và phát tín hiệu",
            "Serotonin, chất làm hóa đá vĩnh viễn tất cả các con đường khớp thần kinh hiện có",
            "Cortisol, chất làm ngưng trệ tuần hoàn máu đến vỏ não trước trán",
            "Melatonin, chất kích hoạt ngay lập tức giấc ngủ mắt chuyển động nhanh sâu"
        ],
        "correctAnswer": 0,
        "explanation": "In Segments 9 & 10, the narrator explains: \"positive experiences can trigger the release of dopamine, a neurotransmitter that mediates feelings of pleasure... a driver of neuroplasticity, meaning it can change how your neurons wire and fire.\"",
        "explanationEn": "In Segments 9 & 10, the narrator explains: \"positive experiences can trigger the release of dopamine, a neurotransmitter that mediates feelings of pleasure... a driver of neuroplasticity, meaning it can change how your neurons wire and fire.\"",
        "explanationVi": "Trong câu 9 & 10, diễn giả giải thích: \"trải nghiệm tích cực kích hoạt giải phóng dopamine, chất dẫn truyền thần kinh điều phối khoái cảm... là động lực của tính mềm dẻo thần kinh, thay đổi cách tế bào thần kinh liên kết và phát xung.\"",
        "referenceSegmentIndex": 9,
        "targetedConcept": "Vai trò của Dopamine và tính mềm dẻo thần kinh (Dopamine and Neuroplasticity in Habit Formation)",
        "targetedConceptEn": "Dopamine and Neuroplasticity in Habit Formation",
        "targetedConceptVi": "Vai trò của Dopamine và tính mềm dẻo thần kinh"
    },
    {
        "id": "q_ted_habits_4",
        "question": "Why do established cue-behavior-reward loops often lead to actions before we can consciously stop them?",
        "questionEn": "Why do established cue-behavior-reward loops often lead to actions before we can consciously stop them?",
        "questionVi": "Tại sao các vòng lặp tín hiệu - hành vi - phần thưởng đã hình thành lại thường dẫn đến hành động trước khi ta kịp ngăn chặn bằng ý thức?",
        "options": [
            "Because they work fast and outpace the slower conscious decision-making process",
            "Because motor muscles operate via an independent cardiovascular nervous system",
            "Because human vocal cords paralyze during moments of habitual reflex",
            "Because auditory nerves fail to register tactile sensations during stress"
        ],
        "optionsEn": [
            "Because they work fast and outpace the slower conscious decision-making process",
            "Because motor muscles operate via an independent cardiovascular nervous system",
            "Because human vocal cords paralyze during moments of habitual reflex",
            "Because auditory nerves fail to register tactile sensations during stress"
        ],
        "optionsVi": [
            "Vì chúng hoạt động rất nhanh và vượt mặt tốc độ của quá trình ra quyết định có ý thức chậm hơn",
            "Vì các cơ vận động hoạt động thông qua một hệ thần kinh tim mạch độc lập",
            "Vì dây thanh quản của con người bị tê liệt trong những khoảnh khắc phản xạ thói quen",
            "Vì các dây thần kinh thính giác không ghi nhận được cảm giác xúc giác khi căng thẳng"
        ],
        "correctAnswer": 0,
        "explanation": "In Segments 14 & 15, the video clarifies: \"Once established, these cue-behavior-reward loops work fast, outpacing the decision-making process. You may find yourself engaging in a habit before you have the chance to notice and stop.\"",
        "explanationEn": "In Segments 14 & 15, the video clarifies: \"Once established, these cue-behavior-reward loops work fast, outpacing the decision-making process. You may find yourself engaging in a habit before you have the chance to notice and stop.\"",
        "explanationVi": "Trong câu 14 & 15, video làm rõ: \"Một khi đã thiết lập, các vòng lặp tín hiệu - hành vi - phần thưởng vận hành rất nhanh, vượt mặt quá trình ra quyết định. Bạn có thể thấy mình thực hiện thói quen trước khi kịp nhận ra và dừng lại.\"",
        "referenceSegmentIndex": 14,
        "targetedConcept": "Vòng lặp thói quen vượt mặt tư duy có ý thức (Habit Loop Outpacing Conscious Decision-Making)",
        "targetedConceptEn": "Habit Loop Outpacing Conscious Decision-Making",
        "targetedConceptVi": "Vòng lặp thói quen vượt mặt tư duy có ý thức"
    },
    {
        "id": "q_ted_habits_5",
        "question": "According to the scientific study cited in Segment 17, what proportion of daily life is spent on automated habits?",
        "questionEn": "According to the scientific study cited in Segment 17, what proportion of daily life is spent on automated habits?",
        "questionVi": "Theo nghiên cứu khoa học được trích dẫn trong câu 17, tỷ lệ thời gian hàng ngày con người dành cho các thói quen tự động là bao nhiêu?",
        "options": [
            "More than 40 percent of our days while minds are occupied with other thoughts",
            "Exactly 12 percent exclusively during nighttime preparation",
            "Less than 2 percent of total waking hours across adulthood",
            "Approximately 85 percent of all physical cellular metabolism"
        ],
        "optionsEn": [
            "More than 40 percent of our days while minds are occupied with other thoughts",
            "Exactly 12 percent exclusively during nighttime preparation",
            "Less than 2 percent of total waking hours across adulthood",
            "Approximately 85 percent of all physical cellular metabolism"
        ],
        "optionsVi": [
            "Hơn 40 phần trăm thời gian mỗi ngày trong khi tâm trí bận rộn với các suy nghĩ khác",
            "Chính xác 12 phần trăm duy nhất trong lúc chuẩn bị ban đêm",
            "Ít hơn 2 phần trăm tổng số giờ thức trong suốt tuổi trưởng thành",
            "Khoảng 85 phần trăm toàn bộ quá trình trao đổi chất tế bào vật lý"
        ],
        "correctAnswer": 0,
        "explanation": "In Segment 17, the study reveals: \"One study estimated that on average, people spend more than 40% of their days performing regularly repeated behaviors while their minds are occupied with other thoughts.\"",
        "explanationEn": "In Segment 17, the study reveals: \"One study estimated that on average, people spend more than 40% of their days performing regularly repeated behaviors while their minds are occupied with other thoughts.\"",
        "explanationVi": "Trong câu 17, nghiên cứu chỉ ra: \"Một nghiên cứu ước tính rằng trung bình, con người dành hơn 40% thời gian mỗi ngày để thực hiện các hành vi lặp đi lặp lại thường xuyên trong khi tâm trí đang bận rộn với những suy nghĩ khác.\"",
        "referenceSegmentIndex": 17,
        "targetedConcept": "Tỷ lệ 40% hành vi tự động trong đời sống (The 40 Percent Daily Automated Routine)",
        "targetedConceptEn": "The 40 Percent Daily Automated Routine",
        "targetedConceptVi": "Tỷ lệ 40% hành vi tự động trong đời sống"
    },
    {
        "id": "q_ted_habits_6",
        "question": "Why do intentions alone frequently fail to change behavior, and what environmental approach is recommended instead?",
        "questionEn": "Why do intentions alone frequently fail to change behavior, and what environmental approach is recommended instead?",
        "questionVi": "Tại sao chỉ riêng ý chí/ý định lại thường thất bại trong việc thay đổi hành vi, và phương pháp can thiệp môi trường nào được khuyến nghị thay thế?",
        "options": [
            "Because habits are cued by spaces, so identifying locations and creating physical obstacles works far better",
            "Because intentions deplete bloodstream glucose levels within three seconds of waking",
            "Because people must hire certified judicial bailiffs to enforce personal household rules",
            "Because written resolutions cause immediate psychological rejection in brain stem receptors"
        ],
        "optionsEn": [
            "Because habits are cued by spaces, so identifying locations and creating physical obstacles works far better",
            "Because intentions deplete bloodstream glucose levels within three seconds of waking",
            "Because people must hire certified judicial bailiffs to enforce personal household rules",
            "Because written resolutions cause immediate psychological rejection in brain stem receptors"
        ],
        "optionsVi": [
            "Vì thói quen được kích hoạt bởi không gian, nên việc nhận diện địa điểm và tạo chướng ngại vật đem lại hiệu quả cao hơn nhiều",
            "Vì ý định làm cạn kiệt lượng đường trong máu trong vòng ba giây sau khi thức dậy",
            "Vì con người phải thuê thừa phát lại tư pháp có chứng chỉ để thực thi nội quy gia đình",
            "Vì các quyết tâm bằng văn bản gây ra sự từ chối tâm lý ngay lập tức ở thụ thể thân não"
        ],
        "correctAnswer": 0,
        "explanation": "In Segments 19 to 23, the speaker explains: \"intentions alone often fail... One of the most effective ways to manage behavior is to identify these locations or times of day. Then try to modify them by changing your routine or creating obstacles that make it more difficult.\"",
        "explanationEn": "In Segments 19 to 23, the speaker explains: \"intentions alone often fail... One of the most effective ways to manage behavior is to identify these locations or times of day. Then try to modify them by changing your routine or creating obstacles that make it more difficult.\"",
        "explanationVi": "Trong các câu 19 đến 23, diễn giả giải thích: \"chỉ riêng ý định thường thất bại... Một trong những cách hiệu quả nhất là nhận diện địa điểm/thời điểm trong ngày, rồi điều chỉnh bằng cách thay đổi nếp sinh hoạt hoặc tạo rào cản khiến việc thực hiện khó hơn.\"",
        "referenceSegmentIndex": 23,
        "targetedConcept": "Sự bất lực của ý chí đơn thuần & can thiệp môi trường (Intentions Failure & Environmental Friction)",
        "targetedConceptEn": "Intentions Failure & Environmental Friction",
        "targetedConceptVi": "Sự bất lực của ý chí đơn thuần & can thiệp môi trường"
    },
    {
        "id": "q_ted_habits_7",
        "question": "What critical behavioral finding did the 2005 university transfer study reveal regarding students' routines?",
        "questionEn": "What critical behavioral finding did the 2005 university transfer study reveal regarding students' routines?",
        "questionVi": "Nghiên cứu sinh viên đại học chuyển trường năm 2005 đã hé lộ phát hiện hành vi quan trọng nào liên quan đến thói quen của họ?",
        "options": [
            "When no longer surrounded by old environments and routines, even their strongest habits changed significantly",
            "Transferring colleges permanently impaired students' cognitive capacity for reading comprehension",
            "Students universally retained identical television viewing hours regardless of geographic location",
            "Physical exercise habits vanished completely upon entering new academic dormitories"
        ],
        "optionsEn": [
            "When no longer surrounded by old environments and routines, even their strongest habits changed significantly",
            "Transferring colleges permanently impaired students' cognitive capacity for reading comprehension",
            "Students universally retained identical television viewing hours regardless of geographic location",
            "Physical exercise habits vanished completely upon entering new academic dormitories"
        ],
        "optionsVi": [
            "Khi không còn ở trong môi trường và nếp sinh hoạt cũ, ngay cả những thói quen ăn sâu nhất của họ cũng thay đổi rõ rệt",
            "Việc chuyển trường đại học làm suy giảm vĩnh viễn năng lực đọc hiểu của sinh viên",
            "Sinh viên duy trì số giờ xem TV hoàn toàn giống nhau bất kể vị trí địa lý",
            "Thói quen tập thể dục biến mất hoàn toàn khi bước vào ký túc xá học thuật mới"
        ],
        "correctAnswer": 0,
        "explanation": "In Segments 25 & 26, the research showed: \"When students were no longer around old environments and routines, their habits, even the strong ones, significantly changed.\"",
        "explanationEn": "In Segments 25 & 26, the research showed: \"When students were no longer around old environments and routines, their habits, even the strong ones, significantly changed.\"",
        "explanationVi": "Trong câu 25 & 26, nghiên cứu chỉ ra: \"Khi sinh viên không còn ở trong môi trường và nếp sinh hoạt cũ, thói quen của họ, ngay cả những thói quen ăn sâu nhất, đã thay đổi rõ rệt.\"",
        "referenceSegmentIndex": 26,
        "targetedConcept": "Nghiên cứu sinh viên chuyển trường 2005 (The 2005 Student Relocation Habit Study)",
        "targetedConceptEn": "The 2005 Student Relocation Habit Study",
        "targetedConceptVi": "Nghiên cứu sinh viên chuyển trường 2005"
    },
    {
        "id": "q_ted_habits_8",
        "question": "What is the core principle of Habit Reversal Training developed in the 1970s, as illustrated with a fidget toy?",
        "questionEn": "What is the core principle of Habit Reversal Training developed in the 1970s, as illustrated with a fidget toy?",
        "questionVi": "Nguyên lý cốt lõi của Liệu pháp Đảo ngược Thói quen phát triển từ thập niên 1970 là gì, như được minh họa với món đồ chơi fidget toy?",
        "options": [
            "Replacing a harmful habit with a less detrimental behavior at the exact moment the urge strikes",
            "Punishing the individual with severe monetary fines whenever an impulse occurs",
            "Completely suppressing all emotional sensations through total digital detox isolation",
            "Avoiding all electronic correspondence permanently to eliminate workplace stress"
        ],
        "optionsEn": [
            "Replacing a harmful habit with a less detrimental behavior at the exact moment the urge strikes",
            "Punishing the individual with severe monetary fines whenever an impulse occurs",
            "Completely suppressing all emotional sensations through total digital detox isolation",
            "Avoiding all electronic correspondence permanently to eliminate workplace stress"
        ],
        "optionsVi": [
            "Thay thế thói quen gây hại bằng một hành vi ít gây hại hơn ngay tại khoảnh khắc xung động trỗi dậy",
            "Phạt tài chính nghiêm khắc cá nhân đó mỗi khi có một thôi thúc xuất hiện",
            "Kìm nén hoàn toàn mọi cảm giác xúc cảm thông qua việc cai nghiện thiết bị số cô lập tuyệt đối",
            "Tránh xa hoàn toàn các thư từ điện tử vĩnh viễn để loại trừ căng thẳng công sở"
        ],
        "correctAnswer": 0,
        "explanation": "In Segments 28 to 30, the speaker explains: \"the aim is to change a habit by replacing it with another one that’s less detrimental... if you tend to bite your nails at work, preemptively keep a fidget toy at your desk... use the toy when you feel the urge.\"",
        "explanationEn": "In Segments 28 to 30, the speaker explains: \"the aim is to change a habit by replacing it with another one that’s less detrimental... if you tend to bite your nails at work, preemptively keep a fidget toy at your desk... use the toy when you feel the urge.\"",
        "explanationVi": "Trong các câu 28 đến 30, diễn giả giải thích: \"mục tiêu là thay thế thói quen bằng một hành vi khác ít gây hại hơn... nếu bạn hay cắn móng tay ở nơi làm việc, hãy chủ động để sẵn đồ chơi fidget toy... và dùng nó khi cảm thấy thôi thúc muốn cắn móng tay.\"",
        "referenceSegmentIndex": 28,
        "targetedConcept": "Phương pháp đảo ngược thói quen và hành vi thay thế (Habit Reversal Training & Competing Responses)",
        "targetedConceptEn": "Habit Reversal Training & Competing Responses",
        "targetedConceptVi": "Phương pháp đảo ngược thói quen và hành vi thay thế"
    }
],
  generatedBy: "CONTEXTUAL_FALLBACK",
};

/**
 * TED-Ed: The Science of Habits (Why Is It So Hard to Break a Bad Habit? - Shannon Odell)
 * Slug: ted-ed-how-to-build-a-habit-science-of-habits
 * YouTube ID: wr6fQ4KpbRM (1,480,637 views)
 * Category: cat_ted_ed (TED-Ed & Tư Duy Sâu)
 * 100% Calibrated Verbatim from Official TED-Ed YouTube Subtitles
 * Full Master Coverage: 32 Segments across all 05:03 (303 seconds)
 */
export const LESSON_TED_SCIENCE_HABITS: MockVideoLesson = {
  id: "vid_ted_science_habits",
  slug: "ted-ed-how-to-build-a-habit-science-of-habits",
  title: "TED-Ed: Why Is It So Hard to Break a Bad Habit? - Shannon Odell",
  description: "Nhà khoa học thần kinh Shannon Odell trên kênh TED-Ed giải mã cơ chế sinh học đằng sau thói quen: cách dopamine định hình tính mềm dẻo thần kinh (neuroplasticity), tại sao vòng lặp tín hiệu - hành vi - phần thưởng lại vượt mặt ý thức, nghiên cứu sinh viên chuyển trường 2005 về sức mạnh của môi trường, và liệu pháp đảo ngược thói quen (habit reversal training) giúp thay đổi hành vi bền vững.",
  sourceType: "YOUTUBE",
  externalId: "wr6fQ4KpbRM",
  thumbnailUrl: "https://img.youtube.com/vi/wr6fQ4KpbRM/hqdefault.jpg",
  durationSeconds: 303,
  durationFormatted: "05:03",
  cefrLevel: "B2",
  supportedTypes: "BOTH",
  categoryId: "cat_ted_ed",
  categorySlug: "ted-ed",
  categoryName: "TED-Ed & Tư Duy Sâu",
  accent: "en-US",
  wpmSpeed: 150,
  viewCount: 1480637,
  studyCount: 112000,
  quiz: QUIZ_TED_SCIENCE_HABITS,
  segments: [
    {
      "orderIndex": 1,
      "startTime": 6.95,
      "endTime": 11.88,
      "text": "Billions of people deal with a nail-biting habit at some point in their lives.",
      "translationVi": "Hàng tỷ người trên thế giới từng phải đối mặt với thói quen cắn móng tay vào một thời điểm nào đó trong đời.",
      "ipaUs": "/ˈbɪljənz əv ˈpiːpl diːl wɪð ə neɪl ˈbaɪtɪŋ ˈhæbɪt æt sʌm pɔɪnt ɪn ðer laɪvz/",
      "properNouns": [],
      "keywords": [
        "deal with",
        "nail-biting",
        "at some point",
        "habit"
      ],
      "explanationAi": "Cụm 'deal with' có nghĩa là đối phó hoặc xử lý một vấn đề nan giải; 'nail-biting habit' là thói quen cắn móng tay thường gặp khi lo âu.",
      "tokenCount": 14,
      "wordTimings": [{"word":"Billions","start":6.95,"end":7.65},{"word":"of","start":7.65,"end":7.8},{"word":"people","start":7.8,"end":8.26},{"word":"deal","start":8.26,"end":8.56},{"word":"with","start":8.56,"end":8.86},{"word":"a","start":8.86,"end":9.01},{"word":"nail-biting","start":9.01,"end":9.77},{"word":"habit","start":9.77,"end":10.14},{"word":"at","start":10.14,"end":10.3},{"word":"some","start":10.3,"end":10.6},{"word":"point","start":10.6,"end":10.98},{"word":"in","start":10.98,"end":11.13},{"word":"their","start":11.13,"end":11.51},{"word":"lives.","start":11.51,"end":11.88}]
    },
    {
      "orderIndex": 2,
      "startTime": 12.01,
      "endTime": 24.87,
      "text": "Many will go to great lengths to try to stop, employing strategies like rubbing chili peppers on their cuticles, wearing gloves all day, dipping their hands in salt, and envisioning bacteria crawling on their fingers.",
      "translationVi": "Nhiều người sẵn sàng làm đủ mọi cách để cố từ bỏ, áp dụng các biện pháp như xát ớt vào khóe móng, đeo găng tay cả ngày, nhúng tay vào muối, hay tưởng tượng vi khuẩn đang bò trên ngón tay.",
      "ipaUs": "/ˈmeni wɪl ɡoʊ tuː ɡreɪt leŋkθs tuː traɪ tuː stɑːp ɪmˈplɔɪɪŋ ˈstrætədʒiz laɪk ˈrʌbɪŋ ˈtʃɪli ˈpepərz ɑːn ðer ˈkjuːtɪklz ˈwerɪŋ ɡlʌvz ɔːl deɪ ˈdɪpɪŋ ðer hændz ɪn sɔːlt ænd ɪnˈvɪʒnɪŋ bækˈtɪriə ˈkrɔːlɪŋ ɑːn ðer ˈfɪŋɡərz/",
      "properNouns": [],
      "keywords": [
        "go to great lengths",
        "employing strategies",
        "cuticles",
        "envisioning bacteria"
      ],
      "explanationAi": "Thành ngữ 'go to great lengths' nghĩa là dốc toàn lực làm mọi cách; 'cuticles' là phần biểu bì da quanh viền móng tay.",
      "tokenCount": 35,
      "wordTimings": [{"word":"Many","start":12.01,"end":12.26},{"word":"will","start":12.26,"end":12.51},{"word":"go","start":12.51,"end":12.64},{"word":"to","start":12.64,"end":12.77},{"word":"great","start":12.77,"end":13.08},{"word":"lengths","start":13.08,"end":13.52},{"word":"to","start":13.52,"end":13.65},{"word":"try","start":13.65,"end":13.84},{"word":"to","start":13.84,"end":13.97},{"word":"stop,","start":13.97,"end":14.22},{"word":"employing","start":14.22,"end":14.8},{"word":"strategies","start":14.8,"end":15.44},{"word":"like","start":15.44,"end":15.7},{"word":"rubbing","start":15.7,"end":16.15},{"word":"chili","start":16.15,"end":16.47},{"word":"peppers","start":16.47,"end":16.92},{"word":"on","start":16.92,"end":17.05},{"word":"their","start":17.05,"end":17.37},{"word":"cuticles,","start":17.37,"end":17.89},{"word":"wearing","start":17.89,"end":18.36},{"word":"gloves","start":18.36,"end":18.77},{"word":"all","start":18.77,"end":18.97},{"word":"day,","start":18.97,"end":19.17},{"word":"dipping","start":19.17,"end":19.65},{"word":"their","start":19.65,"end":19.98},{"word":"hands","start":19.98,"end":20.32},{"word":"in","start":20.32,"end":20.45},{"word":"salt,","start":20.45,"end":20.73},{"word":"and","start":20.73,"end":21},{"word":"envisioning","start":21,"end":22},{"word":"bacteria","start":22,"end":22.73},{"word":"crawling","start":22.73,"end":23.46},{"word":"on","start":23.46,"end":23.64},{"word":"their","start":23.64,"end":24.09},{"word":"fingers.","start":24.09,"end":24.87}]
    },
    {
      "orderIndex": 3,
      "startTime": 25.06,
      "endTime": 32.96,
      "text": "And while not all of us are nail-biters, most of us do have a habit we'd like to kick. So what's the best way to break one?",
      "translationVi": "Và dẫu không phải ai trong chúng ta cũng cắn móng tay, hầu hết chúng ta đều có một thói quen muốn từ bỏ. Vậy đâu là cách tốt nhất để phá vỡ một thói quen xấu?",
      "ipaUs": "/ænd waɪl nɑːt ɔːl əv ʌs ɑːr neɪl ˈbaɪtərz moʊst əv ʌs duː hæv ə ˈhæbɪt wid laɪk tuː kɪk soʊ wʌts ðə best weɪ tuː breɪk wʌn/",
      "properNouns": [],
      "keywords": [
        "nail-biters",
        "habit we'd like to kick",
        "break a habit"
      ],
      "explanationAi": "'Kick a habit' và 'break a habit' là hai thành ngữ đồng nghĩa chỉ việc dứt bỏ thành công một thói quen tiêu cực.",
      "tokenCount": 27,
      "wordTimings": [{"word":"And","start":25.06,"end":25.29},{"word":"while","start":25.29,"end":25.66},{"word":"not","start":25.66,"end":25.88},{"word":"all","start":25.88,"end":26.1},{"word":"of","start":26.1,"end":26.25},{"word":"us","start":26.25,"end":26.39},{"word":"are","start":26.39,"end":26.62},{"word":"nail-biters,","start":26.62,"end":27.36},{"word":"most","start":27.36,"end":27.75},{"word":"of","start":27.75,"end":27.95},{"word":"us","start":27.95,"end":28.15},{"word":"do","start":28.15,"end":28.35},{"word":"have","start":28.35,"end":28.74},{"word":"a","start":28.74,"end":28.94},{"word":"habit","start":28.94,"end":29.43},{"word":"we'd","start":29.43,"end":29.83},{"word":"like","start":29.83,"end":30.23},{"word":"to","start":30.23,"end":30.42},{"word":"kick.","start":30.42,"end":30.94},{"word":"So","start":30.94,"end":31.08},{"word":"what's","start":31.08,"end":31.48},{"word":"the","start":31.48,"end":31.68},{"word":"best","start":31.68,"end":31.95},{"word":"way","start":31.95,"end":32.15},{"word":"to","start":32.15,"end":32.28},{"word":"break","start":32.28,"end":32.62},{"word":"one?","start":32.62,"end":32.96}]
    },
    {
      "orderIndex": 4,
      "startTime": 33.14,
      "endTime": 45.04,
      "text": "Scientists define habits as behaviors that are performed regularly, and cued subconsciously in response to certain environments, whether it be a location, time of day, or even an emotional state.",
      "translationVi": "Các nhà khoa học định nghĩa thói quen là những hành vi được thực hiện thường xuyên và được kích hoạt trong tiềm thức nhằm phản ứng lại các bối cảnh nhất định, dù đó là một địa điểm, thời điểm trong ngày hay thậm chí là trạng thái cảm xúc.",
      "ipaUs": "/ˈsaɪəntɪsts dɪˈfaɪn ˈhæbɪts æz bɪˈheɪvjərz ðæt ɑːr pərˈfɔːrmd ˈreɡjələrli ænd kjuːd sʌbˈkɑːnʃəsli ɪn rɪˈspɑːns tuː ˈsɜːrtn ɪnˈvaɪrənmənts ˈweðər ɪt biː ə loʊˈkeɪʃn taɪm əv deɪ ɔːr ˈiːvn ən ɪˈmoʊʃənl steɪt/",
      "properNouns": [],
      "keywords": [
        "define habits",
        "cued subconsciously",
        "in response to",
        "emotional state"
      ],
      "explanationAi": "'Cued subconsciously' miêu tả hành vi được kích hoạt tự động ngoài tầm kiểm soát của ý thức bởi các tác nhân kích thích môi trường.",
      "tokenCount": 30,
      "wordTimings": [{"word":"Scientists","start":33.14,"end":33.95},{"word":"define","start":33.95,"end":34.38},{"word":"habits","start":34.38,"end":34.8},{"word":"as","start":34.8,"end":34.95},{"word":"behaviors","start":34.95,"end":35.59},{"word":"that","start":35.59,"end":35.87},{"word":"are","start":35.87,"end":36.09},{"word":"performed","start":36.09,"end":36.73},{"word":"regularly,","start":36.73,"end":37.37},{"word":"and","start":37.37,"end":37.58},{"word":"cued","start":37.58,"end":37.87},{"word":"subconsciously","start":37.87,"end":38.88},{"word":"in","start":38.88,"end":39.03},{"word":"response","start":39.03,"end":39.6},{"word":"to","start":39.6,"end":39.75},{"word":"certain","start":39.75,"end":40.25},{"word":"environments,","start":40.25,"end":41.12},{"word":"whether","start":41.12,"end":41.65},{"word":"it","start":41.65,"end":41.8},{"word":"be","start":41.8,"end":41.95},{"word":"a","start":41.95,"end":42.1},{"word":"location,","start":42.1,"end":42.7},{"word":"time","start":42.7,"end":43.01},{"word":"of","start":43.01,"end":43.16},{"word":"day,","start":43.16,"end":43.38},{"word":"or","start":43.38,"end":43.53},{"word":"even","start":43.53,"end":43.84},{"word":"an","start":43.84,"end":43.99},{"word":"emotional","start":43.99,"end":44.66},{"word":"state.","start":44.66,"end":45.04}]
    },
    {
      "orderIndex": 5,
      "startTime": 45.25,
      "endTime": 56.64,
      "text": "They can include simple actions like picking your hair when stressed, but also more complex practices ingrained in daily routines, like staying up late or brewing your coffee in the morning.",
      "translationVi": "Chúng có thể bao gồm các hành động đơn giản như giật tóc khi căng thẳng, nhưng cũng có thể là những thói quen phức tạp hơn đã ăn sâu vào nếp sống hàng ngày, như thức khuya hay pha cà phê vào mỗi sáng.",
      "ipaUs": "/ðeɪ kæn ɪnˈkluːd ˈsɪmpl ˈækʃnz laɪk ˈpɪkɪŋ jʊər her wen strest bʌt ˈɔːlsoʊ mɔːr ˈkɑːmpleks ˈpræktɪsɪz ɪnˈɡreɪnd ɪn ˈdeɪli ruːˈtiːnz laɪk ˈsteɪɪŋ ʌp leɪt ɔːr ˈbruːɪŋ jʊər ˈkɔːfi ɪn ðə ˈmɔːrnɪŋ/",
      "properNouns": [],
      "keywords": [
        "simple actions",
        "ingrained in daily routines",
        "staying up late",
        "brewing coffee"
      ],
      "explanationAi": "Tính từ 'ingrained' có nghĩa là ăn sâu bám rễ, trở thành một phần cố hữu và khó xóa bỏ trong tiềm thức.",
      "tokenCount": 31,
      "wordTimings": [{"word":"They","start":45.25,"end":45.49},{"word":"can","start":45.49,"end":45.67},{"word":"include","start":45.67,"end":46.1},{"word":"simple","start":46.1,"end":46.46},{"word":"actions","start":46.46,"end":46.88},{"word":"like","start":46.88,"end":47.12},{"word":"picking","start":47.12,"end":47.55},{"word":"your","start":47.55,"end":47.79},{"word":"hair","start":47.79,"end":48.03},{"word":"when","start":48.03,"end":48.27},{"word":"stressed,","start":48.27,"end":48.75},{"word":"but","start":48.75,"end":49.02},{"word":"also","start":49.02,"end":49.38},{"word":"more","start":49.38,"end":49.73},{"word":"complex","start":49.73,"end":50.36},{"word":"practices","start":50.36,"end":51.16},{"word":"ingrained","start":51.16,"end":51.96},{"word":"in","start":51.96,"end":52.14},{"word":"daily","start":52.14,"end":52.59},{"word":"routines,","start":52.59,"end":53.3},{"word":"like","start":53.3,"end":53.58},{"word":"staying","start":53.58,"end":54.06},{"word":"up","start":54.06,"end":54.2},{"word":"late","start":54.2,"end":54.48},{"word":"or","start":54.48,"end":54.62},{"word":"brewing","start":54.62,"end":55.11},{"word":"your","start":55.11,"end":55.39},{"word":"coffee","start":55.39,"end":55.8},{"word":"in","start":55.8,"end":55.94},{"word":"the","start":55.94,"end":56.15},{"word":"morning.","start":56.15,"end":56.64}]
    },
    {
      "orderIndex": 6,
      "startTime": 56.84,
      "endTime": 62.11,
      "text": "If you do something frequently, without much deliberation, then it’s likely a habit.",
      "translationVi": "Nếu bạn làm điều gì đó thường xuyên mà không cần nhiều sự đắn đo suy nghĩ, thì rất có thể đó là một thói quen.",
      "ipaUs": "/ɪf juː duː ˈsʌmθɪŋ ˈfriːkwəntli wɪðˈaʊt mʌtʃ dɪˌlɪbəˈreɪʃn ðen ɪts ˈlaɪkli ə ˈhæbɪt/",
      "properNouns": [],
      "keywords": [
        "frequently",
        "without much deliberation",
        "likely a habit"
      ],
      "explanationAi": "'Without much deliberation' chỉ trạng thái hành động theo phản xạ tự nhiên mà không cần cân nhắc hay đắn đo lý trí.",
      "tokenCount": 13,
      "wordTimings": [{"word":"If","start":56.84,"end":56.98},{"word":"you","start":56.98,"end":57.19},{"word":"do","start":57.19,"end":57.33},{"word":"something","start":57.33,"end":57.96},{"word":"frequently,","start":57.96,"end":58.66},{"word":"without","start":58.66,"end":59.15},{"word":"much","start":59.15,"end":59.43},{"word":"deliberation,","start":59.43,"end":60.26},{"word":"then","start":60.26,"end":60.59},{"word":"it’s","start":60.59,"end":60.92},{"word":"likely","start":60.92,"end":61.4},{"word":"a","start":61.4,"end":61.57},{"word":"habit.","start":61.57,"end":62.11}]
    },
    {
      "orderIndex": 7,
      "startTime": 62.27,
      "endTime": 68.25,
      "text": "They form because at some point your brain learns that the behavior is beneficial.",
      "translationVi": "Thói quen hình thành bởi vì tại một thời điểm nào đó, não bộ của bạn nhận ra rằng hành vi đó mang lại lợi ích.",
      "ipaUs": "/ðeɪ fɔːrm bɪˈkəz æt sʌm pɔɪnt jʊər breɪn lɜːrnz ðæt ðə bɪˈheɪvjər ɪz ˌbenɪˈfɪʃl/",
      "properNouns": [],
      "keywords": [
        "they form",
        "at some point",
        "brain learns",
        "beneficial"
      ],
      "explanationAi": "Não bộ hoạt động theo nguyên lý củng cố tích cực: một hành vi chỉ trở thành thói quen khi não cảm nhận được giá trị bù đắp (beneficial).",
      "tokenCount": 14,
      "wordTimings": [{"word":"They","start":62.27,"end":62.62},{"word":"form","start":62.62,"end":62.98},{"word":"because","start":62.98,"end":63.6},{"word":"at","start":63.6,"end":63.78},{"word":"some","start":63.78,"end":64.13},{"word":"point","start":64.13,"end":64.58},{"word":"your","start":64.58,"end":64.93},{"word":"brain","start":64.93,"end":65.38},{"word":"learns","start":65.38,"end":65.91},{"word":"that","start":65.91,"end":66.27},{"word":"the","start":66.27,"end":66.54},{"word":"behavior","start":66.54,"end":67.25},{"word":"is","start":67.25,"end":67.43},{"word":"beneficial.","start":67.43,"end":68.25}]
    },
    {
      "orderIndex": 8,
      "startTime": 68.37,
      "endTime": 77.93,
      "text": "Let's say after opening a stressful email, you bite your nails. This is rewarding, as it’s enough to focus your attention, curbing your email fueled anxiety.",
      "translationVi": "Giả sử sau khi mở một email gây căng thẳng, bạn cắn móng tay. Hành động này mang lại cảm giác được đền đáp vì nó đủ sức thu hút sự chú ý của bạn, giúp kiềm chế nỗi âu lo do email gây ra.",
      "ipaUs": "/lets seɪ ˈæftər ˈoʊpnɪŋ ə ˈstresfl ˈiːmeɪl juː baɪt jʊər neɪlz ðɪs ɪz rɪˈwɔːrdɪŋ æz ɪts ɪˈnʌf tuː ˈfoʊkəs jʊər əˈtenʃn ˈkɜːrbɪŋ jʊər ˈiːmeɪl fjuːəld æŋˈzaɪəti/",
      "properNouns": [],
      "keywords": [
        "stressful email",
        "rewarding",
        "focus attention",
        "curbing anxiety"
      ],
      "explanationAi": "Động từ 'curb' nghĩa là kìm hãm hoặc ngăn chặn; 'email-fueled anxiety' miêu tả cảm giác lo âu bùng phát từ áp lực công việc.",
      "tokenCount": 26,
      "wordTimings": [{"word":"Let's","start":68.37,"end":68.64},{"word":"say","start":68.64,"end":68.83},{"word":"after","start":68.83,"end":69.15},{"word":"opening","start":69.15,"end":69.6},{"word":"a","start":69.6,"end":69.73},{"word":"stressful","start":69.73,"end":70.3},{"word":"email,","start":70.3,"end":70.62},{"word":"you","start":70.62,"end":70.82},{"word":"bite","start":70.82,"end":71.07},{"word":"your","start":71.07,"end":71.33},{"word":"nails.","start":71.33,"end":71.73},{"word":"This","start":71.73,"end":72.01},{"word":"is","start":72.01,"end":72.15},{"word":"rewarding,","start":72.15,"end":72.77},{"word":"as","start":72.77,"end":72.91},{"word":"it’s","start":72.91,"end":73.19},{"word":"enough","start":73.19,"end":73.6},{"word":"to","start":73.6,"end":73.74},{"word":"focus","start":73.74,"end":74.09},{"word":"your","start":74.09,"end":74.36},{"word":"attention,","start":74.36,"end":74.99},{"word":"curbing","start":74.99,"end":75.71},{"word":"your","start":75.71,"end":76.13},{"word":"email","start":76.13,"end":76.64},{"word":"fueled","start":76.64,"end":77.27},{"word":"anxiety.","start":77.27,"end":77.93}]
    },
    {
      "orderIndex": 9,
      "startTime": 78.05,
      "endTime": 86.18,
      "text": "Within your brain, positive experiences can trigger the release of dopamine, a neurotransmitter that mediates feelings of pleasure.",
      "translationVi": "Bên trong não bộ của bạn, những trải nghiệm tích cực có thể kích hoạt giải phóng dopamine — một chất dẫn truyền thần kinh điều phối cảm giác hưng phấn.",
      "ipaUs": "/wɪðˈɪn jʊər breɪn ˈpɑːzətɪv ɪkˈspɪriənsɪz kæn ˈtrɪɡər ðə rɪˈliːs əv ˈdoʊpəmiːn ə ˈnjʊroʊtrænzˌmɪtər ðæt ˈmiːdieɪts ˈfiːlɪŋz əv ˈpleʒər/",
      "properNouns": [],
      "keywords": [
        "trigger release",
        "dopamine",
        "neurotransmitter",
        "mediates pleasure"
      ],
      "explanationAi": "'Dopamine' là chất dẫn truyền thần kinh trung ương gắn liền với hệ thống khen thưởng và động lực học tập của não bộ.",
      "tokenCount": 18,
      "wordTimings": [{"word":"Within","start":78.05,"end":78.45},{"word":"your","start":78.45,"end":78.72},{"word":"brain,","start":78.72,"end":79.07},{"word":"positive","start":79.07,"end":79.62},{"word":"experiences","start":79.62,"end":80.38},{"word":"can","start":80.38,"end":80.59},{"word":"trigger","start":80.59,"end":81.07},{"word":"the","start":81.07,"end":81.28},{"word":"release","start":81.28,"end":81.76},{"word":"of","start":81.76,"end":81.9},{"word":"dopamine,","start":81.9,"end":82.45},{"word":"a","start":82.45,"end":82.6},{"word":"neurotransmitter","start":82.6,"end":83.8},{"word":"that","start":83.8,"end":84.1},{"word":"mediates","start":84.1,"end":84.7},{"word":"feelings","start":84.7,"end":85.29},{"word":"of","start":85.29,"end":85.44},{"word":"pleasure.","start":85.44,"end":86.18}]
    },
    {
      "orderIndex": 10,
      "startTime": 86.48,
      "endTime": 94.44,
      "text": "Dopamine is also a driver of neuroplasticity, meaning it can change how your neurons wire and fire.",
      "translationVi": "Dopamine cũng là một yếu tố thúc đẩy tính mềm dẻo của hệ thần kinh, nghĩa là nó có thể thay đổi cách các tế bào thần kinh liên kết và phát tín hiệu.",
      "ipaUs": "/ˈdoʊpəmiːn ɪz ˈɔːlsoʊ ə ˈdraɪvər əv ˌnjʊroʊplæˈstɪsəti ˈmiːnɪŋ ɪt kæn tʃeɪndʒ haʊ jʊər ˈnjʊrɑːnz ˈwaɪər ænd ˈfaɪər/",
      "properNouns": [],
      "keywords": [
        "driver of neuroplasticity",
        "neurons",
        "wire and fire"
      ],
      "explanationAi": "Nguyên lý thần kinh học nổi tiếng của Donald Hebb: 'Neurons that fire together, wire together' (các tế bào thần kinh kích hoạt cùng nhau sẽ liên kết với nhau).",
      "tokenCount": 17,
      "wordTimings": [{"word":"Dopamine","start":86.48,"end":87.37},{"word":"is","start":87.37,"end":87.57},{"word":"also","start":87.57,"end":87.96},{"word":"a","start":87.96,"end":88.16},{"word":"driver","start":88.16,"end":88.75},{"word":"of","start":88.75,"end":88.94},{"word":"neuroplasticity,","start":88.94,"end":90.42},{"word":"meaning","start":90.42,"end":91.05},{"word":"it","start":91.05,"end":91.23},{"word":"can","start":91.23,"end":91.5},{"word":"change","start":91.5,"end":92.04},{"word":"how","start":92.04,"end":92.31},{"word":"your","start":92.31,"end":92.67},{"word":"neurons","start":92.67,"end":93.31},{"word":"wire","start":93.31,"end":93.67},{"word":"and","start":93.67,"end":93.94},{"word":"fire.","start":93.94,"end":94.44}]
    },
    {
      "orderIndex": 11,
      "startTime": 94.7,
      "endTime": 101.31,
      "text": "Your brain builds connections that link the reward with the behavior, driving you to repeat it.",
      "translationVi": "Não bộ xây dựng các liên kết nối kết phần thưởng với hành vi, thôi thúc bạn lặp lại hành vi đó.",
      "ipaUs": "/jʊər breɪn bɪldz kəˈnekʃnz ðæt lɪŋk ðə rɪˈwɔːrd wɪð ðə bɪˈheɪvjər ˈdraɪvɪŋ juː tuː rɪˈpiːt ɪt/",
      "properNouns": [],
      "keywords": [
        "builds connections",
        "link reward with behavior",
        "driving you to repeat"
      ],
      "explanationAi": "Cơ chế củng cố liên kết (reinforcement connection) củng cố mạch dẫn truyền thần kinh khiến hành vi dần trở thành phản xạ vô thức.",
      "tokenCount": 16,
      "wordTimings": [{"word":"Your","start":94.7,"end":95.12},{"word":"brain","start":95.12,"end":95.52},{"word":"builds","start":95.52,"end":96.01},{"word":"connections","start":96.01,"end":96.89},{"word":"that","start":96.89,"end":97.22},{"word":"link","start":97.22,"end":97.54},{"word":"the","start":97.54,"end":97.78},{"word":"reward","start":97.78,"end":98.26},{"word":"with","start":98.26,"end":98.58},{"word":"the","start":98.58,"end":98.83},{"word":"behavior,","start":98.83,"end":99.47},{"word":"driving","start":99.47,"end":100.11},{"word":"you","start":100.11,"end":100.39},{"word":"to","start":100.39,"end":100.57},{"word":"repeat","start":100.57,"end":101.12},{"word":"it.","start":101.12,"end":101.31}]
    },
    {
      "orderIndex": 12,
      "startTime": 101.51,
      "endTime": 106.29,
      "text": "It also starts associating the behavior with other cues, like your environment.",
      "translationVi": "Nó cũng bắt đầu liên kết hành vi đó với các tín hiệu khác, chẳng hạn như môi trường xung quanh bạn.",
      "ipaUs": "/ɪt ˈɔːlsoʊ stɑːrts əˈsoʊʃieɪtɪŋ ðə bɪˈheɪvjər wɪð ˈʌðər kjuːz laɪk jʊər ɪnˈvaɪrənmənt/",
      "properNouns": [],
      "keywords": [
        "associating behavior",
        "cues",
        "environment"
      ],
      "explanationAi": "Não bộ mở rộng vòng liên kết sang các yếu tố ngoại cảnh (contextual stimuli), biến không gian quen thuộc thành tín hiệu kích hoạt hành vi.",
      "tokenCount": 12,
      "wordTimings": [{"word":"It","start":101.51,"end":101.66},{"word":"also","start":101.66,"end":101.95},{"word":"starts","start":101.95,"end":102.39},{"word":"associating","start":102.39,"end":103.2},{"word":"the","start":103.2,"end":103.42},{"word":"behavior","start":103.42,"end":104.01},{"word":"with","start":104.01,"end":104.3},{"word":"other","start":104.3,"end":104.67},{"word":"cues,","start":104.67,"end":104.96},{"word":"like","start":104.96,"end":105.25},{"word":"your","start":105.25,"end":105.55},{"word":"environment.","start":105.55,"end":106.29}]
    },
    {
      "orderIndex": 13,
      "startTime": 106.41,
      "endTime": 117.17,
      "text": "Eventually, all it takes is the context of sitting at your desk to subconsciously trigger a nail-biting habit—no stressful email or sense of relief required.",
      "translationVi": "Rốt cuộc, tất cả những gì cần chỉ là bối cảnh ngồi tại bàn làm việc để kích hoạt thói quen cắn móng tay trong tiềm thức — mà chẳng cần đến email gây căng thẳng hay cảm giác nhẹ nhõm nào nữa.",
      "ipaUs": "/ɪˈventʃuəli ɔːl ɪt teɪks ɪz ðə ˈkɑːntekst əv ˈsɪtɪŋ æt jʊər desk tuː sʌbˈkɑːnʃəsli ˈtrɪɡər ə neɪl ˈbaɪtɪŋ ˈhæbɪt noʊ ˈstresfl ˈiːmeɪl ɔːr sens əv rɪˈliːf rɪˈkwaɪərd/",
      "properNouns": [],
      "keywords": [
        "all it takes",
        "context of sitting at desk",
        "subconsciously trigger",
        "sense of relief"
      ],
      "explanationAi": "Hiện tượng thói quen bị tách rời khỏi mục đích ban đầu (habit independence): thói quen tự vận hành chỉ dựa trên tín hiệu bối cảnh.",
      "tokenCount": 25,
      "wordTimings": [{"word":"Eventually,","start":106.41,"end":107.26},{"word":"all","start":107.26,"end":107.52},{"word":"it","start":107.52,"end":107.69},{"word":"takes","start":107.69,"end":108.13},{"word":"is","start":108.13,"end":108.3},{"word":"the","start":108.3,"end":108.56},{"word":"context","start":108.56,"end":109.17},{"word":"of","start":109.17,"end":109.34},{"word":"sitting","start":109.34,"end":109.95},{"word":"at","start":109.95,"end":110.12},{"word":"your","start":110.12,"end":110.47},{"word":"desk","start":110.47,"end":110.82},{"word":"to","start":110.82,"end":110.97},{"word":"subconsciously","start":110.97,"end":112.07},{"word":"trigger","start":112.07,"end":112.61},{"word":"a","start":112.61,"end":112.77},{"word":"nail-biting","start":112.77,"end":113.44},{"word":"habit—no","start":113.44,"end":114.1},{"word":"stressful","start":114.1,"end":114.81},{"word":"email","start":114.81,"end":115.21},{"word":"or","start":115.21,"end":115.37},{"word":"sense","start":115.37,"end":115.76},{"word":"of","start":115.76,"end":115.92},{"word":"relief","start":115.92,"end":116.4},{"word":"required.","start":116.4,"end":117.17}]
    },
    {
      "orderIndex": 14,
      "startTime": 117.64,
      "endTime": 126.19,
      "text": "Once established, these cue-behavior-reward loops work fast, outpacing the decision-making process.",
      "translationVi": "Một khi đã được thiết lập, các vòng lặp tín hiệu - hành vi - phần thưởng này vận hành rất nhanh, vượt mặt cả quá trình đưa ra quyết định có ý thức.",
      "ipaUs": "/wʌns ɪˈstæblɪʃt ðiːz kjuː bɪˈheɪvjər rɪˈwɔːrd luːps wɜːrk fæst aʊtˈpeɪsɪŋ ðə dɪˈsɪʒn ˈmeɪkɪŋ ˈprɑːses/",
      "properNouns": [],
      "keywords": [
        "once established",
        "cue-behavior-reward loops",
        "outpacing decision-making"
      ],
      "explanationAi": "Động từ 'outpace' nghĩa là chạy nhanh hơn, vượt xa tốc độ xử lý chậm rãi của vỏ não trước trán (prefrontal cortex).",
      "tokenCount": 11,
      "wordTimings": [{"word":"Once","start":117.64,"end":118.21},{"word":"established,","start":118.21,"end":119.52},{"word":"these","start":119.52,"end":120.11},{"word":"cue-behavior-reward","start":120.11,"end":122.12},{"word":"loops","start":122.12,"end":122.71},{"word":"work","start":122.71,"end":123.19},{"word":"fast,","start":123.19,"end":123.66},{"word":"outpacing","start":123.66,"end":124.37},{"word":"the","start":124.37,"end":124.6},{"word":"decision-making","start":124.6,"end":125.7},{"word":"process.","start":125.7,"end":126.19}]
    },
    {
      "orderIndex": 15,
      "startTime": 126.31,
      "endTime": 131.38,
      "text": "You may find yourself engaging in a habit before you have the chance to notice and stop.",
      "translationVi": "Bạn có thể thấy mình đang thực hiện một thói quen trước cả khi kịp nhận thức và dừng lại.",
      "ipaUs": "/juː meɪ faɪnd jʊərˈself ɪnˈɡeɪdʒɪŋ ɪn ə ˈhæbɪt bɪˈfɔːr juː hæv ðə tʃæns tuː ˈnoʊtɪs ænd stɑːp/",
      "properNouns": [],
      "keywords": [
        "engaging in a habit",
        "chance to notice",
        "stop"
      ],
      "explanationAi": "Cụm 'engaging in a habit' diễn tả hành vi tự động khởi phát trước khi ý thức kịp can thiệp.",
      "tokenCount": 17,
      "wordTimings": [{"word":"You","start":126.31,"end":126.47},{"word":"may","start":126.47,"end":126.65},{"word":"find","start":126.65,"end":126.9},{"word":"yourself","start":126.9,"end":127.38},{"word":"engaging","start":127.38,"end":127.87},{"word":"in","start":127.87,"end":127.99},{"word":"a","start":127.99,"end":128.11},{"word":"habit","start":128.11,"end":128.42},{"word":"before","start":128.42,"end":128.9},{"word":"you","start":128.9,"end":129.14},{"word":"have","start":129.14,"end":129.46},{"word":"the","start":129.46,"end":129.7},{"word":"chance","start":129.7,"end":130.18},{"word":"to","start":130.18,"end":130.34},{"word":"notice","start":130.34,"end":130.82},{"word":"and","start":130.82,"end":131.06},{"word":"stop.","start":131.06,"end":131.38}]
    },
    {
      "orderIndex": 16,
      "startTime": 131.53,
      "endTime": 142.93,
      "text": "But this can be a good thing because not all habits are bad. They’re stored memories of what’s worked in the past, which allow you to take swift action in the present.",
      "translationVi": "Nhưng điều này có thể là một điều tốt, bởi không phải mọi thói quen đều xấu. Chúng là những ký ức lưu trữ về những điều từng hiệu quả trong quá khứ, giúp bạn hành động nhanh chóng trong hiện tại.",
      "ipaUs": "/bʌt ðɪs kæn biː ə ɡʊd θɪŋ bɪˈkəz nɑːt ɔːl ˈhæbɪts ɑːr bæd ðer stɔːrd ˈmeməriz əv wʌts wɜːrkt ɪn ðə pæst wɪtʃ əˈlaʊ juː tuː teɪk swɪft ˈækʃn ɪn ðə ˈpreznt/",
      "properNouns": [],
      "keywords": [
        "not all habits bad",
        "stored memories",
        "swift action",
        "in the present"
      ],
      "explanationAi": "Dưới góc nhìn tiến hóa, thói quen là cơ chế lưu trữ giải pháp hành vi tối ưu để sinh tồn mà không tiêu hao nhiều năng lượng tư duy.",
      "tokenCount": 32,
      "wordTimings": [{"word":"But","start":131.53,"end":131.88},{"word":"this","start":131.88,"end":132.21},{"word":"can","start":132.21,"end":132.46},{"word":"be","start":132.46,"end":132.63},{"word":"a","start":132.63,"end":132.79},{"word":"good","start":132.79,"end":133.13},{"word":"thing","start":133.13,"end":133.55},{"word":"because","start":133.55,"end":134.13},{"word":"not","start":134.13,"end":134.38},{"word":"all","start":134.38,"end":134.63},{"word":"habits","start":134.63,"end":135.13},{"word":"are","start":135.13,"end":135.38},{"word":"bad.","start":135.38,"end":135.88},{"word":"They’re","start":135.88,"end":136.39},{"word":"stored","start":136.39,"end":136.82},{"word":"memories","start":136.82,"end":137.39},{"word":"of","start":137.39,"end":137.54},{"word":"what’s","start":137.54,"end":137.97},{"word":"worked","start":137.97,"end":138.4},{"word":"in","start":138.4,"end":138.55},{"word":"the","start":138.55,"end":138.76},{"word":"past,","start":138.76,"end":139.18},{"word":"which","start":139.18,"end":139.62},{"word":"allow","start":139.62,"end":140.07},{"word":"you","start":140.07,"end":140.34},{"word":"to","start":140.34,"end":140.52},{"word":"take","start":140.52,"end":140.88},{"word":"swift","start":140.88,"end":141.32},{"word":"action","start":141.32,"end":141.86},{"word":"in","start":141.86,"end":142.04},{"word":"the","start":142.04,"end":142.31},{"word":"present.","start":142.31,"end":142.93}]
    },
    {
      "orderIndex": 17,
      "startTime": 143.08,
      "endTime": 153.21,
      "text": "One study estimated that on average, people spend more than 40% of their days performing regularly repeated behaviors while their minds are occupied with other thoughts.",
      "translationVi": "Một nghiên cứu ước tính rằng trung bình, con người dành hơn 40% thời gian mỗi ngày để thực hiện các hành vi lặp đi lặp lại thường xuyên trong khi tâm trí đang bận rộn với những suy nghĩ khác.",
      "ipaUs": "/wʌn ˈstʌdi ˈestɪmeɪtɪd ðæt ɑːn ˈævərɪdʒ ˈpiːpl spend mɔːr ðæn ˈfɔːrti pərˈsent əv ðer deɪz pərˈfɔːrmɪŋ ˈreɡjələrli rɪˈpiːtɪd bɪˈheɪvjərz waɪl ðer maɪndz ɑːr ˈɑːkjupaɪd wɪð ˈʌðər θɔːts/",
      "properNouns": [],
      "keywords": [
        "on average",
        "more than 40%",
        "repeated behaviors",
        "occupied with other thoughts"
      ],
      "explanationAi": "Số liệu nghiên cứu nổi tiếng từ Đại học Duke của Wendy Wood: hơn 40% hành vi thường nhật diễn ra tự động theo thói quen.",
      "tokenCount": 26,
      "wordTimings": [{"word":"One","start":143.08,"end":143.4},{"word":"study","start":143.4,"end":143.76},{"word":"estimated","start":143.76,"end":144.41},{"word":"that","start":144.41,"end":144.7},{"word":"on","start":144.7,"end":144.84},{"word":"average,","start":144.84,"end":145.35},{"word":"people","start":145.35,"end":145.79},{"word":"spend","start":145.79,"end":146.15},{"word":"more","start":146.15,"end":146.44},{"word":"than","start":146.44,"end":146.74},{"word":"40%","start":146.74,"end":146.88},{"word":"of","start":146.88,"end":147.03},{"word":"their","start":147.03,"end":147.39},{"word":"days","start":147.39,"end":147.69},{"word":"performing","start":147.69,"end":148.42},{"word":"regularly","start":148.42,"end":149.07},{"word":"repeated","start":149.07,"end":149.66},{"word":"behaviors","start":149.66,"end":150.31},{"word":"while","start":150.31,"end":150.66},{"word":"their","start":150.66,"end":151},{"word":"minds","start":151,"end":151.35},{"word":"are","start":151.35,"end":151.55},{"word":"occupied","start":151.55,"end":152.1},{"word":"with","start":152.1,"end":152.38},{"word":"other","start":152.38,"end":152.72},{"word":"thoughts.","start":152.72,"end":153.21}]
    },
    {
      "orderIndex": 18,
      "startTime": 153.33,
      "endTime": 159.63,
      "text": "A seemingly automated morning routine, for example, saves you both time and precious mental energy.",
      "translationVi": "Chẳng hạn, một nếp sinh hoạt buổi sáng tưởng chừng như tự động sẽ giúp bạn tiết kiệm cả thời gian lẫn nguồn năng lượng tư duy quý báu.",
      "ipaUs": "/ə ˈsiːmɪŋli ˈɔːtəmeɪtɪd ˈmɔːrnɪŋ ruːˈtiːn fɔːr ɪɡˈzæmpl seɪvz juː boʊθ taɪm ænd ˈpreʃəs ˈmentl ˈenərdʒi/",
      "properNouns": [],
      "keywords": [
        "seemingly automated",
        "morning routine",
        "precious mental energy"
      ],
      "explanationAi": "'Automated morning routine' giúp giải phóng tải trọng nhận thức (cognitive load) để dành năng lượng cho các quyết định sáng tạo phức tạp trong ngày.",
      "tokenCount": 15,
      "wordTimings": [{"word":"A","start":153.33,"end":153.41},{"word":"seemingly","start":153.41,"end":154},{"word":"automated","start":154,"end":154.6},{"word":"morning","start":154.6,"end":155.07},{"word":"routine,","start":155.07,"end":155.53},{"word":"for","start":155.53,"end":155.73},{"word":"example,","start":155.73,"end":156.19},{"word":"saves","start":156.19,"end":156.62},{"word":"you","start":156.62,"end":156.87},{"word":"both","start":156.87,"end":157.21},{"word":"time","start":157.21,"end":157.54},{"word":"and","start":157.54,"end":157.8},{"word":"precious","start":157.8,"end":158.47},{"word":"mental","start":158.47,"end":158.98},{"word":"energy.","start":158.98,"end":159.63}]
    },
    {
      "orderIndex": 19,
      "startTime": 159.85,
      "endTime": 169.71,
      "text": "Still, many people have habits that no longer serve them. Yet research shows that intentions alone often fail to lead to long-term behavior change.",
      "translationVi": "Tuy nhiên, nhiều người vẫn duy trì những thói quen không còn đem lại lợi ích. Thế nhưng nghiên cứu chỉ ra rằng chỉ riêng ý định thôi thì thường thất bại trong việc tạo ra sự thay đổi hành vi dài hạn.",
      "ipaUs": "/stɪl ˈmeni ˈpiːpl hæv ˈhæbɪts ðæt noʊ ˈlɔːŋɡər sɜːrv ðem jet rɪˈsɜːrtʃ ʃoʊz ðæt ɪnˈtenʃnz əˈloʊn ˈɔːfn feɪl tuː liːd tuː lɔːŋ tɜːrm bɪˈheɪvjər tʃeɪndʒ/",
      "properNouns": [],
      "keywords": [
        "no longer serve them",
        "intentions alone fail",
        "long-term behavior change"
      ],
      "explanationAi": "'No longer serve someone' là thành ngữ chỉ điều gì đó không còn hữu ích; 'intentions alone fail' nhấn mạnh khoảng cách lớn giữa ý chí và hành động thực tế.",
      "tokenCount": 24,
      "wordTimings": [{"word":"Still,","start":159.85,"end":160.32},{"word":"many","start":160.32,"end":160.62},{"word":"people","start":160.62,"end":161.08},{"word":"have","start":161.08,"end":161.38},{"word":"habits","start":161.38,"end":161.83},{"word":"that","start":161.83,"end":162.13},{"word":"no","start":162.13,"end":162.28},{"word":"longer","start":162.28,"end":162.73},{"word":"serve","start":162.73,"end":163.11},{"word":"them.","start":163.11,"end":163.58},{"word":"Yet","start":163.58,"end":163.82},{"word":"research","start":163.82,"end":164.48},{"word":"shows","start":164.48,"end":164.9},{"word":"that","start":164.9,"end":165.23},{"word":"intentions","start":165.23,"end":166.05},{"word":"alone","start":166.05,"end":166.46},{"word":"often","start":166.46,"end":166.88},{"word":"fail","start":166.88,"end":167.21},{"word":"to","start":167.21,"end":167.37},{"word":"lead","start":167.37,"end":167.71},{"word":"to","start":167.71,"end":167.87},{"word":"long-term","start":167.87,"end":168.54},{"word":"behavior","start":168.54,"end":169.21},{"word":"change.","start":169.21,"end":169.71}]
    },
    {
      "orderIndex": 20,
      "startTime": 169.92,
      "endTime": 178.9,
      "text": "This isn’t to say you can’t break a habit. Rather, by understanding the basis of habits, you can create better plans for changing them.",
      "translationVi": "Điều này không có nghĩa là bạn không thể từ bỏ một thói quen. Thay vào đó, bằng cách hiểu rõ nền tảng của thói quen, bạn có thể lập ra những kế hoạch tốt hơn để thay đổi chúng.",
      "ipaUs": "/ðɪs ˈɪznt tuː seɪ juː kænt breɪk ə ˈhæbɪt ˈræðər baɪ ˌʌndərˈstændɪŋ ðə ˈbeɪsɪs əv ˈhæbɪts juː kæn kriˈeɪt ˈbetər plænz fɔːr ˈtʃeɪndʒɪŋ ðem/",
      "properNouns": [],
      "keywords": [
        "break a habit",
        "basis of habits",
        "create better plans"
      ],
      "explanationAi": "'Understanding the basis' là chìa khóa khoa học giúp thay thế nỗ lực ý chí mù quáng bằng các chiến lược tâm lý có căn cứ vững chắc.",
      "tokenCount": 24,
      "wordTimings": [{"word":"This","start":169.92,"end":170.24},{"word":"isn’t","start":170.24,"end":170.63},{"word":"to","start":170.63,"end":170.79},{"word":"say","start":170.79,"end":171.03},{"word":"you","start":171.03,"end":171.27},{"word":"can’t","start":171.27,"end":171.67},{"word":"break","start":171.67,"end":172.07},{"word":"a","start":172.07,"end":172.23},{"word":"habit.","start":172.23,"end":172.63},{"word":"Rather,","start":172.63,"end":173.13},{"word":"by","start":173.13,"end":173.3},{"word":"understanding","start":173.3,"end":174.4},{"word":"the","start":174.4,"end":174.66},{"word":"basis","start":174.66,"end":175.08},{"word":"of","start":175.08,"end":175.25},{"word":"habits,","start":175.25,"end":175.76},{"word":"you","start":175.76,"end":175.99},{"word":"can","start":175.99,"end":176.23},{"word":"create","start":176.23,"end":176.7},{"word":"better","start":176.7,"end":177.18},{"word":"plans","start":177.18,"end":177.57},{"word":"for","start":177.57,"end":177.81},{"word":"changing","start":177.81,"end":178.44},{"word":"them.","start":178.44,"end":178.9}]
    },
    {
      "orderIndex": 21,
      "startTime": 179.2,
      "endTime": 192.42,
      "text": "For example, we know habits are often cued by environments and routines. Lying in bed may cause you to endlessly scroll through your phone, or watching TV on the couch may lead you to grab a sugary snack.",
      "translationVi": "Chẳng hạn, chúng ta biết rằng thói quen thường được kích hoạt bởi môi trường và nếp sinh hoạt. Nằm trên giường có thể khiến bạn lướt điện thoại không ngừng, hoặc xem TV trên ghế sofa có thể khiến bạn với tay lấy đồ ăn vặt nhiều đường.",
      "ipaUs": "/fɔːr ɪɡˈzæmpl wiː noʊ ˈhæbɪts ɑːr ˈɔːfn kjuːd baɪ ɪnˈvaɪrənmənts ænd ruːˈtiːnz ˈlaɪɪŋ ɪn bed meɪ kɔːz juː tuː ˈendləsli skroʊl θruː jʊər foʊn ɔːr ˈwɑːtʃɪŋ ˌtiː ˈviː ɑːn ðə kaʊtʃ meɪ liːd juː tuː ɡræb ə ˈʃʊɡəri snæk/",
      "properNouns": [],
      "keywords": [
        "cued by environments",
        "endlessly scroll",
        "couch",
        "sugary snack"
      ],
      "explanationAi": "Hai ví dụ điển hình về thói quen xấu thời hiện đại gắn chặt với bối cảnh: nằm trên giường gắn với lướt điện thoại, ngồi sofa gắn với ăn vặt.",
      "tokenCount": 38,
      "wordTimings": [{"word":"For","start":179.2,"end":179.56},{"word":"example,","start":179.56,"end":180.16},{"word":"we","start":180.16,"end":180.34},{"word":"know","start":180.34,"end":180.68},{"word":"habits","start":180.68,"end":181.2},{"word":"are","start":181.2,"end":181.46},{"word":"often","start":181.46,"end":181.89},{"word":"cued","start":181.89,"end":182.23},{"word":"by","start":182.23,"end":182.41},{"word":"environments","start":182.41,"end":183.44},{"word":"and","start":183.44,"end":183.7},{"word":"routines.","start":183.7,"end":184.39},{"word":"Lying","start":184.39,"end":184.76},{"word":"in","start":184.76,"end":184.91},{"word":"bed","start":184.91,"end":185.14},{"word":"may","start":185.14,"end":185.36},{"word":"cause","start":185.36,"end":185.74},{"word":"you","start":185.74,"end":185.96},{"word":"to","start":185.96,"end":186.11},{"word":"endlessly","start":186.11,"end":186.79},{"word":"scroll","start":186.79,"end":187.24},{"word":"through","start":187.24,"end":187.76},{"word":"your","start":187.76,"end":188.06},{"word":"phone,","start":188.06,"end":188.43},{"word":"or","start":188.43,"end":188.59},{"word":"watching","start":188.59,"end":189.23},{"word":"TV","start":189.23,"end":189.39},{"word":"on","start":189.39,"end":189.55},{"word":"the","start":189.55,"end":189.78},{"word":"couch","start":189.78,"end":190.18},{"word":"may","start":190.18,"end":190.42},{"word":"lead","start":190.42,"end":190.74},{"word":"you","start":190.74,"end":190.97},{"word":"to","start":190.97,"end":191.13},{"word":"grab","start":191.13,"end":191.45},{"word":"a","start":191.45,"end":191.61},{"word":"sugary","start":191.61,"end":192.08},{"word":"snack.","start":192.08,"end":192.42}]
    },
    {
      "orderIndex": 22,
      "startTime": 192.54,
      "endTime": 198.99,
      "text": "One of the most effective ways to manage behavior is to identify these locations or times of day.",
      "translationVi": "Một trong những cách hiệu quả nhất để kiểm soát hành vi là nhận diện chính xác các địa điểm hoặc thời điểm này trong ngày.",
      "ipaUs": "/wʌn əv ðə moʊst ɪˈfektɪv weɪz tuː ˈmænɪdʒ bɪˈheɪvjər ɪz tuː aɪˈdentɪfaɪ ðiːz loʊˈkeɪʃnz ɔːr taɪmz əv deɪ/",
      "properNouns": [],
      "keywords": [
        "effective ways",
        "manage behavior",
        "identify locations",
        "times of day"
      ],
      "explanationAi": "Bước đầu tiên trong thay đổi hành vi là 'self-awareness' (tự nhận thức): xác định chính xác các điểm kích hoạt không gian và thời gian.",
      "tokenCount": 18,
      "wordTimings": [{"word":"One","start":192.54,"end":192.7},{"word":"of","start":192.7,"end":192.84},{"word":"the","start":192.84,"end":193.06},{"word":"most","start":193.06,"end":193.35},{"word":"effective","start":193.35,"end":194},{"word":"ways","start":194,"end":194.29},{"word":"to","start":194.29,"end":194.43},{"word":"manage","start":194.43,"end":194.86},{"word":"behavior","start":194.86,"end":195.44},{"word":"is","start":195.44,"end":195.63},{"word":"to","start":195.63,"end":195.81},{"word":"identify","start":195.81,"end":196.56},{"word":"these","start":196.56,"end":197.03},{"word":"locations","start":197.03,"end":197.87},{"word":"or","start":197.87,"end":198.05},{"word":"times","start":198.05,"end":198.52},{"word":"of","start":198.52,"end":198.71},{"word":"day.","start":198.71,"end":198.99}]
    },
    {
      "orderIndex": 23,
      "startTime": 199.15,
      "endTime": 207.76,
      "text": "Then try to modify them by changing your routine or creating obstacles that make it more difficult to perform the habit in that space.",
      "translationVi": "Sau đó hãy cố gắng điều chỉnh chúng bằng cách thay đổi nếp sinh hoạt hoặc tạo ra các chướng ngại vật khiến việc thực hiện thói quen trong không gian đó trở nên khó khăn hơn.",
      "ipaUs": "/ðen traɪ tuː ˈmɑːdɪfaɪ ðem baɪ ˈtʃeɪndʒɪŋ jʊər ruːˈtiːn ɔːr kriˈeɪtɪŋ ˈɑːbstəklz ðæt meɪk ɪt mɔːr ˈdɪfɪkəlt tuː pərˈfɔːrm ðə ˈhæbɪt ɪn ðæt speɪs/",
      "properNouns": [],
      "keywords": [
        "modify them",
        "changing routine",
        "creating obstacles",
        "more difficult"
      ],
      "explanationAi": "Nguyên lý tạo lực cản ma sát (adding friction): đặt chướng ngại vật khiến thói quen xấu đòi hỏi nhiều công sức hơn, làm giảm khả năng thực hiện tự động.",
      "tokenCount": 24,
      "wordTimings": [{"word":"Then","start":199.15,"end":199.47},{"word":"try","start":199.47,"end":199.71},{"word":"to","start":199.71,"end":199.87},{"word":"modify","start":199.87,"end":200.34},{"word":"them","start":200.34,"end":200.66},{"word":"by","start":200.66,"end":200.82},{"word":"changing","start":200.82,"end":201.45},{"word":"your","start":201.45,"end":201.77},{"word":"routine","start":201.77,"end":202.32},{"word":"or","start":202.32,"end":202.46},{"word":"creating","start":202.46,"end":202.99},{"word":"obstacles","start":202.99,"end":203.59},{"word":"that","start":203.59,"end":203.85},{"word":"make","start":203.85,"end":204.12},{"word":"it","start":204.12,"end":204.25},{"word":"more","start":204.25,"end":204.52},{"word":"difficult","start":204.52,"end":205.11},{"word":"to","start":205.11,"end":205.25},{"word":"perform","start":205.25,"end":205.71},{"word":"the","start":205.71,"end":205.91},{"word":"habit","start":205.91,"end":206.24},{"word":"in","start":206.24,"end":206.49},{"word":"that","start":206.49,"end":207},{"word":"space.","start":207,"end":207.76}]
    },
    {
      "orderIndex": 24,
      "startTime": 207.95,
      "endTime": 215.98,
      "text": "Moving, switching jobs, or even starting a new schedule, are particularly great times to break a habit or build a new one.",
      "translationVi": "Chuyển nhà, đổi công việc, hay thậm chí bắt đầu một lịch trình mới là những thời điểm đặc biệt tuyệt vời để dứt bỏ một thói quen cũ hoặc xây dựng một thói quen mới.",
      "ipaUs": "/ˈmuːvɪŋ ˈswɪtʃɪŋ dʒɑːbz ɔːr ˈiːvn ˈstɑːrtɪŋ ə njuː ˈskedʒuːl ɑːr pərˈtɪkjələrli ɡreɪt taɪmz tuː breɪk ə ˈhæbɪt ɔːr bɪld ə njuː wʌn/",
      "properNouns": [],
      "keywords": [
        "moving",
        "switching jobs",
        "new schedule",
        "great times"
      ],
      "explanationAi": "Hiệu ứng khởi đầu mới (Fresh Start Effect): sự xáo trộn môi trường sống làm đứt gãy chuỗi tín hiệu cũ, mở ra cơ hội vàng tái cấu trúc hành vi.",
      "tokenCount": 22,
      "wordTimings": [{"word":"Moving,","start":207.95,"end":208.43},{"word":"switching","start":208.43,"end":209.14},{"word":"jobs,","start":209.14,"end":209.45},{"word":"or","start":209.45,"end":209.61},{"word":"even","start":209.61,"end":209.93},{"word":"starting","start":209.93,"end":210.56},{"word":"a","start":210.56,"end":210.71},{"word":"new","start":210.71,"end":210.95},{"word":"schedule,","start":210.95,"end":211.58},{"word":"are","start":211.58,"end":211.82},{"word":"particularly","start":211.82,"end":212.76},{"word":"great","start":212.76,"end":213.16},{"word":"times","start":213.16,"end":213.55},{"word":"to","start":213.55,"end":213.71},{"word":"break","start":213.71,"end":214.1},{"word":"a","start":214.1,"end":214.26},{"word":"habit","start":214.26,"end":214.65},{"word":"or","start":214.65,"end":214.81},{"word":"build","start":214.81,"end":215.21},{"word":"a","start":215.21,"end":215.36},{"word":"new","start":215.36,"end":215.6},{"word":"one.","start":215.6,"end":215.98}]
    },
    {
      "orderIndex": 25,
      "startTime": 216.21,
      "endTime": 224.79,
      "text": "One 2005 study tracked university students’ exercising, reading, and TV watching habits before and after they transferred schools.",
      "translationVi": "Một nghiên cứu năm 2005 đã theo dõi thói quen tập thể dục, đọc sách và xem TV của các sinh viên đại học trước và sau khi họ chuyển trường.",
      "ipaUs": "/wʌn ˈtwenti oʊ faɪv ˈstʌdi trækt ˌjuːnɪˈvɜːrsəti ˈstuːdnts ˈeksərsaɪzɪŋ ˈriːdɪŋ ænd ˌtiː ˈviː ˈwɑːtʃɪŋ ˈhæbɪts bɪˈfɔːr ænd ˈæftər ðeɪ trænsˈfɜːrd skuːlz/",
      "properNouns": [],
      "keywords": [
        "2005 study",
        "tracked university students",
        "transferred schools"
      ],
      "explanationAi": "Nghiên cứu kinh điển của Wood, Tam & Witt (2005) về tác động của việc thay đổi hoàn cảnh địa lý đối với sức mạnh của thói quen.",
      "tokenCount": 18,
      "wordTimings": [{"word":"One","start":216.21,"end":216.47},{"word":"2005","start":216.47,"end":216.81},{"word":"study","start":216.81,"end":217.23},{"word":"tracked","start":217.23,"end":217.83},{"word":"university","start":217.83,"end":218.68},{"word":"students’","start":218.68,"end":219.36},{"word":"exercising,","start":219.36,"end":220.22},{"word":"reading,","start":220.22,"end":220.74},{"word":"and","start":220.74,"end":220.96},{"word":"TV","start":220.96,"end":221.11},{"word":"watching","start":221.11,"end":221.71},{"word":"habits","start":221.71,"end":222.16},{"word":"before","start":222.16,"end":222.61},{"word":"and","start":222.61,"end":222.83},{"word":"after","start":222.83,"end":223.2},{"word":"they","start":223.2,"end":223.5},{"word":"transferred","start":223.5,"end":224.32},{"word":"schools.","start":224.32,"end":224.79}]
    },
    {
      "orderIndex": 26,
      "startTime": 224.91,
      "endTime": 232.7,
      "text": "When students were no longer around old environments and routines, their habits, even the strong ones, significantly changed.",
      "translationVi": "Khi các sinh viên không còn ở trong môi trường và nếp sinh hoạt cũ, thói quen của họ — ngay cả những thói quen ăn sâu nhất — đã thay đổi rõ rệt.",
      "ipaUs": "/wen ˈstuːdnts wɜːr noʊ ˈlɔːŋɡər əˈraʊnd oʊld ɪnˈvaɪrənmənts ænd ruːˈtiːnz ðer ˈhæbɪts ˈiːvn ðə strɔːŋ wʌnz sɪɡˈnɪfɪkəntli tʃeɪndʒd/",
      "properNouns": [],
      "keywords": [
        "no longer around",
        "old environments",
        "even strong ones",
        "significantly changed"
      ],
      "explanationAi": "'Significantly changed' chứng minh thói quen phụ thuộc mật thiết vào tín hiệu ngoại cảnh; khi tín hiệu biến mất, liên kết thói quen suy yếu.",
      "tokenCount": 18,
      "wordTimings": [{"word":"When","start":224.91,"end":225.17},{"word":"students","start":225.17,"end":225.75},{"word":"were","start":225.75,"end":226.03},{"word":"no","start":226.03,"end":226.17},{"word":"longer","start":226.17,"end":226.6},{"word":"around","start":226.6,"end":227.03},{"word":"old","start":227.03,"end":227.25},{"word":"environments","start":227.25,"end":228.11},{"word":"and","start":228.11,"end":228.32},{"word":"routines,","start":228.32,"end":228.89},{"word":"their","start":228.89,"end":229.27},{"word":"habits,","start":229.27,"end":229.73},{"word":"even","start":229.73,"end":230.04},{"word":"the","start":230.04,"end":230.27},{"word":"strong","start":230.27,"end":230.73},{"word":"ones,","start":230.73,"end":231.03},{"word":"significantly","start":231.03,"end":232.03},{"word":"changed.","start":232.03,"end":232.7}]
    },
    {
      "orderIndex": 27,
      "startTime": 232.9,
      "endTime": 239.47,
      "text": "For behaviors like nail-biting or hair-pulling, a practice called habit reversal training can be helpful.",
      "translationVi": "Đối với các hành vi như cắn móng tay hay giật tóc, một phương pháp mang tên 'huấn luyện đảo ngược thói quen' có thể rất hữu ích.",
      "ipaUs": "/fɔːr bɪˈheɪvjərz laɪk neɪl ˈbaɪtɪŋ ɔːr her ˈpʊlɪŋ ə ˈpræktɪs kɔːld ˈhæbɪt rɪˈvɜːrsl ˈtreɪnɪŋ kæn biː ˈhelpfl/",
      "properNouns": [],
      "keywords": [
        "nail-biting",
        "hair-pulling",
        "habit reversal training"
      ],
      "explanationAi": "'Habit reversal training' (HRT) là liệu pháp hành vi tiêu chuẩn vàng trong tâm lý học lâm sàng để điều trị các tật giật cơ và thói quen lặp lại.",
      "tokenCount": 15,
      "wordTimings": [{"word":"For","start":232.9,"end":233.12},{"word":"behaviors","start":233.12,"end":233.81},{"word":"like","start":233.81,"end":234.11},{"word":"nail-biting","start":234.11,"end":234.87},{"word":"or","start":234.87,"end":235.02},{"word":"hair-pulling,","start":235.02,"end":235.86},{"word":"a","start":235.86,"end":236.01},{"word":"practice","start":236.01,"end":236.61},{"word":"called","start":236.61,"end":237.06},{"word":"habit","start":237.06,"end":237.43},{"word":"reversal","start":237.43,"end":238.03},{"word":"training","start":238.03,"end":238.63},{"word":"can","start":238.63,"end":238.85},{"word":"be","start":238.85,"end":239},{"word":"helpful.","start":239,"end":239.47}]
    },
    {
      "orderIndex": 28,
      "startTime": 239.59,
      "endTime": 248.08,
      "text": "Developed by psychologists in the 1970s, the aim is to change a habit by replacing it with another one that’s less detrimental.",
      "translationVi": "Được các nhà tâm lý học phát triển vào thập niên 1970, mục tiêu của phương pháp là thay đổi một thói quen bằng cách thế chỗ nó bằng một hành vi khác ít gây hại hơn.",
      "ipaUs": "/dɪˈveləpt baɪ saɪˈkɑːlədʒɪsts ɪn ðə ˈnaɪntiːn ˈsevəntiz ði eɪm ɪz tuː tʃeɪndʒ ə ˈhæbɪt baɪ rɪˈpleɪsɪŋ ɪt wɪð əˈnʌðər wʌn ðæts les ˌdetrɪˈmentl/",
      "properNouns": [],
      "keywords": [
        "psychologists",
        "1970s",
        "replacing it",
        "less detrimental"
      ],
      "explanationAi": "Quy tắc vàng của thay đổi thói quen: không thể xóa bỏ hoàn toàn một thói quen, mà chỉ có thể thay thế hành vi phản ứng (routine) bằng một phản ứng thay thế lành mạnh.",
      "tokenCount": 22,
      "wordTimings": [{"word":"Developed","start":239.59,"end":240.36},{"word":"by","start":240.36,"end":240.54},{"word":"psychologists","start":240.54,"end":241.69},{"word":"in","start":241.69,"end":241.86},{"word":"the","start":241.86,"end":242.13},{"word":"1970s,","start":242.13,"end":242.57},{"word":"the","start":242.57,"end":242.8},{"word":"aim","start":242.8,"end":243.02},{"word":"is","start":243.02,"end":243.17},{"word":"to","start":243.17,"end":243.32},{"word":"change","start":243.32,"end":243.77},{"word":"a","start":243.77,"end":243.92},{"word":"habit","start":243.92,"end":244.3},{"word":"by","start":244.3,"end":244.45},{"word":"replacing","start":244.45,"end":245.12},{"word":"it","start":245.12,"end":245.27},{"word":"with","start":245.27,"end":245.57},{"word":"another","start":245.57,"end":246.1},{"word":"one","start":246.1,"end":246.33},{"word":"that’s","start":246.33,"end":246.83},{"word":"less","start":246.83,"end":247.16},{"word":"detrimental.","start":247.16,"end":248.08}]
    },
    {
      "orderIndex": 29,
      "startTime": 248.23,
      "endTime": 255.52,
      "text": "The training requires you to analyze and understand your habit cues, so you can effectively intervene at the right times.",
      "translationVi": "Việc huấn luyện đòi hỏi bạn phải phân tích và thấu hiểu các tín hiệu thói quen của mình, để có thể can thiệp một cách hiệu quả vào đúng thời điểm.",
      "ipaUs": "/ðə ˈtreɪnɪŋ rɪˈkwaɪərz juː tuː ˈænəlaɪz ænd ˌʌndərˈstænd jʊər ˈhæbɪt kjuːz soʊ juː kæn ɪˈfektɪvli ˌɪntərˈviːn æt ðə raɪt taɪmz/",
      "properNouns": [],
      "keywords": [
        "analyze and understand",
        "habit cues",
        "effectively intervene",
        "right times"
      ],
      "explanationAi": "'Intervene at the right times' nhấn mạnh sự can thiệp ngay khoảnh khắc xuất hiện xung động thèm muốn (craving) trước khi hành vi xấu kịp diễn ra.",
      "tokenCount": 20,
      "wordTimings": [{"word":"The","start":248.23,"end":248.56},{"word":"training","start":248.56,"end":249.19},{"word":"requires","start":249.19,"end":249.82},{"word":"you","start":249.82,"end":250.05},{"word":"to","start":250.05,"end":250.21},{"word":"analyze","start":250.21,"end":250.75},{"word":"and","start":250.75,"end":250.99},{"word":"understand","start":250.99,"end":251.77},{"word":"your","start":251.77,"end":252.09},{"word":"habit","start":252.09,"end":252.48},{"word":"cues,","start":252.48,"end":252.79},{"word":"so","start":252.79,"end":252.92},{"word":"you","start":252.92,"end":253.11},{"word":"can","start":253.11,"end":253.3},{"word":"effectively","start":253.3,"end":254.01},{"word":"intervene","start":254.01,"end":254.58},{"word":"at","start":254.58,"end":254.71},{"word":"the","start":254.71,"end":254.9},{"word":"right","start":254.9,"end":255.22},{"word":"times.","start":255.22,"end":255.52}]
    },
    {
      "orderIndex": 30,
      "startTime": 255.64,
      "endTime": 266.57,
      "text": "For example, if you tend to bite your nails at work, preemptively keep a fidget toy at your desk. Then, if a stressful email comes in, use the toy when you feel the urge to bite your nails.",
      "translationVi": "Chẳng hạn, nếu bạn hay cắn móng tay ở nơi làm việc, hãy chủ động để sẵn một món đồ chơi giải tỏa căng thẳng trên bàn làm việc. Sau đó, nếu có một email gây căng thẳng gửi tới, hãy sử dụng món đồ chơi đó ngay khi bạn cảm thấy thôi thúc muốn cắn móng tay.",
      "ipaUs": "/fɔːr ɪɡˈzæmpl ɪf juː tend tuː baɪt jʊər neɪlz æt wɜːrk priːˈemptɪvli kiːp ə ˈfɪdʒɪt tɔɪ æt jʊər desk ðen ɪf ə ˈstresfl ˈiːmeɪl kʌmz ɪn juːz ðə tɔɪ wen juː fiːl ði ɜːrdʒ tuː baɪt jʊər neɪlz/",
      "properNouns": [],
      "keywords": [
        "tend to bite nails",
        "preemptively",
        "fidget toy",
        "feel the urge"
      ],
      "explanationAi": "'Preemptively' có nghĩa là chủ động phòng ngừa từ trước; 'fidget toy' là công cụ thay thế vận động ngón tay giúp thỏa mãn xung lực mà không làm tổn thương móng.",
      "tokenCount": 38,
      "wordTimings": [{"word":"For","start":255.64,"end":255.83},{"word":"example,","start":255.83,"end":256.31},{"word":"if","start":256.31,"end":256.45},{"word":"you","start":256.45,"end":256.66},{"word":"tend","start":256.66,"end":256.93},{"word":"to","start":256.93,"end":257.07},{"word":"bite","start":257.07,"end":257.35},{"word":"your","start":257.35,"end":257.62},{"word":"nails","start":257.62,"end":257.97},{"word":"at","start":257.97,"end":258.1},{"word":"work,","start":258.1,"end":258.38},{"word":"preemptively","start":258.38,"end":259.22},{"word":"keep","start":259.22,"end":259.5},{"word":"a","start":259.5,"end":259.64},{"word":"fidget","start":259.64,"end":260.06},{"word":"toy","start":260.06,"end":260.27},{"word":"at","start":260.27,"end":260.41},{"word":"your","start":260.41,"end":260.69},{"word":"desk.","start":260.69,"end":261.13},{"word":"Then,","start":261.13,"end":261.42},{"word":"if","start":261.42,"end":261.56},{"word":"a","start":261.56,"end":261.71},{"word":"stressful","start":261.71,"end":262.35},{"word":"email","start":262.35,"end":262.71},{"word":"comes","start":262.71,"end":263.07},{"word":"in,","start":263.07,"end":263.22},{"word":"use","start":263.22,"end":263.45},{"word":"the","start":263.45,"end":263.68},{"word":"toy","start":263.68,"end":263.9},{"word":"when","start":263.9,"end":264.21},{"word":"you","start":264.21,"end":264.44},{"word":"feel","start":264.44,"end":264.75},{"word":"the","start":264.75,"end":264.98},{"word":"urge","start":264.98,"end":265.28},{"word":"to","start":265.28,"end":265.44},{"word":"bite","start":265.44,"end":265.74},{"word":"your","start":265.74,"end":266.05},{"word":"nails.","start":266.05,"end":266.57}]
    },
    {
      "orderIndex": 31,
      "startTime": 266.87,
      "endTime": 272.77,
      "text": "Breaking a habit takes time, so remember to give yourself grace and have patience through the process.",
      "translationVi": "Từ bỏ một thói quen cần có thời gian, vì vậy hãy nhớ bao dung với chính mình và kiên nhẫn trong suốt quá trình đó.",
      "ipaUs": "/ˈbreɪkɪŋ ə ˈhæbɪt teɪks taɪm soʊ rɪˈmembər tuː ɡɪv jʊərˈself ɡreɪs ænd hæv ˈpeɪʃns θruː ðə ˈprɑːses/",
      "properNouns": [],
      "keywords": [
        "takes time",
        "give yourself grace",
        "have patience",
        "process"
      ],
      "explanationAi": "'Give yourself grace' là thành ngữ nhân văn khuyên ta nên bao dung, không tự trách móc bản thân khi lỡ tái phạm trong hành trình thay đổi.",
      "tokenCount": 17,
      "wordTimings": [{"word":"Breaking","start":266.87,"end":267.6},{"word":"a","start":267.6,"end":267.75},{"word":"habit","start":267.75,"end":268.14},{"word":"takes","start":268.14,"end":268.54},{"word":"time,","start":268.54,"end":268.85},{"word":"so","start":268.85,"end":268.98},{"word":"remember","start":268.98,"end":269.49},{"word":"to","start":269.49,"end":269.62},{"word":"give","start":269.62,"end":269.88},{"word":"yourself","start":269.88,"end":270.39},{"word":"grace","start":270.39,"end":270.71},{"word":"and","start":270.71,"end":270.9},{"word":"have","start":270.9,"end":271.16},{"word":"patience","start":271.16,"end":271.68},{"word":"through","start":271.68,"end":272.13},{"word":"the","start":272.13,"end":272.32},{"word":"process.","start":272.32,"end":272.77}]
    },
    {
      "orderIndex": 32,
      "startTime": 272.89,
      "endTime": 281.83,
      "text": "And while many focus on their bad habits, it’s also worth celebrating the good ones that help us move swiftly and successfully through our daily routines.",
      "translationVi": "Và trong khi nhiều người chỉ chăm chăm vào các thói quen xấu, ta cũng rất nên tôn vinh những thói quen tốt — những điều giúp ta vận hành nhanh chóng và thành công qua các nếp sinh hoạt thường nhật.",
      "ipaUs": "/ænd waɪl ˈmeni ˈfoʊkəs ɑːn ðer bæd ˈhæbɪts ɪts ˈɔːlsoʊ wɜːrθ ˈselɪbreɪtɪŋ ðə ɡʊd wʌnz ðæt help ʌs muːv ˈswɪftli ænd səkˈsesfəli θruː ˈaʊər ˈdeɪli ruːˈtiːnz/",
      "properNouns": [],
      "keywords": [
        "focus on bad habits",
        "worth celebrating",
        "move swiftly",
        "daily routines"
      ],
      "explanationAi": "Lời kết đầy tích cực nhắc nhở rằng thói quen vốn là người bạn đồng hành đắc lực giúp con người tối ưu hóa cuộc sống hàng ngày.",
      "tokenCount": 26,
      "wordTimings": [{"word":"And","start":272.89,"end":273.09},{"word":"while","start":273.09,"end":273.41},{"word":"many","start":273.41,"end":273.67},{"word":"focus","start":273.67,"end":273.99},{"word":"on","start":273.99,"end":274.12},{"word":"their","start":274.12,"end":274.44},{"word":"bad","start":274.44,"end":274.63},{"word":"habits,","start":274.63,"end":275.02},{"word":"it’s","start":275.02,"end":275.29},{"word":"also","start":275.29,"end":275.56},{"word":"worth","start":275.56,"end":275.89},{"word":"celebrating","start":275.89,"end":276.62},{"word":"the","start":276.62,"end":276.82},{"word":"good","start":276.82,"end":277.09},{"word":"ones","start":277.09,"end":277.36},{"word":"that","start":277.36,"end":277.65},{"word":"help","start":277.65,"end":277.94},{"word":"us","start":277.94,"end":278.09},{"word":"move","start":278.09,"end":278.39},{"word":"swiftly","start":278.39,"end":278.9},{"word":"and","start":278.9,"end":279.12},{"word":"successfully","start":279.12,"end":280},{"word":"through","start":280,"end":280.52},{"word":"our","start":280.52,"end":280.74},{"word":"daily","start":280.74,"end":281.11},{"word":"routines.","start":281.11,"end":281.83}]
    }
  ],
};
