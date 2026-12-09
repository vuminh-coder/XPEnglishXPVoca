import {
  getLocalDateString,
  getShiftedAppDateString,
} from "@/shared/utils/dateUtils";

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

export interface AlignedHeatmapTile {
  intensity: number;
  count: number;
  dateStr: string;
  isoDate: string;
  isFuture?: boolean;
}

/** Trả về chỉ số thứ trong tuần (0 = T2 .. 6 = CN) theo múi giờ Asia/Ho_Chi_Minh (+07:00). */
export function getVietnamDayOfWeekMon0(today: Date = new Date()): number {
  const todayIso = getLocalDateString(today);
  const appMidnight = new Date(`${todayIso}T00:00:00.000+07:00`);
  const vnJsDay = new Date(appMidnight.getTime() + 7 * 3_600_000).getUTCDay();
  return (vnJsDay + 6) % 7;
}

/** Tính offset (so với hôm nay +07:00) của ngày Thứ Hai đầu tiên trong ma trận N tuần kết thúc ở tuần hiện tại. */
export function getHeatmapStartMondayOffset(
  today: Date = new Date(),
  totalWeeks = 24
): number {
  const vnMon0 = getVietnamDayOfWeekMon0(today);
  return -((Math.max(1, totalWeeks) - 1) * 7 + vnMon0);
}

/**
 * Xây dựng ma trận hoạt động chuẩn lịch T2->CN (24 cột x 7 hàng) theo +07:00.
 * Hàng 0 luôn là T2, hàng 2 luôn là T4, hàng 4 luôn là T6, hàng 6 luôn là CN;
 * các ô sau hôm nay ở tuần cuối được đánh dấu `isFuture: true`.
 */
export function buildMonSunHeatmapMatrix(
  dailyActivityMap: Record<
    string,
    { minutes?: number; xp?: number; extraActivityCount?: number }
  >,
  today: Date = new Date(),
  totalWeeks = 24
): { weeks: AlignedHeatmapTile[][]; totalActivities: number } {
  const startOffset = getHeatmapStartMondayOffset(today, totalWeeks);
  let totalActivities = 0;
  const weeks: AlignedHeatmapTile[][] = [];

  for (let w = 0; w < totalWeeks; w++) {
    const weekCol: AlignedHeatmapTile[] = [];
    for (let d = 0; d < 7; d++) {
      const offset = startOffset + w * 7 + d;
      const isoDate = getShiftedAppDateString(offset, today);
      const [yearStr, monthStr, dayStr] = isoDate.split("-");
      const dayNum = parseInt(dayStr, 10);
      const monthName = SHORT_MONTHS[parseInt(monthStr, 10) - 1] || monthStr;
      const dateStr = `Ngày ${dayNum} ${monthName}, ${yearStr}`;

      if (offset > 0) {
        weekCol.push({
          intensity: 0,
          count: 0,
          dateStr,
          isoDate,
          isFuture: true,
        });
        continue;
      }

      const dayData = dailyActivityMap[isoDate];
      const dayMin = Number(dayData?.minutes || 0);
      const dayXp = Number(dayData?.xp || 0);
      const extraCount = Number(dayData?.extraActivityCount || 0);

      let count = 0;
      if (dayMin > 0 || dayXp > 0 || extraCount > 0) {
        count = Math.max(
          1,
          Math.floor(dayMin / 3) + Math.floor(dayXp / 15) + extraCount
        );
      }

      totalActivities += count;

      let intensity = 0;
      if (count >= 5) intensity = 3;
      else if (count >= 3) intensity = 2;
      else if (count >= 1) intensity = 1;

      weekCol.push({ intensity, count, dateStr, isoDate });
    }
    weeks.push(weekCol);
  }

  return { weeks, totalActivities };
}

/** 7 mốc thời gian trong 30 ngày gần nhất (-29 đến hôm nay), kết thúc tại Hôm nay. */
export const ROLLING_30D_BUCKET_RANGES: RollingBucketRange[] = [
  { startOffset: -29, endOffset: -25, dateOffset: -27 },
  { startOffset: -24, endOffset: -20, dateOffset: -22 },
  { startOffset: -19, endOffset: -15, dateOffset: -17 },
  { startOffset: -14, endOffset: -10, dateOffset: -12 },
  { startOffset: -9, endOffset: -5, dateOffset: -7 },
  { startOffset: -4, endOffset: -1, dateOffset: -2 },
  { startOffset: 0, endOffset: 0, dateOffset: 0 },
];

