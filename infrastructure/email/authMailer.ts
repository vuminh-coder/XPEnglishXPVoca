import {
  getResendFromEmail,
  isAuthMailerReadyForRuntime,
} from "@/infrastructure/config/contactConfig";
import { maskEmailForLog } from "./authMailMetrics";

export { isAuthMailerReadyForRuntime };

/**
 * Lightweight transactional auth mailer adapter.
 * Uses Resend HTTP API when both `RESEND_API_KEY` and `RESEND_FROM_EMAIL` are configured;
 * never falls back blindly to an unverified default sender address.
 */

export interface SendPasswordResetEmailParams {
  to: string;
  displayName?: string | null;
  resetUrl: string;
  expiresMinutes: number;
}

export interface SendEmailVerificationParams {
  to: string;
  displayName?: string | null;
  verifyUrl: string;
  expiresHours: number;
}

export interface MailDeliveryResult {
  delivered: boolean;
  provider: "resend" | "dev-log" | "unconfigured";
  statusCode?: number;
  reason?: string;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function extractQueryToken(rawUrl: string): string {
  try {
    return new URL(rawUrl).searchParams.get("token") || "";
  } catch {
    return "";
  }
}

async function dispatchAuthTransactionalEmail(params: {
  to: string;
  subject: string;
  text: string;
  html: string;
  devPreviewLog: string;
  missingKeyWarningLabel: string;
}): Promise<MailDeliveryResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail = getResendFromEmail();

  if (apiKey) {
    if (!fromEmail) {
      console.warn(
        `[AuthMailer] RESEND_FROM_EMAIL is missing while RESEND_API_KEY is set; skipped dispatch for ${maskEmailForLog(params.to)}.`
      );
      return {
        delivered: false,
        provider: "unconfigured",
        reason: "missing_resend_from_email",
      };
    }

    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [params.to],
          subject: params.subject,
          html: params.html,
          text: params.text,
        }),
        signal: AbortSignal.timeout(10_000),
      });

      if (!response.ok) {
        const errorText = await response.text().catch(() => "");
        console.error(
          `[AuthMailer] Resend API rejected delivery (${response.status}) for ${maskEmailForLog(params.to)}:`,
          errorText.slice(0, 300)
        );
        return {
          delivered: false,
          provider: "resend",
          statusCode: response.status,
          reason: "resend_http_error",
        };
      }

      return { delivered: true, provider: "resend" };
    } catch (error) {
      console.error(
        `[AuthMailer] Failed to reach Resend API for ${maskEmailForLog(params.to)}:`,
        error instanceof Error ? error.message : String(error)
      );
      return {
        delivered: false,
        provider: "resend",
        reason: "resend_network_error",
      };
    }
  }

  if (process.env.NODE_ENV !== "production") {
    console.info(params.devPreviewLog);
    return { delivered: true, provider: "dev-log" };
  }

  console.warn(
    `[AuthMailer] RESEND_API_KEY is missing in production; ${params.missingKeyWarningLabel} could not be dispatched for ${maskEmailForLog(params.to)}.`
  );
  return {
    delivered: false,
    provider: "unconfigured",
    reason: "missing_resend_api_key",
  };
}

