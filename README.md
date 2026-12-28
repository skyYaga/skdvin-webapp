# skdvin-webapp

![Node.js CI](https://github.com/skyYaga/skdvin-webapp/workflows/Node.js%20CI/badge.svg)

Booking app for tandem skydiving appointments: Vue 3, Vuetify 3, Pinia, Auth0, built with Vite and served by nginx on Heroku.

## Setup

```
nvm use      # Node 24, see .nvmrc
npm ci
```

## Commands

```
npm run dev            # dev server with hot reload, proxies /api to localhost:8081
npm run build          # production build into dist/
npm run lint           # ESLint
npm run format         # Prettier (CI runs format:check)
npm test               # unit tests (Vitest), once
npm run test:unit      # unit tests in watch mode
npm run test:e2e       # Playwright e2e against a mocked API, see e2e/README.md
config/check-nginx.sh  # nginx headers check in Docker, needs a build
```

Configuration (`VITE_*` variables, set at build time) and architecture notes are in [CLAUDE.md](CLAUDE.md).
