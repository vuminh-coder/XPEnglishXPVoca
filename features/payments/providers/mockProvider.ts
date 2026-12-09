import { redactSensitivePayload } from "../services/redaction";
import {
  PayOSProvider,
  buildPayosSortedQuerySignature,
  sanitizePayosDescription,
} from "./payosProvider";
import {
  PaymentProvider,
  PaymentProviderError,
  ProviderCancelOutput,
  ProviderCreatePaymentInput,
  ProviderCreatePaymentOutput,
  ProviderNormalizedStatus,
  ProviderOrderStatusOutput,
  ProviderWebhookVerifyInput,
  ProviderWebhookVerifyOutput,
} from "./types";

export interface MockOrderGatewayState {
  status: ProviderNormalizedStatus;
  amountVnd: number;
  paidAmountVnd: number;
  paidAt: Date | null;
  providerEventId: string | null;
}

export function signMockPayosWebhook(
  data: {
    orderCode: number;
    amount: number;
    description: string;
    accountNumber: string;
    reference: string;
    transactionDateTime: string;
    currency: string;
    paymentLinkId: string;
    code: string;
    desc: string;
    counterAccountBankId?: string | null;
    counterAccountBankName?: string | null;
    counterAccountName?: string | null;
    counterAccountNumber?: string | null;
    virtualAccountName?: string | null;
    virtualAccountNumber?: string | null;
  },
  checksumKey: string,
  options: { code?: string; desc?: string; success?: boolean } = {}
): string {
  const payloadData = {
    counterAccountBankId: null,
    counterAccountBankName: null,
    counterAccountName: null,
    counterAccountNumber: null,
    virtualAccountName: null,
    virtualAccountNumber: null,
    ...data,
  };
  const signature = buildPayosSortedQuerySignature(
    payloadData as Record<string, unknown>,
    checksumKey
  );
  return JSON.stringify({
    code: options.code ?? "00",
    desc: options.desc ?? "success",
    success: options.success ?? true,
    data: payloadData,
    signature,
  });
}

/**
 * Sandbox/Mock provider for unit, integration, and adversarial testing.
 * Reuses PayOSProvider.verifyWebhook for identical cryptographic signature enforcement.
 */
export class MockPaymentProvider implements PaymentProvider {
  public readonly providerType = "PAYOS" as const;
  public readonly providerMode = "mock" as const;
  private readonly verifierDelegate: PayOSProvider;
  private readonly orders = new Map<string, MockOrderGatewayState>();
  private transientFailureMode: "NONE" | "CREATE_FAIL" | "STATUS_503" = "NONE";

  constructor(options: { checksumKey?: string; expectedAccountNumber?: string | null } = {}) {
    const checksumKey =
      options.checksumKey?.trim() || "mock_sandbox_checksum_key_for_tests_only_2026";
    this.verifierDelegate = new PayOSProvider({
      clientId: "mock_client_id",
      apiKey: "mock_api_key",
      checksumKey,
      expectedAccountNumber: options.expectedAccountNumber ?? null,
      mode: "sandbox",
    });
  }

  public setTransientFailureMode(mode: "NONE" | "CREATE_FAIL" | "STATUS_503"): void {
    this.transientFailureMode = mode;
  }

  public setMockOrderState(
    orderCode: bigint,
    patch: Partial<MockOrderGatewayState>
  ): void {
    const key = orderCode.toString();
    const current = this.orders.get(key) ?? {
      status: "PENDING" as ProviderNormalizedStatus,
      amountVnd: 0,
      paidAmountVnd: 0,
      paidAt: null,
      providerEventId: null,
    };
    this.orders.set(key, { ...current, ...patch });
  }

  public async createPayment(
    input: ProviderCreatePaymentInput
  ): Promise<ProviderCreatePaymentOutput> {
    if (this.transientFailureMode === "CREATE_FAIL") {
      throw new PaymentProviderError(
        "PROVIDER_UNAVAILABLE",
        "Mock PayOS gateway failure.",
        { retryable: true, statusHint: 503 }
      );
    }

    const codeStr = input.providerOrderCode.toString();
    const safeDesc = sanitizePayosDescription(input.description);
    this.orders.set(codeStr, {
      status: "PENDING",
      amountVnd: input.amountVnd,
      paidAmountVnd: 0,
      paidAt: null,
      providerEventId: null,
    });

    return {
      providerPaymentLinkId: `mock_link_${codeStr}`,
      checkoutUrl: `${new URL(input.appBaseUrl).origin}/premium/checkout?orderId=${encodeURIComponent(
        input.orderId
      )}&mockPayCode=${codeStr}`,
      qrCodeData: `MOCK-VIETQR:${codeStr}:${input.amountVnd}:${safeDesc}`,
      transferSyntax: safeDesc,
      bin: "970422",
      accountNumberMasked: "******1234",
    };
  }

  public async verifyWebhook(
    input: ProviderWebhookVerifyInput
  ): Promise<ProviderWebhookVerifyOutput> {
    return this.verifierDelegate.verifyWebhook(input);
  }

  public async getStatus(orderCode: bigint): Promise<ProviderOrderStatusOutput> {
    if (this.transientFailureMode === "STATUS_503") {
      throw new PaymentProviderError(
        "PROVIDER_UNAVAILABLE",
        "Mock PayOS status endpoint unavailable.",
        { retryable: true, statusHint: 503 }
      );
    }

    const state = this.orders.get(orderCode.toString());
    if (!state) {
      throw new PaymentProviderError(
        "PROVIDER_NOT_FOUND",
        "Mock order not found.",
        { retryable: false, statusHint: 404 }
      );
    }

    return {
      providerOrderCode: orderCode,
      status: state.status,
      amountVnd: state.amountVnd,
      paidAmountVnd: state.paidAmountVnd,
      remainingAmountVnd: Math.max(0, state.amountVnd - state.paidAmountVnd),
      providerEventId: state.providerEventId,
      paidAt: state.paidAt,
      rawMasked: (redactSensitivePayload({
        orderCode: orderCode.toString(),
        status: state.status,
        amountVnd: state.amountVnd,
      }) ?? {}) as Record<string, unknown>,
    };
  }

  public async cancel(orderCode: bigint): Promise<ProviderCancelOutput> {
    const key = orderCode.toString();
    const current = this.orders.get(key);
    if (!current) {
      throw new PaymentProviderError(
        "PROVIDER_NOT_FOUND",
        "Mock order not found.",
        { retryable: false, statusHint: 404 }
      );
    }
    this.orders.set(key, { ...current, status: "CANCELLED" });
    return {
      providerOrderCode: orderCode,
      status: "CANCELLED",
      cancelledAt: new Date(),
    };
  }
}
