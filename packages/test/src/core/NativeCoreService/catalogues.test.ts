import { describe, expect, it } from 'vitest';
import {
  NativeCoreService,
  checklistItemSchema,
  integrationSchema,
  metricSchema,
  workstreamSchema,
  activitySchema,
} from '@eywaria-tpl-cap/core';

const service = new NativeCoreService('2026-01-01T00:00:00.000Z');

describe('NativeCoreService catalogues', () => {
  it('should answer ping so a connected server can prove the app is alive', () => {
    expect(service.ping()).toBe('pong');
  });

  it('should return metrics that satisfy the published metric schema', () => {
    const metrics = service.listMetrics();

    expect(metrics.length).toBeGreaterThan(0);
    for (const metric of metrics) expect(() => metricSchema.parse(metric)).not.toThrow();
  });

  it('should return workstreams that satisfy the published workstream schema', () => {
    for (const workstream of service.listWorkstreams()) {
      expect(() => workstreamSchema.parse(workstream)).not.toThrow();
    }
  });

  it('should return activities that satisfy the published activity schema', () => {
    for (const activity of service.listActivities()) {
      expect(() => activitySchema.parse(activity)).not.toThrow();
    }
  });

  it('should return integrations that satisfy the published integration schema', () => {
    for (const integration of service.listIntegrations()) {
      expect(() => integrationSchema.parse(integration)).not.toThrow();
    }
  });

  it('should return checklist items that satisfy the published checklist schema', () => {
    for (const item of service.listChecklist()) {
      expect(() => checklistItemSchema.parse(item)).not.toThrow();
    }
  });
});
