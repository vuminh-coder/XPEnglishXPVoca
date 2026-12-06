import { assertSafeVitestDatabaseEnvironment } from "./prisma/seedGuard";

// Chặn tuyệt đối mọi lượt chạy Vitest khi DATABASE_URL hoặc DIRECT_DATABASE_URL
// (từ env tiến trình hoặc .env/.env.local) không trỏ tới Postgres local hay host dev được cấp phép.
assertSafeVitestDatabaseEnvironment();
