import { MockVideoLesson, VideoQuizData } from "../types";

/**
 * Bilingual Contextual Reading Comprehension Quiz for CareerVidz: Tell Me About Yourself
 */
export const QUIZ_CAREERVIDZ_INTERVIEW: VideoQuizData = {
  lessonId: "vid_careervidz_interview",
  lessonTitle: "CareerVidz: Tell Me About Yourself (The S.E.A.T. Method)",
  totalQuestions: 8,
  xpReward: 40,
  questions: [
    {
      id: "q_careervidz_1",
      question: "At the start of a job interview when asked 'Tell me about yourself', what crucial warning does Richard McMunn give?",
      questionEn: "At the start of a job interview when asked 'Tell me about yourself', what crucial warning does Richard McMunn give?",
      questionVi: "Ở phần mở đầu của buổi phỏng vấn xin việc khi được hỏi 'Hãy giới thiệu về bản thân bạn', lời cảnh báo quan trọng nào mà Richard McMunn đưa ra?",
      options: [
        "Whatever you do, do not respond with a casual, unstructured, and cliche answer",
        "You must immediately demand to know the salary before speaking",
        "You should walk out of the room if the interviewer does not smile",
        "You must speak entirely in ancient Latin to appear sophisticated",
      ],
      optionsEn: [
        "Whatever you do, do not respond with a casual, unstructured, and cliche answer",
        "You must immediately demand to know the salary before speaking",
        "You should walk out of the room if the interviewer does not smile",
        "You must speak entirely in ancient Latin to appear sophisticated",
      ],
      optionsVi: [
        "Dù bạn làm gì đi nữa, tuyệt đối đừng trả lời một cách qua loa, thiếu cấu trúc và sáo rỗng",
        "Bạn phải lập tức yêu cầu biết mức lương trước khi bắt đầu nói",
        "Bạn nên bước ra khỏi phòng nếu người phỏng vấn không mỉm cười",
        "Bạn phải nói hoàn toàn bằng tiếng La-tinh cổ để thể hiện sự uyên bác",
      ],
      correctAnswer: 0,
      explanation: 'In Segments 3 & 4, Richard warns candidates: "Whatever you do, do not say this: \'Tell me about yourself.\' \'Yeah, sure.\'" Casual slang or unprepared responses will immediately ruin your first impression.',
      explanationEn: 'In Segments 3 & 4, Richard warns candidates: "Whatever you do, do not say this: \'Tell me about yourself.\' \'Yeah, sure.\'" Casual slang or unprepared responses will immediately ruin your first impression.',
      explanationVi: 'Trong câu 3 & 4, Richard cảnh báo ứng viên: "Dù bạn làm gì đi nữa, tuyệt đối đừng nói như thế này: \'Hãy giới thiệu về bạn đi.\' \'Vâng, chắc chắn rồi.\'" Câu trả lời suồng sã hoặc thiếu chuẩn bị sẽ ngay lập tức làm hỏng ấn tượng đầu tiên.',
      referenceSegmentIndex: 3,
      targetedConcept: "Cảnh báo cạm bẫy mở đầu phỏng vấn (Initial Interview Pitfall Warning)",
      targetedConceptEn: "Initial Interview Pitfall Warning",
      targetedConceptVi: "Cảnh báo cạm bẫy mở đầu phỏng vấn",
    },
    {
      id: "q_careervidz_2",
      question: "Why does Richard describe the candidate's initial answer ('My name's Richard. I'm 32 years old. I'm a happy person...') as terrible?",
      questionEn: "Why does Richard describe the candidate's initial answer ('My name's Richard. I'm 32 years old. I'm a happy person...') as terrible?",
      questionVi: "Tại sao Richard lại nhận xét câu trả lời ban đầu của ứng viên ('Tên tôi là Richard. Tôi 32 tuổi. Tôi là một người vui vẻ...') là một câu trả lời tồi tệ?",
      options: [
        "Because it focuses on vague personal traits and cliches instead of tangible skills, relevant experience, and value creation",
        "Because stating your name in an interview is strictly prohibited by hiring laws",
        "Because 32 years old exceeds the legal employment age limit in modern businesses",
        "Because the candidate spoke too quietly for the recruitment microphone to register",
      ],
      optionsEn: [
        "Because it focuses on vague personal traits and cliches instead of tangible skills, relevant experience, and value creation",
        "Because stating your name in an interview is strictly prohibited by hiring laws",
        "Because 32 years old exceeds the legal employment age limit in modern businesses",
        "Because the candidate spoke too quietly for the recruitment microphone to register",
      ],
      optionsVi: [
        "Vì câu trả lời chỉ tập trung vào các đặc điểm cá nhân mơ hồ và sáo rỗng thay vì kỹ năng thực tế, kinh nghiệm liên quan và việc tạo ra giá trị",
        "Vì việc nói tên của bạn trong phỏng vấn bị cấm nghiêm ngặt theo luật tuyển dụng",
        "Vì 32 tuổi vượt quá giới hạn độ tuổi tuyển dụng theo luật định trong các doanh nghiệp hiện đại",
        "Vì ứng viên nói quá nhỏ khiến micro của hội đồng tuyển dụng không thu được âm thanh",
      ],
      correctAnswer: 0,
      explanation: 'In Segments 5, 6, 7 & 8, the expert points out that stating age, vague feelings ("happy person"), or empty claims ("great fit") will not get you hired because it gives zero evidence of job competence.',
      explanationEn: 'In Segments 5, 6, 7 & 8, the expert points out that stating age, vague feelings ("happy person"), or empty claims ("great fit") will not get you hired because it gives zero evidence of job competence.',
      explanationVi: 'Trong câu 5, 6, 7 & 8, chuyên gia chỉ ra rằng việc nêu tuổi tác, cảm xúc mơ hồ ("người vui vẻ") hay lời tuyên bố sáo rỗng ("rất phù hợp") sẽ khiến bạn bị loại vì không đưa ra được bất kỳ bằng chứng nào về năng lực công việc.',
      referenceSegmentIndex: 7,
      targetedConcept: "Phân tích câu trả lời sáo rỗng (Analysis of Cliche and Ineffective Answers)",
      targetedConceptEn: "Analysis of Cliche and Ineffective Answers",
      targetedConceptVi: "Phân tích câu trả lời sáo rỗng",
    },
    {
      id: "q_careervidz_3",
      question: "What key elements does Richard recommend candidates discuss when answering 'Tell me about yourself'?",
      questionEn: "What key elements does Richard recommend candidates discuss when answering 'Tell me about yourself'?",
      questionVi: "Richard khuyên ứng viên nên trình bày những yếu tố cốt lõi nào khi trả lời câu hỏi 'Hãy giới thiệu về bản thân'?",
      options: [
        "Skills, experience brought to the role, achievements attained, and how they will add value",
        "Personal hobbies, childhood dreams, favorite holiday destinations, and pet names",
        "Previous salary complaints and disputes with former colleagues",
        "Predictions about politics, sports tournaments, and weather forecasts",
      ],
      optionsEn: [
        "Skills, experience brought to the role, achievements attained, and how they will add value",
        "Personal hobbies, childhood dreams, favorite holiday destinations, and pet names",
        "Previous salary complaints and disputes with former colleagues",
        "Predictions about politics, sports tournaments, and weather forecasts",
      ],
      optionsVi: [
        "Kỹ năng, kinh nghiệm đem lại cho vị trí, thành tựu đã gặt hái và cách thức tạo thêm giá trị",
        "Sở thích cá nhân, ước mơ thời thơ ấu, điểm đến nghỉ dưỡng yêu thích và tên thú cưng",
        "Những lời phàn nàn về mức lương cũ và các tranh chấp với đồng nghiệp trước đây",
        "Các dự đoán về chính trị, các giải đấu thể thao và dự báo thời tiết",
      ],
      correctAnswer: 0,
      explanation: 'In Segments 9, 10 & 11, Richard explicitly outlines: "I recommend you talk about the skills you have, the experience you can bring to the role, any achievements you have attained, and the type of person you are or what you will do in the role to add value."',
      explanationEn: 'In Segments 9, 10 & 11, Richard explicitly outlines: "I recommend you talk about the skills you have, the experience you can bring to the role, any achievements you have attained, and the type of person you are or what you will do in the role to add value."',
      explanationVi: 'Trong câu 9, 10 & 11, Richard nêu rõ: "Tôi khuyên bạn nên nói về những kỹ năng bạn sở hữu, kinh nghiệm bạn có thể đem lại cho vị trí này, bất kỳ thành tựu nào bạn đã đạt được, và mẫu người của bạn hoặc những điều bạn sẽ làm ở vị trí đó để tạo thêm giá trị."',
      referenceSegmentIndex: 9,
      targetedConcept: "Khung sườn trả lời 4 phần chuẩn mực (The 4-Part Winning Answer Framework)",
      targetedConceptEn: "The 4-Part Winning Answer Framework",
      targetedConceptVi: "Khung sườn trả lời 4 phần chuẩn mực",
    },
    {
      id: "q_careervidz_4",
      question: "How does the model answer begin, and what three key traits does the candidate use to describe their team style?",
      questionEn: "How does the model answer begin, and what three key traits does the candidate use to describe their team style?",
      questionVi: "Câu trả lời mẫu mở đầu như thế nào, và ba phẩm chất then chốt nào được ứng viên sử dụng để mô tả phong cách làm việc nhóm của mình?",
      options: [
        "Expressing gratitude for the opportunity, followed by being disciplined, responsive, and supportive",
        "Demanding an immediate job offer, claiming to be ruthless, solitary, and stubborn",
        "Apologizing for arriving late, admitting to being lazy, impulsive, and uncooperative",
        "Stating they don't enjoy team environments, preferring complete isolation",
      ],
      optionsEn: [
        "Expressing gratitude for the opportunity, followed by being disciplined, responsive, and supportive",
        "Demanding an immediate job offer, claiming to be ruthless, solitary, and stubborn",
        "Apologizing for arriving late, admitting to being lazy, impulsive, and uncooperative",
        "Stating they don't enjoy team environments, preferring complete isolation",
      ],
      optionsVi: [
        "Bày tỏ lòng biết ơn vì cơ hội phỏng vấn, tiếp nối bởi việc là một người có kỷ luật, nhạy bén và luôn hỗ trợ",
        "Đòi hỏi nhận việc ngay lập tức, tự nhận mình tàn nhẫn, đơn độc và bướng bỉnh",
        "Xin lỗi vì đến muộn, thừa nhận mình lười biếng, bốc đồng và bất hợp tác",
        "Tuyên bố không thích môi trường làm việc nhóm, chỉ muốn hoàn toàn cô lập",
      ],
      correctAnswer: 0,
      explanation: 'In Segments 14 & 15, the candidate opens professionally: "Thank you very much for giving me this opportunity. I am a disciplined, responsive, and supportive team player."',
      explanationEn: 'In Segments 14 & 15, the candidate opens professionally: "Thank you very much for giving me this opportunity. I am a disciplined, responsive, and supportive team player."',
      explanationVi: 'Trong câu 14 & 15, ứng viên mở đầu đầy tính chuyên nghiệp: "Cảm ơn quý vị rất nhiều vì đã trao cho tôi cơ hội này. Tôi là một thành viên đội nhóm có kỷ luật, nhạy bén và luôn hết lòng hỗ trợ đồng nghiệp."',
      referenceSegmentIndex: 15,
      targetedConcept: "Mở đầu lịch thiệp & Phẩm chất đồng đội đắt giá (Polite Opening & High-Value Team Traits)",
      targetedConceptEn: "Polite Opening & High-Value Team Traits",
      targetedConceptVi: "Mở đầu lịch thiệp & Phẩm chất đồng đội đắt giá",
    },
    {
      id: "q_careervidz_5",
      question: "What does the candidate specifically align their skills and knowledge with in the model response?",
      questionEn: "What does the candidate specifically align their skills and knowledge with in the model response?",
      questionVi: "Ứng viên gắn kết kỹ năng và kiến thức của mình một cách cụ thể với điều gì trong câu trả lời mẫu?",
      options: [
        "With the requirements of the job description",
        "With their personal retirement savings projections",
        "With the company's interior decoration layout",
        "With the general curriculum taught in elementary schools",
      ],
      optionsEn: [
        "With the requirements of the job description",
        "With their personal retirement savings projections",
        "With the company's interior decoration layout",
        "With the general curriculum taught in elementary schools",
      ],
      optionsVi: [
        "Với các yêu cầu trong bảng mô tả công việc (job description)",
        "Với các kế hoạch dự kiến về khoản tiền tiết kiệm hưu trí cá nhân",
        "Với cách bài trí trang trí nội thất của công ty",
        "Với khung chương trình giảng dạy chung ở trường tiểu học",
      ],
      correctAnswer: 0,
      explanation: 'In Segment 16, the candidate directly connects their background: "...with the skills and knowledge to match the job description."',
      explanationEn: 'In Segment 16, the candidate directly connects their background: "...with the skills and knowledge to match the job description."',
      explanationVi: 'Trong câu 16, ứng viên trực tiếp gắn kết năng lực: "...với đầy đủ các kỹ năng và kiến thức đáp ứng sát sao bảng mô tả công việc."',
      referenceSegmentIndex: 16,
      targetedConcept: "Sự tương thích với bản mô tả công việc (Matching the Job Description)",
      targetedConceptEn: "Matching the Job Description",
      targetedConceptVi: "Sự tương thích với bản mô tả công việc",
    },
    {
      id: "q_careervidz_6",
      question: "In addition to having the required qualifications to excel, what three practical competencies does the candidate highlight?",
      questionEn: "In addition to having the required qualifications to excel, what three practical competencies does the candidate highlight?",
      questionVi: "Bên cạnh việc có đủ bằng cấp chuyên môn để hoàn thành xuất sắc vị trí này, ba năng lực thực tiễn nào được ứng viên nêu bật?",
      options: [
        "Collaborating on teams, problem-solving, and delivering excellent customer service",
        "High-speed driving, computer gaming, and competitive weightlifting",
        "Writing fictional poetry, social media scrolling, and event photography",
        "Trading cryptocurrencies, playing guitar, and baking foreign pastries",
      ],
      optionsEn: [
        "Collaborating on teams, problem-solving, and delivering excellent customer service",
        "High-speed driving, computer gaming, and competitive weightlifting",
        "Writing fictional poetry, social media scrolling, and event photography",
        "Trading cryptocurrencies, playing guitar, and baking foreign pastries",
      ],
      optionsVi: [
        "Phối hợp làm việc nhóm, giải quyết vấn đề và mang lại dịch vụ khách hàng xuất sắc",
        "Lái xe tốc độ cao, chơi trò chơi điện tử và cử tạ thi đấu",
        "Làm thơ viễn tưởng, lướt mạng xã hội và chụp ảnh sự kiện",
        "Giao dịch tiền điện tử, chơi đàn ghi-ta và nướng bánh ngọt nước ngoài",
      ],
      correctAnswer: 0,
      explanation: 'In Segments 17 & 18, the candidate states: "In addition to having the qualifications needed to excel in this role, I have experience collaborating on teams, problem-solving, and delivering excellent customer service."',
      explanationEn: 'In Segments 17 & 18, the candidate states: "In addition to having the qualifications needed to excel in this role, I have experience collaborating on teams, problem-solving, and delivering excellent customer service."',
      explanationVi: 'Trong câu 17 & 18, ứng viên nêu rõ: "Bên cạnh việc có bằng cấp chuyên môn cần thiết để hoàn thành xuất sắc vị trí này, tôi có kinh nghiệm phối hợp nhóm, giải quyết vấn đề và mang lại dịch vụ khách hàng xuất sắc."',
      referenceSegmentIndex: 18,
      targetedConcept: "Bộ ba kỹ năng mềm thực chiến (Three Practical Core Competencies)",
      targetedConceptEn: "Three Practical Core Competencies",
      targetedConceptVi: "Bộ ba kỹ năng mềm thực chiến",
    },
    {
      id: "q_careervidz_7",
      question: "What professional commitments does the candidate make if hired by the employer?",
      questionEn: "What professional commitments does the candidate make if hired by the employer?",
      questionVi: "Những cam kết chuyên nghiệp nào mà ứng viên đưa ra nếu được nhà tuyển dụng lựa chọn?",
      options: [
        "Demonstrating a strong work ethic and being a positive role model for the company",
        "Demanding unsupervised control of the finance department immediately",
        "Redesigning the company logo and terminating existing client contracts",
        "Taking mandatory leave every Monday without advance notification",
      ],
      optionsEn: [
        "Demonstrating a strong work ethic and being a positive role model for the company",
        "Demanding unsupervised control of the finance department immediately",
        "Redesigning the company logo and terminating existing client contracts",
        "Taking mandatory leave every Monday without advance notification",
      ],
      optionsVi: [
        "Thể hiện đạo đức làm việc vững vàng và trở thành một tấm gương tích cực cho công ty",
        "Đòi hỏi nắm quyền kiểm soát phòng tài chính không cần giám sát ngay lập tức",
        "Thiết kế lại logo của công ty và hủy bỏ các hợp đồng khách hàng hiện hữu",
        "Nghỉ phép bắt buộc vào mỗi thứ Hai mà không cần báo trước",
      ],
      correctAnswer: 0,
      explanation: 'In Segment 19, the candidate promises: "If you hire me, I will demonstrate a strong work ethic, be a positive role model for your company..."',
      explanationEn: 'In Segment 19, the candidate promises: "If you hire me, I will demonstrate a strong work ethic, be a positive role model for your company..."',
      explanationVi: 'Trong câu 19, ứng viên cam kết: "Nếu quý vị tuyển dụng tôi, tôi sẽ thể hiện đạo đức làm việc vững vàng, trở thành một tấm gương tích cực cho công ty..."',
      referenceSegmentIndex: 19,
      targetedConcept: "Đạo đức nghề nghiệp & Hình mẫu tích cực (Strong Work Ethic & Positive Role Model)",
      targetedConceptEn: "Strong Work Ethic & Positive Role Model",
      targetedConceptVi: "Đạo đức nghề nghiệp & Hình mẫu tích cực",
    },
    {
      id: "q_careervidz_8",
      question: "How does the candidate conclude the response to assure the employer of a strong return on their salary investment?",
      questionEn: "How does the candidate conclude the response to assure the employer of a strong return on their salary investment?",
      questionVi: "Ứng viên kết thúc câu trả lời như thế nào để đảm bảo với nhà tuyển dụng về giá trị sinh lời vượt trội từ mức lương được chi trả?",
      options: [
        "By taking ownership of professional development to ensure the company receives a strong return on salary",
        "By promising to purchase company stock using their personal salary every month",
        "By guaranteeing to personally pay the salaries of colleagues who underperform",
        "By agreeing to work seven days a week without ever taking any sick days",
      ],
      optionsEn: [
        "By taking ownership of professional development to ensure the company receives a strong return on salary",
        "By promising to purchase company stock using their personal salary every month",
        "By guaranteeing to personally pay the salaries of colleagues who underperform",
        "By agreeing to work seven days a week without ever taking any sick days",
      ],
      optionsVi: [
        "Bằng cách chủ động chịu trách nhiệm về phát triển chuyên môn để đảm bảo công ty nhận lại giá trị sinh lời vượt trội từ mức lương",
        "Bằng cách hứa sẽ mua cổ phiếu công ty bằng tiền lương cá nhân mỗi tháng",
        "Bằng cách bảo đảm sẽ tự chi trả lương cho những đồng nghiệp làm việc kém hiệu quả",
        "Bằng cách đồng ý làm việc cả bảy ngày trong tuần mà không bao giờ xin nghỉ ốm",
      ],
      correctAnswer: 0,
      explanation: 'In Segment 20, the candidate delivers the winning conclusion: "...and take ownership of my professional development to ensure you always receive a strong return on my salary."',
      explanationEn: 'In Segment 20, the candidate delivers the winning conclusion: "...and take ownership of my professional development to ensure you always receive a strong return on my salary."',
      explanationVi: 'Trong câu 20, ứng viên đưa ra câu kết mang tính thuyết phục cao: "...và chủ động chịu trách nhiệm về sự phát triển chuyên môn của mình để đảm bảo công ty luôn nhận lại giá trị sinh lời vượt trội từ mức lương chi trả cho tôi."',
      referenceSegmentIndex: 20,
      targetedConcept: "Chủ động phát triển & Giá trị sinh lời từ quỹ lương (Professional Ownership & Return on Salary Investment)",
      targetedConceptEn: "Professional Ownership & Return on Salary Investment",
      targetedConceptVi: "Chủ động phát triển & Giá trị sinh lời từ quỹ lương",
    },
  ],
  generatedBy: "CONTEXTUAL_FALLBACK",
};

