export interface ApiMeta {
  timestamp: string;
  traceId: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T | null;
  errors: string[];
  meta: ApiMeta;
}

export function getErrorMessage(err: { error?: { message?: string; errors?: string[] } }, fallback: string): string {
  const body = err?.error;
  if (!body) return fallback;
  if (body.message) return body.message;
  if (body.errors?.length) return body.errors.join('. ');
  return fallback;
}
