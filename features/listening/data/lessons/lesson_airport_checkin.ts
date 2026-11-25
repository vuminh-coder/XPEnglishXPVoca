import { MockVideoLesson, VideoQuizData } from "../types";

/**
 * Bilingual Contextual Reading Comprehension Quiz for English for Travel: Airport Check-in
 */
export const QUIZ_AIRPORT_CHECKIN: VideoQuizData = {
  lessonId: "vid_airport_checkin",
  lessonTitle: "English for Travel: Checking in at the Airport",
  totalQuestions: 8,
  xpReward: 40,
  questions: [
    {
      id: "q_airport_checkin_1",
      question: "What public announcement is made over the airport loudspeaker at the beginning of the video?",
      questionEn: "What public announcement is made over the airport loudspeaker at the beginning of the video?",
      questionVi: "Thông báo nào được phát qua loa phát thanh sân bay ở ngay phần mở đầu video?",
      options: [
        "Flight 892 is now boarding.",
        "Flight 747 has been canceled due to adverse weather.",
        "Passengers on Flight 101 must immediately claim lost luggage.",
        "Gate 17B is currently undergoing maintenance.",
      ],
      optionsEn: [
        "Flight 892 is now boarding.",
        "Flight 747 has been canceled due to adverse weather.",
        "Passengers on Flight 101 must immediately claim lost luggage.",
        "Gate 17B is currently undergoing maintenance.",
      ],
      optionsVi: [
        "Chuyến bay 892 hiện đang bắt đầu cho hành khách lên máy bay.",
        "Chuyến bay 747 đã bị hủy do thời tiết bất lợi.",
        "Hành khách trên chuyến bay 101 phải nhận ngay hành lý thất lạc.",
        "Cửa 17B hiện đang trong quá trình bảo trì.",
      ],
      correctAnswer: 0,
      explanation: 'In Segment 1, the airport public announcement clearly broadcasts: "Flight 892 is now boarding."',
      explanationEn: 'In Segment 1, the airport public announcement clearly broadcasts: "Flight 892 is now boarding."',
      explanationVi: 'Trong câu 1, thông báo phát thanh sân bay nêu rõ: "Chuyến bay 892 hiện đang bắt đầu cho hành khách lên máy bay."',
      referenceSegmentIndex: 1,
      targetedConcept: "Thông báo lên máy bay & Số hiệu chuyến bay (Boarding Announcement & Flight Number)",
      targetedConceptEn: "Boarding Announcement & Flight Number",
      targetedConceptVi: "Thông báo lên máy bay & Số hiệu chuyến bay",
    },
    {
      id: "q_airport_checkin_2",
      question: "Where is the passenger traveling to, and is he accompanied by anyone on this trip?",
      questionEn: "Where is the passenger traveling to, and is he accompanied by anyone on this trip?",
      questionVi: "Hành khách đang bay đến đâu, và ông ấy có người đi cùng trong chuyến đi này không?",
      options: [
        "He is traveling alone to New York City.",
        "He is traveling with his family of four to London.",
        "He is commuting with colleagues to San Francisco.",
        "He is boarding a connecting flight to Tokyo.",
      ],
      optionsEn: [
        "He is traveling alone to New York City.",
        "He is traveling with his family of four to London.",
        "He is commuting with colleagues to San Francisco.",
        "He is boarding a connecting flight to Tokyo.",
      ],
      optionsVi: [
        "Ông ấy đang đi một mình đến Thành phố New York.",
        "Ông ấy đang đi cùng gia đình bốn người đến London.",
        "Ông ấy đang đi công tác cùng đồng nghiệp đến San Francisco.",
        "Ông ấy đang chuẩn bị lên chuyến bay quá cảnh đến Tokyo.",
      ],
      correctAnswer: 0,
      explanation: 'In Segments 3, 6 & 7, the passenger states: "I\'m heading to New York City." When the agent asks: "Are you traveling alone today?", he replies: "Yes, I am."',
      explanationEn: 'In Segments 3, 6 & 7, the passenger states: "I\'m heading to New York City." When the agent asks: "Are you traveling alone today?", he replies: "Yes, I am."',
      explanationVi: 'Trong các câu 3, 6 & 7, hành khách nói: "Tôi sẽ bay đến Thành phố New York." Khi nhân viên hỏi: "Hôm nay quý khách đi một mình phải không ạ?", ông ấy trả lời: "Vâng, đúng vậy."',
      referenceSegmentIndex: 3,
      targetedConcept: "Thông tin hành trình & Khách độc hành (Destination & Solo Passenger)",
      targetedConceptEn: "Destination & Solo Passenger",
      targetedConceptVi: "Thông tin hành trình & Khách độc hành",
    },
    {
      id: "q_airport_checkin_3",
      question: "Which polite standard phrase does the check-in agent use when asking for the passenger's travel documents?",
      questionEn: "Which polite standard phrase does the check-in agent use when asking for the passenger's travel documents?",
      questionVi: "Nhân viên làm thủ tục check-in đã sử dụng mẫu câu lịch sự chuẩn mực nào khi yêu cầu giấy tờ tùy thân của hành khách?",
      options: [
        "'Okay, may I see your ticket and passport, please?'",
        "'Show me your national identity card right now.'",
        "'Hand over your boarding pass immediately, sir.'",
        "'Did you remember to purchase international travel insurance?'",
      ],
      optionsEn: [
        "'Okay, may I see your ticket and passport, please?'",
        "'Show me your national identity card right now.'",
        "'Hand over your boarding pass immediately, sir.'",
        "'Did you remember to purchase international travel insurance?'",
      ],
      optionsVi: [
        "'Vâng, tôi có thể xem vé và hộ chiếu của quý khách được không ạ?'",
        "'Hãy xuất trình thẻ căn cước công dân của ông ngay bây giờ.'",
        "'Giao thẻ lên máy bay ngay lập tức thưa ông.'",
        "'Quý khách có nhớ mua bảo hiểm du lịch quốc tế không?'",
      ],
      correctAnswer: 0,
      explanation: 'In Segment 4, the ground agent asks politely: "Okay, may I see your ticket and passport, please?", using the modal "may" and "please" for courteous customer service.',
      explanationEn: 'In Segment 4, the ground agent asks politely: "Okay, may I see your ticket and passport, please?", using the modal "may" and "please" for courteous customer service.',
      explanationVi: 'Trong câu 4, nhân viên mặt đất hỏi lịch sự: "Okay, may I see your ticket and passport, please?", sử dụng trợ động từ "may" kết hợp "please" chuẩn mực dịch vụ hàng không.',
      referenceSegmentIndex: 4,
      targetedConcept: "Mẫu câu đề nghị lịch sự trong dịch vụ hàng không (Courteous Requests in Aviation Context)",
      targetedConceptEn: "Courteous Requests in Aviation Context",
      targetedConceptVi: "Mẫu câu đề nghị lịch sự trong dịch vụ hàng không",
    },
    {
      id: "q_airport_checkin_4",
      question: "How many bags does the passenger have with him for check-in?",
      questionEn: "How many bags does the passenger have with him for check-in?",
      questionVi: "Hành khách mang theo bao nhiêu kiện hành lý để làm thủ tục check-in?",
      options: [
        "Just one bag ('Just this one').",
        "Two large rolling suitcases and a cardboard box.",
        "Three backpacks and an oversized golf bag.",
        "No luggage whatsoever, traveling empty-handed.",
      ],
      optionsEn: [
        "Just one bag ('Just this one').",
        "Two large rolling suitcases and a cardboard box.",
        "Three backpacks and an oversized golf bag.",
        "No luggage whatsoever, traveling empty-handed.",
      ],
      optionsVi: [
        "Chỉ duy nhất một kiện hành lý ('Chỉ một chiếc này thôi').",
        "Hai va li kéo cỡ lớn và một thùng các tông.",
        "Ba ba lô và một túi đựng gậy đánh gôn quá khổ.",
        "Hoàn toàn không có hành lý nào, đi tay không.",
      ],
      correctAnswer: 0,
      explanation: 'In Segments 8 & 9, when the agent inquires: "How many bags do you have with you today?", the passenger confirms: "Just this one."',
      explanationEn: 'In Segments 8 & 9, when the agent inquires: "How many bags do you have with you today?", the passenger confirms: "Just this one."',
      explanationVi: 'Trong câu 8 & 9, khi nhân viên hỏi: "Hôm nay quý khách mang theo bao nhiêu kiện hành lý ạ?", hành khách xác nhận: "Chỉ một chiếc này thôi ạ."',
      referenceSegmentIndex: 9,
      targetedConcept: "Số lượng hành lý mang theo (Baggage Quantity & Response)",
      targetedConceptEn: "Baggage Quantity & Response",
      targetedConceptVi: "Số lượng hành lý mang theo",
    },
    {
      id: "q_airport_checkin_5",
      question: "What instruction does the check-in agent give regarding the passenger's luggage in Segment 10?",
      questionEn: "What instruction does the check-in agent give regarding the passenger's luggage in Segment 10?",
      questionVi: "Nhân viên làm thủ tục đưa ra chỉ dẫn nào liên quan đến hành lý của hành khách trong câu 10?",
      options: [
        "'Please put it on the scale.' (to check its weight)",
        "'Please open it for mandatory customs inspection.'",
        "'Please leave it unattended in the airport corridor.'",
        "'Please carry it directly up the boarding stairs yourself.'",
      ],
      optionsEn: [
        "'Please put it on the scale.' (to check its weight)",
        "'Please open it for mandatory customs inspection.'",
        "'Please leave it unattended in the airport corridor.'",
        "'Please carry it directly up the boarding stairs yourself.'",
      ],
      optionsVi: [
        "'Xin vui lòng đặt hành lý lên bàn cân.' (để kiểm tra trọng lượng)",
        "'Xin vui lòng mở hành lý để kiểm tra hải quan bắt buộc.'",
        "'Xin vui lòng để hành lý không có người trông coi ở hành lang sân bay.'",
        "'Xin vui lòng tự mình xách thẳng hành lý lên cầu thang máy bay.'",
      ],
      correctAnswer: 0,
      explanation: 'In Segment 10, the agent instructs: "Please put it on the scale." where "scale" refers to the baggage weighing device.',
      explanationEn: 'In Segment 10, the agent instructs: "Please put it on the scale." where "scale" refers to the baggage weighing device.',
      explanationVi: 'Trong câu 10, nhân viên hướng dẫn: "Xin vui lòng đặt hành lý lên bàn cân.", trong đó từ "scale" chỉ bàn cân hành lý tại quầy check-in.',
      referenceSegmentIndex: 10,
      targetedConcept: "Quy trình cân hành lý tại quầy (Luggage Weighing Procedure: 'The Scale')",
      targetedConceptEn: "Luggage Weighing Procedure: 'The Scale'",
      targetedConceptVi: "Quy trình cân hành lý tại quầy",
    },
    {
      id: "q_airport_checkin_6",
      question: "When offered a choice between a window and an aisle seat, what does the passenger choose, and how is 'aisle' pronounced?",
      questionEn: "When offered a choice between a window and an aisle seat, what does the passenger choose, and how is 'aisle' pronounced?",
      questionVi: "Khi được lựa chọn giữa ghế cạnh cửa sổ và ghế cạnh lối đi, hành khách đã chọn gì, và từ 'aisle' được phát âm thế nào?",
      options: [
        "He chooses a window seat, and 'aisle' contains a silent 's', pronounced /aɪl/.",
        "He chooses an aisle seat, and 'aisle' is pronounced /eɪzəl/.",
        "He asks for the flight attendant jump seat in the cockpit.",
        "He requests an emergency exit row seat with extra legroom.",
      ],
      optionsEn: [
        "He chooses a window seat, and 'aisle' contains a silent 's', pronounced /aɪl/.",
        "He chooses an aisle seat, and 'aisle' is pronounced /eɪzəl/.",
        "He asks for the flight attendant jump seat in the cockpit.",
        "He requests an emergency exit row seat with extra legroom.",
      ],
      optionsVi: [
        "Ông ấy chọn ghế cạnh cửa sổ, và từ 'aisle' có âm 's' câm, phát âm là /aɪl/.",
        "Ông ấy chọn ghế cạnh lối đi, và từ 'aisle' được phát âm là /eɪzəl/.",
        "Ông ấy xin ngồi ghế phụ của tiếp viên trong buồng lái.",
        "Ông ấy yêu cầu một ghế tại hàng ghế thoát hiểm có chỗ để chân rộng rãi.",
      ],
      correctAnswer: 0,
      explanation: 'In Segments 11 & 12, the agent asks: "Would you like a window or an aisle seat?", and the passenger replies: "I would like a window seat, please." The word "aisle" is phonetically /aɪl/ with a silent "s".',
      explanationEn: 'In Segments 11 & 12, the agent asks: "Would you like a window or an aisle seat?", and the passenger replies: "I would like a window seat, please." The word "aisle" is phonetically /aɪl/ with a silent "s".',
      explanationVi: 'Trong các câu 11 & 12, nhân viên hỏi: "Quý khách muốn chọn ghế cạnh cửa sổ hay ghế cạnh lối đi ạ?", và hành khách đáp: "Cho tôi xin một ghế cạnh cửa sổ nhé." Từ "aisle" có âm "s" câm, phát âm chính xác là /aɪl/.',
      referenceSegmentIndex: 12,
      targetedConcept: "Thuật ngữ chỗ ngồi & Phát âm âm câm 'Aisle' (Seating Selection & Silent 's' in 'Aisle')",
      targetedConceptEn: "Seating Selection & Silent 's' in 'Aisle'",
      targetedConceptVi: "Thuật ngữ chỗ ngồi & Phát âm âm câm 'Aisle'",
    },
    {
      id: "q_airport_checkin_7",
      question: "From which gate will the passenger's flight be departing?",
      questionEn: "From which gate will the passenger's flight be departing?",
      questionVi: "Chuyến bay của hành khách sẽ khởi hành từ cửa ra máy bay nào?",
      options: [
        "Gate 17B.",
        "Gate 42A.",
        "Gate 892.",
        "Gate 10C.",
      ],
      optionsEn: [
        "Gate 17B.",
        "Gate 42A.",
        "Gate 892.",
        "Gate 10C.",
      ],
      optionsVi: [
        "Cửa 17B.",
        "Cửa 42A.",
        "Cửa 892.",
        "Cửa 10C.",
      ],
      correctAnswer: 0,
      explanation: 'In Segment 14, the ground agent specifies: "You\'ll be departing from Gate 17B."',
      explanationEn: 'In Segment 14, the ground agent specifies: "You\'ll be departing from Gate 17B."',
      explanationVi: 'Trong câu 14, nhân viên mặt đất chỉ rõ: "Quý khách sẽ khởi hành từ cửa số 17B."',
      referenceSegmentIndex: 14,
      targetedConcept: "Cửa khởi hành sân bay (Departure Gate Designation)",
      targetedConceptEn: "Departure Gate Designation",
      targetedConceptVi: "Cửa khởi hành sân bay",
    },
    {
      id: "q_airport_checkin_8",
      question: "According to the agent in Segment 15, how early should the passenger arrive at his departure gate?",
      questionEn: "According to the agent in Segment 15, how early should the passenger arrive at his departure gate?",
      questionVi: "Theo nhân viên trong câu 15, hành khách nên có mặt tại cửa khởi hành trước giờ bay bao lâu?",
      options: [
        "At least 30 minutes before departure time.",
        "Exactly 2 hours before the aircraft lands.",
        "At least 10 minutes after boarding has concluded.",
        "Whenever the final boarding call is announced over the speaker.",
      ],
      optionsEn: [
        "At least 30 minutes before departure time.",
        "Exactly 2 hours before the aircraft lands.",
        "At least 10 minutes after boarding has concluded.",
        "Whenever the final boarding call is announced over the speaker.",
      ],
      optionsVi: [
        "Ít nhất 30 phút trước giờ khởi hành.",
        "Chính xác 2 tiếng trước khi máy bay hạ cánh.",
        "Ít nhất 10 phút sau khi việc lên máy bay đã kết thúc.",
        "Bất cứ khi nào có thông báo lên máy bay cuối cùng phát qua loa.",
      ],
      correctAnswer: 0,
      explanation: 'In Segment 15, the agent gives explicit airport timing instructions: "Please arrive at your gate at least 30 minutes before your departure time."',
      explanationEn: 'In Segment 15, the agent gives explicit airport timing instructions: "Please arrive at your gate at least 30 minutes before your departure time."',
      explanationVi: 'Trong câu 15, nhân viên đưa ra chỉ dẫn thời gian sân bay cụ thể: "Xin vui lòng có mặt tại cửa khởi hành ít nhất 30 phút trước giờ máy bay cất cánh."',
      referenceSegmentIndex: 15,
      targetedConcept: "Quy định giờ giấc có mặt tại cửa khởi hành (Airport Gate Arrival Timing Regulations)",
      targetedConceptEn: "Airport Gate Arrival Timing Regulations",
      targetedConceptVi: "Quy định giờ giấc có mặt tại cửa khởi hành",
    },
  ],
  generatedBy: "CONTEXTUAL_FALLBACK",
};

