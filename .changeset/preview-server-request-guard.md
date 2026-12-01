---
"@layerx/slack-blockbook": patch
---

Reject preview server requests with an untrusted `Host` header (DNS rebinding) or a cross-origin `Origin`, and require `Content-Type: application/json` for `POST /render`. Accessing the preview server through a host name other than `localhost`, an IP address or the configured `host` (e.g. via a tunnel or reverse proxy) now returns `403 Forbidden`.
