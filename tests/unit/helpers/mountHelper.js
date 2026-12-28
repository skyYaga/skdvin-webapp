import { mount, shallowMount } from "@vue/test-utils";
import { createTestingPinia } from "@pinia/testing";
import { vi } from "vitest";
import { createVuetify } from "vuetify";
import * as components from "vuetify/components";
import * as directives from "vuetify/directives";
import { createI18n } from "vue-i18n";
import { createRouter, createMemoryHistory } from "vue-router";
import { __setMockAuth } from "../__mocks__/auth0-vue.js";

/**
 * Simplified wrapper for mounting Vue components in tests
 *
 * @param {Component} component - The Vue component to mount
 * @param {Object} options - Mount options
 * @param {boolean} options.shallow - Use shallowMount (default: true)
 * @param {Object} options.props - Component props
 * @param {Object} options.stores - Initial Pinia store state
 * @param {Object} options.auth - Auth0 mock configuration
 * @param {Object} options.route - Vue Router route mock
 * @param {Object} options.router - Vue Router instance configuration
 * @returns {VueWrapper} Mounted component wrapper
 *
 * @example
 * const wrapper = mountComponent(MyComponent, {
 *   shallow: true,
 *   props: { title: 'Test' },
 *   auth: { isAuthenticated: true },
 *   stores: { appointments: { appointments: [] } }
 * })
 */
export async function mountComponent(component, options = {}) {
  const {
    shallow = true,
    props = {},
    stores = {},
    auth = { isAuthenticated: false },
    route = {},
    router: routerConfig = null,
    ...rest
  } = options;

  // Configure @auth0/auth0-vue mock with auth options so that useAuth0()
  // composable returns the correct state when the component's setup() runs.
  __setMockAuth({
    isAuthenticated: auth.isAuthenticated ?? false,
    isLoading: auth.isLoading ?? false,
    user: auth.user ?? {
      name: "Test User",
      email: "test@example.com",
      "https://skdv.in/roles": auth.roles ?? [],
    },
  });

  // Choose mount function based on shallow option
  const mountFn = shallow ? shallowMount : mount;

  // Register all Vuetify components and directives so they resolve. With
  // shallow mounting they render as stubs (e.g. <v-text-field-stub>), and
  // findComponent({ name: 'VTextField' }).props() gives their real props.
  const vuetify = createVuetify({ components, directives });

  // Create i18n instance with identity function for translations
  const i18n = createI18n({
    legacy: false,
    locale: "de",
    fallbackLocale: "en",
    messages: {
      de: {},
      en: {},
    },
    // messages are empty on purpose (keys are asserted), so don't warn
    missingWarn: false,
    fallbackWarn: false,
  });

  // Create testing Pinia instance
  const pinia = createTestingPinia({
    initialState: stores,
    stubActions: false,
    createSpy: vi.fn,
  });

  // Always create a router so that useRoute() / useRouter() composables work.
  // routerConfig can provide custom routes; the route option sets the initial path.
  const routes = routerConfig?.routes ?? [
    {
      path: "/:pathMatch(.*)*",
      name: "any",
      component: { template: "<div/>" },
    },
  ];
  const router = createRouter({
    history: createMemoryHistory(),
    routes,
  });
  // Push the initial route synchronously (memory history updates currentRoute
  // synchronously in Vue Router 4, no guards involved, so this is safe).
  const initialPath = route.path ?? "/";
  const initialQuery = route.query ?? {};
  await router.push({
    path: initialPath,
    query: initialQuery,
    params: route.params ?? {},
  });

  return mountFn(component, {
    global: {
      plugins: [vuetify, i18n, pinia, router],
      mocks: {
        $auth: {
          isAuthenticated: auth.isAuthenticated,
          isLoading: {
            value: auth.isLoading !== undefined ? auth.isLoading : false,
          },
          getAccessTokenSilently: vi
            .fn()
            .mockResolvedValue(auth.token || "test-token"),
          user: auth.user || {
            name: "Test User",
            email: "test@example.com",
            "https://skdv.in/roles": auth.roles || [],
          },
          loginWithRedirect: vi.fn(),
          logout: vi.fn(),
          ...auth.overrides,
        },
        $t: (key, params) => {
          // Identity function for translations - returns key with params interpolated
          if (!params) return key;
          let result = key;
          Object.keys(params).forEach((param) => {
            result = result.replace(`{${param}}`, params[param]);
          });
          return result;
        },
        // Return a safe string for any date formatting call
        $d: (date) => {
          if (!date || !(date instanceof Date) || isNaN(date.getTime()))
            return "";
          return date.toISOString().substr(0, 10);
        },
      },
      stubs: {
        // Pass navigate as a no-op slot prop so components using
        // `<router-link v-slot="{ navigate }" custom>` render without errors.
        "router-link": {
          template:
            '<a href="#"><slot :navigate="() => {}" :href="to" :isActive="false" /></a>',
          props: ["to", "custom", "replace", "exactActiveClass", "activeClass"],
        },
        // Stub v-form with a validate() method so components that call
        // form.value?.validate() in watch callbacks don't throw.
        "v-form": {
          template: "<form><slot /></form>",
          methods: {
            validate: vi.fn().mockResolvedValue({ valid: true }),
            reset: vi.fn(),
            resetValidation: vi.fn(),
          },
        },
        ...rest.stubs,
      },
    },
    props,
    ...rest,
  });
}

/**
 * Quick helper for mounting with real child components (not shallow)
 * @param {Component} component
 * @param {Object} options
 * @returns {VueWrapper}
 */
export async function mountDeep(component, options = {}) {
  return mountComponent(component, { ...options, shallow: false });
}

/**
 * Wait for the next Vue tick
 * @param {VueWrapper} wrapper
 * @returns {Promise<void>}
 */
export async function nextTick(wrapper) {
  await wrapper.vm.$nextTick();
}

/**
 * Trigger an event and wait for updates
 * @param {DOMWrapper} element
 * @param {string} event
 * @param {any} value
 * @returns {Promise<void>}
 */
export async function triggerAndWait(element, event, value) {
  await element.trigger(event, value);
  await element.vm?.$nextTick?.();
}
