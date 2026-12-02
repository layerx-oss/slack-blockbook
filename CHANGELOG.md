# @layerx/slack-blockbook

## 0.0.6

### Patch Changes

- [#22](https://github.com/layerx-oss/slack-blockbook/pull/22) [`4df2a82`](https://github.com/layerx-oss/slack-blockbook/commit/4df2a8286c07984810e9d2acdeaf788ebcc7e96a) Thanks [@ta1m1kam](https://github.com/ta1m1kam)! - Escape story data and bundled story code embedded in inline `<script>` elements so values containing `</script>`, `<script` or `<!--` cannot break out of (or break) the script in the preview and static build HTML

- [#22](https://github.com/layerx-oss/slack-blockbook/pull/22) [`4df2a82`](https://github.com/layerx-oss/slack-blockbook/commit/4df2a8286c07984810e9d2acdeaf788ebcc7e96a) Thanks [@ta1m1kam](https://github.com/ta1m1kam)! - Reject preview server requests with an untrusted `Host` header (DNS rebinding) or a cross-origin `Origin`, and require `Content-Type: application/json` for `POST /render`. Accessing the preview server through a host name other than `localhost`, an IP address or the configured `host` (e.g. via a tunnel or reverse proxy) now returns `403 Forbidden`.

- [#22](https://github.com/layerx-oss/slack-blockbook/pull/22) [`4df2a82`](https://github.com/layerx-oss/slack-blockbook/commit/4df2a8286c07984810e9d2acdeaf788ebcc7e96a) Thanks [@ta1m1kam](https://github.com/ta1m1kam)! - Raise the minimum versions of runtime dependencies to esbuild 0.28.2 and jiti 2.7.0

## 0.0.5

### Patch Changes

- [#17](https://github.com/layerx-oss/slack-blockbook/pull/17) [`5221d6e`](https://github.com/layerx-oss/slack-blockbook/commit/5221d6ebb692e538f7b0c81ee05fbb6af8e59b16) Thanks [@ta1m1kam](https://github.com/ta1m1kam)! - Bind the preview server to 127.0.0.1 by default (configurable via `host`) and restrict `POST /render` to story files under `searchDir`

## 0.0.4

### Patch Changes

- [#10](https://github.com/layerx-oss/slack-blockbook/pull/10) [`1967db8`](https://github.com/layerx-oss/slack-blockbook/commit/1967db833875488f61e411e487115671367bae2f) Thanks [@itkq](https://github.com/itkq)! - Switch the release workflow to Changesets-based publishing on `main`.
