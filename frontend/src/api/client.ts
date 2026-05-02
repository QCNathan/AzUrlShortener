import {
  type IPublicClientApplication,
  type AccountInfo,
  InteractionRequiredAuthError,
} from '@azure/msal-browser';
import { loginRequest, apiScope } from '../auth/authConfig';
import type {
  ShortUrlEntity,
  ShortRequest,
  ShortResponse,
  ListResponse,
  ClickDateList,
} from '../types';

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '';

async function acquireToken(
  instance: IPublicClientApplication,
  account: AccountInfo
): Promise<string> {
  const scopes = apiScope ? [apiScope] : loginRequest.scopes;
  try {
    const result = await instance.acquireTokenSilent({ scopes, account });
    return result.accessToken;
  } catch (err) {
    if (err instanceof InteractionRequiredAuthError) {
      // Silent acquisition failed (consent/MFA required) — fall back to redirect
      await instance.acquireTokenRedirect({ scopes, account });
    }
    throw err;
  }
}

async function apiFetch<T>(
  instance: IPublicClientApplication,
  account: AccountInfo,
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const token = await acquireToken(instance, account);

  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(init.headers ?? {}),
    },
  });

  if (!res.ok) {
    const body = await res.text();
    let message = `Request failed (${res.status} ${res.statusText})`;
    try {
      const json = JSON.parse(body) as { Message?: string; message?: string };
      message = json.Message ?? json.message ?? message;
    } catch {
      // use the default message
    }
    throw new Error(message);
  }

  return res.json() as Promise<T>;
}

export function createApiClient(
  instance: IPublicClientApplication,
  account: AccountInfo
) {
  const call = <T>(path: string, init?: RequestInit) =>
    apiFetch<T>(instance, account, path, init);

  return {
    listUrls: () =>
      call<ListResponse>('/api/UrlList'),

    createUrl: (data: ShortRequest) =>
      call<ShortResponse>('/api/UrlCreate', {
        method: 'POST',
        body: JSON.stringify(data),
      }),

    updateUrl: (data: Pick<ShortUrlEntity, 'PartitionKey' | 'RowKey' | 'Url' | 'Title'>) =>
      call<ShortUrlEntity>('/api/UrlUpdate', {
        method: 'POST',
        body: JSON.stringify(data),
      }),

    archiveUrl: (data: Pick<ShortUrlEntity, 'PartitionKey' | 'RowKey'>) =>
      call<ShortUrlEntity>('/api/UrlArchive', {
        method: 'POST',
        body: JSON.stringify(data),
      }),

    getClickStats: (vanity: string) =>
      call<ClickDateList>('/api/UrlClickStatsByDay', {
        method: 'POST',
        body: JSON.stringify({ Vanity: vanity }),
      }),
  };
}

export type ApiClient = ReturnType<typeof createApiClient>;
