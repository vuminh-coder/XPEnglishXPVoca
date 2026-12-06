import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  PayOSProvider,
  buildPayosSortedQuerySignature,
  parsePayosDateTimeToUtc,
} from "../features/payments/providers/payosProvider";
import {
  MockPaymentProvider,
  signMockPayosWebhook,
} from "../features/payments/providers/mockProvider";
import { getPaymentProvider } from "../features/payments/providers/registry";
import { PaymentProviderError } from "../features/payments/providers/types";

const TEST_CHECKSUM = "test_checksum_key_32_bytes_minimum_value_ok";

function signObjLikePayos(data: Record<string, unknown>, key = TEST_CHECKSUM): string {
  return buildPayosSortedQuerySignature(data, key);
}

describe("Payments V2 S3 — PayOS Adapter, Sandbox Mock & Signature Security", () => {
  it("parses PayOS Vietnam UTC+7 date strings accurately to UTC Date", () => {
    const parsed = parsePayosDateTimeToUtc("2026-12-07 14:30:05");
    expect(parsed).not.toBeNull();
    expect(parsed?.toISOString()).toBe("2026-12-07T07:30:05.000Z");
    expect(parsePayosDateTimeToUtc("not-a-date")).toBeNull();
    expect(parsePayosDateTimeToUtc("2026-13-45 25:00:00")).toBeNull();
  });

  it("creates server-anchored returnUrl/cancelUrl and safe short description in PayOS createPayment", async () => {
    let capturedBody: Record<string, unknown> | null = null;

    const fakeFetch: typeof fetch = async (_url, init) => {
      capturedBody = JSON.parse(String(init?.body ?? "{}")) as Record<string, unknown>;
      const responseData = {
        bin: "970422",
        accountNumber: "0386766688",
        accountName: "XP ENGLISH",
        amount: 828000,
        description: "XP1234567890",
        orderCode: 1234567890,
        currency: "VND",
        paymentLinkId: "plink_abc123",
        status: "PENDING",
        expiredAt: Math.floor(new Date("2026-12-07T01:15:00.000Z").getTime() / 1000),
        checkoutUrl: "https://pay.payos.vn/web/plink_abc123",
        qrCode: "000201010212...",
      };
      return new Response(
        JSON.stringify({
          code: "00",
          desc: "success",
          data: responseData,
          signature: signObjLikePayos(responseData),
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    };

    const provider = new PayOSProvider({
      clientId: "cid_test",
      apiKey: "ak_test",
      checksumKey: TEST_CHECKSUM,
      expectedAccountNumber: "0386766688",
      mode: "sandbox",
      fetchImpl: fakeFetch,
    });

    const res = await provider.createPayment({
      orderId: "ord_uuid_1",
      providerOrderCode: BigInt(1234567890),
      amountVnd: 828000,
      description: "XP1234567890=unsafe_suffix_longer_than_25",
      planName: "Gói 1 năm",
      expiresAt: new Date("2026-12-07T01:15:00.000Z"),
      appBaseUrl: "https://xpenglishvoca.vercel.app/",
    });

    expect(capturedBody).not.toBeNull();
    expect(capturedBody?.["returnUrl"]).toBe(
      "https://xpenglishvoca.vercel.app/premium/checkout?orderId=ord_uuid_1&result=return"
    );
    expect(capturedBody?.["cancelUrl"]).toBe(
      "https://xpenglishvoca.vercel.app/premium/checkout?orderId=ord_uuid_1&result=cancel"
    );
    expect(String(capturedBody?.["description"]).length).toBeLessThanOrEqual(25);
    expect(String(capturedBody?.["description"])).not.toContain("=");
    expect(res.providerPaymentLinkId).toBe("plink_abc123");
    expect(res.checkoutUrl).toBe("https://pay.payos.vn/web/plink_abc123");
    expect(res.accountNumberMasked).toBe("******6688");
  });

  it("verifies valid PayOS webhook via timingSafeEqual + masks secrets + flags account mismatch & non-credit", async () => {
    const provider = new PayOSProvider({
      clientId: "cid_test",
      apiKey: "ak_test",
      checksumKey: TEST_CHECKSUM,
      expectedAccountNumber: "0386766688",
      mode: "sandbox",
    });

    const data = {
      orderCode: 1234567890,
      amount: 828000,
      description: "XP1234567890",
      accountNumber: "0386766688",
      reference: "FT263410001",
      transactionDateTime: "2026-12-07 14:00:00",
      currency: "VND",
      paymentLinkId: "plink_abc123",
      code: "00",
      desc: "Thành công",
      counterAccountBankId: null,
      counterAccountBankName: null,
      counterAccountName: null,
      counterAccountNumber: "0912345678",
      virtualAccountName: null,
      virtualAccountNumber: null,
    };
    const validRaw = JSON.stringify({
      code: "00",
      desc: "success",
      success: true,
      data,
      signature: signObjLikePayos(data),
    });

    const ok = await provider.verifyWebhook({ rawBody: validRaw, headers: {} });
    expect(ok.status).toBe("VALID_PAYMENT");
    if (ok.status === "VALID_PAYMENT") {
      expect(ok.event.providerEventId).toBe("1234567890:FT263410001");
      expect(ok.event.amountVnd).toBe(828000);
      expect(ok.event.isIncomingCredit).toBe(true);
      expect(ok.event.receiverAccountMatches).toBe(true);
      expect(ok.event.occurredAt.toISOString()).toBe("2026-12-07T07:00:00.000Z");
      const maskedData = ok.event.maskedPayload.data as Record<string, unknown>;
      expect(maskedData.accountNumber).toBe("******6688");
      expect(maskedData.counterAccountNumber).toBe("******5678");
      expect(ok.event.maskedPayload.signature).toBe("[REDACTED]");
    }

    // Tampered amount after signing -> INVALID_SIGNATURE
    const tamperedRaw = JSON.stringify({
      code: "00",
      desc: "success",
      success: true,
      data: { ...data, amount: 1000 },
      signature: signObjLikePayos(data),
    });
    const tamperedRes = await provider.verifyWebhook({ rawBody: tamperedRaw, headers: {} });
    expect(tamperedRes.status).toBe("INVALID_SIGNATURE");

    // Wrong 1 hex char in signature -> INVALID_SIGNATURE
    const origSig = signObjLikePayos(data);
    const flippedSig = (origSig[0] === "a" ? "b" : "a") + origSig.slice(1);
    const badSigRes = await provider.verifyWebhook({
      rawBody: JSON.stringify({ code: "00", desc: "success", success: true, data, signature: flippedSig }),
      headers: {},
    });
    expect(badSigRes.status).toBe("INVALID_SIGNATURE");

    // Malformed JSON -> MALFORMED_PAYLOAD
    expect(
      (await provider.verifyWebhook({ rawBody: "{broken json", headers: {} })).status
    ).toBe("MALFORMED_PAYLOAD");

    // Receiver bank mismatch still verifies signature cleanly and sets receiverAccountMatches=false
    const wrongAccData = { ...data, accountNumber: "9999888877" };
    const wrongAccRes = await provider.verifyWebhook({
      rawBody: JSON.stringify({
        code: "00",
        desc: "success",
        success: true,
        data: wrongAccData,
        signature: signObjLikePayos(wrongAccData),
      }),
      headers: {},
    });
    expect(wrongAccRes.status).toBe("VALID_PAYMENT");
    if (wrongAccRes.status === "VALID_PAYMENT") {
      expect(wrongAccRes.event.receiverAccountMatches).toBe(false);
    }

    // Non-credit / unsuccessful code marks isIncomingCredit=false
    const failedCodeRes = await provider.verifyWebhook({
      rawBody: JSON.stringify({
        code: "01",
        desc: "failed",
        success: false,
        data: { ...data, code: "01" },
        signature: signObjLikePayos({ ...data, code: "01" }),
      }),
      headers: {},
    });
    expect(failedCodeRes.status).toBe("VALID_PAYMENT");
    if (failedCodeRes.status === "VALID_PAYMENT") {
      expect(failedCodeRes.event.isIncomingCredit).toBe(false);
    }
  });

  it("recognizes validly signed PayOS dashboard probe (orderCode=123) without accepting unsigned probes", async () => {
    const provider = new PayOSProvider({
      clientId: "cid_test",
      apiKey: "ak_test",
      checksumKey: TEST_CHECKSUM,
      mode: "sandbox",
    });

    const probeData = {
      orderCode: 123,
      amount: 3000,
      description: "VQRIO123",
      accountNumber: "12345678",
      reference: "TF230204212323",
      transactionDateTime: "2023-02-04 18:25:00",
      currency: "VND",
      paymentLinkId: "124c33293c43417ab7879e14c8d9eb18",
      code: "00",
      desc: "Thành công",
    };

    const validProbe = await provider.verifyWebhook({
      rawBody: JSON.stringify({
        code: "00",
        desc: "success",
        success: true,
        data: probeData,
        signature: signObjLikePayos(probeData),
      }),
      headers: {},
    });
    expect(validProbe.status).toBe("VERIFICATION_PROBE");

    const unsignedProbe = await provider.verifyWebhook({
      rawBody: JSON.stringify({
        code: "00",
        desc: "success",
        success: true,
        data: probeData,
        signature: createHmac("sha256", "wrong_key").update("bad").digest("hex"),
      }),
      headers: {},
    });
    expect(unsignedProbe.status).toBe("INVALID_SIGNATURE");
  });

  it("maps PayOS UNDERPAID status and classifies 429/5xx/timeouts as retryable PaymentProviderError", async () => {
    let mode: "UNDERPAID" | "RATE_LIMIT" | "NOT_FOUND" = "UNDERPAID";

    const fakeFetch: typeof fetch = async () => {
      if (mode === "RATE_LIMIT") {
        return new Response(JSON.stringify({ code: "429", desc: "Too many" }), {
          status: 429,
          headers: { "Content-Type": "application/json", "Retry-After": "0" },
        });
      }
      if (mode === "NOT_FOUND") {
        return new Response(JSON.stringify({ code: "101", desc: "Not found" }), {
          status: 404,
          headers: { "Content-Type": "application/json" },
        });
      }

      const data = {
        id: "plink_under",
        orderCode: 1234567890,
        amount: 828000,
        amountPaid: 500000,
        amountRemaining: 328000,
        status: "UNDERPAID",
        createdAt: "2026-12-07T07:00:00.000Z",
        transactions: [
          {
            reference: "FT_PARTIAL_1",
            amount: 500000,
            accountNumber: "0386766688",
            description: "XP1234567890",
            transactionDateTime: "2026-12-07 14:05:00",
            virtualAccountName: null,
            virtualAccountNumber: null,
            counterAccountBankId: null,
            counterAccountBankName: null,
            counterAccountName: null,
            counterAccountNumber: null,
          },
        ],
        cancellationReason: null,
        canceledAt: null,
      };
      return new Response(
        JSON.stringify({
          code: "00",
          desc: "success",
          data,
          signature: signObjLikePayos(data),
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    };

    const provider = new PayOSProvider({
      clientId: "cid_test",
      apiKey: "ak_test",
      checksumKey: TEST_CHECKSUM,
      mode: "sandbox",
      fetchImpl: fakeFetch,
      maxRetries: 0,
    });

    const under = await provider.getStatus(BigInt(1234567890));
    expect(under.status).toBe("UNDERPAID");
    expect(under.paidAmountVnd).toBe(500000);
    expect(under.remainingAmountVnd).toBe(328000);
    expect(under.providerEventId).toBe("1234567890:FT_PARTIAL_1");

    mode = "RATE_LIMIT";
    await expect(provider.getStatus(BigInt(1234567890))).rejects.toSatisfy(
      (err: unknown) => err instanceof PaymentProviderError && err.retryable === true && err.statusHint === 503
    );

    mode = "NOT_FOUND";
    await expect(provider.getStatus(BigInt(1234567890))).rejects.toSatisfy(
      (err: unknown) => err instanceof PaymentProviderError && err.retryable === false && err.code === "PROVIDER_NOT_FOUND"
    );
  });

  it("supports deterministic MockPaymentProvider for tests and blocks mock mode in NODE_ENV=production", async () => {
    const mock = new MockPaymentProvider({ checksumKey: TEST_CHECKSUM });
    const created = await mock.createPayment({
      orderId: "ord_mock_1",
      providerOrderCode: BigInt(1000000001),
      amountVnd: 99000,
      description: "XP1000000001",
      planName: "Gói 1 tháng",
      expiresAt: new Date("2026-12-07T02:15:00.000Z"),
      appBaseUrl: "http://localhost:3000",
    });
    expect(created.checkoutUrl).toContain("1000000001");

    mock.setMockOrderState(BigInt(1000000001), {
      status: "PAID",
      paidAmountVnd: 99000,
      paidAt: new Date("2026-12-07T02:02:00.000Z"),
    });
    const status = await mock.getStatus(BigInt(1000000001));
    expect(status.status).toBe("PAID");

    const signedWebhookRaw = signMockPayosWebhook(
      {
        orderCode: 1000000001,
        amount: 99000,
        description: "XP1000000001",
        accountNumber: "0000001234",
        reference: "MOCKREF001",
        transactionDateTime: "2026-12-07 09:02:00",
        currency: "VND",
        paymentLinkId: created.providerPaymentLinkId ?? "mock_link",
        code: "00",
        desc: "Thành công",
      },
      TEST_CHECKSUM
    );
    const verified = await mock.verifyWebhook({ rawBody: signedWebhookRaw, headers: {} });
    expect(verified.status).toBe("VALID_PAYMENT");

    // Production guard: refuses PAYMENT_PROVIDER_MODE=mock when NODE_ENV=production
    expect(() =>
      getPaymentProvider("PAYOS", {
        NODE_ENV: "production",
        PAYMENT_PROVIDER_MODE: "mock",
      })
    ).toThrowError(PaymentProviderError);
  });
});
