import { watch } from "vue";
import { getInstance } from "./index";

export const authGuard = (to) => {
  const auth = getInstance();

  // The official @auth0/auth0-vue library provides reactive properties
  // that work correctly with Vue 3

  // Check if auth is still loading
  if (auth.isLoading.value) {
    // Return false to wait for auth to finish loading
    // The router will wait for this to resolve
    return new Promise((resolve) => {
      // Watch for loading to finish
      const unwatch = watch(auth.isLoading, (loading) => {
        if (!loading) {
          unwatch();
          // Once loaded, check authentication
          if (auth.isAuthenticated.value) {
            resolve(true);
          } else {
            auth.loginWithRedirect({
              appState: { target: to.fullPath },
            });
            resolve(false);
          }
        }
      });
    });
  }

  // If already loaded, check authentication immediately
  if (auth.isAuthenticated.value) {
    return true;
  }

  // Not authenticated, redirect to login
  auth.loginWithRedirect({
    appState: { target: to.fullPath },
  });

  return false;
};
