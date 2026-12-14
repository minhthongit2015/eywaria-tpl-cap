# Capacitor App Default Template

One SolidJS codebase that ships three ways — a web build, an Android binary, and an iOS binary —
scaffolded as a seven-package Eywarian workspace: one product surface, one delivery package per
runtime, and the shared Eywarian packages behind them.

```
pnpm install
pnpm dev                  # the browser delivery, http://localhost:4290
pnpm dev:mobile           # the webview delivery, http://localhost:4291
pnpm mobile:add:android   # once, to create packages/mobile/android
pnpm mobile:run:android   # build, sync, and launch on a device or emulator
pnpm typecheck && pnpm lint && pnpm format:check && pnpm test && pnpm build
```

## Why Capacitor and not React Native

`mobile/cross-platform-app/default` is the Expo/React Native template: native views, a separate
component tree, a separate styling system. This template is for the other trade — the app **is** the
web app. Capacitor puts a native shell around the same Vite build, so `@eywaria-libs/ui-library` and
`@eywaria-libs/ui-prebuilt` render on the phone exactly as they render in the browser, and there is
one set of pages to maintain rather than two.

Pick this template when the product is the same on both surfaces. Pick the Expo one when the mobile
experience needs native views and platform-native feel.

## The one structural decision

**The application frame is not this template's to own.** Bootstrap, providers, the router, the
theme, the sticky header, the bottom tab bar, the appearance switch, and the catch-all route all
come from a single `MobileWebviewFrame` in
`@eywaria-libs/ui-prebuilt/infrastructure/mobile-webview` (`packages/app/src/app.tsx`).

`MobileWebviewFrame` rather than `createAppComposite` — the frame the `web/spa` template uses —
because both are complete shells in the same layer and only one of them puts primary navigation
within thumb reach and accounts for the notch and the home indicator. A drawer-first frame inside a
native shell puts every navigation action at the top of a screen that is held at the bottom.

What the template supplies is only what is genuinely product-specific: the route table, the
navigation wording, the pages, the data behind them, and the native bridge adapter. That is not a
preference — a locally owned `AppProvider`, router, theme shell, or outer shell is a contract
violation even when it is built from `ui-library` primitives, because it forks responsiveness,
keyboard reachability, and accessibility work that the shared frame has already solved once for
every app.

The same rule runs one level down: every panel, table, metric tile, badge, and feed on these pages
is a public export from `@eywaria-libs/ui-library` or `@eywaria-libs/ui-prebuilt`. There is no local
stylesheet and no local component library.

The exception is each delivery's `index.html`, which carries three rules a browser does not need:
`viewport-fit=cover` with the `safe-area-inset-*` variables, `user-scalable=no`, and
`overscroll-behavior: none`. They are in the document rather than in a component because they must
apply on the first paint — a flash of a rubber-banding, tap-highlighted body is the clearest
possible signal that an app is a web page in a shell.

## Packages

| Package | Owns |
| --- | --- |
| `app` | The product surface: the route table, the pages, the application frame, and the host port |
| `web` | Browser delivery: the host document, the Vite build, the browser host adapter |
| `mobile` | Capacitor delivery: the native projects, the webview build, the Capacitor host adapter |
| `core` | UI-free schemas, sample data, and the single exported `nativeCoreAPI` instance |
| `eywarian` | `defineEywarian`, the materialized API the Eywaria server reaches, and this app’s handle on the ecosystem (agents, brains, tools, peers) |
| `client` | Eywaria transport, connection lifecycle, and definition registration |
| `test` | Every test in the workspace; no production package ships its own |

### Dependency direction

`core` imports nothing from the workspace. `eywarian` imports `core`. `client` imports neither — it
takes the definition as a parameter, which is what keeps connection lifecycle out of the definition
and the definition out of the transport. `app` composes all three into the product surface and declares the host port. `web` and `mobile`
depend on `app`; nothing depends on them. `test` imports what it exercises.

### One product, several deliveries

`app` owns everything renderer-bound but delivery-independent — routes, pages, frame composition —
and declares an `AppHost` port for the handful of things only a runtime can do: read what shell is
running, tap the haptic motor, bring up the native chrome, dismiss the launch splash. `web` supplies
a host whose methods are empty; `mobile` supplies one built from `@capacitor/*`.

The test that decides where anything goes: **if a second delivery would need its own copy of it, it
belongs in `app`.** A page is never delivery-specific; a `capacitor.config.ts`, an `index.html`, and
an `android/` project always are. A delivery package that starts accumulating components is the
signal the seam was drawn in the wrong place.

