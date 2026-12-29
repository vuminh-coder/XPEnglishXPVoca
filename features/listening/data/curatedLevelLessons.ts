import { parseListeningMarkdown, ListeningLesson } from "../utils/listeningParser";

// === 5 CURATED BEGINNER (A1 - A2) MASTER EDITION LESSONS ===

const LESSON_A1_001_MD = `---
id: listen_a1_001
title: "Ordering Breakfast at a Downtown Café"
level: "Easy"
duration: "0:50"
category: "Daily Life"
accent: "en-US"
tags: ["Café", "Breakfast", "Food", "Beginner"]
---

# VOCABULARY
- croissant /kwɑːˈsɑːŋ/ (noun): bánh sừng bò. E.g., I would like a warm butter croissant.
-- Detail: Bánh mì nướng nghìn lớp hình trăng khuyết xuất xứ Pháp, có lớp vỏ giòn và hương bơ thơm béo.
-- Collocations: butter croissant | fresh croissant
- honey /ˈhʌn.i/ (noun): mật ong. E.g., Could I have a little honey on the side with my coffee?
-- Detail: Chất lỏng ngọt tự nhiên do ong tạo ra, hay dùng pha trà, ăn kèm bánh mì hoặc làm dịu cổ họng.
-- Collocations: raw honey | spoonful of honey
- receipt /rɪˈsiːt/ (noun): hóa đơn. E.g., Would you like your printed receipt in the bag?
-- Detail: Biên lai giấy hoặc hóa đơn điện tử chứng minh giao dịch thanh toán thành công làm căn cứ đổi trả.
-- Collocations: keep your receipt | digital receipt
- barista /bəˈriː.stə/ (noun): nhân viên pha chế cà phê. E.g., The barista will call your order number in two minutes.
-- Detail: Nhân viên chuyên pha chế cà phê máy như espresso, cappuccino và phục vụ tại quầy đồ uống.
-- Collocations: head barista | friendly barista
- pastry /ˈpeɪ.stri/ (noun): bánh nướng ngọt. E.g., The bakery offers a wide variety of fresh French pastry.
-- Detail: Các loại bánh nướng ngọt hoặc bánh vỏ ngàn lớp làm từ bột mì và bơ phục vụ cùng trà cà phê.
-- Collocations: fresh pastry | pastry chef

# GRAMMAR
- Lời đề nghị lịch sự với "Would you like"
-- Explanation: Cấu trúc "Would you like..." giúp câu yêu cầu, xin phép hoặc mời khách trở nên nhã nhặn và giàu tính hợp tác hơn hẳn câu mệnh lệnh.
-- Example: Certainly! Would you like that for here or to go?
-- SentenceId: s_listen_a1_001_3
- Câu hỏi xin hướng dẫn với "should"
-- Explanation: Cấu trúc đảo "Where should I" dùng để hỏi lịch sự xem bản thân cần làm gì hoặc nên xử lý ra sao theo đúng quy trình.
-- Example: Thank you! Where should I wait to pick up my fresh coffee and pastry?
-- SentenceId: s_listen_a1_001_9

# TRANSCRIPT
[00:00.00] [[Barista]] Good morning! Welcome to Sunrise Bakery. {Good:0, morning:400, Welcome:800, to:1200, Sunrise:1400, Bakery:1900}
:: Việt: Chào buổi sáng! Chào mừng quý khách đến với tiệm bánh Sunrise.
:: IPA: /ɡʊd ˈmɔːrnɪŋ! ˈwelkəm tuː ˈsʌnˌraɪz ˈbeɪkəri./

[00:03.50] [[Customer]] Hello! I would like a cup of hot black coffee and a fresh butter croissant, please. {Hello:0, I:400, would:600, like:800, a:1000, cup:1200, of:1400, hot:1600, black:1900, coffee:2300, and:2800, a:3000, fresh:3200, butter:3600, croissant:4100, please:4800}
:: Việt: Xin chào! Cho tôi một ly cà phê đen nóng và một chiếc bánh sừng bò bơ tươi nhé.
:: IPA: /həˈloʊ! aɪ wʊd laɪk ə kʌp ʌv hɑːt blæk ˈkɑːfi ənd ə freʃ ˈbʌtər ˌkwɑːˈsɑːnt, pliːz./

[00:09.50] [[Barista]] Certainly! Would you like that for here or to go? {Certainly:0, Would:700, you:900, like:1100, that:1300, for:1600, here:1800, or:2100, to:2300, go:2500}
:: Việt: Dạ chắc chắn rồi! Quý khách dùng ở đây hay mang đi ạ?
:: IPA: /ˈsɜːrtənli! wʊd juː laɪk ðæt fɔːr hiːr ɔːr tuː ɡoʊ?/

[00:13.20] [[Customer]] To go, please. Also, could I have a little honey on the side? {To:0, go:300, please:600, Also:1200, could:1600, I:1800, have:2000, a:2200, little:2400, honey:2700, on:3100, the:3300, side:3500}
:: Việt: Cho tôi mang đi nhé. Ngoài ra, cho tôi xin thêm một chút mật ong riêng được không?
:: IPA: /tuː ɡoʊ, pliːz. ˈɔːlsoʊ, kʊd aɪ hæv ə ˈlɪtəl ˈhʌni ɑːn ðə saɪd?/

[00:18.00] [[Barista]] Of course. That will be five dollars and fifty cents in total. {Of:0, course:300, That:800, will:1100, be:1300, five:1500, dollars:1900, and:2400, fifty:2600, cents:3100, in:3600, total:3800}
:: Việt: Vâng được chứ ạ. Tổng cộng của quý khách hết 5 đô la và 50 xu.
:: IPA: /ʌv kɔːrs. ðæt wɪl biː faɪv ˈdɑːlərz ənd ˈfɪfti sents ɪn ˈtoʊtəl./

[00:23.00] [[Customer]] Here is my card. Thank you very much! {Here:0, is:300, my:500, card:700, Thank:1200, you:1500, very:1700, much:2000}
:: Việt: Thẻ của tôi đây. Cảm ơn bạn rất nhiều!
:: IPA: /hiːr ɪz maɪ kɑːrd. θæŋk juː ˈveri mʌtʃ!/

[00:27.00] [[Barista]] You can insert your card into the chip reader right here. {You:0, can:300, insert:600, your:1100, card:1300, into:1700, the:2000, chip:2200, reader:2600, right:3100, here:3400}
:: Việt: Bạn có thể cắm thẻ vào đầu đọc chip ngay tại đây.
:: IPA: /juː kæn ˌɪnˈsɜːrt jɔːr kɑːrd ˈɪntu ðə tʃɪp ˈriːdər raɪt hiːr./

[00:31.50] [[Barista]] Perfect, the payment went through. Here is your receipt and order number twelve. {Perfect:0, the:700, payment:900, went:1400, through:1700, Here:2200, is:2500, your:2700, receipt:2900, and:3400, order:3600, number:4000, twelve:4400}
:: Việt: Hoàn tất rồi, thanh toán đã thành công. Đây là hóa đơn và số thứ tự mười hai của bạn.
:: IPA: /pərˈfekt, ðə ˈpeɪmənt went θruː. hiːr ɪz jɔːr rɪˈsiːt ənd ˈɔːrdər ˈnʌmbər twelv./

[00:37.00] [[Customer]] Thank you! Where should I wait to pick up my fresh coffee and pastry? {Thank:0, you:300, Where:800, should:1100, I:1300, wait:1500, to:1800, pick:2000, up:2300, my:2500, fresh:2800, coffee:3200, and:3600, pastry:3900}
:: Việt: Cảm ơn bạn! Tôi nên đứng đợi lấy cà phê nóng và bánh ngọt ở đâu?
:: IPA: /θæŋk juː! wer ʃʊd aɪ weɪt tuː pɪk ʌp maɪ freʃ ˈkɑːfi ənd ˈpeɪstri?/

[00:42.50] [[Barista]] Please wait by the pickup counter on the left; the barista will call your number in two minutes. {Please:0, wait:400, by:700, the:900, pickup:1100, counter:1600, on:2100, the:2300, left:2500, the:3100, barista:3300, will:3900, call:4100, your:4400, number:4600, in:5100, two:5300, minutes:5600}
:: Việt: Xin vui lòng chờ cạnh quầy nhận đồ bên tay trái; nhân viên pha chế sẽ gọi số của bạn sau hai phút nữa.
:: IPA: /pliːz weɪt baɪ ðə ˈpɪˌkʌp ˈkaʊntər ɑːn ðə left; ðə bɑːˈriːstə wɪl kɔːl jɔːr ˈnʌmbər ɪn tuː ˈmɪnəts./

# QUIZ
Q1: What breakfast items did the customer order?
* [x] Hot black coffee and a fresh butter croissant
* [ ] Iced cappuccino with extra foam and a chocolate muffin
* [ ] Green tea and a toasted bagel
* [ ] Orange juice and a bowl of oatmeal
-- Explanation: The customer states: "I would like a cup of hot black coffee and a fresh butter croissant, please."

Q2: How does the customer prefer to receive their order?
* [ ] Dine-in at the terrace table
* [x] To go with honey on the side
* [ ] Delivered to their office address
* [ ] Kept in storage until evening
-- Explanation: The customer responds: "To go, please. Also, could I have a little honey on the side?"

Q3: How much does the order cost in total?
* [ ] Three dollars and seventy-five cents
* [ ] Four dollars and twenty cents
* [x] Five dollars and fifty cents
* [ ] Six dollars and ninety cents
-- Explanation: The cashier confirms: "That will be five dollars and fifty cents in total."

Q4: Where should the customer collect their finished food and drink?
* [ ] At the main store entrance near the street
* [ ] By the outdoor patio seating area
* [ ] From the drive-through window
* [x] At the pickup counter on the left
-- Explanation: The staff member instructs: "Please wait by the pickup counter on the left; the barista will call your number in two minutes."
`;

