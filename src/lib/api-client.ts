export type ApiResponse<T = unknown> = {
  success?: boolean;
  message?: string;
  data?: T;
  [key: string]: unknown;
};

export async function parseApiResponse<TResponse extends { success?: boolean; message?: string } = ApiResponse>(response: Response): Promise<TResponse> {
  const text = await response.text();
  let result: TResponse;

  try {
    result = JSON.parse(text) as TResponse;
  } catch {
    const preview = text.replace(/\s+/g, " ").slice(0, 200);
    throw new Error(preview || "The server returned an invalid response.");
  }

  if (!response.ok || result.success === false) {
    throw new Error(result.message || `Request failed with status ${response.status}.`);
  }
  return result;
}

export async function apiRequest<T = unknown>(url: string, init?: RequestInit) {
  return parseApiResponse<ApiResponse<T>>(await fetch(url, init));
}
