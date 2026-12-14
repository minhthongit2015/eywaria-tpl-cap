import type { Component } from 'solid-js';
import {
  Card,
  CardContent,
  LinearProgress,
  Stack,
  StatusMark,
  Typography,
} from '@eywaria-libs/ui-library';
import {
  FeatureGrid,
  PageHeader,
  PageStack,
  RecordTable,
  SectionHeader,
  type FeatureItem,
  type RecordTableColumn,
} from '@eywaria-libs/ui-prebuilt/patterns';
import { nativeCoreAPI, type Workstream } from '@eywaria-tpl-cap/core';
import { statusLabel, statusTone } from '../statusPresentation.js';

const productSurfaces: FeatureItem[] = [
  {
    title: 'Workspace overview',
    description: 'High-level state for executives, PMs, and engineering leads.',
  },
  {
    title: 'Operational dashboard',
    description: 'Metrics, timeline, launch readiness, and exceptions that need attention.',
  },
  {
    title: 'Settings console',
    description: 'Integrations, feature switches, and environment-level operational controls.',
  },
];

const workstreamColumns: readonly RecordTableColumn<Workstream>[] = [
  { id: 'name', header: 'Workstream', identity: true, cell: (row) => row.name },
  { id: 'description', header: 'Scope', cell: (row) => row.description },
  { id: 'owner', header: 'Owner', cell: (row) => row.owner },
  {
    id: 'status',
    header: 'Status',
    cell: (row) => <StatusMark tone={statusTone(row.status)} label={statusLabel(row.status)} />,
  },
  {
    id: 'progress',
    header: 'Progress',
    cell: (row) => (
      <Stack spacing={0.5} sx={{ minWidth: 140 }}>
        <LinearProgress variant="determinate" value={row.progress} />
        <Typography variant="caption" color="textSecondary">
          {row.progress}% · {row.nextStep}
        </Typography>
      </Stack>
    ),
  },
];

const ProjectsPage: Component = () => (
  <PageStack>
    <PageHeader
      title="Workstreams and app surfaces"
      description="Enough structure to start from a real product workflow instead of a blank page."
    />

    <Card variant="outlined">
      <CardContent>
        <SectionHeader title="Product surfaces" subtitle="Pages included in this scaffold." />
        <FeatureGrid features={productSurfaces} columns={3} />
      </CardContent>
    </Card>

    <Card variant="outlined">
      <CardContent>
        <SectionHeader
          title="Delivery workstreams"
          subtitle="Replace these with your real project modules."
        />
        <RecordTable
          caption="Delivery workstreams"
          columns={workstreamColumns}
          rows={nativeCoreAPI.listWorkstreams()}
        />
      </CardContent>
    </Card>
  </PageStack>
);

export default ProjectsPage;