const LESSON_A1_002_MD = `---
id: listen_a1_002
title: "Asking for Directions in the City Center"
level: "Easy"
duration: "0:52"
category: "Travel"
accent: "en-US"
tags: ["Directions", "Street", "Travel", "Beginner"]
---

# VOCABULARY
- traffic light /ˈtræf.ɪk laɪt/ (noun): đèn giao thông. E.g., Walk straight down this street until you reach the traffic light.
-- Detail: Cột đèn tín hiệu ba màu xanh đỏ vàng điều tiết luồng xe cộ và người đi bộ tại ngã tư.
-- Collocations: at the traffic light | wait for the traffic light
- post office /ˈpoʊst ˌɔː.fɪs/ (noun): bưu điện. E.g., The central library stands right opposite the post office.
-- Detail: Điểm bưu cục nhà nước cung cấp dịch vụ gửi thư từ, bưu kiện và chuyển phát nhanh.
-- Collocations: nearest post office | visit the post office
- block /blɑːk/ (noun): dãy nhà, tòa nhà. E.g., Walk two blocks straight ahead.
-- Detail: Một đoạn phố nằm giữa hai con đường cắt ngang, thường dùng để ước lượng khoảng cách đi bộ.
-- Collocations: walk two blocks | city block
- opposite /ˈɑː.pə.zɪt/ (prep): đối diện. E.g., The bookstore is right opposite the bank.
-- Detail: Vị trí đối diện qua mặt đường hoặc dãy hành lang; nghĩa khác là trái ngược hoàn toàn.
-- Collocations: opposite the post office | exact opposite
- courtyard /ˈkɔːrt.jɑːrd/ (noun): sân trong, khoảng sân. E.g., People enjoy relaxing in the sunny library courtyard.
-- Detail: Khoảng sân thoáng có mái mở nằm lọt giữa các khối nhà, thường trồng cây xanh và đặt ghế nghỉ.
-- Collocations: sunny courtyard | inner courtyard

# GRAMMAR
- Câu hỏi gián tiếp / Mệnh đề danh ngữ (Indirect Question)
-- Explanation: Trong phần "tell me where the nearest central library ...", chủ ngữ đứng trước động từ theo trật tự câu trần thuật thay vì đảo trợ động từ như câu hỏi trực tiếp.
-- Example: Excuse me, could you tell me where the nearest central library is?
-- SentenceId: s_listen_a1_002_1
- Câu bị động (is located)
-- Explanation: Dạng bị động "is located" đưa sự việc hoặc đối tượng được xử lý làm trọng tâm câu nhằm tạo giọng điệu khách quan, chuyên nghiệp.
-- Example: Yes, Central Rose Park is located right behind the library courtyard.
-- SentenceId: s_listen_a1_002_8

# TRANSCRIPT
[00:00.00] [[Traveler]] Excuse me, could you tell me where the nearest central library is? {Excuse:0, me:400, could:800, you:1000, tell:1200, me:1400, where:1600, the:1900, nearest:2100, central:2600, library:3100, is:3700}
:: Việt: Xin lỗi, bạn có thể chỉ giúp tôi thư viện trung tâm gần nhất ở đâu không?
:: IPA: /ɪkˈskjuːs miː, kʊd juː tel miː wer ðə ˈnɪrəst ˈsentrəl ˈlaɪbreˌriː ɪz?/

[00:05.00] [[Local]] Yes, of course! Walk straight down this street for two blocks until you reach the traffic light. {Yes:0, of:300, course:600, Walk:1100, straight:1400, down:1800, this:2100, street:2400, for:2800, two:3000, blocks:3300, until:3800, you:4200, reach:4400, the:4800, traffic:5000, light:5500}
:: Việt: Vâng, tất nhiên rồi! Bạn cứ đi thẳng con phố này qua hai dãy nhà cho đến khi gặp đèn giao thông.
:: IPA: /jes, ʌv kɔːrs! wɔːk streɪt daʊn ðɪs striːt fɔːr tuː blɑːks ənˈtɪl juː riːtʃ ðə ˈtræfɪk laɪt./

[00:11.80] [[Local]] At the traffic light, turn right onto Elm Street. {At:0, the:300, traffic:500, light:1000, turn:1400, right:1700, onto:2100, Elm:2500, Street:2800}
:: Việt: Tại cột đèn giao thông, bạn hãy rẽ phải vào đường Elm nhé.
:: IPA: /æt ðə ˈtræfɪk laɪt, tɜːrn raɪt ˈɑːntu elm striːt./

[00:15.50] [[Local]] The library is a large stone building on your left, right opposite the post office. {The:0, library:300, is:800, a:1000, large:1200, stone:1600, building:2000, on:2500, your:2700, left:2900, right:3400, opposite:3700, the:4300, post:4500, office:4800}
:: Việt: Thư viện là một tòa nhà lớn bằng đá ở bên tay trái bạn, nằm ngay đối diện bưu điện.
:: IPA: /ðə ˈlaɪbreˌriː ɪz ə lɑːrdʒ stoʊn ˈbɪldɪŋ ɑːn jɔːr left, raɪt ˈɑːpəzət ðə poʊst ˈɔːfɪs./

[00:21.50] [[Traveler]] That sounds very easy to find. How long does it take to walk there? {That:0, sounds:400, very:800, easy:1100, to:1500, find:1700, How:2200, long:2500, does:2800, it:3000, take:3200, to:3500, walk:3700, there:4100}
:: Việt: Nghe có vẻ rất dễ tìm. Đi bộ đến đó mất bao lâu vậy bạn?
:: IPA: /ðæt saʊndz ˈveri ˈiːzi tuː faɪnd. haʊ lɔːŋ dʌz ɪt teɪk tuː wɔːk ðer?/

[00:26.50] [[Local]] It takes only about five minutes. Have a wonderful day! {It:0, takes:300, only:700, about:1000, five:1400, minutes:1800, Have:2400, a:2600, wonderful:2800, day:3400}
:: Việt: Chỉ mất khoảng năm phút thôi. Chúc bạn một ngày tốt lành!
:: IPA: /ɪt teɪks ˈoʊnli əˈbaʊt faɪv ˈmɪnəts. hæv ə ˈwʌndərfəl deɪ!/

[00:31.00] [[Traveler]] Thank you so much! Is there a public park or garden nearby where I can sit and read? {Thank:0, you:300, so:600, much:800, Is:1300, there:1500, a:1700, public:1900, park:2400, or:2700, garden:2900, nearby:3400, where:3900, I:4200, can:4400, sit:4700, and:5000, read:5200}
:: Việt: Cảm ơn bạn rất nhiều! Gần đó có công viên hay hoa viên công cộng nào để tôi có thể ngồi đọc sách không?
:: IPA: /θæŋk juː soʊ mʌtʃ! ɪz ðer ə ˈpʌblɪk pɑːrk ɔːr ˈɡɑːrdən ˈnɪrˈbaɪ wer aɪ kæn sɪt ənd riːd?/

[00:37.00] [[Local]] Yes, Central Rose Park is located right behind the library courtyard. {Yes:0, Central:600, Rose:1100, Park:1500, is:1900, located:2100, right:2600, behind:2900, the:3400, library:3600, courtyard:4100}
:: Việt: Có chứ, Công viên Central Rose nằm ngay sau khoảng sân của thư viện đấy.
:: IPA: /jes, ˈsentrəl roʊz pɑːrk ɪz ˈloʊˌkeɪtəd raɪt bɪˈhaɪnd ðə ˈlaɪbreˌriː ˈkɔːrˌtjɑːrd./

[00:42.50] [[Traveler]] That is wonderful to know. Are bicycles allowed inside the park grounds? {That:0, is:300, wonderful:600, to:1100, know:1300, Are:1800, bicycles:2100, allowed:2700, inside:3200, the:3600, park:3800, grounds:4300}
:: Việt: Thật tuyệt khi biết điều đó. Xe đạp có được phép đi vào trong khuôn viên công viên không bạn?
:: IPA: /ðæt ɪz ˈwʌndərfəl tuː noʊ. ɑːr ˈbaɪsɪkəlz əˈlaʊd ˌɪnˈsaɪd ðə pɑːrk ɡraʊndz?/

[00:48.00] [[Local]] Yes, there is a paved bike path along the lake, but you must ride slowly. {Yes:0, there:500, is:700, a:900, paved:1100, bike:1500, path:1800, along:2200, the:2600, lake:2800, but:3300, you:3600, must:3800, ride:4100, slowly:4400}
:: Việt: Có, có một lối đi trải nhựa dành cho xe đạp dọc bờ hồ, nhưng bạn phải đi chậm nhé.
:: IPA: /jes, ðer ɪz ə peɪvd baɪk pæθ əˈlɔːŋ ðə leɪk, bʌt juː mʌst raɪd ˈsloʊli./

# QUIZ
Q1: Where does the traveler want to go initially?
* [ ] The central post office
* [x] The nearest central library
* [ ] The city railway station
* [ ] The downtown medical clinic
-- Explanation: The traveler asks: "could you tell me where the nearest central library is?"

Q2: What direction should the traveler follow at the traffic light?
* [ ] Turn left into Oak Avenue
* [ ] Continue straight across the bridge
* [x] Turn right onto Elm Street
* [ ] Make a U-turn back to the subway station
-- Explanation: The local person instructs: "At the traffic light, turn right onto Elm Street."

Q3: Where is Central Rose Park situated?
* [ ] Across the street from the bank
* [ ] Next to the city council administrative hall
* [ ] Beside the downtown regional bus terminal
* [x] Right behind the library courtyard
-- Explanation: The guide explains: "Central Rose Park is located right behind the library courtyard."

Q4: What is the rule regarding riding bicycles inside the park grounds?
* [x] Permitted on the paved lake path while riding slowly
* [ ] Strictly prohibited for all visitors
* [ ] Permitted only during early morning hours before sunrise
* [ ] Allowed only with an official municipal racing permit
-- Explanation: The local resident mentions: "there is a paved bike path along the lake, but you must ride slowly."
`;

