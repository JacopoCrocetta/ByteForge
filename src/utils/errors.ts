/**
 * Base class for all ByteForge specific errors.
 */
export class ByteForgeError extends Error {
  /**
   * @param code Unique error code for machine readability
   * @param message Human readable description
   */
  constructor(
    public readonly code: string,
    message: string
  ) {
    super(message);
    this.name = "ByteForgeError";
  }
}

/**
 * Raised when attempting to read beyond the buffer length.
 */
export class BufferUnderflowError extends ByteForgeError {
  constructor(message = "Buffer underflow: not enough bytes to read") {
    super("BUFFER_UNDERFLOW", message);
  }
}

/**
 * Raised when the JSON driver schema does not match the expected structure or types.
 */
export class InvalidSchemaError extends ByteForgeError {
  constructor(message: string) {
    super("INVALID_SCHEMA", message);
  }
}

/**
 * Raised when a field depends on a missing field or there is a circular dependency.
 */
export class UnresolvedDependencyError extends ByteForgeError {
  constructor(message: string) {
    super("UNRESOLVED_DEPENDENCY", message);
  }
}
