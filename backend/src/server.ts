import { app } from "./app";
import { env } from "./config/env";

if (env.NODE_ENV !== "test") {
  app.listen(env.PORT, () => {
    console.log(`[server] Running on port ${env.PORT} in ${env.NODE_ENV} mode`);
    console.log(`[server] API prefix: ${env.API_PREFIX}`);
    console.log(`[server] CORS origins: ${env.corsOrigins.join(", ")}`);
    console.log(`[server] Judge0 base URL: ${env.JUDGE0_BASE_URL}`);
  });
}

export default app;
