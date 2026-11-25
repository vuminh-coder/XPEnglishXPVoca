import { MockVideoLesson, VideoQuizData } from "../types";

/**
 * Bilingual Contextual Reading Comprehension Quiz for Ratatouille: Anton Ego's Review
 */
export const QUIZ_RATATOUILLE_ANTON_EGO: VideoQuizData = {
  lessonId: "vid_ratatouille_anton_ego",
  lessonTitle: "Ratatouille: Anton Ego's Food Critic Review (The Bitter Truth)",
  totalQuestions: 8,
  xpReward: 40,
  questions: [
    {
      id: "q_ratatouille_ego_1",
      question: "Why does Anton Ego confess that 'in many ways, the work of a critic is easy'?",
      questionEn: "Why does Anton Ego confess that 'in many ways, the work of a critic is easy'?",
      questionVi: "Tại sao Anton Ego lại thú nhận rằng 'xét theo nhiều khía cạnh, công việc của một nhà phê bình thật quá đỗi dễ dàng'?",
      options: [
        "Critics risk very little yet enjoy a position of power over creators who offer up their work to judgment",
        "Writing restaurant reviews requires only five minutes of typing on a phone",
        "Food critics never have to pay for meals and receive guaranteed government salaries",
        "There are no laws or ethical codes regulating food publications in France",
      ],
      optionsEn: [
        "Critics risk very little yet enjoy a position of power over creators who offer up their work to judgment",
        "Writing restaurant reviews requires only five minutes of typing on a phone",
        "Food critics never have to pay for meals and receive guaranteed government salaries",
        "There are no laws or ethical codes regulating food publications in France",
      ],
      optionsVi: [
        "Các nhà phê bình mạo hiểm rất ít nhưng lại tận hưởng vị thế quyền lực đứng trên những người dâng hiến tác phẩm cho sự phán xét",
        "Viết bài đánh giá nhà hàng chỉ tốn năm phút gõ phím trên điện thoại",
        "Các nhà phê bình ẩm thực không bao giờ phải trả tiền ăn và nhận lương bảo đảm từ chính phủ",
        "Không có luật pháp hay quy chuẩn đạo đức nào điều chỉnh các ấn phẩm ẩm thực tại Pháp",
      ],
      correctAnswer: 0,
      explanation: 'In Segments 1 & 2, Anton Ego admits: "In many ways, the work of a critic is easy. We risk very little, yet enjoy a position over those who offer up their work and their selves to our judgment."',
      explanationEn: 'In Segments 1 & 2, Anton Ego admits: "In many ways, the work of a critic is easy. We risk very little, yet enjoy a position over those who offer up their work and their selves to our judgment."',
      explanationVi: 'Trong câu 1 & 2, Anton Ego thừa nhận: "Xét theo nhiều khía cạnh, công việc của một nhà phê bình thật quá đỗi dễ dàng. Chúng tôi mạo hiểm rất ít, nhưng lại tận hưởng vị thế đứng trên những người dâng hiến tác phẩm và cả tâm can của họ cho sự phán xét của chúng tôi."',
      referenceSegmentIndex: 4,
      targetedConcept: "Bản chất công việc phê bình & Vị thế quyền lực (Nature of Criticism & Position of Power)",
      targetedConceptEn: "Nature of Criticism & Position of Power",
      targetedConceptVi: "Bản chất công việc phê bình & Vị thế quyền lực",
    },
    {
      id: "q_ratatouille_ego_2",
      question: "According to Ego, what kind of criticism do critics typically thrive on, and why?",
      questionEn: "According to Ego, what kind of criticism do critics typically thrive on, and why?",
      questionVi: "Theo Ego, các nhà phê bình thường thăng hoa và ăn nên làm ra nhờ thể loại phê bình nào, và tại sao?",
      options: [
        "Negative criticism, because it is fun and entertaining to write and to read",
        "Constructive culinary suggestions designed to help amateur cooks improve",
        "Flattering praise for famous five-star hotel chains",
        "Scientific nutritional calculations measuring calories and vitamins",
      ],
      optionsEn: [
        "Negative criticism, because it is fun and entertaining to write and to read",
        "Constructive culinary suggestions designed to help amateur cooks improve",
        "Flattering praise for famous five-star hotel chains",
        "Scientific nutritional calculations measuring calories and vitamins",
      ],
      optionsVi: [
        "Những lời chỉ trích tiêu cực, bởi vì chúng rất thú vị và cuốn hút để viết cũng như để đọc",
        "Những góp ý ẩm thực mang tính xây dựng nhằm giúp các đầu bếp nghiệp dư tiến bộ",
        "Những lời tán dương tâng bốc dành cho các chuỗi khách sạn năm sao danh tiếng",
        "Các tính toán dinh dưỡng khoa học đo lường lượng calo và vitamin",
      ],
      correctAnswer: 0,
      explanation: 'In Segment 3, Ego bluntly reveals: "We thrive on negative criticism, which is fun to write and to read."',
      explanationEn: 'In Segment 3, Ego bluntly reveals: "We thrive on negative criticism, which is fun to write and to read."',
      explanationVi: 'Trong câu 3, Ego bộc trực tiết lộ: "Chúng tôi thăng hoa và ăn nên làm ra nhờ những lời chỉ trích tiêu cực, vốn rất thú vị để viết và để đọc."',
      referenceSegmentIndex: 2,
      targetedConcept: "Sự cám dỗ của phê bình tiêu cực (The Allure of Negative Criticism)",
      targetedConceptEn: "The Allure of Negative Criticism",
      targetedConceptVi: "Sự cám dỗ của phê bình tiêu cực",
    },
    {
      id: "q_ratatouille_ego_3",
      question: "According to Anton Ego, what is the 'bitter truth' that critics must face regarding their profession?",
      questionEn: "According to Anton Ego, what is the 'bitter truth' that critics must face regarding their profession?",
      questionVi: "Theo Anton Ego, sự thật cay đắng mà các nhà phê bình phải đối diện về nghề nghiệp của mình là gì?",
      options: [
        "In the grand scheme of things, an average piece of creation is likely more meaningful than the criticism designating it as junk",
        "Food critics are routinely forced to cook in professional restaurant kitchens against their will",
        "Writing negative reviews requires vastly more physical courage than producing culinary art",
        "Restaurant owners always possess absolute legal authority to ban harsh reviewers from Paris",
      ],
      optionsEn: [
        "In the grand scheme of things, an average piece of creation is likely more meaningful than the criticism designating it as junk",
        "Food critics are routinely forced to cook in professional restaurant kitchens against their will",
        "Writing negative reviews requires vastly more physical courage than producing culinary art",
        "Restaurant owners always possess absolute legal authority to ban harsh reviewers from Paris",
      ],
      optionsVi: [
        "Trong bức tranh toàn cảnh của cuộc đời, một tác phẩm sáng tạo bình thường có lẽ vẫn ý nghĩa hơn bài phê bình dán nhãn nó là rác rưởi",
        "Các nhà phê bình ẩm thực thường xuyên bị ép buộc phải nấu ăn trong bếp chuyên nghiệp trái với ý muốn",
        "Viết những bài đánh giá tiêu cực đòi hỏi nhiều lòng dũng cảm về thể chất hơn là sáng tạo nghệ thuật ẩm thực",
        "Các chủ nhà hàng luôn có toàn quyền pháp lý để cấm những người đánh giá khắt khe đến Paris",
      ],
      correctAnswer: 0,
      explanation: 'In Segments 4 & 5, Ego confesses: "The bitter truth we critics must face, is that in the grand scheme of things, the average piece of junk is probably more meaningful than our criticism designating it so."',
      explanationEn: 'In Segments 4 & 5, Ego confesses: "The bitter truth we critics must face, is that in the grand scheme of things, the average piece of junk is probably more meaningful than our criticism designating it so."',
      explanationVi: 'Trong câu 4 & 5, Ego bộc bạch: "Sự thật cay đắng mà các nhà phê bình chúng tôi phải đối mặt, là trong bức tranh toàn cảnh của cuộc đời, một tác phẩm vô giá trị tầm thường có lẽ vẫn mang nhiều ý nghĩa hơn chính bài phê bình của chúng tôi khi dán nhãn nó là như vậy."',
      referenceSegmentIndex: 3,
      targetedConcept: "Ý chính & Triết lý phê bình nghệ thuật (Main Idea & Philosophy of Art Criticism)",
      targetedConceptEn: "Main Idea & Philosophy of Art Criticism",
      targetedConceptVi: "Ý chính & Triết lý phê bình nghệ thuật",
    },
    {
      id: "q_ratatouille_ego_4",
      question: "When does a critic truly risk something, according to Anton Ego's awakening?",
      questionEn: "When does a critic truly risk something, according to Anton Ego's awakening?",
      questionVi: "Theo sự thức tỉnh của Anton Ego, khi nào thì một nhà phê bình mới thực sự dấn thân mạo hiểm?",
      options: [
        "In the discovery and defense of the new, because the world is often unkind to new talent and creations",
        "When defending prestigious culinary dynasties against consumer complaints",
        "When assigning a negative rating to an internationally famous five-star hotel chain",
        "When publishing an autobiography exposing confidential restaurant inspection secrets",
      ],
      optionsEn: [
        "In the discovery and defense of the new, because the world is often unkind to new talent and creations",
        "When defending prestigious culinary dynasties against consumer complaints",
        "When assigning a negative rating to an internationally famous five-star hotel chain",
        "When publishing an autobiography exposing confidential restaurant inspection secrets",
      ],
      optionsVi: [
        "Khi bước ra để khám phá và bảo vệ cái mới, bởi vì thế giới này thường rất khắc nghiệt với những tài năng và sáng tạo mới",
        "Khi đứng ra bảo vệ các đế chế ẩm thực danh giá trước những phàn nàn của thực khách",
        "Khi chấm điểm tiêu cực cho một chuỗi khách sạn năm sao nổi tiếng quốc tế",
        "Khi xuất bản cuốn tự truyện vạch trần những bí mật thanh tra nhà hàng tuyệt mật",
      ],
      correctAnswer: 0,
      explanation: 'In Segments 6 & 7, Ego emphasizes: "There are times when a critic truly risks something, and that is in the discovery and defense of the new. The world is often unkind to new talent, new creations. The new needs friends."',
      explanationEn: 'In Segments 6 & 7, Ego emphasizes: "There are times when a critic truly risks something, and that is in the discovery and defense of the new. The world is often unkind to new talent, new creations. The new needs friends."',
      explanationVi: 'Trong câu 6 & 7, Ego nhấn mạnh: "Có những thời khắc khi một nhà phê bình thực sự dấn thân mạo hiểm, và đó chính là lúc khám phá và bảo vệ cái mới. Thế giới này thường hay khắc nghiệt với những tài năng mới, những sáng tạo mới. Cái mới rất cần những người bạn."',
      referenceSegmentIndex: 6,
      targetedConcept: "Bước ngoặt nhận thức & Vai trò nâng đỡ cái mới (Core Transformation & Role of Advocates)",
      targetedConceptEn: "Core Transformation & Role of Advocates",
      targetedConceptVi: "Bước ngoặt nhận thức & Vai trò nâng đỡ cái mới",
    },
    {
      id: "q_ratatouille_ego_5",
      question: "How does Anton Ego describe the profound impact that the meal at Gusteau's had upon him?",
      questionEn: "How does Anton Ego describe the profound impact that the meal at Gusteau's had upon him?",
      questionVi: "Anton Ego miêu tả tác động sâu sắc mà bữa ăn tại nhà hàng Gusteau đã tạo ra đối với ông như thế nào?",
      options: [
        "It challenged his preconceptions about fine cooking and rocked him to his very core",
        "It gave him mild food poisoning that required immediate medical treatment",
        "It tasted just like ordinary cafeteria food from his high school years",
        "It was overly salty and entirely unworthy of any media attention",
      ],
      optionsEn: [
        "It challenged his preconceptions about fine cooking and rocked him to his very core",
        "It gave him mild food poisoning that required immediate medical treatment",
        "It tasted just like ordinary cafeteria food from his high school years",
        "It was overly salty and entirely unworthy of any media attention",
      ],
      optionsVi: [
        "Nó thách thức mọi định kiến của ông về ẩm thực tinh hoa và làm rung chuyển tận sâu thẳm tâm can ông",
        "Nó khiến ông bị ngộ độc thực phẩm nhẹ và cần được điều trị y tế ngay lập tức",
        "Nó có vị giống hệt đồ ăn căng tin thông thường từ những năm trung học của ông",
        "Nó quá mặn và hoàn toàn không xứng đáng nhận được bất kỳ sự chú ý nào từ truyền thông",
      ],
      correctAnswer: 0,
      explanation: 'In Segment 9, Ego states with utmost conviction: "To say that both the meal and its maker have challenged my preconceptions about fine cooking is a gross understatement. They have rocked me to my core."',
      explanationEn: 'In Segment 9, Ego states with utmost conviction: "To say that both the meal and its maker have challenged my preconceptions about fine cooking is a gross understatement. They have rocked me to my core."',
      explanationVi: 'Trong câu 9, Ego khẳng định với niềm tin sâu sắc nhất: "Nói rằng cả bữa ăn lẫn người tạo ra nó đã thách thức mọi định kiến của tôi về nghệ thuật ẩm thực tinh hoa chỉ là một cách nói giảm quá đỗi nhẹ nhàng. Họ đã làm rung chuyển tận sâu thẳm tâm can tôi."',
      referenceSegmentIndex: 10,
      targetedConcept: "Chấn động tâm can & Đập tan định kiến (Challenging Preconceptions & Rocked to the Core)",
      targetedConceptEn: "Challenging Preconceptions & Rocked to the Core",
      targetedConceptVi: "Chấn động tâm can & Đập tan định kiến",
    },
    {
      id: "q_ratatouille_ego_6",
      question: "How had Ego historically felt about Chef Gusteau's famous motto, 'Anyone can cook'?",
      questionEn: "How had Ego historically felt about Chef Gusteau's famous motto, 'Anyone can cook'?",
      questionVi: "Trong quá khứ, Ego đã từng có thái độ như thế nào đối với phương châm nổi tiếng của Bếp trưởng Gusteau: 'Ai cũng có thể nấu ăn'?",
      options: [
        "He made no secret of his open disdain for the motto, only truly understanding it now",
        "He had engraved the motto in gold on the entrance of his Paris office",
        "He had written a bestselling cookbook celebrating the exact philosophy",
        "He had sued Gusteau in international court for copyright infringement",
      ],
      optionsEn: [
        "He made no secret of his open disdain for the motto, only truly understanding it now",
        "He had engraved the motto in gold on the entrance of his Paris office",
        "He had written a bestselling cookbook celebrating the exact philosophy",
        "He had sued Gusteau in international court for copyright infringement",
      ],
      optionsVi: [
        "Ông chẳng hề giấu giếm sự khinh khi công khai đối với phương châm này, và chỉ đến tận bây giờ mới thực sự hiểu thấu",
        "Ông đã cho khắc phương châm đó bằng vàng tại lối vào văn phòng ở Paris của mình",
        "Ông đã viết một cuốn sách nấu ăn bán chạy nhất ca ngợi đúng triết lý này",
        "Ông đã kiện Gusteau ra tòa án quốc tế vì vi phạm bản quyền",
      ],
      correctAnswer: 0,
      explanation: 'In Segments 10 & 11, Ego confesses: "In the past, I have made no secret of my disdain for Chef Gusteau\'s famous motto: \'Anyone can cook.\' But I realize, only now do I truly understand what he meant."',
      explanationEn: 'In Segments 10 & 11, Ego confesses: "In the past, I have made no secret of my disdain for Chef Gusteau\'s famous motto: \'Anyone can cook.\' But I realize, only now do I truly understand what he meant."',
      explanationVi: 'Trong câu 10 & 11, Ego thú nhận: "Trong quá khứ, tôi chẳng hề giấu giếm sự khinh khi của mình đối với phương châm nổi tiếng của Bếp trưởng Gusteau: \'Ai cũng có thể nấu ăn.\' Nhưng giờ đây tôi nhận ra, chỉ đến lúc này tôi mới thực sự hiểu thấu điều ông ấy muốn truyền tải."',
      referenceSegmentIndex: 9,
      targetedConcept: "Từ khinh khi đến giác ngộ chân lý (From Disdain to True Understanding)",
      targetedConceptEn: "From Disdain to True Understanding",
      targetedConceptVi: "Từ khinh khi đến giác ngộ chân lý",
    },
    {
      id: "q_ratatouille_ego_7",
      question: "How does Anton Ego finally reinterpret Chef Gusteau's famous motto: 'Anyone can cook'?",
      questionEn: "How does Anton Ego finally reinterpret Chef Gusteau's famous motto: 'Anyone can cook'?",
      questionVi: "Cuối cùng, Anton Ego đã diễn giải lại phương châm nổi tiếng của Bếp trưởng Gusteau: 'Ai cũng có thể nấu ăn' như thế nào?",
      options: [
        "Not everyone can become a great artist, but a great artist can come from anywhere",
        "Culinary training should be legally mandated for every citizen across France",
        "Anyone who buys premium kitchen appliances can operate a three-star restaurant",
        "Cooking is an effortless trade that requires neither practice nor dedicated mentorship",
      ],
      optionsEn: [
        "Not everyone can become a great artist, but a great artist can come from anywhere",
        "Culinary training should be legally mandated for every citizen across France",
        "Anyone who buys premium kitchen appliances can operate a three-star restaurant",
        "Cooking is an effortless trade that requires neither practice nor dedicated mentorship",
      ],
      optionsVi: [
        "Không phải ai cũng có thể trở thành một nghệ sĩ vĩ đại, nhưng một nghệ sĩ vĩ đại có thể xuất thân từ bất kỳ nơi đâu",
        "Việc đào tạo nấu ăn phải được quy định bắt buộc theo luật pháp cho mọi công dân nước Pháp",
        "Bất kỳ ai mua thiết bị nhà bếp cao cấp đều có thể điều hành một nhà hàng ba sao",
        "Nấu ăn là một nghề nghiệp dễ dàng, không đòi hỏi rèn luyện hay người dẫn dắt tận tâm",
      ],
      correctAnswer: 0,
      explanation: 'In Segment 12, Ego delivers the defining insight: "Not everyone can become a great artist, but a great artist can come from anywhere." This explains why the rat Remy from the most humble origins is the finest chef in France.',
      explanationEn: 'In Segment 12, Ego delivers the defining insight: "Not everyone can become a great artist, but a great artist can come from anywhere." This explains why the rat Remy from the most humble origins is the finest chef in France.',
      explanationVi: 'Trong câu 12, Ego đưa ra đúc kết cốt lõi: "Không phải ai cũng có thể trở thành một nghệ sĩ vĩ đại, nhưng một nghệ sĩ vĩ đại có thể xuất thân từ bất kỳ nơi đâu." Điều này lý giải tại sao chú chuột Remy với xuất thân khiêm nhường nhất lại là đầu bếp xuất sắc nhất nước Pháp.',
      referenceSegmentIndex: 12,
      targetedConcept: "Chân lý phổ quát & Thông điệp bình đẳng nghệ thuật (Universal Maxim & Theme of Inclusion)",
      targetedConceptEn: "Universal Maxim & Theme of Inclusion",
      targetedConceptVi: "Chân lý phổ quát & Thông điệp bình đẳng nghệ thuật",
    },
    {
      id: "q_ratatouille_ego_8",
      question: "In Ego's final judgment, how does he evaluate the chef cooking at Gusteau's despite having the most humble origins?",
      questionEn: "In Ego's final judgment, how does he evaluate the chef cooking at Gusteau's despite having the most humble origins?",
      questionVi: "Trong lời phán quyết cuối cùng của Ego, ông đánh giá vị đầu bếp tại nhà hàng Gusteau như thế nào dù người đó có xuất thân khiêm nhường nhất?",
      options: [
        "As a genius who is nothing less than the finest chef in France, leaving Ego hungry for more",
        "As an amateur cook who should immediately return to culinary apprenticeships",
        "As a deceptive imposter who stole secret recipes from historic palaces",
        "As an ordinary line cook who merely got lucky with one vegetable dish",
      ],
      optionsEn: [
        "As a genius who is nothing less than the finest chef in France, leaving Ego hungry for more",
        "As an amateur cook who should immediately return to culinary apprenticeships",
        "As a deceptive imposter who stole secret recipes from historic palaces",
        "As an ordinary line cook who merely got lucky with one vegetable dish",
      ],
      optionsVi: [
        "Là một thiên tài, không gì khác hơn chính là đầu bếp xuất sắc nhất nước Pháp, khiến Ego thèm khát được thưởng thức nhiều hơn nữa",
        "Là một người nấu nghiệp dư nên lập tức quay lại học việc nghề bếp",
        "Là một kẻ lừa đảo đã đánh cắp các công thức nấu ăn bí mật từ các cung điện lịch sử",
        "Là một phụ bếp bình thường chỉ tình cờ may mắn với một đĩa rau hầm",
      ],
      correctAnswer: 0,
      explanation: 'In Segments 13 & 14, Ego concludes his review: "...the genius now cooking at Gusteau\'s, who is, in this critic\'s opinion, nothing less than the finest chef in France. I will be returning to Gusteau\'s soon, hungry for more."',
      explanationEn: 'In Segments 13 & 14, Ego concludes his review: "...the genius now cooking at Gusteau\'s, who is, in this critic\'s opinion, nothing less than the finest chef in France. I will be returning to Gusteau\'s soon, hungry for more."',
      explanationVi: 'Trong câu 13 & 14, Ego khép lại bài phê bình: "...vị thiên tài hiện đang đứng bếp tại nhà hàng Gusteau, người mà theo nhận định của nhà phê bình này, không gì khác hơn chính là đầu bếp xuất sắc nhất nước Pháp. Tôi sẽ sớm quay trở lại với nhà hàng Gusteau, với một cơn đói cồn cào thèm khát được thưởng thức nhiều hơn nữa."',
      referenceSegmentIndex: 13,
      targetedConcept: "Lời phán quyết tối thượng & Khát vọng nghệ thuật (Ultimate Verdict & Hunger for Pure Art)",
      targetedConceptEn: "Ultimate Verdict & Hunger for Pure Art",
      targetedConceptVi: "Lời phán quyết tối thượng & Khát vọng nghệ thuật",
    },
  ],
  generatedBy: "CONTEXTUAL_FALLBACK",
};

