import { MockVideoLesson, VideoQuizData } from "../types";

/**
 * Bilingual Contextual Reading Comprehension Quiz for Rewrite The Stars
 * 8 in-depth analytical questions based 100% on lyrics, rhetoric, character conflict, and social subtext.
 */
export const QUIZ_REWRITE_THE_STARS: VideoQuizData = {
  lessonId: "ff4c64b7-ea82-4963-a4f6-1ff808d929e6",
  lessonTitle: "Anne-Marie & James Arthur: Rewrite The Stars (The Greatest Showman)",
  totalQuestions: 8,
  xpReward: 40,
  questions: [
    {
      id: "q_rewrite_the_stars_1",
      question: "What does the singer imply when challenging the statement 'our hands are tied' in the opening verse?",
      questionEn: "What does the singer imply when challenging the statement 'our hands are tied' in the opening verse?",
      questionVi: "Người hát ngụ ý điều gì khi phản bác lại câu nói 'our hands are tied' (tay chúng ta bị trói buộc) ở đoạn mở đầu?",
      options: [
        "He urges her not to use feeling powerless or external circumstances as an excuse to avoid being together.",
        "He literally complains that their hands are bound with physical ropes during the performance.",
        "He admits that they have signed an unbreakable legal contract with the circus manager.",
        "He suggests that they should give up trying because their families strongly oppose the relationship.",
      ],
      optionsEn: [
        "He urges her not to use feeling powerless or external circumstances as an excuse to avoid being together.",
        "He literally complains that their hands are bound with physical ropes during the performance.",
        "He admits that they have signed an unbreakable legal contract with the circus manager.",
        "He suggests that they should give up trying because their families strongly oppose the relationship.",
      ],
      optionsVi: [
        "Anh thúc giục cô đừng lấy cảm giác bất lực hay hoàn cảnh bên ngoài làm cái cớ để trốn tránh việc đến với nhau.",
        "Anh thực sự phàn nàn rằng tay họ đang bị trói bằng dây thừng thật trong buổi biểu diễn xiếc.",
        "Anh thừa nhận rằng họ đã ký một hợp đồng pháp lý không thể hủy bỏ với người quản lý gánh xiếc.",
        "Anh gợi ý rằng họ nên bỏ cuộc vì gia đình hai bên kịch liệt phản đối mối quan hệ này.",
      ],
      correctAnswer: 0,
      explanation: 'In Segment 2: "You know you want me, so don\'t keep saying our hands are tied." The idiom "hands are tied" means unable to act freely due to rules or constraints. The singer rejects this helplessness.',
      explanationEn: 'In Segment 2: "You know you want me, so don\'t keep saying our hands are tied." The idiom "hands are tied" means unable to act freely due to rules or constraints. The singer rejects this helplessness.',
      explanationVi: 'Trong câu 2: "You know you want me, so don\'t keep saying our hands are tied." Thành ngữ "hands are tied" chỉ sự bất lực không thể hành động do quy tắc hay hoàn cảnh ràng buộc. Người hát từ chối chấp nhận sự bất lực này.',
      referenceSegmentIndex: 2,
      targetedConcept: "Thành ngữ: Hands are tied (Bất lực do hoàn cảnh)",
      targetedConceptEn: "Idiom: Hands are tied",
      targetedConceptVi: "Thành ngữ: Hands are tied (Bất lực do hoàn cảnh)",
    },
    {
      id: "q_rewrite_the_stars_2",
      question: "In the lines 'You claim it's not in the cards, and fate is pulling you miles away', what does the idiom 'not in the cards' mean?",
      questionEn: "In the lines 'You claim it's not in the cards, and fate is pulling you miles away', what does the idiom 'not in the cards' mean?",
      questionVi: "Trong câu hát 'You claim it's not in the cards, and fate is pulling you miles away', thành ngữ 'not in the cards' mang ý nghĩa gì?",
      options: [
        "Playing card games is strictly forbidden in their circus community.",
        "Something is unlikely or never meant to happen according to destiny or fortune.",
        "They lost all their travel cards and tickets to leave the city together.",
        "The predictions in their horoscope were surprisingly accurate.",
      ],
      optionsEn: [
        "Playing card games is strictly forbidden in their circus community.",
        "Something is unlikely or never meant to happen according to destiny or fortune.",
        "They lost all their travel cards and tickets to leave the city together.",
        "The predictions in their horoscope were surprisingly accurate.",
      ],
      optionsVi: [
        "Việc chơi các trò chơi bài bị nghiêm cấm trong cộng đồng gánh xiếc của họ.",
        "Điều gì đó khó có thể xảy ra hoặc không được số phận định đoạt / an bài.",
        "Họ đã làm mất toàn bộ vé xe và thẻ đi lại để cùng nhau rời khỏi thành phố.",
        "Những lời tiên đoán trong lá số tử vi của họ hóa ra lại chuẩn xác đến bất ngờ.",
      ],
      correctAnswer: 1,
      explanation: 'In Segment 3: "You claim it\'s not in the cards." The idiom "in the cards" originates from tarot fortune-telling and means predetermined or possible. Saying "it\'s not in the cards" means it is impossible according to destiny.',
      explanationEn: 'In Segment 3: "You claim it\'s not in the cards." The idiom "in the cards" originates from tarot fortune-telling and means predetermined or possible. Saying "it\'s not in the cards" means it is impossible according to destiny.',
      explanationVi: 'Trong câu 3: "You claim it\'s not in the cards." Thành ngữ "in the cards" bắt nguồn từ bói bài tarot, nghĩa là điều gì đó đã được an bài hoặc có khả năng xảy ra. Phủ định "not in the cards" nghĩa là điều không thể xảy ra theo số phận.',
      referenceSegmentIndex: 3,
      targetedConcept: "Thành ngữ: Not in the cards (Không thể xảy ra / Không được số phận an bài)",
      targetedConceptEn: "Idiom: Not in the cards",
      targetedConceptVi: "Thành ngữ: Not in the cards (Không thể xảy ra / Không được số phận an bài)",
    },
    {
      id: "q_rewrite_the_stars_3",
      question: "What is the central metaphorical meaning of the chorus theme 'rewrite the stars'?",
      questionEn: "What is the central metaphorical meaning of the chorus theme 'rewrite the stars'?",
      questionVi: "Ý nghĩa ẩn dụ cốt lõi của chủ đề điệp khúc 'rewrite the stars' (viết lại những vì sao) là gì?",
      options: [
        "Studying modern astronomy to discover and name newly observed constellations.",
        "Rewriting the script of the circus acrobatics show before the evening premiere.",
        "Actively defying predetermined destiny and societal constraints to choose their own future together.",
        "Painting bright glowing stars onto the ceiling of the theatre to create a romantic atmosphere.",
      ],
      optionsEn: [
        "Studying modern astronomy to discover and name newly observed constellations.",
        "Rewriting the script of the circus acrobatics show before the evening premiere.",
        "Actively defying predetermined destiny and societal constraints to choose their own future together.",
        "Painting bright glowing stars onto the ceiling of the theatre to create a romantic atmosphere.",
      ],
      optionsVi: [
        "Nghiên cứu thiên văn học hiện đại để khám phá và đặt tên cho các chòm sao mới quan sát được.",
        "Viết lại kịch bản cho tiết mục nhào lộn xiếc trước buổi công diễn buổi tối.",
        "Chủ động thách thức số phận an bài và các rào cản định kiến xã hội để tự định đoạt tương lai bên nhau.",
        "Vẽ những ngôi sao phát sáng lên trần nhà hát để tạo bầu không khí lãng mạn.",
      ],
      correctAnswer: 2,
      explanation: 'In Segment 7: "What if we rewrite the stars?" The "stars" metaphor refers to astrological fate written across the cosmos. "Rewriting" them signifies human agency overcoming destiny and societal prejudice.',
      explanationEn: 'In Segment 7: "What if we rewrite the stars?" The "stars" metaphor refers to astrological fate written across the cosmos. "Rewriting" them signifies human agency overcoming destiny and societal prejudice.',
      explanationVi: 'Trong câu 7: "What if we rewrite the stars?" Ẩn dụ "những vì sao" ám chỉ số mệnh chiêm tinh được an bài trên bầu trời vũ trụ. "Viết lại các vì sao" tượng trưng cho quyền tự quyết của con người vượt qua định mệnh và định kiến xã hội.',
      referenceSegmentIndex: 7,
      targetedConcept: "Ẩn dụ nghệ thuật: Rewrite the stars (Tự định đoạt số phận)",
      targetedConceptEn: "Metaphor: Rewrite the stars",
      targetedConceptVi: "Ẩn dụ nghệ thuật: Rewrite the stars (Tự định đoạt số phận)",
    },
    {
      id: "q_rewrite_the_stars_4",
      question: "Why does the singer use hypothetical subjunctive constructions like 'Say you were made to be mine' and 'You'd be the one I was meant to find'?",
      questionEn: "Why does the singer use hypothetical subjunctive constructions like 'Say you were made to be mine' and 'You'd be the one I was meant to find'?",
      questionVi: "Tại sao người hát sử dụng cấu trúc giả định điều kiện như 'Say you were made to be mine' và 'You'd be the one I was meant to find'?",
      options: [
        "To imagine an ideal reality where no social barriers exist and their love is natural and destined.",
        "To express deep regret that they have never actually met each other in person.",
        "To question whether they truly have romantic feelings toward one another.",
        "To declare that their romantic relationship has officially ended forever.",
      ],
      optionsEn: [
        "To imagine an ideal reality where no social barriers exist and their love is natural and destined.",
        "To express deep regret that they have never actually met each other in person.",
        "To question whether they truly have romantic feelings toward one another.",
        "To declare that their romantic relationship has officially ended forever.",
      ],
      optionsVi: [
        "Để tưởng tượng về một thực tại lý tưởng nơi không còn rào cản xã hội và tình yêu của họ là tự nhiên và tiền định.",
        "Để bày tỏ sự hối tiếc sâu sắc vì hai người chưa từng gặp mặt nhau ngoài đời thực.",
        "Để hoài nghi xem liệu hai người có thực sự nảy sinh tình cảm lãng mạn với nhau hay không.",
        "Để tuyên bố rằng mối quan hệ tình cảm của họ đã chính thức kết thúc vĩnh viễn.",
      ],
      correctAnswer: 0,
      explanation: 'In Segments 8-10: "Say you were made to be mine? Nothing could keep us apart, you\'d be the one I was meant to find." The speaker uses conditional structures to construct a parallel ideal world free of prejudice.',
      explanationEn: 'In Segments 8-10: "Say you were made to be mine? Nothing could keep us apart, you\'d be the one I was meant to find." The speaker uses conditional structures to construct a parallel ideal world free of prejudice.',
      explanationVi: 'Trong các câu 8-10: "Say you were made to be mine? Nothing could keep us apart, you\'d be the one I was meant to find." Người hát dùng các cấu trúc điều kiện giả định để phác họa một thế giới lý tưởng không còn rào cản định kiến.',
      referenceSegmentIndex: 8,
      targetedConcept: "Ngữ pháp: Cấu trúc giả định điều kiện loại 2 (Hypothetical Conditionals)",
      targetedConceptEn: "Grammar: Hypothetical Conditionals",
      targetedConceptVi: "Ngữ pháp: Cấu trúc giả định điều kiện loại 2",
    },
    {
      id: "q_rewrite_the_stars_5",
      question: "In the line 'It's up to you, and it's up to me, no one can say what we get to be', what message is being conveyed?",
      questionEn: "In the line 'It's up to you, and it's up to me, no one can say what we get to be', what message is being conveyed?",
      questionVi: "Trong câu hát 'It's up to you, and it's up to me, no one can say what we get to be', thông điệp nào đang được truyền tải?",
      options: [
        "They need to ask the city council for official permission to stay together.",
        "Both individuals hold the ultimate power of choice over their lives, rather than society's prejudices.",
        "Neither of them wants to take responsibility for making decisions about their future career.",
        "Other people have complete legal authority to decide who they can marry.",
      ],
      optionsEn: [
        "They need to ask the city council for official permission to stay together.",
        "Both individuals hold the ultimate power of choice over their lives, rather than society's prejudices.",
        "Neither of them wants to take responsibility for making decisions about their future career.",
        "Other people have complete legal authority to decide who they can marry.",
      ],
      optionsVi: [
        "Họ cần phải xin phép chính quyền thành phố để có thể được ở bên nhau.",
        "Cả hai cá nhân đều nắm giữ quyền năng tối thượng tự quyết định đời mình, thay vì để định kiến xã hội phán xét.",
        "Cả hai người đều không muốn chịu trách nhiệm đưa ra quyết định về sự nghiệp tương lai.",
        "Những người khác có toàn quyền pháp lý để quyết định xem họ được phép kết hôn với ai.",
      ],
      correctAnswer: 1,
      explanation: 'In Segments 11 & 12: "It\'s up to you, and it\'s up to me, no one can say what we get to be." The phrase "up to someone" asserts personal autonomy and defiance against third-party judgment.',
      explanationEn: 'In Segments 11 & 12: "It\'s up to you, and it\'s up to me, no one can say what we get to be." The phrase "up to someone" asserts personal autonomy and defiance against third-party judgment.',
      explanationVi: 'Trong câu 11 & 12: "It\'s up to you, and it\'s up to me, no one can say what we get to be." Cụm từ "up to someone" khẳng định quyền tự chủ cá nhân và sự bất tuân trước phán xét của xã hội bên ngoài.',
      referenceSegmentIndex: 11,
      targetedConcept: "Cụm từ: It's up to someone (Quyền tự quyết định)",
      targetedConceptEn: "Phrase: It's up to someone",
      targetedConceptVi: "Cụm từ: It's up to someone (Quyền tự quyết định)",
    },
    {
      id: "q_rewrite_the_stars_6",
      question: "How does the tone and perspective shift when Anne-Marie enters in Segment 15 with 'You think it's easy, you think I don't want to run to you'?",
      questionEn: "How does the tone and perspective shift when Anne-Marie enters in Segment 15 with 'You think it's easy, you think I don't want to run to you'?",
      questionVi: "Tông giọng và góc nhìn thay đổi như thế nào khi Anne-Marie cất giọng ở câu 15 với 'You think it's easy, you think I don't want to run to you'?",
      options: [
        "She brings a grounded, painful reality check, revealing that she desperately wants him but cannot ignore harsh social divides.",
        "She expresses total indifference and says she has fallen in love with someone else outside the circus.",
        "She happily accepts his invitation and promises that they will run away together without hesitation.",
        "She complains about how physically exhausting the circus acrobatics routine has become.",
      ],
      optionsEn: [
        "She brings a grounded, painful reality check, revealing that she desperately wants him but cannot ignore harsh social divides.",
        "She expresses total indifference and says she has fallen in love with someone else outside the circus.",
        "She happily accepts his invitation and promises that they will run away together without hesitation.",
        "She complains about how physically exhausting the circus acrobatics routine has become.",
      ],
      optionsVi: [
        "Cô mang đến góc nhìn hiện thực đau đớn, hé lộ rằng cô rất khao khát đến với anh nhưng không thể phớt lờ rào cản xã hội khắc nghiệt.",
        "Cô tỏ ra hoàn toàn thờ ơ và nói rằng mình đã đem lòng yêu một người khác bên ngoài rạp xiếc.",
        "Cô vui vẻ chấp nhận lời đề nghị và hứa rằng họ sẽ cùng nhau bỏ trốn ngay lập tức mà không do dự.",
        "Cô phàn nàn về việc các bài tập nhào lộn xiếc đã trở nên quá mệt mỏi về thể xác.",
      ],
      correctAnswer: 0,
      explanation: 'In Segment 15: "You think it\'s easy, you think I don\'t want to run to you, yeah." Anne-Marie grounds Phillip\'s idealistic optimism in the harsh emotional reality of systemic social inequality.',
      explanationEn: 'In Segment 15: "You think it\'s easy, you think I don\'t want to run to you, yeah." Anne-Marie grounds Phillip\'s idealistic optimism in the harsh emotional reality of systemic social inequality.',
      explanationVi: 'Trong câu 15: "You think it\'s easy, you think I don\'t want to run to you, yeah." Anne-Marie kéo sự lạc quan lý tưởng của Phillip trở về với thực tại đau đớn của sự bất bình đẳng xã hội.',
      referenceSegmentIndex: 15,
      targetedConcept: "Phân tích diễn biến tâm lý & Đối thoại kịch tính (Dramatic Dialogue & Perspective Shift)",
      targetedConceptEn: "Dramatic Dialogue & Perspective Shift",
      targetedConceptVi: "Phân tích diễn biến tâm lý & Đối thoại kịch tính",
    },
    {
      id: "q_rewrite_the_stars_7",
      question: "What do the 'mountains' and 'doors that we can't walk through' symbolize in Anne-Marie's verse?",
      questionEn: "What do the 'mountains' and 'doors that we can't walk through' symbolize in Anne-Marie's verse?",
      questionVi: "Hình ảnh 'mountains' (những ngọn núi) và 'doors that we can't walk through' (những cánh cửa không thể bước qua) tượng trưng cho điều gì trong lời hát của Anne-Marie?",
      options: [
        "The steep Rocky Mountains that separate their home cities on the map.",
        "The locked stage exits that trapped performers inside during a circus fire.",
        "The formidable barriers of social class hierarchy, systemic racism, and societal segregation of the era.",
        "Physical fitness challenges required to perform high-flying aerial trapeze stunts.",
      ],
      optionsEn: [
        "The steep Rocky Mountains that separate their home cities on the map.",
        "The locked stage exits that trapped performers inside during a circus fire.",
        "The formidable barriers of social class hierarchy, systemic racism, and societal segregation of the era.",
        "Physical fitness challenges required to perform high-flying aerial trapeze stunts.",
      ],
      optionsVi: [
        "Dãy núi Rocky hiểm trở ngăn cách thành phố quê hương của hai người trên bản đồ.",
        "Những lối thoát hiểm bị khóa chặt đã giam các diễn viên bên trong khi rạp xiếc bốc cháy.",
        "Những rào cản ghê gớm về đẳng cấp giai tầng, phân biệt chủng tộc có hệ thống và sự chia rẽ xã hội của thời đại.",
        "Những thử thách về thể lực cần thiết để thực hiện các pha nhào lộn đu dây trên không.",
      ],
      correctAnswer: 2,
      explanation: 'In Segment 16: "But there are mountains, and there are doors that we can\'t walk through." In 19th-century society, class divides and racial segregation were insurmountable barriers for interracial or inter-class couples.',
      explanationEn: 'In Segment 16: "But there are mountains, and there are doors that we can\'t walk through." In 19th-century society, class divides and racial segregation were insurmountable barriers for interracial or inter-class couples.',
      explanationVi: 'Trong câu 16: "But there are mountains, and there are doors that we can\'t walk through." Trong xã hội thế kỷ 19, rào cản giai cấp và nạn phân biệt chủng tộc là những cánh cửa đóng chặt không thể vượt qua đối với các cặp đôi khác tầng lớp hoặc sắc tộc.',
      referenceSegmentIndex: 16,
      targetedConcept: "Ẩn dụ biểu tượng: Mountains & Locked Doors (Rào cản giai cấp & Chủng tộc)",
      targetedConceptEn: "Symbolic Metaphors: Mountains & Locked Doors",
      targetedConceptVi: "Ẩn dụ biểu tượng: Mountains & Locked Doors (Rào cản giai cấp & Chủng tộc)",
    },
    {
      id: "q_rewrite_the_stars_8",
      question: "Why does Anne-Marie conclude that their love is possible only 'within these walls' but 'hopeless after all' when they go outside?",
      questionEn: "Why does Anne-Marie conclude that their love is possible only 'within these walls' but 'hopeless after all' when they go outside?",
      questionVi: "Tại sao Anne-Marie kết luận rằng tình yêu của họ chỉ có thể tồn tại 'trong bốn bức tường này' nhưng lại là 'vô vọng' khi bước ra thế giới bên ngoài?",
      options: [
        "Because the circus acts as a protective bubble, whereas the outside world will judge and tear them apart with prejudice.",
        "Because the weather outside is too cold and rainy to go on a romantic date.",
        "Because they only have legal circus work permits and are forbidden from leaving the tent building.",
        "Because she believes James Arthur is a dishonest person who will abandon her immediately.",
      ],
      optionsEn: [
        "Because the circus acts as a protective bubble, whereas the outside world will judge and tear them apart with prejudice.",
        "Because the weather outside is too cold and rainy to go on a romantic date.",
        "Because they only have legal circus work permits and are forbidden from leaving the tent building.",
        "Because she believes James Arthur is a dishonest person who will abandon her immediately.",
      ],
      optionsVi: [
        "Bởi vì rạp xiếc đóng vai trò như một bong bóng bảo vệ an toàn, trong khi thế giới bên ngoài sẽ phán xét và xé nát họ bằng định kiến.",
        "Bởi vì thời tiết ngoài trời quá lạnh giá và mưa gió để có thể có một buổi hẹn hò lãng mạn.",
        "Bởi vì họ chỉ có giấy phép lao động xiếc và bị cấm không được rời khỏi khuôn viên lều rạp.",
        "Bởi vì cô tin rằng James Arthur là người không thật lòng và sẽ bỏ rơi cô ngay khi bước ra ngoài.",
      ],
      correctAnswer: 0,
      explanation: 'In Segments 17 & 18: "...because we\'re able to be just you and me within these walls. But when we go outside, you\'re gonna wake up and see that it was hopeless after all." The circus tent allows an illusion of equality, but the outside world enforces rigid societal judgment.',
      explanationEn: 'In Segments 17 & 18: "...because we\'re able to be just you and me within these walls. But when we go outside, you\'re gonna wake up and see that it was hopeless after all." The circus tent allows an illusion of equality, but the outside world enforces rigid societal judgment.',
      explanationVi: 'Trong các câu 17 & 18: "...because we\'re able to be just you and me within these walls. But when we go outside, you\'re gonna wake up and see that it was hopeless after all." Lều rạp xiếc tạo ra không gian riêng tư bình đẳng, nhưng bước ra thế giới bên ngoài sẽ đối diện với những phán xét định kiến tàn nhẫn.',
      referenceSegmentIndex: 17,
      targetedConcept: "Phân tích không gian đối lập: Trong bong bóng rạp xiếc vs Thế giới định kiến bên ngoài",
      targetedConceptEn: "Contrasting Spaces: Safe Bubble vs Harsh Reality",
      targetedConceptVi: "Phân tích không gian đối lập: Trong bong bóng rạp xiếc vs Thế giới định kiến bên ngoài",
    },
  ],
  generatedBy: "CONTEXTUAL_FALLBACK",
};

