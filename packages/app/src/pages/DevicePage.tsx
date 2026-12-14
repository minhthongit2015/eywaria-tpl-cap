import { Match, Show, Switch, createResource, createSignal, type Component } from 'solid-js';
import {
  Alert,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Stack,
  StatusMark,
  Typography,
} from '@eywaria-libs/ui-library';
import {
  FeatureGrid,
  PageHeader,
  PageStack,
  SectionHeader,
  type FeatureItem,
} from '@eywaria-libs/ui-prebuilt/patterns';
import { platformLabel } from '@eywaria-libs/capacitor-platform';
import { useAppHost } from '../host/appHostContext.jsx';

const packageBoundaries: FeatureItem[] = [
  {
    title: 'packages/app',
    description:
      'The webview entry: the mobile frame from ui-prebuilt, the native bridge adapter, the product routes, and the pages.',
  },
  {
    title: 'packages/core',
    description:
      'UI-free schemas, sample contracts, and the one exported core API instance the app calls.',
  },
  {
    title: 'packages/eywarian',
    description: 'The code-level Eywaria definition and the API proxy that exposes core to it.',
  },
  {
    title: 'packages/client',
    description: 'Transport, connection lifecycle, and registration of the supplied definition.',
  },
  {
    title: 'packages/test',
    description: 'Every test file in the workspace; no production package ships its own.',
  },
];

/**
 * What the app can see of the shell it is running in.
 *
 * The page exists because the answer differs between the three ways this one
 * build runs — a browser tab, an Android webview, an iOS webview — and every
 * platform-specific bug starts with not knowing which one is in front of you.
 *
 * It is also where the template demonstrates the three states any real screen
 * reading from a device has to render: the wait, the failure, and the answer.
 */
const DevicePage: Component = () => {
  // Through the host rather than a platform plugin: this page renders in the
  // browser build too, where there is no plugin to import.
  const host = useAppHost();
  const [runtime, { refetch }] = createResource(() => host.readRuntime());
  const [feedbackError, setFeedbackError] = createSignal<string | null>(null);

  const sendTap = async () => {
    setFeedbackError(null);
    try {
      await host.tapFeedback();
    } catch (error: unknown) {
      setFeedbackError(error instanceof Error ? error.message : 'Haptics are unavailable.');
    }
  };

  return (
    <PageStack>
      <PageHeader
        title="Device"
        description="The shell this build is running inside, read through the native bridge."
        actions={
          <Button variant="outlined" onClick={() => void refetch()}>
            Re-read
          </Button>
        }
      />

      <Card variant="outlined">
        <CardContent>
          <SectionHeader
            title="Native runtime"
            subtitle="Read once on mount, and again on Re-read."
          />
          <Switch>
            <Match when={runtime.loading}>
              <Stack direction="row" spacing={1.5} alignItems="center">
                <CircularProgress size={20} />
                <Typography variant="body2" color="textSecondary">
                  Asking the shell what it is…
                </Typography>
              </Stack>
            </Match>

            <Match when={runtime.error}>
              {/*
                The message is shown rather than swallowed. A device read that
                fails silently looks identical to one that returned "web", and
                those two need opposite fixes.
              */}
              <Alert severity="error">
                {runtime.error instanceof Error
                  ? runtime.error.message
                  : 'The native bridge did not answer.'}
              </Alert>
            </Match>

            <Match when={runtime()}>
              {(snapshot) => (
                <Stack spacing={1.5}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <StatusMark
                      tone={snapshot().isNative ? 'success' : 'info'}
                      label={snapshot().isNative ? 'Native shell' : 'Browser'}
                    />
                    <Typography variant="body2">
                      Platform: {platformLabel(snapshot().platform)}
                    </Typography>
                  </Stack>

                  {/*
                    Absent, not blank. On the web build there is no bundle
                    identifier and no version, and printing an empty row invites
                    the reader to treat a missing value as an empty one.
                  */}
                  <Show
                    when={snapshot().isNative}
                    fallback={
                      <Typography variant="body2" color="textSecondary">
                        Bundle identity and version exist only in a native build. Run{' '}
                        <code>pnpm mobile:run:android</code> to see them.
                      </Typography>
                    }
                  >
                    <Typography variant="body2">Bundle: {snapshot().bundleId}</Typography>
                    <Typography variant="body2">
                      Version: {snapshot().appVersion} ({snapshot().appBuild})
                    </Typography>
                  </Show>
                </Stack>
              )}
            </Match>
          </Switch>
        </CardContent>
      </Card>

      <Card variant="outlined">
        <CardContent>
          <SectionHeader
            title="Haptics"
            subtitle="Confirms the plugin bridge is wired, not just resolvable."
          />
          <Stack spacing={1.5} alignItems="flex-start">
            <Button variant="contained" onClick={() => void sendTap()}>
              Send a tap
            </Button>
            <Show when={feedbackError()}>
              {(message) => <Alert severity="warning">{message()}</Alert>}
            </Show>
            <Show when={runtime()?.isNative === false}>
              <Typography variant="caption" color="textSecondary">
                Nothing will be felt in a browser — the call is a deliberate no-op there.
              </Typography>
            </Show>
          </Stack>
        </CardContent>
      </Card>

      <Card variant="outlined">
        <CardContent>
          <SectionHeader
            title="Package boundaries"
            subtitle="What each package is allowed to own."
          />
          <FeatureGrid features={packageBoundaries} columns={2} />
        </CardContent>
      </Card>
    </PageStack>
  );
};

export default DevicePage;
