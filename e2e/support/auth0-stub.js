/**
 * Fake @auth0/auth0-vue used only by the `e2e` build mode (see vite.config.js).
 *
 * The user (and its roles) is read from localStorage['e2e-auth'], which the
 * Playwright fixture `loginAs(role)` sets before the page loads. No key means
 * "not logged in". Calls to loginWithRedirect/logout are recorded on
 * window.__e2e so tests can assert on them.
 */
import { ref } from "vue";

const ROLES_CLAIM = "https://skdv.in/roles";

let instance = null;

function readStoredUser() {
  try {
    const raw = window.localStorage.getItem("e2e-auth");
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

function createInstance() {
  window.__e2e = window.__e2e || { loginCalls: [], logoutCalls: [] };

  const stored = readStoredUser();
  const isLoading = ref(true);
  const isAuthenticated = ref(false);
  const user = ref(null);

  // Like the real SDK, finish "loading" asynchronously after app start.
  setTimeout(() => {
    if (stored) {
      user.value = {
        name: stored.name || stored.email,
        email: stored.email,
        [ROLES_CLAIM]: stored.roles || [],
      };
      isAuthenticated.value = true;
    }
    isLoading.value = false;
  }, 50);

  return {
    isLoading,
    isAuthenticated,
    user,
    error: ref(null),
    getAccessTokenSilently: async () => "e2e-token",
    loginWithRedirect: async (options) => {
      window.__e2e.loginCalls.push(options || {});
    },
    logout: async (options) => {
      window.__e2e.logoutCalls.push(options || {});
      window.localStorage.removeItem("e2e-auth");
      isAuthenticated.value = false;
      user.value = null;
    },
    install(app) {
      app.config.globalProperties.$auth0 = this;
    },
  };
}

export function createAuth0() {
  instance = instance || createInstance();
  return instance;
}

export function useAuth0() {
  return createAuth0();
}