One `defineEywarian()` definition serves every delivery, registered by whichever one is running. Two
deliveries must not register two ids for one product — the server keys eywarians in one global
namespace and silently binds the second registrant to the first's entity.

### One core API instance

`packages/core/src/NativeCoreService.ts` exports `nativeCoreAPI`, and that one object is what the
pages call _and_ what `NativeEywarianAPI` exposes under its `core` branch. Constructing a second
service, or assigning method bodies onto the API proxy from the entry package, would let the UI and
the Eywaria server observe two different applications.

### The native bridge is an adapter, not a passthrough

`packages/mobile/src/capacitorHost.ts` is the only file that imports `@capacitor/*`. It exists
because the plugins need real translation rather than forwarding: Android's hardware back button has
to become either a history step or an app exit, and every plugin is unavailable in the web build
that ships from the same source. Pages calling the plugins directly would each re-derive both
rules, and the web build would break somewhere new every time one of them forgot.

## Mobile workflow

Capacitor's config lives in `packages/mobile/capacitor.config.ts`, not at the repository root. The CLI
discovers plugins by reading the `dependencies` of the `package.json` beside its config, so a
root-level config in a pnpm workspace would force every `@capacitor/*` plugin to be declared twice —
once where the CLI can see it, once where the app can import it — and the two lists drift the first
time a plugin is added. The generated `android/` and `ios/` projects therefore sit beside it.

```bash
pnpm mobile:add:android   # creates packages/mobile/android — run once, then commit it
pnpm mobile:add:ios       # creates packages/mobile/ios — macOS with Xcode only
pnpm mobile:sync          # pnpm build, then copy the bundle and plugins into both projects
pnpm mobile:run:android   # sync and launch on a connected device or emulator
pnpm mobile:live:android  # same, but the webview loads from the dev server (see below)
pnpm mobile:open:android  # open the project in Android Studio
pnpm mobile:doctor        # report what the local toolchain is missing
```

`android/` and `ios/` are generated once and then **committed**: they hold signing config, icons,
permissions, and native edits, and regenerating them silently discards all of it.

### Before the first release build

Set `appId` in `packages/mobile/capacitor.config.ts`. It must be a valid Java package — lowercase
segments, no hyphens — and it cannot be changed after publishing, because the store listing is keyed
to it. The default is `com.eywaria.capacitorapp`, which is a placeholder in every generated project.

### Live reload on a device

```bash
pnpm dev:mobile            # leave this running — the webview delivery, on 4291
pnpm mobile:live:android   # once — the installed app now loads from the dev server
```

After that, editing a source file reloads the webview on the phone; no rebuild, no reinstall. Run
`pnpm mobile:live:android --bundled` to put the app back on the bundle inside the APK — an app left
in live mode shows a blank webview whenever the dev server is not running.

`mobile:live:android` runs `packages/mobile/scripts/live-android.mjs`, which exists because three
things about this path fail in ways that name the wrong culprit:

- **`adb reverse`.** The script points `localhost:4291` on the phone back at this machine over USB.
  The alternative is the LAN address, set through `CAP_SERVER_URL`, which additionally needs the
  phone on the same network and the host firewall allowing the port inbound. Plain `localhost`
  without `adb reverse` is the phone itself, and the blank screen that follows looks like a build
  failure rather than a wrong address.
- **The Gradle wrapper.** `@capacitor/cli` spawns it as `./gradlew`. Only `cmd.exe` expands that to
  `gradlew.bat`, so `pnpm mobile:run:android` from PowerShell or Git Bash reports that `gradlew` is
  not recognized — which reads as a missing wrapper rather than a wrong shell.
- **The JDK.** Capacitor 8 compiles at Java source release 21, so a machine whose `JAVA_HOME` is a
  JDK 17 fails with `invalid source release: 21`. The script finds an installed JDK 21+ and passes it
  to Gradle alone, leaving `JAVA_HOME` untouched for whatever else on the machine depends on it.