export const ROLLING_30D_MILESTONE_COUNT = ROLLING_30D_BUCKET_RANGES.length;
export const ROLLING_30D_TODAY_INDEX = ROLLING_30D_BUCKET_RANGES.length - 1;

/** Khởi tạo mảng giá trị 0 khớp đúng số mốc biểu đồ 30 ngày. */
export function createZeroMilestoneSeries(
  count: number = ROLLING_30D_MILESTONE_COUNT
): number[] {
  return new Array(Math.max(0, count)).fill(0);
}

/** Danh sách ngày ISO (YYYY-MM-DD, +07:00) tương ứng từng mốc biểu đồ 30 ngày. */
export function getRolling30DayMilestoneIsoDates(
  today: Date = new Date()
): string[] {
  return ROLLING_30D_BUCKET_RANGES.map((range) =>
    getShiftedAppDateString(range.dateOffset, today)
  );
}

export function getRolling30DayMilestoneDates(today: Date = new Date()): string[] {
  return ROLLING_30D_BUCKET_RANGES.map((range) => {
    if (range.dateOffset === 0) return "Hôm nay";
    const iso = getShiftedAppDateString(range.dateOffset, today);
    const [, monthStr, dayStr] = iso.split("-");
    return `${parseInt(dayStr, 10)}/${parseInt(monthStr, 10)}`;
  });
}

/** Gom tổng giá trị theo ngày (ISO +07:00) vào đúng 7 khoảng mốc 30 ngày gần nhất. */
export function aggregateRolling30DayBuckets(
  dailyMap: Record<string, number>,
  today: Date = new Date()
): number[] {
  return ROLLING_30D_BUCKET_RANGES.map((range) => {
    if (range.startOffset > 0) return 0;
    let sum = 0;
    for (let dayOffset = range.startOffset; dayOffset <= range.endOffset; dayOffset++) {
      const iso = getShiftedAppDateString(dayOffset, today);
      const raw = Number(dailyMap[iso] || 0);
      if (Number.isFinite(raw) && raw > 0) {
        sum += raw;
      }
    }
    return sum;
  });
}

/** Chuẩn hóa độ dài chuỗi số liệu và lọc NaN/số âm để khớp 1:1 với số cột trên trục X. */
export function alignSeriesToLength(
  values: readonly number[] | undefined | null,
  targetLength: number = ROLLING_30D_MILESTONE_COUNT
): number[] {
  const safeLen = Math.max(0, targetLength);
  return Array.from({ length: safeLen }, (_, idx) => {
    const raw = Number(values?.[idx] ?? 0);
    return Number.isFinite(raw) && raw > 0 ? raw : 0;
  });
}

/** Giới hạn chỉ số mốc đang chọn trong phạm vi [0, pointCount - 1]. */
export function clampChartSelectedDayIndex(
  selectedDayIndex: number | null | undefined,
  pointCount: number,
  fallbackIndex: number
): number {
  const safeFallback =
    pointCount > 0 ? Math.min(Math.max(0, fallbackIndex), pointCount - 1) : 0;
  if (
    typeof selectedDayIndex === "number" &&
    Number.isInteger(selectedDayIndex) &&
    selectedDayIndex >= 0 &&
    selectedDayIndex < pointCount
  ) {
    return selectedDayIndex;
  }
  return safeFallback;
}

/** 6 tháng cuộn liên tiếp (cũ -> mới) chuẩn theo lịch Asia/Ho_Chi_Minh (+07:00). */
export function getRollingMonthList(today: Date = new Date()) {
  const vnIso = getLocalDateString(today);
  const currentMonth = parseInt(vnIso.split("-")[1], 10);
  const list: { name: string; startIndex: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const monthIdx0 = (currentMonth - 1 - i + 12) % 12;
    list.push({
      name: SHORT_MONTHS[monthIdx0] || `Thg ${monthIdx0 + 1}`,
      startIndex: (5 - i) * 4,
    });
  }
  return list;
}