/**
 * Rewrite The Stars
 * Slug: anne-marie-rewrite-the-stars
 */
export const LESSON_REWRITE_THE_STARS: MockVideoLesson = {
  "id": "ff4c64b7-ea82-4963-a4f6-1ff808d929e6",
  "slug": "anne-marie-rewrite-the-stars",
  "title": "Anne-Marie & James Arthur: Rewrite The Stars (The Greatest Showman)",
  "description": "Luyện nghe và chép chính tả qua ca khúc nhạc phim kinh điển \"Rewrite The Stars\" (The Greatest Showman: Reimagined) qua giọng ca đầy nội lực của James Arthur và Anne-Marie. Học cách nối âm tự nhiên, thành ngữ tình yêu và cấu trúc giả định.",
  "sourceType": "YOUTUBE",
  "externalId": "pRfmrE0ToTo",
  "thumbnailUrl": "https://img.youtube.com/vi/pRfmrE0ToTo/hqdefault.jpg",
  "durationSeconds": 105,
  "durationFormatted": "01:45",
  "cefrLevel": "B1",
  "supportedTypes": "BOTH",
  "categoryId": "cat_stories_culture",
  "categorySlug": "stories-culture",
  "categoryName": "Câu Chuyện & Văn Hóa",
  "accent": "en-US",
  "wpmSpeed": 120,
  "viewCount": 3950,
  "studyCount": 1420,
  "quiz": QUIZ_REWRITE_THE_STARS,
  "segments": [
    {
      "orderIndex": 1,
      "startTime": 1.3,
      "endTime": 8.37,
      "text": "You know I want you, it's not a secret I try to hide.",
      "normalizedText": "you know i want you it's not a secret i try to hide",
      "translationVi": "Em biết rằng anh muốn có em, đó không phải là bí mật mà anh cố che giấu.",
      "ipaUs": "/juː noʊ aɪ wɑːnt juː ɪts nɑːt ə ˈsiːkrət aɪ traɪ tuː haɪd/",
      "properNouns": [],
      "keywords": [
        "secret",
        "hide",
        "want"
      ],
      "explanationAi": "Cụm 'it's not a secret' (không phải là bí mật / ai cũng biết) và động từ nguyên mẫu 'try to hide' (cố gắng giấu giếm).",
      "tokenCount": 13,
      "wordTimings": [{"word":"You","start":1.3,"end":2.4},{"word":"know","start":2.4,"end":2.73},{"word":"I","start":2.73,"end":3.03},{"word":"want","start":3.03,"end":3.33},{"word":"you,","start":3.33,"end":5.3},{"word":"it's","start":5.3,"end":6.3},{"word":"not","start":6.3,"end":6.57},{"word":"a","start":6.57,"end":6.63},{"word":"secret","start":6.63,"end":6.84},{"word":"I","start":6.84,"end":7.22},{"word":"try","start":7.22,"end":7.6},{"word":"to","start":7.6,"end":7.99},{"word":"hide.","start":7.99,"end":8.37}]
    },
    {
      "orderIndex": 2,
      "startTime": 9.04,
      "endTime": 16.24,
      "text": "You know you want me, so don't keep saying our hands are tied.",
      "normalizedText": "you know you want me so don't keep saying our hands are tied",
      "translationVi": "Em biết em cũng muốn có anh, vậy nên đừng mãi nói rằng đôi tay chúng ta bị trói buộc.",
      "ipaUs": "/juː noʊ juː wɑːnt miː soʊ doʊnt kiːp ˈseɪɪŋ ˈaʊər hændz ɑːr taɪd/",
      "properNouns": [],
      "keywords": [
        "hands are tied",
        "keep saying"
      ],
      "explanationAi": "Thành ngữ tiếng Anh kinh điển 'hands are tied' (bị trói tay / bất lực không thể làm gì) kết hợp cấu trúc 'keep doing something' (cứ liên tục làm gì).",
      "tokenCount": 13,
      "wordTimings": [{"word":"You","start":9.04,"end":10.14},{"word":"know","start":10.14,"end":10.41},{"word":"you","start":10.41,"end":10.65},{"word":"want","start":10.65,"end":11.8},{"word":"me,","start":11.8,"end":12.95},{"word":"so","start":12.95,"end":13.95},{"word":"don't","start":13.95,"end":14.28},{"word":"keep","start":14.28,"end":14.59},{"word":"saying","start":14.59,"end":14.9},{"word":"our","start":14.9,"end":15.21},{"word":"hands","start":15.21,"end":15.55},{"word":"are","start":15.55,"end":15.9},{"word":"tied.","start":15.9,"end":16.24}]
    },
    {
      "orderIndex": 3,
      "startTime": 16.63,
      "endTime": 19.26,
      "text": "You claim it's not in the cards,",
      "normalizedText": "you claim it's not in the cards",
      "translationVi": "Em khẳng định điều đó không nằm trong những lá bài số phận,",
      "ipaUs": "/juː kleɪm ɪts nɑːt ɪn ðə kɑːrdz/",
      "properNouns": [],
      "keywords": [
        "claim",
        "not in the cards"
      ],
      "explanationAi": "Thành ngữ 'not in the cards' (không thể xảy ra / không được số phận sắp đặt, bắt nguồn từ bói bài Tarot).",
      "tokenCount": 7,
      "wordTimings": [{"word":"You","start":16.63,"end":17.35},{"word":"claim","start":17.35,"end":18.06},{"word":"it's","start":18.06,"end":18.3},{"word":"not","start":18.3,"end":18.51},{"word":"in","start":18.51,"end":18.75},{"word":"the","start":18.75,"end":18.93},{"word":"cards,","start":18.93,"end":19.26}]
    },
    {
      "orderIndex": 4,
      "startTime": 19.38,
      "endTime": 24.87,
      "text": "And fate is pulling you miles away and out of reach from me.",
      "normalizedText": "and fate is pulling you miles away and out of reach from me",
      "translationVi": "Và số phận đang kéo em xa hàng dặm, vượt khỏi tầm với của anh.",
      "ipaUs": "/ænd feɪt ɪz ˈpʊlɪŋ juː maɪlz əˈweɪ ænd aʊt ʌv riːtʃ frəm miː/",
      "properNouns": [],
      "keywords": [
        "fate",
        "miles away",
        "out of reach"
      ],
      "explanationAi": "Danh từ 'fate' (định mệnh/số phận), cụm 'miles away' (xa xôi) và thành ngữ 'out of reach' (ngoài tầm với).",
      "tokenCount": 13,
      "wordTimings": [{"word":"And","start":19.38,"end":19.68},{"word":"fate","start":19.68,"end":19.95},{"word":"is","start":19.95,"end":20.19},{"word":"pulling","start":20.19,"end":20.67},{"word":"you","start":20.67,"end":20.88},{"word":"miles","start":20.88,"end":21.27},{"word":"away","start":21.27,"end":22.08},{"word":"and","start":22.08,"end":22.71},{"word":"out","start":22.71,"end":23.04},{"word":"of","start":23.04,"end":23.73},{"word":"reach","start":23.73,"end":24.03},{"word":"from","start":24.03,"end":24.51},{"word":"me.","start":24.51,"end":24.87}]
    },
    {
      "orderIndex": 5,
      "startTime": 24.99,
      "endTime": 26.55,
      "text": "But you're here in my heart,",
      "normalizedText": "but you're here in my heart",
      "translationVi": "Nhưng em vẫn luôn ở đây, trong trái tim anh,",
      "ipaUs": "/bʌt jʊr hɪr ɪn maɪ hɑːrt/",
      "properNouns": [],
      "keywords": [
        "here",
        "heart"
      ],
      "explanationAi": "Lời bày tỏ tình cảm chân thành 'here in my heart' (luôn ngự trị trong tim).",
      "tokenCount": 6,
      "wordTimings": [{"word":"But","start":24.99,"end":25.68},{"word":"you're","start":25.68,"end":25.92},{"word":"here","start":25.92,"end":26.13},{"word":"in","start":26.13,"end":26.37},{"word":"my","start":26.37,"end":26.46},{"word":"heart,","start":26.46,"end":26.55}]
    },
    {
      "orderIndex": 6,
      "startTime": 26.67,
      "endTime": 32.56,
      "text": "So who can stop me if I decide that you're my destiny?",
      "normalizedText": "so who can stop me if i decide that you're my destiny",
      "translationVi": "Vậy thì ai có thể ngăn cản anh nếu anh quyết định rằng em là định mệnh của cuộc đời mình?",
      "ipaUs": "/soʊ huː kæn stɑːp miː ɪf aɪ dɪˈsaɪd ðæt jʊr maɪ ˈdɛstəni/",
      "properNouns": [],
      "keywords": [
        "stop",
        "decide",
        "destiny"
      ],
      "explanationAi": "Danh từ 'destiny' (định mệnh/vận mệnh) và cấu trúc câu hỏi hùng biện 'who can stop me if...?'",
      "tokenCount": 12,
      "wordTimings": [{"word":"So","start":26.67,"end":27.33},{"word":"who","start":27.33,"end":27.54},{"word":"can","start":27.54,"end":27.75},{"word":"stop","start":27.75,"end":28.08},{"word":"me","start":28.08,"end":28.26},{"word":"if","start":28.26,"end":28.53},{"word":"I","start":28.53,"end":28.79},{"word":"decide","start":28.79,"end":29.23},{"word":"that","start":29.23,"end":29.67},{"word":"you're","start":29.67,"end":30.11},{"word":"my","start":30.11,"end":31.52},{"word":"destiny?","start":31.52,"end":32.56}]
    },
    {
      "orderIndex": 7,
      "startTime": 34.59,
      "endTime": 37.31,
      "text": "What if we rewrite the stars?",
      "normalizedText": "what if we rewrite the stars",
      "translationVi": "Sẽ ra sao nếu chúng ta viết lại những vì sao định mệnh?",
      "ipaUs": "/wʌt ɪf wiː ˌriːˈraɪt ðə stɑːrz/",
      "properNouns": [],
      "keywords": [
        "rewrite",
        "stars",
        "what if"
      ],
      "explanationAi": "Cụm chủ đề bài hát 'rewrite the stars' (viết lại số phận định sẵn bởi các vì sao) với cấu trúc giả định 'What if...?'.",
      "tokenCount": 6,
      "wordTimings": [{"word":"What","start":34.59,"end":35.69},{"word":"if","start":35.69,"end":35.93},{"word":"we","start":35.93,"end":36.28},{"word":"rewrite","start":36.28,"end":36.62},{"word":"the","start":36.62,"end":36.97},{"word":"stars?","start":36.97,"end":37.31}]
    },
    {
      "orderIndex": 8,
      "startTime": 37.43,
      "endTime": 41.03,
      "text": "Say you were made to be mine?",
      "normalizedText": "say you were made to be mine",
      "translationVi": "Hãy nói rằng em sinh ra là để dành cho anh?",
      "ipaUs": "/seɪ juː wɜːr meɪd tuː biː maɪn/",
      "properNouns": [],
      "keywords": [
        "made to be mine"
      ],
      "explanationAi": "Cấu trúc định mệnh 'made to be mine' (sinh ra để thuộc về nhau).",
      "tokenCount": 7,
      "wordTimings": [{"word":"Say","start":37.43,"end":39.46},{"word":"you","start":39.46,"end":39.72},{"word":"were","start":39.72,"end":39.98},{"word":"made","start":39.98,"end":40.25},{"word":"to","start":40.25,"end":40.51},{"word":"be","start":40.51,"end":40.77},{"word":"mine?","start":40.77,"end":41.03}]
    },
    {
      "orderIndex": 9,
      "startTime": 41.15,
      "endTime": 44.63,
      "text": "Nothing could keep us apart,",
      "normalizedText": "nothing could keep us apart",
      "translationVi": "Sẽ chẳng có điều gì có thể chia lìa chúng ta,",
      "ipaUs": "/ˈnʌθɪŋ kʊd kiːp ʌs əˈpɑːrt/",
      "properNouns": [],
      "keywords": [
        "nothing",
        "keep apart"
      ],
      "explanationAi": "Cụm động từ 'keep apart' (chia cắt/ngăn cách hai người).",
      "tokenCount": 5,
      "wordTimings": [{"word":"Nothing","start":41.15,"end":42.21},{"word":"could","start":42.21,"end":42.97},{"word":"keep","start":42.97,"end":43.57},{"word":"us","start":43.57,"end":43.87},{"word":"apart,","start":43.87,"end":44.63}]
    },
    {
      "orderIndex": 10,
      "startTime": 44.75,
      "endTime": 49.4,
      "text": "You'd be the one I was meant to find.",
      "normalizedText": "you'd be the one i was meant to find",
      "translationVi": "Em sẽ là người duy nhất mà anh được sinh ra để tìm kiếm.",
      "ipaUs": "/juːd biː ðə wʌn aɪ wʌz mɛnt tuː faɪnd/",
      "properNouns": [],
      "keywords": [
        "meant to find"
      ],
      "explanationAi": "Cấu trúc 'meant to find' (được định mệnh an bài để tìm thấy).",
      "tokenCount": 9,
      "wordTimings": [{"word":"You'd","start":44.75,"end":45.55},{"word":"be","start":45.55,"end":45.87},{"word":"the","start":45.87,"end":46.35},{"word":"one","start":46.35,"end":46.83},{"word":"I","start":46.83,"end":47.16},{"word":"was","start":47.16,"end":47.64},{"word":"meant","start":47.64,"end":48.44},{"word":"to","start":48.44,"end":48.76},{"word":"find.","start":48.76,"end":49.4}]
    },
    {
      "orderIndex": 11,
      "startTime": 49.52,
      "endTime": 53.77,
      "text": "It's up to you, and it's up to me,",
      "normalizedText": "it's up to you and it's up to me",
      "translationVi": "Tất cả là do em, và tất cả là do anh quyết định,",
      "ipaUs": "/ɪts ʌp tuː juː ænd ɪts ʌp tuː miː/",
      "properNouns": [],
      "keywords": [
        "up to you",
        "up to me"
      ],
      "explanationAi": "Thành ngữ 'it's up to someone' (tùy thuộc vào ai / do ai quyết định).",
      "tokenCount": 9,
      "wordTimings": [{"word":"It's","start":49.52,"end":50.23},{"word":"up","start":50.23,"end":50.58},{"word":"to","start":50.58,"end":50.94},{"word":"you,","start":50.94,"end":51.47},{"word":"and","start":51.47,"end":52},{"word":"it's","start":52,"end":52.71},{"word":"up","start":52.71,"end":53.06},{"word":"to","start":53.06,"end":53.42},{"word":"me,","start":53.42,"end":53.77}]
    },
    {
      "orderIndex": 12,
      "startTime": 53.99,
      "endTime": 57.49,
      "text": "No one can say what we get to be.",
      "normalizedText": "no one can say what we get to be",
      "translationVi": "Không một ai có quyền phán xét chúng ta sẽ trở thành ai.",
      "ipaUs": "/noʊ wʌn kæn seɪ wʌt wiː ɡɛt tuː biː/",
      "properNouns": [],
      "keywords": [
        "no one",
        "get to be"
      ],
      "explanationAi": "Cụm 'get to be' (có cơ hội/quyền được trở thành).",
      "tokenCount": 9,
      "wordTimings": [{"word":"No","start":53.99,"end":54.27},{"word":"one","start":54.27,"end":54.55},{"word":"can","start":54.55,"end":54.83},{"word":"say","start":54.83,"end":55.11},{"word":"what","start":55.11,"end":55.39},{"word":"we","start":55.39,"end":56.39},{"word":"get","start":56.39,"end":56.76},{"word":"to","start":56.76,"end":57.12},{"word":"be.","start":57.12,"end":57.49}]
    },
    {
      "orderIndex": 13,
      "startTime": 57.61,
      "endTime": 63.9,
      "text": "So why don't we rewrite the stars?",
      "normalizedText": "so why don't we rewrite the stars",
      "translationVi": "Vậy tại sao chúng ta không cùng nhau viết lại những vì sao?",
      "ipaUs": "/soʊ waɪ doʊnt wiː ˌriːˈraɪt ðə stɑːrz/",
      "properNouns": [],
      "keywords": [
        "why don't we",
        "rewrite the stars"
      ],
      "explanationAi": "Câu gợi ý đầy nhiệt huyết 'Why don't we...?' kết hợp 'rewrite the stars'.",
      "tokenCount": 7,
      "wordTimings": [{"word":"So","start":57.61,"end":58.08},{"word":"why","start":58.08,"end":58.77},{"word":"don't","start":58.77,"end":59.94},{"word":"we","start":59.94,"end":60.41},{"word":"rewrite","start":60.41,"end":62.04},{"word":"the","start":62.04,"end":62.74},{"word":"stars?","start":62.74,"end":63.9}]
    },
    {
      "orderIndex": 14,
      "startTime": 65.3,
      "endTime": 71.7,
      "text": "Maybe the world could be ours tonight.",
      "normalizedText": "maybe the world could be ours tonight",
      "translationVi": "Có lẽ cả thế giới này có thể thuộc về đôi ta đêm nay.",
      "ipaUs": "/ˈmeɪbi ðə wɜːrld kʊd biː ˈaʊərz təˈnaɪt/",
      "properNouns": [],
      "keywords": [
        "maybe",
        "world",
        "ours",
        "tonight"
      ],
      "explanationAi": "Đại từ sở hữu 'ours' (thuộc về chúng ta) và trạng từ 'tonight'.",
      "tokenCount": 7,
      "wordTimings": [{"word":"Maybe","start":65.3,"end":66.33},{"word":"the","start":66.33,"end":66.95},{"word":"world","start":66.95,"end":67.98},{"word":"could","start":67.98,"end":69.02},{"word":"be","start":69.02,"end":69.43},{"word":"ours","start":69.43,"end":70.25},{"word":"tonight.","start":70.25,"end":71.7}]
    },
    {
      "orderIndex": 15,
      "startTime": 74.11,
      "endTime": 81.48,
      "text": "You think it's easy, you think I don't want to run to you, yeah.",
      "normalizedText": "you think it's easy you think i don't want to run to you yeah",
      "translationVi": "Anh nghĩ điều đó dễ dàng sao, anh nghĩ em không muốn chạy ngay đến bên anh ư, đúng thế.",
      "ipaUs": "/juː θɪŋk ɪts ˈiːzi juː θɪŋk aɪ doʊnt wɑːnt tuː rʌn tuː juː jɛə/",
      "properNouns": [],
      "keywords": [
        "easy",
        "run to you"
      ],
      "explanationAi": "Lời hát của Anne-Marie thể hiện sự giằng xé nội tâm: cụm 'run to you' (chạy về phía ai).",
      "tokenCount": 14,
      "wordTimings": [{"word":"You","start":74.11,"end":74.87},{"word":"think","start":74.87,"end":75.2},{"word":"it's","start":75.2,"end":75.44},{"word":"easy,","start":75.44,"end":77.71},{"word":"you","start":77.71,"end":78.71},{"word":"think","start":78.71,"end":78.77},{"word":"I","start":78.77,"end":79.19},{"word":"don't","start":79.19,"end":79.25},{"word":"want","start":79.25,"end":80.09},{"word":"to","start":80.09,"end":80.36},{"word":"run","start":80.36,"end":80.63},{"word":"to","start":80.63,"end":80.9},{"word":"you,","start":80.9,"end":81.19},{"word":"yeah.","start":81.19,"end":81.48}]
    },
    {
      "orderIndex": 16,
      "startTime": 81.6,
      "endTime": 88.6,
      "text": "But there are mountains, and there are doors that we can't walk through.",
      "normalizedText": "but there are mountains and there are doors that we can't walk through",
      "translationVi": "Nhưng có những ngọn núi rào cản, và có những cánh cửa mà chúng ta không thể bước qua.",
      "ipaUs": "/bʌt ðɛr ɑːr ˈmaʊntənz ænd ðɛr ɑːr dɔːrz ðæt wiː kænt wɔːk θruː/",
      "properNouns": [],
      "keywords": [
        "mountains",
        "doors",
        "walk through"
      ],
      "explanationAi": "Ẩn dụ về rào cản xã hội 'mountains' (núi cao thử thách) và 'doors that we can't walk through' (những cánh cửa định kiến cấm đoán).",
      "tokenCount": 13,
      "wordTimings": [{"word":"But","start":81.6,"end":81.82},{"word":"there","start":81.82,"end":82.82},{"word":"are","start":82.82,"end":83.75},{"word":"mountains,","start":83.75,"end":84.67},{"word":"and","start":84.67,"end":85.6},{"word":"there","start":85.6,"end":86.6},{"word":"are","start":86.6,"end":86.87},{"word":"doors","start":86.87,"end":87.11},{"word":"that","start":87.11,"end":87.32},{"word":"we","start":87.32,"end":87.53},{"word":"can't","start":87.53,"end":87.83},{"word":"walk","start":87.83,"end":88.28},{"word":"through.","start":88.28,"end":88.6}]
    },
    {
      "orderIndex": 17,
      "startTime": 88.72,
      "endTime": 96.83,
      "text": "I know you're wondering why, because we're able to be just you and me within these walls.",
      "normalizedText": "i know you're wondering why because we're able to be just you and me within these walls",
      "translationVi": "Em biết anh đang tự hỏi tại sao, bởi vì chúng ta chỉ có thể là chính mình khi ở trong bốn bức tường này.",
      "ipaUs": "/aɪ noʊ jʊr ˈwʌndərɪŋ waɪ bɪˈkəz wɪr ˈeɪbl tuː biː dʒʌst juː ænd miː wɪˈðɪn ðiːz wɔːlz/",
      "properNouns": [],
      "keywords": [
        "wondering",
        "within these walls"
      ],
      "explanationAi": "Cụm từ 'within these walls' (ở trong bốn bức tường riêng tư / nơi an toàn kín đáo) đối lập với thế giới bên ngoài.",
      "tokenCount": 17,
      "wordTimings": [{"word":"I","start":88.72,"end":89.66},{"word":"know","start":89.66,"end":90.06},{"word":"you're","start":90.06,"end":90.47},{"word":"wondering","start":90.47,"end":91.34},{"word":"why,","start":91.34,"end":91.61},{"word":"because","start":91.61,"end":92.33},{"word":"we're","start":92.33,"end":92.57},{"word":"able","start":92.57,"end":92.81},{"word":"to","start":92.81,"end":93.26},{"word":"be","start":93.26,"end":93.5},{"word":"just","start":93.5,"end":93.98},{"word":"you","start":93.98,"end":94.45},{"word":"and","start":94.45,"end":94.93},{"word":"me","start":94.93,"end":95.41},{"word":"within","start":95.41,"end":96.41},{"word":"these","start":96.41,"end":96.77},{"word":"walls.","start":96.77,"end":96.83}]
    },
    {
      "orderIndex": 18,
      "startTime": 96.95,
      "endTime": 104.39,
      "text": "But when we go outside, you're gonna wake up and see that it was hopeless after all.",
      "normalizedText": "but when we go outside you're gonna wake up and see that it was hopeless after all",
      "translationVi": "Nhưng một khi bước ra ngoài, anh sẽ thức tỉnh và nhận ra rằng tất cả đều là vô vọng.",
      "ipaUs": "/bʌt wɛn wiː ɡoʊ ˌaʊtˈsaɪd jʊr ˈɡənə weɪk ʌp ænd siː ðæt ɪt wʌz ˈhoʊpləs ˈæftər ɔːl/",
      "properNouns": [],
      "keywords": [
        "outside",
        "wake up",
        "hopeless",
        "after all"
      ],
      "explanationAi": "Cụm 'wake up and see' (thức tỉnh nhận ra sự thật), tính từ 'hopeless' (vô vọng) và thành ngữ 'after all' (rốt cuộc, sau tất cả).",
      "tokenCount": 17,
      "wordTimings": [{"word":"But","start":96.95,"end":97.85},{"word":"when","start":97.85,"end":98.27},{"word":"we","start":98.27,"end":98.48},{"word":"go","start":98.48,"end":98.84},{"word":"outside,","start":98.84,"end":99.26},{"word":"you're","start":99.26,"end":99.68},{"word":"gonna","start":99.68,"end":99.98},{"word":"wake","start":99.98,"end":100.37},{"word":"up","start":100.37,"end":100.74},{"word":"and","start":100.74,"end":101.1},{"word":"see","start":101.1,"end":101.47},{"word":"that","start":101.47,"end":101.84},{"word":"it","start":101.84,"end":102.14},{"word":"was","start":102.14,"end":102.78},{"word":"hopeless","start":102.78,"end":103.42},{"word":"after","start":103.42,"end":103.91},{"word":"all.","start":103.91,"end":104.39}]
    }
  ]
};
