import { app } from "./app";
import { env } from "./config/env";
import { localRunnerService } from "./services/local-runner.service";

if (env.NODE_ENV !== "test") {
  app.listen(env.PORT, () => {
    console.log(`[server] Running on port ${env.PORT} in ${env.NODE_ENV} mode`);
    console.log(`[server] API prefix: ${env.API_PREFIX}`);
    console.log(`[server] CORS origins: ${env.corsOrigins.join(", ")}`);
    console.log(`[server] Execution engine: ${env.executionEngine} (Judge0: ${env.JUDGE0_BASE_URL})`);
    if (env.executionEngine !== "judge0") {
      void localRunnerService.warmup();
    }
  });
}

export default app;
