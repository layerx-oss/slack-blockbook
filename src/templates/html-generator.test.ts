import { describe, expect, it } from "vitest";

import { generateHtmlPage } from "./html-generator";

describe("generateHtmlPage", () => {
  it("does not let story data break out of the inline script", () => {
    const injected = "</script><script>window.__pwned = true</script>";

    const html = generateHtmlPage(
      [
        {
          filePath: "stories/hello.blockkit.tsx",
          storyName: "Hello",
          url: "https://api.slack.com/tools/block-kit-builder",
          blockKitJson: { blocks: [{ type: "section", text: { type: "mrkdwn", text: injected } }] },
        },
      ],
      "/project",
      "test",
      ".blockkit.tsx",
    );

    expect(html).not.toContain(injected);
    expect(html.match(/<script\b/gi)?.length).toBe(html.match(/<\/script>/gi)?.length);
  });
});
