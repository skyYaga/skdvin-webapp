import { createAuth0 } from '@auth0/auth0-vue';

export { createAuth0 };

// The Auth0 plugin instance will be stored here after app.use()
// This allows access from outside component context (e.g., in authGuard)
let auth0Plugin = null;

export const setAuth0Plugin = (plugin) => {
  auth0Plugin = plugin;
};

// Get the auth0 plugin instance
// In components, use this.$auth instead
// This is only for use outside components (e.g., authGuard, services)
export const getAuth0 = () => {
  if (!auth0Plugin) {
    throw new Error('Auth0 plugin not initialized. Call setAuth0Plugin first.');
  }
  return auth0Plugin;
};

// For backwards compatibility
export const getInstance = getAuth0;
