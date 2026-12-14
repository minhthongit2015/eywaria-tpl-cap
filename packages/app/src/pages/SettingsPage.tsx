import type { Component } from 'solid-js';
import { Card, CardContent, Grid, StatusMark } from '@eywaria-libs/ui-library';
import {
  PageHeader,
  PageStack,
  RecordTable,
  SectionHeader,
  type RecordTableColumn,
} from '@eywaria-libs/ui-prebuilt/patterns';
import { nativeCoreAPI, type ChecklistItem, type Integration } from '@eywaria-tpl-cap/core';

const integrationColumns: readonly RecordTableColumn<Integration>[] = [
  { id: 'name', header: 'Integration', identity: true, cell: (row) => row.name },
  { id: 'description', header: 'What it provides', cell: (row) => row.description },
  { id: 'owner', header: 'Owner', cell: (row) => row.owner },
  {
    id: 'state',
    header: 'State',
    cell: (row) => (
      <StatusMark
        tone={row.connected ? 'success' : 'warning'}
        label={row.connected ? 'Connected' : 'Action needed'}
      />
    ),
  },
];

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

const SettingsPage: Component = () => (
  <PageStack>
    <PageHeader
      title="Workspace controls"
      description="A practical settings frame for integrations, rollout readiness, and ownership."
    />

    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <Card variant="outlined">
          <CardContent>
            <SectionHeader
              title="Integrations"
              subtitle="External services that a real mobile app usually needs."
            />
            <RecordTable
              caption="Integrations"
              columns={integrationColumns}
              rows={nativeCoreAPI.listIntegrations()}
            />
          </CardContent>
        </Card>
      </Grid>
      <Grid item xs={12} md={6}>
        <Card variant="outlined">
          <CardContent>
            <SectionHeader
              title="Readiness gates"
              subtitle="Operational gates before production rollout."
            />
            <RecordTable
              caption="Readiness gates"
              columns={checklistColumns}
              rows={nativeCoreAPI.listChecklist()}
            />
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  </PageStack>
);

export default SettingsPage;
