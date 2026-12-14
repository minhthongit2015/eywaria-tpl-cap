import { defineEywarianViteConfig } from '@eywaria-libs/eywarian-vite';

/**
 * The browser delivery's build.
 *
 * Everything that is the same in every Eywarian delivery — the SolidJS plugin,
 * the reactive-runtime dedupe, the workspace library aliases, the pre-bundling
 * set and the icons optimizer — comes from the shared config. Four
 * byte-identical copies of those rules existed before it did, and this file is
 * now only the part that is genuinely this delivery's.
 *
 * 4290: this template's reserved block in `ports.json` at the container root
 * is 4290-4299, and its Capacitor delivery - which a developer routinely runs
 * at the same time as this one - takes 4291 from the same block. Picking a
 * number per package is what left the old 3200 claimed by four things.
 * Capacitor delivery, which a developer routinely runs at the same time as this
 * one. Opened automatically, because the browser is the target here.
 */
export default defineEywarianViteConfig({
  port: 4290,
  open: true,
});
