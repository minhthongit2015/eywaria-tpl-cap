import { render } from 'solid-js/web';
import { nativeCoreAPI } from '@eywaria-tpl-cap/core';
import { nativeEywarianDef } from '@eywaria-tpl-cap/eywarian';
import { AccountsRoot } from './account/index.js';
import { NativeApp } from './app.jsx';
import { AppHostProvider } from './host/appHostContext.jsx';
import type { AppHost } from './host/AppHost.js';

/**
 * Starts the product, on whichever runtime is delivering it.
 *
 * Every delivery package runs exactly this: the browser build and the Capacitor
 * shell differ only in the `AppHost` they pass. Bootstrap lived in the entry
 * package's own `index.tsx` when there was one entry package; with two, that
 * file would have been copied — and the copies would have drifted the first
 * time one of them was fixed.
 *
 * The Eywarian identity registered here is the **product's**, not the
 * delivery's: one definition, one id, registered by whichever surface is
 * running. Two surfaces registering two ids would be silently bound to one
 * entity by the server, and the second would never receive its own tasks.
 */
export function mountNativeApp(host: AppHost): void {
  const root = document.getElementById('app');
  if (!root) throw new Error('Root element #app not found');

  document.title = nativeCoreAPI.getAppSummary().name;
  root.dataset.eywarianId = nativeEywarianDef.id;

  render(
    () => (
      <AppHostProvider host={host}>
        <AccountsRoot>
          <NativeApp />
        </AccountsRoot>
      </AppHostProvider>
    ),
    root,
  );

  /**
   * The splash comes down after the first paint, not on a timer.
   *
   * `requestAnimationFrame` fires once the frame containing the first render
   * has been committed, so there is no window in which the reader sees an empty
   * viewport. On a host with no splash this is a no-op.
   */
  requestAnimationFrame(() => {
    void host.dismissLaunchSplash().catch((error: unknown) => {
      console.warn('[eywaria-tpl-cap] splash screen stayed up', error);
    });
  });

  /**
   * Status bar, keyboard behaviour, and the hardware back button.
   *
   * Deliberately not awaited before rendering: every one of these is a
   * refinement of an app that already works, and a plugin that fails to
   * initialise should not cost the reader the screen.
   */
  void host.start().catch((error: unknown) => {
    console.warn('[eywaria-tpl-cap] host shell not fully initialised', error);
  });

  /*
    Registering with Eywaria - what makes this app addressable by the server - is the accounts
    provider's job, not a call here: it opens one client per signed-in account of this webview and
    registers the definition into each. A reader who cannot reach the server still gets the app, and
    the definition's API is served from the same core instance the UI already rendered from.
  */
}