/**
 * Ratatouille: Anton Ego's Food Critic Review (The Bitter Truth)
 * Slug: ratatouille-anton-ego-food-critic-review
 * External ID: tAyQL1inris
 * 100% Calibrated Verbatim from YouTube Audio & Official Subtitles
 */
export const LESSON_RATATOUILLE_ANTON_EGO: MockVideoLesson = {
  id: "vid_ratatouille_anton_ego",
  slug: "ratatouille-anton-ego-food-critic-review",
  title: "Ratatouille: Anton Ego's Food Critic Review (The Bitter Truth)",
  description: "Trích đoạn điện ảnh kinh điển từ kiệt tác hoạt hình Pixar 'Ratatouille'. Nhà phê bình ẩm thực đáng sợ nhất Paris - Anton Ego - đọc bài phê bình chấn động về triết lý nghệ thuật, sự bao dung với cái mới và câu nói bất hủ 'Ai cũng có thể nấu ăn'.",
  sourceType: "YOUTUBE",
  externalId: "tAyQL1inris",
  thumbnailUrl: "https://img.youtube.com/vi/tAyQL1inris/hqdefault.jpg",
  durationSeconds: 119,
  durationFormatted: "01:59",
  cefrLevel: "C1",
  supportedTypes: "BOTH",
  categoryId: "cat_stories_culture",
  categorySlug: "stories-culture",
  categoryName: "Câu Chuyện & Văn Hóa",
  accent: "en-GB",
  wpmSpeed: 120,
  viewCount: 68400,
  studyCount: 16700,
  quiz: QUIZ_RATATOUILLE_ANTON_EGO,
  segments: [
    {
      "orderIndex": 1,
      "startTime": 2.62,
      "endTime": 6.56,
      "text": "In many ways, the work of a critic is easy.",
      "translationVi": "Xét theo nhiều khía cạnh, công việc của một nhà phê bình thật quá đỗi dễ dàng.",
      "ipaUs": "/ɪn ˈmeni weɪz ðə wɜːrk əv ə ˈkrɪtɪk ɪz ˈiːzi/",
      "properNouns": [],
      "keywords": [
        "in many ways",
        "work of a critic",
        "easy"
      ],
      "explanationAi": "Mở đầu nghịch biện (paradox) của nhà phê bình danh tiếng khi tự mổ xẻ chính công việc của mình.",
      "tokenCount": 10,
      "wordTimings": [{"word":"In","start":2.62,"end":2.96},{"word":"many","start":2.96,"end":3.32},{"word":"ways,","start":3.32,"end":4},{"word":"the","start":4,"end":4.12},{"word":"work","start":4.12,"end":4.56},{"word":"of","start":4.56,"end":4.72},{"word":"a","start":4.72,"end":5},{"word":"critic","start":5,"end":5.28},{"word":"is","start":5.28,"end":5.56},{"word":"easy.","start":5.56,"end":6.56}]
    },
    {
      "orderIndex": 2,
      "startTime": 7.06,
      "endTime": 15.27,
      "text": "We risk very little, yet enjoy a position over those who offer up their work and their selves to our judgment.",
      "translationVi": "Chúng tôi mạo hiểm rất ít, nhưng lại tận hưởng vị thế đứng trên những người dâng hiến tác phẩm và cả tâm can của họ cho sự phán xét của chúng tôi.",
      "ipaUs": "/wiː rɪsk ˈveri ˈlɪtl jet ɪnˈdʒɔɪ ə pəˈzɪʃən ˈoʊvər ðoʊz huː ˈɔːfər ʌp ðer wɜːrk ænd ðer selvz tuː ˈaʊər ˈdʒʌdʒmənt/",
      "properNouns": [],
      "keywords": [
        "risk very little",
        "enjoy a position",
        "offer up",
        "judgment"
      ],
      "explanationAi": "Cụm 'offer up' (dâng hiến, phơi bày) phản ánh sự tổn thương của người sáng tạo trước ngòi bút phê bình.",
      "tokenCount": 21,
      "wordTimings": [{"word":"We","start":7.06,"end":7.36},{"word":"risk","start":7.36,"end":7.76},{"word":"very","start":7.76,"end":8.08},{"word":"little,","start":8.08,"end":9.24},{"word":"yet","start":9.24,"end":9.48},{"word":"enjoy","start":9.48,"end":10.08},{"word":"a","start":10.08,"end":10.2},{"word":"position","start":10.2,"end":10.84},{"word":"over","start":10.84,"end":11.12},{"word":"those","start":11.12,"end":11.52},{"word":"who","start":11.52,"end":11.72},{"word":"offer","start":11.72,"end":12},{"word":"up","start":12,"end":12.2},{"word":"their","start":12.2,"end":12.44},{"word":"work","start":12.44,"end":13},{"word":"and","start":13,"end":13.2},{"word":"their","start":13.2,"end":13.44},{"word":"selves","start":13.44,"end":13.88},{"word":"to","start":13.88,"end":14.04},{"word":"our","start":14.04,"end":14.28},{"word":"judgment.","start":14.28,"end":15.27}]
    },
    {
      "orderIndex": 3,
      "startTime": 15.65,
      "endTime": 21.57,
      "text": "We thrive on negative criticism, which is fun to write and to read.",
      "translationVi": "Chúng tôi thăng hoa và ăn nên làm ra nhờ những lời chỉ trích tiêu cực, vốn rất thú vị để viết và để đọc.",
      "ipaUs": "/wiː θraɪv ɑːn ˈneɡətɪv ˈkrɪtɪsɪzəm wɪtʃ ɪz fʌn tuː raɪt ænd tuː riːd/",
      "properNouns": [],
      "keywords": [
        "thrive on",
        "negative criticism",
        "fun to write"
      ],
      "explanationAi": "Động từ 'thrive on' nghĩa là phát triển hưng thịnh dựa vào một nguồn dinh dưỡng hay chất xúc tác nào đó.",
      "tokenCount": 13,
      "wordTimings": [{"word":"We","start":15.65,"end":15.96},{"word":"thrive","start":15.96,"end":16.56},{"word":"on","start":16.56,"end":16.76},{"word":"negative","start":16.76,"end":17.24},{"word":"criticism,","start":17.24,"end":18.44},{"word":"which","start":18.44,"end":18.64},{"word":"is","start":18.64,"end":18.84},{"word":"fun","start":18.84,"end":19.24},{"word":"to","start":19.24,"end":19.44},{"word":"write","start":19.44,"end":19.84},{"word":"and","start":19.84,"end":20},{"word":"to","start":20,"end":20.16},{"word":"read.","start":20.16,"end":21.57}]
    },
    {
      "orderIndex": 4,
      "startTime": 21.72,
      "endTime": 28.14,
      "text": "But the bitter truth we critics must face, is that in the grand scheme of things,",
      "translationVi": "Nhưng sự thật cay đắng mà những nhà phê bình chúng tôi phải đối mặt, là trong bức tranh tổng thể rộng lớn của cuộc đời,",
      "ipaUs": "/bʌt ðə ˈbɪtər truːθ wiː ˈkrɪtɪks mʌst feɪs ɪz ðæt ɪn ðə ɡrænd skiːm əv θɪŋz/",
      "properNouns": [],
      "keywords": [
        "bitter truth",
        "critics must face",
        "grand scheme of things"
      ],
      "explanationAi": "Thành ngữ triết học 'in the grand scheme of things' chỉ góc nhìn bao quát toàn cục dài hạn của vũ trụ hay cuộc đời.",
      "tokenCount": 16,
      "wordTimings": [{"word":"But","start":21.72,"end":21.88},{"word":"the","start":21.88,"end":22},{"word":"bitter","start":22,"end":22.4},{"word":"truth","start":22.4,"end":22.92},{"word":"we","start":22.92,"end":23.12},{"word":"critics","start":23.12,"end":23.76},{"word":"must","start":23.76,"end":24.32},{"word":"face,","start":24.32,"end":25.36},{"word":"is","start":25.36,"end":25.48},{"word":"that","start":25.48,"end":25.72},{"word":"in","start":25.72,"end":25.8},{"word":"the","start":25.8,"end":25.92},{"word":"grand","start":25.92,"end":26.48},{"word":"scheme","start":26.48,"end":26.96},{"word":"of","start":26.96,"end":27.12},{"word":"things,","start":27.12,"end":28.14}]
    },
    {
      "orderIndex": 5,
      "startTime": 28.26,
      "endTime": 35.58,
      "text": "the average piece of junk is probably more meaningful than our criticism designating it so.",
      "translationVi": "thì một tác phẩm vô giá trị tầm thường có lẽ vẫn mang nhiều ý nghĩa hơn chính bài phê bình dán nhãn nó là như thế.",
      "ipaUs": "/ðə ˈævərɪdʒ piːs əv dʒʌŋk ɪz ˈprɑːbəbli mɔːr ˈmiːnɪŋfl ðæn ˈaʊər ˈkrɪtɪsɪzəm ˈdezɪɡneɪtɪŋ ɪt soʊ/",
      "properNouns": [],
      "keywords": [
        "piece of junk",
        "meaningful",
        "criticism designating"
      ],
      "explanationAi": "Cấu trúc 'designate X so' (chỉ định, dán nhãn quy chụp X là như vậy) vạch trần tính thụ động của kẻ phê bình so với người trực tiếp tạo ra tác phẩm.",
      "tokenCount": 15,
      "wordTimings": [{"word":"the","start":28.26,"end":28.52},{"word":"average","start":28.52,"end":29.08},{"word":"piece","start":29.08,"end":29.48},{"word":"of","start":29.48,"end":29.72},{"word":"junk","start":29.72,"end":30.44},{"word":"is","start":30.44,"end":30.68},{"word":"probably","start":30.68,"end":31.28},{"word":"more","start":31.28,"end":31.64},{"word":"meaningful","start":31.64,"end":32.36},{"word":"than","start":32.36,"end":32.6},{"word":"our","start":32.6,"end":32.84},{"word":"criticism","start":32.84,"end":33.88},{"word":"designating","start":33.88,"end":34.45},{"word":"it","start":34.45,"end":35.01},{"word":"so.","start":35.01,"end":35.58}]
    },
    {
      "orderIndex": 6,
      "startTime": 35.96,
      "endTime": 44.42,
      "text": "But there are times when a critic truly risks something, and that is in the discovery and defense of the new.",
      "translationVi": "Nhưng có những thời khắc khi một nhà phê bình thực sự phải dấn thân mạo hiểm, và đó chính là lúc khám phá và bảo vệ cái mới.",
      "ipaUs": "/bʌt ðer ɑːr taɪmz wen ə ˈkrɪtɪk ˈtruːli rɪsks ˈsʌmθɪŋ ænd ðæt ɪz ɪn ðə dɪˈskʌvəri ænd dɪˈfens əv ðə nuː/",
      "properNouns": [],
      "keywords": [
        "truly risks",
        "discovery and defense",
        "the new"
      ],
      "explanationAi": "Danh từ hóa 'the new' (cái mới, điều đột phá, nhân tố lạ chưa từng có tiền lệ).",
      "tokenCount": 21,
      "wordTimings": [{"word":"But","start":35.96,"end":36.28},{"word":"there","start":36.28,"end":36.52},{"word":"are","start":36.52,"end":36.8},{"word":"times","start":36.8,"end":37.4},{"word":"when","start":37.4,"end":37.56},{"word":"a","start":37.56,"end":37.64},{"word":"critic","start":37.64,"end":38.2},{"word":"truly","start":38.2,"end":38.72},{"word":"risks","start":38.72,"end":39.16},{"word":"something,","start":39.16,"end":40.28},{"word":"and","start":40.28,"end":40.44},{"word":"that","start":40.44,"end":40.72},{"word":"is","start":40.72,"end":40.84},{"word":"in","start":40.84,"end":41},{"word":"the","start":41,"end":41.12},{"word":"discovery","start":41.12,"end":42.04},{"word":"and","start":42.04,"end":42.16},{"word":"defense","start":42.16,"end":43},{"word":"of","start":43,"end":43.32},{"word":"the","start":43.32,"end":43.48},{"word":"new.","start":43.48,"end":44.42}]
    },
    {
      "orderIndex": 7,
      "startTime": 44.61,
      "endTime": 51.99,
      "text": "The world is often unkind to new talent, new creations. The new needs friends.",
      "translationVi": "Thế giới này thường hay khắc nghiệt với tài năng mới, những sáng tạo mới. Cái mới rất cần những người bạn chở che.",
      "ipaUs": "/ðə wɜːrld ɪz ˈɔːfn ʌnˈkaɪnd tuː nuː ˈtælənt nuː kriˈeɪʃənz ðə nuː niːdz frendz/",
      "properNouns": [],
      "keywords": [
        "unkind",
        "new talent",
        "new creations",
        "needs friends"
      ],
      "explanationAi": "Tính từ 'unkind' (lạnh lùng, cay nghiệt) lột tả thái độ định kiến bảo thủ thường trực của số đông xã hội.",
      "tokenCount": 14,
      "wordTimings": [{"word":"The","start":44.61,"end":44.84},{"word":"world","start":44.84,"end":45.32},{"word":"is","start":45.32,"end":45.44},{"word":"often","start":45.44,"end":45.8},{"word":"unkind","start":45.8,"end":46.48},{"word":"to","start":46.48,"end":46.64},{"word":"new","start":46.64,"end":46.96},{"word":"talent,","start":46.96,"end":47.72},{"word":"new","start":47.72,"end":48.08},{"word":"creations.","start":48.08,"end":49.48},{"word":"The","start":49.48,"end":49.56},{"word":"new","start":49.56,"end":50.44},{"word":"needs","start":50.44,"end":50.88},{"word":"friends.","start":50.88,"end":51.99}]
    },
    {
      "orderIndex": 8,
      "startTime": 52.2,
      "endTime": 61.09,
      "text": "Last night, I experienced something new, an extraordinary meal from a singularly unexpected source.",
      "translationVi": "Đêm qua, tôi đã được trải nghiệm một điều mới mẻ, một bữa ăn phi thường đến từ một cội nguồn kỳ lạ không ai ngờ tới.",
      "ipaUs": "/læst naɪt aɪ ɪkˈspɪriənst ˈsʌmθɪŋ nuː æn ɪkˈstrɔːrdəneri miːl frəm ə ˈsɪŋɡjələrli ˌʌnɪkˈspektɪd sɔːrs/",
      "properNouns": [],
      "keywords": [
        "experienced something new",
        "extraordinary meal",
        "singularly unexpected source"
      ],
      "explanationAi": "Phó từ cao cấp 'singularly' (độc nhất vô nhị, cực kỳ đặc biệt) tạo nên sắc thái văn chương trang nhã.",
      "tokenCount": 14,
      "wordTimings": [{"word":"Last","start":52.2,"end":52.72},{"word":"night,","start":52.72,"end":53.16},{"word":"I","start":53.16,"end":53.24},{"word":"experienced","start":53.24,"end":54.36},{"word":"something","start":54.36,"end":54.8},{"word":"new,","start":54.8,"end":56},{"word":"an","start":56,"end":56.12},{"word":"extraordinary","start":56.12,"end":57.04},{"word":"meal","start":57.04,"end":57.72},{"word":"from","start":57.72,"end":58.08},{"word":"a","start":58.08,"end":58.16},{"word":"singularly","start":58.16,"end":59.08},{"word":"unexpected","start":59.08,"end":60},{"word":"source.","start":60,"end":61.09}]
    },
    {
      "orderIndex": 9,
      "startTime": 61.24,
      "endTime": 73.84,
      "text": "To say that both the meal and its maker have challenged my preconceptions about fine cooking is a gross understatement. They have rocked me to my core.",
      "translationVi": "Nói rằng cả bữa ăn lẫn người tạo ra nó đã thách thức mọi định kiến của tôi về nghệ thuật ẩm thực tinh hoa chỉ là một cách nói giảm quá đỗi nhẹ nhàng. Họ đã làm rung chuyển tận sâu thẳm tâm can tôi.",
      "ipaUs": "/tuː seɪ ðæt boʊθ ðə miːl ænd ɪts ˈmeɪkər hæv ˈtʃælɪndʒd maɪ ˌpriːkənˈsepʃənz əˈbaʊt faɪn ˈkʊkɪŋ ɪz ə ɡroʊs ˈʌndərsteɪtmənt ðeɪ hæv rɑːkt miː tuː maɪ kɔːr/",
      "properNouns": [],
      "keywords": [
        "preconceptions",
        "fine cooking",
        "gross understatement",
        "rocked me to my core"
      ],
      "explanationAi": "Thành ngữ 'rock someone to the core' (làm chấn động tới tận tâm can) và 'gross understatement' (cách nói giảm quá xa sự thật).",
      "tokenCount": 27,
      "wordTimings": [{"word":"To","start":61.24,"end":61.44},{"word":"say","start":61.44,"end":61.8},{"word":"that","start":61.8,"end":62.04},{"word":"both","start":62.04,"end":62.36},{"word":"the","start":62.36,"end":62.48},{"word":"meal","start":62.48,"end":63},{"word":"and","start":63,"end":63.16},{"word":"its","start":63.16,"end":63.36},{"word":"maker","start":63.36,"end":63.8},{"word":"have","start":63.8,"end":63.96},{"word":"challenged","start":63.96,"end":64.4},{"word":"my","start":64.4,"end":64.64},{"word":"preconceptions","start":64.64,"end":65.64},{"word":"about","start":65.64,"end":66},{"word":"fine","start":66,"end":66.36},{"word":"cooking","start":66.36,"end":67.48},{"word":"is","start":67.48,"end":67.64},{"word":"a","start":67.64,"end":67.76},{"word":"gross","start":67.76,"end":68.6},{"word":"understatement.","start":68.6,"end":70.64},{"word":"They","start":70.64,"end":70.88},{"word":"have","start":70.88,"end":71.2},{"word":"rocked","start":71.2,"end":71.56},{"word":"me","start":71.56,"end":71.84},{"word":"to","start":71.84,"end":72.12},{"word":"my","start":72.12,"end":72.44},{"word":"core.","start":72.44,"end":73.84}]
    },
    {
      "orderIndex": 10,
      "startTime": 74.37,
      "endTime": 83.14,
      "text": "In the past, I have made no secret of my disdain for Chef Gusteau's famous motto: 'Anyone can cook.'",
      "translationVi": "Trong quá khứ, tôi chẳng hề giấu giếm sự khinh khi của mình đối với phương châm nổi tiếng của Bếp trưởng Gusteau: 'Ai cũng có thể nấu ăn.'",
      "ipaUs": "/ɪn ðə pæst aɪ hæv meɪd noʊ ˈsiːkrət əv maɪ dɪsˈdeɪn fɔːr ʃef ɡuːˈstoʊz ˈfeɪməs ˈmɑːtoʊ ˈeniwʌn kæn kʊk/",
      "properNouns": [
        "Chef Gusteau's"
      ],
      "keywords": [
        "made no secret",
        "disdain",
        "motto",
        "Anyone can cook"
      ],
      "explanationAi": "Cụm 'made no secret of my disdain' (không giấu giếm thái độ coi thường, miệt thị).",
      "tokenCount": 19,
      "wordTimings": [{"word":"In","start":74.37,"end":74.64},{"word":"the","start":74.64,"end":74.76},{"word":"past,","start":74.76,"end":75.76},{"word":"I","start":75.76,"end":75.88},{"word":"have","start":75.88,"end":76.04},{"word":"made","start":76.04,"end":76.4},{"word":"no","start":76.4,"end":76.64},{"word":"secret","start":76.64,"end":77.16},{"word":"of","start":77.16,"end":77.24},{"word":"my","start":77.24,"end":77.4},{"word":"disdain","start":77.4,"end":78.08},{"word":"for","start":78.08,"end":78.24},{"word":"Chef","start":78.24,"end":78.64},{"word":"Gusteau's","start":78.64,"end":79.48},{"word":"famous","start":79.48,"end":80},{"word":"motto:","start":80,"end":81.04},{"word":"'Anyone","start":81.04,"end":81.8},{"word":"can","start":81.8,"end":82.2},{"word":"cook.'","start":82.2,"end":83.14}]
    },
    {
      "orderIndex": 11,
      "startTime": 83.34,
      "endTime": 89.63,
      "text": "But I realize, only now do I truly understand what he meant.",
      "translationVi": "Nhưng giờ đây tôi nhận ra, chỉ đến lúc này tôi mới thực sự hiểu thấu điều ông ấy muốn truyền tải.",
      "ipaUs": "/bʌt aɪ ˈriːəlaɪz ˈoʊnli naʊ duː aɪ ˈtruːli ˌʌndərˈstænd wʌt hiː ment/",
      "properNouns": [],
      "keywords": [
        "realize",
        "only now do I understand",
        "what he meant"
      ],
      "explanationAi": "Cấu trúc đảo ngữ 'only now do I truly understand' bộc lộ khoảnh khắc giác ngộ chân lý muộn màng.",
      "tokenCount": 12,
      "wordTimings": [{"word":"But","start":83.34,"end":83.6},{"word":"I","start":83.6,"end":83.72},{"word":"realize,","start":83.72,"end":84.8},{"word":"only","start":84.8,"end":85.24},{"word":"now","start":85.24,"end":85.72},{"word":"do","start":85.72,"end":86},{"word":"I","start":86,"end":86.12},{"word":"truly","start":86.12,"end":86.68},{"word":"understand","start":86.68,"end":87.84},{"word":"what","start":87.84,"end":88.16},{"word":"he","start":88.16,"end":88.44},{"word":"meant.","start":88.44,"end":89.63}]
    },
    {
      "orderIndex": 12,
      "startTime": 89.81,
      "endTime": 98.47,
      "text": "Not everyone can become a great artist, but a great artist can come from anywhere.",
      "translationVi": "Không phải ai cũng có thể trở thành một nghệ sĩ vĩ đại, nhưng một nghệ sĩ vĩ đại có thể xuất thân từ bất kỳ nơi đâu.",
      "ipaUs": "/nɑːt ˈevriwʌn kæn bɪˈkʌm ə ɡreɪt ˈɑːrtɪst bʌt ə ɡreɪt ˈɑːrtɪst kæn kʌm frəm ˈeniwer/",
      "properNouns": [],
      "keywords": [
        "great artist",
        "come from anywhere"
      ],
      "explanationAi": "Câu thoại bất hủ và là linh hồn triết lý xuyên suốt của bộ phim hoạt hình đoạt giải Oscar.",
      "tokenCount": 15,
      "wordTimings": [{"word":"Not","start":89.81,"end":90.28},{"word":"everyone","start":90.28,"end":91.04},{"word":"can","start":91.04,"end":91.48},{"word":"become","start":91.48,"end":92.08},{"word":"a","start":92.08,"end":92.16},{"word":"great","start":92.16,"end":92.6},{"word":"artist,","start":92.6,"end":94.04},{"word":"but","start":94.04,"end":94.16},{"word":"a","start":94.16,"end":94.24},{"word":"great","start":94.24,"end":94.6},{"word":"artist","start":94.6,"end":95.32},{"word":"can","start":95.32,"end":95.8},{"word":"come","start":95.8,"end":96.52},{"word":"from","start":96.52,"end":97},{"word":"anywhere.","start":97,"end":98.47}]
    },
    {
      "orderIndex": 13,
      "startTime": 98.86,
      "endTime": 113.52,
      "text": "It is difficult to imagine more humble origins than those of the genius now cooking at Gusteau's, who is, in this critic's opinion, nothing less than the finest chef in France.",
      "translationVi": "Thật khó để hình dung một xuất thân khiêm nhường hơn nguồn gốc của vị thiên tài hiện đang đứng bếp tại nhà hàng Gusteau, người mà theo nhận định của nhà phê bình này, không gì khác hơn chính là đầu bếp xuất sắc nhất nước Pháp.",
      "ipaUs": "/ɪt ɪz ˈdɪfɪkəlt tuː ɪˈmædʒɪn mɔːr ˈhʌmbl ˈɔːrɪdʒɪnz ðæn ðoʊz əv ðə ˈdʒiːniəs naʊ ˈkʊkɪŋ æt ɡuːˈstoʊz huː ɪz ɪn ðɪs ˈkrɪtɪks əˈpɪnjən ˈnʌθɪŋ les ðæn ðə ˈfaɪnɪst ʃef ɪn fræns/",
      "properNouns": [
        "Gusteau's",
        "France"
      ],
      "keywords": [
        "humble origins",
        "genius",
        "nothing less than",
        "finest chef in France"
      ],
      "explanationAi": "Thành ngữ khẳng định tối thượng 'nothing less than' (hoàn toàn xứng đáng, không gì kém hơn danh hiệu ấy).",
      "tokenCount": 31,
      "wordTimings": [{"word":"It","start":98.86,"end":99.16},{"word":"is","start":99.16,"end":99.28},{"word":"difficult","start":99.28,"end":99.84},{"word":"to","start":99.84,"end":99.96},{"word":"imagine","start":99.96,"end":100.6},{"word":"more","start":100.6,"end":100.92},{"word":"humble","start":100.92,"end":101.48},{"word":"origins","start":101.48,"end":102.2},{"word":"than","start":102.2,"end":102.44},{"word":"those","start":102.44,"end":103},{"word":"of","start":103,"end":103.12},{"word":"the","start":103.12,"end":103.24},{"word":"genius","start":103.24,"end":103.88},{"word":"now","start":103.88,"end":104.2},{"word":"cooking","start":104.2,"end":104.68},{"word":"at","start":104.68,"end":104.92},{"word":"Gusteau's,","start":104.92,"end":106.24},{"word":"who","start":106.24,"end":106.44},{"word":"is,","start":106.44,"end":107.16},{"word":"in","start":107.16,"end":107.32},{"word":"this","start":107.32,"end":107.64},{"word":"critic's","start":107.64,"end":108.16},{"word":"opinion,","start":108.16,"end":109.16},{"word":"nothing","start":109.16,"end":109.88},{"word":"less","start":109.88,"end":110.32},{"word":"than","start":110.32,"end":110.6},{"word":"the","start":110.6,"end":110.76},{"word":"finest","start":110.76,"end":111.56},{"word":"chef","start":111.56,"end":112.04},{"word":"in","start":112.04,"end":112.32},{"word":"France.","start":112.32,"end":113.52}]
    },
    {
      "orderIndex": 14,
      "startTime": 113.64,
      "endTime": 118.93,
      "text": "I will be returning to Gusteau's soon, hungry for more.",
      "translationVi": "Tôi sẽ sớm quay trở lại với nhà hàng Gusteau, với một cơn đói cồn cào thèm khát được thưởng thức nhiều hơn nữa.",
      "ipaUs": "/aɪ wɪl biː rɪˈtɜːrnɪŋ tuː ɡuːˈstoʊz suːn ˈhʌŋɡri fɔːr mɔːr/",
      "properNouns": [
        "Gusteau's"
      ],
      "keywords": [
        "returning soon",
        "hungry for more"
      ],
      "explanationAi": "Lời kết 'hungry for more' vừa mang nghĩa đen (đói món ăn ngon), vừa là nghĩa bóng (khát khao được chạm vào nghệ thuật chân chính).",
      "tokenCount": 10,
      "wordTimings": [{"word":"I","start":113.64,"end":113.8},{"word":"will","start":113.8,"end":113.92},{"word":"be","start":113.92,"end":114.04},{"word":"returning","start":114.04,"end":114.56},{"word":"to","start":114.56,"end":114.68},{"word":"Gusteau's","start":114.68,"end":115.32},{"word":"soon,","start":115.32,"end":116.36},{"word":"hungry","start":116.36,"end":117.56},{"word":"for","start":117.56,"end":117.96},{"word":"more.","start":117.96,"end":118.93}]
    }
  ],
};