`pnpm dev` likewise goes through `each delivery package's `scripts/dev.mjs``, which sets `WS_NO_BUFFER_UTIL=1`before Vite loads. Vite 8 bundles`ws`, and inside that bundle `require('bufferutil')`resolves to a
stub with no`unmask`even though the native package is absent.`ws`only takes that path for frames
of 32 bytes or more, so a browser's small HMR pings never reach it — but the first`console.log`forwarded from a device webview does, and it kills the dev server with`TypeError:
bufferUtil.unmask is not a function`.

## Getting Started

```bash
pnpm dev          # Dev server at http://localhost:4291, bound to every interface
pnpm build        # Typecheck every package, then build every delivery
pnpm test         # @eywaria-tpl-cap/test — the only package with test files
pnpm typecheck    # Type-check @eywaria-tpl-cap/* packages
pnpm lint         # ESLint over the whole workspace root
pnpm lint:fix     # ESLint with --fix
pnpm format       # Prettier --write over the whole workspace root
pnpm format:check # Prettier --check (non-mutating)
```

Ports 4290 (browser) and 4291 (webview) come from this template's reserved block, 4290-4299. Every
package in the container gets a block of ten; `ports.json` at the container root is the registry.
Picking a number per package is what left 3200 claimed by four different things, and a dev server
that silently takes a port already held breaks whatever was already running there.

Linting and formatting are owned once at the root — `eslint .` and `prettier` run over the whole
workspace from `eslint.config.mjs` / `.prettierrc`, so no package carries its own copy of either
config or its devDependencies. Only `build`, `typecheck`, and `test` fan out per package.

The app connects to the Eywaria server at `ws://localhost:4000/ws` in development; point it elsewhere
with `VITE_EYWARIA_SERVER_WEB_SOCKET_URL`; the real `.env` belongs in the delivery package,
not the repository root, and `.env.example` says which. A production build that sets neither
derives the endpoint from the page that served it. Registration is deliberately not awaited before the first paint — a reader
who cannot reach the server still gets the app.

## Vite configuration that Capacitor requires

`base: './'` in `packages/app/vite.config.ts` is not cosmetic. A Capacitor webview loads the bundle
from the app's own origin (`https://localhost` on Android, `capacitor://localhost` on iOS), where
absolute `/assets/...` paths resolve to nothing — and the failure is a white screen with no console
error to explain it.

The same file aliases the `@eywaria-libs/*` packages to their built `dist/` entry points inside
`packages/app/node_modules`. Keep those aliases while the shared UI packages expose raw
`development` source paths that are not directly resolvable from a generated copy. Note that they
are exact-match regexes: a bare string alias is a prefix match, so
`@eywaria-libs/ui-prebuilt/infrastructure` would rewrite this template's own
`.../infrastructure/mobile-webview` import into a path that cannot exist.

## Adding a page

1. Create `packages/app/src/pages/MyPage.tsx` with a **default export**.
2. Add one entry to the `routes` array in `packages/app/src/app.tsx`.

The tab bar, the active state, and the routes are all derived from that one array, so there is no
second list to keep in sync — which is also the constraint: **every route is a tab.** Five is the
practical limit for one row, and a sixth entry does not add a screen, it shrinks all six labels
until none of them is readable. A screen that does not deserve a permanent tab belongs inside one of
the five.

## Accounts

Several accounts can be signed in at once, on the device and in the browser tab alike, through the one
shared implementation: the sign-in, register, forgot and reset password, verify email, confirm email
change, profile and provider-return pages are the account kit's (`@eywaria-libs/ui-integrations`),
never a flow of this template's own. It lives once, in the product surface, so both deliveries get it:

| Where | What it does |
| --- | --- |
| `packages/app/src/mount.tsx` | Mounts `AccountsRoot` (the shared `MultiAccountApp` with `sessionRequired={false}`, storage namespace = the client id) |
| `packages/app/src/app.tsx` | Routes `/account/*` to the shared `AccountPagesRoute` (not a tab) and puts `AccountEntry` in the header |
| `packages/app/src/account/` | `AccountEntry`: the router bridge (`AccountsRouterBridge`), the account menu (Profile, Sign out, Add account) or a Sign in button; the return path |

The native shell's origin on iOS (`capacitor://localhost`) is never accepted as a mail-link return origin:
the server takes only https, or http on a loopback host. So a person signs in with a password on the
device, and the mail-link pages (verify email, reset password, confirm email change) complete in the
browser delivery - or on Android, whose shell serves `https://localhost`. Every origin the deliveries are
served from is listed in `eywaria.registration.json`. The app stays fully usable with no account and no
server: the entry is a button, never a gate (`account-access.json` records this as `optional`).

### Staying signed in (session resumption)

This shell's webview is cross-site to the server, so the `SameSite=Strict` session cookie is neither stored nor sent and a session is lost on reload or relaunch. The account kit can keep it with a rotating, device- and app-bound credential (`sessionResumption` prop of `AccountsRoot` / `MultiAccountApp`; design and security analysis: eywaria `technical-docs/architecture/session-resumption-for-native-shells.md`). What this shell must supply:

