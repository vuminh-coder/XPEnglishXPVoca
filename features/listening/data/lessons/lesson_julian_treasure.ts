import { MockVideoLesson, VideoQuizData } from "../types";

/**
 * Bilingual Contextual Reading Comprehension Quiz for Julian Treasure
 * 8 CEFR B2 Questions covering the entire 09:58 master lecture:
 * The 7 Deadly Sins of Speaking, The HAIL Framework, The Vocal Toolbox, Vocal Warm-ups, and Conscious Sound.
 */
export const QUIZ_JULIAN_TREASURE: VideoQuizData = {
  lessonId: "vid_julian_treasure_speak",
  lessonTitle: "Julian Treasure: How to Speak So That People Want to Listen",
  totalQuestions: 8,
  xpReward: 40,
  questions: [
    {
        "id": "q_vid_julian_treasure_speak_1",
        "question": "According to Julian Treasure, what metaphor does he use to describe the human voice?",
        "questionEn": "According to Julian Treasure, what metaphor does he use to describe the human voice?",
        "questionVi": "Theo Julian Treasure, ông sử dụng phép ẩn dụ nào để miêu tả giọng nói của con người?",
        "options": [
            "The instrument that we all play",
            "A digital signal transmitter",
            "A fragile biological echo",
            "An uncontrollable emotional reaction"
        ],
        "optionsEn": [
            "The instrument that we all play",
            "A digital signal transmitter",
            "A fragile biological echo",
            "An uncontrollable emotional reaction"
        ],
        "optionsVi": [
            "Một loại nhạc cụ mà tất cả chúng ta đều chơi",
            "Một bộ phát tín hiệu kỹ thuật số",
            "Một tiếng vọng sinh học mong manh",
            "Một phản ứng cảm xúc không thể kiểm soát"
        ],
        "correctAnswer": 0,
        "explanation": "In Segment 1, Julian Treasure opens with: \"The human voice: It's the instrument we all play. It's the most powerful sound in the world, probably.\"",
        "explanationEn": "In Segment 1, Julian Treasure opens with: \"The human voice: It's the instrument we all play. It's the most powerful sound in the world, probably.\"",
        "explanationVi": "Trong câu 1, Julian Treasure mở đầu: \"Giọng nói con người: Đó là thứ nhạc cụ mà tất cả chúng ta đều chơi. Có lẽ đó là âm thanh quyền năng nhất trên thế giới.\"",
        "referenceSegmentIndex": 1,
        "targetedConcept": "Ẩn dụ nhạc cụ của giọng nói (The Instrument We All Play Metaphor)",
        "targetedConceptEn": "The Instrument We All Play Metaphor",
        "targetedConceptVi": "Ẩn dụ nhạc cụ của giọng nói"
    },
    {
        "id": "q_vid_julian_treasure_speak_2",
        "question": "What is identified as the first of the seven deadly sins of speaking, and why does Julian condemn it?",
        "questionEn": "What is identified as the first of the seven deadly sins of speaking, and why does Julian condemn it?",
        "questionVi": "Điều gì được xác định là thói xấu đầu tiên trong bảy tật xấu chết người khi giao tiếp, và tại sao Julian lại lên án nó?",
        "options": [
            "Gossip — speaking ill of someone not present, knowing they will gossip about us later",
            "Exaggeration — magnifying facts until they turn into complete legal perjury",
            "Dogmatism — assuming listeners already possess advanced scientific credentials",
            "Monotone delivery — inducing sleep in public lecture halls"
        ],
        "optionsEn": [
            "Gossip — speaking ill of someone not present, knowing they will gossip about us later",
            "Exaggeration — magnifying facts until they turn into complete legal perjury",
            "Dogmatism — assuming listeners already possess advanced scientific credentials",
            "Monotone delivery — inducing sleep in public lecture halls"
        ],
        "optionsVi": [
            "Ngồi lê đôi mách (Gossip) — nói xấu người vắng mặt, và thừa biết kẻ đó lát sau cũng sẽ nói xấu mình",
            "Phóng đại — thêu dệt sự thật cho đến khi trở thành tội khai man trước pháp luật",
            "Giáo điều — mặc định người nghe đã sở hữu học hàm khoa học tiên tiến",
            "Nói giọng đều đều — ru ngủ khán giả trong các giảng đường công cộng"
        ],
        "correctAnswer": 0,
        "explanation": "In Segments 8 & 9, Julian defines gossip as: \"Speaking ill of somebody who's not present... and we know perfectly well the person gossiping, five minutes later, will be gossiping about us.\"",
        "explanationEn": "In Segments 8 & 9, Julian defines gossip as: \"Speaking ill of somebody who's not present... and we know perfectly well the person gossiping, five minutes later, will be gossiping about us.\"",
        "explanationVi": "Trong câu 8 & 9, Julian định nghĩa thói ngồi lê đôi mách: \"Nói xấu một ai đó không có mặt tại đây... và chúng ta thừa biết kẻ đang buôn chuyện kia, năm phút sau, sẽ lại đem chính chúng ta ra làm đề tài đàm tiếu.\"",
        "referenceSegmentIndex": 8,
        "targetedConcept": "Thói xấu thứ nhất: Ngồi lê đôi mách (Deadly Sin #1: Gossip)",
        "targetedConceptEn": "Deadly Sin #1: Gossip",
        "targetedConceptVi": "Thói xấu thứ nhất: Ngồi lê đôi mách"
    },
    {
        "id": "q_vid_julian_treasure_speak_3",
        "question": "What metaphor does Julian Treasure coin in Segment 15 to describe people who make chronic excuses?",
        "questionEn": "What metaphor does Julian Treasure coin in Segment 15 to describe people who make chronic excuses?",
        "questionVi": "Julian Treasure sáng tạo phép ẩn dụ nào trong câu 15 để mô tả những người có thói quen liên tục bào chữa?",
        "options": [
            "A blamethrower — passing faults onto others without taking responsibility",
            "An echo chamber — constantly repeating obsolete political slogans",
            "A sonic wall — blocking incoming counterarguments with pure volume",
            "A revolving turnstile — allowing superficial acquaintances to pass through"
        ],
        "optionsEn": [
            "A blamethrower — passing faults onto others without taking responsibility",
            "An echo chamber — constantly repeating obsolete political slogans",
            "A sonic wall — blocking incoming counterarguments with pure volume",
            "A revolving turnstile — allowing superficial acquaintances to pass through"
        ],
        "optionsVi": [
            "Khẩu súng phun lỗi (Blamethrower) — đùn đẩy lỗi lầm sang người khác mà không nhận trách nhiệm",
            "Phòng tiếng vang — liên tục lặp lại các khẩu hiệu chính trị lỗi thời",
            "Bức tường âm thanh — chặn đứng các phản biện bằng âm lượng thuần túy",
            "Cửa xoay tự động — để những người quen xã giao hời hợt đi qua"
        ],
        "correctAnswer": 0,
        "explanation": "In Segments 15 & 16, Julian states: \"Some people have a blamethrower. They just pass it on to everybody else and don't take responsibility for their actions.\"",
        "explanationEn": "In Segments 15 & 16, Julian states: \"Some people have a blamethrower. They just pass it on to everybody else and don't take responsibility for their actions.\"",
        "explanationVi": "Trong câu 15 & 16, Julian nói: \"Một số người sở hữu một khẩu súng phun lỗi. Họ chỉ biết đùn đẩy trách nhiệm sang mọi người xung quanh mà không chịu nhận trách nhiệm cho hành vi của mình.\"",
        "referenceSegmentIndex": 15,
        "targetedConcept": "Căn bệnh bao biện & Khẩu súng phun lỗi (The Blamethrower Metaphor)",
        "targetedConceptEn": "The Blamethrower Metaphor",
        "targetedConceptVi": "Căn bệnh bao biện & Khẩu súng phun lỗi"
    },
    {
        "id": "q_vid_julian_treasure_speak_4",
        "question": "What four foundational cornerstones form the acronym HAIL according to Julian Treasure?",
        "questionEn": "What four foundational cornerstones form the acronym HAIL according to Julian Treasure?",
        "questionVi": "Bốn nền tảng trụ cột nào tạo nên từ viết tắt HAIL theo chia sẻ của Julian Treasure?",
        "options": [
            "Honesty, Authenticity, Integrity, and Love",
            "Harmony, Articulation, Intellect, and Logic",
            "Humility, Audacity, Inspiration, and Leadership",
            "Honor, Authority, Insight, and Loyalty"
        ],
        "optionsEn": [
            "Honesty, Authenticity, Integrity, and Love",
            "Harmony, Articulation, Intellect, and Logic",
            "Humility, Audacity, Inspiration, and Leadership",
            "Honor, Authority, Insight, and Loyalty"
        ],
        "optionsVi": [
            "Honesty (Chân thành), Authenticity (Chân thực), Integrity (Chính trực), và Love (Lòng trắc ẩn)",
            "Harmony (Hòa hợp), Articulation (Rõ ràng), Intellect (Trí tuệ), và Logic (Lập luận)",
            "Humility (Khiêm nhường), Audacity (Táo bạo), Inspiration (Truyền cảm hứng), và Leadership (Lãnh đạo)",
            "Honor (Danh dự), Authority (Thẩm quyền), Insight (Thấu suốt), và Loyalty (Trung thành)"
        ],
        "correctAnswer": 0,
        "explanation": "In Segments 25 to 28, Julian spells out HAIL: Honesty (being true, straight and clear), Authenticity (just being yourself), Integrity (being your word), and Love (wishing people well).",
        "explanationEn": "In Segments 25 to 28, Julian spells out HAIL: Honesty (being true, straight and clear), Authenticity (just being yourself), Integrity (being your word), and Love (wishing people well).",
        "explanationVi": "Trong các câu 25 đến 28, Julian giải nghĩa mô hình HAIL: Honesty (nói thật, thẳng thắn), Authenticity (là chính mình), Integrity (giữ lời hứa), và Love (thiện ý mong điều tốt lành cho mọi người).",
        "referenceSegmentIndex": 23,
        "targetedConcept": "Bốn trụ cột HAIL trong nghệ thuật giao tiếp (The Four Cornerstones: HAIL)",
        "targetedConceptEn": "The Four Cornerstones: HAIL",
        "targetedConceptVi": "Bốn trụ cột HAIL trong nghệ thuật giao tiếp"
    },
    {
        "id": "q_vid_julian_treasure_speak_5",
        "question": "Why do people tend to vote for politicians with lower voices, according to research cited by Julian?",
        "questionEn": "Why do people tend to vote for politicians with lower voices, according to research cited by Julian?",
        "questionVi": "Tại sao mọi người có xu hướng bỏ phiếu cho các chính trị gia có giọng trầm hơn, theo nghiên cứu được Julian trích dẫn?",
        "options": [
            "Because we subconsciously associate vocal depth with power and authority",
            "Because higher-pitched voices damage parliamentary audio broadcasting equipment",
            "Because low frequencies travel farther across open agricultural rallies",
            "Because speech coaches charge lower hourly fees to train baritone speakers"
        ],
        "optionsEn": [
            "Because we subconsciously associate vocal depth with power and authority",
            "Because higher-pitched voices damage parliamentary audio broadcasting equipment",
            "Because low frequencies travel farther across open agricultural rallies",
            "Because speech coaches charge lower hourly fees to train baritone speakers"
        ],
        "optionsVi": [
            "Bởi vì chúng ta vô thức liên kết độ trầm sâu của giọng nói với quyền lực và thẩm quyền",
            "Vì giọng nói the thé làm hỏng thiết bị truyền thanh trong nghị viện",
            "Vì tần số thấp truyền đi xa hơn trong các cuộc vận động cử tri ngoài trời",
            "Vì các chuyên gia giọng nói lấy học phí rẻ hơn đối với người có giọng trầm"
        ],
        "correctAnswer": 0,
        "explanation": "In Segment 38, Julian explains: \"We vote for politicians with lower voices, it's true, because we associate depth with power and with authority. That's register.\"",
        "explanationEn": "In Segment 38, Julian explains: \"We vote for politicians with lower voices, it's true, because we associate depth with power and with authority. That's register.\"",
        "explanationVi": "Trong câu 38, Julian giải thích: \"Chúng ta thường bỏ phiếu cho các chính trị gia sở hữu giọng trầm hơn, đó là sự thật, bởi chúng ta thường vô thức liên kết độ trầm sâu với quyền lực và thẩm quyền. Đó chính là âm vực.\"",
        "referenceSegmentIndex": 38,
        "targetedConcept": "Tâm lý học âm vực và sự tín nhiệm (Register and Perceived Authority)",
        "targetedConceptEn": "Register and Perceived Authority",
        "targetedConceptVi": "Tâm lý học âm vực và sự tín nhiệm"
    },
    {
        "id": "q_vid_julian_treasure_speak_6",
        "question": "What sensory comparison does Julian use to describe the optimal timbre of a speaking voice?",
        "questionEn": "What sensory comparison does Julian use to describe the optimal timbre of a speaking voice?",
        "questionVi": "Julian sử dụng phép so sánh cảm giác nào để miêu tả âm sắc lý tưởng của một giọng nói?",
        "options": [
            "Voices which are rich, smooth, and warm, like hot chocolate",
            "Crisp and sharp like freshly sliced green apples",
            "Clear and metallic like a polished silver trumpet",
            "Brisk and energetic like sparkling mineral water"
        ],
        "optionsEn": [
            "Voices which are rich, smooth, and warm, like hot chocolate",
            "Crisp and sharp like freshly sliced green apples",
            "Clear and metallic like a polished silver trumpet",
            "Brisk and energetic like sparkling mineral water"
        ],
        "optionsVi": [
            "Những chất giọng trầm ấm, mượt mà và nồng nàn như một ly sô-cô-la nóng",
            "Thanh giòn và sắc sảo như những lát táo xanh mới cắt",
            "Trong trẻo và mang âm vang kim loại như chiếc kèn trumpet bạc",
            "Nhanh nhẹn và tràn trề năng lượng như nước khoáng có ga"
        ],
        "correctAnswer": 0,
        "explanation": "In Segment 39, Julian notes: \"Again, the research shows that we prefer voices which are rich, smooth, warm, like hot chocolate.\"",
        "explanationEn": "In Segment 39, Julian notes: \"Again, the research shows that we prefer voices which are rich, smooth, warm, like hot chocolate.\"",
        "explanationVi": "Trong câu 39, Julian ghi nhận: \"Một lần nữa, nghiên cứu chỉ ra rằng chúng ta chuộng những chất giọng trầm ấm, mượt mà và nồng nàn như một ly sô-cô-la nóng.\"",
        "referenceSegmentIndex": 39,
        "targetedConcept": "Âm sắc ấm áp và khả năng rèn luyện (Timbre and Voice Coaching)",
        "targetedConceptEn": "Timbre and Voice Coaching",
        "targetedConceptVi": "Âm sắc ấm áp và khả năng rèn luyện"
    },
    {
        "id": "q_vid_julian_treasure_speak_7",
        "question": "What modern vocal habit regarding prosody does Julian criticize as restricting communicative power?",
        "questionEn": "What modern vocal habit regarding prosody does Julian criticize as restricting communicative power?",
        "questionVi": "Thói quen phát âm hiện đại nào liên quan đến ngữ điệu bị Julian chỉ trích vì làm thui chột uy lực giao tiếp?",
        "options": [
            "Ending every sentence as if it were a question when it is actually a statement (upspeak)",
            "Whispering secrets during confidential corporate board meetings",
            "Speaking in iambic pentameter during casual dinner conversations",
            "Pausing for longer than five seconds before uttering any adjective"
        ],
        "optionsEn": [
            "Ending every sentence as if it were a question when it is actually a statement (upspeak)",
            "Whispering secrets during confidential corporate board meetings",
            "Speaking in iambic pentameter during casual dinner conversations",
            "Pausing for longer than five seconds before uttering any adjective"
        ],
        "optionsVi": [
            "Lên giọng ở cuối mỗi câu như thể đang hỏi dù thực chất đó là câu trần thuật (tật upspeak)",
            "Nói thì thầm những bí mật trong các cuộc họp hội đồng quản trị doanh nghiệp",
            "Nói theo thể thơ năm chữ iambic trong các bữa tối trò chuyện thân mật",
            "Ngập ngừng dừng lại hơn 5 giây trước khi thốt ra bất kỳ tính từ nào"
        ],
        "correctAnswer": 0,
        "explanation": "In Segments 44 & 45, Julian describes repetitive prosody: \"where every sentence ends as if it were a question when it's actually not a question, it's a statement? ... it's actually restricting your ability to communicate through prosody.\"",
        "explanationEn": "In Segments 44 & 45, Julian describes repetitive prosody: \"where every sentence ends as if it were a question when it's actually not a question, it's a statement? ... it's actually restricting your ability to communicate through prosody.\"",
        "explanationVi": "Trong các câu 44 & 45, Julian mô tả tật ngữ điệu lặp lại: \"mọi câu nói đều lên giọng ở cuối như thể đó là một câu hỏi dù thực chất nó là một câu trần thuật?... nó thực sự bóp nghẹt khả năng biểu đạt cảm xúc qua ngữ điệu của bạn.\"",
        "referenceSegmentIndex": 44,
        "targetedConcept": "Ngữ điệu, tính đơn điệu và tật lên giọng cuối câu (Prosody, Monotonic Speech & Upspeak)",
        "targetedConceptEn": "Prosody, Monotonic Speech & Upspeak",
        "targetedConceptVi": "Ngữ điệu, tính đơn điệu và tật lên giọng cuối câu"
    },
    {
        "id": "q_vid_julian_treasure_speak_8",
        "question": "In his visionary conclusion, what does Julian envision if humanity speaks and listens consciously?",
        "questionEn": "In his visionary conclusion, what does Julian envision if humanity speaks and listens consciously?",
        "questionVi": "Trong phần kết đầy tầm nhìn của mình, Julian mộng ước điều gì nếu nhân loại biết nói và lắng nghe một cách có ý thức?",
        "options": [
            "A world that sounds beautiful, and one where understanding would be the norm",
            "A world where all musical instruments are superseded by voice synthesizers",
            "A society where silence is legally enforced in public urban transit networks",
            "An international agreement banning all conversational complaints in workplaces"
        ],
        "optionsEn": [
            "A world that sounds beautiful, and one where understanding would be the norm",
            "A world where all musical instruments are superseded by voice synthesizers",
            "A society where silence is legally enforced in public urban transit networks",
            "An international agreement banning all conversational complaints in workplaces"
        ],
        "optionsVi": [
            "Một thế giới ngập tràn thanh âm tuyệt mỹ, nơi mà sự thấu hiểu trở thành chuẩn mực tự nhiên",
            "Một thế giới nơi mọi nhạc cụ đều bị thay thế bởi máy tổng hợp âm thanh",
            "Một xã hội nơi sự im lặng được thực thi nghiêm ngặt theo luật pháp trên phương tiện công cộng",
            "Một hiệp định quốc tế cấm triệt để việc than phiền trong môi trường làm việc"
        ],
        "correctAnswer": 0,
        "explanation": "In Segment 65, Julian concludes: \"That would be a world that does sound beautiful, and one where understanding would be the norm, and that is an idea worth spreading.\"",
        "explanationEn": "In Segment 65, Julian concludes: \"That would be a world that does sound beautiful, and one where understanding would be the norm, and that is an idea worth spreading.\"",
        "explanationVi": "Trong câu 65, Julian đúc kết: \"Đó sẽ là một thế giới ngập tràn thanh âm tuyệt mỹ, nơi mà sự thấu hiểu trở thành chuẩn mực tự nhiên; và đó chính là một ý tưởng xứng đáng được lan tỏa.\"",
        "referenceSegmentIndex": 65,
        "targetedConcept": "Tầm nhìn về thế giới của sự thấu hiểu (Conscious Sound & Universal Understanding)",
        "targetedConceptEn": "Conscious Sound & Universal Understanding",
        "targetedConceptVi": "Tầm nhìn về thế giới của sự thấu hiểu"
    }
],
  generatedBy: "CONTEXTUAL_FALLBACK",
};

/**
 * Julian Treasure: How to speak so that people want to listen
 * Slug: julian-treasure-how-to-speak-so-people-listen
 * YouTube ID: eIho2S0ZahI (51,652,770 views)
 * Category: cat_ted_ed (TED-Ed & Tư Duy Sâu)
 * 100% Calibrated Verbatim from Official TED YouTube Subtitles
 * Full Master Coverage: 65 Segments across all 09:58 (598 seconds)
 */
