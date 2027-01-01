# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Vue 3 web application for managing skydiving tandem jump appointments. It's built with Vite and uses Vuetify 4 for UI components, Auth0 for authentication, and communicates with a backend API. The application is designed to be deployed on Heroku with nginx.

## Common Commands

### Development
```bash
nvm use              # Node 24 (see .nvmrc)
npm ci               # Install dependencies
npm run dev          # Start dev server with hot-reload (proxies /api to localhost:8081)
npm run build        # Build for production
npm run lint         # ESLint 10, flat config in eslint.config.js (add -- --fix to auto-fix)
npm run format       # Prettier 3 (defaults, see .prettierrc.json); CI runs format:check
npm test             # Run unit tests once (vitest run)
npm run test:unit    # Run unit tests in watch mode
npm run test:e2e     # Playwright e2e tests (mocked API, fake Auth0; builds with --mode e2e)
npm run test:e2e:ui  # Same, in Playwright's UI mode
npm run test:e2e:smoke  # Read-only smoke tests against UAT, uat.hassfurt.mydropz.one (or E2E_BASE_URL)
```

### Single Test Execution
```bash
npx vitest run path/to/test.spec.js
```

## Architecture

### Tech Stack
- **Framework**: Vue 3 with Vue Router 5 and Pinia
- **UI**: Vuetify 4 (Material Design 3): MD3 typography classes (`text-headline-large`, `text-title-large`, `text-body-medium`, ...), CSS-gap grid, breakpoints md 840 / lg 1145 / xl 1545 px. Its CSS sits in cascade layers, so any unlayered app CSS beats it regardless of specificity. `src/styles/reset.css` restores the minimal margin/padding reset v4 dropped. Switch themes with `theme.change(name)` (setting `theme.global.name.value` is deprecated)
- **Auth**: Auth0 Vue SDK (@auth0/auth0-vue)
- **HTTP**: Axios for API communication
- **i18n**: vue-i18n with locales in `src/locales/` (default: German, fallback: English)
- **Dates**: Luxon for date/time handling
- **Monitoring**: Sentry for error tracking (production only)
- **Testing**: Vitest with Vue Test Utils
- **Runtime**: Node 24 (`.nvmrc`, `engines`), Vite 8 (Rolldown), Vitest 5

### Directory Structure

- **`src/views/`** - Top-level route components (HomeView, AppointmentsView, JumpdaysView, etc.)
- **`src/components/`** - Reusable Vue components
  - `components/settings/` - Settings-related components
  - `components/appointments/` - Appointment-specific components
- **`src/router.js`** - Vue Router configuration with i18n-based routing (`/:lang/...`)
- **`src/stores/`** - Pinia stores
  - `stores/appointments.js` - Appointments store
  - `stores/jumpday.js` - Jumpday store
  - `stores/settings.js` - Settings store
  - `stores/tandemmaster.js` - Tandemmaster store
  - `stores/videoflyer.js` - Videoflyer store
  - `stores/users.js` - Users store
  - `stores/legacy-vouchers.js` - Legacy vouchers store
- **`src/auth/`** - Auth0 integration
  - `auth/authGuard.js` - Route guard for protected routes
- **`src/shared/`** - Business logic and API services
  - Service files: `*-service.js` (appointment, jumpday, tandemmaster, videoflyer, settings, user, legacy-voucher)
  - `response-handler.js` - Standardized API response handling
  - `roles.js` - Role checking utilities (ROLE_ADMIN, ROLE_MODERATOR, ROLE_TANDEMMASTER, ROLE_VIDEOFLYER)
  - `rules.js` - Validation rules
  - `converters.js` - Data transformation utilities
- **`src/locales/`** - i18n JSON files
- **`src/plugins/vuetify.js`** - Vuetify configuration
- **`tests/unit/`** - Vitest unit tests

### Key Architectural Patterns

#### Routing with i18n
All routes are prefixed with `/:lang` (e.g., `/de/home`, `/en/appointments`). The router enforces available locales and redirects invalid locales to German. Routes use lazy loading for code splitting. Guards return their result (`true`/`false`/a location) instead of calling `next`, which Vue Router 5 deprecates. The `/:lang` guard only runs when that record is entered (page load, or coming from outside it), not on a `/de/...` → `/en/...` push: `LocaleChanger` sets the locale itself.

