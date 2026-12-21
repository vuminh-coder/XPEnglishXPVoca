"use client";

import React, { useState } from "react";
import { Card, Button, Badge, Modal } from "@/shared/components/ui";
import { CreditCard, RotateCcw, AlertTriangle } from "lucide-react";

export interface AdminPaymentV2OrderItem {
  id: string;
  planId: string;
  amountVnd: number;
  currency: string;
  status: string;
  provider: string;
  providerOrderCode: string;
  transferSyntax: string | null;
  paidAt: string | null;
  refundedAt?: string | null;
  cancelledAt?: string | null;
  createdAt: string;
  user?: {
    username: string | null;
    fullName: string | null;
    email: string | null;
  } | null;
  entitlement?: {
    id: string;
    status: string;
    endsAt?: string | null;
    isLifetime?: boolean;
    revokedAt?: string | null;
    revokeReason?: string | null;
  } | null;
}

const ORDER_STATUS_BADGE: Record<
  string,
  "success" | "warning" | "danger" | "neutral" | "primary"
> = {
  PAID: "success",
  PENDING: "warning",
  NEEDS_REVIEW: "warning",
  REFUNDED: "danger",
  CANCELLED: "danger",
  FAILED: "danger",
  EXPIRED: "neutral",
};

const FILTER_OPTIONS = [
  { value: "", label: "Tất cả trạng thái" },
  { value: "PAID", label: "Đã thanh toán (PAID)" },
  { value: "NEEDS_REVIEW", label: "Cần đối soát (NEEDS_REVIEW)" },
  { value: "PENDING", label: "Đang chờ (PENDING)" },
  { value: "REFUNDED", label: "Đã hoàn tiền (REFUNDED)" },
  { value: "CANCELLED", label: "Đã hủy (CANCELLED)" },
  { value: "EXPIRED", label: "Hết hạn (EXPIRED)" },
];

export interface AdminPaymentsV2SectionProps {
  orders: AdminPaymentV2OrderItem[];
  statusFilter: string;
  isLoading: boolean;
  onChangeFilter: (status: string) => void;
  onRefresh: () => void;
  onConfirmRefund: (orderId: string, reason: string) => Promise<{ ok: boolean; error?: string }>;
}

