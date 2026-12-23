import { assertServerRuntime } from "../runtime";

assertServerRuntime();

export const API_ERROR_STATUS = {
  INVALID_REQUEST: 400,
  INVALID_JSON: 400,
  UNSUPPORTED_MEDIA_TYPE: 415,
  PAYLOAD_TOO_LARGE: 413,
  VALIDATION_FAILED: 422,
  UNAUTHENTICATED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  RATE_LIMITED: 429,
  SERVICE_UNAVAILABLE: 503,
  INTERNAL_ERROR: 500,
} as const;

export type ApiErrorCode = keyof typeof API_ERROR_STATUS;

const DEFAULT_MESSAGES: Record<ApiErrorCode, string> = {
  INVALID_REQUEST: "The request is invalid.",
  INVALID_JSON: "The request body must contain valid JSON.",
  UNSUPPORTED_MEDIA_TYPE: "The request must use application/json.",
  PAYLOAD_TOO_LARGE: "The request body is too large.",
  VALIDATION_FAILED: "One or more request fields are invalid.",
  UNAUTHENTICATED: "Authentication is required.",
  FORBIDDEN: "You are not allowed to perform this action.",
  NOT_FOUND: "The requested resource was not found.",
  CONFLICT: "The request conflicts with the current resource state.",
  RATE_LIMITED: "Too many requests. Please try again later.",
  SERVICE_UNAVAILABLE: "Enquiry submission is temporarily unavailable. Please try again later.",
  INTERNAL_ERROR: "An unexpected error occurred.",
};

export class ApiError extends Error {
  readonly code: ApiErrorCode;
  readonly status: number;
  readonly publicMessage: string;

  constructor(code: ApiErrorCode) {
    const safeMessage = DEFAULT_MESSAGES[code];

    super(safeMessage);
    this.name = "ApiError";
    this.code = code;
    this.status = API_ERROR_STATUS[code];
    this.publicMessage = safeMessage;
  }
}

export function toApiErrorResponse(error: unknown, requestId: string): Response {
  const knownError = error instanceof ApiError;
  const code: ApiErrorCode = knownError ? error.code : "INTERNAL_ERROR";
  const message = knownError ? error.publicMessage : DEFAULT_MESSAGES.INTERNAL_ERROR;

  return Response.json(
    { error: { code, message, requestId } },
    {
      status: API_ERROR_STATUS[code],
      headers: {
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
        "X-Request-ID": requestId,
      },
    },
  );
}