#### Authentication Flow
- Auth0 handles authentication via redirect
- `authGuard` protects routes requiring authentication
- Access token retrieved via `auth.getAccessTokenSilently()`
- Tokens: rotating refresh tokens kept in localStorage, iframe fallback (`src/auth/options.js` explains why; needs "Allow Refresh Token Rotation" on the Auth0 app and "Allow Offline Access" on the API)
- User roles stored in custom claim: `user['https://skdv.in/roles']`
- Role utilities in `src/shared/roles.js` for permission checks

#### State Management Pattern
Pinia stores follow a consistent pattern:
1. **Store actions** call service methods (in `src/shared/`) with token from auth
2. **Services** make axios calls to backend API (via `import.meta.env.VITE_API`)
3. **Response handler** standardizes success/error responses
4. **State** updated directly within store actions

Example flow:
```
Component → jumpdayStore.getJumpdays() → jumpdayService.getJumpdays() → axios → store state
```

#### API Communication
- Base path: `import.meta.env.VITE_API` (defaults to `/api`)
- Dev proxy: `/api` → `http://localhost:8081` (configured in vite.config.js)
- Services use axios with authorization headers and locale headers where needed
- Standardized response format handled by `response-handler.js`

#### Locale Handling
- i18n messages loaded from `src/locales/*.json`
- Locale stored in router and synced with vue-i18n
- Locale passed to backend via `Accept-Language` header for localized responses
- Default locale: German (`de`), Fallback: English (`en`)

## Environment Variables

Vite inlines these **at build time** (`import.meta.env.VITE_*`), so on Heroku they must be set as config vars *before* the build. Real environment variables override `.env` files. The Vue 2 app used `VUE_APP_*` names; the mapping is a plain prefix swap (`VUE_APP_X` → `VITE_X`).

Environment variables (see `.env` and `.env.development` for defaults):
- `VITE_API` - Backend API base path
- `VITE_AUTH0_DOMAIN` - Auth0 domain
- `VITE_AUTH0_CLIENT_ID` - Auth0 client ID
- `VITE_AUTH0_AUDIENCE` - Auth0 API audience
- `VITE_SENTRY_DSN` - Sentry DSN (production only)
- `VITE_I18N_LOCALE` - Default locale
- `VITE_I18N_FALLBACK_LOCALE` - Fallback locale
- `VITE_API_DOMAIN` - API domain for Sentry tracing

## Testing

Tests are located in `tests/unit/` and mirror the `src/` structure. Vitest configuration in `vite.config.js` includes:
- Path alias: `@/` → `src/`
- Test environment: jsdom
- Test helpers in `tests/unit/helpers/` (mountComponent, mockAuth, mockStores, etc.)
- `tests/unit/setup.js` mocks `matchMedia`: width queries are evaluated against jsdom's 1024 px (`useDisplay()` resolves breakpoints through them), all others don't match
- `mountComponent` shallow-mounts by default with all Vuetify components registered: they render as stubs (`<v-text-field-stub>`) with their default slot. Find them with `findComponent({ name: 'VTextField' })` and assert on `.props()`; named/scoped slots (`#activator`, `#append`) need a custom stub
- Test fixtures in `tests/unit/fixtures/`
- Auth0 mock at `tests/unit/__mocks__/auth0-vue.js`

### E2E (Playwright)
See `e2e/README.md`. `e2e/mocked/` runs against `vite build --mode e2e` (`.env.e2e`): `vite.config.js` swaps `@auth0/auth0-vue` for `e2e/support/auth0-stub.js` in that mode only. Tests use the `api` fixture (in-browser mock of `/api/**`, records requests) and `loginAs(role)`; select elements by i18n text with `t()` from `e2e/support/ui.js`. `e2e/smoke/` is read-only against a real deployment. CI runs the mocked suite in the `e2e` job; `.github/workflows/e2e-smoke.yml` runs the smoke suite by hand.

## Deployment

