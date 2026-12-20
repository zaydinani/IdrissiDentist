// Test environment: separate database, frozen secrets, plain-http cookies for supertest.
process.env.NODE_ENV = "test";
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? "postgresql://idrissi:idrissi_dev@127.0.0.1:5433/idrissi_test";
process.env.WEB_ORIGIN = "http://localhost:3000";
process.env.SESSION_SECRET = "test_session_secret_0123456789abcdefghij";
process.env.TOTP_ENCRYPTION_KEY = Buffer.alloc(32, 7).toString("base64");
process.env.API_SHARED_SECRET = "test_api_shared_secret_0123456789abcdef";
process.env.COOKIE_SECURE = "false";
process.env.LOG_LEVEL = "silent";
delete process.env.CLOCK_NOW;
delete process.env.RESEND_API_KEY;
