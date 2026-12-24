import type { ApiClient, ApiErrorPayload } from "./contracts";

/**
 * Cliente HTTP sem dependência de framework. Instanciar apenas quando existir
 * backend real; não colocar segredo de API no código executado pelo browser.
 */
export class HttpApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly payload: ApiErrorPayload,
  ) {
    super(payload.message);
    this.name = "HttpApiError";
  }
}
export class HttpClient implements ApiClient {
  constructor(
    private readonly baseUrl: string,
    private readonly getToken?: () => Promise<string | null>,
  ) {}
  private async request<T>(
    method: string,
    path: string,
    body?: unknown,
    signal?: AbortSignal,
  ): Promise<T> {
    const token = await this.getToken?.();
    const headers = new Headers({ Accept: "application/json" });
    if (body !== undefined) {
      headers.set("Content-Type", "application/json");
    }
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
    let response: Response;
    try {
      response = await fetch(
        new URL(
          path.replace(/^\//, ""),
          this.baseUrl.endsWith("/") ? this.baseUrl : `${this.baseUrl}/`,
        ),
        {
          method,
          headers,
          body: body === undefined ? undefined : JSON.stringify(body),
          signal,
        },
      );
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        throw error;
      }
      throw new Error(
        "Não foi possível conectar à API. Verifique sua conexão e tente novamente.",
        { cause: error },
      );
    }
    if (!response.ok) {
      const fallback: ApiErrorPayload = {
        code:
          response.status === 401
            ? "UNAUTHENTICATED"
            : response.status === 403
              ? "FORBIDDEN"
              : response.status === 404
                ? "NOT_FOUND"
                : response.status === 409
                  ? "CONFLICT"
                  : "SERVER",
        message: `A API respondeu com HTTP ${response.status}.`,
      };
      const payload = (await response
        .json()
        .catch(() => fallback)) as ApiErrorPayload;
      throw new HttpApiError(response.status, payload);
    }
    if (response.status === 204) {
      return undefined as T;
    }
    return response.json() as Promise<T>;
  }
  get<T>(path: string, signal?: AbortSignal) {
    return this.request<T>("GET", path, undefined, signal);
  }
  post<T>(path: string, body: unknown, signal?: AbortSignal) {
    return this.request<T>("POST", path, body, signal);
  }
  put<T>(path: string, body: unknown, signal?: AbortSignal) {
    return this.request<T>("PUT", path, body, signal);
  }
  delete(path: string, _signal?: AbortSignal) {
    return this.request<void>("DELETE", path);
  }
}
