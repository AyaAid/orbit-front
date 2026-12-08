export class ApiError extends Error {
  /** Builds an API error carrying the HTTP status and message. */
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}
