import { MockVideoLesson, VideoQuizData } from "../types";

/**
 * Bilingual Contextual Reading Comprehension Quiz for English for Dining: Ordering Food at a Restaurant
 */
export const QUIZ_RESTAURANT_ORDERING: VideoQuizData = {
  lessonId: "vid_travel_restaurant_ordering",
  lessonTitle: "English for Dining: Ordering Food at a Restaurant",
  totalQuestions: 8,
  xpReward: 40,
  questions: [
    {
        "id": "q_restaurant_ordering_1",
        "question": "How many people does the father request a dining table for when entering the restaurant?",
        "questionEn": "How many people does the father request a dining table for when entering the restaurant?",
        "questionVi": "Người cha yêu cầu một bàn ăn cho bao nhiêu người khi bước vào nhà hàng?",
        "options": [
            "A table for four guests",
            "A table for only one person",
            "A private VIP banquet room for twenty people",
            "A high table for two at the outdoor bar"
        ],
        "optionsEn": [
            "A table for four guests",
            "A table for only one person",
            "A private VIP banquet room for twenty people",
            "A high table for two at the outdoor bar"
        ],
        "optionsVi": [
            "Một bàn dành cho bốn khách",
            "Một bàn chỉ dành cho một người",
            "Một phòng tiệc VIP riêng cho hai mươi người",
            "Một bàn cao cho hai người tại quầy bar ngoài trời"
        ],
        "correctAnswer": 0,
        "explanation": "In Segment 2, the father requests: \"Hello! I would like a table for four, please.\"",
        "explanationEn": "In Segment 2, the father requests: \"Hello! I would like a table for four, please.\"",
        "explanationVi": "Trong câu 2, người cha yêu cầu: \"Hello! I would like a table for four, please.\" (Xin chào! Cho chúng tôi một bàn bốn người nhé).",
        "referenceSegmentIndex": 2,
        "targetedConcept": "Yêu cầu xếp bàn ăn (Table Seating Request)",
        "targetedConceptEn": "Table Seating Request",
        "targetedConceptVi": "Yêu cầu xếp bàn ăn"
    },
    {
        "id": "q_restaurant_ordering_2",
        "question": "What does the father politely request right after the family is shown to their table?",
        "questionEn": "What does the father politely request right after the family is shown to their table?",
        "questionVi": "Người cha lịch sự yêu cầu điều gì ngay sau khi gia đình được dẫn tới bàn?",
        "options": [
            "He asks the server to bring them the menu",
            "He demands an immediate refund before eating",
            "He asks for blankets and extra pillows",
            "He orders the waiter to turn off all the lights"
        ],
        "optionsEn": [
            "He asks the server to bring them the menu",
            "He demands an immediate refund before eating",
            "He asks for blankets and extra pillows",
            "He orders the waiter to turn off all the lights"
        ],
        "optionsVi": [
            "Ông đề nghị người phục vụ đưa thực đơn cho gia đình",
            "Ông yêu cầu hoàn tiền ngay trước khi ăn",
            "Ông xin chăn và thêm gối ngủ",
            "Ông yêu cầu người phục vụ tắt toàn bộ đèn điện"
        ],
        "correctAnswer": 0,
        "explanation": "In Segment 6, the father asks: \"Could you give us the menu, please?\"",
        "explanationEn": "In Segment 6, the father asks: \"Could you give us the menu, please?\"",
        "explanationVi": "Trong câu 6, người cha hỏi: \"Could you give us the menu, please?\" (Bạn có thể đưa cho chúng tôi thực đơn được không?).",
        "referenceSegmentIndex": 6,
        "targetedConcept": "Yêu cầu thực đơn nhà hàng (Requesting the Dining Menu)",
        "targetedConceptEn": "Requesting the Dining Menu",
        "targetedConceptVi": "Yêu cầu thực đơn nhà hàng"
    },
    {
        "id": "q_restaurant_ordering_3",
        "question": "What drink does Paul choose when the waiter asks for their beverage orders?",
        "questionEn": "What drink does Paul choose when the waiter asks for their beverage orders?",
        "questionVi": "Paul chọn loại đồ uống nào khi người phục vụ hỏi về nhu cầu đồ uống?",
        "options": [
            "A sweet and creamy milkshake",
            "A cup of boiling black tea",
            "A bottle of sparkling champagne",
            "A glass of plain warm tap water"
        ],
        "optionsEn": [
            "A sweet and creamy milkshake",
            "A cup of boiling black tea",
            "A bottle of sparkling champagne",
            "A glass of plain warm tap water"
        ],
        "optionsVi": [
            "Một ly sữa lắc ngọt ngào và béo ngậy",
            "Một tách trà đen nóng sôi",
            "Một chai sâm panh có ga",
            "Một ly nước máy ấm thông thường"
        ],
        "correctAnswer": 0,
        "explanation": "In Segment 13, Paul orders: \"I'll have a milkshake.\"",
        "explanationEn": "In Segment 13, Paul orders: \"I'll have a milkshake.\"",
        "explanationVi": "Trong câu 13, Paul gọi: \"I'll have a milkshake.\" (Con sẽ uống một ly sữa lắc).",
        "referenceSegmentIndex": 13,
        "targetedConcept": "Gọi đồ uống nhà hàng (Ordering Beverages & Drinks)",
        "targetedConceptEn": "Ordering Beverages & Drinks",
        "targetedConceptVi": "Gọi đồ uống nhà hàng"
    },
    {
        "id": "q_restaurant_ordering_4",
        "question": "What two courses does the mother order for her dinner meal?",
        "questionEn": "What two courses does the mother order for her dinner meal?",
        "questionVi": "Người mẹ gọi hai món ăn nào cho bữa tối của mình?",
        "options": [
            "Vegetable soup for starter and grilled fish for the main course",
            "Fried onion rings for starter and spicy chicken wings for main",
            "Vanilla ice cream for starter and beef steak for main",
            "Mushroom pizza for starter and boiled eggs for main"
        ],
        "optionsEn": [
            "Vegetable soup for starter and grilled fish for the main course",
            "Fried onion rings for starter and spicy chicken wings for main",
            "Vanilla ice cream for starter and beef steak for main",
            "Mushroom pizza for starter and boiled eggs for main"
        ],
        "optionsVi": [
            "Súp rau củ làm món khai vị và cá nướng làm món chính",
            "Hành tây chiên giòn khai vị và cánh gà cay làm món chính",
            "Kem vani làm món khai vị và bít tết bò làm món chính",
            "Pizza nấm làm món khai vị và trứng luộc làm món chính"
        ],
        "correctAnswer": 0,
        "explanation": "In Segment 20, the mother specifies: \"For starter, I'd like the vegetable soup. For the main course, I'd like the grilled fish.\"",
        "explanationEn": "In Segment 20, the mother specifies: \"For starter, I'd like the vegetable soup. For the main course, I'd like the grilled fish.\"",
        "explanationVi": "Trong câu 20, người mẹ gọi: \"For starter, I'd like the vegetable soup. For the main course, I'd like the grilled fish.\" (Về món khai vị, tôi muốn súp rau củ. Còn món chính, cho tôi món cá nướng).",
        "referenceSegmentIndex": 20,
        "targetedConcept": "Chọn món khai vị & món chính (Selecting Starters & Main Courses)",
        "targetedConceptEn": "Selecting Starters & Main Courses",
        "targetedConceptVi": "Chọn món khai vị & món chính"
    },
    {
        "id": "q_restaurant_ordering_5",
        "question": "Why can't Paul eat his soup immediately when the food is served?",
        "questionEn": "Why can't Paul eat his soup immediately when the food is served?",
        "questionVi": "Tại sao Paul không thể ăn món súp ngay khi thức ăn vừa được dọn lên?",
        "options": [
            "The soup is extremely hot so he can barely touch it",
            "The soup is completely frozen with ice cubes",
            "The waiter forgot to bring spoons to the table",
            "He does not like vegetables in the soup"
        ],
        "optionsEn": [
            "The soup is extremely hot so he can barely touch it",
            "The soup is completely frozen with ice cubes",
            "The waiter forgot to bring spoons to the table",
            "He does not like vegetables in the soup"
        ],
        "optionsVi": [
            "Món súp quá nóng khiến cậu bé gần như không thể chạm vào",
            "Món súp bị đông đá hoàn toàn với những viên đá lạnh",
            "Người phục vụ quên không mang thìa ra bàn",
            "Cậu bé không thích ăn rau củ trong món súp"
        ],
        "correctAnswer": 0,
        "explanation": "In Segment 25, Paul explains: \"I am so hungry and I want to eat, but the soup is so hot, I can barely touch it.\"",
        "explanationEn": "In Segment 25, Paul explains: \"I am so hungry and I want to eat, but the soup is so hot, I can barely touch it.\"",
        "explanationVi": "Trong câu 25, Paul giải thích: \"I am so hungry and I want to eat, but the soup is so hot, I can barely touch it.\" (Con đói bụng lắm và muốn ăn ngay, nhưng món súp nóng quá, con gần như không chạm vào nổi).",
        "referenceSegmentIndex": 25,
        "targetedConcept": "Nhận xét nhiệt độ món ăn (Commenting on Food Temperature)",
        "targetedConceptEn": "Commenting on Food Temperature",
        "targetedConceptVi": "Nhận xét nhiệt độ món ăn"
    },
    {
        "id": "q_restaurant_ordering_6",
        "question": "What condiment does the mother ask Paul to pass to her at the dining table?",
        "questionEn": "What condiment does the mother ask Paul to pass to her at the dining table?",
        "questionVi": "Người mẹ nhờ Paul chuyền giúp gia vị gì trên bàn ăn?",
        "options": [
            "The salt shaker",
            "The hot chili sauce",
            "The black pepper grinder",
            "The soy sauce bottle"
        ],
        "optionsEn": [
            "The salt shaker",
            "The hot chili sauce",
            "The black pepper grinder",
            "The soy sauce bottle"
        ],
        "optionsVi": [
            "Lọ muối",
            "Chai tương ớt cay",
            "Cối xay tiêu đen",
            "Chai nước tương xì dầu"
        ],
        "correctAnswer": 0,
        "explanation": "In Segment 34, the mother requests: \"Could you please pass me the salt, Paul?\"",
        "explanationEn": "In Segment 34, the mother requests: \"Could you please pass me the salt, Paul?\"",
        "explanationVi": "Trong câu 34, người mẹ nhờ: \"Could you please pass me the salt, Paul?\" (Paul ơi, con có thể làm ơn chuyền cho mẹ lọ muối được không?).",
        "referenceSegmentIndex": 34,
        "targetedConcept": "Phép lịch sự chuyền gia vị trên bàn ăn (Table Manners & Passing Condiments)",
        "targetedConceptEn": "Table Manners & Passing Condiments",
        "targetedConceptVi": "Phép lịch sự chuyền gia vị trên bàn ăn"
    },
    {
        "id": "q_restaurant_ordering_7",
        "question": "Which dessert does Amy choose when the waiter asks about desserts?",
        "questionEn": "Which dessert does Amy choose when the waiter asks about desserts?",
        "questionVi": "Amy chọn món tráng miệng nào khi người phục vụ hỏi về món tráng miệng?",
        "options": [
            "The cheesecake",
            "A chocolate fudge brownie",
            "An apple cinnamon pie",
            "A bowl of fresh strawberries"
        ],
        "optionsEn": [
            "The cheesecake",
            "A chocolate fudge brownie",
            "An apple cinnamon pie",
            "A bowl of fresh strawberries"
        ],
        "optionsVi": [
            "Bánh phô mai (cheesecake)",
            "Bánh hạnh nhân sô-cô-la fudge",
            "Bánh nướng táo hương quế",
            "Một bát dâu tây tươi"
        ],
        "correctAnswer": 0,
        "explanation": "In Segment 43, Amy says: \"I'll have the cheese cake please.\"",
        "explanationEn": "In Segment 43, Amy says: \"I'll have the cheese cake please.\"",
        "explanationVi": "Trong câu 43, Amy gọi: \"I'll have the cheese cake please.\" (Cho con bánh phô mai nhé).",
        "referenceSegmentIndex": 43,
        "targetedConcept": "Gọi món tráng miệng (Ordering Desserts)",
        "targetedConceptEn": "Ordering Desserts",
        "targetedConceptVi": "Gọi món tráng miệng"
    },
    {
        "id": "q_restaurant_ordering_8",
        "question": "What final request does the father make after the waiter asks if they need anything else?",
        "questionEn": "What final request does the father make after the waiter asks if they need anything else?",
        "questionVi": "Người cha đưa ra yêu cầu cuối cùng nào sau khi người phục vụ hỏi họ có cần thêm gì nữa không?",
        "options": [
            "He politely asks for just the bill to pay for the meal",
            "He orders four more large pepperoni pizzas to take home",
            "He asks to speak with the head chef in the kitchen",
            "He requests a reservation for tomorrow morning"
        ],
        "optionsEn": [
            "He politely asks for just the bill to pay for the meal",
            "He orders four more large pepperoni pizzas to take home",
            "He asks to speak with the head chef in the kitchen",
            "He requests a reservation for tomorrow morning"
        ],
        "optionsVi": [
            "Ông lịch sự xin hóa đơn tính tiền cho bữa ăn",
            "Ông gọi thêm bốn chiếc pizza xúc xích lớn mang về nhà",
            "Ông yêu cầu được nói chuyện với bếp trưởng trong gian bếp",
            "Ông yêu cầu đặt bàn trước cho sáng ngày mai"
        ],
        "correctAnswer": 0,
        "explanation": "In Segment 52, the father responds: \"No, thank you, just the bill.\"",
        "explanationEn": "In Segment 52, the father responds: \"No, thank you, just the bill.\"",
        "explanationVi": "Trong câu 52, người cha đáp: \"No, thank you, just the bill.\" (Không, cảm ơn bạn, chỉ cần hóa đơn tính tiền thôi).",
        "referenceSegmentIndex": 52,
        "targetedConcept": "Yêu cầu hóa đơn thanh toán (Requesting the Dining Bill)",
        "targetedConceptEn": "Requesting the Dining Bill",
        "targetedConceptVi": "Yêu cầu hóa đơn thanh toán"
    }
],
  generatedBy: "CONTEXTUAL_FALLBACK",
};