const LESSON_A1_003_MD = `---
id: listen_a1_003
title: "Hotel Reception Check-In and Room Amenities"
level: "Easy"
duration: "0:52"
category: "Travel"
accent: "en-GB"
tags: ["Hotel", "Reception", "Travel", "Beginner"]
---

# VOCABULARY
- reservation /ˌrez.ɚˈveɪ.ʃən/ (noun): sự đặt phòng, đặt chỗ. E.g., I have a hotel reservation under my name.
-- Detail: Lịch đặt bàn nhà hàng hoặc giữ phòng khách sạn đã được hệ thống xác nhận mã trước.
-- Collocations: make a reservation | confirm a reservation
- keycard /ˈkiː.kɑːrd/ (noun): thẻ từ mở khóa phòng. E.g., Touch your electronic keycard against the reader.
-- Detail: Thẻ nhựa gắn chip từ hoặc RFID dùng mở khóa cửa phòng khách sạn và kích hoạt thang máy.
-- Collocations: swipe a keycard | replacement keycard
- elevator /ˈel.ə.veɪ.t̬ɚ/ (noun): thang máy. E.g., Take the elevator up to the fourth floor.
-- Detail: Thang máy vận chuyển người và hàng hóa giữa các tầng trong tòa nhà cao tầng.
-- Collocations: take the elevator | hold the elevator
- complimentary /ˌkɑːm.pləˈmen.t̬ɚ.i/ (adj): miễn phí. E.g., Complimentary hot breakfast is served daily.
-- Detail: Các tiện ích hoặc món quà kèm theo được cung cấp miễn phí như lời cảm ơn dành cho khách hàng.
-- Collocations: complimentary breakfast | complimentary shuttle
- deluxe /dɪˈlʌks/ (adj): hạng sang, cao cấp. E.g., We have booked a deluxe double room for three nights.
-- Detail: Phân hạng phòng khách sạn hoặc dịch vụ cao cấp có diện tích rộng và tiện nghi vượt trội tiêu chuẩn.
-- Collocations: deluxe suite | deluxe room

# GRAMMAR
- Câu bị động (is served)
-- Explanation: Dạng bị động "is served" đưa sự việc hoặc đối tượng được xử lý làm trọng tâm câu nhằm tạo giọng điệu khách quan, chuyên nghiệp.
-- Example: Breakfast is served from seven to ten in the morning on the ground floor.
-- SentenceId: s_listen_a1_003_6
- Lời đề nghị lịch sự với "Could you"
-- Explanation: Cấu trúc "Could you..." giúp câu yêu cầu, xin phép hoặc mời khách trở nên nhã nhặn và giàu tính hợp tác hơn hẳn câu mệnh lệnh.
-- Example: Excellent. Could you also arrange a wake-up call for six-thirty tomorrow morning?
-- SentenceId: s_listen_a1_003_9

# TRANSCRIPT
[00:00.00] [[Receptionist]] Good afternoon, sir. Welcome to the Royal Garden Hotel. {Good:0, afternoon:400, sir:1000, Welcome:1400, to:1800, the:2000, Royal:2200, Garden:2600, Hotel:3100}
:: Việt: Kính chào quý khách. Chào mừng quý khách đến với Khách sạn Royal Garden.
:: IPA: /ɡʊd ˌɑːftəˈnuːn, sɜː. ˈwelkəm tuː ðə ˈrɔɪəl ˈɡɑːdən həʊˈtel./

[00:04.20] [[Mr. Miller]] Hello! I have a room reservation under the name David Miller. {Hello:0, I:500, have:700, a:900, room:1100, reservation:1400, under:2200, the:2500, name:2700, David:3000, Miller:3400}
:: Việt: Xin chào! Tôi có một phòng đã đặt trước dưới tên David Miller.
:: IPA: /həˈləʊ! aɪ hæv ə ruːm ˌrezəˈveɪʃən ˈʌndə ðə neɪm ˈdeɪvɪd ˈmɪlə./

[00:08.50] [[Receptionist]] Yes, Mr. Miller, we have you booked in a deluxe double room for three nights. {Yes:0, Mr:400, Miller:700, we:1200, have:1400, you:1600, booked:1800, in:2200, a:2400, deluxe:2600, double:3100, room:3500, for:3900, three:4100, nights:4500}
:: Việt: Vâng thưa ông Miller, chúng tôi đã xếp cho ông một phòng đôi cao cấp trong ba đêm.
:: IPA: /jes, ˈmɪstə. ˈmɪlə, wiː hæv juː bʊkt ɪn ə dəˈlʌks ˈdʌbəl ruːm fɔː θriː naɪts./

[00:14.00] [[Receptionist]] Here are your keycards for room 408 on the fourth floor. {Here:0, are:300, your:500, keycards:700, for:1300, room:1500, four-zero-eight:1800, on:2700, the:2900, fourth:3100, floor:3500}
:: Việt: Đây là thẻ phòng của ông cho phòng 408 ở tầng bốn ạ.
:: IPA: /hɪə ɑː jɔː ˈkiːkɑːdz fɔː ruːm fɔː əʊ eɪt ɒn ðə fɔːθ flɔː./

[00:18.50] [[Receptionist]] The elevators are just past the lounge on your right. {The:0, elevators:300, are:900, just:1100, past:1400, the:1700, lounge:1900, on:2400, your:2600, right:2800}
:: Việt: Thang máy ở ngay qua khỏi sảnh chờ phía bên tay phải của ông.
:: IPA: /ði ˈeləˌveɪtəz ɑː dʒʌst pɑːst ðə laʊndʒ ɒn jɔː raɪt./

[00:22.50] [[Receptionist]] Breakfast is served from seven to ten in the morning on the ground floor. {Breakfast:0, is:600, served:800, from:1300, seven:1600, to:2000, ten:2200, in:2600, the:2800, morning:3000, on:3500, the:3700, ground:3900, floor:4300}
:: Việt: Bữa sáng được phục vụ từ bảy đến mười giờ sáng tại tầng trệt.
:: IPA: /ˈbrekfəst ɪz sɜːvd frʌm ˈsevən tuː ten ɪn ðə ˈmɔːnɪŋ ɒn ðə ɡraʊnd flɔː./

[00:28.00] [[Mr. Miller]] Thank you very much. Is high-speed wireless internet included with the room? {Thank:0, you:300, very:500, much:800, Is:1300, high-speed:1600, wireless:2200, internet:2700, included:3300, with:3800, the:4000, room:4200}
:: Việt: Cảm ơn bạn rất nhiều. Phòng có bao gồm mạng internet không dây tốc độ cao không?
:: IPA: /θæŋk juː ˈveri mʌtʃ. ɪz haɪ spiːd ˈwaɪəlɪs ˈɪntəˌnet ˌɪnˈkluːdəd wɪð ðə ruːm?/

[00:33.50] [[Receptionist]] Yes, complimentary Wi-Fi is available everywhere; the password is printed on your keycard sleeve. {Yes:0, complimentary:600, Wi-Fi:1500, is:2000, available:2200, everywhere:2800, the:3500, password:3800, is:4300, printed:4500, on:5000, your:5200, keycard:5400, sleeve:6000}
:: Việt: Vâng, Wi-Fi miễn phí có ở khắp nơi; mật khẩu được in ngay trên bao đựng thẻ từ của quý khách.
:: IPA: /jes, ˌkɑːmpləˈmentəri waɪ faɪ ɪz əˈveɪləbəl ˈevriˌweə ðə ˈpæˌswɜːd ɪz ˈprɪntɪd ɒn jɔː ˈkiːkɑːd sliːv./

[00:40.00] [[Mr. Miller]] Excellent. Could you also arrange a wake-up call for six-thirty tomorrow morning? {Excellent:0, Could:800, you:1000, also:1200, arrange:1500, a:1800, wake-up:2000, call:2400, for:2700, six-thirty:3000, tomorrow:3600, morning:4100}
:: Việt: Tuyệt vời. Bạn có thể sắp xếp một cuộc gọi báo thức lúc 6 giờ 30 sáng mai giúp tôi được không?
:: IPA: /ˈeksələnt. kʊd juː ˈɔːlsəʊ ərˈeɪndʒ ə weɪk ʌp kɔːl fɔː sɪks ˈθɜːˌdiː təˈmɒˌrəʊ ˈmɔːnɪŋ?/

[00:46.50] [[Receptionist]] Absolutely, Mr. Miller, I have scheduled your wake-up call; enjoy your pleasant stay with us! {Absolutely:0, Mr:800, Miller:1100, I:1600, have:1800, scheduled:2000, your:2400, wake-up:2600, call:3000, enjoy:3400, your:3800, pleasant:4000, stay:4500, with:4800, us:5100}
:: Việt: Chắc chắn rồi, thưa ông Miller, tôi đã lên lịch cuộc gọi báo thức cho ông; chúc ông có một kỳ nghỉ thật dễ chịu!
:: IPA: /ˌæbsəˈluːtli, ˈmɪstə. ˈmɪlə, aɪ hæv ˈskedʒʊld jɔː weɪk ʌp kɔːl ˌenˈdʒɔɪ jɔː ˈplezənt steɪ wɪð ʌs!/

# QUIZ
Q1: How long is Mr. David Miller scheduled to stay at the hotel?
* [ ] For one single night
* [ ] For a full two-week business trip
* [x] For three nights in a deluxe double room
* [ ] For five days with an extended weekend package
-- Explanation: The receptionist confirms: "...booked in a deluxe double room for three nights."

Q2: Which room number was assigned to Mr. Miller?
* [ ] Room 208 on the second floor
* [ ] Room 314 on the third floor
* [ ] Room 502 on the top floor
* [x] Room 408 on the fourth floor
-- Explanation: The receptionist states: "Here are your keycards for room 408 on the fourth floor."

Q3: Where can the hotel guest find the Wi-Fi password?
* [x] Printed on the keycard sleeve
* [ ] On the lobby bulletin board
* [ ] Inside the television remote menu
* [ ] Sent via an SMS confirmation code
-- Explanation: The clerk states: "complimentary Wi-Fi is available everywhere; the password is printed on your keycard sleeve."

Q4: What time did the guest request a wake-up call for tomorrow morning?
* [ ] At 5:45 AM
* [x] At 6:30 AM
* [ ] At 7:15 AM
* [ ] At 8:00 AM
-- Explanation: Mr. Miller asks: "Could you also arrange a wake-up call for six-thirty tomorrow morning?"
`;

