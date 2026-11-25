import { MockVideoLesson, VideoQuizData } from "../types";

/**
 * Bilingual Contextual Reading Comprehension Quiz for Simon Sinek's Golden Circle
 */
export const QUIZ_SIMON_SINEK: VideoQuizData = {
  lessonId: "vid_simon_sinek_golden_circle",
  lessonTitle: "Simon Sinek: How Great Leaders Inspire Action (The Golden Circle)",
  totalQuestions: 8,
  xpReward: 40,
  questions: [
    {
      id: "q_simon_sinek_1",
      question: "How does Simon Sinek frame the opening inquiry of his presentation?",
      questionEn: "How does Simon Sinek frame the opening inquiry of his presentation?",
      questionVi: "Simon Sinek đặt ra câu hỏi gợi mở đầu bài thuyết trình của mình như thế nào?",
      options: [
        "How do you explain when others are able to achieve things that seem to defy all assumptions?",
        "How can corporations cut manufacturing costs by outsourcing abroad?",
        "Why do ancient mathematical formulas remain unproven in modern biology?",
        "How should international trade organizations regulate consumer electronics?",
      ],
      optionsEn: [
        "How do you explain when others are able to achieve things that seem to defy all assumptions?",
        "How can corporations cut manufacturing costs by outsourcing abroad?",
        "Why do ancient mathematical formulas remain unproven in modern biology?",
        "How should international trade organizations regulate consumer electronics?",
      ],
      optionsVi: [
        "Làm sao bạn giải thích được khi những người khác có thể đạt được những điều dường như đi ngược lại mọi giả định thông thường?",
        "Làm cách nào các tập đoàn có thể cắt giảm chi phí sản xuất bằng cách thuê ngoài?",
        "Tại sao các công thức toán học cổ đại vẫn chưa được chứng minh trong sinh học hiện đại?",
        "Các tổ chức thương mại quốc tế nên điều tiết đồ điện tử tiêu dùng như thế nào?",
      ],
      correctAnswer: 0,
      explanation: 'In Segments 1 & 2, Sinek poses the foundational questions: "How do you explain when things don\'t go as we assume? Or better, how do you explain when others are able to achieve things that seem to defy all of the assumptions?"',
      explanationEn: 'In Segments 1 & 2, Sinek poses the foundational questions: "How do you explain when things don\'t go as we assume? Or better, how do you explain when others are able to achieve things that seem to defy all of the assumptions?"',
      explanationVi: 'Trong câu 1 & 2, Sinek đặt ra câu hỏi nền tảng: "Làm thế nào bạn giải thích được khi mọi việc không diễn ra như chúng ta vẫn nghĩ? Hay đúng hơn, làm sao bạn giải thích được khi những người khác có thể đạt được những điều dường như đi ngược lại mọi quy luật thông thường?"',
      referenceSegmentIndex: 2,
      targetedConcept: "Câu hỏi gợi mở & Bất chấp mọi giả định (Defying Assumptions Inquiry)",
      targetedConceptEn: "Defying Assumptions Inquiry",
      targetedConceptVi: "Câu hỏi gợi mở & Bất chấp mọi giả định",
    },
    {
      id: "q_simon_sinek_2",
      question: "Why does Simon Sinek use Apple as a paradox in his opening argument?",
      questionEn: "Why does Simon Sinek use Apple as a paradox in his opening argument?",
      questionVi: "Tại sao Simon Sinek lại đưa trường hợp của Apple ra như một nghịch lý trong luận điểm mở đầu của mình?",
      options: [
        "Despite being just a computer company with the same access to talent, agencies, and consultants, Apple is consistently far more innovative",
        "Apple manufactures the cheapest desktop computers on the global market",
        "Apple completely refuses to do any commercial marketing or advertising",
        "Apple holds an absolute government monopoly over computer operating systems",
      ],
      optionsEn: [
        "Despite being just a computer company with the same access to talent, agencies, and consultants, Apple is consistently far more innovative",
        "Apple manufactures the cheapest desktop computers on the global market",
        "Apple completely refuses to do any commercial marketing or advertising",
        "Apple holds an absolute government monopoly over computer operating systems",
      ],
      optionsVi: [
        "Dù chỉ là một công ty máy tính có cùng khả năng tiếp cận nhân tài, đại lý và chuyên gia tư vấn, Apple vẫn liên tục đổi mới vượt trội hơn hẳn",
        "Apple sản xuất những chiếc máy tính để bàn rẻ nhất trên thị trường toàn cầu",
        "Apple hoàn toàn từ chối thực hiện bất kỳ hoạt động tiếp thị hay quảng cáo thương mại nào",
        "Apple nắm độc quyền tuyệt đối từ chính phủ về hệ điều hành máy tính",
      ],
      correctAnswer: 0,
      explanation: 'In Segments 5 to 8, Sinek highlights: "And yet, they\'re just a computer company... They have the same access to the same talent, the same agencies, the same consultants, the same media. Then why is it that they seem to have something different?"',
      explanationEn: 'In Segments 5 to 8, Sinek highlights: "And yet, they\'re just a computer company... They have the same access to the same talent, the same agencies, the same consultants, the same media. Then why is it that they seem to have something different?"',
      explanationVi: 'Trong các câu 5 đến 8, Sinek nhấn mạnh: "Thế nhưng, họ cũng chỉ là một công ty máy tính... Họ có cùng khả năng tiếp cận nhân tài, các đại lý, chuyên gia tư vấn và các kênh truyền thông như nhau. Vậy tại sao họ dường như lại sở hữu một điều gì đó khác biệt?"',
      referenceSegmentIndex: 7,
      targetedConcept: "Nghịch lý đổi mới sáng tạo của Apple (The Apple Innovation Paradox)",
      targetedConceptEn: "The Apple Innovation Paradox",
      targetedConceptVi: "Nghịch lý đổi mới sáng tạo của Apple",
    },
    {
      id: "q_simon_sinek_3",
      question: "What makes Martin Luther King Jr.'s leadership of the Civil Rights Movement such a compelling question for Sinek?",
      questionEn: "What makes Martin Luther King Jr.'s leadership of the Civil Rights Movement such a compelling question for Sinek?",
      questionVi: "Điều gì khiến vai trò lãnh đạo của Martin Luther King Jr. trong Phong trào Dân quyền trở thành một câu hỏi đầy trăn trở đối với Sinek?",
      options: [
        "He wasn't the only man who suffered in pre-civil rights America, nor the only great orator, yet he was the one who rallied the movement",
        "He was the wealthiest politician in the United States Congress at that time",
        "He invented audio broadcasting loudspeakers to amplify his voice across cities",
        "He possessed a formal military rank that commanded national troops",
      ],
      optionsEn: [
        "He wasn't the only man who suffered in pre-civil rights America, nor the only great orator, yet he was the one who rallied the movement",
        "He was the wealthiest politician in the United States Congress at that time",
        "He invented audio broadcasting loudspeakers to amplify his voice across cities",
        "He possessed a formal military rank that commanded national troops",
      ],
      optionsVi: [
        "Ông không phải người duy nhất chịu áp bức ở nước Mỹ thời tiền dân quyền, cũng không phải nhà hùng biện xuất sắc duy nhất, nhưng lại là người dẫn dắt phong trào",
        "Ông là chính trị gia giàu có nhất trong Quốc hội Hoa Kỳ vào thời điểm đó",
        "Ông đã phát minh ra loa phóng thanh truyền thông để khuếch đại giọng nói khắp các thành phố",
        "Ông sở hữu quân hàm chính quy chỉ huy các lực lượng vũ trang quốc gia",
      ],
      correctAnswer: 0,
      explanation: 'In Segments 9, 10 & 11, Sinek asks: "Why is it that Martin Luther King led the Civil Rights Movement? He wasn\'t the only man who suffered in pre-civil rights America, and he certainly wasn\'t the only great orator of the day. Why him?"',
      explanationEn: 'In Segments 9, 10 & 11, Sinek asks: "Why is it that Martin Luther King led the Civil Rights Movement? He wasn\'t the only man who suffered in pre-civil rights America, and he certainly wasn\'t the only great orator of the day. Why him?"',
      explanationVi: 'Trong các câu 9, 10 & 11, Sinek đặt vấn đề: "Tại sao Martin Luther King lại là người dẫn dắt Phong trào Dân quyền? Ông không phải người duy nhất chịu áp bức ở nước Mỹ thời kỳ tiền dân quyền, và ông cũng chắc chắn không phải nhà hùng biện xuất sắc duy nhất thời bấy giờ. Tại sao lại là ông ấy?"',
      referenceSegmentIndex: 10,
      targetedConcept: "Sức mạnh dẫn dắt của Martin Luther King Jr. (Leadership of Martin Luther King Jr.)",
      targetedConceptEn: "Leadership of Martin Luther King Jr.",
      targetedConceptVi: "Sức mạnh dẫn dắt của Martin Luther King Jr.",
    },
    {
      id: "q_simon_sinek_4",
      question: "Why is the success of the Wright brothers in achieving powered human flight so remarkable compared to their competitors?",
      questionEn: "Why is the success of the Wright brothers in achieving powered human flight so remarkable compared to their competitors?",
      questionVi: "Tại sao thành công của anh em nhà Wright trong việc thực hiện chuyến bay có người lái lại đáng kinh ngạc so với các đối thủ của họ?",
      options: [
        "Other competing teams were better qualified and better funded, yet the Wright brothers beat them to it",
        "The Wright brothers purchased pre-assembled aircraft engines from European inventors",
        "They received massive financial grants from the United States military department",
        "All other competing aviation engineers had decided to retire permanently",
      ],
      optionsEn: [
        "Other competing teams were better qualified and better funded, yet the Wright brothers beat them to it",
        "The Wright brothers purchased pre-assembled aircraft engines from European inventors",
        "They received massive financial grants from the United States military department",
        "All other competing aviation engineers had decided to retire permanently",
      ],
      optionsVi: [
        "Các đội ngũ đối thủ khác có chuyên môn cao hơn và được cấp vốn dồi dào hơn, vậy mà anh em nhà Wright đã vượt mặt họ",
        "Anh em nhà Wright đã mua các động cơ máy bay lắp ráp sẵn từ các nhà phát minh châu Âu",
        "Họ nhận được các khoản tài trợ tài chính khổng lồ từ bộ quân sự Hoa Kỳ",
        "Tất cả các kỹ sư hàng không cạnh tranh khác đều đã quyết định nghỉ hưu vĩnh viễn",
      ],
      correctAnswer: 0,
      explanation: 'In Segments 12, 13 & 14, Sinek notes: "The Wright brothers were able to figure out controlled, powered man flight when there were certainly other teams who were better qualified, better funded... and the Wright brothers beat them to it."',
      explanationEn: 'In Segments 12, 13 & 14, Sinek notes: "The Wright brothers were able to figure out controlled, powered man flight when there were certainly other teams who were better qualified, better funded... and the Wright brothers beat them to it."',
      explanationVi: 'Trong các câu 12, 13 & 14, Sinek ghi nhận: "Anh em nhà Wright lại có thể tìm ra chuyến bay có người lái, có động cơ và được kiểm soát, trong khi chắc chắn có những đội ngũ khác có chuyên môn cao hơn, được cấp vốn dồi dào hơn... vậy mà họ không làm được, và anh em nhà Wright đã vượt mặt họ."',
      referenceSegmentIndex: 13,
      targetedConcept: "Anh em nhà Wright và cuộc đua hàng không (The Wright Brothers Flight Breakthrough)",
      targetedConceptEn: "The Wright Brothers Flight Breakthrough",
      targetedConceptVi: "Anh em nhà Wright và cuộc đua hàng không",
    },
    {
      id: "q_simon_sinek_5",
      question: "How did Simon Sinek's discovery three and a half years earlier impact his worldview and behavior?",
      questionEn: "How did Simon Sinek's discovery three and a half years earlier impact his worldview and behavior?",
      questionVi: "Phát hiện cách đó ba năm rưỡi của Simon Sinek đã tác động như thế nào đến thế giới quan và hành vi của ông?",
      options: [
        "It profoundly changed his view on how the world worked and the way he operated within it",
        "It convinced him to quit public speaking and pursue aeronautical engineering full-time",
        "It proved that financial capital is the sole determinant of business innovation",
        "It showed that public marketing campaigns always guarantee commercial success",
      ],
      optionsEn: [
        "It profoundly changed his view on how the world worked and the way he operated within it",
        "It convinced him to quit public speaking and pursue aeronautical engineering full-time",
        "It proved that financial capital is the sole determinant of business innovation",
        "It showed that public marketing campaigns always guarantee commercial success",
      ],
      optionsVi: [
        "Nó đã thay đổi sâu sắc cách nhìn nhận của ông về cách thế giới vận hành và cách ông hoạt động trong cuộc sống",
        "Nó thuyết phục ông từ bỏ việc diễn thuyết để chuyển sang theo đuổi kỹ thuật hàng không",
        "Nó chứng minh rằng nguồn vốn tài chính là yếu tố duy nhất quyết định sự đổi mới kinh doanh",
        "Nó cho thấy rằng các chiến dịch tiếp thị đại chúng luôn đảm bảo thành công thương mại",
      ],
      correctAnswer: 0,
      explanation: 'In Segments 16, 17 & 18, Sinek reveals: "About three and a half years ago, I made a discovery. And this discovery profoundly changed my view on how I thought the world worked, and it even profoundly changed the way in which I operate in it."',
      explanationEn: 'In Segments 16, 17 & 18, Sinek reveals: "About three and a half years ago, I made a discovery. And this discovery profoundly changed my view on how I thought the world worked, and it even profoundly changed the way in which I operate in it."',
      explanationVi: 'Trong các câu 16, 17 & 18, Sinek chia sẻ: "Khoảng ba năm rưỡi trước, tôi đã có một phát hiện. Và phát hiện này đã thay đổi sâu sắc cách nhìn nhận của tôi về cách thế giới vận hành, và nó thậm chí còn thay đổi sâu sắc cách tôi hành động trong cuộc sống."',
      referenceSegmentIndex: 17,
      targetedConcept: "Bước ngoặt nhận thức sâu sắc của tác giả (Profound Shift in Worldview)",
      targetedConceptEn: "Profound Shift in Worldview",
      targetedConceptVi: "Bước ngoặt nhận thức sâu sắc của tác giả",
    },
    {
      id: "q_simon_sinek_6",
      question: "What surprising pattern did Simon Sinek identify among all great inspiring leaders and organizations?",
      questionEn: "What surprising pattern did Simon Sinek identify among all great inspiring leaders and organizations?",
      questionVi: "Quy luật đáng ngạc nhiên nào được Simon Sinek nhận diện ở tất cả các nhà lãnh đạo và tổ chức truyền cảm hứng vĩ đại?",
      options: [
        "Whether Apple, Martin Luther King, or the Wright brothers, they all think, act, and communicate the exact same way",
        "They all possess significantly larger corporate budgets than their nearest rivals",
        "They avoid taking any strategic risks until consumer consensus is fully documented",
        "They hire the same advertising consultancy firm headquartered in London",
      ],
      optionsEn: [
        "Whether Apple, Martin Luther King, or the Wright brothers, they all think, act, and communicate the exact same way",
        "They all possess significantly larger corporate budgets than their nearest rivals",
        "They avoid taking any strategic risks until consumer consensus is fully documented",
        "They hire the same advertising consultancy firm headquartered in London",
      ],
      optionsVi: [
        "Dù là Apple, Martin Luther King hay anh em nhà Wright, họ đều suy nghĩ, hành động và truyền đạt theo cùng một cách chính xác",
        "Họ đều sở hữu ngân sách doanh nghiệp lớn hơn đáng kể so với các đối thủ gần nhất",
        "Họ tránh mọi rủi ro chiến lược cho đến khi sự đồng thuận của người tiêu dùng được ghi nhận đầy đủ",
        "Họ thuê cùng một công ty tư vấn quảng cáo có trụ sở tại Luân Đôn",
      ],
      correctAnswer: 0,
      explanation: 'In Segments 19 & 20, Sinek summarizes: "As it turns out, all the great inspiring leaders and organizations in the world, whether it\'s Apple or Martin Luther King or the Wright brothers, they all think, act and communicate the exact same way."',
      explanationEn: 'In Segments 19 & 20, Sinek summarizes: "As it turns out, all the great inspiring leaders and organizations in the world, whether it\'s Apple or Martin Luther King or the Wright brothers, they all think, act and communicate the exact same way."',
      explanationVi: 'Trong các câu 19 & 20, Sinek tóm lược: "Hóa ra, tất cả những nhà lãnh đạo và tổ chức truyền cảm hứng vĩ đại trên thế giới, dù là Apple, Martin Luther King hay anh em nhà Wright, họ đều suy nghĩ, hành động và truyền đạt thông điệp theo cùng một phương thức chính xác."',
      referenceSegmentIndex: 20,
      targetedConcept: "Quy luật đồng nhất của các nhà lãnh đạo vĩ đại (The Universal Inspiring Pattern)",
      targetedConceptEn: "The Universal Inspiring Pattern",
      targetedConceptVi: "Quy luật đồng nhất của các nhà lãnh đạo vĩ đại",
    },
    {
      id: "q_simon_sinek_7",
      question: "How does the communication pattern of inspiring leaders compare to that of everyone else, and what is Simon Sinek's core takeaway?",
      questionEn: "How does the communication pattern of inspiring leaders compare to that of everyone else, and what is Simon Sinek's core takeaway?",
      questionVi: "Phương thức truyền đạt thông điệp của các nhà lãnh đạo truyền cảm hứng so với phần còn lại của thế giới như thế nào?",
      options: [
        "It is the complete opposite to everyone else: people don't buy what you do, they buy why you do it",
        "It is virtually identical to mainstream corporate sales scripts and TV commercials",
        "It relies strictly on aggressive price discounting and promotional vouchers",
        "It follows the exact marketing manuals printed in business textbooks",
      ],
      optionsEn: [
        "It is the complete opposite to everyone else: people don't buy what you do, they buy why you do it",
        "It is virtually identical to mainstream corporate sales scripts and TV commercials",
        "It relies strictly on aggressive price discounting and promotional vouchers",
        "It follows the exact marketing manuals printed in business textbooks",
      ],
      optionsVi: [
        "Nó hoàn toàn trái ngược với phần còn lại của thế giới: người ta không mua những gì bạn làm, họ mua lý do tại sao bạn làm điều đó",
        "Nó hầu như giống hệt các kịch bản bán hàng doanh nghiệp chính thống và quảng cáo truyền hình",
        "Nó hoàn toàn dựa vào việc giảm giá mạnh tay và phiếu ưu đãi khuyến mãi",
        "Nó tuân thủ chính xác các cẩm nang tiếp thị được in trong sách giáo khoa kinh doanh",
      ],
      correctAnswer: 0,
      explanation: 'In Segments 21 & 56, Sinek emphasizes: "And it\'s the complete opposite to everyone else... What it proves to us is that people don\'t buy what you do; people buy why you do it."',
      explanationEn: 'In Segments 21 & 56, Sinek emphasizes: "And it\'s the complete opposite to everyone else... What it proves to us is that people don\'t buy what you do; people buy why you do it."',
      explanationVi: 'Trong câu 21 & 56, Sinek nhấn mạnh: "Và cách làm đó hoàn toàn trái ngược với phần còn lại của thế giới... Điều này chứng minh cho chúng ta thấy: Mọi người không mua những gì bạn làm; người ta mua lý do tại sao bạn làm điều đó."',
      referenceSegmentIndex: 21,
      targetedConcept: "Sự đối lập hoàn toàn với số đông & Triết lý cốt lõi (Complete Opposite to Everyone Else)",
      targetedConceptEn: "Complete Opposite to Everyone Else",
      targetedConceptVi: "Sự đối lập hoàn toàn với số đông & Triết lý cốt lõi",
    },
    {
      id: "q_simon_sinek_8",
      question: "What does Simon Sinek call the simple theoretical framework he codified to explain how leaders inspire action?",
      questionEn: "What does Simon Sinek call the simple theoretical framework he codified to explain how leaders inspire action?",
      questionVi: "Simon Sinek gọi khung lý thuyết đơn giản mà ông đã hệ thống hóa để giải thích cách các nhà lãnh đạo truyền cảm hứng là gì?",
      options: [
        "The Golden Circle (Why - How - What)",
        "The Hierarchy of Human Needs",
        "The Blue Ocean Strategy Framework",
        "The Corporate Innovation Matrix",
      ],
      optionsEn: [
        "The Golden Circle (Why - How - What)",
        "The Hierarchy of Human Needs",
        "The Blue Ocean Strategy Framework",
        "The Corporate Innovation Matrix",
      ],
      optionsVi: [
        "Vòng Tròn Vàng - The Golden Circle (Tại sao - Thế nào - Cái gì)",
        "Tháp nhu cầu của con người (The Hierarchy of Human Needs)",
        "Khung chiến lược Đại dương xanh (The Blue Ocean Strategy Framework)",
        "Ma trận Đổi mới Doanh nghiệp (The Corporate Innovation Matrix)",
      ],
      correctAnswer: 0,
      explanation: 'In Segments 22, 23 & 24, Sinek concludes: "All I did was codify it, and it\'s probably the world\'s simplest idea. I call it the golden circle. Why? How? What?"',
      explanationEn: 'In Segments 22, 23 & 24, Sinek concludes: "All I did was codify it, and it\'s probably the world\'s simplest idea. I call it the golden circle. Why? How? What?"',
      explanationVi: 'Trong các câu 22, 23 & 24, Sinek kết luận: "Tất cả những gì tôi làm là hệ thống hóa nó lại, và đây có lẽ là ý tưởng giản đơn nhất thế giới. Tôi gọi nó là Vòng Tròn Vàng (The Golden Circle). Tại sao? Thế nào? Cái gì?"',
      referenceSegmentIndex: 23,
      targetedConcept: "Mô hình Vòng Tròn Vàng (The Golden Circle Framework)",
      targetedConceptEn: "The Golden Circle Framework",
      targetedConceptVi: "Mô hình Vòng Tròn Vàng",
    },
  ],
  generatedBy: "CONTEXTUAL_FALLBACK",
};
/**
 * Simon Sinek: How Great Leaders Inspire Action (The Golden Circle)
 * Slug: simon-sinek-how-great-leaders-inspire-action
 * YouTube ID: qp0HIF3SfI4
 * Category: cat_ielts_listen (IELTS Nghe & Thuyết Trình)
 * 100% Calibrated Verbatim from Official TED English & Vietnamese Subtitles
 */