- A `SessionResumptionStore` (`@eywaria/eywaria-client-core`: `get`, `set`, `remove`, async) over the iOS Keychain / Android Keystore, through a secure-storage Capacitor plugin (never `localStorage` or `Preferences`).
- Protection is the OS's: other apps cannot read it; code in the webview can.
- The app's registration (`eywaria.registration.json`) must list the exact origin the webview runs from; the server issues a credential only to an origin the app registered, never to a server-own or same-site origin.
- Android backup must exclude the plugin's storage, and the plugin must be set to this-device-only (no cloud sync): the credential is bound to one device.
- Nothing to supply for the sign-out: signing out of an account removes only that account's credential, and the server ends its family.

## Registering with Eywaria

An Eywaria server admits only programs someone registered, and this one is an **app** eywarian: an
application people use. It holds no key — a bundle is not a place a secret can live — and reaches
the system only through a person who signs in to it, never further than that person. Its eywarian
id is the id its definition declares (`eywarian:<id>`), and it is the `clientId` its sign-in names.

It is declared in `eywaria.registration.json` at this project's root, with the origins its dev
server is reached at — set `eywarianId` to its definition's id and the origins to its ports when you
rename it. A native app (Capacitor, Tauri) lists its webview's origins; one with no browser origin
lists none.

- **Locally**, the development Eywaria server applies every manifest of the container on start;
  after a database reset or a new manifest, run
  `devhub run @eywaria/registry-cli eywaria-registry -- apply`.
- **Anywhere else**, run `eywaria-registry apply --endpoint <wss url>` signed in with your own key, or
  register it on the console's Eywarians page.

A sign-in from an origin it does not list is refused `EYWARIAN_ORIGIN_REFUSED`.

**Who can register: `"users": "owner-reach"`.** The manifest entry admits only the accounts its owner can reach: a person who registers on their own is refused at sign-in, and the sign-in and register pages ask the server whether registration is open for this app's `clientId`, so they show no Register link and the register form says it is closed. That is the right start for an app still being built, and nobody can sign up to it by accident. To let anyone create an account, set `"users": "any"` on the entry and run the `apply` above; the Register link, the form and the social "create account" buttons then appear with no change to the code.

**Staying signed in (session resumption).** The Capacitor webview is cross-site to the Eywaria server, which neither stores nor sends the `SameSite=Strict` session cookie there, so without help a relaunch signs the person out. The accounts mount is given `sessionResumption={shellSessionResumption()}` (`AccountsRoot`): inside the Capacitor webview (`capacitor://localhost`, `https://localhost`, all in `origins` of `eywaria.registration.json`) it is the shell's store, in a browser tab it is nothing and the cookie applies. The credential is a bearer secret good for days, so it belongs in the iOS Keychain and the Android Keystore (a secure-storage plugin), never `localStorage`; this template declares no secure-storage plugin (it needs its native side registered, which the template check builds neither of), so `account/secureStoreOfShell.ts` is the one seam to fill and, until it is, it keeps nothing and throws the typed `NoSecureStoreSuppliedError` - which stops the sign-in flow before the server issues a credential nobody could keep, and leaves the app exactly as it was: the person signs in again at each start. `account-access.json` records the store as `unsupplied-secure-store` with that reason; change it to the real one when you fill the seam. The seam also holds the install's device id (`readDeviceId` / `writeDeviceId`, kept apart from the credential so a sign-out leaves it): the server issues a credential only to the device the sign-in named, so a store filled in without them makes every start a new device. The model and the per-shell table: `eywaria/technical-docs/architecture/session-resumption-for-native-shells.md`.

## Users, permissions and data from Eywaria

Eywaria is its user system; it writes none of it. Every call is decided as the signed-in person AND
this app's layer, and the server refuses whatever they do not hold — so hiding a control the person
lacks (in a SolidJS app, `useCaller()` and `useEywarianAccess(id)` from
`@eywaria/eywaria-client-solidjs`) is a convenience, not the protection. Its tables come from its store:
`(await eywaria.store()).table(name, spec)` is the signed-in person's own; data every user shares
is in the app's, `eywaria.store({ for: 'app' })`. People see their access on every eywarian at the Eywaria console's
`/account/access`. The guide, with worked examples:
`eywaria/technical-docs/best-practices/eywarian-authoring.md` in the Pandora container.
