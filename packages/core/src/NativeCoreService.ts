import { defaultAppSummary, type AppSummary } from './summary.js';
import {
  integrations,
  recentActivities,
  releaseChecklist,
  workspaceMetrics,
  workstreams,
  type Activity,
  type ChecklistItem,
  type Integration,
  type Metric,
  type Workstream,
} from './workspace.js';
import type { NativeCoreAPI, NativeWorkspaceSnapshot } from './NativeCoreAPI.js';

/**
 * The concrete owner of this app's product behaviour.
 *
 * The sample data is read through methods rather than exported directly so that
 * replacing it with a real transport is a change inside this class, not a
 * rewrite of every page that renders it.
 */
export class NativeCoreService implements NativeCoreAPI {
  readonly #bootedAt: string;

  constructor(bootedAt: string = new Date().toISOString()) {
    this.#bootedAt = bootedAt;
  }

  ping(): string {
    return 'pong';
  }

  getAppSummary(): AppSummary {
    return defaultAppSummary;
  }

  listMetrics(): readonly Metric[] {
    return workspaceMetrics;
  }

  listWorkstreams(): readonly Workstream[] {
    return workstreams;
  }

  listActivities(): readonly Activity[] {
    return recentActivities;
  }

  listIntegrations(): readonly Integration[] {
    return integrations;
  }

  listChecklist(): readonly ChecklistItem[] {
    return releaseChecklist;
  }

  getWorkspaceSnapshot(): NativeWorkspaceSnapshot {
    return {
      appName: defaultAppSummary.name,
      metrics: workspaceMetrics.length,
      workstreams: workstreams.length,
      integrations: integrations.length,
      readinessItems: releaseChecklist.length,
      bootedAt: this.#bootedAt,
    };
  }
}

/**
 * The one instance the whole app shares.
 *
 * Constructing a second one would split app-wide state: the UI and the Eywaria
 * server would then report different boot times and, once real data lands here,
 * different data.
 */
export const nativeCoreAPI: NativeCoreAPI = new NativeCoreService();
