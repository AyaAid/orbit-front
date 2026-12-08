import type { FieldErrors, ProjectField } from '../types/project';

interface ValidationDetail {
  loc: (string | number)[];
  msg: string;
}

const FIELD_KEYWORDS: [ProjectField, RegExp][] = [
  ['repository_url', /repository|url|dépôt/i],
  ['name', /\bname\b|\bnom\b/i],
  ['port', /\bport\b/i],
];

export class ApiError extends Error {
  /** Builds an API error carrying the HTTP status, message and per-field messages. */
  constructor(
    public status: number,
    message: string,
    public fieldErrors: FieldErrors = {},
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/** Reads the `detail` property of an API error body, if there is one. */
function readDetail(body: string): unknown {
  try {
    return (JSON.parse(body) as { detail?: unknown } | null)?.detail;
  } catch {
    return undefined;
  }
}

/** Maps a 422 validation list to one message per form field. */
function fieldErrorsFromList(details: ValidationDetail[]): FieldErrors {
  const errors: FieldErrors = {};
  for (const { loc, msg } of details) {
    const match = FIELD_KEYWORDS.find(([field]) => field === loc.at(-1));
    if (match) errors[match[0]] = msg;
  }
  return errors;
}

/** Attaches a 400 text message to the form field it mentions. */
function fieldErrorsFromText(message: string): FieldErrors {
  const match = FIELD_KEYWORDS.find(([, keyword]) => keyword.test(message));
  return match ? { [match[0]]: message } : {};
}

/** Turns a failed API response into an ApiError. */
export function toApiError(status: number, body: string, fallbackMessage: string): ApiError {
  const detail = readDetail(body);
  if (Array.isArray(detail)) {
    const details = detail as ValidationDetail[];
    const message = details.map(({ msg }) => msg).join(', ');
    return new ApiError(status, message, fieldErrorsFromList(details));
  }
  if (typeof detail === 'string') {
    return new ApiError(status, detail, status === 400 ? fieldErrorsFromText(detail) : {});
  }
  return new ApiError(status, fallbackMessage);
}
