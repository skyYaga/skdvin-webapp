/**
 * In-memory fake of the skdvin backend, installed with page.route('**\/api/**').
 * Every request is recorded in `api.requests` so tests can assert payloads.
 */
import * as data from "./data.js";

const ok = (payload, status = 200) => ({
  status,
  body: { success: true, payload },
});
const fail = (status, message = "e2e error") => ({
  status,
  body: { success: false, message },
});

export class MockApi {
  constructor() {
    this.state = {
      commonSettings: data.commonSettings(),
      settings: data.adminSettings(),
      slots: data.slots(),
      jumpdays: [data.jumpday()],
      appointments: [],
      verify: { success: true },
    };
    this.overrides = new Map(); // "METHOD /path" -> response
    this.requests = [];
  }

  // ---- test helpers -------------------------------------------------------
  setSlots(slots) {
    this.state.slots = slots;
    return this;
  }
  setJumpdays(jumpdays) {
    this.state.jumpdays = jumpdays;
    return this;
  }
  setAppointments(appointments) {
    this.state.appointments = appointments;
    return this;
  }
  setCommonSettings(overrides) {
    this.state.commonSettings = data.commonSettings(overrides);
    return this;
  }

  /** Make "METHOD /path" (path without /api, regex allowed) answer with an error. */
  fail(route, status = 500, message = "e2e error") {
    this.overrides.set(route, fail(status, message));
    return this;
  }

  /** All recorded requests matching "METHOD /path" (path without /api, may be RegExp). */
  calls(method, path) {
    return this.requests.filter(
      (r) =>
        r.method === method &&
        (path instanceof RegExp ? path.test(r.path) : r.path === path),
    );
  }

  lastBody(method, path) {
    const c = this.calls(method, path);
    return c.length ? c[c.length - 1].body : undefined;
  }

  // ---- routing ------------------------------------------------------------
  async install(page) {
    await page.route("**/api/**", async (route) => {
      const req = route.request();
      const url = new URL(req.url());
      const path = url.pathname.replace(/^\/api/, "");
      let body;
      try {
        body = req.postDataJSON();
      } catch (e) {
        body = req.postData();
      }
      const entry = {
        method: req.method(),
        path,
        query: Object.fromEntries(url.searchParams),
        body,
        headers: req.headers(),
      };
      this.requests.push(entry);

      const res = this.respond(entry);
      await route.fulfill({
        status: res.status,
        contentType: "application/json",
        body: JSON.stringify(res.body),
      });
    });
  }

  respond({ method, path, query, body }) {
    for (const [key, res] of this.overrides) {
      const [m, p] = key.split(" ");
      if (m === method && new RegExp(`^${p}$`).test(path)) return res;
    }
    const s = this.state;
    let m;

    // settings
    if (method === "GET" && path === "/settings/common")
      return ok(s.commonSettings);
    if (method === "GET" && path === "/settings") return ok(s.settings);

    // public booking
    if (method === "GET" && path === "/appointment/slots") return ok(s.slots);
    if (
      method === "POST" &&
      (path === "/appointment" || path === "/appointment/admin")
    ) {
      const created = {
        ...body,
        appointmentId: 4711,
        state: path.endsWith("admin") ? "CONFIRMED" : "UNCONFIRMED",
      };
      s.appointments.push(created);
      return ok(created, 201);
    }
    if (
      method === "GET" &&
      (m = path.match(/^\/appointment\/(\d+)\/confirm\/(.+)$/))
    ) {
      return s.verify.success ? ok(null) : fail(400, "Token invalid");
    }

    // admin appointments
    if (method === "GET" && (m = path.match(/^\/appointment\/date\/(.+)$/))) {
      return ok(s.appointments.filter((a) => a.date.startsWith(m[1])));
    }
    if (method === "GET" && (m = path.match(/^\/appointment\/(\d+)$/))) {
      const a = s.appointments.find((x) => x.appointmentId === Number(m[1]));
      return a ? ok(a) : fail(404, "not found");
    }
    if (method === "PATCH" && (m = path.match(/^\/appointment\/(\d+)$/))) {
      const a = s.appointments.find((x) => x.appointmentId === Number(m[1]));
      if (a) a.state = body.state;
      return ok(a);
    }
    if (
      method === "PUT" &&
      (path === "/appointment" || path === "/appointment/admin")
    ) {
      const i = s.appointments.findIndex(
        (x) => x.appointmentId === body.appointmentId,
      );
      if (i !== -1) s.appointments[i] = body;
      return ok(body);
    }
    if (method === "DELETE" && (m = path.match(/^\/appointment\/(\d+)$/))) {
      s.appointments = s.appointments.filter(
        (x) => x.appointmentId !== Number(m[1]),
      );
      return ok(null);
    }

    // jumpdays
    if (method === "GET" && path === "/jumpday") {
      return ok(
        s.jumpdays.filter(
          (j) => !query.month || j.date.startsWith(query.month),
        ),
      );
    }
    if (method === "POST" && path === "/jumpday") {
      s.jumpdays.push(body);
      return ok(body, 201);
    }
    if (method === "PUT" && (m = path.match(/^\/jumpday\/(.+)$/))) {
      const i = s.jumpdays.findIndex((j) => j.date === m[1]);
      if (i !== -1) s.jumpdays[i] = body;
      return ok(body);
    }
    if (method === "DELETE" && (m = path.match(/^\/jumpday\/(.+)$/))) {
      s.jumpdays = s.jumpdays.filter((j) => j.date !== m[1]);
      return ok(null);
    }

    // staff: no profile by default, empty lists otherwise
    if (method === "GET" && /^\/(tandemmaster|videoflyer)\/me$/.test(path))
      return fail(404, "not found");
    if (method === "GET") return ok([]);
    return ok(null);
  }
}
