---
"@layerx/slack-blockbook": patch
---

Escape story data embedded in inline `<script>` elements so values containing `</script>` or `<!--` cannot break out of the script in the preview and static build HTML