/**
 * English for Travel: Checking in at the Airport
 * Slug: daily-english-airport-check-in
 * External ID: bIz2Gzu3DKE
 * 100% Calibrated Pure Master Segments (1-indexed 1..16, Zero Merged Utterances)
 */
export const LESSON_AIRPORT_CHECKIN: MockVideoLesson = {
  id: "vid_airport_checkin",
  slug: "daily-english-airport-check-in",
  title: "English for Travel: Checking in at the Airport",
  description: "Học các mẫu câu giao tiếp tiếng Anh thực tế nhất khi làm thủ tục check-in tại sân bay: xuất trình hộ chiếu, cân hành lý, chọn ghế ngồi cửa sổ và tìm cửa khởi hành cùng Pocket Passport.",
  sourceType: "YOUTUBE",
  externalId: "bIz2Gzu3DKE",
  thumbnailUrl: "https://img.youtube.com/vi/bIz2Gzu3DKE/hqdefault.jpg",
  durationSeconds: 60,
  durationFormatted: "01:00",
  cefrLevel: "A2",
  supportedTypes: "BOTH",
  categoryId: "cat_daily_conv",
  categorySlug: "daily-conversations",
  categoryName: "Giao Tiếp Đời Thực",
  accent: "en-US",
  wpmSpeed: 115,
  viewCount: 5200,
  studyCount: 2100,
  quiz: QUIZ_AIRPORT_CHECKIN,
  segments: [
    {
      "orderIndex": 1,
      "startTime": 3.58,
      "endTime": 6.02,
      "text": "Flight 892 is now boarding.",
      "translationVi": "Chuyến bay 892 hiện đang bắt đầu cho hành khách lên máy bay.",
      "ipaUs": "/flaɪt eɪt naɪn tuː ɪz naʊ ˈbɔːrdɪŋ/",
      "properNouns": [
        "Flight 892"
      ],
      "keywords": [
        "flight",
        "boarding"
      ],
      "explanationAi": "Cụm 'is now boarding' dùng trong loa phát thanh sân bay để thông báo hành khách bắt đầu làm thủ tục lên máy bay.",
      "tokenCount": 5,
      "wordTimings": [{"word":"Flight","start":3.58,"end":4.25},{"word":"892","start":4.25,"end":4.58},{"word":"is","start":4.58,"end":4.8},{"word":"now","start":4.8,"end":5.13},{"word":"boarding.","start":5.13,"end":6.02}]
    },
    {
      "orderIndex": 2,
      "startTime": 6.2,
      "endTime": 8.84,
      "text": "Hello! Where are you going today, sir?",
      "translationVi": "Xin chào! Hôm nay quý khách sẽ bay đến đâu ạ?",
      "ipaUs": "/həˈloʊ wer ɑːr juː ˈɡoʊɪŋ təˈdeɪ sɜːr/",
      "properNouns": [],
      "keywords": [
        "where are you going",
        "sir"
      ],
      "explanationAi": "Cách hỏi lịch sự, chuẩn mực của nhân viên thủ tục hàng không (ground staff) khi đón tiếp hành khách.",
      "tokenCount": 7,
      "wordTimings": [{"word":"Hello!","start":6.2,"end":6.66},{"word":"Where","start":6.66,"end":7.11},{"word":"are","start":7.11,"end":7.38},{"word":"you","start":7.38,"end":7.66},{"word":"going","start":7.66,"end":8.11},{"word":"today,","start":8.11,"end":8.57},{"word":"sir?","start":8.57,"end":8.84}]
    },
    {
      "orderIndex": 3,
      "startTime": 9.26,
      "endTime": 11.12,
      "text": "I'm heading to New York City.",
      "translationVi": "Tôi sẽ bay đến Thành phố New York.",
      "ipaUs": "/aɪm ˈhedɪŋ tuː nuː jɔːrk ˈsɪti/",
      "properNouns": [
        "New York City"
      ],
      "keywords": [
        "heading to",
        "New York City"
      ],
      "explanationAi": "Cụm 'heading to' là cách nói tự nhiên của người bản xứ thay thế cho 'traveling to' hoặc 'going to'.",
      "tokenCount": 6,
      "wordTimings": [{"word":"I'm","start":9.26,"end":9.5},{"word":"heading","start":9.5,"end":10.07},{"word":"to","start":10.07,"end":10.23},{"word":"New","start":10.23,"end":10.47},{"word":"York","start":10.47,"end":10.8},{"word":"City.","start":10.8,"end":11.12}]
    },
    {
      "orderIndex": 4,
      "startTime": 11.64,
      "endTime": 15.18,
      "text": "Okay, may I see your ticket and passport, please?",
      "translationVi": "Vâng, tôi có thể xem vé và hộ chiếu của quý khách được không ạ?",
      "ipaUs": "/oʊˈkeɪ meɪ aɪ siː jʊər ˈtɪkɪt ænd ˈpæspɔːrt pliːz/",
      "properNouns": [],
      "keywords": [
        "ticket",
        "passport"
      ],
      "explanationAi": "Cấu trúc đề nghị lịch sự 'May I see...' kết hợp 'please' ở cuối câu là mẫu câu chuẩn trong giao tiếp du lịch.",
      "tokenCount": 9,
      "wordTimings": [{"word":"Okay,","start":11.64,"end":12},{"word":"may","start":12,"end":12.28},{"word":"I","start":12.28,"end":12.46},{"word":"see","start":12.46,"end":12.73},{"word":"your","start":12.73,"end":13.09},{"word":"ticket","start":13.09,"end":13.64},{"word":"and","start":13.64,"end":13.91},{"word":"passport,","start":13.91,"end":14.64},{"word":"please?","start":14.64,"end":15.18}]
    },
    {
      "orderIndex": 5,
      "startTime": 15.82,
      "endTime": 17.26,
      "text": "Yes, here you are.",
      "translationVi": "Vâng, của cô đây ạ.",
      "ipaUs": "/jes hɪr juː ɑːr/",
      "properNouns": [],
      "keywords": [
        "here you are"
      ],
      "explanationAi": "'Here you are' là mẫu câu thông dụng khi trao tận tay đồ vật hoặc giấy tờ cho ai đó.",
      "tokenCount": 4,
      "wordTimings": [{"word":"Yes,","start":15.82,"end":16.15},{"word":"here","start":16.15,"end":16.6},{"word":"you","start":16.6,"end":16.93},{"word":"are.","start":16.93,"end":17.26}]
    },
    {
      "orderIndex": 6,
      "startTime": 18.26,
      "endTime": 21.44,
      "text": "Thank you. Are you traveling alone today?",
      "translationVi": "Cảm ơn quý khách. Hôm nay quý khách đi một mình phải không ạ?",
      "ipaUs": "/θæŋk juː ɑːr juː ˈtrævlɪŋ əˈloʊn təˈdeɪ/",
      "properNouns": [],
      "keywords": [
        "traveling alone"
      ],
      "explanationAi": "Câu hỏi xác nhận số lượng hành khách đi cùng đoàn để xuất thẻ lên máy bay liền kề nếu cần.",
      "tokenCount": 7,
      "wordTimings": [{"word":"Thank","start":18.26,"end":18.74},{"word":"you.","start":18.74,"end":19.03},{"word":"Are","start":19.03,"end":19.32},{"word":"you","start":19.32,"end":19.61},{"word":"traveling","start":19.61,"end":20.48},{"word":"alone","start":20.48,"end":20.96},{"word":"today?","start":20.96,"end":21.44}]
    },
    {
      "orderIndex": 7,
      "startTime": 21.9,
      "endTime": 23.02,
      "text": "Yes, I am.",
      "translationVi": "Vâng, đúng vậy.",
      "ipaUs": "/jes aɪ æm/",
      "properNouns": [],
      "keywords": [
        "yes I am"
      ],
      "explanationAi": "Câu trả lời ngắn chuẩn ngữ pháp tiếng Anh giao tiếp.",
      "tokenCount": 3,
      "wordTimings": [{"word":"Yes,","start":21.9,"end":22.38},{"word":"I","start":22.38,"end":22.7},{"word":"am.","start":22.7,"end":23.02}]
    },
    {
      "orderIndex": 8,
      "startTime": 24.28,
      "endTime": 26.92,
      "text": "How many bags do you have with you today?",
      "translationVi": "Hôm nay quý khách mang theo bao nhiêu kiện hành lý ạ?",
      "ipaUs": "/haʊ ˈmeni bæɡz duː juː hæv wɪð juː təˈdeɪ/",
      "properNouns": [],
      "keywords": [
        "how many bags",
        "with you"
      ],
      "explanationAi": "Câu hỏi kiểm tra hành lý ký gửi (checked baggage) và hành lý xách tay (carry-on baggage).",
      "tokenCount": 9,
      "wordTimings": [{"word":"How","start":24.28,"end":24.53},{"word":"many","start":24.53,"end":24.86},{"word":"bags","start":24.86,"end":25.19},{"word":"do","start":25.19,"end":25.35},{"word":"you","start":25.35,"end":25.6},{"word":"have","start":25.6,"end":25.93},{"word":"with","start":25.93,"end":26.26},{"word":"you","start":26.26,"end":26.51},{"word":"today?","start":26.51,"end":26.92}]
    },
    {
      "orderIndex": 9,
      "startTime": 27.1,
      "endTime": 28.56,
      "text": "Just this one.",
      "translationVi": "Chỉ một chiếc này thôi ạ.",
      "ipaUs": "/dʒʌst ðɪs wʌn/",
      "properNouns": [],
      "keywords": [
        "just this one"
      ],
      "explanationAi": "Cách trả lời ngắn gọn, lịch sự chỉ đích danh một kiện hành lý duy nhất.",
      "tokenCount": 3,
      "wordTimings": [{"word":"Just","start":27.1,"end":27.63},{"word":"this","start":27.63,"end":28.16},{"word":"one.","start":28.16,"end":28.56}]
    },
    {
      "orderIndex": 10,
      "startTime": 29.7,
      "endTime": 31.42,
      "text": "Please put it on the scale.",
      "translationVi": "Xin vui lòng đặt hành lý lên bàn cân.",
      "ipaUs": "/pliːz pʊt ɪt ɑːn ðə skeɪl/",
      "properNouns": [],
      "keywords": [
        "put it on",
        "scale"
      ],
      "explanationAi": "Danh từ 'scale' ở đây là bàn cân hành lý tại quầy check-in sân bay.",
      "tokenCount": 6,
      "wordTimings": [{"word":"Please","start":29.7,"end":30.19},{"word":"put","start":30.19,"end":30.44},{"word":"it","start":30.44,"end":30.6},{"word":"on","start":30.6,"end":30.76},{"word":"the","start":30.76,"end":31.01},{"word":"scale.","start":31.01,"end":31.42}]
    },
    {
      "orderIndex": 11,
      "startTime": 34.12,
      "endTime": 37.02,
      "text": "Would you like a window or an aisle seat?",
      "translationVi": "Quý khách muốn chọn ghế cạnh cửa sổ hay ghế cạnh lối đi ạ?",
      "ipaUs": "/wʊd juː laɪk ə ˈwɪndoʊ ɔːr ən aɪl siːt/",
      "properNouns": [],
      "keywords": [
        "window seat",
        "aisle seat"
      ],
      "explanationAi": "Thuật ngữ hàng không thiết yếu: 'window seat' (ghế cạnh cửa sổ) và 'aisle seat' (ghế cạnh lối đi, lưu ý âm câm 's' trong 'aisle' đọc là /aɪl/).",
      "tokenCount": 9,
      "wordTimings": [{"word":"Would","start":34.12,"end":34.56},{"word":"you","start":34.56,"end":34.82},{"word":"like","start":34.82,"end":35.17},{"word":"a","start":35.17,"end":35.35},{"word":"window","start":35.35,"end":35.88},{"word":"or","start":35.88,"end":36.05},{"word":"an","start":36.05,"end":36.23},{"word":"aisle","start":36.23,"end":36.67},{"word":"seat?","start":36.67,"end":37.02}]
    },
    {
      "orderIndex": 12,
      "startTime": 37.56,
      "endTime": 39.66,
      "text": "I would like a window seat, please.",
      "translationVi": "Cho tôi xin một ghế cạnh cửa sổ nhé.",
      "ipaUs": "/aɪ wʊd laɪk ə ˈwɪndoʊ siːt pliːz/",
      "properNouns": [],
      "keywords": [
        "would like",
        "window seat"
      ],
      "explanationAi": "Cấu trúc 'I would like... please' để yêu cầu lịch sự vị trí ghế mong muốn.",
      "tokenCount": 7,
      "wordTimings": [{"word":"I","start":37.56,"end":37.7},{"word":"would","start":37.7,"end":38.07},{"word":"like","start":38.07,"end":38.36},{"word":"a","start":38.36,"end":38.5},{"word":"window","start":38.5,"end":38.94},{"word":"seat,","start":38.94,"end":39.23},{"word":"please.","start":39.23,"end":39.66}]
    },
    {
      "orderIndex": 13,
      "startTime": 40.18,
      "endTime": 44.08,
      "text": "Okay, sir. Here's your ticket and your passport.",
      "translationVi": "Vâng thưa quý khách. Đây là vé máy bay và hộ chiếu của quý khách.",
      "ipaUs": "/oʊˈkeɪ sɜːr hɪrz jʊər ˈtɪkɪt ænd jʊər ˈpæspɔːrt/",
      "properNouns": [],
      "keywords": [
        "here's",
        "ticket",
        "passport"
      ],
      "explanationAi": "Nhân viên trả lại giấy tờ tùy thân và boarding pass sau khi đã hoàn tất thủ tục.",
      "tokenCount": 8,
      "wordTimings": [{"word":"Okay,","start":40.18,"end":40.59},{"word":"sir.","start":40.59,"end":40.9},{"word":"Here's","start":40.9,"end":41.51},{"word":"your","start":41.51,"end":41.92},{"word":"ticket","start":41.92,"end":42.54},{"word":"and","start":42.54,"end":42.85},{"word":"your","start":42.85,"end":43.26},{"word":"passport.","start":43.26,"end":44.08}]
    },
    {
      "orderIndex": 14,
      "startTime": 44.55,
      "endTime": 47.82,
      "text": "You'll be departing from Gate 17B.",
      "translationVi": "Quý khách sẽ khởi hành từ cửa số 17B.",
      "ipaUs": "/juːl biː dɪˈpɑːrtɪŋ frʌm ɡeɪt ˈsevntiːn biː/",
      "properNouns": [
        "Gate 17B"
      ],
      "keywords": [
        "departing from",
        "gate 17B"
      ],
      "explanationAi": "Động từ 'depart from' chỉ việc xuất phát, khởi hành từ cửa ra máy bay cụ thể.",
      "tokenCount": 6,
      "wordTimings": [{"word":"You'll","start":44.55,"end":45.25},{"word":"be","start":45.25,"end":45.48},{"word":"departing","start":45.48,"end":46.54},{"word":"from","start":46.54,"end":47},{"word":"Gate","start":47,"end":47.47},{"word":"17B.","start":47.47,"end":47.82}]
    },
    {
      "orderIndex": 15,
      "startTime": 48.02,
      "endTime": 52.88,
      "text": "Please arrive at your gate at least 30 minutes before your departure time.",
      "translationVi": "Xin vui lòng có mặt tại cửa khởi hành ít nhất 30 phút trước giờ máy bay cất cánh.",
      "ipaUs": "/pliːz əˈraɪv æt jʊər ɡeɪt æt liːst ˈθɜːrti ˈmɪnɪts bɪˈfɔːr jʊər dɪˈpɑːrtʃər taɪm/",
      "properNouns": [],
      "keywords": [
        "arrive at",
        "at least",
        "departure time"
      ],
      "explanationAi": "Cụm 'at least' (ít nhất) và 'departure time' (giờ khởi hành theo lịch trình) là hướng dẫn an toàn hàng không quan trọng.",
      "tokenCount": 13,
      "wordTimings": [{"word":"Please","start":48.02,"end":48.5},{"word":"arrive","start":48.5,"end":48.98},{"word":"at","start":48.98,"end":49.14},{"word":"your","start":49.14,"end":49.45},{"word":"gate","start":49.45,"end":49.77},{"word":"at","start":49.77,"end":49.93},{"word":"least","start":49.93,"end":50.33},{"word":"30","start":50.33,"end":50.49},{"word":"minutes","start":50.49,"end":51.05},{"word":"before","start":51.05,"end":51.53},{"word":"your","start":51.53,"end":51.84},{"word":"departure","start":51.84,"end":52.56},{"word":"time.","start":52.56,"end":52.88}]
    },
    {
      "orderIndex": 16,
      "startTime": 53.4,
      "endTime": 54.92,
      "text": "Thank you very much.",
      "translationVi": "Cảm ơn cô rất nhiều.",
      "ipaUs": "/θæŋk juː ˈveri mʌtʃ/",
      "properNouns": [],
      "keywords": [
        "thank you very much"
      ],
      "explanationAi": "Lời cảm ơn kết thúc thủ tục check-in một cách lịch thiệp.",
      "tokenCount": 4,
      "wordTimings": [{"word":"Thank","start":53.4,"end":53.88},{"word":"you","start":53.88,"end":54.16},{"word":"very","start":54.16,"end":54.54},{"word":"much.","start":54.54,"end":54.92}]
    }
  ],
};
