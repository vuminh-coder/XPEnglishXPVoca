import { MockVideoLesson, VideoQuizData } from "../types";

/**
 * Bilingual Contextual Reading Comprehension Quiz for Daily English: Pets, Animals & Nature Conversation
 * 8 in-depth analytical questions based 100% on the family dialogue, animal traits, and nature vocabulary.
 * Standard 1-indexed referenceSegmentIndex
 */
export const QUIZ_DAILY_PETS: VideoQuizData = {
  lessonId: "575d216f-b275-468e-8a41-c3b26c0ac1ea",
  lessonTitle: "Daily English: Pets, Animals & Nature Conversation",
  totalQuestions: 8,
  xpReward: 40,
  questions: [
    {
      id: "q_daily_pets_1",
      question: "What does the family's pet dog look like, and who named him?",
      questionEn: "What does the family's pet dog look like, and who named him?",
      questionVi: "Chú chó cưng của gia đình trông như thế nào và ai là người đặt tên cho chú?",
      options: [
        "A small dog with a white coat and brown spots, named Buster by the son.",
        "A giant black dog with brown paws, named Rocky by the father.",
        "A fluffy golden retriever puppy, named Charlie by the daughter.",
        "A spotted hunting hound, named Max by the mother.",
      ],
      optionsEn: [
        "A small dog with a white coat and brown spots, named Buster by the son.",
        "A giant black dog with brown paws, named Rocky by the father.",
        "A fluffy golden retriever puppy, named Charlie by the daughter.",
        "A spotted hunting hound, named Max by the mother.",
      ],
      optionsVi: [
        "Một chú chó nhỏ lông trắng đốm nâu, được người con trai đặt tên là Buster.",
        "Một chú chó đen to lớn chân nâu, được người cha đặt tên là Rocky.",
        "Một chú cún golden retriever lông xù, được cô con gái đặt tên là Charlie.",
        "Một chú chó săn đốm, được người mẹ đặt tên là Max.",
      ],
      correctAnswer: 0,
      explanation: 'In Segments 1 & 2, the speaker introduces: "Our family has a small dog with a white coat and brown spots. My son named our dog Buster."',
      explanationEn: 'In Segments 1 & 2, the speaker introduces: "Our family has a small dog with a white coat and brown spots. My son named our dog Buster."',
      explanationVi: 'Trong các câu 1 & 2, người nói giới thiệu: "Gia đình chúng tôi có một chú chó nhỏ với bộ lông màu trắng và những đốm màu nâu. Con trai tôi đã đặt tên cho chú chó là Buster."',
      referenceSegmentIndex: 1,
      targetedConcept: "Nhận biết thông tin chi tiết: Đặc điểm thú cưng & Tên gọi (Detailed Fact: Pet Description & Name)",
      targetedConceptEn: "Detailed Fact: Pet Description & Name",
      targetedConceptVi: "Nhận biết thông tin chi tiết: Đặc điểm thú cưng & Tên gọi",
    },
    {
      id: "q_daily_pets_2",
      question: "In Segment 1, which specific English word is used to describe the dog's fur coloration and texture?",
      questionEn: "In Segment 1, which specific English word is used to describe the dog's fur coloration and texture?",
      questionVi: "Trong câu 1, từ tiếng Anh cụ thể nào được sử dụng để miêu tả màu sắc và lớp lông của chú chó?",
      options: [
        "'Skin', referring to smooth hairless canine surface.",
        "'Coat', referring to an animal's layer of fur or hair.",
        "'Wool', referring to thick sheep-like fleece.",
        "'Feather', referring to bird plumage.",
      ],
      optionsEn: [
        "'Skin', referring to smooth hairless canine surface.",
        "'Coat', referring to an animal's layer of fur or hair.",
        "'Wool', referring to thick sheep-like fleece.",
        "'Feather', referring to bird plumage.",
      ],
      optionsVi: [
        "'Skin', chỉ bề mặt da nhẵn không lông của loài chó.",
        "'Coat', dùng để chỉ lớp lông phủ ngoài của động vật.",
        "'Wool', chỉ lớp lông cừu dày xoăn.",
        "'Feather', chỉ bộ lông vũ của loài chim.",
      ],
      correctAnswer: 1,
      explanation: 'In Segment 1: "...with a white coat and brown spots." In English, "coat" commonly refers to the fur, hair, or wool covering an animal\'s body.',
      explanationEn: 'In Segment 1: "...with a white coat and brown spots." In English, "coat" commonly refers to the fur, hair, or wool covering an animal\'s body.',
      explanationVi: 'Trong câu 1: "...with a white coat and brown spots." Trong tiếng Anh, từ "coat" thường dùng để chỉ lớp lông phủ khắp thân thể động vật.',
      referenceSegmentIndex: 1,
      targetedConcept: "Từ vựng miêu tả động vật: Coat vs Fur/Skin (Animal Vocabulary: Coat)",
      targetedConceptEn: "Animal Vocabulary: Coat",
      targetedConceptVi: "Từ vựng miêu tả động vật: Coat vs Fur/Skin",
    },
    {
      id: "q_daily_pets_3",
      question: "Where do Buster and the children spend 'most of the time' playing together?",
      questionEn: "Where do Buster and the children spend 'most of the time' playing together?",
      questionVi: "Buster và những đứa trẻ dành 'phần lớn thời gian' chơi đùa cùng nhau ở đâu?",
      options: [
        "Inside the living room watching television cartoons.",
        "Outdoors in open-air spaces like the yard or garden.",
        "Inside the basement playing electronic video games.",
        "Exclusively at the local public swimming pool.",
      ],
      optionsEn: [
        "Inside the living room watching television cartoons.",
        "Outdoors in open-air spaces like the yard or garden.",
        "Inside the basement playing electronic video games.",
        "Exclusively at the local public swimming pool.",
      ],
      optionsVi: [
        "Trong phòng khách xem phim hoạt hình trên truyền hình.",
        "Ngoài trời tại các không gian thoáng đãng như sân vườn.",
        "Dưới tầng hầm chơi trò chơi điện tử.",
        "Duy nhất tại bể bơi công cộng của địa phương.",
      ],
      correctAnswer: 1,
      explanation: 'In Segment 4, the speaker states: "Sometimes they play indoors, but most of the time they play outdoors."',
      explanationEn: 'In Segment 4, the speaker states: "Sometimes they play indoors, but most of the time they play outdoors."',
      explanationVi: 'Trong câu 4, người nói khẳng định: "Đôi khi chúng chơi trong nhà, nhưng phần lớn thời gian chúng chơi ngoài trời."',
      referenceSegmentIndex: 4,
      targetedConcept: "Trạng từ nơi chốn: Indoors vs Outdoors (Spatial Adverbs: Indoors vs Outdoors)",
      targetedConceptEn: "Spatial Adverbs: Indoors vs Outdoors",
      targetedConceptVi: "Trạng từ nơi chốn: Indoors vs Outdoors",
    },
    {
      id: "q_daily_pets_4",
      question: "What does the expression 'as much as we can be' convey about the family's lifestyle?",
      questionEn: "What does the expression 'as much as we can be' convey about the family's lifestyle?",
      questionVi: "Cụm diễn đạt 'as much as we can be' thể hiện điều gì về lối sống của gia đình?",
      options: [
        "Their strong preference for outdoor life and maximizing time spent in natural environments.",
        "Their financial obligation to work outside from dawn to dusk.",
        "Their fear of being trapped inside during power outages.",
        "Their medical allergy to house dust mites and indoor carpets.",
      ],
      optionsEn: [
        "Their strong preference for outdoor life and maximizing time spent in natural environments.",
        "Their financial obligation to work outside from dawn to dusk.",
        "Their fear of being trapped inside during power outages.",
        "Their medical allergy to house dust mites and indoor carpets.",
      ],
      optionsVi: [
        "Sở thích mạnh mẽ đối với cuộc sống ngoài trời và tận dụng tối đa thời gian hòa mình vào thiên nhiên.",
        "Nghĩa vụ tài chính buộc họ phải làm việc ngoài trời từ sáng sớm tới tối muộn.",
        "Nỗi sợ bị mắc kẹt trong nhà khi xảy ra sự cố mất điện.",
        "Tình trạng dị ứng y tế đối với mạt bụi nhà và thảm trải sàn trong nhà.",
      ],
      correctAnswer: 0,
      explanation: 'In Segment 5, the narrator remarks: "We love being outdoors as much as we can be." This shows an active, nature-loving lifestyle.',
      explanationEn: 'In Segment 5, the narrator remarks: "We love being outdoors as much as we can be." This shows an active, nature-loving lifestyle.',
      explanationVi: 'Trong câu 5, người dẫn chuyện bộc bạch: "Chúng tôi thích ở ngoài trời nhiều nhất có thể." Điều này thể hiện lối sống năng động và tình yêu thiên nhiên.',
      referenceSegmentIndex: 5,
      targetedConcept: "Cấu trúc so sánh bằng nhấn mạnh: As much as someone can (Expressing Lifestyle Preference)",
      targetedConceptEn: "Expressing Lifestyle Preference",
      targetedConceptVi: "Cấu trúc so sánh bằng nhấn mạnh: As much as someone can",
    },
    {
      id: "q_daily_pets_5",
      question: "Why is the giraffe the daughter's favorite animal at the local zoo?",
      questionEn: "Why is the giraffe the daughter's favorite animal at the local zoo?",
      questionVi: "Tại sao hươu cao cổ lại là con vật yêu thích của cô con gái tại sở thú địa phương?",
      options: [
        "Because it can swim rapidly across wide rivers.",
        "Because it is tall and has a long neck.",
        "Because it can make loud roaring noises like a lion.",
        "Because it has vibrant colorful spots on its wings.",
      ],
      optionsEn: [
        "Because it can swim rapidly across wide rivers.",
        "Because it is tall and has a long neck.",
        "Because it can make loud roaring noises like a lion.",
        "Because it has vibrant colorful spots on its wings.",
      ],
      optionsVi: [
        "Bởi vì nó có thể bơi nhanh qua các con sông rộng lớn.",
        "Bởi vì nó cao và có một chiếc cổ dài.",
        "Bởi vì nó có thể gầm vang như một chú sư tử.",
        "Bởi vì nó có những đốm màu rực rỡ trên đôi cánh.",
      ],
      correctAnswer: 1,
      explanation: 'In Segment 7, the narrator explains: "My daughter\'s favorite animal is the giraffe because it is tall and has a long neck."',
      explanationEn: 'In Segment 7, the narrator explains: "My daughter\'s favorite animal is the giraffe because it is tall and has a long neck."',
      explanationVi: 'Trong câu 7, người dẫn chuyện giải thích: "Con vật yêu thích của con gái tôi là hươu cao cổ vì nó cao và có chiếc cổ dài."',
      referenceSegmentIndex: 7,
      targetedConcept: "Lý do & Đặc điểm động vật (Reasoning & Animal Features: Giraffe)",
      targetedConceptEn: "Reasoning & Animal Features: Giraffe",
      targetedConceptVi: "Lý do & Đặc điểm động vật: Hươu cao cổ",
    },
    {
      id: "q_daily_pets_6",
      question: "Besides the giraffe, which other large zoo animals does the family enjoy watching?",
      questionEn: "Besides the giraffe, which other large zoo animals does the family enjoy watching?",
      questionVi: "Bên cạnh hươu cao cổ, gia đình còn thích ngắm nhìn loài động vật to lớn nào khác ở sở thú?",
      options: [
        "The ferocious tigers and crocodiles in the reptile section.",
        "The giant pandas chewing bamboo in the mountain enclosure.",
        "The elephants in their spacious habitat.",
        "The polar bears swimming in icy water pools.",
      ],
      optionsEn: [
        "The ferocious tigers and crocodiles in the reptile section.",
        "The giant pandas chewing bamboo in the mountain enclosure.",
        "The elephants in their spacious habitat.",
        "The polar bears swimming in icy water pools.",
      ],
      optionsVi: [
        "Những con hổ hung dữ và cá sấu trong khu bò sát.",
        "Những chú gấu trúc khổng lồ đang gặm tre ở khu vực đồi núi.",
        "Những chú voi to lớn trong khu sinh thái rộng rãi.",
        "Những chú gấu bắc cực bơi lội trong hồ nước băng giá.",
      ],
      correctAnswer: 2,
      explanation: 'In Segment 8, the speaker notes: "We also like watching the elephants."',
      explanationEn: 'In Segment 8, the speaker notes: "We also like watching the elephants."',
      explanationVi: 'Trong câu 8, người nói cho biết: "Chúng tôi cũng rất thích ngắm nhìn những chú voi."',
      referenceSegmentIndex: 8,
      targetedConcept: "Từ vựng động vật sở thú: Elephants (Zoo Animals Vocabulary)",
      targetedConceptEn: "Zoo Animals Vocabulary",
      targetedConceptVi: "Từ vựng động vật sở thú: Elephants",
    },
    {
      id: "q_daily_pets_7",
      question: "What natural elements does the family observe when they 'take walks in the woods'?",
      questionEn: "What natural elements does the family observe when they 'take walks in the woods'?",
      questionVi: "Gia đình quan sát thấy những yếu tố thiên nhiên nào khi họ 'đi dạo trong rừng' (take walks in the woods)?",
      options: [
        "Many kinds of trees, wild flowers, and singing birds.",
        "Barren sand dunes and dry tumbleweeds.",
        "High-rise apartments and concrete parking garages.",
        "Deep ocean coral reefs and floating seaweed.",
      ],
      optionsEn: [
        "Many kinds of trees, wild flowers, and singing birds.",
        "Barren sand dunes and dry tumbleweeds.",
        "High-rise apartments and concrete parking garages.",
        "Deep ocean coral reefs and floating seaweed.",
      ],
      optionsVi: [
        "Nhiều loài cây, hoa dại tự nhiên và chim muông ca hót.",
        "Những cồn cát cằn cỗi và cỏ khô lăn trên sa mạc.",
        "Các tòa chung cư cao tầng và nhà để xe bê tông.",
        "Các rạn san hô dưới biển sâu và rong biển trôi nổi.",
      ],
      correctAnswer: 0,
      explanation: 'In Segments 9 & 10: "Another thing we like to do is take walks in the woods. There are many kinds of trees, wild flowers and birds."',
      explanationEn: 'In Segments 9 & 10: "Another thing we like to do is take walks in the woods. There are many kinds of trees, wild flowers and birds."',
      explanationVi: 'Trong các câu 9 & 10: "Một điều khác mà chúng tôi thích làm là đi dạo trong rừng. Ở đó có rất nhiều loài cây, hoa dại và các loài chim."',
      referenceSegmentIndex: 9,
      targetedConcept: "Hệ thực vật thiên nhiên: Trees & Wild Flowers (Flora Vocabulary: Woods & Wild Flowers)",
      targetedConceptEn: "Flora Vocabulary: Woods & Wild Flowers",
      targetedConceptVi: "Hệ thực vật thiên nhiên: Trees & Wild Flowers",
    },
    {
      id: "q_daily_pets_8",
      question: "Which small woodland wildlife animals do they sometimes see along their forest walks?",
      questionEn: "Which small woodland wildlife animals do they sometimes see along their forest walks?",
      questionVi: "Những loài động vật hoang dã nhỏ bé nào mà gia đình thỉnh thoảng bắt gặp trong các chuyến đi dạo trong rừng?",
      options: [
        "Fierce wolves and predatory mountain lions.",
        "Squirrels and rabbits scurrying among the trees.",
        "Desert lizards and poisonous rattlesnakes.",
        "Farm sheep and domesticated dairy cows.",
      ],
      optionsEn: [
        "Fierce wolves and predatory mountain lions.",
        "Squirrels and rabbits scurrying among the trees.",
        "Desert lizards and poisonous rattlesnakes.",
        "Farm sheep and domesticated dairy cows.",
      ],
      optionsVi: [
        "Những con sói hung dữ và sư tử núi săn mồi.",
        "Những chú sóc và thỏ nhanh nhẹn thoăn thoắt giữa các tán cây.",
        "Những con thằn lằn sa mạc và rắn chuông có nọc độc.",
        "Đàn cừu nông trại và bò sữa nuôi trong chuồng.",
      ],
      correctAnswer: 1,
      explanation: 'In Segment 11, the narrator concludes: "Sometimes we see squirrels and rabbits too."',
      explanationEn: 'In Segment 11, the narrator concludes: "Sometimes we see squirrels and rabbits too."',
      explanationVi: 'Trong câu 11, người dẫn chuyện kết luận: "Thỉnh thoảng chúng tôi cũng nhìn thấy sóc và thỏ nữa."',
      referenceSegmentIndex: 11,
      targetedConcept: "Động vật hoang dã trong rừng: Squirrels & Rabbits (Woodland Wildlife: Squirrels & Rabbits)",
      targetedConceptEn: "Woodland Wildlife: Squirrels & Rabbits",
      targetedConceptVi: "Động vật hoang dã trong rừng: Squirrels & Rabbits",
    },
  ],
  generatedBy: "CONTEXTUAL_FALLBACK",
};

