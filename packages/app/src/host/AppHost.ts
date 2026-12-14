import {
  NativePlatform,
  webRuntimeSnapshot,
  type NativeRuntimeSnapshot,
} from '@eywaria-libs/capacitor-platform';

/**
 * Everything the product surface needs from whichever runtime is delivering it.
 *
 * This package owns the pages and knows nothing about how they reach a reader.
 * A delivery package — the browser build, the Capacitor shell — supplies one of
 * these, and that is the entire seam between them. Declared as plain types with
 * no implementation here on purpose: the moment this file imports a platform
 * plugin, the pages import it too, and the web build fails on a dependency it
 * never runs.
 */
export interface AppHost {
  /** What the running shell is, for display. */
  readRuntime(): Promise<NativeRuntimeSnapshot>;

  /** A short confirmation tap. Silently does nothing where there is no motor. */
  tapFeedback(): Promise<void>;

  /**
   * Brings the shell into the state the app expects, and returns the handle
   * that undoes it. Called once, after the first paint.
   */
  start(): Promise<AppHostHandle>;

  /**
   * Ends the launch splash. Called once the first route has painted, so the
   * reader never sees an empty viewport between the two.
   */
  dismissLaunchSplash(): Promise<void>;
}

export interface AppHostHandle {
  /** Releases everything `start` acquired. */
  dispose(): Promise<void>;
}

/**
 * The host for a runtime that has no native shell at all.
 *
 * A browser needs no splash dismissal, no status bar call and no back-button
 * translation, so every method here is deliberately empty rather than absent —
 * a delivery that supplies nothing still satisfies the contract, and the app
 * needs no branch of its own.
 */
export const browserAppHost: AppHost = {
  readRuntime: async () => webRuntimeSnapshot(NativePlatform.WEB),
  tapFeedback: async () => undefined,
  start: async () => ({ dispose: async () => undefined }),
  dismissLaunchSplash: async () => undefined,
};
