import { ReadingPassage } from "./types";

function countWords(text: string): number {
  return text
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0).length;
}

const makeRoadmapPassage = (
  spec: Omit<ReadingPassage, "wordCount">
): ReadingPassage => ({
  ...spec,
  wordCount: countWords(spec.passage),
});

export const ROADMAP_PASSAGES_DATA: ReadingPassage[] = [
  // Unit 1 Stage 5 (t_basic_greetings)
  makeRoadmapPassage({
    id: "r41",
    title: "Morning Greetings with a New Neighbor",
    category: "Daily Life",
    level: "A1",
    icon: "👋",
    duration: "3 min",
    passage:
      "Every weekday morning at seven thirty, Linh steps onto the sunny balcony of her third-floor apartment to water two small rose bushes. Across the hallway, an elderly British couple moved into apartment 302 yesterday afternoon with five brown boxes and a sleepy white cat.\n\nToday Linh meets Mr. Peter near the green elevator door. She smiles warmly and says, 'Good morning, Mr. Peter! Welcome to Maple Building. How are you doing today?' He replies kindly, 'Thank you very much! We are doing great, and it is a real pleasure to meet you.'\n\nBefore walking downstairs to catch the morning bus, Linh adds, 'Please let us know if you need help finding the fresh market. Have a lovely day!' Polite greetings turn quiet strangers into friendly neighbors in just one minute.",
    translation:
      "Mỗi sáng các ngày trong tuần lúc bảy giờ rưỡi, Linh bước ra ban công đầy nắng ở căn hộ tầng ba để tưới hai khóm hoa hồng nhỏ. Phía đối diện hành lang, một cặp vợ chồng người Anh lớn tuổi vừa chuyển vào căn 302 chiều hôm qua cùng năm thùng giấy nâu và một chú mèo trắng ngái ngủ.\n\nHôm nay Linh bắt gặp ông Peter ngay gần cửa thang máy màu xanh lá. Cô mỉm cười niềm nở nói: 'Chào buổi sáng ông Peter ạ! Chào mừng ông bà tới tòa nhà Maple. Hôm nay ông thấy trong người thế nào ạ?' Ông nhẹ nhàng đáp lại: 'Cảm ơn cháu rất nhiều! Chúng tôi đều khỏe lắm, thật vinh hạnh khi được làm quen với cháu.'\n\nTrước khi đi xuống lầu đón chuyến xe buýt sáng, Linh nói thêm: 'Ông bà cứ báo nếu cần chỉ đường ra chợ đồ tươi nhé. Chúc ông một ngày thật vui ạ!' Những lời chào hỏi lịch sự biến những người xa lạ lặng lẽ thành hàng xóm thân thiện chỉ trong một phút.",
    vocabularies: [
      { word: "neighbor", ipa: "/ˈneɪ.bɚ/", pos: "n", meaning: "người hàng xóm" },
      { word: "pleasure", ipa: "/ˈpleʒ.ɚ/", pos: "n", meaning: "niềm vui, sự hân hạnh" },
      { word: "polite", ipa: "/pəˈlaɪt/", pos: "adj", meaning: "lịch sự, lễ phép" },
      { word: "welcome", ipa: "/ˈwel.kəm/", pos: "v", meaning: "chào đón" },
    ],
    questions: [
      {
        id: "r41_q1",
        text: "Where does Linh meet Mr. Peter?",
        options: [
          "Near the green elevator door",
          "Inside the neighborhood bus",
          "At the fresh vegetable market",
          "Inside the apartment kitchen",
        ],
        correct: 0,
        explanation: "The text says: 'Today Linh meets Mr. Peter near the green elevator door.'",
      },
      {
        id: "r41_q2",
        text: "What pet did the British couple bring with them?",
        options: [
          "A brown puppy",
          "A sleepy white cat",
          "Two yellow parrots",
          "A tiny green turtle",
        ],
        correct: 1,
        explanation: "Paragraph 1 mentions 'five brown boxes and a sleepy white cat.'",
      },
      {
        id: "r41_q3",
        text: "What help does Linh offer her new neighbors?",
        options: [
          "Carrying furniture upstairs",
          "Cooking hot noodle soup",
          "Finding the fresh market",
          "Watering their indoor plants",
        ],
        correct: 2,
        explanation: "Linh tells Mr. Peter: 'Please let us know if you need help finding the fresh market.'",
      },
    ],
  }),

  // Unit 3 Stage 5 (t_basic_numbers)
  makeRoadmapPassage({
    id: "r42",
    title: "Club Sign-Up: Ages, Dates & Floor Numbers",
    category: "Daily Life",
    level: "A1",
    icon: "🔢",
    duration: "3 min",
    passage:
      "Welcome to the Green Park Reading Club! Our autumn registration desk opens from eight thirty in the morning until half past five in the afternoon, Monday through Saturday. Beginners between twelve and sixty years old may join any storytelling group.\n\nEach weekly session lasts forty-five minutes and welcomes up to fifteen readers per table. Group A reads short comic books on the first floor in Room 104, while Group B practices daily English news on the third floor in Room 309.\n\nNew members pay just five dollars on the first day to receive three bookmarks and a blue membership card. Please dial extension twenty-two before Friday at four o'clock to save your lucky seat number!",
    translation:
      "Chào mừng đến với Câu lạc bộ Đọc sách Công viên Xanh! Quầy đăng ký mùa thu của chúng tôi mở cửa từ tám giờ ba mươi sáng tới năm giờ rưỡi chiều, từ Thứ Hai đến Thứ Bảy. Người mới bắt đầu từ mười hai đến sáu mươi tuổi đều có thể tham gia bất kỳ nhóm kể chuyện nào.\n\nMỗi buổi sinh hoạt hằng tuần kéo dài bốn mươi lăm phút và đón tối đa mười lăm bạn đọc mỗi bàn. Nhóm A đọc truyện tranh ngắn ở tầng một tại Phòng 104, còn Nhóm B luyện đọc tin tức tiếng Anh đời sống trên tầng ba tại Phòng 309.\n\nThành viên mới chỉ đóng năm đô la vào ngày đầu tiên để nhận ba thẻ đánh dấu sách cùng một thẻ hội viên xanh dương. Vui lòng bấm số máy lẻ hai mươi hai trước bốn giờ chiều Thứ Sáu để giữ số ghế may mắn của bạn!",
    vocabularies: [
      { word: "registration", ipa: "/ˌredʒ.əˈstreɪ.ʃən/", pos: "n", meaning: "sự đăng ký" },
      { word: "session", ipa: "/ˈseʃ.ən/", pos: "n", meaning: "buổi sinh hoạt, phiên học" },
      { word: "bookmark", ipa: "/ˈbʊk.mɑːrk/", pos: "n", meaning: "thẻ đánh dấu trang sách" },
      { word: "extension", ipa: "/ɪkˈsten.ʃən/", pos: "n", meaning: "số máy nhánh nội bộ" },
    ],
    questions: [
      {
        id: "r42_q1",
        text: "How long does each weekly reading session last?",
        options: [
          "Twenty-two minutes",
          "Thirty minutes",
          "Forty-five minutes",
          "Sixty minutes",
        ],
        correct: 2,
        explanation: "Paragraph 2 clearly states: 'Each weekly session lasts forty-five minutes.'",
      },
      {
        id: "r42_q2",
        text: "Where does Group B practice daily English news?",
        options: [
          "Room 104 on the first floor",
          "Room 309 on the third floor",
          "At the autumn outdoor desk",
          "Inside Room 205 on Sunday",
        ],
        correct: 1,
        explanation: "The passage notes: 'Group B practices daily English news on the third floor in Room 309.'",
      },
      {
        id: "r42_q3",
        text: "What is the fee for new members on their first day?",
        options: [
          "Three dollars",
          "Five dollars",
          "Twelve dollars",
          "Fifteen dollars",
        ],
        correct: 1,
        explanation: "The final paragraph states: 'New members pay just five dollars on the first day.'",
      },
    ],
  }),

  // Unit 5 Stage 5 (t_basic_family)
  makeRoadmapPassage({
    id: "r43",
    title: "Our Sunday Family Picnic in the Park",
    category: "Daily Life",
    level: "A1",
    icon: "👨‍👩‍👧‍👦",
    duration: "3 min",
    passage:
      "Once a month on a sunny Sunday, Tuan's whole family gathers beside Swan Lake for a joyful outdoor picnic. His grandfather wears his favorite straw hat and tells funny childhood stories under a wide banyan tree while his grandmother unpacks warm sticky rice.\n\nTuan's parents set up two colorful blankets on the soft grass. His elder sister Lan takes cheerful photos of their younger brother Nam flying a bright red kite. Meanwhile, Aunt Hoa and Cousin Min arrive carrying chilled watermelon slices and cold lemonade.\n\nNo one checks work phones during those peaceful afternoon hours. Sharing simple food and warm laughter together reminds every relative that loving family bonds are our greatest treasure.",
    translation:
      "Mỗi tháng một lần vào ngày Chủ Nhật nắng đẹp, đại gia đình của Tuấn lại quây quần bên Hồ Thiên Nga để tổ chức buổi dã ngoại ngoài trời vui vẻ. Ông nội đội chiếc mũ cói yêu thích và kể những chuyện tuổi thơ hài hước dưới tán cây đa rộng, trong lúc bà nội dọn xôi ấm ra đĩa.\n\nBố mẹ Tuấn trải hai tấm thảm rực rỡ sắc màu trên bãi cỏ êm. Chị gái Lan chụp ảnh rạng rỡ cảnh cậu em trai út Nam đang thả con diều đỏ tươi. Cùng lúc đó, dì Hoa và em họ Min vừa tới mang theo từng lát dưa hấu ướp lạnh và nước chanh mát.\n\nKhông ai xem điện thoại công việc trong suốt buổi chiều yên bình ấy. Cùng chia sẻ món ăn giản dị và tiếng cười ấm áp nhắc nhở mọi người thân rằng tình cảm gia đình gắn bó chính là kho báu lớn nhất.",
    vocabularies: [
      { word: "relative", ipa: "/ˈrel.ə.t̬ɪv/", pos: "n", meaning: "họ hàng, người thân" },
      { word: "blanket", ipa: "/ˈblæŋ.kɪt/", pos: "n", meaning: "tấm thảm trải / chăn" },
      { word: "laughter", ipa: "/ˈlæf.tɚ/", pos: "n", meaning: "tiếng cười" },
      { word: "gather", ipa: "/ˈɡæð.ɚ/", pos: "v", meaning: "quây quần, tụ họp" },
    ],
    questions: [
      {
        id: "r43_q1",
        text: "What does Tuan's grandfather do under the banyan tree?",
        options: [
          "He cuts watermelon slices",
          "He tells funny childhood stories",
          "He flies a bright red kite",
          "He checks messages on his phone",
        ],
        correct: 1,
        explanation: "Paragraph 1 says: 'His grandfather wears his favorite straw hat and tells funny childhood stories.'",
      },
      {
        id: "r43_q2",
        text: "Who brings chilled watermelon and cold lemonade?",
        options: [
          "Grandmother and Lan",
          "Tuan's parents",
          "Aunt Hoa and Cousin Min",
          "Younger brother Nam",
        ],
        correct: 2,
        explanation: "Paragraph 2 says: 'Aunt Hoa and Cousin Min arrive carrying chilled watermelon slices and cold lemonade.'",
      },
      {
        id: "r43_q3",
        text: "How often does Tuan's family hold this park picnic?",
        options: [
          "Every Wednesday night",
          "Once a month on Sunday",
          "Only on New Year's Day",
          "Twice every week",
        ],
        correct: 1,
        explanation: "The opening line explains: 'Once a month on a sunny Sunday, Tuan's whole family gathers beside Swan Lake.'",
      },
    ],
  }),

  // Unit 9 Stage 5 (t_basic_kitchen_utensils)
  makeRoadmapPassage({
    id: "r44",
    title: "Baking Simple Apple Pancakes in the Kitchen",
    category: "Lifestyle",
    level: "A1",
    icon: "🍳",
    duration: "3 min",
    passage:
      "Cooking breakfast on Saturday mornings is easier when every kitchen tool sits neatly in place. Start by placing two fresh red apples on a wooden cutting board, peel them carefully, and slice them into thin pieces with a clean knife.\n\nNext, grab a large ceramic mixing bowl and a metal whisk. Crack one farm egg, pour in half a cup of milk, and stir flour slowly until the smooth batter has zero lumps. Remember not to rush!\n\nHeat a non-stick frying pan on medium fire with a small spoon of golden butter. Pour one ladle of batter into the pan, cook for two minutes, and flip gently with a flat spatula. Serve warm with honey!",
    translation:
      "Nấu bữa sáng vào thứ Bảy sẽ dễ dàng hơn nhiều khi mọi dụng cụ nhà bếp đều được đặt gọn đúng chỗ. Hãy bắt đầu bằng việc đặt hai quả táo đỏ tươi lên chiếc thớt gỗ, gọt vỏ cẩn thận rồi thái thành các lát mỏng bằng dao sạch.\n\nTiếp theo, lấy một tô trộn gốm lớn và cây phới lồng kim loại. Đập một quả trứng gà ta, rót vào nửa cốc sữa tươi rồi khuấy bột từ từ cho tới khi hỗn hợp mịn màng không còn vón cục. Nhớ đừng làm vội vàng nhé!\n\nLàm nóng chảo chống dính ở mức lửa vừa cùng một thìa nhỏ bơ vàng. Múc một muôi bột đổ vào chảo, rán khoảng hai phút rồi lật nhẹ bằng chiếc xẻng lật bản dẹt. Thưởng thức khi còn ấm với mật ong nhé!",
    vocabularies: [
      { word: "cutting board", ipa: "/ˈkʌt̬.ɪŋ bɔːrd/", pos: "n", meaning: "cái thớt" },
      { word: "whisk", ipa: "/wɪsk/", pos: "n", meaning: "cây phới đánh trứng" },
      { word: "spatula", ipa: "/ˈspætʃ.ə.lə/", pos: "n", meaning: "xẻng lật đồ chiên" },
      { word: "batter", ipa: "/ˈbæt̬.ɚ/", pos: "n", meaning: "hỗn hợp bột sệt" },
    ],
    questions: [
      {
        id: "r44_q1",
        text: "What are the two red apples cut on?",
        options: [
          "A glass dinner plate",
          "A wooden cutting board",
          "A silver baking tray",
          "A plastic bowl cover",
        ],
        correct: 1,
        explanation: "Paragraph 1 says: 'placing two fresh red apples on a wooden cutting board, peel them carefully.'",
      },
      {
        id: "r44_q2",
        text: "At what heat level should you warm the frying pan?",
        options: [
          "Very high flame",
          "Lowest simmer setting",
          "Medium fire",
          "Cold oven grill",
        ],
        correct: 2,
        explanation: "Paragraph 3 instructs: 'Heat a non-stick frying pan on medium fire with a small spoon of golden butter.'",
      },
      {
        id: "r44_q3",
        text: "Which tool is used to flip each pancake gently?",
        options: [
          "A flat spatula",
          "A metal whisk",
          "A deep soup ladle",
          "A small teaspoon",
        ],
        correct: 0,
        explanation: "The passage mentions: 'flip gently with a flat spatula.'",
      },
    ],
  }),

  // Unit 13 Stage 5 (t_basic_body_parts)
  makeRoadmapPassage({
    id: "r45",
    title: "Keeping Fit From Head to Toe Every Day",
    category: "Health",
    level: "A2",
    icon: "💪",
    duration: "3 min",
    passage:
      "Modern students often spend six or seven hours gazing down at bright phone and laptop screens, which quickly makes our necks stiff and our shoulders ache. Fortunately, three easy five-minute habits protect our human body from head to toe.\n\nFirst, every forty minutes, blink your tired eyes slowly and focus on a green tree twenty feet outside your window. This gentle eye break keeps vision clear and stops dull forehead pain. Roll both wrists and stretch all ten fingers wide.\n\nSecond, sit upright so your spine stays tall while your feet rest flat upon the floor. Stand up to swing your arms and bend your knees ten times before dinner. Healthy posture builds athletic energy and confidence!",
    translation:
      "Học sinh hiện đại thường dành sáu tới bảy tiếng cúi nhìn màn hình điện thoại và máy tính sáng rực, điều dễ làm mỏi cứng vùng cổ và đau nhức đôi vai. May mắn thay, ba thói quen đơn giản năm phút giúp bảo vệ cơ thể từ đầu đến chân.\n\nĐầu tiên, cứ mỗi bốn mươi phút, hãy chớp mắt thư giãn nhẹ nhàng và phóng tầm mắt nhìn hàng cây xanh cách hai mươi bước bên ngoài cửa sổ. Quãng nghỉ mắt êm dịu này giữ thị lực sáng rõ và ngăn đau âm ỉ vùng trán. Xoay tròn cổ tay và duỗi căng cả mười ngón tay.\n\nThứ hai, hãy ngồi thẳng lưng để cột sống vươn cao trong lúc hai bàn chân đặt phẳng vững vàng trên sàn nhà. Đứng dậy vung tay và gập đầu gối mười nhịp trước bữa tối. Tư thế chuẩn tạo nên nguồn năng lượng khỏe khoắn và phong thái tự tin!",
    vocabularies: [
      { word: "posture", ipa: "/ˈpɑːs.tʃɚ/", pos: "n", meaning: "tư thế (đứng/ngồi)" },
      { word: "stiff", ipa: "/stɪf/", pos: "adj", meaning: "đau cứng, mỏi" },
      { word: "forehead", ipa: "/ˈfɔːr.hed/", pos: "n", meaning: "vùng trán" },
      { word: "wrist", ipa: "/rɪst/", pos: "n", meaning: "cổ tay" },
    ],
    questions: [
      {
        id: "r45_q1",
        text: "Why do students often get stiff necks and aching shoulders?",
        options: [
          "From jogging too fast every morning",
          "From looking down at screens for long hours",
          "From carrying small paper notebooks",
          "From sleeping on soft cotton pillows",
        ],
        correct: 1,
        explanation: "Paragraph 1 points out spending 'six or seven hours gazing down at bright phone and laptop screens.'",
      },
      {
        id: "r45_q2",
        text: "How often should students take a gentle eye break?",
        options: [
          "Every ten minutes",
          "Every forty minutes",
          "Once every morning",
          "Only right before bedtime",
        ],
        correct: 1,
        explanation: "Paragraph 2 explains: 'First, every forty minutes, blink your tired eyes slowly and focus on a green tree.'",
      },
      {
        id: "r45_q3",
        text: "How should your feet be placed while sitting upright?",
        options: [
          "Crossed high under the desk",
          "Resting flat upon the floor",
          "Lifted onto a sofa pillow",
          "Resting on tiptoes",
        ],
        correct: 1,
        explanation: "Paragraph 3 guides: 'sit upright so your spine stays tall while your feet rest flat upon the floor.'",
      },
    ],
  }),

  // Unit 15 Stage 5 (t_basic_places_directions)
  makeRoadmapPassage({
    id: "r46",
    title: "Walking Directions to Central History Museum",
    category: "Travel",
    level: "A2",
    icon: "🧭",
    duration: "3 min",
    passage:
      "Dear Visitors, welcome to Old Town Railway Station! Reaching the Central History Museum takes less than twelve relaxing minutes on foot, so you do not need an expensive taxi ride.\n\nStep out through Main Exit A onto Riverbank Avenue and walk straight ahead past the yellow post office. At the second busy traffic intersection, turn left onto Maple Street and cross carefully using the white pedestrian crossing.\n\nContinue walking for two short city blocks past Green Leaf Bakery and the public fountain. You will soon spot the Central History Museum right on your right-hand side, directly opposite City Art Library. Admission counters stand beside the stone lion statues!",
    translation:
      "Kính gửi Quý khách tham quan, chào mừng tới Ga Đường sắt Phố Cổ! Di chuyển tới Bảo tàng Lịch sử Trung tâm chỉ mất chưa đầy mười hai phút đi bộ thư giãn, nên bạn không cần bắt xe taxi đắt đỏ đâu.\n\nHãy bước ra theo Cổng Chính A xuống Đại lộ Bờ Sông và đi thẳng về phía trước ngang qua bưu điện màu vàng. Tại ngã tư đèn giao thông thứ hai khá đông đúc, hãy rẽ trái sang Phố Maple rồi qua đường cẩn thận theo vạch kẻ dành cho người đi bộ.\n\nTiếp tục đi bộ thêm hai khu phố ngắn qua Tiệm Bánh Lá Xanh và đài phun nước công cộng. Bạn sẽ nhanh chóng nhìn thấy Bảo tàng Lịch sử Trung tâm nằm ngay bên phía tay phải, đối diện trực tiếp Thư viện Nghệ thuật Thành phố. Quầy bán vé đặt ngay cạnh cặp tượng sư tử đá!",
    vocabularies: [
      { word: "intersection", ipa: "/ˌɪn.t̬ɚˈsek.ʃən/", pos: "n", meaning: "ngã tư giao lộ" },
      { word: "pedestrian crossing", ipa: "/pəˈdes.tri.ən ˈkrɔː.sɪŋ/", pos: "n", meaning: "vạch qua đường cho người đi bộ" },
      { word: "opposite", ipa: "/ˈɑː.pə.zɪt/", pos: "prep", meaning: "đối diện" },
      { word: "admission", ipa: "/ədˈmɪʃ.ən/", pos: "n", meaning: "vé vào cửa" },
    ],
    questions: [
      {
        id: "r46_q1",
        text: "How long does it take to walk from Old Town Station to the museum?",
        options: [
          "Less than twelve minutes",
          "Nearly thirty minutes",
          "Only two minutes",
          "Forty-five minutes",
        ],
        correct: 0,
        explanation: "Paragraph 1 says: 'takes less than twelve relaxing minutes on foot.'",
      },
      {
        id: "r46_q2",
        text: "Where should visitors turn left onto Maple Street?",
        options: [
          "Outside Main Exit B",
          "At the first yellow mailbox",
          "At the second busy traffic intersection",
          "Right behind the public fountain",
        ],
        correct: 2,
        explanation: "Paragraph 2 instructs: 'At the second busy traffic intersection, turn left onto Maple Street.'",
      },
      {
        id: "r46_q3",
        text: "Which landmark sits directly opposite the museum?",
        options: [
          "City Art Library",
          "The yellow post office",
          "Green Leaf Bakery",
          "Old Town Train Depot",
        ],
        correct: 0,
        explanation: "Paragraph 3 notes the museum is 'directly opposite City Art Library.'",
      },
    ],
  }),

  // Unit 19 Stage 5 (t_basic_school_stationery)
  makeRoadmapPassage({
    id: "r47",
    title: "Exam Study Rules at Oakwood High School",
    category: "Education",
    level: "A2",
    icon: "🎓",
    duration: "3 min",
    passage:
      "Next Monday marks the start of spring final examinations across all grades at Oakwood High School. Teachers encourage students to organize notebooks early, sleep well, and follow clear hall rules to ensure calm focus.\n\nEvery student must arrive at the exam classroom fifteen minutes before the morning bell and place zipped backpacks near the whiteboard. You have to keep black pens, clear rulers, and simple calculators on top of your desk—digital smartwatches are strictly prohibited.\n\nBetween afternoon review workshops, quiet study tables remain open in the campus library until six PM. Ask math tutors for extra help whenever tricky equations confuse you, and remember to hand in library textbooks before Friday afternoon!",
    translation:
      "Thứ Hai tuần tới đánh dấu khởi đầu kỳ thi cuối kỳ mùa xuân ở toàn bộ các khối lớp trường Trung học Oakwood. Thầy cô khuyến khích học sinh sắp xếp vở ghi từ sớm, ngủ đủ giấc và tuân thủ nội quy hành lang rõ ràng nhằm giữ sự tập trung.\n\nMỗi học sinh bắt buộc phải có mặt tại phòng thi trước tiếng chuông sáng mười lăm phút và đặt balo đã kéo khóa gần bảng trắng. Bạn phải để sẵn bút mực đen, thước kẻ trong và máy tính đơn giản trên mặt bàn—đồng hồ thông minh kỹ thuật số bị nghiêm cấm hoàn toàn.\n\nGiữa các buổi phụ đạo buổi chiều, các bàn tự học yên tĩnh tại thư viện trường vẫn mở cửa tới sáu giờ tối. Đừng ngại hỏi gia sư toán khi gặp phương trình hóc búa và nhớ nộp lại sách giáo khoa mượn thư viện trước chiều Thứ Sáu nhé!",
    vocabularies: [
      { word: "examination", ipa: "/ɪɡˌzæm.əˈneɪ.ʃən/", pos: "n", meaning: "kỳ thi" },
      { word: "prohibited", ipa: "/prəˈhɪb.ə.t̬ɪd/", pos: "adj", meaning: "bị nghiêm cấm" },
      { word: "tutor", ipa: "/ˈtuː.t̬ɚ/", pos: "n", meaning: "gia sư, người hướng dẫn" },
      { word: "equation", ipa: "/ɪˈkweɪ.ʒən/", pos: "n", meaning: "phương trình toán học" },
    ],
    questions: [
      {
        id: "r47_q1",
        text: "When must students arrive at the examination room?",
        options: [
          "Five minutes after the bell",
          "Fifteen minutes before the bell",
          "Right at lunchtime",
          "At six PM sharp",
        ],
        correct: 1,
        explanation: "Paragraph 2 says: 'must arrive at the exam classroom fifteen minutes before the morning bell.'",
      },
      {
        id: "r47_q2",
        text: "Which item is strictly prohibited on top of exam desks?",
        options: [
          "Black ink pens",
          "Clear plastic rulers",
          "Simple calculators",
          "Digital smartwatches",
        ],
        correct: 3,
        explanation: "Paragraph 2 warns: 'digital smartwatches are strictly prohibited.'",
      },
      {
        id: "r47_q3",
        text: "Until what hour do quiet library study tables remain open?",
        options: [
          "Four o'clock",
          "Five thirty",
          "Six PM",
          "Eight PM",
        ],
        correct: 2,
        explanation: "Paragraph 3 tells students: 'quiet study tables remain open in the campus library until six PM.'",
      },
    ],
  }),

  // Unit 23 Stage 5 (t_basic_hotel_accommodation)
  makeRoadmapPassage({
    id: "r48",
    title: "Warm Welcome at Sunrise Riverside Hotel",
    category: "Travel",
    level: "A2",
    icon: "🏨",
    duration: "3 min",
    passage:
      "Last weekend, our family booked two quiet double rooms with river balconies at Sunrise Riverside Hotel. When we walked through the glass lobby doors after a long train journey, a smiling receptionist greeted us promptly and handled our check-in in just three minutes.\n\nOur fourth-floor room felt spotless and cozy, featuring cool air conditioning, a tiny safe for passports, and complimentary herbal tea beside crisp cotton towels. From six thirty to nine thirty every morning, guests enjoyed a fresh breakfast buffet offering warm noodle soup, crispy croissants, and tropical fruit.\n\nBefore checkout on Sunday afternoon, the front desk kindly stored our heavy suitcases for four free hours so we could buy souvenirs nearby. Helpful hospitality made our short stay unforgettable!",
    translation:
      "Cuối tuần qua, gia đình tôi đã đặt hai phòng đôi yên tĩnh có ban công hướng sông tại Khách sạn Ven Sông Bình Minh. Khi chúng tôi bước qua cửa kính sảnh lễ tân sau chuyến tàu dài, một nhân viên lễ tân tươi cười đón tiếp nhanh nhẹn và hoàn tất thủ tục nhận phòng chỉ trong ba phút.\n\nCăn phòng ở tầng bốn sạch bong và ấm cúng, trang bị điều hòa mát mẻ, két sắt nhỏ cất hộ chiếu cùng trà thảo mộc miễn phí cạnh chồng khăn bông trắng tinh. Từ sáu rưỡi tới chín rưỡi mỗi sáng, khách lưu trú được thưởng thức buffet sáng tươi ngon với phở nóng, bánh sừng bò giòn tan và trái cây nhiệt đới.\n\nTrước khi trả phòng chiều Chủ Nhật, quầy lễ tân còn chu đáo giữ giúp hành lý nặng miễn phí suốt bốn tiếng để nhà tôi kịp mua quà lưu niệm gần đó. Lòng hiếu khách tận tâm khiến kỳ nghỉ ngắn trở nên khó quên!",
    vocabularies: [
      { word: "receptionist", ipa: "/rɪˈsep.ʃən.ɪst/", pos: "n", meaning: "nhân viên lễ tân" },
      { word: "complimentary", ipa: "/ˌkɑːm.pləˈmen.t̬ɚ.i/", pos: "adj", meaning: "miễn phí đi kèm" },
      { word: "luggage", ipa: "/ˈlʌɡ.ɪdʒ/", pos: "n", meaning: "hành lý" },
      { word: "hospitality", ipa: "/ˌhɑː.spɪˈtæl.ə.t̬i/", pos: "n", meaning: "sự hiếu khách, chu đáo" },
    ],
    questions: [
      {
        id: "r48_q1",
        text: "How quickly did the receptionist complete the family's check-in?",
        options: [
          "In thirty seconds",
          "In three minutes",
          "In twenty minutes",
          "After half an hour",
        ],
        correct: 1,
        explanation: "Paragraph 1 says the receptionist 'handled our check-in in just three minutes.'",
      },
      {
        id: "r48_q2",
        text: "During which hours is the complimentary breakfast buffet served?",
        options: [
          "6:00 AM to 8:00 AM",
          "6:30 AM to 9:30 AM",
          "7:00 AM to 10:30 AM",
          "8:00 AM to 11:00 AM",
        ],
        correct: 1,
        explanation: "Paragraph 2 specifies: 'From six thirty to nine thirty every morning, guests enjoyed a fresh breakfast buffet.'",
      },
      {
        id: "r48_q3",
        text: "How did the front desk assist the family before Sunday checkout?",
        options: [
          "Booked free return plane tickets",
          "Upgraded them to a rooftop pool villa",
          "Stored their heavy suitcases free for four hours",
          "Delivered warm noodle soup to the train station",
        ],
        correct: 2,
        explanation: "Paragraph 3 notes: 'the front desk kindly stored our heavy suitcases for four free hours.'",
      },
    ],
  }),
];
