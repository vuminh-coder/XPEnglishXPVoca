import type { PrismaClient } from "@prisma/client";
import { pathToFileURL } from "node:url";
import { assertSafeSeedEnvironment } from "./seedGuard";

export interface SeedPlanDefinition {
  id: "monthly" | "yearly" | "lifetime";
  name: string;
  badge: string;
  durationDays: number | null;
  isLifetime: boolean;
  amountVnd: number;
  streakFreezesGift: number;
  unlockItemsJson: string[];
  active: boolean;
  sortOrder: number;
}

/**
 * Danh mục gói Premium chuẩn phía máy chủ (theo quyết định Giai đoạn 1.a):
 * - monthly: 99.000 VND / 30 ngày
 * - yearly: 828.000 VND / 456 ngày (15 tháng = 12 + 3 tháng tặng)
 * - lifetime: 1.490.000 VND / vĩnh viễn -> ngừng bán mới (active = false), giữ tương thích tài khoản cũ
 */
export const SERVER_PLAN_CATALOG_SEED: readonly SeedPlanDefinition[] = [
  {
    id: "monthly",
    name: "Gói 1 tháng",
    badge: "Linh hoạt",
    durationDays: 30,
    isLifetime: false,
    amountVnd: 99_000,
    streakFreezesGift: 1,
    unlockItemsJson: [],
    active: true,
    sortOrder: 1,
  },
  {
    id: "yearly",
    name: "Gói 1 năm",
    badge: "Đề xuất",
    durationDays: 456,
    isLifetime: false,
    amountVnd: 828_000,
    streakFreezesGift: 3,
    unlockItemsJson: ["premium_owl"],
    active: true,
    sortOrder: 2,
  },
  {
    id: "lifetime",
    name: "Gói trọn đời",
    badge: "Ngừng bán mới",
    durationDays: null,
    isLifetime: true,
    amountVnd: 1_490_000,
    streakFreezesGift: 99,
    unlockItemsJson: ["premium_owl", "golden_badge"],
    active: false,
    sortOrder: 3,
  },
];

export interface SeedPlanCatalogResult {
  dryRun: boolean;
  plans: SeedPlanDefinition[];
  upsertedCount: number;
}

export async function seedPlanCatalog(
  db: Pick<PrismaClient, "planCatalog">,
  options: { dryRun?: boolean } = {}
): Promise<SeedPlanCatalogResult> {
  const dryRun = options.dryRun ?? true;
  const plans = SERVER_PLAN_CATALOG_SEED.map((plan) => ({
    ...plan,
    unlockItemsJson: [...plan.unlockItemsJson],
  }));

  if (dryRun) {
    return {
      dryRun: true,
      plans,
      upsertedCount: 0,
    };
  }

  let upsertedCount = 0;
  for (const plan of plans) {
    await db.planCatalog.upsert({
      where: { id: plan.id },
      update: {
        name: plan.name,
        badge: plan.badge,
        durationDays: plan.durationDays,
        isLifetime: plan.isLifetime,
        amountVnd: plan.amountVnd,
        streakFreezesGift: plan.streakFreezesGift,
        unlockItemsJson: plan.unlockItemsJson,
        active: plan.active,
        sortOrder: plan.sortOrder,
      },
      create: {
        id: plan.id,
        name: plan.name,
        badge: plan.badge,
        durationDays: plan.durationDays,
        isLifetime: plan.isLifetime,
        amountVnd: plan.amountVnd,
        streakFreezesGift: plan.streakFreezesGift,
        unlockItemsJson: plan.unlockItemsJson,
        active: plan.active,
        sortOrder: plan.sortOrder,
      },
    });
    upsertedCount += 1;
  }

  return {
    dryRun: false,
    plans,
    upsertedCount,
  };
}

async function runCli() {
  const args = new Set(process.argv.slice(2));
  const dryRun = !args.has("--apply");
  const { PrismaClient: ClientCtor } = await import("@prisma/client");

  assertSafeSeedEnvironment();
  const prisma = new ClientCtor();
  try {
    const result = await seedPlanCatalog(prisma, { dryRun });
    if (result.dryRun) {
      console.log("[seed-plans] DRY-RUN (không ghi DB). Chạy kèm --apply để upsert PlanCatalog:");
      for (const p of result.plans) {
        console.log(
          `  - ${p.id}: amountVnd=${p.amountVnd}, durationDays=${p.durationDays ?? "LIFETIME"}, active=${p.active}`
        );
      }
      return;
    }
    console.log(`[seed-plans] Đã upsert ${result.upsertedCount} gói vào plan_catalog.`);
  } finally {
    await prisma.$disconnect();
  }
}

const isMainModule =
  typeof process !== "undefined" &&
  Array.isArray(process.argv) &&
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMainModule) {
  runCli().catch((err) => {
    console.error("[seed-plans] Lỗi:", err instanceof Error ? err.message : err);
    process.exit(1);
  });
}
