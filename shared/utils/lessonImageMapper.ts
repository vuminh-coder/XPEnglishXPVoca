// High-resolution Topic & Unique Non-Repeating Lesson Cover Image Mapper for XP English Lessons

export interface TopicImageDef {
  categoryKey: string;
  name: string;
  imageUrl: string;
  gradient: string;
}

// 70+ Completely Unique Unsplash Photo Assets
export const UNIQUE_UNSPLASH_PHOTOS = [
  "https://images.unsplash.com/photo-1530521954074-e64f6810b32d?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1519003722824-194d4455a60c?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1596526131083-e8c633c948d2?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1507668077129-56e32842fceb?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1532938911079-1b06ac7ceec7?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1551836022-4c4c79ecde51?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1571260899304-425eee4c7efc?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1516321497487-e288fb19713f?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1432821596592-e2c18b78144f?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1499951360447-b19be8fe80f5?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1531545514256-b1400bc00f31?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1559136555-9303baea8ebd?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1568992687947-868a62a9f521?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1573164713988-8665fc963095?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1573497019236-17f8177b81e8?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1573497491208-6b1acb260507?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1573497620053-ea5300f94f21?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?auto=format&fit=crop&w=600&q=80"
];

const TOPIC_PHOTO_POOLS: Record<string, string[]> = {
  travel_airport: [
    "https://images.unsplash.com/photo-1530521954074-e64f6810b32d?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1519003722824-194d4455a60c?auto=format&fit=crop&w=600&q=80",
  ],
  food_dining: [
    "https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=600&q=80",
  ],
  healthcare: [
    "https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1532938911079-1b06ac7ceec7?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&w=600&q=80",
  ],
  technology: [
    "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?auto=format&fit=crop&w=600&q=80",
  ],
  science_nature: [
    "https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1507668077129-56e32842fceb?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=600&q=80",
  ],
  finance_shopping: [
    "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=600&q=80",
  ],
  entertainment_movies: [
    "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=600&q=80",
  ],
  education_academic: [
    "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1571260899304-425eee4c7efc?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=600&q=80",
  ],
  daily_conversation: [
    "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1432821596592-e2c18b78144f?auto=format&fit=crop&w=600&q=80",
  ],
  business_office: [
    "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=600&q=80",
  ],
};

const TOPIC_MATCHERS: Array<{ poolKey: keyof typeof TOPIC_PHOTO_POOLS; pattern: RegExp }> = [
  {
    poolKey: "travel_airport",
    pattern: /\b(?:airport|aviation|flight|captain|airline|hotel|reception|hospitality|travel|directions|train|boarding|passport|luggage|tourism)\b/i,
  },
  {
    poolKey: "food_dining",
    pattern: /\b(?:food|dining|restaurant|cafe|café|coffee|breakfast|lunch|dinner|cooking|kitchen|recipe|bakery|grocery|chef|cuisine)\b|ẩm thực|nhà hàng/i,
  },
  {
    poolKey: "healthcare",
    pattern: /\b(?:health|healthcare|medical|medicine|doctor|hospital|clinic|patient|pharma|wellness|fitness|sleep|mental)\b/i,
  },
  {
    poolKey: "technology",
    pattern: /\b(?:ai|it|tech|technology|software|cloud|engineering|developer|programming|coding|security|cyber|robotics|digital|telecom|ui\/ux|data)\b|công nghệ/i,
  },
  {
    poolKey: "science_nature",
    pattern: /\b(?:science|nature|environment|climate|energy|renewable|sustainability|planet|earth|space|biology|physics|weather|animals|pets|agriculture|ocean|ecology)\b|khoa học|thiên nhiên|trái đất/i,
  },
  {
    poolKey: "finance_shopping",
    pattern: /\b(?:finance|financial|banking|bank|investment|investing|wealth|money|corporate finance|m&a|accounting|budget|shopping|store|retail|deals|clothes|fashion|real estate)\b|tài chính|đầu tư/i,
  },
  {
    poolKey: "entertainment_movies",
    pattern: /\b(?:movie|movies|cinema|film|sitcom|animation|pixar|disney|romance|entertainment|media|music|theater|sports|comedy|drama)\b|phim|hoạt hình|hài kịch/i,
  },
  {
    poolKey: "education_academic",
    pattern: /\b(?:education|academic|school|university|college|edtech|ielts|ted-ed|ted|lecture|research|study|library|student|campus|language|bilingual)\b|thuyết trình|tư duy sâu/i,
  },
  {
    poolKey: "daily_conversation",
    pattern: /\b(?:daily|lifestyle|family|home|routine|conversation|conversations|emotions|bbc 6 minute|culture|stories)\b|giao tiếp|đời thực|hàng ngày|văn hóa/i,
  },
  {
    poolKey: "business_office",
    pattern: /\b(?:business|office|career|corporate|interview|recruitment|hr|meeting|marketing|sales|startup|startups|leadership|management|logistics|shipping|maritime|legal|construction|manufacturing|automotive|pr|communications|toeic)\b|sự nghiệp|phỏng vấn|công sở/i,
  },
];

