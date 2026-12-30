// Runs only when no file in dist/ matches the request (Cloudflare serves
// files without invoking it), i.e. for client-side routes and missing files.
//
// - Missing hashed assets stay a 404. Answering them with index.html would
//   let a browser on an old version cache HTML for a year under a script's
//   name (/assets/* is "immutable", see config/security-headers.js).
// - Every other path is a client-side route (/:lang/...): serve index.html.
//   Done here rather than with not_found_handling "single-page-application",
//   which skips the Worker for every navigation request, missing assets too.
//
// Responses from env.ASSETS still get the dist/_headers rules.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/assets/")) {
      return new Response("Not Found", {
        status: 404,
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      });
    }
    return env.ASSETS.fetch(new Request(new URL("/", url), request));
  },
};
