import request from "supertest";
import { describe, expect, it } from "vitest";

import { app } from "../src/app";
import { SUPPORTED_JUDGE_SLUGS, generateTestCasesForSlug } from "../src/lib/problem-test-generator";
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

  it("generates 500 deterministic test cases for every supported problem suite", () => {
    expect(SUPPORTED_JUDGE_SLUGS).toHaveLength(51);
    for (const slug of SUPPORTED_JUDGE_SLUGS) {
      const cases = generateTestCasesForSlug(slug, 500);
      expect(cases).toHaveLength(500);
      expect(cases[0]?.isHidden).toBe(false);
      expect(cases[499]?.isHidden).toBe(true);
    }
  });

  it("judges POST /api/v1/executions/judge across 500 test cases for Two Sum", async () => {
    const validSolution = `
      const fs = require("fs");
      const lines = fs.readFileSync(0, "utf8").trim().split(/\\r?\\n/);
      const nums = lines[0].trim().split(/\\s+/).map(Number);
      const target = Number(lines[1]);
      const seen = new Map();
      for (let i = 0; i < nums.length; i++) {
        const need = target - nums[i];
        if (seen.has(need)) {
          console.log(seen.get(need) + " " + i);
          break;
        }
        seen.set(nums[i], i);
      }
    `;

    const passRes = await request(app)
      .post("/api/v1/executions/judge")
      .send({
        problemSlug: "two-sum",
        language: "javascript",
        sourceCode: validSolution,
      });

    expect(passRes.status).toBe(200);
    expect(passRes.body.status.id).toBe(3);
    expect(passRes.body.passed).toBe(500);
    expect(passRes.body.total).toBe(500);
    expect(passRes.body.firstFailure).toBeNull();

    const wrongRes = await request(app)
      .post("/api/v1/executions/judge")
      .send({
        problemSlug: "two-sum",
        language: "javascript",
        sourceCode: `console.log("0 0");`,
      });

    expect(wrongRes.status).toBe(200);
    expect(wrongRes.body.status.id).toBe(4);
    expect(wrongRes.body.passed).toBe(0);
    expect(wrongRes.body.total).toBe(500);
    expect(wrongRes.body.firstFailure.index).toBe(1);
    expect(wrongRes.body.firstFailure.expectedOutput).toBe("0 1");
  }, 20000);
});