function selectTopicPhotoPool(lesson: {
  title?: string;
  category?: string;
  tags?: string[];
}): string[] {
  const signals = [
    ...(Array.isArray(lesson.tags) ? lesson.tags : []),
    lesson.category || "",
    lesson.title || "",
  ]
    .join(" ")
    .trim();

  if (!signals) return UNIQUE_UNSPLASH_PHOTOS;

  for (const matcher of TOPIC_MATCHERS) {
    if (matcher.pattern.test(signals)) {
      return TOPIC_PHOTO_POOLS[matcher.poolKey];
    }
  }

  return UNIQUE_UNSPLASH_PHOTOS;
}

/**
 * Curated local 16:10 PNG cover assets stored in `public/images/audio/<lessonId>.png`.
 * Every Audio Studio lesson resolves to its own topic-matched local image first for instant loading.
 */
export const BUNDLED_AUDIO_COVER_IDS = new Set<string>([
  "listen_001", "listen_002", "listen_003",
  "listen_a1_001", "listen_a1_002", "listen_a1_003", "listen_a1_004", "listen_a1_005",
  "listen_c1_001", "listen_c1_002",
  "listen_dl_001", "listen_dl_002", "listen_dl_003", "listen_dl_004", "listen_dl_005",
  "listen_dl_006", "listen_dl_007", "listen_dl_008", "listen_dl_009", "listen_dl_010",
  "listen_dl_011", "listen_dl_012", "listen_dl_013", "listen_dl_014", "listen_dl_015",
  "listen_dl_016", "listen_dl_017", "listen_dl_018", "listen_dl_019", "listen_dl_020",
  "listen_dl_021", "listen_dl_022", "listen_dl_023", "listen_dl_024", "listen_dl_025",
  "listen_dl_026", "listen_dl_027", "listen_dl_028", "listen_dl_029", "listen_dl_030",
  "listen_rm_u1_greetings", "listen_rm_u2_intro", "listen_rm_u3_numbers", "listen_rm_u4_colors",
  "listen_rm_u5_family", "listen_rm_u6_daily", "listen_rm_u7_home", "listen_rm_u10_emotions",
  "listen_rm_u11_time", "listen_rm_u13_body", "listen_rm_u14_clothes", "listen_rm_u16_transport",
  "listen_rm_u17_weather", "listen_rm_u19_school", "listen_rm_u20_jobs", "listen_rm_u21_hobbies",
  "listen_toeic_q3_001", "listen_toeic_q3_002", "listen_toeic_q3_003", "listen_toeic_q3_004",
  "listen_toeic_q3_005", "listen_toeic_q3_006", "listen_toeic_q3_007", "listen_toeic_q3_008",
  "listen_toeic_q3_009", "listen_toeic_q3_010", "listen_toeic_q3_011", "listen_toeic_q3_012",
  "listen_toeic_q3_013", "listen_toeic_q3_014", "listen_toeic_q3_015", "listen_toeic_q3_016",
  "listen_toeic_q3_017", "listen_toeic_q3_018", "listen_toeic_q3_019", "listen_toeic_q3_020",
  "listen_toeic_q3_021", "listen_toeic_q3_022", "listen_toeic_q3_023", "listen_toeic_q3_024",
  "listen_toeic_q3_025", "listen_toeic_q3_026", "listen_toeic_q3_027", "listen_toeic_q3_028",
  "listen_toeic_q3_029", "listen_toeic_q3_030", "listen_toeic_q3_031", "listen_toeic_q3_032",
  "listen_toeic_q3_033", "listen_toeic_q3_034", "listen_toeic_q3_035", "listen_toeic_q3_036",
  "listen_toeic_q3_037", "listen_toeic_q3_038", "listen_toeic_q3_039", "listen_toeic_q3_040",
  "listen_toeic_q3_041", "listen_toeic_q3_042", "listen_toeic_q3_043", "listen_toeic_q3_044",
  "listen_toeic_q3_045", "listen_toeic_q3_046", "listen_toeic_q3_047", "listen_toeic_q3_048",
  "listen_toeic_q3_049", "listen_toeic_q3_050", "listen_toeic_q3_051", "listen_toeic_q3_052",
  "listen_toeic_q3_053", "listen_toeic_q3_054", "listen_toeic_q3_055", "listen_toeic_q3_056",
  "listen_toeic_q3_057", "listen_toeic_q3_058", "listen_toeic_q3_059", "listen_toeic_q3_060",
  "listen_toeic_q3_061", "listen_toeic_q3_062", "listen_toeic_q3_063", "listen_toeic_q3_064",
  "listen_toeic_q3_065", "listen_toeic_q3_066", "listen_toeic_q3_067", "listen_toeic_q3_068",
  "listen_toeic_q3_069", "listen_toeic_q3_070", "listen_toeic_q3_071", "listen_toeic_q3_072",
  "listen_toeic_q3_073", "listen_toeic_q3_074", "listen_toeic_q3_075", "listen_toeic_q3_076",
  "listen_toeic_q3_077", "listen_toeic_q3_078", "listen_toeic_q3_079", "listen_toeic_q3_080",
  "listen_toeic_q3_081", "listen_toeic_q3_082", "listen_toeic_q3_083", "listen_toeic_q3_084",
  "listen_toeic_q3_085", "listen_toeic_q3_086", "listen_toeic_q3_087", "listen_toeic_q3_088",
  "listen_toeic_q3_089", "listen_toeic_q3_090", "listen_toeic_q3_091", "listen_toeic_q3_092",
  "listen_toeic_q3_093", "listen_toeic_q3_094", "listen_toeic_q3_095", "listen_toeic_q3_096",
  "listen_toeic_q3_097", "listen_toeic_q3_098", "listen_toeic_q3_099", "listen_toeic_q3_100",
  "listen_toeic_q3_101",
  "shadow_ext_001", "shadow_ext_002", "shadow_ext_003", "shadow_ext_004", "shadow_ext_005",
  "shadow_ext_006", "shadow_ext_007", "shadow_ext_008", "shadow_ext_009", "shadow_ext_010",
  "shadow_ext_011", "shadow_ext_012",
  "shadow_rm_u2_intro", "shadow_rm_u4_colors", "shadow_rm_u6_daily", "shadow_rm_u10_emotions",
  "shadow_rm_u12_animals", "shadow_rm_u14_clothes", "shadow_rm_u16_transport",
  "shadow_rm_u18_shopping", "shadow_rm_u20_jobs", "shadow_rm_u24_airport",
  "listen_bal_a1_01", "listen_bal_a1_02", "listen_bal_a1_03", "listen_bal_a1_04",
  "listen_bal_a1_05", "listen_bal_a1_06", "listen_bal_a1_07", "listen_bal_a1_08",
  "listen_bal_c1_01", "listen_bal_c1_02", "listen_bal_c1_03", "listen_bal_c1_04",
  "listen_bal_c1_05", "listen_bal_c1_06", "listen_bal_c1_07", "listen_bal_c1_08",
  "toeic-p1-02", "toeic-p3-01",
]);

