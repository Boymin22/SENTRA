const JSON_HEADERS = { "Content-Type": "application/json" };

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

type ApiFetchOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
};

/**
 * Wrapper fetch SENTRA.
 *
 * - Selalu mengirim cookie sesi.
 * - Mengubah body object menjadi JSON.
 * - Melempar ApiError jika response tidak ok.
 */
export async function apiFetch<T>(
  path: string,
  options: ApiFetchOptions = {},
): Promise<T> {
  const { body, headers, ...rest } = options;

  const response = await fetch(path, {
    credentials: "include",
    ...rest,
    headers: {
      ...JSON_HEADERS,
      ...(headers ?? {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const payload = (await response.json().catch(() => null)) as
    | (T & { ok?: boolean; message?: string })
    | null;

  if (!response.ok || payload?.ok === false) {
    throw new ApiError(
      payload?.message || `Permintaan gagal (${response.status}).`,
      response.status,
    );
  }

  if (!payload) {
    throw new ApiError("Respons server kosong.", response.status);
  }

  return payload;
}
