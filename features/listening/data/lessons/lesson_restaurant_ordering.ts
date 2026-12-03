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
  durationSeconds: 289,
  durationFormatted: "04:49",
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
      "wordTimings": [
        {
          "word": "Hello!",
          "start": 7.82,
          "end": 8.72
        },
        {
          "word": "How",
          "start": 8.72,
          "end": 8.88
        },
        {
          "word": "can",
          "start": 8.88,
          "end": 9.04
        },
        {
          "word": "I",
          "start": 9.04,
          "end": 9.28
        },
        {
          "word": "help",
          "start": 9.28,
          "end": 9.44
        },
        {
          "word": "you?",
          "start": 9.44,
          "end": 10.22
        }
      ]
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
      "wordTimings": [
        {
          "word": "Hello!",
          "start": 10.34,
          "end": 11.28
        },
        {
          "word": "I",
          "start": 11.28,
          "end": 11.52
        },
        {
          "word": "would",
          "start": 11.52,
          "end": 11.6
        },
        {
          "word": "like",
          "start": 11.6,
          "end": 11.76
        },
        {
          "word": "a",
          "start": 11.76,
          "end": 12
        },
        {
          "word": "table",
          "start": 12,
          "end": 12.24
        },
        {
          "word": "for",
          "start": 12.24,
          "end": 12.48
        },
        {
          "word": "four,",
          "start": 12.48,
          "end": 13
        },
        {
          "word": "please.",
          "start": 13,
          "end": 13.94
        }
      ]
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
      "wordTimings": [
        {
          "word": "Of",
          "start": 14.06,
          "end": 14.24
        },
        {
          "word": "course.",
          "start": 14.24,
          "end": 14.96
        },
        {
          "word": "Please",
          "start": 14.96,
          "end": 15.28
        },
        {
          "word": "follow",
          "start": 15.28,
          "end": 17.64
        },
        {
          "word": "me!",
          "start": 17.64,
          "end": 18.58
        }
      ]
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
      "wordTimings": [
        {
          "word": "Here",
          "start": 18.7,
          "end": 18.88
        },
        {
          "word": "is",
          "start": 18.88,
          "end": 19.04
        },
        {
          "word": "a",
          "start": 19.04,
          "end": 19.2
        },
        {
          "word": "table",
          "start": 19.2,
          "end": 19.44
        },
        {
          "word": "for",
          "start": 19.44,
          "end": 19.72
        },
        {
          "word": "four.",
          "start": 19.72,
          "end": 20.66
        }
      ]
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
      "wordTimings": [
        {
          "word": "Thank",
          "start": 20.78,
          "end": 22.68
        },
        {
          "word": "you!",
          "start": 22.68,
          "end": 23.62
        }
      ]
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
      "wordTimings": [
        {
          "word": "Could",
          "start": 23.74,
          "end": 23.92
        },
        {
          "word": "you",
          "start": 23.92,
          "end": 24.08
        },
        {
          "word": "give",
          "start": 24.08,
          "end": 24.24
        },
        {
          "word": "us",
          "start": 24.24,
          "end": 24.4
        },
        {
          "word": "the",
          "start": 24.4,
          "end": 24.64
        },
        {
          "word": "menu,",
          "start": 24.64,
          "end": 25.08
        },
        {
          "word": "please?",
          "start": 25.08,
          "end": 25.97
        }
      ]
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
      "wordTimings": [
        {
          "word": "Yes,",
          "start": 26.09,
          "end": 26.64
        },
        {
          "word": "of",
          "start": 26.64,
          "end": 27.72
        },
        {
          "word": "course.",
          "start": 27.72,
          "end": 28.66
        }
      ]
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
      "wordTimings": [
        {
          "word": "Here",
          "start": 28.78,
          "end": 28.88
        },
        {
          "word": "you",
          "start": 28.88,
          "end": 29.2
        },
        {
          "word": "are!",
          "start": 29.2,
          "end": 29.78
        }
      ]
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
      "wordTimings": [
        {
          "word": "Thank",
          "start": 29.9,
          "end": 30.16
        },
        {
          "word": "you.",
          "start": 30.16,
          "end": 30.66
        }
      ]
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
      "wordTimings": [
        {
          "word": "Can",
          "start": 30.78,
          "end": 30.88
        },
        {
          "word": "I",
          "start": 30.88,
          "end": 31.04
        },
        {
          "word": "get",
          "start": 31.04,
          "end": 31.12
        },
        {
          "word": "you",
          "start": 31.12,
          "end": 31.36
        },
        {
          "word": "anything",
          "start": 31.36,
          "end": 31.6
        },
        {
          "word": "to",
          "start": 31.6,
          "end": 31.88
        },
        {
          "word": "drink?",
          "start": 31.88,
          "end": 32.82
        }
      ]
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
      "wordTimings": [
        {
          "word": "Just",
          "start": 32.94,
          "end": 33.2
        },
        {
          "word": "water",
          "start": 33.2,
          "end": 33.52
        },
        {
          "word": "for",
          "start": 33.52,
          "end": 33.76
        },
        {
          "word": "me.",
          "start": 33.76,
          "end": 34.42
        }
      ]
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
      "wordTimings": [
        {
          "word": "I'll",
          "start": 34.54,
          "end": 34.72
        },
        {
          "word": "have",
          "start": 34.72,
          "end": 34.88
        },
        {
          "word": "a",
          "start": 34.88,
          "end": 35.04
        },
        {
          "word": "lemonade.",
          "start": 35.04,
          "end": 36.26
        }
      ]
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
      "wordTimings": [
        {
          "word": "I'll",
          "start": 36.38,
          "end": 36.56
        },
        {
          "word": "have",
          "start": 36.56,
          "end": 36.72
        },
        {
          "word": "a",
          "start": 36.72,
          "end": 37.09
        },
        {
          "word": "milkshake.",
          "start": 37.09,
          "end": 37.46
        }
      ]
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
      "wordTimings": [
        {
          "word": "I'll",
          "start": 37.98,
          "end": 38.32
        },
        {
          "word": "have",
          "start": 38.32,
          "end": 38.4
        },
        {
          "word": "an",
          "start": 38.4,
          "end": 38.64
        },
        {
          "word": "orange",
          "start": 38.64,
          "end": 39.04
        },
        {
          "word": "juice.",
          "start": 39.04,
          "end": 39.94
        }
      ]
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
      "wordTimings": [
        {
          "word": "Great!",
          "start": 40.06,
          "end": 40.64
        },
        {
          "word": "I'll",
          "start": 40.64,
          "end": 40.96
        },
        {
          "word": "be",
          "start": 40.96,
          "end": 41.12
        },
        {
          "word": "right",
          "start": 41.12,
          "end": 41.61
        },
        {
          "word": "back.",
          "start": 41.61,
          "end": 42.09
        }
      ]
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
      "wordTimings": [
        {
          "word": "Are",
          "start": 51.82,
          "end": 52.16
        },
        {
          "word": "you",
          "start": 52.16,
          "end": 52.32
        },
        {
          "word": "ready",
          "start": 52.32,
          "end": 52.48
        },
        {
          "word": "to",
          "start": 52.48,
          "end": 52.64
        },
        {
          "word": "order?",
          "start": 52.64,
          "end": 53.38
        }
      ]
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
      "wordTimings": [
        {
          "word": "Yes,",
          "start": 53.5,
          "end": 53.92
        },
        {
          "word": "we",
          "start": 53.92,
          "end": 54.24
        },
        {
          "word": "are.",
          "start": 54.24,
          "end": 55.04
        },
        {
          "word": "I'll",
          "start": 55.04,
          "end": 55.36
        },
        {
          "word": "have",
          "start": 55.36,
          "end": 55.52
        },
        {
          "word": "the",
          "start": 55.52,
          "end": 55.68
        },
        {
          "word": "grilled",
          "start": 55.68,
          "end": 56
        },
        {
          "word": "chicken",
          "start": 56,
          "end": 56.32
        },
        {
          "word": "and",
          "start": 56.32,
          "end": 56.48
        },
        {
          "word": "a",
          "start": 56.48,
          "end": 56.72
        },
        {
          "word": "salad.",
          "start": 56.72,
          "end": 57.22
        }
      ]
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
      "wordTimings": [
        {
          "word": "Would",
          "start": 57.34,
          "end": 57.52
        },
        {
          "word": "you",
          "start": 57.52,
          "end": 57.6
        },
        {
          "word": "like",
          "start": 57.6,
          "end": 57.76
        },
        {
          "word": "a",
          "start": 57.76,
          "end": 57.92
        },
        {
          "word": "starter,",
          "start": 57.92,
          "end": 58.56
        },
        {
          "word": "sir?",
          "start": 58.56,
          "end": 59.4
        }
      ]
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
      "wordTimings": [
        {
          "word": "Yes,",
          "start": 59.52,
          "end": 60
        },
        {
          "word": "I'd",
          "start": 60,
          "end": 60.24
        },
        {
          "word": "like",
          "start": 60.24,
          "end": 60.4
        },
        {
          "word": "the",
          "start": 60.4,
          "end": 60.64
        },
        {
          "word": "vegetable",
          "start": 60.64,
          "end": 61.12
        },
        {
          "word": "soup.",
          "start": 61.12,
          "end": 61.7
        }
      ]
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
      "wordTimings": [
        {
          "word": "For",
          "start": 61.82,
          "end": 62.08
        },
        {
          "word": "starter,",
          "start": 62.08,
          "end": 62.64
        },
        {
          "word": "I'd",
          "start": 62.64,
          "end": 62.96
        },
        {
          "word": "like",
          "start": 62.96,
          "end": 63.04
        },
        {
          "word": "the",
          "start": 63.04,
          "end": 63.28
        },
        {
          "word": "vegetable",
          "start": 63.28,
          "end": 63.8
        },
        {
          "word": "soup.",
          "start": 63.8,
          "end": 64.8
        },
        {
          "word": "For",
          "start": 64.8,
          "end": 64.96
        },
        {
          "word": "the",
          "start": 64.96,
          "end": 65.12
        },
        {
          "word": "main",
          "start": 65.12,
          "end": 65.36
        },
        {
          "word": "course,",
          "start": 65.36,
          "end": 66
        },
        {
          "word": "I'd",
          "start": 66,
          "end": 66.24
        },
        {
          "word": "like",
          "start": 66.24,
          "end": 66.4
        },
        {
          "word": "the",
          "start": 66.4,
          "end": 66.56
        },
        {
          "word": "grilled",
          "start": 66.56,
          "end": 66.96
        },
        {
          "word": "fish.",
          "start": 66.96,
          "end": 67.78
        }
      ]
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
      "wordTimings": [
        {
          "word": "I'll",
          "start": 67.9,
          "end": 68.16
        },
        {
          "word": "have",
          "start": 68.16,
          "end": 68.4
        },
        {
          "word": "the",
          "start": 68.4,
          "end": 68.64
        },
        {
          "word": "chicken",
          "start": 68.64,
          "end": 68.96
        },
        {
          "word": "soup",
          "start": 68.96,
          "end": 69.6
        },
        {
          "word": "and",
          "start": 69.6,
          "end": 69.8
        },
        {
          "word": "a",
          "start": 69.8,
          "end": 70
        },
        {
          "word": "lasagna.",
          "start": 70,
          "end": 71.22
        }
      ]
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
      "wordTimings": [
        {
          "word": "I'll",
          "start": 71.34,
          "end": 71.52
        },
        {
          "word": "have",
          "start": 71.52,
          "end": 71.68
        },
        {
          "word": "the",
          "start": 71.68,
          "end": 71.84
        },
        {
          "word": "chicken",
          "start": 71.84,
          "end": 72.24
        },
        {
          "word": "soup,",
          "start": 72.24,
          "end": 72.72
        },
        {
          "word": "the",
          "start": 72.72,
          "end": 72.96
        },
        {
          "word": "grilled",
          "start": 72.96,
          "end": 73.36
        },
        {
          "word": "chicken",
          "start": 73.36,
          "end": 73.68
        },
        {
          "word": "and",
          "start": 73.68,
          "end": 73.92
        },
        {
          "word": "some",
          "start": 73.92,
          "end": 74.16
        },
        {
          "word": "salad.",
          "start": 74.16,
          "end": 74.98
        }
      ]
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
      "wordTimings": [
        {
          "word": "Excellent,",
          "start": 75.1,
          "end": 75.6
        },
        {
          "word": "I'll",
          "start": 75.6,
          "end": 75.92
        },
        {
          "word": "be",
          "start": 75.92,
          "end": 76.08
        },
        {
          "word": "right",
          "start": 76.08,
          "end": 76.32
        },
        {
          "word": "back.",
          "start": 76.32,
          "end": 77.36
        }
      ]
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
      "wordTimings": [
        {
          "word": "It",
          "start": 80.7,
          "end": 81.04
        },
        {
          "word": "smells",
          "start": 81.04,
          "end": 81.36
        },
        {
          "word": "so",
          "start": 81.36,
          "end": 81.6
        },
        {
          "word": "great!",
          "start": 81.6,
          "end": 82.34
        }
      ]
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
      "wordTimings": [
        {
          "word": "I",
          "start": 82.46,
          "end": 82.64
        },
        {
          "word": "am",
          "start": 82.64,
          "end": 82.8
        },
        {
          "word": "so",
          "start": 82.8,
          "end": 82.96
        },
        {
          "word": "hungry",
          "start": 82.96,
          "end": 83.28
        },
        {
          "word": "and",
          "start": 83.28,
          "end": 83.52
        },
        {
          "word": "I",
          "start": 83.52,
          "end": 83.68
        },
        {
          "word": "want",
          "start": 83.68,
          "end": 83.76
        },
        {
          "word": "to",
          "start": 83.76,
          "end": 83.92
        },
        {
          "word": "eat,",
          "start": 83.92,
          "end": 84.32
        },
        {
          "word": "but",
          "start": 84.32,
          "end": 84.56
        },
        {
          "word": "the",
          "start": 84.56,
          "end": 84.72
        },
        {
          "word": "soup",
          "start": 84.72,
          "end": 85.04
        },
        {
          "word": "is",
          "start": 85.04,
          "end": 85.2
        },
        {
          "word": "so",
          "start": 85.2,
          "end": 85.44
        },
        {
          "word": "hot,",
          "start": 85.44,
          "end": 86
        },
        {
          "word": "I",
          "start": 86,
          "end": 86.24
        },
        {
          "word": "can",
          "start": 86.24,
          "end": 86.4
        },
        {
          "word": "barely",
          "start": 86.4,
          "end": 86.8
        },
        {
          "word": "touch",
          "start": 86.8,
          "end": 87.04
        },
        {
          "word": "it.",
          "start": 87.04,
          "end": 87.38
        }
      ]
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
      "wordTimings": [
        {
          "word": "Wait",
          "start": 87.5,
          "end": 87.68
        },
        {
          "word": "for",
          "start": 87.68,
          "end": 87.84
        },
        {
          "word": "it",
          "start": 87.84,
          "end": 88
        },
        {
          "word": "to",
          "start": 88,
          "end": 88.16
        },
        {
          "word": "cool",
          "start": 88.16,
          "end": 88.4
        },
        {
          "word": "down",
          "start": 88.4,
          "end": 88.64
        },
        {
          "word": "before",
          "start": 88.64,
          "end": 88.96
        },
        {
          "word": "you",
          "start": 88.96,
          "end": 89.2
        },
        {
          "word": "eat",
          "start": 89.2,
          "end": 89.44
        },
        {
          "word": "it.",
          "start": 89.44,
          "end": 90.48
        }
      ]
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
      "wordTimings": [
        {
          "word": "The",
          "start": 94.86,
          "end": 95.2
        },
        {
          "word": "grilled",
          "start": 95.2,
          "end": 95.52
        },
        {
          "word": "chicken",
          "start": 95.52,
          "end": 95.84
        },
        {
          "word": "tastes",
          "start": 95.84,
          "end": 96.32
        },
        {
          "word": "delicious,",
          "start": 96.32,
          "end": 97.2
        },
        {
          "word": "doesn't",
          "start": 97.2,
          "end": 97.44
        },
        {
          "word": "it,",
          "start": 97.44,
          "end": 97.68
        },
        {
          "word": "Paul?",
          "start": 97.68,
          "end": 98.5
        }
      ]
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
      "wordTimings": [
        {
          "word": "Yes",
          "start": 98.62,
          "end": 98.8
        },
        {
          "word": "dad,",
          "start": 98.8,
          "end": 99.36
        },
        {
          "word": "it",
          "start": 99.36,
          "end": 99.6
        },
        {
          "word": "does,",
          "start": 99.6,
          "end": 99.76
        },
        {
          "word": "indeed.",
          "start": 99.76,
          "end": 100.8
        }
      ]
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
      "wordTimings": [
        {
          "word": "What",
          "start": 101.26,
          "end": 101.6
        },
        {
          "word": "about",
          "start": 101.6,
          "end": 101.84
        },
        {
          "word": "your",
          "start": 101.84,
          "end": 102.08
        },
        {
          "word": "lasagna,",
          "start": 102.08,
          "end": 102.64
        },
        {
          "word": "Amy?",
          "start": 102.64,
          "end": 103.78
        }
      ]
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
      "wordTimings": [
        {
          "word": "I",
          "start": 103.9,
          "end": 104.16
        },
        {
          "word": "love",
          "start": 104.16,
          "end": 104.4
        },
        {
          "word": "it,",
          "start": 104.4,
          "end": 104.8
        },
        {
          "word": "it's",
          "start": 104.8,
          "end": 105.12
        },
        {
          "word": "my",
          "start": 105.12,
          "end": 105.36
        },
        {
          "word": "favourite",
          "start": 105.36,
          "end": 105.68
        },
        {
          "word": "dish.",
          "start": 105.68,
          "end": 106.9
        }
      ]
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
      "wordTimings": [
        {
          "word": "Great!",
          "start": 107.02,
          "end": 108.02
        }
      ]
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
      "wordTimings": [
        {
          "word": "How's",
          "start": 108.14,
          "end": 108.4
        },
        {
          "word": "your",
          "start": 108.4,
          "end": 108.56
        },
        {
          "word": "fish,",
          "start": 108.56,
          "end": 108.88
        },
        {
          "word": "mom?",
          "start": 108.88,
          "end": 110.18
        }
      ]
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
      "wordTimings": [
        {
          "word": "It's",
          "start": 110.3,
          "end": 110.76
        },
        {
          "word": "excellent.",
          "start": 110.76,
          "end": 111.76
        },
        {
          "word": "I'm",
          "start": 111.76,
          "end": 112.08
        },
        {
          "word": "so",
          "start": 112.08,
          "end": 112.32
        },
        {
          "word": "glad",
          "start": 112.32,
          "end": 112.48
        },
        {
          "word": "we",
          "start": 112.48,
          "end": 112.72
        },
        {
          "word": "came",
          "start": 112.72,
          "end": 112.88
        },
        {
          "word": "to",
          "start": 112.88,
          "end": 113.12
        },
        {
          "word": "this",
          "start": 113.12,
          "end": 113.4
        },
        {
          "word": "restaurant.",
          "start": 113.4,
          "end": 114.34
        }
      ]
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
      "wordTimings": [
        {
          "word": "Could",
          "start": 114.46,
          "end": 115.28
        },
        {
          "word": "you",
          "start": 115.28,
          "end": 115.52
        },
        {
          "word": "please",
          "start": 115.52,
          "end": 115.84
        },
        {
          "word": "pass",
          "start": 115.84,
          "end": 116.16
        },
        {
          "word": "me",
          "start": 116.16,
          "end": 116.32
        },
        {
          "word": "the",
          "start": 116.32,
          "end": 116.56
        },
        {
          "word": "salt,",
          "start": 116.56,
          "end": 116.88
        },
        {
          "word": "Paul?",
          "start": 116.88,
          "end": 117.86
        }
      ]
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
      "wordTimings": [
        {
          "word": "Here",
          "start": 117.98,
          "end": 118.16
        },
        {
          "word": "you",
          "start": 118.16,
          "end": 118.32
        },
        {
          "word": "are,",
          "start": 118.32,
          "end": 118.56
        },
        {
          "word": "mom.",
          "start": 118.56,
          "end": 119.22
        }
      ]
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
      "wordTimings": [
        {
          "word": "Thank",
          "start": 119.34,
          "end": 119.8
        },
        {
          "word": "you.",
          "start": 119.8,
          "end": 120.25
        }
      ]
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
      "wordTimings": [
        {
          "word": "Did",
          "start": 130.06,
          "end": 130.4
        },
        {
          "word": "you",
          "start": 130.4,
          "end": 130.56
        },
        {
          "word": "enjoy",
          "start": 130.56,
          "end": 130.88
        },
        {
          "word": "your",
          "start": 130.88,
          "end": 131.08
        },
        {
          "word": "meal?",
          "start": 131.08,
          "end": 132.02
        }
      ]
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
      "wordTimings": [
        {
          "word": "Yes,",
          "start": 132.14,
          "end": 132.56
        },
        {
          "word": "it",
          "start": 132.56,
          "end": 132.8
        },
        {
          "word": "was",
          "start": 132.8,
          "end": 133.04
        },
        {
          "word": "wonderful,",
          "start": 133.04,
          "end": 133.76
        },
        {
          "word": "thank",
          "start": 133.76,
          "end": 134
        },
        {
          "word": "you.",
          "start": 134,
          "end": 134.74
        }
      ]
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
      "wordTimings": [
        {
          "word": "Would",
          "start": 134.86,
          "end": 134.96
        },
        {
          "word": "you",
          "start": 134.96,
          "end": 135.12
        },
        {
          "word": "like",
          "start": 135.12,
          "end": 135.36
        },
        {
          "word": "something",
          "start": 135.36,
          "end": 135.6
        },
        {
          "word": "for",
          "start": 135.6,
          "end": 135.84
        },
        {
          "word": "dessert?",
          "start": 135.84,
          "end": 136.82
        }
      ]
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
      "wordTimings": [
        {
          "word": "Yes,",
          "start": 136.94,
          "end": 137.44
        },
        {
          "word": "for",
          "start": 137.44,
          "end": 137.76
        },
        {
          "word": "dessert,",
          "start": 137.76,
          "end": 138.32
        },
        {
          "word": "I'll",
          "start": 138.32,
          "end": 138.64
        },
        {
          "word": "have",
          "start": 138.64,
          "end": 138.8
        },
        {
          "word": "ice",
          "start": 138.8,
          "end": 139.12
        },
        {
          "word": "cream",
          "start": 139.12,
          "end": 139.44
        },
        {
          "word": "please.",
          "start": 139.44,
          "end": 140.5
        }
      ]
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
      "wordTimings": [
        {
          "word": "I'll",
          "start": 140.62,
          "end": 140.88
        },
        {
          "word": "have",
          "start": 140.88,
          "end": 141.12
        },
        {
          "word": "the",
          "start": 141.12,
          "end": 141.44
        },
        {
          "word": "chocolate",
          "start": 141.44,
          "end": 141.92
        },
        {
          "word": "cake.",
          "start": 141.92,
          "end": 142.58
        }
      ]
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
      "wordTimings": [
        {
          "word": "I'll",
          "start": 142.7,
          "end": 142.96
        },
        {
          "word": "have",
          "start": 142.96,
          "end": 143.12
        },
        {
          "word": "ice",
          "start": 143.12,
          "end": 143.44
        },
        {
          "word": "cream.",
          "start": 143.44,
          "end": 144.18
        }
      ]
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
      "wordTimings": [
        {
          "word": "I'll",
          "start": 144.3,
          "end": 144.48
        },
        {
          "word": "have",
          "start": 144.48,
          "end": 144.64
        },
        {
          "word": "the",
          "start": 144.64,
          "end": 144.88
        },
        {
          "word": "cheesecake,",
          "start": 144.88,
          "end": 145.52
        },
        {
          "word": "please.",
          "start": 145.52,
          "end": 146.56
        }
      ]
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
      "wordTimings": [
        {
          "word": "Everything",
          "start": 147.98,
          "end": 148.48
        },
        {
          "word": "looks",
          "start": 148.48,
          "end": 148.92
        },
        {
          "word": "great!",
          "start": 148.92,
          "end": 149.92
        },
        {
          "word": "Let's",
          "start": 149.92,
          "end": 150.24
        },
        {
          "word": "eat",
          "start": 150.24,
          "end": 150.4
        },
        {
          "word": "the",
          "start": 150.4,
          "end": 150.64
        },
        {
          "word": "desserts!",
          "start": 150.64,
          "end": 151.68
        }
      ]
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
      "wordTimings": [
        {
          "word": "Dad,",
          "start": 152.86,
          "end": 153.6
        },
        {
          "word": "I'm",
          "start": 153.6,
          "end": 153.84
        },
        {
          "word": "thirsty.",
          "start": 153.84,
          "end": 154.56
        },
        {
          "word": "I",
          "start": 154.56,
          "end": 154.8
        },
        {
          "word": "would",
          "start": 154.8,
          "end": 154.96
        },
        {
          "word": "like",
          "start": 154.96,
          "end": 155.12
        },
        {
          "word": "to",
          "start": 155.12,
          "end": 155.28
        },
        {
          "word": "drink",
          "start": 155.28,
          "end": 155.6
        },
        {
          "word": "some",
          "start": 155.6,
          "end": 155.84
        },
        {
          "word": "water.",
          "start": 155.84,
          "end": 156.66
        }
      ]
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
      "wordTimings": [
        {
          "word": "Excuse",
          "start": 156.78,
          "end": 157.16
        },
        {
          "word": "me!",
          "start": 157.16,
          "end": 158.1
        }
      ]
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
      "wordTimings": [
        {
          "word": "Yes,",
          "start": 158.22,
          "end": 158.48
        },
        {
          "word": "sir,",
          "start": 158.48,
          "end": 158.96
        },
        {
          "word": "how",
          "start": 158.96,
          "end": 159.12
        },
        {
          "word": "can",
          "start": 159.12,
          "end": 159.36
        },
        {
          "word": "I",
          "start": 159.36,
          "end": 159.52
        },
        {
          "word": "help",
          "start": 159.52,
          "end": 159.68
        },
        {
          "word": "you?",
          "start": 159.68,
          "end": 160.34
        }
      ]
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
      "wordTimings": [
        {
          "word": "Could",
          "start": 160.46,
          "end": 160.64
        },
        {
          "word": "you",
          "start": 160.64,
          "end": 160.88
        },
        {
          "word": "bring",
          "start": 160.88,
          "end": 161.04
        },
        {
          "word": "my",
          "start": 161.04,
          "end": 161.36
        },
        {
          "word": "son",
          "start": 161.36,
          "end": 161.52
        },
        {
          "word": "a",
          "start": 161.52,
          "end": 161.76
        },
        {
          "word": "glass",
          "start": 161.76,
          "end": 162
        },
        {
          "word": "of",
          "start": 162,
          "end": 162.24
        },
        {
          "word": "water,",
          "start": 162.24,
          "end": 162.64
        },
        {
          "word": "please?",
          "start": 162.64,
          "end": 163.46
        }
      ]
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
      "wordTimings": [
        {
          "word": "Yes,",
          "start": 163.58,
          "end": 164.08
        },
        {
          "word": "of",
          "start": 164.08,
          "end": 164.32
        },
        {
          "word": "course!",
          "start": 164.32,
          "end": 164.98
        }
      ]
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
      "wordTimings": [
        {
          "word": "Thank",
          "start": 165.1,
          "end": 166.2
        },
        {
          "word": "you.",
          "start": 166.2,
          "end": 167.14
        }
      ]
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
      "wordTimings": [
        {
          "word": "Can",
          "start": 167.26,
          "end": 167.44
        },
        {
          "word": "I",
          "start": 167.44,
          "end": 167.6
        },
        {
          "word": "bring",
          "start": 167.6,
          "end": 167.76
        },
        {
          "word": "you",
          "start": 167.76,
          "end": 168
        },
        {
          "word": "anything",
          "start": 168,
          "end": 168.32
        },
        {
          "word": "else?",
          "start": 168.32,
          "end": 169.14
        }
      ]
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
      "wordTimings": [
        {
          "word": "No,",
          "start": 169.26,
          "end": 169.76
        },
        {
          "word": "thank",
          "start": 169.76,
          "end": 170
        },
        {
          "word": "you,",
          "start": 170,
          "end": 170.4
        },
        {
          "word": "just",
          "start": 170.4,
          "end": 170.64
        },
        {
          "word": "the",
          "start": 170.64,
          "end": 170.88
        },
        {
          "word": "bill.",
          "start": 170.88,
          "end": 171.54
        }
      ]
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
      "wordTimings": [
        {
          "word": "Ok",
          "start": 171.66,
          "end": 172
        },
        {
          "word": "sir.",
          "start": 172,
          "end": 172.64
        },
        {
          "word": "I'll",
          "start": 172.64,
          "end": 172.88
        },
        {
          "word": "be",
          "start": 172.88,
          "end": 173.04
        },
        {
          "word": "right",
          "start": 173.04,
          "end": 173.28
        },
        {
          "word": "back",
          "start": 173.28,
          "end": 173.44
        },
        {
          "word": "with",
          "start": 173.44,
          "end": 173.68
        },
        {
          "word": "the",
          "start": 173.68,
          "end": 173.84
        },
        {
          "word": "bill.",
          "start": 173.84,
          "end": 174.88
        }
      ]
    },
    {
      "orderIndex": 54,
      "startTime": 184.88,
      "endTime": 187.11,
      "text": "May I take your order?",
      "translationVi": "Tôi có thể nhận gọi món của bạn chưa?",
      "ipaUs": "/meɪ aɪ teɪk jʊər ˈɔrdər/",
      "properNouns": [],
      "keywords": [
        "take your order"
      ],
      "explanationAi": "Mẫu câu lịch sự thường được nhân viên phục vụ dùng để hỏi khách khi gọi món.",
      "tokenCount": 5,
      "wordTimings": [
        {
          "word": "May",
          "start": 184.88,
          "end": 185.225
        },
        {
          "word": "I",
          "start": 185.225,
          "end": 185.363
        },
        {
          "word": "take",
          "start": 185.363,
          "end": 185.823
        },
        {
          "word": "your",
          "start": 185.823,
          "end": 186.282
        },
        {
          "word": "order?",
          "start": 186.282,
          "end": 187.11
        }
      ]
    },
    {
      "orderIndex": 55,
      "startTime": 187.2,
      "endTime": 190.07,
      "text": "Yes, I'd like a hamburger, French fries, and a salad,",
      "translationVi": "Vâng, tôi muốn một chiếc bánh hamburger, khoai tây chiên và một đĩa salad,",
      "ipaUs": "/jɛs aɪd laɪk ə ˈhæmbɜrɡər frɛntʃ fraɪz ænd ə ˈsæləd/",
      "properNouns": [
        "French"
      ],
      "keywords": [
        "hamburger",
        "French fries",
        "salad"
      ],
      "explanationAi": "Cấu trúc 'I'd like' là cách nói rút gọn lịch sự của 'I would like' dùng để yêu cầu hoặc gọi món.",
      "tokenCount": 10,
      "wordTimings": [
        {
          "word": "Yes,",
          "start": 187.2,
          "end": 187.473
        },
        {
          "word": "I'd",
          "start": 187.473,
          "end": 187.603
        },
        {
          "word": "like",
          "start": 187.603,
          "end": 187.862
        },
        {
          "word": "a",
          "start": 187.862,
          "end": 187.94
        },
        {
          "word": "hamburger,",
          "start": 187.94,
          "end": 188.603
        },
        {
          "word": "French",
          "start": 188.603,
          "end": 188.992
        },
        {
          "word": "fries,",
          "start": 188.992,
          "end": 189.395
        },
        {
          "word": "and",
          "start": 189.395,
          "end": 189.59
        },
        {
          "word": "a",
          "start": 189.59,
          "end": 189.667
        },
        {
          "word": "salad,",
          "start": 189.667,
          "end": 190.07
        }
      ]
    },
    {
      "orderIndex": 56,
      "startTime": 190.16,
      "endTime": 192.87,
      "text": "please. Anything else?",
      "translationVi": "làm ơn. Bạn có dùng thêm gì nữa không?",
      "ipaUs": "/pliz ˈɛniˌθɪŋ ɛls/",
      "properNouns": [],
      "keywords": [
        "Anything else"
      ],
      "explanationAi": "Cụm từ 'Anything else?' dùng để hỏi xem khách hàng có muốn gọi thêm món nào khác không.",
      "tokenCount": 3,
      "wordTimings": [
        {
          "word": "please.",
          "start": 190.16,
          "end": 191.152
        },
        {
          "word": "Anything",
          "start": 191.152,
          "end": 192.12
        },
        {
          "word": "else?",
          "start": 192.12,
          "end": 192.87
        }
      ]
    },
    {
      "orderIndex": 57,
      "startTime": 192.96,
      "endTime": 195.43,
      "text": "A Coke, please.",
      "translationVi": "Cho một ly Coca nhé.",
      "ipaUs": "/ə koʊk pliz/",
      "properNouns": [],
      "keywords": [
        "Coke"
      ],
      "explanationAi": "'Coke' là từ viết tắt phổ biến trong văn hóa Mỹ để chỉ nước ngọt Coca-Cola.",
      "tokenCount": 3,
      "wordTimings": [
        {
          "word": "A",
          "start": 192.96,
          "end": 193.163
        },
        {
          "word": "Coke,",
          "start": 193.163,
          "end": 194.043
        },
        {
          "word": "please.",
          "start": 194.043,
          "end": 195.43
        }
      ]
    },
    {
      "orderIndex": 58,
      "startTime": 195.52,
      "endTime": 198.87,
      "text": "For here to go for here.",
      "translationVi": "Dùng ở đây hay mang đi? Dùng ở đây.",
      "ipaUs": "/fɔr hɪr tu ɡoʊ fɔr hɪr/",
      "properNouns": [],
      "keywords": [
        "For here",
        "to go"
      ],
      "explanationAi": "Phân biệt hai hình thức quen thuộc khi gọi đồ ăn nhanh: 'for here' (ăn tại quán) và 'to go' (mang đi).",
      "tokenCount": 6,
      "wordTimings": [
        {
          "word": "For",
          "start": 195.52,
          "end": 196.018
        },
        {
          "word": "here",
          "start": 196.018,
          "end": 196.681
        },
        {
          "word": "to",
          "start": 196.681,
          "end": 197.013
        },
        {
          "word": "go",
          "start": 197.013,
          "end": 197.344
        },
        {
          "word": "for",
          "start": 197.344,
          "end": 197.842
        },
        {
          "word": "here.",
          "start": 197.842,
          "end": 198.87
        }
      ]
    },
    {
      "orderIndex": 59,
      "startTime": 198.96,
      "endTime": 200.67,
      "text": "It cost $6.",
      "translationVi": "Nó có giá 6 đô la.",
      "ipaUs": "/ɪt kɔst sɪks ˈdɑlərz/",
      "properNouns": [],
      "keywords": [
        "cost"
      ],
      "explanationAi": "Động từ 'cost' được dùng để nói về giá tiền của một sản phẩm hoặc dịch vụ.",
      "tokenCount": 3,
      "wordTimings": [
        {
          "word": "It",
          "start": 198.96,
          "end": 199.332
        },
        {
          "word": "cost",
          "start": 199.332,
          "end": 200.075
        },
        {
          "word": "$6.",
          "start": 200.075,
          "end": 200.67
        }
      ]
    },
    {
      "orderIndex": 60,
      "startTime": 200.76,
      "endTime": 203.19,
      "text": "Here you are.",
      "translationVi": "Của bạn đây.",
      "ipaUs": "/hɪr ju ɑr/",
      "properNouns": [],
      "keywords": [
        "Here you are"
      ],
      "explanationAi": "Cụm giao tiếp thông dụng khi đưa một vật gì đó cho người khác.",
      "tokenCount": 3,
      "wordTimings": [
        {
          "word": "Here",
          "start": 200.76,
          "end": 201.557
        },
        {
          "word": "you",
          "start": 201.557,
          "end": 202.154
        },
        {
          "word": "are.",
          "start": 202.154,
          "end": 203.19
        }
      ]
    },
    {
      "orderIndex": 61,
      "startTime": 203.28,
      "endTime": 204.23,
      "text": "Thank you.",
      "translationVi": "Cảm ơn bạn.",
      "ipaUs": "/θæŋk ju/",
      "properNouns": [],
      "keywords": [
        "Thank you"
      ],
      "explanationAi": "Câu cảm ơn cơ bản và lịch sự trong mọi tình huống giao tiếp.",
      "tokenCount": 2,
      "wordTimings": [
        {
          "word": "Thank",
          "start": 203.28,
          "end": 203.746
        },
        {
          "word": "you.",
          "start": 203.746,
          "end": 204.23
        }
      ]
    },
    {
      "orderIndex": 62,
      "startTime": 204.32,
      "endTime": 205.91,
      "text": "And here's your order.",
      "translationVi": "Và đây là đơn hàng của bạn.",
      "ipaUs": "/ænd hɪrz jʊər ˈɔrdər/",
      "properNouns": [],
      "keywords": [
        "your order"
      ],
      "explanationAi": "Câu nói của nhân viên khi mang đồ ăn đến bàn hoặc giao đồ cho khách.",
      "tokenCount": 4,
      "wordTimings": [
        {
          "word": "And",
          "start": 204.32,
          "end": 204.568
        },
        {
          "word": "here's",
          "start": 204.568,
          "end": 204.983
        },
        {
          "word": "your",
          "start": 204.983,
          "end": 205.314
        },
        {
          "word": "order.",
          "start": 205.314,
          "end": 205.91
        }
      ]
    },
    {
      "orderIndex": 63,
      "startTime": 206,
      "endTime": 209.32,
      "text": "Thank you.",
      "translationVi": "Cảm ơn bạn.",
      "ipaUs": "/θæŋk ju/",
      "properNouns": [],
      "keywords": [
        "Thank you"
      ],
      "explanationAi": "Lời cảm ơn khi nhận được món ăn từ nhân viên.",
      "tokenCount": 2,
      "wordTimings": [
        {
          "word": "Thank",
          "start": 206,
          "end": 207.627
        },
        {
          "word": "you.",
          "start": 207.627,
          "end": 209.32
        }
      ]
    },
    {
      "orderIndex": 64,
      "startTime": 209.84,
      "endTime": 211.83,
      "text": "Hi. What will you have?",
      "translationVi": "Xin chào. Bạn sẽ dùng gì?",
      "ipaUs": "/haɪ wʌt wɪl ju hæv/",
      "properNouns": [],
      "keywords": [
        "What will you have"
      ],
      "explanationAi": "Một cách hỏi khác của nhân viên để bắt đầu nhận order từ khách hàng.",
      "tokenCount": 5,
      "wordTimings": [
        {
          "word": "Hi.",
          "start": 209.84,
          "end": 210.231
        },
        {
          "word": "What",
          "start": 210.231,
          "end": 210.603
        },
        {
          "word": "will",
          "start": 210.603,
          "end": 210.974
        },
        {
          "word": "you",
          "start": 210.974,
          "end": 211.253
        },
        {
          "word": "have?",
          "start": 211.253,
          "end": 211.83
        }
      ]
    },
    {
      "orderIndex": 65,
      "startTime": 211.92,
      "endTime": 215.91,
      "text": "Hi, I'll have a double cheeseburger with fries, please.",
      "translationVi": "Xin chào, cho tôi một chiếc bánh burger phô mai đôi kèm khoai tây chiên nhé.",
      "ipaUs": "/haɪ aɪl hæv ə ˈdʌbəl ˈtʃizˌbɜrɡər wɪð fraɪz pliz/",
      "properNouns": [],
      "keywords": [
        "double cheeseburger",
        "fries"
      ],
      "explanationAi": "Cấu trúc 'I'll have' (I will have) thường được dùng để gọi món ăn trực tiếp tại quán.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "Hi,",
          "start": 211.92,
          "end": 212.187
        },
        {
          "word": "I'll",
          "start": 212.187,
          "end": 212.438
        },
        {
          "word": "have",
          "start": 212.438,
          "end": 212.771
        },
        {
          "word": "a",
          "start": 212.771,
          "end": 212.872
        },
        {
          "word": "double",
          "start": 212.872,
          "end": 213.372
        },
        {
          "word": "cheeseburger",
          "start": 213.372,
          "end": 214.374
        },
        {
          "word": "with",
          "start": 214.374,
          "end": 214.708
        },
        {
          "word": "fries,",
          "start": 214.708,
          "end": 215.226
        },
        {
          "word": "please.",
          "start": 215.226,
          "end": 215.91
        }
      ]
    },
    {
      "orderIndex": 66,
      "startTime": 216,
      "endTime": 218.63,
      "text": "Would you like your cheeseburger with everything on it?",
      "translationVi": "Bạn có muốn bỏ đầy đủ các loại rau gia vị vào bánh burger phô mai không?",
      "ipaUs": "/wʊd ju laɪk jʊər ˈtʃizˌbɜrɡər wɪð ˈɛvriˌθɪŋ ɑn ɪt/",
      "properNouns": [],
      "keywords": [
        "with everything on it"
      ],
      "explanationAi": "Cụm từ 'with everything on it' nghĩa là cho tất cả các loại rau củ, sốt truyền thống kèm theo vào món ăn.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "Would",
          "start": 216,
          "end": 216.273
        },
        {
          "word": "you",
          "start": 216.273,
          "end": 216.437
        },
        {
          "word": "like",
          "start": 216.437,
          "end": 216.655
        },
        {
          "word": "your",
          "start": 216.655,
          "end": 216.873
        },
        {
          "word": "cheeseburger",
          "start": 216.873,
          "end": 217.528
        },
        {
          "word": "with",
          "start": 217.528,
          "end": 217.746
        },
        {
          "word": "everything",
          "start": 217.746,
          "end": 218.292
        },
        {
          "word": "on",
          "start": 218.292,
          "end": 218.401
        },
        {
          "word": "it?",
          "start": 218.401,
          "end": 218.63
        }
      ]
    },
    {
      "orderIndex": 67,
      "startTime": 218.72,
      "endTime": 220.31,
      "text": "No onions, please.",
      "translationVi": "Đừng cho hành tây nhé.",
      "ipaUs": "/noʊ ˈʌnjənz pliz/",
      "properNouns": [],
      "keywords": [
        "No onions"
      ],
      "explanationAi": "Cách diễn đạt ngắn gọn khi bạn muốn loại bỏ một thành phần nào đó trong món ăn.",
      "tokenCount": 3,
      "wordTimings": [
        {
          "word": "No",
          "start": 218.72,
          "end": 218.903
        },
        {
          "word": "onions,",
          "start": 218.903,
          "end": 219.561
        },
        {
          "word": "please.",
          "start": 219.561,
          "end": 220.31
        }
      ]
    },
    {
      "orderIndex": 68,
      "startTime": 220.4,
      "endTime": 222.39,
      "text": "Would you like anything to drink?",
      "translationVi": "Bạn có muốn dùng thêm đồ uống gì không?",
      "ipaUs": "/wʊd ju laɪk ˈɛniˌθɪŋ tu drɪŋk/",
      "properNouns": [],
      "keywords": [
        "anything to drink"
      ],
      "explanationAi": "Câu hỏi tiêu chuẩn của nhân viên phục vụ để gợi ý khách gọi thêm nước uống.",
      "tokenCount": 6,
      "wordTimings": [
        {
          "word": "Would",
          "start": 220.4,
          "end": 220.741
        },
        {
          "word": "you",
          "start": 220.741,
          "end": 220.945
        },
        {
          "word": "like",
          "start": 220.945,
          "end": 221.218
        },
        {
          "word": "anything",
          "start": 221.218,
          "end": 221.763
        },
        {
          "word": "to",
          "start": 221.763,
          "end": 221.899
        },
        {
          "word": "drink?",
          "start": 221.899,
          "end": 222.39
        }
      ]
    },
    {
      "orderIndex": 69,
      "startTime": 222.48,
      "endTime": 225.51,
      "text": "Yes. A bottle of mineral water, please.",
      "translationVi": "Vâng. Cho một chai nước khoáng nhé.",
      "ipaUs": "/jɛs ə ˈbɑtəl ʌv ˈmɪnərəl ˈwɔtər pliz/",
      "properNouns": [],
      "keywords": [
        "mineral water"
      ],
      "explanationAi": "Cụm từ 'mineral water' chỉ nước khoáng đóng chai.",
      "tokenCount": 7,
      "wordTimings": [
        {
          "word": "Yes.",
          "start": 222.48,
          "end": 222.92
        },
        {
          "word": "A",
          "start": 222.92,
          "end": 223.022
        },
        {
          "word": "bottle",
          "start": 223.022,
          "end": 223.529
        },
        {
          "word": "of",
          "start": 223.529,
          "end": 223.699
        },
        {
          "word": "mineral",
          "start": 223.699,
          "end": 224.291
        },
        {
          "word": "water,",
          "start": 224.291,
          "end": 224.816
        },
        {
          "word": "please.",
          "start": 224.816,
          "end": 225.51
        }
      ]
    },
    {
      "orderIndex": 70,
      "startTime": 225.6,
      "endTime": 226.15,
      "text": "Is that",
      "translationVi": "Đó là...",
      "ipaUs": "/ɪz ðæt/",
      "properNouns": [],
      "keywords": [
        "Is that"
      ],
      "explanationAi": "Phần câu bị ngắt quãng khi người nói đang kiểm tra lại đơn hàng.",
      "tokenCount": 2,
      "wordTimings": [
        {
          "word": "Is",
          "start": 225.6,
          "end": 225.783
        },
        {
          "word": "that",
          "start": 225.783,
          "end": 226.15
        }
      ]
    },
    {
      "orderIndex": 71,
      "startTime": 226.24,
      "endTime": 228.71,
      "text": "it? Yes, that's it.",
      "translationVi": "tất cả phải không? Vâng, chỉ vậy thôi.",
      "ipaUs": "/ɪt jɛs ðæts ɪt/",
      "properNouns": [],
      "keywords": [
        "that's it"
      ],
      "explanationAi": "Cụm 'That's it' xác nhận rằng bạn không gọi thêm gì nữa và đã hoàn tất yêu cầu.",
      "tokenCount": 4,
      "wordTimings": [
        {
          "word": "it?",
          "start": 226.24,
          "end": 226.829
        },
        {
          "word": "Yes,",
          "start": 226.829,
          "end": 227.419
        },
        {
          "word": "that's",
          "start": 227.419,
          "end": 228.121
        },
        {
          "word": "it.",
          "start": 228.121,
          "end": 228.71
        }
      ]
    },
    {
      "orderIndex": 72,
      "startTime": 228.8,
      "endTime": 230.31,
      "text": "For hero to go.",
      "translationVi": "Dùng ở đây hay mang đi?",
      "ipaUs": "/fɔːr ˈhɪr ɔːr tuː ˈɡoʊ/",
      "properNouns": [],
      "keywords": [
        "to go",
        "here"
      ],
      "explanationAi": "Cụm từ quen thuộc 'to go' dùng khi gọi đồ ăn mang đi tại các quán ăn hoặc nhà hàng.",
      "tokenCount": 4,
      "wordTimings": [
        {
          "word": "For",
          "start": 228.8,
          "end": 229.143
        },
        {
          "word": "hero",
          "start": 229.143,
          "end": 229.601
        },
        {
          "word": "to",
          "start": 229.601,
          "end": 229.83
        },
        {
          "word": "go.",
          "start": 229.83,
          "end": 230.31
        }
      ]
    },
    {
      "orderIndex": 73,
      "startTime": 230.4,
      "endTime": 231.75,
      "text": "To go.",
      "translationVi": "Mang đi.",
      "ipaUs": "/tuː ˈɡoʊ/",
      "properNouns": [],
      "keywords": [
        "to go"
      ],
      "explanationAi": "Câu trả lời ngắn gọn xác nhận mang đồ ăn đi thay vì dùng tại chỗ.",
      "tokenCount": 2,
      "wordTimings": [
        {
          "word": "To",
          "start": 230.4,
          "end": 230.835
        },
        {
          "word": "go.",
          "start": 230.835,
          "end": 231.75
        }
      ]
    },
    {
      "orderIndex": 74,
      "startTime": 231.84,
      "endTime": 234.55,
      "text": "It cost $7.25.",
      "translationVi": "Nó có giá 7,25 đô la.",
      "ipaUs": "/ɪt kɔːsts ˈsɛvən dɑːlərənd ˈtwɛnti ˈfaɪv sɛnts/",
      "properNouns": [],
      "keywords": [
        "cost"
      ],
      "explanationAi": "Cách nói giá tiền trong tiếng Anh, chú ý phát âm số tiền có phần đô la và xu.",
      "tokenCount": 3,
      "wordTimings": [
        {
          "word": "It",
          "start": 231.84,
          "end": 232.324
        },
        {
          "word": "cost",
          "start": 232.324,
          "end": 233.292
        },
        {
          "word": "$7.25.",
          "start": 233.292,
          "end": 234.55
        }
      ]
    },
    {
      "orderIndex": 75,
      "startTime": 234.64,
      "endTime": 236.31,
      "text": "Here you are.",
      "translationVi": "Của bạn đây.",
      "ipaUs": "/hɪr juː ɑːr/",
      "properNouns": [],
      "keywords": [
        "Here you are"
      ],
      "explanationAi": "Câu giao tiếp lịch sự khi đưa đồ hoặc tiền cho ai đó.",
      "tokenCount": 3,
      "wordTimings": [
        {
          "word": "Here",
          "start": 234.64,
          "end": 235.188
        },
        {
          "word": "you",
          "start": 235.188,
          "end": 235.598
        },
        {
          "word": "are.",
          "start": 235.598,
          "end": 236.31
        }
      ]
    },
    {
      "orderIndex": 76,
      "startTime": 236.4,
      "endTime": 237.83,
      "text": "Here is your order.",
      "translationVi": "Đơn hàng của bạn đây.",
      "ipaUs": "/hɪr ɪz jʊər ˈɔːrdər/",
      "properNouns": [],
      "keywords": [
        "order"
      ],
      "explanationAi": "Nhân viên phục vụ dùng câu này khi mang đồ ăn đến bàn cho khách.",
      "tokenCount": 4,
      "wordTimings": [
        {
          "word": "Here",
          "start": 236.4,
          "end": 236.733
        },
        {
          "word": "is",
          "start": 236.733,
          "end": 236.899
        },
        {
          "word": "your",
          "start": 236.899,
          "end": 237.231
        },
        {
          "word": "order.",
          "start": 237.231,
          "end": 237.83
        }
      ]
    },
    {
      "orderIndex": 77,
      "startTime": 237.92,
      "endTime": 240.55,
      "text": "Thank you.",
      "translationVi": "Cảm ơn bạn.",
      "ipaUs": "/θæŋk juː/",
      "properNouns": [],
      "keywords": [
        "Thank you"
      ],
      "explanationAi": "Lời cảm ơn lịch sự cơ bản trong mọi tình huống giao tiếp.",
      "tokenCount": 2,
      "wordTimings": [
        {
          "word": "Thank",
          "start": 237.92,
          "end": 239.209
        },
        {
          "word": "you.",
          "start": 239.209,
          "end": 240.55
        }
      ]
    },
    {
      "orderIndex": 78,
      "startTime": 240.64,
      "endTime": 241.91,
      "text": "How's your food?",
      "translationVi": "Đồ ăn của bạn thế nào?",
      "ipaUs": "/haʊz jʊər fuːd/",
      "properNouns": [],
      "keywords": [
        "food"
      ],
      "explanationAi": "Câu hỏi thăm dò ý kiến của thực khách về món ăn họ đã gọi.",
      "tokenCount": 3,
      "wordTimings": [
        {
          "word": "How's",
          "start": 240.64,
          "end": 240.998
        },
        {
          "word": "your",
          "start": 240.998,
          "end": 241.355
        },
        {
          "word": "food?",
          "start": 241.355,
          "end": 241.91
        }
      ]
    },
    {
      "orderIndex": 79,
      "startTime": 242,
      "endTime": 245.11,
      "text": "The taco is very spicy, but I really like it.",
      "translationVi": "Món taco rất cay, nhưng tôi thực sự rất thích nó.",
      "ipaUs": "/ðə ˈtɑːkoʊ ɪz ˈvɛri ˈspaɪsi, bʌt aɪ ˈrɪəli laɪk ɪt/",
      "properNouns": [],
      "keywords": [
        "taco",
        "spicy"
      ],
      "explanationAi": "Dùng liên từ 'but' để nối hai ý trái ngược nhau: món ăn cay nhưng vẫn thích.",
      "tokenCount": 10,
      "wordTimings": [
        {
          "word": "The",
          "start": 242,
          "end": 242.248
        },
        {
          "word": "taco",
          "start": 242.248,
          "end": 242.579
        },
        {
          "word": "is",
          "start": 242.579,
          "end": 242.744
        },
        {
          "word": "very",
          "start": 242.744,
          "end": 243.075
        },
        {
          "word": "spicy,",
          "start": 243.075,
          "end": 243.588
        },
        {
          "word": "but",
          "start": 243.588,
          "end": 243.836
        },
        {
          "word": "I",
          "start": 243.836,
          "end": 243.935
        },
        {
          "word": "really",
          "start": 243.935,
          "end": 244.432
        },
        {
          "word": "like",
          "start": 244.432,
          "end": 244.763
        },
        {
          "word": "it.",
          "start": 244.763,
          "end": 245.11
        }
      ]
    },
    {
      "orderIndex": 80,
      "startTime": 245.2,
      "endTime": 246.95,
      "text": "What about your hamburger?",
      "translationVi": "Còn bánh hamburger của bạn thì sao?",
      "ipaUs": "/wʌt əˈbaʊt jʊər ˈhæmbɜːrɡər/",
      "properNouns": [],
      "keywords": [
        "hamburger"
      ],
      "explanationAi": "Cấu trúc 'What about...?' dùng để chuyển hướng câu hỏi sang người hoặc vật khác.",
      "tokenCount": 4,
      "wordTimings": [
        {
          "word": "What",
          "start": 245.2,
          "end": 245.489
        },
        {
          "word": "about",
          "start": 245.489,
          "end": 245.851
        },
        {
          "word": "your",
          "start": 245.851,
          "end": 246.14
        },
        {
          "word": "hamburger?",
          "start": 246.14,
          "end": 246.95
        }
      ]
    },
    {
      "orderIndex": 81,
      "startTime": 247.04,
      "endTime": 248.67,
      "text": "My hamburger has a sweet",
      "translationVi": "Bánh hamburger của tôi có vị ngọt",
      "ipaUs": "/maɪ ˈhæmbɜːrɡər hæz ə swiːt/",
      "properNouns": [],
      "keywords": [
        "sweet"
      ],
      "explanationAi": "Câu mở đầu mô tả hương vị của chiếc bánh hamburger.",
      "tokenCount": 5,
      "wordTimings": [
        {
          "word": "My",
          "start": 247.04,
          "end": 247.201
        },
        {
          "word": "hamburger",
          "start": 247.201,
          "end": 247.928
        },
        {
          "word": "has",
          "start": 247.928,
          "end": 248.17
        },
        {
          "word": "a",
          "start": 248.17,
          "end": 248.267
        },
        {
          "word": "sweet",
          "start": 248.267,
          "end": 248.67
        }
      ]
    },
    {
      "orderIndex": 82,
      "startTime": 248.76,
      "endTime": 251.51,
      "text": "flavor. It's really yummy.",
      "translationVi": "hương vị. Nó thực sự rất ngon.",
      "ipaUs": "/ˈfleɪvər. ɪts ˈrɪəli ˈjʌmi/",
      "properNouns": [],
      "keywords": [
        "flavor",
        "yummy"
      ],
      "explanationAi": "Từ 'yummy' là cách nói thân mật, trẻ trung để khen đồ ăn ngon.",
      "tokenCount": 4,
      "wordTimings": [
        {
          "word": "flavor.",
          "start": 248.76,
          "end": 249.684
        },
        {
          "word": "It's",
          "start": 249.684,
          "end": 250.022
        },
        {
          "word": "really",
          "start": 250.022,
          "end": 250.699
        },
        {
          "word": "yummy.",
          "start": 250.699,
          "end": 251.51
        }
      ]
    },
    {
      "orderIndex": 83,
      "startTime": 251.6,
      "endTime": 253.83,
      "text": "I usually don't like spicy food.",
      "translationVi": "Tôi thường không thích đồ ăn cay.",
      "ipaUs": "/aɪ ˈjuːʒuəli doʊnt laɪk ˈspaɪsi fuːd/",
      "properNouns": [],
      "keywords": [
        "spicy food",
        "usually"
      ],
      "explanationAi": "Trạng từ chỉ tần suất 'usually' đứng trước động từ thường để diễn tả thói quen.",
      "tokenCount": 6,
      "wordTimings": [
        {
          "word": "I",
          "start": 251.6,
          "end": 251.698
        },
        {
          "word": "usually",
          "start": 251.698,
          "end": 252.267
        },
        {
          "word": "don't",
          "start": 252.267,
          "end": 252.593
        },
        {
          "word": "like",
          "start": 252.593,
          "end": 252.918
        },
        {
          "word": "spicy",
          "start": 252.918,
          "end": 253.325
        },
        {
          "word": "food.",
          "start": 253.325,
          "end": 253.83
        }
      ]
    },
    {
      "orderIndex": 84,
      "startTime": 253.92,
      "endTime": 255.59,
      "text": "I can't stand the sweet flavor.",
      "translationVi": "Tôi không thể chịu được vị ngọt đó.",
      "ipaUs": "/aɪ kænt stænd ðə swiːt ˈfleɪvər/",
      "properNouns": [],
      "keywords": [
        "can't stand",
        "flavor"
      ],
      "explanationAi": "Cụm từ 'can't stand' diễn tả sự khó chịu hoặc không thể chịu đựng được cái gì đó.",
      "tokenCount": 6,
      "wordTimings": [
        {
          "word": "I",
          "start": 253.92,
          "end": 253.996
        },
        {
          "word": "can't",
          "start": 253.996,
          "end": 254.249
        },
        {
          "word": "stand",
          "start": 254.249,
          "end": 254.565
        },
        {
          "word": "the",
          "start": 254.565,
          "end": 254.755
        },
        {
          "word": "sweet",
          "start": 254.755,
          "end": 255.071
        },
        {
          "word": "flavor.",
          "start": 255.071,
          "end": 255.59
        }
      ]
    },
    {
      "orderIndex": 85,
      "startTime": 255.68,
      "endTime": 257.75,
      "text": "I like it spicy and salty.",
      "translationVi": "Tôi thích nó cay và mặn.",
      "ipaUs": "/aɪ laɪk ɪt ˈspaɪsi ænd ˈsɔːlti/",
      "properNouns": [],
      "keywords": [
        "spicy",
        "salty"
      ],
      "explanationAi": "Liệt kê các tính từ chỉ khẩu vị ưa thích với từ 'and'.",
      "tokenCount": 6,
      "wordTimings": [
        {
          "word": "I",
          "start": 255.68,
          "end": 255.791
        },
        {
          "word": "like",
          "start": 255.791,
          "end": 256.161
        },
        {
          "word": "it",
          "start": 256.161,
          "end": 256.345
        },
        {
          "word": "spicy",
          "start": 256.345,
          "end": 256.807
        },
        {
          "word": "and",
          "start": 256.807,
          "end": 257.085
        },
        {
          "word": "salty.",
          "start": 257.085,
          "end": 257.75
        }
      ]
    },
    {
      "orderIndex": 86,
      "startTime": 257.84,
      "endTime": 260.31,
      "text": "So, do you often eat fast food?",
      "translationVi": "Vậy, bạn có thường xuyên ăn đồ ăn nhanh không?",
      "ipaUs": "/soʊ, duː juː ˈɔːfən iːt fæst fuːd/",
      "properNouns": [],
      "keywords": [
        "fast food",
        "often"
      ],
      "explanationAi": "Câu hỏi về thói quen ăn uống sử dụng trợ động từ 'do' và trạng từ 'often'.",
      "tokenCount": 7,
      "wordTimings": [
        {
          "word": "So,",
          "start": 257.84,
          "end": 258.139
        },
        {
          "word": "do",
          "start": 258.139,
          "end": 258.327
        },
        {
          "word": "you",
          "start": 258.327,
          "end": 258.607
        },
        {
          "word": "often",
          "start": 258.607,
          "end": 259.075
        },
        {
          "word": "eat",
          "start": 259.075,
          "end": 259.356
        },
        {
          "word": "fast",
          "start": 259.356,
          "end": 259.73
        },
        {
          "word": "food?",
          "start": 259.73,
          "end": 260.31
        }
      ]
    },
    {
      "orderIndex": 87,
      "startTime": 260.4,
      "endTime": 263.03,
      "text": "Pretty often, about three times a week.",
      "translationVi": "Khá thường xuyên, khoảng ba lần một tuần.",
      "ipaUs": "/ˈprɪti ˈɔːfən, əˈbaʊt θriː taɪmz ə wiːk/",
      "properNouns": [],
      "keywords": [
        "three times a week",
        "pretty often"
      ],
      "explanationAi": "Cụm chỉ tần suất cụ thể 'three times a week' giúp trả lời cho câu hỏi mức độ thường xuyên.",
      "tokenCount": 7,
      "wordTimings": [
        {
          "word": "Pretty",
          "start": 260.4,
          "end": 260.856
        },
        {
          "word": "often,",
          "start": 260.856,
          "end": 261.327
        },
        {
          "word": "about",
          "start": 261.327,
          "end": 261.707
        },
        {
          "word": "three",
          "start": 261.707,
          "end": 262.087
        },
        {
          "word": "times",
          "start": 262.087,
          "end": 262.468
        },
        {
          "word": "a",
          "start": 262.468,
          "end": 262.559
        },
        {
          "word": "week.",
          "start": 262.559,
          "end": 263.03
        }
      ]
    },
    {
      "orderIndex": 88,
      "startTime": 263.12,
      "endTime": 264.31,
      "text": "And you?",
      "translationVi": "Còn bạn thì sao?",
      "ipaUs": "/ænd juː/",
      "properNouns": [],
      "keywords": [
        "And you"
      ],
      "explanationAi": "Câu hỏi ngắn gọn để chuyển chủ đề hoặc hỏi ngược lại người đối diện.",
      "tokenCount": 2,
      "wordTimings": [
        {
          "word": "And",
          "start": 263.12,
          "end": 263.555
        },
        {
          "word": "you?",
          "start": 263.555,
          "end": 264.31
        }
      ]
    },
    {
      "orderIndex": 89,
      "startTime": 264.4,
      "endTime": 266.47,
      "text": "I rarely eat fast food.",
      "translationVi": "Tôi hiếm khi ăn đồ ăn nhanh.",
      "ipaUs": "/aɪ ˈrɛrli iːt fæst fuːd/",
      "properNouns": [],
      "keywords": [
        "rarely",
        "fast food"
      ],
      "explanationAi": "Trạng từ chỉ tần suất mang nghĩa phủ định 'rarely' (hiếm khi) giúp diễn tả thói quen ít khi làm gì.",
      "tokenCount": 5,
      "wordTimings": [
        {
          "word": "I",
          "start": 264.4,
          "end": 264.522
        },
        {
          "word": "rarely",
          "start": 264.522,
          "end": 265.131
        },
        {
          "word": "eat",
          "start": 265.131,
          "end": 265.435
        },
        {
          "word": "fast",
          "start": 265.435,
          "end": 265.841
        },
        {
          "word": "food.",
          "start": 265.841,
          "end": 266.47
        }
      ]
    },
    {
      "orderIndex": 90,
      "startTime": 266.56,
      "endTime": 267.11,
      "text": "Once a.",
      "translationVi": "Mỗi tháng một lần.",
      "ipaUs": "/wʌns ə mʌnθ/",
      "properNouns": [],
      "keywords": [
        "Once a month"
      ],
      "explanationAi": "Cụm từ chỉ tần suất 'once a month' dùng để trả lời cho câu hỏi 'How often' (Bao lâu một lần).",
      "tokenCount": 2,
      "wordTimings": [
        {
          "word": "Once",
          "start": 266.56,
          "end": 266.866
        },
        {
          "word": "a.",
          "start": 266.866,
          "end": 267.11
        }
      ]
    },
    {
      "orderIndex": 91,
      "startTime": 267.2,
      "endTime": 269.91,
      "text": "Month. What is your favorite thing here?",
      "translationVi": "Món yêu thích của bạn ở đây là gì?",
      "ipaUs": "/wʌt ɪz jʊər ˈfeɪvərɪt θɪŋ hɪr/",
      "properNouns": [],
      "keywords": [
        "favorite thing"
      ],
      "explanationAi": "Cấu trúc hỏi về điều hoặc món ăn yêu thích nhất tại một địa điểm cụ thể.",
      "tokenCount": 7,
      "wordTimings": [
        {
          "word": "Month.",
          "start": 267.2,
          "end": 267.736
        },
        {
          "word": "What",
          "start": 267.736,
          "end": 268.034
        },
        {
          "word": "is",
          "start": 268.034,
          "end": 268.183
        },
        {
          "word": "your",
          "start": 268.183,
          "end": 268.481
        },
        {
          "word": "favorite",
          "start": 268.481,
          "end": 269.076
        },
        {
          "word": "thing",
          "start": 269.076,
          "end": 269.448
        },
        {
          "word": "here?",
          "start": 269.448,
          "end": 269.91
        }
      ]
    },
    {
      "orderIndex": 92,
      "startTime": 270,
      "endTime": 274.95,
      "text": "My favorite food is taco, but I'm also crazy about fried chicken sandwich. It's",
      "translationVi": "Món ăn yêu thích của tôi là taco, nhưng tôi cũng rất phát cuồng vì bánh mì kẹp gà rán. Nó...",
      "ipaUs": "/maɪ ˈfeɪvərɪt fud ɪz ˈtɑkoʊ, bʌt aɪm ˈɔlsoʊ ˈkreɪzi əˈbaʊt fraɪd ˈtʃɪkən ˈsænwɪtʃ. ɪts/",
      "properNouns": [],
      "keywords": [
        "crazy about",
        "fried chicken sandwich"
      ],
      "explanationAi": "Cấu trúc 'to be crazy about' diễn tả sự yêu thích cuồng nhiệt đối với cái gì đó, tương đương với 'to love very much'.",
      "tokenCount": 14,
      "wordTimings": [
        {
          "word": "My",
          "start": 270,
          "end": 270.151
        },
        {
          "word": "favorite",
          "start": 270.151,
          "end": 270.757
        },
        {
          "word": "food",
          "start": 270.757,
          "end": 271.06
        },
        {
          "word": "is",
          "start": 271.06,
          "end": 271.211
        },
        {
          "word": "taco,",
          "start": 271.211,
          "end": 271.605
        },
        {
          "word": "but",
          "start": 271.605,
          "end": 271.832
        },
        {
          "word": "I'm",
          "start": 271.832,
          "end": 271.983
        },
        {
          "word": "also",
          "start": 271.983,
          "end": 272.286
        },
        {
          "word": "crazy",
          "start": 272.286,
          "end": 272.664
        },
        {
          "word": "about",
          "start": 272.664,
          "end": 273.043
        },
        {
          "word": "fried",
          "start": 273.043,
          "end": 273.421
        },
        {
          "word": "chicken",
          "start": 273.421,
          "end": 273.951
        },
        {
          "word": "sandwich.",
          "start": 273.951,
          "end": 274.723
        },
        {
          "word": "It's",
          "start": 274.723,
          "end": 274.95
        }
      ]
    },
    {
      "orderIndex": 93,
      "startTime": 275.04,
      "endTime": 276.23,
      "text": "so tasty.",
      "translationVi": "...rất ngon.",
      "ipaUs": "/soʊ ˈteɪsti/",
      "properNouns": [],
      "keywords": [
        "tasty"
      ],
      "explanationAi": "Tính từ 'tasty' có nghĩa là ngon miệng, đồng nghĩa với 'delicious'.",
      "tokenCount": 2,
      "wordTimings": [
        {
          "word": "so",
          "start": 275.04,
          "end": 275.299
        },
        {
          "word": "tasty.",
          "start": 275.299,
          "end": 276.23
        }
      ]
    },
    {
      "orderIndex": 94,
      "startTime": 276.32,
      "endTime": 277.35,
      "text": "How about you?",
      "translationVi": "Còn bạn thì sao?",
      "ipaUs": "/haʊ əˈbaʊt ju/",
      "properNouns": [],
      "keywords": [
        "How about you"
      ],
      "explanationAi": "Câu hỏi quen thuộc dùng để chuyển hướng câu chuyện hoặc hỏi lại ý kiến của người đối diện.",
      "tokenCount": 3,
      "wordTimings": [
        {
          "word": "How",
          "start": 276.32,
          "end": 276.554
        },
        {
          "word": "about",
          "start": 276.554,
          "end": 276.944
        },
        {
          "word": "you?",
          "start": 276.944,
          "end": 277.35
        }
      ]
    },
    {
      "orderIndex": 95,
      "startTime": 277.44,
      "endTime": 281.04,
      "text": "I prefer the chicken hamburger with rice and coke.",
      "translationVi": "Tôi thích bánh mì kẹp gà với cơm và cô-ca hơn.",
      "ipaUs": "/aɪ prɪˈfɜr ðə ˈtʃɪkən ˈhæmbɜrɡər wɪð raɪs ænd koʊk/",
      "properNouns": [],
      "keywords": [
        "prefer",
        "chicken hamburger"
      ],
      "explanationAi": "Động từ 'prefer' có nghĩa là thích hơn, thường dùng khi muốn so sánh và lựa chọn giữa các phương án.",
      "tokenCount": 9,
      "wordTimings": [
        {
          "word": "I",
          "start": 277.44,
          "end": 277.54
        },
        {
          "word": "prefer",
          "start": 277.54,
          "end": 278.037
        },
        {
          "word": "the",
          "start": 278.037,
          "end": 278.286
        },
        {
          "word": "chicken",
          "start": 278.286,
          "end": 278.867
        },
        {
          "word": "hamburger",
          "start": 278.867,
          "end": 279.613
        },
        {
          "word": "with",
          "start": 279.613,
          "end": 279.945
        },
        {
          "word": "rice",
          "start": 279.945,
          "end": 280.277
        },
        {
          "word": "and",
          "start": 280.277,
          "end": 280.526
        },
        {
          "word": "coke.",
          "start": 280.526,
          "end": 281.04
        }
      ]
    }
  ],
};
