import { mountNativeApp } from '@eywaria-tpl-cap/app';
import { eywariaTplCapHost } from './capacitorHost.js';

/**
 * The Capacitor delivery, in full — the same product, told to use the native
 * shell instead of the browser's.
 */
mountNativeApp(eywariaTplCapHost);
