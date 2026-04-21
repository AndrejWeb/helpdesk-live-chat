/**
 * Normalizes an unknown caught error into a safe, client-facing message.
 * Prevents leaking Mongoose internals (CastError model/field names, etc.).
 */
export function normalizeError(err: unknown, fallback: string): { message: string; isCastError: boolean } {
  if (err instanceof Error) {
    if (err.name === 'CastError') {
      return { message: 'Invalid ID format', isCastError: true };
    }
    return { message: err.message, isCastError: false };
  }
  return { message: fallback, isCastError: false };
}
