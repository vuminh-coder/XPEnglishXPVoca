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
      explanation: 'In Segment 3, Steve Jobs states: "Truth be told, I never graduated from college, and this is the closest I\'ve ever gotten to a college graduation."',
      explanationEn: 'In Segment 3, Steve Jobs states: "Truth be told, I never graduated from college, and this is the closest I\'ve ever gotten to a college graduation."',
      explanationVi: 'Trong câu 3, Steve Jobs chia sẻ: "Thành thật mà nói, tôi chưa từng tốt nghiệp đại học, và đây là lần tôi đến gần nhất với một buổi lễ tốt nghiệp đại học."',
      referenceSegmentIndex: 4,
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
      explanation: 'In Segments 4 & 4, Jobs explains: "Today I want to tell you three stories from my life. That\'s it. No big deal. Just three stories. The first story is about connecting the dots."',
      explanationEn: 'In Segments 4 & 4, Jobs explains: "Today I want to tell you three stories from my life. That\'s it. No big deal. Just three stories. The first story is about connecting the dots."',
      explanationVi: 'Trong câu 4 & 4, Jobs giải thích: "Hôm nay tôi muốn kể cho các bạn nghe ba câu chuyện từ cuộc đời tôi. Chỉ thế thôi. Không có gì to tát. Chỉ ba câu chuyện. Câu chuyện đầu tiên là về việc kết nối những dấu mốc."',
      referenceSegmentIndex: 3,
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
      explanation: 'In Segment 6, Jobs recounts: "I dropped out of Reed College after the first 6 months, but then stayed around as a drop-in for another 18 months or so before I really quit."',
      explanationEn: 'In Segment 6, Jobs recounts: "I dropped out of Reed College after the first 6 months, but then stayed around as a drop-in for another 18 months or so before I really quit."',
      explanationVi: 'Trong câu 6, Jobs kể lại: "Tôi đã bỏ học tại Cao đẳng Reed sau 6 tháng đầu tiên, nhưng sau đó vẫn ở lại dự thính thêm khoảng 18 tháng trước khi thực sự nghỉ hẳn."',
      referenceSegmentIndex: 6,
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
      explanation: 'In Segments 9 & 9, Jobs explains: "...everything was all set for me to be adopted at birth by a lawyer and his wife. Except that when I popped out, they decided at the last minute that they really wanted a girl."',
      explanationEn: 'In Segments 9 & 9, Jobs explains: "...everything was all set for me to be adopted at birth by a lawyer and his wife. Except that when I popped out, they decided at the last minute that they really wanted a girl."',
      explanationVi: 'Trong câu 9 & 9, Jobs giải thích: "...mọi thứ đã được chuẩn bị sẵn sàng để tôi được một luật sư và vợ ông nhận nuôi ngay khi chào đời. Ngoại trừ việc khi tôi chào đời, họ lại đổi ý vào phút chót vì thực sự muốn có một bé gái."',
      referenceSegmentIndex: 9,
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
      explanation: 'In Segments 12 & 12: "My biological mother later found out that my mother had never graduated from college and that my father had never graduated from high school. She refused to sign the final adoption papers. She only relented a few months later when my parents promised that I would go to college."',
      explanationEn: 'In Segments 12 & 12: "My biological mother later found out that my mother had never graduated from college and that my father had never graduated from high school. She refused to sign the final adoption papers. She only relented a few months later when my parents promised that I would go to college."',
      explanationVi: 'Trong câu 12 & 12: "Mẹ ruột của tôi sau đó phát hiện ra rằng mẹ nuôi tôi chưa từng tốt nghiệp đại học và cha nuôi tôi thậm chí chưa từng tốt nghiệp trung học. Bà đã từ chối ký giấy tờ nhận nuôi cuối cùng. Bà chỉ mủi lòng vài tháng sau đó khi cha mẹ tôi hứa rằng tôi nhất định sẽ được đi học đại học."',
      referenceSegmentIndex: 12,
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
      explanation: 'In Segment 15, Jobs reflects: "...I naively chose a college that was almost as expensive as Stanford, and all of my working-class parents\' savings were being spent on my college tuition."',
      explanationEn: 'In Segment 15, Jobs reflects: "...I naively chose a college that was almost as expensive as Stanford, and all of my working-class parents\' savings were being spent on my college tuition."',
      explanationVi: 'Trong câu 15, Jobs bộc bạch: "...tôi đã ngây thơ chọn một trường đại học đắt đỏ gần như Stanford, và toàn bộ tiền tiết kiệm của cha mẹ thuộc tầng lớp lao động đều bị tiêu tốn cho học phí đại học của tôi."',
      referenceSegmentIndex: 16,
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
      explanation: 'In Segments 16 & 16: "After six months, I couldn\'t see the value in it. I had no idea what I wanted to do with my life, and no idea how college was going to help me figure it out. And here I was, spending all of the money my parents had saved their entire life."',
      explanationEn: 'In Segments 16 & 16: "After six months, I couldn\'t see the value in it. I had no idea what I wanted to do with my life, and no idea how college was going to help me figure it out. And here I was, spending all of the money my parents had saved their entire life."',
      explanationVi: 'Trong câu 16 & 16: "Sau sáu tháng, tôi không thể nhìn thấy giá trị của việc đó. Tôi hoàn toàn không biết mình muốn làm gì với cuộc đời mình, và không biết đại học sẽ giúp tôi tìm ra hướng đi bằng cách nào. Và ở đây tôi lại đang tiêu tốn toàn bộ số tiền mà cha mẹ đã dành dụm suốt cả đời họ."',
      referenceSegmentIndex: 15,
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
      explanation: 'In Segment 19, Jobs concludes: "It was pretty scary at the time, but looking back it was one of the best decisions I ever made."',
      explanationEn: 'In Segment 19, Jobs concludes: "It was pretty scary at the time, but looking back it was one of the best decisions I ever made."',
      explanationVi: 'Trong câu 19, Jobs kết luận: "Lúc đó thật sự khá đáng sợ, nhưng nhìn lại thì đó là một trong những quyết định sáng suốt nhất mà tôi từng đưa ra."',
      referenceSegmentIndex: 19,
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
    durationSeconds: 904,
    durationFormatted: "15:04",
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
      "startTime": 7.47,
      "endTime": 10.37,
      "text": "This program is brought to you by Stanford University.",
      "translationVi": "Chương trình này do Đại học Stanford tài trợ.",
      "ipaUs": "/ðɪs ˈproʊɡræm ɪz brɔt tu ju baɪ ˈstænfərd ˌjunəˈvɜrsəti/",
      "properNouns": [
        "Stanford University"
      ],
      "keywords": [
        "program",
        "brought to you by",
        "Stanford University"
      ],
      "explanationAi": "Cấu trúc 'is brought to you by' thường dùng trong các chương trình phát thanh hoặc truyền hình để giới thiệu nhà tài trợ.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "This",
          "start": 7.47,
          "end": 7.716
        },
        {
          "word": "program",
          "start": 7.716,
          "end": 8.146
        },
        {
          "word": "is",
          "start": 8.146,
          "end": 8.269
        },
        {
          "word": "brought",
          "start": 8.269,
          "end": 8.699
        },
        {
          "word": "to",
          "start": 8.699,
          "end": 8.822
        },
        {
          "word": "you",
          "start": 8.822,
          "end": 9.006
        },
        {
          "word": "by",
          "start": 9.006,
          "end": 9.129
        },
        {
          "word": "Stanford",
          "start": 9.129,
          "end": 9.62
        },
        {
          "word": "University.",
          "start": 9.62,
          "end": 10.37
        }
      ]
    },
    {
      "orderIndex": 2,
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
      "wordTimings": [
        {
          "word": "Thank",
          "start": 22.39,
          "end": 26.08
        },
        {
          "word": "you.",
          "start": 26.08,
          "end": 26.69
        },
        {
          "word": "I",
          "start": 26.69,
          "end": 27.31
        },
        {
          "word": "am",
          "start": 27.31,
          "end": 27.92
        },
        {
          "word": "honored",
          "start": 27.92,
          "end": 28.24
        },
        {
          "word": "to",
          "start": 28.24,
          "end": 28.4
        },
        {
          "word": "be",
          "start": 28.4,
          "end": 28.56
        },
        {
          "word": "with",
          "start": 28.56,
          "end": 28.68
        },
        {
          "word": "you",
          "start": 28.68,
          "end": 28.8
        },
        {
          "word": "today",
          "start": 28.8,
          "end": 29.02
        },
        {
          "word": "at",
          "start": 29.02,
          "end": 29.24
        },
        {
          "word": "your",
          "start": 29.24,
          "end": 29.4
        },
        {
          "word": "commencement",
          "start": 29.4,
          "end": 30
        },
        {
          "word": "from",
          "start": 30,
          "end": 30.12
        },
        {
          "word": "one",
          "start": 30.12,
          "end": 30.2
        },
        {
          "word": "of",
          "start": 30.2,
          "end": 30.32
        },
        {
          "word": "the",
          "start": 30.32,
          "end": 30.4
        },
        {
          "word": "finest",
          "start": 30.4,
          "end": 30.84
        },
        {
          "word": "universities",
          "start": 30.84,
          "end": 31.4
        },
        {
          "word": "in",
          "start": 31.4,
          "end": 31.52
        },
        {
          "word": "the",
          "start": 31.52,
          "end": 32.2
        },
        {
          "word": "world.",
          "start": 32.2,
          "end": 32.88
        }
      ]
    },
    {
      "orderIndex": 3,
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
      "wordTimings": [
        {
          "word": "Truth",
          "start": 35.46,
          "end": 36.2
        },
        {
          "word": "be",
          "start": 36.2,
          "end": 37.4
        },
        {
          "word": "told,",
          "start": 37.4,
          "end": 38.6
        },
        {
          "word": "I",
          "start": 38.6,
          "end": 38.72
        },
        {
          "word": "never",
          "start": 38.72,
          "end": 38.96
        },
        {
          "word": "graduated",
          "start": 38.96,
          "end": 39.44
        },
        {
          "word": "from",
          "start": 39.44,
          "end": 40.24
        },
        {
          "word": "college,",
          "start": 40.24,
          "end": 41.24
        },
        {
          "word": "and",
          "start": 41.24,
          "end": 42.32
        },
        {
          "word": "this",
          "start": 42.32,
          "end": 42.44
        },
        {
          "word": "is",
          "start": 42.44,
          "end": 42.6
        },
        {
          "word": "the",
          "start": 42.6,
          "end": 42.76
        },
        {
          "word": "closest",
          "start": 42.76,
          "end": 43.32
        },
        {
          "word": "I've",
          "start": 43.32,
          "end": 43.52
        },
        {
          "word": "ever",
          "start": 43.52,
          "end": 43.72
        },
        {
          "word": "gotten",
          "start": 43.72,
          "end": 43.96
        },
        {
          "word": "to",
          "start": 43.96,
          "end": 44.12
        },
        {
          "word": "a",
          "start": 44.12,
          "end": 44.28
        },
        {
          "word": "college",
          "start": 44.28,
          "end": 45.18
        },
        {
          "word": "graduation.",
          "start": 45.18,
          "end": 46.07
        }
      ]
    },
    {
      "orderIndex": 4,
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
      "wordTimings": [
        {
          "word": "Today",
          "start": 47.82,
          "end": 48.64
        },
        {
          "word": "I",
          "start": 48.64,
          "end": 48.72
        },
        {
          "word": "want",
          "start": 48.72,
          "end": 48.84
        },
        {
          "word": "to",
          "start": 48.84,
          "end": 49
        },
        {
          "word": "tell",
          "start": 49,
          "end": 49.16
        },
        {
          "word": "you",
          "start": 49.16,
          "end": 49.36
        },
        {
          "word": "three",
          "start": 49.36,
          "end": 49.6
        },
        {
          "word": "stories",
          "start": 49.6,
          "end": 49.92
        },
        {
          "word": "from",
          "start": 49.92,
          "end": 50.12
        },
        {
          "word": "my",
          "start": 50.12,
          "end": 50.36
        },
        {
          "word": "life.",
          "start": 50.36,
          "end": 51.2
        },
        {
          "word": "That's",
          "start": 51.2,
          "end": 51.4
        },
        {
          "word": "it.",
          "start": 51.4,
          "end": 51.88
        },
        {
          "word": "No",
          "start": 51.88,
          "end": 52.08
        },
        {
          "word": "big",
          "start": 52.08,
          "end": 52.28
        },
        {
          "word": "deal.",
          "start": 52.28,
          "end": 53.16
        },
        {
          "word": "Just",
          "start": 53.16,
          "end": 53.4
        },
        {
          "word": "three",
          "start": 53.4,
          "end": 54.76
        },
        {
          "word": "stories.",
          "start": 54.76,
          "end": 54.99
        }
      ]
    },
    {
      "orderIndex": 5,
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
      "wordTimings": [
        {
          "word": "The",
          "start": 55.66,
          "end": 55.92
        },
        {
          "word": "first",
          "start": 55.92,
          "end": 56.32
        },
        {
          "word": "story",
          "start": 56.32,
          "end": 57.32
        },
        {
          "word": "is",
          "start": 57.32,
          "end": 57.48
        },
        {
          "word": "about",
          "start": 57.48,
          "end": 57.76
        },
        {
          "word": "connecting",
          "start": 57.76,
          "end": 58.16
        },
        {
          "word": "the",
          "start": 58.16,
          "end": 58.32
        },
        {
          "word": "dots.",
          "start": 58.32,
          "end": 59.56
        }
      ]
    },
    {
      "orderIndex": 6,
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
      "wordTimings": [
        {
          "word": "I",
          "start": 60.66,
          "end": 60.88
        },
        {
          "word": "dropped",
          "start": 60.88,
          "end": 61.2
        },
        {
          "word": "out",
          "start": 61.2,
          "end": 61.28
        },
        {
          "word": "of",
          "start": 61.28,
          "end": 61.4
        },
        {
          "word": "Reed",
          "start": 61.4,
          "end": 61.72
        },
        {
          "word": "College",
          "start": 61.72,
          "end": 62.44
        },
        {
          "word": "after",
          "start": 62.44,
          "end": 62.68
        },
        {
          "word": "the",
          "start": 62.68,
          "end": 62.8
        },
        {
          "word": "first",
          "start": 62.8,
          "end": 63.04
        },
        {
          "word": "6",
          "start": 63.04,
          "end": 63.28
        },
        {
          "word": "months,",
          "start": 63.28,
          "end": 63.84
        },
        {
          "word": "but",
          "start": 63.84,
          "end": 64
        },
        {
          "word": "then",
          "start": 64,
          "end": 64.12
        },
        {
          "word": "stayed",
          "start": 64.12,
          "end": 64.44
        },
        {
          "word": "around",
          "start": 64.44,
          "end": 64.68
        },
        {
          "word": "as",
          "start": 64.68,
          "end": 64.8
        },
        {
          "word": "a",
          "start": 64.8,
          "end": 65.08
        },
        {
          "word": "drop-in",
          "start": 65.08,
          "end": 65.36
        },
        {
          "word": "for",
          "start": 65.36,
          "end": 65.56
        },
        {
          "word": "another",
          "start": 65.56,
          "end": 65.84
        },
        {
          "word": "18",
          "start": 65.84,
          "end": 66.24
        },
        {
          "word": "months",
          "start": 66.24,
          "end": 66.48
        },
        {
          "word": "or",
          "start": 66.48,
          "end": 66.64
        },
        {
          "word": "so",
          "start": 66.64,
          "end": 66.92
        },
        {
          "word": "before",
          "start": 66.92,
          "end": 67.16
        },
        {
          "word": "I",
          "start": 67.16,
          "end": 67.28
        },
        {
          "word": "really",
          "start": 67.28,
          "end": 68.2
        },
        {
          "word": "quit.",
          "start": 68.2,
          "end": 68.87
        }
      ]
    },
    {
      "orderIndex": 7,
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
      "wordTimings": [
        {
          "word": "So",
          "start": 69.1,
          "end": 69.4
        },
        {
          "word": "why",
          "start": 69.4,
          "end": 69.52
        },
        {
          "word": "did",
          "start": 69.52,
          "end": 69.64
        },
        {
          "word": "I",
          "start": 69.64,
          "end": 69.8
        },
        {
          "word": "drop",
          "start": 69.8,
          "end": 71.16
        },
        {
          "word": "out?",
          "start": 71.16,
          "end": 72.16
        },
        {
          "word": "It",
          "start": 72.16,
          "end": 72.32
        },
        {
          "word": "started",
          "start": 72.32,
          "end": 72.72
        },
        {
          "word": "before",
          "start": 72.72,
          "end": 72.96
        },
        {
          "word": "I",
          "start": 72.96,
          "end": 73.08
        },
        {
          "word": "was",
          "start": 73.08,
          "end": 74.12
        },
        {
          "word": "born.",
          "start": 74.12,
          "end": 74.51
        }
      ]
    },
    {
      "orderIndex": 8,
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
      "wordTimings": [
        {
          "word": "My",
          "start": 75.02,
          "end": 75.32
        },
        {
          "word": "biological",
          "start": 75.32,
          "end": 75.96
        },
        {
          "word": "mother",
          "start": 75.96,
          "end": 76.76
        },
        {
          "word": "was",
          "start": 76.76,
          "end": 76.92
        },
        {
          "word": "a",
          "start": 76.92,
          "end": 77.08
        },
        {
          "word": "young,",
          "start": 77.08,
          "end": 77.4
        },
        {
          "word": "unwed",
          "start": 77.4,
          "end": 77.96
        },
        {
          "word": "graduate",
          "start": 77.96,
          "end": 78.4
        },
        {
          "word": "student,",
          "start": 78.4,
          "end": 79.12
        },
        {
          "word": "and",
          "start": 79.12,
          "end": 79.2
        },
        {
          "word": "she",
          "start": 79.2,
          "end": 79.4
        },
        {
          "word": "decided",
          "start": 79.4,
          "end": 79.76
        },
        {
          "word": "to",
          "start": 79.76,
          "end": 79.88
        },
        {
          "word": "put",
          "start": 79.88,
          "end": 80.04
        },
        {
          "word": "me",
          "start": 80.04,
          "end": 80.16
        },
        {
          "word": "up",
          "start": 80.16,
          "end": 80.28
        },
        {
          "word": "for",
          "start": 80.28,
          "end": 81.16
        },
        {
          "word": "adoption.",
          "start": 81.16,
          "end": 81.49
        }
      ]
    },
    {
      "orderIndex": 9,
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
      "wordTimings": [
        {
          "word": "She",
          "start": 82.06,
          "end": 82.36
        },
        {
          "word": "felt",
          "start": 82.36,
          "end": 82.8
        },
        {
          "word": "very",
          "start": 82.8,
          "end": 83.2
        },
        {
          "word": "strongly",
          "start": 83.2,
          "end": 83.52
        },
        {
          "word": "that",
          "start": 83.52,
          "end": 83.64
        },
        {
          "word": "I",
          "start": 83.64,
          "end": 83.72
        },
        {
          "word": "should",
          "start": 83.72,
          "end": 83.88
        },
        {
          "word": "be",
          "start": 83.88,
          "end": 84.08
        },
        {
          "word": "adopted",
          "start": 84.08,
          "end": 84.52
        },
        {
          "word": "by",
          "start": 84.52,
          "end": 84.72
        },
        {
          "word": "college",
          "start": 84.72,
          "end": 85.12
        },
        {
          "word": "graduates,",
          "start": 85.12,
          "end": 86
        },
        {
          "word": "so",
          "start": 86,
          "end": 86.2
        },
        {
          "word": "everything",
          "start": 86.2,
          "end": 86.52
        },
        {
          "word": "was",
          "start": 86.52,
          "end": 86.68
        },
        {
          "word": "all",
          "start": 86.68,
          "end": 86.88
        },
        {
          "word": "set",
          "start": 86.88,
          "end": 87.6
        },
        {
          "word": "for",
          "start": 87.6,
          "end": 87.76
        },
        {
          "word": "me",
          "start": 87.76,
          "end": 87.88
        },
        {
          "word": "to",
          "start": 87.88,
          "end": 88
        },
        {
          "word": "be",
          "start": 88,
          "end": 88.16
        },
        {
          "word": "adopted",
          "start": 88.16,
          "end": 88.48
        },
        {
          "word": "at",
          "start": 88.48,
          "end": 88.64
        },
        {
          "word": "birth",
          "start": 88.64,
          "end": 89
        },
        {
          "word": "by",
          "start": 89,
          "end": 89.08
        },
        {
          "word": "a",
          "start": 89.08,
          "end": 89.2
        },
        {
          "word": "lawyer",
          "start": 89.2,
          "end": 89.64
        },
        {
          "word": "and",
          "start": 89.64,
          "end": 89.96
        },
        {
          "word": "his",
          "start": 89.96,
          "end": 90.72
        },
        {
          "word": "wife.",
          "start": 90.72,
          "end": 91.24
        }
      ]
    },
    {
      "orderIndex": 10,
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
      "wordTimings": [
        {
          "word": "Except",
          "start": 91.62,
          "end": 92.04
        },
        {
          "word": "that",
          "start": 92.04,
          "end": 92.16
        },
        {
          "word": "when",
          "start": 92.16,
          "end": 92.32
        },
        {
          "word": "I",
          "start": 92.32,
          "end": 92.52
        },
        {
          "word": "popped",
          "start": 92.52,
          "end": 92.84
        },
        {
          "word": "out,",
          "start": 92.84,
          "end": 93.48
        },
        {
          "word": "they",
          "start": 93.48,
          "end": 93.64
        },
        {
          "word": "decided",
          "start": 93.64,
          "end": 94
        },
        {
          "word": "at",
          "start": 94,
          "end": 94.12
        },
        {
          "word": "the",
          "start": 94.12,
          "end": 94.32
        },
        {
          "word": "last",
          "start": 94.32,
          "end": 94.52
        },
        {
          "word": "minute",
          "start": 94.52,
          "end": 95.04
        },
        {
          "word": "that",
          "start": 95.04,
          "end": 95.16
        },
        {
          "word": "they",
          "start": 95.16,
          "end": 95.32
        },
        {
          "word": "really",
          "start": 95.32,
          "end": 95.48
        },
        {
          "word": "wanted",
          "start": 95.48,
          "end": 95.76
        },
        {
          "word": "a",
          "start": 95.76,
          "end": 96.64
        },
        {
          "word": "girl.",
          "start": 96.64,
          "end": 97.54
        }
      ]
    },
    {
      "orderIndex": 11,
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
      "wordTimings": [
        {
          "word": "So",
          "start": 97.66,
          "end": 97.92
        },
        {
          "word": "my",
          "start": 97.92,
          "end": 98.12
        },
        {
          "word": "parents,",
          "start": 98.12,
          "end": 98.64
        },
        {
          "word": "who",
          "start": 98.64,
          "end": 98.76
        },
        {
          "word": "were",
          "start": 98.76,
          "end": 98.88
        },
        {
          "word": "on",
          "start": 98.88,
          "end": 98.96
        },
        {
          "word": "a",
          "start": 98.96,
          "end": 99.08
        },
        {
          "word": "waiting",
          "start": 99.08,
          "end": 99.44
        },
        {
          "word": "list,",
          "start": 99.44,
          "end": 100
        },
        {
          "word": "got",
          "start": 100,
          "end": 100.12
        },
        {
          "word": "a",
          "start": 100.12,
          "end": 100.28
        },
        {
          "word": "call",
          "start": 100.28,
          "end": 100.56
        },
        {
          "word": "in",
          "start": 100.56,
          "end": 100.68
        },
        {
          "word": "the",
          "start": 100.68,
          "end": 100.76
        },
        {
          "word": "middle",
          "start": 100.76,
          "end": 101
        },
        {
          "word": "of",
          "start": 101,
          "end": 101.08
        },
        {
          "word": "the",
          "start": 101.08,
          "end": 101.24
        },
        {
          "word": "night",
          "start": 101.24,
          "end": 102.16
        },
        {
          "word": "asking:",
          "start": 102.16,
          "end": 102.6
        },
        {
          "word": "'We",
          "start": 102.6,
          "end": 103.04
        },
        {
          "word": "have",
          "start": 103.04,
          "end": 103.48
        },
        {
          "word": "an",
          "start": 103.48,
          "end": 103.68
        },
        {
          "word": "unexpected",
          "start": 103.68,
          "end": 104.36
        },
        {
          "word": "baby",
          "start": 104.36,
          "end": 104.72
        },
        {
          "word": "boy;",
          "start": 104.72,
          "end": 105.44
        },
        {
          "word": "do",
          "start": 105.44,
          "end": 105.6
        },
        {
          "word": "you",
          "start": 105.6,
          "end": 105.68
        },
        {
          "word": "want",
          "start": 105.68,
          "end": 106.32
        },
        {
          "word": "him?'",
          "start": 106.32,
          "end": 107.06
        }
      ]
    },
    {
      "orderIndex": 12,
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
      "wordTimings": [
        {
          "word": "They",
          "start": 107.22,
          "end": 107.48
        },
        {
          "word": "said:",
          "start": 107.48,
          "end": 108.24
        },
        {
          "word": "'Of",
          "start": 108.24,
          "end": 109.76
        },
        {
          "word": "course.'",
          "start": 109.76,
          "end": 110.76
        },
        {
          "word": "My",
          "start": 110.76,
          "end": 110.96
        },
        {
          "word": "biological",
          "start": 110.96,
          "end": 111.56
        },
        {
          "word": "mother",
          "start": 111.56,
          "end": 112.36
        },
        {
          "word": "later",
          "start": 112.36,
          "end": 112.57
        },
        {
          "word": "found",
          "start": 112.57,
          "end": 112.79
        },
        {
          "word": "out",
          "start": 112.79,
          "end": 113
        },
        {
          "word": "that",
          "start": 113,
          "end": 113.16
        },
        {
          "word": "my",
          "start": 113.16,
          "end": 113.32
        },
        {
          "word": "mother",
          "start": 113.32,
          "end": 113.6
        },
        {
          "word": "had",
          "start": 113.6,
          "end": 113.72
        },
        {
          "word": "never",
          "start": 113.72,
          "end": 114.08
        },
        {
          "word": "graduated",
          "start": 114.08,
          "end": 114.56
        },
        {
          "word": "from",
          "start": 114.56,
          "end": 114.8
        },
        {
          "word": "college",
          "start": 114.8,
          "end": 115.72
        },
        {
          "word": "and",
          "start": 115.72,
          "end": 115.84
        },
        {
          "word": "that",
          "start": 115.84,
          "end": 116
        },
        {
          "word": "my",
          "start": 116,
          "end": 116.2
        },
        {
          "word": "father",
          "start": 116.2,
          "end": 116.44
        },
        {
          "word": "had",
          "start": 116.44,
          "end": 116.6
        },
        {
          "word": "never",
          "start": 116.6,
          "end": 116.88
        },
        {
          "word": "graduated",
          "start": 116.88,
          "end": 117.36
        },
        {
          "word": "from",
          "start": 117.36,
          "end": 117.52
        },
        {
          "word": "high",
          "start": 117.52,
          "end": 117.92
        },
        {
          "word": "school.",
          "start": 117.92,
          "end": 118.61
        }
      ]
    },
    {
      "orderIndex": 13,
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
      "wordTimings": [
        {
          "word": "She",
          "start": 118.82,
          "end": 119.16
        },
        {
          "word": "refused",
          "start": 119.16,
          "end": 119.6
        },
        {
          "word": "to",
          "start": 119.6,
          "end": 119.96
        },
        {
          "word": "sign",
          "start": 119.96,
          "end": 120.32
        },
        {
          "word": "the",
          "start": 120.32,
          "end": 120.44
        },
        {
          "word": "final",
          "start": 120.44,
          "end": 120.8
        },
        {
          "word": "adoption",
          "start": 120.8,
          "end": 122.2
        },
        {
          "word": "papers.",
          "start": 122.2,
          "end": 123.2
        },
        {
          "word": "She",
          "start": 123.2,
          "end": 123.4
        },
        {
          "word": "only",
          "start": 123.4,
          "end": 123.64
        },
        {
          "word": "relented",
          "start": 123.64,
          "end": 124.12
        },
        {
          "word": "a",
          "start": 124.12,
          "end": 124.24
        },
        {
          "word": "few",
          "start": 124.24,
          "end": 124.4
        },
        {
          "word": "months",
          "start": 124.4,
          "end": 124.68
        },
        {
          "word": "later",
          "start": 124.68,
          "end": 125.08
        },
        {
          "word": "when",
          "start": 125.08,
          "end": 125.28
        },
        {
          "word": "my",
          "start": 125.28,
          "end": 125.48
        },
        {
          "word": "parents",
          "start": 125.48,
          "end": 126.08
        },
        {
          "word": "promised",
          "start": 126.08,
          "end": 126.92
        },
        {
          "word": "that",
          "start": 126.92,
          "end": 127.08
        },
        {
          "word": "I",
          "start": 127.08,
          "end": 127.2
        },
        {
          "word": "would",
          "start": 127.2,
          "end": 127.4
        },
        {
          "word": "go",
          "start": 127.4,
          "end": 127.52
        },
        {
          "word": "to",
          "start": 127.52,
          "end": 128.2
        },
        {
          "word": "college.",
          "start": 128.2,
          "end": 129.72
        }
      ]
    },
    {
      "orderIndex": 14,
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
      "wordTimings": [
        {
          "word": "This",
          "start": 129.87,
          "end": 130.07
        },
        {
          "word": "was",
          "start": 130.07,
          "end": 130.27
        },
        {
          "word": "the",
          "start": 130.27,
          "end": 130.48
        },
        {
          "word": "start",
          "start": 130.48,
          "end": 130.68
        },
        {
          "word": "in",
          "start": 130.68,
          "end": 130.84
        },
        {
          "word": "my",
          "start": 130.84,
          "end": 132.39
        },
        {
          "word": "life.",
          "start": 132.39,
          "end": 132.45
        }
      ]
    },
    {
      "orderIndex": 15,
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
      "wordTimings": [
        {
          "word": "And",
          "start": 132.57,
          "end": 133.92
        },
        {
          "word": "17",
          "start": 133.92,
          "end": 134.44
        },
        {
          "word": "years",
          "start": 134.44,
          "end": 134.68
        },
        {
          "word": "later",
          "start": 134.68,
          "end": 135.4
        },
        {
          "word": "I",
          "start": 135.4,
          "end": 135.52
        },
        {
          "word": "did",
          "start": 135.52,
          "end": 135.68
        },
        {
          "word": "go",
          "start": 135.68,
          "end": 135.88
        },
        {
          "word": "to",
          "start": 135.88,
          "end": 136.36
        },
        {
          "word": "college,",
          "start": 136.36,
          "end": 137.36
        },
        {
          "word": "but",
          "start": 137.36,
          "end": 137.48
        },
        {
          "word": "I",
          "start": 137.48,
          "end": 137.64
        },
        {
          "word": "naively",
          "start": 137.64,
          "end": 138.12
        },
        {
          "word": "chose",
          "start": 138.12,
          "end": 138.4
        },
        {
          "word": "a",
          "start": 138.4,
          "end": 138.6
        },
        {
          "word": "college",
          "start": 138.6,
          "end": 139.16
        },
        {
          "word": "that",
          "start": 139.16,
          "end": 139.28
        },
        {
          "word": "was",
          "start": 139.28,
          "end": 139.52
        },
        {
          "word": "almost",
          "start": 139.52,
          "end": 139.88
        },
        {
          "word": "as",
          "start": 139.88,
          "end": 140.08
        },
        {
          "word": "expensive",
          "start": 140.08,
          "end": 140.52
        },
        {
          "word": "as",
          "start": 140.52,
          "end": 141.32
        },
        {
          "word": "Stanford,",
          "start": 141.32,
          "end": 142.32
        },
        {
          "word": "and",
          "start": 142.32,
          "end": 142.48
        },
        {
          "word": "all",
          "start": 142.48,
          "end": 142.68
        },
        {
          "word": "of",
          "start": 142.68,
          "end": 142.84
        },
        {
          "word": "my",
          "start": 142.84,
          "end": 143
        },
        {
          "word": "working-class",
          "start": 143,
          "end": 143.72
        },
        {
          "word": "parents'",
          "start": 143.72,
          "end": 144.12
        },
        {
          "word": "savings",
          "start": 144.12,
          "end": 144.52
        },
        {
          "word": "were",
          "start": 144.52,
          "end": 144.68
        },
        {
          "word": "being",
          "start": 144.68,
          "end": 144.92
        },
        {
          "word": "spent",
          "start": 144.92,
          "end": 145.24
        },
        {
          "word": "on",
          "start": 145.24,
          "end": 145.4
        },
        {
          "word": "my",
          "start": 145.4,
          "end": 145.56
        },
        {
          "word": "college",
          "start": 145.56,
          "end": 146.4
        },
        {
          "word": "tuition.",
          "start": 146.4,
          "end": 146.92
        }
      ]
    },
    {
      "orderIndex": 16,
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
      "wordTimings": [
        {
          "word": "After",
          "start": 147.3,
          "end": 147.72
        },
        {
          "word": "six",
          "start": 147.72,
          "end": 148
        },
        {
          "word": "months,",
          "start": 148,
          "end": 148.68
        },
        {
          "word": "I",
          "start": 148.68,
          "end": 148.8
        },
        {
          "word": "couldn't",
          "start": 148.8,
          "end": 149
        },
        {
          "word": "see",
          "start": 149,
          "end": 149.2
        },
        {
          "word": "the",
          "start": 149.2,
          "end": 149.32
        },
        {
          "word": "value",
          "start": 149.32,
          "end": 149.6
        },
        {
          "word": "in",
          "start": 149.6,
          "end": 149.68
        },
        {
          "word": "it.",
          "start": 149.68,
          "end": 150.6
        },
        {
          "word": "I",
          "start": 150.6,
          "end": 150.72
        },
        {
          "word": "had",
          "start": 150.72,
          "end": 150.88
        },
        {
          "word": "no",
          "start": 150.88,
          "end": 151.12
        },
        {
          "word": "idea",
          "start": 151.12,
          "end": 151.4
        },
        {
          "word": "what",
          "start": 151.4,
          "end": 151.52
        },
        {
          "word": "I",
          "start": 151.52,
          "end": 151.6
        },
        {
          "word": "wanted",
          "start": 151.6,
          "end": 151.84
        },
        {
          "word": "to",
          "start": 151.84,
          "end": 151.96
        },
        {
          "word": "do",
          "start": 151.96,
          "end": 152.12
        },
        {
          "word": "with",
          "start": 152.12,
          "end": 152.32
        },
        {
          "word": "my",
          "start": 152.32,
          "end": 152.52
        },
        {
          "word": "life,",
          "start": 152.52,
          "end": 153.28
        },
        {
          "word": "and",
          "start": 153.28,
          "end": 153.48
        },
        {
          "word": "no",
          "start": 153.48,
          "end": 153.68
        },
        {
          "word": "idea",
          "start": 153.68,
          "end": 154
        },
        {
          "word": "how",
          "start": 154,
          "end": 154.28
        },
        {
          "word": "college",
          "start": 154.28,
          "end": 154.64
        },
        {
          "word": "was",
          "start": 154.64,
          "end": 154.76
        },
        {
          "word": "going",
          "start": 154.76,
          "end": 154.92
        },
        {
          "word": "to",
          "start": 154.92,
          "end": 155.08
        },
        {
          "word": "help",
          "start": 155.08,
          "end": 155.24
        },
        {
          "word": "me",
          "start": 155.24,
          "end": 155.36
        },
        {
          "word": "figure",
          "start": 155.36,
          "end": 155.6
        },
        {
          "word": "it",
          "start": 155.6,
          "end": 155.76
        },
        {
          "word": "out.",
          "start": 155.76,
          "end": 156.52
        }
      ]
    },
    {
      "orderIndex": 17,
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
      "wordTimings": [
        {
          "word": "And",
          "start": 156.75,
          "end": 156.88
        },
        {
          "word": "here",
          "start": 156.88,
          "end": 157.08
        },
        {
          "word": "I",
          "start": 157.08,
          "end": 157.28
        },
        {
          "word": "was,",
          "start": 157.28,
          "end": 157.88
        },
        {
          "word": "spending",
          "start": 157.88,
          "end": 158.12
        },
        {
          "word": "all",
          "start": 158.12,
          "end": 158.22
        },
        {
          "word": "of",
          "start": 158.22,
          "end": 158.32
        },
        {
          "word": "the",
          "start": 158.32,
          "end": 158.4
        },
        {
          "word": "money",
          "start": 158.4,
          "end": 158.64
        },
        {
          "word": "my",
          "start": 158.64,
          "end": 158.8
        },
        {
          "word": "parents",
          "start": 158.8,
          "end": 159.12
        },
        {
          "word": "had",
          "start": 159.12,
          "end": 159.28
        },
        {
          "word": "saved",
          "start": 159.28,
          "end": 159.6
        },
        {
          "word": "their",
          "start": 159.6,
          "end": 159.8
        },
        {
          "word": "entire",
          "start": 159.8,
          "end": 160.98
        },
        {
          "word": "life.",
          "start": 160.98,
          "end": 161.04
        }
      ]
    },
    {
      "orderIndex": 18,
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
      "wordTimings": [
        {
          "word": "So",
          "start": 162.3,
          "end": 162.56
        },
        {
          "word": "I",
          "start": 162.56,
          "end": 162.68
        },
        {
          "word": "decided",
          "start": 162.68,
          "end": 163.04
        },
        {
          "word": "to",
          "start": 163.04,
          "end": 163.2
        },
        {
          "word": "drop",
          "start": 163.2,
          "end": 163.52
        },
        {
          "word": "out",
          "start": 163.52,
          "end": 164.2
        },
        {
          "word": "and",
          "start": 164.2,
          "end": 164.4
        },
        {
          "word": "trust",
          "start": 164.4,
          "end": 164.76
        },
        {
          "word": "that",
          "start": 164.76,
          "end": 164.88
        },
        {
          "word": "it",
          "start": 164.88,
          "end": 165
        },
        {
          "word": "would",
          "start": 165,
          "end": 165.2
        },
        {
          "word": "all",
          "start": 165.2,
          "end": 165.4
        },
        {
          "word": "work",
          "start": 165.4,
          "end": 165.64
        },
        {
          "word": "out",
          "start": 165.64,
          "end": 166.4
        },
        {
          "word": "OK.",
          "start": 166.4,
          "end": 166.88
        }
      ]
    },
    {
      "orderIndex": 19,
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
      "wordTimings": [
        {
          "word": "It",
          "start": 167,
          "end": 167.48
        },
        {
          "word": "was",
          "start": 167.48,
          "end": 167.68
        },
        {
          "word": "pretty",
          "start": 167.68,
          "end": 167.96
        },
        {
          "word": "scary",
          "start": 167.96,
          "end": 168.32
        },
        {
          "word": "at",
          "start": 168.32,
          "end": 168.44
        },
        {
          "word": "the",
          "start": 168.44,
          "end": 168.64
        },
        {
          "word": "time,",
          "start": 168.64,
          "end": 169
        },
        {
          "word": "but",
          "start": 169,
          "end": 169.12
        },
        {
          "word": "looking",
          "start": 169.12,
          "end": 169.52
        },
        {
          "word": "back",
          "start": 169.52,
          "end": 170.12
        },
        {
          "word": "it",
          "start": 170.12,
          "end": 170.24
        },
        {
          "word": "was",
          "start": 170.24,
          "end": 170.36
        },
        {
          "word": "one",
          "start": 170.36,
          "end": 170.48
        },
        {
          "word": "of",
          "start": 170.48,
          "end": 170.6
        },
        {
          "word": "the",
          "start": 170.6,
          "end": 170.72
        },
        {
          "word": "best",
          "start": 170.72,
          "end": 170.92
        },
        {
          "word": "decisions",
          "start": 170.92,
          "end": 171.36
        },
        {
          "word": "I",
          "start": 171.36,
          "end": 171.48
        },
        {
          "word": "ever",
          "start": 171.48,
          "end": 172.89
        },
        {
          "word": "made.",
          "start": 172.89,
          "end": 172.95
        }
      ]
    },
    {
      "orderIndex": 20,
      "startTime": 174.08,
      "endTime": 179.48,
      "text": "The minute I dropped out I could stop taking the required classes that didn't interest me,",
      "translationVi": "Ngay phút tôi bỏ học, tôi có thể ngừng tham gia các lớp học bắt buộc không làm tôi hứng thú,",
      "ipaUs": "/ðə ˈmɪnɪt aɪ drɑpt aʊt aɪ kʊd stɑp ˈteɪkɪŋ ðə rɪˈkwaɪərd ˈklæsɪz ðæt ˈdɪdnt ˈɪntrəst mi/",
      "properNouns": [],
      "keywords": [
        "dropped out",
        "required classes",
        "interest"
      ],
      "explanationAi": "Cụm từ 'the minute' có chức năng như liên từ, mang ý nghĩa 'ngay khi/ngay khoảnh khắc'.",
      "tokenCount": 16,
      "wordTimings": [
        {
          "word": "The",
          "start": 174.08,
          "end": 174.297
        },
        {
          "word": "minute",
          "start": 174.297,
          "end": 174.731
        },
        {
          "word": "I",
          "start": 174.731,
          "end": 174.818
        },
        {
          "word": "dropped",
          "start": 174.818,
          "end": 175.325
        },
        {
          "word": "out",
          "start": 175.325,
          "end": 175.542
        },
        {
          "word": "I",
          "start": 175.542,
          "end": 175.629
        },
        {
          "word": "could",
          "start": 175.629,
          "end": 175.991
        },
        {
          "word": "stop",
          "start": 175.991,
          "end": 176.281
        },
        {
          "word": "taking",
          "start": 176.281,
          "end": 176.715
        },
        {
          "word": "the",
          "start": 176.715,
          "end": 176.932
        },
        {
          "word": "required",
          "start": 176.932,
          "end": 177.511
        },
        {
          "word": "classes",
          "start": 177.511,
          "end": 178.018
        },
        {
          "word": "that",
          "start": 178.018,
          "end": 178.307
        },
        {
          "word": "didn't",
          "start": 178.307,
          "end": 178.669
        },
        {
          "word": "interest",
          "start": 178.669,
          "end": 179.248
        },
        {
          "word": "me,",
          "start": 179.248,
          "end": 179.48
        }
      ]
    },
    {
      "orderIndex": 21,
      "startTime": 179.74,
      "endTime": 183.6,
      "text": "and begin dropping in on the ones that looked interesting.",
      "translationVi": "và bắt đầu ghé vào dự thính những lớp trông có vẻ thú vị.",
      "ipaUs": "/ænd bɪˈɡɪn ˈdrɑpɪŋ ɪn ɑn ðə wʌnz ðæt lʊkt ˈɪntrəstɪŋ/",
      "properNouns": [],
      "keywords": [
        "dropping in on",
        "interesting"
      ],
      "explanationAi": "Cụm động từ 'drop in on' có nghĩa là ghé thăm hoặc tham gia một cách không chính thức.",
      "tokenCount": 10,
      "wordTimings": [
        {
          "word": "and",
          "start": 179.74,
          "end": 179.971
        },
        {
          "word": "begin",
          "start": 179.971,
          "end": 180.355
        },
        {
          "word": "dropping",
          "start": 180.355,
          "end": 180.97
        },
        {
          "word": "in",
          "start": 180.97,
          "end": 181.124
        },
        {
          "word": "on",
          "start": 181.124,
          "end": 181.278
        },
        {
          "word": "the",
          "start": 181.278,
          "end": 181.509
        },
        {
          "word": "ones",
          "start": 181.509,
          "end": 181.816
        },
        {
          "word": "that",
          "start": 181.816,
          "end": 182.124
        },
        {
          "word": "looked",
          "start": 182.124,
          "end": 182.585
        },
        {
          "word": "interesting.",
          "start": 182.585,
          "end": 183.6
        }
      ]
    },
    {
      "orderIndex": 22,
      "startTime": 184.76,
      "endTime": 186.01,
      "text": "It wasn't all romantic.",
      "translationVi": "Mọi chuyện không toàn là màu hồng đâu.",
      "ipaUs": "/ɪt ˈwɑzənt ɔl roʊˈmæntɪk/",
      "properNouns": [],
      "keywords": [
        "romantic"
      ],
      "explanationAi": "Từ 'romantic' ở đây mang nghĩa lý tưởng hóa, lãng mạn hóa, chỉ những khó khăn thực tế phía sau.",
      "tokenCount": 4,
      "wordTimings": [
        {
          "word": "It",
          "start": 184.76,
          "end": 184.884
        },
        {
          "word": "wasn't",
          "start": 184.884,
          "end": 185.193
        },
        {
          "word": "all",
          "start": 185.193,
          "end": 185.379
        },
        {
          "word": "romantic.",
          "start": 185.379,
          "end": 186.01
        }
      ]
    },
    {
      "orderIndex": 23,
      "startTime": 186.1,
      "endTime": 188.08,
      "text": "I didn't have a dorm room,",
      "translationVi": "Tôi không có phòng ký túc xá,",
      "ipaUs": "/aɪ ˈdɪdnt hæv ə dɔrm rum/",
      "properNouns": [],
      "keywords": [
        "dorm room"
      ],
      "explanationAi": "'Dorm room' là từ viết tắt phổ biến của dormitory room (phòng ký túc xá sinh viên).",
      "tokenCount": 6,
      "wordTimings": [
        {
          "word": "I",
          "start": 186.1,
          "end": 186.215
        },
        {
          "word": "didn't",
          "start": 186.215,
          "end": 186.696
        },
        {
          "word": "have",
          "start": 186.696,
          "end": 187.08
        },
        {
          "word": "a",
          "start": 187.08,
          "end": 187.196
        },
        {
          "word": "dorm",
          "start": 187.196,
          "end": 187.58
        },
        {
          "word": "room,",
          "start": 187.58,
          "end": 188.08
        }
      ]
    },
    {
      "orderIndex": 24,
      "startTime": 188.17,
      "endTime": 190.5,
      "text": "so I slept on the floor in friends' rooms,",
      "translationVi": "nên tôi ngủ trên sàn ở phòng của những người bạn,",
      "ipaUs": "/soʊ aɪ slɛpt ɑn ðə flɔr ɪn frɛndz rumz/",
      "properNouns": [],
      "keywords": [
        "slept on the floor",
        "friends' rooms"
      ],
      "explanationAi": "Chú ý vị trí dấu nháy đơn trong 'friends'' thể hiện sở hữu cách của danh từ số nhiều tận cùng bằng s.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "so",
          "start": 188.17,
          "end": 188.31
        },
        {
          "word": "I",
          "start": 188.31,
          "end": 188.393
        },
        {
          "word": "slept",
          "start": 188.393,
          "end": 188.742
        },
        {
          "word": "on",
          "start": 188.742,
          "end": 188.882
        },
        {
          "word": "the",
          "start": 188.882,
          "end": 189.091
        },
        {
          "word": "floor",
          "start": 189.091,
          "end": 189.44
        },
        {
          "word": "in",
          "start": 189.44,
          "end": 189.579
        },
        {
          "word": "friends'",
          "start": 189.579,
          "end": 190.067
        },
        {
          "word": "rooms,",
          "start": 190.067,
          "end": 190.5
        }
      ]
    },
    {
      "orderIndex": 25,
      "startTime": 190.59,
      "endTime": 194.18,
      "text": "I returned coke bottles for the 5 cent deposits to buy food with,",
      "translationVi": "Tôi trả lại những vỏ chai coca để lấy tiền đặt cọc 5 xu mua đồ ăn,",
      "ipaUs": "/aɪ rɪˈtɜrnd koʊk ˈbɑtəlz fɔr ðə faɪv sɛnt dɪˈpɑsɪts tu baɪ fud wɪð/",
      "properNouns": [
        "Coke"
      ],
      "keywords": [
        "returned",
        "deposits",
        "buy food"
      ],
      "explanationAi": "Từ 'deposit' ở đây chỉ khoản tiền đặt cọc vỏ chai mà người mua sẽ được hoàn lại khi trả vỏ.",
      "tokenCount": 13,
      "wordTimings": [
        {
          "word": "I",
          "start": 190.59,
          "end": 190.67
        },
        {
          "word": "returned",
          "start": 190.67,
          "end": 191.206
        },
        {
          "word": "coke",
          "start": 191.206,
          "end": 191.474
        },
        {
          "word": "bottles",
          "start": 191.474,
          "end": 191.943
        },
        {
          "word": "for",
          "start": 191.943,
          "end": 192.144
        },
        {
          "word": "the",
          "start": 192.144,
          "end": 192.345
        },
        {
          "word": "5",
          "start": 192.345,
          "end": 192.425
        },
        {
          "word": "cent",
          "start": 192.425,
          "end": 192.693
        },
        {
          "word": "deposits",
          "start": 192.693,
          "end": 193.229
        },
        {
          "word": "to",
          "start": 193.229,
          "end": 193.363
        },
        {
          "word": "buy",
          "start": 193.363,
          "end": 193.564
        },
        {
          "word": "food",
          "start": 193.564,
          "end": 193.832
        },
        {
          "word": "with,",
          "start": 193.832,
          "end": 194.18
        }
      ]
    },
    {
      "orderIndex": 26,
      "startTime": 194.72,
      "endTime": 197.19,
      "text": "and I would walk the 7 miles across town every Sunday",
      "translationVi": "và tôi phải đi bộ 7 dặm băng qua thị trấn vào mỗi tối",
      "ipaUs": "/ænd aɪ wʊd wɔk ðə ˈsɛvən maɪlz əˈkrɔs taʊn ˈɛvri ˈsʌndeɪ/",
      "properNouns": [],
      "keywords": [
        "walk",
        "miles across town",
        "Sunday"
      ],
      "explanationAi": "Cấu trúc 'would + V' diễn tả một thói quen thường lặp lại trong quá khứ.",
      "tokenCount": 11,
      "wordTimings": [
        {
          "word": "and",
          "start": 194.72,
          "end": 194.891
        },
        {
          "word": "I",
          "start": 194.891,
          "end": 194.959
        },
        {
          "word": "would",
          "start": 194.959,
          "end": 195.244
        },
        {
          "word": "walk",
          "start": 195.244,
          "end": 195.471
        },
        {
          "word": "the",
          "start": 195.471,
          "end": 195.642
        },
        {
          "word": "7",
          "start": 195.642,
          "end": 195.71
        },
        {
          "word": "miles",
          "start": 195.71,
          "end": 195.995
        },
        {
          "word": "across",
          "start": 195.995,
          "end": 196.336
        },
        {
          "word": "town",
          "start": 196.336,
          "end": 196.564
        },
        {
          "word": "every",
          "start": 196.564,
          "end": 196.849
        },
        {
          "word": "Sunday",
          "start": 196.849,
          "end": 197.19
        }
      ]
    },
    {
      "orderIndex": 27,
      "startTime": 197.28,
      "endTime": 201.54,
      "text": "night to get one good meal a week at the Hare Krishna temple.",
      "translationVi": "chủ nhật để có được một bữa ăn ngon mỗi tuần tại đền thờ Hare Krishna.",
      "ipaUs": "/naɪt tu ɡɛt wʌn ɡʊd mil ə wik æt ðə hɛr ˈkrɪʃnə ˈtɛmpəl/",
      "properNouns": [
        "Hare Krishna"
      ],
      "keywords": [
        "good meal",
        "temple"
      ],
      "explanationAi": "Hare Krishna là một tổ chức tôn giáo quốc tế; các ngôi đền của họ thường cung cấp bữa ăn miễn phí.",
      "tokenCount": 13,
      "wordTimings": [
        {
          "word": "night",
          "start": 197.28,
          "end": 197.703
        },
        {
          "word": "to",
          "start": 197.703,
          "end": 197.872
        },
        {
          "word": "get",
          "start": 197.872,
          "end": 198.125
        },
        {
          "word": "one",
          "start": 198.125,
          "end": 198.379
        },
        {
          "word": "good",
          "start": 198.379,
          "end": 198.717
        },
        {
          "word": "meal",
          "start": 198.717,
          "end": 199.055
        },
        {
          "word": "a",
          "start": 199.055,
          "end": 199.156
        },
        {
          "word": "week",
          "start": 199.156,
          "end": 199.495
        },
        {
          "word": "at",
          "start": 199.495,
          "end": 199.664
        },
        {
          "word": "the",
          "start": 199.664,
          "end": 199.917
        },
        {
          "word": "Hare",
          "start": 199.917,
          "end": 200.255
        },
        {
          "word": "Krishna",
          "start": 200.255,
          "end": 200.847
        },
        {
          "word": "temple.",
          "start": 200.847,
          "end": 201.54
        }
      ]
    },
    {
      "orderIndex": 28,
      "startTime": 201.63,
      "endTime": 203.08,
      "text": "I loved it.",
      "translationVi": "Tôi rất thích điều đó.",
      "ipaUs": "/aɪ lʌvd ɪt/",
      "properNouns": [],
      "keywords": [
        "loved it"
      ],
      "explanationAi": "Câu ngắn gọn thể hiện thái độ lạc quan và tận hưởng cuộc sống khó khăn lúc bấy giờ.",
      "tokenCount": 3,
      "wordTimings": [
        {
          "word": "I",
          "start": 201.63,
          "end": 201.797
        },
        {
          "word": "loved",
          "start": 201.797,
          "end": 202.494
        },
        {
          "word": "it.",
          "start": 202.494,
          "end": 203.08
        }
      ]
    },
    {
      "orderIndex": 29,
      "startTime": 203.85,
      "endTime": 206.17,
      "text": "And much of what I stumbled into by following",
      "translationVi": "Và phần lớn những gì tôi vô tình vấp phải bằng cách đi theo",
      "ipaUs": "/ænd mʌtʃ ʌv wʌt aɪ ˈstʌmbəld ˈɪntu baɪ ˈfɑloʊɪŋ/",
      "properNouns": [],
      "keywords": [
        "stumbled into",
        "following"
      ],
      "explanationAi": "Cụm động từ 'stumble into' có nghĩa là tình cờ bước vào hoặc tình cờ gặp phải cái gì đó một cách bất ngờ.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "And",
          "start": 203.85,
          "end": 204.037
        },
        {
          "word": "much",
          "start": 204.037,
          "end": 204.287
        },
        {
          "word": "of",
          "start": 204.287,
          "end": 204.411
        },
        {
          "word": "what",
          "start": 204.411,
          "end": 204.661
        },
        {
          "word": "I",
          "start": 204.661,
          "end": 204.736
        },
        {
          "word": "stumbled",
          "start": 204.736,
          "end": 205.235
        },
        {
          "word": "into",
          "start": 205.235,
          "end": 205.484
        },
        {
          "word": "by",
          "start": 205.484,
          "end": 205.609
        },
        {
          "word": "following",
          "start": 205.609,
          "end": 206.17
        }
      ]
    },
    {
      "orderIndex": 30,
      "startTime": 206.26,
      "endTime": 209.6,
      "text": "my curiosity and intuition turned out to be priceless later on.",
      "translationVi": "sự tò mò và trực giác của tôi hóa ra lại vô giá về sau.",
      "ipaUs": "/maɪ ˌkjʊriˈɑsəti ænd ˌɪntuˈɪʃən tɜrnd aʊt tu bi ˈpraɪsləs ˈleɪtər ɑn/",
      "properNouns": [],
      "keywords": [
        "curiosity",
        "intuition",
        "priceless"
      ],
      "explanationAi": "'Turn out to be' diễn tả kết quả thực tế sau một quá trình; 'priceless' có nghĩa là vô giá, cực kỳ quý giá.",
      "tokenCount": 11,
      "wordTimings": [
        {
          "word": "my",
          "start": 206.26,
          "end": 206.383
        },
        {
          "word": "curiosity",
          "start": 206.383,
          "end": 206.938
        },
        {
          "word": "and",
          "start": 206.938,
          "end": 207.123
        },
        {
          "word": "intuition",
          "start": 207.123,
          "end": 207.677
        },
        {
          "word": "turned",
          "start": 207.677,
          "end": 208.047
        },
        {
          "word": "out",
          "start": 208.047,
          "end": 208.232
        },
        {
          "word": "to",
          "start": 208.232,
          "end": 208.355
        },
        {
          "word": "be",
          "start": 208.355,
          "end": 208.478
        },
        {
          "word": "priceless",
          "start": 208.478,
          "end": 209.033
        },
        {
          "word": "later",
          "start": 209.033,
          "end": 209.341
        },
        {
          "word": "on.",
          "start": 209.341,
          "end": 209.6
        }
      ]
    },
    {
      "orderIndex": 31,
      "startTime": 209.69,
      "endTime": 217.99,
      "text": "Let me give you one example: Reed College at that time offered perhaps the best calligraphy instruction in the country.",
      "translationVi": "Hãy để tôi cho bạn một ví dụ: Cao đẳng Reed lúc bấy giờ có lẽ cung cấp chương trình dạy viết chữ nghệ thuật tốt nhất cả nước.",
      "ipaUs": "/lɛt mi ɡɪv ju wʌn ɪɡˈzæmpəl: rid ˈkɑlɪʤ æt ðæt taɪm ˈɔfərd pəˈhæps ðə bɛst kəˈlɪɡrəfi ɪnˈstrʌkʃən ɪn ðə ˈkʌntri/",
      "properNouns": [
        "Reed College"
      ],
      "keywords": [
        "example",
        "Reed College",
        "calligraphy"
      ],
      "explanationAi": "'Calligraphy' là nghệ thuật viết chữ đẹp hoặc chữ thư pháp.",
      "tokenCount": 20,
      "wordTimings": [
        {
          "word": "Let",
          "start": 209.69,
          "end": 209.936
        },
        {
          "word": "me",
          "start": 209.936,
          "end": 210.099
        },
        {
          "word": "give",
          "start": 210.099,
          "end": 210.427
        },
        {
          "word": "you",
          "start": 210.427,
          "end": 210.672
        },
        {
          "word": "one",
          "start": 210.672,
          "end": 210.918
        },
        {
          "word": "example:",
          "start": 210.918,
          "end": 211.589
        },
        {
          "word": "Reed",
          "start": 211.589,
          "end": 211.916
        },
        {
          "word": "College",
          "start": 211.916,
          "end": 212.489
        },
        {
          "word": "at",
          "start": 212.489,
          "end": 212.653
        },
        {
          "word": "that",
          "start": 212.653,
          "end": 212.981
        },
        {
          "word": "time",
          "start": 212.981,
          "end": 213.308
        },
        {
          "word": "offered",
          "start": 213.308,
          "end": 213.881
        },
        {
          "word": "perhaps",
          "start": 213.881,
          "end": 214.454
        },
        {
          "word": "the",
          "start": 214.454,
          "end": 214.699
        },
        {
          "word": "best",
          "start": 214.699,
          "end": 215.027
        },
        {
          "word": "calligraphy",
          "start": 215.027,
          "end": 215.927
        },
        {
          "word": "instruction",
          "start": 215.927,
          "end": 216.828
        },
        {
          "word": "in",
          "start": 216.828,
          "end": 216.991
        },
        {
          "word": "the",
          "start": 216.991,
          "end": 217.237
        },
        {
          "word": "country.",
          "start": 217.237,
          "end": 217.99
        }
      ]
    },
    {
      "orderIndex": 32,
      "startTime": 218.35,
      "endTime": 225.11,
      "text": "Throughout the campus every poster, every label on every drawer, was beautifully hand calligraphed.",
      "translationVi": "Khắp khuôn viên trường, mọi tấm áp phích, mọi nhãn dán trên mỗi ngăn kéo đều được viết tay cực kỳ đẹp mắt.",
      "ipaUs": "/θruˈaʊt ðə ˈkæmpəs ˈɛvri ˈpoʊstər, ˈɛvri ˈleɪbəl ɑn ˈɛvri drɔr, wʌz ˈbjutəfəli hænd ˈkælɪɡræft/",
      "properNouns": [],
      "keywords": [
        "campus",
        "poster",
        "hand calligraphed"
      ],
      "explanationAi": "Từ 'calligraphed' được dùng như một động từ thể bị động, chỉ hành động viết chữ nghệ thuật.",
      "tokenCount": 14,
      "wordTimings": [
        {
          "word": "Throughout",
          "start": 218.35,
          "end": 219.122
        },
        {
          "word": "the",
          "start": 219.122,
          "end": 219.353
        },
        {
          "word": "campus",
          "start": 219.353,
          "end": 219.816
        },
        {
          "word": "every",
          "start": 219.816,
          "end": 220.202
        },
        {
          "word": "poster,",
          "start": 220.202,
          "end": 220.758
        },
        {
          "word": "every",
          "start": 220.758,
          "end": 221.144
        },
        {
          "word": "label",
          "start": 221.144,
          "end": 221.529
        },
        {
          "word": "on",
          "start": 221.529,
          "end": 221.684
        },
        {
          "word": "every",
          "start": 221.684,
          "end": 222.07
        },
        {
          "word": "drawer,",
          "start": 222.07,
          "end": 222.625
        },
        {
          "word": "was",
          "start": 222.625,
          "end": 222.857
        },
        {
          "word": "beautifully",
          "start": 222.857,
          "end": 223.706
        },
        {
          "word": "hand",
          "start": 223.706,
          "end": 224.014
        },
        {
          "word": "calligraphed.",
          "start": 224.014,
          "end": 225.11
        }
      ]
    },
    {
      "orderIndex": 33,
      "startTime": 225.39,
      "endTime": 228.89,
      "text": "Because I had dropped out and didn't have to take the normal classes,",
      "translationVi": "Vì tôi đã bỏ học và không phải học các lớp bình thường,",
      "ipaUs": "/bɪˈkɔz aɪ hæd drɑpt aʊt ænd ˈdɪdnt hæv tu teɪk ðə ˈnɔrməl ˈklæsɪz/",
      "properNouns": [],
      "keywords": [
        "dropped out",
        "normal classes"
      ],
      "explanationAi": "Mệnh đề nguyên nhân dùng 'because' để giải thích lý do tại sao nhân vật có sự tự do lựa chọn.",
      "tokenCount": 13,
      "wordTimings": [
        {
          "word": "Because",
          "start": 225.39,
          "end": 225.824
        },
        {
          "word": "I",
          "start": 225.824,
          "end": 225.899
        },
        {
          "word": "had",
          "start": 225.899,
          "end": 226.085
        },
        {
          "word": "dropped",
          "start": 226.085,
          "end": 226.519
        },
        {
          "word": "out",
          "start": 226.519,
          "end": 226.706
        },
        {
          "word": "and",
          "start": 226.706,
          "end": 226.892
        },
        {
          "word": "didn't",
          "start": 226.892,
          "end": 227.202
        },
        {
          "word": "have",
          "start": 227.202,
          "end": 227.45
        },
        {
          "word": "to",
          "start": 227.45,
          "end": 227.574
        },
        {
          "word": "take",
          "start": 227.574,
          "end": 227.823
        },
        {
          "word": "the",
          "start": 227.823,
          "end": 228.009
        },
        {
          "word": "normal",
          "start": 228.009,
          "end": 228.381
        },
        {
          "word": "classes,",
          "start": 228.381,
          "end": 228.89
        }
      ]
    },
    {
      "orderIndex": 34,
      "startTime": 229.73,
      "endTime": 232.68,
      "text": "I decided to take a calligraphy class to learn how to do this.",
      "translationVi": "Tôi quyết định tham gia một lớp học thư pháp để học cách làm việc đó.",
      "ipaUs": "/aɪ dɪˈsaɪdɪd tu teɪk ə kəˈlɪɡrəfi klæs tu lɜrn haʊ tu du ðɪs/",
      "properNouns": [],
      "keywords": [
        "decided",
        "calligraphy class",
        "learn"
      ],
      "explanationAi": "Cấu trúc 'decide to do something' thể hiện quyết định thực hiện một hành động cụ thể.",
      "tokenCount": 13,
      "wordTimings": [
        {
          "word": "I",
          "start": 229.73,
          "end": 229.799
        },
        {
          "word": "decided",
          "start": 229.799,
          "end": 230.199
        },
        {
          "word": "to",
          "start": 230.199,
          "end": 230.313
        },
        {
          "word": "take",
          "start": 230.313,
          "end": 230.542
        },
        {
          "word": "a",
          "start": 230.542,
          "end": 230.61
        },
        {
          "word": "calligraphy",
          "start": 230.61,
          "end": 231.239
        },
        {
          "word": "class",
          "start": 231.239,
          "end": 231.525
        },
        {
          "word": "to",
          "start": 231.525,
          "end": 231.639
        },
        {
          "word": "learn",
          "start": 231.639,
          "end": 231.925
        },
        {
          "word": "how",
          "start": 231.925,
          "end": 232.097
        },
        {
          "word": "to",
          "start": 232.097,
          "end": 232.211
        },
        {
          "word": "do",
          "start": 232.211,
          "end": 232.326
        },
        {
          "word": "this.",
          "start": 232.326,
          "end": 232.68
        }
      ]
    },
    {
      "orderIndex": 35,
      "startTime": 233.1,
      "endTime": 237.86,
      "text": "I learned about serif and san serif typefaces, about varying the amount of space",
      "translationVi": "Tôi đã học về kiểu chữ có chân và không chân, về việc thay đổi khoảng cách",
      "ipaUs": "/aɪ lɜrnd əˈbaʊt ˈsɛrɪf ænd sæn ˈsɛrɪf ˈtaɪpˌfeɪsɪz, əˈbaʊt ˈvɛriɪŋ ði əˈmaʊnt ʌv speɪs/",
      "properNouns": [
        "serif",
        "san serif"
      ],
      "keywords": [
        "typefaces",
        "varying",
        "space"
      ],
      "explanationAi": "'Serif' và 'san serif' (sans-serif) là hai thuật ngữ thiết kế đồ họa chỉ kiểu chữ có nét trang trí ở chân và không có.",
      "tokenCount": 14,
      "wordTimings": [
        {
          "word": "I",
          "start": 233.1,
          "end": 233.185
        },
        {
          "word": "learned",
          "start": 233.185,
          "end": 233.679
        },
        {
          "word": "about",
          "start": 233.679,
          "end": 234.032
        },
        {
          "word": "serif",
          "start": 234.032,
          "end": 234.385
        },
        {
          "word": "and",
          "start": 234.385,
          "end": 234.597
        },
        {
          "word": "san",
          "start": 234.597,
          "end": 234.809
        },
        {
          "word": "serif",
          "start": 234.809,
          "end": 235.162
        },
        {
          "word": "typefaces,",
          "start": 235.162,
          "end": 235.883
        },
        {
          "word": "about",
          "start": 235.883,
          "end": 236.236
        },
        {
          "word": "varying",
          "start": 236.236,
          "end": 236.73
        },
        {
          "word": "the",
          "start": 236.73,
          "end": 236.942
        },
        {
          "word": "amount",
          "start": 236.942,
          "end": 237.366
        },
        {
          "word": "of",
          "start": 237.366,
          "end": 237.507
        },
        {
          "word": "space",
          "start": 237.507,
          "end": 237.86
        }
      ]
    },
    {
      "orderIndex": 36,
      "startTime": 237.95,
      "endTime": 242.4,
      "text": "between different letter combinations, about what makes great typography great.",
      "translationVi": "giữa các tổ hợp chữ cái khác nhau, và về điều gì tạo nên kiểu chữ tuyệt vời.",
      "ipaUs": "/bɪˈtwin ˈdɪfərənt ˈlɛtər ˌkɑmbəˈneɪʃənz, əˈbaʊt wʌt meɪks ɡreɪt taɪˈpɑɡrəfi ɡreɪt/",
      "properNouns": [],
      "keywords": [
        "letter combinations",
        "typography"
      ],
      "explanationAi": "'Typography' là nghệ thuật và kỹ thuật sắp xếp kiểu chữ, phông chữ trong thiết kế in ấn hoặc kỹ thuật số.",
      "tokenCount": 10,
      "wordTimings": [
        {
          "word": "between",
          "start": 237.95,
          "end": 238.386
        },
        {
          "word": "different",
          "start": 238.386,
          "end": 238.947
        },
        {
          "word": "letter",
          "start": 238.947,
          "end": 239.321
        },
        {
          "word": "combinations,",
          "start": 239.321,
          "end": 240.144
        },
        {
          "word": "about",
          "start": 240.144,
          "end": 240.455
        },
        {
          "word": "what",
          "start": 240.455,
          "end": 240.705
        },
        {
          "word": "makes",
          "start": 240.705,
          "end": 241.016
        },
        {
          "word": "great",
          "start": 241.016,
          "end": 241.328
        },
        {
          "word": "typography",
          "start": 241.328,
          "end": 241.951
        },
        {
          "word": "great.",
          "start": 241.951,
          "end": 242.4
        }
      ]
    },
    {
      "orderIndex": 37,
      "startTime": 243.44,
      "endTime": 249.18,
      "text": "It was beautiful, historical, artistically subtle in a way that science can't capture,",
      "translationVi": "Nó thật đẹp đẽ, mang tính lịch sử, tinh tế về mặt nghệ thuật theo cách mà khoa học không thể nắm bắt,",
      "ipaUs": "/ɪt wʌz ˈbjutəfəl, hɪˈstɔrɪkəl, ɑrˈtɪstɪkli ˈsʌtəl ɪn ə weɪ ðæt ˈsaɪəns kænt ˈkæptʃər/",
      "properNouns": [],
      "keywords": [
        "artistically subtle",
        "capture"
      ],
      "explanationAi": "Cấu trúc 'in a way that...' diễn tả một cách thức mà một sự việc xảy ra, kết hợp với từ 'subtle' (tinh tế) tạo nên sắc thái biểu cảm cao.",
      "tokenCount": 13,
      "wordTimings": [
        {
          "word": "It",
          "start": 243.44,
          "end": 243.596
        },
        {
          "word": "was",
          "start": 243.596,
          "end": 243.829
        },
        {
          "word": "beautiful,",
          "start": 243.829,
          "end": 244.622
        },
        {
          "word": "historical,",
          "start": 244.622,
          "end": 245.493
        },
        {
          "word": "artistically",
          "start": 245.493,
          "end": 246.427
        },
        {
          "word": "subtle",
          "start": 246.427,
          "end": 246.893
        },
        {
          "word": "in",
          "start": 246.893,
          "end": 247.049
        },
        {
          "word": "a",
          "start": 247.049,
          "end": 247.142
        },
        {
          "word": "way",
          "start": 247.142,
          "end": 247.376
        },
        {
          "word": "that",
          "start": 247.376,
          "end": 247.687
        },
        {
          "word": "science",
          "start": 247.687,
          "end": 248.231
        },
        {
          "word": "can't",
          "start": 248.231,
          "end": 248.542
        },
        {
          "word": "capture,",
          "start": 248.542,
          "end": 249.18
        }
      ]
    },
    {
      "orderIndex": 38,
      "startTime": 249.75,
      "endTime": 251.45,
      "text": "and I found it fascinating.",
      "translationVi": "và tôi thấy nó vô cùng hấp dẫn.",
      "ipaUs": "/ænd aɪ faʊnd ɪt ˈfæsəˌneɪtɪŋ/",
      "properNouns": [],
      "keywords": [
        "fascinating"
      ],
      "explanationAi": "Cấu trúc 'find + something + adj' dùng để nêu lên cảm nhận hoặc đánh giá của bản thân về một sự vật, hiện tượng.",
      "tokenCount": 5,
      "wordTimings": [
        {
          "word": "and",
          "start": 249.75,
          "end": 249.959
        },
        {
          "word": "I",
          "start": 249.959,
          "end": 250.043
        },
        {
          "word": "found",
          "start": 250.043,
          "end": 250.391
        },
        {
          "word": "it",
          "start": 250.391,
          "end": 250.53
        },
        {
          "word": "fascinating.",
          "start": 250.53,
          "end": 251.45
        }
      ]
    },
    {
      "orderIndex": 39,
      "startTime": 252.21,
      "endTime": 256.8,
      "text": "None of this had even a hope of any practical application in my life.",
      "translationVi": "Không có điều nào trong số này có chút hy vọng ứng dụng thực tế nào trong cuộc đời tôi.",
      "ipaUs": "/nʌn ʌv ðɪs hæd ˈivən ə hoʊp ʌv ˈɛni ˈpræktɪkəl ˌæpləˈkeɪʃən ɪn maɪ laɪf/",
      "properNouns": [],
      "keywords": [
        "practical application",
        "hope"
      ],
      "explanationAi": "Cụm 'practical application' có nghĩa là ứng dụng thực tế, rất hữu ích trong các chủ đề nói về học tập và công việc.",
      "tokenCount": 14,
      "wordTimings": [
        {
          "word": "None",
          "start": 252.21,
          "end": 252.53
        },
        {
          "word": "of",
          "start": 252.53,
          "end": 252.69
        },
        {
          "word": "this",
          "start": 252.69,
          "end": 253.01
        },
        {
          "word": "had",
          "start": 253.01,
          "end": 253.25
        },
        {
          "word": "even",
          "start": 253.25,
          "end": 253.569
        },
        {
          "word": "a",
          "start": 253.569,
          "end": 253.665
        },
        {
          "word": "hope",
          "start": 253.665,
          "end": 253.985
        },
        {
          "word": "of",
          "start": 253.985,
          "end": 254.145
        },
        {
          "word": "any",
          "start": 254.145,
          "end": 254.385
        },
        {
          "word": "practical",
          "start": 254.385,
          "end": 255.105
        },
        {
          "word": "application",
          "start": 255.105,
          "end": 255.984
        },
        {
          "word": "in",
          "start": 255.984,
          "end": 256.144
        },
        {
          "word": "my",
          "start": 256.144,
          "end": 256.304
        },
        {
          "word": "life.",
          "start": 256.304,
          "end": 256.8
        }
      ]
    },
    {
      "orderIndex": 40,
      "startTime": 257.57,
      "endTime": 261.63,
      "text": "But ten years later, when we were designing the first Macintosh computer,",
      "translationVi": "Nhưng mười năm sau, khi chúng tôi đang thiết kế chiếc máy tính Macintosh đầu tiên,",
      "ipaUs": "/bʌt tɛn jɪrz ˈleɪtər, wɛn wi wɜr dɪˈzaɪnɪŋ ðə fɜrst ˈmækənˌtɑʃ kəmˈpjutər/",
      "properNouns": [
        "Macintosh"
      ],
      "keywords": [
        "designing",
        "Macintosh computer"
      ],
      "explanationAi": "Thì quá khứ tiếp diễn 'were designing' được dùng để diễn tả một hành động đang diễn ra tại một thời điểm trong quá khứ.",
      "tokenCount": 12,
      "wordTimings": [
        {
          "word": "But",
          "start": 257.57,
          "end": 257.765
        },
        {
          "word": "ten",
          "start": 257.765,
          "end": 257.96
        },
        {
          "word": "years",
          "start": 257.96,
          "end": 258.286
        },
        {
          "word": "later,",
          "start": 258.286,
          "end": 258.689
        },
        {
          "word": "when",
          "start": 258.689,
          "end": 258.949
        },
        {
          "word": "we",
          "start": 258.949,
          "end": 259.079
        },
        {
          "word": "were",
          "start": 259.079,
          "end": 259.34
        },
        {
          "word": "designing",
          "start": 259.34,
          "end": 259.925
        },
        {
          "word": "the",
          "start": 259.925,
          "end": 260.121
        },
        {
          "word": "first",
          "start": 260.121,
          "end": 260.446
        },
        {
          "word": "Macintosh",
          "start": 260.446,
          "end": 261.031
        },
        {
          "word": "computer,",
          "start": 261.031,
          "end": 261.63
        }
      ]
    },
    {
      "orderIndex": 41,
      "startTime": 261.88,
      "endTime": 263.33,
      "text": "it all came back to me.",
      "translationVi": "tất cả những điều đó đã quay trở lại với tôi.",
      "ipaUs": "/ɪt ɔl keɪm bæk tu mi/",
      "properNouns": [],
      "keywords": [
        "came back"
      ],
      "explanationAi": "Cụm động từ 'come back to someone' có nghĩa là gợi nhớ lại hoặc quay trở lại trong tâm trí ai đó.",
      "tokenCount": 6,
      "wordTimings": [
        {
          "word": "it",
          "start": 261.88,
          "end": 262.031
        },
        {
          "word": "all",
          "start": 262.031,
          "end": 262.258
        },
        {
          "word": "came",
          "start": 262.258,
          "end": 262.56
        },
        {
          "word": "back",
          "start": 262.56,
          "end": 262.862
        },
        {
          "word": "to",
          "start": 262.862,
          "end": 263.013
        },
        {
          "word": "me.",
          "start": 263.013,
          "end": 263.33
        }
      ]
    },
    {
      "orderIndex": 42,
      "startTime": 263.42,
      "endTime": 265.38,
      "text": "And we designed it all into the Mac.",
      "translationVi": "Và chúng tôi đã thiết kế tất cả những điều đó vào chiếc máy Mac.",
      "ipaUs": "/ænd wi dɪˈzaɪnd ɪt ɔl ˈɪntu ðə mæk/",
      "properNouns": [
        "Mac"
      ],
      "keywords": [
        "designed",
        "Mac"
      ],
      "explanationAi": "Từ 'Mac' ở đây là tên viết tắt phổ biến của dòng máy tính Macintosh.",
      "tokenCount": 8,
      "wordTimings": [
        {
          "word": "And",
          "start": 263.42,
          "end": 263.615
        },
        {
          "word": "we",
          "start": 263.615,
          "end": 263.745
        },
        {
          "word": "designed",
          "start": 263.745,
          "end": 264.264
        },
        {
          "word": "it",
          "start": 264.264,
          "end": 264.394
        },
        {
          "word": "all",
          "start": 264.394,
          "end": 264.588
        },
        {
          "word": "into",
          "start": 264.588,
          "end": 264.848
        },
        {
          "word": "the",
          "start": 264.848,
          "end": 265.043
        },
        {
          "word": "Mac.",
          "start": 265.043,
          "end": 265.38
        }
      ]
    },
    {
      "orderIndex": 43,
      "startTime": 265.47,
      "endTime": 268.94,
      "text": "It was the first computer with beautiful typography.",
      "translationVi": "Đó là chiếc máy tính đầu tiên có nghệ thuật kiểu chữ đẹp mắt.",
      "ipaUs": "/ɪt wʌz ðə fɜrst kəmˈpjutər wɪð ˈbjutəfəl taɪˈpɑgrəfi/",
      "properNouns": [],
      "keywords": [
        "typography"
      ],
      "explanationAi": "Từ 'typography' chỉ nghệ thuật trình bày và sắp xếp các con chữ, font chữ trong in ấn và thiết kế.",
      "tokenCount": 8,
      "wordTimings": [
        {
          "word": "It",
          "start": 265.47,
          "end": 265.62
        },
        {
          "word": "was",
          "start": 265.62,
          "end": 265.846
        },
        {
          "word": "the",
          "start": 265.846,
          "end": 266.071
        },
        {
          "word": "first",
          "start": 266.071,
          "end": 266.446
        },
        {
          "word": "computer",
          "start": 266.446,
          "end": 267.047
        },
        {
          "word": "with",
          "start": 267.047,
          "end": 267.348
        },
        {
          "word": "beautiful",
          "start": 267.348,
          "end": 268.024
        },
        {
          "word": "typography.",
          "start": 268.024,
          "end": 268.94
        }
      ]
    },
    {
      "orderIndex": 44,
      "startTime": 269.49,
      "endTime": 272.77,
      "text": "If I had never dropped in on that single course in college,",
      "translationVi": "Nếu tôi chưa từng ghé ngang qua lớp học đơn lẻ đó ở trường đại học,",
      "ipaUs": "/ɪf aɪ hæd ˈnɛvər drɑpt ɪn ɑn ðæt ˈsɪŋgəl kɔrs ɪn ˈkɑlɪʤ/",
      "properNouns": [],
      "keywords": [
        "dropped in",
        "single course"
      ],
      "explanationAi": "Cụm động từ 'drop in on' có nghĩa là ghé thăm hoặc tham gia một cách tình cờ, không báo trước.",
      "tokenCount": 12,
      "wordTimings": [
        {
          "word": "If",
          "start": 269.49,
          "end": 269.626
        },
        {
          "word": "I",
          "start": 269.626,
          "end": 269.707
        },
        {
          "word": "had",
          "start": 269.707,
          "end": 269.91
        },
        {
          "word": "never",
          "start": 269.91,
          "end": 270.249
        },
        {
          "word": "dropped",
          "start": 270.249,
          "end": 270.723
        },
        {
          "word": "in",
          "start": 270.723,
          "end": 270.859
        },
        {
          "word": "on",
          "start": 270.859,
          "end": 270.994
        },
        {
          "word": "that",
          "start": 270.994,
          "end": 271.266
        },
        {
          "word": "single",
          "start": 271.266,
          "end": 271.672
        },
        {
          "word": "course",
          "start": 271.672,
          "end": 272.079
        },
        {
          "word": "in",
          "start": 272.079,
          "end": 272.214
        },
        {
          "word": "college,",
          "start": 272.214,
          "end": 272.77
        }
      ]
    },
    {
      "orderIndex": 45,
      "startTime": 272.96,
      "endTime": 277.11,
      "text": "the Mac would have never had multiple typefaces or proportionally spaced fonts.",
      "translationVi": "chiếc máy Mac đã không bao giờ có nhiều kiểu chữ hoặc các phông chữ có khoảng cách tương xứng.",
      "ipaUs": "/ðə mæk wʊd hæv ˈnɛvər hæd ˈmʌltəpəl ˈtaɪpˌfeɪsɪz ɔr prəˈpɔrʃənəli speɪst fɑnts/",
      "properNouns": [
        "Mac"
      ],
      "keywords": [
        "typefaces",
        "proportionally spaced fonts"
      ],
      "explanationAi": "Đây là câu điều kiện loại 3 diễn tả một giả định không có thật trong quá khứ và kết quả trái ngược của nó.",
      "tokenCount": 12,
      "wordTimings": [
        {
          "word": "the",
          "start": 272.96,
          "end": 273.14
        },
        {
          "word": "Mac",
          "start": 273.14,
          "end": 273.32
        },
        {
          "word": "would",
          "start": 273.32,
          "end": 273.62
        },
        {
          "word": "have",
          "start": 273.62,
          "end": 273.86
        },
        {
          "word": "never",
          "start": 273.86,
          "end": 274.159
        },
        {
          "word": "had",
          "start": 274.159,
          "end": 274.339
        },
        {
          "word": "multiple",
          "start": 274.339,
          "end": 274.819
        },
        {
          "word": "typefaces",
          "start": 274.819,
          "end": 275.359
        },
        {
          "word": "or",
          "start": 275.359,
          "end": 275.479
        },
        {
          "word": "proportionally",
          "start": 275.479,
          "end": 276.318
        },
        {
          "word": "spaced",
          "start": 276.318,
          "end": 276.678
        },
        {
          "word": "fonts.",
          "start": 276.678,
          "end": 277.11
        }
      ]
    },
    {
      "orderIndex": 46,
      "startTime": 277.4,
      "endTime": 283.52,
      "text": "And since Windows just copied the Mac, it's likely that no personal computer would have them.",
      "translationVi": "Và vì Windows chỉ sao chép lại máy Mac, nên có khả năng là không có máy tính cá nhân nào có được chúng.",
      "ipaUs": "/ænd sɪns ˈwɪndoʊz ʤʌst ˈkɑpid ðə mæk, ɪts ˈlaɪkli ðæt noʊ ˈpɜrsənəl kəmˈpjutər wʊd hæv ðɛm/",
      "properNouns": [
        "Windows",
        "Mac"
      ],
      "keywords": [
        "copied",
        "personal computer"
      ],
      "explanationAi": "Cụm 'it's likely that...' được dùng để diễn tả một khả năng cao có thể xảy ra trong tương lai hoặc trong một tình huống giả định.",
      "tokenCount": 16,
      "wordTimings": [
        {
          "word": "And",
          "start": 277.4,
          "end": 277.634
        },
        {
          "word": "since",
          "start": 277.634,
          "end": 278.024
        },
        {
          "word": "Windows",
          "start": 278.024,
          "end": 278.571
        },
        {
          "word": "just",
          "start": 278.571,
          "end": 278.883
        },
        {
          "word": "copied",
          "start": 278.883,
          "end": 279.352
        },
        {
          "word": "the",
          "start": 279.352,
          "end": 279.586
        },
        {
          "word": "Mac,",
          "start": 279.586,
          "end": 279.914
        },
        {
          "word": "it's",
          "start": 279.914,
          "end": 280.148
        },
        {
          "word": "likely",
          "start": 280.148,
          "end": 280.616
        },
        {
          "word": "that",
          "start": 280.616,
          "end": 280.928
        },
        {
          "word": "no",
          "start": 280.928,
          "end": 281.084
        },
        {
          "word": "personal",
          "start": 281.084,
          "end": 281.709
        },
        {
          "word": "computer",
          "start": 281.709,
          "end": 282.333
        },
        {
          "word": "would",
          "start": 282.333,
          "end": 282.724
        },
        {
          "word": "have",
          "start": 282.724,
          "end": 283.036
        },
        {
          "word": "them.",
          "start": 283.036,
          "end": 283.52
        }
      ]
    },
    {
      "orderIndex": 47,
      "startTime": 287.07,
      "endTime": 294.02,
      "text": "If I had never dropped out, I would have never dropped in on this calligraphy class,",
      "translationVi": "Nếu tôi không bỏ học, tôi đã không bao giờ ghé qua lớp học thư pháp này,",
      "ipaUs": "/ɪf aɪ hæd ˈnɛvər drɑpt aʊt, aɪ wʊd hæv ˈnɛvər drɑpt ɪn ɑn ðɪs kəˈlɪgrəfi klæs/",
      "properNouns": [],
      "keywords": [
        "dropped out",
        "calligraphy"
      ],
      "explanationAi": "Từ 'calligraphy' có nghĩa là nghệ thuật viết chữ đẹp hoặc thư pháp, một môn học đóng vai trò bước ngoặt trong cuộc đời Steve Jobs.",
      "tokenCount": 16,
      "wordTimings": [
        {
          "word": "If",
          "start": 287.07,
          "end": 287.269
        },
        {
          "word": "I",
          "start": 287.269,
          "end": 287.389
        },
        {
          "word": "had",
          "start": 287.389,
          "end": 287.687
        },
        {
          "word": "never",
          "start": 287.687,
          "end": 288.185
        },
        {
          "word": "dropped",
          "start": 288.185,
          "end": 288.882
        },
        {
          "word": "out,",
          "start": 288.882,
          "end": 289.3
        },
        {
          "word": "I",
          "start": 289.3,
          "end": 289.42
        },
        {
          "word": "would",
          "start": 289.42,
          "end": 289.918
        },
        {
          "word": "have",
          "start": 289.918,
          "end": 290.316
        },
        {
          "word": "never",
          "start": 290.316,
          "end": 290.814
        },
        {
          "word": "dropped",
          "start": 290.814,
          "end": 291.511
        },
        {
          "word": "in",
          "start": 291.511,
          "end": 291.71
        },
        {
          "word": "on",
          "start": 291.71,
          "end": 291.909
        },
        {
          "word": "this",
          "start": 291.909,
          "end": 292.307
        },
        {
          "word": "calligraphy",
          "start": 292.307,
          "end": 293.403
        },
        {
          "word": "class,",
          "start": 293.403,
          "end": 294.02
        }
      ]
    },
    {
      "orderIndex": 48,
      "startTime": 294.11,
      "endTime": 297.06,
      "text": "and personal computers might not have the wonderful typography",
      "translationVi": "và các máy tính cá nhân có thể đã không có nghệ thuật kiểu chữ tuyệt vời",
      "ipaUs": "/ænd ˈpɜrsənəl kəmˈpjutərz maɪt nɑt hæv ðə ˈwʌndərfəl taɪˈpɑgrəfi/",
      "properNouns": [],
      "keywords": [
        "personal computers",
        "wonderful typography"
      ],
      "explanationAi": "Trợ động từ 'might' được sử dụng để diễn tả một khả năng có thể xảy ra nhưng không chắc chắn tuyệt đối.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "and",
          "start": 294.11,
          "end": 294.274
        },
        {
          "word": "personal",
          "start": 294.274,
          "end": 294.711
        },
        {
          "word": "computers",
          "start": 294.711,
          "end": 295.203
        },
        {
          "word": "might",
          "start": 295.203,
          "end": 295.476
        },
        {
          "word": "not",
          "start": 295.476,
          "end": 295.64
        },
        {
          "word": "have",
          "start": 295.64,
          "end": 295.858
        },
        {
          "word": "the",
          "start": 295.858,
          "end": 296.022
        },
        {
          "word": "wonderful",
          "start": 296.022,
          "end": 296.514
        },
        {
          "word": "typography",
          "start": 296.514,
          "end": 297.06
        }
      ]
    },
    {
      "orderIndex": 49,
      "startTime": 297.15,
      "endTime": 298.07,
      "text": "that they do.",
      "translationVi": "như những gì chúng đang có.",
      "ipaUs": "/ðæt ðeɪ du/",
      "properNouns": [],
      "keywords": [
        "do"
      ],
      "explanationAi": "Trợ động từ 'do' ở đây dùng để thay thế cho cụm động từ 'have the wonderful typography' nhằm tránh lặp từ.",
      "tokenCount": 3,
      "wordTimings": [
        {
          "word": "that",
          "start": 297.15,
          "end": 297.452
        },
        {
          "word": "they",
          "start": 297.452,
          "end": 297.753
        },
        {
          "word": "do.",
          "start": 297.753,
          "end": 298.07
        }
      ]
    },
    {
      "orderIndex": 50,
      "startTime": 298.16,
      "endTime": 300.43,
      "text": "Of course it was impossible to connect",
      "translationVi": "Dĩ nhiên là bất khả thi để kết nối",
      "ipaUs": "/ʌv kɔrs ɪt wʌz ɪmˈpɑsəbəl tu kəˈnɛkt/",
      "properNouns": [],
      "keywords": [
        "impossible",
        "connect"
      ],
      "explanationAi": "Cấu trúc 'It was impossible to...' diễn tả một việc không thể thực hiện được trong một hoàn cảnh cụ thể.",
      "tokenCount": 7,
      "wordTimings": [
        {
          "word": "Of",
          "start": 298.16,
          "end": 298.302
        },
        {
          "word": "course",
          "start": 298.302,
          "end": 298.728
        },
        {
          "word": "it",
          "start": 298.728,
          "end": 298.869
        },
        {
          "word": "was",
          "start": 298.869,
          "end": 299.082
        },
        {
          "word": "impossible",
          "start": 299.082,
          "end": 299.792
        },
        {
          "word": "to",
          "start": 299.792,
          "end": 299.933
        },
        {
          "word": "connect",
          "start": 299.933,
          "end": 300.43
        }
      ]
    },
    {
      "orderIndex": 51,
      "startTime": 300.52,
      "endTime": 302.36,
      "text": "the dots looking forward when I was in college.",
      "translationVi": "các dấu chấm lại khi nhìn về phía trước lúc tôi còn học đại học.",
      "ipaUs": "/ðə dɑts ˈlʊkɪŋ ˈfɔrwərd wɛn aɪ wʌz ɪn ˈkɑlɪʤ/",
      "properNouns": [],
      "keywords": [
        "connect the dots",
        "looking forward"
      ],
      "explanationAi": "Thành ngữ 'connect the dots' có nghĩa là xâu chuỗi các sự kiện rời rạc lại với nhau để hiểu được ý nghĩa toàn cục.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "the",
          "start": 300.52,
          "end": 300.657
        },
        {
          "word": "dots",
          "start": 300.657,
          "end": 300.839
        },
        {
          "word": "looking",
          "start": 300.839,
          "end": 301.158
        },
        {
          "word": "forward",
          "start": 301.158,
          "end": 301.476
        },
        {
          "word": "when",
          "start": 301.476,
          "end": 301.659
        },
        {
          "word": "I",
          "start": 301.659,
          "end": 301.713
        },
        {
          "word": "was",
          "start": 301.713,
          "end": 301.85
        },
        {
          "word": "in",
          "start": 301.85,
          "end": 301.941
        },
        {
          "word": "college.",
          "start": 301.941,
          "end": 302.36
        }
      ]
    },
    {
      "orderIndex": 52,
      "startTime": 302.45,
      "endTime": 306.65,
      "text": "But it was very, very clear looking backwards ten years later.",
      "translationVi": "Nhưng mọi thứ lại vô cùng rõ ràng khi nhìn lại mười năm sau đó.",
      "ipaUs": "/bʌt ɪt wʌz ˈvɛri, ˈvɛri klɪr ˈlʊkɪŋ ˈbækwərdz tɛn jɪrz ˈleɪtər/",
      "properNouns": [],
      "keywords": [
        "looking backwards",
        "clear"
      ],
      "explanationAi": "Cụm 'looking backwards' trái nghĩa với 'looking forward', dùng để chỉ góc nhìn hồi tưởng lại quá khứ.",
      "tokenCount": 11,
      "wordTimings": [
        {
          "word": "But",
          "start": 302.45,
          "end": 302.686
        },
        {
          "word": "it",
          "start": 302.686,
          "end": 302.843
        },
        {
          "word": "was",
          "start": 302.843,
          "end": 303.079
        },
        {
          "word": "very,",
          "start": 303.079,
          "end": 303.488
        },
        {
          "word": "very",
          "start": 303.488,
          "end": 303.803
        },
        {
          "word": "clear",
          "start": 303.803,
          "end": 304.196
        },
        {
          "word": "looking",
          "start": 304.196,
          "end": 304.747
        },
        {
          "word": "backwards",
          "start": 304.747,
          "end": 305.454
        },
        {
          "word": "ten",
          "start": 305.454,
          "end": 305.69
        },
        {
          "word": "years",
          "start": 305.69,
          "end": 306.084
        },
        {
          "word": "later.",
          "start": 306.084,
          "end": 306.65
        }
      ]
    },
    {
      "orderIndex": 53,
      "startTime": 307.13,
      "endTime": 312.5,
      "text": "Again, you can't connect the dots looking forward; you can only connect them looking backwards.",
      "translationVi": "Một lần nữa, bạn không thể xâu chuỗi các sự kiện khi nhìn về phía trước; bạn chỉ có thể xâu chuỗi chúng khi nhìn lại quá khứ.",
      "ipaUs": "/əˈgɛn, ju kænt kəˈnɛkt ðə dɑts ˈlʊkɪŋ ˈfɔrwərd; ju kæn ˈoʊnli kəˈnɛkt ðɛm ˈlʊkɪŋ ˈbækwərdz/",
      "properNouns": [],
      "keywords": [
        "connect the dots",
        "looking backwards"
      ],
      "explanationAi": "Câu này nhấn mạnh bài học cốt lõi rằng ý nghĩa của các trải nghiệm hiện tại chỉ có thể được thấu hiểu rõ ràng khi nhìn về quá khứ trong tương lai.",
      "tokenCount": 15,
      "wordTimings": [
        {
          "word": "Again,",
          "start": 307.13,
          "end": 307.538
        },
        {
          "word": "you",
          "start": 307.538,
          "end": 307.735
        },
        {
          "word": "can't",
          "start": 307.735,
          "end": 307.999
        },
        {
          "word": "connect",
          "start": 307.999,
          "end": 308.459
        },
        {
          "word": "the",
          "start": 308.459,
          "end": 308.657
        },
        {
          "word": "dots",
          "start": 308.657,
          "end": 308.92
        },
        {
          "word": "looking",
          "start": 308.92,
          "end": 309.381
        },
        {
          "word": "forward;",
          "start": 309.381,
          "end": 309.92
        },
        {
          "word": "you",
          "start": 309.92,
          "end": 310.118
        },
        {
          "word": "can",
          "start": 310.118,
          "end": 310.315
        },
        {
          "word": "only",
          "start": 310.315,
          "end": 310.578
        },
        {
          "word": "connect",
          "start": 310.578,
          "end": 311.039
        },
        {
          "word": "them",
          "start": 311.039,
          "end": 311.302
        },
        {
          "word": "looking",
          "start": 311.302,
          "end": 311.763
        },
        {
          "word": "backwards.",
          "start": 311.763,
          "end": 312.5
        }
      ]
    },
    {
      "orderIndex": 54,
      "startTime": 312.92,
      "endTime": 316.44,
      "text": "So you have to trust that the dots will somehow connect in your future.",
      "translationVi": "Vì vậy, bạn phải tin tưởng rằng các sự kiện đó bằng cách nào đó sẽ kết nối với nhau trong tương lai của bạn.",
      "ipaUs": "/soʊ ju hæv tu trʌst ðæt ðə dɑts wɪl ˈsʌmˌhaʊ kəˈnɛkt ɪn jʊər ˈfjutʃər/",
      "properNouns": [],
      "keywords": [
        "trust",
        "future"
      ],
      "explanationAi": "Cấu trúc 'have to trust that...' diễn tả sự cần thiết phải có niềm tin vào một điều chưa rõ ràng ở phía trước.",
      "tokenCount": 14,
      "wordTimings": [
        {
          "word": "So",
          "start": 312.92,
          "end": 313.039
        },
        {
          "word": "you",
          "start": 313.039,
          "end": 313.217
        },
        {
          "word": "have",
          "start": 313.217,
          "end": 313.455
        },
        {
          "word": "to",
          "start": 313.455,
          "end": 313.574
        },
        {
          "word": "trust",
          "start": 313.574,
          "end": 313.871
        },
        {
          "word": "that",
          "start": 313.871,
          "end": 314.109
        },
        {
          "word": "the",
          "start": 314.109,
          "end": 314.288
        },
        {
          "word": "dots",
          "start": 314.288,
          "end": 314.525
        },
        {
          "word": "will",
          "start": 314.525,
          "end": 314.763
        },
        {
          "word": "somehow",
          "start": 314.763,
          "end": 315.179
        },
        {
          "word": "connect",
          "start": 315.179,
          "end": 315.596
        },
        {
          "word": "in",
          "start": 315.596,
          "end": 315.715
        },
        {
          "word": "your",
          "start": 315.715,
          "end": 315.952
        },
        {
          "word": "future.",
          "start": 315.952,
          "end": 316.44
        }
      ]
    },
    {
      "orderIndex": 55,
      "startTime": 316.73,
      "endTime": 321.44,
      "text": "You have to trust in something, your gut, destiny, life, karma, whatever.",
      "translationVi": "Bạn phải đặt niềm tin vào điều gì đó: trực giác, định mệnh, cuộc sống, nhân quả, hay bất cứ thứ gì.",
      "ipaUs": "/ju hæv tu trʌst ɪn ˈsʌmθɪŋ, jɔːr ɡʌt, ˈdɛstəni, laɪf, ˈkɑrmə, wʌtˈɛvər/",
      "properNouns": [],
      "keywords": [
        "trust in",
        "gut",
        "destiny"
      ],
      "explanationAi": "Cụm từ 'trust in' có nghĩa là tin tưởng vào. Từ 'gut' ở đây được dùng như danh từ chỉ trực giác hoặc linh cảm.",
      "tokenCount": 12,
      "wordTimings": [
        {
          "word": "You",
          "start": 316.73,
          "end": 316.95
        },
        {
          "word": "have",
          "start": 316.95,
          "end": 317.244
        },
        {
          "word": "to",
          "start": 317.244,
          "end": 317.39
        },
        {
          "word": "trust",
          "start": 317.39,
          "end": 317.757
        },
        {
          "word": "in",
          "start": 317.757,
          "end": 317.904
        },
        {
          "word": "something,",
          "start": 317.904,
          "end": 318.652
        },
        {
          "word": "your",
          "start": 318.652,
          "end": 318.946
        },
        {
          "word": "gut,",
          "start": 318.946,
          "end": 319.254
        },
        {
          "word": "destiny,",
          "start": 319.254,
          "end": 319.855
        },
        {
          "word": "life,",
          "start": 319.855,
          "end": 320.237
        },
        {
          "word": "karma,",
          "start": 320.237,
          "end": 320.692
        },
        {
          "word": "whatever.",
          "start": 320.692,
          "end": 321.44
        }
      ]
    },
    {
      "orderIndex": 56,
      "startTime": 322.35,
      "endTime": 328.01,
      "text": "Beleiveing that the dots will connect down the road will give you the confidence to follow your heart",
      "translationVi": "Tin rằng các dấu chấm sẽ kết nối với nhau trên chặng đường tương lai sẽ cho bạn sự tự tin để làm theo trái tim mình.",
      "ipaUs": "/bɪˈliːvɪŋ ðæt ðə dɑts wɪl kəˈnɛkt daʊn ðə roʊd wɪl ɡɪv ju ðə ˈkɑnfədəns tu ˈfɑloʊ jɔːr hɑrt/",
      "properNouns": [],
      "keywords": [
        "connect",
        "down the road",
        "confidence"
      ],
      "explanationAi": "Thành ngữ 'down the road' có nghĩa là trong tương lai hoặc sau này trên chặng đường đời.",
      "tokenCount": 18,
      "wordTimings": [
        {
          "word": "Beleiveing",
          "start": 322.35,
          "end": 323.024
        },
        {
          "word": "that",
          "start": 323.024,
          "end": 323.293
        },
        {
          "word": "the",
          "start": 323.293,
          "end": 323.495
        },
        {
          "word": "dots",
          "start": 323.495,
          "end": 323.765
        },
        {
          "word": "will",
          "start": 323.765,
          "end": 324.035
        },
        {
          "word": "connect",
          "start": 324.035,
          "end": 324.506
        },
        {
          "word": "down",
          "start": 324.506,
          "end": 324.776
        },
        {
          "word": "the",
          "start": 324.776,
          "end": 324.978
        },
        {
          "word": "road",
          "start": 324.978,
          "end": 325.247
        },
        {
          "word": "will",
          "start": 325.247,
          "end": 325.517
        },
        {
          "word": "give",
          "start": 325.517,
          "end": 325.786
        },
        {
          "word": "you",
          "start": 325.786,
          "end": 325.989
        },
        {
          "word": "the",
          "start": 325.989,
          "end": 326.191
        },
        {
          "word": "confidence",
          "start": 326.191,
          "end": 326.865
        },
        {
          "word": "to",
          "start": 326.865,
          "end": 326.999
        },
        {
          "word": "follow",
          "start": 326.999,
          "end": 327.404
        },
        {
          "word": "your",
          "start": 327.404,
          "end": 327.673
        },
        {
          "word": "heart",
          "start": 327.673,
          "end": 328.01
        }
      ]
    },
    {
      "orderIndex": 57,
      "startTime": 328.1,
      "endTime": 333.35,
      "text": "Even when it leads you off the well worn path, and that will make all the difference.",
      "translationVi": "Ngay cả khi nó dẫn bạn rời khỏi lối đi quen thuộc, và điều đó sẽ tạo nên sự khác biệt lớn.",
      "ipaUs": "/ˈivən wɛn ɪt lidz ju ɔf ðə wɛl wɔrn pæθ, ænd ðæt wɪl meɪk ɔl ðə ˈdɪfərəns/",
      "properNouns": [],
      "keywords": [
        "well worn path",
        "make a difference"
      ],
      "explanationAi": "Cụm 'well worn path' chỉ lối đi mòn, quen thuộc hoặc con đường an toàn mà nhiều người đã chọn.",
      "tokenCount": 17,
      "wordTimings": [
        {
          "word": "Even",
          "start": 328.1,
          "end": 328.398
        },
        {
          "word": "when",
          "start": 328.398,
          "end": 328.697
        },
        {
          "word": "it",
          "start": 328.697,
          "end": 328.846
        },
        {
          "word": "leads",
          "start": 328.846,
          "end": 329.219
        },
        {
          "word": "you",
          "start": 329.219,
          "end": 329.442
        },
        {
          "word": "off",
          "start": 329.442,
          "end": 329.666
        },
        {
          "word": "the",
          "start": 329.666,
          "end": 329.89
        },
        {
          "word": "well",
          "start": 329.89,
          "end": 330.188
        },
        {
          "word": "worn",
          "start": 330.188,
          "end": 330.486
        },
        {
          "word": "path,",
          "start": 330.486,
          "end": 330.874
        },
        {
          "word": "and",
          "start": 330.874,
          "end": 331.098
        },
        {
          "word": "that",
          "start": 331.098,
          "end": 331.396
        },
        {
          "word": "will",
          "start": 331.396,
          "end": 331.694
        },
        {
          "word": "make",
          "start": 331.694,
          "end": 331.993
        },
        {
          "word": "all",
          "start": 331.993,
          "end": 332.216
        },
        {
          "word": "the",
          "start": 332.216,
          "end": 332.44
        },
        {
          "word": "difference.",
          "start": 332.44,
          "end": 333.35
        }
      ]
    },
    {
      "orderIndex": 58,
      "startTime": 338.6,
      "endTime": 342.7,
      "text": "My second story is about love and loss.",
      "translationVi": "Câu chuyện thứ hai của tôi là về tình yêu và sự mất mát.",
      "ipaUs": "/maɪ ˈsɛkənd ˈstɔri ɪz əˈbaʊt lʌv ænd lɔs/",
      "properNouns": [],
      "keywords": [
        "second story",
        "love and loss"
      ],
      "explanationAi": "Đây là câu mở đầu giới thiệu chủ đề tiếp theo trong bài phát biểu nổi tiếng của Steve Jobs.",
      "tokenCount": 8,
      "wordTimings": [
        {
          "word": "My",
          "start": 338.6,
          "end": 338.847
        },
        {
          "word": "second",
          "start": 338.847,
          "end": 339.588
        },
        {
          "word": "story",
          "start": 339.588,
          "end": 340.205
        },
        {
          "word": "is",
          "start": 340.205,
          "end": 340.452
        },
        {
          "word": "about",
          "start": 340.452,
          "end": 341.07
        },
        {
          "word": "love",
          "start": 341.07,
          "end": 341.564
        },
        {
          "word": "and",
          "start": 341.564,
          "end": 341.934
        },
        {
          "word": "loss.",
          "start": 341.934,
          "end": 342.7
        }
      ]
    },
    {
      "orderIndex": 59,
      "startTime": 344.03,
      "endTime": 347.93,
      "text": "I was lucky I found what I loved to do early in life.",
      "translationVi": "Tôi đã rất may mắn vì tìm thấy điều mình yêu thích làm từ sớm trong đời.",
      "ipaUs": "/aɪ wʌz ˈlʌki aɪ faʊnd wʌt aɪ lʌvd tu du ˈɜrli ɪn laɪf/",
      "properNouns": [],
      "keywords": [
        "lucky",
        "early in life"
      ],
      "explanationAi": "Cấu trúc 'found what I loved to do' diễn tả việc tìm ra đam mê nghề nghiệp từ khi còn trẻ.",
      "tokenCount": 13,
      "wordTimings": [
        {
          "word": "I",
          "start": 344.03,
          "end": 344.139
        },
        {
          "word": "was",
          "start": 344.139,
          "end": 344.413
        },
        {
          "word": "lucky",
          "start": 344.413,
          "end": 344.868
        },
        {
          "word": "I",
          "start": 344.868,
          "end": 344.978
        },
        {
          "word": "found",
          "start": 344.978,
          "end": 345.433
        },
        {
          "word": "what",
          "start": 345.433,
          "end": 345.798
        },
        {
          "word": "I",
          "start": 345.798,
          "end": 345.907
        },
        {
          "word": "loved",
          "start": 345.907,
          "end": 346.363
        },
        {
          "word": "to",
          "start": 346.363,
          "end": 346.545
        },
        {
          "word": "do",
          "start": 346.545,
          "end": 346.727
        },
        {
          "word": "early",
          "start": 346.727,
          "end": 347.183
        },
        {
          "word": "in",
          "start": 347.183,
          "end": 347.365
        },
        {
          "word": "life.",
          "start": 347.365,
          "end": 347.93
        }
      ]
    },
    {
      "orderIndex": 60,
      "startTime": 348.31,
      "endTime": 351.52,
      "text": "Woz and I started Apple in my parents garage when I was 20.",
      "translationVi": "Woz và tôi đã thành lập Apple trong nhà để xe của bố mẹ tôi khi tôi 20 tuổi.",
      "ipaUs": "/wɑz ænd aɪ ˈstɑrtəd ˈæpəl ɪn maɪ ˈpɛrənts ɡəˈrɑʒ wɛn aɪ wʌz ˈtwɛnti/",
      "properNouns": [
        "Woz",
        "Apple"
      ],
      "keywords": [
        "started Apple",
        "parents garage"
      ],
      "explanationAi": "Woz là biệt danh của Steve Wozniak, đồng sáng lập hãng Apple cùng với Steve Jobs.",
      "tokenCount": 13,
      "wordTimings": [
        {
          "word": "Woz",
          "start": 348.31,
          "end": 348.508
        },
        {
          "word": "and",
          "start": 348.508,
          "end": 348.706
        },
        {
          "word": "I",
          "start": 348.706,
          "end": 348.786
        },
        {
          "word": "started",
          "start": 348.786,
          "end": 349.248
        },
        {
          "word": "Apple",
          "start": 349.248,
          "end": 349.578
        },
        {
          "word": "in",
          "start": 349.578,
          "end": 349.71
        },
        {
          "word": "my",
          "start": 349.71,
          "end": 349.842
        },
        {
          "word": "parents",
          "start": 349.842,
          "end": 350.305
        },
        {
          "word": "garage",
          "start": 350.305,
          "end": 350.701
        },
        {
          "word": "when",
          "start": 350.701,
          "end": 350.965
        },
        {
          "word": "I",
          "start": 350.965,
          "end": 351.044
        },
        {
          "word": "was",
          "start": 351.044,
          "end": 351.243
        },
        {
          "word": "20.",
          "start": 351.243,
          "end": 351.52
        }
      ]
    },
    {
      "orderIndex": 61,
      "startTime": 351.87,
      "endTime": 355.17,
      "text": "We worked hard, and in 10 years Apple had grown from just the two of",
      "translationVi": "Chúng tôi đã làm việc chăm chỉ, và trong 10 năm, Apple đã phát triển từ chỉ hai",
      "ipaUs": "/wi wɜrkt hɑrd, ænd ɪn tɛn jɪrz ˈæpəl hæd ɡroʊn frəm dʒʌst ðə tu ʌv/",
      "properNouns": [
        "Apple"
      ],
      "keywords": [
        "worked hard",
        "grown"
      ],
      "explanationAi": "Câu này sử dụng thì quá khứ hoàn thành (had grown) để nhấn mạnh sự phát triển trong một khoảng thời gian 10 năm.",
      "tokenCount": 15,
      "wordTimings": [
        {
          "word": "We",
          "start": 351.87,
          "end": 351.992
        },
        {
          "word": "worked",
          "start": 351.992,
          "end": 352.357
        },
        {
          "word": "hard,",
          "start": 352.357,
          "end": 352.674
        },
        {
          "word": "and",
          "start": 352.674,
          "end": 352.856
        },
        {
          "word": "in",
          "start": 352.856,
          "end": 352.978
        },
        {
          "word": "10",
          "start": 352.978,
          "end": 353.1
        },
        {
          "word": "years",
          "start": 353.1,
          "end": 353.404
        },
        {
          "word": "Apple",
          "start": 353.404,
          "end": 353.709
        },
        {
          "word": "had",
          "start": 353.709,
          "end": 353.891
        },
        {
          "word": "grown",
          "start": 353.891,
          "end": 354.196
        },
        {
          "word": "from",
          "start": 354.196,
          "end": 354.439
        },
        {
          "word": "just",
          "start": 354.439,
          "end": 354.683
        },
        {
          "word": "the",
          "start": 354.683,
          "end": 354.866
        },
        {
          "word": "two",
          "start": 354.866,
          "end": 355.048
        },
        {
          "word": "of",
          "start": 355.048,
          "end": 355.17
        }
      ]
    },
    {
      "orderIndex": 62,
      "startTime": 355.26,
      "endTime": 359.57,
      "text": "us in a garage into a $2 billion company with over 4000 employees.",
      "translationVi": "chúng tôi trong một nhà để xe thành một công ty trị giá 2 tỷ đô la với hơn 4000 nhân viên.",
      "ipaUs": "/ʌs ɪn ə ɡəˈrɑʒ ˈɪntu ə tu ˈbɪljən ˈkʌmpəni wɪð ˈoʊvər ˈfɔr ˈθaʊzənd ɪmˈplɔɪiz/",
      "properNouns": [],
      "keywords": [
        "$2 billion company",
        "employees"
      ],
      "explanationAi": "Cụm từ chỉ quy mô công ty tăng trưởng mạnh mẽ từ một gara nhỏ lên thành tập đoàn tỷ đô.",
      "tokenCount": 13,
      "wordTimings": [
        {
          "word": "us",
          "start": 355.26,
          "end": 355.417
        },
        {
          "word": "in",
          "start": 355.417,
          "end": 355.575
        },
        {
          "word": "a",
          "start": 355.575,
          "end": 355.669
        },
        {
          "word": "garage",
          "start": 355.669,
          "end": 356.141
        },
        {
          "word": "into",
          "start": 356.141,
          "end": 356.455
        },
        {
          "word": "a",
          "start": 356.455,
          "end": 356.55
        },
        {
          "word": "$2",
          "start": 356.55,
          "end": 356.644
        },
        {
          "word": "billion",
          "start": 356.644,
          "end": 357.195
        },
        {
          "word": "company",
          "start": 357.195,
          "end": 357.745
        },
        {
          "word": "with",
          "start": 357.745,
          "end": 358.06
        },
        {
          "word": "over",
          "start": 358.06,
          "end": 358.375
        },
        {
          "word": "4000",
          "start": 358.375,
          "end": 358.689
        },
        {
          "word": "employees.",
          "start": 358.689,
          "end": 359.57
        }
      ]
    },
    {
      "orderIndex": 63,
      "startTime": 359.66,
      "endTime": 363.26,
      "text": "We had just released our finest creation the Macintosh",
      "translationVi": "Chúng tôi vừa mới phát hành sáng kiến tuyệt vời nhất của mình là chiếc máy Macintosh",
      "ipaUs": "/wi hæd dʒʌst riˈlist ˈaʊər ˈfaɪnəst kriˈeɪʃən ðə ˈmækənˌtɑʃ/",
      "properNouns": [
        "Macintosh"
      ],
      "keywords": [
        "released",
        "finest creation",
        "Macintosh"
      ],
      "explanationAi": "Từ 'finest creation' dùng để chỉ sản phẩm đỉnh cao, xuất sắc nhất mà họ từng chế tạo.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "We",
          "start": 359.66,
          "end": 359.817
        },
        {
          "word": "had",
          "start": 359.817,
          "end": 360.051
        },
        {
          "word": "just",
          "start": 360.051,
          "end": 360.364
        },
        {
          "word": "released",
          "start": 360.364,
          "end": 360.99
        },
        {
          "word": "our",
          "start": 360.99,
          "end": 361.225
        },
        {
          "word": "finest",
          "start": 361.225,
          "end": 361.695
        },
        {
          "word": "creation",
          "start": 361.695,
          "end": 362.321
        },
        {
          "word": "the",
          "start": 362.321,
          "end": 362.556
        },
        {
          "word": "Macintosh",
          "start": 362.556,
          "end": 363.26
        }
      ]
    },
    {
      "orderIndex": 64,
      "startTime": 363.35,
      "endTime": 365.64,
      "text": "a year earlier, and I had just turned 30.",
      "translationVi": "một năm trước đó, và tôi vừa tròn 30 tuổi.",
      "ipaUs": "/ə jɪr ˈɜrliər, ænd aɪ hæd dʒʌst tɜrnd ˈθɜrti/",
      "properNouns": [],
      "keywords": [
        "a year earlier",
        "turned 30"
      ],
      "explanationAi": "Cụm từ 'turned 30' diễn tả mốc thời gian bước sang tuổi 30 của cuộc đời.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "a",
          "start": 363.35,
          "end": 363.429
        },
        {
          "word": "year",
          "start": 363.429,
          "end": 363.692
        },
        {
          "word": "earlier,",
          "start": 363.692,
          "end": 364.232
        },
        {
          "word": "and",
          "start": 364.232,
          "end": 364.429
        },
        {
          "word": "I",
          "start": 364.429,
          "end": 364.508
        },
        {
          "word": "had",
          "start": 364.508,
          "end": 364.706
        },
        {
          "word": "just",
          "start": 364.706,
          "end": 364.969
        },
        {
          "word": "turned",
          "start": 364.969,
          "end": 365.364
        },
        {
          "word": "30.",
          "start": 365.364,
          "end": 365.64
        }
      ]
    },
    {
      "orderIndex": 65,
      "startTime": 366.36,
      "endTime": 367.95,
      "text": "And then I got fired.",
      "translationVi": "Và rồi tôi bị sa thải.",
      "ipaUs": "/ænd ðɛn aɪ ɡɑt ˈfaɪərd/",
      "properNouns": [],
      "keywords": [
        "got fired"
      ],
      "explanationAi": "Cấu trúc 'get fired' là cách nói thông dụng để chỉ việc bị đuổi việc, mất việc.",
      "tokenCount": 5,
      "wordTimings": [
        {
          "word": "And",
          "start": 366.36,
          "end": 366.619
        },
        {
          "word": "then",
          "start": 366.619,
          "end": 366.965
        },
        {
          "word": "I",
          "start": 366.965,
          "end": 367.069
        },
        {
          "word": "got",
          "start": 367.069,
          "end": 367.328
        },
        {
          "word": "fired.",
          "start": 367.328,
          "end": 367.95
        }
      ]
    },
    {
      "orderIndex": 66,
      "startTime": 369.05,
      "endTime": 371.9,
      "text": "How can you get fired from a company you started?",
      "translationVi": "Làm sao bạn có thể bị sa thải khỏi một công ty do chính mình sáng lập cơ chứ?",
      "ipaUs": "/haʊ kæn ju ɡɛt ˈfaɪərd frəm ə ˈkʌmpəni ju ˈstɑrtəd/",
      "properNouns": [],
      "keywords": [
        "get fired",
        "company you started"
      ],
      "explanationAi": "Câu hỏi tu từ nhằm tạo sự kịch tính và tò mò cho người nghe về hoàn cảnh trớ trêu của Steve Jobs.",
      "tokenCount": 10,
      "wordTimings": [
        {
          "word": "How",
          "start": 369.05,
          "end": 369.257
        },
        {
          "word": "can",
          "start": 369.257,
          "end": 369.463
        },
        {
          "word": "you",
          "start": 369.463,
          "end": 369.67
        },
        {
          "word": "get",
          "start": 369.67,
          "end": 369.876
        },
        {
          "word": "fired",
          "start": 369.876,
          "end": 370.22
        },
        {
          "word": "from",
          "start": 370.22,
          "end": 370.496
        },
        {
          "word": "a",
          "start": 370.496,
          "end": 370.578
        },
        {
          "word": "company",
          "start": 370.578,
          "end": 371.06
        },
        {
          "word": "you",
          "start": 371.06,
          "end": 371.267
        },
        {
          "word": "started?",
          "start": 371.267,
          "end": 371.9
        }
      ]
    },
    {
      "orderIndex": 67,
      "startTime": 372.4,
      "endTime": 375.81,
      "text": "Well, as Apple grew we hired someone who I thought",
      "translationVi": "Ờ thì, khi Apple lớn mạnh, chúng tôi đã thuê một người mà tôi nghĩ rằng",
      "ipaUs": "/wɛl, æz ˈæpəl ɡru wi ˈhaɪərd ˈsʌmwʌn hu aɪ θɔt/",
      "properNouns": [
        "Apple"
      ],
      "keywords": [
        "Apple grew",
        "hired someone"
      ],
      "explanationAi": "Từ 'as' trong ngữ cảnh này mang nghĩa là 'khi' hoặc 'trong lúc'.",
      "tokenCount": 10,
      "wordTimings": [
        {
          "word": "Well,",
          "start": 372.4,
          "end": 372.828
        },
        {
          "word": "as",
          "start": 372.828,
          "end": 372.993
        },
        {
          "word": "Apple",
          "start": 372.993,
          "end": 373.405
        },
        {
          "word": "grew",
          "start": 373.405,
          "end": 373.734
        },
        {
          "word": "we",
          "start": 373.734,
          "end": 373.899
        },
        {
          "word": "hired",
          "start": 373.899,
          "end": 374.311
        },
        {
          "word": "someone",
          "start": 374.311,
          "end": 374.887
        },
        {
          "word": "who",
          "start": 374.887,
          "end": 375.135
        },
        {
          "word": "I",
          "start": 375.135,
          "end": 375.233
        },
        {
          "word": "thought",
          "start": 375.233,
          "end": 375.81
        }
      ]
    },
    {
      "orderIndex": 68,
      "startTime": 375.9,
      "endTime": 378.46,
      "text": "was very talented to run the company with me,",
      "translationVi": "rất có tài để cùng tôi điều hành công ty,",
      "ipaUs": "/wʌz ˈvɛri ˈtæləntəd tu rʌn ðə ˈkʌmpəni wɪð mi/",
      "properNouns": [],
      "keywords": [
        "talented",
        "run the company"
      ],
      "explanationAi": "Cụm 'run the company' có nghĩa là quản lý hoặc điều hành hoạt động của công ty.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "was",
          "start": 375.9,
          "end": 376.106
        },
        {
          "word": "very",
          "start": 376.106,
          "end": 376.382
        },
        {
          "word": "talented",
          "start": 376.382,
          "end": 376.932
        },
        {
          "word": "to",
          "start": 376.932,
          "end": 377.07
        },
        {
          "word": "run",
          "start": 377.07,
          "end": 377.276
        },
        {
          "word": "the",
          "start": 377.276,
          "end": 377.483
        },
        {
          "word": "company",
          "start": 377.483,
          "end": 377.965
        },
        {
          "word": "with",
          "start": 377.965,
          "end": 378.24
        },
        {
          "word": "me,",
          "start": 378.24,
          "end": 378.46
        }
      ]
    },
    {
      "orderIndex": 69,
      "startTime": 378.68,
      "endTime": 380.38,
      "text": "and for the first year or so things went well.",
      "translationVi": "và trong khoảng năm đầu tiên mọi chuyện diễn ra khá suôn sẻ.",
      "ipaUs": "/ænd fɔr ðə fɜrst jɪr ɔr soʊ θɪŋz wɛnt wɛl/",
      "properNouns": [],
      "keywords": [
        "first year or so",
        "went well"
      ],
      "explanationAi": "Cụm từ 'or so' mang ý nghĩa 'khoảng' hoặc 'đâu đó khoảng' một năm.",
      "tokenCount": 10,
      "wordTimings": [
        {
          "word": "and",
          "start": 378.68,
          "end": 378.814
        },
        {
          "word": "for",
          "start": 378.814,
          "end": 378.947
        },
        {
          "word": "the",
          "start": 378.947,
          "end": 379.081
        },
        {
          "word": "first",
          "start": 379.081,
          "end": 379.303
        },
        {
          "word": "year",
          "start": 379.303,
          "end": 379.481
        },
        {
          "word": "or",
          "start": 379.481,
          "end": 379.57
        },
        {
          "word": "so",
          "start": 379.57,
          "end": 379.659
        },
        {
          "word": "things",
          "start": 379.659,
          "end": 379.926
        },
        {
          "word": "went",
          "start": 379.926,
          "end": 380.104
        },
        {
          "word": "well.",
          "start": 380.104,
          "end": 380.38
        }
      ]
    },
    {
      "orderIndex": 70,
      "startTime": 380.47,
      "endTime": 382.59,
      "text": "But then our visions of the future began",
      "translationVi": "Nhưng rồi tầm nhìn của chúng tôi về tương lai bắt đầu",
      "ipaUs": "/bʌt ðɛn ˈaʊər ˈvɪʒənz ʌv ðə ˈfjuʧər bɪˈɡæn/",
      "properNouns": [],
      "keywords": [
        "visions of the future",
        "began"
      ],
      "explanationAi": "Từ 'visions' ở số nhiều chỉ quan điểm, định hướng hoặc tầm nhìn chiến lược của mỗi người.",
      "tokenCount": 8,
      "wordTimings": [
        {
          "word": "But",
          "start": 380.47,
          "end": 380.663
        },
        {
          "word": "then",
          "start": 380.663,
          "end": 380.92
        },
        {
          "word": "our",
          "start": 380.92,
          "end": 381.112
        },
        {
          "word": "visions",
          "start": 381.112,
          "end": 381.562
        },
        {
          "word": "of",
          "start": 381.562,
          "end": 381.691
        },
        {
          "word": "the",
          "start": 381.691,
          "end": 381.883
        },
        {
          "word": "future",
          "start": 381.883,
          "end": 382.269
        },
        {
          "word": "began",
          "start": 382.269,
          "end": 382.59
        }
      ]
    },
    {
      "orderIndex": 71,
      "startTime": 382.68,
      "endTime": 385.68,
      "text": "to diverge and eventually we had a falling out.",
      "translationVi": "rẽ nhánh khác nhau và cuối cùng chúng tôi đã xảy ra bất đồng lớn.",
      "ipaUs": "/tu daɪˈvɜrdʒ ænd ɪˈvɛnʧuəli wi hæd ə ˈfɔlɪŋ aʊt/",
      "properNouns": [],
      "keywords": [
        "diverge",
        "falling out"
      ],
      "explanationAi": "Thành ngữ 'have a falling out' có nghĩa là cãi vã, bất đồng sâu sắc dẫn đến rạn nứt quan hệ.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "to",
          "start": 382.68,
          "end": 382.829
        },
        {
          "word": "diverge",
          "start": 382.829,
          "end": 383.348
        },
        {
          "word": "and",
          "start": 383.348,
          "end": 383.571
        },
        {
          "word": "eventually",
          "start": 383.571,
          "end": 384.314
        },
        {
          "word": "we",
          "start": 384.314,
          "end": 384.462
        },
        {
          "word": "had",
          "start": 384.462,
          "end": 384.685
        },
        {
          "word": "a",
          "start": 384.685,
          "end": 384.774
        },
        {
          "word": "falling",
          "start": 384.774,
          "end": 385.294
        },
        {
          "word": "out.",
          "start": 385.294,
          "end": 385.68
        }
      ]
    },
    {
      "orderIndex": 72,
      "startTime": 385.77,
      "endTime": 388.67,
      "text": "When we did, our Board of Directors sided with him.",
      "translationVi": "Khi điều đó xảy ra, Hội đồng quản trị của chúng tôi đã đứng về phía anh ấy.",
      "ipaUs": "/wɛn wi dɪd, ˈaʊər bɔrd ʌv dəˈrɛktərz ˈsaɪdɪd wɪð hɪm/",
      "properNouns": [
        "Board of Directors"
      ],
      "keywords": [
        "Board of Directors",
        "sided with"
      ],
      "explanationAi": "Cụm từ 'side with' có nghĩa là đứng về phía ai đó trong một cuộc tranh chấp hay mâu thuẫn.",
      "tokenCount": 10,
      "wordTimings": [
        {
          "word": "When",
          "start": 385.77,
          "end": 386.037
        },
        {
          "word": "we",
          "start": 386.037,
          "end": 386.171
        },
        {
          "word": "did,",
          "start": 386.171,
          "end": 386.452
        },
        {
          "word": "our",
          "start": 386.452,
          "end": 386.652
        },
        {
          "word": "Board",
          "start": 386.652,
          "end": 386.986
        },
        {
          "word": "of",
          "start": 386.986,
          "end": 387.12
        },
        {
          "word": "Directors",
          "start": 387.12,
          "end": 387.721
        },
        {
          "word": "sided",
          "start": 387.721,
          "end": 388.055
        },
        {
          "word": "with",
          "start": 388.055,
          "end": 388.323
        },
        {
          "word": "him.",
          "start": 388.323,
          "end": 388.67
        }
      ]
    },
    {
      "orderIndex": 73,
      "startTime": 389.15,
      "endTime": 391.21,
      "text": "So at 30 I was out.",
      "translationVi": "Thế là ở tuổi 30, tôi đã bị sa thải.",
      "ipaUs": "/soʊ æt ˈθɜrti aɪ wɪz aʊt/",
      "properNouns": [],
      "keywords": [
        "out",
        "30"
      ],
      "explanationAi": "Cụm từ 'be out' ở đây mang nghĩa bị sa thải hoặc phải rời khỏi công ty.",
      "tokenCount": 6,
      "wordTimings": [
        {
          "word": "So",
          "start": 389.15,
          "end": 389.418
        },
        {
          "word": "at",
          "start": 389.418,
          "end": 389.685
        },
        {
          "word": "30",
          "start": 389.685,
          "end": 389.953
        },
        {
          "word": "I",
          "start": 389.953,
          "end": 390.113
        },
        {
          "word": "was",
          "start": 390.113,
          "end": 390.514
        },
        {
          "word": "out.",
          "start": 390.514,
          "end": 391.21
        }
      ]
    },
    {
      "orderIndex": 74,
      "startTime": 391.3,
      "endTime": 392.64,
      "text": "And very publicly out.",
      "translationVi": "Và bị đuổi một cách vô cùng công khai, rầm rộ.",
      "ipaUs": "/ænd ˈvɛri ˈpʌblɪkli aʊt/",
      "properNouns": [],
      "keywords": [
        "publicly",
        "out"
      ],
      "explanationAi": "Trạng thái sa thải diễn ra công khai trước dư luận, gây áp lực tâm lý lớn cho diễn giả.",
      "tokenCount": 4,
      "wordTimings": [
        {
          "word": "And",
          "start": 391.3,
          "end": 391.499
        },
        {
          "word": "very",
          "start": 391.499,
          "end": 391.764
        },
        {
          "word": "publicly",
          "start": 391.764,
          "end": 392.295
        },
        {
          "word": "out.",
          "start": 392.295,
          "end": 392.64
        }
      ]
    },
    {
      "orderIndex": 75,
      "startTime": 392.73,
      "endTime": 397.7,
      "text": "What had been the focus of my entire adult life was gone, and it was devastating.",
      "translationVi": "Thứ từng là tâm điểm trong toàn bộ cuộc đời trưởng thành của tôi đã biến mất, và điều đó thật tàn khốc.",
      "ipaUs": "/wʌt hæd bɪn ðə ˈfoʊkəs ʌv maɪ ɪnˈtaɪr əˈdʌlt laɪf wɪz gɔn, ænd ɪt wɪz ˈdɛvəˌsteɪtɪŋ/",
      "properNouns": [],
      "keywords": [
        "focus",
        "devastating",
        "adult life"
      ],
      "explanationAi": "Từ 'devastating' diễn tả sự tàn phá nặng nề về mặt tinh thần khi mất đi sự nghiệp.",
      "tokenCount": 16,
      "wordTimings": [
        {
          "word": "What",
          "start": 392.73,
          "end": 393.025
        },
        {
          "word": "had",
          "start": 393.025,
          "end": 393.246
        },
        {
          "word": "been",
          "start": 393.246,
          "end": 393.541
        },
        {
          "word": "the",
          "start": 393.541,
          "end": 393.762
        },
        {
          "word": "focus",
          "start": 393.762,
          "end": 394.131
        },
        {
          "word": "of",
          "start": 394.131,
          "end": 394.279
        },
        {
          "word": "my",
          "start": 394.279,
          "end": 394.426
        },
        {
          "word": "entire",
          "start": 394.426,
          "end": 394.868
        },
        {
          "word": "adult",
          "start": 394.868,
          "end": 395.237
        },
        {
          "word": "life",
          "start": 395.237,
          "end": 395.532
        },
        {
          "word": "was",
          "start": 395.532,
          "end": 395.753
        },
        {
          "word": "gone,",
          "start": 395.753,
          "end": 396.137
        },
        {
          "word": "and",
          "start": 396.137,
          "end": 396.358
        },
        {
          "word": "it",
          "start": 396.358,
          "end": 396.505
        },
        {
          "word": "was",
          "start": 396.505,
          "end": 396.727
        },
        {
          "word": "devastating.",
          "start": 396.727,
          "end": 397.7
        }
      ]
    },
    {
      "orderIndex": 76,
      "startTime": 398.53,
      "endTime": 400.64,
      "text": "I really didn't know what to do for a few months.",
      "translationVi": "Tôi thực sự không biết phải làm gì trong vài tháng đầu.",
      "ipaUs": "/aɪ ˈrɪli ˈdɪnt noʊ wʌt tu du fɔr ə fju mʌnθs/",
      "properNouns": [],
      "keywords": [
        "know what to do",
        "few months"
      ],
      "explanationAi": "Mẫu câu 'didn't know what to do' thể hiện sự hoang mang, mất phương hướng.",
      "tokenCount": 11,
      "wordTimings": [
        {
          "word": "I",
          "start": 398.53,
          "end": 398.594
        },
        {
          "word": "really",
          "start": 398.594,
          "end": 398.914
        },
        {
          "word": "didn't",
          "start": 398.914,
          "end": 399.18
        },
        {
          "word": "know",
          "start": 399.18,
          "end": 399.393
        },
        {
          "word": "what",
          "start": 399.393,
          "end": 399.606
        },
        {
          "word": "to",
          "start": 399.606,
          "end": 399.713
        },
        {
          "word": "do",
          "start": 399.713,
          "end": 399.819
        },
        {
          "word": "for",
          "start": 399.819,
          "end": 399.979
        },
        {
          "word": "a",
          "start": 399.979,
          "end": 400.043
        },
        {
          "word": "few",
          "start": 400.043,
          "end": 400.203
        },
        {
          "word": "months.",
          "start": 400.203,
          "end": 400.64
        }
      ]
    },
    {
      "orderIndex": 77,
      "startTime": 401.11,
      "endTime": 403.78,
      "text": "I felt that I had let the previous generation of entrepreneurs",
      "translationVi": "Tôi cảm thấy mình đã làm phụ lòng thế hệ doanh nhân đi trước",
      "ipaUs": "/aɪ fɛlt ðæt aɪ hæd lɛt ðə ˈpriviəs ˌdʒɛnəˈreɪʃən ʌv ˌɑntrəprəˈnɜrz/",
      "properNouns": [],
      "keywords": [
        "previous generation",
        "entrepreneurs",
        "let down"
      ],
      "explanationAi": "Cấu trúc 'let someone down' (làm ai thất vọng) nối tiếp sang câu sau.",
      "tokenCount": 11,
      "wordTimings": [
        {
          "word": "I",
          "start": 401.11,
          "end": 401.171
        },
        {
          "word": "felt",
          "start": 401.171,
          "end": 401.375
        },
        {
          "word": "that",
          "start": 401.375,
          "end": 401.579
        },
        {
          "word": "I",
          "start": 401.579,
          "end": 401.64
        },
        {
          "word": "had",
          "start": 401.64,
          "end": 401.793
        },
        {
          "word": "let",
          "start": 401.793,
          "end": 401.946
        },
        {
          "word": "the",
          "start": 401.946,
          "end": 402.099
        },
        {
          "word": "previous",
          "start": 402.099,
          "end": 402.506
        },
        {
          "word": "generation",
          "start": 402.506,
          "end": 403.016
        },
        {
          "word": "of",
          "start": 403.016,
          "end": 403.118
        },
        {
          "word": "entrepreneurs",
          "start": 403.118,
          "end": 403.78
        }
      ]
    },
    {
      "orderIndex": 78,
      "startTime": 403.87,
      "endTime": 407.12,
      "text": "down - that I had dropped the baton as it was being passed to me.",
      "translationVi": "rằng tôi đã làm rơi gậy tiếp sức khi nó đang được trao cho mình.",
      "ipaUs": "/daʊn - ðæt aɪ hæd drɑpt ðə bəˈtɑn æz ɪt wɪz ˈbiɪŋ pæst tu mi/",
      "properNouns": [],
      "keywords": [
        "dropped the baton",
        "passed"
      ],
      "explanationAi": "Thành ngữ 'drop the baton' (làm rơi gậy tiếp sức) ám chỉ việc thất bại trong việc tiếp quản và duy trì trách nhiệm.",
      "tokenCount": 14,
      "wordTimings": [
        {
          "word": "down",
          "start": 403.87,
          "end": 404.117
        },
        {
          "word": "-",
          "start": 404.117,
          "end": 404.191
        },
        {
          "word": "that",
          "start": 404.191,
          "end": 404.438
        },
        {
          "word": "I",
          "start": 404.438,
          "end": 404.513
        },
        {
          "word": "had",
          "start": 404.513,
          "end": 404.698
        },
        {
          "word": "dropped",
          "start": 404.698,
          "end": 405.13
        },
        {
          "word": "the",
          "start": 405.13,
          "end": 405.316
        },
        {
          "word": "baton",
          "start": 405.316,
          "end": 405.625
        },
        {
          "word": "as",
          "start": 405.625,
          "end": 405.748
        },
        {
          "word": "it",
          "start": 405.748,
          "end": 405.872
        },
        {
          "word": "was",
          "start": 405.872,
          "end": 406.057
        },
        {
          "word": "being",
          "start": 406.057,
          "end": 406.366
        },
        {
          "word": "passed",
          "start": 406.366,
          "end": 406.737
        },
        {
          "word": "to",
          "start": 406.737,
          "end": 406.86
        },
        {
          "word": "me.",
          "start": 406.86,
          "end": 407.12
        }
      ]
    },
    {
      "orderIndex": 79,
      "startTime": 407.21,
      "endTime": 410.49,
      "text": "I met with David Packard and Bob Noyce",
      "translationVi": "Tôi đã gặp David Packard và Bob Noyce",
      "ipaUs": "/aɪ mɛt wɪð ˈdeɪvɪd ˈpækərd ænd bɑb nɔɪs/",
      "properNouns": [
        "David Packard",
        "Bob Noyce"
      ],
      "keywords": [
        "David Packard",
        "Bob Noyce",
        "met"
      ],
      "explanationAi": "Đây là những nhân vật kỳ cựu và có tầm ảnh hưởng lớn trong thung lũng Silicon.",
      "tokenCount": 8,
      "wordTimings": [
        {
          "word": "I",
          "start": 407.21,
          "end": 407.336
        },
        {
          "word": "met",
          "start": 407.336,
          "end": 407.652
        },
        {
          "word": "with",
          "start": 407.652,
          "end": 408.072
        },
        {
          "word": "David",
          "start": 408.072,
          "end": 408.598
        },
        {
          "word": "Packard",
          "start": 408.598,
          "end": 409.334
        },
        {
          "word": "and",
          "start": 409.334,
          "end": 409.649
        },
        {
          "word": "Bob",
          "start": 409.649,
          "end": 409.964
        },
        {
          "word": "Noyce",
          "start": 409.964,
          "end": 410.49
        }
      ]
    },
    {
      "orderIndex": 80,
      "startTime": 410.88,
      "endTime": 413.7,
      "text": "and tried to apologize for screwing up so badly.",
      "translationVi": "và cố gắng xin lỗi vì đã làm hỏng bét mọi chuyện.",
      "ipaUs": "/ænd traɪd tu əˈpɑləˌdʒaɪz fɔr ˈskruɪŋ ʌp soʊ ˈbædli/",
      "properNouns": [],
      "keywords": [
        "apologize",
        "screwing up"
      ],
      "explanationAi": "Cụm từ lóng 'screw up' mang nghĩa làm hỏng việc hoặc phạm sai lầm nghiêm trọng.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "and",
          "start": 410.88,
          "end": 411.085
        },
        {
          "word": "tried",
          "start": 411.085,
          "end": 411.428
        },
        {
          "word": "to",
          "start": 411.428,
          "end": 411.564
        },
        {
          "word": "apologize",
          "start": 411.564,
          "end": 412.18
        },
        {
          "word": "for",
          "start": 412.18,
          "end": 412.386
        },
        {
          "word": "screwing",
          "start": 412.386,
          "end": 412.933
        },
        {
          "word": "up",
          "start": 412.933,
          "end": 413.07
        },
        {
          "word": "so",
          "start": 413.07,
          "end": 413.207
        },
        {
          "word": "badly.",
          "start": 413.207,
          "end": 413.7
        }
      ]
    },
    {
      "orderIndex": 81,
      "startTime": 414.42,
      "endTime": 418.09,
      "text": "I was a very public failure, and I even thought about running away from the valley.",
      "translationVi": "Tôi là một thất bại rành rành trước công chúng, và tôi thậm chí đã nghĩ đến chuyện bỏ chạy khỏi thung lũng.",
      "ipaUs": "/aɪ wɪz ə ˈvɛri ˈpʌblɪk ˈfeɪljər, ænd aɪ ˈivən θɔt əˈbaʊt ˈrʌnɪŋ əˈweɪ frʌm ðə ˈvæli/",
      "properNouns": [
        "valley"
      ],
      "keywords": [
        "public failure",
        "running away",
        "valley"
      ],
      "explanationAi": "'The valley' ở đây ám chỉ Thung lũng Silicon (Silicon Valley), trung tâm công nghệ.",
      "tokenCount": 16,
      "wordTimings": [
        {
          "word": "I",
          "start": 414.42,
          "end": 414.483
        },
        {
          "word": "was",
          "start": 414.483,
          "end": 414.64
        },
        {
          "word": "a",
          "start": 414.64,
          "end": 414.703
        },
        {
          "word": "very",
          "start": 414.703,
          "end": 414.913
        },
        {
          "word": "public",
          "start": 414.913,
          "end": 415.227
        },
        {
          "word": "failure,",
          "start": 415.227,
          "end": 415.657
        },
        {
          "word": "and",
          "start": 415.657,
          "end": 415.815
        },
        {
          "word": "I",
          "start": 415.815,
          "end": 415.878
        },
        {
          "word": "even",
          "start": 415.878,
          "end": 416.087
        },
        {
          "word": "thought",
          "start": 416.087,
          "end": 416.454
        },
        {
          "word": "about",
          "start": 416.454,
          "end": 416.716
        },
        {
          "word": "running",
          "start": 416.716,
          "end": 417.083
        },
        {
          "word": "away",
          "start": 417.083,
          "end": 417.293
        },
        {
          "word": "from",
          "start": 417.293,
          "end": 417.503
        },
        {
          "word": "the",
          "start": 417.503,
          "end": 417.66
        },
        {
          "word": "valley.",
          "start": 417.66,
          "end": 418.09
        }
      ]
    },
    {
      "orderIndex": 82,
      "startTime": 418.57,
      "endTime": 423.39,
      "text": "But something slowly began to dawn on me I still loved what I did.",
      "translationVi": "Nhưng rồi điều gì đó dần dần hiện ra trong tâm trí tôi: tôi vẫn yêu công việc mình làm.",
      "ipaUs": "/bʌt ˈsʌmθɪŋ ˈsloʊli bɪˈgæn tu dɔn ɑn mi aɪ stɪl lʌvd wʌt aɪ dɪd/",
      "properNouns": [],
      "keywords": [
        "dawn on me",
        "loved what I did"
      ],
      "explanationAi": "Cụm 'dawn on someone' diễn tả sự việc bắt đầu trở nên rõ ràng hoặc được ngộ ra.",
      "tokenCount": 14,
      "wordTimings": [
        {
          "word": "But",
          "start": 418.57,
          "end": 418.835
        },
        {
          "word": "something",
          "start": 418.835,
          "end": 419.629
        },
        {
          "word": "slowly",
          "start": 419.629,
          "end": 420.159
        },
        {
          "word": "began",
          "start": 420.159,
          "end": 420.6
        },
        {
          "word": "to",
          "start": 420.6,
          "end": 420.777
        },
        {
          "word": "dawn",
          "start": 420.777,
          "end": 421.13
        },
        {
          "word": "on",
          "start": 421.13,
          "end": 421.307
        },
        {
          "word": "me",
          "start": 421.307,
          "end": 421.483
        },
        {
          "word": "I",
          "start": 421.483,
          "end": 421.589
        },
        {
          "word": "still",
          "start": 421.589,
          "end": 422.031
        },
        {
          "word": "loved",
          "start": 422.031,
          "end": 422.472
        },
        {
          "word": "what",
          "start": 422.472,
          "end": 422.825
        },
        {
          "word": "I",
          "start": 422.825,
          "end": 422.931
        },
        {
          "word": "did.",
          "start": 422.931,
          "end": 423.39
        }
      ]
    },
    {
      "orderIndex": 83,
      "startTime": 423.59,
      "endTime": 427.71,
      "text": "The turn of events at Apple had not changed that one bit.",
      "translationVi": "Bước ngoặt của các sự kiện tại Apple đã không thay đổi điều đó chút nào.",
      "ipaUs": "/ðə tɜrn ʌv ɪˈvɛnts æt ˈæpəl hæd nɑt tʃeɪndʒd ðæt wʌn bɪt/",
      "properNouns": [
        "Apple"
      ],
      "keywords": [
        "turn of events",
        "Apple",
        "one bit"
      ],
      "explanationAi": "Cụm 'not... one bit' có nghĩa là không một chút nào, hoàn toàn không thay đổi.",
      "tokenCount": 12,
      "wordTimings": [
        {
          "word": "The",
          "start": 423.59,
          "end": 423.852
        },
        {
          "word": "turn",
          "start": 423.852,
          "end": 424.201
        },
        {
          "word": "of",
          "start": 424.201,
          "end": 424.376
        },
        {
          "word": "events",
          "start": 424.376,
          "end": 424.899
        },
        {
          "word": "at",
          "start": 424.899,
          "end": 425.074
        },
        {
          "word": "Apple",
          "start": 425.074,
          "end": 425.51
        },
        {
          "word": "had",
          "start": 425.51,
          "end": 425.772
        },
        {
          "word": "not",
          "start": 425.772,
          "end": 426.034
        },
        {
          "word": "changed",
          "start": 426.034,
          "end": 426.645
        },
        {
          "word": "that",
          "start": 426.645,
          "end": 426.994
        },
        {
          "word": "one",
          "start": 426.994,
          "end": 427.256
        },
        {
          "word": "bit.",
          "start": 427.256,
          "end": 427.71
        }
      ]
    },
    {
      "orderIndex": 84,
      "startTime": 427.8,
      "endTime": 430.97,
      "text": "I had been rejected, but I was still in love.",
      "translationVi": "Tôi đã bị từ chối, nhưng tôi vẫn đang yêu (công việc đó).",
      "ipaUs": "/aɪ hæd bɪn riˈdʒɛktɪd, bʌt aɪ wɪz stɪl ɪn lʌv/",
      "properNouns": [],
      "keywords": [
        "rejected",
        "in love"
      ],
      "explanationAi": "Sự đối lập thú vị giữa 'rejected' (bị từ chối) và 'in love' (đang say đắm).",
      "tokenCount": 10,
      "wordTimings": [
        {
          "word": "I",
          "start": 427.8,
          "end": 427.901
        },
        {
          "word": "had",
          "start": 427.901,
          "end": 428.152
        },
        {
          "word": "been",
          "start": 428.152,
          "end": 428.488
        },
        {
          "word": "rejected,",
          "start": 428.488,
          "end": 429.259
        },
        {
          "word": "but",
          "start": 429.259,
          "end": 429.511
        },
        {
          "word": "I",
          "start": 429.511,
          "end": 429.611
        },
        {
          "word": "was",
          "start": 429.611,
          "end": 429.863
        },
        {
          "word": "still",
          "start": 429.863,
          "end": 430.282
        },
        {
          "word": "in",
          "start": 430.282,
          "end": 430.45
        },
        {
          "word": "love.",
          "start": 430.45,
          "end": 430.97
        }
      ]
    },
    {
      "orderIndex": 85,
      "startTime": 432.09,
      "endTime": 433.84,
      "text": "And so I decided to start over.",
      "translationVi": "Và thế là tôi quyết định làm lại từ đầu.",
      "ipaUs": "/ænd soʊ aɪ dɪˈsaɪdɪd tu stɑrt ˈoʊvər/",
      "properNouns": [],
      "keywords": [
        "decided",
        "start over"
      ],
      "explanationAi": "Cụm 'start over' đồng nghĩa với bắt đầu lại từ đầu một cách mới mẻ.",
      "tokenCount": 7,
      "wordTimings": [
        {
          "word": "And",
          "start": 432.09,
          "end": 432.289
        },
        {
          "word": "so",
          "start": 432.289,
          "end": 432.421
        },
        {
          "word": "I",
          "start": 432.421,
          "end": 432.501
        },
        {
          "word": "decided",
          "start": 432.501,
          "end": 432.965
        },
        {
          "word": "to",
          "start": 432.965,
          "end": 433.098
        },
        {
          "word": "start",
          "start": 433.098,
          "end": 433.429
        },
        {
          "word": "over.",
          "start": 433.429,
          "end": 433.84
        }
      ]
    },
    {
      "orderIndex": 86,
      "startTime": 434.91,
      "endTime": 437.82,
      "text": "I didn't see it then, but it turned out that getting fired from",
      "translationVi": "Lúc đó tôi không nhận ra điều đó, hóa ra việc bị sa thải khỏi",
      "ipaUs": "/aɪ ˈdɪnt si ɪt ðɛn, bʌt ɪt tɜrnd aʊt ðæt ˈgɛtɪŋ ˈfaɪərd frʌm/",
      "properNouns": [],
      "keywords": [
        "turned out",
        "getting fired"
      ],
      "explanationAi": "Cấu trúc 'turn out' dùng để diễn tả kết quả thực tế sau một quá trình.",
      "tokenCount": 13,
      "wordTimings": [
        {
          "word": "I",
          "start": 434.91,
          "end": 434.979
        },
        {
          "word": "didn't",
          "start": 434.979,
          "end": 435.268
        },
        {
          "word": "see",
          "start": 435.268,
          "end": 435.441
        },
        {
          "word": "it",
          "start": 435.441,
          "end": 435.557
        },
        {
          "word": "then,",
          "start": 435.557,
          "end": 435.857
        },
        {
          "word": "but",
          "start": 435.857,
          "end": 436.03
        },
        {
          "word": "it",
          "start": 436.03,
          "end": 436.146
        },
        {
          "word": "turned",
          "start": 436.146,
          "end": 436.492
        },
        {
          "word": "out",
          "start": 436.492,
          "end": 436.665
        },
        {
          "word": "that",
          "start": 436.665,
          "end": 436.896
        },
        {
          "word": "getting",
          "start": 436.896,
          "end": 437.3
        },
        {
          "word": "fired",
          "start": 437.3,
          "end": 437.589
        },
        {
          "word": "from",
          "start": 437.589,
          "end": 437.82
        }
      ]
    },
    {
      "orderIndex": 87,
      "startTime": 437.91,
      "endTime": 440.32,
      "text": "Apple was the best thing that could have ever happened to me.",
      "translationVi": "Apple lại là điều tuyệt vời nhất từng xảy đến với tôi.",
      "ipaUs": "/ˈæpəl wɪz ðə bɛst θɪŋ ðæt kʊd hæv ˈɛvər ˈhæpənd tu mi/",
      "properNouns": [
        "Apple"
      ],
      "keywords": [
        "best thing",
        "happened to me"
      ],
      "explanationAi": "Nhìn nhận nghịch cảnh theo hướng tích cực, xem việc bị sa thải là phước lành ẩn giấu.",
      "tokenCount": 12,
      "wordTimings": [
        {
          "word": "Apple",
          "start": 437.91,
          "end": 438.145
        },
        {
          "word": "was",
          "start": 438.145,
          "end": 438.287
        },
        {
          "word": "the",
          "start": 438.287,
          "end": 438.428
        },
        {
          "word": "best",
          "start": 438.428,
          "end": 438.616
        },
        {
          "word": "thing",
          "start": 438.616,
          "end": 438.851
        },
        {
          "word": "that",
          "start": 438.851,
          "end": 439.04
        },
        {
          "word": "could",
          "start": 439.04,
          "end": 439.275
        },
        {
          "word": "have",
          "start": 439.275,
          "end": 439.463
        },
        {
          "word": "ever",
          "start": 439.463,
          "end": 439.652
        },
        {
          "word": "happened",
          "start": 439.652,
          "end": 440.028
        },
        {
          "word": "to",
          "start": 440.028,
          "end": 440.122
        },
        {
          "word": "me.",
          "start": 440.122,
          "end": 440.32
        }
      ]
    },
    {
      "orderIndex": 88,
      "startTime": 441.01,
      "endTime": 446.02,
      "text": "The heaviness of being successful was replaced by the lightness of being a beginner again,",
      "translationVi": "Sự nặng nề của việc thành công đã được thay thế bằng sự nhẹ nhõm của một người mới bắt đầu,",
      "ipaUs": "/ðə ˈhɛvinəs ʌv ˈbiɪŋ səkˈsɛsfəl wɪz riˈpleɪst baɪ ðə ˈlaɪtnəs ʌv ˈbiɪŋ ə bɪˈgɪnər əˈgɛn/",
      "properNouns": [],
      "keywords": [
        "heaviness",
        "lightness",
        "beginner"
      ],
      "explanationAi": "Sự tương phản ý nghĩa giữa 'heaviness' (sự nặng nề) và 'lightness' (sự nhẹ nhõm).",
      "tokenCount": 15,
      "wordTimings": [
        {
          "word": "The",
          "start": 441.01,
          "end": 441.207
        },
        {
          "word": "heaviness",
          "start": 441.207,
          "end": 441.797
        },
        {
          "word": "of",
          "start": 441.797,
          "end": 441.928
        },
        {
          "word": "being",
          "start": 441.928,
          "end": 442.256
        },
        {
          "word": "successful",
          "start": 442.256,
          "end": 442.912
        },
        {
          "word": "was",
          "start": 442.912,
          "end": 443.108
        },
        {
          "word": "replaced",
          "start": 443.108,
          "end": 443.633
        },
        {
          "word": "by",
          "start": 443.633,
          "end": 443.764
        },
        {
          "word": "the",
          "start": 443.764,
          "end": 443.961
        },
        {
          "word": "lightness",
          "start": 443.961,
          "end": 444.551
        },
        {
          "word": "of",
          "start": 444.551,
          "end": 444.682
        },
        {
          "word": "being",
          "start": 444.682,
          "end": 445.01
        },
        {
          "word": "a",
          "start": 445.01,
          "end": 445.089
        },
        {
          "word": "beginner",
          "start": 445.089,
          "end": 445.613
        },
        {
          "word": "again,",
          "start": 445.613,
          "end": 446.02
        }
      ]
    },
    {
      "orderIndex": 89,
      "startTime": 446.22,
      "endTime": 447.07,
      "text": "less sure about everything.",
      "translationVi": "ít chắc chắn hơn về mọi thứ.",
      "ipaUs": "/lɛs ʃʊr əˈbaʊt ˈɛvriˌθɪŋ/",
      "properNouns": [],
      "keywords": [
        "less sure",
        "everything"
      ],
      "explanationAi": "Sự không chắc chắn này lại mang đến sự cởi mở và tự do để thử nghiệm những điều mới.",
      "tokenCount": 4,
      "wordTimings": [
        {
          "word": "less",
          "start": 446.22,
          "end": 446.355
        },
        {
          "word": "sure",
          "start": 446.355,
          "end": 446.49
        },
        {
          "word": "about",
          "start": 446.49,
          "end": 446.658
        },
        {
          "word": "everything.",
          "start": 446.658,
          "end": 447.07
        }
      ]
    },
    {
      "orderIndex": 90,
      "startTime": 447.16,
      "endTime": 450.9,
      "text": "It freed me to enter one of the most creative periods of my life.",
      "translationVi": "Điều đó đã giải phóng tôi để bước vào một trong những giai đoạn sáng tạo nhất của cuộc đời.",
      "ipaUs": "/ɪt frid mi tu ˈɛntər wʌn ʌv ðə moʊst kriˈeɪtɪv ˈpɪriədz ʌv maɪ laɪf/",
      "properNouns": [],
      "keywords": [
        "freed me",
        "creative periods"
      ],
      "explanationAi": "Động từ 'freed' (giải phóng) thể hiện trạng thái thoát khỏi áp lực thành công trước đó.",
      "tokenCount": 14,
      "wordTimings": [
        {
          "word": "It",
          "start": 447.16,
          "end": 447.301
        },
        {
          "word": "freed",
          "start": 447.301,
          "end": 447.652
        },
        {
          "word": "me",
          "start": 447.652,
          "end": 447.793
        },
        {
          "word": "to",
          "start": 447.793,
          "end": 447.933
        },
        {
          "word": "enter",
          "start": 447.933,
          "end": 448.285
        },
        {
          "word": "one",
          "start": 448.285,
          "end": 448.496
        },
        {
          "word": "of",
          "start": 448.496,
          "end": 448.636
        },
        {
          "word": "the",
          "start": 448.636,
          "end": 448.847
        },
        {
          "word": "most",
          "start": 448.847,
          "end": 449.128
        },
        {
          "word": "creative",
          "start": 449.128,
          "end": 449.691
        },
        {
          "word": "periods",
          "start": 449.691,
          "end": 450.183
        },
        {
          "word": "of",
          "start": 450.183,
          "end": 450.324
        },
        {
          "word": "my",
          "start": 450.324,
          "end": 450.464
        },
        {
          "word": "life.",
          "start": 450.464,
          "end": 450.9
        }
      ]
    },
    {
      "orderIndex": 91,
      "startTime": 451.42,
      "endTime": 455.8,
      "text": "During the next five years, I started a company named NeXT, another company named Pixar,",
      "translationVi": "Trong năm năm tiếp theo, tôi đã thành lập một công ty tên là NeXT, một công ty khác tên là Pixar,",
      "ipaUs": "/ˈdʊrɪŋ ðə nɛkst faɪv jɪrz, aɪ ˈstɑrtɪd ə ˈkʌmpəni neɪmd nɛkst, əˈnʌðər ˈkʌmpəni neɪmd ˈpɪksɑr,/",
      "properNouns": [
        "NeXT",
        "Pixar"
      ],
      "keywords": [
        "started a company",
        "NeXT",
        "Pixar"
      ],
      "explanationAi": "Cấu trúc 'start a company' có nghĩa là khởi nghiệp, thành lập công ty. NeXT và Pixar là hai công ty nổi tiếng do Steve Jobs sáng lập và lãnh đạo.",
      "tokenCount": 15,
      "wordTimings": [
        {
          "word": "During",
          "start": 451.42,
          "end": 451.77
        },
        {
          "word": "the",
          "start": 451.77,
          "end": 451.946
        },
        {
          "word": "next",
          "start": 451.946,
          "end": 452.179
        },
        {
          "word": "five",
          "start": 452.179,
          "end": 452.413
        },
        {
          "word": "years,",
          "start": 452.413,
          "end": 452.775
        },
        {
          "word": "I",
          "start": 452.775,
          "end": 452.845
        },
        {
          "word": "started",
          "start": 452.845,
          "end": 453.254
        },
        {
          "word": "a",
          "start": 453.254,
          "end": 453.324
        },
        {
          "word": "company",
          "start": 453.324,
          "end": 453.733
        },
        {
          "word": "named",
          "start": 453.733,
          "end": 454.025
        },
        {
          "word": "NeXT,",
          "start": 454.025,
          "end": 454.328
        },
        {
          "word": "another",
          "start": 454.328,
          "end": 454.737
        },
        {
          "word": "company",
          "start": 454.737,
          "end": 455.146
        },
        {
          "word": "named",
          "start": 455.146,
          "end": 455.438
        },
        {
          "word": "Pixar,",
          "start": 455.438,
          "end": 455.8
        }
      ]
    },
    {
      "orderIndex": 92,
      "startTime": 455.89,
      "endTime": 459.08,
      "text": "and fell in love with an amazing woman who would become my wife.",
      "translationVi": "và đem lòng yêu một người phụ nữ tuyệt vời mà sau này sẽ trở thành vợ tôi.",
      "ipaUs": "/ænd fɛl ɪn lʌv wɪð ən əˈmeɪzɪŋ ˈwʊmən hu wʊd bɪˈkʌm maɪ waɪf./",
      "properNouns": [],
      "keywords": [
        "fell in love",
        "amazing woman",
        "wife"
      ],
      "explanationAi": "Cụm từ 'fall in love with' diễn tả hành động bắt đầu yêu một ai đó. Thì quá khứ 'fell' diễn tả sự việc đã xảy ra trong quá khứ.",
      "tokenCount": 13,
      "wordTimings": [
        {
          "word": "and",
          "start": 455.89,
          "end": 456.07
        },
        {
          "word": "fell",
          "start": 456.07,
          "end": 456.31
        },
        {
          "word": "in",
          "start": 456.31,
          "end": 456.43
        },
        {
          "word": "love",
          "start": 456.43,
          "end": 456.67
        },
        {
          "word": "with",
          "start": 456.67,
          "end": 456.909
        },
        {
          "word": "an",
          "start": 456.909,
          "end": 457.029
        },
        {
          "word": "amazing",
          "start": 457.029,
          "end": 457.449
        },
        {
          "word": "woman",
          "start": 457.449,
          "end": 457.749
        },
        {
          "word": "who",
          "start": 457.749,
          "end": 457.929
        },
        {
          "word": "would",
          "start": 457.929,
          "end": 458.229
        },
        {
          "word": "become",
          "start": 458.229,
          "end": 458.588
        },
        {
          "word": "my",
          "start": 458.588,
          "end": 458.708
        },
        {
          "word": "wife.",
          "start": 458.708,
          "end": 459.08
        }
      ]
    },
    {
      "orderIndex": 93,
      "startTime": 459.78,
      "endTime": 464.1,
      "text": "Pixar went on to create the worlds first computer animated feature film, Toy Story,",
      "translationVi": "Pixar sau đó đã tạo ra bộ phim hoạt hình máy tính dài đầu tiên trên thế giới, Câu chuyện đồ chơi,",
      "ipaUs": "/ˈpɪksɑr wɛnt ɑn tu kriˈeɪt ðə wɜrldz fɜrst kəmˈpjútər ˈænəˌmeɪtɪd ˈfiʧər fɪlm, tɔɪ ˈstɔri,/",
      "properNouns": [
        "Pixar",
        "Toy Story"
      ],
      "keywords": [
        "went on",
        "animated feature film",
        "Toy Story"
      ],
      "explanationAi": "Cụm từ 'go on to do something' chỉ việc tiếp tục làm một việc gì đó sau khi hoàn thành một việc khác. 'Feature film' là phim truyện dài.",
      "tokenCount": 14,
      "wordTimings": [
        {
          "word": "Pixar",
          "start": 459.78,
          "end": 460.087
        },
        {
          "word": "went",
          "start": 460.087,
          "end": 460.332
        },
        {
          "word": "on",
          "start": 460.332,
          "end": 460.455
        },
        {
          "word": "to",
          "start": 460.455,
          "end": 460.578
        },
        {
          "word": "create",
          "start": 460.578,
          "end": 460.946
        },
        {
          "word": "the",
          "start": 460.946,
          "end": 461.13
        },
        {
          "word": "worlds",
          "start": 461.13,
          "end": 461.498
        },
        {
          "word": "first",
          "start": 461.498,
          "end": 461.805
        },
        {
          "word": "computer",
          "start": 461.805,
          "end": 462.296
        },
        {
          "word": "animated",
          "start": 462.296,
          "end": 462.787
        },
        {
          "word": "feature",
          "start": 462.787,
          "end": 463.216
        },
        {
          "word": "film,",
          "start": 463.216,
          "end": 463.535
        },
        {
          "word": "Toy",
          "start": 463.535,
          "end": 463.72
        },
        {
          "word": "Story,",
          "start": 463.72,
          "end": 464.1
        }
      ]
    },
    {
      "orderIndex": 94,
      "startTime": 464.38,
      "endTime": 469.89,
      "text": "and is now the most successful animation studio in the world.",
      "translationVi": "và hiện là hãng phim hoạt hình thành công nhất trên thế giới.",
      "ipaUs": "/ænd ɪz naʊ ðə moʊst səkˈsɛsfəl ˌænəˈmeɪʃən ˈstudioʊ ɪn ðə wɜrld./",
      "properNouns": [],
      "keywords": [
        "successful",
        "animation studio",
        "in the world"
      ],
      "explanationAi": "Cấu trúc so sánh nhất 'the most successful' dùng để chỉ sự vượt trội về mức độ thành công so với tất cả các hãng phim khác.",
      "tokenCount": 11,
      "wordTimings": [
        {
          "word": "and",
          "start": 464.38,
          "end": 464.697
        },
        {
          "word": "is",
          "start": 464.697,
          "end": 464.908
        },
        {
          "word": "now",
          "start": 464.908,
          "end": 465.224
        },
        {
          "word": "the",
          "start": 465.224,
          "end": 465.541
        },
        {
          "word": "most",
          "start": 465.541,
          "end": 465.963
        },
        {
          "word": "successful",
          "start": 465.963,
          "end": 467.019
        },
        {
          "word": "animation",
          "start": 467.019,
          "end": 467.969
        },
        {
          "word": "studio",
          "start": 467.969,
          "end": 468.602
        },
        {
          "word": "in",
          "start": 468.602,
          "end": 468.813
        },
        {
          "word": "the",
          "start": 468.813,
          "end": 469.13
        },
        {
          "word": "world.",
          "start": 469.13,
          "end": 469.89
        }
      ]
    },
    {
      "orderIndex": 95,
      "startTime": 469.98,
      "endTime": 473.8,
      "text": "In a remarkable turn of events, Apple bought NeXT,",
      "translationVi": "Trong một bước ngoặt đáng chú ý của sự kiện, Apple đã mua lại NeXT,",
      "ipaUs": "/ɪn ə rɪˈmɑrkəbəl tɜrn ʌv ɪˈvɛnts, ˈæpəl bɔt nɛkst,/",
      "properNouns": [
        "Apple",
        "NeXT"
      ],
      "keywords": [
        "remarkable turn of events",
        "bought"
      ],
      "explanationAi": "Cụm từ 'a remarkable turn of events' chỉ một chuỗi sự kiện thay đổi bất ngờ và thú vị ngoài dự đoán.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "In",
          "start": 469.98,
          "end": 470.159
        },
        {
          "word": "a",
          "start": 470.159,
          "end": 470.267
        },
        {
          "word": "remarkable",
          "start": 470.267,
          "end": 471.164
        },
        {
          "word": "turn",
          "start": 471.164,
          "end": 471.522
        },
        {
          "word": "of",
          "start": 471.522,
          "end": 471.702
        },
        {
          "word": "events,",
          "start": 471.702,
          "end": 472.347
        },
        {
          "word": "Apple",
          "start": 472.347,
          "end": 472.796
        },
        {
          "word": "bought",
          "start": 472.796,
          "end": 473.334
        },
        {
          "word": "NeXT,",
          "start": 473.334,
          "end": 473.8
        }
      ]
    },
    {
      "orderIndex": 96,
      "startTime": 473.89,
      "endTime": 479.44,
      "text": "I returned to Apple, and the technology we developed at NeXT is at the heart of Apple's current renaissance.",
      "translationVi": "Tôi đã trở lại Apple, và công nghệ mà chúng tôi phát triển tại NeXT chính là cốt lõi trong sự hồi sinh hiện tại của Apple.",
      "ipaUs": "/aɪ rɪˈtɜrnd tu ˈæpəl, ænd ðə tɛkˈnɑləʤi wi dɪˈvɛləpt æt nɛkst ɪz æt ðə hɑrt ʌv ˈæpəlz ˈkɜrənt ˈrɛnəˈsɑns./",
      "properNouns": [
        "Apple",
        "NeXT"
      ],
      "keywords": [
        "returned to",
        "technology",
        "renaissance"
      ],
      "explanationAi": "Từ 'renaissance' (/ˈrɛnəˈsɑns/ hoặc /ˈrɛnəzəns/) có nghĩa là sự hồi sinh, phục hưng. 'At the heart of' mang nghĩa là cốt lõi, trung tâm của cái gì đó.",
      "tokenCount": 19,
      "wordTimings": [
        {
          "word": "I",
          "start": 473.89,
          "end": 473.964
        },
        {
          "word": "returned",
          "start": 473.964,
          "end": 474.454
        },
        {
          "word": "to",
          "start": 474.454,
          "end": 474.576
        },
        {
          "word": "Apple,",
          "start": 474.576,
          "end": 474.956
        },
        {
          "word": "and",
          "start": 474.956,
          "end": 475.14
        },
        {
          "word": "the",
          "start": 475.14,
          "end": 475.323
        },
        {
          "word": "technology",
          "start": 475.323,
          "end": 475.936
        },
        {
          "word": "we",
          "start": 475.936,
          "end": 476.059
        },
        {
          "word": "developed",
          "start": 476.059,
          "end": 476.61
        },
        {
          "word": "at",
          "start": 476.61,
          "end": 476.732
        },
        {
          "word": "NeXT",
          "start": 476.732,
          "end": 476.977
        },
        {
          "word": "is",
          "start": 476.977,
          "end": 477.1
        },
        {
          "word": "at",
          "start": 477.1,
          "end": 477.222
        },
        {
          "word": "the",
          "start": 477.222,
          "end": 477.406
        },
        {
          "word": "heart",
          "start": 477.406,
          "end": 477.713
        },
        {
          "word": "of",
          "start": 477.713,
          "end": 477.835
        },
        {
          "word": "Apple's",
          "start": 477.835,
          "end": 478.203
        },
        {
          "word": "current",
          "start": 478.203,
          "end": 478.631
        },
        {
          "word": "renaissance.",
          "start": 478.631,
          "end": 479.44
        }
      ]
    },
    {
      "orderIndex": 97,
      "startTime": 479.89,
      "endTime": 482.78,
      "text": "And Laurene and I have a wonderful family together.",
      "translationVi": "Và Laurene cùng tôi có một gia đình tuyệt vời bên nhau.",
      "ipaUs": "/ænd lɔˈrin ænd aɪ hæv ə ˈwʌndərfəl ˈfæməli təˈɡɛðər./",
      "properNouns": [
        "Laurene"
      ],
      "keywords": [
        "wonderful family",
        "together"
      ],
      "explanationAi": "Laurene là tên vợ của Steve Jobs. Câu này thể hiện sự biết ơn về cuộc sống gia đình hạnh phúc.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "And",
          "start": 479.89,
          "end": 480.084
        },
        {
          "word": "Laurene",
          "start": 480.084,
          "end": 480.538
        },
        {
          "word": "and",
          "start": 480.538,
          "end": 480.732
        },
        {
          "word": "I",
          "start": 480.732,
          "end": 480.81
        },
        {
          "word": "have",
          "start": 480.81,
          "end": 481.069
        },
        {
          "word": "a",
          "start": 481.069,
          "end": 481.147
        },
        {
          "word": "wonderful",
          "start": 481.147,
          "end": 481.73
        },
        {
          "word": "family",
          "start": 481.73,
          "end": 482.119
        },
        {
          "word": "together.",
          "start": 482.119,
          "end": 482.78
        }
      ]
    },
    {
      "orderIndex": 98,
      "startTime": 483.88,
      "endTime": 487.75,
      "text": "I'm pretty sure none of this would have happened if I hadn't been fired from Apple.",
      "translationVi": "Tôi khá chắc chắn rằng không có điều nào trong số này xảy ra nếu tôi không bị sa thải khỏi Apple.",
      "ipaUs": "/aɪm ˈprɪti ʃʊr nʌn ʌv ðɪs wʊd hæv ˈhæpənd ɪf aɪ ˈhædənt bɪn ˈfaɪərd frʌm ˈæpəl./",
      "properNouns": [
        "Apple"
      ],
      "keywords": [
        "pretty sure",
        "would have happened",
        "fired from Apple"
      ],
      "explanationAi": "Đây là câu điều kiện loại 3 diễn tả giả thiết trái ngược với quá khứ ('if I hadn't been fired...'). 'Be fired' có nghĩa là bị sa thải.",
      "tokenCount": 16,
      "wordTimings": [
        {
          "word": "I'm",
          "start": 483.88,
          "end": 483.995
        },
        {
          "word": "pretty",
          "start": 483.995,
          "end": 484.339
        },
        {
          "word": "sure",
          "start": 484.339,
          "end": 484.569
        },
        {
          "word": "none",
          "start": 484.569,
          "end": 484.799
        },
        {
          "word": "of",
          "start": 484.799,
          "end": 484.914
        },
        {
          "word": "this",
          "start": 484.914,
          "end": 485.143
        },
        {
          "word": "would",
          "start": 485.143,
          "end": 485.43
        },
        {
          "word": "have",
          "start": 485.43,
          "end": 485.66
        },
        {
          "word": "happened",
          "start": 485.66,
          "end": 486.119
        },
        {
          "word": "if",
          "start": 486.119,
          "end": 486.234
        },
        {
          "word": "I",
          "start": 486.234,
          "end": 486.303
        },
        {
          "word": "hadn't",
          "start": 486.303,
          "end": 486.59
        },
        {
          "word": "been",
          "start": 486.59,
          "end": 486.82
        },
        {
          "word": "fired",
          "start": 486.82,
          "end": 487.107
        },
        {
          "word": "from",
          "start": 487.107,
          "end": 487.337
        },
        {
          "word": "Apple.",
          "start": 487.337,
          "end": 487.75
        }
      ]
    },
    {
      "orderIndex": 99,
      "startTime": 488.15,
      "endTime": 491.89,
      "text": "It was awful tasting medicine, but I guess the patient needed it.",
      "translationVi": "Đó là một liều thuốc có vị rất khó chịu, nhưng tôi đoán bệnh nhân đã cần đến nó.",
      "ipaUs": "/ɪt wʌz ˈɔfəl ˈteɪstɪŋ ˈmɛdəsɪn, bʌt aɪ gɛs ðə ˈpeɪʃənt ˈnidɪd ɪt./",
      "properNouns": [],
      "keywords": [
        "awful tasting medicine",
        "patient needed it"
      ],
      "explanationAi": "Đây là một dạng ẩn dụ: việc bị sa thải giống như một 'liều thuốc đắng' khó nuốt nhưng lại cần thiết để chữa bệnh.",
      "tokenCount": 12,
      "wordTimings": [
        {
          "word": "It",
          "start": 488.15,
          "end": 488.285
        },
        {
          "word": "was",
          "start": 488.285,
          "end": 488.486
        },
        {
          "word": "awful",
          "start": 488.486,
          "end": 488.823
        },
        {
          "word": "tasting",
          "start": 488.823,
          "end": 489.294
        },
        {
          "word": "medicine,",
          "start": 489.294,
          "end": 489.912
        },
        {
          "word": "but",
          "start": 489.912,
          "end": 490.114
        },
        {
          "word": "I",
          "start": 490.114,
          "end": 490.195
        },
        {
          "word": "guess",
          "start": 490.195,
          "end": 490.531
        },
        {
          "word": "the",
          "start": 490.531,
          "end": 490.733
        },
        {
          "word": "patient",
          "start": 490.733,
          "end": 491.204
        },
        {
          "word": "needed",
          "start": 491.204,
          "end": 491.607
        },
        {
          "word": "it.",
          "start": 491.607,
          "end": 491.89
        }
      ]
    },
    {
      "orderIndex": 100,
      "startTime": 492.43,
      "endTime": 496.52,
      "text": "Sometimes life hits you in the head with a brick.",
      "translationVi": "Đôi khi cuộc đời giáng một cú đánh mạnh vào đầu bạn bằng một viên gạch.",
      "ipaUs": "/ˈsʌmˌtaɪmz laɪf hɪts ju ɪn ðə hɛd wɪð ə brɪk./",
      "properNouns": [],
      "keywords": [
        "life hits you",
        "head with a brick"
      ],
      "explanationAi": "Một phép ẩn dụ mang tính hình tượng cao để chỉ những biến cố, cú sốc bất ngờ và đau đớn mà cuộc sống mang lại.",
      "tokenCount": 10,
      "wordTimings": [
        {
          "word": "Sometimes",
          "start": 492.43,
          "end": 493.319
        },
        {
          "word": "life",
          "start": 493.319,
          "end": 493.714
        },
        {
          "word": "hits",
          "start": 493.714,
          "end": 494.109
        },
        {
          "word": "you",
          "start": 494.109,
          "end": 494.406
        },
        {
          "word": "in",
          "start": 494.406,
          "end": 494.603
        },
        {
          "word": "the",
          "start": 494.603,
          "end": 494.9
        },
        {
          "word": "head",
          "start": 494.9,
          "end": 495.295
        },
        {
          "word": "with",
          "start": 495.295,
          "end": 495.69
        },
        {
          "word": "a",
          "start": 495.69,
          "end": 495.809
        },
        {
          "word": "brick.",
          "start": 495.809,
          "end": 496.52
        }
      ]
    },
    {
      "orderIndex": 101,
      "startTime": 496.61,
      "endTime": 497.86,
      "text": "Don't lose faith.",
      "translationVi": "Đừng đánh mất niềm tin.",
      "ipaUs": "/doʊnt luz feɪθ./",
      "properNouns": [],
      "keywords": [
        "lose faith"
      ],
      "explanationAi": "Cụm từ 'lose faith' nghĩa là mất đi niềm tin, sự hy vọng vào bản thân hoặc tương lai khi gặp khó khăn.",
      "tokenCount": 3,
      "wordTimings": [
        {
          "word": "Don't",
          "start": 496.61,
          "end": 496.939
        },
        {
          "word": "lose",
          "start": 496.939,
          "end": 497.268
        },
        {
          "word": "faith.",
          "start": 497.268,
          "end": 497.86
        }
      ]
    },
    {
      "orderIndex": 102,
      "startTime": 498.3,
      "endTime": 501.12,
      "text": "I'm convinced that the only thing that kept me going was that I loved",
      "translationVi": "Tôi tin chắc rằng điều duy nhất giúp tôi tiếp tục bước đi chính là việc tôi yêu",
      "ipaUs": "/aɪm kənˈvɪnst ðæt ði ˈoʊnli θɪŋ ðæt kɛpt mi ˈgoʊɪŋ wʌz ðæt aɪ lʌvd/",
      "properNouns": [],
      "keywords": [
        "convinced",
        "kept me going"
      ],
      "explanationAi": "Cụm 'keep someone going' có nghĩa là duy trì động lực, giúp ai đó tiếp tục kiên trì vượt qua nghịch cảnh.",
      "tokenCount": 14,
      "wordTimings": [
        {
          "word": "I'm",
          "start": 498.3,
          "end": 498.402
        },
        {
          "word": "convinced",
          "start": 498.402,
          "end": 498.862
        },
        {
          "word": "that",
          "start": 498.862,
          "end": 499.066
        },
        {
          "word": "the",
          "start": 499.066,
          "end": 499.22
        },
        {
          "word": "only",
          "start": 499.22,
          "end": 499.424
        },
        {
          "word": "thing",
          "start": 499.424,
          "end": 499.679
        },
        {
          "word": "that",
          "start": 499.679,
          "end": 499.884
        },
        {
          "word": "kept",
          "start": 499.884,
          "end": 500.088
        },
        {
          "word": "me",
          "start": 500.088,
          "end": 500.19
        },
        {
          "word": "going",
          "start": 500.19,
          "end": 500.446
        },
        {
          "word": "was",
          "start": 500.446,
          "end": 500.599
        },
        {
          "word": "that",
          "start": 500.599,
          "end": 500.803
        },
        {
          "word": "I",
          "start": 500.803,
          "end": 500.865
        },
        {
          "word": "loved",
          "start": 500.865,
          "end": 501.12
        }
      ]
    },
    {
      "orderIndex": 103,
      "startTime": 501.21,
      "endTime": 502.05,
      "text": "what I did.",
      "translationVi": "những gì tôi đã làm.",
      "ipaUs": "/wʌt aɪ dɪd./",
      "properNouns": [],
      "keywords": [
        "what I did"
      ],
      "explanationAi": "Mệnh đề danh ngữ 'what I did' làm tân ngữ cho động từ 'loved', chỉ công việc hoặc những việc mà ông đã cống hiến.",
      "tokenCount": 3,
      "wordTimings": [
        {
          "word": "what",
          "start": 501.21,
          "end": 501.533
        },
        {
          "word": "I",
          "start": 501.533,
          "end": 501.63
        },
        {
          "word": "did.",
          "start": 501.63,
          "end": 502.05
        }
      ]
    },
    {
      "orderIndex": 104,
      "startTime": 502.14,
      "endTime": 504.3,
      "text": "You've got to find what you love.",
      "translationVi": "Bạn phải tìm ra điều mình yêu thích.",
      "ipaUs": "/juv gɑt tu faɪnd wʌt ju lʌv./",
      "properNouns": [],
      "keywords": [
        "got to find",
        "what you love"
      ],
      "explanationAi": "Cấu trúc 'have got to' (hoặc 'got to') đồng nghĩa với 'have to', dùng để chỉ sự cần thiết, bắt buộc phải làm gì.",
      "tokenCount": 7,
      "wordTimings": [
        {
          "word": "You've",
          "start": 502.14,
          "end": 502.537
        },
        {
          "word": "got",
          "start": 502.537,
          "end": 502.775
        },
        {
          "word": "to",
          "start": 502.775,
          "end": 502.934
        },
        {
          "word": "find",
          "start": 502.934,
          "end": 503.252
        },
        {
          "word": "what",
          "start": 503.252,
          "end": 503.569
        },
        {
          "word": "you",
          "start": 503.569,
          "end": 503.808
        },
        {
          "word": "love.",
          "start": 503.808,
          "end": 504.3
        }
      ]
    },
    {
      "orderIndex": 105,
      "startTime": 504.54,
      "endTime": 507.47,
      "text": "And that is as true for your work as it is for your lovers.",
      "translationVi": "Và điều đó đúng với công việc của bạn cũng như đối với những người bạn yêu thương.",
      "ipaUs": "/ænd ðæt ɪz æz tru fɔr jʊər wɜrk æz ɪt ɪz fɔr jʊər ˈlʌvərz./",
      "properNouns": [],
      "keywords": [
        "as true for",
        "work",
        "lovers"
      ],
      "explanationAi": "Cấu trúc so sánh bằng 'as... as' nhấn mạnh rằng tình yêu công sẻ cũng quan trọng và đúng đắn hệt như tình yêu đôi lứa.",
      "tokenCount": 14,
      "wordTimings": [
        {
          "word": "And",
          "start": 504.54,
          "end": 504.726
        },
        {
          "word": "that",
          "start": 504.726,
          "end": 504.975
        },
        {
          "word": "is",
          "start": 504.975,
          "end": 505.099
        },
        {
          "word": "as",
          "start": 505.099,
          "end": 505.223
        },
        {
          "word": "true",
          "start": 505.223,
          "end": 505.471
        },
        {
          "word": "for",
          "start": 505.471,
          "end": 505.657
        },
        {
          "word": "your",
          "start": 505.657,
          "end": 505.906
        },
        {
          "word": "work",
          "start": 505.906,
          "end": 506.154
        },
        {
          "word": "as",
          "start": 506.154,
          "end": 506.278
        },
        {
          "word": "it",
          "start": 506.278,
          "end": 506.402
        },
        {
          "word": "is",
          "start": 506.402,
          "end": 506.526
        },
        {
          "word": "for",
          "start": 506.526,
          "end": 506.713
        },
        {
          "word": "your",
          "start": 506.713,
          "end": 506.961
        },
        {
          "word": "lovers.",
          "start": 506.961,
          "end": 507.47
        }
      ]
    },
    {
      "orderIndex": 106,
      "startTime": 508.17,
      "endTime": 510.01,
      "text": "Your work is going to fill a large part of your life,",
      "translationVi": "Công việc của bạn sẽ chiếm một phần lớn trong cuộc đời bạn,",
      "ipaUs": "/jʊər wɜrk ɪz ˈgoʊɪŋ tu fɪl ə lɑrʤ pɑrt ʌv jʊər laɪf,/",
      "properNouns": [],
      "keywords": [
        "fill a large part",
        "life"
      ],
      "explanationAi": "Cụm 'fill a large part of' có nghĩa là chiếm phần lớn thời gian và không gian trong cuộc sống của một người.",
      "tokenCount": 12,
      "wordTimings": [
        {
          "word": "Your",
          "start": 508.17,
          "end": 508.344
        },
        {
          "word": "work",
          "start": 508.344,
          "end": 508.517
        },
        {
          "word": "is",
          "start": 508.517,
          "end": 508.604
        },
        {
          "word": "going",
          "start": 508.604,
          "end": 508.821
        },
        {
          "word": "to",
          "start": 508.821,
          "end": 508.908
        },
        {
          "word": "fill",
          "start": 508.908,
          "end": 509.081
        },
        {
          "word": "a",
          "start": 509.081,
          "end": 509.133
        },
        {
          "word": "large",
          "start": 509.133,
          "end": 509.35
        },
        {
          "word": "part",
          "start": 509.35,
          "end": 509.524
        },
        {
          "word": "of",
          "start": 509.524,
          "end": 509.611
        },
        {
          "word": "your",
          "start": 509.611,
          "end": 509.784
        },
        {
          "word": "life,",
          "start": 509.784,
          "end": 510.01
        }
      ]
    },
    {
      "orderIndex": 107,
      "startTime": 510.1,
      "endTime": 512.36,
      "text": "and the only way to be truly satisfied",
      "translationVi": "và cách duy nhất để thực sự thỏa mãn",
      "ipaUs": "/ænd ði ˈoʊnli weɪ tu bi ˈtruli ˈsætəsˌfaɪd/",
      "properNouns": [],
      "keywords": [
        "only way",
        "truly satisfied"
      ],
      "explanationAi": "Tính từ 'satisfied' có nghĩa là hài lòng, thỏa mãn với những gì mình đạt được.",
      "tokenCount": 8,
      "wordTimings": [
        {
          "word": "and",
          "start": 510.1,
          "end": 510.319
        },
        {
          "word": "the",
          "start": 510.319,
          "end": 510.537
        },
        {
          "word": "only",
          "start": 510.537,
          "end": 510.829
        },
        {
          "word": "way",
          "start": 510.829,
          "end": 511.048
        },
        {
          "word": "to",
          "start": 511.048,
          "end": 511.194
        },
        {
          "word": "be",
          "start": 511.194,
          "end": 511.339
        },
        {
          "word": "truly",
          "start": 511.339,
          "end": 511.704
        },
        {
          "word": "satisfied",
          "start": 511.704,
          "end": 512.36
        }
      ]
    },
    {
      "orderIndex": 108,
      "startTime": 512.45,
      "endTime": 514.81,
      "text": "is to do what you believe is great work.",
      "translationVi": "chính là làm những gì bạn tin là công việc tuyệt vời.",
      "ipaUs": "/ɪz tu du wʌt ju bɪˈliv ɪz greɪt wɜrk./",
      "properNouns": [],
      "keywords": [
        "believe",
        "great work"
      ],
      "explanationAi": "Cấu trúc 'is to do what you believe is...' dùng để xác định rõ giải pháp hoặc cách thức để đạt được mục tiêu.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "is",
          "start": 512.45,
          "end": 512.592
        },
        {
          "word": "to",
          "start": 512.592,
          "end": 512.734
        },
        {
          "word": "do",
          "start": 512.734,
          "end": 512.877
        },
        {
          "word": "what",
          "start": 512.877,
          "end": 513.161
        },
        {
          "word": "you",
          "start": 513.161,
          "end": 513.374
        },
        {
          "word": "believe",
          "start": 513.374,
          "end": 513.872
        },
        {
          "word": "is",
          "start": 513.872,
          "end": 514.014
        },
        {
          "word": "great",
          "start": 514.014,
          "end": 514.369
        },
        {
          "word": "work.",
          "start": 514.369,
          "end": 514.81
        }
      ]
    },
    {
      "orderIndex": 109,
      "startTime": 515.08,
      "endTime": 518.37,
      "text": "And the only way to do great work is to love what you do.",
      "translationVi": "Và cách duy nhất để làm nên những việc lớn lao là yêu thích những gì bạn làm.",
      "ipaUs": "/ænd ði ˈoʊnli weɪ tu du ɡreɪt wɜrk ɪz tu lʌv wʌt ju du/",
      "properNouns": [],
      "keywords": [
        "great work",
        "love what you do"
      ],
      "explanationAi": "Câu nói nổi tiếng khuyên chúng ta nên tìm kiếm đam mê trong công việc để đạt được thành tựu thực sự.",
      "tokenCount": 14,
      "wordTimings": [
        {
          "word": "And",
          "start": 515.08,
          "end": 515.298
        },
        {
          "word": "the",
          "start": 515.298,
          "end": 515.517
        },
        {
          "word": "only",
          "start": 515.517,
          "end": 515.808
        },
        {
          "word": "way",
          "start": 515.808,
          "end": 516.026
        },
        {
          "word": "to",
          "start": 516.026,
          "end": 516.172
        },
        {
          "word": "do",
          "start": 516.172,
          "end": 516.317
        },
        {
          "word": "great",
          "start": 516.317,
          "end": 516.681
        },
        {
          "word": "work",
          "start": 516.681,
          "end": 516.972
        },
        {
          "word": "is",
          "start": 516.972,
          "end": 517.118
        },
        {
          "word": "to",
          "start": 517.118,
          "end": 517.264
        },
        {
          "word": "love",
          "start": 517.264,
          "end": 517.555
        },
        {
          "word": "what",
          "start": 517.555,
          "end": 517.846
        },
        {
          "word": "you",
          "start": 517.846,
          "end": 518.064
        },
        {
          "word": "do.",
          "start": 518.064,
          "end": 518.37
        }
      ]
    },
    {
      "orderIndex": 110,
      "startTime": 518.46,
      "endTime": 522.1,
      "text": "If you haven't found it yet, keep looking.",
      "translationVi": "Nếu bạn vẫn chưa tìm thấy nó, hãy tiếp tục tìm kiếm.",
      "ipaUs": "/ɪf ju ˈhævənt faʊnd ɪt jɛt, kip ˈlʊkɪŋ/",
      "properNouns": [],
      "keywords": [
        "haven't found",
        "keep looking"
      ],
      "explanationAi": "Cấu trúc 'keep + V-ing' diễn tả hành động tiếp diễn không ngừng nghỉ.",
      "tokenCount": 8,
      "wordTimings": [
        {
          "word": "If",
          "start": 518.46,
          "end": 518.666
        },
        {
          "word": "you",
          "start": 518.666,
          "end": 518.974
        },
        {
          "word": "haven't",
          "start": 518.974,
          "end": 519.591
        },
        {
          "word": "found",
          "start": 519.591,
          "end": 520.105
        },
        {
          "word": "it",
          "start": 520.105,
          "end": 520.311
        },
        {
          "word": "yet,",
          "start": 520.311,
          "end": 520.743
        },
        {
          "word": "keep",
          "start": 520.743,
          "end": 521.154
        },
        {
          "word": "looking.",
          "start": 521.154,
          "end": 522.1
        }
      ]
    },
    {
      "orderIndex": 111,
      "startTime": 522.19,
      "endTime": 523.12,
      "text": "Don't settle.",
      "translationVi": "Đừng thỏa hiệp (với thực tại tầm thường).",
      "ipaUs": "/doʊnt ˈsɛtəl/",
      "properNouns": [],
      "keywords": [
        "settle"
      ],
      "explanationAi": "Từ 'settle' ở đây mang nghĩa chấp nhận một cuộc sống hoặc công việc làng nhàng, không như ý muốn.",
      "tokenCount": 2,
      "wordTimings": [
        {
          "word": "Don't",
          "start": 522.19,
          "end": 522.495
        },
        {
          "word": "settle.",
          "start": 522.495,
          "end": 523.12
        }
      ]
    },
    {
      "orderIndex": 112,
      "startTime": 523.74,
      "endTime": 527.42,
      "text": "As with all matters of the heart, you'll know when you find it.",
      "translationVi": "Cũng như mọi vấn đề của con tim, bạn sẽ nhận ra khi tìm thấy nó.",
      "ipaUs": "/æz wɪð ɔl ˈmætərz ʌv ðə hɑrt, jul noʊ wɛn ju faɪnd ɪt/",
      "properNouns": [],
      "keywords": [
        "matters of the heart",
        "you'll know"
      ],
      "explanationAi": "Cụm từ 'matters of the heart' chỉ các vấn đề liên quan đến tình cảm và cảm xúc sâu kín.",
      "tokenCount": 13,
      "wordTimings": [
        {
          "word": "As",
          "start": 523.74,
          "end": 523.883
        },
        {
          "word": "with",
          "start": 523.883,
          "end": 524.17
        },
        {
          "word": "all",
          "start": 524.17,
          "end": 524.384
        },
        {
          "word": "matters",
          "start": 524.384,
          "end": 524.886
        },
        {
          "word": "of",
          "start": 524.886,
          "end": 525.029
        },
        {
          "word": "the",
          "start": 525.029,
          "end": 525.244
        },
        {
          "word": "heart,",
          "start": 525.244,
          "end": 525.687
        },
        {
          "word": "you'll",
          "start": 525.687,
          "end": 526.045
        },
        {
          "word": "know",
          "start": 526.045,
          "end": 526.332
        },
        {
          "word": "when",
          "start": 526.332,
          "end": 526.618
        },
        {
          "word": "you",
          "start": 526.618,
          "end": 526.833
        },
        {
          "word": "find",
          "start": 526.833,
          "end": 527.119
        },
        {
          "word": "it.",
          "start": 527.119,
          "end": 527.42
        }
      ]
    },
    {
      "orderIndex": 113,
      "startTime": 527.51,
      "endTime": 531.99,
      "text": "And, like any great relationship, it just gets better and better as the years roll on.",
      "translationVi": "Và giống như bất kỳ mối quan hệ tuyệt vời nào, nó ngày càng tốt đẹp hơn khi năm tháng trôi qua.",
      "ipaUs": "/ænd, laɪk ˈɛni ɡreɪt rɪˈleɪʃənˌʃɪp, ɪt dʒʌst ɡɛts ˈbɛtər ænd ˈbɛtər æz ðə jɪrz roʊl ɑn/",
      "properNouns": [],
      "keywords": [
        "relationship",
        "roll on"
      ],
      "explanationAi": "Cụm 'roll on' ở đây mô tả thời gian trôi đi một cách tự nhiên và liên tục.",
      "tokenCount": 16,
      "wordTimings": [
        {
          "word": "And,",
          "start": 527.51,
          "end": 527.769
        },
        {
          "word": "like",
          "start": 527.769,
          "end": 528.016
        },
        {
          "word": "any",
          "start": 528.016,
          "end": 528.201
        },
        {
          "word": "great",
          "start": 528.201,
          "end": 528.51
        },
        {
          "word": "relationship,",
          "start": 528.51,
          "end": 529.324
        },
        {
          "word": "it",
          "start": 529.324,
          "end": 529.448
        },
        {
          "word": "just",
          "start": 529.448,
          "end": 529.694
        },
        {
          "word": "gets",
          "start": 529.694,
          "end": 529.941
        },
        {
          "word": "better",
          "start": 529.941,
          "end": 530.312
        },
        {
          "word": "and",
          "start": 530.312,
          "end": 530.497
        },
        {
          "word": "better",
          "start": 530.497,
          "end": 530.867
        },
        {
          "word": "as",
          "start": 530.867,
          "end": 530.99
        },
        {
          "word": "the",
          "start": 530.99,
          "end": 531.175
        },
        {
          "word": "years",
          "start": 531.175,
          "end": 531.484
        },
        {
          "word": "roll",
          "start": 531.484,
          "end": 531.731
        },
        {
          "word": "on.",
          "start": 531.731,
          "end": 531.99
        }
      ]
    },
    {
      "orderIndex": 114,
      "startTime": 532.26,
      "endTime": 534.5,
      "text": "So keep looking.",
      "translationVi": "Thế nên hãy tiếp tục tìm kiếm nhé.",
      "ipaUs": "/soʊ kip ˈlʊkɪŋ/",
      "properNouns": [],
      "keywords": [
        "keep looking"
      ],
      "explanationAi": "Một lời khuyên ngắn gọn, mạnh mẽ được lặp lại nhằm nhấn mạnh tầm quan trọng của việc không bỏ cuộc.",
      "tokenCount": 3,
      "wordTimings": [
        {
          "word": "So",
          "start": 532.26,
          "end": 532.555
        },
        {
          "word": "keep",
          "start": 532.555,
          "end": 533.144
        },
        {
          "word": "looking.",
          "start": 533.144,
          "end": 534.5
        }
      ]
    },
    {
      "orderIndex": 115,
      "startTime": 534.59,
      "endTime": 536.15,
      "text": "Don't settle.",
      "translationVi": "Đừng thỏa hiệp.",
      "ipaUs": "/doʊnt ˈsɛtəl/",
      "properNouns": [],
      "keywords": [
        "settle"
      ],
      "explanationAi": "Việc lặp lại từ 'Don't settle' tạo điểm nhấn cảm xúc cho bài diễn văn.",
      "tokenCount": 2,
      "wordTimings": [
        {
          "word": "Don't",
          "start": 534.59,
          "end": 535.101
        },
        {
          "word": "settle.",
          "start": 535.101,
          "end": 536.15
        }
      ]
    },
    {
      "orderIndex": 116,
      "startTime": 545.3,
      "endTime": 548.49,
      "text": "My third story is about death.",
      "translationVi": "Câu chuyện thứ ba của tôi là về cái chết.",
      "ipaUs": "/maɪ θɜrd ˈstɔri ɪz əˈbaʊt dɛθ/",
      "properNouns": [],
      "keywords": [
        "third story",
        "death"
      ],
      "explanationAi": "Giới thiệu chương cuối cùng và cũng là chương sâu sắc nhất trong bài phát biểu của Steve Jobs.",
      "tokenCount": 6,
      "wordTimings": [
        {
          "word": "My",
          "start": 545.3,
          "end": 545.544
        },
        {
          "word": "third",
          "start": 545.544,
          "end": 546.152
        },
        {
          "word": "story",
          "start": 546.152,
          "end": 546.761
        },
        {
          "word": "is",
          "start": 546.761,
          "end": 547.005
        },
        {
          "word": "about",
          "start": 547.005,
          "end": 547.613
        },
        {
          "word": "death.",
          "start": 547.613,
          "end": 548.49
        }
      ]
    },
    {
      "orderIndex": 117,
      "startTime": 549.27,
      "endTime": 552.44,
      "text": "When I was 17, I read a quote that went something like:",
      "translationVi": "Khi tôi 17 tuổi, tôi đọc được một câu nói đại loại như thế này:",
      "ipaUs": "/wɛn aɪ wʌz ˈsɛvənˈtin, aɪ rɛd ə kwoʊt ðæt wɛnt ˈsʌmθɪŋ laɪk/",
      "properNouns": [],
      "keywords": [
        "quote",
        "went something like"
      ],
      "explanationAi": "Cụm 'went something like' dùng để giới thiệu lại nội dung của một câu nói mà không nhớ chính xác từng từ.",
      "tokenCount": 12,
      "wordTimings": [
        {
          "word": "When",
          "start": 549.27,
          "end": 549.552
        },
        {
          "word": "I",
          "start": 549.552,
          "end": 549.636
        },
        {
          "word": "was",
          "start": 549.636,
          "end": 549.848
        },
        {
          "word": "17,",
          "start": 549.848,
          "end": 550.073
        },
        {
          "word": "I",
          "start": 550.073,
          "end": 550.158
        },
        {
          "word": "read",
          "start": 550.158,
          "end": 550.439
        },
        {
          "word": "a",
          "start": 550.439,
          "end": 550.524
        },
        {
          "word": "quote",
          "start": 550.524,
          "end": 550.876
        },
        {
          "word": "that",
          "start": 550.876,
          "end": 551.158
        },
        {
          "word": "went",
          "start": 551.158,
          "end": 551.44
        },
        {
          "word": "something",
          "start": 551.44,
          "end": 552.074
        },
        {
          "word": "like:",
          "start": 552.074,
          "end": 552.44
        }
      ]
    },
    {
      "orderIndex": 118,
      "startTime": 552.53,
      "endTime": 555.75,
      "text": "\"If you live each day as if it was your last,",
      "translationVi": "\"Nếu bạn sống mỗi ngày như thể đó là ngày cuối cùng của mình,\"",
      "ipaUs": "/ɪf ju lɪv ઈtʃ deɪ æz ɪf ɪt wʌz jʊər læst/",
      "properNouns": [],
      "keywords": [
        "live each day",
        "last"
      ],
      "explanationAi": "Cấu trúc câu điều kiện giả định 'as if it was...' diễn tả một tình huống không có thực hoặc mang tính giả định cao.",
      "tokenCount": 11,
      "wordTimings": [
        {
          "word": "\"If",
          "start": 552.53,
          "end": 552.718
        },
        {
          "word": "you",
          "start": 552.718,
          "end": 553.001
        },
        {
          "word": "live",
          "start": 553.001,
          "end": 553.377
        },
        {
          "word": "each",
          "start": 553.377,
          "end": 553.754
        },
        {
          "word": "day",
          "start": 553.754,
          "end": 554.036
        },
        {
          "word": "as",
          "start": 554.036,
          "end": 554.225
        },
        {
          "word": "if",
          "start": 554.225,
          "end": 554.413
        },
        {
          "word": "it",
          "start": 554.413,
          "end": 554.601
        },
        {
          "word": "was",
          "start": 554.601,
          "end": 554.884
        },
        {
          "word": "your",
          "start": 554.884,
          "end": 555.26
        },
        {
          "word": "last,",
          "start": 555.26,
          "end": 555.75
        }
      ]
    },
    {
      "orderIndex": 119,
      "startTime": 555.91,
      "endTime": 557.97,
      "text": "someday you'll most certainly be right.\"",
      "translationVi": "thì một ngày nào đó chắc chắn bạn sẽ đúng.\"",
      "ipaUs": "/ˈsʌmˌdeɪ jul moʊst ˈsɜrtənli bi raɪt/",
      "properNouns": [],
      "keywords": [
        "someday",
        "most certainly"
      ],
      "explanationAi": "Trạng từ 'most certainly' dùng để nhấn mạnh mức độ chắc chắn cao.",
      "tokenCount": 6,
      "wordTimings": [
        {
          "word": "someday",
          "start": 555.91,
          "end": 556.361
        },
        {
          "word": "you'll",
          "start": 556.361,
          "end": 556.683
        },
        {
          "word": "most",
          "start": 556.683,
          "end": 556.94
        },
        {
          "word": "certainly",
          "start": 556.94,
          "end": 557.519
        },
        {
          "word": "be",
          "start": 557.519,
          "end": 557.648
        },
        {
          "word": "right.\"",
          "start": 557.648,
          "end": 557.97
        }
      ]
    },
    {
      "orderIndex": 120,
      "startTime": 560.86,
      "endTime": 565.36,
      "text": "It made an impression on me, and since then, for the past 33 years,",
      "translationVi": "Nó đã để lại ấn tượng sâu sắc với tôi, và kể từ đó, suốt 33 năm qua,",
      "ipaUs": "/ɪt meɪd ən ɪmˈprɛʃən ɑn mi, ænd sɪns ðɛn, fɔr ðə pæst ˈθɜrti-θri jɪrz/",
      "properNouns": [],
      "keywords": [
        "impression",
        "past 33 years"
      ],
      "explanationAi": "Cụm 'make an impression on someone' có nghĩa là gây ấn tượng với ai đó.",
      "tokenCount": 14,
      "wordTimings": [
        {
          "word": "It",
          "start": 560.86,
          "end": 561.025
        },
        {
          "word": "made",
          "start": 561.025,
          "end": 561.355
        },
        {
          "word": "an",
          "start": 561.355,
          "end": 561.519
        },
        {
          "word": "impression",
          "start": 561.519,
          "end": 562.344
        },
        {
          "word": "on",
          "start": 562.344,
          "end": 562.508
        },
        {
          "word": "me,",
          "start": 562.508,
          "end": 562.772
        },
        {
          "word": "and",
          "start": 562.772,
          "end": 563.019
        },
        {
          "word": "since",
          "start": 563.019,
          "end": 563.431
        },
        {
          "word": "then,",
          "start": 563.431,
          "end": 563.86
        },
        {
          "word": "for",
          "start": 563.86,
          "end": 564.107
        },
        {
          "word": "the",
          "start": 564.107,
          "end": 564.355
        },
        {
          "word": "past",
          "start": 564.355,
          "end": 564.684
        },
        {
          "word": "33",
          "start": 564.684,
          "end": 564.849
        },
        {
          "word": "years,",
          "start": 564.849,
          "end": 565.36
        }
      ]
    },
    {
      "orderIndex": 121,
      "startTime": 565.52,
      "endTime": 567.05,
      "text": "I have looked in the mirror every morning",
      "translationVi": "tôi đã nhìn vào gương vào mỗi buổi sáng",
      "ipaUs": "/aɪ hæv lʊkt ɪn ðə ˈmɪrər ˈɛvri ˈmɔrnɪŋ/",
      "properNouns": [],
      "keywords": [
        "looked in the mirror",
        "every morning"
      ],
      "explanationAi": "Thì hiện tại hoàn thành 'I have looked' diễn tả một hành động lặp đi lặp lại từ quá khứ đến hiện tại.",
      "tokenCount": 8,
      "wordTimings": [
        {
          "word": "I",
          "start": 565.52,
          "end": 565.574
        },
        {
          "word": "have",
          "start": 565.574,
          "end": 565.753
        },
        {
          "word": "looked",
          "start": 565.753,
          "end": 566.021
        },
        {
          "word": "in",
          "start": 566.021,
          "end": 566.111
        },
        {
          "word": "the",
          "start": 566.111,
          "end": 566.245
        },
        {
          "word": "mirror",
          "start": 566.245,
          "end": 566.513
        },
        {
          "word": "every",
          "start": 566.513,
          "end": 566.737
        },
        {
          "word": "morning",
          "start": 566.737,
          "end": 567.05
        }
      ]
    },
    {
      "orderIndex": 122,
      "startTime": 567.14,
      "endTime": 569.93,
      "text": "and asked myself: \"If today were the last day of my life,",
      "translationVi": "và tự hỏi bản thân rằng: \"Nếu hôm nay là ngày cuối cùng trong đời tôi,",
      "ipaUs": "/ænd æskt maɪˈsɛlf: ɪf təˈdeɪ wɜr ðə læst deɪ ʌv maɪ laɪf/",
      "properNouns": [],
      "keywords": [
        "asked myself",
        "last day of my life"
      ],
      "explanationAi": "Sử dụng câu điều kiện loại 2 ('were') cho một giả định trái ngược với thực tế ở hiện tại.",
      "tokenCount": 12,
      "wordTimings": [
        {
          "word": "and",
          "start": 567.14,
          "end": 567.324
        },
        {
          "word": "asked",
          "start": 567.324,
          "end": 567.632
        },
        {
          "word": "myself:",
          "start": 567.632,
          "end": 568.074
        },
        {
          "word": "\"If",
          "start": 568.074,
          "end": 568.197
        },
        {
          "word": "today",
          "start": 568.197,
          "end": 568.504
        },
        {
          "word": "were",
          "start": 568.504,
          "end": 568.75
        },
        {
          "word": "the",
          "start": 568.75,
          "end": 568.934
        },
        {
          "word": "last",
          "start": 568.934,
          "end": 569.18
        },
        {
          "word": "day",
          "start": 569.18,
          "end": 569.365
        },
        {
          "word": "of",
          "start": 569.365,
          "end": 569.488
        },
        {
          "word": "my",
          "start": 569.488,
          "end": 569.61
        },
        {
          "word": "life,",
          "start": 569.61,
          "end": 569.93
        }
      ]
    },
    {
      "orderIndex": 123,
      "startTime": 570.02,
      "endTime": 573.72,
      "text": "would I want to do what I am about to do today?\"",
      "translationVi": "liệu tôi có muốn làm những việc tôi chuẩn bị làm hôm nay không?\"",
      "ipaUs": "/wʊd aɪ wɑnt tu du wʌt aɪ æm əˈbaʊt tu du təˈdeɪ/",
      "properNouns": [],
      "keywords": [
        "about to do",
        "today"
      ],
      "explanationAi": "Cấu trúc 'be about to do something' diễn tả một việc sắp sửa xảy ra ngay trong tương lai gần.",
      "tokenCount": 12,
      "wordTimings": [
        {
          "word": "would",
          "start": 570.02,
          "end": 570.543
        },
        {
          "word": "I",
          "start": 570.543,
          "end": 570.668
        },
        {
          "word": "want",
          "start": 570.668,
          "end": 571.086
        },
        {
          "word": "to",
          "start": 571.086,
          "end": 571.295
        },
        {
          "word": "do",
          "start": 571.295,
          "end": 571.504
        },
        {
          "word": "what",
          "start": 571.504,
          "end": 571.922
        },
        {
          "word": "I",
          "start": 571.922,
          "end": 572.048
        },
        {
          "word": "am",
          "start": 572.048,
          "end": 572.257
        },
        {
          "word": "about",
          "start": 572.257,
          "end": 572.779
        },
        {
          "word": "to",
          "start": 572.779,
          "end": 572.988
        },
        {
          "word": "do",
          "start": 572.988,
          "end": 573.197
        },
        {
          "word": "today?\"",
          "start": 573.197,
          "end": 573.72
        }
      ]
    },
    {
      "orderIndex": 124,
      "startTime": 574.31,
      "endTime": 577.67,
      "text": "And whenever the answer has been \"No\" for too many days in a row,",
      "translationVi": "Và bất cứ khi nào câu trả lời là \"Không\" trong nhiều ngày liên tiếp,",
      "ipaUs": "/ænd wɛnˈɛvər ði ˈænsər hæz bin noʊ fɔr tu ˈmɛni deɪz ɪn ə roʊ/",
      "properNouns": [],
      "keywords": [
        "in a row",
        "whenever"
      ],
      "explanationAi": "Cụm từ 'in a row' có nghĩa là liên tiếp, không ngắt quãng.",
      "tokenCount": 14,
      "wordTimings": [
        {
          "word": "And",
          "start": 574.31,
          "end": 574.51
        },
        {
          "word": "whenever",
          "start": 574.51,
          "end": 575.043
        },
        {
          "word": "the",
          "start": 575.043,
          "end": 575.243
        },
        {
          "word": "answer",
          "start": 575.243,
          "end": 575.643
        },
        {
          "word": "has",
          "start": 575.643,
          "end": 575.843
        },
        {
          "word": "been",
          "start": 575.843,
          "end": 576.11
        },
        {
          "word": "\"No\"",
          "start": 576.11,
          "end": 576.243
        },
        {
          "word": "for",
          "start": 576.243,
          "end": 576.443
        },
        {
          "word": "too",
          "start": 576.443,
          "end": 576.643
        },
        {
          "word": "many",
          "start": 576.643,
          "end": 576.91
        },
        {
          "word": "days",
          "start": 576.91,
          "end": 577.177
        },
        {
          "word": "in",
          "start": 577.177,
          "end": 577.31
        },
        {
          "word": "a",
          "start": 577.31,
          "end": 577.39
        },
        {
          "word": "row,",
          "start": 577.39,
          "end": 577.67
        }
      ]
    },
    {
      "orderIndex": 125,
      "startTime": 577.92,
      "endTime": 579.56,
      "text": "I know I need to change something.",
      "translationVi": "tôi biết mình cần phải thay đổi điều gì đó.",
      "ipaUs": "/aɪ noʊ aɪ nid tu tʃeɪndʒ ˈsʌmθɪŋ/",
      "properNouns": [],
      "keywords": [
        "need to change",
        "something"
      ],
      "explanationAi": "Một quyết định tỉnh táo và dứt khoát khi đối mặt với sự trì trệ trong cuộc sống.",
      "tokenCount": 7,
      "wordTimings": [
        {
          "word": "I",
          "start": 577.92,
          "end": 577.986
        },
        {
          "word": "know",
          "start": 577.986,
          "end": 578.208
        },
        {
          "word": "I",
          "start": 578.208,
          "end": 578.275
        },
        {
          "word": "need",
          "start": 578.275,
          "end": 578.496
        },
        {
          "word": "to",
          "start": 578.496,
          "end": 578.607
        },
        {
          "word": "change",
          "start": 578.607,
          "end": 578.939
        },
        {
          "word": "something.",
          "start": 578.939,
          "end": 579.56
        }
      ]
    },
    {
      "orderIndex": 126,
      "startTime": 580.57,
      "endTime": 583.84,
      "text": "Remembering that I'll be dead soon is the most important",
      "translationVi": "Nhớ rằng tôi sẽ sớm chết đi là điều quan trọng nhất",
      "ipaUs": "/rɪˈmɛmbərɪŋ ðæt aɪl bi dɛd sun ɪz ðə moʊst ɪmˈpɔrtənt/",
      "properNouns": [],
      "keywords": [
        "dead soon",
        "most important"
      ],
      "explanationAi": "Danh động từ 'Remembering' đóng vai trò là chủ ngữ của cả câu.",
      "tokenCount": 10,
      "wordTimings": [
        {
          "word": "Remembering",
          "start": 580.57,
          "end": 581.352
        },
        {
          "word": "that",
          "start": 581.352,
          "end": 581.636
        },
        {
          "word": "I'll",
          "start": 581.636,
          "end": 581.85
        },
        {
          "word": "be",
          "start": 581.85,
          "end": 581.992
        },
        {
          "word": "dead",
          "start": 581.992,
          "end": 582.276
        },
        {
          "word": "soon",
          "start": 582.276,
          "end": 582.56
        },
        {
          "word": "is",
          "start": 582.56,
          "end": 582.703
        },
        {
          "word": "the",
          "start": 582.703,
          "end": 582.916
        },
        {
          "word": "most",
          "start": 582.916,
          "end": 583.2
        },
        {
          "word": "important",
          "start": 583.2,
          "end": 583.84
        }
      ]
    },
    {
      "orderIndex": 127,
      "startTime": 583.93,
      "endTime": 587.21,
      "text": "tool I've ever encountered to help me make the big choices in life.",
      "translationVi": "công cụ mà tôi từng gặp để giúp tôi đưa ra những lựa chọn lớn trong đời.",
      "ipaUs": "/tul aɪv ˈɛvər ɪnˈkaʊntərd tu hɛlp mi meɪk ðə bɪɡ ʧɔɪsɪz ɪn laɪf/",
      "properNouns": [],
      "keywords": [
        "encountered",
        "choices"
      ],
      "explanationAi": "Cấu trúc 'ever encountered' nhấn mạnh trải nghiệm cá nhân. 'Choices in life' dùng để chỉ những quyết định quan trọng trong cuộc đời.",
      "tokenCount": 13,
      "wordTimings": [
        {
          "word": "tool",
          "start": 583.93,
          "end": 584.168
        },
        {
          "word": "I've",
          "start": 584.168,
          "end": 584.346
        },
        {
          "word": "ever",
          "start": 584.346,
          "end": 584.584
        },
        {
          "word": "encountered",
          "start": 584.584,
          "end": 585.237
        },
        {
          "word": "to",
          "start": 585.237,
          "end": 585.356
        },
        {
          "word": "help",
          "start": 585.356,
          "end": 585.594
        },
        {
          "word": "me",
          "start": 585.594,
          "end": 585.713
        },
        {
          "word": "make",
          "start": 585.713,
          "end": 585.95
        },
        {
          "word": "the",
          "start": 585.95,
          "end": 586.129
        },
        {
          "word": "big",
          "start": 586.129,
          "end": 586.307
        },
        {
          "word": "choices",
          "start": 586.307,
          "end": 586.723
        },
        {
          "word": "in",
          "start": 586.723,
          "end": 586.842
        },
        {
          "word": "life.",
          "start": 586.842,
          "end": 587.21
        }
      ]
    },
    {
      "orderIndex": 128,
      "startTime": 587.92,
      "endTime": 594.64,
      "text": "Because almost everything all external expectations, all pride, all fear of embarrassment or failure -",
      "translationVi": "Bởi vì hầu như mọi thứ - tất cả kỳ vọng bên ngoài, mọi sự kiêu hãnh, mọi nỗi sợ bị bẽ mặt hay thất bại -",
      "ipaUs": "/bɪˈkɔz ˈɔlmˌoʊst ˈɛvriˌθɪŋ ɔl ɪkˈstɜrnəl ˌɛkspɛkˈsteɪʃənz, ɔl praɪd, ɔl fɪr ʌv ɪmˈbɛrəsmənt ɔr ˈfeɪljər/",
      "properNouns": [],
      "keywords": [
        "external expectations",
        "embarrassment"
      ],
      "explanationAi": "Cụm từ 'external expectations' chỉ những kỳ vọng từ bên ngoài xã hội áp đặt lên chúng ta. 'Embarrassment' có nghĩa là sự xấu hổ hoặc bẽ mặt.",
      "tokenCount": 14,
      "wordTimings": [
        {
          "word": "Because",
          "start": 587.92,
          "end": 588.451
        },
        {
          "word": "almost",
          "start": 588.451,
          "end": 588.906
        },
        {
          "word": "everything",
          "start": 588.906,
          "end": 589.664
        },
        {
          "word": "all",
          "start": 589.664,
          "end": 589.892
        },
        {
          "word": "external",
          "start": 589.892,
          "end": 590.499
        },
        {
          "word": "expectations,",
          "start": 590.499,
          "end": 591.5
        },
        {
          "word": "all",
          "start": 591.5,
          "end": 591.727
        },
        {
          "word": "pride,",
          "start": 591.727,
          "end": 592.198
        },
        {
          "word": "all",
          "start": 592.198,
          "end": 592.425
        },
        {
          "word": "fear",
          "start": 592.425,
          "end": 592.729
        },
        {
          "word": "of",
          "start": 592.729,
          "end": 592.88
        },
        {
          "word": "embarrassment",
          "start": 592.88,
          "end": 593.866
        },
        {
          "word": "or",
          "start": 593.866,
          "end": 594.018
        },
        {
          "word": "failure",
          "start": 594.018,
          "end": 594.549
        },
        {
          "word": "-",
          "start": 594.549,
          "end": 594.64
        }
      ]
    },
    {
      "orderIndex": 129,
      "startTime": 594.87,
      "endTime": 597.72,
      "text": "these things just fall away in the face of death,",
      "translationVi": "những thứ này sẽ biến mất khi đối mặt với cái chết,",
      "ipaUs": "/ðiːz θɪŋz ʤʌst fɔl əˈweɪ ɪn ðə feɪs ʌv dɛθ/",
      "properNouns": [],
      "keywords": [
        "fall away",
        "in the face of"
      ],
      "explanationAi": "Cụm động từ 'fall away' nghĩa là tan biến hoặc phai nhạt đi. 'In the face of' diễn tả thái độ hoặc tình huống khi phải đối đầu với điều gì đó.",
      "tokenCount": 10,
      "wordTimings": [
        {
          "word": "these",
          "start": 594.87,
          "end": 595.224
        },
        {
          "word": "things",
          "start": 595.224,
          "end": 595.65
        },
        {
          "word": "just",
          "start": 595.65,
          "end": 595.933
        },
        {
          "word": "fall",
          "start": 595.933,
          "end": 596.217
        },
        {
          "word": "away",
          "start": 596.217,
          "end": 596.501
        },
        {
          "word": "in",
          "start": 596.501,
          "end": 596.642
        },
        {
          "word": "the",
          "start": 596.642,
          "end": 596.855
        },
        {
          "word": "face",
          "start": 596.855,
          "end": 597.139
        },
        {
          "word": "of",
          "start": 597.139,
          "end": 597.28
        },
        {
          "word": "death,",
          "start": 597.28,
          "end": 597.72
        }
      ]
    },
    {
      "orderIndex": 130,
      "startTime": 598.18,
      "endTime": 600.28,
      "text": "leaving only what is truly important.",
      "translationVi": "chỉ để lại những gì thực sự quan trọng.",
      "ipaUs": "/ˈlivɪŋ ˈoʊnli wʌt ɪz ˈtruli ɪmˈpɔrtənt/",
      "properNouns": [],
      "keywords": [
        "leaving only",
        "truly important"
      ],
      "explanationAi": "Sử dụng phân từ hiện tại 'leaving' để diễn tả kết quả tự nhiên của hành động trước đó.",
      "tokenCount": 6,
      "wordTimings": [
        {
          "word": "leaving",
          "start": 598.18,
          "end": 598.623
        },
        {
          "word": "only",
          "start": 598.623,
          "end": 598.876
        },
        {
          "word": "what",
          "start": 598.876,
          "end": 599.129
        },
        {
          "word": "is",
          "start": 599.129,
          "end": 599.255
        },
        {
          "word": "truly",
          "start": 599.255,
          "end": 599.572
        },
        {
          "word": "important.",
          "start": 599.572,
          "end": 600.28
        }
      ]
    },
    {
      "orderIndex": 131,
      "startTime": 600.83,
      "endTime": 603.58,
      "text": "Remembering that you are going to die is the best",
      "translationVi": "Nhớ rằng bạn rồi sẽ chết là điều tốt nhất",
      "ipaUs": "/rɪˈmɛmbərɪŋ ðæt jʊ ɑr ˈɡoʊɪŋ tu daɪ ɪz ðə bɛst/",
      "properNouns": [],
      "keywords": [
        "Remembering",
        "going to die"
      ],
      "explanationAi": "Động từ thêm -ing 'Remembering' đóng vai trò làm chủ ngữ trong câu.",
      "tokenCount": 10,
      "wordTimings": [
        {
          "word": "Remembering",
          "start": 600.83,
          "end": 601.586
        },
        {
          "word": "that",
          "start": 601.586,
          "end": 601.861
        },
        {
          "word": "you",
          "start": 601.861,
          "end": 602.068
        },
        {
          "word": "are",
          "start": 602.068,
          "end": 602.274
        },
        {
          "word": "going",
          "start": 602.274,
          "end": 602.618
        },
        {
          "word": "to",
          "start": 602.618,
          "end": 602.755
        },
        {
          "word": "die",
          "start": 602.755,
          "end": 602.961
        },
        {
          "word": "is",
          "start": 602.961,
          "end": 603.099
        },
        {
          "word": "the",
          "start": 603.099,
          "end": 603.305
        },
        {
          "word": "best",
          "start": 603.305,
          "end": 603.58
        }
      ]
    },
    {
      "orderIndex": 132,
      "startTime": 603.67,
      "endTime": 607.73,
      "text": "way I know to avoid the trap of thinking you have something to lose.",
      "translationVi": "mà tôi biết để tránh khỏi cái bẫy nghĩ rằng bạn có thứ gì đó để mất.",
      "ipaUs": "/weɪ aɪ noʊ tu əˈvɔɪd ðə træp ʌv ˈθɪŋkɪŋ ju hæv ˈsʌmθɪŋ tu lus/",
      "properNouns": [],
      "keywords": [
        "avoid the trap",
        "something to lose"
      ],
      "explanationAi": "Cấu trúc 'avoid the trap of...' rất hữu ích khi nói về việc tránh sập bẫy tâm lý nào đó.",
      "tokenCount": 14,
      "wordTimings": [
        {
          "word": "way",
          "start": 603.67,
          "end": 603.886
        },
        {
          "word": "I",
          "start": 603.886,
          "end": 603.972
        },
        {
          "word": "know",
          "start": 603.972,
          "end": 604.26
        },
        {
          "word": "to",
          "start": 604.26,
          "end": 604.404
        },
        {
          "word": "avoid",
          "start": 604.404,
          "end": 604.764
        },
        {
          "word": "the",
          "start": 604.764,
          "end": 604.98
        },
        {
          "word": "trap",
          "start": 604.98,
          "end": 605.268
        },
        {
          "word": "of",
          "start": 605.268,
          "end": 605.412
        },
        {
          "word": "thinking",
          "start": 605.412,
          "end": 605.988
        },
        {
          "word": "you",
          "start": 605.988,
          "end": 606.204
        },
        {
          "word": "have",
          "start": 606.204,
          "end": 606.492
        },
        {
          "word": "something",
          "start": 606.492,
          "end": 607.14
        },
        {
          "word": "to",
          "start": 607.14,
          "end": 607.284
        },
        {
          "word": "lose.",
          "start": 607.284,
          "end": 607.73
        }
      ]
    },
    {
      "orderIndex": 133,
      "startTime": 608.2,
      "endTime": 609.45,
      "text": "You are already naked.",
      "translationVi": "Bạn vốn dĩ đã trần trụi rồi (không có gì để mất).",
      "ipaUs": "/ju ɑr ɔlˈrɛdi ˈneɪkɪd/",
      "properNouns": [],
      "keywords": [
        "already naked"
      ],
      "explanationAi": "Từ 'naked' ở đây được dùng theo nghĩa ẩn dụ để chỉ sự trống rỗng, không vướng bận vật chất hay sĩ diện.",
      "tokenCount": 4,
      "wordTimings": [
        {
          "word": "You",
          "start": 608.2,
          "end": 608.386
        },
        {
          "word": "are",
          "start": 608.386,
          "end": 608.571
        },
        {
          "word": "already",
          "start": 608.571,
          "end": 609.004
        },
        {
          "word": "naked.",
          "start": 609.004,
          "end": 609.45
        }
      ]
    },
    {
      "orderIndex": 134,
      "startTime": 609.54,
      "endTime": 612.57,
      "text": "There is no reason not to follow your heart.",
      "translationVi": "Không có lý do gì để không làm theo trái tim mình.",
      "ipaUs": "/ðɛr ɪz noʊ ˈrizən nɑt tu ˈfɑloʊ jʊər hɑrt/",
      "properNouns": [],
      "keywords": [
        "no reason",
        "follow your heart"
      ],
      "explanationAi": "Cấu trúc 'There is no reason not to...' dùng để khuyến khích mạnh mẽ một hành động.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "There",
          "start": 609.54,
          "end": 609.947
        },
        {
          "word": "is",
          "start": 609.947,
          "end": 610.11
        },
        {
          "word": "no",
          "start": 610.11,
          "end": 610.273
        },
        {
          "word": "reason",
          "start": 610.273,
          "end": 610.762
        },
        {
          "word": "not",
          "start": 610.762,
          "end": 611.006
        },
        {
          "word": "to",
          "start": 611.006,
          "end": 611.169
        },
        {
          "word": "follow",
          "start": 611.169,
          "end": 611.658
        },
        {
          "word": "your",
          "start": 611.658,
          "end": 611.984
        },
        {
          "word": "heart.",
          "start": 611.984,
          "end": 612.57
        }
      ]
    },
    {
      "orderIndex": 135,
      "startTime": 613.95,
      "endTime": 616.89,
      "text": "About a year ago I was diagnosed with cancer.",
      "translationVi": "Khoảng một năm trước, tôi được chẩn đoán mắc bệnh ung thư.",
      "ipaUs": "/əˈbaʊt ə jɪr əˈɡoʊ aɪ wəz ˈdaɪəɡˌnoʊst wɪð ˈkænsər/",
      "properNouns": [],
      "keywords": [
        "diagnosed with",
        "cancer"
      ],
      "explanationAi": "Cấu trúc bị động 'be diagnosed with + [tên bệnh]' là cách chuẩn xác để thông báo về tình trạng bệnh lý.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "About",
          "start": 613.95,
          "end": 614.331
        },
        {
          "word": "a",
          "start": 614.331,
          "end": 614.422
        },
        {
          "word": "year",
          "start": 614.422,
          "end": 614.727
        },
        {
          "word": "ago",
          "start": 614.727,
          "end": 614.955
        },
        {
          "word": "I",
          "start": 614.955,
          "end": 615.047
        },
        {
          "word": "was",
          "start": 615.047,
          "end": 615.275
        },
        {
          "word": "diagnosed",
          "start": 615.275,
          "end": 615.961
        },
        {
          "word": "with",
          "start": 615.961,
          "end": 616.265
        },
        {
          "word": "cancer.",
          "start": 616.265,
          "end": 616.89
        }
      ]
    },
    {
      "orderIndex": 136,
      "startTime": 616.98,
      "endTime": 620.16,
      "text": "I had a scan at 7:30 in the morning,",
      "translationVi": "Tôi đã chụp chiếu vào lúc 7:30 sáng,",
      "ipaUs": "/aɪ hæd ə skæn æt ˈsɛvən ˈθɜrti ɪn ðə ˈmɔrnɪŋ/",
      "properNouns": [],
      "keywords": [
        "had a scan",
        "morning"
      ],
      "explanationAi": "Cụm từ 'have a scan' nghĩa là thực hiện việc chụp chiếu y tế.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "I",
          "start": 616.98,
          "end": 617.118
        },
        {
          "word": "had",
          "start": 617.118,
          "end": 617.464
        },
        {
          "word": "a",
          "start": 617.464,
          "end": 617.602
        },
        {
          "word": "scan",
          "start": 617.602,
          "end": 618.063
        },
        {
          "word": "at",
          "start": 618.063,
          "end": 618.293
        },
        {
          "word": "7:30",
          "start": 618.293,
          "end": 618.639
        },
        {
          "word": "in",
          "start": 618.639,
          "end": 618.87
        },
        {
          "word": "the",
          "start": 618.87,
          "end": 619.215
        },
        {
          "word": "morning,",
          "start": 619.215,
          "end": 620.16
        }
      ]
    },
    {
      "orderIndex": 137,
      "startTime": 620.28,
      "endTime": 623.07,
      "text": "and it clearly showed a tumor on my pancreas.",
      "translationVi": "và nó cho thấy rõ ràng có một khối u ở tuyến tụy của tôi.",
      "ipaUs": "/ænd ɪt ˈklɪrli ʃoʊd ə ˈtumər ɑn maɪ ˈpæŋkriəs/",
      "properNouns": [],
      "keywords": [
        "tumor",
        "pancreas"
      ],
      "explanationAi": "Từ 'tumor' có nghĩa là khối u, và 'pancreas' là cơ quan tuyến tụy trong cơ thể người.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "and",
          "start": 620.28,
          "end": 620.498
        },
        {
          "word": "it",
          "start": 620.498,
          "end": 620.643
        },
        {
          "word": "clearly",
          "start": 620.643,
          "end": 621.152
        },
        {
          "word": "showed",
          "start": 621.152,
          "end": 621.588
        },
        {
          "word": "a",
          "start": 621.588,
          "end": 621.675
        },
        {
          "word": "tumor",
          "start": 621.675,
          "end": 622.038
        },
        {
          "word": "on",
          "start": 622.038,
          "end": 622.184
        },
        {
          "word": "my",
          "start": 622.184,
          "end": 622.329
        },
        {
          "word": "pancreas.",
          "start": 622.329,
          "end": 623.07
        }
      ]
    },
    {
      "orderIndex": 138,
      "startTime": 623.6,
      "endTime": 625.61,
      "text": "I didn't even know what a pancreas was.",
      "translationVi": "Tôi thậm chí còn không biết tuyến tụy là gì.",
      "ipaUs": "/aɪ ˈdɪdnt ˈivən noʊ wʌt ə ˈpæŋkriəs wʌz/",
      "properNouns": [],
      "keywords": [
        "even know",
        "pancreas"
      ],
      "explanationAi": "Sử dụng 'didn't even know' để thể hiện sự ngạc nhiên hoặc thiếu hiểu biết hoàn toàn về một thuật ngữ y khoa trước đó.",
      "tokenCount": 8,
      "wordTimings": [
        {
          "word": "I",
          "start": 623.6,
          "end": 623.674
        },
        {
          "word": "didn't",
          "start": 623.674,
          "end": 623.982
        },
        {
          "word": "even",
          "start": 623.982,
          "end": 624.229
        },
        {
          "word": "know",
          "start": 624.229,
          "end": 624.476
        },
        {
          "word": "what",
          "start": 624.476,
          "end": 624.722
        },
        {
          "word": "a",
          "start": 624.722,
          "end": 624.796
        },
        {
          "word": "pancreas",
          "start": 624.796,
          "end": 625.289
        },
        {
          "word": "was.",
          "start": 625.289,
          "end": 625.61
        }
      ]
    },
    {
      "orderIndex": 139,
      "startTime": 626.27,
      "endTime": 630.7,
      "text": "The doctors told me this was almost certainly a type of cancer that is incurable,",
      "translationVi": "Các bác sĩ nói với tôi rằng đây gần như chắc chắn là một loại ung thư không thể chữa trị,",
      "ipaUs": "/ðə ˈdɑktərz toʊld mi ðɪs wəz ˈɔlmˌoʊst ˈsɜrtnli ə taɪp ʌv ˈkænsər ðæt ɪz ɪnˈkjʊrəbəl/",
      "properNouns": [],
      "keywords": [
        "almost certainly",
        "incurable"
      ],
      "explanationAi": "Từ 'incurable' được ghép bởi tiền tố 'in-' (không thể) và 'curable' (chữa khỏi), có nghĩa là vô phương cứu chữa.",
      "tokenCount": 15,
      "wordTimings": [
        {
          "word": "The",
          "start": 626.27,
          "end": 626.467
        },
        {
          "word": "doctors",
          "start": 626.467,
          "end": 626.927
        },
        {
          "word": "told",
          "start": 626.927,
          "end": 627.19
        },
        {
          "word": "me",
          "start": 627.19,
          "end": 627.322
        },
        {
          "word": "this",
          "start": 627.322,
          "end": 627.585
        },
        {
          "word": "was",
          "start": 627.585,
          "end": 627.782
        },
        {
          "word": "almost",
          "start": 627.782,
          "end": 628.176
        },
        {
          "word": "certainly",
          "start": 628.176,
          "end": 628.768
        },
        {
          "word": "a",
          "start": 628.768,
          "end": 628.846
        },
        {
          "word": "type",
          "start": 628.846,
          "end": 629.109
        },
        {
          "word": "of",
          "start": 629.109,
          "end": 629.241
        },
        {
          "word": "cancer",
          "start": 629.241,
          "end": 629.635
        },
        {
          "word": "that",
          "start": 629.635,
          "end": 629.898
        },
        {
          "word": "is",
          "start": 629.898,
          "end": 630.03
        },
        {
          "word": "incurable,",
          "start": 630.03,
          "end": 630.7
        }
      ]
    },
    {
      "orderIndex": 140,
      "startTime": 630.79,
      "endTime": 635.07,
      "text": "and that I should expect to live no longer than three to six months.",
      "translationVi": "và tôi chỉ có thể sống tối đa là từ ba đến sáu tháng.",
      "ipaUs": "/ænd ðæt aɪ ʃʊd ɪkˈspɛkt tu lɪv noʊ ˈlɔŋɡər ðæn θri tu sɪks mʌnθs/",
      "properNouns": [],
      "keywords": [
        "expect to live",
        "no longer than"
      ],
      "explanationAi": "Cụm từ 'no longer than' được dùng để giới hạn khoảng thời gian tối đa.",
      "tokenCount": 14,
      "wordTimings": [
        {
          "word": "and",
          "start": 630.79,
          "end": 631.018
        },
        {
          "word": "that",
          "start": 631.018,
          "end": 631.321
        },
        {
          "word": "I",
          "start": 631.321,
          "end": 631.412
        },
        {
          "word": "should",
          "start": 631.412,
          "end": 631.868
        },
        {
          "word": "expect",
          "start": 631.868,
          "end": 632.323
        },
        {
          "word": "to",
          "start": 632.323,
          "end": 632.475
        },
        {
          "word": "live",
          "start": 632.475,
          "end": 632.778
        },
        {
          "word": "no",
          "start": 632.778,
          "end": 632.93
        },
        {
          "word": "longer",
          "start": 632.93,
          "end": 633.385
        },
        {
          "word": "than",
          "start": 633.385,
          "end": 633.689
        },
        {
          "word": "three",
          "start": 633.689,
          "end": 634.068
        },
        {
          "word": "to",
          "start": 634.068,
          "end": 634.22
        },
        {
          "word": "six",
          "start": 634.22,
          "end": 634.448
        },
        {
          "word": "months.",
          "start": 634.448,
          "end": 635.07
        }
      ]
    },
    {
      "orderIndex": 141,
      "startTime": 635.84,
      "endTime": 640.07,
      "text": "My doctor advised me to go home and get my affairs in order,",
      "translationVi": "Bác sĩ khuyên tôi nên về nhà và sắp xếp ổn thỏa mọi việc của mình,",
      "ipaUs": "/maɪ ˈdɑktər ədˈvaɪzd mi tu ɡoʊ hoʊm ænd gɛt maɪ əˈfɛrz ɪn ˈɔrdər/",
      "properNouns": [],
      "keywords": [
        "advised me",
        "get my affairs in order"
      ],
      "explanationAi": "Thành ngữ 'get one's affairs in order' có nghĩa là giải quyết và sắp xếp các vấn đề cá nhân, tài chính trước khi qua đời.",
      "tokenCount": 13,
      "wordTimings": [
        {
          "word": "My",
          "start": 635.84,
          "end": 636.016
        },
        {
          "word": "doctor",
          "start": 636.016,
          "end": 636.542
        },
        {
          "word": "advised",
          "start": 636.542,
          "end": 637.156
        },
        {
          "word": "me",
          "start": 637.156,
          "end": 637.332
        },
        {
          "word": "to",
          "start": 637.332,
          "end": 637.507
        },
        {
          "word": "go",
          "start": 637.507,
          "end": 637.683
        },
        {
          "word": "home",
          "start": 637.683,
          "end": 638.034
        },
        {
          "word": "and",
          "start": 638.034,
          "end": 638.297
        },
        {
          "word": "get",
          "start": 638.297,
          "end": 638.561
        },
        {
          "word": "my",
          "start": 638.561,
          "end": 638.736
        },
        {
          "word": "affairs",
          "start": 638.736,
          "end": 639.35
        },
        {
          "word": "in",
          "start": 639.35,
          "end": 639.526
        },
        {
          "word": "order,",
          "start": 639.526,
          "end": 640.07
        }
      ]
    },
    {
      "orderIndex": 142,
      "startTime": 640.32,
      "endTime": 642.82,
      "text": "which is doctor's code for prepare to die.",
      "translationVi": "đó là mật mã của bác sĩ có nghĩa là chuẩn bị chết đi.",
      "ipaUs": "/wɪʧ ɪz ˈdɑktərz koʊd fɔr prɪˈpɛr tu daɪ/",
      "properNouns": [],
      "keywords": [
        "doctor's code",
        "prepare to die"
      ],
      "explanationAi": "Cụm từ 'doctor's code' ám chỉ tiếng lóng hoặc cách nói giảm nói tránh mang ẩn ý chuyên môn của ngành y.",
      "tokenCount": 8,
      "wordTimings": [
        {
          "word": "which",
          "start": 640.32,
          "end": 640.675
        },
        {
          "word": "is",
          "start": 640.675,
          "end": 640.817
        },
        {
          "word": "doctor's",
          "start": 640.817,
          "end": 641.314
        },
        {
          "word": "code",
          "start": 641.314,
          "end": 641.598
        },
        {
          "word": "for",
          "start": 641.598,
          "end": 641.811
        },
        {
          "word": "prepare",
          "start": 641.811,
          "end": 642.309
        },
        {
          "word": "to",
          "start": 642.309,
          "end": 642.451
        },
        {
          "word": "die.",
          "start": 642.451,
          "end": 642.82
        }
      ]
    },
    {
      "orderIndex": 143,
      "startTime": 642.91,
      "endTime": 647.87,
      "text": "It means to try to tell your kids everything you thought",
      "translationVi": "Nó có nghĩa là cố gắng nói với con cái mọi điều bạn nghĩ",
      "ipaUs": "/ɪt minz tu traɪ tu tɛl jʊər kɪdz ˈɛvriˌθɪŋ ju θɔt/",
      "properNouns": [],
      "keywords": [
        "mean to",
        "tell your kids"
      ],
      "explanationAi": "Cấu trúc 'mean to do something' diễn tả ý nghĩa hoặc mục đích của một việc nào đó.",
      "tokenCount": 11,
      "wordTimings": [
        {
          "word": "It",
          "start": 642.91,
          "end": 643.126
        },
        {
          "word": "means",
          "start": 643.126,
          "end": 643.665
        },
        {
          "word": "to",
          "start": 643.665,
          "end": 643.88
        },
        {
          "word": "try",
          "start": 643.88,
          "end": 644.204
        },
        {
          "word": "to",
          "start": 644.204,
          "end": 644.42
        },
        {
          "word": "tell",
          "start": 644.42,
          "end": 644.851
        },
        {
          "word": "your",
          "start": 644.851,
          "end": 645.282
        },
        {
          "word": "kids",
          "start": 645.282,
          "end": 645.713
        },
        {
          "word": "everything",
          "start": 645.713,
          "end": 646.792
        },
        {
          "word": "you",
          "start": 646.792,
          "end": 647.115
        },
        {
          "word": "thought",
          "start": 647.115,
          "end": 647.87
        }
      ]
    },
    {
      "orderIndex": 144,
      "startTime": 647.96,
      "endTime": 651.17,
      "text": "you'd have the next 10 years to tell them in just a few months.",
      "translationVi": "rằng bạn đáng lẽ có 10 năm tới để nói với chúng, nay lại phải dồn vào chỉ trong vài tháng.",
      "ipaUs": "/jud hæv ðə nɛkst tɛn jɪrz tu tɛl ðɛm ɪn ʤʌst ə fju mʌnθs/",
      "properNouns": [],
      "keywords": [
        "next 10 years",
        "just a few months"
      ],
      "explanationAi": "Thì quá khứ giả định (you'd have) dùng để diễn tả một dự định tương lai trong quá khứ nay không còn thực hiện được nữa.",
      "tokenCount": 14,
      "wordTimings": [
        {
          "word": "you'd",
          "start": 647.96,
          "end": 648.215
        },
        {
          "word": "have",
          "start": 648.215,
          "end": 648.47
        },
        {
          "word": "the",
          "start": 648.47,
          "end": 648.661
        },
        {
          "word": "next",
          "start": 648.661,
          "end": 648.915
        },
        {
          "word": "10",
          "start": 648.915,
          "end": 649.043
        },
        {
          "word": "years",
          "start": 649.043,
          "end": 649.361
        },
        {
          "word": "to",
          "start": 649.361,
          "end": 649.489
        },
        {
          "word": "tell",
          "start": 649.489,
          "end": 649.743
        },
        {
          "word": "them",
          "start": 649.743,
          "end": 649.998
        },
        {
          "word": "in",
          "start": 649.998,
          "end": 650.125
        },
        {
          "word": "just",
          "start": 650.125,
          "end": 650.38
        },
        {
          "word": "a",
          "start": 650.38,
          "end": 650.457
        },
        {
          "word": "few",
          "start": 650.457,
          "end": 650.648
        },
        {
          "word": "months.",
          "start": 650.648,
          "end": 651.17
        }
      ]
    },
    {
      "orderIndex": 145,
      "startTime": 651.85,
      "endTime": 653.66,
      "text": "It means to make sure everything is buttoned",
      "translationVi": "Điều đó có nghĩa là đảm bảo mọi thứ đã được chuẩn bị chu đáo",
      "ipaUs": "/ɪt minz tu mek ʃʊr ˈɛvriˌθɪŋ ɪz ˈbʌtənd/",
      "properNouns": [],
      "keywords": [
        "buttoned up"
      ],
      "explanationAi": "Cụm từ 'buttoned up' trong ngữ cảnh này mang nghĩa là được sắp xếp ngăn nắp, chuẩn bị kỹ lưỡng và an toàn.",
      "tokenCount": 8,
      "wordTimings": [
        {
          "word": "It",
          "start": 651.85,
          "end": 651.948
        },
        {
          "word": "means",
          "start": 651.948,
          "end": 652.192
        },
        {
          "word": "to",
          "start": 652.192,
          "end": 652.29
        },
        {
          "word": "make",
          "start": 652.29,
          "end": 652.486
        },
        {
          "word": "sure",
          "start": 652.486,
          "end": 652.682
        },
        {
          "word": "everything",
          "start": 652.682,
          "end": 653.171
        },
        {
          "word": "is",
          "start": 653.171,
          "end": 653.269
        },
        {
          "word": "buttoned",
          "start": 653.269,
          "end": 653.66
        }
      ]
    },
    {
      "orderIndex": 146,
      "startTime": 653.75,
      "endTime": 656.62,
      "text": "up so that it will be as easy as possible for your family.",
      "translationVi": "để mọi việc trở nên dễ dàng nhất có thể cho gia đình bạn.",
      "ipaUs": "/ʌp so ðæt ɪt wɪl bi æz ˈizi æz ˈpɑsəbəl fɔr jʊr ˈfæməli/",
      "properNouns": [],
      "keywords": [
        "as easy as possible"
      ],
      "explanationAi": "Cấu trúc 'as ... as possible' được dùng để diễn tả mức độ tối đa có thể của một tính từ.",
      "tokenCount": 13,
      "wordTimings": [
        {
          "word": "up",
          "start": 653.75,
          "end": 653.872
        },
        {
          "word": "so",
          "start": 653.872,
          "end": 653.993
        },
        {
          "word": "that",
          "start": 653.993,
          "end": 654.236
        },
        {
          "word": "it",
          "start": 654.236,
          "end": 654.358
        },
        {
          "word": "will",
          "start": 654.358,
          "end": 654.601
        },
        {
          "word": "be",
          "start": 654.601,
          "end": 654.723
        },
        {
          "word": "as",
          "start": 654.723,
          "end": 654.844
        },
        {
          "word": "easy",
          "start": 654.844,
          "end": 655.088
        },
        {
          "word": "as",
          "start": 655.088,
          "end": 655.209
        },
        {
          "word": "possible",
          "start": 655.209,
          "end": 655.696
        },
        {
          "word": "for",
          "start": 655.696,
          "end": 655.878
        },
        {
          "word": "your",
          "start": 655.878,
          "end": 656.121
        },
        {
          "word": "family.",
          "start": 656.121,
          "end": 656.62
        }
      ]
    },
    {
      "orderIndex": 147,
      "startTime": 656.71,
      "endTime": 659.45,
      "text": "It means to say your goodbyes.",
      "translationVi": "Điều đó có nghĩa là nói lời tạm biệt.",
      "ipaUs": "/ɪt minz tu se jʊr ɡʊdˈbaɪz/",
      "properNouns": [],
      "keywords": [
        "goodbyes"
      ],
      "explanationAi": "Cụm từ 'say your goodbyes' mang ý nghĩa nói lời từ biệt cuối cùng với những người thân yêu.",
      "tokenCount": 6,
      "wordTimings": [
        {
          "word": "It",
          "start": 656.71,
          "end": 656.919
        },
        {
          "word": "means",
          "start": 656.919,
          "end": 657.442
        },
        {
          "word": "to",
          "start": 657.442,
          "end": 657.651
        },
        {
          "word": "say",
          "start": 657.651,
          "end": 657.965
        },
        {
          "word": "your",
          "start": 657.965,
          "end": 658.383
        },
        {
          "word": "goodbyes.",
          "start": 658.383,
          "end": 659.45
        }
      ]
    },
    {
      "orderIndex": 148,
      "startTime": 661.46,
      "endTime": 663.58,
      "text": "I lived with that diagnosis all day.",
      "translationVi": "Tôi đã sống với chẩn đoán đó suốt cả ngày.",
      "ipaUs": "/aɪ lɪvd wɪð ðæt ˈdaɪəɡnoʊsɪs ɔl deɪ/",
      "properNouns": [],
      "keywords": [
        "diagnosis"
      ],
      "explanationAi": "Từ 'diagnosis' có nghĩa là sự chẩn đoán bệnh, một danh từ quan trọng trong các chủ đề y tế.",
      "tokenCount": 7,
      "wordTimings": [
        {
          "word": "I",
          "start": 661.46,
          "end": 661.541
        },
        {
          "word": "lived",
          "start": 661.541,
          "end": 661.879
        },
        {
          "word": "with",
          "start": 661.879,
          "end": 662.149
        },
        {
          "word": "that",
          "start": 662.149,
          "end": 662.419
        },
        {
          "word": "diagnosis",
          "start": 662.419,
          "end": 663.026
        },
        {
          "word": "all",
          "start": 663.026,
          "end": 663.229
        },
        {
          "word": "day.",
          "start": 663.229,
          "end": 663.58
        }
      ]
    },
    {
      "orderIndex": 149,
      "startTime": 664.13,
      "endTime": 668.63,
      "text": "Later that evening I had a biopsy, where they stuck an endoscope down my throat,",
      "translationVi": "Vào tối hôm đó, tôi đã làm sinh thiết, nơi họ đưa ống nội soi xuống cổ họng tôi,",
      "ipaUs": "/ˈleɪtər ðæt ˈivnɪŋ aɪ hæd ə ˈbaɪɑpsi, wɛr ðe stʌk ən ˈɛndəˌskoʊp daʊn maɪ θroʊt/",
      "properNouns": [],
      "keywords": [
        "biopsy",
        "endoscope"
      ],
      "explanationAi": "'Biopsy' là sinh thiết và 'endoscope' là ống nội soi, hai thuật ngữ y khoa chuyên dụng.",
      "tokenCount": 15,
      "wordTimings": [
        {
          "word": "Later",
          "start": 664.13,
          "end": 664.467
        },
        {
          "word": "that",
          "start": 664.467,
          "end": 664.736
        },
        {
          "word": "evening",
          "start": 664.736,
          "end": 665.208
        },
        {
          "word": "I",
          "start": 665.208,
          "end": 665.289
        },
        {
          "word": "had",
          "start": 665.289,
          "end": 665.491
        },
        {
          "word": "a",
          "start": 665.491,
          "end": 665.572
        },
        {
          "word": "biopsy,",
          "start": 665.572,
          "end": 666.057
        },
        {
          "word": "where",
          "start": 666.057,
          "end": 666.393
        },
        {
          "word": "they",
          "start": 666.393,
          "end": 666.663
        },
        {
          "word": "stuck",
          "start": 666.663,
          "end": 667
        },
        {
          "word": "an",
          "start": 667,
          "end": 667.134
        },
        {
          "word": "endoscope",
          "start": 667.134,
          "end": 667.741
        },
        {
          "word": "down",
          "start": 667.741,
          "end": 668.01
        },
        {
          "word": "my",
          "start": 668.01,
          "end": 668.145
        },
        {
          "word": "throat,",
          "start": 668.145,
          "end": 668.63
        }
      ]
    },
    {
      "orderIndex": 150,
      "startTime": 668.83,
      "endTime": 671,
      "text": "through my stomach and into my intestines,",
      "translationVi": "qua dạ dày và vào đến ruột của tôi,",
      "ipaUs": "/θru maɪ ˈstʌmək ənd ˈɪntə maɪ ɪnˈtɛstənz/",
      "properNouns": [],
      "keywords": [
        "stomach",
        "intestines"
      ],
      "explanationAi": "Các từ vựng chỉ bộ phận cơ thể: 'stomach' (dạ dày) và 'intestines' (ruột).",
      "tokenCount": 7,
      "wordTimings": [
        {
          "word": "through",
          "start": 668.83,
          "end": 669.25
        },
        {
          "word": "my",
          "start": 669.25,
          "end": 669.37
        },
        {
          "word": "stomach",
          "start": 669.37,
          "end": 669.789
        },
        {
          "word": "and",
          "start": 669.789,
          "end": 669.969
        },
        {
          "word": "into",
          "start": 669.969,
          "end": 670.209
        },
        {
          "word": "my",
          "start": 670.209,
          "end": 670.329
        },
        {
          "word": "intestines,",
          "start": 670.329,
          "end": 671
        }
      ]
    },
    {
      "orderIndex": 151,
      "startTime": 671.26,
      "endTime": 674.39,
      "text": "put a needle into my pancreas and got a few cells from the tumor.",
      "translationVi": "đưa một cây kim vào tuyến tụy của tôi và lấy ra một vài tế bào từ khối u.",
      "ipaUs": "/pʊt ə ˈnidəl ˈɪntə maɪ ˈpæŋkriəs ənd ɡɑt ə fju sɛlz frʌm ðə ˈtumər/",
      "properNouns": [],
      "keywords": [
        "pancreas",
        "tumor"
      ],
      "explanationAi": "'Pancreas' là tuyến tụy và 'tumor' là khối u, các từ vựng thường gặp trong ngữ cảnh bệnh ung thư.",
      "tokenCount": 14,
      "wordTimings": [
        {
          "word": "put",
          "start": 671.26,
          "end": 671.435
        },
        {
          "word": "a",
          "start": 671.435,
          "end": 671.505
        },
        {
          "word": "needle",
          "start": 671.505,
          "end": 671.856
        },
        {
          "word": "into",
          "start": 671.856,
          "end": 672.089
        },
        {
          "word": "my",
          "start": 672.089,
          "end": 672.206
        },
        {
          "word": "pancreas",
          "start": 672.206,
          "end": 672.673
        },
        {
          "word": "and",
          "start": 672.673,
          "end": 672.848
        },
        {
          "word": "got",
          "start": 672.848,
          "end": 673.024
        },
        {
          "word": "a",
          "start": 673.024,
          "end": 673.094
        },
        {
          "word": "few",
          "start": 673.094,
          "end": 673.269
        },
        {
          "word": "cells",
          "start": 673.269,
          "end": 673.561
        },
        {
          "word": "from",
          "start": 673.561,
          "end": 673.794
        },
        {
          "word": "the",
          "start": 673.794,
          "end": 673.97
        },
        {
          "word": "tumor.",
          "start": 673.97,
          "end": 674.39
        }
      ]
    },
    {
      "orderIndex": 152,
      "startTime": 674.48,
      "endTime": 678.33,
      "text": "I was sedated, but my wife, who was there,",
      "translationVi": "Tôi đã được gây mê, nhưng vợ tôi, người có mặt ở đó,",
      "ipaUs": "/aɪ wʌz səˈdeɪtɪd, bʌt maɪ waɪf, hu wʌz ðɛr/",
      "properNouns": [],
      "keywords": [
        "sedated"
      ],
      "explanationAi": "Tính từ 'sedated' có nghĩa là bị gây mê hoặc dùng thuốc an thần.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "I",
          "start": 674.48,
          "end": 674.613
        },
        {
          "word": "was",
          "start": 674.613,
          "end": 674.945
        },
        {
          "word": "sedated,",
          "start": 674.945,
          "end": 675.852
        },
        {
          "word": "but",
          "start": 675.852,
          "end": 676.184
        },
        {
          "word": "my",
          "start": 676.184,
          "end": 676.405
        },
        {
          "word": "wife,",
          "start": 676.405,
          "end": 676.98
        },
        {
          "word": "who",
          "start": 676.98,
          "end": 677.312
        },
        {
          "word": "was",
          "start": 677.312,
          "end": 677.644
        },
        {
          "word": "there,",
          "start": 677.644,
          "end": 678.33
        }
      ]
    },
    {
      "orderIndex": 153,
      "startTime": 678.55,
      "endTime": 681.51,
      "text": "told me that when they viewed the cells under a microscope",
      "translationVi": "đã kể cho tôi nghe rằng khi họ quan sát các tế bào dưới kính hiển vi",
      "ipaUs": "/toʊld mi ðæt wɛn ðe vjud ðə sɛlz ˈʌndər ə ˈmaɪkrəˌskoʊp/",
      "properNouns": [],
      "keywords": [
        "microscope"
      ],
      "explanationAi": "Cụm từ 'under a microscope' có nghĩa là dưới kính hiển vi, dùng để kiểm tra các chi tiết nhỏ.",
      "tokenCount": 11,
      "wordTimings": [
        {
          "word": "told",
          "start": 678.55,
          "end": 678.796
        },
        {
          "word": "me",
          "start": 678.796,
          "end": 678.918
        },
        {
          "word": "that",
          "start": 678.918,
          "end": 679.164
        },
        {
          "word": "when",
          "start": 679.164,
          "end": 679.41
        },
        {
          "word": "they",
          "start": 679.41,
          "end": 679.655
        },
        {
          "word": "viewed",
          "start": 679.655,
          "end": 680.024
        },
        {
          "word": "the",
          "start": 680.024,
          "end": 680.208
        },
        {
          "word": "cells",
          "start": 680.208,
          "end": 680.515
        },
        {
          "word": "under",
          "start": 680.515,
          "end": 680.822
        },
        {
          "word": "a",
          "start": 680.822,
          "end": 680.896
        },
        {
          "word": "microscope",
          "start": 680.896,
          "end": 681.51
        }
      ]
    },
    {
      "orderIndex": 154,
      "startTime": 681.74,
      "endTime": 688.47,
      "text": "the doctors started crying because it turned out to be a very rare form of pancreatic cancer that is curable with surgery.",
      "translationVi": "các bác sĩ đã bật khóc vì hóa ra đó là một dạng ung thư tuyến tụy rất hiếm gặp nhưng có thể chữa khỏi bằng phẫu thuật.",
      "ipaUs": "/ðə ˈdɑktərz ˈstɑrtɪd ˈkraɪɪŋ bɪˈkəz ɪt tɜrnd aʊt tu bi ə ˈvɛri rɛr fɔrm ʌv ˌpæŋkriˈætɪk ˈkænsər ðæt ɪz ˈkjʊrəbəl wɪð ˈsɜrdʒəri/",
      "properNouns": [],
      "keywords": [
        "pancreatic cancer",
        "curable"
      ],
      "explanationAi": "Cụm 'turn out to be' có nghĩa là hóa ra là, và 'curable' có nghĩa là có thể chữa khỏi.",
      "tokenCount": 22,
      "wordTimings": [
        {
          "word": "the",
          "start": 681.74,
          "end": 681.937
        },
        {
          "word": "doctors",
          "start": 681.937,
          "end": 682.397
        },
        {
          "word": "started",
          "start": 682.397,
          "end": 682.857
        },
        {
          "word": "crying",
          "start": 682.857,
          "end": 683.252
        },
        {
          "word": "because",
          "start": 683.252,
          "end": 683.712
        },
        {
          "word": "it",
          "start": 683.712,
          "end": 683.843
        },
        {
          "word": "turned",
          "start": 683.843,
          "end": 684.237
        },
        {
          "word": "out",
          "start": 684.237,
          "end": 684.435
        },
        {
          "word": "to",
          "start": 684.435,
          "end": 684.566
        },
        {
          "word": "be",
          "start": 684.566,
          "end": 684.698
        },
        {
          "word": "a",
          "start": 684.698,
          "end": 684.776
        },
        {
          "word": "very",
          "start": 684.776,
          "end": 685.039
        },
        {
          "word": "rare",
          "start": 685.039,
          "end": 685.302
        },
        {
          "word": "form",
          "start": 685.302,
          "end": 685.565
        },
        {
          "word": "of",
          "start": 685.565,
          "end": 685.697
        },
        {
          "word": "pancreatic",
          "start": 685.697,
          "end": 686.354
        },
        {
          "word": "cancer",
          "start": 686.354,
          "end": 686.748
        },
        {
          "word": "that",
          "start": 686.748,
          "end": 687.011
        },
        {
          "word": "is",
          "start": 687.011,
          "end": 687.142
        },
        {
          "word": "curable",
          "start": 687.142,
          "end": 687.602
        },
        {
          "word": "with",
          "start": 687.602,
          "end": 687.865
        },
        {
          "word": "surgery.",
          "start": 687.865,
          "end": 688.47
        }
      ]
    },
    {
      "orderIndex": 155,
      "startTime": 689,
      "endTime": 693.12,
      "text": "I had the surgery and thankfully I'm fine now.",
      "translationVi": "Tôi đã phẫu thuật và ơn trời là bây giờ tôi ổn rồi.",
      "ipaUs": "/aɪ hæd ðə ˈsɜrdʒəri ənd ˈθæŋkfʊli aɪm faɪn naʊ/",
      "properNouns": [],
      "keywords": [
        "surgery",
        "thankfully"
      ],
      "explanationAi": "Trạng thái tích cực sau phẫu thuật được diễn tả qua từ 'thankfully' (thật may mắn/ơn trời).",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "I",
          "start": 689,
          "end": 689.129
        },
        {
          "word": "had",
          "start": 689.129,
          "end": 689.451
        },
        {
          "word": "the",
          "start": 689.451,
          "end": 689.773
        },
        {
          "word": "surgery",
          "start": 689.773,
          "end": 690.524
        },
        {
          "word": "and",
          "start": 690.524,
          "end": 690.845
        },
        {
          "word": "thankfully",
          "start": 690.845,
          "end": 691.918
        },
        {
          "word": "I'm",
          "start": 691.918,
          "end": 692.133
        },
        {
          "word": "fine",
          "start": 692.133,
          "end": 692.562
        },
        {
          "word": "now.",
          "start": 692.562,
          "end": 693.12
        }
      ]
    },
    {
      "orderIndex": 156,
      "startTime": 700.8,
      "endTime": 703.3,
      "text": "This was the closest I've been to facing death,",
      "translationVi": "Đây là lần tôi đến gần cái chết nhất,",
      "ipaUs": "/ðɪs wʌz ðə ˈkloʊsɪst aɪv bin tu ˈfeɪsɪŋ dɛθ/",
      "properNouns": [],
      "keywords": [
        "facing death"
      ],
      "explanationAi": "Cụm từ 'facing death' diễn tả hành động đối mặt trực tiếp với tử thần.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "This",
          "start": 700.8,
          "end": 701.062
        },
        {
          "word": "was",
          "start": 701.062,
          "end": 701.258
        },
        {
          "word": "the",
          "start": 701.258,
          "end": 701.454
        },
        {
          "word": "closest",
          "start": 701.454,
          "end": 701.913
        },
        {
          "word": "I've",
          "start": 701.913,
          "end": 702.109
        },
        {
          "word": "been",
          "start": 702.109,
          "end": 702.371
        },
        {
          "word": "to",
          "start": 702.371,
          "end": 702.502
        },
        {
          "word": "facing",
          "start": 702.502,
          "end": 702.894
        },
        {
          "word": "death,",
          "start": 702.894,
          "end": 703.3
        }
      ]
    },
    {
      "orderIndex": 157,
      "startTime": 703.56,
      "endTime": 706.44,
      "text": "and I hope its the closest I get for a few more decades.",
      "translationVi": "và tôi hy vọng đó cũng là lần gần nhất trong vài thập kỷ tới.",
      "ipaUs": "/ənd aɪ hoʊp ɪts ðə ˈkloʊsɪst aɪ ɡɛt fɔr ə fju mɔr ˈdɛkeɪdz/",
      "properNouns": [],
      "keywords": [
        "decades"
      ],
      "explanationAi": "Danh từ 'decades' có nghĩa là những thập kỷ (mỗi thập kỷ gồm 10 năm).",
      "tokenCount": 13,
      "wordTimings": [
        {
          "word": "and",
          "start": 703.56,
          "end": 703.749
        },
        {
          "word": "I",
          "start": 703.749,
          "end": 703.824
        },
        {
          "word": "hope",
          "start": 703.824,
          "end": 704.076
        },
        {
          "word": "its",
          "start": 704.076,
          "end": 704.264
        },
        {
          "word": "the",
          "start": 704.264,
          "end": 704.453
        },
        {
          "word": "closest",
          "start": 704.453,
          "end": 704.893
        },
        {
          "word": "I",
          "start": 704.893,
          "end": 704.969
        },
        {
          "word": "get",
          "start": 704.969,
          "end": 705.157
        },
        {
          "word": "for",
          "start": 705.157,
          "end": 705.346
        },
        {
          "word": "a",
          "start": 705.346,
          "end": 705.421
        },
        {
          "word": "few",
          "start": 705.421,
          "end": 705.61
        },
        {
          "word": "more",
          "start": 705.61,
          "end": 705.861
        },
        {
          "word": "decades.",
          "start": 705.861,
          "end": 706.44
        }
      ]
    },
    {
      "orderIndex": 158,
      "startTime": 706.86,
      "endTime": 708.12,
      "text": "Having lived through it,",
      "translationVi": "Đã sống sót qua chuyện đó,",
      "ipaUs": "/ˈhævɪŋ lɪvd θru ɪt/",
      "properNouns": [],
      "keywords": [
        "lived through"
      ],
      "explanationAi": "Phân từ hoàn thành 'having lived through' dùng để nhấn mạnh một trải nghiệm khó khăn đã vượt qua trong quá khứ.",
      "tokenCount": 4,
      "wordTimings": [
        {
          "word": "Having",
          "start": 706.86,
          "end": 707.217
        },
        {
          "word": "lived",
          "start": 707.217,
          "end": 707.514
        },
        {
          "word": "through",
          "start": 707.514,
          "end": 707.93
        },
        {
          "word": "it,",
          "start": 707.93,
          "end": 708.12
        }
      ]
    },
    {
      "orderIndex": 159,
      "startTime": 708.62,
      "endTime": 715.32,
      "text": "I can now say this to you with a bit more certainty than when death was a useful but purely intellectual concept:",
      "translationVi": "Giờ đây tôi có thể nói với bạn điều này với sự chắc chắn hơn một chút so với khi cái chết chỉ là một khái niệm hữu ích nhưng hoàn toàn mang tính trí tuệ:",
      "ipaUs": "/aɪ kən naʊ se ðɪs tu ju wɪð ə bɪt mɔr ˈsɜrtənti ðæn wɛn dɛθ wʌz ə ˈjusfʊl bʌt ˈpjʊrli ˌɪntəˈlɛktʃuəl ˈkɑnsɛpt/",
      "properNouns": [],
      "keywords": [
        "certainty",
        "intellectual concept"
      ],
      "explanationAi": "'Certainty' chỉ sự chắc chắn, trong khi 'intellectual concept' chỉ một khái niệm mang tính lý thuyết trí tuệ chưa qua trải nghiệm thực tế.",
      "tokenCount": 22,
      "wordTimings": [
        {
          "word": "I",
          "start": 708.62,
          "end": 708.707
        },
        {
          "word": "can",
          "start": 708.707,
          "end": 708.923
        },
        {
          "word": "now",
          "start": 708.923,
          "end": 709.14
        },
        {
          "word": "say",
          "start": 709.14,
          "end": 709.356
        },
        {
          "word": "this",
          "start": 709.356,
          "end": 709.645
        },
        {
          "word": "to",
          "start": 709.645,
          "end": 709.79
        },
        {
          "word": "you",
          "start": 709.79,
          "end": 710.006
        },
        {
          "word": "with",
          "start": 710.006,
          "end": 710.295
        },
        {
          "word": "a",
          "start": 710.295,
          "end": 710.382
        },
        {
          "word": "bit",
          "start": 710.382,
          "end": 710.598
        },
        {
          "word": "more",
          "start": 710.598,
          "end": 710.887
        },
        {
          "word": "certainty",
          "start": 710.887,
          "end": 711.537
        },
        {
          "word": "than",
          "start": 711.537,
          "end": 711.826
        },
        {
          "word": "when",
          "start": 711.826,
          "end": 712.114
        },
        {
          "word": "death",
          "start": 712.114,
          "end": 712.475
        },
        {
          "word": "was",
          "start": 712.475,
          "end": 712.692
        },
        {
          "word": "a",
          "start": 712.692,
          "end": 712.779
        },
        {
          "word": "useful",
          "start": 712.779,
          "end": 713.212
        },
        {
          "word": "but",
          "start": 713.212,
          "end": 713.428
        },
        {
          "word": "purely",
          "start": 713.428,
          "end": 713.862
        },
        {
          "word": "intellectual",
          "start": 713.862,
          "end": 714.728
        },
        {
          "word": "concept:",
          "start": 714.728,
          "end": 715.32
        }
      ]
    },
    {
      "orderIndex": 160,
      "startTime": 715.42,
      "endTime": 717.87,
      "text": "No one wants to die.",
      "translationVi": "Không ai muốn chết cả.",
      "ipaUs": "/noʊ wʌn wɑnts tu daɪ/",
      "properNouns": [],
      "keywords": [
        "wants to die"
      ],
      "explanationAi": "Một câu khẳng định ngắn gọn, súc tích bằng cấu trúc phủ định với 'no one'.",
      "tokenCount": 5,
      "wordTimings": [
        {
          "word": "No",
          "start": 715.42,
          "end": 715.705
        },
        {
          "word": "one",
          "start": 715.705,
          "end": 716.132
        },
        {
          "word": "wants",
          "start": 716.132,
          "end": 716.844
        },
        {
          "word": "to",
          "start": 716.844,
          "end": 717.129
        },
        {
          "word": "die.",
          "start": 717.129,
          "end": 717.87
        }
      ]
    },
    {
      "orderIndex": 161,
      "startTime": 718.26,
      "endTime": 722.3,
      "text": "Even people who want to go to heaven don't want to die to get there.",
      "translationVi": "Ngay cả những người muốn lên thiên đường cũng không muốn chết để đến đó.",
      "ipaUs": "/ˈivən ˈpipəl hu wɑnt tu ɡoʊ tu ˈhɛvən doʊnt wɑnt tu daɪ tu ɡɛt ðɛr/",
      "properNouns": [],
      "keywords": [
        "heaven"
      ],
      "explanationAi": "Câu nói mang tính châm biếm nhẹ nhàng nhưng sâu sắc về bản chất sợ chết của con người.",
      "tokenCount": 15,
      "wordTimings": [
        {
          "word": "Even",
          "start": 718.26,
          "end": 718.558
        },
        {
          "word": "people",
          "start": 718.558,
          "end": 719.005
        },
        {
          "word": "who",
          "start": 719.005,
          "end": 719.229
        },
        {
          "word": "want",
          "start": 719.229,
          "end": 719.527
        },
        {
          "word": "to",
          "start": 719.527,
          "end": 719.676
        },
        {
          "word": "go",
          "start": 719.676,
          "end": 719.825
        },
        {
          "word": "to",
          "start": 719.825,
          "end": 719.974
        },
        {
          "word": "heaven",
          "start": 719.974,
          "end": 720.422
        },
        {
          "word": "don't",
          "start": 720.422,
          "end": 720.72
        },
        {
          "word": "want",
          "start": 720.72,
          "end": 721.018
        },
        {
          "word": "to",
          "start": 721.018,
          "end": 721.167
        },
        {
          "word": "die",
          "start": 721.167,
          "end": 721.391
        },
        {
          "word": "to",
          "start": 721.391,
          "end": 721.54
        },
        {
          "word": "get",
          "start": 721.54,
          "end": 721.763
        },
        {
          "word": "there.",
          "start": 721.763,
          "end": 722.3
        }
      ]
    },
    {
      "orderIndex": 162,
      "startTime": 722.39,
      "endTime": 725.82,
      "text": "And yet death is the destination we all share.",
      "translationVi": "Thế nhưng cái chết lại là đích đến mà tất cả chúng ta đều phải chia sẻ (đều hướng tới).",
      "ipaUs": "/ənd jɛt dɛθ ɪz ðə ˌdɛstəˈneɪʃən wi ɔl ʃɛr/",
      "properNouns": [],
      "keywords": [
        "destination",
        "share"
      ],
      "explanationAi": "Từ 'destination' có nghĩa là điểm đến, dùng ở đây như một ẩn dụ sâu sắc về cái chết.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "And",
          "start": 722.39,
          "end": 722.653
        },
        {
          "word": "yet",
          "start": 722.653,
          "end": 722.915
        },
        {
          "word": "death",
          "start": 722.915,
          "end": 723.353
        },
        {
          "word": "is",
          "start": 723.353,
          "end": 723.528
        },
        {
          "word": "the",
          "start": 723.528,
          "end": 723.79
        },
        {
          "word": "destination",
          "start": 723.79,
          "end": 724.753
        },
        {
          "word": "we",
          "start": 724.753,
          "end": 724.928
        },
        {
          "word": "all",
          "start": 724.928,
          "end": 725.19
        },
        {
          "word": "share.",
          "start": 725.19,
          "end": 725.82
        }
      ]
    },
    {
      "orderIndex": 163,
      "startTime": 726.19,
      "endTime": 727.94,
      "text": "No one has ever escaped it.",
      "translationVi": "Chưa từng có ai trốn thoát khỏi nó.",
      "ipaUs": "/noʊ wʌn hæz ˈɛvər ɪˈskeɪpt ɪt/",
      "properNouns": [],
      "keywords": [
        "escape",
        "ever"
      ],
      "explanationAi": "Cấu trúc 'No one has ever...' dùng để nhấn mạnh sự phủ định tuyệt đối trong suốt quá khứ cho đến hiện tại.",
      "tokenCount": 6,
      "wordTimings": [
        {
          "word": "No",
          "start": 726.19,
          "end": 726.341
        },
        {
          "word": "one",
          "start": 726.341,
          "end": 726.567
        },
        {
          "word": "has",
          "start": 726.567,
          "end": 726.793
        },
        {
          "word": "ever",
          "start": 726.793,
          "end": 727.095
        },
        {
          "word": "escaped",
          "start": 727.095,
          "end": 727.623
        },
        {
          "word": "it.",
          "start": 727.623,
          "end": 727.94
        }
      ]
    },
    {
      "orderIndex": 164,
      "startTime": 728.03,
      "endTime": 734.49,
      "text": "And that is as it should be, because Death is very likely the single best invention of Life.",
      "translationVi": "Và mọi chuyện phải là như vậy, bởi vì Cái chết rất có thể là phát minh vĩ đại nhất của Sự sống.",
      "ipaUs": "/ænd ðæt ɪz æz ɪt ʃʊd bi bɪˈkɒz dɛθ ɪz ˈvɛri ˈlaɪkli ðə ˈsɪŋɡəl bɛst ɪnˈvɛnʃən ʌv laɪf/",
      "properNouns": [],
      "keywords": [
        "invention",
        "Death",
        "Life"
      ],
      "explanationAi": "Cụm 'as it should be' diễn tả điều hiển nhiên, đúng đắn. Từ 'Death' và 'Life' được nhân hóa viết hoa để làm nổi bật ý nghĩa triết lý.",
      "tokenCount": 18,
      "wordTimings": [
        {
          "word": "And",
          "start": 728.03,
          "end": 728.284
        },
        {
          "word": "that",
          "start": 728.284,
          "end": 728.622
        },
        {
          "word": "is",
          "start": 728.622,
          "end": 728.791
        },
        {
          "word": "as",
          "start": 728.791,
          "end": 728.96
        },
        {
          "word": "it",
          "start": 728.96,
          "end": 729.129
        },
        {
          "word": "should",
          "start": 729.129,
          "end": 729.637
        },
        {
          "word": "be,",
          "start": 729.637,
          "end": 729.907
        },
        {
          "word": "because",
          "start": 729.907,
          "end": 730.499
        },
        {
          "word": "Death",
          "start": 730.499,
          "end": 730.922
        },
        {
          "word": "is",
          "start": 730.922,
          "end": 731.091
        },
        {
          "word": "very",
          "start": 731.091,
          "end": 731.429
        },
        {
          "word": "likely",
          "start": 731.429,
          "end": 731.936
        },
        {
          "word": "the",
          "start": 731.936,
          "end": 732.19
        },
        {
          "word": "single",
          "start": 732.19,
          "end": 732.697
        },
        {
          "word": "best",
          "start": 732.697,
          "end": 733.036
        },
        {
          "word": "invention",
          "start": 733.036,
          "end": 733.797
        },
        {
          "word": "of",
          "start": 733.797,
          "end": 733.966
        },
        {
          "word": "Life.",
          "start": 733.966,
          "end": 734.49
        }
      ]
    },
    {
      "orderIndex": 165,
      "startTime": 735.02,
      "endTime": 736.54,
      "text": "It is Life's change agent.",
      "translationVi": "Nó là tác nhân thay đổi của Sự sống.",
      "ipaUs": "/ɪt ɪz laɪfs tʃeɪndʒ ˈeɪdʒənt/",
      "properNouns": [],
      "keywords": [
        "change agent"
      ],
      "explanationAi": "'Change agent' là một thuật ngữ chỉ người hoặc yếu tố thúc đẩy sự thay đổi và tiến bộ.",
      "tokenCount": 5,
      "wordTimings": [
        {
          "word": "It",
          "start": 735.02,
          "end": 735.157
        },
        {
          "word": "is",
          "start": 735.157,
          "end": 735.294
        },
        {
          "word": "Life's",
          "start": 735.294,
          "end": 735.636
        },
        {
          "word": "change",
          "start": 735.636,
          "end": 736.047
        },
        {
          "word": "agent.",
          "start": 736.047,
          "end": 736.54
        }
      ]
    },
    {
      "orderIndex": 166,
      "startTime": 736.63,
      "endTime": 739.05,
      "text": "It clears out the old to make way for the new.",
      "translationVi": "Nó dọn dẹp cái cũ để nhường chỗ cho cái mới.",
      "ipaUs": "/ɪt klɪrz aʊt ði oʊld tu meɪk weɪ fɔr ðə nu/",
      "properNouns": [],
      "keywords": [
        "clears out",
        "make way"
      ],
      "explanationAi": "Cụm từ 'make way for' có nghĩa là nhường chỗ hoặc tạo điều kiện cho cái mới xuất hiện.",
      "tokenCount": 11,
      "wordTimings": [
        {
          "word": "It",
          "start": 736.63,
          "end": 736.76
        },
        {
          "word": "clears",
          "start": 736.76,
          "end": 737.15
        },
        {
          "word": "out",
          "start": 737.15,
          "end": 737.346
        },
        {
          "word": "the",
          "start": 737.346,
          "end": 737.541
        },
        {
          "word": "old",
          "start": 737.541,
          "end": 737.736
        },
        {
          "word": "to",
          "start": 737.736,
          "end": 737.866
        },
        {
          "word": "make",
          "start": 737.866,
          "end": 738.126
        },
        {
          "word": "way",
          "start": 738.126,
          "end": 738.321
        },
        {
          "word": "for",
          "start": 738.321,
          "end": 738.517
        },
        {
          "word": "the",
          "start": 738.517,
          "end": 738.712
        },
        {
          "word": "new.",
          "start": 738.712,
          "end": 739.05
        }
      ]
    },
    {
      "orderIndex": 167,
      "startTime": 739.87,
      "endTime": 744.48,
      "text": "Right now the new is you, but someday not too long from now,",
      "translationVi": "Ngay lúc này cái mới chính là các bạn, nhưng một ngày nào đó không lâu nữa đâu,",
      "ipaUs": "/raɪt naʊ ðə nu ɪz ju bʌt ˈsʌmˌdeɪ nɒt tu lɒŋ frʌm naʊ/",
      "properNouns": [],
      "keywords": [
        "right now",
        "someday"
      ],
      "explanationAi": "Sử dụng 'someday not too long from now' để ám chỉ tương lai không xa một cách gần gũi, tự nhiên.",
      "tokenCount": 13,
      "wordTimings": [
        {
          "word": "Right",
          "start": 739.87,
          "end": 740.346
        },
        {
          "word": "now",
          "start": 740.346,
          "end": 740.632
        },
        {
          "word": "the",
          "start": 740.632,
          "end": 740.918
        },
        {
          "word": "new",
          "start": 740.918,
          "end": 741.203
        },
        {
          "word": "is",
          "start": 741.203,
          "end": 741.394
        },
        {
          "word": "you,",
          "start": 741.394,
          "end": 741.794
        },
        {
          "word": "but",
          "start": 741.794,
          "end": 742.08
        },
        {
          "word": "someday",
          "start": 742.08,
          "end": 742.746
        },
        {
          "word": "not",
          "start": 742.746,
          "end": 743.032
        },
        {
          "word": "too",
          "start": 743.032,
          "end": 743.318
        },
        {
          "word": "long",
          "start": 743.318,
          "end": 743.699
        },
        {
          "word": "from",
          "start": 743.699,
          "end": 744.08
        },
        {
          "word": "now,",
          "start": 744.08,
          "end": 744.48
        }
      ]
    },
    {
      "orderIndex": 168,
      "startTime": 744.57,
      "endTime": 747.76,
      "text": "you will gradually become the old and be cleared away.",
      "translationVi": "các bạn sẽ dần trở thành cái cũ và bị dọn đi.",
      "ipaUs": "/ju wɪl ˈɡrædʒuəli bɪˈkʌm ði oʊld ænd bi klɪrd əˈweɪ/",
      "properNouns": [],
      "keywords": [
        "gradually",
        "cleared away"
      ],
      "explanationAi": "Trạng từ 'gradually' thể hiện quá trình diễn ra từ từ, chậm rãi theo thời gian.",
      "tokenCount": 10,
      "wordTimings": [
        {
          "word": "you",
          "start": 744.57,
          "end": 744.777
        },
        {
          "word": "will",
          "start": 744.777,
          "end": 745.053
        },
        {
          "word": "gradually",
          "start": 745.053,
          "end": 745.675
        },
        {
          "word": "become",
          "start": 745.675,
          "end": 746.089
        },
        {
          "word": "the",
          "start": 746.089,
          "end": 746.296
        },
        {
          "word": "old",
          "start": 746.296,
          "end": 746.503
        },
        {
          "word": "and",
          "start": 746.503,
          "end": 746.71
        },
        {
          "word": "be",
          "start": 746.71,
          "end": 746.849
        },
        {
          "word": "cleared",
          "start": 746.849,
          "end": 747.332
        },
        {
          "word": "away.",
          "start": 747.332,
          "end": 747.76
        }
      ]
    },
    {
      "orderIndex": 169,
      "startTime": 748.53,
      "endTime": 751.01,
      "text": "Sorry to be so dramatic, but it is quite true.",
      "translationVi": "Xin lỗi vì có vẻ kịch tính quá, nhưng đó là sự thật.",
      "ipaUs": "/ˈsɒri tu bi soʊ drəˈmætɪk bʌt ɪt ɪz kwaɪt tru/",
      "properNouns": [],
      "keywords": [
        "dramatic",
        "true"
      ],
      "explanationAi": "Tính từ 'dramatic' ở đây mang nghĩa làm quá lên hoặc mang tính kịch nghệ, dùng để tự trào.",
      "tokenCount": 10,
      "wordTimings": [
        {
          "word": "Sorry",
          "start": 748.53,
          "end": 748.853
        },
        {
          "word": "to",
          "start": 748.853,
          "end": 748.982
        },
        {
          "word": "be",
          "start": 748.982,
          "end": 749.111
        },
        {
          "word": "so",
          "start": 749.111,
          "end": 749.24
        },
        {
          "word": "dramatic,",
          "start": 749.24,
          "end": 749.835
        },
        {
          "word": "but",
          "start": 749.835,
          "end": 750.028
        },
        {
          "word": "it",
          "start": 750.028,
          "end": 750.158
        },
        {
          "word": "is",
          "start": 750.158,
          "end": 750.287
        },
        {
          "word": "quite",
          "start": 750.287,
          "end": 750.61
        },
        {
          "word": "true.",
          "start": 750.61,
          "end": 751.01
        }
      ]
    },
    {
      "orderIndex": 170,
      "startTime": 752.15,
      "endTime": 757.29,
      "text": "Your time is limited, so don't waste it living someone else's life.",
      "translationVi": "Thời gian của bạn có hạn, vì vậy đừng lãng phí nó để sống cuộc đời của người khác.",
      "ipaUs": "/jʊər taɪm ɪz ˈlɪmɪtɪd soʊ doʊnt weɪst ɪt ˈlɪvɪŋ ˈsʌmˌwʌn ɛlsɪz laɪf/",
      "properNouns": [],
      "keywords": [
        "limited",
        "waste",
        "someone else's life"
      ],
      "explanationAi": "Cấu trúc 'waste time doing something' (lãng phí thời gian làm gì) rất phổ biến trong văn nói và văn viết.",
      "tokenCount": 12,
      "wordTimings": [
        {
          "word": "Your",
          "start": 752.15,
          "end": 752.521
        },
        {
          "word": "time",
          "start": 752.521,
          "end": 752.892
        },
        {
          "word": "is",
          "start": 752.892,
          "end": 753.078
        },
        {
          "word": "limited,",
          "start": 753.078,
          "end": 753.839
        },
        {
          "word": "so",
          "start": 753.839,
          "end": 754.024
        },
        {
          "word": "don't",
          "start": 754.024,
          "end": 754.395
        },
        {
          "word": "waste",
          "start": 754.395,
          "end": 754.859
        },
        {
          "word": "it",
          "start": 754.859,
          "end": 755.045
        },
        {
          "word": "living",
          "start": 755.045,
          "end": 755.601
        },
        {
          "word": "someone",
          "start": 755.601,
          "end": 756.251
        },
        {
          "word": "else's",
          "start": 756.251,
          "end": 756.715
        },
        {
          "word": "life.",
          "start": 756.715,
          "end": 757.29
        }
      ]
    },
    {
      "orderIndex": 171,
      "startTime": 758.11,
      "endTime": 762.6,
      "text": "Don't be trapped by dogma which is living with the results of other people's thinking.",
      "translationVi": "Đừng bị mắc kẹt bởi giáo điều – đó là việc sống chung với kết quả suy nghĩ của người khác.",
      "ipaUs": "/doʊnt bi træpt baɪ ˈdɒɡmə wɪtʃ ɪz ˈlɪvɪŋ wɪð ðə rɪˈzʌlts ʌv ˈʌðər ˈpipəlz ˈθɪŋɪŋ/",
      "properNouns": [],
      "keywords": [
        "trapped",
        "dogma",
        "thinking"
      ],
      "explanationAi": "Từ 'dogma' chỉ giáo điều, nhữngh suy nghĩ rập khuôn được áp đặt mà ít khi bị nghi vấn.",
      "tokenCount": 15,
      "wordTimings": [
        {
          "word": "Don't",
          "start": 758.11,
          "end": 758.362
        },
        {
          "word": "be",
          "start": 758.362,
          "end": 758.488
        },
        {
          "word": "trapped",
          "start": 758.488,
          "end": 758.93
        },
        {
          "word": "by",
          "start": 758.93,
          "end": 759.056
        },
        {
          "word": "dogma",
          "start": 759.056,
          "end": 759.371
        },
        {
          "word": "which",
          "start": 759.371,
          "end": 759.687
        },
        {
          "word": "is",
          "start": 759.687,
          "end": 759.813
        },
        {
          "word": "living",
          "start": 759.813,
          "end": 760.191
        },
        {
          "word": "with",
          "start": 760.191,
          "end": 760.443
        },
        {
          "word": "the",
          "start": 760.443,
          "end": 760.632
        },
        {
          "word": "results",
          "start": 760.632,
          "end": 761.074
        },
        {
          "word": "of",
          "start": 761.074,
          "end": 761.2
        },
        {
          "word": "other",
          "start": 761.2,
          "end": 761.515
        },
        {
          "word": "people's",
          "start": 761.515,
          "end": 761.957
        },
        {
          "word": "thinking.",
          "start": 761.957,
          "end": 762.6
        }
      ]
    },
    {
      "orderIndex": 172,
      "startTime": 762.77,
      "endTime": 766.67,
      "text": "Don't let the noise of others' opinions drown out your own inner voice.",
      "translationVi": "Đừng để tiếng ồn từ quan điểm của người khác lấn át tiếng nói bên trong của chính bạn.",
      "ipaUs": "/doʊnt lɛt ðə nɔɪz ʌv ˈʌðərz əˈpɪnjənz draʊn aʊt jʊər oʊn ˈɪnər vɔɪs/",
      "properNouns": [],
      "keywords": [
        "opinions",
        "drown out",
        "inner voice"
      ],
      "explanationAi": "Cụm động từ 'drown out' nghĩa là lấn át, át đi (thường nói về âm thanh hoặc ý kiến át đi âm thanh khác).",
      "tokenCount": 13,
      "wordTimings": [
        {
          "word": "Don't",
          "start": 762.77,
          "end": 763.038
        },
        {
          "word": "let",
          "start": 763.038,
          "end": 763.239
        },
        {
          "word": "the",
          "start": 763.239,
          "end": 763.44
        },
        {
          "word": "noise",
          "start": 763.44,
          "end": 763.775
        },
        {
          "word": "of",
          "start": 763.775,
          "end": 763.909
        },
        {
          "word": "others'",
          "start": 763.909,
          "end": 764.311
        },
        {
          "word": "opinions",
          "start": 764.311,
          "end": 764.847
        },
        {
          "word": "drown",
          "start": 764.847,
          "end": 765.182
        },
        {
          "word": "out",
          "start": 765.182,
          "end": 765.383
        },
        {
          "word": "your",
          "start": 765.383,
          "end": 765.651
        },
        {
          "word": "own",
          "start": 765.651,
          "end": 765.852
        },
        {
          "word": "inner",
          "start": 765.852,
          "end": 766.188
        },
        {
          "word": "voice.",
          "start": 766.188,
          "end": 766.67
        }
      ]
    },
    {
      "orderIndex": 173,
      "startTime": 766.76,
      "endTime": 768.45,
      "text": "And most important,",
      "translationVi": "Và quan trọng nhất là,",
      "ipaUs": "/ænd moʊst ɪmˈpɔrtənt/",
      "properNouns": [],
      "keywords": [
        "most important"
      ],
      "explanationAi": "Cụm từ rút gọn dùng để chuyển ý sang điểm cốt lõi và quan trọng nhất.",
      "tokenCount": 3,
      "wordTimings": [
        {
          "word": "And",
          "start": 766.76,
          "end": 767.055
        },
        {
          "word": "most",
          "start": 767.055,
          "end": 767.448
        },
        {
          "word": "important,",
          "start": 767.448,
          "end": 768.45
        }
      ]
    },
    {
      "orderIndex": 174,
      "startTime": 768.64,
      "endTime": 771.28,
      "text": "have the courage to follow your heart and intuition.",
      "translationVi": "hãy có dũng khí để làm theo trái tim và trực giác của mình.",
      "ipaUs": "/hæv ðə ˈkɜrɪdʒ tu ˈfɒloʊ jʊər hɑrt ænd ˌɪntuˈɪʃən/",
      "properNouns": [],
      "keywords": [
        "courage",
        "heart",
        "intuition"
      ],
      "explanationAi": "Cụm 'have the courage to...' biểu thị sự dũng cảm, dám nghĩ dám làm.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "have",
          "start": 768.64,
          "end": 768.874
        },
        {
          "word": "the",
          "start": 768.874,
          "end": 769.049
        },
        {
          "word": "courage",
          "start": 769.049,
          "end": 769.458
        },
        {
          "word": "to",
          "start": 769.458,
          "end": 769.575
        },
        {
          "word": "follow",
          "start": 769.575,
          "end": 769.925
        },
        {
          "word": "your",
          "start": 769.925,
          "end": 770.159
        },
        {
          "word": "heart",
          "start": 770.159,
          "end": 770.451
        },
        {
          "word": "and",
          "start": 770.451,
          "end": 770.626
        },
        {
          "word": "intuition.",
          "start": 770.626,
          "end": 771.28
        }
      ]
    },
    {
      "orderIndex": 175,
      "startTime": 771.58,
      "endTime": 775.35,
      "text": "They somehow already know what you truly want to become.",
      "translationVi": "Bằng cách nào đó, chúng đã biết rõ bạn thực sự muốn trở thành ai rồi.",
      "ipaUs": "/ðeɪ ˈsʌmˌhaʊ ɔlˈrɛdi noʊ wʌt ju truˈli wɒnt tu bɪˈkʌm/",
      "properNouns": [],
      "keywords": [
        "somehow",
        "truly"
      ],
      "explanationAi": "Trạng từ 'somehow' diễn tả một cách vô hình, bằng cách nào đó không giải thích được rõ ràng.",
      "tokenCount": 10,
      "wordTimings": [
        {
          "word": "They",
          "start": 771.58,
          "end": 771.893
        },
        {
          "word": "somehow",
          "start": 771.893,
          "end": 772.44
        },
        {
          "word": "already",
          "start": 772.44,
          "end": 772.988
        },
        {
          "word": "know",
          "start": 772.988,
          "end": 773.301
        },
        {
          "word": "what",
          "start": 773.301,
          "end": 773.614
        },
        {
          "word": "you",
          "start": 773.614,
          "end": 773.848
        },
        {
          "word": "truly",
          "start": 773.848,
          "end": 774.239
        },
        {
          "word": "want",
          "start": 774.239,
          "end": 774.552
        },
        {
          "word": "to",
          "start": 774.552,
          "end": 774.709
        },
        {
          "word": "become.",
          "start": 774.709,
          "end": 775.35
        }
      ]
    },
    {
      "orderIndex": 176,
      "startTime": 775.87,
      "endTime": 778.2,
      "text": "Everything else is secondary.",
      "translationVi": "Mọi thứ khác đều là thứ yếu.",
      "ipaUs": "/ˈɛvriˌθɪŋ ɛls ɪz ˈsɛkənˌdɛri/",
      "properNouns": [],
      "keywords": [
        "secondary"
      ],
      "explanationAi": "Từ 'secondary' mang ý nghĩa phụ thuộc, ít quan trọng hơn so với điều cốt lõi.",
      "tokenCount": 4,
      "wordTimings": [
        {
          "word": "Everything",
          "start": 775.87,
          "end": 776.727
        },
        {
          "word": "else",
          "start": 776.727,
          "end": 777.069
        },
        {
          "word": "is",
          "start": 777.069,
          "end": 777.241
        },
        {
          "word": "secondary.",
          "start": 777.241,
          "end": 778.2
        }
      ]
    },
    {
      "orderIndex": 177,
      "startTime": 789.72,
      "endTime": 795.08,
      "text": "When I was young, there was an amazing publication called The Whole Earth Catalog,",
      "translationVi": "Khi tôi còn trẻ, có một ấn phẩm tuyệt vời mang tên Danh mục Toàn Trái Đất,",
      "ipaUs": "/wɛn aɪ wʌz jʌŋ ðɛr wʌz ən əˈmeɪzɪŋ ˌpʌblɪˈkeɪʃən kɔld ðə hoʊl ɜrθ ˈkætəlɔɡ/",
      "properNouns": [
        "The Whole Earth Catalog"
      ],
      "keywords": [
        "publication",
        "The Whole Earth Catalog"
      ],
      "explanationAi": "'The Whole Earth Catalog' là một danh mục phản văn hóa nổi tiếng do Stewart Brand sáng lập.",
      "tokenCount": 14,
      "wordTimings": [
        {
          "word": "When",
          "start": 789.72,
          "end": 790.028
        },
        {
          "word": "I",
          "start": 790.028,
          "end": 790.12
        },
        {
          "word": "was",
          "start": 790.12,
          "end": 790.351
        },
        {
          "word": "young,",
          "start": 790.351,
          "end": 790.829
        },
        {
          "word": "there",
          "start": 790.829,
          "end": 791.214
        },
        {
          "word": "was",
          "start": 791.214,
          "end": 791.445
        },
        {
          "word": "an",
          "start": 791.445,
          "end": 791.599
        },
        {
          "word": "amazing",
          "start": 791.599,
          "end": 792.138
        },
        {
          "word": "publication",
          "start": 792.138,
          "end": 792.985
        },
        {
          "word": "called",
          "start": 792.985,
          "end": 793.447
        },
        {
          "word": "The",
          "start": 793.447,
          "end": 793.678
        },
        {
          "word": "Whole",
          "start": 793.678,
          "end": 794.063
        },
        {
          "word": "Earth",
          "start": 794.063,
          "end": 794.449
        },
        {
          "word": "Catalog,",
          "start": 794.449,
          "end": 795.08
        }
      ]
    },
    {
      "orderIndex": 178,
      "startTime": 795.33,
      "endTime": 797.79,
      "text": "which was one of the bibles of my generation.",
      "translationVi": "đó là một trong những cuốn 'kinh thánh' của thế hệ chúng tôi.",
      "ipaUs": "/wɪtʃ wʌz wʌn ʌv ðə ˈbaɪbəlz ʌv maɪ ˌdʒɛnəˈreɪʃən/",
      "properNouns": [],
      "keywords": [
        "bibles",
        "generation"
      ],
      "explanationAi": "Từ 'bibles' ở đây được dùng theo nghĩa bóng (viết thường số nhiều), chỉ một tài liệu hoặc cẩm nang gối đầu giường không thể thiếu.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "which",
          "start": 795.33,
          "end": 795.652
        },
        {
          "word": "was",
          "start": 795.652,
          "end": 795.845
        },
        {
          "word": "one",
          "start": 795.845,
          "end": 796.038
        },
        {
          "word": "of",
          "start": 796.038,
          "end": 796.167
        },
        {
          "word": "the",
          "start": 796.167,
          "end": 796.36
        },
        {
          "word": "bibles",
          "start": 796.36,
          "end": 796.747
        },
        {
          "word": "of",
          "start": 796.747,
          "end": 796.876
        },
        {
          "word": "my",
          "start": 796.876,
          "end": 797.004
        },
        {
          "word": "generation.",
          "start": 797.004,
          "end": 797.79
        }
      ]
    },
    {
      "orderIndex": 179,
      "startTime": 798.26,
      "endTime": 801.68,
      "text": "It was created by a fellow named Stewart Brand not far from here",
      "translationVi": "Nó được tạo ra bởi một người bạn tên là Stewart Brand không xa đây lắm",
      "ipaUs": "/ɪt wʌz kriˈeɪtɪd baɪ ə ˈfɛloʊ neɪmd ˈstuwərt brænd nɒt fɑr frʌm hɪr/",
      "properNouns": [
        "Stewart Brand"
      ],
      "keywords": [
        "created",
        "fellow",
        "Stewart Brand"
      ],
      "explanationAi": "Cụm 'a fellow' trong văn cảnh này mang nghĩa thân mật chỉ một người đàn ông/một anh chàng.",
      "tokenCount": 13,
      "wordTimings": [
        {
          "word": "It",
          "start": 798.26,
          "end": 798.391
        },
        {
          "word": "was",
          "start": 798.391,
          "end": 798.588
        },
        {
          "word": "created",
          "start": 798.588,
          "end": 799.046
        },
        {
          "word": "by",
          "start": 799.046,
          "end": 799.177
        },
        {
          "word": "a",
          "start": 799.177,
          "end": 799.256
        },
        {
          "word": "fellow",
          "start": 799.256,
          "end": 799.649
        },
        {
          "word": "named",
          "start": 799.649,
          "end": 799.977
        },
        {
          "word": "Stewart",
          "start": 799.977,
          "end": 800.435
        },
        {
          "word": "Brand",
          "start": 800.435,
          "end": 800.763
        },
        {
          "word": "not",
          "start": 800.763,
          "end": 800.959
        },
        {
          "word": "far",
          "start": 800.959,
          "end": 801.156
        },
        {
          "word": "from",
          "start": 801.156,
          "end": 801.418
        },
        {
          "word": "here",
          "start": 801.418,
          "end": 801.68
        }
      ]
    },
    {
      "orderIndex": 180,
      "startTime": 801.77,
      "endTime": 805.48,
      "text": "in Menlo Park, and he brought it to life with his poetic touch.",
      "translationVi": "ở Menlo Park, và anh ấy đã thổi hồn vào nó bằng nét chấm phá mang tính thơ ca của mình.",
      "ipaUs": "/ɪn ˈmɛnˌloʊ pɑrk ænd hi brɔt ɪt tu laɪf wɪð hɪz poʊˈɛtɪk tʌtʃ/",
      "properNouns": [
        "Menlo Park",
        "Stewart Brand"
      ],
      "keywords": [
        "Menlo Park",
        "brought to life",
        "poetic touch"
      ],
      "explanationAi": "Cụm 'bring something to life' nghĩa là làm cho cái gì đó trở nên sống động, có hồn.",
      "tokenCount": 13,
      "wordTimings": [
        {
          "word": "in",
          "start": 801.77,
          "end": 801.912
        },
        {
          "word": "Menlo",
          "start": 801.912,
          "end": 802.266
        },
        {
          "word": "Park,",
          "start": 802.266,
          "end": 802.634
        },
        {
          "word": "and",
          "start": 802.634,
          "end": 802.846
        },
        {
          "word": "he",
          "start": 802.846,
          "end": 802.988
        },
        {
          "word": "brought",
          "start": 802.988,
          "end": 803.483
        },
        {
          "word": "it",
          "start": 803.483,
          "end": 803.625
        },
        {
          "word": "to",
          "start": 803.625,
          "end": 803.767
        },
        {
          "word": "life",
          "start": 803.767,
          "end": 804.05
        },
        {
          "word": "with",
          "start": 804.05,
          "end": 804.333
        },
        {
          "word": "his",
          "start": 804.333,
          "end": 804.545
        },
        {
          "word": "poetic",
          "start": 804.545,
          "end": 804.97
        },
        {
          "word": "touch.",
          "start": 804.97,
          "end": 805.48
        }
      ]
    },
    {
      "orderIndex": 181,
      "startTime": 805.84,
      "endTime": 810.17,
      "text": "This was in the late 1960's, before personal computers and desktop publishing,",
      "translationVi": "Điều này diễn ra vào cuối những năm 1960, trước khi có máy tính cá nhân và xuất bản trên máy bàn,",
      "ipaUs": "/ðɪs wʌz ɪn ðə leɪt ˈnaɪnˈtiːn ˈsɪkstiz, bɪˈfɔːr ˈpɜːrsənəl kəmˈpjuːtərz ənd ˈdɛskˌtɑːp ˈpʌblɪʃɪŋ/",
      "properNouns": [],
      "keywords": [
        "personal computers",
        "desktop publishing"
      ],
      "explanationAi": "Cụm từ 'desktop publishing' chỉ công nghệ xuất bản tài liệu bằng máy tính cá nhân, rất phổ biến từ thập niên 80 trở đi.",
      "tokenCount": 12,
      "wordTimings": [
        {
          "word": "This",
          "start": 805.84,
          "end": 806.101
        },
        {
          "word": "was",
          "start": 806.101,
          "end": 806.296
        },
        {
          "word": "in",
          "start": 806.296,
          "end": 806.427
        },
        {
          "word": "the",
          "start": 806.427,
          "end": 806.623
        },
        {
          "word": "late",
          "start": 806.623,
          "end": 806.883
        },
        {
          "word": "1960's,",
          "start": 806.883,
          "end": 807.288
        },
        {
          "word": "before",
          "start": 807.288,
          "end": 807.679
        },
        {
          "word": "personal",
          "start": 807.679,
          "end": 808.201
        },
        {
          "word": "computers",
          "start": 808.201,
          "end": 808.788
        },
        {
          "word": "and",
          "start": 808.788,
          "end": 808.983
        },
        {
          "word": "desktop",
          "start": 808.983,
          "end": 809.44
        },
        {
          "word": "publishing,",
          "start": 809.44,
          "end": 810.17
        }
      ]
    },
    {
      "orderIndex": 182,
      "startTime": 810.44,
      "endTime": 814.34,
      "text": "so it was all made with typewriters, scissors, and polaroid cameras.",
      "translationVi": "nên tất cả đều được làm bằng máy đánh chữ, kéo và máy ảnh lấy liền.",
      "ipaUs": "/soʊ ɪt wʌz ɔːl meɪd wɪθ ˈtaɪpˌraɪtərz, ˈsɪzərz, ənd pəˈlɔɪrɔɪd ˈkæmərəz/",
      "properNouns": [
        "Polaroid"
      ],
      "keywords": [
        "typewriters",
        "scissors",
        "polaroid cameras"
      ],
      "explanationAi": "Câu này mô tả quy trình làm thủ công trước thời đại kỹ thuật số, sử dụng máy đánh chữ và máy ảnh Polaroid.",
      "tokenCount": 11,
      "wordTimings": [
        {
          "word": "so",
          "start": 810.44,
          "end": 810.571
        },
        {
          "word": "it",
          "start": 810.571,
          "end": 810.702
        },
        {
          "word": "was",
          "start": 810.702,
          "end": 810.898
        },
        {
          "word": "all",
          "start": 810.898,
          "end": 811.094
        },
        {
          "word": "made",
          "start": 811.094,
          "end": 811.356
        },
        {
          "word": "with",
          "start": 811.356,
          "end": 811.618
        },
        {
          "word": "typewriters,",
          "start": 811.618,
          "end": 812.416
        },
        {
          "word": "scissors,",
          "start": 812.416,
          "end": 813.018
        },
        {
          "word": "and",
          "start": 813.018,
          "end": 813.214
        },
        {
          "word": "polaroid",
          "start": 813.214,
          "end": 813.738
        },
        {
          "word": "cameras.",
          "start": 813.738,
          "end": 814.34
        }
      ]
    },
    {
      "orderIndex": 183,
      "startTime": 814.68,
      "endTime": 816.85,
      "text": "It was sort of like Google in paperback form,",
      "translationVi": "Nó ngầm giống như Google ở dạng sách bìa mềm,",
      "ipaUs": "/ɪt wʌz sɔːrt əv laɪk ˈɡuːɡəl ɪn ˈpeɪpərˌbæk fɔːrm/",
      "properNouns": [
        "Google"
      ],
      "keywords": [
        "paperback form",
        "Google"
      ],
      "explanationAi": "So sánh thú vị ví Whole Earth Catalog như một phiên bản Google dạng sách giấy vì tính hữu ích và lượng thông tin phong phú.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "It",
          "start": 814.68,
          "end": 814.797
        },
        {
          "word": "was",
          "start": 814.797,
          "end": 814.972
        },
        {
          "word": "sort",
          "start": 814.972,
          "end": 815.205
        },
        {
          "word": "of",
          "start": 815.205,
          "end": 815.322
        },
        {
          "word": "like",
          "start": 815.322,
          "end": 815.555
        },
        {
          "word": "Google",
          "start": 815.555,
          "end": 815.905
        },
        {
          "word": "in",
          "start": 815.905,
          "end": 816.022
        },
        {
          "word": "paperback",
          "start": 816.022,
          "end": 816.547
        },
        {
          "word": "form,",
          "start": 816.547,
          "end": 816.85
        }
      ]
    },
    {
      "orderIndex": 184,
      "startTime": 816.94,
      "endTime": 824.55,
      "text": "35 years before Google came along: it was idealistic, overflowing with neat tools, and great notions.",
      "translationVi": "35 năm trước khi Google xuất hiện: nó mang tính duy tâm, tràn ngập các công cụ thú vị và những ý tưởng tuyệt vời.",
      "ipaUs": "/ˈθɜːrtiˌfaɪv jɪrz bɪˈfɔːr ˈɡuːɡəl keɪm əˈlɔːŋ: ɪt wʌz ˌaɪdiəˈlɪstɪk, ˌoʊvərˈfloʊɪŋ wɪθ niːt tuːlz, ənd ɡreɪt ˈnoʊʃənz/",
      "properNouns": [
        "Google"
      ],
      "keywords": [
        "idealistic",
        "neat tools",
        "great notions"
      ],
      "explanationAi": "Từ 'idealistic' có nghĩa là duy tâm, viển vông hoặc mang lý tưởng cao đẹp; 'notions' đồng nghĩa với ý tưởng hoặc quan niệm.",
      "tokenCount": 16,
      "wordTimings": [
        {
          "word": "35",
          "start": 816.94,
          "end": 817.113
        },
        {
          "word": "years",
          "start": 817.113,
          "end": 817.547
        },
        {
          "word": "before",
          "start": 817.547,
          "end": 818.067
        },
        {
          "word": "Google",
          "start": 818.067,
          "end": 818.587
        },
        {
          "word": "came",
          "start": 818.587,
          "end": 818.934
        },
        {
          "word": "along:",
          "start": 818.934,
          "end": 819.471
        },
        {
          "word": "it",
          "start": 819.471,
          "end": 819.644
        },
        {
          "word": "was",
          "start": 819.644,
          "end": 819.904
        },
        {
          "word": "idealistic,",
          "start": 819.904,
          "end": 820.875
        },
        {
          "word": "overflowing",
          "start": 820.875,
          "end": 821.828
        },
        {
          "word": "with",
          "start": 821.828,
          "end": 822.175
        },
        {
          "word": "neat",
          "start": 822.175,
          "end": 822.522
        },
        {
          "word": "tools,",
          "start": 822.522,
          "end": 823.059
        },
        {
          "word": "and",
          "start": 823.059,
          "end": 823.319
        },
        {
          "word": "great",
          "start": 823.319,
          "end": 823.753
        },
        {
          "word": "notions.",
          "start": 823.753,
          "end": 824.55
        }
      ]
    },
    {
      "orderIndex": 185,
      "startTime": 825.49,
      "endTime": 828.39,
      "text": "Stewart and his team put out several issues of The Whole Earth Catalog,",
      "translationVi": "Stewart và đội ngũ của ông đã phát hành vài số báo của The Whole Earth Catalog,",
      "ipaUs": "/ˈstuːərt ənd hɪz tiːm pʊt aʊt ˈsɛvrəl ˈɪʃuːz əv ðə hoʊl ɜːrθ ˈkætəlɔːɡ/",
      "properNouns": [
        "Stewart",
        "The Whole Earth Catalog"
      ],
      "keywords": [
        "put out",
        "issues",
        "catalog"
      ],
      "explanationAi": "Cụm động từ 'put out' ở đây mang nghĩa là xuất bản hoặc phát hành một ấn phẩm.",
      "tokenCount": 13,
      "wordTimings": [
        {
          "word": "Stewart",
          "start": 825.49,
          "end": 825.833
        },
        {
          "word": "and",
          "start": 825.833,
          "end": 825.98
        },
        {
          "word": "his",
          "start": 825.98,
          "end": 826.127
        },
        {
          "word": "team",
          "start": 826.127,
          "end": 826.323
        },
        {
          "word": "put",
          "start": 826.323,
          "end": 826.47
        },
        {
          "word": "out",
          "start": 826.47,
          "end": 826.617
        },
        {
          "word": "several",
          "start": 826.617,
          "end": 826.96
        },
        {
          "word": "issues",
          "start": 826.96,
          "end": 827.254
        },
        {
          "word": "of",
          "start": 827.254,
          "end": 827.351
        },
        {
          "word": "The",
          "start": 827.351,
          "end": 827.498
        },
        {
          "word": "Whole",
          "start": 827.498,
          "end": 827.743
        },
        {
          "word": "Earth",
          "start": 827.743,
          "end": 827.988
        },
        {
          "word": "Catalog,",
          "start": 827.988,
          "end": 828.39
        }
      ]
    },
    {
      "orderIndex": 186,
      "startTime": 828.48,
      "endTime": 832.91,
      "text": "and then when it had run its course, they put out a final issue.",
      "translationVi": "và rồi khi nó hoàn thành sứ mệnh của mình, họ đã tung ra số cuối cùng.",
      "ipaUs": "/ænd ðɛn wɛn ɪt hæd rʌn ɪts kɔːrs, ðeɪ pʊt aʊt ə ˈfaɪnəl ˈɪʃuː/",
      "properNouns": [],
      "keywords": [
        "run its course",
        "final issue"
      ],
      "explanationAi": "Thành ngữ 'run its course' diễn tả việc một sự việc diễn ra tự nhiên cho đến hết vòng đời hoặc sứ mệnh của nó.",
      "tokenCount": 14,
      "wordTimings": [
        {
          "word": "and",
          "start": 828.48,
          "end": 828.733
        },
        {
          "word": "then",
          "start": 828.733,
          "end": 829.07
        },
        {
          "word": "when",
          "start": 829.07,
          "end": 829.406
        },
        {
          "word": "it",
          "start": 829.406,
          "end": 829.575
        },
        {
          "word": "had",
          "start": 829.575,
          "end": 829.828
        },
        {
          "word": "run",
          "start": 829.828,
          "end": 830.08
        },
        {
          "word": "its",
          "start": 830.08,
          "end": 830.333
        },
        {
          "word": "course,",
          "start": 830.333,
          "end": 830.939
        },
        {
          "word": "they",
          "start": 830.939,
          "end": 831.276
        },
        {
          "word": "put",
          "start": 831.276,
          "end": 831.529
        },
        {
          "word": "out",
          "start": 831.529,
          "end": 831.781
        },
        {
          "word": "a",
          "start": 831.781,
          "end": 831.883
        },
        {
          "word": "final",
          "start": 831.883,
          "end": 832.304
        },
        {
          "word": "issue.",
          "start": 832.304,
          "end": 832.91
        }
      ]
    },
    {
      "orderIndex": 187,
      "startTime": 833.4,
      "endTime": 837.12,
      "text": "It was the mid-1970s, and I was your age.",
      "translationVi": "Đó là những năm giữa thập niên 1970, và tôi cũng bằng tuổi các bạn.",
      "ipaUs": "/ɪt wʌz ðə mɪd ˈnaɪnˈtiːn ˈsɛvntiz, ənd aɪ wʌz jʊr eɪdʒ/",
      "properNouns": [],
      "keywords": [
        "mid-1970s",
        "your age"
      ],
      "explanationAi": "Cách nói quen thuộc 'I was your age' để tạo sự gần gũi, kết nối giữa người nói và khán giả trẻ tuổi.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "It",
          "start": 833.4,
          "end": 833.621
        },
        {
          "word": "was",
          "start": 833.621,
          "end": 833.954
        },
        {
          "word": "the",
          "start": 833.954,
          "end": 834.286
        },
        {
          "word": "mid-1970s,",
          "start": 834.286,
          "end": 835.304
        },
        {
          "word": "and",
          "start": 835.304,
          "end": 835.636
        },
        {
          "word": "I",
          "start": 835.636,
          "end": 835.769
        },
        {
          "word": "was",
          "start": 835.769,
          "end": 836.101
        },
        {
          "word": "your",
          "start": 836.101,
          "end": 836.544
        },
        {
          "word": "age.",
          "start": 836.544,
          "end": 837.12
        }
      ]
    },
    {
      "orderIndex": 188,
      "startTime": 838.72,
      "endTime": 840.34,
      "text": "On the back cover of their final issue",
      "translationVi": "Ở mặt sau bìa số báo cuối cùng của họ",
      "ipaUs": "/ɑːn ðə bæk ˈkʌvər əv ðɛr ˈfaɪnəl ˈɪʃuː/",
      "properNouns": [],
      "keywords": [
        "back cover",
        "final issue"
      ],
      "explanationAi": "'Back cover' là trang bìa sau của một ấn phẩm sách hoặc tạp chí.",
      "tokenCount": 8,
      "wordTimings": [
        {
          "word": "On",
          "start": 838.72,
          "end": 838.825
        },
        {
          "word": "the",
          "start": 838.825,
          "end": 838.981
        },
        {
          "word": "back",
          "start": 838.981,
          "end": 839.19
        },
        {
          "word": "cover",
          "start": 839.19,
          "end": 839.452
        },
        {
          "word": "of",
          "start": 839.452,
          "end": 839.556
        },
        {
          "word": "their",
          "start": 839.556,
          "end": 839.817
        },
        {
          "word": "final",
          "start": 839.817,
          "end": 840.079
        },
        {
          "word": "issue",
          "start": 840.079,
          "end": 840.34
        }
      ]
    },
    {
      "orderIndex": 189,
      "startTime": 840.43,
      "endTime": 845.23,
      "text": "was a photograph of an early morning country road, the kind you might find yourself",
      "translationVi": "là bức ảnh chụp một con đường quê vào sáng sớm, kiểu con đường mà bạn có thể bắt gặp",
      "ipaUs": "/wʌz ə ˈfoʊtəˌɡræf əv ən ˈɜːrli ˈmɔːrnɪŋ ˈkʌntri roʊd, ðə kaɪnd juː maɪt faɪnd jʊrˈsɛlf/",
      "properNouns": [],
      "keywords": [
        "photograph",
        "country road"
      ],
      "explanationAi": "Cấu trúc 'find yourself' ở đây mang nghĩa là tình cờ thấy mình đang ở trong một hoàn cảnh nào đó.",
      "tokenCount": 15,
      "wordTimings": [
        {
          "word": "was",
          "start": 840.43,
          "end": 840.637
        },
        {
          "word": "a",
          "start": 840.637,
          "end": 840.72
        },
        {
          "word": "photograph",
          "start": 840.72,
          "end": 841.412
        },
        {
          "word": "of",
          "start": 841.412,
          "end": 841.55
        },
        {
          "word": "an",
          "start": 841.55,
          "end": 841.689
        },
        {
          "word": "early",
          "start": 841.689,
          "end": 842.035
        },
        {
          "word": "morning",
          "start": 842.035,
          "end": 842.519
        },
        {
          "word": "country",
          "start": 842.519,
          "end": 843.003
        },
        {
          "word": "road,",
          "start": 843.003,
          "end": 843.363
        },
        {
          "word": "the",
          "start": 843.363,
          "end": 843.57
        },
        {
          "word": "kind",
          "start": 843.57,
          "end": 843.847
        },
        {
          "word": "you",
          "start": 843.847,
          "end": 844.054
        },
        {
          "word": "might",
          "start": 844.054,
          "end": 844.4
        },
        {
          "word": "find",
          "start": 844.4,
          "end": 844.677
        },
        {
          "word": "yourself",
          "start": 844.677,
          "end": 845.23
        }
      ]
    },
    {
      "orderIndex": 190,
      "startTime": 845.32,
      "endTime": 848.19,
      "text": "hitchhiking on if you were so adventurous.",
      "translationVi": "đang đi nhờ xe nếu bạn là người ưa mạo hiểm.",
      "ipaUs": "/ˈhɪtˌhaɪkɪŋ ɑːn ɪf juː wɜːr soʊ ədˈvɛntʃərəs/",
      "properNouns": [],
      "keywords": [
        "hitchhiking",
        "adventurous"
      ],
      "explanationAi": "'Hitchhiking' là hành động xin đi nhờ xe ô tô dọc đường một cách miễn phí; 'adventurous' có nghĩa là ưa mạo hiểm.",
      "tokenCount": 7,
      "wordTimings": [
        {
          "word": "hitchhiking",
          "start": 845.32,
          "end": 846.169
        },
        {
          "word": "on",
          "start": 846.169,
          "end": 846.323
        },
        {
          "word": "if",
          "start": 846.323,
          "end": 846.477
        },
        {
          "word": "you",
          "start": 846.477,
          "end": 846.709
        },
        {
          "word": "were",
          "start": 846.709,
          "end": 847.017
        },
        {
          "word": "so",
          "start": 847.017,
          "end": 847.172
        },
        {
          "word": "adventurous.",
          "start": 847.172,
          "end": 848.19
        }
      ]
    },
    {
      "orderIndex": 191,
      "startTime": 848.93,
      "endTime": 852.11,
      "text": "Beneath it were the words: \"Stay Hungry.",
      "translationVi": "Bên dưới là dòng chữ: \"Hãy luôn khao khát.",
      "ipaUs": "/bɪˈniːθ ɪt wɜːr ðə wɜːrdz: steɪ ˈhʌŋɡri/",
      "properNouns": [],
      "keywords": [
        "beneath",
        "Stay Hungry"
      ],
      "explanationAi": "Từ 'beneath' mang ý nghĩa là ở bên dưới, đồng nghĩa với 'under'.",
      "tokenCount": 7,
      "wordTimings": [
        {
          "word": "Beneath",
          "start": 848.93,
          "end": 849.577
        },
        {
          "word": "it",
          "start": 849.577,
          "end": 849.762
        },
        {
          "word": "were",
          "start": 849.762,
          "end": 850.132
        },
        {
          "word": "the",
          "start": 850.132,
          "end": 850.409
        },
        {
          "word": "words:",
          "start": 850.409,
          "end": 850.982
        },
        {
          "word": "\"Stay",
          "start": 850.982,
          "end": 851.352
        },
        {
          "word": "Hungry.",
          "start": 851.352,
          "end": 852.11
        }
      ]
    },
    {
      "orderIndex": 192,
      "startTime": 852.2,
      "endTime": 853.05,
      "text": "Stay Foolish.\"",
      "translationVi": "Hãy cứ dại khờ.\"",
      "ipaUs": "/steɪ ˈfuːlɪʃ/",
      "properNouns": [],
      "keywords": [
        "Stay Foolish"
      ],
      "explanationAi": "Câu nói nổi tiếng của Steve Jobs (trích từ Whole Earth Catalog) khuyến khích tinh thần không ngừng học hỏi và dám thử nghiệm những điều mới lạ.",
      "tokenCount": 2,
      "wordTimings": [
        {
          "word": "Stay",
          "start": 852.2,
          "end": 852.509
        },
        {
          "word": "Foolish.\"",
          "start": 852.509,
          "end": 853.05
        }
      ]
    },
    {
      "orderIndex": 193,
      "startTime": 853.14,
      "endTime": 857.21,
      "text": "It was their farewell message as they signed off.",
      "translationVi": "Đó là thông điệp tạm biệt của họ khi họ dừng cuộc chơi.",
      "ipaUs": "/ɪt wʌz ðɛr ˈfɛrˌwɛl ˈmɛsɪdʒ æz ðeɪ saɪnd ɔːf/",
      "properNouns": [],
      "keywords": [
        "farewell message",
        "sign off"
      ],
      "explanationAi": "Cụm động từ 'sign off' thường dùng khi kết thúc một chương trình phát sóng, bài viết hoặc lời chia tay.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "It",
          "start": 853.14,
          "end": 853.333
        },
        {
          "word": "was",
          "start": 853.333,
          "end": 853.622
        },
        {
          "word": "their",
          "start": 853.622,
          "end": 854.104
        },
        {
          "word": "farewell",
          "start": 854.104,
          "end": 854.876
        },
        {
          "word": "message",
          "start": 854.876,
          "end": 855.551
        },
        {
          "word": "as",
          "start": 855.551,
          "end": 855.744
        },
        {
          "word": "they",
          "start": 855.744,
          "end": 856.13
        },
        {
          "word": "signed",
          "start": 856.13,
          "end": 856.708
        },
        {
          "word": "off.",
          "start": 856.708,
          "end": 857.21
        }
      ]
    },
    {
      "orderIndex": 194,
      "startTime": 857.3,
      "endTime": 858.23,
      "text": "Stay Hungry.",
      "translationVi": "Hãy luôn khao khát.",
      "ipaUs": "/steɪ ˈhʌŋɡri/",
      "properNouns": [],
      "keywords": [
        "Stay Hungry"
      ],
      "explanationAi": "Sử dụng lại phương pháp lặp từ (repetition) để nhấn mạnh thông điệp cốt lõi cho người nghe.",
      "tokenCount": 2,
      "wordTimings": [
        {
          "word": "Stay",
          "start": 857.3,
          "end": 857.605
        },
        {
          "word": "Hungry.",
          "start": 857.605,
          "end": 858.23
        }
      ]
    },
    {
      "orderIndex": 195,
      "startTime": 858.56,
      "endTime": 859.3,
      "text": "Stay Foolish.",
      "translationVi": "Hãy cứ dại khờ.",
      "ipaUs": "/steɪ ˈfuːlɪʃ/",
      "properNouns": [],
      "keywords": [
        "Stay Foolish"
      ],
      "explanationAi": "Lời nhắn nhủ thứ hai tiếp tục nhấn mạnh tầm quan trọng của việc giữ lối suy nghĩ phá cách và không sợ thất bại.",
      "tokenCount": 2,
      "wordTimings": [
        {
          "word": "Stay",
          "start": 858.56,
          "end": 858.784
        },
        {
          "word": "Foolish.",
          "start": 858.784,
          "end": 859.3
        }
      ]
    },
    {
      "orderIndex": 196,
      "startTime": 859.39,
      "endTime": 862.73,
      "text": "And I have always wished that for myself.",
      "translationVi": "Và tôi vẫn luôn mong điều đó cho chính bản thân mình.",
      "ipaUs": "/ænd aɪ hæv ˈɔːlweɪz wɪʃt ðæt fɔːr maɪˈsɛlf/",
      "properNouns": [],
      "keywords": [
        "wished",
        "myself"
      ],
      "explanationAi": "Thì hiện tại hoàn thành 'have always wished' diễn tả một mong ước kéo dài từ quá khứ đến hiện tại.",
      "tokenCount": 8,
      "wordTimings": [
        {
          "word": "And",
          "start": 859.39,
          "end": 859.673
        },
        {
          "word": "I",
          "start": 859.673,
          "end": 859.786
        },
        {
          "word": "have",
          "start": 859.786,
          "end": 860.164
        },
        {
          "word": "always",
          "start": 860.164,
          "end": 860.73
        },
        {
          "word": "wished",
          "start": 860.73,
          "end": 861.296
        },
        {
          "word": "that",
          "start": 861.296,
          "end": 861.673
        },
        {
          "word": "for",
          "start": 861.673,
          "end": 861.956
        },
        {
          "word": "myself.",
          "start": 861.956,
          "end": 862.73
        }
      ]
    },
    {
      "orderIndex": 197,
      "startTime": 863.75,
      "endTime": 868.54,
      "text": "And now, as you graduate to begin anew, I wish that for you.",
      "translationVi": "Và giờ đây, khi các bạn tốt nghiệp để bước vào một khởi đầu mới, tôi cũng chúc điều đó cho các bạn.",
      "ipaUs": "/ænd naʊ, æz juː ˈɡrædʒueɪt tuː bɪˈɡɪn əˈnuː, aɪ wɪʃ ðæt fɔːr juː/",
      "properNouns": [],
      "keywords": [
        "graduate",
        "begin anew"
      ],
      "explanationAi": "Trạng từ 'anew' mang nghĩa là lại từ đầu, một cách mới mẻ (tương đương với 'start again').",
      "tokenCount": 13,
      "wordTimings": [
        {
          "word": "And",
          "start": 863.75,
          "end": 864.039
        },
        {
          "word": "now,",
          "start": 864.039,
          "end": 864.443
        },
        {
          "word": "as",
          "start": 864.443,
          "end": 864.635
        },
        {
          "word": "you",
          "start": 864.635,
          "end": 864.923
        },
        {
          "word": "graduate",
          "start": 864.923,
          "end": 865.693
        },
        {
          "word": "to",
          "start": 865.693,
          "end": 865.885
        },
        {
          "word": "begin",
          "start": 865.885,
          "end": 866.366
        },
        {
          "word": "anew,",
          "start": 866.366,
          "end": 866.866
        },
        {
          "word": "I",
          "start": 866.866,
          "end": 866.982
        },
        {
          "word": "wish",
          "start": 866.982,
          "end": 867.367
        },
        {
          "word": "that",
          "start": 867.367,
          "end": 867.751
        },
        {
          "word": "for",
          "start": 867.751,
          "end": 868.04
        },
        {
          "word": "you.",
          "start": 868.04,
          "end": 868.54
        }
      ]
    },
    {
      "orderIndex": 198,
      "startTime": 868.68,
      "endTime": 870.05,
      "text": "Stay Hungry.",
      "translationVi": "Hãy luôn khao khát.",
      "ipaUs": "/steɪ ˈhʌŋɡri/",
      "properNouns": [],
      "keywords": [
        "Stay Hungry"
      ],
      "explanationAi": "Câu kết bài mang tính biểu tượng, nhắc lại lời khuyên kinh điển để đọng lại ấn tượng mạnh mẽ.",
      "tokenCount": 2,
      "wordTimings": [
        {
          "word": "Stay",
          "start": 868.68,
          "end": 869.129
        },
        {
          "word": "Hungry.",
          "start": 869.129,
          "end": 870.05
        }
      ]
    },
    {
      "orderIndex": 199,
      "startTime": 870.14,
      "endTime": 871.61,
      "text": "Stay Foolish.",
      "translationVi": "Hãy cứ khờ dại.",
      "ipaUs": "/steɪ ˈfuːlɪʃ/",
      "properNouns": [],
      "keywords": [
        "Stay Foolish"
      ],
      "explanationAi": "Câu nói nổi tiếng mang ý nghĩa khuyến khích giữ gìn sự tò mò, ham học hỏi và sẵn sàng thử những điều mới mẻ mà không sợ thất bại.",
      "tokenCount": 2,
      "wordTimings": [
        {
          "word": "Stay",
          "start": 870.14,
          "end": 870.585
        },
        {
          "word": "Foolish.",
          "start": 870.585,
          "end": 871.61
        }
      ]
    },
    {
      "orderIndex": 200,
      "startTime": 871.73,
      "endTime": 874.85,
      "text": "Thank you all very much.",
      "translationVi": "Cảm ơn tất cả các bạn rất nhiều.",
      "ipaUs": "/θæŋk juː ɔːl ˈvɛri mʌtʃ/",
      "properNouns": [],
      "keywords": [
        "Thank you all"
      ],
      "explanationAi": "Cấu trúc cảm ơn trang trọng và lịch sự khi muốn bày tỏ lòng biết ơn tới đông đảo người nghe.",
      "tokenCount": 5,
      "wordTimings": [
        {
          "word": "Thank",
          "start": 871.73,
          "end": 872.466
        },
        {
          "word": "you",
          "start": 872.466,
          "end": 872.907
        },
        {
          "word": "all",
          "start": 872.907,
          "end": 873.349
        },
        {
          "word": "very",
          "start": 873.349,
          "end": 873.938
        },
        {
          "word": "much.",
          "start": 873.938,
          "end": 874.85
        }
      ]
    },
    {
      "orderIndex": 201,
      "startTime": 897.5,
      "endTime": 900.89,
      "text": "The preceding program is copyrighted by Stanford University.",
      "translationVi": "Chương trình vừa rồi thuộc bản quyền của Đại học Stanford.",
      "ipaUs": "/ðə prɪˈsidɪŋ ˈproʊɡræm ɪz ˈkɑpiˌraɪtɪd baɪ ˈstænfərd ˌjunəˈvɜrsəti/",
      "properNouns": [
        "Stanford University"
      ],
      "keywords": [
        "copyrighted",
        "preceding program",
        "Stanford University"
      ],
      "explanationAi": "Từ 'preceding' có nghĩa là 'trước đó' hoặc 'vừa rồi'. Cụm từ 'is copyrighted by' thường dùng trong các thông báo bản quyền truyền thông.",
      "tokenCount": 8,
      "wordTimings": [
        {
          "word": "The",
          "start": 897.5,
          "end": 897.688
        },
        {
          "word": "preceding",
          "start": 897.688,
          "end": 898.251
        },
        {
          "word": "program",
          "start": 898.251,
          "end": 898.688
        },
        {
          "word": "is",
          "start": 898.688,
          "end": 898.813
        },
        {
          "word": "copyrighted",
          "start": 898.813,
          "end": 899.501
        },
        {
          "word": "by",
          "start": 899.501,
          "end": 899.627
        },
        {
          "word": "Stanford",
          "start": 899.627,
          "end": 900.127
        },
        {
          "word": "University.",
          "start": 900.127,
          "end": 900.89
        }
      ]
    }
  ],
  };
