---
"@layerx/slack-blockbook": patch
---

Reject preview server requests with an untrusted `Host` header (DNS rebinding) or a cross-origin `Origin`, and require `Content-Type: application/json` for `POST /render`
