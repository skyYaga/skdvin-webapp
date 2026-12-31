import { createRouter, createWebHistory } from "vue-router";
import HomeView from "./views/HomeView.vue";
import { authGuard } from "./auth/authGuard";
import i18n from "./i18n.js";
import RouterView from "./components/RouterView";
import {
  isStaleChunkError,
  reloadForStaleChunk,
} from "./shared/stale-chunk.js";

const parseProps = (r) => ({ id: parseInt(r.params.id) });

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/:lang",
      component: RouterView,
      // return values instead of next(): next is deprecated in vue-router 5
      beforeEnter(to) {
        const lang = to.params.lang;
        if (!i18n.global.availableLocales.includes(lang)) return "/de";
        if (i18n.global.locale.value !== lang) {
          i18n.global.locale.value = lang;
        }
      },
      children: [
        {
          path: "",
          // from the path: redirects resolve before the guard above sets the locale
          redirect: (to) => `/${to.params.lang}/home`,
        },
        {
          path: "home",
          name: "home",
          component: HomeView,
        },
        {
          path: "faq",
          name: "faq",
          component: () => import("./views/FaqView.vue"),
        },
        {
          path: "profile",
          name: "profile",
          component: () => import("./views/ProfileView.vue"),
          beforeEnter: authGuard,
        },
        {
          path: "jumpdays",
          name: "jumpdays",
          component: () => import("./views/JumpdaysView.vue"),
          beforeEnter: authGuard,
        },
        {
          path: "appointments",
          name: "appointments",
          component: () => import("./views/AppointmentsView.vue"),
          beforeEnter: authGuard,
        },
        {
          path: "appointments/:id",
          props: parseProps,
          name: "appointment-details",
          component: () => import("./views/AppointmentDetails.vue"),
          beforeEnter: authGuard,
        },
        {
          path: "appointment/confirm",
          name: "appointment-confirm",
          component: () => import("./views/AppointmentConfirm.vue"),
        },
        {
          path: "appointment/verify",
          name: "appointment-verify",
          component: () => import("./views/AppointmentVerify.vue"),
        },
        {
          path: "tandemmaster",
          name: "tandemmaster",
          component: () => import("./views/TandemmasterView.vue"),
          beforeEnter: authGuard,
        },
        {
          path: "videoflyer",
          name: "videoflyer",
          component: () => import("./views/VideoflyerView.vue"),
          beforeEnter: authGuard,
        },
        {
          path: "research",
          name: "research",
          component: () => import("./views/ResearchView.vue"),
          beforeEnter: authGuard,
        },
        {
          path: "settings/general",
          name: "general-settings",
          component: () => import("./views/GeneralSettings.vue"),
          beforeEnter: authGuard,
        },
        {
          path: "settings/users",
          name: "user-settings",
          component: () => import("./views/UserSettings.vue"),
          beforeEnter: authGuard,
        },
        {
          path: "legacy-vouchers",
          name: "legacy-vouchers",
          component: () => import("./views/LegacyVouchers.vue"),
          beforeEnter: authGuard,
        },
      ],
    },
    {
      path: "/:pathMatch(.*)*",
      redirect: "/de",
    },
  ],
  scrollBehavior() {
    return { left: 0, top: 0, behavior: "smooth" };
  },
});

// A lazy route of an older deploy is gone: load the target page anew
router.onError((error, to) => {
  console.error(error);
  if (isStaleChunkError(error)) {
    console.error("Reloading Window...");
    reloadForStaleChunk(to?.fullPath);
  }
});

export default router;
