// The narrow subpath, not the package root: the root index reaches the agent
// and tool runtimes, which drag the MCP SDK and its Node-only dependencies
// into a browser bundle that never runs any of them - and the build fails on
// `child_process` rather than on anything this app wrote.
import { defineEywarian } from '@eywaria/eywarian-core/define';
import { defaultAppSummary, nativeCoreAPI } from '@eywaria-tpl-cap/core';
import { nativeEywarianAPI, type NativeEywarianAPI } from './NativeEywarianAPI.js';
import { describeEcosystem } from './ecosystemDemo.js';
import { setEcosystem } from './nativeEywarianEcosystem.js';

export interface NativeEywarianPrivateFields {
  bootedAt: string;
  /** Which scaffold this app was generated from, for tracing a template bug back. */
  templateId: string;
}

/**
 * The id must be this workspace's own root package name, written as a plain
 * literal, because the scaffolder rewrites package names by string replacement
 * across every generated file — that is what turns this into the new project's
 * id. A template-specific literal would survive the rewrite untouched, and the
 * server registers eywarians in one global namespace keyed by this id: the
 * second app to connect under a duplicate id is silently bound to the first
 * app's entity, its API and task handler are never installed, and every task
 * sent to that id reaches the wrong app. Nothing throws, so both look connected.
 *
 * Two connections from one project collide the same way, which the live-reload
 * workflow makes routine: a browser tab and a phone are two clients.
 */
export const nativeEywarianRuntimeSummary = {
  id: 'eywaria-tpl-cap',
  name: defaultAppSummary.name,
  description: defaultAppSummary.description,
} as const;

export const nativeEywarianDef = defineEywarian<NativeEywarianPrivateFields, NativeEywarianAPI>({
  id: nativeEywarianRuntimeSummary.id,
  info: {
    name: nativeEywarianRuntimeSummary.name,
    description: nativeEywarianRuntimeSummary.description,
  },
  privateFields: {
    // Read from core rather than computed here. A second `new Date()` in this
    // module is a second answer to one question, and the server would then
    // report a different boot time from the one the UI renders — the drift is
    // milliseconds today and unbounded the moment `core` loads behind a lazy
    // route.
    bootedAt: nativeCoreAPI.getWorkspaceSnapshot().bootedAt,
    templateId: 'mobile/capacitor-app/default',
  },
  api: nativeEywarianAPI,
  /*
    Which hook an Eywarian implements is decided by **who registers it**, not by whether it runs in a
    browser. This app registers itself through its client, so the runtime that resolves the entity is
    the server, across LiteRPC — and a context cannot make that trip: `entityMap` is a `Map`,
    which LiteRPC refuses with its path (`LITE_RPC_UNSUPPORTED_VALUE`), so the activation fails
    rather than handing over a context that only looks right.

    `handleActivate(context)` is for a definition the server's own assembly imports and resolves
    in-process. Then, and only then, wrap the context: `new EywarianContextController(context)`.
  */
  async handleClientActivate(eywaria) {
    setEcosystem(eywaria);
    // Delete this line; it is here so the first run prints proof the ecosystem is reachable.
    console.log('nativeEywarian activated —', await describeEcosystem(eywaria));
  },
  taskHandler: {
    async handle(task) {
      return { type: 'text', data: `${nativeEywarianRuntimeSummary.id} received task: ${task.id}` };
    },
  },
});