const LESSON_A1_004_MD = `---
id: listen_a1_004
title: "Grocery Shopping for Fresh Vegetables"
level: "Easy"
duration: "0:48"
category: "Shopping"
accent: "en-US"
tags: ["Shopping", "Grocery", "Vegetables", "Beginner"]
---

# VOCABULARY
- organic /ɔːrˈɡæn.ɪk/ (adj): hữu cơ. E.g., We buy certified organic tomatoes every week.
-- Detail: Thực phẩm trồng trọt tự nhiên không dùng thuốc trừ sâu tổng hợp hay phân bón hóa học.
-- Collocations: organic produce | certified organic
- aisle /aɪl/ (noun): lối đi giữa các kệ hàng. E.g., The olive oil is in aisle four.
-- Detail: Lối đi hẹp nằm giữa các dãy kệ hàng trong siêu thị hoặc giữa các hàng ghế trên máy bay.
-- Collocations: aisle seat | grocery aisle
- discount /ˈdɪs.kaʊnt/ (noun): giảm giá. E.g., There is a twenty percent discount on fresh apples.
-- Detail: Phần trăm hoặc số tiền giảm trừ trực tiếp khỏi giá niêm yết trong chương trình ưu đãi.
-- Collocations: seasonal discount | apply a discount
- produce /ˈprɑː.duːs/ (noun): nông sản, rau củ quả tươi. E.g., Our grocery store receives fresh local produce every morning.
-- Detail: Mặt hàng rau củ và trái cây tươi mới thu hoạch trưng bày tại quầy nông sản siêu thị.
-- Collocations: fresh produce | local produce
- cash /kæʃ/ (noun): tiền mặt. E.g., Will you pay with cash or credit card?
-- Detail: Tiền giấy và tiền xu dùng để chi trả trực tiếp ngay tại quầy mà không qua thẻ ngân hàng.
-- Collocations: pay with cash | short on cash

# GRAMMAR
- Lời đề nghị lịch sự với "Could you"
-- Explanation: Cấu trúc "Could you..." giúp câu yêu cầu, xin phép hoặc mời khách trở nên nhã nhặn và giàu tính hợp tác hơn hẳn câu mệnh lệnh.
-- Example: Hi there! Could you help me find the fresh organic tomatoes?
-- SentenceId: s_listen_a1_004_1
- Thì Tương lai đơn công bố kế hoạch (will take)
-- Explanation: Dùng "will take" để đưa ra cam kết hỗ trợ ngay lúc giao tiếp, công bố mốc vận hành tiếp theo hoặc nêu dự báo chắc chắn.
-- Example: That is a fantastic deal! I will take some right away.
-- SentenceId: s_listen_a1_004_5

# TRANSCRIPT
[00:00.00] [[Customer]] Hi there! Could you help me find the fresh organic tomatoes? {Hi:0, there:300, Could:800, you:1000, help:1200, me:1400, find:1600, the:1900, fresh:2100, organic:2500, tomatoes:3100}
:: Việt: Xin chào! Bạn có thể giúp tôi tìm chỗ để cà chua hữu cơ tươi được không?
:: IPA: /haɪ ðer! kʊd juː help miː faɪnd ðə freʃ ɔːrˈɡænɪk təˈmeɪtoʊz?/

[00:04.20] [[Store Clerk]] Sure thing! They are in the produce section right in aisle two. {Sure:0, thing:300, They:800, are:1000, in:1200, the:1400, produce:1600, section:2100, right:2600, in:2800, aisle:3000, two:3400}
:: Việt: Chắc chắn rồi! Chúng ở khu vực rau củ quả ngay tại lối đi số hai nhé.
:: IPA: /ʃʊr θɪŋ! ðeɪ ɑːr ɪn ðə prəˈduːs ˈsekʃən raɪt ɪn aɪl tuː./

[00:08.50] [[Customer]] Are there any special discounts on vegetables today? {Are:0, there:300, any:500, special:800, discounts:1300, on:1800, vegetables:2000, today:2600}
:: Việt: Hôm nay có chương trình giảm giá đặc biệt nào cho rau củ không bạn?
:: IPA: /ɑːr ðer ˈeni ˈspeʃəl dɪˈskaʊnts ɑːn ˈvedʒtəbəlz təˈdeɪ?/

[00:12.00] [[Store Clerk]] Yes! If you buy two cartons of strawberries, you get one free. {Yes:0, If:600, you:800, buy:1000, two:1200, cartons:1500, of:2000, strawberries:2200, you:2900, get:3100, one:3300, free:3600}
:: Việt: Có chứ! Nếu bạn mua hai hộp dâu tây, bạn sẽ được tặng một hộp miễn phí đấy.
:: IPA: /jes! ɪf juː baɪ tuː ˈkɑːrtənz ʌv ˈstrɔːˌberiz, juː ɡet wʌn friː./

[00:16.80] [[Customer]] That is a fantastic deal! I will take some right away. {That:0, is:300, a:500, fantastic:700, deal:1300, I:1700, will:1900, take:2100, some:2400, right:2700, away:3000}
:: Việt: Ưu đãi tuyệt vời quá! Tôi sẽ lấy ngay bây giờ.
:: IPA: /ðæt ɪz ə fænˈtæstɪk diːl! aɪ wɪl teɪk sʌm raɪt əˈweɪ./

[00:20.50] [[Store Clerk]] Wonderful! The checkout counters are straight ahead when you are ready. {Wonderful:0, The:800, checkout:1000, counters:1500, are:2000, straight:2200, ahead:2600, when:3000, you:3200, are:3400, ready:3600}
:: Việt: Tuyệt vời! Các quầy thanh toán ở ngay phía trước khi bạn sẵn sàng tính tiền nhé.
:: IPA: /ˈwʌndərfəl! ðə ˈtʃeˌkaʊt ˈkaʊntərz ɑːr streɪt əˈhed wen juː ɑːr ˈredi./

[00:25.50] [[Customer]] Excuse me, do you also supply reusable canvas shopping bags here? {Excuse:0, me:400, do:700, you:900, also:1100, supply:1400, reusable:2000, canvas:2600, shopping:3100, bags:3600, here:4100}
:: Việt: Xin lỗi, ở đây các bạn có bán túi vải mua sắm tái sử dụng không?
:: IPA: /ɪkˈskjuːs miː, duː juː ˈɔːlsoʊ səˈplaɪ riˈuːzəbəl ˈkænvəs ˈʃɑːpɪŋ bæɡz hiːr?/

[00:30.80] [[Store Clerk]] Yes, eco-friendly shopping bags are hanging by register three for two dollars each. {Yes:0, eco-friendly:500, shopping:1300, bags:1700, are:2000, hanging:2200, by:2700, register:2900, three:3400, for:3800, two:4100, dollars:4400, each:4900}
:: Việt: Có ạ, những chiếc túi thân thiện với môi trường được treo cạnh quầy thu ngân số ba với giá hai đô la mỗi chiếc.
:: IPA: /jes, ˈiːkoʊ ˈfrendli ˈʃɑːpɪŋ bæɡz ɑːr ˈhæŋɪŋ baɪ ˈredʒɪstər θriː fɔːr tuː ˈdɑːlərz iːtʃ./

[00:36.50] [[Customer]] Great, do the registers accept contactless mobile payment like Apple Pay? {Great:0, do:600, the:800, registers:1000, accept:1600, contactless:2100, mobile:2800, payment:3300, like:3800, Apple:4100, Pay:4500}
:: Việt: Tuyệt, các quầy thu ngân có chấp nhận thanh toán không tiếp xúc trên điện thoại như Apple Pay không?
:: IPA: /ɡreɪt, duː ðə ˈredʒəstərz ækˈsept ˈkɑːntæktˌles ˈmoʊbəl ˈpeɪmənt laɪk ˈæpəl peɪ?/

[00:42.00] [[Store Clerk]] Yes, all registers accept mobile wallets, credit cards, and cash. {Yes:0, all:500, registers:800, accept:1400, mobile:1900, wallets:2300, credit:2800, cards:3200, and:3700, cash:4000}
:: Việt: Vâng, tất cả các quầy đều chấp nhận ví điện tử di động, thẻ tín dụng và tiền mặt.
:: IPA: /jes, ɔːl ˈredʒəstərz ækˈsept ˈmoʊbəl ˈwɔːləts, ˈkredət kɑːrdz, ənd kæʃ./

# QUIZ
Q1: Where can the shopper locate the fresh organic tomatoes?
* [ ] In the dairy freezer section
* [ ] Near the bakery corner
* [ ] Next to the busy customer service information counter
* [x] In the produce section right in aisle two
-- Explanation: The clerk states: "They are in the produce section right in aisle two."

Q2: What special promotional offer is available in the store today?
* [x] Buy two cartons of strawberries, get one free
* [ ] Half-price on all organic dairy milk cartons
* [ ] Twenty percent discount on olive oil bottles
* [ ] Free delivery on purchases over thirty dollars
-- Explanation: The staff announces: "If you buy two cartons of strawberries, you get one free."

Q3: Where are the eco-friendly reusable shopping bags situated?
* [ ] In the outdoor cart corral
* [x] Hanging by register three for two dollars each
* [ ] Stored inside the store manager's back office counter
* [ ] At the checkout exit wall bag dispenser
-- Explanation: The employee replies: "eco-friendly shopping bags are hanging by register three for two dollars each."

Q4: What payment methods are accepted at the store's checkout registers?
* [ ] Cash and personal checks only
* [ ] Accepted with store gift cards or gift vouchers exclusively
* [x] Mobile wallets, credit cards, and cash
* [ ] Cryptocurrency transactions only
-- Explanation: The staff confirms: "Yes, all registers accept mobile wallets, credit cards, and cash."
`;

