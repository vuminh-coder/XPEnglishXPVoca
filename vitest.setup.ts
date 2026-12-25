import { loadLocalEnvFiles } from "./infrastructure/database/envLoader";
import { assertSafeVitestDatabaseEnvironment } from "./prisma/seedGuard";

// Nạp .env.local trước .env vào process.env để PrismaClient trong test không đọc nhầm .env gốc.
loadLocalEnvFiles(process.cwd(), process.env);

// Chặn tuyệt đối mọi lượt chạy Vitest khi DATABASE_URL hoặc DIRECT_DATABASE_URL
// (từ env tiến trình hoặc .env/.env.local) không trỏ tới Postgres local hay host dev được cấp phép.
assertSafeVitestDatabaseEnvironment();
