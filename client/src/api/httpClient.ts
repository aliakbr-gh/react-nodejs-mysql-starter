import { CONFIG } from "../config";
import {
  errorToast,
  successToast,
  type ToastMessage,
} from "../utils/Toaster";

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type APIResponse<T> = {
  success: boolean;
  message: string;
  data: T | null;
  error?: unknown;
  statusCode?: number;
};

type FetchClientOptions = {
  method?: HttpMethod;
  body?: unknown;
  headers?: HeadersInit;
  signal?: AbortSignal;
  token?: string | null;
  showSuccessToast?: boolean;
  showErrorToast?: boolean;
};

type ToastAPIResponse<T> = APIResponse<T> & {
  message?: ToastMessage;
  error?: ToastMessage;
};

const AUTH_TOKEN_STORAGE_KEY = "lab360_token";
const AUTH_EXPIRED_EVENT = "lab360:auth-expired";
const AUTH_EXEMPT_ENDPOINTS = ["/auth/login"];
let authExpiredHandled = false;

const getStoredToken = () => localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);

const isAuthExemptEndpoint = (endpoint: string) =>
  AUTH_EXEMPT_ENDPOINTS.some(
    (exemptEndpoint) =>
      endpoint === exemptEndpoint || endpoint.endsWith(exemptEndpoint)
  );

const notifyAuthExpired = () => {
  if (authExpiredHandled) {
    return;
  }

  authExpiredHandled = true;
  window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
};

export const resetAuthExpiredGuard = () => {
  authExpiredHandled = false;
};

const request = async <T>(
  endpoint: string,
  options: FetchClientOptions = {}
): Promise<APIResponse<T>> => {
  const {
    method = "GET",
    body,
    headers,
    signal,
    token = getStoredToken(),
    showSuccessToast = false,
    showErrorToast = true,
  } = options;
  const response = await fetch(`${CONFIG.API_BASE_URL}${endpoint}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
    signal,
  });

  const payload = (await response.json()) as ToastAPIResponse<T>;

  if (!response.ok) {
    if (response.status === 401 && !isAuthExemptEndpoint(endpoint)) {
      notifyAuthExpired();
    } else if (showErrorToast) {
      errorToast(payload.message);
    }
    throw payload;
  }

  if (showSuccessToast) {
    successToast(payload.message);
  }

  return payload;
};

export const httpClient = {
  get: <T>(endpoint: string, options?: Omit<FetchClientOptions, "method" | "body">) =>
    request<T>(endpoint, { ...options, method: "GET" }),
  post: <T>(
    endpoint: string,
    body?: unknown,
    options?: Omit<FetchClientOptions, "method" | "body">
  ) => request<T>(endpoint, { ...options, method: "POST", body }),
  put: <T>(
    endpoint: string,
    body?: unknown,
    options?: Omit<FetchClientOptions, "method" | "body">
  ) => request<T>(endpoint, { ...options, method: "PUT", body }),
  patch: <T>(
    endpoint: string,
    body?: unknown,
    options?: Omit<FetchClientOptions, "method" | "body">
  ) => request<T>(endpoint, { ...options, method: "PATCH", body }),
  delete: <T>(
    endpoint: string,
    options?: Omit<FetchClientOptions, "method" | "body">
  ) => request<T>(endpoint, { ...options, method: "DELETE" }),
};