const LESSON_A1_005_MD = `---
id: listen_a1_005
title: "Booking a Doctor's Routine Check-up Appointment"
level: "Easy"
duration: "0:50"
category: "Healthcare"
accent: "en-US"
tags: ["Doctor", "Healthcare", "Appointment", "Beginner"]
---

# VOCABULARY
- appointment /əˈpɔɪnt.mənt/ (noun): cuộc hẹn. E.g., I have a medical appointment on Wednesday morning.
-- Detail: Cuộc hẹn gặp đã được đặt lịch cố định với bác sĩ, khách hàng hoặc nhân viên tư vấn.
-- Collocations: book an appointment | miss an appointment
- clinic /ˈklɪn.ɪk/ (noun): phòng khám. E.g., Welcome to City Health Clinic on Maple Avenue.
-- Detail: Phòng khám y tế cộng đồng hoặc chuyên khoa tiếp nhận điều trị và kê đơn ngoại trú.
-- Collocations: local clinic | outpatient clinic
- insurance /ɪnˈʃʊr.əns/ (noun): bảo hiểm. E.g., Please bring your health insurance card.
-- Detail: Hợp đồng chuyển giao rủi ro tài chính trước tai nạn, ốm đau, hư hỏng hàng hóa hay hỏa hoạn.
-- Collocations: health insurance | travel insurance
- check-up /ˈtʃek.ʌp/ (noun): buổi khám sức khỏe tổng quát. E.g., I would like to schedule a routine health check-up with Dr. Watson.
-- Detail: Buổi khám kiểm tra tổng quát định kỳ để theo dõi sức khỏe và phát hiện sớm bất thường.
-- Collocations: routine check-up | dental check-up
- refrain /rɪˈfreɪn/ (verb): kiêng, nhịn, tránh làm gì. E.g., Please refrain from eating solid food for eight hours before your test.
-- Detail: Kiềm chế chủ động tránh thực hiện hành vi gây ồn hay vi phạm nội quy ở nơi công cộng.
-- Collocations: refrain from using phones | kindly refrain

# GRAMMAR
- Lời đề nghị lịch sự với "may I"
-- Explanation: Cấu trúc "may I..." giúp câu yêu cầu, xin phép hoặc mời khách trở nên nhã nhặn và giàu tính hợp tác hơn hẳn câu mệnh lệnh.
-- Example: Good morning, City Health Clinic. How may I help you today?
-- SentenceId: s_listen_a1_005_1
- Câu hỏi xin hướng dẫn với "should"
-- Explanation: Cấu trúc đảo "What documents should I" dùng để hỏi lịch sự xem bản thân cần làm gì hoặc nên xử lý ra sao theo đúng quy trình.
-- Example: That time works perfectly for me. What documents should I bring?
-- SentenceId: s_listen_a1_005_4

# TRANSCRIPT
[00:00.00] [[Receptionist]] Good morning, City Health Clinic. How may I help you today? {Good:0, morning:400, City:800, Health:1100, Clinic:1400, How:1900, may:2100, I:2300, help:2500, you:2700, today:2900}
:: Việt: Xin chào, Phòng khám Sức khỏe Thành phố. Tôi có thể giúp gì cho bạn hôm nay?
:: IPA: /ɡʊd ˈmɔːrnɪŋ, ˈsɪti helθ ˈklɪnɪk. haʊ meɪ aɪ help juː təˈdeɪ?/

[00:04.20] [[Patient]] Hello, I would like to schedule a routine health check-up with Dr. Watson. {Hello:0, I:500, would:700, like:900, to:1100, schedule:1300, a:1700, routine:1900, health:2300, check-up:2600, with:3200, Dr:3400, Watson:3700}
:: Việt: Xin chào, tôi muốn đặt lịch khám sức khỏe định kỳ với Bác sĩ Watson.
:: IPA: /həˈloʊ, aɪ wʊd laɪk tuː ˈskedʒʊl ə ruˈtiːn helθ ˈtʃeˌkʌp wɪð ˈdɑːktər ˈwɑːtsən./

[00:09.00] [[Receptionist]] Dr. Watson has an open slot this Thursday at ten o'clock in the morning. {Dr:0, Watson:300, has:700, an:900, open:1100, slot:1400, this:1800, Thursday:2100, at:2600, ten:2800, o'clock:3100, in:3600, the:3800, morning:4000}
:: Việt: Bác sĩ Watson có một khung giờ trống vào Thứ Năm tuần này lúc mười giờ sáng.
:: IPA: /ˈdɑːktər ˈwɑːtsən hæz æn ˈoʊpən slɑːt ðɪs ˈθɜːrzˌdeɪ æt ten əˈklɑːk ɪn ðə ˈmɔːrnɪŋ./

[00:14.20] [[Patient]] That time works perfectly for me. What documents should I bring? {That:0, time:300, works:600, perfectly:1000, for:1500, me:1700, What:2100, documents:2400, should:2900, I:3100, bring:3300}
:: Việt: Giờ đó hoàn toàn phù hợp với tôi. Tôi nên mang theo những giấy tờ gì ạ?
:: IPA: /ðæt taɪm wɜːrks ˈpɜːrfəktli fɔːr miː. wʌt ˈdɑːkjəmənts ʃʊd aɪ brɪŋ?/

[00:18.50] [[Receptionist]] Please remember to bring your photo ID and your health insurance card. {Please:0, remember:400, to:800, bring:1000, your:1300, photo:1500, ID:1900, and:2300, your:2500, health:2700, insurance:3000, card:3600}
:: Việt: Bạn vui lòng nhớ mang theo căn cước công dân có ảnh và thẻ bảo hiểm y tế nhé.
:: IPA: /pliːz rɪˈmembər tuː brɪŋ jɔːr ˈfoʊˌtoʊ ɪd ənd jɔːr helθ ˌɪnˈʃʊrəns kɑːrd./

[00:23.20] [[Patient]] Understood. Thank you very much for your helpful guidance! {Understood:0, Thank:800, you:1000, very:1200, much:1400, for:1700, your:1900, helpful:2100, guidance:2600}
:: Việt: Tôi hiểu rồi. Cảm ơn bạn rất nhiều vì sự hướng dẫn tận tình!
:: IPA: /ˌʌndərˈstʊd. θæŋk juː ˈveri mʌtʃ fɔːr jɔːr ˈhelpfəl ˈɡaɪdəns!/

[00:28.00] [[Patient]] Do I need to fast before the appointment for any routine blood work? {Do:0, I:200, need:400, to:600, fast:800, before:1200, the:1500, appointment:1800, for:2400, any:2600, routine:2900, blood:3400, work:3800}
:: Việt: Tôi có cần phải nhịn ăn trước buổi hẹn để xét nghiệm máu định kỳ không?
:: IPA: /duː aɪ niːd tuː fæst bɪˈfɔːr ði əˈpɔɪntmənt fɔːr ˈeni ruˈtiːn blʌd wɜːrk?/

[00:33.20] [[Receptionist]] Yes, please refrain from eating solid food for eight hours prior to your visit; drinking water is fine. {Yes:0, please:500, refrain:900, from:1300, eating:1600, solid:2000, food:2400, for:2800, eight:3100, hours:3400, prior:3900, to:4200, your:4400, visit:4700, drinking:5300, water:5700, is:6100, fine:6400}
:: Việt: Vâng, xin vui lòng không ăn thức ăn đặc trong tám tiếng trước buổi khám; uống nước lọc thì được ạ.
:: IPA: /jes, pliːz rɪˈfreɪn frʌm ˈiːtɪŋ ˈsɑːləd fuːd fɔːr eɪt ˈaʊərz ˈpraɪər tuː jɔːr ˈvɪzɪt; ˈdrɪŋkɪŋ ˈwɔːtər ɪz faɪn./

[00:40.00] [[Patient]] Got it. Where can patients park their vehicles at the medical center? {Got:0, it:300, Where:800, can:1100, patients:1400, park:1900, their:2200, vehicles:2500, at:3000, the:3200, medical:3400, center:3900}
:: Việt: Tôi hiểu rồi. Bệnh nhân có thể đỗ xe ở đâu tại trung tâm y tế?
:: IPA: /ɡɑːt ɪt. wer kæn ˈpeɪʃənts pɑːrk ðer ˈviːhɪkəlz æt ðə ˈmedəkəl ˈsentər?/

[00:45.50] [[Receptionist]] Free patient parking is available directly behind building B off Maple Avenue. {Free:0, patient:400, parking:800, is:1300, available:1500, directly:2000, behind:2500, building:3000, B:3500, off:3900, Maple:4200, Avenue:4700}
:: Việt: Khu đỗ xe miễn phí cho bệnh nhân nằm ngay sau tòa nhà B trên Đại lộ Maple.
:: IPA: /friː ˈpeɪʃənt ˈpɑːrkɪŋ ɪz əˈveɪləbəl dərˈektli bɪˈhaɪnd ˈbɪldɪŋ biː ɔːf ˈmeɪpəl ˈævəˌnuː./

# QUIZ
Q1: Which healthcare professional is the patient scheduling an appointment with?
* [x] Dr. Watson at City Health Clinic
* [ ] Dr. Johnson at General Surgery Department
* [ ] Dr. Peterson at Dental Care
* [ ] Dr. Davis at Pediatric Care
-- Explanation: The patient says: "I would like to schedule a routine health check-up with Dr. Watson."

Q2: When is the confirmed consultation time slot?
* [ ] Tuesday afternoon right after two o'clock
* [x] This Thursday at ten o'clock in the morning
* [ ] Friday morning at eight o'clock
* [ ] Saturday evening at five o'clock
-- Explanation: The clinic receptionist states: "Dr. Watson has an open slot this Thursday at ten o'clock in the morning."

Q3: What medical preparation is requested regarding patient fasting?
* [ ] Eat a heavy breakfast two hours beforehand
* [ ] Refrain from drinking any liquids including water
* [x] Refrain from solid food for eight hours while water is permitted
* [ ] Fast for twenty-four hours without exceptions
-- Explanation: The receptionist says: "please refrain from eating solid food for eight hours prior to your visit; drinking water is fine."

Q4: Where is the free patient parking lot situated?
* [ ] Across the street at the commercial shopping plaza
* [ ] In the underground paid basement garage
* [ ] Along the curb on Main Street
* [x] Directly behind building B off Maple Avenue
-- Explanation: The clinic staff states: "Free patient parking is available directly behind building B off Maple Avenue."
`;

