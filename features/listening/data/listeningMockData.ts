import { parseListeningMarkdown, ListeningLesson } from "../utils/listeningParser";
import { EXTENDED_SHADOWING_LESSONS } from "@/features/shadowing/data/extendedShadowingData";
import { ensureExtendedLessons } from "../utils/extendedTranscriptEngine";
import { CURATED_LEVEL_LESSONS } from "./curatedLevelLessons";
import { ROADMAP_CURATED_AUDIO_LESSONS } from "./roadmapCuratedAudioLessons";
import {
  DAILY_LIFE_CONVERSATIONS,
  buildDailyLifeLesson,
} from "./dailyLifeConversations";
import { DAILY_LIFE_NEW_LESSONS } from "./dailyLifeNewLessons";
import { BALANCED_TOPIC_LESSONS } from "./balancedTopicLessons";

const LESSON_1_MD = `---
id: listen_001
title: "Office Relocation Announcement"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "0:45"
category: "Business"
accent: "en-US"
tags: ["Office", "Relocation", "TOEIC"]
---

# VOCABULARY
- relocate /ˌriː.loʊˈkeɪt/ (verb): di dời, chuyển chỗ. E.g., The marketing team will relocate next Monday.
-- Detail: Chuyển trụ sở làm việc, nhà xưởng hoặc nơi cư trú của nhân sự sang địa điểm thành phố mới.
-- Collocations: temporarily relocate | relocate headquarters
- belonging /bɪˈlɔːŋ.ɪŋ/ (noun): đồ dùng cá nhân. E.g., Please pack all your personal belongings.
-- Detail: Số nhiều chỉ đồ dùng cá nhân cần thu dọn; số ít diễn tả cảm giác ấm áp khi thuộc về một nơi nào đó.
-- Collocations: personal belongings | sense of belonging
- renovation /ˌren.əˈveɪ.ʃən/ (noun): sự tu sửa, cải tạo. E.g., The third floor is undergoing major renovation.
-- Detail: Công tác sửa chữa, cải tạo nâng cấp mặt bằng cửa hàng, văn phòng hoặc căn hộ xuống cấp.
-- Collocations: undergo renovation | kitchen renovation
- elevator /ˈel.ə.veɪ.t̬ɚ/ (noun): thang máy. E.g., The east side elevators are out of service.
-- Detail: Thang máy vận chuyển người và hàng hóa giữa các tầng trong tòa nhà cao tầng.
-- Collocations: take the elevator | hold the elevator

# GRAMMAR
- Câu bị động (is expected)
-- Explanation: Dạng bị động "is expected" đưa sự việc hoặc đối tượng được xử lý làm trọng tâm câu nhằm tạo giọng điệu khách quan, chuyên nghiệp.
-- Example: The renovation is expected to take approximately three weeks.
-- SentenceId: s_listen_001_4
- Cụm chỉ nguyên nhân / kết quả (Due to)
-- Explanation: Từ nối "Due to" dẫn giải trực tiếp nguyên nhân khách quan hoặc mục đích của hành động chính, giúp thông điệp rõ ràng hơn.
-- Example: Due to the upcoming renovation of the third floor, all staff members working there will be temporarily relocated to the second floor.
-- SentenceId: s_listen_001_2

# TRANSCRIPT
[00:00.00] Attention all employees. {Attention:0, all:400, employees:850}
:: Việt: Xin chú ý, toàn thể nhân viên.
:: IPA: /əˈtenʃən ɔːl emˈplɔɪiz./

[00:02.50] Due to the upcoming renovation of the third floor, all staff members working there will be temporarily relocated to the second floor. {Due:0, to:300, the:500, upcoming:750, renovation:1400, of:2100, the:2350, third:2650, floor:3100, all:3800, staff:4150, members:4500, working:5000, there:5500, will:5800, be:6100, temporarily:6400, relocated:7500, to:8300, the:8500, second:8800, floor:9300}
:: Việt: Do đợt tu sửa sắp tới ở tầng ba, toàn bộ nhân viên làm việc tại đây sẽ tạm thời di dời xuống tầng hai.
:: IPA: /duː tuː ði ˈʌpˌkʌmɪŋ ˌrenəˈveɪʃən ʌv ðə θɜːrd flɔːr, ɔːl stæf ˈmembərz ˈwɜːrkɪŋ ðer wɪl biː ˌtempərˈerəli ˌriːˈloʊkeɪtɪd tuː ðə ˈsekənd flɔːr./

[00:13.00] Please make sure to pack your personal belongings by Friday afternoon. {Please:0, make:400, sure:700, to:1000, pack:1200, your:1600, personal:1900, belongings:2600, by:3400, Friday:3700, afternoon:4300}
:: Việt: Xin hãy đảm bảo đóng gói các đồ dùng cá nhân trước chiều Thứ Sáu.
:: IPA: /pliːz meɪk ʃʊr tuː pæk jɔːr ˈpɜːrsɪnəl bɪˈlɔːŋɪŋz baɪ ˈfraɪdi ˌæftərˈnuːn./

[00:19.00] The renovation is expected to take approximately three weeks. {The:0, renovation:300, is:1000, expected:1300, to:1800, take:2000, approximately:2400, three:3400, weeks:3800}
:: Việt: Quá trình tu sửa dự kiến sẽ kéo dài khoảng ba tuần.
:: IPA: /ðə ˌrenəˈveɪʃən ɪz ɪkˈspektəd tuː teɪk əˈprɑːksəmətli θriː wiːks./

[00:24.00] During this time, the elevators on the east side of the building will be out of service. {During:0, this:400, time:750, the:1200, elevators:1500, on:2300, the:2500, east:2800, side:3350, of:3700, the:3900, building:4200, will:4800, be:5050, out:5300, of:5550, service:5800}
:: Việt: Trong suốt thời gian này, các thang máy ở phía đông tòa nhà sẽ tạm ngừng hoạt động.
:: IPA: /ˈdʊrɪŋ ðɪs taɪm, ði ˈeləˌveɪtərz ɑːn ði iːst saɪd ʌv ðə ˈbɪldɪŋ wɪl biː aʊt ʌv ˈsɜːrvəs./

[00:32.00] We apologize for any inconvenience. {We:0, apologize:400, for:1000, any:1300, inconvenience:1600}
:: Việt: Chúng tôi vô cùng xin lỗi vì sự bất tiện này.
:: IPA: /wiː əˈpɑːləˌdʒaɪz fɔːr ˈeni ˌɪnkənˈviːnjəns./

# QUIZ
Q1: What is happening on the third floor?
* [x] A renovation
* [ ] A staff meeting
* [ ] A retirement party
* [ ] An electrical inspection
-- Explanation: The speaker says "Due to the upcoming renovation of the third floor..."

Q2: When should employees pack their belongings?
* [ ] Monday morning
* [x] Friday afternoon
* [ ] Wednesday evening
* [ ] Sunday night
-- Explanation: The speaker says "Please make sure to pack your personal belongings by Friday afternoon."

Q3: How long will the elevator service be interrupted?
* [ ] One week
* [ ] Two weeks
* [x] Three weeks
* [ ] Four weeks
-- Explanation: The speaker states the renovation takes approximately three weeks, during which the elevators will be out of service.`;

const LESSON_2_MD = `---
id: listen_002
title: "Flight Captain Announcement"
audio_url: "tts://en-GB"
level: "Easy"
duration: "0:35"
category: "Travel"
accent: "en-GB"
tags: ["Flight", "Airport", "Captain"]
---

# VOCABULARY
- altitude /ˈæl.tə.tuːd/ (noun): độ cao (so với mực nước biển). E.g., The plane is cruising at an altitude of 35,000 feet.
-- Detail: Độ cao thẳng đứng của máy bay hoặc đỉnh núi được đo tính từ mực nước biển trung bình.
-- Collocations: cruising altitude | gain altitude
- estimated /ˈes.tə.meɪ.t̬ɪd/ (adj): ước tính. E.g., Our estimated arrival time is 2:15 PM.
-- Detail: Số liệu thời gian hoặc chi phí được tính toán dự kiến dựa trên dữ liệu hiện có.
-- Collocations: estimated arrival time | estimated cost
- descent /dɪˈsent/ (noun): sự đi xuống, hạ cánh. E.g., We will begin our descent in one hour.
-- Detail: Hành trình máy bay giảm dần độ cao chuẩn bị tiếp cận đường băng hạ cánh.
-- Collocations: begin our descent | gradual descent
- fasten /ˈfæs.ən/ (verb): thắt chặt, đóng lại. E.g., Please remain seated with your seatbelts fastened.
-- Detail: Thắt chặt dây đai an toàn trên máy bay hay ô tô, hoặc cài khuy áo khoác cẩn thận.
-- Collocations: fasten your seat belt | fasten tightly

# GRAMMAR
- Cấu trúc trạng thái song hành (with your seatbelts fastened)
-- Explanation: Mẫu "with + tân ngữ + V3/ed" trong "with your seatbelts fastened" mô tả trạng thái sẵn sàng được giữ nguyên trong lúc thực hiện hành động chính.
-- Example: Please remain seated with your seatbelts fastened.
-- SentenceId: s_listen_002_6
- Thì Hiện tại tiếp diễn (are currently cruising)
-- Explanation: Cụm "are currently cruising" diễn tả hoạt động đang diễn ra ngay tại thời điểm nói hoặc kế hoạch sắp triển khai gần có lịch trình cụ thể.
-- Example: We are currently cruising at an altitude of thirty-five thousand feet.
-- SentenceId: s_listen_002_2

# TRANSCRIPT
[00:00.00] Good morning, passengers. This is your captain speaking. {Good:0, morning:300, passengers:800, This:1500, is:1800, your:2000, captain:2300, speaking:2900}
:: Việt: Kính chào quý hành khách. Tôi là cơ trưởng chuyến bay xin gửi lời chào đến quý vị.
:: IPA: /ɡʊd ˈmɔːnɪŋ, ˈpæsəndʒəz. ðɪs ɪz jɔː ˈkæptən ˈspiːkɪŋ./

[00:04.50] We are currently cruising at an altitude of thirty-five thousand feet. {We:0, are:250, currently:500, cruising:1000, at:1600, an:1800, altitude:2000, of:2600, thirty-five:2900, thousand:3600, feet:4000}
:: Việt: Hiện tại chúng ta đang bay ở độ cao ổn định ba mươi lăm nghìn feet.
:: IPA: /wiː ɑː ˈkɜːrəntli ˈkruːzɪŋ æt æn ˈæltəˌtuːd ʌv ˈθɜːdiˌfaɪv ˈθaʊzənd fiːt./

[00:10.50] Our estimated arrival time in Tokyo is two fifteen local time. {Our:0, estimated:300, arrival:900, time:1400, in:1700, Tokyo:1950, is:2500, two:2800, fifteen:3300, local:3900, time:4400}
:: Việt: Thời gian hạ cánh dự kiến của chúng ta ở Tokyo là hai giờ mười lăm phút theo giờ địa phương.
:: IPA: /ˈaʊə ˈestəˌmeɪtəd əˈaɪvəl taɪm ɪn ˈtəʊkiˌəʊ ɪz tuː fɪfˈtiːn ˈləʊkəl taɪm./

[00:17.00] The weather at our destination is partly cloudy with a temperature of twenty-two degrees. {The:0, weather:300, at:700, our:950, destination:1200, is:1950, partly:2200, cloudy:2700, with:3200, a:3400, temperature:3650, of:4300, twenty-two:4550, degrees:5300}
:: Việt: Thời tiết tại điểm đến đang nhiều mây rải rác với nhiệt độ hai mươi hai độ C.
:: IPA: /ðə ˈweðə æt ˈaʊə ˌdestəˈneɪʃən ɪz ˈpɑːtli ˈklaʊdi wɪð ə ˈtemprətʃə ʌv ˈtwentiˌtuː dɪˈɡriːz./

[00:24.00] We will begin our descent in approximately one hour. {We:0, will:300, begin:550, our:950, descent:1200, in:1750, approximately:2000, one:3000, hour:3450}
:: Việt: Chúng ta sẽ bắt đầu giảm độ cao để hạ cánh trong khoảng một giờ nữa.
:: IPA: /wiː wɪl bɪˈɡɪn ˈaʊə dɪˈsent ɪn əˈprɒksəmətli wʌn ˈaʊə./

[00:29.00] Please remain seated with your seatbelts fastened. {Please:0, remain:350, seated:850, with:1350, your:1550, seatbelts:1800, fastened:2450}
:: Việt: Xin vui lòng giữ nguyên vị trí ngồi và thắt chặt dây an toàn.
:: IPA: /pliːz rɪˈmeɪn ˈsiːtɪd wɪð jɔː ˈsiːtˌbelts ˈfæsənd./

# QUIZ
Q1: Where is the flight heading?
* [ ] London
* [ ] Sydney
* [ ] Paris
* [x] Tokyo
-- Explanation: The captain mentions "Our estimated arrival time in Tokyo is..."

Q2: What is the weather like at the destination?
* [x] Partly cloudy
* [ ] Rainy
* [ ] Sunny and warm
* [ ] Extremely cold and snowy
-- Explanation: The captain says "The weather at our destination is partly cloudy..."

Q3: When will the plane begin to descend?
* [ ] In 15 minutes
* [x] In about 1 hour
* [ ] In 30 minutes
* [ ] In 45 minutes
-- Explanation: The captain explicitly states "We will begin our descent in approximately one hour."`;

const LESSON_3_MD = `---
id: listen_003
title: "Store Promotions at GreenMart"
audio_url: "tts://en-AU"
level: "Easy"
duration: "0:30"
category: "Shopping"
accent: "en-AU"
tags: ["Store", "Deals", "Groceries"]
---

# VOCABULARY
- organic /ɔːrˈɡæn.ɪk/ (adj): hữu cơ. E.g., We are offering organic vegetables.
-- Detail: Thực phẩm trồng trọt tự nhiên không dùng thuốc trừ sâu tổng hợp hay phân bón hóa học.
-- Collocations: organic produce | certified organic
- loyalty /ˈlɔɪ.əl.t̬i/ (noun): sự trung thành (chương trình thành viên). E.g., Members of our loyalty program receive discounts.
-- Detail: Sự gắn bó lâu dài của khách hàng với thương hiệu, thường đi kèm thẻ tích điểm ưu đãi.
-- Collocations: loyalty program | build customer loyalty
- dairy /ˈder.i/ (noun): sản phẩm làm từ sữa. E.g., Get an extra discount on dairy products.
-- Detail: Nhóm thực phẩm chế biến từ sữa động vật như sữa tươi, bơ, phô mai và sữa chua.
-- Collocations: dairy products | dairy-free option
- bakery /ˈbeɪ.kɚ.i/ (noun): quầy bánh, tiệm bánh. E.g., Check out our new bakery section for freshly baked bread.
-- Detail: Cửa hàng hoặc quầy bánh chuyên nướng bánh mì, bánh sừng bò và bánh ngọt tươi mỗi ngày.
-- Collocations: local bakery | corner bakery

# GRAMMAR
- Động từ nguyên mẫu chỉ mục đích (to check)
-- Explanation: Cụm "to check..." trả lời câu hỏi "để làm gì", giải thích mục tiêu trực tiếp của hành động được nêu ở mệnh đề chính.
-- Example: Don't forget to check out our new bakery section for freshly baked bread.
-- SentenceId: s_listen_003_4
- Câu cầu khiến hướng dẫn trực tiếp (Don't forget)
-- Explanation: Mở đầu bằng động từ nguyên mẫu "Don't forget..." nhằm mời gọi, hướng dẫn thao tác từng bước hoặc đưa lời khuyên thực tế.
-- Example: Don't forget to check out our new bakery section for freshly baked bread.
-- SentenceId: s_listen_003_4

# TRANSCRIPT
[00:00.00] Welcome to GreenMart! This weekend only, we are offering a special deal. {Welcome:0, to:400, GreenMart:700, This:1500, weekend:2000, only:2600, we:3100, are:3300, offering:3550, a:4000, special:4200, deal:4750}
:: Việt: Chào mừng quý khách đến với GreenMart! Chỉ trong cuối tuần này, chúng tôi mang tới một ưu đãi đặc biệt.
:: IPA: /ˈwelkəm tuː ˈɡriːnmɑːt! ðɪs ˈwiːˌkend ˈəʊnli, wiː ɑː ˈɔːfərɪŋ ə ˈspeʃəl diːl./

[00:06.00] Enjoy a buy one get one free offer on all organic vegetables. {Enjoy:0, a:300, buy:500, one:800, get:1150, one:1400, free:1700, offer:2100, on:2500, all:2750, organic:3100, vegetables:3800}
:: Việt: Tận hưởng ưu đãi mua một tặng một đối với tất cả các loại rau củ hữu cơ.
:: IPA: /ˌenˈdʒɔɪ ə baɪ wʌn ɡet wʌn friː ˈɔːfə ɒn ɔːl ɔːˈɡænɪk ˈvedʒtəbəlz./

[00:11.50] Additionally, loyalty members receive an extra fifteen percent discount on dairy. {Additionally:0, loyalty:900, members:1550, receive:2000, an:2400, extra:2600, fifteen:3100, percent:3700, discount:4200, on:4800, dairy:5100}
:: Việt: Ngoài ra, các thành viên thân thiết sẽ được giảm giá thêm mười lăm phần trăm cho các sản phẩm sữa.
:: IPA: /əˈdɪʃəˌnʌli, ˈlɔɪəlti ˈmembəz rəˈsiːv æn ˈekstrə fɪfˈtiːn pəˈsent dɪˈskaʊnt ɒn ˈderi./

[00:18.00] Don't forget to check out our new bakery section for freshly baked bread. {Don't:0, forget:250, to:600, check:800, out:1100, our:1300, new:1500, bakery:1800, section:2300, for:2800, freshly:3050, baked:3600, bread:4000}
:: Việt: Đừng quên ghé thăm khu quầy bánh mới để thưởng thức những ổ bánh mì mới ra lò.
:: IPA: /dəʊnt fəˈɡet tuː tʃek aʊt ˈaʊə nuː ˈbeɪkəri ˈsekʃən fɔː ˈfreʃli beɪkt bred./

[00:23.00] We look forward to serving you this weekend. {We:0, look:250, forward:500, to:900, serving:1100, you:1500, this:1700, weekend:2000}
:: Việt: Chúng tôi rất mong được phục vụ quý khách trong cuối tuần này.
:: IPA: /wiː lʊk ˈfɔːwəd tuː ˈsɜːvɪŋ juː ðɪs ˈwiːˌkend./

# QUIZ
Q1: What is the special deal on organic vegetables?
* [ ] 20% discount
* [ ] 50% discount
* [x] Buy one get one free
* [ ] Free delivery
-- Explanation: The speaker announces "Enjoy a buy one get one free offer on all organic vegetables."

Q2: Which products get an extra discount for loyalty members?
* [ ] Organic vegetables
* [ ] Bakery items
* [ ] Fresh meat
* [x] Dairy products
-- Explanation: The speaker mentions "loyalty members receive an extra fifteen percent discount on dairy."

Q3: What new store section is mentioned in the announcement?
* [x] Bakery section
* [ ] Seafood section
* [ ] Frozen food section
* [ ] Organic cosmetics
-- Explanation: The speaker says "Don't forget to check out our new bakery section..."`;

export const LESSON_Q3_MD = `---
id: listen_toeic_q3_001
title: "Q3 Marketing Strategy & Customer Response Times"
audio_url: "tts://en-GB"
level: "Intermediate"
duration: "00:50"
category: "TOEIC Part 3"
accent: "en-GB"
tags: ["Business", "Marketing", "Strategy"]
---

# VOCABULARY
- strategy /ˈstræt.ə.dʒi/ (noun): chiến lược. E.g., We need a solid Q3 marketing strategy.
-- Detail: Kế hoạch hành động dài hạn xác định lộ trình ưu tiên nguồn lực để đạt mục tiêu cạnh tranh.
-- Collocations: growth strategy | long-term strategy
- engagement /ɪnˈɡeɪdʒ.mənt/ (noun): sự tương tác, đính ước. E.g., The campaign increased engagement across all platforms.
-- Detail: Mức độ tương tác tích cực của người dùng với nội dung; cũng có nghĩa là lễ đính hôn trong đời sống.
-- Collocations: audience engagement | high engagement rate
- efficiency /ɪˈfɪʃ.ən.si/ (noun): hiệu suất, hiệu quả công việc. E.g., Let's brainstorm ways to improve our efficiency.
-- Detail: Khả năng hoàn thành mục tiêu công việc với lượng chi phí, nhiên liệu và thời gian tiêu hao ít nhất.
-- Collocations: energy efficiency | improve operational efficiency
- campaign /kæmˈpeɪn/ (noun): chiến dịch. E.g., The summer promotional campaign was a massive success.
-- Detail: Kế hoạch truyền thông hoặc tiếp thị phối hợp nhiều kênh để quảng bá sản phẩm mới.
-- Collocations: advertising campaign | roll out a campaign

# GRAMMAR
- Hiện tại hoàn thành tiếp diễn (have been waiting)
-- Explanation: Cụm "have been waiting" nhấn mạnh quá trình hành động diễn ra liên tục từ quá khứ kéo dài tới hiện tại.
-- Example: Customers have been waiting too long for ticket replies, haven't they?
-- SentenceId: s_listen_toeic_q3_001_6
- Liên từ tương phản / nhượng bộ (However)
-- Explanation: Từ nối "However" liên kết hai ý có tính đối chiếu hoặc phương án thay thế, giúp câu giao tiếp mạch lạc và sắc nét hơn.
-- Example: However, we need to address the feedback regarding our customer response times.
-- SentenceId: s_listen_toeic_q3_001_5

# TRANSCRIPT
[00:00.00] [[Maya]] Leo, do you have ten minutes to review our Q3 marketing strategy before the director joins?
:: Việt: Leo, cậu có mười phút xem qua chiến lược marketing Quý 3 trước khi giám đốc vào họp không?
:: IPA: /ˈliːəʊ, duː juː hæv ten ˈmɪnəts tuː ˌriːˈvjuː ˈaʊə ˌkjuː ˈθriː ˈmɑːkətɪŋ ˈstrætədʒi bɪˈfɔː ðə dərˈektə dʒɔɪnz?/

[00:07.20] [[Leo]] Sure, Maya. How did our digital ads perform over the past month?
:: Việt: Được chứ Maya. Chiến dịch quảng cáo số tháng vừa rồi chạy thế nào rồi?
:: IPA: /ʃʊə, ˈmaɪə. haʊ dɪd ˈaʊə ˈdɪdʒətəl ædz pəˈfɔːm ˈəʊvə ðə pæst mʌnθ?/

[00:12.70] [[Maya]] Our recent campaign saw a fifteen percent increase in engagement across all platforms.
:: Việt: Chiến dịch gần đây của chúng ta đã ghi nhận mức tăng 15% về lượng tương tác trên tất cả các nền tảng.
:: IPA: /ˈaʊə ˈriːsənt kæmˈpeɪn sɔː ə fɪfˈtiːn pəˈsent ˌɪnˈkriːs ɪn enˈɡeɪdʒmənt əˈkrɒs ɔːl ˈplætˌfɔːmz./

[00:18.70] [[Leo]] Fifteen percent growth across all channels sounds promising. Is there still an area lagging behind?
:: Việt: Tăng 15% trên mọi nền tảng nghe khả quan quá. Vậy vẫn còn mảng nào tụt lại à?
:: IPA: /fɪfˈtiːn pəˈsent ɡrəʊθ əˈkrɔːs ɔːl ˈtʃænəlz saʊndz ˈprɒməsɪŋ. ɪz ðeə stɪl æn ˈeriə ˈlæɡɪŋ bɪˈhaɪnd?/

[00:25.50] [[Maya]] However, we need to address the feedback regarding our customer response times.
:: Việt: Tuy nhiên, chúng ta cần xử lý các phản hồi liên quan đến thời gian phản hồi khách hàng.
:: IPA: /ˌhaʊˈevə, wiː niːd tuː ˈæˌdres ðə ˈfiːdˌbæk rɪˈɡɑːdɪŋ ˈaʊə ˈkʌstəmə rɪˈspɒns taɪmz./

[00:31.00] [[Leo]] Customers have been waiting too long for ticket replies, haven't they?
:: Việt: Khách hàng phải đợi phản hồi yêu cầu hỗ trợ hơi lâu đúng không?
:: IPA: /ˈkʌstəməz hæv bɪn ˈweɪtɪŋ tuː lɔːŋ fɔː ˈtɪkət rɪˈplaiz, ˈhævənt ðeɪ?/

[00:36.10] [[Maya]] Let's brainstorm ways to improve our efficiency before the next quarterly review.
:: Việt: Hãy cùng thảo luận các cách để cải thiện hiệu suất làm việc trước kỳ đánh giá quý tiếp theo.
:: IPA: /lets ˈbreɪnˌstɔːm weɪz tuː ˌɪmˈpruːv ˈaʊər ɪˈfɪʃənsi bɪˈfɔː ðə nekst ˈkwɔːtəli ˌriːˈvjuː./

[00:41.60] [[Leo]] Agreed. I will book a whiteboard room right after lunch so we can map out faster workflows.
:: Việt: Nhất trí. Sau bữa trưa tớ đặt phòng họp để cả nhóm vạch quy trình xử lý nhanh hơn.
:: IPA: /əˈɡriːd. aɪ wɪl bʊk ə ˈwaɪtˌbɔːd ruːm raɪt ˈæftə lʌntʃ səʊ wiː kæn mæp aʊt ˈfæstə ˈwɜːkˌfləʊz./

# QUIZ
Q1: What saw a 15% increase recently?
* [ ] Customer response times
* [x] Engagement across platforms
* [ ] Overall budget
* [ ] Monthly employee turnover retention rate across offices
-- Explanation: Maya mentions "a fifteen percent increase in engagement across all platforms."

Q2: What issue needs to be addressed?
* [ ] Average product pricing across regional stores
* [ ] Staff salaries
* [x] Customer response times
* [ ] Office renovation
-- Explanation: The transcript states "we need to address the feedback regarding our customer response times."

Q3: What does the speaker suggest doing?
* [ ] Cancel all scheduled cross-departmental project activities immediately
* [ ] Hire external management consultants for two quarterly cycles
* [ ] Delay the discussion until next fiscal year
* [x] Brainstorm ways to improve our efficiency before the next quarterly review
-- Explanation: Maya states: "Let's brainstorm ways to improve our efficiency before the next quarterly review.".`;

export const LESSON_Q3_001_MD = LESSON_Q3_MD;

export const LESSON_Q3_002_MD = `---
id: listen_toeic_q3_002
title: "Product Launch Event & Customer Feedback Analysis"
audio_url: "tts://en-AU"
level: "Intermediate"
duration: "00:49"
category: "TOEIC Part 3"
accent: "en-AU"
tags: ["Business", "Product Launch", "Feedback"]
---

# VOCABULARY
- launch /lɔːntʃ/ (noun / verb): ra mắt, sự ra mắt sản phẩm. E.g., The official launch event will take place next month.
-- Detail: Sự kiện chính thức tung sản phẩm mới, ứng dụng hoặc chiến dịch truyền thông ra công chúng.
-- Collocations: product launch | ahead of launch
- results /rɪˈzʌlts/ (noun): kết quả. E.g., Strong quarterly results exceeded initial revenue forecasts.
-- Detail: Kết quả xét nghiệm y khoa, điểm thi hoặc số liệu báo cáo đạt được sau chiến dịch.
-- Collocations: test results | preliminary results
- product /ˈprɑː.dʌkt/ (noun): sản phẩm. E.g., Our flagship product earned top reliability ratings this year.
-- Detail: Sản phẩm vật lý hoặc phần mềm được tạo ra để phục vụ nhu cầu sử dụng của người tiêu dùng.
-- Collocations: flagship product | product roadmap
- update /ˈʌp.deɪt/ (noun): bản cập nhật mới. E.g., Software engineers rolled out a critical security update.
-- Detail: Thông tin tình hình mới nhất hoặc bản cập nhật tính năng, bản vá an toàn cho hệ thống.
-- Collocations: status update | install an update

# GRAMMAR
- Liên từ tương phản / nhượng bộ (However)
-- Explanation: Từ nối "However" liên kết hai ý có tính đối chiếu hoặc phương án thay thế, giúp câu giao tiếp mạch lạc và sắc nét hơn.
-- Example: However, several customers reported minor bugs in the user interface during setup.
-- SentenceId: s_listen_toeic_q3_002_5
- Cấu trúc đề xuất / cho phép (let's)
-- Explanation: Cụm "let's" thường đi cùng động từ nguyên mẫu (V0 hoặc to-V) để kêu gọi phối hợp hành động hoặc nêu lợi ích hỗ trợ.
-- Example: Sam, let's walk through the results from our recent product launch together.
-- SentenceId: s_listen_toeic_q3_002_1

# TRANSCRIPT
[00:00.00] [[Elena]] Sam, let's walk through the results from our recent product launch together.
:: Việt: Sam này, cùng xem lại các kết quả từ đợt ra mắt sản phẩm vừa rồi nhé.
:: IPA: /sæm, lets wɔːk θruː ðə rɪˈzʌlts frʌm ˈaʊə ˈriːsənt ˈprɒdəkt lɔːntʃ təˈɡeðə./

[00:05.50] [[Sam]] Sounds great, Elena. Did first-week revenue hit the forecast?
:: Việt: Tuyệt luôn Elena. Doanh thu tuần đầu có đạt mức dự báo không?
:: IPA: /saʊndz ɡreɪt, əˈleɪnə. dɪd fɜːst wiːk ˈrevəˌnuː hɪt ðə ˈfɔːˌkæst?/

[00:09.80] [[Elena]] Overall, initial sales exceeded our expectations by twenty percent in the first week.
:: Việt: Nhìn chung, doanh số ban đầu đã vượt kỳ vọng của chúng ta 20% trong tuần đầu tiên.
:: IPA: /ˈəʊvərˌɔːl, ˌɪˈnɪʃəl seɪlz ɪkˈsiːdəd ˈaʊə ˌekspekˈteɪʃənz baɪ ˈtwenti pəˈsent ɪn ðə fɜːst wiːk./

[00:15.80] [[Sam]] Twenty percent above target is impressive! What are early adopters saying in support emails?
:: Việt: Vượt chỉ tiêu 20% ấn tượng thật! Nhóm khách hàng đầu tiên phản hồi gì qua email hỗ trợ?
:: IPA: /ˈtwenti pəˈsent əˈbʌv ˈtɑːɡət ɪz ɪmˈpresɪv! wʌt ɑː ˈɜːli əˈdɒptəz seɪɪŋ ɪn səˈpɔːt iˈmeɪlz?/

[00:22.20] [[Elena]] However, several customers reported minor bugs in the user interface during setup.
:: Việt: Tuy nhiên, một số khách hàng đã báo cáo các lỗi nhỏ ở giao diện người dùng trong quá trình cài đặt.
:: IPA: /ˌhaʊˈevə, ˈsevrəl ˈkʌstəməz ˌriːˈpɔːtɪd ˈmaɪnə bʌɡz ɪn ðə ˈjuːzə ˈɪntəˌfeɪs ˈdʊrɪŋ ˈseˌtʌp./

[00:27.70] [[Sam]] Oh, I see. Are the engineering leads already working on a patch for those setup screens?
:: Việt: À ra vậy. Nhóm kỹ sư đã bắt tay làm bản vá cho mấy màn hình cài đặt đó chưa?
:: IPA: /əʊ, aɪ siː. ɑː ðə ˈendʒəˈnɪrɪŋ liːdz ɔːlˈredi ˈwɜːkɪŋ ɒn ə pætʃ fɔː ðəʊz ˈseˌtʌp skriːnz?/

[00:34.90] [[Elena]] Our technical team is currently preparing a software update to resolve these issues promptly.
:: Việt: Đội ngũ kỹ thuật của chúng ta hiện đang chuẩn bị một bản cập nhật phần mềm để xử lý dứt điểm các vấn đề này nhanh chóng.
:: IPA: /ˈaʊə ˈteknɪkəl tiːm ɪz ˈkɜːrəntli priˈperɪŋ ə ˈsɔːfˌtweə əpˈdeɪt tuː riˈzɒlv ðiːz ˈɪʃuz ˈprɒmptli./

[00:41.30] [[Sam]] Good to hear. Let's send an email note to new buyers once the release goes live.
:: Việt: Nghe yên tâm rồi. Khi bản cập nhật lên sóng mình gửi thông báo cho khách mới ngay nhé.
:: IPA: /ɡʊd tuː hiːr. lets send æn iˈmeɪl nəʊt tuː nuː ˈbaɪəz wʌns ðə riˈliːs ɡəʊz laɪv./

# QUIZ
Q1: How did the initial sales perform compared to expectations?
* [x] They exceeded expectations by 20%
* [ ] They dropped by 20%
* [ ] They remained unchanged
* [ ] They failed to reach the annual growth target consistently
-- Explanation: Elena states that initial sales exceeded expectations by twenty percent in the first week.

Q2: What is the technical team doing to fix the issues?
* [ ] Hiring more support staff
* [x] Preparing a software update
* [ ] Recalling the product completely
* [ ] Offering full refunds to customers
-- Explanation: The transcript explicitly mentions that the technical team is preparing a software update to resolve the issues.

Q3: What issue was reported according to the speaker?
* [ ] Complete hardware motherboard failures
* [ ] Severe billing errors in billing accounts
* [x] Minor bugs in the user interface
* [ ] Loss of customer database credentials
-- Explanation: Elena explains: "However, several customers reported minor bugs in the user interface during setup.".`;

export const LESSON_Q3_003_MD = `---
id: listen_toeic_q3_003
title: "Customer Support Training & System Upgrade"
audio_url: "tts://en-GB"
level: "Intermediate"
duration: "00:46"
category: "TOEIC Part 3"
accent: "en-GB"
tags: ["Business", "Customer Support", "IT"]
---

# VOCABULARY
- system upgrade /ˈsɪs.təm ʌp.ɡreɪd/ (noun): sự nâng cấp hệ thống. E.g., The scheduled system upgrade will take place this weekend.
-- Detail: Đợt nâng cấp phần cứng hoặc phiên bản phần mềm toàn diện để tăng tốc độ và vá lỗi bảo mật.
-- Collocations: overnight system upgrade | schedule a system upgrade
- representative /ˌrep.rɪˈzen.tə.tɪv/ (noun): đại diện (chăm sóc khách hàng). E.g., Our customer service representatives are available 24/7.
-- Detail: Nhân viên đại diện chăm sóc khách hàng giải đáp thắc mắc hoặc đại diện thương mại khu vực.
-- Collocations: customer service representative | sales representative
- navigate /ˈnæv.ɪ.ɡeɪt/ (verb): định hướng, điều hướng (sử dụng phần mềm/website). E.g., The new portal makes it easier for users to navigate.
-- Detail: Định hướng đường đi ngoài thực tế, thao tác tìm mục trên giao diện ứng dụng hay xử lý tình huống khó.
-- Collocations: navigate the menu | navigate tight schedules
- update /ˈʌp.deɪt/ (noun): bản cập nhật mới. E.g., Software engineers rolled out a critical security update.
-- Detail: Thông tin tình hình mới nhất hoặc bản cập nhật tính năng, bản vá an toàn cho hệ thống.
-- Collocations: status update | install an update

# GRAMMAR
- Câu hỏi gián tiếp / Mệnh đề danh ngữ (Indirect Question)
-- Explanation: Trong phần "knows how to navigate the updated database...", chủ ngữ đứng trước động từ theo trật tự câu trần thuật thay vì đảo trợ động từ như câu hỏi trực tiếp.
-- Example: This will ensure everyone knows how to navigate the updated database efficiently.
-- SentenceId: s_listen_toeic_q3_003_7
- Thì Hiện tại tiếp diễn (are launching)
-- Explanation: Cụm "are launching" diễn tả hoạt động đang diễn ra ngay tại thời điểm nói hoặc kế hoạch sắp triển khai gần có lịch trình cụ thể.
-- Example: We are launching our new online support portal next Monday morning.
-- SentenceId: s_listen_toeic_q3_003_3

# TRANSCRIPT
[00:00.00] [[Claire]] Tom, have you seen the memo about migrating our support ticketing workflow?
:: Việt: Tom ơi, cậu đã xem thông báo về việc chuyển đổi quy trình xử lý yêu cầu hỗ trợ chưa?
:: IPA: /tɒm, hæv juː siːn ðə ˈmeməʊ əˈbaʊt ˈmaɪˌɡreɪtɪŋ ˈaʊə səˈpɔːt ˈtɪkətɪŋ ˈwɜːkˌfləʊ?/

[00:05.50] [[Tom]] Not yet, Claire. When does the new system upgrade go live?
:: Việt: Mình chưa xem, Claire. Khi nào bản nâng cấp hệ thống mới bắt đầu chạy vậy?
:: IPA: /nɒt jet, kleə. wen dʌz ðə nuː ˈsɪstəm əpˈɡreɪd ɡəʊ laɪv?/

[00:10.60] [[Claire]] We are launching our new online support portal next Monday morning.
:: Việt: Chúng ta sẽ chính thức ra mắt cổng hỗ trợ trực tuyến mới vào sáng Thứ Hai tuần tới.
:: IPA: /wiː ɑː ˈlɔːntʃɪŋ ˈaʊə nuː ˈɔːnˌlaɪn səˈpɔːt ˈpɔːtəl nekst ˈmʌndi ˈmɔːnɪŋ./

[00:15.70] [[Tom]] That is coming up fast. Are our front-line agents getting any hands-on training first?
:: Việt: Sắp tới rồi đấy. Đội ngũ hỗ trợ tuyến đầu có được tập huấn thực hành trước không?
:: IPA: /ðæt ɪz ˈkʌmɪŋ ʌp fæst. ɑː ˈaʊə frʌnt laɪn ˈeɪdʒənts ˈɡetɪŋ ˈeni hændz ɒn ˈtreɪnɪŋ fɜːst?/

[00:22.10] [[Claire]] All representatives must attend a mandatory thirty-minute training session tomorrow.
:: Việt: Tất cả đại diện chăm sóc khách hàng phải tham gia một buổi đào tạo bắt buộc kéo dài 30 phút vào ngày mai.
:: IPA: /ɔːl ˌreprəˈzentətɪvz mʌst əˈtend ə ˈmændəˌtɔːri ˈθɜːˌdiː ˈmɪnət ˈtreɪnɪŋ ˈseʃən təˈmɒˌrəʊ./

[00:26.80] [[Tom]] Just thirty minutes? Do you think that covers everything staff need for Monday morning?
:: Việt: Chỉ ba mươi phút thôi à? Cậu thấy có kịp bao quát hết phần thao tác cho sáng Thứ Hai không?
:: IPA: /dʒʌst ˈθɜːˌdiː ˈmɪnəts? duː juː θɪŋk ðæt ˈkʌvəz ˈevriˌθɪŋ stæf niːd fɔː ˈmʌndi ˈmɔːnɪŋ?/

[00:33.20] [[Claire]] This will ensure everyone knows how to navigate the updated database efficiently.
:: Việt: Điều này sẽ đảm bảo mọi người đều biết cách thao tác trên cơ sở dữ liệu mới cập nhật một cách hiệu quả.
:: IPA: /ðɪs wɪl enˈʃʊə ˈevriˌwʌn nəʊz haʊ tuː ˈnævəˌɡeɪt ði əpˈdeɪtɪd ˈdeɪtəˌbeɪs ɪˈfɪʃəntli./

[00:38.70] [[Tom]] Makes sense. I will reserve Training Room C so our whole shift attends together tomorrow.
:: Việt: Hợp lý đấy. Để mình đặt phòng đào tạo C cho cả ca cùng tham gia ngày mai.
:: IPA: /meɪks sens. aɪ wɪl rɪˈzɜːv ˈtreɪnɪŋ ruːm siː səʊ ˈaʊə həʊl ʃɪft əˈtendz təˈɡeðə təˈmɒˌrəʊ./

# QUIZ
Q1: When will the new support portal be launched?
* [ ] Tomorrow morning
* [ ] This weekend
* [ ] At the end of the month
* [x] Next Monday morning
-- Explanation: Claire explicitly announces that the new portal will be launched "next Monday morning."

Q2: What are the representatives required to do tomorrow?
* [x] Attend a 30-minute training session
* [ ] Submit their weekly reports
* [ ] Test the new software independently
* [ ] Take a day off from work
-- Explanation: The transcript states that all representatives must attend a mandatory thirty-minute training session tomorrow.

Q3: What is the primary goal of tomorrow's training session?
* [ ] To migrate archived tickets to an external cloud archive
* [x] To help staff navigate the updated database efficiently
* [ ] To recruit additional customer support representatives
* [ ] To gather customer feedback on new service pricing
-- Explanation: Claire explains: "This will ensure everyone knows how to navigate the updated database efficiently."`;

export const LESSON_Q3_004_MD = `---
id: listen_toeic_q3_004
title: "Annual Company Retreat & Location Announcement"
audio_url: "tts://en-GB"
level: "Intermediate"
duration: "00:26"
category: "TOEIC Part 4"
accent: "en-GB"
tags: ["Business", "HR", "Event"]
---

# VOCABULARY
- retreat /rɪˈtriːt/ (noun): chuyến dã ngoại, đợt nghỉ dưỡng công ty. E.g., The annual staff retreat is scheduled for next month.
-- Detail: Chuyến nghỉ dưỡng kết hợp gắn kết đội ngũ của công ty ở vùng yên tĩnh tách biệt công việc.
-- Collocations: company retreat | wellness retreat
- itinerary /aɪˈtɪn.ə.rer.i/ (noun): lịch trình chuyến đi. E.g., HR will distribute the detailed itinerary by Thursday.
-- Detail: Bảng kế hoạch liệt kê chi tiết khung giờ bay, khách sạn lưu trú và địa điểm tham quan suốt chuyến đi.
-- Collocations: travel itinerary | confirm your itinerary
- announce /əˈnaʊns/ (verb): thông báo chính thức. E.g., Management will announce the updated schedule tomorrow morning.
-- Detail: Công bố công khai một quyết định, lịch trình hoặc tin tức quan trọng với nhân viên hoặc khách hàng.
-- Collocations: officially announce | announce the launch
- location /loʊˈkeɪ.ʃən/ (noun): địa điểm, vị trí. E.g., The retreat location offers scenic mountain views and conference halls.
-- Detail: Vị trí địa lý cụ thể của cửa hàng, điểm đón xe hoặc bối cảnh quay dựng ngoài hiện trường.
-- Collocations: prime location | share your location

# GRAMMAR
- Câu bị động (is scheduled)
-- Explanation: Dạng bị động "is scheduled" đưa sự việc hoặc đối tượng được xử lý làm trọng tâm câu nhằm tạo giọng điệu khách quan, chuyên nghiệp.
-- Example: The event is scheduled for the second week of September to promote team building.
-- SentenceId: s_listen_toeic_q3_004_3
- Thì Tương lai đơn công bố kế hoạch (will be)
-- Explanation: Dùng "will be" để đưa ra cam kết hỗ trợ ngay lúc giao tiếp, công bố mốc vận hành tiếp theo hoặc nêu dự báo chắc chắn.
-- Example: This year, we will be staying at the Grand Beach Resort in Danang for three days.
-- SentenceId: s_listen_toeic_q3_004_2

# TRANSCRIPT
[00:00.00] We are excited to announce the selected location for this year's annual company retreat.
:: Việt: Chúng tôi rất hào hứng thông báo địa điểm được chọn cho chuyến nghỉ dưỡng công ty hằng năm.
:: IPA: /wiː ɑː ɪkˈsaɪtəd tuː əˈnaʊns ðə səˈlektɪd ləʊˈkeɪʃən fɔː ðɪs jɪəz ˈænjuəl ˈkʌmpəˌniː riˈtriːt./

[00:06.20] This year, we will be staying at the Grand Beach Resort in Danang for three days.
:: Việt: Năm nay, chúng ta sẽ ở tại Grand Beach Resort ở Đà Nẵng trong vòng ba ngày.
:: IPA: /ðɪs jɪə, wiː wɪl biː ˈsteɪɪŋ æt ðə ɡrænd biːtʃ rɪˈzɔːt ɪn dɑːˈnæŋ fɔː θriː deɪz./

[00:13.20] The event is scheduled for the second week of September to promote team building.
:: Việt: Sự kiện được lên lịch vào tuần thứ hai của tháng 9 nhằm thúc đẩy tinh thần đoàn kết đồng đội.
:: IPA: /ði ɪˈvent ɪz ˈskedʒʊld fɔː ðə ˈsekənd wiːk ʌv sepˈtembə tuː prəˈməʊt tiːm ˈbɪldɪŋ./

[00:19.40] Human Resources will send out the detailed itinerary and flight details by Friday.
:: Việt: Phòng Nhân sự sẽ gửi lịch trình chi tiết và thông tin chuyến bay trước Thứ Sáu.
:: IPA: /ˈhjuːmən ˈriːsɔːsɪz wɪl send aʊt ðə dɪˈteɪld aɪˈtɪnərˌeri ənd flaɪt dɪˈteɪlz baɪ ˈfraɪdi./

# QUIZ
Q1: Where will the annual retreat take place this year?
* [ ] At a mountain resort in Sapa
* [ ] In an executive conference center in central Hanoi
* [x] At the Grand Beach Resort in Danang
* [ ] At the company headquarters
-- Explanation: The speaker mentions that they will be staying at the Grand Beach Resort in Danang.

Q2: What will Human Resources send by Friday?
* [ ] Only the unconfirmed round-trip flight ticket receipts
* [ ] The survey forms
* [ ] The budget report
* [x] The detailed itinerary and flight details
-- Explanation: The transcript states that HR will send out the detailed itinerary and flight details by Friday.

Q3: When will the annual company retreat take place?
* [x] During the second week of September
* [ ] Over the first weekend of August
* [ ] Immediately following the December holidays
* [ ] During the final week of October
-- Explanation: The speaker states: "The event is scheduled for the second week of September to promote team building."`;

export const LESSON_Q3_005_MD = `---
id: listen_toeic_q3_005
title: "Quarterly Budget Review & Expense Policy Update"
audio_url: "tts://en-GB"
level: "Intermediate"
duration: "00:52"
category: "TOEIC Part 3"
accent: "en-GB"
tags: ["Finance", "Business", "Policy"]
---

# VOCABULARY
- reimbursement /ˌriː.ɪmˈbɜːs.mənt/ (noun): sự hoàn tiền, khoản thanh toán lại. E.g., Submit all receipts to claim your reimbursement.
-- Detail: Khoản tiền công ty hoặc hãng bảo hiểm thanh toán hoàn lại cho chi phí hợp lệ bạn đã ứng trước.
-- Collocations: expense reimbursement | submit for reimbursement
- policy /ˈpɑː.lə.si/ (noun): quy định, chính sách. E.g., The revised travel policy will take effect next month.
-- Detail: Bộ quy tắc ứng xử nội bộ, chính sách đổi trả hàng hay hợp đồng điều khoản bảo hiểm chính thức.
-- Collocations: return policy | company policy
- update /ˈʌp.deɪt/ (noun): bản cập nhật mới. E.g., Software engineers rolled out a critical security update.
-- Detail: Thông tin tình hình mới nhất hoặc bản cập nhật tính năng, bản vá an toàn cho hệ thống.
-- Collocations: status update | install an update
- department /dɪˈpɑːrt.mənt/ (noun): phòng ban, bộ phận. E.g., Every department submitted its annual equipment budget.
-- Detail: Phòng ban chuyên môn phụ trách từng mảng như tài chính, nhân sự, bán hàng trong doanh nghiệp.
-- Collocations: sales department | head of department

# GRAMMAR
- Bị động với động từ khuyết thiếu (must be submitted)
-- Explanation: Cấu trúc "must be submitted" nhấn mạnh đối tượng hoặc kết quả chịu tác động hơn là người thực hiện, rất chuẩn mực trong thông báo vận hành.
-- Example: Starting next month, all expense receipts must be submitted within five business days.
-- SentenceId: s_listen_toeic_q3_005_5
- Danh động từ V-ing sau giới từ (for turning)
-- Explanation: Sau giới từ trong cụm "for turning", động từ chuyển sang dạng V-ing để đóng vai trò như một danh từ chỉ hành động.
-- Example: Good thing I asked! What is the strict deadline for turning in paper or digital receipts?
-- SentenceId: s_listen_toeic_q3_005_4

# TRANSCRIPT
[00:00.00] [[Rachel]] Owen, before you fly to Berlin next week, let's review a quick update on our department's quarterly budget.
:: Việt: Owen, trước khi anh bay sang Berlin tuần tới, mình xem qua cập nhật nhanh về ngân sách quý của phòng nhé.
:: IPA: /ˈəʊən, bɪˈfɔː juː flaɪ tuː bɜːˈlɪn nekst wiːk, lets ˌriːˈvjuː ə kwɪk əpˈdeɪt ɒn ˈaʊə dɪˈpɒtmənts ˈkwɔːtəli ˈbʌdʒɪt./

[00:08.10] [[Owen]] Sure, Rachel. Did finance change how travel meals and hotels are paid back?
:: Việt: Được chứ Rachel. Phòng tài chính mới sửa cách thanh toán tiền ăn ở công tác à?
:: IPA: /ʃʊə, ˈreɪtʃəl. dɪd ˈfaɪnæns tʃeɪndʒ haʊ ˈtrævəl miːlz ənd həʊˈtelz ɑː peɪd bæk?/

[00:14.10] [[Rachel]] Due to increased operational costs, we are revising our business travel reimbursement policy.
:: Việt: Do chi phí vận hành tăng lên, chúng ta đang sửa đổi chính sách hoàn trả chi phí công tác.
:: IPA: /duː tuː ˌɪnˈkriːst ˌɒpərˈeɪʃənəl kɒsts, wiː ɑː rɪˈvaɪzɪŋ ˈaʊə ˈbɪznəs ˈtrævəl ˌriːɪmˈbɜːsmənt ˈpɒləsi./

[00:20.10] [[Owen]] Good thing I asked! What is the strict deadline for turning in paper or digital receipts?
:: Việt: May mà tôi hỏi lại! Hạn chót nộp hóa đơn giấy hoặc bản điện tử là bao lâu?
:: IPA: /ɡʊd θɪŋ aɪ æskt! wʌt ɪz ðə strɪkt ˈdedˌlaɪn fɔː tɜːnɪŋ ɪn ˈpeɪpə ɔː ˈdɪdʒətəl rɪˈsiːts?/

[00:27.30] [[Rachel]] Starting next month, all expense receipts must be submitted within five business days.
:: Việt: Bắt đầu từ tháng tới, tất cả hóa đơn chi tiêu phải được nộp trong vòng năm ngày làm việc.
:: IPA: /ˈstɑːtɪŋ nekst mʌnθ, ɔːl ɪkˈspens rɪˈsiːts mʌst biː səbˈmɪtɪd wɪˈðɪn faɪv ˈbɪznəs deɪz./

[00:33.30] [[Owen]] Five business days is quite tight. What happens if a hotel receipt arrives late?
:: Việt: Năm ngày làm việc khá gấp đấy. Nếu khách sạn gửi hóa đơn muộn thì xử lý sao?
:: IPA: /faɪv ˈbɪznəs deɪz ɪz kwaɪt taɪt. wʌt ˈhæpənz ɪf ə həʊˈtel rɪˈsiːt əˈaɪvz leɪt?/

[00:39.70] [[Rachel]] Late submissions will require approval from the regional finance director before processing.
:: Việt: Các trường hợp nộp trễ sẽ cần sự phê duyệt từ Giám đốc Tài chính khu vực trước khi được xử lý.
:: IPA: /leɪt səbˈmɪʃənz wɪl ˌriːˈkwaɪə əˈpruːvəl frʌm ðə ˈriːdʒənəl fəˈnæns dərˈektə bɪˈfɔː ˈprɒsesɪŋ./

[00:45.20] [[Owen]] Got it, I will photograph every receipt right after checkout so nothing slips past five days.
:: Việt: Tôi rõ rồi, làm thủ tục trả phòng xong tôi sẽ chụp lưu hóa đơn ngay để khỏi quá hạn năm ngày.
:: IPA: /ɡɒt ɪt, aɪ wɪl ˈfəʊtəˌɡræf ˈevəri rɪˈsiːt raɪt ˈæftə ˈtʃeˌkaʊt səʊ ˈnʌθɪŋ slɪps pæst faɪv deɪz./

# QUIZ
Q1: Why is the reimbursement policy being revised?
* [ ] Due to a significant seasonal decrease in retail sales
* [x] Due to increased operational costs
* [ ] Because of a system error
* [ ] To hire new employees
-- Explanation: The Finance Manager states that the policy is being revised "due to increased operational costs."

Q2: Within how many days must receipts be submitted under the new policy?
* [ ] Three days
* [ ] Seven business days
* [x] Five business days
* [ ] Ten days
-- Explanation: Rachel explicitly mentions that "all expense receipts must be submitted within five business days."

Q3: Whose approval is required according to the speaker?
* [ ] The external building security contractor
* [ ] The junior human resources clerk
* [ ] A third-party logistics courier
* [x] The regional finance director
-- Explanation: The announcement explicitly states: "Late submissions will require approval from the regional finance director before processing.".`;

export const LESSON_Q3_006_MD = `---
id: listen_toeic_q3_006
title: "IT Security Guidelines & Password Policy"
audio_url: "tts://en-GB"
level: "Intermediate"
duration: "00:26"
category: "TOEIC Part 4"
accent: "en-GB"
tags: ["IT", "Security", "Policy"]
---

# VOCABULARY
- message /ˈmes.ɪdʒ/ (noun): tin nhắn, thông điệp. E.g., Please leave a brief voicemail message after the tone.
-- Detail: Tin nhắn trao đổi ngắn qua điện thoại hoặc thông điệp cốt lõi mà bài nói muốn truyền tải.
-- Collocations: send a quick message | clear message
- department /dɪˈpɑːrt.mənt/ (noun): phòng ban, bộ phận. E.g., Every department submitted its annual equipment budget.
-- Detail: Phòng ban chuyên môn phụ trách từng mảng như tài chính, nhân sự, bán hàng trong doanh nghiệp.
-- Collocations: sales department | head of department
- security /sɪˈkjʊr.ə.t̬i/ (noun): cửa kiểm tra an ninh. E.g., Remove metal coins and laptops before security trays.
-- Detail: Cổng kiểm tra an ninh soi chiếu hành lý sân bay hoặc bộ phận bảo vệ an toàn thông tin.
-- Collocations: airport security | cybersecurity team
- update /ˈʌp.deɪt/ (noun): bản cập nhật mới. E.g., Software engineers rolled out a critical security update.
-- Detail: Thông tin tình hình mới nhất hoặc bản cập nhật tính năng, bản vá an toàn cho hệ thống.
-- Collocations: status update | install an update

# GRAMMAR
- Bị động với động từ khuyết thiếu (must be updated)
-- Explanation: Cấu trúc "must be updated" nhấn mạnh đối tượng hoặc kết quả chịu tác động hơn là người thực hiện, rất chuẩn mực trong thông báo vận hành.
-- Example: To enhance our network security, all passwords must be updated by the end of this week.
-- SentenceId: s_listen_toeic_q3_006_2
- Động từ khuyết thiếu chỉ nghĩa vụ / lời khuyên (must)
-- Explanation: Cụm "must contain" dùng "must" để nêu khuyến nghị hợp lý, nhắc nhở quy định bắt buộc hoặc bày tỏ nhu cầu cần thiết.
-- Example: Your new password must contain at least eight characters, including numbers and symbols.
-- SentenceId: s_listen_toeic_q3_006_3

# TRANSCRIPT
[00:00.00] Here is a mandatory security message from the IT department regarding company login credentials.
:: Việt: Đây là thông báo bảo mật bắt buộc từ bộ phận CNTT liên quan đến thông tin đăng nhập công ty.
:: IPA: /hiːr ɪz ə ˈmændəˌtɔːri sɪˈkjʊrəti ˈmesədʒ frʌm ðə ɪt dɪˈpɑːtmənt rɪˈɡɑːdɪŋ ˈkʌmpəˌniː ˈlɔːɡɪn krəˈdenʃəlz./

[00:06.20] To enhance our network security, all passwords must be updated by the end of this week.
:: Việt: Để tăng cường bảo mật mạng, tất cả mật khẩu phải được cập nhật trước cuối tuần này.
:: IPA: /tuː enˈhæns ˈaʊə ˈneˌtwɜːk sɪˈkjʊrəti, ɔːl ˈpæˌswɜːdz mʌst biː əpˈdeɪtɪd baɪ ði end ʌv ðɪs wiːk./

[00:13.20] Your new password must contain at least eight characters, including numbers and symbols.
:: Việt: Mật khẩu mới của bạn phải chứa ít nhất tám ký tự, bao gồm chữ số và ký tự đặc biệt.
:: IPA: /jɔː nuː ˈpæˌswɜːd mʌst kənˈteɪn æt liːst eɪt ˈkærəktəz, ˌɪnˈkluːdɪŋ ˈnʌmbəz ənd ˈsɪmbəlz./

[00:19.00] Failure to update your account in time will result in a temporary lockout on Monday.
:: Việt: Việc không cập nhật tài khoản đúng hạn sẽ dẫn đến việc bị khóa tài khoản tạm thời vào Thứ Hai.
:: IPA: /ˈfeɪljə tuː əpˈdeɪt jɔː əˈkaʊnt ɪn taɪm wɪl rɪˈzʌlt ɪn ə ˈtempərˌeri ˈlɒˌkaʊt ɒn ˈmʌndi./

# QUIZ
Q1: What is the main purpose of updating passwords?
* [x] To enhance network security
* [ ] To clear database storage
* [ ] To test a new software application
* [ ] To change employee username formats
-- Explanation: The IT Manager states that the update is required "to enhance our network security."

Q2: What will happen if employees do not update their passwords in time?
* [ ] They will be fined
* [x] They will face a temporary lockout on Monday
* [ ] Their employee account will be permanently deleted next Monday
* [ ] They must contact HR immediately
-- Explanation: The speaker warns that failure to update in time "will result in a temporary lockout on Monday."

Q3: What must employees include when creating a new password?
* [ ] Their department code and corporate badge ID
* [ ] A minimum of twelve uppercase letters only
* [x] At least eight characters, including numbers and symbols
* [ ] A verification code generated automatically by their supervisor
-- Explanation: The IT notice states: "Your new password must contain at least eight characters, including numbers and symbols."`;

export const LESSON_Q3_007_MD = `---
id: listen_toeic_q3_007
title: "Supply Chain Delay & Inventory Update"
audio_url: "tts://en-GB"
level: "Intermediate"
duration: "00:50"
category: "TOEIC Part 3"
accent: "en-GB"
tags: ["Logistics", "Supply Chain", "Business"]
---

# VOCABULARY
- shipment /ˈʃɪp.mənt/ (noun): lô hàng, sự giao hàng. E.g., The incoming shipment of raw materials has been delayed.
-- Detail: Lô hàng đóng kiện cụ thể đang được vận chuyển theo một mã vận đơn duy nhất từ kho đi đến nơi nhận.
-- Collocations: track your shipment | delay a shipment
- inventory /ˈɪn.vən.tɔːr.i/ (noun): hàng tồn kho, sự kiểm kê. E.g., We must check our current inventory levels.
-- Detail: Toàn bộ hàng hóa thành phẩm và nguyên vật liệu đang lưu trữ sẵn trong kho để phục vụ bán ra.
-- Collocations: track inventory | low inventory
- delivery /dɪˈlɪv.ɚ.i/ (noun): việc giao hàng. E.g., Signature confirmation is required upon package delivery.
-- Detail: Quá trình vận chuyển và bàn giao hàng hóa tận tay người mua hoặc tới kho đích.
-- Collocations: express delivery | scheduled delivery
- production /prəˈdʌk.ʃən/ (noun): sự sản xuất, dây chuyền sản xuất. E.g., Automated sensors doubled factory production efficiency.
-- Detail: Hoạt động sản xuất hàng loạt trong nhà máy hoặc môi trường hệ thống phần mềm chạy phục vụ người dùng thật.
-- Collocations: production environment | mass production

# GRAMMAR
- Bị động với động từ khuyết thiếu (will be delayed)
-- Explanation: Cấu trúc "will be delayed" nhấn mạnh đối tượng hoặc kết quả chịu tác động hơn là người thực hiện, rất chuẩn mực trong thông báo vận hành.
-- Example: Due to unexpected severe weather at the port, the delivery will be delayed by three days.
-- SentenceId: s_listen_toeic_q3_007_3
- Động từ khuyết thiếu chỉ nghĩa vụ / lời khuyên (Should)
-- Explanation: Cụm "Should account" dùng "Should" để nêu khuyến nghị hợp lý, nhắc nhở quy định bắt buộc hoặc bày tỏ nhu cầu cần thiết.
-- Example: That buys us some breathing room. Should account managers reach out to any customers yet?
-- SentenceId: s_listen_toeic_q3_007_6

# TRANSCRIPT
[00:00.00] [[Ben]] Priya, have you heard the latest status on our incoming raw material shipment?
:: Việt: Priya, chị đã nghe cập nhật mới nhất về lô nguyên liệu đầu vào đang về chưa?
:: IPA: /ˈpriːə, hæv juː hɜːd ðə ˈleɪtəst ˈstætəs ɒn ˈaʊə ˈɪnˌkʌmɪŋ rɔː məˈtɪriəl ˈʃɪpmənt?/

[00:06.00] [[Priya]] I saw an alert from freight control, how serious is the holdup, Ben?
:: Việt: Chị thấy cảnh báo từ điều vận rồi, mức độ chậm trễ nghiêm trọng đến đâu vậy Ben?
:: IPA: /aɪ sɔː æn əˈlɜːt frʌm freɪt kənˈtrəʊl, haʊ ˈsɪriəs ɪz ðə ˈhəʊlˌdʌp, ben?/

[00:11.50] [[Ben]] Due to unexpected severe weather at the port, the delivery will be delayed by three days.
:: Việt: Do thời tiết xấu đột xuất tại cảng, việc giao hàng sẽ bị chậm trễ ba ngày.
:: IPA: /duː tuː ˌʌnɪkˈspektɪd səˈvɪə ˈweðə æt ðə pɔːt, ðə dɪˈlɪvəri wɪl biː dɪˈleɪd baɪ θriː deɪz./

[00:18.70] [[Priya]] Three days could stall assembly Line Two. How are we keeping factory shifts running smoothly?
:: Việt: Trễ ba ngày có thể làm chững Dây chuyền Hai. Mình xoay xở ca sản xuất thế nào đây?
:: IPA: /θriː deɪz kʊd stɔːl əˈsembli laɪn tuː. haʊ ɑː wiː ˈkiːpɪŋ ˈfæktəri ʃɪfts ˈrʌnɪŋ ˈsmuːðli?/

[00:25.50] [[Ben]] We are currently adjusting our production schedule to prioritize existing inventory.
:: Việt: Chúng ta hiện đang điều chỉnh lịch trình sản xuất để ưu tiên lượng hàng tồn kho hiện có.
:: IPA: /wiː ɑː ˈkɜːrəntli əˈdʒʌstɪŋ ˈaʊə prəˈdʌkʃən ˈskedʒʊl tuː praɪˈɔːrəˌtaɪz ɪɡˈzɪstɪŋ ˌɪnvənˈtɔːri./

[00:30.60] [[Priya]] That buys us some breathing room. Should account managers reach out to any customers yet?
:: Việt: Thế thì đỡ căng hơn chút. Đội phụ trách khách hàng đã cần báo cho đối tác chưa?
:: IPA: /ðæt baɪz ʌs sʌm breθɪŋ ruːm. ʃʊd əˈkaʊnt ˈmænədʒəz riːtʃ aʊt tuː ˈeni ˈkʌstəməz jet?/

[00:37.40] [[Ben]] Please notify your respective client representatives if any order fulfillments are affected.
:: Việt: Vui lòng thông báo cho đại diện khách hàng tương ứng nếu việc hoàn thành đơn hàng bị ảnh hưởng.
:: IPA: /pliːz ˈnəʊtəˌfaɪ jɔː rɪˈspektɪv ˈklaɪənt ˌreprəˈzentətɪvz ɪf ˈeni ˈɔːdə fʊlˈfɪlmənts ɑː əˈfektɪd./

[00:42.90] [[Priya]] Right away. I will check priority client orders this afternoon and send updated timelines.
:: Việt: Ngay lập tức. Chiều nay chị sẽ rà các đơn hàng ưu tiên và gửi lại mốc giao mới.
:: IPA: /raɪt əˈweɪ. aɪ wɪl tʃek praɪˈɔːrəti ˈklaɪənt ˈɔːdəz ðɪs ˌæftəˈnuːn ənd send əpˈdeɪtɪd ˈtaɪmˌlaɪnz./

# QUIZ
Q1: What is causing the delivery delay?
* [ ] Mechanical failure of trucks
* [ ] Recurring labor strikes across the central port warehouse
* [ ] Customs clearance issues
* [x] Severe weather conditions at the port
-- Explanation: The supervisor states that the delay is "due to unexpected severe weather at the port."

Q2: How long will the delivery be delayed?
* [x] Three days
* [ ] One day
* [ ] Two days
* [ ] One week
-- Explanation: The transcript explicitly mentions that "the delivery will be delayed by three days."

Q3: What are staff advised to do regarding affected customer orders?
* [ ] Cancel all overseas supplier contracts for the upcoming quarter
* [x] Notify client representatives if any fulfillments are affected
* [ ] Offer a fifty percent discount on pending customer orders
* [ ] Arrange emergency air freight shipping directly from the factory
-- Explanation: The speaker instructs: "Please notify your respective client representatives if any order fulfillments are affected."`;

export const LESSON_Q3_008_MD = `---
id: listen_toeic_q3_008
title: "Quarterly Sales Meeting & Regional Performance"
audio_url: "tts://en-AU"
level: "Intermediate"
duration: "00:50"
category: "TOEIC Part 3"
accent: "en-AU"
tags: ["Sales", "Business", "Performance"]
---

# VOCABULARY
- expansion /ɪkˈspæn.ʃən/ (noun): sự mở rộng. E.g., The retail expansion plan will begin next quarter.
-- Detail: Kế hoạch mở rộng quy mô sản xuất, mở thêm chi nhánh cửa hàng hoặc vươn ra thị trường mới.
-- Collocations: market expansion | warehouse expansion
- revenue /ˈrev.ə.nuː/ (noun): doanh thu. E.g., Total company revenue saw a steady growth this quarter.
-- Detail: Tổng doanh thu bán hàng và dịch vụ doanh nghiệp thu về trong một kỳ trước khi trừ chi phí.
-- Collocations: quarterly revenue | boost revenue
- quarterly /ˈkwɔːr.t̬ɚ.li/ (adj): hàng quý. E.g., The board reviewed our quarterly earnings statement yesterday.
-- Detail: Diễn ra định kỳ mỗi ba tháng một lần khớp với chu kỳ báo cáo tài chính ba tháng của công ty.
-- Collocations: quarterly report | quarterly earnings
- encouraging /ɪnˈkɜːr.ɪ.dʒɪŋ/ (adj): đáng khích lệ, tích cực. E.g., Early sales figures look encouraging for the third quarter.
-- Detail: Những tín hiệu, số liệu hoặc lời động viên tích cực củng cố thêm niềm tin vào bước tiến tới.
-- Collocations: encouraging results | encouraging feedback

# GRAMMAR
- Cấu trúc đề xuất / cho phép (Let me)
-- Explanation: Cụm "Let me" thường đi cùng động từ nguyên mẫu (V0 hoặc to-V) để kêu gọi phối hợp hành động hoặc nêu lợi ích hỗ trợ.
-- Example: Let me see, Marcus, did total bookings grow faster than last quarter?
-- SentenceId: s_listen_toeic_q3_008_2
- Cấu trúc plan to + V0 (plan to roll)
-- Explanation: Động từ chỉ mong muốn/sở thích trong "plan to roll" kết hợp trực tiếp với động từ nguyên mẫu có "to" để nêu dự định hoặc thói quen yêu thích.
-- Example: Next month, we plan to roll out similar marketing strategies in the Southern region.
-- SentenceId: s_listen_toeic_q3_008_7

# TRANSCRIPT
[00:00.00] [[Marcus]] Nina, I have some encouraging news, take a look at the Q3 numbers before our quarterly sales review.
:: Việt: Nina, có tin rất khích lệ đây, xem thử bảng số liệu Quý 3 trước khi họp đánh giá doanh số nhé.
:: IPA: /ˈniːnə, aɪ hæv sʌm enˈkɜːrɪdʒɪŋ nuːz, teɪk ə lʊk æt ðə ˌkjuː ˈθriː ˈnʌmbəz bɪˈfɔː ˈaʊə ˈkwɔːtəli seɪlz ˌriːˈvjuː./

[00:07.60] [[Nina]] Let me see, Marcus, did total bookings grow faster than last quarter?
:: Việt: Đưa em xem nào Marcus, tổng đơn đặt hàng kỳ này có tăng nhanh hơn quý trước không?
:: IPA: /let miː siː, ˈmɒkəs, dɪd ˈtəʊtəl ˈbʊkɪŋz ɡrəʊ ˈfæstə ðæn læst ˈkwɔːtə?/

[00:12.70] [[Marcus]] Overall revenue has increased by twelve percent compared to the previous quarter.
:: Việt: Tổng doanh thu đã tăng 12% so với quý trước.
:: IPA: /ˈəʊvərˌɔːl ˈrevəˌnuː hæz ˌɪnˈkriːst baɪ twelv pəˈsent kəmˈpeəd tuː ðə ˈpriːviəs ˈkwɔːtə./

[00:18.20] [[Nina]] Twelve percent growth is fantastic! Which regional branch carried most of that increase?
:: Việt: Tăng trưởng 12% quá tuyệt vời! Chi nhánh khu vực nào đóng góp phần tăng chính vậy anh?
:: IPA: /twelv pəˈsent ɡrəʊθ ɪz fænˈtæstɪk! wɪtʃ ˈriːdʒənəl bræntʃ ˈkærid məʊst ʌv ðæt ˌɪnˈkriːs?/

[00:24.20] [[Marcus]] The Northern region was our top performer, mostly driven by the new product line expansion.
:: Việt: Khu vực phía Bắc là nơi đạt kết quả tốt nhất, phần lớn nhờ vào việc mở rộng dòng sản phẩm mới.
:: IPA: /ðə ˈnɔːðən ˈriːdʒən wɒz ˈaʊə tɒp pəˈfɔːmə, ˈməʊstli ˈdrɪvən baɪ ðə nuː ˈprɒdəkt laɪn ɪkˈspænʃən./

[00:31.00] [[Nina]] The Northern office really stepped up. Are we copying their playbook anywhere else?
:: Việt: Văn phòng miền Bắc bứt phá thật. Mình có áp dụng cách làm đó sang vùng khác không?
:: IPA: /ðə ˈnɔːðən ˈɔːfɪs ˈrɪli stept ʌp. ɑː wiː ˈkɒpiɪŋ ðeə ˈpleɪˌbʊk ˈeniˌweə els?/

[00:37.00] [[Marcus]] Next month, we plan to roll out similar marketing strategies in the Southern region.
:: Việt: Tháng tới, chúng ta dự định sẽ triển khai các chiến lược marketing tương tự tại khu vực phía Nam.
:: IPA: /nekst mʌnθ, wiː plæn tuː rəʊl aʊt ˈsɪmələ ˈmɑːkətɪŋ ˈstrætədʒiz ɪn ðə ˈsʌðən ˈriːdʒən./

[00:43.40] [[Nina]] Brilliant. Let's share the Northern case study slides with the Southern team tomorrow.
:: Việt: Quá hay. Ngày mai mình gửi bộ slide kinh nghiệm miền Bắc cho đội miền Nam luôn nhé.
:: IPA: /ˈbrɪljənt. lets ʃeə ðə ˈnɔːðən keɪs ˈstʌdi slaɪdz wɪð ðə ˈsʌðən tiːm təˈmɒˌrəʊ./

# QUIZ
Q1: By what percentage did total revenue increase compared to last quarter?
* [ ] 8%
* [ ] 10%
* [x] 12%
* [ ] 15%
-- Explanation: The Sales Director states that total revenue has increased by twelve percent compared to the previous quarter.

Q2: Which region was the top performer?
* [ ] The Southern region
* [ ] The Eastern region
* [ ] The Overseas market
* [x] The Northern region
-- Explanation: The transcript explicitly mentions that "The Northern region was our top performer."

Q3: What do the teams plan to do in the Southern region next month?
* [x] Roll out similar marketing strategies used in the North
* [ ] Close three underperforming regional retail outlets
* [ ] Transfer senior regional executive directors permanently to headquarters
* [ ] Discontinue the recently expanded product line
-- Explanation: Marcus explains: "Next month, we plan to roll out similar marketing strategies in the Southern region."`;

export const LESSON_Q3_009_MD = `---
id: listen_toeic_q3_009
title: "Facility Maintenance & Office Air Conditioning"
audio_url: "tts://en-AU"
level: "Intermediate"
duration: "00:25"
category: "TOEIC Part 4"
accent: "en-AU"
tags: ["Maintenance", "Facility", "Notice"]
---

# VOCABULARY
- maintenance /ˈmeɪn.tən.əns/ (noun): sự bảo trì, bảo dưỡng. E.g., Routine maintenance is required for all HVAC systems.
-- Detail: Công tác kiểm tra, bảo dưỡng định kỳ máy móc, tòa nhà hoặc hạ tầng phần mềm để giữ hoạt động ổn định.
-- Collocations: preventive maintenance | scheduled maintenance
- scheduled /ˈskedʒ.uːld/ (adj): được lên lịch trình. E.g., Maintenance work is scheduled for this Saturday.
-- Detail: Đã được lên lịch cố định trước trong hệ thống và thông báo tới các bên liên quan.
-- Collocations: scheduled departure | scheduled check-up
- overtime /ˈoʊ.vɚ.taɪm/ (adv): làm thêm giờ. E.g., Employees working overtime can use quiet rooms on the third floor.
-- Detail: Thời gian làm việc tăng ca ngoài khung giờ hành chính tiêu chuẩn để kịp tiến độ hoặc xử lý sự cố.
-- Collocations: work overtime | overtime pay
- designated /ˈdez.ɪɡ.neɪ.t̬ɪd/ (adj): được chỉ định riêng. E.g., Staff should use the designated quiet spaces during upgrades.
-- Detail: Khu vực, làn đường hoặc người được phân công chính thức giữ một vai trò cụ thể.
-- Collocations: designated area | designated pickup zone

# GRAMMAR
- Bị động với động từ khuyết thiếu (will be serviced)
-- Explanation: Cấu trúc "will be serviced" nhấn mạnh đối tượng hoặc kết quả chịu tác động hơn là người thực hiện, rất chuẩn mực trong thông báo vận hành.
-- Example: The central air conditioning unit on the fourth floor will be serviced from 9 AM to 2 PM.
-- SentenceId: s_listen_toeic_q3_009_2
- Cụm giới từ / Phân từ rút gọn dẫn ngữ cảnh
-- Explanation: Cụm "During this window," cung cấp bối cảnh thời gian hoặc xác định nhanh nhóm chủ thể thực hiện hành động giúp câu súc tích.
-- Example: During this window, temperatures in the office may rise higher than usual.
-- SentenceId: s_listen_toeic_q3_009_3

# TRANSCRIPT
[00:00.00] Facilities management has scheduled essential building maintenance for this coming Saturday.
:: Việt: Bộ phận quản lý tòa nhà đã lên lịch bảo trì kỹ thuật cần thiết vào Thứ Bảy tới.
:: IPA: /fəˈsɪlətiz ˈmænədʒmənt hæz ˈskedʒʊld ɪˈsenʃəl ˈbɪldɪŋ ˈmeɪntənəns fɔː ðɪs ˈkʌmɪŋ ˈsætədi./

[00:05.00] The central air conditioning unit on the fourth floor will be serviced from 9 AM to 2 PM.
:: Việt: Hệ thống điều hòa trung tâm tại tầng 4 sẽ được bảo dưỡng từ 9 giờ sáng đến 2 giờ chiều.
:: IPA: /ðə ˈsentrəl eə kənˈdɪʃənɪŋ ˈjuːnət ɒn ðə fɔːθ flɔː wɪl biː ˈsɜːvɪst frʌm naɪn ˌeɪ ˈem tuː tuː ˌpiː ˈem./

[00:12.80] During this window, temperatures in the office may rise higher than usual.
:: Việt: Trong khoảng thời gian này, nhiệt độ trong văn phòng có thể tăng cao hơn bình thường.
:: IPA: /ˈdʊrɪŋ ðɪs ˈwɪndəʊ, ˈtemprətʃəz ɪn ði ˈɔːfɪs meɪ raɪz ˈhaɪə ðæn ˈjuːʒəwəl./

[00:18.20] We encourage employees working overtime to use the designated quiet spaces on the third floor.
:: Việt: Chúng tôi khuyến khích những nhân viên làm tăng ca sử dụng các không gian yên tĩnh đã chỉ định tại tầng ba.
:: IPA: /wiː enˈkɜːrɪdʒ emˈplɔɪiz ˈwɜːkɪŋ ˈəʊvəˌtaɪm tuː juːz ðə ˈdezɪɡˌneɪtɪd ˈkwaɪət ˈspeɪsəz ɒn ðə θɜːd flɔː./

# QUIZ
Q1: When will the maintenance work take place?
* [ ] Friday late evening
* [x] Saturday from 9 AM to 2 PM
* [ ] Sunday afternoon hours
* [ ] Next Monday morning shift
-- Explanation: The speaker mentions that the unit will be serviced "this Saturday... from 9 AM to 2 PM."

Q2: What are overtime workers advised to do during the maintenance?
* [ ] Work from home entirely
* [ ] Turn off their computers
* [x] Use designated spaces on the third floor
* [ ] Complete all urgent assigned project tasks strictly before 9 AM
-- Explanation: The transcript explicitly states that employees working overtime are encouraged to "use the designated quiet spaces on the third floor."

Q3: How will the office environment be affected during Saturday's maintenance?
* [ ] Elevator service will be suspended on all floors
* [ ] Building security gates will remain locked until noon
* [ ] Backup generators will test loudly every hour
* [x] Temperatures in the office may rise higher than usual
-- Explanation: The announcement notes: "During this window, temperatures in the office may rise higher than usual."`;

export const LESSON_Q3_010_MD = `---
id: listen_toeic_q3_010
title: "New Employee Onboarding & Orientation Schedule"
audio_url: "tts://en-GB"
level: "Intermediate"
duration: "00:53"
category: "TOEIC Part 3"
accent: "en-GB"
tags: ["HR", "Onboarding", "Training"]
---

# VOCABULARY
- orientation /ˌɔː.ri.enˈteɪ.ʃən/ (noun): sự định hướng, buổi hội nhập. E.g., The orientation session begins at 9:00 AM in the main hall.
-- Detail: Chương trình giới thiệu văn hóa, nội quy và hướng dẫn sử dụng hệ thống cho nhân viên hoặc sinh viên mới.
-- Collocations: new-hire orientation | orientation session
- compliance /kəmˈplaɪ.əns/ (noun): sự tuân thủ (quy định, chính sách). E.g., New hires must complete the compliance training modules.
-- Detail: Mức độ tuân thủ nghiêm túc các quy định pháp luật, tiêu chuẩn bảo mật và nội quy an toàn lao động.
-- Collocations: strict compliance | compliance officer
- mentor /ˈmen.tɔːr/ (noun): người hướng dẫn, người cố vấn. E.g., Each new employee will be assigned a senior mentor.
-- Detail: Người đi trước giàu kinh nghiệm trực tiếp định hướng chuyên môn và chia sẻ bài học nghề nghiệp.
-- Collocations: career mentor | mentor a junior
- official /əˈfɪʃ.əl/ (adj): chính thức. E.g., Wait for official confirmation before booking flights.
-- Detail: Thông báo, văn bản hoặc kênh phát ngôn được cơ quan có thẩm quyền phê duyệt chính thức.
-- Collocations: official statement | official launch

# GRAMMAR
- Bị động với động từ khuyết thiếu (will be paired)
-- Explanation: Cấu trúc "will be paired" nhấn mạnh đối tượng hoặc kết quả chịu tác động hơn là người thực hiện, rất chuẩn mực trong thông báo vận hành.
-- Example: This afternoon, each of you will be paired with a senior mentor from your department.
-- SentenceId: s_listen_toeic_q3_010_5
- Cụm giới từ / Phân từ rút gọn dẫn ngữ cảnh
-- Explanation: Cụm "Before we begin," cung cấp bối cảnh thời gian hoặc xác định nhanh nhóm chủ thể thực hiện hành động giúp câu súc tích.
-- Example: Before we begin, please make sure you have filled out all the required HR compliance forms.
-- SentenceId: s_listen_toeic_q3_010_3

# TRANSCRIPT
[00:00.00] [[Hannah]] Welcome aboard, Kevin! Ready to kick off your official orientation session with our onboarding group?
:: Việt: Chào mừng gia nhập công ty, Kevin! Bạn đã sẵn sàng cho buổi định hướng chính thức cùng nhóm nhân sự mới chưa?
:: IPA: /ˈwelkəm əˈbɔːd, ˈkevən! ˈredi tuː kɪk ɔːf jɔː əˈfɪʃəl ˌɔːrienˈteɪʃən ˈseʃən wɪð ˈaʊə ˈɒnˌbɔːdɪŋ ɡruːp?/

[00:06.80] [[Kevin]] Thanks, Hannah! I'm excited to start, is there any paperwork left before our tour?
:: Việt: Cảm ơn Hannah! Mình hào hứng lắm, còn giấy tờ nào cần nộp trước khi tham quan không?
:: IPA: /θæŋks, ˈhænə! aɪm ɪkˈsaɪtəd tuː stɑːt, ɪz ðeə ˈeni ˈpeɪpəˌwɜːk left bɪˈfɔː ˈaʊə tʊə?/

[00:12.80] [[Hannah]] Before we begin, please make sure you have filled out all the required HR compliance forms.
:: Việt: Trước khi bắt đầu, vui lòng đảm bảo bạn đã điền đầy đủ tất cả các biểu mẫu tuân thủ nhân sự theo yêu cầu.
:: IPA: /bɪˈfɔː wiː bɪˈɡɪn, pliːz meɪk ʃʊə juː hæv fɪld aʊt ɔːl ðə riˈkwaɪəd ˌeɪtʃ ˈɑː kəmˈplaɪəns fɔːmz./

[00:20.00] [[Kevin]] I submitted my signed tax and ID packets yesterday. What is on our schedule after lunch?
:: Việt: Hôm qua mình đã nộp đủ bộ hồ sơ thuế và căn cước ký tay rồi. Chiều nay lịch trình có gì vậy?
:: IPA: /aɪ səbˈmɪtɪd maɪ saɪnd tæks ənd ɪd ˈpækəts ˈjestəˌdeɪ. wʌt ɪz ɒn ˈaʊə ˈskedʒʊl ˈæftə lʌntʃ?/

[00:27.20] [[Hannah]] This afternoon, each of you will be paired with a senior mentor from your department.
:: Việt: Chiều nay, mỗi người trong số các bạn sẽ được ghép cặp với một người hướng dẫn cấp cao từ phòng ban của mình.
:: IPA: /ðɪs ˌæftəˈnuːn, iːtʃ ʌv juː wɪl biː peəd wɪð ə ˈsiːnjə ˈmenˌtɔː frʌm jɔː dɪˈpɑːtmənt./

[00:34.00] [[Kevin]] Having a dedicated mentor sounds super helpful. What will we cover first?
:: Việt: Có người hướng dẫn riêng nghe hữu ích quá. Buổi đầu tụi mình sẽ làm những việc gì?
:: IPA: /ˈhævɪŋ ə ˈdedəkeɪtəd ˈmenˌtɔː saʊndz ˈsuːpə ˈhelpfəl. wʌt wɪl wiː ˈkʌvə fɜːst?/

[00:39.50] [[Hannah]] They will assist you with setting up your workstation and accessing the internal software systems.
:: Việt: Họ sẽ hỗ trợ bạn thiết lập vị trí làm việc và truy cập vào các hệ thống phần mềm nội bộ.
:: IPA: /ðeɪ wɪl əˈsɪst juː wɪð ˈsetɪŋ ʌp jɔː ˈwɜːkˌsteɪʃən ənd ˈækˌsesɪŋ ði ˌɪnˈtɜːnəl ˈsɔːfˌtweə ˈsɪstəmz./

[00:46.30] [[Kevin]] Wonderful, I already brought my notebook so we can log into the training portal smoothly.
:: Việt: Tuyệt quá—mình mang sẵn sổ tay để lát đăng nhập cổng đào tạo cho trơn tru rồi.
:: IPA: /ˈwʌndəfəl, aɪ ɔːlˈredi brɔːt maɪ ˈnəʊtˌbʊk səʊ wiː kæn lɔːɡ ˈɪntu ðə ˈtreɪnɪŋ ˈpɔːtəl ˈsmuːðli./

# QUIZ
Q1: What must new employees do before the orientation session begins?
* [x] Fill out all required HR compliance forms
* [ ] Pick up their company laptops
* [ ] Meet with the department director
* [ ] Submit their newly captured corporate security badge photos
-- Explanation: Hannah asks everyone to ensure they have "filled out all the required HR compliance forms" before beginning.

Q2: Who will help new employees set up their workstations this afternoon?
* [ ] The IT helpdesk staff
* [x] A senior mentor from their department
* [ ] The HR Manager
* [ ] External enterprise software implementation consultants
-- Explanation: The transcript mentions that "each of you will be paired with a senior mentor from your department" who will assist with setting up workstations.

Q3: What will senior mentors assist new employees with this afternoon?
* [ ] Touring regional branch offices and warehouse facilities
* [ ] Preparing detailed quarterly budget forecasts alongside regional team leads
* [x] Setting up workstations and accessing internal software systems
* [ ] Conducting initial client onboarding phone interviews
-- Explanation: Hannah notes: "They will assist you with setting up your workstation and accessing the internal software systems."`;

export const LESSON_Q3_011_MD = `---
id: listen_toeic_q3_011
title: "Quarterly Financial Results & Revenue Growth"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:24"
category: "TOEIC Part 4"
accent: "en-US"
tags: ["Finance", "Business", "Earnings"]
---

# VOCABULARY
- shareholder /ˈʃerˌhoʊl.dər/ (noun): cổ đông. E.g., The financial report will be presented to all shareholders.
-- Detail: Một cá nhân hoặc tổ chức nắm giữ cổ phần sở hữu hợp pháp trong công ty cổ phần.
-- Collocations: major shareholder | shareholder vote
- shareholders /ˈʃerˌhoʊl.dɚz/ (noun): các cổ đông. E.g., The CEO briefed shareholders on annual dividend growth.
-- Detail: Tập thể các cổ đông góp vốn cùng hưởng cổ tức và theo dõi báo cáo kết quả kinh doanh.
-- Collocations: brief shareholders | return to shareholders
- present /prɪˈzent/ (verb): trình bày, thuyết trình. E.g., Directors will present quarterly revenue targets at nine o clock.
-- Detail: Trình bày báo cáo chuyên môn trước hội đồng; dạng tính từ chỉ sự có mặt ở thời điểm hiện tại.
-- Collocations: present the findings | at present
- revenue /ˈrev.ə.nuː/ (noun): doanh thu. E.g., Total company revenue saw a steady growth this quarter.
-- Detail: Tổng doanh thu bán hàng và dịch vụ doanh nghiệp thu về trong một kỳ trước khi trừ chi phí.
-- Collocations: quarterly revenue | boost revenue

# GRAMMAR
- Danh động từ V-ing sau giới từ (for joining)
-- Explanation: Sau giới từ trong cụm "for joining", động từ chuyển sang dạng V-ing để đóng vai trò như một danh từ chỉ hành động.
-- Example: Thank you for joining our live webcast covering third-quarter financial results for shareholders.
-- SentenceId: s_listen_toeic_q3_011_1
- Thì Tương lai đơn công bố kế hoạch (will be)
-- Explanation: Dùng "will be" để đưa ra cam kết hỗ trợ ngay lúc giao tiếp, công bố mốc vận hành tiếp theo hoặc nêu dự báo chắc chắn.
-- Example: Detailed financial breakdowns will be available on our investor relations website this afternoon.
-- SentenceId: s_listen_toeic_q3_011_4

# TRANSCRIPT
[00:00.00] Thank you for joining our live webcast covering third-quarter financial results for shareholders.
:: Việt: Cảm ơn quý cổ đông đã theo dõi buổi phát sóng trực tiếp kết quả tài chính Quý 3.
:: IPA: /θæŋk juː fɔːr ˈdʒɔɪnɪŋ ˈaʊər laɪv ˈwebˌkæst ˈkʌvərɪŋ θɜːrd ˈkwɔːrtər fəˈnænʃəl rɪˈzʌlts fɔːr ˈʃerˌhoʊldərz./

[00:05.80] Total net revenue reached forty million dollars, representing a fourteen percent increase year-over-year.
:: Việt: Tổng doanh thu thuần đạt 40 triệu đô la, đại diện cho mức tăng 14% so với cùng kỳ năm ngoái.
:: IPA: /ˈtoʊtəl net ˈrevəˌnuː riːtʃt ˈfɔːrti ˈmɪljən ˈdɑːlərz, ˌreprɪˈzentɪŋ ə ˈfɔːrˈtiːn pərˈsent ˌɪnˈkriːs jɪr ˈoʊvər jɪr./

[00:11.60] This growth was primarily driven by strong demand for our cloud subscription services.
:: Việt: Sự tăng trưởng này chủ yếu được thúc đẩy bởi nhu cầu mạnh mẽ đối với các dịch vụ đăng ký điện toán đám mây.
:: IPA: /ðɪs ɡroʊθ wɑːz praɪˈmerəli ˈdrɪvən baɪ strɔːŋ dɪˈmænd fɔːr ˈaʊər klaʊd səbˈskrɪpʃən ˈsɜːrvəsəz./

[00:17.40] Detailed financial breakdowns will be available on our investor relations website this afternoon.
:: Việt: Báo cáo tài chính chi tiết sẽ có trên trang web quan hệ cổ đông của chúng tôi vào chiều nay.
:: IPA: /dɪˈteɪld fəˈnænʃəl ˈbreɪkˌdaʊnz wɪl biː əˈveɪləbəl ɑːn ˈaʊər ˌɪnˈvestər riˈleɪʃənz ˈwebˌsaɪt ðɪs ˌæftərˈnuːn./

# QUIZ
Q1: What was the company's net revenue for the third quarter?
* [ ] $14 million
* [ ] $30 million
* [ ] $50 million
* [x] $40 million
-- Explanation: The speaker clearly states that "Total net revenue reached forty million dollars."

Q2: What was the main driver of the revenue growth?
* [x] Cloud subscription services
* [ ] Retail store expansions
* [ ] Hardware product sales
* [ ] Reduced operational expenses
-- Explanation: The transcript explicitly mentions that "This growth was primary driven by strong demand for our cloud subscription services."

Q3: Where can shareholders review detailed financial breakdowns later today?
* [ ] In the printed quarterly newsletter mailed next week
* [x] On the company's investor relations website this afternoon
* [ ] Inside the main boardroom during tomorrow's scheduled annual assembly
* [ ] Through a dedicated toll-free telephone hotline
-- Explanation: The speaker announces: "Detailed financial breakdowns will be available on our investor relations website this afternoon."`;

export const LESSON_Q3_012_MD = `---
id: listen_toeic_q3_012
title: "Software System Maintenance & Network Downtime"
audio_url: "tts://en-AU"
level: "Intermediate"
duration: "00:24"
category: "TOEIC Part 4"
accent: "en-AU"
tags: ["IT", "Maintenance", "Announcement"]
---

# VOCABULARY
- downtime /ˈdaʊn.taɪm/ (noun): thời gian ngừng hoạt động (hệ thống/máy móc). E.g., The planned downtime will last for approximately two hours.
-- Detail: Khoảng thời gian máy chủ, website hoặc dây chuyền sản xuất tạm ngưng phục vụ để bảo trì hoặc do lỗi.
-- Collocations: minimize downtime | scheduled downtime
- server /ˈsɜːr.vər/ (noun): máy chủ. E.g., The main application server will be restarted tonight.
-- Detail: Máy chủ chuyên dụng lưu trữ dữ liệu và xử lý yêu cầu mạng; cũng chỉ nhân viên phục vụ bàn nhà hàng.
-- Collocations: main server | cloud server
- maintenance /ˈmeɪn.tən.əns/ (noun): sự bảo trì, bảo dưỡng. E.g., Routine maintenance is required for all HVAC systems.
-- Detail: Công tác kiểm tra, bảo dưỡng định kỳ máy móc, tòa nhà hoặc hạ tầng phần mềm để giữ hoạt động ổn định.
-- Collocations: preventive maintenance | scheduled maintenance
- scheduled /ˈskedʒ.uːld/ (adj): được lên lịch trình. E.g., System maintenance is scheduled between midnight and two o clock.
-- Detail: Đã được lên lịch cố định trước trong hệ thống và thông báo tới các bên liên quan.
-- Collocations: scheduled departure | scheduled check-up

# GRAMMAR
- Danh động từ V-ing sau giới từ (before leaving)
-- Explanation: Sau giới từ trong cụm "before leaving", động từ chuyển sang dạng V-ing để đóng vai trò như một danh từ chỉ hành động.
-- Example: We strongly encourage everyone to save their active work and log off before leaving today.
-- SentenceId: s_listen_toeic_q3_012_4
- Thì Tương lai đơn công bố kế hoạch (will be)
-- Explanation: Dùng "will be" để đưa ra cam kết hỗ trợ ngay lúc giao tiếp, công bố mốc vận hành tiếp theo hoặc nêu dự báo chắc chắn.
-- Example: All internal databases and email services will be unavailable until six AM tomorrow morning.
-- SentenceId: s_listen_toeic_q3_012_3

# TRANSCRIPT
[00:00.00] Engineering teams have scheduled routine network maintenance across company servers tonight.
:: Việt: Đội ngũ kỹ sư đã lên lịch bảo trì mạng định kỳ trên hệ thống máy chủ công ty vào tối nay.
:: IPA: /ˈendʒəˈnɪrɪŋ tiːmz hæv ˈskedʒʊld ruˈtiːn ˈneˌtwɜːk ˈmeɪntənəns əˈkrɔːs ˈkʌmpəˌniː ˈsɜːvəz təˈnaɪt./

[00:05.00] Starting at ten PM, our primary servers will experience temporary downtime for security updates.
:: Việt: Bắt đầu từ 10 giờ tối, các máy chủ chính của chúng ta sẽ tạm dừng hoạt động để cập nhật bảo mật.
:: IPA: /ˈstɑːtɪŋ æt ten ˌpiː ˈem, ˈaʊə ˈpraɪˌmeri ˈsɜːvəz wɪl ɪkˈspɪriəns ˈtempərˌeri ˈdaʊnˌtaɪm fɔː sɪˈkjʊrəti əpˈdeɪts./

[00:11.20] All internal databases and email services will be unavailable until six AM tomorrow morning.
:: Việt: Tất cả cơ sở dữ liệu nội bộ và dịch vụ email sẽ không thể truy cập cho đến 6 giờ sáng mai.
:: IPA: /ɔːl ˌɪnˈtɜːnəl ˈdeɪtəˌbeɪsɪz ənd iˈmeɪl ˈsɜːvəsəz wɪl biː ˌʌnəˈveɪləbəl ənˈtɪl sɪks ˌeɪ ˈem təˈmɒˌrəʊ ˈmɔːnɪŋ./

[00:17.40] We strongly encourage everyone to save their active work and log off before leaving today.
:: Việt: Chúng tôi rất khuyến khích mọi người lưu lại công việc đang làm và đăng xuất trước khi ra về hôm nay.
:: IPA: /wiː ˈstrɔːŋli enˈkɜːrɪdʒ ˈevriˌwʌn tuː seɪv ðeə ˈæktɪv wɜːk ənd lɔːɡ ɔːf bɪˈfɔː ˈliːvɪŋ təˈdeɪ./

# QUIZ
Q1: What time will the system downtime begin tonight?
* [ ] 6:00 PM
* [ ] 8:00 PM
* [x] 10:00 PM
* [ ] Midnight
-- Explanation: The IT Director specifies that "Starting at ten PM, our primary servers will experience temporary downtime."

Q2: What are employees requested to do before leaving today?
* [ ] Turn off all office lights
* [ ] Submit their weekly timesheets
* [ ] Contact the IT helpdesk for verification
* [x] Save active work and log off
-- Explanation: The transcript explicitly states: "We strongly encourage everyone to save their active work and log off before leaving today."

Q3: When will internal email and database services resume normal operation?
* [x] At 6:00 AM tomorrow morning
* [ ] At midnight after security backups finish
* [ ] At 9:00 AM next Monday morning
* [ ] Immediately following tonight's staff briefing
-- Explanation: The IT notice states: "All internal databases and email services will be unavailable until six AM tomorrow morning."`;

export const LESSON_Q3_013_MD = `---
id: listen_toeic_q3_013
title: "New Product Packaging & Environmental Sustainability"
audio_url: "tts://en-GB"
level: "Intermediate"
duration: "00:27"
category: "TOEIC Part 4"
accent: "en-GB"
tags: ["Product", "Sustainability", "Marketing"]
---

# VOCABULARY
- eco-friendly /ˌiː.koʊˈfrend.li/ (adj): thân thiện với môi trường. E.g., We are transitioning to 100% eco-friendly materials.
-- Detail: Vật liệu, quy trình đóng gói hoặc sản phẩm ít phát thải, có khả năng phân hủy hay tái chế an toàn.
-- Collocations: eco-friendly packaging | eco-friendly habit
- recyclable /ˌriːˈsaɪ.klə.bəl/ (adj): có thể tái chế. E.g., The new plastic bottles are fully recyclable.
-- Detail: Chất liệu giấy, nhôm, thủy tinh hay nhựa sạch có thể thu gom xử lý tái chế thành vật dụng mới.
-- Collocations: recyclable packaging | 100 percent recyclable
- update /ˈʌp.deɪt/ (noun): bản cập nhật mới. E.g., Software engineers rolled out a critical security update.
-- Detail: Thông tin tình hình mới nhất hoặc bản cập nhật tính năng, bản vá an toàn cho hệ thống.
-- Collocations: status update | install an update
- flagship /ˈflæɡ.ʃɪp/ (adj): chủ lực, hàng đầu. E.g., Our flagship downtown store will reopen after renovation.
-- Detail: Sản phẩm chủ lực tốt nhất hoặc cửa hàng trung tâm lớn nhất đại diện cho hình ảnh thương hiệu.
-- Collocations: flagship store | flagship product

# GRAMMAR
- Bị động với động từ khuyết thiếu (will be shipped)
-- Explanation: Cấu trúc "will be shipped" nhấn mạnh đối tượng hoặc kết quả chịu tác động hơn là người thực hiện, rất chuẩn mực trong thông báo vận hành.
-- Example: Starting next month, all consumer goods will be shipped in one hundred percent recyclable packaging.
-- SentenceId: s_listen_toeic_q3_013_2
- Câu bị động (is expected)
-- Explanation: Dạng bị động "is expected" đưa sự việc hoặc đối tượng được xử lý làm trọng tâm câu nhằm tạo giọng điệu khách quan, chuyên nghiệp.
-- Example: This eco-friendly transition is expected to reduce our overall plastic waste by thirty percent this year.
-- SentenceId: s_listen_toeic_q3_013_3

# TRANSCRIPT
[00:00.00] We are rolling out a fresh packaging update across our flagship product line next month.
:: Việt: Từ tháng tới chúng ta sẽ triển khai diện mạo bao bì mới trên toàn bộ dòng sản phẩm chủ lực.
:: IPA: /wiː ɑː ˈrəʊlɪŋ aʊt ə freʃ ˈpækɪdʒɪŋ əpˈdeɪt əˈkrɔːs ˈaʊə ˈflæɡˌʃɪp ˈprɒdəkt laɪn nekst mʌnθ./

[00:06.60] Starting next month, all consumer goods will be shipped in one hundred percent recyclable packaging.
:: Việt: Bắt đầu từ tháng tới, tất cả hàng tiêu dùng sẽ được vận chuyển trong bao bì có thể tái chế 100%.
:: IPA: /ˈstɑːtɪŋ nekst mʌnθ, ɔːl kənˈsuːmə ɡʊdz wɪl biː ʃɪpt ɪn wʌn ˈhʌndrəd pəˈsent riˈsaɪkləbəl ˈpækɪdʒɪŋ./

[00:13.20] This eco-friendly transition is expected to reduce our overall plastic waste by thirty percent this year.
:: Việt: Sự chuyển đổi thân thiện với môi trường này dự kiến sẽ giảm 30% tổng lượng rác thải nhựa của chúng ta trong năm nay.
:: IPA: /ðɪs ˈiːkəʊ ˈfrendli trænˈzɪʃən ɪz ɪkˈspektəd tuː rəˈduːs ˈaʊə ˈəʊvərˌɔːl ˈplæstɪk weɪst baɪ ˈθɜːˌdiː pəˈsent ðɪs jɪə./

[00:20.20] A press release highlighting our sustainability efforts will be issued to the media on Friday.
:: Việt: Thông cáo báo chí nổi bật về những nỗ lực phát triển bền vững của chúng ta sẽ được phát hành tới truyền thông vào Thứ Sáu.
:: IPA: /ə pres riˈliːs ˈhaɪˌlaɪtɪŋ ˈaʊə səˌsteɪnəˈbɪlɪti ˈefəts wɪl biː ˈɪʃud tuː ðə ˈmiːdiə ɒn ˈfraɪdi./

# QUIZ
Q1: What change will be made to the product packaging starting next month?
* [ ] It will become waterproof
* [x] It will be 100% recyclable
* [ ] It will feature a new logo design
* [ ] It will be imported from overseas
-- Explanation: The speaker mentions that starting next month, "all consumer goods will be shipped in one hundred percent recyclable packaging."

Q2: By how much is the plastic waste expected to be reduced this year?
* [ ] 15%
* [ ] 20%
* [x] 30%
* [ ] 50%
-- Explanation: The transcript explicitly states that the transition is expected to "reduce our overall plastic waste by thirty percent this year."

Q3: What is planned for Friday regarding the new packaging initiative?
* [ ] Legacy non-recyclable stock will be auctioned off
* [ ] Local environmental inspectors will tour the factory
* [ ] A revised retail price catalog will be published
* [x] A press release will be issued to the media
-- Explanation: The speaker shares: "A press release highlighting our sustainability efforts will be issued to the media on Friday."`;

export const LESSON_Q3_014_MD = `---
id: listen_toeic_q3_014
title: "Employee Wellness Program & Gym Membership Subsidy"
audio_url: "tts://en-AU"
level: "Intermediate"
duration: "00:26"
category: "TOEIC Part 4"
accent: "en-AU"
tags: ["HR", "Wellness", "Benefits"]
---

# VOCABULARY
- subsidy /ˈsʌb.sə.di/ (noun): tiền trợ cấp, sự trợ giá. E.g., The company provides a monthly subsidy for gym memberships.
-- Detail: Khoản hỗ trợ tài chính hoặc ưu đãi thuế của chính phủ nhằm giảm chi phí năng lượng sạch hay nông nghiệp.
-- Collocations: government subsidy | clean energy subsidy
- wellness /ˈwel.nəs/ (noun): sức khỏe tổng thể, sự sống khỏe. E.g., We are launching a new corporate wellness program next month.
-- Detail: Trạng thái khỏe mạnh toàn diện kết hợp thể chất, giấc ngủ sâu và sự bình an về mặt tinh thần.
-- Collocations: mental wellness | corporate wellness
- eligible /ˈel.ədʒ.ə.bəl/ (adj): đủ điều kiện, đủ tiêu chuẩn. E.g., All full-time employees are eligible for the benefit.
-- Detail: Đáp ứng đủ toàn bộ điều kiện quy định để hưởng ưu đãi, hoàn tiền hoặc tham gia chương trình.
-- Collocations: eligible for a refund | eligible applicant
- introduce /ˌɪn.trəˈduːs/ (verb): giới thiệu. E.g., Let me introduce myself to the whole group.
-- Detail: Giới thiệu tên tuổi hai người chưa quen biết nhau hoặc trình làng một dòng sản phẩm mới ra thị trường.
-- Collocations: introduce yourself | introduce a new feature

# GRAMMAR
- Thì Hiện tại hoàn thành (have completed)
-- Explanation: Cụm "have completed" kết nối hành động đã hoàn tất hoặc mới diễn ra với tác động và kết quả hiện hữu ngay tại thời điểm nói.
-- Example: All full-time employees who have completed their probationary period are eligible to participate.
-- SentenceId: s_listen_toeic_q3_014_3
- Thì Tương lai đơn công bố kế hoạch (will offer)
-- Explanation: Dùng "will offer" để đưa ra cam kết hỗ trợ ngay lúc giao tiếp, công bố mốc vận hành tiếp theo hoặc nêu dự báo chắc chắn.
-- Example: Starting next month, the company will offer a fifty percent subsidy on local fitness center memberships.
-- SentenceId: s_listen_toeic_q3_014_2

# TRANSCRIPT
[00:00.00] Human Resources is excited to introduce a comprehensive corporate wellness benefit for staff.
:: Việt: Phòng Nhân sự vui mừng giới thiệu gói phúc lợi chăm sóc sức khỏe toàn diện cho toàn thể nhân viên.
:: IPA: /ˈhjuːmən ˈriːsɔːsɪz ɪz ɪkˈsaɪtəd tuː ˌɪntrəˈduːs ə ˌkɒmpriˈhensɪv ˈkɔːpərət ˈwelnəs ˈbenəfɪt fɔː stæf./

[00:05.80] Starting next month, the company will offer a fifty percent subsidy on local fitness center memberships.
:: Việt: Bắt đầu từ tháng tới, công ty sẽ hỗ trợ 50% chi phí đăng ký hội viên tại các trung tâm thể hình địa phương.
:: IPA: /ˈstɑːtɪŋ nekst mʌnθ, ðə ˈkʌmpəˌniː wɪl ˈɔːfə ə ˈfɪfti pəˈsent ˈsʌbsɪdi ɒn ˈləʊkəl ˈfɪtnəs ˈsentə ˈmembəˌʃɪps./

[00:12.80] All full-time employees who have completed their probationary period are eligible to participate.
:: Việt: Tất cả nhân viên chính thức đã hoàn thành thời gian thử việc đều đủ điều kiện tham gia.
:: IPA: /ɔːl ˈfʊlˌtaɪm emˈplɔɪiz huː hæv kəmˈpliːtəd ðeə prəʊˈbeɪʃəˌneˌriː ˈpɪriəd ɑː ˈelədʒəbəl tuː pɑːˈtɪsəˌpeɪt./

[00:18.60] Please submit your application form through the HR portal before the end of the month.
:: Việt: Vui lòng nộp mẫu đơn đăng ký của bạn thông qua cổng thông tin HR trước cuối tháng.
:: IPA: /pliːz səbˈmɪt jɔː ˌæpləˈkeɪʃən fɔːm θruː ði ˌeɪtʃ ˈɑː ˈpɔːtəl bɪˈfɔː ði end ʌv ðə mʌnθ./

# QUIZ
Q1: What benefit is the company offering starting next month?
* [x] A 50% subsidy on gym memberships
* [ ] Free healthy lunches in the cafeteria
* [ ] Additional paid annual leave days
* [ ] Free public transportation passes
-- Explanation: The speaker announces that "the company will offer a fifty percent subsidy on local fitness center memberships."

Q2: Who is eligible to participate in the wellness program?
* [ ] Part-time interns only
* [x] Full-time employees who passed probation
* [ ] Senior department managing directors only
* [ ] External contractors
-- Explanation: The transcript explicitly states: "All full-time employees who have completed their probationary period are eligible."

Q3: How should eligible employees apply for the fitness subsidy?
* [ ] By visiting a participating gym front desk in person
* [ ] By emailing copies of medical bills to their manager
* [x] By submitting an application form through the HR portal
* [ ] By registering at next month's corporate health seminar
-- Explanation: The announcement instructs: "Please submit your application form through the HR portal before the end of the month."`;

export const LESSON_Q3_015_MD = `---
id: listen_toeic_q3_015
title: "Upcoming Office Relocation & Packing Guidelines"
audio_url: "tts://en-AU"
level: "Intermediate"
duration: "00:27"
category: "TOEIC Part 4"
accent: "en-AU"
tags: ["Office", "Relocation", "Announcement"]
---

# VOCABULARY
- relocation /ˌriː.loʊˈkeɪ.ʃən/ (noun): sự di dời, chuyển văn phòng. E.g., The relocation to the new downtown building is planned for August.
-- Detail: Quá trình tổ chức chuyển văn phòng hoặc gói hỗ trợ chi phí chuyển chỗ ở cho nhân viên.
-- Collocations: office relocation | relocation package
- label /ˈleɪ.bəl/ (noun / verb): dán nhãn, nhãn mác. E.g., Please clearly label all personal storage boxes.
-- Detail: Tem nhãn ghi thành phần, kích cỡ, mã vận đơn hoặc hành động gắn thẻ phân loại cho dữ liệu.
-- Collocations: shipping label | nutrition label
- official /əˈfɪʃ.əl/ (adj): chính thức. E.g., Wait for official confirmation before booking flights.
-- Detail: Thông báo, văn bản hoặc kênh phát ngôn được cơ quan có thẩm quyền phê duyệt chính thức.
-- Collocations: official statement | official launch
- packed /pækt/ (adj): đông nghẹt người. E.g., This corner bistro gets packed after eleven on Sundays.
-- Detail: Không gian đông kín người chật ních hoặc hành lý đã xếp gọn gàng đầy đủ vào va-li.
-- Collocations: completely packed | already packed

# GRAMMAR
- Bị động với động từ khuyết thiếu (will be placed)
-- Explanation: Cấu trúc "will be placed" nhấn mạnh đối tượng hoặc kết quả chịu tác động hơn là người thực hiện, rất chuẩn mực trong thông báo vận hành.
-- Example: Unlabeled boxes will be placed in the main storage area and may experience delays in delivery.
-- SentenceId: s_listen_toeic_q3_015_4
- Thì Tương lai đơn công bố kế hoạch (will arrive)
-- Explanation: Dùng "will arrive" để đưa ra cam kết hỗ trợ ngay lúc giao tiếp, công bố mốc vận hành tiếp theo hoặc nêu dự báo chắc chắn.
-- Example: Professional movers will arrive this Friday at five PM to transport all packed crates and furniture.
-- SentenceId: s_listen_toeic_q3_015_2

# TRANSCRIPT
[00:00.00] Only seven days remain before our official relocation to the Westside headquarters building.
:: Việt: Chỉ còn bảy ngày nữa là đến đợt chuyển văn phòng chính thức sang trụ sở Westside.
:: IPA: /ˈəʊnli ˈsevən deɪz rɪˈmeɪn bɪˈfɔː ˈaʊə əˈfɪʃəl ˌriːˈləʊˈkeɪʃən tuː ðə ˈwestˌsaɪd ˈhedˌkwɔːtəz ˈbɪldɪŋ./

[00:05.80] Professional movers will arrive this Friday at five PM to transport all packed crates and furniture.
:: Việt: Đơn vị vận chuyển chuyên nghiệp sẽ đến vào 5 giờ chiều Thứ Sáu tuần này để vận chuyển tất cả các thùng hàng đã đóng gói và đồ nội thất.
:: IPA: /prəˈfeʃənəl ˈmuːvəz wɪl əˈaɪv ðɪs ˈfraɪdi æt faɪv ˌpiː ˈem tuː trænˈspɔːt ɔːl pækt kreɪts ənd ˈfɜːnɪtʃə./

[00:12.80] Please ensure all personal items are securely boxed and labeled with your name and department code.
:: Việt: Vui lòng đảm bảo tất cả đồ dùng cá nhân được đóng hộp an toàn và dán nhãn ghi rõ tên cũng như mã phòng ban của bạn.
:: IPA: /pliːz enˈʃʊə ɔːl ˈpɜːsɪnəl ˈaɪtəmz ɑː sɪˈkjʊəli bɒkst ənd ˈleɪbəld wɪð jɔː neɪm ənd dɪˈpɑːtmənt kəʊd./

[00:19.80] Unlabeled boxes will be placed in the main storage area and may experience delays in delivery.
:: Việt: Các thùng hàng không dán nhãn sẽ được đưa vào khu vực lưu trữ chính và có thể bị chậm trễ trong việc bàn giao.
:: IPA: /ənˈleɪbəld ˈbɒksəz wɪl biː pleɪst ɪn ðə meɪn ˈstɔːrədʒ ˈeriə ənd meɪ ɪkˈspɪriəns dɪˈleɪz ɪn dɪˈlɪvəri./

# QUIZ
Q1: When will the professional movers arrive?
* [ ] Wednesday morning
* [ ] Thursday afternoon
* [ ] Saturday evening
* [x] Friday at 5 PM
-- Explanation: The speaker specifies that professional movers will arrive "this Friday at five PM."

Q2: What will happen to boxes that are not labeled?
* [x] They will be placed in the main storage area
* [ ] They will be discarded immediately
* [ ] They will be returned to the owner's home
* [ ] They will be opened and inspected by security
-- Explanation: The transcript explicitly states: "Unlabeled boxes will be placed in the main storage area."

Q3: How should employees label their personal moving boxes?
* [ ] With color-coded stickers indicating floor numbers
* [x] With their name and department code
* [ ] With their desk extension and employee badge ID
* [ ] With green shipping tags provided by the movers
-- Explanation: The speaker requests: "Please ensure all personal items are securely boxed and labeled with your name and department code."`;

export const LESSON_Q3_016_MD = `---
id: listen_toeic_q3_016
title: "Client Meeting Schedule & Conference Room Reservation"
audio_url: "tts://en-GB"
level: "Intermediate"
duration: "00:58"
category: "TOEIC Part 3"
accent: "en-GB"
tags: ["Office", "Meeting", "Reservation"]
---

# VOCABULARY
- presentation /ˌprez.ənˈteɪ.ʃən/ (noun): bài thuyết trình. E.g., Thank you for attending our annual financial presentation.
-- Detail: Bài thuyết trình kết hợp slide minh họa truyền đạt số liệu và đề xuất giải pháp trước nhóm.
-- Collocations: deliver a presentation | prepare a presentation
- delegates /ˈdel.ə.ɡeɪts/ (noun): đại biểu tham dự. E.g., Overseas delegates arrived at the hotel before noon.
-- Detail: Đoàn đại biểu, khách mời chuyên môn có mặt tham dự và biểu quyết tại hội thảo.
-- Collocations: international delegates | welcome the delegates
- overseas /ˌoʊ.vɚˈsiːz/ (adj): nước ngoài, hải ngoại. E.g., Inspectors checked container seals before overseas transit.
-- Detail: Ở nước ngoài hoặc liên quan tới vận chuyển, đối tác kinh doanh bên kia đại dương.
-- Collocations: overseas shipment | study overseas
- conference /ˈkɑːn.fɚ.əns/ (noun): hội nghị, hội thảo. E.g., More than two hundred guests registered for the tech conference.
-- Detail: Hội nghị chuyên ngành tập hợp diễn giả và khách mời chia sẻ xu hướng, kết nối hợp tác.
-- Collocations: tech conference | attend a conference

# GRAMMAR
- Danh động từ V-ing sau giới từ (for picking)
-- Explanation: Sau giới từ trong cụm "for picking", động từ chuyển sang dạng V-ing để đóng vai trò như một danh từ chỉ hành động.
-- Example: Hi Sarah, thanks for picking up, I'm calling about our upcoming presentation with the delegates from overseas tomorrow.
-- SentenceId: s_listen_toeic_q3_016_1
- Lời đề nghị lịch sự với "Could you"
-- Explanation: Cấu trúc "Could you..." giúp câu yêu cầu, xin phép hoặc mời khách trở nên nhã nhặn và giàu tính hợp tác hơn hẳn câu mệnh lệnh.
-- Example: Could you please update the calendar invite and inform the rest of the team right away?
-- SentenceId: s_listen_toeic_q3_016_7

# TRANSCRIPT
[00:00.00] [[Mark]] Hi Sarah, thanks for picking up, I'm calling about our upcoming presentation with the delegates from overseas tomorrow.
:: Việt: Chào Sarah, cảm ơn đã bắt máy, tôi gọi để trao đổi về buổi thuyết trình ngày mai với đoàn đại biểu nước ngoài.
:: IPA: /haɪ ˈserə, θæŋks fɔː ˈpɪkɪŋ ʌp, aɪm ˈkɔːlɪŋ əˈbaʊt ˈaʊə ˈʌpˌkʌmɪŋ ˌprezənˈteɪʃən wɪð ðə ˈdeləˌɡeɪts frʌm ˈəʊvəˈsiːz təˈmɒˌrəʊ./

[00:07.60] [[Sarah]] Hi Mark! Yes, I have our slide deck ready. Did anything change with the schedule?
:: Việt: Chào Mark! Vâng, tôi chuẩn bị xong bộ slide rồi. Lịch trình có thay đổi gì sao?
:: IPA: /haɪ mɑːk! jes, aɪ hæv ˈaʊə slaɪd dek ˈredi. dɪd ˈeniˌθɪŋ tʃeɪndʒ wɪð ðə ˈskedʒʊl?/

[00:14.40] [[Mark]] Due to a double-booking issue, Conference Room B is no longer available at two o'clock.
:: Việt: Do sự cố trùng lịch đặt phòng, Phòng họp B không còn trống vào lúc hai giờ nữa.
:: IPA: /duː tuː ə ˈdʌbəl ˈbʊkɪŋ ˈɪʃu, ˈkɒnfərəns ruːm biː ɪz nəʊ ˈlɔːŋɡə əˈveɪləbəl æt tuː əˈklɒk./

[00:21.20] [[Sarah]] Oh no, Conference Room B had the projector setup we tested! Where did you move us?
:: Việt: Ôi không, Phòng họp B có sẵn bộ máy chiếu mình thử hôm qua rồi! Anh chuyển sang phòng nào thế?
:: IPA: /əʊ nəʊ, ˈkɒnfɚəns ruːm biː hæd ðə prəˈdʒektə ˈseˌtʌp wiː testɪd! weə dɪd juː muːv ʌs?/

[00:28.40] [[Mark]] I have rescheduled our session to Conference Room A on the fifth floor for the same time.
:: Việt: Tôi đã chuyển lịch buổi họp của chúng ta sang Phòng họp A ở tầng 5 vào cùng khung giờ đó.
:: IPA: /aɪ hæv riˈskedʒuld ˈaʊə ˈseʃən tuː ˈkɒnfərəns ruːm ə ɒn ðə fɪfθ flɔː fɔː ðə seɪm taɪm./

[00:36.00] [[Sarah]] Fifth floor, Room A works fine at two o'clock. Do you need me to notify anyone?
:: Việt: Phòng A tầng năm lúc hai giờ cũng ổn ạ. Anh có cần tôi báo lại cho ai không?
:: IPA: /fɪfθ flɔː, ruːm ə wɜːks faɪn æt tuː əˈklɒk. duː juː niːd miː tuː ˈnəʊtəˌfaɪ ˈeniˌwʌn?/

[00:43.20] [[Mark]] Could you please update the calendar invite and inform the rest of the team right away?
:: Việt: Bạn có thể cập nhật lời mời trên lịch và thông báo cho phần còn lại của đội ngay lập tức được không?
:: IPA: /kʊd juː pliːz əpˈdeɪt ðə ˈkæləndə ˌɪnˈvaɪt ənd ˌɪnˈfɔːm ðə rest ʌv ðə tiːm raɪt əˈweɪ?/

[00:50.40] [[Sarah]] On it right now, I will send the updated room number before delegates check in tomorrow.
:: Việt: Tôi xử lý ngay đây, tôi sẽ gửi số phòng mới trước khi các đại biểu làm thủ tục ngày mai.
:: IPA: /ɒn ɪt raɪt naʊ, aɪ wɪl send ðə əpˈdeɪtɪd ruːm ˈnʌmbə bɪˈfɔː ˈdeləˌɡeɪts tʃek ɪn təˈmɒˌrəʊ./

# QUIZ
Q1: Why is Conference Room B no longer available at 2 PM?
* [ ] It is undergoing maintenance
* [ ] The projector inside is broken
* [x] There was a double-booking issue
* [ ] It is reserved for an executive interview
-- Explanation: Mark explains that "Due to a double-booking issue, Conference Room B is no longer available."

Q2: Where will the presentation be held instead?
* [ ] Conference Room B on Floor 2
* [ ] The main auditorium
* [ ] Online via video conference
* [x] Conference Room A on Floor 5
-- Explanation: The transcript explicitly states: "I have rescheduled our session to Conference Room A on the fifth floor."

Q3: What does the speaker ask Sarah to do immediately?
* [x] Update the calendar invite and inform the rest of the team
* [ ] Cancel the catering order for Conference Room B
* [ ] Arrange airport transportation for the overseas delegates
* [ ] Print revised presentation handouts ahead of two o'clock tomorrow afternoon
-- Explanation: The caller asks: "Could you please update the calendar invite and inform the rest of the team right away?"`;

export const LESSON_Q3_017_MD = `---
id: listen_toeic_q3_017
title: "Quarterly Performance Review & Employee Recognition"
audio_url: "tts://en-AU"
level: "Intermediate"
duration: "00:48"
category: "TOEIC Part 3"
accent: "en-AU"
tags: ["HR", "Management", "Recognition"]
---

# VOCABULARY
- recognition /ˌrek.əɡˈnɪʃ.ən/ (noun): sự ghi nhận, sự công nhận. E.g., Outstanding performance deserves proper company recognition.
-- Detail: Sự ghi nhận xứng đáng từ tập thể cho nỗ lực đóng góp, hoặc công nghệ nhận diện giọng nói khuôn mặt.
-- Collocations: employee recognition | voice recognition
- evaluation /ɪˌvæl.juˈeɪ.ʃən/ (noun): sự đánh giá. E.g., Annual evaluations help track employee progress over time.
-- Detail: Quá trình kiểm định, đo lường khách quan kết quả hiệu năng hoặc năng lực học tập.
-- Collocations: model evaluation | performance evaluation
- schedule /ˈskedʒ.uːl/ (noun): lịch trình, thời gian biểu. E.g., Teams stayed strictly on schedule throughout the building renovation.
-- Detail: Thời gian biểu phân chia giờ giấc làm việc, tàu chạy hoặc lịch họp cụ thể trong tuần.
-- Collocations: stay on schedule | tight schedule
- announce /əˈnaʊns/ (verb): thông báo chính thức. E.g., Management will announce the updated schedule tomorrow morning.
-- Detail: Công bố công khai một quyết định, lịch trình hoặc tin tức quan trọng với nhân viên hoặc khách hàng.
-- Collocations: officially announce | announce the launch

# GRAMMAR
- Động từ chỉ sở thích theo sau bởi V-ing (start booking)
-- Explanation: Sau động từ "start" diễn đạt sở thích hoặc thói quen, động từ tiếp theo chia ở dạng V-ing (booking) như một danh động từ.
-- Example: Of course, Diane. When do managers start booking the one-on-one review chats?
-- SentenceId: s_listen_toeic_q3_017_2
- Cấu trúc đề xuất / cho phép (let's)
-- Explanation: Cụm "let's" thường đi cùng động từ nguyên mẫu (V0 hoặc to-V) để kêu gọi phối hợp hành động hoặc nêu lợi ích hỗ trợ.
-- Example: That is a generous bonus, let's finalize the nominee names before Thursday morning.
-- SentenceId: s_listen_toeic_q3_017_8

# TRANSCRIPT
[00:00.00] [[Diane]] Lucas, do you have a minute to align on the upcoming quarterly performance review schedule?
:: Việt: Lucas, cậu rảnh một phút để thống nhất lịch đánh giá hiệu suất quý sắp tới không?
:: IPA: /ˈluːkəs, duː juː hæv ə ˈmɪnɪt tuː əˈlaɪn ɒn ðə ˈʌpˌkʌmɪŋ ˈkwɔːtəli pəˈfɔːməns ˌriːˈvjuː ˈskedʒʊl?/

[00:06.80] [[Lucas]] Of course, Diane. When do managers start booking the one-on-one review chats?
:: Việt: Được chứ Diane. Khi nào các quản lý bắt đầu đặt lịch trao đổi một-kèm-một vậy?
:: IPA: /ʌv kɔːs, daɪˈæn. wen duː ˈmænədʒəz stɑːt ˈbʊkɪŋ ðə wʌn ɒn wʌn ˌriːˈvjuː tʃæts?/

[00:12.30] [[Diane]] Starting next week, managers will schedule individual evaluation meetings with all team members.
:: Việt: Bắt đầu từ tuần tới, các quản lý sẽ lên lịch các buổi họp đánh giá cá nhân với tất cả các thành viên trong đội.
:: IPA: /ˈstɑːtɪŋ nekst wiːk, ˈmænədʒəz wɪl ˈskedʒʊl ˌɪndəˈvɪdʒəwəl ɪˌvæljuˈeɪʃən ˈmiːtɪŋz wɪð ɔːl tiːm ˈmembəz./

[00:18.30] [[Lucas]] Next week works well. Are we also recognizing top contributors this quarter?
:: Việt: Tuần sau thì hợp lý đấy. Quý này mình vẫn vinh danh những cá nhân xuất sắc chứ?
:: IPA: /nekst wiːk wɜːks wel. ɑː wiː ˈɔːlsəʊ ˈrekəɡˌnaɪzɪŋ tɒp kənˈtrɪbjətəz ðɪs ˈkwɔːtə?/

[00:23.80] [[Diane]] In addition, we will announce the recipients of this quarter's Employee Recognition Award on Friday.
:: Việt: Ngoài ra, chúng tôi sẽ công bố những người nhận Giải thưởng Ghi nhận Nhân viên của quý này vào Thứ Sáu.
:: IPA: /ɪn əˈdɪʃən, wiː wɪl əˈnaʊns ðə rɪˈsɪpiənts ʌv ðɪs ˈkwɔːtəz emˈplɔɪi ˌrekəɡˈnɪʃən əˈwɔːd ɒn ˈfraɪdi./

[00:30.60] [[Lucas]] Nice! What do the award winners receive this time?
:: Việt: Hay quá! Lần này các nhân viên đạt giải sẽ nhận được phần thưởng gì?
:: IPA: /naɪs! wʌt duː ðə əˈwɔːd ˈwɪnəz rəˈsiːv ðɪs taɪm?/

[00:34.90] [[Diane]] Recipients will receive a certificate of excellence alongside a performance bonus in their next paycheck.
:: Việt: Những người nhận giải sẽ nhận được chứng nhận xuất sắc cùng với một khoản tiền thưởng hiệu suất trong kỳ lương tiếp theo.
:: IPA: /rɪˈsɪpiənts wɪl rəˈsiːv ə səˈtɪfɪkət ʌv ˈeksələns əˈlɔːŋˈsaɪd ə pəˈfɔːməns ˈbəʊnəs ɪn ðeə nekst ˈpeɪˌtʃek./

[00:41.70] [[Lucas]] That is a generous bonus, let's finalize the nominee names before Thursday morning.
:: Việt: Mức thưởng khích lệ tốt đấy, chúng ta chốt danh sách đề cử trước sáng Thứ Năm nhé.
:: IPA: /ðæt ɪz ə ˈdʒenərəs ˈbəʊnəs, lets ˈfaɪnəˌlaɪz ðə ˌnɒməˈniː neɪmz bɪˈfɔː ˈθɜːzˌdeɪ ˈmɔːnɪŋ./

# QUIZ
Q1: What will managers begin doing next week?
* [ ] Organizing team-building events
* [x] Scheduling individual evaluation meetings
* [ ] Reviewing new job applications
* [ ] Updating mandatory corporate workplace safety policies
-- Explanation: Diane mentions that starting next week, managers will "schedule individual evaluation meetings with all team members."

Q2: What will award recipients receive in their next paycheck?
* [ ] Additional vacation days
* [ ] Gift cards to local restaurants
* [x] A performance bonus
* [ ] A company-issued laptop
-- Explanation: The transcript explicitly states that recipients will receive a certificate "alongside a performance bonus in their next paycheck."

Q3: When will this quarter's Employee Recognition Award recipients be announced?
* [ ] At next month's annual company summit
* [ ] During individual manager evaluation sessions
* [ ] Early Monday morning via company newsletter
* [x] On Friday during this review cycle
-- Explanation: Diane states: "we will announce the recipients of this quarter's Employee Recognition Award on Friday."`;

export const LESSON_Q3_018_MD = `---
id: listen_toeic_q3_018
title: "New Software Implementation & User Training Session"
audio_url: "tts://en-GB"
level: "Intermediate"
duration: "00:53"
category: "TOEIC Part 3"
accent: "en-GB"
tags: ["IT", "Training", "Software"]
---

# VOCABULARY
- migration /maɪˈɡreɪ.ʃən/ (noun): sự chuyển đổi, di chuyển dữ liệu. E.g., Data migration will be completed over the weekend.
-- Detail: Quá trình di chuyển hệ thống, cơ sở dữ liệu hoặc tài khoản người dùng sang hạ tầng máy chủ mới.
-- Collocations: cloud migration | database migration
- portal /ˈpɔːr.təl/ (noun): cổng thông tin. E.g., You can access your training materials via the staff portal.
-- Detail: Cổng thông tin điện tử tập trung giúp nhân viên, bệnh nhân hoặc khách hàng tự tra cứu hồ sơ.
-- Collocations: patient portal | supplier portal
- scheduled /ˈskedʒ.uːld/ (adj): được lên lịch trình. E.g., System maintenance is scheduled between midnight and two o clock.
-- Detail: Đã được lên lịch cố định trước trong hệ thống và thông báo tới các bên liên quan.
-- Collocations: scheduled departure | scheduled check-up
- midnight /ˈmɪd.naɪt/ (noun): nửa đêm (12 giờ đêm). E.g., Fireworks lit up the harbor sky right at midnight.
-- Detail: Thời điểm nửa đêm lúc mười hai giờ khuya chuyển giao giữa hai ngày.
-- Collocations: before midnight | stay up past midnight

# GRAMMAR
- Bị động với động từ khuyết thiếu (will be held)
-- Explanation: Cấu trúc "will be held" nhấn mạnh đối tượng hoặc kết quả chịu tác động hơn là người thực hiện, rất chuẩn mực trong thông báo vận hành.
-- Example: Mandatory training webinars will be held next Monday to help everyone get familiar with the new interface.
-- SentenceId: s_listen_toeic_q3_018_5
- Câu bị động (is scheduled)
-- Explanation: Dạng bị động "is scheduled" đưa sự việc hoặc đối tượng được xử lý làm trọng tâm câu nhằm tạo giọng điệu khách quan, chuyên nghiệp.
-- Example: The full data migration process is scheduled to take place this coming Saturday from midnight.
-- SentenceId: s_listen_toeic_q3_018_3

# TRANSCRIPT
[00:00.00] [[Zoe]] Nathan, are your project leads ready for us to upgrade our primary project management software?
:: Việt: Nathan, các trưởng nhóm dự án của anh đã sẵn sàng nâng cấp phần mềm quản lý dự án chính chưa?
:: IPA: /ˈneɪθən, ɑː jɔː ˈprɒdʒekt liːdz ˈredi fɔː ʌs tuː əpˈɡreɪd ˈaʊə ˈpraɪˌmeri ˈprɒdʒekt ˈmænədʒmənt ˈsɔːfˌtweə?/

[00:06.80] [[Nathan]] Yes, Zoe. When will the servers switch over so nobody loses active tasks?
:: Việt: Sẵn sàng rồi Zoe. Khi nào hệ thống chuyển đổi để không ai bị mất đầu việc đang chạy?
:: IPA: /jes, ˈzəʊi. wen wɪl ðə ˈsɜːvəz swɪtʃ ˈəʊvə səʊ ˈnəʊˌbɒdi luːzəz ˈæktɪv tæsks?/

[00:12.80] [[Zoe]] The full data migration process is scheduled to take place this coming Saturday from midnight.
:: Việt: Toàn bộ quá trình chuyển đổi dữ liệu được lên lịch diễn ra vào nửa đêm Thứ Bảy tuần này.
:: IPA: /ðə fʊl ˈdeɪtə maɪˈɡreɪʃən ˈprɒˌses ɪz ˈskedʒʊld tuː teɪk pleɪs ðɪs ˈkʌmɪŋ ˈsætədi frʌm ˈmɪdˌnaɪt./

[00:19.60] [[Nathan]] Saturday at midnight minimizes disruption. How will teams learn the updated layout?
:: Việt: Nửa đêm Thứ Bảy thì ít xáo trộn nhất. Mọi người sẽ làm quen giao diện mới bằng cách nào?
:: IPA: /ˈsætədi æt ˈmɪdˌnaɪt ˈmɪnəˌmaɪzəz dɪsˈrʌpʃən. haʊ wɪl tiːmz lɜːn ðə əpˈdeɪtɪd ˈleɪˌaʊt?/

[00:25.10] [[Zoe]] Mandatory training webinars will be held next Monday to help everyone get familiar with the new interface.
:: Việt: Các buổi hội thảo đào tạo trực tuyến bắt buộc sẽ được tổ chức vào Thứ Hai tuần tới để giúp mọi người làm quen với giao diện mới.
:: IPA: /ˈmændəˌtɔːri ˈtreɪnɪŋ ˈwebəˌnɑːz wɪl biː held nekst ˈmʌndi tuː help ˈevriˌwʌn ɡet fəˈmɪljə wɪð ðə nuː ˈɪntəˌfeɪs./

[00:32.70] [[Nathan]] Monday webinars sound ideal. Where can staff grab the calendar links ahead of time?
:: Việt: Hội thảo trực tuyến sáng Thứ Hai hợp lý đấy. Nhân viên lấy đường link tham dự trước ở đâu?
:: IPA: /ˈmʌndi ˈwebəˌnɑːz saʊnd aɪˈdiːl. weə kæn stæf ɡræb ðə ˈkæləndə lɪŋks əˈhed ʌv taɪm?/

[00:39.10] [[Zoe]] Links to join the sessions and quick-start user guides are now available on the staff portal.
:: Việt: Đường liên kết tham gia các buổi học và tài liệu hướng dẫn sử dụng nhanh hiện đã có trên cổng thông tin nhân viên.
:: IPA: /lɪŋks tuː dʒɔɪn ðə ˈseʃənz ənd kwɪk stɑːt ˈjuːzə ɡaɪdz ɑː naʊ əˈveɪləbəl ɒn ðə stæf ˈpɔːtəl./

[00:46.30] [[Nathan]] Perfect, I will remind my whole department to download the quick-start guide before Monday.
:: Việt: Tuyệt, tôi sẽ nhắc cả phòng tải trước tài liệu hướng dẫn nhanh trước Thứ Hai.
:: IPA: /pəˈfekt, aɪ wɪl riˈmaɪnd maɪ həʊl dɪˈpɑːtmənt tuː ˈdaʊnˌləʊd ðə kwɪk stɑːt ɡaɪd bɪˈfɔː ˈmʌndi./

# QUIZ
Q1: When will the data migration process occur?
* [x] Saturday starting from midnight
* [ ] Early Friday afternoon
* [ ] Quiet Sunday morning hours
* [ ] Next Monday evening window
-- Explanation: Zoe explicitly states that the full data migration "is scheduled to take place this coming Saturday from midnight."

Q2: Where can employees find the training webinar links and user guides?
* [ ] In an email attachment sent by HR
* [x] On the staff portal
* [ ] On the public company website
* [ ] In the IT department office
-- Explanation: The transcript mentions that links to join the sessions and guides "are now available on the staff portal."

Q3: Why are mandatory training webinars scheduled for next Monday?
* [ ] To finalize quarterly project budgets with team leads
* [ ] To evaluate three vendor proposals for enterprise cloud hardware servers
* [x] To help staff become familiar with the new software interface
* [ ] To audit legacy project files prior to deletion
-- Explanation: Zoe explains: "Mandatory training webinars will be held next Monday to help everyone get familiar with the new interface."`;

export const LESSON_Q3_019_MD = `---
id: listen_toeic_q3_019
title: "Customer Loyalty Program & Points Redemption System"
audio_url: "tts://en-GB"
level: "Intermediate"
duration: "00:29"
category: "TOEIC Part 4"
accent: "en-GB"
tags: ["Marketing", "Retail", "Customer Service"]
---

# VOCABULARY
- tier /tɪr/ (noun): cấp độ, hạng (thành viên). E.g., Gold tier members enjoy exclusive perks and discount codes.
-- Detail: Cấp bậc phân hạng thành viên, gói dịch vụ hoặc mức ưu đãi tương ứng theo mức chi tiêu.
-- Collocations: membership tier | top tier
- launch /lɔːntʃ/ (noun / verb): ra mắt, sự ra mắt sản phẩm. E.g., The official launch event will take place next month.
-- Detail: Sự kiện chính thức tung sản phẩm mới, ứng dụng hoặc chiến dịch truyền thông ra công chúng.
-- Collocations: product launch | ahead of launch
- loyalty /ˈlɔɪ.əl.t̬i/ (noun): sự trung thành (chương trình thành viên). E.g., Members of our loyalty program receive discounts.
-- Detail: Sự gắn bó lâu dài của khách hàng với thương hiệu, thường đi kèm thẻ tích điểm ưu đãi.
-- Collocations: loyalty program | build customer loyalty
- discount /ˈdɪs.kaʊnt/ (noun): giảm giá. E.g., There is a twenty percent discount on fresh apples.
-- Detail: Phần trăm hoặc số tiền giảm trừ trực tiếp khỏi giá niêm yết trong chương trình ưu đãi.
-- Collocations: seasonal discount | apply a discount

# GRAMMAR
- Bị động với động từ khuyết thiếu (can be redeemed)
-- Explanation: Cấu trúc "can be redeemed" nhấn mạnh đối tượng hoặc kết quả chịu tác động hơn là người thực hiện, rất chuẩn mực trong thông báo vận hành.
-- Example: Under the new system, every purchase earns you points that can be redeemed for instant discount vouchers.
-- SentenceId: s_listen_toeic_q3_019_2
- Mệnh đề quan hệ xác định với "who"
-- Explanation: Từ nối "who" mở đầu mệnh đề phụ đứng ngay sau "Members" nhằm làm rõ nhóm đối tượng hoặc địa điểm cụ thể đang nói đến.
-- Example: Members who reach the Platinum tier will also enjoy free express shipping on all online orders.
-- SentenceId: s_listen_toeic_q3_019_3

# TRANSCRIPT
[00:00.00] Starting today, we are excited to launch extra perks through our upgraded VIP loyalty rewards program.
:: Việt: Bắt đầu từ hôm nay, chúng tôi hào hứng ra mắt thêm nhiều quyền lợi qua chương trình VIP nâng cấp.
:: IPA: /ˈstɑːtɪŋ təˈdeɪ, wiː ɑː ɪkˈsaɪtəd tuː lɔːntʃ ˈekstrə pɜːks θruː ˈaʊə əpˈɡreɪdɪd ˌviːˌaɪˈpiː ˈlɔɪəlti rɪˈwɔːdz ˈprəʊˌɡræm./

[00:07.00] Under the new system, every purchase earns you points that can be redeemed for instant discount vouchers.
:: Việt: Theo hệ thống mới, mỗi đơn hàng sẽ giúp quý khách tích điểm để quy đổi thành các phiếu giảm giá trực tiếp.
:: IPA: /ˈʌndə ðə nuː ˈsɪstəm, ˈevəri ˈpɜːtʃəs ɜːnz juː pɔɪnts ðæt kæn biː rɪˈdiːmd fɔː ˈɪnstənt dɪˈskaʊnt ˈvaʊtʃəz./

[00:14.40] Members who reach the Platinum tier will also enjoy free express shipping on all online orders.
:: Việt: Các thành viên đạt hạng Platinum cũng sẽ được hưởng dịch vụ giao hàng hỏa tốc miễn phí cho mọi đơn hàng trực tuyến.
:: IPA: /ˈmembəz huː riːtʃ ðə ˈplætnəm tiːr wɪl ˈɔːlsəʊ ˌenˈdʒɔɪ friː ɪkˈspres ˈʃɪpɪŋ ɒn ɔːl ˈɔːnˌlaɪn ˈɔːdəz./

[00:21.40] Download our official mobile app now to check your points balance and explore exclusive member rewards.
:: Việt: Tải ngay ứng dụng di động chính thức của chúng tôi để kiểm tra số dư điểm và khám phá các phần thưởng dành riêng cho thành viên.
:: IPA: /ˈdaʊnˌləʊd ˈaʊə əˈfɪʃəl ˈməʊbəl æp naʊ tuː tʃek jɔː pɔɪnts ˈbæləns ənd ɪkˈsplɔː ɪkˈskluːsɪv ˈmembə rɪˈwɔːdz./

# QUIZ
Q1: What can earned points be redeemed for under the new system?
* [ ] Free gift wrapping
* [ ] Store gift cards
* [ ] Extended product warranties
* [x] Instant discount vouchers
-- Explanation: The speaker explains that points "can be redeemed for instant discount vouchers."

Q2: What benefit do Platinum tier members receive?
* [x] Free express shipping on online orders
* [ ] Free product maintenance
* [ ] Double reward points
* [ ] Access to premium airport partner VIP lounge waiting areas
-- Explanation: The transcript explicitly states: "Members who reach the Platinum tier will also enjoy free express shipping on all online orders."

Q3: What action is recommended to listeners?
* [ ] Visiting an offline regional customer branch office in person with identification documents and receipts
* [x] Download our official mobile app now to check your points balance and explore exclusive member rewards
* [ ] Calling the central switchboard hotline
* [ ] Mailing a physical registration paper form
-- Explanation: The announcement advises: "Download our official mobile app now to check your points balance and explore exclusive member rewards.".`;

export const LESSON_Q3_020_MD = `---
id: listen_toeic_q3_020
title: "Quarterly Marketing Campaign & Social Media Strategy"
audio_url: "tts://en-GB"
level: "Intermediate"
duration: "00:52"
category: "TOEIC Part 3"
accent: "en-GB"
tags: ["Marketing", "Social Media", "Business"]
---

# VOCABULARY
- campaign /kæmˈpeɪn/ (noun): chiến dịch. E.g., The summer promotional campaign was a massive success.
-- Detail: Kế hoạch truyền thông hoặc tiếp thị phối hợp nhiều kênh để quảng bá sản phẩm mới.
-- Collocations: advertising campaign | roll out a campaign
- target audience /ˈtɑːr.ɡɪt ˈɑː.di.əns/ (noun): khách hàng mục tiêu. E.g., We customized our video ads to appeal to a younger target audience.
-- Detail: Nhóm khách hàng hoặc người nghe trọng tâm mà chiến dịch truyền thông hay sản phẩm hướng tới.
-- Collocations: reach your target audience | define target audience
- results /rɪˈzʌlts/ (noun): kết quả. E.g., Strong quarterly results exceeded initial revenue forecasts.
-- Detail: Kết quả xét nghiệm y khoa, điểm thi hoặc số liệu báo cáo đạt được sau chiến dịch.
-- Collocations: test results | preliminary results
- engagement /ɪnˈɡeɪdʒ.mənt/ (noun): sự tương tác, đính ước. E.g., The campaign increased engagement across all platforms.
-- Detail: Mức độ tương tác tích cực của người dùng với nội dung; cũng có nghĩa là lễ đính hôn trong đời sống.
-- Collocations: audience engagement | high engagement rate

# GRAMMAR
- Danh động từ V-ing sau giới từ (By focusing)
-- Explanation: Sau giới từ trong cụm "By focusing", động từ chuyển sang dạng V-ing để đóng vai trò như một danh từ chỉ hành động.
-- Example: By focusing on short video content, we successfully increased our brand engagement by forty percent.
-- SentenceId: s_listen_toeic_q3_020_3
- So sánh hơn nhấn mạnh (more into)
-- Explanation: Cấu trúc "more into" làm nổi bật mức độ chênh lệch giữa hai lựa chọn hoặc sự cải thiện rõ rệt trước và sau khi thay đổi.
-- Example: Fifty thousand new prospects! Does leadership plan to invest more into video reels?
-- SentenceId: s_listen_toeic_q3_020_6

# TRANSCRIPT
[00:00.00] [[Lily]] Ethan, wait until you see the campaign results from our recent social media push.
:: Việt: Ethan, xem các kết quả từ chiến dịch mạng xã hội gần đây của tụi mình này.
:: IPA: /ˈiːθən, weɪt ənˈtɪl juː siː ðə kæmˈpeɪn rɪˈzʌlts frʌm ˈaʊə ˈriːsənt ˈsəʊʃəl ˈmiːdiə pʊʃ./

[00:06.40] [[Ethan]] Whoa, did those short clips really outperform our static ad banners?
:: Việt: Ồ—mấy video ngắn đó thật sự hiệu quả hơn hẳn banner ảnh tĩnh trước đây à?
:: IPA: /wəʊ, dɪd ðəʊz ʃɔːt klɪps ˈrɪli ˌaʊtpəˈfɔːm ˈaʊə ˈstætɪk æd ˈbænəz?/

[00:11.10] [[Lily]] By focusing on short video content, we successfully increased our brand engagement by forty percent.
:: Việt: Bằng cách tập trung vào nội dung video ngắn, chúng ta đã tăng mức độ tương tác thương hiệu lên 40% một cách thành công.
:: IPA: /baɪ ˈfəʊkəsɪŋ ɒn ʃɔːt ˈvɪdiəʊ ˈkɒntent, wiː səkˈsesfəli ˌɪnˈkriːst ˈaʊə brænd enˈɡeɪdʒmənt baɪ ˈfɔːti pəˈsent./

[00:17.90] [[Ethan]] Forty percent lift is huge! Did that awareness actually bring in fresh prospective buyers?
:: Việt: Tăng 40% ấn tượng thật! Lượt xem tăng có kéo được thêm khách hàng tiềm năng mới không?
:: IPA: /ˈfɔːti pəˈsent lɪft ɪz hjuːdʒ! dɪd ðæt əˈweənəs ˈækˌtʃuːəli brɪŋ ɪn freʃ prəˈspektɪv ˈbaɪəz?/

[00:24.30] [[Lily]] Furthermore, our targeted ad strategy helped us reach over fifty thousand new potential clients this month.
:: Việt: Hơn nữa, chiến lược quảng cáo nhắm mục tiêu đã giúp chúng ta tiếp cận hơn 50.000 khách hàng tiềm năng mới trong tháng này.
:: IPA: /ˈfɜːðəˌmɔː, ˈaʊə ˈtɑːɡətɪd æd ˈstrætədʒi helpt ʌs riːtʃ ˈəʊvə ˈfɪfti ˈθaʊzənd nuː pəˈtenʃəl ˈklaɪənts ðɪs mʌnθ./

[00:31.50] [[Ethan]] Fifty thousand new prospects! Does leadership plan to invest more into video reels?
:: Việt: Năm mươi nghìn khách tiềm năng luôn! Ban lãnh đạo có tính đầu tư thêm cho mảng video không?
:: IPA: /ˈfɪfti ˈθaʊzənd nuː ˈprɒˌspekts! dʌz ˈliːdəˌʃɪp plæn tuː ˌɪnˈvest mɔː ˈɪntu ˈvɪdiəʊ riːlz?/

[00:37.50] [[Lily]] We will double our video production budget next quarter to sustain this rapid digital growth.
:: Việt: Chúng ta sẽ gấp đôi ngân sách sản xuất video vào quý tới để duy trì sự tăng trưởng kỹ thuật số nhanh chóng này.
:: IPA: /wiː wɪl ˈdʌbəl ˈaʊə ˈvɪdiəʊ prəˈdʌkʃən ˈbʌdʒɪt nekst ˈkwɔːtə tuː səˈsteɪn ðɪs ˈræpəd ˈdɪdʒətəl ɡrəʊθ./

[00:44.30] [[Ethan]] Doubling the production budget next quarter will let us bring on a second video editor.
:: Việt: Tăng gấp đôi ngân sách sản xuất quý tới sẽ giúp mình tuyển thêm một dựng phim thứ hai.
:: IPA: /ˈdʌbəlɪŋ ðə prəˈdʌkʃən ˈbʌdʒɪt nekst ˈkwɔːtə wɪl let ʌs brɪŋ ɒn ə ˈsekənd ˈvɪdiəʊ ˈedətə./

# QUIZ
Q1: What type of content helped increase brand engagement by 40%?
* [ ] Blog articles
* [ ] Email newsletters
* [x] Short video content
* [ ] Print advertisements
-- Explanation: Lily notes that "By focusing on short video content, we successfully increased our brand engagement by forty percent."

Q2: What is the marketing team planning to do next quarter?
* [ ] Hire more external graphic designers
* [ ] Reduce overall advertising costs
* [ ] Switch to traditional television marketing
* [x] Double their video production budget
-- Explanation: The transcript explicitly mentions: "We will double our video production budget next quarter to sustain this rapid digital growth."

Q3: What additional result did the targeted ad strategy achieve this month?
* [x] It reached over 50,000 new potential clients
* [ ] It reduced customer acquisition expenses by half
* [ ] It boosted brick-and-mortar store visits by twenty percent
* [ ] It secured three international sponsorship contracts
-- Explanation: Lily notes: "our targeted ad strategy helped us reach over fifty thousand new potential clients this month."`;

export const LESSON_Q3_021_MD = `---
id: listen_toeic_q3_021
title: "Cloud DevOps CI/CD Pipeline & Automated Deployment Verification"
audio_url: "tts://en-AU"
level: "Intermediate"
duration: "00:47"
category: "TOEIC Part 4"
accent: "en-AU"
tags: ["Technology", "DevOps", "Cloud", "TOEIC"]
---

# VOCABULARY
- pipeline /ˈpaɪp.laɪn/ (noun): quy trình tích hợp, đường ống tự động. E.g., The engineering team updated the continuous deployment pipeline.
-- Detail: Chuỗi quy trình tự động hóa kiểm thử phát hành phần mềm hoặc danh sách khách hàng tiềm năng đang theo dõi.
-- Collocations: CI/CD pipeline | sales pipeline
- deployment /dɪˈplɔɪ.mənt/ (noun): sự triển khai phần mềm. E.g., Automated deployment reduces human errors in production environments.
-- Detail: Quá trình đưa bản cập nhật phần mềm hoặc hệ thống AI từ môi trường thử nghiệm lên vận hành thật.
-- Collocations: production deployment | automate deployment
- infrastructure /ˈɪn.frəˌstrʌk.tʃər/ (noun): hạ tầng (mạng/máy chủ). E.g., Moving to a cloud infrastructure reduces server maintenance costs.
-- Detail: Hệ thống nền tảng vật lý hoặc điện toán đám mây nâng đỡ hoạt động giao thông, năng lượng hay phần mềm.
-- Collocations: cloud infrastructure | upgrade infrastructure
- automated /ˈɑː.t̬ə.meɪ.t̬ɪd/ (adj): tự động hóa. E.g., The automated storage and retrieval system increased packing speed.
-- Detail: Vận hành tự động theo kịch bản lập trình sẵn, giảm bớt thao tác thủ công và sai sót con người.
-- Collocations: automated alert | automated workflow

# GRAMMAR
- Thì Hiện tại hoàn thành (have completed)
-- Explanation: Cụm "have completed" kết nối hành động đã hoàn tất hoặc mới diễn ra với tác động và kết quả hiện hữu ngay tại thời điểm nói.
-- Example: Our cloud infrastructure engineers have completed this sprint's upgrade to the automated CI-CD deployment pipeline.
-- SentenceId: s_listen_toeic_q3_021_1
- Động từ khuyết thiếu chỉ nghĩa vụ / lời khuyên (must)
-- Explanation: Cụm "must migrate" dùng "must" để nêu khuyến nghị hợp lý, nhắc nhở quy định bắt buộc hoặc bày tỏ nhu cầu cần thiết.
-- Example: All software development squads must migrate their repository configurations to the new cluster before Thursday evening.
-- SentenceId: s_listen_toeic_q3_021_3

# TRANSCRIPT
[00:00.00] Our cloud infrastructure engineers have completed this sprint's upgrade to the automated CI-CD deployment pipeline.
:: Việt: Đội kỹ sư hạ tầng đám mây đã hoàn tất bản nâng cấp kỳ này cho quy trình triển khai CI-CD tự động.
:: IPA: /ˈaʊə klaʊd ˌɪnfrəˈstrʌktʃə ˈendʒəˈnɪəz hæv kəmˈpliːtəd ðɪs sprɪnts əpˈɡreɪd tuː ðə ˈɔːtəˌmeɪtɪd ˌsiː ˈaɪ ˌsiː ˈdiː dɪˈplɔɪmənt ˈpaɪpˌlaɪn./

[00:06.60] Initial benchmark testing demonstrates that build execution times have been reduced by thirty-five percent. {Initial:0, benchmark:500, testing:1100, demonstrates:1700, that:2500, build:2700, execution:3100, times:3800, have:4200, been:4400, reduced:4600, by:5200, thirty:5400, five:5700, percent:6100}
:: Việt: Thử nghiệm tiêu chuẩn ban đầu chứng minh rằng thời gian thực thi bản dựng đã giảm ba mươi lăm phần trăm.
:: IPA: /ˌɪˈnɪʃəl ˈbentʃˌmɑːk ˈtestɪŋ ˈdemənˌstreɪts ðæt bɪld ˌeksəˈkjuːʃən taɪmz hæv bɪn rəˈduːst baɪ ˈθɜːdiˌfaɪv pəˈsent./

[00:18.80] All software development squads must migrate their repository configurations to the new cluster before Thursday evening. {All:0, software:400, development:900, squads:1600, must:2200, migrate:2600, their:3100, repository:3400, configurations:4200, to:5200, the:5400, new:5650, cluster:6000, before:6600, Thursday:7100, evening:7700}
:: Việt: Tất cả các nhóm phát triển phần mềm phải di chuyển cấu hình kho lưu trữ sang cụm máy chủ mới trước tối Thứ Năm.
:: IPA: /ɔːl ˈsɔːfˌtweə dɪˈveləpmənt skwɒdz mʌst ˈmaɪˌɡreɪt ðeə riˈpɒzəˌtɔːri kənˌfɪɡjərˈeɪʃənz tuː ðə nuː ˈklʌstə bɪˈfɔː ˈθɜːzˌdeɪ ˈiːvnɪŋ./

[00:32.20] Senior DevOps leads will hold daily virtual office hours to assist any teams encountering staging deployment issues. {Senior:0, DevOps:500, leads:1100, will:1600, hold:1800, daily:2200, virtual:2700, office:3200, hours:3700, to:4200, assist:4500, any:5000, teams:5300, encountering:5800, staging:6600, deployment:7200, issues:7800}
:: Việt: Các trưởng nhóm DevOps cấp cao sẽ mở giờ trực tuyến hàng ngày để hỗ trợ mọi đội ngũ gặp sự cố triển khai thử nghiệm.
:: IPA: /ˈsiːnjə ˈdevˌɒps liːdz wɪl həʊld ˈdeɪli ˈvɜːtʃuəl ˈɔːfɪs ˈaʊəz tuː əˈsɪst ˈeni tiːmz enˈkaʊntərɪŋ ˈsteɪdʒɪŋ dɪˈplɔɪmənt ˈɪʃuz./

# QUIZ
Q1: What major improvement was observed after upgrading the deployment pipeline?
* [ ] Server electricity costs dropped by 50%
* [x] Build execution times were reduced by 35%
* [ ] Storage capacity was doubled across all regions
* [ ] The entire engineering workforce was doubled
-- Explanation: The speaker confirms that "build execution times have been reduced by thirty-five percent."

Q2: By when must squads migrate their repository configurations?
* [ ] Friday at noon
* [ ] Next Monday morning
* [x] Thursday evening
* [ ] End of the current fiscal year
-- Explanation: The announcement instructs that squads "must migrate their repository configurations to the new cluster before Thursday evening."

Q3: How will senior DevOps leads support engineering teams?
* [ ] By reviewing pull requests manually line by line
* [ ] By conducting mandatory in-person weekend engineering training workshops
* [ ] By writing all configuration files on their behalf
* [x] By holding daily virtual office hours for staging issues
-- Explanation: The speaker announces that "Senior DevOps leads will hold daily virtual office hours to assist any teams encountering staging deployment issues."`;

export const LESSON_Q3_022_MD = `---
id: listen_toeic_q3_022
title: "Cloud Migration Strategy & Infrastructure Security"
audio_url: "tts://en-GB"
level: "Intermediate"
duration: "00:50"
category: "TOEIC Part 3"
accent: "en-GB"
tags: ["IT", "Cloud", "Security"]
---

# VOCABULARY
- migration /maɪˈɡreɪ.ʃən/ (noun): sự chuyển đổi, di chuyển hệ thống. E.g., Database migration to the cloud will happen overnight.
-- Detail: Quá trình di chuyển hệ thống, cơ sở dữ liệu hoặc tài khoản người dùng sang hạ tầng máy chủ mới.
-- Collocations: cloud migration | database migration
- infrastructure /ˈɪn.frəˌstrʌk.tʃər/ (noun): hạ tầng (mạng/máy chủ). E.g., Moving to a cloud infrastructure reduces server maintenance costs.
-- Detail: Hệ thống nền tảng vật lý hoặc điện toán đám mây nâng đỡ hoạt động giao thông, năng lượng hay phần mềm.
-- Collocations: cloud infrastructure | upgrade infrastructure
- encryption /ɪnˈkrɪp.ʃən/ (noun): sự mã hóa dữ liệu. E.g., All sensitive customer data must undergo end-to-end encryption.
-- Detail: Kỹ thuật chuyển đổi dữ liệu gốc thành chuỗi ký tự bảo mật chỉ giải mã được bằng khóa hợp lệ.
-- Collocations: end-to-end encryption | strong encryption
- protocol /ˈproʊ.t̬ə.kɑːl/ (noun): quy trình, nghi thức chuẩn mực. E.g., Emergency safety protocols must be reviewed annually.
-- Detail: Bộ quy trình chuẩn mực bắt buộc tuân thủ trong y tế, an toàn lao động hoặc giao tiếp mạng máy tính.
-- Collocations: safety protocol | follow protocol

# GRAMMAR
- Thì Hiện tại hoàn thành (have been)
-- Explanation: Cụm "have been" kết nối hành động đã hoàn tất hoặc mới diễn ra với tác động và kết quả hiện hữu ngay tại thời điểm nói.
-- Example: Over seventy percent of our legacy database services have been successfully transferred to AWS.
-- SentenceId: s_listen_toeic_q3_022_3
- Câu bị động (have been activated)
-- Explanation: Dạng bị động "have been activated" đưa sự việc hoặc đối tượng được xử lý làm trọng tâm câu nhằm tạo giọng điệu khách quan, chuyên nghiệp.
-- Example: In addition, end-to-end encryption protocols have been activated to secure all user data in transit.
-- SentenceId: s_listen_toeic_q3_022_5

# TRANSCRIPT
[00:00.00] [[Ryan]] Grace, let's do a quick check-in on our cloud infrastructure migration progress.
:: Việt: Grace, mình điểm nhanh tiến độ chuyển đổi hạ tầng lên đám mây nhé.
:: IPA: /ɡreɪs, lets duː ə kwɪk tʃek ɪn ɒn ˈaʊə klaʊd ˌɪnfrəˈstrʌktʃə maɪˈɡreɪʃən ˈprɒˌɡres./

[00:05.50] [[Grace]] Sure, Ryan. Roughly how much of the legacy database is already running on AWS?
:: Việt: Vâng Ryan. Khoảng bao nhiêu phần trăm cơ sở dữ liệu cũ đã chuyển sang AWS rồi?
:: IPA: /ʃʊə, ˈraɪən. ˈrʌfli haʊ mʌtʃ ʌv ðə ˈleɡəsi ˈdeɪtəˌbeɪs ɪz ɔːlˈredi ˈrʌnɪŋ ɒn ˌeɪ ˌdʌbəljuː ˈes?/

[00:11.90] [[Ryan]] Over seventy percent of our legacy database services have been successfully transferred to AWS.
:: Việt: Hơn 70% các dịch vụ cơ sở dữ liệu cũ của chúng ta đã được chuyển sang AWS thành công.
:: IPA: /ˈəʊvə ˈsevənti pəˈsent ʌv ˈaʊə ˈleɡəsi ˈdeɪtəˌbeɪs ˈsɜːvəsəz hæv bɪn səkˈsesfəli trænˈsfɜːd tuː ˌeɪ dʌbəljuː ˈes./

[00:18.30] [[Grace]] Seventy percent already! How are we keeping customer records locked down during transfer?
:: Việt: Đã hơn bảy mươi phần trăm rồi cơ à! Mình bảo vệ dữ liệu người dùng thế nào trong lúc truyền tải?
:: IPA: /ˈsevənti pəˈsent ɔːlˈredi! haʊ ɑː wiː ˈkiːpɪŋ ˈkʌstəmə rəˈkɔːdz lɒkt daʊn ˈdʊrɪŋ trænˈsfɜː?/

[00:24.30] [[Ryan]] In addition, end-to-end encryption protocols have been activated to secure all user data in transit.
:: Việt: Ngoài ra, các giao thức mã hóa đầu-cuối đã được kích hoạt để bảo vệ toàn bộ dữ liệu người dùng đang truyền tải.
:: IPA: /ɪn əˈdɪʃən, end tuː end enˈkrɪpʃən ˈprəʊtəˌkɔːlz hæv bɪn ˈæktəˌveɪtɪd tuː sɪˈkjʊə ɔːl ˈjuːzə ˈdeɪtə ɪn ˈtrænzɪt./

[00:31.10] [[Grace]] Good call on end-to-end encryption. When will the remaining thirty percent wrap up?
:: Việt: Bật mã hóa đầu cuối chuẩn quá. Phần ba mươi phần trăm còn lại khi nào thì xong hết?
:: IPA: /ɡʊd kɔːl ɒn end tuː end enˈkrɪpʃən. wen wɪl ðə rɪˈmeɪnɪŋ ˈθɜːˌdiː pəˈsent ræp ʌp?/

[00:37.10] [[Ryan]] We expect the entire migration process to finish by midnight without interrupting active services.
:: Việt: Chúng tôi dự kiến toàn bộ quá trình di dời sẽ hoàn tất trước nửa đêm mà không làm gián đoạn các dịch vụ đang hoạt động.
:: IPA: /wiː ɪkˈspekt ði ɪnˈtaɪə maɪˈɡreɪʃən ˈprɒˌses tuː ˈfɪnɪʃ baɪ ˈmɪdˌnaɪt wɪˈθaʊt ˌɪntərˈʌptɪŋ ˈæktɪv ˈsɜːvəsəz./

[00:43.50] [[Grace]] Zero downtime by midnight sounds clean, I will stay on call to monitor final checks.
:: Việt: Hoàn thành trước nửa đêm không gián đoạn dịch vụ là quá ổn, em sẽ trực theo dõi bước kiểm tra cuối.
:: IPA: /ˈzɪrəʊ ˈdaʊntaɪm baɪ ˈmɪdˌnaɪt saʊndz kliːn, aɪ wɪl steɪ ɒn kɔːl tuː ˈmɒnətə ˈfaɪnəl tʃeks./

# QUIZ
Q1: What percentage of legacy database services has been transferred to AWS?
* [x] Over 70%
* [ ] About 50%
* [ ] Nearly 85%
* [ ] Close to 100%
-- Explanation: Ryan mentions that "Over seventy percent of our legacy database services have been successfully transferred."

Q2: What feature was activated to secure data in transit?
* [ ] Hardware-based multi-factor user authentication
* [x] End-to-end encryption protocols
* [ ] Automatic server backup
* [ ] IP address blocking
-- Explanation: The transcript explicitly states: "end-to-end encryption protocols have been activated to secure all user data in transit."

Q3: What does the speaker anticipate regarding the rest of the cloud migration?
* [ ] Minor slowdowns across legacy payment portals
* [ ] An extended maintenance pause through Sunday morning
* [x] Full completion by midnight without interrupting active services
* [ ] Requiring backend developers to verify production backups manually over the weekend
-- Explanation: Ryan notes: "We expect the entire migration process to finish by midnight without interrupting active services."`;

export const LESSON_Q3_023_MD = `---
id: listen_toeic_q3_023
title: "Agile Sprint Review & Software Release Schedule"
audio_url: "tts://en-AU"
level: "Intermediate"
duration: "00:54"
category: "TOEIC Part 3"
accent: "en-AU"
tags: ["IT", "Software Development", "Agile"]
---

# VOCABULARY
- deployment /dɪˈplɔɪ.mənt/ (noun): sự triển khai (phần mềm/mã nguồn). E.g., Production deployment is scheduled for Thursday night.
-- Detail: Quá trình đưa bản cập nhật phần mềm hoặc hệ thống AI từ môi trường thử nghiệm lên vận hành thật.
-- Collocations: production deployment | automate deployment
- bug fix /ˈbʌɡ fɪks/ (noun): sự sửa lỗi phần mềm. E.g., The latest patch contains several key bug fixes for mobile users.
-- Detail: Đoạn mã chỉnh sửa cụ thể nhằm khắc phục lỗ hổng hoặc sự cố vận hành trong phần mềm.
-- Collocations: ship a bug fix | critical bug fix
- freeze /friːz/ (verb): đứng hình, cứng họng. E.g., Please don't freeze during the interview.
-- Detail: Phản ứng khựng lại đột ngột không thốt nên lời vì quá hồi hộp khi phỏng vấn hay thuyết trình.
-- Collocations: freeze on stage | freeze under pressure
- automated /ˈɑː.t̬ə.meɪ.t̬ɪd/ (adj): tự động hóa. E.g., The automated storage and retrieval system increased packing speed.
-- Detail: Vận hành tự động theo kịch bản lập trình sẵn, giảm bớt thao tác thủ công và sai sót con người.
-- Collocations: automated alert | automated workflow

# GRAMMAR
- Danh động từ V-ing sau giới từ (for pulling)
-- Explanation: Sau giới từ trong cụm "for pulling", động từ chuyển sang dạng V-ing để đóng vai trò như một danh từ chỉ hành động.
-- Example: Mia, thanks for pulling the release checklist together for our version two point four sprint review.
-- SentenceId: s_listen_toeic_q3_023_1
- Thì Hiện tại hoàn thành (has completed)
-- Explanation: Cụm "has completed" kết nối hành động đã hoàn tất hoặc mới diễn ra với tác động và kết quả hiện hữu ngay tại thời điểm nói.
-- Example: Our engineering team has completed all user stories and resolved twelve critical bug fixes this sprint.
-- SentenceId: s_listen_toeic_q3_023_3

# TRANSCRIPT
[00:00.00] [[Noah]] Mia, thanks for pulling the release checklist together for our version two point four sprint review.
:: Việt: Mia, cảm ơn em đã gom đủ danh mục kiểm tra cho buổi tổng kết phiên bản 2.4.
:: IPA: /ˈmiːə, θæŋks fɔː pʊlɪŋ ðə riˈliːs ˈtʃekˌlɪst təˈɡeðə fɔː ˈaʊə ˈvɜːʒən tuː pɔɪnt fɔː sprɪnt ˌriːˈvjuː./

[00:07.20] [[Mia]] No problem, Noah. Where do we stand on the open tickets and critical bug fixes?
:: Việt: Không có gì đâu Noah. Hiện giờ các đầu việc tồn và lỗi nghiêm trọng xử lý tới đâu rồi?
:: IPA: /nəʊ ˈprɒbləm, ˈnəʊə. weə duː wiː stænd ɒn ðə ˈəʊpən ˈtɪkəts ənd ˈkrɪtɪkəl bʌɡ ˈfɪksɪz?/

[00:14.00] [[Noah]] Our engineering team has completed all user stories and resolved twelve critical bug fixes this sprint.
:: Việt: Đội ngũ kỹ sư của chúng ta đã hoàn thành tất cả user story và xử lý xong 12 lỗi nghiêm trọng trong sprint này.
:: IPA: /ˈaʊə ˈendʒəˈnɪrɪŋ tiːm hæz kəmˈpliːtəd ɔːl ˈjuːzə ˈstɔːriz ənd riˈzɒlvd twelv ˈkrɪtɪkəl bʌɡ ˈfɪksɪz ðɪs sprɪnt./

[00:21.20] [[Mia]] Every single story closed, great work! When are we locking the main repository branch?
:: Việt: Đóng sạch cả mười hai lỗi rồi, quá đỉnh! Khi nào mình khóa nhánh mã nguồn chính?
:: IPA: /ˈevəri ˈsɪŋɡəl ˈstɔːri kləʊzd, ɡreɪt wɜːk! wen ɑː wiː lɒkɪŋ ðə meɪn riˈpɒzəˌtɔːri bræntʃ?/

[00:27.20] [[Noah]] Code freeze will begin tomorrow at 5 PM, followed by automated staging tests over the weekend.
:: Việt: Việc đóng băng mã nguồn (code freeze) sẽ bắt đầu vào 5 giờ chiều mai, tiếp theo là các bài kiểm tra tự động trên môi trường staging vào cuối tuần.
:: IPA: /kəʊd friːz wɪl bɪˈɡɪn təˈmɒˌrəʊ æt faɪv ˌpiː ˈem, ˈfɒləʊd baɪ ˈɔːtəˌmeɪtɪd ˈsteɪdʒɪŋ tests ˈəʊvə ðə ˈwiːˌkend./

[00:34.40] [[Mia]] Tomorrow at five gives QA time for automated staging runs. When do we push live?
:: Việt: Năm giờ chiều mai khóa nhánh để QA chạy kiểm thử tự động cuối tuần. Khi nào mình đẩy bản chính thức?
:: IPA: /təˈmɒˌrəʊ æt faɪv ɡɪvz ˌkjuː ˈeɪ taɪm fɔː ˈɔːtəˌmeɪtɪd ˈsteɪdʒɪŋ rʌnz. wen duː wiː pʊʃ laɪv?/

[00:41.20] [[Noah]] If all tests pass, the final production deployment will take place early Monday morning.
:: Việt: Nếu tất cả bài kiểm tra đều vượt qua, việc triển khai lên môi trường thực tế (production) sẽ diễn ra vào sáng sớm Thứ Hai.
:: IPA: /ɪf ɔːl tests pæs, ðə ˈfaɪnəl prəˈdʌkʃən dɪˈplɔɪmənt wɪl teɪk pleɪs ˈɜːli ˈmʌndi ˈmɔːnɪŋ./

[00:47.60] [[Mia]] Got it, I will notify customer support about the Monday morning release window.
:: Việt: Rõ rồi, em sẽ báo cho đội chăm sóc khách hàng về khung giờ phát hành sáng Thứ Hai.
:: IPA: /ɡɒt ɪt, aɪ wɪl ˈnəʊtəˌfaɪ ˈkʌstəmə səˈpɔːt əˈbaʊt ðə ˈmʌndi ˈmɔːnɪŋ riˈliːs ˈwɪndəʊ./

# QUIZ
Q1: When will code freeze begin?
* [ ] Today at 5 PM
* [ ] Saturday morning
* [ ] Monday morning
* [x] Tomorrow at 5 PM
-- Explanation: The Scrum Master explicitly states: "Code freeze will begin tomorrow at 5 PM."

Q2: What will happen early Monday morning if all staging tests pass?
* [x] The final production deployment
* [ ] A new sprint planning meeting
* [ ] Data backup creation
* [ ] Quarterly software delivery security penetration testing
-- Explanation: The transcript states: "the final production deployment will take place early Monday morning."

Q3: What did the engineering team accomplish during this sprint?
* [ ] Rebuilt the primary consumer mobile app main navigation menu from scratch
* [x] Completed all user stories and resolved 12 critical bugs
* [ ] Migrated all customer databases to backup servers
* [ ] Hired three senior quality assurance specialists
-- Explanation: The speaker reports: "Our engineering team has completed all user stories and resolved twelve critical bug fixes this sprint."`;

export const LESSON_Q3_024_MD = `---
id: listen_toeic_q3_024
title: "Data Analytics Platform & Customer Behavior Insights"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:50"
category: "TOEIC Part 3"
accent: "en-US"
tags: ["IT", "Data", "Analytics"]
---

# VOCABULARY
- analytics /ˌæn.əlˈɪt.ɪks/ (noun): phân tích dữ liệu. E.g., Real-time analytics help us track user conversion rates.
-- Detail: Quá trình thu thập và phân tích số liệu hành vi nhằm rút ra góc nhìn chuyên sâu để ra quyết định.
-- Collocations: data analytics | marketing analytics
- predictive /prɪˈdɪk.tɪv/ (adj): mang tính dự báo. E.g., Predictive models allow us to forecast quarterly churn rates.
-- Detail: Ứng dụng phân tích dữ liệu lịch sử để dự báo trước hỏng hóc máy móc hoặc nhu cầu thị trường.
-- Collocations: predictive maintenance | predictive analytics
- dashboard /ˈdæʃ.bɔːrd/ (noun): bảng điều khiển thông số. E.g., The updated analytics dashboard displays key metric trends.
-- Detail: Giao diện bảng điều khiển tập trung hiển thị các chỉ số hiệu năng, biểu đồ và cảnh báo thời gian thực.
-- Collocations: analytics dashboard | live dashboard
- customer /ˈkʌs.tə.mɚ/ (noun): khách hàng. E.g., Prompt customer service builds strong brand loyalty.
-- Detail: Khách hàng trực tiếp tìm hiểu, mua sắm sản phẩm hoặc sử dụng dịch vụ tại cửa hàng.
-- Collocations: loyal customer | customer service

# GRAMMAR
- Mệnh đề quan hệ xác định với "who"
-- Explanation: Từ nối "who" mở đầu mệnh đề phụ đứng ngay sau "customers" nhằm làm rõ nhóm đối tượng hoặc địa điểm cụ thể đang nói đến.
-- Example: Real-time purchasing across every web and mobile store! Can it flag customers who might cancel?
-- SentenceId: s_listen_toeic_q3_024_4
- Thì Hiện tại hoàn thành (has been)
-- Explanation: Cụm "has been" kết nối hành động đã hoàn tất hoặc mới diễn ra với tác động và kết quả hiện hữu ngay tại thời điểm nói.
-- Example: A comprehensive user guide has been uploaded to the shared engineering folder for reference.
-- SentenceId: s_listen_toeic_q3_024_7

# TRANSCRIPT
[00:00.00] [[Chloe]] Dan, come see the updated dashboard features inside our internal customer analytics platform.
:: Việt: Dan ơi, qua xem các tính năng bảng điều khiển mới trong nền tảng phân tích khách hàng nội bộ này.
:: IPA: /dæn, kʌm siː ðə əpˈdeɪtɪd ˈdæʃˌbɔːrd ˈfiːtʃərz ˌɪnˈsaɪd ˈaʊər ˌɪnˈtɜːrnəl ˈkʌstəmər ˌænəˈlɪtɪks ˈplætˌfɔːrm./

[00:06.00] [[Dan]] Nice layout, Chloe! What new data feeds are live on the main screen now?
:: Việt: Giao diện đẹp đấy Chloe! Màn hình chính bây giờ hiển thị thêm những nguồn dữ liệu mới nào thế?
:: IPA: /naɪs ˈleɪˌaʊt, ˈkloʊi! wʌt nuː ˈdeɪtə fiːdz ɑːr laɪv ɑːn ðə meɪn skriːn naʊ?/

[00:12.40] [[Chloe]] The updated dashboard now aggregates real-time purchasing data across all online channels.
:: Việt: Bảng điều khiển mới cập nhật hiện gom dữ liệu mua sắm theo thời gian thực từ tất cả các kênh trực tuyến.
:: IPA: /ði əpˈdeɪtɪd ˈdæʃˌbɔːrd naʊ ˈæɡrəɡɪts ˈriːlˌtaɪm ˈpɜːrtʃəsɪŋ ˈdeɪtə əˈkrɔːs ɔːl ˈɔːnˌlaɪn ˈtʃænəlz./

[00:17.90] [[Dan]] Real-time purchasing across every web and mobile store! Can it flag customers who might cancel?
:: Việt: Gom dữ liệu mua sắm thời gian thực trên mọi kênh luôn à! Nó có cảnh báo khách sắp rời bỏ dịch vụ không?
:: IPA: /riːl taɪm ˈpɜːrtʃəsɪŋ əˈkrɔːs ˈevəri web ənd ˈmoʊbəl stɔːr! kæn ɪt flæɡ ˈkʌstəmərz huː maɪt ˈkænsəl?/

[00:24.70] [[Chloe]] Furthermore, we integrated a predictive machine learning model to identify potential customer churn early.
:: Việt: Hơn nữa, chúng tôi đã tích hợp một mô hình máy học dự báo để phát hiện sớm nguy cơ khách hàng ngừng sử dụng dịch vụ.
:: IPA: /ˈfɜːrðərˌmɔːr, wiː ˈɪntəˌɡreɪtəd ə prɪˈdɪktɪv məˈʃiːn ˈlɜːrnɪŋ ˈmɑːdəl tuː aɪˈdentəˌfaɪ pəˈtenʃəl ˈkʌstəmər tʃɜːrn ˈɜːrli./

[00:31.10] [[Dan]] Churn prediction will help retention teams act early. Did anyone write setup instructions?
:: Việt: Dự đoán khách rời bỏ sẽ giúp đội giữ chân khách hành động sớm. Đã có tài liệu hướng dẫn chưa?
:: IPA: /tʃɜːrn priˈdɪkʃən wɪl help riˈtenʃən tiːmz ækt ˈɜːrli. dɪd ˈeniˌwʌn raɪt ˈseˌtʌp ɪnˈstrʌkʃənz?/

[00:37.10] [[Chloe]] A comprehensive user guide has been uploaded to the shared engineering folder for reference.
:: Việt: Tài liệu hướng dẫn sử dụng toàn diện đã được tải lên thư mục kỹ thuật dùng chung để mọi người tham khảo.
:: IPA: /ə ˌkɑːmpriˈhensɪv ˈjuːzər ɡaɪd hæz bɪn ˈʌˌploʊdɪd tuː ðə ʃerd ˈendʒəˈnɪrɪŋ ˈfoʊldər fɔːr ˈrefərəns./

[00:43.50] [[Dan]] Awesome, I will share the shared folder link with our analytics squad right after standup.
:: Việt: Tuyệt, họp nhanh xong mình gửi đường dẫn thư mục chung cho cả nhóm phân tích luôn.
:: IPA: /ˈɑːsəm, aɪ wɪl ʃer ðə ʃerd ˈfoʊldər lɪŋk wɪð ˈaʊər ˌænəˈlɪtɪks skwɑːd raɪt ˈæftər ˈstænˌdʌp./

# QUIZ
Q1: What does the updated dashboard aggregate in real time?
* [ ] Employee attendance and leave management records
* [ ] Social media mentions
* [x] Purchasing data across all online channels
* [ ] Server performance logs
-- Explanation: The Data Science Lead states that the dashboard "aggregates real-time purchasing data across all online channels."

Q2: What is the purpose of the newly integrated machine learning model?
* [ ] To generate automatic invoices
* [ ] To block unauthorized or suspicious IP login attempts
* [ ] To compress raw database files
* [x] To identify potential customer churn early
-- Explanation: The transcript explicitly mentions that the model was integrated "to identify potential customer churn early."

Q3: Where can staff access the user guide for the updated analytics platform?
* [x] In the shared engineering folder
* [ ] In the newly released mobile companion app
* [ ] Inside the client onboarding knowledge base
* [ ] Attached to tomorrow's product newsletter
-- Explanation: Chloe mentions: "A comprehensive user guide has been uploaded to the shared engineering folder for reference."`;

export const LESSON_Q3_025_MD = `---
id: listen_toeic_q3_025
title: "Cybersecurity Incident & Phishing Awareness Training"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:26"
category: "TOEIC Part 4"
accent: "en-US"
tags: ["IT", "Security", "Training"]
---

# VOCABULARY
- phishing /ˈfɪʃ.ɪŋ/ (noun): lừa đảo trực tuyến (qua email/tin nhắn). E.g., Be cautious of phishing emails asking for your password.
-- Detail: Hình thức tấn công mạng giả danh ngân hàng hoặc quản trị viên gửi link lừa đảo chiếm đoạt mật khẩu.
-- Collocations: phishing email | prevent phishing attacks
- suspicious /səˈspɪʃ.əs/ (adj): khả nghi, đáng nghi. E.g., Do not click on unexpected external links or suspicious attachments.
-- Detail: Có dấu hiệu bất thường đáng ngờ về gian lận thẻ, đường link giả mạo hoặc hành vi khả nghi.
-- Collocations: suspicious activity | suspicious email
- urgent /ˈɜːr.dʒənt/ (adj): khẩn cấp, cấp bách. E.g., Please prioritize this urgent supplier shipment before noon.
-- Detail: Tình huống khẩn cấp đòi hỏi ưu tiên xử lý và phản hồi tức thời trước mọi đầu việc khác.
-- Collocations: urgent request | urgent flight update
- security /sɪˈkjʊr.ə.t̬i/ (noun): cửa kiểm tra an ninh. E.g., Remove metal coins and laptops before security trays.
-- Detail: Cổng kiểm tra an ninh soi chiếu hành lý sân bay hoặc bộ phận bảo vệ an toàn thông tin.
-- Collocations: airport security | cybersecurity team

# GRAMMAR
- Thì Hiện tại hoàn thành (has issued)
-- Explanation: Cụm "has issued" kết nối hành động đã hoàn tất hoặc mới diễn ra với tác động và kết quả hiện hữu ngay tại thời điểm nói.
-- Example: Security operations has issued an urgent advisory following recent phishing emails targeting staff accounts.
-- SentenceId: s_listen_toeic_q3_025_1
- Mệnh đề điều kiện / thời gian với "If"
-- Explanation: Mệnh đề mở đầu bằng "If" chia ở Hiện tại đơn để làm điều kiện cho kết quả hoặc hành động tương ứng ở mệnh đề chính.
-- Example: If you receive a suspicious email, please forward it to the security desk using the Report button immediately.
-- SentenceId: s_listen_toeic_q3_025_4

# TRANSCRIPT
[00:00.00] Security operations has issued an urgent advisory following recent phishing emails targeting staff accounts.
:: Việt: Bộ phận vận hành an ninh vừa phát đi cảnh báo khẩn cấp sau hàng loạt email giả mạo nhắm vào tài khoản nhân viên.
:: IPA: /sɪˈkjʊrəti ˌɑːpərˈeɪʃənz hæz ˈɪʃud æn ˈɜːrdʒənt ædˈvaɪzəri ˈfɑːloʊɪŋ ˈriːsənt ˈfɪʃɪŋ iˈmeɪlz ˈtɑːɡətɪŋ stæf əˈkaʊnts./

[00:06.20] Several fake messages pretending to be from bank representatives have been detected in our network.
:: Việt: Một số tin nhắn giả mạo danh nghĩa đại diện ngân hàng đã được phát hiện trong hệ thống mạng của chúng ta.
:: IPA: /ˈsevrəl feɪk ˈmesədʒəz priˈtendɪŋ tuː biː frʌm bæŋk ˌreprəˈzentətɪvz hæv bɪn dɪˈtektəd ɪn ˈaʊər ˈneˌtwɜːrk./

[00:12.80] Never click on unverified links or open external attachments from unknown senders.
:: Việt: Tuyệt đối không nhấp vào các liên kết chưa xác minh hoặc mở tệp đính kèm bên ngoài từ những người gửi không rõ danh tính.
:: IPA: /ˈnevər klɪk ɑːn ənˈverɪˌfaɪd lɪŋks ɔːr ˈoʊpən ɪkˈstɜːrnəl əˈtætʃmənts frʌm ənˈnoʊn ˈsendərz./

[00:18.20] If you receive a suspicious email, please forward it to the security desk using the Report button immediately.
:: Việt: Nếu bạn nhận được email nghi ngờ, vui lòng chuyển tiếp ngay cho bộ phận bảo mật bằng nút "Report" (Báo cáo).
:: IPA: /ɪf juː rəˈsiːv ə səˈspɪʃəs iˈmeɪl, pliːz ˈfɔːrwərd ɪt tuː ðə sɪˈkjʊrəti desk ˈjuːzɪŋ ðə riˈpɔːrt ˈbʌtən ˌɪˈmiːˌdiːətli./

# QUIZ
Q1: What threat has recently been detected in the company network?
* [ ] Malware inside USB drives
* [x] Fake phishing emails pretending to be from bank representatives
* [ ] Unauthorized Wi-Fi connections
* [ ] Unhandled hardware failure occurring on primary storage server arrays
-- Explanation: The speaker warns about "fake messages pretending to be from bank representatives... detected in our network."

Q2: How should employees report suspicious emails?
* [ ] Reply directly to the sender email address asking for identity verification
* [ ] Delete the email and restart their computer
* [x] Forward it to the security desk using the Report button
* [ ] Call the HR department manager
-- Explanation: The transcript explicitly states: "please forward it to the security desk using the Report button immediately."

Q3: What safety or security instruction does the speaker emphasize?
* [ ] Always share sensitive corporate account passwords openly with project teammates
* [ ] Bypass mandatory IT security verification checks during urgent high-priority emergencies
* [ ] Download unverified third-party software updates
* [x] Never click on unverified links or open external attachments from unknown senders
-- Explanation: The speaker instructs: "Never click on unverified links or open external attachments from unknown senders.".`;

export const LESSON_Q3_026_MD = `---
id: listen_toeic_q3_026
title: "API Gateway Upgrade & System Integration"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:52"
category: "TOEIC Part 3"
accent: "en-US"
tags: ["IT", "Software Development", "API"]
---

# VOCABULARY
- integration /ˌɪn.təˈɡreɪ.ʃən/ (noun): sự tích hợp hệ thống. E.g., Third-party payment integration is now fully functional.
-- Detail: Quá trình kết nối nhiều phân hệ phần mềm hay dịch vụ khác nhau thành một quy trình vận hành thông suốt.
-- Collocations: API integration | seamless integration
- authentication /ɔːˌθen.tɪˈkeɪ.ʃən/ (noun): sự xác thực (danh tính/tài khoản). E.g., Two-factor authentication adds a layer of account security.
-- Detail: Bước xác minh danh tính người dùng qua mật khẩu, mã OTP hoặc sinh trắc học trước khi đăng nhập.
-- Collocations: two-factor authentication | user authentication
- latency /ˈleɪ.tən.si/ (noun): độ trễ (mạng/truy vấn). E.g., The API upgrade significantly reduced network latency.
-- Detail: Độ trễ tính bằng mili-giây từ lúc gửi yêu cầu tới khi hệ thống mạng hoặc AI bắt đầu phản hồi.
-- Collocations: low latency | reduce network latency
- results /rɪˈzʌlts/ (noun): kết quả. E.g., Strong quarterly results exceeded initial revenue forecasts.
-- Detail: Kết quả xét nghiệm y khoa, điểm thi hoặc số liệu báo cáo đạt được sau chiến dịch.
-- Collocations: test results | preliminary results

# GRAMMAR
- Thì Hiện tại hoàn thành (has dropped)
-- Explanation: Cụm "has dropped" kết nối hành động đã hoàn tất hoặc mới diễn ra với tác động và kết quả hiện hữu ngay tại thời điểm nói.
-- Example: Thanks to the updated routing architecture, average request latency has dropped by forty percent.
-- SentenceId: s_listen_toeic_q3_026_3
- Cụm chỉ nguyên nhân / kết quả (since)
-- Explanation: Từ nối "since" dẫn giải trực tiếp nguyên nhân khách quan hoặc mục đích của hành động chính, giúp thông điệp rõ ràng hơn.
-- Example: Sophia, have you checked the performance results since our new API Gateway integration went live?
-- SentenceId: s_listen_toeic_q3_026_1

# TRANSCRIPT
[00:00.00] [[Liam]] Sophia, have you checked the performance results since our new API Gateway integration went live?
:: Việt: Sophia, cậu đã kiểm tra kết quả hiệu năng từ lúc cổng API Gateway mới chạy chưa?
:: IPA: /soʊˈfiːə, hæv juː tʃekt ðə pərˈfɔːrməns rɪˈzʌlts sɪns ˈaʊər nuː ˌeɪˌpiːˈaɪ ˈɡeɪˌtweɪ ˌɪntəˈɡreɪʃən went laɪv?/

[00:06.80] [[Sophia]] Just pulled the latency graphs, Liam, how much speed did the new gateway unlock?
:: Việt: Mình vừa xuất biểu đồ độ trễ xong Liam, cổng mới giúp tăng tốc được bao nhiêu phần trăm?
:: IPA: /dʒʌst pʊld ðə ˈleɪtənsi ɡræfs, ˈliːəm, haʊ mʌtʃ spiːd dɪd ðə nuː ˈɡeɪˌtweɪ ənˈlɑːk?/

[00:12.80] [[Liam]] Thanks to the updated routing architecture, average request latency has dropped by forty percent.
:: Việt: Nhờ kiến trúc định tuyến được cập nhật, độ trễ yêu cầu trung bình đã giảm 40%.
:: IPA: /θæŋks tuː ði əpˈdeɪtɪd ˈraʊtɪŋ ˈɑːrkəˌtektʃər, ˈævərɪdʒ rɪˈkwest ˈleɪtənsi hæz drɑːpt baɪ ˈfɔːrti pərˈsent./

[00:19.20] [[Sophia]] Forty percent lower latency is massive! Did we tighten authentication for external partners too?
:: Việt: Giảm 40% độ trễ luôn, quá đã! Thế mình có siết thêm bảo mật xác thực cho các đối tác ngoài không?
:: IPA: /ˈfɔːrti pərˈsent ˈloʊər ˈleɪtənsi ɪz ˈmæsɪv! dɪd wiː ˈtaɪtən ɔːˌθentɪˈkeɪʃən fɔːr ɪkˈstɜːrnəl ˈpɑːrtnərz tuː?/

[00:25.60] [[Liam]] We also upgraded our OAuth authentication tokens to enhance security across all third-party endpoints.
:: Việt: Chúng tôi cũng đã nâng cấp các mã xác thực OAuth để tăng cường bảo mật trên tất cả các đầu cuối (endpoint) bên thứ ba.
:: IPA: /wiː ˈɔːlsoʊ əpˈɡreɪdɪd ˈaʊər ˈoʊˌɔːθ ɔːˌθentəˈkeɪʃən ˈtoʊkənz tuː enˈhæns sɪˈkjʊrəti əˈkrɔːs ɔːl θɜːrd ˈpɑːrti ˈendˌpɔɪnts./

[00:32.00] [[Sophia]] Good move updating OAuth tokens. Where can frontend devs check the new request examples?
:: Việt: Nâng cấp token OAuth chuẩn đấy. Các bạn frontend xem ví dụ gọi API mới ở đâu nhỉ?
:: IPA: /ɡʊd muːv əpˈdeɪtɪŋ ˈoʊˌɔːθ ˈtoʊkənz. wer kæn ˈfrʌntˌend devz tʃek ðə nuː rɪˈkwest ɪɡˈzæmpəlz?/

[00:38.40] [[Liam]] Developers can access the updated API documentation and code samples on our internal Wiki today.
:: Việt: Các nhà phát triển có thể truy cập tài liệu API cập nhật và mã mẫu trên trang Wiki nội bộ của chúng ta ngay hôm nay.
:: IPA: /dɪˈveləpərz kæn ˈækˌses ði əpˈdeɪtɪd ˌeɪˌpiːˈaɪ ˌdɑːkjəmenˈteɪʃən ənd koʊd ˈsæmpəlz ɑːn ˈaʊər ˌɪnˈtɜːrnəl ˈwɪˌkiː təˈdeɪ./

[00:45.20] [[Sophia]] I will link that Wiki page in our engineering Slack channel so everyone migrates cleanly.
:: Việt: Để mình gắn link trang Wiki đó vào kênh Slack kỹ thuật cho cả đội chuyển đổi cho chuẩn.
:: IPA: /aɪ wɪl lɪŋk ðæt ˈwɪˌkiː peɪdʒ ɪn ˈaʊər ˈendʒəˈnɪrɪŋ slæk ˈtʃænəl soʊ ˈevriˌwʌn ˈmaɪˌɡreɪts ˈkliːnli./

# QUIZ
Q1: By how much did the average request latency drop after the upgrade?
* [x] 40%
* [ ] 20%
* [ ] 30%
* [ ] 50%
-- Explanation: The Backend Lead explicitly states that "average request latency has dropped by forty percent."

Q2: Where can developers find the updated API documentation and code samples?
* [ ] In an attachment sent via Slack
* [x] On the internal Wiki
* [ ] On the public GitHub repository
* [ ] In a printed manual distributed by IT
-- Explanation: The transcript mentions that developers can access documents and code samples "on our internal Wiki today."

Q3: How was security improved across third-party API endpoints?
* [ ] By limiting external developer traffic during weekends
* [ ] By requiring biometric login for mobile clients
* [x] By upgrading OAuth authentication tokens
* [ ] By retiring all legacy webhook integrations
-- Explanation: Liam states: "We also upgraded our OAuth authentication tokens to enhance security across all third-party endpoints."`;

export const LESSON_Q3_027_MD = `---
id: listen_toeic_q3_027
title: "Hotel Reservation Confirmation & Guest Services"
audio_url: "tts://en-GB"
level: "Intermediate"
duration: "00:54"
category: "TOEIC Part 3"
accent: "en-GB"
tags: ["Hospitality", "Tourism", "Customer Service"]
---

# VOCABULARY
- complimentary /ˌkɑːm.pləˈmen.t̬ɚ.i/ (adj): miễn phí (dịch vụ kèm theo). E.g., All guests enjoy complimentary breakfast at the hotel restaurant.
-- Detail: Các tiện ích hoặc món quà kèm theo được cung cấp miễn phí như lời cảm ơn dành cho khách hàng.
-- Collocations: complimentary breakfast | complimentary shuttle
- shuttle /ˈʃʌt̬.əl/ (noun): xe đưa đón ngắn tuyến. E.g., The airport shuttle operates every thirty minutes.
-- Detail: Xe trung chuyển chạy tuyến ngắn cố định giữa sân bay, bãi xe và khu vực nhà ga hoặc khách sạn.
-- Collocations: airport shuttle | complimentary shuttle bus
- reservation /ˌrez.ɚˈveɪ.ʃən/ (noun): sự đặt phòng, đặt chỗ. E.g., I have a hotel reservation under my name.
-- Detail: Lịch đặt bàn nhà hàng hoặc giữ phòng khách sạn đã được hệ thống xác nhận mã trước.
-- Collocations: make a reservation | confirm a reservation
- deluxe /dɪˈlʌks/ (adj): hạng sang, cao cấp. E.g., We have booked a deluxe double room for three nights.
-- Detail: Phân hạng phòng khách sạn hoặc dịch vụ cao cấp có diện tích rộng và tiện nghi vượt trội tiêu chuẩn.
-- Collocations: deluxe suite | deluxe room

# GRAMMAR
- Danh động từ V-ing sau giới từ (for calling)
-- Explanation: Sau giới từ trong cụm "for calling", động từ chuyển sang dạng V-ing để đóng vai trò như một danh từ chỉ hành động.
-- Example: Oh hello, Oliver! Thanks for calling, is our room all set for later this week?
-- SentenceId: s_listen_toeic_q3_027_2
- Mệnh đề tường thuật kết quả với "note that"
-- Explanation: Cấu trúc "note that + mệnh đề" dùng để dẫn lại bằng chứng, số liệu đo lường hoặc kết quả kiểm thử một cách khách quan.
-- Example: Please note that our airport shuttle bus departs from Terminal 2 every thirty minutes.
-- SentenceId: s_listen_toeic_q3_027_5

# TRANSCRIPT
[00:00.00] [[Concierge]] Good morning, Mr. Miller. This is Oliver calling from Ocean View Resort to confirm your reservation.
:: Việt: Chào buổi sáng ông Miller, tôi là Oliver gọi từ khu nghỉ dưỡng Ocean View để xác nhận đặt phòng của ông.
:: IPA: /ɡʊd ˈmɔːnɪŋ, ˈmɪstə. ˈmɪlə. ðɪs ɪz ˈɒləvə ˈkɔːlɪŋ frʌm ˈəʊʃən vjuː rɪˈzɔːt tuː kənˈfɜːm jɔː ˌrezəˈveɪʃn./

[00:07.20] [[Mr. Miller]] Oh hello, Oliver! Thanks for calling, is our room all set for later this week?
:: Việt: À chào Oliver! Cảm ơn anh đã gọi, phòng của chúng tôi tuần này đã sẵn sàng cả chưa?
:: IPA: /əʊ həˈləʊ, ˈɒləvə! θæŋks fɔː ˈkɔːlɪŋ, ɪz ˈaʊə ruːm ɔːl set fɔː ˈleɪtə ðɪs wiːk?/

[00:13.60] [[Concierge]] Your deluxe suite is booked for three nights starting this Thursday, including complimentary breakfast.
:: Việt: Phòng suite cao cấp của ông đã được đặt trong ba đêm bắt đầu từ Thứ Năm tuần này, bao gồm cả bữa sáng miễn phí.
:: IPA: /jɔː dəˈlʌks swiːt ɪz bʊkt fɔː θriː naɪts ˈstɑːtɪŋ ðɪs ˈθɜːzˌdeɪ, ˌɪnˈkluːdɪŋ ˌkɒmpləˈmentəri ˈbrekfəst./

[00:20.00] [[Mr. Miller]] Complimentary breakfast sounds lovely. How do we get from the airport to the resort?
:: Việt: Có kèm bữa sáng miễn phí thì tuyệt quá. Từ sân bay về khu nghỉ dưỡng đi bằng phương tiện gì vậy?
:: IPA: /ˌkɒmpləˈmentəri ˈbrekfəst saʊndz ˈlʌvli. haʊ duː wiː ɡet frʌm ðə ˈeəˌpɔːt tuː ðə rɪˈzɔːt?/

[00:26.40] [[Concierge]] Please note that our airport shuttle bus departs from Terminal 2 every thirty minutes.
:: Việt: Xin lưu ý rằng xe đưa đón sân bay của chúng tôi khởi hành từ Nhà ga 2 mỗi 30 phút một chuyến.
:: IPA: /pliːz nəʊt ðæt ˈaʊə ˈeəˌpɔːt ˈʃʌtəl bʌs dɪˈpɑːts frʌm ˈtɜːmənəl tuː ˈevəri ˈθɜːˌdiː ˈmɪnəts./

[00:32.80] [[Mr. Miller]] Terminal 2 every half hour works easily for our landing time. Anything else we should keep in mind?
:: Việt: Chuyến xe ở Ga số 2 cách 30 phút một chuyến rất khớp giờ hạ cánh của tôi. Tôi cần lưu ý thêm gì không?
:: IPA: /ˈtɜːmənəl tuː ˈevəri hæf ˈaʊə wɜːks ˈiːzəli fɔː ˈaʊə lændɪŋ taɪm. ˈeniˌθɪŋ els wiː ʃʊd kiːp ɪn maɪnd?/

[00:40.90] [[Concierge]] Should you require any special room arrangements, please notify our front desk team prior to arrival.
:: Việt: Nếu ông cần bất kỳ sự sắp xếp phòng đặc biệt nào, vui lòng thông báo cho đội ngũ lễ tân của chúng tôi trước khi đến.
:: IPA: /ʃʊd juː ˌriːˈkwaɪə ˈeni ˈspeʃəl ruːm ərˈeɪndʒmənts, pliːz ˈnəʊtəˌfaɪ ˈaʊə frʌnt desk tiːm ˈpraɪə tuː əˈaɪvəl./

[00:48.10] [[Mr. Miller]] Everything sounds well organized already, we look forward to arriving Thursday afternoon.
:: Việt: Mọi thứ nghe chu đáo cả rồi, chúng tôi rất mong được tới nhận phòng vào chiều Thứ Năm.
:: IPA: /ˈevriˌθɪŋ saʊndz wel ˈɔːɡəˌnaɪzd ɔːlˈredi, wiː lʊk ˈfɔːwəd tuː əˈaɪvɪŋ ˈθɜːzˌdeɪ ˌæftəˈnuːn./

# QUIZ
Q1: What is included with Mr. Miller's reservation?
* [ ] Free spa vouchers
* [ ] Free laundry service
* [ ] Evening guided city bus sightseeing tours
* [x] Complimentary breakfast
-- Explanation: The speaker specifies that the deluxe suite is booked "including complimentary breakfast."

Q2: How often does the airport shuttle bus depart?
* [x] Every 30 minutes
* [ ] Every 15 minutes
* [ ] Every hour
* [ ] On demand only
-- Explanation: The transcript explicitly states: "our airport shuttle bus departs from Terminal 2 every thirty minutes."

Q3: What should Mr. Miller do if he requires any special room arrangements?
* [ ] Call the airport shuttle dispatcher upon landing
* [x] Notify the front desk team prior to arrival
* [ ] Complete a preference card in Terminal 2
* [ ] Upgrade to an executive suite online today
-- Explanation: The caller advises: "Should you require any special room arrangements, please notify our front desk team prior to arrival."`;

export const LESSON_Q3_028_MD = `---
id: listen_toeic_q3_028
title: "Retail Store Grand Opening & Promotional Discount"
audio_url: "tts://en-AU"
level: "Intermediate"
duration: "00:26"
category: "TOEIC Part 4"
accent: "en-AU"
tags: ["Retail", "Sales", "Event"]
---

# VOCABULARY
- opening /ˈoʊ.pən.ɪŋ/ (noun): lễ khai trương / vị trí trống. E.g., We celebrated the grand opening of our fourth branch.
-- Detail: Sự kiện khai trương chi nhánh mới, khe trống trên lịch hẹn hoặc vị trí tuyển dụng đang cần người.
-- Collocations: grand opening | job opening
- flagship /ˈflæɡ.ʃɪp/ (adj): chủ lực, hàng đầu. E.g., Our flagship downtown store will reopen after renovation.
-- Detail: Sản phẩm chủ lực tốt nhất hoặc cửa hàng trung tâm lớn nhất đại diện cho hình ảnh thương hiệu.
-- Collocations: flagship store | flagship product
- complimentary /ˌkɑːm.pləˈmen.t̬ɚ.i/ (adj): miễn phí. E.g., Complimentary hot breakfast is served daily.
-- Detail: Các tiện ích hoặc món quà kèm theo được cung cấp miễn phí như lời cảm ơn dành cho khách hàng.
-- Collocations: complimentary breakfast | complimentary shuttle
- loyalty /ˈlɔɪ.əl.t̬i/ (noun): sự trung thành (chương trình thành viên). E.g., Members of our loyalty program receive discounts.
-- Detail: Sự gắn bó lâu dài của khách hàng với thương hiệu, thường đi kèm thẻ tích điểm ưu đãi.
-- Collocations: loyalty program | build customer loyalty

# GRAMMAR
- Thì Tương lai đơn công bố kế hoạch (will receive)
-- Explanation: Dùng "will receive" để đưa ra cam kết hỗ trợ ngay lúc giao tiếp, công bố mốc vận hành tiếp theo hoặc nêu dự báo chắc chắn.
-- Example: In addition, the first fifty customers at the checkout counter will receive a complimentary gift bag.
-- SentenceId: s_listen_toeic_q3_028_3
- Câu cầu khiến hướng dẫn trực tiếp (Don't forget)
-- Explanation: Mở đầu bằng động từ nguyên mẫu "Don't forget..." nhằm mời gọi, hướng dẫn thao tác từng bước hoặc đưa lời khuyên thực tế.
-- Example: Don't forget to sign up for our free loyalty membership to earn points on future purchases.
-- SentenceId: s_listen_toeic_q3_028_4

# TRANSCRIPT
[00:00.00] Welcome to the city center grand opening of our new flagship electronics showroom!
:: Việt: Chào mừng quý khách đến với lễ khai trương cửa hàng trưng bày thiết bị điện tử hàng đầu ngay tại trung tâm thành phố!
:: IPA: /ˈwelkəm tuː ðə ˈsɪti ˈsentə ɡrænd ˈəʊpənɪŋ ʌv ˈaʊə nuː ˈflæɡˌʃɪp ˌɪˌlekˈtrɒnɪks ˈʃəʊˌruːm!/

[00:05.80] To celebrate our opening, all home appliances are discounted by twenty percent today only.
:: Việt: Để chào mừng ngày khai trương, tất cả các thiết bị gia dụng đều được giảm giá 20% duy nhất trong hôm nay.
:: IPA: /tuː ˈseləˌbreɪt ˈaʊə ˈəʊpənɪŋ, ɔːl həʊm əˈplaɪənsəz ɑː ˈdɪˌskaʊntɪd baɪ ˈtwenti pəˈsent təˈdeɪ ˈəʊnli./

[00:12.00] In addition, the first fifty customers at the checkout counter will receive a complimentary gift bag.
:: Việt: Ngoài ra, 50 khách hàng đầu tiên tại quầy thanh toán sẽ nhận được một túi quà tặng miễn phí.
:: IPA: /ɪn əˈdɪʃən, ðə fɜːst ˈfɪfti ˈkʌstəməz æt ðə ˈtʃeˌkaʊt ˈkaʊntə wɪl rəˈsiːv ə ˌkɒmpləˈmentəri ɡɪft bæɡ./

[00:19.00] Don't forget to sign up for our free loyalty membership to earn points on future purchases.
:: Việt: Đừng quên đăng ký tài khoản thành viên thân thiết miễn phí để tích điểm cho các lần mua sắm trong tương lai.
:: IPA: /dəʊnt fəˈɡet tuː saɪn ʌp fɔː ˈaʊə friː ˈlɔɪəlti ˈmembəˌʃɪp tuː ɜːn pɔɪnts ɒn ˈfjuːtʃə ˈpɜːtʃəsəz./

# QUIZ
Q1: What discount is offered on home appliances today?
* [ ] 10%
* [ ] 15%
* [x] 20%
* [ ] 50%
-- Explanation: The store manager announces that "all home appliances are discounted by twenty percent today only."

Q2: What will the first 50 customers at the checkout counter receive?
* [ ] A cash refund
* [ ] A free smartphone
* [ ] A verified store credit 50% discount voucher
* [x] A complimentary gift bag
-- Explanation: The transcript explicitly states: "the first fifty customers at the checkout counter will receive a complimentary gift bag."

Q3: What are listeners reminded to do?
* [x] Sign up for our free loyalty membership to earn points on future purchases
* [ ] Contact the municipal licensing board
* [ ] Submit a formal corporate expense reimbursement invoice directly to regional accounting leadership
* [ ] Cancel their current company membership
-- Explanation: The speaker reminds: "Don't forget to sign up for our free loyalty membership to earn points on future purchases.".`;

export const LESSON_Q3_029_MD = `---
id: listen_toeic_q3_029
title: "Candidate Interview Screening & Recruitment Process"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:56"
category: "TOEIC Part 3"
accent: "en-US"
tags: ["HR", "Recruitment", "Interview"]
---

# VOCABULARY
- portfolio /pɔːrtˈfoʊ.li.oʊ/ (noun): hồ sơ năng lực, các sản phẩm đã làm. E.g., Designers should submit a link to their online portfolio.
-- Detail: Bộ hồ sơ tổng hợp các dự án thiết kế tiêu biểu hoặc danh mục tài sản chứng khoán đầu tư.
-- Collocations: design portfolio | investment portfolio
- applying /əˈplaɪ.ɪŋ/ (verb): nộp đơn ứng tuyển / áp dụng. E.g., Candidates applying for the manager position need five years of experience.
-- Detail: Hành động nộp đơn ứng tuyển vào vị trí việc làm, khóa học hoặc áp dụng quy tắc vào thực tế.
-- Collocations: applying for a role | applying a rule
- senior /ˈsiː.njɚ/ (adj): cấp cao, thâm niên. E.g., Senior engineers mentor newly hired developers weekly.
-- Detail: Vị trí nhân sự cấp cao dày dạn kinh nghiệm chuyên môn; hoặc sinh viên năm cuối đại học.
-- Collocations: senior engineer | senior management
- graphic /ˈɡræf.ɪk/ (adj): thuộc đồ họa. E.g., The graphic designer updated our corporate presentation templates.
-- Detail: Liên quan đến thiết kế hình ảnh thị giác, biểu đồ minh họa hoặc bố cục ấn phẩm in ấn.
-- Collocations: graphic artist | graphic layout

# GRAMMAR
- Danh động từ V-ing sau giới từ (for applying)
-- Explanation: Sau giới từ trong cụm "for applying", động từ chuyển sang dạng V-ing để đóng vai trò như một danh từ chỉ hành động.
-- Example: Hello David, thank you for applying for our Senior Graphic Designer position at the agency.
-- SentenceId: s_listen_toeic_q3_029_1
- Câu bị động (is scheduled)
-- Explanation: Dạng bị động "is scheduled" đưa sự việc hoặc đối tượng được xử lý làm trọng tâm câu nhằm tạo giọng điệu khách quan, chuyên nghiệp.
-- Example: The interview is scheduled for next Wednesday at 10 AM via our online video conferencing link.
-- SentenceId: s_listen_toeic_q3_029_5

# TRANSCRIPT
[00:00.00] [[Recruiter]] Hello David, thank you for applying for our Senior Graphic Designer position at the agency.
:: Việt: Chào David, cảm ơn bạn đã ứng tuyển vị trí Thiết kế Đồ họa Cao cấp tại công ty.
:: IPA: /həˈloʊ ˈdeɪvɪd, θæŋk juː fɔːr əˈplaɪɪŋ fɔːr ˈaʊər ˈsiːnjər ˈɡræfɪk dɪˈzaɪnər pəˈzɪʃən æt ðə ˈeɪdʒənsi./

[00:06.80] [[David]] Hi! Thank you so much for reaching out, I'm really excited about your creative agency.
:: Việt: Chào chị! Cảm ơn chị đã liên hệ—tôi thực sự rất hứng thú với công ty thiết kế của mình.
:: IPA: /haɪ! θæŋk juː soʊ mʌtʃ fɔːr riːtʃɪŋ aʊt, aɪm ˈrɪli ɪkˈsaɪtəd əˈbaʊt jɔːr kriˈeɪtɪv ˈeɪdʒənsi./

[00:13.20] [[Recruiter]] We were very impressed with your background and would like to invite you for a virtual interview.
:: Việt: Chúng tôi rất ấn tượng với hồ sơ của bạn và muốn mời bạn tham gia một buổi phỏng vấn trực tuyến.
:: IPA: /wiː wɜːr ˈveri ˌɪmˈprest wɪð jɔːr ˈbækˌɡraʊnd ənd wʊd laɪk tuː ˌɪnˈvaɪt juː fɔːr ə ˈvɜːrtʃuəl ˈɪntərˌvjuː./

[00:20.80] [[David]] That is wonderful news! When does the team have time for the online interview?
:: Việt: Tin vui quá! Khi nào hội đồng tuyển dụng có lịch phỏng vấn trực tuyến vậy chị?
:: IPA: /ðæt ɪz ˈwʌndərfəl nuːz! wen dʌz ðə tiːm hæv taɪm fɔːr ðə ˈɔːnˌlaɪn ˈɪntərˌvjuː?/

[00:27.20] [[Recruiter]] The interview is scheduled for next Wednesday at 10 AM via our online video conferencing link.
:: Việt: Buổi phỏng vấn được lên lịch vào 10 giờ sáng Thứ Tư tuần tới thông qua liên kết họp video trực tuyến của chúng tôi.
:: IPA: /ði ˈɪntərˌvjuː ɪz ˈskedʒʊld fɔːr nekst ˈwenzdi æt ten ˌeɪ ˈem ˈvaɪə ˈaʊər ˈɔːnˌlaɪn ˈvɪdioʊ ˈkɑːnfrənsɪŋ lɪŋk./

[00:34.40] [[David]] Wednesday at ten in the morning fits my schedule well. Should I send anything ahead of time?
:: Việt: Sáng Thứ Tư lúc 10 giờ rất vừa lịch của tôi. Tôi có cần gửi trước tài liệu gì không?
:: IPA: /ˈwenzdi æt ten ɪn ðə ˈmɔːrnɪŋ fɪts maɪ ˈskedʒʊl wel. ʃʊd aɪ send ˈeniˌθɪŋ əˈhed ʌv taɪm?/

[00:42.00] [[Recruiter]] Please reply to this email by tomorrow evening to confirm your availability and submit your updated portfolio.
:: Việt: Vui lòng phản hồi email này trước chiều tối mai để xác nhận lịch tham gia và gửi kèm portfolio cập nhật của bạn.
:: IPA: /pliːz rɪˈplaɪ tuː ðɪs iˈmeɪl baɪ təˈmɑːˌroʊ ˈiːvnɪŋ tuː kənˈfɜːrm jɔːr əˌveɪləˈbɪləti ənd səbˈmɪt jɔːr əpˈdeɪtɪd pɔːrtˈfoʊliˌoʊ./

[00:49.60] [[David]] I will confirm by email tonight and attach my latest branding case studies.
:: Việt: Tối nay tôi sẽ trả lời email xác nhận và đính kèm các dự án thương hiệu mới nhất.
:: IPA: /aɪ wɪl kənˈfɜːrm baɪ iˈmeɪl təˈnaɪt ənd əˈtætʃ maɪ ˈleɪtəst brændɪŋ keɪs ˈstʌdiz./

# QUIZ
Q1: What position did David apply for?
* [ ] Marketing Manager
* [x] Senior Graphic Designer
* [ ] Enterprise Software Engineer
* [ ] Human Resources Coordinator
-- Explanation: Recruiter mentions that David applied for the "Senior Graphic Designer position."

Q2: What is David requested to do by tomorrow evening?
* [ ] Visit the office in person
* [ ] Complete an online test
* [x] Confirm availability and submit an updated portfolio
* [ ] Contact the senior hiring department director by phone next week
-- Explanation: The transcript explicitly states: "Please reply to this email by tomorrow evening to confirm your availability and submit your updated portfolio."

Q3: When is David's virtual interview scheduled to take place?
* [ ] Tomorrow evening at 6:00 PM
* [ ] This Friday afternoon at 2:00 PM
* [ ] Next Monday morning at 9:00 AM
* [x] Next Wednesday at 10:00 AM
-- Explanation: Recruiter states: "The interview is scheduled for next Wednesday at 10 AM via our online video conferencing link."`;

export const LESSON_Q3_030_MD = `---
id: listen_toeic_q3_030
title: "Commercial Property Lease & Office Space Inspection"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:56"
category: "TOEIC Part 3"
accent: "en-US"
tags: ["Real Estate", "Business", "Property"]
---

# VOCABULARY
- square feet /skwer fiːt/ (noun): feet vuông (đơn vị đo diện tích). E.g., The open-plan office space spans three thousand square feet.
-- Detail: Đơn vị đo diện tích sàn nhà ở phổ biến tại Mỹ và Anh tương đương diện tích hình vuông cạnh một foot.
-- Collocations: thousand square feet | measure in square feet
- realty /ˈriː.əl.ti/ (noun): bất động sản, địa ốc. E.g., Horizon Realty manages residential properties across the metro area.
-- Detail: Thuật ngữ trang trọng chỉ lĩnh vực kinh doanh môi giới bất động sản nhà ở và mặt bằng thương mại.
-- Collocations: commercial realty | realty firm
- commercial /kəˈmɜːr.ʃəl/ (adj): thuộc thương mại, kinh doanh. E.g., The bank approved a commercial loan for warehouse expansion.
-- Detail: Thuộc hoạt động giao thương kinh doanh, cho thuê mặt bằng hoặc quảng cáo truyền thông thương mại.
-- Collocations: commercial property | commercial flight
- square /skwer/ (noun): hình vuông. E.g., We bought two square frames for our family photos.
-- Detail: Hình vuông bốn cạnh bằng nhau hoặc quảng trường công cộng thoáng rộng giữa trung tâm thành phố.
-- Collocations: public square | main square

# GRAMMAR
- Câu hỏi gián tiếp / Mệnh đề danh ngữ (Indirect Question)
-- Explanation: Trong phần "Let me know if you would like to arrange a...", chủ ngữ đứng trước động từ theo trật tự câu trần thuật thay vì đảo trợ động từ như câu hỏi trực tiếp.
-- Example: Let me know if you would like to arrange a site walkthrough with the property owner this Friday.
-- SentenceId: s_listen_toeic_q3_030_7
- Lời đề nghị lịch sự với "Could you"
-- Explanation: Cấu trúc "Could you..." giúp câu yêu cầu, xin phép hoặc mời khách trở nên nhã nhặn và giàu tính hợp tác hơn hẳn câu mệnh lệnh.
-- Example: Hi Mark, glad you called. Could you remind me how large the layout is?
-- SentenceId: s_listen_toeic_q3_030_2

# TRANSCRIPT
[00:00.00] [[Mark]] Hello Ms. Jenkins, this is Mark from City Realty calling about the commercial suite on Fifth Avenue.
:: Việt: Chào cô Jenkins, tôi là Mark bên công ty bất động sản City Realty gọi về mặt bằng văn phòng tại Đại lộ Năm.
:: IPA: /həˈloʊ mɪz. ˈdʒeŋkənz, ðɪs ɪz mɑːrk frʌm ˈsɪti ˈriːəlˌtiː ˈkɔːlɪŋ əˈbaʊt ðə kəˈmɜːrʃəl swiːt ɑːn fɪfθ ˈævəˌnuː./

[00:07.60] [[Ms. Jenkins]] Hi Mark, glad you called. Could you remind me how large the layout is?
:: Việt: Chào Mark, may quá anh gọi. Anh nhắc giúp tôi diện tích mặt bằng đó rộng khoảng bao nhiêu?
:: IPA: /haɪ mɑːrk, ɡlæd juː kɔːld. kʊd juː riˈmaɪnd miː haʊ lɑːrdʒ ðə ˈleɪˌaʊt ɪz?/

[00:14.00] [[Mark]] The office space spans approximately two thousand square feet and features three private meeting rooms.
:: Việt: Văn phòng có diện tích khoảng 2.000 feet vuông và có sẵn ba phòng họp riêng.
:: IPA: /ði ˈɔːfɪs speɪs spænz əˈprɑːksəmətli tuː ˈθaʊzənd skwer fiːt ənd ˈfiːtʃərz θriː ˈpraɪvət ˈmiːtɪŋ ruːmz./

[00:20.80] [[Ms. Jenkins]] Three private conference rooms would work for client meetings. What utilities are rolled into the monthly lease?
:: Việt: Có ba phòng họp riêng rất hợp để tiếp khách hàng. Giá thuê hằng tháng đã bao gồm các dịch vụ nào chưa?
:: IPA: /θriː ˈpraɪvət ˈkɑːnfɚəns ruːmz wʊd wɜːrk fɔːr ˈklaɪənt ˈmiːtɪŋz. wʌt juˈtɪlətiz ɑːr roʊld ˈɪntu ðə ˈmʌnθli liːs?/

[00:28.40] [[Mark]] The monthly rent includes high-speed internet access and daily janitorial cleaning services.
:: Việt: Tiền thuê hàng tháng đã bao gồm internet tốc độ cao và dịch vụ vệ sinh dọn dẹp hàng ngày.
:: IPA: /ðə ˈmʌnθli rent ˌɪnˈkluːdz ˈhaɪˌspiːd ˈɪntərˌnet ˈækˌses ənd ˈdeɪli ˌdʒænɪˈtɔːriəl ˈkliːnɪŋ ˈsɜːrvəsəz./

[00:33.90] [[Ms. Jenkins]] Having internet and daily cleaning included keeps budgeting simple. When could we see the floor in person?
:: Việt: Bao gồm sẵn internet và vệ sinh hằng ngày giúp tính chi phí rất gọn. Khi nào chúng tôi qua xem trực tiếp được?
:: IPA: /ˈhævɪŋ ˈɪntərˌnet ənd ˈdeɪli ˈkliːnɪŋ ˌɪnˈkluːdɪd kiːps ˈbʌdʒɪtɪŋ ˈsɪmpəl. wen kʊd wiː siː ðə flɔːr ɪn ˈpɜːrsən?/

[00:41.50] [[Mark]] Let me know if you would like to arrange a site walkthrough with the property owner this Friday.
:: Việt: Hãy cho tôi biết nếu bà muốn sắp xếp một buổi đi tham quan thực tế cùng chủ sở hữu tòa nhà vào Thứ Sáu này.
:: IPA: /let miː noʊ ɪf juː wʊd laɪk tuː ərˈeɪndʒ ə saɪt ˈwɔːkθraʊ wɪð ðə ˈprɑːpərti ˈoʊnər ðɪs ˈfraɪdi./

[00:49.60] [[Ms. Jenkins]] Friday afternoon works well for my operations lead, please send over the calendar invite.
:: Việt: Chiều Thứ Sáu hợp lịch trưởng phòng vận hành của tôi, anh gửi giúp lời mời lịch hẹn nhé.
:: IPA: /ˈfraɪdi ˌæftərˈnuːn wɜːrks wel fɔːr maɪ ˌɑːpərˈeɪʃənz liːd, pliːz send ˈoʊvər ðə ˈkæləndər ˌɪnˈvaɪt./

# QUIZ
Q1: What is included in the monthly rent?
* [x] High-speed internet and daily cleaning services
* [ ] Parking passes for twenty cars
* [ ] Free office furniture supplies
* [ ] Standard electricity and municipal water utilities only
-- Explanation: The agent explains that "The monthly rent includes high-speed internet access and daily janitorial cleaning services."

Q2: What option does the agent propose for this Friday?
* [ ] Signing the lease contract
* [x] Arranging a site walkthrough with the owner
* [ ] Making an advance refundable security deposit payment
* [ ] Negotiating the rental price
-- Explanation: The transcript explicitly states: "Let me know if you would like to arrange a site walkthrough with the property owner this Friday."

Q3: What are the size and layout of the Fifth Avenue office space?
* [ ] Approximately 1,200 square feet with two offices
* [ ] Roughly 3,500 square feet across two floors
* [x] About 2,000 square feet with three private meeting rooms
* [ ] Nearly 5,000 usable square feet featuring an open landscaped rooftop terrace
-- Explanation: The realtor explains: "The office space spans approximately two thousand square feet and features three private meeting rooms."`;

export const LESSON_Q3_031_MD = `---
id: listen_toeic_q3_031
title: "Corporate Conference Keynote & Venue Direction"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:26"
category: "TOEIC Part 4"
accent: "en-US"
tags: ["Event", "Conference", "Business"]
---

# VOCABULARY
- keynote /ˈkiː.noʊt/ (noun): bài phát biểu chủ đạo/chính. E.g., The keynote address will be delivered by the industry CEO.
-- Detail: Bài phát biểu định hướng trọng tâm mở màn cho toàn bộ hội thảo lớn, thường do diễn giả uy tín trình bày.
-- Collocations: keynote speaker | deliver a keynote
- auditorium /ˌɑː.dəˈtɔːr.i.əm/ (noun): khán phòng, hội trường lớn. E.g., Attendees are requested to gather in the main auditorium.
-- Detail: Hội trường hoặc khán phòng quy mô lớn dùng để tổ chức diễn thuyết, trao bằng hay biểu diễn.
-- Collocations: main auditorium | packed auditorium
- badge /bædʒ/ (noun): thẻ đeo, huy hiệu sự kiện. E.g., Please wear your conference identification badge at all times.
-- Detail: Thẻ đeo in tên, chức danh hoặc mã vạch check-in để nhận diện khi tham dự hội nghị.
-- Collocations: name badge | conference badge
- attendees /əˌtenˈdiːz/ (noun): người tham dự (hội thảo, sự kiện). E.g., All conference attendees must wear their visitor badges.
-- Detail: Những người trực tiếp tham dự buổi hội thảo, khóa đào tạo hoặc sự kiện của doanh nghiệp.
-- Collocations: conference attendees | engaged attendees

# GRAMMAR
- Động từ nguyên mẫu chỉ mục đích (to collect)
-- Explanation: Cụm "to collect..." trả lời câu hỏi "để làm gì", giải thích mục tiêu trực tiếp của hành động được nêu ở mệnh đề chính.
-- Example: Please remember to collect your identification badge at the registration desk in the main lobby.
-- SentenceId: s_listen_toeic_q3_031_2
- Thì Tương lai đơn công bố kế hoạch (will begin)
-- Explanation: Dùng "will begin" để đưa ra cam kết hỗ trợ ngay lúc giao tiếp, công bố mốc vận hành tiếp theo hoặc nêu dự báo chắc chắn.
-- Example: Our keynote speech on AI innovation will begin promptly at nine AM in the central auditorium.
-- SentenceId: s_listen_toeic_q3_031_3

# TRANSCRIPT
[00:00.00] We welcome all attendees to opening day at the Global Tech Leadership Summit.
:: Việt: Chào mừng toàn thể khách tham dự đến với ngày khai mạc Hội nghị Thượng đỉnh Lãnh đạo Công nghệ Toàn cầu.
:: IPA: /wiː ˈwelkəm ɔːl əˈtenˈdiːz tuː ˈoʊpənɪŋ deɪ æt ðə ˈɡloʊbəl tek ˈliːdərˌʃɪp ˈsʌmət./

[00:05.80] Please remember to collect your identification badge at the registration desk in the main lobby.
:: Việt: Xin lưu ý nhận thẻ đeo nhận diện của bạn tại quầy đăng ký ở sảnh chính.
:: IPA: /pliːz rɪˈmembər tuː kəˈlekt jɔːr aɪˌdentəfəˈkeɪʃən bædʒ æt ðə ˌredʒɪˈstreɪʃən desk ɪn ðə meɪn ˈlɑːbi./

[00:12.40] Our keynote speech on AI innovation will begin promptly at nine AM in the central auditorium.
:: Việt: Bài phát biểu chủ đạo của chúng ta về đổi mới AI sẽ bắt đầu đúng 9 giờ sáng tại khán phòng trung tâm.
:: IPA: /ˈaʊər ˈkiːˌnoʊt spiːtʃ ɑːn ˌeɪ ˈaɪ ˌɪnəˈveɪʃən wɪl bɪˈɡɪn ˈprɑːmptli æt naɪn ˌeɪ ˈem ɪn ðə ˈsentrəl ˌɔːdəˈtɔːriəm./

[00:19.40] Complementary refreshments and networking sessions will follow immediately after the speech in Hall B.
:: Việt: Đồ ăn nhẹ miễn phí và các phiên kết nối giao lưu sẽ diễn ra ngay sau bài phát biểu tại Hội trường B.
:: IPA: /ˌkɑːmpləˈmentri rəˈfreʃmənts ənd ˈneˌtwɜːrkɪŋ ˈseʃənz wɪl ˈfɑːloʊ ˌɪˈmiːˌdiːətli ˈæftər ðə spiːtʃ ɪn hɔːl biː./

# QUIZ
Q1: Where should attendees collect their identification badges?
* [ ] In the central auditorium
* [ ] In Hall B
* [ ] Directly outside the main conference building street entrance
* [x] At the registration desk in the main lobby
-- Explanation: The speaker states: "Please remember to collect your identification badge at the registration desk in the main lobby."

Q2: What will happen in Hall B after the keynote speech?
* [x] Complementary refreshments and networking sessions
* [ ] Interactive executive panel discussion focusing on enterprise cybersecurity
* [ ] Product demonstration workshops
* [ ] The closing award ceremony
-- Explanation: The transcript explicitly mentions: "Complementary refreshments and networking sessions will follow immediately after the speech in Hall B."

Q3: When and where will the keynote speech on AI innovation begin?
* [ ] At 10:00 AM inside Exhibition Hall B
* [x] At 9:00 AM in the central auditorium
* [ ] At 8:30 AM near the main lobby stage
* [ ] At 1:00 PM on the conference mezzanine
-- Explanation: The speaker announces: "Our keynote speech on AI innovation will begin promptly at nine AM in the central auditorium."`;

export const LESSON_Q3_032_MD = `---
id: listen_toeic_q3_032
title: "Customs Clearance Delay & Tariff Compliance"
audio_url: "tts://en-AU"
level: "Intermediate"
duration: "00:55"
category: "TOEIC Part 3"
accent: "en-AU"
tags: ["Customs", "Trade", "Logistics"]
---

# VOCABULARY
- customs clearance /ˈkʌs.təmz ˈklɪr.əns/ (noun): sự thông quan hải quan. E.g., The shipment is held up pending customs clearance.
-- Detail: Thủ tục nộp tờ khai, kiểm hóa và hoàn tất thuế để lô hàng xuất nhập khẩu được phép thông quan.
-- Collocations: speed up customs clearance | pending customs clearance
- tariff /ˈtær.ɪf/ (noun): thuế xuất nhập khẩu, biểu thuế. E.g., New tariffs were applied to imported electronic components.
-- Detail: Biểu thuế xuất nhập khẩu đánh theo danh mục hàng hóa hoặc bảng giá cước điện theo khung giờ.
-- Collocations: import tariff | off-peak tariff
- cargo /ˈkɑːr.ɡoʊ/ (noun): hàng hóa vận chuyển. E.g., Intermodal cargo trains carry goods across continental trade routes.
-- Detail: Lô hàng hóa thương mại vận chuyển số lượng lớn qua đường biển, đường hàng không hoặc đường bộ.
-- Collocations: perishable cargo | cargo container
- shipment /ˈʃɪp.mənt/ (noun): lô hàng, sự giao hàng. E.g., The incoming shipment of raw materials has been delayed.
-- Detail: Lô hàng đóng kiện cụ thể đang được vận chuyển theo một mã vận đơn duy nhất từ kho đi đến nơi nhận.
-- Collocations: track your shipment | delay a shipment

# GRAMMAR
- Câu bị động (is currently held)
-- Explanation: Dạng bị động "is currently held" đưa sự việc hoặc đối tượng được xử lý làm trọng tâm câu nhằm tạo giọng điệu khách quan, chuyên nghiệp.
-- Example: Your shipment from South Korea is currently held up at the port pending customs clearance inspection.
-- SentenceId: s_listen_toeic_q3_032_3
- Thì Hiện tại tiếp diễn (is holding)
-- Explanation: Cụm "is holding" diễn tả hoạt động đang diễn ra ngay tại thời điểm nói hoặc kế hoạch sắp triển khai gần có lịch trình cụ thể.
-- Example: Held up? Which customs form is holding the container back?
-- SentenceId: s_listen_toeic_q3_032_4

# TRANSCRIPT
[00:00.00] [[Clara]] Good morning Mr. Vance, this is Clara from Apex Customs Brokerage calling about your inbound cargo container.
:: Việt: Chào buổi sáng ông Vance, tôi là Clara từ công ty môi giới hải quan Apex gọi về lô hàng container nhập khẩu của ông.
:: IPA: /ɡʊd ˈmɔːnɪŋ ˈmɪstə. væns, ðɪs ɪz ˈklærə frʌm ˈeɪˌpeks ˈkʌstəmz ˈbrəʊkərɪdʒ ˈkɔːlɪŋ əˈbaʊt jɔː ˌɪnˈbaʊnd ˈkɑːˌɡəʊ kənˈteɪnə./

[00:07.60] [[Mr. Vance]] Hi Clara, has our shipment already cleared port entry, or did something stall it?
:: Việt: Chào Clara, lô hàng của chúng tôi đã thông quan qua cảng chưa, hay có vấn đề gì làm chậm vậy?
:: IPA: /haɪ ˈklærə, hæz ˈaʊə ˈʃɪpmənt ɔːlˈredi klɪəd pɔːt ˈentri, ɔː dɪd ˈsʌmθɪŋ stɔːl ɪt?/

[00:13.60] [[Clara]] Your shipment from South Korea is currently held up at the port pending customs clearance inspection.
:: Việt: Lô hàng của ông từ Hàn Quốc hiện đang bị giữ lại tại cảng để chờ kiểm tra thông quan hải quan.
:: IPA: /jɔː ˈʃɪpmənt frʌm saʊθ ˌkɔːˈriːə ɪz ˈkɜːrəntli held ʌp æt ðə pɔːt ˈpendɪŋ ˈkʌstəmz ˈklɪrəns ˌɪnˈspekʃən./

[00:20.80] [[Mr. Vance]] Held up? Which customs form is holding the container back?
:: Việt: Bị giữ lại sao? Cơ quan hải quan đang yêu cầu bổ sung chứng từ nào vậy cô?
:: IPA: /held ʌp? wɪtʃ ˈkʌstəmz fɔːm ɪz ˈhəʊldɪŋ ðə kənˈteɪnə bæk?/

[00:25.50] [[Clara]] Customs officials require an updated Certificate of Origin to verify the applicable tariff rates.
:: Việt: Cán bộ hải quan yêu cầu Giấy chứng nhận xuất xứ (C/O) cập nhật để xác minh mức thuế suất áp dụng.
:: IPA: /ˈkʌstəmz əˈfɪʃəlz ˌriːˈkwaɪə æn əpˈdeɪtɪd səˈtɪfɪkət ʌv ˈɔːrədʒən tuː ˈverəˌfaɪ ði ˈæpləkəbəl ˈterəf reɪts./

[00:31.90] [[Mr. Vance]] A Certificate of Origin, let me get our supplier on the line. How fast do you need it signed?
:: Việt: Giấy chứng nhận xuất xứ à—để tôi liên hệ nhà cung cấp ngay. Bên cô cần bản ký trong bao lâu?
:: IPA: /ə səˈtɪfɪkət ʌv ˈɔːrədʒən, let miː ɡet ˈaʊə səˈplaɪə ɒn ðə laɪn. haʊ fæst duː juː niːd ɪt saɪnd?/

[00:40.00] [[Clara]] Please email the signed document to our office today so we can release the goods without penalty.
:: Việt: Vui lòng gửi email tài liệu đã ký cho văn phòng chúng tôi trong hôm nay để chúng tôi có thể giải phóng hàng mà không bị phạt.
:: IPA: /pliːz iˈmeɪl ðə saɪnd ˈdɒkjəment tuː ˈaʊə ˈɔːfɪs təˈdeɪ səʊ wiː kæn riˈliːs ðə ɡʊdz wɪˈθaʊt ˈpenəlti./

[00:47.60] [[Mr. Vance]] We will email the signed PDF within two hours so storage penalties stay off our bill.
:: Việt: Chúng tôi sẽ gửi bản PDF có chữ ký trong vòng hai tiếng để không bị tính phí lưu kho phạt.
:: IPA: /wiː wɪl iˈmeɪl ðə saɪnd ˌpiː ˌdiː ˈef wɪˈðɪn tuː ˈaʊəz səʊ ˈstɔːrədʒ ˈpenəltiz steɪ ɔːf ˈaʊə bɪl./

# QUIZ
Q1: Why is the cargo container currently held up at the port?
* [ ] Bad weather conditions
* [ ] Minor external damage discovered to the shipping container seal
* [x] Pending customs clearance inspection
* [ ] Unpaid freight charges
-- Explanation: The broker mentions that the shipment is "currently held up at the port pending customs clearance inspection."

Q2: What document do customs officials require?
* [ ] A bill of lading
* [ ] A signed original commercial freight packing list
* [ ] A marine insurance policy
* [x] An updated Certificate of Origin
-- Explanation: The transcript explicitly states: "Customs officials require an updated Certificate of Origin."

Q3: Why does Clara ask Mr. Vance to email the signed Certificate of Origin today?
* [x] So the broker can release the goods without penalty
* [ ] To reschedule the vessel's return voyage next week
* [ ] To claim a refund on domestic trucking costs
* [ ] To insure the container prior to marine transit
-- Explanation: Clara explains: "Please email the signed document to our office today so we can release the goods without penalty."`;

export const LESSON_Q3_033_MD = `---
id: listen_toeic_q3_033
title: "Bill of Lading & Freight Forwarding Instructions"
audio_url: "tts://en-GB"
level: "Intermediate"
duration: "00:56"
category: "TOEIC Part 3"
accent: "en-GB"
tags: ["Logistics", "Trade", "Shipping"]
---

# VOCABULARY
- bill of lading /bɪl əv ˈleɪ.dɪŋ/ (noun): vận đơn đường biển (B/L). E.g., The bill of lading acts as a receipt of goods shipped.
-- Detail: Vận đơn hàng hải hoặc vận tải quốc tế chứng nhận quyền sở hữu hàng hóa gửi qua hãng tàu.
-- Collocations: original bill of lading | sign the bill of lading
- freight forwarder /freɪt ˈfɔːr.wɚ.dɚ/ (noun): công ty giao nhận vận tải. E.g., Our freight forwarder arranged the sea transport.
-- Detail: Đơn vị dịch vụ trung gian lo thủ tục đặt chỗ tàu, khai báo hải quan và điều phối giao nhận quốc tế.
-- Collocations: reliable freight forwarder | contact our freight forwarder
- shipping /ˈʃɪp.ɪŋ/ (noun): vận chuyển hàng hóa. E.g., Please double-check customs invoices before international shipping.
-- Detail: Hoạt động vận chuyển giao hàng đường bộ, đường biển hoặc cước phí giao hàng tính trên đơn.
-- Collocations: free shipping | shipping address
- discrepancy /dɪˈskrep.ən.si/ (noun): sự sai lệch, khác biệt số liệu. E.g., The internal audit detected an accounting discrepancy in inventory logs.
-- Detail: Khoảng chênh lệch bất thường giữa số liệu sổ sách kế toán hoặc số lượng kiểm kho thực tế.
-- Collocations: billing discrepancy | resolve a discrepancy

# GRAMMAR
- Lời đề nghị lịch sự với "could you"
-- Explanation: Cấu trúc "could you..." giúp câu yêu cầu, xin phép hoặc mời khách trở nên nhã nhặn và giàu tính hợp tác hơn hẳn câu mệnh lệnh.
-- Example: Jason, could you pull up the draft shipping documents for our upcoming export to Germany?
-- SentenceId: s_listen_toeic_q3_033_1
- Danh động từ V-ing sau giới từ (of lading)
-- Explanation: Sau giới từ trong cụm "of lading", động từ chuyển sang dạng V-ing để đóng vai trò như một danh từ chỉ hành động.
-- Example: I noticed a discrepancy in the weight listed on the draft bill of lading compared to our packing list.
-- SentenceId: s_listen_toeic_q3_033_3

# TRANSCRIPT
[00:00.00] [[Coordinator]] Jason, could you pull up the draft shipping documents for our upcoming export to Germany?
:: Việt: Jason ơi, cậu mở giúp bộ chứng từ xuất khẩu nháp cho chuyến hàng sang Đức sắp tới nhé?
:: IPA: /ˈdʒeɪsən, kʊd juː pʊl ʌp ðə dræft ˈʃɪpɪŋ ˈdɒkjəmənts fɔː ˈaʊə ˈʌpˌkʌmɪŋ ˈekspɔːt tuː ˈdʒɜːməni?/

[00:06.80] [[Jason]] I have the folder open now, did everything look accurate on the customs set?
:: Việt: Tôi mở tệp rồi đây, bộ hồ sơ hải quan đã khớp số liệu hết cả chưa?
:: IPA: /aɪ hæv ðə ˈfəʊldə ˈəʊpən naʊ, dɪd ˈevriˌθɪŋ lʊk ˈækjərət ɒn ðə ˈkʌstəmz set?/

[00:12.80] [[Coordinator]] I noticed a discrepancy in the weight listed on the draft bill of lading compared to our packing list.
:: Việt: Tôi nhận thấy có sự sai lệch về trọng lượng ghi trên vận đơn bản thảo so với phiếu đóng gói (packing list) của chúng ta.
:: IPA: /aɪ ˈnəʊtəst ə dɪˈskrepənsi ɪn ðə weɪt ˈlɪstəd ɒn ðə dræft bɪl ʌv ˈleɪdɪŋ kəmˈpeəd tuː ˈaʊə ˈpækɪŋ lɪst./

[00:21.30] [[Jason]] Wait, really? What mismatch popped up between the two weight sheets?
:: Việt: Khoan, thật sao? Hai bảng khai khối lượng đang lệch nhau ở con số nào thế?
:: IPA: /weɪt, ˈrɪli? wʌt ˌmɪsˈmætʃ pɒpt ʌp bɪˈtwiːn ðə tuː weɪt ʃiːts?/

[00:26.40] [[Coordinator]] The bill of lading states twelve metric tons, whereas our actual net weight is fourteen metric tons.
:: Việt: Vận đơn ghi 12 tấn, trong khi trọng lượng tịnh thực tế của chúng ta là 14 tấn.
:: IPA: /ðə bɪl ʌv ˈleɪdɪŋ steɪts twelv ˈmetrɪk tʌnz, weˈræz ˈaʊə ˈæktʃəwəl net weɪt ɪz ˈfɔːˈtiːn ˈmetrɪk tʌnz./

[00:34.00] [[Jason]] Two whole tons off could trigger a port hold! Who handles changing the master manifest?
:: Việt: Lệch hẳn hai tấn thế có thể bị giữ hàng ở cảng mất! Ai phụ trách sửa vận đơn gốc vậy?
:: IPA: /tuː həʊl tʌnz ɔːf kʊd ˈtrɪɡə ə pɔːt həʊld! huː ˈhændəlz tʃeɪndʒɪŋ ðə ˈmæstə ˈmænəˌfest?/

[00:40.80] [[Coordinator]] Please contact the freight forwarder immediately to correct this error before the vessel departs on Friday.
:: Việt: Vui lòng liên hệ với bên giao nhận vận tải ngay lập tức để sửa lỗi này trước khi tàu khởi hành vào Thứ Sáu.
:: IPA: /pliːz ˈkɒnˌtækt ðə freɪt ˈfɔːwədə ˌɪˈmiːˌdiːətli tuː kərˈekt ðɪs ˈerə bɪˈfɔː ðə ˈvesəl dɪˈpɑːts ɒn ˈfraɪdi./

[00:48.00] [[Jason]] I will call our freight agent right after this call so it is corrected long before Friday.
:: Việt: Tôi gọi ngay cho đại lý giao nhận sau cuộc họp này để họ sửa sớm trước Thứ Sáu.
:: IPA: /aɪ wɪl kɔːl ˈaʊə freɪt ˈeɪdʒənt raɪt ˈæftə ðɪs kɔːl səʊ ɪt ɪz kərˈektɪd lɔːŋ bɪˈfɔː ˈfraɪdi./

# QUIZ
Q1: What discrepancy was found in the draft shipping documents?
* [ ] Wrong consignee name
* [x] Difference in weight between the bill of lading and packing list
* [ ] Incorrect port of destination
* [ ] Missing insurance coverage details
-- Explanation: The speaker noticed "a discrepancy in the weight listed on the draft bill of lading compared to our packing list."

Q2: What is the actual net weight of the shipment?
* [ ] 10 metric tons
* [ ] 12 metric tons
* [x] 14 metric tons
* [ ] 20 metric tons
-- Explanation: The transcript explicitly states: "whereas our actual net weight is fourteen metric tons."

Q3: By when must the freight forwarder correct the shipping document discrepancy?
* [ ] Before customs officers inspect the crate today
* [ ] Within three business days after port unloading
* [ ] At least two weeks before final invoice payment
* [x] Before the cargo vessel departs on Friday
-- Explanation: The speaker urges: "Please contact the freight forwarder immediately to correct this error before the vessel departs on Friday."`;

export const LESSON_Q3_034_MD = `---
id: listen_toeic_q3_034
title: "Incoterms Negotiation & CIF vs. FOB Terms"
audio_url: "tts://en-AU"
level: "Intermediate"
duration: "00:56"
category: "TOEIC Part 3"
accent: "en-AU"
tags: ["Trade", "Incoterms", "Contract"]
---

# VOCABULARY
- premium /ˈpriː.mi.əm/ (noun): phí bảo hiểm. E.g., Under CIF terms, the seller pays the insurance premium.
-- Detail: Mức phí đóng định kỳ để duy trì hiệu lực bảo hiểm; dưới dạng tính từ nghĩa là chất lượng thượng hạng.
-- Collocations: insurance premium | premium tier
- update /ˈʌp.deɪt/ (noun): bản cập nhật mới. E.g., Software engineers rolled out a critical security update.
-- Detail: Thông tin tình hình mới nhất hoặc bản cập nhật tính năng, bản vá an toàn cho hệ thống.
-- Collocations: status update | install an update
- contract /ˈkɑːn.trækt/ (noun): hợp đồng. E.g., Legal counsel reviewed the vendor contract before signing.
-- Detail: Bản giao kèo văn bản xác lập rõ quyền lợi, trách nhiệm, thanh toán và thời hạn giữa hai bên.
-- Collocations: sign a contract | extend a contract
- insurance /ɪnˈʃʊr.əns/ (noun): bảo hiểm. E.g., Please bring your health insurance card.
-- Detail: Hợp đồng chuyển giao rủi ro tài chính trước tai nạn, ốm đau, hư hỏng hàng hóa hay hỏa hoạn.
-- Collocations: health insurance | travel insurance

# GRAMMAR
- Liên từ tương phản / nhượng bộ (However)
-- Explanation: Từ nối "However" liên kết hai ý có tính đối chiếu hoặc phương án thay thế, giúp câu giao tiếp mạch lạc và sắc nét hơn.
-- Example: However, we agreed to switch to CIF terms so that our logistics team can maintain control over shipping schedules.
-- SentenceId: s_listen_toeic_q3_034_5
- Danh động từ V-ing sau giới từ (before invoicing)
-- Explanation: Sau giới từ trong cụm "before invoicing", động từ chuyển sang dạng V-ing để đóng vai trò như một danh từ chỉ hành động.
-- Example: Clean and transparent, I will send finance the updated CIF rate sheet before invoicing.
-- SentenceId: s_listen_toeic_q3_034_8

# TRANSCRIPT
[00:00.00] [[Tessa]] Victor, we just wrapped up the contract negotiations with our distributor in Japan.
:: Việt: Victor, nhóm mình vừa chốt xong buổi đàm phán hợp đồng với nhà phân phối tại Nhật Bản.
:: IPA: /ˈvɪktə, wiː dʒʌst ræpt ʌp ðə ˈkɒnˌtrækt nəˌɡəʊʃiˈeɪʃənz wɪð ˈaʊə dɪˈstrɪbjətə ɪn dʒəˈpæn./

[00:06.00] [[Victor]] Great news, Tessa! Did we end up keeping their preferred shipping terms or adjusting them?
:: Việt: Tin tốt quá Tessa! Cuối cùng mình giữ nguyên điều kiện giao nhận phía bạn đề xuất hay có điều chỉnh gì?
:: IPA: /ɡreɪt nuːz, ˈtesə! dɪd wiː end ʌp ˈkiːpɪŋ ðeə prəˈfɜːd ˈʃɪpɪŋ tɜːmz ɔː əˈdʒʌstɪŋ ðem?/

[00:12.80] [[Tessa]] They originally requested FOB terms, meaning they would handle ocean freight and marine insurance arrangements.
:: Việt: Ban đầu họ yêu cầu điều khoản FOB, nghĩa là họ sẽ tự thu xếp vận tải đường biển và bảo hiểm hàng hải.
:: IPA: /ðeɪ ərˈɪdʒənəli rɪˈkwestɪd fɔːb tɜːmz, ˈmiːnɪŋ ðeɪ wʊd ˈhændəl ˈəʊʃən freɪt ənd mərˈiːn ˌɪnˈʃʊrəns ərˈeɪndʒmənts./

[00:19.60] [[Victor]] Under FOB, we wouldn't see container handoffs until port departure. Did they agree to revise it?
:: Việt: Theo điều kiện FOB thì mình khó kiểm soát lịch tàu rời cảng. Phía đối tác có đồng ý đổi không?
:: IPA: /ˈʌndə fɔːb, wiː ˈwʊdənt siː kənˈteɪnə ˈhænˌdɔːfs ənˈtɪl pɔːt dɪˈpɑːtʃə. dɪd ðeɪ əˈɡriː tuː rɪˈvaɪz ɪt?/

[00:26.80] [[Tessa]] However, we agreed to switch to CIF terms so that our logistics team can maintain control over shipping schedules.
:: Việt: Tuy nhiên, chúng ta đã đồng ý chuyển sang điều khoản CIF để đội ngũ logistics của chúng ta có thể kiểm soát lịch trình vận chuyển.
:: IPA: /ˌhaʊˈevə, wiː əˈɡriːd tuː swɪtʃ tuː ˌsiː aɪ ˈef tɜːmz səʊ ðæt ˈaʊə ləˈdʒɪstɪks tiːm kæn meɪnˈteɪn kənˈtrəʊl ˈəʊvə ˈʃɪpɪŋ ˈskedʒʊlz./

[00:35.30] [[Victor]] Switching to CIF gives us much better control! How are we billing those extra transport costs?
:: Việt: Chuyển sang CIF giúp mình chủ động hẳn! Vậy chi phí bảo hiểm và cước tàu sẽ hạch toán ra sao?
:: IPA: /swɪtʃɪŋ tuː ˌsiː ˌaɪ ˈef ɡɪvz ʌs mʌtʃ ˈbetə kənˈtrəʊl! haʊ ɑː wiː bɪlɪŋ ðəʊz ˈekstrə trænˈspɔːt kɒsts?/

[00:42.50] [[Tessa]] We will include the insurance premium and ocean freight costs directly into the final commercial invoice.
:: Việt: Chúng ta sẽ tính phí bảo hiểm và cước phí vận tải biển trực tiếp vào hóa đơn thương mại cuối cùng.
:: IPA: /wiː wɪl ˌɪnˈkluːd ði ˌɪnˈʃʊrəns ˈpriːmiəm ənd ˈəʊʃən freɪt kɒsts dərˈektli ˈɪntu ðə ˈfaɪnəl kəˈmɜːʃəl ˈɪnvɔɪs./

[00:49.70] [[Victor]] Clean and transparent, I will send finance the updated CIF rate sheet before invoicing.
:: Việt: Rõ ràng minh bạch đấy, tôi sẽ chuyển bảng cước CIF mới cho phòng tài chính trước khi xuất hóa đơn.
:: IPA: /kliːn ənd trænˈsperənt, aɪ wɪl send ˈfaɪnæns ðə əpˈdeɪtɪd ˌsiː ˌaɪ ˈef reɪt ʃiːt bɪˈfɔː ˈɪnvɔɪsɪŋ./

# QUIZ
Q1: What Incoterms did the Japanese distributor originally request?
* [x] FOB (Free On Board)
* [ ] EXW (Ex Works)
* [ ] CIF (Cost, Insurance, and Freight)
* [ ] DDP (Delivered Duty Paid)
-- Explanation: The manager explains that "They originally requested FOB terms."

Q2: Why did the company agree to switch to CIF terms?
* [ ] To reduce the total sale price
* [x] To maintain control over shipping schedules
* [ ] To avoid paying export taxes
* [ ] Because the overseas buyer lacked a valid municipal import trading license
-- Explanation: The transcript explicitly states: "we agreed to switch to CIF terms so that our logistics team can maintain control over shipping schedules."

Q3: How will marine insurance and ocean freight costs be billed under CIF terms?
* [ ] They will be waived as a first-order promotion
* [ ] The Japanese regional distributor will pay the maritime freight carrier directly
* [x] They will be included directly in the final commercial invoice
* [ ] They will be split equally at the destination port
-- Explanation: Tessa notes: "We will include the insurance premium and ocean freight costs directly into the final commercial invoice."`;

export const LESSON_Q3_035_MD = `---
id: listen_toeic_q3_035
title: "Port Congestion & Container Terminal Surcharge"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:28"
category: "TOEIC Part 4"
accent: "en-US"
tags: ["Shipping", "Logistics", "Port"]
---

# VOCABULARY
- congestion /kənˈdʒes.tʃən/ (noun): sự ùn tắc, tắc nghẽn (cảng/giao thông). E.g., Heavy port congestion delayed vessel unloading by four days.
-- Detail: Sự ùn tắc tàu thuyền tại cảng biển, mật độ xe cộ quá tải hay nghẽn lưu lượng mạng.
-- Collocations: port congestion | ease congestion
- surcharge /ˈsɜːr.tʃɑːrdʒ/ (noun): phụ phí. E.g., A peak season surcharge will be added to ocean freight rates.
-- Detail: Khoản phụ phí thu thêm ngoài giá cơ bản cho giao hàng quá khổ, nhiên liệu hay giờ cao điểm.
-- Collocations: fuel surcharge | weekend surcharge
- regional /ˈriː.dʒən.əl/ (adj): thuộc khu vực, vùng. E.g., Our regional distribution warehouse supplies twelve nearby stores.
-- Detail: Phạm vi phục vụ theo từng vùng địa lý hoặc văn phòng điều phối cấp khu vực.
-- Collocations: regional hub | regional manager
- clients /ˈklaɪ.ənts/ (noun): khách hàng (dịch vụ chuyên nghiệp). E.g., Our consulting team meets international clients every Tuesday.
-- Detail: Tập khách hàng hoặc doanh nghiệp ký hợp đồng sử dụng dịch vụ chuyên sâu dài hạn.
-- Collocations: corporate clients | retain clients

# GRAMMAR
- Thì Hiện tại hoàn thành (has released)
-- Explanation: Cụm "has released" kết nối hành động đã hoàn tất hoặc mới diễn ra với tác động và kết quả hiện hữu ngay tại thời điểm nói.
-- Example: Pacific Cargo Lines has released an urgent port operations advisory for all regional shipping clients.
-- SentenceId: s_listen_toeic_q3_035_1
- Cụm chỉ nguyên nhân / kết quả (Due to)
-- Explanation: Từ nối "Due to" dẫn giải trực tiếp nguyên nhân khách quan hoặc mục đích của hành động chính, giúp thông điệp rõ ràng hơn.
-- Example: Due to severe port congestion at the West Coast terminal, vessel wait times have increased significantly.
-- SentenceId: s_listen_toeic_q3_035_2

# TRANSCRIPT
[00:00.00] Pacific Cargo Lines has released an urgent port operations advisory for all regional shipping clients.
:: Việt: Hãng vận tải Pacific Cargo Lines vừa ban hành thông báo điều hành cảng khẩn cấp tới toàn bộ khách hàng khu vực.
:: IPA: /pəˈsɪfɪk ˈkɑːrˌɡoʊ laɪnz hæz riˈliːst æn ˈɜːrdʒənt pɔːrt ˌɑːpərˈeɪʃənz ædˈvaɪzəri fɔːr ɔːl ˈriːdʒənəl ˈʃɪpɪŋ ˈklaɪənts./

[00:06.60] Due to severe port congestion at the West Coast terminal, vessel wait times have increased significantly.
:: Việt: Do tình trạng ùn tắc nghiêm trọng tại cảng bờ Tây, thời gian chờ của tàu đã tăng lên đáng kể.
:: IPA: /duː tuː səˈvɪr pɔːrt kənˈdʒestʃən æt ðə west koʊst ˈtɜːrmənəl, ˈvesəl weɪt taɪmz hæv ˌɪnˈkriːst sɪɡˈnɪfɪkəntli./

[00:13.60] Consequently, a temporary congestion surcharge of two hundred dollars per container will take effect on August 1st.
:: Việt: Do đó, khoản phụ phí ùn tắc tạm thời là 200 đô la cho mỗi container sẽ có hiệu lực từ ngày 1 tháng 8.
:: IPA: /ˈkɑːnsəkwəntli, ə ˈtempərˌeri kənˈdʒestʃən sərˈtʃɑːrdʒ ʌv tuː ˈhʌndrəd ˈdɑːlərz pɜːr kənˈteɪnər wɪl teɪk ɪˈfekt ɑːn ˈɑːɡəst fɜːrst./

[00:21.00] We encourage shippers to reroute urgent shipments through alternative ports on the Gulf Coast.
:: Việt: Chúng tôi khuyến khích các chủ hàng chuyển hướng các lô hàng gấp qua các cảng thay thế ở Vùng vịnh.
:: IPA: /wiː enˈkɜːrɪdʒ ˈʃɪpərz tuː riˈruːt ˈɜːrdʒənt ˈʃɪpmənts θruː ɔːlˈtɜːrnətɪv pɔːrts ɑːn ðə ɡʌlf koʊst./

# QUIZ
Q1: What is causing increased vessel wait times on the West Coast?
* [ ] Labor strikes by dock workers
* [ ] Severe tropical ocean storms developing across the Pacific freight lane
* [ ] Fuel shortages for cargo ships
* [x] Severe port congestion at the terminal
-- Explanation: The notice cites "severe port congestion at the West Coast terminal" as the reason for wait times.

Q2: How much is the temporary surcharge per container?
* [x] $200
* [ ] $100
* [ ] $150
* [ ] $500
-- Explanation: The transcript explicitly mentions: "a temporary congestion surcharge of two hundred dollars per container will take effect."

Q3: What are shippers encouraged to do to avoid West Coast terminal delays?
* [ ] Hold inventory in West Coast warehouses until September
* [x] Reroute urgent shipments through Gulf Coast ports
* [ ] Switch to overnight air cargo for bulky pallets
* [ ] Wait for port workers to clear the backlog next month
-- Explanation: The notice advises: "We encourage shippers to reroute urgent shipments through alternative ports on the Gulf Coast."`;

export const LESSON_Q3_036_MD = `---
id: listen_toeic_q3_036
title: "Letter of Credit Verification & Payment Guarantee"
audio_url: "tts://en-GB"
level: "Intermediate"
duration: "00:59"
category: "TOEIC Part 3"
accent: "en-GB"
tags: ["Finance", "Trade", "Banking"]
---

# VOCABULARY
- Letter of Credit /ˈlet.ɚ əv ˈkred.ɪt/ (noun): thư tín dụng (L/C). E.g., Payment will be released upon presentation of valid documents under the Letter of Credit.
-- Detail: Thư bảo lãnh thanh toán do ngân hàng phát hành trong xuất nhập khẩu để bảo vệ quyền lợi hai bên.
-- Collocations: irrevocable letter of credit | open a letter of credit
- discrepancy /dɪˈskrep.ən.si/ (noun): sự bất đồng, sai lệch trong chứng từ. E.g., Any discrepancy in document dates can cause payment delays.
-- Detail: Khoảng chênh lệch bất thường giữa số liệu sổ sách kế toán hoặc số lượng kiểm kho thực tế.
-- Collocations: billing discrepancy | resolve a discrepancy
- international /ˌɪn.t̬ɚˈnæʃ.ən.əl/ (adj): quốc tế. E.g., We handle international customs clearance for export shipments.
-- Detail: Liên quan đến hợp tác, đi lại hoặc tiêu chuẩn áp dụng chung giữa nhiều quốc gia trên thế giới.
-- Collocations: international terminal | international standard
- shipping /ˈʃɪp.ɪŋ/ (noun): vận chuyển hàng hóa. E.g., Please double-check customs invoices before international shipping.
-- Detail: Hoạt động vận chuyển giao hàng đường bộ, đường biển hoặc cước phí giao hàng tính trên đơn.
-- Collocations: free shipping | shipping address

# GRAMMAR
- Mệnh đề quan hệ rút gọn (documents submitted by)
-- Explanation: Cụm phân từ "documents submitted by" lược bỏ đại từ quan hệ ("which/who + be") giúp câu văn hành chính hoặc mô tả trở nên súc tích hơn.
-- Example: We received the shipping documents submitted by your seller, but our audit revealed two minor discrepancies.
-- SentenceId: s_listen_toeic_q3_036_3
- Danh động từ V-ing sau giới từ (of lading)
-- Explanation: Sau giới từ trong cụm "of lading", động từ chuyển sang dạng V-ing để đóng vai trò như một danh từ chỉ hành động.
-- Example: Specifically, the bill of lading shipment date is two days past the latest shipment date specified in the letter of credit.
-- SentenceId: s_listen_toeic_q3_036_5

# TRANSCRIPT
[00:00.00] [[Officer]] Good morning, Ms. Chen. This is Liam from International Trade Operations calling about your irrevocable Letter of Credit.
:: Việt: Chào buổi sáng bà Chen, tôi là Liam từ Bộ phận Thương mại Quốc tế gọi về Thư tín dụng không thể hủy ngang của bà.
:: IPA: /ɡʊd ˈmɔːnɪŋ, mɪz. tʃen. ðɪs ɪz ˈliːəm frʌm ˌɪntəˈnæʃənəl treɪd ˌɒpərˈeɪʃənz ˈkɔːlɪŋ əˈbaʊt jɔː ˌɪˈrevəkəbəl ˈletə ʌv ˈkredət./

[00:08.10] [[Ms. Chen]] Hi Liam, thanks for the update. Did our seller's bank forward the clean export documents?
:: Việt: Chào Liam, cảm ơn đã báo tin. Ngân hàng bên bán đã chuyển đủ bộ chứng từ hợp lệ sang chưa?
:: IPA: /haɪ ˈliːəm, θæŋks fɔː ðə əpˈdeɪt. dɪd ˈaʊə ˈseləz bæŋk ˈfɔːwəd ðə kliːn ˈekspɔːt ˈdɒkjəmənts?/

[00:14.90] [[Officer]] We received the shipping documents submitted by your seller, but our audit revealed two minor discrepancies.
:: Việt: Chúng tôi đã nhận được bộ chứng từ vận chuyển do bên bán của bà nộp, nhưng kiểm toán của chúng tôi phát hiện hai điểm sai lệch nhỏ.
:: IPA: /wiː rəˈsiːvd ðə ˈʃɪpɪŋ ˈdɒkjəmənts səbˈmɪtɪd baɪ jɔː ˈselə, bʌt ˈaʊə ˈɔːdɪt rɪˈviːld tuː ˈmaɪnə dɪˈskrepənsiz./

[00:22.10] [[Ms. Chen]] Discrepancies? Which fields on the documents did not line up with our credit terms?
:: Việt: Sai lệch sao? Những mục nào trên chứng từ không khớp với điều khoản tín dụng vậy?
:: IPA: /dɪˈskrepənsiz? wɪtʃ fiːldz ɒn ðə ˈdɒkjəmənts dɪd nɒt laɪn ʌp wɪð ˈaʊə ˈkredət tɜːmz?/

[00:28.50] [[Officer]] Specifically, the bill of lading shipment date is two days past the latest shipment date specified in the letter of credit.
:: Việt: Cụ thể, ngày xếp hàng trên vận đơn trễ hai ngày so với ngày xếp hàng muộn nhất được quy định trong L/C.
:: IPA: /spəˈsɪfɪkli, ðə bɪl ʌv ˈleɪdɪŋ ˈʃɪpmənt deɪt ɪz tuː deɪz pæst ðə ˈleɪtəst ˈʃɪpmənt deɪt ˈspesəˌfaɪd ɪn ðə el siː./

[00:37.80] [[Ms. Chen]] Our exporter did run into vessel delays that week. Can our company still clear payment today?
:: Việt: Tuần đó bên xuất khẩu gặp sự cố tàu trễ chuyến thật. Công ty tôi hôm nay vẫn giải ngân thanh toán được chứ?
:: IPA: /ˈaʊə ekˈspɔːtə dɪd rʌn ˈɪntu ˈvesəl dɪˈleɪz ðæt wiːk. kæn ˈaʊə ˈkʌmpəˌniː stɪl klɪə ˈpeɪmənt təˈdeɪ?/

[00:45.00] [[Officer]] To process the payment, we require an official waiver authorization from your company by 3 PM today.
:: Việt: Để tiến hành thanh toán, chúng tôi cần văn bản xác nhận chấp nhận sai lệch chính thức từ công ty bà trước 3 giờ chiều nay.
:: IPA: /tuː ˈprɒˌses ðə ˈpeɪmənt, wiː ˌriːˈkwaɪə æn əˈfɪʃəl ˈweɪvə ˌɔːθərəˈzeɪʃən frʌm jɔː ˈkʌmpəˌniː baɪ θriː ˌpiː ˈem təˈdeɪ./

[00:52.60] [[Ms. Chen]] Understood. I will sign the discrepancy waiver and email it back well before three.
:: Việt: Tôi đã rõ. Tôi sẽ ký giấy chấp nhận sai lệch và gửi email lại sớm trước 3 giờ chiều.
:: IPA: /ˌʌndəˈstʊd. aɪ wɪl saɪn ðə dɪˈskrepənsi ˈweɪvə ənd iˈmeɪl ɪt bæk wel bɪˈfɔː θriː./

# QUIZ
Q1: What issue did the bank's audit reveal in the submitted documents?
* [ ] The total invoice amount was incorrect
* [ ] The overseas seller's commercial corporate bank clearing account was suddenly closed without advance notice
* [x] Two minor discrepancies, including a late shipment date on the bill of lading
* [ ] Missing marine insurance coverage
-- Explanation: The banker explains that "our audit revealed two minor discrepancies... the bill of lading shipment date is two days past."

Q2: What is required from Ms. Chen's company to process the payment?
* [ ] A cash deposit of 10%
* [ ] A new commercial invoice
* [ ] Immediate formal cancellation of the underlying international purchase contract
* [x] An official waiver authorization by 3 PM today
-- Explanation: The transcript explicitly states: "we require an official waiver authorization from your company by 3 PM today."

Q3: What specific timing discrepancy was flagged on the bill of lading?
* [x] The shipment date was two days past the latest letter of credit date
* [ ] The vessel arrived three days ahead of the customs window
* [ ] The seller omitted the port of discharge on the form
* [ ] The insurance policy expired one day before loading
-- Explanation: The speaker specifies: "the bill of lading shipment date is two days past the latest shipment date specified in the letter of credit."`;

export const LESSON_Q3_037_MD = `---
id: listen_toeic_q3_037
title: "Commercial Loan Application & Credit Risk Assessment"
audio_url: "tts://en-AU"
level: "Intermediate"
duration: "00:54"
category: "TOEIC Part 3"
accent: "en-AU"
tags: ["Banking", "Finance", "Credit"]
---

# VOCABULARY
- collateral /kəˈlæt̬.ɚ.əl/ (noun): tài sản thế chấp. E.g., Real estate properties are frequently used as loan collateral.
-- Detail: Tài sản bảo đảm có giá trị pháp lý mà bên vay thế chấp cho tổ chức tín dụng khi nhận khoản vay.
-- Collocations: real estate collateral | require collateral
- commercial /kəˈmɜːr.ʃəl/ (adj): thuộc thương mại, kinh doanh. E.g., The bank approved a commercial loan for warehouse expansion.
-- Detail: Thuộc hoạt động giao thương kinh doanh, cho thuê mặt bằng hoặc quảng cáo truyền thông thương mại.
-- Collocations: commercial property | commercial flight
- underwriting /ˈʌn.dɚˌraɪ.tɪŋ/ (noun): thẩm định bảo hiểm / bảo lãnh phát hành. E.g., Automated underwriting tools speed up insurance claim reviews.
-- Detail: Nghiệp vụ thẩm định hồ sơ rủi ro của khách hàng để định mức phí bảo hiểm hoặc bảo lãnh phát hành vốn.
-- Collocations: underwriting review | loan underwriting
- expansion /ɪkˈspæn.ʃən/ (noun): sự mở rộng. E.g., The retail expansion plan will begin next quarter.
-- Detail: Kế hoạch mở rộng quy mô sản xuất, mở thêm chi nhánh cửa hàng hoặc vươn ra thị trường mới.
-- Collocations: market expansion | warehouse expansion

# GRAMMAR
- Câu bị động (is signed)
-- Explanation: Dạng bị động "is signed" đưa sự việc hoặc đối tượng được xử lý làm trọng tâm câu nhằm tạo giọng điệu khách quan, chuyên nghiệp.
-- Example: Encouraging to hear! Is anything else needed before the facility agreement is signed?
-- SentenceId: s_listen_toeic_q3_037_4
- Liên từ tương phản / nhượng bộ (While)
-- Explanation: Từ nối "While" liên kết hai ý có tính đối chiếu hoặc phương án thay thế, giúp câu giao tiếp mạch lạc và sắc nét hơn.
-- Example: While your cash flow projections look strong, final approval is subject to an independent appraisal of the collateral.
-- SentenceId: s_listen_toeic_q3_037_5

# TRANSCRIPT
[00:00.00] [[Advisor]] Good morning, Mr. Harrison. I'm calling from Corporate Lending Services about your commercial loan request.
:: Việt: Chào buổi sáng ông Harrison, tôi gọi từ Dịch vụ Tín dụng Doanh nghiệp về hồ sơ vay thương mại của ông.
:: IPA: /ɡʊd ˈmɔːnɪŋ, ˈmɪstə. ˈherɪsən. aɪm ˈkɔːlɪŋ frʌm ˈkɔːpərət ˈlendɪŋ ˈsɜːvəsəz əˈbaʊt jɔː kəˈmɜːʃəl ləʊn rɪˈkwest./

[00:06.80] [[Mr. Harrison]] Hello! Has the credit team had a chance to look over our latest expansion projections?
:: Việt: Xin chào! Hội đồng tín dụng đã xem qua kế hoạch mở rộng và báo cáo dòng tiền mới nhất của chúng tôi chưa?
:: IPA: /həˈləʊ! hæz ðə ˈkredət tiːm hæd ə tʃæns tuː lʊk ˈəʊvə ˈaʊə ˈleɪtəst ɪkˈspænʃən prəˈdʒekʃənz?/

[00:13.60] [[Advisor]] Our underwriting committee has reviewed your business expansion plan and preliminary financial statements.
:: Việt: Ủy ban thẩm định của chúng tôi đã xem xét kế hoạch mở rộng kinh doanh và báo cáo tài chính sơ bộ của ông.
:: IPA: /ˈaʊə ˈʌndəˈraɪtɪŋ kəˈmɪti hæz riˈvjuːd jɔː ˈbɪznəs ɪkˈspænʃən plæn ənd prɪˈlɪməˌneri fəˈnænʃəl ˈsteɪtmənts./

[00:19.60] [[Mr. Harrison]] Encouraging to hear! Is anything else needed before the facility agreement is signed?
:: Việt: Nghe khả quan quá! Có cần bổ sung hồ sơ gì nữa trước khi ký hợp đồng hạn mức không?
:: IPA: /enˈkɜːrɪdʒɪŋ tuː hiːr! ɪz ˈeniˌθɪŋ els niːdɪd bɪˈfɔː ðə fəˈsɪlɪti əˈɡriːmənt ɪz saɪnd?/

[00:25.60] [[Advisor]] While your cash flow projections look strong, final approval is subject to an independent appraisal of the collateral.
:: Việt: Mặc dù dự báo dòng tiền của ông rất khả quan, việc phê duyệt cuối cùng vẫn phụ thuộc vào kết quả thẩm định tài sản thế chấp độc lập.
:: IPA: /waɪl jɔː kæʃ fləʊ prəˈdʒekʃənz lʊk strɔːŋ, ˈfaɪnəl əˈpruːvəl ɪz səbˈdʒekt tuː æn ˌɪndɪˈpendənt əˈpreɪzəl ʌv ðə kəˈlætərəl./

[00:33.70] [[Mr. Harrison]] Makes complete sense. Which property records do you need from our office by Thursday?
:: Việt: Hoàn toàn hợp lý. Bên anh cần chúng tôi nộp giấy tờ bất động sản nào trước Thứ Năm?
:: IPA: /meɪks kəmˈpliːt sens. wɪtʃ ˈprɒpəti rəˈkɔːdz duː juː niːd frʌm ˈaʊə ˈɔːfɪs baɪ ˈθɜːzˌdeɪ?/

[00:40.10] [[Advisor]] Please submit the property title deeds to our branch office by Thursday to complete the credit assessment.
:: Việt: Vui lòng nộp giấy chứng nhận quyền sở hữu tài sản cho văn phòng chi nhánh của chúng tôi trước Thứ Năm để hoàn tất đánh giá tín dụng.
:: IPA: /pliːz səbˈmɪt ðə ˈprɒpəti ˈtaɪtəl diːdz tuː ˈaʊə bræntʃ ˈɔːfɪs baɪ ˈθɜːzˌdeɪ tuː kəmˈpliːt ðə ˈkredət əˈsesmənt./

[00:47.70] [[Mr. Harrison]] I will deliver the notarized title deeds to your branch tomorrow morning.
:: Việt: Sáng mai tôi sẽ mang bản công chứng giấy chứng nhận quyền sử dụng đất tới chi nhánh ngay.
:: IPA: /aɪ wɪl dɪˈlɪvə ðə ˈnəʊtəˌraɪzd ˈtaɪtəl diːdz tuː jɔː bræntʃ təˈmɒˌrəʊ ˈmɔːnɪŋ./

# QUIZ
Q1: What is final approval of the loan subject to?
* [ ] A higher interest rate agreement
* [x] An independent appraisal of the collateral
* [ ] A formal written personal financial guarantee from majority shareholders
* [ ] An extension of the business plan
-- Explanation: Advisor notes that "final approval is subject to an independent appraisal of the collateral."

Q2: What document must Mr. Harrison submit by Thursday?
* [ ] Tax return receipts
* [ ] Bank account statements
* [x] Property title deeds
* [ ] Employee payroll records
-- Explanation: The transcript explicitly states: "Please submit the property title deeds to our branch office by Thursday."

Q3: What condition must be met before approval?
* [ ] Approval by the municipal trade council
* [ ] Full payment of outstanding corporate taxes
* [ ] A unanimous vote by all shareholders
* [x] An independent appraisal of the collateral
-- Explanation: The transcript explains: "While your cash flow projections look strong, final approval is subject to an independent appraisal of the collateral.".`;

export const LESSON_Q3_038_MD = `---
id: listen_toeic_q3_038
title: "Quarterly Earnings Report & Dividend Announcement"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:30"
category: "TOEIC Part 4"
accent: "en-US"
tags: ["Investment", "Corporate Finance", "Stocks"]
---

# VOCABULARY
- dividend /ˈdɪv.ə.dend/ (noun): cổ tức (tiền chia cho cổ đông). E.g., Board members approved a quarterly dividend payout to common shareholders.
-- Detail: Phần lợi nhuận sau thuế được công ty cổ phần trích chia đều định kỳ cho các cổ đông nắm giữ cổ phiếu.
-- Collocations: quarterly dividend | pay a dividend
- payout /ˈpeɪ.aʊt/ (noun): khoản tiền chi trả. E.g., The dividend payout ratio remains consistent with last year's guidance.
-- Detail: Khoản tiền chi trả bảo hiểm, cổ tức hoặc tiền hoa hồng thanh toán cho người thụ hưởng.
-- Collocations: insurance payout | weekly payout
- shareholders /ˈʃerˌhoʊl.dɚz/ (noun): các cổ đông. E.g., The CEO briefed shareholders on annual dividend growth.
-- Detail: Tập thể các cổ đông góp vốn cùng hưởng cổ tức và theo dõi báo cáo kết quả kinh doanh.
-- Collocations: brief shareholders | return to shareholders
- present /prɪˈzent/ (verb): trình bày, thuyết trình. E.g., Directors will present quarterly revenue targets at nine o clock.
-- Detail: Trình bày báo cáo chuyên môn trước hội đồng; dạng tính từ chỉ sự có mặt ở thời điểm hiện tại.
-- Collocations: present the findings | at present

# GRAMMAR
- Danh động từ V-ing sau giới từ (for tuning)
-- Explanation: Sau giới từ trong cụm "for tuning", động từ chuyển sang dạng V-ing để đóng vai trò như một danh từ chỉ hành động.
-- Example: Thank you for tuning into our Q2 financial results webcast for shareholders and analysts.
-- SentenceId: s_listen_toeic_q3_038_1
- Thì Tương lai đơn công bố kế hoạch (will be)
-- Explanation: Dùng "will be" để đưa ra cam kết hỗ trợ ngay lúc giao tiếp, công bố mốc vận hành tiếp theo hoặc nêu dự báo chắc chắn.
-- Example: The dividend will be payable on August 20th to all shareholders registered as of the record date of August 5th.
-- SentenceId: s_listen_toeic_q3_038_4

# TRANSCRIPT
[00:00.00] Thank you for tuning into our Q2 financial results webcast for shareholders and analysts.
:: Việt: Cảm ơn quý cổ đông và chuyên viên phân tích đã theo dõi buổi công bố kết quả tài chính Quý 2.
:: IPA: /θæŋk juː fɔːr ˈtuːnɪŋ ˈɪntu ˈaʊər ˌkjuː ˈtuː fəˈnænʃəl rɪˈzʌlts ˈwebˌkæst fɔːr ˈʃerˌhoʊldərz ənd ˈænəlɪsts./

[00:06.20] Driven by strong profit margins, the board of directors has declared a cash dividend of fifty cents per share.
:: Việt: Nhờ tỷ suất lợi nhuận đạt mức cao, Hội đồng quản trị đã tuyên bố chia cổ tức bằng tiền mặt 50 cent cho mỗi cổ phiếu.
:: IPA: /ˈdrɪvən baɪ strɔːŋ ˈprɑːfət ˈmɑːrdʒənz, ðə bɔːrd ʌv dərˈektərz hæz dɪˈklerd ə kæʃ ˈdɪvɪˌdend ʌv ˈfɪfti sents pɜːr ʃer./

[00:14.40] This payout represents a ten percent increase compared to the dividend distributed during the previous quarter.
:: Việt: Khoản chi trả này đại diện cho mức tăng 10% so với đợt cổ tức được phân phối trong quý trước.
:: IPA: /ðɪs ˈpeɪˌaʊt ˌreprɪˈzents ə ten pərˈsent ˌɪnˈkriːs kəmˈperd tuː ðə ˈdɪvɪˌdend dɪˈstrɪbjətəd ˈdʊrɪŋ ðə ˈpriːviəs ˈkwɔːrtər./

[00:21.40] The dividend will be payable on August 20th to all shareholders registered as of the record date of August 5th.
:: Việt: Cổ tức sẽ được thanh toán vào ngày 20 tháng 8 cho tất cả cổ đông đăng ký tính đến ngày chốt danh sách là ngày 5 tháng 8.
:: IPA: /ðə ˈdɪvɪˌdend wɪl biː ˈpeɪəbəl ɑːn ˈɑːɡəst ˈtwentiəθ tuː ɔːl ˈʃerˌhoʊldərz ˈredʒɪstərd æz ʌv ðə rəˈkɔːrd deɪt ʌv ˈɑːɡəst fɪfθ./

# QUIZ
Q1: How much is the declared cash dividend per share?
* [x] 50 cents
* [ ] 20 cents
* [ ] $1.00
* [ ] $1.50
-- Explanation: The speaker explicitly announces "a cash dividend of fifty cents per share."

Q2: When is the record date for registered shareholders to qualify for the dividend?
* [ ] July 31st
* [x] August 5th
* [ ] August 20th
* [ ] End of the month
-- Explanation: The transcript states that the dividend is for shareholders "registered as of the record date of August 5th."

Q3: How does the newly declared cash dividend compare to the previous quarter?
* [ ] It remains unchanged at forty cents per share
* [ ] It reflects an additional five percent special annual dividend distribution bonus
* [x] It represents a ten percent increase over last quarter
* [ ] It is payable exclusively in new common stock
-- Explanation: The presenter notes: "This payout represents a ten percent increase compared to the dividend distributed during the previous quarter."`;

export const LESSON_Q3_039_MD = `---
id: listen_toeic_q3_039
title: "Mutual Fund Asset Allocation & Risk Diversification"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:50"
category: "TOEIC Part 3"
accent: "en-US"
tags: ["Investment", "Wealth", "Portfolio"]
---

# VOCABULARY
- yield /jiːld/ (noun / verb): lợi suất, sinh lời. E.g., High-yield corporate bonds offer attractive interest rates but carry higher credit risk.
-- Detail: Tỷ suất sinh lời hằng năm từ trái phiếu, cổ tức hoặc sản lượng thu hoạch đạt được trên mỗi lô.
-- Collocations: bond yield | high yield
- volatility /ˌvɑː.ləˈtɪl.ə.ti/ (noun): biến động giá (thị trường). E.g., Government securities shield capital during periods of equity market volatility.
-- Detail: Mức độ biến động tăng giảm thất thường khó lường của tỷ giá ngoại tệ, chứng khoán hoặc giá năng lượng.
-- Collocations: market volatility | price volatility
- portfolio /pɔːrtˈfoʊ.li.oʊ/ (noun): hồ sơ năng lực, các sản phẩm đã làm. E.g., Designers should submit a link to their online portfolio.
-- Detail: Bộ hồ sơ tổng hợp các dự án thiết kế tiêu biểu hoặc danh mục tài sản chứng khoán đầu tư.
-- Collocations: design portfolio | investment portfolio
- strategy /ˈstræt.ə.dʒi/ (noun): chiến lược. E.g., We need a solid Q3 marketing strategy.
-- Detail: Kế hoạch hành động dài hạn xác định lộ trình ưu tiên nguồn lực để đạt mục tiêu cạnh tranh.
-- Collocations: growth strategy | long-term strategy

# GRAMMAR
- Danh động từ V-ing sau giới từ (for coming)
-- Explanation: Sau giới từ trong cụm "for coming", động từ chuyển sang dạng V-ing để đóng vai trò như một danh từ chỉ hành động.
-- Example: Thanks for coming in today, Ms. Gable, shall we review your annual investment portfolio together?
-- SentenceId: s_listen_toeic_q3_039_1
- Liên từ tương phản / nhượng bộ (while)
-- Explanation: Từ nối "while" liên kết hai ý có tính đối chiếu hoặc phương án thay thế, giúp câu giao tiếp mạch lạc và sắc nét hơn.
-- Example: This strategy ensures steady dividend yield while preserving your principal investment over the long term.
-- SentenceId: s_listen_toeic_q3_039_7

# TRANSCRIPT
[00:00.00] [[Advisor]] Thanks for coming in today, Ms. Gable, shall we review your annual investment portfolio together?
:: Việt: Cảm ơn bà Gable đã ghé văn phòng hôm nay, chúng ta cùng rà soát danh mục đầu tư hằng năm nhé?
:: IPA: /θæŋks fɔːr ˈkʌmɪŋ ɪn təˈdeɪ, mɪz. ˈɡeɪbəl, ʃæl wiː ˌriːˈvjuː jɔːr ˈænjuəl ˌɪnˈvestmənt pɔːrtˈfoʊliˌoʊ təˈɡeðər?/

[00:06.40] [[Ms. Gable]] Please do! With central banks changing borrowing rates, should I tweak my asset mix?
:: Việt: Rất sẵn lòng! Gần đây lãi suất biến động liên tục nên tôi có cần chỉnh lại tỷ trọng tài sản không?
:: IPA: /pliːz duː! wɪð ˈsentrəl bæŋks tʃeɪndʒɪŋ ˈbɔːroʊɪŋ reɪts, ʃʊd aɪ twiːk maɪ ˈæˌset mɪks?/

[00:12.80] [[Advisor]] Given recent interest rate adjustments, I recommend rebalancing your current mutual fund holdings.
:: Việt: Dựa trên những điều chỉnh lãi suất gần đây, tôi đề xuất tái cơ cấu các khoản nắm giữ quỹ tương hỗ hiện tại của bà.
:: IPA: /ˈɡɪvən ˈriːsənt ˈɪntrəst reɪt əˈdʒʌstmənts, aɪ ˌrekəˈmend riˈbælənsɪŋ jɔːr ˈkɜːrənt ˈmjuːtʃuəl fʌnd ˈhoʊldɪŋz./

[00:18.80] [[Ms. Gable]] What allocation shift are you suggesting so my capital handles swings better?
:: Việt: Anh đề xuất điều chỉnh phân bổ cụ thể ra sao để vốn của tôi bớt rung lắc hơn?
:: IPA: /wʌt ˌæləˈkeɪʃən ʃɪft ɑːr juː səˈdʒestɪŋ soʊ maɪ ˈkæpətəl ˈhændəlz swɪŋz ˈbetər?/

[00:24.30] [[Advisor]] Shifting fifteen percent of your capital from growth equities into fixed-income bonds will reduce overall portfolio volatility.
:: Việt: Việc chuyển 15% vốn từ cổ phiếu tăng trưởng sang trái phiếu có thu nhập cố định sẽ giúp giảm biến động tổng thể của danh mục.
:: IPA: /ˈʃɪftɪŋ fɪfˈtiːn pərˈsent ʌv jɔːr ˈkæpətəl frʌm ɡroʊθ ˈekwətiz ˈɪntu fɪkst ˈɪnˌkʌm bɑːndz wɪl rəˈduːs ˈoʊvərˌɔːl pɔːrtˈfoʊliˌoʊ ˌvɑːləˈtɪləti./

[00:31.90] [[Ms. Gable]] Moving fifteen percent into fixed-income bonds sounds steady. Will my dividend income hold up?
:: Việt: Chuyển 15% sang trái phiếu thu nhập cố định nghe an toàn đấy. Cổ tức có giữ ổn định được không?
:: IPA: /ˈmuːvɪŋ fɪfˈtiːn pərˈsent ˈɪntu fɪkst ˈɪnˌkʌm bɑːndz saʊndz ˈstedi. wɪl maɪ ˈdɪvɪˌdend ˈɪnˌkʌm hoʊld ʌp?/

[00:38.30] [[Advisor]] This strategy ensures steady dividend yield while preserving your principal investment over the long term.
:: Việt: Chiến lược này đảm bảo tỷ suất cổ tức ổn định trong khi bảo toàn vốn đầu tư ban đầu của bà trong dài hạn.
:: IPA: /ðɪs ˈstrætədʒi enˈʃʊrz ˈstedi ˈdɪvɪˌdend jiːld waɪl prəˈzɜːrvɪŋ jɔːr ˈprɪnsəpəl ˌɪnˈvestmənt ˈoʊvər ðə lɔːŋ tɜːrm./

[00:45.10] [[Ms. Gable]] I appreciate the clear breakdown, let's approve that fifteen-percent rebalance today.
:: Việt: Cảm ơn phân tích rất rõ ràng, hôm nay chúng ta duyệt phương án tái cơ cấu 15% đó luôn nhé.
:: IPA: /aɪ əˈpriːʃiˌeɪt ðə klɪr ˈbreɪkˌdaʊn, lets əˈpruːv ðæt fɪfˈtiːn pərˈsent ˌriːˈbæləns təˈdeɪ./

# QUIZ
Q1: What recommendation does the advisor make regarding Ms. Gable's portfolio?
* [ ] Sell all equity holdings immediately
* [ ] Invest allocated client retirement savings exclusively in diversified foreign commercial real estate holdings
* [ ] Close the mutual fund account
* [x] Rebalance funds by shifting 15% from growth equities into fixed-income bonds
-- Explanation: The advisor explicitly recommends "rebalancing your current mutual fund holdings... Shifting fifteen percent of your capital... into fixed-income bonds."

Q2: What is the primary benefit of the suggested rebalancing strategy?
* [x] Reducing portfolio volatility while preserving principal capital
* [ ] Eliminating income taxes completely
* [ ] Guaranteeing consistent double-digit annual equity capital portfolio growth
* [ ] Avoiding account maintenance fees
-- Explanation: The transcript states that the shift "will reduce overall portfolio volatility... while preserving your principal investment."

Q3: What market factor prompted the advisor to recommend rebalancing Ms. Gable's portfolio?
* [ ] Anticipated corporate capital-gains tax increases
* [x] Recent adjustments in interest rates
* [ ] An upcoming penalty on growth stock dividends
* [ ] A merger involving the primary fund manager
-- Explanation: The advisor explains: "Given recent interest rate adjustments, I recommend rebalancing your current mutual fund holdings."`;

export const LESSON_Q3_040_MD = `---
id: listen_toeic_q3_040
title: "Corporate Venture Capital & Series B Funding Round"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:53"
category: "TOEIC Part 3"
accent: "en-US"
tags: ["Investment", "Startup", "Finance"]
---

# VOCABULARY
- valuation /ˌvæl.juˈeɪ.ʃən/ (noun): định giá công ty/tài sản. E.g., The startup achieved a hundred-million-dollar valuation after Series B.
-- Detail: Kết quả ước định tổng giá trị kinh tế hiện tại của doanh nghiệp hoặc bất động sản trước thương vụ gọi vốn.
-- Collocations: pre-money valuation | company valuation
- capital injection /ˈkæp.ə.t̬əl ɪnˈdʒek.ʃən/ (noun): nguồn vốn bơm bổ sung. E.g., The capital injection will accelerate international market expansion.
-- Detail: Đợt bơm vốn cổ phần hoặc vốn lưu động mới để giải quyết thanh khoản hoặc thúc đẩy tăng trưởng.
-- Collocations: major capital injection | approve a capital injection
- announce /əˈnaʊns/ (verb): thông báo chính thức. E.g., Management will announce the updated schedule tomorrow morning.
-- Detail: Công bố công khai một quyết định, lịch trình hoặc tin tức quan trọng với nhân viên hoặc khách hàng.
-- Collocations: officially announce | announce the launch
- horizon /həˈraɪ.zən/ (noun): tầm nhìn, chân trời. E.g., New renewable projects are on our investment horizon.
-- Detail: Đường chân trời nơi bầu trời và mặt biển dường như chạm nhau; nghĩa bóng là tầm nhìn tương lai.
-- Collocations: on the horizon | broaden your horizon

# GRAMMAR
- Câu bị động (is closed)
-- Explanation: Dạng bị động "is closed" đưa sự việc hoặc đối tượng được xử lý làm trọng tâm câu nhằm tạo giọng điệu khách quan, chuyên nghiệp.
-- Example: We just signed the final wires, I can officially announce our Series B funding round is closed!
-- SentenceId: s_listen_toeic_q3_040_1
- Cấu trúc plan to + V0 (plan to expand)
-- Explanation: Động từ chỉ mong muốn/sở thích trong "plan to expand" kết hợp trực tiếp với động từ nguyên mẫu có "to" để nêu dự định hoặc thói quen yêu thích.
-- Example: We also plan to expand our sales presence across the European market over the next eighteen months.
-- SentenceId: s_listen_toeic_q3_040_7

# TRANSCRIPT
[00:00.00] [[Founder]] We just signed the final wires, I can officially announce our Series B funding round is closed!
:: Việt: Chúng ta vừa ký xong lệnh chuyển khoản cuối, tôi chính thức công bố vòng gọi vốn Series B đã khép lại!
:: IPA: /wiː dʒʌst saɪnd ðə ˈfaɪnəl ˈwaɪərz, aɪ kæn əˈfɪʃəli əˈnaʊns ˈaʊər ˈsɪriz biː ˈfʌndɪŋ raʊnd ɪz kloʊzd!/

[00:07.20] [[Investor]] Congratulations! What total amount did the syndicate finalize, and at what valuation?
:: Việt: Chúc mừng nhé! Cuối cùng nhóm quỹ đầu tư chốt tổng mức huy động và định giá bao nhiêu vậy?
:: IPA: /kənˌɡrætʃuˈleɪʃnz! wʌt ˈtoʊtəl əˈmaʊnt dɪd ðə ˈsɪndəkət ˈfaɪnəˌlaɪz, ənd æt wʌt væljuˈeɪʃən?/

[00:12.70] [[Founder]] We raised twenty-five million dollars led by Horizon Venture Partners at a pre-money valuation of eighty million.
:: Việt: Chúng tôi đã huy động được 25 triệu đô la do Horizon Venture Partners dẫn đầu với mức định giá trước khi gọi vốn là 80 triệu.
:: IPA: /wiː reɪzd ˈtwentiˌfaɪv ˈmɪljən ˈdɑːlərz led baɪ hərˈaɪzən ˈventʃər ˈpɑːrtnərz æt ə priː ˈmʌni væljuˈeɪʃən ʌv ˈeɪti ˈmɪljən./

[00:20.30] [[Investor]] Twenty-five million with Horizon Partners leading is a huge milestone. How is that fresh capital earmarked?
:: Việt: Huy động 25 triệu đô do Horizon Partners dẫn dắt là cột mốc lớn đấy. Nguồn vốn mới sẽ dồn vào mảng nào?
:: IPA: /ˈtwenti faɪv ˈmɪljən wɪð hərˈaɪzən ˈpɑːrtnərz ˈliːdɪŋ ɪz ə hjuːdʒ ˈmaɪlstoʊn. haʊ ɪz ðæt freʃ ˈkæpətəl ˈɪrˌmɑːrkt?/

[00:27.50] [[Founder]] This capital injection will primarily fund research and development for our autonomous software algorithms.
:: Việt: Nguồn vốn bơm bổ sung này sẽ chủ yếu tài trợ cho việc nghiên cứu và phát triển các thuật toán phần mềm tự hành của chúng tôi.
:: IPA: /ðɪs ˈkæpətəl ˌɪnˈdʒekʃən wɪl praɪˈmerəli fʌnd riˈsɜːrtʃ ənd dɪˈveləpmənt fɔːr ˈaʊər ɔːˈtɑːnəməs ˈsɔːfˌtwer ˈælɡərˌɪðəmz./

[00:33.90] [[Investor]] Investing heavily in autonomous R&D makes total sense. Any international expansion plans this year?
:: Việt: Tập trung cho nghiên cứu phát triển thuật toán tự hành chuẩn bài quá. Năm nay mình có kế hoạch mở rộng quốc tế không?
:: IPA: /ˌɪnˈvestɪŋ ˈhevəli ɪn ɔːˈtɑːnəməs ˌɑːr ənd ˈdiː meɪks ˈtoʊtəl sens. ˈeni ˌɪntərˈnæʃənəl ɪkˈspænʃən plænz ðɪs jɪr?/

[00:40.30] [[Founder]] We also plan to expand our sales presence across the European market over the next eighteen months.
:: Việt: Chúng tôi cũng dự định mở rộng sự hiện diện bán hàng trên khắp thị trường Châu Âu trong 18 tháng tới.
:: IPA: /wiː ˈɔːlsoʊ plæn tuː ɪkˈspænd ˈaʊər seɪlz ˈprezəns əˈkrɔːs ðə ˌjʊrəˈpiːən ˈmɑːrkət ˈoʊvər ðə nekst eɪˈtiːn mʌnθs./

[00:47.90] [[Investor]] Exciting roadmap, let's schedule our European hiring kickoff meeting early next week.
:: Việt: Lộ trình quá hào hứng—đầu tuần sau mình xếp lịch họp khởi động tuyển dụng tại châu Âu nhé.
:: IPA: /ɪkˈsaɪtɪŋ ˈrəʊdˌmæp, lets ˈskedʒʊl ˈaʊər ˌjʊrəˈpiːən ˈhaɪrɪŋ ˈkɪˌkɔːf ˈmiːtɪŋ ˈɜːrli nekst wiːk./

# QUIZ
Q1: How much capital was raised in the Series B funding round?
* [ ] $15 million
* [ ] $20 million
* [x] $25 million
* [ ] $80 million
-- Explanation: Founder announces: "We raised twenty-five million dollars led by Horizon Venture Partners."

Q2: What will the new capital injection primarily fund?
* [ ] Executive salary increases
* [ ] Acquiring a local competitor
* [ ] Constructing a modernized regional corporate administrative headquarters complex
* [x] Research and development for autonomous software algorithms
-- Explanation: The transcript explicitly states: "This capital injection will primarily fund research and development for our autonomous software algorithms."

Q3: What geographic expansion is planned over the next eighteen months?
* [x] Expanding the company's sales presence across Europe
* [ ] Opening two hardware manufacturing plants in Asia
* [ ] Acquiring competing analytics startups in Canada
* [ ] Listing newly issued corporate shares publicly on a major European stock exchange
-- Explanation: Founder states: "We also plan to expand our sales presence across the European market over the next eighteen months."`;

export const LESSON_Q3_041_MD = `---
id: listen_toeic_q3_041
title: "M&A Acquisition Due Diligence & Financial Audit"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:55"
category: "TOEIC Part 3"
accent: "en-US"
tags: ["Corporate Finance", "M&A", "Audit"]
---

# VOCABULARY
- due diligence /duː ˈdɪl.ə.dʒəns/ (noun): thẩm định toàn diện (pháp lý/tài chính). E.g., Conducting thorough due diligence minimizes post-acquisition risks.
-- Detail: Quy trình điều tra thẩm định kỹ lưỡng về pháp lý, tài chính và vận hành trước thương vụ đầu tư.
-- Collocations: conduct due diligence | financial due diligence
- liability /ˌlaɪ.əˈbɪl.ə.ti/ (noun): khoản nợ phải trả, nghĩa vụ tài chính. E.g., Please review the term "liability" before the next business update.
-- Detail: Trách nhiệm pháp lý phải bồi thường thiệt hại hoặc một khoản nợ đơn lẻ cần thanh toán.
-- Collocations: legal liability | limited liability
- executive /ɪɡˈzek.jə.tɪv/ (adj / noun): cấp quản lý, điều hành. E.g., The executive board will join the call at 2 PM.
-- Detail: Cấp lãnh đạo điều hành cấp cao hoặc phòng nghỉ, hạng dịch vụ dành riêng cho giới doanh nhân.
-- Collocations: senior executive | executive lounge
- update /ˈʌp.deɪt/ (noun): bản cập nhật mới. E.g., Software engineers rolled out a critical security update.
-- Detail: Thông tin tình hình mới nhất hoặc bản cập nhật tính năng, bản vá an toàn cho hệ thống.
-- Collocations: status update | install an update

# GRAMMAR
- Câu bị động (is verified)
-- Explanation: Dạng bị động "is verified" đưa sự việc hoặc đối tượng được xử lý làm trọng tâm câu nhằm tạo giọng điệu khách quan, chuyên nghiệp.
-- Example: While overall revenue growth is verified, we uncovered two million dollars in undisclosed contingent liabilities.
-- SentenceId: s_listen_toeic_q3_041_5
- Động từ khuyết thiếu chỉ nghĩa vụ / lời khuyên (Should)
-- Explanation: Cụm "Should we" dùng "Should" để nêu khuyến nghị hợp lý, nhắc nhở quy định bắt buộc hoặc bày tỏ nhu cầu cần thiết.
-- Example: An indemnity clause protects us well against surprises. Should we raise it before Friday's signing call?
-- SentenceId: s_listen_toeic_q3_041_6

# TRANSCRIPT
[00:00.00] [[Analyst]] We need a quick executive update on the ongoing financial due diligence for Project Titan.
:: Việt: Nhóm cần cập nhật nhanh với ban điều hành về thẩm định tài chính cho Dự án Titan.
:: IPA: /wiː niːd ə kwɪk ɪɡˈzekjətɪv əpˈdeɪt ɑːn ðə ˈɑːnˌɡoʊɪŋ fəˈnænʃəl duː ˈdɪlədʒəns fɔːr ˈprɑːdʒekt ˈtaɪtən./

[00:06.80] [[Partner]] Did the accounting audit find anything unexpected in their multi-year statements?
:: Việt: Nhóm kiểm toán có phát hiện điểm bất thường nào trong báo cáo nhiều năm của bên mục tiêu không?
:: IPA: /dɪd ðə əˈkaʊntɪŋ ˈɔːdɪt faɪnd ˈeniˌθɪŋ ˌʌnɪkˈspektɪd ɪn ðer ˈmʌlti jɪr ˈsteɪtmənts?/

[00:11.90] [[Analyst]] Our audit team completed the review of the target firm's balance sheets and historical tax filings.
:: Việt: Đội ngũ kiểm toán của chúng tôi đã hoàn thành việc xem xét bảng cân đối kế toán và hồ sơ kê khai thuế lịch sử của công ty mục tiêu.
:: IPA: /ˈaʊər ˈɔːdɪt tiːm kəmˈpliːtəd ðə ˌriːˈvjuː ʌv ðə ˈtɑːrɡət fɜːrmz ˈbæləns ʃiːts ənd hɪˈstɔːrɪkəl tæks ˈfaɪlɪŋz./

[00:19.10] [[Partner]] Two million in undisclosed liabilities! That changes the risk profile completely, what is our legal recommendation?
:: Việt: Tới hai triệu đô nợ tiềm ẩn chưa công bố cơ à! Điều đó đổi hẳn mức độ rủi ro rồi—đề xuất pháp lý của mình là gì?
:: IPA: /tuː ˈmɪljən ɪn ˌʌndɪˈskloʊzd ˌlaɪəˈbɪlətiz! ðæt tʃeɪndʒəz ðə rɪsk ˈproʊˌfaɪl kəmˈpliːtli, wʌt ɪz ˈaʊər ˈliːɡəl ˌrekəmenˈdeɪʃən?/

[00:25.90] [[Analyst]] While overall revenue growth is verified, we uncovered two million dollars in undisclosed contingent liabilities.
:: Việt: Trong khi mức tăng trưởng doanh thu tổng thể đã được xác minh, chúng tôi phát hiện 2 triệu đô la các khoản nợ tiềm tàng chưa được tiết lộ.
:: IPA: /waɪl ˈoʊvərˌɔːl ˈrevəˌnuː ɡroʊθ ɪz ˈverəˌfaɪd, wiː ənˈkʌvərd tuː ˈmɪljən ˈdɑːlərz ɪn ˌʌndɪˈskloʊzd kənˈtɪndʒənt ˌlaɪəˈbɪlətiz./

[00:32.70] [[Partner]] An indemnity clause protects us well against surprises. Should we raise it before Friday's signing call?
:: Việt: Điều khoản bồi thường giúp mình tự vệ tốt trước rủi ro ẩn. Mình đưa ra trước cuộc gọi chốt hôm Thứ Sáu nhé?
:: IPA: /æn ˌɪnˈdemnəti klɔːz prəˈtekts ʌs wel əˈɡenst sərˈpraɪzəz. ʃʊd wiː reɪz ɪt bɪˈfɔːr ˈfraɪdiz ˈsaɪnɪŋ kɔːl?/

[00:39.90] [[Analyst]] We strongly advise renegotiating the final purchase price or including an indemnity clause in the definitive agreement.
:: Việt: Chúng tôi khuyến nghị khẩn thiết nên đàm phán lại giá mua cuối cùng hoặc đưa điều khoản bồi thường vào hợp đồng chính thức.
:: IPA: /wiː ˈstrɔːŋli ædˈvaɪz ˌriːnɪˈɡoʊʃiˌeɪtɪŋ ðə ˈfaɪnəl ˈpɜːrtʃəs praɪs ɔːr ˌɪnˈkluːdɪŋ æn ˌɪnˈdemnəti klɔːz ɪn ðə dɪˈfɪnɪtɪv əˈɡriːmənt./

[00:47.50] [[Partner]] Agreed, I will flag our M&A counsel this afternoon so the revised price memo goes out tonight.
:: Việt: Nhất trí—chiều nay tôi báo luật sư M&A để gửi văn bản định giá sửa đổi ngay tối nay.
:: IPA: /əˈɡriːd, aɪ wɪl flæɡ ˈaʊər ˌem ənd ˈeɪ ˈkaʊnsəl ðɪs ˌæftərˈnuːn soʊ ðə rɪˈvaɪzd praɪs ˈmemoʊ ɡoʊz aʊt təˈnaɪt./

# QUIZ
Q1: What did the audit team uncover during due diligence?
* [ ] Falsified customer contracts
* [x] $2 million in undisclosed contingent liabilities
* [ ] Unapproved international patent protection filings and design applications
* [ ] Overvalued real estate assets
-- Explanation: The advisory lead states: "we uncovered two million dollars in undisclosed contingent liabilities."

Q2: What action does the lead strongly advise the executive team to take?
* [ ] Cancel the acquisition immediately
* [ ] Pay the complete remaining acquisition purchase price in physical cash immediately upfront
* [x] Renegotiate the final purchase price or include an indemnity clause
* [ ] Replace the target firm's management team
-- Explanation: The transcript explicitly states: "We strongly advise renegotiating the final purchase price or including an indemnity clause."

Q3: Apart from discovering contingent liabilities, what did the audit verify about the target firm?
* [ ] The target firm carries zero long-term bank debt
* [ ] Monthly employee turnover retention rate across officess stayed below three percent
* [ ] Patent approvals were finalized ahead of schedule
* [x] Overall revenue growth is verified
-- Explanation: The speaker reports: "While overall revenue growth is verified, we uncovered two million dollars in undisclosed contingent liabilities."`;

export const LESSON_Q3_042_MD = `---
id: listen_toeic_q3_042
title: "Pharmaceutical Clinical Trial & Regulatory Approval"
audio_url: "tts://en-AU"
level: "Intermediate"
duration: "00:50"
category: "TOEIC Part 3"
accent: "en-AU"
tags: ["Healthcare", "Pharma", "Research"]
---

# VOCABULARY
- clinical trial /ˈklɪn.ɪ.kəl traɪəl/ (noun): thử nghiệm lâm sàng. E.g., The drug entered Phase 3 clinical trials last month.
-- Detail: Thử nghiệm y học bài bản đánh giá hiệu lực và độ an toàn của phác đồ hay thuốc mới trên bệnh nhân.
-- Collocations: enroll in a clinical trial | clinical trial results
- efficacy /ˈef.ə.kə.si/ (noun): hiệu quả (của thuốc/phương pháp điều trị). E.g., Preliminary data demonstrated high treatment efficacy.
-- Detail: Mức độ phát huy hiệu quả điều trị mong muốn của thuốc hoặc phương pháp y khoa trong thử nghiệm chuẩn.
-- Collocations: clinical efficacy | high efficacy rate
- milestone /ˈmaɪl.stoʊn/ (noun): cột mốc quan trọng. E.g., Completing the beta phase marks a critical project milestone.
-- Detail: Cột mốc nghiệm thu quan trọng đánh dấu hoàn thành một giai đoạn lớn trong lộ trình dự án.
-- Collocations: project milestone | reach a milestone
- documentation /ˌdɑː.kjə.menˈteɪ.ʃən/ (noun): bộ chứng từ, tài liệu. E.g., Ensure all shipping documentation is complete and accurate.
-- Detail: Bộ hồ sơ chứng từ thương mại, hướng dẫn kỹ thuật hoặc giấy tờ pháp lý đi kèm sản phẩm.
-- Collocations: shipping documentation | complete documentation

# GRAMMAR
- Hiện tại hoàn thành tiếp diễn ('ve been waiting)
-- Explanation: Cụm "'ve been waiting" nhấn mạnh quá trình hành động diễn ra liên tục từ quá khứ kéo dài tới hiện tại.
-- Example: I've been waiting eagerly for this readout, Dr. Patel, how did the Phase three endpoints perform?
-- SentenceId: s_listen_toeic_q3_042_2
- Danh động từ V-ing sau giới từ (before submitting)
-- Explanation: Sau giới từ trong cụm "before submitting", động từ chuyển sang dạng V-ing để đóng vai trò như một danh từ chỉ hành động.
-- Example: Ninety-two percent efficacy is extraordinary! What steps remain before submitting to regulators?
-- SentenceId: s_listen_toeic_q3_042_4

# TRANSCRIPT
[00:00.00] [[Dr. Patel]] I have a major clinical milestone to share for our new cardiovascular medication.
:: Việt: Tôi có một cột mốc thử nghiệm quan trọng muốn chia sẻ cho dòng thuốc tim mạch mới.
:: IPA: /aɪ hæv ə ˈmeɪdʒə ˈklɪnəkəl ˈmaɪlstəʊn tuː ʃeə fɔː ˈaʊə nuː ˌkɒdiəʊˈvæskjələ ˌmedəˈkeɪʃən./

[00:06.00] [[Researcher]] I've been waiting eagerly for this readout, Dr. Patel, how did the Phase three endpoints perform?
:: Việt: Tôi mong kết quả đọc số liệu này mãi, tiến sĩ Patel, tiêu chí Giai đoạn 3 đạt kết quả thế nào?
:: IPA: /aɪv bɪn ˈweɪtɪŋ ˈiːɡəli fɔː ðɪs ˈriːˌdaʊt, ˈdɒktə. pəˈtel, haʊ dɪd ðə feɪz θriː ˈendˌpɔɪnts pəˈfɔːm?/

[00:12.80] [[Dr. Patel]] Phase three clinical trials have officially concluded with a ninety-two percent efficacy rate among participants.
:: Việt: Các cuộc thử nghiệm lâm sàng Giai đoạn 3 đã chính thức kết thúc với tỷ lệ hiệu quả 92% trong số những người tham gia.
:: IPA: /feɪz θriː ˈklɪnəkəl ˈtraɪəlz hæv əˈfɪʃəli kənˈkluːdəd wɪð ə ˈnaɪnti tuː pəˈsent ˈefɪˌkæsi reɪt əˈmʌŋ pɑːˈtɪsəpənts./

[00:19.60] [[Researcher]] Ninety-two percent efficacy is extraordinary! What steps remain before submitting to regulators?
:: Việt: Hiệu quả tới 92% thật xuất sắc! Giờ còn bước nào trước khi nộp hồ sơ lên cơ quan quản lý y tế?
:: IPA: /ˈnaɪnti tuː pəˈsent ˈefəkəsi ɪz ˌekstrəˈɔːdəˌneri! wʌt steps rɪˈmeɪn bɪˈfɔː səbˈmɪtɪŋ tuː ˈreɡjəˌleɪtəz?/

[00:25.10] [[Dr. Patel]] Our regulatory affairs team is currently assembling the documentation for health authority approval next month.
:: Việt: Đội ngũ phụ trách pháp lý của chúng ta hiện đang hoàn thiện bộ hồ sơ để xin phê duyệt từ cơ quan y tế vào tháng tới.
:: IPA: /ˈaʊə ˈreɡjələˌtɔːri əˈfeəz tiːm ɪz ˈkɜːrəntli əˈsembəlɪŋ ðə ˌdɒkjəmenˈteɪʃən fɔː helθ əˈθɔːrəti əˈpruːvəl nekst mʌnθ./

[00:31.90] [[Researcher]] Great, and once health authorities sign off, when do factory lines begin production?
:: Việt: Tuyệt, sau khi cơ quan y tế phê duyệt thì bao giờ dây chuyền nhà máy bắt đầu sản xuất?
:: IPA: /ɡreɪt, ənd wʌns helθ əˈθɔːrətiz saɪn ɔːf, wen duː ˈfæktəri laɪnz bɪˈɡɪn prəˈdʌkʃən?/

[00:37.40] [[Dr. Patel]] Pending authorization, commercial manufacturing is scheduled to commence at our main facility in November.
:: Việt: Trong lúc chờ cấp phép, việc sản xuất thương mại được lên lịch bắt đầu tại nhà máy chính của chúng ta vào tháng 11.
:: IPA: /ˈpendɪŋ ˌɔːθərəˈzeɪʃən, kəˈmɜːʃəl ˌmænjəˈfæktʃərɪŋ ɪz ˈskedʒʊld tuː kəˈmens æt ˈaʊə meɪn fəˈsɪlɪti ɪn nəʊˈvembə./

[00:43.80] [[Researcher]] November gives our manufacturing team just enough lead time to certify cleanrooms.
:: Việt: Tháng Mười Một cho đội sản xuất vừa đủ thời gian chuẩn hóa phòng sạch đấy.
:: IPA: /nəʊˈvembə ɡɪvz ˈaʊə ˌmænjəˈfæktʃərɪŋ tiːm dʒʌst ɪˈnʌf liːd taɪm tuː ˈsɜːtəˌfaɪ ˈkliːnˌruːmz./

# QUIZ
Q1: What efficacy rate was achieved in the Phase 3 clinical trials?
* [x] 92%
* [ ] 80%
* [ ] 85%
* [ ] 98%
-- Explanation: Dr. Patel states that trials concluded with "a ninety-two percent efficacy rate among participants."

Q2: When is commercial manufacturing scheduled to begin?
* [ ] Next week
* [x] In November
* [ ] Next month
* [ ] Early next year
-- Explanation: The transcript explicitly mentions: "commercial manufacturing is scheduled to commence at our main facility in November."

Q3: What step is the regulatory affairs team handling right now?
* [ ] Recruiting volunteers for Phase Four field studies
* [ ] Designing child-resistant packaging for hospital pharmacies
* [x] Preparing documentation for health authority approval next month
* [ ] Hiring additional production supervisors for the November launch
-- Explanation: The researcher says: "Our regulatory affairs team is currently assembling the documentation for health authority approval next month."`;

export const LESSON_Q3_043_MD = `---
id: listen_toeic_q3_043
title: "Commercial Lease Negotiation & Building Facilities"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:58"
category: "TOEIC Part 3"
accent: "en-US"
tags: ["Real Estate", "Business", "Lease"]
---

# VOCABULARY
- square footage /skwer ˈfʊt.ɪdʒ/ (noun): diện tích tính theo foot vuông. E.g., The total available square footage includes ten private offices.
-- Detail: Tổng diện tích mặt sàn sử dụng của căn hộ hoặc mặt bằng cho thuê tính theo đơn vị foot vuông.
-- Collocations: usable square footage | verify square footage
- inquiry /ˈɪn.kwɚ.i/ (noun): yêu cầu hỏi thông tin. E.g., Customer support responded to your pricing inquiry within two hours.
-- Detail: Câu hỏi chính thức hoặc yêu cầu kiểm tra thông tin về sản phẩm, giá cả hay tình trạng đơn hàng.
-- Collocations: customer inquiry | make an inquiry
- leasing /ˈliː.sɪŋ/ (noun): việc cho thuê (mặt bằng/thiết bị). E.g., Commercial leasing rates in the downtown district rose slightly.
-- Detail: Nghiệp vụ cho thuê bất động sản thương mại, căn hộ hoặc máy móc thiết bị theo hợp đồng dài hạn.
-- Collocations: leasing office | equipment leasing
- square /skwer/ (noun): hình vuông. E.g., We bought two square frames for our family photos.
-- Detail: Hình vuông bốn cạnh bằng nhau hoặc quảng trường công cộng thoáng rộng giữa trung tâm thành phố.
-- Collocations: public square | main square

# GRAMMAR
- Danh động từ V-ing sau giới từ (for reaching)
-- Explanation: Sau giới từ trong cụm "for reaching", động từ chuyển sang dạng V-ing để đóng vai trò như một danh từ chỉ hành động.
-- Example: Thanks for reaching back out, did the landlord review our counter-offer on square-foot rates?
-- SentenceId: s_listen_toeic_q3_043_2
- Thì Tương lai đơn công bố kế hoạch (will send)
-- Explanation: Dùng "will send" để đưa ra cam kết hỗ trợ ngay lúc giao tiếp, công bố mốc vận hành tiếp theo hoặc nêu dự báo chắc chắn.
-- Example: I will send the revised lease draft to your legal counsel this afternoon for final review before signing.
-- SentenceId: s_listen_toeic_q3_043_7

# TRANSCRIPT
[00:00.00] [[Agent]] Hello Mr. Zhao, I'm following up on your inquiry about leasing the sixth floor of Commerce Tower.
:: Việt: Chào ông Zhao, tôi liên hệ tiếp nối đề xuất thuê toàn bộ tầng sáu tòa nhà Commerce Tower của ông.
:: IPA: /həˈloʊ ˈmɪstər. ʒaʊ, aɪm ˈfɑːloʊɪŋ ʌp ɑːn jɔːr ˌɪnˈkwaɪˌriː əˈbaʊt ˈliːsɪŋ ðə sɪksθ flɔːr ʌv ˈkɑːmərs ˈtaʊər./

[00:07.60] [[Mr. Zhao]] Thanks for reaching back out, did the landlord review our counter-offer on square-foot rates?
:: Việt: Cảm ơn anh đã phản hồi, chủ tòa nhà đã xem đề xuất mức giá thuê theo diện tích của chúng tôi chưa?
:: IPA: /θæŋks fɔːr riːtʃɪŋ bæk aʊt, dɪd ðə ˈlændˌlɔːrd ˌriːˈvjuː ˈaʊər ˈkaʊntər ˈɔːfə ɑːn skwer fʊt reɪts?/

[00:13.60] [[Agent]] The property owner has reviewed your proposed counter-offer regarding the monthly rental rate per square foot.
:: Việt: Chủ sở hữu bất động sản đã xem xét đề xuất thương lượng lại của ông về giá thuê hàng tháng trên mỗi foot vuông.
:: IPA: /ðə ˈprɑːpərti ˈoʊnər hæz riˈvjuːd jɔːr prəˈpoʊzd ˈkaʊntər ˈɔːfər rɪˈɡɑːrdɪŋ ðə ˈmʌnθli ˈrentəl reɪt pɜːr skwer fʊt./

[00:20.80] [[Mr. Zhao]] A five-percent cut would keep our budget intact! What lease commitment did they ask in exchange?
:: Việt: Giảm được năm phần trăm là khớp ngân sách của chúng tôi luôn! Họ đề nghị cam kết kỳ hạn thuê bao lâu?
:: IPA: /ə faɪv pərˈsent kʌt wʊd kiːp ˈaʊər ˈbʌdʒɪt ɪnˈtækt! wʌt liːs kəˈmɪtmənt dɪd ðeɪ æsk ɪn ɪksˈtʃeɪndʒ?/

[00:28.00] [[Agent]] They agreed to lower the base rent by five percent if you commit to a minimum three-year lease term.
:: Việt: Họ đã đồng ý giảm 5% giá thuê cơ bản nếu ông cam kết thời hạn hợp đồng tối thiểu 3 năm.
:: IPA: /ðeɪ əˈɡriːd tuː ˈloʊər ðə beɪs rent baɪ faɪv pərˈsent ɪf juː kəˈmɪt tuː ə ˈmɪnəməm ˈθriːˌjɪr liːs tɜːrm./

[00:36.50] [[Mr. Zhao]] Three years fits our expansion roadmap cleanly. Can we have our lawyers inspect the language today?
:: Việt: Hợp đồng tối thiểu ba năm rất hợp lộ trình mở rộng của công ty. Hôm nay luật sư bên tôi xem bản sửa đổi được không?
:: IPA: /θriː jɪrz fɪts ˈaʊər ɪkˈspænʃən ˈrəʊdˌmæp ˈkliːnli. kæn wiː hæv ˈaʊər ˈlɔːjərz ɪnˈspekt ðə ˈlæŋɡwɪdʒ təˈdeɪ?/

[00:43.70] [[Agent]] I will send the revised lease draft to your legal counsel this afternoon for final review before signing.
:: Việt: Tôi sẽ gửi bản thảo hợp đồng thuê đã chỉnh sửa cho cố vấn pháp lý của ông vào chiều nay để rà soát lần cuối trước khi ký.
:: IPA: /aɪ wɪl send ðə rɪˈvaɪzd liːs dræft tuː jɔːr ˈliːɡəl ˈkaʊnsəl ðɪs ˌæftərˈnuːn fɔːr ˈfaɪnəl ˌriːˈvjuː bɪˈfɔːr ˈsaɪnɪŋ./

[00:51.80] [[Mr. Zhao]] Perfect, my legal counsel will check your afternoon email right when it lands.
:: Việt: Tuyệt quá—luật sư của tôi sẽ kiểm tra ngay khi nhận được email chiều nay của anh.
:: IPA: /pərˈfekt, maɪ ˈliːɡəl ˈkaʊnsəl wɪl tʃek jɔːr ˌæftərˈnuːn iˈmeɪl raɪt wen ɪt lændz./

# QUIZ
Q1: What condition did the landlord set to lower the base rent by 5%?
* [ ] Paying the entire year's rent in advance
* [ ] Covering all renovation expenses independently
* [ ] Sharing office space with another tenant
* [x] Committing to a minimum three-year lease term
-- Explanation: The leasing manager explains that the landlord agreed to the discount "if you commit to a minimum three-year lease term."

Q2: Who will receive the revised lease draft this afternoon?
* [x] Mr. Zhao's legal counsel
* [ ] The property owner
* [ ] The building maintenance supervisor
* [ ] The city planning department
-- Explanation: The transcript explicitly states: "I will send the revised lease draft to your legal counsel this afternoon."

Q3: Which floor of Commerce Tower is Mr. Zhao inquiring about leasing?
* [ ] The ground-floor retail lobby
* [x] The sixth floor
* [ ] The ninth floor penthouse suite
* [ ] The third floor co-working wing
-- Explanation: The caller opens with: "I am following up on your inquiry about leasing the sixth floor of Commerce Tower."`;

export const LESSON_Q3_044_MD = `---
id: listen_toeic_q3_044
title: "Assembly Line Inspection & Defect Rate Reduction"
audio_url: "tts://en-AU"
level: "Intermediate"
duration: "00:28"
category: "TOEIC Part 4"
accent: "en-AU"
tags: ["Manufacturing", "Quality", "Operations"]
---

# VOCABULARY
- defect /ˈdiː.fekt/ (noun): lỗi, khuyết tật sản phẩm. E.g., Automated sensors help detect surface defects on the assembly line.
-- Detail: Lỗi gia công hoặc khiếm khuyết chất lượng khiến sản phẩm không đạt thông số kỹ thuật chuẩn.
-- Collocations: manufacturing defect | report a defect
- calibration /ˌkæl.əˈbreɪ.ʃən/ (noun): sự hiệu chỉnh (máy móc/thiết bị). E.g., Monthly machine calibration maintains high manufacturing precision.
-- Detail: Quá trình căn chỉnh độ nhạy và sai số của cảm biến hay thiết bị đo theo chuẩn nhà sản xuất.
-- Collocations: routine calibration | precision calibration
- supervisors /ˈsuː.pɚ.vaɪ.zɚz/ (noun): người giám sát, quản lý trực tiếp. E.g., Floor supervisors collect shift inspection checklists every evening.
-- Detail: Cấp quản lý trực tiếp phân công ca làm, theo dõi chất lượng và đảm bảo an toàn tại tổ đội.
-- Collocations: shift supervisors | report to supervisors
- production /prəˈdʌk.ʃən/ (noun): sự sản xuất, dây chuyền sản xuất. E.g., Automated sensors doubled factory production efficiency.
-- Detail: Hoạt động sản xuất hàng loạt trong nhà máy hoặc môi trường hệ thống phần mềm chạy phục vụ người dùng thật.
-- Collocations: production environment | mass production

# GRAMMAR
- Bị động với động từ khuyết thiếu (will be paused)
-- Explanation: Cấu trúc "will be paused" nhấn mạnh đối tượng hoặc kết quả chịu tác động hơn là người thực hiện, rất chuẩn mực trong thông báo vận hành.
-- Example: Line B will be paused for two hours starting at 1 PM to allow technicians to complete the service.
-- SentenceId: s_listen_toeic_q3_044_4
- Cụm giới từ / Phân từ rút gọn dẫn ngữ cảnh
-- Explanation: Cụm "During our morning audit," cung cấp bối cảnh thời gian hoặc xác định nhanh nhóm chủ thể thực hiện hành động giúp câu súc tích.
-- Example: During our morning audit, we detected a slight increase in the component defect rate above our acceptable threshold.
-- SentenceId: s_listen_toeic_q3_044_2

# TRANSCRIPT
[00:00.00] Plant supervisors can now review this morning's inspection report for Production Line B.
:: Việt: Các giám sát xưởng hiện đã có thể xem báo cáo kiểm tra sáng nay cho Dây chuyền Sản xuất B.
:: IPA: /plænt ˌsuːpəˈvaɪzəz kæn naʊ ˌriːˈvjuː ðɪs ˈmɔːnɪŋz ˌɪnˈspekʃən riˈpɔːt fɔː prəˈdʌkʃən laɪn biː./

[00:05.80] During our morning audit, we detected a slight increase in the component defect rate above our acceptable threshold.
:: Việt: Trong buổi kiểm tra sáng nay, chúng tôi đã phát hiện tỷ lệ lỗi linh kiện tăng nhẹ vượt quá ngưỡng cho phép.
:: IPA: /ˈdʊrɪŋ ˈaʊə ˈmɔːnɪŋ ˈɔːdɪt, wiː dɪˈtektəd ə slaɪt ˌɪnˈkriːs ɪn ðə kəmˈpəʊnənt ˈdiːfekt reɪt əˈbʌv ˈaʊə ækˈseptəbəl ˈθreˌʃəʊld./

[00:13.60] Preliminary investigation indicates that robotic arm number three requires recalibration to restore precision alignment.
:: Việt: Điều tra sơ bộ chỉ ra rằng cánh tay robot số 3 cần được hiệu chỉnh lại để khôi phục độ căn chỉnh chính xác.
:: IPA: /prɪˈlɪməˌneri ˌɪnˌvestəˈɡeɪʃən ˈɪndɪˌkeɪts ðæt ˌrəʊˈbɒtɪk ɑːm ˈnʌmbə θriː riˈkwaɪəz ˌriːˌkælɪˈbreɪʃən tuː rɪˈstɔː priˈsɪʒən əˈlaɪnmənt./

[00:19.80] Line B will be paused for two hours starting at 1 PM to allow technicians to complete the service.
:: Việt: Dây chuyền B sẽ tạm dừng trong 2 tiếng bắt đầu từ 1 giờ chiều để các kỹ thuật viên hoàn tất việc bảo trì.
:: IPA: /laɪn biː wɪl biː pɔːzd fɔː tuː ˈaʊəz ˈstɑːtɪŋ æt wʌn ˌpiː ˈem tuː əˈlaʊ tekˈnɪʃənz tuː kəmˈpliːt ðə ˈsɜːvəs./

# QUIZ
Q1: What problem was detected during the morning audit on Production Line B?
* [ ] A power outage in the warehouse
* [ ] A shortage of raw materials
* [x] An increase in the component defect rate above the threshold
* [ ] Several injured floor workers recovering from minor accidents on the assembly line
-- Explanation: The quality inspector reports: "we detected a slight increase in the component defect rate above our acceptable threshold."

Q2: How long will Line B be paused starting at 1 PM?
* [ ] 30 minutes
* [ ] One hour
* [ ] Until tomorrow morning
* [x] Two hours
-- Explanation: The transcript explicitly states: "Line B will be paused for two hours starting at 1 PM."

Q3: What maintenance action is needed on robotic arm number three?
* [x] Recalibration to restore precision alignment
* [ ] Full motor replacement inside the main housing
* [ ] Firmware updates installed by external vendors
* [ ] Sensor cleaning prior to afternoon shift changes
-- Explanation: The report states: "robotic arm number three requires recalibration to restore precision alignment."`;

export const LESSON_Q3_045_MD = `---
id: listen_toeic_q3_045
title: "Flight Cancellation & Passenger Compensation Policy"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:28"
category: "TOEIC Part 4"
accent: "en-US"
tags: ["Aviation", "Travel", "Customer Service"]
---

# VOCABULARY
- rebook /ˌriːˈbʊk/ (verb): đặt lại vé/chuyến bay. E.g., Gate agents will assist passengers to rebook on alternative flights.
-- Detail: Thao tác đổi và đặt lại vé máy bay hoặc lịch phòng khách sạn sang khung giờ thay thế khác.
-- Collocations: rebook a flight | rebook free of charge
- voucher /ˈvaʊ.tʃər/ (noun): phiếu dịch vụ (ăn uống/khách sạn). E.g., The airline provided meal vouchers to all affected passengers.
-- Detail: Phiếu giấy hoặc mã ưu đãi điện tử quy đổi phòng nghỉ, bữa ăn hay giảm trừ thanh toán tại quầy.
-- Collocations: hotel voucher | redeem a voucher
- update /ˈʌp.deɪt/ (noun): bản cập nhật mới. E.g., Software engineers rolled out a critical security update.
-- Detail: Thông tin tình hình mới nhất hoặc bản cập nhật tính năng, bản vá an toàn cho hệ thống.
-- Collocations: status update | install an update
- safety /ˈseɪf.ti/ (noun): sự an toàn. E.g., Routine inspections enforce strict workplace safety guidelines.
-- Detail: Hệ thống quy chuẩn và biện pháp bảo vệ an toàn tính mạng con người tại công trường, chuyến bay hay phần mềm.
-- Collocations: safety briefing | workplace safety

# GRAMMAR
- Danh động từ V-ing sau giới từ (before boarding)
-- Explanation: Sau giới từ trong cụm "before boarding", động từ chuyển sang dạng V-ing để đóng vai trò như một danh từ chỉ hành động.
-- Example: Skylink Flight 402 passengers bound for Chicago should take note of a weather update before boarding.
-- SentenceId: s_listen_toeic_q3_045_1
- Câu bị động (has been canceled)
-- Explanation: Dạng bị động "has been canceled" đưa sự việc hoặc đối tượng được xử lý làm trọng tâm câu nhằm tạo giọng điệu khách quan, chuyên nghiệp.
-- Example: Due to severe thunderstorms along our flight path, Flight 402 has been canceled for safety reasons.
-- SentenceId: s_listen_toeic_q3_045_2

# TRANSCRIPT
[00:00.00] Skylink Flight 402 passengers bound for Chicago should take note of a weather update before boarding.
:: Việt: Hành khách trên chuyến bay Skylink 402 đi Chicago xin lưu ý thông báo cập nhật thời tiết trước giờ lên máy bay.
:: IPA: /ˈskaɪˌlɪŋk flaɪt fɔːr oʊ tuː ˈpæsəndʒərz baʊnd fɔːr ʃɪˈkɑːɡoʊ ʃʊd teɪk nəʊt ʌv ə ˈweðər əpˈdeɪt bɪˈfɔːr ˈbɔːrdɪŋ./

[00:07.00] Due to severe thunderstorms along our flight path, Flight 402 has been canceled for safety reasons.
:: Việt: Do dông bão nghiêm trọng dọc theo đường bay, Chuyến bay 402 đã bị hủy vì lý do an toàn.
:: IPA: /duː tuː səˈvɪr ˈθʌndərˌstɔːrmz əˈlɔːŋ ˈaʊər flaɪt pæθ, flaɪt fɔːr oʊ tuː hæz bɪn ˈkænsəld fɔːr ˈseɪfti ˈriːzənz./

[00:14.00] All passengers are entitled to be rebooked on tomorrow morning's departure at no additional charge.
:: Việt: Tất cả hành khách đều có quyền được đặt lại vé sang chuyến bay sáng mai mà không tốn thêm phí.
:: IPA: /ɔːl ˈpæsəndʒərz ɑːr enˈtaɪtəld tuː biː riˈbʊkt ɑːn təˈmɑːˌroʊ ˈmɔːrnɪŋz dɪˈpɑːrtʃər æt noʊ əˈdɪʃənəl tʃɑːrdʒ./

[00:20.60] Please proceed to Service Desk B to collect your hotel accommodation vouchers and revised boarding passes.
:: Việt: Vui lòng di chuyển đến Quầy Dịch vụ B để nhận phiếu phòng khách sạn và thẻ lên máy bay đã được điều chỉnh.
:: IPA: /pliːz prəˈsiːd tuː ˈsɜːrvəs desk biː tuː kəˈlekt jɔːr hoʊˈtel əˌkɑːməˈdeɪʃən ˈvaʊtʃərz ənd rɪˈvaɪzd ˈbɔːrdɪŋ ˈpæsəz./

# QUIZ
Q1: Why was Skylink Flight 402 canceled?
* [ ] Mechanical issues with the engine
* [x] Severe thunderstorms along the flight path
* [ ] Lack of flight crew availability
* [ ] Routine scheduled primary airport runway resurfacing and lighting maintenance
-- Explanation: The manager announces that the flight was canceled "Due to severe thunderstorms along our flight path."

Q2: Where should passengers go to collect their hotel accommodation vouchers?
* [ ] Gate 12 boarding lounge
* [ ] The main baggage claim area
* [x] Service Desk B
* [ ] The airport terminal exit
-- Explanation: The transcript explicitly states: "Please proceed to Service Desk B to collect your hotel accommodation vouchers."

Q3: What flight rebooking option is available to affected Flight 402 passengers?
* [ ] A partial travel credit valid toward domestic routes
* [ ] Standby economy tickets offered at half price
* [ ] Alternative bus transfers departing after midnight
* [x] Free rebooking on tomorrow morning's flight
-- Explanation: The announcement states: "All passengers are entitled to be rebooked on tomorrow morning's departure at no additional charge."`;

export const LESSON_Q3_046_MD = `---
id: listen_toeic_q3_046
title: "E-Commerce Fulfillment Center & Express Delivery Options"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:54"
category: "TOEIC Part 3"
accent: "en-US"
tags: ["E-Commerce", "Logistics", "Retail"]
---

# VOCABULARY
- fulfillment center /fʊlˈfɪl.mənt ˌsen.t̬ɚ/ (noun): trung tâm xử lý và hoàn tất đơn hàng. E.g., Our new automated fulfillment center processes ten thousand orders daily.
-- Detail: Kho vận chuyên biệt xử lý lưu trữ, đóng gói và bàn giao đơn hàng thương mại điện tử tới người mua.
-- Collocations: automated fulfillment center | ship from the fulfillment center
- dispatch /dɪˈspætʃ/ (noun / verb): gửi đi, xuất kho. E.g., Orders placed before noon are dispatched on the same day.
-- Detail: Động tác điều phối đơn vị vận chuyển rời kho hoặc cử nhân viên hỗ trợ hiện trường khẩn cấp.
-- Collocations: dispatch an order | emergency dispatch
- automated /ˈɑː.t̬ə.meɪ.t̬ɪd/ (adj): tự động hóa. E.g., The automated storage and retrieval system increased packing speed.
-- Detail: Vận hành tự động theo kịch bản lập trình sẵn, giảm bớt thao tác thủ công và sai sót con người.
-- Collocations: automated alert | automated workflow
- regional /ˈriː.dʒən.əl/ (adj): thuộc khu vực, vùng. E.g., Our regional distribution warehouse supplies twelve nearby stores.
-- Detail: Phạm vi phục vụ theo từng vùng địa lý hoặc văn phòng điều phối cấp khu vực.
-- Collocations: regional hub | regional manager

# GRAMMAR
- Câu bị động (were dispatched)
-- Explanation: Dạng bị động "were dispatched" đưa sự việc hoặc đối tượng được xử lý làm trọng tâm câu nhằm tạo giọng điệu khách quan, chuyên nghiệp.
-- Example: Furthermore, ninety-five percent of express delivery orders were dispatched within three hours of customer checkout.
-- SentenceId: s_listen_toeic_q3_046_5
- Cụm chỉ nguyên nhân / kết quả (Thanks to)
-- Explanation: Từ nối "Thanks to" dẫn giải trực tiếp nguyên nhân khách quan hoặc mục đích của hành động chính, giúp thông điệp rõ ràng hơn.
-- Example: Thanks to our automated sorting system, our regional fulfillment centers processed over fifty thousand orders.
-- SentenceId: s_listen_toeic_q3_046_3

# TRANSCRIPT
[00:00.00] [[Ops Lead]] Let's look over the fulfillment dashboard from the holiday shopping rush weekend.
:: Việt: Cùng nhìn qua bảng số liệu trung tâm hoàn tất đơn hàng cuối tuần mua sắm vừa rồi nhé.
:: IPA: /lets lʊk ˈoʊvər ðə fʊlˈfɪlmənt ˈdæʃˌbɔːrd frʌm ðə ˈhɑːləˌdeɪ ˈʃɑːpɪŋ rʌʃ ˈwiːˌkend./

[00:05.50] [[Supervisor]] It felt nonstop on the floor, how many parcels went out after we enabled automated sorting?
:: Việt: Dưới kho chạy không ngơi tay luôn, hệ thống phân loại tự động đã xử lý được tổng cộng bao nhiêu đơn?
:: IPA: /ɪt felt ˌnɑːnˈstɑːp ɑːn ðə flɔːr, haʊ ˈmeni ˈpɑːrsəlz went aʊt ˈæftər wiː ɪˈneɪbəld ˈɔːtəˌmeɪtɪd ˈsɔːrtɪŋ?/

[00:12.30] [[Ops Lead]] Thanks to our automated sorting system, our regional fulfillment centers processed over fifty thousand orders.
:: Việt: Nhờ hệ thống phân loại tự động, các trung tâm xử lý đơn hàng theo khu vực của chúng ta đã xử lý hơn 50.000 đơn hàng.
:: IPA: /θæŋks tuː ˈaʊər ˈɔːtəˌmeɪtɪd ˈsɔːrtɪŋ ˈsɪstəm, ˈaʊər ˈriːdʒənəl fʊlˈfɪlmənt ˈsentərz ˈprɑːsest ˈoʊvər ˈfɪfti ˈθaʊzənd ˈɔːrdərz./

[00:19.10] [[Supervisor]] Fifty thousand orders! Did our three-hour express delivery guarantee hold up under that spike?
:: Việt: Tận năm mươi nghìn đơn cơ à! Cam kết xuất kho giao hỏa tốc trong ba giờ có giữ vững giữa cao điểm đó không?
:: IPA: /ˈfɪfti ˈθaʊzənd ˈɔːrdərz! dɪd ˈaʊər θriː ˈaʊər ɪkˈspres dɪˈlɪvəri ˌɡerənˈtiː hoʊld ʌp ˈʌndər ðæt spaɪk?/

[00:25.50] [[Ops Lead]] Furthermore, ninety-five percent of express delivery orders were dispatched within three hours of customer checkout.
:: Việt: Hơn nữa, 95% các đơn hàng giao tận nơi hỏa tốc đã được xuất kho trong vòng 3 tiếng kể từ khi khách hàng thanh toán.
:: IPA: /ˈfɜːrðərˌmɔːr, ˈnaɪnti faɪv pərˈsent ʌv ɪkˈspres dɪˈlɪvəri ˈɔːrdərz wɜːr dɪˈspætʃt wɪˈðɪn θriː ˈaʊərz ʌv ˈkʌstəmər ˈtʃeˌkaʊt./

[00:32.30] [[Supervisor]] Ninety-five percent on time is remarkable. Are we keeping weekend shift hours expanded through the holidays?
:: Việt: Đạt 95% đúng hẹn xuất sắc thật. Vậy mình có duy trì ca tăng cường hết kỳ nghỉ lễ không?
:: IPA: /ˈnaɪnti faɪv pərˈsent ɑːn taɪm ɪz rɪˈmɑːrkəbəl. ɑːr wiː ˈkiːpɪŋ ˈwiːˌkend ʃɪft ˈaʊərz ɪkˈspændəd θruː ðə ˈhɑːləˌdeɪz?/

[00:39.50] [[Ops Lead]] We will maintain these extra operational shifts through the end of December to handle high order volumes.
:: Việt: Chúng ta sẽ duy trì các ca làm việc tăng cường này cho đến hết tháng 12 để xử lý lượng đơn hàng lớn.
:: IPA: /wiː wɪl meɪnˈteɪn ðiːz ˈekstrə ˌɑːpərˈeɪʃənəl ʃɪfts θruː ði end ʌv dɪˈsembər tuː ˈhændəl haɪ ˈɔːrdər ˈvɑːljumz./

[00:47.10] [[Supervisor]] Good to know early, I will post the December shift roster on the warehouse board today.
:: Việt: Biết sớm thế này rất tiện, hôm nay tôi sẽ dán lịch chia ca tháng 12 lên bảng thông báo kho.
:: IPA: /ɡʊd tuː noʊ ˈɜːrli, aɪ wɪl poʊst ðə dɪˈsembər ʃɪft ˈrɑːstər ɑːn ðə ˈwerˌhaʊs bɔːrd təˈdeɪ./

# QUIZ
Q1: How many orders were processed by regional fulfillment centers over the weekend?
* [x] Over 50,000
* [ ] Approximately 10,000
* [ ] Around 25,000
* [ ] Roughly 100,000
-- Explanation: The director states that centers "processed over fifty thousand orders."

Q2: What percentage of express delivery orders were dispatched within 3 hours?
* [ ] 80%
* [x] 95%
* [ ] 85%
* [ ] 90%
-- Explanation: The transcript explicitly mentions: "ninety-five percent of express delivery orders were dispatched within three hours."

Q3: What staffing adjustment will remain in effect through the end of December?
* [ ] Transferring warehouse supervisors to retail storefronts
* [ ] Reducing weekend dispatch shifts by twenty percent
* [x] Maintaining extra operational shifts for high order volumes
* [ ] Replacing manual sorting scanners with external contractors
-- Explanation: Ops Lead confirms: "We will maintain these extra operational shifts through the end of December to handle high order volumes."`;

export const LESSON_Q3_047_MD = `---
id: listen_toeic_q3_047
title: "Press Conference & Corporate Crisis Communication"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:26"
category: "TOEIC Part 4"
accent: "en-US"
tags: ["Media", "PR", "Communications"]
---

# VOCABULARY
- press release /pres rɪˈliːs/ (noun): thông cáo báo chí. E.g., The PR department issued an official press release this morning.
-- Detail: Thông cáo báo chí chính thức doanh nghiệp gửi tới cơ quan truyền thông để công bố sự kiện mới.
-- Collocations: issue a press release | draft a press release
- spokesperson /ˈspoʊksˌpɜːr.sən/ (noun): người phát ngôn. E.g., Our corporate spokesperson will address media inquiries at 2 PM.
-- Detail: Người phát ngôn chính thức đại diện công ty hoặc cơ quan trả lời phỏng vấn báo chí và xử lý khủng hoảng.
-- Collocations: company spokesperson | official spokesperson
- statement /ˈsteɪt.mənt/ (noun): tuyên bố chính thức. E.g., The CEO issued a formal statement regarding the product recall.
-- Detail: Thông cáo phát biểu chính thức bằng văn bản hoặc bảng sao kê chi tiết giao dịch ngân hàng hằng tháng.
-- Collocations: bank statement | public statement
- official /əˈfɪʃ.əl/ (adj): chính thức. E.g., Wait for official confirmation before booking flights.
-- Detail: Thông báo, văn bản hoặc kênh phát ngôn được cơ quan có thẩm quyền phê duyệt chính thức.
-- Collocations: official statement | official launch

# GRAMMAR
- Thì Hiện tại hoàn thành (has released)
-- Explanation: Cụm "has released" kết nối hành động đã hoàn tất hoặc mới diễn ra với tác động và kết quả hiện hữu ngay tại thời điểm nói.
-- Example: Our company has released an official press statement regarding the temporary service disruption experienced yesterday.
-- SentenceId: s_listen_toeic_q3_047_2
- Động từ nguyên mẫu chỉ mục đích (to answer)
-- Explanation: Cụm "to answer..." trả lời câu hỏi "để làm gì", giải thích mục tiêu trực tiếp của hành động được nêu ở mệnh đề chính.
-- Example: Our corporate spokesperson will now open the floor to answer questions from accredited journalists.
-- SentenceId: s_listen_toeic_q3_047_4

# TRANSCRIPT
[00:00.00] Thank you to every journalist and media correspondent joining this afternoon's urgent press briefing.
:: Việt: Cảm ơn các nhà báo và phóng viên truyền thông đã tham dự buổi họp báo khẩn cấp chiều nay.
:: IPA: /θæŋk juː tuː ˈevəri ˈdʒɜːrnəlɪst ənd ˈmiːdiə ˌkɔːrəˈspɑːndənt ˈdʒɔɪnɪŋ ðɪs ˌæftərˈnuːnz ˈɜːrdʒənt pres ˈbriːfɪŋ./

[00:06.20] Our company has released an official press statement regarding the temporary service disruption experienced yesterday.
:: Việt: Công ty chúng tôi đã phát hành một thông cáo báo chí chính thức liên quan đến sự gián đoạn dịch vụ tạm thời xảy ra vào ngày hôm qua.
:: IPA: /ˈaʊər ˈkʌmpəˌniː hæz riˈliːst æn əˈfɪʃəl pres ˈsteɪtmənt rɪˈɡɑːrdɪŋ ðə ˈtempərˌeri ˈsɜːrvəs dɪsˈrʌpʃən ɪkˈspɪriənst ˈjestərˌdeɪ./

[00:12.80] Our technical teams have fully restored all network operations and implemented secondary security safeguards.
:: Việt: Đội ngũ kỹ thuật của chúng tôi đã khôi phục hoàn toàn mọi hoạt động mạng và triển khai các lớp bảo vệ an ninh thứ cấp.
:: IPA: /ˈaʊər ˈteknɪkəl tiːmz hæv ˈfʊli rɪˈstɔːrd ɔːl ˈneˌtwɜːrk ˌɑːpərˈeɪʃənz ənd ˈɪmpləˌmentəd ˈsekənˌderi sɪˈkjʊrəti ˈseɪfˌɡɑːrdz./

[00:19.00] Our corporate spokesperson will now open the floor to answer questions from accredited journalists.
:: Việt: Người phát ngôn doanh nghiệp của chúng tôi bây giờ sẽ dành thời gian để trả lời câu hỏi từ các nhà báo được cấp phép.
:: IPA: /ˈaʊər ˈkɔːrpərət ˈspoʊkspərsən wɪl naʊ ˈoʊpən ðə flɔːr tuː ˈænsər ˈkwestʃənz frʌm əˈkredɪtɪd ˈdʒɜːrnələsts./

# QUIZ
Q1: What is the main purpose of the emergency briefing?
* [ ] To announce a new product release
* [ ] To introduce the newly appointed Chief Executive Officer to enterprise customers
* [ ] To publish quarterly financial earnings
* [x] To address a temporary service disruption that occurred yesterday
-- Explanation: The speaker explains that the briefing is regarding "the temporary service disruption experienced yesterday."

Q2: What will happen after the press statement?
* [x] The spokesperson will answer questions from accredited journalists
* [ ] A product demonstration
* [ ] A comprehensive guided walk-through tour of the main server technical facility
* [ ] A networking lunch for investors
-- Explanation: The transcript explicitly states: "Our corporate spokesperson will now open the floor to answer questions from accredited journalists."

Q3: What have the company's technical teams done following yesterday's disruption?
* [ ] Issued automatic account rebates to every enterprise client
* [x] Restored network operations and added secondary security safeguards
* [ ] Migrated legacy data centers to a third-party cloud provider
* [ ] Published a comprehensive security training schedule designed for external system administrators
-- Explanation: The briefing notes: "Our technical teams have fully restored all network operations and implemented secondary security safeguards."`;

export const LESSON_Q3_048_MD = `---
id: listen_toeic_q3_048
title: "Renewable Energy Transition & Solar Panel Installation"
audio_url: "tts://en-GB"
level: "Intermediate"
duration: "00:54"
category: "TOEIC Part 3"
accent: "en-GB"
tags: ["Energy", "Environment", "Sustainability"]
---

# VOCABULARY
- renewable energy /rɪˈnuː.ə.bəl ˈen.ɚ.dʒi/ (noun): năng lượng tái tạo. E.g., The factory plans to transition entirely to renewable energy by 2030.
-- Detail: Nguồn năng lượng sạch tái tạo liên tục từ tự nhiên như gió, ánh sáng mặt trời và thủy điện.
-- Collocations: invest in renewable energy | transition to renewable energy
- grid /ɡrɪd/ (noun): mạng lưới điện quốc gia/khu vực. E.g., Excess solar power will be fed back into the regional electricity grid.
-- Detail: Mạng lưới đường dây truyền tải và phân phối điện năng quốc gia hoặc hệ thống lưới tọa độ.
-- Collocations: power grid | off the grid
- colleagues /ˈkɑː.liːɡz/ (noun): đồng nghiệp. E.g., Share the quarterly slide deck with your department colleagues.
-- Detail: Các anh chị em đồng nghiệp cùng công tác chung trong một tổ chức.
-- Collocations: supportive colleagues | meet with colleagues
- announce /əˈnaʊns/ (verb): thông báo chính thức. E.g., Management will announce the updated schedule tomorrow morning.
-- Detail: Công bố công khai một quyết định, lịch trình hoặc tin tức quan trọng với nhân viên hoặc khách hàng.
-- Collocations: officially announce | announce the launch

# GRAMMAR
- Câu bị động (is expected)
-- Explanation: Dạng bị động "is expected" đưa sự việc hoặc đối tượng được xử lý làm trọng tâm câu nhằm tạo giọng điệu khách quan, chuyên nghiệp.
-- Example: This renewable system is expected to generate thirty percent of our daily electricity requirements.
-- SentenceId: s_listen_toeic_q3_048_5
- Danh động từ V-ing sau giới từ (By reducing)
-- Explanation: Sau giới từ trong cụm "By reducing", động từ chuyển sang dạng V-ing để đóng vai trò như một danh từ chỉ hành động.
-- Example: By reducing our dependence on traditional power grids, we will lower carbon emissions and operational costs.
-- SentenceId: s_listen_toeic_q3_048_7

# TRANSCRIPT
[00:00.00] [[Engineer]] Colleagues, I am happy to announce leadership just greenlit our green solar transition plan!
:: Việt: Đồng nghiệp ơi, vui thông báo ban lãnh đạo vừa duyệt kế hoạch chuyển đổi điện mặt trời cho nhà máy!
:: IPA: /ˈkɒliɡz, aɪ æm ˈhæpi tuː əˈnaʊns ˈliːdəˌʃɪp dʒʌst ˈɡriːnˌlɪt ˈaʊə ɡriːn ˈsəʊlə trænˈzɪʃən plæn!/

[00:06.40] [[Facility Lead]] Finally! Which building roof is getting panels installed first, and when does work start?
:: Việt: Cuối cùng cũng chốt! Mái xưởng nào lắp tấm pin trước và khi nào đội thi công bắt đầu vậy?
:: IPA: /ˈfaɪnəli! wɪtʃ ˈbɪldɪŋ ruːf ɪz ˈɡetɪŋ ˈpænəlz ɪnˈstɔːld fɜːst, ənd wen dʌz wɜːk stɑːt?/

[00:12.80] [[Engineer]] Next month, we will begin installing commercial solar panels across the entire rooftop of Facility A.
:: Việt: Tháng tới, chúng ta sẽ bắt đầu lắp đặt các tấm pin năng lượng mặt trời thương mại trên toàn bộ mái nhà của Cơ sở A.
:: IPA: /nekst mʌnθ, wiː wɪl bɪˈɡɪn ˌɪnˈstɔːlɪŋ kəˈmɜːʃəl ˈsəʊlə ˈpænəlz əˈkrɔːs ði ɪnˈtaɪə ˈruːfˌtɒp ʌv fəˈsɪlɪti ə./

[00:20.00] [[Facility Lead]] Facility A has plenty of open roof space. Roughly what share of daily power will that supply?
:: Việt: Khu xưởng A có mặt mái rất thoáng. Hệ thống đó dự kiến đáp ứng khoảng bao nhiêu phần trăm điện năng hằng ngày?
:: IPA: /fəˈsɪlɪti ə hæz ˈplenti ʌv ˈəʊpən ruːf speɪs. ˈrʌfli wʌt ʃeə ʌv ˈdeɪli ˈpaʊə wɪl ðæt səˈplaɪ?/

[00:27.60] [[Engineer]] This renewable system is expected to generate thirty percent of our daily electricity requirements.
:: Việt: Hệ thống năng lượng tái tạo này dự kiến sẽ tạo ra 30% nhu cầu điện hàng ngày của chúng ta.
:: IPA: /ðɪs riˈnuːəbəl ˈsɪstəm ɪz ɪkˈspektəd tuː ˈdʒenərˌeɪt ˈθɜːˌdiː pəˈsent ʌv ˈaʊə ˈdeɪli ɪˌlekˈtrɪsəti rɪˈkwaɪəmənts./

[00:34.00] [[Facility Lead]] Thirty percent of our daily electricity will slash utility bills! Plus it cuts emissions.
:: Việt: Cung cấp tới 30% điện hằng ngày giúp giảm mạnh hóa đơn tiền điện lẫn phát thải đấy.
:: IPA: /ˈθɜːˌdiː pəˈsent ʌv ˈaʊə ˈdeɪli ɪˌlekˈtrɪsəti wɪl slæʃ juˈtɪləti bɪlz! plʌs ɪt kʌts ɪˈmɪʃənz./

[00:40.40] [[Engineer]] By reducing our dependence on traditional power grids, we will lower carbon emissions and operational costs.
:: Việt: Bằng cách giảm sự phụ thuộc vào lưới điện truyền thống, chúng ta sẽ giảm lượng khí thải carbon và chi phí vận hành.
:: IPA: /baɪ rəˈduːsɪŋ ˈaʊə dɪˈpendəns ɒn trəˈdɪʃənəl ˈpaʊə ɡrɪdz, wiː wɪl ˈləʊə ˈkɑːbən ɪˈmɪʃənz ənd ˌɒpərˈeɪʃənəl kɒsts./

[00:47.60] [[Facility Lead]] I will clear rooftop safety access for the solar contractors starting next Monday.
:: Việt: Thứ Hai tuần tới tôi sẽ dọn khu vực lối lên mái an toàn cho nhà thầu điện mặt trời.
:: IPA: /aɪ wɪl klɪə ˈruːfˌtɒp ˈseɪfti ˈækˌses fɔː ðə ˈsəʊlə ˈkɒnˌtræktəz ˈstɑːtɪŋ nekst ˈmʌndi./

# QUIZ
Q1: Where will the commercial solar panels be installed next month?
* [ ] In the employee parking lot
* [ ] At the company headquarters downtown
* [x] Across the entire rooftop of Facility A
* [ ] Along the perimeter fence of the factory
-- Explanation: The speaker specifies that installation will begin "across the entire rooftop of Facility A."

Q2: What percentage of daily electricity requirements is the solar system expected to generate?
* [ ] 15%
* [ ] 20%
* [ ] 50%
* [x] 30%
-- Explanation: The transcript explicitly states: "This renewable system is expected to generate thirty percent of our daily electricity requirements."

Q3: What combined benefits will reducing grid dependence bring to the plant?
* [x] Lower carbon emissions and reduced operational costs
* [ ] Full statutory exemption from municipal industrial real estate property taxes
* [ ] Doubled production capacity on assembly lines
* [ ] Surplus energy revenue sold to neighboring towns
-- Explanation: Engineer explains: "By reducing our dependence on traditional power grids, we will lower carbon emissions and operational costs."`;

export const LESSON_Q3_049_MD = `---
id: listen_toeic_q3_049
title: "Corporate Property Insurance & Claim Assessment"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:52"
category: "TOEIC Part 3"
accent: "en-US"
tags: ["Insurance", "Finance", "Business"]
---

# VOCABULARY
- deductible /dɪˈdʌk.tə.bəl/ (noun): mức miễn thường. E.g., The claim payment will be issued after subtracting the insurance deductible.
-- Detail: Số tiền tổn thất ban đầu mà người mua bảo hiểm tự chi trả trước khi công ty bảo hiểm thanh toán phần còn lại.
-- Collocations: annual deductible | lower deductible
- commercial /kəˈmɜːr.ʃəl/ (adj): thuộc thương mại, kinh doanh. E.g., The bank approved a commercial loan for warehouse expansion.
-- Detail: Thuộc hoạt động giao thương kinh doanh, cho thuê mặt bằng hoặc quảng cáo truyền thông thương mại.
-- Collocations: commercial property | commercial flight
- insurance /ɪnˈʃʊr.əns/ (noun): bảo hiểm. E.g., Please bring your health insurance card.
-- Detail: Hợp đồng chuyển giao rủi ro tài chính trước tai nạn, ốm đau, hư hỏng hàng hóa hay hỏa hoạn.
-- Collocations: health insurance | travel insurance
- warehouse /ˈwer.haʊs/ (noun): nhà kho, kho hàng. E.g., Barcodes track every pallet entering the central warehouse.
-- Detail: Nhà kho diện tích rộng có giá kệ cao dùng lưu trữ hàng hóa, phân loại và xuất nhập đơn số lượng lớn.
-- Collocations: central warehouse | warehouse inventory

# GRAMMAR
- Bị động với động từ khuyết thiếu (will be mailed)
-- Explanation: Cấu trúc "will be mailed" nhấn mạnh đối tượng hoặc kết quả chịu tác động hơn là người thực hiện, rất chuẩn mực trong thông báo vận hành.
-- Example: A reimbursement check will be mailed to your business address within three business days.
-- SentenceId: s_listen_toeic_q3_049_7
- Thì Hiện tại hoàn thành (has completed)
-- Explanation: Cụm "has completed" kết nối hành động đã hoàn tất hoặc mới diễn ra với tác động và kết quả hiện hữu ngay tại thời điểm nói.
-- Example: Our field adjuster has completed the assessment of the water damage at your warehouse location.
-- SentenceId: s_listen_toeic_q3_049_3

# TRANSCRIPT
[00:00.00] [[Brenda]] Hello Mr. Gallagher, this is Brenda from Commercial Claims Insurance checking in on claim number 408.
:: Việt: Chào ông Gallagher, tôi là Brenda từ Bảo hiểm Bồi thường Thương mại gọi cập nhật hồ sơ yêu cầu số 408.
:: IPA: /həˈloʊ ˈmɪstər. ˈɡæləɡər, ðɪs ɪz ˈbrendə frʌm kəˈmɜːrʃəl kleɪmz ˌɪnˈʃʊrəns ˈtʃekɪŋ ɪn ɑːn kleɪm ˈnʌmbər fɔːr oʊ eɪt./

[00:07.20] [[Mr. Gallagher]] Hi Brenda, glad to hear from you, did your adjuster finish inspecting our warehouse floor?
:: Việt: Chào Brenda, may quá cô gọi, thẩm định viên đã kiểm tra xong phần hư hại ở nhà kho của chúng tôi chưa?
:: IPA: /haɪ ˈbrendə, ɡlæd tuː hiːr frʌm juː, dɪd jɔːr əˈdʒʌstər ˈfɪnɪʃ ɪnˈspektɪŋ ˈaʊər ˈwerˌhaʊs flɔːr?/

[00:13.60] [[Brenda]] Our field adjuster has completed the assessment of the water damage at your warehouse location.
:: Việt: Giám định viên hiện trường của chúng tôi đã hoàn thành việc đánh giá thiệt hại do nước tại khu vực kho hàng của ông.
:: IPA: /ˈaʊər fiːld əˈdʒʌstər hæz kəmˈpliːtəd ði əˈsesmənt ʌv ðə ˈwɔːtər ˈdæmədʒ æt jɔːr ˈwerˌhaʊs loʊˈkeɪʃən./

[00:20.40] [[Mr. Gallagher]] Got it. What repair payout figure did the claims committee approve in total?
:: Việt: Vâng rõ rồi. Vậy hội đồng bảo hiểm đã duyệt mức chi trả sửa chữa tổng cộng là bao nhiêu?
:: IPA: /ɡɑːt ɪt. wʌt rɪˈper ˈpeɪˌaʊt ˈfɪɡjər dɪd ðə kleɪmz kəˈmɪti əˈpruːv ɪn ˈtoʊtəl?/

[00:26.40] [[Brenda]] The total approved repair cost is forty-five thousand dollars, minus your five-hundred-dollar deductible.
:: Việt: Tổng chi phí sửa chữa được phê duyệt là 45.000 đô la, trừ đi 500 đô la mức miễn thường của ông.
:: IPA: /ðə ˈtoʊtəl əˈpruːvd rɪˈper kɑːst ɪz ˈfɔːrtiˌfaɪv ˈθaʊzənd ˈdɑːlərz, ˈmaɪnəs jɔːr faɪv ˈhʌndrəd ˈdɑːlər dɪˈdʌktəbəl./

[00:32.40] [[Mr. Gallagher]] Forty-five thousand minus the five-hundred deductible covers our contractor quote. When will payment arrive?
:: Việt: Bốn mươi lăm nghìn trừ mức khấu trừ năm trăm đô là khớp báo giá thợ sửa luôn. Bao giờ tiền bồi thường được gửi về?
:: IPA: /ˈfɔːrti faɪv ˈθaʊzənd ˈmaɪnəs ðə faɪv ˈhʌndrəd dɪˈdʌktəbəl ˈkʌvərz ˈaʊər ˈkɑːnˌtræktər kwoʊt. wen wɪl ˈpeɪmənt ərˈaɪv?/

[00:38.80] [[Brenda]] A reimbursement check will be mailed to your business address within three business days.
:: Việt: Séc hoàn trả chi phí sẽ được gửi qua bưu điện đến địa chỉ kinh doanh của ông trong vòng 3 ngày làm việc.
:: IPA: /ə ˌriːɪmˈbɜːrsmənt tʃek wɪl biː meɪld tuː jɔːr ˈbɪznəs ˈæˌdres wɪˈðɪn θriː ˈbɪznəs deɪz./

[00:45.20] [[Mr. Gallagher]] Three business days is fast, thank you for guiding this claim through so smoothly.
:: Việt: Ba ngày làm việc nhanh quá—cảm ơn cô đã hỗ trợ duyệt hồ sơ trơn tru như vậy.
:: IPA: /θriː ˈbɪznəs deɪz ɪz fæst, θæŋk juː fɔːr ɡaɪdɪŋ ðɪs kleɪm θruː soʊ ˈsmuːðli./

# QUIZ
Q1: What caused the damage at Mr. Gallagher's warehouse?
* [ ] An electrical fire
* [x] Water damage
* [ ] Structural roof collapse
* [ ] Vandalism
-- Explanation: The claims adjuster mentions "the assessment of the water damage at your warehouse location."

Q2: How much is Mr. Gallagher's insurance deductible?
* [ ] $100
* [ ] $250
* [x] $500
* [ ] $1,000
-- Explanation: The transcript explicitly states: "minus your five-hundred-dollar deductible."

Q3: How and when will Mr. Gallagher receive his approved reimbursement?
* [ ] Picked up as a certified bank draft at the downtown branch
* [ ] Wired directly to his warehouse contractor later today
* [ ] Credited toward next year's commercial policy renewal
* [x] Mailed as a check within three business days
-- Explanation: Brenda states: "A reimbursement check will be mailed to your business address within three business days."`;

export const LESSON_Q3_050_MD = `---
id: listen_toeic_q3_050
title: "Automated Warehouse & Inventory Management"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:27"
category: "TOEIC Part 4"
accent: "en-US"
tags: ["Logistics", "Warehouse", "Automation"]
---

# VOCABULARY
- automated /ˈɑː.t̬ə.meɪ.t̬ɪd/ (adj): tự động hóa. E.g., The automated storage and retrieval system increased packing speed.
-- Detail: Vận hành tự động theo kịch bản lập trình sẵn, giảm bớt thao tác thủ công và sai sót con người.
-- Collocations: automated alert | automated workflow
- barcode /ˈbɑːr.koʊd/ (noun): mã vạch. E.g., Workers scan item barcodes to update stock levels in real time.
-- Detail: Chuỗi vạch đen trắng song song in trên nhãn để máy quét đọc nhanh mã hàng và lô sản xuất.
-- Collocations: scan a barcode | barcode scanner
- inventory audit /ˈɪn.vən.tɔːr.i ˈɑː.dɪt/ (noun): việc kiểm kê hàng tồn kho. E.g., The annual inventory audit will begin this Saturday.
-- Detail: Đợt kiểm đếm đối chiếu hàng hóa thực tế trên kệ kho với số liệu ghi nhận trên phần mềm quản lý.
-- Collocations: annual inventory audit | conduct an inventory audit
- warehouse /ˈwer.haʊs/ (noun): nhà kho, kho hàng. E.g., Barcodes track every pallet entering the central warehouse.
-- Detail: Nhà kho diện tích rộng có giá kệ cao dùng lưu trữ hàng hóa, phân loại và xuất nhập đơn số lượng lớn.
-- Collocations: central warehouse | warehouse inventory

# GRAMMAR
- Bị động với động từ khuyết thiếu (will be scanned)
-- Explanation: Cấu trúc "will be scanned" nhấn mạnh đối tượng hoặc kết quả chịu tác động hơn là người thực hiện, rất chuẩn mực trong thông báo vận hành.
-- Example: All incoming pallets will be scanned automatically upon entry to update inventory levels instantly.
-- SentenceId: s_listen_toeic_q3_050_3
- Thì Tương lai đơn công bố kế hoạch (will be)
-- Explanation: Dùng "will be" để đưa ra cam kết hỗ trợ ngay lúc giao tiếp, công bố mốc vận hành tiếp theo hoặc nêu dự báo chắc chắn.
-- Example: Brief hands-on training sessions will be conducted during your regular shifts over the next two days.
-- SentenceId: s_listen_toeic_q3_050_4

# TRANSCRIPT
[00:00.00] Here is an operational update for warehouse staff regarding our upgraded inventory management system.
:: Việt: Đây là cập nhật vận hành dành cho nhân viên kho về hệ thống quản lý tồn kho vừa được nâng cấp.
:: IPA: /hiːr ɪz æn ˌɑːpərˈeɪʃənəl əpˈdeɪt fɔːr ˈwerˌhaʊs stæf rɪˈɡɑːrdɪŋ ˈaʊər əpˈɡreɪdɪd ˌɪnvənˈtɔːri ˈmænədʒmənt ˈsɪstəm./

[00:06.20] Starting next Monday, we are transitioning to a fully automated barcode scanning system in Sector 4.
:: Việt: Bắt đầu từ Thứ Hai tuần tới, chúng ta sẽ chuyển sang hệ thống quét mã vạch tự động hoàn toàn tại Khu vực 4.
:: IPA: /ˈstɑːrtɪŋ nekst ˈmʌndi, wiː ɑːr trænˈzɪʃənɪŋ tuː ə ˈfʊli ˈɔːtəˌmeɪtɪd ˈbɑːrkoʊd ˈskænɪŋ ˈsɪstəm ɪn ˈsektər fɔːr./

[00:13.20] All incoming pallets will be scanned automatically upon entry to update inventory levels instantly.
:: Việt: Tất cả các kiện hàng pallet nhập kho sẽ được quét tự động ngay khi vào cửa để cập nhật số lượng tồn kho tức thì.
:: IPA: /ɔːl ˈɪnˌkʌmɪŋ ˈpæləts wɪl biː skænd ˌɔːtəˈmætɪkli əˈpɑːn ˈentri tuː əpˈdeɪt ˌɪnvənˈtɔːri ˈlevəlz ˈɪnstəntli./

[00:19.40] Brief hands-on training sessions will be conducted during your regular shifts over the next two days.
:: Việt: Các buổi đào tạo thực hành ngắn sẽ được tổ chức trong các ca làm việc thường lệ của các bạn trong 2 ngày tới.
:: IPA: /briːf ˌhænˈzɔːn ˈtreɪnɪŋ ˈseʃənz wɪl biː kənˈdʌktəd ˈdʊrɪŋ jɔːr ˈreɡjələr ʃɪfts ˈoʊvər ðə nekst tuː deɪz./

# QUIZ
Q1: What system is being introduced in Sector 4 next Monday?
* [x] A fully automated barcode scanning system
* [ ] Handwritten manual paper barcode inventory logging sheets
* [ ] RFID tracking wristbands
* [ ] Robotic forklifts
-- Explanation: The manager announces transitioning to "a fully automated barcode scanning system in Sector 4."

Q2: When will training sessions take place?
* [ ] On the weekend
* [x] During regular shifts over the next two days
* [ ] Next month after the launch
* [ ] After work hours
-- Explanation: The transcript explicitly states: "training sessions will be conducted during your regular shifts over the next two days."

Q3: How will incoming pallets update stock counts starting next Monday?
* [ ] Drivers will type quantities into tablet spreadsheets
* [ ] Supervisors will count items during overnight shifts
* [x] Pallets will be scanned automatically upon entry
* [ ] Clerks will attach printed tags at Sector 4 exits
-- Explanation: The speaker states: "All incoming pallets will be scanned automatically upon entry to update inventory levels instantly."`;

export const LESSON_Q3_051_MD = `---
id: listen_toeic_q3_051
title: "Agritech Smart Farming & Automated Irrigation"
audio_url: "tts://en-AU"
level: "Intermediate"
duration: "00:24"
category: "TOEIC Part 4"
accent: "en-AU"
tags: ["Agritech", "Agriculture", "Technology"]
---

# VOCABULARY
- irrigation /ˌɪr.əˈɡeɪ.ʃən/ (noun): sự tưới tiêu. E.g., Automated drip irrigation conserves water while maximizing crop yield.
-- Detail: Hệ thống dẫn nước và tưới tiêu chủ động phục vụ canh tác nông nghiệp hoặc chăm sóc mảng xanh.
-- Collocations: drip irrigation | irrigation schedule
- moisture /ˈmɔɪs.tʃɚ/ (noun): độ ẩm. E.g., Soil moisture sensors send real-time data to the farmer's tablet.
-- Detail: Hàm lượng hơi ẩm có trong không khí, đất trồng hoặc bề mặt hàng hóa nhạy cảm khi lưu kho.
-- Collocations: excess moisture | moisture control
- yield /jiːld/ (noun): năng suất thu hoạch. E.g., Smart farming techniques boosted overall crop yield by twenty percent.
-- Detail: Tỷ suất sinh lời hằng năm từ trái phiếu, cổ tức hoặc sản lượng thu hoạch đạt được trên mỗi lô.
-- Collocations: bond yield | high yield
- demonstration /ˌdem.ənˈstreɪ.ʃən/ (noun): buổi trình diễn sản phẩm, demo. E.g., Join our live software demonstration in conference room B.
-- Detail: Buổi trình diễn trực quan quy trình vận hành hoặc tính năng sản phẩm mới trước khách hàng.
-- Collocations: live demonstration | product demonstration

# GRAMMAR
- Liên từ tương phản / nhượng bộ (while)
-- Explanation: Từ nối "while" liên kết hai ý có tính đối chiếu hoặc phương án thay thế, giúp câu giao tiếp mạch lạc và sắc nét hơn.
-- Example: This smart technology reduces water consumption by thirty-five percent while improving crop yield.
-- SentenceId: s_listen_toeic_q3_051_4
- Cấu trúc đề xuất / cho phép (Let's)
-- Explanation: Cụm "Let's" thường đi cùng động từ nguyên mẫu (V0 hoặc to-V) để kêu gọi phối hợp hành động hoặc nêu lợi ích hỗ trợ.
-- Example: Let's walk through a live demonstration of our Smart Farm Precision Irrigation System.
-- SentenceId: s_listen_toeic_q3_051_1

# TRANSCRIPT
[00:00.00] Let's walk through a live demonstration of our Smart Farm Precision Irrigation System.
:: Việt: Hãy cùng xem buổi trình diễn trực tiếp Hệ thống Tưới tiêu Chính xác Nông trại Thông minh.
:: IPA: /lets wɔːk θruː ə laɪv ˌdemənˈstreɪʃən ʌv ˈaʊə smɑːt fɑːm priˈsɪʒən ˌɪrəˈɡeɪʃən ˈsɪstəm./

[00:05.80] Soil moisture sensors embedded throughout the field analyze ground conditions every fifteen minutes.
:: Việt: Các cảm biến độ ẩm đất được gắn khắp cánh đồng sẽ phân tích điều kiện lòng đất mỗi 15 phút một lần.
:: IPA: /sɔɪl ˈmɔɪstʃə ˈsensəz emˈbedɪd θruˈaʊt ðə fiːld ˈænəˌlaɪz ɡraʊnd kənˈdɪʃənz ˈevəri fɪfˈtiːn ˈmɪnəts./

[00:11.60] When moisture levels drop below optimum thresholds, the system triggers targeted drip irrigation automatically.
:: Việt: Khi mức độ ẩm giảm xuống dưới ngưỡng tối ưu, hệ thống sẽ tự động kích hoạt tưới nhỏ giọt theo mục tiêu.
:: IPA: /wen ˈmɔɪstʃə ˈlevəlz drɒp bɪˈləʊ ˈɒptəməm ˈθreˌʃəʊldz, ðə ˈsɪstəm ˈtrɪɡəz ˈtɑːɡətɪd drɪp ˌɪrəˈɡeɪʃən ˌɔːtəˈmætɪkli./

[00:17.80] This smart technology reduces water consumption by thirty-five percent while improving crop yield.
:: Việt: Công nghệ thông minh này giúp giảm 35% lượng nước tiêu thụ đồng thời nâng cao năng suất cây trồng.
:: IPA: /ðɪs smɑːt tekˈnɒlədʒi rəˈduːsəz ˈwɔːtə kənˈsʌmpʃən baɪ ˈθɜːdiˌfaɪv pəˈsent waɪl ˌɪmˈpruːvɪŋ krɒp jiːld./

# QUIZ
Q1: How often do the soil moisture sensors analyze ground conditions?
* [ ] Every 5 minutes
* [ ] Every 10 minutes
* [ ] Every hour
* [x] Every 15 minutes
-- Explanation: The director specifies that sensors "analyze ground conditions every fifteen minutes."

Q2: By how much does the smart irrigation system reduce water consumption?
* [x] 35%
* [ ] 15%
* [ ] 25%
* [ ] 50%
-- Explanation: The transcript explicitly states: "This smart technology reduces water consumption by thirty-five percent."

Q3: What triggers the smart irrigation system to activate drip watering?
* [ ] Fixed daily timers programmed at dawn and dusk
* [x] Soil moisture levels falling below optimal thresholds
* [ ] Regional weather advisories predicting hot winds
* [ ] Manual confirmation sent from a farm tablet
-- Explanation: The presenter explains: "When moisture levels drop below optimum thresholds, the system triggers targeted drip irrigation automatically."`;

export const LESSON_Q3_052_MD = `---
id: listen_toeic_q3_052
title: "Health Insurance Policy Renewal & Wellness Discounts"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:57"
category: "TOEIC Part 3"
accent: "en-US"
tags: ["Insurance", "Health", "Benefits"]
---

# VOCABULARY
- coverage /ˈkʌv.ɚ.ɪdʒ/ (noun): phạm vi bảo hiểm. E.g., Comprehensive health coverage includes dental and vision care.
-- Detail: Phạm vi bồi thường được ghi trong hợp đồng bảo hiểm hoặc vùng phủ sóng của mạng di động.
-- Collocations: medical coverage | full coverage
- premium /ˈpriː.mi.əm/ (noun): phí bảo hiểm. E.g., Policyholders can lower their monthly premiums by participating in wellness programs.
-- Detail: Mức phí đóng định kỳ để duy trì hiệu lực bảo hiểm; dưới dạng tính từ nghĩa là chất lượng thượng hạng.
-- Collocations: insurance premium | premium tier
- insurance /ɪnˈʃʊr.əns/ (noun): bảo hiểm. E.g., Please bring your health insurance card.
-- Detail: Hợp đồng chuyển giao rủi ro tài chính trước tai nạn, ốm đau, hư hỏng hàng hóa hay hỏa hoạn.
-- Collocations: health insurance | travel insurance
- policy /ˈpɑː.lə.si/ (noun): quy định, chính sách. E.g., The revised travel policy will take effect next month.
-- Detail: Bộ quy tắc ứng xử nội bộ, chính sách đổi trả hàng hay hợp đồng điều khoản bảo hiểm chính thức.
-- Collocations: return policy | company policy

# GRAMMAR
- Danh động từ V-ing sau giới từ (By completing)
-- Explanation: Sau giới từ trong cụm "By completing", động từ chuyển sang dạng V-ing để đóng vai trò như một danh từ chỉ hành động.
-- Example: By completing your online health assessment before Friday, you can unlock a ten percent discount on your premium.
-- SentenceId: s_listen_toeic_q3_052_5
- Câu cầu khiến hướng dẫn trực tiếp (Please log)
-- Explanation: Mở đầu bằng động từ nguyên mẫu "Please log..." nhằm mời gọi, hướng dẫn thao tác từng bước hoặc đưa lời khuyên thực tế.
-- Example: Please log into your member portal or contact your account representative to finalize your renewal terms.
-- SentenceId: s_listen_toeic_q3_052_7

# TRANSCRIPT
[00:00.00] [[Agent]] Hello Ms. Vance, this is Hannah from Apex Mutual Insurance calling about your annual health coverage renewal.
:: Việt: Chào bà Vance, tôi là Hannah từ Bảo hiểm Apex Mutual gọi trao đổi về kỳ gia hạn bảo hiểm sức khỏe hằng năm.
:: IPA: /həˈloʊ mɪz. væns, ðɪs ɪz ˈhænə frʌm ˈeɪˌpeks ˈmjuːtʃuəl ˌɪnˈʃʊrəns ˈkɔːlɪŋ əˈbaʊt jɔːr ˈænjuəl helθ ˈkʌvərədʒ rɪˈnuːəl./

[00:07.60] [[Ms. Vance]] Hi Hannah, when does my current group plan officially wrap up?
:: Việt: Chào Hannah, gói bảo hiểm nhóm hiện tại của tôi chính xác khi nào hết hạn thế cô?
:: IPA: /haɪ ˈhænə, wen dʌz maɪ ˈkɜːrənt ɡruːp plæn əˈfɪʃəli ræp ʌp?/

[00:12.30] [[Agent]] Your current group health policy is set to expire at the end of next month on November 30th.
:: Việt: Hợp đồng bảo hiểm sức khỏe nhóm hiện tại của bà dự kiến sẽ hết hạn vào cuối tháng tới, ngày 30 tháng 11.
:: IPA: /jɔːr ˈkɜːrənt ɡruːp helθ ˈpɑːləsi ɪz set tuː ɪkˈspaɪr æt ði end ʌv nekst mʌnθ ɑːn noʊˈvembər ˈθɜːrtiəθ./

[00:20.40] [[Ms. Vance]] November thirtieth gives me plenty of time. Are any renewal discounts available this year?
:: Việt: Ngày 30 tháng 11 thì vẫn còn dư thời gian. Năm nay có ưu đãi giảm phí gia hạn nào không?
:: IPA: /noʊˈvembər ˈθɜːrtiəθ ɡɪvz miː ˈplenti ʌv taɪm. ɑːr ˈeni rɪˈnuːəl dɪˈskaʊnts əˈveɪləbəl ðɪs jɪr?/

[00:26.80] [[Agent]] By completing your online health assessment before Friday, you can unlock a ten percent discount on your premium.
:: Việt: Bằng cách hoàn thành đánh giá sức khỏe trực tuyến trước Thứ Sáu, bà có thể nhận được mức giảm giá 10% cho phí bảo hiểm của mình.
:: IPA: /baɪ kəmˈpliːtɪŋ jɔːr ˈɔːnˌlaɪn helθ əˈsesmənt bɪˈfɔːr ˈfraɪdi, juː kæn ənˈlɑːk ə ten pərˈsent dɪˈskaʊnt ɑːn jɔːr ˈpriːmiəm./

[00:34.90] [[Ms. Vance]] Ten percent off just for completing a quick digital wellness questionnaire sounds great! How do I finalize?
:: Việt: Giảm 10% chỉ bằng việc hoàn thành khảo sát sức khỏe trực tuyến nghe hấp dẫn quá! Tôi chốt gia hạn bằng cách nào?
:: IPA: /ten pərˈsent ɔːf dʒʌst fɔːr kəmˈpliːtɪŋ ə kwɪk ˈdɪdʒətəl ˈwelnəs ˌkwestʃəˈner saʊndz ɡreɪt! haʊ duː aɪ ˈfaɪnəˌlaɪz?/

[00:42.50] [[Agent]] Please log into your member portal or contact your account representative to finalize your renewal terms.
:: Việt: Vui lòng đăng nhập vào cổng thông tin hội viên hoặc liên hệ với đại diện tài khoản của bà để hoàn tất các điều khoản gia hạn.
:: IPA: /pliːz lɔːɡ ˈɪntu jɔːr ˈmembər ˈpɔːrtəl ɔːr ˈkɑːnˌtækt jɔːr əˈkaʊnt ˌreprəˈzentətɪv tuː ˈfaɪnəˌlaɪz jɔːr rɪˈnuːəl tɜːrmz./

[00:49.70] [[Ms. Vance]] Wonderful, I will log into the portal tonight and submit my health assessment before Friday.
:: Việt: Tuyệt quá—tối nay tôi sẽ đăng nhập cổng thành viên và nộp bản đánh giá sức khỏe trước Thứ Sáu.
:: IPA: /ˈwʌndərfəl, aɪ wɪl lɔːɡ ˈɪntu ðə ˈpɔːrtəl təˈnaɪt ənd səbˈmɪt maɪ helθ əˈsesmənt bɪˈfɔːr ˈfraɪdi./

# QUIZ
Q1: When is Ms. Vance's current health policy set to expire?
* [ ] At the end of this week
* [ ] November 15th
* [x] November 30th
* [ ] End of the year
-- Explanation: Agent explicitly states that the policy expires "at the end of next month on November 30th."

Q2: What must Ms. Vance do to receive a 10% discount on her premium?
* [ ] Upgrade to a premium plan
* [ ] Refer a friend to the insurance company
* [ ] Pay for two years in advance
* [x] Complete an online health assessment before Friday
-- Explanation: The transcript mentions: "By completing your online health assessment before Friday, you can unlock a ten percent discount."

Q3: How can Ms. Vance finalize her annual health coverage renewal?
* [x] By logging into her member portal or contacting her account rep
* [ ] By mailing a notarized medical certificate to headquarters
* [ ] By scheduling an in-person clinic exam next Monday
* [ ] By visiting the downtown customer counter before November 30th
-- Explanation: The representative says: "Please log into your member portal or contact your account representative to finalize your renewal terms."`;

export const LESSON_Q3_053_MD = `---
id: listen_toeic_q3_053
title: "Rail Freight Schedule & Container Tracking"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:30"
category: "TOEIC Part 4"
accent: "en-US"
tags: ["Transport", "Logistics", "Rail"]
---

# VOCABULARY
- cargo /ˈkɑːr.ɡoʊ/ (noun): hàng hóa vận chuyển. E.g., Intermodal cargo trains carry goods across continental trade routes.
-- Detail: Lô hàng hóa thương mại vận chuyển số lượng lớn qua đường biển, đường hàng không hoặc đường bộ.
-- Collocations: perishable cargo | cargo container
- shipping /ˈʃɪp.ɪŋ/ (noun): vận chuyển hàng hóa. E.g., Please double-check customs invoices before international shipping.
-- Detail: Hoạt động vận chuyển giao hàng đường bộ, đường biển hoặc cước phí giao hàng tính trên đơn.
-- Collocations: free shipping | shipping address
- clients /ˈklaɪ.ənts/ (noun): khách hàng (dịch vụ chuyên nghiệp). E.g., Our consulting team meets international clients every Tuesday.
-- Detail: Tập khách hàng hoặc doanh nghiệp ký hợp đồng sử dụng dịch vụ chuyên sâu dài hạn.
-- Collocations: corporate clients | retain clients
- update /ˈʌp.deɪt/ (noun): bản cập nhật mới. E.g., Software engineers rolled out a critical security update.
-- Detail: Thông tin tình hình mới nhất hoặc bản cập nhật tính năng, bản vá an toàn cho hệ thống.
-- Collocations: status update | install an update

# GRAMMAR
- Bị động với động từ khuyết thiếu (will be extended)
-- Explanation: Cấu trúc "will be extended" nhấn mạnh đối tượng hoặc kết quả chịu tác động hơn là người thực hiện, rất chuẩn mực trong thông báo vận hành.
-- Example: Due to track upgrades in the Midwest region, total transit time to the West Coast will be extended by twelve hours.
-- SentenceId: s_listen_toeic_q3_053_3
- Câu bị động (is scheduled)
-- Explanation: Dạng bị động "is scheduled" đưa sự việc hoặc đối tượng được xử lý làm trọng tâm câu nhằm tạo giọng điệu khách quan, chuyên nghiệp.
-- Example: Freight Train 801 carrying your industrial cargo is scheduled to depart from the Chicago yard tomorrow at 6 AM.
-- SentenceId: s_listen_toeic_q3_053_2

# TRANSCRIPT
[00:00.00] Shipping clients of Trans-Continental Freight Services should review this timetable update for Train 801.
:: Việt: Quý khách hàng vận chuyển của Trans-Continental Freight Services vui lòng xem cập nhật lịch trình Tàu 801.
:: IPA: /ˈʃɪpɪŋ ˈklaɪənts ʌv trænz ˌkɑːntəˈnentəl freɪt ˈsɜːrvəsəz ʃʊd ˌriːˈvjuː ðɪs ˈtaɪmˌteɪbəl əpˈdeɪt fɔːr treɪn eɪt oʊ wʌn./

[00:06.20] Freight Train 801 carrying your industrial cargo is scheduled to depart from the Chicago yard tomorrow at 6 AM.
:: Việt: Tàu chở hàng 801 mang hàng hóa công nghiệp của quý vị được lên lịch khởi hành từ ga Chicago vào 6 giờ sáng mai.
:: IPA: /freɪt treɪn eɪt oʊ wʌn ˈkæriɪŋ jɔːr ˌɪnˈdʌstriəl ˈkɑːrˌɡoʊ ɪz ˈskedʒʊld tuː dɪˈpɑːrt frʌm ðə ʃəˈkɑːˌɡoʊ jɑːrd təˈmɑːˌroʊ æt sɪks ˌeɪ ˈem./

[00:14.40] Due to track upgrades in the Midwest region, total transit time to the West Coast will be extended by twelve hours.
:: Việt: Do việc nâng cấp đường sắt tại khu vực Trung Tây, tổng thời gian di chuyển đến Bờ Tây sẽ kéo dài thêm 12 tiếng.
:: IPA: /duː tuː træk əpˈɡreɪdz ɪn ðə ˌmɪˈdwest ˈriːdʒən, ˈtoʊtəl ˈtrænzɪt taɪm tuː ðə west koʊst wɪl biː ɪkˈstendəd baɪ twelv ˈaʊərz./

[00:23.40] Live GPS tracking links for all registered containers are now accessible through our online portal.
:: Việt: Đường liên kết theo dõi GPS trực tiếp cho tất cả các container đã đăng ký hiện có thể truy cập qua cổng thông tin trực tuyến của chúng tôi.
:: IPA: /laɪv ˈɡiːpiˈes ˈtrækɪŋ lɪŋks fɔːr ɔːl ˈredʒɪstərd kənˈteɪnərz ɑːr naʊ ækˈsesəbəl θruː ˈaʊər ˈɔːnˌlaɪn ˈpɔːrtəl./

# QUIZ
Q1: Where will Freight Train 801 depart from tomorrow at 6 AM?
* [ ] Detroit yard
* [x] Chicago yard
* [ ] Denver terminal
* [ ] Los Angeles port
-- Explanation: The coordinator states that Freight Train 801 is "scheduled to depart from the Chicago yard tomorrow at 6 AM."

Q2: By how long will the transit time to the West Coast be extended?
* [ ] 6 hours
* [ ] 24 hours
* [x] 12 hours
* [ ] 48 hours
-- Explanation: The transcript explicitly states: "total transit time to the West Coast will be extended by twelve hours."

Q3: How can clients monitor real-time container tracking for Train 801?
* [ ] By calling the Chicago railyard dispatcher hourly
* [ ] By subscribing to daily faxed arrival summaries
* [ ] By checking automated station screens at destination terminals
* [x] Through live GPS links on the company's online portal
-- Explanation: The speaker mentions: "Live GPS tracking links for all registered containers are now accessible through our online portal."`;

export const LESSON_Q3_054_MD = `---
id: listen_toeic_q3_054
title: "Global Supply Chain Audit & Supplier Compliance"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:53"
category: "TOEIC Part 3"
accent: "en-US"
tags: ["Supply Chain", "Global", "Compliance"]
---

# VOCABULARY
- vendor /ˈven.dɚ/ (noun): nhà cung ứng. E.g., All overseas vendors must comply with international labor regulations.
-- Detail: Đơn vị cung ứng thiết bị, phần mềm bên thứ ba hoặc người bán hàng rong đường phố.
-- Collocations: approved vendor | street food vendor
- audit /ˈɑː.dɪt/ (noun / verb): việc kiểm tra đánh giá. E.g., Annual vendor audits ensure ethical sourcing standards.
-- Detail: Đợt kiểm tra đối chiếu độc lập đối với sổ sách tài chính, hàng tồn kho hoặc độ an toàn hệ thống.
-- Collocations: conduct an audit | inventory audit
- procurement /prəˈkjʊr.mənt/ (noun): sự thu mua, cung ứng vật tư. E.g., The procurement department negotiated better bulk material pricing.
-- Detail: Nghiệp vụ tìm kiếm nhà cung cấp, đàm phán giá và đặt mua nguyên vật liệu cho dây chuyền sản xuất.
-- Collocations: procurement team | sustainable procurement
- overseas /ˌoʊ.vɚˈsiːz/ (adj): nước ngoài, hải ngoại. E.g., Inspectors checked container seals before overseas transit.
-- Detail: Ở nước ngoài hoặc liên quan tới vận chuyển, đối tác kinh doanh bên kia đại dương.
-- Collocations: overseas shipment | study overseas

# GRAMMAR
- Cấu trúc gợi ý tình huống (What if...?)
-- Explanation: Mẫu câu "What if...?" dùng để nhẹ nhàng đề xuất một phương án mới hoặc hỏi ý kiến đối phương trước khi thống nhất.
-- Example: Third-party labor and safety audits make our sourcing transparent. What if a supplier misses compliance marks?
-- SentenceId: s_listen_toeic_q3_054_4
- Cụm giới từ / Phân từ rút gọn dẫn ngữ cảnh
-- Explanation: Cụm "Before our vendor summit starts," cung cấp bối cảnh thời gian hoặc xác định nhanh nhóm chủ thể thực hiện hành động giúp câu súc tích.
-- Example: Before our vendor summit starts, let's verify next year's global supply chain compliance benchmarks.
-- SentenceId: s_listen_toeic_q3_054_1

# TRANSCRIPT
[00:00.00] [[Auditor]] Before our vendor summit starts, let's verify next year's global supply chain compliance benchmarks.
:: Việt: Trước khi hội nghị nhà cung cấp bắt đầu, mình rà lại các tiêu chuẩn tuân thủ chuỗi cung ứng toàn cầu năm tới nhé.
:: IPA: /bɪˈfɔːr ˈaʊər ˈvendɚ ˈsʌmət stɑːrts, lets ˈverəˌfaɪ nekst jɪrz ˈɡloʊbəl səˈplaɪ tʃeɪn kəmˈplaɪəns ˈbentʃˌmɑːrks./

[00:06.40] [[Manager]] Sure. Which new factory checks become mandatory in January?
:: Việt: Được thôi. Từ tháng Giêng các nhà máy sẽ phải kiểm tra bắt buộc hạng mục mới nào?
:: IPA: /ʃʊr. wɪtʃ nuː ˈfæktəri tʃeks bɪˈkʌm ˈmændəˌtɔːri ɪn ˈdʒænjuˌeri?/

[00:10.70] [[Auditor]] Starting in January, all overseas manufacturing vendors will undergo mandatory third-party labor and safety audits.
:: Việt: Bắt đầu từ tháng 1, tất cả các nhà cung ứng sản xuất tại nước ngoài sẽ phải trải qua các cuộc kiểm tra lao động và an toàn bắt buộc từ bên thứ ba.
:: IPA: /ˈstɑːrtɪŋ ɪn ˈdʒænjuˌeri, ɔːl ˈoʊvərˈsiːz ˌmænjəˈfæktʃərɪŋ ˈvendərz wɪl ˌʌndərˈɡoʊ ˈmændəˌtɔːri θɜːrd ˈpɑːrti ˈleɪbər ənd ˈseɪfti ˈɑːdəts./

[00:17.50] [[Manager]] Third-party labor and safety audits make our sourcing transparent. What if a supplier misses compliance marks?
:: Việt: Kiểm toán độc lập về lao động và an toàn giúp nguồn cung minh bạch hơn. Nếu nhà cung cấp không đạt chuẩn thì sao?
:: IPA: /θɜːrd ˈpɑːrti ˈleɪbər ənd ˈseɪfti ˈɑːdəts meɪk ˈaʊər ˈsɔːrsɪŋ trænˈsperənt. wʌt ɪf ə səˈplaɪər mɪsəz kəmˈplaɪəns mɑːrks?/

[00:24.70] [[Auditor]] Vendors who fail to meet our compliance benchmarks within sixty days will have their contracts suspended immediately.
:: Việt: Các nhà cung ứng không đạt chuẩn tuân thủ của chúng ta trong vòng 60 ngày sẽ bị đình chỉ hợp đồng ngay lập tức.
:: IPA: /ˈvendərz huː feɪl tuː miːt ˈaʊər kəmˈplaɪəns ˈbentʃˌmɑːrks wɪˈðɪn ˈsɪksti deɪz wɪl hæv ðer ˈkɑːnˌtrækts səˈspendɪd ˌɪˈmiːˌdiːətli./

[00:32.30] [[Manager]] A sixty-day grace period before suspension is fair. How are we coaching overseas partners beforehand?
:: Việt: Cho hạn 60 ngày khắc phục trước khi đình chỉ là công bằng. Mình hỗ trợ đối tác nước ngoài chuẩn bị trước thế nào?
:: IPA: /ə ˈsɪksti deɪ ɡreɪs ˈpɪriəd bɪˈfɔːr səˈspenʃən ɪz fer. haʊ ɑːr wiː ˈkoʊtʃɪŋ ˈoʊvərˈsiːz ˈpɑːrtnərz bɪˈfɔːrˌhænd?/

[00:39.10] [[Auditor]] Our regional procurement managers will conduct informational webinars next week to assist vendors with preparation.
:: Việt: Các quản lý cung ứng khu vực của chúng ta sẽ tổ chức các buổi hội thảo trực tuyến hướng dẫn vào tuần tới để hỗ trợ các nhà cung ứng chuẩn bị.
:: IPA: /ˈaʊər ˈriːdʒənəl proʊˈkjʊrmənt ˈmænədʒərz wɪl ˈkɑːndəkt ˌɪnfərˈmeɪʃənəl ˈwebəˌnɑːrz nekst wiːk tuː əˈsɪst ˈvendərz wɪð ˌprepərˈeɪʃən./

[00:45.90] [[Manager]] Webinars next week will cover every question, I will circulate the registration link to buyers today.
:: Việt: Hội thảo tuần tới sẽ giải đáp hết thắc mắc, hôm nay tôi gửi đường dẫn đăng ký cho các bên thu mua.
:: IPA: /ˈwebəˌnɑːrz nekst wiːk wɪl ˈkʌvər ˈevəri ˈkwestʃən, aɪ wɪl ˈsɜːrkjəˌleɪt ðə ˌredʒɪˈstreɪʃən lɪŋk tuː ˈbaɪəz təˈdeɪ./

# QUIZ
Q1: What mandatory requirement will overseas vendors undergo starting in January?
* [x] Third-party labor and safety audits
* [ ] Price reduction negotiations
* [ ] Transition to automated packaging
* [ ] Mandatory relocation to new facilities
-- Explanation: The VP announces that vendors "will undergo mandatory third-party labor and safety audits."

Q2: How many days do vendors have to meet compliance benchmarks before contract suspension?
* [ ] 30 days
* [x] 60 days
* [ ] 45 days
* [ ] 90 days
-- Explanation: The transcript explicitly states: "Vendors who fail to meet our compliance benchmarks within sixty days will have their contracts suspended."

Q3: What support will regional procurement managers offer vendors next week?
* [ ] Subsidized safety gear shipped to overseas plants
* [ ] Extended payment terms for compliant factories
* [x] Informational webinars to assist with audit preparation
* [ ] Individual legal exemptions for smaller manufacturers
-- Explanation: Auditor states: "Our regional procurement managers will conduct informational webinars next week to assist vendors with preparation."`;

export const LESSON_Q3_055_MD = `---
id: listen_toeic_q3_055
title: "5G Infrastructure Expansion & Fiber Optic Network"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:29"
category: "TOEIC Part 4"
accent: "en-US"
tags: ["Telecom", "Technology", "Infrastructure"]
---

# VOCABULARY
- bandwidth /ˈbænd.wɪdθ/ (noun): băng thông mạng. E.g., Upgrading fiber optic lines increases network bandwidth significantly.
-- Detail: Dung lượng truyền tải của đường mạng trong một giây; nghĩa bóng chỉ quỹ thời gian và sức lực cá nhân.
-- Collocations: network bandwidth | mental bandwidth
- coverage /ˈkʌv.ɚ.ɪdʒ/ (noun): vùng phủ sóng. E.g., The expansion project aims to broaden 5G coverage across rural districts.
-- Detail: Phạm vi bồi thường được ghi trong hợp đồng bảo hiểm hoặc vùng phủ sóng của mạng di động.
-- Collocations: medical coverage | full coverage
- infrastructure /ˈɪn.frəˌstrʌk.tʃɚ/ (noun): hạ tầng kỹ thuật. E.g., Investing in modern telecom infrastructure enhances data connection stability.
-- Detail: Hệ thống nền tảng vật lý hoặc điện toán đám mây nâng đỡ hoạt động giao thông, năng lượng hay phần mềm.
-- Collocations: cloud infrastructure | upgrade infrastructure
- shareholders /ˈʃerˌhoʊl.dɚz/ (noun): các cổ đông. E.g., The CEO briefed shareholders on annual dividend growth.
-- Detail: Tập thể các cổ đông góp vốn cùng hưởng cổ tức và theo dõi báo cáo kết quả kinh doanh.
-- Collocations: brief shareholders | return to shareholders

# GRAMMAR
- Thì Hiện tại hoàn thành (has expanded)
-- Explanation: Cụm "has expanded" kết nối hành động đã hoàn tất hoặc mới diễn ra với tác động và kết quả hiện hữu ngay tại thời điểm nói.
-- Example: This infrastructure expansion has expanded high-speed mobile data coverage to an additional three hundred thousand residents.
-- SentenceId: s_listen_toeic_q3_055_3
- Cụm giới từ / Phân từ rút gọn dẫn ngữ cảnh
-- Explanation: Cụm "During this afternoon's shareholder call," cung cấp bối cảnh thời gian hoặc xác định nhanh nhóm chủ thể thực hiện hành động giúp câu súc tích.
-- Example: During this afternoon's shareholder call, we are highlighting milestones from our regional telecom network upgrade.
-- SentenceId: s_listen_toeic_q3_055_1

# TRANSCRIPT
[00:00.00] During this afternoon's shareholder call, we are highlighting milestones from our regional telecom network upgrade.
:: Việt: Trong cuộc họp cổ đông chiều nay, chúng tôi xin điểm lại các cột mốc nâng cấp hạ tầng viễn thông khu vực.
:: IPA: /ˈdʊrɪŋ ðɪs ˌæftərˈnuːnz ˈʃerˌhoʊldər kɔːl, wiː ɑːr ˈhaɪˌlaɪtɪŋ ˈmaɪlˌstoʊnz frʌm ˈaʊər ˈriːdʒənəl ˈteləˌkɑːm ˈneˌtwɜːrk əpˈɡreɪd./

[00:06.60] Over the past quarter, our engineering team installed two hundred new 5G cellular towers across the metro area.
:: Việt: Trong quý qua, đội ngũ kỹ thuật của chúng tôi đã lắp đặt 200 trạm phát sóng 5G mới trên khắp khu vực đô thị.
:: IPA: /ˈoʊvər ðə pæst ˈkwɔːrtər, ˈaʊər ˈendʒəˈnɪrɪŋ tiːm ˌɪnˈstɔːld tuː ˈhʌndrəd nuː faɪv dʒiː ˈseljələr ˈtaʊərz əˈkrɔːs ðə ˈmeˌtroʊ ˈeriə./

[00:14.40] This infrastructure expansion has expanded high-speed mobile data coverage to an additional three hundred thousand residents.
:: Việt: Việc mở rộng hạ tầng này đã mở rộng vùng phủ sóng dữ liệu di động tốc độ cao tới thêm 300.000 người dân.
:: IPA: /ðɪs ˌɪnfrəˈstrʌktʃər ɪkˈspænʃən hæz ɪkˈspændəd ˈhaɪˌspiːd ˈmoʊbəl ˈdeɪtə ˈkʌvərədʒ tuː æn əˈdɪʃənəl θriː ˈhʌndrəd ˈθaʊzənd ˈrezɪdənts./

[00:21.40] Next month, we will begin upgrading our backbone fiber optic cables to support growing enterprise bandwidth demands.
:: Việt: Tháng tới, chúng tôi sẽ bắt đầu nâng cấp hệ thống cáp quang trục chính để đáp ứng nhu cầu băng thông doanh nghiệp đang gia tăng.
:: IPA: /nekst mʌnθ, wiː wɪl bɪˈɡɪn əpˈɡreɪdɪŋ ˈaʊər ˈbækˌboʊn ˈfaɪbər ˈɑːptɪk ˈkeɪbəlz tuː səˈpɔːrt ˈɡroʊɪŋ ˈentərˌpraɪz ˈbændwɪdθ dɪˈmændz./

# QUIZ
Q1: How many new 5G cellular towers were installed over the past quarter?
* [ ] 100
* [ ] 300
* [ ] 500
* [x] 200
-- Explanation: The director states: "our engineering team installed two hundred new 5G cellular towers."

Q2: What project will begin next month?
* [x] Upgrading backbone fiber optic cables
* [ ] Building new data centers
* [ ] Launching satellite TV services
* [ ] Replacing legacy telephone lines
-- Explanation: The transcript explicitly mentions: "Next month, we will begin upgrading our backbone fiber optic cables."

Q3: How many more residents now receive high-speed mobile coverage from the expansion?
* [ ] 50,000 rural subscribers
* [x] 300,000 additional residents
* [ ] 120,000 downtown commuters
* [ ] 500,000 business clients
-- Explanation: The announcement notes: "This infrastructure expansion has expanded high-speed mobile data coverage to an additional three hundred thousand residents."`;

export const LESSON_Q3_056_MD = `---
id: listen_toeic_q3_056
title: "Agricultural Commodities Market & Grain Export Limits"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:27"
category: "TOEIC Part 4"
accent: "en-US"
tags: ["Commodities", "Trade", "Agriculture"]
---

# VOCABULARY
- commodity /kəˈmɑː.də.t̬i/ (noun): hàng hóa thương phẩm. E.g., Please review the term "commodity" before the next business update.
-- Detail: Hàng hóa nguyên liệu chuẩn hóa giao dịch số lượng lớn như cà phê, gạo, đồng hoặc dầu thô.
-- Collocations: commodity market | staple commodity
- quota /ˈkwoʊ.t̬ə/ (noun): hạn ngạch xuất nhập khẩu. E.g., The government imposed a seasonal export quota on grain shipments.
-- Detail: Hạn mức số lượng tối đa hàng hóa được phép xuất nhập khẩu hoặc chỉ tiêu doanh số được giao.
-- Collocations: import quota | sales quota
- market /ˈmɑːr.kɪt/ (noun): thị trường. E.g., Research analysts identified strong growth in the regional market.
-- Detail: Thị trường tiêu thụ hàng hóa dịch vụ; hoặc khu vực mua bán mở ngoài trời.
-- Collocations: target market | farmers' market
- international /ˌɪn.t̬ɚˈnæʃ.ən.əl/ (adj): quốc tế. E.g., We handle international customs clearance for export shipments.
-- Detail: Liên quan đến hợp tác, đi lại hoặc tiêu chuẩn áp dụng chung giữa nhiều quốc gia trên thế giới.
-- Collocations: international terminal | international standard

# GRAMMAR
- Thì Hiện tại hoàn thành (have introduced)
-- Explanation: Cụm "have introduced" kết nối hành động đã hoàn tất hoặc mới diễn ra với tác động và kết quả hiện hữu ngay tại thời điểm nói.
-- Example: In response, major exporting nations have introduced seasonal export quotas to stabilize domestic food supplies.
-- SentenceId: s_listen_toeic_q3_056_3
- Thì Tương lai đơn công bố kế hoạch (will remain)
-- Explanation: Dùng "will remain" để đưa ra cam kết hỗ trợ ngay lúc giao tiếp, công bố mốc vận hành tiếp theo hoặc nêu dự báo chắc chắn.
-- Example: Analysts predict that grain price volatility will remain high until official harvest projections are released next Tuesday.
-- SentenceId: s_listen_toeic_q3_056_4

# TRANSCRIPT
[00:00.00] Welcome to today's morning commodity market report covering international agricultural grain futures.
:: Việt: Chào mừng đến với bản tin thị trường hàng hóa sáng nay về hợp đồng tương lai ngũ cốc nông nghiệp quốc tế.
:: IPA: /ˈwelkəm tuː təˈdeɪz ˈmɔːrnɪŋ ˈmɑːrkət riˈpɔːrt ˈkʌvərɪŋ ˌɪntərˈnæʃənəl ˌæɡrəˈkʌltʃərəl ɡreɪn ˈfjuːtʃərz./

[00:05.00] Wheat prices surged by eight percent this morning following news of unexpected drought conditions in South America.
:: Việt: Giá lúa mì đã tăng vọt 8% vào sáng nay sau tin tức về tình trạng hạn hán bất ngờ tại Nam Mỹ.
:: IPA: /wiːt ˈpraɪsəz sɜːrdʒd baɪ eɪt pərˈsent ðɪs ˈmɔːrnɪŋ ˈfɑːloʊɪŋ nuːz ʌv ˌʌnɪkˈspektɪd draʊt kənˈdɪʃənz ɪn saʊθ əˈmerəkə./

[00:12.40] In response, major exporting nations have introduced seasonal export quotas to stabilize domestic food supplies.
:: Việt: Để ứng phó, các quốc gia xuất khẩu lớn đã áp dụng hạn ngạch xuất khẩu theo mùa nhằm ổn định nguồn cung thực phẩm trong nước.
:: IPA: /ɪn rɪˈspɑːns, ˈmeɪdʒər ɪkˈspɔːrtɪŋ ˈneɪʃənz hæv ˌɪntrəˈduːst ˈsiːzənəl ˈekspɔːrt ˈkwoʊtəz tuː ˈsteɪbəˌlaɪz dəˈmestɪk fuːd səˈplaɪz./

[00:19.00] Analysts predict that grain price volatility will remain high until official harvest projections are released next Tuesday.
:: Việt: Các nhà phân tích dự báo sự biến động giá ngũ cốc sẽ tiếp tục ở mức cao cho đến khi báo cáo dự báo thu hoạch chính thức được công bố vào Thứ Ba tuần tới.
:: IPA: /ˈænəlɪsts prɪˈdɪkt ðæt ɡreɪn praɪs ˌvɑːləˈtɪləti wɪl rɪˈmeɪn haɪ ənˈtɪl əˈfɪʃəl ˈhɑːrvəst prəˈdʒekʃənz ɑːr riˈliːst nekst ˈtuːzdi./

# QUIZ
Q1: By how much did wheat prices surge this morning?
* [ ] 5%
* [ ] 12%
* [x] 8%
* [ ] 15%
-- Explanation: The analyst reports that "Wheat prices surged by eight percent this morning."

Q2: When will official harvest projections be released?
* [ ] Tomorrow morning
* [ ] This Friday
* [ ] At the end of the month
* [x] Next Tuesday
-- Explanation: The transcript explicitly states: "until official harvest projections are released next Tuesday."

Q3: How have major exporting nations reacted to the sharp increase in wheat prices?
* [x] By introducing seasonal export quotas to stabilize domestic supply
* [ ] By subsidizing fertilizer imports for overseas farmers
* [ ] By suspending commodity futures trading through Friday
* [ ] By releasing emergency grain reserves at discounted prices
-- Explanation: The market report notes: "In response, major exporting nations have introduced seasonal export quotas to stabilize domestic food supplies."`;

export const LESSON_Q3_057_MD = `---
id: listen_toeic_q3_057
title: "Supermarket Supply Chain & Shelf Inventory Management"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:29"
category: "TOEIC Part 4"
accent: "en-US"
tags: ["Retail", "Supermarket", "Logistics"]
---

# VOCABULARY
- perishable /ˈper.ɪ.ʃə.bəl/ (adj): dễ hư hỏng. E.g., Perishable goods must be stored in refrigerated units immediately.
-- Detail: Hàng hóa thực phẩm tươi sống, hoa quả hoặc dược phẩm dễ hư hỏng nếu không bảo quản lạnh kịp thời.
-- Collocations: perishable cargo | perishable groceries
- replenishment /rɪˈplen.ɪʃ.mənt/ (noun): sự bổ sung hàng hóa. E.g., Overnight shelf replenishment ensures full availability for morning shoppers.
-- Detail: Hoạt động nhập bổ sung kịp thời hàng hóa lên kệ bán hoặc kho đệm trước khi hết tồn kho.
-- Collocations: automated replenishment | stock replenishment
- automated tracking /ˌɑː.t̬ə.meɪ.t̬ɪd ˈtræk.ɪŋ/ (noun): theo dõi tự động. E.g., Automated tracking alerts staff when product inventory runs low.
-- Detail: Hệ thống tự động cập nhật hành trình kiện hàng theo thời gian thực ngay sau mỗi lần quét mã.
-- Collocations: enable automated tracking | automated tracking system
- supervisors /ˈsuː.pɚ.vaɪ.zɚz/ (noun): người giám sát, quản lý trực tiếp. E.g., Floor supervisors collect shift inspection checklists every evening.
-- Detail: Cấp quản lý trực tiếp phân công ca làm, theo dõi chất lượng và đảm bảo an toàn tại tổ đội.
-- Collocations: shift supervisors | report to supervisors

# GRAMMAR
- Động từ khuyết thiếu chỉ nghĩa vụ / lời khuyên (should)
-- Explanation: Cụm "should review" dùng "should" để nêu khuyến nghị hợp lý, nhắc nhở quy định bắt buộc hoặc bày tỏ nhu cầu cần thiết.
-- Example: Floor supervisors should review this quick update covering perishable replenishment in the produce aisles.
-- SentenceId: s_listen_toeic_q3_057_1
- Động từ nguyên mẫu chỉ mục đích (to ensure)
-- Explanation: Cụm "to ensure..." trả lời câu hỏi "để làm gì", giải thích mục tiêu trực tiếp của hành động được nêu ở mệnh đề chính.
-- Example: Floor staff must scan item barcodes whenever restocking display shelves to ensure accuracy in central stock counts.
-- SentenceId: s_listen_toeic_q3_057_3

# TRANSCRIPT
[00:00.00] Floor supervisors should review this quick update covering perishable replenishment in the produce aisles.
:: Việt: Các giám sát viên tầng hàng vui lòng nắm nhanh cập nhật bổ sung hàng tươi sống tại khu rau củ quả.
:: IPA: /flɔːr ˌsuːpərˈvaɪzərz ʃʊd ˌriːˈvjuː ðɪs kwɪk əpˈdeɪt ˈkʌvərɪŋ ˈperɪʃəbəl rɪˈplenɪʃmənt ɪn ðə prəˈduːs aɪlz./

[00:06.20] To minimize waste of perishable items, we are implementing an automated inventory replenishment system starting today.
:: Việt: Để giảm thiểu hao hụt các mặt hàng dễ hư hỏng, chúng ta sẽ triển khai hệ thống bổ sung hàng hóa tự động bắt đầu từ hôm nay.
:: IPA: /tuː ˈmɪnəˌmaɪz weɪst ʌv ˈperɪʃəbəl ˈaɪtəmz, wiː ɑːr ˈɪmpləˌmentɪŋ æn ˈɔːtəˌmeɪtɪd ˌɪnvənˈtɔːri rɪˈplenɪʃmənt ˈsɪstəm ˈstɑːrtɪŋ təˈdeɪ./

[00:13.20] Floor staff must scan item barcodes whenever restocking display shelves to ensure accuracy in central stock counts.
:: Việt: Nhân viên gian hàng phải quét mã vạch sản phẩm mỗi khi chất thêm hàng lên kệ trưng bày để đảm bảo độ chính xác của số lượng tồn kho trung tâm.
:: IPA: /flɔːr stæf mʌst skæn ˈaɪtəm ˈbɑːrkoʊdz weˈnevər riˈstɑːkɪŋ dɪˈspleɪ ʃelvz tuː enˈʃʊr ˈækjərəsi ɪn ˈsentrəl stɑːk kaʊnts./

[00:20.60] Mandatory fifteen-minute training sessions on the new handheld scanners will take place in the breakroom at 2 PM.
:: Việt: Các buổi đào tạo 15 phút bắt buộc về máy quét cầm tay mới sẽ diễn ra tại phòng nghỉ vào lúc 2 giờ chiều.
:: IPA: /ˈmændəˌtɔːri fɪfˈtiːn ˈmɪnət ˈtreɪnɪŋ ˈseʃənz ɑːn ðə nuː ˈhændˈheld ˈskænərz wɪl teɪk pleɪs ɪn ðə ˈbreɪkˌruːm æt tuː ˌpiː ˈem./

# QUIZ
Q1: Why is the supermarket implementing an automated replenishment system?
* [ ] To reduce floor staff working hours
* [x] To minimize waste of perishable items
* [ ] To increase product retail prices
* [ ] To prepare for store renovation
-- Explanation: The manager specifies that the system is being introduced "To minimize waste of perishable items."

Q2: What will take place in the breakroom at 2 PM?
* [ ] A quarterly performance evaluation
* [ ] A safety inspection
* [x] Mandatory 15-minute training sessions on new scanners
* [ ] A union representative meeting
-- Explanation: The transcript explicitly states: "Mandatory fifteen-minute training sessions on the new handheld scanners will take place in the breakroom at 2 PM."

Q3: What must floor staff do whenever restocking produce display shelves?
* [ ] Record crate expiration dates on clipboard sheets
* [ ] Store unsold produce inside cold lockers overnight
* [ ] Weigh each display basket prior to store opening
* [x] Scan item barcodes to keep central stock counts accurate
-- Explanation: The supervisor instructs: "Floor staff must scan item barcodes whenever restocking display shelves to ensure accuracy in central stock counts."`;

export const LESSON_Q3_058_MD = `---
id: listen_toeic_q3_058
title: "Workplace Safety Audit & Personal Protective Equipment"
audio_url: "tts://en-GB"
level: "Intermediate"
duration: "00:28"
category: "TOEIC Part 4"
accent: "en-GB"
tags: ["Safety", "Manufacturing", "Compliance"]
---

# VOCABULARY
- personnel /ˌpɜːr.səˈnel/ (noun): nhân sự, cán bộ nhân viên. E.g., Authorized personnel must scan ID cards at the security gate.
-- Detail: Đội ngũ cán bộ nhân sự đang làm việc chính thức trong cơ quan, nhà máy hay lực lượng chuyên trách.
-- Collocations: authorized personnel | medical personnel
- urgent /ˈɜːr.dʒənt/ (adj): khẩn cấp, cấp bách. E.g., Please prioritize this urgent supplier shipment before noon.
-- Detail: Tình huống khẩn cấp đòi hỏi ưu tiên xử lý và phản hồi tức thời trước mọi đầu việc khác.
-- Collocations: urgent request | urgent flight update
- announcement /əˈnaʊns.mənt/ (noun): thông báo. E.g., Everyone listened carefully to the safety announcement.
-- Detail: Lời thông báo hoặc bản tin chính thức truyền đạt thông tin cần lưu ý tới toàn bộ mọi người.
-- Collocations: make an announcement | public announcement
- safety /ˈseɪf.ti/ (noun): sự an toàn. E.g., Routine inspections enforce strict workplace safety guidelines.
-- Detail: Hệ thống quy chuẩn và biện pháp bảo vệ an toàn tính mạng con người tại công trường, chuyến bay hay phần mềm.
-- Collocations: safety briefing | workplace safety

# GRAMMAR
- Câu bị động (are reminded)
-- Explanation: Dạng bị động "are reminded" đưa sự việc hoặc đối tượng được xử lý làm trọng tâm câu nhằm tạo giọng điệu khách quan, chuyên nghiệp.
-- Example: Following an unannounced safety inspection, all workers are reminded that high-visibility vests and steel-toe boots are mandatory.
-- SentenceId: s_listen_toeic_q3_058_2
- Thì Tương lai đơn công bố kế hoạch (will be)
-- Explanation: Dùng "will be" để đưa ra cam kết hỗ trợ ngay lúc giao tiếp, công bố mốc vận hành tiếp theo hoặc nêu dự báo chắc chắn.
-- Example: Anyone found without required protective gear will be temporarily suspended from the floor pending safety review.
-- SentenceId: s_listen_toeic_q3_058_4

# TRANSCRIPT
[00:00.00] The Environment and Safety Department has broadcast an urgent announcement for all plant personnel.
:: Việt: Phòng Môi trường và An toàn vừa phát thông báo khẩn tới toàn thể nhân viên nhà máy.
:: IPA: /ðə ɪnˈvaɪrənmənt ənd ˈseɪfti dɪˈpɑːtmənt hæz ˈbrɔːdˌkæst æn ˈɜːdʒənt əˈnaʊnsmənt fɔː ɔːl plænt ˌpɜːsəˈnel./

[00:06.20] Following an unannounced safety inspection, all workers are reminded that high-visibility vests and steel-toe boots are mandatory.
:: Việt: Sau một buổi kiểm tra an toàn đột xuất, tất cả công nhân được nhắc nhở rằng áo phản quang và giày bảo hộ mũi thép là bắt buộc.
:: IPA: /ˈfɒləʊɪŋ æn ˌʌnəˈnaʊnst ˈseɪfti ˌɪnˈspekʃən, ɔːl ˈwɜːkəz ɑː riˈmaɪndɪd ðæt haɪ ˌvɪzəˈbɪlɪti vests ənd stiːl təʊ buːts ɑː ˈmændəˌtɔːri./

[00:13.60] These regulations apply everywhere inside the active loading dock and machinery manufacturing zones without exception.
:: Việt: Các quy định này áp dụng tại mọi nơi bên trong khu vực bốc dỡ hàng và khu vực sản xuất máy móc mà không có ngoại lệ.
:: IPA: /ðiːz ˌreɡjəˈleɪʃənz əˈplaɪ ˈevriˌweə ˌɪnˈsaɪd ði ˈæktɪv ˈləʊdɪŋ dɒk ənd məˈʃiːnəri ˌmænjəˈfæktʃərɪŋ zəʊnz wɪˈθaʊt ɪkˈsepʃən./

[00:20.20] Anyone found without required protective gear will be temporarily suspended from the floor pending safety review.
:: Việt: Bất kỳ ai bị phát hiện không mang thiết bị bảo hộ theo quy định sẽ bị tạm thời đình chỉ làm việc để chờ xem xét an toàn.
:: IPA: /ˈeniˌwʌn faʊnd wɪˈθaʊt riˈkwaɪəd prəˈtektɪv ɡɪə wɪl biː ˌtempərˈerəli səˈspendɪd frʌm ðə flɔː ˈpendɪŋ ˈseɪfti ˌriːˈvjuː./

# QUIZ
Q1: What prompted this safety announcement?
* [x] An unannounced safety inspection
* [ ] A machinery breakdown on the assembly line
* [ ] A scheduled visit by corporate executives
* [ ] The arrival of new raw materials
-- Explanation: The safety officer mentions that the reminder comes "Following an unannounced safety inspection."

Q2: What happens to workers found without required protective gear?
* [ ] They will be fined $100 immediately
* [x] They will be temporarily suspended from the floor pending safety review
* [ ] They will receive a written compliment
* [ ] They will be transferred to another department
-- Explanation: The transcript explicitly states: "Anyone found without required protective gear will be temporarily suspended from the floor pending safety review."

Q3: Where are high-visibility vests and steel-toe boots mandatory without exception?
* [ ] Only inside outdoor freight loading bays during night shifts
* [ ] Exclusively for newly hired technicians in training zones
* [x] Everywhere inside the loading dock and machinery manufacturing zones
* [ ] Throughout administrative offices and ground-floor breakrooms
-- Explanation: The safety announcement states: "These regulations apply everywhere inside the active loading dock and machinery manufacturing zones without exception."`;

export const LESSON_Q3_059_MD = `---
id: listen_toeic_q3_059
title: "Electric Vehicle Battery Manufacturing & Assembly Line"
audio_url: "tts://en-AU"
level: "Intermediate"
duration: "00:55"
category: "TOEIC Part 3"
accent: "en-AU"
tags: ["Automotive", "EV", "Manufacturing"]
---

# VOCABULARY
- lithium-ion /ˌlɪθ.i.əm ˈaɪ.ɑːn/ (adj / noun): pin lithium-ion. E.g., The facility specializes in assembling high-density lithium-ion battery packs.
-- Detail: Công nghệ pin sạc mật độ năng lượng cao dùng phổ biến trong xe điện, trạm lưu trữ điện và điện thoại.
-- Collocations: lithium-ion battery | lithium-ion storage
- throughput /ˈθruː.pʊt/ (noun): năng suất sản xuất. E.g., Upgrading robotic arms increased daily battery pack throughput by twenty percent.
-- Detail: Tổng khối lượng hàng hóa hoặc số giao dịch máy chủ xử lý hoàn chỉnh trong một đơn vị thời gian.
-- Collocations: warehouse throughput | increase throughput
- major /ˈmeɪ.dʒɚ/ (noun): chuyên ngành học. E.g., My university major is international tourism.
-- Detail: Chuyên ngành đào tạo chính tại bậc đại học; dưới dạng tính từ nghĩa là trọng yếu hoặc quy mô lớn.
-- Collocations: declare a major | major upgrade
- milestone /ˈmaɪl.stoʊn/ (noun): cột mốc quan trọng. E.g., Completing the beta phase marks a critical project milestone.
-- Detail: Cột mốc nghiệm thu quan trọng đánh dấu hoàn thành một giai đoạn lớn trong lộ trình dự án.
-- Collocations: project milestone | reach a milestone

# GRAMMAR
- Danh động từ V-ing sau giới từ (By integrating)
-- Explanation: Sau giới từ trong cụm "By integrating", động từ chuyển sang dạng V-ing để đóng vai trò như một danh từ chỉ hành động.
-- Example: By integrating advanced robotic assembly cells, we have increased our daily lithium-ion pack throughput by twenty-five percent.
-- SentenceId: s_listen_toeic_q3_059_3
- Cụm Danh động từ làm chủ ngữ (Launching...)
-- Explanation: Động từ mở đầu câu "Launching..." được chia ở dạng V-ing để biến cả hành động thành một chủ ngữ số ít đi cùng động từ chính.
-- Example: Launching a second shift next month keeps deliveries ahead of schedule. When do HR interviews start?
-- SentenceId: s_listen_toeic_q3_059_6

# TRANSCRIPT
[00:00.00] [[Plant Lead]] Have you reviewed this morning's production milestone from our electric vehicle battery assembly floor?
:: Việt: Anh đã xem cột mốc sản xuất sáng nay từ dây chuyền lắp ráp pin xe điện chưa?
:: IPA: /hæv juː riˈvjuːd ðɪs ˈmɔːnɪŋz prəˈdʌkʃən ˈmaɪlstəʊn frʌm ˈaʊə ɪˈlektrɪk ˈviːhɪkəl ˈbætəri əˈsembli flɔː?/

[00:06.40] [[Engineer]] Not yet, did the new lithium-ion automation line hit the target speed?
:: Việt: Tôi chưa kịp xem, dây chuyền tự động pin lithium-ion mới đã đạt tốc độ mục tiêu chưa?
:: IPA: /nɒt jet, dɪd ðə nuː ˈlɪθiəm ˈaɪɒn ɔːtəˈmeɪʃən laɪn hɪt ðə ˈtɑːɡət spiːd?/

[00:11.50] [[Plant Lead]] By integrating advanced robotic assembly cells, we have increased our daily lithium-ion pack throughput by twenty-five percent.
:: Việt: Bằng cách tích hợp các ô lắp ráp robot tiên tiến, chúng ta đã tăng năng suất bộ pin lithium-ion hàng ngày lên 25%.
:: IPA: /baɪ ˈɪntəˌɡreɪtɪŋ ədˈvænst ˌrəʊˈbɒtɪk əˈsembli selz, wiː hæv ˌɪnˈkriːst ˈaʊə ˈdeɪli ˈlɪθiəm ˈaɪən pæk ˈθruːˌpʊt baɪ ˈtwentiˌfaɪv pəˈsent./

[00:19.10] [[Engineer]] Breaking records on lithium density packs! Are we expanding capacity to handle rising auto contracts?
:: Việt: Phá kỷ lục về bộ pin mật độ cao luôn à! Mình có mở rộng công suất để đáp ứng hợp đồng ô tô tăng thêm không?
:: IPA: /breɪkɪŋ rəˈkɔːdz ɒn ˈlɪθiəm ˈdensəti pæks! ɑː wiː ɪkˈspændɪŋ kəˈpæsəti tuː ˈhændəl raɪzɪŋ ˈɔːtəʊ ˈkɒnˌtrækts?/

[00:25.90] [[Plant Lead]] Furthermore, our defect testing failure rate dropped to an all-time low of point zero two percent this quarter.
:: Việt: Hơn nữa, tỷ lệ lỗi trong kiểm tra sản phẩm của chúng ta đã giảm xuống mức thấp kỷ lục là 0,02% trong quý này.
:: IPA: /ˈfɜːðəˌmɔː, ˈaʊə ˈdiːfekt ˈtestɪŋ ˈfeɪljə reɪt drɒpt tuː æn ˌɔːlˈtaɪm ləʊ ʌv pɔɪnt ˈzɪrəʊ tuː pəˈsent ðɪs ˈkwɔːtə./

[00:34.00] [[Engineer]] Launching a second shift next month keeps deliveries ahead of schedule. When do HR interviews start?
:: Việt: Mở thêm ca sản xuất thứ hai vào tháng tới giúp giao hàng sớm hơn tiến độ. Khi nào Nhân sự bắt đầu tuyển ca mới?
:: IPA: /ˈlɔːntʃɪŋ ə ˈsekənd ʃɪft nekst mʌnθ kiːps dɪˈlɪvəriz əˈhed ʌv ˈskedʒʊl. wen duː ˌeɪtʃ ˈɑː ˈɪntəˌvjuːz stɑːt?/

[00:41.20] [[Plant Lead]] We will launch a second production shift starting next month to fulfill contract orders for two major automotive manufacturers.
:: Việt: Chúng ta sẽ triển khai ca sản xuất thứ hai bắt đầu từ tháng tới để hoàn tất các đơn đặt hàng theo hợp đồng cho hai nhà sản xuất ô tô lớn.
:: IPA: /wiː wɪl lɔːntʃ ə ˈsekənd prəˈdʌkʃən ʃɪft ˈstɑːtɪŋ nekst mʌnθ tuː fʊlˈfɪl ˈkɒnˌtrækt ˈɔːdəz fɔː tuː ˈmeɪdʒə ˌɔːtəˈməʊtɪv ˌmænjəˈfæktʃərəz./

[00:49.70] [[Engineer]] Excellent, I will coordinate shift supervisors tomorrow so onboarding runs smoothly.
:: Việt: Quá ổn, ngày mai tôi sẽ phối hợp với các trưởng ca để đón nhân sự mới thật nhịp nhàng.
:: IPA: /ˈeksələnt, aɪ wɪl kəʊˈɔːdənət ʃɪft ˌsuːpəˈvaɪzəz təˈmɒˌrəʊ səʊ ˈɒnˌbɔːdɪŋ rʌnz ˈsmuːðli./

# QUIZ
Q1: By what percentage did daily battery pack throughput increase?
* [ ] 15%
* [ ] 20%
* [ ] 30%
* [x] 25%
-- Explanation: The operations director explicitly states that throughput increased "by twenty-five percent."

Q2: What will the plant do next month to fulfill new contracts?
* [x] Launch a second production shift
* [ ] Construct an additional factory building
* [ ] Import pre-assembled battery cells
* [ ] Reduce quality control inspection times
-- Explanation: The transcript mentions: "We will launch a second production shift starting next month to fulfill contract orders."

Q3: What quality-control milestone did the battery plant record this quarter?
* [ ] Doubling battery pack charging speed in lab trials
* [x] Dropping its defect testing failure rate to 0.02 percent
* [ ] Cutting raw lithium consumption by thirty-five percent
* [ ] Certifying every battery pack for extreme arctic weather
-- Explanation: The speaker highlights: "our defect testing failure rate dropped to an all-time low of point zero two percent this quarter."`;

export const LESSON_Q3_060_MD = `---
id: listen_toeic_q3_060
title: "Cruise Ship Itinerary Modification & Shore Excursions"
audio_url: "tts://en-AU"
level: "Intermediate"
duration: "00:33"
category: "TOEIC Part 4"
accent: "en-AU"
tags: ["Hospitality", "Tourism", "Maritime"]
---

# VOCABULARY
- itinerary /aɪˈtɪn.ə.rer.i/ (noun): hành trình, lịch trình chuyến đi. E.g., Severe sea conditions forced the captain to alter our sailing itinerary.
-- Detail: Bảng kế hoạch liệt kê chi tiết khung giờ bay, khách sạn lưu trú và địa điểm tham quan suốt chuyến đi.
-- Collocations: travel itinerary | confirm your itinerary
- excursion /ɪkˈskɝː.ʒən/ (noun): chuyến tham quan ngắn. E.g., Passengers can book shore excursions at the guest services desk.
-- Detail: Chuyến dã ngoại hoặc tham quan ngắn ngày tách ra khám phá một điểm đến gần nơi lưu trú.
-- Collocations: day excursion | guided excursion
- port of call /pɔːrt əv kɑːl/ (noun): cảng ghé chân. E.g., Our next port of call will be the island of Cozumel.
-- Detail: Cảng biển mà tàu hàng hoặc du thuyền ghé neo đậu theo lịch trình để bốc dỡ hàng hoặc đón khách.
-- Collocations: scheduled port of call | skip a port of call
- announcement /əˈnaʊns.mənt/ (noun): thông báo. E.g., Everyone listened carefully to the safety announcement.
-- Detail: Lời thông báo hoặc bản tin chính thức truyền đạt thông tin cần lưu ý tới toàn bộ mọi người.
-- Collocations: make an announcement | public announcement

# GRAMMAR
- Câu bị động (has been canceled)
-- Explanation: Dạng bị động "has been canceled" đưa sự việc hoặc đối tượng được xử lý làm trọng tâm câu nhằm tạo giọng điệu khách quan, chuyên nghiệp.
-- Example: Due to unfavorable weather conditions in the region, our planned stop at St. Thomas tomorrow has been canceled for safety.
-- SentenceId: s_listen_toeic_q3_060_2
- Danh động từ V-ing sau giới từ (before arriving)
-- Explanation: Sau giới từ trong cụm "before arriving", động từ chuyển sang dạng V-ing để đóng vai trò như một danh từ chỉ hành động.
-- Example: Instead, we will spend an extended day at sea before arriving at our final port of call in San Juan on Friday.
-- SentenceId: s_listen_toeic_q3_060_3

# TRANSCRIPT
[00:00.00] On behalf of your Cruise Director, here is an important maritime announcement regarding today's sailing itinerary.
:: Việt: Thay mặt Giám đốc Hành trình Du thuyền, xin gửi tới quý khách thông báo hàng hải quan trọng về hải trình hôm nay.
:: IPA: /ɒn bɪˈhæf ʌv jɔː kruːz dərˈektə, hiːr ɪz æn ˌɪmˈpɔːtənt ˈmerəˌtaɪm əˈnaʊnsmənt rɪˈɡɑːdɪŋ təˈdeɪz ˈseɪlɪŋ aɪˈtɪnərˌeri./

[00:07.00] Due to unfavorable weather conditions in the region, our planned stop at St. Thomas tomorrow has been canceled for safety.
:: Việt: Do điều kiện thời tiết không thuận lợi trong khu vực, điểm dừng chân dự kiến tại St. Thomas vào ngày mai đã bị hủy vì lý do an toàn.
:: IPA: /duː tuː ˌʌnˈfeɪvərəbəl ˈweðə kənˈdɪʃənz ɪn ðə ˈriːdʒən, ˈaʊə plænd stɒp æt seɪnt. ˈtɒməs təˈmɒˌrəʊ hæz bɪn ˈkænsəld fɔː ˈseɪfti./

[00:15.60] Instead, we will spend an extended day at sea before arriving at our final port of call in San Juan on Friday.
:: Việt: Thay vào đó, chúng ta sẽ dành thêm một ngày trên biển trước khi đến cảng dừng chân cuối cùng ở San Juan vào Thứ Sáu.
:: IPA: /ˌɪnˈsted, wiː wɪl spend æn ɪkˈstendəd deɪ æt siː bɪˈfɔː əˈaɪvɪŋ æt ˈaʊə ˈfaɪnəl pɔːt ʌv kɔːl ɪn sæn wɒn ɒn ˈfraɪdi./

[00:25.00] All pre-booked shore excursion fees for St. Thomas will be automatically credited to your onboard accounts today.
:: Việt: Tất cả chi phí chuyến tham quan bờ biển đã đặt trước cho St. Thomas sẽ được tự động hoàn lại vào tài khoản trên tàu của quý vị trong hôm nay.
:: IPA: /ɔːl priː bʊkt ʃɔː ɪkˈskɜːʒən fiːz fɔː seɪnt. ˈtɒməs wɪl biː ˌɔːtəˈmætɪkli ˈkredətəd tuː jɔː ˈɒnˌbɔːd əˈkaʊnts təˈdeɪ./

# QUIZ
Q1: Why was the planned stop at St. Thomas canceled?
* [ ] Mechanical issues with the ship's engine
* [ ] Port worker strikes at St. Thomas
* [x] Unfavorable weather conditions in the region
* [ ] Overbooking of dock space
-- Explanation: The speaker explains that the stop was canceled "Due to unfavorable weather conditions in the region."

Q2: What will happen to pre-booked excursion fees for the canceled stop?
* [ ] They will be forfeited
* [ ] Guests will receive paper gift vouchers
* [ ] Refunds must be requested in writing after the cruise
* [x] They will be automatically credited to guests' onboard accounts
-- Explanation: The transcript explicitly states: "excursion fees... will be automatically credited to your onboard accounts today."

Q3: What will guests do instead of visiting St. Thomas tomorrow?
* [x] Spend an extended day at sea before arriving in San Juan
* [ ] Dock early at a nearby Caribbean port tonight
* [ ] Transfer onto high-speed ferries for a coastal tour
* [ ] Disembark one day ahead of the original schedule
-- Explanation: The Cruise Director announces: "Instead, we will spend an extended day at sea before arriving at our final port of call in San Juan on Friday."`;

export const LESSON_Q3_061_MD = `---
id: listen_toeic_q3_061
title: "Customer Support Resolution & Refund Processing"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:58"
category: "TOEIC Part 3"
accent: "en-US"
tags: ["Customer Service", "Retail", "Refund"]
---

# VOCABULARY
- discrepancy /dɪˈskrep.ən.si/ (noun): sự sai sót trong đơn hàng. E.g., We apologize for the billing discrepancy on your monthly statement.
-- Detail: Khoảng chênh lệch bất thường giữa số liệu sổ sách kế toán hoặc số lượng kiểm kho thực tế.
-- Collocations: billing discrepancy | resolve a discrepancy
- store credit /stɔːr ˈkred.ɪt/ (noun): tiền tín dụng mua hàng. E.g., Customers can choose between a full refund or store credit.
-- Detail: Khoản giá trị mua hàng cửa hàng hoàn vào tài khoản hoặc phiếu đổi đồ thay cho tiền mặt.
-- Collocations: offer store credit | redeem store credit
- shipping /ˈʃɪp.ɪŋ/ (noun): vận chuyển hàng hóa. E.g., Please double-check customs invoices before international shipping.
-- Detail: Hoạt động vận chuyển giao hàng đường bộ, đường biển hoặc cước phí giao hàng tính trên đơn.
-- Collocations: free shipping | shipping address
- replacement /rɪˈpleɪs.mənt/ (noun): sản phẩm thay thế. E.g., Unrepairable devices qualify for an immediate store replacement.
-- Detail: Sản phẩm mới gửi đổi thay thế cho món hàng bị lỗi hoặc nhân sự kế nhiệm vị trí trống.
-- Collocations: free replacement | issue a replacement

# GRAMMAR
- Danh động từ V-ing sau giới từ (for checking)
-- Explanation: Sau giới từ trong cụm "for checking", động từ chuyển sang dạng V-ing để đóng vai trò như một danh từ chỉ hành động.
-- Example: Oh hi, Eric! Thanks for checking, did the returns desk receive the wrong jacket I mailed back?
-- SentenceId: s_listen_toeic_q3_061_2
- Câu bị động (was delivered)
-- Explanation: Dạng bị động "was delivered" đưa sự việc hoặc đối tượng được xử lý làm trọng tâm câu nhằm tạo giọng điệu khách quan, chuyên nghiệp.
-- Example: We sincerely apologize for the shipping discrepancy where an incorrect item size was delivered to your address last week.
-- SentenceId: s_listen_toeic_q3_061_3

# TRANSCRIPT
[00:00.00] [[Eric]] Hello Ms. Adams, this is Eric from Client Support calling back about ticket number 8902 regarding your order.
:: Việt: Chào cô Adams, tôi là Eric từ Chăm sóc Khách hàng gọi lại về phiếu hỗ trợ số 8902 liên quan tới đơn hàng của cô.
:: IPA: /həˈloʊ mɪz. ˈædəmz, ðɪs ɪz ˈerɪk frʌm ˈklaɪənt səˈpɔːrt ˈkɔːlɪŋ bæk əˈbaʊt ˈtɪkət ˈnʌmbər eɪt naɪn oʊ tuː rɪˈɡɑːrdɪŋ jɔːr ˈɔːrdər./

[00:08.10] [[Ms. Adams]] Oh hi, Eric! Thanks for checking, did the returns desk receive the wrong jacket I mailed back?
:: Việt: À chào Eric! Cảm ơn đã gọi lại, bộ phận đổi trả đã nhận được chiếc áo khoác gửi nhầm tôi hoàn lại chưa?
:: IPA: /oʊ haɪ, ˈerɪk! θæŋks fɔːr ˈtʃekɪŋ, dɪd ðə rɪˈtɜːrnz desk rəˈsiːv ðə rɔːŋ ˈdʒækɪt aɪ meɪld bæk?/

[00:15.30] [[Eric]] We sincerely apologize for the shipping discrepancy where an incorrect item size was delivered to your address last week.
:: Việt: Chúng tôi chân thành xin lỗi vì sự sai sót trong vận chuyển khi một sản phẩm sai kích thước đã được giao đến địa chỉ của bà tuần trước.
:: IPA: /wiː sɪnˈsɪrli əˈpɑːləˌdʒaɪz fɔːr ðə ˈʃɪpɪŋ dɪˈskrepənsi wer æn ˌɪnkərˈekt ˈaɪtəm saɪz wɑːz dɪˈlɪvərd tuː jɔːr ˈæˌdres læst wiːk./

[00:23.80] [[Ms. Adams]] That is a relief! How soon can you ship out the correct medium size?
:: Việt: Thế thì nhẹ lòng quá! Bên mình có thể gửi chiếc cỡ vừa đúng mẫu sớm nhất khi nào?
:: IPA: /ðæt ɪz ə rɪˈliːf! haʊ suːn kæn juː ʃɪp aʊt ðə kərˈekt ˈmiːdiəm saɪz?/

[00:30.20] [[Eric]] A replacement item in the correct size has been dispatched today via express courier at no additional cost.
:: Việt: Sản phẩm thay thế đúng kích thước đã được gửi đi hôm nay qua dịch vụ chuyển phát nhanh mà không tốn thêm bất kỳ chi phí nào.
:: IPA: /ə rɪˈpleɪsmənt ˈaɪtəm ɪn ðə kərˈekt saɪz hæz bɪn dɪˈspætʃt təˈdeɪ ˈvaɪə ɪkˈspres ˈkɜːriər æt noʊ əˈdɪʃənəl kɑːst./

[00:38.30] [[Ms. Adams]] Express courier today at zero extra charge sounds very fair! Thank you.
:: Việt: Gửi chuyển phát nhanh ngay hôm nay không thu thêm phí nghe rất thỏa đáng! Cảm ơn anh.
:: IPA: /ɪkˈspres ˈkɜːriər təˈdeɪ æt ˈzɪroʊ ˈekstrə tʃɑːrdʒ saʊndz ˈveri fer! θæŋk juː./

[00:43.80] [[Eric]] In addition, we have issued a twenty-dollar store voucher to your online account for future purchases.
:: Việt: Ngoài ra, chúng tôi đã phát hành một phiếu giảm giá 20 đô la vào tài khoản trực tuyến của bà cho các lần mua sắm trong tương lai.
:: IPA: /ɪn əˈdɪʃən, wiː hæv ˈɪʃud ə ˈtwenti ˈdɑːlər stɔːr ˈvaʊtʃər tuː jɔːr ˈɔːnˌlaɪn əˈkaʊnt fɔːr ˈfjuːtʃər ˈpɜːrtʃəsəz./

[00:51.00] [[Ms. Adams]] Really appreciate the twenty-dollar voucher too, I will watch for the courier tracking email.
:: Việt: Rất cảm ơn khoản phiếu ưu đãi hai mươi đô nữa, tôi sẽ theo dõi email mã vận đơn chuyển phát.
:: IPA: /ˈrɪli əˈpriːʃiˌeɪt ðə ˈtwenti ˈdɑːlər ˈvaʊtʃər tuː, aɪ wɪl wɑːtʃ fɔːr ðə ˈkɜːriər ˈtrækɪŋ iˈmeɪl./

# QUIZ
Q1: What problem did Ms. Adams experience with her order?
* [ ] The package was lost in transit
* [x] An incorrect item size was delivered
* [ ] The item arrived damaged
* [ ] She was overcharged on her credit card
-- Explanation: The representative mentions "the shipping discrepancy where an incorrect item size was delivered to your address."

Q2: What compensation was offered in addition to sending the correct item?
* [ ] A free 1-year extended warranty
* [ ] A cash refund of 50%
* [x] A $20 store voucher credited to her account
* [ ] Free gift wrapping service
-- Explanation: The transcript explicitly states: "we have issued a twenty-dollar store voucher to your online account."

Q3: How was the replacement item sent?
* [ ] Via standard sea freight shipping
* [ ] By regular international postal mail
* [ ] Through an in-person store collection
* [x] Today via express courier at no additional cost
-- Explanation: The transcript states: "A replacement item in the correct size has been dispatched today via express courier at no additional cost.".`;

export const LESSON_Q3_062_MD = `---
id: listen_toeic_q3_062
title: "Residential Property Open House & Mortgage Options"
audio_url: "tts://en-GB"
level: "Intermediate"
duration: "00:28"
category: "TOEIC Part 4"
accent: "en-GB"
tags: ["Real Estate", "Residential", "Mortgage"]
---

# VOCABULARY
- open house /ˈoʊ.pən haʊs/ (noun): sự kiện mở cửa cho khách tham quan nhà. E.g., The real estate agency is holding an open house this Sunday.
-- Detail: Buổi mở cửa tự do cho khách mua nhà hoặc phụ huynh học sinh tới tham quan trực tiếp cơ sở.
-- Collocations: weekend open house | host an open house
- mortgage /ˈmɔːr.ɡɪdʒ/ (noun): khoản vay thế chấp mua nhà. E.g., Buyers can choose between fixed-rate and adjustable-rate mortgages.
-- Detail: Khoản vay dài hạn tại ngân hàng có tài sản thế chấp chính là ngôi nhà hoặc bất động sản mua.
-- Collocations: mortgage rate | pay off a mortgage
- prospective /prəˈspek.tɪv/ (adj): tiềm năng (khách hàng/ứng viên). E.g., Sales brochures help prospective buyers compare floor plans.
-- Detail: Khách hàng, đối tác hoặc ứng viên đang có triển vọng cao sẽ hợp tác hoặc ký hợp đồng sắp tới.
-- Collocations: prospective client | prospective buyer
- buyers /ˈbaɪ.ɚz/ (noun): người mua, khách hàng doanh nghiệp. E.g., First-time home buyers can apply for lower mortgage rates.
-- Detail: Khách hàng mua lẻ hoặc các chuyên viên thu mua đại diện đại lý đánh giá và nhập hàng.
-- Collocations: wholesale buyers | potential buyers

# GRAMMAR
- Câu bị động (are stationed)
-- Explanation: Dạng bị động "are stationed" đưa sự việc hoặc đối tượng được xử lý làm trọng tâm câu nhằm tạo giọng điệu khách quan, chuyên nghiệp.
-- Example: Our preferred lending partners are stationed in the living room today to offer free mortgage consultations.
-- SentenceId: s_listen_toeic_q3_062_3
- Mệnh đề điều kiện / thời gian với "If"
-- Explanation: Mệnh đề mở đầu bằng "If" chia ở Hiện tại đơn để làm điều kiện cho kết quả hoặc hành động tương ứng ở mệnh đề chính.
-- Example: If you submit a purchase offer before 5 PM today, the developer will cover all closing costs.
-- SentenceId: s_listen_toeic_q3_062_4

# TRANSCRIPT
[00:00.00] Prospective buyers are warmly invited to explore today's open house showcase at Mapleside Estates.
:: Việt: Xin trân trọng chào đón quý khách mua nhà tiềm năng tới tham quan sự kiện nhà mẫu tại Khu dân cư Mapleside Estates.
:: IPA: /prəˈspektɪv ˈbaɪəz ɑː ˈwɔːmli ˌɪnˈvaɪtɪd tuː ɪkˈsplɔː təˈdeɪz ˈəʊpən haʊs ˈʃəʊˌkeɪs æt ˈmeɪpəlsaɪd ɪˈsteɪts./

[00:06.20] This newly constructed two-story home features four spacious bedrooms, energy-efficient appliances, and a private backyard.
:: Việt: Căn nhà hai tầng mới xây này có bốn phòng ngủ rộng rãi, các thiết bị tiết kiệm năng lượng và sân sau riêng tư.
:: IPA: /ðɪs ˈnuːli kənˈstrʌktəd tuː ˈstɔːri həʊm ˈfiːtʃəz fɔː ˈspeɪʃəs ˈbeˌdruːmz, ˈenədʒi ɪˈfɪʃənt əˈplaɪənsəz, ənd ə ˈpraɪvət ˈbæˌkjɑːd./

[00:12.80] Our preferred lending partners are stationed in the living room today to offer free mortgage consultations.
:: Việt: Các đối tác cho vay ưu tiên của chúng tôi đang có mặt tại phòng khách hôm nay để tư vấn khoản vay thế chấp miễn phí.
:: IPA: /ˈaʊə prəˈfɜːd ˈlendɪŋ ˈpɑːtnəz ɑː ˈsteɪʃənd ɪn ðə ˈlɪvɪŋ ruːm təˈdeɪ tuː ˈɔːfə friː ˈmɔːɡədʒ ˌkɒnsəlˈteɪʃənz./

[00:19.80] If you submit a purchase offer before 5 PM today, the developer will cover all closing costs.
:: Việt: Nếu quý vị nộp đề nghị mua trước 5 giờ chiều nay, nhà phát triển sẽ chi trả toàn bộ chi phí hoàn tất thủ tục.
:: IPA: /ɪf juː səbˈmɪt ə ˈpɜːtʃəs ˈɔːfə bɪˈfɔː faɪv ˌpiː ˈem təˈdeɪ, ðə dɪˈveləpə wɪl ˈkʌvə ɔːl ˈkləʊzɪŋ kɒsts./

# QUIZ
Q1: What feature is highlighted about the Mapleside Estates property?
* [x] Four spacious bedrooms and energy-efficient appliances
* [ ] A basement swimming pool
* [ ] A three-car underground garage
* [ ] A rooftop tennis court
-- Explanation: The broker highlights "four spacious bedrooms, energy-efficient appliances, and a private backyard."

Q2: What benefit is offered to buyers who submit an offer before 5 PM today?
* [ ] A $10,000 cash discount
* [x] The developer will cover all closing costs
* [ ] Free home furniture sets
* [ ] Free property management for two years
-- Explanation: The transcript explicitly states: "If you submit a purchase offer before 5 PM today, the developer will cover all closing costs."

Q3: What service are preferred lending partners offering inside the living room today?
* [ ] Custom interior design sketches for prospective buyers
* [ ] Instant homeowner insurance quotes at no charge
* [x] Free mortgage consultations
* [ ] On-site property appraisal walkthroughs
-- Explanation: The speaker states: "Our preferred lending partners are stationed in the living room today to offer free mortgage consultations."`;

export const LESSON_Q3_063_MD = `---
id: listen_toeic_q3_063
title: "Air Freight Temperature-Controlled Cargo & Delivery"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:48"
category: "TOEIC Part 3"
accent: "en-US"
tags: ["Aviation", "Logistics", "Freight"]
---

# VOCABULARY
- temperature-controlled /ˈtem.pɚ.ə.tʃɚ kənˈtroʊld/ (adj): kiểm soát nhiệt độ. E.g., Pharmaceutical products require temperature-controlled air freight containers.
-- Detail: Kho lưu trữ hoặc thùng container duy trì dải nhiệt độ ổn định nghiêm ngặt bằng cảm biến tự động.
-- Collocations: temperature-controlled truck | temperature-controlled warehouse
- logistics /ləˈdʒɪs.tɪks/ (noun): hậu cần, kho vận. E.g., Real-time tracking streamlines our global logistics operations.
-- Detail: Chuỗi hoạt động lập kế hoạch, lưu kho, đóng gói và điều phối vận chuyển hàng hóa tới đúng đích.
-- Collocations: global logistics | logistics provider
- operational /ˌɑː.pəˈreɪ.ʃən.əl/ (adj): thuộc vận hành, đang hoạt động. E.g., All safety procedures remain strictly operational during maintenance.
-- Detail: Thuộc về quy trình vận hành thực tế hằng ngày hoặc thiết bị đã sẵn sàng đi vào hoạt động.
-- Collocations: fully operational | operational cost
- update /ˈʌp.deɪt/ (noun): bản cập nhật mới. E.g., Software engineers rolled out a critical security update.
-- Detail: Thông tin tình hình mới nhất hoặc bản cập nhật tính năng, bản vá an toàn cho hệ thống.
-- Collocations: status update | install an update

# GRAMMAR
- Bị động với động từ khuyết thiếu (will be monitored)
-- Explanation: Cấu trúc "will be monitored" nhấn mạnh đối tượng hoặc kết quả chịu tác động hơn là người thực hiện, rất chuẩn mực trong thông báo vận hành.
-- Example: Internal storage temperatures will be monitored continuously via automated satellite telemetry throughout the eight-hour flight.
-- SentenceId: s_listen_toeic_q3_063_5
- Thì Hiện tại hoàn thành (have been)
-- Explanation: Cụm "have been" kết nối hành động đã hoàn tất hoặc mới diễn ra với tác động và kết quả hiện hữu ngay tại thời điểm nói.
-- Example: Ground handling teams at Heathrow Airport have been notified to clear the cargo immediately upon arrival.
-- SentenceId: s_listen_toeic_q3_063_7

# TRANSCRIPT
[00:00.00] [[Coordinator]] Quick operational update for the logistics team, Express Flight 704 to London is cleared on schedule.
:: Việt: Cập nhật vận hành nhanh cho đội hậu cần, chuyến bay hàng Express 704 đi London đã sẵn sàng đúng lịch.
:: IPA: /kwɪk ˌɑːpərˈeɪʃənəl əpˈdeɪt fɔːr ðə ləˈdʒɪstɪks tiːm, ɪkˈspres flaɪt ˈsevən oʊ fɔːr tuː ˈlʌndən ɪz klɪrd ɑːn ˈskedʒʊl./

[00:06.80] [[Handler]] Great, did every medical pallet clear pre-flight inspection safely?
:: Việt: Tuyệt, tất cả các kiện dược phẩm đã qua kiểm tra an toàn trước chuyến bay chưa?
:: IPA: /ɡreɪt, dɪd ˈevəri ˈmedəkəl ˈpælɪt klɪr priː flaɪt ˌɪnˈspekʃən ˈseɪfli?/

[00:11.10] [[Coordinator]] All temperature-controlled pharmaceutical containers have passed pre-flight safety audits and are loaded into the cargo hold.
:: Việt: Tất cả các container dược phẩm kiểm soát nhiệt độ đã vượt qua kiểm tra an toàn trước chuyến bay và đã được đưa vào khoang hàng.
:: IPA: /ɔːl ˈtemprətʃər kənˈtroʊld ˌfɑːrməˈsuːtɪkəl kənˈteɪnərz hæv pæst priː flaɪt ˈseɪfti ˈɑːdəts ənd ɑːr ˈloʊdɪd ˈɪntu ðə ˈkɑːrˌɡoʊ hoʊld./

[00:18.30] [[Handler]] Awesome. How are we tracking container cabin temperatures over the Atlantic?
:: Việt: Rất tốt. Mình theo dõi nhiệt độ khoang chứa suốt chặng bay vượt Đại Tây Dương bằng cách nào?
:: IPA: /ˈɑːsəm. haʊ ɑːr wiː ˈtrækɪŋ kənˈteɪnər ˈkæbən ˈtemprətʃəz ˈoʊvər ðə ætˈlæntɪk?/

[00:23.40] [[Coordinator]] Internal storage temperatures will be monitored continuously via automated satellite telemetry throughout the eight-hour flight.
:: Việt: Nhiệt độ bảo quản bên trong sẽ được giám sát liên tục qua đo đạc từ xa bằng vệ tinh tự động trong suốt chuyến bay kéo dài 8 tiếng.
:: IPA: /ˌɪnˈtɜːrnəl ˈstɔːrədʒ ˈtemprətʃərz wɪl biː ˈmɑːnətərd kənˈtɪnjuəsli ˈvaɪə ˈɔːtəˌmeɪtɪd ˈsætəˌlaɪt təˈlemətri θruˈaʊt ðə eɪt ˈaʊər flaɪt./

[00:30.20] [[Handler]] Continuous satellite telemetry avoids spoilage risks. Is the UK ground crew expecting touchdown?
:: Việt: Giám sát vệ tinh liên tục tránh được rủi ro hỏng thuốc. Đội mặt đất bên Anh đã nhận thông báo giờ hạ cánh chưa?
:: IPA: /kənˈtɪnjuəs ˈsætəˌlaɪt təˈlemətri əˈvɔɪdz ˈspɔɪlɪdʒ rɪsks. ɪz ðə ˌjuː ˈkeɪ ɡraʊnd kruː ɪkˈspektɪŋ ˈtʌtʃˌdaʊn?/

[00:36.20] [[Coordinator]] Ground handling teams at Heathrow Airport have been notified to clear the cargo immediately upon arrival.
:: Việt: Đội ngũ xử lý mặt đất tại Sân bay Heathrow đã được thông báo để giải phóng hàng hóa ngay khi máy bay đáp xuống.
:: IPA: /ɡraʊnd ˈhændlɪŋ tiːmz æt ˈhiːθroʊ ˈerˌpɔːrt hæv bɪn ˈnoʊtəˌfaɪd tuː klɪr ðə ˈkɑːrˌɡoʊ ˌɪˈmiːˌdiːətli əˈpɑːn ərˈaɪvəl./

[00:43.40] [[Handler]] Confirmed, Heathrow customs brokers already pre-logged priority clearance papers.
:: Việt: Đã xác nhận—đại lý hải quan Heathrow đã khai báo trước hồ sơ thông quan ưu tiên rồi.
:: IPA: /kənˈfɜːrmd, ˈhiːθroʊ ˈkʌstəmz ˈbroʊkərz ɔːlˈredi priː lɔːɡd praɪˈɔːrəti ˈklɪrəns ˈpeɪpərz./

# QUIZ
Q1: What type of cargo is being transported on Flight 704?
* [ ] Heavy industrial machinery
* [ ] E-commerce clothing packages
* [ ] Fresh tropical fruits
* [x] Temperature-controlled pharmaceutical containers
-- Explanation: The manager specifies that "All temperature-controlled pharmaceutical containers... are loaded into the cargo hold."

Q2: How will storage temperatures be monitored during the flight?
* [x] Via automated satellite telemetry throughout the flight
* [ ] By onboard flight attendants
* [ ] Via manual temperature logs after landing
* [ ] By independent third-party inspectors
-- Explanation: The transcript explicitly states: "temperatures will be monitored continuously via automated satellite telemetry."

Q3: What instructions were given to ground handling teams?
* [ ] Hold the cargo in bonded storage for two weeks
* [x] Clear the cargo immediately upon arrival
* [ ] Return the shipment back to its origin port
* [ ] Inspect every single container manually
-- Explanation: Coordinator notes: "Ground handling teams at Heathrow Airport have been notified to clear the cargo immediately upon arrival.".`;

export const LESSON_Q3_064_MD = `---
id: listen_toeic_q3_064
title: "Construction Site Safety & Project Timeline Update"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:29"
category: "TOEIC Part 4"
accent: "en-US"
tags: ["Construction", "Project Management", "Safety"]
---

# VOCABULARY
- scaffolding /ˈskæf.əl.dɪŋ/ (noun): giàn giáo. E.g., Inspect all scaffolding structures before allowing workers on upper levels.
-- Detail: Hệ khung giàn giáo thép lắp dựng bên ngoài công trình để công nhân thi công an toàn trên cao.
-- Collocations: erect scaffolding | inspect scaffolding
- supervisors /ˈsuː.pɚ.vaɪ.zɚz/ (noun): người giám sát, quản lý trực tiếp. E.g., Floor supervisors collect shift inspection checklists every evening.
-- Detail: Cấp quản lý trực tiếp phân công ca làm, theo dõi chất lượng và đảm bảo an toàn tại tổ đội.
-- Collocations: shift supervisors | report to supervisors
- weekly /ˈwiːk.li/ (adj): hàng tuần. E.g., Operations leads attend a brief weekly status call on Mondays.
-- Detail: Diễn ra đều đặn mỗi tuần một lần theo lịch cố định của nhóm hoặc cá nhân.
-- Collocations: weekly sync | weekly routine
- safety /ˈseɪf.ti/ (noun): sự an toàn. E.g., Routine inspections enforce strict workplace safety guidelines.
-- Detail: Hệ thống quy chuẩn và biện pháp bảo vệ an toàn tính mạng con người tại công trường, chuyến bay hay phần mềm.
-- Collocations: safety briefing | workplace safety

# GRAMMAR
- Bị động với động từ khuyết thiếu (will be suspended)
-- Explanation: Cấu trúc "will be suspended" nhấn mạnh đối tượng hoặc kết quả chịu tác động hơn là người thực hiện, rất chuẩn mực trong thông báo vận hành.
-- Example: However, due to high forecasted wind speeds tomorrow, all crane operations and scaffolding assembly will be suspended.
-- SentenceId: s_listen_toeic_q3_064_3
- Động từ khuyết thiếu chỉ nghĩa vụ / lời khuyên (should)
-- Explanation: Cụm "should note" dùng "should" để nêu khuyến nghị hợp lý, nhắc nhở quy định bắt buộc hoặc bày tỏ nhu cầu cần thiết.
-- Example: Site supervisors should note our weekly progress and safety brief for the Plaza Tower construction project.
-- SentenceId: s_listen_toeic_q3_064_1

# TRANSCRIPT
[00:00.00] Site supervisors should note our weekly progress and safety brief for the Plaza Tower construction project.
:: Việt: Các giám sát công trường vui lòng theo dõi bản tin tiến độ và an toàn hằng tuần của dự án xây dựng Plaza Tower.
:: IPA: /saɪt ˌsuːpərˈvaɪzərz ʃʊd nəʊt ˈaʊər ˈwiːkli ˈprɑːˌɡres ənd ˈseɪfti briːf fɔːr ðə ˈplɑːzə ˈtaʊər kənˈstrʌkʃən ˈprɑːdʒekt./

[00:07.00] Structural steel framing for floors ten through fifteen was finished yesterday, keeping us two days ahead of schedule.
:: Việt: Việc lắp dựng khung thép kết cấu cho các tầng từ 10 đến 15 đã hoàn tất vào ngày hôm qua, giúp chúng ta vượt tiến độ 2 ngày.
:: IPA: /ˈstrʌktʃərəl stiːl ˈfreɪmɪŋ fɔːr flɔːrz ten θruː fɪfˈtiːn wɑːz ˈfɪnɪʃt ˈjestərˌdeɪ, ˈkiːpɪŋ ʌs tuː deɪz əˈhed ʌv ˈskedʒʊl./

[00:14.80] However, due to high forecasted wind speeds tomorrow, all crane operations and scaffolding assembly will be suspended.
:: Việt: Tuy nhiên, do dự báo tốc độ gió cao vào ngày mai, tất cả các hoạt động cẩu hàng và lắp dựng giàn giáo sẽ bị tạm dừng.
:: IPA: /ˌhaʊˈevər, duː tuː haɪ ˈfɔːrˌkæstɪd waɪnd spiːdz təˈmɑːˌroʊ, ɔːl kreɪn ˌɑːpərˈeɪʃənz ənd ˈskæfəldɪŋ əˈsembli wɪl biː səˈspendɪd./

[00:22.20] Please ensure ground crew focus on indoor concrete pouring and interior electrical wiring instead.
:: Việt: Vui lòng đảm bảo đội ngũ dưới mặt đất tập trung vào việc đổ bê tông trong nhà và đi dây điện nội thất thay thế.
:: IPA: /pliːz enˈʃʊr ɡraʊnd kruː ˈfoʊkəs ɑːn ˈɪnˌdɔːr kənˈkriːt ˈpɔːrɪŋ ənd ˌɪnˈtɪriər ɪˈlektrɪkəl ˈwaɪrɪŋ ˌɪnˈsted./

# QUIZ
Q1: What is the current status of the Plaza Tower project timeline?
* [ ] One week behind schedule
* [ ] Exactly on schedule
* [x] Two days ahead of schedule
* [ ] Delayed due to material shortages
-- Explanation: The manager notes that completing structural framing kept the project "two days ahead of schedule."

Q2: Why will crane operations be suspended tomorrow?
* [ ] Equipment maintenance inspections
* [ ] Worker strike action
* [ ] Lack of concrete supply
* [x] High forecasted wind speeds
-- Explanation: The transcript explicitly states: "due to high forecasted wind speeds tomorrow, all crane operations... will be suspended."

Q3: What indoor tasks should the ground crew focus on tomorrow?
* [x] Concrete pouring and interior electrical wiring
* [ ] Exterior window glazing and rooftop welding
* [ ] Heavy crane inspection and exterior scaffolding
* [ ] Lobby painting and outdoor landscape paving
-- Explanation: The safety brief instructs: "Please ensure ground crew focus on indoor concrete pouring and interior electrical wiring instead."`;

export const LESSON_Q3_065_MD = `---
id: listen_toeic_q3_065
title: "Restaurant Menu Redesign & Food Safety Standards"
audio_url: "tts://en-GB"
level: "Intermediate"
duration: "00:55"
category: "TOEIC Part 3"
accent: "en-GB"
tags: ["Restaurant", "Hospitality", "Food Safety"]
---

# VOCABULARY
- seasonal ingredients /ˈsiː.zən.əl ɪnˈɡriː.di.ənts/ (noun): nguyên liệu theo mùa. E.g., Our autumn menu features locally sourced seasonal ingredients.
-- Detail: Nguyên liệu rau quả tươi ngon thu hoạch đúng mùa vụ để chế biến thực đơn nhà hàng chất lượng cao.
-- Collocations: source seasonal ingredients | menu of seasonal ingredients
- cross-contamination /krɑːs kənˌtæm.əˈneɪ.ʃən/ (noun): sự nhiễm khuẩn chéo. E.g., Separate cutting boards prevent cross-contamination between raw meat and vegetables.
-- Detail: Hiện tượng vi khuẩn hoặc tạp chất lây lan chéo giữa thực phẩm sống và chín hoặc khu vực chế biến.
-- Collocations: avoid cross-contamination | risk of cross-contamination
- dietary restriction /ˈdaɪ.ə.ter.i rɪˈstrɪk.ʃən/ (noun): chế độ ăn kiêng. E.g., Inform the waiter if you have any severe gluten dietary restrictions.
-- Detail: Yêu cầu kiêng khem nghiêm ngặt một số thành phần thực phẩm vì dị ứng, bệnh lý hoặc tôn giáo.
-- Collocations: severe dietary restriction | ask about dietary restrictions
- launch /lɔːntʃ/ (noun / verb): ra mắt, sự ra mắt sản phẩm. E.g., The official launch event will take place next month.
-- Detail: Sự kiện chính thức tung sản phẩm mới, ứng dụng hoặc chiến dịch truyền thông ra công chúng.
-- Collocations: product launch | ahead of launch

# GRAMMAR
- Bị động với động từ khuyết thiếu (must be used)
-- Explanation: Cấu trúc "must be used" nhấn mạnh đối tượng hoặc kết quả chịu tác động hơn là người thực hiện, rất chuẩn mực trong thông báo vận hành.
-- Example: Please remember that color-coded prep stations must be used strictly to avoid raw ingredient cross-contamination.
-- SentenceId: s_listen_toeic_q3_065_7
- Thì Hiện tại hoàn thành (have introduced)
-- Explanation: Cụm "have introduced" kết nối hành động đã hoàn tất hoặc mới diễn ra với tác động và kết quả hiện hữu ngay tại thời điểm nói.
-- Example: We have introduced five seasonal seafood dishes, all prepared using organic ingredients from local suppliers.
-- SentenceId: s_listen_toeic_q3_065_3

# TRANSCRIPT
[00:00.00] [[Head Chef]] Before dinner service opens at six, let's check the launch of our new autumn menu tonight.
:: Việt: Trước khi mở cửa phục vụ tối lúc sáu giờ, mình kiểm tra lại màn ra mắt thực đơn mùa thu mới nhé.
:: IPA: /bɪˈfɔː ˈdɪnə ˈsɜːvəs ˈəʊpənz æt sɪks, lets tʃek ðə lɔːntʃ ʌv ˈaʊə nuː ˈɔːtəm ˈmenju təˈnaɪt./

[00:07.20] [[Manager]] Everything looks sharp in the dining room, Chef, which new signature specials made the print?
:: Việt: Phòng ăn chuẩn bị chu đáo rồi Bếp trưởng, thực đơn in mới tối nay bổ sung những món đặc biệt nào thế?
:: IPA: /ˈevriˌθɪŋ lʊks ʃɑːp ɪn ðə ˈdaɪnɪŋ ruːm, ʃef, wɪtʃ nuː ˈsɪɡnətʃə ˈspeʃəlz meɪd ðə prɪnt?/

[00:13.60] [[Head Chef]] We have introduced five seasonal seafood dishes, all prepared using organic ingredients from local suppliers.
:: Việt: Chúng ta đã đưa vào 5 món hải sản theo mùa, tất cả đều được chế biến từ các nguyên liệu hữu cơ từ các nhà cung cấp địa phương.
:: IPA: /wiː hæv ˌɪntrəˈduːst faɪv ˈsiːzənəl ˈsiːˌfuːd ˈdɪʃəz, ɔːl priˈpeəd ˈjuːzɪŋ ɔːˈɡænɪk ˌɪnˈɡriːdiənts frʌm ˈləʊkəl səˈplaɪəz./

[00:20.40] [[Manager]] Five seasonal seafood plates using organic local catch will sell fast! Did we mark allergen details clearly?
:: Việt: Năm món hải sản theo mùa từ nguồn cung hữu cơ địa phương chắc chắn đắt khách! Mình ghi rõ thông tin dị ứng chưa?
:: IPA: /faɪv ˈsiːzənəl ˈsiːˌfuːd pleɪts ˈjuːzɪŋ ɔːˈɡænɪk ˈləʊkəl kætʃ wɪl sel fæst! dɪd wiː mɑːk ˈælədʒən dɪˈteɪlz ˈklɪəli?/

[00:28.00] [[Head Chef]] To accommodate guests with dietary restrictions, clear allergen labels have been added to our printed menus.
:: Việt: Để đáp ứng những khách hàng có chế độ ăn kiêng đặc biệt, các nhãn cảnh báo chất gây dị ứng rõ ràng đã được thêm vào thực đơn in.
:: IPA: /tuː əˈkɒməˌdeɪt ɡests wɪð ˈdaɪəˌteri riˈstrɪkʃənz, klɪə ˈælədʒən ˈleɪbəlz hæv bɪn ˈædəd tuː ˈaʊə ˈprɪntɪd ˈmenjuz./

[00:35.20] [[Manager]] Printed allergen icons save servers so much guesswork. Any reminders for tonight's kitchen prep shift?
:: Việt: Ký hiệu dị ứng in sẵn giúp nhân viên phục vụ đỡ phải đoán. Bếp trưởng có dặn dò gì riêng cho ca bếp tối nay không?
:: IPA: /ˈprɪntɪd ˈælədʒən ˈaɪˌkɒnz seɪv ˈsɜːvəz səʊ mʌtʃ ˈɡesˌwɜːk. ˈeni riˈmaɪndəz fɔː təˈnaɪts ˈkɪtʃən prep ʃɪft?/

[00:42.00] [[Head Chef]] Please remember that color-coded prep stations must be used strictly to avoid raw ingredient cross-contamination.
:: Việt: Xin nhớ rằng các trạm sơ chế phân màu phải được sử dụng nghiêm ngặt để tránh nhiễm khuẩn chéo nguyên liệu sống.
:: IPA: /pliːz rɪˈmembə ðæt ˈkʌlə ˈkəʊdɪd prep ˈsteɪʃənz mʌst biː juːzd ˈstrɪktli tuː əˈvɔɪd rɔː ˌɪnˈɡriːdiənt krɔːs kənˌtæməˈneɪʃən./

[00:48.80] [[Manager]] Copy that, I will verify every color-coded board before the first table seats.
:: Việt: Rõ rồi ạ—tôi sẽ kiểm tra lại từng thớt và khu sơ chế phân màu trước khi đón bàn khách đầu tiên.
:: IPA: /ˈkɒpi ðæt, aɪ wɪl ˈverəˌfaɪ ˈevəri ˈkʌlə kəʊdɪd bɔːd bɪˈfɔː ðə fɜːst ˈteɪbəl siːts./

# QUIZ
Q1: How many new seasonal seafood dishes are being introduced tonight?
* [ ] Three
* [x] Five
* [ ] Seven
* [ ] Ten
-- Explanation: The head chef mentions: "We have introduced five seasonal seafood dishes."

Q2: What measure was taken to assist guests with dietary restrictions?
* [ ] Offering free dessert substitutes
* [ ] Reducing dish prices on weekdays
* [x] Adding clear allergen labels to printed menus
* [ ] Removing all dairy products from the kitchen
-- Explanation: The transcript explicitly states: "clear allergen labels have been added to our printed menus."

Q3: Why must kitchen staff strictly use color-coded prep stations?
* [ ] To speed up appetizer plating during peak hours
* [ ] To track portion weights for seafood entrees
* [ ] To separate hot grilled items from cold salads
* [x] To avoid cross-contamination of raw ingredients
-- Explanation: The chef reminds staff: "color-coded prep stations must be used strictly to avoid raw ingredient cross-contamination."`;

export const LESSON_Q3_066_MD = `---
id: listen_toeic_q3_066
title: "Enterprise Risk Assessment & Business Continuity Plan"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:57"
category: "TOEIC Part 3"
accent: "en-US"
tags: ["Risk Management", "Business", "Management"]
---

# VOCABULARY
- business continuity /ˈbɪz.nɪs kən.təˈnuː.ə.t̬i/ (noun): duy trì hoạt động kinh doanh liên tục. E.g., A robust business continuity plan protects operations during power outages.
-- Detail: Năng lực và quy trình giúp tổ chức vận hành liên tục dịch vụ thiết yếu bất chấp sự cố gián đoạn.
-- Collocations: business continuity strategy | protect business continuity
- mitigation /ˌmɪt̬.əˈɡeɪ.ʃən/ (noun): sự giảm thiểu rủi ro. E.g., Risk mitigation strategies reduce potential financial losses.
-- Detail: Tổng hợp biện pháp chủ động làm giảm mức độ nghiêm trọng của rủi ro, thiên tai hay lỗi kỹ thuật.
-- Collocations: risk mitigation | mitigation strategy
- executive /ɪɡˈzek.jə.tɪv/ (adj / noun): cấp quản lý, điều hành. E.g., The executive board will join the call at 2 PM.
-- Detail: Cấp lãnh đạo điều hành cấp cao hoặc phòng nghỉ, hạng dịch vụ dành riêng cho giới doanh nhân.
-- Collocations: senior executive | executive lounge
- backup /ˈbæk.ʌp/ (noun / verb): sao lưu dữ liệu. E.g., Please backup all critical files before leaving the office.
-- Detail: Bản sao dữ liệu dự phòng hoặc kế hoạch B dùng để thay thế khi phương án chính gặp sự cố.
-- Collocations: cloud backup | backup plan

# GRAMMAR
- Thì Hiện tại hoàn thành (have finalized)
-- Explanation: Cụm "have finalized" kết nối hành động đã hoàn tất hoặc mới diễn ra với tác động và kết quả hiện hữu ngay tại thời điểm nói.
-- Example: I have finalized this year's enterprise risk assessment for our executive committee review.
-- SentenceId: s_listen_toeic_q3_066_1
- Mệnh đề tường thuật kết quả với "confirmed that"
-- Explanation: Cấu trúc "confirmed that + mệnh đề" dùng để dẫn lại bằng chứng, số liệu đo lường hoặc kết quả kiểm thử một cách khách quan.
-- Example: Recent simulation tests confirmed that our offsite data backup systems can restore full operational capability within fifteen minutes.
-- SentenceId: s_listen_toeic_q3_066_3

# TRANSCRIPT
[00:00.00] [[Risk Lead]] I have finalized this year's enterprise risk assessment for our executive committee review.
:: Việt: Tôi đã hoàn thiện báo cáo đánh giá rủi ro doanh nghiệp năm nay trình ban điều hành.
:: IPA: /aɪ hæv ˈfaɪnəˌlaɪzd ðɪs jɪrz ˈentərˌpraɪz rɪsk əˈsesmənt fɔːr ˈaʊər ɪɡˈzekjətɪv kəˈmɪti ˌriːˈvjuː./

[00:06.00] [[Director]] Perfect timing. How fast did our offsite disaster recovery drill bring core servers back?
:: Việt: Đúng lúc lắm. Đợt diễn tập khôi phục dữ liệu từ xa vừa rồi đưa hệ thống lõi hoạt động lại trong bao lâu?
:: IPA: /pərˈfekt ˈtaɪmɪŋ. haʊ fæst dɪd ˈaʊər ˈɔːfˌsaɪt dɪˈzæstər rɪˈkʌvəri drɪl brɪŋ kɔːr ˈsɜːrvərz bæk?/

[00:12.40] [[Risk Lead]] Recent simulation tests confirmed that our offsite data backup systems can restore full operational capability within fifteen minutes.
:: Việt: Các bài kiểm tra mô phỏng gần đây đã xác nhận rằng hệ thống sao lưu dữ liệu bên ngoài của chúng ta có thể khôi phục hoàn toàn khả năng vận hành trong vòng 15 phút.
:: IPA: /ˈriːsənt ˌsɪmjəˈleɪʃən tests kənˈfɜːrmd ðæt ˈaʊər ˈɔːfˌsaɪt ˈdeɪtə ˈbæˌkʌp ˈsɪstəmz kæn rɪˈstɔːr fʊl ˌɑːpərˈeɪʃənəl ˌkeɪpəˈbɪləti wɪˈðɪn fɪfˈtiːn ˈmɪnəts./

[00:20.50] [[Director]] Fifteen minutes recovery is solid resilience. Are branch emergency binders aligned with the cloud failover steps?
:: Việt: Khôi phục trong mười lăm phút là mức chịu tải tốt rồi. Tài liệu ứng phó khẩn cấp tại các chi nhánh đã đồng bộ chưa?
:: IPA: /fɪfˈtiːn ˈmɪnəts rɪˈkʌvəri ɪz ˈsɑːləd rɪˈzɪljəns. ɑːr bræntʃ ɪˈmɜːrdʒənsi ˈbaɪndərz əˈlaɪnd wɪð ðə klaʊd ˈfeɪlˌoʊvər steps?/

[00:27.70] [[Risk Lead]] To further strengthen business continuity, we are updating our emergency response protocols across all regional branch offices.
:: Việt: Để tăng cường hơn nữa tính liên tục trong kinh doanh, chúng tôi đang cập nhật các quy trình ứng phó khẩn cấp trên tất cả các văn phòng chi nhánh khu vực.
:: IPA: /tuː ˈfɜːrðər ˈstreŋθən ˈbɪznəs ˌkɑːntəˈnuːəti, wiː ɑːr əpˈdeɪtɪŋ ˈaʊər ɪˈmɜːrdʒənsi rɪˈspɑːns ˈproʊtəˌkɔːlz əˈkrɔːs ɔːl ˈriːdʒənəl bræntʃ ˈɔːfəsəz./

[00:35.30] [[Director]] Glad we are updating branch playbooks across regions. When are department heads turning in checklists?
:: Việt: Cập nhật quy trình khẩn cấp đồng loạt tại các chi nhánh là chuẩn. Hạn chót trưởng bộ phận nộp bảng kiểm tra là khi nào?
:: IPA: /ɡlæd wiː ɑːr əpˈdeɪtɪŋ bræntʃ ˈpleɪˌbʊks əˈkrɔːs ˈriːdʒənz. wen ɑːr dɪˈpɑːrtmənt hedz tɜːrnɪŋ ɪn ˈtʃeˌklɪsts?/

[00:42.10] [[Risk Lead]] Department heads must submit their updated risk mitigation checklists to my office by Friday afternoon.
:: Việt: Trưởng các bộ phận phải nộp danh mục kiểm tra giảm thiểu rủi ro đã cập nhật cho văn phòng tôi trước chiều Thứ Sáu.
:: IPA: /dɪˈpɑːrtmənt hedz mʌst səbˈmɪt ðer əpˈdeɪtɪd rɪsk ˌmɪtɪˈɡeɪʃən ˈtʃeˌklɪsts tuː maɪ ˈɔːfɪs baɪ ˈfraɪdi ˌæftərˈnuːn./

[00:48.90] [[Director]] I will remind every team lead today so all signed forms arrive well ahead of Friday.
:: Việt: Hôm nay tôi sẽ nhắc từng trưởng phòng để toàn bộ phiếu ký xác nhận về kịp trước Thứ Sáu.
:: IPA: /aɪ wɪl riˈmaɪnd ˈevəri tiːm liːd təˈdeɪ soʊ ɔːl saɪnd fɔːrmz ərˈaɪv wel əˈhed ʌv ˈfraɪdi./

# QUIZ
Q1: How quickly can offsite backup systems restore full operational capability?
* [x] Within 15 minutes
* [ ] Within 5 minutes
* [ ] Within 30 minutes
* [ ] Within one hour
-- Explanation: The risk officer highlights that backup systems can restore capability "within fifteen minutes."

Q2: What are department heads required to submit by Friday afternoon?
* [ ] Annual budget requests
* [x] Updated risk mitigation checklists
* [ ] Employee attendance logs
* [ ] IT hardware replacement lists
-- Explanation: The transcript explicitly states: "Department heads must submit their updated risk mitigation checklists to my office by Friday afternoon."

Q3: How is the enterprise further strengthening business continuity across branch offices?
* [ ] By hiring external security guards at every site
* [ ] By installing backup generators in underground garages
* [x] By updating emergency response protocols across regional branches
* [ ] By consolidating regional accounting teams into headquarters
-- Explanation: Risk Lead notes: "To further strengthen business continuity, we are updating our emergency response protocols across all regional branch offices."`;

export const LESSON_Q3_067_MD = `---
id: listen_toeic_q3_067
title: "Seasonal Apparel Launch & Store Display Guidelines"
audio_url: "tts://en-AU"
level: "Intermediate"
duration: "00:30"
category: "TOEIC Part 4"
accent: "en-AU"
tags: ["Retail", "Fashion", "Merchandising"]
---

# VOCABULARY
- apparel /əˈpær.əl/ (noun): trang phục, quần áo. E.g., The new winter apparel line will arrive in stores next week.
-- Detail: Các mặt hàng quần áo, trang phục may mặc trong ngành bán lẻ thời trang và thương mại.
-- Collocations: athletic apparel | casual apparel
- merchandise /ˈmɝː.tʃən.daɪz/ (noun / verb): hàng hóa, kế hoạch trưng bày. E.g., Store staff should merchandise window displays according to visual guidelines.
-- Detail: Hàng hóa trưng bày bán lẻ tại cửa hàng hoặc cách bố trí sản phẩm bắt mắt kích thích mua sắm.
-- Collocations: retail merchandise | branded merchandise
- jacket /ˈdʒæk.ɪt/ (noun): áo khoác ngắn. E.g., This lightweight denim jacket fits my shoulders nicely.
-- Detail: Áo khoác dài ngang hông giúp giữ ấm cơ thể hoặc tạo phong thái gọn gàng khi ra ngoài.
-- Collocations: waterproof jacket | zip up a jacket
- regional /ˈriː.dʒən.əl/ (adj): thuộc khu vực, vùng. E.g., Our regional distribution warehouse supplies twelve nearby stores.
-- Detail: Phạm vi phục vụ theo từng vùng địa lý hoặc văn phòng điều phối cấp khu vực.
-- Collocations: regional hub | regional manager

# GRAMMAR
- Bị động với động từ khuyết thiếu (must be updated)
-- Explanation: Cấu trúc "must be updated" nhấn mạnh đối tượng hoặc kết quả chịu tác động hơn là người thực hiện, rất chuẩn mực trong thông báo vận hành.
-- Example: All front display windows must be updated according to the new visual merchandising guide before doors open on Thursday.
-- SentenceId: s_listen_toeic_q3_067_3
- Động từ khuyết thiếu chỉ nghĩa vụ / lời khuyên (should)
-- Explanation: Cụm "should remain" dùng "should" để nêu khuyến nghị hợp lý, nhắc nhở quy định bắt buộc hoặc bày tỏ nhu cầu cần thiết.
-- Example: Promotional discount signs should remain hidden in storage until the official campaign launches on Friday morning.
-- SentenceId: s_listen_toeic_q3_067_4

# TRANSCRIPT
[00:00.00] Store managers across all regions are asked to review this merchandise briefing on our winter apparel launch.
:: Việt: Quản lý cửa hàng các khu vực vui lòng xem bản hướng dẫn trưng bày bộ sưu tập trang phục mùa đông sắp ra mắt.
:: IPA: /stɔː ˈmænədʒəz əˈkrɔːs ɔːl ˈriːdʒənz ɑː æskt tuː ˌriːˈvjuː ðɪs ˈmɜːtʃənˌdaɪz ˈbriːfɪŋ ɒn ˈaʊə ˈwɪntə əˈpærəl lɔːntʃ./

[00:07.40] Shipments of the new jacket line will arrive at regional retail outlets by Wednesday afternoon.
:: Việt: Các chuyến hàng thuộc dòng áo khoác mới sẽ đến các đại lý bán lẻ trong khu vực trước chiều Thứ Tư.
:: IPA: /ˈʃɪpmənts ʌv ðə nuː ˈdʒækət laɪn wɪl əˈaɪv æt ˈriːdʒənəl ˈriːˌteɪl ˈaʊtˌlets baɪ ˈwenzdi ˌæftəˈnuːn./

[00:14.00] All front display windows must be updated according to the new visual merchandising guide before doors open on Thursday.
:: Việt: Tất cả các cửa kính trưng bày phía trước phải được cập nhật theo hướng dẫn trưng bày hình ảnh mới trước khi mở cửa vào Thứ Năm.
:: IPA: /ɔːl frʌnt dɪˈspleɪ ˈwɪndəʊz mʌst biː əpˈdeɪtɪd əˈkɔːdɪŋ tuː ðə nuː ˈvɪʒəwəl ˈmɜːtʃənˌdaɪzɪŋ ɡaɪd bɪˈfɔː dɔːz ˈəʊpən ɒn ˈθɜːzˌdeɪ./

[00:22.20] Promotional discount signs should remain hidden in storage until the official campaign launches on Friday morning.
:: Việt: Biển quảng cáo giảm giá nên được cất giấu trong kho cho đến khi chiến dịch chính thức bắt đầu vào sáng Thứ Sáu.
:: IPA: /prəˈməʊʃənəl dɪˈskaʊnt saɪnz ʃʊd rɪˈmeɪn ˈhɪdən ɪn ˈstɔːrədʒ ənˈtɪl ði əˈfɪʃəl kæmˈpeɪn ˈlɔːntʃəz ɒn ˈfraɪdi ˈmɔːnɪŋ./

# QUIZ
Q1: When will shipments of the new jacket line arrive at retail outlets?
* [ ] Tuesday morning
* [ ] Thursday evening
* [ ] Friday morning
* [x] Wednesday afternoon
-- Explanation: The speaker specifies that shipments "will arrive at regional retail outlets by Wednesday afternoon."

Q2: What must be updated before the store opens on Thursday?
* [x] All front display windows
* [ ] The staff breakroom schedule
* [ ] Cash register payment software
* [ ] Outdoor parking lot banners
-- Explanation: The transcript explicitly states: "All front display windows must be updated... before doors open on Thursday."

Q3: How should promotional discount signs be handled before Friday morning?
* [ ] Posted beside checkout counters on Wednesday afternoon
* [x] Kept hidden in storage until the official campaign launches
* [ ] Placed inside display windows once jackets arrive
* [ ] Delivered to loyalty shoppers ahead of store opening
-- Explanation: The briefing directs: "Promotional discount signs should remain hidden in storage until the official campaign launches on Friday morning."`;

export const LESSON_Q3_068_MD = `---
id: listen_toeic_q3_068
title: "Same-Day Courier Delivery & Fleet Management"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:56"
category: "TOEIC Part 3"
accent: "en-US"
tags: ["Logistics", "Courier", "Transportation"]
---

# VOCABULARY
- dispatch /dɪˈspætʃ/ (noun / verb): sự điều phối xe/hàng. E.g., The central dispatch unit assigns routes to drivers automatically.
-- Detail: Động tác điều phối đơn vị vận chuyển rời kho hoặc cử nhân viên hỗ trợ hiện trường khẩn cấp.
-- Collocations: dispatch an order | emergency dispatch
- same-day /ˈseɪm.deɪ/ (adj): giao nhận ngay trong ngày. E.g., Metro customers qualify for same-day courier delivery.
-- Detail: Dịch vụ xử lý và giao nhận bưu kiện hoàn tất ngay trong ngày đặt hàng.
-- Collocations: same-day delivery | same-day courier
- delivery /dɪˈlɪv.ɚ.i/ (noun): việc giao hàng. E.g., Signature confirmation is required upon package delivery.
-- Detail: Quá trình vận chuyển và bàn giao hàng hóa tận tay người mua hoặc tới kho đích.
-- Collocations: express delivery | scheduled delivery
- service /ˈsɜːr.vɪs/ (noun): dịch vụ. E.g., Maintenance crews will restore elevator service before noon.
-- Detail: Chất lượng phục vụ khách hàng tại cửa hàng hay bữa ăn, hoặc dịch vụ bảo trì phương tiện định kỳ.
-- Collocations: customer service | out of service

# GRAMMAR
- Bị động với động từ khuyết thiếu (must be returned)
-- Explanation: Cấu trúc "must be returned" nhấn mạnh đối tượng hoặc kết quả chịu tác động hơn là người thực hiện, rất chuẩn mực trong thông báo vận hành.
-- Example: Any packages that cannot be delivered after two attempts must be returned to the main depot by 7 PM.
-- SentenceId: s_listen_toeic_q3_068_7
- Câu bị động (are required)
-- Explanation: Dạng bị động "are required" đưa sự việc hoặc đối tượng được xử lý làm trọng tâm câu nhằm tạo giọng điệu khách quan, chuyên nghiệp.
-- Example: Drivers are required to obtain digital customer signatures on their handheld tablets for every completed package delivery.
-- SentenceId: s_listen_toeic_q3_068_5

# TRANSCRIPT
[00:00.00] [[Dispatcher]] Our dispatch team rolled out updated same-day courier service protocols across every city zone.
:: Việt: Đội điều phối tuần này đã áp dụng quy trình dịch vụ giao nhận trong ngày mới trên toàn thành phố.
:: IPA: /ˈaʊər dɪˈspætʃ tiːm roʊld aʊt əpˈdeɪtɪd seɪm deɪ ˈkɜːriər ˈsɜːrvəs ˈproʊtəˌkɔːlz əˈkrɔːs ˈevəri ˈsɪti zoʊn./

[00:06.40] [[Fleet Lead]] How are drivers finding the updated route guidance on busy downtown streets?
:: Việt: Tài xế đánh giá tính năng điều hướng tuyến đường mới qua các phố đông giờ cao điểm thế nào?
:: IPA: /haʊ ɑːr ˈdraɪvərz faɪndɪŋ ðə əpˈdeɪtɪd ruːt ˈɡaɪdəns ɑːn ˈbɪzi ˈdaʊnˈtaʊn striːts?/

[00:11.90] [[Dispatcher]] Our mobile app now dynamically optimizes delivery routes based on real-time city traffic data.
:: Việt: Ứng dụng di động của chúng ta giờ đây tự động tối ưu hóa các tuyến đường giao hàng dựa trên dữ liệu giao thông thành phố theo thời gian thực.
:: IPA: /ˈaʊər ˈmoʊbəl æp naʊ daɪˈnæmɪˌkliː ˈɑːptɪmaɪzɪz dɪˈlɪvəri ruːts beɪst ɑːn ˈriːlˌtaɪm ˈsɪti ˈtræfɪk ˈdeɪtə./

[00:18.30] [[Fleet Lead]] Live traffic rerouting saves serious fuel. What about drop-off proof when customers receive parcels?
:: Việt: Tối ưu lộ trình theo giao thông thực giúp tiết kiệm nhiên liệu đáng kể. Còn bước xác nhận giao hàng tận tay thì sao?
:: IPA: /laɪv ˈtræfɪk riˈruːtɪŋ seɪvz ˈsɪriəs ˈfjuːəl. wʌt əˈbaʊt drɑːp ɔːf pruːf wen ˈkʌstəmərz rəˈsiːv ˈpɑːrsəlz?/

[00:24.70] [[Dispatcher]] Drivers are required to obtain digital customer signatures on their handheld tablets for every completed package delivery.
:: Việt: Lái xe được yêu cầu phải thu thập chữ ký số của khách hàng trên máy tính bảng cầm tay cho mỗi đơn hàng đã hoàn thành.
:: IPA: /ˈdraɪvərz ɑːr riˈkwaɪərd tuː əbˈteɪn ˈdɪdʒətəl ˈkʌstəmər ˈsɪɡnətʃərz ɑːn ðer ˈhændˈheld ˈtæbləts fɔːr ˈevəri kəmˈpliːtəd ˈpækədʒ dɪˈlɪvəri./

[00:32.30] [[Fleet Lead]] Digital tablet signatures keep records clean. What happens if nobody answers after two doorstep visits?
:: Việt: Chữ ký điện tử trên máy tính bảng giúp lưu chứng từ gọn gàng. Nếu giao hai lần vẫn vắng khách nhận thì xử lý thế nào?
:: IPA: /ˈdɪdʒətəl ˈtæblət ˈsɪɡnətʃərz kiːp rəˈkɔːrdz kliːn. wʌt ˈhæpənz ɪf ˈnoʊˌbɑːdi ˈænsərz ˈæftər tuː ˈdɔːrˌstep ˈvɪzɪts?/

[00:39.10] [[Dispatcher]] Any packages that cannot be delivered after two attempts must be returned to the main depot by 7 PM.
:: Việt: Bất kỳ kiện hàng nào không thể giao sau hai lần thử phải được đưa trở lại kho chính trước 7 giờ tối.
:: IPA: /ˈeni ˈpækədʒəz ðæt ˈkænɑːt biː dɪˈlɪvərd ˈæftər tuː əˈtempts mʌst biː rɪˈtɜːrnd tuː ðə meɪn ˈdiːpoʊ baɪ ˈsevən ˌpiː ˈem./

[00:47.60] [[Fleet Lead]] Returned to the main depot by seven in the evening, got it, I will brief the evening bay crew.
:: Việt: Đưa về kho tổng trước bảy giờ tối, tôi nắm rồi, sẽ dặn lại tổ tiếp nhận ca tối.
:: IPA: /rɪˈtɜːrnd tuː ðə meɪn ˈdiːpəʊ baɪ ˈsevən ɪn ðə ˈiːvnɪŋ, ɡɑːt ɪt, aɪ wɪl briːf ðə ˈiːvnɪŋ beɪ kruː./

# QUIZ
Q1: How does the new mobile app optimize delivery routes?
* [ ] Based on driver preferences
* [ ] Based on package weight only
* [x] Based on real-time city traffic data
* [ ] Based on fixed neighborhood boundaries
-- Explanation: The dispatch manager explains that the app "dynamically optimizes delivery routes based on real-time city traffic data."

Q2: What must drivers do if a package cannot be delivered after two attempts?
* [ ] Leave it at the customer's front doorstep
* [ ] Transfer it to another driver on the road
* [ ] Dispose of the package immediately
* [x] Return it to the main depot by 7 PM
-- Explanation: The transcript explicitly states: "Any packages that cannot be delivered after two attempts must be returned to the main depot by 7 PM."

Q3: What proof must drivers collect on their tablets for every completed delivery?
* [x] A digital customer signature
* [ ] A photo of the building entrance
* [ ] A paper carbon receipt signed in ink
* [ ] A verification code sent via SMS
-- Explanation: Dispatcher states: "Drivers are required to obtain digital customer signatures on their handheld tablets for every completed package delivery."`;

export const LESSON_Q3_069_MD = `---
id: listen_toeic_q3_069
title: "Annual Corporate Tax Audit & Deductible Expenses"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:54"
category: "TOEIC Part 3"
accent: "en-US"
tags: ["Finance", "Accounting", "Tax"]
---

# VOCABULARY
- finance /ˈfaɪ.næns/ (noun): tài chính. E.g., The finance office processes travel reimbursements every Friday.
-- Detail: Lĩnh vực quản lý dòng tiền, nguồn vốn đầu tư, kế toán và ngân sách của cá nhân hoặc tập đoàn.
-- Collocations: personal finance | corporate finance
- department /dɪˈpɑːrt.mənt/ (noun): phòng ban, bộ phận. E.g., Every department submitted its annual equipment budget.
-- Detail: Phòng ban chuyên môn phụ trách từng mảng như tài chính, nhân sự, bán hàng trong doanh nghiệp.
-- Collocations: sales department | head of department
- eligible /ˈel.ədʒ.ə.bəl/ (adj): đủ điều kiện, đủ tiêu chuẩn. E.g., All full-time employees are eligible for the benefit.
-- Detail: Đáp ứng đủ toàn bộ điều kiện quy định để hưởng ưu đãi, hoàn tiền hoặc tham gia chương trình.
-- Collocations: eligible for a refund | eligible applicant
- budget /ˈbʌdʒ.ɪt/ (noun): ngân sách. E.g., Finance approved our expanded marketing budget for next quarter.
-- Detail: Tổng ngân sách tài chính được dự trù và phê duyệt cho từng hạng mục chi tiêu hoặc chiến dịch.
-- Collocations: stay within budget | quarterly budget

# GRAMMAR
- Bị động với động từ khuyết thiếu (must be submitted)
-- Explanation: Cấu trúc "must be submitted" nhấn mạnh đối tượng hoặc kết quả chịu tác động hơn là người thực hiện, rất chuẩn mực trong thông báo vận hành.
-- Example: All department expense reports along with itemized original receipts must be submitted to accounting by October 15th.
-- SentenceId: s_listen_toeic_q3_069_3
- Động từ khuyết thiếu chỉ nghĩa vụ / lời khuyên (must)
-- Explanation: Cụm "must original" dùng "must" để nêu khuyến nghị hợp lý, nhắc nhở quy định bắt buộc hoặc bày tỏ nhu cầu cần thiết.
-- Example: Yes, department leads keep emailing about invoice cutoffs, when must original receipts reach accounting?
-- SentenceId: s_listen_toeic_q3_069_2

# TRANSCRIPT
[00:00.00] [[Controller]] With fiscal year-end coming up fast, let's remind finance staff about tax audit deadlines.
:: Việt: Kỳ chốt năm tài chính sắp tới gần rồi, mình nhắc nhân viên tài chính về hạn nộp hồ sơ thuế nhé.
:: IPA: /wɪð ˈfɪskəl jɪr end ˈkʌmɪŋ ʌp fæst, lets riˈmaɪnd ˈfaɪnæns stæf əˈbaʊt tæks ˈɔːdɪt ˈdedˌlaɪnz./

[00:06.40] [[Accountant]] Yes, department leads keep emailing about invoice cutoffs, when must original receipts reach accounting?
:: Việt: Đúng đấy, các trưởng phòng cứ hỏi suốt về hạn chót hóa đơn, hạn cuối nộp hóa đơn gốc về kế toán là ngày nào?
:: IPA: /jes, dɪˈpɑːrtmənt liːdz kiːp iˈmeɪlɪŋ əˈbaʊt ˈɪnvɔɪs ˈkʌˌtɔːfs, wen mʌst ərˈɪdʒənəl rɪˈsiːts riːtʃ əˈkaʊntɪŋ?/

[00:12.40] [[Controller]] All department expense reports along with itemized original receipts must be submitted to accounting by October 15th.
:: Việt: Tất cả báo cáo chi phí của các phòng ban cùng với hóa đơn gốc chi tiết phải được nộp cho bộ phận kế toán trước ngày 15 tháng 10.
:: IPA: /ɔːl dɪˈpɑːrtmənt ɪkˈspens rɪˈpɔːrts əˈlɔːŋ wɪð ˈaɪtəˌmaɪzd ərˈɪdʒənəl rɪˈsiːts mʌst biː səbˈmɪtɪd tuː əˈkaʊntɪŋ baɪ ɑːkˈtoʊbər fɪfˈtiːnθ./

[00:20.00] [[Accountant]] October fifteenth is firm. Should we flag what happens if any unit submits reports late?
:: Việt: Ngày mười lăm tháng Mười chốt cứng. Mình có cần nhấn mạnh hệ quả nếu bộ phận nào nộp trễ không?
:: IPA: /ɑːkˈtoʊbər ˌfɪfˈtiːnθ ɪz fɜːrm. ʃʊd wiː flæɡ wʌt ˈhæpənz ɪf ˈeni ˈjuːnət səbˈmɪts rɪˈpɔːrts leɪt?/

[00:26.80] [[Controller]] Late submissions will not be eligible for corporate tax deductions and may result in internal budget cuts.
:: Việt: Các khoản nộp trễ sẽ không đủ điều kiện được khấu trừ thuế doanh nghiệp và có thể dẫn đến việc bị cắt giảm ngân sách nội bộ.
:: IPA: /leɪt səbˈmɪʃənz wɪl nɑːt biː ˈelədʒəbəl fɔːr ˈkɔːrpərət tæks dɪˈdʌkʃənz ənd meɪ rɪˈzʌlt ɪn ˌɪnˈtɜːrnəl ˈbʌdʒɪt kʌts./

[00:34.40] [[Accountant]] Losing tax deductions definitely gets managers moving! How can teams resolve unclear receipt categories?
:: Việt: Mất quyền khấu trừ thuế chắc chắn khiến các phòng làm gắt hơn! Nếu chưa rõ hạng mục hợp lệ thì họ hỏi ai?
:: IPA: /luːzɪŋ tæks dɪˈdʌkʃənz ˈdefənətli ɡets ˈmænədʒərz ˈmuːvɪŋ! haʊ kæn tiːmz riˈzɒlv ʌnˈklɪr rɪˈsiːt ˈkætəˌɡɔːriz?/

[00:40.80] [[Controller]] Please schedule a review session with your assigned accountant if you have questions about expense eligibility.
:: Việt: Vui lòng lên lịch một buổi làm việc với kế toán viên được phân công nếu bạn có thắc mắc về tính hợp lệ của chi phí.
:: IPA: /pliːz ˈskedʒʊl ə ˌriːˈvjuː ˈseʃən wɪð jɔːr əˈsaɪnd əˈkaʊntənt ɪf juː hæv ˈkwestʃənz əˈbaʊt ɪkˈspens ˌelɪdʒəˈbɪlɪti./

[00:48.00] [[Accountant]] I will open thirty-minute office-hour slots next week for anyone reviewing expense eligibility.
:: Việt: Tuần tới tôi sẽ mở các khung giờ tư vấn 30 phút cho ai cần rà soát tính hợp lệ chi phí.
:: IPA: /aɪ wɪl ˈoʊpən ˈθɜːrˌdiː ˈmɪnɪt ˈɔːfɪs ˈaʊər slɑːts nekst wiːk fɔːr ˈeniˌwʌn riˈvjuːɪŋ ɪkˈspens ˌelɪdʒəˈbɪlɪti./

# QUIZ
Q1: What is the deadline for submitting department expense reports?
* [ ] End of the month
* [x] October 15th
* [ ] October 1st
* [ ] November 30th
-- Explanation: The tax controller states: "original receipts must be submitted to accounting by October 15th."

Q2: What is a potential consequence of late expense submissions?
* [ ] Employee termination
* [ ] Mandatory overtime work
* [x] Ineligibility for tax deductions and internal budget cuts
* [ ] Cancellation of corporate credit cards
-- Explanation: The transcript explicitly mentions: "Late submissions will not be eligible for corporate tax deductions and may result in internal budget cuts."

Q3: What should staff do if they have questions about expense eligibility?
* [ ] Submit the receipt next quarter alongside travel logs
* [ ] Ask their direct manager for verbal approval
* [ ] Upload scanned invoices to the employee intranet forum
* [x] Schedule a review session with their assigned accountant
-- Explanation: The finance notice says: "Please schedule a review session with your assigned accountant if you have questions about expense eligibility."`;

export const LESSON_Q3_070_MD = `---
id: listen_toeic_q3_070
title: "Corporate Upskilling Program & Leadership Seminar"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:26"
category: "TOEIC Part 4"
accent: "en-US"
tags: ["HR", "Training", "Development"]
---

# VOCABULARY
- upskilling /ˈʌpˌskɪl.ɪŋ/ (noun): nâng cao kỹ năng cho nhân viên. E.g., Investing in employee upskilling boosts company productivity and retention.
-- Detail: Chương trình đào tạo nâng cao trình độ kỹ năng số và chuyên môn mới cho đội ngũ nhân viên hiện hữu.
-- Collocations: workforce upskilling | invest in upskilling
- curriculum /kəˈrɪk.jə.ləm/ (noun): chương trình đào tạo. E.g., The leadership curriculum includes project management workshops.
-- Detail: Toàn bộ khung chương trình giảng dạy, giáo trình và chuẩn đầu ra của một khóa học.
-- Collocations: updated curriculum | core curriculum
- announce /əˈnaʊns/ (verb): thông báo chính thức. E.g., Management will announce the updated schedule tomorrow morning.
-- Detail: Công bố công khai một quyết định, lịch trình hoặc tin tức quan trọng với nhân viên hoặc khách hàng.
-- Collocations: officially announce | announce the launch
- executive /ɪɡˈzek.jə.tɪv/ (adj / noun): cấp quản lý, điều hành. E.g., The executive board will join the call at 2 PM.
-- Detail: Cấp lãnh đạo điều hành cấp cao hoặc phòng nghỉ, hạng dịch vụ dành riêng cho giới doanh nhân.
-- Collocations: senior executive | executive lounge

# GRAMMAR
- Cụm Danh động từ làm chủ ngữ (Learning...)
-- Explanation: Động từ mở đầu câu "Learning..." được chia ở dạng V-ing để biến cả hành động thành một chủ ngữ số ít đi cùng động từ chính.
-- Example: Learning and development is proud to announce a new executive leadership upskilling curriculum for junior managers.
-- SentenceId: s_listen_toeic_q3_070_1
- Mệnh đề quan hệ xác định với "who"
-- Explanation: Từ nối "who" mở đầu mệnh đề phụ đứng ngay sau "Employees" nhằm làm rõ nhóm đối tượng hoặc địa điểm cụ thể đang nói đến.
-- Example: Employees who complete all interactive modules will earn a recognized professional management certificate.
-- SentenceId: s_listen_toeic_q3_070_3

# TRANSCRIPT
[00:00.00] Learning and development is proud to announce a new executive leadership upskilling curriculum for junior managers.
:: Việt: Bộ phận Đào tạo tự hào công bố chương trình bồi dưỡng năng lực lãnh đạo điều hành mới cho quản lý trẻ.
:: IPA: /ˈlɜːrnɪŋ ənd dɪˈveləpmənt ɪz praʊd tuː əˈnaʊns ə nuː ɪɡˈzekjətɪv ˈliːdərˌʃɪp ʌpˈskɪlɪŋ kəˈrɪkjələm fɔːr ˈdʒuːnjər ˈmænədʒərz./

[00:07.00] The four-week online curriculum covers strategic decision-making, financial forecasting, and team conflict resolution.
:: Việt: Chương trình học trực tuyến 4 tuần bao gồm ra quyết định chiến lược, dự báo tài chính và giải quyết xung đột trong đội ngũ.
:: IPA: /ðə fɔːr wiːk ˈɔːnˌlaɪn kərˈɪkjələm ˈkʌvərz strəˈtiːdʒɪk dɪˈsɪʒənˌmeɪkɪŋ, fəˈnænʃəl ˈfɔːrˌkæstɪŋ, ənd tiːm ˈkɑːnflɪkt ˌrezəˈluːʃən./

[00:12.80] Employees who complete all interactive modules will earn a recognized professional management certificate.
:: Việt: Những nhân viên hoàn thành tất cả các học phần tương tác sẽ nhận được chứng chỉ quản lý chuyên nghiệp được công nhận.
:: IPA: /emˈplɔɪiz huː kəmˈpliːt ɔːl ˌɪntərˈæktɪv ˈmɑːdʒulz wɪl ɜːrn ə ˈrekəɡˌnaɪzd prəˈfeʃənəl ˈmænədʒmənt sərˈtɪfɪkət./

[00:18.60] Registration opens tomorrow on the employee intranet, with only thirty seats available for the first cohort.
:: Việt: Cổng đăng ký sẽ mở vào ngày mai trên mạng nội bộ nhân viên, chỉ có 30 chỗ trống cho khóa học đầu tiên.
:: IPA: /ˌredʒɪˈstreɪʃən ˈoʊpənz təˈmɑːˌroʊ ɑːn ði emˈplɔɪi ˈɪntrənet, wɪð ˈoʊnli ˈθɜːrˌdiː siːts əˈveɪləbəl fɔːr ðə fɜːrst ˈkoʊhɔːrt./

# QUIZ
Q1: How long is the new leadership upskilling program?
* [x] Four weeks
* [ ] Two weeks
* [ ] Six months
* [ ] One year
-- Explanation: The learning director specifies that it is a "four-week online curriculum."

Q2: How many seats are available for the first cohort?
* [ ] 15
* [x] 30
* [ ] 20
* [ ] 50
-- Explanation: The transcript explicitly states: "with only thirty seats available for the first cohort."

Q3: What credential will employees earn upon completing all modules of the program?
* [ ] An automatic promotion to senior regional director
* [ ] Full tuition reimbursement for graduate school
* [x] A recognized professional management certificate
* [ ] Priority eligibility for international travel grants
-- Explanation: The speaker explains: "Employees who complete all interactive modules will earn a recognized professional management certificate."`;

export const LESSON_Q3_071_MD = `---
id: listen_toeic_q3_071
title: "HVAC System Maintenance & Building Energy Efficiency"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:28"
category: "TOEIC Part 4"
accent: "en-US"
tags: ["Facility", "Maintenance", "Office"]
---

# VOCABULARY
- HVAC /ˌeɪtʃ.væk/ (noun): hệ thống sưởi, thông gió và điều hòa không khí. E.g., Routine HVAC filter replacements improve indoor air quality.
-- Detail: Viết tắt hệ thống sưởi ấm, thông gió và điều hòa không khí điều chỉnh nhiệt độ trong tòa nhà.
-- Collocations: HVAC maintenance | upgrade the HVAC system
- maintenance window /ˈmeɪn.tən.əns ˈwɪn.doʊ/ (noun): khung thời gian bảo trì. E.g., System updates will take place during the weekend maintenance window.
-- Detail: Khung thời gian thông báo trước dành cho bảo trì kỹ thuật khi dịch vụ có thể tạm gián đoạn ngắn.
-- Collocations: planned maintenance window | outside the maintenance window
- announcement /əˈnaʊns.mənt/ (noun): thông báo. E.g., Everyone listened carefully to the safety announcement.
-- Detail: Lời thông báo hoặc bản tin chính thức truyền đạt thông tin cần lưu ý tới toàn bộ mọi người.
-- Collocations: make an announcement | public announcement
- maintenance /ˈmeɪn.tən.əns/ (noun): sự bảo trì, bảo dưỡng. E.g., Routine maintenance is required for all HVAC systems.
-- Detail: Công tác kiểm tra, bảo dưỡng định kỳ máy móc, tòa nhà hoặc hạ tầng phần mềm để giữ hoạt động ổn định.
-- Collocations: preventive maintenance | scheduled maintenance

# GRAMMAR
- Câu bị động (is scheduled)
-- Explanation: Dạng bị động "is scheduled" đưa sự việc hoặc đối tượng được xử lý làm trọng tâm câu nhằm tạo giọng điệu khách quan, chuyên nghiệp.
-- Example: Routine maintenance and air filter replacement for the central HVAC system is scheduled for this Saturday.
-- SentenceId: s_listen_toeic_q3_071_2
- Động từ khuyết thiếu chỉ nghĩa vụ / lời khuyên (should)
-- Explanation: Cụm "should review" dùng "should" để nêu khuyến nghị hợp lý, nhắc nhở quy định bắt buộc hoặc bày tỏ nhu cầu cần thiết.
-- Example: Building B tenants should review this Facilities Management announcement regarding weekend energy maintenance.
-- SentenceId: s_listen_toeic_q3_071_1

# TRANSCRIPT
[00:00.00] Building B tenants should review this Facilities Management announcement regarding weekend energy maintenance.
:: Việt: Khách thuê Tòa B vui lòng xem thông báo này từ Ban Quản lý Tòa nhà về bảo trì năng lượng cuối tuần.
:: IPA: /ˈbɪldɪŋ biː ˈtenənts ʃʊd ˌriːˈvjuː ðɪs fəˈsɪlətiz ˈmænədʒmənt əˈnaʊnsmənt rɪˈɡɑːrdɪŋ ˈwiːˌkend ˈenərdʒi ˈmeɪntənəns./

[00:05.80] Routine maintenance and air filter replacement for the central HVAC system is scheduled for this Saturday.
:: Việt: Việc bảo trì định kỳ và thay thế bộ lọc không khí cho hệ thống HVAC trung tâm được lên lịch vào Thứ Bảy tuần này.
:: IPA: /ruˈtiːn ˈmeɪntənəns ənd er ˈfɪltər rɪˈpleɪsmənt fɔːr ðə ˈsentrəl ˌeɪtʃ viː eɪ ˈsiː ˈsɪstəm ɪz ˈskedʒʊld fɔːr ðɪs ˈsætərdi./

[00:12.80] Air conditioning and heating services will be temporarily shut off between 8 AM and 2 PM during servicing.
:: Việt: Dịch vụ điều hòa và sưởi ấm sẽ tạm thời bị ngắt trong khoảng từ 8 giờ sáng đến 2 giờ chiều trong quá trình bảo trì.
:: IPA: /er kənˈdɪʃənɪŋ ənd ˈhiːtɪŋ ˈsɜːrvəsəz wɪl biː ˌtempərˈerəli ʃʌt ɔːf bɪˈtwiːn eɪt ˌeɪ ˈem ənd tuː ˌpiː ˈem ˈdʊrɪŋ ˈsɜːrvɪsɪŋ./

[00:20.60] We apologize for any inconvenience and encourage staff working on Saturday to adjust their attire accordingly.
:: Việt: Chúng tôi xin lỗi vì bất kỳ sự bất tiện nào và khuyến khích nhân viên làm việc vào Thứ Bảy điều chỉnh trang phục phù hợp.
:: IPA: /wiː əˈpɑːləˌdʒaɪz fɔːr ˈeni ˌɪnkənˈviːnjəns ənd enˈkɜːrɪdʒ stæf ˈwɜːrkɪŋ ɑːn ˈsætərdi tuː əˈdʒʌst ðer əˈtaɪər əˈkɔːrdɪŋli./

# QUIZ
Q1: When will the central HVAC maintenance take place?
* [ ] Friday evening
* [ ] Sunday morning
* [ ] Next Monday during office hours
* [x] This Saturday between 8 AM and 2 PM
-- Explanation: The facility director notes that maintenance is scheduled "for this Saturday... shut off between 8 AM and 2 PM."

Q2: What service will be temporarily shut off during the maintenance window?
* [x] Air conditioning and heating services
* [ ] Elevator operations
* [ ] Internet connectivity
* [ ] Water supply on upper floors
-- Explanation: The transcript explicitly states: "Air conditioning and heating services will be temporarily shut off."

Q3: What advice does Facilities Management give to staff working this Saturday?
* [ ] Relocate workstations to Building A's conference hall
* [x] Adjust their clothing for the absence of air conditioning or heating
* [ ] Bring portable fans for shared office breakrooms
* [ ] Submit overtime requests before Friday afternoon
-- Explanation: The announcement notes: "We apologize for any inconvenience and encourage staff working on Saturday to adjust their attire accordingly."`;

export const LESSON_Q3_072_MD = `---
id: listen_toeic_q3_072
title: "Airline Premium Lounge & Boarding Gate Announcement"
audio_url: "tts://en-AU"
level: "Intermediate"
duration: "00:30"
category: "TOEIC Part 4"
accent: "en-AU"
tags: ["Aviation", "Passenger Services", "Airport"]
---

# VOCABULARY
- priority boarding /ˈpraɪ.ɔːr.ə.t̬i ˈbɔːr.dɪŋ/ (noun): việc lên máy bay ưu tiên. E.g., Business class passengers enjoy priority boarding at Gate 12.
-- Detail: Quyền lợi lên máy bay trước lượt phổ thông giúp hành khách nhanh chóng cất hành lý xách tay.
-- Collocations: enjoy priority boarding | priority boarding lane
- loyalty /ˈlɔɪ.əl.ti/ (noun): chương trình khách hàng thân thiết. E.g., Active loyalty club members may board via the priority lane.
-- Detail: Sự gắn bó lâu dài của khách hàng với thương hiệu, thường đi kèm thẻ tích điểm ưu đãi.
-- Collocations: loyalty program | build customer loyalty
- passport /ˈpæs.pɔːrt/ (noun): hộ chiếu. E.g., Please have your valid passport ready before reaching Gate 15.
-- Detail: Sổ hộ chiếu quốc gia bắt buộc mang theo để làm thủ tục xuất nhập cảnh tại sân bay quốc tế.
-- Collocations: renew your passport | check passport validity
- assistance /əˈsɪs.təns/ (noun): sự hỗ trợ, giúp đỡ. E.g., Passengers requiring special assistance may board at this time.
-- Detail: Sự hỗ trợ, trợ giúp trực tiếp về nhân lực hoặc kỹ thuật khi khách hàng hay đồng nghiệp cần.
-- Collocations: roadside assistance | offer assistance

# GRAMMAR
- Động từ nguyên mẫu chỉ mục đích (to ensure)
-- Explanation: Cụm "to ensure..." trả lời câu hỏi "để làm gì", giải thích mục tiêu trực tiếp của hành động được nêu ở mệnh đề chính.
-- Example: Please have your passport and digital boarding pass open on your smartphone to ensure a smooth boarding process.
-- SentenceId: s_listen_toeic_q3_072_3
- Câu cầu khiến hướng dẫn trực tiếp (Please have)
-- Explanation: Mở đầu bằng động từ nguyên mẫu "Please have..." nhằm mời gọi, hướng dẫn thao tác từng bước hoặc đưa lời khuyên thực tế.
-- Example: Please have your passport and digital boarding pass open on your smartphone to ensure a smooth boarding process.
-- SentenceId: s_listen_toeic_q3_072_3

# TRANSCRIPT
[00:00.00] Travelers booked on Horizon Airways Flight 308 to Tokyo may now proceed toward Gate 15 for priority boarding.
:: Việt: Quý hành khách trên chuyến bay Horizon Airways 308 đi Tokyo hiện có thể di chuyển tới Cổng 15 để làm thủ tục lên tàu ưu tiên.
:: IPA: /ˈtrævələz bʊkt ɒn həˈaɪzən ˈeəˌweɪz flaɪt θriː əʊ eɪt tuː ˈtəʊkiˌəʊ meɪ naʊ prəˈsiːd təˈwɔːd ɡeɪt fɪfˈtiːn fɔː praɪˈɔːrəti ˈbɔːdɪŋ./

[00:07.80] We now invite first-class passengers and active loyalty club members to proceed to the priority lane.
:: Việt: Bây giờ chúng tôi mời các hành khách hạng nhất và hội viên câu lạc bộ khách hàng thân thiết di chuyển đến làn ưu tiên.
:: IPA: /wiː naʊ ˌɪnˈvaɪt ˌfɜːstˈklæs ˈpæsəndʒəz ənd ˈæktɪv ˈlɔɪəlti klʌb ˈmembəz tuː prəˈsiːd tuː ðə praɪˈɔːrəti leɪn./

[00:14.80] Please have your passport and digital boarding pass open on your smartphone to ensure a smooth boarding process.
:: Việt: Vui lòng mở sẵn hộ chiếu và thẻ lên máy bay điện tử trên điện thoại thông minh của quý vị để đảm bảo quá trình lên máy bay diễn ra suôn sẻ.
:: IPA: /pliːz hæv jɔː ˈpæˌspɔːt ənd ˈdɪdʒətəl ˈbɔːdɪŋ pæs ˈəʊpən ɒn jɔː ˈsmɑːtˌfəʊn tuː enˈʃʊə ə smuːð ˈbɔːdɪŋ ˈprɒˌses./

[00:22.60] Passengers requiring special assistance or traveling with young children may also board at this time.
:: Việt: Hành khách cần sự trợ giúp đặc biệt hoặc đi cùng trẻ nhỏ cũng có thể lên máy bay vào lúc này.
:: IPA: /ˈpæsəndʒəz riˈkwaɪərɪŋ ˈspeʃəl əˈsɪstəns ɔː ˈtrævəlɪŋ wɪð jʌŋ ˈtʃɪldrən meɪ ˈɔːlsəʊ bɔːd æt ðɪs taɪm./

# QUIZ
Q1: Which flight is preparing for boarding at Gate 15?
* [ ] Flight 102 to London
* [ ] Flight 505 to Paris
* [x] Flight 308 to Tokyo
* [ ] Flight 701 to Sydney
-- Explanation: The gate agent explicitly announces "Flight 308 to Tokyo... ready to begin boarding at Gate 15."

Q2: Who is invited to board first through the priority lane?
* [ ] Passengers sitting in the back rows
* [ ] Passengers with oversized carry-on luggage
* [ ] Standby passengers waiting for seat assignments
* [x] First-class passengers and active loyalty club members
-- Explanation: The transcript states: "We now invite first-class passengers and active loyalty club members to proceed to the priority lane."

Q3: Besides priority members, who else may board Flight 308 at this time?
* [x] Passengers needing special assistance or traveling with young children
* [ ] Standby economy passengers with upgraded meal vouchers
* [ ] Group tour operators carrying checked sports equipment
* [ ] Connecting passengers arriving from domestic terminals
-- Explanation: The gate agent announces: "Passengers requiring special assistance or traveling with young children may also board at this time."`;

export const LESSON_Q3_073_MD = `---
id: listen_toeic_q3_073
title: "UI/UX Design Sprint & Mobile App Accessibility"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:52"
category: "TOEIC Part 3"
accent: "en-US"
tags: ["UI/UX", "Software", "Product Design"]
---

# VOCABULARY
- accessibility /əkˌses.əˈbɪl.ə.t̬i/ (noun): khả năng truy cập/sử dụng. E.g., App accessibility standards ensure visually impaired users can navigate easily.
-- Detail: Mức độ dễ tiếp cận và sử dụng sản phẩm, dịch vụ hoặc nội dung số cho mọi đối tượng, kể cả người khuyết tật.
-- Collocations: digital accessibility | improve accessibility
- wireframe /ˈwaɪər.freɪm/ (noun): bản phác thảo giao diện. E.g., The UX designer created interactive wireframes for testing.
-- Detail: Bản phác thảo cấu trúc khung sườn trắng đen của trang web hoặc ứng dụng trước khi đổ màu thiết kế.
-- Collocations: low-fidelity wireframe | review the wireframe
- product /ˈprɑː.dʌkt/ (noun): sản phẩm. E.g., Our flagship product earned top reliability ratings this year.
-- Detail: Sản phẩm vật lý hoặc phần mềm được tạo ra để phục vụ nhu cầu sử dụng của người tiêu dùng.
-- Collocations: flagship product | product roadmap
- update /ˈʌp.deɪt/ (noun): bản cập nhật mới. E.g., Software engineers rolled out a critical security update.
-- Detail: Thông tin tình hình mới nhất hoặc bản cập nhật tính năng, bản vá an toàn cho hệ thống.
-- Collocations: status update | install an update

# GRAMMAR
- Liên từ tương phản / nhượng bộ (However)
-- Explanation: Từ nối "However" liên kết hai ý có tính đối chiếu hoặc phương án thay thế, giúp câu giao tiếp mạch lạc và sắc nét hơn.
-- Example: However, we need to improve screen contrast ratios to comply fully with mobile accessibility guidelines.
-- SentenceId: s_listen_toeic_q3_073_5
- Mệnh đề điều kiện / thời gian với "once"
-- Explanation: Mệnh đề mở đầu bằng "once" chia ở Hiện tại đơn để làm điều kiện cho kết quả hoặc hành động tương ứng ở mệnh đề chính.
-- Example: Tomorrow afternoon works, once it hits Figma, engineering can lock accessibility tickets.
-- SentenceId: s_listen_toeic_q3_073_8

# TRANSCRIPT
[00:00.00] [[Designer]] I just wrapped up the product user testing feedback from our mobile app redesign sprint.
:: Việt: Tôi vừa tổng hợp xong phản hồi thử nghiệm sản phẩm từ đợt thiết kế lại ứng dụng di động.
:: IPA: /aɪ dʒʌst ræpt ʌp ðə ˈprɑːdəkt ˈjuːzər ˈtestɪŋ ˈfiːdˌbæk frʌm ˈaʊər ˈmoʊbəl æp ˌriːdɪˈzaɪn sprɪnt./

[00:06.80] [[PM]] Awesome! What did test participants say about our updated checkout screens?
:: Việt: Hay quá! Người tham gia thử nghiệm đánh giá thế nào về luồng thanh toán mới?
:: IPA: /ˈɑːsəm! wʌt dɪd test pɑːrˈtɪsəpənts seɪ əˈbaʊt ˈaʊər əpˈdeɪtɪd ˈtʃeˌkaʊt skriːnz?/

[00:11.90] [[Designer]] Eighty-five percent of test participants praised the new streamlined checkout flow and enlarged font sizes.
:: Việt: 85% người tham gia kiểm thử đã khen ngợi quy trình thanh toán mới được tinh gọn và kích thước phông chữ được phóng to.
:: IPA: /ˈeɪti faɪv pərˈsent ʌv test pɑːrˈtɪsəpənts preɪzd ðə nuː ˈstriːmˌlaɪnd ˈtʃeˌkaʊt floʊ ənd ˌenˈlɑːrdʒd fɑːnt ˈsaɪzəz./

[00:18.70] [[PM]] Eighty-five percent approval on larger fonts and fewer taps! Did usability tests catch any visual issues?
:: Việt: Tới 85% khen cỡ chữ to rõ và luồng thanh toán gọn hơn! Thế kiểm thử có phát hiện điểm nào cần chỉnh thêm không?
:: IPA: /ˈeɪti faɪv pərˈsent əˈpruːvəl ɑːn ˈlɑːrdʒər fɑːnts ənd ˈfjuːər tæps! dɪd ˌjuːzəˈbɪləti tests kætʃ ˈeni ˈvɪʒəwəl ˈɪʃuz?/

[00:25.90] [[Designer]] However, we need to improve screen contrast ratios to comply fully with mobile accessibility guidelines.
:: Việt: Tuy nhiên, chúng ta cần cải thiện tỷ lệ tương phản màn hình để tuân thủ hoàn toàn các hướng dẫn về khả năng truy cập ứng dụng di động.
:: IPA: /ˌhaʊˈevər, wiː niːd tuː ˌɪmˈpruːv skriːn ˈkɑːntræst ˈreɪʃiˌoʊz tuː kəmˈplaɪ ˈfʊli wɪð ˈmoʊbəl ˌæksesəˈbɪlɪti ˈɡaɪdˌlaɪnz./

[00:32.70] [[PM]] Good catch on color contrast compliance. How quickly can UI refresh the interactive mockups?
:: Việt: Phát hiện lỗi độ tương phản chữ rất đáng giá. Đội giao diện cập nhật lại bản mẫu tương tác mất bao lâu?
:: IPA: /ɡʊd kætʃ ɑːn ˈkʌlər ˈkɑːntræst kəmˈplaɪəns. haʊ ˈkwɪkli kæn ˈjuːˈaɪ rɪˈfreʃ ðə ˌɪntərˈæktɪv ˈmɑːˌkʌps?/

[00:39.10] [[Designer]] The UI team will update the interactive wireframes and share them on Figma by tomorrow afternoon.
:: Việt: Đội ngũ UI sẽ cập nhật các bản phác thảo giao diện tương tác và chia sẻ chúng trên Figma trước chiều mai.
:: IPA: /ðə ˈjuːˈaɪ tiːm wɪl əpˈdeɪt ði ˌɪntərˈæktɪv ˈwaɪərˌfreɪmz ənd ʃer ðem ɑːn ˈfɪɡmə baɪ təˈmɑːˌroʊ ˌæftərˈnuːn./

[00:46.30] [[PM]] Tomorrow afternoon works, once it hits Figma, engineering can lock accessibility tickets.
:: Việt: Chiều mai thì kịp, khi bản cập nhật lên Figma, bên kỹ thuật sẽ chốt luôn hạng mục trợ năng.
:: IPA: /təˈmɑːˌroʊ ˌæftərˈnuːn wɜːrks, wʌns ɪt hɪts ˈfɪɡmə, ˈendʒəˈnɪrɪŋ kæn lɑːk ˌæksesəˈbɪlɪti ˈtɪkəts./

# QUIZ
Q1: What percentage of test participants praised the new checkout flow and font sizes?
* [ ] 70%
* [x] 85%
* [ ] 75%
* [ ] 80%
-- Explanation: The design lead states: "Eighty-five percent of test participants praised the new streamlined checkout flow."

Q2: What aspect of the app needs improvement to meet accessibility guidelines?
* [ ] Audio notification sounds
* [ ] Payment gateway connection speeds
* [x] Screen contrast ratios
* [ ] User profile picture upload options
-- Explanation: The transcript explicitly states: "we need to improve screen contrast ratios to comply fully with mobile accessibility guidelines."

Q3: What will the UI team deliver by tomorrow afternoon?
* [ ] A revised checkout payment gateway in production
* [ ] A survey comparing iOS and Android crash rates
* [ ] Accessibility training slides for customer support reps
* [x] Updated interactive wireframes shared on Figma
-- Explanation: The speaker says: "The UI team will update the interactive wireframes and share them on Figma by tomorrow afternoon."`;

export const LESSON_Q3_074_MD = `---
id: listen_toeic_q3_074
title: "Hotel Dynamic Pricing & Overbooking Strategy"
audio_url: "tts://en-GB"
level: "Intermediate"
duration: "00:52"
category: "TOEIC Part 3"
accent: "en-GB"
tags: ["Hospitality", "Revenue", "Management"]
---

# VOCABULARY
- dynamic pricing /daɪˈnæm.ɪk ˈpraɪ.sɪŋ/ (noun): định giá linh hoạt. E.g., Dynamic pricing algorithms adjust room rates during peak holiday seasons.
-- Detail: Chiến lược tự động điều chỉnh giá bán linh hoạt theo thời gian thực dựa trên cung cầu thị trường.
-- Collocations: dynamic pricing model | airfare dynamic pricing
- occupancy rate /ˈɑː.kjə.pən.si reɪt/ (noun): tỷ lệ lấp đầy phòng. E.g., Our weekend occupancy rate reached ninety-eight percent.
-- Detail: Tỷ lệ phần trăm số phòng có khách lưu trú hoặc văn phòng đang cho thuê trên tổng số hiện có.
-- Collocations: high occupancy rate | hotel occupancy rate
- revenue per available room (RevPAR) /ˈrev.ə.nuː pɚ əˈveɪ.lə.bəl ruːm/ (noun): doanh thu trên mỗi phòng hiện có. E.g., Please review the term "revenue per available room (RevPAR)" before the next business update.
-- Detail: Chỉ số chuẩn ngành khách sạn đo bằng doanh thu phòng chia cho tổng số phòng sẵn có trong kỳ.
-- Collocations: lift RevPAR | track monthly RevPAR
- executive /ɪɡˈzek.jə.tɪv/ (adj / noun): cấp quản lý, điều hành. E.g., The executive board will join the call at 2 PM.
-- Detail: Cấp lãnh đạo điều hành cấp cao hoặc phòng nghỉ, hạng dịch vụ dành riêng cho giới doanh nhân.
-- Collocations: senior executive | executive lounge

# GRAMMAR
- Danh động từ V-ing sau giới từ (By implementing)
-- Explanation: Sau giới từ trong cụm "By implementing", động từ chuyển sang dạng V-ing để đóng vai trò như một danh từ chỉ hành động.
-- Example: By implementing automated dynamic pricing algorithms, our average daily room rate increased by fourteen percent.
-- SentenceId: s_listen_toeic_q3_074_3
- Động từ nguyên mẫu chỉ mục đích (to review)
-- Explanation: Cụm "to review..." trả lời câu hỏi "để làm gì", giải thích mục tiêu trực tiếp của hành động được nêu ở mệnh đề chính.
-- Example: Ready to review our third-quarter hotel revenue report before the executive committee call?
-- SentenceId: s_listen_toeic_q3_074_1

# TRANSCRIPT
[00:00.00] [[Revenue Lead]] Ready to review our third-quarter hotel revenue report before the executive committee call?
:: Việt: Anh sẵn sàng xem báo cáo doanh thu khách sạn Quý 3 trước cuộc họp ban điều hành chưa?
:: IPA: /ˈredi tuː ˌriːˈvjuː ˈaʊə θɜːd ˈkwɔːtə həʊˈtel ˈrevəˌnuː riˈpɔːt bɪˈfɔː ðə ɪɡˈzekjətɪv kəˈmɪti kɔːl?/

[00:06.00] [[GM]] Let's dive in, did our automated dynamic pricing engine lift room yields as modeled?
:: Việt: Vào việc luôn, hệ thống định giá động tự động có kéo doanh thu phòng tăng đúng như mô hình dự báo không?
:: IPA: /lets daɪv ɪn, dɪd ˈaʊə ˈɔːtəˌmeɪtɪd daɪˈnæmɪk ˈpraɪsɪŋ ˈendʒən lɪft ruːm jiːldz æz ˈmɒdəld?/

[00:12.00] [[Revenue Lead]] By implementing automated dynamic pricing algorithms, our average daily room rate increased by fourteen percent.
:: Việt: Nhờ triển khai các thuật toán định giá linh hoạt tự động, giá phòng trung bình hàng ngày của chúng ta đã tăng 14%.
:: IPA: /baɪ ˈɪmpləˌmentɪŋ ˈɔːtəˌmeɪtɪd daɪˈnæmɪk ˈpraɪsɪŋ ˈælɡərˌɪðəmz, ˈaʊə ˈævərɪdʒ ˈdeɪli ruːm reɪt ˌɪnˈkriːst baɪ ˈfɔːˈtiːn pəˈsent./

[00:18.80] [[GM]] Fourteen percent higher average daily rates! Did higher rates scare off summer leisure demand?
:: Việt: Giá phòng bình quân ngày tăng hẳn 14% cơ à! Giá cao hơn có làm giảm tỷ lệ khách du lịch mùa hè không?
:: IPA: /ˈfɔːˈtiːn pəˈsent ˈhaɪə ˈævərɪdʒ ˈdeɪli reɪts! dɪd ˈhaɪə reɪts skeə ɔːf ˈsʌmə ˈliːʒə dɪˈmænd?/

[00:25.20] [[Revenue Lead]] Furthermore, overall hotel occupancy maintained an impressive ninety-one percent throughout the summer season.
:: Việt: Hơn nữa, tỷ lệ lấp đầy phòng tổng thể của khách sạn đã duy trì ở mức ấn tượng 91% trong suốt mùa hè.
:: IPA: /ˈfɜːðəˌmɔː, ˈəʊvərˌɔːl həʊˈtel ˈɒkjəpənsi meɪnˈteɪnd æn ˌɪmˈpresɪv ˈnaɪnti wʌn pəˈsent θruˈaʊt ðə ˈsʌmə ˈsiːzən./

[00:31.20] [[GM]] Ninety-one percent occupancy proves travelers still booked! How are we positioning rates for autumn?
:: Việt: Công suất lấp đầy giữ tới 91% chứng tỏ khách vẫn đặt đều! Sang mùa thu mình điều chỉnh chiến lược giá ra sao?
:: IPA: /ˈnaɪnti wʌn pəˈsent ˈɒkjəpənsi pruːvz ˈtrævələz stɪl bʊkt! haʊ ɑː wiː pəˈzɪʃənɪŋ reɪts fɔː ˈɔːtəm?/

[00:37.60] [[Revenue Lead]] We will adjust our autumn pricing strategy next week to capture corporate travel bookings for upcoming conferences.
:: Việt: Chúng ta sẽ điều chỉnh chiến lược giá mùa thu vào tuần tới để thu hút các đơn đặt phòng du lịch công tác cho các hội nghị sắp tới.
:: IPA: /wiː wɪl əˈdʒʌst ˈaʊə ˈɔːtəm ˈpraɪsɪŋ ˈstrætədʒi nekst wiːk tuː ˈkæptʃə ˈkɔːpərət ˈtrævəl ˈbʊkɪŋz fɔː ˈʌpˌkʌmɪŋ ˈkɒnfərənsəz./

[00:45.20] [[GM]] Targeting corporate conference travelers next week makes total sense, let's publish the autumn tier table.
:: Việt: Tập trung nhóm khách hội nghị doanh nghiệp tuần tới rất hợp lý—mình chốt bảng giá mùa thu ngay nhé.
:: IPA: /ˈtɒɡətɪŋ ˈkɔːpərət ˈkɒnfɚəns ˈtrævələz nekst wiːk meɪks ˈtəʊtəl sens, lets ˈpʌblɪʃ ðə ˈɔːtəm tiːr ˈteɪbəl./

# QUIZ
Q1: By what percentage did the average daily room rate increase in Q3?
* [x] 14%
* [ ] 10%
* [ ] 12%
* [ ] 18%
-- Explanation: The revenue manager states that the average daily room rate "increased by fourteen percent."

Q2: What was the hotel's overall occupancy rate during the summer season?
* [ ] 80%
* [x] 91%
* [ ] 85%
* [ ] 95%
-- Explanation: The transcript explicitly mentions: "overall hotel occupancy maintained an impressive ninety-one percent."

Q3: Why will management adjust its autumn pricing strategy next week?
* [ ] To offset higher coastal utility rates during autumn
* [ ] To attract budget weekend tourists on weekdays
* [x] To capture corporate travel bookings for upcoming conferences
* [ ] To compensate for rooms closed during elevator renovations
-- Explanation: The presenter explains: "We will adjust our autumn pricing strategy next week to capture corporate travel bookings for upcoming conferences."`;

export const LESSON_Q3_075_MD = `---
id: listen_toeic_q3_075
title: "E-Commerce Payment Gateway Integration & Fraud Detection"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:55"
category: "TOEIC Part 3"
accent: "en-US"
tags: ["E-Commerce", "Fintech", "Security"]
---

# VOCABULARY
- payment gateway /ˈpeɪ.mənt ˈɡeɪt.weɪ/ (noun): cổng thanh toán trực tuyến. E.g., Integrating a new payment gateway allows customers to pay via digital wallets.
-- Detail: Cổng trung gian bảo mật kết nối trang web thương mại điện tử với ngân hàng để xử lý thanh toán thẻ.
-- Collocations: integrate a payment gateway | secure payment gateway
- fraud detection /frɑːd dɪˈtek.ʃən/ (noun): việc phát hiện gian lận. E.g., AI-powered fraud detection flags suspicious credit card transactions.
-- Detail: Công nghệ theo dõi mẫu giao dịch bất thường để ngăn chặn kịp thời hành vi đánh cắp thẻ và gian lận.
-- Collocations: real-time fraud detection | automated fraud detection
- chargeback /ˈtʃɑːrdʒ.bæk/ (noun): sự hoàn tiền do tranh chấp. E.g., Reducing merchant chargeback rates improves payment processor standing.
-- Detail: Yêu cầu hoàn trả tiền giao dịch qua thẻ khi người mua khiếu nại gian lận hoặc chưa nhận hàng.
-- Collocations: prevent chargebacks | chargeback claim
- update /ˈʌp.deɪt/ (noun): bản cập nhật mới. E.g., Software engineers rolled out a critical security update.
-- Detail: Thông tin tình hình mới nhất hoặc bản cập nhật tính năng, bản vá an toàn cho hệ thống.
-- Collocations: status update | install an update

# GRAMMAR
- Thì Hiện tại hoàn thành (have successfully integrated)
-- Explanation: Cụm "have successfully integrated" kết nối hành động đã hoàn tất hoặc mới diễn ra với tác động và kết quả hiện hữu ngay tại thời điểm nói.
-- Example: We have successfully integrated a new AI-driven fraud detection tool into our main checkout payment gateway.
-- SentenceId: s_listen_toeic_q3_075_3
- Mệnh đề tường thuật kết quả với "indicates that"
-- Explanation: Cấu trúc "indicates that + mệnh đề" dùng để dẫn lại bằng chứng, số liệu đo lường hoặc kết quả kiểm thử một cách khách quan.
-- Example: Initial benchmark testing indicates that chargeback dispute rates will drop by over forty percent this month.
-- SentenceId: s_listen_toeic_q3_075_7

# TRANSCRIPT
[00:00.00] [[Lead Dev]] Security team, here is an important update, our payment gateway upgrade is live across all e-commerce regions.
:: Việt: Đội bảo mật ơi, cập nhật quan trọng đây, bản nâng cấp cổng thanh toán đã chạy ổn định trên toàn hệ thống.
:: IPA: /sɪˈkjʊrəti tiːm, hiːr ɪz æn ˌɪmˈpɔːrtənt əpˈdeɪt, ˈaʊər ˈpeɪmənt ˈɡeɪˌtweɪ əpˈɡreɪd ɪz laɪv əˈkrɔːs ɔːl iː ˈkɑːmərs ˈriːdʒənz./

[00:07.20] [[Security]] Smooth deploy! Which new protective layer is sitting in front of card authorizations now?
:: Việt: Triển khai mượt thật! Lớp phòng vệ mới nào đang đứng chắn trước bước xác thực thẻ lúc này?
:: IPA: /smuːð dɪˈplɔɪ! wɪtʃ nuː prəˈtektɪv ˈleɪər ɪz ˈsɪtɪŋ ɪn frʌnt ʌv kɑːrd ˌɔːθərəˈzeɪʃənz naʊ?/

[00:13.60] [[Lead Dev]] We have successfully integrated a new AI-driven fraud detection tool into our main checkout payment gateway.
:: Việt: Chúng ta đã tích hợp thành công một công cụ phát hiện gian lận dựa trên AI mới vào cổng thanh toán khi đặt hàng chính.
:: IPA: /wiː hæv səkˈsesfəli ˈɪntəˌɡreɪtəd ə nuː ˌeɪ ˈaɪ ˈdrɪvən frɔːd dɪˈtekʃən tuːl ˈɪntu ˈaʊər meɪn ˈtʃeˌkaʊt ˈpeɪmənt ˈɡeɪˌtweɪ./

[00:20.80] [[Security]] AI-driven screening right at checkout! What signals does the engine inspect on suspicious orders?
:: Việt: Sàng lọc bằng AI ngay tại khâu thanh toán luôn! Hệ thống phân tích tín hiệu nào trên các giao dịch khả nghi?
:: IPA: /ˌeɪ ˈaɪ ˈdrɪvən skriːnɪŋ raɪt æt ˈtʃeˌkaʊt! wʌt ˈsɪɡnəlz dʌz ðə ˈendʒən ɪnˈspekt ɑːn səˈspɪʃəs ˈɔːrdərz?/

[00:27.20] [[Lead Dev]] This system analyzes buyer location and card authorization patterns in real time to block fraudulent transactions.
:: Việt: Hệ thống này phân tích vị trí người mua và các mẫu xác thực thẻ theo thời gian thực để ngăn chặn các giao dịch gian lận.
:: IPA: /ðɪs ˈsɪstəm ˈænəˌlaɪzɪz ˈbaɪər loʊˈkeɪʃən ənd kɑːrd ˌɔːθərəˈzeɪʃən ˈpætərnz ɪn riːl taɪm tuː blɑːk ˈfrɔːdʒələnt trænˈzækʃənz./

[00:34.40] [[Security]] Real-time geo and card checks catch stolen details instantly. Do early numbers look strong?
:: Việt: Đối chiếu vị trí địa lý và thói quen thẻ theo thời gian thực chặn rất nhanh. Chỉ số ban đầu khả quan chứ?
:: IPA: /riːl taɪm ˈdʒiːoʊ ənd kɑːrd tʃeks kætʃ ˈstoʊlən dɪˈteɪlz ˈɪnstəntli. duː ˈɜːrli ˈnʌmbəz lʊk strɔːŋ?/

[00:40.80] [[Lead Dev]] Initial benchmark testing indicates that chargeback dispute rates will drop by over forty percent this month.
:: Việt: Kiểm thử đánh giá ban đầu chỉ ra rằng tỷ lệ tranh chấp hoàn tiền sẽ giảm hơn 40% trong tháng này.
:: IPA: /ˌɪˈnɪʃəl ˈbentʃˌmɑːrk ˈtestɪŋ ˈɪndɪˌkeɪts ðæt ˈtʃɑːrdʒˌbæk dɪˈspjuːt reɪts wɪl drɑːp baɪ ˈoʊvər ˈfɔːrti pərˈsent ðɪs mʌnθ./

[00:48.00] [[Security]] Over forty percent drop in chargeback disputes pays for the integration right away!
:: Việt: Giảm hơn 40% tranh chấp hoàn tiền là thấy hiệu quả ngay lập tức rồi!
:: IPA: /ˈoʊvər ˈfɔːrti pərˈsent drɑːp ɪn ˈtʃɑːrdʒˌbæk dɪˈspjuːts peɪz fɔːr ðə ˌɪntəˈɡreɪʃən raɪt əˈweɪ!/

# QUIZ
Q1: What new tool was integrated into the checkout payment gateway?
* [ ] A cryptocurrency payment plugin
* [ ] A biometric facial recognition scanner
* [ ] An automated coupon distribution engine
* [x] An AI-driven fraud detection tool
-- Explanation: The manager specifies: "We have successfully integrated a new AI-driven fraud detection tool."

Q2: By how much are chargeback dispute rates expected to drop?
* [x] Over 40%
* [ ] Over 20%
* [ ] Over 30%
* [ ] Over 50%
-- Explanation: The transcript explicitly states: "chargeback dispute rates will drop by over forty percent this month."

Q3: How does the new fraud detection tool identify suspicious checkout orders?
* [ ] By calling cardholders automatically on high-value purchases
* [x] By analyzing buyer location and card authorization patterns in real time
* [ ] By holding overseas orders for manual accounting review
* [ ] By requiring two-factor passport checks on every order
-- Explanation: The update states: "This system analyzes buyer location and card authorization patterns in real time to block fraudulent transactions."`;

export const LESSON_Q3_076_MD = `---
id: listen_toeic_q3_076
title: "Corporate Rebranding Launch & Media Kit Distribution"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:56"
category: "TOEIC Part 3"
accent: "en-US"
tags: ["Branding", "PR", "Marketing"]
---

# VOCABULARY
- rebranding /ˌriːˈbræn.dɪŋ/ (noun): sự tái định vị thương hiệu. E.g., The corporate rebranding includes a new logo and modern website redesign.
-- Detail: Chiến dịch thay đổi tên gọi, logo, bao bì và thông điệp định vị mới nhằm tiếp cận phân khúc mới.
-- Collocations: global rebranding | launch a rebranding
- media kit /ˈmiː.di.ə kɪt/ (noun): bộ tài liệu truyền thông. E.g., The media kit contains high-resolution brand logos and executive bios.
-- Detail: Bộ tài liệu giới thiệu thông số độc giả, bảng giá quảng cáo và bộ nhận diện dành cho báo chí và đối tác.
-- Collocations: download our media kit | press media kit
- brand identity /brænd aɪˈden.t̬ə.t̬i/ (noun): nhận diện thương hiệu. E.g., Establishing a strong brand identity helps stand out in competitive markets.
-- Detail: Tập hợp yếu tố nhận diện trực quan và thông điệp cốt lõi tạo nên dấu ấn riêng cho thương hiệu.
-- Collocations: refresh brand identity | consistent brand identity
- official /əˈfɪʃ.əl/ (adj): chính thức. E.g., Wait for official confirmation before booking flights.
-- Detail: Thông báo, văn bản hoặc kênh phát ngôn được cơ quan có thẩm quyền phê duyệt chính thức.
-- Collocations: official statement | official launch

# GRAMMAR
- Bị động với động từ khuyết thiếu (will be distributed)
-- Explanation: Cấu trúc "will be distributed" nhấn mạnh đối tượng hoặc kết quả chịu tác động hơn là người thực hiện, rất chuẩn mực trong thông báo vận hành.
-- Example: An official press release and digital media kit will be distributed to major industry news outlets at 10 AM.
-- SentenceId: s_listen_toeic_q3_076_7
- Động từ khuyết thiếu chỉ nghĩa vụ / lời khuyên (must)
-- Explanation: Cụm "must replace" dùng "must" để nêu khuyến nghị hợp lý, nhắc nhở quy định bắt buộc hoặc bày tỏ nhu cầu cần thiết.
-- Example: All regional marketing teams must replace legacy templates and digital assets with the new versions immediately.
-- SentenceId: s_listen_toeic_q3_076_5

# TRANSCRIPT
[00:00.00] [[Brand Director]] Today finally marks the public launch of our global corporate rebranding initiative!
:: Việt: Hôm nay cuối cùng cũng đánh dấu ngày ra mắt công khai chiến dịch tái định vị thương hiệu toàn cầu của công ty!
:: IPA: /təˈdeɪ ˈfaɪnəli mɑːrks ðə ˈpʌblɪk lɔːntʃ ʌv ˈaʊər ˈɡloʊbəl ˈkɔːrpərət ˌriːˈbrændɪŋ ˌɪˈnɪʃətɪv!/

[00:05.50] [[PR]] The site header looks super sharp! Are the design files and color palettes unlocked for partners yet?
:: Việt: Giao diện web mới nhìn sắc nét quá! Bộ nhận diện và bảng màu mới đã mở tải cho đối tác chưa?
:: IPA: /ðə saɪt ˈhedər lʊks ˈsuːpər ʃɑːrp! ɑːr ðə dɪˈzaɪn faɪlz ənd ˈkʌlər ˈpæləts ənˈlɑːkt fɔːr ˈpɑːrtnərz jet?/

[00:13.10] [[Brand Director]] Our updated logo, vibrant color palette, and modern brand guidelines are now live on our media portal.
:: Việt: Logo đã cập nhật, bảng màu rực rỡ và các hướng dẫn thương hiệu hiện đại của chúng ta hiện đã trực tuyến trên cổng thông tin truyền thông.
:: IPA: /ˈaʊər əpˈdeɪtɪd ˈloʊɡoʊ, ˈvaɪbrənt ˈkʌlər ˈpælət, ənd ˈmɑːdərn brænd ˈɡaɪdˌlaɪnz ɑːr naʊ laɪv ɑːn ˈaʊər ˈmiːdiə ˈpɔːrtəl./

[00:20.70] [[PR]] Great, I will tell regional marketing leads right away, do old banners need immediate removal?
:: Việt: Tuyệt, tôi nhắn các nhóm tiếp thị khu vực ngay, mấy mẫu banner cũ có cần gỡ bỏ tức thì không?
:: IPA: /ɡreɪt, aɪ wɪl tel ˈriːdʒənəl ˈmɑːrkətɪŋ liːdz raɪt əˈweɪ, duː oʊld ˈbænərz niːd ˌɪˈmiːˌdiːət rɪˈmuːvəl?/

[00:27.10] [[Brand Director]] All regional marketing teams must replace legacy templates and digital assets with the new versions immediately.
:: Việt: Tất cả các đội ngũ marketing khu vực phải thay thế các mẫu cũ và tài sản kỹ thuật số bằng các phiên bản mới ngay lập tức.
:: IPA: /ɔːl ˈriːdʒənəl ˈmɑːrkətɪŋ tiːmz mʌst ˌriːˈpleɪs ˈleɡəsi ˈtempləts ənd ˈdɪdʒətəl ˈæˌsets wɪð ðə nuː ˈvɜːrʒənz ˌɪˈmiːˌdiːətli./

[00:34.30] [[PR]] Replacing legacy templates across regions guarantees visual consistency. When does the external press announcement drop?
:: Việt: Thay đồng loạt mẫu cũ đảm bảo tính đồng bộ nhận diện. Khi nào thông cáo báo chí bên ngoài được phát đi?
:: IPA: /ˌriːˈpleɪsɪŋ ˈleɡəsi ˈtempləts əˈkrɔːs ˈriːdʒənz ˌɡerənˈtiːz ˈvɪʒəwəl kənˈsɪstənsi. wen dʌz ðə ɪkˈstɜːrnəl pres əˈnaʊnsmənt drɑːp?/

[00:41.10] [[Brand Director]] An official press release and digital media kit will be distributed to major industry news outlets at 10 AM.
:: Việt: Thông cáo báo chí chính thức và bộ tài liệu truyền thông kỹ thuật số sẽ được gửi tới các cơ quan tin tức ngành lớn vào lúc 10 giờ sáng.
:: IPA: /æn əˈfɪʃəl pres riˈliːs ənd ˈdɪdʒətəl ˈmiːdiə kɪt wɪl biː dɪˈstrɪbjətəd tuː ˈmeɪdʒər ˈɪndəstri nuːz ˈaʊtˌlets æt ten ˌeɪ ˈem./

[00:49.60] [[PR]] Everything is queued on the PR wire for ten sharp, exciting morning for the brand!
:: Việt: Mọi thứ đã lên lịch phát hành báo chí đúng 10 giờ sáng, một buổi sáng đầy dấu ấn cho thương hiệu!
:: IPA: /ˈevriˌθɪŋ ɪz kjuːd ɑːn ðə ˌpiː ˈɑːr ˈwaɪər fɔːr ten ʃɑːrp, ɪkˈsaɪtɪŋ ˈmɔːrnɪŋ fɔːr ðə brænd!/

# QUIZ
Q1: What major initiative is officially launching today?
* [ ] A seasonal product clearance sale
* [ ] An annual employee recruitment drive
* [x] A global corporate rebranding initiative
* [ ] A new customer loyalty app
-- Explanation: The director announces "the official launch of our global corporate rebranding initiative."

Q2: When will the press release and media kit be distributed to news outlets?
* [ ] At 8 AM
* [ ] At 1 PM
* [ ] At 5 PM
* [x] At 10 AM
-- Explanation: The transcript explicitly states: "media kit will be distributed to major industry news outlets at 10 AM."

Q3: What must regional marketing teams replace immediately?
* [x] Legacy templates and digital assets with the new brand versions
* [ ] All active social advertisements until press reviews publish
* [ ] Regional slogans with translated taglines from headquarters
* [ ] Printed retail catalogs across downtown flagship stores
-- Explanation: Brand Director states: "All regional marketing teams must replace legacy templates and digital assets with the new versions immediately."`;

export const LESSON_Q3_077_MD = `---
id: listen_toeic_q3_077
title: "Commercial Office Building Expansion & Parking Facilities"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:27"
category: "TOEIC Part 4"
accent: "en-US"
tags: ["Real Estate", "Commercial", "Facility"]
---

# VOCABULARY
- expansion /ɪkˈspæn.ʃən/ (noun): sự mở rộng. E.g., The commercial office building expansion will double available desk capacity.
-- Detail: Kế hoạch mở rộng quy mô sản xuất, mở thêm chi nhánh cửa hàng hoặc vươn ra thị trường mới.
-- Collocations: market expansion | warehouse expansion
- underground parking /ˌʌn.dɚˈɡraʊnd ˈpɑːr.kɪŋ/ (noun): bãi đỗ xe ngầm. E.g., The multi-level underground parking facility accommodates five hundred vehicles.
-- Detail: Tầng hầm đỗ xe ô tô và xe máy an toàn nằm bên dưới tòa nhà văn phòng hay khu chung cư.
-- Collocations: access underground parking | underground parking space
- update /ˈʌp.deɪt/ (noun): bản cập nhật mới. E.g., Software engineers rolled out a critical security update.
-- Detail: Thông tin tình hình mới nhất hoặc bản cập nhật tính năng, bản vá an toàn cho hệ thống.
-- Collocations: status update | install an update
- commercial /kəˈmɜːr.ʃəl/ (adj): thuộc thương mại, kinh doanh. E.g., The bank approved a commercial loan for warehouse expansion.
-- Detail: Thuộc hoạt động giao thương kinh doanh, cho thuê mặt bằng hoặc quảng cáo truyền thông thương mại.
-- Collocations: commercial property | commercial flight

# GRAMMAR
- Thì Hiện tại tiếp diễn (is progressing)
-- Explanation: Cụm "is progressing" diễn tả hoạt động đang diễn ra ngay tại thời điểm nói hoặc kế hoạch sắp triển khai gần có lịch trình cụ thể.
-- Example: Construction on the new West Wing expansion is progressing smoothly and remains on schedule for completion in November.
-- SentenceId: s_listen_toeic_q3_077_2
- Động từ nguyên mẫu chỉ mục đích (To support)
-- Explanation: Cụm "To support..." trả lời câu hỏi "để làm gì", giải thích mục tiêu trực tiếp của hành động được nêu ở mệnh đề chính.
-- Example: To support increased tenant capacity, a two-story underground parking garage will open next month.
-- SentenceId: s_listen_toeic_q3_077_3

# TRANSCRIPT
[00:00.00] Property management has an infrastructure update for every office tenant regarding commercial complex growth.
:: Việt: Ban Quản lý Tòa nhà xin thông báo tin mới về kế hoạch nâng cấp và mở rộng hạ tầng khu tổ hợp thương mại.
:: IPA: /ˈprɑːpərti ˈmænədʒmənt hæz æn ˌɪnfrəˈstrʌktʃər əpˈdeɪt fɔːr ˈevəri ˈɔːfɪs ˈtenənt rɪˈɡɑːrdɪŋ kəˈmɜːrʃəl kəmˈpleks ɡroʊθ./

[00:06.20] Construction on the new West Wing expansion is progressing smoothly and remains on schedule for completion in November.
:: Việt: Việc xây dựng khu mở rộng Cánh Tây mới đang diễn ra thuận lợi và vẫn đúng tiến độ để hoàn thành vào tháng 11.
:: IPA: /kənˈstrʌkʃən ɑːn ðə nuː west wɪŋ ɪkˈspænʃən ɪz prəˈɡresɪŋ ˈsmuːðli ənd rɪˈmeɪnz ɑːn ˈskedʒʊl fɔːr kəmˈpliːʃən ɪn noʊˈvembər./

[00:14.00] To support increased tenant capacity, a two-story underground parking garage will open next month.
:: Việt: Để hỗ trợ sức chứa tăng thêm của người thuê, một bãi đỗ xe ngầm hai tầng sẽ mở cửa vào tháng tới.
:: IPA: /tuː səˈpɔːrt ˌɪnˈkriːst ˈtenənt kəˈpæsəti, ə tuː ˈstɔːri ˈʌndərɡraʊnd ˈpɑːrkɪŋ ɡərˈɑːʒ wɪl ˈoʊpən nekst mʌnθ./

[00:20.20] Registered business occupants can request monthly parking passes at the building management office starting Monday.
:: Việt: Các doanh nghiệp đã đăng ký thuê có thể yêu cầu thẻ đỗ xe theo tháng tại văn phòng quản lý tòa nhà bắt đầu từ Thứ Hai.
:: IPA: /ˈredʒɪstərd ˈbɪznəs ˈɑːkjəpənts kæn rɪˈkwest ˈmʌnθli ˈpɑːrkɪŋ ˈpæsəz æt ðə ˈbɪldɪŋ ˈmænədʒmənt ˈɔːfɪs ˈstɑːrtɪŋ ˈmʌndi./

# QUIZ
Q1: When is the West Wing expansion scheduled for completion?
* [ ] Next week
* [x] In November
* [ ] In September
* [ ] Early next year
-- Explanation: The leasing director states that construction "remains on schedule for completion in November."

Q2: What new facility will open next month to support tenant capacity?
* [ ] A rooftop fitness center
* [ ] A outdoor cafeteria
* [x] A two-story underground parking garage
* [ ] An executive conference hall
-- Explanation: The transcript explicitly mentions: "a two-story underground parking garage will open next month."

Q3: What can registered occupants request?
* [ ] Free corporate gym memberships
* [ ] A 50% discount on office lease rates
* [ ] Exclusive use of executive boardrooms
* [x] Monthly parking passes at the building management office starting Monday
-- Explanation: The speaker notes: "Registered business occupants can request monthly parking passes at the building management office starting Monday.".`;

export const LESSON_Q3_078_MD = `---
id: listen_toeic_q3_078
title: "Port Container Unloading & Cargo Crane Operations"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:26"
category: "TOEIC Part 4"
accent: "en-US"
tags: ["Maritime", "Logistics", "Port"]
---

# VOCABULARY
- terminal /ˈtɝː.mə.nəl/ (noun): bến/ga cảng biển. E.g., The international container terminal handles thousands of TEUs daily.
-- Detail: Nhà ga đón trả khách sân bay hoặc khu bến cảng container thực hiện xếp dỡ tàu biển.
-- Collocations: international terminal | container terminal
- safety /ˈseɪf.ti/ (noun): sự an toàn. E.g., Routine inspections enforce strict workplace safety guidelines.
-- Detail: Hệ thống quy chuẩn và biện pháp bảo vệ an toàn tính mạng con người tại công trường, chuyến bay hay phần mềm.
-- Collocations: safety briefing | workplace safety
- announcement /əˈnaʊns.mənt/ (noun): thông báo. E.g., Everyone listened carefully to the safety announcement.
-- Detail: Lời thông báo hoặc bản tin chính thức truyền đạt thông tin cần lưu ý tới toàn bộ mọi người.
-- Collocations: make an announcement | public announcement
- shipping /ˈʃɪp.ɪŋ/ (noun): vận chuyển hàng hóa. E.g., Please double-check customs invoices before international shipping.
-- Detail: Hoạt động vận chuyển giao hàng đường bộ, đường biển hoặc cước phí giao hàng tính trên đơn.
-- Collocations: free shipping | shipping address

# GRAMMAR
- Thì Hiện tại hoàn thành (has significantly reduced)
-- Explanation: Cụm "has significantly reduced" kết nối hành động đã hoàn tất hoặc mới diễn ra với tác động và kết quả hiện hữu ngay tại thời điểm nói.
-- Example: Heavy ocean fog has significantly reduced visibility across the main shipping channel and container berths.
-- SentenceId: s_listen_toeic_q3_078_2
- Câu bị động (are instructed)
-- Explanation: Dạng bị động "are instructed" đưa sự việc hoặc đối tượng được xử lý làm trọng tâm câu nhằm tạo giọng điệu khách quan, chuyên nghiệp.
-- Example: Truck drivers waiting for container loading are instructed to remain parked in Holding Area B.
-- SentenceId: s_listen_toeic_q3_078_4

# TRANSCRIPT
[00:00.00] Terminal workers across Berths 1 through 4 must note this crane safety announcement from Port Operations.
:: Việt: Công nhân bến cảng từ Cầu cảng 1 đến 4 vui lòng lưu ý thông báo an toàn cần cẩu từ Trung tâm Điều hành Cảng.
:: IPA: /ˈtɜːrmənəl ˈwɜːrkərz əˈkrɔːs bɜːrθs wʌn θruː fɔːr mʌst nəʊt ðɪs kreɪn ˈseɪfti əˈnaʊnsmənt frʌm pɔːrt ˌɑːpərˈeɪʃənz./

[00:07.00] Heavy ocean fog has significantly reduced visibility across the main shipping channel and container berths.
:: Việt: Sương mù biển dày đặc đã làm giảm đáng kể tầm nhìn trên toàn bộ luồng hàng hải chính và các bến container.
:: IPA: /ˈhevi ˈoʊʃən fɑːɡ hæz sɪɡˈnɪfɪkəntli rəˈduːst ˌvɪzəˈbɪlɪti əˈkrɔːs ðə meɪn ˈʃɪpɪŋ ˈtʃænəl ənd kənˈteɪnər bɜːrθs./

[00:13.60] Consequently, all automated gantry crane operations are temporarily suspended until environmental conditions improve.
:: Việt: Do đó, tất cả các hoạt động cẩu giàn tự động sẽ tạm thời bị đình chỉ cho đến khi điều kiện môi trường cải thiện.
:: IPA: /ˈkɑːnsəkwəntli, ɔːl ˈɔːtəˌmeɪtɪd ˈɡæntri kreɪn ˌɑːpərˈeɪʃənz ɑːr ˌtempərˈerəli səˈspendɪd ənˈtɪl ɪnˌvaɪrənˈmentəl kənˈdɪʃənz ˌɪmˈpruːv./

[00:19.40] Truck drivers waiting for container loading are instructed to remain parked in Holding Area B.
:: Việt: Các lái xe tải đang chờ bốc xếp container được chỉ dẫn tiếp tục đỗ tại Khu vực Chờ B.
:: IPA: /trʌk ˈdraɪvərz ˈweɪtɪŋ fɔːr kənˈteɪnər ˈloʊdɪŋ ɑːr ˌɪnˈstrʌktəd tuː rɪˈmeɪn pɑːrkt ɪn ˈhoʊldɪŋ ˈeriə biː./

# QUIZ
Q1: What condition caused the suspension of port crane operations?
* [x] Heavy ocean fog reducing visibility
* [ ] Strong coastal winds
* [ ] A sudden mechanical failure
* [ ] Unpaid port customs fees
-- Explanation: The supervisor explains that "Heavy ocean fog has significantly reduced visibility... Consequently, all automated gantry crane operations are temporarily suspended."

Q2: Where should truck drivers wait during the delay?
* [ ] At the main gate entrance
* [x] In Holding Area B
* [ ] Inside the administrative office
* [ ] On the nearby highway shoulder
-- Explanation: The transcript explicitly states: "Truck drivers... are instructed to remain parked in Holding Area B."

Q3: How long or under what condition are operations suspended?
* [ ] Until the end of the current fiscal year
* [ ] Until a new executive director is appointed
* [x] Until environmental conditions improve
* [ ] Permanently until further notice
-- Explanation: The speaker confirms: "Consequently, all automated gantry crane operations are temporarily suspended until environmental conditions improve.".`;

export const LESSON_Q3_079_MD = `---
id: listen_toeic_q3_079
title: "IT Project Migration & System Downtime Notification"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:29"
category: "TOEIC Part 4"
accent: "en-US"
tags: ["IT", "Project Management", "Software"]
---

# VOCABULARY
- downtime /ˈdaʊn.taɪm/ (noun): thời gian hệ thống ngừng hoạt động. E.g., Scheduled server maintenance downtime will last two hours.
-- Detail: Khoảng thời gian máy chủ, website hoặc dây chuyền sản xuất tạm ngưng phục vụ để bảo trì hoặc do lỗi.
-- Collocations: minimize downtime | scheduled downtime
- migration /maɪˈɡreɪ.ʃən/ (noun): sự chuyển đổi hệ thống. E.g., The cloud database migration was completed with zero data loss.
-- Detail: Quá trình di chuyển hệ thống, cơ sở dữ liệu hoặc tài khoản người dùng sang hạ tầng máy chủ mới.
-- Collocations: cloud migration | database migration
- infrastructure /ˈɪn.frəˌstrʌk.tʃər/ (noun): hạ tầng (mạng/máy chủ). E.g., Moving to a cloud infrastructure reduces server maintenance costs.
-- Detail: Hệ thống nền tảng vật lý hoặc điện toán đám mây nâng đỡ hoạt động giao thông, năng lượng hay phần mềm.
-- Collocations: cloud infrastructure | upgrade infrastructure
- department /dɪˈpɑːrt.mənt/ (noun): phòng ban, bộ phận. E.g., Every department submitted its annual equipment budget.
-- Detail: Phòng ban chuyên môn phụ trách từng mảng như tài chính, nhân sự, bán hàng trong doanh nghiệp.
-- Collocations: sales department | head of department

# GRAMMAR
- Danh động từ V-ing sau giới từ (before leaving)
-- Explanation: Sau giới từ trong cụm "before leaving", động từ chuyển sang dạng V-ing để đóng vai trò như một danh từ chỉ hành động.
-- Example: All staff are strongly advised to log out of their workstations and save all active files before leaving on Friday.
-- SentenceId: s_listen_toeic_q3_079_4
- Cụm giới từ / Phân từ rút gọn dẫn ngữ cảnh
-- Explanation: Cụm "During this four-hour downtime window," cung cấp bối cảnh thời gian hoặc xác định nhanh nhóm chủ thể thực hiện hành động giúp câu súc tích.
-- Example: During this four-hour downtime window, internal email and customer database applications will be completely inaccessible.
-- SentenceId: s_listen_toeic_q3_079_3

# TRANSCRIPT
[00:00.00] Please note an important weekend system downtime alert from the IT Infrastructure Department.
:: Việt: Xin lưu ý thông báo bảo trì gián đoạn hệ thống cuối tuần từ Bộ phận Hạ tầng CNTT.
:: IPA: /pliːz nəʊt æn ˌɪmˈpɔːrtənt ˈwiːˌkend ˈsɪstəm ˈdaʊntaɪm əˈlɜːrt frʌm ðə ɪt ˌɪnfrəˈstrʌktʃər dɪˈpɑːrtmənt./

[00:05.80] Our scheduled cloud database migration is set to take place this Saturday from 10 PM until 2 AM.
:: Việt: Việc di dời cơ sở dữ liệu đám mây theo kế hoạch của chúng ta dự kiến diễn ra vào Thứ Bảy tuần này từ 10 giờ đêm đến 2 giờ sáng.
:: IPA: /ˈaʊər ˈskedʒʊld klaʊd ˈdeɪtəˌbeɪs maɪˈɡreɪʃən ɪz set tuː teɪk pleɪs ðɪs ˈsætərdi frʌm ten ˌpiː ˈem ənˈtɪl tuː ˌeɪ ˈem./

[00:13.60] During this four-hour downtime window, internal email and customer database applications will be completely inaccessible.
:: Việt: Trong khung thời gian ngừng hoạt động kéo dài 4 tiếng này, email nội bộ và các ứng dụng cơ sở dữ liệu khách hàng sẽ hoàn toàn không thể truy cập.
:: IPA: /ˈdʊrɪŋ ðɪs fɔːr ˈaʊər ˈdaʊnˌtaɪm ˈwɪndoʊ, ˌɪnˈtɜːrnəl iˈmeɪl ənd ˈkʌstəmər ˈdeɪtəˌbeɪs ˌæpləˈkeɪʃənz wɪl biː kəmˈpliːtli ˌɪnəkˈsesəbəl./

[00:20.20] All staff are strongly advised to log out of their workstations and save all active files before leaving on Friday.
:: Việt: Tất cả nhân viên được khuyến nghị nên đăng xuất khỏi máy làm việc và lưu tất cả các tệp đang mở trước khi ra về vào Thứ Sáu.
:: IPA: /ɔːl stæf ɑːr ˈstrɔːŋli ædˈvaɪzd tuː lɔːɡ aʊt ʌv ðer ˈwɜːrkˌsteɪʃənz ənd seɪv ɔːl ˈæktɪv faɪlz bɪˈfɔːr ˈliːvɪŋ ɑːn ˈfraɪdi./

# QUIZ
Q1: When will the cloud database migration take place?
* [ ] Friday evening at 5 PM
* [ ] Sunday morning at 8 AM
* [ ] Next Monday during office hours
* [x] This Saturday from 10 PM until 2 AM
-- Explanation: The IT manager announces: "migration is set to take place this Saturday from 10 PM until 2 AM."

Q2: How long will the system downtime window last?
* [x] Four hours
* [ ] Two hours
* [ ] Six hours
* [ ] Eight hours
-- Explanation: The transcript explicitly states: "During this four-hour downtime window, internal email... will be completely inaccessible."

Q3: What are all staff strongly advised to do before leaving on Friday?
* [ ] Reset their email passwords on the backup server
* [x] Log out of their workstations and save all active files
* [ ] Download offline customer records onto USB drives
* [ ] Forward urgent client tickets to Sunday shift leads
-- Explanation: The IT alert warns: "All staff are strongly advised to log out of their workstations and save all active files before leaving on Friday."`;

export const LESSON_Q3_080_MD = `---
id: listen_toeic_q3_080
title: "Corporate Credit Facility & Line of Credit Renewal"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "01:00"
category: "TOEIC Part 3"
accent: "en-US"
tags: ["Banking", "Finance", "Credit"]
---

# VOCABULARY
- line of credit /laɪn əv ˈkred.ɪt/ (noun): hạn mức tín dụng. E.g., The bank approved an extension on the company's revolving line of credit.
-- Detail: Hạn mức tín dụng linh hoạt ngân hàng cấp sẵn để doanh nghiệp rút vốn ngắn hạn bất cứ khi nào cần.
-- Collocations: revolving line of credit | draw on a line of credit
- interest rate /ˈɪn.trɪst reɪt/ (noun): lãi suất. E.g., Negotiating a lower interest rate reduces corporate borrowing costs.
-- Detail: Tỷ lệ phần trăm tính trên số tiền gốc phải trả khi vay vốn hoặc được hưởng khi gửi tiết kiệm.
-- Collocations: fixed interest rate | raise interest rates
- commercial /kəˈmɜːr.ʃəl/ (adj): thuộc thương mại, kinh doanh. E.g., The bank approved a commercial loan for warehouse expansion.
-- Detail: Thuộc hoạt động giao thương kinh doanh, cho thuê mặt bằng hoặc quảng cáo truyền thông thương mại.
-- Collocations: commercial property | commercial flight
- banking /ˈbæŋ.kɪŋ/ (noun): ngành ngân hàng, nghiệp vụ ngân hàng. E.g., Online banking makes international wire transfers much faster.
-- Detail: Các dịch vụ tài chính liên quan đến gửi tiết kiệm, thanh toán, chuyển khoản và cho vay tại ngân hàng.
-- Collocations: mobile banking | commercial banking

# GRAMMAR
- Danh động từ V-ing sau giới từ (for calling)
-- Explanation: Sau giới từ trong cụm "for calling", động từ chuyển sang dạng V-ing để đóng vai trò như một danh từ chỉ hành động.
-- Example: Hi Evelyn, thank you for calling, did the banking committee reach a decision on our credit facility?
-- SentenceId: s_listen_toeic_q3_080_2
- Cụm Danh động từ làm chủ ngữ (Cutting...)
-- Explanation: Động từ mở đầu câu "Cutting..." được chia ở dạng V-ing để biến cả hành động thành một chủ ngữ số ít đi cùng động từ chính.
-- Example: Cutting twenty-five basis points helps our working capital nicely. How do we finalize signatures?
-- SentenceId: s_listen_toeic_q3_080_6

# TRANSCRIPT
[00:00.00] [[Evelyn]] Hello Mr. Sterling, this is Evelyn from Commercial Banking Relationship Services checking in on your renewal.
:: Việt: Chào ông Sterling, tôi là Evelyn từ Dịch vụ Khách hàng Doanh nghiệp gọi cập nhật hồ sơ gia hạn hạn mức của ông.
:: IPA: /həˈloʊ ˈmɪstər. ˈstɜːrlɪŋ, ðɪs ɪz ˈevələn frʌm kəˈmɜːrʃəl ˈbæŋkɪŋ riˈleɪʃənˌʃɪp ˈsɜːrvəsəz ˈtʃekɪŋ ɪn ɑːn jɔːr rɪˈnuːəl./

[00:07.20] [[Mr. Sterling]] Hi Evelyn, thank you for calling, did the banking committee reach a decision on our credit facility?
:: Việt: Chào Evelyn, cảm ơn cô đã gọi, hội đồng tín dụng ngân hàng đã duyệt hạn mức tín dụng của chúng tôi chưa?
:: IPA: /haɪ ˈevələn, θæŋk juː fɔːr ˈkɔːlɪŋ, dɪd ðə ˈbæŋkɪŋ kəˈmɪti riːtʃ ə dɪˈsɪʒən ɑːn ˈaʊər ˈkredət fəˈsɪlɪti?/

[00:14.40] [[Evelyn]] I am pleased to inform you that our credit committee has approved the annual renewal of your ten-million-dollar line of credit.
:: Việt: Tôi rất vui được thông báo với ông rằng ủy ban tín dụng của chúng tôi đã phê duyệt việc gia hạn hàng năm cho hạn mức tín dụng 10 triệu đô la của ông.
:: IPA: /aɪ æm pliːzd tuː ˌɪnˈfɔːrm juː ðæt ˈaʊər ˈkredət kəˈmɪti hæz əˈpruːvd ði ˈænjuəl rɪˈnuːəl ʌv jɔːr ten ˈmɪljən ˈdɑːlər laɪn ʌv ˈkredət./

[00:23.70] [[Mr. Sterling]] Ten million dollars renewed! Were we able to negotiate tighter borrowing rates this term?
:: Việt: Gia hạn đủ mười triệu đô luôn à! Kỳ này bên mình có giữ được lãi suất ưu đãi tốt hơn không?
:: IPA: /ten ˈmɪljən ˈdɑːlərz rɪˈnuːd! wɜːr wiː ˈeɪbəl tuː nɪˈɡoʊʃiˌeɪt ˈtaɪtər ˈbɔːroʊɪŋ reɪts ðɪs tɜːrm?/

[00:30.10] [[Evelyn]] Based on your company's strong credit score, we lowered your floating interest rate by twenty-five basis points.
:: Việt: Dựa trên điểm tín dụng tốt của công ty ông, chúng tôi đã giảm lãi suất thả nổi của ông xuống 25 điểm cơ bản.
:: IPA: /beɪst ɑːn jɔːr ˈkʌmpəniz strɔːŋ ˈkredət skɔːr, wiː ˈloʊərd jɔːr ˈfloʊtɪŋ ˈɪntrəst reɪt baɪ ˈtwentiˌfaɪv ˈbeɪsəs pɔɪnts./

[00:37.70] [[Mr. Sterling]] Cutting twenty-five basis points helps our working capital nicely. How do we finalize signatures?
:: Việt: Giảm thêm 0,25% điểm phần trăm giúp vốn lưu động nhẹ gánh hẳn. Thủ tục ký hoàn tất ra sao?
:: IPA: /ˈkʌtɪŋ ˈtwenti faɪv ˈbeɪsəs pɔɪnts helps ˈaʊər ˈwɜːrkɪŋ ˈkæpətəl ˈnaɪsli. haʊ duː wiː ˈfaɪnəˌlaɪz ˈsɪɡnətʃərz?/

[00:44.10] [[Evelyn]] Please sign the attached credit renewal agreement and return it to our central office before the end of the month.
:: Việt: Vui lòng ký hợp đồng gia hạn tín dụng đính kèm và gửi lại cho văn phòng trung tâm của chúng tôi trước cuối tháng.
:: IPA: /pliːz saɪn ði əˈtætʃt ˈkredət rɪˈnuːəl əˈɡriːmənt ənd rɪˈtɜːrn ɪt tuː ˈaʊər ˈsentrəl ˈɔːfɪs bɪˈfɔːr ði end ʌv ðə mʌnθ./

[00:53.00] [[Mr. Sterling]] I will sign and courier the agreement back to your downtown office early next week.
:: Việt: Đầu tuần tới tôi sẽ ký và chuyển phát hợp đồng về trụ sở trung tâm bên cô ngay.
:: IPA: /aɪ wɪl saɪn ənd ˈkɜːriər ðə əˈɡriːmənt bæk tuː jɔːr ˈdaʊnˈtaʊn ˈɔːfɪs ˈɜːrli nekst wiːk./

# QUIZ
Q1: What news did Evelyn share regarding Mr. Sterling's corporate account?
* [ ] The line of credit was canceled
* [ ] The bank requested immediate loan repayment
* [x] The annual renewal of a $10 million line of credit was approved
* [ ] Account maintenance fees were increased
-- Explanation: Evelyn informs Mr. Sterling that the credit committee "approved the annual renewal of your ten-million-dollar line of credit."

Q2: By how much was the company's floating interest rate reduced?
* [ ] 10 basis points
* [ ] 50 basis points
* [ ] 100 basis points
* [x] 25 basis points
-- Explanation: The transcript explicitly states: "we lowered your floating interest rate by twenty-five basis points."

Q3: What must Mr. Sterling do before the end of the month to complete the renewal?
* [x] Sign the renewal agreement and return it to the central office
* [ ] Visit the commercial branch to deposit additional cash collateral
* [ ] Submit third-quarter audited tax statements to the credit team
* [ ] Confirm wire instructions for the first monthly loan payout
-- Explanation: Evelyn requests: "Please sign the attached credit renewal agreement and return it to our central office before the end of the month."`;

export const LESSON_Q3_081_MD = `---
id: listen_toeic_q3_081
title: "MICE International Convention & Catering Setup"
audio_url: "tts://en-AU"
level: "Intermediate"
duration: "00:56"
category: "TOEIC Part 3"
accent: "en-AU"
tags: ["Hospitality", "Event", "MICE"]
---

# VOCABULARY
- delegate /ˈdel.ə.ɡət/ (noun): đại biểu tham dự hội nghị. E.g., Registered delegates receive conference badges and program materials.
-- Detail: Đại diện cử đi tham dự hội nghị; dưới dạng động từ nghĩa là phân công bớt đầu việc cho cấp dưới.
-- Collocations: delegate tasks | conference delegate
- operational /ˌɑː.pəˈreɪ.ʃən.əl/ (adj): thuộc vận hành, đang hoạt động. E.g., All safety procedures remain strictly operational during maintenance.
-- Detail: Thuộc về quy trình vận hành thực tế hằng ngày hoặc thiết bị đã sẵn sàng đi vào hoạt động.
-- Collocations: fully operational | operational cost
- international /ˌɪn.t̬ɚˈnæʃ.ən.əl/ (adj): quốc tế. E.g., We handle international customs clearance for export shipments.
-- Detail: Liên quan đến hợp tác, đi lại hoặc tiêu chuẩn áp dụng chung giữa nhiều quốc gia trên thế giới.
-- Collocations: international terminal | international standard
- opening /ˈoʊ.pən.ɪŋ/ (noun): lễ khai trương / vị trí trống. E.g., We celebrated the grand opening of our fourth branch.
-- Detail: Sự kiện khai trương chi nhánh mới, khe trống trên lịch hẹn hoặc vị trí tuyển dụng đang cần người.
-- Collocations: grand opening | job opening

# GRAMMAR
- Bị động với động từ khuyết thiếu (will be served)
-- Explanation: Cấu trúc "will be served" nhấn mạnh đối tượng hoặc kết quả chịu tác động hơn là người thực hiện, rất chuẩn mực trong thông báo vận hành.
-- Example: Following the keynote address, a catered buffet lunch will be served in the adjoining Exhibition Hall from noon.
-- SentenceId: s_listen_toeic_q3_081_5
- Cụm Danh động từ làm chủ ngữ (Banqueting...)
-- Explanation: Động từ mở đầu câu "Banqueting..." được chia ở dạng V-ing để biến cả hành động thành một chủ ngữ số ít đi cùng động từ chính.
-- Example: Banqueting staff must ensure all coffee refresh stations are fully restocked during the 10:30 AM mid-morning break.
-- SentenceId: s_listen_toeic_q3_081_7

# TRANSCRIPT
[00:00.00] [[Event Lead]] Doors open in two hours, let's finalize our operational checklist for the International Tech Summit opening today.
:: Việt: Hai tiếng nữa mở cửa đón khách rồi, mình chốt danh mục vận hành cho Hội nghị Công nghệ Quốc tế hôm nay nhé.
:: IPA: /dɔːz ˈəʊpən ɪn tuː ˈaʊəz, lets ˈfaɪnəˌlaɪz ˈaʊə ˌɒpərˈeɪʃənəl ˈtʃekˌlɪst fɔː ðə ˌɪntəˈnæʃənəl tek ˈsʌmət ˈəʊpənɪŋ təˈdeɪ./

[00:07.20] [[Chef]] Morning! How many attendees registered for the ballroom keynote session?
:: Việt: Chào buổi sáng! Phiên khai mạc tại phòng đại tiệc ghi nhận tổng cộng bao nhiêu đại biểu đăng ký?
:: IPA: /ˈmɔːnɪŋ! haʊ ˈmeni əˈtenˈdiːz ˈredʒɪstəd fɔː ðə ˈbɔːlˌruːm ˈkiːnəʊt ˈseʃən?/

[00:11.90] [[Event Lead]] We are expecting over eight hundred delegates in the Grand Ballroom for the morning opening ceremony at 9 AM.
:: Việt: Chúng ta đang đón tiếp hơn 800 đại biểu tại Phòng đại tiệc cho lễ khai mạc buổi sáng vào lúc 9 giờ sáng.
:: IPA: /wiː ɑː ɪkˈspektɪŋ ˈəʊvə eɪt ˈhʌndrəd ˈdeləˌɡeɪts ɪn ðə ɡrænd ˈbɔːlˌruːm fɔː ðə ˈmɔːnɪŋ ˈəʊpənɪŋ ˈserəˌməʊni æt naɪn ˌeɪ ˈem./

[00:20.40] [[Chef]] Eight hundred delegates is a full house! Where are we setting up buffet lunch lines afterward?
:: Việt: Hơn tám trăm đại biểu chật kín phòng luôn! Vậy trưa nay tiệc buffet bố trí phục vụ ở sảnh nào?
:: IPA: /eɪt ˈhʌndrəd ˈdeləˌɡeɪts ɪz ə fʊl haʊs! weə ɑː wiː ˈsetɪŋ ʌp ˈbʌfət lʌntʃ laɪnz ˈæftəwəd?/

[00:27.60] [[Event Lead]] Following the keynote address, a catered buffet lunch will be served in the adjoining Exhibition Hall from noon.
:: Việt: Sau bài phát biểu chính, tiệc buffet phục vụ tận nơi sẽ được cung cấp tại Nhà Triển lãm kế bên bắt đầu từ giữa trưa.
:: IPA: /ˈfɒləʊɪŋ ðə ˈkiːˌnəʊt ˈæˌdres, ə ˈkeɪtəd ˈbʌfət lʌntʃ wɪl biː sɜːvd ɪn ði əˈdʒɔɪnɪŋ ˌeksəˈbɪʃən hɔːl frʌm nuːn./

[00:35.70] [[Chef]] The adjoining Exhibition Hall flows cleanly from the stage doors. What about mid-morning coffee?
:: Việt: Khu Triển lãm liền kề rất tiện luồng di chuyển từ cửa hội trường. Còn phần trà cà phê giữa giờ thì sao?
:: IPA: /ðə əˈdʒɔɪnɪŋ ˌeksəˈbɪʃən hɔːl fləʊz ˈkliːnli frʌm ðə steɪdʒ dɔːz. wʌt əˈbaʊt mɪd ˈmɔːnɪŋ ˈkɒfi?/

[00:42.10] [[Event Lead]] Banqueting staff must ensure all coffee refresh stations are fully restocked during the 10:30 AM mid-morning break.
:: Việt: Nhân viên tiệc phải đảm bảo tất cả các trạm cà phê phục vụ lại được nạp đầy hoàn toàn trong giờ nghỉ giải lao giữa buổi sáng lúc 10:30.
:: IPA: /ˈbæŋkwətɪŋ stæf mʌst enˈʃʊə ɔːl ˈkɒfi rɪˈfreʃ ˈsteɪʃənz ɑː ˈfʊli riˈstɒkt ˈdʊrɪŋ ðə ten ˈθɜːˌdiː ˌeɪ ˈem mɪd ˈmɔːnɪŋ breɪk./

[00:49.70] [[Chef]] Got it, my banqueting crew will keep fresh coffee urns full ahead of ten-thirty.
:: Việt: Rõ rồi—đội tiệc của tôi sẽ chuẩn bị đầy đủ bình cà phê nóng trước đúng mười giờ rưỡi.
:: IPA: /ɡɒt ɪt, maɪ ˈbæŋkwətɪŋ kruː wɪl kiːp freʃ ˈkɒfi ɜːnz fʊl əˈhed ʌv ten ˈθɜːˌdiː./

# QUIZ
Q1: How many delegates are expected for the opening ceremony in the Grand Ballroom?
* [ ] 500
* [x] Over 800
* [ ] 1,000
* [ ] 1,500
-- Explanation: The manager specifies: "We are expecting over eight hundred delegates in the Grand Ballroom."

Q2: What must banqueting staff ensure during the 10:30 AM mid-morning break?
* [ ] Clear all dining tables
* [ ] Set up microphone stands
* [x] Fully restock all coffee refresh stations
* [ ] Distribute gift bags to delegates
-- Explanation: The transcript explicitly states: "Banqueting staff must ensure all coffee refresh stations are fully restocked."

Q3: Where and when will the catered buffet lunch be served?
* [ ] Inside the Grand Ballroom right after noon
* [ ] In the outdoor courtyard terrace starting at 11:30 AM
* [ ] On the second-floor mezzanine during the morning break
* [x] In the adjoining Exhibition Hall from noon
-- Explanation: The brief states: "Following the keynote address, a catered buffet lunch will be served in the adjoining Exhibition Hall from noon."`;

export const LESSON_Q3_082_MD = `---
id: listen_toeic_q3_082
title: "Aircraft Maintenance Inspection & Flight Safety Standards"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:28"
category: "TOEIC Part 4"
accent: "en-US"
tags: ["Aviation", "Maintenance", "Safety"]
---

# VOCABULARY
- hydraulic /haɪˈdrɑː.lɪk/ (adj): thuộc thủy lực. E.g., Mechanics inspected the aircraft's hydraulic fluid levels.
-- Detail: Hệ thống cơ khí truyền lực và nâng hạ vật nặng thông qua áp suất chất lỏng trong ống dẫn.
-- Collocations: hydraulic pressure | hydraulic lift
- clearance /ˈklɪr.əns/ (noun): sự cấp phép cất cánh. E.g., The plane received maintenance clearance for departure.
-- Detail: Giấy phép thông qua từ cơ quan hải quan đối với hàng xuất nhập khẩu hoặc lệnh cất cánh hàng không.
-- Collocations: customs clearance | await takeoff clearance
- sensor /ˈsen.sɚ/ (noun): cảm biến. E.g., Wireless sensors record temperature fluctuations during transit.
-- Detail: Thiết bị cảm biến điện tử đo liên tục nhiệt độ, độ ẩm, chuyển động hoặc áp suất rồi gửi số liệu về hệ thống.
-- Collocations: temperature sensor | faulty sensor
- replacement /rɪˈpleɪs.mənt/ (noun): sản phẩm thay thế. E.g., Unrepairable devices qualify for an immediate store replacement.
-- Detail: Sản phẩm mới gửi đổi thay thế cho món hàng bị lỗi hoặc nhân sự kế nhiệm vị trí trống.
-- Collocations: free replacement | issue a replacement

# GRAMMAR
- Bị động với động từ khuyết thiếu (will be granted)
-- Explanation: Cấu trúc "will be granted" nhấn mạnh đối tượng hoặc kết quả chịu tác động hơn là người thực hiện, rất chuẩn mực trong thông báo vận hành.
-- Example: Final flight clearance will be granted once technicians complete pressure testing by 3 PM.
-- SentenceId: s_listen_toeic_q3_082_4
- Liên từ tương phản / nhượng bộ (However)
-- Explanation: Từ nối "However" liên kết hai ý có tính đối chiếu hoặc phương án thay thế, giúp câu giao tiếp mạch lạc và sắc nét hơn.
-- Example: However, we detected a minor hydraulic fluid leak near engine number two that requires immediate seal replacement.
-- SentenceId: s_listen_toeic_q3_082_3

# TRANSCRIPT
[00:00.00] Hangar mechanics assigned to Boeing Flight 602 should review these routine inspection steps before clearance.
:: Việt: Các kỹ sư bảo dưỡng máy bay phụ trách chuyến Boeing 602 vui lòng xem kỹ quy trình kiểm tra định kỳ trước khi cấp phép bay.
:: IPA: /ˈhæŋər məˈkænɪks əˈsaɪnd tuː ˈboʊɪŋ flaɪt sɪks oʊ tuː ʃʊd ˌriːˈvjuː ðiːz ruˈtiːn ˌɪnˈspekʃən steps bɪˈfɔːr ˈklɪrəns./

[00:06.60] Our avionics team completed the radar sensor check, and all flight control systems are functioning normally.
:: Việt: Đội ngũ điện tử hàng không của chúng ta đã hoàn thành việc kiểm tra cảm biến ra-đa và tất cả các hệ thống điều khiển bay đều hoạt động bình thường.
:: IPA: /ˈaʊər ˌeɪviˈɑːnɪks tiːm kəmˈpliːtəd ðə ˈreɪˌdɑːr ˈsensər tʃek, ənd ɔːl flaɪt kənˈtroʊl ˈsɪstəmz ɑːr ˈfʌŋkʃənɪŋ ˈnɔːrməli./

[00:13.60] However, we detected a minor hydraulic fluid leak near engine number two that requires immediate seal replacement.
:: Việt: Tuy nhiên, chúng tôi đã phát hiện một điểm rò rỉ dầu thủy lực nhỏ gần động cơ số 2 cần phải thay vòng đệm ngay lập tức.
:: IPA: /ˌhaʊˈevər, wiː dɪˈtektəd ə ˈmaɪnər haɪˈdrɔːlɪk ˈfluːəd liːk nɪr ˈendʒən ˈnʌmbər tuː ðæt riˈkwaɪərz ˌɪˈmiːˌdiːət siːl rɪˈpleɪsmənt./

[00:21.00] Final flight clearance will be granted once technicians complete pressure testing by 3 PM.
:: Việt: Cấp phép bay cuối cùng sẽ được trao sau khi các kỹ thuật viên hoàn tất việc kiểm tra áp suất trước 3 giờ chiều.
:: IPA: /ˈfaɪnəl flaɪt ˈklɪrəns wɪl biː ˈɡræntəd wʌns tekˈnɪʃənz kəmˈpliːt ˈpreʃər ˈtestɪŋ baɪ θriː ˌpiː ˈem./

# QUIZ
Q1: What system was completed and verified as functioning normally?
* [x] Radar sensors and flight control systems
* [ ] Passenger cabin air conditioning
* [ ] Fuel line delivery pumps
* [ ] Emergency escape slides
-- Explanation: The supervisor states that "our avionics team completed the radar sensor check, and all flight control systems are functioning normally."

Q2: When will final flight clearance be granted?
* [ ] At 12 PM
* [x] Once technicians complete pressure testing by 3 PM
* [ ] At 1 PM
* [ ] Tomorrow morning before departure
-- Explanation: The transcript explicitly mentions: "Final flight clearance will be granted once technicians complete pressure testing by 3 PM."

Q3: What maintenance repair is needed near engine number two?
* [ ] Replacing worn landing-gear brake pads
* [ ] Updating flight deck radar calibration software
* [x] Immediate seal replacement for a minor hydraulic leak
* [ ] Inspecting cabin pressure valves on both main doors
-- Explanation: The briefing notes: "we detected a minor hydraulic fluid leak near engine number two that requires immediate seal replacement."`;

export const LESSON_Q3_083_MD = `---
id: listen_toeic_q3_083
title: "Media Production Schedule & Location Shooting Permits"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:31"
category: "TOEIC Part 4"
accent: "en-US"
tags: ["Media", "Production", "Entertainment"]
---

# VOCABULARY
- permit /ˈpɝː.mɪt/ (noun): giấy phép quay phim. E.g., The crew secured municipal permits for shooting in the historic district.
-- Detail: Giấy phép chính thức do cơ quan chức năng cấp cho phép quay phim, đỗ xe hay thi công công trình.
-- Collocations: filming permit | apply for a permit
- schedule /ˈskedʒ.uːl/ (noun / verb): lịch trình. E.g., Weather disruptions forced us to adjust our filming schedule.
-- Detail: Thời gian biểu phân chia giờ giấc làm việc, tàu chạy hoặc lịch họp cụ thể trong tuần.
-- Collocations: stay on schedule | tight schedule
- crew /kruː/ (noun): đoàn làm phim. E.g., The camera crew prepared equipment for the morning scene.
-- Detail: Nhóm nhân viên phối hợp vận hành chuyến bay, tàu thủy hoặc ê-kíp quay phim tại hiện trường.
-- Collocations: film crew | cabin crew
- production /prəˈdʌk.ʃən/ (noun): sự sản xuất, dây chuyền sản xuất. E.g., Automated sensors doubled factory production efficiency.
-- Detail: Hoạt động sản xuất hàng loạt trong nhà máy hoặc môi trường hệ thống phần mềm chạy phục vụ người dùng thật.
-- Collocations: production environment | mass production

# GRAMMAR
- Thì Hiện tại hoàn thành (have officially granted)
-- Explanation: Cụm "have officially granted" kết nối hành động đã hoàn tất hoặc mới diễn ra với tác động và kết quả hiện hữu ngay tại thời điểm nói.
-- Example: City officials have officially granted our municipal filming permits for Thursday and Friday morning.
-- SentenceId: s_listen_toeic_q3_083_2
- Cụm giới từ / Phân từ rút gọn dẫn ngữ cảnh
-- Explanation: Cụm "crews shooting" cung cấp bối cảnh thời gian hoặc xác định nhanh nhóm chủ thể thực hiện hành động giúp câu súc tích.
-- Example: Production crews shooting scene twelve at City Hall Park have an updated call sheet and permit schedule.
-- SentenceId: s_listen_toeic_q3_083_1

# TRANSCRIPT
[00:00.00] Production crews shooting scene twelve at City Hall Park have an updated call sheet and permit schedule.
:: Việt: Đội ngũ sản xuất quay cảnh 12 tại Công viên Tòa thị chính xin lưu ý lịch quay cập nhật và giấy phép địa điểm.
:: IPA: /prəˈdʌkʃən kruːz ˈʃuːtɪŋ siːn twelv æt ˈsɪti hɔːl pɑːrk hæv æn əpˈdeɪtɪd kɔːl ʃiːt ənd ˈpɝːmɪt ˈskedʒʊl./

[00:07.40] City officials have officially granted our municipal filming permits for Thursday and Friday morning.
:: Việt: Các quan chức thành phố đã chính thức cấp giấy phép quay phim của thành phố cho sáng Thứ Năm và Thứ Sáu.
:: IPA: /ˈsɪti əˈfɪʃəlz hæv əˈfɪʃəli ˈɡræntəd ˈaʊər mjuˈnɪsəpəl ˈfɪlmɪŋ ˈpɜːrmɪts fɔːr ˈθɜːrzˌdeɪ ənd ˈfraɪdi ˈmɔːrnɪŋ./

[00:13.60] To take advantage of natural morning lighting, all camera setups and sound equipment must be ready by 6 AM.
:: Việt: Để tận dụng ánh sáng tự nhiên buổi sáng, tất cả việc lắp đặt máy ảnh và thiết bị âm thanh phải sẵn sàng trước 6 giờ sáng.
:: IPA: /tuː teɪk ædˈvæntɪdʒ ʌv ˈnætʃərəl ˈmɔːrnɪŋ ˈlaɪtɪŋ, ɔːl ˈkæmərə ˈseˌtʌps ənd saʊnd ɪˈkwɪpmənt mʌst biː ˈredi baɪ sɪks ˌeɪ ˈem./

[00:21.80] Catering trucks will provide hot breakfast for the cast and crew near the north park entrance starting at 5:15 AM.
:: Việt: Xe phục vụ ăn uống sẽ cung cấp bữa sáng nóng cho diễn viên và đoàn phim gần lối vào phía bắc công viên bắt đầu từ 5:15 sáng.
:: IPA: /ˈkeɪtərɪŋ trʌks wɪl prəˈvaɪd hɑːt ˈbrekfəst fɔːr ðə kæst ənd kruː nɪr ðə nɔːrθ pɑːrk ˈentrəns ˈstɑːrtɪŋ æt faɪv fɪfˈtiːn ˌeɪ ˈem./

# QUIZ
Q1: On which days were municipal filming permits granted for City Hall Park?
* [ ] Tuesday and Wednesday
* [ ] Saturday and Sunday
* [ ] Next Monday only
* [x] Thursday and Friday morning
-- Explanation: The production manager specifies that permits were granted "for Thursday and Friday morning."

Q2: By what time must camera setups and sound equipment be ready?
* [x] 6:00 AM
* [ ] 5:15 AM
* [ ] 7:30 AM
* [ ] 8:00 AM
-- Explanation: The transcript explicitly states: "all camera setups and sound equipment must be ready by 6 AM."

Q3: What meal arrangement has been arranged for the cast and crew?
* [ ] Boxed lunches delivered inside City Hall at noon
* [x] Hot breakfast from catering trucks near the north park entrance at 5:15 AM
* [ ] Evening snacks available beside the equipment trucks at 6 PM
* [ ] Coffee carts stationed at every park entrance all afternoon
-- Explanation: The speaker notes: "Catering trucks will provide hot breakfast for the cast and crew near the north park entrance starting at 5:15 AM."`;

export const LESSON_Q3_084_MD = `---
id: listen_toeic_q3_084
title: "Commercial Credit Risk & Borrower Appraisal"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:52"
category: "TOEIC Part 3"
accent: "en-US"
tags: ["Banking", "Finance", "Risk Management"]
---

# VOCABULARY
- appraisal /əˈpreɪ.zəl/ (noun): sự thẩm định giá trị. E.g., Independent real estate appraisal verified the collateral's market value.
-- Detail: Hoạt động đánh giá chính thức về giá trị bất động sản hoặc hiệu suất làm việc định kỳ của nhân sự.
-- Collocations: property appraisal | annual appraisal
- liquidity /lɪˈkwɪd.ə.t̬i/ (noun): tính thanh khoản. E.g., The company maintained high liquidity to cover short-term debt obligations.
-- Detail: Khả năng chuyển đổi nhanh tài sản thành tiền mặt hoặc mức dự trữ tiền mặt đủ đáp ứng chi tiêu ngắn hạn.
-- Collocations: cash liquidity | improve liquidity
- underwriting /ˈʌn.dɚˌraɪ.tɪŋ/ (noun): thẩm định bảo hiểm / bảo lãnh phát hành. E.g., Automated underwriting tools speed up insurance claim reviews.
-- Detail: Nghiệp vụ thẩm định hồ sơ rủi ro của khách hàng để định mức phí bảo hiểm hoặc bảo lãnh phát hành vốn.
-- Collocations: underwriting review | loan underwriting
- logistics /ləˈdʒɪs.tɪks/ (noun): hậu cần, kho vận. E.g., Real-time tracking streamlines our global logistics operations.
-- Detail: Chuỗi hoạt động lập kế hoạch, lưu kho, đóng gói và điều phối vận chuyển hàng hóa tới đúng đích.
-- Collocations: global logistics | logistics provider

# GRAMMAR
- Liên từ tương phản / nhượng bộ (However)
-- Explanation: Từ nối "However" liên kết hai ý có tính đối chiếu hoặc phương án thay thế, giúp câu giao tiếp mạch lạc và sắc nét hơn.
-- Example: However, due to recent market fluctuations, we recommend capping the total revolving credit limit at five million dollars.
-- SentenceId: s_listen_toeic_q3_084_5
- Mệnh đề tường thuật kết quả với "confirmed that"
-- Explanation: Cấu trúc "confirmed that + mệnh đề" dùng để dẫn lại bằng chứng, số liệu đo lường hoặc kết quả kiểm thử một cách khách quan.
-- Example: Our financial audit confirmed that the borrower possesses strong liquidity and healthy debt coverage ratios.
-- SentenceId: s_listen_toeic_q3_084_3

# TRANSCRIPT
[00:00.00] [[Underwriter]] Let's wrap up our underwriting committee review on the Apex Logistics loan application.
:: Việt: Mình chốt lại phần đánh giá của hội đồng thẩm định đối với hồ sơ vay vốn của Apex Logistics nhé.
:: IPA: /lets ræp ʌp ˈaʊər ˈʌndərˈraɪtɪŋ kəˈmɪti ˌriːˈvjuː ɑːn ðə ˈeɪˌpeks ləˈdʒɪstɪks loʊn ˌæpləˈkeɪʃən./

[00:06.00] [[Analyst]] Sure, how strong did their liquidity and historical balance sheets look during diligence?
:: Việt: Vâng, sau kiểm toán thì thanh khoản và bảng cân đối lịch sử của họ có vững không?
:: IPA: /ʃʊr, haʊ strɔːŋ dɪd ðer lɪˈkwɪdəti ənd hɪˈstɔːrɪkəl ˈbæləns ʃiːts lʊk ˈdʊrɪŋ ˈdɪlədʒəns?/

[00:11.50] [[Underwriter]] Our financial audit confirmed that the borrower possesses strong liquidity and healthy debt coverage ratios.
:: Việt: Kiểm toán tài chính của chúng tôi xác nhận rằng bên vay sở hữu tính thanh khoản mạnh và tỷ lệ đảm bảo nợ lành mạnh.
:: IPA: /ˈaʊər fəˈnænʃəl ˈɔːdɪt kənˈfɜːrmd ðæt ðə ˈbɑːroʊər pəˈzesəz strɔːŋ lɪˈkwɪdəti ənd ˈhelθi det ˈkʌvərədʒ ˈreɪʃiˌoʊz./

[00:18.30] [[Analyst]] Healthy coverage ratios are reassuring. Still, did risk officers propose capping total borrowing?
:: Việt: Chỉ số khả năng trả nợ ổn định là yên tâm rồi. Tuy vậy bộ phận rủi ro có đề xuất giới hạn trần vay không?
:: IPA: /ˈhelθi ˈkʌvərədʒ ˈreɪʃiˌoʊz ɑːr ˌriːəˈʃʊrɪŋ. stɪl, dɪd rɪsk ˈɔːfəsəz prəˈpoʊz ˈkæpɪŋ ˈtoʊtəl ˈbɔːroʊɪŋ?/

[00:24.30] [[Underwriter]] However, due to recent market fluctuations, we recommend capping the total revolving credit limit at five million dollars.
:: Việt: Tuy nhiên, do những biến động thị trường gần đây, chúng tôi đề xuất khống chế hạn mức tín dụng quay vòng tổng thể ở mức 5 triệu đô la.
:: IPA: /ˌhaʊˈevər, duː tuː ˈriːsənt ˈmɑːrkət ˌflʌktʃuˈeɪʃənz, wiː ˌrekəˈmend ˈkæpɪŋ ðə ˈtoʊtəl riˈvɑːlvɪŋ ˈkredət ˈlɪmət æt faɪv ˈmɪljən ˈdɑːlərz./

[00:32.40] [[Analyst]] Five million limit protects exposure amid choppy rates. What final paperwork clears funding?
:: Việt: Giới hạn năm triệu đô giúp kiểm soát rủi ro giữa biến động thị trường. Còn giấy tờ cuối nào trước khi giải ngân?
:: IPA: /faɪv ˈmɪljən ˈlɪmət prəˈtekts ɪkˈspəʊʒə əˈmɪd ˈtʃɑːpi reɪts. wʌt ˈfaɪnəl ˈpeɪpərˌwɜːrk klɪrz ˈfʌndɪŋ?/

[00:38.40] [[Underwriter]] Final loan disbursement is conditional upon receiving an updated real estate appraisal for their main warehouse property.
:: Việt: Việc giải ngân khoản vay cuối cùng phụ thuộc vào việc nhận được bản thẩm định bất động sản cập nhật cho tài sản kho chính của họ.
:: IPA: /ˈfaɪnəl loʊn dɪsˈbɜːrsmənt ɪz kənˈdɪʃənəl əˈpɑːn rəˈsiːvɪŋ æn əpˈdeɪtɪd riːl ɪˈsteɪt əˈpreɪzəl fɔːr ðer meɪn ˈwerˌhaʊs ˈprɑːpərti./

[00:46.00] [[Analyst]] An updated warehouse property appraisal, I will contact their broker for it this afternoon.
:: Việt: Bản thẩm định giá mới nhất của kho hàng chính, chiều nay tôi sẽ liên hệ đơn vị môi giới của họ lấy ngay.
:: IPA: /æn əpˈdeɪtɪd ˈwerˌhaʊs ˈprɑːpərti əˈpreɪzəl, aɪ wɪl ˈkɑːnˌtækt ðer ˈbroʊkər fɔːr ɪt ðɪs ˌæftərˈnuːn./

# QUIZ
Q1: What cap is recommended for Apex Logistics' revolving credit limit?
* [ ] $2 million
* [ ] $10 million
* [x] $5 million
* [ ] $15 million
-- Explanation: The risk officer recommends "capping the total revolving credit limit at five million dollars."

Q2: What is final loan disbursement conditional upon?
* [ ] Hiring a new Chief Financial Officer
* [ ] Paying a 5% processing fee
* [ ] Extending the lease on their corporate office
* [x] Receiving an updated real estate appraisal for their warehouse
-- Explanation: The transcript explicitly states: "Final loan disbursement is conditional upon receiving an updated real estate appraisal."

Q3: What does the speaker recommend doing?
* [x] Capping the total revolving credit limit at five million dollars
* [ ] Doubling the total corporate loan balance
* [ ] Liquidating all remaining department assets
* [ ] Refusing to extend lines of credit
-- Explanation: The speaker recommends: "However, due to recent market fluctuations, we recommend capping the total revolving credit limit at five million dollars.".`;

export const LESSON_Q3_085_MD = `---
id: listen_toeic_q3_085
title: "Wind Turbine Offshore Farm Expansion & Grid Output"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:27"
category: "TOEIC Part 4"
accent: "en-US"
tags: ["Energy", "Renewable", "Engineering"]
---

# VOCABULARY
- turbine /ˈtɝː.baɪn/ (noun): tua-bin điện gió. E.g., Modern offshore wind turbines generate clean electricity efficiently.
-- Detail: Cụm cánh quạt lớn kết hợp máy phát biến đổi sức gió, hơi nước hay dòng nước thành điện năng.
-- Collocations: wind turbine | offshore turbine
- grid integration /ɡrɪd ˌɪn.t̬əˈɡreɪ.ʃən/ (noun): sự hòa mạng lưới điện. E.g., Successful grid integration guarantees stable power distribution to urban centers.
-- Detail: Quá trình đấu nối ổn định nguồn điện mặt trời hoặc điện gió mới vào mạng lưới điện hiện hữu.
-- Collocations: smooth grid integration | renewable grid integration
- stakeholders /ˈsteɪkˌhoʊl.dɚz/ (noun): các bên liên quan. E.g., Key stakeholders approved the sustainable energy roadmap.
-- Detail: Tất cả cá nhân và nhóm chịu ảnh hưởng hoặc có quyền lợi liên quan đến dự án như sếp, khách hàng, cộng đồng.
-- Collocations: key stakeholders | align stakeholders
- output /ˈaʊt.pʊt/ (noun): sản lượng, đầu ra. E.g., Plant output increased by fifteen percent after upgrading machinery.
-- Detail: Sản lượng hàng hóa sản xuất ra, công suất điện phát được hoặc kết quả dữ liệu đầu ra của hệ thống.
-- Collocations: solar output | increase daily output

# GRAMMAR
- Câu bị động (are connected)
-- Explanation: Dạng bị động "are connected" đưa sự việc hoặc đối tượng được xử lý làm trọng tâm câu nhằm tạo giọng điệu khách quan, chuyên nghiệp.
-- Example: Once high-voltage undersea cables are connected, these turbines will boost our total renewable grid output by thirty percent.
-- SentenceId: s_listen_toeic_q3_085_3
- Mệnh đề điều kiện / thời gian với "Once"
-- Explanation: Mệnh đề mở đầu bằng "Once" chia ở Hiện tại đơn để làm điều kiện cho kết quả hoặc hành động tương ứng ở mệnh đề chính.
-- Example: Once high-voltage undersea cables are connected, these turbines will boost our total renewable grid output by thirty percent.
-- SentenceId: s_listen_toeic_q3_085_3

# TRANSCRIPT
[00:00.00] Stakeholders can now review Phase Two milestones from our offshore wind farm installation project.
:: Việt: Các bên liên quan hiện có thể xem cột mốc kỹ thuật Giai đoạn 2 của dự án điện gió ngoài khơi.
:: IPA: /ˈsteɪkˌhoʊldərz kæn naʊ ˌriːˈvjuː feɪz tuː ˈmaɪlˌstoʊnz frʌm ˈaʊər ˈɔːfˈʃɔːr waɪnd fɑːrm ˌɪnstəˈleɪʃən ˈprɑːdʒekt./

[00:06.20] Mechanics successfully erected fifteen new heavy-duty wind turbines off the northern coastline this past month.
:: Việt: Các thợ cơ khí đã dựng thành công 15 tua-bin gió hạng nặng mới ngoài khơi bờ biển phía bắc trong tháng qua.
:: IPA: /məˈkænɪks səkˈsesfəli ɪˈrektəd fɪfˈtiːn nuː ˈhevi ˈduːti waɪnd ˈtɜːrbaɪnz ɔːf ðə ˈnɔːrðərn ˈkoʊstˌlaɪn ðɪs pæst mʌnθ./

[00:12.80] Once high-voltage undersea cables are connected, these turbines will boost our total renewable grid output by thirty percent.
:: Việt: Sau khi các đường cáp ngầm dưới biển cao thế được kết nối, các tua-bin này sẽ tăng tổng sản lượng điện tái tạo hòa lưới của chúng ta lên 30%.
:: IPA: /wʌns haɪ ˈvoʊltədʒ ˌʌndərˈsiː ˈkeɪbəlz ɑːr kəˈnektɪd, ðiːz ˈtɜːrbaɪnz wɪl buːst ˈaʊər ˈtoʊtəl riˈnuːəbəl ɡrɪd ˈaʊtˌpʊt baɪ ˈθɜːrˌdiː pərˈsent./

[00:20.60] Full commercial operation and energy distribution are scheduled to begin officially on October 1st.
:: Việt: Hoạt động thương mại toàn diện và phân phối năng lượng được lên lịch bắt đầu chính thức vào ngày 1 tháng 10.
:: IPA: /fʊl kəˈmɜːrʃəl ˌɑːpərˈeɪʃən ənd ˈenərdʒi ˌdɪstrəˈbjuːʃən ɑːr ˈskedʒʊld tuː bɪˈɡɪn əˈfɪʃəli ɑːn ɑːkˈtoʊbər fɜːrst./

# QUIZ
Q1: How many new wind turbines were erected off the northern coastline?
* [ ] 10
* [x] 15
* [ ] 20
* [ ] 25
-- Explanation: The project manager states: "Mechanics successfully erected fifteen new heavy-duty wind turbines."

Q2: By how much will the new turbines boost renewable grid output once connected?
* [ ] 15%
* [ ] 20%
* [x] 30%
* [ ] 50%
-- Explanation: The transcript explicitly states: "these turbines will boost our total renewable grid output by thirty percent."

Q3: When are full commercial operation and energy distribution slated to begin?
* [ ] At the end of this month once testing wraps up
* [ ] Early next spring following undersea cable inspection
* [ ] On November 1st after regional tariff approvals
* [x] Officially on October 1st
-- Explanation: The report concludes: "Full commercial operation and energy distribution are scheduled to begin officially on October 1st."`;

export const LESSON_Q3_086_MD = `---
id: listen_toeic_q3_086
title: "Pharma Cold Chain Logistics & Temperature Monitoring"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:28"
category: "TOEIC Part 4"
accent: "en-US"
tags: ["Pharma", "Logistics", "Cold Chain"]
---

# VOCABULARY
- cold chain /koʊld tʃeɪn/ (noun): chuỗi cung ứng lạnh. E.g., Vaccine delivery requires an unbroken cold chain.
-- Detail: Chuỗi bảo quản và vận chuyển khép kín dưới ngưỡng nhiệt độ lạnh ổn định dành cho vắc-xin và nông sản.
-- Collocations: protect the cold chain | cold chain logistics
- sensor /ˈsen.sɚ/ (noun): cảm biến. E.g., Wireless sensors record temperature fluctuations during transit.
-- Detail: Thiết bị cảm biến điện tử đo liên tục nhiệt độ, độ ẩm, chuyển động hoặc áp suất rồi gửi số liệu về hệ thống.
-- Collocations: temperature sensor | faulty sensor
- warehouse /ˈwer.haʊs/ (noun): nhà kho, kho hàng. E.g., Barcodes track every pallet entering the central warehouse.
-- Detail: Nhà kho diện tích rộng có giá kệ cao dùng lưu trữ hàng hóa, phân loại và xuất nhập đơn số lượng lớn.
-- Collocations: central warehouse | warehouse inventory
- logistics /ləˈdʒɪs.tɪks/ (noun): hậu cần, kho vận. E.g., Real-time tracking streamlines our global logistics operations.
-- Detail: Chuỗi hoạt động lập kế hoạch, lưu kho, đóng gói và điều phối vận chuyển hàng hóa tới đúng đích.
-- Collocations: global logistics | logistics provider

# GRAMMAR
- Bị động với động từ khuyết thiếu (must be stored)
-- Explanation: Cấu trúc "must be stored" nhấn mạnh đối tượng hoặc kết quả chịu tác động hơn là người thực hiện, rất chuẩn mực trong thông báo vận hành.
-- Example: All temperature-sensitive vaccine shipments must be stored strictly between two and eight degrees Celsius throughout transit.
-- SentenceId: s_listen_toeic_q3_086_2
- Động từ khuyết thiếu chỉ nghĩa vụ / lời khuyên (must)
-- Explanation: Cụm "must follow" dùng "must" để nêu khuyến nghị hợp lý, nhắc nhở quy định bắt buộc hoặc bày tỏ nhu cầu cần thiết.
-- Example: Warehouse logistics operators must follow these strict temperature protocols for today's pharmaceutical cold chain shipments.
-- SentenceId: s_listen_toeic_q3_086_1

# TRANSCRIPT
[00:00.00] Warehouse logistics operators must follow these strict temperature protocols for today's pharmaceutical cold chain shipments.
:: Việt: Nhân viên điều vận kho bãi cần tuân thủ nghiêm ngặt quy trình kiểm soát nhiệt độ cho các lô dược phẩm chuỗi lạnh hôm nay.
:: IPA: /ˈwerˌhaʊs ləˈdʒɪstɪks ˈɑːpərˌeɪtərz mʌst ˈfɑːloʊ ðiːz strɪkt ˈtemprətʃər ˈproʊtəˌkɔːlz fɔːr təˈdeɪz ˌfɑːrməˈsuːtɪkəl koʊld tʃeɪn ˈʃɪpmənts./

[00:06.60] All temperature-sensitive vaccine shipments must be stored strictly between two and eight degrees Celsius throughout transit.
:: Việt: Tất cả các chuyến hàng vắc-xin nhạy cảm với nhiệt độ phải được bảo quản nghiêm ngặt từ 2 đến 8 độ C trong suốt quá trình vận chuyển.
:: IPA: /ɔːl ˈtemprətʃər ˈsensətɪv ˌvækˈsiːn ˈʃɪpmənts mʌst biː stɔːrd ˈstrɪktli bɪˈtwiːn tuː ənd eɪt dɪˈɡriːz ˈselsiəs θruˈaʊt ˈtrænzɪt./

[00:13.60] Refrigerated transport trucks are now fitted with automated IoT sensors that log temperature data every five minutes.
:: Việt: Xe tải vận chuyển làm lạnh hiện đã được trang bị cảm biến IoT tự động ghi lại dữ liệu nhiệt độ mỗi 5 phút một lần.
:: IPA: /rɪˈfrɪdʒərˌeɪtɪd trænˈspɔːrt trʌks ɑːr naʊ ˈfɪtəd wɪð ˈɔːtəˌmeɪtɪd ˌaɪ oʊ ˈtiː ˈsensərz ðæt lɔːɡ ˈtemprətʃər ˈdeɪtə ˈevəri faɪv ˈmɪnəts./

[00:21.00] Any shipments showing a temperature deviation exceeding fifteen minutes will be flagged for immediate laboratory inspection.
:: Việt: Bất kỳ chuyến hàng nào có độ lệch nhiệt độ vượt quá 15 phút sẽ bị đánh dấu để kiểm tra phòng thí nghiệm ngay lập tức.
:: IPA: /ˈeni ˈʃɪpmənts ˈʃoʊɪŋ ə ˈtemprətʃər ˌdiːviˈeɪʃən ɪkˈsiːdɪŋ fɪfˈtiːn ˈmɪnəts wɪl biː flæɡd fɔːr ˌɪˈmiːˌdiːət ˈlæbrəˌtɔːri ˌɪnˈspekʃən./

# QUIZ
Q1: What is the required temperature range for the vaccine shipments during transit?
* [x] Two to eight degrees Celsius
* [ ] Zero to five degrees Celsius
* [ ] Five to ten degrees Celsius
* [ ] Below freezing
-- Explanation: The director specifies that shipments "must be stored strictly between two and eight degrees Celsius."

Q2: How often do the automated IoT sensors log temperature data?
* [ ] Every minute
* [x] Every 5 minutes
* [ ] Every 15 minutes
* [ ] Every hour
-- Explanation: The transcript explicitly states: "automated IoT sensors that log temperature data every five minutes."

Q3: What happens if a shipment experiences a temperature deviation exceeding fifteen minutes?
* [ ] Truck drivers must adjust refrigeration thermostats manually
* [ ] The cargo is rerouted to the nearest regional cold depot
* [x] It is flagged for immediate laboratory inspection
* [ ] Insurance claims are filed before unloading the trailer
-- Explanation: The notice warns: "Any shipments showing a temperature deviation exceeding fifteen minutes will be flagged for immediate laboratory inspection."`;

export const LESSON_Q3_087_MD = `---
id: listen_toeic_q3_087
title: "Intellectual Property Patent Filing & Trademark Protection"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:52"
category: "TOEIC Part 3"
accent: "en-US"
tags: ["Legal", "Intellectual Property", "Patent"]
---

# VOCABULARY
- patent /ˈpæt.ənt/ (noun): bằng sáng chế. E.g., Filing an international patent application protects corporate technological innovations.
-- Detail: Bằng độc quyền sáng chế bảo hộ quyền sở hữu trí tuệ cho phát minh kỹ thuật trong thời hạn luật định.
-- Collocations: file a patent | patent application
- trademark /ˈtreɪd.mɑːrk/ (noun): thương hiệu, nhãn hiệu đăng ký. E.g., Registering our brand trademark prevents counterfeit market imitation.
-- Detail: Nhãn hiệu tên gọi hoặc biểu tượng đã đăng ký bảo hộ pháp lý giúp phân biệt sản phẩm trên thị trường.
-- Collocations: registered trademark | protect a trademark
- executive /ɪɡˈzek.jə.tɪv/ (adj / noun): cấp quản lý, điều hành. E.g., The executive board will join the call at 2 PM.
-- Detail: Cấp lãnh đạo điều hành cấp cao hoặc phòng nghỉ, hạng dịch vụ dành riêng cho giới doanh nhân.
-- Collocations: senior executive | executive lounge
- update /ˈʌp.deɪt/ (noun): bản cập nhật mới. E.g., Software engineers rolled out a critical security update.
-- Detail: Thông tin tình hình mới nhất hoặc bản cập nhật tính năng, bản vá an toàn cho hệ thống.
-- Collocations: status update | install an update

# GRAMMAR
- Câu bị động (was officially approved)
-- Explanation: Dạng bị động "was officially approved" đưa sự việc hoặc đối tượng được xử lý làm trọng tâm câu nhằm tạo giọng điệu khách quan, chuyên nghiệp.
-- Example: Our patent application for the core autonomous driving algorithm was officially approved by the Patent Office yesterday.
-- SentenceId: s_listen_toeic_q3_087_3
- Cấu trúc đề xuất / cho phép (Let's)
-- Explanation: Cụm "Let's" thường đi cùng động từ nguyên mẫu (V0 hoặc to-V) để kêu gọi phối hợp hành động hoặc nêu lợi ích hỗ trợ.
-- Example: Let's finalize the European brand mark registrations next week so marketing launches worldwide cleanly.
-- SentenceId: s_listen_toeic_q3_087_8

# TRANSCRIPT
[00:00.00] [[IP Counsel]] I have huge news for our executive board regarding our international intellectual property portfolio.
:: Việt: Tôi có tin cực vui báo ban điều hành về danh mục sở hữu trí tuệ quốc tế của công ty.
:: IPA: /aɪ hæv hjuːdʒ nuːz fɔːr ˈaʊər ɪɡˈzekjətɪv bɔːrd rɪˈɡɑːrdɪŋ ˈaʊər ˌɪntərˈnæʃənəl ˌɪntəˈlektʃuəl ˈprɑːpərti pɔːrtˈfoʊliˌoʊ./

[00:06.40] [[VP]] Did the national review office finally finish examining our autonomous algorithm filing?
:: Việt: Cục Sáng chế cuối cùng đã hoàn tất thẩm định đơn đăng ký thuật toán tự hành của mình rồi à?
:: IPA: /dɪd ðə ˈnæʃənəl ˌriːˈvjuː ˈɔːfɪs ˈfaɪnəli ˈfɪnɪʃ ɪɡˈzæmənɪŋ ˈaʊər ɔːˈtɑːnəməs ˈælɡərˌɪðəm faɪlɪŋ?/

[00:11.90] [[IP Counsel]] Our patent application for the core autonomous driving algorithm was officially approved by the Patent Office yesterday.
:: Việt: Đơn xin cấp bằng sáng chế của chúng ta cho thuật toán lái xe tự động cốt lõi đã được Cơ quan Bằng sáng chế chính thức phê duyệt vào ngày hôm qua.
:: IPA: /ˈaʊər ˈpætənt ˌæpləˈkeɪʃən fɔːr ðə kɔːr ɔːˈtɑːnəməs ˈdraɪvɪŋ ˈælɡərˌɪðəm wɑːz əˈfɪʃəli əˈpruːvd baɪ ðə ˈpætənt ˈɔːfɪs ˈjestərˌdeɪ./

[00:19.50] [[VP]] Approved! How broadly does this global patent shield our engineering IP?
:: Việt: Được duyệt rồi sao! Bằng sáng chế này bảo hộ tài sản kỹ thuật của chúng ta trên phạm vi rộng đến mức nào?
:: IPA: /əˈpruːvd! haʊ ˈbrɔːdli dʌz ðɪs ˈɡloʊbəl ˈpætənt ʃiːld ˈaʊər ˈendʒəˈnɪrɪŋ ˌaɪ ˈpiː?/

[00:24.60] [[IP Counsel]] This global patent protection secures our proprietary technology across twenty-five member countries for twenty years.
:: Việt: Việc bảo hộ bằng sáng chế toàn cầu này đảm bảo công nghệ độc quyền của chúng ta trên 25 quốc gia thành viên trong 20 năm.
:: IPA: /ðɪs ˈɡloʊbəl ˈpætənt prəˈtekʃən sɪˈkjʊrz ˈaʊər prəˈpraɪəˌteri tekˈnɑːlədʒi əˈkrɔːs ˈtwentiˌfaɪv ˈmembər ˈkʌntriz fɔːr ˈtwenti jɪrz./

[00:31.40] [[VP]] Twenty-five countries for twenty years gives us real moat security! What legal filing comes next?
:: Việt: Bảo hộ tại 25 quốc gia suốt 20 năm tạo lá chắn cạnh tranh vững chắc thật! Bước pháp lý tiếp theo là gì?
:: IPA: /ˈtwenti faɪv ˈkʌntriz fɔːr ˈtwenti jɪrz ɡɪvz ʌs riːl moʊt sɪˈkjʊrəti! wʌt ˈliːɡəl faɪlɪŋ kʌmz nekst?/

[00:38.20] [[IP Counsel]] Our legal team will now finalize European trademark registrations for our updated product logo next week.
:: Việt: Đội ngũ pháp lý của chúng ta bây giờ sẽ hoàn tất việc đăng ký nhãn hiệu Châu Âu cho logo sản phẩm đã cập nhật vào tuần tới.
:: IPA: /ˈaʊər ˈliːɡəl tiːm wɪl naʊ ˈfaɪnəˌlaɪz ˌjʊrəˈpiːən ˈtreɪdˌmɑːrk ˌredʒɪˈstreɪʃənz fɔːr ˈaʊər əpˈdeɪtɪd ˈprɑːdəkt ˈloʊɡoʊ nekst wiːk./

[00:45.40] [[VP]] Let's finalize the European brand mark registrations next week so marketing launches worldwide cleanly.
:: Việt: Tuần tới mình hoàn tất đăng ký nhãn hiệu tại châu Âu để đội marketing triển khai chiến dịch toàn cầu trơn tru.
:: IPA: /lets ˈfaɪnəˌlaɪz ðə ˌjʊrəˈpiːən brænd mɑːrk ˌredʒɪˈstreɪʃənz nekst wiːk soʊ ˈmɑːrkətɪŋ ˈlɔːntʃəz ˈwɜːrldˌwaɪd ˈkliːnli./

# QUIZ
Q1: What patent application was officially approved yesterday?
* [ ] A new battery manufacturing process
* [ ] A wireless phone charging design
* [ ] An enterprise database architecture
* [x] The core autonomous driving algorithm
-- Explanation: The legal counsel specifies: "Our patent application for the core autonomous driving algorithm was officially approved."

Q2: How many member countries are covered by the global patent protection?
* [x] 25
* [ ] 15
* [ ] 20
* [ ] 30
-- Explanation: The transcript explicitly states: "secures our proprietary technology across twenty-five member countries."

Q3: What will the legal team focus on next week?
* [ ] Defending patent filings in Asian software courts
* [x] Finalizing European trademark registrations for the updated logo
* [ ] Licensing autonomous algorithms to domestic ride-share fleets
* [ ] Auditing third-party hardware suppliers for patent compliance
-- Explanation: IP Counsel states: "Our legal team will now finalize European trademark registrations for our updated product logo next week."`;

export const LESSON_Q3_088_MD = `---
id: listen_toeic_q3_088
title: "Cross-Border E-Commerce & Overseas Customs Duties"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:27"
category: "TOEIC Part 4"
accent: "en-US"
tags: ["E-Commerce", "Customs", "Trade"]
---

# VOCABULARY
- cross-border /krɑːs ˈbɔːr.dɚ/ (adj): xuyên biên giới. E.g., Cross-border e-commerce sales expanded rapidly across Asian markets.
-- Detail: Hoạt động giao dịch thanh toán, vận chuyển hàng hóa hoặc hợp tác kinh doanh vượt qua biên giới quốc gia.
-- Collocations: cross-border shipping | cross-border payments
- customs duty /ˈkʌs.təmz ˈduː.ti/ (noun): thuế hải quan. E.g., Calculating accurate customs duty upfront speeds up package clearance.
-- Detail: Khoản thuế nhà nước đánh vào hàng hóa nhập khẩu qua cửa khẩu tùy theo mã HS sản phẩm.
-- Collocations: pay customs duty | exempt from customs duty
- international /ˌɪn.t̬ɚˈnæʃ.ən.əl/ (adj): quốc tế. E.g., We handle international customs clearance for export shipments.
-- Detail: Liên quan đến hợp tác, đi lại hoặc tiêu chuẩn áp dụng chung giữa nhiều quốc gia trên thế giới.
-- Collocations: international terminal | international standard
- shipping /ˈʃɪp.ɪŋ/ (noun): vận chuyển hàng hóa. E.g., Please double-check customs invoices before international shipping.
-- Detail: Hoạt động vận chuyển giao hàng đường bộ, đường biển hoặc cước phí giao hàng tính trên đơn.
-- Collocations: free shipping | shipping address

# GRAMMAR
- Câu bị động (is expected)
-- Explanation: Dạng bị động "is expected" đưa sự việc hoặc đối tượng được xử lý làm trọng tâm câu nhằm tạo giọng điệu khách quan, chuyên nghiệp.
-- Example: This automated clearance feature is expected to reduce overseas package return rates by thirty-five percent.
-- SentenceId: s_listen_toeic_q3_088_4
- Động từ nguyên mẫu chỉ mục đích (to reduce)
-- Explanation: Cụm "to reduce..." trả lời câu hỏi "để làm gì", giải thích mục tiêu trực tiếp của hành động được nêu ở mệnh đề chính.
-- Example: This automated clearance feature is expected to reduce overseas package return rates by thirty-five percent.
-- SentenceId: s_listen_toeic_q3_088_4

# TRANSCRIPT
[00:00.00] International operations teams can now review our updated framework for cross-border retail shipping.
:: Việt: Đội ngũ vận hành quốc tế đã có thể xem quy trình mới cho mảng giao nhận bán lẻ xuyên biên giới.
:: IPA: /ˌɪntərˈnæʃənəl ˌɑːpərˈeɪʃənz tiːmz kæn naʊ ˌriːˈvjuː ˈaʊər əpˈdeɪtɪd ˈfreɪmˌwɜːrk fɔːr krɔːs ˈbɔːrdər ˈriːˌteɪl ˈʃɪpɪŋ./

[00:05.80] We have updated our online checkout engine to calculate real-time foreign customs duties and import taxes automatically.
:: Việt: Chúng ta đã cập nhật công cụ thanh toán trực tuyến để tự động tính toán thuế hải quan và thuế nhập khẩu nước ngoài theo thời gian thực.
:: IPA: /wiː hæv əpˈdeɪtɪd ˈaʊər ˈɔːnˌlaɪn ˈtʃeˌkaʊt ˈendʒən tuː ˈkælkjəˌleɪt ˈriːlˌtaɪm ˈfɔːrən ˈkʌstəmz ˈduːtiz ənd ˌɪmˈpɔːrt ˈtæksəz ˌɔːtəˈmætɪkli./

[00:13.20] Customers can now choose Delivered Duty Paid options, eliminating unexpected tax collection fees upon package arrival.
:: Việt: Khách hàng giờ đây có thể chọn tùy chọn "Đã trả thuế khi giao hàng", loại bỏ các khoản phí thu thuế bất ngờ khi kiện hàng đến nơi.
:: IPA: /ˈkʌstəmərz kæn naʊ tʃuːz dɪˈlɪvərd ˈduːti peɪd ˈɑːpʃənz, ɪˈlɪməˌneɪtɪŋ ˌʌnɪkˈspektɪd tæks kəˈlekʃən fiːz əˈpɑːn ˈpækədʒ ərˈaɪvəl./

[00:20.20] This automated clearance feature is expected to reduce overseas package return rates by thirty-five percent.
:: Việt: Tính năng thông quan tự động này dự kiến sẽ giảm tỷ lệ trả lại hàng từ nước ngoài 35%.
:: IPA: /ðɪs ˈɔːtəˌmeɪtɪd ˈklɪrəns ˈfiːtʃər ɪz ɪkˈspektəd tuː rəˈduːs ˈoʊvərˈsiːz ˈpækədʒ rɪˈtɜːrn reɪts baɪ ˈθɜːrdiˌfaɪv pərˈsent./

# QUIZ
Q1: What enhancement was added to the online checkout engine?
* [ ] Free gift packaging options
* [ ] Multi-currency crypto payment support
* [x] Real-time calculation of foreign customs duties and import taxes
* [ ] Live video chat assistance with sales agents
-- Explanation: The lead announces updating the checkout engine to "calculate real-time foreign customs duties and import taxes automatically."

Q2: By how much is the automated clearance feature expected to reduce package return rates?
* [ ] 15%
* [ ] 25%
* [ ] 50%
* [x] 35%
-- Explanation: The transcript explicitly states: "expected to reduce overseas package return rates by thirty-five percent."

Q3: How does the Delivered Duty Paid checkout option help overseas shoppers?
* [x] It eliminates unexpected tax collection fees upon package arrival
* [ ] It guarantees free air express upgrades for international orders
* [ ] It lets buyers inspect overseas parcels prior to customs
* [ ] It removes import licensing paperwork for commercial retailers
-- Explanation: The speaker explains: "Customers can now choose Delivered Duty Paid options, eliminating unexpected tax collection fees upon package arrival."`;

export const LESSON_Q3_089_MD = `---
id: listen_toeic_q3_089
title: "Nuclear Power Plant Radiation Safety & Inspection"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:28"
category: "TOEIC Part 4"
accent: "en-US"
tags: ["Energy", "Safety", "Nuclear"]
---

# VOCABULARY
- radiation /ˌreɪ.diˈeɪ.ʃən/ (noun): bức xạ, phóng xạ. E.g., Automated sensors continuously monitor background radiation levels.
-- Detail: Năng lượng bức xạ phát ra từ mặt trời, thiết bị chẩn đoán hình ảnh y tế hoặc lò phản ứng hạt nhân.
-- Collocations: radiation shielding | monitor radiation levels
- containment vessel /kənˈteɪn.mənt ˈves.əl/ (noun): lò/vỏ bọc an toàn hạt nhân. E.g., Engineers inspected the integrity of the concrete containment vessel.
-- Detail: Cấu trúc buồng kín gia cố đặc biệt bao quanh lò phản ứng để ngăn rò rỉ phóng xạ.
-- Collocations: steel containment vessel | pressurized containment vessel
- personnel /ˌpɜːr.səˈnel/ (noun): nhân sự, cán bộ nhân viên. E.g., Authorized personnel must scan ID cards at the security gate.
-- Detail: Đội ngũ cán bộ nhân sự đang làm việc chính thức trong cơ quan, nhà máy hay lực lượng chuyên trách.
-- Collocations: authorized personnel | medical personnel
- safety /ˈseɪf.ti/ (noun): sự an toàn. E.g., Routine inspections enforce strict workplace safety guidelines.
-- Detail: Hệ thống quy chuẩn và biện pháp bảo vệ an toàn tính mạng con người tại công trường, chuyến bay hay phần mềm.
-- Collocations: safety briefing | workplace safety

# GRAMMAR
- Câu bị động (were successfully completed)
-- Explanation: Dạng bị động "were successfully completed" đưa sự việc hoặc đối tượng được xử lý làm trọng tâm câu nhằm tạo giọng điệu khách quan, chuyên nghiệp.
-- Example: Annual containment vessel integrity testing and radiation sensor calibrations were successfully completed this morning.
-- SentenceId: s_listen_toeic_q3_089_2
- Thì Hiện tại tiếp diễn (is broadcasting)
-- Explanation: Cụm "is broadcasting" diễn tả hoạt động đang diễn ra ngay tại thời điểm nói hoặc kế hoạch sắp triển khai gần có lịch trình cụ thể.
-- Example: The Health Physics and Safety Office is broadcasting a mandatory safety reminder to all plant personnel.
-- SentenceId: s_listen_toeic_q3_089_1

# TRANSCRIPT
[00:00.00] The Health Physics and Safety Office is broadcasting a mandatory safety reminder to all plant personnel.
:: Việt: Văn phòng An toàn Bức xạ và Sức khỏe xin phát thông báo nhắc nhở bắt buộc tới toàn bộ nhân sự nhà máy.
:: IPA: /ðə helθ ˈfɪzɪks ənd ˈseɪfti ˈɔːfɪs ɪz ˈbrɔːdˌkæstɪŋ ə ˈmændəˌtɔːri ˈseɪfti riˈmaɪndər tuː ɔːl plænt ˌpɜːrsəˈnel./

[00:07.00] Annual containment vessel integrity testing and radiation sensor calibrations were successfully completed this morning.
:: Việt: Việc kiểm tra tính toàn vẹn của vỏ bọc an toàn và hiệu chuẩn cảm biến bức xạ hàng năm đã hoàn thành thành công vào sáng nay.
:: IPA: /ˈænjuəl kənˈteɪnmənt ˈvesəl ˌɪnˈteɡrəti ˈtestɪŋ ənd ˌreɪdiˈeɪʃən ˈsensər ˌkælɪˈbreɪʃənz wɜːr səkˈsesfəli kəmˈpliːtəd ðɪs ˈmɔːrnɪŋ./

[00:13.20] All environmental radiation readings across Reactors 1 and 2 remain well below federal safety thresholds.
:: Việt: Tất cả các chỉ số bức xạ môi trường tại Lò phản ứng 1 và 2 đều nằm dưới mức ngưỡng an toàn của liên bang.
:: IPA: /ɔːl ɪnˌvaɪrənˈmentəl ˌreɪdiˈeɪʃən ˈriːdɪŋz əˈkrɔːs riˈæktərz wʌn ənd tuː rɪˈmeɪn wel bɪˈloʊ ˈfedərəl ˈseɪfti ˈθreˌʃoʊldz./

[00:19.80] Technicians entering Reactor Building B are reminded to scan their electronic dosimeter badges at the airlock exit.
:: Việt: Các kỹ thuật viên đi vào Nhà lò phản ứng B được nhắc nhở quét thẻ đo liều lượng bức xạ điện tử tại cửa xả khí.
:: IPA: /tekˈnɪʃənz ˈentərɪŋ riˈæktər ˈbɪldɪŋ biː ɑːr riˈmaɪndɪd tuː skæn ðer ˌɪˌlekˈtrɑːnɪk doʊˈsɪmɪtər ˈbædʒɪz æt ði ˈerˌlɔːk ˈeɡzɪt./

# QUIZ
Q1: What testing was successfully completed this morning?
* [ ] Turbine replacement
* [x] Containment vessel integrity testing and radiation sensor calibrations
* [ ] Electrical grid transformer installation
* [ ] Cooling water pipe replacement
-- Explanation: The safety director mentions that "containment vessel integrity testing and radiation sensor calibrations were successfully completed."

Q2: What must technicians entering Reactor Building B do at the airlock exit?
* [ ] Disinfect their shoes
* [ ] Submit a written shift log
* [x] Scan their electronic dosimeter badges
* [ ] Hand in their safety helmets
-- Explanation: The transcript explicitly states: "Technicians... are reminded to scan their electronic dosimeter badges at the airlock exit."

Q3: What did the environmental radiation readings across Reactors 1 and 2 show?
* [ ] Sensors inside Building B require weekend battery swaps
* [ ] Auxiliary cooling pumps operated at peak summer load
* [ ] Routine containment pressure rose slightly during calibration
* [x] Readings remained well below federal safety thresholds
-- Explanation: The safety office states: "All environmental radiation readings across Reactors 1 and 2 remain well below federal safety thresholds."`;

export const LESSON_Q3_090_MD = `---
id: listen_toeic_q3_090
title: "EdTech Learning Management System & Interactive Modules"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:29"
category: "TOEIC Part 4"
accent: "en-US"
tags: ["EdTech", "Education", "Software"]
---

# VOCABULARY
- Learning Management System (LMS) /ˈlɝː.nɪŋ ˈmæn.ədʒ.mənt ˈsɪs.təm/ (noun): hệ thống quản lý học tập. E.g., Please review the term "Learning Management System (LMS)" before the next business update.
-- Detail: Nền tảng phần mềm quản lý khóa học trực tuyến, phân phối bài giảng và chấm điểm tiến độ học viên.
-- Collocations: upload to the LMS | corporate LMS platform
- interactive /ˌɪn.t̬ɚˈæk.tɪv/ (adj): tương tác. E.g., Interactive video quizzes improve course completion rates.
-- Detail: Cho phép người học hoặc người dùng thao tác phản hồi hai chiều trực tiếp thay vì chỉ xem thụ động.
-- Collocations: interactive lesson | highly interactive
- results /rɪˈzʌlts/ (noun): kết quả. E.g., Strong quarterly results exceeded initial revenue forecasts.
-- Detail: Kết quả xét nghiệm y khoa, điểm thi hoặc số liệu báo cáo đạt được sau chiến dịch.
-- Collocations: test results | preliminary results
- platform /ˈplæt.fɔːrm/ (noun): sân ga (đường tàu). E.g., The express train departs smoothly from platform four.
-- Detail: Sân ga lên tàu hỏa, tàu điện ngầm; hoặc nền tảng phần mềm kỹ thuật số kết nối người dùng.
-- Collocations: platform number three | online platform

# GRAMMAR
- Cụm giới từ / Phân từ rút gọn dẫn ngữ cảnh
-- Explanation: Cụm "Following the integration of interactive v" cung cấp bối cảnh thời gian hoặc xác định nhanh nhóm chủ thể thực hiện hành động giúp câu súc tích.
-- Example: Following the integration of interactive video modules, overall student course completion rates rose by twenty-two percent.
-- SentenceId: s_listen_toeic_q3_090_2
- Cấu trúc đề xuất / cho phép (allows instructors to)
-- Explanation: Cụm "allows instructors to" thường đi cùng động từ nguyên mẫu (V0 hoặc to-V) để kêu gọi phối hợp hành động hoặc nêu lợi ích hỗ trợ.
-- Example: Furthermore, our new AI dashboard allows instructors to identify struggling students early and send automated study reminders.
-- SentenceId: s_listen_toeic_q3_090_3

# TRANSCRIPT
[00:00.00] Instructional designers can review performance results from our upgraded interactive learning platform today.
:: Việt: Hôm nay đội ngũ thiết kế chương trình học có thể xem kết quả hiệu năng từ nền tảng học tương tác mới.
:: IPA: /ˌɪnˈstrʌkʃənəl dɪˈzaɪnərz kæn ˌriːˈvjuː pərˈfɔːrməns rɪˈzʌlts frʌm ˈaʊər əpˈɡreɪdɪd ˌɪntərˈæktɪv ˈlɜːrnɪŋ ˈplætˌfɔːrm təˈdeɪ./

[00:05.80] Following the integration of interactive video modules, overall student course completion rates rose by twenty-two percent.
:: Việt: Sau khi tích hợp các học phần video tương tác, tỷ lệ hoàn thành khóa học tổng thể của học viên đã tăng 22%.
:: IPA: /ˈfɑːloʊɪŋ ði ˌɪntəˈɡreɪʃən ʌv ˌɪntərˈæktɪv ˈvɪdioʊ ˈmɑːdʒulz, ˈoʊvərˌɔːl ˈstuːdənt kɔːrs kəmˈpliːʃən reɪts roʊz baɪ ˈtwentiˌtuː pərˈsent./

[00:12.80] Furthermore, our new AI dashboard allows instructors to identify struggling students early and send automated study reminders.
:: Việt: Hơn nữa, bảng điều khiển AI mới của chúng ta cho phép các giảng viên phát hiện sớm học viên gặp khó khăn và gửi nhắc nhở học tập tự động.
:: IPA: /ˈfɜːrðərˌmɔːr, ˈaʊər nuː ˌeɪ ˈaɪ ˈdæʃˌbɔːrd əˈlaʊz ˌɪnˈstrʌktərz tuː aɪˈdentəˌfaɪ ˈstrʌɡəlɪŋ ˈstuːdənts ˈɜːrli ənd send ˈɔːtəˌmeɪtɪd ˈstʌdi riˈmaɪndərz./

[00:20.20] We will deploy the new mobile offline learning feature across all iOS and Android devices by the end of July.
:: Việt: Chúng ta sẽ triển khai tính năng học ngoại tuyến trên di động mới trên tất cả thiết bị iOS và Android trước cuối tháng 7.
:: IPA: /wiː wɪl dɪˈplɔɪ ðə nuː ˈmoʊbəl ˈɔːˌflaɪn ˈlɜːrnɪŋ ˈfiːtʃər əˈkrɔːs ɔːl ˈiːoʊs ənd ˈænˌdrɔɪd dɪˈvaɪsəz baɪ ði end ʌv ˌdʒuːˈlaɪ./

# QUIZ
Q1: By how much did student course completion rates increase after integrating video modules?
* [x] 22%
* [ ] 12%
* [ ] 18%
* [ ] 30%
-- Explanation: The product director states: "overall student course completion rates rose by twenty-two percent."

Q2: What new mobile feature will be deployed across iOS and Android devices by the end of July?
* [ ] Voice recognition grading
* [x] Offline learning capability
* [ ] Live video tutoring calls
* [ ] Automated textbook ordering
-- Explanation: The transcript explicitly mentions: "We will deploy the new mobile offline learning feature."

Q3: What capability does the new AI dashboard provide?
* [ ] Grading all final exams automatically without teachers
* [ ] Cancelling classes that fail to meet enrollment targets
* [x] Identify struggling students early and send automated study reminders
* [ ] Publishing student scores on public websites
-- Explanation: The transcript mentions: "Furthermore, our new AI dashboard allows instructors to identify struggling students early and send automated study reminders.".`;

export const LESSON_Q3_091_MD = `---
id: listen_toeic_q3_091
title: "Food Supply Chain Traceability & QR Code Tracking"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:28"
category: "TOEIC Part 4"
accent: "en-US"
tags: ["Food Safety", "Supply Chain", "Logistics"]
---

# VOCABULARY
- traceability /ˌtreɪ.səˈbɪl.ə.t̬i/ (noun): khả năng truy xuất nguồn gốc. E.g., QR codes provide complete farm-to-table food supply chain traceability.
-- Detail: Khả năng truy ngược đầy đủ nguồn gốc lô nguyên liệu, thời gian chế biến và hành trình phân phối.
-- Collocations: batch traceability | supply chain traceability
- distribution center /ˌdɪs.trɪˈbjuː.ʃən ˈsen.t̬ɚ/ (noun): trung tâm phân phối. E.g., Produce shipments are inspected before leaving the distribution center.
-- Detail: Kho trung chuyển quy mô lớn tiếp nhận hàng từ nhà máy rồi phân luồng đi các cửa hàng khu vực.
-- Collocations: regional distribution center | route via a distribution center
- update /ˈʌp.deɪt/ (noun): bản cập nhật mới. E.g., Software engineers rolled out a critical security update.
-- Detail: Thông tin tình hình mới nhất hoặc bản cập nhật tính năng, bản vá an toàn cho hệ thống.
-- Collocations: status update | install an update
- safety /ˈseɪf.ti/ (noun): sự an toàn. E.g., Routine inspections enforce strict workplace safety guidelines.
-- Detail: Hệ thống quy chuẩn và biện pháp bảo vệ an toàn tính mạng con người tại công trường, chuyến bay hay phần mềm.
-- Collocations: safety briefing | workplace safety

# GRAMMAR
- Thì Hiện tại hoàn thành (has reduced)
-- Explanation: Cụm "has reduced" kết nối hành động đã hoàn tất hoặc mới diễn ra với tác động và kết quả hiện hữu ngay tại thời điểm nói.
-- Example: This digital traceability system has reduced inventory verification times at receiving docks by forty percent.
-- SentenceId: s_listen_toeic_q3_091_4
- Động từ khuyết thiếu chỉ nghĩa vụ / lời khuyên (should)
-- Explanation: Cụm "should review" dùng "should" để nêu khuyến nghị hợp lý, nhắc nhở quy định bắt buộc hoặc bày tỏ nhu cầu cần thiết.
-- Example: Retail operations partners should review our rollout update for farm-to-table food safety QR tracking.
-- SentenceId: s_listen_toeic_q3_091_1

# TRANSCRIPT
[00:00.00] Retail operations partners should review our rollout update for farm-to-table food safety QR tracking.
:: Việt: Các đối tác vận hành bán lẻ vui lòng nắm cập nhật triển khai hệ thống truy xuất an toàn thực phẩm bằng mã QR.
:: IPA: /ˈriːˌteɪl ˌɑːpərˈeɪʃənz ˈpɑːrtnərz ʃʊd ˌriːˈvjuː ˈaʊər ˈrəʊˌlaʊt əpˈdeɪt fɔːr fɑːrm tuː ˈteɪbəl fuːd ˈseɪfti ˌkjuː ˈɑːr ˈtrækɪŋ./

[00:06.20] All fresh organic produce containers leaving our distribution centers now display a unique tracking QR code.
:: Việt: Tất cả các thùng nông sản hữu cơ tươi xuất kho khỏi các trung tâm phân phối của chúng ta giờ đây đều hiển thị một mã QR truy xuất độc nhất.
:: IPA: /ɔːl freʃ ɔːrˈɡænɪk prəˈduːs kənˈteɪnərz ˈliːvɪŋ ˈaʊər ˌdɪstrəˈbjuːʃən ˈsentərz naʊ dɪˈspleɪ ə juˈniːk ˈtrækɪŋ ˌkjuː ˈɑːr koʊd./

[00:13.20] Consumers can scan the code with their smartphones to view origin farm details, harvest dates, and temperature logs.
:: Việt: Người tiêu dùng có thể quét mã bằng điện thoại thông minh để xem chi tiết trang trại xuất xứ, ngày thu hoạch và nhật ký nhiệt độ.
:: IPA: /kənˈsuːmərz kæn skæn ðə koʊd wɪð ðer ˈsmɑːrtˌfoʊnz tuː vjuː ˈɔːrədʒən fɑːrm dɪˈteɪlz, ˈhɑːrvəst deɪts, ənd ˈtemprətʃər lɔːɡz./

[00:21.00] This digital traceability system has reduced inventory verification times at receiving docks by forty percent.
:: Việt: Hệ thống truy xuất nguồn gốc kỹ thuật số này đã giảm 40% thời gian xác minh hàng tồn kho tại các cầu cảng tiếp nhận.
:: IPA: /ðɪs ˈdɪdʒətəl ˌtreɪsəˈbɪlɪti ˈsɪstəm hæz rəˈduːst ˌɪnvənˈtɔːri ˌverəfəˈkeɪʃən taɪmz æt rəˈsiːvɪŋ dɑːks baɪ ˈfɔːrti pərˈsent./

# QUIZ
Q1: What information can consumers view by scanning the QR code on fresh produce containers?
* [ ] Recipe ideas and cooking tutorials
* [ ] Store cashier employee names
* [ ] Loyalty reward points earned
* [x] Origin farm details, harvest dates, and temperature logs
-- Explanation: The director specifies that consumers can "view origin farm details, harvest dates, and temperature logs."

Q2: By what percentage did the traceability system reduce inventory verification times at receiving docks?
* [x] 40%
* [ ] 20%
* [ ] 30%
* [ ] 50%
-- Explanation: The transcript explicitly states: "reduced inventory verification times at receiving docks by forty percent."

Q3: How do consumers view farm details and temperature logs for fresh produce?
* [ ] By calling a toll-free farm hotline printed on store receipts
* [x] By scanning the tracking QR code with their smartphones
* [ ] By entering batch numbers on grocery self-checkout kiosks
* [ ] By requesting paper harvest logs from store produce managers
-- Explanation: The update states: "Consumers can scan the code with their smartphones to view origin farm details, harvest dates, and temperature logs."`;

export const LESSON_Q3_092_MD = `---
id: listen_toeic_q3_092
title: "Luxury Beach Resort Grand Opening & VIP Amenities"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:30"
category: "TOEIC Part 4"
accent: "en-US"
tags: ["Hospitality", "Real Estate", "Tourism"]
---

# VOCABULARY
- present /prɪˈzent/ (verb): trình bày, thuyết trình. E.g., Directors will present quarterly revenue targets at nine o clock.
-- Detail: Trình bày báo cáo chuyên môn trước hội đồng; dạng tính từ chỉ sự có mặt ở thời điểm hiện tại.
-- Collocations: present the findings | at present
- luxury /ˈlʌk.ʃɚ.i/ (adj): sang trọng, cao cấp. E.g., Guests enjoy oceanfront balconies at the luxury resort.
-- Detail: Thuộc phân khúc hàng xa xỉ hoặc dịch vụ lưu trú cao cấp chú trọng trải nghiệm tinh tế.
-- Collocations: luxury resort | luxury goods
- official /əˈfɪʃ.əl/ (adj): chính thức. E.g., Wait for official confirmation before booking flights.
-- Detail: Thông báo, văn bản hoặc kênh phát ngôn được cơ quan có thẩm quyền phê duyệt chính thức.
-- Collocations: official statement | official launch
- opening /ˈoʊ.pən.ɪŋ/ (noun): lễ khai trương / vị trí trống. E.g., We celebrated the grand opening of our fourth branch.
-- Detail: Sự kiện khai trương chi nhánh mới, khe trống trên lịch hẹn hoặc vị trí tuyển dụng đang cần người.
-- Collocations: grand opening | job opening

# GRAMMAR
- Câu bị động (is scheduled)
-- Explanation: Dạng bị động "is scheduled" đưa sự việc hoặc đối tượng được xử lý làm trọng tâm câu nhằm tạo giọng điệu khách quan, chuyên nghiệp.
-- Example: Our official grand opening celebration is scheduled for November 15th, followed by full operational booking access.
-- SentenceId: s_listen_toeic_q3_092_3
- Thì Tương lai đơn công bố kế hoạch (will receive)
-- Explanation: Dùng "will receive" để đưa ra cam kết hỗ trợ ngay lúc giao tiếp, công bố mốc vận hành tiếp theo hoặc nêu dự báo chắc chắn.
-- Example: Travel agents who register guest bookings before October 30th will receive an additional five percent commission bonus.
-- SentenceId: s_listen_toeic_q3_092_4

# TRANSCRIPT
[00:00.00] Welcome to our preview showcase as we present our newest luxury property, the Azure Beach Resort.
:: Việt: Chào mừng quý đối tác đến với buổi giới thiệu đặc biệt khu nghỉ dưỡng sang trọng mới nhất: Azure Beach Resort.
:: IPA: /ˈwelkəm tuː ˈaʊər ˈpriːˌvjuː ˈʃəʊˌkeɪs æz wiː prɪˈzent ˈaʊər ˈnuːəst ˈlʌɡʒəri ˈprɑːpərti, ðə ˈæʒər biːtʃ rɪˈzɔːrt./

[00:07.00] Situated on fifty acres of coastline, the resort features sixty private villas, an infinity pool, and a world-class spa.
:: Việt: Nằm trên 50 mẫu Anh bờ biển, khu nghỉ dưỡng có 60 biệt thự riêng tư, một hồ bơi vô cực và một spa đẳng cấp thế giới.
:: IPA: /ˈsɪtʃuˌeɪtɪd ɑːn ˈfɪfti ˈeɪkərz ʌv ˈkoʊstˌlaɪn, ðə rɪˈzɔːrt ˈfiːtʃərz ˈsɪksti ˈpraɪvət ˈvɪləz, æn ˌɪnˈfɪnɪti puːl, ənd ə ˈwɜːrldˌklæs spɑː./

[00:15.20] Our official grand opening celebration is scheduled for November 15th, followed by full operational booking access.
:: Việt: Lễ khai trương chính thức của chúng tôi được lên lịch vào ngày 15 tháng 11, tiếp theo là việc mở cổng đặt phòng vận hành toàn diện.
:: IPA: /ˈaʊər əˈfɪʃəl ɡrænd ˈoʊpənɪŋ ˌseləˈbreɪʃən ɪz ˈskedʒʊld fɔːr noʊˈvembər fɪfˈtiːnθ, ˈfɑːloʊd baɪ fʊl ˌɑːpərˈeɪʃənəl ˈbʊkɪŋ ˈækˌses./

[00:22.20] Travel agents who register guest bookings before October 30th will receive an additional five percent commission bonus.
:: Việt: Các đại lý du lịch đăng ký đặt phòng cho khách trước ngày 30 tháng 10 sẽ nhận được thêm 5% tiền thưởng hoa hồng.
:: IPA: /ˈtrævəl ˈeɪdʒənts huː ˈredʒɪstər ɡest ˈbʊkɪŋz bɪˈfɔːr ɑːkˈtoʊbər ˈθɜːrtiəθ wɪl rəˈsiːv æn əˈdɪʃənəl faɪv pərˈsent kəˈmɪʃən ˈboʊnəs./

# QUIZ
Q1: How many private villas does the Azure Beach Resort feature?
* [ ] 40
* [ ] 50
* [x] 60
* [ ] 80
-- Explanation: The manager specifies that the resort features "sixty private villas, an infinity pool, and a world-class spa."

Q2: What incentive is offered to travel agents who register guest bookings before October 30th?
* [ ] Free weekend stays for agents
* [ ] Complimentary airport limousine transfers
* [ ] Free marketing banners
* [x] An additional 5% commission bonus
-- Explanation: The transcript explicitly states: "will receive an additional five percent commission bonus."

Q3: When will the Azure Beach Resort celebrate its official grand opening?
* [x] On November 15th, followed by full booking access
* [ ] On October 30th for invited travel partners
* [ ] On December 1st ahead of winter holiday flights
* [ ] During the first week of January next year
-- Explanation: The presenter announces: "Our official grand opening celebration is scheduled for November 15th, followed by full operational booking access."`;

export const LESSON_Q3_093_MD = `---
id: listen_toeic_q3_093
title: "Smart Agriculture Monitoring & Cattle Health Tracking"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:30"
category: "TOEIC Part 4"
accent: "en-US"
tags: ["Agritech", "Agriculture", "IoT"]
---

# VOCABULARY
- livestock /ˈlaɪv.stɑːk/ (noun): vật nuôi, gia súc. E.g., Wearable IoT sensors monitor livestock vital signs around the clock.
-- Detail: Đàn vật nuôi nông nghiệp như bò, lợn, cừu được chăm nuôi để cung cấp thực phẩm hoặc sữa.
-- Collocations: pasture livestock | livestock feed
- sensor /ˈsen.sɚ/ (noun): cảm biến. E.g., Smart collars contain biometric sensors that record body temperature.
-- Detail: Thiết bị cảm biến điện tử đo liên tục nhiệt độ, độ ẩm, chuyển động hoặc áp suất rồi gửi số liệu về hệ thống.
-- Collocations: temperature sensor | faulty sensor
- herd /hɝːd/ (noun): đàn gia súc. E.g., The software tracks the daily movement patterns of the entire herd.
-- Detail: Đàn gia súc lớn như bò, cừu cùng kiếm ăn và di chuyển trên đồng cỏ trang trại.
-- Collocations: dairy herd | manage a herd
- demonstration /ˌdem.ənˈstreɪ.ʃən/ (noun): buổi trình diễn sản phẩm, demo. E.g., Join our live software demonstration in conference room B.
-- Detail: Buổi trình diễn trực quan quy trình vận hành hoặc tính năng sản phẩm mới trước khách hàng.
-- Collocations: live demonstration | product demonstration

# GRAMMAR
- Danh động từ V-ing sau giới từ (for attending)
-- Explanation: Sau giới từ trong cụm "for attending", động từ chuyển sang dạng V-ing để đóng vai trò như một danh từ chỉ hành động.
-- Example: Thank you to our visiting agritech guests for attending today's demonstration of the Smart Farm Livestock Collar.
-- SentenceId: s_listen_toeic_q3_093_1
- Câu bị động (is transmitted)
-- Explanation: Dạng bị động "is transmitted" đưa sự việc hoặc đối tượng được xử lý làm trọng tâm câu nhằm tạo giọng điệu khách quan, chuyên nghiệp.
-- Example: If an animal shows early signs of illness or stress, an automated alert is transmitted directly to the farmer's smartphone.
-- SentenceId: s_listen_toeic_q3_093_3

# TRANSCRIPT
[00:00.00] Thank you to our visiting agritech guests for attending today's demonstration of the Smart Farm Livestock Collar.
:: Việt: Cảm ơn các khách mời nông nghiệp công nghệ cao đã tham dự buổi giới thiệu Vòng đeo theo dõi gia súc Smart Farm hôm nay.
:: IPA: /θæŋk juː tuː ˈaʊər ˈvɪzɪtɪŋ ˈæɡrɪˌtek ɡests fɔːr əˈtendɪŋ təˈdeɪz ˌdemənˈstreɪʃən ʌv ðə smɑːrt fɑːrm ˈlaɪvˌstɑːk ˈkɑːlər./

[00:07.40] Each waterproof collar contains biometric sensors that monitor cattle body temperature and movement activity every ten minutes.
:: Việt: Mỗi vòng đeo cổ chống nước đều chứa các cảm biến sinh trắc học để theo dõi nhiệt độ cơ thể và hoạt động di chuyển của gia súc mỗi 10 phút một lần.
:: IPA: /iːtʃ ˈwɔːtərˌpruːf ˈkɑːlər kənˈteɪnz ˌbaɪəˈmetrək ˈsensərz ðæt ˈmɑːnətər ˈkætəl ˈbɑːdi ˈtemprətʃər ənd ˈmuːvmənt ækˈtɪvəti ˈevəri ten ˈmɪnəts./

[00:14.80] If an animal shows early signs of illness or stress, an automated alert is transmitted directly to the farmer's smartphone.
:: Việt: Nếu một con vật có dấu hiệu bị bệnh hoặc căng thẳng sớm, một cảnh báo tự động sẽ được truyền trực tiếp đến điện thoại thông minh của người nông dân.
:: IPA: /ɪf æn ˈænəməl ʃoʊz ˈɜːrli saɪnz ʌv ˈɪlnəs ɔːr stres, æn ˈɔːtəˌmeɪtɪd əˈlɜːrt ɪz trænˈsmɪtɪd dərˈektli tuː ðə ˈfɑːrmərz ˈsmɑːrtˌfoʊn./

[00:23.40] Field tests demonstrated that early health intervention reduced herd medical treatment costs by thirty percent.
:: Việt: Các đợt kiểm thử thực địa đã chứng minh rằng việc can thiệp sức khỏe sớm đã làm giảm 30% chi phí điều trị y tế cho toàn đàn.
:: IPA: /fiːld tests ˈdemənˌstreɪtɪd ðæt ˈɜːrli helθ ˌɪntərˈvenʃən rəˈduːst hɜːrd ˈmedəkəl ˈtriːtmənt kɑːsts baɪ ˈθɜːrˌdiː pərˈsent./

# QUIZ
Q1: How often do the smart collar biometric sensors log animal body temperature and activity?
* [ ] Every minute
* [x] Every 10 minutes
* [ ] Every 5 minutes
* [ ] Every hour
-- Explanation: The director specifies that sensors monitor vitals "every ten minutes."

Q2: By how much did early health intervention reduce herd medical treatment costs in field tests?
* [ ] 15%
* [ ] 20%
* [x] 30%
* [ ] 40%
-- Explanation: The transcript explicitly states: "reduced herd medical treatment costs by thirty percent."

Q3: How are farmers alerted when cattle display early signs of illness or stress?
* [ ] A weekly diagnostic summary arrives via email each Sunday
* [ ] Local veterinarians receive automated pasture location pins
* [ ] Barn gate lights flash amber during morning milking hours
* [x] An automated alert is sent directly to the farmer's smartphone
-- Explanation: The presenter explains: "If an animal shows early signs of illness or stress, an automated alert is transmitted directly to the farmer's smartphone."`;

export const LESSON_Q3_094_MD = `---
id: listen_toeic_q3_094
title: "Commercial Property Fire Insurance & Safety Compliance"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:29"
category: "TOEIC Part 4"
accent: "en-US"
tags: ["Insurance", "Safety", "Real Estate"]
---

# VOCABULARY
- sprinkler system /ˈsprɪŋ.klɚ ˈsɪs.təm/ (noun): hệ thống chữa cháy tự động. E.g., Building inspection verified that all emergency sprinkler systems are operational.
-- Detail: Hệ thống đầu phun nước chữa cháy tự động gắn trên trần kích hoạt ngay khi phát hiện nhiệt độ cao.
-- Collocations: test the sprinkler system | overhead sprinkler system
- compliance /kəmˈplaɪ.əns/ (noun): sự tuân thủ quy định. E.g., Maintaining fire safety compliance qualifies property owners for lower premiums.
-- Detail: Mức độ tuân thủ nghiêm túc các quy định pháp luật, tiêu chuẩn bảo mật và nội quy an toàn lao động.
-- Collocations: strict compliance | compliance officer
- commercial /kəˈmɜːr.ʃəl/ (adj): thuộc thương mại, kinh doanh. E.g., The bank approved a commercial loan for warehouse expansion.
-- Detail: Thuộc hoạt động giao thương kinh doanh, cho thuê mặt bằng hoặc quảng cáo truyền thông thương mại.
-- Collocations: commercial property | commercial flight
- notice /ˈnoʊtəs/ (verb): nhận ra. E.g., Did you notice the change?
-- Detail: Để ý nhận ra một thay đổi tinh tế xung quanh; dạng danh từ chỉ thông báo báo trước khi nghỉ việc.
-- Collocations: barely notice | two weeks' notice

# GRAMMAR
- Thì Hiện tại hoàn thành (has issued)
-- Explanation: Cụm "has issued" kết nối hành động đã hoàn tất hoặc mới diễn ra với tác động và kết quả hiện hữu ngay tại thời điểm nói.
-- Example: National Fire and Property Insurance has issued a seasonal compliance notice for commercial building owners.
-- SentenceId: s_listen_toeic_q3_094_1
- Mệnh đề quan hệ xác định với "who"
-- Explanation: Từ nối "who" mở đầu mệnh đề phụ đứng ngay sau "Policyholders" nhằm làm rõ nhóm đối tượng hoặc địa điểm cụ thể đang nói đến.
-- Example: Policyholders who pass the audit without compliance violations will receive a ten percent credit on their annual premium.
-- SentenceId: s_listen_toeic_q3_094_4

# TRANSCRIPT
[00:00.00] National Fire and Property Insurance has issued a seasonal compliance notice for commercial building owners.
:: Việt: Công ty Bảo hiểm Cháy nổ và Tài sản Quốc gia vừa phát thông báo tuân thủ an toàn định kỳ tới các chủ tòa nhà thương mại.
:: IPA: /ˈnæʃənəl ˈfaɪər ənd ˈprɑːpərti ˌɪnˈʃʊrəns hæz ˈɪʃud ə ˈsiːzənəl kəmˈplaɪəns ˈnoʊtəs fɔːr kəˈmɜːrʃəl ˈbɪldɪŋ ˈoʊnərz./

[00:06.60] Annual fire safety audits for all insured industrial properties will begin across the metro region next Monday.
:: Việt: Các cuộc kiểm tra an toàn cháy nổ hàng năm cho tất cả các bất động sản công nghiệp được bảo hiểm sẽ bắt đầu trên toàn khu vực đô thị vào Thứ Hai tuần tới.
:: IPA: /ˈænjuəl ˈfaɪər ˈseɪfti ˈɑːdəts fɔːr ɔːl ˌɪnˈʃʊrd ˌɪnˈdʌstriəl ˈprɑːpərtiz wɪl bɪˈɡɪn əˈkrɔːs ðə ˈmeˌtroʊ ˈriːdʒən nekst ˈmʌndi./

[00:14.00] Inspectors will verify the operational readiness of automated water sprinklers, smoke detectors, and emergency exit doors.
:: Việt: Các giám định viên sẽ xác minh trạng thái sẵn sàng vận hành của hệ thống phun nước tự động, máy báo khói và các cửa thoát hiểm khẩn cấp.
:: IPA: /ˌɪnˈspektərz wɪl ˈverəˌfaɪ ði ˌɑːpərˈeɪʃənəl ˈredinəs ʌv ˈɔːtəˌmeɪtɪd ˈwɔːtər ˈsprɪŋklərz, smoʊk dɪˈtektərz, ənd ɪˈmɜːrdʒənsi ˈeɡzɪt dɔːrz./

[00:21.00] Policyholders who pass the audit without compliance violations will receive a ten percent credit on their annual premium.
:: Việt: Các chủ hợp đồng vượt qua kỳ kiểm tra mà không vi phạm tuân thủ sẽ nhận được khoản tín dụng 10% trên phí bảo hiểm hàng năm của họ.
:: IPA: /ˈpɑːləsiˌhoʊldərz huː pæs ði ˈɔːdɪt wɪˈθaʊt kəmˈplaɪəns vaɪəˈleɪʃənz wɪl rəˈsiːv ə ten pərˈsent ˈkredət ɑːn ðer ˈænjuəl ˈpriːmiəm./

# QUIZ
Q1: What will fire safety inspectors verify during the annual audit?
* [x] Water sprinklers, smoke detectors, and emergency exit doors
* [ ] Employee attendance and leave management records
* [ ] Computer server network wiring
* [ ] Parking lot paving conditions
-- Explanation: The inspector specifies that they will verify "automated water sprinklers, smoke detectors, and emergency exit doors."

Q2: What benefit will policyholders receive if they pass the audit without violations?
* [ ] Free legal consultations for one year
* [x] A 10% credit on their annual premium
* [ ] Extended policy coverage duration
* [ ] Full refund of past insurance claims
-- Explanation: The transcript explicitly states: "will receive a ten percent credit on their annual premium."

Q3: When and where will the annual fire safety audits begin?
* [ ] Monthly across suburban shopping plazas
* [ ] Next Friday for downtown retail storefronts
* [x] Next Monday across insured metro industrial properties
* [ ] At the end of the quarter for newly built offices
-- Explanation: The notice states: "Annual fire safety audits for all insured industrial properties will begin across the metro region next Monday."`;

export const LESSON_Q3_095_MD = `---
id: listen_toeic_q3_095
title: "Airport Terminal Runway Renovation & Gate Reassignment"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:28"
category: "TOEIC Part 4"
accent: "en-US"
tags: ["Aviation", "Airport", "Operations"]
---

# VOCABULARY
- runway /ˈrʌn.weɪ/ (noun): đường băng cất/hạ cánh. E.g., Runway 2 North is temporarily closed for surface resurfacing.
-- Detail: Đường băng dài trải nhựa tại sân bay phục vụ máy bay chạy đà cất và hạ cánh; hoặc quỹ tiền mặt startup.
-- Collocations: approach the runway | cash runway
- gate reassignment /ɡeɪt ˌriː.əˈsaɪn.mənt/ (noun): sự phân công lại cửa khởi hành. E.g., Gate reassignments will be displayed on flight information monitors.
-- Detail: Sự thay đổi số cửa ra máy bay vào giờ chót tại sân bay nhằm điều phối lịch khai thác tàu bay.
-- Collocations: last-minute gate reassignment | monitor gate reassignments
- personnel /ˌpɜːr.səˈnel/ (noun): nhân sự, cán bộ nhân viên. E.g., Authorized personnel must scan ID cards at the security gate.
-- Detail: Đội ngũ cán bộ nhân sự đang làm việc chính thức trong cơ quan, nhà máy hay lực lượng chuyên trách.
-- Collocations: authorized personnel | medical personnel
- operational /ˌɑː.pəˈreɪ.ʃən.əl/ (adj): thuộc vận hành, đang hoạt động. E.g., All safety procedures remain strictly operational during maintenance.
-- Detail: Thuộc về quy trình vận hành thực tế hằng ngày hoặc thiết bị đã sẵn sàng đi vào hoạt động.
-- Collocations: fully operational | operational cost

# GRAMMAR
- Bị động với động từ khuyết thiếu (will be rerouted)
-- Explanation: Cấu trúc "will be rerouted" nhấn mạnh đối tượng hoặc kết quả chịu tác động hơn là người thực hiện, rất chuẩn mực trong thông báo vận hành.
-- Example: During this maintenance window, all departing and arriving flights will be rerouted through Runway 1 South.
-- SentenceId: s_listen_toeic_q3_095_3
- Thì Hiện tại hoàn thành (has released)
-- Explanation: Cụm "has released" kết nối hành động đã hoàn tất hoặc mới diễn ra với tác động và kết quả hiện hữu ngay tại thời điểm nói.
-- Example: Terminal Administration has released an operational runway and gate notice for airline personnel and passengers today.
-- SentenceId: s_listen_toeic_q3_095_1

# TRANSCRIPT
[00:00.00] Terminal Administration has released an operational runway and gate notice for airline personnel and passengers today.
:: Việt: Ban Quản lý Nhà ga xin gửi thông báo vận hành đường băng và cửa khởi hành tới nhân sự hàng không và hành khách hôm nay.
:: IPA: /ˈtɜːrmənəl ædˌmɪnɪˈstreɪʃən hæz riˈliːst æn ˌɑːpərˈeɪʃənəl ˈrʌnˌweɪ ənd ɡeɪt ˈnoʊtəs fɔːr ˈerˌlaɪn ˌpɜːrsəˈnel ənd ˈpæsəndʒərz təˈdeɪ./

[00:07.00] Runway 2 North will be temporarily closed for scheduled asphalt resurfacing starting midnight tonight until 5 AM tomorrow.
:: Việt: Đường băng 2 Phía Bắc sẽ tạm thời đóng cửa để trải lại mặt đường nhựa theo kế hoạch bắt đầu từ nửa đêm nay cho đến 5 giờ sáng mai.
:: IPA: /ˈrʌnˌweɪ tuː nɔːrθ wɪl biː ˌtempərˈerəli kloʊzd fɔːr ˈskedʒʊld ˈæˌsfɔːlt riˈsɜːrfəsɪŋ ˈstɑːrtɪŋ ˈmɪdˌnaɪt təˈnaɪt ənˈtɪl faɪv ˌeɪ ˈem təˈmɑːˌroʊ./

[00:14.80] During this maintenance window, all departing and arriving flights will be rerouted through Runway 1 South.
:: Việt: Trong khung thời gian bảo trì này, tất cả các chuyến bay cất cánh và hạ cánh sẽ được chuyển hướng qua Đường băng 1 Phía Nam.
:: IPA: /ˈdʊrɪŋ ðɪs ˈmeɪntənəns ˈwɪndoʊ, ɔːl dɪˈpɑːrtɪŋ ənd ərˈaɪvɪŋ flaɪts wɪl biː riˈruːtɪd θruː ˈrʌnˌweɪ wʌn saʊθ./

[00:21.80] Passengers should check flight information display screens frequently for potential gate reassignment notices.
:: Việt: Hành khách nên kiểm tra màn hình hiển thị thông tin chuyến bay thường xuyên để biết các thông báo phân công lại cửa khởi hành nếu có.
:: IPA: /ˈpæsəndʒərz ʃʊd tʃek flaɪt ˌɪnfərˈmeɪʃən dɪˈspleɪ skriːnz ˈfriːkwəntli fɔːr pəˈtenʃəl ɡeɪt riəˈsaɪnmənt ˈnoʊtəsəz./

# QUIZ
Q1: When will Runway 2 North be closed for resurfacing?
* [ ] From 8 AM until 12 PM today
* [ ] All day Saturday
* [ ] Next Monday evening
* [x] Starting midnight tonight until 5 AM tomorrow
-- Explanation: The duty manager states: "starting midnight tonight until 5 AM tomorrow."

Q2: What are passengers advised to check for potential gate reassignment notices?
* [x] Flight information display screens
* [ ] Their printed paper tickets
* [ ] Social media announcements
* [ ] Baggage claim claim tags
-- Explanation: The transcript explicitly states: "Passengers should check flight information display screens frequently."

Q3: How will departing and arriving flights operate while Runway 2 North is closed?
* [ ] Regional flights will divert to neighboring municipal airfields
* [x] All flights will be rerouted through Runway 1 South
* [ ] Overnight cargo departures will pause until 6 AM
* [ ] Flights will delay boarding by ninety minutes across gates
-- Explanation: The announcement notes: "During this maintenance window, all departing and arriving flights will be rerouted through Runway 1 South."`;

export const LESSON_Q3_096_MD = `---
id: listen_toeic_q3_096
title: "Video Game Development & Closed Beta Testing"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:31"
category: "TOEIC Part 4"
accent: "en-US"
tags: ["Software", "Gaming", "Beta Testing"]
---

# VOCABULARY
- beta testing /ˈbeɪ.t̬ə ˈtest.ɪŋ/ (noun): việc thử nghiệm bản Beta. E.g., Closed beta testing helps developers identify gameplay bugs before official release.
-- Detail: Giai đoạn chạy thử phiên bản phần mềm mới trên nhóm người dùng thật để phát hiện lỗi sớm.
-- Collocations: launch beta testing | beta testing phase
- server capacity /ˈsɝː.vɚ kəˈpæs.ə.t̬i/ (noun): sức chứa/sức chịu tải của máy chủ. E.g., Scaling server capacity prevents crash issues during peak player logins.
-- Detail: Ngưỡng tải tối đa về bộ nhớ và lưu lượng truy cập đồng thời mà cụm máy chủ xử lý ổn định.
-- Collocations: expand server capacity | reach server capacity
- announce /əˈnaʊns/ (verb): thông báo chính thức. E.g., Management will announce the updated schedule tomorrow morning.
-- Detail: Công bố công khai một quyết định, lịch trình hoặc tin tức quan trọng với nhân viên hoặc khách hàng.
-- Collocations: officially announce | announce the launch
- update /ˈʌp.deɪt/ (noun): bản cập nhật mới. E.g., Software engineers rolled out a critical security update.
-- Detail: Thông tin tình hình mới nhất hoặc bản cập nhật tính năng, bản vá an toàn cho hệ thống.
-- Collocations: status update | install an update

# GRAMMAR
- Bị động với động từ khuyết thiếu (will be granted)
-- Explanation: Cấu trúc "will be granted" nhấn mạnh đối tượng hoặc kết quả chịu tác động hơn là người thực hiện, rất chuẩn mực trong thông báo vận hành.
-- Example: Ten thousand selected testers will be granted early access next Friday to help us stress-test our multiplayer server capacity.
-- SentenceId: s_listen_toeic_q3_096_3
- Thì Tương lai đơn công bố kế hoạch (will earn)
-- Explanation: Dùng "will earn" để đưa ra cam kết hỗ trợ ngay lúc giao tiếp, công bố mốc vận hành tiếp theo hoặc nêu dự báo chắc chắn.
-- Example: Testers who submit detailed bug reports will earn an exclusive in-game cosmetic item upon official release.
-- SentenceId: s_listen_toeic_q3_096_4

# TRANSCRIPT
[00:00.00] Our studio team is thrilled to announce an update on launch milestones for our multiplayer game, Cyber Realm.
:: Việt: Đội ngũ phát triển game rất hào hứng thông báo cập nhật mới về lịch trình ra mắt tựa game Cyber Realm.
:: IPA: /ˈaʊər ˈstuːdiˌoʊ tiːm ɪz θrɪld tuː əˈnaʊns æn əpˈdeɪt ɑːn lɔːntʃ ˈmaɪlˌstoʊnz fɔːr ˈaʊər ˈmʌltiˌpleɪər ɡeɪm, ˈsaɪbər relm./

[00:07.80] Registration for our closed beta testing phase is now officially open on our community web portal starting today.
:: Việt: Việc đăng ký cho giai đoạn thử nghiệm closed beta của chúng tôi hiện đã chính thức mở trên cổng thông tin điện tử cộng đồng bắt đầu từ hôm nay.
:: IPA: /ˌredʒɪˈstreɪʃən fɔːr ˈaʊər kloʊzd ˈbeɪtə ˈtestɪŋ feɪz ɪz naʊ əˈfɪʃəli ˈoʊpən ɑːn ˈaʊər kəˈmjuːnəti web ˈpɔːrtəl ˈstɑːrtɪŋ təˈdeɪ./

[00:15.60] Ten thousand selected testers will be granted early access next Friday to help us stress-test our multiplayer server capacity.
:: Việt: 10.000 người thử nghiệm được chọn sẽ được trao quyền truy cập sớm vào Thứ Sáu tuần tới để giúp chúng tôi kiểm tra sức chịu tải của máy chủ nhiều người chơi.
:: IPA: /ten ˈθaʊzənd səˈlektɪd ˈtestərz wɪl biː ˈɡræntəd ˈɜːrli ˈækˌses nekst ˈfraɪdi tuː help ʌs stres test ˈaʊər ˈmʌltiˌpleɪər ˈsɜːrvər kəˈpæsəti./

[00:23.80] Testers who submit detailed bug reports will earn an exclusive in-game cosmetic item upon official release.
:: Việt: Những người thử nghiệm gửi báo cáo lỗi chi tiết sẽ nhận được một vật phẩm trang trí độc quyền trong game khi ra mắt chính thức.
:: IPA: /ˈtestərz huː səbˈmɪt dɪˈteɪld bʌɡ rɪˈpɔːrts wɪl ɜːrn æn ɪkˈskluːsɪv ɪn ɡeɪm kɑːzˈmetɪk ˈaɪtəm əˈpɑːn əˈfɪʃəl riˈliːs./

# QUIZ
Q1: How many selected testers will be granted early access to closed beta testing next Friday?
* [ ] 1,000
* [ ] 5,000
* [x] 10,000
* [ ] 50,000
-- Explanation: The development lead states: "Ten thousand selected testers will be granted early access."

Q2: What reward will testers receive if they submit detailed bug reports?
* [ ] A cash prize refund
* [ ] A free gaming console headset
* [ ] VIP access to the development office
* [x] An exclusive in-game cosmetic item upon official release
-- Explanation: The transcript explicitly states: "will earn an exclusive in-game cosmetic item upon official release."

Q3: How and when can players sign up for the Cyber Realm closed beta?
* [x] Starting today via the community web portal
* [ ] Beginning next Friday via in-game store invitations
* [ ] Until Sunday night through partner streaming channels
* [ ] Upon submitting hardware specs to customer support
-- Explanation: The speaker shares: "Registration for our closed beta testing phase is now officially open on our community web portal starting today."`;

export const LESSON_Q3_097_MD = `---
id: listen_toeic_q3_097
title: "Electronics Retail Store Extended Warranty Policy"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:29"
category: "TOEIC Part 4"
accent: "en-US"
tags: ["Retail", "Electronics", "Warranty"]
---

# VOCABULARY
- replacement /rɪˈpleɪs.mənt/ (noun): sản phẩm thay thế. E.g., Unrepairable devices qualify for an immediate store replacement.
-- Detail: Sản phẩm mới gửi đổi thay thế cho món hàng bị lỗi hoặc nhân sự kế nhiệm vị trí trống.
-- Collocations: free replacement | issue a replacement
- customer /ˈkʌs.tə.mɚ/ (noun): khách hàng. E.g., Prompt customer service builds strong brand loyalty.
-- Detail: Khách hàng trực tiếp tìm hiểu, mua sắm sản phẩm hoặc sử dụng dịch vụ tại cửa hàng.
-- Collocations: loyal customer | customer service
- service /ˈsɜːr.vɪs/ (noun): dịch vụ. E.g., Maintenance crews will restore elevator service before noon.
-- Detail: Chất lượng phục vụ khách hàng tại cửa hàng hay bữa ăn, hoặc dịch vụ bảo trì phương tiện định kỳ.
-- Collocations: customer service | out of service
- introduce /ˌɪn.trəˈduːs/ (verb): giới thiệu. E.g., Let me introduce myself to the whole group.
-- Detail: Giới thiệu tên tuổi hai người chưa quen biết nhau hoặc trình làng một dòng sản phẩm mới ra thị trường.
-- Collocations: introduce yourself | introduce a new feature

# GRAMMAR
- Bị động với động từ khuyết thiếu (will be provided)
-- Explanation: Cấu trúc "will be provided" nhấn mạnh đối tượng hoặc kết quả chịu tác động hơn là người thực hiện, rất chuẩn mực trong thông báo vận hành.
-- Example: If a defective product cannot be fixed within forty-eight hours, an immediate store replacement will be provided.
-- SentenceId: s_listen_toeic_q3_097_4
- Mệnh đề quan hệ xác định với "who"
-- Explanation: Từ nối "who" mở đầu mệnh đề phụ đứng ngay sau "Customers" nhằm làm rõ nhóm đối tượng hoặc địa điểm cụ thể đang nói đến.
-- Example: Customers who sign up for the three-year plan will receive free annual hardware checkups and priority repair service.
-- SentenceId: s_listen_toeic_q3_097_3

# TRANSCRIPT
[00:00.00] Megatech Electronics would like to introduce our upgraded warranty service desk for valued shoppers.
:: Việt: Hệ thống Điện máy Megatech xin trân trọng giới thiệu quầy dịch vụ bảo hành nâng cấp dành cho quý khách hàng.
:: IPA: /ˈmeɡətek ˌɪˌlekˈtrɑːnɪks wʊd laɪk tuː ˌɪntrəˈduːs ˈaʊər əpˈɡreɪdɪd ˈwɔːrənti ˈsɜːrvəs desk fɔːr ˈvæljud ˈʃɑːpərz./

[00:06.20] We are pleased to introduce our updated extended warranty protection plan for all home appliances and laptops.
:: Việt: Chúng tôi rất vui mừng giới thiệu chương trình bảo vệ bảo hành mở rộng đã được cập nhật cho tất cả các thiết bị gia dụng và máy tính xách tay.
:: IPA: /wiː ɑːr pliːzd tuː ˌɪntrəˈduːs ˈaʊər əpˈdeɪtɪd ɪkˈstendəd ˈwɔːrənti prəˈtekʃən plæn fɔːr ɔːl hoʊm əˈplaɪənsəz ənd ˈlæpˌtɑːps./

[00:13.60] Customers who sign up for the three-year plan will receive free annual hardware checkups and priority repair service.
:: Việt: Khách hàng đăng ký gói 3 năm sẽ nhận được các đợt kiểm tra phần cứng hàng năm miễn phí và dịch vụ sửa chữa ưu tiên.
:: IPA: /ˈkʌstəmərz huː saɪn ʌp fɔːr ðə ˈθriːˌjɪr plæn wɪl rəˈsiːv friː ˈænjuəl ˈhɑːrˌdwer ˈtʃeˌkʌps ənd praɪˈɔːrəti rɪˈper ˈsɜːrvəs./

[00:21.40] If a defective product cannot be fixed within forty-eight hours, an immediate store replacement will be provided.
:: Việt: Nếu một sản phẩm bị lỗi không thể sửa chữa trong vòng 48 giờ, một sản phẩm thay thế tại cửa hàng sẽ được cung cấp ngay lập tức.
:: IPA: /ɪf ə dɪˈfektɪv ˈprɑːdəkt ˈkænɑːt biː fɪkst wɪˈðɪn ˈfɔːrti eɪt ˈaʊərz, æn ˌɪˈmiːˌdiːət stɔːr rɪˈpleɪsmənt wɪl biː prəˈvaɪdɪd./

# QUIZ
Q1: What benefit is offered to customers who sign up for the three-year extended warranty plan?
* [ ] A 20% cash rebate
* [x] Free annual hardware checkups and priority repair service
* [ ] Free trade-in upgrades every year
* [ ] Complimentary home delivery
-- Explanation: The manager specifies that customers "will receive free annual hardware checkups and priority repair service."

Q2: What happens if a defective product cannot be fixed within 48 hours?
* [ ] The repair fee is doubled
* [ ] The warranty plan is canceled automatically
* [x] An immediate store replacement will be provided
* [ ] A gift card will be issued by email
-- Explanation: The transcript explicitly states: "an immediate store replacement will be provided."

Q3: Which products are covered by Megatech Electronics' updated extended warranty?
* [ ] Custom-built gaming servers and commercial printers
* [ ] Refurbished smartphones and audio accessories only
* [ ] Smart home security cameras and kitchen cookware
* [x] All home appliances and laptops
-- Explanation: The announcement states: "We are pleased to introduce our updated extended warranty protection plan for all home appliances and laptops."`;

export const LESSON_Q3_098_MD = `---
id: listen_toeic_q3_098
title: "Organic Agriculture Farm Certification Audit"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:30"
category: "TOEIC Part 4"
accent: "en-US"
tags: ["Agriculture", "Organic", "Certification"]
---

# VOCABULARY
- compliance /kəmˈplaɪ.əns/ (noun): sự tuân thủ tiêu chuẩn. E.g., Soil testing verified full compliance with national organic criteria.
-- Detail: Mức độ tuân thủ nghiêm túc các quy định pháp luật, tiêu chuẩn bảo mật và nội quy an toàn lao động.
-- Collocations: strict compliance | compliance officer
- regional /ˈriː.dʒən.əl/ (adj): thuộc khu vực, vùng. E.g., Our regional distribution warehouse supplies twelve nearby stores.
-- Detail: Phạm vi phục vụ theo từng vùng địa lý hoặc văn phòng điều phối cấp khu vực.
-- Collocations: regional hub | regional manager
- announcement /əˈnaʊns.mənt/ (noun): thông báo. E.g., Everyone listened carefully to the safety announcement.
-- Detail: Lời thông báo hoặc bản tin chính thức truyền đạt thông tin cần lưu ý tới toàn bộ mọi người.
-- Collocations: make an announcement | public announcement
- department /dɪˈpɑːrt.mənt/ (noun): phòng ban, bộ phận. E.g., Every department submitted its annual equipment budget.
-- Detail: Phòng ban chuyên môn phụ trách từng mảng như tài chính, nhân sự, bán hàng trong doanh nghiệp.
-- Collocations: sales department | head of department

# GRAMMAR
- Thì Hiện tại hoàn thành (have remained)
-- Explanation: Cụm "have remained" kết nối hành động đã hoàn tất hoặc mới diễn ra với tác động và kết quả hiện hữu ngay tại thời điểm nói.
-- Example: Certified inspectors will verify that all crop fields have remained completely free of prohibited synthetic chemicals for three years.
-- SentenceId: s_listen_toeic_q3_098_3
- Mệnh đề quan hệ xác định với "who"
-- Explanation: Từ nối "who" mở đầu mệnh đề phụ đứng ngay sau "Growers" nhằm làm rõ nhóm đối tượng hoặc địa điểm cụ thể đang nói đến.
-- Example: Growers who pass the inspection audit will receive their official organic certificate renewal before October 31st.
-- SentenceId: s_listen_toeic_q3_098_4

# TRANSCRIPT
[00:00.00] Regional growers can review this season's organic audit announcement from the Department of Standards and Compliance.
:: Việt: Các nông trại trong khu vực vui lòng xem thông báo đánh giá hữu cơ mùa này từ Cục Tiêu chuẩn và Tuân thủ.
:: IPA: /ˈriːdʒənəl ˈɡroʊərz kæn ˌriːˈvjuː ðɪs ˈsiːzənz ɔːrˈɡænɪk ˈɔːdɪt əˈnaʊnsmənt frʌm ðə dɪˈpɑːrtmənt ʌv ˈstændərdz ənd kəmˈplaɪəns./

[00:07.00] Annual soil and crop inspections for farms applying for organic renewal will take place throughout next month.
:: Việt: Các cuộc kiểm tra đất và cây trồng hàng năm cho các trang trại nộp đơn xin gia hạn chứng nhận hữu cơ sẽ diễn ra trong suốt tháng tới.
:: IPA: /ˈænjuəl sɔɪl ənd krɑːp ˌɪnˈspekʃənz fɔːr fɑːrmz əˈplaɪɪŋ fɔːr ɔːrˈɡænɪk rɪˈnuːəl wɪl teɪk pleɪs θruˈaʊt nekst mʌnθ./

[00:14.40] Certified inspectors will verify that all crop fields have remained completely free of prohibited synthetic chemicals for three years.
:: Việt: Các thanh tra viên được chứng nhận sẽ xác minh rằng tất cả các cánh đồng trồng trọt đã hoàn toàn không sử dụng hóa chất tổng hợp bị cấm trong ba năm.
:: IPA: /ˈsɜːrtəˌfaɪd ˌɪnˈspektərz wɪl ˈverəˌfaɪ ðæt ɔːl krɑːp fiːldz hæv rɪˈmeɪnd kəmˈpliːtli friː ʌv proʊˈhɪbətəd sɪnˈθetɪk ˈkemɪkəlz fɔːr θriː jɪrz./

[00:22.60] Growers who pass the inspection audit will receive their official organic certificate renewal before October 31st.
:: Việt: Những người trồng trọt vượt qua kỳ kiểm tra sẽ nhận được giấy gia hạn chứng nhận hữu cơ chính thức trước ngày 31 tháng 10.
:: IPA: /ˈɡroʊərz huː pæs ði ˌɪnˈspekʃən ˈɔːdɪt wɪl rəˈsiːv ðer əˈfɪʃəl ɔːrˈɡænɪk sərˈtɪfɪkət rɪˈnuːəl bɪˈfɔːr ɑːkˈtoʊbər ˈθɜːrˌdiː fɜːrst./

# QUIZ
Q1: For how many years must crop fields remain free of synthetic chemicals to qualify for organic renewal?
* [x] Three years
* [ ] One year
* [ ] Two years
* [ ] Five years
-- Explanation: The director specifies that fields must have "remained completely free of prohibited synthetic chemicals for three years."

Q2: When will growers who pass the inspection receive their certificate renewal?
* [ ] Before the end of this week
* [x] Before October 31st
* [ ] By mid-September
* [ ] By early next year
-- Explanation: The transcript explicitly states: "will receive their official organic certificate renewal before October 31st."

Q3: When will certified inspectors visit farms applying for organic certification renewal?
* [ ] Immediately following October 31st harvest totals
* [ ] During the first two weeks of September
* [x] Throughout next month
* [ ] Quarterly across the upcoming growing season
-- Explanation: The speaker states: "Annual soil and crop inspections for farms applying for organic renewal will take place throughout next month."`;

export const LESSON_Q3_099_MD = `---
id: listen_toeic_q3_099
title: "Intermodal Freight Transport & Railway Terminal Scheduling"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:29"
category: "TOEIC Part 4"
accent: "en-US"
tags: ["Logistics", "Transport", "Freight"]
---

# VOCABULARY
- intermodal /ˌɪn.t̬ɚˈmoʊ.dəl/ (adj): vận tải đa phương thức. E.g., Intermodal freight shipping reduces overall transport costs and transit time.
-- Detail: Vận tải sử dụng kết hợp nhiều phương thức tàu biển, đường sắt và xe tải trên cùng một container chuẩn.
-- Collocations: intermodal freight | intermodal hub
- transfer /trænsˈfɝː/ (noun / verb): sự trung chuyển hàng hóa. E.g., Container transfer from ship to rail takes approximately two hours.
-- Detail: Quá trình chuyển tiếp chuyến bay, chuyển tiền ngân hàng hoặc luân chuyển kiện hàng giữa các kho.
-- Collocations: bank transfer | airport transfer
- shipping /ˈʃɪp.ɪŋ/ (noun): vận chuyển hàng hóa. E.g., Please double-check customs invoices before international shipping.
-- Detail: Hoạt động vận chuyển giao hàng đường bộ, đường biển hoặc cước phí giao hàng tính trên đơn.
-- Collocations: free shipping | shipping address
- clients /ˈklaɪ.ənts/ (noun): khách hàng (dịch vụ chuyên nghiệp). E.g., Our consulting team meets international clients every Tuesday.
-- Detail: Tập khách hàng hoặc doanh nghiệp ký hợp đồng sử dụng dịch vụ chuyên sâu dài hạn.
-- Collocations: corporate clients | retain clients

# GRAMMAR
- Thì Hiện tại hoàn thành (has released)
-- Explanation: Cụm "has released" kết nối hành động đã hoàn tất hoặc mới diễn ra với tác động và kết quả hiện hữu ngay tại thời điểm nói.
-- Example: Pacific Rail and Intermodal Logistics Services has released a capacity update for regional shipping clients.
-- SentenceId: s_listen_toeic_q3_099_1
- Giới từ chỉ mức độ / khung thời gian (in under ninety minutes)
-- Explanation: Cụm giới từ "in under ninety minutes..." diễn đạt chính xác mức chênh lệch giảm bớt ("by + số lượng") hoặc thời hạn hoàn thành ngắn kỷ lục ("in under...").
-- Example: Automated gantry cranes now transfer shipping containers directly from cargo vessels onto freight trains in under ninety minutes.
-- SentenceId: s_listen_toeic_q3_099_3

# TRANSCRIPT
[00:00.00] Pacific Rail and Intermodal Logistics Services has released a capacity update for regional shipping clients.
:: Việt: Công ty Đường sắt Thái Bình Dương và Logistics Đa phương thức xin cập nhật năng lực vận tải tới quý khách hàng.
:: IPA: /pəˈsɪfɪk reɪl ənd ˌɪntərˈmoʊdəl ləˈdʒɪstɪks ˈsɜːrvəsəz hæz riˈliːst ə kəˈpæsəti əpˈdeɪt fɔːr ˈriːdʒənəl ˈʃɪpɪŋ ˈklaɪənts./

[00:06.60] Our expanded intermodal transfer terminal at Berth 5 is now fully operational for sea-to-rail cargo transfers.
:: Việt: Bến trung chuyển đa phương thức mở rộng của chúng tôi tại Bến 5 hiện đã đi vào hoạt động hoàn toàn cho việc chuyển giao hàng hóa từ đường biển sang đường sắt.
:: IPA: /ˈaʊər ɪkˈspændəd ˌɪntərˈmoʊdəl trænˈsfɜːr ˈtɜːrmənəl æt bɜːrθ faɪv ɪz naʊ ˈfʊli ˌɑːpərˈeɪʃənəl fɔːr siː tuː reɪl ˈkɑːrˌɡoʊ trænˈsfɜːrz./

[00:13.60] Automated gantry cranes now transfer shipping containers directly from cargo vessels onto freight trains in under ninety minutes.
:: Việt: Cần cẩu giàn tự động giờ đây chuyển các container hàng trực tiếp từ tàu chở hàng lên tàu hỏa chở hàng trong chưa đầy 90 phút.
:: IPA: /ˈɔːtəˌmeɪtɪd ˈɡæntri kreɪnz naʊ trænˈsfɜːr ˈʃɪpɪŋ kənˈteɪnərz dərˈektli frʌm ˈkɑːrˌɡoʊ ˈvesəlz ˈɑːntu freɪt treɪnz ɪn ˈʌndər ˈnaɪnti ˈmɪnəts./

[00:21.40] This seamless intermodal route cuts total transit time to inland distribution hubs by two full business days.
:: Việt: Tuyến đường đa phương thức liền mạch này giúp cắt giảm tổng thời gian di chuyển đến các trung tâm phân phối nội địa đi hai ngày làm việc trọn vẹn.
:: IPA: /ðɪs ˈsiːmləs ˌɪntərˈmoʊdəl ruːt kʌts ˈtoʊtəl ˈtrænzɪt taɪm tuː ˈɪnˌlænd ˌdɪstrəˈbjuːʃən hʌbz baɪ tuː fʊl ˈbɪznəs deɪz./

# QUIZ
Q1: How quickly can automated gantry cranes transfer containers from ships to freight trains at Berth 5?
* [ ] In under 30 minutes
* [ ] In under 60 minutes
* [ ] In under three hours
* [x] In under 90 minutes
-- Explanation: The operations manager states: "transfer shipping containers directly... in under ninety minutes."

Q2: By how much does the new intermodal route reduce transit time to inland distribution hubs?
* [x] By two full business days
* [ ] By 12 hours
* [ ] By one business day
* [ ] By one full week
-- Explanation: The transcript explicitly states: "cuts total transit time to inland distribution hubs by two full business days."

Q3: Where is the newly expanded sea-to-rail intermodal transfer terminal situated?
* [ ] At the southern inland freight yard
* [x] At Berth 5
* [ ] Adjacent to Gate 12
* [ ] Inside Terminal 3
-- Explanation: The speaker announces: "Our expanded intermodal transfer terminal at Berth 5 is now fully operational for sea-to-rail cargo transfers."`;

export const LESSON_Q3_100_MD = `---
id: listen_toeic_q3_100
title: "Corporate Legal Contract Review & Nondisclosure Agreements"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:28"
category: "TOEIC Part 4"
accent: "en-US"
tags: ["Legal", "Corporate", "Contract"]
---

# VOCABULARY
- Nondisclosure Agreement (NDA) /ˌnɑːn.dɪˈskloʊ.ʒɚ əˈɡriː.mənt/ (noun): thỏa thuận bảo mật thông tin. E.g., External contractors must sign a binding nondisclosure agreement before starting work.
-- Detail: Hợp đồng cam kết bảo mật thông tin bí mật kinh doanh ký kết trước khi đàm phán hoặc hợp tác.
-- Collocations: sign an NDA | mutual nondisclosure agreement
- department /dɪˈpɑːrt.mənt/ (noun): phòng ban, bộ phận. E.g., Every department submitted its annual equipment budget.
-- Detail: Phòng ban chuyên môn phụ trách từng mảng như tài chính, nhân sự, bán hàng trong doanh nghiệp.
-- Collocations: sales department | head of department
- compliance /kəmˈplaɪ.əns/ (noun): sự tuân thủ quy định. E.g., Annual audits confirm strict compliance with safety regulations.
-- Detail: Mức độ tuân thủ nghiêm túc các quy định pháp luật, tiêu chuẩn bảo mật và nội quy an toàn lao động.
-- Collocations: strict compliance | compliance officer
- portal /ˈpɔːr.təl/ (noun): cổng thông tin. E.g., You can access your training materials via the staff portal.
-- Detail: Cổng thông tin điện tử tập trung giúp nhân viên, bệnh nhân hoặc khách hàng tự tra cứu hồ sơ.
-- Collocations: patient portal | supplier portal

# GRAMMAR
- Bị động với động từ khuyết thiếu (must be submitted)
-- Explanation: Cấu trúc "must be submitted" nhấn mạnh đối tượng hoặc kết quả chịu tác động hơn là người thực hiện, rất chuẩn mực trong thông báo vận hành.
-- Example: Any customized contract modifications must be submitted to our legal counsel team at least three business days prior to signing.
-- SentenceId: s_listen_toeic_q3_100_4
- Danh động từ V-ing sau giới từ (before receiving)
-- Explanation: Sau giới từ trong cụm "before receiving", động từ chuyển sang dạng V-ing để đóng vai trò như một danh từ chỉ hành động.
-- Example: All third-party vendors and external consultants must execute a standard mutual Nondisclosure Agreement before receiving proprietary project data.
-- SentenceId: s_listen_toeic_q3_100_2

# TRANSCRIPT
[00:00.00] Department managers must review this legal compliance reminder regarding corporate partnership contracts.
:: Việt: Các trưởng bộ phận vui lòng xem nhắc nhở tuân thủ pháp chế bắt buộc về hợp đồng đối tác doanh nghiệp.
:: IPA: /dɪˈpɑːrtmənt ˈmænədʒərz mʌst ˌriːˈvjuː ðɪs ˈliːɡəl kəmˈplaɪəns riˈmaɪndər rɪˈɡɑːrdɪŋ ˈkɔːrpərət ˈpɑːrtnərˌʃɪp ˈkɑːnˌtrækts./

[00:05.40] All third-party vendors and external consultants must execute a standard mutual Nondisclosure Agreement before receiving proprietary project data.
:: Việt: Tất cả các nhà cung cấp bên thứ ba và cố vấn bên ngoài phải ký một Thỏa thuận Bảo mật Thông tin song phương tiêu chuẩn trước khi nhận dữ liệu dự án độc quyền.
:: IPA: /ɔːl θɜːrd ˈpɑːrti ˈvendərz ənd ɪkˈstɜːrnəl kənˈsʌltənts mʌst ˈeksəˌkjuːt ə ˈstændərd ˈmjuːtʃuəl ˌnɑːndɪsˈkloʊʒər əˈɡriːmənt bɪˈfɔːr rəˈsiːvɪŋ prəˈpraɪəˌteri ˈprɑːdʒekt ˈdeɪtə./

[00:13.20] Standard approved NDA templates are readily downloadable from the internal corporate legal portal.
:: Việt: Các mẫu NDA tiêu chuẩn đã được phê duyệt có thể dễ dàng tải xuống từ cổng thông tin pháp lý doanh nghiệp nội bộ.
:: IPA: /ˈstændərd əˈpruːvd ˌen diː ˈeɪ ˈtempləts ɑːr ˈredəli ˌdaʊnˈloʊdəbəl frʌm ði ˌɪnˈtɜːrnəl ˈkɔːrpərət ˈliːɡəl ˈpɔːrtəl./

[00:19.00] Any customized contract modifications must be submitted to our legal counsel team at least three business days prior to signing.
:: Việt: Bất kỳ sự sửa đổi hợp đồng tùy chỉnh nào cũng phải được nộp cho đội ngũ cố vấn pháp lý của chúng tôi ít nhất ba ngày làm việc trước khi ký.
:: IPA: /ˈeni ˈkʌstəˌmaɪzd ˈkɑːnˌtrækt ˌmɑːdəfəˈkeɪʃənz mʌst biː səbˈmɪtɪd tuː ˈaʊər ˈliːɡəl ˈkaʊnsəl tiːm æt liːst θriː ˈbɪznəs deɪz ˈpraɪər tuː ˈsaɪnɪŋ./

# QUIZ
Q1: What document must third-party vendors sign before receiving proprietary project data?
* [ ] A commercial credit application
* [ ] A equipment purchase agreement
* [x] A standard mutual Nondisclosure Agreement (NDA)
* [ ] A site access security clearance form
-- Explanation: The legal counsel specifies that vendors "must execute a standard mutual Nondisclosure Agreement."

Q2: How far in advance must customized contract modifications be submitted to the legal team?
* [ ] At least 24 hours
* [ ] At least two business days
* [ ] At least one week
* [x] At least three business days
-- Explanation: The transcript explicitly states: "must be submitted to our legal counsel team at least three business days prior to signing."

Q3: Where can managers download standard approved NDA templates?
* [x] From the internal corporate legal portal
* [ ] From the vendor registration packet in reception
* [ ] From the quarterly compliance bulletin on email
* [ ] From external municipal business registries
-- Explanation: The legal reminder says: "Standard approved NDA templates are readily downloadable from the internal corporate legal portal."`;

export const LESSON_Q3_101_MD = `---
id: listen_toeic_q3_101
title: "Hotel Housekeeping Quality Audit & Room Inspections"
audio_url: "tts://en-US"
level: "Intermediate"
duration: "00:30"
category: "TOEIC Part 4"
accent: "en-US"
tags: ["Hospitality", "Hotel", "Housekeeping"]
---

# VOCABULARY
- housekeeping /ˈhaʊsˌkiː.pɪŋ/ (noun): bộ phận buồng phòng. E.g., The housekeeping team cleans and inspects over two hundred guest rooms daily.
-- Detail: Bộ phận dọn dẹp buồng phòng tại khách sạn hoặc các công việc giữ gìn vệ sinh trong gia đình.
-- Collocations: call housekeeping | housekeeping team
- operational /ˌɑː.pəˈreɪ.ʃən.əl/ (adj): thuộc vận hành, đang hoạt động. E.g., All safety procedures remain strictly operational during maintenance.
-- Detail: Thuộc về quy trình vận hành thực tế hằng ngày hoặc thiết bị đã sẵn sàng đi vào hoạt động.
-- Collocations: fully operational | operational cost
- schedule /ˈskedʒ.uːl/ (noun): lịch trình, thời gian biểu. E.g., Teams stayed strictly on schedule throughout the building renovation.
-- Detail: Thời gian biểu phân chia giờ giấc làm việc, tàu chạy hoặc lịch họp cụ thể trong tuần.
-- Collocations: stay on schedule | tight schedule
- scheduled /ˈskedʒ.uːld/ (adj): được lên lịch trình. E.g., System maintenance is scheduled between midnight and two o clock.
-- Detail: Đã được lên lịch cố định trước trong hệ thống và thông báo tới các bên liên quan.
-- Collocations: scheduled departure | scheduled check-up

# GRAMMAR
- Bị động với động từ khuyết thiếu (must be sanitized)
-- Explanation: Cấu trúc "must be sanitized" nhấn mạnh đối tượng hoặc kết quả chịu tác động hơn là người thực hiện, rất chuẩn mực trong thông báo vận hành.
-- Example: We have over one hundred and fifty guest checkouts scheduled, and all rooms must be sanitized and restocked before 2 PM check-in.
-- SentenceId: s_listen_toeic_q3_101_2
- Động từ khuyết thiếu chỉ nghĩa vụ / lời khuyên (should)
-- Explanation: Cụm "should review" dùng "should" để nêu khuyến nghị hợp lý, nhắc nhở quy định bắt buộc hoặc bày tỏ nhu cầu cần thiết.
-- Example: Every housekeeping supervisor should review today's operational turnaround plan ahead of our peak checkout rush.
-- SentenceId: s_listen_toeic_q3_101_1

# TRANSCRIPT
[00:00.00] Every housekeeping supervisor should review today's operational turnaround plan ahead of our peak checkout rush.
:: Việt: Các giám sát buồng phòng vui lòng nắm rõ kế hoạch vận hành dọn phòng xoay vòng cho đợt cao điểm hôm nay.
:: IPA: /ˈevəri ˈhaʊˌskiːpɪŋ ˈsuːpərˌvaɪzər ʃʊd ˌriːˈvjuː təˈdeɪz ˌɑːpərˈeɪʃənəl ˈtɜːrnəˌraʊnd plæn əˈhed ʌv ˈaʊər piːk ˈtʃeˌkaʊt rʌʃ./

[00:06.60] We have over one hundred and fifty guest checkouts scheduled, and all rooms must be sanitized and restocked before 2 PM check-in.
:: Việt: Chúng ta có hơn 150 lượt trả phòng được lên lịch, và tất cả các phòng phải được khử trùng và bổ sung đồ dùng trước giờ nhận phòng 2 giờ chiều.
:: IPA: /wiː hæv ˈoʊvər wʌn ˈhʌndrəd ənd ˈfɪfti ɡest ˈtʃeˌkaʊts ˈskedʒʊld, ənd ɔːl ruːmz mʌst biː ˈsænɪˌtaɪzd ənd riˈstɑːkt bɪˈfɔːr tuː ˌpiː ˈem tʃek ɪn./

[00:16.00] Floor supervisors will conduct random quality inspections across all floors to ensure international cleanliness standards.
:: Việt: Các giám sát viên tầng sẽ tiến hành kiểm tra chất lượng ngẫu nhiên trên tất cả các tầng để đảm bảo các tiêu chuẩn vệ sinh quốc tế.
:: IPA: /flɔːr ˌsuːpərˈvaɪzərz wɪl ˈkɑːndəkt ˈrændəm ˈkwɑːləti ˌɪnˈspekʃənz əˈkrɔːs ɔːl flɔːrz tuː enˈʃʊr ˌɪntərˈnæʃənəl ˈklenlinɪs ˈstændərdz./

[00:22.60] Housekeeping attendants who achieve a top rating this week will receive a fifty dollar performance voucher.
:: Việt: Nhân viên buồng phòng đạt được đánh giá hàng đầu trong tuần này sẽ nhận được một phiếu quà tặng hiệu năng 50 đô la.
:: IPA: /ˈhaʊˌskiːpɪŋ əˈtendənts huː əˈtʃiːv ə tɑːp ˈreɪtɪŋ ðɪs wiːk wɪl rəˈsiːv ə ˈfɪfti ˈdɑːlər pərˈfɔːrməns ˈvaʊtʃər./

# QUIZ
Q1: By what time must all guest rooms be sanitized and restocked for check-in?
* [ ] By 11 AM
* [x] Before 2 PM check-in
* [ ] By 12 PM
* [ ] By 4 PM
-- Explanation: The executive housekeeper specifies that "all rooms must be sanitized and restocked before 2 PM check-in."

Q2: Who will conduct random quality inspections across all floors?
* [ ] Front desk managers
* [ ] Hotel guests
* [x] Floor supervisors
* [ ] External health auditors
-- Explanation: The transcript explicitly mentions: "Floor supervisors will conduct random quality inspections across all floors."

Q3: How many guest checkouts is the housekeeping team preparing for today?
* [ ] Nearly seventy-five rooms
* [ ] Just under one hundred suites
* [ ] Around one hundred twenty rooms
* [x] Over one hundred and fifty checkouts
-- Explanation: The brief begins: "We have over one hundred and fifty guest checkouts scheduled, and all rooms must be sanitized and restocked before 2 PM check-in."`;

const RAW_LESSONS_DATA: ListeningLesson[] = [
  ...CURATED_LEVEL_LESSONS,
  parseListeningMarkdown(LESSON_1_MD),
  parseListeningMarkdown(LESSON_2_MD),
  parseListeningMarkdown(LESSON_3_MD),
  parseListeningMarkdown(LESSON_Q3_MD),
  parseListeningMarkdown(LESSON_Q3_002_MD),
  parseListeningMarkdown(LESSON_Q3_003_MD),
  parseListeningMarkdown(LESSON_Q3_004_MD),
  parseListeningMarkdown(LESSON_Q3_005_MD),
  parseListeningMarkdown(LESSON_Q3_006_MD),
  parseListeningMarkdown(LESSON_Q3_007_MD),
  parseListeningMarkdown(LESSON_Q3_008_MD),
  parseListeningMarkdown(LESSON_Q3_009_MD),
  parseListeningMarkdown(LESSON_Q3_010_MD),
  parseListeningMarkdown(LESSON_Q3_011_MD),
  parseListeningMarkdown(LESSON_Q3_012_MD),
  parseListeningMarkdown(LESSON_Q3_013_MD),
  parseListeningMarkdown(LESSON_Q3_014_MD),
  parseListeningMarkdown(LESSON_Q3_015_MD),
  parseListeningMarkdown(LESSON_Q3_016_MD),
  parseListeningMarkdown(LESSON_Q3_017_MD),
  parseListeningMarkdown(LESSON_Q3_018_MD),
  parseListeningMarkdown(LESSON_Q3_019_MD),
  parseListeningMarkdown(LESSON_Q3_020_MD),
  parseListeningMarkdown(LESSON_Q3_021_MD),
  parseListeningMarkdown(LESSON_Q3_022_MD),
  parseListeningMarkdown(LESSON_Q3_023_MD),
  parseListeningMarkdown(LESSON_Q3_024_MD),
  parseListeningMarkdown(LESSON_Q3_025_MD),
  parseListeningMarkdown(LESSON_Q3_026_MD),
  parseListeningMarkdown(LESSON_Q3_027_MD),
  parseListeningMarkdown(LESSON_Q3_028_MD),
  parseListeningMarkdown(LESSON_Q3_029_MD),
  parseListeningMarkdown(LESSON_Q3_030_MD),
  parseListeningMarkdown(LESSON_Q3_031_MD),
  parseListeningMarkdown(LESSON_Q3_032_MD),
  parseListeningMarkdown(LESSON_Q3_033_MD),
  parseListeningMarkdown(LESSON_Q3_034_MD),
  parseListeningMarkdown(LESSON_Q3_035_MD),
  parseListeningMarkdown(LESSON_Q3_036_MD),
  parseListeningMarkdown(LESSON_Q3_037_MD),
  parseListeningMarkdown(LESSON_Q3_038_MD),
  parseListeningMarkdown(LESSON_Q3_039_MD),
  parseListeningMarkdown(LESSON_Q3_040_MD),
  parseListeningMarkdown(LESSON_Q3_041_MD),
  parseListeningMarkdown(LESSON_Q3_042_MD),
  parseListeningMarkdown(LESSON_Q3_043_MD),
  parseListeningMarkdown(LESSON_Q3_044_MD),
  parseListeningMarkdown(LESSON_Q3_045_MD),
  parseListeningMarkdown(LESSON_Q3_046_MD),
  parseListeningMarkdown(LESSON_Q3_047_MD),
  parseListeningMarkdown(LESSON_Q3_048_MD),
  parseListeningMarkdown(LESSON_Q3_049_MD),
  parseListeningMarkdown(LESSON_Q3_050_MD),
  parseListeningMarkdown(LESSON_Q3_051_MD),
  parseListeningMarkdown(LESSON_Q3_052_MD),
  parseListeningMarkdown(LESSON_Q3_053_MD),
  parseListeningMarkdown(LESSON_Q3_054_MD),
  parseListeningMarkdown(LESSON_Q3_055_MD),
  parseListeningMarkdown(LESSON_Q3_056_MD),
  parseListeningMarkdown(LESSON_Q3_057_MD),
  parseListeningMarkdown(LESSON_Q3_058_MD),
  parseListeningMarkdown(LESSON_Q3_059_MD),
  parseListeningMarkdown(LESSON_Q3_060_MD),
  parseListeningMarkdown(LESSON_Q3_061_MD),
  parseListeningMarkdown(LESSON_Q3_062_MD),
  parseListeningMarkdown(LESSON_Q3_063_MD),
  parseListeningMarkdown(LESSON_Q3_064_MD),
  parseListeningMarkdown(LESSON_Q3_065_MD),
  parseListeningMarkdown(LESSON_Q3_066_MD),
  parseListeningMarkdown(LESSON_Q3_067_MD),
  parseListeningMarkdown(LESSON_Q3_068_MD),
  parseListeningMarkdown(LESSON_Q3_069_MD),
  parseListeningMarkdown(LESSON_Q3_070_MD),
  parseListeningMarkdown(LESSON_Q3_071_MD),
  parseListeningMarkdown(LESSON_Q3_072_MD),
  parseListeningMarkdown(LESSON_Q3_073_MD),
  parseListeningMarkdown(LESSON_Q3_074_MD),
  parseListeningMarkdown(LESSON_Q3_075_MD),
  parseListeningMarkdown(LESSON_Q3_076_MD),
  parseListeningMarkdown(LESSON_Q3_077_MD),
  parseListeningMarkdown(LESSON_Q3_078_MD),
  parseListeningMarkdown(LESSON_Q3_079_MD),
  parseListeningMarkdown(LESSON_Q3_080_MD),
  parseListeningMarkdown(LESSON_Q3_081_MD),
  parseListeningMarkdown(LESSON_Q3_082_MD),
  parseListeningMarkdown(LESSON_Q3_083_MD),
  parseListeningMarkdown(LESSON_Q3_084_MD),
  parseListeningMarkdown(LESSON_Q3_085_MD),
  parseListeningMarkdown(LESSON_Q3_086_MD),
  parseListeningMarkdown(LESSON_Q3_087_MD),
  parseListeningMarkdown(LESSON_Q3_088_MD),
  parseListeningMarkdown(LESSON_Q3_089_MD),
  parseListeningMarkdown(LESSON_Q3_090_MD),
  parseListeningMarkdown(LESSON_Q3_091_MD),
  parseListeningMarkdown(LESSON_Q3_092_MD),
  parseListeningMarkdown(LESSON_Q3_093_MD),
  parseListeningMarkdown(LESSON_Q3_094_MD),
  parseListeningMarkdown(LESSON_Q3_095_MD),
  parseListeningMarkdown(LESSON_Q3_096_MD),
  parseListeningMarkdown(LESSON_Q3_097_MD),
  parseListeningMarkdown(LESSON_Q3_098_MD),
  parseListeningMarkdown(LESSON_Q3_099_MD),
  parseListeningMarkdown(LESSON_Q3_100_MD),
  parseListeningMarkdown(LESSON_Q3_101_MD),
  ...EXTENDED_SHADOWING_LESSONS,
  ...ROADMAP_CURATED_AUDIO_LESSONS,
  ...DAILY_LIFE_CONVERSATIONS,
  ...DAILY_LIFE_NEW_LESSONS.map(buildDailyLifeLesson),
  ...BALANCED_TOPIC_LESSONS,
];

export const MOCK_LESSONS_DATA: ListeningLesson[] = ensureExtendedLessons(RAW_LESSONS_DATA);
