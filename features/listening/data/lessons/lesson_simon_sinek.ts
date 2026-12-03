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
  durationSeconds: 1115,
  durationFormatted: "18:35",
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
      "wordTimings": [
        {
          "word": "How",
          "start": 16.16,
          "end": 16.54
        },
        {
          "word": "do",
          "start": 16.54,
          "end": 16.73
        },
        {
          "word": "you",
          "start": 16.73,
          "end": 17.01
        },
        {
          "word": "explain",
          "start": 17.01,
          "end": 17.67
        },
        {
          "word": "when",
          "start": 17.67,
          "end": 18.05
        },
        {
          "word": "things",
          "start": 18.05,
          "end": 18.62
        },
        {
          "word": "don't",
          "start": 18.62,
          "end": 19.09
        },
        {
          "word": "go",
          "start": 19.09,
          "end": 19.28
        },
        {
          "word": "as",
          "start": 19.28,
          "end": 19.47
        },
        {
          "word": "we",
          "start": 19.47,
          "end": 19.66
        },
        {
          "word": "assume?",
          "start": 19.66,
          "end": 20.16
        }
      ]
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
      "wordTimings": [
        {
          "word": "Or",
          "start": 20.28,
          "end": 20.52
        },
        {
          "word": "better,",
          "start": 20.52,
          "end": 21.29
        },
        {
          "word": "how",
          "start": 21.29,
          "end": 21.68
        },
        {
          "word": "do",
          "start": 21.68,
          "end": 21.93
        },
        {
          "word": "you",
          "start": 21.93,
          "end": 22.32
        },
        {
          "word": "explain",
          "start": 22.32,
          "end": 23.26
        },
        {
          "word": "when",
          "start": 23.26,
          "end": 23.5
        },
        {
          "word": "others",
          "start": 23.5,
          "end": 23.87
        },
        {
          "word": "are",
          "start": 23.87,
          "end": 24.05
        },
        {
          "word": "able",
          "start": 24.05,
          "end": 24.29
        },
        {
          "word": "to",
          "start": 24.29,
          "end": 24.42
        },
        {
          "word": "achieve",
          "start": 24.42,
          "end": 24.84
        },
        {
          "word": "things",
          "start": 24.84,
          "end": 25.21
        },
        {
          "word": "that",
          "start": 25.21,
          "end": 25.45
        },
        {
          "word": "seem",
          "start": 25.45,
          "end": 25.7
        },
        {
          "word": "to",
          "start": 25.7,
          "end": 25.82
        },
        {
          "word": "defy",
          "start": 25.82,
          "end": 26.06
        },
        {
          "word": "all",
          "start": 26.06,
          "end": 26.25
        },
        {
          "word": "of",
          "start": 26.25,
          "end": 26.37
        },
        {
          "word": "the",
          "start": 26.37,
          "end": 26.55
        },
        {
          "word": "assumptions?",
          "start": 26.55,
          "end": 27.16
        }
      ]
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
      "wordTimings": [
        {
          "word": "For",
          "start": 27.28,
          "end": 27.85
        },
        {
          "word": "example:",
          "start": 27.85,
          "end": 29.26
        },
        {
          "word": "Why",
          "start": 29.26,
          "end": 29.53
        },
        {
          "word": "is",
          "start": 29.53,
          "end": 29.7
        },
        {
          "word": "Apple",
          "start": 29.7,
          "end": 30.15
        },
        {
          "word": "so",
          "start": 30.15,
          "end": 30.33
        },
        {
          "word": "innovative?",
          "start": 30.33,
          "end": 31.16
        }
      ]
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
      "wordTimings": [
        {
          "word": "Year",
          "start": 31.28,
          "end": 31.61
        },
        {
          "word": "after",
          "start": 31.61,
          "end": 32.06
        },
        {
          "word": "year,",
          "start": 32.06,
          "end": 32.42
        },
        {
          "word": "after",
          "start": 32.42,
          "end": 32.87
        },
        {
          "word": "year,",
          "start": 32.87,
          "end": 33.26
        },
        {
          "word": "they're",
          "start": 33.26,
          "end": 33.73
        },
        {
          "word": "more",
          "start": 33.73,
          "end": 34
        },
        {
          "word": "innovative",
          "start": 34,
          "end": 34.67
        },
        {
          "word": "than",
          "start": 34.67,
          "end": 34.94
        },
        {
          "word": "all",
          "start": 34.94,
          "end": 35.14
        },
        {
          "word": "their",
          "start": 35.14,
          "end": 35.48
        },
        {
          "word": "competition.",
          "start": 35.48,
          "end": 36.16
        }
      ]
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
      "wordTimings": [
        {
          "word": "And",
          "start": 36.28,
          "end": 36.43
        },
        {
          "word": "yet,",
          "start": 36.43,
          "end": 36.6
        },
        {
          "word": "they're",
          "start": 36.6,
          "end": 37.01
        },
        {
          "word": "just",
          "start": 37.01,
          "end": 37.24
        },
        {
          "word": "a",
          "start": 37.24,
          "end": 37.36
        },
        {
          "word": "computer",
          "start": 37.36,
          "end": 37.82
        },
        {
          "word": "company.",
          "start": 37.82,
          "end": 38.16
        }
      ]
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
      "wordTimings": [
        {
          "word": "They're",
          "start": 38.28,
          "end": 38.77
        },
        {
          "word": "just",
          "start": 38.77,
          "end": 39.06
        },
        {
          "word": "like",
          "start": 39.06,
          "end": 39.35
        },
        {
          "word": "everyone",
          "start": 39.35,
          "end": 39.93
        },
        {
          "word": "else.",
          "start": 39.93,
          "end": 40.16
        }
      ]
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
      "wordTimings": [
        {
          "word": "They",
          "start": 40.28,
          "end": 40.5
        },
        {
          "word": "have",
          "start": 40.5,
          "end": 40.75
        },
        {
          "word": "the",
          "start": 40.75,
          "end": 40.93
        },
        {
          "word": "same",
          "start": 40.93,
          "end": 41.17
        },
        {
          "word": "access",
          "start": 41.17,
          "end": 41.54
        },
        {
          "word": "to",
          "start": 41.54,
          "end": 41.66
        },
        {
          "word": "the",
          "start": 41.66,
          "end": 41.85
        },
        {
          "word": "same",
          "start": 41.85,
          "end": 42.09
        },
        {
          "word": "talent,",
          "start": 42.09,
          "end": 42.46
        },
        {
          "word": "the",
          "start": 42.46,
          "end": 42.66
        },
        {
          "word": "same",
          "start": 42.66,
          "end": 42.92
        },
        {
          "word": "agencies,",
          "start": 42.92,
          "end": 43.49
        },
        {
          "word": "the",
          "start": 43.49,
          "end": 43.68
        },
        {
          "word": "same",
          "start": 43.68,
          "end": 43.93
        },
        {
          "word": "consultants,",
          "start": 43.93,
          "end": 44.61
        },
        {
          "word": "the",
          "start": 44.61,
          "end": 44.8
        },
        {
          "word": "same",
          "start": 44.8,
          "end": 45.05
        },
        {
          "word": "media.",
          "start": 45.05,
          "end": 45.3
        }
      ]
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
      "wordTimings": [
        {
          "word": "Then",
          "start": 45.42,
          "end": 45.68
        },
        {
          "word": "why",
          "start": 45.68,
          "end": 45.9
        },
        {
          "word": "is",
          "start": 45.9,
          "end": 46.05
        },
        {
          "word": "it",
          "start": 46.05,
          "end": 46.19
        },
        {
          "word": "that",
          "start": 46.19,
          "end": 46.49
        },
        {
          "word": "they",
          "start": 46.49,
          "end": 46.78
        },
        {
          "word": "seem",
          "start": 46.78,
          "end": 47.07
        },
        {
          "word": "to",
          "start": 47.07,
          "end": 47.22
        },
        {
          "word": "have",
          "start": 47.22,
          "end": 47.51
        },
        {
          "word": "something",
          "start": 47.51,
          "end": 48.17
        },
        {
          "word": "different?",
          "start": 48.17,
          "end": 48.96
        }
      ]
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
      "wordTimings": [
        {
          "word": "Why",
          "start": 50.16,
          "end": 50.49
        },
        {
          "word": "is",
          "start": 50.49,
          "end": 50.64
        },
        {
          "word": "it",
          "start": 50.64,
          "end": 50.79
        },
        {
          "word": "that",
          "start": 50.79,
          "end": 51.1
        },
        {
          "word": "Martin",
          "start": 51.1,
          "end": 51.55
        },
        {
          "word": "Luther",
          "start": 51.55,
          "end": 52.01
        },
        {
          "word": "King",
          "start": 52.01,
          "end": 52.32
        },
        {
          "word": "led",
          "start": 52.32,
          "end": 52.55
        },
        {
          "word": "the",
          "start": 52.55,
          "end": 52.77
        },
        {
          "word": "Civil",
          "start": 52.77,
          "end": 53.16
        },
        {
          "word": "Rights",
          "start": 53.16,
          "end": 53.61
        },
        {
          "word": "Movement?",
          "start": 53.61,
          "end": 54.16
        }
      ]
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
      "wordTimings": [
        {
          "word": "He",
          "start": 54.28,
          "end": 54.41
        },
        {
          "word": "wasn't",
          "start": 54.41,
          "end": 54.87
        },
        {
          "word": "the",
          "start": 54.87,
          "end": 55.1
        },
        {
          "word": "only",
          "start": 55.1,
          "end": 55.4
        },
        {
          "word": "man",
          "start": 55.4,
          "end": 55.63
        },
        {
          "word": "who",
          "start": 55.63,
          "end": 55.86
        },
        {
          "word": "suffered",
          "start": 55.86,
          "end": 56.47
        },
        {
          "word": "in",
          "start": 56.47,
          "end": 56.62
        },
        {
          "word": "pre-civil",
          "start": 56.62,
          "end": 57.23
        },
        {
          "word": "rights",
          "start": 57.23,
          "end": 57.69
        },
        {
          "word": "America,",
          "start": 57.69,
          "end": 58.26
        },
        {
          "word": "and",
          "start": 58.26,
          "end": 58.44
        },
        {
          "word": "he",
          "start": 58.44,
          "end": 58.55
        },
        {
          "word": "certainly",
          "start": 58.55,
          "end": 59.09
        },
        {
          "word": "wasn't",
          "start": 59.09,
          "end": 59.45
        },
        {
          "word": "the",
          "start": 59.45,
          "end": 59.62
        },
        {
          "word": "only",
          "start": 59.62,
          "end": 59.86
        },
        {
          "word": "great",
          "start": 59.86,
          "end": 60.16
        },
        {
          "word": "orator",
          "start": 60.16,
          "end": 60.52
        },
        {
          "word": "of",
          "start": 60.52,
          "end": 60.63
        },
        {
          "word": "the",
          "start": 60.63,
          "end": 60.81
        },
        {
          "word": "day.",
          "start": 60.81,
          "end": 60.93
        }
      ]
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
      "wordTimings": [
        {
          "word": "Why",
          "start": 61.05,
          "end": 61.62
        },
        {
          "word": "him?",
          "start": 61.62,
          "end": 62.16
        }
      ]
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
      "wordTimings": [
        {
          "word": "And",
          "start": 62.28,
          "end": 62.54
        },
        {
          "word": "why",
          "start": 62.54,
          "end": 62.83
        },
        {
          "word": "is",
          "start": 62.83,
          "end": 63.02
        },
        {
          "word": "it",
          "start": 63.02,
          "end": 63.21
        },
        {
          "word": "that",
          "start": 63.21,
          "end": 63.6
        },
        {
          "word": "the",
          "start": 63.6,
          "end": 63.88
        },
        {
          "word": "Wright",
          "start": 63.88,
          "end": 64.46
        },
        {
          "word": "brothers",
          "start": 64.46,
          "end": 65.26
        },
        {
          "word": "were",
          "start": 65.26,
          "end": 65.52
        },
        {
          "word": "able",
          "start": 65.52,
          "end": 65.78
        },
        {
          "word": "to",
          "start": 65.78,
          "end": 65.92
        },
        {
          "word": "figure",
          "start": 65.92,
          "end": 66.31
        },
        {
          "word": "out",
          "start": 66.31,
          "end": 66.51
        },
        {
          "word": "controlled,",
          "start": 66.51,
          "end": 67.17
        },
        {
          "word": "powered",
          "start": 67.17,
          "end": 67.63
        },
        {
          "word": "man",
          "start": 67.63,
          "end": 67.83
        },
        {
          "word": "flight",
          "start": 67.83,
          "end": 68.16
        }
      ]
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
      "wordTimings": [
        {
          "word": "when",
          "start": 68.28,
          "end": 68.53
        },
        {
          "word": "there",
          "start": 68.53,
          "end": 68.87
        },
        {
          "word": "were",
          "start": 68.87,
          "end": 69.14
        },
        {
          "word": "certainly",
          "start": 69.14,
          "end": 69.75
        },
        {
          "word": "other",
          "start": 69.75,
          "end": 70.08
        },
        {
          "word": "teams",
          "start": 70.08,
          "end": 70.42
        },
        {
          "word": "who",
          "start": 70.42,
          "end": 70.68
        },
        {
          "word": "were",
          "start": 70.68,
          "end": 71.01
        },
        {
          "word": "better",
          "start": 71.01,
          "end": 71.52
        },
        {
          "word": "qualified,",
          "start": 71.52,
          "end": 72.28
        },
        {
          "word": "better",
          "start": 72.28,
          "end": 72.78
        },
        {
          "word": "funded",
          "start": 72.78,
          "end": 73.02
        },
        {
          "word": "--",
          "start": 73.02,
          "end": 73.26
        }
      ]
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
      "wordTimings": [
        {
          "word": "and",
          "start": 73.38,
          "end": 73.57
        },
        {
          "word": "they",
          "start": 73.57,
          "end": 73.89
        },
        {
          "word": "didn't",
          "start": 73.89,
          "end": 74.37
        },
        {
          "word": "achieve",
          "start": 74.37,
          "end": 74.93
        },
        {
          "word": "powered",
          "start": 74.93,
          "end": 75.5
        },
        {
          "word": "man",
          "start": 75.5,
          "end": 75.74
        },
        {
          "word": "flight,",
          "start": 75.74,
          "end": 76.26
        },
        {
          "word": "and",
          "start": 76.26,
          "end": 76.44
        },
        {
          "word": "the",
          "start": 76.44,
          "end": 76.63
        },
        {
          "word": "Wright",
          "start": 76.63,
          "end": 76.99
        },
        {
          "word": "brothers",
          "start": 76.99,
          "end": 77.49
        },
        {
          "word": "beat",
          "start": 77.49,
          "end": 77.73
        },
        {
          "word": "them",
          "start": 77.73,
          "end": 77.98
        },
        {
          "word": "to",
          "start": 77.98,
          "end": 78.1
        },
        {
          "word": "it.",
          "start": 78.1,
          "end": 78.16
        }
      ]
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
      "wordTimings": [
        {
          "word": "There's",
          "start": 78.28,
          "end": 78.7
        },
        {
          "word": "something",
          "start": 78.7,
          "end": 79.27
        },
        {
          "word": "else",
          "start": 79.27,
          "end": 79.52
        },
        {
          "word": "at",
          "start": 79.52,
          "end": 79.65
        },
        {
          "word": "play",
          "start": 79.65,
          "end": 79.9
        },
        {
          "word": "here.",
          "start": 79.9,
          "end": 80.3
        }
      ]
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
      "wordTimings": [
        {
          "word": "About",
          "start": 81.29,
          "end": 81.83
        },
        {
          "word": "three",
          "start": 81.83,
          "end": 82.26
        },
        {
          "word": "and",
          "start": 82.26,
          "end": 82.52
        },
        {
          "word": "a",
          "start": 82.52,
          "end": 82.7
        },
        {
          "word": "half",
          "start": 82.7,
          "end": 83.05
        },
        {
          "word": "years",
          "start": 83.05,
          "end": 83.48
        },
        {
          "word": "ago,",
          "start": 83.48,
          "end": 83.74
        },
        {
          "word": "I",
          "start": 83.74,
          "end": 83.92
        },
        {
          "word": "made",
          "start": 83.92,
          "end": 84.27
        },
        {
          "word": "a",
          "start": 84.27,
          "end": 84.44
        },
        {
          "word": "discovery.",
          "start": 84.44,
          "end": 85.16
        }
      ]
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
      "wordTimings": [
        {
          "word": "And",
          "start": 85.28,
          "end": 85.52
        },
        {
          "word": "this",
          "start": 85.52,
          "end": 85.88
        },
        {
          "word": "discovery",
          "start": 85.88,
          "end": 86.68
        },
        {
          "word": "profoundly",
          "start": 86.68,
          "end": 87.57
        },
        {
          "word": "changed",
          "start": 87.57,
          "end": 88.2
        },
        {
          "word": "my",
          "start": 88.2,
          "end": 88.37
        },
        {
          "word": "view",
          "start": 88.37,
          "end": 88.73
        },
        {
          "word": "on",
          "start": 88.73,
          "end": 88.91
        },
        {
          "word": "how",
          "start": 88.91,
          "end": 89.18
        },
        {
          "word": "I",
          "start": 89.18,
          "end": 89.35
        },
        {
          "word": "thought",
          "start": 89.35,
          "end": 89.98
        },
        {
          "word": "the",
          "start": 89.98,
          "end": 90.24
        },
        {
          "word": "world",
          "start": 90.24,
          "end": 90.69
        },
        {
          "word": "worked,",
          "start": 90.69,
          "end": 91.16
        }
      ]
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
      "wordTimings": [
        {
          "word": "and",
          "start": 91.28,
          "end": 91.49
        },
        {
          "word": "it",
          "start": 91.49,
          "end": 91.64
        },
        {
          "word": "even",
          "start": 91.64,
          "end": 91.95
        },
        {
          "word": "profoundly",
          "start": 91.95,
          "end": 92.72
        },
        {
          "word": "changed",
          "start": 92.72,
          "end": 93.26
        },
        {
          "word": "the",
          "start": 93.26,
          "end": 93.49
        },
        {
          "word": "way",
          "start": 93.49,
          "end": 93.72
        },
        {
          "word": "in",
          "start": 93.72,
          "end": 93.87
        },
        {
          "word": "which",
          "start": 93.87,
          "end": 94.26
        },
        {
          "word": "I",
          "start": 94.26,
          "end": 94.41
        },
        {
          "word": "operate",
          "start": 94.41,
          "end": 94.95
        },
        {
          "word": "in",
          "start": 94.95,
          "end": 95.1
        },
        {
          "word": "it.",
          "start": 95.1,
          "end": 95.4
        }
      ]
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
      "wordTimings": [
        {
          "word": "As",
          "start": 97.16,
          "end": 97.47
        },
        {
          "word": "it",
          "start": 97.47,
          "end": 97.68
        },
        {
          "word": "turns",
          "start": 97.68,
          "end": 98.21
        },
        {
          "word": "out,",
          "start": 98.21,
          "end": 98.53
        },
        {
          "word": "there's",
          "start": 98.53,
          "end": 99.27
        },
        {
          "word": "a",
          "start": 99.27,
          "end": 99.48
        },
        {
          "word": "pattern.",
          "start": 99.48,
          "end": 100.16
        }
      ]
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
      "wordTimings": [
        {
          "word": "As",
          "start": 100.28,
          "end": 100.38
        },
        {
          "word": "it",
          "start": 100.38,
          "end": 100.5
        },
        {
          "word": "turns",
          "start": 100.5,
          "end": 100.81
        },
        {
          "word": "out,",
          "start": 100.81,
          "end": 100.99
        },
        {
          "word": "all",
          "start": 100.99,
          "end": 101.17
        },
        {
          "word": "the",
          "start": 101.17,
          "end": 101.36
        },
        {
          "word": "great",
          "start": 101.36,
          "end": 101.66
        },
        {
          "word": "inspiring",
          "start": 101.66,
          "end": 102.21
        },
        {
          "word": "leaders",
          "start": 102.21,
          "end": 102.64
        },
        {
          "word": "and",
          "start": 102.64,
          "end": 102.82
        },
        {
          "word": "organizations",
          "start": 102.82,
          "end": 103.61
        },
        {
          "word": "in",
          "start": 103.61,
          "end": 103.74
        },
        {
          "word": "the",
          "start": 103.74,
          "end": 103.92
        },
        {
          "word": "world,",
          "start": 103.92,
          "end": 104.26
        },
        {
          "word": "whether",
          "start": 104.26,
          "end": 104.65
        },
        {
          "word": "it's",
          "start": 104.65,
          "end": 104.88
        },
        {
          "word": "Apple",
          "start": 104.88,
          "end": 105.16
        },
        {
          "word": "or",
          "start": 105.16,
          "end": 105.28
        },
        {
          "word": "Martin",
          "start": 105.28,
          "end": 105.62
        },
        {
          "word": "Luther",
          "start": 105.62,
          "end": 105.96
        },
        {
          "word": "King",
          "start": 105.96,
          "end": 106.18
        },
        {
          "word": "or",
          "start": 106.18,
          "end": 106.3
        },
        {
          "word": "the",
          "start": 106.3,
          "end": 106.47
        },
        {
          "word": "Wright",
          "start": 106.47,
          "end": 106.8
        },
        {
          "word": "brothers,",
          "start": 106.8,
          "end": 107.29
        },
        {
          "word": "they",
          "start": 107.29,
          "end": 107.65
        },
        {
          "word": "all",
          "start": 107.65,
          "end": 107.92
        },
        {
          "word": "think,",
          "start": 107.92,
          "end": 108.36
        },
        {
          "word": "act",
          "start": 108.36,
          "end": 108.63
        },
        {
          "word": "and",
          "start": 108.63,
          "end": 108.9
        },
        {
          "word": "communicate",
          "start": 108.9,
          "end": 109.88
        },
        {
          "word": "the",
          "start": 109.88,
          "end": 110.15
        },
        {
          "word": "exact",
          "start": 110.15,
          "end": 110.6
        },
        {
          "word": "same",
          "start": 110.6,
          "end": 110.96
        },
        {
          "word": "way.",
          "start": 110.96,
          "end": 111.16
        }
      ]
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
      "wordTimings": [
        {
          "word": "And",
          "start": 111.28,
          "end": 111.55
        },
        {
          "word": "it's",
          "start": 111.55,
          "end": 111.95
        },
        {
          "word": "the",
          "start": 111.95,
          "end": 112.25
        },
        {
          "word": "complete",
          "start": 112.25,
          "end": 113.04
        },
        {
          "word": "opposite",
          "start": 113.04,
          "end": 113.84
        },
        {
          "word": "to",
          "start": 113.84,
          "end": 114.03
        },
        {
          "word": "everyone",
          "start": 114.03,
          "end": 114.83
        },
        {
          "word": "else.",
          "start": 114.83,
          "end": 115.16
        }
      ]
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
      "wordTimings": [
        {
          "word": "All",
          "start": 115.28,
          "end": 115.57
        },
        {
          "word": "I",
          "start": 115.57,
          "end": 115.77
        },
        {
          "word": "did",
          "start": 115.77,
          "end": 116.09
        },
        {
          "word": "was",
          "start": 116.09,
          "end": 116.4
        },
        {
          "word": "codify",
          "start": 116.4,
          "end": 117.02
        },
        {
          "word": "it,",
          "start": 117.02,
          "end": 117.26
        },
        {
          "word": "and",
          "start": 117.26,
          "end": 117.58
        },
        {
          "word": "it's",
          "start": 117.58,
          "end": 118.01
        },
        {
          "word": "probably",
          "start": 118.01,
          "end": 118.87
        },
        {
          "word": "the",
          "start": 118.87,
          "end": 119.19
        },
        {
          "word": "world's",
          "start": 119.19,
          "end": 119.94
        },
        {
          "word": "simplest",
          "start": 119.94,
          "end": 120.79
        },
        {
          "word": "idea.",
          "start": 120.79,
          "end": 121.16
        }
      ]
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
      "wordTimings": [
        {
          "word": "I",
          "start": 121.28,
          "end": 121.43
        },
        {
          "word": "call",
          "start": 121.43,
          "end": 121.78
        },
        {
          "word": "it",
          "start": 121.78,
          "end": 121.95
        },
        {
          "word": "the",
          "start": 121.95,
          "end": 122.21
        },
        {
          "word": "golden",
          "start": 122.21,
          "end": 122.74
        },
        {
          "word": "circle.",
          "start": 122.74,
          "end": 123.4
        }
      ]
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
      "wordTimings": [
        {
          "word": "Why?",
          "start": 131.46,
          "end": 132.36
        },
        {
          "word": "How?",
          "start": 132.36,
          "end": 133.16
        },
        {
          "word": "What?",
          "start": 133.16,
          "end": 134.16
        }
      ]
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
      "wordTimings": [
        {
          "word": "This",
          "start": 134.28,
          "end": 134.61
        },
        {
          "word": "little",
          "start": 134.61,
          "end": 135.15
        },
        {
          "word": "idea",
          "start": 135.15,
          "end": 135.51
        },
        {
          "word": "explains",
          "start": 135.51,
          "end": 136.26
        },
        {
          "word": "why",
          "start": 136.26,
          "end": 136.44
        },
        {
          "word": "some",
          "start": 136.44,
          "end": 136.67
        },
        {
          "word": "organizations",
          "start": 136.67,
          "end": 137.44
        },
        {
          "word": "and",
          "start": 137.44,
          "end": 137.62
        },
        {
          "word": "some",
          "start": 137.62,
          "end": 137.85
        },
        {
          "word": "leaders",
          "start": 137.85,
          "end": 138.27
        },
        {
          "word": "are",
          "start": 138.27,
          "end": 138.45
        },
        {
          "word": "able",
          "start": 138.45,
          "end": 138.68
        },
        {
          "word": "to",
          "start": 138.68,
          "end": 138.8
        },
        {
          "word": "inspire",
          "start": 138.8,
          "end": 139.22
        },
        {
          "word": "where",
          "start": 139.22,
          "end": 139.51
        },
        {
          "word": "others",
          "start": 139.51,
          "end": 139.87
        },
        {
          "word": "aren't.",
          "start": 139.87,
          "end": 140.16
        }
      ]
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
      "wordTimings": [
        {
          "word": "Let",
          "start": 140.28,
          "end": 140.44
        },
        {
          "word": "me",
          "start": 140.44,
          "end": 140.56
        },
        {
          "word": "define",
          "start": 140.56,
          "end": 140.93
        },
        {
          "word": "the",
          "start": 140.93,
          "end": 141.12
        },
        {
          "word": "terms",
          "start": 141.12,
          "end": 141.42
        },
        {
          "word": "really",
          "start": 141.42,
          "end": 141.79
        },
        {
          "word": "quickly.",
          "start": 141.79,
          "end": 142.16
        }
      ]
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
      "wordTimings": [
        {
          "word": "Every",
          "start": 142.28,
          "end": 142.55
        },
        {
          "word": "single",
          "start": 142.55,
          "end": 142.9
        },
        {
          "word": "person,",
          "start": 142.9,
          "end": 143.25
        },
        {
          "word": "every",
          "start": 143.25,
          "end": 143.54
        },
        {
          "word": "single",
          "start": 143.54,
          "end": 143.89
        },
        {
          "word": "organization",
          "start": 143.89,
          "end": 144.58
        },
        {
          "word": "on",
          "start": 144.58,
          "end": 144.7
        },
        {
          "word": "the",
          "start": 144.7,
          "end": 144.87
        },
        {
          "word": "planet",
          "start": 144.87,
          "end": 145.26
        },
        {
          "word": "knows",
          "start": 145.26,
          "end": 145.8
        },
        {
          "word": "what",
          "start": 145.8,
          "end": 146.24
        },
        {
          "word": "they",
          "start": 146.24,
          "end": 146.68
        },
        {
          "word": "do,",
          "start": 146.68,
          "end": 146.9
        },
        {
          "word": "100",
          "start": 146.9,
          "end": 147.23
        },
        {
          "word": "percent.",
          "start": 147.23,
          "end": 148.13
        }
      ]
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
      "wordTimings": [
        {
          "word": "Some",
          "start": 149.16,
          "end": 149.67
        },
        {
          "word": "know",
          "start": 149.67,
          "end": 150.09
        },
        {
          "word": "how",
          "start": 150.09,
          "end": 150.4
        },
        {
          "word": "they",
          "start": 150.4,
          "end": 150.81
        },
        {
          "word": "do",
          "start": 150.81,
          "end": 151.02
        },
        {
          "word": "it,",
          "start": 151.02,
          "end": 151.16
        }
      ]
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
      "wordTimings": [
        {
          "word": "whether",
          "start": 151.28,
          "end": 151.64
        },
        {
          "word": "you",
          "start": 151.64,
          "end": 151.8
        },
        {
          "word": "call",
          "start": 151.8,
          "end": 152.01
        },
        {
          "word": "it",
          "start": 152.01,
          "end": 152.12
        },
        {
          "word": "your",
          "start": 152.12,
          "end": 152.34
        },
        {
          "word": "differentiated",
          "start": 152.34,
          "end": 153.09
        },
        {
          "word": "value",
          "start": 153.09,
          "end": 153.36
        },
        {
          "word": "proposition",
          "start": 153.36,
          "end": 153.96
        },
        {
          "word": "or",
          "start": 153.96,
          "end": 154.09
        },
        {
          "word": "your",
          "start": 154.09,
          "end": 154.37
        },
        {
          "word": "proprietary",
          "start": 154.37,
          "end": 155.12
        },
        {
          "word": "process",
          "start": 155.12,
          "end": 155.6
        },
        {
          "word": "or",
          "start": 155.6,
          "end": 155.74
        },
        {
          "word": "your",
          "start": 155.74,
          "end": 156.02
        },
        {
          "word": "USP.",
          "start": 156.02,
          "end": 156.16
        }
      ]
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
      "wordTimings": [
        {
          "word": "But",
          "start": 156.28,
          "end": 156.5
        },
        {
          "word": "very,",
          "start": 156.5,
          "end": 156.83
        },
        {
          "word": "very",
          "start": 156.83,
          "end": 157.16
        },
        {
          "word": "few",
          "start": 157.16,
          "end": 157.4
        },
        {
          "word": "people",
          "start": 157.4,
          "end": 157.89
        },
        {
          "word": "or",
          "start": 157.89,
          "end": 158.05
        },
        {
          "word": "organizations",
          "start": 158.05,
          "end": 159.11
        },
        {
          "word": "know",
          "start": 159.11,
          "end": 159.44
        },
        {
          "word": "why",
          "start": 159.44,
          "end": 159.68
        },
        {
          "word": "they",
          "start": 159.68,
          "end": 160.01
        },
        {
          "word": "do",
          "start": 160.01,
          "end": 160.17
        },
        {
          "word": "what",
          "start": 160.17,
          "end": 160.5
        },
        {
          "word": "they",
          "start": 160.5,
          "end": 160.83
        },
        {
          "word": "do.",
          "start": 160.83,
          "end": 160.93
        }
      ]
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
      "wordTimings": [
        {
          "word": "And",
          "start": 161.05,
          "end": 161.22
        },
        {
          "word": "by",
          "start": 161.22,
          "end": 161.36
        },
        {
          "word": "\"why\"",
          "start": 161.36,
          "end": 161.56
        },
        {
          "word": "I",
          "start": 161.56,
          "end": 161.69
        },
        {
          "word": "don't",
          "start": 161.69,
          "end": 162.02
        },
        {
          "word": "mean",
          "start": 162.02,
          "end": 162.29
        },
        {
          "word": "\"to",
          "start": 162.29,
          "end": 162.42
        },
        {
          "word": "make",
          "start": 162.42,
          "end": 162.69
        },
        {
          "word": "a",
          "start": 162.69,
          "end": 162.82
        },
        {
          "word": "profit.\"",
          "start": 162.82,
          "end": 163.16
        }
      ]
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
      "wordTimings": [
        {
          "word": "That's",
          "start": 163.28,
          "end": 163.63
        },
        {
          "word": "a",
          "start": 163.63,
          "end": 163.75
        },
        {
          "word": "result.",
          "start": 163.75,
          "end": 164.12
        },
        {
          "word": "It's",
          "start": 164.12,
          "end": 164.36
        },
        {
          "word": "always",
          "start": 164.36,
          "end": 164.73
        },
        {
          "word": "a",
          "start": 164.73,
          "end": 164.85
        },
        {
          "word": "result.",
          "start": 164.85,
          "end": 165.16
        }
      ]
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
      "wordTimings": [
        {
          "word": "By",
          "start": 165.28,
          "end": 165.4
        },
        {
          "word": "\"why,\"",
          "start": 165.4,
          "end": 165.61
        },
        {
          "word": "I",
          "start": 165.61,
          "end": 165.75
        },
        {
          "word": "mean:",
          "start": 165.75,
          "end": 166.03
        },
        {
          "word": "What's",
          "start": 166.03,
          "end": 166.45
        },
        {
          "word": "your",
          "start": 166.45,
          "end": 166.73
        },
        {
          "word": "purpose?",
          "start": 166.73,
          "end": 167.16
        }
      ]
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
      "wordTimings": [
        {
          "word": "What's",
          "start": 167.28,
          "end": 167.73
        },
        {
          "word": "your",
          "start": 167.73,
          "end": 168.04
        },
        {
          "word": "cause?",
          "start": 168.04,
          "end": 168.43
        },
        {
          "word": "What's",
          "start": 168.43,
          "end": 168.91
        },
        {
          "word": "your",
          "start": 168.91,
          "end": 169.22
        },
        {
          "word": "belief?",
          "start": 169.22,
          "end": 169.63
        }
      ]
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
      "wordTimings": [
        {
          "word": "Why",
          "start": 169.75,
          "end": 170.1
        },
        {
          "word": "does",
          "start": 170.1,
          "end": 170.6
        },
        {
          "word": "your",
          "start": 170.6,
          "end": 171.1
        },
        {
          "word": "organization",
          "start": 171.1,
          "end": 172.6
        },
        {
          "word": "exist?",
          "start": 172.6,
          "end": 173.16
        }
      ]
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
      "wordTimings": [
        {
          "word": "Why",
          "start": 173.28,
          "end": 173.49
        },
        {
          "word": "do",
          "start": 173.49,
          "end": 173.64
        },
        {
          "word": "you",
          "start": 173.64,
          "end": 173.87
        },
        {
          "word": "get",
          "start": 173.87,
          "end": 174.1
        },
        {
          "word": "out",
          "start": 174.1,
          "end": 174.33
        },
        {
          "word": "of",
          "start": 174.33,
          "end": 174.48
        },
        {
          "word": "bed",
          "start": 174.48,
          "end": 174.71
        },
        {
          "word": "in",
          "start": 174.71,
          "end": 174.86
        },
        {
          "word": "the",
          "start": 174.86,
          "end": 175.09
        },
        {
          "word": "morning?",
          "start": 175.09,
          "end": 175.56
        }
      ]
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
      "wordTimings": [
        {
          "word": "And",
          "start": 175.68,
          "end": 176.01
        },
        {
          "word": "why",
          "start": 176.01,
          "end": 176.36
        },
        {
          "word": "should",
          "start": 176.36,
          "end": 177.06
        },
        {
          "word": "anyone",
          "start": 177.06,
          "end": 177.76
        },
        {
          "word": "care?",
          "start": 177.76,
          "end": 178.16
        }
      ]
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
      "wordTimings": [
        {
          "word": "As",
          "start": 178.28,
          "end": 178.39
        },
        {
          "word": "a",
          "start": 178.39,
          "end": 178.53
        },
        {
          "word": "result,",
          "start": 178.53,
          "end": 178.94
        },
        {
          "word": "the",
          "start": 178.94,
          "end": 179.14
        },
        {
          "word": "way",
          "start": 179.14,
          "end": 179.34
        },
        {
          "word": "we",
          "start": 179.34,
          "end": 179.48
        },
        {
          "word": "think,",
          "start": 179.48,
          "end": 179.82
        },
        {
          "word": "we",
          "start": 179.82,
          "end": 179.95
        },
        {
          "word": "act,",
          "start": 179.95,
          "end": 180.19
        },
        {
          "word": "the",
          "start": 180.19,
          "end": 180.37
        },
        {
          "word": "way",
          "start": 180.37,
          "end": 180.54
        },
        {
          "word": "we",
          "start": 180.54,
          "end": 180.66
        },
        {
          "word": "communicate",
          "start": 180.66,
          "end": 181.3
        },
        {
          "word": "is",
          "start": 181.3,
          "end": 181.42
        },
        {
          "word": "from",
          "start": 181.42,
          "end": 181.65
        },
        {
          "word": "the",
          "start": 181.65,
          "end": 181.82
        },
        {
          "word": "outside",
          "start": 181.82,
          "end": 182.23
        },
        {
          "word": "in,",
          "start": 182.23,
          "end": 182.35
        },
        {
          "word": "it's",
          "start": 182.35,
          "end": 182.58
        },
        {
          "word": "obvious.",
          "start": 182.58,
          "end": 182.93
        }
      ]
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
      "wordTimings": [
        {
          "word": "We",
          "start": 183.05,
          "end": 183.15
        },
        {
          "word": "go",
          "start": 183.15,
          "end": 183.28
        },
        {
          "word": "from",
          "start": 183.28,
          "end": 183.54
        },
        {
          "word": "the",
          "start": 183.54,
          "end": 183.73
        },
        {
          "word": "clearest",
          "start": 183.73,
          "end": 184.24
        },
        {
          "word": "thing",
          "start": 184.24,
          "end": 184.57
        },
        {
          "word": "to",
          "start": 184.57,
          "end": 184.69
        },
        {
          "word": "the",
          "start": 184.69,
          "end": 184.89
        },
        {
          "word": "fuzziest",
          "start": 184.89,
          "end": 185.4
        },
        {
          "word": "thing.",
          "start": 185.4,
          "end": 185.66
        }
      ]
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
      "wordTimings": [
        {
          "word": "But",
          "start": 185.78,
          "end": 185.97
        },
        {
          "word": "the",
          "start": 185.97,
          "end": 186.19
        },
        {
          "word": "inspired",
          "start": 186.19,
          "end": 186.77
        },
        {
          "word": "leaders",
          "start": 186.77,
          "end": 187.27
        },
        {
          "word": "and",
          "start": 187.27,
          "end": 187.49
        },
        {
          "word": "the",
          "start": 187.49,
          "end": 187.71
        },
        {
          "word": "inspired",
          "start": 187.71,
          "end": 188.28
        },
        {
          "word": "organizations",
          "start": 188.28,
          "end": 188.77
        },
        {
          "word": "--",
          "start": 188.77,
          "end": 189.26
        },
        {
          "word": "regardless",
          "start": 189.26,
          "end": 190.04
        },
        {
          "word": "of",
          "start": 190.04,
          "end": 190.2
        },
        {
          "word": "their",
          "start": 190.2,
          "end": 190.59
        },
        {
          "word": "size,",
          "start": 190.59,
          "end": 190.9
        },
        {
          "word": "regardless",
          "start": 190.9,
          "end": 191.68
        },
        {
          "word": "of",
          "start": 191.68,
          "end": 191.84
        },
        {
          "word": "their",
          "start": 191.84,
          "end": 192.23
        },
        {
          "word": "industry",
          "start": 192.23,
          "end": 192.53
        },
        {
          "word": "--",
          "start": 192.53,
          "end": 192.83
        }
      ]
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
      "wordTimings": [
        {
          "word": "all",
          "start": 192.95,
          "end": 193.12
        },
        {
          "word": "think,",
          "start": 193.12,
          "end": 193.5
        },
        {
          "word": "act",
          "start": 193.5,
          "end": 193.72
        },
        {
          "word": "and",
          "start": 193.72,
          "end": 193.95
        },
        {
          "word": "communicate",
          "start": 193.95,
          "end": 194.78
        },
        {
          "word": "from",
          "start": 194.78,
          "end": 195.08
        },
        {
          "word": "the",
          "start": 195.08,
          "end": 195.31
        },
        {
          "word": "inside",
          "start": 195.31,
          "end": 195.76
        },
        {
          "word": "out.",
          "start": 195.76,
          "end": 196.13
        }
      ]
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
      "wordTimings": [
        {
          "word": "Let",
          "start": 197.69,
          "end": 198
        },
        {
          "word": "me",
          "start": 198,
          "end": 198.13
        },
        {
          "word": "give",
          "start": 198.13,
          "end": 198.4
        },
        {
          "word": "you",
          "start": 198.4,
          "end": 198.61
        },
        {
          "word": "an",
          "start": 198.61,
          "end": 198.75
        },
        {
          "word": "example.",
          "start": 198.75,
          "end": 199.26
        },
        {
          "word": "I",
          "start": 199.26,
          "end": 199.37
        },
        {
          "word": "use",
          "start": 199.37,
          "end": 199.55
        },
        {
          "word": "Apple",
          "start": 199.55,
          "end": 199.84
        },
        {
          "word": "because",
          "start": 199.84,
          "end": 200.25
        },
        {
          "word": "they're",
          "start": 200.25,
          "end": 200.66
        },
        {
          "word": "easy",
          "start": 200.66,
          "end": 200.9
        },
        {
          "word": "to",
          "start": 200.9,
          "end": 201.02
        },
        {
          "word": "understand",
          "start": 201.02,
          "end": 201.6
        },
        {
          "word": "and",
          "start": 201.6,
          "end": 201.78
        },
        {
          "word": "everybody",
          "start": 201.78,
          "end": 202.31
        },
        {
          "word": "gets",
          "start": 202.31,
          "end": 202.54
        },
        {
          "word": "it.",
          "start": 202.54,
          "end": 202.6
        }
      ]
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
      "wordTimings": [
        {
          "word": "If",
          "start": 202.72,
          "end": 202.85
        },
        {
          "word": "Apple",
          "start": 202.85,
          "end": 203.32
        },
        {
          "word": "were",
          "start": 203.32,
          "end": 203.7
        },
        {
          "word": "like",
          "start": 203.7,
          "end": 204.08
        },
        {
          "word": "everyone",
          "start": 204.08,
          "end": 204.84
        },
        {
          "word": "else,",
          "start": 204.84,
          "end": 205.26
        },
        {
          "word": "a",
          "start": 205.26,
          "end": 205.42
        },
        {
          "word": "marketing",
          "start": 205.42,
          "end": 206.13
        },
        {
          "word": "message",
          "start": 206.13,
          "end": 206.69
        },
        {
          "word": "from",
          "start": 206.69,
          "end": 207.01
        },
        {
          "word": "them",
          "start": 207.01,
          "end": 207.33
        },
        {
          "word": "might",
          "start": 207.33,
          "end": 207.72
        },
        {
          "word": "sound",
          "start": 207.72,
          "end": 208.12
        },
        {
          "word": "like",
          "start": 208.12,
          "end": 208.44
        },
        {
          "word": "this:",
          "start": 208.44,
          "end": 208.7
        }
      ]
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
      "wordTimings": [
        {
          "word": "\"We",
          "start": 208.82,
          "end": 208.91
        },
        {
          "word": "make",
          "start": 208.91,
          "end": 209.21
        },
        {
          "word": "great",
          "start": 209.21,
          "end": 209.58
        },
        {
          "word": "computers.",
          "start": 209.58,
          "end": 210.4
        }
      ]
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
      "wordTimings": [
        {
          "word": "They're",
          "start": 211.16,
          "end": 211.79
        },
        {
          "word": "beautifully",
          "start": 211.79,
          "end": 212.63
        },
        {
          "word": "designed,",
          "start": 212.63,
          "end": 213.24
        },
        {
          "word": "simple",
          "start": 213.24,
          "end": 213.7
        },
        {
          "word": "to",
          "start": 213.7,
          "end": 213.85
        },
        {
          "word": "use",
          "start": 213.85,
          "end": 214.08
        },
        {
          "word": "and",
          "start": 214.08,
          "end": 214.31
        },
        {
          "word": "user",
          "start": 214.31,
          "end": 214.61
        },
        {
          "word": "friendly.",
          "start": 214.61,
          "end": 215.16
        }
      ]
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
      "wordTimings": [
        {
          "word": "Want",
          "start": 215.28,
          "end": 215.69
        },
        {
          "word": "to",
          "start": 215.69,
          "end": 215.91
        },
        {
          "word": "buy",
          "start": 215.91,
          "end": 216.23
        },
        {
          "word": "one?\"",
          "start": 216.23,
          "end": 216.7
        }
      ]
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
      "wordTimings": [
        {
          "word": "\"Meh.\"",
          "start": 217.36,
          "end": 218.49
        },
        {
          "word": "That's",
          "start": 218.49,
          "end": 218.86
        },
        {
          "word": "how",
          "start": 218.86,
          "end": 219.05
        },
        {
          "word": "most",
          "start": 219.05,
          "end": 219.3
        },
        {
          "word": "of",
          "start": 219.3,
          "end": 219.42
        },
        {
          "word": "us",
          "start": 219.42,
          "end": 219.54
        },
        {
          "word": "communicate.",
          "start": 219.54,
          "end": 220.16
        }
      ]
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
      "wordTimings": [
        {
          "word": "That's",
          "start": 220.28,
          "end": 220.66
        },
        {
          "word": "how",
          "start": 220.66,
          "end": 220.87
        },
        {
          "word": "most",
          "start": 220.87,
          "end": 221.14
        },
        {
          "word": "marketing",
          "start": 221.14,
          "end": 221.74
        },
        {
          "word": "and",
          "start": 221.74,
          "end": 221.95
        },
        {
          "word": "sales",
          "start": 221.95,
          "end": 222.28
        },
        {
          "word": "are",
          "start": 222.28,
          "end": 222.49
        },
        {
          "word": "done,",
          "start": 222.49,
          "end": 222.76
        },
        {
          "word": "that's",
          "start": 222.76,
          "end": 223.1
        },
        {
          "word": "how",
          "start": 223.1,
          "end": 223.27
        },
        {
          "word": "we",
          "start": 223.27,
          "end": 223.38
        },
        {
          "word": "communicate",
          "start": 223.38,
          "end": 224.01
        },
        {
          "word": "interpersonally.",
          "start": 224.01,
          "end": 224.8
        }
      ]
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
      "wordTimings": [
        {
          "word": "We",
          "start": 224.92,
          "end": 225.16
        },
        {
          "word": "say",
          "start": 225.16,
          "end": 225.57
        },
        {
          "word": "what",
          "start": 225.57,
          "end": 226.11
        },
        {
          "word": "we",
          "start": 226.11,
          "end": 226.39
        },
        {
          "word": "do,",
          "start": 226.39,
          "end": 226.69
        },
        {
          "word": "we",
          "start": 226.69,
          "end": 226.81
        },
        {
          "word": "say",
          "start": 226.81,
          "end": 226.99
        },
        {
          "word": "how",
          "start": 226.99,
          "end": 227.16
        },
        {
          "word": "we're",
          "start": 227.16,
          "end": 227.46
        },
        {
          "word": "different",
          "start": 227.46,
          "end": 227.99
        },
        {
          "word": "or",
          "start": 227.99,
          "end": 228.1
        },
        {
          "word": "better",
          "start": 228.1,
          "end": 228.49
        },
        {
          "word": "and",
          "start": 228.49,
          "end": 228.67
        },
        {
          "word": "we",
          "start": 228.67,
          "end": 228.79
        },
        {
          "word": "expect",
          "start": 228.79,
          "end": 229.14
        },
        {
          "word": "some",
          "start": 229.14,
          "end": 229.38
        },
        {
          "word": "sort",
          "start": 229.38,
          "end": 229.61
        },
        {
          "word": "of",
          "start": 229.61,
          "end": 229.73
        },
        {
          "word": "a",
          "start": 229.73,
          "end": 229.85
        },
        {
          "word": "behavior,",
          "start": 229.85,
          "end": 230.36
        },
        {
          "word": "a",
          "start": 230.36,
          "end": 230.48
        },
        {
          "word": "purchase,",
          "start": 230.48,
          "end": 230.95
        },
        {
          "word": "a",
          "start": 230.95,
          "end": 231.07
        },
        {
          "word": "vote,",
          "start": 231.07,
          "end": 231.31
        },
        {
          "word": "something",
          "start": 231.31,
          "end": 231.85
        },
        {
          "word": "like",
          "start": 231.85,
          "end": 232.09
        },
        {
          "word": "that.",
          "start": 232.09,
          "end": 232.26
        }
      ]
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
      "wordTimings": [
        {
          "word": "Here's",
          "start": 232.38,
          "end": 232.76
        },
        {
          "word": "our",
          "start": 232.76,
          "end": 232.96
        },
        {
          "word": "new",
          "start": 232.96,
          "end": 233.16
        },
        {
          "word": "law",
          "start": 233.16,
          "end": 233.36
        },
        {
          "word": "firm:",
          "start": 233.36,
          "end": 233.66
        },
        {
          "word": "We",
          "start": 233.66,
          "end": 233.78
        },
        {
          "word": "have",
          "start": 233.78,
          "end": 234.01
        },
        {
          "word": "the",
          "start": 234.01,
          "end": 234.19
        },
        {
          "word": "best",
          "start": 234.19,
          "end": 234.43
        },
        {
          "word": "lawyers",
          "start": 234.43,
          "end": 234.84
        },
        {
          "word": "with",
          "start": 234.84,
          "end": 235.08
        },
        {
          "word": "the",
          "start": 235.08,
          "end": 235.26
        },
        {
          "word": "biggest",
          "start": 235.26,
          "end": 235.68
        },
        {
          "word": "clients,",
          "start": 235.68,
          "end": 236.09
        },
        {
          "word": "we",
          "start": 236.09,
          "end": 236.21
        },
        {
          "word": "always",
          "start": 236.21,
          "end": 236.56
        },
        {
          "word": "perform",
          "start": 236.56,
          "end": 236.97
        },
        {
          "word": "for",
          "start": 236.97,
          "end": 237.14
        },
        {
          "word": "our",
          "start": 237.14,
          "end": 237.32
        },
        {
          "word": "clients.",
          "start": 237.32,
          "end": 237.66
        }
      ]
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
      "wordTimings": [
        {
          "word": "Here's",
          "start": 237.78,
          "end": 238.34
        },
        {
          "word": "our",
          "start": 238.34,
          "end": 238.64
        },
        {
          "word": "new",
          "start": 238.64,
          "end": 238.93
        },
        {
          "word": "car:",
          "start": 238.93,
          "end": 239.26
        },
        {
          "word": "It",
          "start": 239.26,
          "end": 239.4
        },
        {
          "word": "gets",
          "start": 239.4,
          "end": 239.67
        },
        {
          "word": "great",
          "start": 239.67,
          "end": 240.02
        },
        {
          "word": "gas",
          "start": 240.02,
          "end": 240.23
        },
        {
          "word": "mileage,",
          "start": 240.23,
          "end": 240.71
        },
        {
          "word": "it",
          "start": 240.71,
          "end": 240.85
        },
        {
          "word": "has",
          "start": 240.85,
          "end": 241.06
        },
        {
          "word": "leather",
          "start": 241.06,
          "end": 241.54
        },
        {
          "word": "seats.",
          "start": 241.54,
          "end": 241.92
        },
        {
          "word": "Buy",
          "start": 241.92,
          "end": 242.31
        },
        {
          "word": "our",
          "start": 242.31,
          "end": 242.7
        },
        {
          "word": "car.",
          "start": 242.7,
          "end": 243.12
        },
        {
          "word": "But",
          "start": 243.12,
          "end": 243.31
        },
        {
          "word": "it's",
          "start": 243.31,
          "end": 243.55
        },
        {
          "word": "uninspiring.",
          "start": 243.55,
          "end": 244.16
        }
      ]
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
      "wordTimings": [
        {
          "word": "Here's",
          "start": 244.28,
          "end": 244.72
        },
        {
          "word": "how",
          "start": 244.72,
          "end": 244.95
        },
        {
          "word": "Apple",
          "start": 244.95,
          "end": 245.34
        },
        {
          "word": "actually",
          "start": 245.34,
          "end": 245.96
        },
        {
          "word": "communicates.",
          "start": 245.96,
          "end": 247.03
        }
      ]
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
      "wordTimings": [
        {
          "word": "\"Everything",
          "start": 248.16,
          "end": 249.29
        },
        {
          "word": "we",
          "start": 249.29,
          "end": 249.5
        },
        {
          "word": "do,",
          "start": 249.5,
          "end": 249.71
        },
        {
          "word": "we",
          "start": 249.71,
          "end": 249.91
        },
        {
          "word": "believe",
          "start": 249.91,
          "end": 250.64
        },
        {
          "word": "in",
          "start": 250.64,
          "end": 250.84
        },
        {
          "word": "challenging",
          "start": 250.84,
          "end": 251.98
        },
        {
          "word": "the",
          "start": 251.98,
          "end": 252.29
        },
        {
          "word": "status",
          "start": 252.29,
          "end": 252.91
        },
        {
          "word": "quo.",
          "start": 252.91,
          "end": 253.26
        },
        {
          "word": "We",
          "start": 253.26,
          "end": 253.46
        },
        {
          "word": "believe",
          "start": 253.46,
          "end": 254.15
        },
        {
          "word": "in",
          "start": 254.15,
          "end": 254.35
        },
        {
          "word": "thinking",
          "start": 254.35,
          "end": 255.14
        },
        {
          "word": "differently.",
          "start": 255.14,
          "end": 256.36
        }
      ]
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
      "wordTimings": [
        {
          "word": "The",
          "start": 256.82,
          "end": 257.11
        },
        {
          "word": "way",
          "start": 257.11,
          "end": 257.29
        },
        {
          "word": "we",
          "start": 257.29,
          "end": 257.41
        },
        {
          "word": "challenge",
          "start": 257.41,
          "end": 257.96
        },
        {
          "word": "the",
          "start": 257.96,
          "end": 258.14
        },
        {
          "word": "status",
          "start": 258.14,
          "end": 258.51
        },
        {
          "word": "quo",
          "start": 258.51,
          "end": 258.72
        },
        {
          "word": "is",
          "start": 258.72,
          "end": 258.85
        },
        {
          "word": "by",
          "start": 258.85,
          "end": 258.97
        },
        {
          "word": "making",
          "start": 258.97,
          "end": 259.35
        },
        {
          "word": "our",
          "start": 259.35,
          "end": 259.54
        },
        {
          "word": "products",
          "start": 259.54,
          "end": 260.04
        },
        {
          "word": "beautifully",
          "start": 260.04,
          "end": 260.72
        },
        {
          "word": "designed,",
          "start": 260.72,
          "end": 261.26
        },
        {
          "word": "simple",
          "start": 261.26,
          "end": 261.71
        },
        {
          "word": "to",
          "start": 261.71,
          "end": 261.86
        },
        {
          "word": "use",
          "start": 261.86,
          "end": 262.09
        },
        {
          "word": "and",
          "start": 262.09,
          "end": 262.32
        },
        {
          "word": "user",
          "start": 262.32,
          "end": 262.62
        },
        {
          "word": "friendly.",
          "start": 262.62,
          "end": 263.16
        }
      ]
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
      "wordTimings": [
        {
          "word": "We",
          "start": 263.28,
          "end": 263.42
        },
        {
          "word": "just",
          "start": 263.42,
          "end": 263.75
        },
        {
          "word": "happen",
          "start": 263.75,
          "end": 264.24
        },
        {
          "word": "to",
          "start": 264.24,
          "end": 264.41
        },
        {
          "word": "make",
          "start": 264.41,
          "end": 264.74
        },
        {
          "word": "great",
          "start": 264.74,
          "end": 265.15
        },
        {
          "word": "computers.",
          "start": 265.15,
          "end": 265.92
        },
        {
          "word": "Want",
          "start": 265.92,
          "end": 266.28
        },
        {
          "word": "to",
          "start": 266.28,
          "end": 266.46
        },
        {
          "word": "buy",
          "start": 266.46,
          "end": 266.72
        },
        {
          "word": "one?\"",
          "start": 266.72,
          "end": 267.13
        }
      ]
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
      "wordTimings": [
        {
          "word": "Totally",
          "start": 268.06,
          "end": 268.59
        },
        {
          "word": "different,",
          "start": 268.59,
          "end": 269.15
        },
        {
          "word": "right?",
          "start": 269.15,
          "end": 269.49
        },
        {
          "word": "You're",
          "start": 269.49,
          "end": 269.85
        },
        {
          "word": "ready",
          "start": 269.85,
          "end": 270.15
        },
        {
          "word": "to",
          "start": 270.15,
          "end": 270.27
        },
        {
          "word": "buy",
          "start": 270.27,
          "end": 270.46
        },
        {
          "word": "a",
          "start": 270.46,
          "end": 270.58
        },
        {
          "word": "computer",
          "start": 270.58,
          "end": 271.06
        },
        {
          "word": "from",
          "start": 271.06,
          "end": 271.3
        },
        {
          "word": "me.",
          "start": 271.3,
          "end": 271.36
        }
      ]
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
      "wordTimings": [
        {
          "word": "I",
          "start": 271.48,
          "end": 271.57
        },
        {
          "word": "just",
          "start": 271.57,
          "end": 271.8
        },
        {
          "word": "reversed",
          "start": 271.8,
          "end": 272.27
        },
        {
          "word": "the",
          "start": 272.27,
          "end": 272.44
        },
        {
          "word": "order",
          "start": 272.44,
          "end": 272.73
        },
        {
          "word": "of",
          "start": 272.73,
          "end": 272.85
        },
        {
          "word": "the",
          "start": 272.85,
          "end": 273.02
        },
        {
          "word": "information.",
          "start": 273.02,
          "end": 273.6
        }
      ]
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
      "wordTimings": [
        {
          "word": "What",
          "start": 273.72,
          "end": 274.03
        },
        {
          "word": "it",
          "start": 274.03,
          "end": 274.21
        },
        {
          "word": "proves",
          "start": 274.21,
          "end": 274.72
        },
        {
          "word": "to",
          "start": 274.72,
          "end": 274.89
        },
        {
          "word": "us",
          "start": 274.89,
          "end": 275.07
        },
        {
          "word": "is",
          "start": 275.07,
          "end": 275.24
        },
        {
          "word": "that",
          "start": 275.24,
          "end": 275.58
        },
        {
          "word": "people",
          "start": 275.58,
          "end": 276.1
        },
        {
          "word": "don't",
          "start": 276.1,
          "end": 276.53
        },
        {
          "word": "buy",
          "start": 276.53,
          "end": 276.78
        },
        {
          "word": "what",
          "start": 276.78,
          "end": 277.13
        },
        {
          "word": "you",
          "start": 277.13,
          "end": 277.39
        },
        {
          "word": "do;",
          "start": 277.39,
          "end": 277.59
        },
        {
          "word": "people",
          "start": 277.59,
          "end": 278.35
        },
        {
          "word": "buy",
          "start": 278.35,
          "end": 278.73
        },
        {
          "word": "why",
          "start": 278.73,
          "end": 279.11
        },
        {
          "word": "you",
          "start": 279.11,
          "end": 279.49
        },
        {
          "word": "do",
          "start": 279.49,
          "end": 279.74
        },
        {
          "word": "it.",
          "start": 279.74,
          "end": 279.93
        }
      ]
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
      "wordTimings": [
        {
          "word": "This",
          "start": 280.05,
          "end": 280.39
        },
        {
          "word": "explains",
          "start": 280.39,
          "end": 281.2
        },
        {
          "word": "why",
          "start": 281.2,
          "end": 281.5
        },
        {
          "word": "every",
          "start": 281.5,
          "end": 282.01
        },
        {
          "word": "single",
          "start": 282.01,
          "end": 282.61
        },
        {
          "word": "person",
          "start": 282.61,
          "end": 283.21
        },
        {
          "word": "in",
          "start": 283.21,
          "end": 283.42
        },
        {
          "word": "this",
          "start": 283.42,
          "end": 283.82
        },
        {
          "word": "room",
          "start": 283.82,
          "end": 284.26
        },
        {
          "word": "is",
          "start": 284.26,
          "end": 284.38
        },
        {
          "word": "perfectly",
          "start": 284.38,
          "end": 284.95
        },
        {
          "word": "comfortable",
          "start": 284.95,
          "end": 285.65
        },
        {
          "word": "buying",
          "start": 285.65,
          "end": 286.02
        },
        {
          "word": "a",
          "start": 286.02,
          "end": 286.15
        },
        {
          "word": "computer",
          "start": 286.15,
          "end": 286.65
        },
        {
          "word": "from",
          "start": 286.65,
          "end": 286.91
        },
        {
          "word": "Apple.",
          "start": 286.91,
          "end": 287.16
        }
      ]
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
      "wordTimings": [
        {
          "word": "But",
          "start": 287.28,
          "end": 287.44
        },
        {
          "word": "we're",
          "start": 287.44,
          "end": 287.75
        },
        {
          "word": "also",
          "start": 287.75,
          "end": 287.99
        },
        {
          "word": "perfectly",
          "start": 287.99,
          "end": 288.55
        },
        {
          "word": "comfortable",
          "start": 288.55,
          "end": 289.26
        },
        {
          "word": "buying",
          "start": 289.26,
          "end": 289.66
        },
        {
          "word": "an",
          "start": 289.66,
          "end": 289.8
        },
        {
          "word": "MP3",
          "start": 289.8,
          "end": 290
        },
        {
          "word": "player",
          "start": 290,
          "end": 290.4
        },
        {
          "word": "from",
          "start": 290.4,
          "end": 290.67
        },
        {
          "word": "Apple,",
          "start": 290.67,
          "end": 291.01
        },
        {
          "word": "or",
          "start": 291.01,
          "end": 291.14
        },
        {
          "word": "a",
          "start": 291.14,
          "end": 291.28
        },
        {
          "word": "phone",
          "start": 291.28,
          "end": 291.62
        },
        {
          "word": "from",
          "start": 291.62,
          "end": 291.89
        },
        {
          "word": "Apple,",
          "start": 291.89,
          "end": 292.26
        },
        {
          "word": "or",
          "start": 292.26,
          "end": 292.5
        },
        {
          "word": "a",
          "start": 292.5,
          "end": 292.75
        },
        {
          "word": "DVR",
          "start": 292.75,
          "end": 293.12
        },
        {
          "word": "from",
          "start": 293.12,
          "end": 293.61
        },
        {
          "word": "Apple.",
          "start": 293.61,
          "end": 294.16
        }
      ]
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
      "wordTimings": [
        {
          "word": "As",
          "start": 294.28,
          "end": 294.38
        },
        {
          "word": "I",
          "start": 294.38,
          "end": 294.5
        },
        {
          "word": "said",
          "start": 294.5,
          "end": 294.74
        },
        {
          "word": "before,",
          "start": 294.74,
          "end": 295.1
        },
        {
          "word": "Apple's",
          "start": 295.1,
          "end": 295.52
        },
        {
          "word": "just",
          "start": 295.52,
          "end": 295.77
        },
        {
          "word": "a",
          "start": 295.77,
          "end": 295.89
        },
        {
          "word": "computer",
          "start": 295.89,
          "end": 296.37
        },
        {
          "word": "company.",
          "start": 296.37,
          "end": 296.73
        }
      ]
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
      "wordTimings": [
        {
          "word": "Nothing",
          "start": 296.85,
          "end": 297.21
        },
        {
          "word": "distinguishes",
          "start": 297.21,
          "end": 297.94
        },
        {
          "word": "them",
          "start": 297.94,
          "end": 298.16
        },
        {
          "word": "structurally",
          "start": 298.16,
          "end": 298.83
        },
        {
          "word": "from",
          "start": 298.83,
          "end": 299.05
        },
        {
          "word": "any",
          "start": 299.05,
          "end": 299.22
        },
        {
          "word": "of",
          "start": 299.22,
          "end": 299.33
        },
        {
          "word": "their",
          "start": 299.33,
          "end": 299.61
        },
        {
          "word": "competitors.",
          "start": 299.61,
          "end": 300.16
        }
      ]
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
      "wordTimings": [
        {
          "word": "Their",
          "start": 300.28,
          "end": 300.55
        },
        {
          "word": "competitors",
          "start": 300.55,
          "end": 301.19
        },
        {
          "word": "are",
          "start": 301.19,
          "end": 301.36
        },
        {
          "word": "equally",
          "start": 301.36,
          "end": 301.77
        },
        {
          "word": "qualified",
          "start": 301.77,
          "end": 302.29
        },
        {
          "word": "to",
          "start": 302.29,
          "end": 302.41
        },
        {
          "word": "make",
          "start": 302.41,
          "end": 302.64
        },
        {
          "word": "all",
          "start": 302.64,
          "end": 302.82
        },
        {
          "word": "of",
          "start": 302.82,
          "end": 302.93
        },
        {
          "word": "these",
          "start": 302.93,
          "end": 303.23
        },
        {
          "word": "products.",
          "start": 303.23,
          "end": 303.72
        },
        {
          "word": "In",
          "start": 303.72,
          "end": 303.92
        },
        {
          "word": "fact,",
          "start": 303.92,
          "end": 304.32
        },
        {
          "word": "they",
          "start": 304.32,
          "end": 304.72
        },
        {
          "word": "tried.",
          "start": 304.72,
          "end": 305.16
        }
      ]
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
      "wordTimings": [
        {
          "word": "A",
          "start": 305.28,
          "end": 305.39
        },
        {
          "word": "few",
          "start": 305.39,
          "end": 305.59
        },
        {
          "word": "years",
          "start": 305.59,
          "end": 305.93
        },
        {
          "word": "ago,",
          "start": 305.93,
          "end": 306.13
        },
        {
          "word": "Gateway",
          "start": 306.13,
          "end": 306.61
        },
        {
          "word": "came",
          "start": 306.61,
          "end": 306.88
        },
        {
          "word": "out",
          "start": 306.88,
          "end": 307.08
        },
        {
          "word": "with",
          "start": 307.08,
          "end": 307.35
        },
        {
          "word": "flat-screen",
          "start": 307.35,
          "end": 308.02
        },
        {
          "word": "TVs.",
          "start": 308.02,
          "end": 308.16
        }
      ]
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
      "wordTimings": [
        {
          "word": "They're",
          "start": 308.28,
          "end": 308.64
        },
        {
          "word": "eminently",
          "start": 308.64,
          "end": 309.14
        },
        {
          "word": "qualified",
          "start": 309.14,
          "end": 309.64
        },
        {
          "word": "to",
          "start": 309.64,
          "end": 309.75
        },
        {
          "word": "make",
          "start": 309.75,
          "end": 309.97
        },
        {
          "word": "flat-screen",
          "start": 309.97,
          "end": 310.52
        },
        {
          "word": "TVs.",
          "start": 310.52,
          "end": 310.72
        },
        {
          "word": "They've",
          "start": 310.72,
          "end": 311.13
        },
        {
          "word": "been",
          "start": 311.13,
          "end": 311.36
        },
        {
          "word": "making",
          "start": 311.36,
          "end": 311.71
        },
        {
          "word": "flat-screen",
          "start": 311.71,
          "end": 312.29
        },
        {
          "word": "monitors",
          "start": 312.29,
          "end": 312.76
        },
        {
          "word": "for",
          "start": 312.76,
          "end": 312.93
        },
        {
          "word": "years.",
          "start": 312.93,
          "end": 313.16
        }
      ]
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
      "wordTimings": [
        {
          "word": "Nobody",
          "start": 313.28,
          "end": 313.88
        },
        {
          "word": "bought",
          "start": 313.88,
          "end": 314.51
        },
        {
          "word": "one.",
          "start": 314.51,
          "end": 314.96
        }
      ]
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
      "wordTimings": [
        {
          "word": "Dell",
          "start": 317.82,
          "end": 318.59
        },
        {
          "word": "came",
          "start": 318.59,
          "end": 319.25
        },
        {
          "word": "out",
          "start": 319.25,
          "end": 319.75
        },
        {
          "word": "with",
          "start": 319.75,
          "end": 320.41
        },
        {
          "word": "MP3",
          "start": 320.41,
          "end": 320.9
        },
        {
          "word": "players",
          "start": 320.9,
          "end": 322.06
        },
        {
          "word": "and",
          "start": 322.06,
          "end": 322.56
        },
        {
          "word": "PDAs,",
          "start": 322.56,
          "end": 323.26
        },
        {
          "word": "and",
          "start": 323.26,
          "end": 323.45
        },
        {
          "word": "they",
          "start": 323.45,
          "end": 323.7
        },
        {
          "word": "make",
          "start": 323.7,
          "end": 323.96
        },
        {
          "word": "great",
          "start": 323.96,
          "end": 324.27
        },
        {
          "word": "quality",
          "start": 324.27,
          "end": 324.72
        },
        {
          "word": "products,",
          "start": 324.72,
          "end": 325.26
        },
        {
          "word": "and",
          "start": 325.26,
          "end": 325.46
        },
        {
          "word": "they",
          "start": 325.46,
          "end": 325.74
        },
        {
          "word": "can",
          "start": 325.74,
          "end": 325.95
        },
        {
          "word": "make",
          "start": 325.95,
          "end": 326.22
        },
        {
          "word": "perfectly",
          "start": 326.22,
          "end": 326.84
        },
        {
          "word": "well-designed",
          "start": 326.84,
          "end": 327.67
        },
        {
          "word": "products",
          "start": 327.67,
          "end": 327.96
        },
        {
          "word": "--",
          "start": 327.96,
          "end": 328.26
        },
        {
          "word": "and",
          "start": 328.26,
          "end": 328.56
        },
        {
          "word": "nobody",
          "start": 328.56,
          "end": 329.16
        },
        {
          "word": "bought",
          "start": 329.16,
          "end": 329.76
        },
        {
          "word": "one.",
          "start": 329.76,
          "end": 330
        }
      ]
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
      "wordTimings": [
        {
          "word": "In",
          "start": 330.12,
          "end": 330.21
        },
        {
          "word": "fact,",
          "start": 330.21,
          "end": 330.45
        },
        {
          "word": "talking",
          "start": 330.45,
          "end": 330.86
        },
        {
          "word": "about",
          "start": 330.86,
          "end": 331.16
        },
        {
          "word": "it",
          "start": 331.16,
          "end": 331.28
        },
        {
          "word": "now,",
          "start": 331.28,
          "end": 331.46
        },
        {
          "word": "we",
          "start": 331.46,
          "end": 331.57
        },
        {
          "word": "can't",
          "start": 331.57,
          "end": 331.87
        },
        {
          "word": "even",
          "start": 331.87,
          "end": 332.11
        },
        {
          "word": "imagine",
          "start": 332.11,
          "end": 332.56
        },
        {
          "word": "buying",
          "start": 332.56,
          "end": 332.93
        },
        {
          "word": "an",
          "start": 332.93,
          "end": 333.05
        },
        {
          "word": "MP3",
          "start": 333.05,
          "end": 333.23
        },
        {
          "word": "player",
          "start": 333.23,
          "end": 333.6
        },
        {
          "word": "from",
          "start": 333.6,
          "end": 333.85
        },
        {
          "word": "Dell.",
          "start": 333.85,
          "end": 334.03
        }
      ]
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
      "wordTimings": [
        {
          "word": "Why",
          "start": 334.15,
          "end": 334.3
        },
        {
          "word": "would",
          "start": 334.3,
          "end": 334.59
        },
        {
          "word": "you",
          "start": 334.59,
          "end": 334.76
        },
        {
          "word": "buy",
          "start": 334.76,
          "end": 334.93
        },
        {
          "word": "one",
          "start": 334.93,
          "end": 335.11
        },
        {
          "word": "from",
          "start": 335.11,
          "end": 335.34
        },
        {
          "word": "a",
          "start": 335.34,
          "end": 335.46
        },
        {
          "word": "computer",
          "start": 335.46,
          "end": 335.92
        },
        {
          "word": "company?",
          "start": 335.92,
          "end": 336.36
        },
        {
          "word": "But",
          "start": 336.36,
          "end": 336.64
        },
        {
          "word": "we",
          "start": 336.64,
          "end": 336.83
        },
        {
          "word": "do",
          "start": 336.83,
          "end": 337.02
        },
        {
          "word": "it",
          "start": 337.02,
          "end": 337.2
        },
        {
          "word": "every",
          "start": 337.2,
          "end": 337.68
        },
        {
          "word": "day.",
          "start": 337.68,
          "end": 337.9
        }
      ]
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
      "wordTimings": [
        {
          "word": "People",
          "start": 338.02,
          "end": 338.36
        },
        {
          "word": "don't",
          "start": 338.36,
          "end": 338.67
        },
        {
          "word": "buy",
          "start": 338.67,
          "end": 338.85
        },
        {
          "word": "what",
          "start": 338.85,
          "end": 339.1
        },
        {
          "word": "you",
          "start": 339.1,
          "end": 339.29
        },
        {
          "word": "do;",
          "start": 339.29,
          "end": 339.41
        },
        {
          "word": "they",
          "start": 339.41,
          "end": 339.66
        },
        {
          "word": "buy",
          "start": 339.66,
          "end": 339.84
        },
        {
          "word": "why",
          "start": 339.84,
          "end": 340.03
        },
        {
          "word": "you",
          "start": 340.03,
          "end": 340.21
        },
        {
          "word": "do",
          "start": 340.21,
          "end": 340.33
        },
        {
          "word": "it.",
          "start": 340.33,
          "end": 340.4
        }
      ]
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
      "wordTimings": [
        {
          "word": "The",
          "start": 340.52,
          "end": 340.79
        },
        {
          "word": "goal",
          "start": 340.79,
          "end": 341.18
        },
        {
          "word": "is",
          "start": 341.18,
          "end": 341.38
        },
        {
          "word": "not",
          "start": 341.38,
          "end": 341.68
        },
        {
          "word": "to",
          "start": 341.68,
          "end": 341.87
        },
        {
          "word": "do",
          "start": 341.87,
          "end": 342.07
        },
        {
          "word": "business",
          "start": 342.07,
          "end": 342.86
        },
        {
          "word": "with",
          "start": 342.86,
          "end": 343.26
        },
        {
          "word": "everybody",
          "start": 343.26,
          "end": 344.15
        },
        {
          "word": "who",
          "start": 344.15,
          "end": 344.44
        },
        {
          "word": "needs",
          "start": 344.44,
          "end": 344.94
        },
        {
          "word": "what",
          "start": 344.94,
          "end": 345.33
        },
        {
          "word": "you",
          "start": 345.33,
          "end": 345.63
        },
        {
          "word": "have.",
          "start": 345.63,
          "end": 345.96
        }
      ]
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
      "wordTimings": [
        {
          "word": "The",
          "start": 346.08,
          "end": 346.28
        },
        {
          "word": "goal",
          "start": 346.28,
          "end": 346.57
        },
        {
          "word": "is",
          "start": 346.57,
          "end": 346.72
        },
        {
          "word": "to",
          "start": 346.72,
          "end": 346.86
        },
        {
          "word": "do",
          "start": 346.86,
          "end": 347.01
        },
        {
          "word": "business",
          "start": 347.01,
          "end": 347.6
        },
        {
          "word": "with",
          "start": 347.6,
          "end": 347.89
        },
        {
          "word": "people",
          "start": 347.89,
          "end": 348.33
        },
        {
          "word": "who",
          "start": 348.33,
          "end": 348.55
        },
        {
          "word": "believe",
          "start": 348.55,
          "end": 349.06
        },
        {
          "word": "what",
          "start": 349.06,
          "end": 349.36
        },
        {
          "word": "you",
          "start": 349.36,
          "end": 349.58
        },
        {
          "word": "believe.",
          "start": 349.58,
          "end": 350
        }
      ]
    },
    {
      "orderIndex": 73,
      "startTime": 351.26,
      "endTime": 355.17,
      "text": "Here's the best part: None of what I'm telling you is my opinion.",
      "translationVi": "Điểm tuyệt vời nhất là đây: Không có điều nào tôi nói với bạn là ý kiến cá nhân của tôi.",
      "ipaUs": "/hɪrz ðə bɛst pɑrt: nʌn əv wʌt aɪm ˈtɛlɪŋ ju ɪz maɪ əˈpɪnjən/",
      "properNouns": [],
      "keywords": [
        "best part",
        "opinion"
      ],
      "explanationAi": "Cấu trúc 'None of what...' dùng để nhấn mạnh rằng không có phần nào trong số những điều đã nói là chủ quan.",
      "tokenCount": 13,
      "wordTimings": [
        {
          "word": "Here's",
          "start": 351.26,
          "end": 351.633
        },
        {
          "word": "the",
          "start": 351.633,
          "end": 351.857
        },
        {
          "word": "best",
          "start": 351.857,
          "end": 352.155
        },
        {
          "word": "part:",
          "start": 352.155,
          "end": 352.543
        },
        {
          "word": "None",
          "start": 352.543,
          "end": 352.842
        },
        {
          "word": "of",
          "start": 352.842,
          "end": 352.991
        },
        {
          "word": "what",
          "start": 352.991,
          "end": 353.29
        },
        {
          "word": "I'm",
          "start": 353.29,
          "end": 353.439
        },
        {
          "word": "telling",
          "start": 353.439,
          "end": 353.961
        },
        {
          "word": "you",
          "start": 353.961,
          "end": 354.185
        },
        {
          "word": "is",
          "start": 354.185,
          "end": 354.334
        },
        {
          "word": "my",
          "start": 354.334,
          "end": 354.484
        },
        {
          "word": "opinion.",
          "start": 354.484,
          "end": 355.17
        }
      ]
    },
    {
      "orderIndex": 74,
      "startTime": 355.26,
      "endTime": 358.17,
      "text": "It's all grounded in the tenets of biology.",
      "translationVi": "Tất cả đều dựa trên các nguyên lý của sinh học.",
      "ipaUs": "/ɪts ɔl ˈɡraʊndɪd ɪn ðə ˈtɛnəts əv baɪˈɑlədʒi/",
      "properNouns": [],
      "keywords": [
        "grounded in",
        "tenets",
        "biology"
      ],
      "explanationAi": "Cụm từ 'grounded in' có nghĩa là có căn cứ hoặc dựa trên nền tảng vững chắc nào đó.",
      "tokenCount": 8,
      "wordTimings": [
        {
          "word": "It's",
          "start": 355.26,
          "end": 355.501
        },
        {
          "word": "all",
          "start": 355.501,
          "end": 355.742
        },
        {
          "word": "grounded",
          "start": 355.742,
          "end": 356.385
        },
        {
          "word": "in",
          "start": 356.385,
          "end": 356.546
        },
        {
          "word": "the",
          "start": 356.546,
          "end": 356.787
        },
        {
          "word": "tenets",
          "start": 356.787,
          "end": 357.27
        },
        {
          "word": "of",
          "start": 357.27,
          "end": 357.43
        },
        {
          "word": "biology.",
          "start": 357.43,
          "end": 358.17
        }
      ]
    },
    {
      "orderIndex": 75,
      "startTime": 358.26,
      "endTime": 360.17,
      "text": "Not psychology, biology.",
      "translationVi": "Không phải tâm lý học, mà là sinh học.",
      "ipaUs": "/nɑt saɪˈkɑlədʒi, baɪˈɑlədʒi/",
      "properNouns": [],
      "keywords": [
        "psychology",
        "biology"
      ],
      "explanationAi": "Cách nói ngắt quãng tạo hiệu ứng nhấn mạnh sự đối lập giữa hai lĩnh vực.",
      "tokenCount": 3,
      "wordTimings": [
        {
          "word": "Not",
          "start": 358.26,
          "end": 358.505
        },
        {
          "word": "psychology,",
          "start": 358.505,
          "end": 359.419
        },
        {
          "word": "biology.",
          "start": 359.419,
          "end": 360.17
        }
      ]
    },
    {
      "orderIndex": 76,
      "startTime": 360.26,
      "endTime": 362.93,
      "text": "If you look at a cross-section of the human brain,",
      "translationVi": "Nếu bạn nhìn vào một mặt cắt của bộ não con người,",
      "ipaUs": "/ɪf ju lʊk æt ə ˈkrɑsˌsɛkʃən əv ðə ˈhyumən breɪn/",
      "properNouns": [],
      "keywords": [
        "cross-section",
        "human brain"
      ],
      "explanationAi": "'Cross-section' có nghĩa là mặt cắt ngang, thường dùng trong y học và giải phẫu.",
      "tokenCount": 10,
      "wordTimings": [
        {
          "word": "If",
          "start": 360.26,
          "end": 360.392
        },
        {
          "word": "you",
          "start": 360.392,
          "end": 360.59
        },
        {
          "word": "look",
          "start": 360.59,
          "end": 360.855
        },
        {
          "word": "at",
          "start": 360.855,
          "end": 360.987
        },
        {
          "word": "a",
          "start": 360.987,
          "end": 361.066
        },
        {
          "word": "cross-section",
          "start": 361.066,
          "end": 361.859
        },
        {
          "word": "of",
          "start": 361.859,
          "end": 361.992
        },
        {
          "word": "the",
          "start": 361.992,
          "end": 362.19
        },
        {
          "word": "human",
          "start": 362.19,
          "end": 362.52
        },
        {
          "word": "brain,",
          "start": 362.52,
          "end": 362.93
        }
      ]
    },
    {
      "orderIndex": 77,
      "startTime": 363.02,
      "endTime": 367.17,
      "text": "from the top down, the human brain is actually broken into three major components",
      "translationVi": "từ trên xuống dưới, bộ não con người thực sự được chia thành ba thành phần chính",
      "ipaUs": "/frʌm ðə tɑp daʊn, ðə ˈhyumən breɪn ɪz ˈækʧuəli ˈbroʊkən ˈɪntu θri ˈmeɪdʒər kəmˈpoʊnənts/",
      "properNouns": [],
      "keywords": [
        "top down",
        "major components"
      ],
      "explanationAi": "Cụm 'broken into' tương tự như 'divided into', có nghĩa là được chia thành.",
      "tokenCount": 14,
      "wordTimings": [
        {
          "word": "from",
          "start": 363.02,
          "end": 363.263
        },
        {
          "word": "the",
          "start": 363.263,
          "end": 363.446
        },
        {
          "word": "top",
          "start": 363.446,
          "end": 363.629
        },
        {
          "word": "down,",
          "start": 363.629,
          "end": 363.945
        },
        {
          "word": "the",
          "start": 363.945,
          "end": 364.127
        },
        {
          "word": "human",
          "start": 364.127,
          "end": 364.432
        },
        {
          "word": "brain",
          "start": 364.432,
          "end": 364.736
        },
        {
          "word": "is",
          "start": 364.736,
          "end": 364.858
        },
        {
          "word": "actually",
          "start": 364.858,
          "end": 365.344
        },
        {
          "word": "broken",
          "start": 365.344,
          "end": 365.71
        },
        {
          "word": "into",
          "start": 365.71,
          "end": 365.953
        },
        {
          "word": "three",
          "start": 365.953,
          "end": 366.257
        },
        {
          "word": "major",
          "start": 366.257,
          "end": 366.561
        },
        {
          "word": "components",
          "start": 366.561,
          "end": 367.17
        }
      ]
    },
    {
      "orderIndex": 78,
      "startTime": 367.26,
      "endTime": 370.17,
      "text": "that correlate perfectly with the golden circle.",
      "translationVi": "khớp một cách hoàn hảo với vòng tròn vàng.",
      "ipaUs": "/ðæt ˈkɔrəˌleɪt ˈpɜrfɪktli wɪð ðə ˈɡoʊldən ˈsɜrkəl/",
      "properNouns": [
        "golden circle"
      ],
      "keywords": [
        "correlate",
        "golden circle"
      ],
      "explanationAi": "'Correlate with' diễn tả mối quan hệ tương quan hoặc gắn kết chặt chẽ giữa hai yếu tố.",
      "tokenCount": 7,
      "wordTimings": [
        {
          "word": "that",
          "start": 367.26,
          "end": 367.529
        },
        {
          "word": "correlate",
          "start": 367.529,
          "end": 368.136
        },
        {
          "word": "perfectly",
          "start": 368.136,
          "end": 368.742
        },
        {
          "word": "with",
          "start": 368.742,
          "end": 369.011
        },
        {
          "word": "the",
          "start": 369.011,
          "end": 369.213
        },
        {
          "word": "golden",
          "start": 369.213,
          "end": 369.618
        },
        {
          "word": "circle.",
          "start": 369.618,
          "end": 370.17
        }
      ]
    },
    {
      "orderIndex": 79,
      "startTime": 370.26,
      "endTime": 377.17,
      "text": "Our newest brain, our Homo sapien brain, our neocortex, corresponds with the \"what\" level.",
      "translationVi": "Bộ não mới nhất của chúng ta, bộ não người Homo sapien, vùng tân vỏ não của chúng ta, tương ứng với cấp độ 'cái gì'.",
      "ipaUs": "/aʊər ˈnuɪst breɪn, aʊər ˈhoʊmoʊ ˈseɪpiən breɪn, aʊər ˈniəʊˌkɔrtɛks, ˌkɔrəˈspɑndz wɪð ðə wʌt ˈlɛvəl/",
      "properNouns": [
        "Homo sapien"
      ],
      "keywords": [
        "neocortex",
        "corresponds"
      ],
      "explanationAi": "'Neocortex' là vùng tân vỏ não, phần phát triển tiến hóa muộn nhất ở con người.",
      "tokenCount": 14,
      "wordTimings": [
        {
          "word": "Our",
          "start": 370.26,
          "end": 370.53
        },
        {
          "word": "newest",
          "start": 370.53,
          "end": 371.07
        },
        {
          "word": "brain,",
          "start": 371.07,
          "end": 371.628
        },
        {
          "word": "our",
          "start": 371.628,
          "end": 371.898
        },
        {
          "word": "Homo",
          "start": 371.898,
          "end": 372.257
        },
        {
          "word": "sapien",
          "start": 372.257,
          "end": 372.797
        },
        {
          "word": "brain,",
          "start": 372.797,
          "end": 373.355
        },
        {
          "word": "our",
          "start": 373.355,
          "end": 373.625
        },
        {
          "word": "neocortex,",
          "start": 373.625,
          "end": 374.543
        },
        {
          "word": "corresponds",
          "start": 374.543,
          "end": 375.532
        },
        {
          "word": "with",
          "start": 375.532,
          "end": 375.892
        },
        {
          "word": "the",
          "start": 375.892,
          "end": 376.162
        },
        {
          "word": "\"what\"",
          "start": 376.162,
          "end": 376.522
        },
        {
          "word": "level.",
          "start": 376.522,
          "end": 377.17
        }
      ]
    },
    {
      "orderIndex": 80,
      "startTime": 377.26,
      "endTime": 383.17,
      "text": "The neocortex is responsible for all of our rational and analytical thought and language.",
      "translationVi": "Tân vỏ não chịu trách nhiệm cho tất cả suy nghĩ và ngôn ngữ mang tính lý trí và phân tích của chúng ta.",
      "ipaUs": "/ðə ˈniəʊˌkɔrtɛks ɪz rɪˈspɑnsəbəl fɔr ɔl əv aʊər ˈræʃənəl ənd ˌænəˈlɪtɪkəl θɔt ənd ˈlæŋɡwɪdʒ/",
      "properNouns": [],
      "keywords": [
        "rational",
        "analytical",
        "language"
      ],
      "explanationAi": "Cấu trúc 'be responsible for' rất phổ biến để diễn đạt chức năng hoặc trách nhiệm của một bộ phận/cá nhân.",
      "tokenCount": 14,
      "wordTimings": [
        {
          "word": "The",
          "start": 377.26,
          "end": 377.49
        },
        {
          "word": "neocortex",
          "start": 377.49,
          "end": 378.179
        },
        {
          "word": "is",
          "start": 378.179,
          "end": 378.332
        },
        {
          "word": "responsible",
          "start": 378.332,
          "end": 379.174
        },
        {
          "word": "for",
          "start": 379.174,
          "end": 379.404
        },
        {
          "word": "all",
          "start": 379.404,
          "end": 379.633
        },
        {
          "word": "of",
          "start": 379.633,
          "end": 379.786
        },
        {
          "word": "our",
          "start": 379.786,
          "end": 380.016
        },
        {
          "word": "rational",
          "start": 380.016,
          "end": 380.628
        },
        {
          "word": "and",
          "start": 380.628,
          "end": 380.858
        },
        {
          "word": "analytical",
          "start": 380.858,
          "end": 381.624
        },
        {
          "word": "thought",
          "start": 381.624,
          "end": 382.159
        },
        {
          "word": "and",
          "start": 382.159,
          "end": 382.389
        },
        {
          "word": "language.",
          "start": 382.389,
          "end": 383.17
        }
      ]
    },
    {
      "orderIndex": 81,
      "startTime": 383.26,
      "endTime": 386.17,
      "text": "The middle two sections make up our limbic brains,",
      "translationVi": "Hai phần ở giữa cấu thành nên bộ não viền của chúng ta,",
      "ipaUs": "/ðə ˈmɪdəl tu ˈsɛkʃənz meɪk ʌp aʊər ˈlɪmbɪk breɪnz/",
      "properNouns": [],
      "keywords": [
        "middle two sections",
        "limbic brains"
      ],
      "explanationAi": "'Make up' ở đây có nghĩa là cấu thành nên hoặc tạo thành một tổng thể.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "The",
          "start": 383.26,
          "end": 383.467
        },
        {
          "word": "middle",
          "start": 383.467,
          "end": 383.881
        },
        {
          "word": "two",
          "start": 383.881,
          "end": 384.087
        },
        {
          "word": "sections",
          "start": 384.087,
          "end": 384.639
        },
        {
          "word": "make",
          "start": 384.639,
          "end": 384.915
        },
        {
          "word": "up",
          "start": 384.915,
          "end": 385.053
        },
        {
          "word": "our",
          "start": 385.053,
          "end": 385.26
        },
        {
          "word": "limbic",
          "start": 385.26,
          "end": 385.674
        },
        {
          "word": "brains,",
          "start": 385.674,
          "end": 386.17
        }
      ]
    },
    {
      "orderIndex": 82,
      "startTime": 386.26,
      "endTime": 392.17,
      "text": "and our limbic brains are responsible for all of our feelings, like trust and loyalty.",
      "translationVi": "và bộ não viền của chúng ta chịu trách nhiệm cho tất cả cảm xúc, như lòng tin và sự trung thành.",
      "ipaUs": "/ænd aʊər ˈlɪmbɪk breɪnz ɑr rɪˈspɑnsəbəl fɔr ɔl əv aʊər ˈfilɪŋz, laɪk trʌst ənd ˈlɔɪəlti/",
      "properNouns": [],
      "keywords": [
        "feelings",
        "trust",
        "loyalty"
      ],
      "explanationAi": "Limbic brain (não viền) là trung tâm kiểm soát cảm xúc, khác biệt với tư duy lý trí ở neocortex.",
      "tokenCount": 15,
      "wordTimings": [
        {
          "word": "and",
          "start": 386.26,
          "end": 386.502
        },
        {
          "word": "our",
          "start": 386.502,
          "end": 386.743
        },
        {
          "word": "limbic",
          "start": 386.743,
          "end": 387.226
        },
        {
          "word": "brains",
          "start": 387.226,
          "end": 387.709
        },
        {
          "word": "are",
          "start": 387.709,
          "end": 387.951
        },
        {
          "word": "responsible",
          "start": 387.951,
          "end": 388.837
        },
        {
          "word": "for",
          "start": 388.837,
          "end": 389.078
        },
        {
          "word": "all",
          "start": 389.078,
          "end": 389.32
        },
        {
          "word": "of",
          "start": 389.32,
          "end": 389.481
        },
        {
          "word": "our",
          "start": 389.481,
          "end": 389.722
        },
        {
          "word": "feelings,",
          "start": 389.722,
          "end": 390.463
        },
        {
          "word": "like",
          "start": 390.463,
          "end": 390.785
        },
        {
          "word": "trust",
          "start": 390.785,
          "end": 391.188
        },
        {
          "word": "and",
          "start": 391.188,
          "end": 391.429
        },
        {
          "word": "loyalty.",
          "start": 391.429,
          "end": 392.17
        }
      ]
    },
    {
      "orderIndex": 83,
      "startTime": 392.26,
      "endTime": 399.17,
      "text": "It's also responsible for all human behavior, all decision-making, and it has no capacity for language.",
      "translationVi": "Nó cũng chịu trách nhiệm cho mọi hành vi của con người, mọi quá trình ra quyết định, và nó không có khả năng sử dụng ngôn ngữ.",
      "ipaUs": "/ɪts ˈɔlsoʊ rɪˈspɑnsəbəl fɔr ɔl ˈhyumən bɪˈheɪvjər, ɔl dɪˈsɪʒənˌmeɪkɪŋ, ənd ɪt hæz noʊ kəˈpæsəti fɔr ˈlæŋɡwɪdʒ/",
      "properNouns": [],
      "keywords": [
        "human behavior",
        "decision-making",
        "capacity"
      ],
      "explanationAi": "Cụm 'no capacity for' chỉ sự thiếu khả năng hoặc không có năng lực thực hiện việc gì đó.",
      "tokenCount": 16,
      "wordTimings": [
        {
          "word": "It's",
          "start": 392.26,
          "end": 392.497
        },
        {
          "word": "also",
          "start": 392.497,
          "end": 392.812
        },
        {
          "word": "responsible",
          "start": 392.812,
          "end": 393.68
        },
        {
          "word": "for",
          "start": 393.68,
          "end": 393.917
        },
        {
          "word": "all",
          "start": 393.917,
          "end": 394.153
        },
        {
          "word": "human",
          "start": 394.153,
          "end": 394.548
        },
        {
          "word": "behavior,",
          "start": 394.548,
          "end": 395.273
        },
        {
          "word": "all",
          "start": 395.273,
          "end": 395.51
        },
        {
          "word": "decision-making,",
          "start": 395.51,
          "end": 396.709
        },
        {
          "word": "and",
          "start": 396.709,
          "end": 396.946
        },
        {
          "word": "it",
          "start": 396.946,
          "end": 397.103
        },
        {
          "word": "has",
          "start": 397.103,
          "end": 397.34
        },
        {
          "word": "no",
          "start": 397.34,
          "end": 397.498
        },
        {
          "word": "capacity",
          "start": 397.498,
          "end": 398.129
        },
        {
          "word": "for",
          "start": 398.129,
          "end": 398.365
        },
        {
          "word": "language.",
          "start": 398.365,
          "end": 399.17
        }
      ]
    },
    {
      "orderIndex": 84,
      "startTime": 399.26,
      "endTime": 405.33,
      "text": "In other words, when we communicate from the outside in, yes, people can understand vast amounts of complicated information",
      "translationVi": "Nói cách khác, khi chúng ta giao tiếp từ ngoài vào trong, vâng, mọi người có thể hiểu lượng lớn thông tin phức tạp",
      "ipaUs": "/ɪn ˈʌðər wɜrdz, wɛn wi kəˈmyunɪˌkeɪt frʌm ði ˈaʊtsaɪd ɪn, jɛs, ˈpipəl kən ˌʌndərˈstænd væst əmaʊnts əv ˈkɑmpləˌkeɪtɪd ˌɪnfərˈmeɪʃən/",
      "properNouns": [],
      "keywords": [
        "in other words",
        "outside in",
        "complicated information"
      ],
      "explanationAi": "Cụm 'from the outside in' mô tả phương thức truyền đạt đi từ bề nổi (what) vào sâu bên trong.",
      "tokenCount": 19,
      "wordTimings": [
        {
          "word": "In",
          "start": 399.26,
          "end": 399.375
        },
        {
          "word": "other",
          "start": 399.375,
          "end": 399.662
        },
        {
          "word": "words,",
          "start": 399.662,
          "end": 400.019
        },
        {
          "word": "when",
          "start": 400.019,
          "end": 400.249
        },
        {
          "word": "we",
          "start": 400.249,
          "end": 400.364
        },
        {
          "word": "communicate",
          "start": 400.364,
          "end": 400.996
        },
        {
          "word": "from",
          "start": 400.996,
          "end": 401.226
        },
        {
          "word": "the",
          "start": 401.226,
          "end": 401.398
        },
        {
          "word": "outside",
          "start": 401.398,
          "end": 401.801
        },
        {
          "word": "in,",
          "start": 401.801,
          "end": 401.985
        },
        {
          "word": "yes,",
          "start": 401.985,
          "end": 402.226
        },
        {
          "word": "people",
          "start": 402.226,
          "end": 402.571
        },
        {
          "word": "can",
          "start": 402.571,
          "end": 402.743
        },
        {
          "word": "understand",
          "start": 402.743,
          "end": 403.318
        },
        {
          "word": "vast",
          "start": 403.318,
          "end": 403.548
        },
        {
          "word": "amounts",
          "start": 403.548,
          "end": 403.95
        },
        {
          "word": "of",
          "start": 403.95,
          "end": 404.065
        },
        {
          "word": "complicated",
          "start": 404.065,
          "end": 404.698
        },
        {
          "word": "information",
          "start": 404.698,
          "end": 405.33
        }
      ]
    },
    {
      "orderIndex": 85,
      "startTime": 405.42,
      "endTime": 408.17,
      "text": "like features and benefits and facts and figures.",
      "translationVi": "như các tính năng, lợi ích, sự thật và số liệu.",
      "ipaUs": "/laɪk ˈfiʧərz ənd ˈbɛnəfɪts ənd fækts ənd ˈfɪɡjərz/",
      "properNouns": [],
      "keywords": [
        "features and benefits",
        "facts and figures"
      ],
      "explanationAi": "'Facts and figures' là một thành ngữ phổ biến chỉ dữ liệu thực tế, số liệu cụ thể.",
      "tokenCount": 8,
      "wordTimings": [
        {
          "word": "like",
          "start": 405.42,
          "end": 405.675
        },
        {
          "word": "features",
          "start": 405.675,
          "end": 406.184
        },
        {
          "word": "and",
          "start": 406.184,
          "end": 406.375
        },
        {
          "word": "benefits",
          "start": 406.375,
          "end": 406.884
        },
        {
          "word": "and",
          "start": 406.884,
          "end": 407.075
        },
        {
          "word": "facts",
          "start": 407.075,
          "end": 407.393
        },
        {
          "word": "and",
          "start": 407.393,
          "end": 407.584
        },
        {
          "word": "figures.",
          "start": 407.584,
          "end": 408.17
        }
      ]
    },
    {
      "orderIndex": 86,
      "startTime": 408.26,
      "endTime": 410.17,
      "text": "It just doesn't drive behavior.",
      "translationVi": "Nó đơn giản là không thúc đẩy hành vi.",
      "ipaUs": "/ɪt ʤʌst ˈdʌzənt draɪv bɪˈheɪvjər/",
      "properNouns": [],
      "keywords": [
        "drive behavior"
      ],
      "explanationAi": "Động từ 'drive' ở đây mang nghĩa là thúc đẩy, điều khiển hoặc tạo động lực hành động.",
      "tokenCount": 5,
      "wordTimings": [
        {
          "word": "It",
          "start": 408.26,
          "end": 408.4
        },
        {
          "word": "just",
          "start": 408.4,
          "end": 408.681
        },
        {
          "word": "doesn't",
          "start": 408.681,
          "end": 409.103
        },
        {
          "word": "drive",
          "start": 409.103,
          "end": 409.454
        },
        {
          "word": "behavior.",
          "start": 409.454,
          "end": 410.17
        }
      ]
    },
    {
      "orderIndex": 87,
      "startTime": 410.26,
      "endTime": 412.3,
      "text": "When we can communicate from the inside out,",
      "translationVi": "Khi chúng ta có thể giao tiếp từ trong ra ngoài,",
      "ipaUs": "/wɛn wi kən kəˈmyunɪˌkeɪt frʌm ði ˈɪnsaɪd aʊt/",
      "properNouns": [],
      "keywords": [
        "inside out"
      ],
      "explanationAi": "'From the inside out' (từ trong ra ngoài) là cốt lõi của Golden Circle - bắt đầu từ niềm tin (Why).",
      "tokenCount": 8,
      "wordTimings": [
        {
          "word": "When",
          "start": 410.26,
          "end": 410.479
        },
        {
          "word": "we",
          "start": 410.479,
          "end": 410.589
        },
        {
          "word": "can",
          "start": 410.589,
          "end": 410.754
        },
        {
          "word": "communicate",
          "start": 410.754,
          "end": 411.357
        },
        {
          "word": "from",
          "start": 411.357,
          "end": 411.576
        },
        {
          "word": "the",
          "start": 411.576,
          "end": 411.741
        },
        {
          "word": "inside",
          "start": 411.741,
          "end": 412.07
        },
        {
          "word": "out,",
          "start": 412.07,
          "end": 412.3
        }
      ]
    },
    {
      "orderIndex": 88,
      "startTime": 412.39,
      "endTime": 416.17,
      "text": "we're talking directly to the part of the brain that controls behavior,",
      "translationVi": "chúng ta đang nói chuyện trực tiếp với phần của bộ não kiểm soát hành vi,",
      "ipaUs": "/wɪr ˈtɔkɪŋ dəˈrɛktli tu ðə pɑrt əv ðə breɪn ðæt kənˈtroʊlz bɪˈheɪvjər/",
      "properNouns": [],
      "keywords": [
        "talking directly",
        "controls behavior"
      ],
      "explanationAi": "Mệnh đề quan hệ 'that controls behavior' bổ nghĩa cho 'the part of the brain'.",
      "tokenCount": 12,
      "wordTimings": [
        {
          "word": "we're",
          "start": 412.39,
          "end": 412.645
        },
        {
          "word": "talking",
          "start": 412.645,
          "end": 413.092
        },
        {
          "word": "directly",
          "start": 413.092,
          "end": 413.603
        },
        {
          "word": "to",
          "start": 413.603,
          "end": 413.731
        },
        {
          "word": "the",
          "start": 413.731,
          "end": 413.922
        },
        {
          "word": "part",
          "start": 413.922,
          "end": 414.178
        },
        {
          "word": "of",
          "start": 414.178,
          "end": 414.306
        },
        {
          "word": "the",
          "start": 414.306,
          "end": 414.497
        },
        {
          "word": "brain",
          "start": 414.497,
          "end": 414.816
        },
        {
          "word": "that",
          "start": 414.816,
          "end": 415.072
        },
        {
          "word": "controls",
          "start": 415.072,
          "end": 415.583
        },
        {
          "word": "behavior,",
          "start": 415.583,
          "end": 416.17
        }
      ]
    },
    {
      "orderIndex": 89,
      "startTime": 416.26,
      "endTime": 420.17,
      "text": "and then we allow people to rationalize it with the tangible things we say and do.",
      "translationVi": "và sau đó chúng ta cho phép mọi người hợp thức hóa nó bằng những điều hữu hình mà chúng ta nói và làm.",
      "ipaUs": "/ænd ðɛn wi əˈlaʊ ˈpipəl tu ˈræʃənəˌlaɪz ɪt wɪð ðə ˈtændʒəbəl θɪŋz wi seɪ ənd du/",
      "properNouns": [],
      "keywords": [
        "rationalize",
        "tangible things"
      ],
      "explanationAi": "'Rationalize' có nghĩa là tìm cách giải thích hợp lý/hợp thức hóa; 'tangible' nghĩa là hữu hình, sờ thấy được.",
      "tokenCount": 16,
      "wordTimings": [
        {
          "word": "and",
          "start": 416.26,
          "end": 416.432
        },
        {
          "word": "then",
          "start": 416.432,
          "end": 416.661
        },
        {
          "word": "we",
          "start": 416.661,
          "end": 416.776
        },
        {
          "word": "allow",
          "start": 416.776,
          "end": 417.063
        },
        {
          "word": "people",
          "start": 417.063,
          "end": 417.407
        },
        {
          "word": "to",
          "start": 417.407,
          "end": 417.521
        },
        {
          "word": "rationalize",
          "start": 417.521,
          "end": 418.152
        },
        {
          "word": "it",
          "start": 418.152,
          "end": 418.267
        },
        {
          "word": "with",
          "start": 418.267,
          "end": 418.496
        },
        {
          "word": "the",
          "start": 418.496,
          "end": 418.668
        },
        {
          "word": "tangible",
          "start": 418.668,
          "end": 419.127
        },
        {
          "word": "things",
          "start": 419.127,
          "end": 419.471
        },
        {
          "word": "we",
          "start": 419.471,
          "end": 419.585
        },
        {
          "word": "say",
          "start": 419.585,
          "end": 419.757
        },
        {
          "word": "and",
          "start": 419.757,
          "end": 419.929
        },
        {
          "word": "do.",
          "start": 419.929,
          "end": 420.17
        }
      ]
    },
    {
      "orderIndex": 90,
      "startTime": 420.26,
      "endTime": 422.73,
      "text": "This is where gut decisions come from.",
      "translationVi": "Đây là nơi xuất phát của các quyết định bằng trực giác.",
      "ipaUs": "/ðɪs ɪz wɛr ɡʌt dɪˈsɪʒənz kʌm frʌm/",
      "properNouns": [],
      "keywords": [
        "gut decisions",
        "come from"
      ],
      "explanationAi": "'Gut decisions' (hoặc gut feelings) chỉ những quyết định dựa trên trực giác, cảm nhận bản năng thay vì phân tích logic.",
      "tokenCount": 7,
      "wordTimings": [
        {
          "word": "This",
          "start": 420.26,
          "end": 420.558
        },
        {
          "word": "is",
          "start": 420.558,
          "end": 420.706
        },
        {
          "word": "where",
          "start": 420.706,
          "end": 421.078
        },
        {
          "word": "gut",
          "start": 421.078,
          "end": 421.302
        },
        {
          "word": "decisions",
          "start": 421.302,
          "end": 421.971
        },
        {
          "word": "come",
          "start": 421.971,
          "end": 422.269
        },
        {
          "word": "from.",
          "start": 422.269,
          "end": 422.73
        }
      ]
    },
    {
      "orderIndex": 91,
      "startTime": 422.82,
      "endTime": 426.17,
      "text": "Sometimes you can give somebody all the facts and figures,",
      "translationVi": "Đôi khi bạn có thể đưa cho ai đó tất cả các dữ kiện và con số,",
      "ipaUs": "/ˈsʌmˌtaɪmz ju kən gɪv ˈsʌmˌbɑdi ɔl ðə fækts ænd ˈfɪgjərz/",
      "properNouns": [],
      "keywords": [
        "facts and figures"
      ],
      "explanationAi": "Cụm từ 'facts and figures' dùng để chỉ các dữ liệu, số liệu cụ thể và thực tế.",
      "tokenCount": 10,
      "wordTimings": [
        {
          "word": "Sometimes",
          "start": 422.82,
          "end": 423.433
        },
        {
          "word": "you",
          "start": 423.433,
          "end": 423.637
        },
        {
          "word": "can",
          "start": 423.637,
          "end": 423.841
        },
        {
          "word": "give",
          "start": 423.841,
          "end": 424.114
        },
        {
          "word": "somebody",
          "start": 424.114,
          "end": 424.658
        },
        {
          "word": "all",
          "start": 424.658,
          "end": 424.863
        },
        {
          "word": "the",
          "start": 424.863,
          "end": 425.067
        },
        {
          "word": "facts",
          "start": 425.067,
          "end": 425.407
        },
        {
          "word": "and",
          "start": 425.407,
          "end": 425.612
        },
        {
          "word": "figures,",
          "start": 425.612,
          "end": 426.17
        }
      ]
    },
    {
      "orderIndex": 92,
      "startTime": 426.26,
      "endTime": 428.9,
      "text": "and they say, \"I know what all the facts and details say,",
      "translationVi": "và họ nói, \"Tôi biết tất cả các dữ kiện và chi tiết nói gì,",
      "ipaUs": "/ænd ðeɪ seɪ, aɪ noʊ wʌt ɔl ðə fækts ænd ˈditeɪlz seɪ/",
      "properNouns": [],
      "keywords": [
        "facts and details"
      ],
      "explanationAi": "Cấu trúc trực tiếp trong ngoặc kép thể hiện lời nói của người khác khi họ đã nắm được thông tin.",
      "tokenCount": 12,
      "wordTimings": [
        {
          "word": "and",
          "start": 426.26,
          "end": 426.434
        },
        {
          "word": "they",
          "start": 426.434,
          "end": 426.665
        },
        {
          "word": "say,",
          "start": 426.665,
          "end": 426.908
        },
        {
          "word": "\"I",
          "start": 426.908,
          "end": 426.978
        },
        {
          "word": "know",
          "start": 426.978,
          "end": 427.209
        },
        {
          "word": "what",
          "start": 427.209,
          "end": 427.441
        },
        {
          "word": "all",
          "start": 427.441,
          "end": 427.615
        },
        {
          "word": "the",
          "start": 427.615,
          "end": 427.788
        },
        {
          "word": "facts",
          "start": 427.788,
          "end": 428.078
        },
        {
          "word": "and",
          "start": 428.078,
          "end": 428.252
        },
        {
          "word": "details",
          "start": 428.252,
          "end": 428.657
        },
        {
          "word": "say,",
          "start": 428.657,
          "end": 428.9
        }
      ]
    },
    {
      "orderIndex": 93,
      "startTime": 428.99,
      "endTime": 430.47,
      "text": "but it just doesn't feel right.\"",
      "translationVi": "nhưng cảm giác nó vẫn không đúng.\"",
      "ipaUs": "/bʌt ɪt ʤʌst ˈdʌzənt fil raɪt/",
      "properNouns": [],
      "keywords": [
        "feel right"
      ],
      "explanationAi": "Cụm từ 'feel right' diễn tả trực giác hoặc cảm giác bên trong về một sự việc.",
      "tokenCount": 6,
      "wordTimings": [
        {
          "word": "but",
          "start": 428.99,
          "end": 429.175
        },
        {
          "word": "it",
          "start": 429.175,
          "end": 429.298
        },
        {
          "word": "just",
          "start": 429.298,
          "end": 429.545
        },
        {
          "word": "doesn't",
          "start": 429.545,
          "end": 429.915
        },
        {
          "word": "feel",
          "start": 429.915,
          "end": 430.162
        },
        {
          "word": "right.\"",
          "start": 430.162,
          "end": 430.47
        }
      ]
    },
    {
      "orderIndex": 94,
      "startTime": 430.56,
      "endTime": 433.03,
      "text": "Why would we use that verb, it doesn't \"feel\" right?",
      "translationVi": "Tại sao chúng ta lại dùng động từ đó, nó \"cảm thấy\" không đúng sao?",
      "ipaUs": "/waɪ wʊd wi yuz ðæt vɜrb, ɪt ˈdʌzənt fil raɪt/",
      "properNouns": [],
      "keywords": [
        "verb",
        "feel right"
      ],
      "explanationAi": "Tác giả đặt câu hỏi tu từ để nhấn mạnh việc sử dụng động từ chỉ cảm xúc thay vì lý trí.",
      "tokenCount": 10,
      "wordTimings": [
        {
          "word": "Why",
          "start": 430.56,
          "end": 430.739
        },
        {
          "word": "would",
          "start": 430.739,
          "end": 431.037
        },
        {
          "word": "we",
          "start": 431.037,
          "end": 431.157
        },
        {
          "word": "use",
          "start": 431.157,
          "end": 431.336
        },
        {
          "word": "that",
          "start": 431.336,
          "end": 431.574
        },
        {
          "word": "verb,",
          "start": 431.574,
          "end": 431.884
        },
        {
          "word": "it",
          "start": 431.884,
          "end": 432.004
        },
        {
          "word": "doesn't",
          "start": 432.004,
          "end": 432.362
        },
        {
          "word": "\"feel\"",
          "start": 432.362,
          "end": 432.6
        },
        {
          "word": "right?",
          "start": 432.6,
          "end": 433.03
        }
      ]
    },
    {
      "orderIndex": 95,
      "startTime": 433.12,
      "endTime": 437.17,
      "text": "Because the part of the brain that controls decision-making doesn't control language.",
      "translationVi": "Bởi vì phần não bộ kiểm soát việc ra quyết định lại không kiểm soát ngôn ngữ.",
      "ipaUs": "/bɪˈkəz ðə pârt ʌv ðə breɪn ðæt kənˈtroʊlz dɪˈsɪʒənˌmeɪkɪŋ ˈdʌzənt kənˈtroʊl ˈlæŋgwɪʤ/",
      "properNouns": [],
      "keywords": [
        "decision-making",
        "control language"
      ],
      "explanationAi": "Cụm 'decision-making' là danh từ ghép chỉ quá trình ra quyết định của não bộ.",
      "tokenCount": 12,
      "wordTimings": [
        {
          "word": "Because",
          "start": 433.12,
          "end": 433.507
        },
        {
          "word": "the",
          "start": 433.507,
          "end": 433.673
        },
        {
          "word": "part",
          "start": 433.673,
          "end": 433.895
        },
        {
          "word": "of",
          "start": 433.895,
          "end": 434.005
        },
        {
          "word": "the",
          "start": 434.005,
          "end": 434.171
        },
        {
          "word": "brain",
          "start": 434.171,
          "end": 434.448
        },
        {
          "word": "that",
          "start": 434.448,
          "end": 434.669
        },
        {
          "word": "controls",
          "start": 434.669,
          "end": 435.112
        },
        {
          "word": "decision-making",
          "start": 435.112,
          "end": 435.886
        },
        {
          "word": "doesn't",
          "start": 435.886,
          "end": 436.218
        },
        {
          "word": "control",
          "start": 436.218,
          "end": 436.606
        },
        {
          "word": "language.",
          "start": 436.606,
          "end": 437.17
        }
      ]
    },
    {
      "orderIndex": 96,
      "startTime": 437.26,
      "endTime": 439.43,
      "text": "The best we can muster up is, \"I don't know.",
      "translationVi": "Điều tốt nhất chúng ta có thể thốt lên là, \"Tôi không biết.",
      "ipaUs": "/ðə bɛst wi kən ˈmʌstər ʌp ɪz, aɪ doʊnt noʊ/",
      "properNouns": [],
      "keywords": [
        "muster up"
      ],
      "explanationAi": "Cụm động từ 'muster up' có nghĩa là tập hợp, cố gắng huy động (can đảm, sức lực hoặc lời nói).",
      "tokenCount": 10,
      "wordTimings": [
        {
          "word": "The",
          "start": 437.26,
          "end": 437.448
        },
        {
          "word": "best",
          "start": 437.448,
          "end": 437.699
        },
        {
          "word": "we",
          "start": 437.699,
          "end": 437.824
        },
        {
          "word": "can",
          "start": 437.824,
          "end": 438.013
        },
        {
          "word": "muster",
          "start": 438.013,
          "end": 438.389
        },
        {
          "word": "up",
          "start": 438.389,
          "end": 438.514
        },
        {
          "word": "is,",
          "start": 438.514,
          "end": 438.715
        },
        {
          "word": "\"I",
          "start": 438.715,
          "end": 438.79
        },
        {
          "word": "don't",
          "start": 438.79,
          "end": 439.041
        },
        {
          "word": "know.",
          "start": 439.041,
          "end": 439.43
        }
      ]
    },
    {
      "orderIndex": 97,
      "startTime": 439.52,
      "endTime": 440.73,
      "text": "It just doesn't feel right.\"",
      "translationVi": "Chỉ là cảm thấy nó không đúng.\"",
      "ipaUs": "/ɪt ʤʌst ˈdʌzənt fil raɪt/",
      "properNouns": [],
      "keywords": [
        "feel right"
      ],
      "explanationAi": "Lặp lại cụm từ 'feel right' để nhấn mạnh lý do mang tính bản năng thay vì lý trí.",
      "tokenCount": 5,
      "wordTimings": [
        {
          "word": "It",
          "start": 439.52,
          "end": 439.635
        },
        {
          "word": "just",
          "start": 439.635,
          "end": 439.866
        },
        {
          "word": "doesn't",
          "start": 439.866,
          "end": 440.211
        },
        {
          "word": "feel",
          "start": 440.211,
          "end": 440.442
        },
        {
          "word": "right.\"",
          "start": 440.442,
          "end": 440.73
        }
      ]
    },
    {
      "orderIndex": 98,
      "startTime": 440.82,
      "endTime": 444.17,
      "text": "Or sometimes you say you're leading with your heart or soul.",
      "translationVi": "Hoặc đôi khi bạn nói rằng bạn đang dẫn dắt bằng trái tim hay tâm hồn mình.",
      "ipaUs": "/ɔr ˈsʌmˌtaɪmz ju seɪ yʊr ˈlidɪŋ wɪð yʊr hɑrt ɔr soʊl/",
      "properNouns": [],
      "keywords": [
        "leading with your heart"
      ],
      "explanationAi": "Thành ngữ 'leading with your heart' chỉ việc hành động theo cảm xúc thay vì suy nghĩ logic.",
      "tokenCount": 11,
      "wordTimings": [
        {
          "word": "Or",
          "start": 440.82,
          "end": 440.953
        },
        {
          "word": "sometimes",
          "start": 440.953,
          "end": 441.554
        },
        {
          "word": "you",
          "start": 441.554,
          "end": 441.754
        },
        {
          "word": "say",
          "start": 441.754,
          "end": 441.954
        },
        {
          "word": "you're",
          "start": 441.954,
          "end": 442.288
        },
        {
          "word": "leading",
          "start": 442.288,
          "end": 442.755
        },
        {
          "word": "with",
          "start": 442.755,
          "end": 443.022
        },
        {
          "word": "your",
          "start": 443.022,
          "end": 443.289
        },
        {
          "word": "heart",
          "start": 443.289,
          "end": 443.623
        },
        {
          "word": "or",
          "start": 443.623,
          "end": 443.756
        },
        {
          "word": "soul.",
          "start": 443.756,
          "end": 444.17
        }
      ]
    },
    {
      "orderIndex": 99,
      "startTime": 444.26,
      "endTime": 448.17,
      "text": "I hate to break it to you, those aren't other body parts controlling your behavior.",
      "translationVi": "Tôi rất tiếc phải nói thật với bạn, đó không phải là các bộ phận cơ thể khác đang kiểm soát hành vi của bạn đâu.",
      "ipaUs": "/aɪ heɪt tu breɪk ɪt tu yu, ðoʊz ɑrnt ˈʌðər ˈbɑdi pɑrts kənˈtroʊlɪŋ yʊr bɪˈheɪvyər/",
      "properNouns": [],
      "keywords": [
        "break it to you",
        "behavior"
      ],
      "explanationAi": "Thành ngữ 'hate to break it to you' dùng khi bạn sắp phải thông báo một sự thật phũ phàng hoặc làm ai đó thất vọng.",
      "tokenCount": 15,
      "wordTimings": [
        {
          "word": "I",
          "start": 444.26,
          "end": 444.327
        },
        {
          "word": "hate",
          "start": 444.327,
          "end": 444.552
        },
        {
          "word": "to",
          "start": 444.552,
          "end": 444.664
        },
        {
          "word": "break",
          "start": 444.664,
          "end": 444.945
        },
        {
          "word": "it",
          "start": 444.945,
          "end": 445.058
        },
        {
          "word": "to",
          "start": 445.058,
          "end": 445.17
        },
        {
          "word": "you,",
          "start": 445.17,
          "end": 445.406
        },
        {
          "word": "those",
          "start": 445.406,
          "end": 445.687
        },
        {
          "word": "aren't",
          "start": 445.687,
          "end": 445.968
        },
        {
          "word": "other",
          "start": 445.968,
          "end": 446.249
        },
        {
          "word": "body",
          "start": 446.249,
          "end": 446.473
        },
        {
          "word": "parts",
          "start": 446.473,
          "end": 446.754
        },
        {
          "word": "controlling",
          "start": 446.754,
          "end": 447.372
        },
        {
          "word": "your",
          "start": 447.372,
          "end": 447.597
        },
        {
          "word": "behavior.",
          "start": 447.597,
          "end": 448.17
        }
      ]
    },
    {
      "orderIndex": 100,
      "startTime": 448.26,
      "endTime": 450.33,
      "text": "It's all happening here in your limbic brain,",
      "translationVi": "Tất cả đều diễn ra ở đây, trong não bộ viền của bạn,",
      "ipaUs": "/ɪts ɔl ˈhæpənɪŋ hɪr ɪn yʊr ˈlɪmbɪk breɪn/",
      "properNouns": [],
      "keywords": [
        "limbic brain"
      ],
      "explanationAi": "Thuật ngữ 'limbic brain' (hệ viền) là vùng não chịu trách nhiệm về cảm xúc và bản năng.",
      "tokenCount": 8,
      "wordTimings": [
        {
          "word": "It's",
          "start": 448.26,
          "end": 448.427
        },
        {
          "word": "all",
          "start": 448.427,
          "end": 448.594
        },
        {
          "word": "happening",
          "start": 448.594,
          "end": 449.095
        },
        {
          "word": "here",
          "start": 449.095,
          "end": 449.317
        },
        {
          "word": "in",
          "start": 449.317,
          "end": 449.429
        },
        {
          "word": "your",
          "start": 449.429,
          "end": 449.651
        },
        {
          "word": "limbic",
          "start": 449.651,
          "end": 449.985
        },
        {
          "word": "brain,",
          "start": 449.985,
          "end": 450.33
        }
      ]
    },
    {
      "orderIndex": 101,
      "startTime": 450.42,
      "endTime": 453.63,
      "text": "the part of the brain that controls decision-making and not language.",
      "translationVi": "phần não bộ kiểm soát việc ra quyết định chứ không phải ngôn ngữ.",
      "ipaUs": "/ðə pârt ʌv ðə breɪn ðæt kənˈtroʊlz dɪˈsɪʒənˌmeɪkɪŋ ænd nɑt ˈlæŋgwɪʤ/",
      "properNouns": [],
      "keywords": [
        "decision-making"
      ],
      "explanationAi": "Câu này bổ sung ý nghĩa giải thích cho chức năng của vùng não limbic.",
      "tokenCount": 11,
      "wordTimings": [
        {
          "word": "the",
          "start": 450.42,
          "end": 450.583
        },
        {
          "word": "part",
          "start": 450.583,
          "end": 450.8
        },
        {
          "word": "of",
          "start": 450.8,
          "end": 450.908
        },
        {
          "word": "the",
          "start": 450.908,
          "end": 451.071
        },
        {
          "word": "brain",
          "start": 451.071,
          "end": 451.342
        },
        {
          "word": "that",
          "start": 451.342,
          "end": 451.559
        },
        {
          "word": "controls",
          "start": 451.559,
          "end": 451.992
        },
        {
          "word": "decision-making",
          "start": 451.992,
          "end": 452.752
        },
        {
          "word": "and",
          "start": 452.752,
          "end": 452.914
        },
        {
          "word": "not",
          "start": 452.914,
          "end": 453.077
        },
        {
          "word": "language.",
          "start": 453.077,
          "end": 453.63
        }
      ]
    },
    {
      "orderIndex": 102,
      "startTime": 453.72,
      "endTime": 459.17,
      "text": "But if you don't know why you do what you do, and people respond to why you do what you do,",
      "translationVi": "Nhưng nếu bạn không biết tại sao mình làm những gì mình làm, và mọi người hưởng ứng vì lý do bạn làm những điều đó,",
      "ipaUs": "/bʌt ɪf ju doʊnt noʊ waɪ ju du wʌt ju du, ænd ˈpipəl rɪˈspɑnd tu waɪ ju du wʌt ju du/",
      "properNouns": [],
      "keywords": [
        "why you do what you do",
        "respond"
      ],
      "explanationAi": "Cấu trúc điệp từ 'why you do what you do' là thông điệp cốt lõi trong triết lý Golden Circle của Simon Sinek.",
      "tokenCount": 21,
      "wordTimings": [
        {
          "word": "But",
          "start": 453.72,
          "end": 453.952
        },
        {
          "word": "if",
          "start": 453.952,
          "end": 454.107
        },
        {
          "word": "you",
          "start": 454.107,
          "end": 454.339
        },
        {
          "word": "don't",
          "start": 454.339,
          "end": 454.649
        },
        {
          "word": "know",
          "start": 454.649,
          "end": 454.959
        },
        {
          "word": "why",
          "start": 454.959,
          "end": 455.191
        },
        {
          "word": "you",
          "start": 455.191,
          "end": 455.423
        },
        {
          "word": "do",
          "start": 455.423,
          "end": 455.578
        },
        {
          "word": "what",
          "start": 455.578,
          "end": 455.888
        },
        {
          "word": "you",
          "start": 455.888,
          "end": 456.12
        },
        {
          "word": "do,",
          "start": 456.12,
          "end": 456.368
        },
        {
          "word": "and",
          "start": 456.368,
          "end": 456.6
        },
        {
          "word": "people",
          "start": 456.6,
          "end": 457.064
        },
        {
          "word": "respond",
          "start": 457.064,
          "end": 457.606
        },
        {
          "word": "to",
          "start": 457.606,
          "end": 457.761
        },
        {
          "word": "why",
          "start": 457.761,
          "end": 457.993
        },
        {
          "word": "you",
          "start": 457.993,
          "end": 458.226
        },
        {
          "word": "do",
          "start": 458.226,
          "end": 458.38
        },
        {
          "word": "what",
          "start": 458.38,
          "end": 458.69
        },
        {
          "word": "you",
          "start": 458.69,
          "end": 458.922
        },
        {
          "word": "do,",
          "start": 458.922,
          "end": 459.17
        }
      ]
    },
    {
      "orderIndex": 103,
      "startTime": 459.26,
      "endTime": 464.23,
      "text": "then how will you ever get people to vote for you, or buy something from you,",
      "translationVi": "thì làm thế nào bạn có thể khiến mọi người bỏ phiếu cho bạn, hoặc mua thứ gì đó từ bạn,",
      "ipaUs": "/ðɛn haʊ wɪl ju ˈɛvər gɛt ˈpipəl tu voʊt fɔr yu, ɔr baɪ ˈsʌmθɪŋ frʌm yu/",
      "properNouns": [],
      "keywords": [
        "vote for you",
        "buy something"
      ],
      "explanationAi": "Cấu trúc 'get someone to do something' mang nghĩa thuyết phục hoặc khiến ai đó làm gì cho mình.",
      "tokenCount": 16,
      "wordTimings": [
        {
          "word": "then",
          "start": 459.26,
          "end": 459.579
        },
        {
          "word": "how",
          "start": 459.579,
          "end": 459.818
        },
        {
          "word": "will",
          "start": 459.818,
          "end": 460.136
        },
        {
          "word": "you",
          "start": 460.136,
          "end": 460.375
        },
        {
          "word": "ever",
          "start": 460.375,
          "end": 460.694
        },
        {
          "word": "get",
          "start": 460.694,
          "end": 460.933
        },
        {
          "word": "people",
          "start": 460.933,
          "end": 461.41
        },
        {
          "word": "to",
          "start": 461.41,
          "end": 461.57
        },
        {
          "word": "vote",
          "start": 461.57,
          "end": 461.888
        },
        {
          "word": "for",
          "start": 461.888,
          "end": 462.127
        },
        {
          "word": "you,",
          "start": 462.127,
          "end": 462.462
        },
        {
          "word": "or",
          "start": 462.462,
          "end": 462.621
        },
        {
          "word": "buy",
          "start": 462.621,
          "end": 462.86
        },
        {
          "word": "something",
          "start": 462.86,
          "end": 463.577
        },
        {
          "word": "from",
          "start": 463.577,
          "end": 463.895
        },
        {
          "word": "you,",
          "start": 463.895,
          "end": 464.23
        }
      ]
    },
    {
      "orderIndex": 104,
      "startTime": 464.32,
      "endTime": 466.17,
      "text": "or, more importantly, be loyal",
      "translationVi": "hoặc, quan trọng hơn là, trở nên trung thành",
      "ipaUs": "/ɔr, mɔr ɪmˈpɔrtəntli, bi ˈlɔɪəl/",
      "properNouns": [],
      "keywords": [
        "loyal"
      ],
      "explanationAi": "Tính từ 'loyal' chỉ sự trung thành, một yếu tố then chốt trong lòng tin của khách hàng.",
      "tokenCount": 5,
      "wordTimings": [
        {
          "word": "or,",
          "start": 464.32,
          "end": 464.544
        },
        {
          "word": "more",
          "start": 464.544,
          "end": 464.825
        },
        {
          "word": "importantly,",
          "start": 464.825,
          "end": 465.679
        },
        {
          "word": "be",
          "start": 465.679,
          "end": 465.82
        },
        {
          "word": "loyal",
          "start": 465.82,
          "end": 466.17
        }
      ]
    },
    {
      "orderIndex": 105,
      "startTime": 466.26,
      "endTime": 469.17,
      "text": "and want to be a part of what it is that you do.",
      "translationVi": "và muốn trở thành một phần trong những gì bạn đang làm.",
      "ipaUs": "/ænd wɑnt tu bi ə pârt ʌv wʌt ɪt ɪz ðæt ju du/",
      "properNouns": [],
      "keywords": [
        "a part of"
      ],
      "explanationAi": "Cụm từ 'a part of' diễn tả sự gắn kết và thuộc về một tập thể hoặc sứ mệnh nào đó.",
      "tokenCount": 13,
      "wordTimings": [
        {
          "word": "and",
          "start": 466.26,
          "end": 466.493
        },
        {
          "word": "want",
          "start": 466.493,
          "end": 466.805
        },
        {
          "word": "to",
          "start": 466.805,
          "end": 466.96
        },
        {
          "word": "be",
          "start": 466.96,
          "end": 467.116
        },
        {
          "word": "a",
          "start": 467.116,
          "end": 467.209
        },
        {
          "word": "part",
          "start": 467.209,
          "end": 467.52
        },
        {
          "word": "of",
          "start": 467.52,
          "end": 467.676
        },
        {
          "word": "what",
          "start": 467.676,
          "end": 467.987
        },
        {
          "word": "it",
          "start": 467.987,
          "end": 468.143
        },
        {
          "word": "is",
          "start": 468.143,
          "end": 468.299
        },
        {
          "word": "that",
          "start": 468.299,
          "end": 468.61
        },
        {
          "word": "you",
          "start": 468.61,
          "end": 468.843
        },
        {
          "word": "do.",
          "start": 468.843,
          "end": 469.17
        }
      ]
    },
    {
      "orderIndex": 106,
      "startTime": 469.26,
      "endTime": 472.23,
      "text": "The goal is not just to sell to people who need what you have;",
      "translationVi": "Mục tiêu không chỉ là bán hàng cho những người cần những gì bạn có;",
      "ipaUs": "/ðə goʊl ɪz nɑt ʤʌst tu sɛl tu ˈpipəl hu nid wʌt ju hæv/",
      "properNouns": [],
      "keywords": [
        "goal",
        "sell to people"
      ],
      "explanationAi": "Sử dụng cấu trúc 'not just... but' để nâng tầm mục tiêu kinh doanh vượt ra ngoài giao dịch thông thường.",
      "tokenCount": 14,
      "wordTimings": [
        {
          "word": "The",
          "start": 469.26,
          "end": 469.441
        },
        {
          "word": "goal",
          "start": 469.441,
          "end": 469.683
        },
        {
          "word": "is",
          "start": 469.683,
          "end": 469.803
        },
        {
          "word": "not",
          "start": 469.803,
          "end": 469.984
        },
        {
          "word": "just",
          "start": 469.984,
          "end": 470.226
        },
        {
          "word": "to",
          "start": 470.226,
          "end": 470.347
        },
        {
          "word": "sell",
          "start": 470.347,
          "end": 470.588
        },
        {
          "word": "to",
          "start": 470.588,
          "end": 470.709
        },
        {
          "word": "people",
          "start": 470.709,
          "end": 471.071
        },
        {
          "word": "who",
          "start": 471.071,
          "end": 471.252
        },
        {
          "word": "need",
          "start": 471.252,
          "end": 471.494
        },
        {
          "word": "what",
          "start": 471.494,
          "end": 471.735
        },
        {
          "word": "you",
          "start": 471.735,
          "end": 471.916
        },
        {
          "word": "have;",
          "start": 471.916,
          "end": 472.23
        }
      ]
    },
    {
      "orderIndex": 107,
      "startTime": 472.32,
      "endTime": 475.17,
      "text": "the goal is to sell to people who believe what you believe.",
      "translationVi": "mục tiêu là bán hàng cho những người tin vào những gì bạn tin.",
      "ipaUs": "/ðə goʊl ɪz tu sɛl tu ˈpipəl hu bɪˈliv wʌt ju bɪˈliv/",
      "properNouns": [],
      "keywords": [
        "believe what you believe"
      ],
      "explanationAi": "Điểm mấu chốt trong lý thuyết của Simon Sinek: sự đồng điệu về niềm tin tạo nên lòng trung thành thương hiệu.",
      "tokenCount": 12,
      "wordTimings": [
        {
          "word": "the",
          "start": 472.32,
          "end": 472.494
        },
        {
          "word": "goal",
          "start": 472.494,
          "end": 472.725
        },
        {
          "word": "is",
          "start": 472.725,
          "end": 472.841
        },
        {
          "word": "to",
          "start": 472.841,
          "end": 472.957
        },
        {
          "word": "sell",
          "start": 472.957,
          "end": 473.189
        },
        {
          "word": "to",
          "start": 473.189,
          "end": 473.305
        },
        {
          "word": "people",
          "start": 473.305,
          "end": 473.652
        },
        {
          "word": "who",
          "start": 473.652,
          "end": 473.826
        },
        {
          "word": "believe",
          "start": 473.826,
          "end": 474.232
        },
        {
          "word": "what",
          "start": 474.232,
          "end": 474.463
        },
        {
          "word": "you",
          "start": 474.463,
          "end": 474.637
        },
        {
          "word": "believe.",
          "start": 474.637,
          "end": 475.17
        }
      ]
    },
    {
      "orderIndex": 108,
      "startTime": 475.26,
      "endTime": 479.17,
      "text": "The goal is not just to hire people who need a job;",
      "translationVi": "Mục tiêu không chỉ là tuyển dụng những người cần một công việc;",
      "ipaUs": "/ðə goʊl ɪz nɑt ʤʌst tu ˈhaɪər ˈpipəl hu nid ə ʤɑb/",
      "properNouns": [],
      "keywords": [
        "hire people",
        "need a job"
      ],
      "explanationAi": "Tiếp tục cấu trúc song song để mở rộng nguyên lý cốt lõi sang việc tuyển dụng nhân sự.",
      "tokenCount": 12,
      "wordTimings": [
        {
          "word": "The",
          "start": 475.26,
          "end": 475.55
        },
        {
          "word": "goal",
          "start": 475.55,
          "end": 475.937
        },
        {
          "word": "is",
          "start": 475.937,
          "end": 476.131
        },
        {
          "word": "not",
          "start": 476.131,
          "end": 476.421
        },
        {
          "word": "just",
          "start": 476.421,
          "end": 476.809
        },
        {
          "word": "to",
          "start": 476.809,
          "end": 477.002
        },
        {
          "word": "hire",
          "start": 477.002,
          "end": 477.389
        },
        {
          "word": "people",
          "start": 477.389,
          "end": 477.97
        },
        {
          "word": "who",
          "start": 477.97,
          "end": 478.26
        },
        {
          "word": "need",
          "start": 478.26,
          "end": 478.647
        },
        {
          "word": "a",
          "start": 478.647,
          "end": 478.764
        },
        {
          "word": "job;",
          "start": 478.764,
          "end": 479.17
        }
      ]
    },
    {
      "orderIndex": 109,
      "startTime": 479.26,
      "endTime": 482.17,
      "text": "it's to hire people who believe what you believe.",
      "translationVi": "đó là tuyển dụng những người tin vào những gì bạn tin.",
      "ipaUs": "/ɪts tuː ˈhaɪər ˈpipəl huː bɪˈliv wʌt juː bɪˈliv/",
      "properNouns": [],
      "keywords": [
        "hire people",
        "believe"
      ],
      "explanationAi": "Cấu trúc nhấn mạnh 'It is... to...' giúp làm nổi bật thông điệp chính về phương châm tuyển dụng nhân sự.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "it's",
          "start": 479.26,
          "end": 479.472
        },
        {
          "word": "to",
          "start": 479.472,
          "end": 479.613
        },
        {
          "word": "hire",
          "start": 479.613,
          "end": 479.896
        },
        {
          "word": "people",
          "start": 479.896,
          "end": 480.319
        },
        {
          "word": "who",
          "start": 480.319,
          "end": 480.531
        },
        {
          "word": "believe",
          "start": 480.531,
          "end": 481.026
        },
        {
          "word": "what",
          "start": 481.026,
          "end": 481.308
        },
        {
          "word": "you",
          "start": 481.308,
          "end": 481.52
        },
        {
          "word": "believe.",
          "start": 481.52,
          "end": 482.17
        }
      ]
    },
    {
      "orderIndex": 110,
      "startTime": 482.26,
      "endTime": 484.3,
      "text": "I always say that, you know,",
      "translationVi": "Tôi luôn nói rằng, bạn biết đấy,",
      "ipaUs": "/aɪ ˈɔlweɪz seɪ ðæt, ju noʊ/",
      "properNouns": [],
      "keywords": [
        "always say",
        "you know"
      ],
      "explanationAi": "Cụm từ đệm 'you know' thường dùng trong văn nói tiếng Anh để tạo sự gần gũi và khoảng dừng suy nghĩ.",
      "tokenCount": 6,
      "wordTimings": [
        {
          "word": "I",
          "start": 482.26,
          "end": 482.364
        },
        {
          "word": "always",
          "start": 482.364,
          "end": 482.882
        },
        {
          "word": "say",
          "start": 482.882,
          "end": 483.142
        },
        {
          "word": "that,",
          "start": 483.142,
          "end": 483.591
        },
        {
          "word": "you",
          "start": 483.591,
          "end": 483.851
        },
        {
          "word": "know,",
          "start": 483.851,
          "end": 484.3
        }
      ]
    },
    {
      "orderIndex": 111,
      "startTime": 484.39,
      "endTime": 490.17,
      "text": "if you hire people just because they can do a job, they'll work for your money,",
      "translationVi": "nếu bạn thuê người chỉ vì họ có thể làm việc, họ sẽ làm việc vì tiền của bạn,",
      "ipaUs": "/ɪf juː ˈhaɪər ˈpipəl dʒʌst bɪˈkəz ðeɪ kæn duː ə dʒɑb, ðel wɜrk fɔr jʊər ˈmʌni/",
      "properNouns": [],
      "keywords": [
        "do a job",
        "work for your money"
      ],
      "explanationAi": "Mệnh đề điều kiện loại 1 diễn tả hệ quả tất yếu khi tuyển dụng chỉ dựa trên kỹ năng thay vì niềm tin.",
      "tokenCount": 16,
      "wordTimings": [
        {
          "word": "if",
          "start": 484.39,
          "end": 484.572
        },
        {
          "word": "you",
          "start": 484.572,
          "end": 484.844
        },
        {
          "word": "hire",
          "start": 484.844,
          "end": 485.208
        },
        {
          "word": "people",
          "start": 485.208,
          "end": 485.753
        },
        {
          "word": "just",
          "start": 485.753,
          "end": 486.117
        },
        {
          "word": "because",
          "start": 486.117,
          "end": 486.753
        },
        {
          "word": "they",
          "start": 486.753,
          "end": 487.116
        },
        {
          "word": "can",
          "start": 487.116,
          "end": 487.389
        },
        {
          "word": "do",
          "start": 487.389,
          "end": 487.571
        },
        {
          "word": "a",
          "start": 487.571,
          "end": 487.68
        },
        {
          "word": "job,",
          "start": 487.68,
          "end": 488.062
        },
        {
          "word": "they'll",
          "start": 488.062,
          "end": 488.607
        },
        {
          "word": "work",
          "start": 488.607,
          "end": 488.97
        },
        {
          "word": "for",
          "start": 488.97,
          "end": 489.243
        },
        {
          "word": "your",
          "start": 489.243,
          "end": 489.607
        },
        {
          "word": "money,",
          "start": 489.607,
          "end": 490.17
        }
      ]
    },
    {
      "orderIndex": 112,
      "startTime": 490.26,
      "endTime": 491.97,
      "text": "but if they believe what you believe,",
      "translationVi": "nhưng nếu họ tin vào những gì bạn tin,",
      "ipaUs": "/bʌt ɪf ðeɪ bɪˈliv wʌt juː bɪˈliv/",
      "properNouns": [],
      "keywords": [
        "believe"
      ],
      "explanationAi": "Sự lặp lại từ 'believe' tạo nhịp điệu và nhấn mạnh tầm quan trọng của hệ giá trị chung.",
      "tokenCount": 7,
      "wordTimings": [
        {
          "word": "but",
          "start": 490.26,
          "end": 490.424
        },
        {
          "word": "if",
          "start": 490.424,
          "end": 490.534
        },
        {
          "word": "they",
          "start": 490.534,
          "end": 490.753
        },
        {
          "word": "believe",
          "start": 490.753,
          "end": 491.137
        },
        {
          "word": "what",
          "start": 491.137,
          "end": 491.356
        },
        {
          "word": "you",
          "start": 491.356,
          "end": 491.521
        },
        {
          "word": "believe,",
          "start": 491.521,
          "end": 491.97
        }
      ]
    },
    {
      "orderIndex": 113,
      "startTime": 492.06,
      "endTime": 494.43,
      "text": "they'll work for you with blood and sweat and tears.",
      "translationVi": "họ sẽ làm việc vì bạn bằng cả mồ hôi, nước mắt và xương máu.",
      "ipaUs": "/ðel wɜrk fɔr juː wɪð blʌd ænd swɛt ænd tɪərz/",
      "properNouns": [],
      "keywords": [
        "blood and sweat and tears"
      ],
      "explanationAi": "Thành ngữ 'blood, sweat, and tears' diễn tả sự nỗ lực cống hiến hết mình, vượt qua nhiều gian khổ.",
      "tokenCount": 10,
      "wordTimings": [
        {
          "word": "they'll",
          "start": 492.06,
          "end": 492.389
        },
        {
          "word": "work",
          "start": 492.389,
          "end": 492.609
        },
        {
          "word": "for",
          "start": 492.609,
          "end": 492.773
        },
        {
          "word": "you",
          "start": 492.773,
          "end": 492.938
        },
        {
          "word": "with",
          "start": 492.938,
          "end": 493.157
        },
        {
          "word": "blood",
          "start": 493.157,
          "end": 493.432
        },
        {
          "word": "and",
          "start": 493.432,
          "end": 493.596
        },
        {
          "word": "sweat",
          "start": 493.596,
          "end": 493.87
        },
        {
          "word": "and",
          "start": 493.87,
          "end": 494.035
        },
        {
          "word": "tears.",
          "start": 494.035,
          "end": 494.43
        }
      ]
    },
    {
      "orderIndex": 114,
      "startTime": 494.52,
      "endTime": 498.17,
      "text": "Nowhere else is there a better example than with the Wright brothers.",
      "translationVi": "Không có nơi nào khác có ví dụ điển hình hơn ngoài anh em nhà Wright.",
      "ipaUs": "/ˈnoʊwɛr ɛls ɪz ðɛr ə ˈbɛtər ɪgˈzæmpəl ðæn wɪð ðə raɪt ˈbrʌðərz/",
      "properNouns": [
        "Wright brothers"
      ],
      "keywords": [
        "better example",
        "Wright brothers"
      ],
      "explanationAi": "Cấu trúc đảo ngữ 'Nowhere else is there...' được sử dụng để nhấn mạnh sự độc nhất của ví dụ.",
      "tokenCount": 12,
      "wordTimings": [
        {
          "word": "Nowhere",
          "start": 494.52,
          "end": 494.95
        },
        {
          "word": "else",
          "start": 494.95,
          "end": 495.196
        },
        {
          "word": "is",
          "start": 495.196,
          "end": 495.319
        },
        {
          "word": "there",
          "start": 495.319,
          "end": 495.626
        },
        {
          "word": "a",
          "start": 495.626,
          "end": 495.7
        },
        {
          "word": "better",
          "start": 495.7,
          "end": 496.068
        },
        {
          "word": "example",
          "start": 496.068,
          "end": 496.499
        },
        {
          "word": "than",
          "start": 496.499,
          "end": 496.744
        },
        {
          "word": "with",
          "start": 496.744,
          "end": 496.99
        },
        {
          "word": "the",
          "start": 496.99,
          "end": 497.175
        },
        {
          "word": "Wright",
          "start": 497.175,
          "end": 497.543
        },
        {
          "word": "brothers.",
          "start": 497.543,
          "end": 498.17
        }
      ]
    },
    {
      "orderIndex": 115,
      "startTime": 498.26,
      "endTime": 501.8,
      "text": "Most people don't know about Samuel Pierpont Langley.",
      "translationVi": "Hầu hết mọi người không biết về Samuel Pierpont Langley.",
      "ipaUs": "/moʊst ˈpipəl doʊnt noʊ əˈbaʊt ˈsæmyuəl ˈpɪərpɑnt ˈlæŋli/",
      "properNouns": [
        "Samuel Pierpont Langley"
      ],
      "keywords": [
        "Most people",
        "know about"
      ],
      "explanationAi": "Giới thiệu nhân vật lịch sử ít được biết đến để làm nhân vật đối lập trong bài thuyết trình.",
      "tokenCount": 8,
      "wordTimings": [
        {
          "word": "Most",
          "start": 498.26,
          "end": 498.566
        },
        {
          "word": "people",
          "start": 498.566,
          "end": 499.026
        },
        {
          "word": "don't",
          "start": 499.026,
          "end": 499.333
        },
        {
          "word": "know",
          "start": 499.333,
          "end": 499.639
        },
        {
          "word": "about",
          "start": 499.639,
          "end": 500.022
        },
        {
          "word": "Samuel",
          "start": 500.022,
          "end": 500.482
        },
        {
          "word": "Pierpont",
          "start": 500.482,
          "end": 501.095
        },
        {
          "word": "Langley.",
          "start": 501.095,
          "end": 501.8
        }
      ]
    },
    {
      "orderIndex": 116,
      "startTime": 501.89,
      "endTime": 504.17,
      "text": "And back in the early 20th century,",
      "translationVi": "Và vào đầu thế kỷ 20,",
      "ipaUs": "/ænd bæk ɪn ði ˈɜrli ˈtwɛntiθ ˈsɛntʃəri/",
      "properNouns": [],
      "keywords": [
        "early 20th century"
      ],
      "explanationAi": "Cụm trạng ngữ chỉ thời gian giúp định bối cảnh lịch sử cho câu chuyện.",
      "tokenCount": 7,
      "wordTimings": [
        {
          "word": "And",
          "start": 501.89,
          "end": 502.124
        },
        {
          "word": "back",
          "start": 502.124,
          "end": 502.437
        },
        {
          "word": "in",
          "start": 502.437,
          "end": 502.593
        },
        {
          "word": "the",
          "start": 502.593,
          "end": 502.827
        },
        {
          "word": "early",
          "start": 502.827,
          "end": 503.217
        },
        {
          "word": "20th",
          "start": 503.217,
          "end": 503.53
        },
        {
          "word": "century,",
          "start": 503.53,
          "end": 504.17
        }
      ]
    },
    {
      "orderIndex": 117,
      "startTime": 504.26,
      "endTime": 507.33,
      "text": "the pursuit of powered man flight was like the dot com of the day.",
      "translationVi": "cuộc đua chế tạo máy bay có động cơ giống như thời kỳ dot-com ngày nay vậy.",
      "ipaUs": "/ðə pərˈsut ʌv ˈpaʊərd mæn flaɪt wʌz laɪk ðə dɑt kɑm ʌv ðə deɪ/",
      "properNouns": [],
      "keywords": [
        "powered man flight",
        "dot com"
      ],
      "explanationAi": "Phép ẩn dụ so sánh sự bùng nổ công nghệ hàng không thời đó với cơn sốt dot-com thời hiện đại.",
      "tokenCount": 14,
      "wordTimings": [
        {
          "word": "the",
          "start": 504.26,
          "end": 504.43
        },
        {
          "word": "pursuit",
          "start": 504.43,
          "end": 504.826
        },
        {
          "word": "of",
          "start": 504.826,
          "end": 504.94
        },
        {
          "word": "powered",
          "start": 504.94,
          "end": 505.336
        },
        {
          "word": "man",
          "start": 505.336,
          "end": 505.506
        },
        {
          "word": "flight",
          "start": 505.506,
          "end": 505.846
        },
        {
          "word": "was",
          "start": 505.846,
          "end": 506.016
        },
        {
          "word": "like",
          "start": 506.016,
          "end": 506.242
        },
        {
          "word": "the",
          "start": 506.242,
          "end": 506.412
        },
        {
          "word": "dot",
          "start": 506.412,
          "end": 506.582
        },
        {
          "word": "com",
          "start": 506.582,
          "end": 506.752
        },
        {
          "word": "of",
          "start": 506.752,
          "end": 506.866
        },
        {
          "word": "the",
          "start": 506.866,
          "end": 507.035
        },
        {
          "word": "day.",
          "start": 507.035,
          "end": 507.33
        }
      ]
    },
    {
      "orderIndex": 118,
      "startTime": 507.42,
      "endTime": 509.17,
      "text": "Everybody was trying it.",
      "translationVi": "Mọi người đều đang thử sức với nó.",
      "ipaUs": "/ˈɛvriˌbɑdi wʌz ˈtraɪɪŋ ɪt/",
      "properNouns": [],
      "keywords": [
        "Everybody",
        "trying it"
      ],
      "explanationAi": "Câu ngắn gọn diễn tả tính cạnh tranh và sự hào hứng của thị trường thời kỳ đó.",
      "tokenCount": 4,
      "wordTimings": [
        {
          "word": "Everybody",
          "start": 507.42,
          "end": 508.129
        },
        {
          "word": "was",
          "start": 508.129,
          "end": 508.366
        },
        {
          "word": "trying",
          "start": 508.366,
          "end": 508.839
        },
        {
          "word": "it.",
          "start": 508.839,
          "end": 509.17
        }
      ]
    },
    {
      "orderIndex": 119,
      "startTime": 509.26,
      "endTime": 514.87,
      "text": "And Samuel Pierpont Langley had, what we assume, to be the recipe for success.",
      "translationVi": "Và Samuel Pierpont Langley có thứ mà chúng ta cho là công thức để thành công.",
      "ipaUs": "/ænd ˈsæmyuəl ˈpɪərpɑnt ˈlæŋli hæd, wʌt wi əˈsum, tuː biː ðə ˈrɛsəpi fɔr səkˈsɛs/",
      "properNouns": [
        "Samuel Pierpont Langley"
      ],
      "keywords": [
        "recipe for success"
      ],
      "explanationAi": "Cụm từ 'recipe for success' là thành ngữ chỉ những yếu tố quyết định sự thành công.",
      "tokenCount": 14,
      "wordTimings": [
        {
          "word": "And",
          "start": 509.26,
          "end": 509.513
        },
        {
          "word": "Samuel",
          "start": 509.513,
          "end": 510.018
        },
        {
          "word": "Pierpont",
          "start": 510.018,
          "end": 510.692
        },
        {
          "word": "Langley",
          "start": 510.692,
          "end": 511.282
        },
        {
          "word": "had,",
          "start": 511.282,
          "end": 511.635
        },
        {
          "word": "what",
          "start": 511.635,
          "end": 511.972
        },
        {
          "word": "we",
          "start": 511.972,
          "end": 512.141
        },
        {
          "word": "assume,",
          "start": 512.141,
          "end": 512.747
        },
        {
          "word": "to",
          "start": 512.747,
          "end": 512.916
        },
        {
          "word": "be",
          "start": 512.916,
          "end": 513.084
        },
        {
          "word": "the",
          "start": 513.084,
          "end": 513.337
        },
        {
          "word": "recipe",
          "start": 513.337,
          "end": 513.842
        },
        {
          "word": "for",
          "start": 513.842,
          "end": 514.095
        },
        {
          "word": "success.",
          "start": 514.095,
          "end": 514.87
        }
      ]
    },
    {
      "orderIndex": 120,
      "startTime": 514.96,
      "endTime": 519.23,
      "text": "Even now, you ask people, \"Why did your product or why did your company fail?\"",
      "translationVi": "Ngay cả bây giờ, bạn hỏi mọi người rằng, \"Tại sao sản phẩm hoặc công ty của bạn lại thất bại?\"",
      "ipaUs": "/ˈivən naʊ, juː æsk ˈpipəl, \"waɪ dɪd jʊər ˈprɑdʌkt ɔr waɪ dɪd jʊər ˈkʌmpəni feɪl?\"/",
      "properNouns": [],
      "keywords": [
        "company fail",
        "product"
      ],
      "explanationAi": "Sử dụng câu hỏi trực tiếp trong lời kể giúp tăng tính tương tác và thu hút người nghe.",
      "tokenCount": 15,
      "wordTimings": [
        {
          "word": "Even",
          "start": 514.96,
          "end": 515.238
        },
        {
          "word": "now,",
          "start": 515.238,
          "end": 515.53
        },
        {
          "word": "you",
          "start": 515.53,
          "end": 515.739
        },
        {
          "word": "ask",
          "start": 515.739,
          "end": 515.948
        },
        {
          "word": "people,",
          "start": 515.948,
          "end": 516.448
        },
        {
          "word": "\"Why",
          "start": 516.448,
          "end": 516.657
        },
        {
          "word": "did",
          "start": 516.657,
          "end": 516.866
        },
        {
          "word": "your",
          "start": 516.866,
          "end": 517.144
        },
        {
          "word": "product",
          "start": 517.144,
          "end": 517.63
        },
        {
          "word": "or",
          "start": 517.63,
          "end": 517.77
        },
        {
          "word": "why",
          "start": 517.77,
          "end": 517.978
        },
        {
          "word": "did",
          "start": 517.978,
          "end": 518.187
        },
        {
          "word": "your",
          "start": 518.187,
          "end": 518.465
        },
        {
          "word": "company",
          "start": 518.465,
          "end": 518.952
        },
        {
          "word": "fail?\"",
          "start": 518.952,
          "end": 519.23
        }
      ]
    },
    {
      "orderIndex": 121,
      "startTime": 519.32,
      "endTime": 522.97,
      "text": "and people always give you the same permutation of the same three things:",
      "translationVi": "và mọi người luôn đưa ra cùng một biến thể của ba yếu tố quen thuộc:",
      "ipaUs": "/ænd ˈpipəl ˈɔlweɪz gɪv juː ðə seɪm ˌpɜrmyuˈteɪʃən ʌv ðə seɪm θriː θɪŋz/",
      "properNouns": [],
      "keywords": [
        "permutation",
        "three things"
      ],
      "explanationAi": "Từ 'permutation' mang ý nghĩa hoán vị hoặc biến thể, chỉ các lý do thất bại thường được lặp lại.",
      "tokenCount": 13,
      "wordTimings": [
        {
          "word": "and",
          "start": 519.32,
          "end": 519.499
        },
        {
          "word": "people",
          "start": 519.499,
          "end": 519.857
        },
        {
          "word": "always",
          "start": 519.857,
          "end": 520.215
        },
        {
          "word": "give",
          "start": 520.215,
          "end": 520.453
        },
        {
          "word": "you",
          "start": 520.453,
          "end": 520.632
        },
        {
          "word": "the",
          "start": 520.632,
          "end": 520.811
        },
        {
          "word": "same",
          "start": 520.811,
          "end": 521.05
        },
        {
          "word": "permutation",
          "start": 521.05,
          "end": 521.706
        },
        {
          "word": "of",
          "start": 521.706,
          "end": 521.825
        },
        {
          "word": "the",
          "start": 521.825,
          "end": 522.004
        },
        {
          "word": "same",
          "start": 522.004,
          "end": 522.242
        },
        {
          "word": "three",
          "start": 522.242,
          "end": 522.541
        },
        {
          "word": "things:",
          "start": 522.541,
          "end": 522.97
        }
      ]
    },
    {
      "orderIndex": 122,
      "startTime": 523.06,
      "endTime": 525.97,
      "text": "under-capitalized, the wrong people, bad market conditions.",
      "translationVi": "thiếu vốn, tuyển sai người, điều kiện thị trường tồi tệ.",
      "ipaUs": "/ˈʌndər ˈkæpətəˌlaɪzd, ðə rɔŋ ˈpipəl, bæd ˈmɑrkɪt kənˈdɪʃənz/",
      "properNouns": [],
      "keywords": [
        "under-capitalized",
        "wrong people",
        "market conditions"
      ],
      "explanationAi": "Liệt kê ba nguyên nhân kinh điển dẫn đến thất bại trong kinh doanh mà nhiều người thường viện dẫn.",
      "tokenCount": 7,
      "wordTimings": [
        {
          "word": "under-capitalized,",
          "start": 523.06,
          "end": 523.994
        },
        {
          "word": "the",
          "start": 523.994,
          "end": 524.157
        },
        {
          "word": "wrong",
          "start": 524.157,
          "end": 524.428
        },
        {
          "word": "people,",
          "start": 524.428,
          "end": 524.819
        },
        {
          "word": "bad",
          "start": 524.819,
          "end": 524.982
        },
        {
          "word": "market",
          "start": 524.982,
          "end": 525.308
        },
        {
          "word": "conditions.",
          "start": 525.308,
          "end": 525.97
        }
      ]
    },
    {
      "orderIndex": 123,
      "startTime": 526.06,
      "endTime": 528.86,
      "text": "It's always the same three things, so let's explore that.",
      "translationVi": "Vẫn luôn là ba điều đó, vậy hãy cùng khám phá điều này nhé.",
      "ipaUs": "/ɪts ˈɔlweɪz ðə seɪm θriː θɪŋz, soʊ lɛts ɪkˈsplɔr ðæt/",
      "properNouns": [],
      "keywords": [
        "same three things",
        "explore"
      ],
      "explanationAi": "Cụm 'let's explore' dùng để dẫn dắt người nghe chuyển sang phần phân tích chi tiết tiếp theo.",
      "tokenCount": 10,
      "wordTimings": [
        {
          "word": "It's",
          "start": 526.06,
          "end": 526.237
        },
        {
          "word": "always",
          "start": 526.237,
          "end": 526.592
        },
        {
          "word": "the",
          "start": 526.592,
          "end": 526.769
        },
        {
          "word": "same",
          "start": 526.769,
          "end": 527.005
        },
        {
          "word": "three",
          "start": 527.005,
          "end": 527.301
        },
        {
          "word": "things,",
          "start": 527.301,
          "end": 527.726
        },
        {
          "word": "so",
          "start": 527.726,
          "end": 527.844
        },
        {
          "word": "let's",
          "start": 527.844,
          "end": 528.08
        },
        {
          "word": "explore",
          "start": 528.08,
          "end": 528.494
        },
        {
          "word": "that.",
          "start": 528.494,
          "end": 528.86
        }
      ]
    },
    {
      "orderIndex": 124,
      "startTime": 529.69,
      "endTime": 534.17,
      "text": "Samuel Pierpont Langley was given 50,000 dollars by the War Department",
      "translationVi": "Samuel Pierpont Langley đã được Bộ Chiến tranh cấp 50.000 đô la",
      "ipaUs": "/ˈsæmyuəl ˈpɪərpɑnt ˈlæŋli wʌz ˈgɪvən ˈfɪfti ˈθaʊzənd ˈdɑlərz baɪ ðə wɔr dɪˈpɑrtmənt/",
      "properNouns": [
        "Samuel Pierpont Langley",
        "War Department"
      ],
      "keywords": [
        "50,000 dollars",
        "War Department"
      ],
      "explanationAi": "Cấu trúc câu bị động 'was given' chỉ nguồn ngân sách hậu hĩnh mà nhân vật nhận được.",
      "tokenCount": 11,
      "wordTimings": [
        {
          "word": "Samuel",
          "start": 529.69,
          "end": 530.146
        },
        {
          "word": "Pierpont",
          "start": 530.146,
          "end": 530.753
        },
        {
          "word": "Langley",
          "start": 530.753,
          "end": 531.285
        },
        {
          "word": "was",
          "start": 531.285,
          "end": 531.512
        },
        {
          "word": "given",
          "start": 531.512,
          "end": 531.892
        },
        {
          "word": "50,000",
          "start": 531.892,
          "end": 532.272
        },
        {
          "word": "dollars",
          "start": 532.272,
          "end": 532.803
        },
        {
          "word": "by",
          "start": 532.803,
          "end": 532.955
        },
        {
          "word": "the",
          "start": 532.955,
          "end": 533.183
        },
        {
          "word": "War",
          "start": 533.183,
          "end": 533.411
        },
        {
          "word": "Department",
          "start": 533.411,
          "end": 534.17
        }
      ]
    },
    {
      "orderIndex": 125,
      "startTime": 534.26,
      "endTime": 536.17,
      "text": "to figure out this flying machine.",
      "translationVi": "để chế tạo ra cỗ máy bay này.",
      "ipaUs": "/tuː ˈfɪgər aʊt ðɪs ˈflaɪɪŋ məˈʃin/",
      "properNouns": [],
      "keywords": [
        "figure out",
        "flying machine"
      ],
      "explanationAi": "Cụm động từ 'figure out' ở đây mang nghĩa tìm ra giải pháp hoặc phát minh ra vật gì đó.",
      "tokenCount": 6,
      "wordTimings": [
        {
          "word": "to",
          "start": 534.26,
          "end": 534.386
        },
        {
          "word": "figure",
          "start": 534.386,
          "end": 534.766
        },
        {
          "word": "out",
          "start": 534.766,
          "end": 534.956
        },
        {
          "word": "this",
          "start": 534.956,
          "end": 535.209
        },
        {
          "word": "flying",
          "start": 535.209,
          "end": 535.588
        },
        {
          "word": "machine.",
          "start": 535.588,
          "end": 536.17
        }
      ]
    },
    {
      "orderIndex": 126,
      "startTime": 536.26,
      "endTime": 537.77,
      "text": "Money was no problem.",
      "translationVi": "Tiền bạc không phải là vấn đề.",
      "ipaUs": "/ˈmʌni wʌz noʊ ˈprɑbləm/",
      "properNouns": [],
      "keywords": [
        "Money",
        "no problem"
      ],
      "explanationAi": "Câu khẳng định ngắn gọn nhấn mạnh lợi thế về tài chính ban đầu.",
      "tokenCount": 4,
      "wordTimings": [
        {
          "word": "Money",
          "start": 536.26,
          "end": 536.653
        },
        {
          "word": "was",
          "start": 536.653,
          "end": 536.889
        },
        {
          "word": "no",
          "start": 536.889,
          "end": 537.046
        },
        {
          "word": "problem.",
          "start": 537.046,
          "end": 537.77
        }
      ]
    },
    {
      "orderIndex": 127,
      "startTime": 537.86,
      "endTime": 543.2,
      "text": "He held a seat at Harvard and worked at the Smithsonian and was extremely well-connected;",
      "translationVi": "Ông ấy giữ một chức vụ tại Harvard, làm việc tại viện Smithsonian và có mối quan hệ cực kỳ rộng rãi;",
      "ipaUs": "/hi hɛʊd ə sit æt ˈhɑrvərd ənd wɜrkt æt ðə smɪˈθsoʊniən ənd wəz ɪkˈstrimli wɛl kəˈnɛktɪd/",
      "properNouns": [
        "Harvard",
        "Smithsonian"
      ],
      "keywords": [
        "well-connected",
        "seat"
      ],
      "explanationAi": "Cấu trúc 'hold a seat at' chỉ việc giữ vị trí hoặc học hàm tại một trường đại học lớn. 'Well-connected' nghĩa là có nhiều mối quan hệ xã hội quan trọng.",
      "tokenCount": 15,
      "wordTimings": [
        {
          "word": "He",
          "start": 537.86,
          "end": 538.004
        },
        {
          "word": "held",
          "start": 538.004,
          "end": 538.291
        },
        {
          "word": "a",
          "start": 538.291,
          "end": 538.377
        },
        {
          "word": "seat",
          "start": 538.377,
          "end": 538.664
        },
        {
          "word": "at",
          "start": 538.664,
          "end": 538.807
        },
        {
          "word": "Harvard",
          "start": 538.807,
          "end": 539.31
        },
        {
          "word": "and",
          "start": 539.31,
          "end": 539.525
        },
        {
          "word": "worked",
          "start": 539.525,
          "end": 539.956
        },
        {
          "word": "at",
          "start": 539.956,
          "end": 540.099
        },
        {
          "word": "the",
          "start": 540.099,
          "end": 540.315
        },
        {
          "word": "Smithsonian",
          "start": 540.315,
          "end": 541.104
        },
        {
          "word": "and",
          "start": 541.104,
          "end": 541.32
        },
        {
          "word": "was",
          "start": 541.32,
          "end": 541.535
        },
        {
          "word": "extremely",
          "start": 541.535,
          "end": 542.181
        },
        {
          "word": "well-connected;",
          "start": 542.181,
          "end": 543.2
        }
      ]
    },
    {
      "orderIndex": 128,
      "startTime": 543.29,
      "endTime": 545.17,
      "text": "he knew all the big minds of the day.",
      "translationVi": "ông ấy quen biết tất cả những bộ óc vĩ đại thời bấy giờ.",
      "ipaUs": "/hi nu ɔl ðə bɪɡ maɪndz ʌv ðə deɪ/",
      "properNouns": [],
      "keywords": [
        "big minds",
        "of the day"
      ],
      "explanationAi": "Cụm từ 'of the day' tương đương với 'of that time' hoặc 'contemporary', dùng để chỉ những nhân vật nổi tiếng trong thời kỳ đó.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "he",
          "start": 543.29,
          "end": 543.415
        },
        {
          "word": "knew",
          "start": 543.415,
          "end": 543.664
        },
        {
          "word": "all",
          "start": 543.664,
          "end": 543.85
        },
        {
          "word": "the",
          "start": 543.85,
          "end": 544.037
        },
        {
          "word": "big",
          "start": 544.037,
          "end": 544.224
        },
        {
          "word": "minds",
          "start": 544.224,
          "end": 544.535
        },
        {
          "word": "of",
          "start": 544.535,
          "end": 544.66
        },
        {
          "word": "the",
          "start": 544.66,
          "end": 544.846
        },
        {
          "word": "day.",
          "start": 544.846,
          "end": 545.17
        }
      ]
    },
    {
      "orderIndex": 129,
      "startTime": 545.26,
      "endTime": 551.17,
      "text": "He hired the best minds money could find and the market conditions were fantastic.",
      "translationVi": "Ông ấy thuê những bộ óc xuất chúng nhất mà tiền có thể mua được và điều kiện thị trường lúc đó thật tuyệt vời.",
      "ipaUs": "/hi ˈhaɪərd ðə bɛst maɪndz ˈmʌni kʊd faɪnd ənd ðə ˈmɑrkət kənˈdɪʃənz wɜr fænˈtæstɪk/",
      "properNouns": [],
      "keywords": [
        "hired",
        "market conditions"
      ],
      "explanationAi": "Câu này sử dụng lối nói cường điệu 'the best minds money could find' để nhấn mạnh tiềm lực tài chính mạnh mẽ.",
      "tokenCount": 14,
      "wordTimings": [
        {
          "word": "He",
          "start": 545.26,
          "end": 545.428
        },
        {
          "word": "hired",
          "start": 545.428,
          "end": 545.849
        },
        {
          "word": "the",
          "start": 545.849,
          "end": 546.102
        },
        {
          "word": "best",
          "start": 546.102,
          "end": 546.439
        },
        {
          "word": "minds",
          "start": 546.439,
          "end": 546.86
        },
        {
          "word": "money",
          "start": 546.86,
          "end": 547.281
        },
        {
          "word": "could",
          "start": 547.281,
          "end": 547.701
        },
        {
          "word": "find",
          "start": 547.701,
          "end": 548.038
        },
        {
          "word": "and",
          "start": 548.038,
          "end": 548.291
        },
        {
          "word": "the",
          "start": 548.291,
          "end": 548.543
        },
        {
          "word": "market",
          "start": 548.543,
          "end": 549.048
        },
        {
          "word": "conditions",
          "start": 549.048,
          "end": 549.89
        },
        {
          "word": "were",
          "start": 549.89,
          "end": 550.227
        },
        {
          "word": "fantastic.",
          "start": 550.227,
          "end": 551.17
        }
      ]
    },
    {
      "orderIndex": 130,
      "startTime": 551.26,
      "endTime": 556.17,
      "text": "The New York Times followed him around everywhere, and everyone was rooting for Langley.",
      "translationVi": "The New York Times theo sát ông ấy đi khắp mọi nơi, và ai cũng cổ vũ cho Langley.",
      "ipaUs": "/ðə nu jɔrk taɪmz ˈfɑloʊd hɪm əˈraʊnd ˈɛvriˌwɛr, ənd ˈɛvriˌwʌn wəz ˈrutɪŋ fɔr ˈlæŋli/",
      "properNouns": [
        "The New York Times",
        "Langley"
      ],
      "keywords": [
        "followed around",
        "rooting for"
      ],
      "explanationAi": "Cụm từ 'root for someone' là thành ngữ chỉ hành động cổ vũ, ủng hộ ai đó thành công.",
      "tokenCount": 14,
      "wordTimings": [
        {
          "word": "The",
          "start": 551.26,
          "end": 551.453
        },
        {
          "word": "New",
          "start": 551.453,
          "end": 551.646
        },
        {
          "word": "York",
          "start": 551.646,
          "end": 551.903
        },
        {
          "word": "Times",
          "start": 551.903,
          "end": 552.224
        },
        {
          "word": "followed",
          "start": 552.224,
          "end": 552.738
        },
        {
          "word": "him",
          "start": 552.738,
          "end": 552.931
        },
        {
          "word": "around",
          "start": 552.931,
          "end": 553.317
        },
        {
          "word": "everywhere,",
          "start": 553.317,
          "end": 554.036
        },
        {
          "word": "and",
          "start": 554.036,
          "end": 554.229
        },
        {
          "word": "everyone",
          "start": 554.229,
          "end": 554.743
        },
        {
          "word": "was",
          "start": 554.743,
          "end": 554.936
        },
        {
          "word": "rooting",
          "start": 554.936,
          "end": 555.386
        },
        {
          "word": "for",
          "start": 555.386,
          "end": 555.579
        },
        {
          "word": "Langley.",
          "start": 555.579,
          "end": 556.17
        }
      ]
    },
    {
      "orderIndex": 131,
      "startTime": 556.26,
      "endTime": 559.26,
      "text": "Then how come we've never heard of Samuel Pierpont Langley?",
      "translationVi": "Vậy sao chúng ta chưa bao giờ nghe nói về Samuel Pierpont Langley?",
      "ipaUs": "/ðɛn haʊ kʌm wiv ˈnɛvər hɜrd ʌv ˈsæmyuəl ˈpɪrpɑnt ˈlæŋli/",
      "properNouns": [
        "Samuel Pierpont Langley"
      ],
      "keywords": [
        "how come",
        "heard of"
      ],
      "explanationAi": "'How come' là cách nói thông dụng thay cho 'Why' để hỏi lý do một cách tự nhiên.",
      "tokenCount": 10,
      "wordTimings": [
        {
          "word": "Then",
          "start": 556.26,
          "end": 556.499
        },
        {
          "word": "how",
          "start": 556.499,
          "end": 556.678
        },
        {
          "word": "come",
          "start": 556.678,
          "end": 556.917
        },
        {
          "word": "we've",
          "start": 556.917,
          "end": 557.156
        },
        {
          "word": "never",
          "start": 557.156,
          "end": 557.455
        },
        {
          "word": "heard",
          "start": 557.455,
          "end": 557.754
        },
        {
          "word": "of",
          "start": 557.754,
          "end": 557.874
        },
        {
          "word": "Samuel",
          "start": 557.874,
          "end": 558.232
        },
        {
          "word": "Pierpont",
          "start": 558.232,
          "end": 558.71
        },
        {
          "word": "Langley?",
          "start": 558.71,
          "end": 559.26
        }
      ]
    },
    {
      "orderIndex": 132,
      "startTime": 559.76,
      "endTime": 561.89,
      "text": "A few hundred miles away in Dayton, Ohio,",
      "translationVi": "Cách đó vài trăm dặm ở Dayton, Ohio,",
      "ipaUs": "/ə fyu ˈhʌndrəd maɪlz əˈweɪ ɪn ˈdeɪtən, oʊˈhaɪoʊ/",
      "properNouns": [
        "Dayton",
        "Ohio"
      ],
      "keywords": [
        "hundred miles away"
      ],
      "explanationAi": "Giới thiệu một địa điểm mới bằng khoảng cách và tên địa danh cụ thể.",
      "tokenCount": 8,
      "wordTimings": [
        {
          "word": "A",
          "start": 559.76,
          "end": 559.834
        },
        {
          "word": "few",
          "start": 559.834,
          "end": 560.019
        },
        {
          "word": "hundred",
          "start": 560.019,
          "end": 560.449
        },
        {
          "word": "miles",
          "start": 560.449,
          "end": 560.757
        },
        {
          "word": "away",
          "start": 560.757,
          "end": 561.004
        },
        {
          "word": "in",
          "start": 561.004,
          "end": 561.127
        },
        {
          "word": "Dayton,",
          "start": 561.127,
          "end": 561.57
        },
        {
          "word": "Ohio,",
          "start": 561.57,
          "end": 561.89
        }
      ]
    },
    {
      "orderIndex": 133,
      "startTime": 562.82,
      "endTime": 564.17,
      "text": "Orville and Wilbur Wright,",
      "translationVi": "Orville và Wilbur Wright,",
      "ipaUs": "/ˈɔrvɪl ənd ˈwɪlbər raɪt/",
      "properNouns": [
        "Orville",
        "Wilbur Wright"
      ],
      "keywords": [
        "Wright brothers"
      ],
      "explanationAi": "Nhắc đến hai anh em nhà Wright, những người phát minh ra máy bay.",
      "tokenCount": 4,
      "wordTimings": [
        {
          "word": "Orville",
          "start": 562.82,
          "end": 563.227
        },
        {
          "word": "and",
          "start": 563.227,
          "end": 563.402
        },
        {
          "word": "Wilbur",
          "start": 563.402,
          "end": 563.751
        },
        {
          "word": "Wright,",
          "start": 563.751,
          "end": 564.17
        }
      ]
    },
    {
      "orderIndex": 134,
      "startTime": 564.26,
      "endTime": 568.17,
      "text": "they had none of what we consider to be the recipe for success.",
      "translationVi": "họ không có bất cứ thứ gì mà chúng ta coi là bí quyết để thành công.",
      "ipaUs": "/ðeɪ hæd nʌn ʌv wʌt wi kənˈsɪdər tu bi ðə ˈrɛsəpi fɔr səkˈsɛs/",
      "properNouns": [],
      "keywords": [
        "none of",
        "recipe for success"
      ],
      "explanationAi": "'Recipe for success' là một ẩn dụ thú vị chỉ công thức hoặc bí quyết dẫn đến thành công.",
      "tokenCount": 13,
      "wordTimings": [
        {
          "word": "they",
          "start": 564.26,
          "end": 564.56
        },
        {
          "word": "had",
          "start": 564.56,
          "end": 564.784
        },
        {
          "word": "none",
          "start": 564.784,
          "end": 565.084
        },
        {
          "word": "of",
          "start": 565.084,
          "end": 565.234
        },
        {
          "word": "what",
          "start": 565.234,
          "end": 565.533
        },
        {
          "word": "we",
          "start": 565.533,
          "end": 565.683
        },
        {
          "word": "consider",
          "start": 565.683,
          "end": 566.282
        },
        {
          "word": "to",
          "start": 566.282,
          "end": 566.432
        },
        {
          "word": "be",
          "start": 566.432,
          "end": 566.582
        },
        {
          "word": "the",
          "start": 566.582,
          "end": 566.807
        },
        {
          "word": "recipe",
          "start": 566.807,
          "end": 567.256
        },
        {
          "word": "for",
          "start": 567.256,
          "end": 567.481
        },
        {
          "word": "success.",
          "start": 567.481,
          "end": 568.17
        }
      ]
    },
    {
      "orderIndex": 135,
      "startTime": 568.26,
      "endTime": 573.43,
      "text": "They had no money; they paid for their dream with the proceeds from their bicycle shop.",
      "translationVi": "Họ chẳng có tiền; họ tự trả tiền cho giấc mơ của mình bằng lợi nhuận từ cửa hàng xe đạp của họ.",
      "ipaUs": "/ðeɪ hæd noʊ ˈmʌni; ðeɪ peɪd fɔr ðɛr drim wɪð ðə ˈproʊsidz frʌm ðɛr ˈbaɪsɪkəl ʃɑp/",
      "properNouns": [],
      "keywords": [
        "proceeds",
        "bicycle shop"
      ],
      "explanationAi": "'Proceeds' chỉ tiền thu được từ việc kinh doanh hoặc bán hàng.",
      "tokenCount": 16,
      "wordTimings": [
        {
          "word": "They",
          "start": 568.26,
          "end": 568.542
        },
        {
          "word": "had",
          "start": 568.542,
          "end": 568.753
        },
        {
          "word": "no",
          "start": 568.753,
          "end": 568.894
        },
        {
          "word": "money;",
          "start": 568.894,
          "end": 569.331
        },
        {
          "word": "they",
          "start": 569.331,
          "end": 569.612
        },
        {
          "word": "paid",
          "start": 569.612,
          "end": 569.894
        },
        {
          "word": "for",
          "start": 569.894,
          "end": 570.105
        },
        {
          "word": "their",
          "start": 570.105,
          "end": 570.458
        },
        {
          "word": "dream",
          "start": 570.458,
          "end": 570.81
        },
        {
          "word": "with",
          "start": 570.81,
          "end": 571.092
        },
        {
          "word": "the",
          "start": 571.092,
          "end": 571.303
        },
        {
          "word": "proceeds",
          "start": 571.303,
          "end": 571.866
        },
        {
          "word": "from",
          "start": 571.866,
          "end": 572.148
        },
        {
          "word": "their",
          "start": 572.148,
          "end": 572.5
        },
        {
          "word": "bicycle",
          "start": 572.5,
          "end": 572.993
        },
        {
          "word": "shop.",
          "start": 572.993,
          "end": 573.43
        }
      ]
    },
    {
      "orderIndex": 136,
      "startTime": 573.52,
      "endTime": 577.17,
      "text": "Not a single person on the Wright brothers' team had a college education,",
      "translationVi": "Không một ai trong đội của anh em nhà Wright có bằng đại học,",
      "ipaUs": "/nɑt ə ˈsɪŋɡəl ˈpɜrsən ɑn ðə raɪt ˈbrʌðərz tim hæd ə ˈkɑlɪʤ ˌɛʤəˈkeɪʃən/",
      "properNouns": [
        "Wright brothers"
      ],
      "keywords": [
        "single person",
        "college education"
      ],
      "explanationAi": "Cụm từ 'not a single person' nhấn mạnh sự phủ định hoàn toàn.",
      "tokenCount": 13,
      "wordTimings": [
        {
          "word": "Not",
          "start": 573.52,
          "end": 573.701
        },
        {
          "word": "a",
          "start": 573.701,
          "end": 573.773
        },
        {
          "word": "single",
          "start": 573.773,
          "end": 574.134
        },
        {
          "word": "person",
          "start": 574.134,
          "end": 574.496
        },
        {
          "word": "on",
          "start": 574.496,
          "end": 574.616
        },
        {
          "word": "the",
          "start": 574.616,
          "end": 574.797
        },
        {
          "word": "Wright",
          "start": 574.797,
          "end": 575.158
        },
        {
          "word": "brothers'",
          "start": 575.158,
          "end": 575.64
        },
        {
          "word": "team",
          "start": 575.64,
          "end": 575.881
        },
        {
          "word": "had",
          "start": 575.881,
          "end": 576.062
        },
        {
          "word": "a",
          "start": 576.062,
          "end": 576.134
        },
        {
          "word": "college",
          "start": 576.134,
          "end": 576.556
        },
        {
          "word": "education,",
          "start": 576.556,
          "end": 577.17
        }
      ]
    },
    {
      "orderIndex": 137,
      "startTime": 577.26,
      "endTime": 579.17,
      "text": "not even Orville or Wilbur.",
      "translationVi": "ngay cả Orville hay Wilbur cũng không.",
      "ipaUs": "/nɑt ˈivən ˈɔrvɪl ɔr ˈwɪlbər/",
      "properNouns": [
        "Orville",
        "Wilbur"
      ],
      "keywords": [
        "not even"
      ],
      "explanationAi": "Nhấn mạnh thêm rằng ngay cả hai nhà sáng lập cũng không có bằng đại học.",
      "tokenCount": 5,
      "wordTimings": [
        {
          "word": "not",
          "start": 577.26,
          "end": 577.497
        },
        {
          "word": "even",
          "start": 577.497,
          "end": 577.812
        },
        {
          "word": "Orville",
          "start": 577.812,
          "end": 578.365
        },
        {
          "word": "or",
          "start": 578.365,
          "end": 578.523
        },
        {
          "word": "Wilbur.",
          "start": 578.523,
          "end": 579.17
        }
      ]
    },
    {
      "orderIndex": 138,
      "startTime": 579.26,
      "endTime": 582.17,
      "text": "And The New York Times followed them around nowhere.",
      "translationVi": "Và The New York Times chẳng thèm theo chân họ đi đâu cả.",
      "ipaUs": "/ænd ðə nu jɔrk taɪmz ˈfɑloʊd ðɛm əˈraʊnd ˈnoʊˌwɛr/",
      "properNouns": [
        "The New York Times"
      ],
      "keywords": [
        "followed around nowhere"
      ],
      "explanationAi": "Câu chơi chữ đối lập hài hước với câu nói về Langley trước đó ('followed him around everywhere').",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "And",
          "start": 579.26,
          "end": 579.453
        },
        {
          "word": "The",
          "start": 579.453,
          "end": 579.646
        },
        {
          "word": "New",
          "start": 579.646,
          "end": 579.839
        },
        {
          "word": "York",
          "start": 579.839,
          "end": 580.097
        },
        {
          "word": "Times",
          "start": 580.097,
          "end": 580.419
        },
        {
          "word": "followed",
          "start": 580.419,
          "end": 580.934
        },
        {
          "word": "them",
          "start": 580.934,
          "end": 581.191
        },
        {
          "word": "around",
          "start": 581.191,
          "end": 581.578
        },
        {
          "word": "nowhere.",
          "start": 581.578,
          "end": 582.17
        }
      ]
    },
    {
      "orderIndex": 139,
      "startTime": 582.26,
      "endTime": 588.17,
      "text": "The difference was, Orville and Wilbur were driven by a cause, by a purpose, by a belief.",
      "translationVi": "Sự khác biệt là Orville và Wilbur được thúc đẩy bởi một sứ mệnh, bởi một mục đích, bởi một niềm tin.",
      "ipaUs": "/ðə ˈdɪfərəns wəz, ˈɔrvɪl ənd ˈwɪlbər wɜr ˈdrɪvən baɪ ə kɔz, baɪ ə ˈpɜrpəs, baɪ ə bɪˈlif/",
      "properNouns": [
        "Orville",
        "Wilbur"
      ],
      "keywords": [
        "driven by",
        "cause",
        "belief"
      ],
      "explanationAi": "Cấu trúc 'driven by' (được thúc đẩy/dẫn dắt bởi) dùng để chỉ động lực cốt lõi làm nên hành động của họ.",
      "tokenCount": 17,
      "wordTimings": [
        {
          "word": "The",
          "start": 582.26,
          "end": 582.495
        },
        {
          "word": "difference",
          "start": 582.495,
          "end": 583.279
        },
        {
          "word": "was,",
          "start": 583.279,
          "end": 583.608
        },
        {
          "word": "Orville",
          "start": 583.608,
          "end": 584.157
        },
        {
          "word": "and",
          "start": 584.157,
          "end": 584.392
        },
        {
          "word": "Wilbur",
          "start": 584.392,
          "end": 584.862
        },
        {
          "word": "were",
          "start": 584.862,
          "end": 585.176
        },
        {
          "word": "driven",
          "start": 585.176,
          "end": 585.646
        },
        {
          "word": "by",
          "start": 585.646,
          "end": 585.803
        },
        {
          "word": "a",
          "start": 585.803,
          "end": 585.897
        },
        {
          "word": "cause,",
          "start": 585.897,
          "end": 586.383
        },
        {
          "word": "by",
          "start": 586.383,
          "end": 586.54
        },
        {
          "word": "a",
          "start": 586.54,
          "end": 586.634
        },
        {
          "word": "purpose,",
          "start": 586.634,
          "end": 587.276
        },
        {
          "word": "by",
          "start": 587.276,
          "end": 587.433
        },
        {
          "word": "a",
          "start": 587.433,
          "end": 587.527
        },
        {
          "word": "belief.",
          "start": 587.527,
          "end": 588.17
        }
      ]
    },
    {
      "orderIndex": 140,
      "startTime": 588.26,
      "endTime": 592.17,
      "text": "They believed that if they could figure out this flying machine,",
      "translationVi": "Họ tin rằng nếu họ có thể tìm ra cách chế tạo cỗ máy bay này,",
      "ipaUs": "/ðeɪ bɪˈlivd ðæt ɪf ðeɪ kʊd ˈfɪɡjər aʊt ðɪs ˈflaɪɪŋ məˈʃin/",
      "properNouns": [],
      "keywords": [
        "figure out",
        "flying machine"
      ],
      "explanationAi": "'Figure out' là cụm động từ rất phổ biến, nghĩa là tìm ra, hiểu rõ hoặc giải quyết vấn đề.",
      "tokenCount": 11,
      "wordTimings": [
        {
          "word": "They",
          "start": 588.26,
          "end": 588.549
        },
        {
          "word": "believed",
          "start": 588.549,
          "end": 589.126
        },
        {
          "word": "that",
          "start": 589.126,
          "end": 589.414
        },
        {
          "word": "if",
          "start": 589.414,
          "end": 589.559
        },
        {
          "word": "they",
          "start": 589.559,
          "end": 589.847
        },
        {
          "word": "could",
          "start": 589.847,
          "end": 590.208
        },
        {
          "word": "figure",
          "start": 590.208,
          "end": 590.641
        },
        {
          "word": "out",
          "start": 590.641,
          "end": 590.857
        },
        {
          "word": "this",
          "start": 590.857,
          "end": 591.146
        },
        {
          "word": "flying",
          "start": 591.146,
          "end": 591.578
        },
        {
          "word": "machine,",
          "start": 591.578,
          "end": 592.17
        }
      ]
    },
    {
      "orderIndex": 141,
      "startTime": 592.26,
      "endTime": 594.06,
      "text": "it'll change the course of the world.",
      "translationVi": "nó sẽ thay đổi cục diện thế giới.",
      "ipaUs": "/ˈɪtəl ʧeɪndʒ ðə kɔrs ʌv ðə wɜrld/",
      "properNouns": [],
      "keywords": [
        "change the course"
      ],
      "explanationAi": "Cụm từ 'change the course of' mang ý nghĩa thay đổi hướng đi hoặc lịch sử của một sự việc/thế giới.",
      "tokenCount": 7,
      "wordTimings": [
        {
          "word": "it'll",
          "start": 592.26,
          "end": 592.491
        },
        {
          "word": "change",
          "start": 592.491,
          "end": 592.837
        },
        {
          "word": "the",
          "start": 592.837,
          "end": 593.01
        },
        {
          "word": "course",
          "start": 593.01,
          "end": 593.356
        },
        {
          "word": "of",
          "start": 593.356,
          "end": 593.472
        },
        {
          "word": "the",
          "start": 593.472,
          "end": 593.645
        },
        {
          "word": "world.",
          "start": 593.645,
          "end": 594.06
        }
      ]
    },
    {
      "orderIndex": 142,
      "startTime": 595.66,
      "endTime": 597.53,
      "text": "Samuel Pierpont Langley was different.",
      "translationVi": "Samuel Pierpont Langley thì khác.",
      "ipaUs": "/ˈsæmyuəl ˈpɪrpɑnt ˈlæŋli wəz ˈdɪfərənt/",
      "properNouns": [
        "Samuel Pierpont Langley"
      ],
      "keywords": [
        "different"
      ],
      "explanationAi": "Dùng để chuyển ý sang nhân vật đối lập để so sánh động lực hoạt động.",
      "tokenCount": 5,
      "wordTimings": [
        {
          "word": "Samuel",
          "start": 595.66,
          "end": 595.979
        },
        {
          "word": "Pierpont",
          "start": 595.979,
          "end": 596.404
        },
        {
          "word": "Langley",
          "start": 596.404,
          "end": 596.776
        },
        {
          "word": "was",
          "start": 596.776,
          "end": 596.935
        },
        {
          "word": "different.",
          "start": 596.935,
          "end": 597.53
        }
      ]
    },
    {
      "orderIndex": 143,
      "startTime": 597.62,
      "endTime": 600.17,
      "text": "He wanted to be rich, and he wanted to be famous.",
      "translationVi": "Ông ấy muốn giàu có và muốn nổi tiếng.",
      "ipaUs": "/hi ˈwɑntɪd tu bi rɪʧ, ənd hi ˈwɑntɪd tu bi ˈfeɪməs/",
      "properNouns": [],
      "keywords": [
        "rich",
        "famous"
      ],
      "explanationAi": "Miêu tả mục đích cá nhân mang tính vật chất và danh vọng của Langley.",
      "tokenCount": 11,
      "wordTimings": [
        {
          "word": "He",
          "start": 597.62,
          "end": 597.746
        },
        {
          "word": "wanted",
          "start": 597.746,
          "end": 598.125
        },
        {
          "word": "to",
          "start": 598.125,
          "end": 598.251
        },
        {
          "word": "be",
          "start": 598.251,
          "end": 598.377
        },
        {
          "word": "rich,",
          "start": 598.377,
          "end": 598.706
        },
        {
          "word": "and",
          "start": 598.706,
          "end": 598.895
        },
        {
          "word": "he",
          "start": 598.895,
          "end": 599.021
        },
        {
          "word": "wanted",
          "start": 599.021,
          "end": 599.4
        },
        {
          "word": "to",
          "start": 599.4,
          "end": 599.526
        },
        {
          "word": "be",
          "start": 599.526,
          "end": 599.652
        },
        {
          "word": "famous.",
          "start": 599.652,
          "end": 600.17
        }
      ]
    },
    {
      "orderIndex": 144,
      "startTime": 600.26,
      "endTime": 602.17,
      "text": "He was in pursuit of the result.",
      "translationVi": "Ông ấy theo đuổi kết quả trước mắt.",
      "ipaUs": "/hi wəz ɪn pərˈsut ʌv ðə rɪˈzʌlt/",
      "properNouns": [],
      "keywords": [
        "in pursuit of",
        "result"
      ],
      "explanationAi": "Cụm từ 'in pursuit of' mang ý nghĩa đang theo đuổi hoặc tìm kiếm một mục tiêu nào đó.",
      "tokenCount": 7,
      "wordTimings": [
        {
          "word": "He",
          "start": 600.26,
          "end": 600.4
        },
        {
          "word": "was",
          "start": 600.4,
          "end": 600.611
        },
        {
          "word": "in",
          "start": 600.611,
          "end": 600.752
        },
        {
          "word": "pursuit",
          "start": 600.752,
          "end": 601.243
        },
        {
          "word": "of",
          "start": 601.243,
          "end": 601.384
        },
        {
          "word": "the",
          "start": 601.384,
          "end": 601.594
        },
        {
          "word": "result.",
          "start": 601.594,
          "end": 602.17
        }
      ]
    },
    {
      "orderIndex": 145,
      "startTime": 602.26,
      "endTime": 604.17,
      "text": "He was in pursuit of the riches.",
      "translationVi": "Ông ấy theo đuổi sự giàu có.",
      "ipaUs": "/hi wʌz ɪn pərˈsuːt ʌv ðə ˈrɪtʃɪz/",
      "properNouns": [],
      "keywords": [
        "pursuit",
        "riches"
      ],
      "explanationAi": "Cụm từ 'in pursuit of' có nghĩa là 'theo đuổi cái gì đó'. 'Riches' chỉ sự giàu sang, tài sản.",
      "tokenCount": 7,
      "wordTimings": [
        {
          "word": "He",
          "start": 602.26,
          "end": 602.4
        },
        {
          "word": "was",
          "start": 602.4,
          "end": 602.611
        },
        {
          "word": "in",
          "start": 602.611,
          "end": 602.752
        },
        {
          "word": "pursuit",
          "start": 602.752,
          "end": 603.243
        },
        {
          "word": "of",
          "start": 603.243,
          "end": 603.384
        },
        {
          "word": "the",
          "start": 603.384,
          "end": 603.594
        },
        {
          "word": "riches.",
          "start": 603.594,
          "end": 604.17
        }
      ]
    },
    {
      "orderIndex": 146,
      "startTime": 604.26,
      "endTime": 606.13,
      "text": "And lo and behold, look what happened.",
      "translationVi": "Và kìa, hãy nhìn xem điều gì đã xảy ra.",
      "ipaUs": "/ænd loʊ ənd bɪˈhoʊld, lʊk wʌt ˈhæpənd/",
      "properNouns": [],
      "keywords": [
        "lo and behold"
      ],
      "explanationAi": "Thành ngữ 'lo and behold' dùng để thu hút sự chú ý khi kể về một sự việc đáng ngạc nhiên xảy ra.",
      "tokenCount": 7,
      "wordTimings": [
        {
          "word": "And",
          "start": 604.26,
          "end": 604.428
        },
        {
          "word": "lo",
          "start": 604.428,
          "end": 604.54
        },
        {
          "word": "and",
          "start": 604.54,
          "end": 604.708
        },
        {
          "word": "behold,",
          "start": 604.708,
          "end": 605.111
        },
        {
          "word": "look",
          "start": 605.111,
          "end": 605.335
        },
        {
          "word": "what",
          "start": 605.335,
          "end": 605.559
        },
        {
          "word": "happened.",
          "start": 605.559,
          "end": 606.13
        }
      ]
    },
    {
      "orderIndex": 147,
      "startTime": 606.22,
      "endTime": 609.7,
      "text": "The people who believed in the Wright brothers' dream",
      "translationVi": "Những người tin tưởng vào giấc mơ của anh em nhà Wright",
      "ipaUs": "/ðə ˈpipəl hu bɪˈlivd ɪn ðə raɪt ˈbrʌðərz drim/",
      "properNouns": [
        "Wright brothers"
      ],
      "keywords": [
        "Wright brothers",
        "dream"
      ],
      "explanationAi": "Cấu trúc mệnh đề quan hệ 'who believed in...' bổ nghĩa cho 'the people'. 'Wright brothers' là danh từ riêng chỉ hai nhà tiên phong hàng không.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "The",
          "start": 606.22,
          "end": 606.457
        },
        {
          "word": "people",
          "start": 606.457,
          "end": 606.932
        },
        {
          "word": "who",
          "start": 606.932,
          "end": 607.169
        },
        {
          "word": "believed",
          "start": 607.169,
          "end": 607.802
        },
        {
          "word": "in",
          "start": 607.802,
          "end": 607.96
        },
        {
          "word": "the",
          "start": 607.96,
          "end": 608.197
        },
        {
          "word": "Wright",
          "start": 608.197,
          "end": 608.672
        },
        {
          "word": "brothers'",
          "start": 608.672,
          "end": 609.305
        },
        {
          "word": "dream",
          "start": 609.305,
          "end": 609.7
        }
      ]
    },
    {
      "orderIndex": 148,
      "startTime": 609.79,
      "endTime": 612.17,
      "text": "worked with them with blood and sweat and tears.",
      "translationVi": "đã làm việc cùng họ với tất cả máu, mồ hôi và nước mắt.",
      "ipaUs": "/wɜrkt wɪð ðɛm wɪð blʌd ənd swɛt ənd tɪrz/",
      "properNouns": [],
      "keywords": [
        "blood and sweat and tears"
      ],
      "explanationAi": "Thành ngữ 'blood, sweat and tears' diễn tả sự nỗ lực cực kỳ lớn, sự hy sinh và lao động vất vả.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "worked",
          "start": 609.79,
          "end": 610.137
        },
        {
          "word": "with",
          "start": 610.137,
          "end": 610.368
        },
        {
          "word": "them",
          "start": 610.368,
          "end": 610.599
        },
        {
          "word": "with",
          "start": 610.599,
          "end": 610.83
        },
        {
          "word": "blood",
          "start": 610.83,
          "end": 611.119
        },
        {
          "word": "and",
          "start": 611.119,
          "end": 611.292
        },
        {
          "word": "sweat",
          "start": 611.292,
          "end": 611.581
        },
        {
          "word": "and",
          "start": 611.581,
          "end": 611.754
        },
        {
          "word": "tears.",
          "start": 611.754,
          "end": 612.17
        }
      ]
    },
    {
      "orderIndex": 149,
      "startTime": 612.26,
      "endTime": 614.17,
      "text": "The others just worked for the paycheck.",
      "translationVi": "Những người khác chỉ làm việc vì tiền lương.",
      "ipaUs": "/ði ˈʌðərz dʒʌst wɜrkt fɔr ðə ˈpeɪˌtʃɛk/",
      "properNouns": [],
      "keywords": [
        "paycheck"
      ],
      "explanationAi": "Từ 'paycheck' dùng để chỉ tiền lương hoặc thu nhập nhận được từ công việc, ngụ ý làm việc chỉ vì tiền thay vì đam mê.",
      "tokenCount": 7,
      "wordTimings": [
        {
          "word": "The",
          "start": 612.26,
          "end": 612.423
        },
        {
          "word": "others",
          "start": 612.423,
          "end": 612.748
        },
        {
          "word": "just",
          "start": 612.748,
          "end": 612.965
        },
        {
          "word": "worked",
          "start": 612.965,
          "end": 613.291
        },
        {
          "word": "for",
          "start": 613.291,
          "end": 613.454
        },
        {
          "word": "the",
          "start": 613.454,
          "end": 613.617
        },
        {
          "word": "paycheck.",
          "start": 613.617,
          "end": 614.17
        }
      ]
    },
    {
      "orderIndex": 150,
      "startTime": 614.26,
      "endTime": 617.4,
      "text": "They tell stories of how every time the Wright brothers went out,",
      "translationVi": "Họ kể những câu chuyện về việc mỗi lần anh em nhà Wright xuất phát,",
      "ipaUs": "/ðe tɛl ˈstɔriz ʌv haʊ ˈɛvri taɪm ðə raɪt ˈbrʌðərz wɛnt aʊt/",
      "properNouns": [
        "Wright brothers"
      ],
      "keywords": [
        "went out",
        "stories"
      ],
      "explanationAi": "Cụm 'every time' được dùng như một liên từ chỉ thời gian để giới thiệu một hành động lặp đi lặp lại.",
      "tokenCount": 12,
      "wordTimings": [
        {
          "word": "They",
          "start": 614.26,
          "end": 614.492
        },
        {
          "word": "tell",
          "start": 614.492,
          "end": 614.723
        },
        {
          "word": "stories",
          "start": 614.723,
          "end": 615.129
        },
        {
          "word": "of",
          "start": 615.129,
          "end": 615.245
        },
        {
          "word": "how",
          "start": 615.245,
          "end": 615.419
        },
        {
          "word": "every",
          "start": 615.419,
          "end": 615.708
        },
        {
          "word": "time",
          "start": 615.708,
          "end": 615.94
        },
        {
          "word": "the",
          "start": 615.94,
          "end": 616.114
        },
        {
          "word": "Wright",
          "start": 616.114,
          "end": 616.461
        },
        {
          "word": "brothers",
          "start": 616.461,
          "end": 616.925
        },
        {
          "word": "went",
          "start": 616.925,
          "end": 617.157
        },
        {
          "word": "out,",
          "start": 617.157,
          "end": 617.4
        }
      ]
    },
    {
      "orderIndex": 151,
      "startTime": 617.49,
      "endTime": 619.43,
      "text": "they would have to take five sets of parts,",
      "translationVi": "họ phải mang theo năm bộ linh kiện thay thế,",
      "ipaUs": "/ðe wʊd həv tu teɪk faɪv sɛts ʌv părts/",
      "properNouns": [],
      "keywords": [
        "sets of parts"
      ],
      "explanationAi": "Trợ động từ 'would' ở đây diễn tả một thói quen hoặc sự việc thường xảy ra trong quá khứ.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "they",
          "start": 617.49,
          "end": 617.71
        },
        {
          "word": "would",
          "start": 617.71,
          "end": 617.986
        },
        {
          "word": "have",
          "start": 617.986,
          "end": 618.206
        },
        {
          "word": "to",
          "start": 618.206,
          "end": 618.317
        },
        {
          "word": "take",
          "start": 618.317,
          "end": 618.537
        },
        {
          "word": "five",
          "start": 618.537,
          "end": 618.758
        },
        {
          "word": "sets",
          "start": 618.758,
          "end": 618.978
        },
        {
          "word": "of",
          "start": 618.978,
          "end": 619.088
        },
        {
          "word": "parts,",
          "start": 619.088,
          "end": 619.43
        }
      ]
    },
    {
      "orderIndex": 152,
      "startTime": 619.52,
      "endTime": 622.52,
      "text": "because that's how many times they would crash before supper.",
      "translationVi": "bởi vì đó là số lần họ sẽ bị rơi máy bay trước bữa tối.",
      "ipaUs": "/bɪˈkəz ðæts haʊ ˈmɛni taɪmz ðe wʊd kræʃ bɪˈfɔr ˈsʌpər/",
      "properNouns": [],
      "keywords": [
        "crash",
        "supper"
      ],
      "explanationAi": "Từ 'supper' là một từ trang trọng hoặc mang tính truyền thống để chỉ bữa ăn tối.",
      "tokenCount": 10,
      "wordTimings": [
        {
          "word": "because",
          "start": 619.52,
          "end": 619.922
        },
        {
          "word": "that's",
          "start": 619.922,
          "end": 620.21
        },
        {
          "word": "how",
          "start": 620.21,
          "end": 620.382
        },
        {
          "word": "many",
          "start": 620.382,
          "end": 620.612
        },
        {
          "word": "times",
          "start": 620.612,
          "end": 620.899
        },
        {
          "word": "they",
          "start": 620.899,
          "end": 621.129
        },
        {
          "word": "would",
          "start": 621.129,
          "end": 621.417
        },
        {
          "word": "crash",
          "start": 621.417,
          "end": 621.704
        },
        {
          "word": "before",
          "start": 621.704,
          "end": 622.049
        },
        {
          "word": "supper.",
          "start": 622.049,
          "end": 622.52
        }
      ]
    },
    {
      "orderIndex": 153,
      "startTime": 623.92,
      "endTime": 630.17,
      "text": "And, eventually, on December 17th, 1903, the Wright brothers took flight,",
      "translationVi": "Và cuối cùng, vào ngày 17 tháng 12 năm 1903, anh em nhà Wright đã thực hiện chuyến bay thành công,",
      "ipaUs": "/ænd, ɪˈvɛntʃuəli, ɑn dɪˈsɛmbər ˈsɛvˈtinθ, naɪnˈtin oʊ ˈθri, ðə raɪt ˈbrʌðərz tʊk flaɪt/",
      "properNouns": [
        "Wright brothers",
        "December"
      ],
      "keywords": [
        "eventually",
        "took flight"
      ],
      "explanationAi": "Cụm từ 'took flight' có nghĩa là cất cánh hoặc thực hiện chuyến bay đầu tiên.",
      "tokenCount": 11,
      "wordTimings": [
        {
          "word": "And,",
          "start": 623.92,
          "end": 624.33
        },
        {
          "word": "eventually,",
          "start": 624.33,
          "end": 625.424
        },
        {
          "word": "on",
          "start": 625.424,
          "end": 625.619
        },
        {
          "word": "December",
          "start": 625.619,
          "end": 626.4
        },
        {
          "word": "17th,",
          "start": 626.4,
          "end": 626.908
        },
        {
          "word": "1903,",
          "start": 626.908,
          "end": 627.416
        },
        {
          "word": "the",
          "start": 627.416,
          "end": 627.709
        },
        {
          "word": "Wright",
          "start": 627.709,
          "end": 628.295
        },
        {
          "word": "brothers",
          "start": 628.295,
          "end": 629.076
        },
        {
          "word": "took",
          "start": 629.076,
          "end": 629.467
        },
        {
          "word": "flight,",
          "start": 629.467,
          "end": 630.17
        }
      ]
    },
    {
      "orderIndex": 154,
      "startTime": 630.26,
      "endTime": 632.23,
      "text": "and no one was there to even experience it.",
      "translationVi": "và không có ai ở đó để thậm chí chứng kiến điều đó.",
      "ipaUs": "/ænd noʊ wʌn wɪz ðɛr tu ˈivən ɪkˈspɪriəns ɪt/",
      "properNouns": [],
      "keywords": [
        "experience"
      ],
      "explanationAi": "Trạng từ 'even' nhấn mạnh sự bất ngờ khi hoàn toàn vắng bóng người chứng kiến một sự kiện lịch sử.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "and",
          "start": 630.26,
          "end": 630.423
        },
        {
          "word": "no",
          "start": 630.423,
          "end": 630.532
        },
        {
          "word": "one",
          "start": 630.532,
          "end": 630.695
        },
        {
          "word": "was",
          "start": 630.695,
          "end": 630.859
        },
        {
          "word": "there",
          "start": 630.859,
          "end": 631.131
        },
        {
          "word": "to",
          "start": 631.131,
          "end": 631.24
        },
        {
          "word": "even",
          "start": 631.24,
          "end": 631.457
        },
        {
          "word": "experience",
          "start": 631.457,
          "end": 632.001
        },
        {
          "word": "it.",
          "start": 632.001,
          "end": 632.23
        }
      ]
    },
    {
      "orderIndex": 155,
      "startTime": 632.32,
      "endTime": 634.42,
      "text": "We found out about it a few days later.",
      "translationVi": "Chúng ta biết được điều đó vài ngày sau đó.",
      "ipaUs": "/wi faʊnd aʊt əˈbaʊt ɪt ə fju deɪz ˈleɪtər/",
      "properNouns": [],
      "keywords": [
        "found out"
      ],
      "explanationAi": "Cụm động từ 'find out' có nghĩa là tìm ra hoặc phát hiện thông tin mới.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "We",
          "start": 632.32,
          "end": 632.45
        },
        {
          "word": "found",
          "start": 632.45,
          "end": 632.774
        },
        {
          "word": "out",
          "start": 632.774,
          "end": 632.968
        },
        {
          "word": "about",
          "start": 632.968,
          "end": 633.292
        },
        {
          "word": "it",
          "start": 633.292,
          "end": 633.422
        },
        {
          "word": "a",
          "start": 633.422,
          "end": 633.5
        },
        {
          "word": "few",
          "start": 633.5,
          "end": 633.694
        },
        {
          "word": "days",
          "start": 633.694,
          "end": 633.953
        },
        {
          "word": "later.",
          "start": 633.953,
          "end": 634.42
        }
      ]
    },
    {
      "orderIndex": 156,
      "startTime": 636.02,
      "endTime": 639.97,
      "text": "And further proof that Langley was motivated by the wrong thing:",
      "translationVi": "Và bằng chứng bổ sung cho thấy Langley đã bị động cơ sai trái thúc đẩy:",
      "ipaUs": "/ænd ˈfɜrðər pruf ðæt ˈlæŋli wʌz ˈmoʊtəˌveɪtɪd baɪ ðə rɔŋ θɪŋ/",
      "properNouns": [
        "Langley"
      ],
      "keywords": [
        "further proof",
        "motivated"
      ],
      "explanationAi": "'Langley' là tên nhân vật (Samuel Pierpont Langley) đối lập với anh em nhà Wright trong câu chuyện.",
      "tokenCount": 11,
      "wordTimings": [
        {
          "word": "And",
          "start": 636.02,
          "end": 636.239
        },
        {
          "word": "further",
          "start": 636.239,
          "end": 636.749
        },
        {
          "word": "proof",
          "start": 636.749,
          "end": 637.113
        },
        {
          "word": "that",
          "start": 637.113,
          "end": 637.405
        },
        {
          "word": "Langley",
          "start": 637.405,
          "end": 637.915
        },
        {
          "word": "was",
          "start": 637.915,
          "end": 638.133
        },
        {
          "word": "motivated",
          "start": 638.133,
          "end": 638.789
        },
        {
          "word": "by",
          "start": 638.789,
          "end": 638.935
        },
        {
          "word": "the",
          "start": 638.935,
          "end": 639.154
        },
        {
          "word": "wrong",
          "start": 639.154,
          "end": 639.518
        },
        {
          "word": "thing:",
          "start": 639.518,
          "end": 639.97
        }
      ]
    },
    {
      "orderIndex": 157,
      "startTime": 640.06,
      "endTime": 643.37,
      "text": "the day the Wright brothers took flight, he quit.",
      "translationVi": "ngày mà anh em nhà Wright cất cánh bay lên, ông ấy đã từ bỏ.",
      "ipaUs": "/ðə deɪ ðə raɪt ˈbrʌðərz tʊk flaɪt, hi kwɪt/",
      "properNouns": [
        "Wright brothers"
      ],
      "keywords": [
        "quit"
      ],
      "explanationAi": "Động từ 'quit' ở đây chỉ hành động từ bỏ dự án khi thấy người khác đã thành công trước.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "the",
          "start": 640.06,
          "end": 640.294
        },
        {
          "word": "day",
          "start": 640.294,
          "end": 640.528
        },
        {
          "word": "the",
          "start": 640.528,
          "end": 640.763
        },
        {
          "word": "Wright",
          "start": 640.763,
          "end": 641.231
        },
        {
          "word": "brothers",
          "start": 641.231,
          "end": 641.856
        },
        {
          "word": "took",
          "start": 641.856,
          "end": 642.168
        },
        {
          "word": "flight,",
          "start": 642.168,
          "end": 642.73
        },
        {
          "word": "he",
          "start": 642.73,
          "end": 642.886
        },
        {
          "word": "quit.",
          "start": 642.886,
          "end": 643.37
        }
      ]
    },
    {
      "orderIndex": 158,
      "startTime": 643.46,
      "endTime": 647.17,
      "text": "He could have said, \"That's an amazing discovery, guys,",
      "translationVi": "Lẽ ra ông ấy có thể nói rằng, \"Đó là một phát hiện tuyệt vời, các bạn ạ,",
      "ipaUs": "/hi kʊd həv sɛd, ðæts ən əˈmeɪzɪŋ dɪˈskʌvəri, ɡaɪz/",
      "properNouns": [],
      "keywords": [
        "amazing discovery"
      ],
      "explanationAi": "Cấu trúc 'could have + V3/ed' diễn tả một khả năng hoặc hành động đã có thể xảy ra trong quá khứ nhưng thực tế lại không làm.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "He",
          "start": 643.46,
          "end": 643.623
        },
        {
          "word": "could",
          "start": 643.623,
          "end": 644.03
        },
        {
          "word": "have",
          "start": 644.03,
          "end": 644.355
        },
        {
          "word": "said,",
          "start": 644.355,
          "end": 644.778
        },
        {
          "word": "\"That's",
          "start": 644.778,
          "end": 645.185
        },
        {
          "word": "an",
          "start": 645.185,
          "end": 645.348
        },
        {
          "word": "amazing",
          "start": 645.348,
          "end": 645.917
        },
        {
          "word": "discovery,",
          "start": 645.917,
          "end": 646.747
        },
        {
          "word": "guys,",
          "start": 646.747,
          "end": 647.17
        }
      ]
    },
    {
      "orderIndex": 159,
      "startTime": 647.26,
      "endTime": 650.17,
      "text": "and I will improve upon your technology,\" but he didn't.",
      "translationVi": "và tôi sẽ cải tiến công nghệ của các anh,\" nhưng ông ấy đã không làm vậy.",
      "ipaUs": "/ænd aɪ wɪl ɪmˈpruv əˈpɑn jʊr tɛkˈnɑlədʒi,\" bʌt hi ˈdɪdənt/",
      "properNouns": [],
      "keywords": [
        "improve upon",
        "technology"
      ],
      "explanationAi": "Cụm từ 'improve upon' nghĩa là cải tiến, làm cho tốt hơn dựa trên nền tảng sẵn có.",
      "tokenCount": 10,
      "wordTimings": [
        {
          "word": "and",
          "start": 647.26,
          "end": 647.452
        },
        {
          "word": "I",
          "start": 647.452,
          "end": 647.529
        },
        {
          "word": "will",
          "start": 647.529,
          "end": 647.786
        },
        {
          "word": "improve",
          "start": 647.786,
          "end": 648.234
        },
        {
          "word": "upon",
          "start": 648.234,
          "end": 648.491
        },
        {
          "word": "your",
          "start": 648.491,
          "end": 648.747
        },
        {
          "word": "technology,\"",
          "start": 648.747,
          "end": 649.388
        },
        {
          "word": "but",
          "start": 649.388,
          "end": 649.58
        },
        {
          "word": "he",
          "start": 649.58,
          "end": 649.709
        },
        {
          "word": "didn't.",
          "start": 649.709,
          "end": 650.17
        }
      ]
    },
    {
      "orderIndex": 160,
      "startTime": 650.26,
      "endTime": 653.86,
      "text": "He wasn't first, he didn't get rich, he didn't get famous, so he quit.",
      "translationVi": "Ông ấy không đứng đầu, không trở nên giàu có, không trở nên nổi tiếng, thế là ông ấy bỏ cuộc.",
      "ipaUs": "/hi ˈwʌzənt fɜrst, hi ˈdɪdənt ɡɛt rɪʧ, hi ˈdɪdənt ɡɛt ˈfeɪməs, soʊ hi kwɪt/",
      "properNouns": [],
      "keywords": [
        "get rich",
        "get famous"
      ],
      "explanationAi": "Câu liệt kê dùng cấu trúc song song để nhấn mạnh lý do thực dụng khiến Langley từ bỏ.",
      "tokenCount": 14,
      "wordTimings": [
        {
          "word": "He",
          "start": 650.26,
          "end": 650.389
        },
        {
          "word": "wasn't",
          "start": 650.389,
          "end": 650.712
        },
        {
          "word": "first,",
          "start": 650.712,
          "end": 651.112
        },
        {
          "word": "he",
          "start": 651.112,
          "end": 651.241
        },
        {
          "word": "didn't",
          "start": 651.241,
          "end": 651.563
        },
        {
          "word": "get",
          "start": 651.563,
          "end": 651.757
        },
        {
          "word": "rich,",
          "start": 651.757,
          "end": 652.092
        },
        {
          "word": "he",
          "start": 652.092,
          "end": 652.221
        },
        {
          "word": "didn't",
          "start": 652.221,
          "end": 652.544
        },
        {
          "word": "get",
          "start": 652.544,
          "end": 652.737
        },
        {
          "word": "famous,",
          "start": 652.737,
          "end": 653.202
        },
        {
          "word": "so",
          "start": 653.202,
          "end": 653.331
        },
        {
          "word": "he",
          "start": 653.331,
          "end": 653.46
        },
        {
          "word": "quit.",
          "start": 653.46,
          "end": 653.86
        }
      ]
    },
    {
      "orderIndex": 161,
      "startTime": 654.96,
      "endTime": 657.4,
      "text": "People don't buy what you do; they buy why you do it.",
      "translationVi": "Mọi người không mua những gì bạn làm; họ mua lý do tại sao bạn làm điều đó.",
      "ipaUs": "/ˈpipəl doʊnt baɪ wʌt ju du; ðe baɪ waɪ ju du ɪt/",
      "properNouns": [],
      "keywords": [
        "buy",
        "why you do it"
      ],
      "explanationAi": "Đây là câu châm ngôn cốt lõi của Simon Sinek về 'The Golden Circle', nhấn mạnh tầm quan trọng của niềm tin và mục đích sống.",
      "tokenCount": 12,
      "wordTimings": [
        {
          "word": "People",
          "start": 654.96,
          "end": 655.305
        },
        {
          "word": "don't",
          "start": 655.305,
          "end": 655.535
        },
        {
          "word": "buy",
          "start": 655.535,
          "end": 655.708
        },
        {
          "word": "what",
          "start": 655.708,
          "end": 655.938
        },
        {
          "word": "you",
          "start": 655.938,
          "end": 656.111
        },
        {
          "word": "do;",
          "start": 656.111,
          "end": 656.295
        },
        {
          "word": "they",
          "start": 656.295,
          "end": 656.525
        },
        {
          "word": "buy",
          "start": 656.525,
          "end": 656.698
        },
        {
          "word": "why",
          "start": 656.698,
          "end": 656.871
        },
        {
          "word": "you",
          "start": 656.871,
          "end": 657.043
        },
        {
          "word": "do",
          "start": 657.043,
          "end": 657.158
        },
        {
          "word": "it.",
          "start": 657.158,
          "end": 657.4
        }
      ]
    },
    {
      "orderIndex": 162,
      "startTime": 657.49,
      "endTime": 662.17,
      "text": "If you talk about what you believe, you will attract those who believe what you believe.",
      "translationVi": "Nếu bạn nói về những gì bạn tin tưởng, bạn sẽ thu hút những người tin tưởng vào những điều bạn tin.",
      "ipaUs": "/ɪf ju tɔk əˈbaʊt wʌt ju bɪˈliv, ju wɪl əˈtrækt ðoʊz hu bɪˈliv wʌt ju bɪˈliv/",
      "properNouns": [],
      "keywords": [
        "attract",
        "believe"
      ],
      "explanationAi": "Câu điều kiện loại 1 (If + hiện tại đơn, will + V) dùng để nêu lên quy luật nhân quả trong kinh doanh và truyền cảm hứng.",
      "tokenCount": 16,
      "wordTimings": [
        {
          "word": "If",
          "start": 657.49,
          "end": 657.616
        },
        {
          "word": "you",
          "start": 657.616,
          "end": 657.805
        },
        {
          "word": "talk",
          "start": 657.805,
          "end": 658.056
        },
        {
          "word": "about",
          "start": 658.056,
          "end": 658.371
        },
        {
          "word": "what",
          "start": 658.371,
          "end": 658.622
        },
        {
          "word": "you",
          "start": 658.622,
          "end": 658.811
        },
        {
          "word": "believe,",
          "start": 658.811,
          "end": 659.327
        },
        {
          "word": "you",
          "start": 659.327,
          "end": 659.515
        },
        {
          "word": "will",
          "start": 659.515,
          "end": 659.767
        },
        {
          "word": "attract",
          "start": 659.767,
          "end": 660.207
        },
        {
          "word": "those",
          "start": 660.207,
          "end": 660.522
        },
        {
          "word": "who",
          "start": 660.522,
          "end": 660.711
        },
        {
          "word": "believe",
          "start": 660.711,
          "end": 661.151
        },
        {
          "word": "what",
          "start": 661.151,
          "end": 661.403
        },
        {
          "word": "you",
          "start": 661.403,
          "end": 661.591
        },
        {
          "word": "believe.",
          "start": 661.591,
          "end": 662.17
        }
      ]
    },
    {
      "orderIndex": 163,
      "startTime": 662.26,
      "endTime": 665.59,
      "text": "But why is it important to attract those who believe what you believe?",
      "translationVi": "Nhưng tại sao việc thu hút những người có cùng niềm tin với bạn lại quan trọng?",
      "ipaUs": "/bʌt waɪ ɪz ɪt ɪmˈpɔrtənt tu əˈtrækt ðoʊz hu bɪˈliv wʌt ju bɪˈliv/",
      "properNouns": [],
      "keywords": [
        "attract",
        "believe",
        "important"
      ],
      "explanationAi": "Cấu trúc 'attract those who...' dùng để nhấn mạnh tầm quan trọng của việc tìm kiếm tệp khách hàng có cùng hệ giá trị.",
      "tokenCount": 13,
      "wordTimings": [
        {
          "word": "But",
          "start": 662.26,
          "end": 662.429
        },
        {
          "word": "why",
          "start": 662.429,
          "end": 662.598
        },
        {
          "word": "is",
          "start": 662.598,
          "end": 662.71
        },
        {
          "word": "it",
          "start": 662.71,
          "end": 662.823
        },
        {
          "word": "important",
          "start": 662.823,
          "end": 663.329
        },
        {
          "word": "to",
          "start": 663.329,
          "end": 663.441
        },
        {
          "word": "attract",
          "start": 663.441,
          "end": 663.835
        },
        {
          "word": "those",
          "start": 663.835,
          "end": 664.116
        },
        {
          "word": "who",
          "start": 664.116,
          "end": 664.285
        },
        {
          "word": "believe",
          "start": 664.285,
          "end": 664.679
        },
        {
          "word": "what",
          "start": 664.679,
          "end": 664.904
        },
        {
          "word": "you",
          "start": 664.904,
          "end": 665.073
        },
        {
          "word": "believe?",
          "start": 665.073,
          "end": 665.59
        }
      ]
    },
    {
      "orderIndex": 164,
      "startTime": 667.66,
      "endTime": 670.13,
      "text": "Something called the law of diffusion of innovation,",
      "translationVi": "Một thứ gọi là quy luật khuếch tán đổi mới,",
      "ipaUs": "/ˈsʌmθɪŋ kɔld ðə lɔ ʌv dɪˈfjuʒən ʌv ˌɪnəˈveɪʃən/",
      "properNouns": [],
      "keywords": [
        "law of diffusion",
        "innovation"
      ],
      "explanationAi": "Thuật ngữ kinh tế 'law of diffusion of innovation' mô tả cách thức các ý tưởng và sản phẩm mới lan truyền trong thị trường.",
      "tokenCount": 8,
      "wordTimings": [
        {
          "word": "Something",
          "start": 667.66,
          "end": 668.152
        },
        {
          "word": "called",
          "start": 668.152,
          "end": 668.48
        },
        {
          "word": "the",
          "start": 668.48,
          "end": 668.644
        },
        {
          "word": "law",
          "start": 668.644,
          "end": 668.808
        },
        {
          "word": "of",
          "start": 668.808,
          "end": 668.917
        },
        {
          "word": "diffusion",
          "start": 668.917,
          "end": 669.409
        },
        {
          "word": "of",
          "start": 669.409,
          "end": 669.518
        },
        {
          "word": "innovation,",
          "start": 669.518,
          "end": 670.13
        }
      ]
    },
    {
      "orderIndex": 165,
      "startTime": 670.22,
      "endTime": 672.67,
      "text": "if you don't know the law, you know the terminology.",
      "translationVi": "nếu bạn không biết định luật đó, thì chắc bạn cũng biết thuật ngữ này.",
      "ipaUs": "/ɪf ju doʊnt noʊ ðə lɔ, ju noʊ ðə ˌtɜrməˈnɑləʤi/",
      "properNouns": [],
      "keywords": [
        "terminology",
        "law"
      ],
      "explanationAi": "Từ 'terminology' chỉ hệ thống thuật ngữ chuyên môn được sử dụng trong một lĩnh vực cụ thể.",
      "tokenCount": 10,
      "wordTimings": [
        {
          "word": "if",
          "start": 670.22,
          "end": 670.333
        },
        {
          "word": "you",
          "start": 670.333,
          "end": 670.502
        },
        {
          "word": "don't",
          "start": 670.502,
          "end": 670.728
        },
        {
          "word": "know",
          "start": 670.728,
          "end": 670.954
        },
        {
          "word": "the",
          "start": 670.954,
          "end": 671.123
        },
        {
          "word": "law,",
          "start": 671.123,
          "end": 671.36
        },
        {
          "word": "you",
          "start": 671.36,
          "end": 671.53
        },
        {
          "word": "know",
          "start": 671.53,
          "end": 671.755
        },
        {
          "word": "the",
          "start": 671.755,
          "end": 671.925
        },
        {
          "word": "terminology.",
          "start": 671.925,
          "end": 672.67
        }
      ]
    },
    {
      "orderIndex": 166,
      "startTime": 672.76,
      "endTime": 677.17,
      "text": "The first 2.5% of our population are our innovators.",
      "translationVi": "2,5% dân số đầu tiên là những người tiên phong đổi mới.",
      "ipaUs": "/ðə fɜrst tu pɔɪnt faɪv pəˈsɛnt ʌv aʊər ˌpɑpjəˈleɪʃən ɑr aʊər ˈɪnəˌveɪtərz/",
      "properNouns": [],
      "keywords": [
        "innovators",
        "population"
      ],
      "explanationAi": "Nhóm 'innovators' (người đổi mới) là những người đầu tiên chấp nhận rủi ro để thử nghiệm công nghệ hoặc ý tưởng mới.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "The",
          "start": 672.76,
          "end": 673.066
        },
        {
          "word": "first",
          "start": 673.066,
          "end": 673.577
        },
        {
          "word": "2.5%",
          "start": 673.577,
          "end": 673.781
        },
        {
          "word": "of",
          "start": 673.781,
          "end": 673.985
        },
        {
          "word": "our",
          "start": 673.985,
          "end": 674.291
        },
        {
          "word": "population",
          "start": 674.291,
          "end": 675.312
        },
        {
          "word": "are",
          "start": 675.312,
          "end": 675.618
        },
        {
          "word": "our",
          "start": 675.618,
          "end": 675.925
        },
        {
          "word": "innovators.",
          "start": 675.925,
          "end": 677.17
        }
      ]
    },
    {
      "orderIndex": 167,
      "startTime": 677.26,
      "endTime": 681.46,
      "text": "The next 13.5% of our population are our early adopters.",
      "translationVi": "13,5% tiếp theo của dân số là nhóm những người tiếp thu sớm.",
      "ipaUs": "/ðə nɛkst θɜrˈtin pɔɪnt faɪv pəˈsɛnt ʌv aʊər ˌpɑpjəˈleɪʃən ɑr aʊər ˈɜrli əˈdɑptərz/",
      "properNouns": [],
      "keywords": [
        "early adopters",
        "population"
      ],
      "explanationAi": "Nhóm 'early adopters' là những người nhanh chóng đón nhận sản phẩm mới ngay sau nhóm tiên phong.",
      "tokenCount": 10,
      "wordTimings": [
        {
          "word": "The",
          "start": 677.26,
          "end": 677.533
        },
        {
          "word": "next",
          "start": 677.533,
          "end": 677.896
        },
        {
          "word": "13.5%",
          "start": 677.896,
          "end": 678.169
        },
        {
          "word": "of",
          "start": 678.169,
          "end": 678.351
        },
        {
          "word": "our",
          "start": 678.351,
          "end": 678.624
        },
        {
          "word": "population",
          "start": 678.624,
          "end": 679.533
        },
        {
          "word": "are",
          "start": 679.533,
          "end": 679.805
        },
        {
          "word": "our",
          "start": 679.805,
          "end": 680.078
        },
        {
          "word": "early",
          "start": 680.078,
          "end": 680.533
        },
        {
          "word": "adopters.",
          "start": 680.533,
          "end": 681.46
        }
      ]
    },
    {
      "orderIndex": 168,
      "startTime": 682.52,
      "endTime": 686.72,
      "text": "The next 34% are your early majority, your late majority and your laggards.",
      "translationVi": "34% tiếp theo là đa số sớm, đa số muộn và những người chậm chân.",
      "ipaUs": "/ðə nɛkst ˈθɜrti-fɔr pəˈsɛnt ɑr jʊər ˈɜrli məˈʤɔrəti, jʊər leɪt məˈʤɔrəti ənd jʊər ˈlægərdz/",
      "properNouns": [],
      "keywords": [
        "early majority",
        "late majority",
        "laggards"
      ],
      "explanationAi": "'Laggards' chỉ những người bảo thủ, chậm chạp nhất trong việc thích nghi với sự thay đổi hay công nghệ mới.",
      "tokenCount": 13,
      "wordTimings": [
        {
          "word": "The",
          "start": 682.52,
          "end": 682.719
        },
        {
          "word": "next",
          "start": 682.719,
          "end": 682.984
        },
        {
          "word": "34%",
          "start": 682.984,
          "end": 683.116
        },
        {
          "word": "are",
          "start": 683.116,
          "end": 683.315
        },
        {
          "word": "your",
          "start": 683.315,
          "end": 683.58
        },
        {
          "word": "early",
          "start": 683.58,
          "end": 683.911
        },
        {
          "word": "majority,",
          "start": 683.911,
          "end": 684.521
        },
        {
          "word": "your",
          "start": 684.521,
          "end": 684.786
        },
        {
          "word": "late",
          "start": 684.786,
          "end": 685.051
        },
        {
          "word": "majority",
          "start": 685.051,
          "end": 685.581
        },
        {
          "word": "and",
          "start": 685.581,
          "end": 685.779
        },
        {
          "word": "your",
          "start": 685.779,
          "end": 686.044
        },
        {
          "word": "laggards.",
          "start": 686.044,
          "end": 686.72
        }
      ]
    },
    {
      "orderIndex": 169,
      "startTime": 687.69,
      "endTime": 692.49,
      "text": "The only reason these people buy touch-tone phones is because you can't buy rotary phones anymore.",
      "translationVi": "Lý do duy nhất những người này mua điện thoại phím bấm là vì bạn không thể mua điện thoại quay số nữa.",
      "ipaUs": "/ði ˈoʊnli ˈrizən ðiz ˈpipəl baɪ ˈtʌtʃˌtoʊn foʊnz ɪz bɪˈkəz ju kænt baɪ ˈroʊtəri foʊnz ˈɛniˌmɔr/",
      "properNouns": [],
      "keywords": [
        "touch-tone phones",
        "rotary phones"
      ],
      "explanationAi": "Ví dụ so sánh giữa 'touch-tone phones' (điện thoại phím bấm) và 'rotary phones' (điện thoại quay số cổ điển) để minh họa cho nhóm laggards.",
      "tokenCount": 16,
      "wordTimings": [
        {
          "word": "The",
          "start": 687.69,
          "end": 687.865
        },
        {
          "word": "only",
          "start": 687.865,
          "end": 688.099
        },
        {
          "word": "reason",
          "start": 688.099,
          "end": 688.449
        },
        {
          "word": "these",
          "start": 688.449,
          "end": 688.741
        },
        {
          "word": "people",
          "start": 688.741,
          "end": 689.091
        },
        {
          "word": "buy",
          "start": 689.091,
          "end": 689.267
        },
        {
          "word": "touch-tone",
          "start": 689.267,
          "end": 689.792
        },
        {
          "word": "phones",
          "start": 689.792,
          "end": 690.143
        },
        {
          "word": "is",
          "start": 690.143,
          "end": 690.259
        },
        {
          "word": "because",
          "start": 690.259,
          "end": 690.668
        },
        {
          "word": "you",
          "start": 690.668,
          "end": 690.843
        },
        {
          "word": "can't",
          "start": 690.843,
          "end": 691.077
        },
        {
          "word": "buy",
          "start": 691.077,
          "end": 691.252
        },
        {
          "word": "rotary",
          "start": 691.252,
          "end": 691.602
        },
        {
          "word": "phones",
          "start": 691.602,
          "end": 691.953
        },
        {
          "word": "anymore.",
          "start": 691.953,
          "end": 692.49
        }
      ]
    },
    {
      "orderIndex": 170,
      "startTime": 694.26,
      "endTime": 697.17,
      "text": "We all sit at various places at various times on this scale,",
      "translationVi": "Tất cả chúng ta đều ở những vị trí khác nhau vào những thời điểm khác nhau trên thang đo này,",
      "ipaUs": "/wi ɔl sɪt æt ˈvɛriəs ˈpleɪsɪz æt ˈvɛriəs taɪmz ɑn ðɪs skeɪl/",
      "properNouns": [],
      "keywords": [
        "various places",
        "scale"
      ],
      "explanationAi": "Cụm từ 'various places at various times' diễn tả sự linh hoạt hoặc thay đổi vị trí tùy theo sản phẩm và hoàn cảnh.",
      "tokenCount": 12,
      "wordTimings": [
        {
          "word": "We",
          "start": 694.26,
          "end": 694.378
        },
        {
          "word": "all",
          "start": 694.378,
          "end": 694.556
        },
        {
          "word": "sit",
          "start": 694.556,
          "end": 694.733
        },
        {
          "word": "at",
          "start": 694.733,
          "end": 694.851
        },
        {
          "word": "various",
          "start": 694.851,
          "end": 695.265
        },
        {
          "word": "places",
          "start": 695.265,
          "end": 695.62
        },
        {
          "word": "at",
          "start": 695.62,
          "end": 695.739
        },
        {
          "word": "various",
          "start": 695.739,
          "end": 696.153
        },
        {
          "word": "times",
          "start": 696.153,
          "end": 696.448
        },
        {
          "word": "on",
          "start": 696.448,
          "end": 696.567
        },
        {
          "word": "this",
          "start": 696.567,
          "end": 696.803
        },
        {
          "word": "scale,",
          "start": 696.803,
          "end": 697.17
        }
      ]
    },
    {
      "orderIndex": 171,
      "startTime": 697.26,
      "endTime": 700.17,
      "text": "but what the law of diffusion of innovation tells us",
      "translationVi": "nhưng những gì mà định luật khuếch tán đổi mới cho chúng ta biết",
      "ipaUs": "/bʌt wʌt ðə lɔ ʌv dɪˈfjuʒən ʌv ˌɪnəˈveɪʃən tɛlz ʌs/",
      "properNouns": [],
      "keywords": [
        "law of diffusion",
        "tells us"
      ],
      "explanationAi": "Cấu trúc mệnh đề danh từ làm chủ ngữ 'what the law... tells us' giúp nhấn mạnh bài học cốt lõi rút ra.",
      "tokenCount": 10,
      "wordTimings": [
        {
          "word": "but",
          "start": 697.26,
          "end": 697.463
        },
        {
          "word": "what",
          "start": 697.463,
          "end": 697.734
        },
        {
          "word": "the",
          "start": 697.734,
          "end": 697.937
        },
        {
          "word": "law",
          "start": 697.937,
          "end": 698.14
        },
        {
          "word": "of",
          "start": 698.14,
          "end": 698.275
        },
        {
          "word": "diffusion",
          "start": 698.275,
          "end": 698.884
        },
        {
          "word": "of",
          "start": 698.884,
          "end": 699.02
        },
        {
          "word": "innovation",
          "start": 699.02,
          "end": 699.696
        },
        {
          "word": "tells",
          "start": 699.696,
          "end": 700.035
        },
        {
          "word": "us",
          "start": 700.035,
          "end": 700.17
        }
      ]
    },
    {
      "orderIndex": 172,
      "startTime": 700.26,
      "endTime": 705.17,
      "text": "is that if you want mass-market success or mass-market acceptance of an idea,",
      "translationVi": "đó là nếu bạn muốn thành công trên thị trường đại chúng hoặc sự chấp nhận ý tưởng trên diện rộng,",
      "ipaUs": "/ɪz ðæt ɪf ju wɑnt mæs-ˈmɑrkɪt səkˈsɛs ɔr mæs-ˈmɑrkɪt əkˈsɛptəns ʌv ən aɪˈdiə/",
      "properNouns": [],
      "keywords": [
        "mass-market",
        "success",
        "acceptance"
      ],
      "explanationAi": "Tính từ ghép 'mass-market' dùng để chỉ thị trường tiêu dùng đại trà, quy mô lớn.",
      "tokenCount": 13,
      "wordTimings": [
        {
          "word": "is",
          "start": 700.26,
          "end": 700.415
        },
        {
          "word": "that",
          "start": 700.415,
          "end": 700.726
        },
        {
          "word": "if",
          "start": 700.726,
          "end": 700.882
        },
        {
          "word": "you",
          "start": 700.882,
          "end": 701.115
        },
        {
          "word": "want",
          "start": 701.115,
          "end": 701.425
        },
        {
          "word": "mass-market",
          "start": 701.425,
          "end": 702.202
        },
        {
          "word": "success",
          "start": 702.202,
          "end": 702.746
        },
        {
          "word": "or",
          "start": 702.746,
          "end": 702.901
        },
        {
          "word": "mass-market",
          "start": 702.901,
          "end": 703.678
        },
        {
          "word": "acceptance",
          "start": 703.678,
          "end": 704.455
        },
        {
          "word": "of",
          "start": 704.455,
          "end": 704.611
        },
        {
          "word": "an",
          "start": 704.611,
          "end": 704.766
        },
        {
          "word": "idea,",
          "start": 704.766,
          "end": 705.17
        }
      ]
    },
    {
      "orderIndex": 173,
      "startTime": 705.26,
      "endTime": 709.17,
      "text": "you cannot have it until you achieve this tipping point",
      "translationVi": "bạn không thể đạt được điều đó cho đến khi bạn đạt tới điểm bùng nổ này",
      "ipaUs": "/ju ˈkænət hæv ɪt ənˈtɪl ju əˈtʃiv ðɪs ˈtɪpɪŋ pɔɪnt/",
      "properNouns": [],
      "keywords": [
        "tipping point",
        "achieve"
      ],
      "explanationAi": "Thuật ngữ 'tipping point' (điểm bùng nổ) chỉ thời điểm mà một xu hướng lan truyền cực kỳ nhanh chóng.",
      "tokenCount": 10,
      "wordTimings": [
        {
          "word": "you",
          "start": 705.26,
          "end": 705.515
        },
        {
          "word": "cannot",
          "start": 705.515,
          "end": 706.025
        },
        {
          "word": "have",
          "start": 706.025,
          "end": 706.365
        },
        {
          "word": "it",
          "start": 706.365,
          "end": 706.535
        },
        {
          "word": "until",
          "start": 706.535,
          "end": 706.96
        },
        {
          "word": "you",
          "start": 706.96,
          "end": 707.215
        },
        {
          "word": "achieve",
          "start": 707.215,
          "end": 707.81
        },
        {
          "word": "this",
          "start": 707.81,
          "end": 708.15
        },
        {
          "word": "tipping",
          "start": 708.15,
          "end": 708.745
        },
        {
          "word": "point",
          "start": 708.745,
          "end": 709.17
        }
      ]
    },
    {
      "orderIndex": 174,
      "startTime": 709.26,
      "endTime": 715.17,
      "text": "between 15 and 18 percent market penetration, and then the system tips.",
      "translationVi": "khoảng từ 15 đến 18 phần trăm độ thâm nhập thị trường, và sau đó hệ thống sẽ bùng nổ.",
      "ipaUs": "/bɪˈtwin ˈfɪftiْن ænd ˈeɪˈtin pəˈsɛnt ˈmɑrkɪt ˌpɛnəˈtreɪʃən, ænd ðɛn ðə ˈsɪstəm tɪps/",
      "properNouns": [],
      "keywords": [
        "market penetration",
        "system tips"
      ],
      "explanationAi": "Cụm 'market penetration' chỉ thị phần hoặc độ phủ của sản phẩm trên thị trường.",
      "tokenCount": 12,
      "wordTimings": [
        {
          "word": "between",
          "start": 709.26,
          "end": 709.934
        },
        {
          "word": "15",
          "start": 709.934,
          "end": 710.126
        },
        {
          "word": "and",
          "start": 710.126,
          "end": 710.415
        },
        {
          "word": "18",
          "start": 710.415,
          "end": 710.608
        },
        {
          "word": "percent",
          "start": 710.608,
          "end": 711.281
        },
        {
          "word": "market",
          "start": 711.281,
          "end": 711.859
        },
        {
          "word": "penetration,",
          "start": 711.859,
          "end": 713.033
        },
        {
          "word": "and",
          "start": 713.033,
          "end": 713.322
        },
        {
          "word": "then",
          "start": 713.322,
          "end": 713.707
        },
        {
          "word": "the",
          "start": 713.707,
          "end": 713.996
        },
        {
          "word": "system",
          "start": 713.996,
          "end": 714.573
        },
        {
          "word": "tips.",
          "start": 714.573,
          "end": 715.17
        }
      ]
    },
    {
      "orderIndex": 175,
      "startTime": 715.26,
      "endTime": 718.43,
      "text": "I love asking businesses, \"What's your conversion on new business?\"",
      "translationVi": "Tôi rất thích hỏi các doanh nghiệp rằng: \"Tỷ lệ chuyển đổi khách hàng mới của các bạn là bao nhiêu?\"",
      "ipaUs": "/aɪ lʌv ˈæskɪŋ ˈbɪznɪsɪz, ʍʌts jʊər kənˈvɜrʒən ɑn nu ˈbɪznɪs/",
      "properNouns": [],
      "keywords": [
        "conversion",
        "businesses"
      ],
      "explanationAi": "Từ 'conversion' trong kinh doanh chỉ tỷ lệ chuyển đổi từ khách hàng tiềm năng thành khách hàng thực tế.",
      "tokenCount": 10,
      "wordTimings": [
        {
          "word": "I",
          "start": 715.26,
          "end": 715.33
        },
        {
          "word": "love",
          "start": 715.33,
          "end": 715.563
        },
        {
          "word": "asking",
          "start": 715.563,
          "end": 715.913
        },
        {
          "word": "businesses,",
          "start": 715.913,
          "end": 716.565
        },
        {
          "word": "\"What's",
          "start": 716.565,
          "end": 716.857
        },
        {
          "word": "your",
          "start": 716.857,
          "end": 717.09
        },
        {
          "word": "conversion",
          "start": 717.09,
          "end": 717.672
        },
        {
          "word": "on",
          "start": 717.672,
          "end": 717.789
        },
        {
          "word": "new",
          "start": 717.789,
          "end": 717.964
        },
        {
          "word": "business?\"",
          "start": 717.964,
          "end": 718.43
        }
      ]
    },
    {
      "orderIndex": 176,
      "startTime": 718.52,
      "endTime": 721.1,
      "text": "They love to tell you, \"It's about 10 percent,\" proudly.",
      "translationVi": "Họ thích thú trả lời rằng: \"Khoảng 10 phần trăm,\" với vẻ tự hào.",
      "ipaUs": "/ðeɪ lʌv tu tɛl ju, ɪts əˈbaʊt tɛn pəˈsɛnt, ˈpraʊdli/",
      "properNouns": [],
      "keywords": [
        "proudly",
        "percent"
      ],
      "explanationAi": "Trạng từ 'proudly' thể hiện thái độ hãnh diện khi doanh nghiệp nghĩ rằng tỷ lệ 10% là cao.",
      "tokenCount": 10,
      "wordTimings": [
        {
          "word": "They",
          "start": 718.52,
          "end": 718.752
        },
        {
          "word": "love",
          "start": 718.752,
          "end": 718.985
        },
        {
          "word": "to",
          "start": 718.985,
          "end": 719.101
        },
        {
          "word": "tell",
          "start": 719.101,
          "end": 719.334
        },
        {
          "word": "you,",
          "start": 719.334,
          "end": 719.578
        },
        {
          "word": "\"It's",
          "start": 719.578,
          "end": 719.752
        },
        {
          "word": "about",
          "start": 719.752,
          "end": 720.042
        },
        {
          "word": "10",
          "start": 720.042,
          "end": 720.159
        },
        {
          "word": "percent,\"",
          "start": 720.159,
          "end": 720.565
        },
        {
          "word": "proudly.",
          "start": 720.565,
          "end": 721.1
        }
      ]
    },
    {
      "orderIndex": 177,
      "startTime": 721.19,
      "endTime": 723.27,
      "text": "Well, you can trip over 10% of the customers.",
      "translationVi": "À, bạn có thể dễ dàng vấp phải 10% lượng khách hàng đó (ý chỉ việc họ tự tìm đến rất dễ dàng).",
      "ipaUs": "/wɛl, ju kən trɪp ˈoʊvər tɛn pəˈsɛnt ʌv ðə ˈkʌstəmərz/",
      "properNouns": [],
      "keywords": [
        "trip over",
        "customers"
      ],
      "explanationAi": "Thành ngữ 'trip over' ở đây được dùng theo nghĩa bóng: dễ dàng bắt gặp hoặc có được một cách ngẫu nhiên mà không cần tốn quá nhiều sức.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "Well,",
          "start": 721.19,
          "end": 721.479
        },
        {
          "word": "you",
          "start": 721.479,
          "end": 721.646
        },
        {
          "word": "can",
          "start": 721.646,
          "end": 721.813
        },
        {
          "word": "trip",
          "start": 721.813,
          "end": 722.035
        },
        {
          "word": "over",
          "start": 722.035,
          "end": 722.258
        },
        {
          "word": "10%",
          "start": 722.258,
          "end": 722.369
        },
        {
          "word": "of",
          "start": 722.369,
          "end": 722.48
        },
        {
          "word": "the",
          "start": 722.48,
          "end": 722.647
        },
        {
          "word": "customers.",
          "start": 722.647,
          "end": 723.27
        }
      ]
    },
    {
      "orderIndex": 178,
      "startTime": 723.36,
      "endTime": 725.23,
      "text": "We all have about 10% who just \"get it.\"",
      "translationVi": "Tất cả chúng ta đều có khoảng 10% những người thực sự \"thấu hiểu nó.\"",
      "ipaUs": "/wi ɔl hæv əˈbaʊt tɛn pəˈsɛnt hu ʤʌst ɡɛt ɪt/",
      "properNouns": [],
      "keywords": [
        "get it",
        "about 10%"
      ],
      "explanationAi": "Cụm từ thông dụng 'get it' có nghĩa là hiểu thấu đáo ý tưởng, tầm nhìn hoặc sản phẩm.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "We",
          "start": 723.36,
          "end": 723.494
        },
        {
          "word": "all",
          "start": 723.494,
          "end": 723.694
        },
        {
          "word": "have",
          "start": 723.694,
          "end": 723.961
        },
        {
          "word": "about",
          "start": 723.961,
          "end": 724.295
        },
        {
          "word": "10%",
          "start": 724.295,
          "end": 724.429
        },
        {
          "word": "who",
          "start": 724.429,
          "end": 724.629
        },
        {
          "word": "just",
          "start": 724.629,
          "end": 724.896
        },
        {
          "word": "\"get",
          "start": 724.896,
          "end": 725.096
        },
        {
          "word": "it.\"",
          "start": 725.096,
          "end": 725.23
        }
      ]
    },
    {
      "orderIndex": 179,
      "startTime": 725.32,
      "endTime": 726.97,
      "text": "That's how we describe them, right?",
      "translationVi": "Đó là cách chúng ta mô tả họ, phải không?",
      "ipaUs": "/ðæts haʊ wi dɪˈskraɪb ðɛm, raɪt/",
      "properNouns": [],
      "keywords": [
        "describe",
        "right"
      ],
      "explanationAi": "Câu hỏi đuôi 'right?' được dùng để xác nhận sự đồng tình từ người nghe về cách gọi tên nhóm khách hàng này.",
      "tokenCount": 6,
      "wordTimings": [
        {
          "word": "That's",
          "start": 725.32,
          "end": 725.591
        },
        {
          "word": "how",
          "start": 725.591,
          "end": 725.754
        },
        {
          "word": "we",
          "start": 725.754,
          "end": 725.863
        },
        {
          "word": "describe",
          "start": 725.863,
          "end": 726.297
        },
        {
          "word": "them,",
          "start": 726.297,
          "end": 726.579
        },
        {
          "word": "right?",
          "start": 726.579,
          "end": 726.97
        }
      ]
    },
    {
      "orderIndex": 180,
      "startTime": 727.06,
      "endTime": 729.47,
      "text": "That's like that gut feeling, \"Oh, they just get it.\"",
      "translationVi": "Nó giống như trực giác mách bảo rằng: \"Ồ, họ thực sự hiểu rõ vấn đề.\"",
      "ipaUs": "/ðæts laɪk ðæt ɡʌt ˈfilɪŋ, oʊ, ðeɪ ʤʌst ɡɛt ɪt/",
      "properNouns": [],
      "keywords": [
        "gut feeling",
        "get it"
      ],
      "explanationAi": "Cụm 'gut feeling' chỉ cảm giác trực giác, linh cảm xuất phát từ bản năng bên trong thay vì lý trí logic.",
      "tokenCount": 10,
      "wordTimings": [
        {
          "word": "That's",
          "start": 727.06,
          "end": 727.358
        },
        {
          "word": "like",
          "start": 727.358,
          "end": 727.597
        },
        {
          "word": "that",
          "start": 727.597,
          "end": 727.835
        },
        {
          "word": "gut",
          "start": 727.835,
          "end": 728.014
        },
        {
          "word": "feeling,",
          "start": 728.014,
          "end": 728.504
        },
        {
          "word": "\"Oh,",
          "start": 728.504,
          "end": 728.695
        },
        {
          "word": "they",
          "start": 728.695,
          "end": 728.933
        },
        {
          "word": "just",
          "start": 728.933,
          "end": 729.172
        },
        {
          "word": "get",
          "start": 729.172,
          "end": 729.351
        },
        {
          "word": "it.\"",
          "start": 729.351,
          "end": 729.47
        }
      ]
    },
    {
      "orderIndex": 181,
      "startTime": 729.56,
      "endTime": 731.93,
      "text": "The problem is: How do you find the ones that get it",
      "translationVi": "Vấn đề là: Làm thế nào bạn tìm ra những người hiểu được điều đó",
      "ipaUs": "/ðə ˈprɑbləm ɪz: haʊ du ju faɪnd ðə wʌnz ðæt ɡɛt ɪt/",
      "properNouns": [],
      "keywords": [
        "problem",
        "get it"
      ],
      "explanationAi": "Cụm từ 'get it' trong ngữ cảnh này mang nghĩa là thấu hiểu hoặc nắm bắt được ý tưởng/giá trị.",
      "tokenCount": 12,
      "wordTimings": [
        {
          "word": "The",
          "start": 729.56,
          "end": 729.733
        },
        {
          "word": "problem",
          "start": 729.733,
          "end": 730.135
        },
        {
          "word": "is:",
          "start": 730.135,
          "end": 730.319
        },
        {
          "word": "How",
          "start": 730.319,
          "end": 730.492
        },
        {
          "word": "do",
          "start": 730.492,
          "end": 730.607
        },
        {
          "word": "you",
          "start": 730.607,
          "end": 730.78
        },
        {
          "word": "find",
          "start": 730.78,
          "end": 731.01
        },
        {
          "word": "the",
          "start": 731.01,
          "end": 731.182
        },
        {
          "word": "ones",
          "start": 731.182,
          "end": 731.412
        },
        {
          "word": "that",
          "start": 731.412,
          "end": 731.642
        },
        {
          "word": "get",
          "start": 731.642,
          "end": 731.815
        },
        {
          "word": "it",
          "start": 731.815,
          "end": 731.93
        }
      ]
    },
    {
      "orderIndex": 182,
      "startTime": 732.02,
      "endTime": 734.6,
      "text": "before doing business versus the ones who don't get it?",
      "translationVi": "trước khi làm ăn với những người không hiểu điều đó?",
      "ipaUs": "/bɪˈfɔr ˈduɪŋ ˈbɪznəs ˈvɜrsəs ðə wʌnz hu doʊnt ɡɛt ɪt/",
      "properNouns": [],
      "keywords": [
        "doing business",
        "versus"
      ],
      "explanationAi": "Từ 'versus' (viết tắt là vs) được dùng để chỉ sự đối lập hoặc so sánh giữa hai đối tượng.",
      "tokenCount": 10,
      "wordTimings": [
        {
          "word": "before",
          "start": 732.02,
          "end": 732.355
        },
        {
          "word": "doing",
          "start": 732.355,
          "end": 732.634
        },
        {
          "word": "business",
          "start": 732.634,
          "end": 733.081
        },
        {
          "word": "versus",
          "start": 733.081,
          "end": 733.416
        },
        {
          "word": "the",
          "start": 733.416,
          "end": 733.584
        },
        {
          "word": "ones",
          "start": 733.584,
          "end": 733.807
        },
        {
          "word": "who",
          "start": 733.807,
          "end": 733.975
        },
        {
          "word": "don't",
          "start": 733.975,
          "end": 734.198
        },
        {
          "word": "get",
          "start": 734.198,
          "end": 734.365
        },
        {
          "word": "it?",
          "start": 734.365,
          "end": 734.6
        }
      ]
    },
    {
      "orderIndex": 183,
      "startTime": 734.69,
      "endTime": 738.17,
      "text": "So it's this here, this little gap that you have to close,",
      "translationVi": "Nên đó chính là điểm này, khoảng cách nhỏ này mà bạn phải thu hẹp lại,",
      "ipaUs": "/soʊ ɪts ðɪs hɪr, ðɪs ˈlɪtəl ɡæp ðæt ju hæv tu kloʊz/",
      "properNouns": [],
      "keywords": [
        "gap",
        "close"
      ],
      "explanationAi": "Động từ 'close' ở đây có nghĩa là khỏa lấp hoặc thu hẹp khoảng cách thị trường.",
      "tokenCount": 12,
      "wordTimings": [
        {
          "word": "So",
          "start": 734.69,
          "end": 734.84
        },
        {
          "word": "it's",
          "start": 734.84,
          "end": 735.065
        },
        {
          "word": "this",
          "start": 735.065,
          "end": 735.365
        },
        {
          "word": "here,",
          "start": 735.365,
          "end": 735.755
        },
        {
          "word": "this",
          "start": 735.755,
          "end": 736.055
        },
        {
          "word": "little",
          "start": 736.055,
          "end": 736.505
        },
        {
          "word": "gap",
          "start": 736.505,
          "end": 736.73
        },
        {
          "word": "that",
          "start": 736.73,
          "end": 737.03
        },
        {
          "word": "you",
          "start": 737.03,
          "end": 737.255
        },
        {
          "word": "have",
          "start": 737.255,
          "end": 737.555
        },
        {
          "word": "to",
          "start": 737.555,
          "end": 737.705
        },
        {
          "word": "close,",
          "start": 737.705,
          "end": 738.17
        }
      ]
    },
    {
      "orderIndex": 184,
      "startTime": 738.26,
      "endTime": 740.57,
      "text": "as Jeffrey Moore calls it, \"Crossing the Chasm\" --",
      "translationVi": "như Jeffrey Moore gọi nó, là \"Vượt qua vực thẳm\" --",
      "ipaUs": "/æz ˈʤɛfri mʊr kɔlz ɪt, ˈkrɔsɪŋ ðə ˈkæzəm/",
      "properNouns": [
        "Jeffrey Moore",
        "Crossing the Chasm"
      ],
      "keywords": [
        "Crossing the Chasm"
      ],
      "explanationAi": "Jeffrey Moore là tác giả nổi tiếng với cuốn sách kinh doanh kinh điển 'Crossing the Chasm' (Vượt qua vực thẳm).",
      "tokenCount": 8,
      "wordTimings": [
        {
          "word": "as",
          "start": 738.26,
          "end": 738.377
        },
        {
          "word": "Jeffrey",
          "start": 738.377,
          "end": 738.788
        },
        {
          "word": "Moore",
          "start": 738.788,
          "end": 739.081
        },
        {
          "word": "calls",
          "start": 739.081,
          "end": 739.374
        },
        {
          "word": "it,",
          "start": 739.374,
          "end": 739.562
        },
        {
          "word": "\"Crossing",
          "start": 739.562,
          "end": 740.031
        },
        {
          "word": "the",
          "start": 740.031,
          "end": 740.206
        },
        {
          "word": "Chasm\"",
          "start": 740.206,
          "end": 740.5
        },
        {
          "word": "--",
          "start": 740.5,
          "end": 740.57
        }
      ]
    },
    {
      "orderIndex": 185,
      "startTime": 740.66,
      "endTime": 744.17,
      "text": "because, you see, the early majority will not try something",
      "translationVi": "bởi vì, bạn thấy đấy, đại đa số sớm sẽ không thử cái gì đó",
      "ipaUs": "/bɪˈkəz, ju si, ði ˈɜrli məˈʤɔrəti wɪl nɑt traɪ ˈsʌmθɪŋ/",
      "properNouns": [],
      "keywords": [
        "early majority",
        "try"
      ],
      "explanationAi": "'Early majority' (Đại đa số sớm) là một thuật ngữ trong lý thuyết phổ biến đổi mới, chỉ nhóm khách hàng thực dụng.",
      "tokenCount": 10,
      "wordTimings": [
        {
          "word": "because,",
          "start": 740.66,
          "end": 741.231
        },
        {
          "word": "you",
          "start": 741.231,
          "end": 741.44
        },
        {
          "word": "see,",
          "start": 741.44,
          "end": 741.733
        },
        {
          "word": "the",
          "start": 741.733,
          "end": 741.941
        },
        {
          "word": "early",
          "start": 741.941,
          "end": 742.29
        },
        {
          "word": "majority",
          "start": 742.29,
          "end": 742.847
        },
        {
          "word": "will",
          "start": 742.847,
          "end": 743.125
        },
        {
          "word": "not",
          "start": 743.125,
          "end": 743.334
        },
        {
          "word": "try",
          "start": 743.334,
          "end": 743.543
        },
        {
          "word": "something",
          "start": 743.543,
          "end": 744.17
        }
      ]
    },
    {
      "orderIndex": 186,
      "startTime": 744.26,
      "endTime": 748.17,
      "text": "until someone else has tried it first.",
      "translationVi": "cho đến khi có ai đó khác thử nó trước.",
      "ipaUs": "/ʌnˈtɪl ˈsʌmwʌn ɛls hæz traɪd ɪt fɜrst/",
      "properNouns": [],
      "keywords": [
        "tried it first"
      ],
      "explanationAi": "Cấu trúc 'not... until...' diễn tả hành động không xảy ra cho đến một thời điểm hoặc sự việc khác.",
      "tokenCount": 7,
      "wordTimings": [
        {
          "word": "until",
          "start": 744.26,
          "end": 744.849
        },
        {
          "word": "someone",
          "start": 744.849,
          "end": 745.673
        },
        {
          "word": "else",
          "start": 745.673,
          "end": 746.144
        },
        {
          "word": "has",
          "start": 746.144,
          "end": 746.498
        },
        {
          "word": "tried",
          "start": 746.498,
          "end": 747.087
        },
        {
          "word": "it",
          "start": 747.087,
          "end": 747.322
        },
        {
          "word": "first.",
          "start": 747.322,
          "end": 748.17
        }
      ]
    },
    {
      "orderIndex": 187,
      "startTime": 748.26,
      "endTime": 753.37,
      "text": "And these guys, the innovators and the early adopters, they're comfortable making those gut decisions.",
      "translationVi": "Và những người này, nhóm tiên phong và nhóm người dùng sớm, họ thoải mái khi đưa ra những quyết định theo trực giác.",
      "ipaUs": "/ænd ðiːz ɡaɪz, ði ˈɪnəˌveɪtərz ənd ði ˈɜrli əˈdɑptərz, ðɛr ˈkʌmfərtəbəl ˈmeɪðɪŋ ðoʊz ɡʌt dɪˈsɪʒənz/",
      "properNouns": [],
      "keywords": [
        "innovators",
        "early adopters",
        "gut decisions"
      ],
      "explanationAi": "'Gut decisions' là quyết định dựa vào trực giác, cảm tính bên trong thay vì chỉ phân tích logic.",
      "tokenCount": 15,
      "wordTimings": [
        {
          "word": "And",
          "start": 748.26,
          "end": 748.433
        },
        {
          "word": "these",
          "start": 748.433,
          "end": 748.721
        },
        {
          "word": "guys,",
          "start": 748.721,
          "end": 749.021
        },
        {
          "word": "the",
          "start": 749.021,
          "end": 749.194
        },
        {
          "word": "innovators",
          "start": 749.194,
          "end": 749.771
        },
        {
          "word": "and",
          "start": 749.771,
          "end": 749.944
        },
        {
          "word": "the",
          "start": 749.944,
          "end": 750.117
        },
        {
          "word": "early",
          "start": 750.117,
          "end": 750.406
        },
        {
          "word": "adopters,",
          "start": 750.406,
          "end": 750.936
        },
        {
          "word": "they're",
          "start": 750.936,
          "end": 751.282
        },
        {
          "word": "comfortable",
          "start": 751.282,
          "end": 751.917
        },
        {
          "word": "making",
          "start": 751.917,
          "end": 752.263
        },
        {
          "word": "those",
          "start": 752.263,
          "end": 752.551
        },
        {
          "word": "gut",
          "start": 752.551,
          "end": 752.724
        },
        {
          "word": "decisions.",
          "start": 752.724,
          "end": 753.37
        }
      ]
    },
    {
      "orderIndex": 188,
      "startTime": 753.46,
      "endTime": 756.17,
      "text": "They're more comfortable making those intuitive decisions",
      "translationVi": "Họ thoải mái hơn trong việc đưa ra những quyết định mang tính trực giác",
      "ipaUs": "/ðɛr mɔr ˈkʌmfərtəbəl ˈmeɪkɪŋ ðoʊz ɪnˈtuɪtɪv dɪˈsɪʒənz/",
      "properNouns": [],
      "keywords": [
        "intuitive decisions"
      ],
      "explanationAi": "Từ 'intuitive' (tính từ) có nghĩa là thuộc về trực giác, dễ hiểu bằng cảm nhận.",
      "tokenCount": 7,
      "wordTimings": [
        {
          "word": "They're",
          "start": 753.46,
          "end": 753.785
        },
        {
          "word": "more",
          "start": 753.785,
          "end": 754.002
        },
        {
          "word": "comfortable",
          "start": 754.002,
          "end": 754.598
        },
        {
          "word": "making",
          "start": 754.598,
          "end": 754.923
        },
        {
          "word": "those",
          "start": 754.923,
          "end": 755.194
        },
        {
          "word": "intuitive",
          "start": 755.194,
          "end": 755.682
        },
        {
          "word": "decisions",
          "start": 755.682,
          "end": 756.17
        }
      ]
    },
    {
      "orderIndex": 189,
      "startTime": 756.26,
      "endTime": 760.17,
      "text": "that are driven by what they believe about the world",
      "translationVi": "được thúc đẩy bởi những gì họ tin tưởng về thế giới",
      "ipaUs": "/ðæt ɑr ˈdrɪvən baɪ wʌt ðeɪ bɪˈliv əˈbaʊt ðə wɜrld/",
      "properNouns": [],
      "keywords": [
        "driven by",
        "believe"
      ],
      "explanationAi": "Cụm 'driven by' thường được dùng để chỉ động lực cốt lõi chi phối hành vi hoặc quyết định.",
      "tokenCount": 10,
      "wordTimings": [
        {
          "word": "that",
          "start": 756.26,
          "end": 756.624
        },
        {
          "word": "are",
          "start": 756.624,
          "end": 756.897
        },
        {
          "word": "driven",
          "start": 756.897,
          "end": 757.442
        },
        {
          "word": "by",
          "start": 757.442,
          "end": 757.624
        },
        {
          "word": "what",
          "start": 757.624,
          "end": 757.988
        },
        {
          "word": "they",
          "start": 757.988,
          "end": 758.351
        },
        {
          "word": "believe",
          "start": 758.351,
          "end": 758.988
        },
        {
          "word": "about",
          "start": 758.988,
          "end": 759.443
        },
        {
          "word": "the",
          "start": 759.443,
          "end": 759.715
        },
        {
          "word": "world",
          "start": 759.715,
          "end": 760.17
        }
      ]
    },
    {
      "orderIndex": 190,
      "startTime": 760.26,
      "endTime": 762.17,
      "text": "and not just what product is available.",
      "translationVi": "chứ không chỉ đơn thuần là sản phẩm nào đang có sẵn trên thị trường.",
      "ipaUs": "/ænd nɑt ʤʌst wʌt ˈprɑdʌkt ɪz əˈveɪləbəl/",
      "properNouns": [],
      "keywords": [
        "product",
        "available"
      ],
      "explanationAi": "Tính từ 'available' có nghĩa là có sẵn, có thể mua hoặc sử dụng được.",
      "tokenCount": 7,
      "wordTimings": [
        {
          "word": "and",
          "start": 760.26,
          "end": 760.428
        },
        {
          "word": "not",
          "start": 760.428,
          "end": 760.595
        },
        {
          "word": "just",
          "start": 760.595,
          "end": 760.818
        },
        {
          "word": "what",
          "start": 760.818,
          "end": 761.042
        },
        {
          "word": "product",
          "start": 761.042,
          "end": 761.433
        },
        {
          "word": "is",
          "start": 761.433,
          "end": 761.545
        },
        {
          "word": "available.",
          "start": 761.545,
          "end": 762.17
        }
      ]
    },
    {
      "orderIndex": 191,
      "startTime": 762.26,
      "endTime": 764.83,
      "text": "These are the people who stood in line for six hours",
      "translationVi": "Đây là những người đã đứng xếp hàng suốt sáu tiếng đồng hồ",
      "ipaUs": "/ðiːz ɑr ðə ˈpipəl hu stʊd ɪn laɪn fɔr sɪks aʊərz/",
      "properNouns": [],
      "keywords": [
        "stood in line",
        "hours"
      ],
      "explanationAi": "Cụm 'stand in line' đồng nghĩa với 'wait in line', có nghĩa là xếp hàng chờ đợi.",
      "tokenCount": 11,
      "wordTimings": [
        {
          "word": "These",
          "start": 762.26,
          "end": 762.566
        },
        {
          "word": "are",
          "start": 762.566,
          "end": 762.75
        },
        {
          "word": "the",
          "start": 762.75,
          "end": 762.933
        },
        {
          "word": "people",
          "start": 762.933,
          "end": 763.3
        },
        {
          "word": "who",
          "start": 763.3,
          "end": 763.484
        },
        {
          "word": "stood",
          "start": 763.484,
          "end": 763.79
        },
        {
          "word": "in",
          "start": 763.79,
          "end": 763.912
        },
        {
          "word": "line",
          "start": 763.912,
          "end": 764.157
        },
        {
          "word": "for",
          "start": 764.157,
          "end": 764.34
        },
        {
          "word": "six",
          "start": 764.34,
          "end": 764.524
        },
        {
          "word": "hours",
          "start": 764.524,
          "end": 764.83
        }
      ]
    },
    {
      "orderIndex": 192,
      "startTime": 764.92,
      "endTime": 767,
      "text": "to buy an iPhone when they first came out,",
      "translationVi": "để mua một chiếc iPhone khi chúng vừa mới ra mắt,",
      "ipaUs": "/tu baɪ ən ˈaɪˌfoʊn wɛn ðeɪ fɜrst keɪm aʊt/",
      "properNouns": [
        "iPhone"
      ],
      "keywords": [
        "iPhone",
        "came out"
      ],
      "explanationAi": "Phrasal verb 'come out' trong ngữ cảnh sản phẩm công nghệ nghĩa là được phát hành, ra mắt.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "to",
          "start": 764.92,
          "end": 765.042
        },
        {
          "word": "buy",
          "start": 765.042,
          "end": 765.224
        },
        {
          "word": "an",
          "start": 765.224,
          "end": 765.346
        },
        {
          "word": "iPhone",
          "start": 765.346,
          "end": 765.711
        },
        {
          "word": "when",
          "start": 765.711,
          "end": 765.954
        },
        {
          "word": "they",
          "start": 765.954,
          "end": 766.197
        },
        {
          "word": "first",
          "start": 766.197,
          "end": 766.501
        },
        {
          "word": "came",
          "start": 766.501,
          "end": 766.745
        },
        {
          "word": "out,",
          "start": 766.745,
          "end": 767
        }
      ]
    },
    {
      "orderIndex": 193,
      "startTime": 767.09,
      "endTime": 770.17,
      "text": "when you could have bought one off the shelf the next week.",
      "translationVi": "trong khi bạn hoàn toàn có thể mua sẵn một chiếc trên kệ vào tuần tiếp theo.",
      "ipaUs": "/wɛn ju kʊd hæv bɔt wʌn ɔf ðə ʃɛlf ðə nɛkst wiːk/",
      "properNouns": [],
      "keywords": [
        "off the shelf",
        "next week"
      ],
      "explanationAi": "Cụm 'off the shelf' chỉ hàng hóa có sẵn, được bày bán thông thường mà không cần đặt trước hay chờ đợi.",
      "tokenCount": 12,
      "wordTimings": [
        {
          "word": "when",
          "start": 767.09,
          "end": 767.34
        },
        {
          "word": "you",
          "start": 767.34,
          "end": 767.528
        },
        {
          "word": "could",
          "start": 767.528,
          "end": 767.841
        },
        {
          "word": "have",
          "start": 767.841,
          "end": 768.092
        },
        {
          "word": "bought",
          "start": 768.092,
          "end": 768.467
        },
        {
          "word": "one",
          "start": 768.467,
          "end": 768.655
        },
        {
          "word": "off",
          "start": 768.655,
          "end": 768.843
        },
        {
          "word": "the",
          "start": 768.843,
          "end": 769.031
        },
        {
          "word": "shelf",
          "start": 769.031,
          "end": 769.344
        },
        {
          "word": "the",
          "start": 769.344,
          "end": 769.531
        },
        {
          "word": "next",
          "start": 769.531,
          "end": 769.782
        },
        {
          "word": "week.",
          "start": 769.782,
          "end": 770.17
        }
      ]
    },
    {
      "orderIndex": 194,
      "startTime": 770.26,
      "endTime": 775.17,
      "text": "These are the people who spent 40,000 dollars on flat-screen TVs when they first came out,",
      "translationVi": "Đây là những người đã chi 40.000 đô la cho tivi màn hình phẳng khi chúng vừa mới ra mắt,",
      "ipaUs": "/ðiːz ɑr ðə ˈpipəl hu spɛnt ˈfɔrti ˈθaʊzənd ˈdɑlərz ɑn flæt skrin ˌtiˈviz wɛn ðeɪ fɜrst keɪm aʊt/",
      "properNouns": [],
      "keywords": [
        "spent",
        "flat-screen TVs"
      ],
      "explanationAi": "Cấu trúc 'spend + tiền + on + vật gì' dùng để diễn tả việc chi tiền mua sắm.",
      "tokenCount": 16,
      "wordTimings": [
        {
          "word": "These",
          "start": 770.26,
          "end": 770.595
        },
        {
          "word": "are",
          "start": 770.595,
          "end": 770.797
        },
        {
          "word": "the",
          "start": 770.797,
          "end": 770.998
        },
        {
          "word": "people",
          "start": 770.998,
          "end": 771.4
        },
        {
          "word": "who",
          "start": 771.4,
          "end": 771.602
        },
        {
          "word": "spent",
          "start": 771.602,
          "end": 771.937
        },
        {
          "word": "40,000",
          "start": 771.937,
          "end": 772.272
        },
        {
          "word": "dollars",
          "start": 772.272,
          "end": 772.742
        },
        {
          "word": "on",
          "start": 772.742,
          "end": 772.876
        },
        {
          "word": "flat-screen",
          "start": 772.876,
          "end": 773.547
        },
        {
          "word": "TVs",
          "start": 773.547,
          "end": 773.748
        },
        {
          "word": "when",
          "start": 773.748,
          "end": 774.016
        },
        {
          "word": "they",
          "start": 774.016,
          "end": 774.285
        },
        {
          "word": "first",
          "start": 774.285,
          "end": 774.62
        },
        {
          "word": "came",
          "start": 774.62,
          "end": 774.888
        },
        {
          "word": "out,",
          "start": 774.888,
          "end": 775.17
        }
      ]
    },
    {
      "orderIndex": 195,
      "startTime": 775.26,
      "endTime": 777.56,
      "text": "even though the technology was substandard.",
      "translationVi": "mặc dù công nghệ lúc đó còn kém chất lượng.",
      "ipaUs": "/ˈivən ðoʊ ðə tɛkˈnɑləʤi wʌz ˌsʌbˈstændərd/",
      "properNouns": [],
      "keywords": [
        "even though",
        "substandard"
      ],
      "explanationAi": "Từ 'substandard' chỉ chất lượng thấp hơn mức tiêu chuẩn bình thường.",
      "tokenCount": 6,
      "wordTimings": [
        {
          "word": "even",
          "start": 775.26,
          "end": 775.495
        },
        {
          "word": "though",
          "start": 775.495,
          "end": 775.847
        },
        {
          "word": "the",
          "start": 775.847,
          "end": 776.023
        },
        {
          "word": "technology",
          "start": 776.023,
          "end": 776.609
        },
        {
          "word": "was",
          "start": 776.609,
          "end": 776.786
        },
        {
          "word": "substandard.",
          "start": 776.786,
          "end": 777.56
        }
      ]
    },
    {
      "orderIndex": 196,
      "startTime": 778.26,
      "endTime": 782.17,
      "text": "And, by the way, they didn't do it because the technology was so great;",
      "translationVi": "Và nhân tiện, họ không làm điều đó vì công nghệ tuyệt vời đến thế đâu;",
      "ipaUs": "/ænd, baɪ ðə weɪ, ðeɪ ˈdɪnt du ɪt bɪˈkəz ðə tɛkˈnɑləʤi wʌz soʊ ɡreɪt/",
      "properNouns": [],
      "keywords": [
        "by the way",
        "technology"
      ],
      "explanationAi": "Cụm 'by the way' (nhân tiện đây) dùng để chuyển ý hoặc bổ sung một thông tin phụ trong hội thoại.",
      "tokenCount": 14,
      "wordTimings": [
        {
          "word": "And,",
          "start": 778.26,
          "end": 778.545
        },
        {
          "word": "by",
          "start": 778.545,
          "end": 778.681
        },
        {
          "word": "the",
          "start": 778.681,
          "end": 778.885
        },
        {
          "word": "way,",
          "start": 778.885,
          "end": 779.17
        },
        {
          "word": "they",
          "start": 779.17,
          "end": 779.441
        },
        {
          "word": "didn't",
          "start": 779.441,
          "end": 779.781
        },
        {
          "word": "do",
          "start": 779.781,
          "end": 779.916
        },
        {
          "word": "it",
          "start": 779.916,
          "end": 780.052
        },
        {
          "word": "because",
          "start": 780.052,
          "end": 780.527
        },
        {
          "word": "the",
          "start": 780.527,
          "end": 780.731
        },
        {
          "word": "technology",
          "start": 780.731,
          "end": 781.41
        },
        {
          "word": "was",
          "start": 781.41,
          "end": 781.613
        },
        {
          "word": "so",
          "start": 781.613,
          "end": 781.749
        },
        {
          "word": "great;",
          "start": 781.749,
          "end": 782.17
        }
      ]
    },
    {
      "orderIndex": 197,
      "startTime": 782.26,
      "endTime": 784.17,
      "text": "they did it for themselves.",
      "translationVi": "họ làm điều đó vì chính bản thân họ.",
      "ipaUs": "/ðeɪ dɪd ɪt fɔr ðɛrˈsɛlvz/",
      "properNouns": [],
      "keywords": [
        "for themselves"
      ],
      "explanationAi": "Cụm đại từ phản thân 'for themselves' nhấn mạnh rằng họ hành động vì sở thích và cái tôi cá nhân.",
      "tokenCount": 5,
      "wordTimings": [
        {
          "word": "they",
          "start": 782.26,
          "end": 782.576
        },
        {
          "word": "did",
          "start": 782.576,
          "end": 782.812
        },
        {
          "word": "it",
          "start": 782.812,
          "end": 782.97
        },
        {
          "word": "for",
          "start": 782.97,
          "end": 783.207
        },
        {
          "word": "themselves.",
          "start": 783.207,
          "end": 784.17
        }
      ]
    },
    {
      "orderIndex": 198,
      "startTime": 784.26,
      "endTime": 786.17,
      "text": "It's because they wanted to be first.",
      "translationVi": "Đó là bởi vì họ muốn trở thành người dẫn đầu.",
      "ipaUs": "/ɪts bɪˈkəz ðeɪ ˈwɑntɪd tu bi fɜrst/",
      "properNouns": [],
      "keywords": [
        "wanted to be first"
      ],
      "explanationAi": "Thể hiện tâm lý muốn là người đầu tiên sở hữu hoặc trải nghiệm một xu hướng mới.",
      "tokenCount": 7,
      "wordTimings": [
        {
          "word": "It's",
          "start": 784.26,
          "end": 784.444
        },
        {
          "word": "because",
          "start": 784.444,
          "end": 784.872
        },
        {
          "word": "they",
          "start": 784.872,
          "end": 785.117
        },
        {
          "word": "wanted",
          "start": 785.117,
          "end": 785.484
        },
        {
          "word": "to",
          "start": 785.484,
          "end": 785.607
        },
        {
          "word": "be",
          "start": 785.607,
          "end": 785.729
        },
        {
          "word": "first.",
          "start": 785.729,
          "end": 786.17
        }
      ]
    },
    {
      "orderIndex": 199,
      "startTime": 786.26,
      "endTime": 788.67,
      "text": "People don't buy what you do; they buy why you do it",
      "translationVi": "Mọi người không mua những gì bạn làm; họ mua lý do tại sao bạn làm điều đó.",
      "ipaUs": "/ˈpipəl doʊnt baɪ wʌt ju du; ðeɪ baɪ waɪ ju du ɪt/",
      "properNouns": [],
      "keywords": [
        "buy",
        "why you do it"
      ],
      "explanationAi": "Câu nói kinh điển của Simon Sinek nhấn mạnh rằng khách hàng kết nối với mục đích và niềm tin cốt lõi của thương hiệu hơn là sản phẩm vật lý.",
      "tokenCount": 12,
      "wordTimings": [
        {
          "word": "People",
          "start": 786.26,
          "end": 786.62
        },
        {
          "word": "don't",
          "start": 786.62,
          "end": 786.86
        },
        {
          "word": "buy",
          "start": 786.86,
          "end": 787.039
        },
        {
          "word": "what",
          "start": 787.039,
          "end": 787.279
        },
        {
          "word": "you",
          "start": 787.279,
          "end": 787.459
        },
        {
          "word": "do;",
          "start": 787.459,
          "end": 787.651
        },
        {
          "word": "they",
          "start": 787.651,
          "end": 787.891
        },
        {
          "word": "buy",
          "start": 787.891,
          "end": 788.07
        },
        {
          "word": "why",
          "start": 788.07,
          "end": 788.25
        },
        {
          "word": "you",
          "start": 788.25,
          "end": 788.43
        },
        {
          "word": "do",
          "start": 788.43,
          "end": 788.55
        },
        {
          "word": "it",
          "start": 788.55,
          "end": 788.67
        }
      ]
    },
    {
      "orderIndex": 200,
      "startTime": 788.76,
      "endTime": 792.17,
      "text": "and what you do simply proves what you believe.",
      "translationVi": "và những gì bạn làm chỉ đơn giản là chứng minh những gì bạn tin tưởng.",
      "ipaUs": "/ænd wʌt ju du ˈsɪmpli pruvz wʌt ju bɪˈliv/",
      "properNouns": [],
      "keywords": [
        "proves",
        "believe"
      ],
      "explanationAi": "Động từ 'prove' (chứng minh) thể hiện hành động bên ngoài phản ánh niềm tin bên trong.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "and",
          "start": 788.76,
          "end": 789.014
        },
        {
          "word": "what",
          "start": 789.014,
          "end": 789.354
        },
        {
          "word": "you",
          "start": 789.354,
          "end": 789.608
        },
        {
          "word": "do",
          "start": 789.608,
          "end": 789.778
        },
        {
          "word": "simply",
          "start": 789.778,
          "end": 790.287
        },
        {
          "word": "proves",
          "start": 790.287,
          "end": 790.796
        },
        {
          "word": "what",
          "start": 790.796,
          "end": 791.135
        },
        {
          "word": "you",
          "start": 791.135,
          "end": 791.39
        },
        {
          "word": "believe.",
          "start": 791.39,
          "end": 792.17
        }
      ]
    },
    {
      "orderIndex": 201,
      "startTime": 792.26,
      "endTime": 796.17,
      "text": "In fact, people will do the things that prove what they believe.",
      "translationVi": "Thực tế là, mọi người sẽ làm những điều chứng minh cho niềm tin của họ.",
      "ipaUs": "/ɪn fækt, ˈpipəl wɪl du ðɪ ðɪnz ðæt pruv wʌt ðeɪ bɪˈliv/",
      "properNouns": [],
      "keywords": [
        "In fact",
        "prove"
      ],
      "explanationAi": "Cụm từ 'in fact' dùng để nhấn mạnh thêm cho ý chính vừa được nêu ở câu trước.",
      "tokenCount": 12,
      "wordTimings": [
        {
          "word": "In",
          "start": 792.26,
          "end": 792.404
        },
        {
          "word": "fact,",
          "start": 792.404,
          "end": 792.778
        },
        {
          "word": "people",
          "start": 792.778,
          "end": 793.209
        },
        {
          "word": "will",
          "start": 793.209,
          "end": 793.496
        },
        {
          "word": "do",
          "start": 793.496,
          "end": 793.64
        },
        {
          "word": "the",
          "start": 793.64,
          "end": 793.856
        },
        {
          "word": "things",
          "start": 793.856,
          "end": 794.287
        },
        {
          "word": "that",
          "start": 794.287,
          "end": 794.574
        },
        {
          "word": "prove",
          "start": 794.574,
          "end": 794.934
        },
        {
          "word": "what",
          "start": 794.934,
          "end": 795.221
        },
        {
          "word": "they",
          "start": 795.221,
          "end": 795.509
        },
        {
          "word": "believe.",
          "start": 795.509,
          "end": 796.17
        }
      ]
    },
    {
      "orderIndex": 202,
      "startTime": 796.26,
      "endTime": 801.17,
      "text": "The reason that person bought the iPhone in the first six hours,",
      "translationVi": "Lý do mà người đó mua chiếc iPhone trong sáu giờ đầu tiên,",
      "ipaUs": "/ðə ˈrizən ðæt ˈpɜrsən bɔt ði ˈaɪˌfoʊn ɪn ðə fɜrst sɪks ˈaʊərz/",
      "properNouns": [
        "iPhone"
      ],
      "keywords": [
        "iPhone",
        "first six hours"
      ],
      "explanationAi": "Sử dụng tên riêng 'iPhone' làm ví dụ thực tế về hành vi mua sắm dựa trên niềm tin.",
      "tokenCount": 12,
      "wordTimings": [
        {
          "word": "The",
          "start": 796.26,
          "end": 796.537
        },
        {
          "word": "reason",
          "start": 796.537,
          "end": 797.091
        },
        {
          "word": "that",
          "start": 797.091,
          "end": 797.46
        },
        {
          "word": "person",
          "start": 797.46,
          "end": 798.014
        },
        {
          "word": "bought",
          "start": 798.014,
          "end": 798.567
        },
        {
          "word": "the",
          "start": 798.567,
          "end": 798.844
        },
        {
          "word": "iPhone",
          "start": 798.844,
          "end": 799.398
        },
        {
          "word": "in",
          "start": 799.398,
          "end": 799.583
        },
        {
          "word": "the",
          "start": 799.583,
          "end": 799.859
        },
        {
          "word": "first",
          "start": 799.859,
          "end": 800.321
        },
        {
          "word": "six",
          "start": 800.321,
          "end": 800.598
        },
        {
          "word": "hours,",
          "start": 800.598,
          "end": 801.17
        }
      ]
    },
    {
      "orderIndex": 203,
      "startTime": 801.26,
      "endTime": 805.57,
      "text": "stood in line for six hours, was because of what they believed about the world,",
      "translationVi": "xếp hàng suốt sáu tiếng đồng hồ, là vì những gì họ tin tưởng về thế giới,",
      "ipaUs": "/stʊd ɪn laɪn fɔr sɪks ˈaʊərz, wʌz bɪˈkəz ʌv wʌt ðeɪ bɪˈlivd əˈbaʊt ðə wɜrld/",
      "properNouns": [],
      "keywords": [
        "stood in line",
        "believed"
      ],
      "explanationAi": "Cấu trúc 'stood in line' có nghĩa là xếp hàng chờ đợi, một hiện tượng quen thuộc khi sản phẩm Apple ra mắt.",
      "tokenCount": 15,
      "wordTimings": [
        {
          "word": "stood",
          "start": 801.26,
          "end": 801.59
        },
        {
          "word": "in",
          "start": 801.59,
          "end": 801.721
        },
        {
          "word": "line",
          "start": 801.721,
          "end": 801.985
        },
        {
          "word": "for",
          "start": 801.985,
          "end": 802.183
        },
        {
          "word": "six",
          "start": 802.183,
          "end": 802.38
        },
        {
          "word": "hours,",
          "start": 802.38,
          "end": 802.789
        },
        {
          "word": "was",
          "start": 802.789,
          "end": 802.987
        },
        {
          "word": "because",
          "start": 802.987,
          "end": 803.448
        },
        {
          "word": "of",
          "start": 803.448,
          "end": 803.58
        },
        {
          "word": "what",
          "start": 803.58,
          "end": 803.843
        },
        {
          "word": "they",
          "start": 803.843,
          "end": 804.107
        },
        {
          "word": "believed",
          "start": 804.107,
          "end": 804.634
        },
        {
          "word": "about",
          "start": 804.634,
          "end": 804.964
        },
        {
          "word": "the",
          "start": 804.964,
          "end": 805.161
        },
        {
          "word": "world,",
          "start": 805.161,
          "end": 805.57
        }
      ]
    },
    {
      "orderIndex": 204,
      "startTime": 805.66,
      "endTime": 808.67,
      "text": "and how they wanted everybody to see them: they were first.",
      "translationVi": "và cách họ muốn mọi người nhìn nhận họ: họ là người dẫn đầu.",
      "ipaUs": "/ænd haʊ ðeɪ ˈwɑntɪd ˈɛvriˌbɑdi tu si ðəm: ðeɪ wɜr fɜrst/",
      "properNouns": [],
      "keywords": [
        "everybody",
        "first"
      ],
      "explanationAi": "Mục đích sâu xa của việc mua hàng là để khẳng định bản sắc cá nhân ('they were first').",
      "tokenCount": 11,
      "wordTimings": [
        {
          "word": "and",
          "start": 805.66,
          "end": 805.839
        },
        {
          "word": "how",
          "start": 805.839,
          "end": 806.018
        },
        {
          "word": "they",
          "start": 806.018,
          "end": 806.257
        },
        {
          "word": "wanted",
          "start": 806.257,
          "end": 806.616
        },
        {
          "word": "everybody",
          "start": 806.616,
          "end": 807.153
        },
        {
          "word": "to",
          "start": 807.153,
          "end": 807.272
        },
        {
          "word": "see",
          "start": 807.272,
          "end": 807.452
        },
        {
          "word": "them:",
          "start": 807.452,
          "end": 807.762
        },
        {
          "word": "they",
          "start": 807.762,
          "end": 808.001
        },
        {
          "word": "were",
          "start": 808.001,
          "end": 808.24
        },
        {
          "word": "first.",
          "start": 808.24,
          "end": 808.67
        }
      ]
    },
    {
      "orderIndex": 205,
      "startTime": 808.76,
      "endTime": 811.17,
      "text": "People don't buy what you do; they buy why you do it.",
      "translationVi": "Mọi người không mua những gì bạn làm; họ mua lý do tại sao bạn làm điều đó.",
      "ipaUs": "/ˈpipəl doʊnt baɪ wʌt ju du; ðeɪ baɪ waɪ ju du ɪt/",
      "properNouns": [],
      "keywords": [
        "buy",
        "why you do it"
      ],
      "explanationAi": "Sự lặp lại thông điệp cốt lõi nhằm khắc sâu vào tâm trí người nghe.",
      "tokenCount": 12,
      "wordTimings": [
        {
          "word": "People",
          "start": 808.76,
          "end": 809.101
        },
        {
          "word": "don't",
          "start": 809.101,
          "end": 809.328
        },
        {
          "word": "buy",
          "start": 809.328,
          "end": 809.499
        },
        {
          "word": "what",
          "start": 809.499,
          "end": 809.726
        },
        {
          "word": "you",
          "start": 809.726,
          "end": 809.897
        },
        {
          "word": "do;",
          "start": 809.897,
          "end": 810.079
        },
        {
          "word": "they",
          "start": 810.079,
          "end": 810.306
        },
        {
          "word": "buy",
          "start": 810.306,
          "end": 810.477
        },
        {
          "word": "why",
          "start": 810.477,
          "end": 810.647
        },
        {
          "word": "you",
          "start": 810.647,
          "end": 810.818
        },
        {
          "word": "do",
          "start": 810.818,
          "end": 810.931
        },
        {
          "word": "it.",
          "start": 810.931,
          "end": 811.17
        }
      ]
    },
    {
      "orderIndex": 206,
      "startTime": 811.26,
      "endTime": 813.17,
      "text": "So let me give you a famous example,",
      "translationVi": "Vì vậy, hãy để tôi đưa cho bạn một ví dụ nổi tiếng,",
      "ipaUs": "/soʊ lɛt mi gɪv ju ə ˈfeɪməs ɪgˈzæmpəl/",
      "properNouns": [],
      "keywords": [
        "famous example",
        "let me give you"
      ],
      "explanationAi": "Cụm 'let me give you' là cách chuyển ý tự nhiên trong văn nói thuyết trình.",
      "tokenCount": 8,
      "wordTimings": [
        {
          "word": "So",
          "start": 811.26,
          "end": 811.39
        },
        {
          "word": "let",
          "start": 811.39,
          "end": 811.585
        },
        {
          "word": "me",
          "start": 811.585,
          "end": 811.715
        },
        {
          "word": "give",
          "start": 811.715,
          "end": 811.975
        },
        {
          "word": "you",
          "start": 811.975,
          "end": 812.17
        },
        {
          "word": "a",
          "start": 812.17,
          "end": 812.247
        },
        {
          "word": "famous",
          "start": 812.247,
          "end": 812.637
        },
        {
          "word": "example,",
          "start": 812.637,
          "end": 813.17
        }
      ]
    },
    {
      "orderIndex": 207,
      "startTime": 813.26,
      "endTime": 817.77,
      "text": "a famous failure and a famous success of the law of diffusion of innovation.",
      "translationVi": "một thất bại nổi tiếng và một thành công nổi tiếng của quy luật khuếch tán đổi mới.",
      "ipaUs": "/ə ˈfeɪməs ˈfeɪljər ænd ə ˈfeɪməs səkˈsɛs ʌv ðə lɔ ʌv dɪˈfyuʒən ʌv ˌɪnəˈveɪʃən/",
      "properNouns": [],
      "keywords": [
        "diffusion of innovation",
        "failure",
        "success"
      ],
      "explanationAi": "'Diffusion of innovation' là một thuật ngữ học thuật chỉ cách thức các ý tưởng hoặc sản phẩm mới lan truyền trong thị trường.",
      "tokenCount": 14,
      "wordTimings": [
        {
          "word": "a",
          "start": 813.26,
          "end": 813.344
        },
        {
          "word": "famous",
          "start": 813.344,
          "end": 813.763
        },
        {
          "word": "failure",
          "start": 813.763,
          "end": 814.251
        },
        {
          "word": "and",
          "start": 814.251,
          "end": 814.461
        },
        {
          "word": "a",
          "start": 814.461,
          "end": 814.545
        },
        {
          "word": "famous",
          "start": 814.545,
          "end": 814.963
        },
        {
          "word": "success",
          "start": 814.963,
          "end": 815.452
        },
        {
          "word": "of",
          "start": 815.452,
          "end": 815.592
        },
        {
          "word": "the",
          "start": 815.592,
          "end": 815.801
        },
        {
          "word": "law",
          "start": 815.801,
          "end": 816.011
        },
        {
          "word": "of",
          "start": 816.011,
          "end": 816.15
        },
        {
          "word": "diffusion",
          "start": 816.15,
          "end": 816.779
        },
        {
          "word": "of",
          "start": 816.779,
          "end": 816.918
        },
        {
          "word": "innovation.",
          "start": 816.918,
          "end": 817.77
        }
      ]
    },
    {
      "orderIndex": 208,
      "startTime": 817.86,
      "endTime": 819.17,
      "text": "First, the famous failure.",
      "translationVi": "Đầu tiên, thất bại nổi tiếng.",
      "ipaUs": "/fɜrst, ðə ˈfeɪməs ˈfeɪljər/",
      "properNouns": [],
      "keywords": [
        "First",
        "failure"
      ],
      "explanationAi": "Dùng từ nối 'First' để sắp xếp trật tự các luận điểm trong bài thuyết trình.",
      "tokenCount": 4,
      "wordTimings": [
        {
          "word": "First,",
          "start": 817.86,
          "end": 818.193
        },
        {
          "word": "the",
          "start": 818.193,
          "end": 818.354
        },
        {
          "word": "famous",
          "start": 818.354,
          "end": 818.676
        },
        {
          "word": "failure.",
          "start": 818.676,
          "end": 819.17
        }
      ]
    },
    {
      "orderIndex": 209,
      "startTime": 819.26,
      "endTime": 821.17,
      "text": "It's a commercial example.",
      "translationVi": "Đó là một ví dụ thương mại.",
      "ipaUs": "/ɪts ə kəˈmɜrʃəl ɪgˈzæmpəl/",
      "properNouns": [],
      "keywords": [
        "commercial",
        "example"
      ],
      "explanationAi": "Tính từ 'commercial' chỉ các hoạt động kinh doanh, thương mại.",
      "tokenCount": 4,
      "wordTimings": [
        {
          "word": "It's",
          "start": 819.26,
          "end": 819.505
        },
        {
          "word": "a",
          "start": 819.505,
          "end": 819.603
        },
        {
          "word": "commercial",
          "start": 819.603,
          "end": 820.419
        },
        {
          "word": "example.",
          "start": 820.419,
          "end": 821.17
        }
      ]
    },
    {
      "orderIndex": 210,
      "startTime": 821.26,
      "endTime": 823.43,
      "text": "As we said before, the recipe for success",
      "translationVi": "Như chúng ta đã nói trước đó, công thức cho thành công",
      "ipaUs": "/æz wi sɛd bɪˈfɔr, ðə ˈrɛsəpi fɔr səkˈsɛs/",
      "properNouns": [],
      "keywords": [
        "recipe for success",
        "As we said before"
      ],
      "explanationAi": "Thành ngữ 'recipe for success' ám chỉ những yếu tố kết hợp lại tạo nên thành công.",
      "tokenCount": 8,
      "wordTimings": [
        {
          "word": "As",
          "start": 821.26,
          "end": 821.387
        },
        {
          "word": "we",
          "start": 821.387,
          "end": 821.514
        },
        {
          "word": "said",
          "start": 821.514,
          "end": 821.768
        },
        {
          "word": "before,",
          "start": 821.768,
          "end": 822.224
        },
        {
          "word": "the",
          "start": 822.224,
          "end": 822.415
        },
        {
          "word": "recipe",
          "start": 822.415,
          "end": 822.795
        },
        {
          "word": "for",
          "start": 822.795,
          "end": 822.986
        },
        {
          "word": "success",
          "start": 822.986,
          "end": 823.43
        }
      ]
    },
    {
      "orderIndex": 211,
      "startTime": 823.52,
      "endTime": 826.83,
      "text": "is money and the right people and the right market conditions.",
      "translationVi": "chính là tiền bạc, những con người phù hợp và các điều kiện thị trường thuận lợi.",
      "ipaUs": "/ɪz ˈmʌni ænd ðə raɪt ˈpipəl ænd ðə raɪt ˈmɑrkɪt kənˈdɪʃənz/",
      "properNouns": [],
      "keywords": [
        "money",
        "right people",
        "market conditions"
      ],
      "explanationAi": "Liệt kê ba yếu tố truyền thống thường được cho là nền tảng của một doanh nghiệp.",
      "tokenCount": 11,
      "wordTimings": [
        {
          "word": "is",
          "start": 823.52,
          "end": 823.644
        },
        {
          "word": "money",
          "start": 823.644,
          "end": 823.956
        },
        {
          "word": "and",
          "start": 823.956,
          "end": 824.142
        },
        {
          "word": "the",
          "start": 824.142,
          "end": 824.329
        },
        {
          "word": "right",
          "start": 824.329,
          "end": 824.64
        },
        {
          "word": "people",
          "start": 824.64,
          "end": 825.013
        },
        {
          "word": "and",
          "start": 825.013,
          "end": 825.2
        },
        {
          "word": "the",
          "start": 825.2,
          "end": 825.387
        },
        {
          "word": "right",
          "start": 825.387,
          "end": 825.698
        },
        {
          "word": "market",
          "start": 825.698,
          "end": 826.071
        },
        {
          "word": "conditions.",
          "start": 826.071,
          "end": 826.83
        }
      ]
    },
    {
      "orderIndex": 212,
      "startTime": 826.92,
      "endTime": 828.6,
      "text": "You should have success then.",
      "translationVi": "Lẽ ra bạn phải thành công chứ.",
      "ipaUs": "/ju ʃʊd hæv səkˈsɛs ðɛn/",
      "properNouns": [],
      "keywords": [
        "should have success",
        "then"
      ],
      "explanationAi": "Cấu trúc 'should have + V3/ed' diễn tả một suy luận logic dựa trên các điều kiện đã có.",
      "tokenCount": 5,
      "wordTimings": [
        {
          "word": "You",
          "start": 826.92,
          "end": 827.112
        },
        {
          "word": "should",
          "start": 827.112,
          "end": 827.497
        },
        {
          "word": "have",
          "start": 827.497,
          "end": 827.754
        },
        {
          "word": "success",
          "start": 827.754,
          "end": 828.202
        },
        {
          "word": "then.",
          "start": 828.202,
          "end": 828.6
        }
      ]
    },
    {
      "orderIndex": 213,
      "startTime": 828.69,
      "endTime": 830.17,
      "text": "Look at TiVo.",
      "translationVi": "Hãy nhìn vào TiVo xem.",
      "ipaUs": "/lʊk æt ˈtivoʊ/",
      "properNouns": [
        "TiVo"
      ],
      "keywords": [
        "TiVo",
        "Look at"
      ],
      "explanationAi": "TiVo là tên một công ty ghi hình kỹ thuật số nổi tiếng được dùng làm minh họa.",
      "tokenCount": 3,
      "wordTimings": [
        {
          "word": "Look",
          "start": 828.69,
          "end": 829.175
        },
        {
          "word": "at",
          "start": 829.175,
          "end": 829.418
        },
        {
          "word": "TiVo.",
          "start": 829.418,
          "end": 830.17
        }
      ]
    },
    {
      "orderIndex": 214,
      "startTime": 830.26,
      "endTime": 834.17,
      "text": "From the time TiVo came out about eight or nine years ago to this current day,",
      "translationVi": "Từ khi TiVo ra mắt khoảng tám hoặc chín năm trước cho đến tận ngày nay,",
      "ipaUs": "/frʌm ðə taɪm ˈtivoʊ keɪm aʊt əˈbaʊt eɪt ɔr naɪn jɪrz əˈgoʊ tu ðɪs ˈkɜrənt deɪ/",
      "properNouns": [
        "TiVo"
      ],
      "keywords": [
        "came out",
        "current day"
      ],
      "explanationAi": "Cụm từ 'came out' mang nghĩa là được tung ra thị trường hoặc phát hành.",
      "tokenCount": 16,
      "wordTimings": [
        {
          "word": "From",
          "start": 830.26,
          "end": 830.507
        },
        {
          "word": "the",
          "start": 830.507,
          "end": 830.693
        },
        {
          "word": "time",
          "start": 830.693,
          "end": 830.941
        },
        {
          "word": "TiVo",
          "start": 830.941,
          "end": 831.188
        },
        {
          "word": "came",
          "start": 831.188,
          "end": 831.435
        },
        {
          "word": "out",
          "start": 831.435,
          "end": 831.621
        },
        {
          "word": "about",
          "start": 831.621,
          "end": 831.93
        },
        {
          "word": "eight",
          "start": 831.93,
          "end": 832.24
        },
        {
          "word": "or",
          "start": 832.24,
          "end": 832.363
        },
        {
          "word": "nine",
          "start": 832.363,
          "end": 832.611
        },
        {
          "word": "years",
          "start": 832.611,
          "end": 832.92
        },
        {
          "word": "ago",
          "start": 832.92,
          "end": 833.106
        },
        {
          "word": "to",
          "start": 833.106,
          "end": 833.23
        },
        {
          "word": "this",
          "start": 833.23,
          "end": 833.477
        },
        {
          "word": "current",
          "start": 833.477,
          "end": 833.91
        },
        {
          "word": "day,",
          "start": 833.91,
          "end": 834.17
        }
      ]
    },
    {
      "orderIndex": 215,
      "startTime": 834.26,
      "endTime": 839.79,
      "text": "they are the single highest-quality product on the market, hands down, there is no dispute.",
      "translationVi": "họ là sản phẩm có chất lượng cao nhất trên thị trường một cách tuyệt đối, không có gì phải bàn cãi.",
      "ipaUs": "/ðeɪ ɑr ðə ˈsɪŋgəl ˈhaɪəst ˈkwɑləti ˈprɑdʌkt ɑn ðə ˈmɑrkɪt, hændz daʊn, ðɛr ɪz noʊ dɪˈspyut/",
      "properNouns": [],
      "keywords": [
        "highest-quality",
        "hands down",
        "no dispute"
      ],
      "explanationAi": "Thành ngữ 'hands down' có nghĩa là hoàn toàn chắc chắn, không có đối thủ hay nghi ngờ gì.",
      "tokenCount": 15,
      "wordTimings": [
        {
          "word": "they",
          "start": 834.26,
          "end": 834.545
        },
        {
          "word": "are",
          "start": 834.545,
          "end": 834.759
        },
        {
          "word": "the",
          "start": 834.759,
          "end": 834.973
        },
        {
          "word": "single",
          "start": 834.973,
          "end": 835.4
        },
        {
          "word": "highest-quality",
          "start": 835.4,
          "end": 836.398
        },
        {
          "word": "product",
          "start": 836.398,
          "end": 836.897
        },
        {
          "word": "on",
          "start": 836.897,
          "end": 837.039
        },
        {
          "word": "the",
          "start": 837.039,
          "end": 837.253
        },
        {
          "word": "market,",
          "start": 837.253,
          "end": 837.766
        },
        {
          "word": "hands",
          "start": 837.766,
          "end": 838.122
        },
        {
          "word": "down,",
          "start": 838.122,
          "end": 838.493
        },
        {
          "word": "there",
          "start": 838.493,
          "end": 838.849
        },
        {
          "word": "is",
          "start": 838.849,
          "end": 838.992
        },
        {
          "word": "no",
          "start": 838.992,
          "end": 839.134
        },
        {
          "word": "dispute.",
          "start": 839.134,
          "end": 839.79
        }
      ]
    },
    {
      "orderIndex": 216,
      "startTime": 840.86,
      "endTime": 842.6,
      "text": "They were extremely well-funded.",
      "translationVi": "Họ được rót vốn cực kỳ dồi dào.",
      "ipaUs": "/ðeɪ wɜr ɪkˈstrimli wɛl ˈfʌndɪd/",
      "properNouns": [],
      "keywords": [
        "extremely",
        "well-funded"
      ],
      "explanationAi": "Tính từ ghép 'well-funded' chỉ một dự án hoặc công ty có nguồn tài chính vững mạnh.",
      "tokenCount": 4,
      "wordTimings": [
        {
          "word": "They",
          "start": 840.86,
          "end": 841.098
        },
        {
          "word": "were",
          "start": 841.098,
          "end": 841.337
        },
        {
          "word": "extremely",
          "start": 841.337,
          "end": 841.873
        },
        {
          "word": "well-funded.",
          "start": 841.873,
          "end": 842.6
        }
      ]
    },
    {
      "orderIndex": 217,
      "startTime": 842.69,
      "endTime": 844.3,
      "text": "Market conditions were fantastic.",
      "translationVi": "Điều kiện thị trường lúc đó thật tuyệt vời.",
      "ipaUs": "/ˈmɑrkət kənˈdɪʃənz wɜr fænˈtæstɪk/",
      "properNouns": [],
      "keywords": [
        "market conditions",
        "fantastic"
      ],
      "explanationAi": "Cụm từ 'market conditions' dùng để chỉ tình hình kinh tế chung của thị trường tại một thời điểm.",
      "tokenCount": 4,
      "wordTimings": [
        {
          "word": "Market",
          "start": 842.69,
          "end": 843
        },
        {
          "word": "conditions",
          "start": 843,
          "end": 843.516
        },
        {
          "word": "were",
          "start": 843.516,
          "end": 843.722
        },
        {
          "word": "fantastic.",
          "start": 843.722,
          "end": 844.3
        }
      ]
    },
    {
      "orderIndex": 218,
      "startTime": 844.39,
      "endTime": 846.17,
      "text": "I mean, we use TiVo as verb.",
      "translationVi": "Ý tôi là, chúng ta dùng từ TiVo như một động từ.",
      "ipaUs": "/aɪ min, wi yuz ˈtivoʊ æz vɜrb/",
      "properNouns": [
        "TiVo"
      ],
      "keywords": [
        "TiVo",
        "as verb"
      ],
      "explanationAi": "Hiện tượng danh từ riêng (tên thương hiệu) chuyển thành động từ rất phổ biến trong tiếng Anh (ví dụ: to Google).",
      "tokenCount": 7,
      "wordTimings": [
        {
          "word": "I",
          "start": 844.39,
          "end": 844.481
        },
        {
          "word": "mean,",
          "start": 844.481,
          "end": 844.873
        },
        {
          "word": "we",
          "start": 844.873,
          "end": 845.024
        },
        {
          "word": "use",
          "start": 845.024,
          "end": 845.25
        },
        {
          "word": "TiVo",
          "start": 845.25,
          "end": 845.552
        },
        {
          "word": "as",
          "start": 845.552,
          "end": 845.702
        },
        {
          "word": "verb.",
          "start": 845.702,
          "end": 846.17
        }
      ]
    },
    {
      "orderIndex": 219,
      "startTime": 846.26,
      "endTime": 849.52,
      "text": "I TiVo stuff on my piece-of-junk Time Warner DVR all the time.",
      "translationVi": "Tôi ghi hình mấy thứ trên cái đầu thu DVR ruồi bắp Time Warner của mình suốt.",
      "ipaUs": "/aɪ ˈtivoʊ stʌf ɑn maɪ pis-əv-ʤʌŋk taɪm ˈwɔrnər ˌdi-vi-ˈɛr ɔl ðə taɪm/",
      "properNouns": [
        "TiVo",
        "Time Warner",
        "DVR"
      ],
      "keywords": [
        "piece-of-junk",
        "DVR",
        "all the time"
      ],
      "explanationAi": "Cụm từ 'piece-of-junk' (ghép bởi dấu gạch nối) là tính từ chỉ đồ đạc cũ kỹ, tồi tàn hoặc kém chất lượng.",
      "tokenCount": 12,
      "wordTimings": [
        {
          "word": "I",
          "start": 846.26,
          "end": 846.338
        },
        {
          "word": "TiVo",
          "start": 846.338,
          "end": 846.596
        },
        {
          "word": "stuff",
          "start": 846.596,
          "end": 846.92
        },
        {
          "word": "on",
          "start": 846.92,
          "end": 847.049
        },
        {
          "word": "my",
          "start": 847.049,
          "end": 847.178
        },
        {
          "word": "piece-of-junk",
          "start": 847.178,
          "end": 847.89
        },
        {
          "word": "Time",
          "start": 847.89,
          "end": 848.149
        },
        {
          "word": "Warner",
          "start": 848.149,
          "end": 848.537
        },
        {
          "word": "DVR",
          "start": 848.537,
          "end": 848.731
        },
        {
          "word": "all",
          "start": 848.731,
          "end": 848.925
        },
        {
          "word": "the",
          "start": 848.925,
          "end": 849.119
        },
        {
          "word": "time.",
          "start": 849.119,
          "end": 849.52
        }
      ]
    },
    {
      "orderIndex": 220,
      "startTime": 852.06,
      "endTime": 854.17,
      "text": "But TiVo's a commercial failure.",
      "translationVi": "Nhưng TiVo lại là một thất bại thương mại.",
      "ipaUs": "/bʌt ˈtivoʊz ə kəˈmɜrʃəl ˈfeɪlyər/",
      "properNouns": [
        "TiVo"
      ],
      "keywords": [
        "commercial failure"
      ],
      "explanationAi": "Cụm từ 'commercial failure' chỉ một sản phẩm/dịch vụ không đạt doanh thu hoặc thất bại trên thị trường.",
      "tokenCount": 5,
      "wordTimings": [
        {
          "word": "But",
          "start": 852.06,
          "end": 852.283
        },
        {
          "word": "TiVo's",
          "start": 852.283,
          "end": 852.654
        },
        {
          "word": "a",
          "start": 852.654,
          "end": 852.744
        },
        {
          "word": "commercial",
          "start": 852.744,
          "end": 853.486
        },
        {
          "word": "failure.",
          "start": 853.486,
          "end": 854.17
        }
      ]
    },
    {
      "orderIndex": 221,
      "startTime": 854.26,
      "endTime": 856.17,
      "text": "They've never made money.",
      "translationVi": "Họ chưa bao giờ kiếm được lợi nhuận.",
      "ipaUs": "/ðeɪv ˈnɛvər meɪd ˈmʌni/",
      "properNouns": [],
      "keywords": [
        "made money"
      ],
      "explanationAi": "Cấu trúc hiện tại hoàn thành 'have never made money' diễn tả trạng thái tính đến nay công ty vẫn chưa có lãi.",
      "tokenCount": 4,
      "wordTimings": [
        {
          "word": "They've",
          "start": 854.26,
          "end": 854.776
        },
        {
          "word": "never",
          "start": 854.776,
          "end": 855.206
        },
        {
          "word": "made",
          "start": 855.206,
          "end": 855.551
        },
        {
          "word": "money.",
          "start": 855.551,
          "end": 856.17
        }
      ]
    },
    {
      "orderIndex": 222,
      "startTime": 856.26,
      "endTime": 860.17,
      "text": "And when they went IPO, their stock was at about 30 or 40 dollars",
      "translationVi": "Và khi họ phát hành cổ phiếu lần đầu ra công chúng (IPO), giá cổ phiếu ở mức khoảng 30 hoặc 40 đô la",
      "ipaUs": "/ænd wɛn ðeɪ wɛnt ˌaɪ-pi-ˈoʊ, ðɛr stɑk wəz æt əˈbaʊt ˈθɜrti ɔr ˈfɔrti ˈdɑlərz/",
      "properNouns": [
        "IPO"
      ],
      "keywords": [
        "went IPO",
        "stock"
      ],
      "explanationAi": "Cụm 'went IPO' dùng để chỉ sự kiện một công ty lần đầu tiên chào bán cổ phiếu ra công chúng (Initial Public Offering).",
      "tokenCount": 14,
      "wordTimings": [
        {
          "word": "And",
          "start": 856.26,
          "end": 856.485
        },
        {
          "word": "when",
          "start": 856.485,
          "end": 856.784
        },
        {
          "word": "they",
          "start": 856.784,
          "end": 857.084
        },
        {
          "word": "went",
          "start": 857.084,
          "end": 857.384
        },
        {
          "word": "IPO,",
          "start": 857.384,
          "end": 857.698
        },
        {
          "word": "their",
          "start": 857.698,
          "end": 858.073
        },
        {
          "word": "stock",
          "start": 858.073,
          "end": 858.447
        },
        {
          "word": "was",
          "start": 858.447,
          "end": 858.672
        },
        {
          "word": "at",
          "start": 858.672,
          "end": 858.822
        },
        {
          "word": "about",
          "start": 858.822,
          "end": 859.196
        },
        {
          "word": "30",
          "start": 859.196,
          "end": 859.346
        },
        {
          "word": "or",
          "start": 859.346,
          "end": 859.496
        },
        {
          "word": "40",
          "start": 859.496,
          "end": 859.646
        },
        {
          "word": "dollars",
          "start": 859.646,
          "end": 860.17
        }
      ]
    },
    {
      "orderIndex": 223,
      "startTime": 860.26,
      "endTime": 862.63,
      "text": "and then plummeted, and it's never traded above 10.",
      "translationVi": "rồi lao dốc, và nó chưa bao giờ giao dịch vượt mốc 10 đô la.",
      "ipaUs": "/ænd ðɛn ˈplʌmətɪd, ænd ɪts ˈnɛvər ˈtreɪdɪd əˈbʌv tɛn/",
      "properNouns": [],
      "keywords": [
        "plummeted",
        "traded above"
      ],
      "explanationAi": "Động từ 'plummet' có nghĩa là rơi thẳng xuống, lao dốc mạnh (thường dùng cho giá cả hoặc số liệu).",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "and",
          "start": 860.26,
          "end": 860.424
        },
        {
          "word": "then",
          "start": 860.424,
          "end": 860.642
        },
        {
          "word": "plummeted,",
          "start": 860.642,
          "end": 861.199
        },
        {
          "word": "and",
          "start": 861.199,
          "end": 861.363
        },
        {
          "word": "it's",
          "start": 861.363,
          "end": 861.527
        },
        {
          "word": "never",
          "start": 861.527,
          "end": 861.8
        },
        {
          "word": "traded",
          "start": 861.8,
          "end": 862.128
        },
        {
          "word": "above",
          "start": 862.128,
          "end": 862.401
        },
        {
          "word": "10.",
          "start": 862.401,
          "end": 862.63
        }
      ]
    },
    {
      "orderIndex": 224,
      "startTime": 862.72,
      "endTime": 865.17,
      "text": "In fact, I don't think it's even traded above six,",
      "translationVi": "Thực ra, tôi không nghĩ nó thậm chí từng vượt qua mức 6 đô la,",
      "ipaUs": "/ɪn fækt, aɪ doʊnt θɪŋk ɪts ˈivən ˈtreɪdɪd əˈbʌv sɪks/",
      "properNouns": [],
      "keywords": [
        "In fact",
        "traded above"
      ],
      "explanationAi": "Cụm 'In fact' dùng để bổ sung chi tiết nhấn mạnh hoặc đính kèm một thực tế đáng ngạc nhiên hơn.",
      "tokenCount": 10,
      "wordTimings": [
        {
          "word": "In",
          "start": 862.72,
          "end": 862.844
        },
        {
          "word": "fact,",
          "start": 862.844,
          "end": 863.165
        },
        {
          "word": "I",
          "start": 863.165,
          "end": 863.24
        },
        {
          "word": "don't",
          "start": 863.24,
          "end": 863.487
        },
        {
          "word": "think",
          "start": 863.487,
          "end": 863.797
        },
        {
          "word": "it's",
          "start": 863.797,
          "end": 863.982
        },
        {
          "word": "even",
          "start": 863.982,
          "end": 864.23
        },
        {
          "word": "traded",
          "start": 864.23,
          "end": 864.601
        },
        {
          "word": "above",
          "start": 864.601,
          "end": 864.91
        },
        {
          "word": "six,",
          "start": 864.91,
          "end": 865.17
        }
      ]
    },
    {
      "orderIndex": 225,
      "startTime": 865.26,
      "endTime": 867.17,
      "text": "except for a couple of little spikes.",
      "translationVi": "ngoại trừ một vài đợt tăng vọt nhỏ.",
      "ipaUs": "/ɪkˈsɛpt fər ə ˈkʌpəl əv ˈlɪtəl spaɪks/",
      "properNouns": [],
      "keywords": [
        "couple of",
        "spikes"
      ],
      "explanationAi": "Danh từ 'spike' ở đây chỉ sự tăng đột biến (của giá cổ phiếu trong thời gian ngắn).",
      "tokenCount": 7,
      "wordTimings": [
        {
          "word": "except",
          "start": 865.26,
          "end": 865.614
        },
        {
          "word": "for",
          "start": 865.614,
          "end": 865.791
        },
        {
          "word": "a",
          "start": 865.791,
          "end": 865.861
        },
        {
          "word": "couple",
          "start": 865.861,
          "end": 866.215
        },
        {
          "word": "of",
          "start": 866.215,
          "end": 866.333
        },
        {
          "word": "little",
          "start": 866.333,
          "end": 866.687
        },
        {
          "word": "spikes.",
          "start": 866.687,
          "end": 867.17
        }
      ]
    },
    {
      "orderIndex": 226,
      "startTime": 867.26,
      "endTime": 872.17,
      "text": "Because you see, when TiVo launched their product, they told us all what they had.",
      "translationVi": "Bởi vì bạn thấy đấy, khi TiVo tung ra sản phẩm của họ, họ đã kể hết cho chúng ta nghe họ có những gì.",
      "ipaUs": "/bɪˈkəz ju si, wɛn ˈtivoʊ lɔntʃt ðɛr ˈprɑdəkt, ðeɪ toʊld ʌs ɔl wʌt ðeɪ hæd/",
      "properNouns": [
        "TiVo"
      ],
      "keywords": [
        "launched",
        "product"
      ],
      "explanationAi": "Cụm 'launched their product' chỉ sự kiện ra mắt sản phẩm mới ra thị trường.",
      "tokenCount": 15,
      "wordTimings": [
        {
          "word": "Because",
          "start": 867.26,
          "end": 867.754
        },
        {
          "word": "you",
          "start": 867.754,
          "end": 867.965
        },
        {
          "word": "see,",
          "start": 867.965,
          "end": 868.262
        },
        {
          "word": "when",
          "start": 868.262,
          "end": 868.544
        },
        {
          "word": "TiVo",
          "start": 868.544,
          "end": 868.826
        },
        {
          "word": "launched",
          "start": 868.826,
          "end": 869.39
        },
        {
          "word": "their",
          "start": 869.39,
          "end": 869.743
        },
        {
          "word": "product,",
          "start": 869.743,
          "end": 870.322
        },
        {
          "word": "they",
          "start": 870.322,
          "end": 870.604
        },
        {
          "word": "told",
          "start": 870.604,
          "end": 870.886
        },
        {
          "word": "us",
          "start": 870.886,
          "end": 871.027
        },
        {
          "word": "all",
          "start": 871.027,
          "end": 871.239
        },
        {
          "word": "what",
          "start": 871.239,
          "end": 871.521
        },
        {
          "word": "they",
          "start": 871.521,
          "end": 871.803
        },
        {
          "word": "had.",
          "start": 871.803,
          "end": 872.17
        }
      ]
    },
    {
      "orderIndex": 227,
      "startTime": 872.26,
      "endTime": 875.63,
      "text": "They said, \"We have a product that pauses live TV,",
      "translationVi": "Họ nói rằng, 'Chúng tôi có một sản phẩm có thể tạm dừng truyền hình trực tiếp,",
      "ipaUs": "/ðeɪ sɛd, \"wi hæv ə ˈprɑdəkt ðæt ˈpɔzɪz lɪv ti-vi/",
      "properNouns": [],
      "keywords": [
        "pauses",
        "live TV"
      ],
      "explanationAi": "Động từ 'pause' nghĩa là tạm dừng, còn 'live TV' là chương trình tivi phát sóng trực tiếp.",
      "tokenCount": 10,
      "wordTimings": [
        {
          "word": "They",
          "start": 872.26,
          "end": 872.592
        },
        {
          "word": "said,",
          "start": 872.592,
          "end": 873.024
        },
        {
          "word": "\"We",
          "start": 873.024,
          "end": 873.19
        },
        {
          "word": "have",
          "start": 873.19,
          "end": 873.522
        },
        {
          "word": "a",
          "start": 873.522,
          "end": 873.621
        },
        {
          "word": "product",
          "start": 873.621,
          "end": 874.202
        },
        {
          "word": "that",
          "start": 874.202,
          "end": 874.534
        },
        {
          "word": "pauses",
          "start": 874.534,
          "end": 875.032
        },
        {
          "word": "live",
          "start": 875.032,
          "end": 875.364
        },
        {
          "word": "TV,",
          "start": 875.364,
          "end": 875.63
        }
      ]
    },
    {
      "orderIndex": 228,
      "startTime": 875.72,
      "endTime": 882.06,
      "text": "skips commercials, rewinds live TV and memorizes your viewing habits without you even asking.\"",
      "translationVi": "bỏ qua quảng cáo, tua lại truyền hình trực tiếp và ghi nhớ thói quen xem của bạn mà bạn thậm chí không cần yêu cầu.'",
      "ipaUs": "/skɪps kəˈmɜrʃəlz, riˈwaɪndz lɪv ti-vi ənd ˈmɛməˌraɪzɪz jʊər ˈvyuɪŋ ˈhæbɪts wɪˈðaʊt ju ˈivən ˈæskɪŋ.\"/",
      "properNouns": [],
      "keywords": [
        "skips commercials",
        "rewinds",
        "viewing habits"
      ],
      "explanationAi": "Cấu trúc 'without you even asking' dùng mệnh đề danh động từ (gerund clause) để diễn tả việc xảy ra mà không cần sự can thiệp.",
      "tokenCount": 14,
      "wordTimings": [
        {
          "word": "skips",
          "start": 875.72,
          "end": 876.12
        },
        {
          "word": "commercials,",
          "start": 876.12,
          "end": 877.097
        },
        {
          "word": "rewinds",
          "start": 877.097,
          "end": 877.657
        },
        {
          "word": "live",
          "start": 877.657,
          "end": 877.977
        },
        {
          "word": "TV",
          "start": 877.977,
          "end": 878.138
        },
        {
          "word": "and",
          "start": 878.138,
          "end": 878.378
        },
        {
          "word": "memorizes",
          "start": 878.378,
          "end": 879.098
        },
        {
          "word": "your",
          "start": 879.098,
          "end": 879.418
        },
        {
          "word": "viewing",
          "start": 879.418,
          "end": 879.979
        },
        {
          "word": "habits",
          "start": 879.979,
          "end": 880.459
        },
        {
          "word": "without",
          "start": 880.459,
          "end": 881.019
        },
        {
          "word": "you",
          "start": 881.019,
          "end": 881.259
        },
        {
          "word": "even",
          "start": 881.259,
          "end": 881.58
        },
        {
          "word": "asking.\"",
          "start": 881.58,
          "end": 882.06
        }
      ]
    },
    {
      "orderIndex": 229,
      "startTime": 883.42,
      "endTime": 887.17,
      "text": "And the cynical majority said, \"We don't believe you.",
      "translationVi": "Và số đông hoài nghi đã nói rằng, 'Chúng tôi không tin các bạn.",
      "ipaUs": "/ænd ðə ˈsɪnɪkəl məˈʤɔrəti sɛd, \"wi doʊnt bɪˈliv ju/",
      "properNouns": [],
      "keywords": [
        "cynical majority",
        "believe"
      ],
      "explanationAi": "Tính từ 'cynical' mô tả thái độ hoài nghi, không tin tưởng vào động cơ tốt đẹp của người khác.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "And",
          "start": 883.42,
          "end": 883.673
        },
        {
          "word": "the",
          "start": 883.673,
          "end": 883.927
        },
        {
          "word": "cynical",
          "start": 883.927,
          "end": 884.518
        },
        {
          "word": "majority",
          "start": 884.518,
          "end": 885.194
        },
        {
          "word": "said,",
          "start": 885.194,
          "end": 885.633
        },
        {
          "word": "\"We",
          "start": 885.633,
          "end": 885.802
        },
        {
          "word": "don't",
          "start": 885.802,
          "end": 886.14
        },
        {
          "word": "believe",
          "start": 886.14,
          "end": 886.731
        },
        {
          "word": "you.",
          "start": 886.731,
          "end": 887.17
        }
      ]
    },
    {
      "orderIndex": 230,
      "startTime": 887.26,
      "endTime": 888.43,
      "text": "We don't need it.",
      "translationVi": "Chúng tôi không cần nó.",
      "ipaUs": "/wi doʊnt nid ɪt/",
      "properNouns": [],
      "keywords": [
        "don't need it"
      ],
      "explanationAi": "Một câu ngắn gọn thể hiện sự từ chối tính hữu dụng của sản phẩm từ phía khách hàng.",
      "tokenCount": 4,
      "wordTimings": [
        {
          "word": "We",
          "start": 887.26,
          "end": 887.425
        },
        {
          "word": "don't",
          "start": 887.425,
          "end": 887.754
        },
        {
          "word": "need",
          "start": 887.754,
          "end": 888.084
        },
        {
          "word": "it.",
          "start": 888.084,
          "end": 888.43
        }
      ]
    },
    {
      "orderIndex": 231,
      "startTime": 888.52,
      "endTime": 889.73,
      "text": "We don't like it.",
      "translationVi": "Chúng tôi không thích nó.",
      "ipaUs": "/wi doʊnt laɪk ɪt/",
      "properNouns": [],
      "keywords": [
        "don't like it"
      ],
      "explanationAi": "Thể hiện thái độ phản đối thẳng thừng đối với sản phẩm được giới thiệu.",
      "tokenCount": 4,
      "wordTimings": [
        {
          "word": "We",
          "start": 888.52,
          "end": 888.69
        },
        {
          "word": "don't",
          "start": 888.69,
          "end": 889.031
        },
        {
          "word": "like",
          "start": 889.031,
          "end": 889.372
        },
        {
          "word": "it.",
          "start": 889.372,
          "end": 889.73
        }
      ]
    },
    {
      "orderIndex": 232,
      "startTime": 889.82,
      "endTime": 890.89,
      "text": "You're scaring us.\"",
      "translationVi": "Các anh đang làm chúng tôi sợ đấy.'",
      "ipaUs": "/jʊr ˈskɛrɪŋ ʌs.\"/",
      "properNouns": [],
      "keywords": [
        "scaring us"
      ],
      "explanationAi": "Động từ 'scare' có nghĩa là làm cho ai đó hoảng sợ, lo lắng.",
      "tokenCount": 3,
      "wordTimings": [
        {
          "word": "You're",
          "start": 889.82,
          "end": 890.202
        },
        {
          "word": "scaring",
          "start": 890.202,
          "end": 890.737
        },
        {
          "word": "us.\"",
          "start": 890.737,
          "end": 890.89
        }
      ]
    },
    {
      "orderIndex": 233,
      "startTime": 891.96,
      "endTime": 893.17,
      "text": "What if they had said,",
      "translationVi": "Sẽ thế nào nếu họ đã nói rằng,",
      "ipaUs": "/wʌt ɪf ðeɪ hæd sɛd/",
      "properNouns": [],
      "keywords": [
        "What if"
      ],
      "explanationAi": "Cấu trúc giả định 'What if + past perfect' dùng để đưa ra một tình huống giả định trong quá khứ.",
      "tokenCount": 5,
      "wordTimings": [
        {
          "word": "What",
          "start": 891.96,
          "end": 892.226
        },
        {
          "word": "if",
          "start": 892.226,
          "end": 892.359
        },
        {
          "word": "they",
          "start": 892.359,
          "end": 892.625
        },
        {
          "word": "had",
          "start": 892.625,
          "end": 892.824
        },
        {
          "word": "said,",
          "start": 892.824,
          "end": 893.17
        }
      ]
    },
    {
      "orderIndex": 234,
      "startTime": 893.26,
      "endTime": 898.17,
      "text": "\"If you're the kind of person who likes to have total control",
      "translationVi": "'Nếu bạn là kiểu người thích có quyền kiểm soát hoàn toàn",
      "ipaUs": "/\"ɪf jʊr ðə kaɪnd əv ˈpɜrsən hu laɪks tu hæv ˈtoʊtəl kənˈtroʊl/",
      "properNouns": [],
      "keywords": [
        "kind of person",
        "total control"
      ],
      "explanationAi": "Cụm từ 'total control' nghĩa là sự kiểm soát hoàn toàn, không bị chi phối bởi yếu tố bên ngoài.",
      "tokenCount": 12,
      "wordTimings": [
        {
          "word": "\"If",
          "start": 893.26,
          "end": 893.465
        },
        {
          "word": "you're",
          "start": 893.465,
          "end": 893.976
        },
        {
          "word": "the",
          "start": 893.976,
          "end": 894.283
        },
        {
          "word": "kind",
          "start": 894.283,
          "end": 894.692
        },
        {
          "word": "of",
          "start": 894.692,
          "end": 894.897
        },
        {
          "word": "person",
          "start": 894.897,
          "end": 895.51
        },
        {
          "word": "who",
          "start": 895.51,
          "end": 895.817
        },
        {
          "word": "likes",
          "start": 895.817,
          "end": 896.329
        },
        {
          "word": "to",
          "start": 896.329,
          "end": 896.533
        },
        {
          "word": "have",
          "start": 896.533,
          "end": 896.943
        },
        {
          "word": "total",
          "start": 896.943,
          "end": 897.454
        },
        {
          "word": "control",
          "start": 897.454,
          "end": 898.17
        }
      ]
    },
    {
      "orderIndex": 235,
      "startTime": 898.26,
      "endTime": 904.17,
      "text": "over every aspect of your life, boy, do we have a product for you.",
      "translationVi": "trong mọi khía cạnh cuộc sống của bạn, này, chúng tôi có một sản phẩm dành cho bạn đấy.",
      "ipaUs": "/ˈoʊvər ˈɛvri ˈæspɛkt ʌv jʊər laɪf, bɔɪ, du wi hæv ə ˈprɑdʌkt fɔr ju./",
      "properNouns": [],
      "keywords": [
        "aspect",
        "product"
      ],
      "explanationAi": "Cấu trúc đảo ngữ 'do we have' được dùng để nhấn mạnh mức độ hào hứng hoặc chắc chắn về sản phẩm.",
      "tokenCount": 14,
      "wordTimings": [
        {
          "word": "over",
          "start": 898.26,
          "end": 898.691
        },
        {
          "word": "every",
          "start": 898.691,
          "end": 899.231
        },
        {
          "word": "aspect",
          "start": 899.231,
          "end": 899.878
        },
        {
          "word": "of",
          "start": 899.878,
          "end": 900.093
        },
        {
          "word": "your",
          "start": 900.093,
          "end": 900.525
        },
        {
          "word": "life,",
          "start": 900.525,
          "end": 901.086
        },
        {
          "word": "boy,",
          "start": 901.086,
          "end": 901.539
        },
        {
          "word": "do",
          "start": 901.539,
          "end": 901.754
        },
        {
          "word": "we",
          "start": 901.754,
          "end": 901.97
        },
        {
          "word": "have",
          "start": 901.97,
          "end": 902.401
        },
        {
          "word": "a",
          "start": 902.401,
          "end": 902.531
        },
        {
          "word": "product",
          "start": 902.531,
          "end": 903.286
        },
        {
          "word": "for",
          "start": 903.286,
          "end": 903.609
        },
        {
          "word": "you.",
          "start": 903.609,
          "end": 904.17
        }
      ]
    },
    {
      "orderIndex": 236,
      "startTime": 904.26,
      "endTime": 908.42,
      "text": "It pauses live TV, skips commercials, memorizes your viewing habits, etc., etc.\"",
      "translationVi": "Nó tạm dừng TV trực tiếp, bỏ qua quảng cáo, ghi nhớ thói quen xem của bạn, v.v.\"",
      "ipaUs": "/ɪt ˈpɑzəz lɪv tiˈvi, skɪps kəˈmɜrʃəlz, ˈmɛməraɪzɪz jʊər ˈvjuɪŋ ˈhæbɪts, ɛtˈsɛtərə, ɛtˈsɛtərə./",
      "properNouns": [],
      "keywords": [
        "pauses",
        "commercials",
        "habits"
      ],
      "explanationAi": "Từ 'commercials' chỉ các đoạn quảng cáo thương mại trên truyền hình hoặc phát thanh.",
      "tokenCount": 12,
      "wordTimings": [
        {
          "word": "It",
          "start": 904.26,
          "end": 904.385
        },
        {
          "word": "pauses",
          "start": 904.385,
          "end": 904.758
        },
        {
          "word": "live",
          "start": 904.758,
          "end": 905.007
        },
        {
          "word": "TV,",
          "start": 905.007,
          "end": 905.207
        },
        {
          "word": "skips",
          "start": 905.207,
          "end": 905.518
        },
        {
          "word": "commercials,",
          "start": 905.518,
          "end": 906.278
        },
        {
          "word": "memorizes",
          "start": 906.278,
          "end": 906.838
        },
        {
          "word": "your",
          "start": 906.838,
          "end": 907.087
        },
        {
          "word": "viewing",
          "start": 907.087,
          "end": 907.523
        },
        {
          "word": "habits,",
          "start": 907.523,
          "end": 907.972
        },
        {
          "word": "etc.,",
          "start": 907.972,
          "end": 908.233
        },
        {
          "word": "etc.\"",
          "start": 908.233,
          "end": 908.42
        }
      ]
    },
    {
      "orderIndex": 237,
      "startTime": 909.12,
      "endTime": 911.57,
      "text": "People don't buy what you do; they buy why you do it,",
      "translationVi": "Mọi người không mua những gì bạn làm; họ mua lý do tại sao bạn làm điều đó,",
      "ipaUs": "/ˈpipəl doʊnt baɪ wʌt ju du; ðeɪ baɪ waɪ ju du ɪt,/",
      "properNouns": [],
      "keywords": [
        "buy",
        "why you do it"
      ],
      "explanationAi": "Đây là câu nói cốt lõi của Simon Sinek về 'The Golden Circle', nhấn mạnh tầm quan trọng của sứ mệnh và niềm tin.",
      "tokenCount": 12,
      "wordTimings": [
        {
          "word": "People",
          "start": 909.12,
          "end": 909.475
        },
        {
          "word": "don't",
          "start": 909.475,
          "end": 909.712
        },
        {
          "word": "buy",
          "start": 909.712,
          "end": 909.889
        },
        {
          "word": "what",
          "start": 909.889,
          "end": 910.126
        },
        {
          "word": "you",
          "start": 910.126,
          "end": 910.304
        },
        {
          "word": "do;",
          "start": 910.304,
          "end": 910.493
        },
        {
          "word": "they",
          "start": 910.493,
          "end": 910.73
        },
        {
          "word": "buy",
          "start": 910.73,
          "end": 910.907
        },
        {
          "word": "why",
          "start": 910.907,
          "end": 911.085
        },
        {
          "word": "you",
          "start": 911.085,
          "end": 911.262
        },
        {
          "word": "do",
          "start": 911.262,
          "end": 911.381
        },
        {
          "word": "it,",
          "start": 911.381,
          "end": 911.57
        }
      ]
    },
    {
      "orderIndex": 238,
      "startTime": 911.66,
      "endTime": 915.02,
      "text": "and what you do simply serves as the proof of what you believe.",
      "translationVi": "và những gì bạn làm đơn giản chỉ đóng vai trò là bằng chứng cho những gì bạn tin tưởng.",
      "ipaUs": "/ænd wʌt ju du ˈsɪmpli sɜrvz æz ðə pruf ʌv wʌt ju bɪˈliv./",
      "properNouns": [],
      "keywords": [
        "serves as",
        "proof",
        "believe"
      ],
      "explanationAi": "Cụm từ 'serves as' có nghĩa là đóng vai trò là, làm chức năng gì đó.",
      "tokenCount": 13,
      "wordTimings": [
        {
          "word": "and",
          "start": 911.66,
          "end": 911.853
        },
        {
          "word": "what",
          "start": 911.853,
          "end": 912.111
        },
        {
          "word": "you",
          "start": 912.111,
          "end": 912.304
        },
        {
          "word": "do",
          "start": 912.304,
          "end": 912.432
        },
        {
          "word": "simply",
          "start": 912.432,
          "end": 912.819
        },
        {
          "word": "serves",
          "start": 912.819,
          "end": 913.205
        },
        {
          "word": "as",
          "start": 913.205,
          "end": 913.334
        },
        {
          "word": "the",
          "start": 913.334,
          "end": 913.527
        },
        {
          "word": "proof",
          "start": 913.527,
          "end": 913.849
        },
        {
          "word": "of",
          "start": 913.849,
          "end": 913.977
        },
        {
          "word": "what",
          "start": 913.977,
          "end": 914.235
        },
        {
          "word": "you",
          "start": 914.235,
          "end": 914.428
        },
        {
          "word": "believe.",
          "start": 914.428,
          "end": 915.02
        }
      ]
    },
    {
      "orderIndex": 239,
      "startTime": 915.82,
      "endTime": 919.86,
      "text": "Now let me give you a successful example of the law of diffusion of innovation.",
      "translationVi": "Bây giờ hãy để tôi đưa cho bạn một ví dụ thành công về định luật phổ biến sự đổi mới.",
      "ipaUs": "/naʊ lɛt mi gɪv ju ə səkˈsɛsfəl ɪgˈzæmpəl ʌv ðə lɔ ʌv dɪˈfjuʒən ʌv ˌɪnəˈveɪʃən./",
      "properNouns": [],
      "keywords": [
        "diffusion",
        "innovation",
        "successful example"
      ],
      "explanationAi": "Thuật ngữ 'diffusion of innovation' (sự phổ biến đổi mới) là một lý thuyết xã hội học về cách thức các ý tưởng mới lan truyền.",
      "tokenCount": 15,
      "wordTimings": [
        {
          "word": "Now",
          "start": 915.82,
          "end": 916.003
        },
        {
          "word": "let",
          "start": 916.003,
          "end": 916.185
        },
        {
          "word": "me",
          "start": 916.185,
          "end": 916.307
        },
        {
          "word": "give",
          "start": 916.307,
          "end": 916.55
        },
        {
          "word": "you",
          "start": 916.55,
          "end": 916.733
        },
        {
          "word": "a",
          "start": 916.733,
          "end": 916.806
        },
        {
          "word": "successful",
          "start": 916.806,
          "end": 917.414
        },
        {
          "word": "example",
          "start": 917.414,
          "end": 917.84
        },
        {
          "word": "of",
          "start": 917.84,
          "end": 917.962
        },
        {
          "word": "the",
          "start": 917.962,
          "end": 918.144
        },
        {
          "word": "law",
          "start": 918.144,
          "end": 918.327
        },
        {
          "word": "of",
          "start": 918.327,
          "end": 918.448
        },
        {
          "word": "diffusion",
          "start": 918.448,
          "end": 918.996
        },
        {
          "word": "of",
          "start": 918.996,
          "end": 919.118
        },
        {
          "word": "innovation.",
          "start": 919.118,
          "end": 919.86
        }
      ]
    },
    {
      "orderIndex": 240,
      "startTime": 921.26,
      "endTime": 928.17,
      "text": "In the summer of 1963, 250,000 people showed up on the mall in Washington",
      "translationVi": "Vào mùa hè năm 1963, 250.000 người đã xuất hiện tại khu vực mua sắm (công viên) ở Washington",
      "ipaUs": "/ɪn ðə ˈsʌmər ʌv ˈnaɪnˈtin ˈsɪkstiˈθri, tu ˈhʌndrəd ˈfɪfti ˈθaʊzənd ˈpipəl ʃoʊd ʌp ɑn ðə mɔl ɪn ˈwɑʃɪŋtən/",
      "properNouns": [
        "Washington"
      ],
      "keywords": [
        "showed up",
        "mall"
      ],
      "explanationAi": "Cụm động từ 'showed up' có nghĩa là có mặt, xuất hiện tại một địa điểm.",
      "tokenCount": 14,
      "wordTimings": [
        {
          "word": "In",
          "start": 921.26,
          "end": 921.493
        },
        {
          "word": "the",
          "start": 921.493,
          "end": 921.844
        },
        {
          "word": "summer",
          "start": 921.844,
          "end": 922.544
        },
        {
          "word": "of",
          "start": 922.544,
          "end": 922.777
        },
        {
          "word": "1963,",
          "start": 922.777,
          "end": 923.384
        },
        {
          "word": "250,000",
          "start": 923.384,
          "end": 924.085
        },
        {
          "word": "people",
          "start": 924.085,
          "end": 924.785
        },
        {
          "word": "showed",
          "start": 924.785,
          "end": 925.485
        },
        {
          "word": "up",
          "start": 925.485,
          "end": 925.719
        },
        {
          "word": "on",
          "start": 925.719,
          "end": 925.952
        },
        {
          "word": "the",
          "start": 925.952,
          "end": 926.302
        },
        {
          "word": "mall",
          "start": 926.302,
          "end": 926.769
        },
        {
          "word": "in",
          "start": 926.769,
          "end": 927.003
        },
        {
          "word": "Washington",
          "start": 927.003,
          "end": 928.17
        }
      ]
    },
    {
      "orderIndex": 241,
      "startTime": 928.26,
      "endTime": 929.92,
      "text": "to hear Dr. King speak.",
      "translationVi": "để nghe Tiến sĩ King phát biểu.",
      "ipaUs": "/tu hɪr ˈdɑktər kɪŋ spik./",
      "properNouns": [
        "Dr. King"
      ],
      "keywords": [
        "Dr. King",
        "speak"
      ],
      "explanationAi": "Dr. King là viết tắt của Martin Luther King Jr., nhà lãnh đạo phong trào dân quyền nổi tiếng.",
      "tokenCount": 5,
      "wordTimings": [
        {
          "word": "to",
          "start": 928.26,
          "end": 928.415
        },
        {
          "word": "hear",
          "start": 928.415,
          "end": 928.725
        },
        {
          "word": "Dr.",
          "start": 928.725,
          "end": 929.051
        },
        {
          "word": "King",
          "start": 929.051,
          "end": 929.361
        },
        {
          "word": "speak.",
          "start": 929.361,
          "end": 929.92
        }
      ]
    },
    {
      "orderIndex": 242,
      "startTime": 931.42,
      "endTime": 937.17,
      "text": "They sent out no invitations, and there was no website to check the date.",
      "translationVi": "Họ không gửi bất kỳ lời mời nào, và không có trang web nào để kiểm tra ngày giờ cả.",
      "ipaUs": "/ðeɪ sɛnt aʊt noʊ ˌɪnvəˈteɪʃənz, ænd ðɛr wʌz noʊ ˈwɛbsaɪt tu tʃɛk ðə deɪt./",
      "properNouns": [],
      "keywords": [
        "invitations",
        "website"
      ],
      "explanationAi": "Câu này nhấn mạnh sự thiếu vắng các phương tiện truyền thông hiện đại hoặc lời mời trực tiếp vào thời điểm đó.",
      "tokenCount": 14,
      "wordTimings": [
        {
          "word": "They",
          "start": 931.42,
          "end": 931.795
        },
        {
          "word": "sent",
          "start": 931.795,
          "end": 932.169
        },
        {
          "word": "out",
          "start": 932.169,
          "end": 932.45
        },
        {
          "word": "no",
          "start": 932.45,
          "end": 932.637
        },
        {
          "word": "invitations,",
          "start": 932.637,
          "end": 933.78
        },
        {
          "word": "and",
          "start": 933.78,
          "end": 934.061
        },
        {
          "word": "there",
          "start": 934.061,
          "end": 934.529
        },
        {
          "word": "was",
          "start": 934.529,
          "end": 934.81
        },
        {
          "word": "no",
          "start": 934.81,
          "end": 934.997
        },
        {
          "word": "website",
          "start": 934.997,
          "end": 935.653
        },
        {
          "word": "to",
          "start": 935.653,
          "end": 935.84
        },
        {
          "word": "check",
          "start": 935.84,
          "end": 936.308
        },
        {
          "word": "the",
          "start": 936.308,
          "end": 936.589
        },
        {
          "word": "date.",
          "start": 936.589,
          "end": 937.17
        }
      ]
    },
    {
      "orderIndex": 243,
      "startTime": 937.26,
      "endTime": 939.17,
      "text": "How do you do that?",
      "translationVi": "Làm thế nào bạn có thể làm được điều đó?",
      "ipaUs": "/haʊ du ju du ðæt?/",
      "properNouns": [],
      "keywords": [
        "How do you do"
      ],
      "explanationAi": "Một câu hỏi tu từ nhằm thu hút sự tò mò của người nghe trước một hiện tượng khó giải thích.",
      "tokenCount": 5,
      "wordTimings": [
        {
          "word": "How",
          "start": 937.26,
          "end": 937.614
        },
        {
          "word": "do",
          "start": 937.614,
          "end": 937.85
        },
        {
          "word": "you",
          "start": 937.85,
          "end": 938.203
        },
        {
          "word": "do",
          "start": 938.203,
          "end": 938.439
        },
        {
          "word": "that?",
          "start": 938.439,
          "end": 939.17
        }
      ]
    },
    {
      "orderIndex": 244,
      "startTime": 939.26,
      "endTime": 943.77,
      "text": "Well, Dr. King wasn't the only man in America who was a great orator.",
      "translationVi": "À, Tiến sĩ King không phải là người duy nhất ở Mỹ là một nhà hùng biện vĩ đại.",
      "ipaUs": "/wɛl, ˈdɑktər kɪŋ ˈwɑzənt ði ˈoʊnli mæn ɪn əˈmɛrɪkə hu wʌz ə greɪt ˈɔrətər./",
      "properNouns": [
        "America",
        "Dr. King"
      ],
      "keywords": [
        "orator",
        "great orator"
      ],
      "explanationAi": "Từ 'orator' chỉ một diễn giả tài năng, người có khả năng hùng biện xuất chúng.",
      "tokenCount": 14,
      "wordTimings": [
        {
          "word": "Well,",
          "start": 939.26,
          "end": 939.666
        },
        {
          "word": "Dr.",
          "start": 939.666,
          "end": 939.993
        },
        {
          "word": "King",
          "start": 939.993,
          "end": 940.306
        },
        {
          "word": "wasn't",
          "start": 940.306,
          "end": 940.696
        },
        {
          "word": "the",
          "start": 940.696,
          "end": 940.93
        },
        {
          "word": "only",
          "start": 940.93,
          "end": 941.242
        },
        {
          "word": "man",
          "start": 941.242,
          "end": 941.476
        },
        {
          "word": "in",
          "start": 941.476,
          "end": 941.632
        },
        {
          "word": "America",
          "start": 941.632,
          "end": 942.178
        },
        {
          "word": "who",
          "start": 942.178,
          "end": 942.412
        },
        {
          "word": "was",
          "start": 942.412,
          "end": 942.646
        },
        {
          "word": "a",
          "start": 942.646,
          "end": 942.74
        },
        {
          "word": "great",
          "start": 942.74,
          "end": 943.13
        },
        {
          "word": "orator.",
          "start": 943.13,
          "end": 943.77
        }
      ]
    },
    {
      "orderIndex": 245,
      "startTime": 943.86,
      "endTime": 947.77,
      "text": "He wasn't the only man in America who suffered in a pre-civil rights America.",
      "translationVi": "Ông ấy không phải là người duy nhất ở Mỹ phải chịu đựng trong một nước Mỹ trước thời kỳ quyền dân sự.",
      "ipaUs": "/hi ˈwɑzənt ði ˈoʊnli mæn ɪn əˈmɛrɪkə hu ˈsʌfərd ɪn ə pri-ˈsɪvəl raɪts əˈmɛrɪkə./",
      "properNouns": [
        "America"
      ],
      "keywords": [
        "suffered",
        "civil rights"
      ],
      "explanationAi": "Tiền tố 'pre-' kết hợp với 'civil rights' tạo thành tính từ chỉ giai đoạn trước khi phong trào quyền dân sự đạt được thành tựu.",
      "tokenCount": 14,
      "wordTimings": [
        {
          "word": "He",
          "start": 943.86,
          "end": 943.983
        },
        {
          "word": "wasn't",
          "start": 943.983,
          "end": 944.292
        },
        {
          "word": "the",
          "start": 944.292,
          "end": 944.477
        },
        {
          "word": "only",
          "start": 944.477,
          "end": 944.723
        },
        {
          "word": "man",
          "start": 944.723,
          "end": 944.908
        },
        {
          "word": "in",
          "start": 944.908,
          "end": 945.032
        },
        {
          "word": "America",
          "start": 945.032,
          "end": 945.463
        },
        {
          "word": "who",
          "start": 945.463,
          "end": 945.648
        },
        {
          "word": "suffered",
          "start": 945.648,
          "end": 946.142
        },
        {
          "word": "in",
          "start": 946.142,
          "end": 946.265
        },
        {
          "word": "a",
          "start": 946.265,
          "end": 946.339
        },
        {
          "word": "pre-civil",
          "start": 946.339,
          "end": 946.833
        },
        {
          "word": "rights",
          "start": 946.833,
          "end": 947.203
        },
        {
          "word": "America.",
          "start": 947.203,
          "end": 947.77
        }
      ]
    },
    {
      "orderIndex": 246,
      "startTime": 947.86,
      "endTime": 950.17,
      "text": "In fact, some of his ideas were bad.",
      "translationVi": "Thực tế là, một số ý tưởng của ông ấy đã không tốt.",
      "ipaUs": "/ɪn fækt, sʌm ʌv hɪz aɪˈdiəz wɜr bæd./",
      "properNouns": [],
      "keywords": [
        "In fact",
        "ideas"
      ],
      "explanationAi": "Cụm từ chuyển ý 'In fact' được dùng để bổ sung thông tin mang tính thực tế hoặc làm rõ hơn ý trước.",
      "tokenCount": 8,
      "wordTimings": [
        {
          "word": "In",
          "start": 947.86,
          "end": 948.012
        },
        {
          "word": "fact,",
          "start": 948.012,
          "end": 948.407
        },
        {
          "word": "some",
          "start": 948.407,
          "end": 948.711
        },
        {
          "word": "of",
          "start": 948.711,
          "end": 948.863
        },
        {
          "word": "his",
          "start": 948.863,
          "end": 949.091
        },
        {
          "word": "ideas",
          "start": 949.091,
          "end": 949.471
        },
        {
          "word": "were",
          "start": 949.471,
          "end": 949.775
        },
        {
          "word": "bad.",
          "start": 949.775,
          "end": 950.17
        }
      ]
    },
    {
      "orderIndex": 247,
      "startTime": 950.26,
      "endTime": 951.29,
      "text": "But he had a gift.",
      "translationVi": "Nhưng ông ấy có một năng2 khiếu đặc biệt.",
      "ipaUs": "/bʌt hi hæd ə gɪft./",
      "properNouns": [],
      "keywords": [
        "gift"
      ],
      "explanationAi": "Từ 'gift' trong ngữ cảnh này không phải là món quà, mà chỉ tài năng bẩm sinh (năng khiếu).",
      "tokenCount": 5,
      "wordTimings": [
        {
          "word": "But",
          "start": 950.26,
          "end": 950.461
        },
        {
          "word": "he",
          "start": 950.461,
          "end": 950.594
        },
        {
          "word": "had",
          "start": 950.594,
          "end": 950.795
        },
        {
          "word": "a",
          "start": 950.795,
          "end": 950.875
        },
        {
          "word": "gift.",
          "start": 950.875,
          "end": 951.29
        }
      ]
    },
    {
      "orderIndex": 248,
      "startTime": 952.22,
      "endTime": 955.43,
      "text": "He didn't go around telling people what needed to change in America.",
      "translationVi": "Ông ấy không đi khắp nơi nói cho mọi người biết điều gì cần phải thay đổi ở nước Mỹ.",
      "ipaUs": "/hi ˈdɪdənt goʊ əˈraʊnd ˈtɛlɪŋ ˈpipəl wʌt ˈnidəd tu tʃeɪndʒ ɪn əˈmɛrɪkə./",
      "properNouns": [
        "America"
      ],
      "keywords": [
        "go around",
        "change"
      ],
      "explanationAi": "Cụm động từ 'go around' diễn tả hành động đi đây đi đó để làm một việc gì đó lặp đi lặp lại.",
      "tokenCount": 12,
      "wordTimings": [
        {
          "word": "He",
          "start": 952.22,
          "end": 952.332
        },
        {
          "word": "didn't",
          "start": 952.332,
          "end": 952.613
        },
        {
          "word": "go",
          "start": 952.613,
          "end": 952.725
        },
        {
          "word": "around",
          "start": 952.725,
          "end": 953.062
        },
        {
          "word": "telling",
          "start": 953.062,
          "end": 953.455
        },
        {
          "word": "people",
          "start": 953.455,
          "end": 953.791
        },
        {
          "word": "what",
          "start": 953.791,
          "end": 954.016
        },
        {
          "word": "needed",
          "start": 954.016,
          "end": 954.353
        },
        {
          "word": "to",
          "start": 954.353,
          "end": 954.465
        },
        {
          "word": "change",
          "start": 954.465,
          "end": 954.801
        },
        {
          "word": "in",
          "start": 954.801,
          "end": 954.914
        },
        {
          "word": "America.",
          "start": 954.914,
          "end": 955.43
        }
      ]
    },
    {
      "orderIndex": 249,
      "startTime": 955.52,
      "endTime": 957.77,
      "text": "He went around and told people what he believed.",
      "translationVi": "Ông ấy đã đi khắp nơi và nói cho mọi người biết những gì ông ấy tin tưởng.",
      "ipaUs": "/hi wɛnt əˈraʊnd ænd toʊld ˈpipəl wʌt hi bɪˈlivd./",
      "properNouns": [],
      "keywords": [
        "believed",
        "told people"
      ],
      "explanationAi": "Câu này làm nổi bật phương pháp truyền cảm hứng bằng niềm tin cốt lõi thay vì chỉ ra lỗi sai.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "He",
          "start": 955.52,
          "end": 955.629
        },
        {
          "word": "went",
          "start": 955.629,
          "end": 955.848
        },
        {
          "word": "around",
          "start": 955.848,
          "end": 956.175
        },
        {
          "word": "and",
          "start": 956.175,
          "end": 956.339
        },
        {
          "word": "told",
          "start": 956.339,
          "end": 956.558
        },
        {
          "word": "people",
          "start": 956.558,
          "end": 956.885
        },
        {
          "word": "what",
          "start": 956.885,
          "end": 957.104
        },
        {
          "word": "he",
          "start": 957.104,
          "end": 957.213
        },
        {
          "word": "believed.",
          "start": 957.213,
          "end": 957.77
        }
      ]
    },
    {
      "orderIndex": 250,
      "startTime": 957.86,
      "endTime": 961.17,
      "text": "\"I believe, I believe, I believe,\" he told people.",
      "translationVi": "\"Tôi tin rằng, tôi tin rằng, tôi tin rằng,\" ông ấy đã nói với mọi người như vậy.",
      "ipaUs": "/\"aɪ bɪˈliv, aɪ bɪˈliv, aɪ bɪˈliv,\" hi toʊld ˈpipəl./",
      "properNouns": [],
      "keywords": [
        "I believe",
        "told"
      ],
      "explanationAi": "Phép lặp (repetition) từ 'I believe' được dùng để tạo điểm nhấn mạnh mẽ và truyền đạt tầm nhìn.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "\"I",
          "start": 957.86,
          "end": 957.956
        },
        {
          "word": "believe,",
          "start": 957.956,
          "end": 958.615
        },
        {
          "word": "I",
          "start": 958.615,
          "end": 958.712
        },
        {
          "word": "believe,",
          "start": 958.712,
          "end": 959.37
        },
        {
          "word": "I",
          "start": 959.37,
          "end": 959.467
        },
        {
          "word": "believe,\"",
          "start": 959.467,
          "end": 960.029
        },
        {
          "word": "he",
          "start": 960.029,
          "end": 960.19
        },
        {
          "word": "told",
          "start": 960.19,
          "end": 960.511
        },
        {
          "word": "people.",
          "start": 960.511,
          "end": 961.17
        }
      ]
    },
    {
      "orderIndex": 251,
      "startTime": 961.26,
      "endTime": 963.73,
      "text": "And people who believed what he believed",
      "translationVi": "Và những người tin vào những gì ông ấy tin",
      "ipaUs": "/ænd ˈpipəl hu bɪˈlivd wʌt hi bɪˈlivd/",
      "properNouns": [],
      "keywords": [
        "believed"
      ],
      "explanationAi": "Mệnh đề quan hệ 'who believed what he believed' dùng để xác định nhóm người đồng chí hướng.",
      "tokenCount": 7,
      "wordTimings": [
        {
          "word": "And",
          "start": 961.26,
          "end": 961.478
        },
        {
          "word": "people",
          "start": 961.478,
          "end": 961.914
        },
        {
          "word": "who",
          "start": 961.914,
          "end": 962.132
        },
        {
          "word": "believed",
          "start": 962.132,
          "end": 962.713
        },
        {
          "word": "what",
          "start": 962.713,
          "end": 963.004
        },
        {
          "word": "he",
          "start": 963.004,
          "end": 963.149
        },
        {
          "word": "believed",
          "start": 963.149,
          "end": 963.73
        }
      ]
    },
    {
      "orderIndex": 252,
      "startTime": 963.82,
      "endTime": 967.17,
      "text": "took his cause, and they made it their own, and they told people.",
      "translationVi": "đã tiếp nhận lý tưởng của ông, và họ biến nó thành của riêng mình, rồi họ lại truyền đạt điều đó cho những người khác.",
      "ipaUs": "/tʊk hɪz kɔz, ænd ðeɪ meɪd ɪt ðɛr oʊn, ænd ðeɪ toʊld ˈpipəl./",
      "properNouns": [],
      "keywords": [
        "cause",
        "made it their own"
      ],
      "explanationAi": "Cụm 'made it their own' thể hiện sự đồng cảm sâu sắc và tự nguyện biến mục tiêu chung thành mục tiêu cá nhân.",
      "tokenCount": 13,
      "wordTimings": [
        {
          "word": "took",
          "start": 963.82,
          "end": 964.065
        },
        {
          "word": "his",
          "start": 964.065,
          "end": 964.249
        },
        {
          "word": "cause,",
          "start": 964.249,
          "end": 964.63
        },
        {
          "word": "and",
          "start": 964.63,
          "end": 964.814
        },
        {
          "word": "they",
          "start": 964.814,
          "end": 965.059
        },
        {
          "word": "made",
          "start": 965.059,
          "end": 965.305
        },
        {
          "word": "it",
          "start": 965.305,
          "end": 965.428
        },
        {
          "word": "their",
          "start": 965.428,
          "end": 965.734
        },
        {
          "word": "own,",
          "start": 965.734,
          "end": 965.992
        },
        {
          "word": "and",
          "start": 965.992,
          "end": 966.176
        },
        {
          "word": "they",
          "start": 966.176,
          "end": 966.421
        },
        {
          "word": "told",
          "start": 966.421,
          "end": 966.667
        },
        {
          "word": "people.",
          "start": 966.667,
          "end": 967.17
        }
      ]
    },
    {
      "orderIndex": 253,
      "startTime": 967.26,
      "endTime": 971.77,
      "text": "And some of those people created structures to get the word out to even more people.",
      "translationVi": "Và một số người trong số đó đã tạo ra các cấu trúc để truyền bá thông điệp đến nhiều người hơn nữa.",
      "ipaUs": "/ænd sʌm ʌv ðoʊz ˈpipəl kriˈeɪtɪd ˈstrʌktʃərz tu ɡɛt ðə wɜrd aʊt tu ˈivən mɔr ˈpipəl/",
      "properNouns": [],
      "keywords": [
        "create structures",
        "get the word out"
      ],
      "explanationAi": "Cụm từ 'get the word out' là một thành ngữ phổ biến có nghĩa là lan truyền thông tin hoặc tin tức cho nhiều người biết.",
      "tokenCount": 16,
      "wordTimings": [
        {
          "word": "And",
          "start": 967.26,
          "end": 967.453
        },
        {
          "word": "some",
          "start": 967.453,
          "end": 967.71
        },
        {
          "word": "of",
          "start": 967.71,
          "end": 967.838
        },
        {
          "word": "those",
          "start": 967.838,
          "end": 968.159
        },
        {
          "word": "people",
          "start": 968.159,
          "end": 968.545
        },
        {
          "word": "created",
          "start": 968.545,
          "end": 968.995
        },
        {
          "word": "structures",
          "start": 968.995,
          "end": 969.637
        },
        {
          "word": "to",
          "start": 969.637,
          "end": 969.766
        },
        {
          "word": "get",
          "start": 969.766,
          "end": 969.958
        },
        {
          "word": "the",
          "start": 969.958,
          "end": 970.151
        },
        {
          "word": "word",
          "start": 970.151,
          "end": 970.408
        },
        {
          "word": "out",
          "start": 970.408,
          "end": 970.601
        },
        {
          "word": "to",
          "start": 970.601,
          "end": 970.729
        },
        {
          "word": "even",
          "start": 970.729,
          "end": 970.986
        },
        {
          "word": "more",
          "start": 970.986,
          "end": 971.243
        },
        {
          "word": "people.",
          "start": 971.243,
          "end": 971.77
        }
      ]
    },
    {
      "orderIndex": 254,
      "startTime": 971.86,
      "endTime": 975.17,
      "text": "And lo and behold, 250,000 people showed up",
      "translationVi": "Và thật bất ngờ, 250.000 người đã xuất hiện",
      "ipaUs": "/ænd loʊ ænd bɪˈhoʊld, tu ˈhʌndrəd ˈfɪfti ˈθaʊzənd ˈpipəl ʃoʊd ʌp/",
      "properNouns": [],
      "keywords": [
        "lo and behold",
        "showed up"
      ],
      "explanationAi": "Thành ngữ 'lo and behold' thường được dùng để thu hút sự chú ý khi kể về một sự việc bất ngờ hoặc ngạc nhiên.",
      "tokenCount": 8,
      "wordTimings": [
        {
          "word": "And",
          "start": 971.86,
          "end": 972.142
        },
        {
          "word": "lo",
          "start": 972.142,
          "end": 972.33
        },
        {
          "word": "and",
          "start": 972.33,
          "end": 972.612
        },
        {
          "word": "behold,",
          "start": 972.612,
          "end": 973.289
        },
        {
          "word": "250,000",
          "start": 973.289,
          "end": 973.854
        },
        {
          "word": "people",
          "start": 973.854,
          "end": 974.418
        },
        {
          "word": "showed",
          "start": 974.418,
          "end": 974.982
        },
        {
          "word": "up",
          "start": 974.982,
          "end": 975.17
        }
      ]
    },
    {
      "orderIndex": 255,
      "startTime": 975.26,
      "endTime": 979.49,
      "text": "on the right day at the right time to hear him speak.",
      "translationVi": "vào đúng ngày và đúng giờ để nghe ông ấy phát biểu.",
      "ipaUs": "/ɑn ðə raɪt deɪ æt ðə raɪt taɪm tu hɪr hɪm spik/",
      "properNouns": [],
      "keywords": [
        "right day",
        "right time"
      ],
      "explanationAi": "Cấu trúc 'at the right time' diễn tả sự đúng giờ, đúng thời điểm một cách chính xác.",
      "tokenCount": 12,
      "wordTimings": [
        {
          "word": "on",
          "start": 975.26,
          "end": 975.456
        },
        {
          "word": "the",
          "start": 975.456,
          "end": 975.75
        },
        {
          "word": "right",
          "start": 975.75,
          "end": 976.239
        },
        {
          "word": "day",
          "start": 976.239,
          "end": 976.533
        },
        {
          "word": "at",
          "start": 976.533,
          "end": 976.729
        },
        {
          "word": "the",
          "start": 976.729,
          "end": 977.023
        },
        {
          "word": "right",
          "start": 977.023,
          "end": 977.512
        },
        {
          "word": "time",
          "start": 977.512,
          "end": 977.904
        },
        {
          "word": "to",
          "start": 977.904,
          "end": 978.1
        },
        {
          "word": "hear",
          "start": 978.1,
          "end": 978.491
        },
        {
          "word": "him",
          "start": 978.491,
          "end": 978.785
        },
        {
          "word": "speak.",
          "start": 978.785,
          "end": 979.49
        }
      ]
    },
    {
      "orderIndex": 256,
      "startTime": 980.26,
      "endTime": 982.76,
      "text": "How many of them showed up for him?",
      "translationVi": "Có bao nhiêu người trong số họ đến vì ông ấy?",
      "ipaUs": "/haʊ ˈmɛni ʌv ðɛm ʃoʊd ʌp fɔr hɪm/",
      "properNouns": [],
      "keywords": [
        "how many",
        "showed up"
      ],
      "explanationAi": "Câu hỏi tu từ này nhằm nhấn mạnh rằng đám đông không đến chỉ vì cá nhân diễn giả.",
      "tokenCount": 8,
      "wordTimings": [
        {
          "word": "How",
          "start": 980.26,
          "end": 980.517
        },
        {
          "word": "many",
          "start": 980.517,
          "end": 980.859
        },
        {
          "word": "of",
          "start": 980.859,
          "end": 981.031
        },
        {
          "word": "them",
          "start": 981.031,
          "end": 981.373
        },
        {
          "word": "showed",
          "start": 981.373,
          "end": 981.887
        },
        {
          "word": "up",
          "start": 981.887,
          "end": 982.058
        },
        {
          "word": "for",
          "start": 982.058,
          "end": 982.315
        },
        {
          "word": "him?",
          "start": 982.315,
          "end": 982.76
        }
      ]
    },
    {
      "orderIndex": 257,
      "startTime": 984.59,
      "endTime": 985.62,
      "text": "Zero.",
      "translationVi": "Không có ai cả.",
      "ipaUs": "/ˈzɪroʊ/",
      "properNouns": [],
      "keywords": [
        "zero"
      ],
      "explanationAi": "Từ 'Zero' đứng độc lập tạo hiệu ứng nhấn mạnh sự tuyệt đối (không có một ai).",
      "tokenCount": 1,
      "wordTimings": [
        {
          "word": "Zero.",
          "start": 984.59,
          "end": 985.62
        }
      ]
    },
    {
      "orderIndex": 258,
      "startTime": 986.26,
      "endTime": 988.17,
      "text": "They showed up for themselves.",
      "translationVi": "Họ đến vì chính họ.",
      "ipaUs": "/ðeɪ ʃoʊd ʌp fɔr ðɛrˈsɛlvz/",
      "properNouns": [],
      "keywords": [
        "showed up",
        "for themselves"
      ],
      "explanationAi": "Cụm từ 'for themselves' ngụ ý rằng mọi người hành động vì niềm tin và lợi ích chung của chính họ chứ không vì cá nhân ai khác.",
      "tokenCount": 5,
      "wordTimings": [
        {
          "word": "They",
          "start": 986.26,
          "end": 986.541
        },
        {
          "word": "showed",
          "start": 986.541,
          "end": 986.962
        },
        {
          "word": "up",
          "start": 986.962,
          "end": 987.103
        },
        {
          "word": "for",
          "start": 987.103,
          "end": 987.313
        },
        {
          "word": "themselves.",
          "start": 987.313,
          "end": 988.17
        }
      ]
    },
    {
      "orderIndex": 259,
      "startTime": 988.26,
      "endTime": 990.9,
      "text": "It's what they believed about America",
      "translationVi": "Chính những gì họ tin tưởng về nước Mỹ",
      "ipaUs": "/ɪts wʌt ðeɪ bɪˈlivd əˈbaʊt əˈmɛrɪkə/",
      "properNouns": [
        "America"
      ],
      "keywords": [
        "believed",
        "America"
      ],
      "explanationAi": "Cấu trúc chẻ 'It is what...' được dùng để nhấn mạnh đối tượng hoặc nguyên nhân đằng sau sự việc.",
      "tokenCount": 6,
      "wordTimings": [
        {
          "word": "It's",
          "start": 988.26,
          "end": 988.515
        },
        {
          "word": "what",
          "start": 988.515,
          "end": 988.856
        },
        {
          "word": "they",
          "start": 988.856,
          "end": 989.197
        },
        {
          "word": "believed",
          "start": 989.197,
          "end": 989.878
        },
        {
          "word": "about",
          "start": 989.878,
          "end": 990.304
        },
        {
          "word": "America",
          "start": 990.304,
          "end": 990.9
        }
      ]
    },
    {
      "orderIndex": 260,
      "startTime": 990.99,
      "endTime": 993.17,
      "text": "that got them to travel in a bus for eight hours",
      "translationVi": "đã khiến họ di chuyển trên xe buýt suốt tám tiếng đồng hồ",
      "ipaUs": "/ðæt ɡɑt ðɛm tu ˈtrævəl ɪn ə bʌs fɔr eɪt ˈaʊərz/",
      "properNouns": [],
      "keywords": [
        "travel",
        "bus"
      ],
      "explanationAi": "Cấu trúc 'get someone to do something' mang nghĩa thuyết phục hoặc khiến ai đó làm gì.",
      "tokenCount": 11,
      "wordTimings": [
        {
          "word": "that",
          "start": 990.99,
          "end": 991.218
        },
        {
          "word": "got",
          "start": 991.218,
          "end": 991.389
        },
        {
          "word": "them",
          "start": 991.389,
          "end": 991.618
        },
        {
          "word": "to",
          "start": 991.618,
          "end": 991.732
        },
        {
          "word": "travel",
          "start": 991.732,
          "end": 992.074
        },
        {
          "word": "in",
          "start": 992.074,
          "end": 992.188
        },
        {
          "word": "a",
          "start": 992.188,
          "end": 992.257
        },
        {
          "word": "bus",
          "start": 992.257,
          "end": 992.428
        },
        {
          "word": "for",
          "start": 992.428,
          "end": 992.599
        },
        {
          "word": "eight",
          "start": 992.599,
          "end": 992.885
        },
        {
          "word": "hours",
          "start": 992.885,
          "end": 993.17
        }
      ]
    },
    {
      "orderIndex": 261,
      "startTime": 993.26,
      "endTime": 996.17,
      "text": "to stand in the sun in Washington in the middle of August.",
      "translationVi": "để đứng dưới ánh nắng ở Washington vào giữa tháng Tám.",
      "ipaUs": "/tu stænd ɪn ðə sʌn ɪn ˈwɑʃɪŋtən ɪn ðə ˈmɪdəl ʌv ˈɔɡəst/",
      "properNouns": [
        "Washington",
        "August"
      ],
      "keywords": [
        "stand in the sun",
        "Washington"
      ],
      "explanationAi": "Tên riêng 'Washington' và 'August' cần được viết hoa và đọc rõ trọng âm khi luyện nói.",
      "tokenCount": 12,
      "wordTimings": [
        {
          "word": "to",
          "start": 993.26,
          "end": 993.381
        },
        {
          "word": "stand",
          "start": 993.381,
          "end": 993.683
        },
        {
          "word": "in",
          "start": 993.683,
          "end": 993.803
        },
        {
          "word": "the",
          "start": 993.803,
          "end": 993.984
        },
        {
          "word": "sun",
          "start": 993.984,
          "end": 994.166
        },
        {
          "word": "in",
          "start": 994.166,
          "end": 994.286
        },
        {
          "word": "Washington",
          "start": 994.286,
          "end": 994.89
        },
        {
          "word": "in",
          "start": 994.89,
          "end": 995.011
        },
        {
          "word": "the",
          "start": 995.011,
          "end": 995.192
        },
        {
          "word": "middle",
          "start": 995.192,
          "end": 995.554
        },
        {
          "word": "of",
          "start": 995.554,
          "end": 995.675
        },
        {
          "word": "August.",
          "start": 995.675,
          "end": 996.17
        }
      ]
    },
    {
      "orderIndex": 262,
      "startTime": 996.26,
      "endTime": 999.23,
      "text": "It's what they believed, and it wasn't about black versus white:",
      "translationVi": "Đó là những gì họ tin tưởng, và nó không phải là chuyện da đen với da trắng:",
      "ipaUs": "/ɪts wʌt ðeɪ bɪˈlivd, ænd ɪt ˈwɑzənt əˈbaʊt blæk ˈvɜrsəs waɪt/",
      "properNouns": [],
      "keywords": [
        "believed",
        "versus"
      ],
      "explanationAi": "Từ 'versus' (thường viết tắt là vs.) dùng để chỉ sự đối lập giữa hai bên.",
      "tokenCount": 11,
      "wordTimings": [
        {
          "word": "It's",
          "start": 996.26,
          "end": 996.43
        },
        {
          "word": "what",
          "start": 996.43,
          "end": 996.657
        },
        {
          "word": "they",
          "start": 996.657,
          "end": 996.883
        },
        {
          "word": "believed,",
          "start": 996.883,
          "end": 997.405
        },
        {
          "word": "and",
          "start": 997.405,
          "end": 997.575
        },
        {
          "word": "it",
          "start": 997.575,
          "end": 997.688
        },
        {
          "word": "wasn't",
          "start": 997.688,
          "end": 997.972
        },
        {
          "word": "about",
          "start": 997.972,
          "end": 998.255
        },
        {
          "word": "black",
          "start": 998.255,
          "end": 998.539
        },
        {
          "word": "versus",
          "start": 998.539,
          "end": 998.879
        },
        {
          "word": "white:",
          "start": 998.879,
          "end": 999.23
        }
      ]
    },
    {
      "orderIndex": 263,
      "startTime": 999.32,
      "endTime": 1001.66,
      "text": "25% of the audience was white.",
      "translationVi": "25% khán giả là người da trắng.",
      "ipaUs": "/ˈtwɛnti ˈfaɪv pəˈsɛnt ʌv ði ˈɔdiəns wʌz waɪt/",
      "properNouns": [],
      "keywords": [
        "audience",
        "white"
      ],
      "explanationAi": "Cụm từ chỉ tỷ lệ phần trăm kết hợp với danh từ tập hợp 'audience' (động từ chia số ít 'was').",
      "tokenCount": 6,
      "wordTimings": [
        {
          "word": "25%",
          "start": 999.32,
          "end": 999.506
        },
        {
          "word": "of",
          "start": 999.506,
          "end": 999.691
        },
        {
          "word": "the",
          "start": 999.691,
          "end": 999.97
        },
        {
          "word": "audience",
          "start": 999.97,
          "end": 1000.713
        },
        {
          "word": "was",
          "start": 1000.713,
          "end": 1000.991
        },
        {
          "word": "white.",
          "start": 1000.991,
          "end": 1001.66
        }
      ]
    },
    {
      "orderIndex": 264,
      "startTime": 1002.66,
      "endTime": 1006.2,
      "text": "Dr. King believed that there are two types of laws in this world:",
      "translationVi": "Tiến sĩ King tin rằng có hai loại luật pháp trên thế giới này:",
      "ipaUs": "/ˈdɑktər kɪŋ bɪˈlivd ðæt ðɛr ɑr tu taɪps ʌv lɔz ɪn ðɪs wɜrld/",
      "properNouns": [
        "King"
      ],
      "keywords": [
        "Dr. King",
        "types of laws"
      ],
      "explanationAi": "Từ viết tắt 'Dr.' phát âm là /ˈdɑktər/ và 'King' là tên họ của nhân vật lịch sử quan trọng.",
      "tokenCount": 13,
      "wordTimings": [
        {
          "word": "Dr.",
          "start": 1002.66,
          "end": 1002.933
        },
        {
          "word": "King",
          "start": 1002.933,
          "end": 1003.194
        },
        {
          "word": "believed",
          "start": 1003.194,
          "end": 1003.714
        },
        {
          "word": "that",
          "start": 1003.714,
          "end": 1003.974
        },
        {
          "word": "there",
          "start": 1003.974,
          "end": 1004.3
        },
        {
          "word": "are",
          "start": 1004.3,
          "end": 1004.495
        },
        {
          "word": "two",
          "start": 1004.495,
          "end": 1004.69
        },
        {
          "word": "types",
          "start": 1004.69,
          "end": 1005.016
        },
        {
          "word": "of",
          "start": 1005.016,
          "end": 1005.146
        },
        {
          "word": "laws",
          "start": 1005.146,
          "end": 1005.406
        },
        {
          "word": "in",
          "start": 1005.406,
          "end": 1005.536
        },
        {
          "word": "this",
          "start": 1005.536,
          "end": 1005.797
        },
        {
          "word": "world:",
          "start": 1005.797,
          "end": 1006.2
        }
      ]
    },
    {
      "orderIndex": 265,
      "startTime": 1006.29,
      "endTime": 1010.17,
      "text": "those that are made by a higher authority and those that are made by men.",
      "translationVi": "những luật do một đấng tối cao đặt ra và những luật do con người đặt ra.",
      "ipaUs": "/ðoʊz ðæt ɑr meɪd baɪ ə ˈhaɪər əˈθɔrəti ænd ðoʊz ðæt ɑr meɪd baɪ mɛn/",
      "properNouns": [],
      "keywords": [
        "higher authority",
        "made by men"
      ],
      "explanationAi": "Đại từ chỉ định 'those' được dùng lặp lại để so sánh hai nhóm đối tượng khác nhau một cách trang trọng.",
      "tokenCount": 15,
      "wordTimings": [
        {
          "word": "those",
          "start": 1006.29,
          "end": 1006.611
        },
        {
          "word": "that",
          "start": 1006.611,
          "end": 1006.868
        },
        {
          "word": "are",
          "start": 1006.868,
          "end": 1007.061
        },
        {
          "word": "made",
          "start": 1007.061,
          "end": 1007.318
        },
        {
          "word": "by",
          "start": 1007.318,
          "end": 1007.446
        },
        {
          "word": "a",
          "start": 1007.446,
          "end": 1007.523
        },
        {
          "word": "higher",
          "start": 1007.523,
          "end": 1007.909
        },
        {
          "word": "authority",
          "start": 1007.909,
          "end": 1008.487
        },
        {
          "word": "and",
          "start": 1008.487,
          "end": 1008.68
        },
        {
          "word": "those",
          "start": 1008.68,
          "end": 1009.001
        },
        {
          "word": "that",
          "start": 1009.001,
          "end": 1009.258
        },
        {
          "word": "are",
          "start": 1009.258,
          "end": 1009.451
        },
        {
          "word": "made",
          "start": 1009.451,
          "end": 1009.707
        },
        {
          "word": "by",
          "start": 1009.707,
          "end": 1009.836
        },
        {
          "word": "men.",
          "start": 1009.836,
          "end": 1010.17
        }
      ]
    },
    {
      "orderIndex": 266,
      "startTime": 1010.26,
      "endTime": 1013.17,
      "text": "And not until all the laws that are made by men",
      "translationVi": "Và cho đến khi tất cả các đạo luật do con người đặt ra",
      "ipaUs": "/ænd nɑt ʌnˈtɪl ɔl ðə lɔz ðæt ɑr meɪd baɪ mɛn/",
      "properNouns": [],
      "keywords": [
        "not until",
        "laws"
      ],
      "explanationAi": "Cấu trúc đảo ngữ với 'Not until' ở đầu câu tiếp theo tạo điểm nhấn mạnh mẽ về mặt ngữ pháp.",
      "tokenCount": 11,
      "wordTimings": [
        {
          "word": "And",
          "start": 1010.26,
          "end": 1010.496
        },
        {
          "word": "not",
          "start": 1010.496,
          "end": 1010.732
        },
        {
          "word": "until",
          "start": 1010.732,
          "end": 1011.125
        },
        {
          "word": "all",
          "start": 1011.125,
          "end": 1011.361
        },
        {
          "word": "the",
          "start": 1011.361,
          "end": 1011.597
        },
        {
          "word": "laws",
          "start": 1011.597,
          "end": 1011.912
        },
        {
          "word": "that",
          "start": 1011.912,
          "end": 1012.226
        },
        {
          "word": "are",
          "start": 1012.226,
          "end": 1012.462
        },
        {
          "word": "made",
          "start": 1012.462,
          "end": 1012.777
        },
        {
          "word": "by",
          "start": 1012.777,
          "end": 1012.934
        },
        {
          "word": "men",
          "start": 1012.934,
          "end": 1013.17
        }
      ]
    },
    {
      "orderIndex": 267,
      "startTime": 1013.26,
      "endTime": 1016,
      "text": "are consistent with the laws made by the higher authority",
      "translationVi": "nhất quán với các đạo luật được ban hành bởi đấng tối cao",
      "ipaUs": "/ɑr kənˈsɪstənt wɪð ðə lɔz meɪd baɪ ðə ˈhaɪər əˈθɔrəti/",
      "properNouns": [],
      "keywords": [
        "consistent with",
        "higher authority"
      ],
      "explanationAi": "Tính từ 'consistent with' đi kèm giới từ 'with' có nghĩa là phù hợp hoặc nhất quán với cái gì.",
      "tokenCount": 10,
      "wordTimings": [
        {
          "word": "are",
          "start": 1013.26,
          "end": 1013.431
        },
        {
          "word": "consistent",
          "start": 1013.431,
          "end": 1014.002
        },
        {
          "word": "with",
          "start": 1014.002,
          "end": 1014.23
        },
        {
          "word": "the",
          "start": 1014.23,
          "end": 1014.402
        },
        {
          "word": "laws",
          "start": 1014.402,
          "end": 1014.63
        },
        {
          "word": "made",
          "start": 1014.63,
          "end": 1014.858
        },
        {
          "word": "by",
          "start": 1014.858,
          "end": 1014.973
        },
        {
          "word": "the",
          "start": 1014.973,
          "end": 1015.144
        },
        {
          "word": "higher",
          "start": 1015.144,
          "end": 1015.486
        },
        {
          "word": "authority",
          "start": 1015.486,
          "end": 1016
        }
      ]
    },
    {
      "orderIndex": 268,
      "startTime": 1016.09,
      "endTime": 1017.93,
      "text": "will we live in a just world.",
      "translationVi": "thì chúng ta mới sống trong một thế giới công bằng.",
      "ipaUs": "/wɪl wi lɪv ɪn ə dʒʌst wɜrld/",
      "properNouns": [],
      "keywords": [
        "just world",
        "live"
      ],
      "explanationAi": "Do cụm 'Not until...' đứng ở đầu câu trước, mệnh đề này phải đảo trợ động từ 'will' lên trước chủ ngữ 'we'.",
      "tokenCount": 7,
      "wordTimings": [
        {
          "word": "will",
          "start": 1016.09,
          "end": 1016.392
        },
        {
          "word": "we",
          "start": 1016.392,
          "end": 1016.542
        },
        {
          "word": "live",
          "start": 1016.542,
          "end": 1016.844
        },
        {
          "word": "in",
          "start": 1016.844,
          "end": 1016.995
        },
        {
          "word": "a",
          "start": 1016.995,
          "end": 1017.085
        },
        {
          "word": "just",
          "start": 1017.085,
          "end": 1017.387
        },
        {
          "word": "world.",
          "start": 1017.387,
          "end": 1017.93
        }
      ]
    },
    {
      "orderIndex": 269,
      "startTime": 1018.02,
      "endTime": 1020.37,
      "text": "It just so happened that the Civil Rights Movement",
      "translationVi": "Tình cờ là Phong trào Dân quyền",
      "ipaUs": "/ɪt dʒʌst soʊ ˈhæpənd ðæt ðə ˈsɪvəl raɪts ˈmuvmənt/",
      "properNouns": [
        "Civil Rights Movement"
      ],
      "keywords": [
        "happed that",
        "Civil Rights Movement"
      ],
      "explanationAi": "Cụm 'It just so happened that' diễn tả một sự việc diễn ra một cách tình cờ, ngẫu nhiên.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "It",
          "start": 1018.02,
          "end": 1018.132
        },
        {
          "word": "just",
          "start": 1018.132,
          "end": 1018.356
        },
        {
          "word": "so",
          "start": 1018.356,
          "end": 1018.468
        },
        {
          "word": "happened",
          "start": 1018.468,
          "end": 1018.915
        },
        {
          "word": "that",
          "start": 1018.915,
          "end": 1019.139
        },
        {
          "word": "the",
          "start": 1019.139,
          "end": 1019.307
        },
        {
          "word": "Civil",
          "start": 1019.307,
          "end": 1019.587
        },
        {
          "word": "Rights",
          "start": 1019.587,
          "end": 1019.922
        },
        {
          "word": "Movement",
          "start": 1019.922,
          "end": 1020.37
        }
      ]
    },
    {
      "orderIndex": 270,
      "startTime": 1020.46,
      "endTime": 1024.17,
      "text": "was the perfect thing to help him bring his cause to life.",
      "translationVi": "lại là điều hoàn hảo giúp ông ấy hiện thực hóa lý tưởng của mình.",
      "ipaUs": "/wʌz ðə ˈpɜrfɪkt θɪŋ tu hɛlp hɪm brɪŋ hɪz kɔz tu laɪf/",
      "properNouns": [],
      "keywords": [
        "perfect thing",
        "bring to life"
      ],
      "explanationAi": "Thành ngữ 'bring something to life' có nghĩa là làm cho điều gì đó trở nên sống động hoặc thành hiện thực.",
      "tokenCount": 12,
      "wordTimings": [
        {
          "word": "was",
          "start": 1020.46,
          "end": 1020.691
        },
        {
          "word": "the",
          "start": 1020.691,
          "end": 1020.922
        },
        {
          "word": "perfect",
          "start": 1020.922,
          "end": 1021.461
        },
        {
          "word": "thing",
          "start": 1021.461,
          "end": 1021.845
        },
        {
          "word": "to",
          "start": 1021.845,
          "end": 1021.999
        },
        {
          "word": "help",
          "start": 1021.999,
          "end": 1022.307
        },
        {
          "word": "him",
          "start": 1022.307,
          "end": 1022.538
        },
        {
          "word": "bring",
          "start": 1022.538,
          "end": 1022.923
        },
        {
          "word": "his",
          "start": 1022.923,
          "end": 1023.154
        },
        {
          "word": "cause",
          "start": 1023.154,
          "end": 1023.539
        },
        {
          "word": "to",
          "start": 1023.539,
          "end": 1023.693
        },
        {
          "word": "life.",
          "start": 1023.693,
          "end": 1024.17
        }
      ]
    },
    {
      "orderIndex": 271,
      "startTime": 1024.26,
      "endTime": 1027.17,
      "text": "We followed, not for him, but for ourselves.",
      "translationVi": "Chúng tôi đi theo, không phải vì ông ấy, mà vì chính chúng tôi.",
      "ipaUs": "/wi ˈfɑloʊd, nɑt fɔr hɪm, bʌt fɔr ɔrˈsɛlvz/",
      "properNouns": [],
      "keywords": [
        "followed",
        "ourselves"
      ],
      "explanationAi": "Cấu trúc tương phản 'not for A, but for B' nhấn mạnh động lực thực sự đằng sau hành động.",
      "tokenCount": 8,
      "wordTimings": [
        {
          "word": "We",
          "start": 1024.26,
          "end": 1024.411
        },
        {
          "word": "followed,",
          "start": 1024.411,
          "end": 1025.104
        },
        {
          "word": "not",
          "start": 1025.104,
          "end": 1025.331
        },
        {
          "word": "for",
          "start": 1025.331,
          "end": 1025.557
        },
        {
          "word": "him,",
          "start": 1025.557,
          "end": 1025.873
        },
        {
          "word": "but",
          "start": 1025.873,
          "end": 1026.099
        },
        {
          "word": "for",
          "start": 1026.099,
          "end": 1026.326
        },
        {
          "word": "ourselves.",
          "start": 1026.326,
          "end": 1027.17
        }
      ]
    },
    {
      "orderIndex": 272,
      "startTime": 1027.26,
      "endTime": 1029.5,
      "text": "By the way, he gave the \"I have a dream\" speech,",
      "translationVi": "Nhân tiện, ông ấy đã đọc bài phát biểu \"Tôi có một giấc mơ\",",
      "ipaUs": "/baɪ ðə weɪ, hi ɡeɪv ðə aɪ hæv ə drim spitʃ/",
      "properNouns": [
        "I have a dream"
      ],
      "keywords": [
        "by the way",
        "speech"
      ],
      "explanationAi": "Cụm từ chuyển ý 'by the way' được dùng để thêm một thông tin phụ, và 'speech' có âm /tʃ/ cuối từ cần phát âm rõ.",
      "tokenCount": 11,
      "wordTimings": [
        {
          "word": "By",
          "start": 1027.26,
          "end": 1027.382
        },
        {
          "word": "the",
          "start": 1027.382,
          "end": 1027.564
        },
        {
          "word": "way,",
          "start": 1027.564,
          "end": 1027.82
        },
        {
          "word": "he",
          "start": 1027.82,
          "end": 1027.942
        },
        {
          "word": "gave",
          "start": 1027.942,
          "end": 1028.185
        },
        {
          "word": "the",
          "start": 1028.185,
          "end": 1028.368
        },
        {
          "word": "\"I",
          "start": 1028.368,
          "end": 1028.441
        },
        {
          "word": "have",
          "start": 1028.441,
          "end": 1028.684
        },
        {
          "word": "a",
          "start": 1028.684,
          "end": 1028.757
        },
        {
          "word": "dream\"",
          "start": 1028.757,
          "end": 1029.062
        },
        {
          "word": "speech,",
          "start": 1029.062,
          "end": 1029.5
        }
      ]
    },
    {
      "orderIndex": 273,
      "startTime": 1029.59,
      "endTime": 1031.56,
      "text": "not the \"I have a plan\" speech.",
      "translationVi": "chứ không phải bài phát biểu \"Tôi có một kế hoạch\".",
      "ipaUs": "/nɑt ðə aɪ hæv ə plæn spitʃ/",
      "properNouns": [
        "I have a plan"
      ],
      "keywords": [
        "plan",
        "speech"
      ],
      "explanationAi": "Điệp từ cấu trúc so sánh giúp làm nổi bật sự khác biệt giữa tầm nhìn (dream) và kỹ thuật (plan).",
      "tokenCount": 7,
      "wordTimings": [
        {
          "word": "not",
          "start": 1029.59,
          "end": 1029.83
        },
        {
          "word": "the",
          "start": 1029.83,
          "end": 1030.07
        },
        {
          "word": "\"I",
          "start": 1030.07,
          "end": 1030.167
        },
        {
          "word": "have",
          "start": 1030.167,
          "end": 1030.487
        },
        {
          "word": "a",
          "start": 1030.487,
          "end": 1030.583
        },
        {
          "word": "plan\"",
          "start": 1030.583,
          "end": 1030.903
        },
        {
          "word": "speech.",
          "start": 1030.903,
          "end": 1031.56
        }
      ]
    },
    {
      "orderIndex": 274,
      "startTime": 1035.26,
      "endTime": 1038.37,
      "text": "Listen to politicians now, with their comprehensive 12-point plans.",
      "translationVi": "Hãy nhìn các chính trị gia bây giờ, với các kế hoạch 12 điểm toàn diện của họ.",
      "ipaUs": "/ˈlɪsən tu ˌpɑləˈtɪʃənz naʊ, wɪð ðɛr ˌkɑmprəˈhɛnsɪv twɛlv pɔɪnt plænz/",
      "properNouns": [],
      "keywords": [
        "politicians",
        "comprehensive"
      ],
      "explanationAi": "Từ 'comprehensive' mang nghĩa toàn diện, bao quát; '12-point plans' là danh từ ghép chỉ kế hoạch chi tiết nhiều điểm.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "Listen",
          "start": 1035.26,
          "end": 1035.574
        },
        {
          "word": "to",
          "start": 1035.574,
          "end": 1035.679
        },
        {
          "word": "politicians",
          "start": 1035.679,
          "end": 1036.255
        },
        {
          "word": "now,",
          "start": 1036.255,
          "end": 1036.475
        },
        {
          "word": "with",
          "start": 1036.475,
          "end": 1036.684
        },
        {
          "word": "their",
          "start": 1036.684,
          "end": 1036.946
        },
        {
          "word": "comprehensive",
          "start": 1036.946,
          "end": 1037.627
        },
        {
          "word": "12-point",
          "start": 1037.627,
          "end": 1037.993
        },
        {
          "word": "plans.",
          "start": 1037.993,
          "end": 1038.37
        }
      ]
    },
    {
      "orderIndex": 275,
      "startTime": 1038.46,
      "endTime": 1040.17,
      "text": "They're not inspiring anybody.",
      "translationVi": "Họ chẳng truyền cảm hứng cho ai cả.",
      "ipaUs": "/ðɛr nɑt ɪnˈspaɪrɪŋ ˈɛniˌbɑdi/",
      "properNouns": [],
      "keywords": [
        "inspiring",
        "anybody"
      ],
      "explanationAi": "Câu phủ định với 'anybody' thể hiện sự thất vọng hoặc nhận định chê bai về phong cách lãnh đạo hiện tại.",
      "tokenCount": 4,
      "wordTimings": [
        {
          "word": "They're",
          "start": 1038.46,
          "end": 1038.837
        },
        {
          "word": "not",
          "start": 1038.837,
          "end": 1039.026
        },
        {
          "word": "inspiring",
          "start": 1039.026,
          "end": 1039.592
        },
        {
          "word": "anybody.",
          "start": 1039.592,
          "end": 1040.17
        }
      ]
    },
    {
      "orderIndex": 276,
      "startTime": 1040.26,
      "endTime": 1043.17,
      "text": "Because there are leaders and there are those who lead.",
      "translationVi": "Bởi vì có những người lãnh đạo và có những người thực sự dẫn dắt.",
      "ipaUs": "/bɪˈkəz ðɛr ɑr ˈlidərz ənd ðɛr ɑr ðoʊz hu lid/",
      "properNouns": [],
      "keywords": [
        "leaders",
        "lead"
      ],
      "explanationAi": "Sử dụng sự phân biệt tinh tế giữa danh từ 'leader' (chức vụ) và động từ 'lead' (hành động truyền cảm hứng).",
      "tokenCount": 10,
      "wordTimings": [
        {
          "word": "Because",
          "start": 1040.26,
          "end": 1040.692
        },
        {
          "word": "there",
          "start": 1040.692,
          "end": 1041
        },
        {
          "word": "are",
          "start": 1041,
          "end": 1041.185
        },
        {
          "word": "leaders",
          "start": 1041.185,
          "end": 1041.616
        },
        {
          "word": "and",
          "start": 1041.616,
          "end": 1041.801
        },
        {
          "word": "there",
          "start": 1041.801,
          "end": 1042.11
        },
        {
          "word": "are",
          "start": 1042.11,
          "end": 1042.295
        },
        {
          "word": "those",
          "start": 1042.295,
          "end": 1042.603
        },
        {
          "word": "who",
          "start": 1042.603,
          "end": 1042.788
        },
        {
          "word": "lead.",
          "start": 1042.788,
          "end": 1043.17
        }
      ]
    },
    {
      "orderIndex": 277,
      "startTime": 1043.26,
      "endTime": 1050.26,
      "text": "Leaders hold a position of power or authority, but those who lead inspire us.",
      "translationVi": "Người lãnh đạo nắm giữ vị trí quyền lực hoặc thẩm quyền, nhưng những người dẫn dắt lại truyền cảm hứng cho chúng ta.",
      "ipaUs": "/ˈlidərz hoʊld ə pəˈzɪʃən ʌv ˈpaʊər ɔr əˈθɔrəti, bʌt ðoʊz hu lid ɪnˈspaɪr ʌs/",
      "properNouns": [],
      "keywords": [
        "position",
        "authority",
        "inspire"
      ],
      "explanationAi": "Phân biệt rõ ràng giữa 'position of power' (vị thế quyền lực) và 'inspire' (truyền cảm hứng).",
      "tokenCount": 14,
      "wordTimings": [
        {
          "word": "Leaders",
          "start": 1043.26,
          "end": 1044.007
        },
        {
          "word": "hold",
          "start": 1044.007,
          "end": 1044.434
        },
        {
          "word": "a",
          "start": 1044.434,
          "end": 1044.562
        },
        {
          "word": "position",
          "start": 1044.562,
          "end": 1045.415
        },
        {
          "word": "of",
          "start": 1045.415,
          "end": 1045.629
        },
        {
          "word": "power",
          "start": 1045.629,
          "end": 1046.162
        },
        {
          "word": "or",
          "start": 1046.162,
          "end": 1046.376
        },
        {
          "word": "authority,",
          "start": 1046.376,
          "end": 1047.464
        },
        {
          "word": "but",
          "start": 1047.464,
          "end": 1047.784
        },
        {
          "word": "those",
          "start": 1047.784,
          "end": 1048.318
        },
        {
          "word": "who",
          "start": 1048.318,
          "end": 1048.638
        },
        {
          "word": "lead",
          "start": 1048.638,
          "end": 1049.065
        },
        {
          "word": "inspire",
          "start": 1049.065,
          "end": 1049.812
        },
        {
          "word": "us.",
          "start": 1049.812,
          "end": 1050.26
        }
      ]
    },
    {
      "orderIndex": 278,
      "startTime": 1051.79,
      "endTime": 1059.09,
      "text": "Whether they're individuals or organizations, we follow those who lead, not because we have to, but because we want to.",
      "translationVi": "Dù họ là cá nhân hay tổ chức, chúng ta đi theo những người dẫn dắt, không phải vì chúng ta phải làm thế, mà vì chúng ta muốn thế.",
      "ipaUs": "/ˈwɛðər ðɛr ˌɪndəˈvɪʤuəlz ɔr ˌɔrɡənəˈzeɪʃənz, wi ˈfɑloʊ ðoʊz hu lid, nɑt bɪˈkəz wi hæv tu, bʌt bɪˈkəz wi wɑnt tu/",
      "properNouns": [],
      "keywords": [
        "individuals",
        "organizations",
        "want to"
      ],
      "explanationAi": "Cấu trúc nhượng bộ 'whether... or...' kết hợp với cụm 'not because... but because...' rất hay dùng trong văn phong diễn thuyết.",
      "tokenCount": 20,
      "wordTimings": [
        {
          "word": "Whether",
          "start": 1051.79,
          "end": 1052.297
        },
        {
          "word": "they're",
          "start": 1052.297,
          "end": 1052.731
        },
        {
          "word": "individuals",
          "start": 1052.731,
          "end": 1053.528
        },
        {
          "word": "or",
          "start": 1053.528,
          "end": 1053.673
        },
        {
          "word": "organizations,",
          "start": 1053.673,
          "end": 1054.701
        },
        {
          "word": "we",
          "start": 1054.701,
          "end": 1054.846
        },
        {
          "word": "follow",
          "start": 1054.846,
          "end": 1055.281
        },
        {
          "word": "those",
          "start": 1055.281,
          "end": 1055.643
        },
        {
          "word": "who",
          "start": 1055.643,
          "end": 1055.86
        },
        {
          "word": "lead,",
          "start": 1055.86,
          "end": 1056.237
        },
        {
          "word": "not",
          "start": 1056.237,
          "end": 1056.454
        },
        {
          "word": "because",
          "start": 1056.454,
          "end": 1056.961
        },
        {
          "word": "we",
          "start": 1056.961,
          "end": 1057.106
        },
        {
          "word": "have",
          "start": 1057.106,
          "end": 1057.395
        },
        {
          "word": "to,",
          "start": 1057.395,
          "end": 1057.627
        },
        {
          "word": "but",
          "start": 1057.627,
          "end": 1057.844
        },
        {
          "word": "because",
          "start": 1057.844,
          "end": 1058.351
        },
        {
          "word": "we",
          "start": 1058.351,
          "end": 1058.496
        },
        {
          "word": "want",
          "start": 1058.496,
          "end": 1058.786
        },
        {
          "word": "to.",
          "start": 1058.786,
          "end": 1059.09
        }
      ]
    },
    {
      "orderIndex": 279,
      "startTime": 1060.06,
      "endTime": 1064.49,
      "text": "We follow those who lead, not for them, but for ourselves.",
      "translationVi": "Chúng ta đi theo những người dẫn dắt, không phải vì họ, mà vì chính chúng ta.",
      "ipaUs": "/wi ˈfɑloʊ ðoʊz hu lid, nɑt fɔr ðɛm, bʌt fɔr ɔrˈsɛlvz/",
      "properNouns": [],
      "keywords": [
        "follow",
        "ourselves"
      ],
      "explanationAi": "Câu khẳng định lại luận điểm cốt lõi về bản chất của sự trung thành và lòng ngưỡng mộ tự nguyện.",
      "tokenCount": 11,
      "wordTimings": [
        {
          "word": "We",
          "start": 1060.06,
          "end": 1060.239
        },
        {
          "word": "follow",
          "start": 1060.239,
          "end": 1060.775
        },
        {
          "word": "those",
          "start": 1060.775,
          "end": 1061.221
        },
        {
          "word": "who",
          "start": 1061.221,
          "end": 1061.489
        },
        {
          "word": "lead,",
          "start": 1061.489,
          "end": 1061.953
        },
        {
          "word": "not",
          "start": 1061.953,
          "end": 1062.221
        },
        {
          "word": "for",
          "start": 1062.221,
          "end": 1062.489
        },
        {
          "word": "them,",
          "start": 1062.489,
          "end": 1062.954
        },
        {
          "word": "but",
          "start": 1062.954,
          "end": 1063.222
        },
        {
          "word": "for",
          "start": 1063.222,
          "end": 1063.49
        },
        {
          "word": "ourselves.",
          "start": 1063.49,
          "end": 1064.49
        }
      ]
    },
    {
      "orderIndex": 280,
      "startTime": 1065.76,
      "endTime": 1072.93,
      "text": "And it's those who start with \"why\" that have the ability to inspire those around them",
      "translationVi": "Và chính những người bắt đầu với câu hỏi \"tại sao\" mới có khả năng truyền cảm hứng cho những người xung quanh họ",
      "ipaUs": "/ænd ɪts ðoʊz hu stɑrt wɪð waɪ ðæt hæv ði əˈbɪləti tu ɪnˈspaɪr ðoʊz əˈraʊnd ðɛm/",
      "properNouns": [],
      "keywords": [
        "start with why",
        "ability",
        "inspire"
      ],
      "explanationAi": "Cấu trúc chẻ (Cleft sentence) 'It is [A] that [B]' được dùng để nhấn mạnh chủ thể thực hiện hành động.",
      "tokenCount": 16,
      "wordTimings": [
        {
          "word": "And",
          "start": 1065.76,
          "end": 1066.076
        },
        {
          "word": "it's",
          "start": 1066.076,
          "end": 1066.393
        },
        {
          "word": "those",
          "start": 1066.393,
          "end": 1066.92
        },
        {
          "word": "who",
          "start": 1066.92,
          "end": 1067.236
        },
        {
          "word": "start",
          "start": 1067.236,
          "end": 1067.763
        },
        {
          "word": "with",
          "start": 1067.763,
          "end": 1068.185
        },
        {
          "word": "\"why\"",
          "start": 1068.185,
          "end": 1068.501
        },
        {
          "word": "that",
          "start": 1068.501,
          "end": 1068.923
        },
        {
          "word": "have",
          "start": 1068.923,
          "end": 1069.345
        },
        {
          "word": "the",
          "start": 1069.345,
          "end": 1069.661
        },
        {
          "word": "ability",
          "start": 1069.661,
          "end": 1070.399
        },
        {
          "word": "to",
          "start": 1070.399,
          "end": 1070.61
        },
        {
          "word": "inspire",
          "start": 1070.61,
          "end": 1071.348
        },
        {
          "word": "those",
          "start": 1071.348,
          "end": 1071.876
        },
        {
          "word": "around",
          "start": 1071.876,
          "end": 1072.508
        },
        {
          "word": "them",
          "start": 1072.508,
          "end": 1072.93
        }
      ]
    },
    {
      "orderIndex": 281,
      "startTime": 1073.02,
      "endTime": 1075.22,
      "text": "or find others who inspire them.",
      "translationVi": "hoặc tìm kiếm những người khác truyền cảm hứng cho chính họ.",
      "ipaUs": "/ɔr faɪnd ˈʌðərz hu ɪnˈspaɪr ðɛm/",
      "properNouns": [],
      "keywords": [
        "find others",
        "inspire"
      ],
      "explanationAi": "Mệnh đề quan hệ 'who inspire them' bổ nghĩa cho 'others', tạo sự liên kết mượt mà trong câu.",
      "tokenCount": 6,
      "wordTimings": [
        {
          "word": "or",
          "start": 1073.02,
          "end": 1073.176
        },
        {
          "word": "find",
          "start": 1073.176,
          "end": 1073.488
        },
        {
          "word": "others",
          "start": 1073.488,
          "end": 1073.956
        },
        {
          "word": "who",
          "start": 1073.956,
          "end": 1074.19
        },
        {
          "word": "inspire",
          "start": 1074.19,
          "end": 1074.736
        },
        {
          "word": "them.",
          "start": 1074.736,
          "end": 1075.22
        }
      ]
    },
    {
      "orderIndex": 282,
      "startTime": 1076.46,
      "endTime": 1077.62,
      "text": "Thank you very much.",
      "translationVi": "Cảm ơn các bạn rất nhiều.",
      "ipaUs": "/θæŋk ju ˈvɛri mʌtʃ/",
      "properNouns": [],
      "keywords": [
        "thank you",
        "very much"
      ],
      "explanationAi": "Lời cảm ơn lịch sự và chuẩn mực thường dùng để kết thúc một bài thuyết trình.",
      "tokenCount": 4,
      "wordTimings": [
        {
          "word": "Thank",
          "start": 1076.46,
          "end": 1076.779
        },
        {
          "word": "you",
          "start": 1076.779,
          "end": 1076.97
        },
        {
          "word": "very",
          "start": 1076.97,
          "end": 1077.225
        },
        {
          "word": "much.",
          "start": 1077.225,
          "end": 1077.62
        }
      ]
    }
  ],
};