// === 2 CURATED ADVANCED (C1 - C2) MASTER EDITION LESSONS ===

const LESSON_C1_001_MD = `---
id: listen_c1_001
title: "Artificial Intelligence Ethics and Neural Model Governance"
level: "Hard"
duration: "1:15"
category: "Technology"
accent: "en-US"
tags: ["AI", "Technology", "Ethics", "Advanced", "C1"]
---

# VOCABULARY
- accountability /əˌkaʊn.t̬əˈbɪl.ə.t̬i/ (noun): trách nhiệm giải trình. E.g., Algorithmic accountability is essential in public deployments.
-- Detail: Trách nhiệm giải trình rõ ràng về quyết định, tiến độ công việc và kết quả trước tập thể hoặc đối tác.
-- Collocations: clear accountability | hold accountable
- hallucination /həˌluː.səˈneɪ.ʃən/ (noun): ảo giác (khi mô hình AI bịa đặt thông tin). E.g., Mitigating factual hallucinations remains a paramount challenge.
-- Detail: Hiện tượng mô hình ngôn ngữ AI tự tin tạo ra thông tin sai lệch hoặc trích dẫn không có thật.
-- Collocations: reduce AI hallucinations | factual hallucination
- proliferation /prəˌlɪf.əˈreɪ.ʃən/ (noun): sự bùng nổ, gia tăng nhanh chóng. E.g., Rapid proliferation of generative intelligence demands strict algorithmic accountability.
-- Detail: Sự gia tăng lan rộng nhanh chóng về số lượng của thiết bị kết nối, ứng dụng hoặc xu hướng mới.
-- Collocations: rapid proliferation | proliferation of smart devices
- alignment /əˈlaɪn.mənt/ (noun): sự căn chỉnh (phù hợp giá trị con người). E.g., Value alignment ensures artificial systems respect human dignity.
-- Detail: Sự điều chỉnh mục tiêu của mô hình AI hoặc đội nhóm sao cho thống nhất với giá trị và yêu cầu đặt ra.
-- Collocations: value alignment | team alignment
- red-teaming /ˈredˌtiː.mɪŋ/ (noun): kiểm thử tấn công giả lập (tìm lỗ hổng bảo mật/đạo đức AI). E.g., Rigorous red-teaming identifies jailbreak vulnerabilities before release.
-- Detail: Hoạt động giả lập tấn công có kiểm soát để tìm ra lỗ hổng bảo mật hoặc câu trả lời nguy hiểm của AI.
-- Collocations: AI red-teaming | red-teaming exercise

# GRAMMAR
- Danh động từ V-ing sau giới từ (for training)
-- Explanation: Sau giới từ trong cụm "for training", động từ chuyển sang dạng V-ing để đóng vai trò như một danh từ chỉ hành động.
-- Example: Without standardized lineage tracking for training corpora, proprietary architectures remain opaque black-box systems.
-- SentenceId: s_listen_c1_001_7
- Động từ khuyết thiếu chỉ nghĩa vụ / lời khuyên (must)
-- Explanation: Cụm "must establish" dùng "must" để nêu khuyến nghị hợp lý, nhắc nhở quy định bắt buộc hoặc bày tỏ nhu cầu cần thiết.
-- Example: Regulatory compliance frameworks must establish verifiable guardrails against latent biases and hallucinations.
-- SentenceId: s_listen_c1_001_3

# TRANSCRIPT
[00:00.00] Rapid proliferation of generative intelligence demands unprecedented scrutiny over algorithmic accountability. {Rapid:0, proliferation:400, of:1200, generative:1400, intelligence:2000, demands:2700, unprecedented:3200, scrutiny:4000, over:4600, algorithmic:4900, accountability:5700}
:: Việt: Sự phát triển bùng nổ của trí tuệ nhân tạo tạo sinh đòi hỏi sự giám sát chưa từng có đối với trách nhiệm giải trình thuật toán.
:: IPA: /ˈræpəd ˌproʊlɪfərˈeɪʃən ʌv ˈdʒenərətɪv ˌɪnˈtelədʒəns dɪˈmændz ənˈpresɪˌdentɪd ˈskruːtəni ˈoʊvər ˈælɡərˌɪðəmɪk əˈkaʊntəˌbɪlɪti./

[00:06.80] When autonomous neural architectures generate mission-critical decisions, interpretability cannot remain an afterthought. {When:0, autonomous:400, neural:1100, architectures:1500, generate:2300, mission-critical:2800, decisions:3700, interpretability:4400, cannot:5500, remain:5900, an:6300, afterthought:6500}
:: Việt: Khi các kiến trúc nơ-ron tự chủ đưa ra những quyết định mang tính sống còn, khả năng diễn giải không thể chỉ là yếu tố xem xét sau cùng.
:: IPA: /wen ɔːˈtɑːnəməs ˈnʊrəl ˈɑːrkəˌtektʃərz ˈdʒenərˌeɪt ˈmɪʃən ˈkrɪtɪkəl dɪˈsɪʒənz, ɪnˌtɜːrprətəˈbɪləti ˈkænɑːt rɪˈmeɪn æn ˈæftərˌθɑːt./

[00:14.20] Regulatory compliance frameworks must establish verifiable guardrails against latent biases and hallucinations. {Regulatory:0, compliance:700, frameworks:1300, must:2000, establish:2300, verifiable:2900, guardrails:3600, against:4300, latent:4800, biases:5300, and:5800, hallucinations:6000}
:: Việt: Các khung pháp lý tuân thủ phải thiết lập các rào chắn có thể kiểm chứng được nhằm chống lại các định kiến tiềm ẩn và hiện tượng ảo giác.
:: IPA: /ˈreɡjələˌtɔːri kəmˈplaɪəns ˈfreɪmˌwɜːrks mʌst ɪˈstæblɪʃ ˈverəˌfaɪəbəl ˈɡɑːrˌdreɪlz əˈɡenst ˈleɪtənt ˈbaɪəsɪz ənd həˌluːsəˈneɪʃənz./

[00:21.50] Comprehensive empirical evaluation demonstrates that continuous adversarial auditing significantly reinforces robust alignment. {Comprehensive:0, empirical:800, evaluation:1400, demonstrates:2100, that:2900, continuous:3100, adversarial:3700, auditing:4500, significantly:5100, reinforces:5900, robust:6500, alignment:7000}
:: Việt: Đánh giá thực nghiệm toàn diện chứng minh rằng việc kiểm toán đối kháng liên tục giúp củng cố đáng kể sự tương thích vững chắc.
:: IPA: /ˌkɑːmpriˈhensɪv ˌemˈpɪrɪkəl ɪˌvæljuˈeɪʃən ˈdemənˌstreɪts ðæt kənˈtɪnjuəs ˌædvərˈseriəl ˈɑːdətɪŋ sɪɡˈnɪfɪkəntli ˌriːɪnˈfɔːrsɪz roʊˈbʌst əˈlaɪnmənt./

[00:29.50] Multi-stakeholder consortiums must proactively formalize ethical standards before frontier models surpass oversight capacities. {Multi-stakeholder:0, consortiums:1000, must:1900, proactively:2200, formalize:2900, ethical:3500, standards:4000, before:4600, frontier:5000, models:5500, surpass:6000, oversight:6500, capacities:7200}
:: Việt: Các liên minh đa bên cần chủ động chuẩn hóa các quy chuẩn đạo đức trước khi các mô hình tiên phong vượt quá năng lực giám sát.
:: IPA: /ˈmʌlti ˈsteɪkˌhoʊldər kənˈsɔːrʃəmz mʌst ˌproʊˈæktɪvˌliː ˈfɔːrməˌlaɪz ˈeθɪkəl ˈstændərdz bɪˈfɔːr frənˈtɪr ˈmɑːdəlz sərˈpæs ˈoʊvərˌsaɪt kəˈpæsətiz./

[00:37.00] Open-source transparency initiatives empower independent researchers to audit model weights and benchmark latent risks. {Open-source:0, transparency:900, initiatives:1700, empower:2400, independent:3000, researchers:3700, to:4400, audit:4600, model:5100, weights:5500, and:5900, benchmark:6200, latent:6900, risks:7400}
:: Việt: Các sáng kiến minh bạch nguồn mở trao quyền cho các nhà nghiên cứu độc lập kiểm toán trọng số mô hình và đánh giá các rủi ro tiềm ẩn.
:: IPA: /ˈoʊpənˌsɔːrs trænˈsperənsi ˌɪˈnɪʃətɪvz ɪmˈpaʊər ˌɪndɪˈpendənt ˈriːsərtʃərz tuː ˈɔːdɪt ˈmɑːdəl weɪts ənd ˈbentʃˌmɑːrk ˈleɪtənt rɪsks./

[00:44.80] Without standardized lineage tracking for training corpora, proprietary architectures remain opaque black-box systems. {Without:0, standardized:500, lineage:1300, tracking:1800, for:2300, training:2500, corpora:3100, proprietary:3700, architectures:4400, remain:5200, opaque:5700, black-box:6300, systems:7000}
:: Việt: Nếu thiếu cơ chế theo dõi nguồn gốc chuẩn hóa cho kho ngữ liệu huấn luyện, các kiến trúc độc quyền sẽ mãi là những hệ thống hộp đen mờ ám.
:: IPA: /wɪˈθaʊt ˈstændərˌdaɪzd ˈlɪniədʒ ˈtrækɪŋ fɔːr ˈtreɪnɪŋ ˈkɔːrpərə, prəˈpraɪəˌteri ˈɑːrkəˌtektʃərz rɪˈmeɪn oʊˈpeɪk blæk bɑːks ˈsɪstəmz./

[00:52.50] International regulatory bodies are converging on mandatory red-teaming protocols prior to commercial deployment. {International:0, regulatory:800, bodies:1500, are:2000, converging:2200, on:2900, mandatory:3100, red-teaming:3800, protocols:4500, prior:5200, to:5600, commercial:5800, deployment:6500}
:: Việt: Các cơ quan quản lý quốc tế đang đồng thuận về các quy trình kiểm thử tấn công giả lập bắt buộc trước khi triển khai thương mại.
:: IPA: /ˌɪntərˈnæʃənəl ˈreɡjələˌtɔːri ˈbɑːdiz ɑːr kənˈvɜːrdʒɪŋ ɑːn ˈmændəˌtɔːri red ˈtiːmɪŋ ˈproʊtəˌkɔːlz ˈpraɪər tuː kəˈmɜːrʃəl dɪˈplɔɪmənt./

[01:00.20] Engineers and policy ethicists must collaborate closely to ensure automated agents strictly adhere to human core values. {Engineers:0, and:700, policy:900, ethicists:1400, must:2100, collaborate:2400, closely:3100, to:3600, ensure:3800, automated:4300, agents:4900, strictly:5400, adhere:5900, to:6400, human:6600, core:7100, values:7500}
:: Việt: Các kỹ sư và chuyên gia đạo đức chính sách phải hợp tác chặt chẽ để đảm bảo các tác tử tự động tuân thủ nghiêm ngặt các giá trị cốt lõi của con người.
:: IPA: /ˈendʒəˈnɪrz ənd ˈpɑːləsi ˈeθɪsɪsts mʌst kəˈlæbərˌeɪt ˈkloʊsli tuː enˈʃʊr ˈɔːtəˌmeɪtɪd ˈeɪdʒənts ˈstrɪktli ədˈhɪr tuː ˈhjuːmən kɔːr ˈvæljuz./

[01:08.50] Ultimately, responsible artificial intelligence development balances relentless technical innovation with societal welfare safeguards. {Ultimately:0, responsible:900, artificial:1700, intelligence:2300, development:3000, balances:3800, relentless:4400, technical:5100, innovation:5700, with:6400, societal:6700, welfare:7300, safeguards:7800}
:: Việt: Suy cho cùng, việc phát triển trí tuệ nhân tạo có trách nhiệm phải cân bằng giữa sự đổi mới công nghệ không ngừng và các lá chắn bảo vệ phúc lợi xã hội.
:: IPA: /ˈʌltəmətli, riˈspɑːnsəbəl ˌɑːrtəˈfɪʃəl ˌɪnˈtelədʒəns dɪˈveləpmənt ˈbælənsəz rɪˈlentlɪs ˈteknɪkəl ˌɪnəˈveɪʃən wɪð səˈsaɪɪtəl ˈwelˌfer ˈseɪfˌɡɑːrdz./

# QUIZ
Q1: What does the speaker argue about neural architecture interpretability?
* [ ] It is completely trivial for practical enterprise software
* [x] It cannot remain an afterthought in mission-critical decision making
* [ ] It should only be evaluated retrospectively after total product deployment failure
* [ ] It emerges spontaneously without human intervention
-- Explanation: The speaker emphasizes: "When autonomous neural architectures generate mission-critical decisions, interpretability cannot remain an afterthought."

Q2: Which mechanism significantly reinforces robust model alignment according to empirical findings?
* [ ] Restricting model deployment exclusively to defense agencies
* [ ] Disabling real-time telemetry logging and monitoring
* [x] Continuous adversarial auditing
* [ ] Reducing dataset training parameters drastically
-- Explanation: The transcript explicitly states: "Comprehensive empirical evaluation demonstrates that continuous adversarial auditing significantly reinforces robust alignment."

Q3: What risk arises if training corpora lack standardized lineage tracking?
* [ ] Uncontrolled compute server expenses will double every consecutive financial week
* [ ] Neural weights will spontaneously erase themselves
* [ ] Hardware cooling systems suffer critical overheating
* [x] Proprietary architectures remain opaque black-box systems
-- Explanation: The speaker explains: "Without standardized lineage tracking for training corpora, proprietary architectures remain opaque black-box systems."

Q4: What does responsible artificial intelligence development ultimately seek to balance?
* [x] Relentless technical innovation with societal welfare safeguards
* [ ] Maximum enterprise profitability with minimal public taxation
* [ ] Unlimited computational capacity with proprietary secrecy
* [ ] Rapid product release schedules with total elimination of compliance audits
-- Explanation: The conclusion states: "Ultimately, responsible artificial intelligence development balances relentless technical innovation with societal welfare safeguards."
`;

