export const ORDER_TTL_MS = 15 * 60 * 1000; // 15 phút (Q4)
export const ORDER_REUSE_BUFFER_MS = 60 * 1000; // Chỉ tái dùng đơn PENDING còn ít nhất 60s
export const MAX_CONCURRENT_PENDING_ORDERS = 2;
export const DAY_MS = 24 * 60 * 60 * 1000;
export const MAX_TRANSFER_SYNTAX_LENGTH = 20;
export const MASK_SENTINEL = "[REDACTED]";

export const GIFT_LABELS: Record<string, string> = {
  premium_owl: "Nón Cử Nhân Cú Vàng độc quyền",
  golden_badge: "Huy hiệu Vương Miện Vàng VIP",
};
