import { MockVideoLesson, VideoQuizData } from "../types";

/**
 * Bilingual Contextual Reading Comprehension Quiz for Steve Jobs' Stanford Address
 * 8 in-depth analytical questions covering biographical storytelling, rhetorical style, adoption background, and life lessons.
 */
export const QUIZ_STEVE_JOBS: VideoQuizData = {
  lessonId: "0678a126-f94d-4930-81ce-ebe1e6731e7e",
  lessonTitle: "Steve Jobs: How to Live Before You Die (Stanford Commencement Address)",
  totalQuestions: 8,
  xpReward: 40,
  questions: [
    {
      id: "q_steve_jobs_1",
      question: "What humorous confession does Steve Jobs make in the opening of his address regarding college graduation?",
      questionEn: "What humorous confession does Steve Jobs make in the opening of his address regarding college graduation?",
      questionVi: "Steve Jobs đã đưa ra lời thú nhận hóm hỉnh nào ở phần mở đầu bài phát biểu liên quan đến việc tốt nghiệp đại học?",
      options: [
        "He confesses that he never graduated from college, and this commencement is the closest he has ever gotten to one.",
        "He admits that he attended five different Ivy League universities without receiving a degree.",
        "He jokes that he was awarded an honorary doctorate in calligraphy from Stanford.",
        "He claims that college diplomas are completely worthless in the modern computer industry.",
      ],
      optionsEn: [
        "He confesses that he never graduated from college, and this commencement is the closest he has ever gotten to one.",
        "He admits that he attended five different Ivy League universities without receiving a degree.",
        "He jokes that he was awarded an honorary doctorate in calligraphy from Stanford.",
        "He claims that college diplomas are completely worthless in the modern computer industry.",
      ],
      optionsVi: [
        "Ông thú nhận rằng mình chưa từng tốt nghiệp đại học, và buổi lễ này là lần ông đến gần nhất với một lễ tốt nghiệp.",
        "Ông thừa nhận rằng mình đã theo học tại năm trường đại học Ivy League khác nhau mà không nhận được bằng.",
        "Ông nói đùa rằng mình vừa được trao bằng tiến sĩ danh dự ngành nghệ thuật chữ đẹp từ Stanford.",
        "Ông tuyên bố rằng bằng đại học hoàn toàn vô giá trị trong ngành công nghiệp máy tính hiện đại.",
      ],
      correctAnswer: 0,
      explanation: 'In Segment 2, Steve Jobs states: "Truth be told, I never graduated from college, and this is the closest I\'ve ever gotten to a college graduation."',
      explanationEn: 'In Segment 2, Steve Jobs states: "Truth be told, I never graduated from college, and this is the closest I\'ve ever gotten to a college graduation."',
      explanationVi: 'Trong câu 2, Steve Jobs chia sẻ: "Thành thật mà nói, tôi chưa từng tốt nghiệp đại học, và đây là lần tôi đến gần nhất với một buổi lễ tốt nghiệp đại học."',
      referenceSegmentIndex: 3,
      targetedConcept: "Thú nhận mở đầu & Phong cách diễn thuyết (Opening Confession & Rhetorical Style)",
      targetedConceptEn: "Opening Confession & Rhetorical Style",
      targetedConceptVi: "Thú nhận mở đầu & Phong cách diễn thuyết",
    },
    {
      id: "q_steve_jobs_2",
      question: "How does Steve Jobs structure his speech, and what is the central theme of his very first story?",
      questionEn: "How does Steve Jobs structure his speech, and what is the central theme of his very first story?",
      questionVi: "Steve Jobs cấu trúc bài diễn thuyết của mình như thế nào, và chủ đề cốt lõi của câu chuyện đầu tiên là gì?",
      options: [
        "Ten business leadership rules for corporate executives.",
        "Three simple stories from his life, with the first story focusing on connecting the dots.",
        "Five technological forecasts about personal computers and smartphones.",
        "A historical biography analyzing Apple's stock market growth since 1976.",
      ],
      optionsEn: [
        "Ten business leadership rules for corporate executives.",
        "Three simple stories from his life, with the first story focusing on connecting the dots.",
        "Five technological forecasts about personal computers and smartphones.",
        "A historical biography analyzing Apple's stock market growth since 1976.",
      ],
      optionsVi: [
        "Mười quy tắc lãnh đạo kinh doanh dành cho các nhà điều hành tập đoàn.",
        "Ba câu chuyện giản dị từ cuộc đời ông, với câu chuyện đầu tiên tập trung vào việc kết nối các dấu mốc.",
        "Năm dự báo công nghệ về máy tính cá nhân và điện thoại thông minh.",
        "Một bản tiểu sử lịch sử phân tích sự tăng trưởng cổ phiếu của Apple từ năm 1976.",
      ],
      correctAnswer: 1,
      explanation: 'In Segments 3 & 4, Jobs explains: "Today I want to tell you three stories from my life. That\'s it. No big deal. Just three stories. The first story is about connecting the dots."',
      explanationEn: 'In Segments 3 & 4, Jobs explains: "Today I want to tell you three stories from my life. That\'s it. No big deal. Just three stories. The first story is about connecting the dots."',
      explanationVi: 'Trong câu 3 & 4, Jobs giải thích: "Hôm nay tôi muốn kể cho các bạn nghe ba câu chuyện từ cuộc đời tôi. Chỉ thế thôi. Không có gì to tát. Chỉ ba câu chuyện. Câu chuyện đầu tiên là về việc kết nối những dấu mốc."',
      referenceSegmentIndex: 2,
      targetedConcept: "Cấu trúc bài diễn thuyết & Triết lý 'Connecting the Dots' (Speech Structure & Connecting the Dots)",
      targetedConceptEn: "Speech Structure & Connecting the Dots",
      targetedConceptVi: "Cấu trúc bài diễn thuyết & Triết lý 'Connecting the Dots'",
    },
    {
      id: "q_steve_jobs_3",
      question: "How did Steve Jobs actually manage his attendance at Reed College before completely quitting?",
      questionEn: "How did Steve Jobs actually manage his attendance at Reed College before completely quitting?",
      questionVi: "Steve Jobs đã thực sự sắp xếp việc học tại trường Cao đẳng Reed như thế nào trước khi nghỉ hẳn?",
      options: [
        "He dropped out after 6 months but stayed around as an informal 'drop-in' taking classes of interest for another 18 months.",
        "He studied continuously for 4 consecutive years on a full academic scholarship.",
        "He was immediately expelled after the first semester for failing calculus examinations.",
        "He switched his major every single month until the dean asked him to leave.",
      ],
      optionsEn: [
        "He dropped out after 6 months but stayed around as an informal 'drop-in' taking classes of interest for another 18 months.",
        "He studied continuously for 4 consecutive years on a full academic scholarship.",
        "He was immediately expelled after the first semester for failing calculus examinations.",
        "He switched his major every single month until the dean asked him to leave.",
      ],
      optionsVi: [
        "Ông bỏ học chính thức sau 6 tháng nhưng vẫn ở lại như một sinh viên dự thính học các lớp yêu thích thêm 18 tháng.",
        "Ông học liên tục suốt 4 năm liền với học bổng học thuật toàn phần.",
        "Ông bị đuổi học ngay sau học kỳ đầu tiên vì thi trượt các bài kiểm tra giải tích.",
        "Ông đổi chuyên ngành mỗi tháng một lần cho đến khi hiệu trưởng yêu cầu ông rời đi.",
      ],
      correctAnswer: 0,
      explanation: 'In Segment 5, Jobs recounts: "I dropped out of Reed College after the first 6 months, but then stayed around as a drop-in for another 18 months or so before I really quit."',
      explanationEn: 'In Segment 5, Jobs recounts: "I dropped out of Reed College after the first 6 months, but then stayed around as a drop-in for another 18 months or so before I really quit."',
      explanationVi: 'Trong câu 5, Jobs kể lại: "Tôi đã bỏ học tại Cao đẳng Reed sau 6 tháng đầu tiên, nhưng sau đó vẫn ở lại dự thính thêm khoảng 18 tháng trước khi thực sự nghỉ hẳn."',
      referenceSegmentIndex: 5,
      targetedConcept: "Hành trình học tập: Drop-out vs Drop-in (Educational Path: Drop-out vs Drop-in)",
      targetedConceptEn: "Educational Path: Drop-out vs Drop-in",
      targetedConceptVi: "Hành trình học tập: Drop-out vs Drop-in",
    },
    {
      id: "q_steve_jobs_4",
      question: "Why did the original adoption plan arranged by Steve Jobs' biological mother fall through at the last minute?",
      questionEn: "Why did the original adoption plan arranged by Steve Jobs' biological mother fall through at the last minute?",
      questionVi: "Tại sao kế hoạch nhận nuôi ban đầu do mẹ ruột Steve Jobs sắp xếp lại bị đổ vỡ vào phút chót?",
      options: [
        "The lawyer and his wife suddenly decided at birth that they really wanted to adopt a baby girl instead.",
        "The lawyer lost his legal license and could no longer afford adoption fees.",
        "The biological mother changed her mind and decided to raise Steve herself in San Francisco.",
        "The hospital refused to release the infant due to missing birth certificate records.",
      ],
      optionsEn: [
        "The lawyer and his wife suddenly decided at birth that they really wanted to adopt a baby girl instead.",
        "The lawyer lost his legal license and could no longer afford adoption fees.",
        "The biological mother changed her mind and decided to raise Steve herself in San Francisco.",
        "The hospital refused to release the infant due to missing birth certificate records.",
      ],
      optionsVi: [
        "Vị luật sư và vợ ông đột ngột đổi ý ngay khi ông chào đời vì họ thực sự muốn nhận nuôi một bé gái.",
        "Vị luật sư bị tước giấy phép hành nghề và không còn đủ khả năng chi trả các khoản phí nhận con nuôi.",
        "Người mẹ ruột đổi ý và quyết định tự mình nuôi dưỡng Steve tại San Francisco.",
        "Bệnh viện từ chối cho xuất viện đứa trẻ vì thiếu hồ sơ giấy khai sinh.",
      ],
      correctAnswer: 0,
      explanation: 'In Segments 8 & 9, Jobs explains: "...everything was all set for me to be adopted at birth by a lawyer and his wife. Except that when I popped out, they decided at the last minute that they really wanted a girl."',
      explanationEn: 'In Segments 8 & 9, Jobs explains: "...everything was all set for me to be adopted at birth by a lawyer and his wife. Except that when I popped out, they decided at the last minute that they really wanted a girl."',
      explanationVi: 'Trong câu 8 & 9, Jobs giải thích: "...mọi thứ đã được chuẩn bị sẵn sàng để tôi được một luật sư và vợ ông nhận nuôi ngay khi chào đời. Ngoại trừ việc khi tôi chào đời, họ lại đổi ý vào phút chót vì thực sự muốn có một bé gái."',
      referenceSegmentIndex: 8,
      targetedConcept: "Biến cố nhận nuôi: Quyết định phút chót (Adoption Circumstances: Last-minute Change)",
      targetedConceptEn: "Adoption Circumstances: Last-minute Change",
      targetedConceptVi: "Biến cố nhận nuôi: Quyết định phút chót",
    },
    {
      id: "q_steve_jobs_5",
      question: "Why did Steve Jobs' biological mother initially refuse to sign the final adoption papers, and what made her relent?",
      questionEn: "Why did Steve Jobs' biological mother initially refuse to sign the final adoption papers, and what made her relent?",
      questionVi: "Tại sao mẹ ruột của Steve Jobs ban đầu từ chối ký giấy nhận con nuôi, và điều gì đã khiến bà mủi lòng?",
      options: [
        "Because the adoptive parents were wealthy bankers; she relented only when they promised to buy a farm.",
        "Because the adoptive parents were not college graduates; she only relented when they promised that Steve would go to college.",
        "Because the adoptive parents were planning to move overseas to London.",
        "Because she wanted financial compensation before transferring parental guardianship.",
      ],
      optionsEn: [
        "Because the adoptive parents were wealthy bankers; she relented only when they promised to buy a farm.",
        "Because the adoptive parents were not college graduates; she only relented when they promised that Steve would go to college.",
        "Because the adoptive parents were planning to move overseas to London.",
        "Because she wanted financial compensation before transferring parental guardianship.",
      ],
      optionsVi: [
        "Bởi vì cha mẹ nuôi là những chủ ngân hàng giàu có; bà chỉ đồng ý khi họ hứa sẽ mua một trang trại.",
        "Bởi vì cha mẹ nuôi chưa tốt nghiệp đại học; bà chỉ mủi lòng khi họ hứa danh dự rằng Steve sẽ được học đại học.",
        "Bởi vì cha mẹ nuôi dự định chuyển ra nước ngoài sinh sống tại London.",
        "Bởi vì bà muốn được bồi thường tài chính trước khi chuyển giao quyền giám hộ của cha mẹ.",
      ],
      correctAnswer: 1,
      explanation: 'In Segments 11 & 12: "My biological mother later found out that my mother had never graduated from college and that my father had never graduated from high school. She refused to sign the final adoption papers. She only relented a few months later when my parents promised that I would go to college."',
      explanationEn: 'In Segments 11 & 12: "My biological mother later found out that my mother had never graduated from college and that my father had never graduated from high school. She refused to sign the final adoption papers. She only relented a few months later when my parents promised that I would go to college."',
      explanationVi: 'Trong câu 11 & 12: "Mẹ ruột của tôi sau đó phát hiện ra rằng mẹ nuôi tôi chưa từng tốt nghiệp đại học và cha nuôi tôi thậm chí chưa từng tốt nghiệp trung học. Bà đã từ chối ký giấy tờ nhận nuôi cuối cùng. Bà chỉ mủi lòng vài tháng sau đó khi cha mẹ tôi hứa rằng tôi nhất định sẽ được đi học đại học."',
      referenceSegmentIndex: 11,
      targetedConcept: "Xung đột nhận nuôi & Lời hứa đại học: Relented (Adoption Conflict & College Promise)",
      targetedConceptEn: "Adoption Conflict & College Promise",
      targetedConceptVi: "Xung đột nhận nuôi & Lời hứa đại học: Relented",
    },
    {
      id: "q_steve_jobs_6",
      question: "What financial burden did Steve Jobs' college education place on his adoptive parents?",
      questionEn: "What financial burden did Steve Jobs' college education place on his adoptive parents?",
      questionVi: "Việc học đại học của Steve Jobs đã đặt gánh nặng tài chính như thế nào lên vai cha mẹ nuôi của ông?",
      options: [
        "They received state welfare grants that covered 100% of his tuition and housing costs.",
        "He chose a college almost as expensive as Stanford, spending all of his working-class parents' lifelong savings.",
        "They took out commercial bank loans that Apple eventually repaid thirty years later.",
        "He worked three part-time night shifts so his parents never spent a single dollar.",
      ],
      optionsEn: [
        "They received state welfare grants that covered 100% of his tuition and housing costs.",
        "He chose a college almost as expensive as Stanford, spending all of his working-class parents' lifelong savings.",
        "They took out commercial bank loans that Apple eventually repaid thirty years later.",
        "He worked three part-time night shifts so his parents never spent a single dollar.",
      ],
      optionsVi: [
        "Họ nhận được trợ cấp phúc lợi nhà nước chi trả 100% học phí và chi phí nhà ở của ông.",
        "Ông chọn một trường đắt đỏ gần như Stanford, tiêu tốn toàn bộ số tiền tiết kiệm cả đời của cha mẹ thuộc tầng lớp lao động.",
        "Họ đã vay các khoản vay ngân hàng thương mại mà sau này Apple đã trả lại 30 năm sau.",
        "Ông làm ba ca làm thêm ban đêm nên cha mẹ ông chưa từng phải tốn một đồng nào.",
      ],
      correctAnswer: 1,
      explanation: 'In Segment 14, Jobs reflects: "...I naively chose a college that was almost as expensive as Stanford, and all of my working-class parents\' savings were being spent on my college tuition."',
      explanationEn: 'In Segment 14, Jobs reflects: "...I naively chose a college that was almost as expensive as Stanford, and all of my working-class parents\' savings were being spent on my college tuition."',
      explanationVi: 'Trong câu 14, Jobs bộc bạch: "...tôi đã ngây thơ chọn một trường đại học đắt đỏ gần như Stanford, và toàn bộ tiền tiết kiệm của cha mẹ thuộc tầng lớp lao động đều bị tiêu tốn cho học phí đại học của tôi."',
      referenceSegmentIndex: 15,
      targetedConcept: "Gánh nặng học phí & Tầng lớp lao động: Working-class Savings (Financial Burden & Tuition)",
      targetedConceptEn: "Financial Burden & Tuition",
      targetedConceptVi: "Gánh nặng học phí & Tầng lớp lao động: Working-class Savings",
    },
    {
      id: "q_steve_jobs_7",
      question: "What internal dilemma led Steve Jobs to drop out of college after the first six months?",
      questionEn: "What internal dilemma led Steve Jobs to drop out of college after the first six months?",
      questionVi: "Nỗi trăn trở nội tâm nào đã khiến Steve Jobs quyết định bỏ học đại học sau sáu tháng đầu tiên?",
      options: [
        "He could not see the value in it, had no idea what he wanted to do, and felt guilty spending his parents' life savings.",
        "He was offered a high-paying executive position at an established computer firm in Boston.",
        "He wanted to enlist in the military to serve overseas.",
        "He found the academic curriculum too elementary and was bored of getting straight A grades.",
      ],
      optionsEn: [
        "He could not see the value in it, had no idea what he wanted to do, and felt guilty spending his parents' life savings.",
        "He was offered a high-paying executive position at an established computer firm in Boston.",
        "He wanted to enlist in the military to serve overseas.",
        "He found the academic curriculum too elementary and was bored of getting straight A grades.",
      ],
      optionsVi: [
        "Ông không nhìn thấy giá trị của việc học, không biết mình muốn làm gì, và cảm thấy tội lỗi khi tiêu hết tiền tiết kiệm cả đời của cha mẹ.",
        "Ông được mời vào vị trí điều hành lương cao tại một công ty máy tính có tiếng ở Boston.",
        "Ông muốn nhập ngũ để phục vụ tại nước ngoài.",
        "Ông thấy chương trình học quá dễ và cảm thấy chán nản vì toàn đạt điểm A tuyệt đối.",
      ],
      correctAnswer: 0,
      explanation: 'In Segments 15 & 16: "After six months, I couldn\'t see the value in it. I had no idea what I wanted to do with my life, and no idea how college was going to help me figure it out. And here I was, spending all of the money my parents had saved their entire life."',
      explanationEn: 'In Segments 15 & 16: "After six months, I couldn\'t see the value in it. I had no idea what I wanted to do with my life, and no idea how college was going to help me figure it out. And here I was, spending all of the money my parents had saved their entire life."',
      explanationVi: 'Trong câu 15 & 16: "Sau sáu tháng, tôi không thể nhìn thấy giá trị của việc đó. Tôi hoàn toàn không biết mình muốn làm gì với cuộc đời mình, và không biết đại học sẽ giúp tôi tìm ra hướng đi bằng cách nào. Và ở đây tôi lại đang tiêu tốn toàn bộ số tiền mà cha mẹ đã dành dụm suốt cả đời họ."',
      referenceSegmentIndex: 14,
      targetedConcept: "Khủng hoảng định hướng cuộc đời: Figure it out (Life Direction & Value Dilemma)",
      targetedConceptEn: "Life Direction & Value Dilemma",
      targetedConceptVi: "Khủng hoảng định hướng cuộc đời: Figure it out",
    },
    {
      id: "q_steve_jobs_8",
      question: "How did Steve Jobs feel when making the decision to drop out, and how did he evaluate it looking back years later?",
      questionEn: "How did Steve Jobs feel when making the decision to drop out, and how did he evaluate it looking back years later?",
      questionVi: "Steve Jobs cảm thấy thế nào khi đưa ra quyết định bỏ học, và ông đánh giá quyết định đó ra sao khi nhìn lại nhiều năm sau?",
      options: [
        "He was completely confident and knew with absolute mathematical certainty that Apple would succeed.",
        "It was pretty scary at the time, but looking back it was one of the best decisions he ever made.",
        "He deeply regretted it every single day and warned Stanford students never to drop out.",
        "He felt entirely indifferent because he had already made millions of dollars trading computer chips.",
      ],
      optionsEn: [
        "He was completely confident and knew with absolute mathematical certainty that Apple would succeed.",
        "It was pretty scary at the time, but looking back it was one of the best decisions he ever made.",
        "He deeply regretted it every single day and warned Stanford students never to drop out.",
        "He felt entirely indifferent because he had already made millions of dollars trading computer chips.",
      ],
      optionsVi: [
        "Ông hoàn toàn tự tin và biết chắc chắn với độ chính xác toán học tuyệt đối rằng Apple sẽ thành công.",
        "Lúc đó thật sự khá đáng sợ, nhưng khi nhìn lại thì đó là một trong những quyết định sáng suốt nhất mà ông từng đưa ra.",
        "Ông vô cùng hối hận mỗi ngày và cảnh báo sinh viên Stanford tuyệt đối không bao giờ được bỏ học.",
        "Ông cảm thấy hoàn toàn thờ ơ vì lúc đó ông đã kiếm được hàng triệu đô la từ việc buôn bán chip máy tính.",
      ],
      correctAnswer: 1,
      explanation: 'In Segment 18, Jobs concludes: "It was pretty scary at the time, but looking back it was one of the best decisions I ever made."',
      explanationEn: 'In Segment 18, Jobs concludes: "It was pretty scary at the time, but looking back it was one of the best decisions I ever made."',
      explanationVi: 'Trong câu 18, Jobs kết luận: "Lúc đó thật sự khá đáng sợ, nhưng nhìn lại thì đó là một trong những quyết định sáng suốt nhất mà tôi từng đưa ra."',
      referenceSegmentIndex: 18,
      targetedConcept: "Hồi tưởng & Đánh giá quyết định cuộc đời: Looking back (Retrospective Evaluation)",
      targetedConceptEn: "Retrospective Evaluation",
      targetedConceptVi: "Hồi tưởng & Đánh giá quyết định cuộc đời: Looking back",
    },
  ],
  generatedBy: "CONTEXTUAL_FALLBACK",
};