/**
 * Returns the fast local PNG cover path for bundled Audio Studio lessons, or `null` if unbundled.
 */
export function getAudioCoverImagePath(lessonId?: string | null): string | null {
  const id = String(lessonId || "").trim();
  if (id && BUNDLED_AUDIO_COVER_IDS.has(id)) {
    return `/images/audio/${id}.png`;
  }
  return null;
}

/**
 * Deterministically generates a topic-aware cover image URL for ANY lesson.
 * Prioritizes local bundled Audio Studio PNGs, preserves custom external/local URLs,
 * and falls back to topic-matched HTTPS pools for dynamic or video lessons.
 */
export function getLessonCoverImage(lesson: {
  id?: string;
  title?: string;
  category?: string;
  tags?: string[];
  imageUrl?: string;
}): string {
  // Respect explicit non-Unsplash URLs (e.g. user-uploaded CDN images or explicit local assets)
  if (
    lesson.imageUrl &&
    (lesson.imageUrl.startsWith("/") ||
      (lesson.imageUrl.startsWith("http") && !lesson.imageUrl.includes("unsplash.com")))
  ) {
    return lesson.imageUrl;
  }

  // Prefer fast, curated local PNG covers for Audio Studio lessons
  const bundledAudioCover = getAudioCoverImagePath(lesson.id);
  if (bundledAudioCover) {
    return bundledAudioCover;
  }

  const key = lesson.id || lesson.title || "xp_english_default_lesson";

  // Calculate deterministic numeric hash for key
  let hash = 5381;
  for (let i = 0; i < key.length; i++) {
    hash = ((hash << 5) + hash) + key.charCodeAt(i);
  }
  const positiveHash = Math.abs(hash);

  const pool = selectTopicPhotoPool(lesson);
  const photoIndex = positiveHash % pool.length;
  return pool[photoIndex];
}
