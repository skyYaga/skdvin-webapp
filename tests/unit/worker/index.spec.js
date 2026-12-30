import worker from "../../../worker/index.js";

function assets() {
  return {
    fetch: vi.fn(
      async () => new Response('<div id="app"></div>', { status: 200 }),
    ),
  };
}

describe("worker (requests no file in dist/ matches)", () => {
  it("serves index.html for a client-side route", async () => {
    const env = { ASSETS: assets() };
    const request = new Request("https://uat.example/de/appointments?x=1", {
      headers: { Accept: "text/html" },
    });

    const response = await worker.fetch(request, env);

    expect(response.status).toBe(200);
    const forwarded = env.ASSETS.fetch.mock.calls[0][0];
    expect(forwarded.url).toBe("https://uat.example/");
    expect(forwarded.headers.get("Accept")).toBe("text/html");
  });

  it("answers a missing hashed asset with 404, not index.html", async () => {
    const env = { ASSETS: assets() };

    const response = await worker.fetch(
      new Request("https://uat.example/assets/index-old123.js"),
      env,
    );

    expect(response.status).toBe(404);
    expect(env.ASSETS.fetch).not.toHaveBeenCalled();
  });
});