The app is configured for Heroku deployment:
- `Procfile` specifies nginx static server
- `config/nginx.conf.erb` contains nginx configuration
- Production build outputs to `dist/`
- Node version comes from `engines.node` in `package.json` (24.x)
- `config/nginx.conf.erb` holds the Content-Security-Policy: new API/Auth0/Sentry hosts must be added to `connect-src`/`frame-src`
- nginx caches `/assets/` (hashed) for a year and revalidates `index.html`; security headers live in one ERB variable because a location with its own `add_header` inherits none. `config/check-nginx.sh` (CI build job) serves `dist/` with the real config in Docker and checks the headers

### Cloudflare (replaces Heroku)
Evaluation and migration plan: `~/.claude/plans/hosting-evaluation-webapp.md`. **UAT runs on Cloudflare** (`https://uat.hassfurt.mydropz.one`) since 2026-12-31; the Heroku app `skdvin-webapp-acc` no longer auto-deploys. **Prod still runs on Heroku** (`skdvin-webapp-prod`, `hassfurt.mydropz.one`) until its cutover, so `config/nginx.conf.erb` and `check-nginx.sh` stay until then and CSP changes go into both.
- Cloudflare Workers static assets: `wrangler.jsonc` (UAT `skdvin-webapp-uat` on the Custom Domain `uat.hassfurt.mydropz.one` + workers.dev; `--env production` → `skdvin-webapp-prod` on the Worker route `hassfurt.mydropz.one/*` + workers.dev: `routes` must stay explicit there, environments inherit the top-level ones)
- Prod cutover from Heroku = switch the DNS record `hassfurt` to proxied (orange): the route only applies to proxied traffic, Universal SSL covers the host, no certificate wait. Rollback = DNS only (grey) again, Heroku serves again. Afterwards set `SMOKE_TESTS=true` in the `production` Environment (smoke tests need the real origin: Auth0 prod and the API prod CORS only allow `hassfurt.mydropz.one`)
- DNS: zone `mydropz.one` on Cloudflare since 2026-12-31 (Hetzner zone kept as rollback); Heroku hostnames `hassfurt`/`api.hassfurt` are DNS only (grey) until their cutover
- `dist/_headers` is generated at build time by the plugin in `vite.config.js` from `config/security-headers.js`: the CSP lists only this build's `VITE_API`, `VITE_AUTH0_DOMAIN` and Sentry DSN, so a CSP change goes there (and, until the cutover, into `config/nginx.conf.erb`)
- `worker/index.js` runs only when no file matches: client-side routes get `index.html`, missing `/assets/*` a 404 (not `not_found_handling: single-page-application`, which would answer missing assets with HTML that `/assets/*` caching keeps for a year)
- `config/check-headers.sh` checks it in `wrangler dev` (CI build job) or, with a URL, a deployed site
- Deploys (`.github/workflows/deploy-environment.yml`, reusable): builds with the `VITE_*` variables of a GitHub Environment (`uat`, `production`; secrets `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `SENTRY_AUTH_TOKEN`), deploys with wrangler, runs `check-headers.sh` against the URL (the Custom Domain, else the route host if Cloudflare serves it, else workers.dev), and the smoke suite if the Environment variable `SMOKE_TESTS` is `true` (`true` in `uat`: the UAT API, on Fly at `https://skdvin-api-uat.fly.dev` since 2027-01-01, allows the Cloudflare origins via its Fly secret `SKDVIN_CORS_ALLOWED_ORIGINS`, PR previews included)
  - PRs (not forks/Dependabot): preview version `pr-<n>` after `build` + `e2e`, URL as PR comment
  - push to `main`: UAT (`skdvin-webapp-uat`), Sentry project `webapp-acc`
  - prod: `deploy-production.yml` by hand (Actions tab), Environment `production` needs approval and allows only `main`; Sentry project `webapp-prod`. Rollback: `npx wrangler rollback --env production` or the dashboard
- Sentry release `skdvin-webapp@<sha>` with source maps only in deploy builds (`SENTRY_AUTH_TOKEN` set): hidden maps, uploaded and deleted (`sentryRelease()` in `vite.config.js`)
