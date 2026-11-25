import { MockVideoLesson, VideoQuizData } from "../types";

/**
 * Bilingual Contextual Reading Comprehension Quiz for English for Travel: Hotel Check-in
 * 8 High-Yield CEFR A2/B1 Questions aligned with authentic LinguaTV hospitality dialogue
 */
export const QUIZ_HOTEL_CHECKIN: VideoQuizData = {
  lessonId: "vid_travel_hotel_checkin",
  lessonTitle: "English for Travel: Hotel Check-in & Guest Services",
  totalQuestions: 8,
  xpReward: 40,
  questions: [
    {
      id: "q_hotel_checkin_1",
      question: "What is Tom Sanders' primary purpose when arriving at the hotel front desk?",
      questionEn: "What is Tom Sanders' primary purpose when arriving at the hotel front desk?",
      questionVi: "Mục đích chính của Tom Sanders khi đến quầy lễ tân khách sạn là gì?",
      options: [
        "To check in for a three-night single room reservation",
        "To apply for an open front-desk manager position",
        "To complain about an airline flight cancellation",
        "To reserve a large conference banquet hall"
      ],
      optionsEn: [
        "To check in for a three-night single room reservation",
        "To apply for an open front-desk manager position",
        "To complain about an airline flight cancellation",
        "To reserve a large conference banquet hall"
      ],
      optionsVi: [
        "Làm thủ tục nhận phòng (check-in) theo đặt trước phòng đơn trong 3 đêm",
        "Ứng tuyển vào vị trí quản lý quầy lễ tân đang tuyển dụng",
        "Khiếu nại về việc một chuyến bay bị hủy đột ngột",
        "Đặt trước một phòng đại tiệc hội nghị lớn"
      ],
      correctAnswer: 0,
      explanation: "In Segment 2, Tom Sanders introduces himself and states his goal: 'Good morning. My name is Tom Sanders. I have a reservation for a single room for three nights.'",
      explanationEn: "In Segment 2, Tom Sanders introduces himself and states his goal: 'Good morning. My name is Tom Sanders. I have a reservation for a single room for three nights.'",
      explanationVi: "Trong câu 2, Tom Sanders tự giới thiệu và nêu rõ mục đích: 'Chào buổi sáng. Tên tôi là Tom Sanders. Tôi có đặt trước một phòng đơn trong ba đêm.'",
      referenceSegmentIndex: 2,
      targetedConcept: "Thủ tục nhận phòng tại lễ tân (Front Desk Reservation Check-in)",
      targetedConceptEn: "Front Desk Reservation Check-in",
      targetedConceptVi: "Thủ tục nhận phòng tại lễ tân"
    },
    {
      id: "q_hotel_checkin_2",
      question: "What unexpected issue arises when the receptionist searches the database for Tom's reservation?",
      questionEn: "What unexpected issue arises when the receptionist searches the database for Tom's reservation?",
      questionVi: "Vấn đề bất ngờ nào nảy sinh khi nhân viên lễ tân tìm kiếm thông tin đặt phòng của Tom trong cơ sở dữ liệu?",
      options: [
        "The system cannot find any record of his booking due to a software glitch",
        "Tom's bank card was declined by international processing networks",
        "His single room was accidentally converted into a staff cafeteria",
        "The hotel had completely closed all guest operations for renovations"
      ],
      optionsEn: [
        "The system cannot find any record of his booking due to a software glitch",
        "Tom's bank card was declined by international processing networks",
        "His single room was accidentally converted into a staff cafeteria",
        "The hotel had completely closed all guest operations for renovations"
      ],
      optionsVi: [
        "Hệ thống không tìm thấy bất kỳ dữ liệu đặt phòng nào do lỗi trục trặc phần mềm (glitch)",
        "Thẻ ngân hàng của Tom bị từ chối bởi mạng lưới thanh toán quốc tế",
        "Phòng đơn của anh vô tình bị chuyển đổi thành căng tin cho nhân viên",
        "Khách sạn đã tạm ngừng toàn bộ hoạt động đón khách để sửa chữa"
      ],
      correctAnswer: 0,
      explanation: "In Segments 4 & 7, the receptionist explains: 'I can\'t seem to find a record of your booking... Maybe there was a glitch with the booking system.'",
      explanationEn: "In Segments 4 & 7, the receptionist explains: 'I can\'t seem to find a record of your booking... Maybe there was a glitch with the booking system.'",
      explanationVi: "Trong câu 4 & 7, nhân viên lễ tân giải thích: 'Tôi dường như không tìm thấy dữ liệu đặt phòng của ông... Có lẽ đã xảy ra một sự cố kỹ thuật trong hệ thống đặt phòng.'",
      referenceSegmentIndex: 4,
      targetedConcept: "Lỗi hệ thống & Dữ liệu đặt phòng thất lạc (System Glitch & Missing Reservation Record)",
      targetedConceptEn: "System Glitch & Missing Reservation Record",
      targetedConceptVi: "Lỗi hệ thống & Dữ liệu đặt phòng thất lạc"
    },
    {
      id: "q_hotel_checkin_3",
      question: "How does Tom verify that his reservation was indeed confirmed and legitimate?",
      questionEn: "How does Tom verify that his reservation was indeed confirmed and legitimate?",
      questionVi: "Tom đã chứng minh như thế nào rằng việc đặt phòng của mình thực sự đã được xác nhận và hợp lệ?",
      options: [
        "He confirms booking directly, having paid a first-night deposit, and provides a reservation number",
        "He calls his personal attorney to speak with the hotel general manager",
        "He presents a printed airline ticket stub with boarding pass details",
        "He shows a tourist guidebook recommending the Transnational Hotel"
      ],
      optionsEn: [
        "He confirms booking directly, having paid a first-night deposit, and provides a reservation number",
        "He calls his personal attorney to speak with the hotel general manager",
        "He presents a printed airline ticket stub with boarding pass details",
        "He shows a tourist guidebook recommending the Transnational Hotel"
      ],
      optionsVi: [
        "Anh xác nhận đã đặt trực tiếp, đã trả cọc đêm đầu tiên và cung cấp mã số đặt phòng",
        "Anh gọi điện cho luật sư riêng để nói chuyện với tổng quản lý khách sạn",
        "Anh xuất trình cuống vé máy bay in sẵn kèm thông tin thẻ lên tàu bay",
        "Anh chỉ vào cuốn sách hướng dẫn du lịch có giới thiệu khách sạn Transnational"
      ],
      correctAnswer: 0,
      explanation: "In Segment 5, Tom clarifies: 'Well, I booked it directly through you. I\'ve already also paid a deposit on the first night. I have a reservation number if that helps.'",
      explanationEn: "In Segment 5, Tom clarifies: 'Well, I booked it directly through you. I\'ve already also paid a deposit on the first night. I have a reservation number if that helps.'",
      explanationVi: "Trong câu 5, Tom làm rõ: 'Tôi đã đặt trực tiếp qua khách sạn các bạn. Tôi cũng đã thanh toán tiền đặt cọc cho đêm đầu tiên. Tôi có mã số đặt phòng nếu điều đó giúp được.'",
      referenceSegmentIndex: 5,
      targetedConcept: "Xác thực đặt cọc & Mã đặt phòng (Booking Verification & Deposit Reference)",
      targetedConceptEn: "Booking Verification & Deposit Reference",
      targetedConceptVi: "Xác thực đặt cọc & Mã đặt phòng"
    },
    {
      id: "q_hotel_checkin_4",
      question: "Why does the front desk receptionist decide against giving Tom the only remaining single room?",
      questionEn: "Why does the front desk receptionist decide against giving Tom the only remaining single room?",
      questionVi: "Tại sao nhân viên lễ tân lại quyết định không xếp Tom vào căn phòng đơn duy nhất còn lại?",
      options: [
        "It is an adjoined room right next to a family with children, which might get noisy",
        "The room has no windows and is situated right next to the boiler room",
        "The door lock is completely jammed and the maintenance team is off-duty",
        "The room is strictly reserved for the airline flight crew arriving tomorrow"
      ],
      optionsEn: [
        "It is an adjoined room right next to a family with children, which might get noisy",
        "The room has no windows and is situated right next to the boiler room",
        "The door lock is completely jammed and the maintenance team is off-duty",
        "The room is strictly reserved for the airline flight crew arriving tomorrow"
      ],
      optionsVi: [
        "Đó là phòng thông cửa nằm ngay sát cạnh một gia đình có trẻ nhỏ, có thể sẽ rất ồn ào",
        "Căn phòng đó không có cửa sổ và nằm ngay cạnh buồng lò hơi của khách sạn",
        "Ổ khóa cửa bị kẹt hoàn toàn và đội bảo trì đã hết ca trực",
        "Căn phòng được giữ riêng cho phi hành đoàn hàng không đến vào ngày mai"
      ],
      correctAnswer: 0,
      explanation: "In Segment 8, the receptionist notes: '...with the exception of one adjoined room, but you would then be right next door to a family with children, which might get noisy.'",
      explanationEn: "In Segment 8, the receptionist notes: '...with the exception of one adjoined room, but you would then be right next door to a family with children, which might get noisy.'",
      explanationVi: "Trong câu 8, nhân viên lễ tân lưu ý: '...ngoại trừ một phòng thông cửa, nhưng khi đó ông sẽ ở sát cạnh một gia đình có trẻ nhỏ, có thể sẽ khá ồn ào.'",
      referenceSegmentIndex: 8,
      targetedConcept: "Cân nhắc tiếng ồn phòng thông nhau (Adjoined Room Noise Consideration)",
      targetedConceptEn: "Adjoined Room Noise Consideration",
      targetedConceptVi: "Cân nhắc tiếng ồn phòng thông nhau"
    },
    {
      id: "q_hotel_checkin_5",
      question: "What premium upgrade does the receptionist provide to compensate Tom for the booking issue?",
      questionEn: "What premium upgrade does the receptionist provide to compensate Tom for the booking issue?",
      questionVi: "Gói nâng hạng cao cấp nào được nhân viên lễ tân cung cấp để bù đắp sự cố cho Tom?",
      options: [
        "A business suite equipped with a jacuzzi at no extra charge",
        "A standard economy twin room with a complimentary bottle of mineral water",
        "A rooftop tent with complimentary access to the public fire observatory",
        "A 20% discount voucher valid solely for hotel souvenir gift shops"
      ],
      optionsEn: [
        "A business suite equipped with a jacuzzi at no extra charge",
        "A standard economy twin room with a complimentary bottle of mineral water",
        "A rooftop tent with complimentary access to the public fire observatory",
        "A 20% discount voucher valid solely for hotel souvenir gift shops"
      ],
      optionsVi: [
        "Một phòng suite thương gia có bồn sục jacuzzi mà không tính thêm bất kỳ phụ phí nào",
        "Một phòng đôi tiêu chuẩn tiết kiệm kèm theo một chai nước khoáng miễn phí",
        "Một căn lều trên sân thượng kèm quyền vào đài quan sát hỏa hoạn công cộng",
        "Phiếu giảm giá 20% chỉ có giá trị tại cửa hàng bán đồ lưu niệm khách sạn"
      ],
      correctAnswer: 0,
      explanation: "In Segments 9 & 11, the receptionist offers: 'I can upgrade you to one of our business suites. They all come with jacuzzi\'s... That would of course be at no extra charge to you.'",
      explanationEn: "In Segments 9 & 11, the receptionist offers: 'I can upgrade you to one of our business suites. They all come with jacuzzi\'s... That would of course be at no extra charge to you.'",
      explanationVi: "Trong câu 9 & 11, lễ tân đề xuất: 'Tôi có thể nâng hạng phòng cho ông lên một trong các phòng suite thương gia có bồn tắm sục jacuzzi... Khoản nâng cấp đó đương nhiên hoàn toàn miễn phí cho ông.'",
      referenceSegmentIndex: 9,
      targetedConcept: "Nâng hạng phòng suite miễn phí (Complimentary Business Suite Upgrade)",
      targetedConceptEn: "Complimentary Business Suite Upgrade",
      targetedConceptVi: "Nâng hạng phòng suite miễn phí"
    },
    {
      id: "q_hotel_checkin_6",
      question: "What means of transportation did Tom take to reach the hotel from the airport?",
      questionEn: "What means of transportation did Tom take to reach the hotel from the airport?",
      questionVi: "Tom đã sử dụng phương tiện di chuyển nào để đi từ sân bay đến khách sạn?",
      options: [
        "He took a taxi directly from the airport, so he does not require a parking pass",
        "He drove a rental sports car and requested valet parking service",
        "He rode a crowded public subway train with multiple line transfers",
        "He joined a private commercial tour bus that picked him up at the terminal"
      ],
      optionsEn: [
        "He took a taxi directly from the airport, so he does not require a parking pass",
        "He drove a rental sports car and requested valet parking service",
        "He rode a crowded public subway train with multiple line transfers",
        "He joined a private commercial tour bus that picked him up at the terminal"
      ],
      optionsVi: [
        "Anh bắt taxi đi thẳng từ sân bay, do đó anh không cần thẻ gửi xe đỗ xe",
        "Anh lái xe thể thao thuê và yêu cầu dịch vụ nhân viên đỗ xe (valet)",
        "Anh đi tàu điện ngầm công cộng đông đúc với nhiều lần chuyển tuyến",
        "Anh đi xe buýt du lịch tư nhân đón trực tiếp tại nhà ga sân bay"
      ],
      correctAnswer: 0,
      explanation: "In Segment 19, Tom responds to the valet inquiry: 'Oh, I don\'t have a car. I took a taxi direct from the airport.'",
      explanationEn: "In Segment 19, Tom responds to the valet inquiry: 'Oh, I don\'t have a car. I took a taxi direct from the airport.'",
      explanationVi: "Trong câu 19, Tom trả lời câu hỏi về dịch vụ gửi xe: 'Ồ, tôi không có xe ô tô. Tôi bắt taxi đi thẳng từ sân bay tới đây.'",
      referenceSegmentIndex: 19,
      targetedConcept: "Phương tiện di chuyển mặt đất từ sân bay (Airport Taxi Ground Transportation)",
      targetedConceptEn: "Airport Taxi Ground Transportation",
      targetedConceptVi: "Phương tiện di chuyển mặt đất từ sân bay"
    },
    {
      id: "q_hotel_checkin_7",
      question: "What is Tom's primary objective during his visit to the 'Big Apple' (New York City)?",
      questionEn: "What is Tom's primary objective during his visit to the 'Big Apple' (New York City)?",
      questionVi: "Mục tiêu chính của Tom trong chuyến đi tới 'Big Apple' (thành phố New York) là gì?",
      options: [
        "Attending a professional business conference while also enjoying some sightseeing",
        "Auditioning for a Broadway musical theater performance in Manhattan",
        "Visiting childhood relatives whom he has not seen for over twenty years",
        "Purchasing industrial machinery equipment for a manufacturing plant"
      ],
      optionsEn: [
        "Attending a professional business conference while also enjoying some sightseeing",
        "Auditioning for a Broadway musical theater performance in Manhattan",
        "Visiting childhood relatives whom he has not seen for over twenty years",
        "Purchasing industrial machinery equipment for a manufacturing plant"
      ],
      optionsVi: [
        "Tham dự một hội nghị kinh doanh chuyên nghiệp kết hợp đi tham quan thành phố",
        "Tham gia thử vai cho một buổi biểu diễn nhạc kịch Broadway ở Manhattan",
        "Thăm họ hàng thời thơ ấu mà anh đã không gặp trong hơn hai mươi năm",
        "Mua sắm máy móc thiết bị công nghiệp cho một nhà máy sản xuất"
      ],
      correctAnswer: 0,
      explanation: "In Segment 27, Tom states: 'I have a business conference to attend, but I\'m looking forward to getting some sightseeing done as well.'",
      explanationEn: "In Segment 27, Tom states: 'I have a business conference to attend, but I\'m looking forward to getting some sightseeing done as well.'",
      explanationVi: "Trong câu 27, Tom chia sẻ: 'Tôi tới đây tham dự một hội nghị kinh doanh, nhưng tôi cũng rất mong muốn được đi tham quan thành phố nữa.'",
      referenceSegmentIndex: 27,
      targetedConcept: "Mục đích chuyến công tác & Tham quan (Business Conference & Sightseeing)",
      targetedConceptEn: "Business Conference & Sightseeing",
      targetedConceptVi: "Mục đích chuyến công tác & Tham quan"
    },
    {
      id: "q_hotel_checkin_8",
      question: "What exact navigation instructions does the receptionist provide to guide Tom to his room?",
      questionEn: "What exact navigation instructions does the receptionist provide to guide Tom to his room?",
      questionVi: "Nhân viên lễ tân đưa ra những chỉ dẫn đường đi chính xác nào để hướng dẫn Tom lên phòng của mình?",
      options: [
        "Take the elevator on the right to the 6th floor, turn right, and find room 653 at the corridor end on the left",
        "Climb the emergency stairwell to the 2nd floor, turn left, and enter room 201 near the gym",
        "Take the glass express lift to the penthouse floor and walk through the open garden terrace",
        "Walk down to the basement level and ask the housekeeping supervisor for room directions"
      ],
      optionsEn: [
        "Take the elevator on the right to the 6th floor, turn right, and find room 653 at the corridor end on the left",
        "Climb the emergency stairwell to the 2nd floor, turn left, and enter room 201 near the gym",
        "Take the glass express lift to the penthouse floor and walk through the open garden terrace",
        "Walk down to the basement level and ask the housekeeping supervisor for room directions"
      ],
      optionsVi: [
        "Đi thang máy bên phải lên tầng 6, rẽ phải, và phòng 653 nằm ở cuối hành lang phía tay trái",
        "Leo cầu thang thoát hiểm lên tầng 2, rẽ trái, và vào phòng 201 nằm cạnh phòng tập gym",
        "Đi thang máy kính tốc hành lên tầng penthouse và đi bộ qua sân thượng ngoài trời",
        "Đi xuống tầng hầm và hỏi giám sát viên buồng phòng để được hướng dẫn đến phòng"
      ],
      correctAnswer: 0,
      explanation: "In Segments 30-33, the receptionist instructs: 'You\'re in room 653. Just take the elevator on the right up to the sixth floor. When you get off the elevator, turn right. Your room is at the end of the corridor on the left hand side. Just leave your suitcase here and the bell boy will bring it up.'",
      explanationEn: "In Segments 30-33, the receptionist instructs: 'You\'re in room 653. Just take the elevator on the right up to the sixth floor. When you get off the elevator, turn right. Your room is at the end of the corridor on the left hand side. Just leave your suitcase here and the bell boy will bring it up.'",
      explanationVi: "Trong câu 30-33, lễ tân hướng dẫn tỉ mỉ: 'Ông ở phòng 653 nhé. Ông chỉ cần đi thang máy phía bên phải lên tầng 6. Khi bước ra khỏi thang máy, ông rẽ phải. Phòng của ông nằm ở cuối hành lang phía bên tay trái. Ông cứ để vali hành lý ở đây, nhân viên phục vụ hành lý sẽ mang lên phòng cho ông ngay.'",
      referenceSegmentIndex: 30,
      targetedConcept: "Chỉ dẫn đường lên phòng khách sạn (Room Directions & Bellboy Luggage Delivery)",
      targetedConceptEn: "Room Directions & Bellboy Luggage Delivery",
      targetedConceptVi: "Chỉ dẫn đường lên phòng khách sạn"
    }
  ],
  generatedBy: "CONTEXTUAL_FALLBACK",
};

