"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * Hình học biểu đồ theo đơn vị pixel thật (1 đơn vị SVG = 1px) với 5 bước lưới chia đều (0%, 25%, 50%, 75%, 100%)
 * đồng bộ 1:1 với phong cách biểu đồ Dashboard.
 */
export const CHART_HEIGHT = 220;
export const CHART_PAD_LEFT = 60;
export const CHART_PAD_RIGHT = 16;
export const CHART_PAD_TOP = 40;
export const CHART_PAD_BOTTOM = 16;
export const CHART_BASELINE_Y = CHART_HEIGHT - CHART_PAD_BOTTOM; // 204
export const CHART_DEFAULT_WIDTH = 480;

export const DASHBOARD_CHART_HEIGHT = 252;
export const DASHBOARD_CHART_PAD_TOP = 40;
export const DASHBOARD_CHART_PAD_BOTTOM = 16;
export const DASHBOARD_CHART_BASELINE_Y =
  DASHBOARD_CHART_HEIGHT - DASHBOARD_CHART_PAD_BOTTOM; // 236

/** 5 đường lưới ngang cách đều từ đỉnh (40) xuống đường nền (204) khớp nhịp Analytics. */
export const CHART_Y_COORDS: number[] = Array.from(
  { length: 5 },
  (_, i) => CHART_PAD_TOP + (i * (CHART_BASELINE_Y - CHART_PAD_TOP)) / 4
);

/** 5 đường lưới ngang cho biểu đồ Dashboard với chiều cao mở rộng thoáng hơn (40..236). */
export const DASHBOARD_CHART_Y_COORDS: number[] = Array.from(
  { length: 5 },
  (_, i) =>
    DASHBOARD_CHART_PAD_TOP +
    (i * (DASHBOARD_CHART_BASELINE_Y - DASHBOARD_CHART_PAD_TOP)) / 4
);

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

/** Tính toán vị trí nhãn hiển thị giá trị luôn nằm phía trên đỉnh điểm dữ liệu và không tràn biên ngang. */
export function computeChartTooltipLayout({
  x,
  y,
  label,
  padLeft,
  padRight,
  svgW,
  charWidth = 7.4,
  badgeHeight = 22,
  gap = 12,
}: ChartTooltipLayoutInput) {
  const badgeW = Math.max(48, Math.round(label.length * charWidth + 16));
  const minCenter = padLeft + badgeW / 2 + 2;
  const maxCenter = Math.max(minCenter, svgW - padRight - badgeW / 2 - 2);
  const centerX = Math.min(Math.max(x, minCenter), maxCenter);
  const badgeY = Math.max(2, y - badgeHeight - gap);

  return {
    badgeW,
    badgeH: badgeHeight,
    badgeX: centerX - badgeW / 2,
    badgeY,
    centerX,
    textY: badgeY + badgeHeight / 2,
  };
}

/** Tạo đường Bezier mượt và vùng tô gradient khép kín xuống đường nền. */
export function buildSmoothChartPaths(
  points: { x: number; y: number }[],
  baselineY: number,
  padLeft: number,
  chartEndX: number
): { pathD: string; areaD: string } {
  if (points.length === 0) {
    const flat = `M ${padLeft},${baselineY} L ${chartEndX},${baselineY}`;
    return {
      pathD: flat,
      areaD: `${flat} L ${chartEndX},${baselineY} L ${padLeft},${baselineY} Z`,
    };
  }

  const fullCurvePoints = [
    { x: padLeft, y: points[0].y },
    ...points,
    { x: chartEndX, y: points[points.length - 1].y },
  ];

  let pathD = `M ${fullCurvePoints[0].x},${fullCurvePoints[0].y}`;
  for (let i = 0; i < fullCurvePoints.length - 1; i++) {
    const p0 = fullCurvePoints[i];
    const p1 = fullCurvePoints[i + 1];
    const midX = p0.x + (p1.x - p0.x) / 2;
    pathD += ` C ${midX},${p0.y} ${midX},${p1.y} ${p1.x},${p1.y}`;
  }

  const areaD = `${pathD} L ${chartEndX},${baselineY} L ${padLeft},${baselineY} Z`;
  return { pathD, areaD };
}

/** Nội suy mượt tọa độ Y khi đổi tab kỹ năng (320ms cubic ease-out, tôn trọng reduced-motion). */
export function useInterpolatedYPoints(
  targetYPoints: number[],
  duration = 320,
  shouldAnimate = true
): number[] {
  const [currentYPoints, setCurrentYPoints] = useState<number[]>(targetYPoints);
  const currentYRef = useRef<number[]>(targetYPoints);
  const startYRef = useRef<number[]>(targetYPoints);
  const startTimeRef = useRef<number>(0);
  const animFrameRef = useRef<number | null>(null);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!shouldAnimate || prefersReducedMotion) {
      currentYRef.current = [...targetYPoints];
      animFrameRef.current = requestAnimationFrame(() => {
        setCurrentYPoints(targetYPoints);
      });
      return () => {
        if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      };
    }

    startYRef.current =
      currentYRef.current.length === targetYPoints.length
        ? [...currentYRef.current]
        : [...targetYPoints];
    startTimeRef.current = performance.now();

    const animate = (now: number) => {
      const elapsed = now - startTimeRef.current;
      const progress = Math.min(1, elapsed / duration);
      const ease = 1 - Math.pow(1 - progress, 3);

      const nextY = startYRef.current.map((startVal, idx) => {
        const targetVal = targetYPoints[idx] ?? startVal;
        return startVal + (targetVal - startVal) * ease;
      });

      currentYRef.current = nextY;
      setCurrentYPoints(nextY);

      if (progress < 1) {
        animFrameRef.current = requestAnimationFrame(animate);
      }
    };

    animFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [targetYPoints, duration, shouldAnimate]);

  return currentYPoints;
}

/** Đo bề rộng khung biểu đồ để dựng viewBox 1:1 với pixel. */
export function useChartWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(CHART_DEFAULT_WIDTH);

  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    const update = () => {
      const w = Math.round(el.clientWidth || el.getBoundingClientRect().width);
      if (w >= CHART_PAD_LEFT + CHART_PAD_RIGHT + 40) setWidth(w);
    };

    update();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", update);
      return () => window.removeEventListener("resize", update);
    }
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return { ref, width };
}
