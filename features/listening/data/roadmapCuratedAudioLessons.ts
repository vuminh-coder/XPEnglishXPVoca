import {
  normalizeVocabularyPos,
  type GrammarNote,
  type ListeningLesson,
  type ListeningQuiz,
  type TranscriptSentence,
  type VocabularyItem,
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
  detailMeaning?: string;
  collocations?: string[];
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
  accent?: "en-US" | "en-GB" | "en-AU";
  tags: string[];
  vocab: RoadmapVocabInput[];
  grammarNotes?: GrammarNote[];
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
    pos: normalizeVocabularyPos(v.pos),
    vietnamese: v.vietnamese,
    meaning: v.vietnamese,
    ...(v.detailMeaning ? { detailMeaning: v.detailMeaning } : {}),
    ...(Array.isArray(v.collocations) && v.collocations.length > 0
      ? { collocations: v.collocations }
      : {}),
    example: v.example,
  }));

  const grammarNotes: GrammarNote[] = Array.isArray(spec.grammarNotes)
    ? spec.grammarNotes
    : [];

  const accent = spec.accent ?? "en-US";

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
    accent,
    audioUrl: `tts://${accent}`,
    tags: spec.tags,
    vocabularyList,
    vocabList: vocabularyList,
    vocabulary: vocabularyList,
    grammarNotes,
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
    accent: "en-US",
    tags: ["A1", "Greetings", "Polite", "Roadmap"],
    vocab: [
      { word: "bump into", ipa: "/bʌmp ˈɪn.tuː/", pos: "phrasal verb", vietnamese: "tình cờ gặp mặt", detailMeaning: "Gặp gỡ hoàn toàn ngẫu nhiên một người quen khi đang đi ngoài phố hoặc mua sắm.", collocations: ["bump into a friend","bumped into on the street"], example: "It is truly lovely to bump into you before work." },
      { word: "cross paths", ipa: "/krɔːs pæθs/", pos: "phrase", vietnamese: "tình cờ chạm mặt", detailMeaning: "Vô tình gặp gỡ ai đó tại cùng một địa điểm hoặc có cơ hội làm việc chung trong sự nghiệp.", collocations: ["cross paths again","crossed paths recently"], example: "Welcome our new neighbor warmly whenever you cross paths." },
      { word: "polite", ipa: "/pəˈlaɪt/", pos: "adj", vietnamese: "lịch sự, lễ phép", detailMeaning: "Cách cư xử nhã nhặn, tôn trọng phép lịch sự khi giao tiếp hay từ chối đề nghị của người khác.", collocations: ["polite decline","remain polite"], example: "Polite visitors always smile and say hello first." },
      { word: "neighbor", ipa: "/ˈneɪ.bɚ/", pos: "noun", vietnamese: "người hàng xóm", detailMeaning: "Người sống ở căn hộ kế bên hoặc nhà ngay sát vách trong cùng khu dân cư.", collocations: ["friendly neighbor","next-door neighbor"], example: "My new neighbor greeted me warmly by the elevator." },
    ],
    grammarNotes: [
      {
        title: "Danh động từ V-ing sau giới từ (for asking)",
        explanation: "Sau giới từ trong cụm \"for asking\", động từ chuyển sang dạng V-ing để đóng vai trò như một danh từ chỉ hành động.",
        example: "Hello Minh, I am doing wonderfully, thank you for asking.",
        sentenceId: "s_listen_rm_u1_greetings_2",
      },
      {
        title: "Động từ khuyết thiếu chỉ nghĩa vụ / lời khuyên (must)",
        explanation: "Cụm \"must catch\" dùng \"must\" để nêu khuyến nghị hợp lý, nhắc nhở quy định bắt buộc hoặc bày tỏ nhu cầu cần thiết.",
        example: "Of course, I must catch my early bus right now.",
        sentenceId: "s_listen_rm_u1_greetings_9",
      },
    ],
    sentences: [
      { speaker: "Minh", text: "Good morning, Ms. Hoa, how are you feeling today?", vietnamese: "Chào buổi sáng cô Hoa, hôm nay cô thấy trong người thế nào ạ?", ipa: "/ɡʊd ˈmɔːrnɪŋ, mɪz hwaː, haʊ ɑːr juː ˈfiːlɪŋ təˈdeɪ?/" },
      { speaker: "Hoa", text: "Hello Minh, I am doing wonderfully, thank you for asking.", vietnamese: "Chào Minh, cô khỏe lắm, cảm ơn cháu đã hỏi thăm nhé.", ipa: "/həˈloʊ mɪn, aɪ æm ˈduːɪŋ ˈwʌndərfəli, θæŋk juː fɔːr ˈæskɪŋ./" },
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
        options: [ "She is doing wonderfully", "She is feeling tired from travel", "She has a mild headache", "She feels nervous about dinner" ],
        correctIndex: 0,
        explanation: "Ms. Hoa replies warmly: 'I am doing wonderfully, thank you for asking.'",
      },
      {
        question: "Who is the new polite neighbor downstairs?",
        options: [ "Thomas", "David", "Peter", "Kevin" ],
        correctIndex: 1,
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
    accent: "en-US",
    tags: ["A1", "Introductions", "Campus", "Roadmap"],
    vocab: [
      { word: "empty", ipa: "/ˈemp.ti/", pos: "adj", vietnamese: "còn trống", detailMeaning: "Bên trong không còn người, ghế ngồi hoặc đồ vật nào chiếm chỗ.", collocations: ["empty seat","half empty"], example: "Excuse me, is this empty seat next to you free?" },
      { word: "graphic design", ipa: "/ˈɡræf.ɪk dɪˈzaɪn/", pos: "noun", vietnamese: "thiết kế đồ họa", detailMeaning: "Ngành nghệ thuật kết hợp chữ, màu sắc và bố cục hình ảnh để truyền đạt thông điệp trực quan.", collocations: ["study graphic design","graphic design software"], example: "I am nineteen years old and study graphic design." },
      { word: "semester", ipa: "/səˈmes.tɚ/", pos: "noun", vietnamese: "học kỳ", detailMeaning: "Một học kỳ giảng dạy kéo dài khoảng bốn đến năm tháng trong năm học đại học hoặc cao đẳng.", collocations: ["fall semester","final semester"], example: "Is this your very first semester visiting our sunny city?" },
      { word: "major", ipa: "/ˈmeɪ.dʒɚ/", pos: "noun", vietnamese: "chuyên ngành học", detailMeaning: "Chuyên ngành đào tạo chính tại bậc đại học; dưới dạng tính từ nghĩa là trọng yếu hoặc quy mô lớn.", collocations: ["declare a major","major upgrade"], example: "My university major is international tourism." },
    ],
    grammarNotes: [
      {
        title: "Cấu trúc đề xuất / cho phép (Let us)",
        explanation: "Cụm \"Let us\" thường đi cùng động từ nguyên mẫu (V0 hoặc to-V) để kêu gọi phối hợp hành động hoặc nêu lợi ích hỗ trợ.",
        example: "Let us open our notebooks and enjoy our first lesson together.",
        sentenceId: "s_listen_rm_u2_intro_10",
      },
      {
        title: "Câu cầu khiến hướng dẫn trực tiếp (please sit)",
        explanation: "Mở đầu bằng động từ nguyên mẫu \"please sit...\" nhằm mời gọi, hướng dẫn thao tác từng bước hoặc đưa lời khuyên thực tế.",
        example: "Yes, please sit down, my name is Clara from Canada.",
        sentenceId: "s_listen_rm_u2_intro_2",
      },
    ],
    sentences: [
      { speaker: "Nam", text: "Excuse me, is this empty seat next to you free?", vietnamese: "Xin lỗi, chiếc ghế trống bên cạnh bạn còn chỗ chứ?", ipa: "/ɪkˈskjuːs miː, ɪz ðɪs ˈempti siːt nekst tuː juː friː?/" },
      { speaker: "Clara", text: "Yes, please sit down, my name is Clara from Canada.", vietnamese: "Vâng, mời bạn ngồi nhé, mình tên là Clara đến từ Canada.", ipa: "/jes, pliːz sɪt daʊn, maɪ neɪm ɪz ˈklærə frʌm ˈkænədə./" },
      { speaker: "Nam", text: "Nice to meet you Clara, I am Nam from Hue.", vietnamese: "Rất vui được gặp bạn Clara, mình là Nam đến từ Huế.", ipa: "/naɪs tuː miːt juː ˈklærə, aɪ æm næm frʌm hjuː./" },
      { speaker: "Clara", text: "How old are you Nam, and what is your major?", vietnamese: "Nam bao nhiêu tuổi rồi và chuyên ngành của bạn là gì?", ipa: "/haʊ oʊld ɑːr juː næm, ənd wʌt ɪz jɔːr ˈmeɪdʒər?/" },
      { speaker: "Nam", text: "I am nineteen years old and I study graphic design.", vietnamese: "Mình mười chín tuổi và mình theo học ngành thiết kế đồ họa.", ipa: "/aɪ æm ˈnaɪnˈtiːn jɪrz oʊld ənd aɪ ˈstʌdi ˈɡræfɪk dɪˈzaɪn./" },
      { speaker: "Clara", text: "That sounds exciting, I am twenty and study modern languages.", vietnamese: "Nghe thú vị thật đấy, mình hai mươi tuổi và học ngôn ngữ hiện đại.", ipa: "/ðæt saʊndz ɪkˈsaɪtɪŋ, aɪ æm ˈtwenti ənd ˈstʌdi ˈmɑːdərn ˈlæŋɡwədʒəz./" },
      { speaker: "Nam", text: "Is this your very first semester visiting our sunny city?", vietnamese: "Đây có phải học kỳ đầu tiên bạn tới thành phố đầy nắng này không?", ipa: "/ɪz ðɪs jɔːr ˈveri fɜːrst səˈmestər ˈvɪzɪtɪŋ ˈaʊər ˈsʌni ˈsɪti?/" },
      { speaker: "Clara", text: "Actually, my elder brother lives here, so I visited twice.", vietnamese: "Thực ra anh trai mình sống ở đây nên mình từng ghé hai lần rồi.", ipa: "/ˈækˌtʃuːəli, maɪ ˈeldər ˈbrʌðər lɪvz hiːr, soʊ aɪ ˈvɪzɪtɪd twaɪs./" },
      { speaker: "Nam", text: "Our English teacher Mr. Tuan just walked through the doorway.", vietnamese: "Thầy giáo tiếng Anh Tuấn của lớp mình vừa bước qua cửa rồi kìa.", ipa: "/ˈaʊər ˈɪŋɡlɪʃ ˈtiːtʃər ˈmɪstər twʌn dʒʌst wɔːkt θruː ðə ˈdɔːrˌweɪ./" },
      { speaker: "Clara", text: "Let us open our notebooks and enjoy our first lesson together.", vietnamese: "Chúng ta hãy mở vở ra và cùng học thật vui buổi đầu tiên nhé.", ipa: "/let ʌs ˈoʊpən ˈaʊər ˈnoʊtˌbʊks ənd ˌenˈdʒɔɪ ˈaʊər fɜːrst ˈlesən təˈɡeðər./" },
    ],
    quizzes: [
      {
        question: "Where does Clara come from?",
        options: [ "Australia", "England", "Singapore", "Canada" ],
        correctIndex: 3,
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
    accent: "en-US",
    tags: ["A1", "Shadowing", "Self Introduction", "Roadmap"],
    vocab: [
      { word: "introduce", ipa: "/ˌɪn.trəˈduːs/", pos: "verb", vietnamese: "giới thiệu", detailMeaning: "Giới thiệu tên tuổi hai người chưa quen biết nhau hoặc trình làng một dòng sản phẩm mới ra thị trường.", collocations: ["introduce yourself","introduce a new feature"], example: "Let me introduce myself to the whole group." },
      { word: "member", ipa: "/ˈmem.bɚ/", pos: "noun", vietnamese: "thành viên", detailMeaning: "Cá nhân đăng ký tham gia thẻ hội viên câu lạc bộ, phòng tập hoặc thành viên trong nhóm dự án.", collocations: ["team member","gym member"], example: "Everyone is a helpful member of our speaking club." },
      { word: "native tongue", ipa: "/ˈneɪ.t̬ɪv tʌŋ/", pos: "noun", vietnamese: "tiếng mẹ đẻ", detailMeaning: "Ngôn ngữ mẹ đẻ đầu tiên một người tiếp thu tự nhiên từ nhỏ trước khi học ngoại ngữ.", collocations: ["speak in your native tongue","preserve our native tongue"], example: "My native tongue is Vietnamese and I speak basic Japanese." },
      { word: "cheerful", ipa: "/ˈtʃɪr.fəl/", pos: "adj", vietnamese: "vui vẻ, cởi mở", detailMeaning: "Tươi tắn, vui vẻ và lan tỏa thái độ hòa nhã trong cách giao tiếp hằng ngày.", collocations: ["cheerful greeting","cheerful mood"], example: "Friends say I am cheerful, curious, and always ready to help." },
    ],
    grammarNotes: [
      {
        title: "Danh động từ V-ing sau giới từ (without feeling)",
        explanation: "Sau giới từ trong cụm \"without feeling\", động từ chuyển sang dạng V-ing để đóng vai trò như một danh từ chỉ hành động.",
        example: "My biggest personal goal is speaking English clearly without feeling shy.",
        sentenceId: "s_shadow_rm_u2_intro_8",
      },
      {
        title: "Động từ nguyên mẫu chỉ mục đích (to help)",
        explanation: "Cụm \"to help...\" trả lời câu hỏi \"để làm gì\", giải thích mục tiêu trực tiếp của hành động được nêu ở mệnh đề chính.",
        example: "People say I am cheerful, curious, and always ready to help.",
        sentenceId: "s_shadow_rm_u2_intro_6",
      },
    ],
    sentences: [
      { speaker: "Mai", text: "Good evening everyone, allow me to introduce myself to the club.", vietnamese: "Chào buổi tối mọi người, cho phép mình tự giới thiệu với câu lạc bộ.", ipa: "/ɡʊd ˈiːvnɪŋ ˈevriˌwʌn, əˈlaʊ miː tuː ˌɪntrəˈduːs ˌmaɪˈself tuː ðə klʌb./" },
      { speaker: "Mai", text: "My full name is Nguyen Ngoc Mai and friends call me Maya.", vietnamese: "Tên đầy đủ của mình là Nguyễn Ngọc Mai và bạn bè gọi mình là Maya.", ipa: "/maɪ fʊl neɪm ɪz nuˈjen ŋɒk maɪ ənd frendz kɔːl miː ˈmaɪə./" },
      { speaker: "Mai", text: "I am twenty-one years old and was born in Hai Phong.", vietnamese: "Mình hai mươi mốt tuổi và được sinh ra tại Hải Phòng.", ipa: "/aɪ æm ˈtwenti ˌwʌn jɪrz oʊld ənd wɑːz bɔːrn ɪn haɪ fɒŋ./" },
      { speaker: "Mai", text: "Right now I share a small bright apartment with two cousins.", vietnamese: "Hiện tại mình đang ở chung một căn hộ nhỏ sáng sủa với hai người em họ.", ipa: "/raɪt naʊ aɪ ʃer ə smɔːl braɪt əˈpɑːrtmənt wɪð tuː ˈkʌzənz./" },
      { speaker: "Mai", text: "My native tongue is Vietnamese and I speak basic Japanese too.", vietnamese: "Tiếng mẹ đẻ của mình là tiếng Việt và mình cũng nói được tiếng Nhật cơ bản.", ipa: "/maɪ ˈneɪtɪv tʌŋ ɪz ˌviːetnəˈmiːz ənd aɪ spiːk ˈbeɪsɪk ˌdʒæpəˈniːz tuː./" },
      { speaker: "Mai", text: "People say I am cheerful, curious, and always ready to help.", vietnamese: "Mọi người nhận xét mình vui vẻ, ham học hỏi và luôn sẵn sàng giúp đỡ.", ipa: "/ˈpiːpəl seɪ aɪ æm ˈtʃɪrfəl, ˈkjʊriəs, ənd ˈɔːlˌweɪz ˈredi tuː help./" },
      { speaker: "Mai", text: "In my free evenings, I practice spoken English with online partners.", vietnamese: "Vào các buổi tối rảnh rỗi, mình luyện nói tiếng Anh cùng bạn học trực tuyến.", ipa: "/ɪn maɪ friː ˈiːvnɪŋz, aɪ ˈpræktəs ˈspoʊkən ˈɪŋɡlɪʃ wɪð ˈɔːnˌlaɪn ˈpɑːrtnərz./" },
      { speaker: "Mai", text: "My biggest personal goal is speaking English clearly without feeling shy.", vietnamese: "Mục tiêu lớn nhất của mình là nói tiếng Anh rõ ràng mà không còn ngại ngùng.", ipa: "/maɪ ˈbɪɡəst ˈpɜːrsɪnəl ɡoʊl ɪz ˈspiːkɪŋ ˈɪŋɡlɪʃ ˈklɪrli wɪˈθaʊt ˈfiːlɪŋ ʃaɪ./" },
      { speaker: "Mai", text: "Thank you kindly for welcoming me as your newest club member.", vietnamese: "Xin chân thành cảm ơn các bạn đã đón nhận mình làm thành viên mới nhất.", ipa: "/θæŋk juː ˈkaɪndli fɔːr ˈwelkəmɪŋ miː æz jɔːr ˈnuːəst klʌb ˈmembər./" },
      { speaker: "Mai", text: "I look forward to chatting with all of you after snacks.", vietnamese: "Mình rất mong được trò chuyện cùng tất cả mọi người sau giờ ăn nhẹ.", ipa: "/aɪ lʊk ˈfɔːrwərd tuː ˈtʃætɪŋ wɪð ɔːl ʌv juː ˈæftər snæks./" },
    ],
    quizzes: [
      {
        question: "What nickname do Mai's friends use for her?",
        options: [ "Mia", "Mina", "Maya", "Mary" ],
        correctIndex: 2,
        explanation: "Mai mentions: 'My full name is Nguyen Ngoc Mai and friends call me Maya.'",
      },
      {
        question: "Who does Mai share her apartment with right now?",
        options: [ "Her parents", "Her younger brother", "Three college classmates", "Two cousins" ],
        correctIndex: 3,
        explanation: "Mai says: 'Right now I share a small bright apartment with two cousins.'",
      },
      {
        question: "What is Mai's biggest personal goal for English?",
        options: [ "Speaking clearly without feeling shy", "Teaching history abroad", "Translating long novels", "Passing a driving exam" ],
        correctIndex: 0,
        explanation: "Mai explains: 'My biggest personal goal is speaking English clearly without feeling shy.'",
      },
    ],
  },

  // Unit 3 Stage 4 (Dictation): Numbers, Age & Time
  {
    id: "listen_rm_u3_numbers",
    title: "Checking Age, Class Numbers & Opening Hours",
    category: "Daily Life",
    accent: "en-US",
    tags: ["A1", "Numbers", "Time", "Roadmap"],
    vocab: [
      { word: "beginner", ipa: "/bɪˈɡɪn.ɚ/", pos: "noun", vietnamese: "người mới bắt đầu", detailMeaning: "Người mới bắt đầu học kỹ năng ngoại ngữ, thể thao hay công nghệ ở mức nhập môn.", collocations: ["complete beginner","beginner level"], example: "I want to join the beginner swimming class on weekends." },
      { word: "membership", ipa: "/ˈmem.bɚ.ʃɪp/", pos: "noun", vietnamese: "tư cách hội viên", detailMeaning: "Quyền lợi và tư cách hội viên được hưởng ưu đãi định kỳ tại cơ sở dịch vụ hay nền tảng trực tuyến.", collocations: ["renew your membership","annual membership"], example: "Where should I drop off my membership form today?" },
      { word: "half past", ipa: "/hæf pæst/", pos: "phrase", vietnamese: "rưỡi (giờ hơn 30 phút)", detailMeaning: "Cách nói giờ hơn 30 phút so với giờ chẵn (ví dụ half past six nghĩa là sáu giờ rưỡi).", collocations: ["at half past seven","meet at half past"], example: "Our swimming pool opens at half past six on Saturdays." },
      { word: "second floor", ipa: "/ˈsek.ənd flɔːr/", pos: "noun", vietnamese: "tầng hai", detailMeaning: "Tầng lầu phía trên tầng trệt theo quy ước đếm tầng tại Mỹ hoặc tầng thứ hai của tòa nhà.", collocations: ["relocate to the second floor","on the second floor"], example: "Walk up to the second floor and knock on room twelve." },
    ],
    grammarNotes: [
      {
        title: "Câu hỏi xin hướng dẫn với \"should\"",
        explanation: "Cấu trúc đảo \"Where should I\" dùng để hỏi lịch sự xem bản thân cần làm gì hoặc nên xử lý ra sao theo đúng quy trình.",
        example: "Where should I drop off my membership paper form today?",
        sentenceId: "s_listen_rm_u3_numbers_8",
      },
      {
        title: "Cấu trúc want to + V0 (want to join)",
        explanation: "Động từ chỉ mong muốn/sở thích trong \"want to join\" kết hợp trực tiếp với động từ nguyên mẫu có \"to\" để nêu dự định hoặc thói quen yêu thích.",
        example: "Hi, I want to join the beginner swimming class on weekends.",
        sentenceId: "s_listen_rm_u3_numbers_2",
      },
    ],
    sentences: [
      { speaker: "Clerk", text: "Hello, welcome to Oak Community Center, how can I help you?", vietnamese: "Xin chào, chào mừng tới Trung tâm Cộng đồng Oak, tôi có thể giúp gì?", ipa: "/həˈloʊ, ˈwelkəm tuː oʊk kəˈmjuːnəti ˈsentər, haʊ kæn aɪ help juː?/" },
      { speaker: "Linh", text: "Hi, I want to join the beginner swimming class on weekends.", vietnamese: "Chào anh, em muốn đăng ký lớp bơi cơ bản vào cuối tuần ạ.", ipa: "/haɪ, aɪ wɑːnt tuː dʒɔɪn ðə bɪˈɡɪnər ˈswɪmɪŋ klæs ɑːn ˈwiːˌkendz./" },
      { speaker: "Clerk", text: "Sure, let me write down your age and mobile phone number.", vietnamese: "Được chứ, để anh ghi lại tuổi và số điện thoại di động của em.", ipa: "/ʃʊr, let miː raɪt daʊn jɔːr eɪdʒ ənd ˈmoʊbəl foʊn ˈnʌmbər./" },
      { speaker: "Linh", text: "I am seventeen years old and my number ends in eight-four-two.", vietnamese: "Em mười bảy tuổi và ba số cuối điện thoại là tám-bốn-hai ạ.", ipa: "/aɪ æm ˈsevənˈtiːn jɪrz oʊld ənd maɪ ˈnʌmbər endz ɪn eɪt fɔːr tuː./" },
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
        options: [ "Twelve students", "Sixteen students", "Fourteen students", "Seventeen students" ],
        correctIndex: 1,
        explanation: "The clerk notes: 'there are only sixteen students in the Saturday morning group.'",
      },
      {
        question: "When does the swimming pool open on Saturdays?",
        options: [ "At 8:00 AM", "At 7:15 AM", "At 6:30 AM", "At 9:00 AM" ],
        correctIndex: 2,
        explanation: "The clerk states: 'Our swimming pool opens at half past six.'",
      },
      {
        question: "Which room on the second floor collects the form?",
        options: [ "Room two", "Room twenty-four", "Room sixteen", "Room twelve" ],
        correctIndex: 3,
        explanation: "The clerk instructs: 'Walk up to the second floor and knock on room twelve.'",
      },
    ],
  },

  // Unit 4 Stage 4 (Dictation): Colors & Shapes
  {
    id: "listen_rm_u4_colors",
    title: "Picking Picture Frames, Colors & Shapes",
    category: "Lifestyle",
    accent: "en-US",
    tags: ["A1", "Colors", "Shapes", "Roadmap"],
    vocab: [
      { word: "square", ipa: "/skwer/", pos: "noun", vietnamese: "hình vuông", detailMeaning: "Hình vuông bốn cạnh bằng nhau hoặc quảng trường công cộng thoáng rộng giữa trung tâm thành phố.", collocations: ["public square","main square"], example: "We bought two square frames for our family photos." },
      { word: "rectangle", ipa: "/ˈrek.tæŋ.ɡəl/", pos: "noun", vietnamese: "hình chữ nhật", detailMeaning: "Hình học bốn cạnh có bốn góc vuông và các cặp cạnh đối song song bằng nhau.", collocations: ["draw a rectangle","long rectangle"], example: "The wooden mirror has a wide rectangle shape." },
      { word: "bright", ipa: "/braɪt/", pos: "adj", vietnamese: "tươi sáng, rực rỡ", detailMeaning: "Chan hòa ánh sáng, màu sắc rực rỡ tươi tắn hoặc sắc sảo nhanh trí.", collocations: ["bright sunlight","bright smile"], example: "Bright yellow cushions make the sofa look cheerful." },
      { word: "triangle", ipa: "/ˈtraɪ.æŋ.ɡəl/", pos: "noun", vietnamese: "hình tam giác", detailMeaning: "Hình học có ba cạnh và ba góc tạo thành chu vi khép kín.", collocations: ["right triangle","draw a triangle"], example: "The colorful paper flags are shaped like little triangles." },
    ],
    grammarNotes: [
      {
        title: "Động từ khuyết thiếu chỉ nghĩa vụ / lời khuyên (Should)",
        explanation: "Cụm \"Should we\" dùng \"Should\" để nêu khuyến nghị hợp lý, nhắc nhở quy định bắt buộc hoặc bày tỏ nhu cầu cần thiết.",
        example: "Should we also grab red and orange markers for the poster?",
        sentenceId: "s_listen_rm_u4_colors_7",
      },
      {
        title: "Cấu trúc đề xuất / cho phép (Let's)",
        explanation: "Cụm \"Let's\" thường đi cùng động từ nguyên mẫu (V0 hoặc to-V) để kêu gọi phối hợp hành động hoặc nêu lợi ích hỗ trợ.",
        example: "Let's pick a thin silver rectangle for our class photo instead.",
        sentenceId: "s_listen_rm_u4_colors_6",
      },
    ],
    sentences: [
      { speaker: "Tuan", text: "Look at these colorful picture frames on the craft store shelf.", vietnamese: "Hãy nhìn những khung ảnh đầy màu sắc trên kệ cửa hàng thủ công này xem.", ipa: "/lʊk æt ðiːz ˈkʌlərfəl ˈpɪktʃər freɪmz ɑːn ðə kræft stɔːr ʃelf./" },
      { speaker: "Vy", text: "I love the round white frame next to the navy blue square.", vietnamese: "Mình thích khung tròn màu trắng cạnh chiếc khung vuông xanh đậm kia kìa.", ipa: "/aɪ lʌv ðə raʊnd waɪt freɪm nekst tuː ðə ˈneɪvi bluː skwer./" },
      { speaker: "Tuan", text: "What about a bright yellow star frame for your sister's desk?", vietnamese: "Hay là chọn một khung hình ngôi sao vàng tươi cho bàn học em gái cậu?", ipa: "/wʌt əˈbaʊt ə braɪt ˈjeloʊ stɑːr freɪm fɔːr jɔːr ˈsɪstərz desk?/" },
      { speaker: "Vy", text: "She prefers soft green or pale pink over strong yellow colors.", vietnamese: "Con bé thích xanh lá nhạt hoặc hồng phấn hơn màu vàng chói.", ipa: "/ʃiː prəˈfɜːrz sɑːft ɡriːn ɔːr peɪl pɪŋk ˈoʊvər strɔːŋ ˈjeloʊ ˈkʌlərz./" },
      { speaker: "Tuan", text: "Look up high, that giant wooden triangle holds three travel postcards.", vietnamese: "Nhìn lên cao kìa, khung tam giác gỗ lớn kia kẹp được ba tấm bưu thiếp du lịch đấy.", ipa: "/lʊk ʌp haɪ, ðæt ˈdʒaɪənt ˈwʊdən ˈtraɪˌæŋɡəl hoʊldz θriː ˈtrævəl ˈpoʊstˌkɑːrdz./" },
      { speaker: "Vy", text: "Let's pick a thin silver rectangle for our class photo instead.", vietnamese: "Thay vào đó tụi mình chọn khung chữ nhật bạc mảnh cho ảnh lớp đi.", ipa: "/lets pɪk ə θɪn ˈsɪlvər ˈrektæŋɡəl fɔːr ˈaʊər klæs ˈfoʊˌtoʊ ˌɪnˈsted./" },
      { speaker: "Tuan", text: "Should we also grab red and orange markers for the poster?", vietnamese: "Tụi mình có nên lấy thêm bút lông đỏ và cam để vẽ áp phích không?", ipa: "/ʃʊd wiː ˈɔːlsoʊ ɡræb red ənd ˈɔːrəndʒ ˈmɑːrkərz fɔːr ðə ˈpoʊstər?/" },
      { speaker: "Vy", text: "Good idea, dark purple ink will stand out cleanly against white paper.", vietnamese: "Ý hay đấy, mực tím đậm sẽ nổi bật rõ ràng trên nền giấy trắng.", ipa: "/ɡʊd aɪˈdiːə, dɑːrk ˈpɜːrpəl ɪŋk wɪl stænd aʊt ˈkliːnli əˈɡenst waɪt ˈpeɪpər./" },
      { speaker: "Tuan", text: "Let me carry the brown paper shopping bag to the checkout desk.", vietnamese: "Để mình xách chiếc túi giấy nâu tới quầy thanh toán nhé.", ipa: "/let miː ˈkæri ðə braʊn ˈpeɪpər ˈʃɑːpɪŋ bæɡ tuː ðə ˈtʃeˌkaʊt desk./" },
      { speaker: "Vy", text: "Every oval ribbon badge near the register looks cute as well.", vietnamese: "Mấy huy hiệu ruy băng hình bầu dục cạnh máy tính tiền cũng dễ thương ghê.", ipa: "/ˈevəri ˈoʊvəl ˈrɪbən bædʒ nɪr ðə ˈredʒɪstər lʊks kjuːt æz wel./" },
    ],
    quizzes: [
      {
        question: "What colors does Vy's sister prefer?",
        options: [ "Soft green or pale pink", "Bright red and orange", "Black and silver", "Dark brown and gray" ],
        correctIndex: 0,
        explanation: "Vy explains: 'She prefers soft green or pale pink over strong yellow colors.'",
      },
      {
        question: "Which frame do Tuan and Vy pick for their class photo?",
        options: [ "A giant wooden triangle", "A thin silver rectangle", "A bright yellow star", "A heavy gold circle" ],
        correctIndex: 1,
        explanation: "Vy suggests: 'Let's pick a thin silver rectangle for our class photo instead.'",
      },
      {
        question: "Which ink color will stand out against white paper?",
        options: [ "Pale yellow", "Light pink", "Dark purple", "Cream white" ],
        correctIndex: 2,
        explanation: "Vy points out: 'dark purple ink will stand out cleanly against white paper.'",
      },
    ],
  },

  // Unit 4 Stage 5 (Shadowing): Colors & Shapes
  {
    id: "shadow_rm_u4_colors",
    title: "Painting Geometric Shapes in Art Class",
    category: "Education",
    accent: "en-US",
    tags: ["A1", "Shadowing", "Colors", "Shapes", "Roadmap"],
    vocab: [
      { word: "circle", ipa: "/ˈsɜːr.kəl/", pos: "noun", vietnamese: "hình tròn", detailMeaning: "Hình học tròn khép kín hoặc vòng tròn kết nối xã hội gồm bạn bè thân thiết cùng sở thích.", collocations: ["draw a circle","social circle"], example: "Draw a neat blue circle in the middle of the page." },
      { word: "pattern", ipa: "/ˈpæt̬.ɚn/", pos: "noun", vietnamese: "hoa văn, họa tiết", detailMeaning: "Họa tiết hoa văn lặp lại trên vải vóc hoặc quy luật lặp lại của dữ liệu hành vi.", collocations: ["floral pattern","traffic pattern"], example: "The quilt uses a repeating diamond pattern." },
      { word: "shade", ipa: "/ʃeɪd/", pos: "noun", vietnamese: "sắc độ màu", detailMeaning: "Sắc độ đậm nhạt tinh tế của một gam màu sơn, vải vóc hoặc bóng râm mát tránh nắng.", collocations: ["lighter shade","sit in the shade"], example: "Mix white paint to get a lighter shade of blue." },
      { word: "border", ipa: "/ˈbɔːr.dɚ/", pos: "noun", vietnamese: "đường viền", detailMeaning: "Đường viền trang trí bao quanh tranh ảnh, khăn trải hoặc ranh giới hành chính giữa hai khu vực.", collocations: ["painted border","cross the border"], example: "Add a thin gold border around the poster." },
    ],
    grammarNotes: [
      {
        title: "Câu cầu khiến hướng dẫn trực tiếp (Use a flat)",
        explanation: "Mở đầu bằng động từ nguyên mẫu \"Use a flat...\" nhằm mời gọi, hướng dẫn thao tác từng bước hoặc đưa lời khuyên thực tế.",
        example: "Use a flat brush to paint a tall gray rectangle below the horizon.",
        sentenceId: "s_shadow_rm_u4_colors_5",
      },
      {
        title: "Thì Tương lai đơn công bố kế hoạch (will give)",
        explanation: "Dùng \"will give\" để đưa ra cam kết hỗ trợ ngay lúc giao tiếp, công bố mốc vận hành tiếp theo hoặc nêu dự báo chắc chắn.",
        example: "Light purple shadows will give every oval stone a realistic curve.",
        sentenceId: "s_shadow_rm_u4_colors_8",
      },
    ],
    sentences: [
      { speaker: "Coach", text: "Today in studio class we are mixing bright primary paint colors.", vietnamese: "Hôm nay trong lớp vẽ chúng ta sẽ pha các màu cơ bản tươi sáng.", ipa: "/təˈdeɪ ɪn ˈstuːdiˌoʊ klæs wiː ɑːr ˈmɪksɪŋ braɪt ˈpraɪˌmeri peɪnt ˈkʌlərz./" },
      { speaker: "Coach", text: "First, draw one large orange circle in the center of your canvas.", vietnamese: "Đầu tiên, hãy vẽ một hình tròn cam lớn ngay giữa khung toan của bạn.", ipa: "/fɜːrst, drɔː wʌn lɑːrdʒ ˈɔːrəndʒ ˈsɜːrkəl ɪn ðə ˈsentər ʌv jɔːr ˈkænvəs./" },
      { speaker: "Coach", text: "Around that sun shape, sketch four small green triangles pointing outward.", vietnamese: "Xung quanh hình mặt trời đó, phác bốn tam giác xanh lá nhỏ hướng ra ngoài.", ipa: "/ərˈaʊnd ðæt sʌn ʃeɪp, sketʃ fɔːr smɔːl ɡriːn ˈtraɪˌæŋɡəlz ˈpɔɪntɪŋ ˈaʊtwərd./" },
      { speaker: "Coach", text: "Combine blue and yellow slowly until you see a fresh leaf green.", vietnamese: "Trộn từ từ xanh dương với vàng cho tới khi thấy sắc xanh lá non tươi tắn.", ipa: "/ˈkɑːmbaɪn bluː ənd ˈjeloʊ ˈsloʊli ənˈtɪl juː siː ə freʃ liːf ɡriːn./" },
      { speaker: "Coach", text: "Use a flat brush to paint a tall gray rectangle below the horizon.", vietnamese: "Dùng cọ dẹt tô một hình chữ nhật xám cao phía dưới đường chân trời.", ipa: "/juːz ə flæt brʌʃ tuː peɪnt ə tɔːl ɡreɪ ˈrektæŋɡəl bɪˈloʊ ðə hərˈaɪzən./" },
      { speaker: "Coach", text: "Add tiny black dots and silver lines to create a lively pattern.", vietnamese: "Thêm các chấm đen nhỏ và đường kẻ bạc để tạo họa tiết sinh động.", ipa: "/æd ˈtaɪni blæk dɑːts ənd ˈsɪlvər laɪnz tuː kriˈeɪt ə ˈlaɪvli ˈpætərn./" },
      { speaker: "Coach", text: "Keep your dark red square neat along the bottom corner border.", vietnamese: "Giữ hình vuông đỏ sẫm gọn gàng dọc theo đường viền góc dưới nhé.", ipa: "/kiːp jɔːr dɑːrk red skwer niːt əˈlɔːŋ ðə ˈbɑːtəm ˈkɔːrnər ˈbɔːrdər./" },
      { speaker: "Coach", text: "Light purple shadows will give every oval stone a realistic curve.", vietnamese: "Đổ bóng tím nhạt sẽ giúp từng viên đá bầu dục trông cong chân thực hơn.", ipa: "/laɪt ˈpɜːrpəl ˈʃæˌdoʊz wɪl ɡɪv ˈevəri ˈoʊvəl stoʊn ə ˌriːəˈlɪstɪk kɜːrv./" },
      { speaker: "Coach", text: "Clean your narrow round brushes inside cool clear water right away.", vietnamese: "Rửa sạch ngay cọ đầu tròn mảnh của bạn trong nước mát trong nhé.", ipa: "/kliːn jɔːr ˈneroʊ raʊnd ˈbrʌʃɪz ˌɪnˈsaɪd kuːl klɪr ˈwɔːtər raɪt əˈweɪ./" },
      { speaker: "Coach", text: "Soon your colorful geometric collage will dry completely for exhibition.", vietnamese: "Chẳng mấy chốc bức tranh ghép hình học rực rỡ sẽ khô ráo để trưng bày.", ipa: "/suːn jɔːr ˈkʌlərfəl ˌdʒiːəˈmetrɪk kəˈlɑːʒ wɪl draɪ kəmˈpliːtli fɔːr ˌeksəˈbɪʃən./" },
    ],
    quizzes: [
      {
        question: "What shape should students draw in the center of the canvas first?",
        options: [ "A tall gray rectangle", "Four blue stars", "A dark red square", "A large orange circle" ],
        correctIndex: 3,
        explanation: "The teacher directs: 'First, draw one large orange circle in the center of your canvas.'",
      },
      {
        question: "Which two colors make a fresh leaf green?",
        options: [ "Blue and yellow", "Red and yellow", "Purple and orange", "Black and white" ],
        correctIndex: 0,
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
    accent: "en-GB",
    tags: ["A1", "Family", "Relatives", "Roadmap"],
    vocab: [
      { word: "grandmother", ipa: "/ˈɡræn.mʌð.ɚ/", pos: "noun", vietnamese: "bà nội / bà ngoại", detailMeaning: "Bà nội hoặc bà ngoại, người giữ gìn nhiều ký ức gia đình và công thức nấu ăn truyền thống.", collocations: ["maternal grandmother","grandmother's recipe"], example: "Come sit on the couch and browse my grandmother's album." },
      { word: "cousin", ipa: "/ˈkʌz.ən/", pos: "noun", vietnamese: "anh/chị/em họ", detailMeaning: "Anh chị em họ con chú, bác, cô, dì hoặc cậu mợ trong đại gia đình.", collocations: ["first cousin","visit my cousin"], example: "My cousin stays at our house every summer holiday." },
      { word: "siblings", ipa: "/ˈsɪb.lɪŋz/", pos: "noun", vietnamese: "anh chị em ruột", detailMeaning: "Anh chị em ruột sinh ra trong cùng một gia đình.", collocations: ["older siblings","close to my siblings"], example: "How many siblings does your father actually have?" },
      { word: "relatives", ipa: "/ˈrel.ə.tɪvz/", pos: "noun", vietnamese: "họ hàng, người thân", detailMeaning: "Ông bà, cô dì chú bác và anh em họ hàng có quan hệ huyết thống hoặc thông gia trong gia đình.", collocations: ["visit relatives","close relatives"], example: "All our relatives gather together during Lunar New Year." },
    ],
    grammarNotes: [
      {
        title: "Câu cầu khiến hướng dẫn trực tiếp (Come sit on)",
        explanation: "Mở đầu bằng động từ nguyên mẫu \"Come sit on...\" nhằm mời gọi, hướng dẫn thao tác từng bước hoặc đưa lời khuyên thực tế.",
        example: "Come sit on the couch and browse my grandmother's photo album.",
        sentenceId: "s_listen_rm_u5_family_1",
      },
      {
        title: "Hiện tại đơn diễn tả lịch trình / thói quen (Who is the)",
        explanation: "Thì Hiện tại đơn trong \"Who is the...\" diễn đạt sự kiện lặp lại định kỳ, thời gian biểu mở cổng đăng ký cố định hoặc hỏi thăm thói quen.",
        example: "Who is the smiling young man holding a guitar beside your mother?",
        sentenceId: "s_listen_rm_u5_family_2",
      },
    ],
    sentences: [
      { speaker: "An", text: "Come sit on the couch and browse my grandmother's photo album.", vietnamese: "Lại đây ngồi lên ghế sofa xem cuốn ảnh gia đình của bà tớ nè.", ipa: "/kʌm sɪt ɒn ðə kaʊtʃ ənd braʊz maɪ ˈɡrændˌmʌðəz ˈfəʊˌtəʊ ˈælbəm./" },
      { speaker: "Ben", text: "Who is the smiling young man holding a guitar beside your mother?", vietnamese: "Anh chàng trẻ đang cười ôm đàn guitar cạnh mẹ cậu là ai thế?", ipa: "/huː ɪz ðə ˈsmaɪlɪŋ jʌŋ mæn ˈhəʊldɪŋ ə ɡɪˈtɑː bɪˈsaɪd jɔː ˈmʌðə?/" },
      { speaker: "An", text: "That is my uncle Hung when he studied music in Saigon.", vietnamese: "Đó là chú Hùng nhà tớ hồi chú ấy học nhạc ở Sài Gòn đấy.", ipa: "/ðæt ɪz maɪ ˈʌŋkəl hʌŋ wen hiː ˈstʌdid ˈmjuːzɪk ɪn ˌsaɪˈɡɒn./" },
      { speaker: "Ben", text: "Your younger sister looks identical to your aunt in this picture.", vietnamese: "Em gái cậu trông giống hệt dì cậu trong tấm ảnh này luôn.", ipa: "/jɔː ˈjʌŋɡə ˈsɪstə lʊks aɪˈdentɪkəl tuː jɔː ænt ɪn ðɪs ˈpɪktʃə./" },
      { speaker: "An", text: "Everyone tells us my little daughter shares her curly hair too.", vietnamese: "Ai cũng bảo con gái nhỏ nhà tớ cũng giống mái tóc xoăn của dì ấy.", ipa: "/ˈevriˌwʌn telz ʌs maɪ ˈlɪtəl ˈdɔːtə ʃeəz hɜː ˈkɜːli heə tuː./" },
      { speaker: "Ben", text: "How many siblings does your father actually have in his family?", vietnamese: "Thực ra bố cậu có tất cả bao nhiêu anh chị em ruột vậy?", ipa: "/haʊ ˈmeni ˈsɪblɪŋz dʌz jɔː ˈfɑːðə ˈækˌtʃuːəli hæv ɪn hɪz ˈfæməli?/" },
      { speaker: "An", text: "My father has two elder brothers and one sweet younger sister.", vietnamese: "Bố tớ có hai người anh trai lớn và một cô em gái dễ thương.", ipa: "/maɪ ˈfɑːðə hæz tuː ˈeldə ˈbrʌðəz ənd wʌn swiːt ˈjʌŋɡə ˈsɪstə./" },
      { speaker: "Ben", text: "Do your cousins visit your grandparents every sunny summer holiday?", vietnamese: "Mấy anh chị em họ có về thăm ông bà mỗi dịp nghỉ hè nắng đẹp không?", ipa: "/duː jɔː ˈkʌzənz ˈvɪzɪt jɔː ˈɡrændˌperənts ˈevəri ˈsʌni ˈsʌmə ˈhɒləˌdeɪ?/" },
      { speaker: "An", text: "Yes, we bake mooncakes and play board games with all our relatives.", vietnamese: "Có chứ, tụi tớ làm bánh trung thu và chơi cờ cùng hết thảy họ hàng.", ipa: "/jes, wiː beɪk ˈmuːnˌkeɪks ənd pleɪ bɔːd ɡeɪmz wɪð ɔːl ˈaʊə ˈrelətɪvz./" },
      { speaker: "Ben", text: "You are so lucky to share such warm memories with your loved ones.", vietnamese: "Cậu thật may mắn khi có biết bao kỷ niệm ấm áp bên những người thương yêu.", ipa: "/juː ɑː səʊ ˈlʌki tuː ʃeə sʌtʃ wɔːm ˈmeməriz wɪð jɔː lʌvd wʌnz./" },
    ],
    quizzes: [
      {
        question: "Who is holding a guitar beside An's mother in the photo?",
        options: [ "An's grandfather", "Ben's older cousin", "An's uncle Hung", "An's younger brother" ],
        correctIndex: 2,
        explanation: "An explains: 'That is my uncle Hung when he studied music in Saigon.'",
      },
      {
        question: "How many brothers and sisters does An's father have?",
        options: [ "He is an only child", "One brother and two sisters", "Three elder sisters", "Two brothers and one sister" ],
        correctIndex: 3,
        explanation: "An answers: 'My father has two elder brothers and one sweet younger sister.'",
      },
      {
        question: "What do the relatives do together during summer visits?",
        options: [ "Bake mooncakes and play board games", "Repair antique clocks", "Go mountain climbing alone", "Paint the backyard fence" ],
        correctIndex: 0,
        explanation: "An mentions: 'we bake mooncakes and play board games with all our relatives.'",
      },
    ],
  },

  // Unit 6 Stage 4 (Dictation): Daily Routines
  {
    id: "listen_rm_u6_daily",
    title: "My Peaceful Weekday Morning Routine",
    category: "Daily Life",
    accent: "en-AU",
    tags: ["A1", "Daily Routine", "Habits", "Roadmap"],
    vocab: [
      { word: "alarm", ipa: "/əˈlɑːm/", pos: "noun", vietnamese: "chuông báo thức", detailMeaning: "Đồng hồ hoặc tín hiệu âm thanh cài đặt để báo thức vào buổi sáng hoặc cảnh báo sự cố khẩn cấp.", collocations: ["set an alarm","alarm goes off"], example: "My bedside alarm rings gently at six o'clock." },
      { word: "curtains", ipa: "/ˈkɜː.tənz/", pos: "noun", vietnamese: "rèm cửa sổ", detailMeaning: "Tấm vải treo trước khung cửa sổ để chắn nắng, giữ ấm phòng và bảo đảm sự riêng tư.", collocations: ["draw the curtains","heavy curtains"], example: "I open the curtains right away and drink a tall glass of water." },
      { word: "shuttle", ipa: "/ˈʃʌt.əl/", pos: "noun", vietnamese: "xe buýt trung chuyển", detailMeaning: "Xe trung chuyển chạy tuyến ngắn cố định giữa sân bay, bãi xe và khu vực nhà ga hoặc khách sạn.", collocations: ["airport shuttle","complimentary shuttle bus"], example: "We catch our neighborhood shuttle at seven forty every morning." },
      { word: "flashcards", ipa: "/ˈflæʃ.kɑːdz/", pos: "noun", vietnamese: "thẻ ghi nhớ từ vựng", detailMeaning: "Bộ thẻ học từ vựng hai mặt giúp ghi nhớ mặt chữ, phát âm và ngữ nghĩa bằng lặp lại ngắt quãng.", collocations: ["review flashcards","digital flashcards"], example: "After dinner I wash the dishes and review ten flashcards." },
    ],
    grammarNotes: [
      {
        title: "Danh động từ V-ing sau giới từ (After brushing)",
        explanation: "Sau giới từ trong cụm \"After brushing\", động từ chuyển sang dạng V-ing để đóng vai trò như một danh từ chỉ hành động.",
        example: "After brushing my teeth, I wash my face and comb my neat hair.",
        sentenceId: "s_listen_rm_u6_daily_3",
      },
      {
        title: "Liên từ tương phản / nhượng bộ (while)",
        explanation: "Từ nối \"while\" liên kết hai ý có tính đối chiếu hoặc phương án thay thế, giúp câu giao tiếp mạch lạc và sắc nét hơn.",
        example: "My sister gets dressed while listening to cheerful morning news.",
        sentenceId: "s_listen_rm_u6_daily_6",
      },
    ],
    sentences: [
      { speaker: "Huy", text: "Usually my bedside alarm rings softly at quarter to six each weekday.", vietnamese: "Thường thì đồng hồ báo thức đầu giường reo nhẹ lúc sáu giờ kém mười lăm ngày thường.", ipa: "/ˈjuːʒəwəli maɪ ˈbedˌsaɪd əˈlɑːm rɪŋz ˈsɔːftli æt ˈkwɔːtə tuː sɪks iːtʃ ˈwiːkˌdeɪ./" },
      { speaker: "Huy", text: "I open the curtains right away and drink a tall glass of water.", vietnamese: "Tôi kéo rèm ngay lập tức và uống một ly nước lọc đầy.", ipa: "/aɪ ˈəʊpən ðə ˈkɜːtənz raɪt əˈweɪ ənd drɪŋk ə tɔːl ɡlæs ʌv ˈwɔːtə./" },
      { speaker: "Huy", text: "After brushing my teeth, I wash my face and comb my neat hair.", vietnamese: "Sau khi đánh răng xong, tôi rửa mặt và chải tóc gọn gàng.", ipa: "/ˈæftə ˈbrʌʃɪŋ maɪ tiːθ, aɪ wɒʃ maɪ feɪs ənd kəʊm maɪ niːt heə./" },
      { speaker: "Huy", text: "Next, I jog around the quiet neighborhood park for twenty minutes.", vietnamese: "Tiếp theo, tôi chạy bộ quanh công viên khu phố yên tĩnh khoảng hai mươi phút.", ipa: "/nekst, aɪ dʒɒɡ əˈaʊnd ðə ˈkwaɪət ˈneɪbəˌhʊd pɑːk fɔː ˈtwenti ˈmɪnəts./" },
      { speaker: "Huy", text: "At seven sharp I cook scrambled eggs and toast whole-wheat bread.", vietnamese: "Đúng bảy giờ tôi chiên trứng bác và nướng bánh mì nguyên cám.", ipa: "/æt ˈsevən ʃɑːp aɪ kʊk ˈskræmbəld eɡz ənd təʊst həʊl wiːt bred./" },
      { speaker: "Huy", text: "My sister gets dressed while listening to cheerful morning news.", vietnamese: "Em gái tôi thay quần áo trong lúc nghe bản tin buổi sáng vui vẻ.", ipa: "/maɪ ˈsɪstə ɡets drest waɪl ˈlɪsənɪŋ tuː ˈtʃɪəfəl ˈmɔːnɪŋ nuːz./" },
      { speaker: "Huy", text: "We leave the house at seven forty and catch our neighborhood shuttle.", vietnamese: "Hai anh em rời nhà lúc bảy giờ bốn mươi để bắt xe buýt tuyến khu phố.", ipa: "/wiː liːv ðə haʊs æt ˈsevən ˈfɔːti ənd kætʃ ˈaʊə ˈneɪbəˌhʊd ˈʃʌtəl./" },
      { speaker: "Huy", text: "Around noon I eat homemade lunch and rest briefly at my desk.", vietnamese: "Tầm trưa tôi ăn cơm hộp mang theo và nghỉ ngơi chốc lát tại bàn.", ipa: "/əˈaʊnd nuːn aɪ iːt ˈhəʊmˈmeɪd lʌntʃ ənd rest ˈbriːfli æt maɪ desk./" },
      { speaker: "Huy", text: "After dinner I always wash the dishes and review ten flashcards.", vietnamese: "Sau bữa tối tôi luôn rửa bát đĩa và ôn tập mười thẻ từ vựng.", ipa: "/ˈæftə ˈdɪnə aɪ ˈɔːlˌweɪz wɒʃ ðə ˈdɪʃəz ənd ˌriːˈvjuː ten ˈflæʃˌkɑːdz./" },
      { speaker: "Huy", text: "Finally, I read a paperback book and fall asleep before ten thirty.", vietnamese: "Cuối cùng tôi đọc vài trang sách giấy và đi ngủ trước mười giờ rưỡi.", ipa: "/ˈfaɪnəli, aɪ riːd ə ˈpeɪpəˌbæk bʊk ənd fɔːl əˈsliːp bɪˈfɔː ten ˈθɜːˌdiː./" },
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
        options: [ "Writing long essays", "Practicing guitar chords", "Watching action movies", "Reviewing ten flashcards" ],
        correctIndex: 3,
        explanation: "Huy states: 'After dinner I always wash the dishes and review ten flashcards.'",
      },
    ],
  },

  // Unit 6 Stage 5 (Shadowing): Daily Verbs
  {
    id: "shadow_rm_u6_daily",
    title: "Evening Chores & Relaxing Habits",
    category: "Lifestyle",
    accent: "en-GB",
    tags: ["A1", "Shadowing", "Daily Habits", "Roadmap"],
    vocab: [
      { word: "laundry", ipa: "/ˈlɒn.dri/", pos: "noun", vietnamese: "quần áo giặt ủi", detailMeaning: "Quần áo bẩn cần giặt giũ, dịch vụ giặt là tại khách sạn hoặc đống đồ sạch vừa phơi xong.", collocations: ["do the laundry","laundry basket"], example: "We fold clean laundry together on Wednesday nights." },
      { word: "sweep", ipa: "/swiːp/", pos: "verb", vietnamese: "quét dọn", detailMeaning: "Dùng chổi quét sạch bụi rác trên sàn nhà hoặc sân hiên; nghĩa rộng là rà soát toàn diện.", collocations: ["sweep the floor","clean sweep"], example: "I sweep the kitchen floor right after cooking dinner." },
      { word: "slippers", ipa: "/ˈslɪp.ɚz/", pos: "noun", vietnamese: "dép đi trong nhà", detailMeaning: "Đôi dép mềm mang đi trong nhà hoặc dép vải chuẩn bị sẵn trong phòng khách sạn.", collocations: ["hotel slippers","warm slippers"], example: "I take off my work shoes and put on comfortable slippers." },
      { word: "switch off", ipa: "/swɪtʃ ɒf/", pos: "verb", vietnamese: "tắt (đèn/thiết bị)", detailMeaning: "Tắt công tắc đèn thiết bị; trong tâm lý học nghĩa là tạm ngắt suy nghĩ công việc để đầu óc nghỉ ngơi.", collocations: ["switch off at night","switch off notifications"], example: "Switch off bright screens thirty minutes before bed." },
    ],
    grammarNotes: [
      {
        title: "Liên từ tương phản / nhượng bộ (while)",
        explanation: "Từ nối \"while\" liên kết hai ý có tính đối chiếu hoặc phương án thay thế, giúp câu giao tiếp mạch lạc và sắc nét hơn.",
        example: "My husband waters our balcony herbs while I chop fresh salad greens.",
        sentenceId: "s_shadow_rm_u6_daily_3",
      },
      {
        title: "Danh động từ V-ing sau giới từ (Before packing)",
        explanation: "Sau giới từ trong cụm \"Before packing\", động từ chuyển sang dạng V-ing để đóng vai trò như một danh từ chỉ hành động.",
        example: "Before packing my backpack for tomorrow, I write down three priority tasks.",
        sentenceId: "s_shadow_rm_u6_daily_8",
      },
    ],
    sentences: [
      { speaker: "Thao", text: "Getting home around five thirty gives me plenty of peaceful evening time.", vietnamese: "Về đến nhà tầm năm giờ rưỡi giúp tôi có thật nhiều thời gian buổi tối thảnh thơi.", ipa: "/ˈɡetɪŋ həʊm əˈaʊnd faɪv ˈθɜːˌdiː ɡɪvz miː ˈplenti ʌv ˈpiːsfəl ˈiːvnɪŋ taɪm./" },
      { speaker: "Thao", text: "First I take off my work shoes and put on comfortable cotton slippers.", vietnamese: "Đầu tiên tôi cởi giày đi làm và xỏ đôi dép bông êm ái.", ipa: "/fɜːst aɪ teɪk ɔːf maɪ wɜːk ʃuːz ənd pʊt ɒn ˈkʌmfətəbəl ˈkɒtən ˈslɪpəz./" },
      { speaker: "Thao", text: "My husband waters our balcony herbs while I chop fresh salad greens.", vietnamese: "Chồng tôi tưới mấy chậu rau thơm ban công trong khi tôi thái rau xà lách tươi.", ipa: "/maɪ ˈhʌzbənd ˈwɔːtəz ˈaʊə ˈbælkəni ɜːbz waɪl aɪ tʃɒp freʃ ˈsæləd ɡriːnz./" },
      { speaker: "Thao", text: "After dinner we rinse every plate and wipe down the dining table.", vietnamese: "Ăn xong chúng tôi tráng sạch bát đĩa và lau gọn mặt bàn ăn.", ipa: "/ˈæftə ˈdɪnə wiː rɪns ˈevəri pleɪt ənd waɪp daʊn ðə ˈdaɪnɪŋ ˈteɪbəl./" },
      { speaker: "Thao", text: "On Tuesdays and Fridays we fold clean laundry in the living room.", vietnamese: "Vào tối Thứ Ba và Thứ Sáu chúng tôi gấp quần áo sạch ngoài phòng khách.", ipa: "/ɒn ˈtuːzˌdeɪz ənd ˈfraɪdiz wiː fəʊld kliːn ˈlɔːndri ɪn ðə ˈlɪvɪŋ ruːm./" },
      { speaker: "Thao", text: "Before eight o'clock I sweep the wooden hallway and take out trash.", vietnamese: "Trước tám giờ tối tôi quét dọn hành lang gỗ và mang túi rác ra ngoài.", ipa: "/bɪˈfɔː eɪt əˈklɒk aɪ swiːp ðə ˈwʊdən ˈhɔːlˌweɪ ənd teɪk aʊt træʃ./" },
      { speaker: "Thao", text: "Then I brew warm chamomile tea and call my parents for ten minutes.", vietnamese: "Sau đó tôi pha trà hoa cúc ấm và gọi hỏi thăm bố mẹ mười phút.", ipa: "/ðen aɪ bruː wɔːm ˌkæməˈmaɪl tiː ənd kɔːl maɪ ˈperənts fɔː ten ˈmɪnəts./" },
      { speaker: "Thao", text: "Before packing my backpack for tomorrow, I write down three priority tasks.", vietnamese: "Trước khi soạn balo cho ngày mai, tôi ghi chú ba đầu việc ưu tiên.", ipa: "/bɪˈfɔː ˈpækɪŋ maɪ ˈbækˌpæk fɔː təˈmɒˌrəʊ, aɪ raɪt daʊn θriː praɪˈɔːrəti tæsks./" },
      { speaker: "Thao", text: "I switch off phone alerts early so my tired eyes can truly rest.", vietnamese: "Tôi tắt thông báo điện thoại sớm để đôi mắt mỏi mệt được thực sự nghỉ ngơi.", ipa: "/aɪ swɪtʃ ɔːf fəʊn əˈlɜːts ˈɜːli səʊ maɪ ˈtaɪəd aɪz kæn ˈtruːli rest./" },
      { speaker: "Thao", text: "Keeping calm evening habits makes every single morning start much smoother.", vietnamese: "Duy trì thói quen buổi tối thư thái giúp mỗi sáng thức dậy nhẹ nhàng hơn hẳn.", ipa: "/ˈkiːpɪŋ kɑːm ˈiːvnɪŋ ˈhæbəts meɪks ˈevəri ˈsɪŋɡəl ˈmɔːnɪŋ stɑːt mʌtʃ ˈsmuːðə./" },
    ],
    quizzes: [
      {
        question: "What does Thao's husband do when they prepare dinner?",
        options: [ "He waters the balcony herbs", "He sweeps the hallway", "He folds the clean laundry", "He walks the family dog" ],
        correctIndex: 0,
        explanation: "Thao mentions: 'My husband waters our balcony herbs while I chop fresh salad greens.'",
      },
      {
        question: "Which days do they fold the clean laundry?",
        options: [ "Mondays and Thursdays", "Tuesdays and Fridays", "Wednesdays and Saturdays", "Every single afternoon" ],
        correctIndex: 1,
        explanation: "Thao notes: 'On Tuesdays and Fridays we fold clean laundry in the living room.'",
      },
      {
        question: "Why does Thao switch off her phone alerts early?",
        options: [ "Her phone battery is broken", "Because her Wi-Fi stops at nine", "So her eyes can truly rest", "To save mobile data charges" ],
        correctIndex: 2,
        explanation: "Thao states: 'I switch off phone alerts early so my tired eyes can truly rest.'",
      },
    ],
  },

  // Unit 7 Stage 4 (Dictation): Home & Furniture
  {
    id: "listen_rm_u7_home",
    title: "Touring a Friend's Bright New Apartment",
    category: "Daily Life",
    accent: "en-AU",
    tags: ["A1", "Home", "Furniture", "Roadmap"],
    vocab: [
      { word: "bookshelf", ipa: "/ˈbʊk.ʃelf/", pos: "noun", vietnamese: "kệ sách", detailMeaning: "Giá kệ phân tầng dùng để sắp xếp gọn gàng sách vở, hồ sơ hoặc vật dụng trang trí trong phòng.", collocations: ["tidy the bookshelf","wooden bookshelf"], example: "There is a tall oak bookshelf next to the sofa." },
      { word: "refrigerator", ipa: "/rɪˈfrɪdʒ.ə.reɪ.tɚ/", pos: "noun", vietnamese: "tủ lạnh", detailMeaning: "Tủ lạnh điện gia dụng bảo quản thực phẩm tươi, sữa và đồ uống ở nhiệt độ mát ổn định.", collocations: ["store in the refrigerator","stock the refrigerator"], example: "Cold juice bottles are inside the silver refrigerator." },
      { word: "hallway", ipa: "/ˈhɔːl.weɪ/", pos: "noun", vietnamese: "hành lang trong nhà", detailMeaning: "Hành lang nối liền các phòng bên trong ngôi nhà, chung cư hoặc tòa nhà văn phòng.", collocations: ["down the hallway","narrow hallway"], example: "Walk down the sunny hallway into our bright living room." },
      { word: "landscape", ipa: "/ˈlænd.skeɪp/", pos: "noun", vietnamese: "tranh phong cảnh", detailMeaning: "Cảnh quan thiên nhiên rộng lớn ngoài trời hoặc tranh vẽ phong cảnh núi non sông nước.", collocations: ["paint a landscape","mountain landscape"], example: "We hung a framed landscape painting above the armchair." },
    ],
    grammarNotes: [
      {
        title: "Liên từ tương phản / nhượng bộ (while)",
        explanation: "Từ nối \"while\" liên kết hai ý có tính đối chiếu hoặc phương án thay thế, giúp câu giao tiếp mạch lạc và sắc nét hơn.",
        example: "Feel right at home while I pour cold lemonade from the refrigerator.",
        sentenceId: "s_listen_rm_u7_home_9",
      },
      {
        title: "Cấu trúc giới thiệu tồn tại (there is)",
        explanation: "Mẫu câu \"there is...\" hướng sự chú ý của người nghe trực tiếp vào sự hiện diện của sự vật, địa điểm hoặc tiện ích liên quan.",
        example: "Yes, there is a cozy gray sofa right under the framed landscape painting.",
        sentenceId: "s_listen_rm_u7_home_3",
      },
    ],
    sentences: [
      { speaker: "Kien", text: "Welcome to my new two-bedroom flat, come step into the hallway.", vietnamese: "Chào mừng tới căn hộ hai phòng ngủ mới của mình, mời vào sảnh chính nhé.", ipa: "/ˈwelkəm tuː maɪ nuː tuː ˈbeˌdruːm flæt, kʌm step ˈɪntu ðə ˈhɔːlˌweɪ./" },
      { speaker: "Lan", text: "Wow Kien, the living room feels so bright with those big glass windows.", vietnamese: "Ồ Kiên ơi, phòng khách sáng sủa quá nhờ mấy khung cửa kính lớn này.", ipa: "/waʊ kiən, ðə ˈlɪvɪŋ ruːm fiːlz səʊ braɪt wɪð ðəʊz bɪɡ ɡlæs ˈwɪndəʊz./" },
      { speaker: "Kien", text: "Yes, there is a cozy gray sofa right under the framed landscape painting.", vietnamese: "Ừ, có một chiếc sofa xám êm ái đặt ngay dưới bức tranh phong cảnh đó.", ipa: "/jes, ðeə ɪz ə ˈkəʊzi ɡreɪ ˈsəʊfə raɪt ˈʌndə ðə freɪmd ˈlændˌskeɪp ˈpeɪntɪŋ./" },
      { speaker: "Lan", text: "Where did you buy that tall wooden bookshelf beside your reading lamp?", vietnamese: "Cậu mua kệ sách gỗ cao cạnh đèn đọc sách kia ở đâu vậy?", ipa: "/weə dɪd juː baɪ ðæt tɔːl ˈwʊdən ˈbʊkˌʃelf bɪˈsaɪd jɔː ˈriːdɪŋ læmp?/" },
      { speaker: "Kien", text: "I ordered it online and placed my favorite novels on the middle shelf.", vietnamese: "Mình đặt mua trực tuyến rồi xếp mấy cuốn tiểu thuyết yêu thích ở ngăn giữa.", ipa: "/aɪ ˈɔːdəd ɪt ˈɔːnˌlaɪn ənd pleɪst maɪ ˈfeɪvərɪt ˈnɒvəlz ɒn ðə ˈmɪdəl ʃelf./" },
      { speaker: "Lan", text: "Is your modern kitchen behind that sliding frosted glass door?", vietnamese: "Căn bếp hiện đại nằm phía sau cánh cửa kính mờ dạng trượt kia đúng không?", ipa: "/ɪz jɔː ˈmɒdən ˈkɪtʃən bɪˈhaɪnd ðæt ˈslaɪdɪŋ ˈfrɔːstəd ɡlæs dɔː?/" },
      { speaker: "Kien", text: "Right, there are a silver microwave, an oven, and a quiet dishwasher inside.", vietnamese: "Chuẩn rồi, bên trong có lò vi sóng bạc, lò nướng và máy rửa bát chạy êm ru.", ipa: "/raɪt, ðeə ɑː ə ˈsɪlvə ˈmaɪkrəˌweɪv, æn ˈʌvən, ənd ə ˈkwaɪət ˈdɪʃˌwɒʃə ˌɪnˈsaɪd./" },
      { speaker: "Lan", text: "I notice a fluffy white rug underneath your square wooden dining table.", vietnamese: "Mình thấy có tấm thảm trắng bông xù dưới chân bàn ăn gỗ hình vuông nữa.", ipa: "/aɪ ˈnəʊtəs ə ˈflʌfi waɪt rʌɡ ˌʌndəˈniːθ jɔː skweə ˈwʊdən ˈdaɪnɪŋ ˈteɪbəl./" },
      { speaker: "Kien", text: "Feel right at home while I pour cold lemonade from the refrigerator.", vietnamese: "Cứ tự nhiên như ở nhà nhé để mình rót nước chanh mát từ tủ lạnh ra.", ipa: "/fiːl raɪt æt həʊm waɪl aɪ pɔː kəʊld ˈleməˈneɪd frʌm ðə rəˈfrɪdʒərˌeɪtə./" },
      { speaker: "Lan", text: "Thank you, your balcony plants add such peaceful greenery outside.", vietnamese: "Cảm ơn cậu, hàng cây xanh ngoài ban công trông thật thư thái dễ chịu.", ipa: "/θæŋk juː, jɔː ˈbælkəni plænts æd sʌtʃ ˈpiːsfəl ˈɡriːnəri ˈaʊtˈsaɪd./" },
    ],
    quizzes: [
      {
        question: "What hangs directly above the cozy gray sofa?",
        options: [ "A round wall clock", "A wooden calendar board", "Two vintage mirrors", "A framed landscape painting" ],
        correctIndex: 3,
        explanation: "Kien mentions: 'there is a cozy gray sofa right under the framed landscape painting.'",
      },
      {
        question: "Where does Kien keep his favorite novels?",
        options: [ "On the middle shelf of the bookshelf", "Inside the hallway closet", "On the dining table", "Under the bedroom window" ],
        correctIndex: 0,
        explanation: "Kien notes: 'placed my favorite novels on the middle shelf.'",
      },
      {
        question: "Which appliances are inside Kien's kitchen?",
        options: [ "Toaster, blender, and rice cooker", "Microwave, oven, and dishwasher", "Coffee grinder and washing machine", "Deep freezer and air fryer" ],
        correctIndex: 1,
        explanation: "Kien lists: 'a silver microwave, an oven, and a quiet dishwasher inside.'",
      },
    ],
  },

  // Unit 10 Stage 4 (Dictation): Emotions & Personality
  {
    id: "listen_rm_u10_emotions",
    title: "Cheering Up a Nervous Friend Before Stage Time",
    category: "Lifestyle",
    accent: "en-US",
    tags: ["A1+", "Emotions", "Feelings", "Roadmap"],
    vocab: [
      { word: "nervous", ipa: "/ˈnɜːr.vəs/", pos: "adj", vietnamese: "hồi hộp, lo lắng", detailMeaning: "Tâm trạng hồi hộp, bồn chồn lo lắng trước kỳ thi, cuộc phỏng vấn hoặc bài phát biểu đông người.", collocations: ["feel nervous","nervous before an interview"], example: "She felt slightly nervous before stepping on stage." },
      { word: "auditorium", ipa: "/ˌɔː.dɪˈtɔːr.i.əm/", pos: "noun", vietnamese: "hội trường lớn", detailMeaning: "Hội trường hoặc khán phòng quy mô lớn dùng để tổ chức diễn thuyết, trao bằng hay biểu diễn.", collocations: ["main auditorium","packed auditorium"], example: "I felt nervous pacing behind the auditorium curtain." },
      { word: "proud", ipa: "/praʊd/", pos: "adj", vietnamese: "tự hào", detailMeaning: "Cảm giác hãnh diện, hài lòng sâu sắc về nỗ lực bản thân hoặc thành tích của người thân yêu.", collocations: ["proud of yourself","feel genuinely proud"], example: "Her family felt very proud after watching her speech." },
      { word: "breaths", ipa: "/breθs/", pos: "noun", vietnamese: "hơi thở", detailMeaning: "Số lượng nhịp hít vào thở ra sâu và chậm rãi nhằm ổn định tinh thần hoặc điều hòa thể lực.", collocations: ["take slow breaths","deep breaths"], example: "Take three deep breaths to calm yourself before speaking." },
    ],
    grammarNotes: [
      {
        title: "Cấu trúc đề xuất / cho phép (helps me feel)",
        explanation: "Cụm \"helps me feel\" thường đi cùng động từ nguyên mẫu (V0 hoặc to-V) để kêu gọi phối hợp hành động hoặc nêu lợi ích hỗ trợ.",
        example: "That kind remark already helps me feel calmer and much braver.",
        sentenceId: "s_listen_rm_u10_emotions_6",
      },
      {
        title: "Câu cầu khiến hướng dẫn trực tiếp (Take three deep)",
        explanation: "Mở đầu bằng động từ nguyên mẫu \"Take three deep...\" nhằm mời gọi, hướng dẫn thao tác từng bước hoặc đưa lời khuyên thực tế.",
        example: "Take three deep breaths and remind yourself how hard you practiced.",
        sentenceId: "s_listen_rm_u10_emotions_3",
      },
    ],
    sentences: [
      { speaker: "Vy", text: "Why are you pacing back and forth behind the auditorium curtain, Huy?", vietnamese: "Sao cậu cứ đi đi lại lại sau cánh gà hội trường thế Huy?", ipa: "/waɪ ɑːr juː ˈpeɪsɪŋ bæk ənd fɔːrθ bɪˈhaɪnd ði ˌɔːdəˈtɔːriəm ˈkɜːrtən, hwiː?/" },
      { speaker: "Huy", text: "Honestly Vy, my hands feel cold and I am super nervous about speaking.", vietnamese: "Thật lòng đấy Vy, tay tớ lạnh toát và tớ hồi hộp phát run trước giờ phát biểu.", ipa: "/ˈɑːnəstli viː, maɪ hændz fiːl koʊld ənd aɪ æm ˈsuːpər ˈnɜːrvəs əˈbaʊt ˈspiːkɪŋ./" },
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
        options: [ "He lost his microphone batteries", "He forgot to bring his shoes", "He sees a huge crowd before speaking", "His friend arrived thirty minutes late" ],
        correctIndex: 2,
        explanation: "Huy shares: 'seeing this huge crowd makes me worried.'",
      },
      {
        question: "How did their coach react during Huy's dress rehearsal?",
        options: [ "Bored and sleepy", "Angry about the timing", "Confused by the slides", "Thrilled and impressed" ],
        correctIndex: 3,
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
    accent: "en-US",
    tags: ["A1+", "Shadowing", "Emotions", "Personality", "Roadmap"],
    vocab: [
      { word: "parallel", ipa: "/ˈper.ə.lel/", pos: "adj", vietnamese: "song song (đỗ xe song song)", detailMeaning: "Hai đường thẳng chạy song song không giao nhau, kỹ năng đỗ xe song song sát lề đường.", collocations: ["parallel parking","run in parallel"], example: "I failed parallel parking on my first driving test." },
      { word: "relaxed", ipa: "/rɪˈlækst/", pos: "adj", vietnamese: "thư giãn, thoải mái", detailMeaning: "Tâm trạng thư thái nhẹ nhõm sau khi gác lại âu lo công việc hoặc môi trường ăn mặc thoải mái.", collocations: ["feel more relaxed","relaxed atmosphere"], example: "Listening to soft acoustic music leaves me relaxed." },
      { word: "disappointed", ipa: "/ˌdɪs.əˈpɔɪn.t̬ɪd/", pos: "adj", vietnamese: "thất vọng", detailMeaning: "Cảm giác hụt hẫng, buồn bã khi kết quả thực tế không đạt như kỳ vọng ban đầu.", collocations: ["deeply disappointed","disappointed with the outcome"], example: "He felt disappointed when the outdoor match rained out." },
      { word: "patient", ipa: "/ˈpeɪ.ʃənt/", pos: "adj", vietnamese: "kiên nhẫn", detailMeaning: "Giữ thái độ kiên nhẫn chờ đợi bình tĩnh; dưới dạng danh từ chỉ bệnh nhân đang thăm khám điều trị.", collocations: ["be patient with","outpatient clinic"], example: "My patient cousin spent Sunday afternoons coaching me." },
    ],
    grammarNotes: [
      {
        title: "Liên từ tương phản / nhượng bộ (Instead of)",
        explanation: "Từ nối \"Instead of\" liên kết hai ý có tính đối chiếu hoặc phương án thay thế, giúp câu giao tiếp mạch lạc và sắc nét hơn.",
        example: "Instead of staying upset, my patient cousin spent Sunday afternoons coaching me.",
        sentenceId: "s_shadow_rm_u10_emotions_4",
      },
      {
        title: "Cụm Danh động từ làm chủ ngữ (Having...)",
        explanation: "Động từ mở đầu câu \"Having...\" được chia ở dạng V-ing để biến cả hành động thành một chủ ngữ số ít đi cùng động từ chính.",
        example: "Having a calm and optimistic teacher keeps stress far away from lessons.",
        sentenceId: "s_shadow_rm_u10_emotions_6",
      },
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
        options: [ "Opening every window", "Running around the track", "Playing loud video games", "A warm cup of cocoa" ],
        correctIndex: 3,
        explanation: "Quynh explains: 'A warm cup of cocoa quickly puts everyone back in high spirits.'",
      },
    ],
  },

  // Unit 11 Stage 4 (Dictation): Time, Calendar & Seasons
  {
    id: "listen_rm_u11_time",
    title: "Scheduling Weekend Events Across Four Seasons",
    category: "Daily Life",
    accent: "en-US",
    tags: ["A1+", "Calendar", "Seasons", "Months", "Roadmap"],
    vocab: [
      { word: "autumn", ipa: "/ˈɔː.təm/", pos: "noun", vietnamese: "mùa thu", detailMeaning: "Mùa thu với tiết trời mát mẻ và lá chuyển vàng trước khi bước vào mùa đông.", collocations: ["early autumn","autumn foliage"], example: "Golden leaves fall across parks every cool autumn." },
      { word: "calendar", ipa: "/ˈkæl.ən.dɚ/", pos: "noun", vietnamese: "lịch", detailMeaning: "Lịch theo dõi ngày tháng và lịch hẹn cuộc họp đồng bộ giữa các thành viên trong nhóm.", collocations: ["shared calendar","clear my calendar"], example: "Mark the spring flower festival on our wall calendar." },
      { word: "festival", ipa: "/ˈfes.tə.vəl/", pos: "noun", vietnamese: "lễ hội", detailMeaning: "Lễ hội văn hóa, âm nhạc hoặc ẩm thực địa phương thu hút đông người tham gia trải nghiệm.", collocations: ["street festival","annual festival"], example: "The flower festival always falls on the third Sunday of March." },
      { word: "midnight", ipa: "/ˈmɪd.naɪt/", pos: "noun", vietnamese: "nửa đêm (12 giờ đêm)", detailMeaning: "Thời điểm nửa đêm lúc mười hai giờ khuya chuyển giao giữa hai ngày.", collocations: ["before midnight","stay up past midnight"], example: "Fireworks lit up the harbor sky right at midnight." },
    ],
    grammarNotes: [
      {
        title: "Cấu trúc đề xuất / cho phép (Let us)",
        explanation: "Cụm \"Let us\" thường đi cùng động từ nguyên mẫu (V0 hoặc to-V) để kêu gọi phối hợp hành động hoặc nêu lợi ích hỗ trợ.",
        example: "Let us open the wall calendar and plan our club trips this year.",
        sentenceId: "s_listen_rm_u11_time_1",
      },
      {
        title: "Động từ nguyên mẫu chỉ mục đích (to avoid)",
        explanation: "Cụm \"to avoid...\" trả lời câu hỏi \"để làm gì\", giải thích mục tiêu trực tiếp của hành động được nêu ở mệnh đề chính.",
        example: "Remember to avoid exams in May because teachers schedule finals on Fridays.",
        sentenceId: "s_listen_rm_u11_time_3",
      },
    ],
    sentences: [
      { speaker: "Minh", text: "Let us open the wall calendar and plan our club trips this year.", vietnamese: "Chúng ta mở lịch treo tường ra và lên lịch các chuyến đi câu lạc bộ năm nay đi.", ipa: "/let ʌs ˈoʊpən ðə wɔːl ˈkæləndər ənd plæn ˈaʊər klʌb trɪps ðɪs jɪr./" },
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
        options: [ "Third Sunday in March", "First Monday in January", "Second Friday in May", "Last Saturday in February" ],
        correctIndex: 0,
        explanation: "Hoa confirms: 'Our spring flower festival always falls on the third Sunday in March.'",
      },
      {
        question: "Which summer date will Minh book train tickets?",
        options: [ "Thursday August 8th", "Monday July 14th", "Saturday June 21st", "Friday May 19th" ],
        correctIndex: 1,
        explanation: "Minh says: 'I will book train tickets on Monday July fourteenth.'",
      },
      {
        question: "At what time is the outdoor acoustic concert planned in October?",
        options: [ "At 5:30 PM", "At 8:15 PM", "At 7:00 PM", "At midnight" ],
        correctIndex: 2,
        explanation: "Minh plans: 'host our outdoor acoustic concert at seven o'clock on Halloween night.'",
      },
    ],
  },

  // Unit 12 Stage 5 (Shadowing): Animals & Nature
  {
    id: "shadow_rm_u12_animals",
    title: "Caring for Pets & Spotting Wildlife",
    category: "Nature",
    accent: "en-AU",
    tags: ["A1+", "Shadowing", "Animals", "Pets", "Roadmap"],
    vocab: [
      { word: "puppy", ipa: "/ˈpʌp.i/", pos: "noun", vietnamese: "chú chó con", detailMeaning: "Chú chó con còn nhỏ tuổi cần được huấn luyện nhẹ nhàng và chăm sóc chu đáo.", collocations: ["adopt a puppy","playful puppy"], example: "Our playful brown puppy chases yellow butterflies every morning." },
      { word: "shelter", ipa: "/ˈʃel.tɚ/", pos: "noun", vietnamese: "trại cứu hộ thú cưng", detailMeaning: "Trung tâm cứu hộ chăm sóc chó mèo lạc chủ trước khi tìm mái ấm mới, hoặc mái che tránh mưa gió.", collocations: ["animal shelter","seek shelter"], example: "My family adopted a fluffy golden puppy from the neighborhood shelter." },
      { word: "habitat", ipa: "/ˈhæb.ə.tæt/", pos: "noun", vietnamese: "môi trường sống tự nhiên", detailMeaning: "Môi trường tự nhiên nơi một loài động vật hoặc thực vật sinh trưởng và phát triển ổn định.", collocations: ["natural habitat","protect wildlife habitat"], example: "Wetlands provide an essential habitat for migrating ducks." },
      { word: "gentle", ipa: "/ˈdʒen.təl/", pos: "adj", vietnamese: "hiền lành, dịu dàng", detailMeaning: "Tính cách ôn hòa, cử chỉ nhẹ nhàng hoặc cách chăm sóc êm dịu không gây tổn thương.", collocations: ["gentle reminder","gentle nature"], example: "Elephants are surprisingly gentle giant animals in forests." },
    ],
    grammarNotes: [
      {
        title: "Liên từ tương phản / nhượng bộ (while)",
        explanation: "Từ nối \"while\" liên kết hai ý có tính đối chiếu hoặc phương án thay thế, giúp câu giao tiếp mạch lạc và sắc nét hơn.",
        example: "Graceful white swans glide quietly while bright parrots chatter overhead.",
        sentenceId: "s_shadow_rm_u12_animals_6",
      },
      {
        title: "So sánh hơn nhấn mạnh (smarter than)",
        explanation: "Cấu trúc \"smarter than\" làm nổi bật mức độ chênh lệch giữa hai lựa chọn hoặc sự cải thiện rõ rệt trước và sau khi thay đổi.",
        example: "Dolphins are much smarter than most fish and leap playfully above ocean waves.",
        sentenceId: "s_shadow_rm_u12_animals_7",
      },
    ],
    sentences: [
      { speaker: "Bao", text: "People call dogs man's best friend because they stay loyal through every season.", vietnamese: "Người ta gọi chó là người bạn thân nhất vì chúng luôn trung thành qua mọi mùa.", ipa: "/ˈpiːpəl kɔːl dɒɡz mænz best frend bɪˈkɔːz ðeɪ steɪ ˈlɔɪəl θruː ˈevəri ˈsiːzən./" },
      { speaker: "Bao", text: "My family adopted a fluffy golden puppy from the neighborhood shelter.", vietnamese: "Gia đình mình đã nhận nuôi một chú cún vàng lông xù từ trạm cứu hộ khu phố.", ipa: "/maɪ ˈfæməli əˈdɒptɪd ə ˈflʌfi ˈɡəʊldən ˈpʌpi frʌm ðə ˈneɪbəˌhʊd ˈʃeltə./" },
      { speaker: "Bao", text: "Unlike wild tigers that run fast across tall grass, puppies love soft naps.", vietnamese: "Khác với loài hổ hoang dã chạy nhanh qua đồng cỏ cao, cún con thích ngủ trưa êm ái.", ipa: "/ənˈlaɪk waɪld ˈtaɪɡəz ðæt rʌn fæst əˈkrɔːs tɔːl ɡræs, ˈpʌpiz lʌv sɒft næps./" },
      { speaker: "Bao", text: "On Saturday mornings we visit the city wildlife park near the green lake.", vietnamese: "Các sáng Thứ Bảy tụi mình hay ghé công viên động vật hoang dã cạnh hồ xanh.", ipa: "/ɒn ˈsætədi ˈmɔːnɪŋz wiː ˈvɪzɪt ðə ˈsɪti ˈwaɪldˌlaɪf pɑːk nɪə ðə ɡriːn leɪk./" },
      { speaker: "Bao", text: "Tall giraffes easily reach tender leaves on the highest acacia tree branches.", vietnamese: "Hươu cao cổ cao lớn dễ dàng với tới lá non trên cành keo cao nhất.", ipa: "/tɔːl dʒərˈæfs ˈiːzəli riːtʃ ˈtendə liːvz ɒn ðə ˈhaɪəst əˈkeɪʃə triː ˈbræntʃəz./" },
      { speaker: "Bao", text: "Graceful white swans glide quietly while bright parrots chatter overhead.", vietnamese: "Những chú thiên nga trắng duyên dáng lướt nhẹ còn đàn vẹt rực rỡ hót vang phía trên.", ipa: "/ˈɡreɪsfəl waɪt swɒnz ɡlaɪd ˈkwaɪətli waɪl braɪt ˈperəts ˈtʃætə ˈəʊvəˈhed./" },
      { speaker: "Bao", text: "Dolphins are much smarter than most fish and leap playfully above ocean waves.", vietnamese: "Cá heo thông minh hơn hẳn đa số loài cá và nhảy múa tinh nghịch trên sóng biển.", ipa: "/ˈdɒlfənz ɑː mʌtʃ ˈsmɑːtə ðæn məʊst fɪʃ ənd liːp ˈpleɪfəli əˈbʌv ˈəʊʃən weɪvz./" },
      { speaker: "Bao", text: "Protecting green forests saves endangered species before their habitats disappear.", vietnamese: "Bảo vệ rừng xanh giúp cứu các loài nguy cấp trước khi môi trường sống biến mất.", ipa: "/prəˈtektɪŋ ɡriːn ˈfɔːrəsts seɪvz enˈdeɪndʒəd ˈspiːʃiz bɪˈfɔː ðeə ˈhæbəˌtæts ˌdɪsəˈpɪə./" },
      { speaker: "Bao", text: "Remember to brush your pet gently and keep fresh water near its bowl.", vietnamese: "Nhớ chải lông thú cưng nhẹ nhàng và giữ nước sạch gần bát cho bé nhé.", ipa: "/rɪˈmembə tuː brʌʃ jɔː pet ˈdʒentli ənd kiːp freʃ ˈwɔːtə nɪə ɪts bəʊl./" },
      { speaker: "Bao", text: "Respecting both household pets and wildlife brings harmony to our blue planet.", vietnamese: "Trân trọng cả thú cưng trong nhà lẫn muông thú hoang dã giúp hành tinh xanh hài hòa.", ipa: "/riˈspektɪŋ bəʊθ ˈhaʊsˌhəʊld pets ənd ˈwaɪldˌlaɪf brɪŋz ˈhɑːməni tuː ˈaʊə bluː ˈplænət./" },
    ],
    quizzes: [
      {
        question: "Where did Bao's family adopt their golden puppy?",
        options: [ "From a mountain village", "From a city pet exhibition", "From an overseas breeder", "From the neighborhood shelter" ],
        correctIndex: 3,
        explanation: "Bao shares: 'adopted a fluffy golden puppy from the neighborhood shelter.'",
      },
      {
        question: "Which birds chatter overhead at the wildlife park?",
        options: [ "Bright parrots", "Wild owls", "White swans", "Small penguins" ],
        correctIndex: 0,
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
    accent: "en-US",
    tags: ["A2", "Appearance", "Body", "Roadmap"],
    vocab: [
      { word: "curly", ipa: "/ˈkɜːr.li/", pos: "adj", vietnamese: "xoăn (tóc)", detailMeaning: "Mái tóc uốn lọn xoăn tự nhiên thành nhiều vòng sóng bồng bềnh.", collocations: ["curly hair","soft curly locks"], example: "He has thick curly brown hair and bright eyes." },
      { word: "shoulder", ipa: "/ˈʃoʊl.dɚ/", pos: "noun", vietnamese: "bờ vai", detailMeaning: "Phần vai nối giữa cổ và cánh tay; nghĩa giao thông là lề đường khẩn cấp trên cao tốc.", collocations: ["shoulder pain","hard shoulder"], example: "She carried a leather backpack over one shoulder." },
      { word: "athletic", ipa: "/æθˈlet̬.ɪk/", pos: "adj", vietnamese: "khỏe khoắn, dáng thể thao", detailMeaning: "Có vóc dáng khỏe mạnh, năng động hoặc được thiết kế chuyên dụng cho vận động thể thao.", collocations: ["athletic build","athletic wear"], example: "Daily swimming keeps his shoulders broad and athletic." },
      { word: "clean-shaven", ipa: "/ˌkliːnˈʃeɪ.vən/", pos: "adj", vietnamese: "cạo râu nhẵn nhụi", detailMeaning: "Khuôn mặt cạo râu ria gọn gàng sạch sẽ, tạo cảm giác chỉn chu lịch sự.", collocations: ["clean-shaven look","stay clean-shaven"], example: "Leo wears round glasses and keeps his cheeks clean-shaven." },
    ],
    grammarNotes: [
      {
        title: "Câu hỏi gián tiếp / Mệnh đề danh ngữ (Indirect Question)",
        explanation: "Trong phần \"tell me what Leo looks like from head to t...\", chủ ngữ đứng trước động từ theo trật tự câu trần thuật thay vì đảo trợ động từ như câu hỏi trực tiếp.",
        example: "No problem, tell me what Leo looks like from head to toe.",
        sentenceId: "s_listen_rm_u13_body_2",
      },
      {
        title: "Danh động từ V-ing sau giới từ (for helping)",
        explanation: "Sau giới từ trong cụm \"for helping\", động từ chuyển sang dạng V-ing để đóng vai trò như một danh từ chỉ hành động.",
        example: "Thank you for helping me spot my cousin Leo near the south exit.",
        sentenceId: "s_listen_rm_u13_body_1",
      },
    ],
    sentences: [
      { speaker: "Long", text: "Thank you for helping me spot my cousin Leo near the south exit.", vietnamese: "Cảm ơn cậu đã giúp tớ tìm cậu em họ Leo gần lối ra phía nam.", ipa: "/θæŋk juː fɔːr ˈhelpɪŋ miː spɑːt maɪ ˈkʌzən ˈliːoʊ nɪr ðə saʊθ ˈeɡzɪt./" },
      { speaker: "Hana", text: "No problem, tell me what Leo looks like from head to toe.", vietnamese: "Không sao đâu, tả giúp tớ ngoại hình Leo từ đầu đến chân xem nào.", ipa: "/noʊ ˈprɑːbləm, tel miː wʌt ˈliːoʊ lʊks laɪk frʌm hed tuː toʊ./" },
      { speaker: "Long", text: "He is quite tall with broad athletic shoulders from playing basketball.", vietnamese: "Cậu ấy khá cao với đôi vai rộng vạm vỡ nhờ chơi bóng rổ đấy.", ipa: "/hiː ɪz kwaɪt tɔːl wɪð brɔːd æθˈletɪk ˈʃoʊldərz frʌm ˈpleɪɪŋ ˈbæskətˌbɔːl./" },
      { speaker: "Hana", text: "Does he have short straight hair or thick curly hair under a cap?", vietnamese: "Cậu ấy để tóc ngắn thẳng hay tóc xoăn dày đội mũ lưỡi trai?", ipa: "/dʌz hiː hæv ʃɔːrt streɪt her ɔːr θɪk ˈkɜːrli her ˈʌndər ə kæp?/" },
      { speaker: "Long", text: "Leo has wavy dark hair, warm brown eyes, and a friendly round chin.", vietnamese: "Leo có mái tóc đen gợn sóng, đôi mắt nâu ấm áp và cằm tròn thân thiện.", ipa: "/ˈliːoʊ hæz ˈweɪvi dɑːrk her, wɔːrm braʊn aɪz, ənd ə ˈfrendli raʊnd tʃɪn./" },
      { speaker: "Hana", text: "Does he wear silver glasses or have a beard around his mouth?", vietnamese: "Cậu ấy có đeo kính gọng bạc hay để râu quanh miệng không?", ipa: "/dʌz hiː wer ˈsɪlvər ˈɡlæsəz ɔːr hæv ə bɪrd ərˈaʊnd hɪz maʊθ?/" },
      { speaker: "Long", text: "He wears round black glasses and keeps his cheeks clean-shaven.", vietnamese: "Cậu ấy đeo kính tròn gọng đen và luôn cạo râu nhẵn nhụi hai bên má.", ipa: "/hiː werz raʊnd blæk ˈɡlæsəz ənd kiːps hɪz tʃiːks kliːn ˈʃeɪvən./" },
      { speaker: "Hana", text: "Wait, I see a young man rubbing his tired neck beside the clock.", vietnamese: "Khoan đã, tớ thấy một thanh niên đang xoa cổ mỏi cạnh chiếc đồng hồ kìa.", ipa: "/weɪt, aɪ siː ə jʌŋ mæn ˈrʌbɪŋ hɪz ˈtaɪərd nek bɪˈsaɪd ðə klɑːk./" },
      { speaker: "Long", text: "Look at the small scar on his left elbow, that must be Leo!", vietnamese: "Nhìn vết sẹo nhỏ ở khuỷu tay trái kìa, chắc chắn là Leo rồi!", ipa: "/lʊk æt ðə smɔːl skɑːr ɑːn hɪz left ˈelˌboʊ, ðæt mʌst biː ˈliːoʊ!/" },
      { speaker: "Hana", text: "Wave both hands high so he notices our cheerful smiles right away.", vietnamese: "Giơ cao cả hai tay vẫy đi để cậu ấy nhìn thấy nụ cười rạng rỡ của tụi mình ngay.", ipa: "/weɪv boʊθ hændz haɪ soʊ hiː ˈnoʊtəsəz ˈaʊər ˈtʃɪrfəl smaɪlz raɪt əˈweɪ./" },
    ],
    quizzes: [
      {
        question: "Why does Leo have broad athletic shoulders?",
        options: [ "From lifting heavy suitcases", "From rowing boats every winter", "From playing basketball", "From climbing tall trees" ],
        correctIndex: 2,
        explanation: "Long says: 'He is quite tall with broad athletic shoulders from playing basketball.'",
      },
      {
        question: "What type of glasses does Leo wear?",
        options: [ "Square blue sunglasses", "He never wears glasses", "Thin gold reading frames", "Round black glasses" ],
        correctIndex: 3,
        explanation: "Long describes: 'He wears round black glasses and keeps his cheeks clean-shaven.'",
      },
      {
        question: "Which detail confirms the young man is Leo?",
        options: [ "A small scar on his left elbow", "A tattoo on his right wrist", "Bright red running shoes", "A green scarf around his forehead" ],
        correctIndex: 0,
        explanation: "Long recognizes him: 'Look at the small scar on his left elbow—that must be Leo!'",
      },
    ],
  },

  // Unit 14 Stage 4 (Dictation): Clothes & Accessories
  {
    id: "listen_rm_u14_clothes",
    title: "Choosing an Outfit in the Fitting Room",
    category: "Shopping",
    accent: "en-GB",
    tags: ["A2", "Clothes", "Fashion", "Roadmap"],
    vocab: [
      { word: "fitting room", ipa: "/ˈfɪt.ɪŋ ruːm/", pos: "noun", vietnamese: "phòng thử đồ", detailMeaning: "Khu vực phòng kín có gương soi tại cửa hàng quần áo để khách mặc thử đồ trước khi mua.", collocations: ["try on in the fitting room","nearest fitting room"], example: "You may take up to five garments into the fitting room." },
      { word: "jacket", ipa: "/ˈdʒæk.ɪt/", pos: "noun", vietnamese: "áo khoác ngắn", detailMeaning: "Áo khoác dài ngang hông giúp giữ ấm cơ thể hoặc tạo phong thái gọn gàng khi ra ngoài.", collocations: ["waterproof jacket","zip up a jacket"], example: "This lightweight denim jacket fits my shoulders nicely." },
      { word: "belt", ipa: "/belt/", pos: "noun", vietnamese: "thắt lưng", detailMeaning: "Thắt lưng đeo quần hoặc dây đai an toàn bảo vệ hành khách khi máy bay cất và hạ cánh.", collocations: ["fasten your belt","leather belt"], example: "A brown leather belt matches those formal trousers." },
      { word: "trousers", ipa: "/ˈtraʊ.zɚz/", pos: "noun", vietnamese: "quần tây / quần dài", detailMeaning: "Quần tây dài may ống đứng lịch sự dùng trong môi trường công sở hoặc trang phục đi làm (Anh-Anh).", collocations: ["tailored trousers","pair of trousers"], example: "Do you carry size medium in dark gray trousers?" },
    ],
    grammarNotes: [
      {
        title: "Liên từ tương phản / nhượng bộ (though)",
        explanation: "Từ nối \"though\" liên kết hai ý có tính đối chiếu hoặc phương án thay thế, giúp câu giao tiếp mạch lạc và sắc nét hơn.",
        example: "Hmm, the sleeves fit great, though the waist feels a tiny bit loose.",
        sentenceId: "s_listen_rm_u14_clothes_6",
      },
      {
        title: "Lời đề nghị lịch sự với \"May I\"",
        explanation: "Cấu trúc \"May I...\" giúp câu yêu cầu, xin phép hoặc mời khách trở nên nhã nhặn và giàu tính hợp tác hơn hẳn câu mệnh lệnh.",
        example: "What a nice match! May I also grab two pairs of cotton socks?",
        sentenceId: "s_listen_rm_u14_clothes_8",
      },
    ],
    sentences: [
      { speaker: "Clerk", text: "Welcome to Urban Style, are you looking for formal shirts or casual clothes?", vietnamese: "Chào mừng tới Urban Style, bạn đang tìm áo sơ mi lịch sự hay đồ mặc thường ngày ạ?", ipa: "/ˈwelkəm tuː ˈɜːbən staɪl, ɑː juː ˈlʊkɪŋ fɔː ˈfɔːməl ʃɜːts ɔː ˈkæʒəwəl kləʊðz?/" },
      { speaker: "Khoa", text: "Hi, I need a neat cotton blazer and trousers for my cousin's wedding.", vietnamese: "Chào chị, em cần một chiếc áo blazer vải cotton gọn gàng và quần âu dự đám cưới họ hàng.", ipa: "/haɪ, aɪ niːd ə niːt ˈkɒtən ˈbleɪzə ənd ˈtraʊzəz fɔː maɪ ˈkʌzənz ˈwedɪŋ./" },
      { speaker: "Clerk", text: "This navy jacket feels soft and pairs cleanly with crisp white shirts.", vietnamese: "Chiếc áo khoác xanh navy này chất mềm và phối rất đẹp với sơ mi trắng tinh.", ipa: "/ðɪs ˈneɪvi ˈdʒækət fiːlz sɒft ənd peəz ˈkliːnli wɪð krɪsp waɪt ʃɜːts./" },
      { speaker: "Khoa", text: "Do you carry size medium in dark gray trousers without cuffed hems?", vietnamese: "Cửa hàng có size M cho quần âu xám đậm dáng suông không xắn gấu không ạ?", ipa: "/duː juː ˈkæri saɪz ˈmiːdiəm ɪn dɑːk ɡreɪ ˈtraʊzəz wɪˈθaʊt kʌft hemz?/" },
      { speaker: "Clerk", text: "Right over there, feel free to step inside fitting room number three.", vietnamese: "Ngay đằng kia ạ, mời em bước vào phòng thử đồ số ba nhé.", ipa: "/raɪt ˈəʊvə ðeə, fiːl friː tuː step ˌɪnˈsaɪd ˈfɪtɪŋ ruːm ˈnʌmbə θriː./" },
      { speaker: "Khoa", text: "Hmm, the sleeves fit great, though the waist feels a tiny bit loose.", vietnamese: "Ừm, phần tay áo vừa in luôn, nhưng vòng eo quần hơi rộng một xíu.", ipa: "/hm, ðə sliːvz fɪt ɡreɪt, ðəʊ ðə weɪst fiːlz ə ˈtaɪni bɪt luːs./" },
      { speaker: "Clerk", text: "Try cinching this dark brown leather belt and wearing shiny dress shoes.", vietnamese: "Em thử thắt thêm chiếc dây nịt da nâu sẫm này và đi đôi giày tây bóng xem sao.", ipa: "/traɪ ˈsɪntʃɪŋ ðɪs dɑːk braʊn ˈleðə belt ənd ˈwerɪŋ ˈʃaɪni dres ʃuːz./" },
      { speaker: "Khoa", text: "What a nice match! May I also grab two pairs of cotton socks?", vietnamese: "Phối đồ khéo quá! Cho em lấy thêm hai đôi tất cotton nữa nhé?", ipa: "/wʌt ə naɪs mætʃ! meɪ aɪ ˈɔːlsəʊ ɡræb tuː peəz ʌv ˈkɒtən sɒks?/" },
      { speaker: "Clerk", text: "Sure, our woolen scarves and silver cufflinks are twenty percent off today.", vietnamese: "Dạ vâng, khăn len và khuy măng sét bạc hôm nay đang giảm giá hai mươi phần trăm đấy.", ipa: "/ʃʊə, ˈaʊə ˈwʊlən skɑːvz ənd ˈsɪlvə ˈkʌflɪŋks ɑː ˈtwenti pəˈsent ɔːf təˈdeɪ./" },
      { speaker: "Khoa", text: "Awesome, please wrap the jacket neatly inside a breathable garment bag.", vietnamese: "Tuyệt vời, chị gói giúp em chiếc áo khoác vào túi vải thoáng khí nhé.", ipa: "/ˈɔːsəm, pliːz ræp ðə ˈdʒækət ˈniːtli ˌɪnˈsaɪd ə ˈbriːðəbəl ˈɡɑːmənt bæɡ./" },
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
        options: [ "Running sneakers and backpacks", "Leather belts and sunglasses", "Cotton socks and denim caps", "Woolen scarves and silver cufflinks" ],
        correctIndex: 3,
        explanation: "The clerk informs him: 'our woolen scarves and silver cufflinks are twenty percent off today.'",
      },
    ],
  },

  // Unit 14 Stage 5 (Shadowing): Clothes & Accessories
  {
    id: "shadow_rm_u14_clothes",
    title: "Packing Outfits for Mixed Forecast Travel",
    category: "Lifestyle",
    accent: "en-US",
    tags: ["A2", "Shadowing", "Clothes", "Packing", "Roadmap"],
    vocab: [
      { word: "raincoat", ipa: "/ˈreɪn.koʊt/", pos: "noun", vietnamese: "áo mưa", detailMeaning: "Áo khoác chống thấm nước mặc ngoài để đi dưới trời mưa mà không bị ướt quần áo bên trong.", collocations: ["pack a raincoat","waterproof raincoat"], example: "Pack a foldable raincoat whenever spring clouds gather." },
      { word: "sunglasses", ipa: "/ˈsʌnˌɡlæs.ɪz/", pos: "noun", vietnamese: "kính râm", detailMeaning: "Kính râm có tròng chống tia cực tím bảo vệ mắt khi di chuyển ngoài trời nắng gắt.", collocations: ["put on sunglasses","polarized sunglasses"], example: "Put sunglasses inside a hard case so the lenses stay safe." },
      { word: "sweater", ipa: "/ˈswet̬.ɚ/", pos: "noun", vietnamese: "áo len chui đầu", detailMeaning: "Áo len dài tay mặc tròng qua đầu giúp giữ ấm cơ thể vào những ngày thu đông se lạnh.", collocations: ["knitted sweater","warm wool sweater"], example: "A cozy knit sweater keeps evening mountain breezes out." },
      { word: "scarf", ipa: "/skɑːrf/", pos: "noun", vietnamese: "khăn choàng cổ", detailMeaning: "Khăn len hoặc lụa quàng quanh cổ để giữ ấm vào mùa lạnh hoặc làm phụ kiện thời trang.", collocations: ["wool scarf","wrap a scarf"], example: "One silk scarf transforms a simple black dinner dress." },
    ],
    grammarNotes: [
      {
        title: "Liên từ tương phản / nhượng bộ (instead of)",
        explanation: "Từ nối \"instead of\" liên kết hai ý có tính đối chiếu hoặc phương án thay thế, giúp câu giao tiếp mạch lạc và sắc nét hơn.",
        example: "Always roll lightweight T-shirts tightly instead of folding bulky sweaters flat.",
        sentenceId: "s_shadow_rm_u14_clothes_2",
      },
      {
        title: "Danh động từ V-ing sau giới từ (instead of folding)",
        explanation: "Sau giới từ trong cụm \"instead of folding\", động từ chuyển sang dạng V-ing để đóng vai trò như một danh từ chỉ hành động.",
        example: "Always roll lightweight T-shirts tightly instead of folding bulky sweaters flat.",
        sentenceId: "s_shadow_rm_u14_clothes_2",
      },
    ],
    sentences: [
      { speaker: "Linh", text: "Packing clothes for four changing climates inside one carry-on takes clever planning.", vietnamese: "Xếp quần áo cho bốn kiểu thời tiết vào một vali xách tay đòi hỏi tính toán khéo léo.", ipa: "/ˈpækɪŋ kloʊðz fɔːr fɔːr ˈtʃeɪndʒɪŋ ˈklaɪməts ˌɪnˈsaɪd wʌn ˈkæri ɑːn teɪks ˈklevər ˈplænɪŋ./" },
      { speaker: "Linh", text: "Always roll lightweight T-shirts tightly instead of folding bulky sweaters flat.", vietnamese: "Luôn cuộn chặt áo phông nhẹ thay vì gấp phẳng mấy chiếc áo len dày cộp.", ipa: "/ˈɔːlˌweɪz roʊl ˈlaɪˈtweɪt ˈtiːˌʃɜːrts ˈtaɪtli ˌɪnˈsted ʌv ˈfoʊldɪŋ ˈbʌlki ˈswetərz flæt./" },
      { speaker: "Linh", text: "Today I am wearing breathable linen trousers and my trusty white sneakers.", vietnamese: "Hôm nay mình mặc quần vải lanh thoáng mát cùng đôi giày thể thao trắng tin cậy.", ipa: "/təˈdeɪ aɪ æm ˈwerɪŋ ˈbriːðəbəl ˈlɪnən ˈtraʊzərz ənd maɪ ˈtrʌsti waɪt ˈsniːkərz./" },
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
        options: [ "She rolls them tightly", "She folds them inside large hats", "She mails them ahead", "She wears all three layers" ],
        correctIndex: 0,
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
        options: [ "For hiking snowy trails", "To polish her leather shoes", "Because airplane cabins feel chilly after midnight", "To wear inside swimming pools" ],
        correctIndex: 2,
        explanation: "Linh notes: 'Bring comfortable wool socks because airplane cabins feel chilly after midnight.'",
      },
    ],
  },

  // Unit 16 Stage 4 (Dictation): Transportation & Commuting
  {
    id: "listen_rm_u16_transport",
    title: "Buying a Return Train Ticket & Subway Transfer",
    category: "Travel",
    accent: "en-US",
    tags: ["A2", "Transportation", "Train", "Subway", "Roadmap"],
    vocab: [
      { word: "platform", ipa: "/ˈplæt.fɔːrm/", pos: "noun", vietnamese: "sân ga (đường tàu)", detailMeaning: "Sân ga lên tàu hỏa, tàu điện ngầm; hoặc nền tảng phần mềm kỹ thuật số kết nối người dùng.", collocations: ["platform number three","online platform"], example: "The express train departs smoothly from platform four." },
      { word: "return ticket", ipa: "/rɪˈtɜːrn ˈtɪk.ɪt/", pos: "noun", vietnamese: "vé khứ hồi", detailMeaning: "Vé tàu xe hoặc máy bay bao gồm cả lượt đi và lượt về trên cùng một mã đặt chỗ.", collocations: ["book a return ticket","open return ticket"], example: "Buying a return ticket costs less than two single fares." },
      { word: "subway", ipa: "/ˈsʌb.weɪ/", pos: "noun", vietnamese: "tàu điện ngầm", detailMeaning: "Hệ thống tàu điện ngầm chạy tốc độ cao dưới lòng đất giúp tránh kẹt xe giờ cao điểm đô thị.", collocations: ["take the subway","nearest subway station"], example: "We rode the subway downtown to skip rush-hour traffic." },
      { word: "ferry", ipa: "/ˈfer.i/", pos: "noun", vietnamese: "phà chở khách", detailMeaning: "Tàu thủy chuyên chở hành khách, xe cộ qua lại giữa hai bờ sông hoặc giữa đất liền và đảo.", collocations: ["catch the ferry","ferry terminal"], example: "Tourists enjoy ocean breezes on the harbor ferry." },
    ],
    grammarNotes: [
      {
        title: "Động từ khuyết thiếu chỉ nghĩa vụ / lời khuyên (Should)",
        explanation: "Cụm \"Should I\" dùng \"Should\" để nêu khuyến nghị hợp lý, nhắc nhở quy định bắt buộc hoặc bày tỏ nhu cầu cần thiết.",
        example: "Should I transfer onto the green subway line once I reach Central Plaza?",
        sentenceId: "s_listen_rm_u16_transport_5",
      },
      {
        title: "So sánh hơn nhấn mạnh (more tram)",
        explanation: "Cấu trúc \"more tram\" làm nổi bật mức độ chênh lệch giữa hai lựa chọn hoặc sự cải thiện rõ rệt trước và sau khi thay đổi.",
        example: "Only if your hotel lies west, otherwise simply ride two more tram stops.",
        sentenceId: "s_listen_rm_u16_transport_6",
      },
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
      { speaker: "Agent", text: "Scan the station map near exit B and wear your bike helmet safely.", vietnamese: "Hãy quét bản đồ ga gần lối ra B và đội mũ bảo hiểm thật an toàn.", ipa: "/skæn ðə ˈsteɪʃən mæp nɪr ˈeɡzɪt biː ənd wer jɔːr baɪk ˈhelmət ˈseɪfli./" },
    ],
    quizzes: [
      {
        question: "Which type of train ticket does Duc purchase?",
        options: [ "A monthly student pass", "Two one-way ferry passes", "A first-class sleeping berth", "A return ticket to Riverside Town" ],
        correctIndex: 3,
        explanation: "Duc requests: 'I would like one return train ticket to Riverside Town, please.'",
      },
      {
        question: "From which platform does the next fast train depart?",
        options: [ "Platform five", "Platform four", "Platform two", "Platform twelve" ],
        correctIndex: 0,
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
    accent: "en-AU",
    tags: ["A2", "Shadowing", "Transportation", "Commuting", "Roadmap"],
    vocab: [
      { word: "passenger", ipa: "/ˈpæs.ən.dʒɚ/", pos: "noun", vietnamese: "hành khách", detailMeaning: "Hành khách mua vé di chuyển trên máy bay, tàu hỏa, xe buýt hoặc xe ô tô cá nhân.", collocations: ["airline passenger","priority passenger"], example: "Every passenger taps a smart card before entering." },
      { word: "intersection", ipa: "/ˌɪn.tɚˈsek.ʃən/", pos: "noun", vietnamese: "ngã tư giao lộ", detailMeaning: "Nút giao ngã ba, ngã tư nơi hai hay nhiều tuyến phố giao cắt nhau, thường có đèn tín hiệu.", collocations: ["busy intersection","at the next intersection"], example: "Wait for green pedestrian lights at every intersection." },
      { word: "subway", ipa: "/ˈsʌb.weɪ/", pos: "noun", vietnamese: "tàu điện ngầm", detailMeaning: "Hệ thống tàu điện ngầm chạy tốc độ cao dưới lòng đất giúp tránh kẹt xe giờ cao điểm đô thị.", collocations: ["take the subway","nearest subway station"], example: "Taking the underground subway saves thirty minutes in heavy rain." },
      { word: "scooter", ipa: "/ˈskuː.tɚ/", pos: "noun", vietnamese: "xe điện / xe ga nhỏ", detailMeaning: "Xe trượt điện hai bánh gọn nhẹ hoặc xe tay ga dùng di chuyển quãng ngắn trong đô thị.", collocations: ["electric scooter","rent a scooter"], example: "Fasten your strap carefully when riding an electric scooter." },
    ],
    grammarNotes: [
      {
        title: "Liên từ tương phản / nhượng bộ (while)",
        explanation: "Từ nối \"while\" liên kết hai ý có tính đối chiếu hoặc phương án thay thế, giúp câu giao tiếp mạch lạc và sắc nét hơn.",
        example: "Stand politely behind the yellow safety line while metro trains pull into stations.",
        sentenceId: "s_shadow_rm_u16_transport_2",
      },
      {
        title: "Danh động từ V-ing sau giới từ (Before entering)",
        explanation: "Sau giới từ trong cụm \"Before entering\", động từ chuyển sang dạng V-ing để đóng vai trò như một danh từ chỉ hành động.",
        example: "Before entering a licensed taxi, check the meter and buckle your seatbelt.",
        sentenceId: "s_shadow_rm_u16_transport_5",
      },
    ],
    sentences: [
      { speaker: "Trang", text: "Every workday morning starts smoothly when we catch the seven o'clock city bus.", vietnamese: "Mỗi sáng đi làm đều suôn sẻ khi chúng ta bắt kịp chuyến xe buýt bảy giờ.", ipa: "/ˈevəri ˈwɜːkˌdeɪ ˈmɔːnɪŋ stɑːts ˈsmuːðli wen wiː kætʃ ðə ˈsevən əˈklɒk ˈsɪti bʌs./" },
      { speaker: "Trang", text: "Stand politely behind the yellow safety line while metro trains pull into stations.", vietnamese: "Đứng ngay ngắn phía sau vạch an toàn vàng khi tàu điện tiến vào ga nhé.", ipa: "/stænd pəˈlaɪtli bɪˈhaɪnd ðə ˈjeləʊ ˈseɪfti laɪn waɪl ˈmeˌtrəʊ treɪnz pʊl ˈɪntu ˈsteɪʃənz./" },
      { speaker: "Trang", text: "Remember to offer priority orange seats to elderly travelers and pregnant mothers.", vietnamese: "Nhớ nhường ghế ưu tiên màu cam cho người cao tuổi và các bà mẹ mang bầu.", ipa: "/rɪˈmembə tuː ˈɔːfə praɪˈɔːrəti ˈɔːrəndʒ siːts tuː ˈeldəli ˈtrævələz ənd ˈpreɡnənt ˈmʌðəz./" },
      { speaker: "Trang", text: "When pouring rain slows downtown traffic, taking the underground subway saves thirty minutes.", vietnamese: "Khi mưa lớn làm chậm xe cộ phố trung tâm, đi tàu điện ngầm tiết kiệm ba mươi phút.", ipa: "/wen ˈpɔːrɪŋ reɪn sləʊz ˈdaʊnˈtaʊn ˈtræfɪk, ˈteɪkɪŋ ði ˈʌndəɡraʊnd ˈsʌbˌweɪ seɪvz ˈθɜːˌdiː ˈmɪnəts./" },
      { speaker: "Trang", text: "Before entering a licensed taxi, check the meter and buckle your seatbelt.", vietnamese: "Trước khi lên taxi có phép, hãy kiểm tra đồng hồ và thắt dây an toàn.", ipa: "/bɪˈfɔː ˈentərɪŋ ə ˈlaɪsənst ˈtæksi, tʃek ðə ˈmiːtə ənd ˈbʌkəl jɔː ˈsiːtˌbelt./" },
      { speaker: "Trang", text: "Travel by train feels peaceful because passengers enjoy wide green countryside views.", vietnamese: "Đi bằng tàu hỏa thật thư thái vì hành khách được ngắm đồng quê xanh bát ngát.", ipa: "/ˈtrævəl baɪ treɪn fiːlz ˈpiːsfəl bɪˈkɔːz ˈpæsəndʒəz ˌenˈdʒɔɪ waɪd ɡriːn ˈkʌntriˌsaɪd vjuːz./" },
      { speaker: "Trang", text: "If you ride a scooter to school, fasten your strap at every intersection.", vietnamese: "Nếu đi xe scooter tới trường, hãy cài chặt quai mũ qua mọi ngã tư.", ipa: "/ɪf juː raɪd ə ˈskuːtə tuː skuːl, ˈfæsən jɔː stræp æt ˈevəri ˌɪntəˈsekʃən./" },
      { speaker: "Trang", text: "Buying weekly smart cards eliminates waiting inside long coin-machine lines.", vietnamese: "Mua thẻ thông minh theo tuần giúp khỏi phải xếp hàng dài chờ máy đổi xu.", ipa: "/ˈbaɪɪŋ ˈwiːkli smɑːt kɑːdz ɪˈlɪməˌneɪts ˈweɪtɪŋ ˌɪnˈsaɪd lɔːŋ kɔɪn məˈʃiːn laɪnz./" },
      { speaker: "Trang", text: "Download the live transit tracker app to see exactly when shuttles arrive.", vietnamese: "Tải ứng dụng theo dõi tuyến trực tiếp để biết chính xác mấy giờ xe trung chuyển tới.", ipa: "/ˈdaʊnˌləʊd ðə laɪv ˈtrænzɪt ˈtrækə æp tuː siː ɪɡˈzæktli wen ˈʃʌtəlz əˈaɪv./" },
      { speaker: "Trang", text: "Smart public commuting reduces city pollution and keeps daily schedules stress-free.", vietnamese: "Di chuyển bằng phương tiện công cộng thông minh giảm khói bụi và giúp ngày mới nhẹ nhàng.", ipa: "/smɑːt ˈpʌblɪk kəˈmjuːtɪŋ rəˈduːsəz ˈsɪti pəˈluːʃən ənd kiːps ˈdeɪli ˈskedʒʊlz stres friː./" },
    ],
    quizzes: [
      {
        question: "Where should riders stand when metro trains arrive?",
        options: [ "Close to the open tracks", "Right beside the escalators", "Behind the yellow safety line", "Near the parking ticket machine" ],
        correctIndex: 2,
        explanation: "Trang advises: 'Stand politely behind the yellow safety line while metro trains pull into stations.'",
      },
      {
        question: "Why do passengers enjoy traveling by train?",
        options: [ "Trains serve free hot pizza", "Trains travel faster than airplanes", "Every seat reclines into a bed", "Passengers see wide green countryside views" ],
        correctIndex: 3,
        explanation: "Trang mentions: 'Travel by train feels peaceful because passengers enjoy wide green countryside views.'",
      },
      {
        question: "What saves riders from waiting at coin machines?",
        options: [ "Buying weekly smart cards", "Asking strangers for cash", "Arriving at midnight", "Walking five miles instead" ],
        correctIndex: 0,
        explanation: "Trang notes: 'Buying weekly smart cards eliminates waiting inside long coin-machine lines.'",
      },
    ],
  },

  // Unit 17 Stage 4 (Dictation): Weather & Nature
  {
    id: "listen_rm_u17_weather",
    title: "Checking Weekend Forecast Before Camping",
    category: "Nature",
    accent: "en-GB",
    tags: ["A2", "Weather", "Climate", "Forecast", "Roadmap"],
    vocab: [
      { word: "forecast", ipa: "/ˈfɔː.kæst/", pos: "noun", vietnamese: "dự báo (thời tiết)", detailMeaning: "Bản dự báo thời tiết ngắn hạn hoặc báo cáo ước lượng nhu cầu tiêu thụ hàng hóa quý tới.", collocations: ["weather forecast","demand forecast"], example: "Always check the mountain forecast before pitching tents." },
      { word: "breeze", ipa: "/briːz/", pos: "noun", vietnamese: "làn gió nhẹ", detailMeaning: "Làn gió nhẹ thổi thoảng qua mang lại cảm giác thoáng mát dễ chịu.", collocations: ["cool breeze","gentle breeze"], example: "A cool ocean breeze dried our wet beach towels." },
      { word: "umbrella", ipa: "/ʌmˈbrel.ə/", pos: "noun", vietnamese: "cái ô, cây dù", detailMeaning: "Chiếc ô cầm tay bật mở giúp che mưa rào hoặc nắng gắt khi đi bộ ngoài trời.", collocations: ["bring an umbrella","open an umbrella"], example: "Carry a sturdy black umbrella during stormy afternoons." },
      { word: "sunshine", ipa: "/ˈsʌn.ʃaɪn/", pos: "noun", vietnamese: "ánh nắng mặt trời", detailMeaning: "Ánh nắng mặt trời ấm áp chiếu rọi mang lại bầu không khí rạng rỡ tươi vui.", collocations: ["morning sunshine","step out into the sunshine"], example: "Warm spring sunshine woke the garden wildflowers early." },
    ],
    grammarNotes: [
      {
        title: "Câu bị động (is expected)",
        explanation: "Dạng bị động \"is expected\" đưa sự việc hoặc đối tượng được xử lý làm trọng tâm câu nhằm tạo giọng điệu khách quan, chuyên nghiệp.",
        example: "Right, heavy pouring rain is expected on Sunday morning with chilly winds.",
        sentenceId: "s_listen_rm_u17_weather_6",
      },
      {
        title: "Liên từ tương phản / nhượng bộ (while)",
        explanation: "Từ nối \"while\" liên kết hai ý có tính đối chiếu hoặc phương án thay thế, giúp câu giao tiếp mạch lạc và sắc nét hơn.",
        example: "Smart plan, enjoying clear sunshine while respecting nature keeps trips safe.",
        sentenceId: "s_listen_rm_u17_weather_10",
      },
    ],
    sentences: [
      { speaker: "Khang", text: "Did you watch this morning's television weather forecast for the valley?", vietnamese: "Cậu đã xem bản tin dự báo thời tiết sáng nay trên tivi cho khu vực thung lũng chưa?", ipa: "/dɪd juː wɒtʃ ðɪs ˈmɔːnɪŋz ˈteləˌvɪʒən ˈweðə ˈfɔːˌkæst fɔː ðə ˈvæli?/" },
      { speaker: "Nga", text: "Yes, today feels bright and breezy with blue skies until four o'clock.", vietnamese: "Rồi, hôm nay trời nắng đẹp và thoáng gió với bầu trời xanh ngắt tới tận bốn giờ chiều.", ipa: "/jes, təˈdeɪ fiːlz braɪt ənd ˈbriːzi wɪð bluː skaɪz ənˈtɪl fɔː əˈklɒk./" },
      { speaker: "Khang", text: "What about Saturday when our photography club plans to hike Pine Hill?", vietnamese: "Thế còn ngày Thứ Bảy khi câu lạc bộ nhiếp ảnh định leo đồi Thông thì sao?", ipa: "/wʌt əˈbaʊt ˈsætədi wen ˈaʊə fəˈtɒɡrəfi klʌb plænz tuː haɪk paɪn hɪl?/" },
      { speaker: "Nga", text: "Saturday morning looks sunny and mild around twenty-four degrees Celsius.", vietnamese: "Sáng Thứ Bảy trời nắng ấm và ôn hòa tầm hai mươi bốn độ C đấy.", ipa: "/ˈsætədi ˈmɔːnɪŋ lʊks ˈsʌni ənd maɪld əˈaʊnd ˈtwentiˌfɔː dɪˈɡriːz ˈselsiəs./" },
      { speaker: "Khang", text: "Wait, look at the evening chart, dark thunderclouds might roll in overnight.", vietnamese: "Khoan, nhìn biểu đồ buổi tối kìa, mây giông tối màu có thể kéo về qua đêm đấy.", ipa: "/weɪt, lʊk æt ði ˈiːvnɪŋ tʃɑːt dɑːk ˈθʌndəˌklaʊdz maɪt rəʊl ɪn ˈəʊvəˈnaɪt./" },
      { speaker: "Nga", text: "Right, heavy pouring rain is expected on Sunday morning with chilly winds.", vietnamese: "Đúng vậy, dự báo sáng Chủ Nhật sẽ có mưa to như trút nước kèm gió lạnh.", ipa: "/raɪt, ˈhevi ˈpɔːrɪŋ reɪn ɪz ɪkˈspektəd ɒn ˈsʌnˌdeɪ ˈmɔːnɪŋ wɪð ˈtʃɪli wɪndz./" },
      { speaker: "Khang", text: "Let us pack waterproof jackets, sturdy hiking boots, and two compact umbrellas.", vietnamese: "Vậy tụi mình xếp áo khoác chống nước, giày leo núi chắc chắn và hai chiếc ô gấp nhé.", ipa: "/let ʌs pæk ˈwɔːtəˌpruːf ˈdʒækɪts, ˈstɜːdi ˈhaɪkɪŋ buːts, ənd tuː ˈkɒmpækt əmˈbreləz./" },
      { speaker: "Nga", text: "Morning mist often covers the mountain trail when autumn temperatures drop.", vietnamese: "Sương mù sáng sớm hay phủ kín lối mòn núi khi nhiệt độ mùa thu hạ xuống.", ipa: "/ˈmɔːnɪŋ mɪst ˈɔːfən ˈkʌvəz ðə ˈmaʊntən treɪl wen ˈɔːtəm ˈtemprətʃəz drɒp./" },
      { speaker: "Khang", text: "Should we start walking right after sunrise so we descend before rain?", vietnamese: "Tụi mình nên xuất phát ngay sau bình minh để xuống núi trước cơn mưa chứ?", ipa: "/ʃʊd wiː stɑːt ˈwɔːkɪŋ raɪt ˈæftə ˈsʌnˌraɪz səʊ wiː dɪˈsend bɪˈfɔː reɪn?/" },
      { speaker: "Nga", text: "Smart plan, enjoying clear sunshine while respecting nature keeps trips safe.", vietnamese: "Kế hoạch thông minh, tận hưởng nắng đẹp mà vẫn tôn trọng thiên nhiên sẽ luôn an toàn.", ipa: "/smɑːt plæn, ˌenˈdʒɔɪɪŋ klɪə ˈsʌnˌʃaɪn waɪl riˈspektɪŋ ˈneɪtʃə kiːps trɪps seɪf./" },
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
        options: [ "Warm calm tropical sunshine", "Clear dry desert winds", "Heavy pouring rain and chilly winds", "Thick midday snowfall" ],
        correctIndex: 2,
        explanation: "Nga warns: 'heavy pouring rain is expected on Sunday morning with chilly winds.'",
      },
      {
        question: "Why do Khang and Nga decide to start hiking right after sunrise?",
        options: [ "To meet rare birds at night", "To take sunset photos from home", "Because park tickets expire at noon", "To descend the hill before rain" ],
        correctIndex: 3,
        explanation: "Khang suggests: 'start walking right after sunrise so we descend before rain.'",
      },
    ],
  },

  // Unit 18 Stage 5 (Shadowing): Shopping & Currency
  {
    id: "shadow_rm_u18_shopping",
    title: "Asking for Discounts, Receipts & Card Payment",
    category: "Shopping",
    accent: "en-US",
    tags: ["A2", "Shadowing", "Shopping", "Prices", "Roadmap"],
    vocab: [
      { word: "discount", ipa: "/ˈdɪs.kaʊnt/", pos: "noun", vietnamese: "giảm giá, chiết khấu", detailMeaning: "Phần trăm hoặc số tiền giảm trừ trực tiếp khỏi giá niêm yết trong chương trình ưu đãi.", collocations: ["seasonal discount","apply a discount"], example: "Students receive a ten percent discount on backpacks." },
      { word: "contactless", ipa: "/ˈkɑːn.tækt.ləs/", pos: "adj", vietnamese: "thanh toán không tiếp xúc", detailMeaning: "Hình thức thanh toán không chạm chỉ cần đưa thẻ chip hoặc điện thoại lại gần thiết bị đọc.", collocations: ["contactless tap","contactless payment"], example: "Do you accept contactless debit cards at this counter?" },
      { word: "receipt", ipa: "/rɪˈsiːt/", pos: "noun", vietnamese: "hóa đơn mua hàng", detailMeaning: "Biên lai giấy hoặc hóa đơn điện tử chứng minh giao dịch thanh toán thành công làm căn cứ đổi trả.", collocations: ["keep your receipt","digital receipt"], example: "Keep your printed purchase receipt for exchanges within seven days." },
      { word: "exchange", ipa: "/ɪksˈtʃeɪndʒ/", pos: "noun", vietnamese: "chính sách đổi trả hàng", detailMeaning: "Thủ tục đổi sang kích cỡ, màu sắc hoặc sản phẩm khác thay vì hoàn tiền tại quầy bán lẻ.", collocations: ["exchange policy","make an exchange"], example: "Could you explain your store exchange and return rules?" },
    ],
    grammarNotes: [
      {
        title: "Câu hỏi gián tiếp / Mệnh đề danh ngữ (Indirect Question)",
        explanation: "Trong phần \"check whether there is any weekend discoun...\", chủ ngữ đứng trước động từ theo trật tự câu trần thuật thay vì đảo trợ động từ như câu hỏi trực tiếp.",
        example: "Could you check whether there is any weekend discount on gift sets?",
        sentenceId: "s_shadow_rm_u18_shopping_2",
      },
      {
        title: "Lời đề nghị lịch sự với \"could you\"",
        explanation: "Cấu trúc \"could you...\" giúp câu yêu cầu, xin phép hoặc mời khách trở nên nhã nhặn và giàu tính hợp tác hơn hẳn câu mệnh lệnh.",
        example: "Before I leave, could you explain your store exchange and return rules?",
        sentenceId: "s_shadow_rm_u18_shopping_6",
      },
    ],
    sentences: [
      { speaker: "Shopper", text: "Excuse me, how much does this ceramic travel mug cost today?", vietnamese: "Xin lỗi, chiếc cốc giữ nhiệt bằng gốm này hôm nay giá bao nhiêu vậy ạ?", ipa: "/ɪkˈskjuːs miː, haʊ mʌtʃ dʌz ðɪs sərˈæmɪk ˈtrævəl mʌɡ kɑːst təˈdeɪ?/" },
      { speaker: "Shopper", text: "Could you check whether there is any weekend discount on gift sets?", vietnamese: "Bạn kiểm tra giúp xem bộ quà tặng có chương trình giảm giá cuối tuần không?", ipa: "/kʊd juː tʃek ˈweðər ðer ɪz ˈeni ˈwiːˌkend dɪˈskaʊnt ɑːn ɡɪft sets?/" },
      { speaker: "Shopper", text: "Paying twenty-eight dollars feels fair since the stainless lid resists leaks.", vietnamese: "Trả hai mươi tám đô cũng hợp lý vì nắp thép không gỉ chống tràn tốt.", ipa: "/ˈpeɪɪŋ ˈtwenti eɪt ˈdɑːlərz fiːlz fer sɪns ðə ˈsteɪnləs lɪd rɪˈzɪsts liːks./" },
      { speaker: "Shopper", text: "By the way, do you accept contactless debit cards or only local cash?", vietnamese: "À nhân tiện, cửa hàng có nhận thẻ ghi nợ chạm hay chỉ nhận tiền mặt nội địa?", ipa: "/baɪ ðə weɪ, duː juː ækˈsept ˈkɑːntæktˌles ˈdebɪt kɑːrdz ɔːr ˈoʊnli ˈloʊkəl kæʃ?/" },
      { speaker: "Shopper", text: "Awesome, let me tap my phone wallet gently against the white reader screen.", vietnamese: "Tuyệt quá, để mình chạm nhẹ ví điện thoại vào màn hình máy quét trắng nhé.", ipa: "/ˈɑːsəm, let miː tæp maɪ foʊn ˈwɔːlət ˈdʒentli əˈɡenst ðə waɪt ˈriːdər skriːn./" },
      { speaker: "Shopper", text: "Before I leave, could you explain your store exchange and return rules?", vietnamese: "Trước khi về, bạn nói rõ giúp mình quy định đổi trả hàng của cửa hàng nhé?", ipa: "/bɪˈfɔːr aɪ liːv, kʊd juː ɪkˈspleɪn jɔːr stɔːr ɪksˈtʃeɪndʒ ənd rɪˈtɜːrn ruːlz?/" },
      { speaker: "Shopper", text: "I will definitely keep the printed purchase receipt tucked inside my leather wallet.", vietnamese: "Mình chắc chắn sẽ giữ kỹ hóa đơn giấy in cất gọn trong ví da.", ipa: "/aɪ wɪl ˈdefənətli kiːp ðə ˈprɪntɪd ˈpɜːrtʃəs rɪˈsiːt tʌkt ˌɪnˈsaɪd maɪ ˈleðər ˈwɔːlət./" },
      { speaker: "Shopper", text: "Can she exchange lavender for mint within seven days if she prefers?", vietnamese: "Bạn ấy có thể đổi màu oải hương lấy bạc hà trong bảy ngày nếu thích hơn không?", ipa: "/kæn ʃiː ɪksˈtʃeɪndʒ ˈlævəndər fɔːr mɪnt wɪˈðɪn ˈsevən deɪz ɪf ʃiː prəˈfɜːrz?/" },
      { speaker: "Shopper", text: "Buying thoughtful presents within budget feels much smarter than impulse shopping.", vietnamese: "Mua quà tinh tế vừa túi tiền thông minh hơn hẳn việc mua sắm bốc đồng.", ipa: "/ˈbaɪɪŋ ˈθɔːtfəl ˈprezənts wɪˈðɪn ˈbʌdʒɪt fiːlz mʌtʃ ˈsmɑːrtər ðæn ˈɪmpəls ˈʃɑːpɪŋ./" },
      { speaker: "Shopper", text: "Thanks for wrapping the box nicely; have a wonderful sales shift today.", vietnamese: "Cảm ơn bạn đã gói hộp thật đẹp; chúc bạn ca bán hàng hôm nay thật vui.", ipa: "/θæŋks fɔːr ˈræpɪŋ ðə bɑːks ˈnaɪsli; hæv ə ˈwʌndərfəl seɪlz ʃɪft təˈdeɪ./" },
    ],
    quizzes: [
      {
        question: "How much does the ceramic travel mug cost?",
        options: [ "Twenty-eight dollars", "Eighteen dollars", "Thirty-four dollars", "Forty dollars" ],
        correctIndex: 0,
        explanation: "The shopper mentions: 'Paying twenty-eight dollars feels fair.'",
      },
      {
        question: "How does the shopper complete payment?",
        options: [ "Using crumpled paper cash", "Tapping a phone wallet on the reader", "Writing a bank check", "Redeeming air miles points" ],
        correctIndex: 1,
        explanation: "The shopper says: 'let me tap my phone wallet gently against the white reader screen.'",
      },
      {
        question: "Where will the shopper store the purchase receipt?",
        options: [ "Inside the shopping bag", "In an email inbox only", "Tucked inside a leather wallet", "Left on the store counter" ],
        correctIndex: 2,
        explanation: "The shopper vows: 'keep the printed purchase receipt tucked inside my leather wallet.'",
      },
    ],
  },

  // Unit 19 Stage 4 (Dictation): School & Education
  {
    id: "listen_rm_u19_school",
    title: "Organizing Notebooks for Tomorrow's Classes",
    category: "Education",
    accent: "en-US",
    tags: ["A2", "School", "Stationery", "Subjects", "Roadmap"],
    vocab: [
      { word: "dictionary", ipa: "/ˈdɪk.ʃən.er.i/", pos: "noun", vietnamese: "từ điển", detailMeaning: "Từ điển giấy hoặc ứng dụng tra cứu phát âm, từ loại, nghĩa và ví dụ sử dụng từ vựng.", collocations: ["look up in a dictionary","bilingual dictionary"], example: "Keep a compact pocket dictionary on your study shelf." },
      { word: "calculator", ipa: "/ˈkæl.kjə.leɪ.t̬ɚ/", pos: "noun", vietnamese: "máy tính bỏ túi", detailMeaning: "Thiết bị cầm tay hoặc tiện ích kỹ thuật số thực hiện nhanh các phép tính toán học và tài chính.", collocations: ["scientific calculator","use a calculator"], example: "Students must bring a scientific calculator for math tests." },
      { word: "revision", ipa: "/rɪˈvɪʒ.ən/", pos: "noun", vietnamese: "việc ôn tập bài thi", detailMeaning: "Quá trình ôn tập củng cố kiến thức trước kỳ thi hoặc bản chỉnh sửa cập nhật tài liệu.", collocations: ["exam revision","final revision"], example: "Tidy notes today make final exam revision much easier." },
      { word: "highlighter", ipa: "/ˈhaɪ.laɪ.t̬ɚ/", pos: "noun", vietnamese: "bút dạ quang đánh dấu", detailMeaning: "Bút dạ màu huỳnh quang dùng để tô nổi bật ý chính trong sách giáo khoa hoặc tài liệu ôn tập.", collocations: ["yellow highlighter","mark with a highlighter"], example: "Use a pastel highlighter to mark key history dates." },
    ],
    grammarNotes: [
      {
        title: "Danh động từ V-ing sau giới từ (for reading)",
        explanation: "Sau giới từ trong cụm \"for reading\", động từ chuyển sang dạng V-ing để đóng vai trò như một danh từ chỉ hành động.",
        example: "Sure, I also borrowed an illustrated English dictionary for reading class.",
        sentenceId: "s_listen_rm_u19_school_8",
      },
      {
        title: "Động từ khuyết thiếu chỉ nghĩa vụ / lời khuyên (have to)",
        explanation: "Cụm \"have to hand\" dùng \"have to\" để nêu khuyến nghị hợp lý, nhắc nhở quy định bắt buộc hoặc bày tỏ nhu cầu cần thiết.",
        example: "Do we have to hand in the geography map essay before lunchtime?",
        sentenceId: "s_listen_rm_u19_school_5",
      },
    ],
    sentences: [
      { speaker: "Minh", text: "Did you pack your pencil case and blue geometry ruler for tomorrow?", vietnamese: "Cậu đã xếp hộp bút và thước kẻ hình học màu xanh cho ngày mai chưa?", ipa: "/dɪd juː pæk jɔːr ˈpensəl keɪs ənd bluː dʒiˈɑːmətri ˈruːlər fɔːr təˈmɑːˌroʊ?/" },
      { speaker: "Hanh", text: "Almost done, I am sliding two yellow highlighters and an eraser inside.", vietnamese: "Gần xong rồi, tớ đang bỏ thêm hai cây bút dạ quang vàng và cục tẩy vào đây.", ipa: "/ˈɔːlˌmoʊst dʌn, aɪ æm ˈslaɪdɪŋ tuː ˈjeloʊ ˈhaɪˌlaɪtərz ənd æn ɪˈreɪsər ˌɪnˈsaɪd./" },
      { speaker: "Minh", text: "Remember our first period starts with algebra, so bring your solar calculator.", vietnamese: "Nhớ tiết đầu tiên ngày mai là môn đại số nên nhớ mang máy tính bỏ túi năng lượng nhé.", ipa: "/rɪˈmembər ˈaʊər fɜːrst ˈpɪriəd stɑːrts wɪð ˈældʒəbrə, soʊ brɪŋ jɔːr ˈsoʊlər ˈkælkjəˌleɪtər./" },
      { speaker: "Hanh", text: "Good reminder, yesterday I almost forgot my chemistry lab notebook at home.", vietnamese: "Nhắc hay đấy, hôm qua tớ suýt bỏ quên quyển vở thực hành hóa học ở nhà.", ipa: "/ɡʊd riˈmaɪndər, ˈjestərˌdeɪ aɪ ˈɔːlˌmoʊst fərˈɡɑːt maɪ ˈkeməstri læb ˈnoʊtˌbʊk æt hoʊm./" },
      { speaker: "Minh", text: "Do we have to hand in the geography map essay before lunchtime?", vietnamese: "Tụi mình có bắt buộc phải nộp bài luận bản đồ địa lý trước giờ ăn trưa không?", ipa: "/duː wiː hæv tuː hænd ɪn ðə dʒiˈɑːɡrəfi mæp ˈeseɪ bɪˈfɔːr ˈlʌntʃˌtaɪm?/" },
      { speaker: "Hanh", text: "Yes, Ms. Huong asked every student to drop essays into locker seven.", vietnamese: "Có đấy, cô Hương dặn tất cả học sinh bỏ bài luận vào tủ khóa số bảy.", ipa: "/jes, mɪz hɜːŋ æskt ˈevəri ˈstuːdənt tuː drɑːp ˈeseɪz ˈɪntu ˈlɑːkər ˈsevən./" },
      { speaker: "Minh", text: "Let us meet inside the quiet second-floor library to review history dates.", vietnamese: "Tụi mình hẹn gặp trong thư viện tầng hai yên tĩnh để ôn lại các mốc lịch sử đi.", ipa: "/let ʌs miːt ˌɪnˈsaɪd ðə ˈkwaɪət ˈsekənd flɔːr ˈlaɪbreˌriː tuː ˌriːˈvjuː ˈhɪstəri deɪts./" },
      { speaker: "Hanh", text: "Sure, I also borrowed an illustrated English dictionary for reading class.", vietnamese: "Chắc chắn rồi, tớ còn mượn thêm cuốn từ điển tiếng Anh minh họa cho tiết đọc.", ipa: "/ʃʊr, aɪ ˈɔːlsoʊ ˈbɑːˌroʊd æn ˈɪləˌstreɪtəd ˈɪŋɡlɪʃ ˈdɪkʃəˌneri fɔːr ˈriːdɪŋ klæs./" },
      { speaker: "Minh", text: "Should we copy those clear biology diagrams with colored ballpoint pens?", vietnamese: "Mình có nên chép mấy sơ đồ sinh học rõ nét bằng bút bi nhiều màu không?", ipa: "/ʃʊd wiː ˈkɑːpi ðoʊz klɪr baɪˈɑːlədʒi ˈdaɪəˌɡræmz wɪð ˈkʌlərd ˈbɔːlpɔɪnt penz?/" },
      { speaker: "Hanh", text: "Yes, tidy notes today make final exam revision ten times easier next month.", vietnamese: "Ừ, ghi chép gọn gàng hôm nay sẽ giúp ôn thi cuối kỳ tháng tới nhàn hơn gấp mười.", ipa: "/jes, ˈtaɪdi noʊts təˈdeɪ meɪk ˈfaɪnəl ɪɡˈzæm riˈvɪʒən ten taɪmz ˈiːziər nekst mʌnθ./" },
    ],
    quizzes: [
      {
        question: "Which class is the students' very first period tomorrow?",
        options: [ "Biology", "Chemistry lab", "World history", "Algebra" ],
        correctIndex: 3,
        explanation: "Minh reminds Hanh: 'our first period starts with algebra, so bring your solar calculator.'",
      },
      {
        question: "Where must students place their geography map essays?",
        options: [ "Into locker number seven", "On the library return cart", "Inside the science classroom", "At the school reception desk" ],
        correctIndex: 0,
        explanation: "Hanh clarifies: 'Ms. Huong asked every student to drop essays into locker seven.'",
      },
      {
        question: "What did Hanh borrow for reading class?",
        options: [ "A thick geography atlas", "An illustrated English dictionary", "A new calculator battery", "A music notebook" ],
        correctIndex: 1,
        explanation: "Hanh states: 'I also borrowed an illustrated English dictionary for reading class.'",
      },
    ],
  },

  // Unit 20 Stage 4 (Dictation): Jobs & Occupations
  {
    id: "listen_rm_u20_jobs",
    title: "Talking About Careers & Workplace Roles",
    category: "Career",
    accent: "en-AU",
    tags: ["A2", "Jobs", "Occupations", "Roadmap"],
    vocab: [
      { word: "architect", ipa: "/ˈɑːr.kə.tekt/", pos: "noun", vietnamese: "kiến trúc sư", detailMeaning: "Chuyên gia thiết kế bản vẽ công trình xây dựng hoặc kiến trúc tổng thể cho hệ thống phần mềm.", collocations: ["lead architect","software architect"], example: "An architect designs safe, sunlit homes and schools." },
      { word: "blueprints", ipa: "/ˈbluː.prɪnts/", pos: "noun", vietnamese: "bản vẽ thiết kế kỹ thuật", detailMeaning: "Hệ thống bản vẽ kỹ thuật chi tiết mô tả kết cấu, kích thước và vị trí lắp đặt của công trình.", collocations: ["review the blueprints","revised blueprints"], example: "Architects review computer blueprints before visiting construction sites." },
      { word: "paramedic", ipa: "/ˌpeə.əˈmed.ɪk/", pos: "noun", vietnamese: "nhân viên y tế cấp cứu", detailMeaning: "Chuyên viên cấp cứu ngoại viện có kỹ năng sơ cứu nâng cao trên xe cứu thương trước khi nhập viện.", collocations: ["trained paramedic","call a paramedic"], example: "Our neighbor became a paramedic to help injured drivers fast." },
      { word: "colleague", ipa: "/ˈkɒ.liːɡ/", pos: "noun", vietnamese: "đồng nghiệp", detailMeaning: "Đồng nghiệp làm việc chung phòng ban hoặc phối hợp cùng dự án trong công ty.", collocations: ["senior colleague","trusted colleague"], example: "Every colleague shares helpful ideas during team lunches." },
    ],
    grammarNotes: [
      {
        title: "Liên từ tương phản / nhượng bộ (though)",
        explanation: "Từ nối \"though\" liên kết hai ý có tính đối chiếu hoặc phương án thay thế, giúp câu giao tiếp mạch lạc và sắc nét hơn.",
        example: "Both, though her colleagues check structural safety with civil engineers daily.",
        sentenceId: "s_listen_rm_u20_jobs_4",
      },
      {
        title: "Danh động từ V-ing sau giới từ (after finishing)",
        explanation: "Sau giới từ trong cụm \"after finishing\", động từ chuyển sang dạng V-ing để đóng vai trò như một danh từ chỉ hành động.",
        example: "Truthfully, I hope to become a software developer after finishing university.",
        sentenceId: "s_listen_rm_u20_jobs_7",
      },
    ],
    sentences: [
      { speaker: "Tuan", text: "What does your elder sister Nadia do for a living nowadays, Mai?", vietnamese: "Dạo này chị gái Nadia của Mai đang làm công việc gì thế?", ipa: "/wʌt dʌz jɔː ˈeldə ˈsɪstə ˈnædjə duː fɔː ə ˈlɪvɪŋ ˈnaʊəˌdeɪz, maɪ?/" },
      { speaker: "Mai", text: "She works as an architect designing eco-friendly schools in central provinces.", vietnamese: "Chị ấy làm kiến trúc sư chuyên thiết kế các ngôi trường thân thiện môi trường ở miền Trung.", ipa: "/ʃiː wɜːks æz æn ˈɑːkəˌtekt dɪˈzaɪnɪŋ ˈiːkəʊ ˈfrendli skuːlz ɪn ˈsentrəl ˈprɒvənsəz./" },
      { speaker: "Tuan", text: "How inspiring, does she spend most hours on computer blueprints or construction sites?", vietnamese: "Truyền cảm hứng quá, chị ấy dành phần lớn thời gian vẽ bản thiết kế hay ra công trường?", ipa: "/haʊ ˌɪnˈspaɪrɪŋ, dʌz ʃiː spend məʊst ˈaʊəz ɒn kəmˈpjuːtə ˈbluːˌprɪnts ɔː kənˈstrʌkʃən saɪts?/" },
      { speaker: "Mai", text: "Both, though her colleagues check structural safety with civil engineers daily.", vietnamese: "Cả hai luôn, nhưng đồng nghiệp của chị cùng kỹ sư xây dựng kiểm tra an toàn mỗi ngày.", ipa: "/bəʊθ, ðəʊ hɜː ˈkɒliɡz tʃek ˈstrʌktʃərəl ˈseɪfti wɪð ˈsɪvəl ˈendʒəˈnɪəz ˈdeɪli./" },
      { speaker: "Tuan", text: "My uncle is a bakery chef; my mother is a school librarian.", vietnamese: "Chú mình là đầu bếp tiệm bánh; mẹ mình là thủ thư trường học.", ipa: "/maɪ ˈʌŋkəl ɪz ə ˈbeɪkəri ʃef; maɪ ˈmʌðə ɪz ə skuːl laɪˈbreˌriːən./" },
      { speaker: "Mai", text: "That explains why your family reads great novels while eating warm pastries!", vietnamese: "Thảo nào nhà cậu vừa đọc tiểu thuyết hay vừa được thưởng thức bánh nướng ấm nóng!", ipa: "/ðæt ɪkˈspleɪnz waɪ jɔː ˈfæməli riːdz ɡreɪt ˈnɒvəlz waɪl ˈiːtɪŋ wɔːm ˈpeɪstriz!/" },
      { speaker: "Tuan", text: "Truthfully, I hope to become a software developer after finishing university.", vietnamese: "Thật ra tớ hy vọng trở thành lập trình viên phần mềm sau khi tốt nghiệp đại học.", ipa: "/ˈtruːθfəli, aɪ həʊp tuː bɪˈkʌm ə ˈsɔːfˌtweə dɪˈveləpə ˈæftə ˈfɪnɪʃɪŋ ˌjuːnəˈvɜːsəti./" },
      { speaker: "Mai", text: "Our neighbor Tim became a paramedic so he helps injured drivers fast.", vietnamese: "Anh hàng xóm Tim trở thành nhân viên y tế cấp cứu để hỗ trợ người bị tai nạn nhanh chóng.", ipa: "/ˈaʊə ˈneɪbə tɪm bɪˈkeɪm ə ˌperəˈmedɪk səʊ hiː helps ˈɪndʒəd ˈdraɪvəz fæst./" },
      { speaker: "Tuan", text: "Every honest job, from dentist to delivery driver, keeps modern cities humming smoothly.", vietnamese: "Mọi nghề nghiệp chân chính, từ nha sĩ tới tài xế giao hàng—đều giúp thành phố vận hành trơn tru.", ipa: "/ˈevəri ˈɒnəst dʒɒb frʌm ˈdentəst tuː dɪˈlɪvəri ˈdraɪvə kiːps ˈmɒdən ˈsɪtiz ˈhʌmɪŋ ˈsmuːðli./" },
      { speaker: "Mai", text: "I agree completely, hard work and kindness shine brightly across any career path.", vietnamese: "Mình hoàn toàn đồng ý, sự chăm chỉ và tử tế luôn tỏa sáng ở bất cứ ngành nghề nào.", ipa: "/aɪ əˈɡriː kəmˈpliːtli, hɑːd wɜːk ənd ˈkaɪndnəs ʃaɪn ˈbraɪtli əˈkrɔːs ˈeni kərˈɪə pæθ./" },
    ],
    quizzes: [
      {
        question: "What is Mai's elder sister Nadia's profession?",
        options: [ "A hospital nurse", "A newspaper journalist", "An architect", "A senior accountant" ],
        correctIndex: 2,
        explanation: "Mai says: 'She works as an architect designing eco-friendly schools.'",
      },
      {
        question: "What does Tuan's mother do for a living?",
        options: [ "A bakery chef", "A software engineer", "A dental assistant", "A school librarian" ],
        correctIndex: 3,
        explanation: "Tuan states: 'My uncle is a bakery chef; my mother is a school librarian.'",
      },
      {
        question: "What career does Tuan plan to pursue after university?",
        options: [ "Software developer", "City bus driver", "Paramedic", "Landscape photographer" ],
        correctIndex: 0,
        explanation: "Tuan hopes: 'to become a software developer after finishing university.'",
      },
    ],
  },

  // Unit 20 Stage 5 (Shadowing): Jobs & Occupations
  {
    id: "shadow_rm_u20_jobs",
    title: "Answering Warm Job Interview Questions",
    category: "Career",
    accent: "en-US",
    tags: ["A2", "Shadowing", "Career", "Interview", "Roadmap"],
    vocab: [
      { word: "experience", ipa: "/ɪkˈspɪr.i.əns/", pos: "noun", vietnamese: "kinh nghiệm làm việc", detailMeaning: "Kiến thức thực tế tích lũy qua quá trình làm việc hoặc cảm nhận tổng thể của khách hàng.", collocations: ["hands-on experience","customer experience"], example: "Summer cafe work gave me great customer experience." },
      { word: "spreadsheet", ipa: "/ˈspred.ʃiːt/", pos: "noun", vietnamese: "bảng tính số liệu", detailMeaning: "Tệp bảng tính điện tử chứa hàng cột công thức dùng theo dõi chi tiêu, kho hàng và KPI.", collocations: ["update the spreadsheet","shared spreadsheet"], example: "I enjoy solving everyday spreadsheet problems for the team." },
      { word: "punctual", ipa: "/ˈpʌŋk.tʃu.əl/", pos: "adj", vietnamese: "đúng giờ", detailMeaning: "Tác phong đến hẹn, mở họp hoặc khởi hành đúng giờ chuẩn xác không để người khác phải đợi.", collocations: ["always punctual","punctual departure"], example: "Managers appreciate punctual interns who prepare early." },
      { word: "deadlines", ipa: "/ˈded.laɪnz/", pos: "noun", vietnamese: "thời hạn hoàn thành", detailMeaning: "Các mốc thời gian chót bắt buộc phải hoàn thành và bàn giao hạng mục dự án đúng cam kết.", collocations: ["meet tight deadlines","miss deadlines"], example: "College projects taught me to meet weekly deadlines calmly." },
    ],
    grammarNotes: [
      {
        title: "Danh động từ V-ing sau giới từ (for inviting)",
        explanation: "Sau giới từ trong cụm \"for inviting\", động từ chuyển sang dạng V-ing để đóng vai trò như một danh từ chỉ hành động.",
        example: "Good morning! Thank you for inviting me for the junior coordinator role.",
        sentenceId: "s_shadow_rm_u20_jobs_1",
      },
      {
        title: "Lời đề nghị lịch sự với \"Could you\"",
        explanation: "Cấu trúc \"Could you...\" giúp câu yêu cầu, xin phép hoặc mời khách trở nên nhã nhặn và giàu tính hợp tác hơn hẳn câu mệnh lệnh.",
        example: "Could you share how a morning training session works for new hires?",
        sentenceId: "s_shadow_rm_u20_jobs_9",
      },
    ],
    sentences: [
      { speaker: "Alex", text: "Good morning! Thank you for inviting me for the junior coordinator role.", vietnamese: "Chào buổi sáng! Cảm ơn anh chị đã mời em phỏng vấn vị trí điều phối viên.", ipa: "/ɡʊd ˈmɔːrnɪŋ! θæŋk juː fɔːr ˌɪnˈvaɪtɪŋ miː fɔːr ðə ˈdʒuːnjər koʊˈɔːrdəˌneɪtər roʊl./" },
      { speaker: "Alex", text: "Over the past two summers, I gained practical customer experience at a bookshop.", vietnamese: "Trong hai mùa hè vừa qua, em đã tích lũy kinh nghiệm tiếp khách thực tế tại nhà sách.", ipa: "/ˈoʊvər ðə pæst tuː ˈsʌmərz, aɪ ɡeɪnd ˈpræktəkəl ˈkʌstəmər ɪkˈspɪriəns æt ə ˈbʊkˌʃɑːp./" },
      { speaker: "Alex", text: "Working with a kind team taught me to listen well under pressure.", vietnamese: "Làm việc cùng tập thể tốt giúp em biết lắng nghe kỹ dưới áp lực.", ipa: "/ˈwɜːrkɪŋ wɪð ə kaɪnd tiːm tɔːt miː tuː ˈlɪsən wel ˈʌndər ˈpreʃər./" },
      { speaker: "Alex", text: "One strength I always bring is being punctual and well organized.", vietnamese: "Một thế mạnh em luôn mang tới là tác phong đúng giờ và ngăn nắp.", ipa: "/wʌn streŋkθ aɪ ˈɔːlˌweɪz brɪŋ ɪz ˈbiːɪŋ ˈpʌŋktʃuəl ənd wel ˈɔːrɡəˌnaɪzd./" },
      { speaker: "Alex", text: "I love solving everyday spreadsheet problems and supporting polite client requests.", vietnamese: "Em thích xử lý các bài toán bảng tính hằng ngày và hỗ trợ yêu cầu khách hàng lịch sự.", ipa: "/aɪ lʌv ˈsɑːlvɪŋ ˈevriˈdeɪ ˈspredˌʃiːt ˈprɑːbləmz ənd səˈpɔːrtɪŋ pəˈlaɪt ˈklaɪənt rɪˈkwests./" },
      { speaker: "Alex", text: "Because I speak fluent Vietnamese and clear English, helping foreign guests feels natural.", vietnamese: "Vì em nói thông thạo tiếng Việt và tiếng Anh rõ ràng nên việc đón khách quốc tế rất tự nhiên.", ipa: "/bɪˈkɔːz aɪ spiːk ˈfluːənt ˌviːetnəˈmiːz ənd klɪr ˈɪŋɡlɪʃ, ˈhelpɪŋ ˈfɔːrən ɡests fiːlz ˈnætʃərəl./" },
      { speaker: "Alex", text: "During college projects, I learned to meet weekly deadlines without rushing on Fridays.", vietnamese: "Qua các đồ án đại học, em học cách hoàn thành hạn tuần mà không nước đến chân mới nhảy.", ipa: "/ˈdʊrɪŋ ˈkɑːlɪdʒ ˈprɑːdʒekts, aɪ lɜːrnd tuː miːt ˈwiːkli ˈdedˌlaɪnz wɪˈθaʊt ˈrʌʃɪŋ ɑːn ˈfraɪdiz./" },
      { speaker: "Alex", text: "I am eager to learn new tools and grow beside experienced mentors.", vietnamese: "Em rất háo hức học công cụ mới và trưởng thành cạnh các anh chị hướng dẫn.", ipa: "/aɪ æm ˈiːɡər tuː lɜːrn nuː tuːlz ənd ɡroʊ bɪˈsaɪd ɪkˈspɪriənst ˈmentərz./" },
      { speaker: "Alex", text: "Could you share how a morning training session works for new hires?", vietnamese: "Anh chị có thể chia sẻ một buổi đào tạo sáng cho nhân sự mới diễn ra thế nào ạ?", ipa: "/kʊd juː ʃer haʊ ə ˈmɔːrnɪŋ ˈtreɪnɪŋ ˈseʃən wɜːrks fɔːr nuː ˈhaɪərz?/" },
      { speaker: "Alex", text: "Thank you again for your time; I hope we can work together.", vietnamese: "Cảm ơn anh chị lần nữa đã dành thời gian; em rất mong sớm được làm việc cùng mọi người.", ipa: "/θæŋk juː əˈɡen fɔːr jɔːr taɪm; aɪ hoʊp wiː kæn wɜːrk təˈɡeðər./" },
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
        options: [ "Painting office ceilings", "Driving fast delivery trucks", "Being punctual and well organized", "Fixing heavy coffee machines" ],
        correctIndex: 2,
        explanation: "Alex emphasizes: 'One strength I always bring is being punctual and well organized.'",
      },
      {
        question: "What question does Alex ask at the end of the interview?",
        options: [ "How many vacation weeks managers take", "When the company celebrates birthdays", "Where employees park motorcycles free", "What a typical morning training session looks like" ],
        correctIndex: 3,
        explanation: "Alex asks: 'Could you share how a morning training session works for new hires?'",
      },
    ],
  },

  // Unit 21 Stage 4 (Dictation): Hobbies & Sports
  {
    id: "listen_rm_u21_hobbies",
    title: "Making Weekend Plans for Badminton & Yoga",
    category: "Lifestyle",
    accent: "en-US",
    tags: ["A2", "Sports", "Hobbies", "PlayGoDo", "Roadmap"],
    vocab: [
      { word: "badminton", ipa: "/ˈbæd.mɪn.tən/", pos: "noun", vietnamese: "môn cầu lông", detailMeaning: "Bộ môn thể thao đánh cầu qua lưới bằng vợt nhẹ, thường chơi đơn hoặc đánh đôi trong nhà.", collocations: ["play badminton","badminton racket"], example: "We play fast badminton matches after school on Fridays." },
      { word: "trophy", ipa: "/ˈtroʊ.fi/", pos: "noun", vietnamese: "cúp vô địch", detailMeaning: "Chiếc cúp danh dự trao tặng cho đội hoặc cá nhân xuất sắc giành chiến thắng trong giải đấu.", collocations: ["lift the trophy","championship trophy"], example: "Winning our doubles trophy calls for sweet celebration!" },
      { word: "stretching", ipa: "/ˈstretʃ.ɪŋ/", pos: "noun", vietnamese: "bài tập giãn cơ", detailMeaning: "Các động tác giãn cơ nhẹ nhàng giúp nới lỏng khớp cổ vai gáy trước hoặc sau khi tập luyện.", collocations: ["morning stretching","gentle stretching"], example: "Gentle stretching prevents sore knees after cycling." },
      { word: "racket", ipa: "/ˈræk.ɪt/", pos: "noun", vietnamese: "chiếc vợt (cầu lông/tennis)", detailMeaning: "Chiếc vợt căng cước dùng đánh bóng trong môn cầu lông, quần vợt hoặc bóng bàn.", collocations: ["spare racket","badminton racket"], example: "Don't forget to pack your spare badminton racket." },
    ],
    grammarNotes: [
      {
        title: "Động từ chỉ sở thích theo sau bởi V-ing (enjoy during)",
        explanation: "Sau động từ \"enjoy\" diễn đạt sở thích hoặc thói quen, động từ tiếp theo chia ở dạng V-ing (during) như một danh động từ.",
        example: "Awesome! What sports do your cousins usually enjoy during summer mornings?",
        sentenceId: "s_listen_rm_u21_hobbies_4",
      },
      {
        title: "Cấu trúc want to + V0 (want to play)",
        explanation: "Động từ chỉ mong muốn/sở thích trong \"want to play\" kết hợp trực tiếp với động từ nguyên mẫu có \"to\" để nêu dự định hoặc thói quen yêu thích.",
        example: "Hey Phuong, do you want to play badminton with our neighbors tomorrow afternoon?",
        sentenceId: "s_listen_rm_u21_hobbies_1",
      },
    ],
    sentences: [
      { speaker: "Phat", text: "Hey Phuong, do you want to play badminton with our neighbors tomorrow afternoon?", vietnamese: "Này Phương, chiều mai cậu có muốn đánh cầu lông cùng mấy bạn hàng xóm không?", ipa: "/heɪ fuˈɔːŋ, duː juː wɑːnt tuː pleɪ ˈbædˌmɪntən wɪð ˈaʊər ˈneɪbərz təˈmɑːˌroʊ ˌæftərˈnuːn?/" },
      { speaker: "Phuong", text: "I would love to! Remember I recently broke my racket strings last Sunday.", vietnamese: "Thích quá đi chứ! Nhưng nhớ hôm Chủ Nhật vừa rồi tớ mới bị đứt dây vợt rồi.", ipa: "/aɪ wʊd lʌv tuː! rɪˈmembər aɪ ˈriːsəntli broʊk maɪ ˈrækɪt strɪŋz læst ˈsʌnˌdeɪ./" },
      { speaker: "Phat", text: "No worries, I keep two extra carbon rackets inside my gym bag.", vietnamese: "Đừng lo, tớ có sẵn hai cây vợt carbon dự phòng trong túi tập đây.", ipa: "/noʊ ˈwɜːriz, aɪ kiːp tuː ˈekstrə ˈkɑːrbən ˈrækəts ˌɪnˈsaɪd maɪ dʒɪm bæɡ./" },
      { speaker: "Phuong", text: "Awesome! What sports do your cousins usually enjoy during summer mornings?", vietnamese: "Đỉnh luôn! Thế sáng mùa hè mấy anh chị em họ nhà cậu hay chơi môn nào?", ipa: "/ˈɑːsəm! wʌt spɔːrts duː jɔːr ˈkʌzənz ˈjuːʒəwəli ˌenˈdʒɔɪ ˈdʊrɪŋ ˈsʌmər ˈmɔːrnɪŋz?/" },
      { speaker: "Phat", text: "They love to go swimming at the outdoor pool and sometimes go cycling.", vietnamese: "Mấy đứa thích đi bơi ở bể ngoài trời và thi thoảng rủ nhau đạp xe dạo mát.", ipa: "/ðeɪ lʌv tuː ɡoʊ ˈswɪmɪŋ æt ði ˈaʊtˌdɔːr puːl ənd səmˈtaɪmz ɡoʊ ˈsaɪkəlɪŋ./" },
      { speaker: "Phuong", text: "Do you also do yoga or stretching exercises whenever rainy weather hits?", vietnamese: "Trời mưa thì cậu có tập yoga hay bài tập giãn cơ tại nhà không?", ipa: "/duː juː ˈɔːlsoʊ duː ˈjoʊɡə ɔːr ˈstretʃɪŋ ˈeksərˌsaɪzəz weˈnevər ˈreɪni ˈweðər hɪts?/" },
      { speaker: "Phat", text: "Yes, doing gentle yoga on a blue mat relaxes my back muscles wonderfully.", vietnamese: "Có chứ, tập yoga nhẹ nhàng trên thảm xanh giúp cơ lưng thư giãn cực kỳ dễ chịu.", ipa: "/jes, ˈduːɪŋ ˈdʒentəl ˈjoʊɡə ɑːn ə bluː mæt rɪˈlæksɪz maɪ bæk ˈmʌsəlz ˈwʌndərfəli./" },
      { speaker: "Phuong", text: "Wait, besides physical fitness, what indoor hobbies keep you entertained?", vietnamese: "Khoan, ngoài tập luyện thể thao ra thì sở thích trong nhà nào giúp cậu giải trí?", ipa: "/weɪt, bɪˈsaɪdz ˈfɪzɪkəl ˈfɪtnəs, wʌt ˈɪnˌdɔːr ˈhɑːbiz kiːp juː ˌentərˈteɪnd?/" },
      { speaker: "Phat", text: "I love collecting vintage stamps and baking crisp banana muffins on Sundays.", vietnamese: "Tớ mê sưu tầm tem cổ và nướng bánh muffin chuối giòn thơm mỗi Chủ Nhật.", ipa: "/aɪ lʌv kəˈlektɪŋ ˈvɪntɪdʒ stæmps ənd ˈbeɪkɪŋ krɪsp bəˈnænə ˈmʌfənz ɑːn ˈsʌnˌdeɪz./" },
      { speaker: "Phuong", text: "Bring one muffin tomorrow, winning our doubles trophy calls for sweet celebration!", vietnamese: "Mai nhớ mang một cái nhé—thắng trận đánh đôi là phải ăn mừng ngọt ngào ngay!", ipa: "/brɪŋ wʌn ˈmʌfən təˈmɑːˌroʊ ˈwɪnɪŋ ˈaʊər ˈdʌbəlz ˈtroʊfi kɔːlz fɔːr swiːt ˌseləˈbreɪʃən!/" },
    ],
    quizzes: [
      {
        question: "Why does Phuong hesitate about badminton at first?",
        options: [ "She broke her racket strings last Sunday", "The indoor court is flooded", "She twisted her left ankle", "She has music lessons at three" ],
        correctIndex: 0,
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
        options: [ "Playing video games and sewing", "Sculpting clay bowls", "Collecting vintage stamps and baking banana muffins", "Practicing magic tricks" ],
        correctIndex: 2,
        explanation: "Phat reveals: 'collecting vintage stamps and baking crisp banana muffins on Sundays.'",
      },
    ],
  },

  // Unit 24 Stage 5 (Shadowing): Airport & Global Travel
  {
    id: "shadow_rm_u24_airport",
    title: "Checking Passports & Boarding at Gate Twelve",
    category: "Travel",
    accent: "en-GB",
    tags: ["A2", "Shadowing", "Airport", "Travel", "Roadmap"],
    vocab: [
      { word: "boarding pass", ipa: "/ˈbɔːr.dɪŋ pæs/", pos: "noun", vietnamese: "thẻ lên máy bay", detailMeaning: "Thẻ lên tàu bay bản giấy hoặc điện tử ghi rõ cổng khởi hành, giờ lên máy bay và số ghế.", collocations: ["scan your boarding pass","digital boarding pass"], example: "Hold your paper boarding pass and blue passport ready." },
      { word: "suitcases", ipa: "/ˈsuːt.keɪ.sɪz/", pos: "noun", vietnamese: "va-li hành lý", detailMeaning: "Những chiếc vali kéo đựng quần áo và đồ cá nhân cần ký gửi hoặc mang lên khoang hành lý.", collocations: ["pack two suitcases","check in suitcases"], example: "Heavier suitcases go into the overhead cabin bin." },
      { word: "security", ipa: "/sɪˈkjʊə.ə.ti/", pos: "noun", vietnamese: "cửa kiểm tra an ninh", detailMeaning: "Cổng kiểm tra an ninh soi chiếu hành lý sân bay hoặc bộ phận bảo vệ an toàn thông tin.", collocations: ["airport security","cybersecurity team"], example: "Remove metal coins and laptops before security trays." },
      { word: "departure", ipa: "/dɪˈpɑː.tʃɚ/", pos: "noun", vietnamese: "giờ khởi hành", detailMeaning: "Thời điểm tàu, xe khách hoặc máy bay rời bến bắt đầu chuyến hành trình.", collocations: ["departure gate","scheduled departure"], example: "Departure screens update gate numbers forty minutes prior." },
    ],
    grammarNotes: [
      {
        title: "Cụm Danh động từ làm chủ ngữ (Arriving...)",
        explanation: "Động từ mở đầu câu \"Arriving...\" được chia ở dạng V-ing để biến cả hành động thành một chủ ngữ số ít đi cùng động từ chính.",
        example: "Arriving two hours ahead of international departure keeps airport check-in totally calm.",
        sentenceId: "s_shadow_rm_u24_airport_1",
      },
      {
        title: "Danh động từ V-ing sau giới từ (Before walking)",
        explanation: "Sau giới từ trong cụm \"Before walking\", động từ chuyển sang dạng V-ing để đóng vai trò như một danh từ chỉ hành động.",
        example: "Before walking through airport security scanners, empty water bottles and pull out laptops.",
        sentenceId: "s_shadow_rm_u24_airport_4",
      },
    ],
    sentences: [
      { speaker: "Traveler", text: "Arriving two hours ahead of international departure keeps airport check-in totally calm.", vietnamese: "Tới sân bay trước giờ bay quốc tế hai tiếng giúp thủ tục check-in thật ung dung.", ipa: "/əˈaɪvɪŋ tuː ˈaʊəz əˈhed ʌv ˌɪntəˈnæʃənəl dɪˈpɑːtʃə kiːps ˈeəˌpɔːt tʃek ɪn ˈtəʊtəli kɑːm./" },
      { speaker: "Traveler", text: "Place your navy passport and digital ticket squarely on the friendly agent's desk.", vietnamese: "Đặt hộ chiếu xanh và vé điện tử ngay ngắn lên bàn nhân viên quầy nhé.", ipa: "/pleɪs jɔː ˈneɪvi ˈpæˌspɔːt ənd ˈdɪdʒətəl ˈtɪkət ˈskweəli ɒn ðə ˈfrendli ˈeɪdʒənts desk./" },
      { speaker: "Traveler", text: "Choosing a sunny window seat lets travelers watch fluffy white clouds pass below.", vietnamese: "Chọn ghế cạnh cửa sổ giúp hành khách ngắm nhìn biển mây trắng bồng bềnh phía dưới.", ipa: "/ˈtʃuːzɪŋ ə ˈsʌni ˈwɪndəʊ siːt lets ˈtrævələz wɒtʃ ˈflʌfi waɪt klaʊdz pæs bɪˈləʊ./" },
      { speaker: "Traveler", text: "Before walking through airport security scanners, empty water bottles and pull out laptops.", vietnamese: "Trước khi đi qua cổng soi chiếu an ninh, nhớ đổ hết chai nước và lấy laptop ra ngoài.", ipa: "/bɪˈfɔː ˈwɔːkɪŋ θruː ˈeəˌpɔːt sɪˈkjʊrəti ˈskænəz, ˈempti ˈwɔːtə ˈbɒtəlz ənd pʊl aʊt ˈlæpˌtɒps./" },
      { speaker: "Traveler", text: "Look at the yellow departure screen: our flight is boarding at Gate Twelve.", vietnamese: "Nhìn bảng giờ bay màu vàng kìa: chuyến của mình đang lên tàu ở Cổng mười hai.", ipa: "/lʊk æt ðə ˈjeləʊ dɪˈpɑːtʃə skriːn: ˈaʊə flaɪt ɪz ˈbɔːdɪŋ æt ɡeɪt twelv./" },
      { speaker: "Traveler", text: "Keep your paper boarding pass ready when staff greet travelers at boarding.", vietnamese: "Cầm sẵn thẻ lên tàu bay bằng giấy khi nhân viên chào khách lúc lên máy bay.", ipa: "/kiːp jɔː ˈpeɪpə ˈbɔːdɪŋ pæs ˈredi wen stɑːf ɡriːt ˈtrævələz æt ˈbɔːdɪŋ./" },
      { speaker: "Traveler", text: "Slide compact backpacks under the front seat while heavier suitcases go overhead.", vietnamese: "Đẩy balo gọn xuống gầm ghế trước còn vali nặng đặt lên khoang hành lý phía trên.", ipa: "/slaɪd ˈkɒmpækt ˈbækˌpæks ˈʌndə ðə frʌnt siːt waɪl ˈheviə ˈsuːtˌkeɪsɪz ɡəʊ ˈəʊvəˈhed./" },
      { speaker: "Traveler", text: "Fasten your waist seatbelt before cabin crews dim overhead lights for takeoff.", vietnamese: "Cài chặt dây an toàn ngang hông trước khi phi hành đoàn giảm đèn chuẩn bị cất cánh.", ipa: "/ˈfæsən jɔː weɪst ˈsiːtˌbelt bɪˈfɔː ˈkæbən kruːz dɪm ˈəʊvəˈhed laɪts fɔː ˈteɪˌkɔːf./" },
      { speaker: "Traveler", text: "Congratulations on completing all twenty-four units of our English journey today!", vietnamese: "Chúc mừng bạn đã hoàn thành xuất sắc trọn vẹn hai mươi bốn Unit hành trình hôm nay!", ipa: "/kənˌɡrætʃəˈleɪʃənz ɒn kəmˈpliːtɪŋ ɔːl ˈtwentiˌfɔː ˈjuːnəts ʌv ˈaʊə ˈɪŋɡlɪʃ ˈdʒɜːni təˈdeɪ!/" },
      { speaker: "Traveler", text: "Keep speaking boldly wherever global travels carry your joyful heart next, safe travels!", vietnamese: "Hãy cứ mạnh dạn nói tiếng Anh khắp mọi chân trời mới nhé—chúc thượng lộ bình an!", ipa: "/kiːp ˈspiːkɪŋ ˈbəʊldli weˈrevə ˈɡləʊbəl ˈtrævəlz ˈkæri jɔː ˈdʒɔɪfəl hɑːt nekst seɪf ˈtrævəlz!/" },
    ],
    quizzes: [
      {
        question: "How early should travelers arrive before international departure?",
        options: [ "Thirty minutes ahead", "One hour ahead", "Five hours ahead", "Two hours ahead" ],
        correctIndex: 3,
        explanation: "The speaker highlights: 'Arriving two hours ahead of international departure keeps airport check-in totally calm.'",
      },
      {
        question: "Which gate is boarding the flight on the departure screen?",
        options: [ "Gate Twelve", "Gate Seven", "Gate Four", "Gate Twenty-Four" ],
        correctIndex: 0,
        explanation: "The speaker reads: 'our flight is boarding at Gate Twelve.'",
      },
      {
        question: "Where should compact backpacks be stowed during flight?",
        options: [ "Inside the restroom", "Under the front seat", "Across the emergency aisle", "In the cargo hold" ],
        correctIndex: 1,
        explanation: "The traveler advises: 'Slide compact backpacks under the front seat while heavier suitcases go overhead.'",
      },
    ],
  },
];

export const ROADMAP_CURATED_AUDIO_LESSONS: ListeningLesson[] = ROADMAP_AUDIO_SPECS.map(
  buildRoadmapAudioLesson
);
