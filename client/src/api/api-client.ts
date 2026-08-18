export interface ApiErrorBody {
  statusCode?: number;
  message?: string | string[];
}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly body?: ApiErrorBody,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

type GetToken = (forceRefresh?: boolean) => Promise<string>;

export class ApiClient {
  private readonly baseUrl: string;

  constructor(private readonly getToken: GetToken) {
    this.baseUrl = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '');
  }

  async request<T>(path: string, init: RequestInit = {}, retried = false): Promise<T> {
    const token = await this.getToken(retried);
    const response = await fetch(`${this.baseUrl}/api${path}`, {
      ...init,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...init.headers,
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.status === 401 && !retried) {
      return this.request<T>(path, init, true);
    }

    if (!response.ok) {
      let body: ApiErrorBody | undefined;
      try {
        body = (await response.json()) as ApiErrorBody;
      } catch {
        body = undefined;
      }
      const rawMessage = body?.message;
      const message = Array.isArray(rawMessage)
        ? rawMessage.join(' ')
        : (rawMessage ?? this.defaultMessage(response.status));
      throw new ApiError(message, response.status, body);
    }

    return (await response.json()) as T;
  }

  private defaultMessage(status: number): string {
    if (status === 404) return 'This chat room does not exist.';
    if (status === 429) return 'Too many requests. Please wait a moment.';
    if (status >= 500) return 'The chat service is unavailable right now.';
    return 'The request could not be completed.';
  }
}
