"use client";
import { useEffect, useRef, useState } from "react";

/**
 * Hình học biểu đồ theo đơn vị pixel thật (1 đơn vị SVG = 1px).
 * Nhờ vậy chữ trục & nhãn nổi luôn đúng 12px+ trên cả Desktop lẫn Mobile,
 * không bị co nhỏ theo tỉ lệ viewBox như trước.
 */
export const CHART_HEIGHT = 220;
export const CHART_PAD_LEFT = 56;
export const CHART_PAD_RIGHT = 18;
export const CHART_PAD_TOP = 28;
export const CHART_PAD_BOTTOM = 10;
export const CHART_BASELINE_Y = CHART_HEIGHT - CHART_PAD_BOTTOM;
export const CHART_DEFAULT_WIDTH = 480;

export interface ChartTooltipLayoutInput {
  x: number;
  y: number;
  label: string;
  padLeft: number;
  padRight: number;
  svgW: number;
  padTop?: number;
  charWidth?: number;
  badgeHeight?: number;
  gap?: number;
}

/** Tính toán vị trí pill hiển thị giá trị không bị cắt viền hay đè đường biểu đồ. */
export function computeChartTooltipLayout({
  x,
  y,
  label,
  padLeft,
  padRight,
  svgW,
  padTop = CHART_PAD_TOP,
  charWidth = 7.2,
  badgeHeight = 22,
  gap = 10,
}: ChartTooltipLayoutInput) {
  const badgeW = Math.max(48, Math.round(label.length * charWidth + 16));
  const minCenter = padLeft + badgeW / 2 + 2;
  const maxCenter = Math.max(minCenter, svgW - padRight - badgeW / 2 - 2);
  const centerX = Math.min(Math.max(x, minCenter), maxCenter);
  const flipBelow = y < padTop + badgeHeight + 4;
  const badgeY = flipBelow ? y + gap : Math.max(4, y - badgeHeight - gap);

  return {
    badgeW,
    badgeH: badgeHeight,
    badgeX: centerX - badgeW / 2,
    badgeY,
    centerX,
    textY: badgeY + badgeHeight / 2,
  };
}

/** 6 đường lưới ngang cách đều từ đỉnh xuống đường nền. */
export const CHART_Y_COORDS: number[] = Array.from(
  { length: 6 },
  (_, i) => CHART_PAD_TOP + (i * (CHART_BASELINE_Y - CHART_PAD_TOP)) / 5
);

/** Đo bề rộng khung biểu đồ để dựng viewBox 1:1 với pixel. */
export function useChartWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(CHART_DEFAULT_WIDTH);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const update = () => {
      const w = Math.round(el.clientWidth || el.getBoundingClientRect().width);
      if (w >= CHART_PAD_LEFT + CHART_PAD_RIGHT + 40) setWidth(w);
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return { ref, width };
}
