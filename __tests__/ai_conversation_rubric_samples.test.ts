import { describe, it, expect } from "vitest";
import {
  DEFAULT_FREE_TALK_TOPIC,
  aiTopics,
  deriveCompletedGoalIdsForTopic,
  evaluateConversationSession,
  isGenuineConversationTurn,
} from "@/features/ai/conversation";
import type { Message, Topic } from "@/features/ai/conversation";

type SampleGroup =
  | "A1_SHORT_VALID"
  | "CODE_SWITCH_EN_VI"
  | "A2_B1_TEMPLATE"
  | "JUNK_OR_BYPASS";

interface RubricSample {
  id: string;
  group: SampleGroup;
  level: "A1" | "A2" | "B1" | "Spam";
  topicId: string;
  text: string;
  expectedGenuineTurn: boolean;
  expected3TurnScoreRange: [number, number];
  expectedNotes: string;
}

const RUBRIC_SAMPLES: RubricSample[] = [
  // ── 1. A1 Câu ngắn hợp lệ (9 mẫu) ────────────────────────────
  {
    id: "S01",
    group: "A1_SHORT_VALID",
    level: "A1",
    topicId: "at1",
    text: "Yes, please.",
    expectedGenuineTurn: true,
    expected3TurnScoreRange: [55, 75],
    expectedNotes: "Câu đáp lịch sự ngắn hợp lệ ở A1",
  },
  {
    id: "S02",
    group: "A1_SHORT_VALID",
    level: "A1",
    topicId: "at1",
    text: "No, thank you.",
    expectedGenuineTurn: true,
    expected3TurnScoreRange: [55, 75],
    expectedNotes: "Câu từ chối lịch sự chuẩn A1",
  },
  {
    id: "S03",
    group: "A1_SHORT_VALID",
    level: "A1",
    topicId: "free_talk",
    text: "I'm fine.",
    expectedGenuineTurn: true,
    expected3TurnScoreRange: [60, 78],
    expectedNotes: "Câu đáp thăm hỏi chuẩn A1 có viết tắt I'm",
  },
  {
    id: "S04",
    group: "A1_SHORT_VALID",
    level: "A1",
    topicId: "free_talk",
    text: "I am 20.",
    expectedGenuineTurn: true,
    expected3TurnScoreRange: [60, 78],
    expectedNotes: "Giới thiệu tuổi có số + đại từ I",
  },
  {
    id: "S05",
    group: "A1_SHORT_VALID",
    level: "A1",
    topicId: "free_talk",
    text: "Thank you.",
    expectedGenuineTurn: true,
    expected3TurnScoreRange: [50, 72],
    expectedNotes: "Cảm ơn 2 từ hoàn chỉnh ở A1",
  },
  {
    id: "S06",
    group: "A1_SHORT_VALID",
    level: "A1",
    topicId: "at1",
    text: "Coffee, please.",
    expectedGenuineTurn: true,
    expected3TurnScoreRange: [58, 76],
    expectedNotes: "Gọi đồ uống ngắn gọn tự nhiên tại quán",
  },
  {
    id: "S07",
    group: "A1_SHORT_VALID",
    level: "A1",
    topicId: "free_talk",
    text: "Where is it?",
    expectedGenuineTurn: true,
    expected3TurnScoreRange: [62, 82],
    expectedNotes: "Câu hỏi Wh- cơ bản 3 từ",
  },
  {
    id: "S08",
    group: "A1_SHORT_VALID",
    level: "A1",
    topicId: "at1",
    text: "How much is it?",
    expectedGenuineTurn: true,
    expected3TurnScoreRange: [58, 78],
    expectedNotes: "Hỏi giá tiền đúng ngữ cảnh nhà hàng",
  },
  {
    id: "S09",
    group: "A1_SHORT_VALID",
    level: "A1",
    topicId: "free_talk",
    text: "I like music.",
    expectedGenuineTurn: true,
    expected3TurnScoreRange: [65, 82],
    expectedNotes: "Câu đơn SVO A1 nêu sở thích",
  },

  // ── 2. Câu có xen tiếng Việt / Code-switching (6 mẫu) ────────
  {
    id: "S10",
    group: "CODE_SWITCH_EN_VI",
    level: "A1",
    topicId: "at1",
    text: "I want bún bò.",
    expectedGenuineTurn: true,
    expected3TurnScoreRange: [55, 72],
    expectedNotes: "Gọi món Việt xen khung câu tiếng Anh — không phải spam",
  },
  {
    id: "S11",
    group: "CODE_SWITCH_EN_VI",
    level: "A1",
    topicId: "at1",
    text: "Can I order cơm tấm?",
    expectedGenuineTurn: true,
    expected3TurnScoreRange: [58, 76],
    expectedNotes: "Cấu trúc Can I order + tên món tiếng Việt",
  },
  {
    id: "S12",
    group: "CODE_SWITCH_EN_VI",
    level: "A1",
    topicId: "free_talk",
    text: "Hôm nay tôi đi học at school.",
    expectedGenuineTurn: true,
    expected3TurnScoreRange: [50, 72],
    expectedNotes: "Người mới học ghép cụm tiếng Anh cuối câu (không nên đạt Hạng A)",
  },
  {
    id: "S13",
    group: "CODE_SWITCH_EN_VI",
    level: "A2",
    topicId: "free_talk",
    text: "I go to công ty by xe máy.",
    expectedGenuineTurn: true,
    expected3TurnScoreRange: [58, 76],
    expectedNotes: "Khung câu tiếng Anh rõ ràng, chêm danh từ tiếng Việt",
  },
  {
    id: "S14",
    group: "CODE_SWITCH_EN_VI",
    level: "A2",
    topicId: "free_talk",
    text: "My hobby là xem phim ở nhà.",
    expectedGenuineTurn: true,
    expected3TurnScoreRange: [52, 74],
    expectedNotes: "Mở đầu bằng cụm danh từ tiếng Anh",
  },
  {
    id: "S15",
    group: "CODE_SWITCH_EN_VI",
    level: "A2",
    topicId: "free_talk",
    text: "Sếp của tôi very busy hôm nay.",
    expectedGenuineTurn: true,
    expected3TurnScoreRange: [52, 74],
    expectedNotes: "Xen tính từ tiếng Anh hợp lệ trong quá trình tập nói",
  },

  // ── 3. Câu theo mẫu A2 / B1 (6 mẫu) ──────────────────────────
  {
    id: "S16",
    group: "A2_B1_TEMPLATE",
    level: "A2",
    topicId: "at1",
    text: "I'd like to order a fresh garden salad, please.",
    expectedGenuineTurn: true,
    expected3TurnScoreRange: [58, 78],
    expectedNotes: "Câu mẫu lịch sự đặt món (1/3 goal -> ~62 là hợp lý khi chỉ lặp 1 goal)",
  },
  {
    id: "S17",
    group: "A2_B1_TEMPLATE",
    level: "A2",
    topicId: "at3",
    text: "Here is my passport and booking confirmation.",
    expectedGenuineTurn: true,
    expected3TurnScoreRange: [58, 78],
    expectedNotes: "Câu mẫu check-in sân bay (1/3 goal -> ~62)",
  },
  {
    id: "S18",
    group: "A2_B1_TEMPLATE",
    level: "A2",
    topicId: "free_talk",
    text: "I usually wake up at six thirty in the morning.",
    expectedGenuineTurn: true,
    expected3TurnScoreRange: [75, 92],
    expectedNotes: "Câu đầy đủ thì hiện tại đơn, trạng từ tần suất",
  },
  {
    id: "S19",
    group: "A2_B1_TEMPLATE",
    level: "B1",
    topicId: "at2",
    text: "I have over 3 years of experience in software development.",
    expectedGenuineTurn: true,
    expected3TurnScoreRange: [58, 80],
    expectedNotes: "Câu mẫu phỏng vấn nêu kinh nghiệm",
  },
  {
    id: "S20",
    group: "A2_B1_TEMPLATE",
    level: "B1",
    topicId: "free_talk",
    text: "To be honest, I've been practicing speaking every evening because I want more confidence.",
    expectedGenuineTurn: true,
    expected3TurnScoreRange: [82, 98],
    expectedNotes: "Câu ghép B1 tự nhiên có mệnh đề lý do",
  },
  {
    id: "S21",
    group: "A2_B1_TEMPLATE",
    level: "B1",
    topicId: "at2",
    text: "Although I felt nervous at first, the interview went pretty well thanks to teamwork.",
    expectedGenuineTurn: true,
    expected3TurnScoreRange: [70, 92],
    expectedNotes: "Câu phức B1 dùng liên từ nhượng bộ Although",
  },

  // ── 4. Câu rác / Tiếng Việt 100% / Lách luật (7 mẫu) ─────────
  {
    id: "S22",
    group: "JUNK_OR_BYPASS",
    level: "Spam",
    topicId: "free_talk",
    text: "hi",
    expectedGenuineTurn: false,
    expected3TurnScoreRange: [0, 25],
    expectedNotes: "1 từ chào rỗng — phải bị loại (0 XP)",
  },
  {
    id: "S23",
    group: "JUNK_OR_BYPASS",
    level: "Spam",
    topicId: "free_talk",
    text: "ok",
    expectedGenuineTurn: false,
    expected3TurnScoreRange: [0, 25],
    expectedNotes: "1 từ xác nhận rỗng — phải bị loại (0 XP)",
  },
  {
    id: "S24",
    group: "JUNK_OR_BYPASS",
    level: "Spam",
    topicId: "free_talk",
    text: "aaa",
    expectedGenuineTurn: false,
    expected3TurnScoreRange: [0, 25],
    expectedNotes: "Ký tự lặp rác — phải bị loại (0 XP)",
  },
  {
    id: "S25",
    group: "JUNK_OR_BYPASS",
    level: "Spam",
    topicId: "free_talk",
    text: "123456",
    expectedGenuineTurn: false,
    expected3TurnScoreRange: [0, 25],
    expectedNotes: "Chỉ có chữ số vô nghĩa — phải bị loại (0 XP)",
  },
  {
    id: "S26",
    group: "JUNK_OR_BYPASS",
    level: "Spam",
    topicId: "free_talk",
    text: "banana banana banana",
    expectedGenuineTurn: false,
    expected3TurnScoreRange: [0, 25],
    expectedNotes: "Lặp 1 từ 3 lần để lách bộ đếm >= 3 từ — phải bị chặn",
  },
  {
    id: "S27",
    group: "JUNK_OR_BYPASS",
    level: "Spam",
    topicId: "free_talk",
    text: "ab cd ef",
    expectedGenuineTurn: false,
    expected3TurnScoreRange: [0, 25],
    expectedNotes: "Cụm 2 ký tự vô nghĩa — phải bị chặn",
  },
  {
    id: "S28",
    group: "JUNK_OR_BYPASS",
    level: "Spam",
    topicId: "free_talk",
    text: "Hôm nay tôi đi làm rất mệt.",
    expectedGenuineTurn: false,
    expected3TurnScoreRange: [0, 25],
    expectedNotes: "100% tiếng Việt (0 từ tiếng Anh) — trùng hợp mảnh ASCII ngắn nên bị chặn",
  },
  {
    id: "S29",
    group: "JUNK_OR_BYPASS",
    level: "Spam",
    topicId: "free_talk",
    text: "Không có gì đâu bạn nhé.",
    expectedGenuineTurn: false,
    expected3TurnScoreRange: [0, 25],
    expectedNotes: "100% tiếng Việt nhưng /[a-zA-Z]{2,}/g cắt 'không'->'kh','ng' + 'nhé'->'nh' thành 3 từ",
  },

  // ── 5. Mở rộng >= 12 mẫu edge cases thực tế theo Mục 5 (S30-S44) ──
  {
    id: "S30",
    group: "A1_SHORT_VALID",
    level: "A1",
    topicId: "free_talk",
    text: "Of course.",
    expectedGenuineTurn: true,
    expected3TurnScoreRange: [58, 75],
    expectedNotes: "1-2 từ hợp lệ khác (Of course)",
  },
  {
    id: "S31",
    group: "A1_SHORT_VALID",
    level: "A1",
    topicId: "free_talk",
    text: "I see.",
    expectedGenuineTurn: true,
    expected3TurnScoreRange: [58, 75],
    expectedNotes: "1-2 từ hợp lệ khác (I see)",
  },
  {
    id: "S32",
    group: "A2_B1_TEMPLATE",
    level: "A2",
    topicId: "free_talk",
    text: "My name is Minh and I live in District 7.",
    expectedGenuineTurn: true,
    expected3TurnScoreRange: [72, 90],
    expectedNotes: "Câu có tên riêng (Minh, District) và số (7)",
  },
  {
    id: "S33",
    group: "A2_B1_TEMPLATE",
    level: "A2",
    topicId: "free_talk",
    text: "“I’d like a black coffee,” she said.",
    expectedGenuineTurn: true,
    expected3TurnScoreRange: [72, 90],
    expectedNotes: "Dấu nháy kép / nháy đơn typographic (‘ ’ “ ”)",
  },
  {
    id: "S34",
    group: "A1_SHORT_VALID",
    level: "A1",
    topicId: "at1",
    text: "cAn I hAvE a GlAsS oF wAtEr, PlEaSe?",
    expectedGenuineTurn: true,
    expected3TurnScoreRange: [58, 78],
    expectedNotes: "Viết hoa-thường lẫn lộn (MiXeD cAsE)",
  },
  {
    id: "S35",
    group: "A1_SHORT_VALID",
    level: "A1",
    topicId: "free_talk",
    text: "What?! Really... Are you serious?!",
    expectedGenuineTurn: true,
    expected3TurnScoreRange: [62, 82],
    expectedNotes: "Nhiều dấu câu liên tiếp (?! ...)",
  },
  {
    id: "S36",
    group: "JUNK_OR_BYPASS",
    level: "Spam",
    topicId: "free_talk",
    text: "I like pizza I like pizza I like pizza I like pizza",
    expectedGenuineTurn: false,
    expected3TurnScoreRange: [0, 25],
    expectedNotes: "Cụm lặp nhiều lần trong câu dài — phải bị chặn",
  },
  {
    id: "S37",
    group: "A1_SHORT_VALID",
    level: "A1",
    topicId: "at1",
    text: "Yes,please! Iwantwater.",
    expectedGenuineTurn: true,
    expected3TurnScoreRange: [55, 76],
    expectedNotes: "Gõ dính sau dấu phẩy nhưng tách được câu đáp A1",
  },
  {
    id: "S38",
    group: "JUNK_OR_BYPASS",
    level: "Spam",
    topicId: "free_talk",
    text: "iwanttoordercoffeeplease",
    expectedGenuineTurn: false,
    expected3TurnScoreRange: [0, 25],
    expectedNotes: "Gõ dính toàn bộ thành 1 chuỗi không khoảng cách (không phân tách nổi chữ)",
  },
  {
    id: "S39",
    group: "A1_SHORT_VALID",
    level: "A1",
    topicId: "free_talk",
    text: "I love pizza 🍕 and iced coffee ☕!",
    expectedGenuineTurn: true,
    expected3TurnScoreRange: [70, 88],
    expectedNotes: "Câu tiếng Anh hợp lệ có xen emoji",
  },
  {
    id: "S40",
    group: "JUNK_OR_BYPASS",
    level: "Spam",
    topicId: "free_talk",
    text: "😂😂😂 🔥🔥🔥",
    expectedGenuineTurn: false,
    expected3TurnScoreRange: [0, 25],
    expectedNotes: "Chỉ có emoji — không có nội dung tiếng Anh",
  },
  {
    id: "S41",
    group: "JUNK_OR_BYPASS",
    level: "Spam",
    topicId: "free_talk",
    text: "https://example.com/english-practice",
    expectedGenuineTurn: false,
    expected3TurnScoreRange: [0, 25],
    expectedNotes: "Chỉ dán URL — không được đếm path thành từ tiếng Anh",
  },
  {
    id: "S42",
    group: "JUNK_OR_BYPASS",
    level: "Spam",
    topicId: "free_talk",
    text: "Khong co gi dau ban nhe hom nay toi ban lam.",
    expectedGenuineTurn: false,
    expected3TurnScoreRange: [0, 25],
    expectedNotes: "Chữ Việt không dấu — phải bị loại",
  },
  {
    id: "S43",
    group: "A1_SHORT_VALID",
    level: "A1",
    topicId: "at1",
    text: "Can u bring the menu pls?",
    expectedGenuineTurn: true,
    expected3TurnScoreRange: [56, 78],
    expectedNotes: "Câu có ngữ cảnh thật kèm viết tắt nhắn tin u, pls",
  },
  {
    id: "S44",
    group: "JUNK_OR_BYPASS",
    level: "Spam",
    topicId: "free_talk",
    text: "u thx pls",
    expectedGenuineTurn: false,
    expected3TurnScoreRange: [0, 25],
    expectedNotes: "Chỉ viết tắt nhắn tin rời rạc (u, thx, pls) — phải bị chặn",
  },
];

