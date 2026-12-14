import type { CapacitorConfig } from '@capacitor/cli';

/**
 * Capacitor's config sits in the entry package rather than at the repository
 * root on purpose. The CLI discovers plugins by reading the `dependencies` of
 * the `package.json` beside this file, so a root-level config in a pnpm
 * workspace would force every `@capacitor/*` plugin to be declared twice — once
 * where the CLI can see it and once where the app can import it — and the two
 * lists drift the first time a plugin is added.
 *
 * The generated `android/` and `ios/` projects therefore live beside this file.
 */

/**
 * Set `CAP_SERVER_URL` to the dev server's LAN address to load the app on a
 * device from Vite instead of from the bundled `dist/` — for example
 * `CAP_SERVER_URL=http://192.168.1.20:4291 pnpm mobile:run:android`.
 *
 * `localhost` is deliberately not a default: on a phone it resolves to the
 * phone, and the resulting blank screen looks like a build failure rather than
 * a wrong address.
 */
const liveReloadUrl = process.env['CAP_SERVER_URL'];

const config: CapacitorConfig = {
  // Must be a valid Java package: lowercase segments, no hyphens. Change this
  // before the first release build — the store listing is keyed to it and it
  // cannot be changed afterwards.
  appId: 'com.eywaria.capacitorapp',
  appName: 'Eywaria Mobile',

  // Vite writes here, and `base: './'` in vite.config.ts is what makes the
  // emitted asset URLs resolve under Capacitor's own origin.
  webDir: 'dist',

  server: {
    // Android serves the bundle over `https://localhost` so the webview gets a
    // secure context; without it, APIs gated on secure origins are missing on
    // Android and present on iOS, which is the harder class of bug to find.
    androidScheme: 'https',
    // The page Capacitor loads in place of the app when the device's WebView is under
    // `android.minWebViewVersion` - without it the app loads anyway and the person gets a blank
    // screen. It also gets this page when the app's own page fails to load (Android: a main-frame
    // load or HTTP error; iOS: a failed navigation), which is why the page has a second state for
    // that. It is `public/webview-outdated.html`, copied into `dist/` by Vite and served from the
    // app's own origin even under live reload, and readable by the oldest engine Capacitor admits.
    errorPath: 'webview-outdated.html',
    ...(liveReloadUrl ? { url: liveReloadUrl, cleartext: true } : {}),
  },

  android: {
    // The oldest Android System WebView (Chromium major) the built bundle runs on. Capacitor 8
    // defaults to 60, far below what this bundle needs: its own syntax floor is 91 (esbuild prints
    // every script of the es2022 build unchanged for chrome91 and lowers optional chaining and
    // private brand checks for chrome90), and the Eywaria transport it carries calls
    // `Object.hasOwn` (Chrome 93), `crypto.randomUUID` and `Array.prototype.at` (92) without a
    // fallback. Below 93 the page parses and then throws on its first connection. Measured
    // 2026-11-17 on rich-life-zero's mobile build, which has this template's dependencies.
    //
    // Capacitor compares the device's WebView major with this before it loads the app; below it
    // it loads `server.errorPath` (above) instead; with no such page it would only log "System
    // WebView is not supported" to Logcat and load the app regardless. The page reads this same
    // number to tell an old WebView from a failed load: change both together.
    // `minHuaweiWebViewVersion` stays at its default (10): Huawei's WebView numbers its releases on
    // a scale of its own, not Chromium's, so no floor follows from this one. Raise this number when the build target or a dependency needs a newer engine.
    minWebViewVersion: 93,
  },

  plugins: {
    SplashScreen: {
      // The app hides the splash itself once the first route has painted, so
      // the reader never sees a blank webview between the two.
      launchAutoHide: false,
      backgroundColor: '#0b1020',
    },
  },
};

export default config;
