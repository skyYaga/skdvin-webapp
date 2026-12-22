# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Vue 3 web application for managing skydiving tandem jump appointments. It's built with Vite and uses Vuetify 3 for UI components, Auth0 for authentication, and communicates with a backend API. The application is designed to be deployed on Heroku with nginx.

## Common Commands

### Development
```bash
npm install          # Install dependencies
npm run dev          # Start dev server with hot-reload (proxies /api to localhost:8081)
npm run build        # Build for production
npm run lint         # Lint and fix files
npm test             # Run unit tests (alias for test:unit)
npm run test:unit    # Run unit tests with Vitest
```

### Single Test Execution
```bash
npx vitest run path/to/test.spec.js
```

## Architecture

### Tech Stack
- **Framework**: Vue 3 with Vue Router 4 and Pinia
- **UI**: Vuetify 3 (Material Design components)
- **Auth**: Auth0 Vue SDK (@auth0/auth0-vue)
- **HTTP**: Axios for API communication
- **i18n**: vue-i18n with locales in `src/locales/` (default: German, fallback: English)
- **Rich Text**: Tiptap editor (aliased to mock in tests)
- **Dates**: Luxon for date/time handling
- **Monitoring**: Sentry for error tracking (production only)
- **Testing**: Vitest with Vue Test Utils (threads: false to avoid V8 crash on Node 16)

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
All routes are prefixed with `/:lang` (e.g., `/de/home`, `/en/appointments`). The router enforces available locales and redirects invalid locales to German. Routes use lazy loading for code splitting.

#### Authentication Flow
- Auth0 handles authentication via redirect
- `authGuard` protects routes requiring authentication
- Access token retrieved via `auth.getAccessTokenSilently()`
- User roles stored in custom claim: `user['https://skdv.in/roles']`
- Role utilities in `src/shared/roles.js` for permission checks

#### State Management Pattern
Pinia stores follow a consistent pattern:
1. **Store actions** call service methods (in `src/shared/`) with token from auth
2. **Services** make axios calls to backend API (via `import.meta.env.VITE_APP_API`)
3. **Response handler** standardizes success/error responses
4. **State** updated directly within store actions

Example flow:
```
Component → jumpdayStore.getJumpdays() → jumpdayService.getJumpdays() → axios → store state
```

#### API Communication
- Base path: `import.meta.env.VITE_APP_API` (defaults to `/api`)
- Dev proxy: `/api` → `http://localhost:8081` (configured in vite.config.js)
- Services use axios with authorization headers and locale headers where needed
- Standardized response format handled by `response-handler.js`

#### Locale Handling
- i18n messages loaded from `src/locales/*.json`
- Locale stored in router and synced with vue-i18n
- Locale passed to backend via `Accept-Language` header for localized responses
- Default locale: German (`de`), Fallback: English (`en`)

## Environment Variables

Required environment variables (see `.env` and `.env.development` for examples):
- `VITE_APP_API` - Backend API base path
- `VITE_APP_AUTH0_DOMAIN` - Auth0 domain
- `VITE_APP_AUTH0_CLIENT_ID` - Auth0 client ID
- `VITE_APP_AUTH0_AUDIENCE` - Auth0 API audience
- `VITE_APP_SENTRY_DSN` - Sentry DSN (production only)
- `VITE_APP_I18N_LOCALE` - Default locale
- `VITE_APP_I18N_FALLBACK_LOCALE` - Fallback locale
- `VITE_APP_API_DOMAIN` - API domain for Sentry tracing

## Testing

Tests are located in `tests/unit/` and mirror the `src/` structure. Vitest configuration in `vite.config.js` includes:
- `threads: false` — required to avoid V8 ArrayBuffer crash on Node 16
- Path alias: `@/` → `src/`
- Test environment: jsdom
- Tiptap aliased to mock (tiptap v1 not installed)
- Test helpers in `tests/unit/helpers/` (mountComponent, mockAuth, mockStores, etc.)
- Test fixtures in `tests/unit/fixtures/`
- Auth0 mock at `tests/unit/__mocks__/auth0-vue.js`

## Deployment

The app is configured for Heroku deployment:
- `Procfile` specifies nginx static server
- `config/nginx.conf.erb` contains nginx configuration
- Production build outputs to `dist/`