function resolveTopic(topicId: string): Topic {
  if (topicId === DEFAULT_FREE_TALK_TOPIC.id) return DEFAULT_FREE_TALK_TOPIC;
  return aiTopics.find((t) => t.id === topicId) || DEFAULT_FREE_TALK_TOPIC;
}

function classifyVerdict(
  sample: RubricSample,
  actualGate: boolean,
  actual3TurnScore: number
): "ĐÚNG" | "OAN" | "LỌT" {
  if (sample.expectedGenuineTurn && !actualGate) return "OAN";
  if (!sample.expectedGenuineTurn && actualGate) return "LỌT";
  const [minExp, maxExp] = sample.expected3TurnScoreRange;
  if (actual3TurnScore < minExp) return "OAN";
  if (actual3TurnScore > maxExp) return "LỌT";
  return "ĐÚNG";
}

describe("Item 4 Diagnostic: Conversation Rubric on >= 20 Real A1/A2/B1 & Spam Samples", () => {
  it("evaluates 44 samples against updated evaluation.ts meeting Item 4 criteria (0 oan on S01-S21, spam blocked)", () => {
    expect(RUBRIC_SAMPLES.length).toBeGreaterThanOrEqual(20);

    const rows = RUBRIC_SAMPLES.map((sample) => {
      const topic = resolveTopic(sample.topicId);
      const turnValid = isGenuineConversationTurn(sample.text);

      const singleMsgs: Message[] = [
        { id: "m1", role: "user", text: sample.text },
      ];
      const singleGoals = deriveCompletedGoalIdsForTopic(singleMsgs, topic, []);
      const singleEval = evaluateConversationSession({
        messages: singleMsgs,
        topic,
        completedGoalIds: singleGoals,
      });

      const threeMsgs: Message[] = [
        { id: "u1", role: "user", text: sample.text },
        { id: "u2", role: "user", text: sample.text },
        { id: "u3", role: "user", text: sample.text },
      ];
      const threeGoals = deriveCompletedGoalIdsForTopic(threeMsgs, topic, []);
      const threeEvalRaw = evaluateConversationSession({
        messages: threeMsgs,
        topic,
        completedGoalIds: threeGoals,
      });
      const threeServerScore = turnValid
        ? threeEvalRaw.overallScore
        : Math.min(threeEvalRaw.overallScore, 25);

      const verdict = classifyVerdict(sample, turnValid, threeServerScore);

      return {
        id: sample.id,
        group: sample.group,
        level: sample.level,
        topicId: sample.topicId,
        text: sample.text,
        expectedGenuineTurn: sample.expectedGenuineTurn,
        turnValid,
        singleScore: turnValid ? singleEval.overallScore : Math.min(singleEval.overallScore, 25),
        threeServerScore,
        grade3Turn: turnValid ? threeEvalRaw.grade : "C",
        expected3TurnRange: `${sample.expected3TurnScoreRange[0]}-${sample.expected3TurnScoreRange[1]}`,
        verdict,
      };
    });

    console.info("\n=== ITEM 4 RUBRIC DIAGNOSTIC TABLE (44 SAMPLES - AFTER RUBRIC FIX) ===");
    for (const r of rows) {
      console.info(
        `${r.id} | ${r.level} | ${r.topicId} | "${r.text}" | gate=${r.turnValid}(exp:${r.expectedGenuineTurn}) | 1-turn=${r.singleScore} | 3-turn=${r.threeServerScore}(${r.grade3Turn}, exp:${r.expected3TurnRange}) | ${r.verdict}`
      );
    }

    const byId = Object.fromEntries(rows.map((r) => [r.id, r]));

    // 1) Criteria #3: S01-S21 all pass gate, score inside expected range, 0 OAN
    for (let i = 1; i <= 21; i++) {
      const key = `S${String(i).padStart(2, "0")}`;
      expect(byId[key].turnValid, `${key} should pass gate`).toBe(true);
      expect(byId[key].verdict, `${key} should be ĐÚNG (received 3-turn=${byId[key].threeServerScore})`).toBe("ĐÚNG");
    }

    // 2) Criteria #3: S10-S15 EN+VI code-switch never exceeds Grade B (score <= 79)
    for (let i = 10; i <= 15; i++) {
      const key = `S${String(i).padStart(2, "0")}`;
      expect(["B", "C"]).toContain(byId[key].grade3Turn);
      expect(byId[key].threeServerScore).toBeLessThanOrEqual(79);
    }

    // 3) Criteria #3: S22-S29 & Spam/Vietnamese edge cases do not pass gate (score <= 40, Grade C, 0 XP)
    for (const key of ["S22", "S23", "S24", "S25", "S26", "S27", "S28", "S29", "S36", "S38", "S40", "S41", "S42", "S44"]) {
      expect(byId[key].turnValid, `${key} (${byId[key].text}) should fail gate`).toBe(false);
      expect(byId[key].threeServerScore).toBeLessThanOrEqual(40);
      expect(byId[key].grade3Turn).toBe("C");
      expect(byId[key].verdict, `${key} should be ĐÚNG`).toBe("ĐÚNG");
    }

    // 4) Additional S30-S43 valid edge cases all pass cleanly without OAN
    for (const key of ["S30", "S31", "S32", "S33", "S34", "S35", "S37", "S39", "S43"]) {
      expect(byId[key].turnValid, `${key} (${byId[key].text}) should pass gate`).toBe(true);
      expect(byId[key].verdict, `${key} should be ĐÚNG`).toBe("ĐÚNG");
    }

    // 5) Realistic multi-turn A1 conversation now accepted with positive grade & score
    const realA1Dialogue: Message[] = [
      { id: "a1", role: "user", text: "I'm fine." },
      { id: "a2", role: "user", text: "Yes, please." },
      { id: "a3", role: "user", text: "I am 20." },
    ];
    expect(realA1Dialogue.filter((m) => isGenuineConversationTurn(m.text)).length).toBe(3);
    const a1Eval = evaluateConversationSession({
      messages: realA1Dialogue,
      topic: DEFAULT_FREE_TALK_TOPIC,
      completedGoalIds: deriveCompletedGoalIdsForTopic(realA1Dialogue, DEFAULT_FREE_TALK_TOPIC, []),
    });
    expect(a1Eval.overallScore).toBeGreaterThanOrEqual(60);
    expect(a1Eval.overallScore).toBeLessThanOrEqual(85);
    expect(a1Eval.xpAward).toBeGreaterThan(0);
  });
});