export const LESSON_JULIAN_TREASURE: MockVideoLesson = {
  id: "vid_julian_treasure_speak",
  slug: "julian-treasure-how-to-speak-so-people-listen",
  title: "Julian Treasure: How to Speak So That People Want to Listen",
  description: "Chuyên gia âm thanh Julian Treasure giải mã nghệ thuật truyền tải thông điệp quyền năng: nhận diện 7 tật xấu chết người trong giao tiếp (gossip, judging, negativity, complaining, excuses, exaggeration, dogmatism), mô hình 4 trụ cột HAIL, bộ công cụ âm thanh (register, timbre, prosody, pace, pitch, volume) và bài tập khởi động giọng nói chuyên nghiệp trong bài diễn thuyết TED kinh điển hơn 51 triệu lượt xem.",
  sourceType: "YOUTUBE",
  externalId: "eIho2S0ZahI",
  thumbnailUrl: "https://img.youtube.com/vi/eIho2S0ZahI/hqdefault.jpg",
  durationSeconds: 598,
  durationFormatted: "09:58",
  cefrLevel: "B2",
  supportedTypes: "BOTH",
  categoryId: "cat_ted_ed",
  categorySlug: "ted-ed",
  categoryName: "TED-Ed & Tư Duy Sâu",
  accent: "en-GB",
  wpmSpeed: 148,
  viewCount: 51652770,
  studyCount: 184500,
  quiz: QUIZ_JULIAN_TREASURE,
  segments: [
    {
      "orderIndex": 1,
      "startTime": 13.86,
      "endTime": 17.77,
      "text": "The human voice: It's the instrument we all play.",
      "translationVi": "Giọng nói con người: Đó là thứ nhạc cụ mà tất cả chúng ta đều chơi.",
      "ipaUs": "/ðə ˈhjuːmən vɔɪs ɪts ði ˈɪnstrəmənt wiː ɔːl pleɪ/",
      "properNouns": [],
      "keywords": [
        "human voice",
        "instrument",
        "play"
      ],
      "explanationAi": "Ẩn dụ 'instrument we all play' xem giọng nói như một nhạc cụ tinh xảo mà bất kỳ ai cũng sử dụng hàng ngày.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "The",
          "start": 13.86,
          "end": 14.24
        },
        {
          "word": "human",
          "start": 14.24,
          "end": 14.92
        },
        {
          "word": "voice:",
          "start": 14.92,
          "end": 15.92
        },
        {
          "word": "It's",
          "start": 15.92,
          "end": 16.16
        },
        {
          "word": "the",
          "start": 16.16,
          "end": 16.24
        },
        {
          "word": "instrument",
          "start": 16.24,
          "end": 16.72
        },
        {
          "word": "we",
          "start": 16.72,
          "end": 16.88
        },
        {
          "word": "all",
          "start": 16.88,
          "end": 17.04
        },
        {
          "word": "play.",
          "start": 17.04,
          "end": 17.77
        }
      ]
    },
    {
      "orderIndex": 2,
      "startTime": 18.38,
      "endTime": 23.86,
      "text": "It's the most powerful sound in the world, probably. It's the only one that can start a war or say \"I love you.\"",
      "translationVi": "Có lẽ đó là âm thanh quyền năng nhất trên thế giới. Đó là thứ duy nhất có thể khơi mào một cuộc chiến tranh hoặc cất lời 'Anh yêu em'.",
      "ipaUs": "/ɪts ðə moʊst ˈpaʊərfl saʊnd ɪn ðə wɜːrld ˈprɑːbəbli ɪts ði ˈoʊnli wʌn ðæt kæn stɑːrt ə wɔːr ɔːr seɪ aɪ lʌv juː/",
      "properNouns": [],
      "keywords": [
        "powerful sound",
        "start a war",
        "say I love you"
      ],
      "explanationAi": "Sự đối lập tu từ giữa 'start a war' (khơi mào chiến tranh) và 'say I love you' nhấn mạnh biên độ cảm xúc và sức mạnh khôn lường của tiếng nói.",
      "tokenCount": 23,
      "wordTimings": [
        {
          "word": "It's",
          "start": 18.38,
          "end": 18.72
        },
        {
          "word": "the",
          "start": 18.72,
          "end": 18.8
        },
        {
          "word": "most",
          "start": 18.8,
          "end": 19.04
        },
        {
          "word": "powerful",
          "start": 19.04,
          "end": 19.36
        },
        {
          "word": "sound",
          "start": 19.36,
          "end": 19.6
        },
        {
          "word": "in",
          "start": 19.6,
          "end": 19.68
        },
        {
          "word": "the",
          "start": 19.68,
          "end": 19.76
        },
        {
          "word": "world,",
          "start": 19.76,
          "end": 20
        },
        {
          "word": "probably.",
          "start": 20,
          "end": 20.4
        },
        {
          "word": "It's",
          "start": 20.4,
          "end": 20.56
        },
        {
          "word": "the",
          "start": 20.56,
          "end": 20.64
        },
        {
          "word": "only",
          "start": 20.64,
          "end": 20.8
        },
        {
          "word": "one",
          "start": 20.8,
          "end": 20.96
        },
        {
          "word": "that",
          "start": 20.96,
          "end": 21.04
        },
        {
          "word": "can",
          "start": 21.04,
          "end": 21.28
        },
        {
          "word": "start",
          "start": 21.28,
          "end": 21.52
        },
        {
          "word": "a",
          "start": 21.52,
          "end": 21.68
        },
        {
          "word": "war",
          "start": 21.68,
          "end": 22.08
        },
        {
          "word": "or",
          "start": 22.08,
          "end": 22.32
        },
        {
          "word": "say",
          "start": 22.32,
          "end": 22.64
        },
        {
          "word": "\"I",
          "start": 22.64,
          "end": 22.8
        },
        {
          "word": "love",
          "start": 22.8,
          "end": 23.04
        },
        {
          "word": "you.\"",
          "start": 23.04,
          "end": 23.86
        }
      ]
    },
    {
      "orderIndex": 3,
      "startTime": 23.98,
      "endTime": 29.26,
      "text": "And yet many people have the experience that when they speak, people don't listen to them. And why is that?",
      "translationVi": "Thế nhưng nhiều người lại trải qua cảm giác rằng khi họ cất tiếng, chẳng ai lắng nghe họ cả. Và tại sao lại như vậy?",
      "ipaUs": "/ænd jet ˈmeni ˈpiːpl hæv ði ɪkˈspɪriəns ðæt wen ðeɪ spiːk ˈpiːpl doʊnt ˈlɪsn tuː ðem ænd waɪ ɪz ðæt/",
      "properNouns": [],
      "keywords": [
        "and yet",
        "experience",
        "listen to them"
      ],
      "explanationAi": "'And yet' là liên từ chuyển ý tương phản mạnh mẽ. Cụm 'listen to someone' chỉ sự tập trung lắng nghe và thấu hiểu.",
      "tokenCount": 20,
      "wordTimings": [
        {
          "word": "And",
          "start": 23.98,
          "end": 24.08
        },
        {
          "word": "yet",
          "start": 24.08,
          "end": 24.32
        },
        {
          "word": "many",
          "start": 24.32,
          "end": 24.56
        },
        {
          "word": "people",
          "start": 24.56,
          "end": 24.72
        },
        {
          "word": "have",
          "start": 24.72,
          "end": 24.88
        },
        {
          "word": "the",
          "start": 24.88,
          "end": 25.04
        },
        {
          "word": "experience",
          "start": 25.04,
          "end": 25.44
        },
        {
          "word": "that",
          "start": 25.44,
          "end": 25.6
        },
        {
          "word": "when",
          "start": 25.6,
          "end": 25.76
        },
        {
          "word": "they",
          "start": 25.76,
          "end": 25.92
        },
        {
          "word": "speak,",
          "start": 25.92,
          "end": 26.48
        },
        {
          "word": "people",
          "start": 26.48,
          "end": 26.8
        },
        {
          "word": "don't",
          "start": 26.8,
          "end": 27.04
        },
        {
          "word": "listen",
          "start": 27.04,
          "end": 27.28
        },
        {
          "word": "to",
          "start": 27.28,
          "end": 27.44
        },
        {
          "word": "them.",
          "start": 27.44,
          "end": 27.92
        },
        {
          "word": "And",
          "start": 27.92,
          "end": 28.4
        },
        {
          "word": "why",
          "start": 28.4,
          "end": 28.64
        },
        {
          "word": "is",
          "start": 28.64,
          "end": 28.88
        },
        {
          "word": "that?",
          "start": 28.88,
          "end": 29.26
        }
      ]
    },
    {
      "orderIndex": 4,
      "startTime": 29.38,
      "endTime": 33.25,
      "text": "How can we speak powerfully to make change in the world?",
      "translationVi": "Làm thế nào để chúng ta có thể nói một cách đầy thuyết phục và uy lực nhằm tạo ra sự thay đổi cho thế giới?",
      "ipaUs": "/haʊ kæn wiː spiːk ˈpaʊərfəli tuː meɪk tʃeɪndʒ ɪn ðə wɜːrld/",
      "properNouns": [],
      "keywords": [
        "speak powerfully",
        "make change",
        "the world"
      ],
      "explanationAi": "'Speak powerfully' diễn đạt kỹ năng nói dõng dạc, truyền cảm hứng và tác động sâu sắc đến người nghe.",
      "tokenCount": 11,
      "wordTimings": [
        {
          "word": "How",
          "start": 29.38,
          "end": 29.52
        },
        {
          "word": "can",
          "start": 29.52,
          "end": 29.68
        },
        {
          "word": "we",
          "start": 29.68,
          "end": 29.84
        },
        {
          "word": "speak",
          "start": 29.84,
          "end": 30.16
        },
        {
          "word": "powerfully",
          "start": 30.16,
          "end": 31.12
        },
        {
          "word": "to",
          "start": 31.12,
          "end": 31.44
        },
        {
          "word": "make",
          "start": 31.44,
          "end": 31.68
        },
        {
          "word": "change",
          "start": 31.68,
          "end": 32.32
        },
        {
          "word": "in",
          "start": 32.32,
          "end": 32.48
        },
        {
          "word": "the",
          "start": 32.48,
          "end": 32.56
        },
        {
          "word": "world?",
          "start": 32.56,
          "end": 33.25
        }
      ]
    },
    {
      "orderIndex": 5,
      "startTime": 33.44,
      "endTime": 36.98,
      "text": "What I'd like to suggest, there are a number of habits that we need to move away from.",
      "translationVi": "Điều tôi muốn gợi ý là: có một số thói quen xấu mà chúng ta cần phải từ bỏ.",
      "ipaUs": "/wʌt aɪd laɪk tuː səɡˈdʒest ðer ɑːr ə ˈnʌmbər əv ˈhæbɪts ðæt wiː niːd tuː muːv əˈweɪ frʌm/",
      "properNouns": [],
      "keywords": [
        "suggest",
        "habits",
        "move away from"
      ],
      "explanationAi": "'Move away from something' là cụm động từ chỉ hành động né tránh, từ bỏ hoặc tránh xa một thói quen tiêu cực.",
      "tokenCount": 18,
      "wordTimings": [
        {
          "word": "What",
          "start": 33.44,
          "end": 33.68
        },
        {
          "word": "I'd",
          "start": 33.68,
          "end": 33.76
        },
        {
          "word": "like",
          "start": 33.76,
          "end": 33.92
        },
        {
          "word": "to",
          "start": 33.92,
          "end": 34.08
        },
        {
          "word": "suggest,",
          "start": 34.08,
          "end": 34.56
        },
        {
          "word": "there",
          "start": 34.56,
          "end": 34.8
        },
        {
          "word": "are",
          "start": 34.8,
          "end": 35.04
        },
        {
          "word": "a",
          "start": 35.04,
          "end": 35.12
        },
        {
          "word": "number",
          "start": 35.12,
          "end": 35.36
        },
        {
          "word": "of",
          "start": 35.36,
          "end": 35.44
        },
        {
          "word": "habits",
          "start": 35.44,
          "end": 35.84
        },
        {
          "word": "that",
          "start": 35.84,
          "end": 35.92
        },
        {
          "word": "we",
          "start": 35.92,
          "end": 36.08
        },
        {
          "word": "need",
          "start": 36.08,
          "end": 36.24
        },
        {
          "word": "to",
          "start": 36.24,
          "end": 36.32
        },
        {
          "word": "move",
          "start": 36.32,
          "end": 36.56
        },
        {
          "word": "away",
          "start": 36.56,
          "end": 36.8
        },
        {
          "word": "from.",
          "start": 36.8,
          "end": 36.98
        }
      ]
    },
    {
      "orderIndex": 6,
      "startTime": 37.1,
      "endTime": 41.36,
      "text": "I've assembled for your pleasure here seven deadly sins of speaking.",
      "translationVi": "Tôi đã tổng hợp lại đây để các bạn cùng tham khảo: bảy thói xấu chết người trong giao tiếp.",
      "ipaUs": "/aɪv əˈsembld fɔːr jʊər ˈpleʒər hɪr ˈsevn ˈdedli sɪnz əv ˈspiːkɪŋ/",
      "properNouns": [],
      "keywords": [
        "assembled",
        "for your pleasure",
        "deadly sins of speaking"
      ],
      "explanationAi": "'Seven deadly sins' mượn khái niệm 'bảy mối tội đầu' trong thần học để chỉ 7 sai lầm nghiêm trọng nhất hủy hoại khả năng giao tiếp.",
      "tokenCount": 11,
      "wordTimings": [
        {
          "word": "I've",
          "start": 37.1,
          "end": 37.76
        },
        {
          "word": "assembled",
          "start": 37.76,
          "end": 38.24
        },
        {
          "word": "for",
          "start": 38.24,
          "end": 38.4
        },
        {
          "word": "your",
          "start": 38.4,
          "end": 38.8
        },
        {
          "word": "pleasure",
          "start": 38.8,
          "end": 39.2
        },
        {
          "word": "here",
          "start": 39.2,
          "end": 39.44
        },
        {
          "word": "seven",
          "start": 39.44,
          "end": 39.84
        },
        {
          "word": "deadly",
          "start": 39.84,
          "end": 40.24
        },
        {
          "word": "sins",
          "start": 40.24,
          "end": 40.56
        },
        {
          "word": "of",
          "start": 40.56,
          "end": 40.72
        },
        {
          "word": "speaking.",
          "start": 40.72,
          "end": 41.36
        }
      ]
    },
    {
      "orderIndex": 7,
      "startTime": 41.48,
      "endTime": 49.05,
      "text": "I'm not pretending this is an exhaustive list, but these seven, I think, are pretty large habits that we can all fall into.",
      "translationVi": "Tôi không dám nhận đây là danh sách đầy đủ toàn diện, nhưng bảy điều này, theo tôi, là những thói quen khá lớn mà tất cả chúng ta đều có thể mắc phải.",
      "ipaUs": "/aɪm nɑːt prɪˈtendɪŋ ðɪs ɪz ən ɪɡˈzɔːstɪv lɪst bʌt ðiːz ˈsevn aɪ θɪŋk ɑːr ˈprɪti lɑːrdʒ ˈhæbɪts ðæt wiː kæn ɔːl fɔːl ˈɪntuː/",
      "properNouns": [],
      "keywords": [
        "exhaustive list",
        "habits",
        "fall into"
      ],
      "explanationAi": "'Exhaustive list' là danh sách thấu đáo, bao quát không bỏ sót điều gì. 'Fall into a habit' nghĩa là vô tình hình thành một thói quen xấu.",
      "tokenCount": 23,
      "wordTimings": [
        {
          "word": "I'm",
          "start": 41.48,
          "end": 41.6
        },
        {
          "word": "not",
          "start": 41.6,
          "end": 41.76
        },
        {
          "word": "pretending",
          "start": 41.76,
          "end": 42.24
        },
        {
          "word": "this",
          "start": 42.24,
          "end": 42.4
        },
        {
          "word": "is",
          "start": 42.4,
          "end": 42.48
        },
        {
          "word": "an",
          "start": 42.48,
          "end": 42.64
        },
        {
          "word": "exhaustive",
          "start": 42.64,
          "end": 43.2
        },
        {
          "word": "list,",
          "start": 43.2,
          "end": 43.84
        },
        {
          "word": "but",
          "start": 43.84,
          "end": 44.48
        },
        {
          "word": "these",
          "start": 44.48,
          "end": 44.72
        },
        {
          "word": "seven,",
          "start": 44.72,
          "end": 44.96
        },
        {
          "word": "I",
          "start": 44.96,
          "end": 45.12
        },
        {
          "word": "think,",
          "start": 45.12,
          "end": 45.36
        },
        {
          "word": "are",
          "start": 45.36,
          "end": 45.52
        },
        {
          "word": "pretty",
          "start": 45.52,
          "end": 45.84
        },
        {
          "word": "large",
          "start": 45.84,
          "end": 46.88
        },
        {
          "word": "habits",
          "start": 46.88,
          "end": 47.28
        },
        {
          "word": "that",
          "start": 47.28,
          "end": 47.44
        },
        {
          "word": "we",
          "start": 47.44,
          "end": 47.68
        },
        {
          "word": "can",
          "start": 47.68,
          "end": 47.92
        },
        {
          "word": "all",
          "start": 47.92,
          "end": 48.08
        },
        {
          "word": "fall",
          "start": 48.08,
          "end": 48.4
        },
        {
          "word": "into.",
          "start": 48.4,
          "end": 49.05
        }
      ]
    },
    {
      "orderIndex": 8,
      "startTime": 49.17,
      "endTime": 54.24,
      "text": "First, gossip. Speaking ill of somebody who's not present.",
      "translationVi": "Thứ nhất: Ngồi lê đôi mách. Nói xấu một ai đó không có mặt tại đây.",
      "ipaUs": "/fɜːrst ˈɡɑːsɪp ˈspiːkɪŋ ɪl əv ˈsʌmbədi huːz nɑːt ˈpreznt/",
      "properNouns": [],
      "keywords": [
        "gossip",
        "speaking ill of",
        "not present"
      ],
      "explanationAi": "'Speak ill of somebody' là thành ngữ chuẩn nghĩa là nói xấu, rèm pha hoặc bôi nhọ người khác sau lưng.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "First,",
          "start": 49.17,
          "end": 50.56
        },
        {
          "word": "gossip.",
          "start": 50.56,
          "end": 52
        },
        {
          "word": "Speaking",
          "start": 52,
          "end": 52.4
        },
        {
          "word": "ill",
          "start": 52.4,
          "end": 52.72
        },
        {
          "word": "of",
          "start": 52.72,
          "end": 52.8
        },
        {
          "word": "somebody",
          "start": 52.8,
          "end": 53.12
        },
        {
          "word": "who's",
          "start": 53.12,
          "end": 53.28
        },
        {
          "word": "not",
          "start": 53.28,
          "end": 53.52
        },
        {
          "word": "present.",
          "start": 53.52,
          "end": 54.24
        }
      ]
    },
    {
      "orderIndex": 9,
      "startTime": 54.54,
      "endTime": 60.84,
      "text": "Not a nice habit, and we know perfectly well the person gossiping, five minutes later, will be gossiping about us.",
      "translationVi": "Chẳng phải thói quen tốt đẹp gì, và chúng ta thừa biết rằng kẻ đang ngồi buôn chuyện kia, năm phút sau, sẽ lại đem chính chúng ta ra làm đề tài đàm tiếu.",
      "ipaUs": "/nɑːt ə naɪs ˈhæbɪt ænd wiː noʊ ˈpɜːrfɪktli wel ðə ˈpɜːrsn ˈɡɑːsɪpɪŋ faɪv ˈmɪnɪts ˈleɪtər wɪl biː ˈɡɑːsɪpɪŋ əˈbaʊt ʌs/",
      "properNouns": [],
      "keywords": [
        "know perfectly well",
        "person gossiping",
        "five minutes later"
      ],
      "explanationAi": "'Know perfectly well' nhấn mạnh sự nhận thức rõ ràng, hiển nhiên không cần bàn cãi.",
      "tokenCount": 20,
      "wordTimings": [
        {
          "word": "Not",
          "start": 54.54,
          "end": 54.8
        },
        {
          "word": "a",
          "start": 54.8,
          "end": 54.88
        },
        {
          "word": "nice",
          "start": 54.88,
          "end": 55.12
        },
        {
          "word": "habit,",
          "start": 55.12,
          "end": 55.52
        },
        {
          "word": "and",
          "start": 55.52,
          "end": 55.6
        },
        {
          "word": "we",
          "start": 55.6,
          "end": 55.76
        },
        {
          "word": "know",
          "start": 55.76,
          "end": 56
        },
        {
          "word": "perfectly",
          "start": 56,
          "end": 56.32
        },
        {
          "word": "well",
          "start": 56.32,
          "end": 56.56
        },
        {
          "word": "the",
          "start": 56.56,
          "end": 56.64
        },
        {
          "word": "person",
          "start": 56.64,
          "end": 56.96
        },
        {
          "word": "gossiping,",
          "start": 56.96,
          "end": 57.68
        },
        {
          "word": "five",
          "start": 57.68,
          "end": 57.92
        },
        {
          "word": "minutes",
          "start": 57.92,
          "end": 58.24
        },
        {
          "word": "later,",
          "start": 58.24,
          "end": 58.88
        },
        {
          "word": "will",
          "start": 58.88,
          "end": 59.04
        },
        {
          "word": "be",
          "start": 59.04,
          "end": 59.2
        },
        {
          "word": "gossiping",
          "start": 59.2,
          "end": 59.92
        },
        {
          "word": "about",
          "start": 59.92,
          "end": 60.32
        },
        {
          "word": "us.",
          "start": 60.32,
          "end": 60.84
        }
      ]
    },
    {
      "orderIndex": 10,
      "startTime": 61.67,
      "endTime": 71.95,
      "text": "Second, judging. We know people who are like this in conversation, and it's very hard to listen to somebody if you know that you're being judged and found wanting at the same time.",
      "translationVi": "Thứ hai, sự phán xét. Chúng ta đều biết những người có tính cách này trong khi trò chuyện, và thật khó để lắng nghe một ai đó nếu bạn biết rằng mình đang bị soi xét và chê bai cùng một lúc.",
      "ipaUs": "/ˈsekənd ˈdʒʌdʒɪŋ wiː noʊ ˈpiːpl huː ɑːr laɪk ðɪs ɪn ˌkɑːnvərˈseɪʃn ænd ɪts ˈveri hɑːrd tuː ˈlɪsn tuː ˈsʌmbədi ɪf juː noʊ ðæt jʊər ˈbiːɪŋ dʒʌdʒd ænd faʊnd ˈwɑːntɪŋ æt ðə seɪm taɪm/",
      "properNouns": [],
      "keywords": [
        "judging",
        "in conversation",
        "found wanting",
        "at the same time"
      ],
      "explanationAi": "'Found wanting' là thành ngữ cổ bắt nguồn từ Kinh Thánh, nghĩa là bị đánh giá là thiếu sót, không đạt chuẩn hoặc không đủ phẩm chất.",
      "tokenCount": 33,
      "wordTimings": [
        {
          "word": "Second,",
          "start": 61.67,
          "end": 62.4
        },
        {
          "word": "judging.",
          "start": 62.4,
          "end": 63.36
        },
        {
          "word": "We",
          "start": 63.36,
          "end": 63.52
        },
        {
          "word": "know",
          "start": 63.52,
          "end": 63.76
        },
        {
          "word": "people",
          "start": 63.76,
          "end": 64
        },
        {
          "word": "who",
          "start": 64,
          "end": 64.4
        },
        {
          "word": "are",
          "start": 64.4,
          "end": 64.56
        },
        {
          "word": "like",
          "start": 64.56,
          "end": 64.72
        },
        {
          "word": "this",
          "start": 64.72,
          "end": 64.96
        },
        {
          "word": "in",
          "start": 64.96,
          "end": 65.04
        },
        {
          "word": "conversation,",
          "start": 65.04,
          "end": 65.68
        },
        {
          "word": "and",
          "start": 65.68,
          "end": 65.76
        },
        {
          "word": "it's",
          "start": 65.76,
          "end": 65.92
        },
        {
          "word": "very",
          "start": 65.92,
          "end": 66.16
        },
        {
          "word": "hard",
          "start": 66.16,
          "end": 66.32
        },
        {
          "word": "to",
          "start": 66.32,
          "end": 66.48
        },
        {
          "word": "listen",
          "start": 66.48,
          "end": 66.72
        },
        {
          "word": "to",
          "start": 66.72,
          "end": 66.88
        },
        {
          "word": "somebody",
          "start": 66.88,
          "end": 67.52
        },
        {
          "word": "if",
          "start": 67.52,
          "end": 67.92
        },
        {
          "word": "you",
          "start": 67.92,
          "end": 68.16
        },
        {
          "word": "know",
          "start": 68.16,
          "end": 68.4
        },
        {
          "word": "that",
          "start": 68.4,
          "end": 68.56
        },
        {
          "word": "you're",
          "start": 68.56,
          "end": 68.72
        },
        {
          "word": "being",
          "start": 68.72,
          "end": 69.04
        },
        {
          "word": "judged",
          "start": 69.04,
          "end": 69.52
        },
        {
          "word": "and",
          "start": 69.52,
          "end": 69.76
        },
        {
          "word": "found",
          "start": 69.76,
          "end": 70.08
        },
        {
          "word": "wanting",
          "start": 70.08,
          "end": 70.64
        },
        {
          "word": "at",
          "start": 70.64,
          "end": 70.72
        },
        {
          "word": "the",
          "start": 70.72,
          "end": 70.8
        },
        {
          "word": "same",
          "start": 70.8,
          "end": 71.12
        },
        {
          "word": "time.",
          "start": 71.12,
          "end": 71.95
        }
      ]
    },
    {
      "orderIndex": 11,
      "startTime": 72.07,
      "endTime": 79.3,
      "text": "Third, negativity. You can fall into this. My mother, in the last years of her life, became very negative, and it's hard to listen.",
      "translationVi": "Thứ ba: Sự tiêu cực. Bạn rất dễ rơi vào điều này. Mẹ tôi, trong những năm tháng cuối đời, đã trở nên vô cùng tiêu cực, và thật khó để lắng nghe.",
      "ipaUs": "/θɜːrd ˌneɡəˈtɪvəti juː kæn fɔːl ˈɪntuː ðɪs maɪ ˈmʌðər ɪn ðə læst jɪrz əv hɜːr laɪf bɪˈkeɪm ˈveri ˈneɡətɪv ænd ɪts hɑːrd tuː ˈlɪsn/",
      "properNouns": [],
      "keywords": [
        "negativity",
        "fall into this",
        "last years of life",
        "negative"
      ],
      "explanationAi": "Julian chia sẻ câu chuyện chân thực về mẹ mình để minh họa rằng năng lượng tiêu cực (negativity) tạo nên rào cản tâm lý khiến người khác ngại lắng nghe.",
      "tokenCount": 24,
      "wordTimings": [
        {
          "word": "Third,",
          "start": 72.07,
          "end": 72.88
        },
        {
          "word": "negativity.",
          "start": 72.88,
          "end": 74.4
        },
        {
          "word": "You",
          "start": 74.4,
          "end": 74.56
        },
        {
          "word": "can",
          "start": 74.56,
          "end": 74.72
        },
        {
          "word": "fall",
          "start": 74.72,
          "end": 74.96
        },
        {
          "word": "into",
          "start": 74.96,
          "end": 75.2
        },
        {
          "word": "this.",
          "start": 75.2,
          "end": 75.68
        },
        {
          "word": "My",
          "start": 75.68,
          "end": 75.84
        },
        {
          "word": "mother,",
          "start": 75.84,
          "end": 76.16
        },
        {
          "word": "in",
          "start": 76.16,
          "end": 76.24
        },
        {
          "word": "the",
          "start": 76.24,
          "end": 76.32
        },
        {
          "word": "last",
          "start": 76.32,
          "end": 76.56
        },
        {
          "word": "years",
          "start": 76.56,
          "end": 76.8
        },
        {
          "word": "of",
          "start": 76.8,
          "end": 76.88
        },
        {
          "word": "her",
          "start": 76.88,
          "end": 77.04
        },
        {
          "word": "life,",
          "start": 77.04,
          "end": 77.28
        },
        {
          "word": "became",
          "start": 77.28,
          "end": 77.68
        },
        {
          "word": "very",
          "start": 77.68,
          "end": 78.08
        },
        {
          "word": "negative,",
          "start": 78.08,
          "end": 78.48
        },
        {
          "word": "and",
          "start": 78.48,
          "end": 78.56
        },
        {
          "word": "it's",
          "start": 78.56,
          "end": 78.72
        },
        {
          "word": "hard",
          "start": 78.72,
          "end": 78.88
        },
        {
          "word": "to",
          "start": 78.88,
          "end": 79.04
        },
        {
          "word": "listen.",
          "start": 79.04,
          "end": 79.3
        }
      ]
    },
    {
      "orderIndex": 12,
      "startTime": 79.42,
      "endTime": 89.75,
      "text": "I remember one day, I said to her, \"It's October 1 today,\" and she said, \"I know, isn't it dreadful?\" It's hard to listen when somebody's that negative.",
      "translationVi": "Tôi còn nhớ một hôm, tôi nói với bà: 'Hôm nay là mùng 1 tháng Mười rồi mẹ ạ,' và bà đáp: 'Mẹ biết chứ, chẳng phải quá tồi tệ hay sao?' Thật khó để lắng nghe khi ai đó tiêu cực đến mức ấy.",
      "ipaUs": "/aɪ rɪˈmembər wʌn deɪ aɪ sed tuː hɜːr ɪts ɑːkˈtoʊbər fɜːrst təˈdeɪ ænd ʃiː sed aɪ noʊ ˈɪznt ɪt ˈdredfl ɪts hɑːrd tuː ˈlɪsn wen ˈsʌmbədiz ðæt ˈneɡətɪv/",
      "properNouns": [
        "October"
      ],
      "keywords": [
        "October 1",
        "dreadful",
        "hard to listen",
        "negative"
      ],
      "explanationAi": "Tính từ 'dreadful' mang sắc thái khó chịu, ghê sợ hoặc tồi tệ theo lối nói điển hình của người Anh.",
      "tokenCount": 28,
      "wordTimings": [
        {
          "word": "I",
          "start": 79.42,
          "end": 79.6
        },
        {
          "word": "remember",
          "start": 79.6,
          "end": 79.92
        },
        {
          "word": "one",
          "start": 79.92,
          "end": 80.08
        },
        {
          "word": "day,",
          "start": 80.08,
          "end": 80.24
        },
        {
          "word": "I",
          "start": 80.24,
          "end": 80.32
        },
        {
          "word": "said",
          "start": 80.32,
          "end": 80.48
        },
        {
          "word": "to",
          "start": 80.48,
          "end": 80.64
        },
        {
          "word": "her,",
          "start": 80.64,
          "end": 81.28
        },
        {
          "word": "\"It's",
          "start": 81.28,
          "end": 81.44
        },
        {
          "word": "October",
          "start": 81.44,
          "end": 81.8
        },
        {
          "word": "1",
          "start": 81.8,
          "end": 82.16
        },
        {
          "word": "today,\"",
          "start": 82.16,
          "end": 82.48
        },
        {
          "word": "and",
          "start": 82.48,
          "end": 82.56
        },
        {
          "word": "she",
          "start": 82.56,
          "end": 82.72
        },
        {
          "word": "said,",
          "start": 82.72,
          "end": 82.88
        },
        {
          "word": "\"I",
          "start": 82.88,
          "end": 83.04
        },
        {
          "word": "know,",
          "start": 83.04,
          "end": 83.28
        },
        {
          "word": "isn't",
          "start": 83.28,
          "end": 83.44
        },
        {
          "word": "it",
          "start": 83.44,
          "end": 84.84
        },
        {
          "word": "dreadful?\"",
          "start": 84.84,
          "end": 87.12
        },
        {
          "word": "It's",
          "start": 87.12,
          "end": 87.36
        },
        {
          "word": "hard",
          "start": 87.36,
          "end": 87.6
        },
        {
          "word": "to",
          "start": 87.6,
          "end": 87.76
        },
        {
          "word": "listen",
          "start": 87.76,
          "end": 88.08
        },
        {
          "word": "when",
          "start": 88.08,
          "end": 88.24
        },
        {
          "word": "somebody's",
          "start": 88.24,
          "end": 88.72
        },
        {
          "word": "that",
          "start": 88.72,
          "end": 88.96
        },
        {
          "word": "negative.",
          "start": 88.96,
          "end": 89.75
        }
      ]
    },
    {
      "orderIndex": 13,
      "startTime": 90.83,
      "endTime": 98.66,
      "text": "And another form of negativity, complaining. Well, this is the national art of the U.K. It's our national sport.",
      "translationVi": "Và một dạng tiêu cực khác nữa: Than phiền. Chà, đây chính là môn nghệ thuật quốc gia của Vương quốc Anh. Đó là môn thể thao dân tộc của chúng tôi.",
      "ipaUs": "/ænd əˈnʌðər fɔːrm əv ˌneɡəˈtɪvəti kəmˈpleɪnɪŋ wel ðɪs ɪz ðə ˈnæʃnəl ɑːrt əv ðə juː keɪ ɪts ˈaʊər ˈnæʃnəl spɔːrt/",
      "properNouns": [
        "U.K."
      ],
      "keywords": [
        "form of negativity",
        "complaining",
        "national art",
        "national sport"
      ],
      "explanationAi": "Julian tự trào văn hóa Anh bằng cách ví von thói than vãn (complaining) như 'national art' hay 'national sport'.",
      "tokenCount": 19,
      "wordTimings": [
        {
          "word": "And",
          "start": 90.83,
          "end": 91.12
        },
        {
          "word": "another",
          "start": 91.12,
          "end": 91.52
        },
        {
          "word": "form",
          "start": 91.52,
          "end": 91.76
        },
        {
          "word": "of",
          "start": 91.76,
          "end": 91.84
        },
        {
          "word": "negativity,",
          "start": 91.84,
          "end": 92.56
        },
        {
          "word": "complaining.",
          "start": 92.56,
          "end": 93.6
        },
        {
          "word": "Well,",
          "start": 93.6,
          "end": 93.92
        },
        {
          "word": "this",
          "start": 93.92,
          "end": 94.24
        },
        {
          "word": "is",
          "start": 94.24,
          "end": 94.48
        },
        {
          "word": "the",
          "start": 94.48,
          "end": 94.8
        },
        {
          "word": "national",
          "start": 94.8,
          "end": 95.6
        },
        {
          "word": "art",
          "start": 95.6,
          "end": 96
        },
        {
          "word": "of",
          "start": 96,
          "end": 96.24
        },
        {
          "word": "the",
          "start": 96.24,
          "end": 96.4
        },
        {
          "word": "U.K.",
          "start": 96.4,
          "end": 97.52
        },
        {
          "word": "It's",
          "start": 97.52,
          "end": 98
        },
        {
          "word": "our",
          "start": 98,
          "end": 98.08
        },
        {
          "word": "national",
          "start": 98.08,
          "end": 98.48
        },
        {
          "word": "sport.",
          "start": 98.48,
          "end": 98.66
        }
      ]
    },
    {
      "orderIndex": 14,
      "startTime": 98.78,
      "endTime": 107.33,
      "text": "We complain about the weather, sport, about politics, about everything, but actually, complaining is viral misery. It's not spreading sunshine and lightness in the world.",
      "translationVi": "Chúng tôi ca thán về thời tiết, thể thao, chính trị, về đủ mọi thứ trên đời, nhưng thực ra thói than vãn là sự khốn khổ dễ lây lan. Nó không hề gieo rắc ánh nắng hay niềm hân hoan cho thế giới.",
      "ipaUs": "/wiː kəmˈpleɪn əˈbaʊt ðə ˈweðər spɔːrt əˈbaʊt ˈpɑːlətɪks əˈbaʊt ˈevriθɪŋ bʌt ˈæktʃuəli kəmˈpleɪnɪŋ ɪz ˈvaɪrəl ˈmɪzəri ɪts nɑːt ˈspredɪŋ ˈsʌnʃaɪn ænd ˈlaɪtnəs ɪn ðə wɜːrld/",
      "properNouns": [],
      "keywords": [
        "complain about",
        "viral misery",
        "spreading sunshine",
        "lightness"
      ],
      "explanationAi": "Cụm 'viral misery' (nỗi đau khổ lây lan như virus) đối lập với 'spreading sunshine and lightness' (lan tỏa sự tươi sáng và nhẹ nhõm).",
      "tokenCount": 25,
      "wordTimings": [
        {
          "word": "We",
          "start": 98.78,
          "end": 98.99
        },
        {
          "word": "complain",
          "start": 98.99,
          "end": 99.2
        },
        {
          "word": "about",
          "start": 99.2,
          "end": 99.44
        },
        {
          "word": "the",
          "start": 99.44,
          "end": 99.52
        },
        {
          "word": "weather,",
          "start": 99.52,
          "end": 100.16
        },
        {
          "word": "sport,",
          "start": 100.16,
          "end": 100.56
        },
        {
          "word": "about",
          "start": 100.56,
          "end": 100.72
        },
        {
          "word": "politics,",
          "start": 100.72,
          "end": 101.2
        },
        {
          "word": "about",
          "start": 101.2,
          "end": 101.44
        },
        {
          "word": "everything,",
          "start": 101.44,
          "end": 102
        },
        {
          "word": "but",
          "start": 102,
          "end": 102.16
        },
        {
          "word": "actually,",
          "start": 102.16,
          "end": 102.48
        },
        {
          "word": "complaining",
          "start": 102.48,
          "end": 102.96
        },
        {
          "word": "is",
          "start": 102.96,
          "end": 103.12
        },
        {
          "word": "viral",
          "start": 103.12,
          "end": 103.6
        },
        {
          "word": "misery.",
          "start": 103.6,
          "end": 104.56
        },
        {
          "word": "It's",
          "start": 104.56,
          "end": 104.8
        },
        {
          "word": "not",
          "start": 104.8,
          "end": 104.96
        },
        {
          "word": "spreading",
          "start": 104.96,
          "end": 105.36
        },
        {
          "word": "sunshine",
          "start": 105.36,
          "end": 105.92
        },
        {
          "word": "and",
          "start": 105.92,
          "end": 106.08
        },
        {
          "word": "lightness",
          "start": 106.08,
          "end": 106.48
        },
        {
          "word": "in",
          "start": 106.48,
          "end": 106.64
        },
        {
          "word": "the",
          "start": 106.64,
          "end": 106.72
        },
        {
          "word": "world.",
          "start": 106.72,
          "end": 107.33
        }
      ]
    },
    {
      "orderIndex": 15,
      "startTime": 108.19,
      "endTime": 115.32,
      "text": "Excuses. We've all met this guy. Maybe we've all been this guy. Some people have a blamethrower.",
      "translationVi": "Bào chữa. Tất cả chúng ta đều từng gặp kiểu người này. Có lẽ tất cả chúng ta cũng từng là người như thế. Một số người sở hữu một 'khẩu súng phun lỗi'.",
      "ipaUs": "/ɪkˈskjuːsɪz wiːv ɔːl met ðɪs ɡaɪ ˈmeɪbi wiːv ɔːl biːn ðɪs ɡaɪ sʌm ˈpiːpl hæv ə ˈbleɪmθroʊər/",
      "properNouns": [],
      "keywords": [
        "excuses",
        "met this guy",
        "blamethrower"
      ],
      "explanationAi": "'Blamethrower' là từ ghép sáng tạo hài hước (nhại theo 'flamethrower' - súng phun lửa), chỉ người luôn trút mọi tội lỗi lên đầu người khác.",
      "tokenCount": 17,
      "wordTimings": [
        {
          "word": "Excuses.",
          "start": 108.19,
          "end": 110.08
        },
        {
          "word": "We've",
          "start": 110.08,
          "end": 110.32
        },
        {
          "word": "all",
          "start": 110.32,
          "end": 110.64
        },
        {
          "word": "met",
          "start": 110.64,
          "end": 110.88
        },
        {
          "word": "this",
          "start": 110.88,
          "end": 111.04
        },
        {
          "word": "guy.",
          "start": 111.04,
          "end": 111.36
        },
        {
          "word": "Maybe",
          "start": 111.36,
          "end": 111.84
        },
        {
          "word": "we've",
          "start": 111.84,
          "end": 112
        },
        {
          "word": "all",
          "start": 112,
          "end": 112.16
        },
        {
          "word": "been",
          "start": 112.16,
          "end": 112.4
        },
        {
          "word": "this",
          "start": 112.4,
          "end": 112.64
        },
        {
          "word": "guy.",
          "start": 112.64,
          "end": 112.88
        },
        {
          "word": "Some",
          "start": 112.88,
          "end": 113.12
        },
        {
          "word": "people",
          "start": 113.12,
          "end": 113.68
        },
        {
          "word": "have",
          "start": 113.68,
          "end": 113.92
        },
        {
          "word": "a",
          "start": 113.92,
          "end": 114.62
        },
        {
          "word": "blamethrower.",
          "start": 114.62,
          "end": 115.32
        }
      ]
    },
    {
      "orderIndex": 16,
      "startTime": 115.49,
      "endTime": 122.42,
      "text": "They just pass it on to everybody else and don't take responsibility for their actions, and again, hard to listen to somebody who is being like that.",
      "translationVi": "Họ chỉ biết đùn đẩy trách nhiệm sang mọi người xung quanh mà không chịu nhận trách nhiệm cho hành vi của mình, và một lần nữa, thật khó để lắng nghe một người như vậy.",
      "ipaUs": "/ðeɪ dʒʌst pæs ɪt ɑːn tuː ˈevribədi els ænd doʊnt teɪk rɪˌspɑːnsəˈbɪləti fɔːr ðer ˈækʃnz ænd əˈɡen hɑːrd tuː ˈlɪsn tuː ˈsʌmbədi huː ɪz ˈbiːɪŋ laɪk ðæt/",
      "properNouns": [],
      "keywords": [
        "pass it on",
        "take responsibility",
        "actions",
        "hard to listen"
      ],
      "explanationAi": "'Pass it on' (đùn đẩy) và 'take responsibility for actions' (chịu trách nhiệm về hành động) là các diễn đạt thiết yếu về trách nhiệm cá nhân.",
      "tokenCount": 27,
      "wordTimings": [
        {
          "word": "They",
          "start": 115.49,
          "end": 115.68
        },
        {
          "word": "just",
          "start": 115.68,
          "end": 116.32
        },
        {
          "word": "pass",
          "start": 116.32,
          "end": 116.64
        },
        {
          "word": "it",
          "start": 116.64,
          "end": 116.8
        },
        {
          "word": "on",
          "start": 116.8,
          "end": 116.88
        },
        {
          "word": "to",
          "start": 116.88,
          "end": 117.12
        },
        {
          "word": "everybody",
          "start": 117.12,
          "end": 117.52
        },
        {
          "word": "else",
          "start": 117.52,
          "end": 117.68
        },
        {
          "word": "and",
          "start": 117.68,
          "end": 117.84
        },
        {
          "word": "don't",
          "start": 117.84,
          "end": 118
        },
        {
          "word": "take",
          "start": 118,
          "end": 118.24
        },
        {
          "word": "responsibility",
          "start": 118.24,
          "end": 118.88
        },
        {
          "word": "for",
          "start": 118.88,
          "end": 119.04
        },
        {
          "word": "their",
          "start": 119.04,
          "end": 119.2
        },
        {
          "word": "actions,",
          "start": 119.2,
          "end": 119.52
        },
        {
          "word": "and",
          "start": 119.52,
          "end": 119.6
        },
        {
          "word": "again,",
          "start": 119.6,
          "end": 119.92
        },
        {
          "word": "hard",
          "start": 119.92,
          "end": 120.16
        },
        {
          "word": "to",
          "start": 120.16,
          "end": 120.32
        },
        {
          "word": "listen",
          "start": 120.32,
          "end": 120.48
        },
        {
          "word": "to",
          "start": 120.48,
          "end": 120.64
        },
        {
          "word": "somebody",
          "start": 120.64,
          "end": 120.96
        },
        {
          "word": "who",
          "start": 120.96,
          "end": 121.04
        },
        {
          "word": "is",
          "start": 121.04,
          "end": 121.12
        },
        {
          "word": "being",
          "start": 121.12,
          "end": 121.36
        },
        {
          "word": "like",
          "start": 121.36,
          "end": 121.6
        },
        {
          "word": "that.",
          "start": 121.6,
          "end": 122.42
        }
      ]
    },
    {
      "orderIndex": 17,
      "startTime": 122.54,
      "endTime": 130.5,
      "text": "Penultimate, the sixth of the seven, embroidery, exaggeration. It demeans our language, actually, sometimes.",
      "translationVi": "Áp chót, điều thứ sáu trong bảy tật xấu: Thêu dệt, phóng đại. Đôi khi nó thực sự làm hạ thấp và tầm thường hóa ngôn ngữ của chúng ta.",
      "ipaUs": "/pɪˈnʌltɪmət ðə sɪksθ əv ðə ˈsevn ɪmˈbrɔɪdəri ɪɡˌzædʒəˈreɪʃn ɪt dɪˈmiːnz ˈaʊər ˈlæŋɡwɪdʒ ˈæktʃuəli ˈsʌmtaɪmz/",
      "properNouns": [],
      "keywords": [
        "penultimate",
        "embroidery",
        "exaggeration",
        "demeans our language"
      ],
      "explanationAi": "'Penultimate' nghĩa là vị trí kế chót (thứ 6/7). 'Embroidery' ẩn dụ cho việc thêu hoa dệt gấm, phóng đại sự việc quá mức.",
      "tokenCount": 14,
      "wordTimings": [
        {
          "word": "Penultimate,",
          "start": 122.54,
          "end": 123.2
        },
        {
          "word": "the",
          "start": 123.2,
          "end": 123.4
        },
        {
          "word": "sixth",
          "start": 123.4,
          "end": 123.6
        },
        {
          "word": "of",
          "start": 123.6,
          "end": 123.76
        },
        {
          "word": "the",
          "start": 123.76,
          "end": 123.84
        },
        {
          "word": "seven,",
          "start": 123.84,
          "end": 124.72
        },
        {
          "word": "embroidery,",
          "start": 124.72,
          "end": 126.84
        },
        {
          "word": "exaggeration.",
          "start": 126.84,
          "end": 128.4
        },
        {
          "word": "It",
          "start": 128.4,
          "end": 128.56
        },
        {
          "word": "demeans",
          "start": 128.56,
          "end": 128.96
        },
        {
          "word": "our",
          "start": 128.96,
          "end": 129.12
        },
        {
          "word": "language,",
          "start": 129.12,
          "end": 129.52
        },
        {
          "word": "actually,",
          "start": 129.52,
          "end": 129.92
        },
        {
          "word": "sometimes.",
          "start": 129.92,
          "end": 130.5
        }
      ]
    },
    {
      "orderIndex": 18,
      "startTime": 130.62,
      "endTime": 144.15,
      "text": "For example, if I see something that really is awesome, what do I call it? And then, of course, this exaggeration becomes lying, and we don't want to listen to people we know are lying to us.",
      "translationVi": "Chẳng hạn, nếu tôi nhìn thấy thứ gì đó thực sự tuyệt đỉnh, tôi sẽ gọi nó là gì đây? Và rồi dĩ nhiên, sự phóng đại này sẽ biến thành dối trá, và chúng ta không hề muốn lắng nghe những kẻ mà ta biết là đang lừa dối mình.",
      "ipaUs": "/fɔːr ɪɡˈzæmpl ɪf aɪ siː ˈsʌmθɪŋ ðæt ˈrɪəli ɪz ˈɔːsəm wʌt duː aɪ kɔːl ɪt ænd ðen əv kɔːrs ðɪs ɪɡˌzædʒəˈreɪʃn bɪˈkʌmz ˈlaɪɪŋ ænd wiː doʊnt wɑːnt tuː ˈlɪsn tuː ˈpiːpl wiː noʊ ɑːr ˈlaɪɪŋ tuː ʌs/",
      "properNouns": [],
      "keywords": [
        "really is awesome",
        "exaggeration",
        "becomes lying",
        "lying to us"
      ],
      "explanationAi": "Julian phê phán việc lạm dụng những từ cảm thán như 'awesome' làm chai sạn ngôn từ, dẫn đến sự thiếu trung thực.",
      "tokenCount": 37,
      "wordTimings": [
        {
          "word": "For",
          "start": 130.62,
          "end": 130.72
        },
        {
          "word": "example,",
          "start": 130.72,
          "end": 131.2
        },
        {
          "word": "if",
          "start": 131.2,
          "end": 131.36
        },
        {
          "word": "I",
          "start": 131.36,
          "end": 131.44
        },
        {
          "word": "see",
          "start": 131.44,
          "end": 131.68
        },
        {
          "word": "something",
          "start": 131.68,
          "end": 132
        },
        {
          "word": "that",
          "start": 132,
          "end": 132.24
        },
        {
          "word": "really",
          "start": 132.24,
          "end": 132.56
        },
        {
          "word": "is",
          "start": 132.56,
          "end": 132.96
        },
        {
          "word": "awesome,",
          "start": 132.96,
          "end": 133.84
        },
        {
          "word": "what",
          "start": 133.84,
          "end": 134
        },
        {
          "word": "do",
          "start": 134,
          "end": 134.08
        },
        {
          "word": "I",
          "start": 134.08,
          "end": 134.24
        },
        {
          "word": "call",
          "start": 134.24,
          "end": 134.48
        },
        {
          "word": "it?",
          "start": 134.48,
          "end": 137.84
        },
        {
          "word": "And",
          "start": 137.84,
          "end": 138
        },
        {
          "word": "then,",
          "start": 138,
          "end": 138.16
        },
        {
          "word": "of",
          "start": 138.16,
          "end": 138.24
        },
        {
          "word": "course,",
          "start": 138.24,
          "end": 138.48
        },
        {
          "word": "this",
          "start": 138.48,
          "end": 138.72
        },
        {
          "word": "exaggeration",
          "start": 138.72,
          "end": 139.52
        },
        {
          "word": "becomes",
          "start": 139.52,
          "end": 140
        },
        {
          "word": "lying,",
          "start": 140,
          "end": 140.56
        },
        {
          "word": "and",
          "start": 140.56,
          "end": 141.28
        },
        {
          "word": "we",
          "start": 141.28,
          "end": 141.44
        },
        {
          "word": "don't",
          "start": 141.44,
          "end": 141.6
        },
        {
          "word": "want",
          "start": 141.6,
          "end": 141.76
        },
        {
          "word": "to",
          "start": 141.76,
          "end": 141.84
        },
        {
          "word": "listen",
          "start": 141.84,
          "end": 142.08
        },
        {
          "word": "to",
          "start": 142.08,
          "end": 142.16
        },
        {
          "word": "people",
          "start": 142.16,
          "end": 142.4
        },
        {
          "word": "we",
          "start": 142.4,
          "end": 142.48
        },
        {
          "word": "know",
          "start": 142.48,
          "end": 142.64
        },
        {
          "word": "are",
          "start": 142.64,
          "end": 142.72
        },
        {
          "word": "lying",
          "start": 142.72,
          "end": 143.04
        },
        {
          "word": "to",
          "start": 143.04,
          "end": 143.2
        },
        {
          "word": "us.",
          "start": 143.2,
          "end": 144.15
        }
      ]
    },
    {
      "orderIndex": 19,
      "startTime": 144.32,
      "endTime": 154.5,
      "text": "And finally, dogmatism. The confusion of facts with opinions. When those two things get conflated, you're listening into the wind.",
      "translationVi": "Và cuối cùng: Tính giáo điều. Sự nhầm lẫn giữa sự thật khách quan và ý kiến chủ quan. Khi hai điều đó bị đánh đồng, bạn giống như đang lắng nghe vào hư không.",
      "ipaUs": "/ænd ˈfaɪnəli ˈdɔːɡmətɪzəm ðə kənˈfjuːʒn əv fækts wɪð əˈpɪnjənz wen ðoʊz tuː θɪŋz ɡet kənˈfleɪtɪd jʊər ˈlɪsnɪŋ ˈɪntuː ðə wɪnd/",
      "properNouns": [],
      "keywords": [
        "dogmatism",
        "confusion of facts",
        "opinions",
        "conflated",
        "listening into the wind"
      ],
      "explanationAi": "'Conflate' có nghĩa là gộp chung hoặc đánh đồng hai khái niệm khác nhau. 'Listening into the wind' diễn tả việc lắng nghe vô nghĩa, trôi tuột.",
      "tokenCount": 20,
      "wordTimings": [
        {
          "word": "And",
          "start": 144.32,
          "end": 144.48
        },
        {
          "word": "finally,",
          "start": 144.48,
          "end": 145.6
        },
        {
          "word": "dogmatism.",
          "start": 145.6,
          "end": 147.6
        },
        {
          "word": "The",
          "start": 147.6,
          "end": 147.76
        },
        {
          "word": "confusion",
          "start": 147.76,
          "end": 148.48
        },
        {
          "word": "of",
          "start": 148.48,
          "end": 148.72
        },
        {
          "word": "facts",
          "start": 148.72,
          "end": 149.84
        },
        {
          "word": "with",
          "start": 149.84,
          "end": 150.08
        },
        {
          "word": "opinions.",
          "start": 150.08,
          "end": 151.2
        },
        {
          "word": "When",
          "start": 151.2,
          "end": 151.36
        },
        {
          "word": "those",
          "start": 151.36,
          "end": 151.6
        },
        {
          "word": "two",
          "start": 151.6,
          "end": 151.76
        },
        {
          "word": "things",
          "start": 151.76,
          "end": 152
        },
        {
          "word": "get",
          "start": 152,
          "end": 152.24
        },
        {
          "word": "conflated,",
          "start": 152.24,
          "end": 153.44
        },
        {
          "word": "you're",
          "start": 153.44,
          "end": 153.6
        },
        {
          "word": "listening",
          "start": 153.6,
          "end": 153.92
        },
        {
          "word": "into",
          "start": 153.92,
          "end": 154.16
        },
        {
          "word": "the",
          "start": 154.16,
          "end": 154.24
        },
        {
          "word": "wind.",
          "start": 154.24,
          "end": 154.5
        }
      ]
    },
    {
      "orderIndex": 20,
      "startTime": 154.62,
      "endTime": 160.42,
      "text": "You know, somebody is bombarding you with their opinions as if they were true. It's difficult to listen to that.",
      "translationVi": "Bạn biết đấy, một người nào đó liên tục oanh tạc bạn bằng các ý kiến cá nhân cứ như thể chúng là chân lý. Rất khó chịu khi phải lắng nghe điều đó.",
      "ipaUs": "/juː noʊ ˈsʌmbədi ɪz bɑːmˈbɑːrdɪŋ juː wɪð ðer əˈpɪnjənz æz ɪf ðeɪ wɜːr truː ɪts ˈdɪfɪkəlt tuː ˈlɪsn tuː ðæt/",
      "properNouns": [],
      "keywords": [
        "bombarding you",
        "opinions",
        "as if they were true",
        "difficult to listen"
      ],
      "explanationAi": "'Bombard someone with something' là ẩn dụ quân sự miêu tả việc dồn dập áp đặt quan điểm khiến người đối diện ngột ngạt.",
      "tokenCount": 20,
      "wordTimings": [
        {
          "word": "You",
          "start": 154.62,
          "end": 154.71
        },
        {
          "word": "know,",
          "start": 154.71,
          "end": 154.8
        },
        {
          "word": "somebody",
          "start": 154.8,
          "end": 155.12
        },
        {
          "word": "is",
          "start": 155.12,
          "end": 155.2
        },
        {
          "word": "bombarding",
          "start": 155.2,
          "end": 155.76
        },
        {
          "word": "you",
          "start": 155.76,
          "end": 155.92
        },
        {
          "word": "with",
          "start": 155.92,
          "end": 156.08
        },
        {
          "word": "their",
          "start": 156.08,
          "end": 156.24
        },
        {
          "word": "opinions",
          "start": 156.24,
          "end": 156.64
        },
        {
          "word": "as",
          "start": 156.64,
          "end": 156.88
        },
        {
          "word": "if",
          "start": 156.88,
          "end": 156.96
        },
        {
          "word": "they",
          "start": 156.96,
          "end": 157.04
        },
        {
          "word": "were",
          "start": 157.04,
          "end": 157.2
        },
        {
          "word": "true.",
          "start": 157.2,
          "end": 157.92
        },
        {
          "word": "It's",
          "start": 157.92,
          "end": 158.16
        },
        {
          "word": "difficult",
          "start": 158.16,
          "end": 158.56
        },
        {
          "word": "to",
          "start": 158.56,
          "end": 158.72
        },
        {
          "word": "listen",
          "start": 158.72,
          "end": 159.36
        },
        {
          "word": "to",
          "start": 159.36,
          "end": 159.52
        },
        {
          "word": "that.",
          "start": 159.52,
          "end": 160.42
        }
      ]
    },
    {
      "orderIndex": 21,
      "startTime": 160.54,
      "endTime": 170.15,
      "text": "So here they are, seven deadly sins of speaking. These are things I think we need to avoid. But is there a positive way to think about this? Yes, there is.",
      "translationVi": "Đó chính là bảy tật xấu chết người trong giao tiếp. Đây là những điều tôi cho rằng chúng ta cần tránh. Nhưng liệu có cách tiếp cận tích cực hơn về vấn đề này không? Chắc chắn là có.",
      "ipaUs": "/soʊ hɪr ðeɪ ɑːr ˈsevn ˈdedli sɪnz əv ˈspiːkɪŋ ðiːz ɑːr θɪŋz aɪ θɪŋk wiː niːd tuː əˈvɔɪd bʌt ɪz ðer ə ˈpɑːzətɪv weɪ tuː θɪŋk əˈbaʊt ðɪs jes ðer ɪz/",
      "properNouns": [],
      "keywords": [
        "seven deadly sins",
        "need to avoid",
        "positive way",
        "yes there is"
      ],
      "explanationAi": "Julian chuyển đổi mạch diễn thuyết từ phê phán 7 tật xấu sang xây dựng giải pháp tích cực.",
      "tokenCount": 31,
      "wordTimings": [
        {
          "word": "So",
          "start": 160.54,
          "end": 160.64
        },
        {
          "word": "here",
          "start": 160.64,
          "end": 160.88
        },
        {
          "word": "they",
          "start": 160.88,
          "end": 161.04
        },
        {
          "word": "are,",
          "start": 161.04,
          "end": 161.68
        },
        {
          "word": "seven",
          "start": 161.68,
          "end": 162.48
        },
        {
          "word": "deadly",
          "start": 162.48,
          "end": 162.8
        },
        {
          "word": "sins",
          "start": 162.8,
          "end": 163.12
        },
        {
          "word": "of",
          "start": 163.12,
          "end": 163.2
        },
        {
          "word": "speaking.",
          "start": 163.2,
          "end": 163.76
        },
        {
          "word": "These",
          "start": 163.76,
          "end": 164
        },
        {
          "word": "are",
          "start": 164,
          "end": 164.08
        },
        {
          "word": "things",
          "start": 164.08,
          "end": 164.48
        },
        {
          "word": "I",
          "start": 164.48,
          "end": 164.64
        },
        {
          "word": "think",
          "start": 164.64,
          "end": 164.88
        },
        {
          "word": "we",
          "start": 164.88,
          "end": 165.04
        },
        {
          "word": "need",
          "start": 165.04,
          "end": 165.2
        },
        {
          "word": "to",
          "start": 165.2,
          "end": 165.44
        },
        {
          "word": "avoid.",
          "start": 165.44,
          "end": 166.32
        },
        {
          "word": "But",
          "start": 166.32,
          "end": 166.48
        },
        {
          "word": "is",
          "start": 166.48,
          "end": 166.64
        },
        {
          "word": "there",
          "start": 166.64,
          "end": 166.72
        },
        {
          "word": "a",
          "start": 166.72,
          "end": 166.8
        },
        {
          "word": "positive",
          "start": 166.8,
          "end": 167.6
        },
        {
          "word": "way",
          "start": 167.6,
          "end": 167.76
        },
        {
          "word": "to",
          "start": 167.76,
          "end": 167.92
        },
        {
          "word": "think",
          "start": 167.92,
          "end": 168.08
        },
        {
          "word": "about",
          "start": 168.08,
          "end": 168.32
        },
        {
          "word": "this?",
          "start": 168.32,
          "end": 169.04
        },
        {
          "word": "Yes,",
          "start": 169.04,
          "end": 169.28
        },
        {
          "word": "there",
          "start": 169.28,
          "end": 169.52
        },
        {
          "word": "is.",
          "start": 169.52,
          "end": 170.15
        }
      ]
    },
    {
      "orderIndex": 22,
      "startTime": 170.3,
      "endTime": 181.77,
      "text": "I'd like to suggest that there are four really powerful cornerstones, foundations, that we can stand on if we want our speech to be powerful and to make change in the world.",
      "translationVi": "Tôi muốn gợi ý rằng có bốn nền tảng, bốn trụ cột vô cùng vững chắc mà chúng ta có thể dựa vào nếu muốn lời nói của mình tràn đầy uy lực và tạo ra sự thay đổi cho thế giới.",
      "ipaUs": "/aɪd laɪk tuː səɡˈdʒest ðæt ðer ɑːr fɔːr ˈrɪəli ˈpaʊərfl ˈkɔːrnərstoʊnz faʊnˈdeɪʃnz ðæt wiː kæn stænd ɑːn ɪf wiː wɑːnt ˈaʊər spiːtʃ tuː biː ˈpaʊərfl ænd tuː meɪk tʃeɪndʒ ɪn ðə wɜːrld/",
      "properNouns": [],
      "keywords": [
        "cornerstones",
        "foundations",
        "stand on",
        "make change"
      ],
      "explanationAi": "'Cornerstone' và 'foundation' là các ẩn dụ kiến trúc chỉ nền móng thiết yếu để xây dựng một phong cách giao tiếp thuyết phục.",
      "tokenCount": 32,
      "wordTimings": [
        {
          "word": "I'd",
          "start": 170.3,
          "end": 170.56
        },
        {
          "word": "like",
          "start": 170.56,
          "end": 170.72
        },
        {
          "word": "to",
          "start": 170.72,
          "end": 171.12
        },
        {
          "word": "suggest",
          "start": 171.12,
          "end": 171.6
        },
        {
          "word": "that",
          "start": 171.6,
          "end": 171.76
        },
        {
          "word": "there",
          "start": 171.76,
          "end": 171.92
        },
        {
          "word": "are",
          "start": 171.92,
          "end": 172.08
        },
        {
          "word": "four",
          "start": 172.08,
          "end": 172.48
        },
        {
          "word": "really",
          "start": 172.48,
          "end": 172.88
        },
        {
          "word": "powerful",
          "start": 172.88,
          "end": 173.84
        },
        {
          "word": "cornerstones,",
          "start": 173.84,
          "end": 174.64
        },
        {
          "word": "foundations,",
          "start": 174.64,
          "end": 175.92
        },
        {
          "word": "that",
          "start": 175.92,
          "end": 176.08
        },
        {
          "word": "we",
          "start": 176.08,
          "end": 176.24
        },
        {
          "word": "can",
          "start": 176.24,
          "end": 176.4
        },
        {
          "word": "stand",
          "start": 176.4,
          "end": 176.8
        },
        {
          "word": "on",
          "start": 176.8,
          "end": 177.2
        },
        {
          "word": "if",
          "start": 177.2,
          "end": 177.36
        },
        {
          "word": "we",
          "start": 177.36,
          "end": 177.44
        },
        {
          "word": "want",
          "start": 177.44,
          "end": 177.68
        },
        {
          "word": "our",
          "start": 177.68,
          "end": 177.84
        },
        {
          "word": "speech",
          "start": 177.84,
          "end": 178.48
        },
        {
          "word": "to",
          "start": 178.48,
          "end": 178.64
        },
        {
          "word": "be",
          "start": 178.64,
          "end": 178.88
        },
        {
          "word": "powerful",
          "start": 178.88,
          "end": 179.76
        },
        {
          "word": "and",
          "start": 179.76,
          "end": 179.92
        },
        {
          "word": "to",
          "start": 179.92,
          "end": 180.08
        },
        {
          "word": "make",
          "start": 180.08,
          "end": 180.32
        },
        {
          "word": "change",
          "start": 180.32,
          "end": 180.64
        },
        {
          "word": "in",
          "start": 180.64,
          "end": 180.72
        },
        {
          "word": "the",
          "start": 180.72,
          "end": 180.88
        },
        {
          "word": "world.",
          "start": 180.88,
          "end": 181.77
        }
      ]
    },
    {
      "orderIndex": 23,
      "startTime": 182.14,
      "endTime": 190.82,
      "text": "Fortunately, these things spell a word. The word is \"hail,\" and it has a great definition as well. I'm not talking about the stuff that falls from the sky and hits you on the head.",
      "translationVi": "Thật may mắn, bốn yếu tố này ghép lại thành một từ. Từ đó là 'hail' (hoan nghênh), và bản thân nó cũng có một định nghĩa tuyệt vời. Tôi không nói về những hạt mưa đá rơi từ trên trời xuống đầu bạn đâu nhé.",
      "ipaUs": "/ˈfɔːrtʃənətli ðiːz θɪŋz spel ə wɜːrd ðə wɜːrd ɪz heɪl ænd ɪt hæz ə ɡreɪt ˌdefɪˈnɪʃn æz wel aɪm nɑːt ˈtɔːkɪŋ əˈbaʊt ðə stʌf ðæt fɔːlz frʌm ðə skaɪ ænd hɪts juː ɑːn ðə hed/",
      "properNouns": [
        "HAIL"
      ],
      "keywords": [
        "spell a word",
        "hail",
        "definition",
        "falls from the sky"
      ],
      "explanationAi": "Julian chơi chữ thú vị giữa danh từ 'hail' (mưa đá) và động từ 'hail' (hoan nghênh, chào đón nồng nhiệt).",
      "tokenCount": 35,
      "wordTimings": [
        {
          "word": "Fortunately,",
          "start": 182.14,
          "end": 182.96
        },
        {
          "word": "these",
          "start": 182.96,
          "end": 183.12
        },
        {
          "word": "things",
          "start": 183.12,
          "end": 183.36
        },
        {
          "word": "spell",
          "start": 183.36,
          "end": 183.68
        },
        {
          "word": "a",
          "start": 183.68,
          "end": 183.76
        },
        {
          "word": "word.",
          "start": 183.76,
          "end": 184.48
        },
        {
          "word": "The",
          "start": 184.48,
          "end": 184.64
        },
        {
          "word": "word",
          "start": 184.64,
          "end": 184.88
        },
        {
          "word": "is",
          "start": 184.88,
          "end": 185.04
        },
        {
          "word": "\"hail,\"",
          "start": 185.04,
          "end": 185.52
        },
        {
          "word": "and",
          "start": 185.52,
          "end": 185.6
        },
        {
          "word": "it",
          "start": 185.6,
          "end": 185.76
        },
        {
          "word": "has",
          "start": 185.76,
          "end": 185.92
        },
        {
          "word": "a",
          "start": 185.92,
          "end": 186
        },
        {
          "word": "great",
          "start": 186,
          "end": 186.16
        },
        {
          "word": "definition",
          "start": 186.16,
          "end": 186.96
        },
        {
          "word": "as",
          "start": 186.96,
          "end": 187.12
        },
        {
          "word": "well.",
          "start": 187.12,
          "end": 187.52
        },
        {
          "word": "I'm",
          "start": 187.52,
          "end": 187.68
        },
        {
          "word": "not",
          "start": 187.68,
          "end": 187.84
        },
        {
          "word": "talking",
          "start": 187.84,
          "end": 188.08
        },
        {
          "word": "about",
          "start": 188.08,
          "end": 188.24
        },
        {
          "word": "the",
          "start": 188.24,
          "end": 188.4
        },
        {
          "word": "stuff",
          "start": 188.4,
          "end": 188.56
        },
        {
          "word": "that",
          "start": 188.56,
          "end": 188.8
        },
        {
          "word": "falls",
          "start": 188.8,
          "end": 189.04
        },
        {
          "word": "from",
          "start": 189.04,
          "end": 189.2
        },
        {
          "word": "the",
          "start": 189.2,
          "end": 189.28
        },
        {
          "word": "sky",
          "start": 189.28,
          "end": 189.52
        },
        {
          "word": "and",
          "start": 189.52,
          "end": 189.68
        },
        {
          "word": "hits",
          "start": 189.68,
          "end": 189.92
        },
        {
          "word": "you",
          "start": 189.92,
          "end": 190.08
        },
        {
          "word": "on",
          "start": 190.08,
          "end": 190.16
        },
        {
          "word": "the",
          "start": 190.16,
          "end": 190.24
        },
        {
          "word": "head.",
          "start": 190.24,
          "end": 190.82
        }
      ]
    },
    {
      "orderIndex": 24,
      "startTime": 190.94,
      "endTime": 201.94,
      "text": "I'm talking about this definition, to greet or acclaim enthusiastically, which is how I think our words will be received if we stand on these four things. So what do they stand for? See if you can guess.",
      "translationVi": "Tôi đang nói về định nghĩa này: chào đón hoặc tán dương một cách nhiệt thành, đó cũng chính là cách mà lời nói của chúng ta sẽ được đón nhận nếu ta đứng vững trên bốn nền tảng này. Vậy chúng viết tắt cho điều gì? Hãy thử đoán xem nhé.",
      "ipaUs": "/aɪm ˈtɔːkɪŋ əˈbaʊt ðɪs ˌdefɪˈnɪʃn tuː ɡriːt ɔːr əˈkleɪm ɪnˌθuːziˈæstɪkli wɪtʃ ɪz haʊ aɪ θɪŋk ˈaʊər wɜːrdz wɪl biː rɪˈsiːvd ɪf wiː stænd ɑːn ðiːz fɔːr θɪŋz soʊ wʌt duː ðeɪ stænd fɔːr siː ɪf juː kæn ɡes/",
      "properNouns": [],
      "keywords": [
        "definition",
        "greet or acclaim",
        "enthusiastically",
        "stand for"
      ],
      "explanationAi": "Cụm 'acclaim enthusiastically' giải thích tầng nghĩa tích cực của từ 'hail', biểu thị sự đón nhận nồng nhiệt từ người nghe.",
      "tokenCount": 38,
      "wordTimings": [
        {
          "word": "I'm",
          "start": 190.94,
          "end": 191.12
        },
        {
          "word": "talking",
          "start": 191.12,
          "end": 191.36
        },
        {
          "word": "about",
          "start": 191.36,
          "end": 191.52
        },
        {
          "word": "this",
          "start": 191.52,
          "end": 191.76
        },
        {
          "word": "definition,",
          "start": 191.76,
          "end": 192.32
        },
        {
          "word": "to",
          "start": 192.32,
          "end": 193.04
        },
        {
          "word": "greet",
          "start": 193.04,
          "end": 193.36
        },
        {
          "word": "or",
          "start": 193.36,
          "end": 193.52
        },
        {
          "word": "acclaim",
          "start": 193.52,
          "end": 194.08
        },
        {
          "word": "enthusiastically,",
          "start": 194.08,
          "end": 194.96
        },
        {
          "word": "which",
          "start": 194.96,
          "end": 195.12
        },
        {
          "word": "is",
          "start": 195.12,
          "end": 195.52
        },
        {
          "word": "how",
          "start": 195.52,
          "end": 195.57
        },
        {
          "word": "I",
          "start": 195.57,
          "end": 195.63
        },
        {
          "word": "think",
          "start": 195.63,
          "end": 195.68
        },
        {
          "word": "our",
          "start": 195.68,
          "end": 195.84
        },
        {
          "word": "words",
          "start": 195.84,
          "end": 196.08
        },
        {
          "word": "will",
          "start": 196.08,
          "end": 196.24
        },
        {
          "word": "be",
          "start": 196.24,
          "end": 196.4
        },
        {
          "word": "received",
          "start": 196.4,
          "end": 197.28
        },
        {
          "word": "if",
          "start": 197.28,
          "end": 197.44
        },
        {
          "word": "we",
          "start": 197.44,
          "end": 197.6
        },
        {
          "word": "stand",
          "start": 197.6,
          "end": 197.84
        },
        {
          "word": "on",
          "start": 197.84,
          "end": 198
        },
        {
          "word": "these",
          "start": 198,
          "end": 198.16
        },
        {
          "word": "four",
          "start": 198.16,
          "end": 198.4
        },
        {
          "word": "things.",
          "start": 198.4,
          "end": 198.64
        },
        {
          "word": "So",
          "start": 198.64,
          "end": 198.72
        },
        {
          "word": "what",
          "start": 198.72,
          "end": 198.88
        },
        {
          "word": "do",
          "start": 198.88,
          "end": 199.04
        },
        {
          "word": "they",
          "start": 199.04,
          "end": 199.2
        },
        {
          "word": "stand",
          "start": 199.2,
          "end": 199.44
        },
        {
          "word": "for?",
          "start": 199.44,
          "end": 200.48
        },
        {
          "word": "See",
          "start": 200.48,
          "end": 200.64
        },
        {
          "word": "if",
          "start": 200.64,
          "end": 200.8
        },
        {
          "word": "you",
          "start": 200.8,
          "end": 200.88
        },
        {
          "word": "can",
          "start": 200.88,
          "end": 201.04
        },
        {
          "word": "guess.",
          "start": 201.04,
          "end": 201.94
        }
      ]
    },
    {
      "orderIndex": 25,
      "startTime": 202.14,
      "endTime": 208.17,
      "text": "The H, honesty, of course, being true in what you say, being straight and clear.",
      "translationVi": "Chữ H, chính là Honesty (Sự chân thành), dĩ nhiên rồi: luôn nói đúng sự thật, thẳng thắn và rõ ràng.",
      "ipaUs": "/ðiː eɪtʃ ˈɑːnəsti əv kɔːrs ˈbiːɪŋ truː ɪn wʌt juː seɪ ˈbiːɪŋ streɪt ænd klɪr/",
      "properNouns": [
        "H",
        "Honesty"
      ],
      "keywords": [
        "honesty",
        "being true",
        "straight and clear"
      ],
      "explanationAi": "'Honesty' là chữ cái đầu tiên của mô hình HAIL, định nghĩa ngắn gọn là 'straight and clear' (ngay thẳng và sáng tỏ).",
      "tokenCount": 15,
      "wordTimings": [
        {
          "word": "The",
          "start": 202.14,
          "end": 202.48
        },
        {
          "word": "H,",
          "start": 202.48,
          "end": 203.36
        },
        {
          "word": "honesty,",
          "start": 203.36,
          "end": 204
        },
        {
          "word": "of",
          "start": 204,
          "end": 204.16
        },
        {
          "word": "course,",
          "start": 204.16,
          "end": 205.52
        },
        {
          "word": "being",
          "start": 205.52,
          "end": 205.76
        },
        {
          "word": "true",
          "start": 205.76,
          "end": 206.16
        },
        {
          "word": "in",
          "start": 206.16,
          "end": 206.24
        },
        {
          "word": "what",
          "start": 206.24,
          "end": 206.4
        },
        {
          "word": "you",
          "start": 206.4,
          "end": 206.56
        },
        {
          "word": "say,",
          "start": 206.56,
          "end": 206.72
        },
        {
          "word": "being",
          "start": 206.72,
          "end": 206.96
        },
        {
          "word": "straight",
          "start": 206.96,
          "end": 207.28
        },
        {
          "word": "and",
          "start": 207.28,
          "end": 207.44
        },
        {
          "word": "clear.",
          "start": 207.44,
          "end": 208.17
        }
      ]
    },
    {
      "orderIndex": 26,
      "startTime": 208.29,
      "endTime": 217.36,
      "text": "The A is authenticity, just being yourself. A friend of mine described it as standing in your own truth, which I think is a lovely way to put it.",
      "translationVi": "Chữ A là Authenticity (Tính chân thực), đơn giản là hãy là chính mình. Một người bạn của tôi đã miêu tả điều đó là 'đứng vững trong sự thật của chính bạn', một cách diễn đạt vô cùng tinh tế.",
      "ipaUs": "/ðiː eɪ ɪz ˌɔːθenˈtɪsəti dʒʌst ˈbiːɪŋ jʊərˈself ə frend əv maɪn dɪˈskraɪbd ɪt æz ˈstændɪŋ ɪn jʊər oʊn truːθ wɪtʃ aɪ θɪŋk ɪz ə ˈlʌvli weɪ tuː pʊt ɪt/",
      "properNouns": [
        "A",
        "Authenticity"
      ],
      "keywords": [
        "authenticity",
        "being yourself",
        "standing in your own truth",
        "lovely way to put it"
      ],
      "explanationAi": "'Standing in your own truth' là cách nói thi vị về việc sống thật và tự tin với bản ngã độc bản của chính mình.",
      "tokenCount": 29,
      "wordTimings": [
        {
          "word": "The",
          "start": 208.29,
          "end": 208.56
        },
        {
          "word": "A",
          "start": 208.56,
          "end": 208.88
        },
        {
          "word": "is",
          "start": 208.88,
          "end": 209.04
        },
        {
          "word": "authenticity,",
          "start": 209.04,
          "end": 210.56
        },
        {
          "word": "just",
          "start": 210.56,
          "end": 211.2
        },
        {
          "word": "being",
          "start": 211.2,
          "end": 211.44
        },
        {
          "word": "yourself.",
          "start": 211.44,
          "end": 212.4
        },
        {
          "word": "A",
          "start": 212.4,
          "end": 212.48
        },
        {
          "word": "friend",
          "start": 212.48,
          "end": 212.72
        },
        {
          "word": "of",
          "start": 212.72,
          "end": 212.8
        },
        {
          "word": "mine",
          "start": 212.8,
          "end": 213.04
        },
        {
          "word": "described",
          "start": 213.04,
          "end": 213.44
        },
        {
          "word": "it",
          "start": 213.44,
          "end": 213.6
        },
        {
          "word": "as",
          "start": 213.6,
          "end": 213.84
        },
        {
          "word": "standing",
          "start": 213.84,
          "end": 214.32
        },
        {
          "word": "in",
          "start": 214.32,
          "end": 214.48
        },
        {
          "word": "your",
          "start": 214.48,
          "end": 214.64
        },
        {
          "word": "own",
          "start": 214.64,
          "end": 214.88
        },
        {
          "word": "truth,",
          "start": 214.88,
          "end": 215.36
        },
        {
          "word": "which",
          "start": 215.36,
          "end": 215.52
        },
        {
          "word": "I",
          "start": 215.52,
          "end": 215.6
        },
        {
          "word": "think",
          "start": 215.6,
          "end": 215.76
        },
        {
          "word": "is",
          "start": 215.76,
          "end": 215.92
        },
        {
          "word": "a",
          "start": 215.92,
          "end": 216
        },
        {
          "word": "lovely",
          "start": 216,
          "end": 216.24
        },
        {
          "word": "way",
          "start": 216.24,
          "end": 216.4
        },
        {
          "word": "to",
          "start": 216.4,
          "end": 216.56
        },
        {
          "word": "put",
          "start": 216.56,
          "end": 216.8
        },
        {
          "word": "it.",
          "start": 216.8,
          "end": 217.36
        }
      ]
    },
    {
      "orderIndex": 27,
      "startTime": 217.48,
      "endTime": 223.84,
      "text": "The I is integrity, being your word, actually doing what you say, and being somebody people can trust.",
      "translationVi": "Chữ I là Integrity (Sự chính trực), giữ đúng lời hứa, thực sự làm những gì bạn nói và trở thành người mà mọi người có thể tin cậy.",
      "ipaUs": "/ðiː aɪ ɪz ɪnˈteɡrəti ˈbiːɪŋ jʊər wɜːrd ˈæktʃuəli ˈduːɪŋ wʌt juː seɪ ænd ˈbiːɪŋ ˈsʌmbədi ˈpiːpl kæn trʌst/",
      "properNouns": [
        "I",
        "Integrity"
      ],
      "keywords": [
        "integrity",
        "being your word",
        "doing what you say",
        "trust"
      ],
      "explanationAi": "'Being your word' nghĩa là lời nói đi đôi với việc làm, phẩm chất cốt lõi của uy tín và sự chính trực.",
      "tokenCount": 18,
      "wordTimings": [
        {
          "word": "The",
          "start": 217.48,
          "end": 217.68
        },
        {
          "word": "I",
          "start": 217.68,
          "end": 218
        },
        {
          "word": "is",
          "start": 218,
          "end": 218.24
        },
        {
          "word": "integrity,",
          "start": 218.24,
          "end": 219.68
        },
        {
          "word": "being",
          "start": 219.68,
          "end": 219.92
        },
        {
          "word": "your",
          "start": 219.92,
          "end": 220.08
        },
        {
          "word": "word,",
          "start": 220.08,
          "end": 220.32
        },
        {
          "word": "actually",
          "start": 220.32,
          "end": 220.64
        },
        {
          "word": "doing",
          "start": 220.64,
          "end": 220.88
        },
        {
          "word": "what",
          "start": 220.88,
          "end": 221.12
        },
        {
          "word": "you",
          "start": 221.12,
          "end": 221.28
        },
        {
          "word": "say,",
          "start": 221.28,
          "end": 221.76
        },
        {
          "word": "and",
          "start": 221.76,
          "end": 221.92
        },
        {
          "word": "being",
          "start": 221.92,
          "end": 222.16
        },
        {
          "word": "somebody",
          "start": 222.16,
          "end": 222.48
        },
        {
          "word": "people",
          "start": 222.48,
          "end": 222.72
        },
        {
          "word": "can",
          "start": 222.72,
          "end": 222.96
        },
        {
          "word": "trust.",
          "start": 222.96,
          "end": 223.84
        }
      ]
    },
    {
      "orderIndex": 28,
      "startTime": 224.22,
      "endTime": 232.58,
      "text": "And the L is love. I don't mean romantic love, but I do mean wishing people well, for two reasons.",
      "translationVi": "Và chữ L là Love (Lòng trắc ẩn). Tôi không ám chỉ tình yêu đôi lứa lãng mạn, mà là thực tâm mong cầu điều tốt lành cho mọi người, vì hai lý do.",
      "ipaUs": "/ænd ðiː el ɪz lʌv aɪ doʊnt miːn roʊˈmæntɪk lʌv bʌt aɪ duː miːn ˈwɪʃɪŋ ˈpiːpl wel fɔːr tuː ˈriːznz/",
      "properNouns": [
        "L",
        "Love"
      ],
      "keywords": [
        "love",
        "romantic love",
        "wishing people well",
        "two reasons"
      ],
      "explanationAi": "Julian định nghĩa 'Love' trong giao tiếp là thiện ý hướng thiện (wishing people well) thay vì tình cảm lãng mạn thông thường.",
      "tokenCount": 20,
      "wordTimings": [
        {
          "word": "And",
          "start": 224.22,
          "end": 224.48
        },
        {
          "word": "the",
          "start": 224.48,
          "end": 224.72
        },
        {
          "word": "L",
          "start": 224.72,
          "end": 225.6
        },
        {
          "word": "is",
          "start": 225.6,
          "end": 225.84
        },
        {
          "word": "love.",
          "start": 225.84,
          "end": 227.2
        },
        {
          "word": "I",
          "start": 227.2,
          "end": 227.36
        },
        {
          "word": "don't",
          "start": 227.36,
          "end": 227.52
        },
        {
          "word": "mean",
          "start": 227.52,
          "end": 227.68
        },
        {
          "word": "romantic",
          "start": 227.68,
          "end": 228.24
        },
        {
          "word": "love,",
          "start": 228.24,
          "end": 229.28
        },
        {
          "word": "but",
          "start": 229.28,
          "end": 229.44
        },
        {
          "word": "I",
          "start": 229.44,
          "end": 229.52
        },
        {
          "word": "do",
          "start": 229.52,
          "end": 229.68
        },
        {
          "word": "mean",
          "start": 229.68,
          "end": 229.92
        },
        {
          "word": "wishing",
          "start": 229.92,
          "end": 230.24
        },
        {
          "word": "people",
          "start": 230.24,
          "end": 230.64
        },
        {
          "word": "well,",
          "start": 230.64,
          "end": 232.08
        },
        {
          "word": "for",
          "start": 232.08,
          "end": 232.24
        },
        {
          "word": "two",
          "start": 232.24,
          "end": 232.4
        },
        {
          "word": "reasons.",
          "start": 232.4,
          "end": 232.58
        }
      ]
    },
    {
      "orderIndex": 29,
      "startTime": 232.7,
      "endTime": 241.85,
      "text": "First of all, I think absolute honesty may not be what we want. I mean, my goodness, you look ugly this morning. Perhaps that's not necessary.",
      "translationVi": "Trước hết, tôi nghĩ sự thành thật tuyệt đối có lẽ không phải là điều chúng ta mong muốn. Ý tôi là: 'Trời đất ơi, sáng nay trông bạn xấu xí thế.' Có lẽ điều đó là không cần thiết.",
      "ipaUs": "/fɜːrst əv ɔːl aɪ θɪŋk ˈæbsəluːt ˈɑːnəsti meɪ nɑːt biː wʌt wiː wɑːnt aɪ miːn maɪ ˈɡʊdnəs juː lʊk ˈʌɡli ðɪs ˈmɔːrnɪŋ pərˈhæps ðæts nɑːt ˈnesəseri/",
      "properNouns": [],
      "keywords": [
        "absolute honesty",
        "my goodness",
        "look ugly",
        "not necessary"
      ],
      "explanationAi": "Ví dụ hóm hỉnh 'my goodness, you look ugly this morning' cho thấy sự thật thà trần trụi nếu thiếu vắng lòng trắc ẩn sẽ trở thành sự tàn nhẫn.",
      "tokenCount": 26,
      "wordTimings": [
        {
          "word": "First",
          "start": 232.7,
          "end": 232.96
        },
        {
          "word": "of",
          "start": 232.96,
          "end": 233.12
        },
        {
          "word": "all,",
          "start": 233.12,
          "end": 233.28
        },
        {
          "word": "I",
          "start": 233.28,
          "end": 233.36
        },
        {
          "word": "think",
          "start": 233.36,
          "end": 233.84
        },
        {
          "word": "absolute",
          "start": 233.84,
          "end": 234.4
        },
        {
          "word": "honesty",
          "start": 234.4,
          "end": 234.88
        },
        {
          "word": "may",
          "start": 234.88,
          "end": 235.04
        },
        {
          "word": "not",
          "start": 235.04,
          "end": 235.2
        },
        {
          "word": "be",
          "start": 235.2,
          "end": 235.36
        },
        {
          "word": "what",
          "start": 235.36,
          "end": 235.52
        },
        {
          "word": "we",
          "start": 235.52,
          "end": 235.6
        },
        {
          "word": "want.",
          "start": 235.6,
          "end": 235.84
        },
        {
          "word": "I",
          "start": 235.84,
          "end": 235.92
        },
        {
          "word": "mean,",
          "start": 235.92,
          "end": 236.08
        },
        {
          "word": "my",
          "start": 236.08,
          "end": 236.24
        },
        {
          "word": "goodness,",
          "start": 236.24,
          "end": 236.56
        },
        {
          "word": "you",
          "start": 236.56,
          "end": 236.72
        },
        {
          "word": "look",
          "start": 236.72,
          "end": 236.88
        },
        {
          "word": "ugly",
          "start": 236.88,
          "end": 237.2
        },
        {
          "word": "this",
          "start": 237.2,
          "end": 237.36
        },
        {
          "word": "morning.",
          "start": 237.36,
          "end": 238.84
        },
        {
          "word": "Perhaps",
          "start": 238.84,
          "end": 240
        },
        {
          "word": "that's",
          "start": 240,
          "end": 240.24
        },
        {
          "word": "not",
          "start": 240.24,
          "end": 240.48
        },
        {
          "word": "necessary.",
          "start": 240.48,
          "end": 241.85
        }
      ]
    },
    {
      "orderIndex": 30,
      "startTime": 242.02,
      "endTime": 254.81,
      "text": "Tempered with love, of course, honesty is a great thing. But also, if you're really wishing somebody well, it's very hard to judge them at the same time. I'm not even sure you can do those two things simultaneously.",
      "translationVi": "Khi được dung hòa với lòng trắc ẩn, lòng chân thành là một điều tuyệt vời. Nhưng hơn thế, nếu bạn thực tâm cầu chúc điều tốt lành cho ai đó, bạn rất khó lòng phán xét họ cùng một lúc. Tôi thậm chí không tin bạn có thể làm đồng thời hai việc đó.",
      "ipaUs": "/ˈtempərd wɪð lʌv əv kɔːrs ˈɑːnəsti ɪz ə ɡreɪt θɪŋ bʌt ˈɔːlsoʊ ɪf jʊər ˈrɪəli ˈwɪʃɪŋ ˈsʌmbədi wel ɪts ˈveri hɑːrd tuː dʒʌdʒ ðem æt ðə seɪm taɪm aɪm nɑːt ˈiːvn ʃʊr juː kæn duː ðoʊz tuː θɪŋz ˌsaɪmlˈteɪniəsli/",
      "properNouns": [],
      "keywords": [
        "tempered with love",
        "honesty",
        "judge them",
        "simultaneously"
      ],
      "explanationAi": "'Tempered with' nghĩa là được tiết chế hoặc dung hòa. Trạng từ 'simultaneously' nhấn mạnh tính bất khả thi khi vừa muốn điều tốt đẹp lại vừa phán xét ai đó.",
      "tokenCount": 39,
      "wordTimings": [
        {
          "word": "Tempered",
          "start": 242.02,
          "end": 242.8
        },
        {
          "word": "with",
          "start": 242.8,
          "end": 243.04
        },
        {
          "word": "love,",
          "start": 243.04,
          "end": 243.44
        },
        {
          "word": "of",
          "start": 243.44,
          "end": 243.52
        },
        {
          "word": "course,",
          "start": 243.52,
          "end": 243.76
        },
        {
          "word": "honesty",
          "start": 243.76,
          "end": 244.32
        },
        {
          "word": "is",
          "start": 244.32,
          "end": 244.4
        },
        {
          "word": "a",
          "start": 244.4,
          "end": 244.48
        },
        {
          "word": "great",
          "start": 244.48,
          "end": 244.8
        },
        {
          "word": "thing.",
          "start": 244.8,
          "end": 245.44
        },
        {
          "word": "But",
          "start": 245.44,
          "end": 245.68
        },
        {
          "word": "also,",
          "start": 245.68,
          "end": 246.32
        },
        {
          "word": "if",
          "start": 246.32,
          "end": 246.48
        },
        {
          "word": "you're",
          "start": 246.48,
          "end": 246.8
        },
        {
          "word": "really",
          "start": 246.8,
          "end": 247.12
        },
        {
          "word": "wishing",
          "start": 247.12,
          "end": 247.44
        },
        {
          "word": "somebody",
          "start": 247.44,
          "end": 247.84
        },
        {
          "word": "well,",
          "start": 247.84,
          "end": 248.64
        },
        {
          "word": "it's",
          "start": 248.64,
          "end": 248.88
        },
        {
          "word": "very",
          "start": 248.88,
          "end": 249.12
        },
        {
          "word": "hard",
          "start": 249.12,
          "end": 249.36
        },
        {
          "word": "to",
          "start": 249.36,
          "end": 249.52
        },
        {
          "word": "judge",
          "start": 249.52,
          "end": 249.76
        },
        {
          "word": "them",
          "start": 249.76,
          "end": 249.92
        },
        {
          "word": "at",
          "start": 249.92,
          "end": 250.08
        },
        {
          "word": "the",
          "start": 250.08,
          "end": 250.16
        },
        {
          "word": "same",
          "start": 250.16,
          "end": 250.4
        },
        {
          "word": "time.",
          "start": 250.4,
          "end": 251.28
        },
        {
          "word": "I'm",
          "start": 251.28,
          "end": 251.52
        },
        {
          "word": "not",
          "start": 251.52,
          "end": 251.68
        },
        {
          "word": "even",
          "start": 251.68,
          "end": 251.84
        },
        {
          "word": "sure",
          "start": 251.84,
          "end": 252.08
        },
        {
          "word": "you",
          "start": 252.08,
          "end": 252.16
        },
        {
          "word": "can",
          "start": 252.16,
          "end": 252.32
        },
        {
          "word": "do",
          "start": 252.32,
          "end": 252.48
        },
        {
          "word": "those",
          "start": 252.48,
          "end": 252.72
        },
        {
          "word": "two",
          "start": 252.72,
          "end": 252.88
        },
        {
          "word": "things",
          "start": 252.88,
          "end": 253.6
        },
        {
          "word": "simultaneously.",
          "start": 253.6,
          "end": 254.81
        }
      ]
    },
    {
      "orderIndex": 31,
      "startTime": 255.21,
      "endTime": 262.5,
      "text": "So hail. Also, now that's what you say, and it's like the old song, it is what you say, it's also the way that you say it.",
      "translationVi": "Đó là mô hình HAIL. Ngoài ra, đó mới chỉ là nội dung bạn nói; và như câu hát xưa: quan trọng là điều bạn nói, nhưng cũng cốt ở cách bạn nói ra điều đó.",
      "ipaUs": "/soʊ heɪl ˈɔːlsoʊ naʊ ðæts wʌt juː seɪ ænd ɪts laɪk ði oʊld sɔːŋ ɪt ɪz wʌt juː seɪ ɪts ˈɔːlsoʊ ðə weɪ ðæt juː seɪ ɪt/",
      "properNouns": [
        "HAIL"
      ],
      "keywords": [
        "hail",
        "what you say",
        "old song",
        "the way that you say it"
      ],
      "explanationAi": "Julian chuyển chủ đề từ nội dung thông điệp (what you say) sang hình thức và kỹ thuật truyền tải âm thanh (how you say it).",
      "tokenCount": 27,
      "wordTimings": [
        {
          "word": "So",
          "start": 255.21,
          "end": 255.6
        },
        {
          "word": "hail.",
          "start": 255.6,
          "end": 257.04
        },
        {
          "word": "Also,",
          "start": 257.04,
          "end": 257.52
        },
        {
          "word": "now",
          "start": 257.52,
          "end": 257.68
        },
        {
          "word": "that's",
          "start": 257.68,
          "end": 258
        },
        {
          "word": "what",
          "start": 258,
          "end": 258.24
        },
        {
          "word": "you",
          "start": 258.24,
          "end": 258.4
        },
        {
          "word": "say,",
          "start": 258.4,
          "end": 258.56
        },
        {
          "word": "and",
          "start": 258.56,
          "end": 258.72
        },
        {
          "word": "it's",
          "start": 258.72,
          "end": 258.88
        },
        {
          "word": "like",
          "start": 258.88,
          "end": 259.04
        },
        {
          "word": "the",
          "start": 259.04,
          "end": 259.12
        },
        {
          "word": "old",
          "start": 259.12,
          "end": 259.36
        },
        {
          "word": "song,",
          "start": 259.36,
          "end": 259.6
        },
        {
          "word": "it",
          "start": 259.6,
          "end": 259.76
        },
        {
          "word": "is",
          "start": 259.76,
          "end": 259.92
        },
        {
          "word": "what",
          "start": 259.92,
          "end": 260.08
        },
        {
          "word": "you",
          "start": 260.08,
          "end": 260.24
        },
        {
          "word": "say,",
          "start": 260.24,
          "end": 260.48
        },
        {
          "word": "it's",
          "start": 260.48,
          "end": 260.64
        },
        {
          "word": "also",
          "start": 260.64,
          "end": 261.04
        },
        {
          "word": "the",
          "start": 261.04,
          "end": 261.2
        },
        {
          "word": "way",
          "start": 261.2,
          "end": 261.36
        },
        {
          "word": "that",
          "start": 261.36,
          "end": 261.52
        },
        {
          "word": "you",
          "start": 261.52,
          "end": 261.76
        },
        {
          "word": "say",
          "start": 261.76,
          "end": 261.92
        },
        {
          "word": "it.",
          "start": 261.92,
          "end": 262.5
        }
      ]
    },
    {
      "orderIndex": 32,
      "startTime": 262.62,
      "endTime": 269.46,
      "text": "You have an amazing toolbox. This instrument is incredible, and yet this is a toolbox that very few people have ever opened.",
      "translationVi": "Bạn đang sở hữu một hộp dụng cụ đáng kinh ngạc. Loại nhạc cụ này quả là phi thường, vậy mà đây lại là chiếc hộp dụng cụ mà hiếm ai từng mở ra.",
      "ipaUs": "/juː hæv ən əˈmeɪzɪŋ ˈtuːlbɑːks ðɪs ˈɪnstrəmənt ɪz ɪnˈkredəbl ænd jet ðɪs ɪz ə ˈtuːlbɑːks ðæt ˈveri fjuː ˈpiːpl hæv ˈevər ˈoʊpənd/",
      "properNouns": [],
      "keywords": [
        "amazing toolbox",
        "instrument",
        "incredible",
        "ever opened"
      ],
      "explanationAi": "'Toolbox' là hình ảnh ẩn dụ cho tập hợp các kỹ thuật điều khiển giọng nói (register, timbre, prosody, pace, pitch, volume).",
      "tokenCount": 22,
      "wordTimings": [
        {
          "word": "You",
          "start": 262.62,
          "end": 262.72
        },
        {
          "word": "have",
          "start": 262.72,
          "end": 262.96
        },
        {
          "word": "an",
          "start": 262.96,
          "end": 263.2
        },
        {
          "word": "amazing",
          "start": 263.2,
          "end": 263.76
        },
        {
          "word": "toolbox.",
          "start": 263.76,
          "end": 264.32
        },
        {
          "word": "This",
          "start": 264.32,
          "end": 264.64
        },
        {
          "word": "instrument",
          "start": 264.64,
          "end": 265.12
        },
        {
          "word": "is",
          "start": 265.12,
          "end": 265.28
        },
        {
          "word": "incredible,",
          "start": 265.28,
          "end": 266.24
        },
        {
          "word": "and",
          "start": 266.24,
          "end": 266.4
        },
        {
          "word": "yet",
          "start": 266.4,
          "end": 266.56
        },
        {
          "word": "this",
          "start": 266.56,
          "end": 266.72
        },
        {
          "word": "is",
          "start": 266.72,
          "end": 266.8
        },
        {
          "word": "a",
          "start": 266.8,
          "end": 266.96
        },
        {
          "word": "toolbox",
          "start": 266.96,
          "end": 267.36
        },
        {
          "word": "that",
          "start": 267.36,
          "end": 267.6
        },
        {
          "word": "very",
          "start": 267.6,
          "end": 267.84
        },
        {
          "word": "few",
          "start": 267.84,
          "end": 268
        },
        {
          "word": "people",
          "start": 268,
          "end": 268.24
        },
        {
          "word": "have",
          "start": 268.24,
          "end": 268.4
        },
        {
          "word": "ever",
          "start": 268.4,
          "end": 268.72
        },
        {
          "word": "opened.",
          "start": 268.72,
          "end": 269.46
        }
      ]
    },
    {
      "orderIndex": 33,
      "startTime": 269.58,
      "endTime": 278.18,
      "text": "I'd like to have a little rummage in there with you now and just pull a few tools out that you might like to take away and play with, which will increase the power of your speaking.",
      "translationVi": "Bây giờ tôi muốn cùng các bạn lục lọi một chút vào trong chiếc hộp đó, và lôi ra vài món công cụ mà các bạn có thể mang về trải nghiệm, giúp gia tăng uy lực cho giọng nói của mình.",
      "ipaUs": "/aɪd laɪk tuː hæv ə ˈlɪtl ˈrʌmɪdʒ ɪn ðer wɪð juː naʊ ænd dʒʌst pʊl ə fjuː tuːlz aʊt ðæt juː maɪt laɪk tuː teɪk əˈweɪ ænd pleɪ wɪð wɪtʃ wɪl ɪnˈkriːs ðə ˈpaʊər əv jʊər ˈspiːkɪŋ/",
      "properNouns": [],
      "keywords": [
        "rummage",
        "pull a few tools out",
        "play with",
        "increase the power"
      ],
      "explanationAi": "'Have a little rummage' là cụm từ rất đặc trưng của tiếng Anh-Anh, nghĩa là lục tìm, xới tìm đồ vật trong một không gian chứa.",
      "tokenCount": 37,
      "wordTimings": [
        {
          "word": "I'd",
          "start": 269.58,
          "end": 269.68
        },
        {
          "word": "like",
          "start": 269.68,
          "end": 269.84
        },
        {
          "word": "to",
          "start": 269.84,
          "end": 269.92
        },
        {
          "word": "have",
          "start": 269.92,
          "end": 270.08
        },
        {
          "word": "a",
          "start": 270.08,
          "end": 270.16
        },
        {
          "word": "little",
          "start": 270.16,
          "end": 270.32
        },
        {
          "word": "rummage",
          "start": 270.32,
          "end": 270.72
        },
        {
          "word": "in",
          "start": 270.72,
          "end": 270.88
        },
        {
          "word": "there",
          "start": 270.88,
          "end": 271.36
        },
        {
          "word": "with",
          "start": 271.36,
          "end": 271.52
        },
        {
          "word": "you",
          "start": 271.52,
          "end": 271.6
        },
        {
          "word": "now",
          "start": 271.6,
          "end": 271.76
        },
        {
          "word": "and",
          "start": 271.76,
          "end": 271.84
        },
        {
          "word": "just",
          "start": 271.84,
          "end": 272
        },
        {
          "word": "pull",
          "start": 272,
          "end": 272.16
        },
        {
          "word": "a",
          "start": 272.16,
          "end": 272.24
        },
        {
          "word": "few",
          "start": 272.24,
          "end": 272.48
        },
        {
          "word": "tools",
          "start": 272.48,
          "end": 272.8
        },
        {
          "word": "out",
          "start": 272.8,
          "end": 273.04
        },
        {
          "word": "that",
          "start": 273.04,
          "end": 273.2
        },
        {
          "word": "you",
          "start": 273.2,
          "end": 273.28
        },
        {
          "word": "might",
          "start": 273.28,
          "end": 273.44
        },
        {
          "word": "like",
          "start": 273.44,
          "end": 273.68
        },
        {
          "word": "to",
          "start": 273.68,
          "end": 273.76
        },
        {
          "word": "take",
          "start": 273.76,
          "end": 274
        },
        {
          "word": "away",
          "start": 274,
          "end": 274.24
        },
        {
          "word": "and",
          "start": 274.24,
          "end": 274.32
        },
        {
          "word": "play",
          "start": 274.32,
          "end": 274.56
        },
        {
          "word": "with,",
          "start": 274.56,
          "end": 275.28
        },
        {
          "word": "which",
          "start": 275.28,
          "end": 275.52
        },
        {
          "word": "will",
          "start": 275.52,
          "end": 275.68
        },
        {
          "word": "increase",
          "start": 275.68,
          "end": 276
        },
        {
          "word": "the",
          "start": 276,
          "end": 276.08
        },
        {
          "word": "power",
          "start": 276.08,
          "end": 276.32
        },
        {
          "word": "of",
          "start": 276.32,
          "end": 276.48
        },
        {
          "word": "your",
          "start": 276.48,
          "end": 276.64
        },
        {
          "word": "speaking.",
          "start": 276.64,
          "end": 278.18
        }
      ]
    },
    {
      "orderIndex": 34,
      "startTime": 278.3,
      "endTime": 286.1,
      "text": "Register, for example. Now, falsetto register may not be very useful most of the time, but there's a register in between.",
      "translationVi": "Chẳng hạn như Âm vực (Register). Âm vực giả thanh (falsetto) có thể không hữu ích lắm trong hầu hết các trường hợp, nhưng vẫn có khoảng âm vực ở giữa.",
      "ipaUs": "/ˈredʒɪstər fɔːr ɪɡˈzæmpl naʊ fɔːlˈsetoʊ ˈredʒɪstər meɪ nɑːt biː ˈveri ˈjuːsfl moʊst əv ðə taɪm bʌt ðerz ə ˈredʒɪstər ɪn bɪˈtwiːn/",
      "properNouns": [],
      "keywords": [
        "register",
        "falsetto register",
        "useful",
        "in between"
      ],
      "explanationAi": "'Register' trong thanh nhạc và ngữ âm học chỉ âm vực hoặc quãng giọng. 'Falsetto' là giọng gió, giọng giả thanh ở nốt cao.",
      "tokenCount": 21,
      "wordTimings": [
        {
          "word": "Register,",
          "start": 278.3,
          "end": 278.8
        },
        {
          "word": "for",
          "start": 278.8,
          "end": 278.96
        },
        {
          "word": "example.",
          "start": 278.96,
          "end": 279.92
        },
        {
          "word": "Now,",
          "start": 279.92,
          "end": 280.4
        },
        {
          "word": "falsetto",
          "start": 280.4,
          "end": 281.04
        },
        {
          "word": "register",
          "start": 281.04,
          "end": 281.52
        },
        {
          "word": "may",
          "start": 281.52,
          "end": 281.76
        },
        {
          "word": "not",
          "start": 281.76,
          "end": 281.92
        },
        {
          "word": "be",
          "start": 281.92,
          "end": 282.08
        },
        {
          "word": "very",
          "start": 282.08,
          "end": 282.32
        },
        {
          "word": "useful",
          "start": 282.32,
          "end": 282.88
        },
        {
          "word": "most",
          "start": 282.88,
          "end": 283.12
        },
        {
          "word": "of",
          "start": 283.12,
          "end": 283.28
        },
        {
          "word": "the",
          "start": 283.28,
          "end": 283.36
        },
        {
          "word": "time,",
          "start": 283.36,
          "end": 284.24
        },
        {
          "word": "but",
          "start": 284.24,
          "end": 284.56
        },
        {
          "word": "there's",
          "start": 284.56,
          "end": 284.8
        },
        {
          "word": "a",
          "start": 284.8,
          "end": 284.88
        },
        {
          "word": "register",
          "start": 284.88,
          "end": 285.44
        },
        {
          "word": "in",
          "start": 285.44,
          "end": 285.6
        },
        {
          "word": "between.",
          "start": 285.6,
          "end": 286.1
        }
      ]
    },
    {
      "orderIndex": 35,
      "startTime": 286.22,
      "endTime": 291.14,
      "text": "I'm not going to get very technical about this for any of you who are voice coaches. You can locate your voice, however.",
      "translationVi": "Tôi sẽ không đi quá sâu vào khía cạnh học thuật cho những ai ở đây là huấn luyện viên thanh nhạc. Tuy nhiên, bạn hoàn toàn có thể định vị giọng nói của mình.",
      "ipaUs": "/aɪm nɑːt ˈɡoʊɪŋ tuː ɡet ˈveri ˈteknɪkl əˈbaʊt ðɪs fɔːr ˈeni əv juː huː ɑːr vɔɪs ˈkoʊtʃɪz juː kæn loʊˈkeɪt jʊər vɔɪs haʊˈevər/",
      "properNouns": [],
      "keywords": [
        "technical",
        "voice coaches",
        "locate your voice"
      ],
      "explanationAi": "'Voice coach' là chuyên gia huấn luyện phát âm và ngữ điệu. 'Locate your voice' nghĩa là nhận biết vị trí đặt âm thanh trong cơ thể.",
      "tokenCount": 23,
      "wordTimings": [
        {
          "word": "I'm",
          "start": 286.22,
          "end": 286.32
        },
        {
          "word": "not",
          "start": 286.32,
          "end": 286.48
        },
        {
          "word": "going",
          "start": 286.48,
          "end": 286.56
        },
        {
          "word": "to",
          "start": 286.56,
          "end": 286.64
        },
        {
          "word": "get",
          "start": 286.64,
          "end": 286.8
        },
        {
          "word": "very",
          "start": 286.8,
          "end": 286.96
        },
        {
          "word": "technical",
          "start": 286.96,
          "end": 287.28
        },
        {
          "word": "about",
          "start": 287.28,
          "end": 287.44
        },
        {
          "word": "this",
          "start": 287.44,
          "end": 287.6
        },
        {
          "word": "for",
          "start": 287.6,
          "end": 287.76
        },
        {
          "word": "any",
          "start": 287.76,
          "end": 287.92
        },
        {
          "word": "of",
          "start": 287.92,
          "end": 288
        },
        {
          "word": "you",
          "start": 288,
          "end": 288.08
        },
        {
          "word": "who",
          "start": 288.08,
          "end": 288.24
        },
        {
          "word": "are",
          "start": 288.24,
          "end": 288.32
        },
        {
          "word": "voice",
          "start": 288.32,
          "end": 288.56
        },
        {
          "word": "coaches.",
          "start": 288.56,
          "end": 289.36
        },
        {
          "word": "You",
          "start": 289.36,
          "end": 289.52
        },
        {
          "word": "can",
          "start": 289.52,
          "end": 289.68
        },
        {
          "word": "locate",
          "start": 289.68,
          "end": 290.16
        },
        {
          "word": "your",
          "start": 290.16,
          "end": 290.32
        },
        {
          "word": "voice,",
          "start": 290.32,
          "end": 290.56
        },
        {
          "word": "however.",
          "start": 290.56,
          "end": 291.14
        }
      ]
    },
    {
      "orderIndex": 36,
      "startTime": 291.26,
      "endTime": 298.81,
      "text": "So if I talk up here in my nose, you can hear the difference. If I go down here in my throat, which is where most of us speak from most of the time.",
      "translationVi": "Nếu tôi phát âm tít trên mũi thế này, các bạn có thể nghe thấy sự khác biệt. Hoặc nếu tôi hạ xuống dưới cổ họng, nơi mà hầu hết chúng ta đều phát ra âm thanh phần lớn thời gian.",
      "ipaUs": "/soʊ ɪf aɪ tɔːk ʌp hɪr ɪn maɪ noʊz juː kæn hɪr ðə ˈdɪfrəns ɪf aɪ ɡoʊ daʊn hɪr ɪn maɪ θroʊt wɪtʃ ɪz wer moʊst əv ʌs spiːk frʌm moʊst əv ðə taɪm/",
      "properNouns": [],
      "keywords": [
        "in my nose",
        "hear the difference",
        "in my throat",
        "speak from"
      ],
      "explanationAi": "Julian trực quan hóa các vị trí cộng hưởng âm thanh: giọng mũi (nasal voice) và giọng họng (throat voice).",
      "tokenCount": 34,
      "wordTimings": [
        {
          "word": "So",
          "start": 291.26,
          "end": 291.36
        },
        {
          "word": "if",
          "start": 291.36,
          "end": 291.52
        },
        {
          "word": "I",
          "start": 291.52,
          "end": 291.6
        },
        {
          "word": "talk",
          "start": 291.6,
          "end": 291.84
        },
        {
          "word": "up",
          "start": 291.84,
          "end": 292
        },
        {
          "word": "here",
          "start": 292,
          "end": 292.24
        },
        {
          "word": "in",
          "start": 292.24,
          "end": 292.32
        },
        {
          "word": "my",
          "start": 292.32,
          "end": 292.56
        },
        {
          "word": "nose,",
          "start": 292.56,
          "end": 292.96
        },
        {
          "word": "you",
          "start": 292.96,
          "end": 293.04
        },
        {
          "word": "can",
          "start": 293.04,
          "end": 293.12
        },
        {
          "word": "hear",
          "start": 293.12,
          "end": 293.36
        },
        {
          "word": "the",
          "start": 293.36,
          "end": 293.44
        },
        {
          "word": "difference.",
          "start": 293.44,
          "end": 293.76
        },
        {
          "word": "If",
          "start": 293.76,
          "end": 293.92
        },
        {
          "word": "I",
          "start": 293.92,
          "end": 294
        },
        {
          "word": "go",
          "start": 294,
          "end": 294.16
        },
        {
          "word": "down",
          "start": 294.16,
          "end": 294.4
        },
        {
          "word": "here",
          "start": 294.4,
          "end": 294.56
        },
        {
          "word": "in",
          "start": 294.56,
          "end": 294.72
        },
        {
          "word": "my",
          "start": 294.72,
          "end": 294.88
        },
        {
          "word": "throat,",
          "start": 294.88,
          "end": 295.28
        },
        {
          "word": "which",
          "start": 295.28,
          "end": 295.52
        },
        {
          "word": "is",
          "start": 295.52,
          "end": 295.6
        },
        {
          "word": "where",
          "start": 295.6,
          "end": 296.08
        },
        {
          "word": "most",
          "start": 296.08,
          "end": 296.32
        },
        {
          "word": "of",
          "start": 296.32,
          "end": 296.48
        },
        {
          "word": "us",
          "start": 296.48,
          "end": 296.64
        },
        {
          "word": "speak",
          "start": 296.64,
          "end": 296.88
        },
        {
          "word": "from",
          "start": 296.88,
          "end": 297.2
        },
        {
          "word": "most",
          "start": 297.2,
          "end": 297.52
        },
        {
          "word": "of",
          "start": 297.52,
          "end": 297.6
        },
        {
          "word": "the",
          "start": 297.6,
          "end": 297.76
        },
        {
          "word": "time.",
          "start": 297.76,
          "end": 298.81
        }
      ]
    },
    {
      "orderIndex": 37,
      "startTime": 298.96,
      "endTime": 304.58,
      "text": "But if you want weight, you need to go down here to the chest. You hear the difference?",
      "translationVi": "Nhưng nếu bạn muốn giọng nói có sức nặng và uy lực, bạn cần phải hạ sâu xuống tận lồng ngực. Các bạn có nghe thấy sự khác biệt không?",
      "ipaUs": "/bʌt ɪf juː wɑːnt weɪt juː niːd tuː ɡoʊ daʊn hɪr tuː ðə tʃest juː hɪr ðə ˈdɪfrəns/",
      "properNouns": [],
      "keywords": [
        "want weight",
        "down to the chest",
        "hear the difference"
      ],
      "explanationAi": "'Chest voice' (giọng ngực) mang lại độ trầm ấm, quyền uy và 'weight' (sức nặng tâm lý) trong nghệ thuật hùng biện.",
      "tokenCount": 18,
      "wordTimings": [
        {
          "word": "But",
          "start": 298.96,
          "end": 299.44
        },
        {
          "word": "if",
          "start": 299.44,
          "end": 299.6
        },
        {
          "word": "you",
          "start": 299.6,
          "end": 299.68
        },
        {
          "word": "want",
          "start": 299.68,
          "end": 300
        },
        {
          "word": "weight,",
          "start": 300,
          "end": 300.72
        },
        {
          "word": "you",
          "start": 300.72,
          "end": 300.88
        },
        {
          "word": "need",
          "start": 300.88,
          "end": 301.04
        },
        {
          "word": "to",
          "start": 301.04,
          "end": 301.12
        },
        {
          "word": "go",
          "start": 301.12,
          "end": 301.36
        },
        {
          "word": "down",
          "start": 301.36,
          "end": 301.6
        },
        {
          "word": "here",
          "start": 301.6,
          "end": 301.92
        },
        {
          "word": "to",
          "start": 301.92,
          "end": 302.08
        },
        {
          "word": "the",
          "start": 302.08,
          "end": 302.24
        },
        {
          "word": "chest.",
          "start": 302.24,
          "end": 302.96
        },
        {
          "word": "You",
          "start": 302.96,
          "end": 303.12
        },
        {
          "word": "hear",
          "start": 303.12,
          "end": 303.28
        },
        {
          "word": "the",
          "start": 303.28,
          "end": 303.36
        },
        {
          "word": "difference?",
          "start": 303.36,
          "end": 304.58
        }
      ]
    },
    {
      "orderIndex": 38,
      "startTime": 304.7,
      "endTime": 315.95,
      "text": "We vote for politicians with lower voices, it's true, because we associate depth with power and with authority. That's register.",
      "translationVi": "Chúng ta thường bỏ phiếu cho các chính trị gia sở hữu giọng trầm hơn, đó là sự thật, bởi chúng ta thường vô thức liên kết độ trầm sâu với quyền lực và thẩm quyền. Đó chính là âm vực.",
      "ipaUs": "/wiː voʊt fɔːr ˌpɑːləˈtɪʃnz wɪð ˈloʊər ˈvɔɪsɪz ɪts truː bɪˈkəz wiː əˈsoʊʃieɪt depθ wɪð ˈpaʊər ænd wɪð əˈθɔːrəti ðæts ˈredʒɪstər/",
      "properNouns": [],
      "keywords": [
        "politicians",
        "lower voices",
        "associate depth with power",
        "authority",
        "register"
      ],
      "explanationAi": "Khái niệm tâm lý học xã hội: con người có xu hướng liên hệ tần số trầm sâu với năng lực lãnh đạo và tính thẩm quyền ('depth with power and authority').",
      "tokenCount": 20,
      "wordTimings": [
        {
          "word": "We",
          "start": 304.7,
          "end": 304.8
        },
        {
          "word": "vote",
          "start": 304.8,
          "end": 305.04
        },
        {
          "word": "for",
          "start": 305.04,
          "end": 305.28
        },
        {
          "word": "politicians",
          "start": 305.28,
          "end": 306.4
        },
        {
          "word": "with",
          "start": 306.4,
          "end": 306.56
        },
        {
          "word": "lower",
          "start": 306.56,
          "end": 306.88
        },
        {
          "word": "voices,",
          "start": 306.88,
          "end": 307.76
        },
        {
          "word": "it's",
          "start": 307.76,
          "end": 308
        },
        {
          "word": "true,",
          "start": 308,
          "end": 308.88
        },
        {
          "word": "because",
          "start": 308.88,
          "end": 309.12
        },
        {
          "word": "we",
          "start": 309.12,
          "end": 309.36
        },
        {
          "word": "associate",
          "start": 309.36,
          "end": 310.08
        },
        {
          "word": "depth",
          "start": 310.08,
          "end": 310.8
        },
        {
          "word": "with",
          "start": 310.8,
          "end": 311.04
        },
        {
          "word": "power",
          "start": 311.04,
          "end": 312.24
        },
        {
          "word": "and",
          "start": 312.24,
          "end": 312.4
        },
        {
          "word": "with",
          "start": 312.4,
          "end": 312.64
        },
        {
          "word": "authority.",
          "start": 312.64,
          "end": 314.48
        },
        {
          "word": "That's",
          "start": 314.48,
          "end": 314.8
        },
        {
          "word": "register.",
          "start": 314.8,
          "end": 315.95
        }
      ]
    },
    {
      "orderIndex": 39,
      "startTime": 316.13,
      "endTime": 325.98,
      "text": "Then we have timbre. It's the way your voice feels. Again, the research shows that we prefer voices which are rich, smooth, warm, like hot chocolate.",
      "translationVi": "Tiếp theo là Âm sắc (Timbre). Đó là cảm giác mà giọng nói của bạn mang lại. Một lần nữa, nghiên cứu chỉ ra rằng chúng ta chuộng những chất giọng trầm ấm, mượt mà và nồng nàn như một ly sô-cô-la nóng.",
      "ipaUs": "/ðen wiː hæv ˈtæmbər ɪts ðə weɪ jʊər vɔɪs fiːlz əˈɡen ðə rɪˈsɜːrtʃ ʃoʊz ðæt wiː prɪˈfɜːr ˈvɔɪsɪz wɪtʃ ɑːr rɪtʃ smuːð wɔːrm laɪk hɑːt ˈtʃɔːklət/",
      "properNouns": [],
      "keywords": [
        "timbre",
        "way your voice feels",
        "rich smooth warm",
        "hot chocolate"
      ],
      "explanationAi": "'Timbre' (âm sắc, màu giọng) được ví von sinh động như 'hot chocolate' (đậm đà, êm dịu, ngọt ngào).",
      "tokenCount": 26,
      "wordTimings": [
        {
          "word": "Then",
          "start": 316.13,
          "end": 316.23
        },
        {
          "word": "we",
          "start": 316.23,
          "end": 316.32
        },
        {
          "word": "have",
          "start": 316.32,
          "end": 316.84
        },
        {
          "word": "timbre.",
          "start": 316.84,
          "end": 317.36
        },
        {
          "word": "It's",
          "start": 317.36,
          "end": 317.6
        },
        {
          "word": "the",
          "start": 317.6,
          "end": 317.92
        },
        {
          "word": "way",
          "start": 317.92,
          "end": 318.08
        },
        {
          "word": "your",
          "start": 318.08,
          "end": 318.24
        },
        {
          "word": "voice",
          "start": 318.24,
          "end": 318.56
        },
        {
          "word": "feels.",
          "start": 318.56,
          "end": 319.28
        },
        {
          "word": "Again,",
          "start": 319.28,
          "end": 319.52
        },
        {
          "word": "the",
          "start": 319.52,
          "end": 319.68
        },
        {
          "word": "research",
          "start": 319.68,
          "end": 320.08
        },
        {
          "word": "shows",
          "start": 320.08,
          "end": 320.32
        },
        {
          "word": "that",
          "start": 320.32,
          "end": 320.4
        },
        {
          "word": "we",
          "start": 320.4,
          "end": 320.56
        },
        {
          "word": "prefer",
          "start": 320.56,
          "end": 320.96
        },
        {
          "word": "voices",
          "start": 320.96,
          "end": 321.36
        },
        {
          "word": "which",
          "start": 321.36,
          "end": 321.6
        },
        {
          "word": "are",
          "start": 321.6,
          "end": 321.76
        },
        {
          "word": "rich,",
          "start": 321.76,
          "end": 322.56
        },
        {
          "word": "smooth,",
          "start": 322.56,
          "end": 323.52
        },
        {
          "word": "warm,",
          "start": 323.52,
          "end": 324.4
        },
        {
          "word": "like",
          "start": 324.4,
          "end": 324.8
        },
        {
          "word": "hot",
          "start": 324.8,
          "end": 325.04
        },
        {
          "word": "chocolate.",
          "start": 325.04,
          "end": 325.98
        }
      ]
    },
    {
      "orderIndex": 40,
      "startTime": 326.46,
      "endTime": 332.53,
      "text": "Well if that's not you, that's not the end of the world, because you can train. Go and get a voice coach.",
      "translationVi": "Nếu đó không phải là chất giọng tự nhiên của bạn thì cũng chẳng phải tận thế đâu, vì bạn hoàn toàn có thể rèn luyện được. Hãy tìm cho mình một chuyên gia thanh nhạc.",
      "ipaUs": "/wel ɪf ðæts nɑːt juː ðæts nɑːt ði end əv ðə wɜːrld bɪˈkəz juː kæn treɪn ɡoʊ ænd ɡet ə vɔɪs koʊtʃ/",
      "properNouns": [],
      "keywords": [
        "not the end of the world",
        "can train",
        "voice coach"
      ],
      "explanationAi": "'Not the end of the world' là thành ngữ phổ biến mang hàm ý trấn an rằng mọi việc hoàn toàn có thể khắc phục được.",
      "tokenCount": 22,
      "wordTimings": [
        {
          "word": "Well",
          "start": 326.46,
          "end": 326.8
        },
        {
          "word": "if",
          "start": 326.8,
          "end": 326.88
        },
        {
          "word": "that's",
          "start": 326.88,
          "end": 327.12
        },
        {
          "word": "not",
          "start": 327.12,
          "end": 327.36
        },
        {
          "word": "you,",
          "start": 327.36,
          "end": 328.56
        },
        {
          "word": "that's",
          "start": 328.56,
          "end": 328.8
        },
        {
          "word": "not",
          "start": 328.8,
          "end": 328.96
        },
        {
          "word": "the",
          "start": 328.96,
          "end": 329.04
        },
        {
          "word": "end",
          "start": 329.04,
          "end": 329.2
        },
        {
          "word": "of",
          "start": 329.2,
          "end": 329.28
        },
        {
          "word": "the",
          "start": 329.28,
          "end": 329.36
        },
        {
          "word": "world,",
          "start": 329.36,
          "end": 329.92
        },
        {
          "word": "because",
          "start": 329.92,
          "end": 330.16
        },
        {
          "word": "you",
          "start": 330.16,
          "end": 330.32
        },
        {
          "word": "can",
          "start": 330.32,
          "end": 330.56
        },
        {
          "word": "train.",
          "start": 330.56,
          "end": 331.28
        },
        {
          "word": "Go",
          "start": 331.28,
          "end": 332.43
        },
        {
          "word": "and",
          "start": 332.43,
          "end": 332.45
        },
        {
          "word": "get",
          "start": 332.45,
          "end": 332.47
        },
        {
          "word": "a",
          "start": 332.47,
          "end": 332.49
        },
        {
          "word": "voice",
          "start": 332.49,
          "end": 332.51
        },
        {
          "word": "coach.",
          "start": 332.51,
          "end": 332.53
        }
      ]
    },
    {
      "orderIndex": 41,
      "startTime": 332.65,
      "endTime": 339.26,
      "text": "And there are amazing things you can do with breathing, with posture, and with exercises to improve the timbre of your voice.",
      "translationVi": "Có những điều tuyệt vời mà bạn có thể làm thông qua hơi thở, tư thế và các bài tập luyện để cải thiện âm sắc của giọng nói.",
      "ipaUs": "/ænd ðer ɑːr əˈmeɪzɪŋ θɪŋz juː kæn duː wɪð ˈbriːðɪŋ wɪð ˈpɑːstʃər ænd wɪð ˈeksərsaɪzɪz tuː ɪmˈpruːv ðə ˈtæmbər əv jʊər vɔɪs/",
      "properNouns": [],
      "keywords": [
        "breathing",
        "posture",
        "exercises",
        "improve timbre"
      ],
      "explanationAi": "Ba trụ cột vật lý điều chỉnh âm sắc: 'breathing' (kiểm soát hơi thở), 'posture' (tư thế đứng mở rộng lồng ngực), và 'exercises' (các bài tập giãn cơ quan phát âm).",
      "tokenCount": 22,
      "wordTimings": [
        {
          "word": "And",
          "start": 332.65,
          "end": 332.96
        },
        {
          "word": "there",
          "start": 332.96,
          "end": 333.04
        },
        {
          "word": "are",
          "start": 333.04,
          "end": 333.2
        },
        {
          "word": "amazing",
          "start": 333.2,
          "end": 333.6
        },
        {
          "word": "things",
          "start": 333.6,
          "end": 333.84
        },
        {
          "word": "you",
          "start": 333.84,
          "end": 333.92
        },
        {
          "word": "can",
          "start": 333.92,
          "end": 334
        },
        {
          "word": "do",
          "start": 334,
          "end": 334.16
        },
        {
          "word": "with",
          "start": 334.16,
          "end": 334.32
        },
        {
          "word": "breathing,",
          "start": 334.32,
          "end": 334.72
        },
        {
          "word": "with",
          "start": 334.72,
          "end": 334.96
        },
        {
          "word": "posture,",
          "start": 334.96,
          "end": 335.68
        },
        {
          "word": "and",
          "start": 335.68,
          "end": 335.76
        },
        {
          "word": "with",
          "start": 335.76,
          "end": 336
        },
        {
          "word": "exercises",
          "start": 336,
          "end": 336.88
        },
        {
          "word": "to",
          "start": 336.88,
          "end": 337.04
        },
        {
          "word": "improve",
          "start": 337.04,
          "end": 337.28
        },
        {
          "word": "the",
          "start": 337.28,
          "end": 337.44
        },
        {
          "word": "timbre",
          "start": 337.44,
          "end": 338
        },
        {
          "word": "of",
          "start": 338,
          "end": 338.08
        },
        {
          "word": "your",
          "start": 338.08,
          "end": 338.24
        },
        {
          "word": "voice.",
          "start": 338.24,
          "end": 339.26
        }
      ]
    },
    {
      "orderIndex": 42,
      "startTime": 339.44,
      "endTime": 348.23,
      "text": "Then prosody. I love prosody. This is the sing-song, the meta-language that we use in order to impart meaning. It's root one for meaning in conversation.",
      "translationVi": "Kế tiếp là Ngữ điệu (Prosody). Tôi cực kỳ yêu thích ngữ điệu. Đây chính là giai điệu trầm bổng, thứ siêu ngôn ngữ chúng ta sử dụng để truyền tải ý nghĩa. Đó là cội nguồn số một của ý nghĩa trong giao tiếp.",
      "ipaUs": "/ðen ˈprɑːsədi aɪ lʌv ˈprɑːsədi ðɪs ɪz ðə sɪŋ sɔːŋ ðə ˈmetə ˈlæŋɡwɪdʒ ðæt wiː juːz ɪn ˈɔːrdər tuː ɪmˈpɑːrt ˈmiːnɪŋ ɪts ruːt wʌn fɔːr ˈmiːnɪŋ ɪn ˌkɑːnvərˈseɪʃn/",
      "properNouns": [],
      "keywords": [
        "prosody",
        "sing-song",
        "meta-language",
        "impart meaning",
        "root one"
      ],
      "explanationAi": "'Prosody' (ngữ điệu, tiết tấu lời nói) đóng vai trò 'meta-language' (siêu ngôn ngữ) giúp người nghe nắm bắt thái độ và cảm xúc ngầm ẩn.",
      "tokenCount": 26,
      "wordTimings": [
        {
          "word": "Then",
          "start": 339.44,
          "end": 339.84
        },
        {
          "word": "prosody.",
          "start": 339.84,
          "end": 340.48
        },
        {
          "word": "I",
          "start": 340.48,
          "end": 340.64
        },
        {
          "word": "love",
          "start": 340.64,
          "end": 341.04
        },
        {
          "word": "prosody.",
          "start": 341.04,
          "end": 341.44
        },
        {
          "word": "This",
          "start": 341.44,
          "end": 341.6
        },
        {
          "word": "is",
          "start": 341.6,
          "end": 341.68
        },
        {
          "word": "the",
          "start": 341.68,
          "end": 341.84
        },
        {
          "word": "sing-song,",
          "start": 341.84,
          "end": 342.32
        },
        {
          "word": "the",
          "start": 342.32,
          "end": 342.88
        },
        {
          "word": "meta-language",
          "start": 342.88,
          "end": 343.44
        },
        {
          "word": "that",
          "start": 343.44,
          "end": 343.6
        },
        {
          "word": "we",
          "start": 343.6,
          "end": 343.76
        },
        {
          "word": "use",
          "start": 343.76,
          "end": 344
        },
        {
          "word": "in",
          "start": 344,
          "end": 344.08
        },
        {
          "word": "order",
          "start": 344.08,
          "end": 344.4
        },
        {
          "word": "to",
          "start": 344.4,
          "end": 344.64
        },
        {
          "word": "impart",
          "start": 344.64,
          "end": 345.2
        },
        {
          "word": "meaning.",
          "start": 345.2,
          "end": 345.52
        },
        {
          "word": "It's",
          "start": 345.52,
          "end": 345.76
        },
        {
          "word": "root",
          "start": 345.76,
          "end": 346.08
        },
        {
          "word": "one",
          "start": 346.08,
          "end": 346.4
        },
        {
          "word": "for",
          "start": 346.4,
          "end": 346.56
        },
        {
          "word": "meaning",
          "start": 346.56,
          "end": 347.04
        },
        {
          "word": "in",
          "start": 347.04,
          "end": 347.28
        },
        {
          "word": "conversation.",
          "start": 347.28,
          "end": 348.23
        }
      ]
    },
    {
      "orderIndex": 43,
      "startTime": 348.35,
      "endTime": 359.66,
      "text": "People who speak all on one note are really quite hard to listen to if they don't have any prosody at all. That's where the word \"monotonic\" comes from, or monotonous, monotone.",
      "translationVi": "Những người nói chuyện với cùng một tông giọng đều đều thực sự rất khó nghe nếu họ hoàn toàn không có ngữ điệu. Đó chính là nguồn gốc của từ 'đơn điệu' (monotonic), hay buồn tẻ, đều đều.",
      "ipaUs": "/ˈpiːpl huː spiːk ɔːl ɑːn wʌn noʊt ɑːr ˈrɪəli kwaɪt hɑːrd tuː ˈlɪsn tuː ɪf ðeɪ doʊnt hæv ˈeni ˈprɑːsədi æt ɔːl ðæts wer ðə wɜːrd ˌmɑːnəˈtɑːnɪk kʌmz frʌm ɔːr məˈnɑːtənəs ˈmɑːnətoʊn/",
      "properNouns": [],
      "keywords": [
        "on one note",
        "monotonic",
        "monotonous",
        "monotone"
      ],
      "explanationAi": "Gốc từ Hy Lạp 'monotone' (mono = một, tone = tông giọng) giải thích trạng thái nói đều đều ru ngủ người nghe.",
      "tokenCount": 32,
      "wordTimings": [
        {
          "word": "People",
          "start": 348.35,
          "end": 348.72
        },
        {
          "word": "who",
          "start": 348.72,
          "end": 348.88
        },
        {
          "word": "speak",
          "start": 348.88,
          "end": 349.2
        },
        {
          "word": "all",
          "start": 349.2,
          "end": 349.36
        },
        {
          "word": "on",
          "start": 349.36,
          "end": 349.52
        },
        {
          "word": "one",
          "start": 349.52,
          "end": 350
        },
        {
          "word": "note",
          "start": 350,
          "end": 350.56
        },
        {
          "word": "are",
          "start": 350.56,
          "end": 350.8
        },
        {
          "word": "really",
          "start": 350.8,
          "end": 351.12
        },
        {
          "word": "quite",
          "start": 351.12,
          "end": 351.36
        },
        {
          "word": "hard",
          "start": 351.36,
          "end": 351.68
        },
        {
          "word": "to",
          "start": 351.68,
          "end": 351.84
        },
        {
          "word": "listen",
          "start": 351.84,
          "end": 352.16
        },
        {
          "word": "to",
          "start": 352.16,
          "end": 352.64
        },
        {
          "word": "if",
          "start": 352.64,
          "end": 352.8
        },
        {
          "word": "they",
          "start": 352.8,
          "end": 352.96
        },
        {
          "word": "don't",
          "start": 352.96,
          "end": 353.12
        },
        {
          "word": "have",
          "start": 353.12,
          "end": 353.28
        },
        {
          "word": "any",
          "start": 353.28,
          "end": 353.52
        },
        {
          "word": "prosody",
          "start": 353.52,
          "end": 354
        },
        {
          "word": "at",
          "start": 354,
          "end": 354.16
        },
        {
          "word": "all.",
          "start": 354.16,
          "end": 355.04
        },
        {
          "word": "That's",
          "start": 355.04,
          "end": 355.28
        },
        {
          "word": "where",
          "start": 355.28,
          "end": 355.44
        },
        {
          "word": "the",
          "start": 355.44,
          "end": 355.6
        },
        {
          "word": "word",
          "start": 355.6,
          "end": 356.4
        },
        {
          "word": "\"monotonic\"",
          "start": 356.4,
          "end": 357.12
        },
        {
          "word": "comes",
          "start": 357.12,
          "end": 357.36
        },
        {
          "word": "from,",
          "start": 357.36,
          "end": 357.52
        },
        {
          "word": "or",
          "start": 357.52,
          "end": 357.68
        },
        {
          "word": "monotonous,",
          "start": 357.68,
          "end": 358.48
        },
        {
          "word": "monotone.",
          "start": 358.48,
          "end": 359.66
        }
      ]
    },
    {
      "orderIndex": 44,
      "startTime": 360.21,
      "endTime": 368.79,
      "text": "Also, we have repetitive prosody now coming in, where every sentence ends as if it were a question when it's actually not a question, it's a statement?",
      "translationVi": "Bên cạnh đó, hiện nay chúng ta còn gặp kiểu ngữ điệu lặp đi lặp lại, khi mà mọi câu nói đều lên giọng ở cuối như thể đó là một câu hỏi dù thực chất nó là một câu trần thuật?",
      "ipaUs": "/ˈɔːlsoʊ wiː hæv rɪˈpetətɪv ˈprɑːsədi naʊ ˈkʌmɪŋ ɪn wer ˈevri ˈsentəns endz æz ɪf ɪt wɜːr ə ˈkwestʃən wen ɪts ˈæktʃuəli nɑːt ə ˈkwestʃən ɪts ə ˈsteɪtmənt/",
      "properNouns": [],
      "keywords": [
        "repetitive prosody",
        "ends as if a question",
        "not a question",
        "statement"
      ],
      "explanationAi": "Hiện tượng ngôn ngữ học 'upspeak' hoặc 'high rising terminal' (lên giọng cuối câu trần thuật) làm giảm sự quyết đoán và uy lực của thông điệp.",
      "tokenCount": 27,
      "wordTimings": [
        {
          "word": "Also,",
          "start": 360.21,
          "end": 360.64
        },
        {
          "word": "we",
          "start": 360.64,
          "end": 360.8
        },
        {
          "word": "have",
          "start": 360.8,
          "end": 361.28
        },
        {
          "word": "repetitive",
          "start": 361.28,
          "end": 361.84
        },
        {
          "word": "prosody",
          "start": 361.84,
          "end": 362.4
        },
        {
          "word": "now",
          "start": 362.4,
          "end": 362.64
        },
        {
          "word": "coming",
          "start": 362.64,
          "end": 362.96
        },
        {
          "word": "in,",
          "start": 362.96,
          "end": 363.6
        },
        {
          "word": "where",
          "start": 363.6,
          "end": 363.84
        },
        {
          "word": "every",
          "start": 363.84,
          "end": 364.08
        },
        {
          "word": "sentence",
          "start": 364.08,
          "end": 364.48
        },
        {
          "word": "ends",
          "start": 364.48,
          "end": 364.72
        },
        {
          "word": "as",
          "start": 364.72,
          "end": 364.88
        },
        {
          "word": "if",
          "start": 364.88,
          "end": 365.04
        },
        {
          "word": "it",
          "start": 365.04,
          "end": 365.12
        },
        {
          "word": "were",
          "start": 365.12,
          "end": 365.28
        },
        {
          "word": "a",
          "start": 365.28,
          "end": 365.36
        },
        {
          "word": "question",
          "start": 365.36,
          "end": 366.24
        },
        {
          "word": "when",
          "start": 366.24,
          "end": 366.4
        },
        {
          "word": "it's",
          "start": 366.4,
          "end": 366.56
        },
        {
          "word": "actually",
          "start": 366.56,
          "end": 366.88
        },
        {
          "word": "not",
          "start": 366.88,
          "end": 367.04
        },
        {
          "word": "a",
          "start": 367.04,
          "end": 367.12
        },
        {
          "word": "question,",
          "start": 367.12,
          "end": 367.44
        },
        {
          "word": "it's",
          "start": 367.44,
          "end": 367.6
        },
        {
          "word": "a",
          "start": 367.6,
          "end": 367.68
        },
        {
          "word": "statement?",
          "start": 367.68,
          "end": 368.79
        }
      ]
    },
    {
      "orderIndex": 45,
      "startTime": 370.94,
      "endTime": 380.12,
      "text": "And if you repeat that one, it's actually restricting your ability to communicate through prosody, which I think is a shame, so let's try and break that habit.",
      "translationVi": "Và nếu bạn lặp đi lặp lại tật xấu đó, nó thực sự bóp nghẹt khả năng biểu đạt cảm xúc qua ngữ điệu của bạn, một điều rất đáng tiếc, nên hãy cố gắng từ bỏ thói quen đó nhé.",
      "ipaUs": "/ænd ɪf juː rɪˈpiːt ðæt wʌn ɪts ˈæktʃuəli rɪˈstrɪktɪŋ jʊər əˈbɪləti tuː kəˈmjuːnɪkeɪt θruː ˈprɑːsədi wɪtʃ aɪ θɪŋk ɪz ə ʃeɪm soʊ lets traɪ ænd breɪk ðæt ˈhæbɪt/",
      "properNouns": [],
      "keywords": [
        "restricting",
        "ability to communicate",
        "break that habit"
      ],
      "explanationAi": "'Break a habit' là cụm động từ chuẩn chỉ việc chấm dứt hoặc thay đổi một thói quen xấu đã ăn sâu vào tiềm thức.",
      "tokenCount": 28,
      "wordTimings": [
        {
          "word": "And",
          "start": 370.94,
          "end": 371.2
        },
        {
          "word": "if",
          "start": 371.2,
          "end": 371.44
        },
        {
          "word": "you",
          "start": 371.44,
          "end": 371.84
        },
        {
          "word": "repeat",
          "start": 371.84,
          "end": 372.16
        },
        {
          "word": "that",
          "start": 372.16,
          "end": 372.32
        },
        {
          "word": "one,",
          "start": 372.32,
          "end": 373.04
        },
        {
          "word": "it's",
          "start": 373.04,
          "end": 373.28
        },
        {
          "word": "actually",
          "start": 373.28,
          "end": 373.6
        },
        {
          "word": "restricting",
          "start": 373.6,
          "end": 374.16
        },
        {
          "word": "your",
          "start": 374.16,
          "end": 374.32
        },
        {
          "word": "ability",
          "start": 374.32,
          "end": 374.8
        },
        {
          "word": "to",
          "start": 374.8,
          "end": 374.96
        },
        {
          "word": "communicate",
          "start": 374.96,
          "end": 375.52
        },
        {
          "word": "through",
          "start": 375.52,
          "end": 375.76
        },
        {
          "word": "prosody,",
          "start": 375.76,
          "end": 376.24
        },
        {
          "word": "which",
          "start": 376.24,
          "end": 376.4
        },
        {
          "word": "I",
          "start": 376.4,
          "end": 376.56
        },
        {
          "word": "think",
          "start": 376.56,
          "end": 376.8
        },
        {
          "word": "is",
          "start": 376.8,
          "end": 376.96
        },
        {
          "word": "a",
          "start": 376.96,
          "end": 377.12
        },
        {
          "word": "shame,",
          "start": 377.12,
          "end": 378.08
        },
        {
          "word": "so",
          "start": 378.08,
          "end": 378.32
        },
        {
          "word": "let's",
          "start": 378.32,
          "end": 378.56
        },
        {
          "word": "try",
          "start": 378.56,
          "end": 378.72
        },
        {
          "word": "and",
          "start": 378.72,
          "end": 378.96
        },
        {
          "word": "break",
          "start": 378.96,
          "end": 379.2
        },
        {
          "word": "that",
          "start": 379.2,
          "end": 379.44
        },
        {
          "word": "habit.",
          "start": 379.44,
          "end": 380.12
        }
      ]
    },
    {
      "orderIndex": 46,
      "startTime": 381.22,
      "endTime": 392.34,
      "text": "Pace. I can get very excited by saying something really quickly, or I can slow right down to emphasize, and at the end of that, of course, is our old friend silence.",
      "translationVi": "Tốc độ (Pace). Tôi có thể trở nên vô cùng hào hứng khi nói một điều gì đó thật nhanh, hoặc tôi có thể nói thật chậm rãi để nhấn mạnh, và ở tận cùng của điều đó, tất nhiên, là người bạn cũ của chúng ta: Sự im lặng.",
      "ipaUs": "/peɪs aɪ kæn ɡet ˈveri ɪkˈsaɪtɪd baɪ ˈseɪɪŋ ˈsʌmθɪŋ ˈrɪəli ˈkwɪkli ɔːr aɪ kæn sloʊ raɪt daʊn tuː ˈemfəsaɪz ænd æt ði end əv ðæt əv kɔːrs ɪz ˈaʊər oʊld frend ˈsaɪləns/",
      "properNouns": [],
      "keywords": [
        "pace",
        "excited",
        "slow down to emphasize",
        "silence"
      ],
      "explanationAi": "Sự biến hóa về 'pace' (tốc độ nói) và 'silence' (khoảng lặng nghệ thuật) là công cụ kịch tính hàng đầu để thu hút sự chú ý của thính giả.",
      "tokenCount": 32,
      "wordTimings": [
        {
          "word": "Pace.",
          "start": 381.22,
          "end": 381.84
        },
        {
          "word": "I",
          "start": 381.84,
          "end": 382
        },
        {
          "word": "can",
          "start": 382,
          "end": 382.08
        },
        {
          "word": "get",
          "start": 382.08,
          "end": 382.24
        },
        {
          "word": "very",
          "start": 382.24,
          "end": 382.56
        },
        {
          "word": "excited",
          "start": 382.56,
          "end": 382.88
        },
        {
          "word": "by",
          "start": 382.88,
          "end": 383.04
        },
        {
          "word": "saying",
          "start": 383.04,
          "end": 383.28
        },
        {
          "word": "something",
          "start": 383.28,
          "end": 383.52
        },
        {
          "word": "really",
          "start": 383.52,
          "end": 383.92
        },
        {
          "word": "quickly,",
          "start": 383.92,
          "end": 384.48
        },
        {
          "word": "or",
          "start": 384.48,
          "end": 385.04
        },
        {
          "word": "I",
          "start": 385.04,
          "end": 385.2
        },
        {
          "word": "can",
          "start": 385.2,
          "end": 385.44
        },
        {
          "word": "slow",
          "start": 385.44,
          "end": 386.16
        },
        {
          "word": "right",
          "start": 386.16,
          "end": 386.48
        },
        {
          "word": "down",
          "start": 386.48,
          "end": 387.2
        },
        {
          "word": "to",
          "start": 387.2,
          "end": 387.36
        },
        {
          "word": "emphasize,",
          "start": 387.36,
          "end": 388.88
        },
        {
          "word": "and",
          "start": 388.88,
          "end": 389.04
        },
        {
          "word": "at",
          "start": 389.04,
          "end": 389.12
        },
        {
          "word": "the",
          "start": 389.12,
          "end": 389.28
        },
        {
          "word": "end",
          "start": 389.28,
          "end": 389.44
        },
        {
          "word": "of",
          "start": 389.44,
          "end": 389.52
        },
        {
          "word": "that,",
          "start": 389.52,
          "end": 389.76
        },
        {
          "word": "of",
          "start": 389.76,
          "end": 389.84
        },
        {
          "word": "course,",
          "start": 389.84,
          "end": 390
        },
        {
          "word": "is",
          "start": 390,
          "end": 390.16
        },
        {
          "word": "our",
          "start": 390.16,
          "end": 390.32
        },
        {
          "word": "old",
          "start": 390.32,
          "end": 390.48
        },
        {
          "word": "friend",
          "start": 390.48,
          "end": 392.28
        },
        {
          "word": "silence.",
          "start": 392.28,
          "end": 392.34
        }
      ]
    },
    {
      "orderIndex": 47,
      "startTime": 394.3,
      "endTime": 403.2,
      "text": "There's nothing wrong with a bit of silence in a talk, is there? We don't have to fill it with ums and ahs. It can be very powerful.",
      "translationVi": "Chẳng có gì sai khi tạo ra một chút khoảng lặng trong bài nói cả, đúng không nào? Chúng ta không nhất thiết phải lấp đầy nó bằng những tiếng ừ, à ngắc ngứ. Khoảng lặng có thể mang lại sức mạnh to lớn.",
      "ipaUs": "/ðerz ˈnʌθɪŋ rɔːŋ wɪð ə bɪt əv ˈsaɪləns ɪn ə tɔːk ɪz ðer wiː doʊnt hæv tuː fɪl ɪt wɪð ʌmz ænd ɑːz ɪt kæn biː ˈveri ˈpaʊərfl/",
      "properNouns": [],
      "keywords": [
        "nothing wrong with",
        "silence in a talk",
        "ums and ahs",
        "very powerful"
      ],
      "explanationAi": "'Ums and ahs' (từ đệm ngắc ngứ) là thói quen xấu khi người nói sợ sự im lặng; Julian khuyên hãy tự tin biến im lặng thành khoảng dừng quyền lực (pregnant pause).",
      "tokenCount": 28,
      "wordTimings": [
        {
          "word": "There's",
          "start": 394.3,
          "end": 394.56
        },
        {
          "word": "nothing",
          "start": 394.56,
          "end": 394.8
        },
        {
          "word": "wrong",
          "start": 394.8,
          "end": 395.04
        },
        {
          "word": "with",
          "start": 395.04,
          "end": 395.12
        },
        {
          "word": "a",
          "start": 395.12,
          "end": 395.2
        },
        {
          "word": "bit",
          "start": 395.2,
          "end": 395.36
        },
        {
          "word": "of",
          "start": 395.36,
          "end": 395.44
        },
        {
          "word": "silence",
          "start": 395.44,
          "end": 396.48
        },
        {
          "word": "in",
          "start": 396.48,
          "end": 396.64
        },
        {
          "word": "a",
          "start": 396.64,
          "end": 396.72
        },
        {
          "word": "talk,",
          "start": 396.72,
          "end": 397.04
        },
        {
          "word": "is",
          "start": 397.04,
          "end": 397.12
        },
        {
          "word": "there?",
          "start": 397.12,
          "end": 398.4
        },
        {
          "word": "We",
          "start": 398.4,
          "end": 398.56
        },
        {
          "word": "don't",
          "start": 398.56,
          "end": 398.72
        },
        {
          "word": "have",
          "start": 398.72,
          "end": 398.88
        },
        {
          "word": "to",
          "start": 398.88,
          "end": 399.04
        },
        {
          "word": "fill",
          "start": 399.04,
          "end": 399.2
        },
        {
          "word": "it",
          "start": 399.2,
          "end": 399.28
        },
        {
          "word": "with",
          "start": 399.28,
          "end": 399.44
        },
        {
          "word": "ums",
          "start": 399.44,
          "end": 400.16
        },
        {
          "word": "and",
          "start": 400.16,
          "end": 400.69
        },
        {
          "word": "ahs.",
          "start": 400.69,
          "end": 401.23
        },
        {
          "word": "It",
          "start": 401.23,
          "end": 401.76
        },
        {
          "word": "can",
          "start": 401.76,
          "end": 401.92
        },
        {
          "word": "be",
          "start": 401.92,
          "end": 402.08
        },
        {
          "word": "very",
          "start": 402.08,
          "end": 402.32
        },
        {
          "word": "powerful.",
          "start": 402.32,
          "end": 403.2
        }
      ]
    },
    {
      "orderIndex": 48,
      "startTime": 403.72,
      "endTime": 415.98,
      "text": "Of course, pitch often goes along with pace to indicate arousal, but you can do it just with pitch. Where did you leave my keys? Where did you leave my keys? So, slightly different meaning in those two deliveries.",
      "translationVi": "Tất nhiên, cao độ thường đi liền với tốc độ để thể hiện sự phấn khích, nhưng bạn cũng có thể điều chỉnh chỉ bằng cao độ. 'Cậu để chìa khóa của tôi ở đâu?' 'CẬU để chìa khóa của tôi ở đâu?!' Hai cách truyền tải mang lại sắc thái ý nghĩa hoàn toàn khác nhau.",
      "ipaUs": "/əv kɔːrs pɪtʃ ˈɔːfn ɡoʊz əˈlɔːŋ wɪð peɪs tuː ˈɪndɪkeɪt əˈraʊzl bʌt juː kæn duː ɪt dʒʌst wɪð pɪtʃ wer dɪd juː liːv maɪ kiːz wer dɪd juː liːv maɪ kiːz soʊ ˈslaɪtli ˈdɪfrənt ˈmiːnɪŋ ɪn ðoʊz tuː dɪˈlɪvəriz/",
      "properNouns": [],
      "keywords": [
        "pitch",
        "goes along with pace",
        "different meaning",
        "deliveries"
      ],
      "explanationAi": "'Delivery' trong nghệ thuật diễn thuyết là phong cách thể hiện và phát âm thông điệp trước công chúng.",
      "tokenCount": 39,
      "wordTimings": [
        {
          "word": "Of",
          "start": 403.72,
          "end": 403.92
        },
        {
          "word": "course,",
          "start": 403.92,
          "end": 404.24
        },
        {
          "word": "pitch",
          "start": 404.24,
          "end": 404.88
        },
        {
          "word": "often",
          "start": 404.88,
          "end": 405.2
        },
        {
          "word": "goes",
          "start": 405.2,
          "end": 405.44
        },
        {
          "word": "along",
          "start": 405.44,
          "end": 405.68
        },
        {
          "word": "with",
          "start": 405.68,
          "end": 405.84
        },
        {
          "word": "pace",
          "start": 405.84,
          "end": 406.08
        },
        {
          "word": "to",
          "start": 406.08,
          "end": 406.24
        },
        {
          "word": "indicate",
          "start": 406.24,
          "end": 406.56
        },
        {
          "word": "arousal,",
          "start": 406.56,
          "end": 407.04
        },
        {
          "word": "but",
          "start": 407.04,
          "end": 407.12
        },
        {
          "word": "you",
          "start": 407.12,
          "end": 407.2
        },
        {
          "word": "can",
          "start": 407.2,
          "end": 407.36
        },
        {
          "word": "do",
          "start": 407.36,
          "end": 407.44
        },
        {
          "word": "it",
          "start": 407.44,
          "end": 407.52
        },
        {
          "word": "just",
          "start": 407.52,
          "end": 407.68
        },
        {
          "word": "with",
          "start": 407.68,
          "end": 407.92
        },
        {
          "word": "pitch.",
          "start": 407.92,
          "end": 408.56
        },
        {
          "word": "Where",
          "start": 408.56,
          "end": 408.72
        },
        {
          "word": "did",
          "start": 408.72,
          "end": 408.88
        },
        {
          "word": "you",
          "start": 408.88,
          "end": 409.04
        },
        {
          "word": "leave",
          "start": 409.04,
          "end": 409.2
        },
        {
          "word": "my",
          "start": 409.2,
          "end": 409.44
        },
        {
          "word": "keys?",
          "start": 409.44,
          "end": 410.32
        },
        {
          "word": "Where",
          "start": 410.32,
          "end": 410.48
        },
        {
          "word": "did",
          "start": 410.48,
          "end": 410.64
        },
        {
          "word": "you",
          "start": 410.64,
          "end": 410.72
        },
        {
          "word": "leave",
          "start": 410.72,
          "end": 410.96
        },
        {
          "word": "my",
          "start": 410.96,
          "end": 411.12
        },
        {
          "word": "keys?",
          "start": 411.12,
          "end": 411.84
        },
        {
          "word": "So,",
          "start": 411.84,
          "end": 412.56
        },
        {
          "word": "slightly",
          "start": 412.56,
          "end": 412.88
        },
        {
          "word": "different",
          "start": 412.88,
          "end": 414
        },
        {
          "word": "meaning",
          "start": 414,
          "end": 414.32
        },
        {
          "word": "in",
          "start": 414.32,
          "end": 414.48
        },
        {
          "word": "those",
          "start": 414.48,
          "end": 414.72
        },
        {
          "word": "two",
          "start": 414.72,
          "end": 414.88
        },
        {
          "word": "deliveries.",
          "start": 414.88,
          "end": 415.98
        }
      ]
    },
    {
      "orderIndex": 49,
      "startTime": 416.16,
      "endTime": 427.64,
      "text": "And finally, volume. I can get really excited by using volume. Sorry about that, if I startled anybody. Or, I can have you really pay attention by getting very quiet.",
      "translationVi": "Và cuối cùng: Âm lượng (Volume). Tôi có thể trở nên cực kỳ cuồng nhiệt bằng cách tăng âm lượng. Xin lỗi nhé, nếu tôi vừa làm ai đó giật mình. Hoặc, tôi có thể khiến các bạn phải thực sự dỏng tai chú ý bằng cách nói thật khẽ.",
      "ipaUs": "/ænd ˈfaɪnəli ˈvɑːljuːm aɪ kæn ɡet ˈrɪəli ɪkˈsaɪtɪd baɪ ˈjuːzɪŋ ˈvɑːljuːm ˈsɑːri əˈbaʊt ðæt ɪf aɪ ˈstɑːrtld ˈenibədi ɔːr aɪ kæn hæv juː ˈrɪəli peɪ əˈtenʃn baɪ ˈɡetɪŋ ˈveri ˈkwaɪət/",
      "properNouns": [],
      "keywords": [
        "volume",
        "startled",
        "pay attention",
        "getting very quiet"
      ],
      "explanationAi": "'Startle someone' là làm ai đó giật thót mình. Việc chuyển đột ngột sang âm lượng nhỏ ('getting very quiet') buộc thính giả phải tập trung lắng nghe tuyệt đối.",
      "tokenCount": 30,
      "wordTimings": [
        {
          "word": "And",
          "start": 416.16,
          "end": 416.64
        },
        {
          "word": "finally,",
          "start": 416.64,
          "end": 417.04
        },
        {
          "word": "volume.",
          "start": 417.04,
          "end": 418.32
        },
        {
          "word": "I",
          "start": 418.32,
          "end": 418.48
        },
        {
          "word": "can",
          "start": 418.48,
          "end": 418.64
        },
        {
          "word": "get",
          "start": 418.64,
          "end": 419.04
        },
        {
          "word": "really",
          "start": 419.04,
          "end": 419.44
        },
        {
          "word": "excited",
          "start": 419.44,
          "end": 420.88
        },
        {
          "word": "by",
          "start": 420.88,
          "end": 421.2
        },
        {
          "word": "using",
          "start": 421.2,
          "end": 421.52
        },
        {
          "word": "volume.",
          "start": 421.52,
          "end": 421.84
        },
        {
          "word": "Sorry",
          "start": 421.84,
          "end": 422
        },
        {
          "word": "about",
          "start": 422,
          "end": 422.16
        },
        {
          "word": "that,",
          "start": 422.16,
          "end": 422.32
        },
        {
          "word": "if",
          "start": 422.32,
          "end": 422.48
        },
        {
          "word": "I",
          "start": 422.48,
          "end": 422.56
        },
        {
          "word": "startled",
          "start": 422.56,
          "end": 422.96
        },
        {
          "word": "anybody.",
          "start": 422.96,
          "end": 424.08
        },
        {
          "word": "Or,",
          "start": 424.08,
          "end": 424.32
        },
        {
          "word": "I",
          "start": 424.32,
          "end": 424.4
        },
        {
          "word": "can",
          "start": 424.4,
          "end": 424.56
        },
        {
          "word": "have",
          "start": 424.56,
          "end": 424.8
        },
        {
          "word": "you",
          "start": 424.8,
          "end": 425.04
        },
        {
          "word": "really",
          "start": 425.04,
          "end": 425.44
        },
        {
          "word": "pay",
          "start": 425.44,
          "end": 425.68
        },
        {
          "word": "attention",
          "start": 425.68,
          "end": 426.24
        },
        {
          "word": "by",
          "start": 426.24,
          "end": 426.4
        },
        {
          "word": "getting",
          "start": 426.4,
          "end": 426.72
        },
        {
          "word": "very",
          "start": 426.72,
          "end": 427.04
        },
        {
          "word": "quiet.",
          "start": 427.04,
          "end": 427.64
        }
      ]
    },
    {
      "orderIndex": 50,
      "startTime": 428.61,
      "endTime": 441.03,
      "text": "Some people broadcast the whole time. Try not to do that. That's called sodcasting, imposing your sound on people around you carelessly and inconsiderately. Not nice.",
      "translationVi": "Một số người nói oang oang suốt cả buổi. Hãy cố gắng đừng làm như thế. Điều đó được gọi là 'sodcasting' — hành vi áp đặt âm thanh của mình lên những người xung quanh một cách cẩu thả và thiếu tế nhị. Thật chẳng hay ho gì.",
      "ipaUs": "/sʌm ˈpiːpl ˈbrɔːdkæst ðə hoʊl taɪm traɪ nɑːt tuː duː ðæt ðæts kɔːld ˈsɑːdkæstɪŋ ɪmˈpoʊzɪŋ jʊər saʊnd ɑːn ˈpiːpl əˈraʊnd juː ˈkerləsli ænd ˌɪnkənˈsɪdərətli nɑːt naɪs/",
      "properNouns": [],
      "keywords": [
        "broadcast",
        "sodcasting",
        "imposing your sound",
        "inconsiderately"
      ],
      "explanationAi": "'Sodcasting' là tiếng lóng của người Anh chỉ hành vi bật nhạc hoặc nói quá to ở nơi công cộng gây phiền hà cho người khác.",
      "tokenCount": 26,
      "wordTimings": [
        {
          "word": "Some",
          "start": 428.61,
          "end": 428.88
        },
        {
          "word": "people",
          "start": 428.88,
          "end": 429.2
        },
        {
          "word": "broadcast",
          "start": 429.2,
          "end": 429.84
        },
        {
          "word": "the",
          "start": 429.84,
          "end": 429.92
        },
        {
          "word": "whole",
          "start": 429.92,
          "end": 430.24
        },
        {
          "word": "time.",
          "start": 430.24,
          "end": 430.56
        },
        {
          "word": "Try",
          "start": 430.56,
          "end": 430.88
        },
        {
          "word": "not",
          "start": 430.88,
          "end": 431.12
        },
        {
          "word": "to",
          "start": 431.12,
          "end": 431.28
        },
        {
          "word": "do",
          "start": 431.28,
          "end": 431.44
        },
        {
          "word": "that.",
          "start": 431.44,
          "end": 432.08
        },
        {
          "word": "That's",
          "start": 432.08,
          "end": 432.32
        },
        {
          "word": "called",
          "start": 432.32,
          "end": 433.92
        },
        {
          "word": "sodcasting,",
          "start": 433.92,
          "end": 435.52
        },
        {
          "word": "imposing",
          "start": 435.52,
          "end": 436.08
        },
        {
          "word": "your",
          "start": 436.08,
          "end": 436.32
        },
        {
          "word": "sound",
          "start": 436.32,
          "end": 436.72
        },
        {
          "word": "on",
          "start": 436.72,
          "end": 436.88
        },
        {
          "word": "people",
          "start": 436.88,
          "end": 437.2
        },
        {
          "word": "around",
          "start": 437.2,
          "end": 437.52
        },
        {
          "word": "you",
          "start": 437.52,
          "end": 437.92
        },
        {
          "word": "carelessly",
          "start": 437.92,
          "end": 438.72
        },
        {
          "word": "and",
          "start": 438.72,
          "end": 439.04
        },
        {
          "word": "inconsiderately.",
          "start": 439.04,
          "end": 439.92
        },
        {
          "word": "Not",
          "start": 439.92,
          "end": 440.08
        },
        {
          "word": "nice.",
          "start": 440.08,
          "end": 441.03
        }
      ]
    },
    {
      "orderIndex": 51,
      "startTime": 441.15,
      "endTime": 454.58,
      "text": "Of course, where this all comes into play most of all is when you've got something really important to do. It might be standing on a stage like this and giving a talk to people. It might be proposing marriage, asking for a raise, a wedding speech.",
      "translationVi": "Dĩ nhiên, tất cả những điều này sẽ phát huy tác dụng rõ rệt nhất khi bạn có một việc hệ trọng cần thực hiện. Đó có thể là khi đứng trên sân khấu như thế này để diễn thuyết, khi cầu hôn, xin tăng lương, hay phát biểu trong đám cưới.",
      "ipaUs": "/əv kɔːrs wer ðɪs ɔːl kʌmz ˈɪntuː pleɪ moʊst əv ɔːl ɪz wen juːv ɡɑːt ˈsʌmθɪŋ ˈrɪəli ɪmˈpɔːrtnt tuː duː ɪt maɪt biː ˈstændɪŋ ɑːn ə steɪdʒ laɪk ðɪs ænd ˈɡɪvɪŋ ə tɔːk tuː ˈpiːpl ɪt maɪt biː prəˈpoʊzɪŋ ˈmærɪdʒ ˈæskɪŋ fɔːr ə reɪz ə ˈwedɪŋ spiːtʃ/",
      "properNouns": [],
      "keywords": [
        "comes into play",
        "proposing marriage",
        "asking for a raise",
        "wedding speech"
      ],
      "explanationAi": "Thành ngữ 'come into play' nghĩa là bắt đầu phát huy tác dụng hoặc có ảnh hưởng quan trọng trong hoàn cảnh thực tế.",
      "tokenCount": 47,
      "wordTimings": [
        {
          "word": "Of",
          "start": 441.15,
          "end": 441.6
        },
        {
          "word": "course,",
          "start": 441.6,
          "end": 442
        },
        {
          "word": "where",
          "start": 442,
          "end": 442.16
        },
        {
          "word": "this",
          "start": 442.16,
          "end": 442.4
        },
        {
          "word": "all",
          "start": 442.4,
          "end": 442.56
        },
        {
          "word": "comes",
          "start": 442.56,
          "end": 442.8
        },
        {
          "word": "into",
          "start": 442.8,
          "end": 442.96
        },
        {
          "word": "play",
          "start": 442.96,
          "end": 443.2
        },
        {
          "word": "most",
          "start": 443.2,
          "end": 443.44
        },
        {
          "word": "of",
          "start": 443.44,
          "end": 443.6
        },
        {
          "word": "all",
          "start": 443.6,
          "end": 444
        },
        {
          "word": "is",
          "start": 444,
          "end": 444.16
        },
        {
          "word": "when",
          "start": 444.16,
          "end": 444.32
        },
        {
          "word": "you've",
          "start": 444.32,
          "end": 444.48
        },
        {
          "word": "got",
          "start": 444.48,
          "end": 444.64
        },
        {
          "word": "something",
          "start": 444.64,
          "end": 445.04
        },
        {
          "word": "really",
          "start": 445.04,
          "end": 445.36
        },
        {
          "word": "important",
          "start": 445.36,
          "end": 445.68
        },
        {
          "word": "to",
          "start": 445.68,
          "end": 445.76
        },
        {
          "word": "do.",
          "start": 445.76,
          "end": 445.92
        },
        {
          "word": "It",
          "start": 445.92,
          "end": 446
        },
        {
          "word": "might",
          "start": 446,
          "end": 446.16
        },
        {
          "word": "be",
          "start": 446.16,
          "end": 446.32
        },
        {
          "word": "standing",
          "start": 446.32,
          "end": 446.64
        },
        {
          "word": "on",
          "start": 446.64,
          "end": 446.72
        },
        {
          "word": "a",
          "start": 446.72,
          "end": 446.88
        },
        {
          "word": "stage",
          "start": 446.88,
          "end": 447.28
        },
        {
          "word": "like",
          "start": 447.28,
          "end": 447.52
        },
        {
          "word": "this",
          "start": 447.52,
          "end": 447.76
        },
        {
          "word": "and",
          "start": 447.76,
          "end": 447.84
        },
        {
          "word": "giving",
          "start": 447.84,
          "end": 448.08
        },
        {
          "word": "a",
          "start": 448.08,
          "end": 448.16
        },
        {
          "word": "talk",
          "start": 448.16,
          "end": 448.4
        },
        {
          "word": "to",
          "start": 448.4,
          "end": 448.56
        },
        {
          "word": "people.",
          "start": 448.56,
          "end": 449.12
        },
        {
          "word": "It",
          "start": 449.12,
          "end": 449.2
        },
        {
          "word": "might",
          "start": 449.2,
          "end": 449.36
        },
        {
          "word": "be",
          "start": 449.36,
          "end": 449.6
        },
        {
          "word": "proposing",
          "start": 449.6,
          "end": 450.08
        },
        {
          "word": "marriage,",
          "start": 450.08,
          "end": 451.6
        },
        {
          "word": "asking",
          "start": 451.6,
          "end": 452
        },
        {
          "word": "for",
          "start": 452,
          "end": 452.16
        },
        {
          "word": "a",
          "start": 452.16,
          "end": 452.24
        },
        {
          "word": "raise,",
          "start": 452.24,
          "end": 453.92
        },
        {
          "word": "a",
          "start": 453.92,
          "end": 454
        },
        {
          "word": "wedding",
          "start": 454,
          "end": 454.32
        },
        {
          "word": "speech.",
          "start": 454.32,
          "end": 454.58
        }
      ]
    },
    {
      "orderIndex": 52,
      "startTime": 454.7,
      "endTime": 467.21,
      "text": "Whatever it is, if it's really important, you owe it to yourself to look at this toolbox and the engine that it's going to work on, and no engine works well without being warmed up. Warm up your voice.",
      "translationVi": "Dù là việc gì đi chăng nữa, nếu nó thực sự hệ trọng, bạn nợ bản thân việc nhìn lại hộp công cụ này và cỗ máy mà nó vận hành; và chẳng có cỗ máy nào hoạt động trơn tru mà không được khởi động. Hãy khởi động giọng nói của bạn.",
      "ipaUs": "/wʌtˈevər ɪt ɪz ɪf ɪts ˈrɪəli ɪmˈpɔːrtnt juː oʊ ɪt tuː jʊərˈself tuː lʊk æt ðɪs ˈtuːlbɑːks ænd ði ˈendʒɪn ðæt ɪts ˈɡoʊɪŋ tuː wɜːrk ɑːn ænd noʊ ˈendʒɪn wɜːrks wel wɪˈðaʊt ˈbiːɪŋ wɔːrmd ʌp wɔːrm ʌp jʊər vɔɪs/",
      "properNouns": [],
      "keywords": [
        "owe it to yourself",
        "toolbox",
        "engine",
        "warm up your voice"
      ],
      "explanationAi": "'You owe it to yourself' là lời khuyên mạnh mẽ: bạn có bổn phận với chính bản thân mình phải chuẩn bị kỹ càng.",
      "tokenCount": 39,
      "wordTimings": [
        {
          "word": "Whatever",
          "start": 454.7,
          "end": 455.04
        },
        {
          "word": "it",
          "start": 455.04,
          "end": 455.2
        },
        {
          "word": "is,",
          "start": 455.2,
          "end": 455.84
        },
        {
          "word": "if",
          "start": 455.84,
          "end": 456
        },
        {
          "word": "it's",
          "start": 456,
          "end": 456.24
        },
        {
          "word": "really",
          "start": 456.24,
          "end": 456.48
        },
        {
          "word": "important,",
          "start": 456.48,
          "end": 456.88
        },
        {
          "word": "you",
          "start": 456.88,
          "end": 457.04
        },
        {
          "word": "owe",
          "start": 457.04,
          "end": 457.28
        },
        {
          "word": "it",
          "start": 457.28,
          "end": 457.36
        },
        {
          "word": "to",
          "start": 457.36,
          "end": 457.52
        },
        {
          "word": "yourself",
          "start": 457.52,
          "end": 458.48
        },
        {
          "word": "to",
          "start": 458.48,
          "end": 458.64
        },
        {
          "word": "look",
          "start": 458.64,
          "end": 458.88
        },
        {
          "word": "at",
          "start": 458.88,
          "end": 459.04
        },
        {
          "word": "this",
          "start": 459.04,
          "end": 459.44
        },
        {
          "word": "toolbox",
          "start": 459.44,
          "end": 460.48
        },
        {
          "word": "and",
          "start": 460.48,
          "end": 460.56
        },
        {
          "word": "the",
          "start": 460.56,
          "end": 460.88
        },
        {
          "word": "engine",
          "start": 460.88,
          "end": 461.44
        },
        {
          "word": "that",
          "start": 461.44,
          "end": 461.6
        },
        {
          "word": "it's",
          "start": 461.6,
          "end": 461.84
        },
        {
          "word": "going",
          "start": 461.84,
          "end": 461.92
        },
        {
          "word": "to",
          "start": 461.92,
          "end": 462
        },
        {
          "word": "work",
          "start": 462,
          "end": 462.24
        },
        {
          "word": "on,",
          "start": 462.24,
          "end": 462.48
        },
        {
          "word": "and",
          "start": 462.48,
          "end": 462.56
        },
        {
          "word": "no",
          "start": 462.56,
          "end": 462.8
        },
        {
          "word": "engine",
          "start": 462.8,
          "end": 463.12
        },
        {
          "word": "works",
          "start": 463.12,
          "end": 463.36
        },
        {
          "word": "well",
          "start": 463.36,
          "end": 463.6
        },
        {
          "word": "without",
          "start": 463.6,
          "end": 463.92
        },
        {
          "word": "being",
          "start": 463.92,
          "end": 464.16
        },
        {
          "word": "warmed",
          "start": 464.16,
          "end": 464.48
        },
        {
          "word": "up.",
          "start": 464.48,
          "end": 465.52
        },
        {
          "word": "Warm",
          "start": 465.52,
          "end": 465.76
        },
        {
          "word": "up",
          "start": 465.76,
          "end": 466
        },
        {
          "word": "your",
          "start": 466,
          "end": 466.16
        },
        {
          "word": "voice.",
          "start": 466.16,
          "end": 467.21
        }
      ]
    },
    {
      "orderIndex": 53,
      "startTime": 467.38,
      "endTime": 481.62,
      "text": "Actually, let me show you how to do that. Would you all like to stand up for a moment? I'm going to show you the six vocal warm-up exercises that I do before every talk I ever do. Any time you're going to talk to anybody important, do these.",
      "translationVi": "Thực ra, để tôi chỉ cho bạn cách làm điều đó. Mọi người có thể đứng dậy một chút được không? Tôi sẽ chỉ cho bạn 6 bài tập khởi động giọng nói mà tôi luôn thực hiện trước bất kỳ bài diễn thuyết nào. Bất cứ khi nào bạn chuẩn bị nói chuyện với một ai đó quan trọng, hãy làm những bài tập này.",
      "ipaUs": "/ˈæktʃuəli let miː ʃoʊ juː haʊ tuː duː ðæt wʊd juː ɔːl laɪk tuː stænd ʌp fɔːr ə ˈmoʊmənt aɪm ˈɡoʊɪŋ tuː ʃoʊ juː ðə sɪks ˈvoʊkl wɔːrm ʌp ˈeksərsaɪzɪz ðæt aɪ duː bɪˈfɔːr ˈevri tɔːk aɪ ˈevər duː ˈeni taɪm jʊər ˈɡoʊɪŋ tuː tɔːk tuː ˈenibədi ɪmˈpɔːrtnt duː ðiːz/",
      "properNouns": [],
      "keywords": [
        "stand up",
        "six vocal warm-up exercises",
        "before every talk",
        "important"
      ],
      "explanationAi": "Khởi động thanh quản ('vocal warm-up') giải phóng căng thẳng ở cơ hoành, cổ và môi trước khi phát biểu trước công chúng.",
      "tokenCount": 49,
      "wordTimings": [
        {
          "word": "Actually,",
          "start": 467.38,
          "end": 468.32
        },
        {
          "word": "let",
          "start": 468.32,
          "end": 468.48
        },
        {
          "word": "me",
          "start": 468.48,
          "end": 468.56
        },
        {
          "word": "show",
          "start": 468.56,
          "end": 468.72
        },
        {
          "word": "you",
          "start": 468.72,
          "end": 468.8
        },
        {
          "word": "how",
          "start": 468.8,
          "end": 468.96
        },
        {
          "word": "to",
          "start": 468.96,
          "end": 469.04
        },
        {
          "word": "do",
          "start": 469.04,
          "end": 469.12
        },
        {
          "word": "that.",
          "start": 469.12,
          "end": 469.28
        },
        {
          "word": "Would",
          "start": 469.28,
          "end": 469.44
        },
        {
          "word": "you",
          "start": 469.44,
          "end": 469.6
        },
        {
          "word": "all",
          "start": 469.6,
          "end": 469.76
        },
        {
          "word": "like",
          "start": 469.76,
          "end": 469.92
        },
        {
          "word": "to",
          "start": 469.92,
          "end": 470.08
        },
        {
          "word": "stand",
          "start": 470.08,
          "end": 470.48
        },
        {
          "word": "up",
          "start": 470.48,
          "end": 470.96
        },
        {
          "word": "for",
          "start": 470.96,
          "end": 471.12
        },
        {
          "word": "a",
          "start": 471.12,
          "end": 471.2
        },
        {
          "word": "moment?",
          "start": 471.2,
          "end": 472.64
        },
        {
          "word": "I'm",
          "start": 472.64,
          "end": 472.8
        },
        {
          "word": "going",
          "start": 472.8,
          "end": 472.96
        },
        {
          "word": "to",
          "start": 472.96,
          "end": 473.04
        },
        {
          "word": "show",
          "start": 473.04,
          "end": 473.2
        },
        {
          "word": "you",
          "start": 473.2,
          "end": 473.28
        },
        {
          "word": "the",
          "start": 473.28,
          "end": 473.44
        },
        {
          "word": "six",
          "start": 473.44,
          "end": 473.76
        },
        {
          "word": "vocal",
          "start": 473.76,
          "end": 474.08
        },
        {
          "word": "warm-up",
          "start": 474.08,
          "end": 474.56
        },
        {
          "word": "exercises",
          "start": 474.56,
          "end": 475.52
        },
        {
          "word": "that",
          "start": 475.52,
          "end": 475.84
        },
        {
          "word": "I",
          "start": 475.84,
          "end": 476
        },
        {
          "word": "do",
          "start": 476,
          "end": 476.48
        },
        {
          "word": "before",
          "start": 476.48,
          "end": 476.96
        },
        {
          "word": "every",
          "start": 476.96,
          "end": 477.2
        },
        {
          "word": "talk",
          "start": 477.2,
          "end": 477.52
        },
        {
          "word": "I",
          "start": 477.52,
          "end": 477.68
        },
        {
          "word": "ever",
          "start": 477.68,
          "end": 477.92
        },
        {
          "word": "do.",
          "start": 477.92,
          "end": 478.45
        },
        {
          "word": "Any",
          "start": 478.45,
          "end": 478.99
        },
        {
          "word": "time",
          "start": 478.99,
          "end": 479.52
        },
        {
          "word": "you're",
          "start": 479.52,
          "end": 479.6
        },
        {
          "word": "going",
          "start": 479.6,
          "end": 479.68
        },
        {
          "word": "to",
          "start": 479.68,
          "end": 479.76
        },
        {
          "word": "talk",
          "start": 479.76,
          "end": 479.92
        },
        {
          "word": "to",
          "start": 479.92,
          "end": 480.08
        },
        {
          "word": "anybody",
          "start": 480.08,
          "end": 480.4
        },
        {
          "word": "important,",
          "start": 480.4,
          "end": 480.8
        },
        {
          "word": "do",
          "start": 480.8,
          "end": 481.04
        },
        {
          "word": "these.",
          "start": 481.04,
          "end": 481.62
        }
      ]
    },
    {
      "orderIndex": 54,
      "startTime": 481.74,
      "endTime": 492.27,
      "text": "First, arms up, deep breath in, and sigh out, ahhhhh, like that. One more time: ahhhh, very good.",
      "translationVi": "Đầu tiên: giơ hai tay lên cao, hít một hơi thật sâu, và thở hắt ra: 'Aaaaa,' như thế này nhé. Một lần nữa nào: 'Aaaaa,' rất tốt.",
      "ipaUs": "/fɜːrst ɑːrmz ʌp diːp breθ ɪn ænd saɪ aʊt ɑː laɪk ðæt wʌn mɔːr taɪm ɑː ˈveri ɡʊd/",
      "properNouns": [],
      "keywords": [
        "arms up",
        "deep breath in",
        "sigh out",
        "one more time"
      ],
      "explanationAi": "Bài tập thở cơ hoành (deep diaphragmatic breathing) kết hợp tiếng thở dài để giải tỏa áp lực lồng ngực.",
      "tokenCount": 18,
      "wordTimings": [
        {
          "word": "First,",
          "start": 481.74,
          "end": 482.08
        },
        {
          "word": "arms",
          "start": 482.08,
          "end": 482.48
        },
        {
          "word": "up,",
          "start": 482.48,
          "end": 483.76
        },
        {
          "word": "deep",
          "start": 483.76,
          "end": 484
        },
        {
          "word": "breath",
          "start": 484,
          "end": 484.32
        },
        {
          "word": "in,",
          "start": 484.32,
          "end": 484.72
        },
        {
          "word": "and",
          "start": 484.72,
          "end": 485.36
        },
        {
          "word": "sigh",
          "start": 485.36,
          "end": 485.68
        },
        {
          "word": "out,",
          "start": 485.68,
          "end": 486.36
        },
        {
          "word": "ahhhhh,",
          "start": 486.36,
          "end": 487.04
        },
        {
          "word": "like",
          "start": 487.04,
          "end": 487.28
        },
        {
          "word": "that.",
          "start": 487.28,
          "end": 487.68
        },
        {
          "word": "One",
          "start": 487.68,
          "end": 487.84
        },
        {
          "word": "more",
          "start": 487.84,
          "end": 488.08
        },
        {
          "word": "time:",
          "start": 488.08,
          "end": 489.68
        },
        {
          "word": "ahhhh,",
          "start": 489.68,
          "end": 491.28
        },
        {
          "word": "very",
          "start": 491.28,
          "end": 491.52
        },
        {
          "word": "good.",
          "start": 491.52,
          "end": 492.27
        }
      ]
    },
    {
      "orderIndex": 55,
      "startTime": 492.39,
      "endTime": 499.3,
      "text": "Now we're going to warm up our lips, and we're going to go Ba, Ba, Ba, Ba, Ba, Ba, Ba, Ba. Very good.",
      "translationVi": "Bây giờ chúng ta sẽ khởi động cho đôi môi, và chúng ta sẽ phát âm: 'Ba, Ba, Ba, Ba, Ba, Ba, Ba, Ba.' Rất tuyệt vời.",
      "ipaUs": "/naʊ wɪr ˈɡoʊɪŋ tuː wɔːrm ʌp ˈaʊər lɪps ænd wɪr ˈɡoʊɪŋ tuː ɡoʊ bɑː bɑː bɑː bɑː bɑː bɑː bɑː bɑː ˈveri ɡʊd/",
      "properNouns": [],
      "keywords": [
        "warm up our lips",
        "Ba Ba Ba Ba",
        "very good"
      ],
      "explanationAi": "Âm đôi môi bật hơi /b/ kích hoạt tuần hoàn máu và sự dẻo dai của cơ môi trước khi phát âm.",
      "tokenCount": 23,
      "wordTimings": [
        {
          "word": "Now",
          "start": 492.39,
          "end": 492.45
        },
        {
          "word": "we're",
          "start": 492.45,
          "end": 492.51
        },
        {
          "word": "going",
          "start": 492.51,
          "end": 492.58
        },
        {
          "word": "to",
          "start": 492.58,
          "end": 492.64
        },
        {
          "word": "warm",
          "start": 492.64,
          "end": 492.88
        },
        {
          "word": "up",
          "start": 492.88,
          "end": 493.12
        },
        {
          "word": "our",
          "start": 493.12,
          "end": 493.6
        },
        {
          "word": "lips,",
          "start": 493.6,
          "end": 494.08
        },
        {
          "word": "and",
          "start": 494.08,
          "end": 494.16
        },
        {
          "word": "we're",
          "start": 494.16,
          "end": 494.32
        },
        {
          "word": "going",
          "start": 494.32,
          "end": 494.48
        },
        {
          "word": "to",
          "start": 494.48,
          "end": 494.56
        },
        {
          "word": "go",
          "start": 494.56,
          "end": 495
        },
        {
          "word": "Ba,",
          "start": 495,
          "end": 495.43
        },
        {
          "word": "Ba,",
          "start": 495.43,
          "end": 495.87
        },
        {
          "word": "Ba,",
          "start": 495.87,
          "end": 496.3
        },
        {
          "word": "Ba,",
          "start": 496.3,
          "end": 496.74
        },
        {
          "word": "Ba,",
          "start": 496.74,
          "end": 497.17
        },
        {
          "word": "Ba,",
          "start": 497.17,
          "end": 497.61
        },
        {
          "word": "Ba,",
          "start": 497.61,
          "end": 498.04
        },
        {
          "word": "Ba.",
          "start": 498.04,
          "end": 498.48
        },
        {
          "word": "Very",
          "start": 498.48,
          "end": 498.8
        },
        {
          "word": "good.",
          "start": 498.8,
          "end": 499.3
        }
      ]
    },
    {
      "orderIndex": 56,
      "startTime": 499.42,
      "endTime": 506.77,
      "text": "And now, brrrrrrrrrr, just like when you were a kid. Brrrr. Now your lips should be coming alive.",
      "translationVi": "Và bây giờ: 'Brrrrrrrrrr,' giống hệt như hồi các bạn còn bé vậy. 'Brrrr.' Giờ thì đôi môi của bạn đã bắt đầu tràn đầy sức sống rồi đấy.",
      "ipaUs": "/ænd naʊ br̩ː dʒʌst laɪk wen juː wɜːr ə kɪd br̩ː naʊ jʊər lɪps ʃʊd biː ˈkʌmɪŋ əˈlaɪv/",
      "properNouns": [],
      "keywords": [
        "lip trill",
        "when you were a kid",
        "lips coming alive"
      ],
      "explanationAi": "Kỹ thuật rung môi ('lip trill' hay 'lip roll') là bài tập thư giãn cơ miệng kinh điển của các ca sĩ và diễn giả chuyên nghiệp.",
      "tokenCount": 18,
      "wordTimings": [
        {
          "word": "And",
          "start": 499.42,
          "end": 499.52
        },
        {
          "word": "now,",
          "start": 499.52,
          "end": 501.24
        },
        {
          "word": "brrrrrrrrrr,",
          "start": 501.24,
          "end": 502.96
        },
        {
          "word": "just",
          "start": 502.96,
          "end": 503.12
        },
        {
          "word": "like",
          "start": 503.12,
          "end": 503.28
        },
        {
          "word": "when",
          "start": 503.28,
          "end": 503.44
        },
        {
          "word": "you",
          "start": 503.44,
          "end": 503.52
        },
        {
          "word": "were",
          "start": 503.52,
          "end": 503.6
        },
        {
          "word": "a",
          "start": 503.6,
          "end": 503.68
        },
        {
          "word": "kid.",
          "start": 503.68,
          "end": 504.28
        },
        {
          "word": "Brrrr.",
          "start": 504.28,
          "end": 504.88
        },
        {
          "word": "Now",
          "start": 504.88,
          "end": 505.04
        },
        {
          "word": "your",
          "start": 505.04,
          "end": 505.28
        },
        {
          "word": "lips",
          "start": 505.28,
          "end": 505.6
        },
        {
          "word": "should",
          "start": 505.6,
          "end": 505.76
        },
        {
          "word": "be",
          "start": 505.76,
          "end": 505.92
        },
        {
          "word": "coming",
          "start": 505.92,
          "end": 506.24
        },
        {
          "word": "alive.",
          "start": 506.24,
          "end": 506.77
        }
      ]
    },
    {
      "orderIndex": 57,
      "startTime": 506.89,
      "endTime": 514.98,
      "text": "We're going to do the tongue next with exaggerated la, la, la, la, la, la, la, la, la. Beautiful. You're getting really good at this.",
      "translationVi": "Tiếp theo chúng ta sẽ khởi động lưỡi với âm 'la, la, la, la, la, la, la, la, la' thật dứt khoát và cường điệu. Tuyệt đẹp. Các bạn đang làm rất cừ đấy.",
      "ipaUs": "/wɪr ˈɡoʊɪŋ tuː duː ðə tʌŋ nekst wɪð ɪɡˈzædʒəreɪtɪd lɑː lɑː lɑː lɑː lɑː lɑː lɑː lɑː lɑː ˈbjuːtɪfl jʊər ˈɡetɪŋ ˈrɪəli ɡʊd æt ðɪs/",
      "properNouns": [],
      "keywords": [
        "the tongue",
        "exaggerated",
        "la la la",
        "getting really good"
      ],
      "explanationAi": "Âm /l/ đánh vào đầu vòm họng giúp giải phóng đầu lưỡi để phát âm chuẩn xác từng phụ âm.",
      "tokenCount": 25,
      "wordTimings": [
        {
          "word": "We're",
          "start": 506.89,
          "end": 506.96
        },
        {
          "word": "going",
          "start": 506.96,
          "end": 507.12
        },
        {
          "word": "to",
          "start": 507.12,
          "end": 507.2
        },
        {
          "word": "do",
          "start": 507.2,
          "end": 507.36
        },
        {
          "word": "the",
          "start": 507.36,
          "end": 507.52
        },
        {
          "word": "tongue",
          "start": 507.52,
          "end": 507.76
        },
        {
          "word": "next",
          "start": 507.76,
          "end": 508.4
        },
        {
          "word": "with",
          "start": 508.4,
          "end": 508.72
        },
        {
          "word": "exaggerated",
          "start": 508.72,
          "end": 509.16
        },
        {
          "word": "la,",
          "start": 509.16,
          "end": 509.6
        },
        {
          "word": "la,",
          "start": 509.6,
          "end": 510.04
        },
        {
          "word": "la,",
          "start": 510.04,
          "end": 510.48
        },
        {
          "word": "la,",
          "start": 510.48,
          "end": 510.92
        },
        {
          "word": "la,",
          "start": 510.92,
          "end": 511.36
        },
        {
          "word": "la,",
          "start": 511.36,
          "end": 511.8
        },
        {
          "word": "la,",
          "start": 511.8,
          "end": 512.24
        },
        {
          "word": "la,",
          "start": 512.24,
          "end": 512.68
        },
        {
          "word": "la.",
          "start": 512.68,
          "end": 513.12
        },
        {
          "word": "Beautiful.",
          "start": 513.12,
          "end": 513.6
        },
        {
          "word": "You're",
          "start": 513.6,
          "end": 513.76
        },
        {
          "word": "getting",
          "start": 513.76,
          "end": 514
        },
        {
          "word": "really",
          "start": 514,
          "end": 514.16
        },
        {
          "word": "good",
          "start": 514.16,
          "end": 514.32
        },
        {
          "word": "at",
          "start": 514.32,
          "end": 514.4
        },
        {
          "word": "this.",
          "start": 514.4,
          "end": 514.98
        }
      ]
    },
    {
      "orderIndex": 58,
      "startTime": 515.1,
      "endTime": 520.09,
      "text": "And then, roll an R: Rrrrrrr. That's like champagne for the tongue.",
      "translationVi": "Và sau đó là rung đầu lưỡi với âm R: 'Rrrrrrr.' Nó giống như một ly sâm-panh sảng khoái dành riêng cho chiếc lưỡi vậy.",
      "ipaUs": "/ænd ðen roʊl ən ɑːr r̩ː ðæts laɪk ʃæmˈpeɪn fɔːr ðə tʌŋ/",
      "properNouns": [
        "R"
      ],
      "keywords": [
        "roll an R",
        "champagne for the tongue"
      ],
      "explanationAi": "Cách ví von 'champagne for the tongue' miêu tả cảm giác tê rần sảng khoái khi thực hiện kỹ thuật cuộn lưỡi rung âm R.",
      "tokenCount": 12,
      "wordTimings": [
        {
          "word": "And",
          "start": 515.1,
          "end": 515.61
        },
        {
          "word": "then,",
          "start": 515.61,
          "end": 516.12
        },
        {
          "word": "roll",
          "start": 516.12,
          "end": 516.63
        },
        {
          "word": "an",
          "start": 516.63,
          "end": 517.14
        },
        {
          "word": "R:",
          "start": 517.14,
          "end": 517.65
        },
        {
          "word": "Rrrrrrr.",
          "start": 517.65,
          "end": 518.16
        },
        {
          "word": "That's",
          "start": 518.16,
          "end": 518.4
        },
        {
          "word": "like",
          "start": 518.4,
          "end": 518.64
        },
        {
          "word": "champagne",
          "start": 518.64,
          "end": 519.12
        },
        {
          "word": "for",
          "start": 519.12,
          "end": 519.28
        },
        {
          "word": "the",
          "start": 519.28,
          "end": 519.36
        },
        {
          "word": "tongue.",
          "start": 519.36,
          "end": 520.09
        }
      ]
    },
    {
      "orderIndex": 59,
      "startTime": 520.21,
      "endTime": 528.48,
      "text": "Finally, and if I can only do one, the pros call this the siren. It's really good. It starts with \"we\" and goes to \"aw.\" The \"we\" is high, the \"aw\" is low.",
      "translationVi": "Cuối cùng, và nếu tôi chỉ được chọn làm một bài duy nhất, giới chuyên nghiệp gọi đây là 'tiếng còi báo động'. Nó cực kỳ hiệu quả: bắt đầu bằng âm 'we' và lượn xuống âm 'aw'. Âm 'we' ở nốt cao, còn 'aw' ở nốt trầm.",
      "ipaUs": "/ˈfaɪnəli ænd ɪf aɪ kæn ˈoʊnli duː wʌn ðə proʊz kɔːl ðɪs ðə ˈsaɪrən ɪts ˈrɪəli ɡʊd ɪt stɑːrts wɪð wiː ænd ɡoʊz tuː ɔː ðə wiː ɪz haɪ ði ɔː ɪz loʊ/",
      "properNouns": [],
      "keywords": [
        "the pros",
        "the siren",
        "we and aw",
        "high and low"
      ],
      "explanationAi": "'Vocal siren' là kỹ thuật trượt âm mượt mà giữa các quãng giọng từ cao xuống thấp để mở rộng âm vực.",
      "tokenCount": 33,
      "wordTimings": [
        {
          "word": "Finally,",
          "start": 520.21,
          "end": 520.8
        },
        {
          "word": "and",
          "start": 520.8,
          "end": 520.96
        },
        {
          "word": "if",
          "start": 520.96,
          "end": 521.12
        },
        {
          "word": "I",
          "start": 521.12,
          "end": 521.2
        },
        {
          "word": "can",
          "start": 521.2,
          "end": 521.36
        },
        {
          "word": "only",
          "start": 521.36,
          "end": 521.68
        },
        {
          "word": "do",
          "start": 521.68,
          "end": 521.92
        },
        {
          "word": "one,",
          "start": 521.92,
          "end": 522.56
        },
        {
          "word": "the",
          "start": 522.56,
          "end": 522.72
        },
        {
          "word": "pros",
          "start": 522.72,
          "end": 523.04
        },
        {
          "word": "call",
          "start": 523.04,
          "end": 523.28
        },
        {
          "word": "this",
          "start": 523.28,
          "end": 523.44
        },
        {
          "word": "the",
          "start": 523.44,
          "end": 523.68
        },
        {
          "word": "siren.",
          "start": 523.68,
          "end": 524.24
        },
        {
          "word": "It's",
          "start": 524.24,
          "end": 524.48
        },
        {
          "word": "really",
          "start": 524.48,
          "end": 524.72
        },
        {
          "word": "good.",
          "start": 524.72,
          "end": 525.2
        },
        {
          "word": "It",
          "start": 525.2,
          "end": 525.44
        },
        {
          "word": "starts",
          "start": 525.44,
          "end": 525.68
        },
        {
          "word": "with",
          "start": 525.68,
          "end": 525.92
        },
        {
          "word": "\"we\"",
          "start": 525.92,
          "end": 526.24
        },
        {
          "word": "and",
          "start": 526.24,
          "end": 526.32
        },
        {
          "word": "goes",
          "start": 526.32,
          "end": 526.56
        },
        {
          "word": "to",
          "start": 526.56,
          "end": 526.72
        },
        {
          "word": "\"aw.\"",
          "start": 526.72,
          "end": 526.88
        },
        {
          "word": "The",
          "start": 526.88,
          "end": 527.04
        },
        {
          "word": "\"we\"",
          "start": 527.04,
          "end": 527.2
        },
        {
          "word": "is",
          "start": 527.2,
          "end": 527.28
        },
        {
          "word": "high,",
          "start": 527.28,
          "end": 527.52
        },
        {
          "word": "the",
          "start": 527.52,
          "end": 527.68
        },
        {
          "word": "\"aw\"",
          "start": 527.68,
          "end": 527.84
        },
        {
          "word": "is",
          "start": 527.84,
          "end": 528
        },
        {
          "word": "low.",
          "start": 528,
          "end": 528.48
        }
      ]
    },
    {
      "orderIndex": 60,
      "startTime": 528.6,
      "endTime": 538.35,
      "text": "So you go, weeeaawww, weeeaawww. Fantastic. Give yourselves a round of applause. Take a seat, thank you.",
      "translationVi": "Thế nên bạn sẽ tạo âm: 'Weeeaawww, weeeaawww.' Tuyệt vời lắm. Hãy tự thưởng cho mình một tràng pháo tay nào. Xin mời các bạn ngồi xuống, cảm ơn mọi người.",
      "ipaUs": "/soʊ juː ɡoʊ wiːˈɔː wiːˈɔː fænˈtæstɪk ɡɪv jʊərˈselvz ə raʊnd əv əˈplɔːz teɪk ə siːt θæŋk juː/",
      "properNouns": [],
      "keywords": [
        "weeeaawww",
        "fantastic",
        "round of applause",
        "take a seat"
      ],
      "explanationAi": "'Give someone a round of applause' là thành ngữ kinh điển mời khán giả vỗ tay tán thưởng.",
      "tokenCount": 17,
      "wordTimings": [
        {
          "word": "So",
          "start": 528.6,
          "end": 530.72
        },
        {
          "word": "you",
          "start": 530.72,
          "end": 532.84
        },
        {
          "word": "go,",
          "start": 532.84,
          "end": 533.55
        },
        {
          "word": "weeeaawww,",
          "start": 533.55,
          "end": 534.25
        },
        {
          "word": "weeeaawww.",
          "start": 534.25,
          "end": 534.96
        },
        {
          "word": "Fantastic.",
          "start": 534.96,
          "end": 535.52
        },
        {
          "word": "Give",
          "start": 535.52,
          "end": 535.68
        },
        {
          "word": "yourselves",
          "start": 535.68,
          "end": 536
        },
        {
          "word": "a",
          "start": 536,
          "end": 536.08
        },
        {
          "word": "round",
          "start": 536.08,
          "end": 536.24
        },
        {
          "word": "of",
          "start": 536.24,
          "end": 536.4
        },
        {
          "word": "applause.",
          "start": 536.4,
          "end": 536.8
        },
        {
          "word": "Take",
          "start": 536.8,
          "end": 537.04
        },
        {
          "word": "a",
          "start": 537.04,
          "end": 537.12
        },
        {
          "word": "seat,",
          "start": 537.12,
          "end": 537.36
        },
        {
          "word": "thank",
          "start": 537.36,
          "end": 537.52
        },
        {
          "word": "you.",
          "start": 537.52,
          "end": 538.35
        }
      ]
    },
    {
      "orderIndex": 61,
      "startTime": 539.58,
      "endTime": 549.02,
      "text": "Next time you speak, do those in advance. Now let me just put this in context to close. This is a serious point here. This is where we are now, right?",
      "translationVi": "Lần tới khi chuẩn bị phát biểu, hãy tập những bài đó từ trước nhé. Giờ hãy để tôi đặt điều này vào bối cảnh chung để khép lại bài nói. Đây là một điểm hết sức nghiêm túc. Đây chính là thực trạng của chúng ta hiện nay, phải không nào?",
      "ipaUs": "/nekst taɪm juː spiːk duː ðoʊz ɪn ədˈvæns naʊ let miː dʒʌst pʊt ðɪs ɪn ˈkɑːntekst tuː kloʊz ðɪs ɪz ə ˈsɪriəs pɔɪnt hɪr ðɪs ɪz wer wiː ɑːr naʊ raɪt/",
      "properNouns": [],
      "keywords": [
        "in advance",
        "put this in context",
        "serious point",
        "where we are now"
      ],
      "explanationAi": "'Put something in context' nghĩa là đặt một vấn đề vào bức tranh tổng thể sâu rộng hơn để nhìn nhận đúng giá trị.",
      "tokenCount": 31,
      "wordTimings": [
        {
          "word": "Next",
          "start": 539.58,
          "end": 539.92
        },
        {
          "word": "time",
          "start": 539.92,
          "end": 540.16
        },
        {
          "word": "you",
          "start": 540.16,
          "end": 540.32
        },
        {
          "word": "speak,",
          "start": 540.32,
          "end": 540.96
        },
        {
          "word": "do",
          "start": 540.96,
          "end": 541.12
        },
        {
          "word": "those",
          "start": 541.12,
          "end": 541.52
        },
        {
          "word": "in",
          "start": 541.52,
          "end": 541.68
        },
        {
          "word": "advance.",
          "start": 541.68,
          "end": 542.32
        },
        {
          "word": "Now",
          "start": 542.32,
          "end": 542.64
        },
        {
          "word": "let",
          "start": 542.64,
          "end": 542.8
        },
        {
          "word": "me",
          "start": 542.8,
          "end": 542.88
        },
        {
          "word": "just",
          "start": 542.88,
          "end": 543.12
        },
        {
          "word": "put",
          "start": 543.12,
          "end": 543.28
        },
        {
          "word": "this",
          "start": 543.28,
          "end": 543.44
        },
        {
          "word": "in",
          "start": 543.44,
          "end": 543.6
        },
        {
          "word": "context",
          "start": 543.6,
          "end": 544.08
        },
        {
          "word": "to",
          "start": 544.08,
          "end": 544.24
        },
        {
          "word": "close.",
          "start": 544.24,
          "end": 545.2
        },
        {
          "word": "This",
          "start": 545.2,
          "end": 545.44
        },
        {
          "word": "is",
          "start": 545.44,
          "end": 545.6
        },
        {
          "word": "a",
          "start": 545.6,
          "end": 545.76
        },
        {
          "word": "serious",
          "start": 545.76,
          "end": 546.24
        },
        {
          "word": "point",
          "start": 546.24,
          "end": 546.56
        },
        {
          "word": "here.",
          "start": 546.56,
          "end": 547.52
        },
        {
          "word": "This",
          "start": 547.52,
          "end": 547.76
        },
        {
          "word": "is",
          "start": 547.76,
          "end": 548
        },
        {
          "word": "where",
          "start": 548,
          "end": 548.24
        },
        {
          "word": "we",
          "start": 548.24,
          "end": 548.4
        },
        {
          "word": "are",
          "start": 548.4,
          "end": 548.56
        },
        {
          "word": "now,",
          "start": 548.56,
          "end": 548.88
        },
        {
          "word": "right?",
          "start": 548.88,
          "end": 549.02
        }
      ]
    },
    {
      "orderIndex": 62,
      "startTime": 549.14,
      "endTime": 558.71,
      "text": "We speak not very well to people who simply aren't listening in an environment that's all about noise and bad acoustics. I have talked about that on this stage in different phases.",
      "translationVi": "Chúng ta nói không hay cho những người vốn chẳng thèm lắng nghe trong một môi trường đầy rẫy tiếng ồn và âm học tồi tệ. Tôi đã từng chia sẻ về điều đó trên sân khấu này trong các bài diễn thuyết trước.",
      "ipaUs": "/wiː spiːk nɑːt ˈveri wel tuː ˈpiːpl huː ˈsɪmpli ɑːrnt ˈlɪsnɪŋ ɪn ən ɪnˈvaɪrənmənt ðæts ɔːl əˈbaʊt nɔɪz ænd bæd əˈkuːstɪks aɪ hæv tɔːkt əˈbaʊt ðæt ɑːn ðɪs steɪdʒ ɪn ˈdɪfrənt ˈfeɪzɪz/",
      "properNouns": [],
      "keywords": [
        "speak not very well",
        "not listening",
        "noise",
        "bad acoustics"
      ],
      "explanationAi": "Julian Treasure là chuyên gia âm học nổi tiếng; ông nêu bật nghịch lý hiện đại: tiếng ồn (noise) và phòng ốc kém âm học (bad acoustics) làm hao tổn sự chú ý.",
      "tokenCount": 32,
      "wordTimings": [
        {
          "word": "We",
          "start": 549.14,
          "end": 549.28
        },
        {
          "word": "speak",
          "start": 549.28,
          "end": 549.6
        },
        {
          "word": "not",
          "start": 549.6,
          "end": 549.84
        },
        {
          "word": "very",
          "start": 549.84,
          "end": 550.08
        },
        {
          "word": "well",
          "start": 550.08,
          "end": 550.52
        },
        {
          "word": "to",
          "start": 550.52,
          "end": 550.96
        },
        {
          "word": "people",
          "start": 550.96,
          "end": 551.2
        },
        {
          "word": "who",
          "start": 551.2,
          "end": 551.36
        },
        {
          "word": "simply",
          "start": 551.36,
          "end": 551.68
        },
        {
          "word": "aren't",
          "start": 551.68,
          "end": 551.84
        },
        {
          "word": "listening",
          "start": 551.84,
          "end": 552.24
        },
        {
          "word": "in",
          "start": 552.24,
          "end": 552.48
        },
        {
          "word": "an",
          "start": 552.48,
          "end": 552.64
        },
        {
          "word": "environment",
          "start": 552.64,
          "end": 553.12
        },
        {
          "word": "that's",
          "start": 553.12,
          "end": 553.52
        },
        {
          "word": "all",
          "start": 553.52,
          "end": 553.68
        },
        {
          "word": "about",
          "start": 553.68,
          "end": 553.92
        },
        {
          "word": "noise",
          "start": 553.92,
          "end": 554.24
        },
        {
          "word": "and",
          "start": 554.24,
          "end": 554.4
        },
        {
          "word": "bad",
          "start": 554.4,
          "end": 554.56
        },
        {
          "word": "acoustics.",
          "start": 554.56,
          "end": 555.12
        },
        {
          "word": "I",
          "start": 555.12,
          "end": 555.28
        },
        {
          "word": "have",
          "start": 555.28,
          "end": 555.76
        },
        {
          "word": "talked",
          "start": 555.76,
          "end": 556.08
        },
        {
          "word": "about",
          "start": 556.08,
          "end": 556.32
        },
        {
          "word": "that",
          "start": 556.32,
          "end": 556.56
        },
        {
          "word": "on",
          "start": 556.56,
          "end": 556.72
        },
        {
          "word": "this",
          "start": 556.72,
          "end": 556.96
        },
        {
          "word": "stage",
          "start": 556.96,
          "end": 557.28
        },
        {
          "word": "in",
          "start": 557.28,
          "end": 557.44
        },
        {
          "word": "different",
          "start": 557.44,
          "end": 558.16
        },
        {
          "word": "phases.",
          "start": 558.16,
          "end": 558.71
        }
      ]
    },
    {
      "orderIndex": 63,
      "startTime": 558.83,
      "endTime": 567.52,
      "text": "What would the world be like if we were speaking powerfully to people who were listening consciously in environments which were actually fit for purpose?",
      "translationVi": "Thế giới này sẽ ra sao nếu chúng ta biết cất tiếng nói một cách đầy uy lực cho những người đang chủ động lắng nghe trong những môi trường thực sự phù hợp với mục đích giao tiếp?",
      "ipaUs": "/wʌt wʊd ðə wɜːrld biː laɪk ɪf wiː wɜːr ˈspiːkɪŋ ˈpaʊərfəli tuː ˈpiːpl huː wɜːr ˈlɪsnɪŋ ˈkɑːnʃəsli ɪn ɪnˈvaɪrənmənts wɪtʃ wɜːr ˈæktʃuəli fɪt fɔːr ˈpɜːrpəs/",
      "properNouns": [],
      "keywords": [
        "speaking powerfully",
        "listening consciously",
        "environments",
        "fit for purpose"
      ],
      "explanationAi": "Cụm 'fit for purpose' mang nghĩa hoàn toàn phù hợp và đáp ứng xuất sắc công năng thiết kế. 'Listening consciously' là lắng nghe bằng toàn bộ tâm trí.",
      "tokenCount": 25,
      "wordTimings": [
        {
          "word": "What",
          "start": 558.83,
          "end": 559.12
        },
        {
          "word": "would",
          "start": 559.12,
          "end": 559.28
        },
        {
          "word": "the",
          "start": 559.28,
          "end": 559.36
        },
        {
          "word": "world",
          "start": 559.36,
          "end": 559.6
        },
        {
          "word": "be",
          "start": 559.6,
          "end": 559.84
        },
        {
          "word": "like",
          "start": 559.84,
          "end": 560.64
        },
        {
          "word": "if",
          "start": 560.64,
          "end": 560.8
        },
        {
          "word": "we",
          "start": 560.8,
          "end": 560.96
        },
        {
          "word": "were",
          "start": 560.96,
          "end": 561.12
        },
        {
          "word": "speaking",
          "start": 561.12,
          "end": 561.52
        },
        {
          "word": "powerfully",
          "start": 561.52,
          "end": 562.32
        },
        {
          "word": "to",
          "start": 562.32,
          "end": 562.48
        },
        {
          "word": "people",
          "start": 562.48,
          "end": 562.72
        },
        {
          "word": "who",
          "start": 562.72,
          "end": 562.88
        },
        {
          "word": "were",
          "start": 562.88,
          "end": 563.04
        },
        {
          "word": "listening",
          "start": 563.04,
          "end": 563.44
        },
        {
          "word": "consciously",
          "start": 563.44,
          "end": 564.56
        },
        {
          "word": "in",
          "start": 564.56,
          "end": 564.72
        },
        {
          "word": "environments",
          "start": 564.72,
          "end": 565.2
        },
        {
          "word": "which",
          "start": 565.2,
          "end": 565.44
        },
        {
          "word": "were",
          "start": 565.44,
          "end": 565.68
        },
        {
          "word": "actually",
          "start": 565.68,
          "end": 566.16
        },
        {
          "word": "fit",
          "start": 566.16,
          "end": 566.4
        },
        {
          "word": "for",
          "start": 566.4,
          "end": 566.56
        },
        {
          "word": "purpose?",
          "start": 566.56,
          "end": 567.52
        }
      ]
    },
    {
      "orderIndex": 64,
      "startTime": 567.64,
      "endTime": 579.46,
      "text": "Or to make that a bit larger, what would the world be like if we were creating sound consciously and consuming sound consciously and designing all our environments consciously for sound?",
      "translationVi": "Hoặc nhìn rộng ra hơn một chút: thế giới này sẽ ra sao nếu chúng ta chủ động tạo ra âm thanh một cách có ý thức, cảm thụ âm thanh một cách có ý thức và thiết kế mọi môi trường sống xung quanh ta một cách có ý thức vì âm thanh?",
      "ipaUs": "/ɔːr tuː meɪk ðæt ə bɪt ˈlɑːrdʒər wʌt wʊd ðə wɜːrld biː laɪk ɪf wiː wɜːr kriˈeɪtɪŋ saʊnd ˈkɑːnʃəsli ænd kənˈsuːmɪŋ saʊnd ˈkɑːnʃəsli ænd dɪˈzaɪnɪŋ ɔːl ˈaʊər ɪnˈvaɪrənmənts ˈkɑːnʃəsli fɔːr saʊnd/",
      "properNouns": [],
      "keywords": [
        "make that a bit larger",
        "creating sound consciously",
        "consuming sound",
        "designing environments"
      ],
      "explanationAi": "Cấu trúc điệp từ 'consciously' nhấn mạnh tầm quan trọng của chánh niệm và sự tỉnh thức trong việc kiến tạo thế giới âm thanh.",
      "tokenCount": 31,
      "wordTimings": [
        {
          "word": "Or",
          "start": 567.64,
          "end": 567.76
        },
        {
          "word": "to",
          "start": 567.76,
          "end": 567.92
        },
        {
          "word": "make",
          "start": 567.92,
          "end": 568.08
        },
        {
          "word": "that",
          "start": 568.08,
          "end": 568.32
        },
        {
          "word": "a",
          "start": 568.32,
          "end": 568.4
        },
        {
          "word": "bit",
          "start": 568.4,
          "end": 568.64
        },
        {
          "word": "larger,",
          "start": 568.64,
          "end": 570.56
        },
        {
          "word": "what",
          "start": 570.56,
          "end": 570.72
        },
        {
          "word": "would",
          "start": 570.72,
          "end": 570.88
        },
        {
          "word": "the",
          "start": 570.88,
          "end": 570.96
        },
        {
          "word": "world",
          "start": 570.96,
          "end": 571.12
        },
        {
          "word": "be",
          "start": 571.12,
          "end": 571.36
        },
        {
          "word": "like",
          "start": 571.36,
          "end": 571.68
        },
        {
          "word": "if",
          "start": 571.68,
          "end": 571.84
        },
        {
          "word": "we",
          "start": 571.84,
          "end": 571.92
        },
        {
          "word": "were",
          "start": 571.92,
          "end": 572.16
        },
        {
          "word": "creating",
          "start": 572.16,
          "end": 572.64
        },
        {
          "word": "sound",
          "start": 572.64,
          "end": 572.88
        },
        {
          "word": "consciously",
          "start": 572.88,
          "end": 574.24
        },
        {
          "word": "and",
          "start": 574.24,
          "end": 574.4
        },
        {
          "word": "consuming",
          "start": 574.4,
          "end": 575.04
        },
        {
          "word": "sound",
          "start": 575.04,
          "end": 575.36
        },
        {
          "word": "consciously",
          "start": 575.36,
          "end": 576.24
        },
        {
          "word": "and",
          "start": 576.24,
          "end": 576.4
        },
        {
          "word": "designing",
          "start": 576.4,
          "end": 576.88
        },
        {
          "word": "all",
          "start": 576.88,
          "end": 577.04
        },
        {
          "word": "our",
          "start": 577.04,
          "end": 577.2
        },
        {
          "word": "environments",
          "start": 577.2,
          "end": 578.16
        },
        {
          "word": "consciously",
          "start": 578.16,
          "end": 578.64
        },
        {
          "word": "for",
          "start": 578.64,
          "end": 578.88
        },
        {
          "word": "sound?",
          "start": 578.88,
          "end": 579.46
        }
      ]
    },
    {
      "orderIndex": 65,
      "startTime": 579.58,
      "endTime": 590.46,
      "text": "That would be a world that does sound beautiful, and one where understanding would be the norm, and that is an idea worth spreading. Thank you.",
      "translationVi": "Đó sẽ là một thế giới ngập tràn thanh âm tuyệt mỹ, nơi mà sự thấu hiểu trở thành chuẩn mực tự nhiên; và đó chính là một ý tưởng xứng đáng được lan tỏa. Xin chân thành cảm ơn.",
      "ipaUs": "/ðæt wʊd biː ə wɜːrld ðæt dʌz saʊnd ˈbjuːtɪfl ænd wʌn wer ˌʌndərˈstændɪŋ wʊd biː ðə nɔːrm ænd ðæt ɪz ən aɪˈdɪə wɜːrθ ˈspredɪŋ θæŋk juː/",
      "properNouns": [],
      "keywords": [
        "sound beautiful",
        "understanding would be the norm",
        "idea worth spreading",
        "thank you"
      ],
      "explanationAi": "Julian kết thúc bằng khẩu hiệu kinh điển của TED: 'an idea worth spreading' (ý tưởng đáng lan tỏa), nâng tầm nghệ thuật nói lên mức độ kiến tạo văn minh nhân loại.",
      "tokenCount": 26,
      "wordTimings": [
        {
          "word": "That",
          "start": 579.58,
          "end": 579.68
        },
        {
          "word": "would",
          "start": 579.68,
          "end": 579.84
        },
        {
          "word": "be",
          "start": 579.84,
          "end": 580.08
        },
        {
          "word": "a",
          "start": 580.08,
          "end": 580.16
        },
        {
          "word": "world",
          "start": 580.16,
          "end": 580.4
        },
        {
          "word": "that",
          "start": 580.4,
          "end": 580.56
        },
        {
          "word": "does",
          "start": 580.56,
          "end": 581.12
        },
        {
          "word": "sound",
          "start": 581.12,
          "end": 581.36
        },
        {
          "word": "beautiful,",
          "start": 581.36,
          "end": 582.64
        },
        {
          "word": "and",
          "start": 582.64,
          "end": 582.8
        },
        {
          "word": "one",
          "start": 582.8,
          "end": 583.04
        },
        {
          "word": "where",
          "start": 583.04,
          "end": 583.36
        },
        {
          "word": "understanding",
          "start": 583.36,
          "end": 584.88
        },
        {
          "word": "would",
          "start": 584.88,
          "end": 585.04
        },
        {
          "word": "be",
          "start": 585.04,
          "end": 585.2
        },
        {
          "word": "the",
          "start": 585.2,
          "end": 585.52
        },
        {
          "word": "norm,",
          "start": 585.52,
          "end": 586.56
        },
        {
          "word": "and",
          "start": 586.56,
          "end": 586.8
        },
        {
          "word": "that",
          "start": 586.8,
          "end": 587.52
        },
        {
          "word": "is",
          "start": 587.52,
          "end": 587.6
        },
        {
          "word": "an",
          "start": 587.6,
          "end": 587.76
        },
        {
          "word": "idea",
          "start": 587.76,
          "end": 588.08
        },
        {
          "word": "worth",
          "start": 588.08,
          "end": 588.32
        },
        {
          "word": "spreading.",
          "start": 588.32,
          "end": 589.28
        },
        {
          "word": "Thank",
          "start": 589.28,
          "end": 589.52
        },
        {
          "word": "you.",
          "start": 589.52,
          "end": 590.46
        }
      ]
    }
  ],
};
