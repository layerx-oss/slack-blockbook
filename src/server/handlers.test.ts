import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createServer, request, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import type { Logger } from "../types";

import { handleRequest, type HandlerContext } from "./handlers";
import { SseManager } from "./sse-manager";

const silentLogger: Logger = { log: () => {}, warn: () => {}, error: () => {} };

describe("handleRequest", () => {
  let baseDir: string;
  let server: Server;
  let port: number;

  beforeAll(async () => {
    baseDir = mkdtempSync(path.join(tmpdir(), "blockbook-"));
    const searchDir = path.join(baseDir, "stories");
    mkdirSync(searchDir);
    writeFileSync(
      path.join(searchDir, "hello.blockkit.ts"),
      `export const stories = [{ name: "Hello", component: () => ({ blocks: [] }) }];`,
    );
    writeFileSync(
      path.join(baseDir, "outside.blockkit.ts"),
      `export const stories = [{ name: "Hello", component: () => ({ blocks: [] }) }];`,
    );

    const ctx: HandlerContext = {
      config: { workspaceId: "T000", searchDir },
      host: "127.0.0.1",
      fileExtension: ".blockkit.ts",
      baseDir,
      projectName: "test",
      sseManager: new SseManager(),
      logger: silentLogger,
    };

    server = createServer((req, res) => handleRequest(req, res, ctx));
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    port = (server.address() as AddressInfo).port;
  });

  afterAll(() => {
    server.close();
    rmSync(baseDir, { recursive: true, force: true });
  });

  const send = (
    method: string,
    pathname: string,
    headers: Record<string, string> = {},
    body?: string,
  ) =>
    new Promise<{ status: number; body: string }>((resolve, reject) => {
      const req = request(
        { host: "127.0.0.1", port, method, path: pathname, headers },
        (res) => {
          let data = "";
          res.on("data", (chunk) => (data += chunk));
          res.on("end", () => resolve({ status: res.statusCode ?? 0, body: data }));
        },
      );
      req.on("error", reject);
      req.end(body);
    });

  const renderBody = (filePath: string) =>
    JSON.stringify({ filePath, storyName: "Hello", args: {} });

  const render = async (filePath: string) => {
    const res = await send(
      "POST",
      "/render",
      { "Content-Type": "application/json" },
      renderBody(filePath),
    );
    return { status: res.status, json: () => JSON.parse(res.body) };
  };

  it("renders a story file under searchDir", async () => {
    const res = await render("stories/hello.blockkit.ts");

    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ blockKitJson: { blocks: [] } });
  });

  it("rejects a file outside searchDir", async () => {
    const res = await render("outside.blockkit.ts");

    expect(res.status).toBe(403);
  });

  it("rejects path traversal and absolute paths", async () => {
    expect((await render("stories/../outside.blockkit.ts")).status).toBe(403);
    expect((await render(path.join(baseDir, "outside.blockkit.ts"))).status).toBe(403);
    expect((await render("/etc/passwd")).status).toBe(403);
  });

  it("rejects a Host header that is not a loopback or IP address (DNS rebinding)", async () => {
    const res = await send("GET", "/", { Host: `evil.example:${port}` });

    expect(res.status).toBe(403);
  });

  it("rejects a cross-origin request", async () => {
    const res = await send(
      "POST",
      "/render",
      { "Content-Type": "application/json", Origin: "https://evil.example" },
      renderBody("stories/hello.blockkit.ts"),
    );

    expect(res.status).toBe(403);
  });

  it("accepts a same-origin request", async () => {
    const res = await send(
      "POST",
      "/render",
      { "Content-Type": "application/json", Origin: `http://127.0.0.1:${port}` },
      renderBody("stories/hello.blockkit.ts"),
    );

    expect(res.status).toBe(200);
  });

  it("rejects /render without a JSON content type (CSRF via simple request)", async () => {
    const res = await send(
      "POST",
      "/render",
      { "Content-Type": "text/plain" },
      renderBody("stories/hello.blockkit.ts"),
    );

    expect(res.status).toBe(415);
  });
});
