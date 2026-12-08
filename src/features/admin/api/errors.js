export class ApiError extends Error {
  constructor(message, status = 0, errors = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

export function toApiError(error) {
  if (error instanceof ApiError) return error;

  const response = error?.response;
  const payload = response?.data;
  const message =
    payload?.message ||
    payload?.error ||
    error?.message ||
    "Something went wrong. Please try again.";

  return new ApiError(message, response?.status || 0, payload?.errors || null);
}
