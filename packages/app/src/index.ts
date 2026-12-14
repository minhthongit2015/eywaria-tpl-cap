/**
 * What a delivery package consumes.
 *
 * The product surface is a library here, not a program: it has no entrypoint of
 * its own, because "how this reaches a reader" is exactly the decision it does
 * not make.
 */
export { mountNativeApp } from './mount.jsx';
export { browserAppHost, type AppHost, type AppHostHandle } from './host/AppHost.js';
export { useAppHost } from './host/appHostContext.jsx';
