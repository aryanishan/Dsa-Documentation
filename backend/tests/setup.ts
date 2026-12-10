process.env.NODE_ENV = "test";
process.env.DATABASE_URL ||= "postgresql://postgres:postgres@localhost:5432/dsa_docs_test?schema=public";
process.env.JWT_ACCESS_SECRET ||= "test-access-secret-at-least-32-characters-long";
process.env.JWT_REFRESH_SECRET ||= "test-refresh-secret-at-least-32-characters-long";
process.env.GEMINI_API_KEY ||= "test-gemini-key";
process.env.GEMINI_MODEL ||= "gemini-3.5-flash-lite";
process.env.GEMINI_EMBEDDING_MODEL ||= "gemini-embedding-2";
process.env.AI_RATE_LIMIT_MAX ||= "30";
