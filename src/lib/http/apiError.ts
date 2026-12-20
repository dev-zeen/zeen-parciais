import { isAxiosError } from 'axios';

export function apiErrorCode(error: unknown): string | undefined {
  if (!isAxiosError(error)) return undefined;
  const data = error.response?.data as { code?: unknown } | undefined;
  return typeof data?.code === 'string' ? data.code : undefined;
}

export function isNetworkError(error: unknown): boolean {
  return isAxiosError(error) && !error.response;
}
