export class HttpError extends Error {
  public readonly status: number;
  public readonly statusText: string;
  public readonly url: string;

  constructor(status: number, statusText: string, url: string, message?: string) {
    super(message ?? `HTTP ${status} (${statusText}) while requesting ${url}`);
    this.name = 'HttpError';
    this.status = status;
    this.statusText = statusText;
    this.url = url;
  }
}

export interface HttpRequestOptions {
  signal?: AbortSignal;
  params?: Record<string, string | number | boolean | undefined>;
  headers?: Record<string, string>;
}

const DEFAULT_BASE_URL = 'https://openlibrary.org';

function buildUrl(
  baseUrl: string,
  path: string,
  params?: Record<string, string | number | boolean | undefined>
): string {
  const fullPath = path.startsWith('http://') || path.startsWith('https://')
    ? path
    : `${baseUrl.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`;

  const url = new URL(fullPath);

  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== '') {
        url.searchParams.set(key, String(value));
      }
    }
  }

  return url.toString();
}

export function createHttpClient(baseUrl: string = DEFAULT_BASE_URL) {
  async function get<T>(path: string, options: HttpRequestOptions = {}): Promise<T> {
    const requestUrl = buildUrl(baseUrl, path, options.params);

    const response = await fetch(requestUrl, {
      method: 'GET',
      signal: options.signal,
      headers: {
        Accept: 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      throw new HttpError(
        response.status,
        response.statusText,
        requestUrl,
        `Request failed with status ${response.status}`
      );
    }

    const data: unknown = await response.json();
    return data as T;
  }

  return {
    get,
  };
}

export const httpClient = createHttpClient(DEFAULT_BASE_URL);