export async function sendPasswordResetEmail(
  params: SendPasswordResetEmailParams
): Promise<MailDeliveryResult> {
  const safeName = escapeHtml(params.displayName?.trim() || "bạn");
  const safeUrl = escapeHtml(params.resetUrl);
  const extractedToken = extractQueryToken(params.resetUrl);
  const safeToken = escapeHtml(extractedToken);
  const subject = "[XP English] Khôi phục mật khẩu tài khoản của bạn";

  const text = [
    `Xin chào ${params.displayName?.trim() || "bạn"},`,
    "",
    "Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản XP English của bạn.",
    `Vui lòng truy cập liên kết sau (hết hạn sau ${params.expiresMinutes} phút):`,
    params.resetUrl,
    ...(extractedToken ? ["", `Hoặc nhập mã xác nhận khôi phục (Token): ${extractedToken}`] : []),
    "",
    "Nếu bạn không thực hiện yêu cầu này, vui lòng bỏ qua email này.",
  ].join("\n");

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; color: #0f172a;">
      <h2 style="margin: 0 0 12px; color: #0059bb;">Khôi phục mật khẩu XP English</h2>
      <p style="margin: 0 0 16px; line-height: 1.6;">Xin chào <strong>${safeName}</strong>,</p>
      <p style="margin: 0 0 20px; line-height: 1.6;">
        Chúng tôi nhận được yêu cầu đặt lại mật khẩu. Liên kết bên dưới có hiệu lực trong
        <strong>${params.expiresMinutes} phút</strong>:
      </p>
      <p style="margin: 0 0 24px;">
        <a href="${safeUrl}" style="display: inline-block; background: #0059bb; color: #ffffff; text-decoration: none; padding: 12px 20px; border-radius: 10px; font-weight: 600;">
          Đặt lại mật khẩu ngay
        </a>
      </p>
      ${
        safeToken
          ? `<div style="margin: 0 0 18px; padding: 12px 14px; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 10px;">
        <div style="font-size: 12px; font-weight: 600; color: #475569; margin-bottom: 6px;">Hoặc sao chép mã xác nhận (Token) để nhập trực tiếp trên trang khôi phục:</div>
        <code style="display: block; font-size: 13px; font-family: ui-monospace, SFMono-Regular, monospace; color: #0f172a; word-break: break-all;">${safeToken}</code>
      </div>`
          : ""
      }
      <p style="margin: 0 0 12px; font-size: 13px; color: #475569; word-break: break-all;">
        Hoặc sao chép liên kết: ${safeUrl}
      </p>
      <p style="margin: 20px 0 0; font-size: 12px; color: #64748b;">
        Nếu bạn không yêu cầu đặt lại mật khẩu, hãy bỏ qua email này. Tài khoản của bạn vẫn an toàn.
      </p>
    </div>
  `.trim();

  return dispatchAuthTransactionalEmail({
    to: params.to,
    subject,
    text,
    html,
    devPreviewLog: `[AuthMailer Dev Preview] To=${maskEmailForLog(params.to)} | Expires=${params.expiresMinutes}m | ResetURL=${params.resetUrl}`,
    missingKeyWarningLabel: "password reset email",
  });
}

export async function sendEmailVerificationEmail(
  params: SendEmailVerificationParams
): Promise<MailDeliveryResult> {
  const safeName = escapeHtml(params.displayName?.trim() || "bạn");
  const safeUrl = escapeHtml(params.verifyUrl);
  const extractedToken = extractQueryToken(params.verifyUrl);
  const safeToken = escapeHtml(extractedToken);
  const subject = "[XP English] Xác minh địa chỉ email của bạn";

  const text = [
    `Xin chào ${params.displayName?.trim() || "bạn"},`,
    "",
    "Cảm ơn bạn đã đăng ký tài khoản tại XP English. Bạn có thể bắt đầu học ngay lập tức!",
    `Để bảo vệ tài khoản, thay đổi email đăng nhập và khôi phục quyền truy cập an toàn, vui lòng xác minh email trong vòng ${params.expiresHours} giờ tại liên kết:`,
    params.verifyUrl,
    ...(extractedToken ? ["", `Hoặc nhập mã xác minh trên trang xác thực: ${extractedToken}`] : []),
    "",
    "Nếu bạn không tạo tài khoản này, vui lòng bỏ qua email này.",
  ].join("\n");

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; color: #0f172a;">
      <h2 style="margin: 0 0 12px; color: #0059bb;">Xác minh email tài khoản XP English</h2>
      <p style="margin: 0 0 16px; line-height: 1.6;">Xin chào <strong>${safeName}</strong>,</p>
      <p style="margin: 0 0 20px; line-height: 1.6;">
        Chào mừng bạn đến với XP English! Bạn đã có thể học tập ngay bây giờ. Hãy nhấn nút bên dưới trong vòng
        <strong>${params.expiresHours} giờ</strong> để hoàn tất xác minh email nhằm bảo vệ tài khoản và xác thực thay đổi email khi cần:
      </p>
      <p style="margin: 0 0 24px;">
        <a href="${safeUrl}" style="display: inline-block; background: #0059bb; color: #ffffff; text-decoration: none; padding: 12px 20px; border-radius: 10px; font-weight: 600;">
          Xác minh email ngay
        </a>
      </p>
      ${
        safeToken
          ? `<div style="margin: 0 0 18px; padding: 12px 14px; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 10px;">
        <div style="font-size: 12px; font-weight: 600; color: #475569; margin-bottom: 6px;">Hoặc sao chép mã xác minh (Token):</div>
        <code style="display: block; font-size: 13px; font-family: ui-monospace, SFMono-Regular, monospace; color: #0f172a; word-break: break-all;">${safeToken}</code>
      </div>`
          : ""
      }
      <p style="margin: 0 0 12px; font-size: 13px; color: #475569; word-break: break-all;">
        Hoặc sao chép liên kết: ${safeUrl}
      </p>
      <p style="margin: 20px 0 0; font-size: 12px; color: #64748b;">
        Nếu bạn không tạo tài khoản này, vui lòng bỏ qua email này.
      </p>
    </div>
  `.trim();

  return dispatchAuthTransactionalEmail({
    to: params.to,
    subject,
    text,
    html,
    devPreviewLog: `[AuthMailer Dev Preview] Verification To=${maskEmailForLog(params.to)} | Expires=${params.expiresHours}h | VerifyURL=${params.verifyUrl}`,
    missingKeyWarningLabel: "verification email",
  });
}
