export * from "./types";

import { passage_r1 } from "./passage_r1";
import { passage_r2 } from "./passage_r2";
import { passage_r3 } from "./passage_r3";
import { passage_r4 } from "./passage_r4";
import { passage_r5 } from "./passage_r5";
import { passage_r6 } from "./passage_r6";
import { passage_r7 } from "./passage_r7";
import { passage_r8 } from "./passage_r8";
import { passage_r9 } from "./passage_r9";
import { passage_r10 } from "./passage_r10";
import { passage_r11 } from "./passage_r11";
import { passage_r12 } from "./passage_r12";
import { passage_r13 } from "./passage_r13";
import { passage_r14 } from "./passage_r14";
import { passage_r15 } from "./passage_r15";
import { passage_r16 } from "./passage_r16";
import { passage_r17 } from "./passage_r17";
import { passage_r18 } from "./passage_r18";
import { passage_r19 } from "./passage_r19";
import { passage_r20 } from "./passage_r20";
import { passage_r21 } from "./passage_r21";
import { passage_r22 } from "./passage_r22";
import { passage_r23 } from "./passage_r23";
import { passage_r24 } from "./passage_r24";
import { passage_r25 } from "./passage_r25";
import { passage_r26 } from "./passage_r26";
import { passage_r27 } from "./passage_r27";
import { passage_r28 } from "./passage_r28";
import { passage_r29 } from "./passage_r29";
import { passage_r30 } from "./passage_r30";
import { passage_r31 } from "./passage_r31";
import { passage_r32 } from "./passage_r32";
import { passage_r33 } from "./passage_r33";
import { passage_r34 } from "./passage_r34";
import { passage_r35 } from "./passage_r35";
import { passage_r36 } from "./passage_r36";
import { passage_r37 } from "./passage_r37";
import { passage_r38 } from "./passage_r38";
import { passage_r39 } from "./passage_r39";
import { passage_r40 } from "./passage_r40";
import { ROADMAP_PASSAGES_DATA } from "./roadmapPassages";

export {
  passage_r1,
  passage_r2,
  passage_r3,
  passage_r4,
  passage_r5,
  passage_r6,
  passage_r7,
  passage_r8,
  passage_r9,
  passage_r10,
  passage_r11,
  passage_r12,
  passage_r13,
  passage_r14,
  passage_r15,
  passage_r16,
  passage_r17,
  passage_r18,
  passage_r19,
  passage_r20,
  passage_r21,
  passage_r22,
  passage_r23,
  passage_r24,
  passage_r25,
  passage_r26,
  passage_r27,
  passage_r28,
  passage_r29,
  passage_r30,
  passage_r31,
  passage_r32,
  passage_r33,
  passage_r34,
  passage_r35,
  passage_r36,
  passage_r37,
  passage_r38,
  passage_r39,
  passage_r40,
};

export const READING_PASSAGES_DATA = [
  passage_r1,
  passage_r2,
  passage_r3,
  passage_r4,
  passage_r5,
  passage_r6,
  passage_r7,
  passage_r8,
  passage_r9,
  passage_r10,
  passage_r11,
  passage_r12,
  passage_r13,
  passage_r14,
  passage_r15,
  passage_r16,
  passage_r17,
  passage_r18,
  passage_r19,
  passage_r20,
  passage_r21,
  passage_r22,
  passage_r23,
  passage_r24,
  passage_r25,
  passage_r26,
  passage_r27,
  passage_r28,
  passage_r29,
  passage_r30,
  passage_r31,
  passage_r32,
  passage_r33,
  passage_r34,
  passage_r35,
  passage_r36,
  passage_r37,
  passage_r38,
  passage_r39,
  passage_r40,
];

export { ROADMAP_PASSAGES_DATA };

export const ALL_READING_PASSAGES_DATA = [
  ...READING_PASSAGES_DATA,
  ...ROADMAP_PASSAGES_DATA,
];

export function findReadingPassageById(rawId: string) {
  const cleanId = (rawId || "").trim();
  if (!cleanId) return null;
  const direct = ALL_READING_PASSAGES_DATA.find(
    (p) => p.id === cleanId || p.id.toLowerCase() === cleanId.toLowerCase()
  );
  if (direct) return direct;
  if (/^\d+$/.test(cleanId)) {
    return ALL_READING_PASSAGES_DATA.find((p) => p.id === `r${cleanId}`) ?? null;
  }
  return null;
}
