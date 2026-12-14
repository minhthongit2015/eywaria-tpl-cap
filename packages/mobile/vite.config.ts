import { defineEywarianViteConfig } from '@eywaria-libs/eywarian-vite';

/**
 * The Capacitor delivery's build.
 *
 * As with the browser delivery, everything shared comes from the shared config
 * and only this delivery's own decisions are here.
 *
 * `base: './'` because a Capacitor webview does not serve the bundle from a web
 * root: it loads it from the app's own origin (`https://localhost` on Android,
 * `capacitor://localhost` on iOS). Absolute `/assets/...` paths resolve to
 * nothing there, and the failure is a white screen with no console error.
 *
 * 4291: the second port in this template's reserved block (`ports.json` at the
 * container root reserves 4290-4299), beside the browser delivery's 4290. It
 * was 3200, which four separate things claimed, and a
 * mobile delivery that silently takes it breaks the sign-in flow of whatever was
 * already running there. Bound to every interface so a physical device on the
 * same network can reach the dev server for live reload — see `CAP_SERVER_URL`
 * in capacitor.config.ts — and no browser tab is opened, because the primary
 * target here is a device or emulator.
 */
export default defineEywarianViteConfig({
  base: './',
  port: 4291,
  host: true,
  open: false,
});