/**
 * English for Travel: Hotel Check-in & Guest Services
 * Slug: english-travel-hotel-checkin-guest-services
 * YouTube ID: wyqfYJX23lg (LinguaTV English for Hotel and Tourism)
 * Category: cat_daily_conv (Giao Tiếp Đời Thực)
 * 100% Calibrated Pure Master Segments (1-indexed 1..37, Zero Merged Utterances)
 */
export const LESSON_HOTEL_CHECKIN: MockVideoLesson = {
  id: "vid_travel_hotel_checkin",
  slug: "english-travel-hotel-checkin-guest-services",
  title: "English for Travel: Hotel Check-in & Guest Services",
  description: "Bộ hội thoại tiếng Anh du lịch và khách sạn chuẩn quốc tế tại Transnational Hotel: quy trình nhận phòng (check-in), xử lý sự cố hệ thống tìm phòng, nâng hạng phòng miễn phí lên suite bồn tắm sục jacuzzi, hướng dẫn mật khẩu Wi-Fi, tiện ích hồ bơi/phòng gym, phương tiện di chuyển từ sân bay, trò chuyện xã giao (small talk) về San Francisco & New York (Big Apple), và chỉ dẫn đường lên phòng 653.",
  sourceType: "YOUTUBE",
  externalId: "wyqfYJX23lg",
  thumbnailUrl: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&auto=format&fit=crop&q=80",
  durationSeconds: 158,
  durationFormatted: "02:38",
  cefrLevel: "A2",
  supportedTypes: "BOTH",
  categoryId: "cat_daily_conv",
  categorySlug: "daily-conversations",
  categoryName: "Giao Tiếp Đời Thực",
  accent: "en-US",
  wpmSpeed: 145,
  viewCount: 215000,
  studyCount: 78200,
  quiz: QUIZ_HOTEL_CHECKIN,
  segments: [
    {
      "orderIndex": 1,
      "startTime": 8.94,
      "endTime": 12.1,
      "text": "Good morning. Welcome to the Transnational Hotel. What can I do for you?",
      "translationVi": "Chào buổi sáng. Chào mừng quý khách đến với khách sạn Transnational Hotel. Tôi có thể giúp gì cho quý khách?",
      "ipaUs": "/ɡʊd ˈmɔːrnɪŋ ˈwelkəm tuː ðə trænzˈnæʃənl hoʊˈtel wʌt kæn aɪ duː fɔːr juː/",
      "properNouns": [
        "Transnational Hotel"
      ],
      "keywords": [
        "welcome",
        "hotel",
        "assist",
        "front desk"
      ],
      "explanationAi": "Lời chào đón nồng hậu và lịch sự kinh điển của nhân viên lễ tân khi đón tiếp khách lưu trú: 'What can I do for you?'",
      "tokenCount": 13,
      "wordTimings": [{"word":"Good","start":8.94,"end":9.28},{"word":"morning.","start":9.28,"end":9.6},{"word":"Welcome","start":9.6,"end":9.84},{"word":"to","start":9.84,"end":9.92},{"word":"the","start":9.92,"end":10.08},{"word":"Transnational","start":10.08,"end":10.72},{"word":"Hotel.","start":10.72,"end":11.12},{"word":"What","start":11.12,"end":11.28},{"word":"can","start":11.28,"end":11.44},{"word":"I","start":11.44,"end":11.52},{"word":"do","start":11.52,"end":11.68},{"word":"for","start":11.68,"end":11.84},{"word":"you?","start":11.84,"end":12.1}]
    },
    {
      "orderIndex": 2,
      "startTime": 12.22,
      "endTime": 15.7,
      "text": "Good morning. My name is Tom Sanders. I have a reservation for a single room for three nights.",
      "translationVi": "Chào buổi sáng. Tên tôi là Tom Sanders. Tôi có đặt trước một phòng đơn trong ba đêm.",
      "ipaUs": "/ɡʊd ˈmɔːrnɪŋ maɪ neɪm ɪz tɑːm ˈsændərz aɪ hæv ə ˌrezərˈveɪʃn fɔːr ə ˈsɪŋɡl ruːm fɔːr θriː naɪts/",
      "properNouns": [
        "Tom Sanders"
      ],
      "keywords": [
        "reservation",
        "single room",
        "three nights"
      ],
      "explanationAi": "Cấu trúc thông báo đặt phòng có sẵn: 'I have a reservation for a [room type] for [number] nights'.",
      "tokenCount": 18,
      "wordTimings": [{"word":"Good","start":12.22,"end":12.32},{"word":"morning.","start":12.32,"end":12.48},{"word":"My","start":12.48,"end":12.64},{"word":"name","start":12.64,"end":12.72},{"word":"is","start":12.72,"end":12.88},{"word":"Tom","start":12.88,"end":13.2},{"word":"Sanders.","start":13.2,"end":13.6},{"word":"I","start":13.6,"end":13.76},{"word":"have","start":13.76,"end":13.84},{"word":"a","start":13.84,"end":14},{"word":"reservation","start":14,"end":14.4},{"word":"for","start":14.4,"end":14.56},{"word":"a","start":14.56,"end":14.72},{"word":"single","start":14.72,"end":14.88},{"word":"room","start":14.88,"end":15.12},{"word":"for","start":15.12,"end":15.28},{"word":"three","start":15.28,"end":15.44},{"word":"nights.","start":15.44,"end":15.7}]
    },
    {
      "orderIndex": 3,
      "startTime": 15.82,
      "endTime": 18.48,
      "text": "All right, Mr. Sanders. Let me pull up your reservation.",
      "translationVi": "Vâng, thưa ông Sanders. Để tôi tra cứu thông tin đặt phòng của ông trên hệ thống.",
      "ipaUs": "/ɔːl raɪt ˈmɪstər ˈsændərz let miː pʊl ʌp jʊər ˌrezərˈveɪʃn/",
      "properNouns": [
        "Mr. Sanders"
      ],
      "keywords": [
        "all right",
        "pull up",
        "reservation"
      ],
      "explanationAi": "Cụm động từ 'pull up' trong ngữ cảnh công nghệ/văn phòng có nghĩa là mở hoặc truy xuất dữ liệu trên màn hình máy tính.",
      "tokenCount": 10,
      "wordTimings": [{"word":"All","start":15.82,"end":15.91},{"word":"right,","start":15.91,"end":16},{"word":"Mr.","start":16,"end":16.32},{"word":"Sanders.","start":16.32,"end":16.72},{"word":"Let","start":16.72,"end":16.88},{"word":"me","start":16.88,"end":16.96},{"word":"pull","start":16.96,"end":17.12},{"word":"up","start":17.12,"end":17.2},{"word":"your","start":17.2,"end":17.44},{"word":"reservation.","start":17.44,"end":18.48}]
    },
    {
      "orderIndex": 4,
      "startTime": 20.7,
      "endTime": 28.98,
      "text": "I can't seem to find a record of your booking. Did you book the room directly through us or do you use a hotel reservation service or a travel agent?",
      "translationVi": "Tôi dường như không tìm thấy dữ liệu đặt phòng của ông. Ông đã đặt phòng trực tiếp qua chúng tôi hay sử dụng dịch vụ đặt phòng trực tuyến hoặc đại lý du lịch?",
      "ipaUs": "/aɪ kænt siːm tuː faɪnd ə ˈrekərd ʌv jʊər ˈbʊkɪŋ dɪd juː bʊk ðə ruːm dɪˈrektli θruː ʌs ɔːr duː juː juːz ə hoʊˈtel ˌrezərˈveɪʃn ˈsɜːrvɪs ɔːr ə ˈtrævl ˈeɪdʒənt/",
      "properNouns": [],
      "keywords": [
        "record of booking",
        "directly",
        "reservation service",
        "travel agent"
      ],
      "explanationAi": "Cấu trúc 'can't seem to [verb]' diễn tả việc đã cố gắng nhưng không thể tìm thấy; phân biệt đặt phòng trực tiếp (directly) và qua trung gian (travel agent).",
      "tokenCount": 30,
      "wordTimings": [{"word":"I","start":20.7,"end":21.12},{"word":"can't","start":21.12,"end":21.44},{"word":"seem","start":21.44,"end":21.76},{"word":"to","start":21.76,"end":21.92},{"word":"find","start":21.92,"end":22.16},{"word":"a","start":22.16,"end":22.48},{"word":"record","start":22.48,"end":22.72},{"word":"of","start":22.72,"end":22.96},{"word":"your","start":22.96,"end":23.2},{"word":"booking.","start":23.2,"end":24.08},{"word":"Did","start":24.08,"end":24.32},{"word":"you","start":24.32,"end":24.48},{"word":"book","start":24.48,"end":24.64},{"word":"the","start":24.64,"end":24.8},{"word":"room","start":24.8,"end":24.96},{"word":"directly","start":24.96,"end":25.36},{"word":"through","start":25.36,"end":25.52},{"word":"us","start":25.52,"end":25.76},{"word":"or","start":25.76,"end":26},{"word":"do","start":26,"end":26.16},{"word":"you","start":26.16,"end":26.24},{"word":"use","start":26.24,"end":26.4},{"word":"a","start":26.4,"end":26.56},{"word":"hotel","start":26.56,"end":26.96},{"word":"reservation","start":26.96,"end":27.6},{"word":"service","start":27.6,"end":27.92},{"word":"or","start":27.92,"end":28.16},{"word":"a","start":28.16,"end":28.32},{"word":"travel","start":28.32,"end":28.64},{"word":"agent?","start":28.64,"end":28.98}]
    },
    {
      "orderIndex": 5,
      "startTime": 29.1,
      "endTime": 36.02,
      "text": "Well, I booked it directly through you. I've already also paid a deposit on the first night. I have a reservation number if that helps.",
      "translationVi": "À, tôi đã đặt trực tiếp qua khách sạn các bạn. Tôi cũng đã thanh toán tiền đặt cọc cho đêm đầu tiên. Tôi có mã số đặt phòng nếu điều đó giúp được.",
      "ipaUs": "/wel aɪ bʊkt ɪt dɪˈrektli θruː juː aɪv ɔːlˈredi ˈɔːlsoʊ peɪd ə dɪˈpɑːzɪt ɑːn ðə fɜːrst naɪt aɪ hæv ə ˌrezərˈveɪʃn ˈnʌmbər ɪf ðæt helps/",
      "properNouns": [],
      "keywords": [
        "booked directly",
        "deposit",
        "first night",
        "reservation number"
      ],
      "explanationAi": "'Deposit' là khoản tiền đặt cọc giữ chỗ; 'reservation number' là mã số xác nhận đặt phòng (booking reference).",
      "tokenCount": 25,
      "wordTimings": [{"word":"Well,","start":29.1,"end":29.44},{"word":"I","start":29.44,"end":29.6},{"word":"booked","start":29.6,"end":29.76},{"word":"it","start":29.76,"end":29.92},{"word":"directly","start":29.92,"end":30.24},{"word":"through","start":30.24,"end":30.48},{"word":"you.","start":30.48,"end":30.88},{"word":"I've","start":30.88,"end":31.2},{"word":"already","start":31.2,"end":31.36},{"word":"also","start":31.36,"end":31.68},{"word":"paid","start":31.68,"end":31.92},{"word":"a","start":31.92,"end":32.16},{"word":"deposit","start":32.16,"end":32.48},{"word":"on","start":32.48,"end":32.64},{"word":"the","start":32.64,"end":32.8},{"word":"first","start":32.8,"end":32.96},{"word":"night.","start":32.96,"end":33.68},{"word":"I","start":33.68,"end":33.92},{"word":"have","start":33.92,"end":34},{"word":"a","start":34,"end":34.48},{"word":"reservation","start":34.48,"end":35.04},{"word":"number","start":35.04,"end":35.28},{"word":"if","start":35.28,"end":35.44},{"word":"that","start":35.44,"end":35.68},{"word":"helps.","start":35.68,"end":36.02}]
    },
    {
      "orderIndex": 6,
      "startTime": 36.14,
      "endTime": 39.92,
      "text": "Yeah, sure. Can I see that, please? Thank you.",
      "translationVi": "Vâng, chắc chắn rồi. Cho tôi xem mã số đó được không ạ? Cảm ơn ông.",
      "ipaUs": "/jeə ʃʊr kæn aɪ siː ðæt pliːz θæŋk juː/",
      "properNouns": [],
      "keywords": [
        "sure",
        "see that",
        "thank you"
      ],
      "explanationAi": "Câu đề nghị lịch sự xem giấy tờ/mã đặt phòng: 'Can I see that, please?'.",
      "tokenCount": 9,
      "wordTimings": [{"word":"Yeah,","start":36.14,"end":36.32},{"word":"sure.","start":36.32,"end":36.72},{"word":"Can","start":36.72,"end":36.88},{"word":"I","start":36.88,"end":37.04},{"word":"see","start":37.04,"end":37.12},{"word":"that,","start":37.12,"end":37.36},{"word":"please?","start":37.36,"end":38.64},{"word":"Thank","start":38.64,"end":38.88},{"word":"you.","start":38.88,"end":39.92}]
    },
    {
      "orderIndex": 7,
      "startTime": 41.18,
      "endTime": 45.86,
      "text": "Oh, I see. Maybe there was a glitch with the booking system.",
      "translationVi": "Ồ, tôi hiểu rồi. Có lẽ đã xảy ra một lỗi trục trặc kỹ thuật trong hệ thống đặt phòng.",
      "ipaUs": "/oʊ aɪ siː ˈmeɪbi ðer wʌz ə ɡlɪtʃ wɪð ðə ˈbʊkɪŋ ˈsɪstəm/",
      "properNouns": [],
      "keywords": [
        "I see",
        "glitch",
        "booking system"
      ],
      "explanationAi": "'Glitch' là từ thông dụng chỉ trục trặc nhỏ, lỗi phần mềm hoặc sự cố kỹ thuật đột xuất trong hệ thống máy tính.",
      "tokenCount": 12,
      "wordTimings": [{"word":"Oh,","start":41.18,"end":41.52},{"word":"I","start":41.52,"end":41.84},{"word":"see.","start":41.84,"end":43.36},{"word":"Maybe","start":43.36,"end":43.6},{"word":"there","start":43.6,"end":43.76},{"word":"was","start":43.76,"end":43.84},{"word":"a","start":43.84,"end":44},{"word":"glitch","start":44,"end":44.24},{"word":"with","start":44.24,"end":44.4},{"word":"the","start":44.4,"end":44.56},{"word":"booking","start":44.56,"end":44.96},{"word":"system.","start":44.96,"end":45.86}]
    },
    {
      "orderIndex": 8,
      "startTime": 45.98,
      "endTime": 55.78,
      "text": "Well, we don't have any more single rooms available with the exception of one adjoined room, but you would then be right next door to a family with children, which might get noisy.",
      "translationVi": "À, hiện chúng tôi không còn phòng đơn nào trống ngoại trừ một phòng thông cửa, nhưng khi đó ông sẽ ở sát cạnh một gia đình có trẻ nhỏ, có thể sẽ khá ồn ào.",
      "ipaUs": "/wel wiː doʊnt hæv ˈeni mɔːr ˈsɪŋɡl ruːmz əˈveɪləbl wɪð ði ɪkˈsepʃn ʌv wʌn əˈdʒɔɪnd ruːm bʌt juː wʊd ðen biː raɪt nekst dɔːr tuː ə ˈfæməli wɪð ˈtʃɪldrən wɪtʃ maɪt ɡet ˈnɔɪzi/",
      "properNouns": [],
      "keywords": [
        "single rooms",
        "with the exception of",
        "adjoined room",
        "noisy"
      ],
      "explanationAi": "'Adjoined room' (hoặc connecting room) là hai phòng có cửa thông nhau; 'with the exception of' nghĩa là ngoại trừ.",
      "tokenCount": 33,
      "wordTimings": [{"word":"Well,","start":45.98,"end":46.4},{"word":"we","start":46.4,"end":46.64},{"word":"don't","start":46.64,"end":46.8},{"word":"have","start":46.8,"end":46.96},{"word":"any","start":46.96,"end":47.2},{"word":"more","start":47.2,"end":47.44},{"word":"single","start":47.44,"end":47.84},{"word":"rooms","start":47.84,"end":48.24},{"word":"available","start":48.24,"end":48.8},{"word":"with","start":48.8,"end":49.04},{"word":"the","start":49.04,"end":49.2},{"word":"exception","start":49.2,"end":49.52},{"word":"of","start":49.52,"end":49.76},{"word":"one","start":49.76,"end":50},{"word":"adjoined","start":50,"end":50.56},{"word":"room,","start":50.56,"end":51.04},{"word":"but","start":51.04,"end":51.28},{"word":"you","start":51.28,"end":51.44},{"word":"would","start":51.44,"end":51.52},{"word":"then","start":51.52,"end":51.68},{"word":"be","start":51.68,"end":51.84},{"word":"right","start":51.84,"end":52},{"word":"next","start":52,"end":52.24},{"word":"door","start":52.24,"end":52.4},{"word":"to","start":52.4,"end":52.56},{"word":"a","start":52.56,"end":52.72},{"word":"family","start":52.72,"end":52.88},{"word":"with","start":52.88,"end":53.2},{"word":"children,","start":53.2,"end":53.6},{"word":"which","start":53.6,"end":54},{"word":"might","start":54,"end":54.4},{"word":"get","start":54.4,"end":54.64},{"word":"noisy.","start":54.64,"end":55.78}]
    },
    {
      "orderIndex": 9,
      "startTime": 55.9,
      "endTime": 60.1,
      "text": "But that's not a problem. I can upgrade you to one of our business suites. They all come with Jacuzzis.",
      "translationVi": "Nhưng điều đó không thành vấn đề. Tôi có thể nâng hạng phòng cho ông lên một trong các phòng suite thương gia. Tất cả đều có bồn tắm sục jacuzzi.",
      "ipaUs": "/bʌt ðæts nɑːt ə ˈprɑːbləm aɪ kæn ˌʌpˈɡreɪd juː tuː wʌn ʌv ˈaʊər ˈbɪznəs swiːts ðeɪ ɔːl kʌm wɪð dʒəˈkuːziz/",
      "properNouns": [],
      "keywords": [
        "upgrade",
        "business suites",
        "jacuzzi"
      ],
      "explanationAi": "'Upgrade' là nâng hạng dịch vụ lên tiêu chuẩn cao hơn; 'suite' phát âm là /swiːt/ (phòng khách sạn cao cấp gồm nhiều không gian tiện nghi).",
      "tokenCount": 20,
      "wordTimings": [{"word":"But","start":55.9,"end":56.03},{"word":"that's","start":56.03,"end":56.16},{"word":"not","start":56.16,"end":56.24},{"word":"a","start":56.24,"end":56.4},{"word":"problem.","start":56.4,"end":56.64},{"word":"I","start":56.64,"end":56.88},{"word":"can","start":56.88,"end":56.96},{"word":"upgrade","start":56.96,"end":57.28},{"word":"you","start":57.28,"end":57.36},{"word":"to","start":57.36,"end":57.52},{"word":"one","start":57.52,"end":57.68},{"word":"of","start":57.68,"end":57.76},{"word":"our","start":57.76,"end":57.92},{"word":"business","start":57.92,"end":58.16},{"word":"suites.","start":58.16,"end":58.72},{"word":"They","start":58.72,"end":58.88},{"word":"all","start":58.88,"end":59.04},{"word":"come","start":59.04,"end":59.2},{"word":"with","start":59.2,"end":59.36},{"word":"Jacuzzis.","start":59.36,"end":60.1}]
    },
    {
      "orderIndex": 10,
      "startTime": 60.22,
      "endTime": 62.98,
      "text": "Well, that sounds nice. Uh, but how much more is that going to cost?",
      "translationVi": "Chà, nghe tuyệt đấy. Ờ, nhưng tôi sẽ phải trả thêm bao nhiêu tiền cho phòng đó?",
      "ipaUs": "/wel ðæt saʊndz naɪs ʌ bʌt haʊ mʌtʃ mɔːr ɪz ðæt ˈɡoʊɪŋ tuː kɔːst/",
      "properNouns": [],
      "keywords": [
        "sounds nice",
        "how much more",
        "cost"
      ],
      "explanationAi": "Câu hỏi chi phí phát sinh: 'How much more is that going to cost?' (Khoản nâng cấp này tốn thêm bao nhiêu?).",
      "tokenCount": 14,
      "wordTimings": [{"word":"Well,","start":60.22,"end":60.32},{"word":"that","start":60.32,"end":60.48},{"word":"sounds","start":60.48,"end":60.72},{"word":"nice.","start":60.72,"end":61.2},{"word":"Uh,","start":61.2,"end":61.52},{"word":"but","start":61.52,"end":61.76},{"word":"how","start":61.76,"end":61.92},{"word":"much","start":61.92,"end":62},{"word":"more","start":62,"end":62.16},{"word":"is","start":62.16,"end":62.24},{"word":"that","start":62.24,"end":62.4},{"word":"going","start":62.4,"end":62.56},{"word":"to","start":62.56,"end":62.72},{"word":"cost?","start":62.72,"end":62.98}]
    },
    {
      "orderIndex": 11,
      "startTime": 63.1,
      "endTime": 65.3,
      "text": "That would of course be at no extra charge to you.",
      "translationVi": "Khoản nâng cấp đó đương nhiên hoàn toàn miễn phí cho ông.",
      "ipaUs": "/ðæt wʊd ʌv kɔːrs biː æt noʊ ˈekstrə tʃɑːrdʒ tuː juː/",
      "properNouns": [],
      "keywords": [
        "of course",
        "no extra charge"
      ],
      "explanationAi": "Cụm 'at no extra charge' là thành ngữ chuẩn trong dịch vụ khách sạn nghĩa là không tính thêm bất kỳ khoản phí phát sinh nào.",
      "tokenCount": 11,
      "wordTimings": [{"word":"That","start":63.1,"end":63.28},{"word":"would","start":63.28,"end":63.44},{"word":"of","start":63.44,"end":63.52},{"word":"course","start":63.52,"end":63.68},{"word":"be","start":63.68,"end":63.76},{"word":"at","start":63.76,"end":64},{"word":"no","start":64,"end":64.16},{"word":"extra","start":64.16,"end":64.48},{"word":"charge","start":64.48,"end":64.72},{"word":"to","start":64.72,"end":64.88},{"word":"you.","start":64.88,"end":65.3}]
    },
    {
      "orderIndex": 12,
      "startTime": 65.42,
      "endTime": 66.5,
      "text": "Oh, well, thank you.",
      "translationVi": "Ồ, vậy thì cảm ơn bạn rất nhiều.",
      "ipaUs": "/oʊ wel θæŋk juː/",
      "properNouns": [],
      "keywords": [
        "thank you"
      ],
      "explanationAi": "Lời cảm ơn ngắn gọn, chân thành thể hiện sự hài lòng trước sự hào phóng và tinh thần phục vụ của khách sạn.",
      "tokenCount": 4,
      "wordTimings": [{"word":"Oh,","start":65.42,"end":65.68},{"word":"well,","start":65.68,"end":66},{"word":"thank","start":66,"end":66.16},{"word":"you.","start":66.16,"end":66.5}]
    },
    {
      "orderIndex": 13,
      "startTime": 66.62,
      "endTime": 67.78,
      "text": "My pleasure.",
      "translationVi": "Rất hân hạnh được phục vụ ông.",
      "ipaUs": "/maɪ ˈpleʒər/",
      "properNouns": [],
      "keywords": [
        "my pleasure"
      ],
      "explanationAi": "'My pleasure' là cách đáp lại lời cảm ơn trang trọng và chuyên nghiệp hơn 'You're welcome' trong ngành dịch vụ cao cấp.",
      "tokenCount": 2,
      "wordTimings": [{"word":"My","start":66.62,"end":66.8},{"word":"pleasure.","start":66.8,"end":67.78}]
    },
    {
      "orderIndex": 14,
      "startTime": 67.9,
      "endTime": 69.94,
      "text": "Uh, what about the wireless internet?",
      "translationVi": "Ờ, còn về mạng internet không dây thì sao ạ?",
      "ipaUs": "/ʌ wʌt əˈbaʊt ðə ˈwaɪərləs ˈɪntərnet/",
      "properNouns": [],
      "keywords": [
        "what about",
        "wireless internet"
      ],
      "explanationAi": "'Wireless internet' (Wi-Fi): mẫu câu hỏi thêm thông tin 'What about [noun]?'.",
      "tokenCount": 6,
      "wordTimings": [{"word":"Uh,","start":67.9,"end":68.16},{"word":"what","start":68.16,"end":68.32},{"word":"about","start":68.32,"end":68.48},{"word":"the","start":68.48,"end":68.72},{"word":"wireless","start":68.72,"end":69.12},{"word":"internet?","start":69.12,"end":69.94}]
    },
    {
      "orderIndex": 15,
      "startTime": 70.06,
      "endTime": 79.38,
      "text": "Oh, it's really easy. This is your access code and instructions on how to use it. If you have any problems, feel free to call the front desk.",
      "translationVi": "Ồ, rất đơn giản thôi ạ. Đây là mã truy cập và hướng dẫn cách sử dụng. Nếu ông gặp bất kỳ vấn đề gì, cứ thoải mái gọi cho quầy lễ tân nhé.",
      "ipaUs": "/oʊ ɪts ˈriːəli ˈiːzi ðɪs ɪz jʊər ˈækses koʊd ænd ɪnˈstrʌkʃnz ɑːn haʊ tuː juːz ɪt ɪf juː hæv ˈeni ˈprɑːbləmz fiːl friː tuː kɔːl ðə frʌnt desk/",
      "properNouns": [],
      "keywords": [
        "access code",
        "instructions",
        "feel free",
        "front desk"
      ],
      "explanationAi": "'Feel free to [verb]' là cụm từ hiếu khách kinh điển mời người khác cứ tự nhiên làm điều gì đó mà không cần ngần ngại.",
      "tokenCount": 28,
      "wordTimings": [{"word":"Oh,","start":70.06,"end":70.24},{"word":"it's","start":70.24,"end":70.48},{"word":"really","start":70.48,"end":70.72},{"word":"easy.","start":70.72,"end":71.92},{"word":"This","start":71.92,"end":72.16},{"word":"is","start":72.16,"end":72.4},{"word":"your","start":72.4,"end":72.8},{"word":"access","start":72.8,"end":73.2},{"word":"code","start":73.2,"end":73.6},{"word":"and","start":73.6,"end":73.92},{"word":"instructions","start":73.92,"end":74.48},{"word":"on","start":74.48,"end":74.72},{"word":"how","start":74.72,"end":74.96},{"word":"to","start":74.96,"end":75.12},{"word":"use","start":75.12,"end":75.28},{"word":"it.","start":75.28,"end":75.68},{"word":"If","start":75.68,"end":75.84},{"word":"you","start":75.84,"end":76},{"word":"have","start":76,"end":76.16},{"word":"any","start":76.16,"end":76.48},{"word":"problems,","start":76.48,"end":77.12},{"word":"feel","start":77.12,"end":77.36},{"word":"free","start":77.36,"end":77.52},{"word":"to","start":77.52,"end":77.68},{"word":"call","start":77.68,"end":77.84},{"word":"the","start":77.84,"end":78},{"word":"front","start":78,"end":78.24},{"word":"desk.","start":78.24,"end":79.38}]
    },
    {
      "orderIndex": 16,
      "startTime": 79.5,
      "endTime": 84.1,
      "text": "And this is a list of all the hotel amenities like the gym and the indoor pool.",
      "translationVi": "Và đây là danh sách toàn bộ các tiện ích của khách sạn như phòng tập thể hình và hồ bơi trong nhà.",
      "ipaUs": "/ænd ðɪs ɪz ə lɪst ʌv ɔːl ðə hoʊˈtel əˈmenətiz laɪk ðə dʒɪm ænd ði ˈɪndɔːr puːl/",
      "properNouns": [],
      "keywords": [
        "hotel amenities",
        "gym",
        "indoor pool"
      ],
      "explanationAi": "'Amenities' là các trang thiết bị tiện nghi, dịch vụ gia tăng mà khách sạn cung cấp phục vụ sự thoải mái của khách.",
      "tokenCount": 17,
      "wordTimings": [{"word":"And","start":79.5,"end":79.68},{"word":"this","start":79.68,"end":80.16},{"word":"is","start":80.16,"end":80.4},{"word":"a","start":80.4,"end":80.64},{"word":"list","start":80.64,"end":80.8},{"word":"of","start":80.8,"end":80.96},{"word":"all","start":80.96,"end":81.04},{"word":"the","start":81.04,"end":81.28},{"word":"hotel","start":81.28,"end":81.6},{"word":"amenities","start":81.6,"end":82.4},{"word":"like","start":82.4,"end":82.56},{"word":"the","start":82.56,"end":82.72},{"word":"gym","start":82.72,"end":82.96},{"word":"and","start":82.96,"end":83.12},{"word":"the","start":83.12,"end":83.28},{"word":"indoor","start":83.28,"end":83.6},{"word":"pool.","start":83.6,"end":84.1}]
    },
    {
      "orderIndex": 17,
      "startTime": 84.22,
      "endTime": 85.3,
      "text": "Oh, thank you very much.",
      "translationVi": "Ồ, cảm ơn cô rất nhiều.",
      "ipaUs": "/oʊ θæŋk juː ˈveri mʌtʃ/",
      "properNouns": [],
      "keywords": [
        "thank you very much"
      ],
      "explanationAi": "Lời cảm ơn lịch thiệp khi nhận tài liệu thông tin tiện ích từ nhân viên.",
      "tokenCount": 5,
      "wordTimings": [{"word":"Oh,","start":84.22,"end":84.48},{"word":"thank","start":84.48,"end":84.64},{"word":"you","start":84.64,"end":84.8},{"word":"very","start":84.8,"end":85.04},{"word":"much.","start":85.04,"end":85.3}]
    },
    {
      "orderIndex": 18,
      "startTime": 85.42,
      "endTime": 90.42,
      "text": "You're welcome. Has the valet already taken your car or will you be needing a parking pass?",
      "translationVi": "Không có gì ạ. Nhân viên đỗ xe đã mang xe của ông đi cất chưa, hay ông sẽ cần thẻ đỗ xe ạ?",
      "ipaUs": "/jʊr ˈwelkəm hæz ðə væˈleɪ ɔːlˈredi ˈteɪkən jʊər kɑːr ɔːr wɪl juː biː ˈniːdɪŋ ə ˈpɑːrkɪŋ pæs/",
      "properNouns": [],
      "keywords": [
        "valet",
        "taken your car",
        "parking pass"
      ],
      "explanationAi": "'Valet' (thường phát âm là /væˈleɪ/ hoặc /ˈvæleɪ/) là dịch vụ nhân viên khách sạn nhận và đỗ xe hộ khách hàng.",
      "tokenCount": 17,
      "wordTimings": [{"word":"You're","start":85.42,"end":85.68},{"word":"welcome.","start":85.68,"end":86.4},{"word":"Has","start":86.4,"end":86.64},{"word":"the","start":86.64,"end":86.8},{"word":"valet","start":86.8,"end":87.2},{"word":"already","start":87.2,"end":87.52},{"word":"taken","start":87.52,"end":87.84},{"word":"your","start":87.84,"end":88.08},{"word":"car","start":88.08,"end":88.4},{"word":"or","start":88.4,"end":88.64},{"word":"will","start":88.64,"end":88.8},{"word":"you","start":88.8,"end":88.88},{"word":"be","start":88.88,"end":89.04},{"word":"needing","start":89.04,"end":89.28},{"word":"a","start":89.28,"end":89.52},{"word":"parking","start":89.52,"end":89.92},{"word":"pass?","start":89.92,"end":90.42}]
    },
    {
      "orderIndex": 19,
      "startTime": 90.54,
      "endTime": 92.9,
      "text": "Oh, I don't have a car. I took a taxi direct from the airport.",
      "translationVi": "Ồ, tôi không có xe ô tô. Tôi bắt taxi đi thẳng từ sân bay tới đây.",
      "ipaUs": "/oʊ aɪ doʊnt hæv ə kɑːr aɪ tʊk ə ˈtæksi dɪˈrekt frʌm ði ˈerpɔːrt/",
      "properNouns": [],
      "keywords": [
        "no car",
        "taxi direct",
        "airport"
      ],
      "explanationAi": "'Direct' ở đây được dùng như trạng từ mang nghĩa trực tiếp, thẳng một mạch từ sân bay tới khách sạn.",
      "tokenCount": 14,
      "wordTimings": [{"word":"Oh,","start":90.54,"end":90.72},{"word":"I","start":90.72,"end":90.88},{"word":"don't","start":90.88,"end":91.04},{"word":"have","start":91.04,"end":91.12},{"word":"a","start":91.12,"end":91.28},{"word":"car.","start":91.28,"end":91.36},{"word":"I","start":91.36,"end":91.52},{"word":"took","start":91.52,"end":91.68},{"word":"a","start":91.68,"end":91.84},{"word":"taxi","start":91.84,"end":92.08},{"word":"direct","start":92.08,"end":92.24},{"word":"from","start":92.24,"end":92.4},{"word":"the","start":92.4,"end":92.56},{"word":"airport.","start":92.56,"end":92.9}]
    },
    {
      "orderIndex": 20,
      "startTime": 93.02,
      "endTime": 97.94,
      "text": "Oh, all right. Could I have some form of ID, please? And could you just fill out this registration form?",
      "translationVi": "Ồ, vậy thì tốt rồi. Cho tôi xin giấy tờ tùy thân của ông được không ạ? Và ông vui lòng điền vào phiếu đăng ký này giúp tôi nhé?",
      "ipaUs": "/oʊ ɔːl raɪt kʊd aɪ hæv sʌm fɔːrm ʌv ˌaɪˈdiː pliːz ænd kʊd juː dʒʌst fɪl aʊt ðɪs ˌredʒɪˈstreɪʃn fɔːrm/",
      "properNouns": [],
      "keywords": [
        "form of ID",
        "fill out",
        "registration form"
      ],
      "explanationAi": "'Form of ID' là giấy tờ tùy thân (hộ chiếu, bằng lái xe, CCCD); 'fill out' là điền thông tin vào mẫu đơn.",
      "tokenCount": 20,
      "wordTimings": [{"word":"Oh,","start":93.02,"end":93.2},{"word":"all","start":93.2,"end":93.44},{"word":"right.","start":93.44,"end":93.68},{"word":"Could","start":93.68,"end":93.92},{"word":"I","start":93.92,"end":94.08},{"word":"have","start":94.08,"end":94.24},{"word":"some","start":94.24,"end":94.4},{"word":"form","start":94.4,"end":94.64},{"word":"of","start":94.64,"end":94.72},{"word":"ID,","start":94.72,"end":95.12},{"word":"please?","start":95.12,"end":95.44},{"word":"And","start":95.44,"end":95.68},{"word":"could","start":95.68,"end":95.84},{"word":"you","start":95.84,"end":96.08},{"word":"just","start":96.08,"end":96.24},{"word":"fill","start":96.24,"end":96.48},{"word":"out","start":96.48,"end":96.64},{"word":"this","start":96.64,"end":96.88},{"word":"registration","start":96.88,"end":97.44},{"word":"form?","start":97.44,"end":97.94}]
    },
    {
      "orderIndex": 21,
      "startTime": 98.06,
      "endTime": 101.22,
      "text": "Sure. Uh, here's my driver's license.",
      "translationVi": "Chắc chắn rồi. Ờ, đây là bằng lái xe của tôi.",
      "ipaUs": "/ʃʊr ʌ hɪrz maɪ ˈdraɪvərz ˈlaɪsns/",
      "properNouns": [],
      "keywords": [
        "driver's license",
        "here is"
      ],
      "explanationAi": "'Driver's license' là giấy phép lái xe, loại giấy tờ tùy thân phổ biến nhất được chấp nhận tại các khách sạn ở Mỹ.",
      "tokenCount": 6,
      "wordTimings": [{"word":"Sure.","start":98.06,"end":98.48},{"word":"Uh,","start":98.48,"end":99.92},{"word":"here's","start":99.92,"end":100.32},{"word":"my","start":100.32,"end":100.48},{"word":"driver's","start":100.48,"end":100.8},{"word":"license.","start":100.8,"end":101.22}]
    },
    {
      "orderIndex": 22,
      "startTime": 101.34,
      "endTime": 103.22,
      "text": "Thank you. Oh, you're from San Francisco?",
      "translationVi": "Cảm ơn ông. Ồ, ông đến từ San Francisco ư?",
      "ipaUs": "/θæŋk juː oʊ jʊr frʌm sæn frænˈsɪskoʊ/",
      "properNouns": [
        "San Francisco"
      ],
      "keywords": [
        "San Francisco",
        "from"
      ],
      "explanationAi": "Nhân viên lễ tân mở đầu cuộc trò chuyện xã giao thân mật (small talk) khi nhìn thấy địa chỉ trên bằng lái xe.",
      "tokenCount": 7,
      "wordTimings": [{"word":"Thank","start":101.34,"end":101.55},{"word":"you.","start":101.55,"end":101.76},{"word":"Oh,","start":101.76,"end":102},{"word":"you're","start":102,"end":102.24},{"word":"from","start":102.24,"end":102.4},{"word":"San","start":102.4,"end":102.56},{"word":"Francisco?","start":102.56,"end":103.22}]
    },
    {
      "orderIndex": 23,
      "startTime": 103.34,
      "endTime": 105.3,
      "text": "Yes, I am all the way from the West Coast.",
      "translationVi": "Vâng, đúng vậy, tôi bay một mạch từ tận Bờ Tây sang đây.",
      "ipaUs": "/jes aɪ æm ɔːl ðə weɪ frʌm ðə west koʊst/",
      "properNouns": [
        "West Coast"
      ],
      "keywords": [
        "all the way",
        "West Coast"
      ],
      "explanationAi": "'All the way from...' nhấn mạnh khoảng cách địa lý xa xôi; 'West Coast' chỉ khu vực bờ Tây nước Mỹ (California, Oregon, Washington).",
      "tokenCount": 10,
      "wordTimings": [{"word":"Yes,","start":103.34,"end":103.44},{"word":"I","start":103.44,"end":103.68},{"word":"am","start":103.68,"end":103.84},{"word":"all","start":103.84,"end":104},{"word":"the","start":104,"end":104.08},{"word":"way","start":104.08,"end":104.24},{"word":"from","start":104.24,"end":104.4},{"word":"the","start":104.4,"end":104.56},{"word":"West","start":104.56,"end":104.8},{"word":"Coast.","start":104.8,"end":105.3}]
    },
    {
      "orderIndex": 24,
      "startTime": 105.42,
      "endTime": 106.98,
      "text": "I hope you had a good trip.",
      "translationVi": "Tôi hy vọng ông đã có một chuyến đi thuận lợi.",
      "ipaUs": "/aɪ hoʊp juː hæd ə ɡʊd trɪp/",
      "properNouns": [],
      "keywords": [
        "hope",
        "good trip"
      ],
      "explanationAi": "Câu chúc xã giao ấm áp thường dùng trong ngành khách sạn để hỏi thăm hành trình của khách vừa hạ cánh.",
      "tokenCount": 7,
      "wordTimings": [{"word":"I","start":105.42,"end":105.52},{"word":"hope","start":105.52,"end":105.6},{"word":"you","start":105.6,"end":105.76},{"word":"had","start":105.76,"end":105.92},{"word":"a","start":105.92,"end":106.08},{"word":"good","start":106.08,"end":106.16},{"word":"trip.","start":106.16,"end":106.98}]
    },
    {
      "orderIndex": 25,
      "startTime": 107.1,
      "endTime": 111.46,
      "text": "Yes, I did. Thank you. The flight was long, but it was smooth and I slept almost the whole way.",
      "translationVi": "Vâng, tôi đã có chuyến đi rất tốt. Cảm ơn cô. Chuyến bay khá dài, nhưng rất êm ái và tôi đã ngủ gần như suốt chặng đường.",
      "ipaUs": "/jes aɪ dɪd θæŋk juː ðə flaɪt wʌz lɔːŋ bʌt ɪt wʌz smuːð ænd aɪ slept ˈɔːlmoʊst ðə hoʊl weɪ/",
      "properNouns": [],
      "keywords": [
        "flight was long",
        "smooth",
        "slept almost the whole way"
      ],
      "explanationAi": "'Smooth' khi miêu tả chuyến bay có nghĩa là êm ả, không bị xóc hay nhiễu động không khí (turbulence).",
      "tokenCount": 20,
      "wordTimings": [{"word":"Yes,","start":107.1,"end":107.28},{"word":"I","start":107.28,"end":107.52},{"word":"did.","start":107.52,"end":107.76},{"word":"Thank","start":107.76,"end":107.92},{"word":"you.","start":107.92,"end":108.16},{"word":"The","start":108.16,"end":108.48},{"word":"flight","start":108.48,"end":108.72},{"word":"was","start":108.72,"end":108.96},{"word":"long,","start":108.96,"end":109.28},{"word":"but","start":109.28,"end":109.52},{"word":"it","start":109.52,"end":109.76},{"word":"was","start":109.76,"end":109.84},{"word":"smooth","start":109.84,"end":110.08},{"word":"and","start":110.08,"end":110.24},{"word":"I","start":110.24,"end":110.4},{"word":"slept","start":110.4,"end":110.72},{"word":"almost","start":110.72,"end":110.88},{"word":"the","start":110.88,"end":111.12},{"word":"whole","start":111.12,"end":111.2},{"word":"way.","start":111.2,"end":111.46}]
    },
    {
      "orderIndex": 26,
      "startTime": 111.58,
      "endTime": 113.94,
      "text": "Oh, and is this your first time in the Big Apple?",
      "translationVi": "Ồ, và đây là lần đầu tiên ông đặt chân đến Big Apple phải không ạ?",
      "ipaUs": "/oʊ ænd ɪz ðɪs jʊər fɜːrst taɪm ɪn ðə bɪɡ ˈæpl/",
      "properNouns": [
        "Big Apple"
      ],
      "keywords": [
        "first time",
        "Big Apple"
      ],
      "explanationAi": "'The Big Apple' là biệt danh nổi tiếng toàn cầu của thành phố New York (New York City).",
      "tokenCount": 11,
      "wordTimings": [{"word":"Oh,","start":111.58,"end":111.76},{"word":"and","start":111.76,"end":111.84},{"word":"is","start":111.84,"end":112},{"word":"this","start":112,"end":112.16},{"word":"your","start":112.16,"end":112.32},{"word":"first","start":112.32,"end":112.48},{"word":"time","start":112.48,"end":112.56},{"word":"in","start":112.56,"end":112.72},{"word":"the","start":112.72,"end":112.88},{"word":"Big","start":112.88,"end":113.12},{"word":"Apple?","start":113.12,"end":113.94}]
    },
    {
      "orderIndex": 27,
      "startTime": 114.06,
      "endTime": 119.38,
      "text": "Yes, it is. I have a business conference to attend, but I'm looking forward to getting some sightseeing done as well.",
      "translationVi": "Vâng, đúng vậy. Tôi tới đây tham dự một hội nghị kinh doanh, nhưng tôi cũng rất mong muốn được đi tham quan thành phố nữa.",
      "ipaUs": "/jes ɪt ɪz aɪ hæv ə ˈbɪznəs ˈkɑːnfərəns tuː əˈtend bʌt aɪm ˈlʊkɪŋ ˈfɔːrwərd tuː ˈɡetɪŋ sʌm ˈsaɪtsiːɪŋ dʌn æz wel/",
      "properNouns": [],
      "keywords": [
        "business conference",
        "looking forward to",
        "sightseeing"
      ],
      "explanationAi": "'Look forward to [V-ing]' là cấu trúc háo hức mong đợi; 'sightseeing' là hoạt động đi tham quan các danh lam thắng cảnh.",
      "tokenCount": 21,
      "wordTimings": [{"word":"Yes,","start":114.06,"end":114.32},{"word":"it","start":114.32,"end":114.56},{"word":"is.","start":114.56,"end":115.12},{"word":"I","start":115.12,"end":115.36},{"word":"have","start":115.36,"end":115.44},{"word":"a","start":115.44,"end":115.6},{"word":"business","start":115.6,"end":115.92},{"word":"conference","start":115.92,"end":116.24},{"word":"to","start":116.24,"end":116.48},{"word":"attend,","start":116.48,"end":117.04},{"word":"but","start":117.04,"end":117.2},{"word":"I'm","start":117.2,"end":117.36},{"word":"looking","start":117.36,"end":117.52},{"word":"forward","start":117.52,"end":117.68},{"word":"to","start":117.68,"end":117.84},{"word":"getting","start":117.84,"end":118},{"word":"some","start":118,"end":118.16},{"word":"sightseeing","start":118.16,"end":118.64},{"word":"done","start":118.64,"end":118.88},{"word":"as","start":118.88,"end":119.04},{"word":"well.","start":119.04,"end":119.38}]
    },
    {
      "orderIndex": 28,
      "startTime": 119.5,
      "endTime": 123.14,
      "text": "Well, I'd be more than happy to give you some sightseeing tips if you need any.",
      "translationVi": "À, tôi sẽ rất vui lòng chia sẻ cho ông một vài gợi ý tham quan nếu ông cần nhé.",
      "ipaUs": "/wel aɪd biː mɔːr ðæn ˈhæpi tuː ɡɪv juː sʌm ˈsaɪtsiːɪŋ tɪps ɪf juː niːd ˈeni/",
      "properNouns": [],
      "keywords": [
        "more than happy",
        "sightseeing tips"
      ],
      "explanationAi": "'More than happy' diễn tả sự sẵn lòng và nhiệt tình cao độ khi muốn hỗ trợ người khác.",
      "tokenCount": 16,
      "wordTimings": [{"word":"Well,","start":119.5,"end":119.68},{"word":"I'd","start":119.68,"end":119.92},{"word":"be","start":119.92,"end":120.08},{"word":"more","start":120.08,"end":120.24},{"word":"than","start":120.24,"end":120.4},{"word":"happy","start":120.4,"end":120.56},{"word":"to","start":120.56,"end":120.72},{"word":"give","start":120.72,"end":120.88},{"word":"you","start":120.88,"end":121.04},{"word":"some","start":121.04,"end":121.2},{"word":"sightseeing","start":121.2,"end":121.68},{"word":"tips","start":121.68,"end":121.92},{"word":"if","start":121.92,"end":122.08},{"word":"you","start":122.08,"end":122.16},{"word":"need","start":122.16,"end":122.32},{"word":"any.","start":122.32,"end":123.14}]
    },
    {
      "orderIndex": 29,
      "startTime": 123.26,
      "endTime": 124.1,
      "text": "Thank you.",
      "translationVi": "Cảm ơn cô.",
      "ipaUs": "/θæŋk juː/",
      "properNouns": [],
      "keywords": [
        "thank you"
      ],
      "explanationAi": "Lời cảm ơn ngắn gọn, lịch thiệp trước sự chu đáo của nhân viên khách sạn.",
      "tokenCount": 2,
      "wordTimings": [{"word":"Thank","start":123.26,"end":123.44},{"word":"you.","start":123.44,"end":124.1}]
    },
    {
      "orderIndex": 30,
      "startTime": 124.22,
      "endTime": 130.08,
      "text": "All right, I've got you all checked into your room. This is your room key. You're in room 653.",
      "translationVi": "Được rồi, tôi đã hoàn tất thủ tục nhận phòng cho ông. Đây là chìa khóa phòng của ông. Ông ở phòng 653 nhé.",
      "ipaUs": "/ɔːl raɪt aɪv ɡɑːt juː ɔːl tʃekt ˈɪntuː jʊər ruːm ðɪs ɪz jʊər ruːm kiː jʊr ɪn ruːm sɪks faɪv θriː/",
      "properNouns": [],
      "keywords": [
        "checked into",
        "room key",
        "room 653"
      ],
      "explanationAi": "'Checked into your room' là hoàn thành thủ tục check-in; số phòng thường được đọc từng chữ số riêng biệt: 'room six five three'.",
      "tokenCount": 19,
      "wordTimings": [{"word":"All","start":124.22,"end":124.35},{"word":"right,","start":124.35,"end":124.48},{"word":"I've","start":124.48,"end":124.72},{"word":"got","start":124.72,"end":124.88},{"word":"you","start":124.88,"end":125.04},{"word":"all","start":125.04,"end":125.2},{"word":"checked","start":125.2,"end":125.44},{"word":"into","start":125.44,"end":125.68},{"word":"your","start":125.68,"end":125.84},{"word":"room.","start":125.84,"end":126.64},{"word":"This","start":126.64,"end":126.88},{"word":"is","start":126.88,"end":127.12},{"word":"your","start":127.12,"end":127.36},{"word":"room","start":127.36,"end":127.6},{"word":"key.","start":127.6,"end":128.08},{"word":"You're","start":128.08,"end":128.24},{"word":"in","start":128.24,"end":128.48},{"word":"room","start":128.48,"end":129.04},{"word":"653.","start":129.04,"end":130.08}]
    },
    {
      "orderIndex": 31,
      "startTime": 130.7,
      "endTime": 136.66,
      "text": "Just take the elevator on the right up to the sixth floor. When you get off the elevator, turn right.",
      "translationVi": "Ông chỉ cần đi thang máy phía bên phải lên tầng 6. Khi bước ra khỏi thang máy, ông rẽ phải.",
      "ipaUs": "/dʒʌst teɪk ði ˈelɪveɪtər ɑːn ðə raɪt ʌp tuː ðə sɪksθ flɔːr wen juː ɡet ɔːf ði ˈelɪveɪtər tɜːrn raɪt/",
      "properNouns": [],
      "keywords": [
        "take the elevator",
        "sixth floor",
        "get off",
        "turn right"
      ],
      "explanationAi": "Cụm chỉ dẫn đường đi rõ ràng: 'take the elevator up to [floor]', 'get off the elevator' (bước ra khỏi thang máy), 'turn right' (rẽ phải).",
      "tokenCount": 20,
      "wordTimings": [{"word":"Just","start":130.7,"end":131.04},{"word":"take","start":131.04,"end":131.28},{"word":"the","start":131.28,"end":131.44},{"word":"elevator","start":131.44,"end":132},{"word":"on","start":132,"end":132.32},{"word":"the","start":132.32,"end":132.48},{"word":"right","start":132.48,"end":132.88},{"word":"up","start":132.88,"end":133.04},{"word":"to","start":133.04,"end":133.2},{"word":"the","start":133.2,"end":133.36},{"word":"sixth","start":133.36,"end":133.68},{"word":"floor.","start":133.68,"end":134.64},{"word":"When","start":134.64,"end":134.8},{"word":"you","start":134.8,"end":134.96},{"word":"get","start":134.96,"end":135.12},{"word":"off","start":135.12,"end":135.28},{"word":"the","start":135.28,"end":135.44},{"word":"elevator,","start":135.44,"end":135.92},{"word":"turn","start":135.92,"end":136.24},{"word":"right.","start":136.24,"end":136.66}]
    },
    {
      "orderIndex": 32,
      "startTime": 136.78,
      "endTime": 140.5,
      "text": "Your room is at the end of the corridor on the left hand side.",
      "translationVi": "Phòng của ông nằm ở cuối hành lang phía bên tay trái.",
      "ipaUs": "/jʊər ruːm ɪz æt ði end ʌv ðə ˈkɔːrɪdɔːr ɑːn ðə left hænd saɪd/",
      "properNouns": [],
      "keywords": [
        "end of the corridor",
        "left hand side"
      ],
      "explanationAi": "'At the end of the corridor' (ở cuối hành lang), 'on the left-hand side' (nằm ở phía bên tay trái).",
      "tokenCount": 14,
      "wordTimings": [{"word":"Your","start":136.78,"end":137.12},{"word":"room","start":137.12,"end":137.44},{"word":"is","start":137.44,"end":137.68},{"word":"at","start":137.68,"end":138},{"word":"the","start":138,"end":138.24},{"word":"end","start":138.24,"end":138.4},{"word":"of","start":138.4,"end":138.48},{"word":"the","start":138.48,"end":138.64},{"word":"corridor","start":138.64,"end":139.04},{"word":"on","start":139.04,"end":139.28},{"word":"the","start":139.28,"end":139.44},{"word":"left","start":139.44,"end":139.76},{"word":"hand","start":139.76,"end":140},{"word":"side.","start":140,"end":140.5}]
    },
    {
      "orderIndex": 33,
      "startTime": 140.62,
      "endTime": 143.62,
      "text": "Just leave your suitcase here and the bell boy will bring it up.",
      "translationVi": "Ông cứ để vali hành lý ở đây, nhân viên phục vụ hành lý sẽ mang lên phòng cho ông ngay.",
      "ipaUs": "/dʒʌst liːv jʊər ˈsuːtkeɪs hɪr ænd ðə bel bɔɪ wɪl brɪŋ ɪt ʌp/",
      "properNouns": [],
      "keywords": [
        "suitcase",
        "bell boy",
        "bring it up"
      ],
      "explanationAi": "'Bell boy' (hoặc bellhop) là nhân viên phụ trách đón tiếp và mang hành lý của khách lên phòng trong khách sạn.",
      "tokenCount": 13,
      "wordTimings": [{"word":"Just","start":140.62,"end":140.8},{"word":"leave","start":140.8,"end":140.96},{"word":"your","start":140.96,"end":141.2},{"word":"suitcase","start":141.2,"end":141.6},{"word":"here","start":141.6,"end":141.76},{"word":"and","start":141.76,"end":141.92},{"word":"the","start":141.92,"end":142.08},{"word":"bell","start":142.08,"end":142.24},{"word":"boy","start":142.24,"end":142.48},{"word":"will","start":142.48,"end":142.64},{"word":"bring","start":142.64,"end":142.72},{"word":"it","start":142.72,"end":142.88},{"word":"up.","start":142.88,"end":143.62}]
    },
    {
      "orderIndex": 34,
      "startTime": 143.74,
      "endTime": 145.3,
      "text": "Great. Well, thank you very much.",
      "translationVi": "Tuyệt quá. Chà, cảm ơn cô rất nhiều.",
      "ipaUs": "/ɡreɪt wel θæŋk juː ˈveri mʌtʃ/",
      "properNouns": [],
      "keywords": [
        "great",
        "thank you very much"
      ],
      "explanationAi": "Lời cảm kích trước dịch vụ chu đáo và tiện lợi được khách sạn hỗ trợ.",
      "tokenCount": 6,
      "wordTimings": [{"word":"Great.","start":143.74,"end":144.08},{"word":"Well,","start":144.08,"end":144.4},{"word":"thank","start":144.4,"end":144.56},{"word":"you","start":144.56,"end":144.72},{"word":"very","start":144.72,"end":144.96},{"word":"much.","start":144.96,"end":145.3}]
    },
    {
      "orderIndex": 35,
      "startTime": 145.42,
      "endTime": 148.58,
      "text": "If you need anything, please feel free to dial the front desk. Enjoy your stay.",
      "translationVi": "Nếu ông cần bất cứ thứ gì, xin cứ thoải mái quay số gọi quầy lễ tân nhé. Chúc ông có một kỳ lưu trú tuyệt vời.",
      "ipaUs": "/ɪf juː niːd ˈeniθɪŋ pliːz fiːl friː tuː ˈdaɪəl ðə frʌnt desk ɪnˈdʒɔɪ jʊər steɪ/",
      "properNouns": [],
      "keywords": [
        "dial the front desk",
        "enjoy your stay"
      ],
      "explanationAi": "'Dial the front desk' (nhấn phím máy nhánh gọi quầy lễ tân); 'Enjoy your stay' là lời chúc lưu trú kinh điển.",
      "tokenCount": 15,
      "wordTimings": [{"word":"If","start":145.42,"end":145.52},{"word":"you","start":145.52,"end":145.68},{"word":"need","start":145.68,"end":145.84},{"word":"anything,","start":145.84,"end":146.24},{"word":"please","start":146.24,"end":146.4},{"word":"feel","start":146.4,"end":146.56},{"word":"free","start":146.56,"end":146.72},{"word":"to","start":146.72,"end":146.88},{"word":"dial","start":146.88,"end":147.12},{"word":"the","start":147.12,"end":147.28},{"word":"front","start":147.28,"end":147.44},{"word":"desk.","start":147.44,"end":147.84},{"word":"Enjoy","start":147.84,"end":148.16},{"word":"your","start":148.16,"end":148.32},{"word":"stay.","start":148.32,"end":148.58}]
    },
    {
      "orderIndex": 36,
      "startTime": 148.7,
      "endTime": 149.3,
      "text": "Thank you.",
      "translationVi": "Cảm ơn cô.",
      "ipaUs": "/θæŋk juː/",
      "properNouns": [],
      "keywords": [
        "thank you"
      ],
      "explanationAi": "Lời cảm ơn chào tạm biệt quầy lễ tân.",
      "tokenCount": 2,
      "wordTimings": [{"word":"Thank","start":148.7,"end":148.8},{"word":"you.","start":148.8,"end":149.3}]
    },
    {
      "orderIndex": 37,
      "startTime": 149.4,
      "endTime": 150.4,
      "text": "You're welcome.",
      "translationVi": "Không có gì ạ.",
      "ipaUs": "/jʊr ˈwelkəm/",
      "properNouns": [],
      "keywords": [
        "you're welcome"
      ],
      "explanationAi": "Lời chào đáp lễ thân thiện kết thúc thủ tục nhận phòng thành công.",
      "tokenCount": 2,
      "wordTimings": [{"word":"You're","start":149.4,"end":149.9},{"word":"welcome.","start":149.9,"end":150.4}]
    }
  ],
};
