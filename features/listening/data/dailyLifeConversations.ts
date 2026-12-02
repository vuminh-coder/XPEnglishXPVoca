import type {
  ListeningLesson,
  ListeningQuiz,
  TranscriptSentence,
  VocabularyItem,
} from "../utils/listeningParser";

interface DailySentenceSpec {
  speaker: string;
  text: string;
  vietnamese: string;
}

interface DailyVocabSpec {
  word: string;
  ipa: string;
  pos: string;
  vietnamese: string;
  example: string;
}

interface DailyQuizSpec {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface DailyLifeLessonSpec {
  id: string;
  title: string;
  category: string;
  level: "Easy" | "Intermediate" | "Hard";
  accent: "en-US" | "en-GB" | "en-AU";
  tags: string[];
  vocab: DailyVocabSpec[];
  sentences: DailySentenceSpec[];
  quizzes: DailyQuizSpec[];
}

function buildDailyLifeLesson(spec: DailyLifeLessonSpec): ListeningLesson {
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
    level: spec.level,
    duration,
    category: spec.category,
    accent: spec.accent,
    tags: spec.tags,
    vocabularyList,
    vocabList: vocabularyList,
    vocabulary: vocabularyList,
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
    level: "Easy",
    accent: "en-US",
    tags: ["Brunch", "Friends", "Weekend", "Daily Life"],
    vocab: [
      {
        word: "catch up",
        ipa: "/kætʃ ʌp/",
        pos: "phrasal verb",
        vietnamese: "hàn huyên, cập nhật tin tức",
        example: "Let us grab Sunday brunch and catch up properly.",
      },
      {
        word: "terrace",
        ipa: "/ˈter.əs/",
        pos: "noun",
        vietnamese: "sân thượng / hiên ngoài trời",
        example: "Sitting on the sunny terrace feels relaxing today.",
      },
      {
        word: "avocado toast",
        ipa: "/ˌæv.əˈkɑː.doʊ toʊst/",
        pos: "noun",
        vietnamese: "bánh mì nướng bơ",
        example: "Their sourdough avocado toast comes with poached eggs.",
      },
      {
        word: "packed",
        ipa: "/pækt/",
        pos: "adjective",
        vietnamese: "đông nghẹt người",
        example: "This corner bistro gets packed after eleven on Sundays.",
      },
    ],
    sentences: [
      {
        speaker: "Hannah",
        text: "Good thing we reserved a sunny terrace table before the Sunday brunch crowd arrived.",
        vietnamese:
          "May quá tụi mình đặt trước bàn ngoài hiên nắng trước khi dòng khách brunch Chủ nhật kéo tới.",
      },
      {
        speaker: "Leo",
        text: "Honestly, this neighborhood bistro gets completely packed right after eleven o'clock.",
        vietnamese:
          "Thật lòng mà nói quán bistro khu này lúc nào cũng đông nghẹt ngay sau mười một giờ.",
      },
      {
        speaker: "Hannah",
        text: "So tell me everything about your new pottery class on Thursday evenings.",
        vietnamese:
          "Kể mình nghe hết về lớp làm gốm mới vào các tối thứ Năm của cậu đi.",
      },
      {
        speaker: "Leo",
        text: "My first clay bowl came out slightly lopsided, yet shaping wet clay feels deeply therapeutic.",
        vietnamese:
          "Chiếc bát đất sét đầu tiên của mình hơi méo một chút, nhưng nặn đất sét ướt thư giãn vô cùng.",
      },
      {
        speaker: "Hannah",
        text: "Wait until you bake glazed mugs for everyone in our study group next month.",
        vietnamese:
          "Đợi đến tháng sau cậu nung cốc tráng men tặng cả nhóm học tụi mình nhé.",
      },
      {
        speaker: "Leo",
        text: "Deal! Meanwhile, are we both ordering sourdough avocado toast and iced oat lattes?",
        vietnamese:
          "Chốt luôn! Trong lúc chờ, hai đứa mình đều gọi bánh mì nướng bơ chua và cà phê sữa yến mạch đá nhé?",
      },
      {
        speaker: "Hannah",
        text: "Count me in on the sourdough, though I want freshly squeezed grapefruit juice instead.",
        vietnamese:
          "Cho mình phần bánh mì nướng bơ nha, nhưng mình uống nước ép bưởi tươi vắt thay cho cà phê.",
      },
      {
        speaker: "Leo",
        text: "Let us flag down our server now so we can relax without rushing all afternoon.",
        vietnamese:
          "Tụi mình vẫy bạn phục vụ ngay bây giờ để cả buổi chiều thư thả không phải vội vàng.",
      },
      {
        speaker: "Hannah",
        text: "Good thinking—after brunch, do you feel like browsing the secondhand bookstore around the corner?",
        vietnamese:
          "Ý hay đó—ăn xong brunch cậu có muốn ghé tiệm sách cũ ngay góc phố dạo một vòng không?",
      },
      {
        speaker: "Leo",
        text: "Count me in; picking up a weekend paperback sounds like the calmest Sunday tradition.",
        vietnamese:
          "Tất nhiên rồi; chọn một cuốn sách bìa mềm cuối tuần đúng là thói quen Chủ nhật thư thái nhất.",
      },
    ],
    quizzes: [
      {
        question: "Where are Hannah and Leo sitting at the bistro?",
        options: [
          "At the indoor kitchen counter",
          "At a sunny terrace table",
          "Near the noisy sidewalk entrance",
          "Inside a private dining room",
        ],
        correctIndex: 1,
        explanation:
          "Hannah says they reserved a sunny terrace table before the crowd arrived.",
      },
      {
        question: "What hobby did Leo recently start on Thursday evenings?",
        options: [
          "Oil painting",
          "Baking sourdough bread",
          "Pottery class",
          "Acoustic guitar",
        ],
        correctIndex: 2,
        explanation:
          "Hannah asks about Leo's new pottery class and he mentions shaping wet clay.",
      },
      {
        question: "What drink does Hannah choose for brunch?",
        options: [
          "Iced oat latte",
          "Freshly squeezed grapefruit juice",
          "Sparkling mineral water",
          "Hot chamomile tea",
        ],
        correctIndex: 1,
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
        example: "Our autumn knitwear collection sits beside the fitting rooms.",
      },
      {
        word: "exchange",
        ipa: "/ɪksˈtʃeɪndʒ/",
        pos: "verb",
        vietnamese: "đổi sang sản phẩm khác",
        example: "You may exchange unworn garments within thirty days.",
      },
      {
        word: "sleeve",
        ipa: "/sliːv/",
        pos: "noun",
        vietnamese: "tay áo",
        example: "The medium wool sleeves ran shorter than expected.",
      },
      {
        word: "store credit",
        ipa: "/stɔːr ˈkred.ɪt/",
        pos: "noun",
        vietnamese: "phiếu tích điểm / hoàn tiền mua tại cửa hàng",
        example: "Without a paper receipt, we issue instant store credit.",
      },
    ],
    sentences: [
      {
        speaker: "Customer",
        text: "Excuse me, could I exchange this navy wool jumper I purchased three days ago?",
        vietnamese:
          "Xin lỗi bạn, mình có thể đổi chiếc áo len xanh navy mua cách đây ba ngày được không?",
      },
      {
        speaker: "Clerk",
        text: "Certainly! May I check your printed receipt and make sure the swing tags remain attached?",
        vietnamese:
          "Chắc chắn rồi ạ! Cho mình xem hóa đơn giấy và kiểm tra nhãn mác vẫn còn nguyên trên áo nhé?",
      },
      {
        speaker: "Customer",
        text: "Both tags are completely intact, and the original receipt is folded inside the paper bag.",
        vietnamese:
          "Cả hai tem mác vẫn còn nguyên vẹn, còn hóa đơn gốc mình gấp gọn trong túi giấy đây ạ.",
      },
      {
        speaker: "Clerk",
        text: "Lovely, everything looks spotless. Was the medium size a bit snug across the shoulders?",
        vietnamese:
          "Tuyệt vời, áo vẫn sạch tinh tươm. Áo size M hơi ôm vai quá đúng không bạn?",
      },
      {
        speaker: "Customer",
        text: "Slightly snug in the shoulders, yes, and the sleeves feel a touch short when I reach forward.",
        vietnamese:
          "Đúng rồi, phần vai hơi chật một chút còn tay áo hơi ngắn khi mình giơ tay về phía trước.",
      },
      {
        speaker: "Clerk",
        text: "We still carry the exact same merino weave in size large on the central knitwear rack.",
        vietnamese:
          "Cửa hàng vẫn còn đúng mẫu len merino này size L ngay ở giá đồ dệt kim trung tâm đó ạ.",
      },
      {
        speaker: "Customer",
        text: "Could I also glance at the forest green cardigan hanging beside it before deciding?",
        vietnamese:
          "Mình có thể xem qua chiếc áo cardigan màu xanh rêu treo ngay cạnh trước khi chốt không?",
      },
      {
        speaker: "Clerk",
        text: "Of course, take both sizes into fitting room four and tell me which shade fits better.",
        vietnamese:
          "Dạ được chứ, bạn cứ mang cả hai chiếc vào phòng thử số bốn rồi báo mình màu nào vừa hơn nhé.",
      },
      {
        speaker: "Customer",
        text: "Thanks! The forest green medium sits comfortably on my shoulders, so I will take that one.",
        vietnamese:
          "Cảm ơn bạn! Chiếc xanh rêu size M mặc vừa vặn phần vai lắm, mình chốt lấy chiếc đó nhé.",
      },
      {
        speaker: "Clerk",
        text: "Wonderful choice—since the prices match, I will print your updated exchange slip in ten seconds.",
        vietnamese:
          "Lựa chọn chuẩn quá ạ—vì hai mẫu đồng giá nên mình in phiếu đổi hàng mới cho bạn trong mười giây nhé.",
      },
    ],
    quizzes: [
      {
        question: "Why does the customer want to exchange the navy jumper?",
        options: [
          "A button fell off",
          "The fabric faded after washing",
          "The shoulders are snug and the sleeves are slightly short",
          "The zipper broke on the first day",
        ],
        correctIndex: 2,
        explanation:
          "The customer explains the shoulders are slightly snug and the sleeves feel short.",
      },
      {
        question: "Which alternative color catches the customer's eye?",
        options: [
          "Charcoal grey",
          "Forest green cardigan",
          "Burgundy turtleneck",
          "Cream cable-knit vest",
        ],
        correctIndex: 1,
        explanation:
          "The customer asks to look at the forest green cardigan hanging nearby.",
      },
      {
        question: "Which fitting room does the store clerk suggest?",
        options: [
          "Fitting room two",
          "Fitting room four",
          "Fitting room one",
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
        pos: "adjective",
        vietnamese: "không gây buồn ngủ",
        example: "Choose the non-drowsy daytime formula before driving.",
      },
      {
        word: "congestion",
        ipa: "/kənˈdʒes.tʃən/",
        pos: "noun",
        vietnamese: "tình trạng nghẹt mũi",
        example: "Warm steam eases nasal congestion at bedtime.",
      },
      {
        word: "lozenge",
        ipa: "/ˈlɑː.zɪndʒ/",
        pos: "noun",
        vietnamese: "viên ngậm ho / đau họng",
        example: "Keep honey-lemon lozenges handy during dry winters.",
      },
      {
        word: "dosage",
        ipa: "/ˈdoʊ.sɪdʒ/",
        pos: "noun",
        vietnamese: "liều lượng dùng thuốc",
        example: "Always follow the printed dosage instructions on the box.",
      },
    ],
    sentences: [
      {
        speaker: "Customer",
        text: "Hi there, could you recommend something gentle for a scratchy throat and stubborn nasal congestion?",
        vietnamese:
          "Chào dược sĩ, chị gợi ý giúp em thuốc nhẹ cho tình trạng rát họng và nghẹt mũi dai dẳng được không ạ?",
      },
      {
        speaker: "Pharmacist",
        text: "Have you noticed any fever or body aches since your cold symptoms started yesterday morning?",
        vietnamese:
          "Bạn có bị sốt hay nhức mỏi người kể từ khi triệu chứng cảm xuất hiện sáng hôm qua không?",
      },
      {
        speaker: "Customer",
        text: "No fever at all, just annoying sneezing and a dry cough whenever I talk on calls.",
        vietnamese:
          "Em không sốt chút nào, chỉ hay hắt hơi khó chịu và ho khan mỗi lúc nói chuyện điện thoại.",
      },
      {
        speaker: "Pharmacist",
        text: "In that case, this non-drowsy daytime relief tablet clears sinuses without slowing down your afternoon work.",
        vietnamese:
          "Nếu vậy, viên uống ban ngày không gây buồn ngủ này giúp thông mũi mà không làm uể oải lúc làm việc.",
      },
      {
        speaker: "Customer",
        text: "Sounds ideal since I still have two client presentations scheduled later today.",
        vietnamese:
          "Nghe hợp lý quá vì chiều nay em vẫn còn hai buổi thuyết trình với khách hàng.",
      },
      {
        speaker: "Pharmacist",
        text: "Pair the tablets with these herbal honey lozenges and stay hydrated with warm water throughout the day.",
        vietnamese:
          "Bạn dùng kèm viên ngậm mật ong thảo mộc này và nhớ uống đủ nước ấm suốt cả ngày nhé.",
      },
      {
        speaker: "Customer",
        text: "Should I take one tablet every six hours strictly after finishing a light meal?",
        vietnamese:
          "Em nên uống một viên sau mỗi sáu tiếng và dùng sau khi ăn nhẹ đúng không ạ?",
      },
      {
        speaker: "Pharmacist",
        text: "Yes, take one after meals, and avoid exceeding four tablets within any twenty-four-hour period.",
        vietnamese:
          "Đúng rồi, uống một viên sau bữa ăn và không dùng quá bốn viên trong vòng hai mươi bốn giờ nhé.",
      },
      {
        speaker: "Customer",
        text: "Thanks for clarifying the dosage clearly; could you ring up both the tablets and lozenges now?",
        vietnamese:
          "Cảm ơn chị đã dặn kỹ liều lượng; chị tính tiền giúp em cả hộp thuốc lẫn viên ngậm nhé?",
      },
      {
        speaker: "Pharmacist",
        text: "Of course—your receipt is inside the paper bag, and feel better before tomorrow morning!",
        vietnamese:
          "Được ngay ạ—hóa đơn chị bỏ trong túi giấy rồi nha, chúc em sớm khỏe trước sáng mai!",
      },
    ],
    quizzes: [
      {
        question: "Why does the customer need non-drowsy medicine?",
        options: [
          "They are heading to a gym competition",
          "They have two client presentations later today",
          "They plan to drive across state overnight",
          "They dislike herbal tea flavors",
        ],
        correctIndex: 1,
        explanation:
          "The customer says they have two client presentations scheduled later today.",
      },
      {
        question: "What daily limit does the pharmacist give for the tablets?",
        options: [
          "Maximum two tablets per day",
          "Maximum three tablets per day",
          "Do not exceed four tablets in twenty-four hours",
          "Take every two hours until bedtime",
        ],
        correctIndex: 2,
        explanation:
          "The pharmacist instructs not exceeding four tablets in any twenty-four-hour period.",
      },
      {
        question: "What companion item helps soothe the scratchy throat?",
        options: [
          "Saline eye drops",
          "Herbal honey lozenges",
          "Cold compress patches",
          "Vitamin D gummies",
        ],
        correctIndex: 1,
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
        pos: "verb phrase",
        vietnamese: "chia đều hóa đơn",
        example: "We split the grocery bill evenly on a shared spreadsheet.",
      },
      {
        word: "pantry staples",
        ipa: "/ˈpæn.tri ˈsteɪ.pəlz/",
        pos: "noun phrase",
        vietnamese: "đồ khô thiết yếu trong bếp",
        example: "Olive oil, rice, and dish soap count as pantry staples.",
      },
      {
        word: "rotate",
        ipa: "/ˈroʊ.teɪt/",
        pos: "verb",
        vietnamese: "luân phiên thay ca",
        example: "Let us rotate kitchen deep-cleaning every Sunday evening.",
      },
      {
        word: "leftovers",
        ipa: "/ˈleftˌoʊ.vɚz/",
        pos: "noun",
        vietnamese: "thức ăn còn dư trong tủ lạnh",
        example: "Labeling leftovers prevents mysterious containers from piling up.",
      },
    ],
    sentences: [
      {
        speaker: "Maya",
        text: "Now that our third housemate moved in last Friday, should we organize a fair weekly chore rotation?",
        vietnamese:
          "Giờ bạn cùng phòng thứ ba đã dọn vào từ thứ Sáu tuần trước, tụi mình chia lịch xoay vòng việc nhà công bằng nhé?",
      },
      {
        speaker: "Sam",
        text: "Definitely, because leaving soaked frying pans in the sink for two days turns the kitchen chaotic fast.",
        vietnamese:
          "Quá hợp lý luôn, chứ để chảo ngâm trong bồn rửa hai ngày là gian bếp bừa bộn ngay lập tức.",
      },
      {
        speaker: "Maya",
        text: "How about alternating vacuuming, bathroom scrubbing, and taking out sorted recycling every Sunday afternoon?",
        vietnamese:
          "Thế tụi mình đổi phiên hút bụi, dọn phòng tắm và đổ rác tái chế vào mỗi chiều Chủ nhật nhé?",
      },
      {
        speaker: "Sam",
        text: "Let us also agree on keeping pantry staples like olive oil, jasmine rice, and paper towels communal.",
        vietnamese:
          "Tụi mình thống nhất luôn các món đồ bếp thiết yếu như dầu ô liu, gạo thơm và khăn giấy là đồ dùng chung nhé.",
      },
      {
        speaker: "Maya",
        text: "Great call—we can snap photos of supermarket receipts into our group chat and split the cost monthly.",
        vietnamese:
          "Ý hay đó—tụi mình chụp ảnh hóa đơn siêu thị gửi vào nhóm chat rồi cuối tháng chia tiền một lần.",
      },
      {
        speaker: "Sam",
        text: "What should we do about personal fridge shelves versus shared lunch leftovers on busy weekdays?",
        vietnamese:
          "Còn ngăn tủ lạnh riêng và phần đồ ăn trưa nấu dư dùng chung trong tuần bận rộn thì sao nhỉ?",
      },
      {
        speaker: "Maya",
        text: "Each person keeps one dedicated shelf for snacks, while labeled green containers signal food anyone may finish.",
        vietnamese:
          "Mỗi người giữ một kệ riêng để đồ ăn vặt, còn hộp xanh có dán nhãn nghĩa là ai ăn nốt cũng được.",
      },
      {
        speaker: "Sam",
        text: "Sticking that quick color rule on the fridge door will spare us awkward misunderstandings down the line.",
        vietnamese:
          "Dán quy ước màu đơn giản đó lên cửa tủ lạnh sẽ giúp tụi mình tránh hẳn hiểu lầm khó xử về sau.",
      },
      {
        speaker: "Maya",
        text: "Awesome, I will print the Sunday schedule magnet tonight so our new roommate feels welcome right away.",
        vietnamese:
          "Tuyệt vời, tối nay mình in bảng nam châm lịch Chủ nhật gắn lên để bạn mới thấy thoải mái hòa nhập ngay.",
      },
      {
        speaker: "Sam",
        text: "And let us cook a warm stir-fry together this Friday night to celebrate a smooth household setup.",
        vietnamese:
          "Và tối thứ Sáu này tụi mình cùng nấu bữa đồ xào ấm cúng mừng cả nhà sắp xếp gọn gàng nhé.",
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
          "By excluding paper towels from shared supplies",
        ],
        correctIndex: 2,
        explanation:
          "Maya suggests snapping photos of supermarket receipts into the group chat and splitting monthly.",
      },
      {
        question: "What do labeled green containers in the refrigerator indicate?",
        options: [
          "Expired ingredients ready for compost",
          "Food reserved strictly for guests",
          "Food anyone in the apartment is welcome to finish",
          "Raw meat kept frozen until Sunday",
        ],
        correctIndex: 2,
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
        word: "off-peak",
        ipa: "/ˌɒfˈpiːk/",
        pos: "adjective",
        vietnamese: "giờ thấp điểm / vắng khách",
        example: "Off-peak gym memberships cost twenty percent less.",
      },
      {
        word: "induction",
        ipa: "/ɪnˈdʌk.ʃən/",
        pos: "noun",
        vietnamese: "buổi hướng dẫn làm quen thiết bị",
        example: "Every new member books a brief trainer induction first.",
      },
      {
        word: "cancel anytime",
        ipa: "/ˈkæn.səl ˈen.i.taɪm/",
        pos: "phrase",
        vietnamese: "hủy gia hạn bất cứ lúc nào",
        example: "Rolling monthly passes allow you to cancel anytime.",
      },
      {
        word: "complimentary",
        ipa: "/ˌkɒm.plɪˈmen.tər.i/",
        pos: "adjective",
        vietnamese: "miễn phí kèm theo",
        example: "Locker towels and chilled lemon water are complimentary.",
      },
    ],
    sentences: [
      {
        speaker: "Receptionist",
        text: "Welcome to Harbour Fitness! Are you interested in weights training, group studio classes, or a combination?",
        vietnamese:
          "Chào mừng bạn đến Harbour Fitness! Bạn muốn tập tạ, lớp học theo nhóm hay kết hợp cả hai ạ?",
      },
      {
        speaker: "Visitor",
        text: "Mostly evening strength machines plus two relaxing mobility yoga sessions on weekends if schedules align.",
        vietnamese:
          "Chủ yếu mình tập máy sức bền buổi tối kèm hai buổi yoga giãn cơ thư giãn cuối tuần nếu khớp lịch.",
      },
      {
        speaker: "Receptionist",
        text: "Our all-access rolling pass covers every barbell zone, spin studio, and Saturday morning vinyasa class.",
        vietnamese:
          "Gói toàn khu theo tháng của bên mình bao gồm khu tạ đòn, phòng đạp xe và cả lớp yoga sáng thứ Bảy.",
      },
      {
        speaker: "Visitor",
        text: "Does the monthly pass lock members into a full-year contract with hefty cancellation penalties?",
        vietnamese:
          "Gói tháng này có ràng buộc hợp đồng cả năm kèm phí phạt hủy hợp đồng cao không bạn?",
      },
      {
        speaker: "Receptionist",
        text: "Not at all—you only give fourteen days' digital notice before your next billing date with zero penalty fees.",
        vietnamese:
          "Không hề đâu ạ—bạn chỉ cần báo hủy online trước ngày gia hạn 14 ngày là được, không tốn phí phạt.",
      },
      {
        speaker: "Visitor",
        text: "That flexibility helps when work trips pull me out of town for a couple of weeks.",
        vietnamese:
          "Sự linh hoạt như vậy rất tiện mỗi lúc mình phải đi công tác xa vài tuần.",
      },
      {
        speaker: "Receptionist",
        text: "We also include a complimentary forty-minute coach induction so you feel confident adjusting every cable machine.",
        vietnamese:
          "Bên mình còn tặng kèm một buổi hướng dẫn 40 phút cùng HLV để bạn tự tin chỉnh mọi máy kéo cáp.",
      },
      {
        speaker: "Visitor",
        text: "Book me for the Wednesday induction at seven, and I will tap my debit card right away.",
        vietnamese:
          "Đặt giúp mình buổi hướng dẫn lúc bảy giờ tối thứ Tư nhé, mình chạm thẻ thanh toán ngay đây.",
      },
      {
        speaker: "Receptionist",
        text: "Your membership keyfob is activated—just scan it at the turnstile and bring clean indoor trainers.",
        vietnamese:
          "Thẻ từ hội viên của bạn đã kích hoạt xong—tới cửa bạn quét mã rồi nhớ mang giày tập sạch trong nhà nhé.",
      },
      {
        speaker: "Visitor",
        text: "Got it! Looking forward to meeting Coach Dan and starting a steady midweek routine.",
        vietnamese:
          "Mình rõ rồi! Rất mong gặp HLV Dan để bắt đầu thói quen tập đều giữa tuần.",
      },
    ],
    quizzes: [
      {
        question: "What workout routine does the visitor prefer?",
        options: [
          "Early morning lap swimming only",
          "Evening strength machines plus weekend mobility yoga",
          "Competitive boxing five nights a week",
          "Afternoon outdoor bootcamps",
        ],
        correctIndex: 1,
        explanation:
          "The visitor prefers evening strength machines and two weekend mobility yoga sessions.",
      },
      {
        question: "How much notice is needed to cancel the rolling monthly membership?",
        options: [
          "Three months' written letter",
          "Sixty days in person",
          "Fourteen days' digital notice before billing",
          "No cancellation allowed within the first year",
        ],
        correctIndex: 2,
        explanation:
          "The receptionist states members give fourteen days' digital notice with zero penalty fees.",
      },
      {
        question: "What complimentary bonus comes with signing up?",
        options: [
          "A free heart-rate smartwatch",
          "A forty-minute coach induction",
          "Two weeks of protein shakes",
          "Valet underground parking",
        ],
        correctIndex: 1,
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
        pos: "noun phrase",
        vietnamese: "dị ứng đậu phộng",
        example: "Always alert kitchen staff about any severe peanut allergy.",
      },
      {
        word: "cross-contact",
        ipa: "/ˌkrɒsˈkɒn.tækt/",
        pos: "noun",
        vietnamese: "lây nhiễm chéo nguyên liệu",
        example: "Dedicated woks prevent allergen cross-contact during busy dinners.",
      },
      {
        word: "pick up",
        ipa: "/pɪk ʌp/",
        pos: "phrasal verb",
        vietnamese: "đến lấy đồ trực tiếp",
        example: "Walking over to pick up hot takeaway saves waiting.",
      },
      {
        word: "mild",
        ipa: "/maɪld/",
        pos: "adjective",
        vietnamese: "ít cay, vị dịu nhẹ",
        example: "Please make the green curry mild with extra basil.",
      },
    ],
    sentences: [
      {
        speaker: "Staff",
        text: "Good evening, Lotus Noodle Kitchen speaking. Would you like home delivery or counter collection tonight?",
        vietnamese:
          "Xin chào, quán mì Lotus đây ạ. Tối nay quý khách đặt giao tận nhà hay ghé quầy lấy đồ ạ?",
      },
      {
        speaker: "Caller",
        text: "Counter collection, please, because I live just around the corner and want everything piping hot.",
        vietnamese:
          "Cho mình ghé quầy lấy nha, vì nhà mình ngay góc phố và muốn đồ ăn còn nóng hổi.",
      },
      {
        speaker: "Staff",
        text: "Wonderful—our chefs can have your order bagged and sealed in roughly twenty minutes.",
        vietnamese:
          "Tuyệt vời—đầu bếp bên mình sẽ đóng gói niêm phong xong trong khoảng hai mươi phút nữa.",
      },
      {
        speaker: "Caller",
        text: "Before I list the dishes, one family member has a severe peanut and sesame allergy.",
        vietnamese:
          "Trước khi mình đọc món, nhà mình có một người bị dị ứng rất nặng với đậu phộng và mè.",
      },
      {
        speaker: "Staff",
        text: "Thank you for flagging that early—our cooks sanitize a separate wok to guarantee zero allergen cross-contact.",
        vietnamese:
          "Cảm ơn bạn đã báo trước—bếp bên mình sẽ vệ sinh kỹ và dùng chảo riêng hoàn toàn để đảm bảo không lẫn chất gây dị ứng.",
      },
      {
        speaker: "Caller",
        text: "That reassures me so much! Let us order crispy lemongrass tofu and mild garlic stir-fried noodles.",
        vietnamese:
          "Nghe vậy mình yên tâm hẳn! Cho mình một phần đậu hũ sả giòn và mì xào tỏi vị nhẹ nhé.",
      },
      {
        speaker: "Staff",
        text: "Got both dishes noted cleanly with bright red allergy labels stapled across your ticket.",
        vietnamese:
          "Mình đã ghi rõ cả hai món kèm tem đỏ lưu ý dị ứng dập ghim ngay trên phiếu bếp rồi ạ.",
      },
      {
        speaker: "Caller",
        text: "Brilliant, I will stroll down at six forty-five and settle the total with contactless payment.",
        vietnamese:
          "Tuyệt quá, sáu giờ bốn lăm mình sẽ đi bộ xuống lấy và thanh toán chạm không tiếp xúc luôn.",
      },
      {
        speaker: "Staff",
        text: "We appreciate your patience during dinner rush—look for order forty-two at the pickup window.",
        vietnamese:
          "Cảm ơn bạn đã chờ chút vào giờ cao điểm tối—bạn ghé quầy nhận đồ đọc mã đơn số bốn hai nhé.",
      },
      {
        speaker: "Caller",
        text: "Thank you so much for taking our allergy note seriously; see your team in twenty minutes!",
        vietnamese:
          "Cảm ơn quán rất nhiều vì đã lưu ý kỹ chuyện dị ứng; hai mươi phút nữa mình ghé lấy nha!",
      },
    ],
    quizzes: [
      {
        question: "Why does the caller choose counter collection over delivery?",
        options: [
          "Delivery drivers are unavailable during rain",
          "They live right around the corner and want piping hot food",
          "Takeout counters offer a fifty percent discount",
          "Their apartment buzzer is broken",
        ],
        correctIndex: 1,
        explanation:
          "The caller lives around the corner and prefers piping hot dishes picked up directly.",
      },
      {
        question: "Which allergens must the kitchen strictly avoid?",
        options: [
          "Shellfish and dairy",
          "Gluten and soy sauce",
          "Peanuts and sesame",
          "Chili peppers and cilantro",
        ],
        correctIndex: 2,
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
        pos: "noun phrase",
        vietnamese: "tiền đặt cọc thuê nhà",
        example: "Refundable security deposits usually equal one month's rent.",
      },
      {
        word: "utilities",
        ipa: "/juːˈtɪl.ə.tiz/",
        pos: "noun",
        vietnamese: "phí điện, nước, sưởi và internet",
        example: "Ask whether water and heating utilities are included.",
      },
      {
        word: "natural light",
        ipa: "/ˈnætʃ.ər.əl laɪt/",
        pos: "noun phrase",
        vietnamese: "ánh sáng tự nhiên",
        example: "South-facing windows bring warm natural light until sunset.",
      },
      {
        word: "sublet",
        ipa: "/ˈsʌb.let/",
        pos: "verb",
        vietnamese: "cho thuê lại căn hộ",
        example: "Most standard leases prohibit subletting without written consent.",
      },
    ],
    sentences: [
      {
        speaker: "Agent",
        text: "Step right inside unit 4B—the south-facing living room draws generous natural light all afternoon.",
        vietnamese:
          "Mời bạn vào xem căn 4B nhé—phòng khách hướng nam đón nắng tự nhiên rất thoáng suốt buổi chiều.",
      },
      {
        speaker: "Renter",
        text: "I love the quiet courtyard view, especially since I work remotely from home three mornings weekly.",
        vietnamese:
          "Mình rất thích tầm nhìn sân trong yên tĩnh, đặc biệt vì tuần nào mình cũng làm việc tại nhà ba buổi sáng.",
      },
      {
        speaker: "Agent",
        text: "Building maintenance keeps hallways spotless, and fiber internet cabling is already wired behind the desk wall.",
        vietnamese:
          "Ban quản lý giữ hành lang sạch sẽ lắm, còn cáp mạng quang đã đi âm sẵn sau bức tường bàn làm việc.",
      },
      {
        speaker: "Renter",
        text: "Does the monthly rent include municipal water, radiator heating, and basement bicycle storage?",
        vietnamese:
          "Tiền thuê hàng tháng đã bao gồm nước sinh hoạt, hệ thống sưởi và chỗ gửi xe đạp dưới hầm chưa ạ?",
      },
      {
        speaker: "Agent",
        text: "Water, trash pickup, and bike storage are bundled in, while tenants meter electricity and internet directly.",
        vietnamese:
          "Nước, thu gom rác và chỗ để xe đạp đều nằm trong gói rồi, còn điện và mạng người thuê thanh toán riêng theo công tơ.",
      },
      {
        speaker: "Renter",
        text: "And what security deposit plus advance notice applies if a tenant renews after twelve months?",
        vietnamese:
          "Thế tiền cọc ban đầu và thời hạn báo gia hạn sau mười hai tháng được tính thế nào ạ?",
      },
      {
        speaker: "Agent",
        text: "We hold one refundable month as security deposit and request sixty days' written notice before lease renewal.",
        vietnamese:
          "Chủ nhà giữ một tháng tiền cọc hoàn lại khi trả phòng và cần báo trước 60 ngày trước khi gia hạn hợp đồng.",
      },
      {
        speaker: "Renter",
        text: "Everything aligns with my budget, so please email the draft lease agreement for me to review tonight.",
        vietnamese:
          "Mọi điều khoản đều vừa ngân sách của mình, bạn gửi email bản hợp đồng mẫu để tối nay mình đọc kỹ nhé.",
      },
      {
        speaker: "Agent",
        text: "Will do! If you confirm before noon tomorrow, we can hand over the spare keys on Monday morning.",
        vietnamese:
          "Mình gửi liền ngay đây! Nếu bạn chốt trước trưa mai thì sáng thứ Hai mình bàn giao chìa khóa luôn.",
      },
      {
        speaker: "Renter",
        text: "That timing suits my moving van nicely—thank you for walking me through every utility detail.",
        vietnamese:
          "Khung giờ đó khớp lịch xe chuyển đồ của mình quá—cảm ơn bạn đã giải thích cặn kẽ từng khoản phí.",
      },
    ],
    quizzes: [
      {
        question: "Why does the quiet courtyard view matter to the renter?",
        options: [
          "They host large weekend rooftop parties",
          "They work remotely from home three mornings a week",
          "They commute by car before sunrise",
          "They practice opera singing at noon",
        ],
        correctIndex: 1,
        explanation:
          "The renter appreciates the quiet courtyard because they work remotely three mornings weekly.",
      },
      {
        question: "Which bills does the tenant pay separately according to usage?",
        options: [
          "Municipal water and trash pickup",
          "Bicycle storage and hallway cleaning",
          "Electricity and internet",
          "Radiator heating and maintenance",
        ],
        correctIndex: 2,
        explanation:
          "Tenants meter and pay for electricity and internet directly while water, trash, and bike storage are included.",
      },
      {
        question: "How much is the refundable security deposit?",
        options: [
          "Half a month's rent",
          "One month's rent",
          "Three months' rent",
          "No deposit required",
        ],
        correctIndex: 1,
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
        example: "A blinking red light on the router signals lost fiber sync.",
      },
      {
        word: "power cycle",
        ipa: "/ˈpaʊ.ər ˈsaɪ.kəl/",
        pos: "verb phrase",
        vietnamese: "ngắt nguồn chờ khởi động lại",
        example: "Power cycle the modem for thirty full seconds first.",
      },
      {
        word: "engineer",
        ipa: "/ˌen.dʒɪˈnɪər/",
        pos: "noun",
        vietnamese: "kỹ thuật viên lắp đặt & sửa chữa",
        example: "A field engineer will inspect the street junction box tomorrow.",
      },
      {
        word: "bill credit",
        ipa: "/bɪl ˈkred.ɪt/",
        pos: "noun phrase",
        vietnamese: "khấu trừ bù cước tháng",
        example: "Extended outages qualify automatically for a monthly bill credit.",
      },
    ],
    sentences: [
      {
        speaker: "Customer",
        text: "Hello, my home broadband suddenly dropped out twenty minutes ago and the router light started blinking red.",
        vietnamese:
          "Chào bạn, mạng internet tại nhà mình tự dưng rớt cách đây hai mươi phút rồi đèn router chuyển sang nhấp nháy đỏ.",
      },
      {
        speaker: "Support",
        text: "Let me inspect your line telemetry right now—did a severe afternoon thunderstorm pass near your postcode?",
        vietnamese:
          "Để mình kiểm tra tín hiệu đường truyền ngay nhé—chiều nay khu vực mã bưu chính của bạn có vừa dông bão lớn không?",
      },
      {
        speaker: "Customer",
        text: "Heavy rain poured briefly around four, though every electrical appliance indoors kept running normally.",
        vietnamese:
          "Lúc bốn giờ có mưa to thoáng qua, nhưng mọi thiết bị điện trong nhà vẫn chạy bình thường cả.",
      },
      {
        speaker: "Support",
        text: "I see signal packet loss at the street junction cabinet affecting roughly twelve apartments along your lane.",
        vietnamese:
          "Mình thấy suy hao tín hiệu ngay tủ kỹ thuật ngoài phố, đang ảnh hưởng khoảng mười hai căn hộ dọc tuyến đường nhà bạn.",
      },
      {
        speaker: "Customer",
        text: "Should I still power cycle my white router wall unit, or wait for your outdoor repair crew?",
        vietnamese:
          "Mình có cần rút nguồn khởi động lại cục router trắng trên tường hay cứ đợi đội kỹ thuật ngoài trời xử lý?",
      },
      {
        speaker: "Support",
        text: "Keep the unit plugged in so remote diagnostics update instantly once our technician replaces the moisture-damaged splitter.",
        vietnamese:
          "Bạn cứ cắm điện giữ nguyên nhé để hệ thống chẩn đoán từ xa cập nhật ngay khi kỹ thuật viên thay bộ chia ẩm.",
      },
      {
        speaker: "Customer",
        text: "How long before the neighborhood cabinet repair finishes, and will tomorrow's morning call stay uninterrupted?",
        vietnamese:
          "Sửa tủ kỹ thuật khu phố mất bao lâu nữa và cuộc họp sáng mai của mình có bị gián đoạn không bạn?",
      },
      {
        speaker: "Support",
        text: "Our crew restores connections before nine tonight, plus we applied an automatic ten-pound credit to next month's invoice.",
        vietnamese:
          "Đội sửa sẽ khôi phục trước chín giờ tối nay, kèm bên mình đã tự động khấu trừ mười bảng vào hóa đơn tháng sau rồi nhé.",
      },
      {
        speaker: "Customer",
        text: "That saves me from tethering my work laptop over mobile data all weekend—much appreciated!",
        vietnamese:
          "Thế thì đỡ cho mình khỏi phải phát 4G cho laptop cả cuối tuần rồi—cảm ơn bạn nhiều lắm!",
      },
      {
        speaker: "Support",
        text: "Happy to help! You will also receive an automated SMS alert the moment your fiber signal stabilizes.",
        vietnamese:
          "Rất vui được hỗ trợ bạn! Hệ thống cũng sẽ nhắn SMS tự động ngay khoảnh khắc mạng cáp quang ổn định lại.",
      },
    ],
    quizzes: [
      {
        question: "Where did the support agent locate the source of the outage?",
        options: [
          "Inside the customer's unplugged laptop",
          "At the street junction cabinet serving twelve apartments",
          "Due to an overdue monthly subscription invoice",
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
          "So remote diagnostics update once the splitter is replaced",
          "Because unplugging voids the router warranty",
          "To boost mobile cellular reception",
        ],
        correctIndex: 1,
        explanation:
          "Keeping the unit plugged in lets remote diagnostics update as soon as the technician replaces the splitter.",
      },
      {
        question: "What goodwill compensation does the provider apply?",
        options: [
          "A complimentary router upgrade",
          "An automatic ten-pound invoice credit",
          "Three months of free streaming TV",
          "A portable 5G hotspot delivered by courier",
        ],
        correctIndex: 1,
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
        pos: "noun phrase",
        vietnamese: "mua sắm bốc đồng không kế hoạch",
        example: "A forty-eight-hour cooling rule curbs late-night impulse buying.",
      },
      {
        word: "attentional clutter",
        ipa: "/əˈten.ʃən.əl ˈklʌt.ɚ/",
        pos: "noun phrase",
        vietnamese: "sự phân tán tâm trí do quá tải thông tin",
        example: "Unnecessary push notifications create constant attentional clutter.",
      },
      {
        word: "intentional",
        ipa: "/ɪnˈten.ʃən.əl/",
        pos: "adjective",
        vietnamese: "có chủ đích, chánh niệm",
        example: "Intentional hobbies replace passive scrolling every evening.",
      },
      {
        word: "curated",
        ipa: "/ˈkjʊr.eɪ.tɪd/",
        pos: "adjective",
        vietnamese: "được chọn lọc kỹ lưỡng",
        example: "She prefers a small curated wardrobe of durable pieces.",
      },
    ],
    sentences: [
      {
        speaker: "Elena",
        text: "After six months of decluttering both closets and smartphone apps, minimalism feels less about owning tiny quantities and more about mental clarity.",
        vietnamese:
          "Sau sáu tháng dọn gọn cả tủ đồ lẫn ứng dụng điện thoại, mình nhận ra lối sống tối giản không phải sở hữu thật ít đồ mà là sự thông thoáng đầu óc.",
      },
      {
        speaker: "Marcus",
        text: "Notice how algorithmic shopping feeds exploit boredom at midnight, nudging impulse purchases before morning rationality even wakes up.",
        vietnamese:
          "Để ý thấy mấy luồng mua sắm theo thuật toán rất biết khai thác lúc buồn chán nửa đêm, kích thích mua bốc đồng trước khi lý trí kịp thức dậy.",
      },
      {
        speaker: "Elena",
        text: "Introducing a strict forty-eight-hour pause before buying anything nonessential sliced my monthly discretionary spending nearly in half.",
        vietnamese:
          "Áp dụng quy tắc chờ nghiêm ngặt bốn mươi tám tiếng trước khi mua món không thiết yếu giúp mình giảm gần một nửa chi tiêu tự do hàng tháng.",
      },
      {
        speaker: "Marcus",
        text: "Even trickier than physical clutter is attentional clutter—constant badge notifications fragment deep reading into restless two-minute fragments.",
        vietnamese:
          "Khó gỡ hơn cả đồ đạc lộn xộn là sự xao nhãng chú ý—thông báo đỏ liên tục xé vụn việc đọc sâu thành những mẩu tập trung ngắn ngủi hai phút.",
      },
      {
        speaker: "Elena",
        text: "Leaving my phone charging in the hallway overnight cured my morning habit of scrolling anxiety-inducing headlines in bed.",
        vietnamese:
          "Để điện thoại sạc ngoài hành lang qua đêm đã trị dứt thói quen sáng mới mở mắt đã lướt tin gây lo âu ngay trên giường.",
      },
      {
        speaker: "Marcus",
        text: "Meanwhile, minimalism still honors joy—spending thoughtfully on a reliable espresso grinder or timeless hiking boots beats accumulating disposable clutter.",
        vietnamese:
          "Trong khi đó, tối giản vẫn tôn trọng niềm vui sống—đầu tư xứng đáng cho chiếc máy xay cà phê bền hay đôi giày leo núi tốt hơn hẳn tích trữ đồ rẻ mau hỏng.",
      },
      {
        speaker: "Elena",
        text: "Exactly, curating fewer durable possessions and deliberate offline evenings restores bandwidth for unhurried conversations with real friends.",
        vietnamese:
          "Chính xác, chọn lọc ít món bền lâu hơn và dành những buổi tối rời màn hình trả lại khoảng lặng cho những cuộc trò chuyện thảnh thơi với bạn bè.",
      },
      {
        speaker: "Marcus",
        text: "Perhaps true digital detox is simply reclaiming agency over where our finite curiosity goes each waking hour.",
        vietnamese:
          "Có lẽ cai nghiện số thực chất chỉ là giành lại quyền chủ động quyết định sự tò mò hữu hạn của ta hướng về đâu mỗi giờ tỉnh thức.",
      },
      {
        speaker: "Elena",
        text: "Starting a shared Sunday walk without smartphones in our pockets could test that principle gently.",
        vietnamese:
          "Cuối tuần tụi mình thử đi dạo Chủ nhật mà không đút điện thoại trong túi xem sao.",
      },
      {
        speaker: "Marcus",
        text: "I love that challenge—ninety offline minutes over morning coffee sounds surprisingly liberating right now.",
        vietnamese:
          "Mình khoái thử thách đó nha—chín mươi phút rời màn hình bên ly cà phê sáng nghe thật nhẹ đầu.",
      },
    ],
    quizzes: [
      {
        question: "How did Elena significantly reduce her nonessential monthly spending?",
        options: [
          "By canceling all bank debit cards",
          "By imposing a forty-eight-hour cooling pause before buying",
          "By deleting every email newsletter automatically",
          "By shopping strictly during annual clearance weeks",
        ],
        correctIndex: 1,
        explanation:
          "Elena explains that adding a forty-eight-hour pause sliced her discretionary spending nearly in half.",
      },
      {
        question: "What changed when Elena charged her phone in the hallway overnight?",
        options: [
          "Her battery lifespan doubled in two weeks",
          "She missed early morning delivery couriers",
          "She broke the habit of reading stressful news in bed",
          "She woke up thirty minutes later every weekday",
        ],
        correctIndex: 2,
        explanation:
          "Charging the phone in the hallway cured her morning habit of scrolling headlines in bed.",
      },
      {
        question: "What does Marcus suggest about minimalist spending?",
        options: [
          "Never purchase hobby equipment at all",
          "Replace durable boots every six months",
          "Invest thoughtfully in a few lasting items rather than disposable clutter",
          "Avoid coffee equipment to save kitchen counter space",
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
        example: "Warm hospitality makes international visitors feel genuinely welcome.",
      },
      {
        word: "subtle cue",
        ipa: "/ˈsʌt.əl kjuː/",
        pos: "noun phrase",
        vietnamese: "tín hiệu giao tiếp tinh tế",
        example: "Noticing subtle cues avoids putting shy guests on the spot.",
      },
      {
        word: "dietary preference",
        ipa: "/ˈdaɪ.ə.tər.i ˈpref.ər.əns/",
        pos: "noun phrase",
        vietnamese: "khẩu vị / chế độ kiêng ăn",
        example: "Confirm dietary preferences discreetly a few days ahead.",
      },
      {
        word: "put someone at ease",
        ipa: "/pʊt ˈsʌm.wʌn æt iːz/",
        pos: "idiom",
        vietnamese: "giúp ai đó cảm thấy thoải mái tự nhiên",
        example: "An unhurried welcome puts nervous guests immediately at ease.",
      },
    ],
    sentences: [
      {
        speaker: "Claire",
        text: "Hosting colleagues from three continents last weekend reminded me how unspoken etiquette shapes whether visitors feel genuinely comfortable.",
        vietnamese:
          "Đón tiếp đồng nghiệp từ ba châu lục cuối tuần qua nhắc mình nhớ phép lịch sự tinh tế ảnh hưởng lớn thế nào đến sự thoải mái thật sự của khách.",
      },
      {
        speaker: "David",
        text: "So true—even something simple like clarifying indoor footwear expectations beforehand avoids awkward pauses right at the doorstep.",
        vietnamese:
          "Chuẩn luôn—ngay cả việc nhắn trước quy định đi giày hay dép trong nhà thôi cũng tránh được khoảnh khắc lúng túng ngay ngưỡng cửa.",
      },
      {
        speaker: "Claire",
        text: "Confirming dietary preferences privately ahead of dinner also lets plant-based or halal guests dine effortlessly without spotlighting them.",
        vietnamese:
          "Hỏi riêng chế độ ăn uống trước bữa tối còn giúp khách ăn chay hoặc theo thực đơn riêng dùng bữa tự nhiên mà không bị chú ý quá mức.",
      },
      {
        speaker: "David",
        text: "Notice how some cultures refuse a second helping politely on principle until urged warmly twice by their host.",
        vietnamese:
          "Để ý thấy có những nền văn hóa thường lịch sự từ chối gắp thêm lần hai cho tới khi chủ nhà niềm nở mời thêm đôi lần.",
      },
      {
        speaker: "Claire",
        text: "Yet over-insisting when another guest is authentically full feels equally pressuring, so tuning into subtle body cues matters tremendously.",
        vietnamese:
          "Nhưng nài ép quá đà khi người khác thật sự no rồi cũng tạo áp lực tương tự, nên quan sát nét biểu cảm tinh tế cực kỳ quan trọng.",
      },
      {
        speaker: "David",
        text: "Stepping back from over-choreographed hosting lets table conversation flow organically across shared stories rather than stiff formalities.",
        vietnamese:
          "Bớt cầu kỳ kịch bản hóa buổi tiệc lại giúp câu chuyện bàn ăn trôi chảy tự nhiên qua những mẩu chuyện sẻ chia thay vì hình thức gượng gạo.",
      },
      {
        speaker: "Claire",
        text: "Preparing dishes that reheat smoothly frees you from disappearing behind the stove while everybody else exchanges travel anecdotes.",
        vietnamese:
          "Chuẩn bị những món dễ hâm nóng giúp chủ nhà không phải chôn chân trong bếp trong khi mọi người ngoài kia kể chuyện du lịch.",
      },
      {
        speaker: "David",
        text: "At its heart, thoughtful hospitality simply puts guests completely at ease while letting cultural curiosity spark natural warmth.",
        vietnamese:
          "Cốt lõi của sự hiếu khách tinh tế chỉ đơn giản là khiến khách thấy nhẹ nhàng tự nhiên và để sự tò mò văn hóa kết nối ấm áp.",
      },
      {
        speaker: "Claire",
        text: "Next Saturday's autumn potluck should feel even livelier now that everyone brings a childhood dish.",
        vietnamese:
          "Tiệc góp món mùa thu thứ Bảy tới chắc chắn sẽ rôm rả hơn hẳn khi ai cũng mang một món tuổi thơ.",
      },
      {
        speaker: "David",
        text: "Agreed—nothing sparks faster cross-cultural friendship than swapping recipes over shared kitchen laughter.",
        vietnamese:
          "Chuẩn rồi—chẳng gì kết nối tình bạn đa văn hóa nhanh bằng việc chia sẻ công thức nấu ăn giữa tiếng cười rộn rã.",
      },
    ],
    quizzes: [
      {
        question: "Why does Claire ask guests about dietary preferences privately beforehand?",
        options: [
          "To lower grocery expenses significantly",
          "So every guest dines comfortably without feeling spotlighted",
          "To outsource cooking to an external caterer",
          "To shorten the dinner schedule by an hour",
        ],
        correctIndex: 1,
        explanation:
          "Private confirmation lets vegetarian or halal guests eat effortlessly without feeling singled out.",
      },
      {
        question: "What doorstep friction does David say advance communication prevents?",
        options: [
          "Confusing apartment intercom codes",
          "Awkwardness around indoor footwear expectations",
          "Missing spare guestroom blankets",
          "Street parking permit fines",
        ],
        correctIndex: 1,
        explanation:
          "Clarifying indoor footwear expectations beforehand prevents awkward pauses at the doorstep.",
      },
      {
        question: "Why does Claire prepare dishes that reheat smoothly?",
        options: [
          "She owns a compact studio kitchen with one pan",
          "Guests arrive on staggered flights after midnight",
          "It frees her to join conversations instead of cooking alone",
          "Her guests prefer cold buffet appetizers",
        ],
        correctIndex: 2,
        explanation:
          "Choosing make-ahead dishes frees the host from staying behind the stove during table conversation.",
      },
    ],
  },
];

export const DAILY_LIFE_CONVERSATIONS: ListeningLesson[] = DAILY_LIFE_SPECS.map(
  buildDailyLifeLesson
);
