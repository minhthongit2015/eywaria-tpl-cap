import { z } from 'zod';

export const statusSchema = z.enum(['healthy', 'attention', 'blocked']);
export type Status = z.infer<typeof statusSchema>;

export const metricSchema = z.object({
  label: z.string().min(1),
  value: z.string().min(1),
  trend: z.string().min(1),
  status: statusSchema,
});

export const workstreamSchema = z.object({
  name: z.string().min(1),
  owner: z.string().min(1),
  description: z.string().min(1),
  progress: z.number().min(0).max(100),
  status: statusSchema,
  nextStep: z.string().min(1),
});

export const activitySchema = z.object({
  time: z.string().min(1),
  title: z.string().min(1),
  detail: z.string().min(1),
  status: statusSchema,
});

export const integrationSchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  connected: z.boolean(),
  owner: z.string().min(1),
});

export const checklistItemSchema = z.object({
  label: z.string().min(1),
  detail: z.string().min(1),
  completed: z.boolean(),
});

export type Metric = z.infer<typeof metricSchema>;
export type Workstream = z.infer<typeof workstreamSchema>;
export type Activity = z.infer<typeof activitySchema>;
export type Integration = z.infer<typeof integrationSchema>;
export type ChecklistItem = z.infer<typeof checklistItemSchema>;

export const workspaceMetrics: Metric[] = z.array(metricSchema).parse([
  { label: 'Release readiness', value: '87%', trend: '+12% this week', status: 'healthy' },
  { label: 'Open workstreams', value: '6', trend: '2 need decisions', status: 'attention' },
  { label: 'Automation health', value: '99.2%', trend: 'No failed runs today', status: 'healthy' },
  { label: 'Blocked handoffs', value: '1', trend: 'Waiting on API contract', status: 'blocked' },
]);

export const workstreams: Workstream[] = z.array(workstreamSchema).parse([
  {
    name: 'App shell modernization',
    owner: 'Platform',
    description: 'Navigation, layout, routing, and shell-level product affordances.',
    progress: 78,
    status: 'healthy',
    nextStep: 'Promote preview build to stakeholder review.',
  },
  {
    name: 'Customer workspace',
    owner: 'Product',
    description: 'Account overview, journey tracking, and high-signal customer actions.',
    progress: 61,
    status: 'attention',
    nextStep: 'Confirm owner model before extending filters.',
  },
  {
    name: 'Runtime adapters',
    owner: 'Engineering',
    description: 'Typed adapters for backend, local storage, and live collaboration hooks.',
    progress: 44,
    status: 'blocked',
    nextStep: 'Finalize contract for workspace-level events.',
  },
]);

export const recentActivities: Activity[] = z.array(activitySchema).parse([
  {
    time: '09:10',
    title: 'Design system packages resolved',
    detail: 'UI shell now consumes shared prebuilt layout instead of local navigation primitives.',
    status: 'healthy',
  },
  {
    time: '10:35',
    title: 'Release checklist updated',
    detail: 'QA coverage now includes route smoke tests and generated workspace typecheck.',
    status: 'healthy',
  },
  {
    time: '13:20',
    title: 'API contract review pending',
    detail: 'Workspace event stream needs one ownership decision before implementation.',
    status: 'attention',
  },
  {
    time: '15:45',
    title: 'Integration outage isolated',
    detail: 'CRM sync retry path is disabled until the token refresh flow is revalidated.',
    status: 'blocked',
  },
]);

export const integrations: Integration[] = z.array(integrationSchema).parse([
  {
    name: 'Backend API',
    description: 'Primary read/write transport for workspace data.',
    connected: true,
    owner: 'Platform',
  },
  {
    name: 'Analytics',
    description: 'Product usage events and funnel insights.',
    connected: true,
    owner: 'Growth',
  },
  {
    name: 'CRM sync',
    description: 'Account health and lifecycle milestones.',
    connected: false,
    owner: 'Revenue',
  },
  {
    name: 'Feature flags',
    description: 'Progressive rollout and environment-specific switches.',
    connected: true,
    owner: 'Engineering',
  },
]);

export const releaseChecklist: ChecklistItem[] = z.array(checklistItemSchema).parse([
  {
    label: 'Route smoke tests',
    detail: 'Home, Dashboard, Projects, Settings, and About render through the router.',
    completed: true,
  },
  {
    label: 'Workspace package boundaries',
    detail: 'UI, app wrapper, and UI-free core data stay in separate packages.',
    completed: true,
  },
  {
    label: 'API contract',
    detail: 'Confirm the workspace event stream before wiring live data.',
    completed: false,
  },
  {
    label: 'Telemetry review',
    detail: 'Validate event names and privacy boundaries before launch.',
    completed: false,
  },
]);
