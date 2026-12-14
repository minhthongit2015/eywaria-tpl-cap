import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { Keyboard, KeyboardResize } from '@capacitor/keyboard';
import { SplashScreen } from '@capacitor/splash-screen';
import { Style as StatusBarStyle, StatusBar } from '@capacitor/status-bar';
import {
  NativePlatform,
  hasNativeBridge,
  resolveNativePlatform,
  webRuntimeSnapshot,
  type NativeRuntimeSnapshot,
} from '@eywaria-libs/capacitor-platform';
import type { AppHost, AppHostHandle } from '@eywaria-tpl-cap/app';

/**
 * The one place that knows this app can be running inside a native shell.
 *
 * It exists as an adapter rather than as direct plugin calls scattered through
 * the pages because the platform plugins need real translation, not just
 * forwarding: Android's hardware back button has to become either a history
 * step or an app exit, and every plugin here is unavailable in the web build
 * that ships from the same source. Pages that called the plugins directly
 * would each have to re-derive both rules, and the web build would break in a
 * different place every time one of them forgot.
 *
 * What a platform *means* is not decided here — `core` owns that, so the rule
 * stays testable without a webview. This file owns only the plugin calls.
 *
 * Nothing above this file imports `@capacitor/*`.
 */

function nativePlatform(): NativePlatform {
  return resolveNativePlatform(Capacitor.getPlatform());
}

function isNativeShell(): boolean {
  // Capacitor's own answer and the resolved platform must agree. They disagree
  // exactly once: on a platform this app has no branch for, where Capacitor
  // reports a native bridge and `core` has resolved to `web`. Trusting the
  // resolved value there is what makes the unknown platform fall back to the
  // working browser build rather than call plugins blind.
  return Capacitor.isNativePlatform() && hasNativeBridge(nativePlatform());
}

/**
 * What the running shell is, for display.
 */
async function readNativeRuntime(): Promise<NativeRuntimeSnapshot> {
  const platform = nativePlatform();
  if (!isNativeShell()) return webRuntimeSnapshot(platform);

  const info = await App.getInfo();
  return {
    platform,
    isNative: true,
    appVersion: info.version,
    appBuild: info.build,
    bundleId: info.id,
  };
}

/** A short confirmation tap. Silently does nothing where there is no motor. */
async function tapFeedback(): Promise<void> {
  if (!isNativeShell()) return;
  await Haptics.impact({ style: ImpactStyle.Light });
}

/**
 * Applies one appearance preference, reporting a plugin that is unavailable
 * here instead of propagating it.
 *
 * Every caller below is cosmetic, and the plugin surface genuinely differs per
 * platform and OS version. Letting one rejection escape would abandon the rest
 * of `startNativeShell` — including the back button, which is the one step the
 * reader would actually notice missing.
 */
async function applyShellPreference(step: string, apply: () => Promise<void>): Promise<void> {
  try {
    await apply();
  } catch (error) {
    console.warn(`[rich-life-zero] ${step} is unavailable on this shell`, error);
  }
}

/**
 * Brings the native shell into the state the app expects, and returns the
 * handle that undoes it.
 *
 * On the web build every step is skipped and the handle's `dispose` is a no-op,
 * so the caller needs no platform branch of its own.
 */
async function startNativeShell(): Promise<AppHostHandle> {
  if (!isNativeShell()) {
    return { dispose: async () => undefined };
  }

  // Registered first, and the only step here that is not wrapped: Android's
  // back button has no default meaning inside a webview, so without this the
  // app closes from any screen and the reader loses their place. Every
  // appearance preference below is a refinement of an app that already works,
  // and none of them may be allowed to cost this listener.
  const backButton = await App.addListener('backButton', ({ canGoBack }) => {
    if (canGoBack) {
      window.history.back();
      return;
    }
    void App.exitApp();
  });

  // The status bar draws over the webview so the app's own header reaches the
  // top of the screen; the safe-area insets in index.html are what stop the
  // header's content from landing under the clock.
  await applyShellPreference('status bar overlay', () =>
    StatusBar.setOverlaysWebView({ overlay: true }),
  );
  // `Default`, not `Dark`. The plugin names these after the *background* they
  // are meant for — `Dark` means light glyphs for a dark background — and this
  // frame's status-bar strip is `background.paper`, which is white under the
  // default light theme. Hard-coding `Dark` painted a white clock onto a white
  // strip. `Default` follows the device appearance, which is also what the
  // app's own theme follows unless the reader overrides it with the in-app
  // toggle; that override does not reach here, because this runs once at boot.
  await applyShellPreference('status bar style', () =>
    StatusBar.setStyle({ style: StatusBarStyle.Default }),
  );

  if (nativePlatform() === NativePlatform.IOS) {
    // Resize the webview rather than pan it: panning scrolls the fixed app
    // chrome off-screen when the keyboard opens, which looks like the layout
    // has broken.
    //
    // iOS only, and the plugin says so in its own types. Android decides this
    // through `android:windowSoftInputMode` on the activity in
    // AndroidManifest.xml, which the generated project owns; calling this there
    // only ever returns UNIMPLEMENTED.
    await applyShellPreference('keyboard resize mode', () =>
      Keyboard.setResizeMode({ mode: KeyboardResize.Native }),
    );
  }

  return {
    dispose: async () => {
      await backButton.remove();
    },
  };
}

/**
 * Hides the launch splash.
 *
 * `launchAutoHide` is off in capacitor.config.ts, so this is what ends the
 * splash — called once the first route has painted. Auto-hide on a timer
 * either uncovers an empty webview or holds the splash after the app is ready,
 * and which one it does depends on the device.
 */
async function dismissLaunchSplash(): Promise<void> {
  if (!isNativeShell()) return;
  await SplashScreen.hide();
}

/**
 * The Capacitor implementation of the product surface's host port.
 *
 * This object is the only thing this package exports to the app, and this file
 * is the only one in the workspace that imports `@capacitor/*`. Everything
 * above it is a plugin call; nothing above it is a product decision.
 */
export const eywariaTplCapHost: AppHost = {
  readRuntime: readNativeRuntime,
  tapFeedback,
  start: startNativeShell,
  dismissLaunchSplash,
};
