import {
  normalizeVocabularyPos,
  type GrammarNote,
  type ListeningLesson,
  type ListeningQuiz,
  type TranscriptSentence,
  type VocabularyItem,
} from "../utils/listeningParser";

export interface DailySentenceSpec {
  speaker: string;
  text: string;
  vietnamese: string;
  ipa?: string;
}

export interface DailyVocabSpec {
  word: string;
  ipa: string;
  pos: string;
  vietnamese: string;
  detailMeaning?: string;
  collocations?: string[];
  englishDef?: string;
  example: string;
}

export interface DailyQuizSpec {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface DailyLifeLessonSpec {
  id: string;
  title: string;
  category: string;
  level: "Easy" | "Intermediate" | "Hard";
  accent: "en-US" | "en-GB" | "en-AU";
  audioUrl?: string;
  tags: string[];
  vocab: DailyVocabSpec[];
  grammarNotes?: GrammarNote[];
  sentences: DailySentenceSpec[];
  quizzes: DailyQuizSpec[];
}

export function buildDailyLifeLesson(spec: DailyLifeLessonSpec): ListeningLesson {
  let cursorSec = 0;
  const transcript: TranscriptSentence[] = spec.sentences.map((s, idx) => {
    const cleanText = s.text.trim();
    const rawWords = cleanText.split(/\s+/).filter(Boolean);
    const durationSec = Math.max(
      2.8,
      Math.round(rawWords.length * 0.42 * 10) / 10
    );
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

  const totalSecs = Math.max(35, Math.ceil(cursorSec));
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
    ...(v.englishDef ? { englishDef: v.englishDef } : {}),
    example: v.example,
  }));