export function AdminPaymentsV2Section({
  orders,
  statusFilter,
  isLoading,
  onChangeFilter,
  onRefresh,
  onConfirmRefund,
}: AdminPaymentsV2SectionProps) {
  const [refundTarget, setRefundTarget] = useState<AdminPaymentV2OrderItem | null>(null);
  const [refundReason, setRefundReason] = useState("");
  const [refundError, setRefundError] = useState<string | null>(null);
  const [submittingRefund, setSubmittingRefund] = useState(false);

  const openRefundDialog = (order: AdminPaymentV2OrderItem) => {
    setRefundTarget(order);
    setRefundReason("");
    setRefundError(null);
  };

  const closeRefundDialog = () => {
    if (submittingRefund) return;
    setRefundTarget(null);
    setRefundReason("");
    setRefundError(null);
  };

  const handleRefundSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!refundTarget || submittingRefund) return;

    const cleanReason = refundReason.trim();
    if (cleanReason.length < 3) {
      setRefundError("Vui lòng nhập lý do hoàn tiền tối thiểu 3 ký tự.");
      return;
    }

    setSubmittingRefund(true);
    setRefundError(null);
    const res = await onConfirmRefund(refundTarget.id, cleanReason);
    setSubmittingRefund(false);

    if (!res.ok) {
      setRefundError(res.error || "Không thể hoàn tiền đơn hàng lúc này.");
      return;
    }

    setRefundTarget(null);
    setRefundReason("");
    setRefundError(null);
  };

  return (
    <>
      <Card variant="bezel" noPadding className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <span className="text-xs font-black uppercase tracking-wider text-brand-text flex items-center gap-1.5">
              <CreditCard className="h-3.5 w-3.5" /> Hệ thống thanh toán Payments V2 (PayOS)
            </span>
            <h2 className="text-base font-black text-main mt-0.5">
              Đơn hàng V2 & Quản lý hoàn tiền ({orders.length})
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="admin-v2-status-filter" className="sr-only">
              Lọc trạng thái đơn V2
            </label>
            <select
              id="admin-v2-status-filter"
              value={statusFilter}
              onChange={(e) => onChangeFilter(e.target.value)}
              className="py-1.5 px-3 text-xs font-bold rounded-xl bg-surface-input border-[1.5px] border-theme text-main cursor-pointer focus:outline-none focus:border-brand"
            >
              {FILTER_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <Button variant="secondary" size="sm" onClick={onRefresh} disabled={isLoading}>
              {isLoading ? "Đang tải..." : "Làm mới V2"}
            </Button>
          </div>
        </div>

        {orders.length === 0 ? (
          <div className="rounded-xl border border-dashed border-theme p-6 text-center text-xs text-sub">
            Chưa có đơn hàng Payments V2 nào khớp bộ lọc hiện tại.
          </div>
        ) : (
          <div className="space-y-2.5">
            {orders.map((order) => {
              const badgeVariant = ORDER_STATUS_BADGE[order.status] ?? "neutral";
              const userDisplay = order.user
                ? `${order.user.fullName || "Học viên"} (@${order.user.username || "user"})`
                : "Tài khoản đã ẩn danh (đã xóa)";

              return (
                <div
                  key={order.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border border-theme bg-canvas-subtle"
                >
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-main break-words">
                        {userDisplay}
                      </span>
                      <Badge variant="primary">
                        {order.planId.toUpperCase()} · {order.amountVnd.toLocaleString("vi-VN")}₫
                      </Badge>
                      <Badge variant={badgeVariant}>{order.status}</Badge>
                      {order.entitlement?.status && (
                        <Badge
                          variant={
                            order.entitlement.status === "ACTIVE"
                              ? "success"
                              : order.entitlement.status === "REVOKED"
                              ? "danger"
                              : "neutral"
                          }
                        >
                          ENT:{order.entitlement.status}
                        </Badge>
                      )}
                    </div>
                    <div className="text-xs text-sub font-mono break-all">
                      Mã CK:{" "}
                      <strong className="text-main">
                        {order.transferSyntax || `XP${order.providerOrderCode}`}
                      </strong>
                      {order.user?.email ? ` · ${order.user.email}` : ""}
                      {order.refundedAt
                        ? ` · Hoàn lúc ${new Date(order.refundedAt).toLocaleString("vi-VN")}`
                        : ""}
                    </div>
                  </div>

                  {order.status === "PAID" && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => openRefundDialog(order)}
                      className="shrink-0"
                    >
                      <RotateCcw className="w-3.5 h-3.5 mr-1.5 text-crimson-text" />
                      Hoàn tiền & thu hồi
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <Modal
        open={Boolean(refundTarget)}
        onClose={closeRefundDialog}
        title="Xác nhận hoàn tiền đơn hàng V2"
        subtitle={
          refundTarget
            ? `Đơn ${refundTarget.transferSyntax || refundTarget.providerOrderCode} (${refundTarget.amountVnd.toLocaleString("vi-VN")}₫)`
            : undefined
        }
      >
        <form onSubmit={handleRefundSubmit} className="space-y-4">
          <div className="rounded-xl border border-amber-accent/35 bg-amber-tint/55 p-3.5 flex items-start gap-2.5 text-xs text-main">
            <AlertTriangle className="w-4 h-4 text-amber-text shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              Thao tác này sẽ chuyển đơn hàng sang trạng thái <strong>REFUNDED</strong>, thu hồi quyền lợi Premium liên kết (<strong>REVOKED</strong>), tính lại trạng thái gói của người dùng và ghi nhận <strong>AuditLog</strong>.
            </p>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="admin-refund-reason" className="block text-xs font-bold text-sub">
              Lý do hoàn tiền (bắt buộc)
            </label>
            <input
              id="admin-refund-reason"
              type="text"
              value={refundReason}
              onChange={(e) => setRefundReason(e.target.value)}
              maxLength={400}
              required
              placeholder="Ví dụ: Hoàn tiền theo yêu cầu hỗ trợ khách hàng"
              className="w-full py-2.5 px-3.5 text-sm font-medium rounded-xl bg-surface-input border-[1.5px] border-theme text-main placeholder:text-muted-theme focus:bg-surface focus:outline-none focus:border-brand focus:ring-3 focus:ring-[var(--color-primary-ring)] transition-all"
            />
          </div>

          {refundError && (
            <p role="alert" className="text-xs font-semibold text-crimson-text">
              {refundError}
            </p>
          )}

          <div className="pt-2 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={closeRefundDialog}
              disabled={submittingRefund}
            >
              Hủy bỏ
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={submittingRefund}
            >
              {submittingRefund ? "Đang xử lý..." : "Xác nhận hoàn tiền"}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
