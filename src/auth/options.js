// Options for createAuth0 (@auth0/auth0-vue).
//
// Refresh tokens with rotation: the SDK renews access tokens with a request to
// /oauth/token instead of a hidden iframe, which needs the Auth0 session cookie
// and breaks where third-party cookies are blocked (Safari, Brave). The tokens
// stay in localStorage so a login survives a reload; rotation makes Auth0
// revoke the token family when a stolen refresh token is reused.
// Needs, per tenant: "Allow Refresh Token Rotation" on the SPA application and
// "Allow Offline Access" on the API. Without them Auth0 returns no refresh
// token and the fallback keeps using the iframe, as before.
export function auth0Options({ domain, clientId, audience, origin, router }) {
  return {
    domain,
    clientId,
    authorizationParams: {
      audience,
      redirect_uri: origin,
    },
    cacheLocation: "localstorage",
    useRefreshTokens: true,
    useRefreshTokensFallback: true,
    onRedirectCallback: (appState) => {
      router.push(appState?.target || window.location.pathname);
    },
  };
}
