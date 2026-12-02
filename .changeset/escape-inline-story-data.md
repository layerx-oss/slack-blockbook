---
"@layerx/slack-blockbook": patch
---

Escape story data and bundled story code embedded in inline `<script>` elements so values containing `</script>`, `<script` or `<!--` cannot break out of (or break) the script in the preview and static build HTML
