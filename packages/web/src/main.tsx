import { browserAppHost, mountNativeApp } from '@eywaria-tpl-cap/app';

/**
 * The browser delivery, in full.
 *
 * Everything this package adds over the product surface is the host document
 * beside this file, the Vite configuration, and this call. There is no product
 * decision here to drift from the Capacitor delivery's copy, because there is
 * no copy.
 */
mountNativeApp(browserAppHost);