/**
 * Steve Jobs: How to Live Before You Die
 * Slug: steve-jobs-stanford-stay-hungry
 */
export const LESSON_STEVE_JOBS: MockVideoLesson = {
    id: "0678a126-f94d-4930-81ce-ebe1e6731e7e",
    slug: "steve-jobs-stanford-stay-hungry",
    title: "Steve Jobs: How to Live Before You Die (Stanford Commencement Address)",
    description: "Bài diễn thuyết kinh điển của Steve Jobs tại Đại học Stanford năm 2005 về việc bỏ học, khởi nghiệp, theo đuổi đam mê và nghệ thuật kết nối những dấu mốc cuộc đời.",
    sourceType: "YOUTUBE",
    externalId: "UF8uR6Z6KLc",
    thumbnailUrl: "https://img.youtube.com/vi/UF8uR6Z6KLc/hqdefault.jpg",
    durationSeconds: 173,
    durationFormatted: "02:53",
    cefrLevel: "B2",
    supportedTypes: "BOTH",
    categoryId: "cat_stories_culture",
    categorySlug: "stories-culture",
    categoryName: "Câu Chuyện & Văn Hóa",
    accent: "en-US",
    wpmSpeed: 145,
    viewCount: 3820,
    studyCount: 1240,
    quiz: QUIZ_STEVE_JOBS,
    segments: [
    {
      "orderIndex": 1,
      "startTime": 22.39,
      "endTime": 32.88,
      "text": "Thank you. I am honored to be with you today at your commencement from one of the finest universities in the world.",
      "translationVi": "Cảm ơn các bạn. Tôi rất vinh dự được có mặt cùng các bạn hôm nay tại buổi lễ tốt nghiệp của một trong những trường đại học hàng đầu thế giới.",
      "ipaUs": "/θæŋk ju. aɪ æm ˈɑnərd tu bi wɪð ju təˈdeɪ æt jʊər kəˈmɛnsmənt frʌm wʌn ʌv ðə ˈfaɪnɪst ˌjunəˈvɜrsətiːz ɪn ðə wɜrld./",
      "properNouns": [
        "Stanford"
      ],
      "keywords": [
        "honored",
        "commencement",
        "finest universities",
        "world"
      ],
      "explanationAi": "Steve Jobs mở đầu bài phát biểu tại Đại học Stanford bằng lời cảm kích khiêm tốn trước toàn thể các tân cử nhân và giảng viên.",
      "tokenCount": 22,
      "wordTimings": [{"word":"Thank","start":22.39,"end":26.08},{"word":"you.","start":26.08,"end":26.69},{"word":"I","start":26.69,"end":27.31},{"word":"am","start":27.31,"end":27.92},{"word":"honored","start":27.92,"end":28.24},{"word":"to","start":28.24,"end":28.4},{"word":"be","start":28.4,"end":28.56},{"word":"with","start":28.56,"end":28.68},{"word":"you","start":28.68,"end":28.8},{"word":"today","start":28.8,"end":29.02},{"word":"at","start":29.02,"end":29.24},{"word":"your","start":29.24,"end":29.4},{"word":"commencement","start":29.4,"end":30},{"word":"from","start":30,"end":30.12},{"word":"one","start":30.12,"end":30.2},{"word":"of","start":30.2,"end":30.32},{"word":"the","start":30.32,"end":30.4},{"word":"finest","start":30.4,"end":30.84},{"word":"universities","start":30.84,"end":31.4},{"word":"in","start":31.4,"end":31.52},{"word":"the","start":31.52,"end":32.2},{"word":"world.","start":32.2,"end":32.88}]
    },
    {
      "orderIndex": 2,
      "startTime": 35.46,
      "endTime": 46.07,
      "text": "Truth be told, I never graduated from college, and this is the closest I've ever gotten to a college graduation.",
      "translationVi": "Thành thật mà nói, tôi chưa từng tốt nghiệp đại học, và đây là lần tôi đến gần nhất với một buổi lễ tốt nghiệp đại học.",
      "ipaUs": "/truːθ bi toʊld, aɪ ˈnɛvər ˈɡrædʒueɪtɪd frʌm ˈkɑlɪdʒ, ænd ðɪs ɪz ðə ˈkloʊsəst aɪv ˈɛvər ˈɡɑtən tu ə ˈkɑlɪdʒ ˌɡrædʒuˈeɪʃən./",
      "properNouns": [],
      "keywords": [
        "truth be told",
        "graduated",
        "closest",
        "college graduation"
      ],
      "explanationAi": "Thành ngữ 'truth be told' dùng để thú nhận một sự thật thẳng thắn, tạo cảm giác gần gũi và gây tiếng cười tự nhiên cho hội trường.",
      "tokenCount": 20,
      "wordTimings": [{"word":"Truth","start":35.46,"end":36.2},{"word":"be","start":36.2,"end":37.4},{"word":"told,","start":37.4,"end":38.6},{"word":"I","start":38.6,"end":38.72},{"word":"never","start":38.72,"end":38.96},{"word":"graduated","start":38.96,"end":39.44},{"word":"from","start":39.44,"end":40.24},{"word":"college,","start":40.24,"end":41.24},{"word":"and","start":41.24,"end":42.32},{"word":"this","start":42.32,"end":42.44},{"word":"is","start":42.44,"end":42.6},{"word":"the","start":42.6,"end":42.76},{"word":"closest","start":42.76,"end":43.32},{"word":"I've","start":43.32,"end":43.52},{"word":"ever","start":43.52,"end":43.72},{"word":"gotten","start":43.72,"end":43.96},{"word":"to","start":43.96,"end":44.12},{"word":"a","start":44.12,"end":44.28},{"word":"college","start":44.28,"end":45.18},{"word":"graduation.","start":45.18,"end":46.07}]
    },
    {
      "orderIndex": 3,
      "startTime": 47.82,
      "endTime": 54.99,
      "text": "Today I want to tell you three stories from my life. That's it. No big deal. Just three stories.",
      "translationVi": "Hôm nay tôi muốn kể cho các bạn nghe ba câu chuyện từ cuộc đời tôi. Chỉ thế thôi. Không có gì to tát. Chỉ ba câu chuyện.",
      "ipaUs": "/təˈdeɪ aɪ wɑnt tu tɛl ju θri ˈstɔriz frʌm maɪ laɪf. ðæts ɪt. noʊ bɪɡ dil. dʒʌst θri ˈstɔriz./",
      "properNouns": [],
      "keywords": [
        "three stories",
        "life",
        "no big deal"
      ],
      "explanationAi": "Cụm 'no big deal' (không có gì to tát / chuyện nhỏ) thể hiện phong cách diễn thuyết giản dị nhưng tập trung sâu sắc vào các bài học cốt lõi.",
      "tokenCount": 19,
      "wordTimings": [{"word":"Today","start":47.82,"end":48.64},{"word":"I","start":48.64,"end":48.72},{"word":"want","start":48.72,"end":48.84},{"word":"to","start":48.84,"end":49},{"word":"tell","start":49,"end":49.16},{"word":"you","start":49.16,"end":49.36},{"word":"three","start":49.36,"end":49.6},{"word":"stories","start":49.6,"end":49.92},{"word":"from","start":49.92,"end":50.12},{"word":"my","start":50.12,"end":50.36},{"word":"life.","start":50.36,"end":51.2},{"word":"That's","start":51.2,"end":51.4},{"word":"it.","start":51.4,"end":51.88},{"word":"No","start":51.88,"end":52.08},{"word":"big","start":52.08,"end":52.28},{"word":"deal.","start":52.28,"end":53.16},{"word":"Just","start":53.16,"end":53.4},{"word":"three","start":53.4,"end":54.76},{"word":"stories.","start":54.76,"end":54.99}]
    },
    {
      "orderIndex": 4,
      "startTime": 55.66,
      "endTime": 59.56,
      "text": "The first story is about connecting the dots.",
      "translationVi": "Câu chuyện đầu tiên là về việc kết nối những dấu mốc.",
      "ipaUs": "/ðə fɜrst ˈstɔri ɪz əˈbaʊt kəˈnɛktɪŋ ðə dɑts./",
      "properNouns": [],
      "keywords": [
        "first story",
        "connecting the dots"
      ],
      "explanationAi": "'Connecting the dots' là triết lý nổi tiếng của Steve Jobs về việc các trải nghiệm dường như ngẫu nhiên trong quá khứ sẽ kết nối và tạo nên ý nghĩa trong tương lai.",
      "tokenCount": 8,
      "wordTimings": [{"word":"The","start":55.66,"end":55.92},{"word":"first","start":55.92,"end":56.32},{"word":"story","start":56.32,"end":57.32},{"word":"is","start":57.32,"end":57.48},{"word":"about","start":57.48,"end":57.76},{"word":"connecting","start":57.76,"end":58.16},{"word":"the","start":58.16,"end":58.32},{"word":"dots.","start":58.32,"end":59.56}]
    },
    {
      "orderIndex": 5,
      "startTime": 60.66,
      "endTime": 68.87,
      "text": "I dropped out of Reed College after the first 6 months, but then stayed around as a drop-in for another 18 months or so before I really quit.",
      "translationVi": "Tôi đã bỏ học tại Cao đẳng Reed sau 6 tháng đầu tiên, nhưng sau đó vẫn ở lại dự thính thêm khoảng 18 tháng trước khi thực sự nghỉ hẳn.",
      "ipaUs": "/aɪ drɑpt aʊt ʌv rid ˈkɑlɪdʒ ˈæftər ðə fɜrst sɪks mʌnθs, bʌt ðɛn steɪd əˈraʊnd æz ə drɑp-ɪn fɔr əˈnʌðər eɪˈtin mʌnθs ɔr soʊ bɪˈfɔr aɪ ˈriəli kwɪt./",
      "properNouns": [
        "Reed College"
      ],
      "keywords": [
        "dropped out",
        "Reed College",
        "drop-in",
        "18 months",
        "quit"
      ],
      "explanationAi": "'Drop out' nghĩa là bỏ học giữa chừng; 'drop-in' là sinh viên không chính thức chỉ tham gia các lớp học mà mình yêu thích.",
      "tokenCount": 28,
      "wordTimings": [{"word":"I","start":60.66,"end":60.88},{"word":"dropped","start":60.88,"end":61.2},{"word":"out","start":61.2,"end":61.28},{"word":"of","start":61.28,"end":61.4},{"word":"Reed","start":61.4,"end":61.72},{"word":"College","start":61.72,"end":62.44},{"word":"after","start":62.44,"end":62.68},{"word":"the","start":62.68,"end":62.8},{"word":"first","start":62.8,"end":63.04},{"word":"6","start":63.04,"end":63.28},{"word":"months,","start":63.28,"end":63.84},{"word":"but","start":63.84,"end":64},{"word":"then","start":64,"end":64.12},{"word":"stayed","start":64.12,"end":64.44},{"word":"around","start":64.44,"end":64.68},{"word":"as","start":64.68,"end":64.8},{"word":"a","start":64.8,"end":65.08},{"word":"drop-in","start":65.08,"end":65.36},{"word":"for","start":65.36,"end":65.56},{"word":"another","start":65.56,"end":65.84},{"word":"18","start":65.84,"end":66.24},{"word":"months","start":66.24,"end":66.48},{"word":"or","start":66.48,"end":66.64},{"word":"so","start":66.64,"end":66.92},{"word":"before","start":66.92,"end":67.16},{"word":"I","start":67.16,"end":67.28},{"word":"really","start":67.28,"end":68.2},{"word":"quit.","start":68.2,"end":68.87}]
    },
    {
      "orderIndex": 6,
      "startTime": 69.1,
      "endTime": 74.51,
      "text": "So why did I drop out? It started before I was born.",
      "translationVi": "Vậy tại sao tôi lại bỏ học? Mọi chuyện bắt đầu từ trước khi tôi ra đời.",
      "ipaUs": "/soʊ waɪ dɪd aɪ drɑp aʊt? ɪt ˈstɑrtɪd bɪˈfɔr aɪ wʌz bɔrn./",
      "properNouns": [],
      "keywords": [
        "why",
        "drop out",
        "started",
        "born"
      ],
      "explanationAi": "Cách Steve Jobs dẫn dắt vấn đề bằng câu hỏi tu từ 'So why did I drop out?' thu hút sự tò mò cao độ của người nghe.",
      "tokenCount": 12,
      "wordTimings": [{"word":"So","start":69.1,"end":69.4},{"word":"why","start":69.4,"end":69.52},{"word":"did","start":69.52,"end":69.64},{"word":"I","start":69.64,"end":69.8},{"word":"drop","start":69.8,"end":71.16},{"word":"out?","start":71.16,"end":72.16},{"word":"It","start":72.16,"end":72.32},{"word":"started","start":72.32,"end":72.72},{"word":"before","start":72.72,"end":72.96},{"word":"I","start":72.96,"end":73.08},{"word":"was","start":73.08,"end":74.12},{"word":"born.","start":74.12,"end":74.51}]
    },
    {
      "orderIndex": 7,
      "startTime": 75.02,
      "endTime": 81.49,
      "text": "My biological mother was a young, unwed graduate student, and she decided to put me up for adoption.",
      "translationVi": "Mẹ ruột của tôi khi ấy là một nữ sinh viên cao học trẻ chưa kết hôn, và bà đã quyết định cho tôi làm con nuôi.",
      "ipaUs": "/maɪ ˌbaɪəˈlɑdʒɪkəl ˈmʌðər wʌz ə jʌŋ, ʌnˈwɛd ˈɡrædʒueɪt ˈstudənt, ænd ʃi ˌdɪˈsaɪdɪd tu pʊt mi ʌp fɔr əˈdɑpʃən./",
      "properNouns": [],
      "keywords": [
        "biological mother",
        "unwed",
        "graduate student",
        "adoption"
      ],
      "explanationAi": "'Biological mother' là mẹ ruột; 'unwed' nghĩa là chưa kết hôn; 'put someone up for adoption' nghĩa là đưa ai đó làm con nuôi.",
      "tokenCount": 18,
      "wordTimings": [{"word":"My","start":75.02,"end":75.32},{"word":"biological","start":75.32,"end":75.96},{"word":"mother","start":75.96,"end":76.76},{"word":"was","start":76.76,"end":76.92},{"word":"a","start":76.92,"end":77.08},{"word":"young,","start":77.08,"end":77.4},{"word":"unwed","start":77.4,"end":77.96},{"word":"graduate","start":77.96,"end":78.4},{"word":"student,","start":78.4,"end":79.12},{"word":"and","start":79.12,"end":79.2},{"word":"she","start":79.2,"end":79.4},{"word":"decided","start":79.4,"end":79.76},{"word":"to","start":79.76,"end":79.88},{"word":"put","start":79.88,"end":80.04},{"word":"me","start":80.04,"end":80.16},{"word":"up","start":80.16,"end":80.28},{"word":"for","start":80.28,"end":81.16},{"word":"adoption.","start":81.16,"end":81.49}]
    },
    {
      "orderIndex": 8,
      "startTime": 82.06,
      "endTime": 91.24,
      "text": "She felt very strongly that I should be adopted by college graduates, so everything was all set for me to be adopted at birth by a lawyer and his wife.",
      "translationVi": "Bà cảm thấy rất kiên quyết rằng tôi phải được nhận nuôi bởi những người tốt nghiệp đại học, vì vậy mọi thứ đã được chuẩn bị sẵn sàng để tôi được một luật sư và vợ ông nhận nuôi ngay khi chào đời.",
      "ipaUs": "/ʃi fɛlt ˈvɛri ˈstrɔŋli ðæt aɪ ʃʊd bi əˈdɑptɪd baɪ ˈkɑlɪdʒ ˈɡrædʒueɪts, soʊ ˈɛvriˌθɪŋ wʌz ɔl sɛt fɔr mi tu bi əˈdɑptɪd æt bɜrθ baɪ ə ˈlɔjər ænd hɪz waɪf./",
      "properNouns": [],
      "keywords": [
        "strongly",
        "college graduates",
        "all set",
        "lawyer and his wife"
      ],
      "explanationAi": "'All set' nghĩa là mọi thứ đã sẵn sàng; 'at birth' là ngay từ thời khắc mới sinh ra.",
      "tokenCount": 30,
      "wordTimings": [{"word":"She","start":82.06,"end":82.36},{"word":"felt","start":82.36,"end":82.8},{"word":"very","start":82.8,"end":83.2},{"word":"strongly","start":83.2,"end":83.52},{"word":"that","start":83.52,"end":83.64},{"word":"I","start":83.64,"end":83.72},{"word":"should","start":83.72,"end":83.88},{"word":"be","start":83.88,"end":84.08},{"word":"adopted","start":84.08,"end":84.52},{"word":"by","start":84.52,"end":84.72},{"word":"college","start":84.72,"end":85.12},{"word":"graduates,","start":85.12,"end":86},{"word":"so","start":86,"end":86.2},{"word":"everything","start":86.2,"end":86.52},{"word":"was","start":86.52,"end":86.68},{"word":"all","start":86.68,"end":86.88},{"word":"set","start":86.88,"end":87.6},{"word":"for","start":87.6,"end":87.76},{"word":"me","start":87.76,"end":87.88},{"word":"to","start":87.88,"end":88},{"word":"be","start":88,"end":88.16},{"word":"adopted","start":88.16,"end":88.48},{"word":"at","start":88.48,"end":88.64},{"word":"birth","start":88.64,"end":89},{"word":"by","start":89,"end":89.08},{"word":"a","start":89.08,"end":89.2},{"word":"lawyer","start":89.2,"end":89.64},{"word":"and","start":89.64,"end":89.96},{"word":"his","start":89.96,"end":90.72},{"word":"wife.","start":90.72,"end":91.24}]
    },
    {
      "orderIndex": 9,
      "startTime": 91.62,
      "endTime": 97.54,
      "text": "Except that when I popped out, they decided at the last minute that they really wanted a girl.",
      "translationVi": "Ngoại trừ việc khi tôi chào đời, họ lại đổi ý vào phút chót vì thực sự muốn có một bé gái.",
      "ipaUs": "/ɪkˈsɛpt ðæt wɛn aɪ pɑpt aʊt, ðeɪ ˌdɪˈsaɪdɪd æt ðə læst ˈmɪnɪt ðæt ðeɪ ˈriəli ˈwɑntɪd ə ɡɜrl./",
      "properNouns": [],
      "keywords": [
        "except",
        "popped out",
        "last minute",
        "wanted a girl"
      ],
      "explanationAi": "'Popped out' là lối nói hài hước bình dân của Steve Jobs ám chỉ việc ra đời từ bụng mẹ; 'at the last minute' là vào phút chót.",
      "tokenCount": 18,
      "wordTimings": [{"word":"Except","start":91.62,"end":92.04},{"word":"that","start":92.04,"end":92.16},{"word":"when","start":92.16,"end":92.32},{"word":"I","start":92.32,"end":92.52},{"word":"popped","start":92.52,"end":92.84},{"word":"out,","start":92.84,"end":93.48},{"word":"they","start":93.48,"end":93.64},{"word":"decided","start":93.64,"end":94},{"word":"at","start":94,"end":94.12},{"word":"the","start":94.12,"end":94.32},{"word":"last","start":94.32,"end":94.52},{"word":"minute","start":94.52,"end":95.04},{"word":"that","start":95.04,"end":95.16},{"word":"they","start":95.16,"end":95.32},{"word":"really","start":95.32,"end":95.48},{"word":"wanted","start":95.48,"end":95.76},{"word":"a","start":95.76,"end":96.64},{"word":"girl.","start":96.64,"end":97.54}]
    },
    {
      "orderIndex": 10,
      "startTime": 97.66,
      "endTime": 107.06,
      "text": "So my parents, who were on a waiting list, got a call in the middle of the night asking: 'We have an unexpected baby boy; do you want him?'",
      "translationVi": "Nên cha mẹ tôi, những người đang trong danh sách chờ, đã nhận được một cuộc gọi lúc nửa đêm hỏi rằng: 'Chúng tôi có một bé trai ngoài dự kiến; ông bà có muốn nhận cháu không?'",
      "ipaUs": "/soʊ maɪ ˈpɛrənts, hu wɜr ɑn ə ˈweɪtɪŋ lɪst, ɡɑt ə kɔl ɪn ðə ˈmɪdəl ʌv ðə naɪt ˈæskɪŋ: wi hæv ən ˌʌnɪkˈspɛktɪd ˈbeɪbi bɔɪ; du ju wɑnt hɪm?/",
      "properNouns": [],
      "keywords": [
        "waiting list",
        "middle of the night",
        "unexpected baby boy"
      ],
      "explanationAi": "'Waiting list' là danh sách chờ; 'unexpected baby boy' là em bé trai ngoài dự kiến của trung tâm nhận nuôi.",
      "tokenCount": 29,
      "wordTimings": [{"word":"So","start":97.66,"end":97.92},{"word":"my","start":97.92,"end":98.12},{"word":"parents,","start":98.12,"end":98.64},{"word":"who","start":98.64,"end":98.76},{"word":"were","start":98.76,"end":98.88},{"word":"on","start":98.88,"end":98.96},{"word":"a","start":98.96,"end":99.08},{"word":"waiting","start":99.08,"end":99.44},{"word":"list,","start":99.44,"end":100},{"word":"got","start":100,"end":100.12},{"word":"a","start":100.12,"end":100.28},{"word":"call","start":100.28,"end":100.56},{"word":"in","start":100.56,"end":100.68},{"word":"the","start":100.68,"end":100.76},{"word":"middle","start":100.76,"end":101},{"word":"of","start":101,"end":101.08},{"word":"the","start":101.08,"end":101.24},{"word":"night","start":101.24,"end":102.16},{"word":"asking:","start":102.16,"end":102.6},{"word":"'We","start":102.6,"end":103.04},{"word":"have","start":103.04,"end":103.48},{"word":"an","start":103.48,"end":103.68},{"word":"unexpected","start":103.68,"end":104.36},{"word":"baby","start":104.36,"end":104.72},{"word":"boy;","start":104.72,"end":105.44},{"word":"do","start":105.44,"end":105.6},{"word":"you","start":105.6,"end":105.68},{"word":"want","start":105.68,"end":106.32},{"word":"him?'","start":106.32,"end":107.06}]
    },
    {
      "orderIndex": 11,
      "startTime": 107.22,
      "endTime": 118.61,
      "text": "They said: 'Of course.' My biological mother later found out that my mother had never graduated from college and that my father had never graduated from high school.",
      "translationVi": "Họ trả lời: 'Tất nhiên rồi.' Mẹ ruột của tôi sau đó phát hiện ra rằng mẹ nuôi tôi chưa từng tốt nghiệp đại học và cha nuôi tôi thậm chí chưa từng tốt nghiệp trung học.",
      "ipaUs": "/ðeɪ sɛd: ʌv kɔrs. maɪ ˌbaɪəˈlɑdʒɪkəl ˈmʌðər ˈleɪtər faʊnd aʊt ðæt maɪ ˈmʌðər hæd ˈnɛvər ˈɡrædʒueɪtɪd frʌm ˈkɑlɪdʒ ænd ðæt maɪ ˈfɑðər hæd ˈnɛvər ˈɡrædʒueɪtɪd frʌm haɪ skul./",
      "properNouns": [],
      "keywords": [
        "of course",
        "found out",
        "never graduated",
        "high school"
      ],
      "explanationAi": "Steve Jobs nhấn mạnh bối cảnh tầng lớp lao động bình dân của gia đình bố mẹ nuôi Jobs.",
      "tokenCount": 28,
      "wordTimings": [{"word":"They","start":107.22,"end":107.48},{"word":"said:","start":107.48,"end":108.24},{"word":"'Of","start":108.24,"end":109.76},{"word":"course.'","start":109.76,"end":110.76},{"word":"My","start":110.76,"end":110.96},{"word":"biological","start":110.96,"end":111.56},{"word":"mother","start":111.56,"end":112.36},{"word":"later","start":112.36,"end":112.57},{"word":"found","start":112.57,"end":112.79},{"word":"out","start":112.79,"end":113},{"word":"that","start":113,"end":113.16},{"word":"my","start":113.16,"end":113.32},{"word":"mother","start":113.32,"end":113.6},{"word":"had","start":113.6,"end":113.72},{"word":"never","start":113.72,"end":114.08},{"word":"graduated","start":114.08,"end":114.56},{"word":"from","start":114.56,"end":114.8},{"word":"college","start":114.8,"end":115.72},{"word":"and","start":115.72,"end":115.84},{"word":"that","start":115.84,"end":116},{"word":"my","start":116,"end":116.2},{"word":"father","start":116.2,"end":116.44},{"word":"had","start":116.44,"end":116.6},{"word":"never","start":116.6,"end":116.88},{"word":"graduated","start":116.88,"end":117.36},{"word":"from","start":117.36,"end":117.52},{"word":"high","start":117.52,"end":117.92},{"word":"school.","start":117.92,"end":118.61}]
    },
    {
      "orderIndex": 12,
      "startTime": 118.82,
      "endTime": 129.72,
      "text": "She refused to sign the final adoption papers. She only relented a few months later when my parents promised that I would go to college.",
      "translationVi": "Bà đã từ chối ký giấy tờ nhận nuôi cuối cùng. Bà chỉ mủi lòng vài tháng sau đó khi cha mẹ tôi hứa rằng tôi nhất định sẽ được đi học đại học.",
      "ipaUs": "/ʃi rəˈfjuzd tu saɪn ðə ˈfaɪnəl əˈdɑpʃən ˈpeɪpərz. ʃi ˈoʊnli rɪˈlɛntɪd ə fju mʌnθs ˈleɪtər wɛn maɪ ˈpɛrənts ˈprɑmɪst ðæt aɪ wʊd ɡoʊ tu ˈkɑlɪdʒ./",
      "properNouns": [],
      "keywords": [
        "refused to sign",
        "adoption papers",
        "relented",
        "promised",
        "go to college"
      ],
      "explanationAi": "'Relented' mang nghĩa dịu lòng lại, từ bỏ sự cứng rắn sau một khoảng thời gian kiên quyết phản đối.",
      "tokenCount": 25,
      "wordTimings": [{"word":"She","start":118.82,"end":119.16},{"word":"refused","start":119.16,"end":119.6},{"word":"to","start":119.6,"end":119.96},{"word":"sign","start":119.96,"end":120.32},{"word":"the","start":120.32,"end":120.44},{"word":"final","start":120.44,"end":120.8},{"word":"adoption","start":120.8,"end":122.2},{"word":"papers.","start":122.2,"end":123.2},{"word":"She","start":123.2,"end":123.4},{"word":"only","start":123.4,"end":123.64},{"word":"relented","start":123.64,"end":124.12},{"word":"a","start":124.12,"end":124.24},{"word":"few","start":124.24,"end":124.4},{"word":"months","start":124.4,"end":124.68},{"word":"later","start":124.68,"end":125.08},{"word":"when","start":125.08,"end":125.28},{"word":"my","start":125.28,"end":125.48},{"word":"parents","start":125.48,"end":126.08},{"word":"promised","start":126.08,"end":126.92},{"word":"that","start":126.92,"end":127.08},{"word":"I","start":127.08,"end":127.2},{"word":"would","start":127.2,"end":127.4},{"word":"go","start":127.4,"end":127.52},{"word":"to","start":127.52,"end":128.2},{"word":"college.","start":128.2,"end":129.72}]
    },
    {
      "orderIndex": 13,
      "startTime": 129.87,
      "endTime": 132.45,
      "text": "This was the start in my life.",
      "translationVi": "Đó là khởi đầu trong cuộc đời tôi.",
      "ipaUs": "/ðɪs wʌz ðə stɑrt ɪn maɪ laɪf./",
      "properNouns": [],
      "keywords": [
        "start in my life"
      ],
      "explanationAi": "Câu ngắn gọn, đanh thép đánh dấu bước ngoặt định mệnh giúp Steve Jobs được lớn lên trong gia đình nuôi và có cơ hội vào đại học.",
      "tokenCount": 7,
      "wordTimings": [{"word":"This","start":129.87,"end":130.07},{"word":"was","start":130.07,"end":130.27},{"word":"the","start":130.27,"end":130.48},{"word":"start","start":130.48,"end":130.68},{"word":"in","start":130.68,"end":130.84},{"word":"my","start":130.84,"end":132.39},{"word":"life.","start":132.39,"end":132.45}]
    },
    {
      "orderIndex": 14,
      "startTime": 132.57,
      "endTime": 146.92,
      "text": "And 17 years later I did go to college, but I naively chose a college that was almost as expensive as Stanford, and all of my working-class parents' savings were being spent on my college tuition.",
      "translationVi": "Và 17 năm sau, tôi thực sự đã vào đại học, nhưng tôi đã ngây thơ chọn một trường đại học đắt đỏ gần như Stanford, và toàn bộ tiền tiết kiệm của cha mẹ thuộc tầng lớp lao động đều bị tiêu tốn cho học phí đại học của tôi.",
      "ipaUs": "/ænd ˌsɛvənˈtin jɪrz ˈleɪtər aɪ dɪd ɡoʊ tu ˈkɑlɪdʒ, bʌt aɪ naɪˈivli tʃoʊz ə ˈkɑlɪdʒ ðæt wʌz ˈɔlˌmoʊst æz ɪkˈspɛnsɪv æz ˈstænfərd, ænd ɔl ʌv maɪ ˈwɜrkɪŋ-klæs ˈpɛrənts ˈseɪvɪŋz wɜr ˈbiɪŋ spɛnt ɑn maɪ ˈkɑlɪdʒ tuˈɪʃən./",
      "properNouns": [
        "Stanford"
      ],
      "keywords": [
        "17 years later",
        "naively",
        "expensive as Stanford",
        "working-class",
        "college tuition"
      ],
      "explanationAi": "'Naively' (một cách ngây thơ, thiếu suy xét chín chắn); 'working-class' là tầng lớp lao động chân tay; 'tuition' là học phí.",
      "tokenCount": 36,
      "wordTimings": [{"word":"And","start":132.57,"end":133.92},{"word":"17","start":133.92,"end":134.44},{"word":"years","start":134.44,"end":134.68},{"word":"later","start":134.68,"end":135.4},{"word":"I","start":135.4,"end":135.52},{"word":"did","start":135.52,"end":135.68},{"word":"go","start":135.68,"end":135.88},{"word":"to","start":135.88,"end":136.36},{"word":"college,","start":136.36,"end":137.36},{"word":"but","start":137.36,"end":137.48},{"word":"I","start":137.48,"end":137.64},{"word":"naively","start":137.64,"end":138.12},{"word":"chose","start":138.12,"end":138.4},{"word":"a","start":138.4,"end":138.6},{"word":"college","start":138.6,"end":139.16},{"word":"that","start":139.16,"end":139.28},{"word":"was","start":139.28,"end":139.52},{"word":"almost","start":139.52,"end":139.88},{"word":"as","start":139.88,"end":140.08},{"word":"expensive","start":140.08,"end":140.52},{"word":"as","start":140.52,"end":141.32},{"word":"Stanford,","start":141.32,"end":142.32},{"word":"and","start":142.32,"end":142.48},{"word":"all","start":142.48,"end":142.68},{"word":"of","start":142.68,"end":142.84},{"word":"my","start":142.84,"end":143},{"word":"working-class","start":143,"end":143.72},{"word":"parents'","start":143.72,"end":144.12},{"word":"savings","start":144.12,"end":144.52},{"word":"were","start":144.52,"end":144.68},{"word":"being","start":144.68,"end":144.92},{"word":"spent","start":144.92,"end":145.24},{"word":"on","start":145.24,"end":145.4},{"word":"my","start":145.4,"end":145.56},{"word":"college","start":145.56,"end":146.4},{"word":"tuition.","start":146.4,"end":146.92}]
    },
    {
      "orderIndex": 15,
      "startTime": 147.3,
      "endTime": 156.52,
      "text": "After six months, I couldn't see the value in it. I had no idea what I wanted to do with my life, and no idea how college was going to help me figure it out.",
      "translationVi": "Sau sáu tháng, tôi không thể nhìn thấy giá trị của việc đó. Tôi hoàn toàn không biết mình muốn làm gì với cuộc đời mình, và không biết đại học sẽ giúp tôi tìm ra hướng đi bằng cách nào.",
      "ipaUs": "/ˈæftər sɪks mʌnθs, aɪ ˈkʊdənt si ðə ˈvælju ɪn ɪt. aɪ hæd noʊ aɪˈdiə wʌt aɪ ˈwɑntɪd tu du wɪð maɪ laɪf, ænd noʊ aɪˈdiə haʊ ˈkɑlɪdʒ wʌz ˈɡoʊɪŋ tu hɛlp mi ˈfɪɡjər ɪt aʊt./",
      "properNouns": [],
      "keywords": [
        "six months",
        "see the value",
        "no idea",
        "figure it out"
      ],
      "explanationAi": "'Figure it out' là tìm ra giải pháp hoặc hiểu rõ điều gì đó sau quá trình suy nghĩ trăn trở.",
      "tokenCount": 35,
      "wordTimings": [{"word":"After","start":147.3,"end":147.72},{"word":"six","start":147.72,"end":148},{"word":"months,","start":148,"end":148.68},{"word":"I","start":148.68,"end":148.8},{"word":"couldn't","start":148.8,"end":149},{"word":"see","start":149,"end":149.2},{"word":"the","start":149.2,"end":149.32},{"word":"value","start":149.32,"end":149.6},{"word":"in","start":149.6,"end":149.68},{"word":"it.","start":149.68,"end":150.6},{"word":"I","start":150.6,"end":150.72},{"word":"had","start":150.72,"end":150.88},{"word":"no","start":150.88,"end":151.12},{"word":"idea","start":151.12,"end":151.4},{"word":"what","start":151.4,"end":151.52},{"word":"I","start":151.52,"end":151.6},{"word":"wanted","start":151.6,"end":151.84},{"word":"to","start":151.84,"end":151.96},{"word":"do","start":151.96,"end":152.12},{"word":"with","start":152.12,"end":152.32},{"word":"my","start":152.32,"end":152.52},{"word":"life,","start":152.52,"end":153.28},{"word":"and","start":153.28,"end":153.48},{"word":"no","start":153.48,"end":153.68},{"word":"idea","start":153.68,"end":154},{"word":"how","start":154,"end":154.28},{"word":"college","start":154.28,"end":154.64},{"word":"was","start":154.64,"end":154.76},{"word":"going","start":154.76,"end":154.92},{"word":"to","start":154.92,"end":155.08},{"word":"help","start":155.08,"end":155.24},{"word":"me","start":155.24,"end":155.36},{"word":"figure","start":155.36,"end":155.6},{"word":"it","start":155.6,"end":155.76},{"word":"out.","start":155.76,"end":156.52}]
    },
    {
      "orderIndex": 16,
      "startTime": 156.75,
      "endTime": 161.04,
      "text": "And here I was, spending all of the money my parents had saved their entire life.",
      "translationVi": "Và ở đây tôi lại đang tiêu tốn toàn bộ số tiền mà cha mẹ đã dành dụm suốt cả đời họ.",
      "ipaUs": "/ænd hɪr aɪ wʌz, ˈspɛndɪŋ ɔl ʌv ðə ˈmʌni maɪ ˈpɛrənts hæd seɪvd ðɛr ɪnˈtaɪər laɪf./",
      "properNouns": [],
      "keywords": [
        "spending all of the money",
        "saved their entire life"
      ],
      "explanationAi": "Lời bộc bạch cảm giác tội lỗi và dằn vặt của Jobs khi nhìn thấy gánh nặng tài chính đè lên vai cha mẹ.",
      "tokenCount": 16,
      "wordTimings": [{"word":"And","start":156.75,"end":156.88},{"word":"here","start":156.88,"end":157.08},{"word":"I","start":157.08,"end":157.28},{"word":"was,","start":157.28,"end":157.88},{"word":"spending","start":157.88,"end":158.12},{"word":"all","start":158.12,"end":158.22},{"word":"of","start":158.22,"end":158.32},{"word":"the","start":158.32,"end":158.4},{"word":"money","start":158.4,"end":158.64},{"word":"my","start":158.64,"end":158.8},{"word":"parents","start":158.8,"end":159.12},{"word":"had","start":159.12,"end":159.28},{"word":"saved","start":159.28,"end":159.6},{"word":"their","start":159.6,"end":159.8},{"word":"entire","start":159.8,"end":160.98},{"word":"life.","start":160.98,"end":161.04}]
    },
    {
      "orderIndex": 17,
      "startTime": 162.3,
      "endTime": 166.88,
      "text": "So I decided to drop out and trust that it would all work out OK.",
      "translationVi": "Vì vậy tôi quyết định bỏ học và tin tưởng rằng mọi chuyện rồi sẽ ổn thỏa.",
      "ipaUs": "/soʊ aɪ ˌdɪˈsaɪdɪd tu drɑp aʊt ænd trʌst ðæt ɪt wʊd ɔl wɜrk aʊt ˌoʊˈkeɪ./",
      "properNouns": [],
      "keywords": [
        "decided to drop out",
        "trust",
        "work out OK"
      ],
      "explanationAi": "'Work out OK' nghĩa là mang lại kết quả tốt đẹp hoặc chuyển biến thuận lợi.",
      "tokenCount": 15,
      "wordTimings": [{"word":"So","start":162.3,"end":162.56},{"word":"I","start":162.56,"end":162.68},{"word":"decided","start":162.68,"end":163.04},{"word":"to","start":163.04,"end":163.2},{"word":"drop","start":163.2,"end":163.52},{"word":"out","start":163.52,"end":164.2},{"word":"and","start":164.2,"end":164.4},{"word":"trust","start":164.4,"end":164.76},{"word":"that","start":164.76,"end":164.88},{"word":"it","start":164.88,"end":165},{"word":"would","start":165,"end":165.2},{"word":"all","start":165.2,"end":165.4},{"word":"work","start":165.4,"end":165.64},{"word":"out","start":165.64,"end":166.4},{"word":"OK.","start":166.4,"end":166.88}]
    },
    {
      "orderIndex": 18,
      "startTime": 167,
      "endTime": 172.95,
      "text": "It was pretty scary at the time, but looking back it was one of the best decisions I ever made.",
      "translationVi": "Lúc đó thật sự khá đáng sợ, nhưng nhìn lại thì đó là một trong những quyết định sáng suốt nhất mà tôi từng đưa ra.",
      "ipaUs": "/ɪt wʌz ˈprɪti ˈskɛri æt ðə taɪm, bʌt ˈlʊkɪŋ bæk ɪt wʌz wʌn ʌv ðə bɛst dɪˈsɪʒənz aɪ ˈɛvər meɪd./",
      "properNouns": [],
      "keywords": [
        "pretty scary",
        "looking back",
        "best decisions"
      ],
      "explanationAi": "'Pretty scary' là khá đáng sợ; 'looking back' là hồi tưởng, nhìn lại quá khứ.",
      "tokenCount": 20,
      "wordTimings": [{"word":"It","start":167,"end":167.48},{"word":"was","start":167.48,"end":167.68},{"word":"pretty","start":167.68,"end":167.96},{"word":"scary","start":167.96,"end":168.32},{"word":"at","start":168.32,"end":168.44},{"word":"the","start":168.44,"end":168.64},{"word":"time,","start":168.64,"end":169},{"word":"but","start":169,"end":169.12},{"word":"looking","start":169.12,"end":169.52},{"word":"back","start":169.52,"end":170.12},{"word":"it","start":170.12,"end":170.24},{"word":"was","start":170.24,"end":170.36},{"word":"one","start":170.36,"end":170.48},{"word":"of","start":170.48,"end":170.6},{"word":"the","start":170.6,"end":170.72},{"word":"best","start":170.72,"end":170.92},{"word":"decisions","start":170.92,"end":171.36},{"word":"I","start":171.36,"end":171.48},{"word":"ever","start":171.48,"end":172.89},{"word":"made.","start":172.89,"end":172.95}]
    }
  ],
  };
