/**
 * Supported binary formats for decoding.
 * Includes standard integers, floating point numbers, and UTF-8 strings.
 */
export type ByteFormat =
  | "uint8"
  | "uint16BE"
  | "uint16LE"
  | "uint24BE"
  | "uint24LE"
  | "uint32BE"
  | "uint32LE"
  | "int8"
  | "int16BE"
  | "int16LE"
  | "int24BE"
  | "int24LE"
  | "int32BE"
  | "int32LE"
  | "floatBE"
  | "floatLE"
  | "doubleBE"
  | "doubleLE"
  | "string";

/**
 * Numeric transformations applied to the decoded raw value.
 */
export interface FieldTransformations {
  /** Value to divide the raw number by (e.g., 100 for conversion from centi-units) */
  readonly divider?: number;
  /** Value to multiply the raw number by */
  readonly multiplier?: number;
  /** Value to add to the raw number */
  readonly add?: number;
  /** Value to subtract from the raw number */
  readonly subtract?: number;
  /** Bitwise AND mask (using unsigned 32-bit right shift for sanity) */
  readonly bitwise?: number;
  /** Final decimal precision (rounding) */
  readonly precision?: number;
}

/**
 * Policy for handling decoding errors on a specific field.
 */
export type ErrorPolicy = "stop" | "continue";

/**
 * Metadata definition for a single field in the binary payload.
 */
export interface FieldSchema {
  /** The unique name of the field in the output object */
  readonly name: string;
  /** The binary format to use for reading the value */
  readonly format: ByteFormat;
  /**
   * Absolute byte offset(s) to start reading.
   * If not provided, the engine reads sequentially from current offset.
   */
  readonly positionToStartReading?: number | readonly number[];
  /** Fixed length for string formats */
  readonly length?: number;
  /** Name of the field this field depends on (for deferred resolution) */
  readonly dependsOn?: string;
  /** Reference to a custom converter function defined in DecodingOptions */
  readonly convert?: string;
  /** If set to false, the field will be decoded but omitted from the final JSON output */
  readonly flag?: boolean;
  /** Optional transformations to apply after reading the raw binary value */
  readonly transformations?: FieldTransformations;
  /** Decides if the engine should stop or continue if this field fails to decode. Defaults to 'stop'. */
  readonly errorPolicy?: ErrorPolicy;
}

/**
 * The root container for a device decoding logic.
 */
export interface DriverSchema {
  /** LoRaWAN Port discriminator */
  readonly fport?: number | readonly number[];
  /** Generic payload type ID */
  readonly payloadType?: number;
  /** Generic variant discriminator */
  readonly payloadVariant?: string | number;
  /** List of fields to decode from the binary buffer */
  readonly fields: readonly FieldSchema[];
}

/**
 * Configuration options for the decoding process.
 */
export interface DecodingOptions {
  /**
   * Registry of transformation functions.
   * Each function receives the raw value and the current decoded state.
   */
  readonly customConverters?: Record<
    string,
    (value: unknown, context: Readonly<Record<string, unknown>>) => unknown
  >;
}

/**
 * Current runtime context provided by the platform (gateway/network server).
 */
export interface PayloadDiscriminators {
  /** The FPort the message was received on */
  readonly fport: number;
  /** Optional payload type identified by upstream systems */
  readonly payloadType?: number;
  /** Optional variant identifier */
  readonly payloadVariant?: string | number;
}
