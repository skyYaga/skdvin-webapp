import { createApp } from "vue";
import "@fontsource/roboto/400.css";
import "@fontsource/roboto/500.css";
import "@fontsource/roboto/700.css";
import { createPinia } from "pinia";
import App from "./App.vue";
import router from "./router";
import * as Sentry from "@sentry/vue";

// Import plugins
import { createAuth0, setAuth0Plugin } from "./auth";
import vuetify from "./plugins/vuetify";
import i18n from "./i18n";

// Create the app instance
const app = createApp(App);

// Setup Sentry integration
if (import.meta.env.MODE === "production") {
  Sentry.init({
    app,
    dsn: import.meta.env.VITE_SENTRY_DSN,
    integrations: [
      Sentry.browserTracingIntegration({
        router,
      }),
    ],
    tracesSampleRate: 0.3,
    tracePropagationTargets: import.meta.env.VITE_API_DOMAIN
      ? [import.meta.env.VITE_API_DOMAIN]
      : [],
  });
}

// Import the Auth0 configuration
let domain = import.meta.env.VITE_AUTH0_DOMAIN;
let clientId = import.meta.env.VITE_AUTH0_CLIENT_ID;
let audience = import.meta.env.VITE_AUTH0_AUDIENCE;

// Create Auth0 instance
const auth0 = createAuth0({
  domain,
  clientId,
  authorizationParams: {
    audience,
    redirect_uri: window.location.origin,
  },
  cacheLocation: 'localstorage',
  onRedirectCallback: (appState) => {
    router.push(
      appState && appState.target
        ? appState.target
        : window.location.pathname
    );
  },
});

// Use plugins
app.use(createPinia());
app.use(router);
app.use(vuetify);
app.use(i18n);
app.use(auth0);

// The official library doesn't automatically set $auth in compat mode
// We need to manually set it as a global property
app.config.globalProperties.$auth = auth0;

// Store the instance for use in authGuard
setAuth0Plugin(auth0);

// Mount the app
app.mount("#app");
