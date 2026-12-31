# End-to-end tests (Playwright)

| Suite | Folder | Runs against | Command |
|-------|--------|--------------|---------|
| mocked | `e2e/mocked/` | `vite build --mode e2e` served on :4173, `/api` mocked in the browser | `npm run test:e2e` (CI) |
| smoke | `e2e/smoke/` | a real deployment, read-only (`E2E_BASE_URL`, default UAT `https://uat.hassfurt.mydropz.one`) | `npm run test:e2e:smoke`; also after every Cloudflare deploy whose GitHub Environment has `SMOKE_TESTS=true` |

First time: `npm run playwright:install`. Debug with `npm run test:e2e:ui` or
`npx playwright show-trace test-results/<test>/trace.zip`.

## How the mocked suite works

- **Fake Auth0**: in `--mode e2e`, `vite.config.js` aliases `@auth0/auth0-vue` to
  `support/auth0-stub.js`. Tests log in with the `loginAs('admin' | 'moderator' |
  'tandemmaster' | 'videoflyer')` fixture (it writes `localStorage['e2e-auth']`).
  `loginWithRedirect` / `logout` calls are recorded in `window.__e2e`.
- **Mock backend**: the `api` fixture (`support/mock-api.js`) answers every `/api/**`
  request from in-memory state and records requests. Use `api.setSlots()`,
  `api.setJumpdays()`, `api.setAppointments()`, `api.fail("POST /appointment", 400)`,
  and assert with `api.calls(method, path)` / `api.lastBody(method, path)`.
- **Data** (`support/data.js`) is relative to today, in `Europe/Berlin`.
- **Selectors** use the i18n texts via `t("key")` from `support/ui.js`, so copy
  changes in `src/locales/*.json` don't break tests. Vuetify helpers: `selectOption`,
  `vSelect`, `pickBirthDate`, `calendarDay`. The booking flow has a page object in
  `support/booking.js`.

**Accessibility**: `mocked/a11y.spec.js` runs axe-core (WCAG 2.2 A/AA) on the main
customer and staff screens at desktop and phone width and fails on serious or critical
violations. Violations already scheduled for a later fix are listed in its `KNOWN` map
(per screen, optionally `screen@mobile`). Remove an entry once it's fixed: the test
also fails when a listed violation no longer occurs.

Mock payloads follow the API's OpenAPI schemas
(https://skdvin-api-acc.herokuapp.com/docs/api-docs). The smoke suite's
"mock data matches the real API" tests compare field names of live public responses
with `support/data.js`, so drift shows up when the smoke suite runs. Set `E2E_API_URL`
if the API can't be found from the app's own requests.

The smoke suite never books or logs in. Authenticated flows against a real backend
would need Auth0 test users per role.
