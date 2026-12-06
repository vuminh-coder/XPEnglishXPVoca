import type { PaymentProviderType } from "../types";
import { MockPaymentProvider } from "./mockProvider";
import { PayOSProvider } from "./payosProvider";
import {
  PaymentProvider,
  PaymentProviderError,
  ProviderRuntimeMode,
} from "./types";

let sharedTestMockProvider: MockPaymentProvider | null = null;

export function getSharedTestMockProvider(): MockPaymentProvider {
  if ((process.env.NODE_ENV || "").toLowerCase() === "production") {
    throw new PaymentProviderError(
      "PROVIDER_MODE_FORBIDDEN",
      "Không được phép dùng MockPaymentProvider ở môi trường production.",
      { retryable: false, statusHint: 500 }
    );
  }
  if (!sharedTestMockProvider) {
    sharedTestMockProvider = new MockPaymentProvider();
  }
  return sharedTestMockProvider;
}

export function resolveProviderRuntimeMode(
  env: Record<string, string | undefined> = process.env
): ProviderRuntimeMode {
  const rawMode = (env.PAYMENT_PROVIDER_MODE || "").trim().toLowerCase();
  const nodeEnv = (env.NODE_ENV || "development").trim().toLowerCase();

  if (rawMode === "mock") {
    if (nodeEnv === "production") {
      throw new PaymentProviderError(
        "PROVIDER_MODE_FORBIDDEN",
        "Cấm sử dụng PAYMENT_PROVIDER_MODE=mock khi NODE_ENV=production.",
        { retryable: false, statusHint: 500 }
      );
    }
    return "mock";
  }

  if (rawMode === "live") {
    return "live";
  }

  return "sandbox";
}

export function getPaymentProvider(
  providerType?: PaymentProviderType,
  env: Record<string, string | undefined> = process.env
): PaymentProvider {
  const resolvedType =
    providerType ??
    ((env.PAYMENT_PROVIDER || "PAYOS").trim().toUpperCase() as PaymentProviderType);

  if (resolvedType !== "PAYOS") {
    throw new PaymentProviderError(
      "PROVIDER_CONFIG_MISSING",
      `Nhà cung cấp ${resolvedType} chưa được kích hoạt trong đợt này.`,
      { retryable: false, statusHint: 501 }
    );
  }

  const mode = resolveProviderRuntimeMode(env);
  if (mode === "mock") {
    const checksumKey = env.PAYOS_CHECKSUM_KEY?.trim();
    const expectedAccountNumber = env.PAYOS_ACCOUNT_NUMBER?.trim() || null;
    return checksumKey || expectedAccountNumber
      ? new MockPaymentProvider({ checksumKey, expectedAccountNumber })
      : getSharedTestMockProvider();
  }

  return new PayOSProvider({
    clientId: env.PAYOS_CLIENT_ID ?? "",
    apiKey: env.PAYOS_API_KEY ?? "",
    checksumKey: env.PAYOS_CHECKSUM_KEY ?? "",
    expectedAccountNumber: env.PAYOS_ACCOUNT_NUMBER?.trim() || null,
    mode,
    baseURL: env.PAYOS_BASE_URL?.trim() || null,
  });
}
