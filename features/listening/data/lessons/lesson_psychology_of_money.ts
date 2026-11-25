import { MockVideoLesson, VideoQuizData } from "../types";

/**
 * Bilingual Contextual Reading Comprehension Quiz for The Psychology of Money
 * Standard 1-indexed referenceSegmentIndex
 */
export const QUIZ_PSYCHOLOGY_OF_MONEY: VideoQuizData = {
  lessonId: "vid_psychology_of_money",
  lessonTitle: "The Psychology of Money: Warren Buffett's Greatest Secret",
  totalQuestions: 8,
  xpReward: 40,
  questions: [
    {
      id: "q_psychology_of_money_1",
      question: "According to Morgan Housel in 'The Psychology of Money', what is Warren Buffett's true secret to wealth accumulation?",
      questionEn: "According to Morgan Housel in 'The Psychology of Money', what is Warren Buffett's true secret to wealth accumulation?",
      questionVi: "Theo Morgan Housel trong 'Tâm Lý Học Về Tiền', bí mật thực sự giúp Warren Buffett tích lũy khối tài sản khổng lồ là gì?",
      options: [
        "His extraordinary patience rather than brilliant stock-picking",
        "His superior mathematical IQ and proprietary algorithmic trading models",
        "Constantly jumping in and out of the stock market to capture viral trends",
        "Borrowing massive amounts of venture debt during early childhood",
      ],
      optionsEn: [
        "His extraordinary patience rather than brilliant stock-picking",
        "His superior mathematical IQ and proprietary algorithmic trading models",
        "Constantly jumping in and out of the stock market to capture viral trends",
        "Borrowing massive amounts of venture debt during early childhood",
      ],
      optionsVi: [
        "Sự kiên nhẫn phi thường chứ không phải việc chọn lọc cổ phiếu thiên tài",
        "Chỉ số IQ toán học siêu việt và các mô hình thuật toán giao dịch độc quyền",
        "Liên tục nhảy ra nhảy vào thị trường chứng khoán để đón đầu các xu hướng mới",
        "Vay mượn các khoản nợ mạo hiểm khổng lồ ngay từ thời niên thiếu",
      ],
      correctAnswer: 0,
      explanation: 'In Segments 1 & 2, the video clarifies: "In the book, The Psychology of Money, Morgan Housel shares Warren Buffett\'s real secret. It\'s not stock-picking, it\'s patience."',
      explanationEn: 'In Segments 1 & 2, the video clarifies: "In the book, The Psychology of Money, Morgan Housel shares Warren Buffett\'s real secret. It\'s not stock-picking, it\'s patience."',
      explanationVi: 'Trong các câu 1 & 2, video nêu rõ: "Trong cuốn sách Tâm Lý Học Về Tiền, Morgan Housel đã chia sẻ bí mật thực sự của Warren Buffett. Đó không phải là việc chọn lọc cổ phiếu, mà chính là sự kiên nhẫn."',
      referenceSegmentIndex: 2,
      targetedConcept: "Bí mật thực sự: Kiên nhẫn thay vì chọn cổ phiếu (Real Secret: Patience Over Stock-Picking)",
      targetedConceptEn: "Real Secret: Patience Over Stock-Picking",
      targetedConceptVi: "Bí mật thực sự: Kiên nhẫn thay vì chọn cổ phiếu",
    },
    {
      id: "q_psychology_of_money_2",
      question: "What fundamental rule about compound interest does Morgan Housel explain?",
      questionEn: "What fundamental rule about compound interest does Morgan Housel explain?",
      questionVi: "Morgan Housel giải thích quy tắc nền tảng nào về cách thức vận hành của lãi suất kép?",
      options: [
        "Compound interest only works if you stay in the game over time",
        "Compound interest only functions during the very first month of an investment",
        "Compounding requires changing financial advisors every single quarter",
        "Compound interest is strictly limited to government bond investments",
      ],
      optionsEn: [
        "Compound interest only works if you stay in the game over time",
        "Compound interest only functions during the very first month of an investment",
        "Compounding requires changing financial advisors every single quarter",
        "Compound interest is strictly limited to government bond investments",
      ],
      optionsVi: [
        "Lãi suất kép chỉ phát huy tác dụng nếu bạn bền bỉ tiếp tục ở lại trong cuộc chơi",
        "Lãi suất kép chỉ hoạt động trong tháng đầu tiên của khoản đầu tư",
        "Lãi kép đòi hỏi phải thay đổi cố vấn tài chính vào mỗi quý",
        "Lãi suất kép chỉ giới hạn nghiêm ngặt cho các khoản đầu tư trái phiếu chính phủ",
      ],
      correctAnswer: 0,
      explanation: 'In Segment 3, Housel emphasizes: "Housel explains that compound interest only works if you stay in the game."',
      explanationEn: 'In Segment 3, Housel emphasizes: "Housel explains that compound interest only works if you stay in the game."',
      explanationVi: 'Trong câu 3, Housel nhấn mạnh: "Housel giải thích rằng lãi suất kép chỉ phát huy tác dụng nếu bạn tiếp tục ở lại trong cuộc chơi."',
      referenceSegmentIndex: 3,
      targetedConcept: "Điều kiện tiên quyết của lãi kép: Ở lại cuộc chơi (Staying in the Game for Compounding)",
      targetedConceptEn: "Staying in the Game for Compounding",
      targetedConceptVi: "Điều kiện tiên quyết của lãi kép: Ở lại cuộc chơi",
    },
    {
      id: "q_psychology_of_money_3",
      question: "What destructive behavioral pattern causes most people to end up with nothing in the financial markets?",
      questionEn: "What destructive behavioral pattern causes most people to end up with nothing in the financial markets?",
      questionVi: "Kiểu mẫu hành vi sai lầm nào khiến phần lớn mọi người rốt cuộc đều trắng tay trên thị trường tài chính?",
      options: [
        "Wanting to get rich fast by jumping in, jumping out, and chasing speculative trends",
        "Holding broad-market index funds for more than twenty consecutive years",
        "Reading financial annual reports thoroughly before buying assets",
        "Consistently saving a fixed portion of monthly income into emergency funds",
      ],
      optionsEn: [
        "Wanting to get rich fast by jumping in, jumping out, and chasing speculative trends",
        "Holding broad-market index funds for more than twenty consecutive years",
        "Reading financial annual reports thoroughly before buying assets",
        "Consistently saving a fixed portion of monthly income into emergency funds",
      ],
      optionsVi: [
        "Tâm lý muốn làm giàu thật nhanh bằng cách nhảy vào, nhảy ra và đuổi theo các xu hướng",
        "Nắm giữ các quỹ chỉ số toàn thị trường liên tục trong hơn hai mươi năm",
        "Đọc kỹ các báo cáo tài chính thường niên trước khi mua tài sản",
        "Kiên định tiết kiệm một phần thu nhập hàng tháng vào quỹ dự phòng khẩn cấp",
      ],
      correctAnswer: 0,
      explanation: 'In Segments 4 & 5, the video highlights: "Most people want to get rich fast. They jump in, jump out, chase trends, and end up with nothing."',
      explanationEn: 'In Segments 4 & 5, the video highlights: "Most people want to get rich fast. They jump in, jump out, chase trends, and end up with nothing."',
      explanationVi: 'Trong các câu 4 & 5, video nhấn mạnh: "Hầu hết mọi người đều muốn làm giàu thật nhanh. Họ nhảy vào rồi nhảy ra, chạy theo xu hướng, và rốt cuộc chẳng còn lại gì."',
      referenceSegmentIndex: 5,
      targetedConcept: "Cạm bẫy của tâm lý làm giàu nhanh (The Trap of Chasing Fast Riches)",
      targetedConceptEn: "The Trap of Chasing Fast Riches",
      targetedConceptVi: "Cạm bẫy của tâm lý làm giàu nhanh",
    },
    {
      id: "q_psychology_of_money_4",
      question: "For approximately how long has Warren Buffett maintained his continuous investment career?",
      questionEn: "For approximately how long has Warren Buffett maintained his continuous investment career?",
      questionVi: "Warren Buffett đã duy trì sự nghiệp đầu tư liên tục của mình trong khoảng thời gian bao lâu?",
      options: [
        "For more than 70 years",
        "For approximately seven years",
        "Only during the recent tech boom of the last 24 months",
        "For less than a single calendar decade",
      ],
      optionsEn: [
        "For more than 70 years",
        "For approximately seven years",
        "Only during the recent tech boom of the last 24 months",
        "For less than a single calendar decade",
      ],
      optionsVi: [
        "Trong suốt hơn 70 năm qua",
        "Trong khoảng bảy năm",
        "Chỉ trong đợt bùng nổ công nghệ 24 tháng gần đây",
        "Trong chưa đầy một thập kỷ",
      ],
      correctAnswer: 0,
      explanation: 'In Segments 6 & 7, the speaker notes: "But Buffett? He\'s been investing for more than 70 years."',
      explanationEn: 'In Segments 6 & 7, the speaker notes: "But Buffett? He\'s been investing for more than 70 years."',
      explanationVi: 'Trong các câu 6 & 7, người nói ghi nhận: "Nhưng với Buffett thì sao? Ông ấy đã đầu tư liên tục trong hơn 70 năm qua."',
      referenceSegmentIndex: 7,
      targetedConcept: "Khung thời gian đầu tư phi thường của Buffett (Buffett's Exceptional Time Horizon)",
      targetedConceptEn: "Buffett's Exceptional Time Horizon",
      targetedConceptVi: "Khung thời gian đầu tư phi thường của Buffett",
    },
    {
      id: "q_psychology_of_money_5",
      question: "What does the narrator identify as the true 'magic' behind Warren Buffett's investing longevity?",
      questionEn: "What does the narrator identify as the true 'magic' behind Warren Buffett's investing longevity?",
      questionVi: "Người thuyết minh xác định điều gì mới là 'phép màu' thực sự đằng sau tuổi thọ đầu tư bền bỉ của Warren Buffett?",
      options: [
        "The real magic wasn't raw intellectual IQ, but that he stayed disciplined and continuously invested without quitting",
        "He literally sat at an office conference desk without standing up for seven decades",
        "He was an active professional blackjack card dealer in Nevada casinos",
        "His intelligence was average, but he was legally required by court order to hold shares",
      ],
      optionsEn: [
        "The real magic wasn't raw intellectual IQ, but that he stayed disciplined and continuously invested without quitting",
        "He literally sat at an office conference desk without standing up for seven decades",
        "He was an active professional blackjack card dealer in Nevada casinos",
        "His intelligence was average, but he was legally required by court order to hold shares",
      ],
      optionsVi: [
        "Điều kỳ diệu không nằm ở chỉ số IQ lý thuyết, mà là ông duy trì kỷ luật và liên tục đầu tư mà không bao giờ bỏ cuộc",
        "Ông thực sự ngồi tại bàn họp văn phòng suốt bảy thập kỷ mà không đứng dậy",
        "Ông từng là người chia bài blackjack chuyên nghiệp tại các sòng bạc Nevada",
        "Trí tuệ của ông rất bình thường, nhưng ông bị tòa án phán quyết bắt buộc phải nắm giữ cổ phiếu",
      ],
      correctAnswer: 0,
      explanation: 'In Segments 8 & 9, the speaker reveals: "The magic isn\'t his IQ. It\'s that he never left the table."',
      explanationEn: 'In Segments 8 & 9, the speaker reveals: "The magic isn\'t his IQ. It\'s that he never left the table."',
      explanationVi: 'Trong các câu 8 & 9, người nói hé lộ: "Điều kỳ diệu không nằm ở chỉ số IQ của ông. Mà là ở việc ông chưa bao giờ rời khỏi bàn chơi."',
      referenceSegmentIndex: 9,
      targetedConcept: "Ẩn dụ không rời bàn chơi (Never Leaving the Table Metaphor)",
      targetedConceptEn: "Never Leaving the Table Metaphor",
      targetedConceptVi: "Ẩn dụ không rời bàn chơi",
    },
    {
      id: "q_psychology_of_money_6",
      question: "What is the core lesson regarding compounding highlighted in 'The Psychology of Money'?",
      questionEn: "What is the core lesson regarding compounding highlighted in 'The Psychology of Money'?",
      questionVi: "Bài học cốt lõi nào về lãi suất kép được nêu bật trong 'Tâm Lý Học Về Tiền'?",
      options: [
        "Compounding needs time, not genius",
        "Compounding requires complex derivative options trading",
        "Compounding only works if you start with ten million dollars",
        "Compounding is an outdated theory disproven by modern computers",
      ],
      optionsEn: [
        "Compounding needs time, not genius",
        "Compounding requires complex derivative options trading",
        "Compounding only works if you start with ten million dollars",
        "Compounding is an outdated theory disproven by modern computers",
      ],
      optionsVi: [
        "Lãi kép cần thời gian chứ không cần thiên tài",
        "Lãi suất kép đòi hỏi giao dịch quyền chọn phái sinh phức tạp",
        "Lãi suất kép chỉ phát huy tác dụng nếu bạn khởi đầu với mười triệu đô la",
        "Lãi suất kép là một lý thuyết lỗi thời đã bị máy tính hiện đại bác bỏ",
      ],
      correctAnswer: 0,
      explanation: 'In Segments 10 & 11, the author concludes: "Compounding needs time, not genius. That\'s the lesson from The Psychology of Money."',
      explanationEn: 'In Segments 10 & 11, the author concludes: "Compounding needs time, not genius. That\'s the lesson from The Psychology of Money."',
      explanationVi: 'Trong các câu 10 & 11, tác giả đúc kết: "Lãi kép cần thời gian chứ không cần thiên tài. Đó chính là bài học cốt lõi từ Tâm Lý Học Về Tiền."',
      referenceSegmentIndex: 10,
      targetedConcept: "Lãi kép cần thời gian chứ không cần thiên tài (Compounding Needs Time, Not Genius)",
      targetedConceptEn: "Compounding Needs Time, Not Genius",
      targetedConceptVi: "Lãi kép cần thời gian chứ không cần thiên tài",
    },
    {
      id: "q_psychology_of_money_7",
      question: "What actionable behavioral advice does the video give to anyone seeking genuine wealth?",
      questionEn: "What actionable behavioral advice does the video give to anyone seeking genuine wealth?",
      questionVi: "Lời khuyên hành vi thực tế nào được video đưa ra cho bất kỳ ai muốn tìm kiếm sự giàu có chân chính?",
      options: [
        "Stop rushing, be patient, stay consistent, and master your mind rather than the market",
        "Borrow funds aggressively to purchase speculative cryptocurrencies",
        "Sell all assets the moment the stock market drops by two percent",
        "Follow daily gossip forums to trade emerging penny stocks",
      ],
      optionsEn: [
        "Stop rushing, be patient, stay consistent, and master your mind rather than the market",
        "Borrow funds aggressively to purchase speculative cryptocurrencies",
        "Sell all assets the moment the stock market drops by two percent",
        "Follow daily gossip forums to trade emerging penny stocks",
      ],
      optionsVi: [
        "Hãy ngừng vội vã, hãy kiên nhẫn, hãy kiên định, và làm chủ tâm trí bạn thay vì cố làm chủ thị trường",
        "Vay mượn vốn kịch kim để mua các đồng tiền mã hóa mang tính đầu cơ",
        "Bán tháo toàn bộ tài sản ngay khi thị trường chứng khoán giảm hai phần trăm",
        "Theo dõi các diễn đàn tin đồn hàng ngày để lướt sóng các cổ phiếu rác",
      ],
      correctAnswer: 0,
      explanation: 'In Segments 12, 13, 14 & 15, the video urges: "If you want wealth, stop rushing. Be patient. Stay consistent. That\'s the real secret. So master your mind, not the market."',
      explanationEn: 'In Segments 12, 13, 14 & 15, the video urges: "If you want wealth, stop rushing. Be patient. Stay consistent. That\'s the real secret. So master your mind, not the market."',
      explanationVi: 'Trong các câu 12, 13, 14 & 15, video nhắn nhủ: "Nếu bạn muốn giàu có, hãy ngừng vội vã. Hãy kiên nhẫn. Hãy kiên định. Đó mới là bí mật đích thực. Vì vậy hãy làm chủ tâm trí bạn, chứ không phải thị trường."',
      referenceSegmentIndex: 13,
      targetedConcept: "Làm chủ tâm trí thay vì làm chủ thị trường (Master Your Mind, Not the Market)",
      targetedConceptEn: "Master Your Mind, Not the Market",
      targetedConceptVi: "Làm chủ tâm trí thay vì làm chủ thị trường",
    },
    {
      id: "q_psychology_of_money_8",
      question: "What philosophical question does the narrator pose at the end of the video for the viewer to consider?",
      questionEn: "What philosophical question does the narrator pose at the end of the video for the viewer to consider?",
      questionVi: "Câu hỏi mang tính triết lý nào được người thuyết minh đặt ra ở cuối video để người xem cùng suy ngẫm?",
      options: [
        "Whether money is more about math or human behavior",
        "Whether central banks should replace physical paper currency with gold",
        "Whether corporate taxes should be increased to ninety percent globally",
        "Whether high school students should be prohibited from opening savings accounts",
      ],
      optionsEn: [
        "Whether money is more about math or human behavior",
        "Whether central banks should replace physical paper currency with gold",
        "Whether corporate taxes should be increased to ninety percent globally",
        "Whether high school students should be prohibited from opening savings accounts",
      ],
      optionsVi: [
        "Liệu rằng tiền bạc thiên về khía cạnh toán học hay là hành vi con người hơn",
        "Liệu các ngân hàng trung ương có nên thay thế tiền giấy vật lý bằng vàng",
        "Liệu thuế thu nhập doanh nghiệp có nên tăng lên chín mươi phần trăm trên toàn cầu",
        "Liệu học sinh trung học có nên bị cấm mở tài khoản tiết kiệm ngân hàng",
      ],
      correctAnswer: 0,
      explanation: 'In Segment 16, the video closes with an interactive question: "Comment. Do you think money is more math or behavior?"',
      explanationEn: 'In Segment 16, the video closes with an interactive question: "Comment. Do you think money is more math or behavior?"',
      explanationVi: 'Trong câu 16, video khép lại với câu hỏi thảo luận: "Hãy bình luận bên dưới. Bạn nghĩ rằng tiền bạc thiên về toán học hay hành vi hơn?"',
      referenceSegmentIndex: 16,
      targetedConcept: "Bản chất của tiền tệ: Toán học hay Hành vi (Money: Math vs Behavior)",
      targetedConceptEn: "Money: Math vs Behavior",
      targetedConceptVi: "Bản chất của tiền tệ: Toán học hay Hành vi",
    },
  ],
  generatedBy: "CONTEXTUAL_FALLBACK",
};

