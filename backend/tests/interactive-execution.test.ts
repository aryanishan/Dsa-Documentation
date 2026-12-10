import type { AddressInfo } from "node:net";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { app } from "../src/app";
import { interactiveRunnerService } from "../src/services/interactive-runner.service";

type SseEvent = { event: string; data: Record<string, unknown> };

async function readSseEvents(
  url: string,
  onEvent?: (event: SseEvent) => Promise<void> | void,
): Promise<SseEvent[]> {
  const response = await fetch(url, { headers: { Accept: "text/event-stream" } });
  expect(response.ok).toBe(true);
  expect(response.body).toBeTruthy();

  const reader = response.body!.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  const events: SseEvent[] = [];

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    let sepIndex = buffer.indexOf("\n\n");
    while (sepIndex !== -1) {
      const rawBlock = buffer.slice(0, sepIndex).trim();
      buffer = buffer.slice(sepIndex + 2);
      sepIndex = buffer.indexOf("\n\n");

      if (!rawBlock || rawBlock.startsWith(":")) continue;

      let eventName = "message";
      let dataLine = "";
      for (const line of rawBlock.split(/\r?\n/)) {
        if (line.startsWith("event:")) eventName = line.slice(6).trim();
        if (line.startsWith("data:")) dataLine += line.slice(5).trim();
      }

      if (dataLine) {
        const parsed = { event: eventName, data: JSON.parse(dataLine) as Record<string, unknown> };
        events.push(parsed);
        if (onEvent) await onEvent(parsed);
      }
    }
  }

  return events;
}

describe("Interactive terminal execution routes", () => {
  let baseUrl = "";
  let server: ReturnType<typeof app.listen>;

  beforeAll(async () => {
    await new Promise<void>((resolve) => {
      server = app.listen(0, () => {
        const address = server.address() as AddressInfo;
        baseUrl = `http://127.0.0.1:${address.port}/api/v1/executions`;
        resolve();
      });
    });
  });

  afterAll(async () => {
    interactiveRunnerService.disposeAll();
    server.closeAllConnections?.();
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  it("streams multi-prompt C++ cin/cout sequentially and computes the result", async () => {
    const cppSource = [
      "#include <iostream>",
      "using namespace std;",
      "int calculate(int a, int b, char ch) {",
      "  if (ch == '+') return a + b;",
      "  if (ch == '/') return a / b;",
      "  if (ch == '*') return a * b;",
      "  if (ch == '-') return a - b;",
      '  cout << "Invalid operator!" << endl;',
      "  return 0;",
      "}",
      "int main() {",
      '  int a; cout << "Enter the value of a: "; cin >> a;',
      '  int b; cout << "Enter the value of b: "; cin >> b;',
      '  char ch; cout << "Enter the operator: "; cin >> ch;',
      "  int ans = calculate(a, b, ch);",
      '  cout << "After calculating the values, the answer is : " << ans << endl;',
      "  return 0;",
      "}",
    ].join("\n");

    const startRes = await fetch(`${baseUrl}/interactive/start`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ language: "javascript".replace("javascript", "cpp"), sourceCode: cppSource }),
    });
    const started = (await startRes.json()) as { mode: string; sessionId: string };
    expect(startRes.status).toBe(200);
    expect(started.mode).toBe("interactive");
    expect(started.sessionId).toBeTruthy();

    let combinedStdout = "";
    let sentA = false;
    let sentB = false;
    let sentCh = false;

    const sendInput = async (data: string) => {
      const res = await fetch(`${baseUrl}/interactive/${started.sessionId}/input`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data }),
      });
      expect(res.ok).toBe(true);
    };

    const events = await readSseEvents(`${baseUrl}/interactive/${started.sessionId}/stream`, async (ev) => {
      if (ev.event === "stdout") {
        combinedStdout += String(ev.data.text ?? "");
        if (!sentA && combinedStdout.includes("Enter the value of a:")) {
          sentA = true;
          await sendInput("10\n");
        }
        if (!sentB && combinedStdout.includes("Enter the value of b:")) {
          sentB = true;
          await sendInput("5\n");
        }
        if (!sentCh && combinedStdout.includes("Enter the operator:")) {
          sentCh = true;
          await sendInput("*\n");
        }
      }
    });

    const exitEvent = events.find((e) => e.event === "exit");
    expect(exitEvent).toBeDefined();
    expect((exitEvent!.data.status as { id: number }).id).toBe(3);
    expect(combinedStdout).toContain("After calculating the values, the answer is : 50");
  }, 15000);

  it("supports EOF (^D) to finish while (cin >> value) loops", async () => {
    const cppLoop = [
      "#include <iostream>",
      "using namespace std;",
      "int main() {",
      "  long long x, total = 0;",
      "  while (cin >> x) total += x;",
      '  cout << "SUM=" << total << endl;',
      "  return 0;",
      "}",
    ].join("\n");

    const startRes = await fetch(`${baseUrl}/interactive/start`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ language: "cpp", sourceCode: cppLoop }),
    });
    const started = (await startRes.json()) as { mode: string; sessionId: string };
    expect(started.mode).toBe("interactive");

    const streamPromise = readSseEvents(`${baseUrl}/interactive/${started.sessionId}/stream`);

    await fetch(`${baseUrl}/interactive/${started.sessionId}/input`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ data: "12 30\n" }),
    });

    await fetch(`${baseUrl}/interactive/${started.sessionId}/input`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ data: "", eof: true }),
    });

    const events = await streamPromise;
    const stdout = events
      .filter((e) => e.event === "stdout")
      .map((e) => String(e.data.text ?? ""))
      .join("");
    expect(stdout).toContain("SUM=42");
  }, 15000);

  it("returns compile_error mode when C++ code fails to compile", async () => {
    const startRes = await fetch(`${baseUrl}/interactive/start`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ language: "cpp", sourceCode: "int main() { broken syntax }" }),
    });
    const started = (await startRes.json()) as { mode: string; compileOutput: string | null };
    expect(startRes.status).toBe(200);
    expect(started.mode).toBe("compile_error");
    expect(started.compileOutput).toBeTruthy();
  });

  it("stops an active interactive process on POST /stop", async () => {
    const startRes = await fetch(`${baseUrl}/interactive/start`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        language: "javascript",
        sourceCode: 'process.stdin.resume(); console.log("READY");',
      }),
    });
    const started = (await startRes.json()) as { mode: string; sessionId: string };
    expect(started.mode).toBe("interactive");

    const events = await readSseEvents(`${baseUrl}/interactive/${started.sessionId}/stream`, async (ev) => {
      if (ev.event === "stdout" && String(ev.data.text ?? "").includes("READY")) {
        await fetch(`${baseUrl}/interactive/${started.sessionId}/stop`, { method: "POST" });
      }
    });

    const exitEvent = events.find((e) => e.event === "exit");
    expect(exitEvent).toBeDefined();
    expect(exitEvent!.data.stoppedByUser).toBe(true);
  });
});
