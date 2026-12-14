import {
  BiRegularBarChartAlt2,
  BiRegularCog,
  BiRegularFolder,
  BiRegularHome,
  BiRegularMobile,
  BiRegularUserCircle,
} from '@eywaria-libs/icons/bi';
import {
  MobileWebviewFrame,
  type MobileWebviewRoute,
} from '@eywaria-libs/ui-prebuilt/infrastructure/mobile-webview';
import { AccountPagesRoute } from '@eywaria-libs/ui-integrations/account-menu';
import { nativeCoreAPI } from '@eywaria-tpl-cap/core';
import { ACCOUNT_ROUTE_PATH, AccountEntry } from './account/index.js';
import DashboardPage from './pages/DashboardPage.jsx';
import DevicePage from './pages/DevicePage.jsx';
import HomePage from './pages/HomePage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import ProjectsPage from './pages/ProjectsPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';

/**
 * The whole application frame — bootstrap, providers, router, theme, the sticky
 * header, and the bottom tab bar — comes from this one call.
 *
 * `MobileWebviewFrame` rather than `createAppComposite`: both are complete
 * shells in the same layer, but the webview frame is the one that puts primary
 * navigation within thumb reach and already accounts for the notch and the home
 * indicator through `env(safe-area-inset-*)`. A drawer-first frame in a native
 * shell puts every navigation action at the top of a screen held at the bottom.
 *
 * The template supplies only what is genuinely product-specific: the route
 * table, the navigation wording, and the pages.
 */

/**
 * Five tabs, because the bar lays them out in one row.
 *
 * Every route here is a tab — the frame derives the bar from this list — so a
 * sixth entry does not add a screen, it shrinks all six labels until none of
 * them is readable. A screen that does not deserve a permanent tab belongs
 * inside one of these.
 */
const routes: readonly MobileWebviewRoute[] = [
  { id: 'home', label: 'Home', href: '/', icon: BiRegularHome, component: HomePage },
  {
    id: 'dashboard',
    label: 'Insight',
    href: '/dashboard',
    icon: BiRegularBarChartAlt2,
    component: DashboardPage,
  },
  {
    id: 'projects',
    label: 'Projects',
    href: '/projects',
    icon: BiRegularFolder,
    component: ProjectsPage,
  },
  { id: 'device', label: 'Device', href: '/device', icon: BiRegularMobile, component: DevicePage },
  {
    id: 'settings',
    label: 'Settings',
    href: '/settings',
    icon: BiRegularCog,
    component: SettingsPage,
  },
  /*
    The shared account pages (sign-in, register, forgot and reset password, verify email, confirm email
    change, profile, provider return), drawn by the shared `AccountPagesRoute` inside this frame: a
    route, not a sixth tab - the account menu in the header is how a person reaches them.
  */
  {
    id: 'account',
    label: 'Account',
    href: ACCOUNT_ROUTE_PATH,
    icon: BiRegularUserCircle,
    component: AccountPagesRoute,
    inTabBar: false,
  },
];

export const NativeApp = () => (
  <MobileWebviewFrame
    appName={nativeCoreAPI.getAppSummary().name}
    subtitle="SolidJS + Capacitor template"
    routes={routes}
    // Read when the frame renders its header, inside the accounts provider and the router.
    headerAction={<AccountEntry />}
    notFound={NotFoundPage}
  />
);
