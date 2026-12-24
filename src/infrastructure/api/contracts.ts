/**
 * Contratos de integração futuros. Não ativam uma API fictícia nem mudam
 * o comportamento local atual. Os DTOs devem ser alinhados ao OpenAPI real.
 */
export type ApiErrorCode =
  | "UNAUTHENTICATED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "VALIDATION"
  | "CONFLICT"
  | "SERVER"
  | "NETWORK";
export interface ApiErrorPayload {
  code: ApiErrorCode;
  message: string;
  fields?: Record<string, string>;
  requestId?: string;
}
export interface Page<T> {
  items: T[];
  nextCursor?: string;
}
export interface VersionedRecord {
  id: string;
  version: number;
  updatedAt: string;
}
export interface SyncPushRequest {
  operationId: string;
  entity: string;
  entityId: string;
  baseVersion: number;
  operation: "create" | "update" | "delete";
  payload: unknown;
}
export interface SyncPushResponse {
  operationId: string;
  status: "accepted" | "conflict" | "rejected";
  serverVersion?: number;
  serverRecord?: unknown;
  error?: ApiErrorPayload;
}
export interface SyncPullResponse {
  changes: unknown[];
  cursor: string;
  hasMore: boolean;
}
export interface ApiClient {
  get<T>(path: string, signal?: AbortSignal): Promise<T>;
  post<T>(path: string, body: unknown, signal?: AbortSignal): Promise<T>;
  put<T>(path: string, body: unknown, signal?: AbortSignal): Promise<T>;
  delete(path: string, signal?: AbortSignal): Promise<void>;
}