/**
 * Daily English: Pets, Animals & Nature Conversation
 * Slug: daily-pets-animals-nature
 * External ID: AK42GhbTZ9w
 * Master Edition: Zero Merged Utterances, 1-Indexed (1..11), Complete Coverage
 */
export const LESSON_DAILY_PETS: MockVideoLesson = {
  id: "575d216f-b275-468e-8a41-c3b26c0ac1ea",
  slug: "daily-pets-animals-nature",
  title: "Daily English: Pets, Animals & Nature Conversation",
  description: "Bài luyện nghe giao tiếp tiếng Anh thường ngày về chủ đề thú cưng, động vật sở thú và thiên nhiên cây cỏ cùng Pocket Passport.",
  sourceType: "YOUTUBE",
  externalId: "AK42GhbTZ9w",
  thumbnailUrl: "https://img.youtube.com/vi/AK42GhbTZ9w/hqdefault.jpg",
  durationSeconds: 72,
  durationFormatted: "01:12",
  cefrLevel: "A2",
  supportedTypes: "BOTH",
  categoryId: "cat_daily_conv",
  categorySlug: "daily-conversations",
  categoryName: "Giao Tiếp Hàng Ngày",
  accent: "en-US",
  wpmSpeed: 125,
  viewCount: 2450,
  studyCount: 890,
  quiz: QUIZ_DAILY_PETS,
  segments: [
    {
      "orderIndex": 1,
      "startTime": 12.86,
      "endTime": 18.93,
      "text": "Our family has a small dog with a white coat and brown spots.",
      "translationVi": "Gia đình chúng tôi có một chú chó nhỏ với bộ lông màu trắng và những đốm màu nâu.",
      "ipaUs": "/aʊər ˈfæməli hæz ə smɔl dɔɡ wɪð ə waɪt koʊt ænd braʊn spɑts/",
      "properNouns": [],
      "keywords": [
        "family",
        "small dog",
        "white coat",
        "brown spots"
      ],
      "explanationAi": "Từ 'coat' ở đây chỉ bộ lông của động vật (thay vì fur), kết hợp với 'brown spots' miêu tả những đốm màu nâu đặc trưng.",
      "tokenCount": 13,
      "wordTimings": [{"word":"Our","start":12.86,"end":13.28},{"word":"family","start":13.28,"end":13.76},{"word":"has","start":13.76,"end":14},{"word":"a","start":14,"end":14.16},{"word":"small","start":14.16,"end":14.92},{"word":"dog","start":14.92,"end":15.84},{"word":"with","start":15.84,"end":16.08},{"word":"a","start":16.08,"end":16.24},{"word":"white","start":16.24,"end":16.56},{"word":"coat","start":16.56,"end":17.04},{"word":"and","start":17.04,"end":17.2},{"word":"brown","start":17.2,"end":17.6},{"word":"spots.","start":17.6,"end":18.93}]
    },
    {
      "orderIndex": 2,
      "startTime": 19.08,
      "endTime": 21.69,
      "text": "My son named our dog Buster.",
      "translationVi": "Con trai tôi đã đặt tên cho chú chó là Buster.",
      "ipaUs": "/maɪ sʌn neɪmd aʊər dɔɡ ˈbʌstər/",
      "properNouns": [
        "Buster"
      ],
      "keywords": [
        "son",
        "named",
        "dog",
        "Buster"
      ],
      "explanationAi": "Cấu trúc 'named + object + name' (đặt tên cho ai/cái gì là...); 'Buster' là một cái tên phổ biến dành cho thú cưng ở các nước nói tiếng Anh.",
      "tokenCount": 6,
      "wordTimings": [{"word":"My","start":19.08,"end":19.84},{"word":"son","start":19.84,"end":20.08},{"word":"named","start":20.08,"end":20.4},{"word":"our","start":20.4,"end":20.56},{"word":"dog","start":20.56,"end":21.04},{"word":"Buster.","start":21.04,"end":21.69}]
    },
    {
      "orderIndex": 3,
      "startTime": 21.81,
      "endTime": 27.33,
      "text": "Buster and our children have a lot of fun together playing.",
      "translationVi": "Buster và các con tôi rất vui vẻ khi chơi đùa cùng nhau.",
      "ipaUs": "/ˈbʌstər ænd aʊər ˈtʃɪldrən hæv ə lɑt ʌv fʌn təˈɡɛðər ˈpleɪɪŋ/",
      "properNouns": [
        "Buster"
      ],
      "keywords": [
        "children",
        "a lot of fun",
        "together playing"
      ],
      "explanationAi": "Cụm 'have a lot of fun together playing' thể hiện sự gắn kết vui tươi giữa chú cún và những đứa trẻ trong gia đình.",
      "tokenCount": 11,
      "wordTimings": [{"word":"Buster","start":21.81,"end":23.52},{"word":"and","start":23.52,"end":23.68},{"word":"our","start":23.68,"end":23.84},{"word":"children","start":23.84,"end":24.32},{"word":"have","start":24.32,"end":24.56},{"word":"a","start":24.56,"end":24.72},{"word":"lot","start":24.72,"end":24.96},{"word":"of","start":24.96,"end":25.2},{"word":"fun","start":25.2,"end":25.52},{"word":"together","start":25.52,"end":26.08},{"word":"playing.","start":26.08,"end":27.33}]
    },
    {
      "orderIndex": 4,
      "startTime": 27.45,
      "endTime": 33.31,
      "text": "Sometimes they play indoors, but most of the time they play outdoors.",
      "translationVi": "Đôi khi chúng chơi trong nhà, nhưng phần lớn thời gian chúng chơi ngoài trời.",
      "ipaUs": "/ˈsʌmˌtaɪmz ðeɪ pleɪ ˈɪnˌdɔrz bʌt moʊst ʌv ðə taɪm ðeɪ pleɪ ˌaʊtˈdɔrz/",
      "properNouns": [],
      "keywords": [
        "indoors",
        "most of the time",
        "outdoors"
      ],
      "explanationAi": "Cặp trạng từ tương phản 'indoors' (trong nhà) và 'outdoors' (ngoài trời); 'most of the time' nghĩa là phần lớn thời gian.",
      "tokenCount": 12,
      "wordTimings": [{"word":"Sometimes","start":27.45,"end":28.08},{"word":"they","start":28.08,"end":28.24},{"word":"play","start":28.24,"end":28.84},{"word":"indoors,","start":28.84,"end":30.32},{"word":"but","start":30.32,"end":30.56},{"word":"most","start":30.56,"end":30.8},{"word":"of","start":30.8,"end":30.88},{"word":"the","start":30.88,"end":31.12},{"word":"time","start":31.12,"end":31.44},{"word":"they","start":31.44,"end":31.6},{"word":"play","start":31.6,"end":31.92},{"word":"outdoors.","start":31.92,"end":33.31}]
    },
    {
      "orderIndex": 5,
      "startTime": 33.46,
      "endTime": 36.94,
      "text": "We love being outdoors as much as we can be.",
      "translationVi": "Chúng tôi thích ở ngoài trời nhiều nhất có thể.",
      "ipaUs": "/wi lʌv ˈbiɪŋ ˌaʊtˈdɔrz æz mʌtʃ æz wi kæn bi/",
      "properNouns": [],
      "keywords": [
        "love being outdoors",
        "as much as we can"
      ],
      "explanationAi": "Cấu trúc 'as much as we can be' (nhiều nhất có thể) nhấn mạnh lối sống gần gũi với thiên nhiên của gia đình.",
      "tokenCount": 10,
      "wordTimings": [{"word":"We","start":33.46,"end":34.08},{"word":"love","start":34.08,"end":34.48},{"word":"being","start":34.48,"end":34.8},{"word":"outdoors","start":34.8,"end":35.44},{"word":"as","start":35.44,"end":35.68},{"word":"much","start":35.68,"end":35.92},{"word":"as","start":35.92,"end":36.08},{"word":"we","start":36.08,"end":36.32},{"word":"can","start":36.32,"end":36.64},{"word":"be.","start":36.64,"end":36.94}]
    },
    {
      "orderIndex": 6,
      "startTime": 38.38,
      "endTime": 42.67,
      "text": "Sometimes we go to the local zoo to see other animals.",
      "translationVi": "Đôi khi chúng tôi đến sở thú địa phương để ngắm nhìn những loài động vật khác.",
      "ipaUs": "/ˈsʌmˌtaɪmz wi ɡoʊ tu ðə ˈloʊkəl zu tu si ˈʌðər ˈænəməlz/",
      "properNouns": [],
      "keywords": [
        "local zoo",
        "see",
        "animals"
      ],
      "explanationAi": "'Local zoo' là sở thú địa phương gần nơi sinh sống; 'other animals' là các loài động vật hoang dã khác ngoài thú nuôi trong nhà.",
      "tokenCount": 11,
      "wordTimings": [{"word":"Sometimes","start":38.38,"end":38.96},{"word":"we","start":38.96,"end":39.12},{"word":"go","start":39.12,"end":39.36},{"word":"to","start":39.36,"end":39.52},{"word":"the","start":39.52,"end":39.6},{"word":"local","start":39.6,"end":40.08},{"word":"zoo","start":40.08,"end":41.12},{"word":"to","start":41.12,"end":41.28},{"word":"see","start":41.28,"end":41.6},{"word":"other","start":41.6,"end":41.84},{"word":"animals.","start":41.84,"end":42.67}]
    },
    {
      "orderIndex": 7,
      "startTime": 42.82,
      "endTime": 49.81,
      "text": "My daughter's favorite animal is the giraffe because it is tall and has a long neck.",
      "translationVi": "Con vật yêu thích của con gái tôi là hươu cao cổ vì nó cao và có chiếc cổ dài.",
      "ipaUs": "/maɪ ˈdɔtərz ˈfeɪvərɪt ˈænəməl ɪz ðə dʒəˈræf bɪˈkɔz ɪt ɪz tɔl ænd hæz ə lɔŋ nɛk/",
      "properNouns": [],
      "keywords": [
        "favorite animal",
        "giraffe",
        "tall",
        "long neck"
      ],
      "explanationAi": "'Giraffe' /dʒəˈræf/ (hươu cao cổ), đặc trưng với tính từ 'tall' và bộ phận cơ thể 'long neck'.",
      "tokenCount": 16,
      "wordTimings": [{"word":"My","start":42.82,"end":44},{"word":"daughter's","start":44,"end":44.48},{"word":"favorite","start":44.48,"end":44.96},{"word":"animal","start":44.96,"end":45.44},{"word":"is","start":45.44,"end":45.6},{"word":"the","start":45.6,"end":45.76},{"word":"giraffe","start":45.76,"end":47.28},{"word":"because","start":47.28,"end":47.68},{"word":"it","start":47.68,"end":47.84},{"word":"is","start":47.84,"end":48},{"word":"tall","start":48,"end":48.56},{"word":"and","start":48.56,"end":48.72},{"word":"has","start":48.72,"end":48.96},{"word":"a","start":48.96,"end":49.04},{"word":"long","start":49.04,"end":49.36},{"word":"neck.","start":49.36,"end":49.81}]
    },
    {
      "orderIndex": 8,
      "startTime": 49.93,
      "endTime": 53.1,
      "text": "We also like watching the elephants.",
      "translationVi": "Chúng tôi cũng rất thích ngắm nhìn những chú voi.",
      "ipaUs": "/wi ˈɔlsoʊ laɪk ˈwɑtʃɪŋ ði ˈɛləfənts/",
      "properNouns": [],
      "keywords": [
        "also like",
        "watching",
        "elephants"
      ],
      "explanationAi": "Mạo từ 'the' trước nguyên âm 'elephants' phát âm là /ði/, động từ 'watch' dùng khi quan sát động vật chuyển động hoặc sinh hoạt.",
      "tokenCount": 6,
      "wordTimings": [{"word":"We","start":49.93,"end":51.2},{"word":"also","start":51.2,"end":51.52},{"word":"like","start":51.52,"end":51.76},{"word":"watching","start":51.76,"end":52.16},{"word":"the","start":52.16,"end":52.32},{"word":"elephants.","start":52.32,"end":53.1}]
    },
    {
      "orderIndex": 9,
      "startTime": 54.3,
      "endTime": 57.98,
      "text": "Another thing we like to do is take walks in the woods.",
      "translationVi": "Một điều khác mà chúng tôi thích làm là đi dạo trong rừng.",
      "ipaUs": "/əˈnʌðər θɪŋ wi laɪk tu du ɪz teɪk wɔks ɪn ðə wʊdz/",
      "properNouns": [],
      "keywords": [
        "another thing",
        "take walks",
        "woods"
      ],
      "explanationAi": "'The woods' trong tiếng Anh chỉ khu rừng nhỏ hoặc vùng cây cối rậm rạp; 'take walks' là đi bộ dạo mát thư giãn.",
      "tokenCount": 12,
      "wordTimings": [{"word":"Another","start":54.3,"end":54.88},{"word":"thing","start":54.88,"end":55.12},{"word":"we","start":55.12,"end":55.28},{"word":"like","start":55.28,"end":55.52},{"word":"to","start":55.52,"end":55.76},{"word":"do","start":55.76,"end":56.16},{"word":"is","start":56.16,"end":56.4},{"word":"take","start":56.4,"end":56.64},{"word":"walks","start":56.64,"end":57.12},{"word":"in","start":57.12,"end":57.2},{"word":"the","start":57.2,"end":57.36},{"word":"woods.","start":57.36,"end":57.98}]
    },
    {
      "orderIndex": 10,
      "startTime": 59.18,
      "endTime": 65.54,
      "text": "There are many kinds of trees, wild flowers and birds.",
      "translationVi": "Ở đó có rất nhiều loài cây, hoa dại và các loài chim.",
      "ipaUs": "/ðɛr ɑr ˈmɛni kaɪndz ʌv triz waɪld ˈflaʊərz ænd bɜrdz/",
      "properNouns": [],
      "keywords": [
        "many kinds of",
        "trees",
        "wild flowers",
        "birds"
      ],
      "explanationAi": "'Kinds of' (các loại / các loài); 'wild flowers' là hoa dại mọc tự nhiên trong rừng.",
      "tokenCount": 10,
      "wordTimings": [{"word":"There","start":59.18,"end":59.6},{"word":"are","start":59.6,"end":59.84},{"word":"many","start":59.84,"end":60.24},{"word":"kinds","start":60.24,"end":60.64},{"word":"of","start":60.64,"end":60.88},{"word":"trees,","start":60.88,"end":61.73},{"word":"wild","start":61.73,"end":62.59},{"word":"flowers","start":62.59,"end":63.44},{"word":"and","start":63.44,"end":63.68},{"word":"birds.","start":63.68,"end":65.54}]
    },
    {
      "orderIndex": 11,
      "startTime": 65.66,
      "endTime": 71.83,
      "text": "Sometimes we see squirrels and rabbits too.",
      "translationVi": "Thỉnh thoảng chúng tôi cũng nhìn thấy sóc và thỏ nữa.",
      "ipaUs": "/ˈsʌmˌtaɪmz wi si ˈskwɜrəlz ænd ˈræbɪts tu/",
      "properNouns": [],
      "keywords": [
        "squirrels",
        "rabbits",
        "too"
      ],
      "explanationAi": "'Squirrels' /ˈskwɜːrəlz/ (những chú sóc) và 'rabbits' (những chú thỏ); 'too' đặt cuối câu mang nghĩa 'cũng vậy / nữa'.",
      "tokenCount": 7,
      "wordTimings": [{"word":"Sometimes","start":65.66,"end":66.24},{"word":"we","start":66.24,"end":66.4},{"word":"see","start":66.4,"end":66.64},{"word":"squirrels","start":66.64,"end":67.2},{"word":"and","start":67.2,"end":67.36},{"word":"rabbits","start":67.36,"end":67.92},{"word":"too.","start":67.92,"end":71.83}]
    }
  ],
};
