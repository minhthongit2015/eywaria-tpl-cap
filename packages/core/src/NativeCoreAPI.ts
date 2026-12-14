import type { AppSummary } from './summary.js';
import type { Activity, ChecklistItem, Integration, Metric, Workstream } from './workspace.js';

/** What the app reports about itself when the Eywaria server asks. */
export interface NativeWorkspaceSnapshot {
  appName: string;
  metrics: number;
  workstreams: number;
  integrations: number;
  readinessItems: number;
  bootedAt: string;
}

/**
 * Every renderer-independent capability this app owns, as one contract.
 *
 * The entry package reaches product behaviour only through the exported
 * instance of this interface, and the Eywarian API exposes the same instance
 * under its `core` branch — so the server and the UI can never end up looking
 * at two different copies of the app's state.
 */
export interface NativeCoreAPI {
  /** @eywariaEffect read */
  ping(): string;
  /** @eywariaEffect read */
  getAppSummary(): AppSummary;
  /** @eywariaEffect read */
  listMetrics(): readonly Metric[];
  /** @eywariaEffect read */
  listWorkstreams(): readonly Workstream[];
  /** @eywariaEffect read */
  listActivities(): readonly Activity[];
  /** @eywariaEffect read */
  listIntegrations(): readonly Integration[];
  /** @eywariaEffect read */
  listChecklist(): readonly ChecklistItem[];
  /** @eywariaEffect read */
  getWorkspaceSnapshot(): NativeWorkspaceSnapshot;
}
