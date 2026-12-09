import type {
  ListeningLesson,
  ListeningQuiz,
  TranscriptSentence,
  VocabularyItem,
} from "../utils/listeningParser";

interface RoadmapSentenceInput {
  speaker: string;
  text: string;
  vietnamese: string;
  ipa?: string;
}

interface RoadmapVocabInput {
  word: string;
  ipa: string;
  pos: string;
  vietnamese: string;
  example: string;
}

interface RoadmapQuizInput {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface RoadmapAudioLessonSpec {
  id: string;
  title: string;
  category: string;
  level?: "Easy" | "Intermediate";
  tags: string[];
  vocab: RoadmapVocabInput[];
  sentences: RoadmapSentenceInput[];
  quizzes: RoadmapQuizInput[];
}

function buildRoadmapAudioLesson(spec: RoadmapAudioLessonSpec): ListeningLesson {
  let cursorSec = 0;
  const transcript: TranscriptSentence[] = spec.sentences.map((s, idx) => {
    const cleanText = s.text.trim();
    const rawWords = cleanText.split(/\s+/).filter(Boolean);
    const durationSec = Math.max(2.6, Math.round(rawWords.length * 0.42 * 10) / 10);
    const startTime = Math.round(cursorSec * 10) / 10;
    const endTime = Math.round((startTime + durationSec) * 10) / 10;
    cursorSec = endTime + 0.5;

    const words = rawWords.map((w, wIdx) => ({
      word: w.replace(/[.,!?;:"'()]/g, "") || w,
      offset: Math.round(wIdx * 360),
    }));

    const wordTimings = words.map((w) => ({
      word: w.word,
      start: w.offset,
      end: w.offset + 340,
    }));

    return {
      id: `s_${spec.id}_${idx + 1}`,
      sentenceId: `s_${spec.id}_${idx + 1}`,
      speaker: s.speaker,
      startTime,
      endTime,
      duration: durationSec,
      text: cleanText,
      vietnamese: s.vietnamese,
      translation: s.vietnamese,
      ipa: s.ipa,
      words,
      wordTimings,
    };
  });

  const totalSecs = Math.max(30, Math.ceil(cursorSec));
  const mins = Math.floor(totalSecs / 60);
  const secs = totalSecs % 60;
  const duration = `${mins}:${secs < 10 ? "0" : ""}${secs}`;

  const vocabularyList: VocabularyItem[] = spec.vocab.map((v) => ({
    word: v.word,
    ipa: v.ipa,
    pos: v.pos,
    vietnamese: v.vietnamese,
    meaning: v.vietnamese,
    example: v.example,
  }));

  const quizzes: ListeningQuiz[] = spec.quizzes.map((q, qIdx) => ({
    id: `q_${spec.id}_${qIdx + 1}`,
    question: q.question,
    options: q.options,
    correctIndex: q.correctIndex,
    explanation: q.explanation,
  }));

  return {
    id: spec.id,
    title: spec.title,
    level: spec.level ?? "Easy",
    duration,
    category: spec.category,
    accent: "en-US",
    tags: spec.tags,
    vocabularyList,
    vocabList: vocabularyList,
    vocabulary: vocabularyList,
    transcript,
    quizzes,
    quizList: quizzes,
  };
}

const ROADMAP_AUDIO_SPECS: RoadmapAudioLessonSpec[] = [
  // Unit 1 Stage 4 (Dictation): Greetings & Polite Communication
  {
    id: "listen_rm_u1_greetings",
    title: "Polite Morning Greetings in the Lobby",
    category: "Daily Life",
    tags: ["A1", "Greetings", "Polite", "Roadmap"],
    vocab: [
      { word: "greeting", ipa: "/ˈɡriː.tɪŋ/", pos: "n", vietnamese: "lời chào hỏi", example: "A warm greeting brightens everyone's morning." },
      { word: "pleasure", ipa: "/ˈpleʒ.ɚ/", pos: "n", vietnamese: "niềm vinh hạnh", example: "It is a pleasure to see you again, Ms. Lan." },
      { word: "polite", ipa: "/pəˈlaɪt/", pos: "adj", vietnamese: "lịch sự, lễ phép", example: "Polite visitors always smile and say hello first." },
      { word: "neighbor", ipa: "/ˈneɪ.bɚ/", pos: "n", vietnamese: "người hàng xóm", example: "My new neighbor greeted me warmly by the elevator." },
    ],
    sentences: [
      { speaker: "Minh", text: "Good morning, Ms. Hoa, how are you feeling today?", vietnamese: "Chào buổi sáng cô Hoa, hôm nay cô thấy trong người thế nào ạ?", ipa: "/ɡʊd ˈmɔːrnɪŋ, mɪz. Hoa, haʊ ɑːr juː ˈfiːlɪŋ təˈdeɪ?/" },
      { speaker: "Hoa", text: "Hello Minh, I am doing wonderfully, thank you for asking.", vietnamese: "Chào Minh, cô khỏe lắm, cảm ơn cháu đã hỏi thăm nhé.", ipa: "/həˈloʊ mɪn, aɪ ˌeɪ ˈem ˈduːɪŋ ˈwʌndərfəli, θæŋk juː fɔːr ˈæskɪŋ./" },
      { speaker: "Minh", text: "It is truly lovely to bump into you before work.", vietnamese: "Thật vui khi tình cờ gặp cô trước giờ đi làm ạ.", ipa: "/ɪt ɪz ˈtruːli ˈlʌvli tuː bʌmp ˈɪntu juː bɪˈfɔːr wɜːrk./" },
      { speaker: "Hoa", text: "Please say hello to your parents for me this evening.", vietnamese: "Tối nay nhớ gửi lời chào của cô tới bố mẹ cháu nhé.", ipa: "/pliːz seɪ həˈloʊ tuː jɔːr ˈperənts fɔːr miː ðɪs ˈiːvnɪŋ./" },
      { speaker: "Minh", text: "I certainly will, they always ask how you are doing.", vietnamese: "Chắc chắn rồi ạ, bố mẹ cháu vẫn luôn hỏi thăm cô đấy.", ipa: "/aɪ ˈsɜːrtənli wɪl, ðeɪ ˈɔːlˌweɪz æsk haʊ juː ɑːr ˈduːɪŋ./" },
      { speaker: "Hoa", text: "By the way, did you meet our new neighbor downstairs?", vietnamese: "Nhân tiện, cháu đã gặp người hàng xóm mới ở tầng dưới chưa?", ipa: "/baɪ ðə weɪ, dɪd juː miːt ˈaʊər nuː ˈneɪbər ˈdaʊnˈsterz?/" },
      { speaker: "Minh", text: "Yes, his name is David and he is very polite.", vietnamese: "Dạ rồi ạ, chú ấy tên là David và rất lịch sự ạ.", ipa: "/jes, hɪz neɪm ɪz ˈdeɪvɪd ənd hiː ɪz ˈveri pəˈlaɪt./" },
      { speaker: "Hoa", text: "Welcome him warmly whenever you cross paths in the hall.", vietnamese: "Hãy chào đón chú ấy thật nồng hậu mỗi khi gặp ngoài hành lang nhé.", ipa: "/ˈwelkəm hɪm ˈwɔːrmli weˈnevər juː krɔːs pæðz ɪn ðə hɔːl./" },
      { speaker: "Minh", text: "Of course, I must catch my early bus right now.", vietnamese: "Dạ vâng, giờ cháu phải chạy cho kịp chuyến xe buýt sớm đây ạ.", ipa: "/ʌv kɔːrs, aɪ mʌst kætʃ maɪ ˈɜːrli bʌs raɪt naʊ./" },
      { speaker: "Hoa", text: "Have a wonderful workday and see you around dinner time.", vietnamese: "Chúc cháu một ngày làm việc tốt lành và hẹn gặp tầm bữa tối nhé.", ipa: "/hæv ə ˈwʌndərfəl ˈwɜːrkˌdeɪ ənd siː juː ərˈaʊnd ˈdɪnər taɪm./" },
    ],
    quizzes: [
      {
        question: "How is Ms. Hoa feeling this morning?",
        options: ["She is feeling tired from travel", "She is doing wonderfully", "She has a mild headache", "She feels nervous about dinner"],
        correctIndex: 1,
        explanation: "Ms. Hoa replies warmly: 'I am doing wonderfully, thank you for asking.'",
      },
      {
        question: "Who is the new polite neighbor downstairs?",
        options: ["David", "Thomas", "Peter", "Kevin"],
        correctIndex: 0,
        explanation: "Minh says: 'Yes, his name is David and he is very polite.'",
      },
      {
        question: "Why does Minh need to leave the conversation?",
        options: ["He has to feed his cat", "His manager called him", "He needs to catch his early bus", "He forgot his apartment key"],
        correctIndex: 2,
        explanation: "Minh says: 'I must catch my early bus right now.'",
      },
    ],
  },

  // Unit 2 Stage 4 (Dictation): Introductions & Pronouns
  {
    id: "listen_rm_u2_intro",
    title: "Meeting a New Classmate on Campus",
    category: "Daily Life",
    tags: ["A1", "Introductions", "Campus", "Roadmap"],
    vocab: [
      { word: "classmate", ipa: "/ˈklæs.meɪt/", pos: "n", vietnamese: "bạn cùng lớp", example: "Anna is my friendly new English classmate." },
      { word: "hometown", ipa: "/ˈhoʊm.taʊn/", pos: "n", vietnamese: "quê hương", example: "Da Nang is my peaceful coastal hometown." },
      { word: "nationality", ipa: "/ˌnæʃ.əˈnæl.ə.t̬i/", pos: "n", vietnamese: "quốc tịch", example: "Her nationality is Canadian, though she lives in Hanoi." },
      { word: "major", ipa: "/ˈmeɪ.dʒɚ/", pos: "n", vietnamese: "chuyên ngành học", example: "My university major is international tourism." },
    ],
    sentences: [
      { speaker: "Nam", text: "Excuse me, is this empty seat next to you free?", vietnamese: "Xin lỗi, chiếc ghế trống bên cạnh bạn còn chỗ chứ?", ipa: "/ɪkˈskjuːs miː, ɪz ðɪs ˈempti siːt nekst tuː juː friː?/" },
      { speaker: "Clara", text: "Yes, please sit down, my name is Clara from Canada.", vietnamese: "Vâng, mời bạn ngồi nhé, mình tên là Clara đến từ Canada.", ipa: "/jes, pliːz sɪt daʊn, maɪ neɪm ɪz ˈklærə frʌm ˈkænədə./" },
      { speaker: "Nam", text: "Nice to meet you Clara, I am Nam from Hue.", vietnamese: "Rất vui được gặp bạn Clara, mình là Nam đến từ Huế.", ipa: "/naɪs tuː miːt juː ˈklærə, aɪ ˌeɪ ˈem næm frʌm hjuː./" },
      { speaker: "Clara", text: "How old are you Nam, and what is your major?", vietnamese: "Nam bao nhiêu tuổi rồi và chuyên ngành của bạn là gì?", ipa: "/haʊ oʊld ɑːr juː næm, ənd wʌt ɪz jɔːr ˈmeɪdʒər?/" },
      { speaker: "Nam", text: "I am nineteen years old and I study graphic design.", vietnamese: "Mình mười chín tuổi và mình theo học ngành thiết kế đồ họa.", ipa: "/aɪ ˌeɪ ˈem ˈnaɪnˈtiːn jɪrz oʊld ənd aɪ ˈstʌdi ˈɡræfɪk dɪˈzaɪn./" },
      { speaker: "Clara", text: "That sounds exciting, I am twenty and study modern languages.", vietnamese: "Nghe thú vị thật đấy, mình hai mươi tuổi và học ngôn ngữ hiện đại.", ipa: "/ðæt saʊndz ɪkˈsaɪtɪŋ, aɪ ˌeɪ ˈem ˈtwenti ənd ˈstʌdi ˈmɑːdərn ˈlæŋɡwədʒəz./" },
      { speaker: "Nam", text: "Is this your very first semester visiting our sunny city?", vietnamese: "Đây có phải học kỳ đầu tiên bạn tới thành phố đầy nắng này không?", ipa: "/ɪz ðɪs jɔːr ˈveri fɜːrst səˈmestər ˈvɪzɪtɪŋ ˈaʊər ˈsʌni ˈsɪti?/" },
      { speaker: "Clara", text: "Actually, my elder brother lives here, so I visited twice.", vietnamese: "Thực ra anh trai mình sống ở đây nên mình từng ghé hai lần rồi.", ipa: "/ˈækˌtʃuːəli, maɪ ˈeldər ˈbrʌðər lɪvz hiːr, soʊ aɪ ˈvɪzɪtɪd twaɪs./" },
      { speaker: "Nam", text: "Our English teacher Mr. Tuan just walked through the doorway.", vietnamese: "Thầy giáo tiếng Anh Tuấn của lớp mình vừa bước qua cửa rồi kìa.", ipa: "/ˈaʊər ˈɪŋɡlɪʃ ˈtiːtʃər ˈmɪstər. Tuan dʒʌst wɔːkt θruː ðə ˈdɔːrˌweɪ./" },
      { speaker: "Clara", text: "Let us open our notebooks and enjoy our first lesson together.", vietnamese: "Chúng ta hãy mở vở ra và cùng học thật vui buổi đầu tiên nhé.", ipa: "/let ʌs ˈoʊpən ˈaʊər ˈnoʊtˌbʊks ənd ˌenˈdʒɔɪ ˈaʊər fɜːrst ˈlesən təˈɡeðər./" },
    ],
    quizzes: [
      {
        question: "Where does Clara come from?",
        options: ["Australia", "England", "Canada", "Singapore"],
        correctIndex: 2,
        explanation: "Clara introduces herself: 'my name is Clara from Canada.'",
      },
      {
        question: "What subject is Nam studying?",
        options: ["Graphic design", "Civil engineering", "Computer science", "Modern languages"],
        correctIndex: 0,
        explanation: "Nam says: 'I am nineteen years old and I study graphic design.'",
      },
      {
        question: "Why has Clara visited the city twice before?",
        options: ["Her parents work downtown", "Her elder brother lives there", "She attended high school nearby", "She won an art prize"],
        correctIndex: 1,
        explanation: "Clara explains: 'Actually, my elder brother lives here, so I visited twice.'",
      },
    ],
  },

  // Unit 2 Stage 5 (Shadowing): Introductions
  {
    id: "shadow_rm_u2_intro",
    title: "Introducing Myself at an English Club",
    category: "Daily Life",
    tags: ["A1", "Shadowing", "Self Introduction", "Roadmap"],
    vocab: [
      { word: "introduce", ipa: "/ˌɪn.trəˈduːs/", pos: "v", vietnamese: "giới thiệu", example: "Let me introduce myself to the whole group." },
      { word: "member", ipa: "/ˈmem.bɚ/", pos: "n", vietnamese: "thành viên", example: "Everyone is a helpful member of our speaking club." },
      { word: "country", ipa: "/ˈkʌn.tri/", pos: "n", vietnamese: "đất nước", example: "Vietnam is a warm country with friendly people." },
      { word: "language", ipa: "/ˈlæŋ.ɡwɪdʒ/", pos: "n", vietnamese: "ngôn ngữ", example: "Practicing every day makes learning a language fun." },
    ],
    sentences: [
      { speaker: "Mai", text: "Good evening everyone, allow me to introduce myself to the club.", vietnamese: "Chào buổi tối mọi người, cho phép mình tự giới thiệu với câu lạc bộ.", ipa: "/ɡʊd ˈiːvnɪŋ ˈevriˌwʌn, əˈlaʊ miː tuː ˌɪntrəˈduːs ˌmaɪˈself tuː ðə klʌb./" },
      { speaker: "Mai", text: "My full name is Nguyen Ngoc Mai and friends call me Maya.", vietnamese: "Tên đầy đủ của mình là Nguyễn Ngọc Mai và bạn bè gọi mình là Maya.", ipa: "/maɪ fʊl neɪm ɪz nuˈjen Ngoc maɪ ənd frendz kɔːl miː ˈmaɪə./" },
      { speaker: "Mai", text: "I am twenty-one years old and was born in Hai Phong.", vietnamese: "Mình hai mươi mốt tuổi và được sinh ra tại Hải Phòng.", ipa: "/aɪ ˌeɪ ˈem ˈtwentiˌwɔːn jɪrz oʊld ənd wɑːz bɔːrn ɪn Hai Phong./" },
      { speaker: "Mai", text: "Right now I share a small bright apartment with two cousins.", vietnamese: "Hiện tại mình đang ở chung một căn hộ nhỏ sáng sủa với hai người em họ.", ipa: "/raɪt naʊ aɪ ʃer ə smɔːl braɪt əˈpɑːrtmənt wɪð tuː ˈkʌzənz./" },
      { speaker: "Mai", text: "My native tongue is Vietnamese and I speak basic Japanese too.", vietnamese: "Tiếng mẹ đẻ của mình là tiếng Việt và mình cũng nói được tiếng Nhật cơ bản.", ipa: "/maɪ ˈneɪtɪv tʌŋ ɪz viˌetnɑːˈmiːs ənd aɪ spiːk ˈbeɪsɪk ˌdʒæpəˈniːz tuː./" },
      { speaker: "Mai", text: "People say I am cheerful, curious, and always ready to help.", vietnamese: "Mọi người nhận xét mình vui vẻ, ham học hỏi và luôn sẵn sàng giúp đỡ.", ipa: "/ˈpiːpəl seɪ aɪ ˌeɪ ˈem ˈtʃɪrfəl, ˈkjʊriəs, ənd ˈɔːlˌweɪz ˈredi tuː help./" },
      { speaker: "Mai", text: "In my free evenings, I practice spoken English with online partners.", vietnamese: "Vào các buổi tối rảnh rỗi, mình luyện nói tiếng Anh cùng bạn học trực tuyến.", ipa: "/ɪn maɪ friː ˈiːvnɪŋz, aɪ ˈpræktəs ˈspoʊkən ˈɪŋɡlɪʃ wɪð ˈɔːnˌlaɪn ˈpɑːrtnərz./" },
      { speaker: "Mai", text: "My biggest personal goal is speaking English clearly without feeling shy.", vietnamese: "Mục tiêu lớn nhất của mình là nói tiếng Anh rõ ràng mà không còn ngại ngùng.", ipa: "/maɪ ˈbɪɡəst ˈpɜːrsɪnəl ɡoʊl ɪz ˈspiːkɪŋ ˈɪŋɡlɪʃ ˈklɪrli wɪˈθaʊt ˈfiːlɪŋ ʃaɪ./" },
      { speaker: "Mai", text: "Thank you kindly for welcoming me as your newest club member.", vietnamese: "Xin chân thành cảm ơn các bạn đã đón nhận mình làm thành viên mới nhất.", ipa: "/θæŋk juː ˈkaɪndli fɔːr ˈwelkəmɪŋ miː æz jɔːr ˈnuːəst klʌb ˈmembər./" },
      { speaker: "Mai", text: "I look forward to chatting with all of you after snacks.", vietnamese: "Mình rất mong được trò chuyện cùng tất cả mọi người sau giờ ăn nhẹ.", ipa: "/aɪ lʊk ˈfɔːrwərd tuː ˈtʃætɪŋ wɪð ɔːl ʌv juː ˈæftər snæks./" },
    ],
    quizzes: [
      {
        question: "What nickname do Mai's friends use for her?",
        options: ["Mia", "Maya", "Mina", "Mary"],
        correctIndex: 1,
        explanation: "Mai mentions: 'My full name is Nguyen Ngoc Mai and friends call me Maya.'",
      },
      {
        question: "Who does Mai share her apartment with right now?",
        options: ["Two cousins", "Her younger brother", "Three college classmates", "Her parents"],
        correctIndex: 0,
        explanation: "Mai says: 'Right now I share a small bright apartment with two cousins.'",
      },
      {
        question: "What is Mai's biggest personal goal for English?",
        options: ["Translating long novels", "Teaching history abroad", "Speaking clearly without feeling shy", "Passing a driving exam"],
        correctIndex: 2,
        explanation: "Mai explains: 'My biggest personal goal is speaking English clearly without feeling shy.'",
      },
    ],
  },

  // Unit 3 Stage 4 (Dictation): Numbers, Age & Time
  {
    id: "listen_rm_u3_numbers",
    title: "Checking Age, Class Numbers & Opening Hours",
    category: "Daily Life",
    tags: ["A1", "Numbers", "Time", "Roadmap"],
    vocab: [
      { word: "quarter", ipa: "/ˈkwɔːr.t̬ɚ/", pos: "n", vietnamese: "mười lăm phút (1/4 giờ)", example: "The morning class starts at a quarter past eight." },
      { word: "ordinal", ipa: "/ˈɔːr.dɪ.nəl/", pos: "adj", vietnamese: "thuộc số thứ tự", example: "Use ordinal numbers like first and third for building floors." },
      { word: "schedule", ipa: "/ˈskedʒ.uːl/", pos: "n", vietnamese: "thời gian biểu", example: "Check the library schedule before Friday afternoon." },
      { word: "extension", ipa: "/ɪkˈsten.ʃən/", pos: "n", vietnamese: "số máy nhánh", example: "Please dial room twenty-four on the third floor." },
    ],
    sentences: [
      { speaker: "Clerk", text: "Hello, welcome to Oak Community Center, how can I help you?", vietnamese: "Xin chào, chào mừng tới Trung tâm Cộng đồng Oak, tôi có thể giúp gì?", ipa: "/həˈloʊ, ˈwelkəm tuː oʊk kəˈmjuːnəti ˈsentər, haʊ kæn aɪ help juː?/" },
      { speaker: "Linh", text: "Hi, I want to join the beginner swimming class on weekends.", vietnamese: "Chào anh, em muốn đăng ký lớp bơi cơ bản vào cuối tuần ạ.", ipa: "/haɪ, aɪ wɑːnt tuː dʒɔɪn ðə bɪˈɡɪnər ˈswɪmɪŋ klæs ɑːn ˈwiːˌkendz./" },
      { speaker: "Clerk", text: "Sure, let me write down your age and mobile phone number.", vietnamese: "Được chứ, để anh ghi lại tuổi và số điện thoại di động của em.", ipa: "/ʃʊr, let miː raɪt daʊn jɔːr eɪdʒ ənd ˈmoʊbəl foʊn ˈnʌmbər./" },
      { speaker: "Linh", text: "I am seventeen years old and my number ends in eight-four-two.", vietnamese: "Em mười bảy tuổi và ba số cuối điện thoại là tám-bốn-hai ạ.", ipa: "/aɪ ˌeɪ ˈem ˈsevənˈtiːn jɪrz oʊld ənd maɪ ˈnʌmbər endz ɪn eɪt fɔːr tuː./" },
      { speaker: "Clerk", text: "Thanks, there are only sixteen students in the Saturday morning group.", vietnamese: "Cảm ơn em, nhóm sáng Thứ Bảy chỉ có mười sáu học viên thôi.", ipa: "/θæŋks, ðer ɑːr ˈoʊnli sɪkˈstiːn ˈstuːdənts ɪn ðə ˈsætərdi ˈmɔːrnɪŋ ɡruːp./" },
      { speaker: "Linh", text: "What time does the pool gate open on Saturday mornings?", vietnamese: "Sáng Thứ Bảy mấy giờ cổng hồ bơi bắt đầu mở cửa vậy anh?", ipa: "/wʌt taɪm dʌz ðə puːl ɡeɪt ˈoʊpən ɑːn ˈsætərdi ˈmɔːrnɪŋz?/" },
      { speaker: "Clerk", text: "Our swimming pool opens at half past six and closes at nine.", vietnamese: "Hồ bơi của trung tâm mở cửa lúc sáu giờ rưỡi và đóng lúc chín giờ tối.", ipa: "/ˈaʊər ˈswɪmɪŋ puːl ˈoʊpənz æt hæf pæst sɪks ənd ˈkloʊzɪz æt naɪn./" },
      { speaker: "Linh", text: "Where should I drop off my membership paper form today?", vietnamese: "Hôm nay em cần nộp phiếu đăng ký thành viên ở đâu ạ?", ipa: "/wer ʃʊd aɪ drɑːp ɔːf maɪ ˈmembərˌʃɪp ˈpeɪpər fɔːrm təˈdeɪ?/" },
      { speaker: "Clerk", text: "Walk up to the second floor and knock on room twelve.", vietnamese: "Em đi lên tầng hai và gõ cửa phòng số mười hai nhé.", ipa: "/wɔːk ʌp tuː ðə ˈsekənd flɔːr ənd nɑːk ɑːn ruːm twelv./" },
      { speaker: "Linh", text: "Thank you, I will see the coach at eight fifteen sharp.", vietnamese: "Em cảm ơn anh, em sẽ gặp huấn luyện viên lúc tám giờ mười lăm đúng ạ.", ipa: "/θæŋk juː, aɪ wɪl siː ðə koʊtʃ æt eɪt fɪfˈtiːn ʃɑːrp./" },
    ],
    quizzes: [
      {
        question: "How many students are in the Saturday morning swimming group?",
        options: ["Twelve students", "Fourteen students", "Sixteen students", "Seventeen students"],
        correctIndex: 2,
        explanation: "The clerk notes: 'there are only sixteen students in the Saturday morning group.'",
      },
      {
        question: "When does the swimming pool open on Saturdays?",
        options: ["At 6:30 AM", "At 7:15 AM", "At 8:00 AM", "At 9:00 AM"],
        correctIndex: 0,
        explanation: "The clerk states: 'Our swimming pool opens at half past six.'",
      },
      {
        question: "Which room on the second floor collects the form?",
        options: ["Room two", "Room twelve", "Room sixteen", "Room twenty-four"],
        correctIndex: 1,
        explanation: "The clerk instructs: 'Walk up to the second floor and knock on room twelve.'",
      },
    ],
  },

  // Unit 4 Stage 4 (Dictation): Colors & Shapes
  {
    id: "listen_rm_u4_colors",
    title: "Picking Picture Frames, Colors & Shapes",
    category: "Lifestyle",
    tags: ["A1", "Colors", "Shapes", "Roadmap"],
    vocab: [
      { word: "square", ipa: "/skwer/", pos: "n", vietnamese: "hình vuông", example: "We bought two square frames for our family photos." },
      { word: "rectangle", ipa: "/ˈrek.tæŋ.ɡəl/", pos: "n", vietnamese: "hình chữ nhật", example: "The wooden mirror has a wide rectangle shape." },
      { word: "bright", ipa: "/braɪt/", pos: "adj", vietnamese: "tươi sáng, rực rỡ", example: "Bright yellow cushions make the sofa look cheerful." },
      { word: "triangle", ipa: "/ˈtraɪ.æŋ.ɡəl/", pos: "n", vietnamese: "hình tam giác", example: "The colorful paper flags are shaped like little triangles." },
    ],
    sentences: [
      { speaker: "Tuan", text: "Look at these colorful picture frames on the craft store shelf.", vietnamese: "Hãy nhìn những khung ảnh đầy màu sắc trên kệ cửa hàng thủ công này xem.", ipa: "/lʊk æt ðiːz ˈkʌlərfəl ˈpɪktʃər freɪmz ɑːn ðə kræft stɔːr ʃelf./" },
      { speaker: "Vy", text: "I love the round white frame next to the navy blue square.", vietnamese: "Mình thích khung tròn màu trắng cạnh chiếc khung vuông xanh đậm kia kìa.", ipa: "/aɪ lʌv ðə raʊnd waɪt freɪm nekst tuː ðə ˈneɪvi bluː skwer./" },
      { speaker: "Tuan", text: "What about a bright yellow star frame for your sister's desk?", vietnamese: "Hay là chọn một khung hình ngôi sao vàng tươi cho bàn học em gái cậu?", ipa: "/wʌt əˈbaʊt ə braɪt ˈjeloʊ stɑːr freɪm fɔːr jɔːr ˈsɪstərz desk?/" },
      { speaker: "Vy", text: "She prefers soft green or pale pink over strong yellow colors.", vietnamese: "Con bé thích xanh lá nhạt hoặc hồng phấn hơn màu vàng chói.", ipa: "/ʃiː prəˈfɜːrz sɑːft ɡriːn ɔːr peɪl pɪŋk ˈoʊvər strɔːŋ ˈjeloʊ ˈkʌlərz./" },
      { speaker: "Tuan", text: "Look up high, that giant wooden triangle holds three travel postcards.", vietnamese: "Nhìn lên cao kìa, khung tam giác gỗ lớn kia kẹp được ba tấm bưu thiếp du lịch đấy.", ipa: "/lʊk ʌp haɪ, ðæt ˈdʒaɪənt ˈwʊdən ˈtraɪˌæŋɡəl hoʊldz θriː ˈtrævəl ˈpoʊstˌkɑːrdz./" },
      { speaker: "Vy", text: "Let us pick a thin silver rectangle for our class photo instead.", vietnamese: "Thay vào đó tụi mình chọn khung chữ nhật bạc mảnh cho ảnh lớp đi.", ipa: "/let ʌs pɪk ə θɪn ˈsɪlvər ˈrektæŋɡəl fɔːr ˈaʊər klæs ˈfoʊˌtoʊ ˌɪnˈsted./" },
      { speaker: "Tuan", text: "Should we also grab red and orange markers for the poster?", vietnamese: "Tụi mình có nên lấy thêm bút lông đỏ và cam để vẽ áp phích không?", ipa: "/ʃʊd wiː ˈɔːlsoʊ ɡræb red ənd ˈɔːrəndʒ ˈmɑːrkərz fɔːr ðə ˈpoʊstər?/" },
      { speaker: "Vy", text: "Good idea, dark purple ink will stand out cleanly against white paper.", vietnamese: "Ý hay đấy, mực tím đậm sẽ nổi bật rõ ràng trên nền giấy trắng.", ipa: "/ɡʊd aɪˈdiːə, dɑːrk ˈpɜːrpəl ɪŋk wɪl stænd aʊt ˈkliːnli əˈɡenst waɪt ˈpeɪpər./" },
      { speaker: "Tuan", text: "Let me carry the brown paper shopping bag to the checkout desk.", vietnamese: "Để mình xách chiếc túi giấy nâu tới quầy thanh toán nhé.", ipa: "/let miː ˈkæri ðə braʊn ˈpeɪpər ˈʃɑːpɪŋ bæɡ tuː ðə ˈtʃeˌkaʊt desk./" },
      { speaker: "Vy", text: "Every oval ribbon badge near the register looks cute as well.", vietnamese: "Mấy huy hiệu ruy băng hình bầu dục cạnh máy tính tiền cũng dễ thương ghê.", ipa: "/ˈevəri ˈoʊvəl ˈrɪbən bædʒ nɪr ðə ˈredʒɪstər lʊks kjuːt æz wel./" },
    ],
    quizzes: [
      {
        question: "What colors does Vy's sister prefer?",
        options: ["Black and silver", "Bright red and orange", "Soft green or pale pink", "Dark brown and gray"],
        correctIndex: 2,
        explanation: "Vy explains: 'She prefers soft green or pale pink over strong yellow colors.'",
      },
      {
        question: "Which frame do Tuan and Vy pick for their class photo?",
        options: ["A thin silver rectangle", "A giant wooden triangle", "A bright yellow star", "A heavy gold circle"],
        correctIndex: 0,
        explanation: "Vy suggests: 'Let us pick a thin silver rectangle for our class photo instead.'",
      },
      {
        question: "Which ink color will stand out against white paper?",
        options: ["Pale yellow", "Dark purple", "Light pink", "Cream white"],
        correctIndex: 1,
        explanation: "Vy points out: 'dark purple ink will stand out cleanly against white paper.'",
      },
    ],
  },

  // Unit 4 Stage 5 (Shadowing): Colors & Shapes
  {
    id: "shadow_rm_u4_colors",
    title: "Painting Geometric Shapes in Art Class",
    category: "Education",
    tags: ["A1", "Shadowing", "Colors", "Shapes", "Roadmap"],
    vocab: [
      { word: "circle", ipa: "/ˈsɜːr.kəl/", pos: "n", vietnamese: "hình tròn", example: "Draw a neat blue circle in the middle of the page." },
      { word: "pattern", ipa: "/ˈpæt̬.ɚn/", pos: "n", vietnamese: "hoa văn, họa tiết", example: "The quilt uses a repeating diamond pattern." },
      { word: "shade", ipa: "/ʃeɪd/", pos: "n", vietnamese: "sắc độ màu", example: "Mix white paint to get a lighter shade of blue." },
      { word: "border", ipa: "/ˈbɔːr.dɚ/", pos: "n", vietnamese: "đường viền", example: "Add a thin gold border around the poster." },
    ],
    sentences: [
      { speaker: "Coach", text: "Today in studio class we are mixing bright primary paint colors.", vietnamese: "Hôm nay trong lớp vẽ chúng ta sẽ pha các màu cơ bản tươi sáng.", ipa: "/təˈdeɪ ɪn ˈstuːdiˌoʊ klæs wiː ɑːr ˈmɪksɪŋ braɪt ˈpraɪˌmeri peɪnt ˈkʌlərz./" },
      { speaker: "Coach", text: "First, draw one large orange circle in the center of your canvas.", vietnamese: "Đầu tiên, hãy vẽ một hình tròn cam lớn ngay giữa khung toan của bạn.", ipa: "/fɜːrst, drɔː wʌn lɑːrdʒ ˈɔːrəndʒ ˈsɜːrkəl ɪn ðə ˈsentər ʌv jɔːr ˈkænvəs./" },
      { speaker: "Coach", text: "Around that sun shape, sketch four small green triangles pointing outward.", vietnamese: "Xung quanh hình mặt trời đó, phác bốn tam giác xanh lá nhỏ hướng ra ngoài.", ipa: "/ərˈaʊnd ðæt sʌn ʃeɪp, sketʃ fɔːr smɔːl ɡriːn ˈtraɪˌæŋɡəlz ˈpɔɪntɪŋ ˈaʊtwərd./" },
      { speaker: "Coach", text: "Combine blue and yellow slowly until you see a fresh leaf green.", vietnamese: "Trộn từ từ xanh dương với vàng cho tới khi thấy sắc xanh lá non tươi tắn.", ipa: "/ˈkɑːmbaɪn bluː ənd ˈjeloʊ ˈsloʊli ənˈtɪl juː siː ə freʃ liːf ɡriːn./" },
      { speaker: "Coach", text: "Use a flat brush to paint a tall gray rectangle below the horizon.", vietnamese: "Dùng cọ dẹt tô một hình chữ nhật xám cao phía dưới đường chân trời.", ipa: "/juːs ə flæt brʌʃ tuː peɪnt ə tɔːl ɡreɪ ˈrektæŋɡəl bɪˈloʊ ðə hərˈaɪzən./" },
      { speaker: "Coach", text: "Add tiny black dots and silver lines to create a lively pattern.", vietnamese: "Thêm các chấm đen nhỏ và đường kẻ bạc để tạo họa tiết sinh động.", ipa: "/æd ˈtaɪni blæk dɑːts ənd ˈsɪlvər laɪnz tuː kriˈeɪt ə ˈlaɪvli ˈpætərn./" },
      { speaker: "Coach", text: "Keep your dark red square neat along the bottom corner border.", vietnamese: "Giữ hình vuông đỏ sẫm gọn gàng dọc theo đường viền góc dưới nhé.", ipa: "/kiːp jɔːr dɑːrk red skwer niːt əˈlɔːŋ ðə ˈbɑːtəm ˈkɔːrnər ˈbɔːrdər./" },
      { speaker: "Coach", text: "Light purple shadows will give every oval stone a realistic curve.", vietnamese: "Đổ bóng tím nhạt sẽ giúp từng viên đá bầu dục trông cong chân thực hơn.", ipa: "/laɪt ˈpɜːrpəl ˈʃæˌdoʊz wɪl ɡɪv ˈevəri ˈoʊvəl stoʊn ə ˌriːəˈlɪstɪk kɜːrv./" },
      { speaker: "Coach", text: "Clean your narrow round brushes inside cool clear water right away.", vietnamese: "Rửa sạch ngay cọ đầu tròn mảnh của bạn trong nước mát trong nhé.", ipa: "/kliːn jɔːr ˈneroʊ raʊnd ˈbrʌʃɪz ˌɪnˈsaɪd kuːl klɪr ˈwɔːtər raɪt əˈweɪ./" },
      { speaker: "Coach", text: "Soon your colorful geometric collage will dry completely for exhibition.", vietnamese: "Chẳng mấy chốc bức tranh ghép hình học rực rỡ sẽ khô ráo để trưng bày.", ipa: "/suːn jɔːr ˈkʌlərfəl ˌdʒiːəˈmetrɪk kəˈlɑːʒ wɪl draɪ kəmˈpliːtli fɔːr ˌeksəˈbɪʃən./" },
    ],
    quizzes: [
      {
        question: "What shape should students draw in the center of the canvas first?",
        options: ["A tall gray rectangle", "A large orange circle", "A dark red square", "Four blue stars"],
        correctIndex: 1,
        explanation: "The teacher directs: 'First, draw one large orange circle in the center of your canvas.'",
      },
      {
        question: "Which two colors make a fresh leaf green?",
        options: ["Red and yellow", "Blue and yellow", "Purple and orange", "Black and white"],
        correctIndex: 1,
        explanation: "The teacher notes: 'Combine blue and yellow slowly until you see a fresh leaf green.'",
      },
      {
        question: "Where should students rinse their narrow round brushes?",
        options: ["Under warm soapy water", "In cool clear water", "With dry cloth towels", "Inside silver paint cups"],
        correctIndex: 1,
        explanation: "The teacher reminds everyone: 'Clean your narrow round brushes inside cool clear water right away.'",
      },
    ],
  },

  // Unit 5 Stage 4 (Dictation): Family & Friends
  {
    id: "listen_rm_u5_family",
    title: "Looking Through Old Family Albums",
    category: "Daily Life",
    tags: ["A1", "Family", "Relatives", "Roadmap"],
    vocab: [
      { word: "grandfather", ipa: "/ˈɡræn.fɑː.ðɚ/", pos: "n", vietnamese: "ông nội / ông ngoại", example: "My grandfather loves gardening behind the porch." },
      { word: "cousin", ipa: "/ˈkʌz.ən/", pos: "n", vietnamese: "anh/chị/em họ", example: "My cousin stays at our house every summer holiday." },
      { word: "niece", ipa: "/niːs/", pos: "n", vietnamese: "cháu gái (con anh/chị/em)", example: "My cheerful niece just learned to ride her bicycle." },
      { word: "relatives", ipa: "/ˈrel.ə.t̬ɪvz/", pos: "n", vietnamese: "họ hàng, người thân", example: "All our relatives gather together during Lunar New Year." },
    ],
    sentences: [
      { speaker: "An", text: "Come sit on the couch and browse my grandmother's photo album.", vietnamese: "Lại đây ngồi lên ghế sofa xem cuốn ảnh gia đình của bà tớ nè.", ipa: "/kʌm sɪt ɑːn ðə kaʊtʃ ənd braʊz maɪ ˈɡrændˌmʌðərz ˈfoʊˌtoʊ ˈælbəm./" },
      { speaker: "Ben", text: "Who is the smiling young man holding a guitar beside your mother?", vietnamese: "Anh chàng trẻ đang cười ôm đàn guitar cạnh mẹ cậu là ai thế?", ipa: "/huː ɪz ðə ˈsmaɪlɪŋ jʌŋ mæn ˈhoʊldɪŋ ə ɡɪˈtɑːr bɪˈsaɪd jɔːr ˈmʌðər?/" },
      { speaker: "An", text: "That is my uncle Hung when he studied music in Saigon.", vietnamese: "Đó là chú Hùng nhà tớ hồi chú ấy học nhạc ở Sài Gòn đấy.", ipa: "/ðæt ɪz maɪ ˈʌŋkəl hʌŋ wen hiː ˈstʌdid ˈmjuːzɪk ɪn ˌsaɪˈɡɑːn./" },
      { speaker: "Ben", text: "Your younger sister looks identical to your aunt in this picture.", vietnamese: "Em gái cậu trông giống hệt dì cậu trong tấm ảnh này luôn.", ipa: "/jɔːr ˈjʌŋɡər ˈsɪstər lʊks aɪˈdentɪkəl tuː jɔːr ænt ɪn ðɪs ˈpɪktʃər./" },
      { speaker: "An", text: "Everyone tells us my little daughter shares her curly hair too.", vietnamese: "Ai cũng bảo con gái nhỏ nhà tớ cũng giống mái tóc xoăn của bà.", ipa: "/ˈevriˌwʌn telz ʌs maɪ ˈlɪtəl ˈdɔːtər ʃerz hɜːr ˈkɜːrli her tuː./" },
      { speaker: "Ben", text: "How many siblings does your father actually have in his family?", vietnamese: "Thực ra bố cậu có tất cả bao nhiêu anh chị em ruột vậy?", ipa: "/haʊ ˈmeni ˈsɪblɪŋz dʌz jɔːr ˈfɑːðər ˈækˌtʃuːəli hæv ɪn hɪz ˈfæməli?/" },
      { speaker: "An", text: "My father has two elder brothers and one sweet younger sister.", vietnamese: "Bố tớ có hai người anh trai lớn và một cô em gái dễ thương.", ipa: "/maɪ ˈfɑːðər hæz tuː ˈeldər ˈbrʌðərz ənd wʌn swiːt ˈjʌŋɡər ˈsɪstər./" },
      { speaker: "Ben", text: "Do your cousins visit your grandparents every sunny summer holiday?", vietnamese: "Mấy anh chị em họ có về thăm ông bà mỗi dịp nghỉ hè nắng đẹp không?", ipa: "/duː jɔːr ˈkʌzənz ˈvɪzɪt jɔːr ˈɡrændˌperənts ˈevəri ˈsʌni ˈsʌmər ˈhɑːləˌdeɪ?/" },
      { speaker: "An", text: "Yes, we bake mooncakes and play board games with all our relatives.", vietnamese: "Có chứ, tụi tớ làm bánh trung thu và chơi cờ cùng hết thảy họ hàng.", ipa: "/jes, wiː beɪk ˈmuːnˌkeɪks ənd pleɪ bɔːrd ɡeɪmz wɪð ɔːl ˈaʊər ˈrelətɪvz./" },
      { speaker: "Ben", text: "You are so lucky to share such warm memories with your loved ones.", vietnamese: "Cậu thật may mắn khi có biết bao kỷ niệm ấm áp bên những người thương yêu.", ipa: "/juː ɑːr soʊ ˈlʌki tuː ʃer sʌtʃ wɔːrm ˈmeməriz wɪð jɔːr lʌvd wʌnz./" },
    ],
    quizzes: [
      {
        question: "Who is holding a guitar beside An's mother in the photo?",
        options: ["An's grandfather", "An's uncle Hung", "Ben's older cousin", "An's younger brother"],
        correctIndex: 1,
        explanation: "An explains: 'That is my uncle Hung when he studied music in Saigon.'",
      },
      {
        question: "How many brothers and sisters does An's father have?",
        options: ["Two brothers and one sister", "One brother and two sisters", "Three elder sisters", "He is an only child"],
        correctIndex: 0,
        explanation: "An answers: 'My father has two elder brothers and one sweet younger sister.'",
      },
      {
        question: "What do the relatives do together during summer visits?",
        options: ["Go mountain climbing alone", "Repair antique clocks", "Bake mooncakes and play board games", "Paint the backyard fence"],
        correctIndex: 2,
        explanation: "An mentions: 'we bake mooncakes and play board games with all our relatives.'",
      },
    ],
  },

  // Unit 6 Stage 4 (Dictation): Daily Routines
  {
    id: "listen_rm_u6_daily",
    title: "My Peaceful Weekday Morning Routine",
    category: "Daily Life",
    tags: ["A1", "Daily Routine", "Habits", "Roadmap"],
    vocab: [
      { word: "alarm", ipa: "/əˈlɑːrm/", pos: "n", vietnamese: "chuông báo thức", example: "My bedside alarm rings gently at six o'clock." },
      { word: "stretch", ipa: "/stretʃ/", pos: "v", vietnamese: "vươn vai, giãn cơ", example: "I stretch my arms for five minutes after waking up." },
      { word: "commute", ipa: "/kəˈmjuːt/", pos: "v", vietnamese: "đi lại (đi làm/đi học)", example: "She commutes to school by bicycle along the river." },
      { word: "tidy", ipa: "/ˈtaɪ.di/", pos: "v", vietnamese: "dọn dẹp gọn gàng", example: "We tidy our study desk before turning off the lamp." },
    ],
    sentences: [
      { speaker: "Huy", text: "Usually my bedside alarm rings softly at quarter to six each weekday.", vietnamese: "Thường thì đồng hồ báo thức đầu giường reo nhẹ lúc sáu giờ kém mười lăm ngày thường.", ipa: "/ˈjuːʒəwəli maɪ ˈbedˌsaɪd əˈlɑːrm rɪŋz ˈsɔːftli æt ˈkwɔːrtər tuː sɪks iːtʃ ˈwiːkˌdeɪ./" },
      { speaker: "Huy", text: "I open the curtains right away and drink a tall glass of water.", vietnamese: "Tôi kéo rèm ngay lập tức và uống một ly nước lọc đầy.", ipa: "/aɪ ˈoʊpən ðə ˈkɜːrtənz raɪt əˈweɪ ənd drɪŋk ə tɔːl ɡlæs ʌv ˈwɔːtər./" },
      { speaker: "Huy", text: "After brushing my teeth, I wash my face and comb my neat hair.", vietnamese: "Sau khi đánh răng xong, tôi rửa mặt và chải tóc gọn gàng.", ipa: "/ˈæftər ˈbrʌʃɪŋ maɪ tiːθ, aɪ wɑːʃ maɪ feɪs ənd koʊm maɪ niːt her./" },
      { speaker: "Huy", text: "Next, I jog around the quiet neighborhood park for twenty minutes.", vietnamese: "Tiếp theo, tôi chạy bộ quanh công viên khu phố yên tĩnh khoảng hai mươi phút.", ipa: "/nekst, aɪ dʒɑːɡ ərˈaʊnd ðə ˈkwaɪət ˈneɪbərˌhʊd pɑːrk fɔːr ˈtwenti ˈmɪnəts./" },
      { speaker: "Huy", text: "At seven sharp I cook scrambled eggs and toast whole-wheat bread.", vietnamese: "Đúng bảy giờ tôi chiên trứng bác và nướng bánh mì nguyên cám.", ipa: "/æt ˈsevən ʃɑːrp aɪ kʊk ˈskræmbəld eɡz ənd toʊst hoʊl wiːt bred./" },
      { speaker: "Huy", text: "My sister gets dressed while listening to cheerful morning news.", vietnamese: "Em gái tôi thay quần áo trong lúc nghe bản tin buổi sáng vui vẻ.", ipa: "/maɪ ˈsɪstər ɡets drest waɪl ˈlɪsənɪŋ tuː ˈtʃɪrfəl ˈmɔːrnɪŋ nuːz./" },
      { speaker: "Huy", text: "We leave the house at seven forty and catch our neighborhood shuttle.", vietnamese: "Hai anh em rời nhà lúc bảy giờ bốn mươi để bắt xe buýt tuyến khu phố.", ipa: "/wiː liːv ðə haʊs æt ˈsevən ˈfɔːrti ənd kætʃ ˈaʊər ˈneɪbərˌhʊd ˈʃʌtəl./" },
      { speaker: "Huy", text: "Around noon I eat homemade lunch and rest briefly at my desk.", vietnamese: "Tầm trưa tôi ăn cơm hộp mang theo và nghỉ ngơi chốc lát tại bàn.", ipa: "/ərˈaʊnd nuːn aɪ iːt ˈhoʊmˈmeɪd lʌntʃ ənd rest ˈbriːfli æt maɪ desk./" },
      { speaker: "Huy", text: "After dinner I always wash the dishes and review ten flashcards.", vietnamese: "Sau bữa tối tôi luôn rửa bát đĩa và ôn tập mười thẻ từ vựng.", ipa: "/ˈæftər ˈdɪnər aɪ ˈɔːlˌweɪz wɑːʃ ðə ˈdɪʃəz ənd ˌriːˈvjuː ten ˈflæʃˌkɑːrdz./" },
      { speaker: "Huy", text: "Finally, I read a paperback book and fall asleep before ten thirty.", vietnamese: "Cuối cùng tôi đọc vài trang sách giấy và đi ngủ trước mười giờ rưỡi.", ipa: "/ˈfaɪnəli, aɪ riːd ə ˈpeɪpərˌbæk bʊk ənd fɔːl əˈsliːp bɪˈfɔːr ten ˈθɜːrˌdiː./" },
    ],
    quizzes: [
      {
        question: "What does Huy do right after opening the curtains?",
        options: ["He checks his work emails", "He drinks a tall glass of water", "He feeds his pet parrot", "He waters the balcony plants"],
        correctIndex: 1,
        explanation: "Huy says: 'I open the curtains right away and drink a tall glass of water.'",
      },
      {
        question: "How long does Huy jog in the neighborhood park?",
        options: ["Ten minutes", "Fifteen minutes", "Twenty minutes", "Forty minutes"],
        correctIndex: 2,
        explanation: "Huy shares: 'I jog around the quiet neighborhood park for twenty minutes.'",
      },
      {
        question: "What study habit does Huy keep after dinner?",
        options: ["Writing long essays", "Reviewing ten flashcards", "Watching action movies", "Practicing guitar chords"],
        correctIndex: 1,
        explanation: "Huy states: 'After dinner I always wash the dishes and review ten flashcards.'",
      },
    ],
  },

  // Unit 6 Stage 5 (Shadowing): Daily Verbs
  {
    id: "shadow_rm_u6_daily",
    title: "Evening Chores & Relaxing Habits",
    category: "Lifestyle",
    tags: ["A1", "Shadowing", "Daily Habits", "Roadmap"],
    vocab: [
      { word: "laundry", ipa: "/ˈlɑːn.dri/", pos: "n", vietnamese: "quần áo giặt ủi", example: "We fold clean laundry together on Wednesday nights." },
      { word: "sweep", ipa: "/swiːp/", pos: "v", vietnamese: "quét dọn", example: "I sweep the kitchen floor right after cooking dinner." },
      { word: "journal", ipa: "/ˈdʒɜːr.nəl/", pos: "n", vietnamese: "nhật ký", example: "Writing in a gratitude journal helps me sleep well." },
      { word: "switch off", ipa: "/swɪtʃ ɒf/", pos: "v", vietnamese: "tắt (đèn/thiết bị)", example: "Switch off bright screens thirty minutes before bed." },
    ],
    sentences: [
      { speaker: "Thao", text: "Getting home around five thirty gives me plenty of peaceful evening time.", vietnamese: "Về đến nhà tầm năm giờ rưỡi giúp tôi có thật nhiều thời gian buổi tối thảnh thơi.", ipa: "/ˈɡetɪŋ hoʊm ərˈaʊnd faɪv ˈθɜːrˌdiː ɡɪvz miː ˈplenti ʌv ˈpiːsfəl ˈiːvnɪŋ taɪm./" },
      { speaker: "Thao", text: "First I take off my work shoes and put on comfortable cotton slippers.", vietnamese: "Đầu tiên tôi cởi giày đi làm và xỏ đôi dép bông êm ái.", ipa: "/fɜːrst aɪ teɪk ɔːf maɪ wɜːrk ʃuːz ənd pʊt ɑːn ˈkʌmfərtəbəl ˈkɑːtən ˈslɪpərz./" },
      { speaker: "Thao", text: "My husband waters our balcony herbs while I chop fresh salad greens.", vietnamese: "Chồng tôi tưới mấy chậu rau thơm ban công trong khi tôi thái rau xà lách tươi.", ipa: "/maɪ ˈhʌzbənd ˈwɔːtərz ˈaʊər ˈbælkəni ɜːrbz waɪl aɪ tʃɑːp freʃ ˈsæləd ɡriːnz./" },
      { speaker: "Thao", text: "After dinner we rinse every plate and wipe down the dining table.", vietnamese: "Ăn xong chúng tôi tráng sạch bát đĩa và lau gọn mặt bàn ăn.", ipa: "/ˈæftər ˈdɪnər wiː rɪns ˈevəri pleɪt ənd waɪp daʊn ðə ˈdaɪnɪŋ ˈteɪbəl./" },
      { speaker: "Thao", text: "On Tuesdays and Fridays we fold clean laundry in the living room.", vietnamese: "Vào tối Thứ Ba và Thứ Sáu chúng tôi gấp quần áo sạch ngoài phòng khách.", ipa: "/ɑːn ˈtuːzˌdeɪz ənd ˈfraɪdiz wiː foʊld kliːn ˈlɔːndri ɪn ðə ˈlɪvɪŋ ruːm./" },
      { speaker: "Thao", text: "Before eight o'clock I sweep the wooden hallway and take out trash.", vietnamese: "Trước tám giờ tối tôi quét dọn hành lang gỗ và mang túi rác ra ngoài.", ipa: "/bɪˈfɔːr eɪt əˈklɑːk aɪ swiːp ðə ˈwʊdən ˈhɔːlˌweɪ ənd teɪk aʊt træʃ./" },
      { speaker: "Thao", text: "Then I brew warm chamomile tea and call my parents for ten minutes.", vietnamese: "Sau đó tôi pha trà hoa cúc ấm và gọi hỏi thăm bố mẹ mười phút.", ipa: "/ðen aɪ bruː wɔːrm ˌkæməˈmaɪl tiː ənd kɔːl maɪ ˈperənts fɔːr ten ˈmɪnəts./" },
      { speaker: "Thao", text: "Before packing my backpack for tomorrow, I write down three priority tasks.", vietnamese: "Trước khi soạn balo cho ngày mai, tôi ghi chú ba đầu việc ưu tiên.", ipa: "/bɪˈfɔːr ˈpækɪŋ maɪ ˈbækˌpæk fɔːr təˈmɑːˌroʊ, aɪ raɪt daʊn θriː praɪˈɔːrəti tæsks./" },
      { speaker: "Thao", text: "I switch off phone alerts early so my tired eyes can truly rest.", vietnamese: "Tôi tắt thông báo điện thoại sớm để đôi mắt mỏi mệt được thực sự nghỉ ngơi.", ipa: "/aɪ swɪtʃ ɔːf foʊn əˈlɜːrts ˈɜːrli soʊ maɪ ˈtaɪərd aɪz kæn ˈtruːli rest./" },
      { speaker: "Thao", text: "Keeping calm evening habits makes every single morning start much smoother.", vietnamese: "Duy trì thói quen buổi tối thư thái giúp mỗi sáng thức dậy nhẹ nhàng hơn hẳn.", ipa: "/ˈkiːpɪŋ kɑːm ˈiːvnɪŋ ˈhæbəts meɪks ˈevəri ˈsɪŋɡəl ˈmɔːrnɪŋ stɑːrt mʌtʃ ˈsmuːðər./" },
    ],
    quizzes: [
      {
        question: "What does Thao's husband do when they prepare dinner?",
        options: ["He sweeps the hallway", "He waters the balcony herbs", "He folds the clean laundry", "He walks the family dog"],
        correctIndex: 1,
        explanation: "Thao mentions: 'My husband waters our balcony herbs while I chop fresh salad greens.'",
      },
      {
        question: "Which days do they fold the clean laundry?",
        options: ["Mondays and Thursdays", "Wednesdays and Saturdays", "Tuesdays and Fridays", "Every single afternoon"],
        correctIndex: 2,
        explanation: "Thao notes: 'On Tuesdays and Fridays we fold clean laundry in the living room.'",
      },
      {
        question: "Why does Thao switch off her phone alerts early?",
        options: ["Her phone battery is broken", "So her eyes can truly rest", "Because her Wi-Fi stops at nine", "To save mobile data charges"],
        correctIndex: 1,
        explanation: "Thao states: 'I switch off phone alerts early so my tired eyes can truly rest.'",
      },
    ],
  },

  // Unit 7 Stage 4 (Dictation): Home & Furniture
  {
    id: "listen_rm_u7_home",
    title: "Touring a Friend's Bright New Apartment",
    category: "Daily Life",
    tags: ["A1", "Home", "Furniture", "Roadmap"],
    vocab: [
      { word: "bookshelf", ipa: "/ˈbʊk.ʃelf/", pos: "n", vietnamese: "kệ sách", example: "There is a tall oak bookshelf next to the sofa." },
      { word: "refrigerator", ipa: "/rɪˈfrɪdʒ.ə.reɪ.t̬ɚ/", pos: "n", vietnamese: "tủ lạnh", example: "Cold juice bottles are inside the silver refrigerator." },
      { word: "curtain", ipa: "/ˈkɜːr.tən/", pos: "n", vietnamese: "rèm cửa", example: "Sunlight pours through the thin linen curtains." },
      { word: "cushion", ipa: "/ˈkʊʃ.ən/", pos: "n", vietnamese: "gối tựa ghế", example: "Two navy cushions sit neatly on the armchair." },
    ],
    sentences: [
      { speaker: "Kien", text: "Welcome to my new two-bedroom flat, come step into the hallway.", vietnamese: "Chào mừng tới căn hộ hai phòng ngủ mới của mình, mời vào sảnh chính nhé.", ipa: "/ˈwelkəm tuː maɪ nuː tuː ˈbeˌdruːm flæt, kʌm step ˈɪntu ðə ˈhɔːlˌweɪ./" },
      { speaker: "Lan", text: "Wow Kien, the living room feels so bright with those big glass windows.", vietnamese: "Ồ Kiên ơi, phòng khách sáng sủa quá nhờ mấy khung cửa kính lớn này.", ipa: "/waʊ Kien, ðə ˈlɪvɪŋ ruːm fiːlz soʊ braɪt wɪð ðoʊz bɪɡ ɡlæs ˈwɪndoʊz./" },
      { speaker: "Kien", text: "Yes, there is a cozy gray sofa right under the framed landscape painting.", vietnamese: "Ừ, có một chiếc sofa xám êm ái đặt ngay dưới bức tranh phong cảnh đó.", ipa: "/jes, ðer ɪz ə ˈkoʊzi ɡreɪ ˈsoʊfə raɪt ˈʌndər ðə freɪmd ˈlændˌskeɪp ˈpeɪntɪŋ./" },
      { speaker: "Lan", text: "Where did you buy that tall wooden bookshelf beside your reading lamp?", vietnamese: "Cậu mua kệ sách gỗ cao cạnh đèn đọc sách kia ở đâu vậy?", ipa: "/wer dɪd juː baɪ ðæt tɔːl ˈwʊdən ˈbʊkˌʃelf bɪˈsaɪd jɔːr ˈriːdɪŋ læmp?/" },
      { speaker: "Kien", text: "I ordered it online and placed my favorite novels on the middle shelf.", vietnamese: "Mình đặt mua trực tuyến rồi xếp mấy cuốn tiểu thuyết yêu thích ở ngăn giữa.", ipa: "/aɪ ˈɔːrdərd ɪt ˈɔːnˌlaɪn ənd pleɪst maɪ ˈfeɪvərɪt ˈnɑːvəlz ɑːn ðə ˈmɪdəl ʃelf./" },
      { speaker: "Lan", text: "Is your modern kitchen behind that sliding frosted glass door?", vietnamese: "Căn bếp hiện đại nằm phía sau cánh cửa kính mờ dạng trượt kia đúng không?", ipa: "/ɪz jɔːr ˈmɑːdərn ˈkɪtʃən bɪˈhaɪnd ðæt ˈslaɪdɪŋ ˈfrɔːstəd ɡlæs dɔːr?/" },
      { speaker: "Kien", text: "Right, there are a silver microwave, an oven, and a quiet dishwasher inside.", vietnamese: "Chuẩn rồi, bên trong có lò vi sóng bạc, lò nướng và máy rửa bát chạy êm ru.", ipa: "/raɪt, ðer ɑːr ə ˈsɪlvər ˈmaɪkrəˌweɪv, æn ˈʌvən, ənd ə ˈkwaɪət ˈdɪʃˌwɑːʃər ˌɪnˈsaɪd./" },
      { speaker: "Lan", text: "I notice a fluffy white rug underneath your square wooden dining table.", vietnamese: "Mình thấy có tấm thảm trắng bông xù dưới chân bàn ăn gỗ hình vuông nữa.", ipa: "/aɪ ˈnoʊtəs ə ˈflʌfi waɪt rʌɡ ˌʌndərˈniːθ jɔːr skwer ˈwʊdən ˈdaɪnɪŋ ˈteɪbəl./" },
      { speaker: "Kien", text: "Feel right at home while I pour cold lemonade from the refrigerator.", vietnamese: "Cứ tự nhiên như ở nhà nhé để mình rót nước chanh mát từ tủ lạnh ra.", ipa: "/fiːl raɪt æt hoʊm waɪl aɪ pɔːr koʊld ˈleməˈneɪd frʌm ðə rəˈfrɪdʒərˌeɪtər./" },
      { speaker: "Lan", text: "Thank you, your balcony plants add such peaceful greenery outside.", vietnamese: "Cảm ơn cậu, hàng cây xanh ngoài ban công trông thật thư thái dễ chịu.", ipa: "/θæŋk juː, jɔːr ˈbælkəni plænts æd sʌtʃ ˈpiːsfəl ˈɡriːnəri ˈaʊtˈsaɪd./" },
    ],
    quizzes: [
      {
        question: "What hangs directly above the cozy gray sofa?",
        options: ["A round wall clock", "A framed landscape painting", "Two vintage mirrors", "A wooden calendar board"],
        correctIndex: 1,
        explanation: "Kien mentions: 'there is a cozy gray sofa right under the framed landscape painting.'",
      },
      {
        question: "Where does Kien keep his favorite novels?",
        options: ["On the dining table", "Inside the hallway closet", "On the middle shelf of the bookshelf", "Under the bedroom window"],
        correctIndex: 2,
        explanation: "Kien notes: 'placed my favorite novels on the middle shelf.'",
      },
      {
        question: "Which appliances are inside Kien's kitchen?",
        options: ["Microwave, oven, and dishwasher", "Toaster, blender, and rice cooker", "Coffee grinder and washing machine", "Deep freezer and air fryer"],
        correctIndex: 0,
        explanation: "Kien lists: 'a silver microwave, an oven, and a quiet dishwasher inside.'",
      },
    ],
  },

  // Unit 10 Stage 4 (Dictation): Emotions & Personality
  {
    id: "listen_rm_u10_emotions",
    title: "Cheering Up a Nervous Friend Before Stage Time",
    category: "Lifestyle",
    tags: ["A1+", "Emotions", "Feelings", "Roadmap"],
    vocab: [
      { word: "nervous", ipa: "/ˈnɜːr.vəs/", pos: "adj", vietnamese: "hồi hộp, lo lắng", example: "She felt slightly nervous before stepping on stage." },
      { word: "confident", ipa: "/ˈkɑːn.fə.dənt/", pos: "adj", vietnamese: "tự tin", example: "Practicing with friends helps me sound confident." },
      { word: "proud", ipa: "/praʊd/", pos: "adj", vietnamese: "tự hào", example: "Her family felt very proud after watching her speech." },
      { word: "grateful", ipa: "/ˈɡreɪt.fəl/", pos: "adj", vietnamese: "biết ơn", example: "I am deeply grateful for your warm encouragement." },
    ],
    sentences: [
      { speaker: "Vy", text: "Why are you pacing back and forth behind the auditorium curtain, Huy?", vietnamese: "Sao cậu cứ đi đi lại lại sau cánh gà hội trường thế Huy?", ipa: "/waɪ ɑːr juː ˈpeɪsɪŋ bæk ənd fɔːrθ bɪˈhaɪnd ði ˌɔːdəˈtɔːriəm ˈkɜːrtən, Huy?/" },
      { speaker: "Huy", text: "Honestly Vy, my hands feel cold and I am super nervous about speaking.", vietnamese: "Thật lòng đấy Vy, tay tớ lạnh toát và tớ hồi hộp phát run trước giờ phát biểu.", ipa: "/ˈɑːnəstli vaɪ, maɪ hændz fiːl koʊld ənd aɪ ˌeɪ ˈem ˈsuːpər ˈnɜːrvəs əˈbaʊt ˈspiːkɪŋ./" },
      { speaker: "Vy", text: "Take three deep breaths and remind yourself how hard you practiced.", vietnamese: "Hãy hít sâu ba hơi và nhớ lại cậu đã luyện tập chăm chỉ thế nào đi.", ipa: "/teɪk θriː diːp breθs ənd riˈmaɪnd jərˈself haʊ hɑːrd juː ˈpræktəst./" },
      { speaker: "Huy", text: "Yesterday I felt excited, yet seeing this huge crowd makes me worried.", vietnamese: "Hôm qua tớ thấy hào hứng lắm mà giờ nhìn khán phòng đông người lại lo lắng.", ipa: "/ˈjestərˌdeɪ aɪ felt ɪkˈsaɪtəd, jet ˈsiːɪŋ ðɪs hjuːdʒ kraʊd meɪks miː ˈwɜːrid./" },
      { speaker: "Vy", text: "You are a patient and funny speaker, everyone will enjoy your story.", vietnamese: "Cậu là người nói chuyện điềm đạm lại hài hước, ai cũng sẽ thích câu chuyện của cậu.", ipa: "/juː ɑːr ə ˈpeɪʃənt ənd ˈfʌni ˈspiːkər, ˈevriˌwʌn wɪl ˌenˈdʒɔɪ jɔːr ˈstɔːri./" },
      { speaker: "Huy", text: "That kind remark already helps me feel calmer and much braver.", vietnamese: "Lời động viên dễ thương đó giúp tớ thấy bình tĩnh và can đảm hơn hẳn rồi.", ipa: "/ðæt kaɪnd rɪˈmɑːrk ɔːlˈredi helps miː fiːl ˈkɑːmər ənd mʌtʃ ˈbreɪvər./" },
      { speaker: "Vy", text: "Remember our coach felt thrilled and impressed during your dress rehearsal.", vietnamese: "Nhớ xem cô giáo hướng dẫn đã hào hứng và ấn tượng thế nào buổi tổng duyệt chứ.", ipa: "/rɪˈmembər ˈaʊər koʊtʃ felt θrɪld ənd ˌɪmˈprest ˈdʊrɪŋ jɔːr dres rɪˈhɜːrsəl./" },
      { speaker: "Huy", text: "Hearing the audience clap gently makes my heart feel hopeful again.", vietnamese: "Nghe tiếng vỗ tay nhẹ của khán giả làm lòng tớ thấy đầy hy vọng trở lại.", ipa: "/ˈhiːrɪŋ ði ˈɑːdiəns klæp ˈdʒentli meɪks maɪ hɑːrt fiːl ˈhoʊpfəl əˈɡen./" },
      { speaker: "Vy", text: "Go shine out there, I will smile proudly from the front row.", vietnamese: "Lên tỏa sáng đi nào, tớ sẽ mỉm cười tự hào ngay hàng ghế đầu cổ vũ.", ipa: "/ɡoʊ ʃaɪn aʊt ðer, aɪ wɪl smaɪl ˈpraʊdli frʌm ðə frʌnt roʊ./" },
      { speaker: "Huy", text: "Thank you for always being so generous and supportive when it matters.", vietnamese: "Cảm ơn cậu vì luôn hào phóng và hết lòng ủng hộ tớ vào lúc quan trọng.", ipa: "/θæŋk juː fɔːr ˈɔːlˌweɪz ˈbiːɪŋ soʊ ˈdʒenərəs ənd səˈpɔːrtɪv wen ɪt ˈmætərz./" },
    ],
    quizzes: [
      {
        question: "Why is Huy feeling nervous behind the curtain?",
        options: ["He lost his microphone batteries", "He sees a huge crowd before speaking", "He forgot to bring his shoes", "His friend arrived thirty minutes late"],
        correctIndex: 1,
        explanation: "Huy shares: 'seeing this huge crowd makes me worried.'",
      },
      {
        question: "How did their coach react during Huy's dress rehearsal?",
        options: ["Bored and sleepy", "Angry about the timing", "Thrilled and impressed", "Confused by the slides"],
        correctIndex: 2,
        explanation: "Vy reminds him: 'our coach felt thrilled and impressed during your dress rehearsal.'",
      },
      {
        question: "Where will Vy sit during Huy's talk?",
        options: ["In the front row", "Up on the balcony", "Outside in the lobby", "Next to the sound booth"],
        correctIndex: 0,
        explanation: "Vy promises: 'I will smile proudly from the front row.'",
      },
    ],
  },

  // Unit 10 Stage 5 (Shadowing): Emotions & Personality
  {
    id: "shadow_rm_u10_emotions",
    title: "Describing Cheerful Friends & Mood Shifts",
    category: "Lifestyle",
    tags: ["A1+", "Shadowing", "Emotions", "Personality", "Roadmap"],
    vocab: [
      { word: "cheerful", ipa: "/ˈtʃɪr.fəl/", pos: "adj", vietnamese: "vui tươi, rạng rỡ", example: "His cheerful laugh lifts everyone's tired mood." },
      { word: "relaxed", ipa: "/rɪˈlækst/", pos: "adj", vietnamese: "thư giãn, thoải mái", example: "Listening to soft acoustic music leaves me relaxed." },
      { word: "disappointed", ipa: "/ˌdɪs.əˈpɔɪn.t̬ɪd/", pos: "adj", vietnamese: "thất vọng", example: "He felt disappointed when the outdoor match rained out." },
      { word: "delighted", ipa: "/dɪˈlaɪ.t̬ɪd/", pos: "adj", vietnamese: "vui mừng khôn xiết", example: "We were delighted to see our cousin win the medal." },
    ],
    sentences: [
      { speaker: "Quynh", text: "Ever since passing my driving test yesterday, I feel over the moon.", vietnamese: "Từ lúc thi đỗ bằng lái hôm qua tới giờ, mình vui sướng lâng lâng như trên mây.", ipa: "/ˈevər sɪns ˈpæsɪŋ maɪ ˈdraɪvɪŋ test ˈjestərˌdeɪ, aɪ fiːl ˈoʊvər ðə muːn./" },
      { speaker: "Quynh", text: "Wait until you hear how surprised my grandfather looked on video call.", vietnamese: "Đợi nghe kể lúc ông nội nhìn thấy kết quả qua cuộc gọi video ngạc nhiên cỡ nào nè.", ipa: "/weɪt ənˈtɪl juː hiːr haʊ sərˈpraɪzd maɪ ˈɡrændˌfɑːðər lʊkt ɑːn ˈvɪdioʊ kɔːl./" },
      { speaker: "Quynh", text: "Last month I felt quite disappointed because I failed the parallel parking part.", vietnamese: "Tháng trước mình từng khá hụt hẫng vì trượt phần ghép xe song song.", ipa: "/læst mʌnθ aɪ felt kwaɪt ˌdɪsəˈpɔɪntɪd bɪˈkɔːz aɪ feɪld ðə ˈperəˌlel ˈpɑːrkɪŋ pɑːrt./" },
      { speaker: "Quynh", text: "Instead of staying upset, my patient cousin spent Sunday afternoons coaching me.", vietnamese: "Thay vì buồn rầu mãi, người anh họ kiên nhẫn đã dành các chiều Chủ Nhật kèm mình.", ipa: "/ˌɪnˈsted ʌv ˈsteɪɪŋ əpˈset, maɪ ˈpeɪʃənt ˈkʌzən spent ˈsʌnˌdeɪ ˌæftərˈnuːnz ˈkoʊtʃɪŋ miː./" },
      { speaker: "Quynh", text: "He never gets angry or impatient whenever learners make funny little mistakes.", vietnamese: "Anh ấy chẳng bao giờ cáu gắt hay mất bình tĩnh khi người mới mắc lỗi ngốc nghếch.", ipa: "/hiː ˈnevər ɡets ˈæŋɡri ɔːr ˌɪmˈpeɪʃənt weˈnevər ˈlɜːrnərz meɪk ˈfʌni ˈlɪtəl mɪˈsteɪks./" },
      { speaker: "Quynh", text: "Having a calm and optimistic teacher keeps stress far away from lessons.", vietnamese: "Có người hướng dẫn điềm tĩnh và lạc quan giúp buổi học không hề căng thẳng.", ipa: "/ˈhævɪŋ ə kɑːm ənd ˌɑːptəˈmɪstɪk ˈtiːtʃər kiːps stres fɑːr əˈweɪ frʌm ˈlesənz./" },
      { speaker: "Quynh", text: "Honestly, this rainy Tuesday left some classmates feeling slightly sleepy too.", vietnamese: "Thật ra sáng Thứ Ba mưa rả rích này cũng khiến vài bạn hơi buồn ngủ.", ipa: "/ˈɑːnəstli, ðɪs ˈreɪni ˈtuːzdi left sʌm ˈklæˌsmeɪts ˈfiːlɪŋ ˈslaɪtli ˈsliːpi tuː./" },
      { speaker: "Quynh", text: "A warm cup of cocoa quickly puts everyone back in high spirits.", vietnamese: "Một tách ca cao ấm nóng nhanh chóng giúp cả nhóm phấn chấn tinh thần ngay.", ipa: "/ə wɔːrm kʌp ʌv ˈkoʊkoʊ ˈkwɪkli pʊts ˈevriˌwʌn bæk ɪn haɪ ˈspɪrɪts./" },
      { speaker: "Quynh", text: "Kind friends truly turn stressful days into joyful and relaxed memories.", vietnamese: "Những người bạn tốt bụng luôn biến ngày áp lực thành kỷ niệm vui tươi nhẹ nhõm.", ipa: "/kaɪnd frendz ˈtruːli tɜːrn ˈstresfəl deɪz ˈɪntu ˈdʒɔɪfəl ənd rɪˈlækst ˈmeməriz./" },
      { speaker: "Quynh", text: "Let us stay curious, thankful, and gentle with ourselves every single week.", vietnamese: "Chúng ta hãy luôn tò mò, biết ơn và dịu dàng với chính mình mỗi tuần nhé.", ipa: "/let ʌs steɪ ˈkjʊriəs, ˈθæŋkfəl, ənd ˈdʒentəl wɪð aʊərˈselvz ˈevəri ˈsɪŋɡəl wiːk./" },
    ],
    quizzes: [
      {
        question: "Why does Quynh feel 'over the moon' right now?",
        options: ["She adopted a puppy", "She passed her driving test", "She won a poetry prize", "She moved to an island"],
        correctIndex: 1,
        explanation: "Quynh says: 'Ever since passing my driving test yesterday, I feel over the moon.'",
      },
      {
        question: "Who coached Quynh patiently on Sunday afternoons?",
        options: ["Her driving school owner", "Her elder neighbor", "Her patient cousin", "Her younger brother"],
        correctIndex: 2,
        explanation: "Quynh shares: 'my patient cousin spent Sunday afternoons coaching me.'",
      },
      {
        question: "What puts her sleepy classmates back in high spirits?",
        options: ["A warm cup of cocoa", "Running around the track", "Playing loud video games", "Opening every window"],
        correctIndex: 0,
        explanation: "Quynh explains: 'A warm cup of cocoa quickly puts everyone back in high spirits.'",
      },
    ],
  },

  // Unit 11 Stage 4 (Dictation): Time, Calendar & Seasons
  {
    id: "listen_rm_u11_time",
    title: "Scheduling Weekend Events Across Four Seasons",
    category: "Daily Life",
    tags: ["A1+", "Calendar", "Seasons", "Months", "Roadmap"],
    vocab: [
      { word: "autumn", ipa: "/ˈɔː.təm/", pos: "n", vietnamese: "mùa thu", example: "Golden leaves fall across parks every cool autumn." },
      { word: "February", ipa: "/ˈfeb.ruː.er.i/", pos: "n", vietnamese: "tháng Hai", example: "February is the shortest month on our yearly calendar." },
      { word: "appointment", ipa: "/əˈpɔɪnt.mənt/", pos: "n", vietnamese: "cuộc hẹn đã đặt", example: "Let us mark the dentist appointment on Friday morning." },
      { word: "midnight", ipa: "/ˈmɪd.naɪt/", pos: "n", vietnamese: "nửa đêm (12 giờ đêm)", example: "Fireworks lit up the harbor sky right at midnight." },
    ],
    sentences: [
      { speaker: "Minh", text: "Let us open the wall calendar and plan our volunteer club trips this year.", vietnamese: "Chúng ta mở lịch treo tường ra và lên lịch các chuyến đi tình nguyện năm nay đi.", ipa: "/let ʌs ˈoʊpən ðə wɔːl ˈkæləndər ənd plæn ˈaʊər ˌvɑːlənˈtɪr klʌb trɪps ðɪs jɪr./" },
      { speaker: "Hoa", text: "Our spring flower festival always falls on the third Sunday in March.", vietnamese: "Lễ hội hoa mùa xuân của trường mình luôn rơi vào Chủ Nhật thứ ba tháng Ba.", ipa: "/ˈaʊər sprɪŋ ˈflaʊər ˈfestəvəl ˈɔːlˌweɪz fɔːlz ɑːn ðə θɜːrd ˈsʌnˌdeɪ ɪn mɑːrtʃ./" },
      { speaker: "Minh", text: "Remember to avoid exams in May because teachers schedule finals on Fridays.", vietnamese: "Nhớ tránh lịch thi tháng Năm vì thầy cô hay xếp kiểm tra cuối kỳ vào Thứ Sáu.", ipa: "/rɪˈmembər tuː əˈvɔɪd ɪɡˈzæmz ɪn meɪ bɪˈkɔːz ˈtiːtʃərz ˈskedʒʊl ˈfaɪnəlz ɑːn ˈfraɪdiz./" },
      { speaker: "Hoa", text: "How about visiting the coastal village during hot sunny summer holidays?", vietnamese: "Hay là mình về thăm làng biển vào dịp nghỉ hè nắng ấm tháng Bảy nhé?", ipa: "/haʊ əˈbaʊt ˈvɪzɪtɪŋ ðə ˈkoʊstəl ˈvɪlədʒ ˈdʊrɪŋ hɑːt ˈsʌni ˈsʌmər ˈhɑːləˌdeɪz?/" },
      { speaker: "Minh", text: "Sounds ideal, I will book train tickets on Monday July fourteenth.", vietnamese: "Quá chuẩn luôn, mình sẽ đặt vé tàu vào Thứ Hai ngày mười bốn tháng Bảy.", ipa: "/saʊndz aɪˈdiːl, aɪ wɪl bʊk treɪn ˈtɪkəts ɑːn ˈmʌndi ˌdʒuːˈlaɪ ˈfɔːrˈtiːnθ./" },
      { speaker: "Hoa", text: "Autumn brings cool crisp evenings in September and colorful October foliage.", vietnamese: "Mùa thu mang tới những tối se lạnh tháng Chín và tán lá rực rỡ tháng Mười.", ipa: "/ˈɔːtəm brɪŋz kuːl krɪsp ˈiːvnɪŋz ɪn sepˈtembər ənd ˈkʌlərfəl ɑːkˈtoʊbər ˈfoʊlɪdʒ./" },
      { speaker: "Minh", text: "We can host our outdoor acoustic concert at seven o'clock on Halloween night.", vietnamese: "Tụi mình có thể tổ chức đêm nhạc mộc ngoài trời lúc bảy giờ tối lễ Halloween.", ipa: "/wiː kæn hoʊst ˈaʊər ˈaʊtˌdɔːr əˈkuːstɪk ˈkɑːnsərt æt ˈsevən əˈklɑːk ɑːn ˌhæləˈwiːn naɪt./" },
      { speaker: "Hoa", text: "Winter arrives quickly in December, so bring thick wool sweaters next quarter.", vietnamese: "Mùa đông ùa về nhanh vào tháng Mười Hai nên nhớ mang áo len dày quý tới nhé.", ipa: "/ˈwɪntər ərˈaɪvz ˈkwɪkli ɪn dɪˈsembər, soʊ brɪŋ θɪk wʊl ˈswetərz nekst ˈkwɔːrtər./" },
      { speaker: "Minh", text: "Does the botanical garden stay open until midnight on New Year's Eve?", vietnamese: "Vườn bách thảo có mở cửa tới tận nửa đêm giao thừa không nhỉ?", ipa: "/dʌz ðə bəˈtænɪkəl ˈɡɑːrdən steɪ ˈoʊpən ənˈtɪl ˈmɪdˌnaɪt ɑːn nuː jɪrz iːv?/" },
      { speaker: "Hoa", text: "Yes, every season brings fun holidays if we mark our dates early.", vietnamese: "Có đấy, mùa nào cũng đầy ắp ngày lễ vui nếu tụi mình ghi lịch trước sớm.", ipa: "/jes, ˈevəri ˈsiːzən brɪŋz fʌn ˈhɑːləˌdeɪz ɪf wiː mɑːrk ˈaʊər deɪts ˈɜːrli./" },
    ],
    quizzes: [
      {
        question: "When does the spring flower festival take place?",
        options: ["First Monday in January", "Third Sunday in March", "Second Friday in May", "Last Saturday in February"],
        correctIndex: 1,
        explanation: "Hoa confirms: 'Our spring flower festival always falls on the third Sunday in March.'",
      },
      {
        question: "Which summer date will Minh book train tickets?",
        options: ["Monday July 14th", "Thursday August 8th", "Saturday June 21st", "Friday May 19th"],
        correctIndex: 0,
        explanation: "Minh says: 'I will book train tickets on Monday July fourteenth.'",
      },
      {
        question: "At what time is the outdoor acoustic concert planned in October?",
        options: ["At 5:30 PM", "At 7:00 PM", "At 8:15 PM", "At midnight"],
        correctIndex: 1,
        explanation: "Minh plans: 'host our outdoor acoustic concert at seven o'clock on Halloween night.'",
      },
    ],
  },

  // Unit 12 Stage 5 (Shadowing): Animals & Nature
  {
    id: "shadow_rm_u12_animals",
    title: "Caring for Pets & Spotting Wildlife",
    category: "Nature",
    tags: ["A1+", "Shadowing", "Animals", "Pets", "Roadmap"],
    vocab: [
      { word: "puppy", ipa: "/ˈpʌp.i/", pos: "n", vietnamese: "chú chó con", example: "Our playful brown puppy chases yellow butterflies every morning." },
      { word: "feather", ipa: "/ˈfeð.ɚ/", pos: "n", vietnamese: "lông vũ", example: "Peacocks display bright emerald and blue tail feathers." },
      { word: "habitat", ipa: "/ˈhæb.ə.tæt/", pos: "n", vietnamese: "môi trường sống tự nhiên", example: "Wetlands provide an essential habitat for migrating ducks." },
      { word: "gentle", ipa: "/ˈdʒen.təl/", pos: "adj", vietnamese: "hiền lành, dịu dàng", example: "Elephants are surprisingly gentle giant animals in forests." },
    ],
    sentences: [
      { speaker: "Bao", text: "People call dogs man's best friend because they stay loyal through every season.", vietnamese: "Người ta gọi chó là người bạn thân nhất vì chúng luôn trung thành qua mọi mùa.", ipa: "/ˈpiːpəl kɔːl dɑːɡz mænz best frend bɪˈkɔːz ðeɪ steɪ ˈlɔɪəl θruː ˈevəri ˈsiːzən./" },
      { speaker: "Bao", text: "My family adopted a fluffy golden puppy from the neighborhood shelter.", vietnamese: "Gia đình mình đã nhận nuôi một chú cún vàng lông xù từ trạm cứu hộ khu phố.", ipa: "/maɪ ˈfæməli əˈdɑːptɪd ə ˈflʌfi ˈɡoʊldən ˈpʌpi frʌm ðə ˈneɪbərˌhʊd ˈʃeltər./" },
      { speaker: "Bao", text: "Unlike wild tigers that run fast across tall grass, puppies love soft naps.", vietnamese: "Khác với loài hổ hoang dã chạy nhanh qua đồng cỏ cao, cún con thích ngủ trưa êm ái.", ipa: "/ənˈlaɪk waɪld ˈtaɪɡərz ðæt rʌn fæst əˈkrɔːs tɔːl ɡræs, ˈpʌpiz lʌv sɑːft næps./" },
      { speaker: "Bao", text: "On Saturday mornings we visit the city wildlife park near the green lake.", vietnamese: "Các sáng Thứ Bảy tụi mình hay ghé công viên động vật hoang dã cạnh hồ xanh.", ipa: "/ɑːn ˈsætərdi ˈmɔːrnɪŋz wiː ˈvɪzɪt ðə ˈsɪti ˈwaɪldˌlaɪf pɑːrk nɪr ðə ɡriːn leɪk./" },
      { speaker: "Bao", text: "Tall giraffes easily reach tender leaves on the highest acacia tree branches.", vietnamese: "Hươu cao cổ cao lớn dễ dàng với tới lá non trên cành keo cao nhất.", ipa: "/tɔːl dʒərˈæfs ˈiːzəli riːtʃ ˈtendər liːvz ɑːn ðə ˈhaɪəst əˈkeɪʃə triː ˈbræntʃəz./" },
      { speaker: "Bao", text: "Graceful white swans glide quietly while bright parrots chatter overhead.", vietnamese: "Những chú thiên nga trắng duyên dáng lướt nhẹ còn đàn vẹt rực rỡ hót vang phía trên.", ipa: "/ˈɡreɪsfəl waɪt swɑːnz ɡlaɪd ˈkwaɪətli waɪl braɪt ˈperəts ˈtʃætər ˈoʊvərˈhed./" },
      { speaker: "Bao", text: "Dolphins are much smarter than most fish and leap playfully above ocean waves.", vietnamese: "Cá heo thông minh hơn hẳn đa số loài cá và nhảy múa tinh nghịch trên sóng biển.", ipa: "/ˈdɑːlfənz ɑːr mʌtʃ ˈsmɑːrtər ðæn moʊst fɪʃ ənd liːp ˈpleɪfəli əˈbʌv ˈoʊʃən weɪvz./" },
      { speaker: "Bao", text: "Protecting green forests saves endangered species before their habitats disappear.", vietnamese: "Bảo vệ rừng xanh giúp cứu các loài nguy cấp trước khi môi trường sống biến mất.", ipa: "/prəˈtektɪŋ ɡriːn ˈfɔːrəsts seɪvz enˈdeɪndʒərd ˈspiːʃiz bɪˈfɔːr ðer ˈhæbəˌtæts ˌdɪsəˈpɪr./" },
      { speaker: "Bao", text: "Remember to brush your pet's coat gently and keep fresh water inside its bowl.", vietnamese: "Nhớ chải lông thú cưng nhẹ nhàng và luôn giữ nước sạch đầy bát cho bé nhé.", ipa: "/rɪˈmembər tuː brʌʃ jɔːr pets koʊt ˈdʒentli ənd kiːp freʃ ˈwɔːtər ˌɪnˈsaɪd ɪts boʊl./" },
      { speaker: "Bao", text: "Respecting both household pets and wildlife brings harmony to our blue planet.", vietnamese: "Trân trọng cả thú cưng trong nhà lẫn muông thú hoang dã giúp hành tinh xanh hài hòa.", ipa: "/riˈspektɪŋ boʊθ ˈhaʊsˌhoʊld pets ənd ˈwaɪldˌlaɪf brɪŋz ˈhɑːrməni tuː ˈaʊər bluː ˈplænət./" },
    ],
    quizzes: [
      {
        question: "Where did Bao's family adopt their golden puppy?",
        options: ["From a mountain village", "From the neighborhood shelter", "From an overseas breeder", "From a city pet exhibition"],
        correctIndex: 1,
        explanation: "Bao shares: 'adopted a fluffy golden puppy from the neighborhood shelter.'",
      },
      {
        question: "Which birds chatter overhead at the wildlife park?",
        options: ["White swans", "Wild owls", "Bright parrots", "Small penguins"],
        correctIndex: 2,
        explanation: "Bao describes: 'Graceful white swans glide quietly while bright parrots chatter overhead.'",
      },
      {
        question: "What saves endangered species according to Bao?",
        options: ["Keeping lions indoors", "Protecting green forests", "Feeding swans white bread", "Building taller glass cages"],
        correctIndex: 1,
        explanation: "Bao states: 'Protecting green forests saves endangered species before their habitats disappear.'",
      },
    ],
  },

  // Unit 13 Stage 4 (Dictation): Body Parts & Physical Appearance
  {
    id: "listen_rm_u13_body",
    title: "Describing Your Cousin at the Train Exit",
    category: "Daily Life",
    tags: ["A2", "Appearance", "Body", "Roadmap"],
    vocab: [
      { word: "curly", ipa: "/ˈkɜːr.li/", pos: "adj", vietnamese: "xoăn (tóc)", example: "He has thick curly brown hair and bright eyes." },
      { word: "shoulder", ipa: "/ˈʃoʊl.dɚ/", pos: "n", vietnamese: "bờ vai", example: "She carried a leather backpack over one shoulder." },
      { word: "athletic", ipa: "/æθˈlet̬.ɪk/", pos: "adj", vietnamese: "khỏe khoắn, dáng thể thao", example: "Daily swimming keeps his shoulders broad and athletic." },
      { word: "freckles", ipa: "/ˈfrek.əlz/", pos: "n", vietnamese: "vết tàn nhang", example: "Cute freckles dotted across his nose and cheeks." },
    ],
    sentences: [
      { speaker: "Long", text: "Thank you for helping me spot my cousin Leo at the busy south gate.", vietnamese: "Cảm ơn cậu đã giúp tớ tìm cậu em họ Leo ở cổng nam đông đúc này.", ipa: "/θæŋk juː fɔːr ˈhelpɪŋ miː spɑːt maɪ ˈkʌzən ˈliːoʊ æt ðə ˈbɪzi saʊθ ɡeɪt./" },
      { speaker: "Hana", text: "No problem at all, tell me what Leo looks like from head to toe.", vietnamese: "Không có gì đâu, tả giúp tớ ngoại hình Leo từ đầu đến chân xem nào.", ipa: "/noʊ ˈprɑːbləm æt ɔːl, tel miː wʌt ˈliːoʊ lʊks laɪk frʌm hed tuː toʊ./" },
      { speaker: "Long", text: "He is quite tall with broad athletic shoulders from playing basketball.", vietnamese: "Cậu ấy khá cao với đôi vai rộng vạm vỡ nhờ chơi bóng rổ đấy.", ipa: "/hiː ɪz kwaɪt tɔːl wɪð brɔːd æθˈletɪk ˈʃoʊldərz frʌm ˈpleɪɪŋ ˈbæskətˌbɔːl./" },
      { speaker: "Hana", text: "Does he have short straight hair or thick curly hair under a cap?", vietnamese: "Cậu ấy để tóc ngắn thẳng hay tóc xoăn dày đội mũ lưỡi trai?", ipa: "/dʌz hiː hæv ʃɔːrt streɪt her ɔːr θɪk ˈkɜːrli her ˈʌndər ə kæp?/" },
      { speaker: "Long", text: "Leo has wavy dark hair, warm brown eyes, and a friendly round chin.", vietnamese: "Leo có mái tóc đen gợn sóng, đôi mắt nâu ấm áp và cằm tròn thân thiện.", ipa: "/ˈliːoʊ hæz ˈweɪvi dɑːrk her, wɔːrm braʊn aɪz, ənd ə ˈfrendli raʊnd tʃɪn./" },
      { speaker: "Hana", text: "Does he wear silver glasses or have a beard around his mouth?", vietnamese: "Cậu ấy có đeo kính gọng bạc hay để râu quanh miệng không?", ipa: "/dʌz hiː wer ˈsɪlvər ˈɡlæsəz ɔːr hæv ə bɪrd ərˈaʊnd hɪz maʊθ?/" },
      { speaker: "Long", text: "He wears round black glasses and keeps his cheeks clean-shaven.", vietnamese: "Cậu ấy đeo kính tròn gọng đen và luôn cạo râu nhẵn nhụi hai bên má.", ipa: "/hiː werz raʊnd blæk ˈɡlæsəz ənd kiːps hɪz tʃiːks kliːn ˈʃeɪvən./" },
      { speaker: "Hana", text: "Wait, I see a young man rubbing his tired neck beside the clock.", vietnamese: "Khoan đã, tớ thấy một thanh niên đang xoa cổ mỏi cạnh chiếc đồng hồ kìa.", ipa: "/weɪt, aɪ siː ə jʌŋ mæn ˈrʌbɪŋ hɪz ˈtaɪərd nek bɪˈsaɪd ðə klɑːk./" },
      { speaker: "Long", text: "Look at the small scar on his left elbow and his long fingers—that is Leo!", vietnamese: "Nhìn vết sẹo nhỏ ở khuỷu tay trái và ngón tay dài kia—chính là Leo rồi!", ipa: "/lʊk æt ðə smɔːl skɑːr ɑːn hɪz left ˈelˌboʊ ənd hɪz lɔːŋ ˈfɪŋɡərz ðæt ɪz ˈliːoʊ!/" },
      { speaker: "Hana", text: "Wave both hands high so he notices our cheerful smiles right away.", vietnamese: "Giơ cao cả hai tay vẫy đi để cậu ấy nhìn thấy nụ cười rạng rỡ của tụi mình ngay.", ipa: "/weɪv boʊθ hændz haɪ soʊ hiː ˈnoʊtəsəz ˈaʊər ˈtʃɪrfəl smaɪlz raɪt əˈweɪ./" },
    ],
    quizzes: [
      {
        question: "Why does Leo have broad athletic shoulders?",
        options: ["From lifting heavy suitcases", "From playing basketball", "From rowing boats every winter", "From climbing tall trees"],
        correctIndex: 1,
        explanation: "Long says: 'He is quite tall with broad athletic shoulders from playing basketball.'",
      },
      {
        question: "What type of glasses does Leo wear?",
        options: ["Square blue sunglasses", "Round black glasses", "Thin gold reading frames", "He never wears glasses"],
        correctIndex: 1,
        explanation: "Long describes: 'He wears round black glasses and keeps his cheeks clean-shaven.'",
      },
      {
        question: "Which detail confirms the young man is Leo?",
        options: ["A tattoo on his right wrist", "A small scar on his left elbow", "Bright red running shoes", "A green scarf around his forehead"],
        correctIndex: 1,
        explanation: "Long recognizes him: 'Look at the small scar on his left elbow and his long fingers—that is Leo!'",
      },
    ],
  },

  // Unit 14 Stage 4 (Dictation): Clothes & Accessories
  {
    id: "listen_rm_u14_clothes",
    title: "Choosing an Outfit in the Fitting Room",
    category: "Shopping",
    tags: ["A2", "Clothes", "Fashion", "Roadmap"],
    vocab: [
      { word: "fitting room", ipa: "/ˈfɪt̬.ɪŋ ruːm/", pos: "n", vietnamese: "phòng thử đồ", example: "You may take up to five garments into the fitting room." },
      { word: "jacket", ipa: "/ˈdʒæk.ɪt/", pos: "n", vietnamese: "áo khoác ngắn", example: "This lightweight denim jacket fits my shoulders nicely." },
      { word: "belt", ipa: "/belt/", pos: "n", vietnamese: "thắt lưng", example: "A brown leather belt matches those formal trousers." },
      { word: "sneakers", ipa: "/ˈsniː.kɚz/", pos: "n", vietnamese: "giày thể thao", example: "White canvas sneakers feel comfortable for city walking." },
    ],
    sentences: [
      { speaker: "Clerk", text: "Welcome to Urban Style, are you looking for formal shirts or casual clothes?", vietnamese: "Chào mừng tới Urban Style, bạn đang tìm áo sơ mi lịch sự hay đồ mặc thường ngày ạ?", ipa: "/ˈwelkəm tuː ˈɜːrbən staɪl, ɑːr juː ˈlʊkɪŋ fɔːr ˈfɔːrməl ʃɜːrts ɔːr ˈkæʒəwəl kloʊðz?/" },
      { speaker: "Khoa", text: "Hi, I need a neat cotton blazer and trousers for my cousin's wedding.", vietnamese: "Chào chị, em cần một chiếc áo blazer vải cotton gọn gàng và quần âu dự đám cưới họ hàng.", ipa: "/haɪ, aɪ niːd ə niːt ˈkɑːtən ˈbleɪzər ənd ˈtraʊzərz fɔːr maɪ ˈkʌzənz ˈwedɪŋ./" },
      { speaker: "Clerk", text: "This navy jacket feels soft and pairs cleanly with crisp white shirts.", vietnamese: "Chiếc áo khoác xanh navy này chất mềm và phối rất đẹp với sơ mi trắng tinh.", ipa: "/ðɪs ˈneɪvi ˈdʒækət fiːlz sɑːft ənd perz ˈkliːnli wɪð krɪsp waɪt ʃɜːrts./" },
      { speaker: "Khoa", text: "Do you carry size medium in dark gray trousers without cuffed hems?", vietnamese: "Cửa hàng có size M cho quần âu xám đậm dáng suông không xắn gấu không ạ?", ipa: "/duː juː ˈkæri saɪz ˈmiːdiəm ɪn dɑːrk ɡreɪ ˈtraʊzərz wɪˈθaʊt kʌft hemz?/" },
      { speaker: "Clerk", text: "Right over there, feel free to step inside fitting room number three.", vietnamese: "Ngay đằng kia ạ, mời em bước vào phòng thử đồ số ba nhé.", ipa: "/raɪt ˈoʊvər ðer, fiːl friː tuː step ˌɪnˈsaɪd ˈfɪtɪŋ ruːm ˈnʌmbər θriː./" },
      { speaker: "Khoa", text: "Hmm, the sleeves fit great, though the waist feels a tiny bit loose.", vietnamese: "Ừm, phần tay áo vừa in luôn, nhưng vòng eo quần hơi rộng một xíu.", ipa: "/hm, ðə sliːvz fɪt ɡreɪt, ðoʊ ðə weɪst fiːlz ə ˈtaɪni bɪt luːs./" },
      { speaker: "Clerk", text: "Try cinching this dark brown leather belt and wearing shiny dress shoes.", vietnamese: "Em thử thắt thêm chiếc dây nịt da nâu sẫm này và đi đôi giày tây bóng xem sao.", ipa: "/traɪ ˈsɪntʃɪŋ ðɪs dɑːrk braʊn ˈleðər belt ənd ˈwerɪŋ ˈʃaɪni dres ʃuːz./" },
      { speaker: "Khoa", text: "What a smart match, could I also grab two pairs of striped cotton socks?", vietnamese: "Phối ăn ý thật sự, cho em lấy thêm hai đôi tất cotton kẻ sọc nữa nhé.", ipa: "/wʌt ə smɑːrt mætʃ, kʊd aɪ ˈɔːlsoʊ ɡræb tuː perz ʌv straɪpt ˈkɑːtən sɑːks?/" },
      { speaker: "Clerk", text: "Sure, our woolen scarves and silver cufflinks are twenty percent off today.", vietnamese: "Dạ vâng, khăn len và khuy măng sét bạc hôm nay đang giảm giá hai mươi phần trăm đấy.", ipa: "/ʃʊr, ˈaʊər ˈwʊlən skɑːrvz ənd ˈsɪlvər ˈkʌflɪŋks ɑːr ˈtwenti pərˈsent ɔːf təˈdeɪ./" },
      { speaker: "Khoa", text: "Awesome, please wrap the jacket neatly inside a breathable garment bag.", vietnamese: "Tuyệt vời, chị gói giúp em chiếc áo khoác vào túi vải thoáng khí nhé.", ipa: "/ˈɑːsəm, pliːz ræp ðə ˈdʒækət ˈniːtli ˌɪnˈsaɪd ə ˈbriːðəbəl ˈɡɑːrmənt bæɡ./" },
    ],
    quizzes: [
      {
        question: "Why is Khoa shopping for a blazer and trousers?",
        options: ["For a weekend beach picnic", "For his cousin's wedding", "For a university sports race", "For his winter camping trip"],
        correctIndex: 1,
        explanation: "Khoa states: 'I need a neat cotton blazer and trousers for my cousin's wedding.'",
      },
      {
        question: "What adjustment does Khoa notice when trying on the outfit?",
        options: ["The sleeves are too short", "The collar feels tight", "The waist feels slightly loose", "The shoes pinch his toes"],
        correctIndex: 2,
        explanation: "Khoa comments: 'the sleeves fit great, though the waist feels a tiny bit loose.'",
      },
      {
        question: "Which accessories are 20% off today?",
        options: ["Woolen scarves and silver cufflinks", "Leather belts and sunglasses", "Cotton socks and denim caps", "Running sneakers and backpacks"],
        correctIndex: 0,
        explanation: "The clerk informs him: 'our woolen scarves and silver cufflinks are twenty percent off today.'",
      },
    ],
  },

  // Unit 14 Stage 5 (Shadowing): Clothes & Accessories
  {
    id: "shadow_rm_u14_clothes",
    title: "Packing Outfits for Mixed Forecast Travel",
    category: "Lifestyle",
    tags: ["A2", "Shadowing", "Clothes", "Packing", "Roadmap"],
    vocab: [
      { word: "raincoat", ipa: "/ˈreɪn.koʊt/", pos: "n", vietnamese: "áo mưa", example: "Pack a foldable raincoat whenever spring clouds gather." },
      { word: "sunglasses", ipa: "/ˈsʌnˌɡlæs.ɪz/", pos: "n", vietnamese: "kính râm", example: "Put sunglasses inside a hard case so the lenses stay safe." },
      { word: "sweater", ipa: "/ˈswet̬.ɚ/", pos: "n", vietnamese: "áo len chui đầu", example: "A cozy knit sweater keeps evening mountain breezes out." },
      { word: "necklace", ipa: "/ˈnek.ləs/", pos: "n", vietnamese: "vòng cổ, dây chuyền", example: "A simple pearl necklace finishes her evening dress." },
    ],
    sentences: [
      { speaker: "Linh", text: "Packing clothes for four changing climates inside one carry-on takes clever planning.", vietnamese: "Xếp quần áo cho bốn kiểu thời tiết vào một vali xách tay đòi hỏi tính toán khéo léo.", ipa: "/ˈpækɪŋ kloʊðz fɔːr fɔːr ˈtʃeɪndʒɪŋ ˈklaɪməts ˌɪnˈsaɪd wʌn ˈkæri ɑːn teɪks ˈklevər ˈplænɪŋ./" },
      { speaker: "Linh", text: "Always roll lightweight T-shirts tightly instead of folding bulky sweaters flat.", vietnamese: "Luôn cuộn chặt áo phông nhẹ thay vì gấp phẳng mấy chiếc áo len dày cộp.", ipa: "/ˈɔːlˌweɪz roʊl ˈlaɪˈtweɪt ˈtiːˌʃɜːrts ˈtaɪtli ˌɪnˈsted ʌv ˈfoʊldɪŋ ˈbʌlki ˈswetərz flæt./" },
      { speaker: "Linh", text: "Today I am wearing breathable linen trousers and my trusty white sneakers.", vietnamese: "Hôm nay mình mặc quần vải lanh thoáng mát cùng đôi giày thể thao trắng tin cậy.", ipa: "/təˈdeɪ aɪ ˌeɪ ˈem ˈwerɪŋ ˈbriːðəbəl ˈlɪnən ˈtraʊzərz ənd maɪ ˈtrʌsti waɪt ˈsniːkərz./" },
      { speaker: "Linh", text: "If afternoon rain showers arrive, this hooded yellow raincoat folds into a pocket.", vietnamese: "Nếu chiều có mưa rào bất chợt, chiếc áo mưa vàng có mũ này gấp gọn lọt túi luôn.", ipa: "/ɪf ˌæftərˈnuːn reɪn ˈʃaʊərz ərˈaɪv, ðɪs ˈhʊdɪd ˈjeloʊ ˈreɪnˌkoʊt foʊldz ˈɪntu ə ˈpɑːkət./" },
      { speaker: "Linh", text: "On sunny beach mornings, pair a wide straw hat with dark UV sunglasses.", vietnamese: "Vào sáng biển nắng gắt, hãy kết hợp mũ cói rộng vành với kính râm chống tia UV.", ipa: "/ɑːn ˈsʌni biːtʃ ˈmɔːrnɪŋz, per ə waɪd strɔː hæt wɪð dɑːrk ˈjuːˈviː ˈsʌnˌɡlæsɪz./" },
      { speaker: "Linh", text: "For nice restaurant dinners, one silk scarf transforms a simple black dress.", vietnamese: "Để đi ăn tối nhà hàng lịch sự, chỉ một chiếc khăn lụa làm bộ váy đen bừng sáng.", ipa: "/fɔːr naɪs ˈrestərˌɑːnt ˈdɪnərz, wʌn sɪlk skɑːrf trænˈsfɔːrmz ə ˈsɪmpəl blæk dres./" },
      { speaker: "Linh", text: "Keep delicate silver earrings and watches zipped inside a soft velvet pouch.", vietnamese: "Cất hoa tai bạc mỏng và đồng hồ kéo khóa gọn trong túi nhung mềm.", ipa: "/kiːp ˈdeləkət ˈsɪlvər ˈɪrɪŋz ənd ˈwɑːtʃəz zɪpt ˌɪnˈsaɪd ə sɑːft ˈvelvət paʊtʃ./" },
      { speaker: "Linh", text: "Bring comfortable wool socks because airplane cabins feel chilly after midnight.", vietnamese: "Mang theo tất len êm ái vì khoang máy bay thường khá lạnh sau nửa đêm.", ipa: "/brɪŋ ˈkʌmfərtəbəl wʊl sɑːks bɪˈkɔːz ˈerˌpleɪn ˈkæbənz fiːl ˈtʃɪli ˈæftər ˈmɪdˌnaɪt./" },
      { speaker: "Linh", text: "Matching neutral beige jackets with blue jeans creates five effortless outfits.", vietnamese: "Phối áo khoác màu be trung tính với quần jeans xanh tạo ngay năm bộ đồ chuẩn gu.", ipa: "/ˈmætʃɪŋ ˈnuːtrəl beɪʒ ˈdʒækɪts wɪð bluː dʒiːnz kriˈeɪts faɪv ˈefərtləs ˈaʊtˌfɪts./" },
      { speaker: "Linh", text: "When your clothes fit comfortably, every street stroll feels joyful and relaxed.", vietnamese: "Khi trang phục vừa vặn thoải mái, từng bước dạo phố đều trở nên thật vui vẻ thảnh thơi.", ipa: "/wen jɔːr kloʊðz fɪt ˈkʌmfərtəbli, ˈevəri striːt stroʊl fiːlz ˈdʒɔɪfəl ənd rɪˈlækst./" },
    ],
    quizzes: [
      {
        question: "How does Linh save luggage space when packing T-shirts?",
        options: ["She folds them inside large hats", "She rolls them tightly", "She mails them ahead", "She wears all three layers"],
        correctIndex: 1,
        explanation: "Linh advises: 'Always roll lightweight T-shirts tightly instead of folding bulky sweaters flat.'",
      },
      {
        question: "How does she protect her delicate silver earrings and watches?",
        options: ["Inside her sneakers", "In a zipped soft velvet pouch", "Wrapped around her raincoat", "Inside a clear water bottle"],
        correctIndex: 1,
        explanation: "Linh says: 'Keep delicate silver earrings and watches zipped inside a soft velvet pouch.'",
      },
      {
        question: "Why does she bring wool socks on flights?",
        options: ["For hiking snowy trails", "Because airplane cabins feel chilly after midnight", "To polish her leather shoes", "To wear inside swimming pools"],
        correctIndex: 1,
        explanation: "Linh notes: 'Bring comfortable wool socks because airplane cabins feel chilly after midnight.'",
      },
    ],
  },

  // Unit 16 Stage 4 (Dictation): Transportation & Commuting
  {
    id: "listen_rm_u16_transport",
    title: "Buying a Return Train Ticket & Subway Transfer",
    category: "Travel",
    tags: ["A2", "Transportation", "Train", "Subway", "Roadmap"],
    vocab: [
      { word: "platform", ipa: "/ˈplæt.fɔːrm/", pos: "n", vietnamese: "sân ga (đường tàu)", example: "The express train departs smoothly from platform four." },
      { word: "return ticket", ipa: "/rɪˈtɜːrn ˈtɪk.ɪt/", pos: "n", vietnamese: "vé khứ hồi", example: "Buying a return ticket costs less than two single fares." },
      { word: "subway", ipa: "/ˈsʌb.weɪ/", pos: "n", vietnamese: "tàu điện ngầm", example: "We rode the subway downtown to skip rush-hour traffic." },
      { word: "ferry", ipa: "/ˈfer.i/", pos: "n", vietnamese: "phà chở khách", example: "Tourists enjoy ocean breezes on the harbor ferry." },
    ],
    sentences: [
      { speaker: "Duc", text: "Excuse me, does the express bus stop outside the central railway station?", vietnamese: "Xin lỗi, xe buýt nhanh có dừng ngay trước cổng nhà ga trung tâm không ạ?", ipa: "/ɪkˈskjuːs miː, dʌz ði ɪkˈspres bʌs stɑːp ˈaʊtˈsaɪd ðə ˈsentrəl ˈreɪlˌweɪ ˈsteɪʃən?/" },
      { speaker: "Agent", text: "Yes sir, bus route twelve stops right across from the red ticket kiosk.", vietnamese: "Có ạ thưa anh, tuyến buýt số mười hai đỗ ngay đối diện quầy bán vé đỏ.", ipa: "/jes sɜːr, bʌs ruːt twelv stɑːps raɪt əˈkrɔːs frʌm ðə red ˈtɪkət ˈkiːˌɔːsk./" },
      { speaker: "Duc", text: "Great, I would like one return train ticket to Riverside Town, please.", vietnamese: "Tuyệt quá, cho tôi mua một vé tàu khứ hồi đi thị trấn Riverside nhé.", ipa: "/ɡreɪt, aɪ wʊd laɪk wʌn rɪˈtɜːrn treɪn ˈtɪkət tuː ˈrɪvərˌsaɪd taʊn, pliːz./" },
      { speaker: "Agent", text: "No problem, the next fast train leaves platform five in eighteen minutes.", vietnamese: "Vâng được ạ, chuyến tàu nhanh kế tiếp rời sân ga số năm sau mười tám phút nữa.", ipa: "/noʊ ˈprɑːbləm, ðə nekst fæst treɪn liːvz ˈplætˌfɔːrm faɪv ɪn eɪˈtiːn ˈmɪnəts./" },
      { speaker: "Duc", text: "Should I transfer onto the green subway line once I reach Central Plaza?", vietnamese: "Khi tới Quảng trường Trung tâm tôi có phải chuyển sang tuyến tàu điện ngầm xanh lá không?", ipa: "/ʃʊd aɪ trænˈsfɜːr ˈɑːntu ðə ɡriːn ˈsʌbˌweɪ laɪn wʌns aɪ riːtʃ ˈsentrəl ˈplɑːzə?/" },
      { speaker: "Agent", text: "Only if your hotel lies west, otherwise simply ride two more tram stops.", vietnamese: "Chỉ khi khách sạn anh ở phía tây thôi, còn không thì cứ đi thêm hai trạm xe điện.", ipa: "/ˈoʊnli ɪf jɔːr hoʊˈtel laɪz west, ˈʌðərˌwaɪz ˈsɪmpli raɪd tuː mɔːr træm stɑːps./" },
      { speaker: "Duc", text: "Oh good, biking along the river path sounds much faster during rush hour.", vietnamese: "Ồ may quá, đạp xe dọc đường ven sông có vẻ nhanh hơn hẳn giờ cao điểm.", ipa: "/oʊ ɡʊd, ˈbaɪkɪŋ əˈlɔːŋ ðə ˈrɪvər pæθ saʊndz mʌtʃ ˈfæstər ˈdʊrɪŋ rʌʃ ˈaʊər./" },
      { speaker: "Agent", text: "Indeed, rush-hour traffic congestion fills the main bridge until six thirty.", vietnamese: "Đúng vậy, kẹt xe giờ tan tầm kín đặc cây cầu chính tận sáu giờ rưỡi tối cơ.", ipa: "/ˌɪnˈdiːd, rʌʃ ˈaʊər ˈtræfɪk kənˈdʒestʃən fɪlz ðə meɪn brɪdʒ ənˈtɪl sɪks ˈθɜːrˌdiː./" },
      { speaker: "Duc", text: "Where can travelers rent public bicycles near the downtown ferry dock?", vietnamese: "Du khách có thể thuê xe đạp công cộng chỗ nào gần bến phà trung tâm vậy?", ipa: "/wer kæn ˈtrævələrz rent ˈpʌblɪk ˈbaɪsɪkəlz nɪr ðə ˈdaʊnˈtaʊn ˈferi dɑːk?/" },
      { speaker: "Agent", text: "Scan the blue station map beside exit B and ride safely with your helmet.", vietnamese: "Quét mã trên bản đồ ga xanh cạnh lối ra B và nhớ đội mũ bảo hiểm an toàn nhé.", ipa: "/skæn ðə bluː ˈsteɪʃən mæp bɪˈsaɪd ˈeɡzɪt biː ənd raɪd ˈseɪfli wɪð jɔːr ˈhelmət./" },
    ],
    quizzes: [
      {
        question: "Which type of train ticket does Duc purchase?",
        options: ["A monthly student pass", "A return ticket to Riverside Town", "A first-class sleeping berth", "Two one-way ferry passes"],
        correctIndex: 1,
        explanation: "Duc requests: 'I would like one return train ticket to Riverside Town, please.'",
      },
      {
        question: "From which platform does the next fast train depart?",
        options: ["Platform two", "Platform four", "Platform five", "Platform twelve"],
        correctIndex: 2,
        explanation: "The agent confirms: 'the next fast train leaves platform five in eighteen minutes.'",
      },
      {
        question: "How long does rush-hour traffic congestion last on the main bridge?",
        options: ["Until 5:15 PM", "Until 6:30 PM", "Until 8:00 PM", "Until midnight"],
        correctIndex: 1,
        explanation: "The agent explains: 'rush-hour traffic congestion fills the main bridge until six thirty.'",
      },
    ],
  },

  // Unit 16 Stage 5 (Shadowing): Transportation
  {
    id: "shadow_rm_u16_transport",
    title: "Commuting Safely by Metro, Bus & Taxi",
    category: "Travel",
    tags: ["A2", "Shadowing", "Transportation", "Commuting", "Roadmap"],
    vocab: [
      { word: "passenger", ipa: "/ˈpæs.ən.dʒɚ/", pos: "n", vietnamese: "hành khách", example: "Every passenger taps a smart card before entering." },
      { word: "intersection", ipa: "/ˌɪn.t̬ɚˈsek.ʃən/", pos: "n", vietnamese: "ngã tư giao lộ", example: "Wait for green pedestrian lights at every intersection." },
      { word: "fare", ipa: "/fer/", pos: "n", vietnamese: "tiền vé xe", example: "Exact coin fares drop into the box beside the driver." },
      { word: "motorbike", ipa: "/ˈmoʊ.t̬ɚ.baɪk/", pos: "n", vietnamese: "xe máy", example: "Morning streets buzz with scooters and electric motorbikes." },
    ],
    sentences: [
      { speaker: "Trang", text: "Every workday morning starts smoothly when we catch the seven o'clock city bus.", vietnamese: "Mỗi sáng đi làm đều suôn sẻ khi chúng ta bắt kịp chuyến xe buýt bảy giờ.", ipa: "/ˈevəri ˈwɜːrkˌdeɪ ˈmɔːrnɪŋ stɑːrts ˈsmuːðli wen wiː kætʃ ðə ˈsevən əˈklɑːk ˈsɪti bʌs./" },
      { speaker: "Trang", text: "Stand politely behind the yellow safety line while metro trains pull into stations.", vietnamese: "Đứng ngay ngắn phía sau vạch an toàn vàng khi tàu điện tiến vào ga nhé.", ipa: "/stænd pəˈlaɪtli bɪˈhaɪnd ðə ˈjeloʊ ˈseɪfti laɪn waɪl ˈmeˌtroʊ treɪnz pʊl ˈɪntu ˈsteɪʃənz./" },
      { speaker: "Trang", text: "Remember to offer priority orange seats to elderly travelers and pregnant mothers.", vietnamese: "Nhớ nhường ghế ưu tiên màu cam cho người cao tuổi và các bà mẹ mang bầu.", ipa: "/rɪˈmembər tuː ˈɔːfər praɪˈɔːrəti ˈɔːrəndʒ siːts tuː ˈeldərli ˈtrævələrz ənd ˈpreɡnənt ˈmʌðərz./" },
      { speaker: "Trang", text: "When pouring rain slows downtown traffic, taking the underground subway saves thirty minutes.", vietnamese: "Khi mưa lớn làm chậm xe cộ phố trung tâm, đi tàu điện ngầm tiết kiệm ba mươi phút.", ipa: "/wen ˈpɔːrɪŋ reɪn sloʊz ˈdaʊnˈtaʊn ˈtræfɪk, ˈteɪkɪŋ ði ˈʌndərɡraʊnd ˈsʌbˌweɪ seɪvz ˈθɜːrˌdiː ˈmɪnəts./" },
      { speaker: "Trang", text: "Before stepping into a licensed taxi, check the meter number and buckle your seatbelt.", vietnamese: "Trước khi ngồi lên xe taxi hợp pháp, hãy xem đồng hồ cước và thắt dây an toàn.", ipa: "/bɪˈfɔːr ˈstepɪŋ ˈɪntu ə ˈlaɪsənst ˈtæksi, tʃek ðə ˈmiːtər ˈnʌmbər ənd ˈbʌkəl jɔːr ˈsiːtˌbelt./" },
      { speaker: "Trang", text: "Travel by train feels peaceful because passengers enjoy wide green countryside views.", vietnamese: "Đi bằng tàu hỏa thật thư thái vì hành khách được ngắm đồng quê xanh bát ngát.", ipa: "/ˈtrævəl baɪ treɪn fiːlz ˈpiːsfəl bɪˈkɔːz ˈpæsəndʒərz ˌenˈdʒɔɪ waɪd ɡriːn ˈkʌntriˌsaɪd vjuːz./" },
      { speaker: "Trang", text: "If you ride an electric scooter to school, fasten your strap and watch intersections.", vietnamese: "Nếu bạn lái xe điện tới trường, hãy cài quai mũ chắc chắn và quan sát ngã tư.", ipa: "/ɪf juː raɪd æn ɪˈlektrɪk ˈskuːtər tuː skuːl, ˈfæsən jɔːr stræp ənd wɑːtʃ ˌɪntərˈsekʃənz./" },
      { speaker: "Trang", text: "Buying weekly smart cards eliminates waiting inside long coin-machine lines.", vietnamese: "Mua thẻ thông minh theo tuần giúp khỏi phải xếp hàng dài chờ máy đổi xu.", ipa: "/ˈbaɪɪŋ ˈwiːkli smɑːrt kɑːrdz ɪˈlɪməˌneɪts ˈweɪtɪŋ ˌɪnˈsaɪd lɔːŋ kɔɪn məˈʃiːn laɪnz./" },
      { speaker: "Trang", text: "Download the live transit tracker app to see exactly when shuttles arrive.", vietnamese: "Tải ứng dụng theo dõi tuyến trực tiếp để biết chính xác mấy giờ xe trung chuyển tới.", ipa: "/ˈdaʊnˌloʊd ðə laɪv ˈtrænzɪt ˈtrækər æp tuː siː ɪɡˈzæktli wen ˈʃʌtəlz ərˈaɪv./" },
      { speaker: "Trang", text: "Smart public commuting reduces city pollution and keeps daily schedules stress-free.", vietnamese: "Di chuyển bằng phương tiện công cộng thông minh giảm khói bụi và giúp ngày mới nhẹ nhàng.", ipa: "/smɑːrt ˈpʌblɪk kəˈmjuːtɪŋ rəˈduːsəz ˈsɪti pəˈluːʃən ənd kiːps ˈdeɪli ˈskedʒʊlz stres friː./" },
    ],
    quizzes: [
      {
        question: "Where should riders stand when metro trains arrive?",
        options: ["Close to the open tracks", "Behind the yellow safety line", "Right beside the escalators", "Near the parking ticket machine"],
        correctIndex: 1,
        explanation: "Trang advises: 'Stand politely behind the yellow safety line while metro trains pull into stations.'",
      },
      {
        question: "Why do passengers enjoy traveling by train?",
        options: ["Trains serve free hot pizza", "Passengers see wide green countryside views", "Every seat reclines into a bed", "Trains travel faster than airplanes"],
        correctIndex: 1,
        explanation: "Trang mentions: 'Travel by train feels peaceful because passengers enjoy wide green countryside views.'",
      },
      {
        question: "What saves riders from waiting at coin machines?",
        options: ["Arriving at midnight", "Asking strangers for cash", "Buying weekly smart cards", "Walking five miles instead"],
        correctIndex: 2,
        explanation: "Trang notes: 'Buying weekly smart cards eliminates waiting inside long coin-machine lines.'",
      },
    ],
  },

  // Unit 17 Stage 4 (Dictation): Weather & Nature
  {
    id: "listen_rm_u17_weather",
    title: "Checking Weekend Forecast Before Camping",
    category: "Nature",
    tags: ["A2", "Weather", "Climate", "Forecast", "Roadmap"],
    vocab: [
      { word: "forecast", ipa: "/ˈfɔːr.kæst/", pos: "n", vietnamese: "dự báo (thời tiết)", example: "Always check the mountain forecast before pitching tents." },
      { word: "breeze", ipa: "/briːz/", pos: "n", vietnamese: "làn gió nhẹ", example: "A cool ocean breeze dried our wet beach towels." },
      { word: "umbrella", ipa: "/ʌmˈbrel.ə/", pos: "n", vietnamese: "cái ô, cây dù", example: "Carry a sturdy black umbrella during stormy afternoons." },
      { word: "sunshine", ipa: "/ˈsʌn.ʃaɪn/", pos: "n", vietnamese: "ánh nắng mặt trời", example: "Warm spring sunshine woke the garden wildflowers early." },
    ],
    sentences: [
      { speaker: "Khang", text: "Did you watch this morning's television weather forecast for the valley?", vietnamese: "Cậu đã xem bản tin dự báo thời tiết sáng nay trên tivi cho khu vực thung lũng chưa?", ipa: "/dɪd juː wɑːtʃ ðɪs ˈmɔːrnɪŋz ˈteləˌvɪʒən ˈweðər ˈfɔːrˌkæst fɔːr ðə ˈvæli?/" },
      { speaker: "Nga", text: "Yes, today feels bright and breezy with blue skies until four o'clock.", vietnamese: "Rồi, hôm nay trời nắng đẹp và thoáng gió với bầu trời xanh ngắt tới tận bốn giờ chiều.", ipa: "/jes, təˈdeɪ fiːlz braɪt ənd ˈbriːzi wɪð bluː skaɪz ənˈtɪl fɔːr əˈklɑːk./" },
      { speaker: "Khang", text: "What about Saturday when our photography club plans to hike Pine Hill?", vietnamese: "Thế còn ngày Thứ Bảy khi câu lạc bộ nhiếp ảnh định leo đồi Thông thì sao?", ipa: "/wʌt əˈbaʊt ˈsætərdi wen ˈaʊər fəˈtɑːɡrəfi klʌb plænz tuː haɪk paɪn hɪl?/" },
      { speaker: "Nga", text: "Saturday morning looks sunny and mild around twenty-four degrees Celsius.", vietnamese: "Sáng Thứ Bảy trời nắng ấm và ôn hòa tầm hai mươi bốn độ C đấy.", ipa: "/ˈsætərdi ˈmɔːrnɪŋ lʊks ˈsʌni ənd maɪld ərˈaʊnd ˈtwentiˌfɔːr dɪˈɡriːz ˈselsiəs./" },
      { speaker: "Khang", text: "Wait, look at the evening chart—dark thunderclouds might roll in overnight.", vietnamese: "Khoan, nhìn biểu đồ buổi tối kìa—mây giông tối màu có thể kéo về qua đêm đấy.", ipa: "/weɪt, lʊk æt ði ˈiːvnɪŋ tʃɑːrt dɑːrk ˈθʌndərˌklaʊdz maɪt roʊl ɪn ˈoʊvərˈnaɪt./" },
      { speaker: "Nga", text: "Right, heavy pouring rain is expected on Sunday morning with chilly winds.", vietnamese: "Đúng vậy, dự báo sáng Chủ Nhật sẽ có mưa to như trút nước kèm gió lạnh.", ipa: "/raɪt, ˈhevi ˈpɔːrɪŋ reɪn ɪz ɪkˈspektəd ɑːn ˈsʌnˌdeɪ ˈmɔːrnɪŋ wɪð ˈtʃɪli wɪndz./" },
      { speaker: "Khang", text: "Let us pack waterproof jackets, sturdy hiking boots, and two compact umbrellas.", vietnamese: "Vậy tụi mình xếp áo khoác chống nước, giày leo núi chắc chắn và hai chiếc ô gấp nhé.", ipa: "/let ʌs pæk ˈwɔːtərˌpruːf ˈdʒækɪts, ˈstɜːrdi ˈhaɪkɪŋ buːts, ənd tuː ˈkɑːmpækt əmˈbreləz./" },
      { speaker: "Nga", text: "Morning mist often covers the mountain trail when autumn temperatures drop.", vietnamese: "Sương mù sáng sớm hay phủ kín lối mòn núi khi nhiệt độ mùa thu hạ xuống.", ipa: "/ˈmɔːrnɪŋ mɪst ˈɔːfən ˈkʌvərz ðə ˈmaʊntən treɪl wen ˈɔːtəm ˈtemprətʃərz drɑːp./" },
      { speaker: "Khang", text: "Should we start walking right after sunrise so we descend before rain?", vietnamese: "Tụi mình nên xuất phát ngay sau bình minh để xuống núi trước cơn mưa chứ?", ipa: "/ʃʊd wiː stɑːrt ˈwɔːkɪŋ raɪt ˈæftər ˈsʌnˌraɪz soʊ wiː dɪˈsend bɪˈfɔːr reɪn?/" },
      { speaker: "Nga", text: "Smart plan, enjoying clear sunshine while respecting nature keeps trips safe.", vietnamese: "Kế hoạch thông minh, tận hưởng nắng đẹp mà vẫn tôn trọng thiên nhiên sẽ luôn an toàn.", ipa: "/smɑːrt plæn, ˌenˈdʒɔɪɪŋ klɪr ˈsʌnˌʃaɪn waɪl riˈspektɪŋ ˈneɪtʃər kiːps trɪps seɪf./" },
    ],
    quizzes: [
      {
        question: "What temperature is forecast for Saturday morning on Pine Hill?",
        options: ["About 12°C with frost", "Around 24°C and mild", "Over 38°C with heatwaves", "Below freezing point"],
        correctIndex: 1,
        explanation: "Nga states: 'Saturday morning looks sunny and mild around twenty-four degrees Celsius.'",
      },
      {
        question: "What kind of weather is expected on Sunday morning?",
        options: ["Heavy pouring rain and chilly winds", "Clear dry desert winds", "Warm calm tropical sunshine", "Thick midday snowfall"],
        correctIndex: 0,
        explanation: "Nga warns: 'heavy pouring rain is expected on Sunday morning with chilly winds.'",
      },
      {
        question: "Why do Khang and Nga decide to start hiking right after sunrise?",
        options: ["To meet rare birds at night", "To descend the hill before rain", "Because park tickets expire at noon", "To take sunset photos from home"],
        correctIndex: 1,
        explanation: "Khang suggests: 'start walking right after sunrise so we descend before rain.'",
      },
    ],
  },

  // Unit 18 Stage 5 (Shadowing): Shopping & Currency
  {
    id: "shadow_rm_u18_shopping",
    title: "Asking for Discounts, Receipts & Card Payment",
    category: "Shopping",
    tags: ["A2", "Shadowing", "Shopping", "Prices", "Roadmap"],
    vocab: [
      { word: "discount", ipa: "/ˈdɪs.kaʊnt/", pos: "n", vietnamese: "giảm giá, chiết khấu", example: "Students receive a ten percent discount on backpacks." },
      { word: "cashier", ipa: "/kæʃˈɪr/", pos: "n", vietnamese: "nhân viên thu ngân", example: "The friendly cashier wrapped the ceramic mug carefully." },
      { word: "refund", ipa: "/ˈriː.fʌnd/", pos: "n", vietnamese: "tiền hoàn lại", example: "Bring your paper receipt within seven days for a full refund." },
      { word: "bargain", ipa: "/ˈbɑːr.ɡɪn/", pos: "n", vietnamese: "món hời / mặc cả", example: "Finding winter boots at half price was a real bargain." },
    ],
    sentences: [
      { speaker: "Shopper", text: "Excuse me, how much does this ceramic travel mug cost today?", vietnamese: "Xin lỗi, chiếc cốc giữ nhiệt bằng gốm này hôm nay giá bao nhiêu vậy ạ?", ipa: "/ɪkˈskjuːs miː, haʊ mʌtʃ dʌz ðɪs sərˈæmɪk ˈtrævəl mʌɡ kɑːst təˈdeɪ?/" },
      { speaker: "Shopper", text: "Could you check whether there is any weekend discount on gift sets?", vietnamese: "Bạn kiểm tra giúp xem bộ quà tặng có chương trình giảm giá cuối tuần không?", ipa: "/kʊd juː tʃek ˈweðər ðer ɪz ˈeni ˈwiːˌkend dɪˈskaʊnt ɑːn ɡɪft sets?/" },
      { speaker: "Shopper", text: "Paying twenty-eight dollars feels fair since the stainless lid resists leaks.", vietnamese: "Trả hai mươi tám đô cũng hợp lý vì nắp thép không gỉ chống tràn tốt.", ipa: "/ˈpeɪɪŋ ˈtwenti eɪt ˈdɑːlərz fiːlz fer sɪns ðə ˈsteɪnləs lɪd rɪˈzɪsts liːks./" },
      { speaker: "Shopper", text: "By the way, do you accept contactless debit cards or only local cash?", vietnamese: "À nhân tiện, cửa hàng có nhận thẻ ghi nợ chạm hay chỉ nhận tiền mặt nội địa?", ipa: "/baɪ ðə weɪ, duː juː ækˈsept ˈkɑːntæktˌles ˈdebɪt kɑːrdz ɔːr ˈoʊnli ˈloʊkəl kæʃ?/" },
      { speaker: "Shopper", text: "Awesome, let me tap my phone wallet gently against the white reader screen.", vietnamese: "Tuyệt quá, để mình chạm nhẹ ví điện thoại vào màn hình máy quét trắng nhé.", ipa: "/ˈɑːsəm, let miː tæp maɪ foʊn ˈwɔːlət ˈdʒentli əˈɡenst ðə waɪt ˈriːdər skriːn./" },
      { speaker: "Shopper", text: "Before I leave, could you explain your store exchange and return rules?", vietnamese: "Trước khi về, bạn nói rõ giúp mình quy định đổi trả hàng của cửa hàng nhé?", ipa: "/bɪˈfɔːr aɪ liːv, kʊd juː ɪkˈspleɪn jɔːr stɔːr ɪksˈtʃeɪndʒ ənd rɪˈtɜːrn ruːlz?/" },
      { speaker: "Shopper", text: "I will definitely keep the printed purchase receipt tucked inside my leather wallet.", vietnamese: "Mình chắc chắn sẽ giữ kỹ hóa đơn giấy in cất gọn trong ví da.", ipa: "/aɪ wɪl ˈdefənətli kiːp ðə ˈprɪntɪd ˈpɜːrtʃəs rɪˈsiːt tʌkt ˌɪnˈsaɪd maɪ ˈleðər ˈwɔːlət./" },
      { speaker: "Shopper", text: "If the birthday recipient prefers lavender instead of mint, can she swap colors within seven days?", vietnamese: "Nếu người nhận quà thích màu tím oải hương hơn bạc hà, bạn ấy vẫn đổi màu trong bảy ngày được chứ?", ipa: "/ɪf ðə ˈbɜːrθˌdeɪ rəˈsɪpiənt prəˈfɜːrz ˈlævəndər ˌɪnˈsted ʌv mɪnt, kæn ʃiː swɑːp ˈkʌlərz wɪˈðɪn ˈsevən deɪz?/" },
      { speaker: "Shopper", text: "Buying thoughtful presents within budget feels much smarter than impulse shopping.", vietnamese: "Mua quà tinh tế vừa túi tiền thông minh hơn hẳn việc mua sắm bốc đồng.", ipa: "/ˈbaɪɪŋ ˈθɔːtfəl ˈprezənts wɪˈðɪn ˈbʌdʒɪt fiːlz mʌtʃ ˈsmɑːrtər ðæn ˈɪmpəls ˈʃɑːpɪŋ./" },
      { speaker: "Shopper", text: "Thanks for wrapping the box with a ribbon, have a wonderful afternoon sales shift.", vietnamese: "Cảm ơn bạn đã gói hộp thắt nơ khéo léo, chúc bạn ca bán hàng buổi chiều vui vẻ.", ipa: "/θæŋks fɔːr ˈræpɪŋ ðə bɑːks wɪð ə ˈrɪbən, hæv ə ˈwʌndərfəl ˌæftərˈnuːn seɪlz ʃɪft./" },
    ],
    quizzes: [
      {
        question: "How much does the ceramic travel mug cost?",
        options: ["Eighteen dollars", "Twenty-eight dollars", "Thirty-four dollars", "Forty dollars"],
        correctIndex: 1,
        explanation: "The shopper mentions: 'Paying twenty-eight dollars feels fair.'",
      },
      {
        question: "How does the shopper complete payment?",
        options: ["Using crumpled paper cash", "Writing a bank check", "Tapping a phone wallet on the reader", "Redeeming air miles points"],
        correctIndex: 2,
        explanation: "The shopper says: 'let me tap my phone wallet gently against the white reader screen.'",
      },
      {
        question: "Where will the shopper store the purchase receipt?",
        options: ["Inside the shopping bag", "Tucked inside a leather wallet", "In an email inbox only", "Left on the store counter"],
        correctIndex: 1,
        explanation: "The shopper vows: 'keep the printed purchase receipt tucked inside my leather wallet.'",
      },
    ],
  },

  // Unit 19 Stage 4 (Dictation): School & Education
  {
    id: "listen_rm_u19_school",
    title: "Organizing Notebooks for Tomorrow's Classes",
    category: "Education",
    tags: ["A2", "School", "Stationery", "Subjects", "Roadmap"],
    vocab: [
      { word: "dictionary", ipa: "/ˈdɪk.ʃən.er.i/", pos: "n", vietnamese: "từ điển", example: "Keep a compact pocket dictionary on your study shelf." },
      { word: "calculator", ipa: "/ˈkæl.kjə.leɪ.t̬ɚ/", pos: "n", vietnamese: "máy tính bỏ túi", example: "Students must bring a scientific calculator for math tests." },
      { word: "homework", ipa: "/ˈhoʊm.wɜːrk/", pos: "n", vietnamese: "bài tập về nhà", example: "Finish all chemistry homework before watching evening shows." },
      { word: "highlighter", ipa: "/ˈhaɪ.laɪ.t̬ɚ/", pos: "n", vietnamese: "bút dạ quang đánh dấu", example: "Use a pastel highlighter to mark key history dates." },
    ],
    sentences: [
      { speaker: "Minh", text: "Did you pack your pencil case and blue geometry ruler for tomorrow?", vietnamese: "Cậu đã xếp hộp bút và thước kẻ hình học màu xanh cho ngày mai chưa?", ipa: "/dɪd juː pæk jɔːr ˈpensəl keɪs ənd bluː dʒiˈɑːmətri ˈruːlər fɔːr təˈmɑːˌroʊ?/" },
      { speaker: "Hanh", text: "Almost done, I am sliding two yellow highlighters and an eraser inside.", vietnamese: "Gần xong rồi, tớ đang bỏ thêm hai cây bút dạ quang vàng và cục tẩy vào đây.", ipa: "/ˈɔːlˌmoʊst dʌn, aɪ ˌeɪ ˈem ˈslaɪdɪŋ tuː ˈjeloʊ ˈhaɪˌlaɪtərz ənd æn ɪˈreɪsər ˌɪnˈsaɪd./" },
      { speaker: "Minh", text: "Remember our first period starts with algebra, so bring your solar calculator.", vietnamese: "Nhớ tiết đầu tiên ngày mai là môn đại số nên nhớ mang máy tính bỏ túi năng lượng nhé.", ipa: "/rɪˈmembər ˈaʊər fɜːrst ˈpɪriəd stɑːrts wɪð ˈældʒəbrə, soʊ brɪŋ jɔːr ˈsoʊlər ˈkælkjəˌleɪtər./" },
      { speaker: "Hanh", text: "Good reminder, yesterday I almost forgot my chemistry lab notebook at home.", vietnamese: "Nhắc hay đấy, hôm qua tớ suýt bỏ quên quyển vở thực hành hóa học ở nhà.", ipa: "/ɡʊd riˈmaɪndər, ˈjestərˌdeɪ aɪ ˈɔːlˌmoʊst fərˈɡɑːt maɪ ˈkeməstri læb ˈnoʊtˌbʊk æt hoʊm./" },
      { speaker: "Minh", text: "Do we have to hand in the geography map essay before lunchtime?", vietnamese: "Tụi mình có bắt buộc phải nộp bài luận bản đồ địa lý trước giờ ăn trưa không?", ipa: "/duː wiː hæv tuː hænd ɪn ðə dʒiˈɑːɡrəfi mæp eˈseɪ bɪˈfɔːr ˈlʌntʃˌtaɪm?/" },
      { speaker: "Hanh", text: "Yes, Ms. Huong asked every student to drop essays into locker seven.", vietnamese: "Có đấy, cô Hương dặn tất cả học sinh bỏ bài luận vào tủ khóa số bảy.", ipa: "/jes, mɪz. Huong æskt ˈevəri ˈstuːdənt tuː drɑːp eˈseɪz ˈɪntu ˈlɑːkər ˈsevən./" },
      { speaker: "Minh", text: "Let us meet inside the quiet second-floor library to review history dates.", vietnamese: "Tụi mình hẹn gặp trong thư viện tầng hai yên tĩnh để ôn lại các mốc lịch sử đi.", ipa: "/let ʌs miːt ˌɪnˈsaɪd ðə ˈkwaɪət ˈsekənd flɔːr ˈlaɪbreˌriː tuː ˌriːˈvjuː ˈhɪstəri deɪts./" },
      { speaker: "Hanh", text: "Sure, I also borrowed an illustrated English dictionary for reading class.", vietnamese: "Chắc chắn rồi, tớ còn mượn thêm cuốn từ điển tiếng Anh minh họa cho tiết đọc.", ipa: "/ʃʊr, aɪ ˈɔːlsoʊ ˈbɑːˌroʊd æn ˈɪləˌstreɪtəd ˈɪŋɡlɪʃ ˈdɪkʃəˌneri fɔːr ˈriːdɪŋ klæs./" },
      { speaker: "Minh", text: "Should we copy those clear biology diagrams with colored ballpoint pens?", vietnamese: "Mình có nên chép mấy sơ đồ sinh học rõ nét bằng bút bi nhiều màu không?", ipa: "/ʃʊd wiː ˈkɑːpi ðoʊz klɪr baɪˈɑːlədʒi ˈdaɪəˌɡræmz wɪð ˈkʌlərd ˈbɔːlpɔɪnt penz?/" },
      { speaker: "Hanh", text: "Yes, tidy notes today make final exam revision ten times easier next month.", vietnamese: "Ừ, ghi chép gọn gàng hôm nay sẽ giúp ôn thi cuối kỳ tháng tới nhàn hơn gấp mười.", ipa: "/jes, ˈtaɪdi noʊts təˈdeɪ meɪk ˈfaɪnəl ɪɡˈzæm riˈvɪʒən ten taɪmz ˈiːziər nekst mʌnθ./" },
    ],
    quizzes: [
      {
        question: "Which class is the students' very first period tomorrow?",
        options: ["Biology", "Algebra", "World history", "Chemistry lab"],
        correctIndex: 1,
        explanation: "Minh reminds Hanh: 'our first period starts with algebra, so bring your solar calculator.'",
      },
      {
        question: "Where must students place their geography map essays?",
        options: ["On the library return cart", "Into locker number seven", "Inside the science classroom", "At the school reception desk"],
        correctIndex: 1,
        explanation: "Hanh clarifies: 'Ms. Huong asked every student to drop essays into locker seven.'",
      },
      {
        question: "What did Hanh borrow for reading class?",
        options: ["An illustrated English dictionary", "A thick geography atlas", "A new calculator battery", "A music notebook"],
        correctIndex: 0,
        explanation: "Hanh states: 'I also borrowed an illustrated English dictionary for reading class.'",
      },
    ],
  },

  // Unit 20 Stage 4 (Dictation): Jobs & Occupations
  {
    id: "listen_rm_u20_jobs",
    title: "Talking About Careers & Workplace Roles",
    category: "Career",
    tags: ["A2", "Jobs", "Occupations", "Roadmap"],
    vocab: [
      { word: "architect", ipa: "/ˈɑːr.kə.tekt/", pos: "n", vietnamese: "kiến trúc sư", example: "An architect designs safe, sunlit homes and schools." },
      { word: "accountant", ipa: "/əˈkaʊn.t̬ənt/", pos: "n", vietnamese: "kế toán viên", example: "Our company accountant checks monthly tax invoices carefully." },
      { word: "journalist", ipa: "/ˈdʒɜːr.nə.lɪst/", pos: "n", vietnamese: "nhà báo", example: "A brave journalist interviews local farmers for radio news." },
      { word: "colleague", ipa: "/ˈkɑː.liːɡ/", pos: "n", vietnamese: "đồng nghiệp", example: "Every colleague shares helpful ideas during team lunches." },
    ],
    sentences: [
      { speaker: "Tuan", text: "What does your elder sister Nadia do for a living nowadays, Mai?", vietnamese: "Dạo này chị gái Nadia của Mai đang làm công việc gì thế?", ipa: "/wʌt dʌz jɔːr ˈeldər ˈsɪstər ˈnædjə duː fɔːr ə ˈlɪvɪŋ ˈnaʊəˌdeɪz, maɪ?/" },
      { speaker: "Mai", text: "She works as an architect designing eco-friendly schools in central provinces.", vietnamese: "Chị ấy làm kiến trúc sư chuyên thiết kế các ngôi trường thân thiện môi trường ở miền Trung.", ipa: "/ʃiː wɜːrks æz æn ˈɑːrkəˌtekt dɪˈzaɪnɪŋ ˈiːkoʊ ˈfrendli skuːlz ɪn ˈsentrəl ˈprɑːvənsəz./" },
      { speaker: "Tuan", text: "How inspiring, does she spend most hours on computer blueprints or construction sites?", vietnamese: "Truyền cảm hứng quá, chị ấy dành phần lớn thời gian vẽ bản thiết kế hay ra công trường?", ipa: "/haʊ ˌɪnˈspaɪrɪŋ, dʌz ʃiː spend moʊst ˈaʊərz ɑːn kəmˈpjuːtər ˈbluːˌprɪnts ɔːr kənˈstrʌkʃən saɪts?/" },
      { speaker: "Mai", text: "Both, though her colleagues check structural safety with civil engineers daily.", vietnamese: "Cả hai luôn, nhưng đồng nghiệp của chị cùng kỹ sư xây dựng kiểm tra an toàn mỗi ngày.", ipa: "/boʊθ, ðoʊ hɜːr ˈkɑːliɡz tʃek ˈstrʌktʃərəl ˈseɪfti wɪð ˈsɪvəl ˈendʒəˈnɪrz ˈdeɪli./" },
      { speaker: "Tuan", text: "My uncle is a bakery chef while my mother works as a school librarian.", vietnamese: "Chú tớ là đầu bếp tiệm bánh ngọt còn mẹ tớ làm thủ thư tại trường học.", ipa: "/maɪ ˈʌŋkəl ɪz ə ˈbeɪkəri ʃef waɪl maɪ ˈmʌðər wɜːrks æz ə skuːl laɪˈbreˌriːən./" },
      { speaker: "Mai", text: "That explains why your family reads great novels while eating warm pastries!", vietnamese: "Thảo nào nhà cậu vừa đọc tiểu thuyết hay vừa được thưởng thức bánh nướng ấm nóng!", ipa: "/ðæt ɪkˈspleɪnz waɪ jɔːr ˈfæməli riːdz ɡreɪt ˈnɑːvəlz waɪl ˈiːtɪŋ wɔːrm ˈpeɪstriz!/" },
      { speaker: "Tuan", text: "Truthfully, I hope to become a software developer after finishing university.", vietnamese: "Thật ra tớ hy vọng trở thành lập trình viên phần mềm sau khi tốt nghiệp đại học.", ipa: "/ˈtruːθfəli, aɪ hoʊp tuː bɪˈkʌm ə ˈsɔːfˌtwer dɪˈveləpər ˈæftər ˈfɪnɪʃɪŋ ˌjuːnəˈvɜːrsəti./" },
      { speaker: "Mai", text: "Our neighbor Tim became a paramedic so he helps injured drivers fast.", vietnamese: "Anh hàng xóm Tim trở thành nhân viên y tế cấp cứu để hỗ trợ người bị tai nạn nhanh chóng.", ipa: "/ˈaʊər ˈneɪbər tɪm bɪˈkeɪm ə ˌperəˈmedɪk soʊ hiː helps ˈɪndʒərd ˈdraɪvərz fæst./" },
      { speaker: "Tuan", text: "Every honest job—from dentist to delivery driver—keeps modern cities humming smoothly.", vietnamese: "Mọi nghề nghiệp chân chính—từ nha sĩ tới tài xế giao hàng—đều giúp thành phố vận hành trơn tru.", ipa: "/ˈevəri ˈɑːnəst dʒɑːb frʌm ˈdentəst tuː dɪˈlɪvəri ˈdraɪvər kiːps ˈmɑːdərn ˈsɪtiz ˈhʌmɪŋ ˈsmuːðli./" },
      { speaker: "Mai", text: "I agree completely, hard work and kindness shine brightly across any career path.", vietnamese: "Mình hoàn toàn đồng ý, sự chăm chỉ và tử tế luôn tỏa sáng ở bất cứ ngành nghề nào.", ipa: "/aɪ əˈɡriː kəmˈpliːtli, hɑːrd wɜːrk ənd ˈkaɪndnəs ʃaɪn ˈbraɪtli əˈkrɔːs ˈeni kərˈɪr pæθ./" },
    ],
    quizzes: [
      {
        question: "What is Mai's elder sister Nadia's profession?",
        options: ["A hospital nurse", "An architect", "A newspaper journalist", "A senior accountant"],
        correctIndex: 1,
        explanation: "Mai says: 'She works as an architect designing eco-friendly schools.'",
      },
      {
        question: "What does Tuan's mother do for a living?",
        options: ["A bakery chef", "A software engineer", "A school librarian", "A dental assistant"],
        correctIndex: 2,
        explanation: "Tuan states: 'my uncle is a bakery chef while my mother works as a school librarian.'",
      },
      {
        question: "What career does Tuan plan to pursue after university?",
        options: ["Paramedic", "City bus driver", "Software developer", "Landscape photographer"],
        correctIndex: 2,
        explanation: "Tuan hopes: 'to become a software developer after finishing university.'",
      },
    ],
  },

  // Unit 20 Stage 5 (Shadowing): Jobs & Occupations
  {
    id: "shadow_rm_u20_jobs",
    title: "Answering Warm Job Interview Questions",
    category: "Career",
    tags: ["A2", "Shadowing", "Career", "Interview", "Roadmap"],
    vocab: [
      { word: "experience", ipa: "/ɪkˈspɪr.i.əns/", pos: "n", vietnamese: "kinh nghiệm làm việc", example: "Summer cafe work gave me great customer experience." },
      { word: "teamwork", ipa: "/ˈtiːm.wɜːrk/", pos: "n", vietnamese: "làm việc nhóm", example: "Strong teamwork helped our small office meet Friday goals." },
      { word: "punctual", ipa: "/ˈpʌŋk.tʃu.əl/", pos: "adj", vietnamese: "đúng giờ", example: "Managers appreciate punctual interns who prepare early." },
      { word: "salary", ipa: "/ˈsæl.ɚ.i/", pos: "n", vietnamese: "mức lương", example: "Let us discuss the starting salary and training perks." },
    ],
    sentences: [
      { speaker: "Alex", text: "Good morning, thank you kindly for inviting me to apply for the junior coordinator role.", vietnamese: "Chào buổi sáng, cảm ơn anh chị đã mời em ứng tuyển vị trí điều phối viên tập sự.", ipa: "/ɡʊd ˈmɔːrnɪŋ, θæŋk juː ˈkaɪndli fɔːr ˌɪnˈvaɪtɪŋ miː tuː əˈplaɪ fɔːr ðə ˈdʒuːnjər koʊˈɔːrdəˌneɪtər roʊl./" },
      { speaker: "Alex", text: "Over the past two summers, I gained practical customer experience at a bookshop.", vietnamese: "Trong hai mùa hè vừa qua, em đã tích lũy kinh nghiệm tiếp khách thực tế tại nhà sách.", ipa: "/ˈoʊvər ðə pæst tuː ˈsʌmərz, aɪ ɡeɪnd ˈpræktəkəl ˈkʌstəmər ɪkˈspɪriəns æt ə ˈbʊkˌʃɑːp./" },
      { speaker: "Alex", text: "Working with a helpful team taught me how to listen carefully under busy pressure.", vietnamese: "Làm việc trong đội ngũ hỗ trợ giúp em biết lắng nghe kỹ giữa áp lực đông khách.", ipa: "/ˈwɜːrkɪŋ wɪð ə ˈhelpfəl tiːm tɔːt miː haʊ tuː ˈlɪsən ˈkerfəli ˈʌndər ˈbɪzi ˈpreʃər./" },
      { speaker: "Alex", text: "One strength I always bring to the office is being punctual and well organized.", vietnamese: "Một thế mạnh em luôn mang tới văn phòng là tác phong đúng giờ và ngăn nắp.", ipa: "/wʌn streŋkθ aɪ ˈɔːlˌweɪz brɪŋ tuː ði ˈɔːfɪs ɪz ˈbiːɪŋ ˈpʌŋktʃuəl ənd wel ˈɔːrɡəˌnaɪzd./" },
      { speaker: "Alex", text: "I love solving everyday spreadsheet problems and supporting polite client requests.", vietnamese: "Em thích xử lý các bài toán bảng tính hằng ngày và hỗ trợ yêu cầu khách hàng lịch sự.", ipa: "/aɪ lʌv ˈsɑːlvɪŋ ˈevriˈdeɪ ˈspredˌʃiːt ˈprɑːbləmz ənd səˈpɔːrtɪŋ pəˈlaɪt ˈklaɪənt rɪˈkwests./" },
      { speaker: "Alex", text: "Because I speak fluent Vietnamese and clear English, helping foreign guests feels natural.", vietnamese: "Vì em nói thông thạo tiếng Việt và tiếng Anh rõ ràng nên việc đón khách quốc tế rất tự nhiên.", ipa: "/bɪˈkɔːz aɪ spiːk ˈfluːənt viˌetnɑːˈmiːs ənd klɪr ˈɪŋɡlɪʃ, ˈhelpɪŋ ˈfɔːrən ɡests fiːlz ˈnætʃərəl./" },
      { speaker: "Alex", text: "During college projects, I learned to meet weekly deadlines without rushing on Fridays.", vietnamese: "Qua các đồ án đại học, em học cách hoàn thành hạn tuần mà không nước đến chân mới nhảy.", ipa: "/ˈdʊrɪŋ ˈkɑːlɪdʒ ˈprɑːdʒekts, aɪ lɜːrnd tuː miːt ˈwiːkli ˈdedˌlaɪnz wɪˈθaʊt ˈrʌʃɪŋ ɑːn ˈfraɪdiz./" },
      { speaker: "Alex", text: "I am eager to learn new digital tools and grow alongside experienced mentors here.", vietnamese: "Em rất háo hức học thêm công cụ số mới và trưởng thành cùng các anh chị đi trước.", ipa: "/aɪ ˌeɪ ˈem ˈiːɡər tuː lɜːrn nuː ˈdɪdʒətəl tuːlz ənd ɡroʊ əˈlɔːŋˈsaɪd ɪkˈspɪriənst ˈmentərz hiːr./" },
      { speaker: "Alex", text: "Could you share what a typical morning training session looks like for new hires?", vietnamese: "Anh chị có thể chia sẻ một buổi đào tạo sáng điển hình cho nhân sự mới diễn ra thế nào ạ?", ipa: "/kʊd juː ʃer wʌt ə ˈtɪpəkəl ˈmɔːrnɪŋ ˈtreɪnɪŋ ˈseʃən lʊks laɪk fɔːr nuː ˈhaɪərz?/" },
      { speaker: "Alex", text: "Thank you once again for your time today; I hope we can collaborate soon.", vietnamese: "Một lần nữa cảm ơn anh chị đã dành thời gian hôm nay; em rất mong sớm được đồng hành.", ipa: "/θæŋk juː wʌns əˈɡen fɔːr jɔːr taɪm təˈdeɪ; aɪ hoʊp wiː kæn kəˈlæbərˌeɪt suːn./" },
    ],
    quizzes: [
      {
        question: "Where did Alex work over the past two summers?",
        options: ["At a sunny beach hotel", "At a local bookshop", "In a bicycle factory", "Inside a bank branch"],
        correctIndex: 1,
        explanation: "Alex notes: 'Over the past two summers, I gained practical customer experience at a bookshop.'",
      },
      {
        question: "Which personal strengths does Alex highlight for the office?",
        options: ["Being punctual and well organized", "Driving fast delivery trucks", "Painting office ceilings", "Fixing heavy coffee machines"],
        correctIndex: 0,
        explanation: "Alex emphasizes: 'One strength I always bring to the office is being punctual and well organized.'",
      },
      {
        question: "What question does Alex ask at the end of the interview?",
        options: ["How many vacation weeks managers take", "What a typical morning training session looks like", "Where employees park motorcycles free", "When the company celebrates birthdays"],
        correctIndex: 1,
        explanation: "Alex asks: 'Could you share what a typical morning training session looks like for new hires?'",
      },
    ],
  },

  // Unit 21 Stage 4 (Dictation): Hobbies & Sports
  {
    id: "listen_rm_u21_hobbies",
    title: "Making Weekend Plans for Badminton & Yoga",
    category: "Lifestyle",
    tags: ["A2", "Sports", "Hobbies", "PlayGoDo", "Roadmap"],
    vocab: [
      { word: "badminton", ipa: "/ˈbæd.mɪn.tən/", pos: "n", vietnamese: "môn cầu lông", example: "We play fast badminton matches after school on Fridays." },
      { word: "champion", ipa: "/ˈtʃæm.pi.ən/", pos: "n", vietnamese: "nhà vô địch", example: "Their neighborhood doubles pair won the spring trophy." },
      { word: "stretching", ipa: "/ˈstretʃ.ɪŋ/", pos: "n", vietnamese: "bài tập giãn cơ", example: "Gentle stretching prevents sore knees after cycling." },
      { word: "racket", ipa: "/ˈræk.ɪt/", pos: "n", vietnamese: "chiếc vợt (cầu lông/tennis)", example: "Don't forget to pack your spare badminton racket." },
    ],
    sentences: [
      { speaker: "Phat", text: "Hey Phuong, do you want to play badminton with our neighbors tomorrow afternoon?", vietnamese: "Này Phương, chiều mai cậu có muốn đánh cầu lông cùng mấy bạn hàng xóm không?", ipa: "/heɪ fuˈɔːŋ, duː juː wɑːnt tuː pleɪ ˈbædˌmɪntən wɪð ˈaʊər ˈneɪbərz təˈmɑːˌroʊ ˌæftərˈnuːn?/" },
      { speaker: "Phuong", text: "I would love to! Remember I recently broke my racket strings last Sunday.", vietnamese: "Thích quá đi chứ! Nhưng nhớ hôm Chủ Nhật vừa rồi tớ mới bị đứt dây vợt rồi.", ipa: "/aɪ wʊd lʌv tuː! rɪˈmembər aɪ ˈriːsəntli broʊk maɪ ˈrækɪt strɪŋz læst ˈsʌnˌdeɪ./" },
      { speaker: "Phat", text: "No worries at all, I keep two extra carbon rackets inside my gym bag.", vietnamese: "Đừng lo chút nào, tớ có sẵn hai cây vợt carbon dự phòng trong túi tập đây.", ipa: "/noʊ ˈwɜːriz æt ɔːl, aɪ kiːp tuː ˈekstrə ˈkɑːrbən ˈrækəts ˌɪnˈsaɪd maɪ dʒɪm bæɡ./" },
      { speaker: "Phuong", text: "Awesome! What sports do your cousins usually enjoy during summer mornings?", vietnamese: "Đỉnh luôn! Thế sáng mùa hè mấy anh chị em họ nhà cậu hay chơi môn nào?", ipa: "/ˈɑːsəm! wʌt spɔːrts duː jɔːr ˈkʌzənz ˈjuːʒəwəli ˌenˈdʒɔɪ ˈdʊrɪŋ ˈsʌmər ˈmɔːrnɪŋz?/" },
      { speaker: "Phat", text: "They love to go swimming at the outdoor pool and sometimes go cycling.", vietnamese: "Mấy đứa thích đi bơi ở bể ngoài trời và thi thoảng rủ nhau đạp xe dạo mát.", ipa: "/ðeɪ lʌv tuː ɡoʊ ˈswɪmɪŋ æt ði ˈaʊtˌdɔːr puːl ənd səmˈtaɪmz ɡoʊ ˈsaɪkəlɪŋ./" },
      { speaker: "Phuong", text: "Do you also do yoga or stretching exercises whenever rainy weather hits?", vietnamese: "Trời mưa thì cậu có tập yoga hay bài tập giãn cơ tại nhà không?", ipa: "/duː juː ˈɔːlsoʊ duː ˈjoʊɡə ɔːr ˈstretʃɪŋ ˈeksərˌsaɪzəz weˈnevər ˈreɪni ˈweðər hɪts?/" },
      { speaker: "Phat", text: "Yes, doing gentle yoga on a blue mat relaxes my back muscles wonderfully.", vietnamese: "Có chứ, tập yoga nhẹ nhàng trên thảm xanh giúp cơ lưng thư giãn cực kỳ dễ chịu.", ipa: "/jes, ˈduːɪŋ ˈdʒentəl ˈjoʊɡə ɑːn ə bluː mæt rɪˈlæksɪz maɪ bæk ˈmʌsəlz ˈwʌndərfəli./" },
      { speaker: "Phuong", text: "Wait, besides physical fitness, what indoor hobbies keep you entertained?", vietnamese: "Khoan, ngoài tập luyện thể thao ra thì sở thích trong nhà nào giúp cậu giải trí?", ipa: "/weɪt, bɪˈsaɪdz ˈfɪzɪkəl ˈfɪtnəs, wʌt ˈɪnˌdɔːr ˈhɑːbiz kiːp juː ˌentərˈteɪnd?/" },
      { speaker: "Phat", text: "I love collecting vintage stamps and baking crisp banana muffins on Sundays.", vietnamese: "Tớ mê sưu tầm tem cổ và nướng bánh muffin chuối giòn thơm mỗi Chủ Nhật.", ipa: "/aɪ lʌv kəˈlektɪŋ ˈvɪntɪdʒ stæmps ənd ˈbeɪkɪŋ krɪsp bəˈnænə ˈmʌfənz ɑːn ˈsʌnˌdeɪz./" },
      { speaker: "Phuong", text: "Bring one muffin tomorrow—winning our doubles trophy calls for sweet celebration!", vietnamese: "Mai nhớ mang một cái nhé—thắng trận đánh đôi là phải ăn mừng ngọt ngào ngay!", ipa: "/brɪŋ wʌn ˈmʌfən təˈmɑːˌroʊ ˈwɪnɪŋ ˈaʊər ˈdʌbəlz ˈtroʊfi kɔːlz fɔːr swiːt ˌseləˈbreɪʃən!/" },
    ],
    quizzes: [
      {
        question: "Why does Phuong hesitate about badminton at first?",
        options: ["The indoor court is flooded", "She broke her racket strings last Sunday", "She twisted her left ankle", "She has music lessons at three"],
        correctIndex: 1,
        explanation: "Phuong explains: 'I recently broke my racket strings last Sunday.'",
      },
      {
        question: "Which verb-sport activities do Phat's cousins enjoy in summer?",
        options: ["Do boxing and play chess", "Go swimming and go cycling", "Play ice hockey", "Go skiing on hills"],
        correctIndex: 1,
        explanation: "Phat answers: 'They love to go swimming at the outdoor pool and sometimes go cycling.'",
      },
      {
        question: "What indoor hobbies does Phat enjoy on Sundays?",
        options: ["Playing video games and sewing", "Collecting vintage stamps and baking banana muffins", "Sculpting clay bowls", "Practicing magic tricks"],
        correctIndex: 1,
        explanation: "Phat reveals: 'collecting vintage stamps and baking crisp banana muffins on Sundays.'",
      },
    ],
  },

  // Unit 24 Stage 5 (Shadowing): Airport & Global Travel
  {
    id: "shadow_rm_u24_airport",
    title: "Checking Passports & Boarding at Gate Twelve",
    category: "Travel",
    tags: ["A2", "Shadowing", "Airport", "Travel", "Roadmap"],
    vocab: [
      { word: "boarding pass", ipa: "/ˈbɔːr.dɪŋ pæs/", pos: "n", vietnamese: "thẻ lên máy bay", example: "Hold your paper boarding pass and blue passport ready." },
      { word: "baggage", ipa: "/ˈbæɡ.ɪdʒ/", pos: "n", vietnamese: "hành lý", example: "Keep cabin baggage under seven kilograms for quick boarding." },
      { word: "security", ipa: "/sɪˈkjʊr.ə.t̬i/", pos: "n", vietnamese: "cửa kiểm tra an ninh", example: "Remove metal coins and laptops before security trays." },
      { word: "departure", ipa: "/dɪˈpɑːr.tʃɚ/", pos: "n", vietnamese: "giờ khởi hành", example: "Departure screens update gate numbers forty minutes prior." },
    ],
    sentences: [
      { speaker: "Traveler", text: "Arriving two hours ahead of international departure keeps airport check-in totally calm.", vietnamese: "Tới sân bay trước giờ bay quốc tế hai tiếng giúp thủ tục check-in thật ung dung.", ipa: "/ərˈaɪvɪŋ tuː ˈaʊərz əˈhed ʌv ˌɪntərˈnæʃənəl dɪˈpɑːrtʃər kiːps ˈerˌpɔːrt tʃek ɪn ˈtoʊtəli kɑːm./" },
      { speaker: "Traveler", text: "Place your navy passport and digital ticket squarely on the friendly agent's desk.", vietnamese: "Đặt hộ chiếu xanh và vé điện tử ngay ngắn lên bàn nhân viên quầy nhé.", ipa: "/pleɪs jɔːr ˈneɪvi ˈpæˌspɔːrt ənd ˈdɪdʒətəl ˈtɪkət ˈskwerli ɑːn ðə ˈfrendli ˈeɪdʒənts desk./" },
      { speaker: "Traveler", text: "Choosing a sunny window seat lets travelers watch fluffy white clouds pass below.", vietnamese: "Chọn ghế cạnh cửa sổ giúp hành khách ngắm nhìn biển mây trắng bồng bềnh phía dưới.", ipa: "/ˈtʃuːzɪŋ ə ˈsʌni ˈwɪndoʊ siːt lets ˈtrævələrz wɑːtʃ ˈflʌfi waɪt klaʊdz pæs bɪˈloʊ./" },
      { speaker: "Traveler", text: "Before walking through airport security scanners, empty water bottles and pull out laptops.", vietnamese: "Trước khi đi qua cổng soi chiếu an ninh, nhớ đổ hết chai nước và lấy laptop ra ngoài.", ipa: "/bɪˈfɔːr ˈwɔːkɪŋ θruː ˈerˌpɔːrt sɪˈkjʊrəti ˈskænərz, ˈempti ˈwɔːtər ˈbɑːtəlz ənd pʊl aʊt ˈlæpˌtɑːps./" },
      { speaker: "Traveler", text: "Look up at the glowing yellow departure screen: our flight is boarding at Gate Twelve.", vietnamese: "Ngước nhìn bảng thông báo giờ bay màu vàng kìa: chuyến của mình lên tàu ở Cổng mười hai.", ipa: "/lʊk ʌp æt ðə ˈɡloʊɪŋ ˈjeloʊ dɪˈpɑːrtʃər skriːn: ˈaʊər flaɪt ɪz ˈbɔːrdɪŋ æt ɡeɪt twelv./" },
      { speaker: "Traveler", text: "Hold your paper boarding pass cleanly when cabin attendants greet passengers by the door.", vietnamese: "Cầm gọn thẻ lên tàu bay trên tay khi tiếp viên hàng không chào đón hành khách ở cửa.", ipa: "/hoʊld jɔːr ˈpeɪpər ˈbɔːrdɪŋ pæs ˈkliːnli wen ˈkæbən əˈtendənts ɡriːt ˈpæsəndʒərz baɪ ðə dɔːr./" },
      { speaker: "Traveler", text: "Slide compact backpacks under the front seat while heavier suitcases go overhead.", vietnamese: "Đẩy balo gọn xuống gầm ghế trước còn vali nặng đặt lên khoang hành lý phía trên.", ipa: "/slaɪd ˈkɑːmpækt ˈbækˌpæks ˈʌndər ðə frʌnt siːt waɪl ˈheviər ˈsuːtˌkeɪsɪz ɡoʊ ˈoʊvərˈhed./" },
      { speaker: "Traveler", text: "Fasten your waist seatbelt before cabin crews dim overhead lights for takeoff.", vietnamese: "Cài chặt dây an toàn ngang hông trước khi phi hành đoàn giảm đèn chuẩn bị cất cánh.", ipa: "/ˈfæsən jɔːr weɪst ˈsiːtˌbelt bɪˈfɔːr ˈkæbən kruːz dɪm ˈoʊvərˈhed laɪts fɔːr ˈteɪˌkɔːf./" },
      { speaker: "Traveler", text: "Congratulations on completing all twenty-four units of our English journey today!", vietnamese: "Chúc mừng bạn đã hoàn thành xuất sắc trọn vẹn hai mươi bốn Unit hành trình hôm nay!", ipa: "/kənˌɡrætʃəˈleɪʃənz ɑːn kəmˈpliːtɪŋ ɔːl ˈtwentiˌfɔːr ˈjuːnəts ʌv ˈaʊər ˈɪŋɡlɪʃ ˈdʒɜːrni təˈdeɪ!/" },
      { speaker: "Traveler", text: "Keep speaking boldly wherever global travels carry your joyful heart next—safe travels!", vietnamese: "Hãy cứ mạnh dạn nói tiếng Anh khắp mọi chân trời mới nhé—chúc thượng lộ bình an!", ipa: "/kiːp ˈspiːkɪŋ ˈboʊldli weˈrevər ˈɡloʊbəl ˈtrævəlz ˈkæri jɔːr ˈdʒɔɪfəl hɑːrt nekst seɪf ˈtrævəlz!/" },
    ],
    quizzes: [
      {
        question: "How early should travelers arrive before international departure?",
        options: ["Thirty minutes ahead", "One hour ahead", "Two hours ahead", "Five hours ahead"],
        correctIndex: 2,
        explanation: "The speaker highlights: 'Arriving two hours ahead of international departure keeps airport check-in totally calm.'",
      },
      {
        question: "Which gate is boarding the flight on the departure screen?",
        options: ["Gate Four", "Gate Seven", "Gate Twelve", "Gate Twenty-Four"],
        correctIndex: 2,
        explanation: "The speaker reads: 'our flight is boarding at Gate Twelve.'",
      },
      {
        question: "Where should compact backpacks be stowed during flight?",
        options: ["Under the front seat", "Inside the restroom", "Across the emergency aisle", "In the cargo hold"],
        correctIndex: 0,
        explanation: "The traveler advises: 'Slide compact backpacks under the front seat while heavier suitcases go overhead.'",
      },
    ],
  },
];

export const ROADMAP_CURATED_AUDIO_LESSONS: ListeningLesson[] = ROADMAP_AUDIO_SPECS.map(
  buildRoadmapAudioLesson
);
