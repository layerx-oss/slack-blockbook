/**
 * Guards against DNS rebinding and cross-site requests to the local preview server
 */

import type { IncomingMessage } from "node:http";
import { isIP } from "node:net";

function parseHostname(host: string): string | undefined {
  try {
    return new URL(`http://${host}`).hostname.replace(/^\[|\]$/g, "");
  } catch {
    return undefined;
  }
}

/**
 * Allow only Host headers that cannot be produced by DNS rebinding:
 * IP literals, localhost names, and the host the server was configured with.
 */
export function isAllowedHost(
  hostHeader: string | undefined,
  configuredHost: string,
): boolean {
  if (!hostHeader) return false;

  const hostname = parseHostname(hostHeader)?.toLowerCase();
  if (!hostname) return false;

  return (
    isIP(hostname) !== 0 ||
    hostname === "localhost" ||
    hostname.endsWith(".localhost") ||
    hostname === configuredHost.toLowerCase()
  );
}

/**
 * Reject requests whose Origin header points to a different site than the server itself.
 */
export function isSameOriginRequest(req: IncomingMessage): boolean {
  const origin = req.headers.origin;
  if (origin === undefined) return true;

  try {
    return new URL(origin).host === req.headers.host;
  } catch {
    return false;
  }
}

export function isJsonRequest(req: IncomingMessage): boolean {
  const contentType = req.headers["content-type"] ?? "";
  return contentType.split(";")[0].trim().toLowerCase() === "application/json";
}
