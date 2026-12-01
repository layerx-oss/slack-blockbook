import type { IncomingMessage } from "node:http";

import { describe, expect, it } from "vitest";

import { isAllowedHost, isJsonRequest, isSameOriginRequest } from "./request-guard";

const requestWith = (headers: IncomingMessage["headers"]) =>
  ({ headers }) as IncomingMessage;

describe("isAllowedHost", () => {
  it.each([
    "localhost:5176",
    "127.0.0.1:5176",
    "[::1]:5176",
    "app.localhost:5176",
    "192.168.0.10:5176",
    "LOCALHOST",
  ])("allows %s", (host) => {
    expect(isAllowedHost(host, "127.0.0.1")).toBe(true);
  });

  it("allows the configured host name", () => {
    expect(isAllowedHost("devbox.internal:5176", "devbox.internal")).toBe(true);
  });

  it.each([undefined, "", "evil.example:5176", "localhost.evil.example", "127.0.0.1.nip.io"])(
    "rejects %s",
    (host) => {
      expect(isAllowedHost(host, "127.0.0.1")).toBe(false);
    },
  );
});

describe("isSameOriginRequest", () => {
  it("allows requests without an Origin header", () => {
    expect(isSameOriginRequest(requestWith({ host: "localhost:5176" }))).toBe(true);
  });

  it("allows a matching Origin", () => {
    expect(
      isSameOriginRequest(
        requestWith({ host: "localhost:5176", origin: "http://localhost:5176" }),
      ),
    ).toBe(true);
  });

  it.each(["https://evil.example", "http://localhost:3000", "null"])(
    "rejects Origin %s",
    (origin) => {
      expect(
        isSameOriginRequest(requestWith({ host: "localhost:5176", origin })),
      ).toBe(false);
    },
  );
});

describe("isJsonRequest", () => {
  it.each(["application/json", "application/json; charset=utf-8", "Application/JSON"])(
    "accepts %s",
    (contentType) => {
      expect(isJsonRequest(requestWith({ "content-type": contentType }))).toBe(true);
    },
  );

  it.each([undefined, "text/plain", "application/x-www-form-urlencoded", "multipart/form-data"])(
    "rejects %s",
    (contentType) => {
      expect(isJsonRequest(requestWith({ "content-type": contentType }))).toBe(false);
    },
  );
});
