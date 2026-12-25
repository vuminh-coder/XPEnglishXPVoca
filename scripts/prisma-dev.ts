import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { loadLocalEnvFiles } from "../infrastructure/database/envLoader";
import { sanitizeSecretOutput } from "../infrastructure/database/schemaDriftChecker";
import { assertSafeSeedEnvironment } from "../prisma/seedGuard";

export interface PrismaDevRunnerOptions {
  cwd?: string;
  env?: Record<string, string | undefined>;
  customDevHosts?: readonly string[];
  spawnPrisma?: (
    args: string[],
    env: Record<string, string | undefined>
  ) => number;
}

function defaultSpawnPrisma(
  args: string[],
  env: Record<string, string | undefined>,
  cwd: string
): number {
  const prismaCliEntry = path.join(cwd, "node_modules", "prisma", "build", "index.js");
  if (!fs.existsSync(prismaCliEntry)) {
    throw new Error("[prisma:dev] Không tìm thấy node_modules/prisma/build/index.js.");
  }

  const sanitizedEnv: Record<string, string> = {};
  for (const [key, val] of Object.entries(env)) {
    if (val !== undefined) {
      sanitizedEnv[key] = val;
    }
  }

  const result = spawnSync(process.execPath, [prismaCliEntry, ...args], {
    cwd,
    env: sanitizedEnv as NodeJS.ProcessEnv,
    stdio: "inherit",
  });

  if (result.error) {
    throw result.error;
  }
  return result.status ?? 1;
}

/**
 * Chạy Prisma CLI ưu tiên biến môi trường trong .env.local (trước .env),
 * đồng thời chặn tuyệt đối mọi thao tác nếu host DB không nằm trong danh sách local/dev an toàn.
 */
export async function runGuardedPrismaCommand(
  rawArgs: string[],
  options: PrismaDevRunnerOptions = {}
): Promise<number> {
  const cwd = options.cwd ?? process.cwd();
  const env = options.env ?? process.env;
  const cleanedArgs = rawArgs[0] === "--" ? rawArgs.slice(1) : rawArgs;

  if (cleanedArgs.length === 0) {
    throw new Error(
      "[prisma:dev] Thiếu lệnh Prisma. Ví dụ: npm run prisma:dev -- migrate status | npm run prisma:dev -- migrate resolve --applied <migration_name>"
    );
  }

  loadLocalEnvFiles(cwd, env);
  assertSafeSeedEnvironment(env, options.customDevHosts);

  const spawnFn =
    options.spawnPrisma ??
    ((args: string[], runnerEnv: Record<string, string | undefined>) =>
      defaultSpawnPrisma(args, runnerEnv, cwd));

  return spawnFn(cleanedArgs, env);
}

const isMainModule =
  typeof process !== "undefined" &&
  Array.isArray(process.argv) &&
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isMainModule) {
  runGuardedPrismaCommand(process.argv.slice(2))
    .then((exitCode) => {
      process.exit(exitCode);
    })
    .catch((err) => {
      const msg = err instanceof Error ? err.message : String(err);
      console.error(sanitizeSecretOutput(msg));
      process.exit(1);
    });
}
