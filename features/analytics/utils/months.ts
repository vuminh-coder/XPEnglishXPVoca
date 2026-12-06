import { getShiftedAppDateString } from "@/shared/utils/dateUtils";

const SHORT_MONTHS = [
  "Thg 1",
  "Thg 2",
  "Thg 3",
  "Thg 4",
  "Thg 5",
  "Thg 6",
  "Thg 7",
  "Thg 8",
  "Thg 9",
  "Thg 10",
  "Thg 11",
  "Thg 12",
];

export interface RollingBucketRange {
  startOffset: number;
  endOffset: number;
  dateOffset: number;
}

/** 8 mốc thời gian trong 30 ngày gần nhất (-29 đến hôm nay), kết thúc tại Hôm nay. */
export const ROLLING_30D_BUCKET_RANGES: RollingBucketRange[] = [
  { startOffset: -29, endOffset: -26, dateOffset: -28 },
  { startOffset: -25, endOffset: -22, dateOffset: -24 },
  { startOffset: -21, endOffset: -18, dateOffset: -20 },
  { startOffset: -17, endOffset: -14, dateOffset: -16 },
  { startOffset: -13, endOffset: -10, dateOffset: -12 },
  { startOffset: -9, endOffset: -6, dateOffset: -8 },
  { startOffset: -5, endOffset: -2, dateOffset: -4 },
  { startOffset: -1, endOffset: 0, dateOffset: 0 },
];

export const ROLLING_30D_TODAY_INDEX = 7;

export function getRolling30DayMilestoneDates(today: Date = new Date()): string[] {
  return ROLLING_30D_BUCKET_RANGES.map((range) => {
    if (range.dateOffset === 0) return "Hôm nay";
    const iso = getShiftedAppDateString(range.dateOffset, today);
    const [, monthStr, dayStr] = iso.split("-");
    return `${parseInt(dayStr, 10)}/${parseInt(monthStr, 10)}`;
  });
}

/** 6 tháng cuộn gần nhất (cũ -> mới), mỗi tháng chiếm 4 tuần trên ma trận hoạt động. */
export function getRollingMonthList(today: Date = new Date()) {
  const list: { name: string; startIndex: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
    list.push({ name: SHORT_MONTHS[d.getMonth()], startIndex: (5 - i) * 4 });
  }
  return list;
}