/**
 * CareerVidz: Tell Me About Yourself (The S.E.A.T. Method)
 * Slug: careervidz-tell-me-about-yourself
 * External ID: ml8HHHgDxiE
 * 100% Calibrated Pure Master Segments (1-indexed 1..20, Zero Merged Utterances)
 */
export const LESSON_CAREERVIDZ_INTERVIEW: MockVideoLesson = {
  id: "vid_careervidz_interview",
  slug: "careervidz-tell-me-about-yourself",
  title: "CareerVidz: Tell Me About Yourself (The S.E.A.T. Method)",
  description: "Chuyên gia phỏng vấn Richard McMunn từ CareerVidz hướng dẫn câu trả lời hoàn hảo cho câu hỏi tuyển dụng kinh điển 'Tell me about yourself' với các mẫu câu đắt giá ghi điểm tuyệt đối với nhà tuyển dụng.",
  sourceType: "YOUTUBE",
  externalId: "ml8HHHgDxiE",
  thumbnailUrl: "https://img.youtube.com/vi/ml8HHHgDxiE/hqdefault.jpg",
  durationSeconds: 100,
  durationFormatted: "01:40",
  cefrLevel: "B1",
  supportedTypes: "BOTH",
  categoryId: "cat_career_business",
  categorySlug: "career-business",
  categoryName: "Sự Nghiệp & Phỏng Vấn",
  accent: "en-GB",
  wpmSpeed: 135,
  viewCount: 45200,
  studyCount: 11200,
  quiz: QUIZ_CAREERVIDZ_INTERVIEW,
  segments: [
    {
      "orderIndex": 1,
      "startTime": 0,
      "endTime": 2.78,
      "text": "Okay, you are in a job interview.",
      "translationVi": "Được rồi, bạn đang ở trong một buổi phỏng vấn xin việc.",
      "ipaUs": "/oʊˈkeɪ juː ɑːr ɪn ə dʒɑːb ˈɪntərvjuː/",
      "properNouns": [],
      "keywords": [
        "job interview",
        "in an interview"
      ],
      "explanationAi": "Tình huống giả định mở đầu đặt người học vào vị trí ứng viên trong phòng phỏng vấn xin việc thực tế.",
      "tokenCount": 7,
      "wordTimings": [
        {
          "word": "Okay,",
          "start": 0,
          "end": 0.68
        },
        {
          "word": "you",
          "start": 0.68,
          "end": 1.2
        },
        {
          "word": "are",
          "start": 1.2,
          "end": 1.52
        },
        {
          "word": "in",
          "start": 1.52,
          "end": 1.88
        },
        {
          "word": "a",
          "start": 1.88,
          "end": 2
        },
        {
          "word": "job",
          "start": 2,
          "end": 2.28
        },
        {
          "word": "interview.",
          "start": 2.28,
          "end": 2.78
        }
      ]
    },
    {
      "orderIndex": 2,
      "startTime": 2.9,
      "endTime": 7.46,
      "text": "It's right at the start and the interviewer says to you, 'Tell me about yourself.'",
      "translationVi": "Ngay phần mở đầu, người phỏng vấn nói với bạn: 'Hãy giới thiệu về bản thân bạn.'",
      "ipaUs": "/ɪts raɪt æt ðə stɑːrt ænd ðə ˈɪntərvjuːər sez tuː juː tel miː əˈbaʊt jʊərˈself/",
      "properNouns": [],
      "keywords": [
        "right at the start",
        "interviewer",
        "tell me about yourself"
      ],
      "explanationAi": "'Right at the start' là thành ngữ chỉ thời điểm ngay từ đầu buổi gặp mặt; câu hỏi 'Tell me about yourself' là câu hỏi mở kinh điển nhất trong phỏng vấn tuyển dụng.",
      "tokenCount": 15,
      "wordTimings": [
        {
          "word": "It's",
          "start": 2.9,
          "end": 3.08
        },
        {
          "word": "right",
          "start": 3.08,
          "end": 3.44
        },
        {
          "word": "at",
          "start": 3.44,
          "end": 3.52
        },
        {
          "word": "the",
          "start": 3.52,
          "end": 3.64
        },
        {
          "word": "start",
          "start": 3.64,
          "end": 4.56
        },
        {
          "word": "and",
          "start": 4.56,
          "end": 4.68
        },
        {
          "word": "the",
          "start": 4.68,
          "end": 4.8
        },
        {
          "word": "interviewer",
          "start": 4.8,
          "end": 5.36
        },
        {
          "word": "says",
          "start": 5.36,
          "end": 5.72
        },
        {
          "word": "to",
          "start": 5.72,
          "end": 5.84
        },
        {
          "word": "you,",
          "start": 5.84,
          "end": 6.4
        },
        {
          "word": "'Tell",
          "start": 6.4,
          "end": 6.68
        },
        {
          "word": "me",
          "start": 6.68,
          "end": 6.76
        },
        {
          "word": "about",
          "start": 6.76,
          "end": 7.04
        },
        {
          "word": "yourself.'",
          "start": 7.04,
          "end": 7.46
        }
      ]
    },
    {
      "orderIndex": 3,
      "startTime": 7.58,
      "endTime": 10.14,
      "text": "Whatever you do, do not say this:",
      "translationVi": "Dù bạn làm gì đi nữa, tuyệt đối đừng nói như thế này:",
      "ipaUs": "/wʌtˈevər juː duː duː nɑːt seɪ ðɪs/",
      "properNouns": [],
      "keywords": [
        "whatever you do",
        "do not say"
      ],
      "explanationAi": "Thành ngữ 'Whatever you do, do not...' dùng để cảnh báo mạnh mẽ một sai lầm chết người cần phải tránh bằng mọi giá.",
      "tokenCount": 7,
      "wordTimings": [
        {
          "word": "Whatever",
          "start": 7.58,
          "end": 8.08
        },
        {
          "word": "you",
          "start": 8.08,
          "end": 8.24
        },
        {
          "word": "do,",
          "start": 8.24,
          "end": 8.92
        },
        {
          "word": "do",
          "start": 8.92,
          "end": 9.12
        },
        {
          "word": "not",
          "start": 9.12,
          "end": 9.44
        },
        {
          "word": "say",
          "start": 9.44,
          "end": 9.72
        },
        {
          "word": "this:",
          "start": 9.72,
          "end": 10.14
        }
      ]
    },
    {
      "orderIndex": 4,
      "startTime": 10.26,
      "endTime": 12.7,
      "text": "'Tell me about yourself.' 'Yeah, sure.'",
      "translationVi": "'Hãy giới thiệu về bạn đi.' 'Vâng, chắc chắn rồi.'",
      "ipaUs": "/tel miː əˈbaʊt jʊərˈself jeə ʃʊr/",
      "properNouns": [],
      "keywords": [
        "yeah sure",
        "casual slang"
      ],
      "explanationAi": "Sử dụng từ đệm suồng sã như 'Yeah, sure' khi mở lời phỏng vấn sẽ tạo ấn tượng ban đầu thiếu chuyên nghiệp và cẩu thả.",
      "tokenCount": 6,
      "wordTimings": [
        {
          "word": "'Tell",
          "start": 10.26,
          "end": 10.56
        },
        {
          "word": "me",
          "start": 10.56,
          "end": 10.68
        },
        {
          "word": "about",
          "start": 10.68,
          "end": 11
        },
        {
          "word": "yourself.'",
          "start": 11,
          "end": 11.92
        },
        {
          "word": "'Yeah,",
          "start": 11.92,
          "end": 12.24
        },
        {
          "word": "sure.'",
          "start": 12.24,
          "end": 12.7
        }
      ]
    },
    {
      "orderIndex": 5,
      "startTime": 12.82,
      "endTime": 15.74,
      "text": "My name's Richard. I'm 32 years old.",
      "translationVi": "Tên tôi là Richard. Tôi 32 tuổi.",
      "ipaUs": "/maɪ neɪmz ˈrɪtʃərd aɪm ˈθɜːrti tuː jɪrz oʊld/",
      "properNouns": [
        "Richard"
      ],
      "keywords": [
        "my name's",
        "years old"
      ],
      "explanationAi": "Việc mở đầu bằng cách liệt kê máy móc tên và tuổi tác là cách trả lời yếu vì nhà tuyển dụng đã nắm rõ thông tin cơ bản này trên hồ sơ xin việc (CV).",
      "tokenCount": 7,
      "wordTimings": [
        {
          "word": "My",
          "start": 12.82,
          "end": 12.92
        },
        {
          "word": "name's",
          "start": 12.92,
          "end": 13.2
        },
        {
          "word": "Richard.",
          "start": 13.2,
          "end": 13.8
        },
        {
          "word": "I'm",
          "start": 13.8,
          "end": 14.16
        },
        {
          "word": "32",
          "start": 14.16,
          "end": 14.84
        },
        {
          "word": "years",
          "start": 14.84,
          "end": 15.16
        },
        {
          "word": "old.",
          "start": 15.16,
          "end": 15.74
        }
      ]
    },
    {
      "orderIndex": 6,
      "startTime": 15.86,
      "endTime": 21.36,
      "text": "I'm a happy person, a good team worker, and I'm a great fit for this job.",
      "translationVi": "Tôi là một người vui vẻ, làm việc nhóm tốt và tôi rất phù hợp với công việc này.",
      "ipaUs": "/aɪm ə ˈhæpi ˈpɜːrsən ə ɡʊd tiːm ˈwɜːrkər ænd aɪm ə ɡreɪt fɪt fɔːr ðɪs dʒɑːb/",
      "properNouns": [],
      "keywords": [
        "happy person",
        "team worker",
        "great fit for this job"
      ],
      "explanationAi": "Những tính từ chung chung như 'happy person' hay lời khẳng định vô căn cứ 'great fit' bị coi là sáo rỗng (cliche) nếu không đi kèm minh chứng hành động cụ thể.",
      "tokenCount": 16,
      "wordTimings": [
        {
          "word": "I'm",
          "start": 15.86,
          "end": 16
        },
        {
          "word": "a",
          "start": 16,
          "end": 16.08
        },
        {
          "word": "happy",
          "start": 16.08,
          "end": 16.44
        },
        {
          "word": "person,",
          "start": 16.44,
          "end": 17.36
        },
        {
          "word": "a",
          "start": 17.36,
          "end": 17.44
        },
        {
          "word": "good",
          "start": 17.44,
          "end": 17.72
        },
        {
          "word": "team",
          "start": 17.72,
          "end": 18
        },
        {
          "word": "worker,",
          "start": 18,
          "end": 18.6
        },
        {
          "word": "and",
          "start": 18.6,
          "end": 19.16
        },
        {
          "word": "I'm",
          "start": 19.16,
          "end": 19.32
        },
        {
          "word": "a",
          "start": 19.32,
          "end": 19.4
        },
        {
          "word": "great",
          "start": 19.4,
          "end": 19.76
        },
        {
          "word": "fit",
          "start": 19.76,
          "end": 20
        },
        {
          "word": "for",
          "start": 20,
          "end": 20.12
        },
        {
          "word": "this",
          "start": 20.12,
          "end": 20.32
        },
        {
          "word": "job.",
          "start": 20.32,
          "end": 21.36
        }
      ]
    },
    {
      "orderIndex": 7,
      "startTime": 21.66,
      "endTime": 24.26,
      "text": "That was a terrible answer.",
      "translationVi": "Đó là một câu trả lời tồi tệ.",
      "ipaUs": "/ðæt wʌz ə ˈterəbl ˈænsər/",
      "properNouns": [],
      "keywords": [
        "terrible answer"
      ],
      "explanationAi": "Tính từ 'terrible' thể hiện sự đánh giá tiêu cực dứt khoát của chuyên gia tuyển dụng đối với câu trả lời thiếu chiều sâu.",
      "tokenCount": 5,
      "wordTimings": [
        {
          "word": "That",
          "start": 21.66,
          "end": 22.72
        },
        {
          "word": "was",
          "start": 22.72,
          "end": 22.92
        },
        {
          "word": "a",
          "start": 22.92,
          "end": 23.04
        },
        {
          "word": "terrible",
          "start": 23.04,
          "end": 23.64
        },
        {
          "word": "answer.",
          "start": 23.64,
          "end": 24.26
        }
      ]
    },
    {
      "orderIndex": 8,
      "startTime": 24.38,
      "endTime": 25.74,
      "text": "You will not get hired.",
      "translationVi": "Bạn sẽ không được tuyển dụng đâu.",
      "ipaUs": "/juː wɪl nɑːt ɡet ˈhaɪərd/",
      "properNouns": [],
      "keywords": [
        "get hired"
      ],
      "explanationAi": "Cụm động từ 'get hired' mang nghĩa được công ty nhận vào làm việc; ở đây nhấn mạnh hậu quả của việc không chuẩn bị kỹ lưỡng.",
      "tokenCount": 5,
      "wordTimings": [
        {
          "word": "You",
          "start": 24.38,
          "end": 24.48
        },
        {
          "word": "will",
          "start": 24.48,
          "end": 24.6
        },
        {
          "word": "not",
          "start": 24.6,
          "end": 24.88
        },
        {
          "word": "get",
          "start": 24.88,
          "end": 25.12
        },
        {
          "word": "hired.",
          "start": 25.12,
          "end": 25.74
        }
      ]
    },
    {
      "orderIndex": 9,
      "startTime": 25.86,
      "endTime": 30.66,
      "text": "When answering 'Tell me about yourself', I recommend you talk about the skills you have,",
      "translationVi": "Khi trả lời 'Hãy giới thiệu về bản thân', tôi khuyên bạn nên nói về những kỹ năng bạn sở hữu,",
      "ipaUs": "/wen ˈænsərɪŋ tel miː əˈbaʊt jʊərˈself aɪ ˌrekəˈmend juː tɔːk əˈbaʊt ðə skɪlz juː hæv/",
      "properNouns": [],
      "keywords": [
        "when answering",
        "recommend",
        "skills you have"
      ],
      "explanationAi": "Cấu trúc lời khuyên 'I recommend you talk about...' hướng dẫn ứng viên tập trung trực tiếp vào năng lực chuyên môn cốt lõi thay vì đời tư.",
      "tokenCount": 15,
      "wordTimings": [
        {
          "word": "When",
          "start": 25.86,
          "end": 26
        },
        {
          "word": "answering",
          "start": 26,
          "end": 26.48
        },
        {
          "word": "'Tell",
          "start": 26.48,
          "end": 26.72
        },
        {
          "word": "me",
          "start": 26.72,
          "end": 26.84
        },
        {
          "word": "about",
          "start": 26.84,
          "end": 27.12
        },
        {
          "word": "yourself',",
          "start": 27.12,
          "end": 27.8
        },
        {
          "word": "I",
          "start": 27.8,
          "end": 27.92
        },
        {
          "word": "recommend",
          "start": 27.92,
          "end": 28.36
        },
        {
          "word": "you",
          "start": 28.36,
          "end": 28.52
        },
        {
          "word": "talk",
          "start": 28.52,
          "end": 28.8
        },
        {
          "word": "about",
          "start": 28.8,
          "end": 29.44
        },
        {
          "word": "the",
          "start": 29.44,
          "end": 29.56
        },
        {
          "word": "skills",
          "start": 29.56,
          "end": 30.08
        },
        {
          "word": "you",
          "start": 30.08,
          "end": 30.2
        },
        {
          "word": "have,",
          "start": 30.2,
          "end": 30.66
        }
      ]
    },
    {
      "orderIndex": 10,
      "startTime": 30.78,
      "endTime": 34.94,
      "text": "the experience you can bring to the role, any achievements you have attained,",
      "translationVi": "kinh nghiệm bạn có thể đem lại cho vị trí này, bất kỳ thành tựu nào bạn đã đạt được,",
      "ipaUs": "/ði ɪkˈspɪriəns juː kæn brɪŋ tuː ðə roʊl ˈeni əˈtʃiːvmənts juː hæv əˈteɪnd/",
      "properNouns": [],
      "keywords": [
        "bring to the role",
        "achievements",
        "attained"
      ],
      "explanationAi": "'Bring to the role' nhấn mạnh giá trị đóng góp cho doanh nghiệp; động từ 'attained' (gặt hái, đạt được) thể hiện kết quả công việc cụ thể đã được chứng thực.",
      "tokenCount": 13,
      "wordTimings": [
        {
          "word": "the",
          "start": 30.78,
          "end": 30.88
        },
        {
          "word": "experience",
          "start": 30.88,
          "end": 31.8
        },
        {
          "word": "you",
          "start": 31.8,
          "end": 31.92
        },
        {
          "word": "can",
          "start": 31.92,
          "end": 32.04
        },
        {
          "word": "bring",
          "start": 32.04,
          "end": 32.28
        },
        {
          "word": "to",
          "start": 32.28,
          "end": 32.4
        },
        {
          "word": "the",
          "start": 32.4,
          "end": 32.52
        },
        {
          "word": "role,",
          "start": 32.52,
          "end": 33.16
        },
        {
          "word": "any",
          "start": 33.16,
          "end": 33.44
        },
        {
          "word": "achievements",
          "start": 33.44,
          "end": 34.16
        },
        {
          "word": "you",
          "start": 34.16,
          "end": 34.28
        },
        {
          "word": "have",
          "start": 34.28,
          "end": 34.48
        },
        {
          "word": "attained,",
          "start": 34.48,
          "end": 34.94
        }
      ]
    },
    {
      "orderIndex": 11,
      "startTime": 35.06,
      "endTime": 40.06,
      "text": "and the type of person you are or what you will do in the role to add value.",
      "translationVi": "và mẫu người của bạn hoặc những điều bạn sẽ làm ở vị trí đó để tạo thêm giá trị.",
      "ipaUs": "/ænd ðə taɪp əv ˈpɜːrsən juː ɑːr ɔːr wʌt juː wɪl duː ɪn ðə roʊl tuː æd ˈvæljuː/",
      "properNouns": [],
      "keywords": [
        "type of person",
        "add value"
      ],
      "explanationAi": "Thuật ngữ kinh doanh 'add value' (gia tăng giá trị) là yếu tố quyết định hàng đầu mà mọi nhà tuyển dụng tìm kiếm ở ứng viên tiềm năng.",
      "tokenCount": 18,
      "wordTimings": [
        {
          "word": "and",
          "start": 35.06,
          "end": 35.6
        },
        {
          "word": "the",
          "start": 35.6,
          "end": 35.76
        },
        {
          "word": "type",
          "start": 35.76,
          "end": 36.08
        },
        {
          "word": "of",
          "start": 36.08,
          "end": 36.2
        },
        {
          "word": "person",
          "start": 36.2,
          "end": 36.64
        },
        {
          "word": "you",
          "start": 36.64,
          "end": 36.92
        },
        {
          "word": "are",
          "start": 36.92,
          "end": 37.4
        },
        {
          "word": "or",
          "start": 37.4,
          "end": 37.52
        },
        {
          "word": "what",
          "start": 37.52,
          "end": 37.76
        },
        {
          "word": "you",
          "start": 37.76,
          "end": 37.92
        },
        {
          "word": "will",
          "start": 37.92,
          "end": 38.08
        },
        {
          "word": "do",
          "start": 38.08,
          "end": 38.32
        },
        {
          "word": "in",
          "start": 38.32,
          "end": 38.48
        },
        {
          "word": "the",
          "start": 38.48,
          "end": 38.56
        },
        {
          "word": "role",
          "start": 38.56,
          "end": 39.08
        },
        {
          "word": "to",
          "start": 39.08,
          "end": 39.36
        },
        {
          "word": "add",
          "start": 39.36,
          "end": 39.64
        },
        {
          "word": "value.",
          "start": 39.64,
          "end": 40.06
        }
      ]
    },
    {
      "orderIndex": 12,
      "startTime": 40.18,
      "endTime": 44.58,
      "text": "Here is the best answer you can give in any job interview:",
      "translationVi": "Đây là câu trả lời tốt nhất mà bạn có thể đưa ra trong bất kỳ cuộc phỏng vấn nào:",
      "ipaUs": "/hɪr ɪz ðə best ˈænsər juː kæn ɡɪv ɪn ˈeni dʒɑːb ˈɪntərvjuː/",
      "properNouns": [],
      "keywords": [
        "best answer",
        "give in any interview"
      ],
      "explanationAi": "Lời dẫn dắt mang tính khẳng định cao, chuyển sang bài nói mẫu hoàn hảo áp dụng được cho mọi ngành nghề.",
      "tokenCount": 12,
      "wordTimings": [
        {
          "word": "Here",
          "start": 40.18,
          "end": 40.4
        },
        {
          "word": "is",
          "start": 40.4,
          "end": 40.88
        },
        {
          "word": "the",
          "start": 40.88,
          "end": 40.96
        },
        {
          "word": "best",
          "start": 40.96,
          "end": 41.36
        },
        {
          "word": "answer",
          "start": 41.36,
          "end": 41.88
        },
        {
          "word": "you",
          "start": 41.88,
          "end": 42.04
        },
        {
          "word": "can",
          "start": 42.04,
          "end": 42.24
        },
        {
          "word": "give",
          "start": 42.24,
          "end": 42.72
        },
        {
          "word": "in",
          "start": 42.72,
          "end": 43
        },
        {
          "word": "any",
          "start": 43,
          "end": 43.24
        },
        {
          "word": "job",
          "start": 43.24,
          "end": 43.6
        },
        {
          "word": "interview:",
          "start": 43.6,
          "end": 44.58
        }
      ]
    },
    {
      "orderIndex": 13,
      "startTime": 44.7,
      "endTime": 47.34,
      "text": "'Please, tell me about yourself.'",
      "translationVi": "'Xin mời bạn giới thiệu về bản thân.'",
      "ipaUs": "/pliːz tel miː əˈbaʊt jʊərˈself/",
      "properNouns": [],
      "keywords": [
        "please tell me about yourself"
      ],
      "explanationAi": "Lời mời lịch sự từ người phỏng vấn làm bối cảnh để ứng viên bắt đầu phần trình bày chuẩn mực.",
      "tokenCount": 5,
      "wordTimings": [
        {
          "word": "'Please,",
          "start": 44.7,
          "end": 45.48
        },
        {
          "word": "tell",
          "start": 45.48,
          "end": 45.72
        },
        {
          "word": "me",
          "start": 45.72,
          "end": 45.84
        },
        {
          "word": "about",
          "start": 45.84,
          "end": 46.16
        },
        {
          "word": "yourself.'",
          "start": 46.16,
          "end": 47.34
        }
      ]
    },
    {
      "orderIndex": 14,
      "startTime": 47.46,
      "endTime": 50.46,
      "text": "Thank you very much for giving me this opportunity.",
      "translationVi": "Cảm ơn quý vị rất nhiều vì đã trao cho tôi cơ hội này.",
      "ipaUs": "/θæŋk juː ˈveri mʌtʃ fɔːr ˈɡɪvɪŋ miː ðɪs ˌɑːpərˈtuːnəti/",
      "properNouns": [],
      "keywords": [
        "thank you very much",
        "giving me this opportunity"
      ],
      "explanationAi": "Mở đầu bằng lời cảm ơn chân thành và lịch thiệp giúp thể hiện thái độ tôn trọng, chuyên nghiệp và bình tĩnh tự tin.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "Thank",
          "start": 47.46,
          "end": 47.72
        },
        {
          "word": "you",
          "start": 47.72,
          "end": 47.8
        },
        {
          "word": "very",
          "start": 47.8,
          "end": 48.04
        },
        {
          "word": "much",
          "start": 48.04,
          "end": 48.28
        },
        {
          "word": "for",
          "start": 48.28,
          "end": 48.48
        },
        {
          "word": "giving",
          "start": 48.48,
          "end": 48.76
        },
        {
          "word": "me",
          "start": 48.76,
          "end": 49.08
        },
        {
          "word": "this",
          "start": 49.08,
          "end": 49.4
        },
        {
          "word": "opportunity.",
          "start": 49.4,
          "end": 50.46
        }
      ]
    },
    {
      "orderIndex": 15,
      "startTime": 50.58,
      "endTime": 54.62,
      "text": "I am a disciplined, responsive, and supportive team player",
      "translationVi": "Tôi là một thành viên đội nhóm có kỷ luật, nhạy bén và luôn hết lòng hỗ trợ đồng nghiệp",
      "ipaUs": "/aɪ æm ə ˈdɪsəplɪnd rɪˈspɑːnsɪv ænd səˈpɔːrtɪv tiːm ˈpleɪər/",
      "properNouns": [],
      "keywords": [
        "disciplined",
        "responsive",
        "supportive",
        "team player"
      ],
      "explanationAi": "Bộ ba phẩm chất giá trị cao: 'disciplined' (tính kỷ luật cao), 'responsive' (nhanh nhạy, phản hồi mau lẹ), 'supportive' (luôn sẵn sàng giúp đỡ cộng sự).",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "I",
          "start": 50.58,
          "end": 50.64
        },
        {
          "word": "am",
          "start": 50.64,
          "end": 50.96
        },
        {
          "word": "a",
          "start": 50.96,
          "end": 51.04
        },
        {
          "word": "disciplined,",
          "start": 51.04,
          "end": 52.08
        },
        {
          "word": "responsive,",
          "start": 52.08,
          "end": 52.96
        },
        {
          "word": "and",
          "start": 52.96,
          "end": 53.16
        },
        {
          "word": "supportive",
          "start": 53.16,
          "end": 53.76
        },
        {
          "word": "team",
          "start": 53.76,
          "end": 54
        },
        {
          "word": "player",
          "start": 54,
          "end": 54.62
        }
      ]
    },
    {
      "orderIndex": 16,
      "startTime": 54.74,
      "endTime": 58.22,
      "text": "with the skills and knowledge to match the job description.",
      "translationVi": "với đầy đủ các kỹ năng và kiến thức đáp ứng sát sao bảng mô tả công việc.",
      "ipaUs": "/wɪð ðə skɪlz ænd ˈnɑːlɪdʒ tuː mætʃ ðə dʒɑːb dɪˈskrɪpʃən/",
      "properNouns": [],
      "keywords": [
        "skills and knowledge",
        "match",
        "job description"
      ],
      "explanationAi": "'Match the job description' (ăn khớp với bảng mô tả công việc) chứng tỏ ứng viên đã nghiên cứu kỹ vị trí ứng tuyển và có mục tiêu rõ ràng.",
      "tokenCount": 10,
      "wordTimings": [
        {
          "word": "with",
          "start": 54.74,
          "end": 55.12
        },
        {
          "word": "the",
          "start": 55.12,
          "end": 55.24
        },
        {
          "word": "skills",
          "start": 55.24,
          "end": 55.72
        },
        {
          "word": "and",
          "start": 55.72,
          "end": 55.84
        },
        {
          "word": "knowledge",
          "start": 55.84,
          "end": 56.24
        },
        {
          "word": "to",
          "start": 56.24,
          "end": 56.44
        },
        {
          "word": "match",
          "start": 56.44,
          "end": 56.84
        },
        {
          "word": "the",
          "start": 56.84,
          "end": 56.96
        },
        {
          "word": "job",
          "start": 56.96,
          "end": 57.24
        },
        {
          "word": "description.",
          "start": 57.24,
          "end": 58.22
        }
      ]
    },
    {
      "orderIndex": 17,
      "startTime": 58.34,
      "endTime": 62.98,
      "text": "In addition to having the qualifications needed to excel in this role,",
      "translationVi": "Bên cạnh việc có bằng cấp chuyên môn cần thiết để hoàn thành xuất sắc vị trí này,",
      "ipaUs": "/ɪn əˈdɪʃən tuː ˈhævɪŋ ðə ˌkwɑːlɪfɪˈkeɪʃənz ˈniːdɪd tuː ɪkˈsel ɪn ðɪs roʊl/",
      "properNouns": [],
      "keywords": [
        "in addition to",
        "qualifications",
        "excel in this role"
      ],
      "explanationAi": "Cụm nối trang trọng 'In addition to having...' tạo đòn bẩy để ứng viên chuyển từ bằng cấp lý thuyết sang kinh nghiệm thực chiến.",
      "tokenCount": 12,
      "wordTimings": [
        {
          "word": "In",
          "start": 58.34,
          "end": 58.44
        },
        {
          "word": "addition",
          "start": 58.44,
          "end": 58.92
        },
        {
          "word": "to",
          "start": 58.92,
          "end": 59.12
        },
        {
          "word": "having",
          "start": 59.12,
          "end": 59.44
        },
        {
          "word": "the",
          "start": 59.44,
          "end": 59.56
        },
        {
          "word": "qualifications",
          "start": 59.56,
          "end": 60.52
        },
        {
          "word": "needed",
          "start": 60.52,
          "end": 61.24
        },
        {
          "word": "to",
          "start": 61.24,
          "end": 61.36
        },
        {
          "word": "excel",
          "start": 61.36,
          "end": 61.92
        },
        {
          "word": "in",
          "start": 61.92,
          "end": 62.08
        },
        {
          "word": "this",
          "start": 62.08,
          "end": 62.32
        },
        {
          "word": "role,",
          "start": 62.32,
          "end": 62.98
        }
      ]
    },
    {
      "orderIndex": 18,
      "startTime": 63.1,
      "endTime": 69.5,
      "text": "I have experience collaborating on teams, problem-solving, and delivering excellent customer service.",
      "translationVi": "tôi có kinh nghiệm phối hợp làm việc nhóm, giải quyết vấn đề và mang lại dịch vụ khách hàng xuất sắc.",
      "ipaUs": "/aɪ hæv ɪkˈspɪriəns kəˈlæbəreɪtɪŋ ɑːn tiːmz ˈprɑːbləm ˈsɑːlvɪŋ ænd dɪˈlɪvərɪŋ ˈeksələnt ˈkʌstəmər ˈsɜːrvɪs/",
      "properNouns": [],
      "keywords": [
        "collaborating on teams",
        "problem-solving",
        "customer service"
      ],
      "explanationAi": "Ba kỹ năng chuyển đổi (transferable skills) đắt giá nhất trong mọi tổ chức: cộng tác nhóm, tư duy xử lý sự cố và thái độ phụng sự khách hàng.",
      "tokenCount": 12,
      "wordTimings": [
        {
          "word": "I",
          "start": 63.1,
          "end": 63.16
        },
        {
          "word": "have",
          "start": 63.16,
          "end": 63.36
        },
        {
          "word": "experience",
          "start": 63.36,
          "end": 64.24
        },
        {
          "word": "collaborating",
          "start": 64.24,
          "end": 65.04
        },
        {
          "word": "on",
          "start": 65.04,
          "end": 65.24
        },
        {
          "word": "teams,",
          "start": 65.24,
          "end": 65.96
        },
        {
          "word": "problem-solving,",
          "start": 65.96,
          "end": 67.08
        },
        {
          "word": "and",
          "start": 67.08,
          "end": 67.24
        },
        {
          "word": "delivering",
          "start": 67.24,
          "end": 67.84
        },
        {
          "word": "excellent",
          "start": 67.84,
          "end": 68.4
        },
        {
          "word": "customer",
          "start": 68.4,
          "end": 68.8
        },
        {
          "word": "service.",
          "start": 68.8,
          "end": 69.5
        }
      ]
    },
    {
      "orderIndex": 19,
      "startTime": 69.62,
      "endTime": 76.1,
      "text": "If you hire me, I will demonstrate a strong work ethic, be a positive role model for your company,",
      "translationVi": "Nếu quý vị tuyển dụng tôi, tôi sẽ thể hiện đạo đức làm việc vững vàng, trở thành một tấm gương tích cực cho công ty,",
      "ipaUs": "/ɪf juː ˈhaɪər miː aɪ wɪl ˈdemənstreɪt ə strɔːŋ wɜːrk ˈeθɪk biː ə ˈpɑːzətɪv roʊl ˈmɑːdl fɔːr jʊər ˈkʌmpəni/",
      "properNouns": [],
      "keywords": [
        "demonstrate",
        "strong work ethic",
        "positive role model"
      ],
      "explanationAi": "'Work ethic' (đạo đức nghề nghiệp) và 'positive role model' (tấm gương tích cực) tạo lập niềm tin về sự trung thành, tận tụy và sức ảnh hưởng tốt tới văn hóa doanh nghiệp.",
      "tokenCount": 19,
      "wordTimings": [
        {
          "word": "If",
          "start": 69.62,
          "end": 69.76
        },
        {
          "word": "you",
          "start": 69.76,
          "end": 69.88
        },
        {
          "word": "hire",
          "start": 69.88,
          "end": 70.2
        },
        {
          "word": "me,",
          "start": 70.2,
          "end": 70.76
        },
        {
          "word": "I",
          "start": 70.76,
          "end": 70.92
        },
        {
          "word": "will",
          "start": 70.92,
          "end": 71.08
        },
        {
          "word": "demonstrate",
          "start": 71.08,
          "end": 71.88
        },
        {
          "word": "a",
          "start": 71.88,
          "end": 71.96
        },
        {
          "word": "strong",
          "start": 71.96,
          "end": 72.44
        },
        {
          "word": "work",
          "start": 72.44,
          "end": 72.8
        },
        {
          "word": "ethic,",
          "start": 72.8,
          "end": 73.48
        },
        {
          "word": "be",
          "start": 73.48,
          "end": 73.72
        },
        {
          "word": "a",
          "start": 73.72,
          "end": 73.84
        },
        {
          "word": "positive",
          "start": 73.84,
          "end": 74.44
        },
        {
          "word": "role",
          "start": 74.44,
          "end": 74.68
        },
        {
          "word": "model",
          "start": 74.68,
          "end": 75
        },
        {
          "word": "for",
          "start": 75,
          "end": 75.24
        },
        {
          "word": "your",
          "start": 75.24,
          "end": 75.44
        },
        {
          "word": "company,",
          "start": 75.44,
          "end": 76.1
        }
      ]
    },
    {
      "orderIndex": 20,
      "startTime": 76.22,
      "endTime": 83.96,
      "text": "and take ownership of my professional development to ensure you always receive a strong return on my salary.",
      "translationVi": "và chủ động chịu trách nhiệm về sự phát triển chuyên môn của mình để đảm bảo công ty luôn nhận lại giá trị sinh lời vượt trội từ mức lương chi trả cho tôi.",
      "ipaUs": "/ænd teɪk ˈoʊnərʃɪp əv maɪ prəˈfeʃənl dɪˈveləpmənt tuː ɪnˈʃʊr juː ˈɔːlweɪz rɪˈsiːv ə strɔːŋ rɪˈtɜːrn ɑːn maɪ ˈsæləri/",
      "properNouns": [],
      "keywords": [
        "take ownership",
        "professional development",
        "return on salary"
      ],
      "explanationAi": "Cụm 'take ownership' (chủ động nhận trách nhiệm) kết hợp khái niệm kinh tế 'return on salary' (lợi tức đầu tư trên quỹ lương) là đòn chốt hạ ngoạn mục, cho thấy tư duy đôi bên cùng có lợi (win-win).",
      "tokenCount": 18,
      "wordTimings": [
        {
          "word": "and",
          "start": 76.22,
          "end": 76.36
        },
        {
          "word": "take",
          "start": 76.36,
          "end": 76.64
        },
        {
          "word": "ownership",
          "start": 76.64,
          "end": 77.32
        },
        {
          "word": "of",
          "start": 77.32,
          "end": 77.44
        },
        {
          "word": "my",
          "start": 77.44,
          "end": 77.64
        },
        {
          "word": "professional",
          "start": 77.64,
          "end": 78.32
        },
        {
          "word": "development",
          "start": 78.32,
          "end": 79.12
        },
        {
          "word": "to",
          "start": 79.12,
          "end": 79.24
        },
        {
          "word": "ensure",
          "start": 79.24,
          "end": 79.72
        },
        {
          "word": "you",
          "start": 79.72,
          "end": 79.96
        },
        {
          "word": "always",
          "start": 79.96,
          "end": 80.44
        },
        {
          "word": "receive",
          "start": 80.44,
          "end": 81.24
        },
        {
          "word": "a",
          "start": 81.24,
          "end": 81.36
        },
        {
          "word": "strong",
          "start": 81.36,
          "end": 81.84
        },
        {
          "word": "return",
          "start": 81.84,
          "end": 82.52
        },
        {
          "word": "on",
          "start": 82.52,
          "end": 82.68
        },
        {
          "word": "my",
          "start": 82.68,
          "end": 82.92
        },
        {
          "word": "salary.",
          "start": 82.92,
          "end": 83.96
        }
      ]
    },
    {
      "orderIndex": 21,
      "startTime": 84.36,
      "endTime": 88.95,
      "text": "Please, don't forget to give this reel a like and share it with your friends.",
      "translationVi": "Xin vui lòng đừng quên thích video ngắn này và chia sẻ nó với bạn bè của bạn.",
      "ipaUs": "/pliːz doʊnt fərˈɡɛt tuː ɡɪv ðɪs riːl ə laɪk ænd ʃɛr ɪt wɪð jʊər frɛndz/",
      "properNouns": [],
      "keywords": [
        "don't forget",
        "reel",
        "share"
      ],
      "explanationAi": "Cấu trúc 'forget to do something' dùng để nhắc nhở ai đó đừng quên làm việc gì. Từ 'reel' ở đây chỉ các video ngắn trên mạng xã hội.",
      "tokenCount": 15,
      "wordTimings": [
        {
          "word": "Please,",
          "start": 84.36,
          "end": 84.88
        },
        {
          "word": "don't",
          "start": 84.88,
          "end": 85.168
        },
        {
          "word": "forget",
          "start": 85.168,
          "end": 85.601
        },
        {
          "word": "to",
          "start": 85.601,
          "end": 85.746
        },
        {
          "word": "give",
          "start": 85.746,
          "end": 86.034
        },
        {
          "word": "this",
          "start": 86.034,
          "end": 86.323
        },
        {
          "word": "reel",
          "start": 86.323,
          "end": 86.612
        },
        {
          "word": "a",
          "start": 86.612,
          "end": 86.698
        },
        {
          "word": "like",
          "start": 86.698,
          "end": 86.987
        },
        {
          "word": "and",
          "start": 86.987,
          "end": 87.203
        },
        {
          "word": "share",
          "start": 87.203,
          "end": 87.564
        },
        {
          "word": "it",
          "start": 87.564,
          "end": 87.709
        },
        {
          "word": "with",
          "start": 87.709,
          "end": 87.997
        },
        {
          "word": "your",
          "start": 87.997,
          "end": 88.286
        },
        {
          "word": "friends.",
          "start": 88.286,
          "end": 88.95
        }
      ]
    },
    {
      "orderIndex": 22,
      "startTime": 89.04,
      "endTime": 91.55,
      "text": "If you would like me to write tailored",
      "translationVi": "Nếu bạn muốn tôi viết các câu trả lời được thiết kế riêng",
      "ipaUs": "/ɪf juː wʊd laɪk miː tuː raɪt ˈteɪlərd/",
      "properNouns": [],
      "keywords": [
        "would like",
        "tailored"
      ],
      "explanationAi": "Cụm 'would like someone to do something' là cách lịch sự để diễn đạt mong muốn. Tính từ 'tailored' mang nghĩa được may đo, thiết kế riêng cho phù hợp với từng đối tượng.",
      "tokenCount": 8,
      "wordTimings": [
        {
          "word": "If",
          "start": 89.04,
          "end": 89.202
        },
        {
          "word": "you",
          "start": 89.202,
          "end": 89.445
        },
        {
          "word": "would",
          "start": 89.445,
          "end": 89.85
        },
        {
          "word": "like",
          "start": 89.85,
          "end": 90.174
        },
        {
          "word": "me",
          "start": 90.174,
          "end": 90.335
        },
        {
          "word": "to",
          "start": 90.335,
          "end": 90.497
        },
        {
          "word": "write",
          "start": 90.497,
          "end": 90.902
        },
        {
          "word": "tailored",
          "start": 90.902,
          "end": 91.55
        }
      ]
    },
    {
      "orderIndex": 23,
      "startTime": 91.64,
      "endTime": 95.79,
      "text": "answers for you to the questions you will have to answer at your job",
      "translationVi": "dành cho bạn đối với những câu hỏi mà bạn sẽ phải trả lời tại buổi",
      "ipaUs": "/ˈænsərz fɔːr juː tuː ðə ˈkwɛstʃənz juː wɪl hæv tuː ˈænsər æt jʊər dʒɑːb/",
      "properNouns": [],
      "keywords": [
        "answers",
        "have to"
      ],
      "explanationAi": "Cấu trúc 'have to' diễn tả sự bắt buộc phải làm gì đó, rất hay dùng khi nói về các tình huống phỏng vấn công việc.",
      "tokenCount": 14,
      "wordTimings": [
        {
          "word": "answers",
          "start": 91.64,
          "end": 92.168
        },
        {
          "word": "for",
          "start": 92.168,
          "end": 92.395
        },
        {
          "word": "you",
          "start": 92.395,
          "end": 92.621
        },
        {
          "word": "to",
          "start": 92.621,
          "end": 92.772
        },
        {
          "word": "the",
          "start": 92.772,
          "end": 92.998
        },
        {
          "word": "questions",
          "start": 92.998,
          "end": 93.677
        },
        {
          "word": "you",
          "start": 93.677,
          "end": 93.904
        },
        {
          "word": "will",
          "start": 93.904,
          "end": 94.205
        },
        {
          "word": "have",
          "start": 94.205,
          "end": 94.507
        },
        {
          "word": "to",
          "start": 94.507,
          "end": 94.658
        },
        {
          "word": "answer",
          "start": 94.658,
          "end": 95.111
        },
        {
          "word": "at",
          "start": 95.111,
          "end": 95.262
        },
        {
          "word": "your",
          "start": 95.262,
          "end": 95.564
        },
        {
          "word": "job",
          "start": 95.564,
          "end": 95.79
        }
      ]
    },
    {
      "orderIndex": 24,
      "startTime": 95.88,
      "endTime": 98.55,
      "text": "interview, check out the link in my bio.",
      "translationVi": "phỏng vấn của bạn, hãy xem đường dẫn ở phần tiểu sử của tôi.",
      "ipaUs": "/ˈɪntərvjuː tʃɛk aʊt ðə lɪŋk ɪn maɪ ˈbaɪoʊ/",
      "properNouns": [],
      "keywords": [
        "interview",
        "check out",
        "bio"
      ],
      "explanationAi": "Cụm động từ 'check out' có nghĩa là xem qua hoặc kiểm tra. Từ 'bio' là viết tắt của biography, chỉ phần tiểu sử cá nhân trên các nền tảng mạng xã hội.",
      "tokenCount": 8,
      "wordTimings": [
        {
          "word": "interview,",
          "start": 95.88,
          "end": 96.672
        },
        {
          "word": "check",
          "start": 96.672,
          "end": 97.06
        },
        {
          "word": "out",
          "start": 97.06,
          "end": 97.293
        },
        {
          "word": "the",
          "start": 97.293,
          "end": 97.525
        },
        {
          "word": "link",
          "start": 97.525,
          "end": 97.836
        },
        {
          "word": "in",
          "start": 97.836,
          "end": 97.991
        },
        {
          "word": "my",
          "start": 97.991,
          "end": 98.146
        },
        {
          "word": "bio.",
          "start": 98.146,
          "end": 98.55
        }
      ]
    },
    {
      "orderIndex": 25,
      "startTime": 98.64,
      "endTime": 99.95,
      "text": "Thank you for watching.",
      "translationVi": "Cảm ơn các bạn đã theo dõi.",
      "ipaUs": "/θæŋk juː fɔːr ˈwɑːtʃɪŋ/",
      "properNouns": [],
      "keywords": [
        "Thank you",
        "watching"
      ],
      "explanationAi": "Đây là câu chào kết quen thuộc, trong đó giới từ 'for' đi kèm với danh động từ (V-ing) để chỉ lý do cảm ơn.",
      "tokenCount": 4,
      "wordTimings": [
        {
          "word": "Thank",
          "start": 98.64,
          "end": 98.949
        },
        {
          "word": "you",
          "start": 98.949,
          "end": 99.134
        },
        {
          "word": "for",
          "start": 99.134,
          "end": 99.32
        },
        {
          "word": "watching.",
          "start": 99.32,
          "end": 99.95
        }
      ]
    }
  ],
};
