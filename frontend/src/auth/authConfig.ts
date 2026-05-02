import type { Configuration, RedirectRequest } from '@azure/msal-browser';

const clientId = import.meta.env.VITE_AZURE_CLIENT_ID as string | undefined;
const tenantId = import.meta.env.VITE_AZURE_TENANT_ID as string | undefined;

if (!clientId || !tenantId) {
  throw new Error(
    '[AzUrlShortener] Missing required configuration.\n' +
      'Copy .env.example to .env and set VITE_AZURE_CLIENT_ID and VITE_AZURE_TENANT_ID.'
  );
}

export const msalConfig: Configuration = {
  auth: {
    clientId,
    authority: `https://login.microsoftonline.com/${tenantId}`,
    redirectUri: (import.meta.env.VITE_REDIRECT_URI as string | undefined) ?? window.location.origin,
    postLogoutRedirectUri: window.location.origin,
    navigateToLoginRequestUrl: true,
  },
  cache: {
    // sessionStorage is wiped when the browser tab closes — more secure than localStorage
    cacheLocation: 'sessionStorage',
    storeAuthStateInCookie: false,
  },
  system: {
    allowNativeBroker: false,
    loggerOptions: {
      // Verbose logging only in development builds
      logLevel: import.meta.env.DEV ? 3 : 0,
    },
  },
};

export const loginRequest: RedirectRequest = {
  scopes: ['openid', 'profile', 'email'],
};

// If you've exposed an API scope on your Azure Functions App Registration,
// add it here and uncomment the relevant section in api/client.ts.
export const apiScope: string | undefined = import.meta.env.VITE_API_SCOPE as string | undefined;
