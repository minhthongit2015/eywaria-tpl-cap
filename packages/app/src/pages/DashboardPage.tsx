import { For, type Component } from 'solid-js';
import { Card, CardContent, Grid, StatusMark, StatCard, StatGrid } from '@eywaria-libs/ui-library';
import {
  ActivityFeed,
  PageHeader,
  PageStack,
  RecordTable,
  SectionHeader,
  type ActivityItem,
  type RecordTableColumn,
} from '@eywaria-libs/ui-prebuilt/patterns';
import { nativeCoreAPI, type ChecklistItem } from '@eywaria-tpl-cap/core';
import { statusLabel, statusTone } from '../statusPresentation.js';

const checklistColumns: readonly RecordTableColumn<ChecklistItem>[] = [
  { id: 'label', header: 'Gate', identity: true, cell: (row) => row.label },
  { id: 'detail', header: 'What it covers', cell: (row) => row.detail },
  {
    id: 'state',
    header: 'State',
    cell: (row) => (
      <StatusMark
        tone={row.completed ? 'success' : 'warning'}
        label={row.completed ? 'Done' : 'Open'}
      />
    ),
  },
];

/** The core activity list, in the shape `ActivityFeed` reads. */
const activityItems = (): ActivityItem[] =>
  nativeCoreAPI.listActivities().map((activity, index) => ({
    id: `${index}`,
    name: activity.title,
    action: activity.detail,
    timestamp: activity.time,
    icon: <StatusMark tone={statusTone(activity.status)} label={statusLabel(activity.status)} />,
  }));

const DashboardPage: Component = () => (
  <PageStack>
    <PageHeader
      title="Today's workspace signal"
      description="A dense, scannable view for daily product and engineering decisions."
    />

    <StatGrid>
      <For each={nativeCoreAPI.listMetrics()}>
        {(metric) => (
          <Grid item xs={12} sm={6} md={3}>
            <StatCard label={metric.label} value={metric.value} description={metric.trend} />
          </Grid>
        )}
      </For>
    </StatGrid>

    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <Card variant="outlined">
          <CardContent>
            <SectionHeader title="Live activity" subtitle="Recent events and handoffs." />
            <ActivityFeed label="Recent activity" items={activityItems()} />
          </CardContent>
        </Card>
      </Grid>
      <Grid item xs={12} md={6}>
        <Card variant="outlined">
          <CardContent>
            <SectionHeader
              title="Launch readiness"
              subtitle="Checks that should pass before release."
            />
            <RecordTable
              caption="Launch readiness"
              columns={checklistColumns}
              rows={nativeCoreAPI.listChecklist()}
            />
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  </PageStack>
);

export default DashboardPage;