const LESSON_C1_002_MD = `---
id: listen_c1_002
title: "Central Bank Monetary Policy and Macroeconomic Volatility"
level: "Hard"
duration: "1:18"
category: "Finance"
accent: "en-GB"
tags: ["Finance", "Economics", "Monetary Policy", "Advanced", "C1"]
---

# VOCABULARY
- inflationary /ɪnˈfleɪ.ʃən.er.i/ (adj): mang tính lạm phát, gây lạm phát. E.g., Persistent inflationary pressures prompted tighter central bank policy.
-- Detail: Gây ra hoặc gắn liền với xu hướng giá cả hàng hóa leo thang liên tục làm giảm sức mua tiền tệ.
-- Collocations: inflationary pressure | inflationary cycle
- liquidity /lɪˈkwɪd.ə.t̬i/ (noun): tính thanh khoản. E.g., Quantitative tightening drains excess liquidity from capital markets.
-- Detail: Khả năng chuyển đổi nhanh tài sản thành tiền mặt hoặc mức dự trữ tiền mặt đủ đáp ứng chi tiêu ngắn hạn.
-- Collocations: cash liquidity | improve liquidity
- volatility /ˌvɑːl.əˈtɪl.ə.t̬i/ (noun): sự biến động mạnh (tài chính/tỷ giá). E.g., Higher interest rates are intended to stabilize foreign exchange volatility.
-- Detail: Mức độ biến động tăng giảm thất thường khó lường của tỷ giá ngoại tệ, chứng khoán hoặc giá năng lượng.
-- Collocations: market volatility | price volatility
- yields /jiːldz/ (noun): lợi suất trái phiếu. E.g., Treasury bond yields climbed sharply across all maturities.
-- Detail: Các mức lợi suất trái phiếu hoặc sản lượng nông nghiệp thay đổi theo lãi suất và mùa vụ.
-- Collocations: rising yields | treasury yields
- contraction /kənˈtræk.ʃən/ (noun): sự thu hẹp kinh tế. E.g., Excessive global contraction risks capital flight from emerging markets.
-- Detail: Giai đoạn sản lượng kinh tế hoặc nhu cầu chi tiêu suy giảm so với các quý liền trước.
-- Collocations: economic contraction | sharp contraction

# GRAMMAR
- Liên từ tương phản / nhượng bộ (However)
-- Explanation: Từ nối "However" liên kết hai ý có tính đối chiếu hoặc phương án thay thế, giúp câu giao tiếp mạch lạc và sắc nét hơn.
-- Example: However, excessively synchronized global contraction risks precipitating capital flight from emerging sovereign debt markets.
-- SentenceId: s_listen_c1_002_3
- Danh động từ V-ing sau giới từ (for developing)
-- Explanation: Sau giới từ trong cụm "for developing", động từ chuyển sang dạng V-ing để đóng vai trò như một danh từ chỉ hành động.
-- Example: Currency depreciations against the benchmark reserve asset exacerbate imported inflation for developing trade partners.
-- SentenceId: s_listen_c1_002_8

# TRANSCRIPT
[00:00.00] Persistent inflationary pressures have prompted central monetary authorities to execute quantitative tightening measures. {Persistent:0, inflationary:700, pressures:1600, have:2200, prompted:2400, central:2900, monetary:3400, authorities:4000, to:4700, execute:4900, quantitative:5500, tightening:6300, measures:6900}
:: Việt: Áp lực lạm phát kéo dài đã thôi thúc các cơ quan điều hành tiền tệ trung ương thực thi các biện pháp thắt chặt định lượng.
:: IPA: /pəˈsɪstənt ˌɪnˈfleɪʃəˌneri ˈpreʃəz hæv ˈprɒmptɪd ˈsentrəl ˈmʌnɪtəri əˈθɔːrətiz tuː ˈeksɪkjuːt ˈkwɒntɪˌteɪtɪv ˈtaɪtənɪŋ ˈmeʒəz./

[00:07.80] Aggressive interest rate hikes intend to compress aggregate consumer demand and stabilize foreign exchange volatilities. {Aggressive:0, interest:700, rate:1200, hikes:1500, intend:2000, to:2400, compress:2600, aggregate:3200, consumer:3800, demand:4400, and:4900, stabilize:5100, foreign:5700, exchange:6200, volatilities:6800}
:: Việt: Các đợt tăng lãi suất quyết liệt nhằm mục đích kiềm chế tổng cầu tiêu dùng và ổn định biến động tỷ giá ngoại hối.
:: IPA: /əˈɡresɪv ˈɪntrəst reɪt haɪks ˌɪnˈtend tuː ˈkɒmpres ˈæɡrəɡət kənˈsjuːmə dɪˈmɑːnd ənd ˈsteɪbəˌlaɪz ˈfɒrən ɪksˈtʃeɪndʒ ˌvɒləˈtɪlɪtiz./

[00:15.50] However, excessively synchronized global contraction risks precipitating capital flight from emerging sovereign debt markets. {However:0, excessively:600, synchronized:1400, global:2200, contraction:2700, risks:3500, precipitating:3900, capital:4700, flight:5200, from:5600, emerging:5800, sovereign:6300, debt:6900, markets:7200}
:: Việt: Tuy nhiên, việc đồng loạt thắt chặt tiền tệ trên quy mô toàn cầu tiềm ẩn nguy cơ kích hoạt làn sóng tháo chạy vốn khỏi các thị trường nợ công mới nổi.
:: IPA: /ˌhaʊˈevə, ɪkˈsesɪvli ˈsɪŋkrəˌnaɪzd ˈɡləʊbəl kənˈtrækʃən rɪsks prɪˈsɪpəˌteɪtɪŋ ˈkæpətəl flaɪt frʌm ɪˈmɜːdʒɪŋ ˈsɒvrɪn det ˈmɑːkəts./

[00:23.50] Commercial banking institutions are proactively fortifying liquidity reserves to withstand deteriorating credit quality. {Commercial:0, banking:700, institutions:1200, are:2000, proactively:2200, fortifying:2900, liquidity:3600, reserves:4200, to:4800, withstand:5000, deteriorating:5600, credit:6400, quality:6900}
:: Việt: Các định chế ngân hàng thương mại đang chủ động gia cố nguồn dự trữ thanh khoản để chống chịu trước sự suy giảm chất lượng tín dụng.
:: IPA: /kəˈmɜːʃəl ˈbæŋkɪŋ ˌɪnstɪˈtjuːʃənz ɑː ˌprəʊˈæktɪvˌliː ˈfɔːtɪˌfaɪɪŋ lɪˈkwɪdəti rɪˈzɜːvz tuː wɪθˈstænd dɪˈtɪəriəreɪtɪŋ ˈkredət ˈkwɒləti./

[00:31.20] Fiscal policymakers must coordinate judiciously with monetary governors to avert prolonged economic stagnation. {Fiscal:0, policymakers:600, must:1400, coordinate:1700, judiciously:2400, with:3100, monetary:3300, governors:3900, to:4500, avert:4700, prolonged:5200, economic:5800, stagnation:6400}
:: Việt: Các nhà hoạch định chính sách tài khóa cần phối hợp thận trọng với các thống đốc tiền tệ để ngăn chặn suy thoái kinh tế kéo dài.
:: IPA: /ˈfɪskəl ˈpɑːləsiˌmeɪkəz mʌst kəʊˈɔːdənət dʒuˈdɪʃɪsli wɪð ˈmʌnɪtəri ˈɡʌvənəz tuː əˈvɜːt prəˈlɔːŋd ˌekəˈnɒmɪk stæɡˈneɪʃən./

[00:39.00] Sovereign bond yield curves have inverted, signaling deep apprehensions about impending recessionary headwinds. {Sovereign:0, bond:700, yield:1100, curves:1500, have:2000, inverted:2300, signaling:3000, deep:3600, apprehensions:4000, about:4800, impending:5300, recessionary:6000, headwinds:6800}
:: Việt: Đường cong lợi suất trái phiếu chính phủ đã đảo ngược, báo hiệu những lo ngại sâu sắc về các cơn gió ngược suy thoái sắp tới.
:: IPA: /ˈsɒvrɪn bɒnd jiːld kɜːvz hæv ˌɪnˈvɜːtɪd, ˈsɪɡnəlɪŋ diːp ˌæprɪˈhenʃənz əˈbaʊt ˌɪmˈpendɪŋ riˈseʃəˌneri ˈheˌdwɪndz./

[00:46.80] Institutional asset managers are recalibrating portfolio allocations toward defensive fixed-income instruments. {Institutional:0, asset:900, managers:1300, are:1900, recalibrating:2100, portfolio:2900, allocations:3500, toward:4200, defensive:4600, fixed-income:5300, instruments:6200}
:: Việt: Các nhà quản lý tài sản tổ chức đang tái cơ cấu phân bổ danh mục đầu tư sang các công cụ thu nhập cố định mang tính phòng thủ.
:: IPA: /ˌɪnstɪˈtuːʃənəl ˈæˌset ˈmænədʒəz ɑː ˌriːˈkælɪˌbreɪtɪŋ pɔːtˈfəʊliˌəʊ ˌæləˈkeɪʃənz təˈwɔːd dɪˈfensɪv fɪkst ˈɪnˌkʌm ˈɪnstrəmənts./

[00:54.50] Currency depreciations against the benchmark reserve asset exacerbate imported inflation for developing trade partners. {Currency:0, depreciations:600, against:1400, the:1800, benchmark:2000, reserve:2600, asset:3100, exacerbate:3600, imported:4300, inflation:4800, for:5400, developing:5700, trade:6300, partners:6700}
:: Việt: Đồng nội tệ mất giá so với tài sản dự trữ chuẩn làm trầm trọng thêm tình trạng lạm phát nhập khẩu đối với các đối tác thương mại đang phát triển.
:: IPA: /ˈkʌrənsi dɪˌpriːʃiˈeɪʃənz əˈɡenst ðə ˈbentʃˌmɑːk rɪˈzɜːv ˈæˌset ɪɡˈzæsəˌbeɪt ˌɪmˈpɔːtɪd ˌɪnˈfleɪʃən fɔː dɪˈveləpɪŋ treɪd ˈpɑːtnəz./

[01:02.20] Financial stability oversight councils are vigilantly monitoring systemic vulnerabilities across non-bank shadow lenders. {Financial:0, stability:600, oversight:1200, councils:1700, are:2200, vigilantly:2500, monitoring:3200, systemic:3800, vulnerabilities:4400, across:5200, non-bank:5600, shadow:6300, lenders:6800}
:: Việt: Các hội đồng giám sát ổn định tài chính đang cảnh giác theo dõi các lỗ hổng mang tính hệ thống trong các tổ chức tín dụng đen phi ngân hàng.
:: IPA: /fəˈnænʃəl stəˈbɪlɪti ˈəʊvəˌsaɪt ˈkaʊnsəlz ɑː ˈvɪdʒələntli ˈmɒnətərɪŋ sɪˈstemɪk ˌvʌlnərəˈbɪlɪtiz əˈkrɒs nɑːn bæŋk ˈʃæˌdəʊ ˈlendəz./

[01:10.00] Achieving a resilient soft landing demands delicate calibration between inflation containment and sustainable employment growth. {Achieving:0, a:600, resilient:800, soft:1400, landing:1800, demands:2400, delicate:3000, calibration:3600, between:4300, inflation:4800, containment:5400, and:6200, sustainable:6400, employment:7100, growth:7800}
:: Việt: Để đạt được cú hạ cánh mềm vững chắc đòi hỏi sự cân chỉnh tinh tế giữa việc kiềm chế lạm phát và duy trì tăng trưởng việc làm bền vững.
:: IPA: /əˈtʃiːvɪŋ ə rɪˈzɪljənt sɒft ˈlændɪŋ dɪˈmændz ˈdeləkət ˌkæləˈbreɪʃən bɪˈtwiːn ˌɪnˈfleɪʃən kənˈteɪnmənt ənd səˈsteɪnəbəl emˈplɔɪmənt ɡrəʊθ./

# QUIZ
Q1: What is the main objective of central banks implementing aggressive interest rate hikes?
* [ ] To encourage unrestricted commercial credit expansion
* [ ] To devalue domestic currency reserves artificially
* [x] To compress aggregate demand and stabilize exchange volatilities
* [ ] To inflate real estate asset valuations across capital cities
-- Explanation: The speaker explains: "Aggressive interest rate hikes intend to compress aggregate consumer demand and stabilize foreign exchange volatilities."

Q2: What major cross-border hazard arises from synchronized global monetary tightening?
* [ ] Sudden hyperinflation in sovereign central bank headquarters
* [ ] Total collapse of digital banking internet infrastructure
* [ ] Rapid increase in consumer retail luxury spending
* [x] Capital flight from emerging sovereign debt markets
-- Explanation: The speaker warns: "...excessively synchronized global contraction risks precipitating capital flight from emerging sovereign debt markets."

Q3: What economic indicator does the inverted sovereign bond yield curve signal?
* [x] Deep apprehensions about impending recessionary headwinds
* [ ] Unprecedented industrial productivity surges
* [ ] Complete elimination of federal sovereign budget deficits
* [ ] Rapid acceleration of speculative cryptocurrency trading
-- Explanation: The speaker notes: "Sovereign bond yield curves have inverted, signaling deep apprehensions about impending recessionary headwinds."

Q4: What delicate balance is required to orchestrate a resilient economic soft landing?
* [ ] Between gold reserve accumulation and currency devaluation
* [x] Between inflation containment and sustainable employment growth
* [ ] Between stock market speculation and venture capital deregulation
* [ ] Between commercial bank closures and public tax hikes
-- Explanation: The speaker notes: "Achieving a resilient soft landing demands delicate calibration between inflation containment and sustainable employment growth."
`;

export const CURATED_LEVEL_LESSONS: ListeningLesson[] = [
  parseListeningMarkdown(LESSON_A1_001_MD),
  parseListeningMarkdown(LESSON_A1_002_MD),
  parseListeningMarkdown(LESSON_A1_003_MD),
  parseListeningMarkdown(LESSON_A1_004_MD),
  parseListeningMarkdown(LESSON_A1_005_MD),
  parseListeningMarkdown(LESSON_C1_001_MD),
  parseListeningMarkdown(LESSON_C1_002_MD),
];