/**
 * English for Dining: Ordering Food at a Restaurant
 * Slug: english-dining-ordering-food-restaurant
 * YouTube ID: bgfdqVmVjfk
 * Category: cat_daily_conv (Giao Tiếp Đời Thực)
 * 100% Verbatim Authentic Dialogue (Scene 1: Easy English Family Dining Master Track)
 */
export const LESSON_RESTAURANT_ORDERING: MockVideoLesson = {
  id: "vid_travel_restaurant_ordering",
  slug: "english-dining-ordering-food-restaurant",
  title: "English for Dining: Ordering Food at a Restaurant",
  description: "Trọn vẹn hội thoại thực tế khi dùng bữa tại nhà hàng cùng gia đình: đặt bàn 4 người, nhận thực đơn, gọi đồ uống (nước lọc, nước chanh, sữa lắc milkshake, nước cam), gọi món khai vị và món chính (súp rau củ, gà nướng, cá nướng, lasagna), trò chuyện và chuyền gia vị trên bàn ăn, gọi món tráng miệng (kem, bánh sô-cô-la, bánh phô mai cheesecake), xin thêm ly nước và thanh toán hóa đơn.",
  sourceType: "YOUTUBE",
  externalId: "bgfdqVmVjfk",
  thumbnailUrl: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&auto=format&fit=crop&q=80",
  durationSeconds: 175,
  durationFormatted: "02:55",
  cefrLevel: "A2",
  supportedTypes: "BOTH",
  categoryId: "cat_daily_conv",
  categorySlug: "daily-conversations",
  categoryName: "Giao Tiếp Đời Thực",
  accent: "en-US",
  wpmSpeed: 120,
  viewCount: 224000,
  studyCount: 71200,
  quiz: QUIZ_RESTAURANT_ORDERING,
  segments: [
    {
      "orderIndex": 1,
      "startTime": 7.82,
      "endTime": 10.22,
      "text": "Hello! How can I help you?",
      "translationVi": "Xin chào! Tôi có thể giúp gì cho quý khách?",
      "ipaUs": "/həˈloʊ haʊ kæn aɪ help juː/",
      "properNouns": [],
      "keywords": [
        "hello",
        "how can I help you"
      ],
      "explanationAi": "Lời chào hỏi và mở lời đón khách tiêu chuẩn và lịch sự của nhân viên nhà hàng.",
      "tokenCount": 6,
      "wordTimings": [{"word":"Hello!","start":7.82,"end":8.72},{"word":"How","start":8.72,"end":8.88},{"word":"can","start":8.88,"end":9.04},{"word":"I","start":9.04,"end":9.28},{"word":"help","start":9.28,"end":9.44},{"word":"you?","start":9.44,"end":10.22}]
    },
    {
      "orderIndex": 2,
      "startTime": 10.34,
      "endTime": 13.94,
      "text": "Hello! I would like a table for four, please.",
      "translationVi": "Xin chào! Cho chúng tôi một bàn bốn người nhé.",
      "ipaUs": "/həˈloʊ aɪ wʊd laɪk ə ˈteɪbl fɔːr fɔːr pliːz/",
      "properNouns": [],
      "keywords": [
        "would like",
        "table for four",
        "please"
      ],
      "explanationAi": "'A table for four' là mẫu câu thông dụng nhất để yêu cầu bàn ăn cho 4 người trong nhà hàng.",
      "tokenCount": 9,
      "wordTimings": [{"word":"Hello!","start":10.34,"end":11.28},{"word":"I","start":11.28,"end":11.52},{"word":"would","start":11.52,"end":11.6},{"word":"like","start":11.6,"end":11.76},{"word":"a","start":11.76,"end":12},{"word":"table","start":12,"end":12.24},{"word":"for","start":12.24,"end":12.48},{"word":"four,","start":12.48,"end":13},{"word":"please.","start":13,"end":13.94}]
    },
    {
      "orderIndex": 3,
      "startTime": 14.06,
      "endTime": 18.58,
      "text": "Of course. Please follow me!",
      "translationVi": "Tất nhiên rồi ạ. Xin mời đi theo tôi!",
      "ipaUs": "/əv kɔːrs pliːz ˈfɑːloʊ miː/",
      "properNouns": [],
      "keywords": [
        "of course",
        "please follow me"
      ],
      "explanationAi": "'Please follow me' là câu dẫn đường lịch thiệp khi nhân viên đưa khách đến vị trí bàn ăn.",
      "tokenCount": 5,
      "wordTimings": [{"word":"Of","start":14.06,"end":14.24},{"word":"course.","start":14.24,"end":14.96},{"word":"Please","start":14.96,"end":15.28},{"word":"follow","start":15.28,"end":17.64},{"word":"me!","start":17.64,"end":18.58}]
    },
    {
      "orderIndex": 4,
      "startTime": 18.7,
      "endTime": 20.66,
      "text": "Here is a table for four.",
      "translationVi": "Đây là bàn bốn người của quý khách ạ.",
      "ipaUs": "/hɪr ɪz ə ˈteɪbl fɔːr fɔːr/",
      "properNouns": [],
      "keywords": [
        "here is",
        "table for four"
      ],
      "explanationAi": "Cụm 'Here is...' dùng để giới thiệu vị trí bàn ăn đã được chuẩn bị sẵn sàng.",
      "tokenCount": 6,
      "wordTimings": [{"word":"Here","start":18.7,"end":18.88},{"word":"is","start":18.88,"end":19.04},{"word":"a","start":19.04,"end":19.2},{"word":"table","start":19.2,"end":19.44},{"word":"for","start":19.44,"end":19.72},{"word":"four.","start":19.72,"end":20.66}]
    },
    {
      "orderIndex": 5,
      "startTime": 20.78,
      "endTime": 23.62,
      "text": "Thank you!",
      "translationVi": "Cảm ơn bạn!",
      "ipaUs": "/θæŋk juː/",
      "properNouns": [],
      "keywords": [
        "thank you"
      ],
      "explanationAi": "Lời cảm ơn tự nhiên sau khi được nhân viên dẫn tới bàn ăn.",
      "tokenCount": 2,
      "wordTimings": [{"word":"Thank","start":20.78,"end":22.68},{"word":"you!","start":22.68,"end":23.62}]
    },
    {
      "orderIndex": 6,
      "startTime": 23.74,
      "endTime": 25.97,
      "text": "Could you give us the menu, please?",
      "translationVi": "Bạn có thể đưa cho chúng tôi thực đơn được không?",
      "ipaUs": "/kʊd juː ɡɪv ʌs ðə ˈmenjuː pliːz/",
      "properNouns": [],
      "keywords": [
        "could you",
        "give us",
        "menu"
      ],
      "explanationAi": "Cấu trúc đề nghị lịch sự 'Could you... please?' khi yêu cầu nhận thực đơn xem món.",
      "tokenCount": 7,
      "wordTimings": [{"word":"Could","start":23.74,"end":23.92},{"word":"you","start":23.92,"end":24.08},{"word":"give","start":24.08,"end":24.24},{"word":"us","start":24.24,"end":24.4},{"word":"the","start":24.4,"end":24.64},{"word":"menu,","start":24.64,"end":25.08},{"word":"please?","start":25.08,"end":25.97}]
    },
    {
      "orderIndex": 7,
      "startTime": 26.09,
      "endTime": 28.66,
      "text": "Yes, of course.",
      "translationVi": "Vâng, tất nhiên rồi ạ.",
      "ipaUs": "/jes əv kɔːrs/",
      "properNouns": [],
      "keywords": [
        "yes",
        "of course"
      ],
      "explanationAi": "Câu đáp lại vui vẻ và sẵn sàng phục vụ của nhân viên bồi bàn.",
      "tokenCount": 3,
      "wordTimings": [{"word":"Yes,","start":26.09,"end":26.64},{"word":"of","start":26.64,"end":27.72},{"word":"course.","start":27.72,"end":28.66}]
    },
    {
      "orderIndex": 8,
      "startTime": 28.78,
      "endTime": 29.78,
      "text": "Here you are!",
      "translationVi": "Thực đơn của quý khách đây ạ!",
      "ipaUs": "/hɪr juː ɑːr/",
      "properNouns": [],
      "keywords": [
        "here you are"
      ],
      "explanationAi": "'Here you are' là cách nói chuẩn mực khi trao vật gì đó (ở đây là thực đơn) tận tay người khác.",
      "tokenCount": 3,
      "wordTimings": [{"word":"Here","start":28.78,"end":28.88},{"word":"you","start":28.88,"end":29.2},{"word":"are!","start":29.2,"end":29.78}]
    },
    {
      "orderIndex": 9,
      "startTime": 29.9,
      "endTime": 30.66,
      "text": "Thank you.",
      "translationVi": "Cảm ơn bạn.",
      "ipaUs": "/θæŋk juː/",
      "properNouns": [],
      "keywords": [
        "thank you"
      ],
      "explanationAi": "Lời cảm ơn ngắn gọn khi nhận thực đơn.",
      "tokenCount": 2,
      "wordTimings": [{"word":"Thank","start":29.9,"end":30.16},{"word":"you.","start":30.16,"end":30.66}]
    },
    {
      "orderIndex": 10,
      "startTime": 30.78,
      "endTime": 32.82,
      "text": "Can I get you anything to drink?",
      "translationVi": "Tôi có thể lấy đồ uống gì cho quý khách trước không ạ?",
      "ipaUs": "/kæn aɪ ɡet juː ˈeniθɪŋ tuː drɪŋk/",
      "properNouns": [],
      "keywords": [
        "can I get you",
        "anything to drink"
      ],
      "explanationAi": "'Can I get you anything to drink?' là câu hỏi thông lệ để phục vụ nước uống trước khi khách chọn đồ ăn.",
      "tokenCount": 7,
      "wordTimings": [{"word":"Can","start":30.78,"end":30.88},{"word":"I","start":30.88,"end":31.04},{"word":"get","start":31.04,"end":31.12},{"word":"you","start":31.12,"end":31.36},{"word":"anything","start":31.36,"end":31.6},{"word":"to","start":31.6,"end":31.88},{"word":"drink?","start":31.88,"end":32.82}]
    },
    {
      "orderIndex": 11,
      "startTime": 32.94,
      "endTime": 34.42,
      "text": "Just water for me.",
      "translationVi": "Cho tôi nước lọc thôi.",
      "ipaUs": "/dʒʌst ˈwɔːtər fɔːr miː/",
      "properNouns": [],
      "keywords": [
        "just water",
        "for me"
      ],
      "explanationAi": "'Just water for me' là cách gọi nước lọc đơn giản, nhanh chóng.",
      "tokenCount": 4,
      "wordTimings": [{"word":"Just","start":32.94,"end":33.2},{"word":"water","start":33.2,"end":33.52},{"word":"for","start":33.52,"end":33.76},{"word":"me.","start":33.76,"end":34.42}]
    },
    {
      "orderIndex": 12,
      "startTime": 34.54,
      "endTime": 36.26,
      "text": "I'll have a lemonade.",
      "translationVi": "Tôi sẽ dùng một ly nước chanh.",
      "ipaUs": "/aɪl hæv ə ˌleməˈneɪd/",
      "properNouns": [],
      "keywords": [
        "I'll have",
        "lemonade"
      ],
      "explanationAi": "'I'll have...' là mẫu câu phổ biến nhất để gọi món ăn hoặc đồ uống tại nhà hàng.",
      "tokenCount": 4,
      "wordTimings": [{"word":"I'll","start":34.54,"end":34.72},{"word":"have","start":34.72,"end":34.88},{"word":"a","start":34.88,"end":35.04},{"word":"lemonade.","start":35.04,"end":36.26}]
    },
    {
      "orderIndex": 13,
      "startTime": 36.38,
      "endTime": 37.46,
      "text": "I'll have a milkshake.",
      "translationVi": "Con sẽ uống một ly sữa lắc.",
      "ipaUs": "/aɪl hæv ə ˈmɪlkʃeɪk/",
      "properNouns": [],
      "keywords": [
        "I'll have",
        "milkshake"
      ],
      "explanationAi": "'Milkshake' là sữa lắc vị ngọt béo rất được trẻ em yêu thích tại các quán ăn.",
      "tokenCount": 4,
      "wordTimings": [{"word":"I'll","start":36.38,"end":36.56},{"word":"have","start":36.56,"end":36.72},{"word":"a","start":36.72,"end":37.09},{"word":"milkshake.","start":37.09,"end":37.46}]
    },
    {
      "orderIndex": 14,
      "startTime": 37.98,
      "endTime": 39.94,
      "text": "I'll have an orange juice.",
      "translationVi": "Con sẽ uống một ly nước cam.",
      "ipaUs": "/aɪl hæv ən ˈɔːrɪndʒ dʒuːs/",
      "properNouns": [],
      "keywords": [
        "I'll have",
        "orange juice"
      ],
      "explanationAi": "'Orange juice' là nước cam ép; chú ý dùng mạo từ 'an' trước nguyên âm 'orange'.",
      "tokenCount": 5,
      "wordTimings": [{"word":"I'll","start":37.98,"end":38.32},{"word":"have","start":38.32,"end":38.4},{"word":"an","start":38.4,"end":38.64},{"word":"orange","start":38.64,"end":39.04},{"word":"juice.","start":39.04,"end":39.94}]
    },
    {
      "orderIndex": 15,
      "startTime": 40.06,
      "endTime": 42.09,
      "text": "Great! I'll be right back.",
      "translationVi": "Tuyệt vời! Tôi sẽ quay lại ngay.",
      "ipaUs": "/ɡreɪt aɪl biː raɪt bæk/",
      "properNouns": [],
      "keywords": [
        "great",
        "I'll be right back"
      ],
      "explanationAi": "'I'll be right back' thông báo cho khách biết người phục vụ đi lấy đồ uống và sẽ quay lại bàn sớm.",
      "tokenCount": 5,
      "wordTimings": [{"word":"Great!","start":40.06,"end":40.64},{"word":"I'll","start":40.64,"end":40.96},{"word":"be","start":40.96,"end":41.12},{"word":"right","start":41.12,"end":41.61},{"word":"back.","start":41.61,"end":42.09}]
    },
    {
      "orderIndex": 16,
      "startTime": 51.82,
      "endTime": 53.38,
      "text": "Are you ready to order?",
      "translationVi": "Quý khách đã sẵn sàng gọi món chưa ạ?",
      "ipaUs": "/ɑːr juː ˈredi tuː ˈɔːrdər/",
      "properNouns": [],
      "keywords": [
        "ready to order"
      ],
      "explanationAi": "Câu hỏi tiêu chuẩn của nhân viên phục vụ khi quay lại bàn để ghi nhận món chính.",
      "tokenCount": 5,
      "wordTimings": [{"word":"Are","start":51.82,"end":52.16},{"word":"you","start":52.16,"end":52.32},{"word":"ready","start":52.32,"end":52.48},{"word":"to","start":52.48,"end":52.64},{"word":"order?","start":52.64,"end":53.38}]
    },
    {
      "orderIndex": 17,
      "startTime": 53.5,
      "endTime": 57.22,
      "text": "Yes, we are. I'll have the grilled chicken and a salad.",
      "translationVi": "Vâng, chúng tôi sẵn sàng rồi. Cho tôi món gà nướng và một phần salad.",
      "ipaUs": "/jes wiː ɑːr aɪl hæv ðə ɡrɪld ˈtʃɪkɪn ænd ə ˈsæləd/",
      "properNouns": [],
      "keywords": [
        "yes we are",
        "grilled chicken",
        "salad"
      ],
      "explanationAi": "'Grilled chicken' là món gà nướng trên vỉ than hoặc lò nướng kèm món rau trộn salad.",
      "tokenCount": 11,
      "wordTimings": [{"word":"Yes,","start":53.5,"end":53.92},{"word":"we","start":53.92,"end":54.24},{"word":"are.","start":54.24,"end":55.04},{"word":"I'll","start":55.04,"end":55.36},{"word":"have","start":55.36,"end":55.52},{"word":"the","start":55.52,"end":55.68},{"word":"grilled","start":55.68,"end":56},{"word":"chicken","start":56,"end":56.32},{"word":"and","start":56.32,"end":56.48},{"word":"a","start":56.48,"end":56.72},{"word":"salad.","start":56.72,"end":57.22}]
    },
    {
      "orderIndex": 18,
      "startTime": 57.34,
      "endTime": 59.4,
      "text": "Would you like a starter, sir?",
      "translationVi": "Thưa ông, ông có muốn dùng món khai vị không ạ?",
      "ipaUs": "/wʊd juː laɪk ə ˈstɑːrtər sɜːr/",
      "properNouns": [],
      "keywords": [
        "would you like",
        "starter",
        "sir"
      ],
      "explanationAi": "'Starter' (hay appetizer) là món khai vị nhẹ dùng trước món chính.",
      "tokenCount": 6,
      "wordTimings": [{"word":"Would","start":57.34,"end":57.52},{"word":"you","start":57.52,"end":57.6},{"word":"like","start":57.6,"end":57.76},{"word":"a","start":57.76,"end":57.92},{"word":"starter,","start":57.92,"end":58.56},{"word":"sir?","start":58.56,"end":59.4}]
    },
    {
      "orderIndex": 19,
      "startTime": 59.52,
      "endTime": 61.7,
      "text": "Yes, I'd like the vegetable soup.",
      "translationVi": "Vâng, tôi muốn dùng món súp rau củ.",
      "ipaUs": "/jes aɪd laɪk ðə ˈvedʒtəbl suːp/",
      "properNouns": [],
      "keywords": [
        "I'd like",
        "vegetable soup"
      ],
      "explanationAi": "'Vegetable soup' là món súp nấu từ rau củ thanh đạm thích hợp làm món khai vị.",
      "tokenCount": 6,
      "wordTimings": [{"word":"Yes,","start":59.52,"end":60},{"word":"I'd","start":60,"end":60.24},{"word":"like","start":60.24,"end":60.4},{"word":"the","start":60.4,"end":60.64},{"word":"vegetable","start":60.64,"end":61.12},{"word":"soup.","start":61.12,"end":61.7}]
    },
    {
      "orderIndex": 20,
      "startTime": 61.82,
      "endTime": 67.78,
      "text": "For starter, I'd like the vegetable soup. For the main course, I'd like the grilled fish.",
      "translationVi": "Về món khai vị, tôi muốn súp rau củ. Còn món chính, cho tôi món cá nướng.",
      "ipaUs": "/fɔːr ˈstɑːrtər aɪd laɪk ðə ˈvedʒtəbl suːp fɔːr ðə meɪn kɔːrs aɪd laɪk ðə ɡrɪld fɪʃ/",
      "properNouns": [],
      "keywords": [
        "for starter",
        "vegetable soup",
        "main course",
        "grilled fish"
      ],
      "explanationAi": "Cặp cấu trúc 'For starter,... For the main course,...' giúp phân chia rõ ràng các đợt món khi gọi đồ ăn.",
      "tokenCount": 16,
      "wordTimings": [{"word":"For","start":61.82,"end":62.08},{"word":"starter,","start":62.08,"end":62.64},{"word":"I'd","start":62.64,"end":62.96},{"word":"like","start":62.96,"end":63.04},{"word":"the","start":63.04,"end":63.28},{"word":"vegetable","start":63.28,"end":63.8},{"word":"soup.","start":63.8,"end":64.8},{"word":"For","start":64.8,"end":64.96},{"word":"the","start":64.96,"end":65.12},{"word":"main","start":65.12,"end":65.36},{"word":"course,","start":65.36,"end":66},{"word":"I'd","start":66,"end":66.24},{"word":"like","start":66.24,"end":66.4},{"word":"the","start":66.4,"end":66.56},{"word":"grilled","start":66.56,"end":66.96},{"word":"fish.","start":66.96,"end":67.78}]
    },
    {
      "orderIndex": 21,
      "startTime": 67.9,
      "endTime": 71.22,
      "text": "I'll have the chicken soup and a lasagna.",
      "translationVi": "Con sẽ ăn món súp gà và món lasagna.",
      "ipaUs": "/aɪl hæv ðə ˈtʃɪkɪn suːp ænd ə ləˈzɑːnjə/",
      "properNouns": [],
      "keywords": [
        "chicken soup",
        "lasagna"
      ],
      "explanationAi": "'Lasagna' là món mì Ý dạng lớp xếp tầng xen kẽ phô mai, sốt thịt bolognese và gia vị nướng lò.",
      "tokenCount": 8,
      "wordTimings": [{"word":"I'll","start":67.9,"end":68.16},{"word":"have","start":68.16,"end":68.4},{"word":"the","start":68.4,"end":68.64},{"word":"chicken","start":68.64,"end":68.96},{"word":"soup","start":68.96,"end":69.6},{"word":"and","start":69.6,"end":69.8},{"word":"a","start":69.8,"end":70},{"word":"lasagna.","start":70,"end":71.22}]
    },
    {
      "orderIndex": 22,
      "startTime": 71.34,
      "endTime": 74.98,
      "text": "I'll have the chicken soup, the grilled chicken and some salad.",
      "translationVi": "Con sẽ ăn súp gà, gà nướng và một ít salad.",
      "ipaUs": "/aɪl hæv ðə ˈtʃɪkɪn suːp ðə ɡrɪld ˈtʃɪkɪn ænd sʌm ˈsæləd/",
      "properNouns": [],
      "keywords": [
        "chicken soup",
        "grilled chicken",
        "some salad"
      ],
      "explanationAi": "Cách liệt kê chuỗi món ăn yêu thích bằng liên từ 'and'.",
      "tokenCount": 11,
      "wordTimings": [{"word":"I'll","start":71.34,"end":71.52},{"word":"have","start":71.52,"end":71.68},{"word":"the","start":71.68,"end":71.84},{"word":"chicken","start":71.84,"end":72.24},{"word":"soup,","start":72.24,"end":72.72},{"word":"the","start":72.72,"end":72.96},{"word":"grilled","start":72.96,"end":73.36},{"word":"chicken","start":73.36,"end":73.68},{"word":"and","start":73.68,"end":73.92},{"word":"some","start":73.92,"end":74.16},{"word":"salad.","start":74.16,"end":74.98}]
    },
    {
      "orderIndex": 23,
      "startTime": 75.1,
      "endTime": 77.36,
      "text": "Excellent, I'll be right back.",
      "translationVi": "Tuyệt hảo, tôi sẽ quay lại ngay.",
      "ipaUs": "/ˈeksələnt aɪl biː raɪt bæk/",
      "properNouns": [],
      "keywords": [
        "excellent",
        "I'll be right back"
      ],
      "explanationAi": "Lời xác nhận hào hứng của bồi bàn trước khi chuyển đơn đặt món vào gian bếp.",
      "tokenCount": 5,
      "wordTimings": [{"word":"Excellent,","start":75.1,"end":75.6},{"word":"I'll","start":75.6,"end":75.92},{"word":"be","start":75.92,"end":76.08},{"word":"right","start":76.08,"end":76.32},{"word":"back.","start":76.32,"end":77.36}]
    },
    {
      "orderIndex": 24,
      "startTime": 80.7,
      "endTime": 82.34,
      "text": "It smells so great!",
      "translationVi": "Mùi thơm phức tuyệt quá!",
      "ipaUs": "/ɪt smelz soʊ ɡreɪt/",
      "properNouns": [],
      "keywords": [
        "smells so great"
      ],
      "explanationAi": "'Smell great' là câu khen ngợi cảm quan khứu giác khi món ăn vừa được dọn lên bàn nóng hổi.",
      "tokenCount": 4,
      "wordTimings": [{"word":"It","start":80.7,"end":81.04},{"word":"smells","start":81.04,"end":81.36},{"word":"so","start":81.36,"end":81.6},{"word":"great!","start":81.6,"end":82.34}]
    },
    {
      "orderIndex": 25,
      "startTime": 82.46,
      "endTime": 87.38,
      "text": "I am so hungry and I want to eat, but the soup is so hot, I can barely touch it.",
      "translationVi": "Con đói bụng lắm và muốn ăn ngay, nhưng món súp nóng quá, con gần như không chạm vào nổi.",
      "ipaUs": "/aɪ æm soʊ ˈhʌŋɡri ænd aɪ wɑːnt tuː iːt bʌt ðə suːp ɪz soʊ hɑːt aɪ kæn ˈberli tʌtʃ ɪt/",
      "properNouns": [],
      "keywords": [
        "hungry",
        "want to eat",
        "so hot",
        "barely touch"
      ],
      "explanationAi": "'Barely touch' diễn tả việc khó lòng đụng đũa/chạm vào vì thức ăn còn quá nóng vừa mới nấu xong.",
      "tokenCount": 20,
      "wordTimings": [{"word":"I","start":82.46,"end":82.64},{"word":"am","start":82.64,"end":82.8},{"word":"so","start":82.8,"end":82.96},{"word":"hungry","start":82.96,"end":83.28},{"word":"and","start":83.28,"end":83.52},{"word":"I","start":83.52,"end":83.68},{"word":"want","start":83.68,"end":83.76},{"word":"to","start":83.76,"end":83.92},{"word":"eat,","start":83.92,"end":84.32},{"word":"but","start":84.32,"end":84.56},{"word":"the","start":84.56,"end":84.72},{"word":"soup","start":84.72,"end":85.04},{"word":"is","start":85.04,"end":85.2},{"word":"so","start":85.2,"end":85.44},{"word":"hot,","start":85.44,"end":86},{"word":"I","start":86,"end":86.24},{"word":"can","start":86.24,"end":86.4},{"word":"barely","start":86.4,"end":86.8},{"word":"touch","start":86.8,"end":87.04},{"word":"it.","start":87.04,"end":87.38}]
    },
    {
      "orderIndex": 26,
      "startTime": 87.5,
      "endTime": 90.48,
      "text": "Wait for it to cool down before you eat it.",
      "translationVi": "Hãy đợi cho nó nguội bớt trước khi con ăn nhé.",
      "ipaUs": "/weɪt fɔːr ɪt tuː kuːl daʊn bɪˈfɔːr juː iːt ɪt/",
      "properNouns": [],
      "keywords": [
        "wait for it",
        "cool down",
        "before you eat"
      ],
      "explanationAi": "'Cool down' là cụm động từ chỉ sự nguội dần, hạ nhiệt độ của thức ăn.",
      "tokenCount": 10,
      "wordTimings": [{"word":"Wait","start":87.5,"end":87.68},{"word":"for","start":87.68,"end":87.84},{"word":"it","start":87.84,"end":88},{"word":"to","start":88,"end":88.16},{"word":"cool","start":88.16,"end":88.4},{"word":"down","start":88.4,"end":88.64},{"word":"before","start":88.64,"end":88.96},{"word":"you","start":88.96,"end":89.2},{"word":"eat","start":89.2,"end":89.44},{"word":"it.","start":89.44,"end":90.48}]
    },
    {
      "orderIndex": 27,
      "startTime": 94.86,
      "endTime": 98.5,
      "text": "The grilled chicken tastes delicious, doesn't it, Paul?",
      "translationVi": "Món gà nướng này ăn ngon tuyệt con nhỉ, Paul?",
      "ipaUs": "/ðə ɡrɪld ˈtʃɪkɪn teɪsts dɪˈlɪʃəs ˈdʌznt ɪt pɔːl/",
      "properNouns": [
        "Paul"
      ],
      "keywords": [
        "grilled chicken",
        "tastes delicious",
        "doesn't it"
      ],
      "explanationAi": "Câu hỏi đuôi 'doesn't it?' dùng để tìm kiếm sự đồng tình về hương vị món ăn.",
      "tokenCount": 8,
      "wordTimings": [{"word":"The","start":94.86,"end":95.2},{"word":"grilled","start":95.2,"end":95.52},{"word":"chicken","start":95.52,"end":95.84},{"word":"tastes","start":95.84,"end":96.32},{"word":"delicious,","start":96.32,"end":97.2},{"word":"doesn't","start":97.2,"end":97.44},{"word":"it,","start":97.44,"end":97.68},{"word":"Paul?","start":97.68,"end":98.5}]
    },
    {
      "orderIndex": 28,
      "startTime": 98.62,
      "endTime": 100.8,
      "text": "Yes dad, it does, indeed.",
      "translationVi": "Vâng thưa bố, đúng là ngon thật đấy ạ.",
      "ipaUs": "/jes dæd ɪt dʌz ɪnˈdiːd/",
      "properNouns": [],
      "keywords": [
        "yes dad",
        "does indeed"
      ],
      "explanationAi": "'It does, indeed' là lời khẳng định mạnh mẽ và lịch sự về một nhận định đúng đắn.",
      "tokenCount": 5,
      "wordTimings": [{"word":"Yes","start":98.62,"end":98.8},{"word":"dad,","start":98.8,"end":99.36},{"word":"it","start":99.36,"end":99.6},{"word":"does,","start":99.6,"end":99.76},{"word":"indeed.","start":99.76,"end":100.8}]
    },
    {
      "orderIndex": 29,
      "startTime": 101.26,
      "endTime": 103.78,
      "text": "What about your lasagna, Amy?",
      "translationVi": "Còn món lasagna của con thì sao hả Amy?",
      "ipaUs": "/wʌt əˈbaʊt jʊər ləˈzɑːnjə ˈeɪmi/",
      "properNouns": [
        "Amy"
      ],
      "keywords": [
        "what about",
        "lasagna"
      ],
      "explanationAi": "'What about...?' là cách tự nhiên để hỏi han cảm nhận của người khác về món họ đang thưởng thức.",
      "tokenCount": 5,
      "wordTimings": [{"word":"What","start":101.26,"end":101.6},{"word":"about","start":101.6,"end":101.84},{"word":"your","start":101.84,"end":102.08},{"word":"lasagna,","start":102.08,"end":102.64},{"word":"Amy?","start":102.64,"end":103.78}]
    },
    {
      "orderIndex": 30,
      "startTime": 103.9,
      "endTime": 106.9,
      "text": "I love it, it's my favourite dish.",
      "translationVi": "Con mê tít luôn, đây là món khoái khẩu của con mà.",
      "ipaUs": "/aɪ lʌv ɪt ɪts maɪ ˈfeɪvərɪt dɪʃ/",
      "properNouns": [],
      "keywords": [
        "love it",
        "favourite dish"
      ],
      "explanationAi": "'Favourite dish' chỉ món ăn yêu thích nhất của một người.",
      "tokenCount": 7,
      "wordTimings": [{"word":"I","start":103.9,"end":104.16},{"word":"love","start":104.16,"end":104.4},{"word":"it,","start":104.4,"end":104.8},{"word":"it's","start":104.8,"end":105.12},{"word":"my","start":105.12,"end":105.36},{"word":"favourite","start":105.36,"end":105.68},{"word":"dish.","start":105.68,"end":106.9}]
    },
    {
      "orderIndex": 31,
      "startTime": 107.02,
      "endTime": 108.02,
      "text": "Great!",
      "translationVi": "Tuyệt quá!",
      "ipaUs": "/ɡreɪt/",
      "properNouns": [],
      "keywords": [
        "great"
      ],
      "explanationAi": "Thán từ bày tỏ sự hài lòng và vui vẻ của người cha khi các con ăn ngon miệng.",
      "tokenCount": 1,
      "wordTimings": [{"word":"Great!","start":107.02,"end":108.02}]
    },
    {
      "orderIndex": 32,
      "startTime": 108.14,
      "endTime": 110.18,
      "text": "How's your fish, mom?",
      "translationVi": "Món cá của em thế nào hả mẹ nó?",
      "ipaUs": "/haʊz jʊər fɪʃ mɑːm/",
      "properNouns": [],
      "keywords": [
        "how's your fish",
        "mom"
      ],
      "explanationAi": "'How is...?' dùng để hỏi chất lượng hoặc cảm nhận về một món ăn cụ thể.",
      "tokenCount": 4,
      "wordTimings": [{"word":"How's","start":108.14,"end":108.4},{"word":"your","start":108.4,"end":108.56},{"word":"fish,","start":108.56,"end":108.88},{"word":"mom?","start":108.88,"end":110.18}]
    },
    {
      "orderIndex": 33,
      "startTime": 110.3,
      "endTime": 114.34,
      "text": "It's excellent. I'm so glad we came to this restaurant.",
      "translationVi": "Ngon tuyệt hảo. Em rất mừng vì gia đình mình đã đến nhà hàng này.",
      "ipaUs": "/ɪts ˈeksələnt aɪm soʊ ɡlæd wiː keɪm tuː ðɪs ˈrestərɑːnt/",
      "properNouns": [],
      "keywords": [
        "excellent",
        "so glad",
        "came to this restaurant"
      ],
      "explanationAi": "'So glad' thể hiện sự vui mừng, thỏa mãn với quyết định lựa chọn địa điểm dùng bữa.",
      "tokenCount": 10,
      "wordTimings": [{"word":"It's","start":110.3,"end":110.76},{"word":"excellent.","start":110.76,"end":111.76},{"word":"I'm","start":111.76,"end":112.08},{"word":"so","start":112.08,"end":112.32},{"word":"glad","start":112.32,"end":112.48},{"word":"we","start":112.48,"end":112.72},{"word":"came","start":112.72,"end":112.88},{"word":"to","start":112.88,"end":113.12},{"word":"this","start":113.12,"end":113.4},{"word":"restaurant.","start":113.4,"end":114.34}]
    },
    {
      "orderIndex": 34,
      "startTime": 114.46,
      "endTime": 117.86,
      "text": "Could you please pass me the salt, Paul?",
      "translationVi": "Paul ơi, con có thể làm ơn chuyền cho mẹ lọ muối được không?",
      "ipaUs": "/kʊd juː pliːz pæs miː ðə sɔːlt pɔːl/",
      "properNouns": [
        "Paul"
      ],
      "keywords": [
        "could you please",
        "pass me the salt"
      ],
      "explanationAi": "'Pass me the salt' là phép lịch sự trên bàn ăn phương Tây khi nhờ người khác đưa giúp gia vị.",
      "tokenCount": 8,
      "wordTimings": [{"word":"Could","start":114.46,"end":115.28},{"word":"you","start":115.28,"end":115.52},{"word":"please","start":115.52,"end":115.84},{"word":"pass","start":115.84,"end":116.16},{"word":"me","start":116.16,"end":116.32},{"word":"the","start":116.32,"end":116.56},{"word":"salt,","start":116.56,"end":116.88},{"word":"Paul?","start":116.88,"end":117.86}]
    },
    {
      "orderIndex": 35,
      "startTime": 117.98,
      "endTime": 119.22,
      "text": "Here you are, mom.",
      "translationVi": "Của mẹ đây ạ.",
      "ipaUs": "/hɪr juː ɑːr mɑːm/",
      "properNouns": [],
      "keywords": [
        "here you are",
        "mom"
      ],
      "explanationAi": "Câu nói nhã nhặn khi chuyền đồ cho người lớn tuổi trong gia đình.",
      "tokenCount": 4,
      "wordTimings": [{"word":"Here","start":117.98,"end":118.16},{"word":"you","start":118.16,"end":118.32},{"word":"are,","start":118.32,"end":118.56},{"word":"mom.","start":118.56,"end":119.22}]
    },
    {
      "orderIndex": 36,
      "startTime": 119.34,
      "endTime": 120.25,
      "text": "Thank you.",
      "translationVi": "Cảm ơn con.",
      "ipaUs": "/θæŋk juː/",
      "properNouns": [],
      "keywords": [
        "thank you"
      ],
      "explanationAi": "Lời cảm ơn của mẹ khi nhận lọ muối.",
      "tokenCount": 2,
      "wordTimings": [{"word":"Thank","start":119.34,"end":119.8},{"word":"you.","start":119.8,"end":120.25}]
    },
    {
      "orderIndex": 37,
      "startTime": 130.06,
      "endTime": 132.02,
      "text": "Did you enjoy your meal?",
      "translationVi": "Quý khách có dùng bữa ngon miệng không ạ?",
      "ipaUs": "/dɪd juː ɪnˈdʒɔɪ jʊər miːl/",
      "properNouns": [],
      "keywords": [
        "enjoy your meal"
      ],
      "explanationAi": "Câu hỏi quan tâm chu đáo của nhân viên nhà hàng sau khi khách ăn xong món chính.",
      "tokenCount": 5,
      "wordTimings": [{"word":"Did","start":130.06,"end":130.4},{"word":"you","start":130.4,"end":130.56},{"word":"enjoy","start":130.56,"end":130.88},{"word":"your","start":130.88,"end":131.08},{"word":"meal?","start":131.08,"end":132.02}]
    },
    {
      "orderIndex": 38,
      "startTime": 132.14,
      "endTime": 134.74,
      "text": "Yes, it was wonderful, thank you.",
      "translationVi": "Vâng, bữa ăn rất tuyệt vời, cảm ơn bạn.",
      "ipaUs": "/jes ɪt wʌz ˈwʌndərfʊl θæŋk juː/",
      "properNouns": [],
      "keywords": [
        "was wonderful",
        "thank you"
      ],
      "explanationAi": "Lời khen ngợi hài lòng từ phía khách hàng dành cho chất lượng món ăn và dịch vụ.",
      "tokenCount": 6,
      "wordTimings": [{"word":"Yes,","start":132.14,"end":132.56},{"word":"it","start":132.56,"end":132.8},{"word":"was","start":132.8,"end":133.04},{"word":"wonderful,","start":133.04,"end":133.76},{"word":"thank","start":133.76,"end":134},{"word":"you.","start":134,"end":134.74}]
    },
    {
      "orderIndex": 39,
      "startTime": 134.86,
      "endTime": 136.82,
      "text": "Would you like something for dessert?",
      "translationVi": "Quý khách có muốn dùng món gì để tráng miệng không ạ?",
      "ipaUs": "/wʊd juː laɪk ˈsʌmθɪŋ fɔːr dɪˈzɜːrt/",
      "properNouns": [],
      "keywords": [
        "would you like",
        "for dessert"
      ],
      "explanationAi": "'Dessert' là món tráng miệng ngọt (bánh, kem, trái cây) sau bữa ăn chính.",
      "tokenCount": 6,
      "wordTimings": [{"word":"Would","start":134.86,"end":134.96},{"word":"you","start":134.96,"end":135.12},{"word":"like","start":135.12,"end":135.36},{"word":"something","start":135.36,"end":135.6},{"word":"for","start":135.6,"end":135.84},{"word":"dessert?","start":135.84,"end":136.82}]
    },
    {
      "orderIndex": 40,
      "startTime": 136.94,
      "endTime": 140.5,
      "text": "Yes, for dessert, I'll have ice cream please.",
      "translationVi": "Vâng, về tráng miệng thì cho tôi kem nhé.",
      "ipaUs": "/jes fɔːr dɪˈzɜːrt aɪl hæv aɪs kriːm pliːz/",
      "properNouns": [],
      "keywords": [
        "for dessert",
        "ice cream"
      ],
      "explanationAi": "'Ice cream' là món kem lạnh tráng miệng thơm mát phổ biến.",
      "tokenCount": 8,
      "wordTimings": [{"word":"Yes,","start":136.94,"end":137.44},{"word":"for","start":137.44,"end":137.76},{"word":"dessert,","start":137.76,"end":138.32},{"word":"I'll","start":138.32,"end":138.64},{"word":"have","start":138.64,"end":138.8},{"word":"ice","start":138.8,"end":139.12},{"word":"cream","start":139.12,"end":139.44},{"word":"please.","start":139.44,"end":140.5}]
    },
    {
      "orderIndex": 41,
      "startTime": 140.62,
      "endTime": 142.58,
      "text": "I'll have the chocolate cake.",
      "translationVi": "Tôi sẽ chọn bánh sô-cô-la.",
      "ipaUs": "/aɪl hæv ðə ˈtʃɔːklət keɪk/",
      "properNouns": [],
      "keywords": [
        "I'll have",
        "chocolate cake"
      ],
      "explanationAi": "'Chocolate cake' là bánh ngọt sô-cô-la đậm đà hấp dẫn.",
      "tokenCount": 5,
      "wordTimings": [{"word":"I'll","start":140.62,"end":140.88},{"word":"have","start":140.88,"end":141.12},{"word":"the","start":141.12,"end":141.44},{"word":"chocolate","start":141.44,"end":141.92},{"word":"cake.","start":141.92,"end":142.58}]
    },
    {
      "orderIndex": 42,
      "startTime": 142.7,
      "endTime": 144.18,
      "text": "I'll have ice cream.",
      "translationVi": "Con sẽ ăn kem.",
      "ipaUs": "/aɪl hæv aɪs kriːm/",
      "properNouns": [],
      "keywords": [
        "I'll have",
        "ice cream"
      ],
      "explanationAi": "Lựa chọn món kem mát lạnh của cậu bé Paul.",
      "tokenCount": 4,
      "wordTimings": [{"word":"I'll","start":142.7,"end":142.96},{"word":"have","start":142.96,"end":143.12},{"word":"ice","start":143.12,"end":143.44},{"word":"cream.","start":143.44,"end":144.18}]
    },
    {
      "orderIndex": 43,
      "startTime": 144.3,
      "endTime": 146.56,
      "text": "I'll have the cheesecake, please.",
      "translationVi": "Cho con bánh phô mai nhé.",
      "ipaUs": "/aɪl hæv ðə ˈtʃiːzkeɪk pliːz/",
      "properNouns": [],
      "keywords": [
        "I'll have",
        "cheesecake",
        "please"
      ],
      "explanationAi": "'Cheesecake' (bánh phô mai) là loại bánh ngọt mềm ngậy đặc trưng của văn hóa ẩm thực phương Tây.",
      "tokenCount": 5,
      "wordTimings": [{"word":"I'll","start":144.3,"end":144.48},{"word":"have","start":144.48,"end":144.64},{"word":"the","start":144.64,"end":144.88},{"word":"cheesecake,","start":144.88,"end":145.52},{"word":"please.","start":145.52,"end":146.56}]
    },
    {
      "orderIndex": 44,
      "startTime": 147.98,
      "endTime": 151.68,
      "text": "Everything looks great! Let's eat the desserts!",
      "translationVi": "Mọi thứ trông ngon mắt quá! Chúng ta cùng thưởng thức các món tráng miệng nào!",
      "ipaUs": "/ˈevriθɪŋ lʊks ɡreɪt lets iːt ðə dɪˈzɜːrts/",
      "properNouns": [],
      "keywords": [
        "everything looks great",
        "let's eat",
        "desserts"
      ],
      "explanationAi": "'Looks great' khen vẻ bề ngoài hấp dẫn; 'Let's eat' là lời rủ cùng bắt đầu thưởng thức.",
      "tokenCount": 7,
      "wordTimings": [{"word":"Everything","start":147.98,"end":148.48},{"word":"looks","start":148.48,"end":148.92},{"word":"great!","start":148.92,"end":149.92},{"word":"Let's","start":149.92,"end":150.24},{"word":"eat","start":150.24,"end":150.4},{"word":"the","start":150.4,"end":150.64},{"word":"desserts!","start":150.64,"end":151.68}]
    },
    {
      "orderIndex": 45,
      "startTime": 152.86,
      "endTime": 156.66,
      "text": "Dad, I'm thirsty. I would like to drink some water.",
      "translationVi": "Bố ơi, con khát quá. Con muốn uống một chút nước lọc.",
      "ipaUs": "/dæd aɪm ˈθɜːrsti aɪ wʊd laɪk tuː drɪŋk sʌm ˈwɔːtər/",
      "properNouns": [],
      "keywords": [
        "thirsty",
        "would like to drink",
        "some water"
      ],
      "explanationAi": "'Thirsty' là tính từ chỉ cảm giác khát nước; 'drink some water' là uống nước lọc.",
      "tokenCount": 10,
      "wordTimings": [{"word":"Dad,","start":152.86,"end":153.6},{"word":"I'm","start":153.6,"end":153.84},{"word":"thirsty.","start":153.84,"end":154.56},{"word":"I","start":154.56,"end":154.8},{"word":"would","start":154.8,"end":154.96},{"word":"like","start":154.96,"end":155.12},{"word":"to","start":155.12,"end":155.28},{"word":"drink","start":155.28,"end":155.6},{"word":"some","start":155.6,"end":155.84},{"word":"water.","start":155.84,"end":156.66}]
    },
    {
      "orderIndex": 46,
      "startTime": 156.78,
      "endTime": 158.1,
      "text": "Excuse me!",
      "translationVi": "Xin lỗi làm phiền bạn một chút!",
      "ipaUs": "/ɪkˈskjuːs miː/",
      "properNouns": [],
      "keywords": [
        "excuse me"
      ],
      "explanationAi": "'Excuse me!' là câu nói chuẩn để gọi nhân viên bồi bàn khi đang ngồi tại bàn ăn.",
      "tokenCount": 2,
      "wordTimings": [{"word":"Excuse","start":156.78,"end":157.16},{"word":"me!","start":157.16,"end":158.1}]
    },
    {
      "orderIndex": 47,
      "startTime": 158.22,
      "endTime": 160.34,
      "text": "Yes, sir, how can I help you?",
      "translationVi": "Vâng thưa ông, tôi có thể giúp gì cho ông ạ?",
      "ipaUs": "/jes sɜːr haʊ kæn aɪ help juː/",
      "properNouns": [],
      "keywords": [
        "yes sir",
        "how can I help you"
      ],
      "explanationAi": "Lời hồi đáp nhanh chóng và kính cẩn của nhân viên phục vụ.",
      "tokenCount": 7,
      "wordTimings": [{"word":"Yes,","start":158.22,"end":158.48},{"word":"sir,","start":158.48,"end":158.96},{"word":"how","start":158.96,"end":159.12},{"word":"can","start":159.12,"end":159.36},{"word":"I","start":159.36,"end":159.52},{"word":"help","start":159.52,"end":159.68},{"word":"you?","start":159.68,"end":160.34}]
    },
    {
      "orderIndex": 48,
      "startTime": 160.46,
      "endTime": 163.46,
      "text": "Could you bring my son a glass of water, please?",
      "translationVi": "Bạn có thể mang cho con trai tôi một ly nước lọc được không?",
      "ipaUs": "/kʊd juː brɪŋ maɪ sʌn ə ɡlæs əv ˈwɔːtər pliːz/",
      "properNouns": [],
      "keywords": [
        "could you bring",
        "glass of water",
        "please"
      ],
      "explanationAi": "'A glass of water' là một cốc/ly nước lọc; cấu trúc yêu cầu lịch sự với 'Could you bring...'.",
      "tokenCount": 10,
      "wordTimings": [{"word":"Could","start":160.46,"end":160.64},{"word":"you","start":160.64,"end":160.88},{"word":"bring","start":160.88,"end":161.04},{"word":"my","start":161.04,"end":161.36},{"word":"son","start":161.36,"end":161.52},{"word":"a","start":161.52,"end":161.76},{"word":"glass","start":161.76,"end":162},{"word":"of","start":162,"end":162.24},{"word":"water,","start":162.24,"end":162.64},{"word":"please?","start":162.64,"end":163.46}]
    },
    {
      "orderIndex": 49,
      "startTime": 163.58,
      "endTime": 164.98,
      "text": "Yes, of course!",
      "translationVi": "Vâng, tất nhiên rồi ạ!",
      "ipaUs": "/jes əv kɔːrs/",
      "properNouns": [],
      "keywords": [
        "yes",
        "of course"
      ],
      "explanationAi": "Sự sẵn lòng phục vụ ngay lập tức của nhân viên.",
      "tokenCount": 3,
      "wordTimings": [{"word":"Yes,","start":163.58,"end":164.08},{"word":"of","start":164.08,"end":164.32},{"word":"course!","start":164.32,"end":164.98}]
    },
    {
      "orderIndex": 50,
      "startTime": 165.1,
      "endTime": 167.14,
      "text": "Thank you.",
      "translationVi": "Cảm ơn bạn.",
      "ipaUs": "/θæŋk juː/",
      "properNouns": [],
      "keywords": [
        "thank you"
      ],
      "explanationAi": "Lời cảm ơn của người cha khi nhân viên nhận lời lấy nước.",
      "tokenCount": 2,
      "wordTimings": [{"word":"Thank","start":165.1,"end":166.2},{"word":"you.","start":166.2,"end":167.14}]
    },
    {
      "orderIndex": 51,
      "startTime": 167.26,
      "endTime": 169.14,
      "text": "Can I bring you anything else?",
      "translationVi": "Tôi có thể mang thêm gì khác cho quý khách không ạ?",
      "ipaUs": "/kæn aɪ brɪŋ juː ˈeniθɪŋ els/",
      "properNouns": [],
      "keywords": [
        "bring you",
        "anything else"
      ],
      "explanationAi": "'Anything else?' là câu hỏi quen thuộc để kiểm tra xem khách còn cần hỗ trợ gì nữa không.",
      "tokenCount": 6,
      "wordTimings": [{"word":"Can","start":167.26,"end":167.44},{"word":"I","start":167.44,"end":167.6},{"word":"bring","start":167.6,"end":167.76},{"word":"you","start":167.76,"end":168},{"word":"anything","start":168,"end":168.32},{"word":"else?","start":168.32,"end":169.14}]
    },
    {
      "orderIndex": 52,
      "startTime": 169.26,
      "endTime": 171.54,
      "text": "No, thank you, just the bill.",
      "translationVi": "Không, cảm ơn bạn, chỉ cần hóa đơn tính tiền thôi.",
      "ipaUs": "/noʊ θæŋk juː dʒʌst ðə bɪl/",
      "properNouns": [],
      "keywords": [
        "no thank you",
        "just the bill"
      ],
      "explanationAi": "'Just the bill' là cách nói thông dụng để xin hóa đơn thanh toán khi đã dùng xong bữa.",
      "tokenCount": 6,
      "wordTimings": [{"word":"No,","start":169.26,"end":169.76},{"word":"thank","start":169.76,"end":170},{"word":"you,","start":170,"end":170.4},{"word":"just","start":170.4,"end":170.64},{"word":"the","start":170.64,"end":170.88},{"word":"bill.","start":170.88,"end":171.54}]
    },
    {
      "orderIndex": 53,
      "startTime": 171.66,
      "endTime": 174.88,
      "text": "Ok sir. I'll be right back with the bill.",
      "translationVi": "Vâng thưa ông. Tôi sẽ quay lại ngay với hóa đơn ạ.",
      "ipaUs": "/oʊˈkeɪ sɜːr aɪl biː raɪt bæk wɪð ðə bɪl/",
      "properNouns": [],
      "keywords": [
        "ok sir",
        "right back with the bill"
      ],
      "explanationAi": "Lời chào kết chu đáo khi nhân viên đi in hóa đơn thanh toán mang ra bàn cho khách.",
      "tokenCount": 9,
      "wordTimings": [{"word":"Ok","start":171.66,"end":172},{"word":"sir.","start":172,"end":172.64},{"word":"I'll","start":172.64,"end":172.88},{"word":"be","start":172.88,"end":173.04},{"word":"right","start":173.04,"end":173.28},{"word":"back","start":173.28,"end":173.44},{"word":"with","start":173.44,"end":173.68},{"word":"the","start":173.68,"end":173.84},{"word":"bill.","start":173.84,"end":174.88}]
    }
  ],
};