export const LESSON_SIMON_SINEK: MockVideoLesson = {
  id: "vid_simon_sinek_golden_circle",
  slug: "simon-sinek-how-great-leaders-inspire-action",
  title: "Simon Sinek: How Great Leaders Inspire Action (The Golden Circle)",
  description: "Diễn thuyết gia Simon Sinek chia sẻ quy luật 'Vòng Tròn Vàng' (Start With Why) giải mã tại sao Apple, Martin Luther King và anh em nhà Wright có thể truyền cảm hứng và thay đổi thế giới trong bài nói chuyện TED kinh điển đạt hơn 60 triệu lượt xem.",
  sourceType: "YOUTUBE",
  externalId: "qp0HIF3SfI4",
  thumbnailUrl: "https://img.youtube.com/vi/qp0HIF3SfI4/hqdefault.jpg",
  durationSeconds: 350,
  durationFormatted: "05:50",
  cefrLevel: "B2",
  supportedTypes: "BOTH",
  categoryId: "cat_ielts_listen",
  categorySlug: "ielts-listening",
  categoryName: "IELTS Nghe & Thuyết Trình",
  accent: "en-US",
  wpmSpeed: 160,
  viewCount: 62450,
  studyCount: 18920,
  quiz: QUIZ_SIMON_SINEK,
  segments: [
    {
      "orderIndex": 1,
      "startTime": 16.16,
      "endTime": 20.16,
      "text": "How do you explain when things don't go as we assume?",
      "translationVi": "Làm thế nào bạn giải thích được khi mọi việc không diễn ra như chúng ta vẫn nghĩ?",
      "ipaUs": "/ˈhaʊ ˈduː ˈjuː ˈɪkspleɪn ˈwen ˈθɪŋz ˈdoʊnt ˈɡoʊ ˈæz ˈwiː ˈəsuːm/",
      "properNouns": [],
      "keywords": [
        "explain",
        "assume"
      ],
      "explanationAi": "Câu hỏi tu từ gợi mở: 'assume' nghĩa là giả định, mặc định điều gì đó là đúng mà chưa kiểm chứng.",
      "tokenCount": 11,
      "wordTimings": [{"word":"How","start":16.16,"end":16.54},{"word":"do","start":16.54,"end":16.73},{"word":"you","start":16.73,"end":17.01},{"word":"explain","start":17.01,"end":17.67},{"word":"when","start":17.67,"end":18.05},{"word":"things","start":18.05,"end":18.62},{"word":"don't","start":18.62,"end":19.09},{"word":"go","start":19.09,"end":19.28},{"word":"as","start":19.28,"end":19.47},{"word":"we","start":19.47,"end":19.66},{"word":"assume?","start":19.66,"end":20.16}]
    },
    {
      "orderIndex": 2,
      "startTime": 20.28,
      "endTime": 27.16,
      "text": "Or better, how do you explain when others are able to achieve things that seem to defy all of the assumptions?",
      "translationVi": "Hay đúng hơn, làm sao bạn giải thích được khi những người khác có thể đạt được những điều dường như đi ngược lại mọi quy luật thông thường?",
      "ipaUs": "/ˈɔːr ˈbetər ˈhaʊ ˈduː ˈjuː ˈɪkspleɪn ˈwen ˈʌðərz ˈɑːr ˈeɪbəl ˈtuː ˈətʃiːv ˈθɪŋz ˈðæt ˈsiːm ˈtuː ˈdɪfaɪ ˈɔːl ˈʌv ðə ˈəsʌmpʃənz/",
      "properNouns": [],
      "keywords": [
        "achieve",
        "defy",
        "assumptions"
      ],
      "explanationAi": "Cụm 'defy assumptions' là cách diễn đạt đắt giá trong IELTS Speaking/Writing: bất chấp hoặc đi ngược lại các giả định.",
      "tokenCount": 21,
      "wordTimings": [{"word":"Or","start":20.28,"end":20.52},{"word":"better,","start":20.52,"end":21.29},{"word":"how","start":21.29,"end":21.68},{"word":"do","start":21.68,"end":21.93},{"word":"you","start":21.93,"end":22.32},{"word":"explain","start":22.32,"end":23.26},{"word":"when","start":23.26,"end":23.5},{"word":"others","start":23.5,"end":23.87},{"word":"are","start":23.87,"end":24.05},{"word":"able","start":24.05,"end":24.29},{"word":"to","start":24.29,"end":24.42},{"word":"achieve","start":24.42,"end":24.84},{"word":"things","start":24.84,"end":25.21},{"word":"that","start":25.21,"end":25.45},{"word":"seem","start":25.45,"end":25.7},{"word":"to","start":25.7,"end":25.82},{"word":"defy","start":25.82,"end":26.06},{"word":"all","start":26.06,"end":26.25},{"word":"of","start":26.25,"end":26.37},{"word":"the","start":26.37,"end":26.55},{"word":"assumptions?","start":26.55,"end":27.16}]
    },
    {
      "orderIndex": 3,
      "startTime": 27.28,
      "endTime": 31.16,
      "text": "For example: Why is Apple so innovative?",
      "translationVi": "Ví dụ: Tại sao Apple lại đổi mới sáng tạo đến thế?",
      "ipaUs": "/ˈfɔːr ˈɪɡzæmpəl ˈwaɪ ˈɪz ˈæpəl ˈsoʊ ˈɪnəveɪtɪv/",
      "properNouns": [
        "Apple"
      ],
      "keywords": [
        "innovative"
      ],
      "explanationAi": "Tính từ 'innovative' (đột phá, đổi mới sáng tạo), trọng âm rơi vào âm tiết đầu tiên /ˈɪnəveɪtɪv/.",
      "tokenCount": 7,
      "wordTimings": [{"word":"For","start":27.28,"end":27.85},{"word":"example:","start":27.85,"end":29.26},{"word":"Why","start":29.26,"end":29.53},{"word":"is","start":29.53,"end":29.7},{"word":"Apple","start":29.7,"end":30.15},{"word":"so","start":30.15,"end":30.33},{"word":"innovative?","start":30.33,"end":31.16}]
    },
    {
      "orderIndex": 4,
      "startTime": 31.28,
      "endTime": 36.16,
      "text": "Year after year, after year, they're more innovative than all their competition.",
      "translationVi": "Hết năm này qua năm khác, họ luôn đổi mới vượt trội hơn mọi đối thủ cạnh tranh.",
      "ipaUs": "/ˈjɪr ˈæftər ˈjɪr ˈæftər ˈjɪr ˈðer ˈmɔːr ˈɪnəveɪtɪv ˈðæn ˈɔːl ˈðer ˈkɑːmpətɪʃən/",
      "properNouns": [],
      "keywords": [
        "year after year",
        "competition"
      ],
      "explanationAi": "'Year after year' nhấn mạnh tính bền bỉ lặp đi lặp lại qua thời gian; 'competition' dùng như danh từ tập hợp chỉ các đối thủ.",
      "tokenCount": 12,
      "wordTimings": [{"word":"Year","start":31.28,"end":31.61},{"word":"after","start":31.61,"end":32.06},{"word":"year,","start":32.06,"end":32.42},{"word":"after","start":32.42,"end":32.87},{"word":"year,","start":32.87,"end":33.26},{"word":"they're","start":33.26,"end":33.73},{"word":"more","start":33.73,"end":34},{"word":"innovative","start":34,"end":34.67},{"word":"than","start":34.67,"end":34.94},{"word":"all","start":34.94,"end":35.14},{"word":"their","start":35.14,"end":35.48},{"word":"competition.","start":35.48,"end":36.16}]
    },
    {
      "orderIndex": 5,
      "startTime": 36.28,
      "endTime": 38.16,
      "text": "And yet, they're just a computer company.",
      "translationVi": "Thế nhưng, họ cũng chỉ là một công ty máy tính.",
      "ipaUs": "/ənd ˈjet ˈðer ˈdʒʌst ə ˈkəmpjuːtər ˈkʌmpəniː/",
      "properNouns": [],
      "keywords": [
        "and yet",
        "computer company"
      ],
      "explanationAi": "'And yet' là liên từ chuyển ý tương phản mạnh mẽ (tuy nhiên, vậy mà).",
      "tokenCount": 7,
      "wordTimings": [{"word":"And","start":36.28,"end":36.43},{"word":"yet,","start":36.43,"end":36.6},{"word":"they're","start":36.6,"end":37.01},{"word":"just","start":37.01,"end":37.24},{"word":"a","start":37.24,"end":37.36},{"word":"computer","start":37.36,"end":37.82},{"word":"company.","start":37.82,"end":38.16}]
    },
    {
      "orderIndex": 6,
      "startTime": 38.28,
      "endTime": 40.16,
      "text": "They're just like everyone else.",
      "translationVi": "Họ cũng giống hệt như bao người khác.",
      "ipaUs": "/ˈðer ˈdʒʌst ˈlaɪk ˈevriwʌn ˈels/",
      "properNouns": [],
      "keywords": [
        "just like everyone else"
      ],
      "explanationAi": "Cấu trúc so sánh đồng đẳng nhấn mạnh sự bình thường về mặt quy mô và bản chất ban đầu.",
      "tokenCount": 5,
      "wordTimings": [{"word":"They're","start":38.28,"end":38.77},{"word":"just","start":38.77,"end":39.06},{"word":"like","start":39.06,"end":39.35},{"word":"everyone","start":39.35,"end":39.93},{"word":"else.","start":39.93,"end":40.16}]
    },
    {
      "orderIndex": 7,
      "startTime": 40.28,
      "endTime": 45.3,
      "text": "They have the same access to the same talent, the same agencies, the same consultants, the same media.",
      "translationVi": "Họ có cùng khả năng tiếp cận nhân tài, các đại lý, chuyên gia tư vấn và các kênh truyền thông như nhau.",
      "ipaUs": "/ˈðeɪ ˈhæv ðə ˈseɪm ˈækses ˈtuː ðə ˈseɪm ˈtælənt ðə ˈseɪm ˈeɪdʒənsiz ðə ˈseɪm ˈkənsʌltənts ðə ˈseɪm ˈmiːdiə/",
      "properNouns": [],
      "keywords": [
        "access",
        "talent",
        "agencies",
        "consultants",
        "media"
      ],
      "explanationAi": "Điệp từ 'the same' liệt kê 4 nguồn lực cốt lõi chứng minh Apple không có ưu thế độc quyền về tài nguyên.",
      "tokenCount": 18,
      "wordTimings": [{"word":"They","start":40.28,"end":40.5},{"word":"have","start":40.5,"end":40.75},{"word":"the","start":40.75,"end":40.93},{"word":"same","start":40.93,"end":41.17},{"word":"access","start":41.17,"end":41.54},{"word":"to","start":41.54,"end":41.66},{"word":"the","start":41.66,"end":41.85},{"word":"same","start":41.85,"end":42.09},{"word":"talent,","start":42.09,"end":42.46},{"word":"the","start":42.46,"end":42.66},{"word":"same","start":42.66,"end":42.92},{"word":"agencies,","start":42.92,"end":43.49},{"word":"the","start":43.49,"end":43.68},{"word":"same","start":43.68,"end":43.93},{"word":"consultants,","start":43.93,"end":44.61},{"word":"the","start":44.61,"end":44.8},{"word":"same","start":44.8,"end":45.05},{"word":"media.","start":45.05,"end":45.3}]
    },
    {
      "orderIndex": 8,
      "startTime": 45.42,
      "endTime": 48.96,
      "text": "Then why is it that they seem to have something different?",
      "translationVi": "Vậy tại sao họ dường như lại sở hữu một điều gì đó khác biệt?",
      "ipaUs": "/ˈðen ˈwaɪ ˈɪz ˈɪt ˈðæt ˈðeɪ ˈsiːm ˈtuː ˈhæv ˈsʌmθɪŋ ˈdɪfərənt/",
      "properNouns": [],
      "keywords": [
        "seem to have",
        "something different"
      ],
      "explanationAi": "Cấu trúc nhấn mạnh 'Why is it that...' dùng để xoáy sâu vào nghịch lý cần giải mã.",
      "tokenCount": 11,
      "wordTimings": [{"word":"Then","start":45.42,"end":45.68},{"word":"why","start":45.68,"end":45.9},{"word":"is","start":45.9,"end":46.05},{"word":"it","start":46.05,"end":46.19},{"word":"that","start":46.19,"end":46.49},{"word":"they","start":46.49,"end":46.78},{"word":"seem","start":46.78,"end":47.07},{"word":"to","start":47.07,"end":47.22},{"word":"have","start":47.22,"end":47.51},{"word":"something","start":47.51,"end":48.17},{"word":"different?","start":48.17,"end":48.96}]
    },
    {
      "orderIndex": 9,
      "startTime": 50.16,
      "endTime": 54.16,
      "text": "Why is it that Martin Luther King led the Civil Rights Movement?",
      "translationVi": "Tại sao Martin Luther King lại là người dẫn dắt Phong trào Dân quyền?",
      "ipaUs": "/ˈwaɪ ˈɪz ˈɪt ˈðæt ˈmɑːrtən ˈluːθər ˈkɪŋ ˈled ðə ˈsɪvəl ˈraɪts ˈmuːvmənt/",
      "properNouns": [
        "Martin Luther King",
        "Civil Rights Movement"
      ],
      "keywords": [
        "civil rights movement",
        "led"
      ],
      "explanationAi": "Tên riêng 'Martin Luther King' và phong trào đấu tranh nhân quyền lịch sử 'Civil Rights Movement'.",
      "tokenCount": 12,
      "wordTimings": [{"word":"Why","start":50.16,"end":50.49},{"word":"is","start":50.49,"end":50.64},{"word":"it","start":50.64,"end":50.79},{"word":"that","start":50.79,"end":51.1},{"word":"Martin","start":51.1,"end":51.55},{"word":"Luther","start":51.55,"end":52.01},{"word":"King","start":52.01,"end":52.32},{"word":"led","start":52.32,"end":52.55},{"word":"the","start":52.55,"end":52.77},{"word":"Civil","start":52.77,"end":53.16},{"word":"Rights","start":53.16,"end":53.61},{"word":"Movement?","start":53.61,"end":54.16}]
    },
    {
      "orderIndex": 10,
      "startTime": 54.28,
      "endTime": 60.93,
      "text": "He wasn't the only man who suffered in pre-civil rights America, and he certainly wasn't the only great orator of the day.",
      "translationVi": "Ông không phải người duy nhất chịu áp bức ở nước Mỹ thời kỳ tiền dân quyền, và ông cũng chắc chắn không phải nhà hùng biện xuất sắc duy nhất thời bấy giờ.",
      "ipaUs": "/ˈhiː ˈwɑːzənt ðə ˈoʊnli ˈmæn ˈhuː ˈsʌfərd ɪn ˈpriː ˈsɪvəl ˈraɪts ˈəmerəkə ənd ˈhiː ˈsɜːrtənli ˈwɑːzənt ðə ˈoʊnli ˈɡreɪt ˈɔːrətər ˈʌv ðə ˈdeɪ/",
      "properNouns": [
        "America"
      ],
      "keywords": [
        "suffered",
        "pre-civil rights",
        "orator",
        "of the day"
      ],
      "explanationAi": "'Orator' là nhà hùng biện xuất chúng; cụm 'of the day' mang nghĩa 'của thời đại đó, đương thời'.",
      "tokenCount": 22,
      "wordTimings": [{"word":"He","start":54.28,"end":54.41},{"word":"wasn't","start":54.41,"end":54.87},{"word":"the","start":54.87,"end":55.1},{"word":"only","start":55.1,"end":55.4},{"word":"man","start":55.4,"end":55.63},{"word":"who","start":55.63,"end":55.86},{"word":"suffered","start":55.86,"end":56.47},{"word":"in","start":56.47,"end":56.62},{"word":"pre-civil","start":56.62,"end":57.23},{"word":"rights","start":57.23,"end":57.69},{"word":"America,","start":57.69,"end":58.26},{"word":"and","start":58.26,"end":58.44},{"word":"he","start":58.44,"end":58.55},{"word":"certainly","start":58.55,"end":59.09},{"word":"wasn't","start":59.09,"end":59.45},{"word":"the","start":59.45,"end":59.62},{"word":"only","start":59.62,"end":59.86},{"word":"great","start":59.86,"end":60.16},{"word":"orator","start":60.16,"end":60.52},{"word":"of","start":60.52,"end":60.63},{"word":"the","start":60.63,"end":60.81},{"word":"day.","start":60.81,"end":60.93}]
    },
    {
      "orderIndex": 11,
      "startTime": 61.05,
      "endTime": 62.16,
      "text": "Why him?",
      "translationVi": "Tại sao lại là ông ấy?",
      "ipaUs": "/ˈwaɪ ˈhɪm/",
      "properNouns": [],
      "keywords": [
        "why him"
      ],
      "explanationAi": "Câu hỏi ngắn gọn dứt khoát tạo điểm nhấn kịch tính trong nghệ thuật thuyết trình trước công chúng.",
      "tokenCount": 2,
      "wordTimings": [{"word":"Why","start":61.05,"end":61.62},{"word":"him?","start":61.62,"end":62.16}]
    },
    {
      "orderIndex": 12,
      "startTime": 62.28,
      "endTime": 68.16,
      "text": "And why is it that the Wright brothers were able to figure out controlled, powered man flight",
      "translationVi": "Và tại sao anh em nhà Wright lại có thể tìm ra chuyến bay có người lái, có động cơ và được kiểm soát,",
      "ipaUs": "/ənd ˈwaɪ ˈɪz ˈɪt ˈðæt ðə ˈraɪt ˈbrʌðərz ˈwɜːr ˈeɪbəl ˈtuː ˈfɪɡjər ˈaʊt ˈkəntroʊld ˈpaʊərd ˈmæn ˈflaɪt/",
      "properNouns": [
        "Wright"
      ],
      "keywords": [
        "wright brothers",
        "figure out",
        "controlled",
        "powered man flight"
      ],
      "explanationAi": "Cụm 'powered man flight' chỉ kỳ tích chuyến bay có động cơ đầu tiên của nhân loại năm 1903.",
      "tokenCount": 17,
      "wordTimings": [{"word":"And","start":62.28,"end":62.54},{"word":"why","start":62.54,"end":62.83},{"word":"is","start":62.83,"end":63.02},{"word":"it","start":63.02,"end":63.21},{"word":"that","start":63.21,"end":63.6},{"word":"the","start":63.6,"end":63.88},{"word":"Wright","start":63.88,"end":64.46},{"word":"brothers","start":64.46,"end":65.26},{"word":"were","start":65.26,"end":65.52},{"word":"able","start":65.52,"end":65.78},{"word":"to","start":65.78,"end":65.92},{"word":"figure","start":65.92,"end":66.31},{"word":"out","start":66.31,"end":66.51},{"word":"controlled,","start":66.51,"end":67.17},{"word":"powered","start":67.17,"end":67.63},{"word":"man","start":67.63,"end":67.83},{"word":"flight","start":67.83,"end":68.16}]
    },
    {
      "orderIndex": 13,
      "startTime": 68.28,
      "endTime": 73.26,
      "text": "when there were certainly other teams who were better qualified, better funded --",
      "translationVi": "trong khi chắc chắn có những đội ngũ khác có chuyên môn cao hơn, được cấp vốn dồi dào hơn --",
      "ipaUs": "/ˈwen ˈðer ˈwɜːr ˈsɜːrtənli ˈʌðər ˈtiːmz ˈhuː ˈwɜːr ˈbetər ˈkwɑːləfaɪd ˈbetər ˈfʌndəd/",
      "properNouns": [],
      "keywords": [
        "better qualified",
        "better funded"
      ],
      "explanationAi": "Cặp tính từ ghép so sánh hơn 'better-qualified' (trình độ cao hơn) và 'better-funded' (tiềm lực tài chính dồi dào hơn).",
      "tokenCount": 12,
      "wordTimings": [{"word":"when","start":68.28,"end":68.53},{"word":"there","start":68.53,"end":68.87},{"word":"were","start":68.87,"end":69.14},{"word":"certainly","start":69.14,"end":69.75},{"word":"other","start":69.75,"end":70.08},{"word":"teams","start":70.08,"end":70.42},{"word":"who","start":70.42,"end":70.68},{"word":"were","start":70.68,"end":71.01},{"word":"better","start":71.01,"end":71.52},{"word":"qualified,","start":71.52,"end":72.28},{"word":"better","start":72.28,"end":72.78},{"word":"funded","start":72.78,"end":73.02},{"word":"--","start":73.02,"end":73.26}]
    },
    {
      "orderIndex": 14,
      "startTime": 73.38,
      "endTime": 78.16,
      "text": "and they didn't achieve powered man flight, and the Wright brothers beat them to it.",
      "translationVi": "vậy mà họ không làm được, và anh em nhà Wright đã vượt mặt họ.",
      "ipaUs": "/ənd ˈðeɪ ˈdɪdənt ˈətʃiːv ˈpaʊərd ˈmæn ˈflaɪt ənd ðə ˈraɪt ˈbrʌðərz ˈbiːt ˈðem ˈtuː ˈɪt/",
      "properNouns": [
        "Wright"
      ],
      "keywords": [
        "achieve",
        "beat them to it"
      ],
      "explanationAi": "Thành ngữ 'beat someone to it' nghĩa là đi trước một bước hoặc hoàn thành mục tiêu trước đối thủ.",
      "tokenCount": 15,
      "wordTimings": [{"word":"and","start":73.38,"end":73.57},{"word":"they","start":73.57,"end":73.89},{"word":"didn't","start":73.89,"end":74.37},{"word":"achieve","start":74.37,"end":74.93},{"word":"powered","start":74.93,"end":75.5},{"word":"man","start":75.5,"end":75.74},{"word":"flight,","start":75.74,"end":76.26},{"word":"and","start":76.26,"end":76.44},{"word":"the","start":76.44,"end":76.63},{"word":"Wright","start":76.63,"end":76.99},{"word":"brothers","start":76.99,"end":77.49},{"word":"beat","start":77.49,"end":77.73},{"word":"them","start":77.73,"end":77.98},{"word":"to","start":77.98,"end":78.1},{"word":"it.","start":78.1,"end":78.16}]
    },
    {
      "orderIndex": 15,
      "startTime": 78.28,
      "endTime": 80.3,
      "text": "There's something else at play here.",
      "translationVi": "Có một yếu tố khác đang âm thầm tác động ở đây.",
      "ipaUs": "/ˈðerz ˈsʌmθɪŋ ˈels ˈæt ˈpleɪ ˈhiːr/",
      "properNouns": [],
      "keywords": [
        "at play"
      ],
      "explanationAi": "Thành ngữ 'at play' chỉ các yếu tố ngầm đang phát huy ảnh hưởng hoặc chi phối kết quả.",
      "tokenCount": 6,
      "wordTimings": [{"word":"There's","start":78.28,"end":78.7},{"word":"something","start":78.7,"end":79.27},{"word":"else","start":79.27,"end":79.52},{"word":"at","start":79.52,"end":79.65},{"word":"play","start":79.65,"end":79.9},{"word":"here.","start":79.9,"end":80.3}]
    },
    {
      "orderIndex": 16,
      "startTime": 81.29,
      "endTime": 85.16,
      "text": "About three and a half years ago, I made a discovery.",
      "translationVi": "Khoảng ba năm rưỡi trước, tôi đã có một phát hiện.",
      "ipaUs": "/ˈəbaʊt ˈθriː ənd ə ˈhæf ˈjɪrz ˈəɡoʊ ˈaɪ ˈmeɪd ə ˈdɪskʌvəri/",
      "properNouns": [],
      "keywords": [
        "discovery"
      ],
      "explanationAi": "Cụm 'made a discovery' (tìm ra phát kiến) mở đầu cho bước ngoặt nhận thức của diễn giả.",
      "tokenCount": 11,
      "wordTimings": [{"word":"About","start":81.29,"end":81.83},{"word":"three","start":81.83,"end":82.26},{"word":"and","start":82.26,"end":82.52},{"word":"a","start":82.52,"end":82.7},{"word":"half","start":82.7,"end":83.05},{"word":"years","start":83.05,"end":83.48},{"word":"ago,","start":83.48,"end":83.74},{"word":"I","start":83.74,"end":83.92},{"word":"made","start":83.92,"end":84.27},{"word":"a","start":84.27,"end":84.44},{"word":"discovery.","start":84.44,"end":85.16}]
    },
    {
      "orderIndex": 17,
      "startTime": 85.28,
      "endTime": 91.16,
      "text": "And this discovery profoundly changed my view on how I thought the world worked,",
      "translationVi": "Và phát hiện này đã thay đổi sâu sắc cách nhìn nhận của tôi về cách thế giới vận hành,",
      "ipaUs": "/ənd ˈðɪs ˈdɪskʌvəri ˈproʊfaʊndli ˈtʃeɪndʒd ˈmaɪ ˈvjuː ˈɑːn ˈhaʊ ˈaɪ ˈθɔːt ðə ˈwɜːrld ˈwɜːrkt/",
      "properNouns": [],
      "keywords": [
        "profoundly changed",
        "world worked"
      ],
      "explanationAi": "Phó từ 'profoundly' (một cách sâu sắc, căn bản) thể hiện mức độ tác động to lớn đến thế giới quan.",
      "tokenCount": 14,
      "wordTimings": [{"word":"And","start":85.28,"end":85.52},{"word":"this","start":85.52,"end":85.88},{"word":"discovery","start":85.88,"end":86.68},{"word":"profoundly","start":86.68,"end":87.57},{"word":"changed","start":87.57,"end":88.2},{"word":"my","start":88.2,"end":88.37},{"word":"view","start":88.37,"end":88.73},{"word":"on","start":88.73,"end":88.91},{"word":"how","start":88.91,"end":89.18},{"word":"I","start":89.18,"end":89.35},{"word":"thought","start":89.35,"end":89.98},{"word":"the","start":89.98,"end":90.24},{"word":"world","start":90.24,"end":90.69},{"word":"worked,","start":90.69,"end":91.16}]
    },
    {
      "orderIndex": 18,
      "startTime": 91.28,
      "endTime": 95.4,
      "text": "and it even profoundly changed the way in which I operate in it.",
      "translationVi": "và nó thậm chí còn thay đổi sâu sắc cách tôi hành động trong cuộc sống.",
      "ipaUs": "/ənd ˈɪt ˈiːvɪn ˈproʊfaʊndli ˈtʃeɪndʒd ðə ˈweɪ ɪn ˈwɪtʃ ˈaɪ ˈɑːpəreɪt ɪn ˈɪt/",
      "properNouns": [],
      "keywords": [
        "operate"
      ],
      "explanationAi": "Động từ 'operate' ở đây mang nghĩa hành động, ra quyết định và vận hành cuộc sống cá nhân/doanh nghiệp.",
      "tokenCount": 13,
      "wordTimings": [{"word":"and","start":91.28,"end":91.49},{"word":"it","start":91.49,"end":91.64},{"word":"even","start":91.64,"end":91.95},{"word":"profoundly","start":91.95,"end":92.72},{"word":"changed","start":92.72,"end":93.26},{"word":"the","start":93.26,"end":93.49},{"word":"way","start":93.49,"end":93.72},{"word":"in","start":93.72,"end":93.87},{"word":"which","start":93.87,"end":94.26},{"word":"I","start":94.26,"end":94.41},{"word":"operate","start":94.41,"end":94.95},{"word":"in","start":94.95,"end":95.1},{"word":"it.","start":95.1,"end":95.4}]
    },
    {
      "orderIndex": 19,
      "startTime": 97.16,
      "endTime": 100.16,
      "text": "As it turns out, there's a pattern.",
      "translationVi": "Hóa ra, có một quy luật chung.",
      "ipaUs": "/ˈæz ˈɪt ˈtɜːrnz ˈaʊt ˈðerz ə ˈpætərn/",
      "properNouns": [],
      "keywords": [
        "as it turns out",
        "pattern"
      ],
      "explanationAi": "'As it turns out' là cụm từ chuyển tiếp quen thuộc dẫn dắt vào phát hiện thực tế bất ngờ.",
      "tokenCount": 7,
      "wordTimings": [{"word":"As","start":97.16,"end":97.47},{"word":"it","start":97.47,"end":97.68},{"word":"turns","start":97.68,"end":98.21},{"word":"out,","start":98.21,"end":98.53},{"word":"there's","start":98.53,"end":99.27},{"word":"a","start":99.27,"end":99.48},{"word":"pattern.","start":99.48,"end":100.16}]
    },
    {
      "orderIndex": 20,
      "startTime": 100.28,
      "endTime": 111.16,
      "text": "As it turns out, all the great inspiring leaders and organizations in the world, whether it's Apple or Martin Luther King or the Wright brothers, they all think, act and communicate the exact same way.",
      "translationVi": "Hóa ra, tất cả những nhà lãnh đạo và tổ chức truyền cảm hứng vĩ đại trên thế giới, dù là Apple, Martin Luther King hay anh em nhà Wright, họ đều suy nghĩ, hành động và truyền đạt thông điệp theo cùng một phương thức chính xác.",
      "ipaUs": "/ˈæz ˈɪt ˈtɜːrnz ˈaʊt ˈɔːl ðə ˈɡreɪt ˈɪnspaɪrɪŋ ˈliːdərz ənd ˈɔːrɡənəzeɪʃənz ɪn ðə ˈwɜːrld ˈweðər ˈɪts ˈæpəl ˈɔːr ˈmɑːrtən ˈluːθər ˈkɪŋ ˈɔːr ðə ˈraɪt ˈbrʌðərz ˈðeɪ ˈɔːl ˈθɪŋk ˈækt ənd ˈkəmjuːnəkeɪt ðə ˈɪɡzækt ˈseɪm ˈweɪ/",
      "properNouns": [
        "Apple",
        "Martin Luther King",
        "Wright"
      ],
      "keywords": [
        "inspiring leaders",
        "communicate",
        "exact same way"
      ],
      "explanationAi": "Bộ ba động từ song song 'think, act and communicate' là trọng tâm lý thuyết của Simon Sinek.",
      "tokenCount": 35,
      "wordTimings": [{"word":"As","start":100.28,"end":100.38},{"word":"it","start":100.38,"end":100.5},{"word":"turns","start":100.5,"end":100.81},{"word":"out,","start":100.81,"end":100.99},{"word":"all","start":100.99,"end":101.17},{"word":"the","start":101.17,"end":101.36},{"word":"great","start":101.36,"end":101.66},{"word":"inspiring","start":101.66,"end":102.21},{"word":"leaders","start":102.21,"end":102.64},{"word":"and","start":102.64,"end":102.82},{"word":"organizations","start":102.82,"end":103.61},{"word":"in","start":103.61,"end":103.74},{"word":"the","start":103.74,"end":103.92},{"word":"world,","start":103.92,"end":104.26},{"word":"whether","start":104.26,"end":104.65},{"word":"it's","start":104.65,"end":104.88},{"word":"Apple","start":104.88,"end":105.16},{"word":"or","start":105.16,"end":105.28},{"word":"Martin","start":105.28,"end":105.62},{"word":"Luther","start":105.62,"end":105.96},{"word":"King","start":105.96,"end":106.18},{"word":"or","start":106.18,"end":106.3},{"word":"the","start":106.3,"end":106.47},{"word":"Wright","start":106.47,"end":106.8},{"word":"brothers,","start":106.8,"end":107.29},{"word":"they","start":107.29,"end":107.65},{"word":"all","start":107.65,"end":107.92},{"word":"think,","start":107.92,"end":108.36},{"word":"act","start":108.36,"end":108.63},{"word":"and","start":108.63,"end":108.9},{"word":"communicate","start":108.9,"end":109.88},{"word":"the","start":109.88,"end":110.15},{"word":"exact","start":110.15,"end":110.6},{"word":"same","start":110.6,"end":110.96},{"word":"way.","start":110.96,"end":111.16}]
    },
    {
      "orderIndex": 21,
      "startTime": 111.28,
      "endTime": 115.16,
      "text": "And it's the complete opposite to everyone else.",
      "translationVi": "Và cách làm đó hoàn toàn trái ngược với phần còn lại của thế giới.",
      "ipaUs": "/ənd ˈɪts ðə ˈkəmpliːt ˈɑːpəzət ˈtuː ˈevriwʌn ˈels/",
      "properNouns": [],
      "keywords": [
        "complete opposite",
        "everyone else"
      ],
      "explanationAi": "'Complete opposite' (hoàn toàn đối lập) nêu bật tính dị biệt của những người có tư duy đột phá.",
      "tokenCount": 8,
      "wordTimings": [{"word":"And","start":111.28,"end":111.55},{"word":"it's","start":111.55,"end":111.95},{"word":"the","start":111.95,"end":112.25},{"word":"complete","start":112.25,"end":113.04},{"word":"opposite","start":113.04,"end":113.84},{"word":"to","start":113.84,"end":114.03},{"word":"everyone","start":114.03,"end":114.83},{"word":"else.","start":114.83,"end":115.16}]
    },
    {
      "orderIndex": 22,
      "startTime": 115.28,
      "endTime": 121.16,
      "text": "All I did was codify it, and it's probably the world's simplest idea.",
      "translationVi": "Tất cả những gì tôi làm là hệ thống hóa nó lại, và đây có lẽ là ý tưởng giản đơn nhất thế giới.",
      "ipaUs": "/ˈɔːl ˈaɪ ˈdɪd ˈwɑːz ˈkɑːdɪfaɪ ˈɪt ənd ˈɪts ˈprɑːbəbliː ðə ˈwɜːrldz ˈsɪmpləst ˈaɪdiːə/",
      "properNouns": [],
      "keywords": [
        "codify",
        "simplest idea"
      ],
      "explanationAi": "'Codify' nghĩa là đúc kết, hệ thống hóa các hiện tượng rời rạc thành khung quy chuẩn lý thuyết.",
      "tokenCount": 13,
      "wordTimings": [{"word":"All","start":115.28,"end":115.57},{"word":"I","start":115.57,"end":115.77},{"word":"did","start":115.77,"end":116.09},{"word":"was","start":116.09,"end":116.4},{"word":"codify","start":116.4,"end":117.02},{"word":"it,","start":117.02,"end":117.26},{"word":"and","start":117.26,"end":117.58},{"word":"it's","start":117.58,"end":118.01},{"word":"probably","start":118.01,"end":118.87},{"word":"the","start":118.87,"end":119.19},{"word":"world's","start":119.19,"end":119.94},{"word":"simplest","start":119.94,"end":120.79},{"word":"idea.","start":120.79,"end":121.16}]
    },
    {
      "orderIndex": 23,
      "startTime": 121.28,
      "endTime": 123.4,
      "text": "I call it the golden circle.",
      "translationVi": "Tôi gọi nó là Vòng Tròn Vàng.",
      "ipaUs": "/ˈaɪ ˈkɔːl ˈɪt ðə ˈɡoʊldən ˈsɜːrkəl/",
      "properNouns": [
        "Golden Circle"
      ],
      "keywords": [
        "golden circle"
      ],
      "explanationAi": "Thuật ngữ định danh 'The Golden Circle' (Vòng Tròn Vàng) gồm 3 vòng tròn đồng tâm: Why, How, What.",
      "tokenCount": 6,
      "wordTimings": [{"word":"I","start":121.28,"end":121.43},{"word":"call","start":121.43,"end":121.78},{"word":"it","start":121.78,"end":121.95},{"word":"the","start":121.95,"end":122.21},{"word":"golden","start":122.21,"end":122.74},{"word":"circle.","start":122.74,"end":123.4}]
    },
    {
      "orderIndex": 24,
      "startTime": 131.46,
      "endTime": 134.16,
      "text": "Why? How? What?",
      "translationVi": "Tại sao? Thế nào? Cái gì?",
      "ipaUs": "/ˈwaɪ ˈhaʊ ˈwʌt/",
      "properNouns": [],
      "keywords": [
        "why",
        "how",
        "what"
      ],
      "explanationAi": "Ba câu hỏi cốt lõi xếp từ tâm ra ngoài: Why (Tại sao), How (Thế nào), What (Cái gì).",
      "tokenCount": 3,
      "wordTimings": [{"word":"Why?","start":131.46,"end":132.36},{"word":"How?","start":132.36,"end":133.16},{"word":"What?","start":133.16,"end":134.16}]
    },
    {
      "orderIndex": 25,
      "startTime": 134.28,
      "endTime": 140.16,
      "text": "This little idea explains why some organizations and some leaders are able to inspire where others aren't.",
      "translationVi": "Ý tưởng nhỏ bé này giải thích tại sao một số tổ chức và lãnh đạo có thể truyền cảm hứng trong khi số khác thì không.",
      "ipaUs": "/ˈðɪs ˈlɪtəl ˈaɪdiːə ˈɪkspleɪnz ˈwaɪ ˈsʌm ˈɔːrɡənəzeɪʃənz ənd ˈsʌm ˈliːdərz ˈɑːr ˈeɪbəl ˈtuː ˈɪnspaɪr ˈwer ˈʌðərz ˈɑːrənt/",
      "properNouns": [],
      "keywords": [
        "inspire"
      ],
      "explanationAi": "'Inspire' (truyền cảm hứng, thôi thúc hành động) là mục tiêu xuyên suốt bài diễn thuyết.",
      "tokenCount": 17,
      "wordTimings": [{"word":"This","start":134.28,"end":134.61},{"word":"little","start":134.61,"end":135.15},{"word":"idea","start":135.15,"end":135.51},{"word":"explains","start":135.51,"end":136.26},{"word":"why","start":136.26,"end":136.44},{"word":"some","start":136.44,"end":136.67},{"word":"organizations","start":136.67,"end":137.44},{"word":"and","start":137.44,"end":137.62},{"word":"some","start":137.62,"end":137.85},{"word":"leaders","start":137.85,"end":138.27},{"word":"are","start":138.27,"end":138.45},{"word":"able","start":138.45,"end":138.68},{"word":"to","start":138.68,"end":138.8},{"word":"inspire","start":138.8,"end":139.22},{"word":"where","start":139.22,"end":139.51},{"word":"others","start":139.51,"end":139.87},{"word":"aren't.","start":139.87,"end":140.16}]
    },
    {
      "orderIndex": 26,
      "startTime": 140.28,
      "endTime": 142.16,
      "text": "Let me define the terms really quickly.",
      "translationVi": "Hãy để tôi định nghĩa các thuật ngữ này thật nhanh chóng.",
      "ipaUs": "/ˈlet ˈmiː ˈdɪfaɪn ðə ˈtɜːrmz ˈrɪli ˈkwɪkli/",
      "properNouns": [],
      "keywords": [
        "define the terms"
      ],
      "explanationAi": "Cụm 'define the terms' thường dùng trong văn phong học thuật khi giải thích các khái niệm mới.",
      "tokenCount": 7,
      "wordTimings": [{"word":"Let","start":140.28,"end":140.44},{"word":"me","start":140.44,"end":140.56},{"word":"define","start":140.56,"end":140.93},{"word":"the","start":140.93,"end":141.12},{"word":"terms","start":141.12,"end":141.42},{"word":"really","start":141.42,"end":141.79},{"word":"quickly.","start":141.79,"end":142.16}]
    },
    {
      "orderIndex": 27,
      "startTime": 142.28,
      "endTime": 148.13,
      "text": "Every single person, every single organization on the planet knows what they do, 100 percent.",
      "translationVi": "Mỗi cá nhân, mỗi tổ chức duy nhất trên hành tinh này đều biết rõ 100% điều họ làm.",
      "ipaUs": "/ˈevəri ˈsɪŋɡəl ˈpɜːrsən ˈevəri ˈsɪŋɡəl ˈɔːrɡənəzeɪʃən ˈɑːn ðə ˈplænət ˈnoʊz ˈwʌt ˈðeɪ ˈduː 100 ˈpərsent/",
      "properNouns": [],
      "keywords": [
        "every single person",
        "organization",
        "planet"
      ],
      "explanationAi": "'What they do' là tầng ngoài cùng: sản phẩm hoặc dịch vụ hữu hình mà doanh nghiệp bán ra thị trường.",
      "tokenCount": 15,
      "wordTimings": [{"word":"Every","start":142.28,"end":142.55},{"word":"single","start":142.55,"end":142.9},{"word":"person,","start":142.9,"end":143.25},{"word":"every","start":143.25,"end":143.54},{"word":"single","start":143.54,"end":143.89},{"word":"organization","start":143.89,"end":144.58},{"word":"on","start":144.58,"end":144.7},{"word":"the","start":144.7,"end":144.87},{"word":"planet","start":144.87,"end":145.26},{"word":"knows","start":145.26,"end":145.8},{"word":"what","start":145.8,"end":146.24},{"word":"they","start":146.24,"end":146.68},{"word":"do,","start":146.68,"end":146.9},{"word":"100","start":146.9,"end":147.23},{"word":"percent.","start":147.23,"end":148.13}]
    },
    {
      "orderIndex": 28,
      "startTime": 149.16,
      "endTime": 151.16,
      "text": "Some know how they do it,",
      "translationVi": "Một số người biết họ làm điều đó như thế nào,",
      "ipaUs": "/ˈsʌm ˈnoʊ ˈhaʊ ˈðeɪ ˈduː ˈɪt/",
      "properNouns": [],
      "keywords": [
        "how they do it"
      ],
      "explanationAi": "'How they do it' là tầng giữa: phương pháp, quy trình vận hành hoặc công nghệ độc quyền.",
      "tokenCount": 6,
      "wordTimings": [{"word":"Some","start":149.16,"end":149.67},{"word":"know","start":149.67,"end":150.09},{"word":"how","start":150.09,"end":150.4},{"word":"they","start":150.4,"end":150.81},{"word":"do","start":150.81,"end":151.02},{"word":"it,","start":151.02,"end":151.16}]
    },
    {
      "orderIndex": 29,
      "startTime": 151.28,
      "endTime": 156.16,
      "text": "whether you call it your differentiated value proposition or your proprietary process or your USP.",
      "translationVi": "dù bạn gọi đó là tuyên bố giá trị khác biệt, quy trình độc quyền hay điểm bán hàng độc nhất (USP).",
      "ipaUs": "/ˈweðər ˈjuː ˈkɔːl ˈɪt ˈjɔːr ˌdɪfəˈrenʃieɪtɪd ˈvælju ˈprɑːpəzɪʃən ˈɔːr ˈjɔːr ˈprəpraɪəteri ˈprɑːses ˈɔːr ˈjɔːr ˌjuː es ˈpiː/",
      "properNouns": [],
      "keywords": [
        "differentiated value proposition",
        "proprietary process",
        "USP"
      ],
      "explanationAi": "Các thuật ngữ kinh doanh cao cấp: 'value proposition' (tuyên ngôn giá trị), 'proprietary' (độc quyền), 'USP' (Unique Selling Proposition).",
      "tokenCount": 15,
      "wordTimings": [{"word":"whether","start":151.28,"end":151.64},{"word":"you","start":151.64,"end":151.8},{"word":"call","start":151.8,"end":152.01},{"word":"it","start":152.01,"end":152.12},{"word":"your","start":152.12,"end":152.34},{"word":"differentiated","start":152.34,"end":153.09},{"word":"value","start":153.09,"end":153.36},{"word":"proposition","start":153.36,"end":153.96},{"word":"or","start":153.96,"end":154.09},{"word":"your","start":154.09,"end":154.37},{"word":"proprietary","start":154.37,"end":155.12},{"word":"process","start":155.12,"end":155.6},{"word":"or","start":155.6,"end":155.74},{"word":"your","start":155.74,"end":156.02},{"word":"USP.","start":156.02,"end":156.16}]
    },
    {
      "orderIndex": 30,
      "startTime": 156.28,
      "endTime": 160.93,
      "text": "But very, very few people or organizations know why they do what they do.",
      "translationVi": "Nhưng có rất, rất ít cá nhân hoặc tổ chức thực sự biết tại sao họ lại làm những việc họ đang làm.",
      "ipaUs": "/ˈbʌt ˈveri ˈveri ˈfjuː ˈpiːpəl ˈɔːr ˈɔːrɡənəzeɪʃənz ˈnoʊ ˈwaɪ ˈðeɪ ˈduː ˈwʌt ˈðeɪ ˈduː/",
      "properNouns": [],
      "keywords": [
        "very few",
        "why they do"
      ],
      "explanationAi": "'Why' là tâm điểm của vòng tròn: lý do tồn tại sâu xa, mục đích và niềm tin cốt lõi.",
      "tokenCount": 14,
      "wordTimings": [{"word":"But","start":156.28,"end":156.5},{"word":"very,","start":156.5,"end":156.83},{"word":"very","start":156.83,"end":157.16},{"word":"few","start":157.16,"end":157.4},{"word":"people","start":157.4,"end":157.89},{"word":"or","start":157.89,"end":158.05},{"word":"organizations","start":158.05,"end":159.11},{"word":"know","start":159.11,"end":159.44},{"word":"why","start":159.44,"end":159.68},{"word":"they","start":159.68,"end":160.01},{"word":"do","start":160.01,"end":160.17},{"word":"what","start":160.17,"end":160.5},{"word":"they","start":160.5,"end":160.83},{"word":"do.","start":160.83,"end":160.93}]
    },
    {
      "orderIndex": 31,
      "startTime": 161.05,
      "endTime": 163.16,
      "text": "And by \"why\" I don't mean \"to make a profit.\"",
      "translationVi": "Và khi nói 'tại sao', tôi không hề có ý ám chỉ 'để kiếm lợi nhuận.'",
      "ipaUs": "/ənd ˈbaɪ ˈwaɪ ˈaɪ ˈdoʊnt ˈmiːn ˈtuː ˈmeɪk ə ˈprɑːfət/",
      "properNouns": [],
      "keywords": [
        "make a profit"
      ],
      "explanationAi": "Diễn giả phân biệt rõ: kiếm tiền/lợi nhuận không phải là lý do tồn tại (Why), mà chỉ là hệ quả.",
      "tokenCount": 10,
      "wordTimings": [{"word":"And","start":161.05,"end":161.22},{"word":"by","start":161.22,"end":161.36},{"word":"\"why\"","start":161.36,"end":161.56},{"word":"I","start":161.56,"end":161.69},{"word":"don't","start":161.69,"end":162.02},{"word":"mean","start":162.02,"end":162.29},{"word":"\"to","start":162.29,"end":162.42},{"word":"make","start":162.42,"end":162.69},{"word":"a","start":162.69,"end":162.82},{"word":"profit.\"","start":162.82,"end":163.16}]
    },
    {
      "orderIndex": 32,
      "startTime": 163.28,
      "endTime": 165.16,
      "text": "That's a result. It's always a result.",
      "translationVi": "Đó là một kết quả. Nó luôn luôn là một kết quả.",
      "ipaUs": "/ˈðæts ə ˈrɪzʌlt ˈɪts ˈɔːlweɪz ə ˈrɪzʌlt/",
      "properNouns": [],
      "keywords": [
        "result"
      ],
      "explanationAi": "Khẳng định dứt khoát: lợi nhuận là kết quả đầu ra tự nhiên của một mục đích rõ ràng.",
      "tokenCount": 7,
      "wordTimings": [{"word":"That's","start":163.28,"end":163.63},{"word":"a","start":163.63,"end":163.75},{"word":"result.","start":163.75,"end":164.12},{"word":"It's","start":164.12,"end":164.36},{"word":"always","start":164.36,"end":164.73},{"word":"a","start":164.73,"end":164.85},{"word":"result.","start":164.85,"end":165.16}]
    },
    {
      "orderIndex": 33,
      "startTime": 165.28,
      "endTime": 167.16,
      "text": "By \"why,\" I mean: What's your purpose?",
      "translationVi": "Khi nói 'tại sao', ý tôi là: Mục đích của bạn là gì?",
      "ipaUs": "/ˈbaɪ ˈwaɪ ˈaɪ ˈmiːn ˈwʌts ˈjɔːr ˈpɜːrpəs/",
      "properNouns": [],
      "keywords": [
        "purpose"
      ],
      "explanationAi": "'Purpose' (mục đích tối thượng) trả lời cho câu hỏi bạn được sinh ra hay tổ chức được tạo ra để làm gì.",
      "tokenCount": 7,
      "wordTimings": [{"word":"By","start":165.28,"end":165.4},{"word":"\"why,\"","start":165.4,"end":165.61},{"word":"I","start":165.61,"end":165.75},{"word":"mean:","start":165.75,"end":166.03},{"word":"What's","start":166.03,"end":166.45},{"word":"your","start":166.45,"end":166.73},{"word":"purpose?","start":166.73,"end":167.16}]
    },
    {
      "orderIndex": 34,
      "startTime": 167.28,
      "endTime": 169.63,
      "text": "What's your cause? What's your belief?",
      "translationVi": "Lý tưởng của bạn là gì? Niềm tin của bạn là gì?",
      "ipaUs": "/ˈwʌts ˈjɔːr ˈkɑːz ˈwʌts ˈjɔːr ˈbɪliːf/",
      "properNouns": [],
      "keywords": [
        "cause",
        "belief"
      ],
      "explanationAi": "'Cause' ở đây là lý tưởng phụng sự cao cả; 'belief' là niềm tin cốt lõi dẫn dắt mọi quyết định.",
      "tokenCount": 6,
      "wordTimings": [{"word":"What's","start":167.28,"end":167.73},{"word":"your","start":167.73,"end":168.04},{"word":"cause?","start":168.04,"end":168.43},{"word":"What's","start":168.43,"end":168.91},{"word":"your","start":168.91,"end":169.22},{"word":"belief?","start":169.22,"end":169.63}]
    },
    {
      "orderIndex": 35,
      "startTime": 169.75,
      "endTime": 173.16,
      "text": "Why does your organization exist?",
      "translationVi": "Tại sao tổ chức của bạn lại tồn tại?",
      "ipaUs": "/ˈwaɪ ˈdʌz ˈjɔːr ˈɔːrɡənəzeɪʃən ˈɪɡzɪst/",
      "properNouns": [],
      "keywords": [
        "organization exist"
      ],
      "explanationAi": "Câu hỏi căn bản về lý do hiện diện của một doanh nghiệp trong xã hội.",
      "tokenCount": 5,
      "wordTimings": [{"word":"Why","start":169.75,"end":170.1},{"word":"does","start":170.1,"end":170.6},{"word":"your","start":170.6,"end":171.1},{"word":"organization","start":171.1,"end":172.6},{"word":"exist?","start":172.6,"end":173.16}]
    },
    {
      "orderIndex": 36,
      "startTime": 173.28,
      "endTime": 175.56,
      "text": "Why do you get out of bed in the morning?",
      "translationVi": "Tại sao bạn lại thức dậy vào mỗi buổi sáng?",
      "ipaUs": "/ˈwaɪ ˈduː ˈjuː ˈɡet ˈaʊt ˈʌv ˈbed ɪn ðə ˈmɔːrnɪŋ/",
      "properNouns": [],
      "keywords": [
        "get out of bed"
      ],
      "explanationAi": "Hình ảnh ẩn dụ gần gũi: động lực thức dậy mỗi ngày phản ánh ngọn lửa đam mê bên trong.",
      "tokenCount": 10,
      "wordTimings": [{"word":"Why","start":173.28,"end":173.49},{"word":"do","start":173.49,"end":173.64},{"word":"you","start":173.64,"end":173.87},{"word":"get","start":173.87,"end":174.1},{"word":"out","start":174.1,"end":174.33},{"word":"of","start":174.33,"end":174.48},{"word":"bed","start":174.48,"end":174.71},{"word":"in","start":174.71,"end":174.86},{"word":"the","start":174.86,"end":175.09},{"word":"morning?","start":175.09,"end":175.56}]
    },
    {
      "orderIndex": 37,
      "startTime": 175.68,
      "endTime": 178.16,
      "text": "And why should anyone care?",
      "translationVi": "Và tại sao người khác lại phải bận tâm?",
      "ipaUs": "/ənd ˈwaɪ ˈʃʊd ˈeniwʌn ˈker/",
      "properNouns": [],
      "keywords": [
        "why should anyone care"
      ],
      "explanationAi": "Câu hỏi mấu chốt trong tiếp thị và lãnh đạo: làm sao để mọi người cảm thấy gắn kết và quan tâm.",
      "tokenCount": 5,
      "wordTimings": [{"word":"And","start":175.68,"end":176.01},{"word":"why","start":176.01,"end":176.36},{"word":"should","start":176.36,"end":177.06},{"word":"anyone","start":177.06,"end":177.76},{"word":"care?","start":177.76,"end":178.16}]
    },
    {
      "orderIndex": 38,
      "startTime": 178.28,
      "endTime": 182.93,
      "text": "As a result, the way we think, we act, the way we communicate is from the outside in, it's obvious.",
      "translationVi": "Hệ quả là, cách chúng ta suy nghĩ, hành động và truyền đạt thông điệp là từ ngoài vào trong, điều đó rất rõ ràng.",
      "ipaUs": "/ˈæz ə ˈrɪzʌlt ðə ˈweɪ ˈwiː ˈθɪŋk ˈwiː ˈækt ðə ˈweɪ ˈwiː ˈkəmjuːnəkeɪt ˈɪz ˈfrʌm ðə ˈaʊtsaɪd ɪn ˈɪts ˈɑːbviəs/",
      "properNouns": [],
      "keywords": [
        "from the outside in",
        "obvious"
      ],
      "explanationAi": "'From the outside in' (từ ngoài vào trong): bắt đầu từ cái rõ nhất (What) đến cái mơ hồ nhất (Why).",
      "tokenCount": 20,
      "wordTimings": [{"word":"As","start":178.28,"end":178.39},{"word":"a","start":178.39,"end":178.53},{"word":"result,","start":178.53,"end":178.94},{"word":"the","start":178.94,"end":179.14},{"word":"way","start":179.14,"end":179.34},{"word":"we","start":179.34,"end":179.48},{"word":"think,","start":179.48,"end":179.82},{"word":"we","start":179.82,"end":179.95},{"word":"act,","start":179.95,"end":180.19},{"word":"the","start":180.19,"end":180.37},{"word":"way","start":180.37,"end":180.54},{"word":"we","start":180.54,"end":180.66},{"word":"communicate","start":180.66,"end":181.3},{"word":"is","start":181.3,"end":181.42},{"word":"from","start":181.42,"end":181.65},{"word":"the","start":181.65,"end":181.82},{"word":"outside","start":181.82,"end":182.23},{"word":"in,","start":182.23,"end":182.35},{"word":"it's","start":182.35,"end":182.58},{"word":"obvious.","start":182.58,"end":182.93}]
    },
    {
      "orderIndex": 39,
      "startTime": 183.05,
      "endTime": 185.66,
      "text": "We go from the clearest thing to the fuzziest thing.",
      "translationVi": "Chúng ta đi từ điều rõ ràng nhất đến điều mơ hồ nhất.",
      "ipaUs": "/ˈwiː ˈɡoʊ ˈfrʌm ðə ˈklɪrɪst ˈθɪŋ ˈtuː ðə ˈfʌziɪst ˈθɪŋ/",
      "properNouns": [],
      "keywords": [
        "clearest",
        "fuzziest"
      ],
      "explanationAi": "Cặp tính từ tương phản 'clearest' (rõ nét nhất) và 'fuzziest' (mơ hồ, mờ mịt nhất).",
      "tokenCount": 10,
      "wordTimings": [{"word":"We","start":183.05,"end":183.15},{"word":"go","start":183.15,"end":183.28},{"word":"from","start":183.28,"end":183.54},{"word":"the","start":183.54,"end":183.73},{"word":"clearest","start":183.73,"end":184.24},{"word":"thing","start":184.24,"end":184.57},{"word":"to","start":184.57,"end":184.69},{"word":"the","start":184.69,"end":184.89},{"word":"fuzziest","start":184.89,"end":185.4},{"word":"thing.","start":185.4,"end":185.66}]
    },
    {
      "orderIndex": 40,
      "startTime": 185.78,
      "endTime": 192.83,
      "text": "But the inspired leaders and the inspired organizations -- regardless of their size, regardless of their industry --",
      "translationVi": "Nhưng những nhà lãnh đạo và tổ chức truyền cảm hứng -- bất kể quy mô, bất kể ngành nghề nào --",
      "ipaUs": "/ˈbʌt ðə ˈɪnspaɪərd ˈliːdərz ənd ðə ˈɪnspaɪərd ˈɔːrɡənəzeɪʃənz ˈrəɡɑːrdləs ˈʌv ˈðer ˈsaɪz ˈrəɡɑːrdləs ˈʌv ˈðer ˈɪndəstri/",
      "properNouns": [],
      "keywords": [
        "inspired leaders",
        "regardless of size",
        "industry"
      ],
      "explanationAi": "Cụm 'regardless of' (bất kể, không phân biệt) nhấn mạnh tính phổ quát của nguyên lý.",
      "tokenCount": 16,
      "wordTimings": [{"word":"But","start":185.78,"end":185.97},{"word":"the","start":185.97,"end":186.19},{"word":"inspired","start":186.19,"end":186.77},{"word":"leaders","start":186.77,"end":187.27},{"word":"and","start":187.27,"end":187.49},{"word":"the","start":187.49,"end":187.71},{"word":"inspired","start":187.71,"end":188.28},{"word":"organizations","start":188.28,"end":188.77},{"word":"--","start":188.77,"end":189.26},{"word":"regardless","start":189.26,"end":190.04},{"word":"of","start":190.04,"end":190.2},{"word":"their","start":190.2,"end":190.59},{"word":"size,","start":190.59,"end":190.9},{"word":"regardless","start":190.9,"end":191.68},{"word":"of","start":191.68,"end":191.84},{"word":"their","start":191.84,"end":192.23},{"word":"industry","start":192.23,"end":192.53},{"word":"--","start":192.53,"end":192.83}]
    },
    {
      "orderIndex": 41,
      "startTime": 192.95,
      "endTime": 196.13,
      "text": "all think, act and communicate from the inside out.",
      "translationVi": "đều suy nghĩ, hành động và truyền đạt thông điệp từ trong ra ngoài.",
      "ipaUs": "/ˈɔːl ˈθɪŋk ˈækt ənd ˈkəmjuːnəkeɪt ˈfrʌm ðə ˈɪnsaɪd ˈaʊt/",
      "properNouns": [],
      "keywords": [
        "from the inside out"
      ],
      "explanationAi": "'From the inside out' (từ trong ra ngoài): xuất phát điểm luôn là 'Tại sao' (Why) rồi mới đến 'Như thế nào' và 'Cái gì'.",
      "tokenCount": 9,
      "wordTimings": [{"word":"all","start":192.95,"end":193.12},{"word":"think,","start":193.12,"end":193.5},{"word":"act","start":193.5,"end":193.72},{"word":"and","start":193.72,"end":193.95},{"word":"communicate","start":193.95,"end":194.78},{"word":"from","start":194.78,"end":195.08},{"word":"the","start":195.08,"end":195.31},{"word":"inside","start":195.31,"end":195.76},{"word":"out.","start":195.76,"end":196.13}]
    },
    {
      "orderIndex": 42,
      "startTime": 197.69,
      "endTime": 202.6,
      "text": "Let me give you an example. I use Apple because they're easy to understand and everybody gets it.",
      "translationVi": "Hãy để tôi lấy một ví dụ. Tôi chọn Apple vì họ rất dễ hiểu và ai cũng nắm bắt được.",
      "ipaUs": "/ˈlet ˈmiː ˈɡɪv ˈjuː ˈæn ˈɪɡzæmpəl ˈaɪ ˈjuːs ˈæpəl ˈbɪkɔːz ˈðer ˈiːzi ˈtuː ˈʌndərstænd ənd ˈevribɑːdi ˈɡets ˈɪt/",
      "properNouns": [
        "Apple"
      ],
      "keywords": [
        "example",
        "easy to understand",
        "gets it"
      ],
      "explanationAi": "Khẩu ngữ 'everybody gets it' nghĩa là ai cũng thấu hiểu và quen thuộc với trường hợp này.",
      "tokenCount": 18,
      "wordTimings": [{"word":"Let","start":197.69,"end":198},{"word":"me","start":198,"end":198.13},{"word":"give","start":198.13,"end":198.4},{"word":"you","start":198.4,"end":198.61},{"word":"an","start":198.61,"end":198.75},{"word":"example.","start":198.75,"end":199.26},{"word":"I","start":199.26,"end":199.37},{"word":"use","start":199.37,"end":199.55},{"word":"Apple","start":199.55,"end":199.84},{"word":"because","start":199.84,"end":200.25},{"word":"they're","start":200.25,"end":200.66},{"word":"easy","start":200.66,"end":200.9},{"word":"to","start":200.9,"end":201.02},{"word":"understand","start":201.02,"end":201.6},{"word":"and","start":201.6,"end":201.78},{"word":"everybody","start":201.78,"end":202.31},{"word":"gets","start":202.31,"end":202.54},{"word":"it.","start":202.54,"end":202.6}]
    },
    {
      "orderIndex": 43,
      "startTime": 202.72,
      "endTime": 208.7,
      "text": "If Apple were like everyone else, a marketing message from them might sound like this:",
      "translationVi": "Nếu Apple cũng giống như bao người khác, một thông điệp tiếp thị của họ có thể sẽ nghe như thế này:",
      "ipaUs": "/ˈɪf ˈæpəl ˈwɜːr ˈlaɪk ˈevriwʌn ˈels ə ˈmɑːrkətɪŋ ˈmesədʒ ˈfrʌm ˈðem ˈmaɪt ˈsaʊnd ˈlaɪk ˈðɪs/",
      "properNouns": [
        "Apple"
      ],
      "keywords": [
        "marketing message",
        "sound like"
      ],
      "explanationAi": "Câu điều kiện loại 2 giả định tình huống không có thật ở hiện tại: 'If Apple were like everyone else'.",
      "tokenCount": 15,
      "wordTimings": [{"word":"If","start":202.72,"end":202.85},{"word":"Apple","start":202.85,"end":203.32},{"word":"were","start":203.32,"end":203.7},{"word":"like","start":203.7,"end":204.08},{"word":"everyone","start":204.08,"end":204.84},{"word":"else,","start":204.84,"end":205.26},{"word":"a","start":205.26,"end":205.42},{"word":"marketing","start":205.42,"end":206.13},{"word":"message","start":206.13,"end":206.69},{"word":"from","start":206.69,"end":207.01},{"word":"them","start":207.01,"end":207.33},{"word":"might","start":207.33,"end":207.72},{"word":"sound","start":207.72,"end":208.12},{"word":"like","start":208.12,"end":208.44},{"word":"this:","start":208.44,"end":208.7}]
    },
    {
      "orderIndex": 44,
      "startTime": 208.82,
      "endTime": 210.4,
      "text": "\"We make great computers.",
      "translationVi": "\"Chúng tôi sản xuất những chiếc máy tính tuyệt vời.",
      "ipaUs": "/ˈwiː ˈmeɪk ˈɡreɪt ˈkəmpjuːtərz/",
      "properNouns": [],
      "keywords": [
        "make great computers"
      ],
      "explanationAi": "Thông điệp mở đầu bằng tầng 'What' (chúng tôi làm ra máy tính).",
      "tokenCount": 4,
      "wordTimings": [{"word":"\"We","start":208.82,"end":208.91},{"word":"make","start":208.91,"end":209.21},{"word":"great","start":209.21,"end":209.58},{"word":"computers.","start":209.58,"end":210.4}]
    },
    {
      "orderIndex": 45,
      "startTime": 211.16,
      "endTime": 215.16,
      "text": "They're beautifully designed, simple to use and user friendly.",
      "translationVi": "Chúng được thiết kế đẹp mắt, sử dụng đơn giản và thân thiện với người dùng.",
      "ipaUs": "/ˈðer ˈbjuːtəfli ˈdɪzaɪnd ˈsɪmpəl ˈtuː ˈjuːs ənd ˈjuːzər ˈfrendli/",
      "properNouns": [],
      "keywords": [
        "beautifully designed",
        "simple to use",
        "user friendly"
      ],
      "explanationAi": "Bộ ba tính từ mô tả tầng 'How' (tính năng sản phẩm).",
      "tokenCount": 9,
      "wordTimings": [{"word":"They're","start":211.16,"end":211.79},{"word":"beautifully","start":211.79,"end":212.63},{"word":"designed,","start":212.63,"end":213.24},{"word":"simple","start":213.24,"end":213.7},{"word":"to","start":213.7,"end":213.85},{"word":"use","start":213.85,"end":214.08},{"word":"and","start":214.08,"end":214.31},{"word":"user","start":214.31,"end":214.61},{"word":"friendly.","start":214.61,"end":215.16}]
    },
    {
      "orderIndex": 46,
      "startTime": 215.28,
      "endTime": 216.7,
      "text": "Want to buy one?\"",
      "translationVi": "Bạn có muốn mua một chiếc không?\"",
      "ipaUs": "/ˈwɑːnt ˈtuː ˈbaɪ ˈwʌn/",
      "properNouns": [],
      "keywords": [
        "want to buy"
      ],
      "explanationAi": "Lời mời chào bán hàng thô sơ theo phong cách truyền thống.",
      "tokenCount": 4,
      "wordTimings": [{"word":"Want","start":215.28,"end":215.69},{"word":"to","start":215.69,"end":215.91},{"word":"buy","start":215.91,"end":216.23},{"word":"one?\"","start":216.23,"end":216.7}]
    },
    {
      "orderIndex": 47,
      "startTime": 217.36,
      "endTime": 220.16,
      "text": "\"Meh.\" That's how most of us communicate.",
      "translationVi": "\"Thường thôi.\" Đó là cách hầu hết chúng ta đang truyền đạt thông điệp.",
      "ipaUs": "/me ˈðæts ˈhaʊ ˈmoʊst ˈʌv ˈʌs ˈkəmjuːnəkeɪt/",
      "properNouns": [],
      "keywords": [
        "meh",
        "communicate"
      ],
      "explanationAi": "Thán từ 'Meh' biểu thị thái độ thờ ơ, không chút hào hứng của người nghe.",
      "tokenCount": 7,
      "wordTimings": [{"word":"\"Meh.\"","start":217.36,"end":218.49},{"word":"That's","start":218.49,"end":218.86},{"word":"how","start":218.86,"end":219.05},{"word":"most","start":219.05,"end":219.3},{"word":"of","start":219.3,"end":219.42},{"word":"us","start":219.42,"end":219.54},{"word":"communicate.","start":219.54,"end":220.16}]
    },
    {
      "orderIndex": 48,
      "startTime": 220.28,
      "endTime": 224.8,
      "text": "That's how most marketing and sales are done, that's how we communicate interpersonally.",
      "translationVi": "Đó là cách hầu hết các hoạt động tiếp thị và bán hàng diễn ra, và cũng là cách chúng ta giao tiếp giữa các cá nhân.",
      "ipaUs": "/ˈðæts ˈhaʊ ˈmoʊst ˈmɑːrkətɪŋ ənd ˈseɪlz ˈɑːr ˈdʌn ˈðæts ˈhaʊ ˈwiː ˈkəmjuːnəkeɪt ˌɪntərˈpɜːrsənəli/",
      "properNouns": [],
      "keywords": [
        "marketing and sales",
        "interpersonally"
      ],
      "explanationAi": "'Interpersonally' (mang tính tương tác giữa các cá nhân với nhau).",
      "tokenCount": 13,
      "wordTimings": [{"word":"That's","start":220.28,"end":220.66},{"word":"how","start":220.66,"end":220.87},{"word":"most","start":220.87,"end":221.14},{"word":"marketing","start":221.14,"end":221.74},{"word":"and","start":221.74,"end":221.95},{"word":"sales","start":221.95,"end":222.28},{"word":"are","start":222.28,"end":222.49},{"word":"done,","start":222.49,"end":222.76},{"word":"that's","start":222.76,"end":223.1},{"word":"how","start":223.1,"end":223.27},{"word":"we","start":223.27,"end":223.38},{"word":"communicate","start":223.38,"end":224.01},{"word":"interpersonally.","start":224.01,"end":224.8}]
    },
    {
      "orderIndex": 49,
      "startTime": 224.92,
      "endTime": 232.26,
      "text": "We say what we do, we say how we're different or better and we expect some sort of a behavior, a purchase, a vote, something like that.",
      "translationVi": "Chúng ta nói điều mình làm, nói chúng ta khác biệt hay ưu việt hơn thế nào, và kỳ vọng một hành vi nào đó, một đơn mua hàng, một lá phiếu bầu, đại loại như vậy.",
      "ipaUs": "/ˈwiː ˈseɪ ˈwʌt ˈwiː ˈduː ˈwiː ˈseɪ ˈhaʊ ˈwiːr ˈdɪfərənt ˈɔːr ˈbetər ənd ˈwiː ˈɪkspekt ˈsʌm ˈsɔːrt ˈʌv ə ˈbɪheɪvjər ə ˈpɜːrtʃəs ə ˈvoʊt ˈsʌmθɪŋ ˈlaɪk ˈðæt/",
      "properNouns": [],
      "keywords": [
        "expect behavior",
        "purchase",
        "vote"
      ],
      "explanationAi": "Cụm 'expect some sort of a behavior' chỉ sự kỳ vọng người khác hành động theo ý mình bằng logic bề ngoài.",
      "tokenCount": 27,
      "wordTimings": [{"word":"We","start":224.92,"end":225.16},{"word":"say","start":225.16,"end":225.57},{"word":"what","start":225.57,"end":226.11},{"word":"we","start":226.11,"end":226.39},{"word":"do,","start":226.39,"end":226.69},{"word":"we","start":226.69,"end":226.81},{"word":"say","start":226.81,"end":226.99},{"word":"how","start":226.99,"end":227.16},{"word":"we're","start":227.16,"end":227.46},{"word":"different","start":227.46,"end":227.99},{"word":"or","start":227.99,"end":228.1},{"word":"better","start":228.1,"end":228.49},{"word":"and","start":228.49,"end":228.67},{"word":"we","start":228.67,"end":228.79},{"word":"expect","start":228.79,"end":229.14},{"word":"some","start":229.14,"end":229.38},{"word":"sort","start":229.38,"end":229.61},{"word":"of","start":229.61,"end":229.73},{"word":"a","start":229.73,"end":229.85},{"word":"behavior,","start":229.85,"end":230.36},{"word":"a","start":230.36,"end":230.48},{"word":"purchase,","start":230.48,"end":230.95},{"word":"a","start":230.95,"end":231.07},{"word":"vote,","start":231.07,"end":231.31},{"word":"something","start":231.31,"end":231.85},{"word":"like","start":231.85,"end":232.09},{"word":"that.","start":232.09,"end":232.26}]
    },
    {
      "orderIndex": 50,
      "startTime": 232.38,
      "endTime": 237.66,
      "text": "Here's our new law firm: We have the best lawyers with the biggest clients, we always perform for our clients.",
      "translationVi": "Đây là công ty luật mới của chúng tôi: Chúng tôi có những luật sư giỏi nhất với những khách hàng lớn nhất, chúng tôi luôn mang lại kết quả tốt nhất cho khách hàng.",
      "ipaUs": "/ˈhɪrz ˈaʊər ˈnuː ˈlɔː ˈfɜːrm ˈwiː ˈhæv ðə ˈbest ˈlɔːjərz ˈwɪð ðə ˈbɪɡəst ˈklaɪənts ˈwiː ˈɔːlweɪz ˈpərfɔːrm ˈfɔːr ˈaʊər ˈklaɪənts/",
      "properNouns": [],
      "keywords": [
        "law firm",
        "best lawyers",
        "biggest clients",
        "perform"
      ],
      "explanationAi": "Ví dụ minh họa cách quảng cáo tự khen ngợi sáo rỗng của các công ty dịch vụ.",
      "tokenCount": 20,
      "wordTimings": [{"word":"Here's","start":232.38,"end":232.76},{"word":"our","start":232.76,"end":232.96},{"word":"new","start":232.96,"end":233.16},{"word":"law","start":233.16,"end":233.36},{"word":"firm:","start":233.36,"end":233.66},{"word":"We","start":233.66,"end":233.78},{"word":"have","start":233.78,"end":234.01},{"word":"the","start":234.01,"end":234.19},{"word":"best","start":234.19,"end":234.43},{"word":"lawyers","start":234.43,"end":234.84},{"word":"with","start":234.84,"end":235.08},{"word":"the","start":235.08,"end":235.26},{"word":"biggest","start":235.26,"end":235.68},{"word":"clients,","start":235.68,"end":236.09},{"word":"we","start":236.09,"end":236.21},{"word":"always","start":236.21,"end":236.56},{"word":"perform","start":236.56,"end":236.97},{"word":"for","start":236.97,"end":237.14},{"word":"our","start":237.14,"end":237.32},{"word":"clients.","start":237.32,"end":237.66}]
    },
    {
      "orderIndex": 51,
      "startTime": 237.78,
      "endTime": 244.16,
      "text": "Here's our new car: It gets great gas mileage, it has leather seats. Buy our car. But it's uninspiring.",
      "translationVi": "Đây là chiếc xe hơi mới của chúng tôi: Nó rất tiết kiệm xăng, có ghế bọc da. Hãy mua xe của chúng tôi. Nhưng nó hoàn toàn không truyền được chút cảm hứng nào.",
      "ipaUs": "/ˈhɪrz ˈaʊər ˈnuː ˈkɑːr ˈɪt ˈɡets ˈɡreɪt ˈɡæs ˈmaɪlədʒ ˈɪt ˈhæz ˈleðər ˈsiːts ˈbaɪ ˈaʊər ˈkɑːr ˈbʌt ˈɪts ˌʌnɪnˈspaɪərɪŋ/",
      "properNouns": [],
      "keywords": [
        "gas mileage",
        "leather seats",
        "uninspiring"
      ],
      "explanationAi": "'Gas mileage' (mức tiêu hao nhiên liệu); 'uninspiring' (nhàm chán, tẻ nhạt, thiếu sức lôi cuốn).",
      "tokenCount": 19,
      "wordTimings": [{"word":"Here's","start":237.78,"end":238.34},{"word":"our","start":238.34,"end":238.64},{"word":"new","start":238.64,"end":238.93},{"word":"car:","start":238.93,"end":239.26},{"word":"It","start":239.26,"end":239.4},{"word":"gets","start":239.4,"end":239.67},{"word":"great","start":239.67,"end":240.02},{"word":"gas","start":240.02,"end":240.23},{"word":"mileage,","start":240.23,"end":240.71},{"word":"it","start":240.71,"end":240.85},{"word":"has","start":240.85,"end":241.06},{"word":"leather","start":241.06,"end":241.54},{"word":"seats.","start":241.54,"end":241.92},{"word":"Buy","start":241.92,"end":242.31},{"word":"our","start":242.31,"end":242.7},{"word":"car.","start":242.7,"end":243.12},{"word":"But","start":243.12,"end":243.31},{"word":"it's","start":243.31,"end":243.55},{"word":"uninspiring.","start":243.55,"end":244.16}]
    },
    {
      "orderIndex": 52,
      "startTime": 244.28,
      "endTime": 247.03,
      "text": "Here's how Apple actually communicates.",
      "translationVi": "Đây là cách Apple thực sự truyền đạt thông điệp.",
      "ipaUs": "/ˈhɪrz ˈhaʊ ˈæpəl ˈæktʃuːəli ˈkəmjuːnɪkeɪts/",
      "properNouns": [
        "Apple"
      ],
      "keywords": [
        "actually communicates"
      ],
      "explanationAi": "Chuyển tiếp sang bản thông điệp thực tế đầy sức hút của Apple.",
      "tokenCount": 5,
      "wordTimings": [{"word":"Here's","start":244.28,"end":244.72},{"word":"how","start":244.72,"end":244.95},{"word":"Apple","start":244.95,"end":245.34},{"word":"actually","start":245.34,"end":245.96},{"word":"communicates.","start":245.96,"end":247.03}]
    },
    {
      "orderIndex": 53,
      "startTime": 248.16,
      "endTime": 256.36,
      "text": "\"Everything we do, we believe in challenging the status quo. We believe in thinking differently.",
      "translationVi": "\"Trong mọi việc chúng tôi làm, chúng tôi tin vào việc thách thức nguyên trạng. Chúng tôi tin vào tư duy khác biệt.",
      "ipaUs": "/ˈevriθɪŋ ˈwiː ˈduː ˈwiː ˈbɪliːv ɪn ˈtʃæləndʒɪŋ ðə ˈsteɪtəs kwoʊ ˈwiː ˈbɪliːv ɪn ˈθɪŋkɪŋ ˈdɪfrəntli/",
      "properNouns": [],
      "keywords": [
        "challenging the status quo",
        "thinking differently"
      ],
      "explanationAi": "'Status quo' (tình trạng hiện tại, nguyên trạng); khẩu hiệu kinh điển 'Think Different' của Apple.",
      "tokenCount": 15,
      "wordTimings": [{"word":"\"Everything","start":248.16,"end":249.29},{"word":"we","start":249.29,"end":249.5},{"word":"do,","start":249.5,"end":249.71},{"word":"we","start":249.71,"end":249.91},{"word":"believe","start":249.91,"end":250.64},{"word":"in","start":250.64,"end":250.84},{"word":"challenging","start":250.84,"end":251.98},{"word":"the","start":251.98,"end":252.29},{"word":"status","start":252.29,"end":252.91},{"word":"quo.","start":252.91,"end":253.26},{"word":"We","start":253.26,"end":253.46},{"word":"believe","start":253.46,"end":254.15},{"word":"in","start":254.15,"end":254.35},{"word":"thinking","start":254.35,"end":255.14},{"word":"differently.","start":255.14,"end":256.36}]
    },
    {
      "orderIndex": 54,
      "startTime": 256.82,
      "endTime": 263.16,
      "text": "The way we challenge the status quo is by making our products beautifully designed, simple to use and user friendly.",
      "translationVi": "Cách chúng tôi thách thức nguyên trạng là làm cho các sản phẩm của mình được thiết kế đẹp mắt, sử dụng đơn giản và thân thiện với người dùng.",
      "ipaUs": "/ðə ˈweɪ ˈwiː ˈtʃæləndʒ ðə ˈsteɪtəs kwoʊ ˈɪz ˈbaɪ ˈmeɪkɪŋ ˈaʊər ˈprɑːdəkts ˈbjuːtəfli ˈdɪzaɪnd ˈsɪmpəl ˈtuː ˈjuːs ənd ˈjuːzər ˈfrendli/",
      "properNouns": [],
      "keywords": [
        "challenge the status quo",
        "beautifully designed"
      ],
      "explanationAi": "Tầng 'How' đóng vai trò là bằng chứng cụ thể hóa cho niềm tin 'Why' ở tầng lõi.",
      "tokenCount": 20,
      "wordTimings": [{"word":"The","start":256.82,"end":257.11},{"word":"way","start":257.11,"end":257.29},{"word":"we","start":257.29,"end":257.41},{"word":"challenge","start":257.41,"end":257.96},{"word":"the","start":257.96,"end":258.14},{"word":"status","start":258.14,"end":258.51},{"word":"quo","start":258.51,"end":258.72},{"word":"is","start":258.72,"end":258.85},{"word":"by","start":258.85,"end":258.97},{"word":"making","start":258.97,"end":259.35},{"word":"our","start":259.35,"end":259.54},{"word":"products","start":259.54,"end":260.04},{"word":"beautifully","start":260.04,"end":260.72},{"word":"designed,","start":260.72,"end":261.26},{"word":"simple","start":261.26,"end":261.71},{"word":"to","start":261.71,"end":261.86},{"word":"use","start":261.86,"end":262.09},{"word":"and","start":262.09,"end":262.32},{"word":"user","start":262.32,"end":262.62},{"word":"friendly.","start":262.62,"end":263.16}]
    },
    {
      "orderIndex": 55,
      "startTime": 263.28,
      "endTime": 267.13,
      "text": "We just happen to make great computers. Want to buy one?\"",
      "translationVi": "Chúng tôi chỉ tình cờ làm ra những chiếc máy tính tuyệt vời. Bạn có muốn mua một chiếc không?\"",
      "ipaUs": "/ˈwiː ˈdʒʌst ˈhæpən ˈtuː ˈmeɪk ˈɡreɪt ˈkəmpjuːtərz ˈwɑːnt ˈtuː ˈbaɪ ˈwʌn/",
      "properNouns": [],
      "keywords": [
        "just happen to make"
      ],
      "explanationAi": "Cụm 'just happen to make' biến sản phẩm hữu hình (What) thành một hệ quả phụ tự nhiên chứ không phải mục đích tối thượng.",
      "tokenCount": 11,
      "wordTimings": [{"word":"We","start":263.28,"end":263.42},{"word":"just","start":263.42,"end":263.75},{"word":"happen","start":263.75,"end":264.24},{"word":"to","start":264.24,"end":264.41},{"word":"make","start":264.41,"end":264.74},{"word":"great","start":264.74,"end":265.15},{"word":"computers.","start":265.15,"end":265.92},{"word":"Want","start":265.92,"end":266.28},{"word":"to","start":266.28,"end":266.46},{"word":"buy","start":266.46,"end":266.72},{"word":"one?\"","start":266.72,"end":267.13}]
    },
    {
      "orderIndex": 56,
      "startTime": 268.06,
      "endTime": 271.36,
      "text": "Totally different, right? You're ready to buy a computer from me.",
      "translationVi": "Hoàn toàn khác biệt, phải không? Bạn đã sẵn sàng mua một chiếc máy tính từ tôi rồi.",
      "ipaUs": "/ˈtoʊtəli ˈdɪfərənt ˈraɪt ˈjʊr ˈredi ˈtuː ˈbaɪ ə ˈkəmpjuːtər ˈfrʌm ˈmiː/",
      "properNouns": [],
      "keywords": [
        "totally different",
        "ready to buy"
      ],
      "explanationAi": "Hiệu ứng tâm lý thuyết phục tức thì khi đảo ngược thứ tự truyền đạt.",
      "tokenCount": 11,
      "wordTimings": [{"word":"Totally","start":268.06,"end":268.59},{"word":"different,","start":268.59,"end":269.15},{"word":"right?","start":269.15,"end":269.49},{"word":"You're","start":269.49,"end":269.85},{"word":"ready","start":269.85,"end":270.15},{"word":"to","start":270.15,"end":270.27},{"word":"buy","start":270.27,"end":270.46},{"word":"a","start":270.46,"end":270.58},{"word":"computer","start":270.58,"end":271.06},{"word":"from","start":271.06,"end":271.3},{"word":"me.","start":271.3,"end":271.36}]
    },
    {
      "orderIndex": 57,
      "startTime": 271.48,
      "endTime": 273.6,
      "text": "I just reversed the order of the information.",
      "translationVi": "Tôi chỉ đơn giản là đảo ngược thứ tự của các luồng thông tin.",
      "ipaUs": "/ˈaɪ ˈdʒʌst ˈrɪvɜːrst ðə ˈɔːrdər ˈʌv ðə ˈɪnfərmeɪʃən/",
      "properNouns": [],
      "keywords": [
        "reversed the order"
      ],
      "explanationAi": "Kỹ thuật 'reversed the order': bắt đầu từ Tại sao (Why) thay vì Cái gì (What).",
      "tokenCount": 8,
      "wordTimings": [{"word":"I","start":271.48,"end":271.57},{"word":"just","start":271.57,"end":271.8},{"word":"reversed","start":271.8,"end":272.27},{"word":"the","start":272.27,"end":272.44},{"word":"order","start":272.44,"end":272.73},{"word":"of","start":272.73,"end":272.85},{"word":"the","start":272.85,"end":273.02},{"word":"information.","start":273.02,"end":273.6}]
    },
    {
      "orderIndex": 58,
      "startTime": 273.72,
      "endTime": 279.93,
      "text": "What it proves to us is that people don't buy what you do; people buy why you do it.",
      "translationVi": "Điều này chứng minh cho chúng ta thấy: Mọi người không mua những gì bạn làm; người ta mua lý do tại sao bạn làm điều đó.",
      "ipaUs": "/ˈwʌt ˈɪt ˈpruːvz ˈtuː ˈʌs ˈɪz ˈðæt ˈpiːpəl ˈdoʊnt ˈbaɪ ˈwʌt ˈjuː ˈduː ˈpiːpəl ˈbaɪ ˈwaɪ ˈjuː ˈduː ˈɪt/",
      "properNouns": [],
      "keywords": [
        "people don't buy what you do",
        "buy why you do it"
      ],
      "explanationAi": "Châm ngôn định hình thương hiệu nổi tiếng nhất của Simon Sinek trong thế kỷ 21.",
      "tokenCount": 19,
      "wordTimings": [{"word":"What","start":273.72,"end":274.03},{"word":"it","start":274.03,"end":274.21},{"word":"proves","start":274.21,"end":274.72},{"word":"to","start":274.72,"end":274.89},{"word":"us","start":274.89,"end":275.07},{"word":"is","start":275.07,"end":275.24},{"word":"that","start":275.24,"end":275.58},{"word":"people","start":275.58,"end":276.1},{"word":"don't","start":276.1,"end":276.53},{"word":"buy","start":276.53,"end":276.78},{"word":"what","start":276.78,"end":277.13},{"word":"you","start":277.13,"end":277.39},{"word":"do;","start":277.39,"end":277.59},{"word":"people","start":277.59,"end":278.35},{"word":"buy","start":278.35,"end":278.73},{"word":"why","start":278.73,"end":279.11},{"word":"you","start":279.11,"end":279.49},{"word":"do","start":279.49,"end":279.74},{"word":"it.","start":279.74,"end":279.93}]
    },
    {
      "orderIndex": 59,
      "startTime": 280.05,
      "endTime": 287.16,
      "text": "This explains why every single person in this room is perfectly comfortable buying a computer from Apple.",
      "translationVi": "Điều này giải thích tại sao mọi người trong khán phòng này đều hoàn toàn thoải mái khi mua một chiếc máy tính từ Apple.",
      "ipaUs": "/ˈðɪs ˈɪkspleɪnz ˈwaɪ ˈevəri ˈsɪŋɡəl ˈpɜːrsən ɪn ˈðɪs ˈruːm ˈɪz ˈpɜːrfəktli ˈkʌmfərtəbəl ˈbaɪɪŋ ə ˈkəmpjuːtər ˈfrʌm ˈæpəl/",
      "properNouns": [
        "Apple"
      ],
      "keywords": [
        "perfectly comfortable"
      ],
      "explanationAi": "'Perfectly comfortable' (hoàn toàn an tâm, tự nhiên, không hề đắn đo).",
      "tokenCount": 17,
      "wordTimings": [{"word":"This","start":280.05,"end":280.39},{"word":"explains","start":280.39,"end":281.2},{"word":"why","start":281.2,"end":281.5},{"word":"every","start":281.5,"end":282.01},{"word":"single","start":282.01,"end":282.61},{"word":"person","start":282.61,"end":283.21},{"word":"in","start":283.21,"end":283.42},{"word":"this","start":283.42,"end":283.82},{"word":"room","start":283.82,"end":284.26},{"word":"is","start":284.26,"end":284.38},{"word":"perfectly","start":284.38,"end":284.95},{"word":"comfortable","start":284.95,"end":285.65},{"word":"buying","start":285.65,"end":286.02},{"word":"a","start":286.02,"end":286.15},{"word":"computer","start":286.15,"end":286.65},{"word":"from","start":286.65,"end":286.91},{"word":"Apple.","start":286.91,"end":287.16}]
    },
    {
      "orderIndex": 60,
      "startTime": 287.28,
      "endTime": 294.16,
      "text": "But we're also perfectly comfortable buying an MP3 player from Apple, or a phone from Apple, or a DVR from Apple.",
      "translationVi": "Nhưng chúng ta cũng hoàn toàn thoải mái khi mua máy nghe nhạc MP3 từ Apple, điện thoại từ Apple, hay đầu ghi hình DVR từ Apple.",
      "ipaUs": "/ˈbʌt ˈwiːr ˈɔːlsoʊ ˈpɜːrfəktli ˈkʌmfərtəbəl ˈbaɪɪŋ ˈæn mp3 ˈpleɪər ˈfrʌm ˈæpəl ˈɔːr ə ˈfoʊn ˈfrʌm ˈæpəl ˈɔːr ə ˌdiː viː ˈɑːr ˈfrʌm ˈæpəl/",
      "properNouns": [
        "Apple"
      ],
      "keywords": [
        "MP3 player",
        "phone",
        "DVR"
      ],
      "explanationAi": "Khả năng mở rộng dải sản phẩm không biên giới khi khách hàng mua vì lý do (Why) chứ không đóng khung vào ngành máy tính.",
      "tokenCount": 21,
      "wordTimings": [{"word":"But","start":287.28,"end":287.44},{"word":"we're","start":287.44,"end":287.75},{"word":"also","start":287.75,"end":287.99},{"word":"perfectly","start":287.99,"end":288.55},{"word":"comfortable","start":288.55,"end":289.26},{"word":"buying","start":289.26,"end":289.66},{"word":"an","start":289.66,"end":289.8},{"word":"MP3","start":289.8,"end":290},{"word":"player","start":290,"end":290.4},{"word":"from","start":290.4,"end":290.67},{"word":"Apple,","start":290.67,"end":291.01},{"word":"or","start":291.01,"end":291.14},{"word":"a","start":291.14,"end":291.28},{"word":"phone","start":291.28,"end":291.62},{"word":"from","start":291.62,"end":291.89},{"word":"Apple,","start":291.89,"end":292.26},{"word":"or","start":292.26,"end":292.5},{"word":"a","start":292.5,"end":292.75},{"word":"DVR","start":292.75,"end":293.12},{"word":"from","start":293.12,"end":293.61},{"word":"Apple.","start":293.61,"end":294.16}]
    },
    {
      "orderIndex": 61,
      "startTime": 294.28,
      "endTime": 296.73,
      "text": "As I said before, Apple's just a computer company.",
      "translationVi": "Như tôi đã nói trước đó, Apple cũng chỉ là một công ty máy tính.",
      "ipaUs": "/ˈæz ˈaɪ ˈsed ˈbɪfɔːr ˈæpəlz ˈdʒʌst ə ˈkəmpjuːtər ˈkʌmpəniː/",
      "properNouns": [
        "Apple"
      ],
      "keywords": [
        "as I said before"
      ],
      "explanationAi": "Nhắc lại tiền đề so sánh ban đầu để chuẩn bị phản biện các đối thủ cùng thời.",
      "tokenCount": 9,
      "wordTimings": [{"word":"As","start":294.28,"end":294.38},{"word":"I","start":294.38,"end":294.5},{"word":"said","start":294.5,"end":294.74},{"word":"before,","start":294.74,"end":295.1},{"word":"Apple's","start":295.1,"end":295.52},{"word":"just","start":295.52,"end":295.77},{"word":"a","start":295.77,"end":295.89},{"word":"computer","start":295.89,"end":296.37},{"word":"company.","start":296.37,"end":296.73}]
    },
    {
      "orderIndex": 62,
      "startTime": 296.85,
      "endTime": 300.16,
      "text": "Nothing distinguishes them structurally from any of their competitors.",
      "translationVi": "Không có điều gì phân biệt họ về mặt cấu trúc với bất kỳ đối thủ cạnh tranh nào.",
      "ipaUs": "/ˈnʌθɪŋ ˈdɪstɪŋɡwɪʃɪz ˈðem ˈstrʌktʃərəli ˈfrʌm ˈeni ˈʌv ˈðer ˈkəmpetətərz/",
      "properNouns": [],
      "keywords": [
        "distinguishes",
        "structurally",
        "competitors"
      ],
      "explanationAi": "'Distinguish structurally' (phân biệt về mặt cấu trúc tổ chức, nguồn nhân lực hay tài chính).",
      "tokenCount": 9,
      "wordTimings": [{"word":"Nothing","start":296.85,"end":297.21},{"word":"distinguishes","start":297.21,"end":297.94},{"word":"them","start":297.94,"end":298.16},{"word":"structurally","start":298.16,"end":298.83},{"word":"from","start":298.83,"end":299.05},{"word":"any","start":299.05,"end":299.22},{"word":"of","start":299.22,"end":299.33},{"word":"their","start":299.33,"end":299.61},{"word":"competitors.","start":299.61,"end":300.16}]
    },
    {
      "orderIndex": 63,
      "startTime": 300.28,
      "endTime": 305.16,
      "text": "Their competitors are equally qualified to make all of these products. In fact, they tried.",
      "translationVi": "Các đối thủ của họ cũng có năng lực hoàn toàn tương đương để sản xuất tất cả các sản phẩm này. Trên thực tế, họ đã từng thử.",
      "ipaUs": "/ˈðer ˈkəmpetətərz ˈɑːr ˈiːkwəli ˈkwɑːləfaɪd ˈtuː ˈmeɪk ˈɔːl ˈʌv ˈðiːz ˈprɑːdəkts ɪn ˈfækt ˈðeɪ ˈtraɪd/",
      "properNouns": [],
      "keywords": [
        "equally qualified",
        "in fact",
        "tried"
      ],
      "explanationAi": "'Equally qualified' (có năng lực, chuyên môn tương đương).",
      "tokenCount": 15,
      "wordTimings": [{"word":"Their","start":300.28,"end":300.55},{"word":"competitors","start":300.55,"end":301.19},{"word":"are","start":301.19,"end":301.36},{"word":"equally","start":301.36,"end":301.77},{"word":"qualified","start":301.77,"end":302.29},{"word":"to","start":302.29,"end":302.41},{"word":"make","start":302.41,"end":302.64},{"word":"all","start":302.64,"end":302.82},{"word":"of","start":302.82,"end":302.93},{"word":"these","start":302.93,"end":303.23},{"word":"products.","start":303.23,"end":303.72},{"word":"In","start":303.72,"end":303.92},{"word":"fact,","start":303.92,"end":304.32},{"word":"they","start":304.32,"end":304.72},{"word":"tried.","start":304.72,"end":305.16}]
    },
    {
      "orderIndex": 64,
      "startTime": 305.28,
      "endTime": 308.16,
      "text": "A few years ago, Gateway came out with flat-screen TVs.",
      "translationVi": "Một vài năm trước, Gateway đã tung ra dòng tivi màn hình phẳng.",
      "ipaUs": "/ə ˈfjuː ˈjɪrz ˈəɡoʊ ˈɡeɪtweɪ ˈkeɪm ˈaʊt ˈwɪð ˈflæt ˈskriːn ˈtiːviːz/",
      "properNouns": [
        "Gateway"
      ],
      "keywords": [
        "came out with",
        "flat-screen TVs"
      ],
      "explanationAi": "'Came out with' là cụm động từ chỉ việc ra mắt, trình làng sản phẩm mới trên thị trường.",
      "tokenCount": 10,
      "wordTimings": [{"word":"A","start":305.28,"end":305.39},{"word":"few","start":305.39,"end":305.59},{"word":"years","start":305.59,"end":305.93},{"word":"ago,","start":305.93,"end":306.13},{"word":"Gateway","start":306.13,"end":306.61},{"word":"came","start":306.61,"end":306.88},{"word":"out","start":306.88,"end":307.08},{"word":"with","start":307.08,"end":307.35},{"word":"flat-screen","start":307.35,"end":308.02},{"word":"TVs.","start":308.02,"end":308.16}]
    },
    {
      "orderIndex": 65,
      "startTime": 308.28,
      "endTime": 313.16,
      "text": "They're eminently qualified to make flat-screen TVs. They've been making flat-screen monitors for years.",
      "translationVi": "Họ hoàn toàn có năng lực vượt trội để sản xuất tivi màn hình phẳng. Họ đã sản xuất màn hình vi tính phẳng trong nhiều năm.",
      "ipaUs": "/ˈðer ˈemɪnəntli ˈkwɑːləfaɪd ˈtuː ˈmeɪk ˈflæt ˈskriːn ˈtiːviːz ˈðeɪv ˈbɪn ˈmeɪkɪŋ ˈflæt ˈskriːn ˈmɑːnətərz ˈfɔːr ˈjɪrz/",
      "properNouns": [],
      "keywords": [
        "eminently qualified",
        "flat-screen monitors"
      ],
      "explanationAi": "'Eminently qualified' (vô cùng có tư cách, năng lực chuyên môn không thể bàn cãi).",
      "tokenCount": 14,
      "wordTimings": [{"word":"They're","start":308.28,"end":308.64},{"word":"eminently","start":308.64,"end":309.14},{"word":"qualified","start":309.14,"end":309.64},{"word":"to","start":309.64,"end":309.75},{"word":"make","start":309.75,"end":309.97},{"word":"flat-screen","start":309.97,"end":310.52},{"word":"TVs.","start":310.52,"end":310.72},{"word":"They've","start":310.72,"end":311.13},{"word":"been","start":311.13,"end":311.36},{"word":"making","start":311.36,"end":311.71},{"word":"flat-screen","start":311.71,"end":312.29},{"word":"monitors","start":312.29,"end":312.76},{"word":"for","start":312.76,"end":312.93},{"word":"years.","start":312.93,"end":313.16}]
    },
    {
      "orderIndex": 66,
      "startTime": 313.28,
      "endTime": 314.96,
      "text": "Nobody bought one.",
      "translationVi": "Không một ai thèm mua.",
      "ipaUs": "/ˈnoʊbɑːdiː ˈbɑːt ˈwʌn/",
      "properNouns": [],
      "keywords": [
        "nobody bought"
      ],
      "explanationAi": "Câu kết ngắn gọn phản ánh sự thất bại thương mại ê chề của Gateway.",
      "tokenCount": 3,
      "wordTimings": [{"word":"Nobody","start":313.28,"end":313.88},{"word":"bought","start":313.88,"end":314.51},{"word":"one.","start":314.51,"end":314.96}]
    },
    {
      "orderIndex": 67,
      "startTime": 317.82,
      "endTime": 330,
      "text": "Dell came out with MP3 players and PDAs, and they make great quality products, and they can make perfectly well-designed products -- and nobody bought one.",
      "translationVi": "Dell cũng tung ra máy nghe nhạc MP3 và thiết bị kỹ thuật số cá nhân PDA, họ sản xuất ra những sản phẩm chất lượng tuyệt vời, thiết kế hoàn hảo -- vậy mà không một ai mua.",
      "ipaUs": "/ˈdel ˈkeɪm ˈaʊt ˈwɪð mp3 ˈpleɪərz ənd ˌpiː diː ˈeɪz ənd ˈðeɪ ˈmeɪk ˈɡreɪt ˈkwɑːləti ˈprɑːdəkts ənd ˈðeɪ ˈkæn ˈmeɪk ˈpɜːrfəktli ˈwel ˈdɪzaɪnd ˈprɑːdəkts ənd ˈnoʊbɑːdiː ˈbɑːt ˈwʌn/",
      "properNouns": [
        "Dell"
      ],
      "keywords": [
        "MP3 players",
        "PDAs",
        "well-designed"
      ],
      "explanationAi": "Trường hợp thất bại của Dell với dòng máy nghe nhạc DJ Ditty khi cạnh tranh với iPod.",
      "tokenCount": 25,
      "wordTimings": [{"word":"Dell","start":317.82,"end":318.59},{"word":"came","start":318.59,"end":319.25},{"word":"out","start":319.25,"end":319.75},{"word":"with","start":319.75,"end":320.41},{"word":"MP3","start":320.41,"end":320.9},{"word":"players","start":320.9,"end":322.06},{"word":"and","start":322.06,"end":322.56},{"word":"PDAs,","start":322.56,"end":323.26},{"word":"and","start":323.26,"end":323.45},{"word":"they","start":323.45,"end":323.7},{"word":"make","start":323.7,"end":323.96},{"word":"great","start":323.96,"end":324.27},{"word":"quality","start":324.27,"end":324.72},{"word":"products,","start":324.72,"end":325.26},{"word":"and","start":325.26,"end":325.46},{"word":"they","start":325.46,"end":325.74},{"word":"can","start":325.74,"end":325.95},{"word":"make","start":325.95,"end":326.22},{"word":"perfectly","start":326.22,"end":326.84},{"word":"well-designed","start":326.84,"end":327.67},{"word":"products","start":327.67,"end":327.96},{"word":"--","start":327.96,"end":328.26},{"word":"and","start":328.26,"end":328.56},{"word":"nobody","start":328.56,"end":329.16},{"word":"bought","start":329.16,"end":329.76},{"word":"one.","start":329.76,"end":330}]
    },
    {
      "orderIndex": 68,
      "startTime": 330.12,
      "endTime": 334.03,
      "text": "In fact, talking about it now, we can't even imagine buying an MP3 player from Dell.",
      "translationVi": "Trên thực tế, khi nói về điều đó bây giờ, chúng ta thậm chí không thể tưởng tượng nổi việc sẽ mua một chiếc máy nghe nhạc MP3 từ Dell.",
      "ipaUs": "/ɪn ˈfækt ˈtɔːkɪŋ ˈəbaʊt ˈɪt ˈnaʊ ˈwiː ˈkænt ˈiːvɪn ˈɪmædʒən ˈbaɪɪŋ ˈæn mp3 ˈpleɪər ˈfrʌm ˈdel/",
      "properNouns": [
        "Dell"
      ],
      "keywords": [
        "can't even imagine"
      ],
      "explanationAi": "Tâm lý định vị thương hiệu: người tiêu dùng không thể gắn kết cảm xúc với thương hiệu chỉ định nghĩa mình bằng 'What'.",
      "tokenCount": 16,
      "wordTimings": [{"word":"In","start":330.12,"end":330.21},{"word":"fact,","start":330.21,"end":330.45},{"word":"talking","start":330.45,"end":330.86},{"word":"about","start":330.86,"end":331.16},{"word":"it","start":331.16,"end":331.28},{"word":"now,","start":331.28,"end":331.46},{"word":"we","start":331.46,"end":331.57},{"word":"can't","start":331.57,"end":331.87},{"word":"even","start":331.87,"end":332.11},{"word":"imagine","start":332.11,"end":332.56},{"word":"buying","start":332.56,"end":332.93},{"word":"an","start":332.93,"end":333.05},{"word":"MP3","start":333.05,"end":333.23},{"word":"player","start":333.23,"end":333.6},{"word":"from","start":333.6,"end":333.85},{"word":"Dell.","start":333.85,"end":334.03}]
    },
    {
      "orderIndex": 69,
      "startTime": 334.15,
      "endTime": 337.9,
      "text": "Why would you buy one from a computer company? But we do it every day.",
      "translationVi": "Tại sao bạn lại đi mua nó từ một công ty máy tính cơ chứ? Thế nhưng chúng ta lại làm điều đó mỗi ngày với Apple.",
      "ipaUs": "/ˈwaɪ ˈwʊd ˈjuː ˈbaɪ ˈwʌn ˈfrʌm ə ˈkəmpjuːtər ˈkʌmpəniː ˈbʌt ˈwiː ˈduː ˈɪt ˈevəri ˈdeɪ/",
      "properNouns": [],
      "keywords": [
        "computer company",
        "every day"
      ],
      "explanationAi": "Nghịch lý nhận thức được giải mã trọn vẹn bằng lý thuyết Vòng Tròn Vàng.",
      "tokenCount": 15,
      "wordTimings": [{"word":"Why","start":334.15,"end":334.3},{"word":"would","start":334.3,"end":334.59},{"word":"you","start":334.59,"end":334.76},{"word":"buy","start":334.76,"end":334.93},{"word":"one","start":334.93,"end":335.11},{"word":"from","start":335.11,"end":335.34},{"word":"a","start":335.34,"end":335.46},{"word":"computer","start":335.46,"end":335.92},{"word":"company?","start":335.92,"end":336.36},{"word":"But","start":336.36,"end":336.64},{"word":"we","start":336.64,"end":336.83},{"word":"do","start":336.83,"end":337.02},{"word":"it","start":337.02,"end":337.2},{"word":"every","start":337.2,"end":337.68},{"word":"day.","start":337.68,"end":337.9}]
    },
    {
      "orderIndex": 70,
      "startTime": 338.02,
      "endTime": 340.4,
      "text": "People don't buy what you do; they buy why you do it.",
      "translationVi": "Mọi người không mua những gì bạn làm; người ta mua lý do tại sao bạn làm điều đó.",
      "ipaUs": "/ˈpiːpəl ˈdoʊnt ˈbaɪ ˈwʌt ˈjuː ˈduː ˈðeɪ ˈbaɪ ˈwaɪ ˈjuː ˈduː ˈɪt/",
      "properNouns": [],
      "keywords": [
        "people don't buy what you do",
        "buy why you do it"
      ],
      "explanationAi": "Điệp khúc châm ngôn được nhắc lại lần 2 để khắc sâu vào tiềm thức người nghe.",
      "tokenCount": 12,
      "wordTimings": [{"word":"People","start":338.02,"end":338.36},{"word":"don't","start":338.36,"end":338.67},{"word":"buy","start":338.67,"end":338.85},{"word":"what","start":338.85,"end":339.1},{"word":"you","start":339.1,"end":339.29},{"word":"do;","start":339.29,"end":339.41},{"word":"they","start":339.41,"end":339.66},{"word":"buy","start":339.66,"end":339.84},{"word":"why","start":339.84,"end":340.03},{"word":"you","start":340.03,"end":340.21},{"word":"do","start":340.21,"end":340.33},{"word":"it.","start":340.33,"end":340.4}]
    },
    {
      "orderIndex": 71,
      "startTime": 340.52,
      "endTime": 345.96,
      "text": "The goal is not to do business with everybody who needs what you have.",
      "translationVi": "Mục tiêu không phải là làm ăn với tất cả những ai có nhu cầu về những thứ bạn có.",
      "ipaUs": "/ðə ˈɡoʊl ˈɪz ˈnɑːt ˈtuː ˈduː ˈbɪznəs ˈwɪð ˈevribɑːdi ˈhuː ˈniːdz ˈwʌt ˈjuː ˈhæv/",
      "properNouns": [],
      "keywords": [
        "goal",
        "do business",
        "needs what you have"
      ],
      "explanationAi": "Triết lý kinh doanh đỉnh cao: loại bỏ tư duy bán hàng đại trà không chọn lọc.",
      "tokenCount": 14,
      "wordTimings": [{"word":"The","start":340.52,"end":340.79},{"word":"goal","start":340.79,"end":341.18},{"word":"is","start":341.18,"end":341.38},{"word":"not","start":341.38,"end":341.68},{"word":"to","start":341.68,"end":341.87},{"word":"do","start":341.87,"end":342.07},{"word":"business","start":342.07,"end":342.86},{"word":"with","start":342.86,"end":343.26},{"word":"everybody","start":343.26,"end":344.15},{"word":"who","start":344.15,"end":344.44},{"word":"needs","start":344.44,"end":344.94},{"word":"what","start":344.94,"end":345.33},{"word":"you","start":345.33,"end":345.63},{"word":"have.","start":345.63,"end":345.96}]
    },
    {
      "orderIndex": 72,
      "startTime": 346.08,
      "endTime": 350,
      "text": "The goal is to do business with people who believe what you believe.",
      "translationVi": "Mục tiêu là làm ăn với những người cùng chia sẻ niềm tin với những gì bạn tin tưởng.",
      "ipaUs": "/ðə ˈɡoʊl ˈɪz ˈtuː ˈduː ˈbɪznəs ˈwɪð ˈpiːpəl ˈhuː ˈbɪliːv ˈwʌt ˈjuː ˈbɪliːv/",
      "properNouns": [],
      "keywords": [
        "believe what you believe"
      ],
      "explanationAi": "Đích đến tối thượng của lãnh đạo truyền cảm hứng: tìm kiếm những người đồng điệu về lý tưởng và niềm tin.",
      "tokenCount": 13,
      "wordTimings": [{"word":"The","start":346.08,"end":346.28},{"word":"goal","start":346.28,"end":346.57},{"word":"is","start":346.57,"end":346.72},{"word":"to","start":346.72,"end":346.86},{"word":"do","start":346.86,"end":347.01},{"word":"business","start":347.01,"end":347.6},{"word":"with","start":347.6,"end":347.89},{"word":"people","start":347.89,"end":348.33},{"word":"who","start":348.33,"end":348.55},{"word":"believe","start":348.55,"end":349.06},{"word":"what","start":349.06,"end":349.36},{"word":"you","start":349.36,"end":349.58},{"word":"believe.","start":349.58,"end":350}]
    }
  ],
};