  const grammarNotes: GrammarNote[] = Array.isArray(spec.grammarNotes)
    ? spec.grammarNotes
    : [];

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
    level: spec.level,
    duration,
    category: spec.category,
    accent: spec.accent,
    audioUrl: spec.audioUrl || `tts://${spec.accent}`,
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

const DAILY_LIFE_SPECS: DailyLifeLessonSpec[] = [
  {
    id: "listen_dl_001",
    title: "Catching Up Over Sunday Brunch",
    category: "Daily Life",
    level: "Intermediate",
    accent: "en-US",
    tags: ["Brunch", "Friends", "Weekend", "Daily Life"],
    vocab: [
      {
        word: "therapeutic",
        ipa: "/ˌθer.əˈpjuː.tɪk/",
        pos: "adj",
        vietnamese: "mang lại cảm giác thư giãn, chữa lành",
        detailMeaning: "Mang lại tác dụng thư giãn tinh thần, xoa dịu căng thẳng và phục hồi cân bằng cảm xúc.",
        collocations: ["deeply therapeutic","therapeutic hobby"],
        example: "Shaping wet clay on a wheel feels deeply therapeutic.",
      },
      {
        word: "terrace",
        ipa: "/ˈter.əs/",
        pos: "noun",
        vietnamese: "sân thượng / hiên ngoài trời",
        detailMeaning: "Khoảng sân hiên thoáng đãng ngoài trời thường lát đá hoặc gỗ dùng đặt bàn cà phê ngắm cảnh.",
        collocations: ["sunny terrace","rooftop terrace"],
        example: "Sitting on the sunny terrace feels relaxing today.",
      },
      {
        word: "avocado toast",
        ipa: "/ˌæv.əˈkɑː.doʊ toʊst/",
        pos: "noun",
        vietnamese: "bánh mì nướng bơ",
        detailMeaning: "Món điểm tâm phổ biến làm từ bánh mì nướng giòn phết bơ nghiền, rắc thêm gia vị hoặc trứng.",
        collocations: ["order avocado toast","fresh avocado toast"],
        example: "Their sourdough avocado toast comes with poached eggs.",
      },
      {
        word: "packed",
        ipa: "/pækt/",
        pos: "adj",
        vietnamese: "đông nghẹt người",
        detailMeaning: "Không gian đông kín người chật ních hoặc hành lý đã xếp gọn gàng đầy đủ vào va-li.",
        collocations: ["completely packed","already packed"],
        example: "This corner bistro gets packed after eleven on Sundays.",
      },
    ],
    grammarNotes: [
      {
        title: "Câu hỏi gián tiếp / Mệnh đề danh ngữ (Indirect Question)",
        explanation: "Trong phần \"tell me everything about your new pottery ...\", chủ ngữ đứng trước động từ theo trật tự câu trần thuật thay vì đảo trợ động từ như câu hỏi trực tiếp.",
        example: "So tell me everything about your new pottery class on Thursday evenings.",
        sentenceId: "s_listen_dl_001_3",
      },
      {
        title: "Liên từ tương phản / nhượng bộ (though)",
        explanation: "Từ nối \"though\" liên kết hai ý có tính đối chiếu hoặc phương án thay thế, giúp câu giao tiếp mạch lạc và sắc nét hơn.",
        example: "Count me in on the sourdough, though I want freshly squeezed grapefruit juice instead.",
        sentenceId: "s_listen_dl_001_7",
      },
    ],
    sentences: [
      {
        speaker: "Hannah",
        text: "Good thing we reserved a sunny terrace table before the Sunday brunch crowd arrived.",
        vietnamese:
          "May quá tụi mình đặt trước bàn ngoài hiên nắng trước khi dòng khách brunch Chủ nhật kéo tới.",
        ipa: "/ɡʊd θɪŋ wiː rɪˈzɜːrvd ə ˈsʌni ˈterəs ˈteɪbəl bɪˈfɔːr ðə ˈsʌnˌdeɪ brʌntʃ kraʊd ərˈaɪvd./",
      },
      {
        speaker: "Leo",
        text: "Honestly, this neighborhood bistro gets completely packed right after eleven o'clock.",
        vietnamese:
          "Thật lòng mà nói quán bistro khu này lúc nào cũng đông nghẹt ngay sau mười một giờ.",
        ipa: "/ˈɑːnəstli, ðɪs ˈneɪbərˌhʊd ˈbɪstroʊ ɡets kəmˈpliːtli pækt raɪt ˈæftər ɪˈlevən əˈklɑːk./",
      },
      {
        speaker: "Hannah",
        text: "So tell me everything about your new pottery class on Thursday evenings.",
        vietnamese:
          "Kể mình nghe hết về lớp làm gốm mới vào các tối thứ Năm của cậu đi.",
        ipa: "/soʊ tel miː ˈevriˌθɪŋ əˈbaʊt jɔːr nuː ˈpɑːtəri klæs ɑːn ˈθɜːrzˌdeɪ ˈiːvnɪŋz./",
      },
      {
        speaker: "Leo",
        text: "My first clay bowl came out slightly lopsided, yet shaping wet clay feels deeply therapeutic.",
        vietnamese:
          "Chiếc bát đất sét đầu tiên của mình hơi méo một chút, nhưng nặn đất sét ướt thư giãn vô cùng.",
        ipa: "/maɪ fɜːrst kleɪ boʊl keɪm aʊt ˈslaɪtli ˈlɑːpˈsaɪdɪd, jet ˈʃeɪpɪŋ wet kleɪ fiːlz ˈdiːpli ˌθerəˈpjuːtɪk./",
      },
      {
        speaker: "Hannah",
        text: "Wait until you bake glazed mugs for everyone in our study group next month.",
        vietnamese:
          "Đợi đến tháng sau cậu nung cốc tráng men tặng cả nhóm học tụi mình nhé.",
        ipa: "/weɪt ənˈtɪl juː beɪk ɡleɪzd mʌɡz fɔːr ˈevriˌwʌn ɪn ˈaʊər ˈstʌdi ɡruːp nekst mʌnθ./",
      },
      {
        speaker: "Leo",
        text: "Deal! Meanwhile, are we both ordering sourdough avocado toast and iced oat lattes?",
        vietnamese:
          "Chốt luôn! Trong lúc chờ, hai đứa mình đều gọi bánh mì nướng bơ chua và cà phê sữa yến mạch đá nhé?",
        ipa: "/diːl! ˈmiːnˌwaɪl, ɑːr wiː boʊθ ˈɔːrdərɪŋ ˈsaʊərdoʊ ˌævəˈkɑːdoʊ toʊst ənd aɪst oʊt ˈlɑːteɪz?/",
      },
      {
        speaker: "Hannah",
        text: "Count me in on the sourdough, though I want freshly squeezed grapefruit juice instead.",
        vietnamese:
          "Cho mình phần bánh mì nướng bơ nha, nhưng mình uống nước ép bưởi tươi vắt thay cho cà phê.",
        ipa: "/kaʊnt miː ɪn ɑːn ðə ˈsaʊərdoʊ, ðoʊ aɪ wɑːnt ˈfreʃli skwiːzd ˈɡreɪpˌfruːt dʒuːs ˌɪnˈsted./",
      },
      {
        speaker: "Leo",
        text: "Let's flag down our server now so we can relax without rushing all afternoon.",
        vietnamese:
          "Tụi mình vẫy bạn phục vụ ngay bây giờ để cả buổi chiều thư thả không phải vội vàng.",
        ipa: "/lets flæɡ daʊn ˈaʊər ˈsɜːrvər naʊ soʊ wiː kæn rɪˈlæks wɪˈθaʊt ˈrʌʃɪŋ ɔːl ˌæftərˈnuːn./",
      },
      {
        speaker: "Hannah",
        text: "Good thinking, after brunch, do you feel like browsing the secondhand bookstore around the corner?",
        vietnamese:
          "Ý hay đó—ăn xong brunch cậu có muốn ghé tiệm sách cũ ngay góc phố dạo một vòng không?",
        ipa: "/ɡʊd ˈθɪŋkɪŋ ˈæftər brʌntʃ, duː juː fiːl laɪk ˈbraʊzɪŋ ðə ˈsekəndˌhænd ˈbʊkˌstɔːr ərˈaʊnd ðə ˈkɔːrnər?/",
      },
      {
        speaker: "Leo",
        text: "Count me in; picking up a weekend paperback sounds like the calmest Sunday tradition.",
        vietnamese:
          "Tất nhiên rồi; chọn một cuốn sách bìa mềm cuối tuần đúng là thói quen Chủ nhật thư thái nhất.",
        ipa: "/kaʊnt miː ɪn; ˈpɪkɪŋ ʌp ə ˈwiːˌkend ˈpeɪpərˌbæk saʊndz laɪk ðə ˈkɑːməst ˈsʌnˌdeɪ trəˈdɪʃən./",
      },
    ],
    quizzes: [
      {
        question: "Where are Hannah and Leo sitting at the bistro?",
        options: [
          "At a sunny terrace table",
          "At the indoor kitchen counter",
          "Near the noisy sidewalk entrance",
          "Inside a private dining room",
        ],
        correctIndex: 0,
        explanation:
          "Hannah says they reserved a sunny terrace table before the crowd arrived.",
      },
      {
        question: "What hobby did Leo recently start on Thursday evenings?",
        options: [
          "Oil painting",
          "Pottery class",
          "Baking sourdough bread",
          "Acoustic guitar",
        ],
        correctIndex: 1,
        explanation:
          "Hannah asks about Leo's new pottery class and he mentions shaping wet clay.",
      },
      {
        question: "What drink does Hannah choose for brunch?",
        options: [
          "Iced oat latte",
          "Sparkling mineral water",
          "Freshly squeezed grapefruit juice",
          "Hot chamomile and lavender herbal tea",
        ],
        correctIndex: 2,
        explanation:
          "Hannah prefers freshly squeezed grapefruit juice instead of coffee.",
      },
    ],
  },
  {
    id: "listen_dl_002",
    title: "Returning a Sweater at the Clothing Store",
    category: "Shopping",
    level: "Easy",
    accent: "en-GB",
    tags: ["Shopping", "Exchange", "Receipt", "Retail"],
    vocab: [
      {
        word: "knitwear",
        ipa: "/ˈnɪt.weər/",
        pos: "noun",
        vietnamese: "đồ dệt kim, áo len",
        detailMeaning: "Các sản phẩm thời trang dệt từ sợi len hoặc cotton co giãn như áo len cổ lọ, áo cardigan.",
        collocations: ["winter knitwear","merino wool knitwear"],
        example: "Our autumn knitwear collection sits beside the fitting rooms.",
      },
      {
        word: "exchange",
        ipa: "/ɪksˈtʃeɪndʒ/",
        pos: "verb",
        vietnamese: "đổi sang sản phẩm khác",
        detailMeaning: "Thủ tục đổi sang kích cỡ, màu sắc hoặc sản phẩm khác thay vì hoàn tiền tại quầy bán lẻ.",
        collocations: ["exchange policy","make an exchange"],
        example: "You may exchange unworn garments within thirty days.",
      },
      {
        word: "sleeve",
        ipa: "/sliːv/",
        pos: "noun",
        vietnamese: "tay áo",
        detailMeaning: "Phần tay áo che cánh tay; cũng chỉ vỏ giấy bọc ngoài ly cà phê nóng.",
        collocations: ["long sleeve","coffee sleeve"],
        example: "The medium wool sleeves ran shorter than expected.",
      },
      {
        word: "spotless",
        ipa: "/ˈspɒt.ləs/",
        pos: "adj",
        vietnamese: "sạch bong, không tì vết, hoàn hảo",
        detailMeaning: "Không gian sạch bóng hoàn hảo không một vết bụi bẩn hay vết ố nào.",
        collocations: ["keep the kitchen spotless","spotless record"],
        example: "The jumper came back completely spotless with all tags intact.",
      },
    ],
    grammarNotes: [
      {
        title: "Câu hỏi gián tiếp / Mệnh đề danh ngữ (Indirect Question)",
        explanation: "Trong phần \"tell me which shade fits better...\", chủ ngữ đứng trước động từ theo trật tự câu trần thuật thay vì đảo trợ động từ như câu hỏi trực tiếp.",
        example: "Of course, take both sizes into fitting room four and tell me which shade fits better.",
        sentenceId: "s_listen_dl_002_8",
      },
      {
        title: "Lời đề nghị lịch sự với \"could I\"",
        explanation: "Cấu trúc \"could I...\" giúp câu yêu cầu, xin phép hoặc mời khách trở nên nhã nhặn và giàu tính hợp tác hơn hẳn câu mệnh lệnh.",
        example: "Excuse me, could I exchange this navy wool jumper I purchased three days ago?",
        sentenceId: "s_listen_dl_002_1",
      },
    ],
    sentences: [
      {
        speaker: "Customer",
        text: "Excuse me, could I exchange this navy wool jumper I purchased three days ago?",
        vietnamese:
          "Xin lỗi bạn, mình có thể đổi chiếc áo len xanh navy mua cách đây ba ngày được không?",
        ipa: "/ɪkˈskjuːz miː, kʊd aɪ ɪksˈtʃeɪndʒ ðɪs ˈneɪvi wʊl ˈdʒʌmpə aɪ ˈpɜːtʃəst θriː deɪz əˈɡəʊ?/",
      },
      {
        speaker: "Clerk",
        text: "Certainly! May I check your printed receipt and make sure the swing tags remain attached?",
        vietnamese:
          "Chắc chắn rồi ạ! Cho mình xem hóa đơn giấy và kiểm tra nhãn mác vẫn còn nguyên trên áo nhé?",
        ipa: "/ˈsɜːtənli! meɪ aɪ tʃek jɔː ˈprɪntɪd rɪˈsiːt ənd meɪk ʃʊə ðə swɪŋ tæɡz rɪˈmeɪn əˈtætʃt?/",
      },
      {
        speaker: "Customer",
        text: "Both tags are completely intact, and the original receipt is folded inside the paper bag.",
        vietnamese:
          "Cả hai tem mác vẫn còn nguyên vẹn, còn hóa đơn gốc mình gấp gọn trong túi giấy đây ạ.",
        ipa: "/bəʊθ tæɡz ɑː kəmˈpliːtli ˌɪnˈtækt, ənd ði əˈrɪdʒənəl rɪˈsiːt ɪz ˈfəʊldəd ˌɪnˈsaɪd ðə ˈpeɪpə bæɡ./",
      },
      {
        speaker: "Clerk",
        text: "Lovely, everything looks spotless. Was the medium size a bit snug across the shoulders?",
        vietnamese:
          "Tuyệt vời, áo vẫn sạch tinh tươm. Áo size M hơi ôm vai quá đúng không bạn?",
        ipa: "/ˈlʌvli, ˈevriˌθɪŋ lʊks ˈspɒtləs. wɒz ðə ˈmiːdiəm saɪz ə bɪt snʌɡ əˈkrɒs ðə ˈʃəʊldəz?/",
      },
      {
        speaker: "Customer",
        text: "Slightly snug in the shoulders, yes, and the sleeves feel a touch short when I reach forward.",
        vietnamese:
          "Đúng rồi, phần vai hơi chật một chút còn tay áo hơi ngắn khi mình giơ tay về phía trước.",
        ipa: "/ˈslaɪtli snʌɡ ɪn ðə ˈʃəʊldəz, jes, ənd ðə sliːvz fiːl ə tʌtʃ ʃɔːt wen aɪ riːtʃ ˈfɔːwəd./",
      },
      {
        speaker: "Clerk",
        text: "We still carry the exact same merino weave in size large on the central knitwear rack.",
        vietnamese:
          "Cửa hàng vẫn còn đúng mẫu len merino này size L ngay ở giá đồ dệt kim trung tâm đó ạ.",
        ipa: "/wiː stɪl ˈkæri ði ɪɡˈzækt seɪm mərˈiːnəʊ wiːv ɪn saɪz lɑːdʒ ɒn ðə ˈsentrəl ˈnɪtweə ræk./",
      },
      {
        speaker: "Customer",
        text: "Could I also glance at the forest green cardigan hanging beside it before deciding?",
        vietnamese:
          "Mình có thể xem qua chiếc áo cardigan màu xanh rêu treo ngay cạnh trước khi chốt không?",
        ipa: "/kʊd aɪ ˈɔːlsəʊ ɡlæns æt ðə ˈfɒrɪst ɡriːn ˈkɑːdɪɡən ˈhæŋɪŋ bɪˈsaɪd ɪt bɪˈfɔː ˌdɪˈsaɪdɪŋ?/",
      },
      {
        speaker: "Clerk",
        text: "Of course, take both sizes into fitting room four and tell me which shade fits better.",
        vietnamese:
          "Dạ được chứ, bạn cứ mang cả hai chiếc vào phòng thử số bốn rồi báo mình màu nào vừa hơn nhé.",
        ipa: "/ɒv kɔːs, teɪk bəʊθ ˈsaɪzəz ˈɪntu ˈfɪtɪŋ ruːm fɔː ənd tel miː wɪtʃ ʃeɪd fɪts ˈbetə./",
      },
      {
        speaker: "Customer",
        text: "Thanks! The forest green medium sits comfortably on my shoulders, so I will take that one.",
        vietnamese:
          "Cảm ơn bạn! Chiếc xanh rêu size M mặc vừa vặn phần vai lắm, mình chốt lấy chiếc đó nhé.",
        ipa: "/θæŋks! ðə ˈfɒrɪst ɡriːn ˈmiːdiəm sɪts ˈkʌmfətəbli ɒn maɪ ˈʃəʊldəz, səʊ aɪ wɪl teɪk ðæt wʌn./",
      },
      {
        speaker: "Clerk",
        text: "Wonderful choice, since the prices match, I will print your updated exchange slip in ten seconds.",
        vietnamese:
          "Lựa chọn chuẩn quá ạ—vì hai mẫu đồng giá nên mình in phiếu đổi hàng mới cho bạn trong mười giây nhé.",
        ipa: "/ˈwʌndəfəl tʃɔɪs, sɪns ðə ˈpraɪsəz mætʃ, aɪ wɪl prɪnt jɔː əpˈdeɪtɪd ɪksˈtʃeɪndʒ slɪp ɪn ten ˈsekəndz./",
      },
    ],
    quizzes: [
      {
        question: "Why does the customer want to exchange the navy jumper?",
        options: [
          "A button fell off",
          "The fabric color faded completely after its very first machine washing",
          "The zipper broke on the first day",
          "The shoulders are snug and the sleeves are slightly short",
        ],
        correctIndex: 3,
        explanation:
          "The customer explains the shoulders are slightly snug and the sleeves feel short.",
      },
      {
        question: "Which alternative color catches the customer's eye?",
        options: [
          "Forest green cardigan",
          "Charcoal grey",
          "Burgundy turtleneck",
          "Cream cable-knit vest",
        ],
        correctIndex: 0,
        explanation:
          "The customer asks to look at the forest green cardigan hanging nearby.",
      },
      {
        question: "Which fitting room does the store clerk suggest?",
        options: [
          "Fitting room two",
          "Fitting room four",
          "Try fitting room one near the back corner",
          "Fitting room six",
        ],
        correctIndex: 1,
        explanation:
          "The clerk invites the customer to take both items into fitting room four.",
      },
    ],
  },
  {
    id: "listen_dl_003",
    title: "Visiting the Local Pharmacy for Cold Medicine",
    category: "Daily Life",
    level: "Easy",
    accent: "en-US",
    tags: ["Pharmacy", "Daily Life", "Cold", "Health"],
    vocab: [
      {
        word: "non-drowsy",
        ipa: "/ˌnɑːnˈdraʊ.zi/",
        pos: "adj",
        vietnamese: "không gây buồn ngủ",
        detailMeaning: "Thuốc cảm cúm hoặc chống dị ứng được bào chế riêng để không gây buồn ngủ khi làm việc hay lái xe.",
        collocations: ["non-drowsy formula","non-drowsy medication"],
        example: "Choose the non-drowsy daytime formula before driving.",
      },
      {
        word: "congestion",
        ipa: "/kənˈdʒes.tʃən/",
        pos: "noun",
        vietnamese: "tình trạng nghẹt mũi",
        detailMeaning: "Sự ùn tắc tàu thuyền tại cảng biển, mật độ xe cộ quá tải hay nghẽn lưu lượng mạng.",
        collocations: ["port congestion","ease congestion"],
        example: "Warm steam eases nasal congestion at bedtime.",
      },
      {
        word: "lozenge",
        ipa: "/ˈlɑː.zɪndʒ/",
        pos: "noun",
        vietnamese: "viên ngậm ho / đau họng",
        detailMeaning: "Viên thuốc ngậm tan chậm trong miệng giúp làm dịu cơn đau rát cổ họng hoặc giảm ho.",
        collocations: ["throat lozenge","mint lozenge"],
        example: "Keep honey-lemon lozenges handy during dry winters.",
      },
      {
        word: "dosage",
        ipa: "/ˈdoʊ.sɪdʒ/",
        pos: "noun",
        vietnamese: "liều lượng dùng thuốc",
        detailMeaning: "Lượng thuốc cụ thể và tần suất sử dụng mỗi ngày theo chỉ dẫn an toàn của bác sĩ hoặc dược sĩ.",
        collocations: ["recommended dosage","adjust the dosage"],
        example: "Always follow the printed dosage instructions on the box.",
      },
    ],
    grammarNotes: [
      {
        title: "Lời đề nghị lịch sự với \"could you\"",
        explanation: "Cấu trúc \"could you...\" giúp câu yêu cầu, xin phép hoặc mời khách trở nên nhã nhặn và giàu tính hợp tác hơn hẳn câu mệnh lệnh.",
        example: "Hi there, could you recommend something gentle for a scratchy throat and stubborn nasal congestion?",
        sentenceId: "s_listen_dl_003_1",
      },
      {
        title: "Danh động từ V-ing sau giới từ (without slowing)",
        explanation: "Sau giới từ trong cụm \"without slowing\", động từ chuyển sang dạng V-ing để đóng vai trò như một danh từ chỉ hành động.",
        example: "In that case, this non-drowsy daytime relief tablet clears sinuses without slowing down your afternoon work.",
        sentenceId: "s_listen_dl_003_4",
      },
    ],
    sentences: [
      {
        speaker: "Customer",
        text: "Hi there, could you recommend something gentle for a scratchy throat and stubborn nasal congestion?",
        vietnamese:
          "Chào dược sĩ, chị gợi ý giúp em thuốc nhẹ cho tình trạng rát họng và nghẹt mũi dai dẳng được không ạ?",
        ipa: "/haɪ ðer, kʊd juː ˌrekəˈmend ˈsʌmθɪŋ ˈdʒentəl fɔːr ə ˈskrætʃi θroʊt ənd ˈstʌbərn ˈneɪzəl kənˈdʒestʃən?/",
      },
      {
        speaker: "Pharmacist",
        text: "Have you noticed any fever or body aches since your cold symptoms started yesterday morning?",
        vietnamese:
          "Bạn có bị sốt hay nhức mỏi người kể từ khi triệu chứng cảm xuất hiện sáng hôm qua không?",
        ipa: "/hæv juː ˈnoʊtəst ˈeni ˈfiːvər ɔːr ˈbɑːdi eɪks sɪns jɔːr koʊld ˈsɪmptəmz ˈstɑːrtɪd ˈjestərˌdeɪ ˈmɔːrnɪŋ?/",
      },
      {
        speaker: "Customer",
        text: "No fever at all, just annoying sneezing and a dry cough whenever I talk on calls.",
        vietnamese:
          "Em không sốt chút nào, chỉ hay hắt hơi khó chịu và ho khan mỗi lúc nói chuyện điện thoại.",
        ipa: "/noʊ ˈfiːvər æt ɔːl, dʒʌst əˈnɔɪɪŋ ˈsniːzɪŋ ənd ə draɪ kɑːf weˈnevər aɪ tɔːk ɑːn kɔːlz./",
      },
      {
        speaker: "Pharmacist",
        text: "In that case, this non-drowsy daytime relief tablet clears sinuses without slowing down your afternoon work.",
        vietnamese:
          "Nếu vậy, viên uống ban ngày không gây buồn ngủ này giúp thông mũi mà không làm uể oải lúc làm việc.",
        ipa: "/ɪn ðæt keɪs, ðɪs nɑːn ˈdraʊzi ˈdeɪˌtaɪm rɪˈliːf ˈtæblət klɪrz ˈsaɪnəsəz wɪˈθaʊt ˈsloʊɪŋ daʊn jɔːr ˌæftərˈnuːn wɜːrk./",
      },
      {
        speaker: "Customer",
        text: "Sounds ideal since I still have two client presentations scheduled later today.",
        vietnamese:
          "Nghe hợp lý quá vì chiều nay em vẫn còn hai buổi thuyết trình với khách hàng.",
        ipa: "/saʊndz aɪˈdiːl sɪns aɪ stɪl hæv tuː ˈklaɪənt ˌprezənˈteɪʃənz ˈskedʒʊld ˈleɪtər təˈdeɪ./",
      },
      {
        speaker: "Pharmacist",
        text: "Pair the tablets with these herbal honey lozenges and stay hydrated with warm water throughout the day.",
        vietnamese:
          "Bạn dùng kèm viên ngậm mật ong thảo mộc này và nhớ uống đủ nước ấm suốt cả ngày nhé.",
        ipa: "/per ðə ˈtæbləts wɪð ðiːz ˈɜːrbəl ˈhʌni ˈlɔːzəndʒəz ənd steɪ ˈhaɪˌdreɪtəd wɪð wɔːrm ˈwɔːtər θruˈaʊt ðə deɪ./",
      },
      {
        speaker: "Customer",
        text: "Should I take one tablet every six hours strictly after finishing a light meal?",
        vietnamese:
          "Em nên uống một viên sau mỗi sáu tiếng và dùng sau khi ăn nhẹ đúng không ạ?",
        ipa: "/ʃʊd aɪ teɪk wʌn ˈtæblət ˈevəri sɪks ˈaʊərz ˈstrɪktli ˈæftər ˈfɪnɪʃɪŋ ə laɪt miːl?/",
      },
      {
        speaker: "Pharmacist",
        text: "Yes, take one after meals, and avoid exceeding four tablets within any twenty-four-hour period.",
        vietnamese:
          "Đúng rồi, uống một viên sau bữa ăn và không dùng quá bốn viên trong vòng hai mươi bốn giờ nhé.",
        ipa: "/jes, teɪk wʌn ˈæftər miːlz, ənd əˈvɔɪd ɪkˈsiːdɪŋ fɔːr ˈtæbləts wɪˈðɪn ˈeni ˈtwenti fɔːr ˈaʊər ˈpɪriəd./",
      },
      {
        speaker: "Customer",
        text: "Thanks for clarifying the dosage clearly; could you ring up both the tablets and lozenges now?",
        vietnamese:
          "Cảm ơn chị đã dặn kỹ liều lượng; chị tính tiền giúp em cả hộp thuốc lẫn viên ngậm nhé?",
        ipa: "/θæŋks fɔːr ˈklerəˌfaɪɪŋ ðə ˈdoʊsədʒ ˈklɪrli; kʊd juː rɪŋ ʌp boʊθ ðə ˈtæbləts ənd ˈlɔːzəndʒəz naʊ?/",
      },
      {
        speaker: "Pharmacist",
        text: "Of course, your receipt is inside the paper bag, and feel better before tomorrow morning!",
        vietnamese:
          "Được ngay ạ—hóa đơn chị bỏ trong túi giấy rồi nha, chúc em sớm khỏe trước sáng mai!",
        ipa: "/ʌv kɔːrs jɔːr rɪˈsiːt ɪz ˌɪnˈsaɪd ðə ˈpeɪpər bæɡ, ənd fiːl ˈbetər bɪˈfɔːr təˈmɑːˌroʊ ˈmɔːrnɪŋ!/",
      },
    ],
    quizzes: [
      {
        question: "Why does the customer need non-drowsy medicine?",
        options: [
          "They are heading to a gym competition",
          "They plan to drive carefully across the neighboring state overnight",
          "They have two client presentations later today",
          "They dislike herbal tea flavors",
        ],
        correctIndex: 2,
        explanation:
          "The customer says they have two client presentations scheduled later today.",
      },
      {
        question: "What daily limit does the pharmacist give for the tablets?",
        options: [
          "Maximum two tablets per day",
          "Maximum three tablets per day",
          "Take one soothing capsule every two hours until bedtime tonight",
          "Do not exceed four tablets in twenty-four hours",
        ],
        correctIndex: 3,
        explanation:
          "The pharmacist instructs not exceeding four tablets in any twenty-four-hour period.",
      },
      {
        question: "What companion item helps soothe the scratchy throat?",
        options: [
          "Herbal honey lozenges",
          "Saline eye drops",
          "Cold compress patches",
          "Vitamin D gummies",
        ],
        correctIndex: 0,
        explanation:
          "The pharmacist recommends pairing the tablets with herbal honey lozenges.",
      },
    ],
  },
  {
    id: "listen_dl_004",
    title: "Discussing Roommate Chores & Grocery Sharing",
    category: "Daily Life",
    level: "Intermediate",
    accent: "en-US",
    tags: ["Roommates", "Chores", "Groceries", "Living Together"],
    vocab: [
      {
        word: "split the bill",
        ipa: "/splɪt ðə bɪl/",
        pos: "phrase",
        vietnamese: "chia đều hóa đơn",
        detailMeaning: "Chia đều tổng tiền hóa đơn bữa ăn hoặc nước uống cho từng người tham gia thanh toán.",
        collocations: ["split the bill evenly","offer to split the bill"],
        example: "We split the grocery bill evenly on a shared spreadsheet.",
      },
      {
        word: "pantry staples",
        ipa: "/ˈpæn.tri ˈsteɪ.pəlz/",
        pos: "phrase",
        vietnamese: "đồ khô thiết yếu trong bếp",
        detailMeaning: "Nhóm nguyên liệu khô bảo quản lâu dài luôn trữ sẵn trong tủ bếp như gạo, mì, dầu ăn và gia vị.",
        collocations: ["stock up on pantry staples","essential pantry staples"],
        example: "Olive oil, rice, and dish soap count as pantry staples.",
      },
      {
        word: "rotate",
        ipa: "/ˈroʊ.teɪt/",
        pos: "verb",
        vietnamese: "luân phiên thay ca",
        detailMeaning: "Luân phiên đảo ca làm việc giữa các nhân viên hoặc sắp xếp hàng cũ ra trước hàng mới vào sau.",
        collocations: ["rotate shifts","rotate stock"],
        example: "Let us rotate kitchen deep-cleaning every Sunday evening.",
      },
      {
        word: "leftovers",
        ipa: "/ˈleftˌoʊ.vɚz/",
        pos: "noun",
        vietnamese: "thức ăn còn dư trong tủ lạnh",
        detailMeaning: "Phần thức ăn nấu dư từ bữa trước được cất tủ lạnh để hâm nóng dùng lại cho bữa sau.",
        collocations: ["heat up leftovers","store leftovers"],
        example: "Labeling leftovers prevents mysterious containers from piling up.",
      },
    ],
    grammarNotes: [
      {
        title: "Câu hỏi xin hướng dẫn với \"should\"",
        explanation: "Cấu trúc đảo \"What should we\" dùng để hỏi lịch sự xem bản thân cần làm gì hoặc nên xử lý ra sao theo đúng quy trình.",
        example: "What should we do about personal fridge shelves versus shared lunch leftovers on busy weekdays?",
        sentenceId: "s_listen_dl_004_6",
      },
      {
        title: "Liên từ tương phản / nhượng bộ (while)",
        explanation: "Từ nối \"while\" liên kết hai ý có tính đối chiếu hoặc phương án thay thế, giúp câu giao tiếp mạch lạc và sắc nét hơn.",
        example: "Each person keeps one dedicated shelf for snacks, while labeled green containers signal food anyone may finish.",
        sentenceId: "s_listen_dl_004_7",
      },
    ],
    sentences: [
      {
        speaker: "Maya",
        text: "Now that our third housemate moved in last Friday, should we organize a fair weekly chore rotation?",
        vietnamese:
          "Giờ bạn cùng phòng thứ ba đã dọn vào từ thứ Sáu tuần trước, tụi mình chia lịch xoay vòng việc nhà công bằng nhé?",
        ipa: "/naʊ ðæt ˈaʊər θɜːrd ˈhaʊsˌmeɪt muːvd ɪn læst ˈfraɪdi, ʃʊd wiː ˈɔːrɡəˌnaɪz ə fer ˈwiːkli tʃɔːr roʊˈteɪʃən?/",
      },
      {
        speaker: "Sam",
        text: "Definitely, because leaving soaked frying pans in the sink for two days turns the kitchen chaotic fast.",
        vietnamese:
          "Quá hợp lý luôn, chứ để chảo ngâm trong bồn rửa hai ngày là gian bếp bừa bộn ngay lập tức.",
        ipa: "/ˈdefənətli, bɪˈkɔːz ˈliːvɪŋ soʊkt ˈfraɪɪŋ pænz ɪn ðə sɪŋk fɔːr tuː deɪz tɜːrnz ðə ˈkɪtʃən keɪˈɑːtɪk fæst./",
      },
      {
        speaker: "Maya",
        text: "How about alternating vacuuming, bathroom scrubbing, and taking out sorted recycling every Sunday afternoon?",
        vietnamese:
          "Thế tụi mình đổi phiên hút bụi, dọn phòng tắm và đổ rác tái chế vào mỗi chiều Chủ nhật nhé?",
        ipa: "/haʊ əˈbaʊt ˈɔːltərˌneɪtɪŋ ˈvækjumɪŋ, ˈbæˌθruːm ˈskrʌbɪŋ, ənd ˈteɪkɪŋ aʊt ˈsɔːrtɪd riˈsaɪkəlɪŋ ˈevəri ˈsʌnˌdeɪ ˌæftərˈnuːn?/",
      },
      {
        speaker: "Sam",
        text: "Let us also agree on keeping pantry staples like olive oil, jasmine rice, and paper towels communal.",
        vietnamese:
          "Tụi mình thống nhất luôn các món đồ bếp thiết yếu như dầu ô liu, gạo thơm và khăn giấy là đồ dùng chung nhé.",
        ipa: "/let ʌs ˈɔːlsoʊ əˈɡriː ɑːn ˈkiːpɪŋ ˈpæntri ˈsteɪpəlz laɪk ˈɑːləv ɔɪl, ˈdʒæzmən raɪs, ənd ˈpeɪpər ˈtaʊəlz kəˈmjuːnəl./",
      },
      {
        speaker: "Maya",
        text: "Great call, we can snap photos of supermarket receipts into our group chat and split the cost monthly.",
        vietnamese:
          "Ý hay đó—tụi mình chụp ảnh hóa đơn siêu thị gửi vào nhóm chat rồi cuối tháng chia tiền một lần.",
        ipa: "/ɡreɪt kɔːl wiː kæn snæp ˈfoʊˌtoʊz ʌv ˈsuːpərˌmɑːrkɪt rɪˈsiːts ˈɪntu ˈaʊər ɡruːp tʃæt ənd splɪt ðə kɑːst ˈmʌnθli./",
      },
      {
        speaker: "Sam",
        text: "What should we do about personal fridge shelves versus shared lunch leftovers on busy weekdays?",
        vietnamese:
          "Còn ngăn tủ lạnh riêng và phần đồ ăn trưa nấu dư dùng chung trong tuần bận rộn thì sao nhỉ?",
        ipa: "/wʌt ʃʊd wiː duː əˈbaʊt ˈpɜːrsɪnəl frɪdʒ ʃelvz ˈvɜːrsəs ʃerd lʌntʃ ˈlefˌtoʊvərz ɑːn ˈbɪzi ˈwiːkˌdeɪz?/",
      },
      {
        speaker: "Maya",
        text: "Each person keeps one dedicated shelf for snacks, while labeled green containers signal food anyone may finish.",
        vietnamese:
          "Mỗi người giữ một kệ riêng để đồ ăn vặt, còn hộp xanh có dán nhãn nghĩa là ai ăn nốt cũng được.",
        ipa: "/iːtʃ ˈpɜːrsən kiːps wʌn ˈdedəkeɪtəd ʃelf fɔːr snæks, waɪl ˈleɪbəld ɡriːn kənˈteɪnərz ˈsɪɡnəl fuːd ˈeniˌwʌn meɪ ˈfɪnɪʃ./",
      },
      {
        speaker: "Sam",
        text: "Sticking that quick color rule on the fridge door will spare us awkward misunderstandings down the line.",
        vietnamese:
          "Dán quy ước màu đơn giản đó lên cửa tủ lạnh sẽ giúp tụi mình tránh hẳn hiểu lầm khó xử về sau.",
        ipa: "/ˈstɪkɪŋ ðæt kwɪk ˈkʌlər ruːl ɑːn ðə frɪdʒ dɔːr wɪl sper ʌs ˈɑːkwərd ˌmɪsəndərˈstændɪŋz daʊn ðə laɪn./",
      },
      {
        speaker: "Maya",
        text: "Awesome, I will print the Sunday schedule magnet tonight so our new roommate feels welcome right away.",
        vietnamese:
          "Tuyệt vời, tối nay mình in bảng nam châm lịch Chủ nhật gắn lên để bạn mới thấy thoải mái hòa nhập ngay.",
        ipa: "/ˈɑːsəm, aɪ wɪl prɪnt ðə ˈsʌnˌdeɪ ˈskedʒʊl ˈmæɡnət təˈnaɪt soʊ ˈaʊər nuː ˈruːˌmeɪt fiːlz ˈwelkəm raɪt əˈweɪ./",
      },
      {
        speaker: "Sam",
        text: "And let us cook a warm stir-fry together this Friday night to celebrate a smooth household setup.",
        vietnamese:
          "Và tối thứ Sáu này tụi mình cùng nấu bữa đồ xào ấm cúng mừng cả nhà sắp xếp gọn gàng nhé.",
        ipa: "/ənd let ʌs kʊk ə wɔːrm stɜːr fraɪ təˈɡeðər ðɪs ˈfraɪdi naɪt tuː ˈseləˌbreɪt ə smuːð ˈhaʊsˌhoʊld ˈseˌtʌp./",
      },
    ],
    quizzes: [
      {
        question: "How often will the roommates rotate vacuuming and recycling duties?",
        options: [
          "Every Wednesday morning",
          "Every Sunday afternoon",
          "On the first Monday of each month",
          "Every other Friday night",
        ],
        correctIndex: 1,
        explanation:
          "Maya proposes rotating vacuuming, bathroom scrubbing, and recycling every Sunday afternoon.",
      },
      {
        question: "How do they plan to manage costs for shared pantry staples?",
        options: [
          "By paying cash upfront every morning",
          "By taking turns buying everything alone",
          "By posting supermarket receipts in chat and splitting monthly",
          "By intentionally excluding paper towels from all shared household supplies",
        ],
        correctIndex: 2,
        explanation:
          "Maya suggests snapping photos of supermarket receipts into the group chat and splitting monthly.",
      },
      {
        question: "What do labeled green containers in the refrigerator indicate?",
        options: [
          "Leftover expired ingredients packed and ready for garden compost",
          "Food reserved strictly for guests",
          "Raw meat kept frozen until Sunday",
          "Food anyone in the apartment is welcome to finish",
        ],
        correctIndex: 3,
        explanation:
          "Labeled green containers indicate food anyone in the household may finish.",
      },
    ],
  },
  {
    id: "listen_dl_005",
    title: "Signing Up at a Neighborhood Fitness Studio",
    category: "Lifestyle",
    level: "Intermediate",
    accent: "en-GB",
    tags: ["Gym", "Fitness", "Yoga", "Lifestyle"],
    vocab: [
      {
        word: "mobility",
        ipa: "/məʊˈbɪl.ə.ti/",
        pos: "noun",
        vietnamese: "độ linh hoạt khớp, sự dẻo dai",
        detailMeaning: "Khả năng vận động linh hoạt của khớp cơ thể hoặc mức độ thuận tiện di chuyển trong đô thị.",
        collocations: ["joint mobility","urban mobility"],
        example: "Weekend mobility yoga sessions help ease stiff shoulders.",
      },
      {
        word: "induction",
        ipa: "/ɪnˈdʌk.ʃən/",
        pos: "noun",
        vietnamese: "buổi hướng dẫn làm quen thiết bị",
        detailMeaning: "Buổi hướng dẫn định hướng giúp nhân viên hoặc học viên mới làm quen nội quy và thiết bị an toàn.",
        collocations: ["safety induction","staff induction"],
        example: "Every new member books a brief trainer induction first.",
      },
      {
        word: "cancel anytime",
        ipa: "/ˈkæn.səl ˈen.i.taɪm/",
        pos: "phrase",
        vietnamese: "hủy gia hạn bất cứ lúc nào",
        detailMeaning: "Quyền lợi cho phép hội viên chủ động dừng gia hạn gói dịch vụ định kỳ không kèm ràng buộc phạt.",
        collocations: ["cancel anytime option","flexible cancel anytime"],
        example: "Rolling monthly passes allow you to cancel anytime.",
      },
      {
        word: "complimentary",
        ipa: "/ˌkɒm.plɪˈmen.tər.i/",
        pos: "adj",
        vietnamese: "miễn phí kèm theo",
        detailMeaning: "Các tiện ích hoặc món quà kèm theo được cung cấp miễn phí như lời cảm ơn dành cho khách hàng.",
        collocations: ["complimentary breakfast","complimentary shuttle"],
        example: "Locker towels and chilled lemon water are complimentary.",
      },
    ],
    grammarNotes: [
      {
        title: "Câu bị động (is activated)",
        explanation: "Dạng bị động \"is activated\" đưa sự việc hoặc đối tượng được xử lý làm trọng tâm câu nhằm tạo giọng điệu khách quan, chuyên nghiệp.",
        example: "Your membership keyfob is activated, just scan it at the turnstile and bring clean indoor trainers.",
        sentenceId: "s_listen_dl_005_9",
      },
      {
        title: "Câu cầu khiến hướng dẫn trực tiếp (Book me for)",
        explanation: "Mở đầu bằng động từ nguyên mẫu \"Book me for...\" nhằm mời gọi, hướng dẫn thao tác từng bước hoặc đưa lời khuyên thực tế.",
        example: "Book me for the Wednesday induction at seven, and I will tap my debit card right away.",
        sentenceId: "s_listen_dl_005_8",
      },
    ],
    sentences: [
      {
        speaker: "Receptionist",
        text: "Welcome to Harbour Fitness! Are you interested in weights training, group studio classes, or a combination?",
        vietnamese:
          "Chào mừng bạn đến Harbour Fitness! Bạn muốn tập tạ, lớp học theo nhóm hay kết hợp cả hai ạ?",
        ipa: "/ˈwelkəm tuː ˈhɑːbə ˈfɪtnəs! ɑː juː ˈɪntrəstɪd ɪn weɪts ˈtreɪnɪŋ, ɡruːp ˈstjuːdiəʊ ˈklɑːsəz, ɔː ə ˌkɒmbəˈneɪʃən?/",
      },
      {
        speaker: "Visitor",
        text: "Mostly evening strength machines plus two relaxing mobility yoga sessions on weekends if schedules align.",
        vietnamese:
          "Chủ yếu mình tập máy sức bền buổi tối kèm hai buổi yoga giãn cơ thư giãn cuối tuần nếu khớp lịch.",
        ipa: "/ˈməʊstli ˈiːvnɪŋ streŋkθ məˈʃiːnz plʌs tuː rɪˈlæksɪŋ məʊˈbɪləti ˈjəʊɡə ˈseʃənz ɒn ˈwiːˌkendz ɪf ˈʃedjuːlz əˈlaɪn./",
      },
      {
        speaker: "Receptionist",
        text: "Our all-access rolling pass covers every barbell zone, spin studio, and Saturday morning vinyasa class.",
        vietnamese:
          "Gói toàn khu theo tháng của bên mình bao gồm khu tạ đòn, phòng đạp xe và cả lớp yoga sáng thứ Bảy.",
        ipa: "/ˈaʊə ɔːl ˈækˌses ˈrəʊlɪŋ pɑːs ˈkʌvəz ˈevri ˈbɑːˌbel zəʊn, spɪn ˈstjuːdiəʊ, ənd ˈsætədeɪ ˈmɔːnɪŋ vɪnˈjɑːsə klɑːs./",
      },
      {
        speaker: "Visitor",
        text: "Does the monthly pass lock members into a full-year contract with hefty cancellation penalties?",
        vietnamese:
          "Gói tháng này có ràng buộc hợp đồng cả năm kèm phí phạt hủy hợp đồng cao không bạn?",
        ipa: "/dʌz ðə ˈmʌnθli pɑːs lɒk ˈmembəz ˈɪntu ə fʊl jɪə ˈkɒnˌtrækt wɪð ˈhefti ˌkænsəˈleɪʃən ˈpenəltiz?/",
      },
      {
        speaker: "Receptionist",
        text: "Not at all, you only give fourteen days' digital notice before your next billing date with zero penalty fees.",
        vietnamese:
          "Không hề đâu ạ—bạn chỉ cần báo hủy online trước ngày gia hạn 14 ngày là được, không tốn phí phạt.",
        ipa: "/nɒt æt ɔːl, juː ˈəʊnli ɡɪv ˈfɔːˈtiːn deɪz ˈdɪdʒətəl ˈnəʊtəs bɪˈfɔː jɔː nekst ˈbɪlɪŋ deɪt wɪð ˈzɪrəʊ ˈpenəlti fiːz./",
      },
      {
        speaker: "Visitor",
        text: "That flexibility helps when work trips pull me out of town for a couple of weeks.",
        vietnamese:
          "Sự linh hoạt như vậy rất tiện mỗi lúc mình phải đi công tác xa vài tuần.",
        ipa: "/ðæt ˌfleksəˈbɪləti helps wen wɜːk trɪps pʊl miː aʊt ɒv taʊn fɔː ə ˈkʌpəl ɒv wiːks./",
      },
      {
        speaker: "Receptionist",
        text: "We also include a complimentary forty-minute coach induction so you feel confident adjusting every cable machine.",
        vietnamese:
          "Bên mình còn tặng kèm một buổi hướng dẫn 40 phút cùng HLV để bạn tự tin chỉnh mọi máy kéo cáp.",
        ipa: "/wiː ˈɔːlsəʊ ˌɪnˈkluːd ə ˌkɑːmpləˈmentəri ˈfɔːti ˈmɪnət kəʊtʃ ˌɪnˈdʌkʃən səʊ juː fiːl ˈkɑːnfədənt əˈdʒʌstɪŋ ˈevri ˈkeɪbəl məˈʃiːn./",
      },
      {
        speaker: "Visitor",
        text: "Book me for the Wednesday induction at seven, and I will tap my debit card right away.",
        vietnamese:
          "Đặt giúp mình buổi hướng dẫn lúc bảy giờ tối thứ Tư nhé, mình chạm thẻ thanh toán ngay đây.",
        ipa: "/bʊk miː fɔː ðə ˈwenzdi ˌɪnˈdʌkʃən æt ˈsevən, ənd aɪ wɪl tæp maɪ ˈdebɪt kɑːd raɪt əˈweɪ./",
      },
      {
        speaker: "Receptionist",
        text: "Your membership keyfob is activated, just scan it at the turnstile and bring clean indoor trainers.",
        vietnamese:
          "Thẻ từ hội viên của bạn đã kích hoạt xong, tới cửa bạn quét mã rồi nhớ mang giày tập sạch trong nhà nhé.",
        ipa: "/jɔː ˈmembəˌʃɪp ˈkiːfɑːb ɪz ˈæktəˌveɪtɪd, dʒʌst skæn ɪt æt ðə ˈtɜːnˌstaɪl ənd brɪŋ kliːn ˈɪnˌdɔː ˈtreɪnəz./",
      },
      {
        speaker: "Visitor",
        text: "Got it! Looking forward to meeting Coach Dan and starting a steady midweek routine.",
        vietnamese:
          "Mình rõ rồi! Rất mong gặp HLV Dan để bắt đầu thói quen tập đều giữa tuần.",
        ipa: "/ɡɒt ɪt! ˈlʊkɪŋ ˈfɔːwəd tuː ˈmiːtɪŋ kəʊtʃ dæn ənd ˈstɑːtɪŋ ə ˈstedi ˈmɪˌdwiːk ruˈtiːn./",
      },
    ],
    quizzes: [
      {
        question: "What workout routine does the visitor prefer?",
        options: [
          "Evening strength machines plus weekend mobility yoga",
          "Early morning lap swimming only",
          "Competitive boxing workouts scheduled five consecutive nights every week",
          "Afternoon outdoor bootcamps",
        ],
        correctIndex: 0,
        explanation:
          "The visitor prefers evening strength machines and two weekend mobility yoga sessions.",
      },
      {
        question: "How much notice is needed to cancel the rolling monthly membership?",
        options: [
          "Three months' written letter",
          "Fourteen days' digital notice before billing",
          "Sixty days in person",
          "No cancellation allowed within the first year",
        ],
        correctIndex: 1,
        explanation:
          "The receptionist states members give fourteen days' digital notice with zero penalty fees.",
      },
      {
        question: "What complimentary bonus comes with signing up?",
        options: [
          "A free heart-rate smartwatch",
          "Two full complimentary weeks of protein recovery shakes",
          "A forty-minute coach induction",
          "Valet underground parking",
        ],
        correctIndex: 2,
        explanation:
          "The studio includes a complimentary forty-minute coach induction.",
      },
    ],
  },
  {
    id: "listen_dl_006",
    title: "Ordering Takeout Dinner & Explaining Allergies",
    category: "Daily Life",
    level: "Intermediate",
    accent: "en-AU",
    tags: ["Takeout", "Dining", "Allergy", "Phone Call"],
    vocab: [
      {
        word: "peanut allergy",
        ipa: "/ˈpiː.nʌt ˈæl.ə.dʒi/",
        pos: "phrase",
        vietnamese: "dị ứng đậu phộng",
        detailMeaning: "Tình trạng phản ứng miễn dịch nghiêm trọng khi ăn nhầm đậu phộng hoặc dầu lạc trong món ăn.",
        collocations: ["severe peanut allergy","screen for peanut allergy"],
        example: "Always alert kitchen staff about any severe peanut allergy.",
      },
      {
        word: "cross-contact",
        ipa: "/ˌkrɒsˈkɒn.tækt/",
        pos: "noun",
        vietnamese: "lây nhiễm chéo nguyên liệu",
        detailMeaning: "Tình trạng chất gây dị ứng (như đậu phộng) vô tình dính từ dụng cụ chế biến sang món ăn an toàn.",
        collocations: ["prevent cross-contact","allergen cross-contact"],
        example: "Dedicated woks prevent allergen cross-contact during busy dinners.",
      },
      {
        word: "pick up",
        ipa: "/pɪk ʌp/",
        pos: "phrasal verb",
        vietnamese: "đến lấy đồ trực tiếp",
        detailMeaning: "Ghép quầy nhận trực tiếp hàng đã đặt trước, đón ai đó bằng xe hay nhặt đồ rơi trên mặt đất.",
        collocations: ["pick up an order","store pickup"],
        example: "Walking over to pick up hot takeaway saves waiting.",
      },
      {
        word: "mild",
        ipa: "/maɪld/",
        pos: "adj",
        vietnamese: "ít cay, vị dịu nhẹ",
        detailMeaning: "Món ăn có gia vị cay nhẹ dễ ăn, triệu chứng bệnh thoáng qua hoặc thời tiết ôn hòa dễ chịu.",
        collocations: ["mild flavor","mild symptoms"],
        example: "Please make the green curry mild with extra basil.",
      },
    ],
    grammarNotes: [
      {
        title: "Lời đề nghị lịch sự với \"Would you like\"",
        explanation: "Cấu trúc \"Would you like...\" giúp câu yêu cầu, xin phép hoặc mời khách trở nên nhã nhặn và giàu tính hợp tác hơn hẳn câu mệnh lệnh.",
        example: "Good evening, Lotus Noodle Kitchen speaking. Would you like home delivery or counter collection tonight?",
        sentenceId: "s_listen_dl_006_1",
      },
      {
        title: "Danh động từ V-ing sau giới từ (for flagging)",
        explanation: "Sau giới từ trong cụm \"for flagging\", động từ chuyển sang dạng V-ing để đóng vai trò như một danh từ chỉ hành động.",
        example: "Thank you for flagging that early, our cooks sanitize a separate wok to guarantee zero allergen cross-contact.",
        sentenceId: "s_listen_dl_006_5",
      },
    ],
    sentences: [
      {
        speaker: "Staff",
        text: "Good evening, Lotus Noodle Kitchen speaking. Would you like home delivery or counter collection tonight?",
        vietnamese:
          "Xin chào, quán mì Lotus đây ạ. Tối nay quý khách đặt giao tận nhà hay ghé quầy lấy đồ ạ?",
        ipa: "/ɡʊd ˈiːvnɪŋ, ˈləʊtəs ˈnuːdəl ˈkɪtʃən ˈspiːkɪŋ. wʊd juː laɪk həʊm dɪˈlɪvəri ɔː ˈkaʊntə kəˈlekʃən təˈnaɪt?/",
      },
      {
        speaker: "Caller",
        text: "Counter collection, please, because I live just around the corner and want everything piping hot.",
        vietnamese:
          "Cho mình ghé quầy lấy nha, vì nhà mình ngay góc phố và muốn đồ ăn còn nóng hổi.",
        ipa: "/ˈkaʊntə kəˈlekʃən, pliːz, bɪˈkɔːz aɪ lɪv dʒʌst əˈraʊnd ðə ˈkɔːnə ənd wɒnt ˈevriˌθɪŋ ˈpaɪpɪŋ hɒt./",
      },
      {
        speaker: "Staff",
        text: "Wonderful, our chefs can have your order bagged and sealed in roughly twenty minutes.",
        vietnamese:
          "Tuyệt vời—đầu bếp bên mình sẽ đóng gói niêm phong xong trong khoảng hai mươi phút nữa.",
        ipa: "/ˈwʌndəfəl, ˈaʊə ʃefs kæn hæv jɔː ˈɔːdə bæɡd ənd siːld ɪn ˈrʌfli ˈtwenti ˈmɪnəts./",
      },
      {
        speaker: "Caller",
        text: "Before I list the dishes, one family member has a severe peanut and sesame allergy.",
        vietnamese:
          "Trước khi mình đọc món, nhà mình có một người bị dị ứng rất nặng với đậu phộng và mè.",
        ipa: "/bɪˈfɔː aɪ lɪst ðə ˈdɪʃəz, wʌn ˈfæməli ˈmembə hæz ə səˈvɪə ˈpiːnət ənd ˈsesəmi ˈælədʒi./",
      },
      {
        speaker: "Staff",
        text: "Thank you for flagging that early, our cooks sanitize a separate wok to guarantee zero allergen cross-contact.",
        vietnamese:
          "Cảm ơn bạn đã báo trước, bếp bên mình sẽ vệ sinh kỹ và dùng chảo riêng hoàn toàn để đảm bảo không lẫn chất gây dị ứng.",
        ipa: "/θæŋk juː fɔː ˈflæɡɪŋ ðæt ˈɜːli, ˈaʊə kʊks ˈsænɪˌtaɪz ə ˈsepərˌeɪt wɑːk tuː ˌɡærənˈtiː ˈzɪərəʊ ˈælədʒən krɒs ˈkɒnˌtækt./",
      },
      {
        speaker: "Caller",
        text: "That reassures me so much! Let us order crispy lemongrass tofu and mild garlic stir-fried noodles.",
        vietnamese:
          "Nghe vậy mình yên tâm hẳn! Cho mình một phần đậu hũ sả giòn và mì xào tỏi vị nhẹ nhé.",
        ipa: "/ðæt ˌriːəˈʃʊəz miː səʊ mʌtʃ! let ʌs ˈɔːdə ˈkrɪspi ˈlemənˌɡræs ˈtəʊfu ənd maɪld ˈɡɑːlɪk stɜː fraɪd ˈnuːdəlz./",
      },
      {
        speaker: "Staff",
        text: "Got both dishes noted cleanly with bright red allergy labels stapled across your ticket.",
        vietnamese:
          "Mình đã ghi rõ cả hai món kèm tem đỏ lưu ý dị ứng dập ghim ngay trên phiếu bếp rồi ạ.",
        ipa: "/ɡɒt bəʊθ ˈdɪʃəz ˈnəʊtəd ˈkliːnli wɪð braɪt red ˈælədʒi ˈleɪbəlz ˈsteɪpəld əˈkrɒs jɔː ˈtɪkət./",
      },
      {
        speaker: "Caller",
        text: "Brilliant, I will stroll down at six forty-five and settle the total with contactless payment.",
        vietnamese:
          "Tuyệt quá, sáu giờ bốn lăm mình sẽ đi bộ xuống lấy và thanh toán chạm không tiếp xúc luôn.",
        ipa: "/ˈbrɪljənt, aɪ wɪl strəʊl daʊn æt sɪks ˈfɔːti faɪv ənd ˈsetəl ðə ˈtəʊtəl wɪð ˈkɑːntæktˌles ˈpeɪmənt./",
      },
      {
        speaker: "Staff",
        text: "We appreciate your patience during dinner rush, look for order forty-two at the pickup window.",
        vietnamese:
          "Cảm ơn bạn đã chờ chút vào giờ cao điểm tối, bạn ghé quầy nhận đồ đọc mã đơn số bốn hai nhé.",
        ipa: "/wiː əˈpriːʃiˌeɪt jɔː ˈpeɪʃəns ˈdʊrɪŋ ˈdɪnə rʌʃ, lʊk fɔː ˈɔːdə ˈfɔːti tuː æt ðə ˈpɪˌkʌp ˈwɪndəʊ./",
      },
      {
        speaker: "Caller",
        text: "Thank you so much for taking our allergy note seriously; see your team in twenty minutes!",
        vietnamese:
          "Cảm ơn quán rất nhiều vì đã lưu ý kỹ chuyện dị ứng; hai mươi phút nữa mình ghé lấy nha!",
        ipa: "/θæŋk juː səʊ mʌtʃ fɔː ˈteɪkɪŋ ˈaʊə ˈælədʒi nəʊt ˈsɪriəsli siː jɔː tiːm ɪn ˈtwenti ˈmɪnəts!/",
      },
    ],
    quizzes: [
      {
        question: "Why does the caller choose counter collection over delivery?",
        options: [
          "Delivery drivers are unavailable during rain",
          "Their apartment buzzer is broken",
          "All local takeout counters offer a fifty percent evening collection discount",
          "They live right around the corner and want piping hot food",
        ],
        correctIndex: 3,
        explanation:
          "The caller lives around the corner and prefers piping hot dishes picked up directly.",
      },
      {
        question: "Which allergens must the kitchen strictly avoid?",
        options: [
          "Peanuts and sesame",
          "Gluten and soy sauce",
          "Shellfish and dairy",
          "Chili peppers and cilantro",
        ],
        correctIndex: 0,
        explanation:
          "The caller mentions a severe allergy to peanuts and sesame.",
      },
      {
        question: "How does the kitchen prevent allergen cross-contact?",
        options: [
          "By precooking all noodles before opening",
          "By sanitizing a separate dedicated wok",
          "By serving only cold salads",
          "By outsourcing allergy orders to another kitchen",
        ],
        correctIndex: 1,
        explanation:
          "The cooks sanitize a separate wok and attach red allergy labels to the order ticket.",
      },
    ],
  },
  {
    id: "listen_dl_007",
    title: "Apartment Hunting & Checking Lease Utilities",
    category: "Lifestyle",
    level: "Intermediate",
    accent: "en-US",
    tags: ["Apartment", "Renting", "Lease", "Housing"],
    vocab: [
      {
        word: "security deposit",
        ipa: "/sɪˈkjʊr.ə.ti dɪˈpɑː.zɪt/",
        pos: "phrase",
        vietnamese: "tiền đặt cọc thuê nhà",
        detailMeaning: "Khoản tiền đặt cọc ban đầu người thuê nhà nộp cho chủ nhà để bảo chứng giữ gìn tài sản.",
        collocations: ["refundable security deposit","return the security deposit"],
        example: "Refundable security deposits usually equal one month's rent.",
      },
      {
        word: "utility",
        ipa: "/juːˈtɪl.ə.ti/",
        pos: "noun",
        vietnamese: "dịch vụ tiện ích (điện, nước, mạng)",
        detailMeaning: "Dịch vụ hạ tầng thiết yếu hằng ngày như cấp điện, nước sạch, khí đốt hoặc viễn thông.",
        collocations: ["utility bills","public utility"],
        example: "The agent walked me through every utility detail before moving in.",
      },
      {
        word: "natural light",
        ipa: "/ˈnætʃ.ər.əl laɪt/",
        pos: "phrase",
        vietnamese: "ánh sáng tự nhiên",
        detailMeaning: "Ánh sáng mặt trời tự nhiên chiếu qua cửa sổ hoặc giếng trời giúp không gian thoáng đãng.",
        collocations: ["plenty of natural light","bathed in natural light"],
        example: "South-facing windows bring warm natural light until sunset.",
      },
      {
        word: "remotely",
        ipa: "/rɪˈmoʊt.li/",
        pos: "adv",
        vietnamese: "làm việc từ xa",
        detailMeaning: "Thực hiện công việc hoặc kết nối điều khiển thiết bị từ nhà qua Internet mà không tới văn phòng.",
        collocations: ["work remotely","manage remotely"],
        example: "Working remotely three mornings a week requires reliable fiber internet.",
      },
    ],
    grammarNotes: [
      {
        title: "Cụm Danh động từ làm chủ ngữ (Building...)",
        explanation: "Động từ mở đầu câu \"Building...\" được chia ở dạng V-ing để biến cả hành động thành một chủ ngữ số ít đi cùng động từ chính.",
        example: "Building maintenance keeps hallways spotless, and fiber internet cabling is already wired behind the desk wall.",
        sentenceId: "s_listen_dl_007_3",
      },
      {
        title: "Liên từ tương phản / nhượng bộ (while)",
        explanation: "Từ nối \"while\" liên kết hai ý có tính đối chiếu hoặc phương án thay thế, giúp câu giao tiếp mạch lạc và sắc nét hơn.",
        example: "Water, trash pickup, and bike storage are bundled in, while tenants meter electricity and internet directly.",
        sentenceId: "s_listen_dl_007_5",
      },
    ],
    sentences: [
      {
        speaker: "Agent",
        text: "Step right inside unit 4B, the south-facing living room draws generous natural light all afternoon.",
        vietnamese:
          "Mời bạn vào xem căn 4B nhé—phòng khách hướng nam đón nắng tự nhiên rất thoáng suốt buổi chiều.",
        ipa: "/step raɪt ˌɪnˈsaɪd ˈjuːnət fɔːr biː ðə saʊθ ˈfeɪsɪŋ ˈlɪvɪŋ ruːm drɔːz ˈdʒenərəs ˈnætʃərəl laɪt ɔːl ˌæftərˈnuːn./",
      },
      {
        speaker: "Renter",
        text: "I love the quiet courtyard view, especially since I work remotely from home three mornings weekly.",
        vietnamese:
          "Mình rất thích tầm nhìn sân trong yên tĩnh, đặc biệt vì tuần nào mình cũng làm việc tại nhà ba buổi sáng.",
        ipa: "/aɪ lʌv ðə ˈkwaɪət ˈkɔːrˌtjɑːrd vjuː, əˈspeʃli sɪns aɪ wɜːrk riˈmoʊtli frʌm hoʊm θriː ˈmɔːrnɪŋz ˈwiːkli./",
      },
      {
        speaker: "Agent",
        text: "Building maintenance keeps hallways spotless, and fiber internet cabling is already wired behind the desk wall.",
        vietnamese:
          "Ban quản lý giữ hành lang sạch sẽ lắm, còn cáp mạng quang đã đi âm sẵn sau bức tường bàn làm việc.",
        ipa: "/ˈbɪldɪŋ ˈmeɪntənəns kiːps ˈhɔːlˌweɪz ˈspɑːtləs, ənd ˈfaɪbər ˈɪntərˌnet ˈkeɪblɪŋ ɪz ɔːlˈredi ˈwaɪərd bɪˈhaɪnd ðə desk wɔːl./",
      },
      {
        speaker: "Renter",
        text: "Does the monthly rent include municipal water, radiator heating, and basement bicycle storage?",
        vietnamese:
          "Tiền thuê hàng tháng đã bao gồm nước sinh hoạt, hệ thống sưởi và chỗ gửi xe đạp dưới hầm chưa ạ?",
        ipa: "/dʌz ðə ˈmʌnθli rent ˌɪnˈkluːd mjuˈnɪsəpəl ˈwɔːtər, ˈreɪdiˌeɪtər ˈhiːtɪŋ, ənd ˈbeɪsmənt ˈbaɪsɪkəl ˈstɔːrədʒ?/",
      },
      {
        speaker: "Agent",
        text: "Water, trash pickup, and bike storage are bundled in, while tenants meter electricity and internet directly.",
        vietnamese:
          "Nước, thu gom rác và chỗ để xe đạp đều nằm trong gói rồi, còn điện và mạng người thuê thanh toán riêng theo công tơ.",
        ipa: "/ˈwɔːtər, træʃ ˈpɪˌkʌp, ənd baɪk ˈstɔːrədʒ ɑːr ˈbʌndəld ɪn, waɪl ˈtenənts ˈmiːtər ɪˌlekˈtrɪsəti ənd ˈɪntərˌnet dərˈektli./",
      },
      {
        speaker: "Renter",
        text: "And what security deposit plus advance notice applies if a tenant renews after twelve months?",
        vietnamese:
          "Thế tiền cọc ban đầu và thời hạn báo gia hạn sau mười hai tháng được tính thế nào ạ?",
        ipa: "/ənd wʌt sɪˈkjʊrəti dəˈpɑːzɪt plʌs ədˈvæns ˈnoʊtəs əˈplaɪz ɪf ə ˈtenənt rɪˈnuːz ˈæftər twelv mʌnθs?/",
      },
      {
        speaker: "Agent",
        text: "We hold one refundable month as security deposit and request sixty days' written notice before lease renewal.",
        vietnamese:
          "Chủ nhà giữ một tháng tiền cọc hoàn lại khi trả phòng và cần báo trước 60 ngày trước khi gia hạn hợp đồng.",
        ipa: "/wiː hoʊld wʌn rɪˈfʌndəbəl mʌnθ æz sɪˈkjʊrəti dəˈpɑːzɪt ənd rɪˈkwest ˈsɪksti deɪz ˈrɪtən ˈnoʊtəs bɪˈfɔːr liːs rɪˈnuːəl./",
      },
      {
        speaker: "Renter",
        text: "Everything aligns with my budget, so please email the draft lease agreement for me to review tonight.",
        vietnamese:
          "Mọi điều khoản đều vừa ngân sách của mình, bạn gửi email bản hợp đồng mẫu để tối nay mình đọc kỹ nhé.",
        ipa: "/ˈevriˌθɪŋ əˈlaɪnz wɪð maɪ ˈbʌdʒɪt, soʊ pliːz iˈmeɪl ðə dræft liːs əˈɡriːmənt fɔːr miː tuː ˌriːˈvjuː təˈnaɪt./",
      },
      {
        speaker: "Agent",
        text: "Will do! If you confirm before noon tomorrow, we can hand over the spare keys on Monday morning.",
        vietnamese:
          "Mình gửi liền ngay đây! Nếu bạn chốt trước trưa mai thì sáng thứ Hai mình bàn giao chìa khóa luôn.",
        ipa: "/wɪl duː! ɪf juː kənˈfɜːrm bɪˈfɔːr nuːn təˈmɑːˌroʊ, wiː kæn hænd ˈoʊvər ðə sper kiːz ɑːn ˈmʌndi ˈmɔːrnɪŋ./",
      },
      {
        speaker: "Renter",
        text: "That timing suits my moving van nicely, thank you for walking me through every utility detail.",
        vietnamese:
          "Khung giờ đó khớp lịch xe chuyển đồ của mình quá—cảm ơn bạn đã giải thích cặn kẽ từng khoản phí.",
        ipa: "/ðæt ˈtaɪmɪŋ suːts maɪ ˈmuːvɪŋ væn ˈnaɪsli θæŋk juː fɔːr ˈwɔːkɪŋ miː θruː ˈevəri juˈtɪləti dɪˈteɪl./",
      },
    ],
    quizzes: [
      {
        question: "Why does the quiet courtyard view matter to the renter?",
        options: [
          "They host large loud weekend rooftop dinner parties with guests",
          "They commute by car before sunrise",
          "They work remotely from home three mornings a week",
          "They practice opera singing at noon",
        ],
        correctIndex: 2,
        explanation:
          "The renter appreciates the quiet courtyard because they work remotely three mornings weekly.",
      },
      {
        question: "Which bills does the tenant pay separately according to usage?",
        options: [
          "Municipal water and trash pickup",
          "Bicycle storage and hallway cleaning",
          "Radiator heating and maintenance",
          "Electricity and internet",
        ],
        correctIndex: 3,
        explanation:
          "Tenants meter and pay for electricity and internet directly while water, trash, and bike storage are included.",
      },
      {
        question: "How much is the refundable security deposit?",
        options: [
          "One month's rent",
          "Half a month's rent",
          "Three months' rent",
          "No deposit required",
        ],
        correctIndex: 0,
        explanation:
          "The leasing agent confirms one refundable month is held as security deposit.",
      },
    ],
  },
  {
    id: "listen_dl_008",
    title: "Resolving an Internet Outage with Customer Care",
    category: "Daily Life",
    level: "Intermediate",
    accent: "en-GB",
    tags: ["Wi-Fi", "Support", "Daily Life", "Troubleshooting"],
    vocab: [
      {
        word: "blinking red",
        ipa: "/ˈblɪŋ.kɪŋ red/",
        pos: "phrase",
        vietnamese: "đèn nhấp nháy đỏ báo lỗi",
        detailMeaning: "Hiện tượng đèn tín hiệu nhấp nháy màu đỏ liên tục để cảnh báo thiết bị mất kết nối hoặc lỗi nguồn.",
        collocations: ["blinking red light","stay blinking red"],
        example: "A blinking red light on the router signals lost fiber sync.",
      },
      {
        word: "power cycle",
        ipa: "/ˈpaʊ.ər ˈsaɪ.kəl/",
        pos: "phrase",
        vietnamese: "ngắt nguồn chờ khởi động lại",
        detailMeaning: "Thao tác tắt hoàn toàn nguồn điện thiết bị mạng hoặc máy tính, chờ vài giây rồi bật lại để khắc phục treo.",
        collocations: ["power cycle the router","quick power cycle"],
        example: "Power cycle the modem for thirty full seconds first.",
      },
      {
        word: "telemetry",
        ipa: "/təˈlem.ə.tri/",
        pos: "noun",
        vietnamese: "thông số tín hiệu đường truyền từ xa",
        detailMeaning: "Hệ thống thu thập tự động thông số vận hành máy chủ, pin điện hay tàu bay gửi về trung tâm giám sát.",
        collocations: ["live telemetry","telemetry dashboard"],
        example: "Support can inspect live line telemetry right away.",
      },
      {
        word: "tethering",
        ipa: "/ˈteð.ər.ɪŋ/",
        pos: "noun",
        vietnamese: "phát Wi-Fi chia sẻ mạng di động cho máy khác",
        detailMeaning: "Thao tác bật điểm phát Wi-Fi hoặc cắm cáp chia sẻ kết nối mạng 4G/5G từ điện thoại sang laptop.",
        collocations: ["USB tethering","mobile tethering"],
        example: "Quick repairs save me from tethering my laptop all weekend.",
      },
    ],
    grammarNotes: [
      {
        title: "Liên từ tương phản / nhượng bộ (though)",
        explanation: "Từ nối \"though\" liên kết hai ý có tính đối chiếu hoặc phương án thay thế, giúp câu giao tiếp mạch lạc và sắc nét hơn.",
        example: "Heavy rain poured briefly around four, though every electrical appliance indoors kept running normally.",
        sentenceId: "s_listen_dl_008_3",
      },
      {
        title: "Động từ khuyết thiếu chỉ nghĩa vụ / lời khuyên (Should)",
        explanation: "Cụm \"Should I\" dùng \"Should\" để nêu khuyến nghị hợp lý, nhắc nhở quy định bắt buộc hoặc bày tỏ nhu cầu cần thiết.",
        example: "Should I still power cycle my white router wall unit, or wait for your outdoor repair crew?",
        sentenceId: "s_listen_dl_008_5",
      },
    ],
    sentences: [
      {
        speaker: "Customer",
        text: "Hello, my home broadband suddenly dropped out twenty minutes ago and the router light started blinking red.",
        vietnamese:
          "Chào bạn, mạng internet tại nhà mình tự dưng rớt cách đây hai mươi phút rồi đèn router chuyển sang nhấp nháy đỏ.",
        ipa: "/həˈləʊ, maɪ həʊm ˈbrɔːdˌbænd ˈsʌdənli drɒpt aʊt ˈtwenti ˈmɪnəts əˈɡəʊ ənd ðə ˈruːtə laɪt ˈstɑːtɪd ˈblɪŋkɪŋ red./",
      },
      {
        speaker: "Support",
        text: "Let me inspect your line telemetry right now, did a severe afternoon thunderstorm pass near your postcode?",
        vietnamese:
          "Để mình kiểm tra tín hiệu đường truyền ngay nhé—chiều nay khu vực mã bưu chính của bạn có vừa dông bão lớn không?",
        ipa: "/let miː ˌɪnˈspekt jɔː laɪn təˈlemətri raɪt naʊ, dɪd ə səˈvɪə ˌɑːftəˈnuːn ˈθʌndəˌstɔːm pɑːs nɪə jɔː ˈpəʊstkəʊd?/",
      },
      {
        speaker: "Customer",
        text: "Heavy rain poured briefly around four, though every electrical appliance indoors kept running normally.",
        vietnamese:
          "Lúc bốn giờ có mưa to thoáng qua, nhưng mọi thiết bị điện trong nhà vẫn chạy bình thường cả.",
        ipa: "/ˈhevi reɪn pɔːd ˈbriːfli əˈraʊnd fɔː, ðəʊ ˈevri ɪˈlektrɪkəl əˈplaɪəns ˈɪnˌdɔːz kept ˈrʌnɪŋ ˈnɔːməli./",
      },
      {
        speaker: "Support",
        text: "I see signal packet loss at the street junction cabinet affecting roughly twelve apartments along your lane.",
        vietnamese:
          "Mình thấy suy hao tín hiệu ngay tủ kỹ thuật ngoài phố, đang ảnh hưởng khoảng mười hai căn hộ dọc tuyến đường nhà bạn.",
        ipa: "/aɪ siː ˈsɪɡnəl ˈpækət lɔːs æt ðə striːt ˈdʒʌŋkʃən ˈkæbənət əˈfektɪŋ ˈrʌfli twelv əˈpɑːtmənts əˈlɔːŋ jɔː leɪn./",
      },
      {
        speaker: "Customer",
        text: "Should I still power cycle my white router wall unit, or wait for your outdoor repair crew?",
        vietnamese:
          "Mình có cần rút nguồn khởi động lại cục router trắng trên tường hay cứ đợi đội kỹ thuật ngoài trời xử lý?",
        ipa: "/ʃʊd aɪ stɪl ˈpaʊə ˈsaɪkəl maɪ waɪt ˈruːtə wɔːl ˈjuːnət, ɔː weɪt fɔː jɔː ˈaʊtˌdɔː rɪˈpeə kruː?/",
      },
      {
        speaker: "Support",
        text: "Keep the unit plugged in so remote diagnostics update instantly once our technician replaces the moisture-damaged splitter.",
        vietnamese:
          "Bạn cứ cắm điện giữ nguyên nhé để hệ thống chẩn đoán từ xa cập nhật ngay khi kỹ thuật viên thay bộ chia ẩm.",
        ipa: "/kiːp ðə ˈjuːnət plʌɡd ɪn səʊ rɪˈməʊt ˌdaɪəɡˈnɑːstɪks əpˈdeɪt ˈɪnstəntli wʌns ˈaʊə tekˈnɪʃən rɪˈpleɪsɪz ðə ˈmɔɪstʃə ˈdæmədʒd ˈsplɪtə./",
      },
      {
        speaker: "Customer",
        text: "How long before the neighborhood cabinet repair finishes, and will tomorrow's morning call stay uninterrupted?",
        vietnamese:
          "Sửa tủ kỹ thuật khu phố mất bao lâu nữa và cuộc họp sáng mai của mình có bị gián đoạn không bạn?",
        ipa: "/haʊ lɒŋ bɪˈfɔː ðə ˈneɪbəˌhʊd ˈkæbənət rɪˈpeə ˈfɪnɪʃɪz, ənd wɪl təˈmɒrəʊz ˈmɔːnɪŋ kɔːl steɪ ˌʌnɪntərˈʌptɪd?/",
      },
      {
        speaker: "Support",
        text: "Our crew restores connections before nine tonight, plus we applied an automatic ten-pound credit to next month's invoice.",
        vietnamese:
          "Đội sửa sẽ khôi phục trước chín giờ tối nay, kèm bên mình đã tự động khấu trừ mười bảng vào hóa đơn tháng sau rồi nhé.",
        ipa: "/ˈaʊə kruː rɪˈstɔːz kəˈnekʃənz bɪˈfɔː naɪn təˈnaɪt, plʌs wiː əˈplaɪd æn ˌɔːtəˈmætɪk ten paʊnd ˈkredət tuː nekst mʌnθs ˈɪnvɔɪs./",
      },
      {
        speaker: "Customer",
        text: "That saves me from tethering my work laptop over mobile data all weekend, much appreciated!",
        vietnamese:
          "Thế thì đỡ cho mình khỏi phải phát 4G cho laptop cả cuối tuần rồi, cảm ơn bạn nhiều lắm!",
        ipa: "/ðæt seɪvz miː frʌm ˈteðərɪŋ maɪ wɜːk ˈlæpˌtɑːp ˈəʊvə ˈməʊbəl ˈdeɪtə ɔːl ˈwiːˌkend, mʌtʃ əˈpriːʃiˌeɪtɪd!/",
      },
      {
        speaker: "Support",
        text: "Happy to help! You will also receive an automated SMS alert the moment your fiber signal stabilizes.",
        vietnamese:
          "Rất vui được hỗ trợ bạn! Hệ thống cũng sẽ nhắn SMS tự động ngay khoảnh khắc mạng cáp quang ổn định lại.",
        ipa: "/ˈhæpi tuː help! juː wɪl ˈɔːlsəʊ rəˈsiːv æn ˈɔːtəˌmeɪtɪd ˌeˌseˈmes əˈlɜːt ðə ˈməʊmənt jɔː ˈfaɪbə ˈsɪɡnəl ˈsteɪbəˌlaɪzəz./",
      },
    ],
    quizzes: [
      {
        question: "Where did the support agent locate the source of the outage?",
        options: [
          "Inside the customer's unplugged laptop",
          "At the street junction cabinet serving twelve apartments",
          "Due to an overdue monthly broadband customer subscription billing invoice",
          "Inside a broken Ethernet cable behind the sofa",
        ],
        correctIndex: 1,
        explanation:
          "The agent identifies signal packet loss at the street junction cabinet affecting twelve apartments.",
      },
      {
        question: "Why should the customer leave the router plugged in?",
        options: [
          "To reset the Wi-Fi password automatically",
          "Because unplugging the wall socket completely voids the router hardware warranty",
          "So remote diagnostics update once the splitter is replaced",
          "To boost mobile cellular reception",
        ],
        correctIndex: 2,
        explanation:
          "Keeping the unit plugged in lets remote diagnostics update as soon as the technician replaces the splitter.",
      },
      {
        question: "What goodwill compensation does the provider apply?",
        options: [
          "A complimentary router upgrade",
          "A portable 5G hotspot delivered by courier",
          "Three months of free streaming TV",
          "An automatic ten-pound invoice credit",
        ],
        correctIndex: 3,
        explanation:
          "Support applies an automatic ten-pound credit to the customer's next monthly invoice.",
      },
    ],
  },
  {
    id: "listen_dl_009",
    title: "Minimalist Living & Mindful Digital Detox Habits",
    category: "Lifestyle",
    level: "Hard",
    accent: "en-US",
    tags: ["Minimalism", "Lifestyle", "Habits", "Debate"],
    vocab: [
      {
        word: "impulse buying",
        ipa: "/ˈɪm.pʌls ˈbaɪ.ɪŋ/",
        pos: "phrase",
        vietnamese: "mua sắm bốc đồng không kế hoạch",
        detailMeaning: "Thói quen mua hàng bột phát theo cảm xúc nhất thời ngay tại quầy mà chưa cân nhắc nhu cầu thật.",
        collocations: ["resist impulse buying","driven by impulse buying"],
        example: "A forty-eight-hour cooling rule curbs late-night impulse buying.",
      },
      {
        word: "attentional clutter",
        ipa: "/əˈten.ʃən.əl ˈklʌt.ɚ/",
        pos: "phrase",
        vietnamese: "sự phân tán tâm trí do quá tải thông tin",
        detailMeaning: "Tình trạng tâm trí bị nhiễu loạn vì tiếp nhận quá nhiều thông báo và tín hiệu cùng lúc.",
        collocations: ["reduce attentional clutter","clear attentional clutter"],
        example: "Unnecessary push notifications create constant attentional clutter.",
      },
      {
        word: "decluttering",
        ipa: "/diːˈklʌt.ər.ɪŋ/",
        pos: "noun",
        vietnamese: "việc dọn bỏ đồ đạc thừa thãi",
        detailMeaning: "Việc phân loại và loại bỏ bớt đồ dùng dư thừa để không gian sống gọn nhẹ và ngăn nắp hơn.",
        collocations: ["weekend decluttering","decluttering session"],
        example: "Decluttering both closets and apps brings welcome mental clarity.",
      },
      {
        word: "algorithmic",
        ipa: "/ˌæl.ɡəˈrɪð.mɪk/",
        pos: "adj",
        vietnamese: "thuộc về thuật toán gợi ý",
        detailMeaning: "Thuộc về quy trình tính toán tự động dùng để xếp hạng, lọc dữ liệu hoặc đề xuất nội dung.",
        collocations: ["algorithmic feed","algorithmic ranking"],
        example: "Algorithmic shopping feeds often exploit late-night boredom.",
      },
    ],
    grammarNotes: [
      {
        title: "Danh động từ V-ing sau giới từ (of decluttering)",
        explanation: "Sau giới từ trong cụm \"of decluttering\", động từ chuyển sang dạng V-ing để đóng vai trò như một danh từ chỉ hành động.",
        example: "After six months of decluttering both closets and smartphone apps, minimalism feels less about owning tiny quantities and more about mental clarity.",
        sentenceId: "s_listen_dl_009_1",
      },
      {
        title: "So sánh hơn nhấn mạnh (trickier than)",
        explanation: "Cấu trúc \"trickier than\" làm nổi bật mức độ chênh lệch giữa hai lựa chọn hoặc sự cải thiện rõ rệt trước và sau khi thay đổi.",
        example: "Even trickier than physical clutter is attentional clutter, constant badge notifications fragment deep reading into restless two-minute fragments.",
        sentenceId: "s_listen_dl_009_4",
      },
    ],
    sentences: [
      {
        speaker: "Elena",
        text: "After six months of decluttering both closets and smartphone apps, minimalism feels less about owning tiny quantities and more about mental clarity.",
        vietnamese:
          "Sau sáu tháng dọn gọn cả tủ đồ lẫn ứng dụng điện thoại, mình nhận ra lối sống tối giản không phải sở hữu thật ít đồ mà là sự thông thoáng đầu óc.",
        ipa: "/ˈæftər sɪks mʌnθs ʌv diˈklʌtərɪŋ boʊθ ˈklɑːzəts ənd ˈsmɑːrtˌfoʊn æps, ˈmɪnəməˌlɪzəm fiːlz les əˈbaʊt ˈoʊnɪŋ ˈtaɪni ˈkwɑːntətiz ənd mɔːr əˈbaʊt ˈmentəl ˈklerəti./",
      },
      {
        speaker: "Marcus",
        text: "Notice how algorithmic shopping feeds exploit boredom at midnight, nudging impulse purchases before morning rationality even wakes up.",
        vietnamese:
          "Để ý thấy mấy luồng mua sắm theo thuật toán rất biết khai thác lúc buồn chán nửa đêm, kích thích mua bốc đồng trước khi lý trí kịp thức dậy.",
        ipa: "/ˈnoʊtəs haʊ ˈælɡərˌɪðəmɪk ˈʃɑːpɪŋ fiːdz ˈekˌsplɔɪt ˈbɔːrdəm æt ˈmɪdˌnaɪt, ˈnʌdʒɪŋ ˈɪmpəls ˈpɜːrtʃəsəz bɪˈfɔːr ˈmɔːrnɪŋ ˌræʃəˈnælɪti ˈiːvɪn weɪks ʌp./",
      },
      {
        speaker: "Elena",
        text: "Introducing a strict forty-eight-hour pause before buying anything nonessential sliced my monthly discretionary spending nearly in half.",
        vietnamese:
          "Áp dụng quy tắc chờ nghiêm ngặt bốn mươi tám tiếng trước khi mua món không thiết yếu giúp mình giảm gần một nửa chi tiêu tự do hàng tháng.",
        ipa: "/ˌɪntrəˈduːsɪŋ ə strɪkt ˈfɔːrti eɪt ˈaʊər pɔːz bɪˈfɔːr ˈbaɪɪŋ ˈeniˌθɪŋ ˌnɑːnɪˈsenʃəl slaɪst maɪ ˈmʌnθli dɪˈskreʃəˌneri ˈspendɪŋ ˈnɪrli ɪn hæf./",
      },
      {
        speaker: "Marcus",
        text: "Even trickier than physical clutter is attentional clutter, constant badge notifications fragment deep reading into restless two-minute fragments.",
        vietnamese:
          "Khó gỡ hơn cả đồ đạc lộn xộn là sự xao nhãng chú ý—thông báo đỏ liên tục xé vụn việc đọc sâu thành những mẩu tập trung ngắn ngủi hai phút.",
        ipa: "/ˈiːvɪn ˈtrɪkiər ðæn ˈfɪzɪkəl ˈklʌtər ɪz əˈtenʃənəl ˈklʌtər ˈkɑːnstənt bædʒ ˌnoʊtəfəˈkeɪʃənz ˈfræɡmənt diːp ˈriːdɪŋ ˈɪntu ˈrestləs tuː ˈmɪnət ˈfræɡmənts./",
      },
      {
        speaker: "Elena",
        text: "Leaving my phone charging in the hallway overnight cured my morning habit of scrolling anxiety-inducing headlines in bed.",
        vietnamese:
          "Để điện thoại sạc ngoài hành lang qua đêm đã trị dứt thói quen sáng mới mở mắt đã lướt tin gây lo âu ngay trên giường.",
        ipa: "/ˈliːvɪŋ maɪ foʊn ˈtʃɑːrdʒɪŋ ɪn ðə ˈhɔːlˌweɪ ˈoʊvərˈnaɪt kjʊrd maɪ ˈmɔːrnɪŋ ˈhæbət ʌv ˈskroʊlɪŋ æŋˈzaɪəti ˌɪnˈduːsɪŋ ˈhedˌlaɪnz ɪn bed./",
      },
      {
        speaker: "Marcus",
        text: "Meanwhile, minimalism still honors joy, spending thoughtfully on a reliable espresso grinder or timeless hiking boots beats accumulating disposable clutter.",
        vietnamese:
          "Trong khi đó, tối giản vẫn tôn trọng niềm vui sống—đầu tư xứng đáng cho chiếc máy xay cà phê bền hay đôi giày leo núi tốt hơn hẳn tích trữ đồ rẻ mau hỏng.",
        ipa: "/ˈmiːnˌwaɪl, ˈmɪnəməˌlɪzəm stɪl ˈɑːnərz dʒɔɪ ˈspendɪŋ ˈθɔːtfəli ɑːn ə rɪˈlaɪəbəl ˌeˈspresoʊ ˈɡraɪndər ɔːr ˈtaɪmləs ˈhaɪkɪŋ buːts biːts əˈkjuːmjəˌleɪtɪŋ dɪˈspoʊzəbəl ˈklʌtər./",
      },
      {
        speaker: "Elena",
        text: "Exactly, curating fewer durable possessions and deliberate offline evenings restores bandwidth for unhurried conversations with real friends.",
        vietnamese:
          "Chính xác, chọn lọc ít món bền lâu hơn và dành những buổi tối rời màn hình trả lại khoảng lặng cho những cuộc trò chuyện thảnh thơi với bạn bè.",
        ipa: "/ɪɡˈzæktli, kjʊˈreɪtɪŋ ˈfjuːər ˈdʊrəbəl pəˈzeʃənz ənd dɪˈlɪbərət ˈɔːˌflaɪn ˈiːvnɪŋz rɪˈstɔːrz ˈbændwɪdθ fɔːr ənˈhɜːrid ˌkɑːnvərˈseɪʃənz wɪð riːl frendz./",
      },
      {
        speaker: "Marcus",
        text: "Perhaps true digital detox is simply reclaiming agency over where our finite curiosity goes each waking hour.",
        vietnamese:
          "Có lẽ cai nghiện số thực chất chỉ là giành lại quyền chủ động quyết định sự tò mò hữu hạn của ta hướng về đâu mỗi giờ tỉnh thức.",
        ipa: "/pərˈhæps truː ˈdɪdʒətəl ˈdiːˌtɑːks ɪz ˈsɪmpli riˈkleɪmɪŋ ˈeɪdʒənsi ˈoʊvər wer ˈaʊər ˈfaɪˌnaɪt ˌkjʊriˈɑːsəti ɡoʊz iːtʃ ˈweɪkɪŋ ˈaʊər./",
      },
      {
        speaker: "Elena",
        text: "Starting a shared Sunday walk without smartphones in our pockets could test that principle gently.",
        vietnamese:
          "Cuối tuần tụi mình thử đi dạo Chủ nhật mà không đút điện thoại trong túi xem sao.",
        ipa: "/ˈstɑːrtɪŋ ə ʃerd ˈsʌnˌdeɪ wɔːk wɪˈθaʊt ˈsmɑːrtˌfoʊnz ɪn ˈaʊər ˈpɑːkəts kʊd test ðæt ˈprɪnsəpəl ˈdʒentli./",
      },
      {
        speaker: "Marcus",
        text: "I love that challenge, ninety offline minutes over morning coffee sounds surprisingly liberating right now.",
        vietnamese:
          "Mình khoái thử thách đó nha, chín mươi phút rời màn hình bên ly cà phê sáng nghe thật nhẹ đầu.",
        ipa: "/aɪ lʌv ðæt ˈtʃæləndʒ ˈnaɪnti ˈɔːˌflaɪn ˈmɪnəts ˈoʊvər ˈmɔːrnɪŋ ˈkɑːfi saʊndz sərˈpraɪzɪŋli ˈlɪˌbɜːrˌeɪtɪŋ raɪt naʊ./",
      },
    ],
    quizzes: [
      {
        question: "How did Elena significantly reduce her nonessential monthly spending?",
        options: [
          "By imposing a forty-eight-hour cooling pause before buying",
          "By canceling all bank debit cards",
          "By deliberately deleting every promotional email newsletter automatically",
          "By shopping strictly during annual clearance weeks",
        ],
        correctIndex: 0,
        explanation:
          "Elena explains that adding a forty-eight-hour pause sliced her discretionary spending nearly in half.",
      },
      {
        question: "What changed when Elena charged her phone in the hallway overnight?",
        options: [
          "Her battery lifespan doubled in two weeks",
          "She broke the habit of reading stressful news in bed",
          "She missed early morning delivery couriers",
          "She woke up thirty minutes later than usual on every busy weekday morning",
        ],
        correctIndex: 1,
        explanation:
          "Charging the phone in the hallway cured her morning habit of scrolling headlines in bed.",
      },
      {
        question: "What does Marcus suggest about minimalist spending?",
        options: [
          "Never purchase hobby equipment at all",
          "Replace durable boots every six months",
          "Invest thoughtfully in a few lasting items rather than disposable clutter",
          "Avoid buying fresh coffee brewing equipment solely to save kitchen counter space",
        ],
        correctIndex: 2,
        explanation:
          "Marcus notes spending thoughtfully on durable items beats accumulating disposable clutter.",
      },
    ],
  },
  {
    id: "listen_dl_010",
    title: "Navigating Cultural Etiquette When Hosting Guests",
    category: "Daily Life",
    level: "Hard",
    accent: "en-GB",
    tags: ["Culture", "Hosting", "Etiquette", "Conversation"],
    vocab: [
      {
        word: "hospitality",
        ipa: "/ˌhɒs.pɪˈtæl.ə.ti/",
        pos: "noun",
        vietnamese: "lòng hiếu khách",
        detailMeaning: "Sự hiếu khách nồng hậu trong giao tiếp cũng như ngành dịch vụ lưu trú khách sạn và nhà hàng.",
        collocations: ["hospitality industry","warm hospitality"],
        example: "Warm hospitality makes international visitors feel genuinely welcome.",
      },
      {
        word: "subtle cue",
        ipa: "/ˈsʌt.əl kjuː/",
        pos: "phrase",
        vietnamese: "tín hiệu giao tiếp tinh tế",
        detailMeaning: "Dấu hiệu tinh tế trong ánh mắt, giọng điệu hoặc ngôn ngữ cơ thể bộc lộ cảm xúc mà không nói thẳng.",
        collocations: ["pick up a subtle cue","miss a subtle cue"],
        example: "Noticing subtle cues avoids putting shy guests on the spot.",
      },
      {
        word: "dietary preference",
        ipa: "/ˈdaɪ.ə.tər.i ˈpref.ər.əns/",
        pos: "phrase",
        vietnamese: "khẩu vị / chế độ kiêng ăn",
        detailMeaning: "Thói quen chọn thực đơn cá nhân như ăn chay, ít đường hay ưu tiên đạm thực vật.",
        collocations: ["accommodate dietary preferences","note dietary preference"],
        example: "Confirm dietary preferences discreetly a few days ahead.",
      },
      {
        word: "put someone at ease",
        ipa: "/pʊt ˈsʌm.wʌn æt iːz/",
        pos: "idiom",
        vietnamese: "giúp ai đó cảm thấy thoải mái tự nhiên",
        detailMeaning: "Nói chuyện ân cần, thân thiện giúp người đang căng thẳng cảm thấy thoải mái và tự nhiên ngay.",
        collocations: ["immediately put patients at ease","put guests at ease"],
        example: "An unhurried welcome puts nervous guests immediately at ease.",
      },
    ],
    grammarNotes: [
      {
        title: "Danh động từ V-ing sau giới từ (without spotlighting)",
        explanation: "Sau giới từ trong cụm \"without spotlighting\", động từ chuyển sang dạng V-ing để đóng vai trò như một danh từ chỉ hành động.",
        example: "Confirming dietary preferences privately ahead of dinner also lets plant-based or halal guests dine effortlessly without spotlighting them.",
        sentenceId: "s_listen_dl_010_3",
      },
      {
        title: "Liên từ tương phản / nhượng bộ (rather than)",
        explanation: "Từ nối \"rather than\" liên kết hai ý có tính đối chiếu hoặc phương án thay thế, giúp câu giao tiếp mạch lạc và sắc nét hơn.",
        example: "Stepping back from over-choreographed hosting lets table conversation flow organically across shared stories rather than stiff formalities.",
        sentenceId: "s_listen_dl_010_6",
      },
    ],
    sentences: [
      {
        speaker: "Claire",
        text: "Hosting colleagues from three continents last weekend reminded me how unspoken etiquette shapes whether visitors feel genuinely comfortable.",
        vietnamese:
          "Đón tiếp đồng nghiệp từ ba châu lục cuối tuần qua nhắc mình nhớ phép lịch sự tinh tế ảnh hưởng lớn thế nào đến sự thoải mái thật sự của khách.",
        ipa: "/ˈhəʊstɪŋ ˈkɒliɡz frʌm θriː ˈkɒntənənts lɑːst ˈwiːˌkend riˈmaɪndɪd miː haʊ ənˈspəʊkən ˈetəkət ʃeɪps ˈweðə ˈvɪzɪtəz fiːl ˈdʒenjəwənli ˈkʌmftəbəl./",
      },
      {
        speaker: "David",
        text: "So true, even something simple like clarifying indoor footwear expectations beforehand avoids awkward pauses right at the doorstep.",
        vietnamese:
          "Chuẩn luôn, ngay cả việc nhắn trước quy định đi giày hay dép trong nhà thôi cũng tránh được khoảnh khắc lúng túng ngay ngưỡng cửa.",
        ipa: "/səʊ truː, ˈiːvɪn ˈsʌmθɪŋ ˈsɪmpəl laɪk ˈklerəˌfaɪɪŋ ˈɪnˌdɔː ˈfʊˌtweə ˌekspekˈteɪʃənz bɪˈfɔːˌhænd əˈvɔɪdz ˈɑːkwəd ˈpɔːzəz raɪt æt ðə ˈdɔːˌstep./",
      },
      {
        speaker: "Claire",
        text: "Confirming dietary preferences privately ahead of dinner also lets plant-based or halal guests dine effortlessly without spotlighting them.",
        vietnamese:
          "Hỏi riêng chế độ ăn uống trước bữa tối còn giúp khách ăn chay hoặc theo thực đơn riêng dùng bữa tự nhiên mà không bị chú ý quá mức.",
        ipa: "/kənˈfɜːmɪŋ ˈdaɪəˌteri ˈprefərənsɪz ˈpraɪvətli əˈhed ɒv ˈdɪnə ˈɔːlsəʊ lets plɑːnt beɪst ɔː həˈlɑːl ɡests daɪn ˈefətləsli wɪˈθaʊt ˈspɑːtˌlaɪtɪŋ ðem./",
      },
      {
        speaker: "David",
        text: "Notice how some cultures refuse a second helping politely on principle until urged warmly twice by their host.",
        vietnamese:
          "Để ý thấy có những nền văn hóa thường lịch sự từ chối gắp thêm lần hai cho tới khi chủ nhà niềm nở mời thêm đôi lần.",
        ipa: "/ˈnəʊtəs haʊ sʌm ˈkʌltʃəz rəfˈjuːz ə ˈsekənd ˈhelpɪŋ pəˈlaɪtli ɒn ˈprɪnsəpəl ənˈtɪl ɜːdʒd ˈwɔːmli twaɪs baɪ ðeə həʊst./",
      },
      {
        speaker: "Claire",
        text: "Yet over-insisting when another guest is authentically full feels equally pressuring, so tuning into subtle body cues matters tremendously.",
        vietnamese:
          "Nhưng nài ép quá đà khi người khác thật sự no rồi cũng tạo áp lực tương tự, nên quan sát nét biểu cảm tinh tế cực kỳ quan trọng.",
        ipa: "/jet ˈəʊvə ˌɪnˈsɪstɪŋ wen əˈnʌðə ɡest ɪz ˌɔːˈθentɪkli fʊl fiːlz ˈiːkwəli ˈpreʃərɪŋ, səʊ ˈtuːnɪŋ ˈɪntu ˈsʌtəl ˈbɒdi kjuːz ˈmætəz trəˈmendəsli./",
      },
      {
        speaker: "David",
        text: "Stepping back from over-choreographed hosting lets table conversation flow organically across shared stories rather than stiff formalities.",
        vietnamese:
          "Bớt cầu kỳ kịch bản hóa buổi tiệc lại giúp câu chuyện bàn ăn trôi chảy tự nhiên qua những mẩu chuyện sẻ chia thay vì hình thức gượng gạo.",
        ipa: "/ˈstepɪŋ bæk frʌm ˈəʊvə ˈkɔːriəˌɡræft ˈhəʊstɪŋ lets ˈteɪbəl ˌkɑːnvəˈseɪʃən fləʊ ɔːˈɡænɪkli əˈkrɒs ʃeəd ˈstɔːriz ˈrɑːðə ðæn stɪf fɔːˈmælətiz./",
      },
      {
        speaker: "Claire",
        text: "Preparing dishes that reheat smoothly frees you from disappearing behind the stove while everybody else exchanges travel anecdotes.",
        vietnamese:
          "Chuẩn bị những món dễ hâm nóng giúp chủ nhà không phải chôn chân trong bếp trong khi mọi người ngoài kia kể chuyện du lịch.",
        ipa: "/priˈperɪŋ ˈdɪʃəz ðæt ˌriːˈhiːt ˈsmuːðli friːz juː frʌm ˌdɪsəˈpɪrɪŋ bɪˈhaɪnd ðə stəʊv waɪl ˈevriˌbɑːdi els ɪksˈtʃeɪndʒəz ˈtrævəl ˈænəkˌdəʊts./",
      },
      {
        speaker: "David",
        text: "At its heart, thoughtful hospitality simply puts guests completely at ease while letting cultural curiosity spark natural warmth.",
        vietnamese:
          "Cốt lõi của sự hiếu khách tinh tế chỉ đơn giản là khiến khách thấy nhẹ nhàng tự nhiên và để sự tò mò văn hóa kết nối ấm áp.",
        ipa: "/æt ɪts hɑːt, ˈθɔːtfəl ˌhɑːspəˈtæləti ˈsɪmpli pʊts ɡests kəmˈpliːtli æt iːz waɪl ˈletɪŋ ˈkʌltʃərəl ˌkjʊriˈɑːsəti spɑːk ˈnætʃərəl wɔːmθ./",
      },
      {
        speaker: "Claire",
        text: "Next Saturday's autumn potluck should feel even livelier now that everyone brings a childhood dish.",
        vietnamese:
          "Tiệc góp món mùa thu thứ Bảy tới chắc chắn sẽ rôm rả hơn hẳn khi ai cũng mang một món tuổi thơ.",
        ipa: "/nekst ˈsætədiz ˈɔːtəm ˈpɑːtˌlʌk ʃʊd fiːl ˈiːvɪn ˈlaɪvliə naʊ ðæt ˈevriˌwʌn brɪŋz ə ˈtʃaɪldˌhʊd dɪʃ./",
      },
      {
        speaker: "David",
        text: "Agreed, nothing sparks faster cross-cultural friendship than swapping recipes over shared kitchen laughter.",
        vietnamese:
          "Chuẩn rồi, chẳng gì kết nối tình bạn đa văn hóa nhanh bằng việc chia sẻ công thức nấu ăn giữa tiếng cười rộn rã.",
        ipa: "/əˈɡriːd, ˈnʌθɪŋ spɑːks ˈfɑːstə krɒs ˈkʌltʃərəl ˈfrendʃɪp ðæn ˈswɑːpɪŋ ˈresəpiz ˈəʊvə ʃeəd ˈkɪtʃən ˈlæftə./",
      },
    ],
    quizzes: [
      {
        question: "Why does Claire ask guests about dietary preferences privately beforehand?",
        options: [
          "To lower grocery expenses significantly",
          "To shorten the dinner schedule by an hour",
          "To outsource the entire Friday meal cooking process to an external caterer",
          "So every guest dines comfortably without feeling spotlighted",
        ],
        correctIndex: 3,
        explanation:
          "Private confirmation lets vegetarian or halal guests eat effortlessly without feeling singled out.",
      },
      {
        question: "What doorstep friction does David say advance communication prevents?",
        options: [
          "Awkwardness around indoor footwear expectations",
          "Confusing multi-digit apartment building intercom access entry codes",
          "Missing spare guestroom blankets",
          "Street parking permit fines",
        ],
        correctIndex: 0,
        explanation:
          "Clarifying indoor footwear expectations beforehand prevents awkward pauses at the doorstep.",
      },
      {
        question: "Why does Claire prepare dishes that reheat smoothly?",
        options: [
          "She owns a compact studio kitchen with one pan",
          "It frees her to join conversations instead of cooking alone",
          "Guests arrive on staggered flights after midnight",
          "Her guests prefer cold buffet appetizers",
        ],
        correctIndex: 1,
        explanation:
          "Choosing make-ahead dishes frees the host from staying behind the stove during table conversation.",
      },
    ],
  },
];

export const DAILY_LIFE_CONVERSATIONS: ListeningLesson[] = DAILY_LIFE_SPECS.map(
  buildDailyLifeLesson
);
