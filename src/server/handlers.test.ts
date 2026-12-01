import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import type { Logger } from "../types";

import { handleRender, type HandlerContext } from "./handlers";
import { SseManager } from "./sse-manager";

const silentLogger: Logger = { log: () => {}, warn: () => {}, error: () => {} };

describe("handleRender", () => {
  let baseDir: string;
  let server: Server;
  let endpoint: string;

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
      fileExtension: ".blockkit.ts",
      baseDir,
      projectName: "test",
      sseManager: new SseManager(),
      logger: silentLogger,
    };

    server = createServer((req, res) => handleRender(req, res, ctx));
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    const { port } = server.address() as AddressInfo;
    endpoint = `http://127.0.0.1:${port}/render`;
  });

  afterAll(() => {
    server.close();
    rmSync(baseDir, { recursive: true, force: true });
  });

  const render = (filePath: string) =>
    fetch(endpoint, {
      method: "POST",
      body: JSON.stringify({ filePath, storyName: "Hello", args: {} }),
    });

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
});
