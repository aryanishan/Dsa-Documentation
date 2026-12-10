import request from "supertest";
import { describe, expect, it } from "vitest";

import { app } from "../src/app";
import { localRunnerService } from "../src/services/local-runner.service";

describe("Local execution engine", () => {
  it("executes JavaScript quickly and returns Accepted (status 3)", async () => {
    const response = await request(app)
      .post("/api/v1/executions")
      .send({
        language: "javascript",
        sourceCode: "const fs = require('fs'); console.log(Number(fs.readFileSync(0, 'utf8').trim()) * 2);",
        stdin: "21",
      });

    expect(response.status).toBe(200);
    expect(response.body.status.id).toBe(3);
    expect(response.body.stdout?.trim()).toBe("42");
  });

  it("returns Runtime Error (status 11) when JavaScript throws", async () => {
    const result = await localRunnerService.run({
      language: "JAVASCRIPT",
      sourceCode: "throw new Error('boom');",
      stdin: "",
    });

    expect(result.status.id).toBe(11);
    expect(result.stderr).toContain("boom");
  });

  it("returns Time Limit Exceeded (status 5) on infinite loops", async () => {
    const result = await localRunnerService.run({
      language: "JAVASCRIPT",
      sourceCode: "while (true) {}",
      stdin: "",
      timeLimitMs: 300,
    });

    expect(result.status.id).toBe(5);
  });

  if (localRunnerService.supports("CPP")) {
    it("compiles and runs C++ and returns Compilation Error (status 6) on invalid syntax", async () => {
      const okResult = await localRunnerService.run({
        language: "CPP",
        sourceCode: "#include <iostream>\nint main(){ int x; std::cin >> x; std::cout << x + 1 << std::endl; return 0; }",
        stdin: "41",
      });
      expect(okResult.status.id).toBe(3);
      expect(okResult.stdout?.trim()).toBe("42");

      const errResult = await localRunnerService.run({
        language: "CPP",
        sourceCode: "int main() { broken_syntax }",
        stdin: "",
      });
      expect(errResult.status.id).toBe(6);
      expect(errResult.compileOutput).toBeTruthy();
    });
  }
});