/**
 * The Psychology of Money: Warren Buffett's Greatest Secret
 * Slug: psychology-of-money-warren-buffett
 * External ID: DOgVUMfcb7U
 * 100% Calibrated Verbatim from YouTube Audio & Official Subtitles
 * Master Edition: Zero Merged Utterances, 1-Indexed (1..16), Complete Coverage
 */
export const LESSON_PSYCHOLOGY_OF_MONEY: MockVideoLesson = {
  id: "vid_psychology_of_money",
  slug: "psychology-of-money-warren-buffett",
  title: "The Psychology of Money: Warren Buffett's Greatest Secret",
  description: "Bí mật làm giàu vĩ đại nhất của nhà đầu tư huyền thoại Warren Buffett qua cuốn sách bán chạy toàn cầu 'The Psychology of Money' của tác giả Morgan Housel: sức mạnh của sự kiên nhẫn, thời gian và lãi suất kép.",
  sourceType: "YOUTUBE",
  externalId: "DOgVUMfcb7U",
  thumbnailUrl: "https://img.youtube.com/vi/DOgVUMfcb7U/hqdefault.jpg",
  durationSeconds: 48,
  durationFormatted: "00:48",
  cefrLevel: "B2",
  supportedTypes: "BOTH",
  categoryId: "cat_finance_wealth",
  categorySlug: "finance-wealth",
  categoryName: "Tài Chính & Tư Duy Đầu Tư",
  accent: "en-US",
  wpmSpeed: 145,
  viewCount: 52100,
  studyCount: 14300,
  quiz: QUIZ_PSYCHOLOGY_OF_MONEY,
  segments: [
    {
      "orderIndex": 1,
      "startTime": 0,
      "endTime": 5.86,
      "text": "In the book, The Psychology of Money, Morgan Housel shares Warren Buffett's real secret.",
      "translationVi": "Trong cuốn sách Tâm Lý Học Về Tiền, Morgan Housel đã chia sẻ bí mật thực sự của Warren Buffett.",
      "ipaUs": "/ɪn ðə bʊk ðə saɪˈkɑːlədʒi əv ˈmʌni ˈmɔːrɡən ˈhaʊsəl ʃerz ˈwɔːrən ˈbʌfəts ˈriːəl ˈsiːkrət/",
      "properNouns": [
        "The Psychology of Money",
        "Morgan Housel",
        "Warren Buffett's"
      ],
      "keywords": [
        "The Psychology of Money",
        "Morgan Housel",
        "Warren Buffett",
        "real secret"
      ],
      "explanationAi": "Tên tác phẩm kinh điển 'The Psychology of Money' và hai nhân vật tiêu biểu trong giới tài chính đầu tư toàn cầu.",
      "tokenCount": 14,
      "wordTimings": [{"word":"In","start":0,"end":0.24},{"word":"the","start":0.24,"end":0.4},{"word":"book,","start":0.4,"end":0.64},{"word":"The","start":0.64,"end":0.8},{"word":"Psychology","start":0.8,"end":1.36},{"word":"of","start":1.36,"end":1.6},{"word":"Money,","start":1.6,"end":2.32},{"word":"Morgan","start":2.32,"end":2.72},{"word":"Housel","start":2.72,"end":3.12},{"word":"shares","start":3.12,"end":3.36},{"word":"Warren","start":3.36,"end":3.76},{"word":"Buffett's","start":3.76,"end":4.24},{"word":"real","start":4.24,"end":4.48},{"word":"secret.","start":4.48,"end":5.86}]
    },
    {
      "orderIndex": 2,
      "startTime": 5.98,
      "endTime": 8.98,
      "text": "It's not stock-picking, it's patience.",
      "translationVi": "Đó không phải là việc chọn lọc cổ phiếu, mà chính là sự kiên nhẫn.",
      "ipaUs": "/ɪts nɑːt ˈstɑːkˌpɪkɪŋ ɪts ˈpeɪʃns/",
      "properNouns": [],
      "keywords": [
        "stock-picking",
        "patience"
      ],
      "explanationAi": "Cụm danh từ 'stock-picking' chỉ nghệ thuật/hoạt động chọn lọc từng mã cổ phiếu riêng lẻ, đối lập với đức tính 'patience' (sự kiên nhẫn).",
      "tokenCount": 5,
      "wordTimings": [{"word":"It's","start":5.98,"end":6.24},{"word":"not","start":6.24,"end":6.48},{"word":"stock-picking,","start":6.48,"end":7.36},{"word":"it's","start":7.36,"end":7.6},{"word":"patience.","start":7.6,"end":8.98}]
    },
    {
      "orderIndex": 3,
      "startTime": 9.1,
      "endTime": 13.38,
      "text": "Housel explains that compound interest only works if you stay in the game.",
      "translationVi": "Housel giải thích rằng lãi suất kép chỉ phát huy tác dụng nếu bạn tiếp tục ở lại trong cuộc chơi.",
      "ipaUs": "/ˈhaʊsəl ɪkˈspleɪnz ðæt ˈkɑːmpaʊnd ˈɪntrəst ˈoʊnli wɜːrks ɪf juː steɪ ɪn ðə ɡeɪm/",
      "properNouns": [
        "Housel"
      ],
      "keywords": [
        "compound interest",
        "stay in the game"
      ],
      "explanationAi": "Thuật ngữ tài chính 'compound interest' (lãi suất kép - kỳ quan thứ 8 của thế giới) và thành ngữ 'stay in the game' (bền bỉ trụ lại trong thị trường).",
      "tokenCount": 13,
      "wordTimings": [{"word":"Housel","start":9.1,"end":9.52},{"word":"explains","start":9.52,"end":9.84},{"word":"that","start":9.84,"end":10.16},{"word":"compound","start":10.16,"end":10.64},{"word":"interest","start":10.64,"end":11.12},{"word":"only","start":11.12,"end":11.36},{"word":"works","start":11.36,"end":11.6},{"word":"if","start":11.6,"end":11.84},{"word":"you","start":11.84,"end":12},{"word":"stay","start":12,"end":12.16},{"word":"in","start":12.16,"end":12.32},{"word":"the","start":12.32,"end":12.48},{"word":"game.","start":12.48,"end":13.38}]
    },
    {
      "orderIndex": 4,
      "startTime": 13.5,
      "endTime": 15.14,
      "text": "Most people want to get rich fast.",
      "translationVi": "Hầu hết mọi người đều khao khát làm giàu thật nhanh.",
      "ipaUs": "/moʊst ˈpiːpl wɑːnt tuː ɡet rɪtʃ fæst/",
      "properNouns": [],
      "keywords": [
        "get rich fast",
        "wealth trap"
      ],
      "explanationAi": "Cụm 'get rich fast' mô tả tâm lý nôn nóng muốn đạt được thành quả tài chính tức thì, điểm yếu chí mạng của các nhà đầu tư mới.",
      "tokenCount": 7,
      "wordTimings": [{"word":"Most","start":13.5,"end":13.68},{"word":"people","start":13.68,"end":13.92},{"word":"want","start":13.92,"end":14.08},{"word":"to","start":14.08,"end":14.16},{"word":"get","start":14.16,"end":14.32},{"word":"rich","start":14.32,"end":14.56},{"word":"fast.","start":14.56,"end":15.14}]
    },
    {
      "orderIndex": 5,
      "startTime": 15.26,
      "endTime": 18.98,
      "text": "They jump in, jump out, chase trends, and end up with nothing.",
      "translationVi": "Họ nhảy vào rồi nhảy ra, đuổi theo xu hướng, và rốt cuộc chẳng còn lại gì.",
      "ipaUs": "/ðeɪ dʒʌmp ɪn dʒʌmp aʊt tʃeɪs trendz ænd end ʌp wɪð ˈnʌθɪŋ/",
      "properNouns": [],
      "keywords": [
        "jump in",
        "jump out",
        "chase trends",
        "end up with nothing"
      ],
      "explanationAi": "Chuỗi động từ mô tả hành vi lướt sóng đầu cơ ngắn hạn (trading) đầy rủi ro dẫn đến cảnh trắng tay: 'jump in, jump out, chase trends'.",
      "tokenCount": 12,
      "wordTimings": [{"word":"They","start":15.26,"end":15.44},{"word":"jump","start":15.44,"end":15.68},{"word":"in,","start":15.68,"end":16.16},{"word":"jump","start":16.16,"end":16.4},{"word":"out,","start":16.4,"end":16.88},{"word":"chase","start":16.88,"end":17.2},{"word":"trends,","start":17.2,"end":18},{"word":"and","start":18,"end":18.24},{"word":"end","start":18.24,"end":18.48},{"word":"up","start":18.48,"end":18.56},{"word":"with","start":18.56,"end":18.8},{"word":"nothing.","start":18.8,"end":18.98}]
    },
    {
      "orderIndex": 6,
      "startTime": 19.1,
      "endTime": 20.32,
      "text": "But Buffett?",
      "translationVi": "Nhưng còn Buffett thì sao?",
      "ipaUs": "/bʌt ˈbʌfət/",
      "properNouns": [
        "Buffett"
      ],
      "keywords": [
        "Buffett",
        "contrast"
      ],
      "explanationAi": "Câu hỏi tu từ ngắn tạo sự tương phản kịch tính giữa số đông nôn nóng và triết lý đầu tư kiên định của Warren Buffett.",
      "tokenCount": 2,
      "wordTimings": [{"word":"But","start":19.1,"end":19.28},{"word":"Buffett?","start":19.28,"end":20.32}]
    },
    {
      "orderIndex": 7,
      "startTime": 20.56,
      "endTime": 23.14,
      "text": "He's been investing for more than 70 years.",
      "translationVi": "Ông ấy đã đầu tư liên tục trong suốt hơn 70 năm qua.",
      "ipaUs": "/hiːz bɪn ɪnˈvestɪŋ fɔːr mɔːr ðæn ˈsevnti jɪrz/",
      "properNouns": [],
      "keywords": [
        "investing",
        "more than 70 years"
      ],
      "explanationAi": "Thì hiện tại hoàn thành tiếp diễn 'has been investing' nhấn mạnh hành động đầu tư bền bỉ, xuyên suốt kéo dài hơn 7 thập kỷ.",
      "tokenCount": 8,
      "wordTimings": [{"word":"He's","start":20.56,"end":20.88},{"word":"been","start":20.88,"end":20.96},{"word":"investing","start":20.96,"end":21.36},{"word":"for","start":21.36,"end":21.6},{"word":"more","start":21.6,"end":21.84},{"word":"than","start":21.84,"end":22.08},{"word":"70","start":22.08,"end":22.4},{"word":"years.","start":22.4,"end":23.14}]
    },
    {
      "orderIndex": 8,
      "startTime": 23.26,
      "endTime": 25.06,
      "text": "The magic isn't his IQ.",
      "translationVi": "Phép màu không nằm ở chỉ số IQ của ông.",
      "ipaUs": "/ðə ˈmædʒɪk ˈɪznt hɪz ˌaɪˈkjuː/",
      "properNouns": [
        "IQ"
      ],
      "keywords": [
        "magic",
        "IQ"
      ],
      "explanationAi": "Từ 'magic' ẩn dụ cho kết quả phi thường; người nói khẳng định thành công vượt bậc không bắt nguồn từ trí tuệ siêu phàm đơn thuần.",
      "tokenCount": 5,
      "wordTimings": [{"word":"The","start":23.26,"end":23.44},{"word":"magic","start":23.44,"end":23.68},{"word":"isn't","start":23.68,"end":24},{"word":"his","start":24,"end":24.16},{"word":"IQ.","start":24.16,"end":25.06}]
    },
    {
      "orderIndex": 9,
      "startTime": 25.18,
      "endTime": 27.22,
      "text": "It's that he never left the table.",
      "translationVi": "Mà chính là ở việc ông chưa bao giờ rời khỏi bàn chơi.",
      "ipaUs": "/ɪts ðæt hiː ˈnevər left ðə ˈteɪbl/",
      "properNouns": [],
      "keywords": [
        "never left the table",
        "consistency"
      ],
      "explanationAi": "Hình ảnh ẩn dụ 'never left the table' bắt nguồn từ sòng bạc nhưng mang hàm ý tích cực: không bao giờ rút vốn hay đầu hàng trước biến động.",
      "tokenCount": 7,
      "wordTimings": [{"word":"It's","start":25.18,"end":25.28},{"word":"that","start":25.28,"end":25.52},{"word":"he","start":25.52,"end":25.76},{"word":"never","start":25.76,"end":25.92},{"word":"left","start":25.92,"end":26.16},{"word":"the","start":26.16,"end":26.4},{"word":"table.","start":26.4,"end":27.22}]
    },
    {
      "orderIndex": 10,
      "startTime": 27.34,
      "endTime": 30.26,
      "text": "Compounding needs time, not genius.",
      "translationVi": "Lãi kép cần thời gian chứ không cần thiên tài.",
      "ipaUs": "/kəmˈpaʊndɪŋ niːdz taɪm nɑːt ˈdʒiːniəs/",
      "properNouns": [],
      "keywords": [
        "compounding",
        "needs time",
        "not genius"
      ],
      "explanationAi": "Chân lý cốt lõi của Morgan Housel: sức mạnh của thời gian trong công thức lãi kép có trọng số lớn hơn nhiều so với tỷ suất lợi nhuận ngắn hạn.",
      "tokenCount": 5,
      "wordTimings": [{"word":"Compounding","start":27.34,"end":28},{"word":"needs","start":28,"end":28.32},{"word":"time,","start":28.32,"end":28.96},{"word":"not","start":28.96,"end":29.28},{"word":"genius.","start":29.28,"end":30.26}]
    },
    {
      "orderIndex": 11,
      "startTime": 30.38,
      "endTime": 33.14,
      "text": "That's the lesson from The Psychology of Money.",
      "translationVi": "Đó chính là bài học sâu sắc từ Tâm Lý Học Về Tiền.",
      "ipaUs": "/ðæts ðə ˈlesn frəm ðə saɪˈkɑːlədʒi əv ˈmʌni/",
      "properNouns": [
        "The Psychology of Money"
      ],
      "keywords": [
        "lesson",
        "The Psychology of Money"
      ],
      "explanationAi": "Tổng kết thông điệp cốt lõi của tác phẩm kinh điển về tài chính hành vi.",
      "tokenCount": 8,
      "wordTimings": [{"word":"That's","start":30.38,"end":30.56},{"word":"the","start":30.56,"end":30.72},{"word":"lesson","start":30.72,"end":31.04},{"word":"from","start":31.04,"end":31.28},{"word":"The","start":31.28,"end":31.52},{"word":"Psychology","start":31.52,"end":32.08},{"word":"of","start":32.08,"end":32.32},{"word":"Money.","start":32.32,"end":33.14}]
    },
    {
      "orderIndex": 12,
      "startTime": 33.26,
      "endTime": 35.3,
      "text": "If you want wealth, stop rushing.",
      "translationVi": "Nếu bạn khao khát sự giàu có, hãy ngừng việc hấp tấp vội vã.",
      "ipaUs": "/ɪf juː wɑːnt welθ stɑːp ˈrʌʃɪŋ/",
      "properNouns": [],
      "keywords": [
        "wealth",
        "stop rushing"
      ],
      "explanationAi": "Cấu trúc mệnh lệnh 'stop rushing' khuyên người học phải từ bỏ tâm lý đốt cháy giai đoạn để xây dựng nền tảng tài chính bền vững.",
      "tokenCount": 6,
      "wordTimings": [{"word":"If","start":33.26,"end":33.36},{"word":"you","start":33.36,"end":33.52},{"word":"want","start":33.52,"end":33.76},{"word":"wealth,","start":33.76,"end":34.4},{"word":"stop","start":34.4,"end":34.72},{"word":"rushing.","start":34.72,"end":35.3}]
    },
    {
      "orderIndex": 13,
      "startTime": 35.42,
      "endTime": 37.54,
      "text": "Be patient. Stay consistent.",
      "translationVi": "Hãy kiên nhẫn. Hãy kiên định.",
      "ipaUs": "/biː ˈpeɪʃnt steɪ kənˈsɪstənt/",
      "properNouns": [],
      "keywords": [
        "be patient",
        "stay consistent"
      ],
      "explanationAi": "Hai câu mệnh lệnh ngắn song song 'Be patient' và 'Stay consistent' tạo nhịp điệu dứt khoát, khắc sâu hai đức tính then chốt của nhà đầu tư.",
      "tokenCount": 4,
      "wordTimings": [{"word":"Be","start":35.42,"end":35.6},{"word":"patient.","start":35.6,"end":36.4},{"word":"Stay","start":36.4,"end":36.64},{"word":"consistent.","start":36.64,"end":37.54}]
    },
    {
      "orderIndex": 14,
      "startTime": 37.66,
      "endTime": 39.22,
      "text": "That's the real secret.",
      "translationVi": "Đó mới thực sự là bí quyết cốt tử.",
      "ipaUs": "/ðæts ðə ˈriːəl ˈsiːkrət/",
      "properNouns": [],
      "keywords": [
        "real secret"
      ],
      "explanationAi": "Điệp từ ngữ 'real secret' liên kết vòng quay trở lại mở đầu bài học, nhấn mạnh bản chất của làm giàu bền vững.",
      "tokenCount": 4,
      "wordTimings": [{"word":"That's","start":37.66,"end":37.84},{"word":"the","start":37.84,"end":38.08},{"word":"real","start":38.08,"end":38.24},{"word":"secret.","start":38.24,"end":39.22}]
    },
    {
      "orderIndex": 15,
      "startTime": 39.34,
      "endTime": 42.42,
      "text": "So master your mind, not the market.",
      "translationVi": "Vì vậy hãy làm chủ tâm trí bạn, chứ không phải thị trường.",
      "ipaUs": "/soʊ ˈmæstər jʊər maɪnd nɑːt ðə ˈmɑːrkɪt/",
      "properNouns": [],
      "keywords": [
        "master your mind",
        "market",
        "behavioral finance"
      ],
      "explanationAi": "Châm ngôn đắt giá của tài chính hành vi: thị trường luôn biến động khôn lường, điều duy nhất ta kiểm soát được là cảm xúc và tâm lý của chính mình.",
      "tokenCount": 7,
      "wordTimings": [{"word":"So","start":39.34,"end":39.52},{"word":"master","start":39.52,"end":39.92},{"word":"your","start":39.92,"end":40.08},{"word":"mind,","start":40.08,"end":40.72},{"word":"not","start":40.72,"end":40.88},{"word":"the","start":40.88,"end":41.12},{"word":"market.","start":41.12,"end":42.42}]
    },
    {
      "orderIndex": 16,
      "startTime": 42.54,
      "endTime": 46.16,
      "text": "Comment. Do you think money is more math or behavior?",
      "translationVi": "Hãy bình luận. Bạn nghĩ rằng tiền bạc thiên về toán học hay hành vi hơn?",
      "ipaUs": "/ˈkɑːment duː juː θɪŋk ˈmʌni ɪz mɔːr mæθ ɔːr bɪˈheɪvjər/",
      "properNouns": [],
      "keywords": [
        "comment",
        "money",
        "math",
        "behavior"
      ],
      "explanationAi": "Câu hỏi mở tương tác khơi gợi cuộc tranh luận kinh điển: tài chính cá nhân là các phép tính số liệu (math) hay kỷ luật cảm xúc (behavior).",
      "tokenCount": 10,
      "wordTimings": [{"word":"Comment.","start":42.54,"end":43.52},{"word":"Do","start":43.52,"end":43.76},{"word":"you","start":43.76,"end":43.92},{"word":"think","start":43.92,"end":44.08},{"word":"money","start":44.08,"end":44.32},{"word":"is","start":44.32,"end":44.48},{"word":"more","start":44.48,"end":44.72},{"word":"math","start":44.72,"end":44.96},{"word":"or","start":44.96,"end":45.12},{"word":"behavior?","start":45.12,"end":46.16}]
    }
  ],
};
