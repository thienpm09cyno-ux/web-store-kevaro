import type { z } from "zod";

type MedusaStoreRequestOptions<Response> = {
  method?: "GET" | "POST" | "DELETE";
  query?: URLSearchParams;
  body?: unknown;
  authToken?: string;
  schema: z.ZodType<Response>;
  responseName?: string;
};

type MedusaErrorBody = {
  type?: unknown;
  message?: unknown;
};

export class MedusaStoreError extends Error {
  readonly status: number | null;
  readonly type: string | null;

  constructor(
    message: string,
    options: {
      status?: number | null;
      type?: string | null;
      cause?: unknown;
    } = {},
  ) {
    super(message, { cause: options.cause });
    this.name = "MedusaStoreError";
    this.status = options.status ?? null;
    this.type = options.type ?? null;
  }
}

function getMedusaConfig() {
  const baseUrl = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL;
  const publishableKey =
    process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY;

  if (!baseUrl) {
    throw new MedusaStoreError(
      "NEXT_PUBLIC_MEDUSA_BACKEND_URL is not configured.",
    );
  }

  if (!publishableKey) {
    throw new MedusaStoreError(
      "NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY is not configured.",
    );
  }

  return { baseUrl, publishableKey };
}

function createMedusaUrl(path: string, baseUrl: string) {
  if (typeof window === "undefined") {
    return new URL(path, baseUrl);
  }

  const storePath = path.match(/^\/store\/(.+)$/)?.[1];

  if (!storePath) {
    throw new MedusaStoreError(
      `Unsupported browser Store API path: ${path}`,
    );
  }

  return new URL(
    `/api/commerce/medusa/${storePath}`,
    window.location.origin,
  );
}

function getErrorDetails(body: unknown) {
  if (!body || typeof body !== "object") {
    return { message: null, type: null };
  }

  const errorBody = body as MedusaErrorBody;

  return {
    message:
      typeof errorBody.message === "string"
        ? errorBody.message
        : null,
    type:
      typeof errorBody.type === "string" ? errorBody.type : null,
  };
}

export async function medusaStoreRequest<Response>(
  path: string,
  options: MedusaStoreRequestOptions<Response>,
): Promise<Response> {
  const { baseUrl, publishableKey } = getMedusaConfig();
  const url = createMedusaUrl(path, baseUrl);

  if (typeof window !== "undefined" && options.authToken) {
    throw new MedusaStoreError(
      "Customer credentials cannot be sent from browser commerce code.",
    );
  }

  if (options.query) {
    url.search = options.query.toString();
  }

  let response: globalThis.Response;

  try {
    response = await fetch(url, {
      method: options.method ?? "GET",
      headers: {
        accept: "application/json",
        ...(options.body === undefined
          ? {}
          : { "content-type": "application/json" }),
        ...(typeof window === "undefined"
          ? {
              "x-publishable-api-key": publishableKey,
              ...(options.authToken
                ? { authorization: `Bearer ${options.authToken}` }
                : {}),
            }
          : {}),
      },
      body:
        options.body === undefined
          ? undefined
          : JSON.stringify(options.body),
      cache: "no-store",
    });
  } catch (error) {
    throw new MedusaStoreError(
      "Unable to reach the Medusa Store API.",
      { cause: error },
    );
  }

  let body: unknown = null;

  try {
    body = await response.json();
  } catch {
    body = null;
  }

  if (!response.ok) {
    const details = getErrorDetails(body);

    throw new MedusaStoreError(
      details.message ??
        `Medusa Store API request failed with status ${response.status}.`,
      {
        status: response.status,
        type: details.type,
      },
    );
  }

  const parsedResponse = options.schema.safeParse(body);

  if (!parsedResponse.success) {
    throw new MedusaStoreError(
      `Medusa returned an unexpected ${
        options.responseName ?? "Store API"
      } response.`,
      {
        status: response.status,
        cause: parsedResponse.error,
      },
    );
  }

  return parsedResponse.data;
}
