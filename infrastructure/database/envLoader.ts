import fs from "node:fs";
import path from "node:path";

const DEFAULT_ENV_FILENAMES = [".env.local", ".env"] as const;

function parseEnvFileInto(
  filePath: string,
  targetEnv: Record<string, string | undefined>
): boolean {
  if (!fs.existsSync(filePath)) return false;
  const content = fs.readFileSync(filePath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const withoutExport = trimmed.startsWith("export ")
      ? trimmed.slice("export ".length).trim()
      : trimmed;
    const eqIdx = withoutExport.indexOf("=");
    if (eqIdx === -1) continue;
    const key = withoutExport.slice(0, eqIdx).trim();
    if (!key || targetEnv[key] !== undefined) continue;

    let val = withoutExport.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    targetEnv[key] = val;
  }
  return true;
}

/**
 * Nạp .env.local trước .env theo đúng thứ tự ưu tiên của Next.js,
 * không ghi đè các biến đã được đặt sẵn trong shell/targetEnv.
 */
export function loadLocalEnvFiles(
  rootDir: string = process.cwd(),
  targetEnv: Record<string, string | undefined> = process.env
): string[] {
  const loadedFiles: string[] = [];
  for (const filename of DEFAULT_ENV_FILENAMES) {
    if (parseEnvFileInto(path.resolve(rootDir, filename), targetEnv)) {
      loadedFiles.push(filename);
    }
  }
  return loadedFiles;
}
