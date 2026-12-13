import { getResendFromEmail } from "@/infrastructure/config/contactConfig";
import { maskEmailForLog } from "./authMailMetrics";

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

export async function sendPasswordResetEmail(
  params: SendPasswordResetEmailParams
): Promise<MailDeliveryResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail = getResendFromEmail();

  const safeName = escapeHtml(params.displayName?.trim() || "bạn");
  const safeUrl = escapeHtml(params.resetUrl);
  let extractedToken = "";
  try {
    extractedToken = new URL(params.resetUrl).searchParams.get("token") || "";
  } catch {
    extractedToken = "";
  }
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
          subject,
          html,
          text,
        }),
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
        error
      );
      return {
        delivered: false,
        provider: "resend",
        reason: "resend_network_error",
      };
    }
  }

  if (process.env.NODE_ENV !== "production") {
    console.info(
      `[AuthMailer Dev Preview] To=${maskEmailForLog(params.to)} | Expires=${params.expiresMinutes}m | ResetURL=${params.resetUrl}`
    );
    return { delivered: true, provider: "dev-log" };
  }

  console.warn(
    `[AuthMailer] RESEND_API_KEY is missing in production; password reset email could not be dispatched for ${maskEmailForLog(params.to)}.`
  );
  return {
    delivered: false,
    provider: "unconfigured",
    reason: "missing_resend_api_key",
  };
}
