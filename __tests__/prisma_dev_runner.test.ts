import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { runGuardedPrismaCommand } from "../scripts/prisma-dev";

describe("scripts/prisma-dev — Guarded Prisma CLI runner using .env.local", () => {
  it("refuses BEFORE spawning prisma when .env.local is missing and .env points to prod host", async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "xp-prisma-dev-block-"));
    try {
      fs.writeFileSync(
        path.join(tmpDir, ".env"),
        'DATABASE_URL="postgresql://prod:secret@ep-prod-123.us-east-1.aws.neon.tech/neondb"\n',
        "utf8"
      );
      const spawnPrisma = vi.fn();

      await expect(
        runGuardedPrismaCommand(["migrate", "status"], {
          cwd: tmpDir,
          env: { NODE_ENV: "development" },
          customDevHosts: ["ep-dev-branch-456.us-east-1.aws.neon.tech"],
          spawnPrisma,
        })
      ).rejects.toThrow(/TỪ CHỐI CHẠY VÌ AN TOÀN DỮ LIỆU/);

      expect(spawnPrisma).not.toHaveBeenCalled();
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("loads .env.local ahead of .env and executes prisma against allowlisted dev branch host", async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "xp-prisma-dev-allow-"));
    try {
      fs.writeFileSync(
        path.join(tmpDir, ".env"),
        'DATABASE_URL="postgresql://prod:secret@ep-prod-123.us-east-1.aws.neon.tech/neondb"\nDIRECT_DATABASE_URL="postgresql://prod:secret@ep-prod-123.us-east-1.aws.neon.tech/neondb"\n',
        "utf8"
      );
      fs.writeFileSync(
        path.join(tmpDir, ".env.local"),
        'DATABASE_URL="postgresql://dev:secret@ep-dev-branch-456.us-east-1.aws.neon.tech/neondb"\nDIRECT_DATABASE_URL="postgresql://dev:secret@ep-dev-branch-456.us-east-1.aws.neon.tech/neondb"\n',
        "utf8"
      );

      const spawnPrisma = vi.fn(() => 0);
      const env: Record<string, string | undefined> = { NODE_ENV: "development" };

      const code = await runGuardedPrismaCommand(["migrate", "status"], {
        cwd: tmpDir,
        env,
        customDevHosts: ["ep-dev-branch-456.us-east-1.aws.neon.tech"],
        spawnPrisma,
      });

      expect(code).toBe(0);
      expect(spawnPrisma).toHaveBeenCalledTimes(1);
      expect(spawnPrisma).toHaveBeenCalledWith(
        ["migrate", "status"],
        expect.objectContaining({
          DATABASE_URL: "postgresql://dev:secret@ep-dev-branch-456.us-east-1.aws.neon.tech/neondb",
          DIRECT_DATABASE_URL:
            "postgresql://dev:secret@ep-dev-branch-456.us-east-1.aws.neon.tech/neondb",
        })
      );
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("rejects empty Prisma CLI arguments cleanly without spawning prisma", async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "xp-prisma-dev-args-"));
    try {
      fs.writeFileSync(
        path.join(tmpDir, ".env.local"),
        'DATABASE_URL="postgresql://dev:dev@127.0.0.1:5432/xp_dev"\n',
        "utf8"
      );
      const spawnPrisma = vi.fn();

      await expect(
        runGuardedPrismaCommand([], {
          cwd: tmpDir,
          env: { NODE_ENV: "development" },
          customDevHosts: [],
          spawnPrisma,
        })
      ).rejects.toThrow(/migrate status/);

      expect(spawnPrisma).not.toHaveBeenCalled();
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
