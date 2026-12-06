import { existsSync } from "node:fs";
import { defineConfig } from "prisma/config";

// Khi có prisma.config.ts, Prisma 6.13+ bỏ qua tự nạp .env; chỉ nạp nếu tồn tại .env và không ghi đè env có sẵn.
if (existsSync(".env")) {
  process.loadEnvFile(".env");
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
});
